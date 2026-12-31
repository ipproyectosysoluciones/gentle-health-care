> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** 0003-single-local-profile-per-install · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Single local profile per installation
owner: architecture-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: current
---

# ADR-003: Single local profile per installation

**Status:** Accepted
**Date:** 2026-11-27
**Reference Document:** Paper Fundacional v0.2 / PRD v0.2
**Product:** Gentle Health Care

## Context

The PRD (Sections 3.1, 5.1, 5.13, and 7.4) defines a model of a single local profile per installation, without multi-user or profile selection.

## Decision

Each installation will maintain a single local profile.

Multi-user or profile selection within a single installation will not be implemented.

## Consequences

- All personal, emotional, and configuration records are associated with the single profile.
- Profile deletion must account for all associated stores.

## Alternatives considered

- Multi-user with multiple profiles: discarded by foundational design.

---

**End of ADR-003 — Single local profile per installation.**

---

Fin del 0003-single-local-profile-per-install v0.1
