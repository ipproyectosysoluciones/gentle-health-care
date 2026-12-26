---
title: Impostor Support — States
owner: feature-team
sources:
  - packages/core/src/services/impostor-exercise-service.ts
verified: 2df65ed
status: draft
---

# Impostor Support States

## Entity: ImpostorExercise

```mermaid
stateDiagram-v2
    [*] --> started: Service.start() creates exercise
    started --> completed: User submits response (Service.complete)
    started --> abandoned: User exits without completing
    completed --> [*]
    abandoned --> [*]
    
    note right of started
        Prompt shown to user.
        completed = false, completed_at = null
    end note
    
    note right of completed
        Response saved.
        completed = true, completed_at = now
    end note
    
    note right of abandoned
        No explicit transition.
        Inferred: created > 24h ago, completed = false
    end note
```

## Transition Table

| From | To | Trigger | Guard | Code |
|---|---|---|---|---|
| `started` | `completed` | `ImpostorExerciseService.complete(id, response)` | Exercise exists + user owns it + not completed | `services/impostor-exercise-service.ts` |
| `started` | `abandoned` | Cleanup job (created > 24h, not completed) | Automated | (planned) |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No explicit abandon** | User cannot explicitly cancel; only complete or let timeout | Medium |
| **No pause/resume** | Exercise must be completed in one session | Low |
| **Completed immutable** | Cannot edit response after submission | Info (by design) |

## Related States

- **EmotionalCompanion**: Suggests exercises based on conversation
- **PersonalInsights**: Exercise completion patterns, type distribution
- **BurnoutPrevention**: Impostor feelings as risk factor