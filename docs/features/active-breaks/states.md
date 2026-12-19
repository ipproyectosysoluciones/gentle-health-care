---
title: Active Breaks — States
owner: feature-team
sources:
  - packages/core/src/services/break-session-service.ts
  - apps/desktop/src/BreaksLibrary.tsx
verified: 2df65ed
status: draft
---

# Active Breaks States

## Entity: BreakSession

```mermaid
stateDiagram-v2
    [*] --> started: Service.start() creates session
    started --> completed: User finishes break (Service.complete)
    started --> abandoned: User skips / timeout (no complete call)
    completed --> [*]
    abandoned --> [*]
    
    note right of started
        Active timer running.
        completed_at = null, completed = false
    end note
    
    note right of completed
        completed_at = now(), completed = true
        Duration recorded
    end note
    
    note right of abandoned
        No explicit transition.
        Inferred: started_at > X min ago, completed = false
        Cleanup job may mark abandoned
    end note
```

## Transition Table

| From | To | Trigger | Guard | Code |
|---|---|---|---|---|
| `started` | `completed` | `BreakSessionService.complete(id)` | Session exists + user owns it + not already completed | `services/break-session-service.ts` |
| `started` | `abandoned` | Cleanup job (started > 2h ago, not completed) | Automated | (planned) |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No explicit abandon action** | User can't explicitly "cancel" a break; only complete or let timeout | Medium |
| **No pause/resume** | Break timer runs continuously | Low |
| **Completed immutable** | Cannot un-complete a session | Info (by design) |

## Related States

- **BurnoutPreventionService**: Tracks break compliance (completed vs scheduled)
- **PersonalInsights**: Break frequency, type distribution, completion rate
- **Notifications**: Scheduled reminders trigger `started` state