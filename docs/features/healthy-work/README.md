---
title: Healthy Work (GH-F05)
owner: feature-team
sources:
  - apps/desktop/src/BreaksLibrary.tsx
  - apps/desktop/src/BurnoutPrevention.tsx
verified: 2df65ed
status: draft
---

# Healthy Work (GH-F05)

Psychoeducational content and habit-building for healthy work practices: ergonomics, boundaries, disconnection, visual rest, organizational awareness. Content sourced from verified RAG documents.

## Purpose

- Provide evidence-based guidance for healthy work habits
- Address organizational factors (not just individual responsibility)
- Support habit formation through small, actionable recommendations
- Content traceable to verified sources

## Main Use Cases

1. **Ergonomics guide**: Workstation setup, posture, equipment
2. **Boundary setting**: Work hours, communication expectations, saying no
3. **Disconnection rituals**: End-of-day shutdown, weekend separation
4. **Visual health**: 20-20-20 rule, screen distance, lighting
5. **Movement integration**: Micro-movements, standing, walking meetings
6. **Organizational awareness**: Recognize systemic factors affecting well-being

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Library["HealthyWorkLibrary.tsx\nCategories + articles + tips"]
        Tip["DailyTip.tsx\nRotating tip on dashboard"]
        Habit["HabitBuilder.tsx\nTiny habit tracker"]
    end
    
    subgraph Core["@ghc/core"]
        ContentSvc["HealthyWorkContentService\nRAG queries + curation"]
        HabitSvc["HabitService\nTiny habits + streaks"]
        RAG["Knowledge Agent\nVerified sources only"]
    end
    
    subgraph Knowledge["Knowledge Layer"]
        Docs["RAG Documents\nErgonomics, boundaries, org psych"]
        Citations["Source Citations\nTitle, author, license, URL"]
    end
    
    UI -->|Browse| ContentSvc
    ContentSvc -->|Query| RAG
    RAG -->|Search| Docs
    Docs -->|Return| Citations
    UI -->|Habits| HabitSvc
    
    style Knowledge fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

## Content Categories

| Category | Topics | Source Types |
|---|---|---|
| **Ergonomics** | Chair, desk, monitor, keyboard, mouse, lighting | OSHA, ISO 9241, peer-reviewed |
| **Boundaries** | Work hours, email etiquette, meeting limits, availability | Org psych, management research |
| **Disconnection** | Shutdown rituals, notification management, weekend policies | Recovery research, boundary theory |
| **Visual Health** | 20-20-20, blink rate, screen distance, blue light | Ophthalmology, vision research |
| **Movement** | Microbreaks, standing, walking, stretching | Occupational health, physiology |
| **Organizational** | Workload, autonomy, support, fairness, culture | Org psych, JD-R model, ISO 45003 |

## Habit Builder (Tiny Habits)

| Habit Template | Anchor | Behavior | Celebration |
|---|---|---|---|
| Visual rest | After 20 min screen | Look 20ft for 20sec | "Eyes thanked!" |
| Posture check | Hourly timer | Shoulders down, feet flat | "Aligned!" |
| Hydration | Before coffee | Drink water | "Hydrated!" |
| Boundary | End of workday | Close laptop, say "done" | "Boundaried!" |
| Movement | Before meeting | Stand + stretch | "Moved!" |

## Safety Rules

| Rule | Enforcement |
|---|---|
| No individual blame | Content acknowledges organizational factors |
| No medical advice | Ergonomics = guidance, not prescription |
| Source citations | Every tip links to RAG document with license |
| Opt-in only | Feature flag `healthyWork` in config |

## Depends on / used by

- **Uses**: RAG (verified documents), Consent (`emotional-data` for personalization if opted-in), Habit tracking (local storage)
- **Used by**: ActiveBreaks (ergonomic break suggestions), BurnoutPrevention (organizational factors), PersonalInsights (habit patterns)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0005](../../adr/0005-local-rag-verified-licenses.md)