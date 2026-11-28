# GENTLE HEALTH CARE

## Burnout Prevention (Prevención del burnout)

**Versión:** 0.2  
**Estado:** Borrador de prevención para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Gentle Health Care no solo acompaña el malestar emocional: lo anticipa. Este documento define la estrategia de prevención del burnout, los criterios de detección temprana que alimentan las intervenciones y las líneas de acción de prevención primaria, secundaria y terciaria.

# 2. Marco de referencia

## 2.1. Definición de burnout (OMS / CIE-11)

- El burnout se incluye en la CIE-11 como **fenómeno ocupacional**, no como condición médica.
- Se define como síndrome resultante de **estrés laboral crónico no gestionado**.
- Dimensiones: **agotamiento/energía**, **distancia mental / negativismo / cinismo**, **reducción de la eficacia profesional**.

## 2.2. Modelo orientativo de cinco fases

| Fase | Descripción |
|------|-------------|
| 1. Entusiasmo | Alta energía, compromiso, idealismo; riesgo de sobrecompromiso. |
| 2. Inicio del estrés | Aparecen fatiga, irritabilidad, dificultad para desconectar; se descuidan autocuidados. |
| 3. Estrés crónico | Síntomas físicos (cefalea, GI), cinismo, absentismo, rendimiento irregular. |
| 4. Burnout | Agotamiento profundo, despersonalización, sensación de ineficacia; riesgo de depresión comórbida. |
| 5. Burnout crónico | Instalación prolongada; requiere intervención clínica especializada. |

## 2.3. Factores de riesgo en profesionales tech

- Carga cognitiva sostenida, plazos agresivos, deuda técnica, on-call, falta de límites, cultura de "heroísmo", aislamiento remoto, microgestión de métricas.

# 3. Detección temprana

## 3.1. Señales observables

- Agotamiento que no cede con descanso.
- Cinismo / distanciamiento emocional del trabajo.
- Sensación de ineficacia / falta de logro.
- Irritabilidad, cinismo, cinismo, dificultad de concentración.
- Alteraciones del sueño y apetito.
- Aumento de consumo de cafeína / alcohol.

## 3.2. Cuestionario de tamizaje (adaptado de Mayo Clinic)

1. ¿Valora su trabajo menos de lo que solía?
2. ¿Le cuesta empezar la jornada? ("arrastrarse al trabajo")
3. ¿Se siente desconectado de colegas / usuarios?
4. ¿Pierde la paciencia con facilidad?
5. ¿Le falta energía para ser productivo/a?
6. ¿Le cuesta concentrarse?
7. ¿Siente que sus logros no importan?
8. ¿Tiene la sensación de "estar quemado/a"?

> **Umbral orientativo:** ≥ 4 ítems frecuentes → activar ruta de intervención secundaria.

## 3.3. Instrumentos complementarios

- MBI-GS (Maslach Burnout Inventory - General Survey) abreviado.
- OLBI (Oldenburg Burnout Inventory).
- WHO-5 bienestar.

# 4. Estrategias de prevención

## 4.1. Primaria (universal)

| Acción | Frecuencia | Responsable |
|--------|------------|-------------|
| Pausas activas guiadas (2-5 min) | Cada 90 min | App (recordatorio + micro-ejercicio) |
| Check-in emocional diario | Diario | Usuario + Assistant |
| Límites de jornada (hard stop) | Configurable | Usuario |
| Rotación de foco (deep work / shallow) | Por bloque | Usuario |
| Educación en higiene del sueño / digital | Onboarding + recordatorios | Content |

## 4.2. Secundaria (selectiva – riesgo detectado)

- Plan de acción personalizado (2-4 semanas).
- Reducción temporal de carga (negociada con lead).
- Sesiones de psicoeducación: regulación emocional, reestructuración cognitiva, autocompasión.
- Derivación a profesional si ≥ 2 semanas sin mejora.

## 4.3. Terciaria (indicada – burnout instalado)

- Pausa prolongada / baja laboral.
- Terapia cognitivo-conductual / ACT.
- Reincorporación gradual con ajustes razonables.
- Seguimiento a 3, 6, 12 meses.

# 5. Intervenciones psicoeducativas (contenido en-app)

| Módulo | Técnica base | Duración | Objetivo |
|--------|--------------|----------|----------|
| Respiración diafragmática | 4-7-8 / box breathing | 2-3 min | Activación parasimpática |
| Grounding 5-4-3-2-1 | Mindfulness | 3 min | Anclaje presente |
| Reestructuración cognitiva | CBT (registro de pensamientos) | 5-10 min | Identificar distorsiones |
| Autocompasión breve | MSC (Neff/Germer) | 3 min | Reducir autocrítica |
| Valores & micro-pasos | ACT | 5 min | Re-conectar con sentido |
| Pausa activa física | Ergonomía / movilidad | 2-5 min | Reducir tensión musculoesquelética |

# 6. Alcance en el MVP

- Detección: check-in diario + 8 preguntas Mayo Clinic + scoring simple.
- Prevención primaria: recordatorio de pausas, biblioteca de micro-ejercicios (respiración, grounding, movilidad).
- Prevención secundaria: plan de acción guiado 14 días, alerta a usuario ("parece que estás en riesgo"), sugerencia de contacto con profesional.
- Fuera de MVP: MBI-GS completo, derivación automática a red de terapeutas, integración con RRHH, analytics agregados anónimos para empresa.

# 7. Referencias

1. **OMS.** *CIE-11: Clasificación Internacional de Enfermedades, 11ª revisión*. 2019. Código QD85 – Burn-out.
2. **Maslach C., Leiter M.P.** *Understanding the burnout experience: recent research and its implications for psychiatry*. World Psychiatry. 2016;15(2):103-111.
3. **Mayo Clinic.** *Job burnout: How to spot it and take action*. 2023.
4. **HSE (Health and Safety Executive, UK).** *Work-related stress, anxiety and depression statistics in Great Britain*. 2023.
5. **OSHA (Occupational Safety and Health Administration, USA).** *Stress at Work*. 2022.
6. **Neff K., Germer C.** *The Mindful Self-Compassion Workbook*. Guilford Press, 2018.
7. **Hayes S.C., Strosahl K.D., Wilson K.G.** *Acceptance and Commitment Therapy*. 2ª ed. Guilford Press, 2011.
8. **Demerouti E., Bakker A.B.** *The Oldenburg Burnout Inventory (OLBI)*. 2008.
9. **Eurofound / EU-OSHA.** *Psychosocial risks in Europe: Prevalence and strategies for prevention*. 2022.
10. **Topp C.W. et al.** *The WHO-5 Well-Being Index: a systematic review of the literature*. Psychother Psychosom. 2015.

---

**Fin del Burnout Prevention v0.2 — Borrador para revisión.**