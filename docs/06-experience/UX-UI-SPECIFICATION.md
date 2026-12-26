---
title: UX UI SPECIFICATION
owner: ux-team
sources:
  - apps/desktop/src/BurnoutPrevention.tsx
  - apps/desktop/src/BurnoutNavItem.tsx
  - apps/desktop/src/BurnoutIndicator.tsx
  - apps/desktop/src/BurnoutRiskGauge.tsx
  - apps/desktop/src/BurnoutAction.tsx
  - apps/desktop/src/icons.tsx
verified: 2df65ed
status: current
---
---
title: UX/UI Specification
owner: 06 Experience-team
sources:
  - apps/desktop/src/BurnoutPrevention.tsx
  - apps/desktop/src/BurnoutNavItem.tsx
  - apps/desktop/src/BurnoutIndicator.tsx
  - apps/desktop/src/BurnoutRiskGauge.tsx
  - apps/desktop/src/BurnoutAction.tsx
  - apps/desktop/src/icons.tsx
verified: 2df65ed
status: current
---

# GENTLE HEALTH CARE

## UX/UI Specification (Especificación UX/UI)

**Versión:** 0.3  
**Estado:** Actualizado con componentes de Burnout Prevention  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define la especificación completa de experiencia de usuario e interfaz de Gentle Health Care: arquitectura de información, flujos, patrones de interacción, estados, accesibilidad y criterios de aceptación por pantalla.

# 2. Principios de interacción

| Principio | Descripción | Criterio observable |
|-----------|-------------|---------------------|
| **Brevedad** | Interacciones ≤ 3 min por defecto | Tiempo medio sesión < 5 min |
| **Claridad** | Lenguaje llano, ≤ 8º grado lectura | Flesch-Kincaid ≤ 60 |
| **No presión** | Sin cuentas regresivas, sin streaks obligatorios | 0 dark patterns |
| **Controles visibles** | Acciones primarias siempre accesibles | 0 menús ocultos para acciones clave |
| **Consentimiento explícito** | Opt-in para datos sensibles / notificaciones | Checkbox sin pre-marcar |
| **Omisión permitida** | "Ahora no" / "Saltar" en cada paso | 0 campos obligatorios salvo onboarding |
| **Privacidad visible** | Icono candado + tooltip en cada dato sensible | 100% pantallas con dato sensible |
| **Notificaciones configurables** | Granularidad por tipo y horario | 4+ categorías independientes |

# 3. Arquitectura de información (Mapa del sitio)

```mermaid
graph TD
    A[Onboarding] --> B[Home / Dashboard]
    B --> C[Check-in emocional]
    B --> D[Conversación]
    B --> E[Bienestar laboral]
    B --> F[Pausas activas]
    B --> G[Reflexión personal]
    B --> H[Historial y tendencias]
    B --> I[Preferencias y privacidad]
    C --> C1[Diario: energía + emoción + foco]
    C --> C2[Semanal: WHO-5 + carga]
    D --> D1[Libre / guiada]
    D --> D2[Modo crisis: CRI-001/002]
    E --> E1[Límites / desconexión]
    E --> E2[Carga cognitiva]
    E --> E3[Asertividad]
    F --> F1[Programadas]
    F --> F2[Biblioteca micro-ejercicios]
    F --> F3[Ergonomía / vista]
    G --> G1[Diario guiado]
    G --> G2[Valores / brújula]
    H --> H1[Gráficos energía/sueño/estrés]
    H --> H2[Exportar PDF anónimo]
    I --> I1[Perfil / cuenta]
    I --> I2[Notificaciones]
    I --> I3[Datos / backup / borrado]
    I --> I4[Accesibilidad]
    I --> I5[Ayuda / seguridad]
```

# 4. Pantallas clave (MVP)

## 4.1. Onboarding (5 pasos, < 8 min)

| Paso | Contenido | Acción principal | Opcional |
|------|-----------|------------------|----------|
| 1 | Bienvenida + lema | Continuar | — |
| 2 | Privacidad local-first (explicación 3 viñetas) | Acepto / Leer más | Leer más |
| 3 | Perfil básico: nombre, rol tech, zona horaria | Guardar | Saltar |
| 4 | Check-in inicial (energía 1-10, emoción, foco) | Iniciar | Saltar |
| 5 | Configuración notificaciones (pausas, check-in, noche) | Guardar | Luego |

## 4.2. Home / Dashboard

- **Hero**: Saludo contextual (hora + nombre) + estado energía (burbuja color).
- **Acciones primarias** (tarjetas grandes): Check-in, Conversación, Pausa ahora, Bienestar.
- **Row secundaria**: Tendencia 7 días (sparkline energía), Próxima pausa, Recordatorio activo.
- **FAB**: "Nueva conversación" (acceso rápido).

## 4.3. Check-in emocional

### Diario (modal, < 60 seg)

| Campo | Tipo | Rango | Obligatorio |
|-------|------|-------|-------------|
| Energía | Slider | 1–10 | Sí |
| Emoción principal | Picker 8 básicas + "Otra" | — | Sí |
| Foco actual | Slider | 1–10 | No |
| Nota libre | Texto ≤ 280 char | — | No |

### Semanal (domingo, modal < 3 min)

- WHO-5 (5 ítems 0–5).
- Carga percibida (1–10).
- Horas sueño media.
- Satisfacción trabajo (1–10).
- Botón "Ver tendencias" → Historial.

## 4.4. Conversación

- **Entrada**: "¿Sobre qué te gustaría conversar?" + chips: Estrés, Pausa, Valores, Sueño, Libre.
- **Burbuja asistente**: Texto + acción sugerida (cápsula, pregunta, silencio).
- **Composer**: Texto + micrófono (STT local) + adjuntar nota.
- **Acciones persistentes**: "Ejercicio ahora", "Pausa", "Ayuda humana", "Salir".
- **Modo crisis**: Detecta keywords → muestra CRI-001/002 + teléfonos locales.

## 4.5. Pausas activas

- **Programador**: Frecuencia (90/120/180 min), ventana horaria, días.
- **Biblioteca** (grid 2 col): Tarjeta = icono + título + duración + badge área.
- **Player**: Pantalla completa, audio opcional, contador circular, "Finalizar" → feedback 1 tap (Útil/No).

## 4.6. Bienestar laboral

- **Módulos**: Límites digitales, Carga cognitiva, Asertividad, Derecho a desconexión.
- Cada módulo: artículo 3 min + 1 micro-acción + "Guardar en reflexiones".

## 4.7. Reflexión personal

- **Diario guiado**: Pregunta del día + campo libre + tag automático.
- **Brújula de valores**: 3 dominios (Trabajo, Salud, Relaciones) → micro-paso hoy.

## 4.8. Historial y tendencias

- Gráficas: Energía (línea), Emociones (stacked bar), Sueño (bar), Pausas completadas (heatmap calendario).
- Filtros: 7d / 30d / 90d / Personalizado.
- Exportar: PDF anónimo (sin nombre, solo datos agregados).

## 4.9. Preferencias y privacidad

| Sección | Contenido |
|---------|-----------|
| Perfil | Nombre, avatar, zona horaria, rol, idioma |
| Notificaciones | 6 toggles independientes + horarios quiet hours |
| Accesibilidad | Tamaño texto, contraste alto, reducir movimiento, voz, subtítulos |
| Datos | Ver uso almacenamiento, Backup cifrado (opcional), Borrar todo (irreversible) |
| Seguridad | Plan de seguridad personal, Recursos locales, Modo crisis |
| Ayuda | FAQ, Contacto, Versión, Licencias |

## 4.10. Monitor de Estrés / Burnout Prevention (Desktop)

> Inferred: Implemented in `apps/desktop/src/BurnoutPrevention.tsx` and related components.

## 4.10. Monitor de Estrés / Burnout Prevention (Desktop)

> Inferred: Implemented in `apps/desktop/src/BurnoutPrevention.tsx` and related components.

- **Ruta**: `/burnout` (accesible desde sidebar)
- **Layout**: Sidebar fija (280px) + área principal con topbar
- **Topbar**: Título "Monitor de Estrés", botón tema (`ThemeIcon`), botón notificaciones (`BellIcon`), avatar usuario
- **Sección principal** (`BurnoutRiskGauge`): Gauge SVG circular 240×240px con nivel de riesgo (0-100%)
  - Código de color: Verde `--accent-green` (<30%), Ámbar `--accent-amber` (30-69%), Rosa `--accent-rose` (≥70%)
  - Etiqueta de riesgo: "Riesgo Bajo", "Riesgo Moderado", "Riesgo Alto"
  - Animación: `stroke-dashoffset` con `useRef` + `useEffect`, transición 300ms
  - Accesibilidad: `role="img"` + `aria-label`, texto dentro del SVG (porcentaje + etiqueta)
- **Indicadores** (grid 3 columnas, responsive `minmax(280px, 1fr)`):
  - Estrés sostenido (ámbar `--accent-amber`): 68% — estrés mantenido en el tiempo
  - Recuperación (verde `--accent-green`): 72% — capacidad de recuperación entre jornadas
  - Carga laboral (rosa `--accent-rose`): 78% — intensidad y volumen de trabajo actual
  - Cada tarjeta (`BurnoutIndicator`): icono SVG en badge 40px, nombre, valor %, barra progreso 6px, descripción
- **Acciones** (grid 2+ columnas, responsive `minmax(260px, 1fr)`):
  - Programar pausas (primaria, `--accent-calm-light`): ⏸️ Micro-pausas cada 90 min
  - Respiración guiada (primaria, `--accent-calm-light`): 🧘 Ejercicios 3 min
  - Hablar con Gentle (secundaria, `--bg-primary`): 💬 Chat con asistente
  - Ver informe detallado (secundaria, `--bg-primary`): 📊 Tendencias y recomendaciones
  - Cada botón (`BurnoutAction`): icono emoji 40px, nombre, descripción, hover transition 0.2s
- **Sidebar**: 7 items navegación usando `NavItem` de `icons.tsx` (compartido)
  - Inicio (`HomeIcon`), Seguimiento (`ChartIcon`), Pausas activo (`ClockIcon`), Acompañamiento (`MessageIcon`), Burnout (`ShieldIcon`), Voz (`MicIcon`), Configuración (`SettingsIcon`)
  - `minHeight: 44px`, `active` variant con `--accent-calm` + `--accent-calm-light`
- **Accesibilidad**: ARIA labels en navegación, `aria-hidden="true"` en iconos decorativos, gauge `role="img"`, contraste semántico 4.5:1
- **Responsive**: Desktop (>1024px) sidebar fija; Tablet (640-1024px) side drawer; Mobile (<640px) bottom nav (4 items)
- **Patrones**: Estilos inline con design tokens (`var(--space-*)`, `var(--radius-*)`, `var(--accent-*)`), componentes ≤400 líneas

# 5. Estados y manejo de errores

| Estado | Pantallas afectadas | Comportamiento |
|--------|---------------------|----------------|
| Vacío (primer uso) | Historial, Reflexiones | Ilustración + CTA "Tu primer check-in" |
| Cargando | Conversación (streaming), Player pausa | Skeleton + "Pensando…" / Buffer |
| Sin conexión | Todas (offline-first) | Banner "Modo offline" + cola sincronización |
| Error red | Sync, Backup | Toast "Reintentando…" + botón "Reintentar ahora" |
| Permiso denegado | Notificaciones, Micrófono | Inline explanation + link Settings OS |
| Modo crisis activo | Conversación, Home | Banner rojo persistente + botón "Llamar ahora" |

# 6. Accesibilidad (WCAG 2.2 AA)

- **Contraste**: 4.5:1 texto, 3:1 UI components.
- **Texto**: Base 16px, escalable 200% sin pérdida función.
- **Teclado**: Focus visible, orden lógico, skip links.
- **Lectores de pantalla**: ARIA labels, live regions para streaming, headings jerárquicos.
- **Movimiento**: `prefers-reduced-motion` desactiva animaciones > 200ms.
- **Voz**: Subtítulos en cápsulas audio, transcripción conversación.
- **Daltonismo**: Paleta segura (no rojo/verde para estado), iconos + texto.

# 7. Responsive breakpoints

| Breakpoint | Ancho | Ajustes clave |
|------------|-------|---------------|
| Mobile | < 640px | Stack vertical, FAB bottom, bottom nav 4 items |
| Tablet | 640–1024px | 2-col grid biblioteca, side drawer nav |
| Desktop | > 1024px | 3-col dashboard, sidebar fija, hover states |

# 8. Design tokens (referencia DESIGN-SYSTEM.md)

- Colores: Semánticos (primary, surface, error, success, warning, neutral).
- Espaciado: 4px base scale (4, 8, 12, 16, 24, 32, 48).
- Tipografía: Inter / system-ui, scale 1.25 (caption 12 → display 48).
- Radio: 8px (card), 16px (modal), 9999px (chip/FAB).
- Sombra: 3 niveles (elevation 1/2/3).
- Movimiento: 150ms ease-out estándar, 300ms modal.

# 9. Criterios de aceptación (Definition of Done por pantalla)

- [ ] Cumple principios §2.
- [ ] Accesibilidad AA verificada (axe + manual).
- [ ] Responsive en 3 breakpoints.
- [ ] Offline-first: funcional sin red tras primera carga.
- [ ] Tests E2E (Playwright) cubren happy path + 2 edge cases.
- [ ] Documentado en Storybook (componente + variantes + estados).
- [ ] Revisión seguridad (CLINICAL-SAFETY.md) si maneja dato sensible.

# 10. Alcance en el MVP

Prioridad alta (Must): Onboarding, Home, Check-in diario, Conversación básica, Pausas (programador + 10 cápsulas), Preferencias/Privacidad, Modo crisis.

Prioridad media (Should): Check-in semanal, Bienestar laboral (4 módulos), Reflexión diaria, Historial básico (7d/30d).

Prioridad baja (Could): Exportar PDF, Brújula valores, Biblioteca completa 40 cápsulas, Temas visuales.

# ANEXO A. Referencias

1. PRD v0.2 — Sección 11 (Experiencia de usuario), RNF-006.
2. Paper Fundacional v0.2 — Sección 7 (Experiencia del usuario), Sección 12 (Voz y accesibilidad).
3. WCAG 2.2 Guidelines.
4. ISO 9241-210:2019 (Human-centred design).
5. Material Design 3 / Apple HIG (patrones de referencia).

---

**Fin del UX/UI Specification v0.2 — Borrador para revisión.**