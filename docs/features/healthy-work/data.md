---
title: Healthy Work — Data Model
owner: feature-team
sources:
  - packages/core/src/services/break-session-service.ts
  - packages/core/src/services/burnout-prevention-service.ts
verified: 2df65ed
status: draft
---

# Healthy Work Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ HEALTHY_HABIT : tracks
    USER ||--o{ HEALTHY_TIP_VIEW : views
    USER ||--o{ RAG_DOCUMENT : sources
    
    HEALTHY_HABIT {
        uuid id PK
        uuid user_id FK
        varchar(30) habit_type
        varchar(20) anchor
        varchar(50) behavior
        varchar(50) celebration
        boolean active
        int streak_days
        timestamp created_at
        timestamp last_completed_at
    }
    
    HEALTHY_TIP_VIEW {
        uuid id PK
        uuid user_id FK
        uuid document_id FK
        timestamp viewed_at
    }
    
    RAG_DOCUMENT {
        uuid id PK
        varchar title
        varchar author
        varchar institution
        varchar url
        varchar license
        varchar category
        text summary
        timestamp added_at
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

### HealthyHabit (Tiny Habits)

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `healthy_habit.id` | uuid | Primary key | UUID v4 | `HabitService.create` |
| `healthy_habit.user_id` | uuid | FK to user | Current profile | `HabitService.create` |
| `healthy_habit.habit_type` | varchar(30) | Category | `visual_rest`, `posture`, `hydration`, `boundary`, `movement` | `HabitService.create` |
| `healthy_habit.anchor` | varchar(20) | Existing routine trigger | `after_20min_screen`, `hourly_timer`, `before_coffee`, `end_workday`, `before_meeting` | `HabitService.create` |
| `healthy_habit.behavior` | varchar(50) | Tiny behavior | `look_20ft_20sec`, `shoulders_down_feet_flat`, `drink_water`, `close_laptop_say_done`, `stand_stretch` | `HabitService.create` |
| `healthy_habit.celebration` | varchar(50) | Positive reinforcement | `eyes_thanked`, `aligned`, `hydrated`, `boundaried`, `moved` | `HabitService.create` |
| `healthy_habit.active` | boolean | Currently tracking | `true` / `false` | `HabitService.toggle` |
| `healthy_habit.streak_days` | int | Consecutive completions | ≥ 0 | `HabitService.complete` |
| `healthy_habit.created_at` | timestamp | Creation | UTC | `HabitService.create` |
| `healthy_habit.last_completed_at` | timestamp | Last completion | UTC, nullable | `HabitService.complete` |

### HealthyTipView

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `healthy_tip_view.id` | uuid | Primary key | UUID v4 | `ContentService.trackView` |
| `healthy_tip_view.user_id` | uuid | FK to user | Current profile | `ContentService.trackView` |
| `healthy_tip_view.document_id` | uuid | FK to RAG document | — | `ContentService.trackView` |
| `healthy_tip_view.viewed_at` | timestamp | View time | UTC | `ContentService.trackView` |

### RAGDocument (Healthy Work Category)

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `rag_document.id` | uuid | Primary key | UUID v4 | RAG ingestion |
| `rag_document.title` | varchar | Document title | Text | RAG ingestion |
| `rag_document.author` | varchar | Author(s) | Text | RAG ingestion |
| `rag_document.institution` | varchar | Institution | Text | RAG ingestion |
| `rag_document.url` | varchar | Source URL | URL | RAG ingestion |
| `rag_document.license` | varchar | License | `CC0`, `CC BY`, `Public Domain`, etc. | RAG ingestion |
| `rag_document.category` | varchar | Healthy work category | `ergonomics`, `boundaries`, `disconnection`, `visual_health`, `movement`, `organizational` | RAG ingestion |
| `rag_document.summary` | text | Summary | Text | RAG ingestion |
| `rag_document.added_at` | timestamp | Added to corpus | UTC | RAG ingestion |

## Habit Templates (Default)

| Habit Type | Anchor | Behavior | Celebration | Source |
|---|---|---|---|---|
| `visual_rest` | After 20 min screen | Look 20ft for 20sec | "Eyes thanked!" | 20-20-20 rule (AAO) |
| `posture` | Hourly timer | Shoulders down, feet flat | "Aligned!" | Ergonomics (ISO 9241) |
| `hydration` | Before coffee | Drink water | "Hydrated!" | Hydration research |
| `boundary` | End of workday | Close laptop, say "done" | "Boundaried!" | Boundary theory |
| `movement` | Before meeting | Stand + stretch | "Moved!" | Movement research |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `habit_type` | Must be valid category | `GHC-CORE-001` |
| `anchor` | Must be valid anchor | `GHC-CORE-001` |
| `behavior` | Must be valid behavior | `GHC-CORE-001` |
| `celebration` | Non-empty | `GHC-CORE-001` |
| `streak_days` | ≥ 0 | `GHC-CORE-001` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE healthy_habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    habit_type VARCHAR(30) NOT NULL CHECK (habit_type IN ('visual_rest','posture','hydration','boundary','movement')),
    anchor VARCHAR(20) NOT NULL,
    behavior VARCHAR(50) NOT NULL,
    celebration VARCHAR(50) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT true,
    streak_days INT NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_completed_at TIMESTAMPTZ
);

CREATE TABLE healthy_tip_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_id UUID NOT NULL REFERENCES rag_documents(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_healthy_habits_user_active ON healthy_habits(user_id, active);
CREATE INDEX idx_healthy_tip_views_user_date ON healthy_tip_views(user_id, viewed_at DESC);
```

## Retention

- **Habits**: Profile lifetime (until deleted)
- **Tip views**: 90 days (analytics)
- **RAG documents**: Until removed from corpus
- **On profile deletion**: Cascade delete

## Content Categories & Sources

| Category | Topics | Source Types |
|---|---|---|
| **Ergonomics** | Chair, desk, monitor, keyboard, mouse, lighting | OSHA, ISO 9241, peer-reviewed |
| **Boundaries** | Work hours, email etiquette, meeting limits, availability | Org psych, management research |
| **Disconnection** | Shutdown rituals, notification management, weekend policies | Recovery research, boundary theory |
| **Visual Health** | 20-20-20, blink rate, screen distance, blue light | Ophthalmology, vision research |
| **Movement** | Microbreaks, standing, walking, stretching | Occupational health, physiology |
| **Organizational** | Workload, autonomy, support, fairness, culture | Org psych, JD-R model, ISO 45003 |

## Open Questions

- Habit reminder integration with notification scheduler?
- Habit stacking (chain multiple tiny habits)?
- Weekly habit review/summary?
- Integration with break sessions (movement habit → break)?