---
title: Check-in — States
owner: feature-team
sources:
  - packages/core/src/services/check-in-service.ts
  - apps/desktop/src/CheckInModal.tsx
verified: 2df65ed
status: draft
---

# Check-in States

Check-ins are **immutable after creation** (append-only by design). Updates create a new `updated_at` but no state machine. Deletion is a terminal action.

## Entity: CheckIn

```mermaid
stateDiagram-v2
    [*] --> creating: User submits form
    creating --> persisted: Service validates + Repository.save()
    persisted --> updated: User edits (optional)
    updated --> persisted: Repository.update()
    persisted --> deleted: User deletes
    updated --> deleted: User deletes
    deleted --> [*]
    
    note right of creating
        Validation:
        - emotional_state ∈ {very_low,low,neutral,good,very_good}
        - energy_level ∈ [1,10]
        - stress_level ∈ [1,10]
        - consent:emotional-data granted
    end note
    
    note right of persisted
        Immutable core fields:
        id, user_id, created_at
        Only tags, notes, energy, stress, emotional_state updatable
    end note
```

## Transition Table

| From | To | Trigger | Guard | Code |
|---|---|---|---|---|
| `creating` | `persisted` | `CheckInService.create()` succeeds | All validations pass + consent granted | `services/check-in-service.ts:28-70` |
| `persisted` | `updated` | `CheckInService.update()` called | Record exists + user owns it | `services/check-in-service.ts:95-120` |
| `persisted` | `deleted` | `CheckInService.delete()` called | Record exists + user owns it | `services/check-in-service.ts:122-125` |
| `updated` | `deleted` | `CheckInService.delete()` called | Record exists + user owns it | `services/check-in-service.ts:122-125` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No state field** | CheckIn model has no explicit `status` field; state inferred from existence | Info |
| **No soft delete** | Deletion is hard (repository.delete); no `deleted_at` for recovery | Medium |
| **No versioning** | Updates overwrite; no history of changes | Low |
| **Consent checked at create only** | If consent revoked after create, existing records remain readable | Medium |

## Related States (Cross-Feature)

- **BurnoutRiskAssessment**: Derived from check-in history (see [Burnout Prevention](../burnout-prevention/states.md))
- **SafetyProtocol**: Energy ≤ 3 for 3+ days triggers Level 3 (see [Safety Protocol](../safety-protocol/states.md))
- **PersonalInsights**: Aggregates check-in states for trends (see [Personal Insights](../personal-insights/states.md))