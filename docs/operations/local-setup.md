> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** local-setup · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Local Development Setup
owner: ops-team
sources:
  - apps/desktop/package.json
  - apps/cli/package.json
  - README.md
verified: 2df65ed
status: draft
---

# Local Development Setup

Get Gentle Health Care running locally in under 15 minutes.

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| **Bun** | ≥ 1.1.0 | `curl -fsSL https://bun.sh/install \| bash` |
| **Rust** | ≥ 1.78 | `rustup update stable` |
| **PostgreSQL** | 16 | `brew install postgresql@16` / `sudo apt install postgresql-16` |
| **Ollama** | ≥ 0.1.47 | `curl -fsSL https://ollama.ai/install.sh \| sh` |
| **Node.js** | ≥ 20 | Included with Bun / `fnm install 20` |
| **Git** | Any | System package manager |

> **Note**: Tauri v2 requires WebView2 (Windows), WebKitGTK (Linux), or system WebView (macOS). See [Tauri prerequisites](https://tauri.app/v2/guides/getting-started/prerequisites/).

## Quick Start

```bash
# 1. Clone
git clone https://github.com/ipproyectosysoluciones/gentle-health-care
cd gentle-health-care

# 2. Install dependencies
bun install

# 3. Start infrastructure (separate terminals)
# Terminal 1: PostgreSQL
postgres -D /usr/local/var/postgresql@16  # macOS
# sudo systemctl start postgresql  # Linux

# Terminal 2: Ollama
ollama serve

# Terminal 3: Pull base model (first time only)
ollama pull llama3.2:3b-instruct-q4_K_M

# 4. Database setup
cd packages/core
bunx prisma generate
bunx prisma migrate dev

# 5. Run development
cd ../..
bun run dev          # Tauri dev (desktop app)
# OR
cd apps/cli && bun run dev  # CLI only
```

## Detailed Steps

### 1. PostgreSQL Setup

```bash
# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16
# Creates default cluster at /usr/local/var/postgresql@16

# Linux (Ubuntu/Debian)
sudo apt update && sudo apt install postgresql-16 postgresql-client-16
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql <<EOF
CREATE USER gentle WITH PASSWORD 'gentle';
CREATE DATABASE gentle_health_care OWNER gentle;
GRANT ALL PRIVILEGES ON DATABASE gentle_health_care TO gentle;
EOF

# Verify
psql -h localhost -U gentle -d gentle_health_care -c "SELECT version();"
```

### 2. Ollama Setup

```bash
# Install
curl -fsSL https://ollama.ai/install.sh | sh

# Start service
ollama serve &

# Pull models (choose based on RAM)
# 4-8 GB RAM:
ollama pull llama3.2:3b-instruct-q4_K_M    # ~2 GB, good quality
ollama pull phi3:mini                      # ~2 GB, fast

# 8-16 GB RAM:
ollama pull llama3.1:8b-instruct-q4_K_M    # ~4.5 GB, better
ollama pull mistral:7b-instruct-q4_K_M     # ~4 GB, good

# 16+ GB RAM:
ollama pull llama3.1:8b-instruct-q8_0      # ~8 GB, best local quality

# Verify
ollama list
curl http://127.0.0.1:11434/api/tags
```

### 3. Engram Setup (Optional for Core Dev)

```bash
# Engram is a Rust binary - install from releases or build
# For now, core services work without Engram (in-memory adapters)
# See packages/core/src/adapters/ for in-memory implementations
```

### 4. Environment Configuration

```bash
# Copy example (create if needed)
cp .env.example .env  # If exists, otherwise create manually

# Required variables
cat > .env <<EOF
DATABASE_URL="postgresql://gentle:gentle@localhost:5432/gentle_health_care?schema=public"
ENCRYPTION_KEY="$(openssl rand -hex 32)"  # 32-byte hex for pgcrypto
OLLAMA_HOST="http://127.0.0.1:11434"
ENGRAM_SOCKET="/tmp/engram.sock"  # When Engram available
EOF
```

### 5. Database Migration

```bash
# From repo root
cd packages/core

# Generate Prisma client
bunx prisma generate

# Run migrations (development)
bunx prisma migrate dev --name init

# Verify
bunx prisma studio  # Opens browser at http://localhost:5555
```

### 6. Run Applications

#### Desktop App (Tauri)
```bash
# From repo root
bun run dev
# Opens Tauri dev window with hot reload
```

#### CLI App
```bash
cd apps/cli
bun run dev
# Runs with tsx watch, e.g.:
# ghc checkin --interactive
# ghc stress --log --level 7 --trigger "deadline"
```

#### Core Tests
```bash
# Unit tests
cd packages/core && bun test

# With coverage
bun test --coverage

# Watch mode
bun test --watch
```

## IDE Setup (VS Code Recommended)

### Extensions
- **Tauri** (official)
- **rust-analyzer**
- **Biome** (formatter/linter)
- **Prisma** (schema support)
- **TypeScript Vue Plugin (Volar)** (for .tsx)
- **Error Lens**

### Settings (`.vscode/settings.json`)
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "biomejs.biome",
  "typescript.tsdk": "node_modules/typescript/lib",
  "tauri.target": "desktop"
}
```

### Tasks (`.vscode/tasks.json`)
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "tauri:dev",
      "type": "shell",
      "command": "bun run dev",
      "group": "build",
      "presentation": { "reveal": "always" }
    },
    {
      "label": "prisma:studio",
      "type": "shell",
      "command": "cd packages/core && bunx prisma studio",
      "group": "build"
    },
    {
      "label": "test:core",
      "type": "shell",
      "command": "cd packages/core && bun test",
      "group": "test"
    }
  ]
}
```

## Troubleshooting

| Issue | Solution |
|---|---|
| `postgres: command not found` | Add PostgreSQL bin to PATH: `export PATH="/usr/local/opt/postgresql@16/bin:$PATH"` (macOS) |
| `ollama: connection refused` | Ensure `ollama serve` is running; check port 11434 |
| `Prisma: Can't reach database` | Verify `DATABASE_URL` in `.env`; check PostgreSQL running; `psql` test |
| `Tauri: WebView2 not found` (Windows) | Install WebView2 Evergreen Bootstrapper |
| `Tauri: webkit2gtk not found` (Linux) | `sudo apt install libwebkit2gtk-4.1-0` |
| `Biome: command not found` | `bunx biome --version` (runs via bunx) |
| `TypeScript errors in IDE` | Restart TS server: `Cmd+Shift+P` → "TypeScript: Restart TS Server" |

## Useful Commands

```bash
# Full test suite
bun test --run

# Lint + format
bun run lint
bun run lint:fix
bun run format

# Typecheck
bun run typecheck

# Prisma
bun run prisma:generate
bun run prisma:migrate
bun run prisma:studio

# Build desktop
bun run build

# Check PR size locally
bun run check:pr-size
```

## Next Steps

- Read [Architecture Overview](../architecture/c4-context.md)
- Explore [Core Domain](../architecture/c4-containers.md#core-library)
- Review [Development Guidelines](../07-development/DEVELOPMENT-GUIDELINES.md)
- Run [Test Suite](../08-testing/TEST-PLAN.md)

---

Fin del local-setup v0.1
