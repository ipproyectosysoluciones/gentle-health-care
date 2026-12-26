---
title: Perfil Unico Local
owner: architecture-team
sources:
  - docs/02-architecture/adr/ADR-003-perfil-unico-local.md
verified: 2df65ed
status: current
---
# ADR-003: Perfil único local por instalación

**Estado:** Aprobado
**Fecha:** 27 de noviembre de 2026
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2
**Producto:** Gentle Health Care

## Contexto

El PRD (Secciones 3.1, 5.1, 5.13 y 7.4) define un modelo de un único perfil local por instalación, sin multiusuario ni selección de perfiles.

## Decisión

Cada instalación mantendrá un único perfil local.

No se implementará multiusuario ni selección de perfiles dentro de una misma instalación.

## Consecuencias

- Todos los registros personales, emocionales y de configuración se asocian al perfil único.
- La eliminación del perfil debe contemplar todos los almacenes asociados.

## Alternativas consideradas

- Multiusuario con perfiles múltiples: descartada por diseño fundacional.

---

**Fin del ADR-003 — Perfil único local por instalación.**
