---
title: Stress Monitor — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/stress-log-repository.ts
verified: 2df65ed
status: draft
---

# Stress Monitor Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ STRESS_LOG : creates
    USER ||--o{ CONSENT : grants
    
    STRESS_LOG {
        uuid id PK
        uuid user_id FK
        smallint level
        text[] triggers
        text context
        timestamp created_at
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
| `stress_log.id` | uuid | Primary key | UUID v4 | — | `StressLogService.create` |
| `stress_log.user_id` | uuid | FK to user profile | Current profile only | — | `StressLogService.create` |
| `stress_log.level` | smallint | Self-reported stress | 1–10 (inclusive) | integer | `StressLogService.create` |
| `stress_log.triggers` | text[] | Situational triggers | User-defined strings | — | `StressLogService.create` |
| `stress_log.context` | text | Optional free-form context | Any text, max 5000 chars | — | `StressLogService.create` |
| `stress_log.created_at` | timestamp | When record created | UTC, set by service | ms precision | `StressLogService.create` |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `level` | Integer 1–10 | `GHC-CORE-001` |
| `triggers` | Array of strings, each ≤ 50 chars | `GHC-CORE-001` |
| `context` | String ≤ 5000 chars | `GHC-CORE-001` |
| `user_id` | Must match current profile | `GHC-CORE-002` |
| Consent | `emotional-data` must be granted | `GHC-CORE-003` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE stress_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level SMALLINT NOT NULL CHECK (level BETWEEN 1 AND 10),
    triggers TEXT[] DEFAULT '{}',
    context TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_stress_logs_user_date ON stress_logs(user_id, created_at DESC);
CREATE INDEX idx_stress_logs_user_high ON stress_logs(user_id, level) WHERE level >= 7;

-- pgcrypto encryption for triggers, context
```

## Retention

- **Default**: 730 days (2 years)
- **User configurable**: 30–2555 days
- **Enforcement**: Daily cron job
- **On profile deletion**: Cascade delete

## Open Questions

- Trigger taxonomy: free-text vs controlled vocabulary?
- Correlation with check-in stress_level (duplicate or complementary)?