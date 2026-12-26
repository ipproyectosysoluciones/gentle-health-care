> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** deploy-and-rollback · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Deploy and Rollback
owner: ops-team
sources:
  - .github/workflows/**
  - apps/desktop/**
verified: 2df65ed
status: draft
---

# Deploy and Rollback

Production deployment and rollback procedures for Gentle Health Care.

## Release Process

### 1. Prepare Release

```bash
# 1. Ensure on main branch, up to date
git checkout main
git pull origin main

# 2. Verify CI passes on main
# Check GitHub Actions: all jobs green

# 3. Update version (choose one)
# Patch: 0.2.0 → 0.2.1
bunx changeset version patch
# Minor: 0.2.0 → 0.3.0
bunx changeset version minor
# Major: 0.2.0 → 1.0.0
bunx changeset version major

# 4. Review changes
git diff package.json CHANGELOG.md

# 5. Commit and tag
git add package.json CHANGELOG.md
git commit -m "chore: release v0.2.1"
git tag -a v0.2.1 -m "Release v0.2.1"
git push origin main --tags
```

### 2. Automated Build (GitHub Actions)

Triggered on tag push `v*`:
1. **Matrix build**: Windows, macOS (universal), Linux
2. **Sign artifacts**: Authenticode (Win), Notarization (macOS), GPG (Linux)
3. **Create Release**: GitHub Release with all artifacts + SHA256SUMS
4. **Publish**: Artifacts available at `https://github.com/ipproyectosysoluciones/gentle-health-care/releases/tag/v0.2.1`

### 3. Release Verification

```bash
# Download and verify checksums
curl -LO https://github.com/.../releases/download/v0.2.1/SHA256SUMS.txt
curl -LO https://github.com/.../releases/download/v0.2.1/SHA256SUMS.txt.sig
gpg --verify SHA256SUMS.txt.sig SHA256SUMS.txt
sha256sum -c SHA256SUMS.txt  # Verify each artifact

# Smoke test on clean VM (one per platform)
# See INSTALLATION.md §7 for test matrix
```

## Deployment to Users

### Update Channels

| Channel | Audience | Trigger | Verification |
|---|---|---|---|
| **Stable** | All users | Tag `v*` on main | Full CI + manual smoke test |
| **Beta** | Opt-in users | Pre-release tag `v*-beta.*` | CI only |
| **Nightly** | Developers | CI artifact upload on `main` push | CI only |

### Tauri Updater Flow

```mermaid
sequenceDiagram
    participant App as User App
    participant GH as GitHub Releases
    participant User as User
    
    App->>GH: Check for updates (startup + periodic)
    GH-->>App: Latest release metadata + signature
    App->>App: Verify signature (embedded pubkey)
    alt Update available
        App->>User: Show update dialog
        User->>App: Confirm download
        App->>GH: Download artifact (delta if supported)
        App->>App: Verify checksum + signature
        App->>User: Install + restart
    else No update
        App->>App: Continue
    end
```

### Rollout Strategy

| Phase | Percentage | Duration | Criteria |
|---|---|---|---|
| **Canary** | 1% (internal) | 24h | Zero crash reports, telemetry OK |
| **Early** | 10% (beta) | 48h | Crash rate < 0.1%, no data loss |
| **Gradual** | 25% → 50% → 100% | 7 days | Metrics stable, support volume normal |

**Pause/rollback triggers**: Crash rate > 0.5%, data loss reports, security issue, backup/restore failure.

## Rollback Procedures

### 1. User-Initiated Rollback (Self-Service)

```bash
# User downloads previous version from GitHub Releases
# Runs installer (overwrites binary, preserves data)
# On launch: Prisma migrate deploy (backward-compatible only)
```

**Supported**: Any previous version within same major (e.g., 0.2.1 → 0.2.0).
**Not supported**: Cross-major downgrade (1.0.0 → 0.2.x) without data migration.

### 2. Emergency Rollback (Team-Initiated)

```bash
# 1. Identify last known-good release tag
git tag -l "v0.2.*" | sort -V | tail -5

# 2. Force-push previous tag as latest stable
git tag -f v0.2.0-emergency-rollback-$(date +%s) v0.2.0
git push -f origin v0.2.0-emergency-rollback-$(date +%s)

# 3. GitHub Actions builds and publishes automatically
# 4. Create GitHub Release from new tag (mark as "Latest")
# 5. Users on Beta/Nightly get downgrade prompt
# 6. Stable users unaffected unless they manually check
```

### 3. Database Rollback (If Migration Broke)

**Policy**: Migrations are backward-compatible only (additive: new tables, nullable columns, indexes).
**If breaking change shipped**: Requires major version + fresh install + data migration tool.

```bash
# Emergency: Restore from backup (see BACKUP-RECOVERY.md)
# 1. Stop app
# 2. Restore PostgreSQL from latest encrypted backup
# 3. Restore Engram from backup
# 4. Downgrade binary to matching version
# 5. Start app → Prisma migrate deploy (no-op or additive)
```

### 4. Sidecar Rollback

| Sidecar | Rollback Method |
|---|---|
| **PostgreSQL** | Restore from pg_basebackup / pg_dump (see BACKUP-RECOVERY.md) |
| **Ollama** | Models are immutable; keep previous GGUF files; switch model in settings |
| **Engram** | Restore from encrypted snapshot (Engram CLI) |

## Incident Response

### Severity Levels

| Level | Definition | Response Time | Escalation |
|---|---|---|---|
| **SEV-1** | Data loss, security breach, crash loop | 15 min | Page on-call + lead |
| **SEV-2** | Major feature broken, update failure | 1 hour | On-call + team |
| **SEV-3** | Minor bug, performance degradation | 4 hours | Next business day |

### Rollback Decision Matrix

| Symptom | Action |
|---|---|
| Crash on launch (new version) | Immediate rollback to previous tag |
| Data corruption reported | SEV-1: Stop rollout, restore from backup, investigate |
| Update signature verification fails | SEV-1: Revoke release, investigate supply chain |
| Sidecar fails to start | SEV-2: Check sidecar version compatibility, rollback if needed |
| Performance regression > 50% | SEV-2: Profile, revert if cause unclear in 2h |

## Post-Rollback

1. **Incident doc**: Create `docs/incidents/YYYY-MM-DD-brief.md`
2. **Root cause**: 5 Whys within 48h
3. **Fix**: PR with test + regression prevention
4. **Re-release**: Patch version with fix, full CI
5. **Communication**: GitHub Release notes + Discord/email if SEV-1

## Open Questions

- Delta update support (Tauri supports binary diffs; need to test)
- Sidecar version pinning in Tauri bundle (prevent Ollama/PostgreSQL mismatch)
- Automated canary analysis (crash rate, startup time from telemetry)
- Rollback automation via GitHub Actions workflow_dispatch
- User notification of rollback (in-app banner?)

---

Fin del deploy-and-rollback v0.1
