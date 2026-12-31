package seed_test

import (
	"math"
	"path/filepath"
	"strings"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/seed"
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

func TestLoadSeedsExercises(t *testing.T) {
	eng := newEngine(t)
	n, err := seed.Load(eng)
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if n != len(seed.Exercises)+len(seed.Cards) {
		t.Fatalf("cargados = %d, corpus = %d", n, len(seed.Exercises)+len(seed.Cards))
	}
	// Un ejercicio sembrado debe ser recuperable por búsqueda híbrida.
	hits, err := eng.Search("reestructuración pensamiento negativo", 5)
	if err != nil {
		t.Fatalf("search: %v", err)
	}
	if len(hits) == 0 {
		t.Fatal("search no devolvió ejercicios sembrados")
	}
	// Idempotencia: recargar no duplica ni falla.
	if _, err := seed.Load(eng); err != nil {
		t.Fatalf("re-Load: %v", err)
	}
}

// TestSeedCorpusCards fija el mínimo de fichas psicoeducativas de S1 (T2).
func TestSeedCorpusCards(t *testing.T) {
	if len(seed.Cards) < 30 {
		t.Fatalf("corpus de fichas = %d; S1 exige 30+", len(seed.Cards))
	}
	for _, c := range seed.Cards {
		if c.Category != seed.CategoryPsicoeducacion {
			t.Errorf("ficha %s: categoría = %q, want psicoeducacion", c.ID, c.Category)
		}
		if !strings.HasPrefix(c.ID, "ficha:") {
			t.Errorf("ficha %s: el ID debe llevar el prefijo 'ficha:'", c.ID)
		}
	}
}

func TestSeedCorpusValid(t *testing.T) {
	seen := map[string]bool{}
	for _, it := range seed.All() {
		if it.ID == "" {
			t.Fatal("item con ID vacío")
		}
		if seen[it.ID] {
			t.Fatalf("ID duplicado: %s", it.ID)
		}
		seen[it.ID] = true
		if it.Title == "" || it.Content == "" || it.License == "" {
			t.Fatalf("item %s con campos requeridos vacíos", it.ID)
		}
		if it.Category != seed.CategoryEjercicio && it.Category != seed.CategoryPsicoeducacion {
			t.Fatalf("item %s con categoría inválida: %s", it.ID, it.Category)
		}
		// Un ID con prefijo 'ejercicio:' debe ser de categoría ejercicio; las
		// fichas ('ficha:') se validan en TestSeedCorpusCards.
		if strings.HasPrefix(it.ID, "ejercicio:") && it.Category != seed.CategoryEjercicio {
			t.Fatalf("item %s: categoría %s no coherente con el ID", it.ID, it.Category)
		}
	}
	// S1 exige un corpus mínimo de 50 ejercicios validados.
	if len(seed.Exercises) < 50 {
		t.Fatalf("corpus de ejercicios = %d; S1 exige 50+", len(seed.Exercises))
	}
	// Las cuatro categorías de ejercicio deben estar presentes.
	cats := map[string]int{}
	for _, e := range seed.Exercises {
		for _, tag := range e.Tags {
			cats[tag]++
		}
	}
	for _, want := range []string{"reframing", "evidence_log", "strengths", "growth"} {
		if cats[want] == 0 {
			t.Errorf("falta la categoría de ejercicio %q", want)
		}
	}
}
