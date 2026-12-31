---
title: Data Management — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/user-repository.ts
verified: 2df65ed
status: draft
---

# Data Management Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CONSENT : grants
    USER ||--o{ RETENTION_POLICY : configures
    USER ||--o{ BACKUP : creates
    USER ||--o{ EXPORT_LOG : generates
    USER ||--o{ DELETION_LOG : requests
    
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
    
    BACKUP {
        uuid id PK
        uuid user_id FK
        varchar(50) file_path
        bigint file_size
        varchar(10) status
        timestamp created_at
        timestamp completed_at
    }
    
    EXPORT_LOG {
        uuid id PK
        uuid user_id FK
        varchar(10) format
        text[] categories
        int record_count
        timestamp created_at
    }
    
    DELETION_LOG {
        uuid id PK
        uuid user_id FK
        varchar(20) scope
        text[] categories
        int records_deleted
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
```

## Data Dictionary

### Consent

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `consent.id` | uuid | Primary key | UUID v4 | `ConsentService.grant` |
| `consent.user_id` | uuid | FK to user | Current profile | `ConsentService.grant` |
| `consent.type` | varchar(30) | Consent category | `emotional-data`, `conversation-history`, `voice-processing`, `analytics`, `rag-personalization`, `preferences` | `ConsentService.grant` |
| `consent.status` | varchar(10) | Current state | `granted`, `revoked` | `ConsentService.revoke` |
| `consent.granted_at` | timestamp | When granted | UTC | `ConsentService.grant` |
| `consent.revoked_at` | timestamp | When revoked | UTC, nullable | `ConsentService.revoke` |

### RetentionPolicy

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `retention_policy.id` | uuid | Primary key | UUID v4 | `RetentionService.update` |
| `retention_policy.user_id` | uuid | FK to user | Current profile | `RetentionService.update` |
| `retention_policy.data_type` | varchar(30) | Data category | `check_ins`, `stress_logs`, `conversations`, `reflections`, `break_sessions`, `impostor_exercises`, `burnout_assessments`, `safety_events` | `RetentionService.update` |
| `retention_policy.retention_days` | int | Days to retain | Per category min/max | `RetentionService.update` |
| `retention_policy.status` | varchar(10) | Policy state | `active`, `pending_deletion` | `RetentionService.cron` |
| `retention_policy.updated_at` | timestamp | Last change | UTC | `RetentionService.update` |

### Backup

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `backup.id` | uuid | Primary key | UUID v4 | `BackupService.create` |
| `backup.user_id` | uuid | FK to user | Current profile | `BackupService.create` |
| `backup.file_path` | varchar(50) | Encrypted backup path | Relative to data dir | `BackupService.create` |
| `backup.file_size` | bigint | Size in bytes | > 0 | `BackupService.create` |
| `backup.status` | varchar(10) | Backup state | `creating`, `completed`, `failed`, `verified` | `BackupService` |
| `backup.created_at` | timestamp | Start time | UTC | `BackupService.create` |
| `backup.completed_at` | timestamp | Completion | UTC, nullable | `BackupService.complete` |

### ExportLog

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `export_log.id` | uuid | Primary key | UUID v4 | `DataManagementService.export` |
| `export_log.user_id` | uuid | FK to user | Current profile | `DataManagementService.export` |
| `export_log.format` | varchar(10) | Export format | `json`, `csv` | `DataManagementService.export` |
| `export_log.categories` | text[] | Included categories | Subset of data types | `DataManagementService.export` |
| `export_log.record_count` | int | Total records | ≥ 0 | `DataManagementService.export` |
| `export_log.created_at` | timestamp | Export time | UTC | `DataManagementService.export` |

### DeletionLog

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `deletion_log.id` | uuid | Primary key | UUID v4 | `DataManagementService.delete` |
| `deletion_log.user_id` | uuid | FK to user | Current profile | `DataManagementService.delete` |
| `deletion_log.scope` | varchar(20) | Deletion scope | `category`, `profile` | `DataManagementService.delete` |
| `deletion_log.categories` | text[] | Deleted categories | Data types | `DataManagementService.delete` |
| `deletion_log.records_deleted` | int | Count deleted | ≥ 0 | `DataManagementService.delete` |
| `deletion_log.created_at` | timestamp | Deletion time | UTC | `DataManagementService.delete` |

## PostgreSQL Schema (Planned)

```sql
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

CREATE TABLE backups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'creating' CHECK (status IN ('creating','completed','failed','verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);

CREATE TABLE export_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    format VARCHAR(10) NOT NULL CHECK (format IN ('json','csv')),
    categories TEXT[] NOT NULL,
    record_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE deletion_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scope VARCHAR(20) NOT NULL CHECK (scope IN ('category','profile')),
    categories TEXT[] NOT NULL,
    records_deleted INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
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

## Open Questions

- Backup encryption key management (user password vs hardware key)?
- Incremental backups?
- Export streaming for large datasets?
- Verification of backup integrity on restore?