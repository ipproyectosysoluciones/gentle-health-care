// Package config loads the engram-psychology sidecar configuration from
// environment variables with sane local-first defaults.
package config

import (
	"fmt"
	"os"
	"strconv"
)

// Model variants: int8 is the lightweight local default; fp32 is the
// parametrized full-precision build for VPS/container deployments.
const (
	VariantInt8 = "int8"
	VariantFP32 = "fp32"
)

// Config holds every runtime knob of the sidecar. Zero external services
// are required: all state lives under DataDir on the local device.
type Config struct {
	// Port is the HTTP listen port for the REST API (default 7438).
	Port int
	// DataDir is where BadgerDB, HNSW and BM25 indexes persist.
	DataDir string
	// ModelPath is the directory holding the e5 ONNX assets
	// (model file, tokenizer.json, sentencepiece model).
	ModelPath string
	// ModelVariant selects the ONNX weights: int8 (lightweight local
	// default) or fp32 (parametrized full precision for VPS/container).
	ModelVariant string
	// ORTLibPath is the path to the onnxruntime shared library.
	ORTLibPath string
	// BatchSize is the embedding inference batch (default 8).
	BatchSize int
	// EmbedDim is the embedding dimension produced by the model (e5 base: 768).
	EmbedDim int
	// Passphrase, when set, derives the encryption key with Argon2id and
	// disables the auto-generated key file (hybrid encryption contract).
	Passphrase string
	// Version is reported by /health and user agents.
	Version string
}

// OnnxFileName returns the ONNX weights file for the configured variant.
func (c Config) OnnxFileName() string {
	if c.ModelVariant == VariantFP32 {
		return "model.onnx"
	}
	return "model_qint8_avx512_vnni.onnx"
}

// FromEnv builds a Config from EP_* environment variables, applying
// local-first defaults.
func FromEnv() (Config, error) {
	cfg := Config{
		Port:         7438,
		DataDir:      "./data",
		ModelPath:    "./models/multilingual-e5-base",
		ModelVariant: VariantInt8,
		BatchSize:    8,
		EmbedDim:     768,
		Version:      "0.3.0-phase1",
	}

	if v := os.Getenv("EP_PORT"); v != "" {
		p, err := strconv.Atoi(v)
		if err != nil || p < 1 || p > 65535 {
			return Config{}, fmt.Errorf("EP_PORT inválido: %q", v)
		}
		cfg.Port = p
	}
	if v := os.Getenv("EP_DATA_DIR"); v != "" {
		cfg.DataDir = v
	}
	if v := os.Getenv("EP_MODEL_PATH"); v != "" {
		cfg.ModelPath = v
	}
	if v := os.Getenv("EP_MODEL_VARIANT"); v != "" {
		if v != VariantInt8 && v != VariantFP32 {
			return Config{}, fmt.Errorf("EP_MODEL_VARIANT inválido: %q (usar int8|fp32)", v)
		}
		cfg.ModelVariant = v
	}
	if v := os.Getenv("EP_ORT_LIB_PATH"); v != "" {
		cfg.ORTLibPath = v
	}
	if v := os.Getenv("EP_BATCH_SIZE"); v != "" {
		b, err := strconv.Atoi(v)
		if err != nil || b < 1 || b > 128 {
			return Config{}, fmt.Errorf("EP_BATCH_SIZE inválido: %q", v)
		}
		cfg.BatchSize = b
	}
	if v := os.Getenv("EP_EMBED_DIM"); v != "" {
		d, err := strconv.Atoi(v)
		if err != nil || d < 1 {
			return Config{}, fmt.Errorf("EP_EMBED_DIM inválido: %q", v)
		}
		cfg.EmbedDim = d
	}
	cfg.Passphrase = os.Getenv("EP_PASSPHRASE")
	return cfg, nil
}

// Addr returns the listen address for the HTTP server.
func (c Config) Addr() string { return ":" + strconv.Itoa(c.Port) }
