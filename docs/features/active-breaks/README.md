---
title: Active Breaks (GH-F04)
owner: feature-team
sources:
  - apps/desktop/src/BreaksLibrary.tsx
  - packages/core/src/services/break-session-service.ts
verified: 2df65ed
status: draft
---

# Active Breaks (GH-F04)

Configurable break reminders and guided exercise library. Promotes micro, short, and long breaks during work hours.

## Purpose

- Remind users to take regular breaks (default: every 90 minutes)
- Provide guided exercises: breathing, stretching, movement, hydration
- Respect work hours and quiet hours configuration
- Allow snooze/skip without guilt-inducing language

## Main Use Cases

1. **Scheduled reminder**: Notification at configured interval during work hours
2. **Break library**: Browse and start guided breaks (micro/short/long/custom)
3. **Manual break**: User initiates break anytime
4. **History**: View completed breaks and patterns

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Library["BreaksLibrary.tsx\nCategories + cards"]
        Card["BreakCard.tsx\nTimer + instructions"]
        CLI["break.ts\nCLI: --type micro --duration 5"]
        Scheduler["BreakScheduler\nBackground notifications"]
    end
    
    subgraph Core["@ghc/core"]
        Service["BreakSessionService\nSession lifecycle"]
        Repo["BreakSessionRepository\nInterface"]
        Model["BreakSession model\nBreakType, duration, timestamps"]
        VO["Value Objects\nBreakType validation"]
    end
    
    subgraph Adapters["Repository Adapters"]
        PG["PostgreSQL adapter\n(planned)"]
        Mem["In-memory adapter\n(dev/test)"]
    end
    
    UI -->|StartBreakInput| Service
    Service -->|BreakSession| Repo
    Repo -->|impl| PG
    Repo -.->|dev| Mem
    Scheduler -.->|Triggers| Service
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style Adapters fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `BreakSessionService` | Start/complete sessions, validation, duration tracking | `packages/core/src/services/break-session-service.ts` |
| `BreakSessionRepository` | Interface: save, findById, findByUserIdAndDateRange, update | `packages/core/src/repositories/break-session-repository.ts` |
| `BreakSession` model | Entity: id, userId, breakType, durationMinutes, startedAt, completedAt, completed | `packages/core/src/domain/models.ts` |
| Value Objects | `BreakType` (micro/short/long/custom) + validation | `packages/core/src/domain/value-objects.ts` |
| `BreaksLibrary` | Desktop UI: categorized cards, search, start button | `apps/desktop/src/BreaksLibrary.tsx` |
| `BreakCard` | Timer, instructions, complete/skip buttons | `apps/desktop/src/BreakCard.tsx` |
| `break` CLI | `--type micro|short|long|custom --duration N` | `apps/cli/src/commands/break.ts` |
| `BreakScheduler` | Background: fires notifications per config | `apps/desktop/src/` (planned) |

## Depends on / used by

- **Uses**: User preferences (work hours, break interval, notifications), Consent (`wellness-activity`), PostgreSQL, OS notifications
- **Used by**: BurnoutPreventionService (break compliance), PersonalInsights (break patterns), HealthyWork (habit building)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0003](../../adr/0003-single-local-profile-per-install.md)