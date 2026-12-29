# engram-psychology-fase2

Fase 2 del sidecar `engram-psychology` (plan v0.3): knowledge base clínica inicial + validación + detección de patrones. Continuación de la Fase 1 (mergeada a `dev`). Trabajo en worktree `../gentle-health-care-v03`; cada etapa en su propia rama `feat/sidecar-*` con PR a `dev` (issue de fase: #316).

## Specs

- **S1** (paper Fase 2, sem-4): «**Seed data**: 50+ ejercicios validados (reframing, evidence_log, strengths, growth), 30+ fichas psicoeducativas».
- **S2** (paper Fase 2, sem-4): «**Prompts personalizados**: Inyección de contexto usuario en prompts de ejercicios».
- **S3** (paper Fase 2, sem-5): «**Tests clínicos**: Validación de similitud semántica (casos conocidos → resultados esperados)».
- **S4** (paper Fase 2, sem-5): «**Detección patrones**: `/patterns` analiza ventana 14/30 días → `PatronBurnout`». Implementa el endpoint que hoy devuelve 501 (gate Fase 1).
- **S5** (heredado Fase 1): modelos clínicos ya definidos en `internal/models` (RegistroEmocional, EjercicioPsicologico, PatronBurnout, ConocimientoPsicoeducativo). La seed data y `/patterns` los usan.
- **S6** (constraints v0.3): local-first, cero datos emocionales fuera del dispositivo; sin dependencias externas; cifrado en reposo (BadgerDB) ya resuelto en Fase 1.
- **S7** (issue-first): cada PR lleva issue abierta documentada (labels + milestone + assignee @ipproyectosysoluciones) que se cierra al mergearse; nada se mergea en RED.

## Tasks

| ID | Spec | Descripción | Ruta | Commit |
|----|------|-------------|------|--------|
| T1 | S1 | Seed data ejercicios (50+): reframing, evidence_log, strengths, growth — contenido estructurado + carga al store | inline | 45ed4fc + 57e07a8 (parcial) + 4d33c11 (corpus 50; PR #321 → 5c37381) ✓ |
| T2 | S1 | Seed data fichas psicoeducativas (30+) con license verificado (política RAG local) | inline | 4007575 (PR #322 → 9362581) ✓ |
| T3 | S2 | Prompts personalizados: inyección de contexto del usuario en prompts de ejercicios | inline | 0c7d1a6 (PR en curso) ✓ |
| T4 | S4 | `/patterns`: detección de patrones burnout en ventana 14/30 días → PatronBurnout (reemplaza el 501) | inline | 10cc235 + 07f897c ✓ |
| T5 | S3 | Tests clínicos de similitud semántica (casos conocidos → resultados esperados) | inline | pendiente |

## Log

- **L1** (pedido literal): «Limpiar los worktrees que esten ya integrados al `dev`, de lo contrario continuar con la la Fase 2». Limpieza completada (worktrees `/tmp` obsoletos pruneados, 9 worktrees de docs + ramas `feature/*` integradas eliminadas, ramas mergeadas del sidecar `slice/*`/`docs/*`/`fix/*` borradas). Worktree `v03` movido a `feat/engram-psychology-fase2` (desde `origin/dev`) conservando el entorno de build (libs + modelo e5 int8). Fase 2 arranca aquí.
- **L2**: Fase 1 mergeada a `dev` (12 slices #282–#293 + docs #309 + fix búsqueda #313 + Dependabot #307/#308); 0 PRs abiertos, 0 alertas, issues #294–#306/#310–#314 cerradas. Entorno de build verificado en `v03` (go build ✓).
- **L3** (T1 parcial + T4 hecho, prioridad del usuario): T1 seed data — paquete `internal/seed` (cargador idempotente + corpus embebido local-first) con 18 ejercicios (reframing/evidence_log/strengths/growth), commits 45ed4fc + 57e07a8; corpus sigue hacia 50+. **T4 completado** (prioridad): `internal/patterns` (algoritmo puro `Detect`, 8 tests: riesgo bajo/moderado/alto/crítico, tendencia, ventana 14/30, datos insuficientes; commit 10cc235) + cableado (commit 07f897c): `Engine.RecordCheckin`/`CheckinsInRange` (check-ins estructurados namespacé `checkin:` en el store cifrado, NO indexados en búsqueda vectorial/léxica por ser historia emocional privada), endpoints `POST /checkin` + `POST /patterns` (reemplaza el 501; ventana inválida → 400), tool MCP `psychology_detect_burnout_patterns` cableada. Suite 11/11 verde. Smoke e2e con modelo e5 real: 3 check-ins estrés 9/energía 2 → `risk_level: high` + indicadores agotamiento/energía-baja/estrés-crónico. ADR-004: acciones son sugerencias de autocuidado, no diagnóstico.
- **L4** (T1 completo + T2, 2026-12-29, pedido literal: «Vamos con las demás tasks (T1 corpus → 50+, T2 fichas, T3, T5), documentando la issues si existen y creando PRs, según las reglas»): Cola de Fase 2 cerrada primero: #317 (docs) + #318 (seed 18) + #319/#320 (T4) mergeadas a `dev` con merge commits (dc6ac61, b77d062, c2b98b9). **T1 completo**: corpus `internal/seed` 18 → 50 ejercicios validados en las cuatro categorías S1 (commit 4d33c11, rama feat/sidecar-seed-corpus, PR #321 → 5c37381); `seed_test` fija el mínimo S1 (≥50). **T2**: 32 fichas psicoeducativas (commit 4007575, rama feat/sidecar-fichas, PR #322 → 9362581): burnout (8), estrés (5), impostor (4), límites/hábitos (7), regulación emocional (5), CBT (3); contenido original (LicenseOriginal) que parafrasea conceptos científicos públicos con fuente registrada (RK-001/002/009); corrección de la comprobación de coherencia ID↔categoría que rechazaba fichas (se escribió cuando Cards estaba vacío). Verificación local en v03 (libs cgo): gofmt/vet limpios, suite sidecar 11/11 paquetes GREEN; CI GREEN en ambos PRs. Issue #316 actualizada con las etapas y los PRs. T3 (prompts personalizados) y T5 (tests clínicos) pendientes.
- **L5** (T3 hecho, 2026-12-29): prompts personalizados (S2) — `internal/search/personalize.go`: `UserContext` + `ContextFromCheckins` (pura/determinista: agregados de estrés/energía, top-3 tags normalizados, último estado por CreatedAt máx) + `PromptFragment` (línea única en español, cláusulas opcionales omitidas); cableado en `handleGetExercise` (tool MCP `psychology_get_exercise`): ventana 14 días vía `CheckinsInRange`, degradación elegante (sin check-ins o error de store → salida byte-idéntica). **S6**: las `Notes` de los check-ins nunca se leen ni se inyectan (test guard con sentinel `SENSIBLE-42`); solo agregados + nombres de tags. 8 tests nuevos (6 search + 2 mcpserver); suite sidecar 11/11 GREEN local (gofmt/vet/build verificados por el padre). Commit 0c7d1a6, rama feat/sidecar-personalized-prompts. Implementado por worker `gentle-ai-worker` (superficies acotadas), verificado e integrado por el padre. Pendiente: T5.
