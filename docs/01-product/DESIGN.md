# Design Document - Gentle Health Care

> **Versión**: 1.0  
> **Basado en**: PRD v1.0 + Paper Fundacional v0.2  
> **Estado**: Aprobado para implementación  

---

## 1. Design System

### 1.1 Principios de Diseño

| Principio | Descripción | Implementación |
|---|---|---|
| **Calma tecnológica** | Colores suaves, transiciones fluidas, sin animaciones agresivas | Paleta muted, duration 200-300ms, easing ease-out |
| **Discreción** | UI que no compite por atención, aparece cuando se necesita | Bottom sheets, toasts no intrusivos, no badges rojos |
| **Accesibilidad primero** | WCAG 2.2 AA mínimo, modo alto contraste nativo | Contraste 4.5:1, focus visible, landmarks ARIA |
| **Local-first feel** | Sin loaders de red, respuesta instantánea, offline-first | Optimistic UI, SQLite local, zero network dependency |

### 1.2 Paleta de Colores

```css
/* ===== LIGHT MODE ===== */
:root {
  /* Backgrounds */
  --bg-primary: #FAFAFA;       /* Fondo principal */
  --bg-secondary: #F5F5F5;     /* Tarjetas, paneles elevados */
  --bg-tertiary: #EEEEEE;      /* Inputs, bordes sutiles */
  --bg-inverse: #1A1A2E;       /* Sobre fondos oscuros */
  
  /* Text */
  --text-primary: #1A1A2E;     /* Texto principal */
  --text-secondary: #4A4A6A;   /* Texto secundario */
  --text-muted: #8888A0;       /* Placeholders, hints, timestamps */
  --text-inverse: #FAFAFA;     /* Texto sobre fondos oscuros */
  
  /* Brand / Accent */
  --accent-calm: #6B9BD1;      /* Azul calmado - primario */
  --accent-calm-hover: #5A8BCC;
  --accent-calm-light: #E8F0F8;
  
  --accent-warm: #E8A87C;      /* Naranja cálido - secundario */
  --accent-warm-hover: #E09568;
  --accent-warm-light: #FDF3EB;
  
  --accent-green: #7DBE7D;     /* Verde éxito/positivo */
  --accent-green-hover: #6AC96A;
  --accent-green-light: #EBF5EB;
  
  --accent-amber: #E8C47C;     /* Ámbar warning/atención */
  --accent-amber-hover: #E0B468;
  --accent-amber-light: #FEF3E7;
  
  --accent-rose: #E88D8D;      /* Rosa error/crítico */
  --accent-rose-hover: #E07A7A;
  --accent-rose-light: #FDEEEE;
  
  /* Borders & Dividers */
  --border-subtle: #E0E0E8;
  --border-medium: #D0D0DD;
  --border-focus: #6B9BD1;
  
  /* Shadows */
  --shadow-soft: 0 2px 8px rgba(26,26,46,0.06);
  --shadow-medium: 0 4px 16px rgba(26,26,46,0.1);
  --shadow-strong: 0 8px 32px rgba(26,26,46,0.15);
  
  /* Radius */
  --radius-sm: 0.375rem;   /* 6px */
  --radius-md: 0.5rem;     /* 8px */
  --radius-lg: 0.75rem;    /* 12px */
  --radius-xl: 1rem;       /* 16px */
  --radius-full: 9999px;   /* Pills */
}

/* ===== DARK MODE ===== */
@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #16161E;
    --bg-secondary: #1E1E2A;
    --bg-tertiary: #2A2A3A;
    --bg-inverse: #FAFAFA;
    
    --text-primary: #F0F0F5;
    --text-secondary: #B8B8CC;
    --text-muted: #787890;
    --text-inverse: #1A1A2E;
    
    --accent-calm: #7DB8E8;
    --accent-calm-hover: #8DC3ED;
    --accent-calm-light: #1E2D3D;
    
    --accent-warm: #E8B88C;
    --accent-warm-hover: #E8C49C;
    --accent-warm-light: #3D2D1A;
    
    --accent-green: #8DE88D;
    --accent-green-hover: #9AED9A;
    --accent-green-light: #1A3D1A;
    
    --accent-amber: #E8D48C;
    --accent-amber-hover: #E8DB9C;
    --accent-amber-light: #3D381A;
    
    --accent-rose: #E8A8A8;
    --accent-rose-hover: #EDB8B8;
    --accent-rose-light: #3D1A1A;
    
    --border-subtle: #3A3A4A;
    --border-medium: #4A4A5A;
    --border-focus: #7DB8E8;
    
    --shadow-soft: 0 2px 8px rgba(0,0,0,0.3);
    --shadow-medium: 0 4px 16px rgba(0,0,0,0.4);
    --shadow-strong: 0 8px 32px rgba(0,0,0,0.5);
  }
}

/* HIGH CONTRAST MODE */
@media (prefers-contrast: high) {
  :root {
    --accent-calm: #4A90D9;
    --accent-green: #5CB85C;
    --accent-rose: #D9534F;
    --border-subtle: currentColor;
    --text-muted: var(--text-secondary);
  }
}
```

### 1.3 Tipografía

```css
/* Tipografía Sistema */
--font-sans: 'IBM Plex Sans', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'IBM Plex Mono', 'JetBrains Mono', 'Fira Code', monospace;

/* Scale */
--text-xs: 0.75rem;     /* 12px - labels, captions, badges */
--text-sm: 0.875rem;    /* 14px - body small, secondary text */
--text-base: 1rem;      /* 16px - body principal */
--text-lg: 1.125rem;    /* 18px - subheadings */
--text-xl: 1.25rem;     /* 20px - headings small */
--text-2xl: 1.5rem;     /* 24px - headings medium */
--text-3xl: 2rem;        /* 32px - display large */

/* Line Heights */
--leading-tight: 1.3;      /* Headings */
--leading-normal: 1.6;     /* Body */
--leading-relaxed: 1.8;    /* Reading text */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### 1.4 Espaciado & Radius (8px Base Grid)

```css
/* Spacing Scale (8px base) */
--space-1: 0.25rem;  /* 4px  */
--space-2: 0.5rem;   /* 8px  */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px */
--space-5: 1.25rem;  /* 20px */
--space-6: 1.5rem;   /* 24px */
--space-8: 2rem;     /* 32px */
--space-10: 2.5rem;  /* 40px */
--space-12: 3rem;    /* 48px */
--space-16: 4rem;    /* 64px */

/* Radius */
--radius-sm: 0.375rem;   /* 6px  - inputs, badges */
--radius-md: 0.5rem;     /* 8px  - buttons, cards */
--radius-lg: 0.75rem;    /* 12px - modals, sheets */
--radius-xl: 1rem;       /* 16px - sheets grandes */
--radius-full: 9999px;   /* Pills, avatars */
```

### 1.5 Sombras & Elevación

| Nivel | Uso | CSS |
|---|---|---|
| **Level 0** | Fondo plano | Sin sombra |
| **Level 1** | Tarjetas, inputs | `--shadow-soft` |
| **Level 2** | Modals, sheets, dropdowns | `--shadow-medium` |
| **Level 3** | Tooltips, toasts, popovers | `--shadow-strong` |

### 1.6 Transiciones & Motion

```css
/* Durations */
--duration-fast: 150ms;    /* Hover, focus, tap */
--duration-normal: 200ms;  /* Transiciones estándar */
--duration-slow: 300ms;    /* Modals, sheets, page transitions */

/* Easings */
--ease-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);  /* Material standard */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);       /* Page transitions */
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);  /* Playful elements */

/* Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 2. Component Library

### 2.1 Primitive Components

#### Button
```tsx
<Button 
  variant="primary"      // primary | secondary | ghost | danger | success
  size="md"              // sm | md | lg
  loading={false}
  icon={<Icon />}
  fullWidth={false}
  onClick={handler}
>
  Texto
</Button>
```

**Variants Visual**:
| Variant | Light | Dark | Uso |
|---|---|---|---|
| **Primary** | bg `--accent-calm`, text white | bg `--accent-calm`, text white | Acción principal |
| **Secondary** | bg `--bg-tertiary`, text primary | bg `--bg-tertiary`, text primary | Acción secundaria |
| **Ghost** | transparent, text primary | transparent, text primary | Acción terciaria |
| **Danger** | bg `--accent-rose`, text white | bg `--accent-rose`, text white | Destructivo |
| **Success** | bg `--accent-green`, text white | bg `--accent-green`, text white | Confirmación positiva |

**Sizes**:
| Size | Padding | Font Size | Height |
|---|---|---|---|
| `sm` | 8px 16px | 13px | 32px |
| `md` | 12px 24px | 14px | 40px |
| `lg` | 16px 32px | 16px | 48px |

**States**:
| State | Transform | Opacity |
|---|---|---|
| Default | - | 1 |
| Hover | - | 0.9 (ghost) / brightness 1.05 (solid) |
| Active/Press | scale(0.98) | 1 |
| Focus | ring 2px `--border-focus` offset 2px | 1 |
| Disabled | - | 0.5 |
| Loading | - | 0.7 + spinner |

#### Input / Textarea
```tsx
<Input
  label="Etiqueta"
  placeholder="Placeholder"
  value={value}
  onChange={onChange}
  error="Mensaje de error"
  helperText="Texto de ayuda"
  type="text" | "email" | "password" | "number"
  leftIcon={<Icon />}
  rightIcon={<Icon />}
  fullWidth={true}
/>
```

**States**:
| State | Border | Background | Label |
|---|---|---|---|
| Default | `--border-subtle` | `--bg-primary` | `--text-secondary` |
| Hover | `--border-medium` | `--bg-primary` | `--text-secondary` |
| Focus | `--border-focus` (2px) | `--bg-primary` | `--accent-calm` |
| Error | `--accent-rose` (2px) | `--accent-rose-light` | `--accent-rose` |
| Disabled | `--border-subtle` | `--bg-tertiary` | `--text-muted` |

#### Slider (Range)
```tsx
<Slider
  min={1}
  max={10}
  value={value}
  onChange={setValue}
  showValue={true}
  marks={[1, 5, 10]}
  labels={{1: 'Muy bajo', 5: 'Neutral', 10: 'Muy alto'}}
/>
```

**Visual**:
- Track: `--border-subtle` (4px height, rounded)
- Fill: `--accent-calm` (4px height, rounded)
- Thumb: 20px circle, white, shadow-medium, border 3px `--accent-calm`
- Focus: ring 4px `--accent-calm-light`
- Value badge: `--text-xs`, `--accent-calm`, bg `--accent-calm-light`

#### Modal / Bottom Sheet
```tsx
<Modal
  isOpen={isOpen}
  onClose={onClose}
  size="md"           // sm | md | lg | xl | full
  closeOnOverlayClick={true}
  closeOnEscape={true}
  title="Título"
  description="Descripción opcional"
>
  <Content />
</Modal>
```

**Sizes**:
| Size | Width | Max Height |
|---|---|---|
| `sm` | 360px | 80vh |
| `md` | 480px | 85vh |
| `lg` | 640px | 90vh |
| `xl` | 800px | 90vh |
| `full` | 100vw | 100vh |

**Mobile**: Bottom Sheet animado desde abajo (translateY 100% → 0)

#### Toast / Toast Container
```tsx
toast.success('Check-in guardado');
toast.error('Error al guardar');
toast.warning('Revisa tu conexión');
toast.info('Nueva versión disponible');
```

**Visual**:
- Success: bg `--accent-green-light`, border `--accent-green`, icon ✓ verde
- Error: bg `--accent-rose-light`, border `--accent-rose`, icon ✕ rosa
- Warning: bg `--accent-amber-light`, border `--accent-amber`, icon ⚠ ámbar
- Info: bg `--accent-calm-light`, border `--accent-calm`, icon ℹ azul

**Animation**: Slide-in right 300ms ease-out, auto-dismiss 5s, swipe to dismiss

#### Toast (Alt) - Bottom Center
Para notificaciones de pausa: Centrado abajo, ancho max 90vw, max-width 400px

#### Tooltip
```tsx
<Tooltip content="Información adicional" position="top" delay={200}>
  <IconButton />
</Tooltip>
```

- Delay: 200ms show, 100ms hide
- Position: top/right/bottom/left + auto-flip
- Arrow: 6px, bg `--bg-secondary`, border `--border-subtle`

#### Toast (Confirmation Dialog)
```tsx
<ConfirmDialog
  isOpen={isOpen}
  onClose={onClose}
  onConfirm={onConfirm}
  title="Eliminar check-in"
  description="Esta acción no se puede deshacer."
  confirmText="Eliminar"
  cancelText="Cancelar"
  variant="danger"  // danger | primary
/>
```

### 2.2 Domain Components

#### EmotionalStateSelector
```tsx
<EmotionalStateSelector
  value={state}
  onChange={setState}
  size="md"  // sm | md | lg
  layout="horizontal"  // horizontal | vertical
/>
```

**Visual (md horizontal)**:
```
┌─────────────────────────────────────────────────────────┐
│  Estado emocional                                        │
├─────────────────────────────────────────────────────────┤
│  ○ Muy bajo   ○ Bajo   ● Neutral   ○ Bueno   ○ Muy bueno │
│     😔          😕        😐          😊         😄      │
└─────────────────────────────────────────────────────────┘
```

- Selected: Ring 3px `--accent-calm`, bg `--accent-calm-light`
- Hover: bg `--accent-calm-light` (unselected)
- Icon size: 24px (md), 20px (sm), 32px (lg)

#### EnergySlider / StressSlider
```tsx
<EnergySlider
  value={energy}
  onChange={setEnergy}
  showValue={true}
  marks={true}
  labels={{1: 'Agotado', 5: 'Normal', 10: 'Lleno de energía'}}
/>
```

#### TagInput
```tsx
<TagInput
  tags={tags}
  onChange={setTags}
  suggestions={['trabajo', 'enfoque', 'reuniones', 'cansancio', 'motivación']}
  maxTags={10}
  placeholder="Añadir etiqueta..."
  allowCustom={true}
/>
```

- Tags: pill bg `--accent-calm-light`, text `--accent-calm`, × remove
- Input: inline después de tags, Enter/comma para añadir
- Autocomplete dropdown: max 5 sugerencias, filtro fuzzy

#### MetricCard
```tsx
<MetricCard
  label="Estrés promedio"
  value="4.2"
  unit="/10"
  trend={-12}
  trendLabel="vs semana pasada"
  sparkline={[3,4,5,4,3,4,2,3,4,3,4,5,4,3]}
  icon={<TrendingDownIcon />}
/>
```

**Visual**:
```
┌─────────────────────────────────┐
│ Estrés promedio        📉 -12%  │
│ ████▁▂▃▅▂▃▁▂▃▂▂  4.2 /10      │
│ vs semana pasada                │
└─────────────────────────────────┘
```

- Trend positive: `--accent-green` + ▲
- Trend negative: `--accent-rose` + ▼
- Sparkline: `--accent-calm` stroke 2px, area fill `--accent-calm-light`

#### BreakCard
```tsx
<BreakCard
  type="micro"  // micro | short | long | custom
  duration={3}
  status="ready"  // ready | active | completed | skipped
  onStart={handleStart}
  nextIn={12 * 60}  // segundos hasta próxima
/>
```

**Visual por tipo**:

| Tipo | Color | Icono | Duración |
|---|---|---|---|
| `micro` | `--accent-calm` | ☕ | 1-5 min |
| `short` | `--accent-warm` | 🚶 | 5-15 min |
| `long` | `--accent-green` | 🌳 | 15-60 min |
| `custom` | `--accent-amber` | ⚙️ | Custom |

**States**:
| Status | Visual |
|---|---|
| `ready` | Botón "Iniciar" primary, próximo en X min |
| `active` | Timer countdown grande, botón "Completar" success, "Cancelar" ghost |
| `completed` | ✓ Completado, verde, timestamp |
| `skipped` | ○ Omitido, muted, timestamp |

#### BreakTimer (Full Screen / Modal)
```
┌─────────────────────────────────────────┐
│  ☕  Pausa Micro - 3 min                 │
├─────────────────────────────────────────┤
│                                          │
│        ⏱  02:47                         │
│      ████████████████░░  85%            │
│                                          │
│  💡 Respira profundo: 4-7-8             │
│     Inhala 4s · Mantén 7s · Exhala 8s   │
│                                          │
│        [ Completar ]  [ Cancelar ]      │
└─────────────────────────────────────────┘
```

- Timer: `text-4xl` / `text-5xl` mono, center
- Progress ring: stroke `--accent-calm`, track `--border-subtle`
- Guía: cambia cada fase (respirar/mantener/exhalar)

#### BreakReminder (Toast/Notification)
```
┌─────────────────────────────────────────────────────────┐
│  ⏰  Hora de tu pausa                          [✕]     │
│  ¿Hacemos una pausa micro de 3 minutos?                 │
│                                                         │
│  [ Ahora ]  [ En 5 min ]  [ Omitir ]                    │
└─────────────────────────────────────────────────────────┘
```

- Posición: bottom-center mobile, top-right desktop
- Auto-dismiss: 30s si no interactúa
- Acciones: Ahora / En 5 min / Omitir

#### CheckinModal
```
┌─────────────────────────────────────────────────────────────┐
│  Buenos días, Alex                          [✕]             │
│  ¿Cómo te encuentras hoy?                                     │
├─────────────────────────────────────────────────────────────┤
│  Estado emocional                                              │
│  ○ Muy bajo   ○ Bajo   ● Neutral   ○ Bueno   ○ Muy bueno    │
│     😔          😕        😐          😊         😄          │
├─────────────────────────────────────────────────────────────┤
│  Energía          ████████░░  8/10                            │
│  Estrés           ████░░░░░░  4/10                            │
├─────────────────────────────────────────────────────────────┤
│  Etiquetas: [trabajo] [enfoque] [×]  [+ Añadir]              │
│  Nota: _________________________________________________    │
├─────────────────────────────────────────────────────────────┤
│  [ Omitir ]                              [ Guardar check-in ] │
└─────────────────────────────────────────────────────────────┘
```

- Modal centered (desktop) / Bottom sheet (mobile)
- Focus trap, Escape para cerrar, Enter para guardar (si válido)

#### ChatWindow (Companion)
```
┌────────────────────────────────────────────────────────────┐
│  💬 Acompañamiento                              [✕] [🗑️]   │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  🤖  Buenos días. ¿Cómo te encuentras hoy?        08:30   │
│                                                            │
│  👤  Un poco cansado, la verdad. Tengo muchas      08:31  │
│     reuniones seguidas y no paro.                        │
│                                                            │
│  🤖  Entiendo. Varias reuniones seguidas pueden      08:31  │
│     ser agotadoras. ¿Te apetece que hagamos una       │
│     micro-pausa de respiración entre alguna de ellas? │
│                                                            │
│  👤  Sí, entre la 2ª y 3ª estaría bien.             08:32  │
│                                                            │
│  🤖  Perfecto. Te recordaré a las 11:00 para una     08:32  │
│     micro-pausa de 3 minutos. Mientras tanto,         │
│     recuerda: está bien sentir que es mucho.          │
│     No tienes que resolverlo todo ahora.              │
│                                                            │
├────────────────────────────────────────────────────────────┤
│  🎤  [💬 Escribir mensaje...]        [🎤] [🧘] [⏸️]     │
└────────────────────────────────────────────────────────────┘
```

**Message Bubbles**:
| Role | Align | Bg | Text | Avatar |
|---|---|---|---|---|
| `assistant` | Left | `--bg-secondary` | `--text-primary` | 🤖 |
| `user` | Right | `--accent-calm` | White | 👤 |
| `system` | Center | `--bg-tertiary` | `--text-muted` | - |

**Typing Indicator**: 3 dots animados (scale 0.8→1.2, 1.2s cycle)

#### VoiceButton
```tsx
<VoiceButton
  state="idle"  // idle | listening | processing | speaking
  onPress={handlePress}
  onRelease={handleRelease}
/>
```

**States Visual**:
| State | Visual | Animation |
|---|---|---|
| `idle` | 🎤 circle, bg `--accent-calm-light`, icon `--accent-calm` | - |
| `listening` | 🔴 pulse ring, bg `--accent-rose-light`, icon 🎙️ | Pulse 1.5s infinite |
| `processing` | ⏳ spinner, bg `--accent-amber-light` | Spin 1s linear |
| `speaking` | 🔊 speaker waves, bg `--accent-green-light` | Waves 0.5s |

#### VoiceVisualizer (Full Width)
```
┌────────────────────────────────────────────────────────────┐
│  🎙️  Escuchando...                                      │
│  ▁▂▃▅▇▅▃▂▁  (waveform animado)                          │
│  "Te entiendo, varias reuniones..."                       │
│                                                         │
│  [ Cancelar ]  [ Detener ]                              │
└────────────────────────────────────────────────────────────┘
```

#### TranscriptViewer
```
┌────────────────────────────────────────────────────────────┐
│  📝 Transcripción                          [📋] [🗑️]      │
├────────────────────────────────────────────────────────────┤
│  👤  08:31  "Un poco cansado, la verdad..."               │
│  🤖  08:31  "Entiendo. Varias reuniones..."               │
│  👤  08:32  "Sí, entre la 2ª y 3ª..."                     │
│  🤖  08:32  "Perfecto. Te recordaré..."                   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

#### StressChart (Recharts)
```tsx
<StressChart
  data={stressData}
  period="7d"  // 7d | 30d | 90d
  height={280}
  showTrend={true}
  onPeriodChange={setPeriod}
/>
```

**Visual**:
```
  10 ┤                    ╭─╮
   9 ┤                  ╭─╯ │ ╭─╮
   8 ┤                ╭─╯   │ │ ╭─╮
   7 ┤              ╭─╯     │ │ │ ╭─╮
   6 ┤            ╭─╯       │ │ │ │ ╭─╮
   5 ┤    ╭─╮   ╭─╯         │ │ │ │ │ ╭─╮
   4 ┤  ╭─╯ │ ╭─╯           │ │ │ │ │ │ ╭─╮
   3 ┤╭─╯   │ │             │ │ │ │ │ │ │ ╭─╮
   2 ┤│     │ │             │ │ │ │ │ │ │ │ ╭╮
   1 ┤│     │ │             │ │ │ │ │ │ │ │ │ │
    └─┴────┴─┴─────┴───────┴─┴─┴─┴─┴─┴─┴────►
     L  M  X  J  V  S  D  L  M  X  J  V  S  D

  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
  │ Promedio│ │ Máximo  │ │ Mínimo  │ │ Tendencia│
  │   4.2   │ │   8     │ │   1     │  │    ↘ 12% │
  └─────────┘ └─────────┘ └─────────┘ └─────────┘
```

- Area fill: `--accent-calm` opacity 0.15
- Line: `--accent-calm` stroke 2px
- Dots on hover: 8px circle, white border 2px
- Grid: `--border-subtle` dashed
- Tooltip: card con fecha, valor, triggers, contexto

#### BurnoutRiskCard
```
┌────────────────────────────────────────────────────────────┐
│  🛡️ Prevención Burnout                          📊 Ver 30d │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  Nivel de riesgo: MODERADO                    🟡     │ │
│  │  ┌────────────────────────────────────────────────┐  │ │
│  │  │ ████████████████████░░░░░░░░░░  65%             │ │ │
│  │  └────────────────────────────────────────────────┘  │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  🔍 Indicadores activos:                                   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐         │
│  │ ⚡ Energía  │ │ 📈 Estrés   │ │ 😔 Emoción  │         │
│  │   baja (sí) │ │ sostenido   │ │   baja (no) │         │
│  └─────────────┘ └─────────────┘ └─────────────┘         │
│                                                            │
│  💡 Acciones recomendadas:                                 │
│  1. Pausa de 15 min cada 90 min de trabajo               │
│  2. Asegurar 7-8h de sueño esta noche                    │
│  3. Ejercicio de respiración 5 min ahora                  │
│  4. Caminata 15 min al aire libre                         │
│                                                            │
│  [🔄 Reevaluar ahora]  [📋 Ver plan prevención] [🆘 Ayuda] │
└────────────────────────────────────────────────────────────┘
```

- Risk bar: gradient según nivel (green → amber → rose)
- Indicadores: card con icono, label, estado (sí/no) colored
- Actions: buttons secondary/primary según urgencia

#### PrivacySettings (Settings Page)
```
┌────────────────────────────────────────────────────────────┐
│  ⚙️ Configuración > Privacidad y Memoria                  │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ 🧠 Engram - Memoria Contextual                      │ │
│  │  Estado: ● Conectado                                 │ │
│  │  Almacena: Preferencias, horarios, preferencias UI  │ │
│  │  NO almacena: Conversaciones, check-ins, emociones  │ │
│  │  [ Gestionar memoria ]  [ Desconectar ]             │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ 🗄️ PostgreSQL - Datos Sensibles                     │ │
│  │  Estado: ● Conectado (local)                         │ │
│  │  Almacena: Check-ins, estrés, pausas, conversaciones │ │
│  │  Cifrado: ✅ AES-256 en reposo                       │ │
│  │  Retención: 365 días (configurable)                 │ │
│  │  [ Gestionar datos ]  [ Exportar todo ] [ Eliminar ] │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ 🔒 Eliminación Verificable                           │ │
│  │  [ Eliminar todos mis datos ahora ]                  │ │
│  │  Genera certificado de eliminación SHA-256          │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  ⚠️ Tus conversaciones y emociones NUNCA salen de tu    │
│  dispositivo. Sin telemetría. Sin nube.                  │
└────────────────────────────────────────────────────────────┘
```

---

## 3. Flujos de Usuario (User Flows)

### 3.1 Check-in Matutino (Happy Path)

```
Timeline:
[App abre / Notificación 08:00]
    │
    ▼
┌─────────────────────────────────────┐
│  Modal Check-in (centered)          │
│  "Buenos días. ¿Cómo te encuentras?"│
└─────────────────────────────────────┘
    │
    ▼
Usuario selecciona: [Estado] + [Energía] + [Estrés] + [Tags] + [Nota]
    │
    ▼
[Guardar] ──► Toast "Check-in guardado" ──► Dashboard actualizado
    │
    ├── Si estrés ≥ 7 ──► Sugerir pausa micro (toast)
    │
    └── Dashboard: cards actualizadas, gráfico actualizado
```

**Validaciones**:
- EmotionalState: requerido (5 opciones)
- EnergyLevel: 1-10 (required)
- StressLevel: 1-10 (required)
- Tags: opcional, max 10
- Nota: opcional, max 500 chars

### 3.2 Flujo Pausa Activa

```
[Notificación programada / Botón "Pausa ahora"]
        │
        ▼
┌────────────────────────────────────────┐
│  Toast/Banner: "Hora de tu pausa"      │
│  [ Ahora ] [ En 5 min ] [ Omitir ]     │
└────────────────────────────────────────┘
    │
    ├── [Ahora] ──► BreakTimer Modal (full screen)
    │                 │
    │                 ├── Timer countdown
    │                 ├── Guía visual/voz
    │                 ├── [Completar] ──► Toast + Registro
    │                 └── [Cancelar] ──► Registro omitida
    │
    ├── [En 5 min] ──► Programar recordatorio en 5 min
    │
    └── [Omitir] ──► Silenciar 30 min, registrar omitida
```

### 3.3 Situación Difícil / Frustración (Companion)

```
Usuario escribe: "Estoy frustrado, no avanzo con este bug"
        │
        ▼
┌────────────────────────────────────────────────────┐
│  🤖 "Entiendo. Eso suena frustrante."              │
│  ¿Qué te gustaría hacer?                           │
│                                                    │
│  [💬 Seguir charlando]  [🧘 Respirar 2']          │
│  [⏸️ Pausa 5']      [👤 Hablar con alguien]       │
│  [➡️ Cambiar tarea]  [➡️ Continuar solo]          │
└────────────────────────────────────────────────────┘
        │
        ├── [💬] → Conversación empática + pregunta abierta
        ├── [🧘] → Ejercicio respiración 4-7-8 (2 min)
        ├── [⏸️] → Inicia pausa micro guiada
        ├── [👤] → Recursos contacto + protocolo seguridad
        └── [➡️] → "Está bien. Aquí si me necesitas."
```

### 3.4 Impostor Support Flow

```
[Companion] → [🎭 Apoyo Impostor]
        │
        ▼
┌────────────────────────────────────────────────────┐
│  ¿Qué necesitas ahora?                             │
│                                                    │
│  ┌─────────────────┐ ┌─────────────────┐         │
│  │ 🔄 Reencuadre   │ │ 📝 Evidencias    │         │
│  │ [Iniciar]       │ │ [Iniciar]        │         │
│  └─────────────────┘ └─────────────────┘         │
│  ┌─────────────────┐ ┌─────────────────┐         │
│  │ 💪 Fortalezas   │ │ 🌱 Crecimiento   │         │
│  │ [Iniciar]       │ │ [Iniciar]        │         │
│  └─────────────────┘ └─────────────────┘         │
└────────────────────────────────────────────────────┘
        │
        ▼ (ej: Reencuadre)
┌────────────────────────────────────────────────────┐
│  Paso 1/3: Identifica el pensamiento               │
│  "Escribe el pensamiento que te hace sentir        │
│  como un impostor..."                              │
│  [______________________________________]          │
│                            [Siguiente]             │
└────────────────────────────────────────────────────┘
        │
        ▼ Paso 2: Evidencias reales
        ▼ Paso 3: Reencuadre final
        ▼ Completado → Historial + Toast
```

### 3.5 Burnout Risk Assessment Flow

```
[Dashboard] → [🛡️ Prevención Burnout] → [Evaluar ahora]
        │
        ▼
┌────────────────────────────────────────────────────────────┐
│  🔍 Analizando tus últimos 30 días...                      │
│  [Spinner animado]                                         │
└────────────────────────────────────────────────────────────┘
        │
        ▼ (Resultados)
┌────────────────────────────────────────────────────────────┐
│  Nivel de riesgo: MODERADO (65%)                    🟡    │
│  ████████████████████░░░░░░░░░░                          │
│                                                            │
│  Indicadores:  [⚡ Energía baja] [📈 Estrés alto]         │
│                [😔 Emoción baja] [📊 Estrés sostenido]   │
│                                                            │
│  Acciones:                                                 │
│  1. Pausa 15' cada 90 min    2. Sueño 7-8h              │
│  3. Respiración 5' ahora    4. Caminata 15'             │
│                                                            │
│  [🔄 Reevaluar]  [📋 Plan completo]  [🆘 Ayuda urgente]  │
└────────────────────────────────────────────────────────────┘
```

---

## 4. Layout & Navegación

### 4.1 Desktop Layout (≥768px)

```
┌────────────────────────────────────────────────────────────────────┐
│  Top Bar (48px)                                                    │
│  [Logo]  [Search]                                    [Theme] [User] │
├──────────┬────────────────────────────────────────────────────────┤
│          │                                                        │
│ Sidebar  │                    Main Content                        │
│ (280px)  │                    (flex-1)                            │
│          │                                                        │
│  [Home]  │  ┌────────────────────────────────────────────────┐   │
│  [Track] │  │ Page Content                                    │   │
│  [Break] │  │                                                 │   │
│  [Chat]  │  │                                                 │   │
│  [Burn]  │  │                                                 │   │
│  [Voice] │  │                                                 │   │
│  [Settings]                                                │   │
│          │  │                                                 │   │
│          │  └────────────────────────────────────────────────┘   │
│          │                                                        │
├──────────┴────────────────────────────────────────────────────────┤
```

**Sidebar Items**:
| Item | Icon | Route | Badge |
|---|---|---|---|
| Inicio | 🏠 | `/` | - |
| Seguimiento | 📊 | `/tracking` | - |
| Pausas | ⏸️ | `/breaks` | Próxima en X min |
| Acompañamiento | 💬 | `/companion` | Mensajes no leídos |
| Burnout | 🛡️ | `/burnout` | Nivel riesgo |
| Voz | 🎙️ | `/voice` | - |
| Configuración | ⚙️ | `/settings` | - |

### 4.2 Mobile Layout (≤767px)

```
┌────────────────────────────────────┐
│  Top Bar (48px)                    │
│  [☰]  Gentle Health Care  [🎙️] [⚙️] │
├────────────────────────────────────┤
│                                    │
│                                    │
│         Main Content               │
│         (scrollable)               │
│                                    │
│                                    │
│                                    │
├────────────────────────────────────┤
│  Bottom Nav (64px)                 │
│  [🏠] [📊] [⏸️] [💬] [⚙️]         │
└────────────────────────────────────┘
```

**Bottom Nav Items** (5 max):
| Item | Icon | Active State |
|---|---|---|
| Inicio | 🏠 | Filled icon + label |
| Seguimiento | 📊 | Filled + badge |
| Pausas | ⏸️ | Filled + next in X min |
| Chat | 💬 | Filled + unread count |
| Config | ⚙️ | Outline |

**Sidebar Mobile**: Drawer lateral (slide-in left, overlay backdrop)

### 4.3 Tablet (768-1023px)
- Sidebar colapsible (icon-only 64px ↔ expanded 280px)
- Bottom nav oculto
- Content max-width 900px centrado

---

## 5. Pantallas Detalladas (Page Specs)

### 5.1 Dashboard (`/`)

**Desktop**:
```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Top Bar                                                                        │
├──────────────┬────────────────────────────────────────────────────────────────┤
│              │  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────────┐  │
│  Sidebar     │  │ Estado actual │  │ Estrés hoy  │  Próxima pausa          │  │
│              │  │ ● Neutral     │  │ ████░░░░░░ 4 │  ⏸️ Micro en 12 min      │  │
│  [Home]      │  │ Energía: 8/10 │  │ ▁▂▃▅▃▂▁ (7d) │  [Iniciar ahora]        │  │
│  [Tracking]  │  │ Check-in: 7:30│  │ Tendencia: ↘ │                          │  │
│  [Breaks]    │  └─────────────┘ └─────────────┘ └─────────────────────────┘  │
│  [Chat]      │                                                                    │
│  [Burnout]   │  ┌──────────────────────────────────────────────────────────┐  │
│  [Voice]     │  │  💬  "¿Cómo va la mañana? ¿Necesitas una pausa?"         │  │
│  [Settings]  │  │  [Conversar]  [Pausa 5']  [Respirar 2']  [Después]       │  │
│              │  └──────────────────────────────────────────────────────────┘  │
│              │                                                                    │
│              │  ────────────────────────────────────────────────────────────  │
│              │  Accesos rápidos                                                  │
│              │  [💬 Chat]  [⏸️ Pausa ahora]  [📊 Ver gráficos]  [⚙️ Config]   │
│              │                                                                    │
└──────────────┴────────────────────────────────────────────────────────────────┘
```

**Componentes**:
1. **MetricCard x3**: Estado actual, Estrés hoy, Próxima pausa
2. **CompanionPrompt**: Card con mensaje contextual + quick actions
3. **QuickActions**: Grid 2x2 botones ghost

**Responsive**:
- Mobile: Stack vertical, sidebar → drawer
- Tablet: Sidebar colapsible (icon-only 64px ↔ 280px)
- Desktop: Sidebar fijo 280px

### 5.2 Check-in Page (`/checkin`)

**Modal Centered (Desktop) / Bottom Sheet (Mobile)**

```
┌─────────────────────────────────────────────────────────────────┐
│  Buenos días, Alex                              [✕]             │
│  ¿Cómo te encuentras hoy?                                         │
├─────────────────────────────────────────────────────────────────┤
│  Estado emocional                                                  │
│  ○ Muy bajo   ○ Bajo   ● Neutral   ○ Bueno   ○ Muy bueno        │
│     😔          😕        😐          😊         😄              │
├─────────────────────────────────────────────────────────────────┤
│  Energía          ████████░░  8/10                                │
│  Estrés           ████░░░░░░  4/10                                │
├─────────────────────────────────────────────────────────────────┤
│  Etiquetas: [trabajo] [enfoque] [×]  [+ Añadir]                 │
│  Nota: _______________________________________________________  │
├─────────────────────────────────────────────────────────────────┤
│  [ Omitir ]                                    [ Guardar ]      │
└─────────────────────────────────────────────────────────────────┘
```

**Estados**:
1. **Initial**: Empty form, focus en EmotionalState
2. **Validating**: Submit disabled hasta campos requeridos
3. **Submitting**: Button loading, disabled
3. **Success**: Toast → Close modal → Dashboard refresh
4. **Error**: Inline error bajo campo, focus en campo

**Mobile**: Bottom Sheet (90vh max), drag handle, swipe down para cerrar

### 5.3 Tracking Page (`/tracking`)

**Tabs**: `[Stress Monitor] [Check-ins] [Burnout Risk]`

**Stress Monitor Tab**:
```
┌─────────────────────────────────────────────────────────────┐
│  Stress Monitor                                    📅 7d ▾  │
├─────────────────────────────────────────────────────────────┤
│  [Gráfico Area Chart - 280px height]                       │
│  (Ver componente StressChart)                               │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │ Promedio│ │ Máximo  │ │ Mínimo  │ │ Tendencia│          │
│  │   4.2   │ │   8     │ │   1     │  │    ↘ 12% │          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
├─────────────────────────────────────────────────────────────┤
│  🔍 Triggers: [reuniones ×8] [deadlines ×5] [bugs ×3]      │
│                                                            │
│  [📅 7d] [📅 30d] [📅 90d]    [📊 Exportar CSV]          │
└─────────────────────────────────────────────────────────────┘
```

### 5.3 Breaks Page (`/breaks`)

**Tabs**: `[Biblioteca] [Historial] [Configuración]`

**Biblioteca Tab**:
```
┌─────────────────────────────────────────────────────────────┐
│  Pausas Activas                                    [+ Nueva] │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐  │
│  │ ☕ Micro-pausa                    [Iniciar ahora]      │  │
│  │   1-5 min · Respiración, estiramiento, grounding       │  │
│  │   Duración por defecto: 3 min                          │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 🚶 Pausa Corta                     [Iniciar ahora]     │  │
│  │   5-15 min · Caminata, estiramiento, café consciente   │  │
│  │   Duración por defecto: 10 min                         │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 🌳 Pausa Larga                      [Iniciar ahora]    │  │
│  │   15-60 min · Almuerzo, siesta, ejercicio, exterior    │  │
│  │   Duración por defecto: 30 min                         │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ ⚙️ Pausa Personalizada                  [Crear]       │  │
│  │   Duración, tipo, guía personalizada                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**Historial Tab**: Lista cronológica con filtros (tipo, fecha, completada/omitida)

### 5.4 Companion Page (`/companion`)

**Tabs**: `[Chat] [Impostor] [Reflexión]`

**Chat Tab**: (Ver componente ChatWindow completo)

**Impostor Tab**:
```
┌─────────────────────────────────────────────────────────────┐
│  🎭 Apoyo Impostor                                  ← Volver │
├─────────────────────────────────────────────────────────────┤
│  ¿Qué necesitas ahora?                                      │
│                                                             │
│  ┌─────────────────┐ ┌─────────────────┐                   │
│  │ 🔄 Reencuadre   │ │ 📝 Evidencias   │                   │
│  │ Identificar     │ │ Lista 5 logros  │                   │
│  │ pensamiento y   │ │ recientes +     │                   │
│  │ reencuadrarlo   │ │ impacto         │                   │
│  │ [Iniciar]       │ │ [Iniciar]       │                   │
│  └─────────────────┘ └─────────────────┘                   │
│  ┌─────────────────┐ ┌─────────────────┐                   │
│  │ 💪 Fortalezas   │ │ 🌱 Crecimiento  │                   │
│  │ Top 5 + ej.     │ │ Reflexión       │                   │
│  │ [Iniciar]       │ │ aprendizaje     │                   │
│  └─────────────────┘ └─────────────────┘                   │
│                                                             │
│  📜 Historial:  [Reencuadre - 15 nov ✓] [Evidencias 12/11]│
└─────────────────────────────────────────────────────────────┘
```

**Exercise Flow** (Stepper):
```
Paso 1/3          Paso 2/3           Paso 3/3
[●────○────○]  →  [●────●────○]  →  [●────●────●]
Paso 1: Identifica   Paso 2: Evidencias  Paso 3: Reencuadre
```

### 5.4 Burnout Prevention Page (`/burnout`)

```
┌─────────────────────────────────────────────────────────────┐
│  🛡️ Prevención Burnout                          📊 Ver 30d  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Nivel de riesgo: MODERADO                    🟡      │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │ ████████████████████░░░░░░░░░░  65%             │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  🔍 Indicadores activos:                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ ⚡ Energía  │ │ 📈 Estrés   │ │ 😔 Emoción  │           │
│  │   baja (sí) │ │ sostenido   │ │   baja (no) │           │
│  │   (sí)      │ │   (sí)      │ │   (no)      │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
│                                                             │
│  💡 Acciones recomendadas:                                   │
│  1. Pausa de 15 min cada 90 min de trabajo                 │
│  2. Asegurar 7-8h de sueño esta noche                      │
│  3. Ejercicio de respiración 5 min ahora                   │
│  4. Caminata 15 min al aire libre                          │
│                                                             │
│  [🔄 Reevaluar ahora]  [📋 Ver plan prevención] [🆘 Ayuda]  │
└─────────────────────────────────────────────────────────────┘
```

### 5.5 Settings Page (`/settings`)

**Sections (Accordion)**:
1. **Perfil y Horario** → Nombre, email, horario, zona horaria, días laborales
2. **Check-in / Check-out** → Horarios, habilitado, recordatorios
3. **Pausas** → Intervalo, tipos, duración default, recordatorios
4. **Notificaciones** → Habilitadas, horarios silencio, sonidos
5. **Modalidad** → Texto / Voz / Ambas
6. **Privacidad** → Engram, PostgreSQL, Retención, Eliminación
7. **Voz** → STT/TTS, palabra clave, retención transcripciones
8. **Accesibilidad** → Tema, tamaño, contraste, motion reduction
9. **Acerca de** → Versión, licencias, ayuda, reportar bug

---

## 6. Estados de UI (Loading, Empty, Error)

### 6.1 Loading States

```tsx
// Skeleton Cards
<MetricCardSkeleton />
<ChartSkeleton height={280} />
<ChatSkeleton lines={3} />
<BreakCardSkeleton />
<SettingsSectionSkeleton />
```

**Animation**: Pulse shimmer (bg `--bg-tertiary` → `--bg-secondary` → `--bg-tertiary`, 1.5s infinite)

### 6.2 Empty States

```tsx
<EmptyState
  icon="📊"
  title="No hay datos aún"
  description="Completa tu primer check-in para ver gráficos de estrés"
  action={<Button onClick={openCheckin}>Hacer check-in</Button>}
/>

<EmptyState
  icon="💬"
  title="Sin conversaciones"
  description="Tu primera conversación aparecerá aquí"
  action={<Button onClick={openCompanion}>Iniciar conversación</Button>}
/>

<EmptyState
  icon="🛡️"
  title="Evaluación pendiente"
  description="Haz tu primera evaluación de riesgo de burnout"
  action={<Button onClick={assessBurnout}>Evaluar ahora</Button>}
/>
```

### 6.3 Error States

```tsx
// Inline error (bajo input)
<Input error="El nivel de energía debe ser entre 1 y 10" />

// Toast error
toast.error('Error al guardar. Intenta de nuevo.');

// Modal error
<ConfirmDialog
  title="Error al guardar"
  description="No se pudo conectar con la base de datos local. Intenta de nuevo."
  confirmText="Reintentar"
  cancelText="Cancelar"
  onConfirm={retry}
/>

// Empty state con error
<EmptyState
  icon="⚠️"
  title="Error cargando datos"
  description="No se pudo cargar el historial. Intenta recargar."
  action={<Button onClick={retry}>Reintentar</Button>}
/>
```

---

## 7. Micro-interacciones & Motion

### 7.1 Especificaciones

| Elemento | Trigger | Animación | Duración | Easing |
|---|---|---|---|---|
| Button press | mousedown | scale(0.98) | 100ms | ease-out |
| Button hover | mouseenter | brightness 1.05 | 150ms | ease-out |
| Button focus | focus | ring 2px + offset 2px | 150ms | ease-out |
| Modal open | mount | fade-in + slide-up 20px | 200ms | ease-out |
| Modal close | unmount | fade-out + slide-down 20px | 150ms | ease-in |
| Sheet open | mount | slide-up 100% | 300ms | ease-out |
| Sheet close | unmount | slide-down 100% | 200ms | ease-in |
| Toast enter | mount | slide-in right 100% | 300ms | ease-out |
| Toast exit | unmount | slide-out right 100% | 200ms | ease-in |
| Toast auto-dismiss | 5s | shrink width + fade | 300ms | ease-in |
| Tab switch | click | fade + slide 8px | 150ms | ease-out |
| Accordion open | click | height auto + fade | 200ms | ease-out |
| Accordion close | click | height 0 + fade | 150ms | ease-in |
| Tooltip show | hover 200ms | fade-in + scale 1.02 | 150ms | ease-out |
| Tooltip hide | unhover 100ms | fade-out + scale 0.98 | 100ms | ease-in |
| Tab badge count | update | pulse scale 1.2 | 300ms | ease-spring |
| Break reminder toast | show | slide-up center | 300ms | ease-out |
| Break timer progress | tick | stroke-dashoffset animate | 1s | linear |
| Chat message appear | mount | fade-in + slide-up 8px | 200ms | ease-out |
| Typing indicator | loop | scale 0.8→1.2 | 1.2s | ease-in-out infinite |
| Voice pulse ring | listening | scale 1→1.3 opacity 1→0 | 1.5s | ease-out infinite |
| Voice wave bars | speaking | height random | 0.1s | ease-in-out |

### 7.2 Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  .pulse-ring,
  .typing-indicator,
  .voice-waves {
    animation: none !important;
  }
}
```

---

## 8. Responsive Breakpoints

```css
/* Breakpoints */
--bp-sm: 640px;   /* Mobile landscape / small tablet */
--bp-md: 768px;   /* Tablet portrait */
--bp-lg: 1024px;  /* Desktop */
--bp-xl: 1280px;  /* Desktop large */
--bp-2xl: 1536px; /* Ultra-wide */

/* Sidebar Behavior */
@media (min-width: 768px) {
  .sidebar { 
    position: sticky; 
    top: 0; 
    height: 100vh; 
    width: 280px;
    flex-shrink: 0;
  }
  .sidebar.collapsed {
    width: 64px;
  }
  .main {
    margin-left: 280px;
    flex: 1;
  }
  .main.sidebar-collapsed {
    margin-left: 64px;
  }
  .bottom-nav {
    display: none;
  }
}

@media (max-width: 767px) {
  .sidebar {
    position: fixed;
    inset: 0;
    z-index: 50;
    transform: translateX(-100%);
    transition: transform 300ms ease-out;
    width: 280px;
    max-width: 85vw;
  }
  .sidebar.open {
    transform: translateX(0);
  }
  .sidebar-overlay {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: rgba(0,0,0,0.5);
    opacity: 0;
    visibility: hidden;
    transition: all 200ms ease-out;
  }
  .sidebar-overlay.visible {
    opacity: 1;
    visibility: visible;
  }
  .main {
    margin-left: 0;
  }
  .bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 64px;
    z-index: 40;
    background: var(--bg-secondary);
    border-top: 1px solid var(--border-subtle);
    justify-content: space-around;
    align-items: center;
    padding: 0 env(safe-area-inset-left) 0 env(safe-area-inset-right);
  }
}

/* Tablet Landscape / Small Desktop */
@media (min-width: 768px) and (max-width: 1023px) {
  .sidebar {
    width: 64px; /* Collapsed by default */
  }
  .sidebar:hover,
  .sidebar.expanded {
    width: 280px;
  }
  .main {
    margin-left: 64px;
  }
  .main.sidebar-expanded {
    margin-left: 280px;
  }
}

/* Content Max Width */
@media (min-width: 1024px) {
  .content-container {
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

---

## 9. Dark Mode & High Contrast

### 9.1 Implementación

```tsx
// ThemeProvider.tsx
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => 
    localStorage.getItem('theme') as Theme || 'system'
  );
  
  useEffect(() => {
    const root = document.documentElement;
    const effectiveTheme = theme === 'system' 
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme;
    
    root.classList.remove('light', 'dark');
    root.classList.add(effectiveTheme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}
```

### 9.2 High Contrast Override

```css
@media (prefers-contrast: high) {
  :root {
    --accent-calm: #4A90D9;
    --accent-green: #5CB85C;
    --accent-rose: #D9534F;
    --accent-amber: #F0AD4E;
    --border-subtle: currentColor;
    --text-muted: var(--text-secondary);
    --shadow-soft: 0 0 0 1px currentColor;
    --shadow-medium: 0 0 0 2px currentColor;
    --shadow-strong: 0 0 0 3px currentColor;
  }
  
  .btn-primary,
  .btn-secondary,
  .btn-ghost {
    border: 2px solid currentColor;
  }
  
  .input:focus,
  .select:focus,
  .textarea:focus {
    outline: 3px solid currentColor;
    outline-offset: 2px;
  }
}
```

---

## 9. Accesibilidad (WCAG 2.2 AA)

### 9.1 Checklist Obligatorio

| Criterio WCAG | Implementación | Test |
|---|---|---|
| **1.1.1 Non-text Content** | Alt text en iconos, aria-label en botones sin texto | axe-core |
| **1.3.1 Info & Relationships** | HTML5 semántico, headings h1-h6, landmarks | axe-core + manual |
| **1.4.3 Contrast Minimum** | 4.5:1 normal, 3:1 large (ambos temas) | axe-core + manual |
| **1.4.4 Resize Text** | Rem units, zoom 200% sin pérdida | Manual zoom 200% |
| **1.4.11 Non-text Contrast** | UI components 3:1 | axe-core |
| **1.4.13 Content on Hover/Focus** | Tooltips persistentes, dismissibles | Manual |
| **2.1.1 Keyboard** | Tab order lógico, focus visible, skip links | Tab navigation test |
| **2.1.2 No Keyboard Trap** | Escape cierra modals, focus trap | Tab test |
| **2.1.4 Character Key Shortcuts** | Sin shortcuts de un solo carácter | Manual |
| **2.4.3 Focus Order** | Lógico izquierda-derecha, arriba-abajo | Tab test |
| **2.4.7 Focus Visible** | Outline 2px solid `--accent-calm` offset 2px | Visual check |
| **2.4.11 Focus Not Obscured** | Sticky headers no ocultan focus | Scroll test |
| **2.4.12 Focus Not Obscured (Enhanced)** | Focus indicator visible | Visual check |
| **2.5.1 Pointer Gestures** | No gestos multipunto obligatorios | Manual |
| **2.5.2 Pointer Cancellation** | Click en up, no down | Manual |
| **2.5.3 Label in Name** | Accessible name = visible label | axe-core |
| **2.5.4 Motion Actuation** | Alternativa a motion | Manual |
| **3.2.2 On Input** | No cambios inesperados en input | Manual |
| **3.2.6 Consistent Help** | Help consistente | Manual |
| **3.3.1 Error Identification** | Errores claros, específicos | axe-core + manual |
| **3.3.2 Labels/Instructions** | Labels asociados, autocomplete | axe-core |
| **3.3.3 Error Suggestion** | Sugerencias de corrección | Manual |
| **3.3.4 Error Prevention** | Confirmación acciones críticas | Manual |
| **4.1.2 Name/Role/Value** | ARIA roles en componentes custom | axe-core |

### 9.2 Testing Matrix

| Test | Herramienta | Frecuencia |
|---|---|---|
| Automated a11y | axe-core + Vitest | Cada PR |
| Keyboard navigation | Manual | Cada release |
| Screen reader (NVDA) | Manual | Cada release |
| Screen reader (VoiceOver) | Manual | Cada release |
| Zoom 200% | Manual | Cada release |
| Zoom 400% | Manual | Cada release |
| High contrast (Win) | Manual | Cada release |
| Invert colors (Mac) | Manual | Cada release |
| Reduced motion | Manual | Cada release |
| Color blindness simulator | Manual | Cada major release |

---

## 10. Voice Integration Design

### 10.1 Pipeline Architecture

```mermaid
sequenceDiagram
    participant U as Usuario
    participant App as Gentle Health Care
    participant STT as Whisper.cpp
    participant LLM as Gentle AI
    participant TTS as Piper
    
    U->>App: Presiona 🎤 / "Hey Gentle"
    App->>STT: Audio stream (16kHz, 16-bit PCM)
    STT-->>App: Texto transcrito + confidence
    App->>LLM: Contexto + Texto + System Prompt
    LLM-->>App: Respuesta estructurada
    App->>TTS: Texto + voice_id + speed
    TTS-->>App: Audio WAV (22kHz)
    App->>U: Reproduce audio + muestra texto sincronizado
```

### 10.2 Modelos de Voz

| Componente | Modelo | Tamaño | Calidad | Latencia |
|---|---|---|---|---|
| **STT** | Whisper.cpp base | ~142MB | ★★★★★ | ~800ms |
| **STT** | Whisper.cpp small | ~48MB | ★★★★☆ | ~400ms |
| **STT** | Sherpa-ONNX | ~100MB | ★★★★★ | ~300ms |
| **TTS** | Piper (es-ES Carlos) | ~50MB | ★★★★☆ | ~200ms |
| **TTS** | Piper (es-ES María) | ~50MB | ★★★★☆ | ~200ms |

**Recomendación Producción**: `Whisper.cpp base` + `Piper voz Carlos (es)` = ~200MB total

### 10.3 Configuración de Voz

```typescript
interface VoiceSettings {
  // STT
  sttModel: 'whisper-base' | 'whisper-small' | 'sherpa-onnx';
  language: 'es' | 'en' | 'auto';
  vadThreshold: number;  // Voice Activity Detection
  
  // TTS
  ttsVoice: 'carlos' | 'maria' | 'antonio';  // es-ES voices
  speed: number;  // 0.5 - 2.0
  volume: number;  // 0.0 - 1.0
  
  // Activation
  activationMode: 'manual' | 'wakeword' | 'always';
  wakeword: 'hey gentle' | 'ok gentle' | 'gentle';
  
  // Transcripts
  saveTranscripts: boolean;
  transcriptRetentionDays: 7 | 30 | 90 | 365 | -1; // -1 = forever
  showSubtitles: boolean;
  
  // Privacy
  audioIndicator: boolean;  // Always show when listening
  localOnly: boolean;       // Never send audio to cloud
}
```

### 10.4 Voice Visualizer Component

```tsx
<VoiceVisualizer
  state="listening"  // idle | listening | processing | speaking
  audioLevel={0.7}   // 0-1 normalized
  transcript="Te entiendo, varias reuniones..."
  onCancel={handleCancel}
  onStop={handleStop}
/>
```

**Visual States**:
| State | Visual | Animation |
|---|---|---|
| `idle` | 🎤 circle, pulse suave | Pulse 2s infinite |
| `listening` | 🎙️ waveform bars | Bars height random 0.1s |
| `processing` | ⏳ spinner + "Procesando..." | Spin 1s linear |
| `speaking` | 🔊 speaker + waveform | Wave sync with audio |

---

## 11. Notificaciones Nativas (Tauri)

### 11.1 Tipos de Notificación

| Tipo | Trigger | Acción | Persistencia |
|---|---|---|---|
| **Break Reminder** | Intervalo configurado | "Hora de tu pausa" → [Ahora] [En 5'] [Omitir] | Auto-dismiss 30s |
| **Check-in Reminder** | Horario programado | "Hora de tu check-in" → [Abrir] [Omitir] | Auto-dismiss 60s |
| **Burnout Alert** | Risk level ≥ Alto | "Señales de riesgo detectadas" → [Ver] | Persistente |
| **Break Complete** | Timer ends | "Pausa completada 🎉" → [Ver stats] | Auto-dismiss 10s |
| **Voice Ready** | Modelos cargados | "Voz lista 🎙️" | Auto-dismiss 5s |

### 11.2 Tauri Notification Payload

```rust
// src-tauri/src/notifications.rs
#[derive(Serialize)]
struct NotificationPayload {
    title: String,
    body: String,
    icon: Option<String>,
    actions: Vec<NotificationAction>,
    tag: String,           // Para deduplicación
    require_interaction: bool,  // true para burnout alerts
    silent: bool,
}

#[derive(Serialize)]
struct NotificationAction {
    action: String,        // "open", "snooze", "dismiss"
    title: String,         // "Ahora", "En 5 min", "Ver"
}
```

---

## 12. Internacionalización (i18n)

### 12.1 Estructura

```
src/
├── locales/
│   ├── es.json      # Español (default)
│   ├── en.json      # English
│   └── index.ts     # Export + useTranslation hook
```

### 12.2 Claves Principales

```json
{
  "common": {
    "save": "Guardar",
    "cancel": "Cancelar",
    "delete": "Eliminar",
    "edit": "Editar",
    "close": "Cerrar",
    "loading": "Cargando...",
    "error": "Error",
    "success": "Éxito",
    "retry": "Reintentar"
  },
  "checkin": {
    "title": "Buenos días. ¿Cómo te encuentras hoy?",
    "emotionalState": "Estado emocional",
    "energyLevel": "Energía",
    "stressLevel": "Estrés",
    "tags": "Etiquetas",
    "notes": "Notas",
    "save": "Guardar check-in",
    "skip": "Omitir",
    "validation": {
      "required": "Este campo es obligatorio",
      "energyRange": "La energía debe ser entre 1 y 10",
      "stressRange": "El estrés debe ser entre 1 y 10"
    }
  },
  "breaks": {
    "micro": "Micro-pausa",
    "short": "Pausa corta",
    "long": "Pausa larga",
    "start": "Iniciar pausa",
    "complete": "Completar pausa",
    "skip": "Omitir",
    "reminder": "Hora de tu pausa",
    "snooze": "En 5 min"
  },
  "companion": {
    "placeholder": "Escribe un mensaje...",
    "send": "Enviar",
    "voice": "Voz",
    "breathing": "Respirar",
    "break": "Pausa"
  },
  "burnout": {
    "title": "Prevención de Burnout",
    "riskLevel": "Nivel de riesgo",
    "indicators": "Indicadores",
    "actions": "Acciones recomendadas",
    "assess": "Evaluar riesgo",
    "low": "Bajo",
    "moderate": "Moderado",
    "high": "Alto",
    "critical": "Crítico"
  },
  "voice": {
    "start": "Iniciar voz",
    "stop": "Detener",
    "listening": "Escuchando...",
    "processing": "Procesando...",
    "speaking": "Hablando...",
    "wakeword": "Palabra clave",
    "model": "Modelo",
    "speed": "Velocidad",
    "volume": "Volumen"
  },
  "settings": {
    "profile": "Perfil",
    "schedule": "Horario laboral",
    "checkin": "Check-in",
    "breaks": "Pausas",
    "notifications": "Notificaciones",
    "privacy": "Privacidad",
    "voice": "Voz",
    "accessibility": "Accesibilidad",
    "about": "Acerca de"
  },
  "errors": {
    "generic": "Ha ocurrido un error. Intenta de nuevo.",
    "network": "Sin conexión. Verifica tu conexión.",
    "storage": "Error de almacenamiento. Intenta de nuevo.",
    "voice_stt": "No se pudo transcribir el audio.",
    "voice_tts": "No se pudo generar el audio.",
    "voice_model": "Modelo de voz no disponible."
  }
}
```

---

## 13. Handoff Checklist para Desarrollo

### 13.1 Setup Inicial (Semana 1)
- [ ] `bun create tauri@latest gentle-health-care --template react-ts`
- [ ] Configurar Tailwind + Design Tokens
- [ ] ThemeProvider (light/dark/system + high contrast)
- [ ] Componentes base: Button, Input, Card, Modal, Toast, Tooltip, Slider, Avatar, Badge, Tabs, Dropdown, Tooltip
- [ ] Layout: Sidebar + Bottom Nav + PageContainer + PageTransition
- [ ] Stores: Zustand + Immer (checkin, stress, breaks, companion, burnout, voice, settings, user)

### 13.2 Sprint 1-2: Check-in MVP
- [ ] CheckinModal + EmotionalStateSelector + EnergySlider + StressSlider + TagInput
- [ ] Validaciones + Toast feedback
- [ ] Persistencia SQLite (check_ins table)
- [ ] Tests unitarios + integración

### 13.3 Sprint 3-4: Stress + Breaks
- [ ] StressChart (Recharts) + StressMonitor + StressLogForm
- [ ] BreakCard + BreakTimer + BreakReminder (Tauri notifications)
- [ ] BreakLibrary + BreakHistory
- [ ] In-memory adapters → SQLite repositories

### 13.3 Sprint 5-6: Companion + Voice
- [ ] ChatWindow + MessageBubble + Composer
- [ ] ImpostorSupport (4 ejercicios stepper)
- [ ] CreativeReflection (5 tipos + prompts)
- [ ] VoiceIntegration: Whisper.cpp + Piper pipeline
- [ ] VoiceSettings + VoiceVisualizer + TranscriptViewer

### 13.4 Sprint 7-8: Burnout + Polish
- [ ] BurnoutRiskCard + RiskAssessment + PreventionPlan
- [ ] SafetyProtocol + EmergencyResources
- [ ] PrivacySettings (Engram, PostgreSQL, Deletion)
- [ ] VoiceSettings (STT/TTS config, wakeword, transcripts)
- [ ] SettingsPage completa (9 sections)

### 13.4 Sprint 9: Testing + Release
- [ ] Unit tests coverage >80%
- [ ] E2E tests (Playwright) - critical paths
- [ ] Accessibility audit (axe + manual)
- [ ] Performance profiling
- [ ] Build Tauri (Linux/macOS/Windows)
- [ ] Sign + Notarize
- [ ] Release v1.0.0

---

## 14. Métricas de Éxito Post-Launch

| Métrica | Target 30 días | Target 90 días | Medición |
|---|---|---|---|
| Usuarios activos diarios | > 50 | > 200 | Local analytics (opt-in) |
| Check-in completion rate | > 60% | > 70% | Check-ins / DAU |
| Day 7 retention | > 35% | > 45% | Cohort analysis |
| Day 30 retention | > 20% | > 30% | Cohort analysis |
| Break adoption | > 40% | > 55% | Breaks completed / suggested |
| Voice adoption | > 15% | > 25% | Voice sessions / total |
| Burnout prevention triggered | > 8% | > 12% | Risk assessments / at-risk |
| NPS | > 40 | > 55 | In-app survey |

---

**Documento**: DESIGN.md v1.0  
**Basado en**: PRD v1.0 + Paper Fundacional v0.2  
**Estado**: **APROBADO PARA IMPLEMENTACIÓN**  
**Próxima revisión**: Sprint 3 Design Review

---

*Este documento es la guía visual y de interacción para el equipo de desarrollo. Cualquier desviación requiere aprobación del Design Lead y Tech Lead.*