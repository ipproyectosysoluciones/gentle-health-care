---
title: Arquitectura Local First
owner: architecture-team
sources:
  - docs/02-architecture/adr/ADR-001-arquitectura-local-first.md
verified: 2df65ed
status: current
---
# ADR-001: Arquitectura local-first

**Estado:** Aprobado
**Fecha:** 27 de noviembre de 2026
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2
**Producto:** Gentle Health Care

## Contexto

El Paper Fundacional (Sección 9.4) y el PRD (RNF-001) establecen que Gentle Health Care debe poder operar sin enviar conversaciones ni datos emocionales a servicios externos, priorizando el bienestar sobre la dependencia de infraestructura externa.

## Decisión

Gentle Health Care se ejecutará bajo arquitectura local-first.

Se priorizará:

- Procesamiento local.
- Modelos locales compatibles.
- PostgreSQL local.
- Engram local.
- Reconocimiento de voz local.
- Síntesis de voz local.
- Repositorio RAG local.
- Actualizaciones controladas.
- Ausencia de telemetría de contenido.

## Consecuencias

- Las actualizaciones de software podrán requerir conexión, pero la función de acompañamiento no deberá depender permanentemente de Internet.
- El almacenamiento y procesamiento de información sensible se mantiene bajo el control del usuario.

## Alternativas consideradas

- Arquitectura cloud-first con procesamiento remoto: descartada por privacidad y principios fundacionales.

---

**Fin del ADR-001 — Arquitectura local-first.**
