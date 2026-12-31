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

## Log

- L1: "Adelante" — Usuario autoriza continuar con Phase 1