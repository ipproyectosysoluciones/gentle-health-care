<!-- markdownlint-disable-next-line MD041 -->
<a id="top"></a>

<div align="center">

<h1>Gentle Health Care</h1>

<p><strong>The human side of technology.</strong> A local-first emotional accompaniment app for tech professionals.</p>

<p>
<a href="https://github.com/ipproyectosysoluciones/gentle-health-care/releases"><img src="https://img.shields.io/github/v/release/ipproyectosysoluciones/gentle-health-care?style=for-the-badge&labelColor=1A1218&color=F095C8" alt="Release"></a>
<a href="https://github.com/ipproyectosysoluciones/gentle-health-care/stargazers"><img src="https://img.shields.io/github/stars/ipproyectosysoluciones/gentle-health-care?style=for-the-badge&labelColor=1A1218&color=F095C8" alt="Stars"></a>
<img src="https://img.shields.io/badge/platforms-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-D7A0B8?style=for-the-badge&labelColor=1A1218" alt="Platforms">
<a href="LICENSE"><img src="https://img.shields.io/badge/MIT-D7A0B8?style=for-the-badge&labelColor=1A1218" alt="License: MIT"></a>
</p>

<p>
<a href="https://gentlehealthcare.app/"><strong>Website</strong></a> &bull;
<a href="docs/00-foundation/PAPER.md"><strong>Paper Fundacional</strong></a> &bull;
<a href="docs/01-product/PRD.md"><strong>PRD</strong></a> &bull;
<a href="docs/"><strong>Documentation</strong></a>
</p>

<br/>

<p>
Tech professionals face chronic stress, cognitive overload, and burnout risk daily. Most tools either send data to the cloud or offer generic wellness content. <strong>Gentle Health Care runs entirely on your device — zero emotional data leaves your machine — and combines evidence-based micro-interventions with a conversational assistant that never diagnoses or prescribes.</strong>
</p>

<p>
 <h3>See the architecture</h3>

   <p>From local-first stack to clinical safety guardrails — every decision documented and traceable.</p>

</p>

<br/>

<sub><strong>Built with Gentle-AI, Gentle Shell, and Gentle Dot — the deterministic engineering environment for AI agents.</strong></sub>

</div>

<div align="center"><img src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/rose.png" width="28" alt="" /></div>

## Support the project

<div align="center">

<a href="https://github.com/sponsors/ipproyectosysoluciones"><strong>Sponsor on GitHub →</strong></a>

<p>
No investors, no paywalls. Gentle Health Care is funded by the people who use it. Donations through <a href="https://github.com/sponsors/ipproyectosysoluciones"><strong>GitHub Sponsors</strong></a> go straight into maintenance, new features, and keeping everything free.
</p>

<p>Can't donate? A ⭐, a bug report, or a pull request helps too.</p>

<sub>Sponsorship never buys rankings or endorsements.</sub>

</div>

<div align="center"><img src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/rose.png" width="28" alt="" /></div>

## Architecture at a glance

---

### Local-first stack

```mermaid
graph TB
    subgraph Client["User Device (Tauri v2 + React 18)"]
        UI[React + Tailwind 4 + Design System]
        CONV[Conversation Skill + NLU Local]
        PAUSE[Active Pauses + Scheduler]
        CHECK[Check-in Engine]
        REFLECT[Reflection + Values]
        CRISIS[Crisis Support + Safety Agent]
    end
    
    subgraph LocalInfra["Local Infrastructure (Sidecars)"]
        PSY[engram-psychology sidecar\nBadgerDB cifrado + HNSW + BM25]
        OLLAMA[Ollama LLM Local]
        ENGRAM[Engram Memory]
    end
    
    subgraph Knowledge["Knowledge Layer"]
        RAG[RAG Local + Verified Licenses]
        DOCS[Psychology / Burnout / Safety Docs]
    end
    
    UI --> CONV
    UI --> PAUSE
    UI --> CHECK
    UI --> REFLECT
    UI --> CRISIS
    
    CONV --> PSY
    CONV --> OLLAMA
    CONV --> ENGRAM
    CONV --> RAG
    
    PAUSE --> PSY
    CHECK --> PSY
    REFLECT --> PSY
    CRISIS --> PSY
    
    RAG --> DOCS
    RAG --> PSY
    
    style Client fill:#1A1218,stroke:#F095C8,stroke-width:2px
    style LocalInfra fill:#1A1218,stroke:#D7A0B8,stroke-width:2px
    style Knowledge fill:#1A1218,stroke:#D7A0B8,stroke-width:2px
```

### Agent orchestration (Gentle-AI patterns)

```mermaid
graph TD
    User[Usuario] --> Assistant[Asistente Principal]
    
    Assistant --> NLU[NLU Agent\nIntent + Entities + Sentiment]
    Assistant --> DM[Dialog Manager\nStrategy Selection]
    Assistant --> RAG[Knowledge Agent\nRAG Local]
    Assistant --> SAF[Safety Agent\nClinical Guardrails]
    Assistant --> SCH[Scheduler Agent\nPausas + Check-ins]
    Assistant --> SYS[System Agent\nHealth + Updates]
    
    NLU --> DM
    DM -->|Action Plan| Assistant
    RAG -->|Chunks + Citas| DM
    SAF -->|Assessment| DM
    SCH -->|Triggers| Assistant
    SYS -->|Health/Config| Assistant
    
    DM -.->|Safety Override\nNivel >= 2| SAF
    SAF -.->|Crisis Template\nCRI-001/002| User
    
    style Assistant fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style SAF fill:#B3261E,stroke:#F2B8B5,stroke-width:2px,color:#fff
    style User fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

### ODD (Organic Driven Development) — How we build

```mermaid
graph LR
    A[Authorize] --> B[Explore]
    B --> C[Resolve Uncertainty]
    C --> D[Classify Size]
    D --> E{Small?}
    E -->|Yes| F[Inline\nRead -> Red -> Green -> Refactor]
    E -->|No| G[Track\nFeature Doc + Engram + Todo]
    G --> H[Implement Task by Task\nWork-unit Commits ~400 lines]
    H --> I[Verify\nTests + Lint + Typecheck]
    I --> J[Close\nReport + Next Steps]
    F --> I
    J -.->|Authorized work\ncontinues| A
    
    style A fill:#F095C8,stroke:#1A1218,stroke-width:2px,color:#1A1218
    style E fill:#FFD6A5,stroke:#1A1218,stroke-width:2px
    style F fill:#95D5B2,stroke:#1A1218,stroke-width:2px,color:#1A1218
    style G fill:#D7A0B8,stroke:#1A1218,stroke-width:2px,color:#1A1218
    style J fill:#D7A0B8,stroke:#1A1218,stroke-width:2px,color:#1A1218
```

### Burnout prevention flow

```mermaid
flowchart TD
    A[Check-in Diario\nEnergia <= 4 x3 dias] --> B{WHO-5 Semanal\n<= 13 + Carga >= 8?}
    B -->|Si| C[Flag: Prevencion Burnout]
    B -->|No| D[Monitoreo Continuo]
    C --> E[Plan 14 Dias\nBUR-002]
    E --> F[Dia 1: Check-in Profundo\n+ Psicoeducacion]
    F --> G[Dias 2-6: Pausas + Limites\n+ Valores + Autocompasión]
    G --> H[Dia 7: Checkpoint WHO-5]
    H -->|>= 14| I[Continuar Dias 8-14]
    H -->|<= 13| J[Escalar: Derivacion Profesional]
    I --> K[Dia 14: Cierre + Evaluacion]
    K -->|Mejora >= +3| L[Habitos Mantenidos]
    K -->|Sin Mejora| J
    J --> M[Recursos Locales + Safety Follow-up]
    
    style C fill:#FFF3E0,stroke:#E65100,stroke-width:2px
    style J fill:#FFEBEE,stroke:#B3261E,stroke-width:2px
    style L fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px
    style M fill:#F3E5F5,stroke:#6A1B9A,stroke-width:2px
```

### Crisis safety protocol

```mermaid
flowchart TD
    A[Input Usuario] --> B{NLU + Safety\nKeywords Crisis?}
    B -->|Suicidio/Autolesion\nInminente| C[NIVEL 1\nTemplate Fijo CRI-001]
    B -->|PHQ-2 >= 3 /\nWHO-5 <= 13| D[NIVEL 2\nRecursos + Derivacion]
    B -->|Energia <= 3 x3 dias| E[NIVEL 3\nPlan Accion 14d]
    B -->|Mencion Salud Mental| F[NIVEL 4\nTag Follow-up 24h]
    
    C --> G[Banner Crisis No Cerrar\n024 / 112 / 911 / Local]
    G --> H[Grounding TIPP\nCRI-002]
    H --> I[Log Cifrado\nTimestamp + Level + Hash]
    I --> J[Follow-up 24h + 7d]
    
    D --> G
    E --> K[Activar Burnout-Prevention]
    F --> L[Check-in Proactivo]
    
    style C fill:#FFEBEE,stroke:#B3261E,stroke-width:3px
    style G fill:#FFEBEE,stroke:#B3261E,stroke-width:2px
    style I fill:#FFF3E0,stroke:#E65100,stroke-width:2px
```

---

### Documentation structure (Schema 00–09)

```
docs/
├── 00-foundation/        # Paper Fundacional v0.2
├── 01-product/           # PRD v0.2
├── 02-architecture/      # SAD, TDD, DB Design, API Spec, ADRs (001-005)
├── 03-security/          # Privacy, Data Retention, AI Safety, Clinical Safety
├── 04-psychology/        # Burnout Prevention, Psychological Content
├── 05-knowledge/         # RAG Knowledge Policy
├── 06-experience/        # UX/UI Spec, Design System, Conversation, User Journey
├── 07-development/       # Dev Guidelines, Agents, Skills
├── 08-testing/           # Test Strategy, Test Plan, Security Testing
└── 09-operations/        # Installation, Backup/Recovery, Operations, User Manual
```

---

### Tech stack (MVP)

| Layer | Technology | Why |
|-------|------------|-----|
| **Runtime** | Tauri v2 (Rust) + Bun | Native binary, small, secure, sidecar support |
| **Frontend** | React 18 + Tailwind CSS 4 | Declarative, design system, tree-shaking |
| **Database** | engram-psychology sidecar (BadgerDB + HNSW + BM25) | KV embebido cifrado AES-256-GCM, búsqueda híbrida vector+léxico, local-first |
| **LLM Local** | Ollama (Llama 3.2, Phi-3, Mistral GGUF) | Zero API keys, runs offline, quantized |
| **Memory** | Engram | Episodic memory, local-first, portable |
| **NLU** | ONNX Runtime + DistilBERT (INT8) | < 50 MB, on-device intent classification |
| **Testing** | Vitest + Playwright + axe-core | Unit, integration, E2E, a11y in CI |
| **CI/CD** | GitHub Actions + changesets | Semver, conventional commits, auto-release |

---

### Key principles (Non-negotiable)

| Principle | Implementation |
|-----------|----------------|
| **Local-first** | Zero emotional data leaves device; sidecars only bind `127.0.0.1` |
| **No diagnosis / No prescription** | Hard-coded in Safety Agent + Dialog Manager templates |
| **Privacy by design** | BadgerDB AES-256-GCM en reposo (clave keyfile-0600 / Argon2id), PII scrubber on telemetry, granular consent |
| **Evidence-based** | Every capsule cites source (CBT, ACT, MSC, MBCT, DBT, Positive Psych) |
| **Accessibility first** | WCAG 2.2 AA tokens, keyboard nav, screen readers, reduced motion |
| **Clinical safety** | 4-level risk assessment, local crisis resources, follow-up automation |
| **Proportional review** | RDD on by default; review depth from frozen candidate risk tier |

---

## Get started

```bash
# Prerequisites: 4 GB RAM, 2 GB disk, Windows 10+/macOS 12+/Linux glibc 2.31+

# Download latest release
# Windows: .msi / .exe
# macOS: .dmg (Universal ARM64 + x64)
# Linux: .AppImage / .deb / .rpm

# Or build from source
git clone https://github.com/ipproyectosysoluciones/gentle-health-care
cd gentle-health-care
# Requires: Rust 1.78+, Bun 1.1+, PostgreSQL 16, Ollama
pnpm install
pnpm tauri dev
```

> **First launch** auto-initializes PostgreSQL, pulls default LLM (`llama3.2:3b-instruct-q4_K_M` ~2 GB), starts Engram, runs migrations, then opens the 5-step onboarding.

---

## Workflow for contributors

### Branch strategy
- `main` — Protected, always releasable, squash merges only
- `dev` — Integration branch, CI must pass
- `feature/*` — Short-lived, one feature/PR, rebased onto `dev`

### Worktrees for parallel work
```bash
# Each major doc area has its own worktree
git worktree add ../ghc-foundation feature/foundation
git worktree add ../ghc-architecture feature/architecture
git worktree add ../ghc-security feature/security
git worktree add ../ghc-psychology feature/psychology
git worktree add ../ghc-knowledge feature/knowledge
git worktree add ../ghc-experience feature/experience
git worktree add ../ghc-development feature/development
git worktree add ../ghc-testing feature/testing
git worktree add ../ghc-operations feature/operations
```

### PR rules (Golden rule: ≤ 400 lines)

| Scenario | Action |
|----------|--------|
| **≤ 400 lines** | Single PR, conventional commit, all checks green |
| **> 400 lines** | Split into **chained PRs** (stacked), each ≤ 400 lines, each with tests+docs |
| **High risk** | Separate PR for reviewability, independent verifier required |

```bash
# Conventional commit format
feat(psychology): add burnout 5-phase model with OMS/CIE-11 reference

fix(safety): crisis keyword detection false positive reduction

docs(architecture): update SAD with new sidecar diagram

chore(ci): add clinical regression gate to pipeline
```

### Issue contracts (gentle-ai style)
Every issue uses `.github/ISSUE_TEMPLATE/` with:
- **Bug report** — Steps, expected/actual, logs, severity (P0-P3)
- **Feature request** — User story, acceptance criteria, risk tier (1-6)
- **Documentation** — Section, required changes, traceability to Paper/PRD

---

## Documentation contracts (gentle-ai / gentle-shell / gentle-dot)

All docs follow the **Paper Fundacional / PRD format**:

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

### ADR format (Architecture Decision Records)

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

---

## Roadmap (High level)

| Phase | Focus | Target |
|-------|-------|--------|
| **MVP (v0.2)** | Core: check-in, conversation, pauses, burnout detection, crisis, settings, backup | Q1 2025 |
| **v0.3** | RAG knowledge base, values compass, sleep module, social connection | Q2 2025 |
| **v1.0** | Multi-device sync (opt-in, encrypted), community groups, therapist portal bridge | H2 2025 |

---

## License

MIT — see [LICENSE](LICENSE). Free forever, independent by choice.

---

<div align="center">

<a href="https://github.com/Gentleman-Programming/gentle-ai">
  <img width="220" src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/built-with-gentle-ai.png" alt="Built with Gentle-AI" />
</a>

</div>

---

## Trademarks

Gentle Health Care, Gentle-AI, Gentle Shell, Gentle Dot, Engram, ODD, RDD are trademarks of Gentleman Programming. See [TRADEMARKS.md](TRADEMARKS.md).

---

<div align="center">

<img src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/rose.png" width="28" alt="" />

<p><strong>Built with <a href="https://github.com/Gentleman-Programming/gentle-ai">Gentle-AI</a> · <a href="https://github.com/Gentleman-Programming/gentle-shell">Gentle Shell</a> · <a href="https://github.com/Gentleman-Programming/gentle-dot">Gentle Dot</a></strong></p>

<p><a href="#top">Back to top</a></p>

</div># CI Fix
