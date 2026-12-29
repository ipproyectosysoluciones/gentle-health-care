// Package index wraps the vector (HNSW) and lexical (BM25) indexes used by
// the hybrid clinical search. This file implements S2: a VectorIndex over
// github.com/coder/hnsw with Add, Delete, Search and Save/Load persistence
// (the paper's original "klauspost/hnsw" does not exist; see
// odd/tasks/engram-psychology-sidecar.md L5).
//
// Design note (coder/hnsw v0.6.1 bugs): the library's Add panics
// ("node not added") when re-indexing an existing key, and Delete of the last
// node leaves an empty layer that makes Dims() dereference nil. Rather than
// fight those edge cases, VectorIndex keeps an id→vector map as the source of
// truth and rebuilds the HNSW graph from it on every mutation and on Load.
// The graph is therefore always consistent; the rebuild is O(n log n) per
// mutation, which is acceptable for the local-first Phase 1 KB (bulk seeding
// uses AddBatch, a single rebuild). Phase 2 may switch to incremental inserts
// if the corpus grows past what rebuild-per-mutation handles comfortably.
package index

import (
	"encoding/gob"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"sync"

	hnsw "github.com/coder/hnsw"
)

// Scored is a search hit: the record ID and its similarity score
// (cosine similarity in [0..1] for L2-normalized e5 vectors).
type Scored struct {
	ID    string  `json:"id"`
	Score float32 `json:"score"`
}

// VectorIndex is a thread-safe HNSW search structure over string IDs. The
// authoritative record set is the nodes map; the HNSW graph is derived and
// rebuilt from it (see the package comment).
type VectorIndex struct {
	mu    sync.RWMutex
	g     *hnsw.Graph[string]
	nodes map[string][]float32
}

// NewVectorIndex builds an empty index with recall-tuned defaults for
// clinical search (M=16, Ml=0.25, EfSearch=64).
func NewVectorIndex() *VectorIndex {
	v := &VectorIndex{nodes: map[string][]float32{}}
	v.rebuild()
	return v
}

// rebuild recreates the HNSW graph from the nodes map. Callers hold the lock.
func (v *VectorIndex) rebuild() {
	g := hnsw.NewGraph[string]()
	g.Distance = hnsw.CosineDistance
	g.M = 16
	g.Ml = 0.25
	g.EfSearch = 64
	if len(v.nodes) > 0 {
		nodes := make([]hnsw.Node[string], 0, len(v.nodes))
		for id, vec := range v.nodes {
			nodes = append(nodes, hnsw.Node[string]{Key: id, Value: vec})
		}
		g.Add(nodes...) // fresh graph: no duplicate keys
	}
	v.g = g
}

// Add inserts or overwrites a vector under the given record ID (upsert).
func (v *VectorIndex) Add(id string, vec []float32) error {
	if id == "" {
		return fmt.Errorf("id vacío")
	}
	if len(vec) == 0 {
		return fmt.Errorf("vector vacío para %q", id)
	}
	v.mu.Lock()
	defer v.mu.Unlock()
	v.nodes[id] = vec
	v.rebuild()
	return nil
}

// AddBatch inserts many vectors with a single graph rebuild; IDs and vectors
// must align. This is the efficient path for bulk seeding.
func (v *VectorIndex) AddBatch(ids []string, vecs [][]float32) error {
	if len(ids) != len(vecs) {
		return fmt.Errorf("ids=%d vecs=%d desalineados", len(ids), len(vecs))
	}
	v.mu.Lock()
	defer v.mu.Unlock()
	for i, id := range ids {
		if id == "" {
			return fmt.Errorf("id vacío en posición %d", i)
		}
		if len(vecs[i]) == 0 {
			return fmt.Errorf("vector vacío para %q", id)
		}
		v.nodes[id] = vecs[i]
	}
	v.rebuild()
	return nil
}

// Search returns the k nearest record IDs by cosine similarity, best first.
func (v *VectorIndex) Search(vec []float32, k int) ([]Scored, error) {
	if len(vec) == 0 {
		return nil, fmt.Errorf("vector de consulta vacío")
	}
	v.mu.RLock()
	defer v.mu.RUnlock()
	if v.g.Len() == 0 {
		return nil, nil
	}
	nodes := v.g.Search(vec, k)
	out := make([]Scored, 0, len(nodes))
	for _, n := range nodes {
		out = append(out, Scored{ID: n.Key, Score: 1 - hnsw.CosineDistance(vec, n.Value)})
	}
	// coder/hnsw no garantiza que Search devuelva los nodos ordenados por
	// distancia. Ordenamos por score descendente (mayor similitud primero) para
	// que Search/Similar sean deterministas y los ranks de la fusión RRF —que
	// usan la posición— sean correctos.
	sort.Slice(out, func(i, j int) bool { return out[i].Score > out[j].Score })
	return out, nil
}

// Delete removes a record; reports whether it existed.
func (v *VectorIndex) Delete(id string) bool {
	v.mu.Lock()
	defer v.mu.Unlock()
	if _, ok := v.nodes[id]; !ok {
		return false
	}
	delete(v.nodes, id)
	v.rebuild()
	return true
}

// Len returns the number of indexed records.
func (v *VectorIndex) Len() int {
	v.mu.RLock()
	defer v.mu.RUnlock()
	return len(v.nodes)
}

// Lookup returns the stored vector for an ID.
func (v *VectorIndex) Lookup(id string) ([]float32, bool) {
	v.mu.RLock()
	defer v.mu.RUnlock()
	vec, ok := v.nodes[id]
	return vec, ok
}

// vectorFile is the on-disk persistence format (gob of the nodes map).
const vectorFile = "vectors.gob"

// Save persists the nodes map under dir.
func (v *VectorIndex) Save(dir string) error {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return fmt.Errorf("creando %s: %w", dir, err)
	}
	v.mu.RLock()
	defer v.mu.RUnlock()
	f, err := os.Create(filepath.Join(dir, vectorFile))
	if err != nil {
		return fmt.Errorf("creando archivo: %w", err)
	}
	defer f.Close()
	if err := gob.NewEncoder(f).Encode(v.nodes); err != nil {
		return fmt.Errorf("codificando nodos: %w", err)
	}
	return nil
}

// Load restores a previously Saved index from dir and rebuilds the graph.
func (v *VectorIndex) Load(dir string) error {
	f, err := os.Open(filepath.Join(dir, vectorFile))
	if err != nil {
		return fmt.Errorf("abriendo %s: %w", vectorFile, err)
	}
	defer f.Close()
	nodes := map[string][]float32{}
	if err := gob.NewDecoder(f).Decode(&nodes); err != nil {
		return fmt.Errorf("decodificando nodos: %w", err)
	}
	v.mu.Lock()
	defer v.mu.Unlock()
	v.nodes = nodes
	v.rebuild()
	return nil
}
