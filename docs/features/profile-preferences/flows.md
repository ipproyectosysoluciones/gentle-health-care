---
title: Profile & Preferences — Flows
owner: feature-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Profile & Preferences Flows

## Initial Onboarding (5 Steps)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as OnboardingFlow
    participant UserService as UserService
    participant Consent as ConsentService
    participant Prefs as PreferencesService
    participant DB as PostgreSQL
    participant EG as Engram
    
    U->>UI: Launches app for first time
    UI->>U: Step 1: Privacy — "Your data stays on your device"
    U->>UI: Clicks "I understand, continue"
    UI->>Consent: grant("privacy.policy:v1")
    Consent->>DB: INSERT consent (granted)
    
    UI->>U: Step 2: Profile — Name, Role, Timezone, Language
    U->>UI: Fills form, clicks "Continue"
    UI->>UserService: createProfile({displayName, role, timezone, language})
    UserService->>DB: INSERT user
    UserService->>EG: Save preferences
    DB-->>UserService: User
    EG-->>UserService: OK
    
    UI->>U: Step 3: Check-in — "How are you feeling?"
    alt User participates
        U->>UI: Energy: 7, Emotion: Good, Focus: 8
        UI->>CheckInService: createCheckIn(...)
        CheckInService->>DB: INSERT check_in
    else User skips
        UI->>UI: Continues
    end
    
    UI->>U: Step 4: Notifications — 6 toggles + Quiet hours
    U->>UI: Configures, clicks "Continue"
    UI->>Prefs: updatePreferences({notificationsEnabled, quietHoursStart, ...})
    Prefs->>EG: Save preferences
    Prefs->>Config: Write config.json
    
    UI->>U: Step 5: Model — Select LLM or "Download later"
    U->>UI: Selects "llama3.2:3b-instruct-q4_K_M"
    UI->>Prefs: updateLLMSettings({model})
    Prefs->>Config: Write config.json
    
    UI->>UserService: completeOnboarding()
    UserService->>DB: UPDATE user SET onboarding_complete=true
    UI-->>U: "Welcome to Gentle Health Care!" → Home dashboard
```

## Update Preferences

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as PreferencesSettings
    participant Prefs as PreferencesService
    participant EG as Engram
    participant Config as config.json
    participant Scheduler as NotificationScheduler
    
    U->>UI: Opens Settings → Preferences
    U->>UI: Changes "Break interval" from 90 to 60 minutes
    U->>UI: Clicks "Save"
    UI->>Prefs: updatePreferences({breakIntervalMinutes: 60})
    Prefs->>Prefs: Validate 15–480
    Prefs->>EG: Save preferences
    Prefs->>Config: Write config.json
    Prefs->>Scheduler: Reschedule break reminders (now every 60 min)
    Prefs-->>UI: Success
    UI-->>U: "Preferences updated"
```

## Consent Management

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as SettingsPrivacy
    participant Consent as ConsentService
    participant DB as PostgreSQL
    participant Features as FeatureFlags
    
    U->>UI: Opens Settings → Privacy
    U->>UI: Toggles "Conversation history" OFF
    UI->>Consent: revoke("conversation-history")
    Consent->>DB: UPDATE consents SET status='revoked', revoked_at=now WHERE user_id=? AND type='conversation-history'
    Consent-->>UI: Revoked
    UI->>Features: disableModule("emotionalCompanion")
    Features-->>UI: Module disabled
    UI-->>U: "Conversation history disabled. Companion chat unavailable."
    
    Note right of UI: CompanionChat shows "Enable conversation history consent in Settings"
    
    U->>UI: Toggles "Conversation history" ON
    UI->>Consent: grant("conversation-history")
    Consent->>DB: UPDATE consents SET status='granted', revoked_at=NULL WHERE user_id=? AND type='conversation-history'
    Consent-->>UI: Granted
    UI->>Features: enableModule("emotionalCompanion")
    UI-->>U: "Conversation history enabled. Companion chat available."
```

## Retention Policy Configuration

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as StorageSettings
    participant Retention as RetentionService
    participant DB as PostgreSQL
    participant Cron as DailyCron
    
    U->>UI: Opens Settings → Storage
    U->>UI: Changes "Check-ins retention" from 730 to 365 days
    U->>UI: Clicks "Save"
    UI->>Retention: updatePolicy({dataType: "check_ins", days: 365})
    Retention->>Retention: Validate 30–2555
    Retention->>DB: UPDATE retention_policies SET retention_days=365, updated_at=now WHERE user_id=? AND data_type='check_ins'
    Retention->>Cron: Next run will use new retention
    Retention-->>UI: Success
    UI-->>U: "Retention updated. Check-ins older than 1 year will be deleted."
```

## Profile Deletion (Complete)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as SettingsPrivacy
    participant DataMgmt as DataManagementService
    participant DB as PostgreSQL
    participant EG as Engram
    participant FS as Filesystem
    participant Backup as BackupService
    
    U->>UI: Clicks "Delete my profile and all data"
    UI->>U: Warning modal: "This PERMANENTLY deletes EVERYTHING. Type DELETE to confirm."
    U->>UI: Types "DELETE", clicks "Delete"
    UI->>DataMgmt: deleteProfile(userId)
    DataMgmt->>DB: BEGIN TRANSACTION
    par Parallel delete
        DataMgmt->>DB: DELETE FROM check_ins WHERE user_id=?
        DataMgmt->>DB: DELETE FROM stress_logs WHERE user_id=?
        DataMgmt->>DB: DELETE FROM conversations WHERE user_id=?
        DataMgmt->>DB: DELETE FROM reflections WHERE user_id=?
        DataMgmt->>DB: DELETE FROM break_sessions WHERE user_id=?
        DataMgmt->>DB: DELETE FROM impostor_exercises WHERE user_id=?
        DataMgmt->>DB: DELETE FROM burnout_assessments WHERE user_id=?
        DataMgmt->>DB: UPDATE safety_events SET user_id=NULL WHERE user_id=? (anonymize)
        DataMgmt->>DB: DELETE FROM consents WHERE user_id=?
        DataMgmt->>DB: DELETE FROM retention_policies WHERE user_id=?
        DataMgmt->>DB: DELETE FROM users WHERE id=?
        DataMgmt->>EG: Delete all memories for user
        DataMgmt->>FS: Delete config.json, backups, exports
        DataMgmt->>Backup: Delete backup files for user
    end
    DataMgmt->>DB: INSERT INTO deletion_logs (scope='profile', records_deleted=X)
    DataMgmt->>DB: COMMIT
    DataMgmt-->>UI: Success
    UI-->>U: "Profile and all data deleted" → Returns to onboarding screen
```

## CLI Settings

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant CLI as ghc settings
    participant UserService as UserService
    participant Prefs as PreferencesService
    
    U->>CLI: ghc settings --show
    CLI->>UserService: getProfile()
    CLI->>Prefs: getPreferences()
    CLI-->>U: Prints profile + preferences (JSON)
    
    U->>CLI: ghc settings --set breakIntervalMinutes=45
    CLI->>Prefs: updatePreferences({breakIntervalMinutes: 45})
    CLI-->>U: "Updated breakIntervalMinutes to 45"
    
    U->>CLI: ghc settings --export --output ./my-settings.json
    CLI->>Prefs: exportPreferences()
    CLI->>FS: Write my-settings.json
    CLI-->>U: "Exported to ./my-settings.json"
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Invalid timezone | GHC-CORE-001 | "Invalid timezone. Use IANA format (e.g., America/Argentina/Buenos_Aires)" |
| Invalid language | GHC-CORE-001 | "Language must be 'es' or 'en'" |
| Retention out of range | GHC-CFG-705 | "Retention must be between 30 and 2555 days" |
| Profile delete not confirmed | GHC-CORE-001 | "Type 'DELETE' to confirm" |
| Consent revoke blocks feature | GHC-CORE-003 | "Enable [consent] in Settings to use this feature" |
| Preferences validation failed | GHC-CORE-001 | "Invalid preference: [field] must be [range]" |