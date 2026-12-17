---
title: Notifications — Flows
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Notifications Flows

## Scheduled Break Reminder

```mermaid
sequenceDiagram
    autonumber
    participant Scheduler as NotificationScheduler
    participant Prefs as NotificationPrefs
    participant OS as OS Notifications
    participant U as User
    participant App as App
    
    loop Every breakIntervalMinutes during workHours
        Scheduler->>Prefs: Get break_reminder pref
        Prefs-->>Scheduler: {enabled: true, schedule}
        Scheduler->>Scheduler: Check: now in workHours? not in quietHours? notificationsEnabled?
        alt All conditions met
            Scheduler->>OS: Show notification (title: "Time for a break", body: "Time for a break! 🌿")
            OS-->>U: Toast / banner appears
            U->>OS: Clicks "Take break" / Dismisses / Snoozes
            alt Clicks "Take break"
                U->>App: Opens → BreaksLibrary
                App-->>U: Shows recommended break
            alt Snoozes
                Scheduler->>Scheduler: Reschedule in 10 min
            end
        end
    end
```

## Check-in Prompt

```mermaid
sequenceDiagram
    autonumber
    participant Scheduler as NotificationScheduler
    participant Prefs as NotificationPrefs
    participant OS as OS Notifications
    participant U as User
    participant App as App
    
    loop At configured times (default: 10:00, 14:00, 18:00)
        Scheduler->>Prefs: Get checkin_prompt pref
        Prefs-->>Scheduler: {enabled: true}
        Scheduler->>Scheduler: Check: notificationsEnabled? not in quietHours?
        alt Conditions met
            Scheduler->>OS: Show notification (title: "Check-in", body: "How are you feeling today?")
            OS-->>U: Notification appears
            U->>OS: Clicks / Dismisses
            alt Clicks
                U->>App: Opens → CheckInModal
                App-->>U: Ready for check-in
            end
        end
    end
```

## Safety Follow-Up (24h / 7d after Level 1-2)

```mermaid
sequenceDiagram
    autonumber
    participant FollowUp as FollowUpService
    participant Notif as NotificationService
    participant OS as OS Notifications
    participant U as User
    participant App as App
    
    loop For each pending follow-up (24h, 7d)
        FollowUp->>FollowUp: Check: now >= scheduled_at?
        FollowUp->>Notif: sendSafetyFollowUp(userId, followUpId)
        Notif->>OS: Show notification (title: "Checking in", body: "Checking in on you...")
        OS-->>U: Notification appears
        U->>OS: Clicks / Dismisses
        alt Clicks
            U->>App: Opens → CompanionChat / Safety view
            App->>FollowUp: completeFollowUp(followUpId)
            FollowUp->>DB: UPDATE follow_ups SET completed_at=now, status='completed'
        else Dismisses
            FollowUp->>DB: UPDATE follow_ups SET status='pending' (reschedule +2h, max 3 retries)
        end
    end
```

## Burnout Prevention Plan Checkpoint (Day 7 / Day 14)

```mermaid
sequenceDiagram
    autonumber
    participant Scheduler as NotificationScheduler
    participant Plan as PreventionPlan
    participant Notif as NotificationService
    participant OS as OS Notifications
    participant U as User
    participant App as App
    
    Plan->>Scheduler: Schedule Day 7 + Day 14 notifications
    Scheduler->>Notif: sendPlanCheckpoint(userId, day=7)
    Notif->>OS: Show notification (title: "Plan checkpoint", body: "Day 7: WHO-5 checkpoint")
    OS-->>U: Notification appears
    U->>OS: Clicks
    U->>App: Opens → BurnoutAction
    App-->>U: WHO-5 questionnaire
    
    U->>App: Completes WHO-5
    App->>DB: INSERT who5_score
    alt WHO-5 ≥ 14
        App->>Plan: continuePlan()
        Scheduler->>Notif: (Day 14 scheduled separately)
    else WHO-5 ≤ 13
        App->>Plan: escalatePlan()
        App->>Safety: createSafetyEvent(level=2)
        Safety->>Notif: Schedule 24h + 7d safety follow-up
    end
```

## Model Ready / Update Available

```mermaid
sequenceDiagram
    autonumber
    participant Ollama as Ollama Service
    participant Notif as NotificationService
    participant OS as OS Notifications
    participant U as User
    
    par Model pull complete
        Ollama->>Notif: modelReady(modelName)
        Notif->>OS: Show notification (title: "Model ready", body: "Model ready: Llama 3.2")
    and Update check
        App->>GitHub: Check for updates
        GitHub-->>App: v0.2.1 available
        App->>Notif: updateAvailable(version)
        Notif->>OS: Show notification (title: "Update available", body: "Update v0.2.1 available")
    end
    OS-->>U: Notifications appear
    U->>OS: Clicks update → Opens Settings → Updates
```

## Settings: Test Notification

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as NotificationSettings
    participant Notif as NotificationService
    participant OS as OS Notifications
    
    U->>UI: Clicks "Test notification" for "Break reminder"
    UI->>Notif: sendTestNotification("break_reminder")
    Notif->>OS: Show notification (title: "Test", body: "Time for a break! 🌿")
    OS-->>U: Test notification appears
    UI-->>U: "Test sent!"
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| OS permissions denied | GHC-UI-602 | "Notifications blocked. Enable in System Settings." |
| Quiet hours active | (Silent) | (Notification not sent) |
| Notifications disabled | (Silent) | (Notification not sent, except mandatory) |
| Schedule parse error | GHC-CFG-705 | "Invalid notification schedule. Using default." |