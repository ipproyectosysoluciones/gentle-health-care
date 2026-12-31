---
title: Emotional Companion — Data Model
owner: feature-team
sources:
  - packages/core/src/repositories/**
verified: 2df65ed
status: draft
---

# Emotional Companion Data Model

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CONVERSATION : has
    CONVERSATION ||--o{ MESSAGE : contains
    USER ||--o{ SAFETY_EVENT : triggers
    USER ||--o{ CONSENT : grants
    
    CONVERSATION {
        uuid id PK
        uuid user_id FK
        varchar(20) status
        timestamp started_at
        timestamp ended_at
    }
    
    MESSAGE {
        uuid id PK
        uuid conversation_id FK
        varchar(10) role
        text content
        jsonb metadata
        timestamp created_at
    }
    
    SAFETY_EVENT {
        uuid id PK
        uuid user_id FK
        uuid conversation_id FK
        uuid message_id FK
        smallint level
        varchar(20) template_used
        text assessment
        timestamp created_at
    }
    
    USER {
        uuid id PK
        varchar display_name
        varchar email
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }
    
    CONSENT {
        uuid id PK
        uuid user_id FK
        varchar type
        varchar status
        timestamp granted_at
        timestamp revoked_at
    }
```

## Data Dictionary

### Conversation

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `conversation.id` | uuid | Primary key | UUID v4 | `ConversationService.start` |
| `conversation.user_id` | uuid | FK to user | Current profile | `ConversationService.start` |
| `conversation.status` | varchar(20) | Conversation state | `active`, `ended`, `escalated` | `ConversationService` |
| `conversation.started_at` | timestamp | Start time | UTC | `ConversationService.start` |
| `conversation.ended_at` | timestamp | End time | UTC, nullable | `ConversationService.end` |

### Message

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `message.id` | uuid | Primary key | UUID v4 | `ConversationService.addMessage` |
| `message.conversation_id` | uuid | FK to conversation | — | `ConversationService.addMessage` |
| `message.role` | varchar(10) | Speaker | `user`, `assistant`, `system` | `ConversationService.addMessage` |
| `message.content` | text | Message text | Any text | `ConversationService.addMessage` |
| `message.metadata` | jsonb | Extra data (tokens, model, safety) | JSON | `ConversationService.addMessage` |
| `message.created_at` | timestamp | Creation time | UTC | `ConversationService.addMessage` |

### SafetyEvent

| Entity.field | Type | Meaning | Valid values | Written by |
|---|---|---|---|---|
| `safety_event.id` | uuid | Primary key | UUID v4 | `SafetyService.logEvent` |
| `safety_event.user_id` | uuid | FK to user | Current profile | `SafetyService.logEvent` |
| `safety_event.conversation_id` | uuid | FK to conversation | — | `SafetyService.logEvent` |
| `safety_event.message_id` | uuid | FK to trigger message | — | `SafetyService.logEvent` |
| `safety_event.level` | smallint | Risk level | 1, 2, 3, 4 | `SafetyService.assess` |
| `safety_event.template_used` | varchar(20) | Template ID | `CRI-001`, `CRI-002`, `BUR-001`, `FOL-001` | `SafetyService.respond` |
| `safety_event.assessment` | text | Safety assessment details | Text | `SafetyService.assess` |
| `safety_event.created_at` | timestamp | Event time | UTC | `SafetyService.logEvent` |

## Validation Rules

| Field | Rule | Error Code |
|---|---|---|
| `role` | Must be `user`, `assistant`, or `system` | `GHC-CORE-001` |
| `level` (safety) | Must be 1–4 | `GHC-CORE-001` |
| `template_used` | Must match level | `GHC-CORE-001` |
| Consent | `conversation-history` for messages | `GHC-CORE-003` |
| Safety logging | Always allowed (mandatory) | — |

## PostgreSQL Schema (Planned)

```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','ended','escalated')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(10) NOT NULL CHECK (role IN ('user','assistant','system')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE safety_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
    level SMALLINT NOT NULL CHECK (level BETWEEN 1 AND 4),
    template_used VARCHAR(20) NOT NULL CHECK (template_used IN ('CRI-001','CRI-002','BUR-001','FOL-001')),
    assessment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_conversations_user_date ON conversations(user_id, started_at DESC);
CREATE INDEX idx_messages_conversation_date ON messages(conversation_id, created_at);
CREATE INDEX idx_safety_events_user_date ON safety_events(user_id, created_at DESC);
```

## Retention

- **Conversations**: 365 days default, configurable 30–1825 days
- **Messages**: Same as parent conversation
- **Safety events**: 2555 days (7 years, legal requirement), not user-configurable
- **On profile deletion**: Cascade delete (safety events anonymized per legal hold)

## Open Questions

- Message encryption: pgcrypto on `content` column?
- Metadata schema for `metadata` JSONB (tokens, model, latency)?
- Soft delete for conversations?