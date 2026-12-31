> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** data-classification · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Data Classification
owner: security-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Data Classification

What data Gentle Health Care handles, where it lives, how it's protected, and who can access it.

## Classification Levels

| Level | Label | Description | Examples |
|---|---|---|---|
| **L1** | Public | No sensitivity, can be shared | App version, public documentation, license |
| **L2** | Internal | Operational, not sensitive | Config defaults, feature flags, anonymized metrics |
| **L3** | Confidential | Personal but non-clinical | Display name, timezone, work hours, preferences |
| **L4** | Sensitive | Emotional/health-related | Check-ins, stress logs, reflections, conversations |
| **L5** | Restricted | Highest protection | Crisis logs, safety assessments, encryption keys |

## Data Inventory

### L3 - Confidential (Personal, Non-Clinical)

| Data Element | Source | Storage | Encryption | Retention | Access |
|---|---|---|---|---|---|
| `UserProfile.id` (UserId) | Onboarding | PostgreSQL `users` | pgcrypto | Profile lifetime | Services, User |
| `UserProfile.displayName` | Onboarding | PostgreSQL `users` | pgcrypto | Profile lifetime | Services, User |
| `UserProfile.email` | Onboarding (optional) | PostgreSQL `users` | pgcrypto | Profile lifetime | Services, User |
| `UserPreferences` | Settings | Engram | Engram encryption | Profile lifetime | Services, User |
| `ConfigProtocolos` | Settings | PostgreSQL `config_protocols` | pgcrypto | Until changed | Services, User |
| `PreferenciasRetencion` | Settings | PostgreSQL `retention_policies` | pgcrypto | Until changed | Services, User |
| `Notifications config` | Settings | Engram / Config file | Engram/FS | Profile lifetime | Services, User |

### L4 - Sensitive (Emotional/Health Data)

| Data Element | Source | Storage | Encryption | Retention | Access |
|---|---|---|---|---|---|
| `CheckIn.emotionalState` | GH-F02 | PostgreSQL `check_ins` | pgcrypto | Per retention policy | Services, User |
| `CheckIn.energyLevel` | GH-F02 | PostgreSQL `check_ins` | pgcrypto | Per retention policy | Services, User |
| `CheckIn.stressLevel` | GH-F02 | PostgreSQL `check_ins` | pgcrypto | Per retention policy | Services, User |
| `CheckIn.tags` | GH-F02 | PostgreSQL `check_ins` | pgcrypto | Per retention policy | Services, User |
| `CheckIn.notes` | GH-F02 | PostgreSQL `check_ins` | pgcrypto | Per retention policy | Services, User |
| `StressLog.level` | GH-F03 | PostgreSQL `stress_logs` | pgcrypto | Per retention policy | Services, User |
| `StressLog.triggers` | GH-F03 | PostgreSQL `stress_logs` | pgcrypto | Per retention policy | Services, User |
| `StressLog.context` | GH-F03 | PostgreSQL `stress_logs` | pgcrypto | Per retention policy | Services, User |
| `BreakSession` | GH-F04 | PostgreSQL `break_sessions` | pgcrypto | Per retention policy | Services, User |
| `ImpostorExercise` | GH-F07 | PostgreSQL `impostor_exercises` | pgcrypto | Per retention policy | Services, User |
| `Reflection.content` | GH-F08 | PostgreSQL `reflections` | pgcrypto | Per retention policy | Services, User |
| `Conversation messages` | GH-F06 | PostgreSQL `conversations` | pgcrypto | Per retention policy | Services, User |
| `BurnoutRiskAssessment` | GH-F09 | PostgreSQL `burnout_assessments` | pgcrypto | Per retention policy | Services, User |
| `PersonalInsights` | GH-F11 | PostgreSQL `insights` | pgcrypto | Per retention policy | Services, User |

### L5 - Restricted (Crisis/Safety/Keys)

| Data Element | Source | Storage | Encryption | Retention | Access |
|---|---|---|---|---|---|
| `SafetyProtocol.trigger` | GH-F12 | PostgreSQL `safety_events` | pgcrypto + app-layer | 7 years (legal) | Safety service, User |
| `SafetyProtocol.assessment` | GH-F12 | PostgreSQL `safety_events` | pgcrypto + app-layer | 7 years | Safety service, User |
| `SafetyProtocol.response` | GH-F12 | PostgreSQL `safety_events` | pgcrypto + app-layer | 7 years | Safety service, User |
| `Encryption keys` | System | OS keyring / Env | Hardware/OS | Rotation policy | System only |
| `Database credentials` | System | `.env` (file perms 600) | File perms | Rotation policy | App process only |
| `Ollama API` | System | localhost only | Network binding | N/A | App process only |
| `Engram socket` | System | Unix socket (perms 600) | FS perms | N/A | App process only |

## Storage Mapping

```mermaid
flowchart TD
    subgraph PG["PostgreSQL (pgcrypto encrypted columns)"]
        U[Users\nL3: id, name, email]
        CI[Check-ins\nL4: emotional, energy, stress, tags, notes]
        SL[Stress Logs\nL4: level, triggers, context]
        BS[Break Sessions\nL4: type, duration, timestamps]
        IE[Impostor Exercises\nL4: type, prompt, response]
        RF[Reflections\nL4: type, content]
        CV[Conversations\nL4: messages, timestamps]
        BA[Burnout Assessments\nL4: risk level, indicators]
        PI[Personal Insights\nL4: trends, patterns]
        CP[Config Protocols\nL3: protocol, config]
        RP[Retention Policies\nL3: type, policy, duration]
        SE[Safety Events\nL5: trigger, assessment, response]
        CT[Consents\nL3: type, status, dates]
    end
    
    subgraph EG["Engram (Encrypted Memory)"]
        PR[Preferences\nL3: all user preferences]
        NM[Non-clinical Memories\nL3: authorized facts]
    end
    
    subgraph FS["Local Filesystem"]
        CF[Config files\nL3: JSON/TOML configs]
        BK[Encrypted Backups\nL4/L5: full snapshots]
        LG[Logs\nL2: technical only, scrubbed]
        MD[RAG Documents\nL1: public/licensed content]
    end
    
    subgraph MEM["Memory (Runtime)"]
        EK[Encryption Keys\nL5: never persisted]
        DBC[DB Credentials\nL5: from .env]
    end
    
    style PG fill:#FFEBEE,stroke:#B3261E,stroke-width:2px
    style EG fill:#FFF3E0,stroke:#E65100,stroke-width:2px
    style FS fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px
    style MEM fill:#F3E5F5,stroke:#6A1B9A,stroke-width:2px
```

## Protection Requirements by Level

| Requirement | L1 Public | L2 Internal | L3 Confidential | L4 Sensitive | L5 Restricted |
|---|---|---|---|---|---|
| Encryption at rest | Optional | Optional | **Required** (pgcrypto/Engram) | **Required** (pgcrypto) | **Required** (pgcrypto + app-layer) |
| Encryption in transit | N/A (local) | N/A (local) | **Required** (TLS localhost) | **Required** (TLS localhost) | **Required** (TLS + mutual auth) |
| Access logging | No | Optional | **Required** (audit trail) | **Required** (audit trail) | **Required** (immutable audit) |
| Backup encryption | Optional | Optional | **Required** | **Required** | **Required** (separate key) |
| Deletion verification | No | No | **Required** | **Required** | **Required** (cryptographic proof) |
| Retention policy | N/A | Configurable | User-configurable | User-configurable | Legal minimum (7 years) |
| Export allowed | Yes | Yes | Yes (user request) | Yes (user request) | No (legal hold) |
| Developer access | Yes | Yes | No (prod) | No (prod) | No (prod) |

## Data Flow Boundaries

```mermaid
flowchart LR
    subgraph User["User Device"]
        UI[UI Layer\nL3/L4 read/write]
        SV[Services\nL3/L4/L5 process]
        PG[(PostgreSQL\nL3/L4/L5 encrypted)]
        EG[(Engram\nL3 encrypted)]
        FS[Filesystem\nL1-L4]
    end
    
    UI -->|L3/L4| SV
    SV -->|L3/L4/L5| PG
    SV -->|L3| EG
    SV -->|L1-L4| FS
    
    classDef boundary fill:#FFEBEE,stroke:#B3261E,stroke-width:3px;
    class User boundary;
```

**No data crosses the device boundary** (ADR-001). All sidecars bind `127.0.0.1` only.

## Consent Mapping

| Data Category | Consent Required | Consent ID | Revocation Effect |
|---|---|---|---|
| Profile (L3) | Implicit (profile creation) | N/A | Profile deletion |
| Preferences (L3) | Explicit onboarding | `preferences` | Feature degradation |
| Check-ins (L4) | Explicit onboarding | `emotional-data` | Block new writes |
| Stress logs (L4) | Explicit onboarding | `emotional-data` | Block new writes |
| Conversations (L4) | Explicit onboarding | `conversation-history` | Block new writes |
| Reflections (L4) | Explicit onboarding | `emotional-data` | Block new writes |
| Breaks (L4) | Explicit onboarding | `wellness-activity` | Block new writes |
| Voice audio (L4) | Explicit per-use | `voice-processing` | Delete temp files |
| RAG personalization (L4) | Explicit opt-in | `rag-personalization` | Exclude from context |
| Safety events (L5) | Legal obligation | N/A (mandatory) | Cannot revoke |

## Retention & Deletion

| Data Category | Default Retention | User Configurable | Deletion Scope |
|---|---|---|---|
| Profile (L3) | Profile lifetime | No | Profile deletion |
| Preferences (L3) | Profile lifetime | Yes | Profile deletion / reset |
| Check-ins (L4) | 2 years | Yes (30 days - 7 years) | Per record / bulk / profile |
| Stress logs (L4) | 2 years | Yes (30 days - 7 years) | Per record / bulk / profile |
| Conversations (L4) | 1 year | Yes (30 days - 5 years) | Per session / bulk / profile |
| Reflections (L4) | 3 years | Yes (30 days - 10 years) | Per record / bulk / profile |
| Breaks (L4) | 1 year | Yes (30 days - 5 years) | Per record / bulk / profile |
| Safety events (L5) | 7 years (legal) | No | Profile deletion (anonymized) |
| Backups (L4/L5) | 30 days rolling | No | Auto-expire / profile deletion |

## Open Questions

- Exact pgcrypto column encryption schema (which columns use deterministic vs random IV)
- Key rotation strategy for pgcrypto (per-column? master key rotation?)
- Engram encryption: symmetric key derivation from user password? Hardware-backed?
- Backup encryption: separate key per backup? Key escrow for recovery?
- Whether L5 safety events should be exportable (legal/ethical tension)
- Data minimization: auto-delete old L4 data when retention expires (cron job design)
- Anonymization vs deletion for analytics (if user consents to analytics)

---

Fin del data-classification v0.1
