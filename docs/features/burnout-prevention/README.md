---
title: Burnout Prevention (GH-F09)
owner: feature-team
sources:
  - apps/desktop/src/BurnoutPrevention.tsx
  - packages/core/src/services/burnout-prevention-service.ts
verified: 2df65ed
status: draft
---

# Burnout Prevention (GH-F09)

Education, risk assessment, and 14-day prevention plan based on WHO burnout definition and Paper Fundacional 5-phase model. Never diagnoses — only identifies risk signals and offers psychoeducational guidance.

## Purpose

- Explain WHO burnout definition (exhaustion, distance, reduced efficacy)
- Present 5-phase orientative model (Paper Fundacional)
- Assess risk from check-in/stress data (weighted indicators)
- Offer 14-day prevention plan when risk elevated
- Escalate to professional referral when criteria met

## Main Use Cases

1. **Risk assessment**: User runs burnout assessment → gets risk level + indicators + actions
2. **Education**: User reads about burnout phases, dimensions, prevention
3. **14-day plan**: Triggered by energy ≤ 3 × 3 days + WHO-5 ≤ 13 + workload ≥ 8
4. **Weekly checkpoint**: WHO-5 reassessment on day 7 → continue or escalate
5. **CLI assessment**: `ghc burnout --assess` for terminal users

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Dashboard["BurnoutPrevention.tsx\nRisk gauge + indicators + actions"]
        Gauge["BurnoutRiskGauge.tsx\nVisual risk meter"]
        Indicator["BurnoutIndicator.tsx\nIndicator chips"]
        Action["BurnoutAction.tsx\nPlan steps + professional referral"]
        CLI["burnout.ts\nCLI: --assess"]
    end
    
    subgraph Core["@ghc/core"]
        Service["BurnoutPreventionService\nRisk algorithm + plan"]
        CheckIn["CheckInService\nData source"]
        Stress["StressLogService\nData source"]
        Model["BurnoutRiskAssessment\nRiskLevel, indicators, actions"]
    end
    
    subgraph Data["Data Layer"]
        PG["PostgreSQL\ncheck_ins, stress_logs"]
        Consent["Consent:emotional-data"]
    end
    
    UI -->|Assess request| Service
    Service -->|Get data| CheckIn
    Service -->|Get data| Stress
    CheckIn -->|Query| PG
    Stress -->|Query| PG
    Service -->|Returns| Model
    Service -.->|Checks| Consent
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style Data fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `BurnoutPreventionService` | Risk algorithm (5 indicators, weighted), 14-day plan, recommended actions | `packages/core/src/services/burnout-prevention-service.ts` |
| `BurnoutRiskAssessment` | Model: riskLevel, indicators{}, recommendedActions[] | `packages/core/src/domain/models.ts` |
| `BurnoutPrevention` | Desktop: gauge, indicators, plan steps, referral button | `apps/desktop/src/BurnoutPrevention.tsx` |
| `BurnoutRiskGauge` | Visual meter: low→moderate→high→critical | `apps/desktop/src/BurnoutRiskGauge.tsx` |
| `BurnoutIndicator` | Chips for each active indicator | `apps/desktop/src/BurnoutIndicator.tsx` |
| `BurnoutAction` | Plan steps, day tracker, professional finder | `apps/desktop/src/BurnoutAction.tsx` |
| `burnout` CLI | `--assess` outputs risk + actions | `apps/cli/src/commands/burnout.ts` |

## Risk Algorithm (Weighted Indicators)

| Indicator | Weight | Trigger | Source |
|---|---|---|---|
| `low_energy` | 25% | Any check-in energy ≤ 3 | Check-ins (30 days) |
| `high_stress` | 25% | Any check-in stress ≥ 7 | Check-ins (30 days) |
| `very_low_emotion` | 20% | Any check-in emotionalState = very_low | Check-ins (30 days) |
| `low_emotion` | 15% | Any check-in emotionalState = low | Check-ins (30 days) |
| `high_stress_sustained` | 20% | ≥ 3 stress logs with level ≥ 7 | Stress logs (30 days) |

**Risk Levels**: low (0-29) → moderate (30-49) → high (50-69) → critical (≥70)

## Depends on / used by

- **Uses**: Check-in history, Stress log history, Consent (`emotional-data`), WHO-5 questionnaire (planned), Professional directory (planned)
- **Used by**: SafetyProtocol (Level 3 trigger), PersonalInsights (risk trend), Notifications (plan reminders)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0004](../../adr/0004-assistant-no-diagnosis-no-prescription.md)