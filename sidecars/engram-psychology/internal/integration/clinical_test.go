// Clinical semantic-similarity tests (T5, S3): known cases → expected
// results. Part A pins the observable retrieval behavior of the hybrid
// engine with the deterministic fakeEmbedder from integration_test.go;
// Part B validates true paraphrase similarity with the real
// multilingual-e5-base model when the ONNX assets are available.
//
// Per ADR-004 every clinical text below is a psychoeducational paraphrase
// used for retrieval validation, never diagnostic material. Per S6 all
// texts are synthetic fixtures: no real user data.

package integration_test

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// clinicalCorpus is the controlled fixture set: four clinical topics with
// clearly distinct topical vocabulary plus two unrelated control records
// (cooking, football) used as negative controls.
var clinicalCorpus = []struct{ id, text string }{
	{"clin:1", "El miedo a hablar en público provoca ansiedad intensa ante las audiencias"},
	{"clin:2", "El agotamiento laboral y el burnout producen cansancio crónico y desgana frente al trabajo"},
	{"clin:3", "El insomnio por estrés dificulta dormir y recuperar energía por la noche"},
	{"clin:4", "La duda de impostor hace que los logros parezcan pura suerte aunque existan éxitos reales"},
	{"clin:5", "La receta de cocina lleva aceite de oliva, tomate fresco y albahaca en la sartén"},
	{"clin:6", "El partido de fútbol terminó con dos goles decisivos en el segundo tiempo"},
}

// newClinicalEngine builds a search engine over the fake embedder with the
// whole fixture corpus upserted as knowledge-base records.
func newClinicalEngine(t *testing.T) *search.Engine {
	t.Helper()
	eng, err := search.New(search.Options{
		Embedder: fakeEmbedder{dim: 64},
		Dir:      filepath.Join(t.TempDir(), "engine"),
	})
	if err != nil {
		t.Fatalf("engine: %v", err)
	}
	t.Cleanup(func() { _ = eng.Close() })
	for _, c := range clinicalCorpus {
		if err := eng.Upsert(c.id, c.text, "fichas"); err != nil {
			t.Fatalf("upsert %s: %v", c.id, err)
		}
	}
	return eng
}

// rankOf returns the position of id within hits, or -1 when absent.
func rankOf(hits []search.Hit, id string) int {
	for i, h := range hits {
		if h.ID == id {
			return i
		}
	}
	return -1
}

// TestClinicalSimilarityKnownCasesSurfaceExpectedRecord is Part A: for each
// paraphrase query sharing topical vocabulary with its target record, the
// expected record must appear in the top-k and no unrelated control record
// may outrank it.
func TestClinicalSimilarityKnownCasesSurfaceExpectedRecord(t *testing.T) {
	eng := newClinicalEngine(t)
	cases := []struct{ name, query, want string }{
		{
			name:  "consulta miedo a hablar en público → ficha de ansiedad social",
			query: "el miedo a hablar en público me genera ansiedad",
			want:  "clin:1",
		},
		{
			name:  "consulta agotamiento laboral → ficha de burnout",
			query: "siento agotamiento laboral y burnout por el trabajo",
			want:  "clin:2",
		},
		{
			name:  "consulta insomnio por estrés → ficha de insomnio",
			query: "el insomnio por estrés me impide dormir por la noche",
			want:  "clin:3",
		},
		{
			name:  "consulta duda de impostor → ficha de impostor",
			query: "tengo duda de impostor pese a mis logros",
			want:  "clin:4",
		},
	}
	for _, c := range cases {
		c := c
		t.Run(c.name, func(t *testing.T) {
			hits, err := eng.Search(c.query, 3)
			if err != nil {
				t.Fatalf("search: %v", err)
			}
			rank := rankOf(hits, c.want)
			if rank < 0 {
				t.Fatalf("consulta %q no devolvió %s en el top-3: %+v", c.query, c.want, hits)
			}
			for _, h := range hits[:rank] {
				if h.ID == "clin:5" || h.ID == "clin:6" {
					t.Fatalf("control %s ranqueado por encima de %s: %+v", h.ID, c.want, hits)
				}
			}
		})
	}
}

// TestClinicalNegativeControlUnrelatedQuery is Part A's negative control: a
// query about an unrelated domain must surface its topical control record at
// top-1 and score it strictly above every clinical record in the results.
// (RRF's vector tail legitimately includes lower-ranked clinical records for
// any query; the pinned contract is topical dominance, not absence.)
func TestClinicalNegativeControlUnrelatedQuery(t *testing.T) {
	eng := newClinicalEngine(t)
	cases := []struct{ name, query, want string }{
		{
			name:  "consulta fútbol → control de partido, ningún registro clínico en top-1",
			query: "el partido de fútbol terminó tres a uno",
			want:  "clin:6",
		},
		{
			name:  "consulta receta de cocina → control de cocina, ningún registro clínico en top-1",
			query: "la receta de cocina lleva tomate y albahaca",
			want:  "clin:5",
		},
	}
	for _, c := range cases {
		c := c
		t.Run(c.name, func(t *testing.T) {
			hits, err := eng.Search(c.query, 3)
			if err != nil {
				t.Fatalf("search: %v", err)
			}
			if len(hits) == 0 {
				t.Fatal("search sin resultados para el control negativo")
			}
			if hits[0].ID != c.want {
				t.Fatalf("top-1 = %s, want el control temático %s: %+v", hits[0].ID, c.want, hits)
			}
			for _, h := range hits[1:] {
				if h.ID == "clin:1" || h.ID == "clin:2" || h.ID == "clin:3" || h.ID == "clin:4" {
					if h.Score >= hits[0].Score {
						t.Fatalf("registro clínico %s (%.4f) iguala o supera al control %s (%.4f): %+v",
							h.ID, h.Score, c.want, hits[0].Score, hits)
					}
				}
			}
		})
	}
}

// semanticModuleRoot walks up from the test working directory until it finds
// the sidecar go.mod, so relative asset paths resolve regardless of cwd
// (pattern copied from internal/embedder/embedder_test.go).
func semanticModuleRoot(t *testing.T) string {
	t.Helper()
	dir, err := os.Getwd()
	if err != nil {
		t.Fatalf("getwd: %v", err)
	}
	for {
		if _, err := os.Stat(filepath.Join(dir, "go.mod")); err == nil {
			return dir
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			t.Fatal("no encontré go.mod hacia arriba")
		}
		dir = parent
	}
}

// semanticAssetsAvailable reports whether the real ONNX model, tokenizer and
// runtime library are present. Part B skips honestly when they are not: set
// EP_EMBEDDER_TESTS=1, run scripts/download-model.sh and EP_ORT_LIB_PATH to
// execute it locally (CI never has the assets).
func semanticAssetsAvailable(t *testing.T) (modelDir, lib string) {
	t.Helper()
	if os.Getenv("EP_EMBEDDER_TESTS") == "" {
		t.Skip("tests semánticos del modelo real requieren: EP_EMBEDDER_TESTS=1 + scripts/download-model.sh + EP_ORT_LIB_PATH")
	}
	root := semanticModuleRoot(t)
	dir := os.Getenv("EP_MODEL_PATH")
	if dir == "" {
		dir = filepath.Join(root, "models", "multilingual-e5-base")
	}
	lib = os.Getenv("EP_ORT_LIB_PATH")
	if lib == "" {
		lib = filepath.Join(root, "third_party", "onnxruntime", "lib", "libonnxruntime.so")
	}
	if _, err := os.Stat(filepath.Join(dir, "tokenizer.json")); err != nil {
		t.Skipf("tokenizer.json ausente en %s: %v", dir, err)
	}
	return dir, lib
}

// TestSemanticParaphraseSimilarityRealModel is Part B: with the real
// multilingual-e5-base model, related Spanish query/passage pairs must score
// strictly higher than an unrelated pair, and each related similarity must
// clear a conservative floor for the int8 model.
func TestSemanticParaphraseSimilarityRealModel(t *testing.T) {
	dir, lib := semanticAssetsAvailable(t)
	e, err := embedder.New(lib, dir, "model_qint8_avx512_vnni.onnx", 768)
	if err != nil {
		t.Fatalf("embedder.New: %v", err)
	}
	t.Cleanup(func() { _ = e.Close() })

	relatedQueries := []string{
		"me siento desbordado con el trabajo",
		"me da pánico subir al escenario a hablar en público",
	}
	relatedPassages := []string{
		"acumulación de estrés laboral y agotamiento sostenido",
		"temor intenso a hablar frente a audiencias",
	}
	const unrelatedQuery = "el partido de fútbol terminó tres a uno"
	const unrelatedPassage = "ansiedad laboral crónica y agotamiento"

	qv, err := e.Embed(embedder.KindQuery, append(append([]string{}, relatedQueries...), unrelatedQuery))
	if err != nil {
		t.Fatalf("embed queries: %v", err)
	}
	pv, err := e.Embed(embedder.KindPassage, append(append([]string{}, relatedPassages...), unrelatedPassage))
	if err != nil {
		t.Fatalf("embed passages: %v", err)
	}
	// embedder.New returns L2-normalized vectors, so the dot product is the
	// cosine similarity.
	cosine := func(a, b []float32) float64 {
		var s float64
		for i := range a {
			s += float64(a[i]) * float64(b[i])
		}
		return s
	}
	const floor = 0.30
	unrelatedSim := cosine(qv[2], pv[2])
	t.Logf("control no relacionado: %q vs %q → similitud=%.4f", unrelatedQuery, unrelatedPassage, unrelatedSim)
	for i := range relatedQueries {
		sim := cosine(qv[i], pv[i])
		t.Logf("caso relacionado %d: %q vs %q → similitud=%.4f", i+1, relatedQueries[i], relatedPassages[i], sim)
		if sim <= floor {
			t.Errorf("similitud relacionada %.4f ≤ piso %.2f (par: %q / %q)", sim, floor, relatedQueries[i], relatedPassages[i])
		}
		if sim <= unrelatedSim {
			t.Errorf("similitud relacionada %.4f no supera al control no relacionado %.4f", sim, unrelatedSim)
		}
	}
}
