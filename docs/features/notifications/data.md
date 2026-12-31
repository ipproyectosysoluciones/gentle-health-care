---
title: Notifications — Data Model
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
verified: 2df65ed
status: draft
---

# Notifications Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ NOTIFICATION_PREF : configures
    USER ||--o{ NOTIFICATION_LOG : receives
    
    NOTIFICATION_PREF {
        uuid id PK
        uuid user_id FK
        varchar(30) type
        boolean enabled
        jsonb schedule
        timestamp updated_at
    }
    
    NOTIFICATION_LOG {
        uuid id PK
        uuid user_id FK
        varchar(30) type
        varchar(10) status
        text title
        text body
        timestamp scheduled_at
        timestamp sent_at
        timestamp clicked_at
    }
    
    USER {
        uuid id PK
        varchar display_name
        varchar email
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }
```

## Data Dictionary

### NotificationPref

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `notification_pref.id` | uuid | Primary key | UUID v4 | `NotificationService.updatePref` |
| `notification_pref.user_id` | uuid | FK to user | Current profile | `NotificationService.updatePref` |
| `notification_pref.type` | varchar(30) | Notification type | `break_reminder`, `checkin_prompt`, `hydration`, `movement`, `safety_followup`, `plan_checkpoint`, `model_ready`, `update_available` | `NotificationService.updatePref` |
| `notification_pref.enabled` | boolean | Whether active | `true` / `false` | `NotificationService.updatePref` |
| `notification_pref.schedule` | jsonb | Timing config | Cron-like or fixed times | `NotificationService.updatePref` |
| `notification_pref.updated_at` | timestamp | Last change | UTC | `NotificationService.updatePref` |

### NotificationLog

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `notification_log.id` | uuid | Primary key | UUID v4 | `NotificationService.send` |
| `notification_log.user_id` | uuid | FK to user | Current profile | `NotificationService.send` |
| `notification_log.type` | varchar(30) | Notification type | Same as pref.type | `NotificationService.send` |
| `notification_log.status` | varchar(10) | Delivery status | `pending`, `sent`, `delivered`, `clicked`, `dismissed`, `failed` | `NotificationService` |
| `notification_log.title` | text | Notification title | Fixed per type | `NotificationService.send` |
| `notification_log.body` | text | Notification body | Fixed per type (no user data) | `NotificationService.send` |
| `notification_log.scheduled_at` | timestamp | When to send | UTC | `NotificationService.send` |
| `notification_log.sent_at` | timestamp | When sent | UTC, nullable | `NotificationService.send` |
| `notification_log.clicked_at` | timestamp | User clicked | UTC, nullable | `NotificationService.handleClick` |

## Templates (Fixed, No User Data)

| Type | Title | Body |
|---|---|---|
| `break_reminder` | "Time for a break" | "Time for a break! 🌿" |
| `checkin_prompt` | "Check-in" | "How are you feeling today?" |
| `hydration` | "Hydration" | "Stay hydrated 💧" |
| `movement` | "Move" | "Stretch your legs 🚶" |
| `safety_followup` | "Checking in" | "Checking in on you..." |
| `plan_checkpoint` | "Plan checkpoint" | "Day 7: WHO-5 checkpoint" |
| `model_ready` | "Model ready" | "Model ready: {modelName}" |
| `update_available` | "Update available" | "Update v{version} available" |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `type` | Must be valid notification type | `GHC-CORE-001` |
| `schedule` | Valid cron or time array | `GHC-CORE-001` |
| `status` (log) | Must be valid status | `GHC-CORE-001` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE notification_prefs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    schedule JSONB NOT NULL DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, type)
);

CREATE TABLE notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','delivered','clicked','dismissed','failed')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    sent_at TIMESTAMPTZ,
    clicked_at TIMESTAMPTZ
);

CREATE INDEX idx_notification_logs_user_date ON notification_logs(user_id, scheduled_at DESC);
CREATE INDEX idx_notification_logs_status ON notification_logs(status) WHERE status IN ('pending','sent');
```

## Retention

- **Preferences**: Profile lifetime
- **Logs**: 90 days (operational, not user data)
- **On profile deletion**: Cascade delete

## Open Questions

- Store click-through rates for optimization?
- A/B test notification copy?
- Rich notifications (actions/buttons)?