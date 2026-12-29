# engram-psychology (sidecar clínico)

Knowledge base clínica local-first de Gentle Health Care v0.3: ONNX Embedder
(BGE-base-es) + HNSW + BM25 + fusión RRF sobre BadgerDB, con API REST en el
puerto **7438** y modo MCP stdio con las seis herramientas clínicas.

> **Engram upstream** = memoria del agente (sesiones, prompts, código).
> **engram-psychology** = KB clínica (registros emocionales, ejercicios,
> patrones de burnout, psicoeducación). Datos emocionales: nunca salen del
> dispositivo.

## Contrato REST (Fase 1)

| Endpoint  | Método | Estado Fase 1 |
|-----------|--------|---------------|
| `/health` | GET    | ✅ activo      |
| `/embed`  | POST   | 🚧 stub 501 (T2/T5) |
| `/search` | POST   | 🚧 stub 501 (T4/T5) |
| `/upsert` | POST   | 🚧 stub 501 (T5) |
| `/similar`| POST   | 🚧 stub 501 (T3/T5) |
| `/patterns`| POST  | 🚧 stub 501 (implementación real: Fase 2) |

## Herramientas MCP (T7)

El sidecar corre en dos modos sharing el mismo motor (`internal/bootstrap`):

- **HTTP** (`bin/engram-psychology`): la contrato REST de arriba.
- **MCP stdio** (`bin/engram-psychology-mcp`): JSON-RPC line-delimited por
  stdin/stdout, para el MCP dual de la arquitectura v0.3.

Las seis herramientas clínicas (S6/S7):

| Herramienta | Estado Fase 1 |
|---|---|
| `psychology_upsert_record` | ✅ motor híbrido |
| `psychology_search` | ✅ búsqueda RRF |
| `psychology_find_similar` | ✅ vecindad vectorial |
| `psychology_get_exercise` | ✅ candidatos por búsqueda |
| `psychology_complete_exercise` | ✅ registro aditivo append-only |
| `psychology_detect_burnout_patterns` | 🚧 gate honesto → Fase 2 (S9) |

## Uso

```bash
make build      # bin/engram-psychology (HTTP)
make build-mcp  # bin/engram-psychology-mcp (stdio)
make test
EP_PORT=7438 make run
```

Configuración por entorno: `EP_PORT`, `EP_DATA_DIR`, `EP_MODEL_PATH`,
`EP_EMBED_DIM` (ver `internal/config`).
