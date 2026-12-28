#!/usr/bin/env bash
# Descarga los assets ONNX del embedder local (multilingual-e5-base).
#
#   EP_MODEL_VARIANT=int8|fp32 (default: int8 — liviano para instalación local)
#   EP_MODEL_PATH=<dir>        (default: ./models/multilingual-e5-base)
#
# int8  (~280 MB): onnx/model_qint8_avx512_vnni.onnx  — CPU x86, uso local
# fp32  (~1.1 GB): onnx/model.onnx                     — VPS/contenedor (parametrizado)
set -euo pipefail

REPO="intfloat/multilingual-e5-base"
BASE="https://huggingface.co/${REPO}/resolve/main"
VARIANT="${EP_MODEL_VARIANT:-int8}"
DIR="${EP_MODEL_PATH:-./models/multilingual-e5-base}"

case "$VARIANT" in
  int8) MODEL_FILE="onnx/model_qint8_avx512_vnni.onnx" ;;
  fp32) MODEL_FILE="onnx/model.onnx" ;;
  *) echo "EP_MODEL_VARIANT inválido: $VARIANT (usar int8|fp32)" >&2; exit 1 ;;
esac

mkdir -p "$DIR/onnx"
echo "▶ Descargando multilingual-e5-base [$VARIANT] → $DIR"

FILES=(
  "$MODEL_FILE"
  "onnx/tokenizer.json"
  "onnx/tokenizer_config.json"
  "onnx/special_tokens_map.json"
  "onnx/sentencepiece.bpe.model"
)

for f in "${FILES[@]}"; do
  dest="$DIR/$(basename "$f")"
  if [ -s "$dest" ]; then
    echo "  ✓ ya presente: $(basename "$f")"
    continue
  fi
  echo "  ↓ $(basename "$f") ..."
  curl -fL --retry 3 -C - "$BASE/$f" -o "$dest"
done

echo "✓ Modelo listo en $DIR"
