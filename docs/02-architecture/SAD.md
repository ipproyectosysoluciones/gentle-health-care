---
title: Software Architecture Document (SAD)
owner: architecture-team
sources:
  - packages/core/src/**
  - apps/desktop/src/**
verified: 2df65ed
status: current
---

# GENTLE HEALTH CARE

## Software Architecture Document (SAD)

**Versión:** 0.2  
**Estado:** Borrador de arquitectura para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El Software Architecture Document (SAD) describe la arquitectura de software de Gentle Health Care.

El presente documento se deriva del Paper Fundacional y del PRD, y complementa al Technical Design Document con la visión arquitectónica necesaria para la construcción del producto.

Define la estructura de componentes, los módulos, los flujos de datos y las restricciones que guiarán el diseño y la implementación.

# 2. Alcance del documento

El SAD cubre la arquitectura del producto Gentle Health Care y su relación con el ecosistema Gentle.

No sustituye la revisión de requisitos, los protocolos clínicos, las políticas de privacidad ni los procesos de validación técnica.

# 3. Principios arquitectónicos

1. Local-first: el producto opera localmente para las funciones esenciales.
2. Privacidad por diseño: consentimiento, minimización, retención y control de eliminación.
3. Separación de responsabilidades: lógica de negocio, datos, seguridad y conocimiento.
4. No diagnóstico ni prescripción: el asistente acompaña sin sustituir evaluación profesional.
5. Control del usuario: preferencias, notificaciones y memoria consentidas.

# 4. Arquitectura de software

## 4.1. Vista de contexto

Gentle Health Care se integra con:

- Gentle Dot: entorno de ejecución y acceso al asistente.
- Gentle Shell: infraestructura conversacional.
- Engram: memoria contextual autorizada.
- engram-psychology (sidecar clínico): almacenamiento protegido y cifrado de información sensible (BadgerDB + índices HNSW/BM25).
- Gentle AI: distribución, instalación y configuración.
- Knowledge RAG: contenido científico y psicoeducativo.

## 4.2. Vista de componentes

| Componente | Responsabilidad |
|---|---|
| Gentle Health Care Core | Reglas de negocio y coordinación de módulos |
| User Interface | Interacción con el usuario |
| Emotional Services | Gestión de registros y funciones emocionales |
| Safety Engine | Evaluación de señales y aplicación de protocolos |
| Knowledge/RAG | Consulta de contenido autorizado |
| engram-psychology (sidecar) | Datos clínicos sensibles y registros personales (BadgerDB cifrado) |
| Engram | Preferencias y recuerdos no clínicos autorizados |
| Gentle Dot | Punto inicial de interacción e integración |
| Gentle Shell | Infraestructura conversacional |
| Gentle AI | Distribución, instalación y configuración |

## 4.3. Vista lógica de módulos

| Módulo | Responsabilidad | Almacenamiento |
|---|---|---|
| Perfil y preferencias (GH-F01) | Configuración, consentimiento, privacidad | Configuración local / Engram |
| Emotional Check-in (GH-F02) | Registro voluntario del estado emocional | engram-psychology |
| Stress Monitor (GH-F03) | Seguimiento voluntario del estrés | engram-psychology |
| Active Breaks (GH-F04) | Pausas y descansos | Configuración local |
| Healthy Work (GH-F05) | Hábitos laborales saludables | Contenido educativo / Engram |
| Emotional Companion (GH-F06) | Conversación de acompañamiento | Política de retención |
| Impostor Support (GH-F07) | Apoyo ante inseguridad profesional | Conversaciones |
| Creative Reflection (GH-F08) | Reflexión y organización | Notas personales |
| Burnout Prevention (GH-F09) | Educación y prevención | RAG |
| Voice Companion (GH-F10) | Interacción opcional por voz | Local |
| Personal Insights (GH-F11) | Tendencias personales | engram-psychology |
| Safety Protocol (GH-F12) | Respuestas ante riesgo | Motor de seguridad |
| Data Management (GH-F13) | Control de datos | engram-psychology / Engram / archivos |
| Notifications (GH-F14) | Recordatorios configurables | Configuración local |

# 5. Arquitectura de datos

El sistema contempla dos dominios de almacenamiento:

- Memoria contextual: Engram, para preferencias y recuerdos no clínicos autorizados.
- Información sensible: sidecar engram-psychology (BadgerDB cifrado AES-256-GCM + índices HNSW/BM25), para registros emocionales, estrés, consentimientos, protocolos, retenciones y actividades.

La separación responde al principio de minimización y al control de retención.

# 6. Arquitectura de infraestructura

- Entorno inicial: Gentle Dot.
- Funciones esenciales: sin dependencia de servicios externos.
- Distribución: Gentle AI.
- Actualizaciones: controladas.
- Respaldo y recuperación: respaldos cifrados.

# 7. Decisiones de arquitectura relacionadas

Las decisiones adoptadas se registran como ADR en `docs/02-architecture/adr/`:

- Arquitectura local-first.
- Separación de memoria contextual y datos sensibles.
- Perfil único local.
- No diagnóstico ni prescripción.
- RAG local con licencias verificadas.

# 8. Restricciones arquitectónicas

- La lógica del producto debe ser independiente del asistente anfitrión.
- Las interfaces del ecosistema deben validarse antes de usarse.
- El acceso al sidecar engram-psychology debe limitarse a los servicios autorizados (bind `127.0.0.1`).
- La capa RAG no debe incorporar fuentes sin licencia comprobada.
- Los módulos de seguridad no deben depender exclusivamente de la recuperación documental.
- No se requiere administración multiusuario dentro de una instalación.

# ANEXO A. Referencias

1. Paper Fundacional v0.2.
2. PRD v0.2 — Sección 9 (Arquitectura lógica prevista).
3. Technical Design Document v0.2.

---

**Fin del Software Architecture Document v0.3.**
