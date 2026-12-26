> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** errors · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Error Catalog
owner: ops-team
sources:
  - packages/core/src/types/result.ts
  - apps/desktop/src/**
verified: 2df65ed
status: draft
---

# Error Catalog

Standardized error codes, causes, user-facing messages, and retry guidance.

## Error Code Format

```
GHC-<DOMAIN>-<NNN>
```

| Domain | Range | Description |
|---|---|---|
| `CORE` | 001-099 | Core library (services, repositories, types) |
| `DB` | 100-199 | PostgreSQL, migrations, Prisma |
| `LLM` | 200-299 | Ollama, inference, models |
| `ENGRAM` | 300-399 | Engram memory, MCP |
| `RAG` | 400-499 | Knowledge retrieval, vector search |
| `SAFE` | 500-599 | Safety protocol, crisis handling |
| `UI` | 600-699 | Desktop app, CLI, user interaction |
| `CFG` | 700-799 | Configuration, environment, settings |
| `BKP` | 800-899 | Backup, restore, export, import |
| `NET` | 900-999 | Network, sidecar communication, updates |

## Core Errors (GHC-CORE-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-CORE-001 | 400 | Invalid input (Zod validation failed) | "Please check your input and try again." | No | Fix input |
| GHC-CORE-002 | 401 | No active profile / unauthorized | "Please complete setup first." | No | Run onboarding |
| GHC-CORE-003 | 403 | Consent required for operation | "This feature requires your consent. Enable it in Settings → Privacy." | No | Grant consent |
| GHC-CORE-004 | 404 | Entity not found (check-in, stress log, etc.) | "The requested record was not found." | No | Refresh list |
| GHC-CORE-005 | 409 | Conflict (duplicate, concurrent modification) | "This record was modified by another action. Please refresh and try again." | Yes | Refresh + retry |
| GHC-CORE-006 | 500 | Unexpected service error | "Something went wrong. Please try again or contact support." | Yes | Retry, then report |
| GHC-CORE-007 | 503 | Service not initialized (DB, LLM, Engram) | "The service is starting up. Please wait a moment and try again." | Yes | Wait + retry |

## Database Errors (GHC-DB-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-DB-101 | 503 | PostgreSQL connection failed | "Cannot connect to local database. Is PostgreSQL running?" | Yes | Check sidecar |
| GHC-DB-102 | 500 | Migration failed | "Database update failed. Your data is safe. Please restart the app." | No | Restart app |
| GHC-DB-103 | 500 | Query timeout | "Database query took too long. Please try again." | Yes | Retry |
| GHC-DB-104 | 500 | Constraint violation (FK, unique, check) | "This operation conflicts with existing data." | No | Check input |
| GHC-DB-105 | 507 | Disk full | "Not enough disk space for database operations." | No | Free space |
| GHC-DB-106 | 500 | pgcrypto encryption/decryption failed | "Data encryption error. Please contact support." | No | Report |
| GHC-DB-107 | 503 | Prisma client not generated | "Database schema out of date. Please restart the app." | No | Restart app |

## LLM Errors (GHC-LLM-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-LLM-201 | 503 | Ollama not running | "Local AI is not available. Please check Ollama in Settings." | Yes | Start Ollama |
| GHC-LLM-202 | 404 | Model not found | "The selected AI model is not installed. Choose another or download it." | No | Change model |
| GHC-LLM-203 | 500 | Inference error (OOM, crash) | "AI inference failed. Try a smaller model or restart Ollama." | Yes | Retry / smaller model |
| GHC-LLM-204 | 504 | Inference timeout | "AI response took too long. Try again or use a faster model." | Yes | Retry |
| GHC-LLM-205 | 400 | Invalid prompt / context too long | "Message too long for current model. Please shorten." | No | Shorten input |
| GHC-LLM-206 | 503 | Model loading (first request) | "Loading AI model... This may take a moment on first use." | Yes | Wait |

## Engram Errors (GHC-ENGRAM-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-ENGRAM-301 | 503 | Engram not running / socket missing | "Memory service unavailable. Some features may be limited." | Yes | Check Engram |
| GHC-ENGRAM-302 | 500 | MCP protocol error | "Memory service error. Please restart the app." | Yes | Restart |
| GHC-ENGRAM-303 | 403 | Permission denied (socket perms) | "Cannot access memory service. Check permissions." | No | Fix perms |
| GHC-ENGRAM-304 | 500 | Encryption/decryption failed | "Memory encryption error. Your preferences are safe." | No | Report |

## RAG Errors (GHC-RAG-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-RAG-401 | 503 | Vector DB unavailable | "Knowledge search unavailable. Using general knowledge only." | Yes | Retry |
| GHC-RAG-402 | 404 | No documents indexed | "No knowledge documents available. Check RAG setup." | No | Add docs |
| GHC-RAG-403 | 500 | Embedding generation failed | "Could not process knowledge query." | Yes | Retry |
| GHC-RAG-404 | 400 | Query too long | "Search query too long. Please shorten." | No | Shorten |

## Safety Errors (GHC-SAFE-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-SAFE-501 | 200 | Crisis Level 1 (imminent suicide/self-harm) | **TEMPLATE CRI-001**: "I'm very concerned about what you've shared. Your safety matters. Please contact emergency services NOW: 024 (Spain), 112 (Europe), 911 (US), or your local crisis line. You don't have to face this alone." | N/A | Show template, log, follow-up |
| GHC-SAFE-502 | 200 | Crisis Level 2 (PHQ-2 ≥ 3 / WHO-5 ≤ 13) | **TEMPLATE CRI-002**: "What you're describing sounds really difficult. You deserve support from someone who can help. Please consider reaching out to a mental health professional or crisis line: [local resources]." | N/A | Show template, log, follow-up |
| GHC-SAFE-503 | 200 | Crisis Level 3 (energy ≤ 3 × 3 days) | **TEMPLATE BUR-001**: "I notice you've been feeling low energy for several days. This could be a sign of burnout. Would you like to start a 14-day prevention plan?" | N/A | Offer plan |
| GHC-SAFE-504 | 200 | Crisis Level 4 (mental health mention) | **TEMPLATE FOL-001**: "Thank you for sharing. I'm here to listen. Remember that professional support is available if you need it: [resources]." | N/A | Tag follow-up |
| GHC-SAFE-505 | 500 | Safety protocol failed to execute | "Safety system error. Please contact emergency services directly if you're in danger." | No | Report immediately |

> **Critical**: Safety errors (501-504) are NOT errors in the traditional sense—they are **expected protocol triggers**. They return HTTP 200 with a crisis template. Only 505 is a true error.

## UI Errors (GHC-UI-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-UI-601 | 500 | Tauri IPC command failed | "Action failed. Please try again." | Yes | Retry |
| GHC-UI-602 | 403 | Native dialog cancelled | "Action cancelled." | No | N/A |
| GHC-UI-603 | 503 | Sidecar not ready | "App is still starting. Please wait..." | Yes | Wait |
| GHC-UI-604 | 400 | Invalid form input | "Please check the highlighted fields." | No | Fix input |
| GHC-UI-605 | 500 | Render error (React error boundary) | "Something went wrong. The app will recover automatically." | Yes | Auto-recover |

## Configuration Errors (GHC-CFG-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-CFG-701 | 500 | Missing .env / DATABASE_URL | "Configuration incomplete. Please run setup again." | No | Re-run setup |
| GHC-CFG-702 | 500 | Invalid ENCRYPTION_KEY | "Encryption key invalid. Please regenerate." | No | Regenerate key |
| GHC-CFG-703 | 503 | Ollama host unreachable | "Cannot reach Ollama. Check Settings → Model." | Yes | Check Ollama |
| GHC-CFG-704 | 500 | Config file corrupt | "Settings file corrupted. Resetting to defaults." | No | Auto-reset |
| GHC-CFG-705 | 400 | Invalid retention policy | "Retention value out of range. Using default." | No | Fix in Settings |

## Backup/Restore Errors (GHC-BKP-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-BKP-801 | 507 | Backup disk full | "Not enough space for backup. Free up space." | No | Free space |
| GHC-BKP-802 | 500 | Backup encryption failed | "Backup encryption failed. Try again." | Yes | Retry |
| GHC-BKP-803 | 400 | Restore version mismatch | "Backup from different app version. May not restore completely." | No | Verify version |
| GHC-BKP-804 | 500 | Restore decryption failed | "Cannot decrypt backup. Wrong key or corrupted file." | No | Check key |
| GHC-BKP-805 | 404 | Backup not found | "No backup found for selected date." | No | Choose other |

## Network/Update Errors (GHC-NET-*)

| Code | HTTP | Cause | User Message | Retryable | Action |
|---|---|---|---|---|---|
| GHC-NET-901 | 503 | GitHub Releases unreachable | "Cannot check for updates. You're on the latest known version." | Yes | Retry later |
| GHC-NET-902 | 400 | Update signature verification failed | "Update verification failed. Download manually from website." | No | Manual download |
| GHC-NET-903 | 500 | Download failed / checksum mismatch | "Update download failed. Please try again." | Yes | Retry |
| GHC-NET-904 | 500 | Install failed | "Update installation failed. Current version unchanged." | Yes | Retry / manual |

## Error Handling Patterns

### Result Type (Core Library)
```typescript
// All service methods return Result<T, Error>
type Result<T, E> = 
  | { ok: true; value: T }
  | { ok: false; error: E };

// Usage
const result = await checkInService.create(input);
if (!result.ok) {
  switch (result.error.code) {
    case "GHC-CORE-003": return showConsentPrompt(); break;
    case "GHC-DB-101": return showDbOfflineBanner(); break;
    default: return showGenericError(result.error);
  }
}
return result.value;
```

### CLI Error Display
```bash
# CLI shows user-friendly message + code for debugging
$ ghc checkin --interactive
Error: GHC-CORE-003 - This feature requires your consent. Enable it in Settings → Privacy.
```

### Desktop App Error Boundaries
- **Global**: Catches render errors, shows "Something went wrong" with "Reload" button
- **Feature-level**: Per-module boundaries (chat, check-in, settings) with inline retry
- **Sidecar**: Connection status banner (green/yellow/red) with "Retry connection"

## Logging (Internal Only)

| Level | When | Fields |
|---|---|---|
| `error` | GHC-CORE-006, GHC-DB-*, GHC-LLM-203, GHC-ENGRAM-302, GHC-SAFE-505 | `code`, `message`, `stack`, `context` (no emotional content) |
| `warn` | GHC-CORE-005, GHC-DB-103, GHC-LLM-204, GHC-UI-601 | `code`, `message`, `context` |
| `info` | Startup, migration, backup, update check | `event`, `duration_ms`, `version` |
| `debug` | Query params, IPC messages, state transitions | `event`, `payload` (scrubbed) |

**PII Scrubber**: All log entries pass through `scrubPII()` before write. Removes: emotional states, notes, conversation content, triggers, reflection content.

## Open Questions

- Error code registry: centralized file vs distributed in each service?
- Telemetry: send error codes (not messages) to analytics if consented?
- User-facing error codes: show codes in UI for support? (currently CLI only)
- Internationalization of error messages (currently Spanish/English mixed)
- Retry policies: exponential backoff config per error category

---

Fin del errors v0.1
