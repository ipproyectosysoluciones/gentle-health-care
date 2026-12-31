---
title: Voice Companion (GH-F10)
owner: feature-team
sources:
  - apps/desktop/src/SettingsVoice.tsx
  - packages/core/src/services/**
verified: 2df65ed
status: draft
---

# Voice Companion (GH-F10)

Optional local voice interaction: Speech-to-Text (STT) and Text-to-Speech (TTS). User-initiated only, no always-on listening. Local-first (Whisper.cpp, Piper). Text alternative always available.

## Purpose

- Enable hands-free check-ins and conversations
- Provide auditory companion responses
- Maintain privacy: all processing local, no cloud APIs
- Accessibility: full text alternative for all voice features

## Main Use Cases

1. **Voice check-in**: User speaks mood/energy/stress → STT → creates check-in
2. **Voice conversation**: User speaks to companion → STT → LLM → TTS → audio response
3. **Voice-guided breaks**: TTS reads break instructions during break
4. **Wake word** (optional): "Hey Gentle" activates listening (user-enabled only)

## Components (C4 Level 3)

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        VoiceBtn["VoiceButton.tsx\nHold to talk / Tap to toggle"]
        Settings["SettingsVoice.tsx\nSTT/TTS config + test"]
        Wakeword["WakewordSettings.tsx\nWake word + sensitivity"]
    end
    
    subgraph Core["@ghc/core"]
        STT["STT Service\nWhisper.cpp (local)"]
        TTS["TTS Service\nPiper (local)"]
        WakewordSvc["Wake Word Service\nPorcupine / openWakeWord"]
        Audio["Audio Manager\nRecord + playback + VAD"]
    end
    
    subgraph Models["Local Models"]
        Whisper["whisper.cpp\nGGUF: tiny/base/small"]
        Piper["Piper TTS\nONNX: es_MX, en_US voices"]
        Porcupine["Porcupine\nWake word models"]
    end
    
    UI -->|Audio| Audio
    Audio -->|Record| STT
    STT -->|Model| Whisper
    STT -->|Text| Core["Conversation/CheckIn"]
    Core -->|Response| TTS
    TTS -->|Model| Piper
    TTS -->|Audio| Audio
    Audio -->|Playback| UI
    WakewordSvc -.->|Wake word| Porcupine
    WakewordSvc -.->|Trigger| Audio
    
    style Models fill:#1A1218,stroke:#D7A0B8,stroke-width:2px,color:#fff
```

## Voice Settings

| Setting | Options | Default |
|---|---|---|
| `sttEnabled` | true/false | false |
| `ttsEnabled` | true/false | false |
| `voiceId` | Piper voice IDs | `es_MX-claude` / `en_US-lessac` |
| `speed` | 0.5–2.0 | 1.0 |
| `language` | `es`, `en` | From profile |
| `wakewordEnabled` | true/false | false |
| `wakewordSensitivity` | 0.0–1.0 | 0.5 |

## Privacy Guarantees

| Guarantee | Implementation |
|---|---|
| No always-on listening | Audio only captured on explicit user action (hold button) or wake word (opt-in) |
| Local processing only | Whisper.cpp, Piper run locally; no audio leaves device |
| Temp audio auto-deleted | Recordings deleted after STT (configurable, default immediate) |
| `voice-processing` consent required | Separate consent, revocable, defaults to denied |
| Text always available | Every voice feature has text equivalent |

## Model Requirements

| Model | Size (quantized) | RAM | Quality |
|---|---|---|---|
| Whisper tiny | ~39 MB | 1 GB | Basic |
| Whisper base | ~74 MB | 2 GB | Good |
| Whisper small | ~244 MB | 4 GB | Better |
| Piper voice | ~50 MB | 1 GB | Natural |

## Depends on / used by

- **Uses**: Microphone (OS permission), Audio output, Whisper.cpp, Piper, Porcupine (optional), Consent (`voice-processing`), ConversationService, CheckInService
- **Used by**: EmotionalCompanion (voice mode), CheckIn (voice input), ActiveBreaks (voice guidance)

## See also

[Data](data.md) · [States](states.md) · [Flows](flows.md) · ADRs: [0001](../../adr/0001-local-first-architecture.md)