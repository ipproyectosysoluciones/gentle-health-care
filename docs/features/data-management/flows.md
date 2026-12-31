---
title: Data Management — Flows
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Data Management Flows

## View Data Overview

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as SettingsPrivacy
    participant UserService as UserService
    participant DataService as DataManagementService
    participant DB as PostgreSQL
    participant EG as Engram
    
    U->>UI: Opens Settings → Privacy
    UI->>UserService: getProfile(userId)
    UI->>DataService: getDataOverview(userId)
    par Parallel
        DataService->>DB: COUNT(*) FROM check_ins WHERE user_id=?
        DataService->>DB: COUNT(*) FROM stress_logs WHERE user_id=?
        DataService->>DB: COUNT(*) FROM conversations WHERE user_id=?
        DataService->>DB: COUNT(*) FROM reflections WHERE user_id=?
        DataService->>DB: COUNT(*) FROM break_sessions WHERE user_id=?
        DataService->>DB: COUNT(*) FROM impostor_exercises WHERE user_id=?
        DataService->>DB: COUNT(*) FROM burnout_assessments WHERE user_id=?
        DataService->>DB: COUNT(*) FROM safety_events WHERE user_id=?
        DataService->>EG: Get preferences size
    end
    DB-->>DataService: Counts per category
    EG-->>DataService: Preferences size
    DataService-->>UI: DataOverview {categories: [{name, count, size, retention}]}
    UI-->>U: Renders data dashboard with counts, sizes, retention info
```

## Export Data

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as ExportDialog
    participant DataService as DataManagementService
    participant DB as PostgreSQL
    participant EG as Engram
    participant FS as Filesystem
    
    U->>UI: Clicks "Export Data"
    UI->>U: Shows category checkboxes + format selector (JSON/CSV)
    U->>UI: Selects categories, chooses JSON, clicks "Export"
    UI->>DataService: exportData(userId, {categories, format})
    DataService->>DataService: Check consent for each category
    alt All consents granted
        par Parallel fetch
            DataService->>DB: SELECT * FROM check_ins WHERE user_id=?
            DataService->>DB: SELECT * FROM stress_logs WHERE user_id=?
            DataService->>DB: SELECT * FROM conversations WHERE user_id=?
            DataService->>DB: SELECT * FROM reflections WHERE user_id=?
            DataService->>DB: SELECT * FROM break_sessions WHERE user_id=?
            DataService->>DB: SELECT * FROM impostor_exercises WHERE user_id=?
            DataService->>DB: SELECT * FROM burnout_assessments WHERE user_id=?
            DataService->>DB: SELECT * FROM safety_events WHERE user_id=?
            DataService->>EG: Get preferences
            DataService->>DB: SELECT * FROM consents WHERE user_id=?
            DataService->>DB: SELECT * FROM retention_policies WHERE user_id=?
        end
        DB-->>DataService: Data per category
        EG-->>DataService: Preferences
        DataService->>DataService: Serialize to JSON
        DataService->>FS: Write to %DATA%/exports/export-{timestamp}.json
        DataService->>DB: INSERT INTO export_logs
        DataService-->>UI: {filePath, recordCount}
        UI-->>U: "Export saved to exports/export-20261127.json" + open folder
    else Consent denied for category
        DataService-->>UI: GHC-CORE-003 (with category name)
        UI-->>U: "Cannot export [category]: consent required"
    end
```

## Delete Category Data

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as DataCategoriesSettings
    participant DataService as DataManagementService
    participant DB as PostgreSQL
    participant EG as Engram
    
    U->>UI: Opens Data Categories
    U->>UI: Clicks "Delete" on "Check-ins"
    UI->>U: Confirmation dialog: "Delete ALL check-ins? This cannot be undone."
    U->>UI: Confirms
    UI->>DataService: deleteCategory(userId, "check_ins")
    DataService->>DataService: Check consent:emotional-data (for audit)
    DataService->>DB: DELETE FROM check_ins WHERE user_id=?
    DataService->>DB: INSERT INTO deletion_logs (scope='category', categories=['check_ins'])
    DataService-->>UI: {deletedCount}
    UI-->>U: "Deleted 42 check-ins"
```

## Complete Profile Deletion

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as SettingsPrivacy
    participant DataService as DataManagementService
    participant DB as PostgreSQL
    participant EG as Engram
    participant FS as Filesystem
    participant Backup as BackupService
    
    U->>UI: Clicks "Delete my profile and all data"
    UI->>U: Warning: "This permanently deletes EVERYTHING. Type 'DELETE' to confirm."
    U->>UI: Types "DELETE", confirms
    UI->>DataService: deleteProfile(userId)
    DataService->>DB: BEGIN TRANSACTION
    par Parallel delete
        DataService->>DB: DELETE FROM check_ins WHERE user_id=?
        DataService->>DB: DELETE FROM stress_logs WHERE user_id=?
        DataService->>DB: DELETE FROM conversations WHERE user_id=?
        DataService->>DB: DELETE FROM reflections WHERE user_id=?
        DataService->>DB: DELETE FROM break_sessions WHERE user_id=?
        DataService->>DB: DELETE FROM impostor_exercises WHERE user_id=?
        DataService->>DB: DELETE FROM burnout_assessments WHERE user_id=?
        DataService->>DB: DELETE FROM safety_events WHERE user_id=? (anonymize per legal)
        DataService->>DB: DELETE FROM consents WHERE user_id=?
        DataService->>DB: DELETE FROM retention_policies WHERE user_id=?
        DataService->>DB: DELETE FROM users WHERE id=?
        DataService->>EG: Delete all memories for user
        DataService->>FS: Delete config.json, backups, exports
        DataService->>Backup: Delete backup files for user
    end
    DataService->>DB: INSERT INTO deletion_logs (scope='profile', records_deleted=X)
    DataService->>DB: COMMIT
    DataService-->>UI: Success
    UI-->>U: "Profile and all data deleted" → Returns to onboarding
```

## Automated Retention Cleanup (Daily Cron)

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Daily Cron (02:00)
    participant Retention as RetentionService
    participant DB as PostgreSQL
    participant EG as Engram
    
    Cron->>Retention: runRetentionCleanup()
    Retention->>DB: SELECT * FROM retention_policies WHERE status='active'
    DB-->>Retention: Policies[]
    loop For each policy
        Retention->>Retention: Calculate cutoff = now() - retention_days
        Retention->>DB: DELETE FROM {table} WHERE user_id=? AND created_at < cutoff
        Retention->>DB: UPDATE retention_policies SET status='active' WHERE id=?
    end
    Retention->>EG: Cleanup expired preferences (if any)
    Retention-->>Cron: Cleanup complete
```

## Create Backup

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as StorageSettings
    participant Backup as BackupService
    participant DB as PostgreSQL
    participant EG as Engram
    participant FS as Filesystem
    
    U->>UI: Clicks "Create backup"
    UI->>Backup: createBackup(userId)
    Backup->>Backup: Generate encryption key (AES-256-GCM)
    par Parallel dump
        Backup->>DB: pg_dump --data-only --table=* (user's tables)
        Backup->>EG: Export all memories for user
        Backup->>FS: Copy config.json, .env (secrets redacted)
    end
    Backup->>Backup: Encrypt archive with key
    Backup->>Backup: Write to %DATA%/backups/backup-{timestamp}.enc
    Backup->>DB: INSERT INTO backups (status='completed', file_path, file_size)
    Backup->>FS: Write key to OS keyring (or user password derived)
    Backup-->>UI: {filePath, size}
    UI-->>U: "Backup created: backup-20261127.enc (45 MB)"
```

## Restore Backup

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as StorageSettings
    participant Backup as BackupService
    participant DB as PostgreSQL
    participant EG as Engram
    participant FS as Filesystem
    
    U->>UI: Selects backup file, clicks "Restore"
    UI->>U: Warning: "This OVERWRITES all current data. Continue?"
    U->>UI: Confirms
    UI->>Backup: restoreBackup(userId, backupId)
    Backup->>DB: Get backup record
    Backup->>FS: Read encrypted backup file
    Backup->>Backup: Decrypt with key from OS keyring
    Backup->>Backup: Verify checksum
    Backup->>DB: TRUNCATE user's tables CASCADE
    Backup->>DB: Restore pg_dump data
    Backup->>EG: Import memories
    Backup->>FS: Restore config.json
    Backup->>DB: UPDATE backups SET status='verified' WHERE id=?
    Backup-->>UI: Success
    UI-->>U: "Backup restored successfully. App will restart."
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Export consent denied | GHC-CORE-003 | "Enable consent for [category] to export" |
| Delete safety events | GHC-CORE-003 | "Safety events cannot be deleted (legal requirement)" |
| Backup encryption failed | GHC-BKP-802 | "Backup encryption failed. Try again." |
| Backup decryption failed | GHC-BKP-804 | "Cannot decrypt backup. Wrong key or corrupted file." |
| Restore version mismatch | GHC-BKP-803 | "Backup from different app version. May not restore completely." |
| Profile delete failed | GHC-CORE-006 | "Could not delete profile. Please try again." |
| Retention cleanup error | GHC-DB-101 | (Logged, silent to user) |