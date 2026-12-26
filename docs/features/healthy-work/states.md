---
title: Healthy Work — States
owner: feature-team
sources:
  - packages/core/src/services/break-session-service.ts
  - packages/core/src/services/burnout-prevention-service.ts
verified: 2df65ed
status: draft
---

# Healthy Work States

## Entity: HealthyHabit

```mermaid
stateDiagram-v2
    [*] --> active: User creates habit (default active)
    active --> completed_today: User marks done (HabitService.complete)
    completed_today --> active: Next day (streak increments)
    active --> paused: User toggles off
    paused --> active: User toggles on
    active --> abandoned: Streak broken (missed 2+ days)
    abandoned --> active: User restarts (streak resets)
    * --> [*]: Profile deleted
    
    note right of active
        Habit tracking enabled.
        streak_days = consecutive completions.
    end note
    
    note right of completed_today
        Today's instance done.
        streak_days incremented at midnight.
    end note
    
    note right of paused
        User intentionally paused.
        No reminders, streak preserved.
    end note
    
    note right of abandoned
        Missed 2+ consecutive days.
        streak_days = 0.
        User can restart.
    end note
```

## Entity: HealthyTipView

Immutable view record — no state machine.

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| HealthyHabit | `active` | `completed_today` | `HabitService.complete(id)` | Habit active + not completed today | `HabitService.complete` |
| HealthyHabit | `completed_today` | `active` | Daily cron (midnight) | New day | `HabitService.dailyReset` |
| HealthyHabit | `active` | `paused` | User toggles off in UI | Habit active | `HabitService.toggle` |
| HealthyHabit | `paused` | `active` | User toggles on in UI | Habit paused | `HabitService.toggle` |
| HealthyHabit | `active` | `abandoned` | Daily cron: missed 2+ days | `last_completed_at < now()-2d` | `HabitService.dailyReset` |
| HealthyHabit | `abandoned` | `active` | User clicks "Restart" | Habit abandoned | `HabitService.restart` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **Abandoned auto-transition** | System marks abandoned without user action | Medium |
| **No partial completion** | Habit is binary (done/not done today) | Low |
| **Streak resets on abandon** | Lost progress may discourage | Medium |

## Related States

- **ActiveBreaks**: Movement habit can trigger break session
- **Notifications**: Habit reminders use notification scheduler
- **PersonalInsights**: Habit streak/compliance in patterns
- **BurnoutPrevention**: Boundaries habit supports prevention plan