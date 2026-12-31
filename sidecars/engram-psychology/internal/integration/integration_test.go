// Package integration_test exercises the engram-psychology sidecar as a
// whole: clinical models validate, flow through the hybrid engine, are served
// over the HTTP API, and survive a full close/reopen of the encrypted store
// (T8, S1-S7). It uses a deterministic fake embedder so it runs without the
// ONNX assets, exactly like the unit suites.
package integration_test

import (
	"bytes"
	"encoding/json"
	"math"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/api"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

type fakeEmbedder struct{ dim int }

func (f fakeEmbedder) Embed(_ embedder.Kind, texts []string) ([][]float32, error) {
	out := make([][]float32, len(texts))
	for i, txt := range texts {
		v := make([]float32, f.dim)
		for _, w := range strings.Fields(strings.ToLower(txt)) {
			var h uint32 = 2166136261
			for _, c := range w {
				h ^= uint32(c)
				h *= 16777619
			}
			v[int(h)%f.dim] += 1
		}
		var norm float64
		for _, x := range v {
			norm += float64(x) * float64(x)
		}
		if norm > 0 {
			inv := float32(1 / math.Sqrt(norm))
			for j := range v {
				v[j] *= inv
			}
		}
		out[i] = v
	}
	return out, nil
}

func (fakeEmbedder) Dim() int { return 64 }

func TestFullStackModelToAPIToRestart(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "engine")

	// 1. Build a validated clinical record and derive its embeddable text.
	reg := models.RegistroEmocional{
		ID: "reg:burnout-1", EmotionalState: "agotado y cinico",
		EnergyLevel: 2, StressLevel: 9, Tags: []string{"burnout", "trabajo"},
		Notes: "tres semanas sin descanso",
	}
	if err := reg.Validate(); err != nil {
		t.Fatalf("modelo clínico inválido: %v", err)
	}

	// 2. Open the engine and upsert the record's summary through the engine.
	eng, err := search.New(search.Options{Embedder: fakeEmbedder{dim: 64}, Dir: dir})
	if err != nil {
		t.Fatalf("engine: %v", err)
	}
	if err := eng.Upsert(reg.ID, reg.Summary(), reg.Kind()); err != nil {
		t.Fatalf("upsert: %v", err)
	}
	// A second, unrelated record so search has a negative control.
	if err := eng.Upsert("reg:pausa-1", "las pausas activas reducen la tensión física", "registro"); err != nil {
		t.Fatalf("upsert 2: %v", err)
	}

	// 3. Serve over HTTP and run a search cycle.
	srv := httptest.NewServer(api.New(eng).Handler())
	t.Cleanup(srv.Close)

	resp, body := post(t, srv, "/search", map[string]any{"query": "agotamiento burnout trabajo", "k": 5})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("search status %d: %v", resp.StatusCode, body)
	}
	results := body["results"].([]any)
	if len(results) == 0 {
		t.Fatal("search sin resultados")
	}
	top := results[0].(map[string]any)
	if top["id"] != "reg:burnout-1" {
		t.Fatalf("top-1 = %v, want reg:burnout-1", top["id"])
	}

	// 4. similar on the burnout record must not return itself.
	resp, body = post(t, srv, "/similar", map[string]any{"id": "reg:burnout-1", "k": 3})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("similar status %d", resp.StatusCode)
	}
	for _, r := range body["results"].([]any) {
		if r.(map[string]any)["id"] == "reg:burnout-1" {
			t.Fatal("similar incluye al propio registro")
		}
	}

	// 5. /patterns runs burnout detection over check-ins (Fase 2 T4). With no
	// check-ins in the window it returns an honest insufficient-data result.
	resp, body = post(t, srv, "/patterns", map[string]any{"window_days": 14})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("patterns status = %d, want 200", resp.StatusCode)
	}
	if risk, _ := body["risk_level"].(string); risk == "" {
		t.Error("patterns sin risk_level")
	}

	// 6. Close and reopen: the encrypted store + indexes must survive.
	if err := eng.Close(); err != nil {
		t.Fatalf("close: %v", err)
	}
	eng2, err := search.New(search.Options{Embedder: fakeEmbedder{dim: 64}, Dir: dir})
	if err != nil {
		t.Fatalf("reopen: %v", err)
	}
	t.Cleanup(func() { _ = eng2.Close() })

	rec, err := eng2.Get("reg:burnout-1")
	if err != nil {
		t.Fatalf("get tras reinicio: %v", err)
	}
	if rec.Kind != models.KindRegistro {
		t.Fatalf("kind tras reinicio = %q", rec.Kind)
	}
	hits, err := eng2.Search("agotamiento burnout", 3)
	if err != nil || len(hits) == 0 || hits[0].ID != "reg:burnout-1" {
		t.Fatalf("search tras reinicio = %+v err=%v", hits, err)
	}
}

func TestInvalidClinicalModelRejectedBeforeUpsert(t *testing.T) {
	// A RegistroEmocional with out-of-range levels must fail Validate, so a
	// caller never indexes garbage into the clinical KB.
	bad := models.RegistroEmocional{ID: "x", EmotionalState: "ok", EnergyLevel: 99, StressLevel: 3}
	if err := bad.Validate(); err == nil {
		t.Fatal("energy_level 99 debía fallar Validate")
	}
	// The knowledge card requires a license (local-RAG policy).
	noLic := models.ConocimientoPsicoeducativo{ID: "c", Title: "T", Content: "C"}
	if err := noLic.Validate(); err == nil {
		t.Fatal("falta de license debía fallar Validate")
	}
}

func post(t *testing.T, srv *httptest.Server, path string, payload any) (*http.Response, map[string]any) {
	t.Helper()
	buf := new(bytes.Buffer)
	_ = json.NewEncoder(buf).Encode(payload)
	resp, err := http.Post(srv.URL+path, "application/json", buf)
	if err != nil {
		t.Fatalf("POST %s: %v", path, err)
	}
	defer resp.Body.Close()
	var parsed map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&parsed)
	return resp, parsed
}
