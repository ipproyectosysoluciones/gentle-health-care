// Package bootstrap assembles the hybrid engine from configuration, shared
// by the HTTP server and the MCP stdio server so both entrypoints load the
// ONNX embedder, encrypted store and indexes identically.
package bootstrap

import (
	"fmt"
	"os"
	"path/filepath"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/config"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/embedder"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// BuildEngine loads the ONNX embedder and opens the hybrid engine under
// cfg.DataDir. It returns an error when model assets or the runtime library
// are missing so callers can start in a degraded mode instead of crashing.
func BuildEngine(cfg config.Config) (*search.Engine, error) {
	tokPath := filepath.Join(cfg.ModelPath, "tokenizer.json")
	if _, err := os.Stat(tokPath); err != nil {
		return nil, fmt.Errorf("tokenizer.json: %w", err)
	}
	ortLib := cfg.ORTLibPath
	if ortLib == "" {
		ortLib = filepath.Join("third_party", "onnxruntime", "lib", "libonnxruntime.so")
	}
	if _, err := os.Stat(ortLib); err != nil {
		return nil, fmt.Errorf("libonnxruntime: %w", err)
	}
	emb, err := embedder.New(ortLib, cfg.ModelPath, cfg.OnnxFileName(), cfg.EmbedDim)
	if err != nil {
		return nil, err
	}
	eng, err := search.New(search.Options{Embedder: emb, Dir: cfg.DataDir})
	if err != nil {
		_ = emb.Close()
		return nil, err
	}
	return eng, nil
}
