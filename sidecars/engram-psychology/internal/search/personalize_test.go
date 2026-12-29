package search_test

import (
	"reflect"
	"strings"
	"testing"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

func TestContextFromCheckinsEmpty(t *testing.T) {
	ctx := search.ContextFromCheckins(nil, 14)
	if ctx.HasData() {
		t.Errorf("sin check-ins no debería haber datos: %+v", ctx)
	}
	if frag := ctx.PromptFragment(); frag != "" {
		t.Errorf("sin check-ins el fragmento debería ser vacío, got %q", frag)
	}
	var zero search.UserContext
	if frag := zero.PromptFragment(); frag != "" {
		t.Errorf("UserContext cero: el fragmento debería ser vacío, got %q", frag)
	}
}

func TestContextFromCheckinsAggregation(t *testing.T) {
	now := time.Now()
	// Orden de entrada deliberadamente revuelto: LastState debe salir del
	// CreatedAt máximo (c3), no de la posición.
	checkins := []models.RegistroEmocional{
		{ID: "c2", EmotionalState: "nervioso", StressLevel: 6, EnergyLevel: 3, Tags: []string{"trabajo"}, CreatedAt: now.Add(-48 * time.Hour)},
		{ID: "c3", EmotionalState: "ansioso", StressLevel: 7, EnergyLevel: 4, Tags: []string{" Sueño "}, CreatedAt: now.Add(-24 * time.Hour)},
		{ID: "c1", EmotionalState: "calmado", StressLevel: 8, EnergyLevel: 2, Tags: []string{"Trabajo"}, CreatedAt: now.Add(-72 * time.Hour)},
	}
	ctx := search.ContextFromCheckins(checkins, 14)
	if !ctx.HasData() {
		t.Fatalf("con check-ins debería haber datos: %+v", ctx)
	}
	if ctx.Checkins != 3 {
		t.Errorf("Checkins = %d, want 3", ctx.Checkins)
	}
	if ctx.AvgStress != 7.0 {
		t.Errorf("AvgStress = %v, want 7.0", ctx.AvgStress)
	}
	if ctx.AvgEnergy != 3.0 {
		t.Errorf("AvgEnergy = %v, want 3.0", ctx.AvgEnergy)
	}
	wantTags := []string{"trabajo", "sueño"}
	if !reflect.DeepEqual(ctx.TopTags, wantTags) {
		t.Errorf("TopTags = %v, want %v", ctx.TopTags, wantTags)
	}
	if ctx.LastState != "ansioso" {
		t.Errorf("LastState = %q, want %q (máx CreatedAt, indep. del orden)", ctx.LastState, "ansioso")
	}
	if ctx.WindowDays != 14 {
		t.Errorf("WindowDays = %d, want 14", ctx.WindowDays)
	}
}

func TestPromptFragmentNeverIncludesNotes(t *testing.T) {
	// S6: las Notes del check-in son historia emocional privada y nunca
	// deben llegar a un prompt.
	checkins := []models.RegistroEmocional{
		{
			ID: "c1", EmotionalState: "ansioso", StressLevel: 9, EnergyLevel: 2,
			Tags: []string{"trabajo"}, Notes: "SENSIBLE-42 diario íntimo",
			CreatedAt: time.Now(),
		},
	}
	ctx := search.ContextFromCheckins(checkins, 14)
	frag := ctx.PromptFragment()
	if strings.Contains(frag, "SENSIBLE-42") {
		t.Errorf("el fragmento no debería incluir Notes (S6): %q", frag)
	}
}

func TestPromptFragmentPopulated(t *testing.T) {
	now := time.Now()
	checkins := []models.RegistroEmocional{
		{ID: "c1", EmotionalState: "nervioso", StressLevel: 8, EnergyLevel: 2, Tags: []string{"Trabajo"}, CreatedAt: now.Add(-72 * time.Hour)},
		{ID: "c2", EmotionalState: "ansioso", StressLevel: 6, EnergyLevel: 3, Tags: []string{"trabajo"}, CreatedAt: now.Add(-48 * time.Hour)},
		{ID: "c3", EmotionalState: "ansioso", StressLevel: 7, EnergyLevel: 4, Tags: []string{" Sueño "}, CreatedAt: now.Add(-24 * time.Hour)},
	}
	frag := search.ContextFromCheckins(checkins, 14).PromptFragment()
	for _, want := range []string{
		"Contexto del usuario", "3 check-in(s)", "14 días",
		"7.0", "3.0", "trabajo", "sueño", "ansioso",
		"Tenlo en cuenta al adaptar el ejercicio.",
	} {
		if !strings.Contains(frag, want) {
			t.Errorf("fragmento = %q; no contiene %q", frag, want)
		}
	}
	if strings.Contains(frag, "\n") {
		t.Errorf("el fragmento debería ser una sola línea: %q", frag)
	}
}

func TestPromptFragmentOmitsEmptyClauses(t *testing.T) {
	// Medias 0 → se omite la cláusula estrés/energía; sin tags ni estado →
	// se omiten esas cláusulas; el resto se mantiene.
	ctx := search.UserContext{Checkins: 1, WindowDays: 14}
	frag := ctx.PromptFragment()
	if strings.Contains(frag, "estrés") || strings.Contains(frag, "energía") {
		t.Errorf("no debería incluir cláusula de estrés/energía con medias 0: %q", frag)
	}
	if strings.Contains(frag, "etiquetas") {
		t.Errorf("no debería incluir cláusula de etiquetas vacías: %q", frag)
	}
	if strings.Contains(frag, "último estado") {
		t.Errorf("no debería incluir cláusula de último estado vacía: %q", frag)
	}
	if !strings.Contains(frag, "1 check-in(s)") || !strings.Contains(frag, "14 días") {
		t.Errorf("fragmento = %q; falta conteo/ventana", frag)
	}
}
