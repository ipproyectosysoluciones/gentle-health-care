---
title: Voice Companion — Data Model
owner: feature-team
sources:
  - apps/desktop/src/SettingsVoice.tsx
verified: 2df65ed
status: draft
---

# Voice Companion Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ VOICE_SETTINGS : configures
    USER ||--o{ VOICE_SESSION : uses
    USER ||--o{ CONSENT : grants
    
    VOICE_SETTINGS {
        uuid id PK
        uuid user_id FK
        boolean stt_enabled
        boolean tts_enabled
        varchar(50) voice_id
        decimal(3,1) speed
        varchar(5) language
        boolean wakeword_enabled
        decimal(3,2) wakeword_sensitivity
        timestamp updated_at
    }
    
    VOICE_SESSION {
        uuid id PK
        uuid user_id FK
        varchar(10) mode
        int duration_seconds
        varchar(20) stt_model
        varchar(20) tts_voice
        timestamp started_at
        timestamp ended_at
    }
    
    CONSENT {
        uuid id PK
        uuid user_id FK
        varchar(30) type
        varchar(10) status
        timestamp granted_at
        timestamp revoked_at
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

### VoiceSettings

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `voice_settings.id` | uuid | Primary key | UUID v4 | `VoiceService.updateSettings` |
| `voice_settings.user_id` | uuid | FK to user | Current profile | `VoiceService.updateSettings` |
| `voice_settings.stt_enabled` | boolean | Speech-to-text enabled | `true` / `false` | `VoiceService.updateSettings` |
| `voice_settings.tts_enabled` | boolean | Text-to-speech enabled | `true` / `false` | `VoiceService.updateSettings` |
| `voice_settings.voice_id` | varchar(50) | Piper voice ID | `es_MX-claude`, `en_US-lessac`, etc. | `VoiceService.updateSettings` |
| `voice_settings.speed` | decimal(3,1) | Speech rate | 0.5–2.0 | `VoiceService.updateSettings` |
| `voice_settings.language` | varchar(5) | Language code | `es`, `en` | `VoiceService.updateSettings` |
| `voice_settings.wakeword_enabled` | boolean | Wake word detection | `true` / `false` | `VoiceService.updateSettings` |
| `voice_settings.wakeword_sensitivity` | decimal(3,2) | Wake word threshold | 0.00–1.00 | `VoiceService.updateSettings` |
| `voice_settings.updated_at` | timestamp | Last change | UTC | `VoiceService.updateSettings` |

### VoiceSession

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `voice_session.id` | uuid | Primary key | UUID v4 | `VoiceService.startSession` |
| `voice_session.user_id` | uuid | FK to user | Current profile | `VoiceService.startSession` |
| `voice_session.mode` | varchar(10) | Session type | `checkin`, `conversation`, `break` | `VoiceService.startSession` |
| `voice_session.duration_seconds` | int | Session length | ≥ 0 | `VoiceService.endSession` |
| `voice_session.stt_model` | varchar(20) | Whisper model used | `tiny`, `base`, `small` | `VoiceService.startSession` |
| `voice_session.tts_voice` | varchar(20) | Piper voice used | Voice ID | `VoiceService.startSession` |
| `voice_session.started_at` | timestamp | Start time | UTC | `VoiceService.startSession` |
| `voice_session.ended_at` | timestamp | End time | UTC | `VoiceService.endSession` |

## Voice Models

| Model | Size | RAM | Quality | Use Case |
|---|---|---|---|---|
| Whisper tiny | ~39 MB | 1 GB | Basic | Quick check-ins |
| Whisper base | ~74 MB | 2 GB | Good | Conversations |
| Whisper small | ~244 MB | 4 GB | Better | Long sessions |
| Piper voice | ~50 MB | 1 GB | Natural | TTS output |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `speed` | 0.5–2.0 | `GHC-CORE-001` |
| `wakeword_sensitivity` | 0.0–1.0 | `GHC-CORE-001` |
| `language` | `es` or `en` | `GHC-CORE-001` |
| `voice_id` | Valid Piper voice ID | `GHC-CORE-001` |
| Consent | `voice-processing` must be granted | `GHC-CORE-003` |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE voice_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stt_enabled BOOLEAN NOT NULL DEFAULT false,
    tts_enabled BOOLEAN NOT NULL DEFAULT false,
    voice_id VARCHAR(50) NOT NULL DEFAULT 'es_MX-claude',
    speed DECIMAL(3,1) NOT NULL DEFAULT 1.0 CHECK (speed BETWEEN 0.5 AND 2.0),
    language VARCHAR(5) NOT NULL DEFAULT 'es' CHECK (language IN ('es','en')),
    wakeword_enabled BOOLEAN NOT NULL DEFAULT false,
    wakeword_sensitivity DECIMAL(3,2) NOT NULL DEFAULT 0.5 CHECK (wakeword_sensitivity BETWEEN 0.0 AND 1.0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id)
);

CREATE TABLE voice_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mode VARCHAR(10) NOT NULL CHECK (mode IN ('checkin','conversation','break')),
    duration_seconds INT NOT NULL DEFAULT 0,
    stt_model VARCHAR(20),
    tts_voice VARCHAR(50),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ
);

CREATE INDEX idx_voice_sessions_user_date ON voice_sessions(user_id, started_at DESC);
```

## Retention

- **Settings**: Profile lifetime
- **Sessions**: 30 days (operational)
- **Temp audio files**: Deleted immediately after STT (configurable)
- **On profile deletion**: Cascade delete

## Privacy Guarantees

| Guarantee | Implementation |
|---|---|
| No always-on listening | Audio only on explicit action or wake word (opt-in) |
| Local processing | Whisper.cpp, Piper run locally |
| Temp audio auto-deleted | Configurable, default immediate |
| `voice-processing` consent | Separate, revocable, defaults denied |
| Text always available | Every voice feature has text equivalent |

## Open Questions

- Store STT confidence scores?
- Voice activity detection (VAD) settings per user?
- Custom wake word training?