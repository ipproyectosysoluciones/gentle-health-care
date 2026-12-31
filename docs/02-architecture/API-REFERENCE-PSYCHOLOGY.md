# API Reference - Psychology Endpoints

**Versión:** 0.3.0  
**Estado:** Definido (Fase 4: Ecosistema + Polish)  
**Documento de referencia:** Paper Fundacional v0.3 / PSYCHOLOGY-RPC-CONTRACT.md  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  
**Última actualización:** 2026-12-29

---

## Tabla de Contenido

1. [Endpoints HTTP](#1-endpoints-http)
2. [Tipos TypeScript](#2-typescript-types)
3. [Ejemplos de Solicitud y Respuesta](#3-ejemplos-de-solicitud-y-respuesta)
4. [Manejo de Errores](#4-manejo-de-errores)
5. [Control de Versiones](#5-control-de-versiones)

---

## 1. Endpoints HTTP

Todos los endpoints psychology residen en el sidecar `engram-psychology` y están disponibles en `http://localhost:7438`. Cada endpoint acepta métodos POST con cuerpo JSON.

### 1.1 POST /health

**Descripción:** Verificar que el sidecar está saludable y operativo.

**Solicitud:**
```json
{
  // No requiere parámetros
}
```

**Respuesta exitosa:**
```json
{
  "status": "ok",
  "version": "0.3.0",
  "endpoints": {
    "search": "/search",
    "upsert": "/upsert",
    "get_exercise": "/get_exercise",
    "complete_exercise": "/complete_exercise",
    "patterns": "/patterns",
    "checkin": "/checkin"
  }
}
```

**Respuesta de error:**
```json
{
  "status": "error",
  "message": "Sidecar no disponible"
}
```

---

### 1.2 POST /checkin

**Descripción:** Registrar un nuevo check-in emocional del usuario.

**Solicitud:**
```json
{
  "perfil_id": "string",          // ID único del perfil de usuario (requerido)
  "estado_emocional": "string",   // Estado emocional actual (requerido)
  "nivel_estres": "number",       // Nivel de estrés 0-10 (opcional, default: 0)
  "nivel_energia": "number",      // Nivel de energía 0-10 (opcional, default: 0)
  "categorias_emocionales": ["string"],  // Categorías identificadas (opcional)
  "comentario": "string"          // Comentario libre (opcional)
}
```

**Respuesta exitosa:**
```json
{
  "ok": true,
  "id": "chk_20261230_001",      // ID del check-in creado
  "timestamp": "2026-12-30T10:30:00Z"
}
```

**Respuesta de validación:**
```json
{
  "ok": false,
  "error": "nivel_estres fuera de rango 0-10"
}
```

---

### 1.3 POST /search

**Descripción:** Buscar en el vector store/BM25 con un query textual.

**Solicitud:**
```json
{
  "query": "string",              // Texto de búsqueda (requerido)
  "k": "number"                   // Número de resultados (opcional, default: 5, max: 20)
}
```

**Respuesta exitosa:**
```json
{
  "result": "string",             // ID o descripción del resultado más relevante
  "count": "number"               // Total de resultados encontrados
}
```

**Ejemplo:**
```json
// Solicitud
{ "query": "siento ansiedad", "k": 3 }

// Respuesta
{ "result": "ejercicio_reframing_042", "count": 3 }
```

---

### 1.4 POST /upsert

**Descripción:** Insertar o actualizar un registro psicológico en el almacenamiento.

**Solicitud:**
```json
{
  "id": "string",                 // ID único del registro (requerido)
  "text": "string",               // Contenido del registro (requerido)
  "kind": "string"                // Tipo de registro (requerido)
}
```

**Valores permitidos para `kind`:**
- `checkin` - Registro de check-in emocional
- `reflection` - Reflexión personal
- `exercise` - Ejercicio psicológico completado
- `pattern` - Patrón detectado de burnout

**Respuesta exitosa:**
```json
{
  "tok": true,                    // true = éxito, false = fallo
  "id": "string",                 // ID del registro insertado/actualizado
  "timestamp": "2026-12-30T10:30:00Z"
}
```

**Respuesta de error:**
```json
{
  "tok": false,
  "error": "ID ya existe",
  "sugerencia": "Use el endpoint /get_exercise para consultar registros existentes"
}
```

---

### 1.5 POST /get_exercise

**Descripción:** Obtener un ejercicio psicológico por tipo o contexto.

**Solicitud:**
```json
{
  "query": "string",              // Tipo o descripción del ejercicio (requerido)
  "k": "number"                   // Número de ejercicios a retornar (opcional, default: 1)
}
```

**Respuesta exitosa:**
```json
{
  "result": "string",             // Descripción o contenido del ejercicio
  "count": "number"               // Total de ejercicios encontrados
}
```

**Ejemplo:**
```json
// Solicitud
{ "query": "respiracion", "k": 1 }

// Respuesta
{ "result": "Ejercicio de respiración 4-7-8: inhala 4s, retén 7s, exhala 8s", "count": 1 }
```

---

### 1.6 POST /complete_exercise

**Descripción:** Marcar un ejercicio como completado y registrar la respuesta del usuario.

**Solicitud:**
```json
{
  "id": "string",                 // ID del ejercicio a completar (requerido)
  "response": "string"            // Respuesta o reflexión del usuario (opcional)
}
```

**Respuesta exitosa:**
```json
{
  "tok": true,                    // true = completado exitosamente
  "id": "string",                 // ID del ejercicio completado
  "timestamp": "2026-12-30T10:30:00Z"
}
```

**Respuesta de error (ejercicio no encontrado):**
```json
{
  "tok": false,
  "error": "ejercicio no encontrado",
  "sugerencia": "Verifique el ID o use /get_exercise para listar ejercicios disponibles"
}
```

---

### 1.7 POST /patterns

**Descripción:** Detectar patrones de burnout analizando la ventana de tiempo especificada.

**Solicitud:**
```json
{
  "window_days": "number"         // Ventana de días a analizar (opcional, default: 30, max: 90)
}
```

**Respuesta exitosa:**
```json
{
  "result": "string"              // Patrones detectados o resumen del análisis
}
```

**Ejemplo:**
```json
// Solicitud
{ "window_days": 14 }

// Respuesta
{ "result": "Patrón detectado: high_stress_sustained en 6/14 días; recomendación: implementar breaks estratégicos cada 2 horas" }
```

---

## 2. Typescript Types

Los tipos TypeScript se definen en `apps/desktop/src/lib/tauri-api.ts` y coinciden con los contratos RPC y endpoints HTTP.

### 2.1 Interfaces Principales

```typescript
// Psychology Search Response
export interface PsychologySearchResponse {
  result: string;
  count: number;
}

// Psychology Upsert Record
export interface PsychologyUpsertRecord {
  id: string;
  text: string;
  kind: string;
}

// Psychology Upsert Response
export interface PsychologyUpsertResponse {
  tok: boolean;
  id: string;
}

// Psychology Get Exercise Response
export interface PsychologyGetExerciseResponse {
  result: string;
  count: number;
}

// Psychology Complete Exercise Response
export interface PsychologyCompleteExerciseResponse {
  tok: boolean;
  id: string;
}

// Psychology Patterns Response
export interface PsychologyPatternsResponse {
  result: string;
}

// Psychology Checkin
export interface PsychologyCheckin {
  id: string;
}

// Psychology Checkin Response
export interface PsychologyCheckinResponse {
  ok: boolean;
  id: string;
}
```

### 2.2 Input Types para Endpoints

```typescript
// Input para psychology_checkin
interface CheckinInput {
  perfil_id: string;
  estado_emocional: string;
  nivel_estres?: number;
  nivel_energia?: number;
  categorias_emocionales?: string[];
  comentario?: string;
}

// Input para psychology_upsert
interface UpsertInput {
  id: string;
  text: string;
  kind: string;
}

// Input para psychology_get_exercise
interface GetExerciseInput {
  query: string;
  k?: number;
}

// Input para psychology_complete
interface CompleteExerciseInput {
  id: string;
  response?: string;
}

// Input para psychology_patterns
interface PatternsInput {
  window_days?: number;
}
```

---

## 3. Ejemplos de Solicitud y Respuesta

### Ejemplo 1: Registrar Check-in Emocional

**Solicitud (cURL):**
```bash
curl -X POST http://localhost:7438/checkin \
  -H "Content-Type: application/json" \
  -d '{
    "perfil_id": "user_abc123",
    "estado_emocional": "estresado",
    "nivel_estres": 7,
    "nivel_energia": 3,
    "categorias_emocionales": ["trabajo", "familia"],
    "comentario": "Mucha presión por los plazos"
  }'
```

**Respuesta:**
```json
{
  "ok": true,
  "id": "chk_20261230_001",
  "timestamp": "2026-12-30T10:30:00Z"
}
```

### Ejemplo 2: Buscar Ejercicios de Respiración

**Solicitud (fetch API):**
```javascript
const response = await fetch('http://localhost:7438/get_exercise', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: 'respiracion', k: 1 })
});

const data = await response.json();
console.log(data.result); // "Ejercicio de respiración 4-7-8..."
console.log(data.count);  // 1
```

### Ejemplo 3: Detectar Patrones de Burnout

**Solicitud (async/await):**
```javascript
const result = await invoke("psychology_patterns", { window_days: 30 });
console.log(result.result);
// "Patrón: high_stress_sustained detectado en 6/30 días..."
```

---

## 4. Manejo de Errores

Todos los endpoints siguen un patrón consistente de manejo de errores:

### 4.1 Códigos de Error Comunes

| Código | Significado | Acción Recomendada |
|---|---|---|
| `ok: false` | Operación fallida | Revisar mensaje de `error` en la respuesta |
| `status: "error"` | Sidecar no disponible | Verificar que el sidecar `engram-psychology` esté corriendo |
| `error: "ID no encontrado"` | Recurso inexistente | Verificar el ID o listar recursos disponibles |
| `error: "validación fallida"` | Parámetros inválidos | Revisar requisitos de cada endpoint |

### 4.2 Formato de Error Estándar

```json
{
  "ok": false,
  "error": "descripción del error",
  "sugerencia": "acción recomendada para resolver el problema",
  "código": "error-code-opcional"
}
```

---

## 5. Control de Versiones

### 5.1 Versión de la API

- **Versión actual:** v0.3.0
- **Archivo de versión:** `docs/02-architecture/API-REFERENCE-PSYCHOLOGY.md`
- **Cambios de versión mayor/minor/patch:**
  - **v0.3.0:** Lanzamiento inicial con los 6 endpoints psychology
  - **v0.3.1:** (Planificado) Agregar validación de parámetros mejorada
  - **v1.0.0:** (Roadmap) Contrato RPC estable con versionado semántico

### 5.2 Control de Cambios

Todos los cambios en los endpoints psychology deben:
1. Actualizar este documento `API-REFERENCE-PSYCHOLOGY.md`
2. Actualizar los tipos TypeScript en `apps/desktop/src/lib/tauri-api.ts`
3. Mantener compatibilidad hacia atrás con endpoints v0.3.0
4. Documentar breaking changes en el changelog

### 5.3 Changelog Parcial - Psychology

| Fecha | Cambio | Impacto |
|---|---|---|
| 2026-12-29 | Lanzamiento inicial v0.3.0 | Todos los 6 endpoints nuevos |
| | - /health (verificación) | Bajo |
| | - /checkin (registro emocional) | Bajo |
| | - /search (búsqueda vectorial) | Medio |
| | - /upsert (registro de datos) | Medio |
| | - /get_exercise (obtener ejercicio) | Medio |
| | - /complete_exercise (marcar completado) | Medio |
| | - /patterns (detectar patrones) | Alto - nueva funcionalidad |

---

## Referencias Cruzadas

- `docs/02-architecture/PSYCHOLOGY-RPC-CONTRACT.md` - Contrato RPC formal definiedo
- `docs/architecture/GENTLE_HEALTH_CARE_v0.3.md` - Arquitectura general, Fase 3-4
- `apps/desktop/src/lib/tauri-api.ts` - Tipos TypeScript implementados
- `apps/desktop/src/hooks/usePsychology.ts` - Hooks frontend usando los endpoints
- `apps/desktop/src/hooks/usePsychologyE2E.ts` - Tests E2E flow psychology
- `internal/api/server.go` - Endpoints Go implementados para T2
- `odd/tasks/tauri-sidecar-fase3.md` - Bitácora de desarrollo T1-T5

---

**Propietario:** architecture-team | IP Proyectos y Soluciones  
**Revisado por:** @lordastaroth (reviewer of record)  
**Próxima revisión:** Post-release v0.3.0 o ante cambios significativos en endpoints
---

*Fin del documento API-REFERENCE-PSYCHOLOGY v0.3.0*
