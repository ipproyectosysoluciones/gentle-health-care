package patterns_test

import (
	"testing"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/patterns"
)

var now = time.Date(2026, 12, 28, 12, 0, 0, 0, time.UTC)

// ci builds a check-in recorded daysAgo before now.
func ci(daysAgo, stress, energy int) models.RegistroEmocional {
	return models.RegistroEmocional{
		EmotionalState: "normal",
		EnergyLevel:    energy,
		StressLevel:    stress,
		CreatedAt:      now.AddDate(0, 0, -daysAgo),
	}
}

func TestDetectEmptyIsLowWithInsufficientData(t *testing.T) {
	p := patterns.Detect(nil, patterns.Window14, now)
	if p.RiskLevel != "low" {
		t.Fatalf("risk = %s, want low", p.RiskLevel)
	}
	if !p.Indicators[patterns.IndDatosInsuficientes] {
		t.Fatal("sin datos debería marcar datos_insuficientes")
	}
	if p.WindowDays != patterns.Window14 {
		t.Fatalf("window = %d", p.WindowDays)
	}
}

func TestDetectInsufficientData(t *testing.T) {
	// Solo 2 check-ins (< MinCheckins) por muy altos que estén.
	p := patterns.Detect([]models.RegistroEmocional{ci(1, 9, 1), ci(2, 10, 1)}, patterns.Window14, now)
	if p.RiskLevel != "low" || !p.Indicators[patterns.IndDatosInsuficientes] {
		t.Fatalf("con < %d registros esperado low+insuficiente, got %+v", patterns.MinCheckins, p)
	}
}

func TestDetectLowRiskHealthy(t *testing.T) {
	cs := []models.RegistroEmocional{ci(1, 3, 8), ci(5, 2, 9), ci(9, 3, 7)}
	p := patterns.Detect(cs, patterns.Window30, now)
	if p.RiskLevel != "low" {
		t.Fatalf("riesgo sano = %s, want low", p.RiskLevel)
	}
	for _, ind := range []string{patterns.IndEstresCronico, patterns.IndEnergiaBaja, patterns.IndAgotamiento, patterns.IndTendenciaDeterioro} {
		if p.Indicators[ind] {
			t.Errorf("check-in sano no debería activar %s", ind)
		}
	}
}

func TestDetectCriticalFullBurnout(t *testing.T) {
	// Estrés alto sostenido + energía muy baja + deterioro creciente => crítico.
	cs := []models.RegistroEmocional{
		ci(12, 7, 4), ci(10, 8, 3), ci(7, 8, 3), ci(4, 9, 2), ci(1, 9, 2),
	}
	p := patterns.Detect(cs, patterns.Window14, now)
	if p.RiskLevel != "critical" {
		t.Fatalf("riesgo = %s, want critical (indicators=%v)", p.RiskLevel, p.Indicators)
	}
	for _, ind := range []string{patterns.IndEstresCronico, patterns.IndEnergiaBaja, patterns.IndAgotamiento, patterns.IndTendenciaDeterioro} {
		if !p.Indicators[ind] {
			t.Errorf("debería activar %s", ind)
		}
	}
	if len(p.RecommendedActions) == 0 {
		t.Fatal("sin acciones recomendadas")
	}
}

func TestDetectHighRisk(t *testing.T) {
	// Estrés alto + energía baja + agotamiento (sin tendencia clara) => high.
	cs := []models.RegistroEmocional{ci(1, 8, 3), ci(5, 8, 3), ci(9, 8, 3)}
	p := patterns.Detect(cs, patterns.Window14, now)
	if p.RiskLevel != "high" {
		t.Fatalf("riesgo = %s, want high (indicators=%v)", p.RiskLevel, p.Indicators)
	}
	if !p.Indicators[patterns.IndAgotamiento] {
		t.Error("esperaba agotamiento_emocional")
	}
}

func TestDetectTrendInIsolation(t *testing.T) {
	// Estrés medio que sube claramente entre mitades; energía alta => solo tendencia.
	cs := []models.RegistroEmocional{ci(12, 4, 8), ci(10, 4, 8), ci(3, 8, 8), ci(1, 8, 8)}
	p := patterns.Detect(cs, patterns.Window14, now)
	if !p.Indicators[patterns.IndTendenciaDeterioro] {
		t.Fatalf("esperaba tendencia_deterioro, indicators=%v", p.Indicators)
	}
	if p.Indicators[patterns.IndEstresCronico] {
		t.Error("avg stress 6 no debe activar estrés crónico (>7)")
	}
}

func TestDetectWindowFilterExcludesOld(t *testing.T) {
	// Un check-in muy estresado pero FUERA de la ventana (40 días) no debe contar.
	old := ci(40, 10, 1)
	in := []models.RegistroEmocional{ci(1, 3, 8), ci(5, 2, 9), ci(9, 3, 7), old}
	p := patterns.Detect(in, patterns.Window14, now)
	if p.RiskLevel != "low" {
		t.Fatalf("el check-in fuera de ventana cambió el resultado: %s (%v)", p.RiskLevel, p.Indicators)
	}
}

func TestDetectWindow14vs30(t *testing.T) {
	// Check-in a 20 días: entra en ventana 30, no en 14.
	cs := []models.RegistroEmocional{ci(20, 9, 2), ci(1, 3, 8), ci(5, 3, 8)}
	p14 := patterns.Detect(cs, patterns.Window14, now)
	p30 := patterns.Detect(cs, patterns.Window30, now)
	// En 14d solo hay 2 registros (< MinCheckins) => insuficiente.
	if !p14.Indicators[patterns.IndDatosInsuficientes] {
		t.Errorf("ventana 14 debería tener datos insuficientes, got %+v", p14)
	}
	// En 30d hay 3 => evalúa (estrés alto del de 20d cuenta).
	if p30.Indicators[patterns.IndDatosInsuficientes] {
		t.Errorf("ventana 30 debería tener datos suficientes, got %+v", p30)
	}
	if p30.WindowDays != 30 || p14.WindowDays != 14 {
		t.Error("WindowDays no se propaga")
	}
}
