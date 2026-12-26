---
title: Stress Monitor — Flows
owner: feature-team
sources:
  - packages/core/src/services/stress-log-service.ts
  - apps/desktop/src/StressMonitor.tsx
verified: 2df65ed
status: draft
---

# Stress Monitor Flows

## Log Stress Level

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI
    participant Service as StressLogService
    participant Repo as StressLogRepository
    participant DB as PostgreSQL
    
    U->>UI: Opens stress log form
    UI->>U: Shows level slider (1-10), trigger tags, context field
    U->>UI: Submits: level=7, triggers=["deadline"], context="API review"
    UI->>Service: CreateStressLogInput
    Service->>Service: Validate level 1-10
    Service->>Service: Check consent:emotional-data
    alt Consent granted
        Service->>Repo: save(StressLog)
        Repo->>DB: INSERT INTO stress_logs
        DB-->>Repo: OK
        Repo-->>Service: OK
        Service-->>UI: StressLog created
        UI-->>U: Success toast
    else Consent denied
        Service-->>UI: GHC-CORE-003
        UI-->>U: "Enable emotional data consent in Settings"
    end
```

## View Stress Trends

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI
    participant Service as StressLogService
    participant Repo as StressLogRepository
    participant DB as PostgreSQL
    
    U->>UI: Opens Stress Monitor dashboard
    UI->>Service: getByUserIdAndDateRange(userId, 30 days ago, now)
    Service->>Repo: findByUserIdAndDateRange
    Repo->>DB: SELECT * FROM stress_logs WHERE user_id=? AND created_at BETWEEN ? AND ?
    DB-->>Repo: Rows[]
    Repo-->>Service: StressLog[]
    Service-->>UI: StressLog[]
    UI->>UI: Render chart (level over time), trigger frequency
    UI-->>U: Dashboard with trends
```

## Burnout Signal Detection (Cross-Feature)

```mermaid
sequenceDiagram
    autonumber
    participant BP as BurnoutPreventionService
    participant CS as CheckInService
    participant SS as StressLogService
    participant Repo as Repositories
    participant DB as PostgreSQL
    
    BP->>CS: getByUserIdAndDateRange(30 days)
    BP->>SS: getByUserIdAndDateRange(30 days)
    CS->>Repo: findByUserIdAndDateRange
    SS->>Repo: findByUserIdAndDateRange
    Repo->>DB: SELECT * FROM check_ins...
    Repo->>DB: SELECT * FROM stress_logs...
    DB-->>Repo: CheckIn[], StressLog[]
    Repo-->>BP: CheckIn[], StressLog[]
    BP->>BP: Analyze indicators
    Note right of BP: high_stress_sustained = count(stress_logs.level >= 7) >= 3
    alt Risk detected
        BP->>UI: Emit BurnoutRiskAssessed event
        UI-->>U: Show prevention plan offer
    end
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Level not 1-10 | GHC-CORE-001 | "Stress level must be between 1 and 10" |
| Consent denied | GHC-CORE-003 | "Enable emotional data consent in Settings" |
| DB unavailable | GHC-DB-101 | "Cannot save. Database offline." |