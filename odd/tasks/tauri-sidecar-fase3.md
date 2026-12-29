# tauri-sidecar-fase3

Fase 3 del plan v0.3 (`docs/architecture/GENTLE_HEALTH_CARE_v0.3.md` § "Plan de Implementación", línea «### Fase 3: Integración Tauri + Frontend (Semanas 6-7)»): integrar el sidecar `engram-psychology` (Go, ya mergeado a `dev` tras Fases 1–2, issue #316 cerrada) con la app Tauri y el frontend. Issue de fase: #327 (milestone #6 «v0.3 Fase 3: Integración Tauri + Frontend»; labels feature/tauri/sidecar/go/desktop; assignee @ipproyectosysoluciones). Reglas del repo: PRs ≤400 líneas, CI GREEN, merge commits, assignee @ipproyectosysoluciones, milestone Fase 3, labels por área.

## Specs

- **S1** (paper Fase 3, sem-6): «**Sidecar manager**: Spawn/health-check `engram-psychology` binary en Tauri».
- **S2** (paper Fase 3, sem-6): «**Comandos Tauri**: `psychology_search`, `psychology_upsert`, `psychology_get_exercise`, `psychology_complete`».
- **S3** (paper Fase 3, sem-7): «**Frontend**: Chat Companion usa MCP `engram-psychology`, Dashboard muestra `BurnoutRiskGauge` desde sidecar».
- **S4** (paper Fase 3, sem-7): «**E2E tests**: Flujo completo usuario → registro → búsqueda → ejercicio → patrón».
- **S5** (contrato heredado Fase 1–2): el sidecar expone REST en `:7438` — `GET /health`; `POST /embed`, `/search`, `/upsert`, `/similar`, `/checkin`, `/patterns` — y servidor MCP stdio con 6 herramientas clínicas. `get_exercise`/`complete_exercise` existen hoy solo como tools MCP.
- **S6** (v0.3 + reglas repo): local-first (cero datos emocionales fuera del dispositivo); PRs ≤400 líneas con CI GREEN y merge commit; issue de fase documentada; nada se mergea en RED.

Nota técnica (decisión del agente sobre S2/S3): «usa MCP» de S3 se materializa en el frontend como comandos Tauri → HTTP al sidecar — el propio paper muestra `psychology_search` con reqwest contra `http://localhost:7438`; MCP stdio queda para agentes externos. Para que S2 exista fiel, el sidecar gana endpoints HTTP `/get_exercise` y `/complete_exercise` reutilizando los servicios internos que ya usan las tools MCP (a confirmar con la evidencia del mapeo).

## Tasks

| ID | Spec | Descripción | Ruta | Commit |
|----|------|-------------|------|--------|
| T1 | S1 | Sidecar manager Rust: spawn + health-check + shutdown del binario `engram-psychology` (config ruta/puerto, ciclo de vida con la app) | inline | — |
| T2 | S2 | Comandos Tauri `psychology_*` (cliente HTTP `:7438`) + endpoints sidecar `/get_exercise` `/complete_exercise` si faltan | inline | — |
| T3 | S3 | Frontend: Companion y Dashboard (`BurnoutRiskGauge`) consumen datos del sidecar vía comandos | inline | — |
| T4 | S4 | E2E: flujo completo registro → búsqueda → ejercicio → patrón | inline | — |
| T5 | S6 | Docs (SAD/README/ODD) + cierre de issue y de la Fase 3 | inline | — |

## Log

- **L1** (pedido literal): «Arrancar Fase 3 (integración Tauri del sidecar).» Contexto: Fases 1–2 del sidecar mergeadas a `dev` (issue #316 cerrada, cierre #326); el paper v0.3 define Fase 3 (semanas 6–7) con los cuatro entregables citados en S1–S4. Mapeo de la superficie de integración delegado a `gentle-ai-explore` (presupuesto de exploración del padre agotado). Codegraph: CLI no instalado y sin índice `.codegraph` → fallback documentado a read/grep directo.
- **L2** (2026-12-29): issue de fase #327 + milestone #6 «v0.3 Fase 3: Integración Tauri + Frontend» creados (issue-first). Doc ODD este (viajará en el PR de T1: docs junto al behavior). Esperando el mapeo del explorer para arrancar T1 (sidecar manager).
- **L3** (T1 implementación, 2026-12-29): `engram-psychology` registrado como 4º sidecar del `SidecarManager` (S1). TDD: extracción de `build_sidecar_configs` desde `initialize` (movimiento mecánico; `preserves_existing_sidecar_configs` fija los contratos de postgres/ollama/engram — primera suite de Rust del crate). RED observado: `registers_engram_psychology_sidecar` falla `left: 3, right: 4` (cargo test, job-2) con preservación PASS; GREEN con el bloque de config. Config nueva: binario `engram-psychology` (find_binary: PATH o `app_data/bin`), env `EP_PORT=7438` + `EP_DATA_DIR=<app_data>/engram-psychology`, health `http://127.0.0.1:7438/health`, timeout 60 s, `required: false` (degradación elegante). Smoke test con binario real (worktree v03): health `{"status":"ok","version":"0.3.0-phase1"}` en ~17 s; data dir `badger/indexes/store.key/vectors.gob`. Hallazgos: (a) `/health` omite `/checkin` de su lista de endpoints (inconsistencia cosmética del payload — candidato T2); (b) `EP_MODEL_PATH` default `./models/multilingual-e5-base` es relativo al cwd → T1 lo deja sin fijar para que el env de la app lo sobreescriba (tokio hereda el entorno del padre); bundling del modelo vía externalBin = Fase 4 (release). Allowlist shell de `tauri.conf.json` ampliado (patrón de los 3 existentes). Rama `feat/tauri-fase3-sidecar-manager`; PR referenciará #327.