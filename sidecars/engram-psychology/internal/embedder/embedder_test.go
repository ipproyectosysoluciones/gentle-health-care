package embedder_test

import (
	"math"
	"os"
	"path/filepath"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
)

// moduleRoot walks up from the test working directory until it finds the
// sidecar go.mod, so relative asset paths resolve regardless of cwd.
func moduleRoot(t *testing.T) string {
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

// assetsAvailable reports whether the ONNX model, tokenizer and runtime
// library are present. Tests skip honestly when they are not: run
// scripts/download-model.sh and set EP_ORT_LIB_PATH to execute them.
func assetsAvailable(t *testing.T) (modelDir, lib string) {
	t.Helper()
	if os.Getenv("EP_EMBEDDER_TESTS") == "" {
		t.Skip("tests del embedder requieren el modelo real: EP_EMBEDDER_TESTS=1 + scripts/download-model.sh + EP_ORT_LIB_PATH")
	}
	root := moduleRoot(t)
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

func mustEmbedder(t *testing.T) *embedder.LocalEmbedder {
	t.Helper()
	dir, lib := assetsAvailable(t)
	e, err := embedder.New(lib, dir, "model_qint8_avx512_vnni.onnx", 768)
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	t.Cleanup(func() { _ = e.Close() })
	return e
}

func l2norm(v []float32) float64 {
	var s float64
	for _, x := range v {
		s += float64(x) * float64(x)
	}
	return math.Sqrt(s)
}

func TestEmbedderDimensionAndL2(t *testing.T) {
	e := mustEmbedder(t)
	vecs, err := e.Embed(embedder.KindPassage, []string{"Me siento agotado después del trabajo"})
	if err != nil {
		t.Fatalf("embed: %v", err)
	}
	if len(vecs) != 1 || len(vecs[0]) != e.Dim() {
		t.Fatalf("shape = %dx%d, want 1x%d", len(vecs), len(vecs[0]), e.Dim())
	}
	if n := l2norm(vecs[0]); math.Abs(n-1) > 1e-4 {
		t.Fatalf("||v|| = %f, want ≈1 (normalización L2)", n)
	}
}

func TestEmbedderBatchMatchesIndividual(t *testing.T) {
	e := mustEmbedder(t)
	texts := []string{"Tengo miedo de que descubran que no sé nada",
		"Hoy completé mi registro emocional", "El impostor hace que dude de mis logros"}
	batch, err := e.Embed(embedder.KindPassage, texts)
	if err != nil {
		t.Fatalf("embed batch: %v", err)
	}
	for i, txt := range texts {
		single, err := e.Embed(embedder.KindPassage, []string{txt})
		if err != nil {
			t.Fatalf("embed individual %d: %v", i, err)
		}
		if math.Abs(l2norm(batch[i])-l2norm(single[0])) > 1e-3 ||
			math.Abs(float64(batch[i][0]-single[0][0])) > 1e-2 {
			t.Fatalf("batch[%d] ≠ individual: batch[0]=%v single[0]=%v", i, batch[i][0], single[0][0])
		}
	}
}

func TestEmbedderSimilarTextsScoreHigherThanUnrelated(t *testing.T) {
	e := mustEmbedder(t)
	// Caso clínico conocido: dos formulaciones del mismo miedo impostor
	// deben puntuar más cerca entre sí que con un tema no relacionado.
	q, err := e.Embed(embedder.KindQuery, []string{"siento que soy un fraude en mi trabajo"})
	if err != nil {
		t.Fatalf("embed query: %v", err)
	}
	p, err := e.Embed(embedder.KindPassage, []string{
		"tengo la sensación de que mis logros son pura suerte y que en cualquier momento me descubrirán",
		"laopauses activas en la oficina reducen el estrés físico",
	})
	if err != nil {
		t.Fatalf("embed passages: %v", err)
	}
	dot := func(a, b []float32) float64 {
		var s float64
		for i := range a {
			s += float64(a[i]) * float64(b[i])
		}
		return s
	}
	rel, unrel := dot(q[0], p[0]), dot(q[0], p[1])
	if rel <= unrel {
		t.Fatalf("similitud semántica rota: relacionado=%f no-debe-superar=%f", rel, unrel)
	}
}
