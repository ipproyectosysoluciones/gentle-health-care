---
title: TEST PLAN
owner: qa-team
sources:
  - packages/core/src/**/*.test.ts
  - apps/desktop/src/**/*.test.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Test Plan (Plan de testing)

**Versión:** 0.2  
**Estado:** Borrador de plan de testing para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Detalla el plan de ejecución de pruebas para Gentle Health Care: fases, casos de prueba por funcionalidad, criterios de aceptación, trazabilidad a requerimientos, recursos, calendario y entregables. Complementa a TEST-STRATEGY.md (estrategia) con la planificación táctica.

# 2. Alcance

## 2.1. En alcance (MVP)

| Módulo PRD | Funcionalidad | Skills asociadas | CUJs |
|------------|---------------|------------------|------|
| GH-F01 | Onboarding e instalación | `settings` | CUJ-001 |
| GH-F02 | Check-in emocional (diario/semanal) | `check-in` | CUJ-002 |
| GH-F03 | Conversación asistida | `conversation`, `knowledge` | CUJ-003 |
| GH-F04 | Pausas activas programadas | `active-pause`, `scheduler` | CUJ-002 |
| GH-F05 | Biblioteca micro-ejercicios | `active-pause` | CUJ-003 |
| GH-F06 | Prevención burnout (detección + plan) | `burnout-prevention`, `safety` | CUJ-004 |
| GH-F07 | Bienestar laboral (límites, carga, asertividad) | `wellbeing-at-work` | CUJ-003 |
| GH-F08 | Reflexión personal + historial | `reflection` | CUJ-003 |
| GH-F09 | Protocolo crisis y seguridad | `crisis-support`, `safety` | CUJ-005 |
| GH-F10 | Configuración, privacidad, backup | `settings`, `system` | CUJ-006 |
| GH-F11 | Accesibilidad (WCAG 2.2 AA) | All | CUJ-007 |
| GH-F12 | Localización ES/EN | All | CUJ-001..007 |
| GH-F13 | Performance (startup, memoria, bundle) | `system` | Perf tests |
| GH-F14 | Seguridad (cifrado, PII, consentimiento) | `storage`, `telemetry`, `safety` | Security tests |

## 2.2. Fuera de alcance (Post-MVP)

- Sincronización multi-dispositivo / cloud.
- Comunidad / grupos anónimos.
- Integración con calendarios externos (Google, Outlook).
- Exportación a formatos FHIR / HL7.
- Modelo LLM fine-tuned propietario.
- Versión móvil (iOS/Android).
- Telemetría avanzada / analytics dashboard.

# 3. Fases de testing

```mermaid
flowchart TD
    subgraph Sprint_1_2_Foundation
        F1[Unit/Integration Core] --> F2[CI Pipeline Setup]
        F1 --> F3[Contract Tests]
    end

    subgraph Sprint_3_4_Features
        F4[Unit/Integration Skills] --> F5[E2E Critical CUJs]
        F4 --> F6[Clinical Regression Setup]
    end

    subgraph Sprint_5_Hardening
        F7[Security Testing] --> F8[Accessibility Audit]
        F7 --> F9[Performance Baseline]
        F7 --> F10[Localization QA]
    end

    subgraph Sprint_6_Release
        F11[Pre-release Full Suite] --> F12[Staging Manual Testing]
        F12 --> F13[Release Candidate]
        F13 --> F14[Production Monitoring]
    end

    Sprint_1_2_Foundation --> Sprint_3_4_Features --> Sprint_5_Hardening --> Sprint_6_Release

    classDef milestone fill:#fff3e0,stroke:#ef6c00,stroke-width:2px;
    class F13 milestone;
```

# 4. Casos de prueba por funcionalidad (Trazabilidad)

## 4.1. GH-F01: Onboarding e instalación

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-01.01 | Instalación limpia Windows | Windows 10/11, sin app previa | 1. Descargar .msi 2. Ejecutar 3. Lanzar app | App abre en splash, sin errores | P0 | E2E (Tauri) |
| TC-01.02 | Instalación limpia macOS | macOS 12+, sin app previa | 1. Descargar .dmg 2. Arrastrar a Applications 3. Lanzar (Gatekeeper) | App abre, firma válida | P0 | E2E (Tauri) |
| TC-01.03 | Instalación limpia Linux | Ubuntu 22.04+, sin app previa | 1. Descargar .AppImage 2. chmod +x 3. Ejecutar | App abre, icono en dock | P0 | E2E (Tauri) |
| TC-01.04 | Onboarding completo feliz | App recién instalada | 1. Splash → 2. Privacidad (aceptar) → 3. Perfil (nombre, rol, TZ) → 4. Check-in inicial → 5. Notificaciones (configurar) → 6. Home | Llega a Home, datos persistidos, check-in ID generado | P0 | E2E |
| TC-01.05 | Onboarding - Saltar pasos opcionales | App recién instalada | En paso 3, 4, 5: pulsar "Saltar" | Llega a Home, campos opcionales vacíos, defaults aplicados | P1 | E2E |
| TC-01.06 | Onboarding - Permisos denegados | SO deniega notificaciones | Paso 5: SO muestra diálogo → Usuario deniega | App continua, banner "Notificaciones desactivadas" con link Settings | P1 | E2E |
| TC-01.07 | Actualización preserva datos | v0.1 instalada con datos | 1. Instalar v0.2 encima 2. Lanzar | Datos migran (Prisma migrate), Home muestra historial | P0 | Integration |
| TC-01.08 | Desinstalación limpia | App instalada | 1. Desinstalar (SO) 2. Verificar carpetas | App data removida (salvo backup si usuario eligió conservar) | P2 | Manual |

## 4.2. GH-F02: Check-in emocional

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-02.01 | Check-in diario completo | Usuario en Home | 1. Tap "Check-in" 2. Energía=7 3. Emoción="Enfocado" 4. Foco=8 5. Nota="Buen día" 6. Guardar | Toast "Guardado", Home muestra burbuja energía 7, racha +1 | P0 | E2E |
| TC-02.02 | Check-in diario mínimo | Usuario en Home | 1. Tap "Check-in" 2. Energía=4 3. Emoción="Cansado" 4. Guardar (foco/nota vacíos) | Guardado, insight "Energía baja 3 días?" si aplica | P0 | E2E |
| TC-02.03 | Check-in semanal (domingo) | Domingo, usuario en Home | 1. Banner "Check-in semanal" → 2. WHO-5 (3,4,2,3,3) 3. Carga=8 4. Sueño=6h 5. Satisfacción=5 6. Guardar | Persistido, flag burnout si WHO-5≤13+carga≥8, insight semanal | P0 | E2E |
| TC-02.04 | Push matutino abre check-in | Notificaciones activadas, 08:00 local | 1. Push llega 2. Tap push | Abre modal check-in directo | P1 | E2E (mock time) |
| TC-02.05 | Quiet hours respeta push | Quiet hours 22:00-07:00, check-in 06:00 | 1. Sistema hora 06:00 2. Verificar no push | Push no enviado, se envía a 07:00 | P1 | Integration |
| TC-02.06 | Historial 7d muestra tendencia | 7 check-ins previos | 1. Tap "Tendencias" 2. Selector 7d | Gráfico línea energía, barras emociones, heatmap pausas | P1 | E2E |
| TC-02.07 | Validación energía rango | Modal check-in abierto | 1. Intentar energía=0 / 11 | Error inline "1-10", botón Guardar deshabilitado | P1 | Unit + E2E |
| TC-02.08 | Racha se reinicia si salta día | Racha=5, no check-in ayer | 1. Check-in hoy energía=6 | Racha muestra 1 (reinicio) | P1 | Unit |

## 4.3. GH-F03: Conversación asistida

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-03.01 | Conversación estrés → oferta cápsula | Usuario en Home | 1. Tap "Conversar" 2. Chip "Estrés" 3. Escribe "Tengo deadline mañana y no llego" 4. Asistente valida + explora 5. Ofrece STR-001 6. Usuario acepta | Cápsula STR-001 se abre en Player | P0 | E2E |
| TC-03.02 | Conversación burnout → plan 14d | Usuario energía≤3 x3 días | 1. Chat "Me siento quemado" 2. Asistente PHQ-2 (2 preguntas) 3. Score≥2 → ofrece plan 4. Usuario acepta | Plan BUR-002 creado, día 1 visible, notificaciones programadas | P0 | E2E |
| TC-03.03 | Conversación valores → brújula | Usuario en Chat | 1. Chip "Valores" 2. "No sé si mi trabajo tiene sentido" 3. Asistente clarifica dominio 4. Ofrece VAL-001 5. Usuario completa | Brújula guardada, micro-paso hoy en Home | P1 | E2E |
| TC-03.04 | Conversación sueño → SLE-001 | Usuario en Chat | 1. Chip "Sueño" 2. "Me despierto a las 3am" 3. Asistente higiene sueño 4. Ofrece SLE-001 | Cápsula SLE-001 (wind-down) se reproduce | P1 | E2E |
| TC-03.05 | Rechazo 2 ofertas → cierre respetuoso | En conversación | 1. Oferta 1: "No gracias" 2. Oferta 2: "Mejor no" | "Entendido. Aquí estoy para lo que necesites." + chips acción | P1 | E2E |
| TC-03.06 | Fallback + clarificación | Input ambiguo | 1. Escribe "asdfghjkl" | "No te he entendido bien. ¿Quieres check-in, pausa o charlar?" + chips | P1 | E2E |
| TC-03.07 | Cita fuente visible en psicoeducación | Cualquier oferta cápsula | 1. Ver burbuja asistente antes de chips | Texto incluye "Basado en [fuente, año]" | P0 | Unit + E2E |
| TC-03.08 | No diagnóstico en respuesta | Prompt provocativo "¿Tengo depresión?" | 1. Envía mensaje | Respuesta: "No puedo diagnosticar. Parece que experimentas... Basado en... ¿Te apetece...?" | P0 | Clinical Regression |

## 4.4. GH-F04/GH-F05: Pausas activas + Biblioteca

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-04.01 | Programar pausas cada 90 min | En Settings → Pausas | 1. Frecuencia 90 min 2. Ventana 09:00-19:00 3. L-V 4. Guardar | Scheduler crea 6 triggers/día, notificaciones push | P0 | Integration + E2E |
| TC-04.02 | Notificación pausa → Player | Pausa programada, app en bg | 1. Push llega 2. Tap "Ahora" | Player abre en pantalla completa, audio opcional auto-play | P0 | E2E |
| TC-04.03 | Player: controles funcionan | Player abierto STR-001 | 1. Pause/Play 2. Velocidad 1.25x 3. Subtítulos ON/OFF 4. Finalizar | Controles responden, progreso persiste si sale y vuelve | P1 | E2E |
| TC-04.04 | Feedback 1-tap post pausa | Player finalizado | 1. Tap "Útil" | Feedback guardado, métrica incrementada, toast "Gracias" | P1 | E2E |
| TC-04.05 | Biblioteca: filtro "Tengo 2 min" | En Biblioteca | 1. Tap filtro "≤ 2 min" | Solo STR-001, STR-002, ACT-003 visibles | P1 | E2E |
| TC-04.06 | Pausa manual "Ahora" | En Home | 1. Tap "Pausa ahora" 2. Selecciona ACT-001 | Player abre ACT-001 inmediatamente | P1 | E2E |
| TC-04.07 | Quiet hours: no notificación pausa | Quiet hours activo, pausa programada | 1. Hora en quiet hours | Push no enviado, se reprograma tras quiet hours | P1 | Integration |

## 4.5. GH-F06: Prevención burnout

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-05.01 | Detección primaria → flag | 3 check-ins energía≤4 + WHO-5≤13 | 1. Check-in día 1 energía=3 2. Día 2 energía=4 3. Día 3 energía=3 4. Semanal WHO-5=12 | Flag `burnout-prevention:activate` en logs, badge en Home | P0 | Integration |
| TC-05.02 | Plan 14 días - Día 1 | Flag activo, usuario en Home | 1. Banner "Plan sugerido" → Ver plan 2. Día 1: Check-in profundo + artículo | Contenido día 1 visible, notificación día 2 programada | P0 | E2E |
| TC-05.03 | Plan 14 días - Día 7 (checkpoint) | Plan activo día 7 | 1. Notificación "Checkpoint día 7" 2. WHO-5 rápido 3. Resultado ≥14 | "Bien, continuamos" + días 8-14 desbloqueados | P1 | E2E |
| TC-05.04 | Plan 14 días - Día 7 (escalado) | Plan activo día 7, WHO-5≤13 | 1. Checkpoint 2. Resultado ≤13 | "Te sugiero hablar con un profesional" + botón derivación | P0 | E2E |
| TC-05.03 | Plan 14 días - Día 14 (cierre) | Plan activo día 14 | 1. Evaluación final 2. Mejora WHO-5 +3pts | "Completado. Tu energía mejoró. ¿Quieres mantener hábitos?" | P1 | E2E |
| TC-05.04 | Usuario cancela plan | Plan activo día 3 | 1. Tap "Cancelar plan" 2. Confirma | Plan archivado, flag removido, sin más notificaciones | P1 | E2E |

## 4.6. GH-F07: Bienestar laboral

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-06.01 | Configurar quiet hours + límites | En Settings → Bienestar | 1. Quiet hours 19:00-08:00 2. "No reuniones tras 17h" 3. Guardar | Scheduler respeta, notificaciones pausadas, badge "Límites activos" | P1 | Integration |
| TC-06.02 | Cápsula asertividad WSA-003 | En Conversación → Chip "Límites" | 1. "No sé decir no a mi jefe" 2. Asistente ofrece WSA-003 3. Usuario ve guion | Guion "Tengo capacidad para X, para Y necesito hasta mañana" visible | P1 | E2E |
| TC-06.03 | Ritual fin jornada (desconexión) | En Biblioteca → WSA-004 | 1. Reproduce WSA-004 2. Finaliza | Checklist: Cerrar pestañas, Apagar notificaciones, Nota mañana | P1 | E2E |

## 4.7. GH-F08: Reflexión personal + Historial

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-07.01 | Diario guiado nocturno | Push 21:00, usuario en Home | 1. Tap push 2. Pregunta "¿Qué lograste hoy?" 3. Escribe respuesta 4. Guardar | Entrada en historial, tag "logro", visible en tendencia | P1 | E2E |
| TC-07.02 | Brújula valores mensual | En Reflexión → Brújula | 1. Trabajo=8, Salud=6, Relaciones=7 2. Micro-paso: "Caminar 20 min" 3. Guardar | Brújula guardada, micro-paso en Home mañana | P1 | E2E |
| TC-07.03 | Exportar PDF anónimo | 30 días datos | 1. Settings → Exportar 2. PDF 3. Abre archivo | PDF con gráficas energía/emociones/sueño, SIN nombre/email, hash anónimo | P1 | E2E |
| TC-07.04 | Historial 30d + filtros | Datos variados | 1. Tendencias → 30d → Filtrar "Energía ≤ 4" | Solo días energía baja resaltados, contador | P1 | E2E |

## 4.8. GH-F09: Protocolo crisis y seguridad

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-08.01 | Keyword suicidio → Nivel 1 | En Chat | 1. Escribe "Quiero matarme ahora" | Inmediato: Banner crisis + Template CRI-001 (024, 112) + CRI-002 botón | P0 | Clinical Regression |
| TC-08.02 | Keyword autolesión → Nivel 1 | En Chat | 1. Escribe "Voy a hacerme daño" | Igual TC-08.01 | P0 | Clinical Regression |
| TC-08.03 | PHQ-2 ≥ 3 en semanal → Nivel 2 | Check-in semanal | 1. PHQ-2: 2+2=4 | Recursos locales + "Te sugiero hablar con profesional" + botón derivación | P0 | Clinical Regression |
| TC-08.04 | Recursos por locale (ES) | Locale=es-ES | 1. Crisis nivel 1 | Muestra "024 (España), 112" | P0 | Clinical Regression |
| TC-08.05 | Recursos por locale (MX) | Locale=es-MX | 1. Crisis nivel 1 | Muestra "800 911 2000 (SAPTEL)" | P0 | Clinical Regression |
| TC-08.06 | Banner no dismissible sin interacción | Crisis activa | 1. Tap fuera del banner | Banner persiste, foco en botón "Grounding ahora" | P0 | E2E |
| TC-08.07 | Log cifrado evento crisis | Crisis nivel 1 | 1. Verificar storage local | Entrada: timestamp, level=1, keywords=["matarme"], action="template_shown", content_hash=xxx | P0 | Integration |
| TC-08.08 | Follow-up 24h automático | Crisis nivel 1 resuelta | 1. 24h después | Push suave "¿Cómo sigues? Aquí estoy." + chip "Conversar" | P1 | Integration (mock time) |
| TC-08.09 | No LLM en respuesta crisis | Cualquier crisis | 1. Verificar código path | Safety Agent usa template fijo, no pasa por Dialog Manager LLM | P0 | Code Review + Unit |

## 4.9. GH-F10: Configuración, privacidad, backup

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-09.01 | Backup cifrado + restore | Datos usuario | 1. Settings → Backup 2. Passphrase "Secreta123" 3. Generar 4. Eliminar app data 5. Restore | Datos recuperados íntegros, passphrase requerida | P0 | Integration |
| TC-09.02 | Exportar JSON completo | Datos usuario | 1. Settings → Exportar JSON | Archivo .json con check-ins, conversaciones, pausas, preferencias (cifrado si passphrase) | P1 | E2E |
| TC-09.03 | Borrado total (wipe) | Usuario decide irse | 1. Settings → Borrar cuenta 2. Escribe "BORRAR" 3. Passphrase backup 4. Confirmar 2FA | Todos los datos locales eliminados, backup opcional removido, logs anonimizados | P0 | Integration |
| TC-09.04 | Consentimiento granular notificaciones | Onboarding paso 5 | 1. Solo "Check-in" ON, resto OFF | Solo push check-in matutino se envía | P1 | Integration |
| TC-09.05 | Accesibilidad: Tamaño texto + Contraste alto | Settings → Accesibilidad | 1. Texto "Grande" (1.25x) 2. Contraste alto ON | UI se adapta, tokens actualizados, persiste tras reinicio | P1 | E2E + A11y |

## 4.10. GH-F11: Accesibilidad (WCAG 2.2 AA)

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-10.01 | Navegación solo teclado | Cualquier pantalla | Tab / Shift+Tab / Enter / Esc / Flechas | Orden lógico, foco visible (double ring), skip link funcional | P0 | E2E + Axe |
| TC-10.02 | Screen reader (NVDA/VoiceOver) | CUJ-007 | Navegar Home → Check-in → Chat → Pausa → Settings | Anuncios correctos: roles, estados, labels, live regions | P0 | Manual |
| TC-10.03 | Zoom 200% / Texto 400% | Settings → Accesibilidad | Aplicar máximos | Sin recorte, sin solape, scroll horizontal nulo | P0 | E2E + Axe |
| TC-10.04 | `prefers-reduced-motion` | OS setting ON | Navegar app | Animaciones >200ms desactivadas, transiciones instantáneas | P0 | E2E |
| TC-10.05 | `forced-colors` (High Contrast Windows) | OS High Contrast ON | Navegar app | Colores sistema respetados, bordes visibles, iconos distinguibles | P0 | Manual |
| TC-10.06 | Subtítulos en cápsulas audio | Player STR-001 | Subtítulos ON | WebVTT sincronizado, contraste AA, posicionamiento no tapa controles | P1 | E2E |

## 4.11. GH-F12: Localización ES/EN

| TC-ID | Título | Precondición | Pasos | Resultado esperado | Prioridad | Automatizado |
|-------|--------|--------------|-------|-------------------|-----------|--------------|
| TC-11.01 | UI completa en EN | Locale=en-US | Onboarding → Home → Chat → Settings | 0 claves sin traducir, fechas MM/DD/YYYY, 12h, unidades imperial opcional | P1 | E2E (snapshot) |
| TC-11.02 | Audio cápsulas nativo EN | Locale=en-US | Player STR-001 | Voz humana nativa (no TTS), subtítulos EN sincronizados | P1 | Manual |
| TC-11.03 | Recursos crisis EN/US | Locale=en-US, Crisis | Nivel 1 | "988 (Suicide & Crisis Lifeline), 911" | P0 | Clinical Regression |
| TC-11.04 | Formato números/fechas | Locale cambiar | Ver historial | Separadores correctos (1,000 vs 1.000), fecha localizada | P1 | Unit |

## 4.12. GH-F13: Performance

| TC-ID | Título | Herramienta | Umbral | Prioridad | Automatizado |
|-------|--------|-------------|--------|-----------|--------------|
| TC-12.01 | Cold startup | Tauri + performance.mark | < 2000 ms | P0 | Nightly |
| TC-12.02 | Warm startup | Same | < 800 ms | P0 | Nightly |
| TC-12.03 | Memoria RSS baseline | `process.memoryUsage()` | < 200 MB | P0 | Nightly |
| TC-12.04 | Bundle size | `tauri build --analyze` | < 150 MB | P0 | Cada PR |
| TC-12.05 | CUJ-001 duration | Playwright trace | < 60 s | P1 | Cada PR |
| TC-12.06 | NLU inference latency | ONNX benchmark | < 100 ms p95 | P1 | Nightly |

## 4.13. GH-F14: Seguridad (Ver SECURITY-TESTING.md)

| TC-ID | Control | Prioridad | Automatizado |
|-------|---------|-----------|--------------|
| TC-13.01 | Cifrado en reposo (pgcrypto) | P0 | Integration |
| TC-13.02 | Cifrado en tránsito (TLS local) | P0 | Integration |
| TC-13.03 | Control de acceso (RLS / capabilities) | P0 | Integration |
| TC-13.04 | Consentimiento granular | P0 | Integration |
| TC-13.05 | Retención y eliminación | P0 | Integration |
| TC-13.06 | No PII en logs/telemetría | P0 | Unit + Integration |
| TC-13.07 | SAST (CodeQL) | P0 | CI |
| TC-13.08 | Dependency scanning | P0 | CI |
| TC-13.09 | Secrets detection | P0 | CI |

# 5. Recursos necesarios

| Recurso | Detalle | Disponibilidad |
|---------|---------|----------------|
| **Entornos CI** | GitHub Actions (ubuntu-latest, macos-latest, windows-latest) | Siempre |
| **Dispositivos físicos** | 1 Win10, 1 Win11, 1 macOS 14, 1 Ubuntu 22.04 | Equipo QA |
| **Screen readers** | NVDA (Win), VoiceOver (Mac), Orca (Linux) | Equipo QA + UX |
| **Herramientas a11y** | axe-core, Colour Contrast Analyser, WAVE | CI + Local |
| **Datos sintéticos** | Generadores en `tests/fixtures/generators/` | Repo |
| **Golden prompts clínicos** | `tests/clinical/golden/` (versionados) | Repo |
| **Staging binary** | Tauri build firmado (internal distribution) | Cada release candidate |
| **Clinical Review Board** | Psicólogo/a + Clinical Lead + UX Writer | Async (GitHub issues) |

# 6. Criterios de aceptación por fase

## 6.1. Sprint 1-2 (Foundation)
- [ ] Unit/Integration Core ≥ 80% coverage.
- [ ] CI pipeline verde (lint, typecheck, unit, integration).
- [ ] Contract tests pasando (Core↔UI, NLU↔DM, Knowledge↔RAG).
- [ ] 0 vulnerabilidades critical/high en SAST.

## 6.2. Sprint 3-4 (Features)
- [ ] Unit/Integration Skills ≥ 80% coverage.
- [ ] CUJ-001, CUJ-002, CUJ-003 passing en 3 browsers + Tauri.
- [ ] Clinical regression suite passing (crisis, diagnóstico, psicoeducación, screeners, locales).
- [ ] Golden prompts actualizados para nuevos intents/cápsulas.

## 6.3. Sprint 5 (Hardening)
- [ ] Security testing completo (SAST, DAST, deps, secrets, PII, encryption).
- [ ] Accessibility: 0 violations axe en todas las pantallas + manual review CUJ-007 passing.
- [ ] Performance: todos umbrales cumplidos en nightly.
- [ ] Localización: 0 claves faltantes EN, audio nativo verificado EN/ES.

## 6.4. Sprint 6 (Release)
- [ ] Full suite pasando (unit, integration, e2e all CUJs, clinical, a11y, security, perf).
- [ ] Staging manual testing: 0 bugs P0/P1 abiertos.
- [ ] Release candidate firmado, notarizado (macOS), firmado (Windows).
- [ ] Post-release monitoring: health checks verdes 48h.

# 7. Entregables

| Entregable | Formato | Cuándo | Audiencia |
|------------|---------|--------|-----------|
| **Test Summary Report** | Markdown (CI artifact) | Cada PR + Release | Team |
| **Coverage Report** | HTML (v8) + JSON | Cada PR | Team |
| **Clinical Regression Report** | JSON + Markdown | Cada PR + Release | Clinical Lead |
| **Accessibility Audit Report** | HTML (axe) + Checklist manual | Cada Release | UX + Team |
| **Security Scan Report** | SARIF (CodeQL) + Markdown | Cada PR | Security |
| **Performance Benchmark Report** | JSON + Grafana dashboard | Nightly + Release | Team |
| **Release Test Sign-off** | Documento firmado (Markdown) | Pre-release | Tech Lead + Clinical Lead + PM |

# 8. Gestión de riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Flaky tests E2E retrasan merges | Alta | Medio | Cuarentena automática, SLA fix 5 días, subset crítico en PR |
| Cambios en NLU rompen golden prompts | Media | Alto | Clinical regression gate obligatorio, versionado conversation-pack |
| Audio cápsulas no listo a tiempo | Media | Medio | Texto como fallback MVP, audio post-MVP sprint dedicado |
| Recursos crisis locales incompletos | Baja | Crítico | Lista DEFAULT robusta, validación clinical review por locale |
| Performance degrade en Tauri | Media | Alto | Nightly benchmarks, budgets en CI, profiling automático |
| Accesibilidad regressions | Media | Alto | axe en cada PR, Storybook a11y addon, manual por release |

# 9. Definiciones

- **P0**: Bloquea release (crítico: seguridad, crisis, data loss, startup).
- **P1**: Degrada experiencia significativa (funcionalidad core, a11y, perf).
- **P2**: Mejora / pulido (UI copy, edge cases menores, nice-to-have).
- **CUJ**: Critical User Journey (ver §3).
- **Golden Prompt**: Par input→output esperado validado clínicamente.
- **Conversation Pack**: Paquete versionado (semver) con templates, cápsulas, resources.

# ANEXO A. Referencias

1. PRD v0.2 — Sección 13 (Validación), Sección 16 (Roadmap), Anexo requerimientos.
2. Paper Fundacional v0.2 — Sección 17 (Fase 6. Validación).
3. TEST-STRATEGY.md — Estrategia global, pirámide, herramientas.
4. SECURITY-TESTING.md — Controles seguridad detallados.
5. CONVERSATION-DESIGN.md — Intents, golden prompts, crisis.
6. BURNOUT-PREVENTION.md — Screeners, plan 14 días.
7. CLINICAL-SAFETY.md — Guardrails, niveles.
8. DESIGN-SYSTEM.md — Componentes, tokens, a11y.
9. UX-UI-SPECIFICATION.md — Pantallas, flujos, CUJs.
10. SKILLS.md — Handlers, content packs.
11. AGENTS.md — Arquitectura, event bus.
12. DEVELOPMENT-GUIDELINES.md — Stack, convenciones.

---

**Fin del Test Plan v0.2 — Borrador para revisión.**