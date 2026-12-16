# GENTLE HEALTH CARE
## Product Requirements Document (PRD)

**Versión:** 1.0
**Estado:** Aprobado para desarrollo
**Documento de referencia:** Paper Fundacional v0.2
**Producto:** Gentle Health Care
**Lema:** The human side of technology.
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermudez

---

> **Fecha**: 2026-12-05  
> **Estado**: Aprobado para desarrollo  
> **Documento rector**: Paper Fundacional v0.2  

---

## 1. Resumen Ejecutivo

### 1.1 Propósito
Gentle Health Care es una aplicación **local-first** de acompañamiento psicoemocional diseñada específicamente para profesionales del sector tecnológico. Proporciona un espacio privado, seguro y respetuoso para el autoregistro emocional, seguimiento de estrés, pausas activas, apoyo conversacional y prevención de burnout.

### 1.2 Alcance del MVP (Fase 1-2)
- **Core Domain** (✅ Completado): Value Objects, Branded IDs, Result<T,E>, Domain Models, Events, Repositories, Services, Tests
- **Desktop App** (🚧 En progreso): Tauri v2 + React/TypeScript + SQLite
- **Voice Integration**: Whisper.cpp (STT) + Piper (TTS) local
- **Privacy**: Engram (memoria contextual) + PostgreSQL local (datos sensibles)

### 1.3 Fuera de Alcance (Post-MVP)
- Modalidad empresarial/equipos
- Sincronización cloud/nube
- Integración con calendarios externos
- IA generativa para diagnósticos (prohibido por fundación)

---

## 2. Requisitos Funcionales

### RF-01: Emotional Check-in (Prioridad: CRÍTICA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-01.1 | Registro de estado emocional | 5 opciones: very_low, low, neutral, good, very_good |
| RF-01.2 | Nivel de energía | Slider 1-10, validación numérica |
| RF-01.3 | Nivel de estrés | Slider 1-10, validación numérica |
| RF-01.4 | Etiquetas opcionales | Múltiples, autocompletado, max 10 |
| RF-01.5 | Nota libre | Texto libre, máx 500 chars |
| RF-01.6 | Programación automática | Configurable por hora/días laborales |
| RF-01.7 | Omitir sin consecuencias | Botón "Omitir", sin notificaciones punitivas |
| RF-01.8 | Modalidad voz/texto | STT local + input texto |

**Reglas de Negocio**:
- Check-in matutino programable (default: 08:00-09:30)
- Check-out vespertino opcional (default: 18:00-19:30)
- No notificaciones punitivas por omitir
- Validación: energía y estrés obligatorios 1-10

### RF-02: Stress Monitor (Prioridad: ALTA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-02.1 | Registro puntual estrés | Nivel 1-10 + triggers + contexto |
| RF-02.2 | Vista histórica | Gráficos 7/30 días (Recharts) |
| RF-02.3 | Tendencias | Cálculo automático tendencia 7d/30d |
| RF-02.4 | Triggers frecuentes | Top 5 triggers con frecuencia |
| RF-02.5 | Exportación | CSV/JSON con metadatos |
| RF-02.6 | Alertas umbral | Configurable (≥7 default) |

**Reglas de Negocio**:
- Stress level validado 1-10
- Triggers: array strings, max 5 por registro
- Contexto: texto libre opcional máx 200 chars

### RF-03: Active Breaks (Prioridad: ALTA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-03.1 | Tipos de pausa | micro(1-5'), short(5-15'), long(15-60'), custom |
| RF-03.2 | Guías por tipo | Contenido específico por tipo |
| RF-03.3 | Timer visual/voz | Countdown + guía voz/visual |
| RF-03.3 | Recordatorios | Configurables (intervalo, horas laborales) |
| RF-03.4 | Pausa activa ahora | Inicio inmediato desde dashboard |
| RF-03.5 | Historial pausas | Lista con fecha, tipo, duración, completada |
| RF-03.6 | Pausa activa única | Solo una activa por usuario |

**Contenido por Tipo de Pausa**:
- **Micro (1-5')**: Respiración 4-7-8, estiramiento cuello, grounding 5-4-3-2-1
- **Short (5-15')**: Caminata, estiramiento completo, café consciente, ojos 20-20-20
- **Long (15-60')**: Almuerzo consciente, siesta 20', caminata exterior, ejercicio ligero

### RF-04: Emotional Companion (Prioridad: ALTA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-04.1 | Chat textual | Input texto + envío Enter, historia scrollable |
| RF-04.2 | Respuestas empáticas | Validación emocional + pregunta abierta |
| RF-04.3 | Detección frustración | Keywords + offer opciones (charlar/ejercicio/pausa/humano) |
| RF-04.4 | Ejercicios integrados | Respiración, reestructuración, autocompasión |
| RF-04.5 | Historial conversaciones | Scroll infinito, búsqueda, exportar |
| RF-04.6 | Modo voz | STT → LLM → TTS pipeline |

**Reglas de Comportamiento**:
- Nunca diagnosticar ni juzgar
- Siempre validar emoción antes de sugerir
- Ofrecer opciones, nunca imponer
- Escalar a humano si detecta riesgo (ver RF-08)

- No almacenar en Engram (solo PostgreSQL cifrado)

### RF-05: Impostor Support (Prioridad: MEDIA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-05.1 | 4 tipos ejercicios | Reencuadre, Evidencias, Fortalezas, Mentalidad crecimiento |
| RF-05.2 | Un ejercicio activo | Solo uno incompleto por tipo a la vez |
| RF-05.3 | Guía estructurada | Pasos definidos por tipo |
| RF-05.4 | Registro logros | Para ejercicio evidencias |
| RF-05.5 | Historial completados | Lista con fecha, tipo, estado |

### RF-06: Creative Reflection (Prioridad: MEDIA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-06.1 | 5 tipos reflexión | Gratitud, Logro, Desafío, Aprendizaje, Libre |
| RF-06.2 | Prompts guiados | Preguntas específicas por tipo |
| RF-06.3 | Filtrado por tipo | Vista filtrada por tipo |
| RF-06.3 | Exportación | Markdown/PDF |

### RF-07: Voice Companion (Prioridad: MEDIA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-07.1 | STT Local | Whisper.cpp (base model ~142MB) |
| RF-07.2 | TTS Local | Piper (voz Carlos es-ES ~50MB) |
| RF-07.3 | Activación manual | Botón 🎤 + palabra clave "Hey Gentle" |
| RF-07.3 | Pipeline STT→LLM→TTS | Latencia < 3s end-to-end |
| RF-07.4 | Configuración voz | Voz, velocidad (0.5-2.0x), volumen |
| RF-07.5 | Transcripciones | Opcionales, cifradas, retención configurable |
| RF-07.6 | Privacidad audio | Indicador visual, sin grabación permanente |

### RF-08: Burnout Prevention (Prioridad: CRÍTICA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-08.1 | Evaluación riesgo | Algoritmo 5 indicadores + score 0-100 |
| RF-08.2 | 5 indicadores | Energía baja, Estrés alto, Emoción muy baja, Emoción baja, Estrés sostenido |
| RF-08.3 | 4 Niveles riesgo | Bajo (0-29), Moderado (30-49), Alto (50-69), Crítico (70-100) |
| RF-08.4 | Acciones recomendadas | Específicas por indicador activo |
| RF-08.5 | Protocolo seguridad | Detección riesgo → protocolo escalamiento |
| RF-08.6 | No diagnóstico | Nunca afirmar "tienes burnout", solo "señales compatibles" |

**Algoritmo de Riesgo**:
```
Score = Σ(peso_i * indicador_i)
- Energía baja (≤3): 25 pts
- Estrés alto (≥7): 25 pts
- Emoción muy_baja: 20 pts
- Emoción baja: 15 pts
- Estrés sostenido (≥3 días ≥7 en 7d): 20 pts

Niveles:
- Bajo: 0-29
- Moderado: 30-49
- Alto: 50-69
- Crítico: 70-100
```

### RF-09: Configuración y Privacidad (Prioridad: ALTA)

| ID | Requisito | Criterio de Aceptación |
|---|---|---|
| RF-09.1 | Horario laboral | Inicio/fin, días laborales, zona horaria |
| RF-09.2 | Check-in/out | Horarios, habilitado/deshabilitado |
| RF-09.3 | Pausas | Intervalo, tipos habilitados, duración default |
| RF-09.4 | Notificaciones | Habilitadas/deshabilitadas, horarios silencio |
| RF-09.5 | Modalidad | Texto / Voz / Ambas |
| RF-09.6 | Engram | Conectar/desconectar, ver memoria, limpiar |
| RF-09.7 | PostgreSQL | Ver estado, exportar, eliminar, retención |
| RF-09.8 | Eliminación verificable | Botón "Eliminar todo" + certificado SHA-256 |
| RF-09.9 | Voz | STT/TTS config, palabra clave, retención transcripciones |
| RF-09.10 | Accesibilidad | Tema, tamaño texto, contraste, motion reduction |

---

## 3. Requisitos No Funcionales

### 3.1 Rendimiento

| Métrica | Objetivo |
|---|---|
| Cold start (Tauri) | < 2s |
| Check-in submit | < 200ms |
| Chat response (local LLM) | < 3s |
| Voice pipeline (STT→LLM→TTS) | < 3s end-to-end |
| Dashboard load | < 500ms |
| Bundle size (Tauri) | < 50MB |

### 3.2 Seguridad y Privacidad

| Requisito | Implementación |
|---|---|
| Cifrado en reposo | AES-256 PostgreSQL (SQLCipher) |
| Cifrado en tránsito | TLS 1.3 (si hay sync futuro) |
| Claves derivación | Argon2id (PBKDF2 fallback) |
| Engram | Solo preferencias, sin datos emocionales |
| PostgreSQL | Solo datos emocionales, cifrado AES-256 |
| Eliminación | Verificable SHA-256 + certificado |
| Telemetría | CERO (opt-in explícito si futuro) |

### 3.3 Accesibilidad (WCAG 2.2 AA)

| Criterio | Implementación |
|---|---|
| Contraste | 4.5:1 normal, 3:1 large (ambos temas) |
| Navegación teclado | Tab order lógico, focus visible 2px |
| Screen readers | ARIA labels, landmarks, headings |
| Zoom 200% | Sin pérdida funcionalidad |
| High contrast | Modo nativo soportado |
| Reduced motion | Respeta prefers-reduced-motion |
| Subtítulos | En voz, opcionales |

### 3.4 Compatibilidad

| Plataforma | Soporte |
|---|---|
| Linux (x64, ARM64) | ✅ Nativo Tauri |
| macOS (Intel, Apple Silicon) | ✅ Nativo Tauri |
| Windows 10/11 (x64, ARM64) | ✅ Nativo Tauri |

### 3.5 Calidad de Código

| Métrica | Umbral |
|---|---|
| TypeScript strict | ✅ Sin errores |
| Test coverage | > 80% (core domain) |
| Biome lint | 0 warnings, 0 errors |
| TypeScript strict mode | ✅ |

---

## 4. Arquitectura Técnica

### 4.1 Stack Tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| **Frontend** | React 18 + TypeScript 5.8 | 18.2 / 5.8 |
| **Build** | Vite 5 + SWC | 5.x |
| **Desktop** | Tauri v2 | 2.0 |
| **Backend (Rust)** | Tauri v2 + SQLx + SQLCipher | 2.0 / 0.7 |
| **Database** | SQLite + SQLCipher (AES-256) | 3.45 / 4.5 |
| **State** | Zustand + Immer | 4.x |
| **Routing** | React Router v6 | 6.20 |
| **Charts** | Recharts | 2.12 |
| **Forms** | React Hook Form + Zod | 7.5 / 3.22 |
| **UI Primitives** | Radix UI + Tailwind CSS | 1.0 / 3.4 |
| **Testing** | Vitest + React Testing Library | 4.1 / 14.2 |
| **Voice STT** | Whisper.cpp (base) | 1.6 |
| **Voice TTS** | Piper (es-ES Carlos) | 1.0 |

### 4.2 Estructura de Base de Datos (SQLite + SQLCipher)

```sql
-- Users & Preferences
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  email TEXT UNIQUE,
  preferences_json TEXT NOT NULL, -- JSON cifrado
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Emotional Check-ins
CREATE TABLE check_ins (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  emotional_state TEXT NOT NULL CHECK(emotional_state IN ('very_low','low','neutral','good','very_good')),
  energy_level INTEGER NOT NULL CHECK(energy_level BETWEEN 1 AND 10),
  stress_level INTEGER NOT NULL CHECK(stress_level BETWEEN 1 AND 10),
  tags TEXT, -- JSON array
  notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Stress Logs
CREATE TABLE stress_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 10),
  triggers TEXT, -- JSON array
  context TEXT,
  created_at INTEGER NOT NULL
);

-- Break Sessions
CREATE TABLE break_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  break_type TEXT NOT NULL CHECK(break_type IN ('micro','short','long','custom')),
  duration_minutes INTEGER NOT NULL CHECK(duration_minutes > 0),
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  completed BOOLEAN NOT NULL DEFAULT 0
);

-- Impostor Exercises
CREATE TABLE impostor_exercises (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  exercise_type TEXT NOT NULL CHECK(exercise_type IN ('reframing','evidence_log','strengths_inventory','growth_mindset')),
  prompt TEXT NOT NULL,
  response TEXT,
  completed BOOLEAN NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);

-- Reflections
CREATE TABLE reflections (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK(type IN ('gratitude','achievement','challenge','learning','free_form')),
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- Burnout Assessments
CREATE TABLE burnout_assessments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  risk_level TEXT NOT NULL CHECK(risk_level IN ('low','moderate','high','critical')),
  score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100),
  indicators_json TEXT NOT NULL, -- JSON
  recommended_actions_json TEXT NOT NULL, -- JSON
  assessed_at INTEGER NOT NULL
);

-- Conversations (cifrados)
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  messages_json TEXT NOT NULL, -- JSON cifrado
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Impostor Exercises (completed)
CREATE TABLE impostor_exercise_completions (
  exercise_id TEXT PRIMARY KEY REFERENCES impostor_exercises(id),
  response TEXT NOT NULL,
  completed_at INTEGER NOT NULL
);

-- Indices
CREATE INDEX idx_check_ins_user_date ON check_ins(user_id, created_at);
CREATE INDEX idx_stress_logs_user_date ON stress_logs(user_id, created_at);
CREATE INDEX idx_break_sessions_user ON break_sessions(user_id);
CREATE INDEX idx_impostor_exercises_user ON impostor_exercises(user_id);
CREATE INDEX idx_reflections_user ON reflections(user_id);
CREATE INDEX idx_burnout_user_date ON burnout_assessments(user_id, assessed_at);
CREATE INDEX idx_conversations_user ON conversations(user_id);
```

### 4.3 Estructura de Carpetas (Frontend)

```
src/
├── components/
│   ├── ui/                          # Primitivas (Button, Input, Card, Modal, Toast, Tooltip, Slider, Avatar, Badge, Tabs, Tooltip, Dropdown, Tooltip)
│   ├── domain/                      # Componentes de dominio
│   │   ├── checkin/
│   │   │   ├── CheckinModal.tsx
│   │   │   ├── CheckinForm.tsx
│   │   │   ├── EmotionalStateSelector.tsx
│   │   │   ├── EnergySlider.tsx
│   │   │   ├── StressSlider.tsx
│   │   │   └── TagInput.tsx
│   │   ├── stress/
│   │   │   ├── StressChart.tsx
│   │   │   ├── StressTrends.tsx
│   │   │   ├── StressLogForm.tsx
│   │   │   └── StressMonitor.tsx
│   │   ├── breaks/
│   │   │   ├── BreakCard.tsx
│   │   │   ├── BreakTimer.tsx
│   │   │   ├── BreakLibrary.tsx
│   │   │   ├── BreakHistory.tsx
│   │   │   └── BreakReminder.tsx
│   │   ├── companion/
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── Composer.tsx
│   │   │   ├── ImpostorSupport.tsx
│   │   │   │   ├── ExerciseCard.tsx
│   │   │   │   ├── ExerciseFlow.tsx
│   │   │   │   └── EvidenceLog.tsx
│   │   │   ├── CreativeReflection.tsx
│   │   │   │   ├── ReflectionTypeSelector.tsx
│   │   │   │   ├── PromptCard.tsx
│   │   │   │   └── ReflectionForm.tsx
│   │   │   └── VoiceComposer.tsx
│   │   ├── burnout/
│   │   │   ├── RiskAssessment.tsx
│   │   │   ├── RiskIndicator.tsx
│   │   │   ├── RiskActions.tsx
│   │   │   ├── PreventionPlan.tsx
│   │   │   └── SafetyProtocol.tsx
│   │   └── voice/
│   │       ├── VoiceButton.tsx
│   │       ├── VoiceVisualizer.tsx
│   │       ├── VoiceSettings.tsx
│   │       └── TranscriptViewer.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── BottomNav.tsx
│   │   ├── TopBar.tsx
│   │   ├── PageContainer.tsx
│   │   └── PageTransition.tsx
│   └── feedback/
│       ├── Toast.tsx
│       ├── Tooltip.tsx
│       ├── LoadingSkeleton.tsx
│       ├── EmptyState.tsx
│       ├── ConfirmDialog.tsx
│       └── ProgressRing.tsx
├── hooks/
│   ├── domain/
│   │   ├── useCheckin.ts
│   │   ├── useStress.ts
│   │   ├── useBreaks.ts
│   │   ├── useCompanion.ts
│   │   ├── useImpostor.ts
│   │   ├── useReflection.ts
│   │   ├── useBurnout.ts
│   │   └── useVoice.ts
│   ├── ui/
│   │   ├── useToast.ts
│   │   ├── useModal.ts
│   │   ├── useTooltip.ts
│   │   ├── useLocalStorage.ts
│   │   └── useMediaQuery.ts
│   └── voice/
│       ├── useSTT.ts
│       ├── useTTS.ts
│       └── useVoicePipeline.ts
├── stores/
│   ├── checkinStore.ts
│   ├── stressStore.ts
│   ├── breaksStore.ts
│   ├── companionStore.ts
│   ├── impostorStore.ts
│   ├── reflectionStore.ts
│   ├── burnoutStore.ts
│   ├── voiceStore.ts
│   ├── settingsStore.ts
│   └── userStore.ts
├── services/
│   ├── storage/
│   │   ├── sqlite.ts
│   │   ├── encryption.ts
│   │   ├── migrations.ts
│   │   └── repositories/
│   │       ├── checkinRepository.ts
│   │       ├── stressRepository.ts
│   │       ├── breaksRepository.ts
│   │       ├── userRepository.ts
│   │       ├── impostorRepository.ts
│   │       ├── reflectionRepository.ts
│   │       ├── burnoutRepository.ts
│   │       └── conversationRepository.ts
│   ├── voice/
│   │   ├── stt.ts
│   │   ├── tts.ts
│   │   └── pipeline.ts
│   ├── notifications.ts
│   ├── export.ts
│   └── crypto.ts
├── types/
│   ├── domain.ts
│   ├── api.ts
│   ├── ui.ts
│   └── voice.ts
├── utils/
│   ├── date.ts
│   ├── format.ts
│   ├── validation.ts
│   ├── constants.ts
│   └── helpers.ts
└── pages/
    ├── Dashboard.tsx
    ├── CheckinPage.tsx
    ├── StressMonitorPage.tsx
    ├── BreaksPage.tsx
    ├── CompanionPage.tsx
    ├── BurnoutPreventionPage.tsx
    ├── SettingsPage.tsx
    └── VoicePage.tsx
```

---

## 5. APIs y Contratos

### 5.1 Tauri Commands (Rust ↔ TypeScript)

```rust
// src-tauri/src/commands.rs

// Check-in
#[tauri::command]
async fn create_checkin(data: CreateCheckinInput) -> Result<Checkin, String>;

#[tauri::command]
async fn get_checkin(id: String) -> Result<Option<Checkin>, String>;

#[tauri::command]
async fn get_checkins_by_user(user_id: String, start: i64, end: i64) -> Result<Vec<Checkin>, String>;

#[tauri::command]
async fn update_checkin(id: String, data: UpdateCheckinInput) -> Result<Checkin, String>;

#[tauri::command]
async fn delete_checkin(id: String) -> Result<(), String>;

// Stress
#[tauri::command]
async fn create_stress_log(data: CreateStressLogInput) -> Result<StressLog, String>;

#[tauri::command]
async fn get_stress_logs(user_id: String, start: i64, end: i64) -> Result<Vec<StressLog>, String>;

#[tauri::command]
async fn get_stress_trends(user_id: String, days: i32) -> Result<StressTrends, String>;

// Breaks
#[tauri::command]
async fn start_break(data: StartBreakInput) -> Result<BreakSession, String>;

#[tauri::command]
async fn complete_break(id: String) -> Result<BreakSession, String>;

#[tauri::command]
async fn get_active_break(user_id: String) -> Result<Option<BreakSession>, String>;

#[tauri::command]
async fn get_breaks(user_id: String, start: i64, end: i64) -> Result<Vec<BreakSession>, String>;

// Companion
#[tauri::command]
async fn send_message(user_id: String, message: String) -> Result<CompanionResponse, String>;

#[tauri::command]
async fn get_conversations(user_id: String, limit: i32) -> Result<Vec<Conversation>, String>;

// Voice
#[tauri::command]
async fn transcribe_audio(audio_data: Vec<u8>) -> Result<String, String>;

#[tauri::command]
async fn synthesize_speech(text: String, voice: String, speed: f32) -> Result<Vec<u8>, String>;

// Burnout
#[tauri::command]
async fn assess_burnout_risk(user_id: String) -> Result<BurnoutAssessment, String>;

#[tauri::command]
async fn get_burnout_prevention_plan(user_id: String) -> Result<PreventionPlan, String>;

// Settings
#[tauri::command]
async fn get_settings(user_id: String) -> Result<UserSettings, String>;

#[tauri::command]
async fn update_settings(user_id: String, settings: Partial<UserSettings>) -> Result<UserSettings, String>;

#[tauri::command]
async fn export_data(user_id: String) -> Result<String, String>;

#[tauri::command]
async fn delete_all_data(user_id: String) -> Result<DeletionCertificate, String>;
```

### 5.2 Tipos TypeScript Compartidos

```typescript
// packages/shared/types/index.ts

// Core Domain Types
export type EmotionalState = 'very_low' | 'low' | 'neutral' | 'good' | 'very_good';
export type EnergyLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type StressLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type BreakType = 'micro' | 'short' | 'long' | 'custom';
export type ImpostorExerciseType = 'reframing' | 'evidence_log' | 'strengths_inventory' | 'growth_mindset';
export type ReflectionType = 'gratitude' | 'achievement' | 'challenge' | 'learning' | 'free_form';
export type BurnoutRiskLevel = 'low' | 'moderate' | 'high' | 'critical';

// Branded IDs
export type Brand<T, TBrand> = T & { readonly __brand: TBrand };
export type UserId = Brand<string, 'UserId'>;
export type CheckInId = Brand<string, 'CheckInId'>;
export type StressId = Brand<string, 'StressId'>;
export type SessionId = Brand<string, 'SessionId'>;
export type ExerciseId = Brand<string, 'ExerciseId'>;
export type ReflectionId = Brand<string, 'ReflectionId'>;
export type BreakSessionId = Brand<string, 'BreakSessionId'>;
export type ImpostorExerciseId = Brand<string, 'ImpostorExerciseId'>;

// Result Type (Railway-oriented)
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

// Domain Models
export interface UserPreferences {
  language: 'es' | 'en';
  timezone: string;
  workHoursStart: string; // HH:mm
  workHoursEnd: string;
  breakRemindersEnabled: boolean;
  breakIntervalMinutes: number;
  stressTrackingEnabled: boolean;
  impostorSupportEnabled: boolean;
  reflectionPromptsEnabled: boolean;
  burnoutMonitoringEnabled: boolean;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface UserProfile {
  id: UserId;
  displayName: string;
  email: string | null;
  preferences: UserPreferences;
  createdAt: number;
  updatedAt: number;
}

export interface CheckIn {
  id: CheckInId;
  userId: UserId;
  emotionalState: EmotionalState;
  energyLevel: EnergyLevel;
  stressLevel: StressLevel;
  tags: readonly string[];
  notes: string | null;
  createdAt: number;
  updatedAt: number;
}

// ... (resto de tipos)
```

---

## 6. Testing Strategy

### 6.1 Pirámide de Tests

```
                    ┌─────────────┐
                    │   E2E (5%)  │  Tauri + Playwright (critical paths)
                   ┌───────────────┐
                  ┌─────────────────┐
                 ┌───────────────────┐
                ┌─────────────────────┐
               ┌───────────────────────┐
              ┌─────────────────────────┐
             ┌───────────────────────────┐
            ┌─────────────────────────────┐
           ┌───────────────────────────────┐
          ┌─────────────────────────────────┐
         ┌───────────────────────────────────┐
        ┌─────────────────────────────────────┐
       ┌───────────────────────────────────────┐
      ┌─────────────────────────────────────────┐
     ┌───────────────────────────────────────────┐
    ┌─────────────────────────────────────────────┐
   ┌───────────────────────────────────────────────┐
  ┌─────────────────────────────────────────────────┐
 ┌───────────────────────────────────────────────────┐
└─────────────────────────────────────────────────────┘
  Unit Tests (85%)          Integration (10%)    E2E (5%)
```

### 6.2 Cobertura Requerida

| Capa | Cobertura Mínima | Herramienta |
|---|---|---|
| Domain (core) | 95% | Vitest |
| Services | 90% | Vitest |
| Hooks | 85% | Vitest + RTL |
| Components | 80% | Vitest + RTL |
| Stores | 85% | Vitest |
| Services (Rust) | 90% | cargo test |
| E2E Critical Paths | 5 paths | Playwright |

### 6.3 Casos de Test Críticos

```typescript
// Core Domain Tests
describe('Value Objects', () => {
  test('EmotionalState valida solo 5 estados permitidos', () => {});
  test('EnergyLevel rechaza <1 y >10', () => {});
  test('StressLevel valida rango 1-10', () => {});
  test('BreakType solo 4 tipos', () => {});
});

describe('Branded IDs', () => {
  test('UserId no se puede asignar a CheckInId', () => {});
  test('IdFactory crea IDs válidos', () => {});
  test('Brand se preserva en funciones', () => {});
});

describe('Result<T,E>', () => {
  test('ok() crea success', () => {});
  test('err() crea failure', () => {});
  test('map() transforma valor', () => {});
  test('flatMap() encadena', () => {});
  test('unwrap() lanza en error', () => {});
  test('combine() falla rápido', () => {});
});

// Service Tests
describe('UserService', () => {
  test('create() usuario válido con defaults', () => {});
  test('create() rechaza email duplicado', () => {});
  test('updatePreferences() actualiza parcial', () => {});
});

describe('CheckInService', () => {
  test('create() valida emotionalState', () => {});
  test('create() rechaza energyLevel >10', () => {});
  test('create() rechaza stressLevel <1', () => {});
  test('update() actualiza campos parciales', () => {});
});

describe('BurnoutPreventionService', () => {
  test('assessBurnoutRisk() calcula score correctamente', () => {});
  test('Nivel crítico con score ≥70', () => {});
  test('Acciones específicas por indicador', () => {});
});
```

---

## 7. CI/CD Pipeline

### 7.1 GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml (ya implementado y GREEN)

# Jobs:
# 1. ci/lint-typecheck (10 min)
#    - biome check --error-on-warnings
#    - tsc --noEmit --project tsconfig.base.json
#
# 2. ci/unit-tests (10 min)
#    - bun test --run --coverage
#    - Coverage threshold: 80% core, 70% total
#
# 3. ci/docs-validation
#    - Metadata validation
#    - Mermaid syntax
#    - ADR format
#
# 3. ci/pr-size (≤400 lines)
#    - Fail si >400 líneas (excepto cohesivos)
```

### 7.2 Release Pipeline

```yaml
# .github/workflows/release.yml
on:
  push:
    tags: ['v*']

jobs:
  build-tauri:
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    steps:
      - Build Tauri (matrix OS)
      - Sign (macOS/Windows)
      - Upload artifacts
  release:
    needs: build-tauri
    Create GitHub Release
    Upload binaries
    Generate checksums
```

---

## 8. Métricas y Monitoreo

### 8.1 KPIs de Producto

| Métrica | Target | Fuente |
|---|---|---|
| Daily Active Users | > 100 (mes 3) | Local analytics |
| Check-in completion rate | > 70% | Local storage |
| Day 7 retention | > 40% | Cohort analysis |
| Day 30 retention | > 25% | Cohort analysis |
| Break adoption | > 50% | Breaks completed/suggested |
| Voice adoption | > 20% | Voice sessions/total |
| Burnout prevention triggered | > 10% at-risk | Risk assessments |
| NPS | > 50 | In-app survey |

### 8.2 Health Checks (Runtime)

```typescript
// Health check endpoint (Tauri command)
interface HealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    database: { status: 'up' | 'down'; latency_ms: number };
    voice_stt: { status: 'up' | 'down'; model_loaded: boolean };
    voice_tts: { status: 'up' | 'down'; voice_loaded: boolean };
    engram: { status: 'connected' | 'disconnected' };
    storage: { free_space_gb: number; encrypted: boolean };
  };
  version: string;
  uptime_seconds: number;
}
```

---

## 9. Riesgos y Mitigación

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Modelos voz no cargan en ARM | Media | Alto | Test CI en ARM, fallback textual |
| SQLite corruption | Baja | Crítico | SQLCipher + backups automáticos |
| Engram no disponible | Media | Medio | Fallback a localStorage cifrado |
| LLM local muy lento | Media | Alto | Modelo cuantizado, timeout 5s |
| Permisos micrófono denegados | Alta | Medio | Fallback textual elegante |
| SQLCipher performance | Baja | Medio | WAL mode, índices optimizados |
| Memoria Engram crece | Media | Medio | Limpieza automática, TTL config |

---

## 10. Plan de Entrega

### Sprint 1-2 (Semanas 1-2): Foundation + Check-in MVP
- [x] Setup Tauri + React + TypeScript + Tailwind
- [x] Design System + Theme Provider
- [x] Componentes base (Button, Input, Card, Modal, Toast)
- [ ] Layout principal (Sidebar + Bottom Nav responsive)
- [ ] Check-in Flow completo (MVP)

### Sprint 3-4 (Semanas 3-4): Stress + Breaks
- [ ] Stress Monitor + Gráficos (Recharts)
- [ ] Break System + Notificaciones Tauri nativas
- [ ] Persistencia SQLite + SQLCipher

### Sprint 5-6 (Semanas 5-6): Companion + Voice
- [ ] Companion Chat + Impostor Support
- [ ] Creative Reflection
- [ ] Voice Integration (Whisper.cpp + Piper)

### Sprint 7-8 (Semanas 7-8): Burnout + Polish
- [ ] Burnout Prevention + Risk Assessment
- [ ] Privacy Settings + Engram/PostgreSQL
- [ ] Testing + Accesibilidad + Polish

### Sprint 9 (Semana 9): Release
- [ ] Build Tauri (Linux/macOS/Windows)
- [ ] Sign + Notarize
- [ ] Release v1.0.0

---

## 11. Anexos

### 11.1 Glosario Técnico

| Término | Definición |
|---|---|
| **Local-first** | Procesamiento y almacenamiento prioritariamente en dispositivo |
| **Railway-oriented** | Patrón Result<T,E> para manejo de errores sin excepciones |
| **Branded ID** | Tipo nominal TypeScript para IDs type-safe |
| **Engram** | Motor memoria contextual (preferencias, no datos clínicos) |
| **SQLCipher** | SQLite con cifrado AES-256 transparente |
| **STT** | Speech-to-Text (reconocimiento voz) |
| **TTS** | Text-to-Speech (síntesis voz) |
| **RAG** | Retrieval-Augmented Generation |
| **WCAG 2.2 AA** | Estándar accesibilidad web |

---

## 12. Firmas y Aprobación

| Rol | Nombre | Firma | Fecha |
|---|---|---|---|
| Product Owner | | | |
| Tech Lead | | | |
| Security Review | | | |
| Privacy Officer | | | |
| Clinical Safety | | | |

---

**Documento**: PRD Technical v1.0  
**Basado en**: Paper Fundacional v0.2  
**Estado**: **APROBADO PARA DESARROLLO**  
**Próxima revisión**: Sprint 3 Review

---

*Este PRD es un documento vivo. Actualizaciones menores no requieren re-aprobación. Cambios de alcance requieren re-aprobación del Product Owner y Tech Lead.*
---

**Fin del PRD v0.10 — Aprobado para desarrollo.**
