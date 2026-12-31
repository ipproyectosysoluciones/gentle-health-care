---
title: Data Management (GH-F13)
owner: feature-team
sources:
  - apps/desktop/src/SettingsPrivacy.tsx
  - packages/core/src/services/user-service.ts
verified: 2df65ed
status: draft
---

# Data Management (GH-F13)

User control over personal data: view, export, delete, backup, retention configuration. Implements privacy by design, consent management, and verifiable deletion.

## Purpose

- Transparent view of all stored data categories
- Export personal data in documented format
- Granular and complete deletion with verification
- Configure retention policies per data type
- Encrypted backup and restore
- Consent management (grant/revoke)

## Main Use Cases

1. **Data dashboard**: View what's stored (counts, date ranges, sizes)
2. **Export**: JSON export of all or selected data categories
3. **Selective delete**: Remove specific records (check-in, conversation, etc.)
4. **Complete deletion**: Delete profile + all associated data (PostgreSQL, Engram, files, backups)
5. **Retention config**: Set auto-delete timelines per data type
6. **Backup**: Create encrypted backup, restore from backup
7. **Consent management**: Toggle consents, see impact

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Privacy["SettingsPrivacy.tsx\nConsents + data overview"]
        Storage["StorageSettings.tsx\nRetention + backup/restore"]
        Categories["DataCategoriesSettings.tsx\nPer-category view + delete"]
        Export["ExportDialog.tsx\nFormat + category selection"]
        CLI["export.ts\nCLI: --format json --output"]
    end
    
    subgraph Core["@ghc/core"]
        UserService["UserService\nProfile + consent management"]
        DataService["DataManagementService\nExport + delete orchestration"]
        Retention["RetentionService\nPolicy enforcement + cron"]
        Backup["BackupService\nEncrypt + decrypt + verify"]
    end
    
    subgraph Stores["Data Stores"]
        PG[(PostgreSQL\nAll L4/L5 data)]
        EG[(Engram\nL3 preferences)]
        FS[Filesystem\nConfig, backups, logs]
    end
    
    UI -->|User actions| UserService
    UI -->|Export/Delete| DataService
    UI -->|Retention/Backup| Retention
    UI -->|Backup/Restore| Backup
    UserService -->|Consents| PG
    DataService -->|Query/Delete| PG
    DataService -->|Delete| EG
    DataService -->|Delete| FS
    Retention -->|Cron delete| PG
    Retention -->|Cron delete| EG
    Backup -->|Encrypt| PG
    Backup -->|Encrypt| EG
    Backup -->|Encrypt| FS
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style Stores fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `UserService` | Profile CRUD, consent grant/revoke, consent status | `packages/core/src/services/user-service.ts` |
| `DataManagementService` | Export (all/category), selective delete, complete deletion | (planned) |
| `RetentionService` | Daily cron: delete expired per policy | (planned) |
| `BackupService` | Create/restore encrypted backups | (planned) |
| `SettingsPrivacy` | Consent toggles, data overview | `apps/desktop/src/SettingsPrivacy.tsx` |
| `StorageSettings` | Retention config, backup/restore UI | `apps/desktop/src/StorageSettings.tsx` |
| `DataCategoriesSettings` | Per-category: view counts, delete category | `apps/desktop/src/DataCategoriesSettings.tsx` |
| `export` CLI | `--format json|csv --categories --output` | `apps/cli/src/commands/export.ts` |

## Data Categories (User-Facing)

| Category | Tables | Retention Default | Consent |
|---|---|---|---|
| Check-ins | `check_ins` | 730 days | `emotional-data` |
| Stress logs | `stress_logs` | 730 days | `emotional-data` |
| Conversations | `conversations`, `messages` | 365 days | `conversation-history` |
| Reflections | `reflections` | 1095 days | `emotional-data` |
| Break sessions | `break_sessions` | 365 days | `wellness-activity` |
| Impostor exercises | `impostor_exercises` | 365 days | `emotional-data` |
| Burnout assessments | `burnout_assessments` | 1095 days | `emotional-data` |
| Safety events | `safety_events` | 2555 days (7 years) | Mandatory |
| Preferences | Engram + `users.preferences` | Profile lifetime | `preferences` |

## Export Format (JSON)

```json
{
  "version": 1,
  "exportedAt": "2026-11-27T10:30:00Z",
  "profile": { "displayName": "Alex", "role": "Engineer", ... },
  "checkIns": [...],
  "stressLogs": [...],
  "conversations": [...],
  "reflections": [...],
  "breakSessions": [...],
  "impostorExercises": [...],
  "burnoutAssessments": [...],
  "safetyEvents": [...],
  "preferences": {...},
  "consents": {...},
  "retentionPolicies": {...}
}
```

## Depends on / used by

- **Uses**: All repositories, Engram, Filesystem, Encryption keys, Consent system
- **Used by**: Settings UI, CLI, Compliance (GDPR-style), Backup verification

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0002](../../adr/0002-context-memory-sensitive-data-separation.md), [0003](../../adr/0003-single-local-profile-per-install.md)