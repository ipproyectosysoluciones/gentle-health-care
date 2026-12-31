# ADR-001: Definir Contrato RPC para Integración Gentle-dot

**Versión:** 0.3.0  
**Estado:** Aceptado  
**Documento de referencia:** Paper Fundacional v0.3 / PSYCHOLOGY-RPC-CONTRACT.md  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  
**Fecha:** 2026-12-29

## Contexto

En la Fase 4 (Ecosistema + Polish) de Gentle Health Care v0.3, se requiere integrar el sidecar `engram-psychology` con el ecosistema gentle-dot a través de un contrato RPC formal. Anteriormente, la comunicación ocurría mediante llamadas Tauri `invoke` a HTTP endpoints en `localhost:7438` sin un contrato RPC definido oficialmente.

## Decisión

Definir y documentar un contrato RPC formal para los 6 métodos psychology, con las siguientes características:

### 1. Ubicación del Contrato
- **Archivo:** `docs/02-architecture/PSYCHOLOGY-RPC-CONTRACT.md` (nuevo documento creado)
- **Formato:** Markdown con definiciones JSON de métodos, parámetros y respuestas
- **Versionado:** Integrado en el versionado v0.3.0 del proyecto

### 2. Métodos RPC Definidos

Los siguientes 6 métodos RPC fueron definidos y documentados:

1. **psychology_search** - Búsqueda en vector store/BM25
2. **psychology_upsert** - Insertar/actualizar registro psicológico
3. **psychology_get_exercise** - Obtener ejercicio por tipo/contexto
4. **psychology_complete** - Completar ejercicio y registrar respuesta
5. **psychology_patterns** - Detectar patrones de burnout
6. **psychology_checkin** - Registrar check-in emocional

### 3. Mapeo con Endpoints HTTP

| Método RPC | Endpoint Físico | Puerto | Observación |
|---|---|---|---|
| psychology_search | /search | 7438 | POST JSON |
| psychology_upsert | /upsert | 7438 | POST JSON |
| psychology_get_exercise | /get_exercise | 7438 | POST JSON |
| psychology_complete | /complete_exercise | 7438 | POST JSON |
| psychology_patterns | /patterns | 7438 | POST JSON |
| psychology_checkin | /checkin | 7438 | POST JSON |

**Nota:** El prefijo lógico `/psychology/v1` mapea al endpoint físico `:7438` para mantener compatibilidad con implementaciones existentes.

### 4. Contrato MCP Estándar

Adicionalmente, el sidecar expone las mismas 6 herramientas mediante MCP stdio para agentes externos, permitiendo compartir código entre:
- Frontend (Tauri invoke → HTTP :7438)
- Backend/RPC (contrato documentado en este ADR)
- Agentes externos (MCP stdio)

### 5. Beneficios

- **Consistencia:** Tipos centralizados en un solo documento
- **Compatibilidad:** Mapeo claro con endpoints existentes
- **Extensibilidad:** Fácil adicionar nuevos métodos en futuras fases
- **Documentación:** Reduce la dispersión de tipos en `tauri-api.ts`
- **Ecosistema:** Facilita integración con gentle-dot y otros agentes

### 6. Consecuencias

**Positivas:**
- Contract-first approach para desarrollo F2 (widgets gpui)
- Facilita testing y mocking de endpoints
- Documentación auto-suficiente para nuevos desarrolladores
- Enable parallel development entre frontend, backend y agentes

**Negativas (mitigables):**
- Requiere mantenimiento cuando se añaden nuevos endpoints
- Necesita sincronización con cambios en el sidecar Go
- Sobrecarga inicial de documentación

### 7. Relacionado con

- `docs/architecture/GENTLE_HEALTH_CARE_v0.3.md` - Arquitectura general
- `apps/desktop/src/lib/tauri-api.ts` - Tipos TypeScript implementados
- `apps/desktop/src/hooks/usePsychology.ts` - Hooks frontend
- `odd/tasks/tauri-sidecar-fase3.md` - Bitácora desarrollo T1-T5
- `F3: Release v0.3.0` - Versionado del producto

### 8. Aprobado por

- architecture-team
- IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez

## Historial de Cambios

| Fecha | Cambio | Autor |
|---|---|---|
| 2026-12-29 | Creación inicial del ADR y contrato RPC | architecture-team |
---

*Fin del documento ADR-001-rpc-contract v0.3.0*
