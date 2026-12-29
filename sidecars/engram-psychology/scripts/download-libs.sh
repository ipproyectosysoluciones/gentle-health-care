#!/usr/bin/env bash
# Descarga las librerías nativas del sidecar (idempotente):
#   - libtokenizers (tokenizador HF precompilado, cgo daulet/tokenizers)
#   - libonnxruntime (runtime de inferencia, binding yalue/onnxruntime_go)
#
# Resultado: third_party/tokenizers/{libtokenizers.a,include/} y
#            third_party/onnxruntime/lib/libonnxruntime.so
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TP="$ROOT/third_party"
mkdir -p "$TP/tokenizers/include" "$TP/onnxruntime/lib"

ARCH="$(uname -m)"; OS="$(uname -s)"
[ "$OS" = "Linux" ] || { echo "solo Linux en Fase 1"; exit 1; }
case "$ARCH" in
  x86_64) TK="linux-amd64";  ORT_ARCH="x64" ;;
  aarch64) TK="linux-aarch64"; ORT_ARCH="aarch64" ;;
  *) echo "arch no soportado: $ARCH"; exit 1 ;;
esac

# --- libtokenizers (estática, para el enlace cgo) ---
if [ -f "$TP/tokenizers/libtokenizers.a" ]; then
  echo "✓ libtokenizers.a ya presente"
else
  echo "↓ libtokenizers ($TK)..."
  curl -fL --retry 3 "https://github.com/daulet/tokenizers/releases/download/v1.27.0/libtokenizers.$TK.tar.gz" \
    -o "$TP/tokenizers/lib.tar.gz"
  tar -xzf "$TP/tokenizers/lib.tar.gz" -C "$TP/tokenizers"
  rm -f "$TP/tokenizers/lib.tar.gz"
  # normaliza ubicaciones: libtokenizers.a en la raíz del dir, headers en include/
  find "$TP/tokenizers" -name 'libtokenizers.a' -exec mv -n {} "$TP/tokenizers/" \; 2>/dev/null || true
  find "$TP/tokenizers" -name '*.h' -exec mv -n {} "$TP/tokenizers/include/" \; 2>/dev/null || true
  echo "✓ libtokenizers instalada"
fi

# --- libonnxruntime (compartida, cargada en runtime) ---
if [ -f "$TP/onnxruntime/lib/libonnxruntime.so" ]; then
  echo "✓ libonnxruntime.so ya presente"
else
  ORT_VER="1.31.0"
  echo "↓ onnxruntime $ORT_VER ($ORT_ARCH)..."
  curl -fL --retry 3 "https://github.com/microsoft/onnxruntime/releases/download/v${ORT_VER}/onnxruntime-linux-${ORT_ARCH}-${ORT_VER}.tgz" \
    -o "$TP/onnxruntime/ort.tgz"
  tar -xzf "$TP/onnxruntime/ort.tgz" -C "$TP/onnxruntime"
  mv "$TP"/onnxruntime/onnxruntime-linux-*/lib/libonnxruntime.so* "$TP/onnxruntime/lib/"
  rm -rf "$TP"/onnxruntime/onnxruntime-linux-* "$TP/onnxruntime/ort.tgz"
  echo "✓ libonnxruntime instalada"
fi

echo "TP=$TP (usar EP_ORT_LIB_PATH=$TP/onnxruntime/lib/libonnxruntime.so)"
