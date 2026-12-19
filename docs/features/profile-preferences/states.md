---
title: Profile & Preferences — States
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Profile & Preferences States

## Entity: User (Profile)

```mermaid
stateDiagram-v2
    [*] --> onboarding: First launch
    onboarding --> privacy: Step 1 - Privacy consent
    privacy --> profile: Step 2 - Profile info
    profile --> checkin: Step 3 - Initial check-in (optional)
    checkin --> notifications: Step 4 - Notification config (optional)
    notifications --> model: Step 5 - Model selection (optional)
    model --> active: Onboarding complete
    active --> active: Preferences updated
    active --> locked: App lock engaged (optional)
    locked --> active: Unlock (PIN/biometric/OS)
    active --> deleted: User requests profile deletion
    deleted --> [*]
    
    note right of onboarding
        5-step flow.
        Can skip optional steps.
        Privacy step mandatory.
    end note
    
    note right of active
        Normal operation.
        All features available per consents.
    end note
    
    note right of locked
        App-level lock (if enabled).
        Requires PIN/biometric.
        OS lock also works.
    end note
    
    note right of deleted
        Irreversible.
        Cascades to all stores.
        Returns to onboarding.
    end note
```

## Entity: Consent

```mermaid
stateDiagram-v2
    [*] --> granted: Default (onboarding) or user grants
    granted --> revoked: User toggles off in Settings
    revoked --> granted: User toggles on in Settings
    granted --> [*]: Profile deleted
    revoked --> [*]: Profile deleted
    
    note right of granted
        Feature enabled.
        New data can be written.
    end note
    
    note right of revoked
        Feature disabled for NEW writes.
        Existing data retained per retention.
        UI shows "Enable in Settings" prompts.
    end note
```

## Entity: RetentionPolicy

```mermaid
stateDiagram-v2
    [*] --> active: Created (default or user-set)
    active --> pending_deletion: Cron finds expired records
    pending_deletion --> active: Expired records purged
    active --> [*]: Profile deleted
    
    note right of active
        Normal operation.
        Records within window.
    end note
    
    note right of pending_deletion
        Cleanup job running.
        Records past retention deleted.
    end note
```

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| User | `onboarding` | `active` | All required steps done | Privacy consent granted | `UserService.completeOnboarding` |
| User | `active` | `locked` | App lock timeout / manual lock | App lock enabled | `SecurityService.lock` |
| User | `locked` | `active` | Correct PIN/biometric / OS unlock | Valid credentials | `SecurityService.unlock` |
| User | `active` | `deleted` | User confirms deletion | Types "DELETE" | `UserService.deleteProfile` |
| Consent | `granted` | `revoked` | User toggles off | Consent exists | `ConsentService.revoke` |
| Consent | `revoked` | `granted` | User toggles on | Consent exists | `ConsentService.grant` |
| RetentionPolicy | `active` | `pending_deletion` | Daily cron finds expired | Records past retention | `RetentionService.cron` |
| RetentionPolicy | `pending_deletion` | `active` | Cleanup complete | All expired purged | `RetentionService.cron` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No profile recovery** | Deletion irreversible; no undo | Info (by design) |
| **Preferences consent implicit** | Cannot revoke without profile deletion | Medium |
| **Single profile only** | ADR-003: no multi-user | Info (by design) |
| **App lock optional** | OS lock primary; app lock defense in depth | Low |

## Related States

- **All features**: Gate on consents (`emotional-data`, `conversation-history`, etc.)
- **DataManagement**: Retention policies drive cleanup
- **Export/Delete**: Consent status affects availability
- **SafetyProtocol**: Mandatory logging bypasses consent