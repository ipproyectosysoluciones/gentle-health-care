# engram-psychology-fase2

Fase 2 del sidecar `engram-psychology` (plan v0.3): knowledge base clínica inicial + validación + detección de patrones. Continuación de la Fase 1 (mergeada a `dev`). Trabajo en worktree `../gentle-health-care-v03`, rama `feat/engram-psychology-fase2`.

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
| T1 | S1 | Seed data ejercicios (50+): reframing, evidence_log, strengths, growth — contenido estructurado + carga al store | inline | pendiente |
| T2 | S1 | Seed data fichas psicoeducativas (30+) con license verificado (política RAG local) | inline | pendiente |
| T3 | S2 | Prompts personalizados: inyección de contexto del usuario en prompts de ejercicios | inline | pendiente |
| T4 | S4 | `/patterns`: detección de patrones burnout en ventana 14/30 días → PatronBurnout (reemplaza el 501) | inline | pendiente |
| T5 | S3 | Tests clínicos de similitud semántica (casos conocidos → resultados esperados) | inline | pendiente |

## Log

- **L1** (pedido literal): «Limpiar los worktrees que esten ya integrados al `dev`, de lo contrario continuar con la la Fase 2». Limpieza completada (worktrees `/tmp` obsoletos pruneados, 9 worktrees de docs + ramas `feature/*` integradas eliminadas, ramas mergeadas del sidecar `slice/*`/`docs/*`/`fix/*` borradas). Worktree `v03` movido a `feat/engram-psychology-fase2` (desde `origin/dev`) conservando el entorno de build (libs + modelo e5 int8). Fase 2 arranca aquí.
- **L2**: Fase 1 mergeada a `dev` (12 slices #282–#293 + docs #309 + fix búsqueda #313 + Dependabot #307/#308); 0 PRs abiertos, 0 alertas, issues #294–#306/#310–#314 cerradas. Entorno de build verificado en `v03` (go build ✓).
