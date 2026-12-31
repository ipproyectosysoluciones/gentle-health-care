---
title: PSYCHOLOGY RPC CONTRACT
owner: architecture-team
sources:
  - apps/desktop/src/hooks/usePsychology.ts
  - apps/desktop/src/hooks/usePsychologyE2E.ts
  - apps/desktop/src/lib/tauri-api.ts
verified: 2df65ed
status: current
---
# PSYCHOLOGY RPC CONTRACT - Gentle Health Care v0.3

**Versión:** 0.3.0  
**Estado:** Definido (Fase 4: Ecosistema + Polish)  
**Documento de referencia:** Paper Fundacional v0.3, Spec S3-S4 Fase 3  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  
**Integración:** gentle-dot RPC → Sidecar engram-psychology (puerto 7438)  

---

## 1. Propósito

Este documento define el contrato RPC (Remote Procedure Call) para la capa de psicología de Gentle Health Care. Establece los métodos RPC disponibles, sus parámetros, tipos de retorno y el mapeo con los endpoints HTTP del sidecar en `localhost:7438`.

El contrato RPC permite:
- Integración con widgets gpui (Fase 4 F2)
- Proxy RPC para gentle-dot (Fase 4 F1)
- Documentación API consistente (Fase 4 F4)
- Versionado y release v0.3.0 (Fase 4 F3)

---

## 2. Convenciones

- **Base path RPC**: `/psychology/v1` (prefijo lógico; endpoint físico en `:7438`)
- **Formato**: JSON para todas las comunicaciones
- **Autenticación**: identidad local única por instalación (sesión Tauri)
- **Versionado**: Semantic versioning en los tipos de retorno

---

## 3. Métodos RPC Definidos

### 3.1 psychology_search

Consulta el vector store/BM25 con query y retorna resultados similares.

| Campo | Tipo | Descripción |
|---|---|---|
| `query` | `string` | Texto de la búsqueda |
| `k` | `number` (opcional) | Número de resultados (default: 5, max: 20) |

**Retorno:**

```json
{
  "result": "string",     // Descripción o ID del resultado más relevante
  "count": "number"     // Total de resultados encontrados
}
```

**Ejemplo:**
```json
Request:  { "query": "siento ansiedad", "k": 3 }
Response: { "result": "ejercicio_reframing_001", "count": 3 }
```

---

### 3.2 psychology_upsert

Inserta o actualiza un registro psicológico en el almacenamiento.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | Identificador único del registro |
| `text` | `string` | Contenido del registro (texto emocional, check-in, etc.) |
| `kind` | `string` | Tipo de registro (checkin, reflection, exercise, etc.) |

**Retorno:**

```json
{
  "tok": "boolean",     // true = éxito, false = fallo
  "id": "string"        // ID del registro insertado/actualizado
}
```

**Ejemplo:**
```json
Request:  { "id": "chk_20261230_001", "text": "Me siento estresado por el trabajo", "kind": "checkin" }
Response: { "tok": true, "id": "chk_20261230_001" }
```

---

### 3.3 psychology_get_exercise

Obtiene un ejercicio específico por tipo o contexto.

| Campo | Tipo | Descripción |
|---|---|---|
| `query` | `string` | Tipo o descripción del ejercicio buscado |
| `k` | `number` (opcional) | Número de ejercicios a retornar (default: 1) |

**Retorno:**

```json
{
  "result": "string",     // Descripción o contenido del ejercicio
  "count": "number"     // Total de ejercicios encontrados
}
```

**Ejemplo:**
```json
Request:  { "query": "respiracion", "k": 1 }
Response: { "result": "Ejercicio de respiración 4-7-8", "count": 1 }
```

---

### 3.4 psychology_complete

Marca un ejercicio como completado y registra la respuesta del usuario.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | ID del ejercicio a completar |
| `response` | `string` (opcional) | Respuesta o reflexión del usuario sobre el ejercicio |

**Retorno:**

```json
{
  "tok": "boolean",     // true = completado exitosamente
  "id": "string"        // ID del ejercicio completado
}
```

**Ejemplo:**
```json
Request:  { "id": "exercise_001", "response": "El pensamiento catastrófico era..." }
Response: { "tok": true, "id": "exercise_001" }
```

---

### 3.5 psychology_patterns

Detecta patrones de burnout analizando la ventana de tiempo especificada.

| Campo | Tipo | Descripción |
|---|---|---|
| `window_days` | `number` (opcional) | Ventana de días a analizar (default: 30, max: 90) |

**Retorno:**

```json
{
  "result": "string"     // Patrones detectados o resumen del análisis
}
```

**Ejemplo:**
```json
Request:  { "window_days": 14 }
Response: { "result": "Patrón detected: high stress sustained over 14 days" }
```

---

### 3.6 psychology_checkin

Registra un nuevo check-in emocional del usuario.

| Campo | Tipo | Descripción |
|---|---|---|
| `perfil_id` | `string` | ID del perfil de usuario |
| `estado_emocional` | `string` | Estado emocional actual |
| `nivel_estres` | `number` | Nivel de estrés (0-10) |
| `nivel_energia` | `number` | Nivel de energía (0-10) |
| `categorias_emocionales` | `string[]` (opcional) | Categorías emocionales identificadas |
| `comentario` | `string` (opcional) | Comentario libre del usuario |

**Retorno:**

```json
{
  "ok": "boolean",      // true = check-in registrado exitosamente
  "id": "string"        // ID del check-in creado
}
```

**Ejemplo:**
```json
Request:  { 
  "perfil_id": "user_001", 
  "estado_emocional": "stressed", 
  "nivel_estres": 7, 
  "nivel_energia": 3 
}
Response: { "ok": true, "id": "chk_20261230_001" }
```

---

## 4. Mapeo con Endpoints HTTP del Sidecar

| Comando RPC | Endpoint HTTP | Puerto | Método |
|---|---|---|---|
| `psychology_search` | `/search` | 7438 | POST |
| `psychology_upsert` | `/upsert` | 7438 | POST |
| `psychology_get_exercise` | `/get_exercise` | 7438 | POST |
| `psychology_complete` | `/complete_exercise` | 7438 | POST |
| `psychology_patterns` | `/patterns` | 7438 | POST |
| `psychology_checkin` | `/checkin` | 7438 | POST |

**Notas de mapeo:**
- El endpoint físico permanece en `http://localhost:7438` para compatibilidad hacia atrás
- El prefijo RPC `/psychology/v1` es lógico y se mapea al endpoint físico
- Todos los endpoints usan método POST con cuerpo JSON
- Los tipos de retorno RPC son idénticos a los interfaces TypeScript en `tauri-api.ts`

---

## 5. Contrato MCP Estándar (6 Herramientas Clínicas)

Adicionalmente, el sidecar expone 6 herramientas mediante MCP stdio para agentes externos:

| Nombre de Herramienta | Descripción |
|---|---|
| `psychology_search` | Búsqueda en vector store/BM25 |
| `psychology_upsert` | Insertar/actualizar registro psicológico |
| `psychology_get_exercise` | Obtener ejercicio por tipo/contexto |
| `psychology_complete` | Completar ejercicio y registrar respuesta |
| `psychology_patterns` | Detectar patrones de burnout |
| `psychology_checkin` | Registrar check-in emocional |

**Observación:** El contrato RPC definido en este documento es la versión "web/HTTP" del mismo contrato que usan las tools MCP stdio. La coincidencia de firmas permite compartir código entre el frontend (Tauri invoke), el backend (RPC) y los agentes externos (MCP stdio).

---

## 6. Ejemplos de Llamadas RPC

### Ejemplo 1: Buscar contenido emocional

```json
// Llamada RPC
{
  "method": "psychology_search",
  "params": { "query": "me siento solo", "k": 5 }
}

// Respuesta esperada
{
  "result": "ejercicio_conexion_social_042",
  "count": 5
}
```

### Ejemplo 2: Registrar check-in

```json
// Llamada RPC
{
  "method": "psychology_checkin",
  "params": { 
    "perfil_id": "user_abc123",
    "estado_emocional": "agitado",
    "nivel_estres": 8,
    "nivel_energia": 2 
  }
}

// Respuesta esperada
{
  "ok": true,
  "id": "chk_20261230_007"
}
```

### Ejemplo 3: Detectar patrones de burnout

```json
// Llamada RPC
{
  "method": "psychology_patterns",
  "params": { "window_days": 30 }
}

// Respuesta esperada
{
  "result": "Patrón: high_stress_sustained detectado en 6/30 días; recomendación: implementar breaks estratégicos"
}
```

---

## 7. Compatibilidad y Migración

### Compatibilidad con Versiones Previas

- **v0.2**: Usaba endpoints sin contrato RPC formal; tipos definidos inline en TypeScript
- **v0.3**: Contrato RPC formal documentado en este archivo; tipos centralizados

### Ruta de Migración

1. **Actualizar frontend**: Usar nuevos tipos RPC en lugar de interfaces inline
2. **Actualizar sidecar**: Mantener endpoints HTTP :7438 funcionando mientras se adiciona validación RPC
3. **Actualizar documentación**: Este contrato reemplaza la documentación dispersa en `tauri-api.ts`
4. **Release v0.3.0**: Contrato RPC incluido en la release; breaking changes documentados

---

## 8. Referencias Cruzadas

- `docs/architecture/GENTLE_HEALTH_CARE_v0.3.md` - Arquitectura general, Fase 3-4
- `apps/desktop/src/lib/tauri-api.ts` - Tipos TypeScript implementados
- `apps/desktop/src/hooks/usePsychology.ts` - Hooks frontend usando los RPC commands
- `apps/desktop/src/hooks/usePsychologyE2E.ts` - Tests E2E flow psychology
- `internal/api/server.go` - Endpoints Go implementados para T2
- `odd/tasks/tauri-sidecar-fase3.md` - Bitácora de desarrollo T1-T5

---

**Próxima revisión:** Después de completar F2 (widgets gpui) y F3 (release v0.3.0)  
**Fecha de creación:** 2026-12-29  
**Propietario:** architecture-team | IP Proyectos y Soluciones
---

*Fin del documento PSYCHOLOGY-RPC-CONTRACT v0.3.0*
