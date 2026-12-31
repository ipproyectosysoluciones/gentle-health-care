---
title: Check-in — Emotional Check-in (GH-F02)
owner: feature-team
sources:
  - apps/desktop/src/CheckInModal.tsx
  - packages/core/src/services/check-in-service.ts
verified: 2df65ed
status: draft
---

# Check-in (GH-F02)

Voluntary emotional state registration for technology professionals. Captures mood, energy, stress, optional tags, and notes. Core data source for burnout monitoring and personal insights.

## Purpose

- Allow users to record how they feel at any moment
- Build temporal dataset for trend analysis and burnout risk assessment
- Trigger proactive support when patterns indicate concern
- Remain entirely voluntary — no required frequency, no guilt for skipping

## Main Use Cases

1. **Quick check-in**: User opens app, selects mood + energy + stress, saves in < 30 seconds
2. **Detailed check-in**: User adds tags (e.g., "deadline", "meeting") and notes for context
3. **Historical review**: User browses past check-ins to see patterns
4. **Burnout signal**: System detects sustained low energy / high stress and offers prevention plan

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Modal["CheckInModal.tsx\nDesktop: modal form"]
        CLI["checkin.ts\nCLI: interactive + flags"]
    end
    
    subgraph Core["@ghc/core"]
        Service["CheckInService\nValidation + orchestration"]
        Repo["CheckInRepository\nInterface"]
        Model["CheckIn model\nEmotionalState, EnergyLevel, StressLevel"]
        VO["Value Objects\nValidation fns"]
    end
    
    subgraph Adapters["Repository Adapters"]
        PG["PostgreSQL adapter\n(planned)"]
        Mem["In-memory adapter\n(dev/test)"]
    end
    
    UI -->|CreateCheckInInput| Service
    Service -->|CheckIn| Repo
    Repo -->|impl| PG
    Repo -.->|dev| Mem
    Service -->|uses| Model
    Service -->|uses| VO
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style Adapters fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `CheckInService` | Input validation, consent check, orchestration, timestamps | `packages/core/src/services/check-in-service.ts` |
| `CheckInRepository` | Interface: save, findById, findByUserIdAndDateRange, findLatestByUserId, update, delete | `packages/core/src/repositories/check-in-repository.ts` |
| `CheckIn` model | Domain entity: id, userId, emotionalState, energyLevel, stressLevel, tags, notes, createdAt, updatedAt | `packages/core/src/domain/models.ts` |
| Value Objects | `EmotionalState`, `EnergyLevel`, `StressLevel` types + validation functions | `packages/core/src/domain/value-objects.ts` |
| `CheckInModal` | Desktop UI: 5-point mood selector, energy/stress sliders, tags, notes | `apps/desktop/src/CheckInModal.tsx` |
| `checkin` CLI | Interactive prompts + `--emotion --energy --stress --tags --notes` flags | `apps/cli/src/commands/checkin.ts` |

## Depends on / used by

- **Uses**: User profile (for userId), Consent system (`emotional-data`), PostgreSQL, Engram (preferences)
- **Used by**: BurnoutPreventionService (risk assessment), PersonalInsights (trends), StressLogService (correlation), SafetyProtocol (energy ≤ 3 trigger)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0002](../../adr/0002-context-memory-sensitive-data-separation.md), [0003](../../adr/0003-single-local-profile-per-install.md)