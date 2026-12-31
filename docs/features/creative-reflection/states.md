---
title: Creative Reflection — States
owner: feature-team
sources:
  - packages/core/src/services/reflection-service.ts
  - apps/desktop/src/**
verified: 2df65ed
status: draft
---

# Creative Reflection States

## Entity: Reflection

Reflections are **immutable after creation** (append-only). No updates, only create and delete.

```mermaid
stateDiagram-v2
    [*] --> created: Service.create() succeeds
    created --> deleted: User deletes
    deleted --> [*]
    
    note right of created
        Immutable after creation.
        No edit operation available.
    end note
```

## Transition Table

| From | To | Trigger | Guard | Code |
|---|---|---|---|---|
| `created` | `deleted` | `ReflectionService.delete(id)` | Reflection exists + user owns it | `services/reflection-service.ts` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **No update operation** | Reflections cannot be edited after creation | Info (by design) |
| **No state field** | Inferred from existence | Info |
| **Consent checked at create only** | Revoked consent doesn't hide existing reflections | Medium |

## Related States

- **EmotionalCompanion**: Suggests reflection prompts
- **PersonalInsights**: Reflection themes, frequency, type distribution
- **ImpostorSupport**: Achievement reflections counter impostor feelings
- **BurnoutPrevention**: Values work uses reflections