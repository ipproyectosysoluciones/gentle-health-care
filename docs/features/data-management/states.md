---
title: Data Management — States
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Data Management States

## Entity: Consent

```mermaid
stateDiagram-v2
    [*] --> granted: User grants consent (onboarding or settings)
    granted --> revoked: User revokes in Settings
    revoked --> granted: User re-grants in Settings
    granted --> [*]: Profile deleted
    revoked --> [*]: Profile deleted
    
    note right of granted
        Consent active.
        Related features enabled.
        New data can be written.
    end note
    
    note right of revoked
        Consent inactive.
        Related features disabled for NEW writes.
        Existing data retained per retention policy.
    end note
```

## Entity: RetentionPolicy

```mermaid
stateDiagram-v2
    [*] --> active: Policy created (default or user-set)
    active --> pending_deletion: Cron finds expired records
    pending_deletion --> active: Expired records deleted
    active --> [*]: Profile deleted
    
    note right of active
        Normal operation.
        Records within retention window.
    end note
    
    note right of pending_deletion
        Deletion job running.
        Records past retention being purged.
    end note
```

## Entity: Backup

```mermaid
stateDiagram-v2
    [*] --> creating: BackupService.create() starts
    creating --> completed: Encryption + write successful
    creating --> failed: Error during creation
    completed --> verified: Integrity check passes
    failed --> [*]: User retries
    verified --> [*]: Backup ready for restore
```

## Entity: ExportLog / DeletionLog

Immutable audit records — no state machine.

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| Consent | `granted` | `revoked` | User toggles off in Settings | Consent exists | `ConsentService.revoke` |
| Consent | `revoked` | `granted` | User toggles on in Settings | Consent exists | `ConsentService.grant` |
| RetentionPolicy | `active` | `pending_deletion` | Daily cron finds expired | Records past retention | `RetentionService.cron` |
| RetentionPolicy | `pending_deletion` | `active` | Deletion complete | All expired purged | `RetentionService.cron` |
| Backup | `creating` | `completed` | Write + encrypt success | File written | `BackupService.create` |
| Backup | `creating` | `failed` | Any error | Error caught | `BackupService.create` |
| Backup | `completed` | `verified` | Integrity check OK | Checksum matches | `BackupService.verify` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **Consent revocation doesn't delete existing data** | By design; data retained per policy | Info |
| **No consent expiration** | Consents don't auto-expire | Low |
| **Backup verification manual** | No auto-verify on create | Medium |

## Related States

- **Profile**: Profile deletion cascades to all consents, policies, backups
- **Data categories**: Each category's retention drives `pending_deletion`
- **Safety events**: Cannot be deleted via user action (legal hold)