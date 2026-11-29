# Fase 0 — Fundaciones del monorepo y contrato base del dominio

**Versión:** 0.2
**Estado:** Planificada (pendiente de aprobación del plan)
**Documento raíz:** PRD v0.2 / SAD v0.2 / TDD v0.2 / Development Guidelines v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.

## Specs

- S1: El repositorio debe mantener la estructura de monorepo declarada en `docs/07-development/DEVELOPMENT-GUIDELINES.md` (versión 0.2, sección 4): `apps/`, `packages/`, `tools/`, `docs/`, `.github/`, `turbo.json`, `tsconfig.base.json`, `biome.json`, `package.json` con workspaces `packages/*` y `apps/*`.
- S2: El paquete `packages/core` (scope npm `@ghc/core`) debe exponer los contratos base de dominio: branded IDs, `Result<T, E>`, eventos tipados de dominio y value objects.
- S3: `tsconfig.base.json` debe aplicar TypeScript strict con `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noFallthroughCasesInSwitch` y `forceConsistentCasingInFileNames`.
- S4: El lint/format debe pasar con Biome en modo `--error-on-warnings`.
- S5: La suite de tests debe ejecutarse con Vitest.
- S6: Las PRs hacen merge a `dev` -> `main` y se debe de preparar el proceso de `tag release` utilizando de ejemplo los contratos de `gentle-ai` para tal fin.
- S7: Toda PR debe tener una issue creada y documentada con las evidencias y etiquetas.
- S8: Issues, pull requests and documentation must be written in English; only the human responds in Spanish; nothing merges unless GREEN.

## Tasks

- T1: Bootstrap del workspace (S1, S3, S4) — `chore(core): bootstrap monorepo workspace foundation`
- T2: Paquete `@ghc/core` contratos base (S2, S5) — `feat(core): add base domain contracts`
- T3: Proceso de release/tag (S6) — `chore(release): prepare release tag process from gentle-ai contracts`

## Log

- L1: "Analizar la documentación y crear la primera fase de implementación; recuerda las reglas de oro con los PRs, los issues y commits cortos y bien detallados. Antes de comenzar a crear código debes de presentar el plan de la fase"
- L2: "solo una corrección las PRs hacen merge a `dev` -> `main` y se debe de preparar el proceso de `tag release` utilizando de ejemplo los contratos de `gentle-ai` para tal fin. No olvides utilizar los worktrees. Arrancamos!!! ;-)"
- L3: "Recuerda que toda PR debe de tener una issue creada y documentada con las evidencias y etiquetas, los PRs los reviso yo y soloo hackeamos merge a dev por el momento"
- L4: "una corrección que debes de aplicar y no hay negociación, los issues, PRs y la documentación debe de ir en inglés, solo me respondes a mi en español, el resto debe ser en inglés. Otra cosa nada se mergea sino est aen GREEN"
