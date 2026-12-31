---
title: Creative Reflection — Flows
owner: feature-team
sources:
  - packages/core/src/services/reflection-service.ts
  - apps/desktop/src/**
verified: 2df65ed
status: draft
---

# Creative Reflection Flows

## Create Reflection

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as ReflectionEditor
    participant Service as ReflectionService
    participant Repo as ReflectionRepository
    participant DB as PostgreSQL
    
    U->>UI: Selects "Gratitude" type
    U->>UI: Writes "Grateful for supportive team..."
    U->>UI: Clicks "Save"
    UI->>Service: createReflection({type: "gratitude", content: "..."})
    Service->>Service: Validate type + content
    Service->>Service: Check consent:emotional-data
    alt Consent granted
        Service->>Repo: save(Reflection)
        Repo->>DB: INSERT INTO reflections
        DB-->>Repo: OK
        Repo-->>Service: Reflection
        Service-->>UI: Created reflection
        UI-->>U: "Reflection saved" + shows in list
    else Consent denied
        Service-->>UI: GHC-CORE-003
        UI-->>U: "Enable emotional data consent in Settings"
    end
```

## View Reflections by Type

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as ReflectionList
    participant Service as ReflectionService
    participant Repo as ReflectionRepository
    participant DB as PostgreSQL
    
    U->>UI: Opens "Achievement" tab
    UI->>Service: findByUserIdAndType(userId, "achievement")
    Service->>Repo: findByUserIdAndType
    Repo->>DB: SELECT * FROM reflections WHERE user_id=? AND type='achievement' ORDER BY created_at DESC
    DB-->>Repo: Reflections[]
    Repo-->>Service: Reflections[]
    Service-->>UI: Reflections[]
    UI-->>U: Renders list of achievement reflections
```

## Reflection Types & Prompts

| Type | Default Prompt |
|---|---|
| `gratitude` | "What are 3 things you're grateful for today?" |
| `achievement` | "What did you accomplish this week?" |
| `challenge` | "What challenged you? How did you respond?" |
| `learning` | "What did you learn today?" |
| `free_form` | "Write whatever's on your mind" |

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Invalid reflection type | GHC-CORE-001 | "Invalid reflection type. Choose: gratitude, achievement, challenge, learning, free_form" |
| Empty content | GHC-CORE-001 | "Reflection cannot be empty" |
| Content too long | GHC-CORE-001 | "Reflection too long (max 10000 characters)" |
| Consent denied | GHC-CORE-003 | "Enable emotional data consent in Settings" |
| DB unavailable | GHC-DB-101 | "Cannot save reflection. Database offline." |