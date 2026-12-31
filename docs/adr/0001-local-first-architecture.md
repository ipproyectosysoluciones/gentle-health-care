> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** 0001-local-first-architecture · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Local-first architecture
owner: architecture-team
sources:
  - packages/core/src/services/**
  - apps/desktop/src/**
  - apps/cli/src/**
verified: 2df65ed
status: current
---

# ADR-001: Local-first architecture

**Status:** Accepted
**Date:** 2026-11-27
**Reference Document:** Paper Fundacional v0.2 / PRD v0.2
**Product:** Gentle Health Care

## Context

The Paper Fundacional (Section 9.4) and the PRD (RNF-001) establish that Gentle Health Care must be able to operate without sending conversations or emotional data to external services, prioritizing well-being over dependence on external infrastructure.

## Decision

Gentle Health Care will run under a local-first architecture.

The following will be prioritized:

- Local processing.
- Compatible local models.
- Local PostgreSQL.
- Local Engram.
- Local voice recognition.
- Local speech synthesis.
- Local RAG repository.
- Controlled updates.
- Absence of content telemetry.

## Consequences

- Software updates may require connection, but the accompaniment function must not permanently depend on the Internet.
- Storage and processing of sensitive information remains under user control.

## Alternatives considered

- Cloud-first architecture with remote processing: discarded due to privacy and foundational principles.

---

**End of ADR-001 — Local-first architecture.**

---

Fin del 0001-local-first-architecture v0.1
