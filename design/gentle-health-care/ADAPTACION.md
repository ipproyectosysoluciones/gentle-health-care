# Adaptación de los diseños HTML a las convenciones de gentle-shell

## Alcance y método
- Artboards: `01-dashboard.html` … `12-mobile-voice.html` y `07b-burnout-safety.html` (13 archivos).
- Convenciones tomadas de: artboards propios de gentle-shell (`design/herdr-desktop`, `design/shell-rework`) y de `docs/06-experience/DESIGN-SYSTEM.md` del repo.
- Trabajo aplicado en el worktree `ghc-design-system` (rama `feat/design-system-foundation`) y luego en el workspace principal.

## Convenciones aplicadas (a todos los artboards)
1. `<aside role="navigation">` y `<div role="navigation">` → `<nav>`; se eliminaron los atributos `role="navigation"`.
2. Se eliminó el `role="main"` redundante en `<main>`.
3. Todos los `<svg>` decorativos (sin `<title>` dentro) → `aria-hidden="true"`.
4. Todos los `<button>` sin `type` → `type="button"`.
5. Eliminadas reglas CSS duplicadas (clave normalizada: sin espacios) en `02-checkin-modal.html`, `03-stress-monitor.html` y `04-breaks-library.html`; verificado que no se perdió ninguna regla única.
6. Corregidos errores de etiquetas HTML preexistentes en `01-dashboard.html`, `02-checkin-modal.html` y `04-breaks-library.html` (faltaban `</div>`, un `</header>` suelto, un `</section>` suelto).

## Archivos modificados
- `01-dashboard.html`, `02-checkin-modal.html`, `03-stress-monitor.html`, `04-breaks-library.html`, `05-companion-chat.html`, `06-impostor-support.html`, `07-burnout-prevention.html`, `07b-burnout-safety.html`, `08-settings-privacy.html`, `09-voice-settings.html`, `10-mobile-dashboard.html`, `11-mobile-checkin.html`, `12-mobile-voice.html`.

## `03-stress-monitor.html` (recreado)
- El original estaba truncado en el historial (sin cerrar `</style>`, sin `<body>` ni `</html>`).
- No existía copia completa en git, en el PR #64 ni en las herramientas locales.
- Se recreó desde cero siguiendo `design.json` (título "Stress Monitor", "data-dense charts with clear trends; secondary stats below", 1440×900) y las convenciones de los demás artboards: sidebar `<nav>`, indicadores (Estrés actual, Energía, Carga de trabajo), gráfica de barras (7 días) y gráfica de tendencia (SVG), más estadísticas secundarias.
- **Es una reconstrucción, no el original.**

## Verificación
- Chequeo de balance de etiquetas HTML en los 13 archivos: 0 errores.
- Conjuntos de reglas CSS únicas preservados (0 reglas perdidas) para los archivos comparables con el original.

## Commits
- Worktree `ghc-design-system` (rama `feat/design-system-foundation`):
  - `a040080` — "docs(design): align HTML artboards with gentle-shell semantic/a11y conventions"
  - `150ae0c` — "docs(design): remove duplicated CSS rules in artboards"
- Workspace principal (sin push):
  - `b177f82` — "docs(design): add design artboards (13 HTML + metadata)"

## Pendientes
- El archivo `03-stress-monitor.html` recreado no es el original; falta el original si se requiere la versión fiel.
- El branch de diseño supera el límite de ~400 líneas por PR (~9.350 líneas desde `origin/dev`). Propuesta de split (ver mensaje anterior): PR A (01+02 = 299), PR B (03+04 = 320), PR C (07b = 330), PR D (10 = 352); los archivos 05, 06, 07, 08, 09, 11 y 12 superan 400 líneas por sí solos y requieren división en ≥2 PRs cada uno.

## Split en PRs (chained)

Trabajo de diseño dividido en slices encadenados (ramas `feat/design-slice-*`), cada uno ≤400 líneas. PRs:

| PR | Rama | Contenido | Líneas |
|---|---|---|---:|
| #70 | feat/design-slice-a | 01-dashboard (159) + 02-checkin-modal (140) | 299 |
| #71 | feat/design-slice-b | 03-stress-monitor (175) + 04-breaks-library (145) | 320 |
| #72 | feat/design-slice-c | 07b-burnout-safety (330) | 330 |
| #73 | feat/design-slice-d | 10-mobile-dashboard (352) | 352 |
| #74 | feat/design-slice-e | 05 part 1 (380) | 380 |
| #75 | feat/design-slice-f | 05 part 2 (45) | 45 |
| #76 | feat/design-slice-g | 11 part 1 (326) | 326 |
| #77 | feat/design-slice-h | 11 part 2 (85) | 85 |
| #78 | feat/design-slice-i | 12 part 1 (394) | 394 |
| #79 | feat/design-slice-j | 12 part 2 (112) | 112 |
| #80 | feat/design-slice-k | 06 part 1 (367) | 367 |
| #81 | feat/design-slice-l | 06 part 2 (70) | 70 |
| #82 | feat/design-slice-m | 07 part 1 (385) | 385 |
| #83 | feat/design-slice-n | 07 part 2 (34) | 34 |
| #84 | feat/design-slice-o | 08 part 1 (369) | 369 |
| #85 | feat/design-slice-p | 08 part 2 (205) | 205 |
| #86 | feat/design-slice-q | 09 part 1 (402) | 402 |
| #87 | feat/design-slice-r | 09 part 2 (323) | 323 |
| #88 | feat/design-slice-s | design.json + handoffs.json + layout.json + ADAPTACION.md | 237 |
| #89 | feat/design-slice-t | comments.json lines 1-400 | 400 |
| #90 | feat/design-slice-u | comments.json lines 401-800 | 400 |
| #91 | feat/design-slice-v | comments.json lines 801-1200 | 400 |
| #92 | feat/design-slice-w | comments.json lines 1201-1600 | 400 |
| #93 | feat/design-slice-x | comments.json lines 1601-1793 | 193 |
