package mcpserver_test

import (
	"context"
	"math"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/mark3labs/mcp-go/mcp"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/mcpserver"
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

func newEngine(t *testing.T) *search.Engine {
	t.Helper()
	eng, err := search.New(search.Options{Embedder: fakeEmbedder{dim: 64}, Dir: filepath.Join(t.TempDir(), "engine")})
	if err != nil {
		t.Fatalf("engine: %v", err)
	}
	t.Cleanup(func() { _ = eng.Close() })
	return eng
}

func call(t *testing.T, name string, eng *search.Engine, args map[string]any) *mcp.CallToolResult {
	t.Helper()
	h, ok := mcpserver.Handlers[name]
	if !ok {
		t.Fatalf("handler no registrado: %s", name)
	}
	res, err := h(context.Background(), eng, args)
	if err != nil {
		t.Fatalf("handler %s devolvió error Go: %v", name, err)
	}
	return res
}

func resultText(t *testing.T, res *mcp.CallToolResult) string {
	t.Helper()
	var sb strings.Builder
	for _, c := range res.Content {
		if tc, ok := c.(mcp.TextContent); ok {
			sb.WriteString(tc.Text)
		}
	}
	return sb.String()
}

func TestUpsertRecordHandler(t *testing.T) {
	eng := newEngine(t)
	res := call(t, mcpserver.ToolUpsertRecord, eng, map[string]any{"id": "reg:1", "text": "me siento ansioso", "kind": "registro"})
	if res.IsError {
		t.Fatalf("upsert no debería marcar error: %s", resultText(t, res))
	}
	if !strings.Contains(resultText(t, res), "reg:1") {
		t.Errorf("respuesta = %q", resultText(t, res))
	}
	// El registro quedó indexado y es recuperable.
	rec, err := eng.Get("reg:1")
	if err != nil || rec.Text != "me siento ansioso" {
		t.Fatalf("get tras upsert: %+v err=%v", rec, err)
	}
	// id vacío → error controlado (no panic).
	res = call(t, mcpserver.ToolUpsertRecord, eng, map[string]any{"id": "", "text": "x"})
	if !res.IsError {
		t.Error("upsert con id vacío debería marcar error")
	}
}

func TestSearchHandler(t *testing.T) {
	eng := newEngine(t)
	must(t, eng.Upsert("reg:1", "siento que soy un fraude en el trabajo", "registro"))
	must(t, eng.Upsert("reg:2", "las pausas activas reducen el estrés", "ficha"))
	res := call(t, mcpserver.ToolSearch, eng, map[string]any{"query": "fraude trabajo", "k": 5})
	if res.IsError {
		t.Fatalf("search error: %s", resultText(t, res))
	}
	if !strings.Contains(resultText(t, res), "reg:1") {
		t.Errorf("search no retornó reg:1: %s", resultText(t, res))
	}
	// query vacía → error controlado.
	if r := call(t, mcpserver.ToolSearch, eng, map[string]any{"query": ""}); !r.IsError {
		t.Error("search con query vacía debería marcar error")
	}
}

func TestFindSimilarHandler(t *testing.T) {
	eng := newEngine(t)
	must(t, eng.Upsert("reg:1", "miedo a hablar en público", "registro"))
	must(t, eng.Upsert("reg:2", "ansiedad ante presentaciones", "registro"))
	res := call(t, mcpserver.ToolFindSimilar, eng, map[string]any{"id": "reg:1", "k": 3})
	if res.IsError {
		t.Fatalf("find_similar error: %s", resultText(t, res))
	}
	if !strings.Contains(resultText(t, res), "reg:2") {
		t.Errorf("find_similar no retornó el vecino reg:2: %s", resultText(t, res))
	}
	if r := call(t, mcpserver.ToolFindSimilar, eng, map[string]any{"id": "no-existe"}); !r.IsError {
		t.Error("find_similar sobre id inexistente debería marcar error")
	}
}

func TestGetExerciseHandler(t *testing.T) {
	eng := newEngine(t)
	must(t, eng.Upsert("ejer:1", "ejercicio de respiración para la ansiedad", "ejercicio"))
	res := call(t, mcpserver.ToolGetExercise, eng, map[string]any{"query": "respiración ansiedad"})
	if res.IsError {
		t.Fatalf("get_exercise error: %s", resultText(t, res))
	}
	if !strings.Contains(resultText(t, res), "ejercicio") {
		t.Errorf("get_exercise = %q", resultText(t, res))
	}
	if r := call(t, mcpserver.ToolGetExercise, eng, map[string]any{"query": ""}); !r.IsError {
		t.Error("get_exercise con query vacía debería marcar error")
	}
}

func TestGetExerciseInjectsUserContext(t *testing.T) {
	eng := newEngine(t)
	must(t, eng.Upsert("ejer:t3", "ejercicio de respiración para la ansiedad", "ejercicio"))
	now := time.Now()
	must(t, eng.RecordCheckin(models.RegistroEmocional{
		ID: "reg:t3", EmotionalState: "ansioso", EnergyLevel: 2, StressLevel: 9,
		Tags: []string{"trabajo"}, CreatedAt: now, UpdatedAt: now,
	}))
	res := call(t, mcpserver.ToolGetExercise, eng, map[string]any{"query": "respiración ansiedad"})
	if res.IsError {
		t.Fatalf("get_exercise error: %s", resultText(t, res))
	}
	txt := resultText(t, res)
	if !strings.Contains(txt, "Contexto del usuario") {
		t.Errorf("get_exercise debería inyectar el contexto del usuario (S2): %q", txt)
	}
	if !strings.Contains(txt, "ansioso") {
		t.Errorf("el contexto debería incluir el último estado: %q", txt)
	}
}

func TestGetExerciseWithoutCheckinsNoContext(t *testing.T) {
	eng := newEngine(t)
	must(t, eng.Upsert("ejer:t3", "ejercicio de respiración para la ansiedad", "ejercicio"))
	res := call(t, mcpserver.ToolGetExercise, eng, map[string]any{"query": "respiración ansiedad"})
	if res.IsError {
		t.Fatalf("get_exercise error: %s", resultText(t, res))
	}
	// Sin check-ins la salida es idéntica al comportamiento previo (byte-identical).
	if txt := resultText(t, res); strings.Contains(txt, "Contexto del usuario") {
		t.Errorf("sin check-ins no debería inyectarse contexto: %q", txt)
	}
}

func TestCompleteExerciseHandler(t *testing.T) {
	eng := newEngine(t)
	must(t, eng.Upsert("ejer:1", "reescribe el pensamiento negativo", "ejercicio"))
	res := call(t, mcpserver.ToolCompleteExer, eng, map[string]any{"id": "ejer:1", "response": "lo hice"})
	if res.IsError {
		t.Fatalf("complete_exercise error: %s", resultText(t, res))
	}
	// El registro conserva el texto original y añade el marcador (append-only).
	rec, err := eng.Get("ejer:1")
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	if !strings.Contains(rec.Text, "EJERCICIO COMPLETADO") || !strings.Contains(rec.Text, "reescribe el pensamiento") {
		t.Errorf("texto actualizado = %q", rec.Text)
	}
	if r := call(t, mcpserver.ToolCompleteExer, eng, map[string]any{"id": "no-existe"}); !r.IsError {
		t.Error("complete_exercise sobre id inexistente debería marcar error")
	}
}

func TestDetectPatternsReturnsPatronBurnout(t *testing.T) {
	eng := newEngine(t)
	// Sin check-ins registrados: la tool devuelve un PatronBurnout honesto
	// (datos insuficientes), no un gate de error como en la Fase 1.
	res := call(t, mcpserver.ToolDetectPatterns, eng, map[string]any{"window_days": 14})
	if res.IsError {
		t.Fatalf("detect_patterns no debería ser un error de tool: %s", resultText(t, res))
	}
	txt := resultText(t, res)
	if !strings.Contains(txt, "risk_level") || !strings.Contains(txt, "datos_insuficientes") {
		t.Errorf("resultado = %q (esperaba PatronBurnout con datos_insuficientes)", txt)
	}
}

func TestAllSixToolsRegistered(t *testing.T) {
	want := []string{
		mcpserver.ToolUpsertRecord, mcpserver.ToolSearch, mcpserver.ToolFindSimilar,
		mcpserver.ToolDetectPatterns, mcpserver.ToolGetExercise, mcpserver.ToolCompleteExer,
	}
	if len(mcpserver.Handlers) != len(want) {
		t.Fatalf("handlers = %d, want %d", len(mcpserver.Handlers), len(want))
	}
	for _, name := range want {
		if _, ok := mcpserver.Handlers[name]; !ok {
			t.Errorf("falta handler %s", name)
		}
	}
}

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}
