---
title: Separacion Memoria Contexto Datos Sensibles
owner: architecture-team
sources:
  - docs/02-architecture/adr/ADR-002-separacion-memoria-contexto-datos-sensibles.md
verified: 2df65ed
status: current
---
# ADR-002: Separación de memoria contextual y datos sensibles

**Estado:** Aprobado
**Fecha:** 27 de noviembre de 2026
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2
**Producto:** Gentle Health Care

## Contexto

El Paper Fundacional (Sección 9.3) y el PRD (Secciones 7 y 5.13) establecen la necesidad de separar la memoria contextual autorizada del almacenamiento de información sensible.

## Decisión

El sistema mantendrá separación estricta entre memoria contextual y datos sensibles.

- Engram conservará preferencias, modalidad de comunicación y recuerdos no clínicos autorizados por el usuario.
- PostgreSQL almacenará registros emocionales, historial de niveles de estrés, consentimientos, configuración de protocolos, preferencias de retención, actividades de bienestar e información de seguridad necesaria, según consentimiento y necesidad.

## Consecuencias

- Los registros clínicos, si en una fase futura llegaran a existir, deberán tener un tratamiento y una separación adicionales.

## Alternativas consideradas

- Un único almacén para todo: descartada por riesgo de exposición y falta de control de retención.

---

**Fin del ADR-002 — Separación de memoria contextual y datos sensibles.**
