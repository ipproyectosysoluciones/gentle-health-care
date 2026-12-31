---
title: Check-in — Flows
owner: feature-team
sources:
  - packages/core/src/services/check-in-service.ts
  - apps/desktop/src/CheckInModal.tsx
verified: 2df65ed
status: draft
---

# Check-in Flows

## Quick Check-in (Desktop)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as CheckInModal
    participant Service as CheckInService
    participant Repo as CheckInRepository
    participant DB as PostgreSQL
    
    U->>UI: Opens check-in modal (clicks "Check-in" button)
    UI->>U: Shows 5-point mood selector, energy/stress sliders, tags, notes
    U->>UI: Selects mood: "Good", Energy: 7, Stress: 4
    U->>UI: Adds tags: ["meeting", "focus"], notes: "Productive morning"
    U->>UI: Clicks "Save"
    UI->>Service: CreateCheckInInput{emotionalState, energyLevel, stressLevel, tags, notes}
    Service->>Service: Validate input (state ∈ 5 values, energy/stress 1-10)
    Service->>Service: Check consent:emotional-data
    alt Consent granted
        Service->>Repo: save(CheckIn)
        Repo->>DB: INSERT INTO check_ins
        DB-->>Repo: OK
        Repo-->>Service: CheckIn
        Service-->>UI: Created CheckIn
        UI-->>U: Success toast + shows in history
    else Consent denied
        Service-->>UI: GHC-CORE-003
        UI-->>U: "Enable emotional data consent in Settings → Privacy"
    end
```

## Quick Check-in (CLI)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant CLI as ghc checkin
    participant Service as CheckInService
    participant Repo as CheckInRepository
    participant DB as PostgreSQL
    
    U->>CLI: ghc checkin --interactive
    CLI->>U: Prompts: "Emotional state (very_low/low/neutral/good/very_good):"
    U->>CLI: good
    CLI->>U: "Energy level (1-10):"
    U->>CLI: 7
    CLI->>U: "Stress level (1-10):"
    U->>CLI: 4
    CLI->>U: "Tags (comma-separated, optional):"
    U->>CLI: meeting,focus
    CLI->>U: "Notes (optional):"
    U->>CLI: Productive morning
    CLI->>Service: CreateCheckInInput
    Service->>Service: Validate + check consent
    alt Consent granted
        Service->>Repo: save(CheckIn)
        Repo->>DB: INSERT INTO check_ins
        DB-->>Repo: OK
        Repo-->>Service: CheckIn
        Service-->>CLI: Created
        CLI-->>U: "✓ Check-in saved (ID: abc-123)"
    else Consent denied
        Service-->>CLI: GHC-CORE-003
        CLI-->>U: "Error: Enable emotional data consent in Settings"
    end
```

## View Check-in History

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as CheckInHistory
    participant Service as CheckInService
    participant Repo as CheckInRepository
    participant DB as PostgreSQL
    
    U->>UI: Opens "History" tab
    UI->>Service: getByUserIdAndDateRange(userId, 30 days ago, now)
    Service->>Repo: findByUserIdAndDateRange
    Repo->>DB: SELECT * FROM check_ins WHERE user_id=? AND created_at BETWEEN ? AND ? ORDER BY created_at DESC
    DB-->>Repo: CheckIn[]
    Repo-->>Service: CheckIn[]
    Service-->>UI: CheckIn[]
    UI->>UI: Render list with mood icons, energy/stress bars, tags
    UI-->>U: Shows chronological list
```

## Edit / Delete Check-in

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as CheckInHistory
    participant Service as CheckInService
    participant Repo as CheckInRepository
    participant DB as PostgreSQL
    
    U->>UI: Clicks "Edit" on a check-in
    UI->>U: Opens modal pre-filled with current values
    U->>UI: Changes stress from 4 to 6, updates notes
    U->>UI: Clicks "Save"
    UI->>Service: update(checkInId, {stressLevel: 6, notes: "..."})
    Service->>Repo: findById(checkInId)
    Repo->>DB: SELECT * FROM check_ins WHERE id=?
    DB-->>Repo: CheckIn
    Repo-->>Service: CheckIn
    Service->>Service: Validate ownership + new values
    Service->>Repo: update(CheckIn{stressLevel: 6, notes: "...", updatedAt: now})
    Repo->>DB: UPDATE check_ins SET stress_level=6, notes=?, updated_at=now WHERE id=?
    DB-->>Repo: OK
    Repo-->>Service: Updated CheckIn
    Service-->>UI: Success
    UI-->>U: "Check-in updated"
    
    alt Delete
        U->>UI: Clicks "Delete", confirms
        UI->>Service: delete(checkInId)
        Service->>Repo: delete(checkInId)
        Repo->>DB: DELETE FROM check_ins WHERE id=?
        DB-->>Repo: OK
        Service-->>UI: Deleted
        UI-->>U: "Check-in deleted"
    end
```

## Burnout Signal Detection (Cross-Feature)

```mermaid
sequenceDiagram
    autonumber
    participant BP as BurnoutPreventionService
    participant CS as CheckInService
    participant Repo as Repositories
    participant DB as PostgreSQL
    
    BP->>CS: getByUserIdAndDateRange(30 days)
    CS->>Repo: findByUserIdAndDateRange
    Repo->>DB: SELECT * FROM check_ins WHERE user_id=? AND created_at > now()-30d
    DB-->>Repo: CheckIn[]
    Repo-->>CS: CheckIn[]
    CS-->>BP: CheckIn[]
    BP->>BP: Analyze indicators
    Note right of BP: low_energy = any check-in energy ≤ 3\nvery_low_emotion = any emotional_state = 'very_low'\nlow_emotion = any emotional_state = 'low'
    alt Risk indicators found
        BP->>UI: Emit BurnoutRiskAssessed event
        UI-->>U: Shows prevention plan offer
    end
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Invalid emotional state | GHC-CORE-001 | "Invalid emotional state. Choose: very_low, low, neutral, good, very_good" |
| Energy not 1-10 | GHC-CORE-001 | "Energy level must be between 1 and 10" |
| Stress not 1-10 | GHC-CORE-001 | "Stress level must be between 1 and 10" |
| Consent denied | GHC-CORE-003 | "Enable emotional data consent in Settings → Privacy" |
| Check-in not found | GHC-CORE-004 | "Check-in not found" |
| DB unavailable | GHC-DB-101 | "Cannot save check-in. Database offline." |