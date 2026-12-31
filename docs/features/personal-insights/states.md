---
title: Personal Insights — States
owner: feature-team
sources:
  - packages/core/src/services/**
verified: 2df65ed
status: draft
---

# Personal Insights States

## Entity: InsightSnapshot

Immutable periodic snapshot — no state machine.

```mermaid
stateDiagram-v2
    [*] --> generated: InsightsService.generateSnapshot() completes
    generated --> [*]
    
    note right of generated
        Immutable record for period.
        Generated daily (7d), weekly (30d), monthly (90d).
    end note
```

## Entity: PatternDetection

```mermaid
stateDiagram-v2
    [*] --> detected: InsightsService.detectPatterns() finds pattern
    detected --> acknowledged: User views pattern in dashboard
    detected --> expired: 90 days pass without acknowledgement
    acknowledged --> [*]
    expired --> [*]
    
    note right of detected
        New pattern found.
        Shown in Patterns tab with "New" badge.
    end note
    
    note right of acknowledged
        User clicked "Got it" or viewed details.
        Badge removed.
    end note
```

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| PatternDetection | `detected` | `acknowledged` | User clicks pattern card | Pattern exists | `InsightsService.acknowledge` |
| PatternDetection | `detected` | `expired` | 90 days without ack | Time elapsed | `InsightsService.cleanup` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No pattern dismissal** | User cannot dismiss without acknowledging | Medium |
| **Patterns regenerate daily** | Same pattern may re-detect each day | Low |
| **No pattern severity** | All patterns equal priority | Low |

## Related States

- **Check-in**: Low energy streak pattern from check-in data
- **Stress Monitor**: High stress cluster from stress logs
- **ActiveBreaks**: Break compliance pattern
- **BurnoutPrevention**: Burnout risk history in snapshots
- **SafetyProtocol**: Safety events not shown in insights (separate)