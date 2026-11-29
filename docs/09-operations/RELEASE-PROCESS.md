# Proceso de Release y Tag (Release Process)

**Versión:** 0.1
**Estado:** Borrador para revisión
**Documento de referencia:** PRD v0.2 / SAD v0.2 / TDD v0.2 / Development Guidelines v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez

## Alcance

Este documento define el proceso de release y etiquetado (`tag release`) de Gentle Health Care, y el flujo de integración de ramas (`dev` -> `main`).

## Flujo de integración de PRs

- La rama `feature/<scope>-<short-desc>` abre un PR hacia la rama `dev`.
- La rama `dev` se integra a `main` mediante PR de release cuando corresponde.
- No se usan long-lived release branches en esta fase.

## Proceso de tag release

- Versionado semántico: `MAJOR.MINOR.PATCH` (por ejemplo, `v0.3.0`).
- El proceso de tag se prepara tomando como ejemplo los contratos de release del repositorio `gentle-ai`.

## Checklist de release

- [ ] PR de release `dev` -> `main` con checklist GREEN (build, lint, tests, coverage, seguridad, docs).
- [ ] Versión actualizada.
- [ ] Tag `vX.Y.Z` creado desde el commit de release.
- [ ] CHANGELOG generado.

---

**Fin del Release Process v0.1 — Borrador para revisión.**

**ANEXO A. Referencias**

1. PRD v0.2
2. SAD v0.2
3. TDD v0.2
4. Development Guidelines v0.2