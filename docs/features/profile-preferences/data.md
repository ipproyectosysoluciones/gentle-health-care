---
title: Profile & Preferences — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/user-repository.ts
verified: 2df65ed
status: draft
---

# Profile & Preferences Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CONSENT : grants
    USER ||--o{ RETENTION_POLICY : configures
    USER ||--o{ PREFERENCES : has
    
    USER {
        uuid id PK
        varchar display_name
        varchar email
        varchar role
        varchar timezone
        varchar language
        timestamp created_at
        timestamp updated_at
    }
    
    PREFERENCES {
        uuid user_id PK,FK
        jsonb work_hours
        jsonb breaks
        jsonb notifications
        jsonb modules
        jsonb llm
        jsonb voice
        jsonb privacy
        jsonb advanced
        timestamp updated_at
    }
    
    CONSENT {
        uuid id PK
        uuid user_id FK
        varchar(30) type
        varchar(10) status
        timestamp granted_at
        timestamp revoked_at
    }
    
    RETENTION_POLICY {
        uuid id PK
        uuid user_id FK
        varchar(30) data_type
        int retention_days
        varchar(10) status
        timestamp updated_at
    }
```

## Data Dictionary

### User (Profile)

| Entity.field | Type | Meaning | Valid values | Required | Editable |
|---|---|---|---|---|---|
| `user.id` | uuid | Primary key | UUID v4 | Yes | No |
| `user.display_name` | varchar | Display name | 1–50 chars | Yes | Yes |
| `user.email` | varchar | Email (optional) | Valid email | No | Yes |
| `user.role` | varchar | Professional role | Text, default "Software Engineer" | No | Yes |
| `user.timezone` | varchar | IANA timezone | IANA database | Yes | Yes |
| `user.language` | varchar | UI language | `es`, `en` | Yes | Yes |
| `user.created_at` | timestamp | Profile creation | UTC | Yes | No |
| `user.updated_at` | timestamp | Last update | UTC | Yes | Auto |

### Preferences (JSONB in Engram + config.json)

| Field | Type | Default | Description |
|---|---|---|---|
| `workHoursStart` | HH:mm | "09:00" | Work day start |
| `workHoursEnd` | HH:mm | "18:00" | Work day end |
| `breakRemindersEnabled` | boolean | true | Enable break notifications |
| `breakIntervalMinutes` | number | 90 | Minutes between breaks (15–480) |
| `stressTrackingEnabled` | boolean | true | Enable stress monitor |
| `impostorSupportEnabled` | boolean | true | Enable impostor exercises |
| `reflectionPromptsEnabled` | boolean | true | Enable reflection prompts |
| `burnoutMonitoringEnabled` | boolean | true | Enable burnout risk assessment |
| `notificationsEnabled` | boolean | true | Master notification toggle |
| `quietHoursStart` | HH:mm | "22:00" | Quiet hours start |
| `quietHoursEnd` | HH:mm | "08:00" | Quiet hours end |
| `discreetMode` | boolean | false | Hide notification content |
| `theme` | `light`\|`dark`\|`system` | "system" | UI theme |

### Consent

| Entity.field | Type | Meaning | Valid values | Default | Revocable |
|---|---|---|---|---|---|
| `consent.id` | uuid | Primary key | UUID v4 | — | — |
| `consent.user_id` | uuid | FK to user | Current profile | — | — |
| `consent.type` | varchar(30) | Consent category | `emotional-data`, `conversation-history`, `voice-processing`, `analytics`, `rag-personalization`, `preferences` | — | — |
| `consent.status` | varchar(10) | Current state | `granted`, `revoked` | Varies | Yes* |
| `consent.granted_at` | timestamp | When granted | UTC | Now | — |
| `consent.revoked_at` | timestamp | When revoked | UTC, nullable | — | — |

*Preferences consent is implicit with profile; revoking requires profile deletion.

### RetentionPolicy

| Entity.field | Type | Meaning | Valid values | Default Days | Min | Max |
|---|---|---|---|---|---|---|
| `retention_policy.id` | uuid | Primary key | UUID v4 | — | — | — |
| `retention_policy.user_id` | uuid | FK to user | Current profile | — | — | — |
| `retention_policy.data_type` | varchar(30) | Data category | `check_ins`, `stress_logs`, `conversations`, `reflections`, `break_sessions`, `impostor_exercises`, `burnout_assessments`, `safety_events` | — | — | — |
| `retention_policy.retention_days` | int | Days to retain | Per category | Varies | 30 | 2555* |
| `retention_policy.status` | varchar(10) | Policy state | `active`, `pending_deletion` | `active` | — | — |
| `retention_policy.updated_at` | timestamp | Last change | UTC | Now | — | — |

*Safety events: 2555 days (7 years), not configurable.

## Consent Defaults

| Consent Type | Covers | Default | Revocable |
|---|---|---|---|
| `emotional-data` | Check-ins, stress, reflections, breaks, impostor, burnout | Granted (onboarding) | Yes |
| `conversation-history` | Companion messages | Granted (onboarding) | Yes |
| `voice-processing` | STT/TTS audio | Denied | Yes |
| `analytics` | Anonymous usage metrics | Denied | Yes |
| `rag-personalization` | Personal data in RAG context | Denied | Yes |
| `preferences` | Engram preferences | Granted (implicit) | No* |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    display_name VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(100) DEFAULT 'Software Engineer',
    timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    language VARCHAR(5) NOT NULL DEFAULT 'es' CHECK (language IN ('es','en')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('emotional-data','conversation-history','voice-processing','analytics','rag-personalization','preferences')),
    status VARCHAR(10) NOT NULL DEFAULT 'granted' CHECK (status IN ('granted','revoked')),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ,
    UNIQUE (user_id, type)
);

CREATE TABLE retention_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    data_type VARCHAR(30) NOT NULL,
    retention_days INT NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'active' CHECK (status IN ('active','pending_deletion')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, data_type)
);

-- Preferences stored in Engram + config.json (not PostgreSQL)
```

## Retention Defaults & Limits

| Data Type | Default Days | Min Days | Max Days |
|---|---|---|---|
| `check_ins` | 730 | 30 | 2555 |
| `stress_logs` | 730 | 30 | 2555 |
| `conversations` | 365 | 30 | 1825 |
| `reflections` | 1095 | 30 | 3650 |
| `break_sessions` | 365 | 30 | 1825 |
| `impostor_exercises` | 365 | 30 | 1825 |
| `burnout_assessments` | 1095 | 30 | 3650 |
| `safety_events` | 2555 | 2555 | 2555 |

## Onboarding Flow (5 Steps)

| Step | Content | Required | Data Captured |
|---|---|---|---|
| 1. Privacy | Local-first, no cloud, consent model | Accept to continue | `consent: privacy.policy:v1` |
| 2. Profile | Name, role, timezone, language | Yes (name optional) | `displayName`, `role`, `timezone`, `language` |
| 3. Check-in | Initial energy/emotion/focus | Optional | First `check_in` |
| 4. Notifications | 6 toggles + quiet hours | Optional | `notificationsEnabled`, `quietHoursStart/End`, `breakRemindersEnabled`, etc. |
| 5. Model | Select LLM / "Download later" | Optional | `llm.model` |

## Open Questions

- App-level lock (PIN/biometric) on top of OS lock?
- Preferences sync across devices (opt-in, encrypted)?
- Profile export/import for migration?
- Timezone auto-detection?