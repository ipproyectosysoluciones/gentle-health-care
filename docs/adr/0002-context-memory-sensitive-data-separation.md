> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** 0002-context-memory-sensitive-data-separation · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Context memory and sensitive data separation
owner: architecture-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: current
---

# ADR-002: Separation of context memory and sensitive data

**Status:** Accepted
**Date:** 2026-11-27
**Reference Document:** Paper Fundacional v0.2 / PRD v0.2
**Product:** Gentle Health Care

## Context

The Paper Fundacional (Section 9.3) and the PRD (Sections 7 and 5.13) establish the need to separate authorized context memory from sensitive information storage.

## Decision

The system will maintain strict separation between context memory and sensitive data.

- Engram will retain preferences, communication modality, and non-clinical memories authorized by the user.
- PostgreSQL will store emotional records, stress level history, consents, protocol configuration, retention preferences, wellness activities, and necessary security information, according to consent and need.

## Consequences

- Clinical records, if they ever exist in a future phase, must have additional treatment and separation.

## Alternatives considered

- Single store for everything: discarded due to exposure risk and lack of retention control.

---

**End of ADR-002 — Separation of context memory and sensitive data.**

---

Fin del 0002-context-memory-sensitive-data-separation v0.1
