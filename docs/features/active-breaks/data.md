---
title: Active Breaks — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/break-session-repository.ts
verified: 2df65ed
status: draft
---

# Active Breaks Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ BREAK_SESSION : takes
    USER ||--o{ CONSENT : grants
    
    BREAK_SESSION {
        uuid id PK
        uuid user_id FK
        varchar(10) break_type
        smallint duration_minutes
        timestamp started_at
        timestamp completed_at
        boolean completed
    }
    
    USER {
        uuid id PK
        varchar display_name
        varchar email
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }
    
    CONSENT {
        uuid id PK
        uuid user_id FK
        varchar type
        varchar status
        timestamp granted_at
        timestamp revoked_at
    }
```

## Data Dictionary

| Entity.field | Type | Meaning | Valid values | Units / precision | Written by |
|---|---|---|---|---|---|
| `break_session.id` | uuid | Primary key | UUID v4 | — | `BreakSessionService.start` |
| `break_session.user_id` | uuid | FK to user profile | Current profile only | — | `BreakSessionService.start` |
| `break_session.break_type` | varchar(10) | Type of break | `micro`, `short`, `long`, `custom` | — | `BreakSessionService.start` |
| `break_session.duration_minutes` | smallint | Planned duration | 1–120 | minutes | `BreakSessionService.start` |
| `break_session.started_at` | timestamp | When break started | UTC | ms precision | `BreakSessionService.start` |
| `break_session.completed_at` | timestamp | When break finished | UTC, nullable | ms precision | `BreakSessionService.complete` |
| `break_session.completed` | boolean | Whether finished | `true` / `false` | — | `BreakSessionService.complete` |

## Break Types & Default Durations

| Type | Default Duration | Description |
|---|---|---|
| `micro` | 3 min | Breathing, quick stretch, eye rest |
| `short` | 10 min | Walk, coffee, extended stretch |
| `long` | 30 min | Lunch, nap, exercise, walk outside |
| `custom` | User-defined | Any duration 1-120 min |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `break_type` | Must be one of 4 types | `GHC-CORE-001` |
| `duration_minutes` | Integer 1–120 | `GHC-CORE-001` |
| `user_id` | Must match current profile | `GHC-CORE-002` |
| Consent | `wellness-activity` must be granted | `GHC-CORE-003` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE break_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    break_type VARCHAR(10) NOT NULL CHECK (break_type IN ('micro','short','long','custom')),
    duration_minutes SMALLINT NOT NULL CHECK (duration_minutes BETWEEN 1 AND 120),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    completed BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX idx_break_sessions_user_date ON break_sessions(user_id, started_at DESC);
```

## Retention

- **Default**: 365 days (1 year)
- **User configurable**: 30–1825 days
- **On profile deletion**: Cascade delete

## Open Questions

- Track actual vs planned duration?
- Break templates with guided content (JSON)?
- Integration with OS calendar/meeting detection?