---
title: DESIGN SYSTEM
owner: ux-team
sources:
  - apps/desktop/src/icons.tsx
  - apps/desktop/src/BurnoutPrevention.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Design System (Sistema de diseño)

**Versión:** 0.2  
**Estado:** Borrador de sistema de diseño para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define el sistema de diseño unificado de Gentle Health Care: tokens, componentes, patrones, accesibilidad, theming y gobernanza. Sirve como fuente única de verdad para diseño e implementación.

# 2. Principios rectores

| Principio | Implicación en el sistema |
|-----------|---------------------------|
| **Privacidad y discreción** | Sin branding invasivo; colores neutros; modo "discreto" oculta contenido sensible |
| **Accesibilidad primero** | Tokens cumplen AA por defecto; componentes probados con lectores de pantalla |
| **Simplicidad** | < 40 componentes base; variantes por props, no duplicación |
| **Respeto por la autonomía** | Usuario controla densidad, animaciones, voz, notificaciones |
| **Local-first** | Assets en bundle; fuentes variables self-hosted; cero dependencias CDN runtime |
| **Calma tecnológica** | Micro-interacciones suaves; sin gamificación; feedback háptico sutil |

# 3. Tokens de diseño (Design Tokens)

## 3.1. Color (Semántico, modo claro/oscuro)

```json
{
  "color": {
    "primary": { "light": "#2D6A4F", "dark": "#95D5B2" },
    "primaryContainer": { "light": "#D8F3DC", "dark": "#1B4332" },
    "secondary": { "light": "#40916C", "dark": "#74C69D" },
    "surface": { "light": "#FAFAFA", "dark": "#1C1C1E" },
    "surfaceVariant": { "light": "#F0F0F0", "dark": "#2C2C2E" },
    "background": { "light": "#FFFFFF", "dark": "#121212" },
    "error": { "light": "#B3261E", "dark": "#F2B8B5" },
    "errorContainer": { "light": "#F9DEDC", "dark": "#410E0B" },
    "success": { "light": "#2E7D32", "dark": "#81C784" },
    "warning": { "light": "#E65100", "dark": "#FFB74D" },
    "onPrimary": { "light": "#FFFFFF", "dark": "#000000" },
    "onSurface": { "light": "#1C1C1E", "dark": "#FAFAFA" },
    "onSurfaceVariant": { "light": "#444444", "dark": "#B0B0B0" },
    "outline": { "light": "#767676", "dark": "#8E8E93" },
    "outlineVariant": { "light": "#CAC4D0", "dark": "#4A4A4F" },
    "inverseSurface": { "light": "#1C1C1E", "dark": "#FAFAFA" },
    "inverseOnSurface": { "light": "#FAFAFA", "dark": "#1C1C1E" },
    "inversePrimary": { "light": "#95D5B2", "dark": "#2D6A4F" },
    "shadow": { "light": "#000000", "dark": "#000000" },
    "scrim": { "light": "#000000", "dark": "#000000" }
  }
}
```

### 3.1.1. Uso semántico obligatorio

- **Nunca** usar valores hex directos en componentes.
- **Siempre** referenciar token semántico (`color.primary`, `color.onSurface`).
- **Modo discreto**: `color.primary` → `color.onSurfaceVariant` (baja saturación).

## 3.2. Tipografía

| Token | Familia | Peso | Tamaño | Line-height | Uso |
|-------|---------|------|--------|-------------|-----|
| `type.displayLarge` | Inter Variable | 600 | 48px | 1.125 | Hero onboarding |
| `type.displayMedium` | Inter Variable | 600 | 36px | 1.22 | Título pantalla |
| `type.displaySmall` | Inter Variable | 600 | 28px | 1.25 | Sección principal |
| `type.headlineLarge` | Inter Variable | 600 | 24px | 1.25 | Card título |
| `type.headlineMedium` | Inter Variable | 500 | 20px | 1.3 | Subsección |
| `type.headlineSmall` | Inter Variable | 500 | 18px | 1.33 | Item lista |
| `type.titleLarge` | Inter Variable | 600 | 16px | 1.4 | Button large |
| `type.titleMedium` | Inter Variable | 500 | 14px | 1.43 | Chip / Tab |
| `type.titleSmall` | Inter Variable | 500 | 12px | 1.5 | Label form |
| `type.bodyLarge` | Inter Variable | 400 | 16px | 1.5 | Texto principal |
| `type.bodyMedium` | Inter Variable | 400 | 14px | 1.43 | Texto secundario |
| `type.bodySmall` | Inter Variable | 400 | 12px | 1.5 | Caption / ayuda |
| `type.labelLarge` | Inter Variable | 600 | 14px | 1.43 | Button medium |
| `type.labelMedium` | Inter Variable | 500 | 12px | 1.5 | Button small |
| `type.labelSmall` | Inter Variable | 500 | 11px | 1.5 | Overline |

**Escalado accesibilidad**: Usuario puede multiplicar base ×1.0 / ×1.25 / ×1.5 / ×2.0 (token `type.scale`).

## 3.3. Espaciado (Spacing scale 4px base)

| Token | Valor | Uso |
|-------|-------|-----|
| `space.0` | 0px | Reset |
| `space.1` | 4px | Gap icono-texto |
| `space.2` | 8px | Padding chip, gap interno card |
| `space.3` | 12px | Padding button medium |
| `space.4` | 16px | Padding screen, gap grid 1col |
| `space.5` | 20px | Padding card confortable |
| `space.6` | 24px | Gap secciones, padding modal |
| `space.8` | 32px | Gap layout 2col, padding sheet |
| `space.10` | 40px | Hero vertical rhythm |
| `space.12` | 48px | Section major break |

## 3.4. Radio (Border radius)

| Token | Valor | Uso |
|-------|-------|-----|
| `radius.none` | 0px | Imagen full-bleed |
| `radius.sm` | 4px | Chip, badge, input |
| `radius.md` | 8px | Button, card, tile |
| `radius.lg` | 16px | Modal, sheet, FAB |
| `radius.xl` | 28px | Player pantalla completa |
| `radius.full` | 9999px | Avatar, FAB, progress circular |

## 3.5. Sombra / Elevación (3 niveles)

| Token | Box-shadow (light) | Box-shadow (dark) | Uso |
|-------|-------------------|-------------------|-----|
| `elevation.1` | `0 1px 2px rgba(0,0,0,0.05)` | `0 1px 2px rgba(0,0,0,0.3)` | Card reposo, chip |
| `elevation.2` | `0 4px 8px rgba(0,0,0,0.08)` | `0 4px 8px rgba(0,0,0,0.4)` | Card hover, dropdown |
| `elevation.3` | `0 12px 24px rgba(0,0,0,0.12)` | `0 12px 24px rgba(0,0,0,0.5)` | Modal, sheet, FAB pressed |

## 3.6. Movimiento (Motion)

| Token | Duración | Easing | Uso |
|-------|----------|--------|-----|
| `motion.instant` | 0ms | linear | Cambio tema, toggle |
| `motion.fast` | 150ms | `cubic-bezier(0.2, 0, 0, 1)` | Hover, focus, tap |
| `motion.standard` | 250ms | `cubic-bezier(0.2, 0, 0, 1)` | Modal enter/exit, navigation |
| `motion.medium` | 350ms | `cubic-bezier(0.2, 0, 0, 1)` | Sheet, drawer, expand |
| `motion.slow` | 500ms | `cubic-bezier(0.2, 0, 0, 1)` | Onboarding transitions |

**Reducir movimiento**: Si `prefers-reduced-motion: reduce` → todas las duraciones = 0ms salvo `motion.standard` = 100ms.

## 3.7. Z-index (Layering)

| Token | Valor | Capa |
|-------|-------|------|
| `z.base` | 0 | Contenido |
| `z.raised` | 100 | Card hover, dropdown |
| `z.sticky` | 200 | Header, FAB |
| `z.overlay` | 300 | Modal backdrop |
| `z.modal` | 400 | Modal, sheet, dialog |
| `z.toast` | 500 | Snackbar, toast |
| `z.tooltip` | 600 | Tooltip, popover |
| `z.crisis` | 1000 | Banner crisis (siempre arriba) |

# 4. Componentes base (Catálogo MVP)

| Componente | Variante | Props clave | Estados |
|------------|----------|-------------|---------|
| **Button** | primary, secondary, tonal, outlined, text, icon, FAB | `size: sm|md|lg`, `disabled`, `loading`, `fullWidth` | default, hover, focus, pressed, disabled, loading |
| **Card** | elevated, filled, outlined | `padding: none|sm|md`, `interactive`, `onPress` | default, hover, focus, pressed, disabled |
| **Chip** | filter, input, suggestion, action | `selected`, `onSelect`, `onDismiss`, `icon`, `color` | default, hover, focus, selected, disabled |
| **TextField** | outlined, filled | `label`, `placeholder`, `error`, `helperText`, `multiline`, `maxLength`, `type` | default, focus, error, disabled, filled |
| **Slider** | continuous, discrete | `min`, `max`, `step`, `value`, `onChange`, `label`, `valueLabel` | default, focus, disabled, dragging |
| **Switch** | — | `checked`, `onChange`, `label`, `description` | default, focus, disabled |
| **Checkbox** | — | `checked`, `indeterminate`, `onChange`, `label` | default, focus, disabled |
| **RadioGroup** / **Radio** | — | `value`, `onChange`, `options[]`, `direction` | default, focus, disabled |
| **Tabs** | primary, secondary | `value`, `onChange`, `tabs[]`, `indicatorColor` | default, focus, disabled |
| **BottomNavigation** | — | `value`, `onChange`, `items[]` (4 max) | default, focus |
| **Modal** | default, fullscreen, bottomSheet | `open`, `onClose`, `title`, `children`, `closeOnOverlayClick` | entering, open, exiting, closed |
| **Drawer** | modal, permanent | `open`, `onClose`, `position`, `children` | entering, open, exiting |
| **Tooltip** | — | `content`, `position`, `delay`, `arrow` | hidden, showing, visible, hiding |
| **Snackbar** | simple, action, persistent | `message`, `action`, `onAction`, `duration`, `severity` | entering, open, exiting |
| **Progress** | linear, circular | `value`, `indeterminate`, `color`, `size` | idle, determinate, indeterminate |
| **Avatar** | image, initials, icon | `src`, `alt`, `size: xs|sm|md|lg|xl`, `shape` | default, loading, error |
| **IconButton** | — | `icon`, `size: sm|md|lg`, `color`, `onPress` | default, hover, focus, pressed, disabled |
| **Divider** | horizontal, vertical | `orientation`, `variant: full|inset|middle`, `color` | — |
| **List** / **ListItem** | — | `items[]`, `onItemPress`, `dense`, `separator` | default, focus, disabled |
| **Accordion** | single, multiple | `items[]`, `allowMultiple`, `expandIcon` | default, expanded, focus |
| **ChipGroup** (Choice) | — | `value`, `onChange`, `chips[]`, `mandatory` | default, focus, error |
| **SegmentedControl** | — | `value`, `onChange`, `segments[]` | default, focus, disabled |

# 5. Componentes compuestos (Feature-level)

| Componente | Descripción | Sub-componentes |
|------------|-------------|-----------------|
| **CheckInCard** | Tarjeta check-in diario/semanal | Slider, ChipGroup (emociones), TextField, Button |
| **ConversationBubble** | Burbuja usuario/asistente | Avatar, Text, ActionChips, Timestamp |
| **CapsulePlayer** | Reproductor cápsula audio/texto | Progress circular, Play/Pause, Speed, Caption, Feedback |
| **PauseScheduler** | Configurador pausas | TimePicker, DaySelector, FrequencySelector, Toggle |
| **MoodTrendChart** | Gráfico tendencias energía/emoción | LineChart, StackedBar, Heatmap, Selector rango |
| **CrisisBanner** | Banner modo crisis persistente | Alert, PhoneButtons (local), Dismiss (requiere confirm) |
| **OnboardingStepper** | Stepper 5 pasos | StepIndicator, ButtonGroup, ProgressLinear |
| **PrivacyCard** | Explicación privacidad local-first | Icon, Title, Body, Link "Leer más", Checkbox consent |

# 6. Iconografía

- **Set**: Material Symbols Rounded (variable font, self-hosted).
- **Tamaños**: 16, 20, 24, 28, 32, 48 (tokens `icon.size.*`).
- **Peso**: 400 (default), 500 (emphasis), 600 (filled).
- **Grado**: 0 (default), -25 (compacto), +25 (expressive).
- **Accesibilidad**: `aria-hidden="true"` + label visible o `aria-label`.

# 7. Ilustraciones y empty states

- **Estilo**: Line art, 2 trazos, color `primary` + `onSurfaceVariant`.
- **Tamaños**: Spot (64px), Empty (160px), Hero (280px).
- **Temas**: Onboarding, Empty historial, Sin pausas, Offline, Crisis.
- **Licencia**: CC0 / propia / commissionada (ver RAG-KNOWLEDGE-POLICY.md).

# 8. Accesibilidad (WCAG 2.2 AA + mejores prácticas)

## 8.1. Contraste

- Texto normal (≥ 16px): 4.5:1.
- Texto grande (≥ 24px o ≥ 19px bold): 3:1.
- UI components (bordes, iconos): 3:1.
- **Verificación**: `axe-core` en CI + revisión manual con Colour Contrast Analyser.

## 8.2. Teclado y foco

- Orden DOM = orden visual.
- `focus-visible` ring: `2px solid color.primary` + `2px solid color.background` (double ring).
- Skip link: "Saltar al contenido principal" (primer tab).
- Trampas de foco en Modal/Drawer.

## 8.3. Lectores de pantalla

- Headings jerárquicos (h1 → h2 → h3).
- `aria-live="polite"` para streaming conversación.
- `aria-live="assertive"` para alertas crisis / errores.
- Estados: `aria-pressed`, `aria-selected`, `aria-expanded`, `aria-disabled`.
- Formularios: `aria-describedby` para error/helper, `aria-required`.

## 8.4. Movimiento y animación

- `prefers-reduced-motion` respetado en todos los componentes.
- No autoplay de audio/video.
- Parpadeo ≤ 3 Hz.

## 8.5. Voz y audio

- Subtítulos (WebVTT) en todas las cápsulas con audio.
- Transcripción completa disponible en "Ver transcripción".
- Control velocidad: 0.75x, 1x, 1.25x, 1.5x.

## 8.6. Daltonismo

- Paleta testada con simuladores (Protanopia, Deuteranopia, Tritanopia).
- Estado nunca solo por color: ícono + texto + forma.
- Gráficas: patrones + color + tooltip.

# 9. Theming

## 9.1. Modos

| Modo | Descripción | Activación |
|------|-------------|------------|
| **Light** | Por defecto día | Sistema / Manual |
| **Dark** | Por defecto noche | Sistema / Manual |
| **Discreet** | Baja saturación, sin acentos brillantes | Manual (privacidad) |
| **High Contrast** | Contraste mejorado (AAA) | Sistema (forced-colors) |

## 9.2. Density

| Densidad | Espaciado base | Tamaño objetivo toque |
|----------|----------------|----------------------|
| Compact | ×0.875 | 40×40px |
| Standard | ×1.0 | 48×48px |
| Comfortable | ×1.125 | 56×56px |

## 9.3. Implementación (CSS-in-JS / CSS Variables)

```css
:root {
  --color-primary: #2D6A4F;
  --color-on-primary: #FFFFFF;
  --space-4: 16px;
  --radius-md: 8px;
  --motion-standard: 250ms cubic-bezier(0.2, 0, 0, 1);
  --type-scale: 1;
}
@media (prefers-color-scheme: dark) {
  :root { --color-primary: #95D5B2; --color-on-primary: #000000; }
}
[data-theme="discreet"] {
  --color-primary: var(--color-on-surface-variant);
}
@media (prefers-contrast: more) {
  :root { --color-primary: #1B4332; --color-on-primary: #FFFFFF; }
}
```

# 10. Gobernanza y versionado

## 10.1. Versionado semántico (tokens + componentes)

- **Major**: breaking change en token semántico o API componente (rename, remove, signature change).
- **Minor**: nuevo token, nueva variante componente, nuevo componente.
- **Patch**: ajuste valor token (ej. color más accesible), fix bug componente, doc.

## 10.2. Proceso de cambio

1. **Propuesta** (Issue + Figma/Storybook preview).
2. **Revisión accesibilidad** (AA checklist).
3. **Revisión diseño** (Design lead + 1 dev).
4. **Aprobación** → Merge → Release npm `@gentle-health-care/design-system`.
5. **Migración**: Codemod para breaking changes + guía.

## 10.3. Documentación viva

- **Storybook**: Cada componente con Canvas (variantes), Controls, Docs, Tests (play functions).
- **Tokens**: Exportados como JSON + TypeScript + Figma Variables (plugin).
- **Changelog**: `CHANGELOG.md` por paquete.

# 11. Métricas de calidad del sistema

| Métrica | Objetivo |
|---------|----------|
| Cobertura tokens en componentes | 100% (0 hardcoded values) |
| Accesibilidad (axe) | 0 violations AA |
| Bundle size (tokens + core) | < 50 KB gzipped |
| Tiempo build Storybook | < 3 min |
| Adopción componentes (internal) | ≥ 90% pantallas usan DS |

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 12 (Voz y accesibilidad).
2. PRD v0.2 — RNF-006 (Accesibilidad), Sección 11 (Experiencia de usuario).
3. Material Design 3 Design Tokens Spec.
4. WCAG 2.2 Guidelines.
5. Figma Design Tokens Plugin (spec).
6. Style Dictionary (formato tokens).
7. Radix UI / ARIA APG (patrones componentes accesibles).

---

**Fin del Design System v0.2 — Borrador para revisión.**