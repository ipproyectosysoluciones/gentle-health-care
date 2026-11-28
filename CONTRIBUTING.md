# Contributing to Gentle Health Care

Thank you for considering contributing to Gentle Health Care. This project follows **Organic Driven Development (ODD)** and the conventions established by **Gentle-AI**, **Gentle Shell**, and **Gentle Dot**.

## Quick Start for Contributors

### 1. Prerequisites
- **Rust 1.78+** (for Tauri backend)
- **Bun 1.1+** (package manager + runtime)
- **PostgreSQL 16** (local database)
- **Ollama** (local LLM inference)
- **Node.js 20+** (for tooling)

### 2. Development Setup
```bash
# Clone with worktrees for parallel development
git clone https://github.com/ipproyectosysoluciones/gentle-health-care
cd gentle-health-care

# Create feature worktrees (one per docs area)
git worktree add ../ghc-foundation feature/foundation
git worktree add ../ghc-architecture feature/architecture
git worktree add ../ghc-security feature/security
git worktree add ../ghc-psychology feature/psychology
git worktree add ../ghc-knowledge feature/knowledge
git worktree add ../ghc-experience feature/experience
git worktree add ../ghc-development feature/development
git worktree add ../ghc-testing feature/testing
git worktree add ../ghc-operations feature/operations

# Install dependencies
bun install

# Generate Prisma client
bunx prisma generate

# Run migrations
bunx prisma migrate dev

# Start dev server
bunx tauri dev
```

### 3. Running Tests
```bash
# Unit tests
bun test --run

# Integration tests (requires PostgreSQL)
bun test:integration --run

# E2E critical paths
bunx playwright test --project=chromium --grep="CUJ-001|CUJ-002|CUJ-003"

# Clinical regression
bun test:clinical --run

# Accessibility
bun test:a11y --run

# Security audit
bun audit --level=high
```

## Contribution Guidelines

### Branch Strategy
| Branch | Purpose | Protection |
|--------|---------|------------|
| `main` | Always releasable | Protected, required reviews, CI green |
| `dev` | Integration branch | CI green required |
| `feature/*` | Short-lived feature branches | Rebased onto `dev` |

### Worktree Convention
Each major documentation area has a dedicated worktree:
- `feature/foundation` → Paper/PRD
- `feature/architecture` → SAD, TDD, DB Design, API Spec, ADRs
- `feature/security` → Privacy, Retention, AI/Clinical Safety
- `feature/psychology` → Burnout Prevention, Psychological Content
- `feature/knowledge` → RAG Knowledge Policy
- `feature/experience` → UX/UI, Design System, Conversation, User Journey
- `feature/development` → Dev Guidelines, Agents, Skills
- `feature/testing` → Test Strategy, Plan, Security Testing
- `feature/operations` → Installation, Backup, Operations, Manual

### Golden Rule: PR Size ≤ 400 Lines
**Non-negotiable.** Every PR must be ≤ 400 authored changed lines.

| Scenario | Action |
|----------|--------|
| ≤ 400 lines | Single PR, conventional commit, all checks green |
| > 400 lines | **Split into chained PRs** (stacked), each ≤ 400 lines, each with tests + docs |
| High risk (tiers 1–6) | Separate PR for reviewability, independent verifier required |

Use `bunx .github/scripts/check-pr-size.cjs` locally to verify.

### Conventional Commits (Required)
```
<type>(<scope>): <description>

Types: feat, fix, refactor, perf, docs, test, chore, security, a11y
Scope: foundation, product, architecture, security, psychology, knowledge, experience, development, testing, operations, ci, deps
Description: imperative, lowercase, ≤ 72 chars

Examples:
feat(psychology): add burnout 5-phase model with OMS/CIE-11 reference
fix(safety): crisis keyword detection false positive reduction
docs(architecture): update SAD with new sidecar diagram
chore(ci): add clinical regression gate to pipeline
```

### Documentation Contract (Paper/PRD Format)
All documentation follows the **Paper Fundacional / PRD format**:

```markdown
# GENTLE HEALTH CARE

## Document Title

**Versión:** 0.2
**Estado:** Borrador para revisión
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez

---

# 1. Propósito
...

# N. Secciones numeradas en español con acrónimos en inglés
...

# ANEXO A. Referencias
1. Paper Fundacional v0.2 — Sección X
2. PRD v0.2 — Sección Y

---

**Fin del Document Title v0.2 — Borrador para revisión.**
```

### ADR Format (Architecture Decision Records)
```markdown
# ADR-NNN: Título corto kebab-case

**Estado:** Aceptado / Propuesto / Rechazado / Obsoleto
**Fecha:** YYYY-MM-DD
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2
**Producto:** Gentle Health Care

## Contexto
...

## Decisión
...

## Consecuencias
### Positivas
...
### Negativas
...
### Riesgos
...

## Alternativas consideradas
1. **Alternativa A** — Por qué no
2. **Alternativa B** — Por qué no
```

## Code Quality Gates (CI)

Every PR must pass **all** gates:

1. **Lint + Typecheck** — Biome + TypeScript strict
2. **Unit + Integration Tests** — ≥ 80% lines, ≥ 70% branches
3. **Contract Tests** — Core↔UI, NLU↔DM, Knowledge↔RAG
4. **E2E Critical CUJs** — CUJ-001, CUJ-002, CUJ-003
5. **Clinical Regression** — Golden prompts (crisis, diagnosis, screeners, locales)
6. **Accessibility** — 0 axe violations (WCAG 2.2 AA)
7. **Security** — CodeQL SAST, dependency audit, gitleaks
8. **Documentation Format** — Paper/PRD contract validation
9. **PR Size** — ≤ 400 lines
10. **Build Verification** — Linux, macOS, Windows

## Risk Tiers & Review (RDD)

Changes are classified by risk (PRD §13):

| Tier | Trigger | Review Depth |
|------|---------|--------------|
| **Low** | No high-risk items | Structural readback |
| **Medium** | 1 high-risk item | Focused 4R lens |
| **High** | Multiple high-risk items | Full 4R + independent verifier |

**High-risk items (1–6):**
1. Data / irreversible effects
2. Security (auth, permissions, secrets, guards)
3. Contracts others consume (public API, CLI, config formats)
4. Concurrency
5. Delivery / environment (installers, CI, deploy, deps)
6. No test would catch a regression

## Issue Templates

Use the appropriate template:
- **Bug Report** — `.github/ISSUE_TEMPLATE/bug_report.yml`
- **Feature Request** — `.github/ISSUE_TEMPLATE/feature_request.yml`
- **Documentation** — `.github/ISSUE_TEMPLATE/documentation.yml`

## Security

- **Never** commit secrets, API keys, or credentials
- **Never** add external network calls for core features (local-first)
- **Never** add diagnosis/prescription logic (ADR-004)
- **Always** use granular consent for new data types (ADR-002)
- **Always** verify encryption for sensitive data (pgcrypto, Argon2id)

Report security vulnerabilities privately to `security@gentlehealthcare.app`.

## Code of Conduct

This project follows the **Contributor Covenant**. By participating, you agree to uphold a respectful, inclusive, and harassment-free environment.

## License

By contributing, you agree that your contributions will be licensed under the **MIT License**.

---

## Resources

- **Paper Fundacional**: `docs/00-foundation/PAPER.md`
- **PRD**: `docs/01-product/PRD.md`
- **Architecture**: `docs/02-architecture/`
- **Security**: `docs/03-security/`
- **Psychology**: `docs/04-psychology/`
- **Experience**: `docs/06-experience/`
- **Development**: `docs/07-development/`
- **Testing**: `docs/08-testing/`
- **Operations**: `docs/09-operations/`
- **Gentle-AI Docs**: https://github.com/Gentleman-Programming/gentle-ai
- **Gentle Shell Docs**: https://github.com/Gentleman-Programming/gentle-shell
- **Gentle Dot Docs**: https://github.com/Gentleman-Programming/gentle-dot

---

**Questions?** Open a discussion or check existing issues. We're happy to help.