// Package patterns implements burnout-pattern detection over a time window
// (Fase 2, S4): it analyzes a user's emotional check-ins and produces a
// PatronBurnout (risk level, indicators, recommended actions).
//
// The detection is a pure, deterministic function of (checkins, window, now)
// so it is fully testable and explainable. Consistent with ADR-004 it never
// diagnoses or prescribes: indicators are heuristics over voluntarily recorded
// self-reports and the recommended actions are well-care suggestions.
package patterns

import (
	"sort"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
)

// Accepted analysis windows (S4: 14/30 days).
const (
	Window14 = 14
	Window30 = 30
)

// Indicator keys stored in PatronBurnout.Indicators.
const (
	IndEstresCronico      = "estres_cronico_alto"
	IndEnergiaBaja        = "energia_baja"
	IndAgotamiento        = "agotamiento_emocional"
	IndTendenciaDeterioro = "tendencia_deterioro"
	IndDatosInsuficientes = "datos_insuficientes"
)

// MinCheckins is the minimum number of check-ins in the window required to
// run meaningful detection; below it the result is flagged as insufficient.
const MinCheckins = 3

// Thresholds (stress and energy are 1..10 self-reports).
const (
	stressCronicoAlto  = 7.0
	energiaBaja        = 3.0
	agotamientoEstres  = 6.0
	agotamientoEnergia = 4.0
	tendenciaDelta     = 1.0 // minimum average shift between window halves
)

// Detect analyzes the check-ins recorded in the trailing windowDays before
// now and returns a PatronBurnout. Check-ins outside the window are ignored.
func Detect(checkins []models.RegistroEmocional, windowDays int, now time.Time) models.PatronBurnout {
	inWindow := filterWindow(checkins, windowDays, now)
	sort.Slice(inWindow, func(i, j int) bool { return inWindow[i].CreatedAt.Before(inWindow[j].CreatedAt) })

	indicators := map[string]bool{}

	if len(inWindow) < MinCheckins {
		indicators[IndDatosInsuficientes] = true
		return models.PatronBurnout{
			RiskLevel:          "low",
			Indicators:         indicators,
			RecommendedActions: []string{"Regístrate con más frecuencia para obtener una evaluación confiable de tu patrón."},
			WindowDays:         windowDays,
			AssessedAt:         now,
		}
	}

	avgStress, avgEnergy := averages(inWindow)

	if avgStress >= stressCronicoAlto {
		indicators[IndEstresCronico] = true
	}
	if avgEnergy <= energiaBaja {
		indicators[IndEnergiaBaja] = true
	}
	if avgStress >= agotamientoEstres && avgEnergy <= agotamientoEnergia {
		indicators[IndAgotamiento] = true
	}
	if deterioro(inWindow) {
		indicators[IndTendenciaDeterioro] = true
	}

	count := 0
	for _, v := range indicators {
		if v {
			count++
		}
	}

	return models.PatronBurnout{
		RiskLevel:          riskFromCount(count),
		Indicators:         indicators,
		RecommendedActions: recommendedActions(indicators),
		WindowDays:         windowDays,
		AssessedAt:         now,
	}
}

func filterWindow(checkins []models.RegistroEmocional, windowDays int, now time.Time) []models.RegistroEmocional {
	cutoff := now.AddDate(0, 0, -windowDays)
	out := make([]models.RegistroEmocional, 0, len(checkins))
	for _, c := range checkins {
		if !c.CreatedAt.Before(cutoff) && !c.CreatedAt.After(now) {
			out = append(out, c)
		}
	}
	return out
}

func averages(cs []models.RegistroEmocional) (stress, energy float64) {
	var ss, se float64
	for _, c := range cs {
		ss += float64(c.StressLevel)
		se += float64(c.EnergyLevel)
	}
	n := float64(len(cs))
	return ss / n, se / n
}

// deterioro reports whether stress rose or energy fell between the first and
// second half of the window.
func deterioro(cs []models.RegistroEmocional) bool {
	half := len(cs) / 2
	if half == 0 {
		return false
	}
	firstStress, firstEnergy := averages(cs[:half])
	secondStress, secondEnergy := averages(cs[half:])
	return secondStress > firstStress+tendenciaDelta || secondEnergy < firstEnergy-tendenciaDelta
}

func riskFromCount(count int) string {
	switch {
	case count >= 4:
		return "critical"
	case count == 3:
		return "high"
	case count >= 1:
		return "moderate"
	default:
		return "low"
	}
}

func recommendedActions(ind map[string]bool) []string {
	actions := []string{}
	if ind[IndEstresCronico] {
		actions = append(actions, "El estrés sostenido es alto: considera reducir la carga y planificar recuperación.")
	}
	if ind[IndEnergiaBaja] {
		actions = append(actions, "La energía está baja: prioriza el sueño, las pausas activas y el descanso.")
	}
	if ind[IndAgotamiento] {
		actions = append(actions, "Señales de agotamiento emocional: pon el descanso y los límites como prioridad.")
	}
	if ind[IndTendenciaDeterioro] {
		actions = append(actions, "La tendencia va en deterioro: apóyate en tu red; si persiste, considera hablar con un profesional.")
	}
	if len(actions) == 0 {
		actions = append(actions, "Sin señales de alarma en esta ventana: mantén tus hábitos de autocuidado.")
	}
	return actions
}
