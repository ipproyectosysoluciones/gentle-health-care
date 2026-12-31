> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** 0005-local-rag-verified-licenses · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Local RAG with verified licenses
owner: architecture-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/CompanionChat.tsx
verified: 2df65ed
status: current
---

# ADR-005: Local RAG with verified licenses

**Status:** Accepted
**Date:** 2026-11-27
**Reference Document:** Paper Fundacional v0.2 / PRD v0.2
**Product:** Gentle Health Care

## Context

The Paper Fundacional (Section 11) and the PRD (Section 10) require that the assistant's knowledge comes from identifiable, verifiable, and authorized documentation.

## Decision

The assistant's knowledge will come from identifiable, verifiable, and authorized documentation.

Each incorporated document must record: identifier, title, author, institution, date, URL, language, license, redistribution conditions, adaptation permission, commercial use conditions, and review date.

Public domain, CC0, CC BY, and compatible open licenses will be prioritized. Incorporation of material without identifiable license will be avoided.

## Consequences

- The RAG will maintain document traceability.
- It will not produce diagnoses or medical recommendations.

## Alternatives considered

- Incorporation of sources without verified license: discarded due to legal and ethical risks.

---

**End of ADR-005 — Local RAG with verified licenses.**

---

Fin del 0005-local-rag-verified-licenses v0.1
