---
title: Stress Monitor (GH-F03)
owner: feature-team
sources:
  - apps/desktop/src/StressMonitor.tsx
  - packages/core/src/services/stress-log-service.ts
verified: 2df65ed
status: draft
---

# Stress Monitor (GH-F03)

Voluntary stress level logging with triggers and temporal trend visualization. Complements check-ins with focused stress tracking.

## Purpose

- Allow users to log perceived stress level (1-10) throughout the day
- Capture situational triggers for pattern recognition
- Show temporal evolution without clinical interpretation
- Feed burnout risk assessment (sustained high stress indicator)

## Main Use Cases

1. **Quick stress log**: User logs stress level + optional trigger ("deadline", "meeting", "bug")
2. **Trigger analysis**: User reviews which situations correlate with high stress
3. **Trend view**: User sees stress evolution over days/weeks
4. **Burnout signal**: System detects 3+ days with stress ≥ 7 and flags risk

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Desktop["StressMonitor.tsx\nDashboard widget + log form"]
        CLI["stress.ts\nCLI: --log --level --trigger --context"]
    end
    
    subgraph Core["@ghc/core"]
        Service["StressLogService\nValidation + orchestration"]
        Repo["StressLogRepository\nInterface"]
        Model["StressLog model\nStressLevel, triggers[], context"]
        VO["Value Objects\nStressLevel validation"]
    end
    
    subgraph Adapters["Repository Adapters"]
        PG["PostgreSQL adapter\n(planned)"]
        Mem["In-memory adapter\n(dev/test)"]
    end
    
    UI -->|CreateStressLogInput| Service
    Service -->|StressLog| Repo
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
| `StressLogService` | Input validation, consent check, orchestration | `packages/core/src/services/stress-log-service.ts` |
| `StressLogRepository` | Interface: save, findById, findByUserIdAndDateRange, findLatestByUserId | `packages/core/src/repositories/stress-log-repository.ts` |
| `StressLog` model | Domain entity: id, userId, level, triggers, context, createdAt | `packages/core/src/domain/models.ts` |
| Value Objects | `StressLevel` type (1-10) + validation | `packages/core/src/domain/value-objects.ts` |
| `StressMonitor` | Desktop UI: trend chart, log form, trigger tags | `apps/desktop/src/StressMonitor.tsx` |
| `stress` CLI | `--log --level 7 --trigger "deadline" --context "code review"` | `apps/cli/src/commands/stress.ts` |

## Depends on / used by

- **Uses**: User profile, Consent (`emotional-data`), PostgreSQL
- **Used by**: BurnoutPreventionService (high_stress_sustained indicator), PersonalInsights (stress trends), CheckInService (correlation)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0002](../../adr/0002-context-memory-sensitive-data-separation.md)