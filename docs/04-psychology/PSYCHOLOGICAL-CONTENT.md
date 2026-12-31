---
title: PSYCHOLOGICAL CONTENT
owner: psychology-team
sources:
  - packages/core/src/services/impostor-exercise-service.ts
  - packages/core/src/services/check-in-service.ts
  - apps/desktop/src/CheckInModal.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Psychological Content (Contenido psicológico)

**Versión:** 0.2  
**Estado:** Borrador de contenido para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define la arquitectura de contenidos psicológicos de Gentle Health Care: áreas temáticas, formato de las intervenciones, principios de base evidencia y gobernanza de seguridad clínica.

# 2. Principios rectores

| Principio | Descripción |
|-----------|-------------|
| **Basado en evidencia** | Cada técnica cita fuente (CBT, ACT, MSC, MBCT, DBT skills, Psicología Positiva). |
| **No diagnóstico / no prescripción** | El asistente no diagnostica ni prescribe; ofrece psicoeducación y herramientas de autorregulación. |
| **Consentimiento informado continuo** | El usuario elige qué módulo explorar; puede salir en cualquier momento. |
| **Privacidad por diseño** | Contenido sensible solo en dispositivo; cero telemetría de respuestas personales. |
| **Accesibilidad cognitiva** | Lenguaje llano, lectura ≤ 8º grado, chunking ≤ 3 min, audio opcional. |
| **Cultural humility** | Evita asumir norma occidental; ofrece variantes de metáforas y ejemplos. |

# 3. Áreas temáticas (Taxonomía)

| Código | Área | Descripción | Módulos ejemplo |
|--------|------|-------------|-----------------|
| **STR** | Manejo del estrés | Regulación fisiológica y cognitiva ante demanda aguda/crónica | Respiración, grounding, relajación muscular, micro-pausas |
| **WSA** | Seguridad en el trabajo | Riesgos psicosociales, límites, asertividad, cultura de seguridad | Derecho a desconexión, carga cognitiva, reporte de incidentes |
| **ACT** | Pausas activas | Movimiento, ergonomía, micro-hábitos físicos | Movilidad articular, estiramientos, postura, eye-care |
| **BUR** | Burnout | Prevención, detección, recuperación (ver BURNOUT-PREVENTION.md) | Check-in, plan 14 días, valores, reincorporación |
| **EAR** | Detección temprana | Screeners, auto-monitoreo, umbrales de derivación | WHO-5, PHQ-2/GAD-2, MBI-GS breve, diario de energía |
| **EMO** | Regulación emocional | Identificación, validación, modulación | RULER, rueda emociones, etiquetado, opp. action |
| **COG** | Reestructuración cognitiva | Pensamientos automáticos, distorsiones, creencias nucleares | Registro 3 columnas, experimentos conductuales |
| **COM** | Autocompasión | Trato amable, humanidad compartida, mindfulness | MSC prácticas breves, carta compasiva |
| **VAL** | Valores y sentido | Clarificación, committed action, meaning-making | Matriz ACT, brújula de valores, micro-pasos |
| **SLE** | Higiene del sueño | Ritmos circadianos, estímulo control, cogniciones sobre sueño | CBT-I breve, wind-down routine |
| **SOC** | Conexión social | Aislamiento, apoyo, límites relacionales | Mapa de apoyo, asertividad, pedido de ayuda |
| **CRI** | Crisis / seguridad | Ideación suicida, pánico, trauma agudo | Plan de seguridad, recursos locales, grounding de emergencia |

# 4. Formato de intervención (Unidad mínima: "Cápsula")

```mermaid
graph TD
    A[Cápsula] --> B[Meta: 1 objetivo conductual]
    A --> C[Evidencia: cita + grado]
    A --> D[Duración: 2-10 min]
    A --> E[Modalidad: texto / audio / interactivo]
    A --> F[Paso a paso: 3-5 pasos]
    A --> G[Reflexión final: 1 pregunta]
    A --> H[Opcional: guardar nota privada]
```

## 4.1. Ejemplo: Cápsula "Respiración 4-7-8" (STR-001)

| Campo | Contenido |
|-------|-----------|
| **ID** | STR-001 |
| **Meta** | Reducir activación simpática en < 3 min |
| **Evidencia** | Ma X. et al., *Front. Psychol.* 2017; grado B |
| **Duración** | 2:30 min |
| **Modalidad** | Audio guiado + texto |
| **Pasos** | 1. Inhalar nariz 4 seg → 2. Retener 7 seg → 3. Exhalar boca 8 seg → 4. Repetir 4 ciclos |
| **Reflexión** | "¿Qué notaste en tu cuerpo al terminar?" |
| **Seguridad** | Si mareo → volver a respiración natural |

# 5. Biblioteca base (MVP – 40 cápsulas)

| ID | Área | Título | Duración |
|----|------|--------|----------|
| STR-001 | Estrés | Respiración 4-7-8 | 2:30 |
| STR-002 | Estrés | Box breathing | 2:00 |
| STR-003 | Estrés | Grounding 5-4-3-2-1 | 3:00 |
| STR-004 | Estrés | Relajación muscular progresiva abreviada | 5:00 |
| WSA-001 | Seguridad | Derecho a desconexión: límites digitales | 4:00 |
| WSA-002 | Seguridad | Carga cognitiva: señales y micro-ajustes | 4:00 |
| ACT-001 | Pausas | Movilidad cervical y hombros | 2:00 |
| ACT-002 | Pausas | Estiramiento de muñecas y manos | 1:30 |
| ACT-003 | Pausas | Regla 20-20-20 (vista) | 0:30 |
| BUR-001 | Burnout | Check-in de energía semanal | 3:00 |
| BUR-002 | Burnout | Plan de acción 14 días | 8:00 |
| EAR-001 | Detección | WHO-5 autoaplicado | 2:00 |
| EAR-002 | Detección | PHQ-2 / GAD-2 | 1:30 |
| EMO-001 | Emoción | Rueda de emociones: nombrar para domar | 3:00 |
| EMO-002 | Emoción | Acción opuesta a la emoción | 4:00 |
| COG-001 | Cognitivo | Registro 3 columnas (situación-pensamiento-evidencia) | 5:00 |
| COG-002 | Cognitivo | Experimento conductual pequeño | 5:00 |
| COM-001 | Compasión | Pausa de autocompasión (Neff) | 3:00 |
| COM-002 | Compasión | Carta compasiva a uno mismo | 6:00 |
| VAL-001 | Valores | Brújula de valores: 3 dominios | 5:00 |
| VAL-002 | Valores | Micro-paso alineado hoy | 3:00 |
| SLE-001 | Sueño | Rutina wind-down 30 min | 4:00 |
| SLE-002 | Sueño | Control de estímulo: cama = dormir | 3:00 |
| SOC-001 | Social | Mapa de apoyo: ¿a quién llamo? | 4:00 |
| SOC-002 | Social | Pedir ayuda: guion asertivo | 3:00 |
| CRI-001 | Crisis | Plan de seguridad personal | 6:00 |
| CRI-002 | Crisis | Grounding de emergencia (TIPP) | 3:00 |
| … | … | … (hasta 40) | … |

# 6. Gobernanza de contenido

## 6.1. Ciclo de vida

1. **Propuesta** (Psicólogo/a contenido + PM) → 2. **Revisión evidencia** (Grado A/B/C + referencia) → 3. **Redacción** (tono cálido, ≤ 8º grado) → 4. **Revisión seguridad** (CLINICAL-SAFETY.md) → 5. **Aprobación** (Clinical Lead) → 6. **Publicación** (versionado semántico) → 7. **Monitoreo** (uso, feedback, eventos adversos).

## 6.2. Versionado

- **Major**: cambio de técnica base / nueva evidencia que invalida.
- **Minor**: adición de cápsulas, mejora redacción, nuevo idioma.
- **Patch**: corrección typo, enlace roto, ajuste de duración.

## 6.3. Retirada (sunset)

- Evidencia contradicha (grado D/F).
- Evento adverso repetido.
- Obsolescencia clínica (guía actualizada).

# 7. Localización y accesibilidad

- **Idiomas MVP**: ES (neutro), EN (US).
- **Audio**: voz humana (no TTS) para ES/EN; subtítulos sincronizados.
- **Contraste**: WCAG 2.1 AA.
- **Offline-first**: todo el contenido cacheado en dispositivo.

# 8. Métricas de calidad (no telemetría personal)

| Métrica | Objetivo MVP |
|---------|--------------|
| Tasa finalización cápsula | ≥ 70% |
| Re-uso a 7 días | ≥ 30% |
| Útil (auto-reporte 1-5) | Media ≥ 4.0 |
| Derivación a profesional (clic) | Trazable, anónima |
| Eventos adversos reportados | 0 no gestionados |

# 9. Referencias clave (por área)

| Área | Referencias base |
|------|------------------|
| CBT | Beck J.S. *Cognitive Behavior Therapy*. 3ª ed. Guilford, 2020. |
| ACT | Hayes S.C. et al. *ACT*. 2ª ed. Guilford, 2011. |
| MSC | Neff K., Germer C. *MSC Workbook*. Guilford, 2018. |
| MBCT | Segal Z. et al. *MBCT for Depression*. 2ª ed. Guilford, 2013. |
| DBT Skills | Linehan M. *DBT Skills Training Manual*. 2ª ed. Guilford, 2015. |
| Psicología Positiva | Seligman M. *Flourish*. Atria, 2011. |
| Sueño (CBT-I) | Edinger J., Carney C. *Overcoming Insomnia*. Oxford, 2015. |
| Seguridad laboral | HSE *Management Standards*; ISO 45003:2021. |
| Pausas activas | Buckley J. et al. *Standing-based office work*. Occup Environ Med. 2015. |

---

**Fin del Psychological Content v0.2 — Borrador para revisión.**