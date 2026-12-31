---
title: Notifications — States
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Notifications States

## Entity: NotificationLog

```mermaid
stateDiagram-v2
    [*] --> pending: Scheduled by NotificationScheduler
    pending --> sent: OS accepted notification
    sent --> delivered: OS confirms display (platform dependent)
    sent --> failed: OS rejected (permissions, etc.)
    delivered --> clicked: User taps notification
    delivered --> dismissed: User dismisses / timeout
    clicked --> [*]
    dismissed --> [*]
    failed --> [*]
    
    note right of pending
        In scheduler queue.
        scheduled_at set.
    end note
    
    note right of sent
        Handed to OS.
        sent_at set.
    end note
```

## Entity: NotificationPref

```mermaid
stateDiagram-v2
    [*] --> enabled: Default or user enables
    enabled --> disabled: User toggles off in Settings
    disabled --> enabled: User toggles on in Settings
    enabled --> [*]: Profile deleted
    disabled --> [*]: Profile deleted
    
    note right of enabled
        Notifications fire per schedule.
        Respects quiet hours, work hours.
    end note
    
    note right of disabled
        No notifications of this type.
        Except mandatory (safety_followup, plan_checkpoint).
    end note
```

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| NotificationLog | `pending` | `sent` | OS accepts notification | Permissions granted | `NotificationService.send` |
| NotificationLog | `sent` | `delivered` | OS confirms display | Platform supports | `NotificationService.handleDelivered` |
| NotificationLog | `sent` | `failed` | OS rejects | Permissions denied | `NotificationService.handleFailed` |
| NotificationLog | `delivered` | `clicked` | User taps | User action | `NotificationService.handleClick` |
| NotificationLog | `delivered` | `dismissed` | User dismisses / timeout | User action or timeout | `NotificationService.handleDismiss` |
| NotificationPref | `enabled` | `disabled` | User toggles off | Pref exists | `NotificationService.updatePref` |
| NotificationPref | `disabled` | `enabled` | User toggles on | Pref exists | `NotificationService.updatePref` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **Mandatory notifications bypass pref** | `safety_followup`, `plan_checkpoint` always fire | Info (by design) |
| **No snooze state** | User can only dismiss, not snooze | Medium |
| **Click tracking optional** | Only if OS supports | Low |

## Related States

- **ActiveBreaks**: `break_reminder` triggers break session
- **Check-in**: `checkin_prompt` suggests check-in
- **SafetyProtocol**: `safety_followup` after Level 1-2
- **BurnoutPrevention**: `plan_checkpoint` on Day 7, 14
- **Settings**: `model_ready`, `update_available`