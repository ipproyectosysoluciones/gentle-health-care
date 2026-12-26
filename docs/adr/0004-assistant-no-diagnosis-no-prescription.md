> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** 0004-assistant-no-diagnosis-no-prescription · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Assistant does not diagnose or prescribe
owner: architecture-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/CompanionChat.tsx
verified: 2df65ed
status: current
---

# ADR-004: Assistant does not diagnose or prescribe

**Status:** Accepted
**Date:** 2026-11-27
**Reference Document:** Paper Fundacional v0.2 / PRD v0.2
**Product:** Gentle Health Care

## Context

The Paper Fundacional (Sections 3.4, 8.5, 8.6) and the PRD (Sections 5.6, 13) establish that the assistant accompanies, guides, and educates, without issuing diagnoses or prescriptions.

## Decision

Gentle Health Care will not issue diagnoses or prescriptions.

The assistant will offer accompaniment, psychoeducational guidance, and brief exercises within limits reviewed by professionals. Safety protocols will be applied when risk signals exist.

## Consequences

- The assistant does not substitute professional evaluation or psychotherapy.
- Risk protocols require professional approval and specialized testing.

## Alternatives considered

- Assistant with automated diagnostic capability: discarded due to clinical and ethical risks.

---

**End of ADR-004 — Assistant does not diagnose or prescribe.**

---

Fin del 0004-assistant-no-diagnosis-no-prescription v0.1
