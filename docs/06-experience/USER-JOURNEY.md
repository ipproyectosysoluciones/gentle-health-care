---
title: USER JOURNEY
owner: ux-team
sources:
  - apps/desktop/src/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## User Journey (Viaje del usuario)

**Versión:** 0.2  
**Estado:** Borrador de viaje del usuario para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Describe el viaje completo del usuario (user journey) en Gentle Health Care: desde la primera instalación hasta el uso recurrente, incluyendo puntos de contacto, emociones, fricciones, oportunidades y métricas de éxito por fase.

# 2. Personas primarias (MVP)

| Persona | Rol tech | Dolor principal | Objetivo en app |
|---------|----------|-----------------|-----------------|
| **Alex** | Senior Backend Dev | Estrés crónico, límites difusos, sueño irregular | Check-in diario + pausas programadas + conversación estrés |
| **Sam** | DevOps / SRE | On-call, alertas nocturnas, burnout riesgo alto | Detección temprana + plan acción 14 días + modo crisis |
| **Jordan** | Tech Lead / EM | Carga cognitiva gestión + código, aislamiento | Bienestar laboral (límites, asertividad) + reflexión valores |
| **Casey** | Junior Frontend | Síndrome impostor, ansiedad social, comparativa | Autocompasión + grounding + mapa apoyo social |

# 3. Fases del viaje (Macro)

```mermaid
flowchart TD
    subgraph Descubrimiento
        D1[Web/Landing] --> D2[App Store]
        D2 --> D3[Onboarding]
    end

    subgraph Primera_semana
        S1[Check-in diario] --> S2[Primera pausa]
        S2 --> S3[Primera conversación]
        S3 --> S4[Configuración]
    end

    subgraph Rutina
        R1[Check-in semanal] --> R2[Pausas automáticas]
        R2 --> R3[Conversación semanal]
        R3 --> R4[Tendencias 7d]
    end

    subgraph Consolidación
        C1[Plan valores] --> C2[Exportar datos]
        C2 --> C3[Derivación pro]
    end

    subgraph Riesgo_Crisis
        CR1[Detección temprana] --> CR2[Plan 14 días]
        CR2 --> CR3[Modo crisis]
        CR3 --> CR4[Recuperación]
    end

    Descubrimiento --> Primera_semana --> Rutina --> Consolidación
    Rutina -.-> Riesgo_Crisis

    classDef alex fill:#e3f2fd,stroke:#1976d2;
    classDef sam fill:#ffebee,stroke:#c62828;
    class D1,D2,D3,S1,S2,S3,S4,R1,R2,R3,R4,C1,C2,C3 alex;
    class CR1,CR2,CR3,CR4 sam;
```

# 4. Detalle por fase

## 4.1. Fase 0: Descubrimiento e instalación (Día 0)

| Touchpoint | Acción usuario | Emoción | Fricción | Oportunidad | Métrica |
|------------|----------------|---------|----------|-------------|---------|
| Landing web | Lee propuesta de valor | Curiosidad, esperanza | Claridad "local-first" | Video 60 seg demo | CTR "Descargar" |
| App Store / Web | Descarga / instala | Expectativa | Tamaño app, permisos | < 50 MB, 0 permisos innecesarios | Install rate |
| Splash + Permisos | Acepta notificaciones + zona horaria | Cautela | Permisos agresivos | Solo notificaciones + zona horaria (opcional) | Opt-in rate ≥ 70% |
| Onboarding (5 pasos, < 8 min) | Completa perfil + check-in inicial | Alivio, curiosidad | Longitud, preguntas invasivas | Paso a paso, "Saltar" visible, 0 campos obligatorios salvo nombre | Completion rate ≥ 80% |
| Primer Home | Ve dashboard vacío + CTA | Orientación | Vacío abrumador | Ilustración amable + "Tu primer check-in" | Time to first check-in < 2 min |

## 4.2. Fase 1: Primera semana (Días 1–7) – *Hábito formativo*

### Día 1–2: Descubrimiento guiado

| Touchpoint | Acción | Emoción | Fricción | Mejora |
|------------|--------|---------|----------|--------|
| Check-in matutino (push) | Desliza energía/emoción/foco | Facilidad | Olvido / push molesto | Quiet hours configurado en onboarding |
| Pausa programada (90 min) | Recibe notificación → abre Player | Curiosidad | Interrumpe flow | "Más tarde 10 min" + "Saltar hoy" |
| Conversación "Libre" | Escribe / habla sobre día | Alivio | No sabe qué decir | Chips sugeridos: Estrés, Pausa, Valores, Sueño |
| Biblioteca pausas | Explora 10 cápsulas | Interés | Demasiadas opciones | Filtro por "Tengo 2 min" / "Quiero moverme" |

### Día 3–5: Primer valor percibido

| Touchpoint | Acción | Emoción | Indicador éxito |
|------------|--------|---------|-----------------|
| Check-in semanal (domingo) | Completa WHO-5 + carga | Reflexión | WHO-5 ≥ 13 (baseline) |
| Tendencias 7d | Ve sparkline energía | Insight | "Ah, los martes bajo" |
| Reflexión diaria (opcional) | Escribe 1 frase | Catarsis | Racha ≥ 3 días |

### Día 6–7: Configuración personal

| Touchpoint | Acción | Emoción | Resultado |
|------------|--------|---------|-----------|
| Preferencias | Ajusta frecuencia pausas, quiet hours, tema | Control | Configuración guardada |
| Privacidad | Revisa datos locales, backup | Confianza | Entiende local-first |
| Accesibilidad | Aumenta tamaño texto / contraste alto | Inclusión | App usable |

## 4.3. Fase 2: Rutina (Semanas 2–4) – *Hábito consolidado*

| Comportamiento | Frecuencia objetivo | Señal éxito | Riesgo abandono |
|----------------|---------------------|-------------|-----------------|
| Check-in matutino | 5–7 / semana | Racha ≥ 14 días | < 3 / semana → push "Te echamos de menos" (1/semana) |
| Pausa activa | 3–5 / día | Completadas ≥ 70% programadas | Desactiva notificaciones → "¿Quieres menos pausas?" |
| Conversación | 2–3 / semana | Duración media ≥ 5 min | 0 conversaciones 7 días → check-in proactivo |
| Tendencias | 1 / semana (domingo) | Abre historial | Nunca abre → "Tu energía subió 1.2 pts esta semana" |

**Momento "Aha!"**: Usuario conecta patrón (ej. "Los miércoles de reuniones mi energía cae 2 pts") → usa Bienestar laboral → configura límite "No reuniones tras 17h".

## 4.4. Fase 3: Consolidación (Mes 2+) – *Valor profundo*

| Touchpoint avanzado | Descripción | Valor |
|---------------------|-------------|-------|
| **Brújula de valores (VAL-001)** | Sesión guiada 10 min cada 30 días | Sentido, alineación decisiones |
| **Plan acción burnout (BUR-002)** | Si detección secundaria | Prevención estructurada |
| **Exportar PDF anónimo** | Para terapia / médico / RRHH (consentimiento) | Puente a ayuda profesional |
| **Derivación pro** | Botón "Buscar psicólogo" → directorio verificado | Acceso ayuda especializada |
| **Comunidad (post-MVP)** | Grupos anónimos por rol/retos | Apoyo social, normalización |

## 4.5. Fase R: Riesgo / Crisis (Transversal – cualquier momento)

### 4.5.1. Detección temprana (Secundaria)

```
Trigger: Energía ≤ 3 por 3+ días O WHO-5 ≤ 13 O Check-in semanal carga ≥ 8
→
A: "He notado que tu energía ha estado baja varios días. ¿Te apetece ver un plan de 14 días para recuperarte?"
[Chip: Ver plan] [Chip: Hablar ahora] [Chip: Más tarde]
→
Si acepta: Inicia BUR-002 (plan 14 días) + notificación día 7 y 14.
→
Si rechaza 2 veces: "Entendido. Aquí estoy. Si cambias de opinión, solo dímelo."
```

### 4.5.2. Modo crisis (Terciaria)

```
Trigger: Keywords suicidio/autolesión O PHQ-2 ≥ 3 en check-in semanal O Usuario pulsa "Modo crisis"
→
Inmediato: CrisisBanner + Recursos locales + CRI-002 (Grounding emergencia)
→
Seguimiento 24h: Push suave "¿Cómo sigues? Aquí sigo."
→
Seguimiento 7d: Check-in proactivo + ofrecer derivación pro
→
Log local: Timestamp, nivel, acción tomada (anónimo, cifrado)
```

# 5. Mapas de empatía por fase (Resumen)

| Fase | Piensa | Siente | Hace | Dice |
|------|--------|--------|------|------|
| **Descubrimiento** | "¿Esto me ayudará de verdad?" | Esperanza + escepticismo | Descarga, onboarding | "Vale, lo pruebo una semana" |
| **Primera semana** | "Es fácil / Me interesa esto" | Alivio, curiosidad | Check-in, pausa, charla | "Mola lo de las pausas" |
| **Rutina** | "Parte de mi día" | Calma, control | Automatizado, sin fricción | "Mi energía sube los viernes" |
| **Consolidación** | "Me conoce / Me ayuda a decidir" | Confianza, sentido | Valores, exportar, derivar | "Voy a hablar con mi terapeuta de esto" |
| **Crisis** | "No puedo solo/a" | Miedo, soledad, vergüenza | Pulsa crisis, llama 024 | "Necesito ayuda" |

# 6. Métricas de éxito del viaje (North Star + Guardrails)

## 6.1. North Star Metric

**Usuarios con "Semana saludable" ≥ 4 semanas consecutivas / Mes**  
*Definición semana saludable: ≥ 5 check-ins + ≥ 10 pausas completadas + ≥ 1 conversación o reflexión.*

## 6.2. Guardrails (No dañar)

| Métrica | Límite | Acción si supera |
|---------|--------|------------------|
| Push opt-out rate | > 30% | Revisar frecuencia / relevancia |
| Crisis false positive rate | > 2% | Ajustar keywords / umbral NLU |
| Tiempo primer valor (TTFV) | > 3 días | Simplificar onboarding / first-run |
| Abandono día 7 | > 40% | Añadir "quick win" día 1–2 |
| Datos exportados / usuario | < 0.1% (MVP) | No es KPI MVP, solo monitor |

## 6.3. Leading indicators (Semanal)

- DAU / MAU ratio ≥ 0.4.
- Check-in completion rate ≥ 60%.
- Pausa completion rate ≥ 70%.
- Conversation initiation rate ≥ 20% DAU.
- Racha media activa ≥ 10 días.

# 7. Journey maps detallados (Referencia Figma/MIRO)

- **JM-001**: Onboarding → Primer check-in (8 pantallas).
- **JM-002**: Check-in matutino → Pausa → Conversación (loop diario).
- **JM-003**: Check-in semanal → Tendencias → Ajuste límites (semanal).
- **JM-004**: Detección temprana → Plan 14 días → Recuperación (riesgo).
- **JM-005**: Crisis keywords → Banner → Recursos → Grounding → Seguimiento (crisis).
- **JM-006**: Configuración → Privacidad → Backup → Borrado (ajustes).
- **JM-007**: Exportar PDF → Compartir con terapeuta → Derivación (puente profesional).

# 8. Accesibilidad en el journey

- **Onboarding**: Compatible lectores de pantalla, subtítulos video, alto contraste.
- **Push notifications**: Texto completo en notificación (no solo "Abre la app").
- **Modo crisis**: Accesible por teclado, screen reader, alto contraste forzado.
- **Exportar PDF**: Etiquetado accesible (PDF/UA).

# 9. Localización del journey

| Elemento | ES (neutro) | EN (US) | Notas |
|----------|-------------|---------|-------|
| Copy UI | ✅ | ✅ | Traducción profesional, revisión nativa |
| Cápsulas audio | ✅ (voz humana) | ✅ (voz humana) | No TTS |
| Recursos crisis | Por país (ES, MX, CO, AR, CL, PE, US, DEFAULT) | | Configurable en onboarding |
| Formato fecha/hora | DD/MM/AAAA, 24h | MM/DD/YYYY, 12h | `Intl.DateTimeFormat` |
| Métricas | Métrico | Imperial (opcional) | Usuario elige |

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 7 (Experiencia del usuario).
2. PRD v0.2 — Sección 12 (Flujos principales), RNF-006.
3. UX-UI-SPECIFICATION.md — Pantallas y flujos.
4. CONVERSATION-DESIGN.md — Flujos conversacionales y seguridad.
5. BURNOUT-PREVENTION.md — Detección y plan 14 días.
6. PSYCHOLOGICAL-CONTENT.md — Catálogo cápsulas.
7. Nielsen Norman Group — *User Journey Mapping* (2023).
8. ISO 9241-210:2019 — Human-centred design.

---

**Fin del User Journey v0.2 — Borrador para revisión.**