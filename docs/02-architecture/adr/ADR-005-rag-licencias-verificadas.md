---
title: Rag Licencias Verificadas
owner: architecture-team
sources:
  - docs/02-architecture/adr/ADR-005-rag-licencias-verificadas.md
verified: 2df65ed
status: current
---
# ADR-005: RAG local con licencias verificadas

**Estado:** Aprobado
**Fecha:** 27 de noviembre de 2026
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2
**Producto:** Gentle Health Care

## Contexto

El Paper Fundacional (Sección 11) y el PRD (Sección 10) requieren que el conocimiento del asistente provenga de documentación identificable, verificable y autorizada.

## Decisión

El conocimiento del asistente provendrá de documentación identificable, verificable y autorizada.

Cada documento incorporado deberá registrar: identificador, título, autor, institución, fecha, URL, idioma, licencia, condiciones de redistribución, permiso de adaptación, condiciones de uso comercial y fecha de revisión.

Se priorizarán materiales de dominio público, CC0, CC BY y licencias abiertas compatibles. Se evitará incorporar material sin licencia identificable.

## Consecuencias

- El RAG mantendrá trazabilidad documental.
- No producirá diagnósticos ni recomendaciones médicas.

## Alternativas consideradas

- Incorporación de fuentes sin licencia verificada: descartada por riesgos legales y éticos.

---

**Fin del ADR-005 — RAG local con licencias verificadas.**
