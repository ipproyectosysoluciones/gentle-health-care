// Package models defines the clinical knowledge-base domain models of the
// engram-psychology sidecar (S5). The field shapes mirror the TypeScript
// domain in packages/core/src/domain/models.ts so the frontend↔sidecar
// contract stays consistent; JSON uses snake_case to match the sidecar wire
// format (search.Record / api.Hit).
//
// Each model carries its own invariants via Validate, a Summary that produces
// the human-readable text used for embedding, and a Kind tag that matches the
// record kinds understood by the search engine.
package models

import (
	"fmt"
	"strings"
	"time"
)

// Record kinds (stable wire contract with the search engine).
const (
	KindRegistro     = "registro"
	KindEjercicio    = "ejercicio"
	KindPatron       = "patron"
	KindConocimiento = "conocimiento"
)

// Risk levels accepted by PatronBurnout (mirror the TS BurnoutRiskLevel).
var validRiskLevels = map[string]bool{
	"low": true, "moderate": true, "high": true, "critical": true,
}

// Pattern windows accepted by PatronBurnout (S9: 14/30 días).
var validWindows = map[int]bool{14: true, 30: true}

// RegistroEmocional captures an emotional state check-in. Mirrors the TS
// CheckIn domain model.
type RegistroEmocional struct {
	ID             string    `json:"id"`
	UserID         string    `json:"user_id"`
	EmotionalState string    `json:"emotional_state"`
	EnergyLevel    int       `json:"energy_level"` // 1-10
	StressLevel    int       `json:"stress_level"` // 1-10
	Tags           []string  `json:"tags"`
	Notes          string    `json:"notes,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

// Kind returns the search-engine record kind.
func (RegistroEmocional) Kind() string { return KindRegistro }

// Validate enforces the RegistroEmocional invariants.
func (r RegistroEmocional) Validate() error {
	if strings.TrimSpace(r.ID) == "" {
		return fmt.Errorf("registro: id requerido")
	}
	if strings.TrimSpace(r.EmotionalState) == "" {
		return fmt.Errorf("registro %s: emotional_state requerido", r.ID)
	}
	if r.EnergyLevel < 1 || r.EnergyLevel > 10 {
		return fmt.Errorf("registro %s: energy_level %d fuera de 1-10", r.ID, r.EnergyLevel)
	}
	if r.StressLevel < 1 || r.StressLevel > 10 {
		return fmt.Errorf("registro %s: stress_level %d fuera de 1-10", r.ID, r.StressLevel)
	}
	return nil
}

// Summary produces the embeddable text describing the emotional state.
func (r RegistroEmocional) Summary() string {
	parts := []string{
		fmt.Sprintf("estado emocional: %s", r.EmotionalState),
		fmt.Sprintf("energía %d de 10", r.EnergyLevel),
		fmt.Sprintf("estrés %d de 10", r.StressLevel),
	}
	if len(r.Tags) > 0 {
		parts = append(parts, "etiquetas: "+strings.Join(r.Tags, ", "))
	}
	if r.Notes != "" {
		parts = append(parts, r.Notes)
	}
	return strings.Join(parts, ". ")
}

// EjercicioPsicologico is a guided psychological exercise instance (e.g.
// impostor-syndrome reframing). Mirrors the TS ImpostorExercise domain model.
type EjercicioPsicologico struct {
	ID           string     `json:"id"`
	UserID       string     `json:"user_id"`
	ExerciseType string     `json:"exercise_type"`
	Prompt       string     `json:"prompt"`
	Response     string     `json:"response,omitempty"`
	Completed    bool       `json:"completed"`
	CreatedAt    time.Time  `json:"created_at"`
	CompletedAt  *time.Time `json:"completed_at,omitempty"`
}

// Kind returns the search-engine record kind.
func (EjercicioPsicologico) Kind() string { return KindEjercicio }

// Validate enforces the EjercicioPsicologico invariants.
func (e EjercicioPsicologico) Validate() error {
	if strings.TrimSpace(e.ID) == "" {
		return fmt.Errorf("ejercicio: id requerido")
	}
	if strings.TrimSpace(e.ExerciseType) == "" {
		return fmt.Errorf("ejercicio %s: exercise_type requerido", e.ID)
	}
	if strings.TrimSpace(e.Prompt) == "" {
		return fmt.Errorf("ejercicio %s: prompt requerido", e.ID)
	}
	if e.Completed && e.CompletedAt == nil {
		return fmt.Errorf("ejercicio %s: completed=true requiere completed_at", e.ID)
	}
	return nil
}

// Summary produces the embeddable text of the exercise.
func (e EjercicioPsicologico) Summary() string {
	s := fmt.Sprintf("ejercicio %s: %s", e.ExerciseType, e.Prompt)
	if e.Response != "" {
		s += ". Respuesta: " + e.Response
	}
	return s
}

// PatronBurnout is a detected burnout pattern over a time window. Mirrors the
// TS BurnoutRiskAssessment domain model plus the S9 window (14/30 days).
type PatronBurnout struct {
	UserID             string          `json:"user_id"`
	RiskLevel          string          `json:"risk_level"`
	Indicators         map[string]bool `json:"indicators"`
	RecommendedActions []string        `json:"recommended_actions"`
	WindowDays         int             `json:"window_days"` // 14 o 30
	AssessedAt         time.Time       `json:"assessed_at"`
}

// Kind returns the search-engine record kind.
func (PatronBurnout) Kind() string { return KindPatron }

// Validate enforces the PatronBurnout invariants.
func (p PatronBurnout) Validate() error {
	if !validRiskLevels[p.RiskLevel] {
		return fmt.Errorf("patrón: risk_level %q inválido (low|moderate|high|critical)", p.RiskLevel)
	}
	if !validWindows[p.WindowDays] {
		return fmt.Errorf("patrón: window_days %d inválido (14|30)", p.WindowDays)
	}
	return nil
}

// Summary produces the embeddable text of the detected pattern.
func (p PatronBurnout) Summary() string {
	ind := make([]string, 0, len(p.Indicators))
	for k, v := range p.Indicators {
		if v {
			ind = append(ind, k)
		}
	}
	s := fmt.Sprintf("patrón de burnout: riesgo %s en ventana de %d días", p.RiskLevel, p.WindowDays)
	if len(ind) > 0 {
		s += ". Indicadores: " + strings.Join(ind, ", ")
	}
	if len(p.RecommendedActions) > 0 {
		s += ". Acciones: " + strings.Join(p.RecommendedActions, "; ")
	}
	return s
}

// ConocimientoPsicoeducativo is a psychoeducation knowledge card from the
// local KB (books/infographics). License is mandatory per the local-RAG
// verified-licenses policy (docs/05-knowledge/RAG-KNOWLEDGE-POLICY.md).
type ConocimientoPsicoeducativo struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	Category  string    `json:"category"`
	Content   string    `json:"content"`
	Source    string    `json:"source"`
	License   string    `json:"license"`
	Tags      []string  `json:"tags"`
	CreatedAt time.Time `json:"created_at"`
}

// Kind returns the search-engine record kind.
func (ConocimientoPsicoeducativo) Kind() string { return KindConocimiento }

// Validate enforces the ConocimientoPsicoeducativo invariants.
func (c ConocimientoPsicoeducativo) Validate() error {
	if strings.TrimSpace(c.ID) == "" {
		return fmt.Errorf("conocimiento: id requerido")
	}
	if strings.TrimSpace(c.Title) == "" {
		return fmt.Errorf("conocimiento %s: title requerido", c.ID)
	}
	if strings.TrimSpace(c.Content) == "" {
		return fmt.Errorf("conocimiento %s: content requerido", c.ID)
	}
	if strings.TrimSpace(c.License) == "" {
		return fmt.Errorf("conocimiento %s: license requerido (política RAG local)", c.ID)
	}
	return nil
}

// Summary produces the embeddable text of the knowledge card.
func (c ConocimientoPsicoeducativo) Summary() string {
	s := fmt.Sprintf("%s [%s]: %s", c.Title, c.Category, c.Content)
	if len(c.Tags) > 0 {
		s += " #" + strings.Join(c.Tags, " #")
	}
	return s
}
