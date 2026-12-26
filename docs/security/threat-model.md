> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** threat-model · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Threat Model (STRIDE)
owner: security-team
sources:
  - packages/core/**
  - apps/desktop/**
verified: 2df65ed
status: draft
---

# Threat Model (STRIDE per Trust Boundary)

Systematic threat analysis for Gentle Health Care using STRIDE methodology.

## Trust Boundaries

```mermaid
flowchart TB
    subgraph TB1["Trust Boundary 1: User Device (All Processes)"]
        direction TB
        UI[Desktop App / CLI]
        SV[Core Services]
        PG[(PostgreSQL)]
        OL[Ollama]
        EG[Engram]
        VD[(Vector DB)]
        RG[RAG Service]
    end
    
    subgraph TB2["Trust Boundary 2: External (None - Local-First)"]
        direction TB
        NET[Internet / Network]
    end
    
    UI -.->|No direct access| NET
    SV -.->|No direct access| NET
    PG -.->|Bind 127.0.0.1 only| NET
    OL -.->|Bind 127.0.0.1 only| NET
    EG -.->|Unix socket only| NET
    
    classDef boundary fill:#FFEBEE,stroke:#B3261E,stroke-width:3px;
    class TB1 boundary;
```

> **Key architectural decision**: No trust boundary crossing to external systems for essential functions (ADR-001). All sidecars bind `127.0.0.1` only. Internet only used for: updates (signed), optional model downloads (user-initiated), optional telemetry (opt-in, anonymized).

## STRIDE Analysis

### TB1: User Device (All Local Processes)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation | Residual Risk |
|---|---|---|---|---|---|---|
| **T1** | Spoofing | Malicious process impersonates Ollama/Engram/PostgreSQL to intercept data | Low | High | Sidecars bind localhost only; process isolation; no network auth needed for local trust | Low |
| **T2** | Spoofing | User tricked into running malicious binary claiming to be update | Medium | Critical | Signed releases (Authenticode/Notarization/GPG); SHA256 published; Tauri updater verifies signature | Low |
| **T3** | Tampering | Malware modifies PostgreSQL data files on disk | Low | High | pgcrypto column encryption; OS file permissions; backup verification | Low |
| **T4** | Tampering | Malicious browser extension / injected script reads Tauri IPC | Medium | High | Tauri CSP; no external URLs in webview; `allowlist` only local; no `eval` | Low |
| **T5** | Tampering | Supply chain: compromised npm package exfiltrates data at build/runtime | Low | Critical | `pnpm` lockfile; `package.json` pinned versions; GitHub Actions provenance; Dependabot | Medium |
| **T6** | Repudiation | User denies making check-in / safety event | Low | Medium | Audit log with timestamps + user action; immutable append-only log | Low |
| **T7** | Repudiation | System claims backup succeeded but data corrupted | Low | High | Backup verification step (restore test); checksums; encrypted backup manifest | Low |
| **T8** | Info Disclosure | Local user (shared device) accesses app data files | Medium | High | OS user isolation; pgcrypto encryption; Engram encryption; file perms 600 | Medium |
| **T9** | Info Disclosure | Logs accidentally contain emotional content | Low | High | PII scrubber on all log writes; integration tests verify zero emotional content | Low |
| **T10** | Info Disclosure | Backup file stolen from disk | Low | High | AES-256-GCM encrypted backups; separate key from DB | Low |
| **T11** | Info Disclosure | Memory dump reveals encryption keys / emotional data | Low | Critical | Keys in OS keyring / env vars; zeroize on shutdown; no keys in heap long-term | Medium |
| **T12** | DoS | Malicious input crashes Ollama / fills PostgreSQL / blocks Engram | Medium | Medium | Input validation (Zod); rate limiting; resource quotas; circuit breakers | Medium |
| **T13** | DoS | Sidecar fails to start (port conflict, corrupt DB) | Medium | High | Health checks; auto-retry; graceful degradation (read-only mode); clear error UI | Low |
| **T14** | Elevation | Vulnerability in Tauri/WebView allows RCE from web content | Low | Critical | No remote content; CSP strict; no Node integration in webview; Tauri allowlist minimal | Low |
| **T15** | Elevation | SQL injection via check-in notes/tags | Low | High | Parameterized queries (Prisma); Zod validation at service layer | Low |
| **T16** | Elevation | Path traversal in export/import/backup | Low | High | Path sanitization; allowlist export dir; no user-controlled paths in FS ops | Low |

### TB2: External (Update Channel Only)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation | Residual Risk |
|---|---|---|---|---|---|---|
| **E1** | Spoofing | Attacker serves malicious update via compromised GitHub/CDN | Low | Critical | Signed artifacts; Tauri updater verifies pubkey; reproducible builds | Low |
| **E2** | Tampering | MITM modifies download in transit | Low | Critical | HTTPS + signature verification (not just TLS) | Low |
| **E3** | Repudiation | Vendor denies shipping malicious build | Low | High | Reproducible builds; SBOM; transparency log | Low |
| **E4** | Info Disclosure | Update check reveals user IP/version | Low | Low | Update check optional; no unique identifiers sent | Low |
| **E5** | DoS | Update server unavailable | Medium | Low | App works offline; update deferred; no forced update | Low |

## Data Flow Threats

### DF1: User Input → Services → PostgreSQL
| Threat | Mitigation |
|---|---|
| XSS in notes/tags reflected in UI | React auto-escape; CSP; sanitize on render |
| SQL injection | Prisma parameterized queries; Zod validation |
| Oversized payload DoS | Body size limits (Tauri + service validation) |
| Malformed dates/UUIDs | Zod schemas at service boundary |

### DF2: User Input → Services → Ollama (LLM)
| Threat | Mitigation |
|---|---|
| Prompt injection extracts data | System prompt hardcoded; user input sanitized; no tool use |
| LLM hallucination as safety advice | Safety protocol bypasses LLM for crisis (template); LLM only for non-risk |
| Model leak (weights) | GGUF files read-only; no API to dump weights |
| Resource exhaustion (long generation) | Token limits; timeout; cancel on user abort |

### DF3: Services → Engram (MCP)
| Threat | Mitigation |
|---|---|
| Unauthorized memory read | Process isolation; Unix socket perms 600; no network |
| Memory corruption | Engram validates all MCP messages; schema enforcement |
| Preference tampering | Engram encryption; app-layer verification on read |

### DF4: RAG → Vector DB → Services
| Threat | Mitigation |
|---|---|
| Poisoned embeddings | Documents from verified sources only (ADR-005); no user content in RAG |
| Vector DB info disclosure | Embeddings not reversible; no PII in vectors |
| Search injection | Parameterized vector queries; no raw SQL |

## Safety-Specific Threats (Clinical)

| ID | Threat | STRIDE | Mitigation |
|---|---|---|---|
| **S1** | Crisis keyword missed (false negative) | Tampering (logic) | Multi-layer: keyword + regex + LLM classifier; conservative thresholds; professional review |
| **S2** | Crisis template not shown (code path bug) | Tampering | Hard-coded template injection; no LLM call for Level 1/2; unit tests for every trigger |
| **S3** | Safety log not written (disk full, perm) | DoS | Sync write + fsync; fallback to memory buffer + retry; alert user |
| **S4** | User manipulates safety assessment | Spoofing/Tampering | Assessment server-side; user input validated; immutable audit trail |
| **S5** | RAG returns harmful content | Info Disclosure/Tampering | Source verification (ADR-005); content filtering; no medical advice in corpus |

## Attack Surface Summary

| Surface | Exposure | Protection |
|---|---|---|
| Tauri WebView | Local HTML/JS only | CSP: `default-src 'self'; script-src 'self'; no remote` |
| PostgreSQL | TCP 5432 (localhost) | `pg_hba.conf` local trust; pgcrypto; no superuser app role |
| Ollama | HTTP 11434 (localhost) | Bind `127.0.0.1`; no auth (local trust); read-only model files |
| Engram | Unix socket | Socket perms 600; MCP schema validation |
| File System | App data dir | OS user perms; encryption at rest (L4/L5) |
| IPC (Tauri) | Commands/Events | Allowlist only; no `eval`; args validated (Zod) |
| Update Channel | HTTPS GitHub Releases | Signature verification; reproducible builds |

## Security Testing Requirements

| Test | Frequency | Tool/Method |
|---|---|---|
| Dependency scan | Every PR | `pnpm audit`, GitHub Dependabot |
| SAST | Every PR | Biome, custom rules (no emotional data in logs) |
| Secret scan | Every PR | Gitleaks (pre-commit + CI) |
| Penetration test | Pre-release | Manual: sidecar binding, IPC, file perms, encryption |
| Fuzzing | Monthly | `cargo fuzz` (Rust sidecars), `fast-check` (TS services) |
| Safety protocol test | Every PR | Automated: crisis keywords, template injection, audit log |
| Backup/restore test | Weekly CI | Restore encrypted backup → verify integrity + decrypt |

## Open Questions

- Engram MCP threat model: does it need mutual authentication or is process isolation sufficient?
- Whether to implement app-level encryption key derivation from user password (adds friction, increases security)
- Sidecar binary integrity verification at runtime (checksums vs code signing)
- Hardware security module (TPM/Secure Enclave) integration for key storage
- Formal verification of safety protocol code paths (e.g., using TLA+ or model checking)
- Supply chain: SBOM generation and verification in CI

---

Fin del threat-model v0.1
