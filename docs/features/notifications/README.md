---
title: Notifications (GH-F14)
owner: feature-team
sources:
  - apps/desktop/src/SettingsPrivacy.tsx
  - packages/core/src/services/user-service.ts
verified: 2df65ed
status: draft
---

# Notifications (GH-F14)

Configurable wellness reminders delivered via OS native notifications. Respects quiet hours, work hours, user preferences. No emotional content in notification text.

## Purpose

- Remind users of breaks, check-ins, hydration, movement
- Deliver safety follow-ups (24h, 7d after crisis events)
- Notify about prevention plan checkpoints (Day 7, 14)
- Respect all user configuration (types, times, frequency)
- Never show sensitive emotional content in OS notification

## Main Use Cases

1. **Break reminders**: "Time for a break! 🌿" at configured interval during work hours
2. **Check-in prompts**: "How are you feeling?" at configurable times
3. **Hydration/movement**: Periodic gentle nudges
4. **Safety follow-ups**: "Checking in on you..." after Level 1-2 events
5. **Plan checkpoints**: "Day 7: WHO-5 checkpoint" for prevention plan
6. **Model ready**: "Llama 3.2 loaded" after Ollama pull

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Settings["NotificationSettings.tsx\nTypes + schedule + quiet hours"]
        Preview["NotificationPreview.tsx\nTest notification button"]
    end
    
    subgraph Core["@ghc/core"]
        Scheduler["NotificationScheduler\nCron-like engine"]
        Templates["NotificationTemplates\nSafe text per type"]
        Permissions["NotificationPermissions\nOS-level request + status"]
    end
    
    subgraph OS["Operating System"]
        Win["Windows Toast\nAction Center"]
        Mac["macOS UserNotifications\nNotification Center"]
        Lin["Linux libnotify\ndunst/notify-osd"]
    end
    
    Scheduler -->|Triggers| Templates
    Templates -->|Safe text| OS
    Scheduler -.->|Checks| Permissions
    Permissions -->|Granted/Denied| OS
    Settings -->|Config| Scheduler
    Preview -->|Test| OS
    
    style OS fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

## Notification Types

| Type | Default Enabled | Default Timing | Template (Safe) |
|---|---|---|---|
| `break_reminder` | Yes | Every 90 min during work hours | "Time for a break! 🌿" |
| `checkin_prompt` | Yes | 10:00, 14:00, 18:00 | "How are you feeling today?" |
| `hydration` | No | Every 2 hours | "Stay hydrated 💧" |
| `movement` | No | Every 60 min | "Stretch your legs 🚶" |
| `safety_followup` | Mandatory | 24h + 7d after event | "Checking in on you..." |
| `plan_checkpoint` | Mandatory | Day 7, Day 14 of plan | "Day 7: WHO-5 checkpoint" |
| `model_ready` | Yes | After Ollama pull | "Model ready: Llama 3.2" |
| `update_available` | Yes | On update check | "Update v0.2.1 available" |

## Configuration (UserPreferences)

```typescript
// From packages/core/src/domain/models.ts
notificationsEnabled: boolean;           // Master toggle
breakRemindersEnabled: boolean;          // Break reminders
breakIntervalMinutes: number;            // Default 90
quietHoursStart: string;                 // "22:00" (HH:mm)
quietHoursEnd: string;                   // "08:00"
discreetMode: boolean;                   // No preview text
```

## Safety Rules

| Rule | Enforcement |
|---|---|
| No emotional content in notification | Templates are fixed, no user data interpolation |
| Respect quiet hours | Scheduler checks `quietHoursStart`/`End` before firing |
| Respect work hours | Break reminders only during `workHoursStart`/`End` |
| Respect `notificationsEnabled` | Master toggle disables all non-mandatory |
| Respect `discreetMode` | Notification body = "Gentle Health Care" only |
| Mandatory notifications cannot be disabled | Safety follow-ups, plan checkpoints always fire |

## Depends on / used by

- **Uses**: UserPreferences, OS notification APIs (Tauri `notification` plugin), Scheduler (cron-like), SafetyProtocol (triggers mandatory), BurnoutPrevention (plan checkpoints)
- **Used by**: All features needing reminders

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0003](../../adr/0003-single-local-profile-per-install.md)