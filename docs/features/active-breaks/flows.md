---
title: Active Breaks — Flows
owner: feature-team
sources:
  - packages/core/src/services/break-session-service.ts
  - apps/desktop/src/BreaksLibrary.tsx
verified: 2df65ed
status: draft
---

# Active Breaks Flows

## Start Guided Break

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as BreaksLibrary
    participant Service as BreakSessionService
    participant Repo as BreakSessionRepository
    participant DB as PostgreSQL
    participant Timer as BreakCard (Timer)
    
    U->>UI: Browse categories (Micro/Short/Long/Custom)
    U->>UI: Clicks "Start" on "5-min Breathing"
    UI->>Service: startBreak({type: "micro", duration: 5})
    Service->>Service: Validate type + duration
    Service->>Service: Check consent:wellness-activity
    alt Consent granted
        Service->>Repo: save(BreakSession{startedAt: now, completed: false})
        Repo->>DB: INSERT INTO break_sessions
        DB-->>Repo: OK
        Repo-->>Service: BreakSession
        Service-->>UI: BreakSession
        UI->>Timer: Opens BreakCard with session
        Timer->>U: Shows countdown + instructions
    else Consent denied
        Service-->>UI: GHC-CORE-003
        UI-->>U: "Enable wellness activity consent in Settings"
    end
```

## Complete Break

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant Timer as BreakCard
    participant Service as BreakSessionService
    participant Repo as BreakSessionRepository
    participant DB as PostgreSQL
    
    Timer->>U: Countdown reaches 0 / User clicks "Complete"
    U->>Timer: Confirms completion
    Timer->>Service: completeBreak(sessionId)
    Service->>Repo: update(BreakSession{completedAt: now, completed: true})
    Repo->>DB: UPDATE break_sessions SET completed_at=now, completed=true WHERE id=?
    DB-->>Repo: OK
    Repo-->>Service: Updated BreakSession
    Service-->>Timer: Success
    Timer-->>U: "Break completed! 🎉" + confetti
```

## Scheduled Reminder (Background)

```mermaid
sequenceDiagram
    autonumber
    participant Scheduler as BreakScheduler
    participant OS as OS Notifications
    participant U as User
    participant UI as App
    
    loop Every breakIntervalMinutes during workHours
        Scheduler->>Scheduler: Check: now in workHours? notificationsEnabled? not in quietHours?
        alt Conditions met
            Scheduler->>OS: Show notification "Time for a break! 🌿"
            OS-->>U: Notification appears
            U->>OS: Clicks "Take break" / Dismisses / Snoozes
            alt "Take break"
                U->>UI: Opens app → BreaksLibrary
                UI->>U: Shows recommended break type
            alt Snooze
                Scheduler->>Scheduler: Reschedule in 10 min
            end
        end
    end
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Invalid break type | GHC-CORE-001 | "Invalid break type. Choose: micro, short, long, custom" |
| Duration out of range | GHC-CORE-001 | "Duration must be 1-120 minutes" |
| Consent denied | GHC-CORE-003 | "Enable wellness activity consent in Settings" |
| Session already completed | GHC-CORE-005 | "This break was already completed" |
| DB unavailable | GHC-DB-101 | "Cannot save break. Database offline." |