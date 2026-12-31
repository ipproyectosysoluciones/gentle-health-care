---
title: Safety Protocol — States
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/BurnoutSafety.tsx.bak
verified: 2df65ed
status: draft
---

# Safety Protocol States

## Entity: SafetyEvent

```mermaid
stateDiagram-v2
    [*] --> detected: SafetyService.assess() returns level ≥ 1
    detected --> responded: Template injected + event logged
    responded --> followup_scheduled: 24h + 7d reminders created (Level 1,2)
    responded --> plan_created: PreventionPlan created (Level 3)
    responded --> followup_tagged: 24h follow-up tagged (Level 4)
    followup_scheduled --> followup_24h_sent: 24h notification sent
    followup_24h_sent --> followup_7d_sent: 7d notification sent
    followup_7d_sent --> closed: Both follow-ups complete
    plan_created --> plan_active: User starts plan
    plan_active --> plan_completed: Day 14 + WHO-5 ≥ 14
    plan_active --> plan_escalated: Day 7 WHO-5 ≤ 13 OR Day 14 no improvement
    followup_tagged --> followup_24h_sent: 24h proactive check-in sent
    followup_24h_sent --> closed: Follow-up complete
    closed --> [*]
```

## Entity: FollowUp

```mermaid
stateDiagram-v2
    [*] --> pending: Scheduled by FollowUpService
    pending --> sent: Notification delivered
    sent --> completed: User responds / opens app
    sent --> failed: Delivery failed (retry 3x)
    completed --> [*]
    failed --> [*]
```

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| SafetyEvent | `detected` | `responded` | Template selected + log written | Level valid | `SafetyService.respond` |
| SafetyEvent | `responded` | `followup_scheduled` | Level ∈ {1,2} | Level 1 or 2 | `FollowUpService.schedule` |
| SafetyEvent | `responded` | `plan_created` | Level = 3 | Level 3 | `BurnoutPreventionService.createPlan` |
| SafetyEvent | `responded` | `followup_tagged` | Level = 4 | Level 4 | `FollowUpService.tag` |
| FollowUp | `pending` | `sent` | Notification delivered | OS accepted | `NotificationService.send` |
| FollowUp | `sent` | `completed` | User responds | User action | `FollowUpService.complete` |
| FollowUp | `sent` | `failed` | 3 retries exhausted | OS rejected | `NotificationService.send` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No manual override** | Safety events cannot be cancelled once detected | Info (by design) |
| **Level 3 creates separate plan** | PreventionPlan has own state machine | Info |
| **Follow-up failure handling** | 3 retries then mark failed; no escalation | Medium |

## Related States

- **BurnoutPrevention**: Level 3 → PreventionPlan (see [Burnout Prevention](../burnout-prevention/states.md))
- **Conversation**: Level 1/2 → Conversation escalated (see [Emotional Companion](../emotional-companion/states.md))
- **Notifications**: Follow-up reminders