# Fase 1 — Core Domain Contracts

**Versión:** 0.1
**Estado:** Planificada
**Documento raíz:** PRD v0.2 / SAD v0.2 / TDD v0.2 / Development Guidelines v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.

## Specs

- S1: El paquete `@ghc/core` debe exportar los tipos de dominio base: `UserId`, `CheckInId`, `Result<T,E>`, `DomainEvent`, `CheckInCompletedEvent`
- S2: Los branded types deben proporcionar type-safety para IDs: `UserId`, `CheckInId`, `StressId`, `SessionId`, `ExerciseId`, `ReflectionId`, `BreakSessionId`, `ImpostorExerciseId`
- S3: `Result<T,E>` debe implementar Railway-oriented programming: `ok()`, `err()`, `map()`, `mapErr()`, `flatMap()`, `unwrap()`, `unwrapOr()`, `isOk()`, `isErr()`
- S4: `DomainEvent` debe ser la interfaz base para todos los eventos de dominio con `type`, `occurredAt`, `correlationId?`, `causationId?`
- S5: `CheckInCompletedEvent` debe extender `DomainEvent` con `checkInId`, `userId`, `emotionalState`, `energyLevel`, `stressLevel`, `tags?`, `notes?`
- S6: Value objects: `EmotionalState`, `EnergyLevel`, `StressLevel`, `BreakType`, `ImpostorExerciseType`, `ReflectionType`, `BurnoutRiskLevel`
- S7: Repositories interfaces: `CheckInRepository`, `UserRepository`, `StressLogRepository`, `BreakSessionRepository`, `ImpostorExerciseRepository`, `ReflectionRepository`, `PreferencesRepository`

## Tasks

- T1: Value objects tipados (S6) — `feat(core): add domain value objects`
- T2: Branded IDs type-safe (S2) — `feat(core): add branded domain IDs`
- T3: Result<T,E> Railway-oriented (S3) — `feat(core): add Result railway-oriented type`
- T4: DomainEvent base + CheckInCompletedEvent (S4, S5) — `feat(core): add domain events`
- T5: Value objects enumerados (S6) — `feat(core): add domain value objects enums`
- T6: Repository interfaces (S7) — `feat(core): add repository interfaces`
- T7: Barrel exports + tests — `feat(core): add barrel exports and tests`
- T8: Dashboard implementation (01-dashboard.html) — `feat(desktop): implement dashboard with sidebar, metrics, companion, quick actions`
- T9: Check-in Modal implementation (02-checkin-modal.html) — `feat(desktop): implement check-in modal with emotional states, sliders, tags, notes`
- T10: Companion Chat implementation (05-companion-chat.html) — `feat(desktop): implement companion chat with messages, voice, quick actions`
- T11: Impostor Support implementation (06-impostor-support.html) — `feat(desktop): implement impostor support with stepper, exercise cards, progress`
- T12: Burnout Prevention implementation (07-burnout-prevention.html) — `feat(desktop): implement burnout prevention with gauge, indicators, actions`
- T13: Burnout Safety Protocol implementation (07b-burnout-safety.html) — `feat(desktop): implement safety protocol with alert, immediate actions, emergency resources`
- T14: Settings Privacy implementation (08-settings-privacy.html) — `feat(desktop): implement settings with storage comparison, data toggles, danger zone`
- T15: Settings Voice implementation (09-voice-settings.html) — `feat(desktop): implement voice settings with STT/TTS config, wake word, privacy`
- T16: Mobile Dashboard implementation (10-mobile-dashboard.html) — `feat(mobile): implement mobile dashboard with bottom nav, metric cards, companion`
- T17: Mobile Check-in implementation (11-mobile-checkin.html) — `feat(mobile): implement bottom sheet check-in with emotional states, sliders, tags`
- T18: Mobile Voice implementation (12-mobile-voice.html) — `feat(mobile): implement voice visualizer with waveform, controls, quick commands`

## Log

- L1: "Adelante" — Usuario autoriza continuar con Phase 1
- L2: Implemented Dashboard (01-dashboard.html) with React + Vite + Tauri at http://localhost:1420
- L3: Implemented Check-in Modal (02-checkin-modal.html) with accessibility fixes for touch targets and contrast
- L4: Resolved all 104 gentle:design comments across all 13 artboards
- L5: Created all 13 design artboards (01-12) in design/gentle-health-care/
- L6: Implemented Stress Monitor (03-stress-monitor.html) with gauge, indicators, trends, actions
- L7: Implemented all desktop views: Companion Chat, Impostor Support, Burnout Prevention, Burnout Safety, Settings Privacy, Settings Voice
- L8: Implemented all mobile views: Mobile Dashboard, Mobile Check-in, Mobile Voice
- L9: All handoffs reported to gentle:design canvas with previewUrl http://localhost:1420