---
title: Creative Reflection — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/reflection-repository.ts
verified: 2df65ed
status: draft
---

# Creative Reflection Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ REFLECTION : writes
    USER ||--o{ CONSENT : grants
    
    REFLECTION {
        uuid id PK
        uuid user_id FK
        varchar(20) type
        text content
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

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `reflection.id` | uuid | Primary key | UUID v4 | `ReflectionService.create` |
| `reflection.user_id` | uuid | FK to user | Current profile | `ReflectionService.create` |
| `reflection.type` | varchar(20) | Reflection category | `gratitude`, `achievement`, `challenge`, `learning`, `free_form` | `ReflectionService.create` |
| `reflection.content` | text | Reflection text | Any text, max 10000 chars | `ReflectionService.create` |
| `reflection.created_at` | timestamp | Creation time | UTC | `ReflectionService.create` |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `type` | Must be one of 5 types | `GHC-CORE-001` |
| `content` | Non-empty, max 10000 chars | `GHC-CORE-001` |
| `user_id` | Must match current profile | `GHC-CORE-002` |
| Consent | `emotional-data` must be granted | `GHC-CORE-003` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE reflections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('gratitude','achievement','challenge','learning','free_form')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reflections_user_date ON reflections(user_id, created_at DESC);
CREATE INDEX idx_reflections_user_type ON reflections(user_id, type);
```

## Retention

- **Default**: 1095 days (3 years)
- **User configurable**: 30–3650 days
- **On profile deletion**: Cascade delete

## Open Questions

- Allow editing reflections after creation?
- Tagging system for reflections?
- Export with date/type filters?