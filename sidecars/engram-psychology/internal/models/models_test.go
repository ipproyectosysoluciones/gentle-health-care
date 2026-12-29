package models_test

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
)

func TestRegistroEmocionalValidate(t *testing.T) {
	ok := models.RegistroEmocional{
		ID: "reg:1", EmotionalState: "ansioso", EnergyLevel: 4, StressLevel: 7,
		Tags: []string{"trabajo"}, CreatedAt: time.Now(), UpdatedAt: time.Now(),
	}
	if err := ok.Validate(); err != nil {
		t.Fatalf("válido debe pasar: %v", err)
	}
	cases := []struct {
		name string
		mut  func(*models.RegistroEmocional)
	}{
		{"sin id", func(m *models.RegistroEmocional) { m.ID = "" }},
		{"sin estado", func(m *models.RegistroEmocional) { m.EmotionalState = "  " }},
		{"energía fuera de rango", func(m *models.RegistroEmocional) { m.EnergyLevel = 11 }},
		{"energía cero", func(m *models.RegistroEmocional) { m.EnergyLevel = 0 }},
		{"estrés fuera de rango", func(m *models.RegistroEmocional) { m.StressLevel = -1 }},
	}
	for _, c := range cases {
		m := ok
		c.mut(&m)
		if err := m.Validate(); err == nil {
			t.Errorf("%s: debía fallar", c.name)
		}
	}
}

func TestRegistroEmocionalSummaryAndKind(t *testing.T) {
	r := models.RegistroEmocional{
		ID: "reg:1", EmotionalState: "agotado", EnergyLevel: 2, StressLevel: 9,
		Tags: []string{"burnout"}, Notes: "semana intensa",
	}
	if r.Kind() != models.KindRegistro {
		t.Fatalf("kind = %s", r.Kind())
	}
	s := r.Summary()
	for _, want := range []string{"agotado", "energía 2", "estrés 9", "burnout", "semana intensa"} {
		if !strings.Contains(s, want) {
			t.Errorf("summary %q no contiene %q", s, want)
		}
	}
}

func TestEjercicioPsicologicoValidate(t *testing.T) {
	now := time.Now()
	done := now
	ok := models.EjercicioPsicologico{
		ID: "ejer:1", ExerciseType: "reframing", Prompt: "Reescribe el pensamiento",
		Completed: true, CompletedAt: &done, CreatedAt: now,
	}
	if err := ok.Validate(); err != nil {
		t.Fatalf("válido debe pasar: %v", err)
	}
	if err := (models.EjercicioPsicologico{ID: "e", ExerciseType: "x", Prompt: "p"}).Validate(); err != nil {
		t.Fatalf("sin completed debe pasar: %v", err)
	}
	cases := []struct {
		name string
		mut  func(*models.EjercicioPsicologico)
	}{
		{"sin prompt", func(m *models.EjercicioPsicologico) { m.Prompt = "" }},
		{"sin tipo", func(m *models.EjercicioPsicologico) { m.ExerciseType = "" }},
		{"completed sin fecha", func(m *models.EjercicioPsicologico) { m.Completed = true; m.CompletedAt = nil }},
	}
	for _, c := range cases {
		m := ok
		c.mut(&m)
		if err := m.Validate(); err == nil {
			t.Errorf("%s: debía fallar", c.name)
		}
	}
	if (models.EjercicioPsicologico{}).Kind() != models.KindEjercicio {
		t.Fatal("kind incorrecto")
	}
}

func TestPatronBurnoutValidate(t *testing.T) {
	ok := models.PatronBurnout{
		RiskLevel: "high", WindowDays: 14,
		Indicators: map[string]bool{"agotamiento": true},
	}
	if err := ok.Validate(); err != nil {
		t.Fatalf("válido debe pasar: %v", err)
	}
	for _, lvl := range []string{"low", "moderate", "high", "critical"} {
		p := ok
		p.RiskLevel = lvl
		if err := p.Validate(); err != nil {
			t.Errorf("nivel %s debía pasar: %v", lvl, err)
		}
	}
	if err := (models.PatronBurnout{RiskLevel: "extremo", WindowDays: 14}).Validate(); err == nil {
		t.Error("risk_level inválido debía fallar")
	}
	if err := (models.PatronBurnout{RiskLevel: "low", WindowDays: 7}).Validate(); err == nil {
		t.Error("window_days 7 debía fallar")
	}
	if (models.PatronBurnout{}).Kind() != models.KindPatron {
		t.Fatal("kind incorrecto")
	}
}

func TestConocimientoPsicoeducativoValidate(t *testing.T) {
	ok := models.ConocimientoPsicoeducativo{
		ID: "fich:1", Title: "Señales de burnout", Category: "psicoeducación",
		Content: "El burnout se manifiesta en tres dimensiones…",
		Source:  "WHO ICD-11", License: "CC-BY-4.0",
	}
	if err := ok.Validate(); err != nil {
		t.Fatalf("válido debe pasar: %v", err)
	}
	cases := []struct {
		name string
		mut  func(*models.ConocimientoPsicoeducativo)
	}{
		{"sin content", func(m *models.ConocimientoPsicoeducativo) { m.Content = "" }},
		{"sin license", func(m *models.ConocimientoPsicoeducativo) { m.License = "" }},
		{"sin title", func(m *models.ConocimientoPsicoeducativo) { m.Title = "" }},
	}
	for _, c := range cases {
		m := ok
		c.mut(&m)
		if err := m.Validate(); err == nil {
			t.Errorf("%s: debía fallar (política RAG local)", c.name)
		}
	}
	if (models.ConocimientoPsicoeducativo{}).Kind() != models.KindConocimiento {
		t.Fatal("kind incorrecto")
	}
}

func TestJSONRoundTrip(t *testing.T) {
	now := time.Now().UTC().Truncate(time.Second)
	done := now
	reg := models.RegistroEmocional{ID: "r", EmotionalState: "calmado", EnergyLevel: 6, StressLevel: 3, CreatedAt: now, UpdatedAt: now}
	eje := models.EjercicioPsicologico{ID: "e", ExerciseType: "evidence_log", Prompt: "Lista 3 logros", Completed: true, CompletedAt: &done, CreatedAt: now}
	pat := models.PatronBurnout{RiskLevel: "moderate", WindowDays: 30, Indicators: map[string]bool{"cinismo": true}}
	con := models.ConocimientoPsicoeducativo{ID: "c", Title: "T", Category: "cat", Content: "C", Source: "S", License: "MIT"}

	for i, v := range []any{reg, eje, pat, con} {
		b, err := json.Marshal(v)
		if err != nil {
			t.Fatalf("marshal %d: %v", i, err)
		}
		var back map[string]any
		if err := json.Unmarshal(b, &back); err != nil {
			t.Fatalf("unmarshal %d: %v", i, err)
		}
		if _, ok := back["id"]; i < 2 && !ok {
			t.Errorf("registro %d sin id en JSON", i)
		}
	}
	// omitempty: Notes vacíos no aparecen; completed_at presente cuando existe.
	b, _ := json.Marshal(reg)
	if strings.Contains(string(b), `"notes"`) {
		t.Error("notes vacío no debería incluirse (omitempty)")
	}
	b, _ = json.Marshal(eje)
	if !strings.Contains(string(b), `"completed_at"`) {
		t.Error("completed_at debería incluirse cuando existe")
	}
}
