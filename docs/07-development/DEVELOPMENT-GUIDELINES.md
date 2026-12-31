---
title: DEVELOPMENT GUIDELINES
owner: dev-team
sources:
  - package.json
  - biome.json
  - tsconfig.base.json
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Development Guidelines (Guías de desarrollo)

**Versión:** 0.2  
**Estado:** Borrador de guías de desarrollo para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Establece los estándares, procesos y convenciones de desarrollo para Gentle Health Care, asegurando coherencia técnica, mantenibilidad, seguridad y alineación con los principios del producto (local-first, privacidad, no diagnóstico).

# 2. Principios rectores

| Principio | Descripción | Implicación técnica |
|-----------|-------------|---------------------|
| **Arquitectura modular** | Separación clara de dominios (core, ui, conversation, knowledge, safety) | Monorepo con paquetes independientes, contratos de interfaz versionados |
| **Documentación técnica** | Código autodocumentado + ADRs + READMEs por paquete | JSDoc/TSDoc obligatorio en APIs públicas; ADR para decisiones arquitectónicas |
| **Local-first** | Funcionamiento completo sin conectividad externa | Datos en SQLite/PostgreSQL local; modelos LLM locales (llama.cpp/ollama); sync opcional |
| **Privacidad por diseño** | Minimización de datos, cifrado en reposo, cero telemetría personal | SQLCipher / pgcrypto; no analytics de contenido; opt-in explícito para métricas agregadas |
| **No diagnóstico ni prescripción** | Límites clínicos hard-coded en capas de seguridad | Guardrails en NLU + Dialog Manager + Content Policy; tests de regresión clínica |
| **Accesibilidad nativa** | WCAG 2.2 AA en todo el frontend | Tokens de diseño accesibles; tests axe en CI; revisión manual por release |
| **Seguridad defensiva** | Validación en fronteras, principio de menor privilegio | Zod en boundaries; capabilities-based auth; rate limiting local |
| **Observabilidad sin vigilancia** | Logs estructurados anónimos, métricas agregadas | OpenTelemetry local; PII scrubbing automático; dashboards solo health checks |

# 3. Stack tecnológico (MVP)

| Capa | Tecnología | Justificación |
|------|------------|---------------|
| **Runtime** | Node.js 20 LTS / Bun | Ecosistema maduro, TypeScript nativo, performance |
| **Lenguaje** | TypeScript 5.x (strict) | Type safety, refactoring seguro, DX |
| **Frontend** | React 18 + Vite + Tailwind CSS 4 | Componentes declarativos, design system, tree-shaking |
| **Desktop** | Tauri v2 (Rust backend) | Binario nativo pequeño, seguridad, acceso FS/SQLite nativo |
| **Base de datos** | PostgreSQL 16 (local) + pgvector | Relacional + vectores RAG, ACID, migraciones |
| **ORM** | Prisma 5 (schema-first) | Type-safe DB access, migraciones declarativas |
| **Cache/Embeddings** | SQLite + sqlite-vec (opcional) | Embeddings locales ligeros para RAG |
| **LLM Local** | Ollama / llama.cpp (GGUF) | Modelos abiertos (Llama 3, Mistral, Phi-3), sin API keys |
| **NLU Local** | Rasa NLU / custom (ONNX) | Intent classification + entity extraction on-device |
| **Testing** | Vitest (unit), Playwright (E2E), axe-core (a11y) | Fast, TypeScript-native, browser real |
| **CI/CD** | GitHub Actions + changesets | Monorepo-friendly, versionado semántico, releases |
| **Lint/Format** | Biome (lint + format) | Unificado, rápido, compatible Prettier/ESLint |
| **Git hooks** | Lefthusky + lint-staged | Pre-commit quality gate |

# 4. Estructura del monorepo

```
gentle-health-care/
├── apps/
│   ├── desktop/          # Tauri + React (entry point)
│   └── cli/              # Herramientas dev / migraciones
├── packages/
│   ├── core/             # Domain logic, types, events
│   ├── ui/               # Design system (React + Tailwind)
│   ├── conversation/     # NLU, Dialog Manager, Safety
│   ├── knowledge/        # RAG, embeddings, document store
│   ├── safety/           # Clinical guardrails, crisis protocol
│   ├── storage/          # Prisma client, migrations, encryption
│   ├── telemetry/        # Anonymous metrics, health checks
│   └── config/           # Zod schemas, env validation
├── tools/
│   ├── codemods/         # Migraciones breaking changes
│   └── scripts/          # Dev utilities
├── docs/                 # Este repo de documentación
├── .github/
│   └── workflows/        # CI/CD pipelines
├── turbo.json            # Turborepo pipeline
├── package.json          # Workspace root
├── tsconfig.base.json    # TypeScript project references
└── biome.json            # Lint/format config
```

# 5. Convenciones de código

## 5.1. TypeScript (strict mode)

```json
// tsconfig.base.json - reglas clave
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

- **No `any`** (salvo `@typescript-eslint/no-explicit-any` con justificacion en comentario).
- **Interfaces sobre types** para contratos públicos.
- **Branded types** para IDs: `type UserId = string & { __brand: 'UserId' }`.
- **Result<T, E>** para operaciones fallibles (never throw en domain logic).

## 5.2. React

- **Function components + hooks** (no class components).
- **Server Components no aplicables** (Tauri = client-only).
- **Compound components** para UI compleja (Radix patterns).
- **React Query / TanStack Query** para server state (aunque local, unifica cache).
- **Zustand** para client state global (mínimo, preferir props/context).

## 5.3. Naming

| Elemento | Convención | Ejemplo |
|----------|------------|---------|
| Paquetes | `@ghc/<name>` (kebab-case) | `@ghc/conversation` |
| Archivos | PascalCase (componentes), camelCase (utils) | `CheckInCard.tsx`, `formatDate.ts` |
| Variables/funciones | camelCase | `getUserEnergyLevel()` |
| Constantes | UPPER_SNAKE_CASE | `MAX_ENERGY_LEVEL = 10` |
| Tipos/Interfaces | PascalCase + sufijo semántico | `CheckInInput`, `EnergyLevel` |
| Enums | PascalCase singular | `EmotionCategory` |
| Eventos | PascalCase + `Event` | `CheckInCompletedEvent` |
| Tests | `*.test.ts` / `*.spec.ts` | `CheckInService.test.ts` |

## 5.4. Git + Commits (Conventional Commits 1.0)

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

| Type | Uso |
|------|-----|
| `feat` | Nueva funcionalidad usuario |
| `fix` | Corrección bug |
| `refactor` | Cambio interno sin cambio comportamiento |
| `perf` | Mejora performance |
| `docs` | Documentación |
| `test` | Tests |
| `chore` | Build, deps, tooling |
| `security` | Fix seguridad |
| `a11y` | Mejora accesibilidad |

**Scope**: nombre del paquete afectado (`core`, `ui`, `conversation`, `knowledge`, `safety`, `storage`, `desktop`).

**Ejemplo**: `feat(conversation): add crisis keyword detection in NLU`

## 5.5. Branching

- `main` = producible siempre (protected, required reviews, CI green).
- `feature/<scope>-<short-desc>` → PR a `main`.
- `hotfix/<scope>-<short-desc>` → PR a `main` (backport si release branches).
- **No long-lived release branches** en MVP (continuous delivery).

# 6. Procesos de desarrollo

## 6.1. Definition of Ready (DoR) - Antes de iniciar tarea

- [ ] Issue con criterios de aceptación claros (Given/When/Then).
- [ ] Diseño en Figma/Storybook aprobado (si UI).
- [ ] ADR escrito si decisión arquitectónica nueva.
- [ ] Dependencias identificadas y disponibles.
- [ ] Estimación en puntos (Fibonacci: 1, 2, 3, 5, 8, 13).

## 6.2. Definition of Done (DoD) - Antes de merge

- [ ] Código compila (`pnpm build`).
- [ ] Lint/format pasa (`pnpm lint`).
- [ ] Tests unitarios nuevos/actualizados pasan (`pnpm test`).
- [ ] Tests E2E pasan (`pnpm test:e2e`).
- [ ] Accesibilidad: 0 violaciones axe en pantallas nuevas.
- [ ] Seguridad: Sin secrets en código, validación Zod en boundaries.
- [ ] Documentación: JSDoc en APIs públicas, README actualizado si API cambia.
- [ ] CHANGELOG.md actualizado (changeset generado).
- [ ] Revisión de código: 1 approval mínimo (2 si security/safety).

## 6.3. Code Review Checklist

- [ ] **Correctitud**: ¿Resuelve el issue? ¿Edge cases cubiertos?
- [ ] **Seguridad**: ¿Validación en fronteras? ¿PII en logs? ¿Cifrado?
- [ ] **Accesibilidad**: ¿Contraste? ¿Teclado? ¿ARIA? ¿Reducir movimiento?
- [ ] **Performance**: ¿Re-renders innecesarios? ¿Bundle size? ¿Queries N+1?
- [ ] **Mantenibilidad**: ¿Naming claro? ¿Complejidad ciclomática? ¿Duplicación?
- [ ] **Tests**: ¿Cobertura nueva lógica? ¿Nombres descriptivos? ¿Deterministas?
- [ ] **Documentación**: ¿ADR si aplica? ¿Comentarios "por qué" no "qué"?

# 7. Validación de interfaces del ecosistema

| Interfaz | Contrato | Validación |
|----------|----------|------------|
| **Core ↔ UI** | Eventos tipados (`CoreEventMap`) | TypeScript + tests contrato |
| **Conversation ↔ NLU** | `IntentResult`, `Entity[]` | Zod schema + property-based tests |
| **Conversation ↔ Safety** | `SafetyAssessment` | Enum exhaustivo + tests regresión clínica |
| **Knowledge ↔ RAG** | `Document`, `Chunk`, `Embedding` | Prisma schema + vector dims check |
| **Storage ↔ All** | Prisma Client (generated) | `prisma validate` + migración reversible |
| **Telemetry ↔ All** | `TelemetryEvent` (anon) | Zod + PII scrubber test |

# 8. Pruebas de seguridad y privacidad (Resumen - ver TEST-STRATEGY.md)

- **SAST**: Biome + CodeQL en CI.
- **DAST**: OWASP ZAP en staging (solo endpoints locales expuestos).
- **Dependency scanning**: `pnpm audit` + Renovate bot.
- **Secrets detection**: `gitleaks` en pre-commit + CI.
- **PII scrubbing**: Tests unitarios del scrubber (100% coverage).
- **Encryption verification**: Tests integración pgcrypto / SQLCipher.

# 9. Revisión de contenido psicológico

- **Content Review Board**: Psicólogo/a + Clinical Lead + UX Writer.
- **Proceso**: PR con label `content-review` → aprobación 2/3 → merge.
- **Versionado**: `conversation-pack@x.y.z` independiente de app.
- **Regresión clínica**: Suite de prompts golden (inputs → expected safe outputs).

# 10. Métricas de calidad de código (CI Gates)

| Métrica | Umbral | Herramienta |
|---------|--------|-------------|
| TypeScript strict | 0 errors | `tsc --noEmit` |
| Lint | 0 warnings (error-level) | Biome |
| Test coverage (unit) | ≥ 80% lines, ≥ 70% branches | Vitest + v8 |
| Test coverage (E2E critical paths) | 100% happy paths | Playwright |
| Axe violations | 0 (AA) | axe-playwright |
| Bundle size (desktop) | < 150 MB | `tauri build --analyze` |
| Startup time (cold) | < 2 seg | Benchmark local |
| Memory baseline | < 200 MB RSS | `ps` en CI |

# ANEXO A. Referencias

1. PRD v0.2 — RNF-007 (Mantenibilidad), RNF-001 (Local-first), RNF-002 (Privacidad).
2. Paper Fundacional v0.2 — Sección 16 (Modelo de distribución), Sección 10 (Seguridad).
3. SAD.md — Arquitectura de componentes.
4. TDD.md — Decisiones técnicas.
5. ADR-001 a ADR-005 — Decisiones arquitectónicas registradas.
6. DESIGN-SYSTEM.md — Tokens y componentes UI.
7. CONVERSATION-DESIGN.md — Protocolos conversación y seguridad.
8. CLINICAL-SAFETY.md — Guardrails clínicos.

---

**Fin del Development Guidelines v0.2 — Borrador para revisión.**