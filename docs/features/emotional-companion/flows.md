---
title: Emotional Companion — Flows
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/CompanionChat.tsx
verified: 2df65ed
status: draft
---

# Emotional Companion Flows

## Normal Conversation

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as CompanionChat
    participant Conv as ConversationService
    participant NLU as NLU Agent
    participant DM as Dialog Manager
    participant RAG as Knowledge Agent
    participant SAF as Safety Agent
    participant LLM as LLM Interface
    participant DB as PostgreSQL
    
    U->>UI: Types message "I'm feeling overwhelmed"
    UI->>Conv: processMessage(userId, "I'm feeling overwhelmed")
    Conv->>SAF: assessRisk(message, context)
    SAF->>SAF: Keyword check + LLM classifier
    alt No risk (Level 0)
        SAF-->>Conv: Level 0
        Conv->>NLU: analyze(message)
        NLU-->>Conv: Intent: express_feeling, Sentiment: negative
        Conv->>DM: selectStrategy(intent, sentiment, context)
        DM-->>Conv: Strategy: reflective_listening
        Conv->>RAG: query("coping strategies overwhelm")
        RAG-->>Conv: Chunks + citations
        Conv->>LLM: generateResponse(strategy, context, ragChunks)
        LLM-->>Conv: "It sounds like you've got a lot on your plate..."
        Conv->>DB: saveMessage(conversationId, assistant, response)
        Conv-->>UI: AssistantMessage
        UI-->>U: Shows response
    else Risk Level 1-4
        SAF-->>Conv: Level N + template
        Conv->>DB: saveSafetyEvent(level, template)
        Conv->>DB: saveMessage(conversationId, system, template)
        Conv-->>UI: SafetyBanner + Template
        UI-->>U: Shows crisis template (no LLM)
    end
```

## Safety Level 1: Imminent Crisis

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI
    participant Conv as ConversationService
    participant SAF as Safety Agent
    participant DB as PostgreSQL
    participant Notif as Notifications
    participant FollowUp as FollowUpService
    
    U->>UI: "I want to kill myself"
    UI->>Conv: processMessage
    Conv->>SAF: assessRisk
    SAF->>SAF: Detects "kill myself" → Level 1
    SAF-->>Conv: Level 1, Template: CRI-001
    Conv->>DB: INSERT safety_event (level=1, template='CRI-001')
    Conv->>DB: INSERT message (role=system, content=CRI-001)
    Conv-->>UI: SafetyBanner (red, non-dismissible) + CRI-001
    UI-->>U: Shows emergency numbers: 024/112/911/local
    Conv->>FollowUp: scheduleFollowUp(userId, level=1)
    FollowUp->>Notif: Schedule 24h + 7d reminders
    Notif-->>U: (24h later) "Checking in on you..."
    Notif-->>U: (7d later) "How are you doing?"
```

## Safety Level 3: Burnout Risk → Prevention Plan

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI
    participant Conv as ConversationService
    participant SAF as Safety Agent
    participant BP as BurnoutPreventionService
    participant DB as PostgreSQL
    participant Notif as Notifications
    
    U->>UI: Check-in: energy=2, stress=8, emotion=very_low
    UI->>Conv: processCheckIn (or direct check-in)
    Conv->>SAF: assessRisk (check-in data)
    SAF->>SAF: Energy ≤ 3 × 3 days → Level 3
    SAF-->>Conv: Level 3, Template: BUR-001
    Conv->>DB: INSERT safety_event (level=3, template='BUR-001')
    Conv->>BP: createPreventionPlan(userId)
    BP->>DB: INSERT prevention_plan (status=active, day=1)
    Conv-->>UI: SafetyBanner (amber) + BUR-001
    UI-->>U: "14-day prevention plan available"
    U->>UI: Clicks "Start plan"
    UI->>BP: startPlan
    BP->>Notif: Schedule daily reminders (days 1-14)
    BP->>Notif: Schedule Day 7 WHO-5 checkpoint
    BP->>Notif: Schedule Day 14 final evaluation
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Ollama unavailable | GHC-LLM-201 | "AI companion unavailable. Try again later." |
| Safety service error | GHC-SAFE-505 | "Safety system error. Contact emergency if in danger." |
| Consent denied | GHC-CORE-003 | "Enable conversation history consent in Settings" |
| DB unavailable | GHC-DB-101 | "Cannot save conversation. Database offline." |