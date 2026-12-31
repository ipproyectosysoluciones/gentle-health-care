// Package api exposes the engram-psychology REST contract. It wires
// /health, /embed, /search, /upsert and /similar to the hybrid engine, and
// (Fase 2) /checkin and /patterns for emotional history capture and
// burnout-pattern detection.
package api

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/models"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/patterns"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// Version is reported by /health; overridable in tests.
var Version = "0.3.0-phase1"

// maxBodyBytes bounds request bodies (embeddings and clinical records).
const maxBodyBytes = 2 << 20 // 2 MiB

// Server carries the dependencies the HTTP handlers need. A nil Engine
// means the model assets are absent: engine endpoints answer 503 instead
// of pretending to work.
type Server struct {
	mux    *http.ServeMux
	engine *search.Engine
}

// New builds the route table for the sidecar contract:
// /health, /embed, /search, /upsert, /similar, /patterns.
func New(engine *search.Engine) *Server {
	s := &Server{mux: http.NewServeMux(), engine: engine}
	s.mux.HandleFunc("GET /health", s.handleHealth)
	s.mux.HandleFunc("POST /embed", s.withEngine(s.handleEmbed))
	s.mux.HandleFunc("POST /search", s.withEngine(s.handleSearch))
	s.mux.HandleFunc("POST /upsert", s.withEngine(s.handleUpsert))
	s.mux.HandleFunc("POST /similar", s.withEngine(s.handleSimilar))
	s.mux.HandleFunc("POST /checkin", s.withEngine(s.handleCheckin))
	s.mux.HandleFunc("POST /patterns", s.withEngine(s.handlePatterns))
	s.mux.HandleFunc("POST /get_exercise", s.withEngine(s.handleGetExercise))
	s.mux.HandleFunc("POST /complete_exercise", s.withEngine(s.handleCompleteExercise))
	return s
}

// Handler returns the root http.Handler.
func (s *Server) Handler() http.Handler { return s.mux }

// withEngine guards engine-dependent endpoints with an honest 503 when the
// model assets are missing.
func (s *Server) withEngine(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if s.engine == nil {
			writeJSON(w, http.StatusServiceUnavailable, map[string]any{
				"error":  "embedder_unavailable",
				"detail": "assets del modelo ausentes: ejecuta scripts/download-model.sh y scripts/download-libs.sh",
			})
			return
		}
		next(w, r)
	}
}

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	state := "degraded"
	if s.engine != nil {
		state = "ok"
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"status":    state,
		"service":   "engram-psychology",
		"version":   Version,
		"endpoints": []string{"/health", "/embed", "/search", "/upsert", "/similar", "/patterns"},
	})
}

// handleCheckin records a structured emotional check-in (Fase 2 T4) for
// time-window pattern analysis. Timestamps are set server-side when absent.
func (s *Server) handleCheckin(w http.ResponseWriter, r *http.Request) {
	var rec models.RegistroEmocional
	if err := decode(r, &rec); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	if rec.CreatedAt.IsZero() {
		rec.CreatedAt = time.Now().UTC()
	}
	rec.UpdatedAt = rec.CreatedAt
	if err := s.engine.RecordCheckin(rec); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "id": rec.ID})
}

// handlePatterns runs burnout-pattern detection over the trailing window
// (14 or 30 days) and returns the PatronBurnout (Fase 2 T4; replaces the
// Phase 1 501 stub).
func (s *Server) handlePatterns(w http.ResponseWriter, r *http.Request) {
	var req struct {
		WindowDays int `json:"window_days"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	window := req.WindowDays
	if window == 0 {
		window = patterns.Window14
	}
	if window != patterns.Window14 && window != patterns.Window30 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "window_days debe ser 14 o 30"})
		return
	}
	now := time.Now().UTC()
	checkins, err := s.engine.CheckinsInRange(now.AddDate(0, 0, -window), now)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, patterns.Detect(checkins, window, now))
}

// handleGetExercise obtiene un ejercicio psicológico por tipo y contexto
func (s *Server) handleGetExercise(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Tipo      string `json:"tipo"`
		Contexto  string `json:"contexto"`
		K         int    `json:"k"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	if req.K == 0 {
		req.K = 1
	}
	hits, err := s.engine.GetExercise(req.Tipo, req.Contexto, req.K)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"results": hits, "count": len(hits)})
}

// handleCompleteExercise marca un ejercicio como completado con la respuesta del usuario
func (s *Server) handleCompleteExercise(w http.ResponseWriter, r *http.Request) {
	var req struct {
		EjercicioID string `json:"ejercicio_id"`
		Respuesta   string `json:"respuesta"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	if req.EjercicioID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "ejercicio_id es requerido"})
		return
	}
	tok, id, err := s.engine.CompleteExercise(req.EjercicioID, req.Respuesta)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"tok": tok, "id": id})
}

func (s *Server) handleEmbed(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Kind  string   `json:"kind"`
		Texts []string `json:"texts"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	kind := embedder.KindPassage
	if strings.EqualFold(req.Kind, "query") {
		kind = embedder.KindQuery
	}
	vecs, err := s.engine.Embed(kind, req.Texts)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	dim := 0
	if len(vecs) > 0 {
		dim = len(vecs[0])
	}
	writeJSON(w, http.StatusOK, map[string]any{"dim": dim, "vectors": vecs})
}

func (s *Server) handleSearch(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Query string `json:"query"`
		K     int    `json:"k"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	hits, err := s.engine.Search(req.Query, req.K)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"results": hits, "count": len(hits)})
}

func (s *Server) handleUpsert(w http.ResponseWriter, r *http.Request) {
	var req struct {
		ID   string `json:"id"`
		Text string `json:"text"`
		Kind string `json:"kind"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	if err := s.engine.Upsert(req.ID, req.Text, req.Kind); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "id": req.ID})
}

func (s *Server) handleSimilar(w http.ResponseWriter, r *http.Request) {
	var req struct {
		ID string `json:"id"`
		K  int    `json:"k"`
	}
	if err := decode(r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	hits, err := s.engine.Similar(req.ID, req.K)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"results": hits, "count": len(hits)})
}

func decode(r *http.Request, dst any) error {
	if r.Body == nil {
		return errors.New("cuerpo JSON requerido")
	}
	// Limita el cuerpo; +1 byte para detectar el desborde.
	dec := json.NewDecoder(io.LimitReader(r.Body, maxBodyBytes+1))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dst); err != nil {
		return err
	}
	return nil
}

func writeJSON(w http.ResponseWriter, code int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(body)
}
