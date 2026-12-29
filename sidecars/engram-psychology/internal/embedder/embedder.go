// Package embedder implements the Phase 1 LocalEmbedder (S1): ONNX Runtime
// inference over multilingual-e5-base with batch processing, attention-mask
// mean pooling and L2 normalization.
//
// e5 convention: inputs are prefixed with "query: " or "passage: " depending
// on their role; both produce L2-normalized 768-dim vectors.
package embedder

import (
	"fmt"
	"path/filepath"
	"sync"

	"github.com/daulet/tokenizers"
	ort "github.com/yalue/onnxruntime_go"
)

// Embedder is the engine contract consumed by the hybrid search service;
// it allows deterministic fakes in tests and future VPS/remote providers.
type Embedder interface {
	Embed(kind Kind, texts []string) ([][]float32, error)
	Dim() int
}

var _ Embedder = (*LocalEmbedder)(nil)

// Kind distinguishes the two e5 input roles.
type Kind string

const (
	// KindQuery prefixes inputs with "query: ".
	KindQuery Kind = "query"
	// KindPassage prefixes inputs with "passage: ".
	KindPassage Kind = "passage"
)

const (
	maxSequence  = 512
	padTokenID   = 0 // XLM-R sentencepiece <pad>
	CLSOffset    = 0
	defaultDim   = 768
	prefixQuery  = "query: "
	prefixPassag = "passage: "
)

// LocalEmbedder wraps the ONNX session and tokenizer. Safe for concurrent
// use: Run is serialized (a single session is not thread-safe per run).
type LocalEmbedder struct {
	tok       *tokenizers.Tokenizer
	session   *ort.DynamicAdvancedSession
	dim       int
	maxSeq    int
	sessionMu sync.Mutex
}

// New loads the ONNX Runtime shared library, the HF tokenizer and the model
// session from the configured paths.
func New(ortLibPath, modelDir, onnxFileName string, dim int) (*LocalEmbedder, error) {
	if ortLibPath != "" {
		if !ort.IsInitialized() {
			ort.SetSharedLibraryPath(ortLibPath)
			if err := ort.InitializeEnvironment(); err != nil {
				return nil, fmt.Errorf("inicializando onnxruntime (%s): %w", ortLibPath, err)
			}
		}
	} else if !ort.IsInitialized() {
		return nil, fmt.Errorf("onnxruntime no inicializado: falta EP_ORT_LIB_PATH")
	}

	tok, err := tokenizers.FromFile(filepath.Join(modelDir, "tokenizer.json"))
	if err != nil {
		return nil, fmt.Errorf("cargando tokenizador: %w", err)
	}

	modelPath := filepath.Join(modelDir, onnxFileName)
	session, err := ort.NewDynamicAdvancedSession(
		modelPath,
		[]string{"input_ids", "attention_mask"},
		[]string{"last_hidden_state"},
		nil,
	)
	if err != nil {
		return nil, fmt.Errorf("creando sesión ONNX (%s): %w", modelPath, err)
	}
	if dim <= 0 {
		dim = defaultDim
	}
	return &LocalEmbedder{tok: tok, session: session, dim: dim, maxSeq: maxSequence}, nil
}

// Dim returns the embedding dimension.
func (e *LocalEmbedder) Dim() int { return e.dim }

// Close releases the ONNX session.
func (e *LocalEmbedder) Close() error {
	if e.session != nil {
		return e.session.Destroy()
	}
	return nil
}

// Embed runs batched inference over texts of one kind and returns
// L2-normalized vectors (batch order preserved).
func (e *LocalEmbedder) Embed(kind Kind, texts []string) ([][]float32, error) {
	if len(texts) == 0 {
		return nil, nil
	}
	prefix := prefixQuery
	if kind == KindPassage {
		prefix = prefixPassag
	}

	encoded := make([][]uint32, len(texts))
	maxLen := 0
	for i, t := range texts {
		// daulet/tokenizers v1.27: Encode returns (ids []uint32, tokens []string).
		ids, _ := e.tok.Encode(prefix+t, true)
		if len(ids) > e.maxSeq {
			ids = ids[:e.maxSeq]
		}
		encoded[i] = ids
		if len(ids) > maxLen {
			maxLen = len(ids)
		}
	}
	if maxLen == 0 {
		return nil, fmt.Errorf("todos los textos quedaron vacíos tras tokenizar")
	}

	// XLM-R attention: every real token (incl. specials) attends; padding does not.
	// Attention masks are derived from the padded lengths.
	// Pad the batch to a common length.
	batch := len(texts)
	ids := make([]int64, batch*maxLen)
	mask := make([]int64, batch*maxLen)
	for i, real := range encoded {
		for j := 0; j < maxLen; j++ {
			ids[i*maxLen+j] = int64(padTokenID)
			mask[i*maxLen+j] = 0
		}
		for j, id := range real {
			ids[i*maxLen+j] = int64(id)
			mask[i*maxLen+j] = 1
		}
	}

	inIDs, err := ort.NewTensor(ort.NewShape(int64(batch), int64(maxLen)), ids)
	if err != nil {
		return nil, fmt.Errorf("tensor input_ids: %w", err)
	}
	defer inIDs.Destroy()
	inMask, err := ort.NewTensor(ort.NewShape(int64(batch), int64(maxLen)), mask)
	if err != nil {
		return nil, fmt.Errorf("tensor attention_mask: %w", err)
	}
	defer inMask.Destroy()
	out, err := ort.NewTensor(
		ort.NewShape(int64(batch), int64(maxLen), int64(e.dim)),
		make([]float32, batch*maxLen*e.dim),
	)
	if err != nil {
		return nil, fmt.Errorf("tensor salida: %w", err)
	}
	defer out.Destroy()

	e.sessionMu.Lock()
	err = e.session.Run([]ort.Value{inIDs, inMask}, []ort.Value{out})
	e.sessionMu.Unlock()
	if err != nil {
		return nil, fmt.Errorf("inferencia ONNX: %w", err)
	}

	// Mean pooling over real tokens (attention mask), then L2 normalization.
	hidden := out.GetData()
	vectors := make([][]float32, batch)
	for b := 0; b < batch; b++ {
		vec := make([]float32, e.dim)
		var realTokens float32
		for s := 0; s < maxLen; s++ {
			if mask[b*maxLen+s] == 0 {
				continue
			}
			realTokens++
			base := (b*maxLen + s) * e.dim
			for d := 0; d < e.dim; d++ {
				vec[d] += hidden[base+d]
			}
		}
		if realTokens == 0 {
			return nil, fmt.Errorf("texto %d sin tokens reales", b)
		}
		var norm float64
		for d := 0; d < e.dim; d++ {
			vec[d] /= realTokens
			norm += float64(vec[d]) * float64(vec[d])
		}
		inv := 1.0 / sqrt64(norm)
		for d := 0; d < e.dim; d++ {
			vec[d] = float32(float64(vec[d]) * inv)
		}
		vectors[b] = vec
	}
	return vectors, nil
}

func sqrt64(x float64) float64 {
	// Newton-Raphson free helper to keep this file stdlib-light; math.Sqrt is
	// fine, but keeping the import surface explicit makes the pooling code
	// self-contained and trivially testable.
	if x <= 0 {
		return 0
	}
	z := x
	for i := 0; i < 24; i++ {
		z = (z + x/z) / 2
	}
	return z
}
