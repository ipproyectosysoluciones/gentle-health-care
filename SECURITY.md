# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.2.x   | :white_check_mark: |
| < 0.2   | :x:                |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security
vulnerability in Gentle Health Care, please report it responsibly.

**Do not open a public issue.** Instead, please email us at:

**security@gentlehealthcare.app**

Include the following information:

- Description of the vulnerability
- Steps to reproduce (if applicable)
- Potential impact
- Any suggested fix (if you have one)

## Response Timeline

| Severity | Acknowledgment | Fix Target |
|----------|----------------|------------|
| Critical (RCE, data breach, safety bypass) | < 24 hours | < 72 hours |
| High (auth bypass, privilege escalation) | < 48 hours | < 1 week |
| Medium (information disclosure, DoS) | < 1 week | < 2 weeks |
| Low (minor issues) | < 2 weeks | Next release |

## Security Architecture (Local-First)

Gentle Health Care is designed with **local-first** security principles:

- **Zero emotional data leaves your device** — no cloud sync, no telemetry of personal content
- **Encryption at rest** — PostgreSQL with `pgcrypto` column-level encryption (AES-256-GCM)
- **Backup encryption** — Argon2id KDF + AES-256-GCM for user-controlled passphrases
- **No diagnosis/prescription** — Hard-coded guardrails in Safety Agent (ADR-004)
- **Granular consent** — Opt-in per data type (ADR-002)
- **Single local profile** — No multi-user, no cloud identity (ADR-003)
- **Verified RAG sources** — Only CC0/CC-BY/public domain documents (ADR-005)

## Security Controls

| Control | Implementation |
|---------|----------------|
| SAST | CodeQL (JS/TS + Rust) on every PR |
| Dependency Scanning | `pnpm audit` + `cargo audit` daily |
| Secrets Detection | Gitleaks pre-commit + CI |
| DAST | OWASP ZAP against Tauri dev server (pre-release) |
| PII Scrubbing | Telemetry sanitizer strips all emotional content |
| Penetration Testing | Annual internal red-team exercise |

## Disclosure Policy

We follow **Coordinated Vulnerability Disclosure (CVD)**:

1. You report privately → we acknowledge within SLA
2. We investigate and develop fix
3. We release patch + advisory
4. Public disclosure after fix is available

We credit reporters in release notes (unless anonymity requested).

## Contact

- **Security Email**: security@gentlehealthcare.app
- **PGP Key**: Available on request
- **Bug Bounty**: Not currently offered (open to discussion)

## Scope

This policy covers:
- Gentle Health Care desktop app (Tauri + React)
- Local sidecars (PostgreSQL, Ollama, Engram)
- CI/CD pipeline and release artifacts
- Documentation and configuration

Out of scope:
- User's operating system / hardware
- Third-party services user chooses to integrate
- Social engineering / phishing against users