package api_test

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
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// fakeEmbedder determinista (hash de palabras → 64 dims + L2) para probar
// handlers sin activos ONNX.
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

func newServer(t *testing.T, withEngine bool) *httptest.Server {
	t.Helper()
	var engine *search.Engine
	if withEngine {
		e, err := search.New(search.Options{Embedder: fakeEmbedder{dim: 64}, Dir: filepath.Join(t.TempDir(), "engine")})
		if err != nil {
			t.Fatalf("engine: %v", err)
		}
		t.Cleanup(func() { _ = e.Close() })
		engine = e
	}
	srv := httptest.NewServer(api.New(engine).Handler())
	t.Cleanup(srv.Close)
	return srv
}

func postJSON(t *testing.T, srv *httptest.Server, path string, body any) (*http.Response, map[string]any) {
	t.Helper()
	buf := new(bytes.Buffer)
	if body != nil {
		if err := json.NewEncoder(buf).Encode(body); err != nil {
			t.Fatalf("encode: %v", err)
		}
	}
	resp, err := http.Post(srv.URL+path, "application/json", buf)
	if err != nil {
		t.Fatalf("POST %s: %v", path, err)
	}
	defer resp.Body.Close()
	var parsed map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&parsed)
	return resp, parsed
}

func TestHealthReportsContract(t *testing.T) {
	srv := newServer(t, false)
	resp, err := http.Get(srv.URL + "/health")
	if err != nil {
		t.Fatalf("GET /health: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	var body struct {
		Status    string   `json:"status"`
		Service   string   `json:"service"`
		Version   string   `json:"version"`
		Endpoints []string `json:"endpoints"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Status != "degraded" || body.Service != "engram-psychology" {
		t.Fatalf("health body = %+v", body)
	}
	want := []string{"/health", "/embed", "/search", "/upsert", "/similar", "/patterns"}
	if len(body.Endpoints) != len(want) {
		t.Fatalf("endpoints = %v, want %v", body.Endpoints, want)
	}
}

func TestWithoutEngineEndpointsAnswer503(t *testing.T) {
	srv := newServer(t, false)
	for _, op := range []string{"embed", "search", "upsert", "similar", "checkin", "patterns"} {
		resp, _ := postJSON(t, srv, "/"+op, map[string]any{})
		if resp.StatusCode != http.StatusServiceUnavailable {
			t.Errorf("POST /%s status = %d, want 503", op, resp.StatusCode)
		}
	}
}

func TestCheckinAndPatternsCycle(t *testing.T) {
	srv := newServer(t, true)
	// Tres check-ins de alto estrés / baja energía dentro de la ventana.
	for _, id := range []string{"reg:c1", "reg:c2", "reg:c3"} {
		resp, body := postJSON(t, srv, "/checkin", map[string]any{
			"id": id, "emotional_state": "agotado", "energy_level": 2, "stress_level": 9,
		})
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("checkin %s: %d %v", id, resp.StatusCode, body)
		}
	}
	resp, body := postJSON(t, srv, "/patterns", map[string]any{"window_days": 14})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("patterns: %d %v", resp.StatusCode, body)
	}
	risk, _ := body["risk_level"].(string)
	if risk != "high" && risk != "critical" {
		t.Errorf("risk = %s, want high/critical (estrés 9, energía 2)", risk)
	}
	if _, ok := body["indicators"].(map[string]any); !ok {
		t.Error("patterns sin indicators")
	}
}

func TestPatternsRejectsInvalidWindow(t *testing.T) {
	srv := newServer(t, true)
	resp, _ := postJSON(t, srv, "/patterns", map[string]any{"window_days": 7})
	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("window_days 7 = %d, want 400", resp.StatusCode)
	}
}

func TestFullCycleWithEngine(t *testing.T) {
	srv := newServer(t, true)

	// upsert x2
	for _, rec := range []map[string]any{
		{"id": "reg:1", "text": "siento que soy un fraude en mi trabajo", "kind": "registro"},
		{"id": "reg:2", "text": "las pausas activas reducen el estrés físico", "kind": "ficha"},
	} {
		resp, body := postJSON(t, srv, "/upsert", rec)
		if resp.StatusCode != http.StatusOK || body["ok"] != true {
			t.Fatalf("upsert %v: %d %v", rec["id"], resp.StatusCode, body)
		}
	}

	// search
	resp, body := postJSON(t, srv, "/search", map[string]any{"query": "fraude trabajo", "k": 5})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("search: %d %v", resp.StatusCode, body)
	}
	results, _ := body["results"].([]any)
	if len(results) == 0 {
		t.Fatal("search sin resultados")
	}
	first, _ := results[0].(map[string]any)
	if id, _ := first["id"].(string); id != "reg:1" {
		t.Fatalf("top-1 = %v, want reg:1", first["id"])
	}
	if _, ok := first["from_lexical"]; !ok {
		t.Fatalf("hit sin from_lexical: %v", first)
	}

	// similar sobre reg:1
	resp, body = postJSON(t, srv, "/similar", map[string]any{"id": "reg:1", "k": 3})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("similar: %d %v", resp.StatusCode, body)
	}
	for _, r := range body["results"].([]any) {
		m, _ := r.(map[string]any)
		if m["id"] == "reg:1" {
			t.Fatal("similar incluye al propio id")
		}
	}

	// embed (kind query)
	resp, body = postJSON(t, srv, "/embed", map[string]any{"kind": "query", "texts": []any{"hola", "mundo"}})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("embed: %d %v", resp.StatusCode, body)
	}
	vecs, _ := body["vectors"].([]any)
	if len(vecs) != 2 {
		t.Fatalf("embed devolvió %d vectores, want 2", len(vecs))
	}
	if dim, _ := body["dim"].(float64); dim != 64 {
		t.Fatalf("dim = %v, want 64", body["dim"])
	}
}

func TestInvalidRequestsAre400(t *testing.T) {
	srv := newServer(t, true)
	cases := []struct{ path, payload string }{
		{"/upsert", `{"id":"", "text":"x"}`},
		{"/search", `{"query":""}`},
		{"/similar", `{"id":"no-existe"}`},
		{"/embed", `{"kind":"query"}`},
		{"/upsert", `{"id":"a","text":"x","campo_desconocido":1}`},
	}
	for _, c := range cases {
		resp, err := http.Post(srv.URL+c.path, "application/json", strings.NewReader(c.payload))
		if err != nil {
			t.Fatalf("POST %s: %v", c.path, err)
		}
		resp.Body.Close()
		if resp.StatusCode != http.StatusBadRequest {
			t.Errorf("POST %s %s = %d, want 400", c.path, c.payload, resp.StatusCode)
		}
	}
}
