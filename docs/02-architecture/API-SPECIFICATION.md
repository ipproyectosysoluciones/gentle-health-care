---
title: API SPECIFICATION
owner: architecture-team
sources:
  - apps/desktop/src/**
  - packages/core/src/services/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## API Specification (Especificación de API)

**Versión:** 0.2  
**Estado:** Borrador de especificación de API para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El API Specification (Especificación de API) define los contratos de interfaz para las funciones de Gentle Health Care.

Los endpoints se derivan de los módulos funcionales del PRD (GH-F01 a GH-F14) y de los requisitos funcionales (RF) y de seguridad (RS) asociados.

# 2. Convenciones

- Base path: `/api/v1`.
- Autenticación: identidad local única por instalación.
- Consentimiento: obligatorio para operaciones con datos sensibles.
- Formato: JSON.

# 3. Endpoints

## 3.1. Perfil y preferencias (GH-F01)

| Método | Ruta | Responsabilidad |
|---|---|---|
| GET | /api/v1/profile | Consultar perfil y preferencias |
| PUT | /api/v1/profile | Actualizar preferencias |
| DELETE | /api/v1/profile | Eliminar perfil y datos asociados |

## 3.2. Emotional Check-in (GH-F02)

| Método | Ruta | Responsabilidad |
|---|---|---|
| POST | /api/v1/checkins | Crear registro emocional voluntario |
| GET | /api/v1/checkins | Consultar registros |
| GET | /api/v1/checkins/{id} | Consultar registro |
| DELETE | /api/v1/checkins/{id} | Eliminar registro |

## 3.3. Stress Monitor (GH-F03)

| Método | Ruta | Responsabilidad |
|---|---|---|
| POST | /api/v1/stress | Registrar nivel de estrés |
| GET | /api/v1/stress | Consultar registros |
| GET | /api/v1/stress/trends | Consultar tendencias descriptivas |

## 3.4. Active Breaks (GH-F04)

| Método | Ruta | Responsabilidad |
|---|---|---|
| GET | /api/v1/breaks | Consultar configuración de pausas |
| PUT | /api/v1/breaks | Actualizar configuración de pausas |

## 3.5. Emotional Companion y conversaciones (GH-F06)

| Método | Ruta | Responsabilidad |
|---|---|---|
| POST | /api/v1/conversations | Iniciar conversación de acompañamiento |
| GET | /api/v1/conversations | Consultar conversaciones |
| DELETE | /api/v1/conversations/{id} | Finalizar o eliminar conversación |

## 3.6. Burnout Prevention (GH-F09)

| Método | Ruta | Responsabilidad |
|---|---|---|
| GET | /api/v1/burnout/content | Consultar contenido educativo |
| GET | /api/v1/burnout/signals | Consultar señales de sobrecarga registradas |

## 3.7. Safety Protocol (GH-F12)

| Método | Ruta | Responsabilidad |
|---|---|---|
| POST | /api/v1/safety/assess | Evaluar señales de riesgo |
| POST | /api/v1/safety/escalate | Aplicar protocolo de riesgo |

## 3.8. Personal Insights (GH-F11)

| Método | Ruta | Responsabilidad |
|---|---|---|
| GET | /api/v1/insights | Consultar tendencias personales |

## 3.9. Data Management (GH-F13)

| Método | Ruta | Responsabilidad |
|---|---|---|
| GET | /api/v1/data | Consultar datos almacenados |
| GET | /api/v1/data/export | Exportar registros personales |
| DELETE | /api/v1/data | Eliminar información personal |

## 3.10. Notifications (GH-F14)

| Método | Ruta | Responsabilidad |
|---|---|---|
| GET | /api/v1/notifications | Consultar configuración |
| PUT | /api/v1/notifications | Actualizar configuración |

# 4. Respuestas y códigos

- 200: Operación exitosa.
- 201: Recurso creado.
- 204: Eliminación exitosa.
- 400: Solicitud inválida.
- 401: No autenticado.
- 403: Sin autorización para el recurso.
- 404: Recurso no encontrado.

# 5. Seguridad en la API

- Cifrado en tránsito cuando exista comunicación entre componentes.
- Consentimiento para operaciones con datos sensibles.
- No registrar contenido emocional en logs técnicos.
- Control de acceso por roles.

# ANEXO A. Referencias

1. PRD v0.2 — Secciones 5, 7 y 13.
2. Technical Design Document v0.2 — Sección 6.

---

**Fin del API Specification v0.2 — Borrador para revisión.**
