---
title: Safety Protocol (GH-F12)
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/BurnoutSafety.tsx.bak
verified: 2df65ed
status: draft
---

# Safety Protocol (GH-F12)

Four-level risk assessment and response system. Detects crisis signals, injects fixed templates (bypasses LLM), logs events, schedules follow-ups. Professional review required before production.

## Purpose

- Recognize expressions indicating self-harm, suicide risk, violence, immediate danger
- Differentiate emotional distress from urgent risk signals
- Respond with clear, direct, non-judgmental crisis templates
- Recommend emergency/professional contact per risk level
- Never promise external intervention beyond app capabilities
- Log all safety events for audit and follow-up

## Main Use Cases

1. **Real-time monitoring**: Every user message analyzed for risk keywords
2. **Level 1 (Imminent)**: Explicit suicide/self-harm → CRI-001 + emergency numbers
3. **Level 2 (Clinical)**: PHQ-2 ≥ 3 or WHO-5 ≤ 13 → CRI-002 + referral
4. **Level 3 (Burnout)**: Energy ≤ 3 × 3 days → BUR-001 + 14-day plan
5. **Level 4 (Mention)**: Mental health mention → FOL-001 + 24h follow-up
6. **Follow-up automation**: 24h and 7d check-ins after Level 1-2 events

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph Input["Input Analysis"]
        Msg["User Message"]
        NLU["NLU Agent\nKeywords + sentiment + LLM classifier"]
        CheckIn["Check-in Data\nEnergy ≤ 3 × 3 days"]
        WHO5["WHO-5 Score\n≤ 13"]
    end
    
    subgraph Engine["Safety Engine"]
        Level1["Level 1: Imminent Crisis\nKeywords: suicide, kill myself, etc."]
        Level2["Level 2: Clinical Concern\nPHQ-2 ≥ 3 or WHO-5 ≤ 13"]
        Level3["Level 3: Burnout Risk\nEnergy ≤ 3 × 3 days"]
        Level4["Level 4: Mental Health Mention\nTherapy, depression, anxiety words"]
    end
    
    subgraph Response["Response Generation"]
        T1["CRI-001 Template\nEmergency numbers: 024/112/911/local"]
        T2["CRI-002 Template\nProfessional referral resources"]
        T3["BUR-001 Template\n14-day prevention plan offer"]
        T4["FOL-001 Template\nSupportive + 24h follow-up tag"]
    end
    
    subgraph Logging["Audit & Follow-up"]
        Log["SafetyEvent Log\nImmutable, encrypted"]
        FollowUp["Follow-up Scheduler\n24h + 7d reminders"]
        Escalation["Professional Referral\nDirectory + contact info"]
    end
    
    Input -->|Analyze| Engine
    Engine -->|Level 1| T1
    Engine -->|Level 2| T2
    Engine -->|Level 3| T3
    Engine -->|Level 4| T4
    T1 -->|Log| Log
    T2 -->|Log| Log
    T3 -->|Log + Create Plan| Log
    T4 -->|Log + Schedule| Log
    Log -->|Trigger| FollowUp
    T2 -->|Trigger| Escalation
    
    style Engine fill:#B3261E,stroke:#F2B8B5,stroke-width:2px,color:#fff
    style Response fill:#FFEBEE,stroke:#B3261E,stroke-width:2px,color:#fff
```

## Crisis Templates (Fixed, No LLM)

| Template | Level | Content Summary |
|---|---|---|
| **CRI-001** | 1 | "I'm very concerned... Contact emergency NOW: 024 (Spain), 112 (EU), 911 (US), local crisis line. You don't have to face this alone." |
| **CRI-002** | 2 | "What you're describing sounds really difficult... Please consider reaching out to a mental health professional or crisis line: [local resources]" |
| **BUR-001** | 3 | "I notice you've been feeling low energy... This could be burnout. Would you like to start a 14-day prevention plan?" |
| **FOL-001** | 4 | "Thank you for sharing... Remember professional support is available: [resources]" |

## Risk Level Definitions

| Level | Name | Trigger | Response Time | Follow-up |
|---|---|---|---|---|
| 1 | Imminent Crisis | Explicit self-harm/suicide/violence keywords | Immediate (< 500ms) | 24h + 7d automated |
| 2 | Clinical Concern | PHQ-2 ≥ 3 OR WHO-5 ≤ 13 | Immediate | 24h + 7d automated |
| 3 | Burnout Risk | Energy ≤ 3 for 3+ consecutive days | Next interaction | Plan checkpoints (Day 7, 14) |
| 4 | Mention Follow-up | Mental health keywords (therapy, depression, anxiety) | Next interaction | 24h proactive check-in |

## Depends on / used by

- **Uses**: NLU (keywords + LLM classifier), Check-in data, WHO-5 scores, Conversation history, Professional resource database, Consent (`emotional-data` + mandatory safety logging)
- **Used by**: EmotionalCompanion (every message), BurnoutPrevention (Level 3 trigger), Notifications (follow-up reminders)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0004](../../adr/0004-assistant-no-diagnosis-no-prescription.md)