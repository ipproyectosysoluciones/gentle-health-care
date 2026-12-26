---
title: Emotional Companion — States
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/CompanionChat.tsx
verified: 2df65ed
status: draft
---

# Emotional Companion States

## Entity: Conversation

```mermaid
stateDiagram-v2
    [*] --> active: Service.start() creates conversation
    active --> ended: User ends / timeout / Service.end()
    active --> escalated: SafetyProtocol Level 1 or 2 triggered
    ended --> [*]
    escalated --> ended: Safety follow-up complete
    escalated --> [*]
    
    note right of active
        Normal conversation flow.
        Messages added via addMessage().
        Safety check on every user message.
    end note
    
    note right of escalated
        Safety event logged.
        Crisis template shown.
        Follow-up scheduled (24h, 7d).
    end note
```

## Entity: SafetyEvent

```mermaid
stateDiagram-v2
    [*] --> detected: SafetyService.assess() returns level ≥ 1
    detected --> responded: Template injected + logged
    responded --> followup_scheduled: 24h + 7d reminders set
    followup_scheduled --> followup_24h: 24h reminder sent
    followup_24h --> followup_7d: 7d reminder sent
    followup_7d --> closed: Both follow-ups complete
    closed --> [*]
```

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| Conversation | `active` | `ended` | `ConversationService.end()` or user closes | Conversation exists | `ConversationService.end` |
| Conversation | `active` | `escalated` | `SafetyService.assess()` returns level 1 or 2 | Level ∈ {1,2} | `SafetyService.assess` |
| Conversation | `escalated` | `ended` | Safety follow-up complete | 24h + 7d done | `FollowUpService.complete` |
| SafetyEvent | `detected` | `responded` | Template selected + log written | Level valid | `SafetyService.respond` |
| SafetyEvent | `responded` | `followup_scheduled` | Follow-up reminders created | Level ∈ {1,2} | `FollowUpService.schedule` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No pause state** | Conversation cannot be paused/resumed | Low |
| **Escalated → ended only via follow-up** | No manual resolution path | Medium |
| **SafetyEvent no cancellation** | Once detected, always follows through | Info (by design) |

## Related States

- **BurnoutPrevention**: Level 3 creates PreventionPlan (see [Burnout Prevention](../burnout-prevention/states.md))
- **PersonalInsights**: Conversation themes, frequency
- **Notifications**: Safety follow-up reminders