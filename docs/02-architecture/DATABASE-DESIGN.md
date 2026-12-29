---
title: Database Design
owner: architecture-team
sources:
  - packages/core/src/repositories/**
verified: 2df65ed
status: current
---

# GENTLE HEALTH CARE

## Database Design (Diseño de base de datos)

**Versión:** 0.2  
**Estado:** Borrador de diseño de base de datos para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El Database Design (Diseño de base de datos) define el esquema de almacenamiento para la información sensible de Gentle Health Care y la organización de la memoria contextual en Engram.

El presente documento es una derivación del Paper Fundacional (Sección 9.3) y del PRD (Secciones 7 y 5.13).

# 2. Alcance

- Sidecar engram-psychology (BadgerDB cifrado): datos sensibles, registros emocionales, consentimientos, configuración de protocolos, retenciones y actividades de bienestar.
- Engram: preferencias y recuerdos no clínicos autorizados.
- Registros clínicos futuros: tratamiento y separación adicionales.

# 3. Modelo de datos

## 3.1. Almacenamiento sensible en el sidecar engram-psychology (BadgerDB)

En v0.3 el almacenamiento sensible ya no es relacional: **PostgreSQL fue eliminado**. Los registros clínicos se persisten como **documentos KV cifrados (AES-256-GCM)** en BadgerDB dentro del sidecar `engram-psychology`, organizados en cuatro modelos clínicos: `RegistroEmocional`, `EjercicioPsicologico`, `PatronBurnout` y `ConocimientoPsicoeducativo`. La búsqueda híbrida combina índices **HNSW** (vectorial, embeddings multilingual-e5-base) y **BM25** (léxico, analizador español) con fusión RRF. Las entidades que se detallan a continuación se conservan como **diccionario de datos lógico**; su persistencia física es KV (un documento por registro), no tablas relacionales.

### 3.1.1. PerfilLocal

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador del perfil único |
| nombre_visual | Texto | Identificador de visualización |
| fecha_creacion | Fecha | Fecha de creación |

### 3.1.2. Consentimientos

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador del consentimiento |
| perfil_id | Referencia | Perfil al que pertenece |
| tipo | Texto | Tipo de tratamiento autorizado |
| estado | Texto | Activo / Revocado |
| fecha_inicio | Fecha | Fecha de inicio |
| fecha_revocacion | Fecha | Fecha de revocación |

### 3.1.3. RegistrosEmocionales

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador del registro |
| perfil_id | Referencia | Perfil al que pertenece |
| consentimiento_id | Referencia | Consentimiento aplicable |
| fecha_hora | Fecha | Fecha y hora del registro |
| estado_emocional | Texto | Estado emocional seleccionado |
| nivel_estres | Número | Nivel de estrés (configurable 0 a 10) |
| categorias_emocionales | Texto | Categorías opcionales |
| comentario | Texto | Comentario opcional |

### 3.1.4. FactoresDesencadenantes

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador del factor |
| registro_id | Referencia | Registro emocional asociado |
| factor | Texto | Situación desencadenante |
| comentario | Texto | Observación opcional |

### 3.1.5. ConfigProtocolos

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador del protocolo |
| perfil_id | Referencia | Perfil aplicado |
| protocolo | Texto | Protocolo configurado |
| configuracion | Texto | Configuración |
| estado | Texto | Estado |

### 3.1.6. PreferenciasRetencion

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador |
| perfil_id | Referencia | Perfil |
| tipo_dato | Texto | Tipo de dato |
| politica | Texto | Política de retención |
| duracion | Texto | Duración |
| estado | Texto | Estado |

### 3.1.7. ActividadesBienestar

| Campo | Tipo | Descripción |
|---|---|---|
| id | Identificador | Identificador |
| perfil_id | Referencia | Perfil |
| tipo | Texto | Tipo de actividad |
| inicio | Fecha | Inicio |
| fin | Fecha | Fin |
| estado | Texto | Estado |
| consentimiento_id | Referencia | Consentimiento |

## 3.2. Memoria contextual en Engram

| Concepto | Responsabilidad |
|---|---|
| Preferencias | Modalidad, horarios, notificaciones, configuración |
| Recuerdos no clínicos | Hechos autorizados por el usuario |

Engram no recibirá automáticamente historias clínicas, transcripciones sensibles ni registros emocionales detallados.

# 4. Esquema lógico

> En v0.3 la persistencia física es KV (BadgerDB); el diagrama siguiente representa la vista lógica de las entidades y sus relaciones, no tablas relacionales.

```mermaid
flowchart TD
    A[PerfilLocal unico] --> B[Consentimientos]
    A --> C[RegistrosEmocionales]
    A --> D[ConfigProtocolos]
    A --> E[PreferenciasRetencion]
    A --> F[ActividadesBienestar]
    C --> G[FactoresDesencadenantes]
    B --> C
    E --> C
```

# 5. Políticas de retención y eliminación

- La retención será configurable por el usuario.
- La eliminación integral deberá contemplar el sidecar engram-psychology (BadgerDB), Engram, archivos locales y respaldos.
- La exportación deberá utilizar un formato documentado.

# 6. Seguridad de los datos

- Cifrado en reposo AES-256-GCM de BadgerDB y respaldos (clave keyfile-0600 o derivada Argon2id).
- Control de acceso.
- Minimización de datos.
- No registrar contenido emocional en logs técnicos.

# ANEXO A. Referencias

1. PRD v0.2 — Sección 7 (Clasificación de información) y Sección 5.13 (GH-F13).
2. Paper Fundacional v0.2 — Sección 9.3 (Separación de datos).

---

**Fin del Database Design v0.3.**
