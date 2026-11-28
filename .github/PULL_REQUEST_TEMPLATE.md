<!--
  PR Title must follow Conventional Commits:
  <type>(<scope>): <description>

  Types: feat, fix, refactor, perf, docs, test, chore, security, a11y
  Scope: foundation, product, architecture, security, psychology, knowledge, experience, development, testing, operations, ci, deps
  Description: imperative, lowercase, ≤ 72 chars

  Examples:
  feat(psychology): add burnout 5-phase model with OMS/CIE-11 reference
  fix(safety): crisis keyword detection false positive reduction
  docs(architecture): update SAD with new sidecar diagram
  chore(ci): add clinical regression gate to pipeline
-->

## Description
<!-- One paragraph: what this PR does and why. Link issue if applicable. -->

## Related Issue
<!-- Closes #123 / Fixes #456 / Relates to #789 -->

## Type of Change
- [ ] **feat** — New feature / capability
- [ ] **fix** — Bug fix
- [ ] **refactor** — Internal change, no behavior change
- [ ] **perf** — Performance improvement
- [ ] **docs** — Documentation only
- [ ] **test** — Test addition / fix
- [ ] **chore** — Build, deps, tooling
- [ ] **security** — Security fix
- [ ] **a11y** — Accessibility improvement

## Scope (check all touched)
- [ ] foundation (Paper/PRD)
- [ ] product (PRD)
- [ ] architecture (SAD, TDD, DB, API, ADRs)
- [ ] security (Privacy, Retention, AI Safety, Clinical)
- [ ] psychology (Burnout, Content)
- [ ] knowledge (RAG Policy)
- [ ] experience (UX/UI, Design System, Conversation, Journey)
- [ ] development (Guidelines, Agents, Skills)
- [ ] testing (Strategy, Plan, Security Testing)
- [ ] operations (Install, Backup, Ops, Manual)
- [ ] ci / deps / tooling

## Risk Tier (from linked issue or self-assessment)
- [ ] **Low** — No high-risk items (1–6), understood, resumable from diff
- [ ] **Medium** — Touches one high-risk item; focused review lens
- [ ] **High** — Touches multiple high-risk items or unclear; 4R review + independent verifier
- [ ] **Unclear** — Needs bounded investigation before merge

## Testing Done
<!-- Required: at least one test type per scope touched -->
- [ ] Unit tests added/updated (Vitest)
- [ ] Integration tests added/updated (Vitest + Testcontainers)
- [ ] E2E tests added/updated (Playwright — CUJ IDs)
- [ ] Clinical regression suite passing (golden prompts)
- [ ] Accessibility: 0 axe violations (AA)
- [ ] Security: SAST/DAST/dependency scans passing
- [ ] Performance: benchmarks within thresholds
- [ ] Manual verification (describe)

## Documentation Updated
- [ ] Paper/PRD format contract followed (if docs changed)
- [ ] ANEXO A references traceable to Paper/PRD sections
- [ ] Version bumped in metadata
- [ ] Mermaid diagrams render
- [ ] Tables aligned
- [ ] README updated (if architecture/process changed)
- [ ] CHANGELOG entry via changeset (required for feat/fix/perf/security)

## Screenshots / Recordings (if UI)
<!-- Drag & drop or link to Loom/asciinema -->

## Checklist
- [ ] Conventional commit title
- [ ] ≤ 400 authored changed lines (or chained PRs)
- [ ] All CI gates green (lint, typecheck, unit, integration, e2e-critical, clinical, a11y, security)
- [ ] No PII in logs, tests, or code
- [ ] No hardcoded secrets, API keys, or credentials
- [ ] Local-first principle maintained (no external network calls for core features)
- [ ] No diagnosis/prescription logic added (ADR-004)
- [ ] Granular consent for any new data type (ADR-002)
- [ ] Single local profile assumption holds (ADR-003)
- [ ] RAG sources have verified licenses (ADR-005)
- [ ] Reviewers assigned per scope (Tech Lead + Clinical Lead if safety/clinical)