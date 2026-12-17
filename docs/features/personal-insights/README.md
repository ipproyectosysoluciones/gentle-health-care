---
title: Personal Insights (GH-F11)
owner: feature-team
sources:
  - apps/desktop/src/**
  - packages/core/src/services/**
verified: 2df65ed
status: draft
---

# Personal Insights (GH-F11)

Descriptive trends dashboard: emotional evolution, stress evolution, registration frequency, pattern identification. No comparisons, no productivity scores, no clinical interpretation.

## Purpose

- Show user their own data patterns over time
- Support self-awareness without judgment
- Differentiate observations from recommendations
- Respect privacy: local-only, user-controlled

## Main Use Cases

1. **Emotional trend**: Line chart of check-in emotional states over 7/30/90 days
2. **Stress trend**: Line chart of stress levels (check-ins + stress logs)
3. **Energy trend**: Line chart of energy levels
4. **Frequency heatmap**: Calendar view of check-in/stress/break consistency
5. **Trigger analysis**: Top stress triggers (from stress logs)
6. **Break patterns**: Break type distribution, completion rate
7. **Conversation themes**: Top topics from companion chats (if consented)
8. **Burnout risk history**: Risk level over time

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Dashboard["InsightsDashboard.tsx\nTabs: Emotional, Stress, Energy, Patterns"]
        Trend["TrendCard.tsx\nRecharts line/area chart"]
        Stat["StatCard.tsx\nKPI cards: avg, min, max, count"]
        Heatmap["FrequencyHeatmap.tsx\nCalendar heatmap"]
        Indicators["BurnoutIndicator.tsx\nRisk level history"]
    end
    
    subgraph Core["@ghc/core"]
        InsightsSvc["InsightsService\nAggregation + pattern detection"]
        CheckInSvc["CheckInService\nData source"]
        StressSvc["StressLogService\nData source"]
        BreakSvc["BreakSessionService\nData source"]
        ConvSvc["ConversationService\nData source (if consented)"]
        BurnoutSvc["BurnoutPreventionService\nRisk history"]
    end
    
    subgraph Data["Data Layer"]
        PG[(PostgreSQL\nAll L4 data)]
    end
    
    UI -->|Query| InsightsSvc
    InsightsSvc -->|Fetch| CheckInSvc
    InsightsSvc -->|Fetch| StressSvc
    InsightsSvc -->|Fetch| BreakSvc
    InsightsSvc -->|Fetch| ConvSvc
    InsightsSvc -->|Fetch| BurnoutSvc
    CheckInSvc -->|Query| PG
    StressSvc -->|Query| PG
    BreakSvc -->|Query| PG
    ConvSvc -->|Query| PG
    BurnoutSvc -->|Query| PG
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
```

## Dashboard Tabs

| Tab | Visualizations | Data Sources |
|---|---|---|
| **Emotional** | Line chart (state over time), distribution pie, avg per week | Check-ins |
| **Stress** | Line chart (level over time), trigger frequency bar, avg per day | Check-ins + Stress logs |
| **Energy** | Line chart (level over time), low-energy days highlight | Check-ins |
| **Patterns** | Frequency heatmap, break completion rate, conversation themes | All |

## Pattern Detection (Descriptive Only)

| Pattern | Description | Display |
|---|---|---|
| `low_energy_streak` | 3+ consecutive days energy ≤ 3 | "You've had low energy for 3 days" |
| `high_stress_cluster` | 3+ days stress ≥ 7 in 7 days | "High stress on 3 of last 7 days" |
| `consistent_checkins` | ≥ 5 check-ins/week for 4 weeks | "Great consistency! 5+ check-ins/week" |
| `break_compliance` | Completed breaks / scheduled breaks | "80% break completion this month" |
| `trigger_pattern` | Most frequent stress triggers | "Top trigger: 'deadline' (12x)" |

## Safety Rules

| Rule | Enforcement |
|---|---|
| No comparisons | Never show "average user" or benchmarks |
| No productivity scores | No focus time, output, efficiency metrics |
| No clinical interpretation | Patterns labeled as observations, not diagnoses |
| Insufficient data handling | Show "Need more data" instead of empty charts |
| User can disable | Feature flag `personalInsights` in config |

## Depends on / used by

- **Uses**: All emotional data services, Consent (`emotional-data`, `conversation-history`, `rag-personalization`), PostgreSQL
- **Used by**: BurnoutPrevention (risk context), Settings (data overview), Export (insights included)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0002](../../adr/0002-context-memory-sensitive-data-separation.md)