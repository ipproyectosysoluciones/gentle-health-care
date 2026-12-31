---
title: Voice Companion — States
owner: feature-team
sources:
  - apps/desktop/src/SettingsVoice.tsx
verified: 2df65ed
status: draft
---

# Voice Companion States

## Entity: VoiceSession

```mermaid
stateDiagram-v2
    [*] --> recording: User starts voice input (hold button / wake word)
    recording --> processing: Audio captured, STT running
    processing --> completed: STT + TTS + response done
    processing --> failed: STT/TTS error
    completed --> [*]
    failed --> [*]
    
    note right of recording
        Microphone active.
        VAD detects speech end.
    end note
    
    note right of processing
        STT → Text → LLM/Action → TTS → Audio
    end note
```

## Entity: VoiceSettings

```mermaid
stateDiagram-v2
    [*] --> disabled: Default (both STT/TTS off)
    disabled --> stt_only: User enables STT only
    disabled --> tts_only: User enables TTS only
    disabled --> full: User enables both
    stt_only --> full: User enables TTS
    tts_only --> full: User enables STT
    full --> stt_only: User disables TTS
    full --> tts_only: User disables STT
    full --> disabled: User disables both
    stt_only --> disabled: User disables STT
    tts_only --> disabled: User disables TTS
    * --> [*]: Profile deleted
    
    note right of full
        Both STT and TTS active.
        Voice check-in, conversation, breaks work.
    end note
    
    note right of wakeword
        Sub-state: wakeword_enabled = true
        Background listening for "Hey Gentle"
    end note
```

## Entity: WakeWordDetector

```mermaid
stateDiagram-v2
    [*] --> inactive: Default
    inactive --> listening: User enables wake word
    listening --> triggered: Wake word detected
    triggered --> listening: Audio captured, session started
    listening --> inactive: User disables wake word
```

## Transition Table

| Entity | From | To | Trigger | Guard | Code |
|---|---|---|---|---|---|
| VoiceSession | `recording` | `processing` | VAD detects silence | Audio captured | `VoiceService.processAudio` |
| VoiceSession | `processing` | `completed` | STT + TTS + response done | All steps success | `VoiceService.processAudio` |
| VoiceSession | `processing` | `failed` | STT or TTS error | Error caught | `VoiceService.processAudio` |
| VoiceSettings | Any | Any | User toggles in Settings | Valid combo | `VoiceService.updateSettings` |
| WakeWordDetector | `inactive` | `listening` | User enables wake word | `voice-processing` consent | `WakeWordService.enable` |
| WakeWordDetector | `listening` | `triggered` | Porcupine detects "Hey Gentle" | Audio matches | `WakeWordService.onDetect` |
| WakeWordDetector | `triggered` | `listening` | Session started | VoiceSession created | `WakeWordService.onDetect` |

## Findings

| Finding | Description | Severity |
|---|---|---|
| **Wake word always listening when enabled** | Background process; battery impact on mobile | Medium |
| **No session pause/resume** | Voice session must complete in one go | Low |
| **Consent checked at session start** | If revoked mid-session, completes current | Medium |

## Related States

- **Check-in**: Voice check-in creates CheckIn via STT
- **EmotionalCompanion**: Voice conversation mode
- **ActiveBreaks**: Voice-guided breaks use TTS
- **Consent**: `voice-processing` gates all voice features