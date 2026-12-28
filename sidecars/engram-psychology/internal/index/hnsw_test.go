package index_test

import (
	"math"
	"os"
	"path/filepath"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/index"
)

// unit builds a 768-dim one-hot-style unit vector: dimension d set to 1.
// Orthogonal vectors give cosine similarity 0 between different records,
// which makes expected rankings exact.
func unit(d, dim int) []float32 {
	v := make([]float32, dim)
	v[d] = 1
	return v
}

const dim = 768

func TestVectorIndexExactNearestNeighbor(t *testing.T) {
	idx := index.NewVectorIndex()
	ids := []string{"reg-1", "reg-2", "reg-3"}
	for i, id := range ids {
		if err := idx.Add(id, unit(i*13, dim)); err != nil {
			t.Fatalf("add %s: %v", id, err)
		}
	}
	if idx.Len() != 3 {
		t.Fatalf("len = %d, want 3", idx.Len())
	}

	// Query with reg-2's own vector: top-1 must be reg-2 with score ≈ 1.
	hits, err := idx.Search(unit(13, dim), 2)
	if err != nil {
		t.Fatalf("search: %v", err)
	}
	if len(hits) != 2 {
		t.Fatalf("hits = %d, want 2", len(hits))
	}
	if hits[0].ID != "reg-2" {
		t.Fatalf("top-1 = %s, want reg-2", hits[0].ID)
	}
	if math.Abs(float64(hits[0].Score-1)) > 1e-5 {
		t.Fatalf("top-1 score = %f, want ≈1", hits[0].Score)
	}
	// Orthogonal vectors: other hits must score ≈ 0.
	if math.Abs(float64(hits[1].Score)) > 1e-5 {
		t.Fatalf("top-2 score = %f, want ≈0 (ortogonales)", hits[1].Score)
	}
}

func TestVectorIndexAddBatchAndDelete(t *testing.T) {
	idx := index.NewVectorIndex()
	ids := []string{"a", "b", "c"}
	vecs := [][]float32{unit(0, dim), unit(100, dim), unit(200, dim)}
	if err := idx.AddBatch(ids, vecs); err != nil {
		t.Fatalf("addBatch: %v", err)
	}
	if idx.Len() != 3 {
		t.Fatalf("len = %d, want 3", idx.Len())
	}
	if !idx.Delete("b") {
		t.Fatal("delete(b) = false")
	}
	if idx.Delete("b") {
		t.Fatal("delete(b) dos veces = true")
	}
	if idx.Len() != 2 {
		t.Fatalf("len tras delete = %d, want 2", idx.Len())
	}
	if _, ok := idx.Lookup("b"); ok {
		t.Fatal("lookup(b) existió tras delete")
	}
	if err := idx.AddBatch([]string{"x"}, [][]float32{}); err == nil {
		t.Fatal("addBatch desalineado debe fallar")
	}
}

func TestVectorIndexPersistRoundTrip(t *testing.T) {
	dir := t.TempDir()
	idx := index.NewVectorIndex()
	ids := []string{"ejer-reframing", "ejer-evidencia", "fich-burnout"}
	for i, id := range ids {
		if err := idx.Add(id, unit(i*7+3, dim)); err != nil {
			t.Fatalf("add: %v", err)
		}
	}
	if err := idx.Save(dir); err != nil {
		t.Fatalf("save: %v", err)
	}
	if _, err := os.Stat(filepath.Join(dir, "vectors.gob")); err != nil {
		t.Fatalf("archivo de persistencia: %v", err)
	}

	loaded := index.NewVectorIndex()
	if err := loaded.Load(dir); err != nil {
		t.Fatalf("load: %v", err)
	}
	if loaded.Len() != len(ids) {
		t.Fatalf("len tras load = %d, want %d", loaded.Len(), len(ids))
	}
	hits, err := loaded.Search(unit(10, dim), 3)
	if err != nil {
		t.Fatalf("search tras load: %v", err)
	}
	if len(hits) == 0 || hits[0].ID != "ejer-evidencia" {
		t.Fatalf("top-1 tras load = %+v, want ejer-evidencia", hits)
	}
}

func TestVectorIndexUpsertSameID(t *testing.T) {
	// Regression: coder/hnsw v0.6 Add panics ("node not added") when the key
	// already exists. VectorIndex.Add must delete-then-insert so re-indexing
	// an existing record (e.g. complete_exercise) is a safe upsert.
	idx := index.NewVectorIndex()
	if err := idx.Add("reg:1", unit(5, dim)); err != nil {
		t.Fatalf("add 1: %v", err)
	}
	// Re-index the same ID with a different vector: must not panic.
	if err := idx.Add("reg:1", unit(9, dim)); err != nil {
		t.Fatalf("add 2 (upsert): %v", err)
	}
	if idx.Len() != 1 {
		t.Fatalf("len = %d, want 1 (upsert no duplica)", idx.Len())
	}
	// The stored vector must be the updated one.
	vec, ok := idx.Lookup("reg:1")
	if !ok {
		t.Fatal("lookup tras upsert")
	}
	if vec[9] != 1 {
		t.Fatalf("vector no actualizado: %v", vec)
	}
	// AddBatch over an existing ID must also be safe.
	if err := idx.AddBatch([]string{"reg:1", "reg:2"}, [][]float32{unit(9, dim), unit(1, dim)}); err != nil {
		t.Fatalf("addBatch upsert: %v", err)
	}
	if idx.Len() != 2 {
		t.Fatalf("len = %d, want 2", idx.Len())
	}
}

func TestVectorIndexEmptyAndErrors(t *testing.T) {
	idx := index.NewVectorIndex()
	hits, err := idx.Search(unit(0, dim), 5)
	if err != nil {
		t.Fatalf("search sobre índice vacío: %v", err)
	}
	if hits != nil {
		t.Fatalf("hits = %v, want nil", hits)
	}
	if err := idx.Add("", nil); err == nil {
		t.Fatal("add de vector vacío debe fallar")
	}
}
