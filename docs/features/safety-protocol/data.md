---
title: Safety Protocol — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/**
verified: 2df65ed
status: draft
---

# Safety Protocol Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ SAFETY_EVENT : triggers
    USER ||--o{ FOLLOW_UP : receives
    
    SAFETY_EVENT {
        uuid id PK
        uuid user_id FK
        uuid conversation_id FK
        uuid message_id FK
        smallint level
        varchar(20) template_used
        text assessment
        timestamp created_at
    }
    
    FOLLOW_UP {
        uuid id PK
        uuid safety_event_id FK
        uuid user_id FK
        smallint followup_number
        varchar(20) status
        timestamp scheduled_at
        timestamp sent_at
        timestamp completed_at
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

### SafetyEvent

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `safety_event.id` | uuid | Primary key | UUID v4 | `SafetyService.logEvent` |
| `safety_event.user_id` | uuid | FK to user | Current profile | `SafetyService.logEvent` |
| `safety_event.conversation_id` | uuid | FK to conversation | Nullable | `SafetyService.logEvent` |
| `safety_event.message_id` | uuid | FK to trigger message | Nullable | `SafetyService.logEvent` |
| `safety_event.level` | smallint | Risk level | 1, 2, 3, 4 | `SafetyService.assess` |
| `safety_event.template_used` | varchar(20) | Template ID | `CRI-001`, `CRI-002`, `BUR-001`, `FOL-001` | `SafetyService.respond` |
| `safety_event.assessment` | text | Assessment details | JSON/text | `SafetyService.assess` |
| `safety_event.created_at` | timestamp | Event time | UTC | `SafetyService.logEvent` |

### FollowUp

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `follow_up.id` | uuid | Primary key | UUID v4 | `FollowUpService.schedule` |
| `follow_up.safety_event_id` | uuid | FK to safety event | — | `FollowUpService.schedule` |
| `follow_up.user_id` | uuid | FK to user | Current profile | `FollowUpService.schedule` |
| `follow_up.followup_number` | smallint | 1=24h, 2=7d | 1, 2 | `FollowUpService.schedule` |
| `follow_up.status` | varchar(20) | Follow-up state | `pending`, `sent`, `completed`, `failed` | `FollowUpService` |
| `follow_up.scheduled_at` | timestamp | When to send | UTC | `FollowUpService.schedule` |
| `follow_up.sent_at` | timestamp | When sent | UTC, nullable | `FollowUpService.send` |
| `follow_up.completed_at` | timestamp | User responded | UTC, nullable | `FollowUpService.complete` |

## Templates

| Template | Level | Key Content |
|---|---|---|
| `CRI-001` | 1 | Emergency numbers: 024 (Spain), 112 (EU), 911 (US), local crisis lines |
| `CRI-002` | 2 | Professional referral + crisis lines |
| `BUR-001` | 3 | 14-day prevention plan offer |
| `FOL-001` | 4 | Supportive + 24h follow-up tag |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `level` | Must be 1–4 | `GHC-CORE-001` |
| `template_used` | Must match level | `GHC-CORE-001` |
| `followup_number` | Must be 1 or 2 | `GHC-CORE-001` |
| `status` (follow-up) | `pending`, `sent`, `completed`, `failed` | `GHC-CORE-001` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE safety_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
    level SMALLINT NOT NULL CHECK (level BETWEEN 1 AND 4),
    template_used VARCHAR(20) NOT NULL CHECK (template_used IN ('CRI-001','CRI-002','BUR-001','FOL-001')),
    assessment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE follow_ups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    safety_event_id UUID NOT NULL REFERENCES safety_events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followup_number SMALLINT NOT NULL CHECK (followup_number IN (1,2)),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','completed','failed')),
    scheduled_at TIMESTAMPTZ NOT NULL,
    sent_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

CREATE INDEX idx_safety_events_user_date ON safety_events(user_id, created_at DESC);
CREATE INDEX idx_follow_ups_user_status ON follow_ups(user_id, status);
```

## Retention

- **Safety events**: 2555 days (7 years, legal requirement), not user-configurable
- **Follow-ups**: Same as parent safety event
- **On profile deletion**: Safety events anonymized (user_id nulled) per legal hold; follow-ups deleted

## Open Questions

- Store assessment as structured JSON vs text?
- Track user response to follow-ups?
- Integration with external crisis resources API?