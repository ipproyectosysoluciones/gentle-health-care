package search_test

import (
	"math"
	"path/filepath"
	"strings"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// fakeEmbedder es determinista: hash de palabras a 64 dims + L2.
// Suficiente para probar fusión RRF sin el modelo ONNX real.
type fakeEmbedder struct{ dim int }

func (f fakeEmbedder) Embed(_ embedder.Kind, texts []string) ([][]float32, error) {
	out := make([][]float32, len(texts))
	for i, t := range texts {
		v := make([]float32, f.dim)
		for _, w := range strings.Fields(strings.ToLower(t)) {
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

func newEngine(t *testing.T, withEmbedder bool) *search.Engine {
	t.Helper()
	dir := filepath.Join(t.TempDir(), "engine")
	var emb embedder.Embedder
	if withEmbedder {
		emb = fakeEmbedder{dim: 64}
	}
	e, err := search.New(search.Options{Embedder: emb, Dir: dir})
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	t.Cleanup(func() { _ = e.Close() })
	return e
}

const (
	recFraude   = "siento que soy un fraude en mi trabajo y dudo de mis logros"
	recSuerte   = "tengo la sensación de que mis logros son pura suerte"
	recPausa    = "las pausas activas en la oficina reducen el estrés físico"
	recEjemplo3 = "ejercicio de respiración para momentos de ansiedad aguda"
)

func TestUpsertGetRoundTrip(t *testing.T) {
	e := newEngine(t, true)
	if err := e.Upsert("reg:1", recFraude, "registro"); err != nil {
		t.Fatalf("upsert: %v", err)
	}
	rec, err := e.Get("reg:1")
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	if rec.ID != "reg:1" || rec.Kind != "registro" || rec.Text != recFraude {
		t.Fatalf("record = %+v", rec)
	}
	if rec.CreatedAt.IsZero() || rec.ActualizadoEn.IsZero() {
		t.Fatal("timestamps vacíos")
	}
	if _, err := e.Get("no-existe"); err == nil {
		t.Fatal("get inexistente debe fallar")
	}
	if err := e.Upsert("", "x", "registro"); err == nil {
		t.Fatal("upsert sin id debe fallar")
	}
}

func TestRRFFusionBoostsCrossModalRecords(t *testing.T) {
	e := newEngine(t, true)
	// reg1 comparte palabras con la query en ambas modalidades;
	// reg2 solo semánticamente (vector); reg3 solo léxicamente.
	must(t, e.Upsert("reg:1", recFraude, "registro"))
	must(t, e.Upsert("reg:2", recSuerte, "registro"))
	must(t, e.Upsert("reg:3", "fraude fraude work trabajo", "registro"))
	must(t, e.Upsert("reg:4", recPausa, "ficha"))

	hits, err := e.Search("fraude en mi trabajo logros", 4)
	if err != nil {
		t.Fatalf("search: %v", err)
	}
	if len(hits) == 0 {
		t.Fatal("sin hits")
	}
	// El hit que aparece en ambas listas debe llevar el top con suma RRF.
	top := hits[0]
	if !top.FromVector || !top.FromLexical {
		t.Fatalf("top = %+v, want cruce vector+lexical", top)
	}
	// Scores en orden descendente.
	for i := 1; i < len(hits); i++ {
		if hits[i].Score > hits[i-1].Score {
			t.Fatal("ranking RRF no descendente")
		}
	}
	// Regla RRF: un documento presente en una sola lista no puede superar
	// al que está en ambas (1/(60+r) por lista).
	maxSingle := 0.0
	for _, h := range hits[1:] {
		if h.FromVector && h.FromLexical {
			continue
		}
		if h.Score > maxSingle {
			maxSingle = h.Score
		}
	}
	if top.Score < maxSingle {
		t.Fatalf("RRF roto: top=%f < single=%f (%+v)", top.Score, maxSingle, hits)
	}
}

func TestSearchLexicalOnlyMode(t *testing.T) {
	e := newEngine(t, false) // sin embedder: degradación léxica honesta
	must(t, e.Upsert("reg:1", recPausa, "ficha"))
	must(t, e.Upsert("reg:2", recEjemplo3, "ejercicio"))
	hits, err := e.Search("pausas activas", 2)
	if err != nil {
		t.Fatalf("search lexical-only: %v", err)
	}
	if len(hits) == 0 || hits[0].ID != "reg:1" || hits[0].FromLexical != true {
		t.Fatalf("hits lexical-only = %+v", hits)
	}
}

func TestSimilarReturnsNearestExcludingSelf(t *testing.T) {
	e := newEngine(t, true)
	must(t, e.Upsert("reg:1", recFraude, "registro"))
	must(t, e.Upsert("reg:2", recSuerte, "registro"))
	must(t, e.Upsert("reg:3", recPausa, "ficha"))
	hits, err := e.Similar("reg:1", 2)
	if err != nil {
		t.Fatalf("similar: %v", err)
	}
	for _, h := range hits {
		if h.ID == "reg:1" {
			t.Fatal("similar incluye al propio record")
		}
		if !h.FromVector {
			t.Fatal("similar debe venir del vector")
		}
	}
	if len(hits) == 0 || hits[0].ID != "reg:2" {
		t.Fatalf("vecino más cercano = %+v, want reg:2", hits)
	}
	if _, err := e.Similar("no-indexado", 3); err == nil {
		t.Fatal("similar sobre id inexistente debe fallar")
	}
}

func TestDeleteRemovesFromAllLayers(t *testing.T) {
	e := newEngine(t, true)
	must(t, e.Upsert("reg:1", recFraude, "registro"))
	must(t, e.Upsert("reg:2", recPausa, "ficha"))
	if err := e.Delete("reg:1"); err != nil {
		t.Fatalf("delete: %v", err)
	}
	if _, err := e.Get("reg:1"); err == nil {
		t.Fatal("reg:1 sigue en el store")
	}
	hits, _ := e.Search("fraude", 5)
	for _, h := range hits {
		if h.ID == "reg:1" {
			t.Fatal("reg:1 sigue indexado tras delete")
		}
	}
}

func TestEmbedWithoutEmbedderFailsClosed(t *testing.T) {
	e := newEngine(t, false)
	if _, err := e.Embed(embedder.KindQuery, []string{"x"}); err == nil {
		t.Fatal("embed sin embedder debe fallar")
	}
}

func TestEnginePersistenceRoundTrip(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "engine")
	e, err := search.New(search.Options{Embedder: fakeEmbedder{dim: 64}, Dir: dir})
	if err != nil {
		t.Fatalf("new 1: %v", err)
	}
	must(t, e.Upsert("reg:1", recFraude, "registro"))
	must(t, e.Upsert("reg:2", recSuerte, "registro"))
	if err := e.Close(); err != nil {
		t.Fatalf("close: %v", err)
	}

	e2, err := search.New(search.Options{Embedder: fakeEmbedder{dim: 64}, Dir: dir})
	if err != nil {
		t.Fatalf("new 2: %v", err)
	}
	t.Cleanup(func() { _ = e2.Close() })
	rec, err := e2.Get("reg:1")
	if err != nil || rec.Text != recFraude {
		t.Fatalf("get tras reabrir: %+v err=%v", rec, err)
	}
	hits, err := e2.Search("logros", 2)
	if err != nil || len(hits) == 0 {
		t.Fatalf("search tras reabrir: %v err=%v", hits, err)
	}
}

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}
