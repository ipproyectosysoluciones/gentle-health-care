---
title: Impostor Support (GH-F07)
owner: feature-team
sources:
  - packages/core/src/services/impostor-exercise-service.ts
verified: 2df65ed
status: draft
---

# Impostor Support (GH-F07)

Evidence-based exercises for impostor syndrome: cognitive reframing, evidence logging, strengths inventory, growth mindset. Helps differentiate observable facts from negative self-assessments.

## Purpose

- Provide structured exercises for impostor feelings
- Promote realistic self-assessment based on evidence
- Reduce impact of impostor thoughts on well-being
- Remain supportive, never dismissive

## Main Use Cases

1. **Reframing**: User describes situation → guided cognitive restructuring
2. **Evidence log**: User records accomplishments → builds competence evidence base
3. **Strengths inventory**: User identifies strengths → counters negative self-talk
4. **Growth mindset**: User reframes challenges as learning opportunities

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Desktop["ImpostorSupport.tsx\nExercise selector + guided flow"]
        CLI["impostor.ts\nCLI: --type reframing --prompt"]
    end
    
    subgraph Core["@ghc/core"]
        Service["ImpostorExerciseService\nExercise lifecycle"]
        Repo["ImpostorExerciseRepository\nInterface"]
        Model["ImpostorExercise model\nType, prompt, response"]
        VO["Value Objects\nImpostorExerciseType validation"]
    end
    
    subgraph Adapters["Repository Adapters"]
        PG["PostgreSQL adapter\n(planned)"]
        Mem["In-memory adapter\n(dev/test)"]
    end
    
    UI -->|StartExerciseInput| Service
    Service -->|ImpostorExercise| Repo
    Repo -->|impl| PG
    Repo -.->|dev| Mem
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width:2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width:2px,color:#fff
    style Adapters fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `ImpostorExerciseService` | Exercise flow, prompt generation, response storage | `packages/core/src/services/impostor-exercise-service.ts` |
| `ImpostorExerciseRepository` | Interface: save, findById, findByUserIdAndDateRange, update | `packages/core/src/repositories/impostor-exercise-repository.ts` |
| `ImpostorExercise` model | Entity: id, userId, exerciseType, prompt, response, completed, timestamps | `packages/core/src/domain/models.ts` |
| Value Objects | `ImpostorExerciseType`: reframing, evidence_log, strengths_inventory, growth_mindset | `packages/core/src/domain/value-objects.ts` |

## Exercise Types

| Type | Description | Prompt Example |
|---|---|---|
| `reframing` | Cognitive restructuring of impostor thought | "What evidence supports this thought? What contradicts it?" |
| `evidence_log` | Record concrete accomplishments | "List 3 things you did well this week" |
| `strengths_inventory` | Identify personal/professional strengths | "What strengths did you use in your last project?" |
| `growth_mindset` | Reframe challenges as growth | "What did you learn from a recent difficulty?" |

## Depends on / used by

- **Uses**: User profile, Consent (`emotional-data`), PostgreSQL, RAG (psychoeducational content)
- **Used by**: EmotionalCompanion (suggests exercises), PersonalInsights (exercise patterns), BurnoutPrevention (impostor as risk factor)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0004](../../adr/0004-assistant-no-diagnosis-no-prescription.md)