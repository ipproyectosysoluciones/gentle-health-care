> **Versión:** 0.1 · **Estado:** Activo · **Documento de referencia:** GENTLE_HEALTH_CARE_v0.3 · **Producto:** Gentle Health Care · **Lema:** Acompañamiento emocional local-first · **Autor:** Bladimir

# GENTLE HEALTH CARE v0.3

## 1. Resumen ejecutivo

Gentle Health Care nace de una necesidad que suele pasar inadvertida dentro del sector tecnológico: el bienestar psicológico de las personas que trabajan diariamente con sistemas, código, infraestructura, datos y tecnología.

Desarrolladores, programadores, analistas de sistemas, ingenieros, administradores de infraestructura, especialistas en ciberseguridad y otros profesionales TI trabajan frecuentemente bajo condiciones de presión, exigencia cognitiva, incertidumbre, plazos ajustados y responsabilidad técnica.

Estas condiciones pueden contribuir al estrés laboral, frustración, agotamiento, inseguridad profesional, dificultades de concentración y síndrome del impostor.

Gentle Health Care propone una nueva forma de acompañamiento mediante un asistente digital especializado en bienestar psicoemocional y salud laboral.

Su propósito no es escribir código, resolver problemas técnicos ni incrementar la productividad. Su propósito es **acompañar a la persona que está detrás de la tecnología**.

El producto permitirá:
- Mantener conversaciones voluntarias con un asistente empático
- Realizar registros emocionales estructurados
- Identificar tendencias personales de estrés y burnout
- Sugerir pausas activas y ejercicios de respiración
- Promover hábitos saludables y ofrecer orientación psicoeducativa
- Proporcionar ejercicios psicológicos breves (reencuadre, registro de evidencias, inventario de fortalezas, mentalidad de crecimiento), previamente definidos y revisados por profesionales

Una de sus áreas prioritarias será la **prevención y el reconocimiento temprano de señales relacionadas con el estrés laboral y el síndrome de burnout**.

La aplicación tendrá identidad propia y funcionamiento **prioritariamente local** (local-first). Se ejecuta como aplicación Tauri (Rust + React) con sidecars embebidos, y puede integrarse opcionalmente con Gentle Dot como entorno de ejecución compartido.

**Arquitectura v0.3: Separación estricta de responsabilidades**

| Capa | Tecnología | Responsabilidad |
|------|------------|-----------------|
| **Frontend** | React 18 + Tailwind 4 + Tauri 2 | UI de acompañamiento, dashboards, ejercicios |
| **Backend Tauri** | Rust (Tauri commands) | Orquestación, sidecars, API nativa |
| **Sidecar Psicología** | `engram-psychology` (Go) | **Knowledge Base dominio**: embeddings, vector search, hybrid RAG, modelos clínicos |
| **Memoria Agente** | Engram (Go, SQLite+FTS5) | Memoria conversacional, session summaries, contexto agente |
| **LLM Local** | Ollama (sidecar) | Inferencia de modelos locales (llama3, phi3, etc.) |

**Principios innegociables**: Privacidad, consentimiento, seguridad psicológica, autonomía del usuario. **Cero datos salen del dispositivo**.

---

## Cambios Principales v0.2 → v0.3

| Componente | v0.2 | v0.3 (Actual) |
|------------|------|---------------|
| **Base de datos principal** | PostgreSQL + pgvector | **Eliminado** → Sidecar `engram-psychology` (BadgerDB + HNSW + BM25) |
| **Búsqueda semántica / RAG** | RAG externo (LangChain) | **Sidecar nativo**: Vector (HNSW) + BM25 + RRF = RAG unificado |
| **Embeddings** | API externa (OpenAI) | **ONNX Runtime local** (multilingual-e5-base — int8 local / fp32 VPS) |
| **Memoria conversacional** | PostgreSQL | **Engram upstream** (SQLite + FTS5) — *solo memoria de agente* |
| **Monitoreo (Prometheus/Grafana)** | ✅ Incluido | **❌ Eliminado** — Health checks internos vía sidecar |
| **Dependencias externas** | PostgreSQL, Redis, Elasticsearch | **Cero** — Todo embebido en sidecars |

> **Clave v0.3**: **No hay un "Engram unificado" que haga todo**. Hay **dos motores especializados**:
> - **Engram upstream** = Memoria de agente (sesiones, prompts, observaciones, topic_keys)
> - **engram-psychology (sidecar)** = Knowledge Base clínica (embeddings, vector search, hybrid RAG, modelos `RegistroEmocional`, `EjercicioPsicologico`, `PatronBurnout`)

---

## Arquitectura v0.3: Sidecars Especializados

```mermaid
graph TB
    subgraph "Gentle Health Care App (Tauri)"
        UI[React Frontend\nDashboard, Ejercicios, Chat, Settings]
        Tauri[Tauri Backend\nCommands + Sidecar Manager]
    end

    subgraph "Sidecars (Procesos embebidos)"
        Psych[engram-psychology\n:7438\n• ONNX Embedder multilingual-e5-base\n• HNSW Vector Index\n• BM25 + RRF Hybrid Search\n• KB: RegistroEmocional, Ejercicio, PatronBurnout\n• BadgerDB KV]
        Ollama[Ollama\n:11434\n• llama3.2:3b\n• phi3:mini\n• Embeddings fallback]
        Engram[Engram Daemon\n:7437\n• SQLite + FTS5\n• MCP Server (27 tools)\n• Memoria agente: sessions, prompts, observations\n• Git Sync + Cloud opcional]
    end

    UI <-- Tauri Commands --> Tauri
    Tauri <-- HTTP/REST --> Psych
    Tauri <-- HTTP --> Ollama
    Tauri <-- MCP/HTTP --> Engram
    
    classDef sidecar fill:#fef3c7,stroke:#f59e0b,stroke-width:2px;
    classDef core fill:#dbeafe,stroke:#3b82f6,stroke-width:2px;
    class Psych,Ollama,Engram sidecar;
    class UI,Tauri core;
```

---

## Sidecar `engram-psychology`: Knowledge Base Clínica

### Modelo de Datos (Dominio-Native)

```go
// models/psychology.go

type RegistroEmocional struct {
    ID            string    `json:"id"`
    UsuarioID     string    `json:"usuario_id"`
    Emocion       string    `json:"emocion"`        // very_low, low, neutral, good, very_good
    Intensidad    int       `json:"intensidad"`     // 1-10
    Contexto      string    `json:"contexto"`
    Notas         string    `json:"notas,omitempty"`
    Tags          []string  `json:"tags,omitempty"`
    Embedding     []float32 `json:"-"`              // Generado automáticamente
    CreatedAt     time.Time `json:"created_at"`
    UpdatedAt     time.Time `json:"updated_at"`
}

type EjercicioPsicologico struct {
    ID          string    `json:"id"`
    Tipo        string    `json:"tipo"`             // reframing, evidence_log, strengths_inventory, growth_mindset
    Prompt      string    `json:"prompt"`
    Respuesta   string    `json:"respuesta,omitempty"`
    Completado  bool      `json:"completado"`
    UsuarioID   string    `json:"usuario_id"`
    Embedding   []float32 `json:"-"`                // Para búsqueda semántica de ejercicios similares
    CreatedAt   time.Time `json:"created_at"`
    CompletadoAt *time.Time `json:"completado_at,omitempty"`
}

type PatronBurnout struct {
    ID              string    `json:"id"`
    UsuarioID       string    `json:"usuario_id"`
    RiesgoNivel     string    `json:"riesgo_nivel"`   // low, moderate, high, critical
    Indicadores     []string  `json:"indicadores"`    // low_energy, high_stress, very_low_emotion, etc.
    AccionesRec     []string  `json:"acciones_recomendadas"`
    Embedding       []float32 `json:"-"`
    EvaluadoEn      time.Time `json:"evaluado_en"`
}

type ConocimientoPsicoeducativo struct {
    ID          string    `json:"id"`
    Titulo      string    `json:"titulo"`
    Contenido   string    `json:"contenido"`
    Categoria   string    `json:"categoria"`        // ansiedad, estrés, burnout, impostor, respiración, etc.
    Tags        []string  `json:"tags,omitempty"`
    Embedding   []float32 `json:"-"`
    Fuente      string    `json:"fuente"`           // profesional, validado, generado
    CreatedAt   time.Time `json:"created_at"`
}
```

### Motor de Búsqueda Híbrida (RAG Nativo)

```mermaid
graph LR
    Query[Consulta Usuario\n\"me siento agotado\"] --> Embed[ONNX Embedder\nmultilingual-e5-base\n768 dims]
    Embed --> VecSearch[HNSW Vector Search\nk-NN cosine similarity\nTop 20]
    Query --> LexSearch[BM25 Lexical Search\nFull-text + TF-IDF\nTop 20]
    VecSearch --> RRF[Reciprocal Rank Fusion\nRRF(k=60)\nScore fusionado]
    LexSearch --> RRF
    RRF --> Results[Top K Resultados\nRegistroEmocional + Ejercicio + Conocimiento]
    
    classDef process fill:#e0e7ff,stroke:#3730a3;
    classDef data fill:#fef3c7,stroke:#f59e0b;
    class Embed,VecSearch,LexSearch,RRF process;
    class Query,Results data;
```

**Algoritmo RRF (Reciprocal Rank Fusion)**:
```go
func ReciprocalRankFusion(vectorResults, lexicalResults []ScoredResult, k int, rrfK int) []ScoredResult {
    scores := make(map[string]float64)
    docMap := make(map[string]ScoredResult)
    
    for rank, r := range vectorResults {
        scores[r.ID] += 1.0 / float64(rrfK + rank + 1)
        docMap[r.ID] = r
    }
    for rank, r := range lexicalResults {
        scores[r.ID] += 1.0 / float64(rrfK + rank + 1)
        if _, ok := docMap[r.ID]; !ok {
            docMap[r.ID] = r
        }
    }
    
    // Ordenar por score descendente
    // Retornar top k
}
```

### API REST del Sidecar

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/embed` | POST | Genera embeddings para textos (batch) |
| `/search` | POST | Búsqueda híbrida (Vector + BM25 + RRF) |
| `/upsert` | POST | Inserta/actualiza `RegistroEmocional`, `Ejercicio`, `Conocimiento` |
| `/similar` | POST | Busca registros/ejercicios similares por embedding |
| `/patterns` | POST | Detección de patrones de burnout en ventana temporal |
| `/health` | GET | Health check del sidecar (embedder loaded, index ready) |

**Ejemplo `/search`**:
```json
POST /search
{
  "query": "me siento muy cansado y sin motivación",
  "k": 5,
  "filters": {
    "usuario_id": "usr_123",
    "tipo": ["registro_emocional", "ejercicio", "conocimiento"]
  }
}
```

```json
Response:
{
  "results": [
    {
      "id": "reg_456",
      "tipo": "registro_emocional",
      "score": 0.92,
      "data": {
        "emocion": "very_low",
        "intensidad": 8,
        "contexto": "post-sprint, deadline crítico",
        "tags": ["burnout", "agotamiento"]
      }
    },
    {
      "id": "ej_789",
      "tipo": "ejercicio_psicologico",
      "score": 0.87,
      "data": {
        "tipo": "reframing",
        "prompt": "Identifica un pensamiento de agotamiento y reencuáralo con evidencia...",
        "completado": false
      }
    },
    {
      "id": "know_101",
      "tipo": "conocimiento_psicoeducativo",
      "score": 0.84,
      "data": {
        "titulo": "Señales tempranas de burnout",
        "categoria": "burnout",
        "contenido": "Cuando la fatiga no mejora con descanso..."
      }
    }
  ]
}
```

---

## Integración MCP: Psicología Accesible para Agentes

Engram upstream ya expone **27 herramientas MCP** para memoria de agente. El sidecar `engram-psychology` expone su **propio servidor MCP** con herramientas de dominio clínico:

### Servidor MCP `engram-psychology` (stdio/HTTP)

```go
// mcp/tools.go - Herramientas expuestas

var PsychologyTools = []mcp.Tool{
    // Knowledge Base
    {
        Name:        "psychology_upsert_record",
        Description: "Guarda un registro emocional, ejercicio o conocimiento psicoeducativo",
        InputSchema: schema.Object{
            Properties: map[string]schema.Property{
                "tipo":        {Type: "string", Enum: []string{"registro_emocional", "ejercicio", "conocimiento"}},
                "usuario_id":  {Type: "string"},
                "data":        {Type: "object"},
            },
            Required: []string{"tipo", "usuario_id", "data"},
        },
    },
    {
        Name:        "psychology_search",
        Description: "Búsqueda híbrida semántica + léxica en la Knowledge Base de psicología",
        InputSchema: schema.Object{
            Properties: map[string]schema.Property{
                "query":      {Type: "string"},
                "k":          {Type: "integer", Default: 5},
                "usuario_id": {Type: "string"},
                "tipo":       {Type: "array", Items: {Type: "string"}},
            },
            Required: []string{"query"},
        },
    },
    {
        Name:        "psychology_find_similar",
        Description: "Encuentra registros/ejercicios similares por embedding",
        InputSchema: schema.Object{
            Properties: map[string]schema.Property{
                "embedding":  {Type: "array", Items: {Type: "number"}},
                "k":          {Type: "integer", Default: 5},
                "usuario_id": {Type: "string"},
            },
            Required: []string{"embedding"},
        },
    },
    {
        Name:        "psychology_detect_burnout_patterns",
        Description: "Analiza ventana temporal y detecta patrones de riesgo burnout",
        InputSchema: schema.Object{
            Properties: map[string]schema.Property{
                "usuario_id": {Type: "string"},
                "window_days": {Type: "integer", Default: 30},
            },
            Required: []string{"usuario_id"},
        },
    },
    {
        Name:        "psychology_get_exercise",
        Description: "Obtiene un ejercicio psicológico por tipo (con prompt personalizado)",
        InputSchema: schema.Object{
            Properties: map[string]schema.Property{
                "tipo":       {Type: "string", Enum: []string{"reframing", "evidence_log", "strengths_inventory", "growth_mindset"}},
                "usuario_id": {Type: "string"},
                "contexto":   {Type: "string"},
            },
            Required: []string{"tipo", "usuario_id"},
        },
    },
    {
        Name:        "psychology_complete_exercise",
        Description: "Marca ejercicio como completado con respuesta del usuario",
        InputSchema: schema.Object{
            Properties: map[string]schema.Property{
                "ejercicio_id": {Type: "string"},
                "respuesta":    {Type: "string"},
            },
            Required: []string{"ejercicio_id", "respuesta"},
        },
    },
}
```

### Uso desde Agentes (Claude Code, Pi, OpenCode, etc.)

```bash
# El agente puede invocar herramientas de psicología vía MCP
# Ejemplo: Usuario dice "me siento muy estresado hoy"

# 1. Agente busca conocimiento relevante
psychology_search({query: "manejo estrés agudo técnicas respiración", k: 3})

# 2. Agente sugiere ejercicio apropiado
psychology_get_exercise({tipo: "reframing", usuario_id: "usr_123", contexto: "deadline inminente"})

# 3. Usuario completa ejercicio → agente guarda
psychology_complete_exercise({ejercicio_id: "ej_456", respuesta: "El pensamiento catastrófico era..."})

# 4. Agente registra estado emocional
psychology_upsert_record({tipo: "registro_emocional", usuario_id: "usr_123", data: {
    emocion: "high_stress",
    intensidad: 8,
    contexto: "sprint final, 3 deadlines",
    tags: ["deadline", "presión"]
}})

# 5. Detección proactiva de patrones (puede correr en background)
psychology_detect_burnout_patterns({usuario_id: "usr_123", window_days: 14})
```

### Configuración MCP (`.mcp.json`)

```json
{
  "mcpServers": {
    "engram": {
      "command": "engram",
      "args": ["mcp"],
      "env": {"ENGRAM_DATA_DIR": "~/.engram"}
    },
    "engram-psychology": {
      "command": "engram-psychology",
      "args": ["mcp"],
      "env": {"ENGRAM_PSYCHOLOGY_DATA": "~/.local/share/gentle-health-care/psychology"}
    }
  }
}
```

> **Separación clara**: 
> - `engram` MCP = Memoria de agente (sesiones, decisiones, código, prompts)
> - `engram-psychology` MCP = Knowledge Base clínica (registros emocionales, ejercicios, patrones burnout)

---

## Eliminación de Dependencias Externas (Confirmado v0.3)

| Dependencia v0.1/v0.2 | Estado v0.3 | Reemplazo |
|----------------------|-------------|-----------|
| **PostgreSQL** | ❌ Eliminado | **BadgerDB** (KV embebido en sidecar) |
| **pgvector** | ❌ Eliminado | **HNSW** (github.com/coder/hnsw — Export/Import nativo) |
| **RAG Framework** (LangChain/LlamaIndex) | ❌ Eliminado | **RAG Nativo** (Vector + BM25 + RRF en sidecar) |
| **OpenAI/Embeddings API** | ❌ Eliminado | **ONNX Runtime** + **multilingual-e5-base** (modelo local, int8/fp32) |
| **Redis/Redisearch** | ❌ Eliminado | **BadgerDB + HNSW + BM25** |
| **Elasticsearch/Opensearch** | ❌ Eliminado | **BM25 nativo** (bleve/tantivy) |
| **Prometheus/Thanos** | ❌ **Eliminado** | **Health checks internos** (`/health` en cada sidecar) |
| **Grafana/Loki** | ❌ **Eliminado** | **Logs estructurados** en BadgerDB + búsqueda via MCP |
| **AlertManager** | ❌ **Eliminado** | **Patrones de alerta** en `PatronBurnout` + MCP tools |

> **Cero dependencias externas confirmado**. Todo corre como sidecars embebidos en la app Tauri.

---

## Integración con Ecosistema Gentleman

### `gentle-dot` (Daemon)
```go
// El daemon expone Engram upstream + puede actuar como proxy a sidecars
struct GentleDot {
    engram:         *engram.Server,        // Memoria agente (upstream)
    psychology:     *psychology.Client,    // HTTP client a engram-psychology sidecar
    ollama:         *ollama.Client,        // HTTP client a Ollama sidecar
    connectors:     ConnectorRegistry,     // Bridges MCP
}
```

### `gentle-shell` (Tauri App)
```rust
// Acceso a psicología via sidecar HTTP + Engram via MCP
struct HealthBackend {
    psychology_client: reqwest::Client,  // http://localhost:7438
    engram_client:     McpClient,        // stdio/HTTP a engram daemon
    ollama_client:     reqwest::Client,  // http://localhost:11434
}
```

### `gentle-shell-gpui` (UI Nativa)
```rust
// Widgets consumen sidecar directamente
struct PsychologyDashboard {
    psychology: PsychologyClient,  // HTTP a sidecar
    // Widgets: EmotionalTimeline, ExerciseLibrary, BurnoutRiskGauge, KnowledgeBrowser
}
```

### `gentle-health-care` (Tu App - Tauri)
```rust
// src-tauri/src/commands/psychology.rs
#[tauri::command]
async fn psychology_search(query: String, k: usize, user_id: String) -> Result<Vec<SearchResult>> {
    let client = reqwest::Client::new();
    client.post("http://localhost:7438/search")
        .json(&json!({ "query": query, "k": k, "usuario_id": user_id }))
        .send().await?.json().await
}

#[tauri::command]
async fn psychology_upsert_emotional_record(record: RegistroEmocional) -> Result<String> {
    // ... POST /upsert
}

#[tauri::command]
async fn psychology_get_exercise(tipo: String, user_id: String, contexto: String) -> Result<EjercicioPsicologico> {
    // ... POST /get_exercise
}
```

---

## Plan de Implementación (Fases)

>**Estado de implementación (2026-12-31):** la **Fase 1 está completada y mergeada** (PR #329, commits 61e5507 + a30d594). El sidecar `engram-psychology` está implementado en Go —embedder ONNX multilingual-e5-base (int8 local / fp32 VPS), índices HNSW + BM25 con fusión RRF, BadgerDB cifrado AES-256-GCM (clave híbrida keyfile-0600 / Argon2id), API REST en `:7438` y servidor MCP stdio con 6 herramientas clínicas— sobre 4 modelos de dominio (RegistroEmocional, EjercicioPsicologico, PatronBurnout, ConocimientoPsicoeducativo). Entregado en 12 slices revisables (PRs #282–#293, milestone *v0.3 Fase 1). **Fase 2** está completada (issue #316 cerrada, #326). **Fase 3: Integración Tauri + Frontend** está COMPLETADA (milestone #6, issue #327 cerrada; T1 #329, T2 #334/#345/#353, T3 #359–#362, T4 #363, T5 docs + release). **Fase 4: Ecosistema + Polish** está COMPLETADA (milestone #7: contrato RPC #335, ADR #339, referencia API #342/#344, widgets #359–#363, release v0.3.0).

### Fase 1: Sidecar `engram-psychology` Core (Semanas 1-3) — **COMPLETADO**

| Semana | Entregable | Estado |
|--------|------------|--------|
| 1 | **ONNX Embedder**: `LocalEmbedder` con multilingual-e5-base (ONNX Runtime), batch inference, normalización L2 | ✅ Completado |
| 2 | **HNSW Index**: Wrapper sobre `github.com/coder/hnsw` (Insert, Search, Export/Import) | ✅ Completado |
| 2 | **BM25 Index**: `bleve` o `tantivy` para búsqueda léxica | ✅ Completado |
| 3 | **Hybrid Search**: RRF fusión, API `/search`, `/embed`, `/upsert`, `/similar` | ✅ Completado |
| 3 | **Models**: `RegistroEmocional`, `EjercicioPsicologico`, `PatronBurnout`, `ConocimientoPsicoeducativo` | ✅ Completado |
| 3 | **MCP Server**: 6 herramientas (upsert, search, similar, detect_patterns, get_exercise, complete_exercise) | ✅ Completado |

### Fase 2: Knowledge Base Inicial + Validación Clínica (Semanas 4-5) — **PENDING**

| Semana | Entregable | Estado |
|--------|------------|--------|
| 4 | **Seed data**: 50+ ejercicios validados (reframing, evidence_log, strengths, growth), 30+ fichas psicoeducativas | ⏳ Pending |
| 4 | **Prompts personalizados**: Inyección de contexto usuario en prompts de ejercicios | ⏳ Pending |
| 5 | **Tests clínicos**: Validación de similitud semántica (casos conocidos → resultados esperados) | ⏳ Pending |
| 5 | **Detección patrones**: `/patterns` analiza ventana 14/30 días → `PatronBurnout` | ⏳ Pending |

### Fase 3: Integración Tauri + Frontend (Semanas 6-7) — **COMPLETADO (milestone #6, issue #327 cerrada)**

| Semana | Entregable | Estado |
|--------|------------|--------|
| 6 | **Sidecar manager**: Spawn/health-check `engram-psychology` binary en Tauri — T1 implementado y mergeado a `dev` | ✅ T1 mergeado (PR #329) |
| 6 | **Comandos Tauri**: `psychology_search`, `psychology_upsert`, `psychology_get_exercise`, `psychology_complete` + `psychology_patterns`, `psychology_checkin` — endpoints Go (`/get_exercise`, `/complete_exercise`) y 6 comandos Rust con adapter al wire-format del sidecar (17 unit tests) | ✅ T2 mergeado (PRs #334, #345, #353) |
| 7 | **Frontend**: Companion enriquecido vía sidecar (fallback elegante) + páginas EmotionalTimeline, ExerciseLibrary, KnowledgeBrowser consumen el sidecar vía comandos | ✅ T3 mergeado (PRs #359–#362) |
| 7 | **E2E tests**: Flujo completo usuario → registro → búsqueda → ejercicio → patrón (Playwright opt-in `e2e/sidecar-flow.pw.ts`) | ✅ T4 mergeado (PR #363) |

### Fase 4: Ecosistema + Polish (Semana 8+) — **COMPLETADO (milestone #7)**

| Semana | Entregable | Estado |
|--------|------------|--------|
| 8 | **gentle-dot integration**: Contrato RPC formal a sidecar psychology (6 métodos, mapeo HTTP :7438, paridad MCP stdio) | ✅ F1 mergeado (PR #335, ADR #339) |
| 8 | **Widgets**: `EmotionalTimeline`, `ExerciseLibrary`, `KnowledgeBrowser` (reconstruidos como páginas React/Tauri — `gpui` no es dependencia del repo) | ✅ F2 mergeado (PRs #359–#363) |
| 9 | **Documentación**: Contrato RPC, ADR-001, referencia API (7 endpoints) | ✅ F4 mergeado (PRs #335, #339, #342, #344) |
| 9 | **Release**: v0.3.0 con sidecar versionado (`engram-psychology v0.3.0`) | ✅ F3 completado (tag v0.3.0 + GitHub Release) |

---

## Versionado

| Versión | Fecha | Cambios |
|---------|-------|---------|
| **v0.1** | 2026-11 | PostgreSQL + pgvector + RAG externo + Prometheus |
| **v0.2** | 2026-12-18 | Migración a Engram concept (paper), PostgreSQL aún presente |
| **v0.3.1** | 2026-12-26 | **Corrección de referencias verificadas**: `bge-base-es` no existe en HF → `multilingual-e5-base` (int8 local / fp32 VPS, 768 dims); `klauspost/hnsw` no existe → `coder/hnsw` (Export/Import nativo) |
| **v0.3** | 2026-12-20 | **Arquitectura real**: Sidecars especializados, cero deps externas, MCP dual |

---

## Conclusión

**v0.3 = Arquitectura honesta y ejecutable**

```
┌────────────────────────────────────────────────────────────────────┐
│                    GENTLE HEALTH CARE v0.3                         │
├────────────────────────────────────────────────────────────────────┤
│  Frontend (React/Tauri)                                            │
│       │                                                            │
│       ▼                                                            │
│  Tauri Commands ──▶ Sidecar: engram-psychology (Go)               │
│       │                    • ONNX Embedder (multilingual-e5-base)          │
│       │                    • HNSW Vector + BM25 + RRF             │
│       │                    • BadgerDB KV                          │
│       │                    • MCP Server (6 tools clínicos)        │
│       │                                                            │
│       ├────▶ Sidecar: Ollama (LLM local)                          │
│       │                                                            │
│       └────▶ Engram Daemon (upstream)                             │
│                        • SQLite + FTS5                            │
│                        • Memoria agente (sessions, prompts)       │
│                        • MCP Server (27 tools memoria)            │
│                        • Git Sync + Cloud opcional                │
└────────────────────────────────────────────────────────────────────┘
```

> **Dos motores, una app, cero dependencias externas.**
> - **Engram upstream** = Memoria del agente (qué hice, qué decidí, contexto código)
> - **engram-psychology** = Knowledge Base clínica (cómo me siento, qué ejercicios hago, patrones de riesgo)
> - **MCP dual** = Agentes acceden a ambos mundos por herramientas especializadas

---

*Documento v0.3 — Arquitectura realista con sidecars especializados. Elimina Prometheus/Grafana/PostgreSQL. Define MCP dual (Engram upstream + engram-psychology sidecar). Listo para implementación inmediata.*

---

Fin del GENTLE_HEALTH_CARE_v0.3 v0.3
