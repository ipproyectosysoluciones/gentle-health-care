---
title: Emotional Companion (GH-F06)
owner: feature-team
sources:
  - apps/desktop/src/CompanionChat.tsx
  - packages/core/src/services/burnout-prevention-service.ts
verified: 2df65ed
status: draft
---

# Emotional Companion (GH-F06)

Conversational accompaniment with strict safety guardrails. Listens, reflects, offers psychoeducational strategies. Never diagnoses, prescribes, or replaces professional care.

## Purpose

- Provide a safe space for emotional expression
- Offer reflective questions and general coping strategies
- Detect safety risks and escalate via Safety Protocol
- Maintain conversation history per consent

## Main Use Cases

1. **Open conversation**: User chats freely; companion responds with empathy + reflection
2. **Guided support**: User asks for help with specific feeling; companion offers relevant exercise
3. **Safety escalation**: Companion detects risk keywords → injects crisis template (bypasses LLM)
4. **History review**: User browses past conversations (if consent granted)

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Chat["CompanionChat.tsx\nMessage list + input + safety banner"]
    end
    
    subgraph Core["@ghc/core"]
        ConvService["ConversationService\nOrchestration + safety check"]
        NLU["NLU Agent (local)\nIntent + entities + sentiment"]
        DM["Dialog Manager\nStrategy selection"]
        RAG["Knowledge Agent\nRAG retrieval"]
        SAF["Safety Agent\nCrisis detection"]
        LLM["LLM Interface\nOllama local inference"]
    end
    
    subgraph Safety["Safety Layer"]
        Templates["Crisis Templates\nCRI-001, CRI-002, BUR-001, FOL-001"]
        Levels["Risk Levels 1-4"]
    end
    
    subgraph Data["Data Layer"]
        PG["PostgreSQL\nconversations, messages"]
        Consent["Consent:conversation-history"]
    end
    
    Chat -->|User message| ConvService
    ConvService -->|Analyze| NLU
    NLU -->|Intent + risk| DM
    DM -->|Strategy| ConvService
    ConvService -->|If knowledge needed| RAG
    ConvService -->|Safety check| SAF
    SAF -->|Risk ≥ 1| Templates
    ConvService -.->|If safe| LLM
    LLM -->|Inference| Ollama[(Ollama)]
    ConvService -->|Persist| PG
    ConvService -.->|Checks| Consent
    
    style UI fill:#2D6A4F,stroke:#F095C8,stroke-width=2px,color:#fff
    style Core fill:#40916C,stroke:#F095C8,stroke-width=2px,color:#fff
    style Safety fill:#B3261E,stroke:#F2B8B5,stroke-width:2px,color:#fff
    style Data fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

| Component | Responsibility | Code |
|---|---|---|
| `ConversationService` | Message flow: safety check → NLU → strategy → RAG → LLM → persist | `packages/conversation/` (planned) |
| `NLU Agent` | Local intent classification (DistilBERT ONNX), sentiment, entities | `packages/conversation/nlu/` |
| `Dialog Manager` | Selects response strategy: reflective, psychoeducational, exercise, safety | `packages/conversation/dialog/` |
| `Knowledge Agent` | RAG queries for psychoeducational content | `packages/knowledge/` |
| `Safety Agent` | Keyword/regex + LLM classifier for crisis detection | `packages/safety/` |
| `CompanionChat` | Desktop: message bubbles, typing indicator, safety banner | `apps/desktop/src/CompanionChat.tsx` |
| Crisis Templates | Fixed responses for Levels 1-4 (no LLM) | `docs/03-security/CLINICAL-SAFETY.md` |

## Safety Protocol Integration

| Level | Trigger | Response | Code Path |
|---|---|---|---|
| 1 | Explicit suicide/self-harm intent | CRI-001 + emergency numbers (024/112/911) | Template injection, no LLM |
| 2 | PHQ-2 ≥ 3 or WHO-5 ≤ 13 | CRI-002 + professional referral | Template injection |
| 3 | Energy ≤ 3 × 3 days | BUR-001 + 14-day plan offer | Template + plan creation |
| 4 | Mental health mention | FOL-001 + 24h follow-up tag | Template + follow-up scheduling |

## Depends on / used by

- **Uses**: Ollama (LLM), RAG (knowledge), Safety Protocol, Consent (`conversation-history`), PostgreSQL
- **Used by**: SafetyProtocol (conversation analysis), BurnoutPrevention (conversation context), PersonalInsights (conversation themes)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md), [0004](../../adr/0004-assistant-no-diagnosis-no-prescription.md), [0005](../../adr/0005-local-rag-verified-licenses.md)