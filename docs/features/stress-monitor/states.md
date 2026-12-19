---
title: Stress Monitor — States
owner: feature-team
sources:
  - packages/core/src/services/stress-log-service.ts
  - apps/desktop/src/StressMonitor.tsx
verified: 2df65ed
status: draft
---

# Stress Monitor States

Stress logs are **immutable after creation** (append-only). No updates, only create and delete.

## Entity: StressLog

```mermaid
stateDiagram-v2
    [*] --> creating: User submits log
    creating --> persisted: Service validates + Repository.save()
    persisted --> deleted: User deletes
    deleted --> [*]
    
    note right of creating
        Validation:
        - level ∈ [1,10]
        - consent:emotional-data granted
    end note
```

## Transition Table

| From | To | Trigger | Guard | Code |
|---|---|---|---|---|
| `creating` | `persisted` | `StressLogService.create()` succeeds | Level 1-10 + consent granted | `services/stress-log-service.ts` |
| `persisted` | `deleted` | `StressLogService.delete()` called | Record exists + user owns it | `services/stress-log-service.ts` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No update operation** | Stress logs cannot be edited after creation | Info (by design) |
| **No state field** | Inferred from existence | Info |
| **Consent checked at create only** | Revoked consent doesn't hide existing logs | Medium |

## Related States

- **BurnoutRiskAssessment**: `high_stress_sustained` = 3+ logs with level ≥ 7 in 30 days
- **PersonalInsights**: Aggregates for trend charts
- **SafetyProtocol**: Not directly triggered (check-in energy ≤ 3 is trigger)