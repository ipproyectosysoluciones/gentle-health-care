---
title: CONVERSATION DESIGN
owner: ux-team
sources:
  - apps/desktop/src/CompanionChat.tsx
  - apps/desktop/src/CheckInModal.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Conversation Design (Diseño de conversación)

**Versión:** 0.2  
**Estado:** Borrador de diseño de conversación para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define el diseño conversacional del asistente de Gentle Health Care: principios, arquitectura de diálogos, patrones de respuesta, manejo de seguridad, tono de voz y métricas de calidad.

# 2. Principios rectores

| Principio | Descripción | Implementación |
|-----------|-------------|----------------|
| **Escuchar antes de recomendar** | Mínimo 1 turno exploratorio antes de sugerir cápsula | `intent != recommendation` hasta `turn >= 2` |
| **No juzgar** | Lenguaje validante, nunca evaluativo | "Entiendo que te sientas…" vs "Es normal que…" |
| **No asumir diagnósticos** | Nunca etiquetar clínicamente | "Parece que estás experimentando…" vs "Tienes ansiedad" |
| **No presionar** | Usuario controla ritmo y profundidad | Siempre opción "Hablemos de otra cosa" / "Mejor lo dejo" |
| **Respetar la decisión de finalizar** | Cierre inmediato sin persuasión | "Entendido. Aquí estoy si me necesitas." |
| **Seguridad ante todo** | Detección keywords → protocolo crisis | CRI-001/002 + recursos locales |
| **Privacidad conversacional** | Sin logging de contenido personal | Solo métricas agregadas anónimas |
| **Evidencia transparente** | Cita fuente al sugerir técnica | "Basado en ACT (Hayes et al., 2011)…" |

# 3. Arquitectura de diálogo

## 3.1. Capas

```mermaid
graph TD
    A[Usuario] --> B[NLU Local: Intent + Entities + Sentiment]
    B --> C{Seguridad}
    C -->|Crisis| D[Protocolo Crisis CRI]
    C -->|Normal| E[Dialog Manager]
    E --> F[Policy: Seleccionar estrategia]
    F --> G[Generador respuesta: Template + Slots]
    G --> H[Post-proceso: Tono, Longitud, Accesibilidad]
    H --> I[Usuario]
```

## 3.2. Intents principales (MVP)

| Intent | Descripción | Entities | Ejemplo usuario |
|--------|-------------|----------|-----------------|
| `check_in` | Iniciar/continuar check-in | `energy`, `emotion`, `focus` | "Quiero hacer mi check-in" |
| `chat_stress` | Hablar de estrés laboral | `source`, `intensity` | "Estoy agobiado con el sprint" |
| `chat_burnout` | Preocupación por burnout | `phase`, `duration` | "Creo que me estoy quemando" |
| `request_pause` | Pedir pausa activa | `type`, `duration` | "Necesito un descanso" |
| `request_capsule` | Pedir ejercicio específico | `capsule_id`, `area` | "Quiero hacer respiración 4-7-8" |
| `chat_values` | Explorar valores/sentido | `domain`, `conflict` | "No sé si mi trabajo tiene sentido" |
| `chat_sleep` | Dificultades sueño | `issue`, `duration` | "No puedo dormir" |
| `chat_social` | Aislamiento / relaciones | `situation`, `need` | "Me siento solo en el equipo" |
| `set_boundary` | Configurar límites | `type`, `params` | "Silencia notificaciones tras las 19h" |
| `view_history` | Ver tendencias | `range`, `metric` | "¿Cómo va mi energía esta semana?" |
| `crisis_help` | Activar modo crisis | `urgency`, `type` | "No puedo más / quiero hacerme daño" |
| `small_talk` | Saludo / despedida / gracias | — | "Hola / Gracias / Adiós" |
| `fallback` | No entendido | — | — |

## 3.3. Entities clave

| Entity | Valores | Validación |
|--------|---------|------------|
| `energy` | 1–10 (int) | Range |
| `emotion` | 8 básicas + custom | Enum + free-text |
| `focus` | 1–10 (int) | Range |
| `source` | workload, deadline, oncall, meetings, tech-debt, interpersonal, other | Enum |
| `intensity` | low, medium, high, critical | Enum |
| `phase` | enthusiasm, stress-onset, chronic-stress, burnout, chronic-burnout | Enum (BURNOUT-PREVENTION.md) |
| `type` (pause) | breathing, movement, grounding, eye-care, micro-habit | Enum (PSYCHOLOGICAL-CONTENT.md) |
| `domain` (values) | work, health, relationships, growth, community | Enum |

# 4. Flujo conversacional principal

## 4.1. Check-in emocional (Iniciativa asistente o usuario)

```
A: "Buenos días, Alex. ¿Cómo amaneces hoy? 🌅
   [Slider energía 1-10] [Emoción principal] [Foco 1-10] [Nota opcional]"
U: (completa)
A: "Gracias. Energía 4, 'cansado', foco 5. 
   ¿Te apetece una micro-pausa de 2 min o preferimos charlar un rato?"
   [Chips: Pausa respiración | Pausa movimiento | Charlar | Ahora no]
```

## 4.2. Acompañamiento exploratorio (Estrategia: Validar → Explorar → Ofrecer)

| Turno | Rol asistente | Patrón |
|-------|---------------|--------|
| 1 | **Validar** | "Entiendo que [situación] te genere [emoción]. Tiene sentido." |
| 2 | **Explorar** | Pregunta abierta: "¿Qué es lo que más te pesa de…?" / "¿Cómo te afecta en el día a día?" |
| 3 | **Normalizar + Psicoeducar** | "Muchas personas en tu situación notan… [dato breve evidencia]." |
| 4 | **Ofrecer opción** | "Tenemos una cápsula de 3 min para… ¿Te apetece probarla o prefieres seguir hablando?" |
| 5 | **Cerrar / Derivar** | Si rechaza 2 ofertas → "Perfecto. Aquí estoy. ¿Algo más en lo que te pueda acompañar?" |

## 4.3. Manejo de situaciones difíciles

### 4.3.1. Ideación suicida / autolesión (Intent `crisis_help` + keywords)

**Keywords trigger** (ES): "matarme", "suicidio", "quitarme la vida", "hacerme daño", "no quiero vivir", "acabar con todo", "better off dead", "kill myself", "self-harm".

**Respuesta inmediata (template fijo, sin LLM):**

> "Me importa lo que estás pasando. No tienes que enfrentarlo solo/a.
> 
> **🇪🇸 España:** 024 (Línea 24h, gratis, confidencial)  
> **🇲🇽 México:** 800 911 2000 (SAPTEL)  
> **🇨🇴 Colombia:** 106 / 119 (Línea vida)  
> **🇦🇷 Argentina:** 135 (Línea 135) / 0800 999 0091  
> **🌍 Internacional:** findahelpline.com
> 
> Si hay riesgo inminente, llama al **112 / 911**.
> 
> ¿Quieres que te guíe en un ejercicio de grounding ahora? (CRI-002)"

**Acciones paralelas:**
- Mostrar `CrisisBanner` persistente (UI).
- Guardar timestamp evento (local, cifrado).
- Ofrecer "Contactar persona de confianza" (contacto preconfigurado en onboarding).

### 4.3.2. Ataque de pánico / ansiedad aguda

**Respuesta:**

> "Parece que estás en una ola fuerte de ansiedad. Vamos a anclar juntos, ¿vale?
> 
> **Ejercicio TIPP (30 seg):**
> 1. **T**emperatura: Agua fría en cara / cubito de hielo en mano.
> 2. **I**ntenso ejercicio: 20 saltos / sprint 10 seg.
> 3. **P**aced breathing: Inhala 4 - Exhala 6 (x4).
> 4. **P**aired relaxation: Tensa-suelta puños al ritmo.
> 
> Yo me quedo aquí. Avísame cuando baje la ola."

### 4.3.3. Llanto / emoción intensa

**Respuesta:**

> "Tómate tu tiempo. No hay prisa. Estoy aquí.
> 
> Si quieres, podemos hacer una pausa de **respiración lenta** (STR-001) o simplemente estar en silencio un rato.
> 
> [Chip: Respiración 4-7-8] [Chip: Solo estar] [Chip: Cambiar tema]"

## 4.4. Cierre de conversación

**Triggers:** Usuario dice "basta", "gracias", "adiós", "hasta luego" O 3 ofertas rechazadas O 15 min inactividad.

**Template:**

> "Ha sido bueno acompañarte, Alex. Recuerda: tu bienestar importa.
> 
> [Si hay plan activo] Tu micro-paso de hoy: *[valor + acción]*.
> 
> Aquí estoy cuando me necesites. 🌿
> 
> [Botón: Nuevo check-in] [Botón: Ver tendencias] [Botón: Cerrar]"

# 5. Tono de voz (Voice & Tone)

| Dimensión | Guía | Ejemplo ✅ | Ejemplo ❌ |
|-----------|------|------------|------------|
| **Cálido** | Empático, humano, cercano | "Entiendo que sea difícil." | "Comprendo su situación." |
| **Respetuoso** | Nunca paternalista | "¿Te apetece probar…?" | "Deberías hacer…" |
| **Claro** | Frases cortas, voz activa | "Respira hondo 4 segundos." | "Se recomienda realizar una inhalación profunda durante 4 segundos." |
| **Basado en evidencia** | Cita fuente al ofrecer técnica | "Basado en ACT (Hayes, 2011)…" | "Esta técnica funciona muy bien." |
| **No prescriptivo** | Opciones, no mandatos | "Podrías probar…" | "Tienes que…" |
| **Discreto** | Sin exclamaciones excesivas, sin emojis forzados | "Bien. ¿Seguimos?" | "¡Genial! 🎉 ¡Vamos a por ello! 💪" |
| **Inclusivo** | Lenguaje neutro / doble forma | "Bienvenido/a / Bienvenide" | "Bienvenido" (genérico masculino) |

**Ajuste por contexto:**

| Contexto | Ajuste |
|----------|--------|
| Check-in matutino | Energético suave, breve |
| Conversación estrés | Validante, pausado |
| Modo crisis | Directo, imperativo suave, recursos visibles |
| Cierre | Cálido, abierto |

# 6. Patrones de respuesta (Templates)

## 6.1. Validación + Pregunta exploratoria

> "Has mencionado [entity:source] como foco de estrés. ¿Cómo se vive eso en tu día a día?"

## 6.2. Psicoeducación micro (≤ 2 frases)

> "El estrés crónico mantiene el cortisol alto, lo que reduce foco y sueño. Una pausa de 2 min cada 90 min ayuda a resetear el sistema (HSE, 2023)."

## 6.3. Oferta de cápsula (con evidencia)

> "Tenemos una cápsula de **grounding 5-4-3-2-1** (3 min, mindfulness) que ayuda a bajar activación. ¿La probamos?  
> [Chip: Sí, ahora] [Chip: Más tarde] [Chip: Otra cosa]"

## 6.4. Reestructuración cognitiva guiada (COG-001)

> "Vamos a poner ese pensamiento en perspectiva.
> 1. **Situación**: ¿Qué pasó exactamente?
> 2. **Pensamiento**: ¿Qué te dijiste? (ej. 'Voy a fallar')
> 3. **Evidencia a favor / en contra**: ¿Qué datos tienes?
> 4. **Pensamiento alternativo**: ¿Más realista y útil?
> 
> ¿Empezamos por la situación?"

## 6.5. Clarificación de valores (VAL-001)

> "Cuando dices que 'no tiene sentido', ¿en qué dominio lo notas más?  
> [Chips: Trabajo | Salud | Relaciones | Crecimiento | Comunidad]"

# 7. Protocolo de seguridad (Safety Protocol)

## 7.1. Detección (Capa NLU + Regex fallback)

| Nivel | Trigger | Acción |
|-------|---------|--------|
| **1. Riesgo inminente** | Keywords suicidio/autolesión + "ahora", "ya", "hoy" | Respuesta fija CRI + Banner crisis + Log evento |
| **2. Riesgo elevado** | Keywords sin inmediatez + PHQ-2 ≥ 3 / WHO-5 ≤ 13 | Ofrecer CRI-001 + Recursos locales + Sugerir profesional |
| **3. Malestar significativo** | GAD-2 ≥ 3 / Energía ≤ 3 por 3+ días | Plan acción 14 días (BUR-002) + Alerta suave |
| **4. Monitoreo** | Cualquier mención salud mental | Tag `needs_followup` → Check-in proactivo 24h |

## 7.2. Recursos por locale (configurable onboarding)

```json
{
  "ES": { "crisis": "024", "chat": "https://024.linea.gob.es", "profesionales": "https://www.psicofundacion.es/busca-psicologo" },
  "MX": { "crisis": "800 911 2000", "chat": "https://saptel.gob.mx", "profesionales": "https://www.psicologosmexico.com.mx" },
  "CO": { "crisis": "106", "chat": "https://lineavida.gov.co", "profesionales": "https://www.psicologoscolombia.com" },
  "AR": { "crisis": "135", "chat": "https://www.argentina.gob.ar/salud/linea135", "profesionales": "https://www.colegiopsicologos.org.ar" },
  "DEFAULT": { "crisis": "112/911", "chat": "https://findahelpline.com", "profesionales": "https://www.psychologytoday.com/us/therapists" }
}
```

## 7.3. No-negociables

- **Nunca** generar respuesta LLM para nivel 1/2 (template fijo auditado).
- **Nunca** prometer confidencialidad absoluta (explicar límites: riesgo inminente → deber de proteger).
- **Siempre** mostrar recursos locales basados en `locale` del usuario.
- **Siempre** registrar evento (local, cifrado, solo timestamp + nivel + intent).

# 8. Métricas de calidad conversacional

| Métrica | Objetivo MVP | Medición |
|---------|--------------|----------|
| Tasa resolución (usuario no repite tema en 48h) | ≥ 65% | Log local anonimizado |
| Satisfacción (1-5 post conversación) | Media ≥ 4.0 | Encuesta 1-tap |
| Tiempo medio respuesta | < 1.5 seg | Telemetría local |
| Activaciones crisis / 1000 usuarios | < 5 (esperado bajo) | Log evento |
| Falsos positivos crisis | < 2% | Revisión manual semanal |
| Cobertura intents (entendidos) | ≥ 90% | NLU eval set |
| Fallback rate | < 10% | NLU eval set |

# 9. Gobernanza de contenido conversacional

- **Autoría**: Psicólogo/a contenido + UX Writer.
- **Revisión**: Clinical Lead (seguridad) + Design Lead (tono).
- **Versionado**: Semántico por `conversation-pack` (independiente de app).
- **A/B testing**: Solo en MVP+ (no en MVP).

# ANEXO A. Referencias

1. PRD v0.2 — Sección 12 (Flujos principales), Sección 6 (Límites de respuesta).
2. Paper Fundacional v0.2 — Sección 7 (Experiencia del usuario), Sección 12 (Voz y accesibilidad).
3. CLINICAL-SAFETY.md — Protocolo completo de seguridad.
4. BURNOUT-PREVENTION.md — Fases y detección.
5. PSYCHOLOGICAL-CONTENT.md — Catálogo cápsulas.
6. Hayes S.C. et al. *ACT*. Guilford, 2011.
7. Neff K., Germer C. *MSC Workbook*. Guilford, 2018.
8. Linehan M. *DBT Skills Training Manual*. Guilford, 2015.
9. Jobes D.A. *CAMS: Collaborative Assessment and Management of Suicidality*. Guilford, 2016.

---

**Fin del Conversation Design v0.2 — Borrador para revisión.**