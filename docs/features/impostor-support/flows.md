---
title: Impostor Support — Flows
owner: feature-team
sources:
  - packages/core/src/services/impostor-exercise-service.ts
verified: 2df65ed
status: draft
---

# Impostor Support Flows

## Start Exercise

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as ImpostorSupport
    participant Service as ImpostorExerciseService
    participant Repo as ImpostorExerciseRepository
    participant DB as PostgreSQL
    participant RAG as Knowledge Agent
    
    U->>UI: Selects "Reframing" exercise
    UI->>Service: startExercise({type: "reframing"})
    Service->>Service: Validate type
    Service->>Service: Check consent:emotional-data
    alt Consent granted
        Service->>RAG: query("cognitive reframing impostor syndrome")
        RAG-->>Service: Chunks + citations
        Service->>Service: Generate prompt from template + RAG
        Service->>Repo: save(ImpostorExercise{prompt, completed:false})
        Repo->>DB: INSERT INTO impostor_exercises
        DB-->>Repo: OK
        Repo-->>Service: ImpostorExercise
        Service-->>UI: Exercise with prompt
        UI-->>U: Shows guided prompt + text area
    else Consent denied
        Service-->>UI: GHC-CORE-003
        UI-->>U: "Enable emotional data consent in Settings"
    end
```

## Complete Exercise

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI
    participant Service as ImpostorExerciseService
    participant Repo as ImpostorExerciseRepository
    participant DB as PostgreSQL
    
    U->>UI: Writes response to prompt
    U->>UI: Clicks "Complete"
    UI->>Service: completeExercise(exerciseId, response)
    Service->>Repo: update(ImpostorExercise{response, completed:true, completedAt:now})
    Repo->>DB: UPDATE impostor_exercises SET response=?, completed=true, completed_at=now WHERE id=?
    DB-->>Repo: OK
    Repo-->>Service: Updated ImpostorExercise
    Service-->>UI: Success
    UI-->>U: "Exercise completed! 🎉" + optional reflection prompt
```

## Exercise Types & Prompts

| Type | Prompt Template |
|---|---|
| `reframing` | "You're having the thought: '[impostor thought]'. What evidence supports this? What contradicts it? What would you tell a colleague with this thought?" |
| `evidence_log` | "List 3 specific things you accomplished this week, no matter how small. For each, note the skill or effort involved." |
| `strengths_inventory` | "What are your top 5 professional strengths? For each, give a recent example where you used it." |
| `growth_mindset` | "Describe a recent challenge. What did you learn? How did you grow? What would you do differently next time?" |

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Invalid exercise type | GHC-CORE-001 | "Invalid exercise type. Choose: reframing, evidence_log, strengths_inventory, growth_mindset" |
| Consent denied | GHC-CORE-003 | "Enable emotional data consent in Settings" |
| Exercise already completed | GHC-CORE-005 | "This exercise was already completed" |
| DB unavailable | GHC-DB-101 | "Cannot save exercise. Database offline." |