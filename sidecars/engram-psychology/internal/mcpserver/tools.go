// Package mcpserver exposes the six clinical MCP tools (S6/S7) over the
// hybrid search engine. Handlers are pure functions over (engine, args) so
// they can be tested without the stdio transport; server.go wires them into
// the mark3labs/mcp-go server.
package mcpserver

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/patterns"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// Tool names (stable MCP contract, S7).
const (
	ToolUpsertRecord   = "psychology_upsert_record"
	ToolSearch         = "psychology_search"
	ToolFindSimilar    = "psychology_find_similar"
	ToolDetectPatterns = "psychology_detect_burnout_patterns"
	ToolGetExercise    = "psychology_get_exercise"
	ToolCompleteExer   = "psychology_complete_exercise"
)

// ToolHandler is a pure handler: engine + decoded arguments -> MCP result.
type ToolHandler func(ctx context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error)

// Handlers maps every tool name to its pure handler.
var Handlers = map[string]ToolHandler{
	ToolUpsertRecord:   handleUpsertRecord,
	ToolSearch:         handleSearch,
	ToolFindSimilar:    handleFindSimilar,
	ToolDetectPatterns: handleDetectPatterns,
	ToolGetExercise:    handleGetExercise,
	ToolCompleteExer:   handleCompleteExercise,
}

// --- argument helpers -----------------------------------------------------

func argString(args map[string]any, key string) string {
	if v, ok := args[key].(string); ok {
		return v
	}
	return ""
}

func argInt(args map[string]any, key string, def int) int {
	switch v := args[key].(type) {
	case float64:
		return int(v)
	case int:
		return v
	case json.Number:
		if n, err := v.Int64(); err == nil {
			return int(n)
		}
	}
	return def
}

// --- handlers -------------------------------------------------------------

func handleUpsertRecord(_ context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error) {
	id := argString(args, "id")
	text := argString(args, "text")
	kind := argString(args, "kind")
	if kind == "" {
		kind = "unknown"
	}
	if err := eng.Upsert(id, text, kind); err != nil {
		return mcp.NewToolResultErrorf("upsert_record: %v", err), nil
	}
	return mcp.NewToolResultText(fmt.Sprintf("registro %q indexado (kind=%s)", id, kind)), nil
}

func handleSearch(_ context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error) {
	query := argString(args, "query")
	k := argInt(args, "k", 5)
	hits, err := eng.Search(query, k)
	if err != nil {
		return mcp.NewToolResultErrorf("search: %v", err), nil
	}
	return mcp.NewToolResultJSON(hits)
}

func handleFindSimilar(_ context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error) {
	id := argString(args, "id")
	k := argInt(args, "k", 5)
	hits, err := eng.Similar(id, k)
	if err != nil {
		return mcp.NewToolResultErrorf("find_similar: %v", err), nil
	}
	return mcp.NewToolResultJSON(hits)
}

func handleGetExercise(_ context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error) {
	query := argString(args, "query")
	if query == "" {
		return mcp.NewToolResultError("get_exercise: query requerido"), nil
	}
	k := argInt(args, "k", 5)
	hits, err := eng.Search(query, k)
	if err != nil {
		return mcp.NewToolResultErrorf("get_exercise: %v", err), nil
	}
	if len(hits) == 0 {
		return mcp.NewToolResultText("no se encontraron ejercicios o fichas para: " + query), nil
	}
	// Personalized prompts (S2): aggregate the last 14 days of check-ins
	// from the encrypted store and inject the context line when present.
	// Graceful degradation: on store error or no check-ins the output is
	// byte-identical to the non-personalized version.
	now := time.Now()
	ctx := search.UserContext{}
	if checkins, err := eng.CheckinsInRange(now.AddDate(0, 0, -14), now); err == nil {
		ctx = search.ContextFromCheckins(checkins, 14)
	}
	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("%d candidato(s) para %q:\n", len(hits), query))
	if ctx.HasData() {
		sb.WriteString(ctx.PromptFragment())
		sb.WriteString("\n")
	}
	for i, h := range hits {
		rec, err := eng.Get(h.ID)
		if err != nil {
			continue
		}
		sb.WriteString(fmt.Sprintf("%d. [%s] %s\n", i+1, rec.Kind, firstLine(rec.Text)))
	}
	return mcp.NewToolResultText(sb.String()), nil
}

func handleCompleteExercise(_ context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error) {
	id := argString(args, "id")
	response := argString(args, "response")
	rec, err := eng.Get(id)
	if err != nil {
		return mcp.NewToolResultErrorf("complete_exercise: registro %q no encontrado", id), nil
	}
	// Fase 1: el completado se registra de forma aditiva (append-only),
	// conservando el texto original. La Fase 2 añadirá estado estructurado.
	marker := "[EJERCICIO COMPLETADO]"
	if response != "" {
		marker += " respuesta: " + response
	}
	updated := marker + " | " + rec.Text
	if err := eng.Upsert(id, updated, rec.Kind); err != nil {
		return mcp.NewToolResultErrorf("complete_exercise: %v", err), nil
	}
	return mcp.NewToolResultText(fmt.Sprintf("ejercicio %q marcado como completado", id)), nil
}

func handleDetectPatterns(_ context.Context, eng *search.Engine, args map[string]any) (*mcp.CallToolResult, error) {
	window := argInt(args, "window_days", patterns.Window14)
	if window != patterns.Window14 && window != patterns.Window30 {
		window = patterns.Window14
	}
	now := time.Now().UTC()
	checkins, err := eng.CheckinsInRange(now.AddDate(0, 0, -window), now)
	if err != nil {
		return mcp.NewToolResultErrorf("detect_burnout_patterns: %v", err), nil
	}
	return mcp.NewToolResultJSON(patterns.Detect(checkins, window, now))
}

func firstLine(s string) string {
	if i := strings.IndexByte(s, '\n'); i >= 0 {
		return s[:i]
	}
	return s
}

// --- wiring ---------------------------------------------------------------

// RegisterTools adds the six clinical tools to the server, binding each pure
// handler to the given engine.
func RegisterTools(s *server.MCPServer, eng *search.Engine) {
	for name, handler := range Handlers {
		s.AddTool(toolDef(name), func(ctx context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
			args, _ := req.Params.Arguments.(map[string]any)
			if args == nil {
				args = map[string]any{}
			}
			return handler(ctx, eng, args)
		})
	}
}

func toolDef(name string) mcp.Tool {
	switch name {
	case ToolUpsertRecord:
		return mcp.NewTool(name,
			mcp.WithDescription("Indexa un registro clínico (texto + kind) en la base de conocimiento local cifrada."),
			mcp.WithString("id", mcp.Required(), mcp.Description("Identificador único del registro.")),
			mcp.WithString("text", mcp.Required(), mcp.Description("Texto a indexar (se embebe como pasaje).")),
			mcp.WithString("kind", mcp.Description("registro|ejercicio|conocimiento|unknown.")),
		)
	case ToolSearch:
		return mcp.NewTool(name,
			mcp.WithDescription("Búsqueda híbrida (vector e5 + BM25, fusión RRF) sobre la KB clínica local."),
			mcp.WithString("query", mcp.Required(), mcp.Description("Consulta en lenguaje natural.")),
			mcp.WithInteger("k", mcp.Description("Número máximo de resultados (default 5).")),
		)
	case ToolFindSimilar:
		return mcp.NewTool(name,
			mcp.WithDescription("Registros más similares a uno ya indexado (vecindad vectorial)."),
			mcp.WithString("id", mcp.Required(), mcp.Description("Identificador del registro fuente.")),
			mcp.WithInteger("k", mcp.Description("Número máximo de vecinos (default 5).")),
		)
	case ToolGetExercise:
		return mcp.NewTool(name,
			mcp.WithDescription("Busca ejercicios o fichas psicoeducativas candidatos para una consulta."),
			mcp.WithString("query", mcp.Required(), mcp.Description("Descripción de la necesidad (p. ej. 'miedo a hablar en público').")),
			mcp.WithInteger("k", mcp.Description("Número máximo de candidatos (default 5).")),
		)
	case ToolCompleteExer:
		return mcp.NewTool(name,
			mcp.WithDescription("Marca un ejercicio como completado (registro aditivo append-only, conserva el texto original)."),
			mcp.WithString("id", mcp.Required(), mcp.Description("Identificador del ejercicio.")),
			mcp.WithString("response", mcp.Description("Respuesta u observación del usuario.")),
		)
	case ToolDetectPatterns:
		return mcp.NewTool(name,
			mcp.WithDescription("Detecta patrones de burnout en una ventana temporal (14 o 30 días) a partir de los check-ins emocionales registrados."),
			mcp.WithInteger("window_days", mcp.Description("Ventana de análisis en días (14 o 30).")),
		)
	}
	return mcp.NewTool(name, mcp.WithDescription("herramienta desconocida"))
}
