// Package seed holds the curated clinical knowledge base that ships with the
// sidecar: validated psychological exercises and psychoeducation cards
// (Fase 2, S1). The content is embedded in Go (local-first, zero external
// dependencies) and loaded into the encrypted store + hybrid indexes through
// the search engine. Loading is idempotent by record ID.
//
// Both exercises and cards reuse the ConocimientoPsicoeducativo model from
// Fase 1, differentiated by Category ("ejercicio" vs "psicoeducacion"), so
// they are searchable through the existing hybrid search and get_exercise.
package seed

import (
	"fmt"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// Categories used to classify seed content.
const (
	CategoryEjercicio      = "ejercicio"
	CategoryPsicoeducacion = "psicoeducacion"
)

// LicenseOriginal marks content authored by the product (not sourced from
// third-party books/infographics). Third-party cards carry their verified
// license (local-RAG policy).
const LicenseOriginal = "original"

// Item is one curated knowledge-base entry.
type Item struct {
	ID       string
	Title    string
	Category string
	Content  string
	Source   string
	License  string
	Tags     []string
}

// All returns the full curated seed corpus (exercises + psychoeducation
// cards). It is assembled from the typed content files in this package.
func All() []Item {
	items := make([]Item, 0, len(Exercises)+len(Cards))
	items = append(items, Exercises...)
	items = append(items, Cards...)
	return items
}

// Load upserts the seed corpus into the engine. Each item is validated
// against its model invariants before indexing. It returns the number of
// records loaded. Re-running is safe (upsert by ID).
func Load(eng *search.Engine) (int, error) {
	n := 0
	for _, it := range All() {
		rec := models.ConocimientoPsicoeducativo{
			ID:       it.ID,
			Title:    it.Title,
			Category: it.Category,
			Content:  it.Content,
			Source:   it.Source,
			License:  it.License,
			Tags:     it.Tags,
		}
		if err := rec.Validate(); err != nil {
			return n, fmt.Errorf("seed %s inválido: %w", it.ID, err)
		}
		if err := eng.Upsert(it.ID, rec.Summary(), rec.Kind()); err != nil {
			return n, fmt.Errorf("seed %s: upsert: %w", it.ID, err)
		}
		n++
	}
	return n, nil
}
