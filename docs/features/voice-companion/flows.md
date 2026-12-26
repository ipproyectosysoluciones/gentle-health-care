---
title: Voice Companion — Flows
owner: feature-team
sources:
  - apps/desktop/src/SettingsVoice.tsx
verified: 2df65ed
status: draft
---

# Voice Companion Flows

## Voice Check-In

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as VoiceButton
    participant Audio as AudioManager
    participant STT as STTService (Whisper.cpp)
    participant CheckIn as CheckInService
    participant DB as PostgreSQL
    participant TTS as TTSService (Piper)
    
    U->>UI: Holds voice button / says "Hey Gentle, check in"
    UI->>Audio: startRecording()
    Audio->>U: Visual: recording indicator
    U->>Audio: Speaks: "Energy 5, stress 7, feeling neutral, busy day"
    U->>Audio: Releases button / silence detected (VAD)
    Audio->>STT: transcribe(audioBuffer)
    STT->>STT: Whisper.cpp inference
    STT-->>Audio: {text: "Energy 5, stress 7, feeling neutral, busy day", confidence: 0.92}
    Audio->>CheckIn: parseAndCreate(text)
    CheckIn->>CheckIn: Extract energy=5, stress=7, emotion=neutral, notes="busy day"
    CheckIn->>CheckIn: Validate + check consent:emotional-data
    alt Consent granted
        CheckIn->>DB: INSERT check_in
        DB-->>CheckIn: OK
        CheckIn-->>Audio: CheckIn created
        Audio->>TTS: speak("Check-in saved. Energy 5, stress 7, neutral.")
        TTS->>TTS: Piper inference
        TTS-->>Audio: audioBuffer
        Audio->>U: Plays confirmation
        UI-->>U: Shows check-in summary
    else Consent denied
        CheckIn-->>Audio: GHC-CORE-003
        Audio->>TTS: speak("Enable emotional data consent in Settings")
    end
```

## Voice Conversation

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as CompanionChat
    participant Audio as AudioManager
    participant STT as STTService
    participant Conv as ConversationService
    participant SAF as SafetyAgent
    participant LLM as LLMInterface (Ollama)
    participant TTS as TTSService
    participant DB as PostgreSQL
    
    U->>UI: Taps mic icon / says "Hey Gentle"
    UI->>Audio: startRecording()
    Audio->>U: Recording indicator
    U->>Audio: "I'm feeling really overwhelmed with this project"
    U->>Audio: Stops / VAD
    Audio->>STT: transcribe()
    STT-->>Audio: "I'm feeling really overwhelmed with this project"
    Audio->>Conv: processVoiceMessage(text)
    Conv->>SAF: assessRisk(text)
    alt No risk (Level 0)
        Conv->>LLM: generateResponse(context + text)
        LLM-->>Conv: "It sounds like this project is really weighing on you..."
        Conv->>DB: saveMessage(assistant, response)
        Conv->>TTS: speak(response)
        TTS->>TTS: Piper inference
        TTS-->>Conv: audioBuffer
        Conv-->>Audio: Assistant audio
        Audio->>U: Plays response
        UI->>U: Shows message + plays audio
    else Risk Level 1-4
        Conv->>DB: saveSafetyEvent
        Conv->>TTS: speak(crisisTemplate)
        TTS-->>Conv: audioBuffer
        Conv-->>Audio: Crisis audio
        Audio->>U: Plays crisis template
        UI->>U: Shows safety banner + plays audio
    end
```

## Voice-Guided Break

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as BreakCard
    participant BreakSvc as BreakSessionService
    participant TTS as TTSService
    participant Audio as AudioManager
    
    U->>UI: Starts "5-min Breathing" break
    UI->>BreakSvc: startBreak({type: "micro", duration: 5})
    BreakSvc->>DB: INSERT break_session
    BreakSvc-->>UI: BreakSession
    UI->>TTS: speak(breakInstructions["breathing"])
    TTS->>TTS: Piper: "Inhale for 4 counts. Hold for 4. Exhale for 6."
    TTS-->>UI: audioBuffer
    UI->>Audio: play(audioBuffer)
    Audio->>U: Plays instruction
    
    loop Every 30 seconds
        UI->>TTS: speak(nextInstruction)
        TTS-->>UI: audioBuffer
        UI->>Audio: play(audioBuffer)
        Audio->>U: Plays next instruction
    end
    
    UI->>TTS: speak("Break complete. Well done!")
    TTS-->>UI: audioBuffer
    UI->>Audio: play(audioBuffer)
    Audio->>U: Plays completion
    U->>UI: Clicks "Complete"
    UI->>BreakSvc: completeBreak(sessionId)
```

## Wake Word Activation

```mermaid
sequenceDiagram
    autonumber
    participant Wakeword as WakeWordService (Porcupine)
    participant Audio as AudioManager
    participant UI as App
    participant U as User
    
    loop Continuous (when enabled)
        Audio->>Wakeword: Audio stream (16kHz, 16-bit)
        Wakeword->>Wakeword: Porcupine.process(audioFrame)
        alt "Hey Gentle" detected
            Wakeword->>Audio: stopListening()
            Wakeword->>UI: wakeWordDetected()
            UI->>Audio: startRecording() for voice command
            Audio->>U: "Listening..." indicator
            U->>Audio: Speaks command
            Audio->>STT: transcribe()
            ... (continues as Voice Check-In or Conversation)
        end
    end
```

## Settings: Test Voice

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as SettingsVoice
    participant TTS as TTSService
    participant Audio as AudioManager
    
    U->>UI: Adjusts voice: "es_MX-claude", speed 1.0
    U->>UI: Clicks "Test voice"
    UI->>TTS: speak("Hola, esta es una prueba de voz", {voiceId, speed})
    TTS->>TTS: Piper inference
    TTS-->>UI: audioBuffer
    UI->>Audio: play(audioBuffer)
    Audio->>U: Plays test phrase
    UI-->>U: "Test complete"
```

## Error Handling

| Scenario | Error Code | User Message |
|---|---|---|
| Microphone permission denied | GHC-UI-602 | "Microphone access denied. Enable in System Settings." |
| STT model not found | GHC-LLM-202 | "Speech model not installed. Download in Settings." |
| TTS voice not found | GHC-LLM-202 | "Voice not available. Choose another in Settings." |
| Wake word false positive | (Silent) | (Ignored, returns to listening) |
| Consent denied | GHC-CORE-003 | "Enable voice processing consent in Settings" |
| Audio playback failed | GHC-UI-601 | "Could not play audio. Check audio output." |