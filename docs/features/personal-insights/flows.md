---
title: Personal Insights — Flows
owner: feature-team
sources:
  - packages/core/src/services/**
verified: 2df65ed
status: draft
---

# Personal Insights Flows

## Generate Daily Snapshot (7-day period)

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Daily Cron (03:00)
    participant Insights as InsightsService
    participant CheckIn as CheckInService
    participant Stress as StressLogService
    participant Break as BreakSessionService
    participant Conv as ConversationService
    participant Burnout as BurnoutPreventionService
    participant DB as PostgreSQL
    
    Cron->>Insights: generateSnapshot(userId, "7d")
    Insights->>CheckIn: getByUserIdAndDateRange(7 days)
    Insights->>Stress: getByUserIdAndDateRange(7 days)
    Insights->>Break: getByUserIdAndDateRange(7 days)
    Insights->>Conv: getConversationThemes(7 days) [if consented]
    Insights->>Burnout: getRiskHistory(7 days)
    
    par Parallel fetch
        CheckIn->>DB: SELECT * FROM check_ins WHERE user_id=? AND created_at > now()-7d
        Stress->>DB: SELECT * FROM stress_logs WHERE user_id=? AND created_at > now()-7d
        Break->>DB: SELECT * FROM break_sessions WHERE user_id=? AND created_at > now()-7d
        Conv->>DB: SELECT * FROM messages WHERE user_id=? AND created_at > now()-7d
        Burnout->>DB: SELECT * FROM burnout_assessments WHERE user_id=? AND assessed_at > now()-7d
    end
    
    DB-->>CheckIn: CheckIn[]
    DB-->>Stress: StressLog[]
    DB-->>Break: BreakSession[]
    DB-->>Conv: Messages[]
    DB-->>Burnout: BurnoutRiskAssessment[]
    
    CheckIn-->>Insights: CheckIn[]
    Stress-->>Insights: StressLog[]
    Break-->>Insights: BreakSession[]
    Conv-->>Insights: Themes[]
    Burnout-->>Insights: RiskHistory[]
    
    Insights->>Insights: Aggregate emotional_trend (state per day)
    Insights->>Insights: Aggregate stress_trend (avg/max per day)
    Insights->>Insights: Aggregate energy_trend (avg/min per day)
    Insights->>Insights: Aggregate break_patterns (by type, completion)
    Insights->>Insights: Aggregate conversation_themes (topic modeling)
    Insights->>Insights: Aggregate burnout_risk_history (level per assessment)
    Insights->>Insights: Detect patterns (low_energy_streak, high_stress_cluster, etc.)
    
    Insights->>DB: INSERT INTO insight_snapshots (period='7d', ...)
    Insights->>DB: INSERT INTO pattern_detections (for each new pattern)
    Insights-->>Cron: Snapshot generated
```

## View Insights Dashboard

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as InsightsDashboard
    participant Insights as InsightsService
    participant DB as PostgreSQL
    
    U->>UI: Opens Insights tab
    UI->>Insights: getLatestSnapshot(userId, "30d")
    Insights->>DB: SELECT * FROM insight_snapshots WHERE user_id=? AND period='30d' ORDER BY generated_at DESC LIMIT 1
    DB-->>Insights: InsightSnapshot
    Insights-->>UI: Snapshot data
    UI->>UI: Render tabs
    
    alt Emotional tab
        UI->>UI: Line chart (emotional_trend), distribution pie
    alt Stress tab
        UI->>UI: Line chart (stress_trend), trigger frequency
    alt Energy tab
        UI->>UI: Line chart (energy_trend), low-energy highlight
    alt Patterns tab
        UI->>Insights: getUnacknowledgedPatterns(userId)
        Insights->>DB: SELECT * FROM pattern_detections WHERE user_id=? AND acknowledged=false
        DB-->>Insights: PatternDetection[]
        Insights-->>UI: Patterns
        UI->>UI: Render pattern cards with "New" badge
    end
    
    UI-->>U: Dashboard rendered
```

## Acknowledge Pattern

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as PatternCard
    participant Insights as InsightsService
    participant DB as PostgreSQL
    
    U->>UI: Sees "New: Low energy streak (3 days)"
    U->>UI: Clicks pattern card
    UI->>UI: Opens pattern detail modal
    U->>UI: Clicks "Got it"
    UI->>Insights: acknowledgePattern(patternId)
    Insights->>DB: UPDATE pattern_detections SET acknowledged=true WHERE id=?
    DB-->>Insights: OK
    Insights-->>UI: Success
    UI-->>U: Badge removed, pattern moved to "Acknowledged" section
```

## Insufficient Data Handling

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as InsightsDashboard
    participant Insights as InsightsService
    participant DB as PostgreSQL
    
    U->>UI: Opens Insights (new user, < 3 check-ins)
    UI->>Insights: getLatestSnapshot(userId, "7d")
    Insights->>DB: SELECT * FROM insight_snapshots WHERE user_id=? AND period='7d'
    DB-->>Insights: NULL (no snapshot yet)
    Insights->>CheckIn: getByUserIdAndDateRange(7 days)
    CheckIn->>DB: SELECT * FROM check_ins WHERE user_id=? AND created_at > now()-7d
    DB-->>CheckIn: CheckIn[] (length < 3)
    CheckIn-->>Insights: CheckIn[]
    Insights-->>UI: {hasData: false, checkInCount: 2}
    UI-->>U: Shows "Need more data" state with tips:
             "Add a few check-ins to see your trends"
             "Try: ghc checkin --interactive"
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| No snapshots yet | GHC-CORE-007 | "Need more check-ins to generate insights" |
| Consent denied for conversations | (Silent) | Conversation themes tab hidden |
| DB unavailable | GHC-DB-101 | "Cannot load insights. Database offline." |
| Snapshot generation failed | GHC-CORE-006 | (Logged, retry next cron) |