---
title: AGENTS
owner: dev-team
sources:
  - packages/core/**
  - apps/desktop/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Agents (AGENTS)

**Versión:** 0.2  
**Estado:** Borrador de agentes para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define la arquitectura de agentes de Gentle Health Care: roles, responsabilidades, límites, protocolos de comunicación y gobernanza. Un "agente" es cualquier componente autónomo que percibe, decide y actúa sobre el sistema o el usuario.

# 2. Modelo de agentes

```mermaid
graph TD
    U[Usuario] <---> A[Asistente Principal]
    A --> NLU[NLU Local]
    A --> DM[Dialog Manager]
    A --> RAG[Knowledge Agent]
    A --> SAF[Safety Agent]
    A --> SCH[Scheduler Agent]
    A --> SYS[System Agent]
    NLU -->|Intent + Entities| DM
    DM -->|Action Plan| A
    RAG -->|Chunks + Citas| DM
    SAF -->|Assessment| DM
    SCH -->|Triggers| A
    SYS -->|Health/Config| A
```

# 3. Roles y responsabilidades

## 3.1. Usuario local (Human Agent)

| Responsabilidad | Detalle |
|-----------------|---------|
| **Fuente de verdad** | Proporciona check-ins, conversaciones, preferencias, consentimientos. |
| **Control total** | Inicia/detiene interacciones, configura privacidad, elimina datos. |
| **Toma de decisiones** | Elige si sigue recomendaciones, busca ayuda profesional, comparte datos. |
| **Feedback** | Reporta utilidad, errores, falsos positivos/negativos. |

**Límites**: No puede modificar código, protocolos de seguridad, ni lógica clínica.

## 3.2. Asistente Principal (Primary Assistant Agent)

| Responsabilidad | Detalle |
|-----------------|---------|
| **Orquestación** | Recibe input usuario → NLU → Dialog Manager → genera respuesta. |
| **Personalización** | Adapta tono, frecuencia, sugerencias a perfil e historial. |
| **Memoria contextual** | Usa Engram (memoria episódica) + PostgreSQL (datos estructurados). |
| **Proactividad** | Inicia check-ins, sugiere pausas, detecta patrones de riesgo. |
| **Transparencia** | Cita fuentes al ofrecer psicoeducación; explica limitaciones. |

**Límites duros (hard-coded, no configurables):**
- **Nunca** emite diagnóstico clínico (DSM/CIE).
- **Nunca** prescribe medicación, dosis, tratamientos médicos.
- **Nunca** sustituye a profesional de salud mental.
- **Nunca** comparte datos sin consentimiento explícito granular.
- **Nunca** persiste contenido emocional en logs/telemetría.
- **Siempre** activa Safety Agent ante keywords de crisis.

## 3.3. Agentes especializados (Sub-agents)

### 3.3.1. NLU Agent (Natural Language Understanding)

| Función | Detalle |
|---------|---------|
| **Clasificación de intención** | 13 intents principales (ver CONVERSATION-DESIGN.md §3.2). |
| **Extracción de entidades** | energy, emotion, focus, source, intensity, phase, type, domain, urgency. |
| **Análisis de sentimiento** | VADER / transformer local → score -1..1 + magnitude. |
| **Detección de idioma** | ES/EN (MVP), extensible. |
| **Confianza** | Umbral 0.75; below → `fallback` intent + clarificación. |

**Tecnología**: ONNX Runtime + modelo DistilBERT fine-tuned (cuantizado INT8, < 50 MB).

### 3.3.2. Dialog Manager Agent

| Función | Detalle |
|---------|---------|
| **Selección de estrategia** | Basada en intent, contexto, historial, SafetyAssessment. |
| **Gestión de turno** | Turn-taking, interrupciones, silencios, cambio de tema. |
| **Plantillas de respuesta** | Templates tipados + slots (no LLM free-form en MVP). |
| **Política de oferta** | Máx 2 ofertas de cápsula por conversación; respeta rechazo. |
| **Escalado** | Pasa a Safety Agent si assessment ≥ nivel 2. |

### 3.3.3. Knowledge Agent (RAG)

| Función | Detalle |
|---------|---------|
| **Indexación** | Chunking semántico (500 tokens, overlap 50), embeddings locales (BGE-small-es). |
| **Recuperación** | Hybrid search (BM25 + vector cosine), top-k=5, rerank cross-encoder. |
| **Citación** | Devuelve chunk + metadatos (título, fuente, licencia, fecha). |
| **Filtrado** | Solo documentos con licencia verificada (RAG-KNOWLEDGE-POLICY.md). |
| **Actualización** | Pipeline batch semanal; invalidación por `doc_id`. |

### 3.3.4. Safety Agent (Clinical Guardrails)

| Función | Detalle |
|---------|---------|
| **Assessment multi-nivel** | Nivel 1 (inminente) → template fijo + crisis banner. Nivel 2 (elevado) → recursos + derivación. Nivel 3 (malestar) → plan acción + seguimiento. Nivel 4 (monitoreo) → tag follow-up. |
| **Keywords crisis** | Lista versionada (ES/EN), regex + embedding similarity. |
| **Screeners** | PHQ-2, GAD-2, WHO-5 scoring automático en check-ins. |
| **Recursos locales** | Basados en `locale` usuario (configurable onboarding). |
| **Auditoría** | Log local cifrado: timestamp, nivel, intent, acción, hash contenido. |

### 3.3.5. Scheduler Agent

| Función | Detalle |
|---------|---------|
| **Pausas programadas** | Cron local (node-cron) → notificación push nativa (Tauri). |
| **Check-ins** | Matutino (configurable), semanal (domingo), post-crisis (24h, 7d). |
| **Quiet hours** | Respeta `preferences.quietHours` + `preferences.timezone`. |
| **Adaptativo** | Si usuario ignora 3 pausas → sugiere reducir frecuencia. |

### 3.3.6. System Agent

| Función | Detalle |
|---------|---------|
| **Health checks** | DB connectivity, LLM server, embeddings index, disk space. |
| **Actualizaciones** | Verifica versión app + conversation-pack + knowledge-base. |
| **Migraciones** | Ejecuta migraciones Prisma al arranque (con backup previo). |
| **Limpieza** | Retención datos según DATA-RETENTION.md; compactación Engram. |
| **Telemetría anónima** | Agrega métricas health (startup time, error rate, DAU) → local dashboard. |

## 3.4. Profesional responsable (Human-in-the-loop)

| Rol | Responsabilidad |
|-----|-----------------|
| **Psicólogo/a clínico/a** | Valida contenido psicoeducativo, protocolos seguridad, screeners. |
| **Clinical Lead** | Aprueba conversation-pack releases; revisa eventos adversos. |
| **Disponibilidad** | Consultoría asíncrona (issues GitHub) + revisión mensual. |

**Límites**: No accede a datos personales de usuarios; solo ve contenido agregado/anonimizado.

## 3.5. Administrador técnico (DevOps / Platform)

| Rol | Responsabilidad |
|-----|-----------------|
| **Infraestructura local** | PostgreSQL, Ollama, Engram, backup, logs. |
| **Despliegue** | Build Tauri, firma, distribución (GitHub Releases / sitio web). |
| **Monitoreo** | Health checks agregados (sin PII), alertas de infra. |
| **Soporte** | Triaje issues técnicos; escala a Clinical Lead si clínico. |

**Límites**: No puede modificar límites clínicos, políticas de privacidad, protocolos de seguridad.

# 4. Protocolos de comunicación entre agentes

## 4.1. Event Bus (Tipo seguro)

```typescript
// packages/core/src/events.ts
export interface CoreEventMap {
  'user:check-in': CheckInCompletedEvent;
  'user:message': UserMessageEvent;
  'assistant:response': AssistantResponseEvent;
  'safety:assessment': SafetyAssessmentEvent;
  'safety:crisis': CrisisDetectedEvent;
  'knowledge:retrieved': KnowledgeRetrievedEvent;
  'scheduler:trigger': SchedulerTriggerEvent;
  'system:health': SystemHealthEvent;
  'telemetry:metric': TelemetryMetricEvent;
}
```

- **Publicación**: `eventBus.emit('user:check-in', event)`.
- **Suscripción**: `eventBus.on('safety:assessment', handler)`.
- **Garantías**: Entrega at-least-once, orden por origen, idempotencia por `eventId`.

## 4.2. Flujo principal (Happy Path)

```
1. UserMessageEvent → NLU Agent → IntentResult + Entities
2. IntentResult → Safety Agent → SafetyAssessment
3. SafetyAssessment → Dialog Manager
   - Si nivel ≥ 2: Safety Agent toma control → CrisisDetectedEvent
   - Si nivel ≤ 1: Dialog Manager selecciona estrategia
4. Dialog Manager → Knowledge Agent (si necesita cita) → KnowledgeRetrievedEvent
5. Dialog Manager → AssistantResponseEvent (template + slots)
6. AssistantResponseEvent → UI → Usuario
7. TelemetryMetricEvent (anon: intent, latency, success) → Telemetry Agent
```

## 4.3. Flujo de crisis (Safety Override)

```
1. NLU detecta keywords crisis O SafetyAssessment nivel 1
2. Safety Agent emite CrisisDetectedEvent (priority: critical)
3. Event Bus entrega INMEDIATAMENTE a:
   - Asistente Principal → muestra template fijo CRI-001/002 + Banner
   - Scheduler Agent → cancela pausas/check-ins próximos 2h
   - System Agent → log evento cifrado + health check extra
4. Usuario interactúa con recursos / grounding
5. 24h después: Scheduler Agent → Check-in proactivo (follow-up)
6. 7d después: Safety Agent → re-evaluación (¿persiste riesgo?)
```

# 5. Límites duros del sistema (Inmutables sin consenso clínico+técnico)

| Límite | Descripción | Dónde se enforcea |
|--------|-------------|-------------------|
| **No diagnóstico** | Asistente nunca emite código CIE/DSM | Safety Agent + Dialog Manager templates |
| **No prescripción** | Nunca sugiere fármacos, dosis, tratamientos médicos | Content Policy (conversation-pack) + Knowledge Agent filter |
| **Privacidad absoluta** | Cero contenido emocional en logs, telemetría, backups sin cifrar | Telemetry Agent (PII scrubber) + Storage Agent (encryption) |
| **Consentimiento granular** | Cada tipo de dato = opt-in independiente | System Agent (onboarding/preferences) |
| **Local-first** | Funcionamiento completo sin red externa | Architecture (ADR-001) + System Agent health checks |
| **Derivación responsable** | Siempre ofrece recursos locales antes de "busca ayuda" | Safety Agent templates + Knowledge Agent resources |
| **Auditoría clínica** | Todo conversation-pack revisado por Clinical Lead | CI gate: `content-review` label required |

# 6. Gobernanza de agentes

## 6.1. Versionado

| Agente | Versionado | Release |
|--------|------------|---------|
| Asistente Principal | Semver (app) | Con cada release Tauri |
| NLU Model | Semver (modelo) | Independiente; compatibilidad intent schema |
| Dialog Manager | Semver (paquete) | Con conversation-pack |
| Knowledge Base | Semver (kb) | Semanal (batch) + hotfix |
| Safety Rules | Semver (rules) | Con conversation-pack + clinical review |
| Scheduler | Semver (paquete) | Con app |
| System | Semver (paquete) | Con app |

## 6.2. Cambios en límites clínicos

**Proceso obligatorio:**
1. Issue tipo `clinical-boundary-change` con justificación + evidencia.
2. Revisión Clinical Lead + Psicólogo/a + Tech Lead.
3. ADR documentando decisión.
4. Implementación detrás de feature flag `clinical:v2`.
5. A/B test controlado (si aplica) + monitoreo eventos adversos.
6. Rollout progresivo (10% → 50% → 100%) con kill switch.
7. Post-mortem a 30 días.

## 6.3. Incidentes de seguridad (Safety Events)

| Severidad | Definición | SLA Respuesta | Escalado |
|-----------|------------|---------------|----------|
| **P0 - Crisis real** | Usuario reporta daño inminente / evento adverso grave | Inmediato (automático) | Clinical Lead + CTO + Legal |
| **P1 - Falso negativo crisis** | Keywords crisis no detectadas → sin banner | < 4 horas | Clinical Lead + NLU Team |
| **P2 - Falso positivo crisis** | Banner crisis sin motivo clínico | < 24 horas | Clinical Lead + UX |
| **P3 - Contenido inseguro** | Respuesta asistente viola política (diagnóstico, prescripción) | < 24 horas | Content Review Board |

# 7. Métricas de agentes (Observabilidad anónima)

| Métrica | Agente | Objetivo |
|---------|--------|----------|
| Intent accuracy (eval set) | NLU | ≥ 90% |
| Safety assessment precision | Safety | ≥ 95% (nivel 1/2) |
| Safety assessment recall | Safety | ≥ 99% (nivel 1) |
| Dialog strategy coverage | Dialog Manager | 100% intents mapeados |
| RAG citation accuracy | Knowledge | ≥ 90% chunks relevantes |
| Scheduler delivery rate | Scheduler | ≥ 99.9% |
| System health uptime | System | ≥ 99.5% |
| PII leakage events | Telemetry | 0 |

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 19 (Derivación documental), Sección 3.3 (Roles).
2. PRD v0.2 — Sección 3.3 (Roles del sistema), Sección 6 (Límites de respuesta).
3. CONVERSATION-DESIGN.md — Intents, entidades, protocolos seguridad.
4. CLINICAL-SAFETY.md — Guardrails clínicos, niveles riesgo.
5. RAG-KNOWLEDGE-POLICY.md — Políticas conocimiento.
6. DEVELOPMENT-GUIDELINES.md — Arquitectura técnica, event bus.
6. ADR-004 — Asistente no diagnostica ni prescribe.

---

**Fin del Agents v0.2 — Borrador para revisión.**