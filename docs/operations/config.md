> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** config · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Configuration
owner: ops-team
sources:
  - apps/desktop/src/SettingsPrivacy.tsx
  - apps/desktop/src/SettingsVoice.tsx
verified: 2df65ed
status: draft
---

# Configuration

Environment variables, feature flags, and user settings for Gentle Health Care.

## Environment Variables (`.env`)

| Variable | Required | Default | Description | Scope |
|---|---|---|---|---|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string (user, password, host, port, db, schema) | Runtime |
| `ENCRYPTION_KEY` | Yes | — | 32-byte hex key for pgcrypto column encryption | Runtime |
| `OLLAMA_HOST` | Yes | `http://127.0.0.1:11434` | Ollama API base URL | Runtime |
| `ENGRAM_SOCKET` | No | `/tmp/engram.sock` | Engram MCP Unix socket path | Runtime |
| `RUST_LOG` | No | `info` | Rust/Tauri log level (trace, debug, info, warn, error) | Runtime |
| `TAURI_DEBUG` | No | `false` | Enable Tauri debug logging | Dev |
| `PRISMA_QUERY_LOG` | No | `false` | Log Prisma queries | Dev |

### Example `.env`

```bash
# Database
DATABASE_URL="postgresql://gentle:gentle@localhost:5432/gentle_health_care?schema=public"

# Encryption (generate with: openssl rand -hex 32)
ENCRYPTION_KEY="a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456"

# Ollama
OLLAMA_HOST="http://127.0.0.1:11434"

# Engram (when available)
ENGRAM_SOCKET="/tmp/engram.sock"

# Logging
RUST_LOG="info"
```

## User Settings (`config.json`)

Stored at: `%DATA%/config.json` (see INSTALLATION.md for platform paths)

```json
{
  "version": 1,
  "profile": {
    "displayName": "Alex",
    "role": "Software Engineer",
    "timezone": "America/Argentina/Buenos_Aires",
    "language": "es"
  },
  "preferences": {
    "theme": "system",
    "workHoursStart": "09:00",
    "workHoursEnd": "18:00",
    "breakRemindersEnabled": true,
    "breakIntervalMinutes": 90,
    "stressTrackingEnabled": true,
    "impostorSupportEnabled": true,
    "reflectionPromptsEnabled": true,
    "burnoutMonitoringEnabled": true,
    "notificationsEnabled": true,
    "quietHoursStart": "22:00",
    "quietHoursEnd": "08:00",
    "discreetMode": false
  },
  "modules": {
    "checkIn": true,
    "stressMonitor": true,
    "activeBreaks": true,
    "healthyWork": true,
    "emotionalCompanion": true,
    "impostorSupport": true,
    "creativeReflection": true,
    "burnoutPrevention": true,
    "voiceCompanion": false,
    "personalInsights": true,
    "safetyProtocol": true,
    "dataManagement": true
  },
  "llm": {
    "model": "llama3.2:3b-instruct-q4_K_M",
    "temperature": 0.7,
    "maxTokens": 500,
    "systemPromptOverride": null
  },
  "voice": {
    "sttEnabled": false,
    "ttsEnabled": false,
    "voiceId": "default",
    "speed": 1.0,
    "language": "es"
  },
  "privacy": {
    "consents": {
      "emotional-data": true,
      "conversation-history": true,
      "voice-processing": false,
      "analytics": false,
      "rag-personalization": false
    },
    "retention": {
      "checkInsDays": 730,
      "stressLogsDays": 730,
      "conversationsDays": 365,
      "reflectionsDays": 1095,
      "breakSessionsDays": 365,
      "safetyEventsYears": 7
    },
    "exportFormat": "json",
    "backupEnabled": true,
    "backupFrequencyDays": 1
  },
  "advanced": {
    "telemetryEnabled": false,
    "autoUpdateChannel": "stable",
    "debugMode": false,
    "logLevel": "info"
  }
}
```

## Feature Flags

Controlled via `config.json` → `modules` object. Each module can be toggled independently.

| Flag | Module | Default | Description |
|---|---|---|---|
| `checkIn` | GH-F02 | `true` | Emotional check-in |
| `stressMonitor` | GH-F03 | `true` | Stress level logging |
| `activeBreaks` | GH-F04 | `true` | Break reminders & library |
| `healthyWork` | GH-F05 | `true` | Healthy work habits content |
| `emotionalCompanion` | GH-F06 | `true` | Conversation companion |
| `impostorSupport` | GH-F07 | `true` | Impostor syndrome exercises |
| `creativeReflection` | GH-F08 | `true` | Personal reflection notes |
| `burnoutPrevention` | GH-F09 | `true` | Burnout education & assessment |
| `voiceCompanion` | GH-F10 | `false` | Voice STT/TTS (requires setup) |
| `personalInsights` | GH-F11 | `true` | Trends & patterns dashboard |
| `safetyProtocol` | GH-F12 | `true` | Crisis detection & response |
| `dataManagement` | GH-F13 | `true` | Export, delete, backup UI |

**Behavior when disabled**: Module UI hidden, service not initialized, no background work, no notifications.

## Consent Configuration

Consents are stored in PostgreSQL `consents` table and mirrored in `config.json` for UI.

| Consent ID | Required For | Default | Revocable | Effect When Revoked |
|---|---|---|---|---|
| `emotional-data` | Check-ins, stress logs, reflections, breaks | `true` | Yes | Blocks new writes; existing data retained per retention |
| `conversation-history` | Companion chat messages | `true` | Yes | Blocks new messages; history retained per retention |
| `voice-processing` | STT/TTS audio processing | `false` | Yes | Disables voice features; deletes temp audio |
| `analytics` | Anonymous usage metrics | `false` | Yes | Stops telemetry collection |
| `rag-personalization` | Personal data in RAG context | `false` | Yes | Excludes user data from RAG queries |

## Retention Policies

User-configurable per data type. Stored in PostgreSQL `retention_policies` and `config.json`.

| Data Type | Default | Min | Max | Unit |
|---|---|---|---|---|
| Check-ins | 730 | 30 | 2555 | Days (2-7 years) |
| Stress logs | 730 | 30 | 2555 | Days |
| Conversations | 365 | 30 | 1825 | Days (1-5 years) |
| Reflections | 1095 | 30 | 3650 | Days (3-10 years) |
| Break sessions | 365 | 30 | 1825 | Days |
| Safety events | 2555 | 2555 | 2555 | Days (7 years, legal) |

**Enforcement**: Daily cron job (background service) deletes expired records. User sees count of records pending deletion.

## PostgreSQL Configuration (`postgresql.conf`)

Located at `%DATA%/postgres/postgresql.conf`

```conf
# Memory
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
work_mem = 4MB

# Connections
max_connections = 20
superuser_reserved_connections = 3

# WAL / Durability
wal_level = replica
max_wal_size = 1GB
min_wal_size = 80MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB

# Logging
log_destination = 'stderr'
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d.log'
log_statement = 'none'  # Never log emotional content
log_min_duration_statement = 1000

# Security
ssl = off  # Local Unix socket only
password_encryption = scram-sha-256

# pgvector (if used)
shared_preload_libraries = 'vector'
```

## Ollama Configuration (`ollama.yaml`)

Located at `%DATA%/ollama/config.yaml`

```yaml
# Model management
models:
  - name: "llama3.2:3b-instruct-q4_K_M"
    path: "./models/llama3.2-3b-instruct-q4_K_M.gguf"
  - name: "phi3:mini"
    path: "./models/phi3-mini.gguf"

# Performance
gpu_layers: 0           # 0 = CPU only; set to -1 for all layers on GPU
context_window: 4096    # Max tokens in context
num_thread: 4           # CPU threads (0 = auto)
num_gpu: 0              # GPU devices

# Behavior
temperature: 0.7
top_p: 0.9
repeat_penalty: 1.1
seed: -1                # -1 = random

# Server
host: "127.0.0.1"
port: 11434
```

## Engram Configuration (`engram.toml`)

Located at `%DATA%/engram/config.toml`

```toml
[server]
socket_path = "/tmp/engram.sock"
# OR for TCP (not recommended for local-first)
# host = "127.0.0.1"
# port = 12345

[storage]
path = "./data"
encryption = true
key_derivation = "argon2id"

[retention]
default_days = 365
max_entries_per_user = 10000

[privacy]
auto_expire = true
scrub_pii = true
```

## Platform-Specific Config Paths

| Platform | Data Dir (`%DATA%`) | Config File | Logs |
|---|---|---|---|
| **Windows** | `%LOCALAPPDATA%\GentleHealthCare\` | `%DATA%\config.json` | `%DATA%\logs\` |
| **macOS** | `~/Library/Application Support/GentleHealthCare/` | `%DATA%/config.json` | `~/Library/Logs/GentleHealthCare/` |
| **Linux** | `~/.local/share/GentleHealthCare/` (XDG) | `%DATA%/config.json` | `~/.local/state/GentleHealthCare/` (XDG) |

## Configuration Precedence

1. **Defaults** (hardcoded in `DEFAULT_USER_PREFERENCES`, `core/src/domain/models.ts`)
2. **Config file** (`config.json`)
3. **Environment variables** (`.env` for infrastructure only)
4. **Runtime overrides** (CLI args, debug flags)

**User settings always win** over defaults. Environment variables only for infrastructure (DB, Ollama, Engram), never for user preferences.

## Migration Between Versions

```typescript
// On app start, migrate config if version changed
function migrateConfig(oldConfig: any, targetVersion: number): Config {
  if (!oldConfig.version) {
    // v0 → v1: add missing fields with defaults
    return { ...DEFAULT_CONFIG, ...oldConfig, version: 1 };
  }
  if (oldConfig.version === 1 && targetVersion === 2) {
    // v1 → v2: add new fields, rename deprecated
    return { ...oldConfig, version: 2, newField: defaultValue };
  }
  return oldConfig;
}
```

## Open Questions

- Config file format: JSON vs TOML vs YAML (currently JSON for simplicity)
- Whether to encrypt `config.json` at rest (contains no L4/L5 data, only L2/L3)
- Remote config / feature flags from server (contradicts local-first; probably not)
- Config schema validation (JSON Schema? Zod at runtime?)
- Migration testing strategy (automated tests for each version upgrade)

---

Fin del config v0.1
