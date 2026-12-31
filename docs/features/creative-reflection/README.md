---
title: Creative Reflection (GH-F08)
owner: feature-team
sources:
  - apps/desktop/src/**
  - packages/core/src/services/reflection-service.ts
verified: 2df65ed
status: draft
---

# Creative Reflection (GH-F08)

Free-form personal reflection with categorization. Helps organize thoughts, distinguish facts from interpretations, identify controllable aspects, and clarify priorities.

## Purpose

- Provide private space for unstructured reflection
- Support categorization: gratitude, achievement, challenge, learning, free-form
- Help separate facts, interpretations, emotions
- Identify what's within user's control
- Build personal priority list

## Main Use Cases

1. **Daily reflection**: End-of-day note with category
2. **Gratitude practice**: Regular gratitude entries
3. **Achievement tracking**: Record wins (counters impostor syndrome)
4. **Challenge processing**: Work through difficult situations
5. **Learning capture**: Document insights from work

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Desktop["ReflectionEditor.tsx\nCategory selector + rich text"]
        CLI["reflection.ts\nCLI: --type gratitude --content"]
    end
    
    subgraph Core["@ghc/core"]
        Service["ReflectionService\nCRUD + categorization"]
        Repo["ReflectionRepository\nInterface"]
        Model["Reflection model\nType, content, timestamp"]
        VO["Value Objects\nReflectionType validation"]
    end
    
    subgraph Adapters["Repository Adapters"]
        PG["PostgreSQL adapter\n(planned)"]
        Mem["In-memory adapter\n(dev/test)"]
    end
    
    UI -->|CreateReflectionInput| Service
    Service -->|Reflection| Repo
    Repo -->|impl| PG
    Repo -.->|dev| Mem
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style Adapters fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `ReflectionService` | Create/read/update/delete reflections, category filtering | `packages/core/src/services/reflection-service.ts` |
| `ReflectionRepository` | Interface: save, findById, findByUserIdAndDateRange, findByType, delete | `packages/core/src/repositories/reflection-repository.ts` |
| `Reflection` model | Entity: id, userId, type, content, createdAt | `packages/core/src/domain/models.ts` |
| Value Objects | `ReflectionType`: gratitude, achievement, challenge, learning, free_form | `packages/core/src/domain/value-objects.ts` |

## Reflection Types

| Type | Purpose | Prompt |
|---|---|---|
| `gratitude` | Cultivate appreciation | "What are 3 things you're grateful for today?" |
| `achievement` | Counter impostor syndrome | "What did you accomplish this week?" |
| `challenge` | Process difficulties | "What challenged you? How did you respond?" |
| `learning` | Capture insights | "What did you learn today?" |
| `free_form` | Unstructured | "Write whatever's on your mind" |

## Depends on / used by

- **Uses**: User profile, Consent (`emotional-data`), PostgreSQL
- **Used by**: EmotionalCompanion (suggests reflection), PersonalInsights (reflection themes), ImpostorSupport (achievement entries), BurnoutPrevention (values work)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0002](../../adr/0002-context-memory-sensitive-data-separation.md)