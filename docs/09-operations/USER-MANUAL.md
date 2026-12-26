---
title: USER MANUAL
owner: ops-team
sources:
  - apps/desktop/src/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## User Manual (Manual de usuario)

**Versión:** 0.2  
**Estado:** Borrador de manual de usuario para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Bienvenida

**Gentle Health Care** es tu compañero local-first para el bienestar emocional en el trabajo tecnológico. Diseñado por y para profesionales tech: desarrolladores, DevOps, SRE, tech leads, data engineers.

**Principios**:
- **Tu datos, tu dispositivo**: Nada sale de tu máquina sin tu consentimiento explícito.
- **Sin diagnóstico, sin prescripción**: Te acompaño, no te etiqueto.
- **Basado en evidencia**: Cada técnica cita su fuente (CBT, ACT, MSC, Mindfulness, Psicología Positiva).
- **Accesible**: Navegación teclado, lectores de pantalla, alto contraste, tamaño texto configurable.
- **Discreto**: Modo "privacidad" oculta contenido sensible de miradas ajenas.

---

# 2. Primeros pasos

## 2.1. Instalación

| Plataforma | Pasos |
|------------|-------|
| **Windows** | 1. Descarga `.msi` desde `gentlehealthcare.app` 2. Doble clic → Siguiente → Finalizar 3. Abre desde Menú Inicio |
| **macOS** | 1. Descarga `.dmg` 2. Arrastra a Aplicaciones 3. Click derecho → Abrir (primera vez) |
| **Linux** | 1. Descarga `.AppImage` 2. `chmod +x *.AppImage` 3. Ejecuta (integración desktop automática) |

> **Requisitos**: 4 GB RAM, 2 GB disco, Windows 10+/macOS 12+/Linux glibc 2.31+. Ver [INSTALLATION.md](../09-operations/INSTALLATION.md) para detalles.

## 2.2. Onboarding (5 pasos, ~5 min)

1. **Bienvenida**: Conoce el lema "The human side of technology".
2. **Privacidad**: 3 viñetas explican local-first, cifrado, consentimiento. **Aceptar para continuar**.
3. **Perfil** (opcional): Nombre, rol tech (Dev, DevOps, Lead, Data, Otro), zona horaria, idioma.
4. **Check-in inicial**: Energía (1-10), emoción principal, foco (1-10), nota libre.
5. **Notificaciones**: Activa/desactiva check-in matutino, pausas, semanal, crisis, proactivas, marketing. Configura "Horas de silencio" (ej. 22:00-08:00).

**¡Listo!** Llegas al **Home**.

---

# 3. Pantalla principal (Home)

```
┌─────────────────────────────────────────┐
│  Buenos días, Alex          ⚙️  🌙      │  ← Saludo + Tema + Config
│  🔋 Energía: 7/10  😊 Enfocado           │  ← Burbuja estado (tap → Check-in)
├─────────────────────────────────────────┤
│  ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│  │ Check-in│ │Conversar│ │ Pausa   │    │  ← Acciones principales
│  │   📝    │ │   💬    │ │  ⏸️     │    │
│  └─────────┘ └─────────┘ └─────────┘    │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│  │Bienestar│ │Reflexión│ │Historial│    │  ← Acciones secundarias
│  │  🏢     │ │  📓     │ │  📈     │    │
│  └─────────┘ └─────────┘ └─────────┘    │
├─────────────────────────────────────────┤
│  📊 Tendencia 7d: ↗️ Energía +1.2        │  ← Sparkline
│  ⏰ Próxima pausa: 10:30 (Respiración)   │  ← Próxima acción
│  💡 Recordatorio: "Bebe agua"            │  ← Micro-hábito
└─────────────────────────────────────────┘
```

**Accesos rápidos (FAB flotante)**: `+` → Nueva conversación.

---

# 4. Check-in emocional

## 4.1. Diario (Push 08:00 configurable / Manual)

1. Tap **Check-in** en Home o notificación.
2. Desliza **Energía** (1=agotado → 10=lleno de energía).
3. Elige **Emoción** principal: 😊 Bien, 😌 Tranquilo, 😰 Ansioso, 😔 Triste, 😤 Frustrado, 😴 Cansado, 😐 Neutro, 😡 Enojado, 🌈 Otro.
3. (Opcional) **Foco** (1-10) + **Nota** (≤ 280 chars).
4. **Guardar** → Insight automático + sugerencia (pausa / conversación / nada).

**Racha**: Días consecutivos con check-in. Se reinicia si saltas un día.

## 4.2. Semanal (Domingos, Push 10:00)

Más profundo: **WHO-5** (5 preguntas bienestar 0-5), **Carga percibida** (1-10), **Horas sueño** media, **Satisfacción trabajo** (1-10).

- Si **WHO-5 ≤ 13** + **Carga ≥ 8** → Activación suave prevención burnout.
- Ver resultados en **Historial → Tendencias**.

---

# 5. Conversación con el asistente

## 5.1. Cómo empezar

Tap **Conversar** → Elige tema o escribe libre:
- 💼 **Estrés laboral** → Deadlines, on-call, deuda técnica, reuniones.
- 🔥 **Burnout** → Agotamiento, cinismo, ineficacia.
- 🧭 **Valores y sentido** → Alineación, micro-pasos.
- 😴 **Sueño** → Insomnio, higiene, ritmos.
- 👥 **Social** → Aislamiento, asertividad, apoyo.
- ✨ **Libre** → Lo que necesites.

## 5.2. Qué hace el asistente

| Paso | Qué hace | Ejemplo |
|------|----------|---------|
| **1. Valida** | Reconoce tu emoción/situación | "Entiendo que el deadline te genere ansiedad. Tiene sentido." |
| **2. Explora** | Pregunta abierta para entender | "¿Qué es lo que más te pesa de esta situación?" |
| **3. Psicoeduca** | Dato breve con fuente | "El estrés crónico mantiene cortisol alto, reduciendo foco (HSE, 2023)." |
| **4. Ofrece** | Cápsula micro-ejercicio (máx 2) | "Tenemos **Respiración 4-7-8** (2:30 min, mindfulness). ¿La probamos?" |
| **5. Respeta** | Si dices no 2 veces → cierra | "Entendido. Aquí estoy para lo que necesites." |

## 5.3. Límites importantes

- ❌ **No diagnostica** (no dice "tienes ansiedad/depresión").
- ❌ **No prescribe** (no dice "toma este fármaco", "haz esta terapia").
- ❌ **No presiona** (tú marcas el ritmo).
- ✅ **Cita fuentes** (CBT, ACT, MSC, Mindfulness, Psicología Positiva).
- ✅ **Deriva a profesional** si detecta riesgo (ver §9).

## 5.4. Acciones siempre visibles en chat

| Botón | Acción |
|-------|--------|
| **Ejercicio ahora** | Abre biblioteca de pausas |
| **Pausa** | Inicia pausa programada inmediata |
| **Ayuda humana** | Recursos crisis + contacto confianza |
| **Salir** | Cierra conversación respetuosamente |

---

# 6. Pausas activas

## 6.1. Programadas (Automáticas)

**Configuración**: Settings → Pausas → Frecuencia (90/120/180 min), Ventana (ej. 09:00-19:00), Días (L-V).

**Notificación push**: "Hora de tu pausa 🧘" → Tap **"Ahora"** / **"10 min"** / **"Saltar"**.

## 6.2. Biblioteca (Manual)

Tap **Pausa ahora** en Home o **Ejercicio ahora** en chat. Filtros: "Tengo 2 min", "Quiero moverme", "Necesito calmarme", "Cuidar vista".

| Cápsula | Duración | Tipo | Para qué |
|---------|----------|------|----------|
| **Respiración 4-7-8** | 2:30 | Audio + Texto | Bajar activación ya |
| **Box Breathing** | 2:00 | Audio + Texto | Ritmo cardiaco coherente |
| **Grounding 5-4-3-2-1** | 3:00 | Audio + Texto | Anclar en presente |
| **Relajación muscular** | 5:00 | Audio + Texto | Tensión física |
| **Movilidad cuello/hombros** | 2:00 | Video + Texto | Postura, contracturas |
| **Estiramiento muñecas** | 1:30 | Video + Texto | RSI, teclado/mouse |
| **Regla 20-20-20** | 0:30 | Texto | Fatiga visual |
| **Check-in energía rápido** | 1:00 | Interactivo | Micro-check-in |
| **Micro-límite "No ahora"** | 2:00 | Texto + Guion | Asertividad |
| **Wind-down 5 min** | 5:00 | Audio | Preparar sueño |

## 6.3. Player inmersivo

- Pantalla completa, sin distracciones.
- Controles: Play/Pausa, Velocidad (0.75x - 1.5x), Subtítulos ON/OFF.
- Al finalizar: **Feedback 1-tap** (👍 Útil / 👎 No útil / 🤔 Complicado).

---

# 7. Bienestar laboral

Tap **Bienestar** en Home → 4 módulos:

| Módulo | Qué incluye | Cápsula clave |
|--------|-------------|---------------|
| **Límites digitales** | Notificaciones, horarios, "No molestar", auto-respuesta | WSA-001 |
| **Carga cognitiva** | Señales sobrecarga, micro-ajustes, Pomodoro adaptado | WSA-002 |
| **Asertividad** | Guiones "No", "Necesito tiempo", "Propongo alternativa" | WSA-003 |
| **Desconexión** | Derecho a desconexión, ritual fin jornada, límites on-call | WSA-004 |

**Acciones ejecutables**: Configurar quiet hours, añadir auto-respuesta (post-MVP), registrar señales carga.

---

# 8. Reflexión personal

## 8.1. Diario guiado (Push 21:00 opcional)

Pregunta rotativa diaria:
- "¿Qué lograste hoy, por pequeño que sea?"
- "¿Por qué estás agradecido/a ahora?"
- "¿Qué aprendiste hoy?"
- "¿Qué intención pones para mañana?"

Escribe → Guardar → Se taggea automáticamente (logro, gratitud, aprendizaje, intención).

## 8.2. Brújula de valores (Mensual / Manual)

3 dominios → Importancia 1-10 → Micro-paso hoy:
- **Trabajo** (ej. "Código limpio", "Mentoring", "Autonomía")
- **Salud** (ej. "Sueño 8h", "Ejercicio 3x/sem", "Pausas")
- **Relaciones** (ej. "Tiempo familia", "Amigos", "Límites")

Resultado: Micro-paso aparece en Home mañana.

## 8.3. Historial y tendencias

Tap **Historial** → Gráficas:
- **Energía**: Línea 7d/30d/90d.
- **Emociones**: Barras apiladas por día.
- **Sueño**: Barras horas.
- **Pausas**: Heatmap calendario (actividad).

**Filtros**: Rango, métrica, emoción específica.

## 8.4. Exportar datos (Para ti / Tu terapeuta / Médico)

Settings → Privacidad → **Exportar PDF** (anónimo) / **Exportar JSON** (completo, cifrado opcional).
- PDF: Gráficas + resumen + **SIN nombre/email** (hash anónimo).
- JSON: Todos tus datos para backup/migración.

---

# 9. Seguridad y modo crisis

## 9.1. Detección automática

El asistente detecta palabras clave de riesgo (ej. "matarme", "suicidio", "no quiero vivir", "hacerme daño") y **activa modo crisis inmediato**.

## 9.2. Qué ves en modo crisis

```
┌────────────────────────────────────────┐
│  🚨 MODO CRISIS ACTIVO                  │
│  Me importa lo que estás pasando.       │
│  No tienes que enfrentarlo solo/a.      │
│                                         │
│  🇪🇸 España: 024 (24h, gratis, confid.) │
│  🇲🇽 México: 800 911 2000 (SAPTEL)      │
│  🇨🇴 Colombia: 106 / 119                │
│  🇦🇷 Argentina: 135 / 0800 999 0091     │
│  🌍 Internacional: findahelpline.com    │
│                                         │
│  ⚠️ Riesgo inminente: LLAMA 112 / 911   │
│                                         │
│  [ Grounding emergencia (TIPP) ]        │
│  [ Llamar a mi contacto de confianza ]  │
└────────────────────────────────────────┘
```

- **Banner no se cierra** hasta que interactúas.
- **Grounding TIPP**: Temperatura (agua fría), Intenso (saltos), Respiración ritmada, Relajación pares.
- **Follow-up**: 24h y 7 días después, check-in suave automático.

## 9.3. Configuración previa (Onboarding / Settings → Seguridad)

- **Contacto de confianza**: Nombre + Teléfono (para "Llamar ahora").
- **Recursos por país**: Se auto-detecta por zona horaria / locale.
- **Plan de seguridad personal**: Pasos escritos por ti para momentos difíciles.

---

# 10. Configuración y privacidad

Tap **⚙️ Configuración** (esquina superior derecha Home).

## 10.1. Perfil
- Nombre, avatar, zona horaria, rol, idioma (ES/EN).

## 10.2. Notificaciones (6 toggles independientes)
| Notificación | Default | Descripción |
|--------------|---------|-------------|
| Check-in matutino | ON | Push 08:00 (configurable) |
| Pausas programadas | ON | Según frecuencia elegida |
| Check-in semanal | ON | Domingo 10:00 |
| Alertas crisis | ON | Siempre (no desactivable) |
| Check-ins proactivos | OFF | Si patrón riesgo detectado |
| Novedades / Tips | OFF | Marketing ligero |

**Horas de silencio**: Rango (ej. 22:00-08:00) → Sin pushes (salvo crisis).

## 10.3. Accesibilidad
- **Tamaño texto**: Pequeño / Normal / Grande / Muy grande (1.0x - 1.5x).
- **Contraste alto**: ON/OFF (WCAG AAA).
- **Reducir movimiento**: ON/OFF (respeta `prefers-reduced-motion`).
- **Voz**: ON/OFF (lee cápsulas en voz alta).
- **Subtítulos**: ON/OFF (cápsulas con audio).

## 10.4. Privacidad y datos
- **Ver uso almacenamiento**: DB, Engram, Modelos, Backups, Logs.
- **Backup cifrado**: Generar `.ghcbackup` + passphrase (keychain OS o manual).
- **Restaurar backup**: Seleccionar archivo → passphrase → componentes.
- **Exportar PDF anónimo**: Para terapeuta/médico.
- **Exportar JSON completo**: Cifrado opcional.
- **Borrar cuenta**: Irreversible. Escribe "BORRAR" + passphrase backup + 2FA.

## 10.5. Modelo LLM (Local)
- **Modelo actual**: `llama3.2:3b-instruct-q4_K_M` (default, ~2 GB).
- **Cambiar**: Lista modelos instalados (Ollama) → `phi3:mini`, `qwen2:1.5b`, `mistral:7b-instruct-q4`.
- **Descargar más**: Settings → Modelos → "Descargar" (requiere WiFi + espacio).

## 10.6. Tema y densidad
- **Tema**: Claro / Oscuro / Sistema / **Discreto** (baja saturación, oculta valores exactos).
- **Densidad**: Compacta / Normal / Cómoda (tamaño tap targets 40/48/56px).

---

# 11. Resolución de problemas (FAQ)

| Problema | Solución rápida |
|----------|-----------------|
| **App no abre** | Reinicia PC. Si persiste: Ver logs en `%LOCALAPPDATA%\GentleHealthCare\logs\` (Win) / `~/Library/Logs/GentleHealthCare/` (Mac) / `~/.local/state/GentleHealthCare/` (Linux). |
| **"Error base de datos"** | Settings → Diagnósticos → "Reiniciar PostgreSQL". Si falla: Restore backup. |
| **Ollama "model not found"** | Settings → Modelos → Descargar `llama3.2:3b-instruct-q4_K_M`. |
| **Notificaciones no llegan** | Windows: Config > Privacidad > Notificaciones ON. Mac: Preferencias > Notificaciones > Gentle Health Care ON. Linux: `notify-send test` verifica `libnotify`. |
| **Lento / mucha RAM** | Settings → Modelo → Cambiar a `phi3:mini` (1.5 GB) o `qwen2:1.5b`. Reinicia app. |
| **Migración fallida** | App detecta → Ofrece restore backup pre-migración automático. |
| **Olvidé passphrase backup** | Si usaste Keychain OS: recupera de Credential Manager / Keychain / libsecret. Si no: **no hay recuperación** (zero-knowledge). Exporta `.ghckey` en Settings → Seguridad para guardar en gestor contraseñas. |

---

# 12. Atajos de teclado (Accesibilidad)

| Acción | Windows/Linux | macOS |
|--------|---------------|-------|
| Abrir Check-in | `Ctrl+1` | `Cmd+1` |
| Abrir Conversación | `Ctrl+2` | `Cmd+2` |
| Pausa ahora | `Ctrl+3` | `Cmd+3` |
| Historial | `Ctrl+4` | `Cmd+4` |
| Configuración | `Ctrl+,` | `Cmd+,` |
| Modo crisis (botón flotante) | `Ctrl+Shift+C` | `Cmd+Shift+C` |
| Saltar al contenido principal | `Tab` (primero) | `Tab` (primero) |
| Cerrar modal / Banner | `Esc` | `Esc` |

---

# 13. Glosario rápido

| Término | Significado |
|---------|-------------|
| **Local-first** | Tus datos viven en tu dispositivo, no en la nube. |
| **Check-in** | Registro rápido de energía, emoción, foco. |
| **Cápsula** | Micro-ejercicio guiado (2-10 min): respiración, movimiento, grounding, etc. |
| **Grounding** | Técnica para anclarte en el presente (ej. 5-4-3-2-1 sentidos). |
| **Burnout** | Síndrome por estrés laboral crónico (OMS CIE-11): agotamiento, cinismo, ineficacia. |
| **WHO-5** | Cuestionario bienestar de 5 preguntas (OMS). Score ≤ 13 = posible malestar. |
| **PHQ-2 / GAD-2** | Screeners breves depresión/ansiedad (2 preguntas cada uno). |
| **Argon2id** | Función derivación claves (KDF) resistente a GPU/ASIC. Usada en backup. |
| **pgcrypto** | Extensión PostgreSQL para cifrado columna a columna. |
| **Zero-knowledge** | La app no conoce tu passphrase; no puede recuperar tus datos por ti. |

---

# 14. Contacto y recursos

| Necesidad | Canal |
|-----------|-------|
| **Bug / Sugerencia** | GitHub Issues: `github.com/gentle-health-care/gentle-health-care/issues` |
| **Soporte técnico** | `support@gentlehealthcare.app` (72h) |
| **Feedback en-app** | Settings → Enviar feedback |
| **Recursos crisis** | Ver §9.2 (siempre visibles en modo crisis) |
| **Documentación técnica** | `docs/` en repositorio / `gentlehealthcare.app/docs` |
| **Código fuente** | `github.com/gentle-health-care/gentle-health-care` (MIT/Apache-2.0) |

---

**Versión del manual**: 0.2 (corresponde a app v0.2.x)  
**Última actualización**: 2025-01-15

---

**Fin del User Manual v0.2 — Borrador para revisión.**