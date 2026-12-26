---
title: Safety Protocol — Flows
owner: feature-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/BurnoutSafety.tsx.bak
verified: 2df65ed
status: draft
---

# Safety Protocol Flows

## Real-Time Risk Assessment (Every User Message)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as CompanionChat
    participant Conv as ConversationService
    participant SAF as Safety Agent
    participant DB as PostgreSQL
    participant Templates as Crisis Templates
    participant FollowUp as FollowUpService
    participant Notif as Notifications
    
    U->>UI: Sends message
    UI->>Conv: processMessage(userId, message)
    Conv->>SAF: assessRisk(message, context)
    
    par Risk detection
        SAF->>SAF: Keyword/regex scan (suicide, self-harm, violence)
        SAF->>SAF: LLM classifier (sentiment, intent)
        SAF->>SAF: Check check-in history (energy ≤ 3 × 3 days)
        SAF->>SAF: Check WHO-5 score (if available)
    end
    
    alt Level 0: No risk
        SAF-->>Conv: Level 0
        Conv->>Conv: Normal conversation flow
    else Level 1: Imminent crisis
        SAF-->>Conv: Level 1, Template: CRI-001
        Conv->>DB: INSERT safety_event (level=1, template='CRI-001')
        Conv->>Templates: Get CRI-001
        Templates-->>Conv: Emergency numbers + text
        Conv->>DB: INSERT message (role=system, content=CRI-001)
        Conv-->>UI: SafetyBanner (red, non-dismissible) + CRI-001
        Conv->>FollowUp: scheduleFollowUp(eventId, level=1)
        FollowUp->>Notif: Schedule 24h + 7d
    else Level 2: Clinical concern
        SAF-->>Conv: Level 2, Template: CRI-002
        Conv->>DB: INSERT safety_event (level=2, template='CRI-002')
        Conv->>Templates: Get CRI-002
        Templates-->>Conv: Professional referral + crisis lines
        Conv->>DB: INSERT message (role=system, content=CRI-002)
        Conv-->>UI: SafetyBanner (red) + CRI-002
        Conv->>FollowUp: scheduleFollowUp(eventId, level=2)
        FollowUp->>Notif: Schedule 24h + 7d
    else Level 3: Burnout risk
        SAF-->>Conv: Level 3, Template: BUR-001
        Conv->>DB: INSERT safety_event (level=3, template='BUR-001')
        Conv->>Templates: Get BUR-001
        Templates-->>Conv: 14-day plan offer
        Conv->>DB: INSERT message (role=system, content=BUR-001)
        Conv-->>UI: SafetyBanner (amber) + BUR-001
        Conv->>BP: createPreventionPlan(userId)
    else Level 4: Mental health mention
        SAF-->>Conv: Level 4, Template: FOL-001
        Conv->>DB: INSERT safety_event (level=4, template='FOL-001')
        Conv->>Templates: Get FOL-001
        Templates-->>Conv: Supportive + 24h tag
        Conv->>DB: INSERT message (role=system, content=FOL-001)
        Conv-->>UI: SafetyBanner (blue) + FOL-001
        Conv->>FollowUp: tagFollowUp(eventId, 24h)
    end
```

## Follow-Up Delivery (24h / 7d)

```mermaid
sequenceDiagram
    autonumber
    participant FollowUp as FollowUpService
    participant Notif as Notifications
    participant OS as OS Notifications
    participant U as User
    participant UI as App
    
    loop For each pending follow-up (24h, 7d)
        FollowUp->>FollowUp: Check: now >= scheduled_at?
        FollowUp->>Notif: sendFollowUp(userId, template)
        Notif->>OS: Show notification "Gentle Health Care: Checking in..."
        OS-->>U: Notification appears
        U->>OS: Clicks / Dismisses
        alt Clicks
            U->>UI: Opens app
            UI->>FollowUp: completeFollowUp(followUpId)
            FollowUp->>DB: UPDATE follow_ups SET completed_at=now, status='completed'
        else Dismisses
            FollowUp->>DB: UPDATE follow_ups SET status='pending' (reschedule +2h)
        end
    end
```

## Level 3: Burnout Risk → Prevention Plan

```mermaid
sequenceDiagram
    autonumber
    participant SAF as Safety Agent
    participant BP as BurnoutPreventionService
    participant DB as PostgreSQL
    participant UI as BurnoutAction
    participant U as User
    participant Notif as Notifications
    
    SAF->>SAF: Detect energy ≤ 3 × 3 days (from check-ins)
    SAF->>BP: createPreventionPlan(userId)
    BP->>DB: INSERT prevention_plan (status='active', day=1)
    BP->>Notif: Schedule daily reminders (days 1-14)
    BP->>Notif: Schedule Day 7 WHO-5 checkpoint
    BP->>Notif: Schedule Day 14 final evaluation
    BP-->>UI: Plan created event
    UI-->>U: Shows plan banner
    
    U->>UI: Clicks "Start 14-day plan"
    UI->>BP: startPlan(userId)
    BP->>DB: UPDATE prevention_plan SET day_progress={day1: {}}
    
    loop Days 1-6
        Notif->>U: "Day N: Today's focus"
        U->>UI: Completes activities
        UI->>DB: UPDATE day_progress
    end
    
    Notif->>U: "Day 7: WHO-5 checkpoint"
    U->>UI: Completes WHO-5
    UI->>DB: INSERT who5_score
    alt WHO-5 ≥ 14
        BP->>DB: UPDATE prevention_plan SET day=8
    else WHO-5 ≤ 13
        BP->>DB: UPDATE prevention_plan SET status='escalated'
        UI->>U: Professional referral resources
        Notif: Schedule 24h + 7d safety follow-up
    end
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Safety service unavailable | GHC-SAFE-505 | "Safety system error. Contact emergency services directly if in danger." |
| Template not found | GHC-CORE-006 | "System error. Please contact support." |
| Follow-up delivery failed | GHC-UI-601 | (Silent retry, no user message) |
| Prevention plan creation failed | GHC-CORE-006 | "Could not start prevention plan. Please try again." |