---
title: Glossary
owner: docs-team
sources:
  - docs/**
verified: 2df65ed
status: draft
---

# Glossary

Authoritative definitions for domain terms used across Gentle Health Care documentation and code.

## A

**Active Break**  
A scheduled pause during work hours. Types: `micro` (1-5 min), `short` (5-15 min), `long` (15-60 min), `custom`. See `BreakType` in `packages/core/src/domain/value-objects.ts`.

**ADR (Architecture Decision Record)**  
A documented architectural decision with context, alternatives, and consequences. Stored in `docs/adr/`. See [ADR format](./adr/0001-local-first-architecture.md).

**AI Safety**  
Policies and controls ensuring the assistant never diagnoses, prescribes, or replaces professional mental health care. See [AI Safety Policy](./security/auth.md).

## B

**Burnout**  
Per WHO ICD-11: an occupational phenomenon characterized by three dimensions: exhaustion, mental distance from work, and reduced professional efficacy. Not a medical diagnosis.

**Burnout Prevention Plan (BUR-002)**  
A 14-day structured intervention triggered when energy ≤ 3 for 3+ days and WHO-5 ≤ 13 with workload ≥ 8. Includes psychoeducation, pauses, boundaries, values work, self-compassion, and professional referral escalation.

**Burnout Risk Level**  
Calculated assessment: `low` | `moderate` | `high` | `critical`. Based on weighted indicators: low energy (25%), high stress (25%), very low emotion (20%), low emotion (15%), sustained high stress (20%). See `BurnoutPreventionService`.

## C

**Check-in (Emotional Check-in, GH-F02)**  
Voluntary emotional state registration with: emotional state (5-point scale), energy level (1-10), stress level (1-10), optional tags, optional notes. Core data for burnout monitoring.

**Clinical Safety**  
Protocol for detecting and responding to expressions of self-harm, suicide risk, violence, or immediate danger. Four levels: imminent crisis, clinical concern, burnout risk, mental health mention. See [Clinical Safety Policy](./security/auth.md).

**Consent**  
Explicit, revocable user authorization for specific data processing. Types: `emotional-data`, `conversation-history`, `voice-processing`, `analytics`, `rag-personalization`. See [Auth](security/auth.md).

**Crisis Template**  
Pre-approved, fixed-response messages for safety protocol triggers. Bypasses LLM for deterministic, safe responses. Templates: CRI-001 (Level 1), CRI-002 (Level 2), BUR-001 (Level 3), FOL-001 (Level 4).

## D

**Data Classification**  
Five-level sensitivity scheme: L1 Public, L2 Internal, L3 Confidential (personal non-clinical), L4 Sensitive (emotional/health), L5 Restricted (crisis/keys). See [Data Classification](security/data-classification.md).

**Domain Event**  
Immutable fact representing something that happened in the domain. Used for decoupling, audit trails, and projections. Defined in `packages/core/src/events/domain-events.ts`.

## E

**Emotional State**  
Five-point scale: `very_low` | `low` | `neutral` | `good` | `very_good`. User-selected during check-in. See `EmotionalState` type.

**Energy Level**  
Self-reported energy 1-10 (1 = exhausted, 10 = energized). Tracked in check-ins. Key burnout indicator (≤ 3 triggers concern).

**Engram**  
Local-first episodic memory system. Stores preferences and user-authorized non-clinical memories. Communicates via MCP protocol. Separated from sensitive PostgreSQL storage (ADR-002).

## F

**Feature Flag**  
Runtime toggle for a functional module (GH-F01 through GH-F14). Controlled via `config.json` → `modules` object. Disabled modules: UI hidden, service not initialized, no background work.

## G

**Gentle Dot**  
Host application/ecosystem that Gentle Health Care can integrate with. Not required for local operation.

**Gentle Shell**  
Conversational infrastructure framework. Provides agent orchestration, NLU, dialog management.

**Gentle AI**  
Distribution, installation, and configuration tooling for Gentle applications.

## I

**Impostor Syndrome Support (GH-F07)**  
Module offering exercises: `reframing`, `evidence_log`, `strengths_inventory`, `growth_mindset`. Helps differentiate observable facts from negative self-assessments.

## L

**Local-First**  
Architectural principle: zero emotional data leaves the device. All sidecars bind `127.0.0.1` only. Internet only for updates and optional model downloads. ADR-001.

**LLM (Large Language Model)**  
Local inference via Ollama. Models: Llama 3.2, Phi-3, Mistral (GGUF quantized). Used for companion conversation, RAG synthesis. Never for safety-critical responses.

## M

**MCP (Model Context Protocol)**  
Protocol for LLM tool use and context exchange. Used by Engram for memory operations.

## N

**NFR (Non-Functional Requirement)**  
Quantitative/qualitative system constraints: performance, availability, security, usability, etc. See [NFRs](architecture/nfr.md).

## O

**Ollama**  
Local LLM server. Runs GGUF models on CPU/GPU. Binds `127.0.0.1:11434`. Zero API keys, fully offline capable.

## P

**Personal Insights (GH-F11)**  
Descriptive trends dashboard: emotional evolution, stress evolution, registration frequency, descriptive patterns. No comparisons, no productivity scores.

**pgcrypto**  
PostgreSQL extension for column-level encryption. Used for all L4/L5 data at rest.

**Profile (Local Profile)**  
Single user identity per installation (ADR-003). Contains: `UserId`, `displayName`, `email`, `preferences`, `consents`. No multi-user support.

**PSYCHOLOGICAL CONTENT**  
Evidence-based psychoeducational material: CBT, ACT, MSC, MBCT, DBT, Positive Psychology. All sources cited with license verification (ADR-005).

## R

**RAG (Retrieval-Augmented Generation)**  
Local knowledge retrieval from verified psychology/burnout/safety documents. Vector search via sqlite-vec/pgvector. Sources must have verified licenses. ADR-005.

**Retention Policy**  
User-configurable duration per data type. Default: check-ins 2 years, stress logs 2 years, conversations 1 year, reflections 3 years, safety events 7 years (legal). Enforced by daily cron.

## S

**Safety Protocol (GH-F12)**  
Four-level risk assessment and response system:
- Level 1: Imminent suicide/self-harm → CRI-001 + emergency numbers
- Level 2: PHQ-2 ≥ 3 or WHO-5 ≤ 13 → CRI-002 + professional referral
- Level 3: Energy ≤ 3 × 3 days → BUR-001 + 14-day plan
- Level 4: Mental health mention → FOL-001 + 24h follow-up

**Sidecar**  
Auxiliary process bundled with Tauri app: PostgreSQL, Ollama, Engram. Auto-started on launch. Bind localhost only.

**Stress Level**  
Self-reported stress 1-10 (1 = calm, 10 = overwhelmed). Tracked in stress logs and check-ins. Key burnout indicator (≥ 7 triggers concern).

**Stress Monitor (GH-F03)**  
Voluntary stress logging with level (1-10), optional triggers, optional context. Shows temporal evolution and descriptive trends.

## T

**Tauri v2**  
Framework for native desktop apps: Rust backend + Web frontend (React). Provides sidecar management, updater, system integration. Used for Gentle Health Care desktop app.

## V

**Value Object**  
Immutable, validated domain primitive. Examples: `EmotionalState`, `EnergyLevel`, `StressLevel`, `BreakType`, `BurnoutRiskLevel`. Defined in `packages/core/src/domain/value-objects.ts`.

**Voice Companion (GH-F10)**  
Optional voice interaction: STT (speech-to-text) + TTS (text-to-speech). Local-first (Whisper.cpp, Piper). User-initiated only, no always-on listening.

## W

**WHO-5**  
World Health Organization Well-Being Index (5 items). Score 0-25. ≤ 13 indicates poor well-being, triggers Level 2 safety protocol.

**Work Hours**  
User-configured typical work schedule (e.g., 09:00-18:00). Used for break scheduling, notification quiet hours, burnout context.

## Acronyms

| Acronym | Expansion |
|---|---|
| ACT | Acceptance and Commitment Therapy |
| CBT | Cognitive Behavioral Therapy |
| DBT | Dialectical Behavior Therapy |
| ICD-11 | International Classification of Diseases, 11th Revision |
| LLM | Large Language Model |
| MBCT | Mindfulness-Based Cognitive Therapy |
| MCP | Model Context Protocol |
| MSC | Mindful Self-Compassion |
| NFR | Non-Functional Requirement |
| PHQ-2 | Patient Health Questionnaire-2 (depression screen) |
| PRD | Product Requirements Document |
| RAG | Retrieval-Augmented Generation |
| SAD | Software Architecture Document |
| STT | Speech-to-Text |
| TTS | Text-to-Speech |
| WHO-5 | WHO Well-Being Index (5 items) |

## Cross-References

- [Architecture: C4 Context](./architecture/c4-context.md) — System boundaries
- [Architecture: Containers](./architecture/c4-containers.md) — Deployable units
- [Security: Data Classification](./security/data-classification.md) — Sensitivity levels
- [Security: Auth](./security/auth.md) — Consent types
- [Operations: Config](./operations/config.md) — Settings reference
- [Features: Check-in](./features/check-in/README.md) — Check-in module
- [Features: Burnout Prevention](./features/burnout-prevention/README.md) — Burnout module
