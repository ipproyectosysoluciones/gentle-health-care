> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** deployment · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Deployment
owner: architecture-team
sources:
  - apps/desktop/package.json
  - apps/cli/package.json
  - .github/workflows/**
verified: 2df65ed
status: draft
---

# Deployment

How Gentle Health Care is built, packaged, and delivered to users.

```mermaid
flowchart LR
    subgraph CI["GitHub Actions CI"]
        Lint["lint-typecheck\nBiome + TypeScript"]
        Test["unit-tests\nVitest + Coverage"]
        Docs["docs-validation\nFormat + Mermaid + ADR"]
        PRSize["pr-size\n≤ 2000 lines*"]
    end
    
    subgraph Release["Release Pipeline"]
        Build["tauri build\nWindows .msi/.exe\nmacOS .dmg\nLinux .AppImage/.deb/.rpm"]
        Sign["Codesign + Notarize\nWindows EV Cert\nmacOS Notarization\nLinux GPG"]
        Upload["GitHub Releases\n+ SHA256 checksums"]
    end
    
    subgraph User["User Device"]
        Download["Download from\nreleases or website"]
        Install["Installer\nMSI / DMG / AppImage"]
        Sidecars["Auto-start sidecars\nPostgreSQL, Ollama, Engram"]
        Migrate["Prisma migrate deploy"]
        Onboard["5-step onboarding"]
    end
    
    Lint --> Test --> Docs --> PRSize
    PRSize --> Build --> Sign --> Upload
    Upload --> Download --> Install --> Sidecars --> Migrate --> Onboard
    
    style CI fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style Release fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style User fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

## Environments

| Environment | Branch | Trigger | Purpose |
|---|---|---|---|
| **Development** | `dev` | Push to `dev` | Integration testing, preview builds |
| **Staging** | `main` (PR merged) | Merge to `main` | Pre-release validation |
| **Production** | Git tags `v*` | Tag push | Signed release artifacts |

*Temporary PR size limit of 2000 lines for foundational CI infrastructure; will reduce to 400 lines per golden rule.

## CI Pipeline (`.github/workflows/ci.yml`)

### Jobs (run in parallel)

| Job | Name | Timeout | Steps |
|---|---|---|---|
| `lint-typecheck` | ci/lint-typecheck | 10 min | Checkout → Setup Bun → Install → Biome lint → TypeScript typecheck |
| `unit-tests` | ci/unit-tests | 10 min | Checkout → Setup Bun → Install → Vitest with coverage |
| `docs-validation` | ci/docs-validation | 10 min | Checkout → Validate docs format (Paper/PRD contract) → Validate Mermaid → Validate ADR format |
| `pr-size` | PR Size Check | 5 min | PR only → GitHub Script → Count changed lines → Fail if > limit |

### Concurrency
- Group: `ci-${{ github.ref }}-${{ github.event_name }}`
- Cancel in progress: `true`

## Build Process

### Local Development
```bash
# Prerequisites: Rust 1.78+, Bun 1.1+, PostgreSQL 16, Ollama
pnpm install
pnpm tauri dev
```

### Production Build (runs in CI on tag push)
```bash
# Builds all platforms via Tauri
pnpm tauri build

# Output:
# - Windows: .msi, .exe (NSIS)
# - macOS: .dmg (Universal ARM64 + x64)
# - Linux: .AppImage, .deb, .rpm, .tar.zst
```

### Tauri Configuration
- **Bundle identifier**: `com.gentlehealthcare.app`
- **Sidecars**: PostgreSQL, Ollama, Engram (bundled via `tauri.conf.json` externalBin)
- **Updater**: GitHub Releases endpoint
- **Icons**: Generated from `icons/` directory

## Signing & Notarization

| Platform | Method | Certificate | Verification |
|---|---|---|---|
| **Windows** | Authenticode (signtool) | EV Code Signing (Certum) | SmartScreen reputation |
| **macOS** | `codesign` + `notarytool` + `stapler` | Apple Developer ID Application | Gatekeeper + Notarization ticket |
| **Linux** | GPG detached signature | Project GPG key | `gpg --verify` |

### CI Signing (GitHub Actions)
```yaml
# Windows
- uses: tauri-apps/tauri-action@v0
  with:
    args: --target x86_64-pc-windows-msvc
  env:
    TAURI_SIGNING_PRIVATE_KEY: ${{ secrets.TAURI_WINDOWS_CERT }}
    TAURI_SIGNING_CERTIFICATE_PASSWORD: ${{ secrets.TAURI_WINDOWS_CERT_PASSWORD }}

# macOS
- uses: tauri-apps/tauri-action@v0
  with:
    args: --target universal-apple-darwin
  env:
    APPLE_CERTIFICATE: ${{ secrets.APPLE_CERTIFICATE }}
    APPLE_CERTIFICATE_PASSWORD: ${{ secrets.APPLE_CERTIFICATE_PASSWORD }}
    APPLE_ID: ${{ secrets.APPLE_ID }}
    APPLE_PASSWORD: ${{ secrets.APPLE_PASSWORD }}
    APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}

# Linux
- uses: tauri-apps/tauri-action@v0
  with:
    args: --target x86_64-unknown-linux-gnu
  env:
    TAURI_LINUX_GPG_KEY: ${{ secrets.TAURI_LINUX_GPG_KEY }}
```

## Release Artifacts

| Artifact | Platform | Size (est.) | Checksum |
|---|---|---|---|
| `Gentle-Health-Care-{version}-x64.msi` | Windows | 130 MB | SHA256 |
| `Gentle-Health-Care-{version}-x64.exe` | Windows | 130 MB | SHA256 |
| `Gentle-Health-Care-{version}-universal.dmg` | macOS | 140 MB | SHA256 |
| `Gentle-Health-Care-{version}-x86_64.AppImage` | Linux | 125 MB | SHA256 |
| `Gentle-Health-Care-{version}-x86_64.deb` | Linux (Debian/Ubuntu) | 125 MB | SHA256 |
| `Gentle-Health-Care-{version}-x86_64.rpm` | Linux (Fedora/RHEL) | 125 MB | SHA256 |
| `SHA256SUMS.txt` | All | — | All checksums |
| `SHA256SUMS.txt.sig` | All | — | GPG signature |

## Update Channels

| Channel | Source | Frequency | User Opt-in |
|---|---|---|---|
| **Stable** | GitHub Releases (tags `v*`) | Monthly / hotfix | Default |
| **Beta** | GitHub Releases (pre-release) | Bi-weekly | Settings → Update channel |
| **Nightly** | CI artifacts (main branch) | Daily | Developers only |

### Tauri Updater Configuration
```json
{
  "updater": {
    "active": true,
    "endpoints": ["https://github.com/ipproyectosysoluciones/gentle-health-care/releases"],
    "dialog": true,
    "pubkey": "dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk..."
  }
}
```

## Installation on User Device

See [INSTALLATION.md](../09-operations/INSTALLATION.md) for full details.

### First Launch Sequence
1. **Splash screen** → Verify sidecars
2. **Auto-start sidecars**:
   - PostgreSQL: `initdb` if needed → `postgres -D %DATA%/postgres`
   - Ollama: `ollama serve` → Pull base model (`llama3.2:3b-instruct-q4_K_M`, ~2 GB)
   - Engram: `engram serve --socket %DATA%/engram.sock`
3. **Prisma migrate deploy** (idempotent)
4. **5-step onboarding**: Privacy → Profile → Check-in → Notifications → Model selection

### Data Locations
| Platform | Data Dir | Config Dir | Logs Dir |
|---|---|---|---|
| Windows | `%LOCALAPPDATA%\GentleHealthCare\` | Same | `%LOCALAPPDATA%\GentleHealthCare\logs\` |
| macOS | `~/Library/Application Support/GentleHealthCare/` | `~/Library/Preferences/com.gentlehealthcare.plist` | `~/Library/Logs/GentleHealthCare/` |
| Linux | `~/.local/share/GentleHealthCare/` (XDG_DATA_HOME) | `~/.config/GentleHealthCare/` (XDG_CONFIG_HOME) | `~/.local/state/GentleHealthCare/` (XDG_STATE_HOME) |

## Rollback Procedure

### User-Initiated Rollback
1. Download previous version from GitHub Releases
2. Run installer (overwrites binary, preserves data)
3. On launch: Prisma `migrate deploy` handles schema (backward-compatible only)

### Emergency Rollback (CI/CD)
```bash
# 1. Tag previous known-good release
git tag -f v0.1.9 emergy-rollback-$(date +%s)
git push -f origin v0.1.9

# 2. GitHub Actions builds and publishes automatically
# 3. Users on Beta/Nightly get downgrade prompt
# 4. Stable users unaffected unless they manually check
```

### Database Rollback
- **Policy**: Migrations are backward-compatible only (additive)
- **If breaking change required**: New major version, fresh install, data migration tool
- **Backup**: Automatic encrypted backup before each migration (see BACKUP-RECOVERY.md)

## Open Questions

- Exact sidecar binary bundling strategy (Tauri externalBin vs custom sidecar manager)
- Engram MCP server distribution (bundled binary vs separate install)
- Ollama model pre-bundling vs on-demand download (bandwidth vs first-launch latency)
- Delta updates support (Tauri updater supports binary diffs)
- Auto-update behavior for sidecars (PostgreSQL/Ollama/Engram version pinning)

---

Fin del deployment v0.1
