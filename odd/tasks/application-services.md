# Fase 2 — Application Services Tests

**Versión:** 0.1
**Estado:** En progreso
**Documento raíz:** PRD v0.2 / SAD v0.2 / TDD v0.2 / Development Guidelines v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.

## Specs

- S1: `StressLogService` debe tener tests unitarios completos (create, getById, getByUserIdAndDateRange, getLatestByUserId, validaciones)
- S2: `BreakSessionService` debe tener tests unitarios completos (start, complete, getActiveByUserId, getByUserId, getById, validaciones)
- S3: `ImpostorExerciseService` debe tener tests unitarios completos (start, complete, getByUserId, getIncompleteByUserId, getById, validaciones)
- S4: `ReflectionService` debe tener tests unitarios completos (create, getByUserId, getByUserIdAndType, getById, validaciones)
- S5: `BurnoutPreventionService` debe tener tests unitarios completos (assessBurnoutRisk, indicadores, niveles de riesgo, acciones recomendadas)
- S6: Todos los tests deben usar mocks in-memory siguiendo el patrón existente
- S7: Cobertura objetivo: ≥90% en services/

## Tasks

- T1: Tests para StressLogService (S1) — `test(core): add StressLogService tests`
- T2: Tests para BreakSessionService (S2) — `test(core): add BreakSessionService tests`
- T3: Tests para ImpostorExerciseService (S3) — `test(core): add ImpostorExerciseService tests`
- T4: Tests para ReflectionService (S4) — `test(core): add ReflectionService tests`
- T5: Tests para BurnoutPreventionService (S5) — `test(core): add BurnoutPreventionService tests`
- T6: Verificar cobertura y ejecutar suite completa — `test(core): verify coverage and run full suite`

## Log

- L1: "Vamos con la fase 2, en el orden recomendado" — Usuario autoriza continuar con Phase 2