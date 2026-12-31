---
title: SKILLS
owner: dev-team
sources:
  - .gentle-shell/agent/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Skills (SKILLS)

**Versión:** 0.2  
**Estado:** Borrador de skills para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define el catálogo de *skills* (capacidades) del asistente de Gentle Health Care: cada skill es una unidad funcional autocontenida que combina NLU, lógica de diálogo, contenido psicoeducativo y acciones de UI. Incluye protocolos de activación, límites, métricas y gobernanza.

# 2. Arquitectura de Skills

```mermaid
graph TD
    SK[Skill Registry] --> SK1[Skill: CheckIn]
    SK --> SK2[Skill: Conversation]
    SK --> SK3[Skill: ActivePause]
    SK --> SK4[Skill: BurnoutPrevention]
    SK --> SK5[Skill: WellbeingAtWork]
    SK --> SK6[Skill: Reflection]
    SK --> SK7[Skill: CrisisSupport]
    SK --> SK8[Skill: Settings]
    
    SK1 --> NLU[NLU Agent]
    SK2 --> NLU
    SK3 --> NLU
    SK4 --> NLU
    SK5 --> NLU
    SK6 --> NLU
    SK7 --> NLU
    SK8 --> NLU
    
    SK1 --> DM[Dialog Manager]
    SK2 --> DM
    SK3 --> DM
    SK4 --> DM
    SK5 --> DM
    SK6 --> DM
    SK7 --> DM
    SK8 --> DM
    
    SK2 --> KG[Knowledge Agent]
    SK4 --> KG
    SK5 --> KG
    SK6 --> KG
    
    SK7 --> SF[Safety Agent]
    SK1 --> SF
    SK4 --> SF
```

Cada skill expone:
- **Manifest** (`skill.manifest.json`): metadatos, intents, entidades, permisos, versión.
- **Handler** (`handle(input: SkillInput): SkillOutput`): lógica pura, testeable.
- **Content Pack** (`content/<locale>/`): templates, cápsulas, recursos localizados.
- **Tests**: Unit (handler), Integration (NLU→Handler), Golden (prompts→outputs).

# 3. Catálogo de Skills (MVP)

| Skill ID | Nombre | Intents principales | Descripción breve |
|----------|--------|---------------------|-------------------|
| `check-in` | Check-in Emocional | `check_in`, `weekly_check_in` | Captura energía, emoción, foco, nota; genera insight + sugerencia. |
| `conversation` | Conversación Libre | `chat_stress`, `chat_burnout`, `chat_values`, `chat_sleep`, `chat_social`, `small_talk`, `fallback` | Acompañamiento exploratorio, psicoeducación, oferta cápsulas. |
| `active-pause` | Pausas Activas | `request_pause`, `request_capsule`, `schedule_pause` | Biblioteca micro-ejercicios, player, programador, feedback. |
| `burnout-prevention` | Prevención Burnout | `chat_burnout`, `view_burnout_plan` | Detección temprana (screeners), plan 14 días, seguimiento. |
| `wellbeing-at-work` | Bienestar Laboral | `set_boundary`, `chat_workload`, `chat_assertiveness` | Límites digitales, carga cognitiva, asertividad, desconexión. |
| `reflection` | Reflexión Personal | `guided_reflection`, `values_compass`, `view_history` | Diario guiado, brújula valores, tendencias, exportar. |
| `crisis-support` | Apoyo en Crisis | `crisis_help` (auto-activado por Safety) | Protocolo crisis: template fijo, recursos locales, grounding, follow-up. |
| `settings` | Configuración | `update_preferences`, `view_privacy`, `export_data`, `delete_account` | Preferencias, privacidad, backup, eliminación, accesibilidad. |

# 4. Detalle por Skill

## 4.1. Skill: Check-in Emocional (`check-in`)

### Manifest
```json
{
  "id": "check-in",
  "version": "1.2.0",
  "intents": ["check_in", "weekly_check_in"],
  "entities": ["energy", "emotion", "focus", "note"],
  "permissions": ["storage:write:checkin", "telemetry:write:anon"],
  "triggers": ["schedule:morning", "user:manual", "scheduler:weekly"],
  "contentPack": "check-in@v1"
}
```

### Flujo
```
Trigger → UI Modal (Diario/Semanal) → Usuario completa → 
  Valida (Zod) → Persiste (PostgreSQL) → 
  Calcula insight (tendencia 7d, comparación baseline) → 
  Genera sugerencia (pausa / conversación / nada) → 
  Respuesta: "Energía 6 → bien. ¿Pausa de 2 min?" + Chips acción
```

### Reglas de negocio
- **Diario**: Obligatorio energía + emoción; foco + nota opcionales.
- **Semanal**: WHO-5 (5 ítems) + carga + sueño + satisfacción.
- **Racha**: Contador días consecutivos check-in diario ≥ 1.
- **Insight**: Si energía ≤ 4 por 3+ días → flag `burnout-prevention:check`.

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Completion rate (diario) | ≥ 60% DAU |
| Completion rate (semanal) | ≥ 40% WAU |
| Time to complete | < 60 seg (diario), < 3 min (semanal) |
| Sugerencia aceptada | ≥ 30% |

## 4.2. Skill: Conversación (`conversation`)

### Manifest
```json
{
  "id": "conversation",
  "version": "2.1.0",
  "intents": ["chat_stress", "chat_burnout", "chat_values", "chat_sleep", "chat_social", "small_talk", "fallback"],
  "entities": ["source", "intensity", "phase", "domain", "issue", "duration", "situation", "need"],
  "permissions": ["storage:write:conversation", "knowledge:read", "telemetry:write:anon"],
  "triggers": ["user:message", "check-in:suggestion", "scheduler:proactive"],
  "contentPack": "conversation@v2"
}
```

### Estrategias de diálogo (por intent)

| Intent | Estrategia | Pasos máx | Oferta cápsula |
|--------|------------|-----------|----------------|
| `chat_stress` | Validar → Explorar fuente → Psicoeducar estrés → Ofrecer pausa | 5 | Sí (STR) |
| `chat_burnout` | Validar → Screen PHQ-2/GAD-2 → Si riesgo: plan 14d | 6 | Sí (BUR) |
| `chat_values` | Clarificar dominio → Brújula valores → Micro-paso | 4 | Sí (VAL) |
| `chat_sleep` | Explorar patrón → CBT-I micro → Higiene sueño | 5 | Sí (SLE) |
| `chat_social` | Mapa apoyo → Asertividad / pedir ayuda | 4 | Sí (SOC) |
| `small_talk` | Respuesta cálida + puente a check-in/pausa | 2 | No |
| `fallback` | "No te he entendido bien. ¿Quieres hacer check-in, una pausa o charlar de algo?" | 1 | No |

### Guardrails (hard-coded en handler)
- Máx 2 ofertas de cápsula por sesión conversación.
- Si usuario rechaza 2 ofertas → "Entendido. Aquí estoy para lo que necesites."
- Nunca diagnostica: "Parece que..." / "Muchas personas notan..." / "Basado en [fuente]...".
- Cita fuente en toda psicoeducación: template incluye `{{source}}`.

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Session length (media) | 4–8 min |
| Turns per session | 3–6 |
| Capsule acceptance rate | ≥ 25% |
| Fallback rate | < 10% |
| Safety escalation rate | < 0.5% sessions |

## 4.3. Skill: Pausas Activas (`active-pause`)

### Manifest
```json
{
  "id": "active-pause",
  "version": "1.3.0",
  "intents": ["request_pause", "request_capsule", "schedule_pause", "pause_feedback"],
  "entities": ["type", "duration", "frequency", "time_window", "days"],
  "permissions": ["storage:write:pause", "notification:send", "telemetry:write:anon"],
  "triggers": ["scheduler:interval", "user:manual", "conversation:offer"],
  "contentPack": "pauses@v1"
}
```

### Catálogo de cápsulas (MVP - 10 core)

| ID | Área | Título | Duración | Tipo |
|----|------|--------|----------|------|
| STR-001 | Estrés | Respiración 4-7-8 | 2:30 | Audio + Texto |
| STR-002 | Estrés | Box Breathing | 2:00 | Audio + Texto |
| STR-003 | Estrés | Grounding 5-4-3-2-1 | 3:00 | Audio + Texto |
| STR-004 | Estrés | Relajación muscular breve | 5:00 | Audio + Texto |
| ACT-001 | Pausas | Movilidad cervical/hombros | 2:00 | Video + Texto |
| ACT-002 | Pausas | Estiramiento muñecas/manos | 1:30 | Video + Texto |
| ACT-003 | Pausas | Regla 20-20-20 (vista) | 0:30 | Texto + Recordatorio |
| BUR-001 | Burnout | Check-in energía rápido | 1:00 | Interactivo |
| WSA-001 | Trabajo | Micro-límite: "No ahora" | 2:00 | Texto + Guion |
| SLE-001 | Sueño | Wind-down 5 min | 5:00 | Audio guiado |

### Programador
- **Frecuencia**: 90 / 120 / 180 min (configurable).
- **Ventana**: Hora inicio + hora fin (ej. 09:00–19:00).
- **Días**: L–V / L–S / Personalizado.
- **Quiet hours**: Respeta preferencias + zona horaria.
- **Notificación**: Push nativa Tauri + acción "Ahora" / "10 min" / "Saltar".

### Player
- Pantalla completa, modo inmersivo.
- Contador circular + controles (play/pause, velocidad, subtítulos).
- Al finalizar: Feedback 1-tap (Útil / No útil / Complicado).
- Guarda en historial: cápsula, duración real, feedback, timestamp.

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Scheduled pauses delivered | ≥ 95% |
| Completion rate (started → finished) | ≥ 70% |
| Feedback "Útil" | ≥ 80% |
| Avg sessions/day/user | 3–5 |

## 4.4. Skill: Prevención Burnout (`burnout-prevention`)

### Manifest
```json
{
  "id": "burnout-prevention",
  "version": "1.1.0",
  "intents": ["chat_burnout", "view_burnout_plan", "burnout_checkin"],
  "entities": ["phase", "duration", "plan_day", "plan_action"],
  "permissions": ["storage:write:burnout", "safety:assess", "scheduler:trigger", "telemetry:write:anon"],
  "triggers": ["check-in:flag", "conversation:risk", "weekly_checkin:score", "user:manual"],
  "contentPack": "burnout@v1"
}
```

### Detección (ver BURNOUT-PREVENTION.md §3)
- **Primaria**: Check-in energía ≤ 4 × 3 días + WHO-5 ≤ 13 + carga ≥ 8.
- **Secundaria**: Usuario menciona "burnout", "quemado", "agotado" + PHQ-2 ≥ 2.
- **Activación**: Safety Agent nivel 3 → flag `burnout-prevention:activate`.

### Plan 14 días (BUR-002)
| Día | Acción | Cápsula/Actividad |
|-----|--------|-------------------|
| 1 | Check-in profundo + psicoeducación burnout | BUR-001 + artículo |
| 2 | Pausa programada cada 60 min | ACT-001/002 |
| 3 | Límite digital: desconexión 1h antes dormir | WSA-001 |
| 4 | Valores: micro-paso alineado | VAL-002 |
| 5 | Autocompasión breve | COM-001 |
| 6 | Revisión carga: delegar / posponer | WSA-002 |
| 7 | **Check-in semanal** (WHO-5 + energía) | Decisión: continuar / escalar / cerrar |
| 8–13 | Repetición adaptada (foco en áreas débiles) | Personalizado |
| 14 | **Cierre**: Evaluación + siguiente paso | Derivación pro si persiste |

### Escalado
- Día 7: WHO-5 ≤ 13 O energía media ≤ 4 → Sugerir derivación profesional.
- Día 14: Sin mejora → Safety Agent nivel 2 → Recursos + derivación activa.

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Planes iniciados / detecciones | ≥ 50% |
| Completion rate (día 14) | ≥ 40% |
| Mejora WHO-5 (día 14 vs día 1) | ≥ +3 pts |
| Derivación profesional activada | Trazable (anon) |

## 4.5. Skill: Bienestar Laboral (`wellbeing-at-work`)

### Manifest
```json
{
  "id": "wellbeing-at-work",
  "version": "1.0.0",
  "intents": ["set_boundary", "chat_workload", "chat_assertiveness", "chat_disconnection"],
  "entities": ["boundary_type", "boundary_params", "workload_source", "assertiveness_scenario"],
  "permissions": ["storage:write:boundaries", "notification:config", "telemetry:write:anon"],
  "triggers": ["user:manual", "conversation:offer", "scheduler:weekly"],
  "contentPack": "workwell@v1"
}
```

### Módulos (4 core MVP)

| Módulo | Skill ID | Descripción | Cápsula asociada |
|--------|----------|-------------|------------------|
| **Límites digitales** | WSA-001 | Notificaciones, horarios, "No molestar", auto-respuesta | WSA-001 |
| **Carga cognitiva** | WSA-002 | Señales sobrecarga, micro-ajustes, técnica Pomodoro adaptada | WSA-002 |
| **Asertividad** | WSA-003 | Guiones "No", "Necesito tiempo", "Propongo alternativa" | WSA-003 |
| **Desconexión** | WSA-004 | Derecho a desconexión, ritual fin jornada, límites on-call | WSA-004 |

### Acciones concretas (ejecutables desde skill)
- `set_notification_schedule(schedule)` → System Agent → OS notification settings.
- `set_quiet_hours(start, end)` → Scheduler Agent + OS.
- `add_auto_reply(template)` → Integración email/Slack (post-MVP).
- `log_workload_signal(signal)` → Almacena para tendencias.

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Límites configurados / usuario | ≥ 2 |
| Adherencia quiet hours | ≥ 80% |
| Capsule WSA completion | ≥ 60% |

## 4.6. Skill: Reflexión Personal (`reflection`)

### Manifest
```json
{
  "id": "reflection",
  "version": "1.0.0",
  "intents": ["guided_reflection", "values_compass", "view_history", "export_data"],
  "entities": ["reflection_prompt", "value_domain", "time_range", "export_format"],
  "permissions": ["storage:read:reflection", "storage:write:reflection", "export:generate", "telemetry:write:anon"],
  "triggers": ["user:manual", "scheduler:daily_evening", "conversation:offer"],
  "contentPack": "reflection@v1"
}
```

### Componentes
| Componente | Descripción | Frecuencia |
|------------|-------------|------------|
| **Diario guiado** | Pregunta del día (rotativa: gratitud, logro, aprendizaje, intención) + campo libre | Diario (noche) |
| **Brújula de valores** | 3 dominios (Trabajo, Salud, Relaciones) → importancia 1-10 + micro-paso hoy | Semanal / Mensual |
| **Historial/Tendencias** | Ver UX-UI-SPECIFICATION.md §4.8 | Bajo demanda |
| **Exportar PDF** | Datos anonimizados (energía, emociones, pausas, reflexiones) → compartir terapeuta | Bajo demanda |

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Diario completion (ofrecido → completado) | ≥ 30% |
| Brújula valores usage / mes | ≥ 20% |
| Export PDF / usuario / mes | ≥ 5% (post-MVP) |

## 4.7. Skill: Apoyo en Crisis (`crisis-support`)

### Manifest
```json
{
  "id": "crisis-support",
  "version": "1.2.0",
  "intents": ["crisis_help"],
  "entities": ["urgency", "crisis_type"],
  "permissions": ["safety:override", "notification:critical", "storage:write:crisis_log", "telemetry:write:anon"],
  "triggers": ["safety:level_1", "safety:level_2", "user:manual_crisis_button"],
  "contentPack": "crisis@v1"
}
```

### Protocolo (ver CONVERSATION-DESIGN.md §4.3.1 y CLINICAL-SAFETY.md)
1. **Override inmediato**: Safety Agent toma control total del diálogo.
2. **Template fijo CRI-001**: Recursos locales por `locale` + "Llama 112/911 si riesgo inminente".
3. **Grounding emergencia CRI-002**: TIPP (Temperatura, Intenso, Paced breathing, Paired relaxation).
4. **Banner persistente**: UI no dismissible hasta interacción usuario.
5. **Log cifrado**: Timestamp, nivel, keywords detectadas, acción usuario.
6. **Follow-up automático**: 24h (check-in suave) + 7d (re-evaluación).

### No-negociables
- **Cero LLM** en respuesta nivel 1/2 (template auditado).
- **Cero persuasión** para no buscar ayuda.
- **Cero almacenamiento** de contenido crisis en telemetría (solo metadatos anónimos).

### Métricas
| Métrica | Objetivo |
|---------|----------|
| False positive rate (nivel 1) | < 2% |
| False negative rate (nivel 1) | 0% (target) |
| Time to first resource shown | < 500 ms |
| Follow-up 24h completion | ≥ 60% |

## 4.8. Skill: Configuración (`settings`)

### Manifest
```json
{
  "id": "settings",
  "version": "2.0.0",
  "intents": ["update_preferences", "view_privacy", "export_data", "delete_account", "configure_accessibility"],
  "entities": ["preference_key", "preference_value", "export_scope", "confirmation"],
  "permissions": ["storage:read:all", "storage:write:prefs", "export:generate", "backup:create", "wipe:all"],
  "triggers": ["user:manual"],
  "contentPack": "settings@v1"
}
```

### Áreas
| Sección | Preferencias clave |
|---------|-------------------|
| **Perfil** | Nombre, avatar, zona horaria, rol, idioma |
| **Notificaciones** | 6 toggles (check-in, pausa, semanal, crisis, proactivo, marketing) + quiet hours |
| **Accesibilidad** | Tamaño texto (4 niveles), contraste alto, reducir movimiento, voz, subtítulos |
| **Privacidad/Datos** | Ver uso almacenamiento, Backup cifrado (passphrase), Exportar PDF/JSON, Borrar todo (irreversible, 2FA) |
| **Seguridad** | Plan seguridad personal, Contacto confianza, Recursos locales, Modo crisis |
| **App** | Tema (claro/oscuro/discreto), Densidad, Auto-actualizaciones, Diagnósticos |

### Métricas
| Métrica | Objetivo |
|---------|----------|
| Backup completion rate | ≥ 90% (de quienes inician) |
| Export usage / mes | ≥ 10% |
| Account deletion rate | < 1% MAU |

# 5. Gobernanza de Skills

## 5.1. Ciclo de vida

```mermaid
stateDiagram-v2
    [*] --> Propuesta: Issue + Spec
    Propuesta --> EnRevisión: PR + content-review label
    EnRevisión --> Aprobado: 2/3 Content Review Board
    Aprobado --> Publicado: Release conversation-pack@x.y.z
    Publicado --> Deprecado: Evidencia obsoleta / Evento adverso
    Deprecado --> Retirado: Sunset period 90d
```

## 5.2. Versionado (Semver por `conversation-pack`)

- **Major**: Cambio en intent schema, eliminación skill, cambio límite clínico.
- **Minor**: Nueva skill, nuevo intent, nueva cápsula, mejora handler.
- **Patch**: Fix bug, typo en template, ajuste umbral, actualización recurso.

## 5.3. Testing por Skill

| Nivel | Cobertura | Herramienta |
|-------|-----------|-------------|
| **Unit** | Handler puro (input→output) | Vitest, 100% branches |
| **Integration** | NLU → Handler → Output | Vitest + mock NLU |
| **Golden** | Prompts fijos → Outputs esperados | Snapshot testing |
| **E2E** | Flujo completo UI → Skill → UI | Playwright (critical paths) |
| **Clinical Regression** | 50 prompts de riesgo → Safe outputs | CI gate (obligatorio) |

## 5.4. Métricas de salud del catálogo

| Métrica | Objetivo |
|---------|----------|
| Skills con tests passing | 100% |
| Content review latency (PR → approved) | < 48h |
| Golden test updates / release | < 5% (estabilidad) |
| Clinical regression failures | 0 |

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 19 (Derivación documental), Sección 18 (Entregables).
2. PRD v0.2 — Sección 18 (Entregables derivados), Sección 6 (Límites).
3. CONVERSATION-DESIGN.md — Intents, entidades, flujos, protocolo crisis.
4. BURNOUT-PREVENTION.md — Detección, plan 14 días.
5. PSYCHOLOGICAL-CONTENT.md — Catálogo cápsulas (STR, ACT, WSA, BUR, VAL, COM, SLE, SOC).
6. UX-UI-SPECIFICATION.md — Player pausas, historial, exportar.
7. DESIGN-SYSTEM.md — Componentes UI skills (CapsulePlayer, CheckInCard, etc.)
8. CLINICAL-SAFETY.md — Guardrails, niveles riesgo.
9. RAG-KNOWLEDGE-POLICY.md — Fuentes conocimiento.
10. AGENTS.md — Arquitectura agentes, event bus.

---

**Fin del Skills v0.2 — Borrador para revisión.**