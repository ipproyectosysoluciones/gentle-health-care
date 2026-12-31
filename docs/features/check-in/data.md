---
title: Check-in — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/check-in-repository.ts
verified: 2df65ed
status: draft
---

# Check-in Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CHECK_IN : creates
    USER ||--o{ STRESS_LOG : creates
    USER ||--o{ CONSENT : grants
    
    CHECK_IN {
        uuid id PK
        uuid user_id FK
        varchar(20) emotional_state
        smallint energy_level
        smallint stress_level
        text[] tags
        text notes
        timestamp created_at
        timestamp updated_at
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
| `check_in.id` | uuid | Primary key | UUID v4 | — | `CheckInService.create` |
| `check_in.user_id` | uuid | FK to user profile | Current profile only | — | `CheckInService.create` |
| `check_in.emotional_state` | varchar(20) | Self-reported mood | `very_low`, `low`, `neutral`, `good`, `very_good` | — | `CheckInService.create` |
| `check_in.energy_level` | smallint | Self-reported energy | 1–10 (inclusive) | integer | `CheckInService.create` |
| `check_in.stress_level` | smallint | Self-reported stress | 1–10 (inclusive) | integer | `CheckInService.create` |
| `check_in.tags` | text[] | Optional categorization | User-defined strings | — | `CheckInService.create` |
| `check_in.notes` | text | Optional free-form context | Any text, max 5000 chars | — | `CheckInService.create` |
| `check_in.created_at` | timestamp | When record created | UTC, set by service | ms precision | `CheckInService.create` |
| `check_in.updated_at` | timestamp | Last modification | UTC, set by service | ms precision | `CheckInService.update` |

## Validation Rules (Enforced in Service Layer)

| Field | Rule | Error Code |
|---|---|---|
| `emotional_state` | Must be one of 5 valid states | `GHC-CORE-001` |
| `energy_level` | Integer 1–10 | `GHC-CORE-001` |
| `stress_level` | Integer 1–10 | `GHC-CORE-001` |
| `tags` | Array of strings, each ≤ 50 chars | `GHC-CORE-001` |
| `notes` | String ≤ 5000 chars | `GHC-CORE-001` |
| `user_id` | Must match current profile | `GHC-CORE-002` |
| Consent | `emotional-data` must be granted | `GHC-CORE-003` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE check_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    emotional_state VARCHAR(20) NOT NULL CHECK (emotional_state IN ('very_low','low','neutral','good','very_good')),
    energy_level SMALLINT NOT NULL CHECK (energy_level BETWEEN 1 AND 10),
    stress_level SMALLINT NOT NULL CHECK (stress_level BETWEEN 1 AND 10),
    tags TEXT[] DEFAULT '{}',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_check_ins_user_date ON check_ins(user_id, created_at DESC);
CREATE INDEX idx_check_ins_user_energy ON check_ins(user_id, energy_level) WHERE energy_level <= 3;
CREATE INDEX idx_check_ins_user_stress ON check_ins(user_id, stress_level) WHERE stress_level >= 7;

-- pgcrypto column encryption for sensitive fields
-- ALTER TABLE check_ins ALTER COLUMN notes SET DATA TYPE bytea USING pgp_sym_encrypt(notes, current_setting('app.encryption_key'));
-- ALTER TABLE check_ins ALTER COLUMN tags SET DATA TYPE bytea USING pgp_sym_encrypt(tags::text, current_setting('app.encryption_key'));
```

## Retention

- **Default**: 730 days (2 years)
- **User configurable**: 30–2555 days (see [Config](../../operations/config.md#retention-policies))
- **Enforcement**: Daily cron job deletes expired records
- **On profile deletion**: All check-ins deleted (cascade)

## Money Rules

Not applicable — no monetary values in check-ins.

## Open Questions

- Exact pgcrypto encryption: encrypt `notes` and `tags` columns? Or full row?
- Index strategy for tag-based queries (GIN on `tags`?)
- Soft delete vs hard delete for audit trail?