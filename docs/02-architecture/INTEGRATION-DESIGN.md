---
title: Integration Design
owner: architecture-team
sources:
  - apps/desktop/src/**
  - packages/core/src/services/**
verified: 2df65ed
status: current
---

# GENTLE HEALTH CARE

## Integration Design (Diseño de integración)

**Versión:** 0.2  
**Estado:** Borrador de diseño de integración para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El Integration Design (Diseño de integración) define cómo Gentle Health Care se integra con el ecosistema Gentle y con los componentes externos necesarios para su funcionamiento.

# 2. Integraciones del ecosistema

| Integración | Componente | Responsabilidad |
|---|---|---|
| Ejecución | Gentle Dot | Entorno de ejecución y acceso al asistente |
| Conversación | Gentle Shell | Motor de ejecución de la asistencia conversacional |
| Memoria | Engram | Memoria contextual autorizada |
| Distribución | Gentle AI | Distribución, instalación y configuración |
| Conocimiento | Knowledge RAG | Repositorio documental |

# 3. Principio de independencia

La lógica de Gentle Health Care debe ser independiente del asistente anfitrión.

La integración con Gentle Dot no debe ser requisito para las funciones locales esenciales.

# 4. Contratos y puntos de integración

## 4.1. Gentle Dot

Punto inicial de interacción e integración.

## 4.2. Gentle Shell

Infraestructura conversacional, sujeta a validación de compatibilidad.

## 4.3. Engram

Memoria contextual autorizada, con consentimiento y retención.

## 4.4. Gentle AI

Distribución, instalación, configuración y actualización.

## 4.5. Knowledge RAG

Contenido con procedencia, licencia y trazabilidad.

# 5. Manejo de versiones

- Validar interfaces contra versiones objetivo antes de establecer contratos.
- No asumir funciones internas no documentadas.

# 6. Restricciones

- No implementar administración multiusuario dentro de una instalación.
- No enviar datos sensibles a servicios externos sin consentimiento explícito.

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 16 (Modelo de distribución).
2. PRD v0.2 — Sección 9.2 (Restricciones de arquitectura) y Sección 17 (Dependencias).

---

**Fin del Integration Design v0.2 — Borrador para revisión.**
