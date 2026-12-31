package index

import (
	"fmt"
	"sync"

	bleve "github.com/blevesearch/bleve/v2"
	"github.com/blevesearch/bleve/v2/mapping"

	// Registro del analizador español (lowercase + elisión + stop words + stemmer).
	_ "github.com/blevesearch/bleve/v2/analysis/lang/es"
)

// LexicalIndex is the BM25 leg of the hybrid search (S3), backed by bleve
// with the Spanish analyzer (lowercase + elision + stop words + stemmer).
// The index is inherently on-disk: opening it loads the persisted state and
// Close flushes, so Persist/Load of S3 is the open/close lifecycle itself.
type LexicalIndex struct {
	mu  sync.RWMutex
	idx bleve.Index
}

// doc is the indexed shape of one record.
type doc struct {
	Content string `json:"content"`
}

// newMapping builds the index mapping: one content field analyzed in Spanish.
func newMapping() mapping.IndexMapping {
	im := bleve.NewIndexMapping()
	im.DefaultAnalyzer = "es"
	return im
}

// OpenLexical opens (or creates) the on-disk BM25 index at dir.
func OpenLexical(dir string) (*LexicalIndex, error) {
	idx, err := bleve.Open(dir)
	if err == nil {
		return &LexicalIndex{idx: idx}, nil
	}
	idx, err = bleve.New(dir, newMapping())
	if err != nil {
		return nil, fmt.Errorf("creando índice BM25 en %s: %w", dir, err)
	}
	return &LexicalIndex{idx: idx}, nil
}

// Add indexes one record's text under id (overwrites on re-add).
func (l *LexicalIndex) Add(id, text string) error {
	if text == "" {
		return fmt.Errorf("texto vacío para %q", id)
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	if err := l.idx.Index(id, doc{Content: text}); err != nil {
		return fmt.Errorf("indexando %q: %w", id, err)
	}
	return nil
}

// AddBatch indexes many records in one transaction.
func (l *LexicalIndex) AddBatch(ids, texts []string) error {
	if len(ids) != len(texts) {
		return fmt.Errorf("ids=%d texts=%d desalineados", len(ids), len(texts))
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	batch := l.idx.NewBatch()
	for i, id := range ids {
		if texts[i] == "" {
			return fmt.Errorf("texto vacío para %q", id)
		}
		batch.Index(id, doc{Content: texts[i]})
	}
	if err := l.idx.Batch(batch); err != nil {
		return fmt.Errorf("batch: %w", err)
	}
	return nil
}

// Search runs a BM25 query and returns the top-k hits (bleve score order).
func (l *LexicalIndex) Search(query string, k int) ([]Scored, error) {
	if query == "" {
		return nil, nil
	}
	l.mu.RLock()
	defer l.mu.RUnlock()
	req := bleve.NewSearchRequestOptions(bleve.NewMatchQuery(query), k, 0, false)
	res, err := l.idx.Search(req)
	if err != nil {
		return nil, fmt.Errorf("search %q: %w", query, err)
	}
	out := make([]Scored, 0, len(res.Hits))
	for _, h := range res.Hits {
		out = append(out, Scored{ID: h.ID, Score: float32(h.Score)})
	}
	return out, nil
}

// Delete removes a record from the index.
func (l *LexicalIndex) Delete(id string) error {
	l.mu.Lock()
	defer l.mu.Unlock()
	if err := l.idx.Delete(id); err != nil {
		return fmt.Errorf("delete %q: %w", id, err)
	}
	return nil
}

// DocCount returns the number of indexed records.
func (l *LexicalIndex) DocCount() (uint64, error) {
	l.mu.RLock()
	defer l.mu.RUnlock()
	return l.idx.DocCount()
}

// Close flushes and closes the on-disk index.
func (l *LexicalIndex) Close() error {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.idx.Close()
}
