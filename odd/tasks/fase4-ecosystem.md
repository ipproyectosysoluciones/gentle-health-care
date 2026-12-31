# fase4-ecosystem

Fase 4 del plan v0.3 (`docs/architecture/GENTLE_HEALTH_CARE_v0.3.md` § "Fase 4: Ecosistema + Polish"): gentle-dot integration (contrato RPC), widgets gpui, release v0.3.0 y documentación. Issues: #330 (F1 contrato RPC), #331 (F2 widgets gpui), #332 (F3 release), #333 (F4 documentación). Milestone #7 «v0.3 Fase 4: Ecosistema + Polish».

## Specs

- **S1** (#330): contrato RPC formal para los 6 métodos psychology (search, upsert, get_exercise, complete, patterns, checkin) con mapeo a endpoints HTTP `:7438`.
- **S2** (#331): widgets gpui EmotionalTimeline, ExerciseLibrary, KnowledgeBrowser integrados en la app desktop.
- **S3** (#332): release v0.3.0 (versionado, build verificado, tag Git).
- **S4** (#333): documentación completa (contrato RPC, ADR, referencia API) consistente con la implementación.
- **S5** (reglas repo): PRs ≤400 líneas, CI GREEN, merge commits, issue-first, assignee @ipproyectosysoluciones. Nada se mergea en RED.

## Tasks

| ID | Spec | Descripción | Ruta | Commit |
|----|------|-------------|------|--------|
| T1 | S1 | Contrato RPC: PSYCHOLOGY-RPC-CONTRACT.md | ✅ mergeado (PR #335) | 2149015 |
| T2 | S1 | ADR-001 decisión contrato RPC | ✅ mergeado (PR #339) | f9d9dca |
| T3 | S4 | Referencia API psychology (7 endpoints) | ✅ mergeado (PRs #342, #344) | a561ec7, 53c4e56 |
| T4 | S2 | Widgets gpui + hooks + comandos Tauri (reconstruido como páginas React/Tauri) | ✅ mergeado (PRs #345, #353, #359–#363) | 071a749 |
| T5 | S3 | Build + versionado + tag v0.3.0 + GitHub Release | ✅ completado (tag v0.3.0 en 071a749) | — |

## Slice boundaries (PR Size ≤400)

- PR docs-1 (base dev): PSYCHOLOGY-RPC-CONTRACT.md ~331 líneas
- PR docs-2 (base docs-1): ADR-001 ~93 líneas
- PR docs-3 (base docs-2): API-REFERENCE parte 1 (secciones 1–2) ~359 líneas
- PR docs-4 (base docs-3): API-REFERENCE parte 2 (secciones 3–5) + este doc ODD ~175 líneas
- PR T4 (F2): se divide por widget si excede 400

## Log

- **L1** (pedido literal): «Verificar completamente el proyecto, busca en engram todos los detalles del estado y revisar los 13 archivos que aún no se integran» → «Realizar la planeación para completar los entregables pendientes» → «Opción A» (contrato RPC) → «proceder con la integración, creación de issues/PRs».
- **L2** (2026-12-29): verificación inicial: los claims de la sesión previa (T2/T3/T4 mergeados, PR #330, issue #327 cerrada) eran falsos — `6eee1eb` (T2) existía solo local, PR #330 no existía, #327 abierta. El árbol de trabajo tenía regresiones: interfaces Psychology duplicadas en `tauri-api.ts`, `apps/desktop/package.json` sin scripts/deps, hooks gpui con API inexistente (`gpui` no es dependencia del repo).
- **L3** (2026-12-29): issues #330–#333 + milestone #7 creados. T2 entregado como PR #334 (cherry-pick `6eee1eb`, 227 líneas, `go vet` limpio). Cadena docs-1..4 en preparación. F2 (T4) requiere reconstrucción de widgets contra la pila real (React/Tauri) antes de PR.
- **L4** (2026-12-31): T4 reconstruido contra la pila real (S2): comandos Tauri `psychology_*` en `src-tauri/src/psychology.rs` (adaptador RPC↔HTTP del sidecar real: wire `results/tipo/ejercicio_id/respuesta` + `RegistroEmocional` inglés ↔ superficie RPC del contrato #330; override `EP_PORT`; 17 tests unitarios GREEN, `cargo test` 19/19); páginas React EmotionalTimeline/ExerciseLibrary/KnowledgeBrowser registradas en App.tsx (rutas + nav) con degradación elegante si el sidecar cae (`required: false`); `usePsychology.ts` real (6 acciones + loading/error) y `tauri-api.ts` deduplicado con tipos alineados al contrato (`PsychologyCheckinInput`); WIP roto revertido (package.json restaurado desde origin/dev, `src-gpui/` y `usePsychologyE2E.ts` eliminados); E2E movido a `e2e/sidecar-flow.pw.ts` opt-in (no lo recoge `bun test`, CI no lo ejecuta); `check-in-service.test.ts` corregido (narrowing Result + estado válido). Verificación: biome limpio en 112 ficheros trackeados, tsc exit 0, `bun test` 188/188, `cargo test` 19/19. Nota: la rama base (7f1bbc8, #334) es anterior a la merge de docs-1 (#335) en origin/dev — rebase pendiente del padre. Sin commit (lo hace el padre).
- **L5** (2026-12-31): T4 entregado y aterrizado en `dev`: chains apiladas #345–#352 y #353–#358 mergearon a ramas intermedias (patrón: solo el PR con base `dev` aterriza en `dev`); aterrizaje final con 5 PRs secuenciales base-dev reconstruidos tras cada merge: #359 (frontend surface), #360 (EmotionalTimeline), #361 (ExerciseLibrary), #362 (KnowledgeBrowser), #363 (E2E + tests + ODD). CI GREEN c/u + `cargo test` 19/0 local + árboles idénticos al contenido revisado. Issue #331 cerrada.
- **L6** (2026-12-31): F1–F4 COMPLETADOS: docs (#335/#339/#342/#344, issues #330/#333 cerradas), F2 (#359–#363, #331 cerrada), F3 (tag `v0.3.0` + GitHub Release, #332 cerrada), Fase 3 cerrada (#327). Release v0.3.0: https://github.com/ipproyectosysoluciones/gentle-health-care/releases/tag/v0.3.0
