---
title: Burnout Prevention — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/**
verified: 2df65ed
status: draft
---

# Burnout Prevention Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ BURNOUT_ASSESSMENT : receives
    USER ||--o{ PREVENTION_PLAN : follows
    USER ||--o{ WHO5_SCORE : completes
    
    BURNOUT_ASSESSMENT {
        uuid id PK
        uuid user_id FK
        varchar(10) risk_level
        jsonb indicators
        text[] recommended_actions
        timestamp assessed_at
    }
    
    PREVENTION_PLAN {
        uuid id PK
        uuid user_id FK
        smallint current_day
        varchar(20) status
        timestamp started_at
        timestamp completed_at
        jsonb day_progress
    }
    
    WHO5_SCORE {
        uuid id PK
        uuid user_id FK
        smallint score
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

### BurnoutRiskAssessment

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `burnout_assessment.id` | uuid | Primary key | UUID v4 | `BurnoutPreventionService.assessBurnoutRisk` |
| `burnout_assessment.user_id` | uuid | FK to user | Current profile | `BurnoutPreventionService.assessBurnoutRisk` |
| `burnout_assessment.risk_level` | varchar(10) | Calculated risk | `low`, `moderate`, `high`, `critical` | `BurnoutPreventionService.assessBurnoutRisk` |
| `burnout_assessment.indicators` | jsonb | Active indicators | `{low_energy: true, ...}` | `BurnoutPreventionService.assessBurnoutRisk` |
| `burnout_assessment.recommended_actions` | text[] | Personalized actions | Strings | `BurnoutPreventionService.getRecommendedActions` |
| `burnout_assessment.assessed_at` | timestamp | Assessment time | UTC | `BurnoutPreventionService.assessBurnoutRisk` |

### PreventionPlan (14-day)

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `prevention_plan.id` | uuid | Primary key | UUID v4 | System (on Level 3 trigger) |
| `prevention_plan.user_id` | uuid | FK to user | Current profile | System |
| `prevention_plan.current_day` | smallint | Day 1-14 | 1–14 | Daily cron / user action |
| `prevention_plan.status` | varchar(20) | Plan state | `active`, `completed`, `escalated`, `abandoned` | System / user |
| `prevention_plan.started_at` | timestamp | Plan start | UTC | System |
| `prevention_plan.completed_at` | timestamp | Plan end | UTC, nullable | System |
| `prevention_plan.day_progress` | jsonb | Per-day completion | `{day1: {psychoeducation: true, ...}}` | User actions |

### WHO5Score

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `who5_score.id` | uuid | Primary key | UUID v4 | User completes questionnaire |
| `who5_score.user_id` | uuid | FK to user | Current profile | User |
| `who5_score.score` | smallint | WHO-5 total | 0–25 | User |
| `who5_score.completed_at` | timestamp | Completion time | UTC | User |

## Validation Rules

| Field | Rule |
|---|---|
| `risk_level` | Must be one of 4 levels |
| `indicators` | JSON object with 5 boolean keys |
| `recommended_actions` | Non-empty array if risk > low |
| `current_day` | 1–14 |
| `status` | `active`, `completed`, `escalated`, `abandoned` |
| `score` (WHO-5) | 0–25 |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE burnout_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    risk_level VARCHAR(10) NOT NULL CHECK (risk_level IN ('low','moderate','high','critical')),
    indicators JSONB NOT NULL,
    recommended_actions TEXT[] NOT NULL,
    assessed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE prevention_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    current_day SMALLINT NOT NULL DEFAULT 1 CHECK (current_day BETWEEN 1 AND 14),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','escalated','abandoned')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    day_progress JSONB DEFAULT '{}'
);

CREATE TABLE who5_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score SMALLINT NOT NULL CHECK (score BETWEEN 0 AND 25),
    completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_burnout_assessments_user_date ON burnout_assessments(user_id, assessed_at DESC);
CREATE INDEX idx_prevention_plans_user_status ON prevention_plans(user_id, status);
```

## Retention

- **Assessments**: 1095 days (3 years) default, configurable 30–3650
- **Prevention plans**: Until completed + 90 days
- **WHO-5 scores**: 1095 days (3 years)
- **On profile deletion**: Cascade delete

## Open Questions

- Store daily plan activities as separate table vs JSONB?
- Professional referral tracking (contacted, appointment date)?
- Plan customization per user context?