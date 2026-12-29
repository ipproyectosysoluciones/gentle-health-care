// Command engram-psychology runs the clinical knowledge-base sidecar:
// ONNX embedder + HNSW + BM25 + RRF hybrid search over BadgerDB, with an
// MCP stdio mode for the six clinical tools (Phase 1 of the v0.3 plan).
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/api"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/bootstrap"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/config"
)

func main() {
	logger := slog.New(slog.NewTextHandler(os.Stderr, nil))
	slog.SetDefault(logger)

	cfg, err := config.FromEnv()
	if err != nil {
		logger.Error("configuración inválida", "err", err)
		os.Exit(1)
	}

	engine, err := bootstrap.BuildEngine(cfg)
	if err != nil {
		logger.Warn("modo degradado: assets del modelo ausentes — /embed /search /upsert /similar responderán 503",
			"detail", err.Error(), "modelPath", cfg.ModelPath)
	}

	srv := &http.Server{
		Addr:              cfg.Addr(),
		Handler:           api.New(engine).Handler(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go func() {
		logger.Info("engram-psychology escuchando", "addr", cfg.Addr(), "version", cfg.Version, "dataDir", cfg.DataDir)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("servidor caído", "err", err)
			stop()
		}
	}()

	<-ctx.Done()
	logger.Info("señal recibida, apagado ordenado")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Error("apagado con errores", "err", err)
	}
	if engine != nil {
		if err := engine.Close(); err != nil {
			logger.Error("cerrando motor", "err", err)
		}
	}
}
