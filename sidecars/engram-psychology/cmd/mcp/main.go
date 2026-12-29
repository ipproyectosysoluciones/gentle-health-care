// Command engram-psychology-mcp runs the clinical knowledge-base sidecar in
// MCP stdio mode, exposing the six clinical tools (S6/S7) to MCP clients.
// It shares the engine assembly with the HTTP server via internal/bootstrap.
package main

import (
	"log/slog"
	"os"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/bootstrap"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/config"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/mcpserver"
)

func main() {
	logger := slog.New(slog.NewTextHandler(os.Stderr, nil))
	slog.SetDefault(logger)

	cfg, err := config.FromEnv()
	if err != nil {
		logger.Error("configuración inválida", "err", err)
		os.Exit(1)
	}

	eng, err := bootstrap.BuildEngine(cfg)
	if err != nil {
		// MCP stdio: sin motor no hay herramientas que servir. Reportamos el
		// motivo en stderr (el canal JSON-RPC usa stdout) y terminamos.
		logger.Error("no se pudo construir el motor — verifica assets del modelo y librerías",
			"detail", err.Error(), "modelPath", cfg.ModelPath)
		os.Exit(1)
	}
	defer func() {
		if err := eng.Close(); err != nil {
			logger.Error("cerrando motor", "err", err)
		}
	}()

	logger.Info("servidor MCP en modo stdio", "service", mcpserver.Name, "version", mcpserver.Version)
	if err := mcpserver.ServeStdio(eng); err != nil {
		logger.Error("servidor MCP finalizado con error", "err", err)
		os.Exit(1)
	}
}
