---
title: Personal Insights — Data Model
owner: feature-team
sources:
  - packages/core/src/services/**
verified: 2df65ed
status: draft
---

# Personal Insights Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ INSIGHT_SNAPSHOT : generates
    USER ||--o{ PATTERN_DETECTION : triggers
    
    INSIGHT_SNAPSHOT {
        uuid id PK
        uuid user_id FK
        varchar(20) period
        jsonb emotional_trend
        jsonb stress_trend
        jsonb energy_trend
        jsonb break_patterns
        jsonb conversation_themes
        jsonb burnout_risk_history
        timestamp generated_at
    }
    
    PATTERN_DETECTION {
        uuid id PK
        uuid user_id FK
        varchar(30) pattern_type
        jsonb details
        decimal(3,2) confidence
        timestamp detected_at
        boolean acknowledged
    }
    
    USER {
        uuid id PK
        varchar display_name
        varchar email
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }
```

## Data Dictionary

### InsightSnapshot (Generated Periodically)

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `insight_snapshot.id` | uuid | Primary key | UUID v4 | `InsightsService.generateSnapshot` |
| `insight_snapshot.user_id` | uuid | FK to user | Current profile | `InsightsService.generateSnapshot` |
| `insight_snapshot.period` | varchar(20) | Time window | `7d`, `30d`, `90d`, `all` | `InsightsService.generateSnapshot` |
| `insight_snapshot.emotional_trend` | jsonb | Emotional state over time | Array of {date, state, count} | `InsightsService.generateSnapshot` |
| `insight_snapshot.stress_trend` | jsonb | Stress level over time | Array of {date, avg_level, max_level} | `InsightsService.generateSnapshot` |
| `insight_snapshot.energy_trend` | jsonb | Energy level over time | Array of {date, avg_level, min_level} | `InsightsService.generateSnapshot` |
| `insight_snapshot.break_patterns` | jsonb | Break frequency/completion | {total, completed, by_type, compliance_rate} | `InsightsService.generateSnapshot` |
| `insight_snapshot.conversation_themes` | jsonb | Top conversation topics | Array of {theme, count, sentiment} | `InsightsService.generateSnapshot` |
| `insight_snapshot.burnout_risk_history` | jsonb | Risk level over time | Array of {date, risk_level, score} | `InsightsService.generateSnapshot` |
| `insight_snapshot.generated_at` | timestamp | Generation time | UTC | `InsightsService.generateSnapshot` |

### PatternDetection

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `pattern_detection.id` | uuid | Primary key | UUID v4 | `InsightsService.detectPatterns` |
| `pattern_detection.user_id` | uuid | FK to user | Current profile | `InsightsService.detectPatterns` |
| `pattern_detection.pattern_type` | varchar(30) | Pattern identifier | `low_energy_streak`, `high_stress_cluster`, `consistent_checkins`, `break_compliance`, `trigger_pattern` | `InsightsService.detectPatterns` |
| `pattern_detection.details` | jsonb | Pattern specifics | Varies by type | `InsightsService.detectPatterns` |
| `pattern_detection.confidence` | decimal(3,2) | Detection confidence | 0.00–1.00 | `InsightsService.detectPatterns` |
| `pattern_detection.detected_at` | timestamp | Detection time | UTC | `InsightsService.detectPatterns` |
| `pattern_detection.acknowledged` | boolean | User saw it | `true` / `false` | `InsightsService.acknowledge` |

## Pattern Types & Details

| Pattern Type | Trigger | Details Schema | Confidence |
|---|---|---|---|
| `low_energy_streak` | 3+ consecutive days energy ≤ 3 | `{streak_days, start_date, end_date}` | 0.95 |
| `high_stress_cluster` | 3+ days stress ≥ 7 in 7 days | `{count, window_days, dates[]}` | 0.90 |
| `consistent_checkins` | ≥ 5 check-ins/week for 4 weeks | `{weeks_consistent, avg_per_week}` | 0.85 |
| `break_compliance` | Completed / scheduled ratio | `{completed, scheduled, rate}` | 0.80 |
| `trigger_pattern` | Most frequent stress trigger | `{trigger, count, percentage}` | 0.75 |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE insight_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    period VARCHAR(20) NOT NULL CHECK (period IN ('7d','30d','90d','all')),
    emotional_trend JSONB NOT NULL,
    stress_trend JSONB NOT NULL,
    energy_trend JSONB NOT NULL,
    break_patterns JSONB NOT NULL,
    conversation_themes JSONB,
    burnout_risk_history JSONB NOT NULL,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE pattern_detections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pattern_type VARCHAR(30) NOT NULL,
    details JSONB NOT NULL,
    confidence DECIMAL(3,2) NOT NULL CHECK (confidence BETWEEN 0 AND 1),
    detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    acknowledged BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX idx_insight_snapshots_user_period ON insight_snapshots(user_id, period, generated_at DESC);
CREATE INDEX idx_pattern_detections_user_ack ON pattern_detections(user_id, acknowledged, detected_at DESC);
```

## Retention

- **Snapshots**: Keep last 4 per period (7d, 30d, 90d, all) = 16 total
- **Patterns**: 90 days, or until acknowledged
- **On profile deletion**: Cascade delete

## Dashboard Tabs & Visualizations

| Tab | Visualizations | Data Sources |
|---|---|---|
| **Emotional** | Line chart (state over time), distribution pie, avg per week | Check-ins |
| **Stress** | Line chart (level over time), trigger frequency bar, avg per day | Check-ins + Stress logs |
| **Energy** | Line chart (level over time), low-energy days highlight | Check-ins |
| **Patterns** | Frequency heatmap, break completion rate, conversation themes | All |

## Open Questions

- Real-time vs batch snapshot generation?
- User-customizable pattern thresholds?
- Export insights as PDF report?
- ML-based pattern detection vs rule-based?