package index_test

import (
	"path/filepath"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/index"
)

func openBM25(t *testing.T) *index.LexicalIndex {
	t.Helper()
	l, err := index.OpenLexical(filepath.Join(t.TempDir(), "bm25"))
	if err != nil {
		t.Fatalf("open: %v", err)
	}
	t.Cleanup(func() { _ = l.Close() })
	return l
}

const seedDocs = "seed corpus"

func seed(t *testing.T, l *index.LexicalIndex) {
	t.Helper()
	ids := []string{"ejer-reframing", "ejer-evidencia", "fich-burnout", "fich-impostor"}
	texts := []string{
		"Ejercicio de reframing: reescribe el pensamiento negativo sobre tu desempeño laboral con evidencia concreta.",
		"Registro de evidencia: anota tres logros verificables de esta semana para combatir el síndrome del impostor.",
		"El burnout laboral aparece por estrés crónico no manejado: signos de agotamiento, cinismo y baja eficacia.",
		"El síndrome del impostor hace dudar de los logros propios aunque haya evidencia objetiva de competencia.",
	}
	if err := l.AddBatch(ids, texts); err != nil {
		t.Fatalf("seed batch: %v", err)
	}
}

func TestBM25LexicalMatchAndRanking(t *testing.T) {
	l := openBM25(t)
	seed(t, l)

	hits, err := l.Search("impostor", 4)
	if err != nil {
		t.Fatalf("search impostor: %v", err)
	}
	if len(hits) < 2 {
		t.Fatalf("hits = %d, want >= 2 (ejer-evidencia y fich-impostor mencionan impostor)", len(hits))
	}
	if hits[0].ID != "fich-impostor" && hits[0].ID != "ejer-evidencia" {
		t.Fatalf("top-1 = %s, want un doc con 'impostor'", hits[0].ID)
	}
	// BM25: el score debe ser mayor que cero y ordenado descendentemente.
	if hits[0].Score <= 0 || hits[0].Score < hits[len(hits)-1].Score {
		t.Fatalf("ranking roto: %+v", hits)
	}
}

func TestBM25TermFrequencyBoosts(t *testing.T) {
	l := openBM25(t)
	if err := l.Add("a", "estres estres estres descanso"); err != nil {
		t.Fatalf("add a: %v", err)
	}
	if err := l.Add("b", "estres descanso"); err != nil {
		t.Fatalf("add b: %v", err)
	}
	hits, err := l.Search("estres", 2)
	if err != nil || len(hits) != 2 {
		t.Fatalf("hits = %v err = %v", hits, err)
	}
	if hits[0].ID != "a" {
		t.Fatalf("top-1 = %s, want 'a' (mayor frecuencia)", hits[0].ID)
	}
}

func TestBM25SpanishAnalyzerAccentsAndCase(t *testing.T) {
	l := openBM25(t)
	seed(t, l)
	// El analizador español minusculiza; 'Burnout' y 'burnout' deben matchear.
	hits, err := l.Search("Burnout", 4)
	if err != nil || len(hits) < 1 {
		t.Fatalf("Burnout case-insensitive falló: %v err=%v", hits, err)
	}
}

func TestBM25DeleteRemovesFromResults(t *testing.T) {
	l := openBM25(t)
	seed(t, l)
	if err := l.Delete("fich-impostor"); err != nil {
		t.Fatalf("delete: %v", err)
	}
	hits, err := l.Search("impostor", 4)
	if err != nil {
		t.Fatalf("search: %v", err)
	}
	for _, h := range hits {
		if h.ID == "fich-impostor" {
			t.Fatal("fich-impostor sigue apareciendo tras delete")
		}
	}
	if n, _ := l.DocCount(); n != 3 {
		t.Fatalf("docCount = %d, want 3", n)
	}
}

func TestBM25PersistenceAcrossReopen(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "bm25")
	l, err := index.OpenLexical(dir)
	if err != nil {
		t.Fatalf("open 1: %v", err)
	}
	seed(t, l)
	if err := l.Close(); err != nil {
		t.Fatalf("close: %v", err)
	}

	l2, err := index.OpenLexical(dir)
	if err != nil {
		t.Fatalf("open 2 (reabrir): %v", err)
	}
	t.Cleanup(func() { _ = l2.Close() })
	n, err := l2.DocCount()
	if err != nil || n != 4 {
		t.Fatalf("docCount tras reabrir = %d err = %v, want 4", n, err)
	}
	hits, err := l2.Search("impostor", 4)
	if err != nil || len(hits) < 1 {
		t.Fatalf("search tras reabrir: %v err = %v", hits, err)
	}
}

func TestBM25Errors(t *testing.T) {
	l := openBM25(t)
	if err := l.Add("x", ""); err == nil {
		t.Fatal("add texto vacío debe fallar")
	}
	if err := l.AddBatch([]string{"a"}, []string{}); err == nil {
		t.Fatal("batch desalineado debe fallar")
	}
	hits, err := l.Search("", 5)
	if err != nil || hits != nil {
		t.Fatalf("query vacía debe ser nil,nil; got %v err %v", hits, err)
	}
}
