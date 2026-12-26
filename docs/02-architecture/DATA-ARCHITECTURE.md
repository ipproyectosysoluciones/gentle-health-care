---
title: DATA ARCHITECTURE
owner: architecture-team
sources:
  - packages/core/src/repositories/**
  - packages/core/src/services/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Data Architecture (Arquitectura de datos)

**Versión:** 0.2  
**Estado:** Borrador de arquitectura de datos para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El Data Architecture (Arquitectura de datos) describe cómo se organiza la información en Gentle Health Care: los dominios de datos, los flujos, el ciclo de vida y la separación de responsabilidades.

# 2. Dominios de datos

| Categoría | Ejemplos | Almacenamiento previsto |
|---|---|---|
| Preferencias | Idioma, horarios, notificaciones | Configuración local |
| Datos personales | Perfil e identificador | Almacenamiento local protegido |
| Datos emocionales | Check-ins, estrés, notas | PostgreSQL protegido |
| Conversaciones | Mensajes de acompañamiento | Política específica de retención |
| Memoria no clínica | Preferencias autorizadas | Engram |
| Datos de voz | Audio temporal | Procesamiento local preferente |

# 3. Ciclo de vida de la información

```mermaid
flowchart TD
    A[Crear registro] --> B[Verificar consentimiento]
    B --> C{¿Autorizado?}
    C -->|No| D[No almacenar]
    C -->|Sí| E[Asociar al perfil local único]
    E --> F[Clasificar información]
    F --> G[Almacenar en PostgreSQL protegido]
    G --> H[Aplicar política de retención]
    H --> I[Permitir consulta, exportación o eliminación]
```

# 4. Identidad y separación

- Cada instalación mantiene un único perfil local.
- Los datos emocionales y conversaciones se vinculan al perfil único.
- La memoria contextual autorizada se separa de la información sensible.
- La eliminación integral contempla todos los almacenes asociados al perfil.

# 5. Responsabilidades

- Minimización de datos.
- Consentimiento explícito.
- Retención configurable.
- Eliminación verificable.
- Exportación documentada.

---

**Fin del Data Architecture v0.2 — Borrador para revisión.**
