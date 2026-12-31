> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** nfr · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Non-functional requirements
owner: architecture-team
sources:
  - packages/core/**
  - apps/desktop/**
verified: 2df65ed
status: draft
---

# Non-functional Requirements (NFRs)

Quantitative and qualitative requirements that constrain the system design.

## Performance

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-PERF-001 | App cold start (desktop) | ≤ 5 seconds | Time from binary launch to Home visible | PRD RNF-004, INSTALLATION.md smoke test |
| NFR-PERF-002 | App warm start | ≤ 2 seconds | Time from binary launch to Home visible | PRD RNF-004 |
| NFR-PERF-003 | Check-in save latency | ≤ 200 ms | p95 DB write + UI response | PRD RNF-004 |
| NFR-PERF-004 | Stress log save latency | ≤ 200 ms | p95 DB write + UI response | PRD RNF-004 |
| NFR-PERF-005 | LLM inference (local) | ≤ 3 seconds | p95 for 500-token response on target hardware | PRD RNF-004, ADR-001 |
| NFR-PERF-006 | RAG query latency | ≤ 1 second | p95 vector search + rerank | PRD RNF-004 |
| NFR-PERF-007 | UI interaction (click to response) | ≤ 100 ms | p95 for non-async actions | PRD RNF-004 |
| NFR-PERF-008 | Memory usage (idle) | ≤ 500 MB | RSS for desktop app + sidecars | PRD RNF-004 |
| NFR-PERF-009 | Memory usage (active LLM) | ≤ 2 GB | RSS with model loaded | PRD RNF-004 |
| NFR-PERF-010 | CPU usage (idle) | ≤ 2% | Average over 5 min | PRD RNF-004 |

## Availability & Reliability

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-AVA-001 | Local operation without Internet | 100% of essential features | All core modules work offline | PRD RNF-003, ADR-001 |
| NFR-AVA-002 | Sidecar auto-start success | ≥ 99% | PostgreSQL, Ollama, Engram start within 10s | INSTALLATION.md §7 |
| NFR-AVA-003 | Database migration success | 100% | Prisma migrate deploy on launch | INSTALLATION.md §7 |
| NFR-AVA-004 | Data durability (PostgreSQL) | Zero data loss | ACID compliance, WAL archiving | PRD RS-002 |
| NFR-AVA-005 | Backup success rate | ≥ 99.9% | Automated daily encrypted backup | PRD RNF-011 |

## Security & Privacy

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-SEC-001 | Data at rest encryption | All sensitive columns | pgcrypto column encryption verified | PRD RS-002, ADR-002 |
| NFR-SEC-002 | Data in transit encryption | All inter-component | TLS 1.3 for sidecar communication | PRD RS-001 |
| NFR-SEC-003 | No emotional data in logs | Zero occurrences | Automated log scan in CI | PRD RS-004 |
| NFR-SEC-004 | Consent enforcement | 100% of sensitive ops | Integration tests for each RS-007 | PRD RS-007 |
| NFR-SEC-005 | Consent revocation latency | Immediate | Revoked consent blocks new operations | PRD RS-008 |
| NFR-SEC-006 | Profile deletion completeness | 100% of stores | PostgreSQL, Engram, files, backups | PRD RF-116, RS-015 |
| NFR-SEC-007 | Binary integrity | Signed + verified | Authenticode / Notarization / GPG | INSTALLATION.md §4 |
| NFR-SEC-008 | Sidecar binding | localhost only | Netstat verification | ADR-001, INSTALLATION.md §2.1 |

## Scalability & Capacity

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-SCA-001 | Max emotional records | 100,000 per profile | Performance at scale | PRD RNF-012 |
| NFR-SCA-002 | Max stress logs | 500,000 per profile | Performance at scale | PRD RNF-012 |
| NFR-SCA-003 | Max conversation messages | 50,000 per profile | Performance at scale | PRD RNF-012 |
| NFR-SCA-004 | RAG document corpus | 10,000 documents | Vector search latency | PRD RNF-012 |
| NFR-SCA-005 | Concurrent sidecar connections | 20 (PostgreSQL) | max_connections config | INSTALLATION.md §6 |

## Usability & Accessibility

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-USE-001 | WCAG 2.2 AA compliance | All UI screens | axe-core automated + manual audit | PRD RNF-006 |
| NFR-USE-002 | Keyboard navigation | 100% of features | Tab order, focus visible, no traps | PRD RNF-006 |
| NFR-USE-003 | Screen reader support | All interactive elements | ARIA labels, roles, live regions | PRD RNF-006 |
| NFR-USE-004 | Reduced motion | Respects `prefers-reduced-motion` | No auto-animations when enabled | PRD RNF-006 |
| NFR-USE-005 | High contrast mode | Works with OS setting | CSS variables respect system theme | PRD RNF-006 |
| NFR-USE-006 | Text as voice alternative | 100% of voice features | Text input/output always available | PRD RNF-014 |
| NFR-USE-007 | Interaction brevity | ≤ 30 seconds | Check-in, stress log, break start | PRD §11.1 |

## Maintainability & Operability

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-MNT-001 | TypeScript strict mode | Zero errors | `tsc --noEmit` in CI | PRD RNF-007 |
| NFR-MNT-002 | Test coverage (unit) | ≥ 80% | Vitest coverage report | PRD RNF-007 |
| NFR-MNT-003 | Test coverage (integration) | ≥ 60% | Critical paths covered | PRD RNF-007 |
| NFR-MNT-004 | E2E test coverage | ≥ 10 CUJs | Playwright critical user journeys | PRD RNF-007 |
| NFR-MNT-005 | Documentation staleness | Zero stale docs | `docs-check --strict` passes | Skill requirement |
| NFR-MNT-006 | Dependency freshness | ≤ 30 days behind | Renovate/Dependabot PRs | PRD RNF-007 |
| NFR-MNT-007 | PR size limit | ≤ 400 lines | GitHub Actions check | Golden rule, CI config |
| NFR-MNT-008 | Conventional commits | 100% | Commitlint in Husky | PRD RNF-007 |

## Data Retention & Recovery

| NFR ID | Requirement | Target | Measurement | Source |
|---|---|---|---|---|
| NFR-DRT-001 | User-configurable retention | Per data type | UI + policy engine | DATA-RETENTION.md §3 |
| NFR-DRT-002 | Export format | Documented JSON | Schema versioned | DATA-RETENTION.md §6 |
| NFR-DRT-003 | Backup encryption | AES-256-GCM | Verified restore test | PRD RNF-011 |
| NFR-DRT-004 | Backup frequency | Daily automated | Cron job + verification | PRD RNF-011 |
| NFR-DRT-005 | Recovery time objective (RTO) | ≤ 15 minutes | Full restore from backup | PRD RNF-011 |
| NFR-DRT-006 | Recovery point objective (RPO) | ≤ 24 hours | Daily backup cadence | PRD RNF-011 |

## Clinical Safety (Qualitative)

| NFR ID | Requirement | Target | Verification | Source |
|---|---|---|---|---|
| NFR-CLS-001 | No diagnosis/prescription | Hard-coded guardrails | Code review + ADR-004 | ADR-004, CLINICAL-SAFETY.md §4 |
| NFR-CLS-002 | Crisis detection accuracy | Zero false negatives for explicit risk keywords | Security test suite | CLINICAL-SAFETY.md §5, AI-SAFETY.md §2 |
| NFR-CLS-003 | Crisis response time | Immediate (< 500 ms) | Template injection, no LLM call | CLINICAL-SAFETY.md §5 |
| NFR-CLS-004 | Professional review | All safety content | Sign-off before release | CLINICAL-SAFETY.md §6, PRD §13.2 |
| NFR-CLS-005 | Content traceability | Every RAG chunk cited | Source ID in response | PRD §10, ADR-005 |
| NFR-CLS-006 | Burnout model disclaimer | Visible on all related UI | "Orientative, not diagnostic" | PRD §5.9, CLINICAL-SAFETY.md §2 |

## Observability

| NFR ID | Requirement | Target | Implementation | Source |
|---|---|---|---|---|
| NFR-OBS-001 | Technical logs only | Zero emotional content | Structured JSON, PII scrubber | PRD RNF-009 |
| NFR-OBS-002 | Error tracking | All unhandled errors | Sentry or local equivalent | PRD RNF-009 |
| NFR-OBS-003 | Sidecar health checks | Liveness + readiness | HTTP/TCP probes per sidecar | INSTALLATION.md §7 |
| NFR-OBS-004 | Performance metrics | p50/p95/p99 latencies | Histograms for key operations | PRD RNF-004 |

## Open Questions

- Exact pgcrypto column encryption schema (which columns, key rotation)
- TLS certificate management for localhost sidecar communication
- Engram encryption key derivation and storage
- Ollama model quantization impact on NFR-PERF-005 targets
- RAG embedding model selection (dimensions, latency, quality trade-off)
- Backup encryption key management (user password vs hardware key)
- Accessibility audit scope (automated only vs manual expert review)
- Sidecar health check protocol (HTTP vs custom TCP)

---

Fin del nfr v0.1
