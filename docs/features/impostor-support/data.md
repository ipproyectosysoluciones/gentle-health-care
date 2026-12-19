---
title: Impostor Support — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/impostor-exercise-repository.ts
verified: 2df65ed
status: draft
---

# Impostor Support Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ IMPOSTOR_EXERCISE : completes
    USER ||--o{ CONSENT : grants
    
    IMPOSTOR_EXERCISE {
        uuid id PK
        uuid user_id FK
        varchar(20) exercise_type
        text prompt
        text response
        boolean completed
        timestamp created_at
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
| `impostor_exercise.id` | uuid | Primary key | UUID v4 | `ImpostorExerciseService.start` |
| `impostor_exercise.user_id` | uuid | FK to user | Current profile | `ImpostorExerciseService.start` |
| `impostor_exercise.exercise_type` | varchar(20) | Exercise type | `reframing`, `evidence_log`, `strengths_inventory`, `growth_mindset` | `ImpostorExerciseService.start` |
| `impostor_exercise.prompt` | text | Guided prompt for exercise | Generated per type | `ImpostorExerciseService.start` |
| `impostor_exercise.response` | text | User's written response | Any text, max 10000 chars | `ImpostorExerciseService.complete` |
| `impostor_exercise.completed` | boolean | Whether finished | `true` / `false` | `ImpostorExerciseService.complete` |
| `impostor_exercise.created_at` | timestamp | Start time | UTC | `ImpostorExerciseService.start` |
| `impostor_exercise.completed_at` | timestamp | Completion time | UTC, nullable | `ImpostorExerciseService.complete` |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `exercise_type` | Must be one of 4 types | `GHC-CORE-001` |
| `prompt` | Non-empty, max 5000 chars | `GHC-CORE-001` |
| `response` | Max 10000 chars | `GHC-CORE-001` |
| `user_id` | Must match current profile | `GHC-CORE-002` |
| Consent | `emotional-data` must be granted | `GHC-CORE-003` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE impostor_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_type VARCHAR(20) NOT NULL CHECK (exercise_type IN ('reframing','evidence_log','strengths_inventory','growth_mindset')),
    prompt TEXT NOT NULL,
    response TEXT,
    completed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX idx_impostor_exercises_user_date ON impostor_exercises(user_id, created_at DESC);
```

## Retention

- **Default**: 365 days (1 year)
- **User configurable**: 30–1825 days
- **On profile deletion**: Cascade delete

## Open Questions

- Store prompt templates in DB or code?
- Track time spent per exercise?
- Allow re-doing exercises?