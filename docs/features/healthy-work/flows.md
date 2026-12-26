---
title: Healthy Work — Flows
owner: feature-team
sources:
  - apps/desktop/src/BreaksLibrary.tsx
  - apps/desktop/src/BurnoutPrevention.tsx
verified: 2df65ed
status: draft
---

# Healthy Work Flows

## Browse Healthy Work Library

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as HealthyWorkLibrary
    participant Content as HealthyWorkContentService
    participant RAG as Knowledge Agent
    participant Docs as RAG Documents
    
    U->>UI: Opens Healthy Work
    UI->>Content: getCategories()
    Content-->>UI: [ergonomics, boundaries, disconnection, visual_health, movement, organizational]
    U->>UI: Selects "Ergonomics"
    UI->>Content: getArticles("ergonomics")
    Content->>RAG: query(category="ergonomics")
    RAG->>Docs: Search embeddings
    Docs-->>RAG: Chunks + citations
    RAG-->>Content: Articles with citations
    Content-->>UI: [{title, summary, source, license}]
    UI-->>U: Renders article cards
    
    U->>UI: Clicks "Monitor Position Guide"
    UI->>Content: getArticle(documentId)
    Content->>RAG: getDocument(documentId)
    RAG-->>Content: Full content + citation
    Content-->>UI: Full article
    UI->>Content: trackView(userId, documentId)
    Content->>DB: INSERT INTO healthy_tip_views
    UI-->>U: Shows article with "Source: OSHA, CC BY"
```

## Create Tiny Habit

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as HabitBuilder
    participant Habit as HabitService
    participant DB as PostgreSQL
    participant Notif as NotificationService
    
    U->>UI: Opens Habit Builder
    UI->>U: Shows templates: Visual Rest, Posture, Hydration, Boundary, Movement
    U->>UI: Selects "Visual Rest", customizes anchor "After 25 min screen"
    U->>UI: Clicks "Create habit"
    UI->>Habit: createHabit({type: "visual_rest", anchor: "after_25min_screen", behavior: "look_20ft_20sec", celebration: "Eyes thanked!"})
    Habit->>DB: INSERT INTO healthy_habits (active=true, streak=0)
    DB-->>Habit: HealthyHabit
    Habit-->>UI: Created
    UI->>Notif: scheduleHabitReminder(habitId, anchor)
    Notif->>NotificationScheduler: Add to queue
    UI-->>U: "Habit created! Reminder set for after 25 min screen time"
```

## Complete Habit (Daily)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as DailyTip / Dashboard
    participant Habit as HabitService
    participant DB as PostgreSQL
    participant Notif as NotificationService
    
    loop When anchor triggered (e.g., 25 min screen time)
        Notif->>OS: Show notification "Time for visual rest! Look 20ft for 20sec 👁️"
        OS-->>U: Notification appears
        U->>OS: Clicks "Done"
        OS->>Notif: habitCompleted(habitId)
        Notif->>Habit: completeHabit(habitId)
        Habit->>DB: UPDATE healthy_habits SET streak_days=streak_days+1, last_completed_at=now WHERE id=?
        DB-->>Habit: OK
        Habit-->>Notif: Success
        Notif->>OS: (Optional) "Streak: 3 days! 🎉"
    end
```

## Daily Habit Reset (Cron)

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Daily Cron (00:05)
    participant Habit as HabitService
    participant DB as PostgreSQL
    
    Cron->>Habit: dailyReset()
    Habit->>DB: SELECT * FROM healthy_habits WHERE active=true
    DB-->>Habit: Habits[]
    loop For each habit
        Habit->>Habit: Check: last_completed_at == yesterday?
        alt Completed yesterday
            Habit->>DB: UPDATE healthy_habits SET completed_today=false WHERE id=?
            (streak preserved, ready for today)
        else Missed yesterday
            Habit->>Habit: Check: last_completed_at < now()-2d?
            alt Missed 2+ days
                Habit->>DB: UPDATE healthy_habits SET streak_days=0, status='abandoned' WHERE id=?
                Habit->>Notif: Send "Habit streak ended. Want to restart?"
            else Missed 1 day
                Habit->>DB: UPDATE healthy_habits SET streak_days=0 WHERE id=?
                (streak reset, still active)
            end
        end
    end
```

## Restart Abandoned Habit

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as HabitBuilder
    participant Habit as HabitService
    participant DB as PostgreSQL
    
    U->>UI: Sees abandoned habit "Visual Rest (streak lost)"
    U->>UI: Clicks "Restart"
    UI->>Habit: restartHabit(habitId)
    Habit->>DB: UPDATE healthy_habits SET streak_days=0, status='active', abandoned_at=NULL WHERE id=?
    DB-->>Habit: OK
    Habit-->>UI: Restarted
    UI-->>U: "Habit restarted! Streak reset to 0."
```

## Organizational Awareness Content

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as HealthyWorkLibrary
    participant Content as HealthyWorkContentService
    participant RAG as Knowledge Agent
    participant Docs as RAG Documents
    
    U->>UI: Selects "Organizational" category
    UI->>Content: getArticles("organizational")
    Content->>RAG: query(category="organizational")
    RAG->>Docs: Search
    Docs-->>RAG: Articles on workload, autonomy, support, fairness, culture
    RAG-->>Content: Articles with citations
    Content-->>UI: Articles
    UI-->>U: Shows articles with disclaimer: "These address organizational factors. Individual habits help, but systemic change requires collective action."
    
    U->>UI: Reads "Job Demands-Resources Model"
    UI->>Content: trackView(userId, documentId)
    Content->>DB: INSERT INTO healthy_tip_views
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| RAG query failed | GHC-RAG-401 | "Could not load articles. Try again later." |
| No documents in category | GHC-RAG-402 | "No content available for this category yet." |
| Habit anchor conflict | GHC-CORE-005 | "You already have a habit for this anchor." |
| Notification permission denied | GHC-UI-602 | "Enable notifications for habit reminders." |