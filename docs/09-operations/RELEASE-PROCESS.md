# Release and Tag Process (Release Process)

**Versión:** 0.1
**Estado:** Borrador para revisión
**Documento de referencia:** PRD v0.2 / SAD v0.2 / TDD v0.2 / Development Guidelines v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez

## Scope

This document defines the release and tagging process (`tag release`) of Gentle Health Care, and the branch integration flow (`dev` -> `main`).

## Branch integration flow

- The `feature/<scope>-<short-desc>` branch opens a PR into the `dev` branch.
- The `dev` branch is integrated into `main` via a release PR when appropriate.

## Release and tag process

- Semantic versioning: `MAJOR.MINOR.PATCH` (for example, `v0.3.0`).
- The tag process is prepared taking the release contracts of the `gentle-ai` repository as an example.

## Release checklist

- [ ] Release PR `dev` -> `main` with the GREEN checklist (build, lint, tests, coverage, security, docs).
- [ ] Version updated.
- [ ] Tag `vX.Y.Z` created from the release commit.
- [ ] CHANGELOG generated.

---

**Fin del Release Process v0.1 — Borrador para revisión.**

**ANEXO A. Referencias**

1. PRD v0.2
2. SAD v0.2
3. TDD v0.2
4. Development Guidelines v0.2