---
title: Burnout Prevention — States
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/BurnoutPrevention.tsx
verified: 2df65ed
status: draft
---

# Burnout Prevention States

## Entity: BurnoutRiskAssessment

No lifecycle — immutable snapshot at assessment time.

```mermaid
stateDiagram-v2
    [*] --> assessed: Service.assessBurnoutRisk() completes
    assessed --> [*]
    
    note right of assessed
        Immutable record.
        risk_level ∈ {low, moderate, high, critical}
        indicators = 5 booleans
        recommended_actions = string[]
    end note
```

## Entity: PreventionPlan (14-Day)

```mermaid
stateDiagram-v2
    [*] --> active: SafetyProtocol Level 3 triggers plan creation
    active --> active: User completes daily activities (day 1-14)
    active --> completed: Day 14 reached + WHO-5 ≥ 14
    active --> escalated: Day 7 WHO-5 ≤ 13 OR Day 14 no improvement
    active --> abandoned: User explicitly quits
    completed --> [*]
    escalated --> [*]
    abandoned --> [*]
    
    note right of active
        current_day increments daily.
        Day 1: Deep check-in + psychoeducation
        Days 2-6: Breaks + boundaries + values + self-compassion
        Day 7: WHO-5 checkpoint
        Days 8-14: Continue or escalate
    end note
```

## Transition Table

| From | To | Trigger | Guard | Code |
|---|---|---|---|---|
| `active` | `completed` | Day 14 + WHO-5 ≥ 14 | `current_day = 14` AND `who5_score >= 14` | Daily cron |
| `active` | `escalated` | Day 7 WHO-5 ≤ 13 OR Day 14 WHO-5 < 14 | `current_day IN (7,14)` AND `who5_score <= 13` | Daily cron |
| `active` | `abandoned` | User clicks "Stop plan" | User confirmation | UI action |

## Entity: WHO5Score

Immutable snapshot — no state machine.

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No pause/resume** | Plan runs continuously once started | Medium |
| **Escalation = professional referral** | No intermediate state between active and escalated | Info |
| **WHO-5 only at day 7/14** | No mid-week check-ins | Low |

## Related States

- **SafetyProtocol**: Level 3 (energy ≤ 3 × 3 days) → creates PreventionPlan
- **PersonalInsights**: Shows risk level history, plan progress
- **Notifications**: Daily plan reminders, day 7/14 checkpoints