---
title: Burnout Prevention — Flows
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/BurnoutPrevention.tsx
verified: 2df65ed
status: draft
---

# Burnout Prevention Flows

## Assess Burnout Risk

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as BurnoutPrevention
    participant Service as BurnoutPreventionService
    participant CS as CheckInService
    participant SS as StressLogService
    participant DB as PostgreSQL
    
    U->>UI: Clicks "Assess my risk"
    UI->>Service: assessBurnoutRisk(userId)
    par Parallel data fetch
        Service->>CS: getByUserIdAndDateRange(30 days)
        Service->>SS: getByUserIdAndDateRange(30 days)
    end
    CS->>DB: SELECT * FROM check_ins WHERE user_id=? AND created_at > ?
    SS->>DB: SELECT * FROM stress_logs WHERE user_id=? AND created_at > ?
    DB-->>CS: CheckIn[]
    DB-->>SS: StressLog[]
    CS-->>Service: CheckIn[]
    SS-->>Service: StressLog[]
    Service->>Service: Analyze 5 indicators
    Note right of Service: low_energy, high_stress, very_low_emotion, low_emotion, high_stress_sustained
    Service->>Service: Calculate weighted score (0-100)
    Service->>Service: Determine risk_level
    Service->>Service: Generate recommended_actions per indicator
    Service-->>UI: BurnoutRiskAssessment
    UI->>UI: Render gauge + indicators + actions
    UI-->>U: Shows risk level + personalized actions
```

## 14-Day Prevention Plan (Triggered by SafetyProtocol Level 3)

```mermaid
sequenceDiagram
    autonumber
    participant SP as SafetyProtocol
    participant Service as BurnoutPreventionService
    participant DB as PostgreSQL
    participant UI as BurnoutAction
    participant U as User
    participant Notif as Notifications
    
    SP->>SP: Detect energy ≤ 3 for 3+ days
    SP->>Service: createPreventionPlan(userId)
    Service->>DB: INSERT INTO prevention_plans (status='active', current_day=1)
    DB-->>Service: PreventionPlan
    Service-->>SP: Plan created
    SP->>Notif: Schedule daily reminders (days 1-14)
    SP->>UI: Show plan banner
    UI-->>U: "14-day prevention plan started"
    
    loop Days 1-6
        Notif->>U: Daily reminder "Day N: Today's focus"
        U->>UI: Opens plan → Completes activities
        UI->>DB: UPDATE day_progress
    end
    
    Notif->>U: "Day 7: WHO-5 checkpoint"
    U->>UI: Completes WHO-5 questionnaire
    UI->>DB: INSERT INTO who5_scores
    alt WHO-5 ≥ 14
        UI->>DB: UPDATE prevention_plans SET current_day=8
        Note right of UI: Continue days 8-14
    else WHO-5 ≤ 13
        UI->>DB: UPDATE prevention_plans SET status='escalated'
        UI->>U: Show professional referral resources
        UI->>Notif: Schedule 24h + 7d follow-up
    end
    
    loop Days 8-14 (if continued)
        Notif->>U: Daily reminder
        U->>UI: Completes activities
    end
    
    Notif->>U: "Day 14: Final evaluation"
    U->>UI: Completes WHO-5
    UI->>DB: INSERT INTO who5_scores
    alt WHO-5 ≥ 14 AND improvement ≥ +3
        UI->>DB: UPDATE prevention_plans SET status='completed', completed_at=now
        UI-->>U: "Plan completed! Habits maintained."
    else WHO-5 ≤ 13 OR no improvement
        UI->>DB: UPDATE prevention_plans SET status='escalated'
        UI-->>U: Professional referral + safety follow-up
    end
```

## Manual Assessment (CLI)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant CLI as ghc burnout --assess
    participant Service as BurnoutPreventionService
    participant DB as PostgreSQL
    
    U->>CLI: ghc burnout --assess
    CLI->>Service: assessBurnoutRisk(userId)
    Service->>DB: Fetch check-ins + stress logs (30 days)
    DB-->>Service: Data
    Service->>Service: Calculate risk + actions
    Service-->>CLI: BurnoutRiskAssessment
    CLI-->>U: Prints risk level, indicators, actions
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Insufficient data (< 3 check-ins) | GHC-CORE-007 | "Need more check-ins for assessment. Add a few more first." |
| Consent denied | GHC-CORE-003 | "Enable emotional data consent in Settings" |
| DB unavailable | GHC-DB-101 | "Cannot assess. Database offline." |
| Plan already active | GHC-CORE-005 | "A prevention plan is already in progress" |