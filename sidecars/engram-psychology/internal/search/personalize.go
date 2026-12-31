package search

import (
	"fmt"
	"sort"
	"strings"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
)

// UserContext aggregates the user's recent check-ins into the context that
// is injected into exercise prompts (Fase 2 S2: personalized prompts). Only
// aggregates are carried: per the S6 privacy constraint, check-in Notes are
// the user's private emotional history and are never injected into prompts
// or any other output.
type UserContext struct {
	Checkins   int      // check-ins inside the window
	AvgStress  float64  // mean stress level over the window
	AvgEnergy  float64  // mean energy level over the window
	TopTags    []string // most frequent tags (lowercased), at most 3
	LastState  string   // emotional state of the most recent check-in
	WindowDays int      // analysis window in days
}

// HasData reports whether there is at least one check-in to summarize.
func (c UserContext) HasData() bool { return c.Checkins > 0 }

// PromptFragment renders the one-line Spanish fragment injected into the
// exercise prompt, or "" when there is no check-in data. Optional clauses
// are omitted: the stress/energy clause when both averages are zero, the
// tags clause when empty, the last-state clause when empty.
func (c UserContext) PromptFragment() string {
	if !c.HasData() {
		return ""
	}
	var sb strings.Builder
	fmt.Fprintf(&sb, "Contexto del usuario (%d check-in(s) en los últimos %d días", c.Checkins, c.WindowDays)
	if c.AvgStress != 0 || c.AvgEnergy != 0 {
		fmt.Fprintf(&sb, "; estrés medio %.1f/10, energía media %.1f/10", c.AvgStress, c.AvgEnergy)
	}
	if len(c.TopTags) > 0 {
		fmt.Fprintf(&sb, "; etiquetas frecuentes: %s", strings.Join(c.TopTags, ", "))
	}
	if c.LastState != "" {
		fmt.Fprintf(&sb, "; último estado: %s", c.LastState)
	}
	sb.WriteString("). Tenlo en cuenta al adaptar el ejercicio.")
	return sb.String()
}

// ContextFromCheckins aggregates check-ins into a UserContext. It is pure
// and deterministic: no I/O and no assumption about the input order. Tags
// are normalized (lowercase + TrimSpace, empties skipped) and ranked by
// count desc then name asc; LastState comes from the record with the max
// CreatedAt. Notes are never read (S6).
func ContextFromCheckins(checkins []models.RegistroEmocional, windowDays int) UserContext {
	ctx := UserContext{Checkins: len(checkins), WindowDays: windowDays}
	if len(checkins) == 0 {
		return ctx
	}
	var stressSum, energySum float64
	tagCounts := map[string]int{}
	last := checkins[0]
	for _, c := range checkins {
		stressSum += float64(c.StressLevel)
		energySum += float64(c.EnergyLevel)
		for _, tag := range c.Tags {
			if t := strings.ToLower(strings.TrimSpace(tag)); t != "" {
				tagCounts[t]++
			}
		}
		if c.CreatedAt.After(last.CreatedAt) {
			last = c
		}
	}
	ctx.AvgStress = stressSum / float64(len(checkins))
	ctx.AvgEnergy = energySum / float64(len(checkins))
	ctx.LastState = last.EmotionalState

	type tagCount struct {
		name  string
		count int
	}
	ranked := make([]tagCount, 0, len(tagCounts))
	for name, count := range tagCounts {
		ranked = append(ranked, tagCount{name: name, count: count})
	}
	sort.Slice(ranked, func(i, j int) bool {
		if ranked[i].count != ranked[j].count {
			return ranked[i].count > ranked[j].count
		}
		return ranked[i].name < ranked[j].name
	})
	for i, tc := range ranked {
		if i == 3 {
			break
		}
		ctx.TopTags = append(ctx.TopTags, tc.name)
	}
	return ctx
}
