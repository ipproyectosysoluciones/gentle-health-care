---
title: Documentation Index
owner: docs-team
sources:
  - docs/**
verified: 2df65ed
status: current
---

# Gentle Health Care — Documentation

Local-first emotional accompaniment app for technology professionals. Runs entirely on your device — zero emotional data leaves your machine — and combines evidence-based micro-interventions with a conversational assistant that never diagnoses or prescribes.

## Start here

- [Run it locally](operations/local-setup.md)
- [Glossary](glossary.md)
- [System context](architecture/c4-context.md) → [Containers](architecture/c4-containers.md)

## Features

| Feature | What it does |
|---|---|
| [Check-in](features/check-in/README.md) | Voluntary emotional state registration (energy, stress, mood) |
| [Stress Monitor](features/stress-monitor/README.md) | Stress level logging with triggers and temporal trends |
| [Active Breaks](features/active-breaks/README.md) | Configurable break reminders and exercise library |
| [Burnout Prevention](features/burnout-prevention/README.md) | Education, risk assessment, and 14-day prevention plan |
| [Emotional Companion](features/emotional-companion/README.md) | Conversation companion with safety guardrails |
| [Impostor Support](features/impostor-support/README.md) | Exercises for impostor syndrome (reframing, evidence log, strengths) |
| [Creative Reflection](features/creative-reflection/README.md) | Free-form reflection notes with categorization |
| [Safety Protocol](features/safety-protocol/README.md) | Four-level crisis detection and response |
| [Data Management](features/data-management/README.md) | Export, delete, backup, and retention control |
| [Notifications](features/notifications/README.md) | Configurable wellness reminders and quiet hours |
| [Voice Companion](features/voice-companion/README.md) | Optional local STT/TTS interaction |
| [Personal Insights](features/personal-insights/README.md) | Descriptive trends dashboard (no comparisons) |
| [Healthy Work](features/healthy-work/README.md) | Ergonomics, boundaries, disconnection habits |
| [Profile & Preferences](features/profile-preferences/README.md) | Single local profile, consent, privacy settings |

## Architecture

| Document | Description |
|---|---|
| [C4 Context](architecture/c4-context.md) | System context (Level 1): users, external systems |
| [C4 Containers](architecture/c4-containers.md) | Deployable units (Level 2): apps, sidecars, databases |
| [Deployment](architecture/deployment.md) | Build, sign, release, update channels, rollback |
| [NFRs](architecture/nfr.md) | Non-functional requirements: perf, security, safety, etc. |

## Decisions (ADRs)

| ADR | Status | Decision |
|---|---|---|
| [0001](adr/0001-local-first-architecture.md) | accepted | Local-first architecture |
| [0002](adr/0002-context-memory-sensitive-data-separation.md) | accepted | Context memory and sensitive data separation |
| [0003](adr/0003-single-local-profile-per-install.md) | accepted | Single local profile per installation |
| [0004](adr/0004-assistant-no-diagnosis-no-prescription.md) | accepted | Assistant does not diagnose or prescribe |
| [0005](adr/0005-local-rag-verified-licenses.md) | accepted | Local RAG with verified licenses |

## Operations and Security

[Deploy and rollback](operations/deploy-and-rollback.md) · [Config](operations/config.md) · [Errors](operations/errors.md) · [Local setup](operations/local-setup.md) · [Auth](security/auth.md) · [Data classification](security/data-classification.md) · [Threat model](security/threat-model.md) · [NFRs](architecture/nfr.md)

## Keeping this current

Every document lists the code it describes (`sources`) and the commit it was last checked at (`verified`). Run `node scripts/docs-check.mjs` (from repo root) to see what changed since, and `/skill:architecture-docs update` to bring it up to date.

## Legacy Documentation

The original Spanish documentation (Paper Fundacional, PRD, SAD, etc.) remains in `docs/00-foundation` through `docs/09-operations` for reference. New work follows the structure above.
