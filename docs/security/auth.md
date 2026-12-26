> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** auth · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Authentication and Authorization
owner: security-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: draft
---

# Authentication and Authorization

How Gentle Health Care handles identity, access control, and permissions.

## Identity Model

**Single local profile per installation** (ADR-003). No multi-user, no profile switching, no cloud identity.

| Aspect | Implementation |
|---|---|
| Identity | Local UUID generated on first launch (`UserId` branded type) |
| Display name | User-provided string, stored in `UserProfile.displayName` |
| Email | Optional, user-provided, stored in `UserProfile.email` |
| Authentication | Local app lock (optional, OS-level preferred) |
| Session | Persistent; no login/logout flow |

```mermaid
flowchart TD
    A[First Launch] --> B[Generate UserId]
    B --> C[Create UserProfile]
    C --> D[Store in PostgreSQL]
    D --> E[Create Engram preferences]
    E --> F[Onboarding complete]
    
    F --> G[Subsequent launches]
    G --> H[Load UserProfile from PostgreSQL]
    H --> I[Load preferences from Engram]
    I --> J[App ready]
```

## Access Control Matrix

| Resource | User (Profile Owner) | System Processes | External |
|---|---|---|---|
| PostgreSQL (emotional data) | Full CRUD via services | Authorized services only | **Never** |
| Engram (preferences) | Read/Write via MCP | Authorized services only | **Never** |
| Config files | Read/Write | App process only | **Never** |
| Backup files | Read (restore) | Backup service only | **Never** |
| Logs | Read (own) | App process only | **Never** |
| Ollama API | Request inference | App process only | **Never** (localhost) |
| RAG documents | Read | RAG service only | **Never** |

## Authentication Flows

### App Launch (Unlocked)
1. Tauri app starts
2. Core library loads `UserProfile` from PostgreSQL
3. Preferences loaded from Engram
4. Sidecars verified (PostgreSQL, Ollama, Engram)
5. UI ready

### App Launch (Locked - Future)
> **Open question**: Whether app-level lock is needed beyond OS lock screen.
> - Option A: OS lock only (Windows Hello, Touch ID, Linux dm-crypt)
> - Option B: App PIN/biometric (additional friction, defense in depth)
> - Decision pending UX review and threat model

### Sidecar Communication
| Channel | Auth Method | Notes |
|---|---|---|
| PostgreSQL | Local Unix socket / TCP localhost + trust auth | `pg_hba.conf` local trust; encryption via pgcrypto |
| Ollama | HTTP localhost, no auth | Localhost binding only; no external exposure |
| Engram | MCP over stdio / Unix socket | Process isolation; no network port |
| Vector DB | Embedded (pgvector) or file (sqlite-vec) | No separate auth |

## Authorization Rules

### Data Access (Enforced in Core Services)
```typescript
// Every service method validates:
// 1. UserId matches current profile
// 2. Consent exists for operation type
// 3. Operation within retention policy

async function createCheckIn(input: CreateCheckInInput): Promise<Result<CheckIn>> {
  // 1. Validate user owns this profile
  if (input.userId !== CURRENT_PROFILE_ID) return err("Unauthorized");
  
  // 2. Check consent for emotional data storage
  const consent = await consentService.getActive("emotional-data");
  if (!consent) return err("Consent required");
  
  // 3. Proceed with repository save
  return repository.save(checkIn);
}
```

### Consent Types (from PRD §7.1)
| Consent ID | Covers | Default | Revocable |
|---|---|---|---|
| `emotional-data` | Check-ins, stress logs, reflections | Granted onboarding | Yes |
| `conversation-history` | Companion chat messages | Granted onboarding | Yes |
| `voice-processing` | STT/TTS audio | Denied | Yes |
| `analytics` | Anonymous usage metrics | Denied | Yes |
| `rag-personalization` | Use personal data for RAG context | Denied | Yes |

### Consent Enforcement Points
- **Repository layer**: Every `save()` checks active consent for entity type
- **Service layer**: Business logic validates before operation
- **UI layer**: Disables features when consent revoked
- **Export/Delete**: Requires explicit confirmation + consent audit log

## Roles & Permissions

> **Note**: No traditional RBAC. Single profile = single principal. Permissions are consent-based.

| Principal | Permissions |
|---|---|
| **User (Profile Owner)** | All CRUD on own data; consent management; export; delete profile; settings |
| **Core Services** | Read/Write assigned repositories; emit domain events |
| **Sidecar Processes** | None (data accessed via service layer only) |
| **Backup Service** | Read all stores for encrypted backup; no decryption |
| **Updater** | Write binary; read version; no data access |

## Session Management

- **No sessions**: App is single-user, persistent
- **No tokens**: Local-only, no API keys
- **No expiry**: Profile exists until explicit deletion
- **Lock screen**: Delegated to OS (Win+L, Cmd+Ctrl+Q, Super+L)

## Audit Logging

| Event | Logged | Retention |
|---|---|---|
| Profile created | Yes (timestamp, UserId) | Permanent |
| Consent granted/revoked | Yes (consentId, timestamp, user action) | 7 years |
| Data export | Yes (timestamp, format, record count) | 1 year |
| Data deletion (single) | Yes (entityId, timestamp) | 1 year |
| Profile deletion | Yes (timestamp, verification hash) | 7 years |
| Sidecar start/stop | Yes (process, timestamp, status) | 30 days |
| Migration applied | Yes (migration name, timestamp, checksum) | Permanent |

**Log sanitization**: All logs pass through PII scrubber before write. Emotional content never logged.

## Open Questions

- App-level lock implementation (PIN, biometric, or OS-only)
- Whether to support hardware security keys (YubiKey, WebAuthn) for profile unlock
- Engram MCP authentication mechanism (token? mutual TLS? process isolation only?)
- Audit log storage location (separate encrypted file? PostgreSQL table? Engram?)
- Consent versioning and migration when new consent types added

---

Fin del auth v0.1
