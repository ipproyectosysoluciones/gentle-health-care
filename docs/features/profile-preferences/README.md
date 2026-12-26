---
title: Profile & Preferences (GH-F01)
owner: feature-team
sources:
  - apps/desktop/src/SettingsPrivacy.tsx
  - apps/desktop/src/SettingsVoice.tsx
verified: 2df65ed
status: draft
---

# Profile & Preferences (GH-F01)

Single local profile per installation (ADR-003). Configuration, consent, privacy, and identity management. No multi-user, no profile switching.

## Purpose

- Create and manage the single local profile
- Configure preferences: language, timezone, work hours, notifications, theme
- Manage consents per data category
- Configure retention policies
- Protect profile access (OS-level or app-level)

## Main Use Cases

1. **Initial onboarding**: Create profile (name, role, timezone, language)
2. **Preferences**: Configure work hours, break intervals, notification types, theme
3. **Consent management**: Grant/revoke per-category consent
4. **Retention config**: Set auto-delete timelines per data type
5. **Profile protection**: Optional app lock (PIN/biometric) on top of OS lock
6. **Settings export/import**: Backup preferences (no emotional data)

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Onboarding["OnboardingFlow.tsx\n5 steps: Privacy → Profile → Check-in → Notifications → Model"]
        Profile["ProfileSettings.tsx\nName, role, timezone, language"]
        Prefs["PreferencesSettings.tsx\nWork hours, breaks, notifications, theme"]
        Consents["SettingsPrivacy.tsx\nConsent toggles + impact explanation"]
        Retention["StorageSettings.tsx\nRetention per category + backup"]
        Security["SecuritySettings.tsx\nApp lock, encryption status"]
        CLI["settings.ts\nCLI: --show --set key=value"]
    end
    
    subgraph Core["@ghc/core"]
        UserService["UserService\nProfile CRUD + consents"]
        PrefsService["PreferencesService\nPreferences CRUD + validation"]
        RetentionSvc["RetentionService\nPolicy CRUD + cron enforcement"]
        ConsentSvc["ConsentService\nGrant/revoke + audit log"]
    end
    
    subgraph Stores["Data Stores"]
        PG[(PostgreSQL\nusers, consents, retention_policies)]
        EG[(Engram\npreferences, non-clinical memories)]
        FS[Filesystem\nconfig.json, .env]
    end
    
    UI -->|Profile ops| UserService
    UI -->|Preferences| PrefsService
    UI -->|Consents| ConsentSvc
    UI -->|Retention| RetentionSvc
    UserService -->|Profile| PG
    UserService -->|Consents| PG
    PrefsService -->|Prefs| EG
    PrefsService -->|Config| FS
    RetentionSvc -->|Policies| PG
    ConsentSvc -->|Audit| PG
    
    style Stores fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

## Profile Model

| Field | Type | Required | Default | Editable |
|---|---|---|---|---|
| `id` (UserId) | uuid | Yes | Generated | No |
| `displayName` | string | Yes | — | Yes |
| `email` | string | No | null | Yes |
| `role` | string | No | "Software Engineer" | Yes |
| `timezone` | IANA string | Yes | "UTC" | Yes |
| `language` | `es` \| `en` | Yes | "es" | Yes |
| `createdAt` | timestamp | Yes | Now | No |
| `updatedAt` | timestamp | Yes | Now | Auto |

## Preferences (UserPreferences)

| Field | Type | Default | Range |
|---|---|---|---|
| `workHoursStart` | HH:mm | "09:00" | 00:00–23:59 |
| `workHoursEnd` | HH:mm | "18:00" | 00:00–23:59 |
| `breakRemindersEnabled` | boolean | true | — |
| `breakIntervalMinutes` | number | 90 | 15–480 |
| `stressTrackingEnabled` | boolean | true | — |
| `impostorSupportEnabled` | boolean | true | — |
| `reflectionPromptsEnabled` | boolean | true | — |
| `burnoutMonitoringEnabled` | boolean | true | — |
| `notificationsEnabled` | boolean | true | — |
| `quietHoursStart` | HH:mm | "22:00" | 00:00–23:59 |
| `quietHoursEnd` | HH:mm | "08:00" | 00:00–23:59 |
| `discreetMode` | boolean | false | — |
| `theme` | `light`\|`dark`\|`system` | "system" | — |

## Consent Types

| Consent ID | Covers | Default | Revocable | Impact When Revoked |
|---|---|---|---|---|
| `emotional-data` | Check-ins, stress, reflections, breaks, impostor, burnout | Granted | Yes | Blocks new writes |
| `conversation-history` | Companion messages | Granted | Yes | Blocks new messages |
| `voice-processing` | STT/TTS audio | Denied | Yes | Disables voice features |
| `analytics` | Anonymous usage metrics | Denied | Yes | Stops telemetry |
| `rag-personalization` | Personal data in RAG context | Denied | Yes | Excludes from RAG |
| `preferences` | Engram preferences | Granted | No* | Profile degradation |

*Preferences consent is implicit with profile creation; revoking requires profile deletion.

## Onboarding Flow (5 Steps)

| Step | Content | Required |
|---|---|---|
| 1. Privacy | Local-first, no cloud, consent model | Accept to continue |
| 2. Profile | Name, role, timezone, language | Yes (name optional) |
| 3. Check-in | Initial energy/emotion/focus | Optional |
| 4. Notifications | 6 toggles + quiet hours | Optional |
| 5. Model | Select LLM / "Download later" | Optional |

## Depends on / used by

- **Uses**: PostgreSQL (profile, consents, retention), Engram (preferences), Filesystem (config), OS lock screen / optional app lock
- **Used by**: All features (userId, preferences, consents, retention)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0002](../../adr/0002-context-memory-sensitive-data-separation.md), [0003](../../adr/0003-single-local-profile-per-install.md)