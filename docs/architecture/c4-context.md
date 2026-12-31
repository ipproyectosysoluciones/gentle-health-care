> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** c4-context · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

---
title: System context (C4 level 1)
owner: architecture-team
sources:
  - packages/core/src/**
  - apps/desktop/src/**
  - apps/cli/src/**
verified: 2df65ed
status: draft
---

# System context

Gentle Health Care is a local-first emotional accompaniment application for technology professionals. It runs entirely on the user's device—zero emotional data leaves the machine—and combines evidence-based micro-interventions with a conversational assistant that never diagnoses or prescribes.

```mermaid
flowchart LR
    user(["Tech Professional\nUses desktop app (Tauri + React)\nand CLI companion"])
    assistant["<b>Gentle Health Care</b>\nLocal-first emotional accompaniment\nDesktop app + CLI + Background services"]
    
    subgraph LocalInfra["Local Infrastructure (Sidecars)"]
        pg[(PostgreSQL 16 + pgcrypto)]
        ollama[Ollama LLM Local]
        engram[Engram Memory]
        vector[sqlite-vec / pgvector]
    end
    
    subgraph Knowledge["Knowledge Layer"]
        rag[RAG Local + Verified Licenses]
        docs[Psychology / Burnout / Safety Docs]
    end
    
    user -->|Interacts with| assistant
    assistant -->|Stores emotional data| pg
    assistant -->|LLM inference| ollama
    assistant -->|Context memory| engram
    assistant -->|Vector search| vector
    assistant -->|Knowledge queries| rag
    rag -->|Sources| docs
    rag -->|Embeddings| vector
    
    style user fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style assistant fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style LocalInfra fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
    style Knowledge fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Actor or system | Role | Integration | Owner |
|---|---|---|---|
| Tech Professional | Primary user; records check-ins, stress, takes breaks, chats with companion | Desktop app (Tauri v2 + React 18), CLI (`ghc`) | — |
| PostgreSQL 16 | Sensitive data store: emotional records, stress logs, consents, protocols, retention, activities | Local sidecar, `pgcrypto` column encryption | architecture-team |
| Ollama | Local LLM inference (Llama 3.2, Phi-3, Mistral GGUF) | Local sidecar, HTTP API | architecture-team |
| Engram | Episodic memory: preferences, non-clinical authorized memories | Local sidecar, MCP protocol | architecture-team |
| sqlite-vec / pgvector | Vector embeddings for RAG retrieval | Local, embedded in PostgreSQL or standalone | architecture-team |
| RAG Local | Knowledge retrieval from verified psychology/burnout/safety docs | Local, queries vector store | knowledge-team |

## Open questions

- Exact sidecar orchestration strategy (systemd, Docker Compose, Tauri sidecar API)
- Engram MCP server integration details
- Ollama model management (auto-pull, updates, fallback)
- Backup/restore procedure for all sidecars together

---

Fin del c4-context v0.1
