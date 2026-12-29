BINARY := bin/engram-psychology
MCP_BINARY := bin/engram-psychology-mcp
TP := $(CURDIR)/third_party

# Flags cgo para enlazar libtokenizers precompilada (third_party).
CGO_ENV := CGO_CFLAGS="-I$(TP)/tokenizers/include" CGO_LDFLAGS="-L$(TP)/tokenizers"

.PHONY: build build-mcp run run-mcp test vet tidy download-model download-libs

build: download-libs
	$(CGO_ENV) go build -o $(BINARY) ./cmd/server

build-mcp: download-libs
	$(CGO_ENV) go build -o $(MCP_BINARY) ./cmd/mcp

build-all: build build-mcp

run: build
	EP_ORT_LIB_PATH=$(TP)/onnxruntime/lib/libonnxruntime.so ./$(BINARY)

# El servidor MCP habla JSON-RPC por stdio: se consume con un cliente MCP
# (p. ej. el MCP dual de la arquitectura v0.3), no con una terminal.
run-mcp: build-mcp
	EP_ORT_LIB_PATH=$(TP)/onnxruntime/lib/libonnxruntime.so ./$(MCP_BINARY)

test: download-libs
	$(CGO_ENV) go test ./...

vet: download-libs
	$(CGO_ENV) go vet ./...

tidy:
	go mod tidy

download-model:
	./scripts/download-model.sh

download-libs:
	@[ -d third_party/tokenizers ] && [ -f third_party/onnxruntime/lib/libonnxruntime.so ] || ./scripts/download-libs.sh
