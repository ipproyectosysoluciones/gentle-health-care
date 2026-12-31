// Package search implements the Phase 1 hybrid search engine (S4): it owns
// the clinical record store, the HNSW vector index and the BM25 lexical
// index, and fuses both result lists with Reciprocal Rank Fusion.
package search

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/index"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/keys"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/store"
)

// RRFK is the standard Reciprocal Rank Fusion constant.
const RRFK = 60.0

// Record is the persisted clinical envelope. Phase 2 (S5/S9) will replace
// this with the four clinical models; the JSON envelope keeps the wire
// contract stable.
type Record struct {
	ID        string    `json:"id"`
	Text      string    `json:"text"`
	Kind      string    `json:"kind"` // registro | ejercicio | fichas | unknown
	Contexto  string    `json:"contexto,omitempty"`
	Respuesta string    `json:"respuesta,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	ActualizadoEn time.Time `json:"actualizado_en,omitempty"`
}

// Hit is a fused search result.
type Hit struct {
	ID          string  `json:"id"`
	Score       float64 `json:"score"`
	FromVector  bool    `json:"from_vector"`
	FromLexical bool    `json:"from_lexical"`
}

// Engine wires the store, both indexes and the embedder behind one API.
type Engine struct {
	emb embedder.Embedder
	vec *index.VectorIndex
	lex *index.LexicalIndex
	st  *store.Store
	dir string
	mu  sync.Mutex
}

// Options configures New. Embedder may be nil (lexical-only mode, used by
// tests without ONNX assets and by degraded local installs).
type Options struct {
	Embedder embedder.Embedder
	Dir      string
}

// New opens (or creates) the engine under dir: BadgerDB store, BM25 index
// and the vector index (restoring vectors.hnsw when present).
func New(opts Options) (*Engine, error) {
	if opts.Dir == "" {
		return nil, fmt.Errorf("search: Dir requerido")
	}
	key, err := keys.Resolve(opts.Dir, os.Getenv("EP_PASSPHRASE"))
	if err != nil {
		return nil, fmt.Errorf("search: clave de cifrado: %w", err)
	}
	st, err := store.Open(filepath.Join(opts.Dir, "badger"), key)
	if err != nil {
		return nil, err
	}
	lex, err := index.OpenLexical(filepath.Join(opts.Dir, "indexes", "bm25"))
	if err != nil {
		_ = st.Close()
		return nil, err
	}
	vec := index.NewVectorIndex()
	if _, err := os.Stat(filepath.Join(opts.Dir, "vectors.gob")); err == nil {
		if err := vec.Load(opts.Dir); err != nil {
			_ = st.Close()
			_ = lex.Close()
			return nil, fmt.Errorf("restaurando índice vectorial: %w", err)
		}
	}
	return &Engine{emb: opts.Embedder, vec: vec, lex: lex, st: st, dir: opts.Dir}, nil
}

// Upsert indexes one record: embeds it as a passage, adds it to both
// indexes and persists it in the encrypted store.
func (e *Engine) Upsert(id, text, kind string) error {
	if id == "" || text == "" {
		return fmt.Errorf("upsert: id y text son requeridos")
	}
	e.mu.Lock()
	defer e.mu.Unlock()

	now := time.Now().UTC()
	rec := Record{ID: id, Text: text, Kind: kind, CreatedAt: now, ActualizadoEn: now}
	// en updates, preserva el CreatedAt original del record persistido
	if prev, err := e.st.Get(id); err == nil {
		var old Record
		if json.Unmarshal(prev, &old) == nil && !old.CreatedAt.IsZero() {
			rec.CreatedAt = old.CreatedAt
		}
	}

	if e.emb != nil {
		vecs, err := e.emb.Embed(embedder.KindPassage, []string{text})
		if err != nil {
			return fmt.Errorf("upsert %s: embed: %w", id, err)
		}
		if err := e.vec.Add(id, vecs[0]); err != nil {
			return fmt.Errorf("upsert %s: vector: %w", id, err)
		}
	}
	if err := e.lex.Add(id, text); err != nil {
		return fmt.Errorf("upsert %s: lexical: %w", id, err)
	}
	payload, err := json.Marshal(rec)
	if err != nil {
		return fmt.Errorf("upsert %s: marshal: %w", id, err)
	}
	if err := e.st.Put(id, payload); err != nil {
		return fmt.Errorf("upsert %s: store: %w", id, err)
	}
	return e.vec.Save(e.dir)
}

// Get returns the stored record for id.
func (e *Engine) Get(id string) (Record, error) {
	var rec Record
	data, err := e.st.Get(id)
	if err != nil {
		return rec, err
	}
	if err := json.Unmarshal(data, &rec); err != nil {
		return rec, fmt.Errorf("record %s corrupto: %w", id, err)
	}
	return rec, nil
}

// Search runs hybrid search: embeds the query, searches both indexes and
// fuses the rankings with RRF. With a nil embedder it degrades to lexical.
func (e *Engine) Search(query string, k int) ([]Hit, error) {
	if query == "" {
		return nil, fmt.Errorf("search: query requerido")
	}
	if k <= 0 {
		k = 10
	}
	e.mu.Lock()
	defer e.mu.Unlock()

	lexHits, err := e.lex.Search(query, k*3)
	if err != nil {
		return nil, err
	}
	var vecHits []index.Scored
	if e.emb != nil && e.vec.Len() > 0 {
		qv, err := e.emb.Embed(embedder.KindQuery, []string{query})
		if err != nil {
			return nil, fmt.Errorf("search: embed query: %w", err)
		}
		vecHits, err = e.vec.Search(qv[0], k*3)
		if err != nil {
			return nil, fmt.Errorf("search: vector: %w", err)
		}
	}
	return rrfFuse(lexHits, vecHits, k), nil
}

// Similar returns records nearest to an already-indexed record (S4 contract
// /similar). Requires the embedder.
func (e *Engine) Similar(id string, k int) ([]Hit, error) {
	if k <= 0 {
		k = 10
	}
	e.mu.Lock()
	defer e.mu.Unlock()
	vec, ok := e.vec.Lookup(id)
	if !ok {
		return nil, fmt.Errorf("similar: %s no indexado (requiere embedder)", id)
	}
	found, err := e.vec.Search(vec, k+1)
	if err != nil {
		return nil, err
	}
	hits := make([]Hit, 0, len(found))
	for _, s := range found {
		if s.ID == id {
			continue
		}
		hits = append(hits, Hit{ID: s.ID, Score: float64(s.Score), FromVector: true})
		if len(hits) == k {
			break
		}
	}
	return hits, nil
}

// Delete removes a record from store and both indexes.
func (e *Engine) Delete(id string) error {
	e.mu.Lock()
	defer e.mu.Unlock()
	ok, err := e.st.Delete(id)
	if err != nil {
		return err
	}
	if ok {
		_ = e.vec.Delete(id)
	}
	_ = e.lex.Delete(id)
	return e.vec.Save(e.dir)
}

// checkinPrefix namespaces structured emotional check-ins in the store,
// separate from the knowledge-base records (which are indexed for search).
const checkinPrefix = "checkin:"

// RecordCheckin stores a structured emotional check-in for time-window
// analysis (Fase 2 T4). Check-ins are the user's private emotional history:
// they are persisted encrypted but NOT indexed in the vector/lexical search
// (those indexes are for knowledge-base content, not personal emotional data).
func (e *Engine) RecordCheckin(rec models.RegistroEmocional) error {
	if err := rec.Validate(); err != nil {
		return err
	}
	data, err := json.Marshal(rec)
	if err != nil {
		return fmt.Errorf("record checkin %s: marshal: %w", rec.ID, err)
	}
	e.mu.Lock()
	defer e.mu.Unlock()
	return e.st.Put(checkinPrefix+rec.ID, data)
}

// CheckinsInRange returns the structured check-ins recorded within
// [start, end], sorted by creation time. Used by burnout-pattern detection.
func (e *Engine) CheckinsInRange(start, end time.Time) ([]models.RegistroEmocional, error) {
	var out []models.RegistroEmocional
	e.mu.Lock()
	defer e.mu.Unlock()
	err := e.st.List(func(id string, value []byte) error {
		if !strings.HasPrefix(id, checkinPrefix) {
			return nil
		}
		var rec models.RegistroEmocional
		if err := json.Unmarshal(value, &rec); err != nil {
			return nil // not a check-in (or corrupt); skip
		}
		if !rec.CreatedAt.Before(start) && !rec.CreatedAt.After(end) {
			out = append(out, rec)
		}
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("checkins in range: %w", err)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].CreatedAt.Before(out[j].CreatedAt) })
	return out, nil
}

// GetExercise busca ejercicios psicológicos por tipo y contexto opcional.
// kind: "reframing", "evidence_log", "strengths_inventory", "growth_mindset"
// contexto: opcional, para filtrar por contexto del usuario
// k: cantidad de resultados a retornar (default 1)
func (e *Engine) GetExercise(tipo, contexto string, k int) ([]Record, error) {
	if k <= 0 {
		k = 1
	}
	var out []Record
	e.mu.Lock()
	defer e.mu.Unlock()
	err := e.st.List(func(id string, value []byte) error {
		var rec Record
		if err := json.Unmarshal(value, &rec); err != nil {
			return nil
		}
		if rec.Kind != tipo {
			return nil
		}
		if contexto != "" && rec.Contexto != contexto {
			return nil
		}
		out = append(out, rec)
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("get exercise: %w", err)
	}
	// Simple sort by created_at desc, then take top k
	sort.Slice(out, func(i, j int) bool { return out[i].CreatedAt.After(out[j].CreatedAt) })
	if len(out) > k {
		out = out[:k]
	}
	return out, nil
}

// CompleteExercise marca un ejercicio como completado y guarda la respuesta.
// Retorna (tok, id) donde tok indica éxito y id es el registro actualizado.
func (e *Engine) CompleteExercise(ejercicioID, respuesta string) (bool, string, error) {
	e.mu.Lock()
	defer e.mu.Unlock()
	// Buscar el ejercicio por ID usando List
	var foundID string
	err := e.st.List(func(id string, value []byte) error {
		var rec Record
		if err := json.Unmarshal(value, &rec); err != nil {
			return nil
		}
		if rec.ID == ejercicioID && rec.Kind == "ejercicio" {
			foundID = id
			return nil // stop iteration
		}
		return nil
	})
	if err != nil {
		return false, "", fmt.Errorf("error searching exercise: %w", err)
	}
	if foundID == "" {
		return false, "", fmt.Errorf("ejercicio no encontrado: id=%s", ejercicioID)
	}
	// Actualizar la respuesta del ejercicio existente
	var rec Record
	err = json.Unmarshal([]byte(""), &rec) // dummy to get zero values
	// Re-read the found record from store using Put with the updated data
	// We need to get the existing record first - use List to find it, then Put
	// Actually, we already found it in the List above, but we need to re-fetch or use the found values
	// Since List returns all matching records, let's do a second pass to get the specific one
	// For simplicity, we'll use Put with a constructed record
	// First, let's get the existing record data by reading it back
	var existing Record
 readErr := e.st.List(func(id string, value []byte) error {
	 if id == foundID {
		 if err := json.Unmarshal(value, &existing); err == nil {
			 return nil // found it, stop
		 }
	 }
	 return nil
 })
	if readErr != nil {
		return false, "", fmt.Errorf("error re-reading exercise: %w", readErr)
	}
	// Update the response
	existing.Respuesta = respuesta
	existing.ActualizadoEn = time.Now().UTC()
	// Guardar usando Put
	data, marshalErr := json.Marshal(existing)
	if marshalErr != nil {
		return false, "", fmt.Errorf("marshal ejercicio: %w", marshalErr)
	}
	err = e.st.Put(foundID, data)
	if err != nil {
		return false, "", fmt.Errorf("guardar ejercicio completado: %w", err)
	}
	return true, foundID, nil
}

// Embed exposes the embedder for the /embed endpoint (requires embedder).
func (e *Engine) Embed(kind embedder.Kind, texts []string) ([][]float32, error) {
	if e.emb == nil {
		return nil, fmt.Errorf("embed: embedder no disponible (assets del modelo ausentes)")
	}
	if len(texts) == 0 {
		return nil, fmt.Errorf("embed: texts requerido")
	}
	return e.emb.Embed(kind, texts)
}

// Close flushes the store, lexical index and vector graph.
func (e *Engine) Close() error {
	e.mu.Lock()
	defer e.mu.Unlock()
	_ = e.vec.Save(e.dir)
	_ = e.lex.Close()
	return e.st.Close()
}

// rrfFuse merges lexical and vector rankings with Reciprocal Rank Fusion:
// score(d) = Σ 1/(K + rank(d)) over the lists where d appears.
func rrfFuse(lex []index.Scored, vec []index.Scored, k int) []Hit {
	type acc struct {
		score    float64
		vec, lex bool
	}
	order := make([]string, 0, len(lex)+len(vec))
	seen := map[string]*acc{}
	get := func(id string) *acc {
		if a, ok := seen[id]; ok {
			return a
		}
		a := &acc{}
		seen[id] = a
		order = append(order, id)
		return a
	}
	for rank, h := range lex {
		a := get(h.ID)
		a.score += 1.0 / (RRFK + float64(rank+1))
		a.lex = true
	}
	for rank, h := range vec {
		a := get(h.ID)
		a.score += 1.0 / (RRFK + float64(rank+1))
		a.vec = true
	}
	hits := make([]Hit, 0, len(order))
	for _, id := range order {
		a := seen[id]
		hits = append(hits, Hit{ID: id, Score: a.score, FromVector: a.vec, FromLexical: a.lex})
	}
	// stable sort by fused score desc
	for i := 1; i < len(hits); i++ {
		for j := i; j > 0 && hits[j].Score > hits[j-1].Score; j-- {
			hits[j], hits[j-1] = hits[j-1], hits[j]
		}
	}
	if len(hits) > k {
		hits = hits[:k]
	}
	return hits
}
