> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** c4-containers · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: Containers (C4 level 2)
owner: architecture-team
sources:
  - apps/desktop/**
  - apps/cli/**
  - packages/core/**
verified: 2df65ed
status: draft
---

# Containers

Deployable units that make up Gentle Health Care.

```mermaid
flowchart TB
    subgraph UserDevice["User Device (Tauri v2 + React 18)"]
        DesktopApp["Desktop App\n@ghc/desktop\nReact 18 + Tailwind 4 + Tauri v2\nPort: N/A (native)"]
        CLIApp["CLI Companion\n@ghc/cli\nNode/Bun + Commander + Chalk\nCommand: ghc"]
    end
    
    subgraph CoreDomain["Core Domain (Shared Library)"]
        CoreLib["@ghc/core\nTypeScript\nDomain models, value objects, events\nRepositories (interfaces), Services"]
    end
    
    subgraph Sidecars["Local Infrastructure (Sidecars)"]
        PostgreSQL[("PostgreSQL 16 + pgcrypto\nPort: 5432 (localhost)\nACID, relational + vectors")]
        Ollama["Ollama LLM Server\nPort: 11434 (localhost)\nLlama 3.2, Phi-3, Mistral GGUF"]
        Engram["Engram Memory Server\nPort: TBD\nEpisodic memory, MCP protocol"]
        VectorDB[("sqlite-vec / pgvector\nEmbedded or standalone\nVector embeddings for RAG")]
    end
    
    subgraph Knowledge["Knowledge Layer"]
        RAG["RAG Local Service\nVerified licenses only\nQueries VectorDB"]
        DocStore["Document Store\nPsychology / Burnout / Safety\nMarkdown + metadata"]
    end
    
    DesktopApp -->|Uses| CoreLib
    CLIApp -->|Uses| CoreLib
    
    DesktopApp -->|pgcrypto encrypted| PostgreSQL
    DesktopApp -->|HTTP| Ollama
    DesktopApp -->|MCP| Engram
    DesktopApp -->|Vector search| VectorDB
    
    CLIApp -->|pgcrypto encrypted| PostgreSQL
    CLIApp -->|HTTP| Ollama
    CLIApp -->|MCP| Engram
    
    RAG -->|Reads| DocStore
    RAG -->|Embeddings| VectorDB
    RAG -->|Knowledge chunks| CoreLib
    
    style DesktopApp fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style CLIApp fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style CoreLib fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style PostgreSQL fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style Ollama fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style Engram fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style VectorDB fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style RAG fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style DocStore fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

## Container details

| Container | Technology | Responsibility | Data | Communication |
|---|---|---|---|---|
| Desktop App | Tauri v2, React 18, Tailwind 4, TypeScript | Primary UI: dashboard, check-in modal, stress monitor, breaks library, companion chat, settings | User preferences (localStorage), session state | HTTPS → Ollama, MCP → Engram, pgcrypto → PostgreSQL, HTTP → VectorDB |
| CLI Companion | Node/Bun, Commander, Chalk, TypeScript | Terminal interface for check-ins, stress logging, breaks, burnout assessment, export, settings | Same as Desktop App | Same as Desktop App |
| Core Library | TypeScript (shared) | Domain contracts: models, value objects, events, repository interfaces, services | None (stateless) | Imported by Desktop App and CLI |
| PostgreSQL 16 | PostgreSQL + pgcrypto + pgvector | Sensitive data: emotional records, stress logs, consents, protocols, retention, activities | Encrypted columns for PII | TCP 5432 (localhost only) |
| Ollama | Go, GGUF models | Local LLM inference | Model weights (~2-4 GB) | HTTP 11434 (localhost only) |
| Engram | Rust, MCP | Episodic memory, preferences, non-clinical memories | Local encrypted store | MCP protocol (stdio/HTTP) |
| Vector DB | sqlite-vec or pgvector | Vector embeddings for RAG | Embeddings + metadata | Embedded (pgvector) or file (sqlite-vec) |
| RAG Local | TypeScript/Python | Knowledge retrieval from verified docs | Document chunks + citations | Calls VectorDB, returns to CoreLib |
| Document Store | Markdown + YAML front matter | Source documents for RAG | Psychology, burnout, safety docs | File system, read by RAG |

## Technology decisions

| Decision | Rationale | ADR |
|---|---|---|
| Tauri v2 for desktop | Native binary, small, secure, sidecar support | ADR-001 |
| PostgreSQL + pgcrypto | ACID, relational + vectors, column encryption | ADR-002 |
| Ollama for LLM | Zero API keys, runs offline, quantized models | ADR-001 |
| Engram for memory | Episodic memory, local-first, portable | ADR-002 |
| Bun for runtime | Fast, built-in test runner, TypeScript native | — |
| Biome for lint/format | Fast, unified toolchain | — |
| Vitest + Playwright | Unit, integration, E2E, a11y testing | — |

## Open questions

- Engram MCP server port and protocol details
- Whether VectorDB is embedded in PostgreSQL (pgvector) or standalone (sqlite-vec)
- Sidecar lifecycle management (Tauri sidecar API vs external process manager)
- Model selection and fallback strategy for Ollama
- RAG chunking strategy and embedding model

---

Fin del c4-containers v0.1
