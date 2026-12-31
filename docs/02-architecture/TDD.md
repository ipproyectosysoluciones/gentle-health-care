---
title: TDD
owner: architecture-team
sources:
  - packages/core/src/**/*.test.ts
  - apps/desktop/src/**/*.test.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Technical Design Document (TDD)

**Versión:** 0.2  
**Estado:** Borrador técnico para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El Technical Design Document (TDD) complementa el Paper Fundacional y el PRD con la especificación técnica necesaria para el desarrollo de Gentle Health Care.

El presente documento define las decisiones arquitectónicas, el stack tecnológico de referencia, la arquitectura de componentes, el modelo local-first, los contratos técnicos con el ecosistema Gentle y las consideraciones de seguridad técnica.

No sustituye los principios psicológicos, éticos, legales y de privacidad del Paper Fundacional. Es una derivación técnica de esos principios.

Los valores cuantitativos de rendimiento, consumo de memoria y tiempos de respuesta se establecerán en el diseño técnico posterior, una vez identificados el hardware mínimo objetivo y los modelos locales compatibles.

# 2. Decisiones arquitectónicas

## 2.1. ADR-001: Arquitectura local-first

**Decisión:** Gentle Health Care se ejecutará bajo arquitectura local-first.

Conforme el Paper Fundacional (Sección 9.4) y el RNF-001 del PRD, el objetivo es que el producto pueda funcionar sin enviar conversaciones ni datos emocionales a servicios externos.

Se priorizará:

- Procesamiento local.
- Modelos locales compatibles.
- PostgreSQL local.
- Engram local.
- Reconocimiento de voz local.
- Síntesis de voz local.
- Repositorio RAG local.
- Actualizaciones controladas.
- Ausencia de telemetría de contenido.

## 2.2. ADR-002: Separación de memoria contextual y datos sensibles

**Decisión:** El sistema mantendrá separación estricta entre memoria contextual y datos sensibles.

- Engram conservará preferencias, modalidad de comunicación y recuerdos no clínicos autorizados por el usuario.
- PostgreSQL almacenará registros emocionales, historial de niveles de estrés, consentimientos, configuración de protocolos, preferencias de retención, actividades de bienestar e información de seguridad necesaria, según consentimiento y necesidad.

Los registros clínicos, si en una fase futura llegaran a existir, deberán tener un tratamiento y una separación adicionales.

## 2.3. ADR-003: Perfil único local por instalación

**Decisión:** Cada instalación mantendrá un único perfil local.

No se implementará multiusuario ni selección de perfiles dentro de una misma instalación.

## 2.4. ADR-004: El asistente no diagnostica ni prescribe

**Decisión:** Gentle Health Care no emitirá diagnósticos ni prescripciones.

El asistente ofrecerá acompañamiento, orientación psicoeducativa y ejercicios breves dentro de límites revisados por profesionales. Los protocolos de seguridad se aplicarán cuando existan señales de riesgo.

## 2.5. ADR-005: RAG local con licencias verificadas

**Decisión:** El conocimiento del asistente provendrá de documentación identificable, verificable y autorizada.

Cada documento incorporado deberá registrar identificador, título, autor, institución, fecha, URL, idioma, licencia, condiciones de redistribución, permiso de adaptación, condiciones de uso comercial y fecha de revisión.

# 3. Stack tecnológico

## 3.1. Componentes del ecosistema

| Componente | Responsabilidad |
|---|---|
| Gentle Dot | Entorno de ejecución y acceso al asistente |
| Gentle Shell | Motor de ejecución de la asistencia conversacional |
| Engram | Memoria contextual autorizada |
| PostgreSQL | Almacenamiento protegido de información sensible |
| Gentle AI | Distribución, instalación, configuración y actualización |
| Knowledge RAG | Repositorio documental de contenido científico y psicoeducativo |

## 3.2. Versiones de referencia

| Componente | Versión |
|---|---:|
| Gentle Shell | 5.0.0 |
| Engram | 3.7.2 |
| Gentle AI | 5.0.0 |
| PostgreSQL | Versión estable compatible por determinar |

## 3.3. Capacidades operativas

- Procesamiento local.
- Modelos locales compatibles.
- PostgreSQL local.
- Engram local.
- STT/TTS local.
- RAG local.
- Actualizaciones controladas.
- Ausencia de telemetría de contenido.

# 4. Arquitectura de componentes

## 4.1. Componentes del producto

| Componente | Responsabilidad |
|---|---|
| Gentle Health Care Core | Reglas de negocio y coordinación de módulos |
| User Interface | Interacción con el usuario |
| Emotional Services | Gestión de registros y funciones emocionales |
| Safety Engine | Evaluación de señales y aplicación de protocolos |
| Knowledge/RAG | Consulta de contenido autorizado |
| PostgreSQL | Datos sensibles y registros personales |
| Engram | Preferencias y recuerdos no clínicos autorizados |
| Gentle Dot | Punto inicial de interacción e integración |
| Gentle Shell | Infraestructura conversacional |
| Gentle AI | Distribución, instalación y configuración |

## 4.2. Componentes del ecosistema

### 4.2.1. Gentle Dot

Entorno de ejecución y acceso al asistente. Punto de integración inicial.

### 4.2.2. Gentle Shell

Motor de ejecución de la asistencia conversacional, sujeto a validación de compatibilidad.

### 4.2.3. Engram

Memoria contextual autorizada, preferencias y recuerdos no clínicos que el usuario decide conservar.

### 4.2.4. Gentle AI

Distribución, instalación, configuración y actualización del paquete.

### 4.2.5. Knowledge RAG

Repositorio documental de contenido científico, psicoeducativo y de salud laboral.

# 5. Arquitectura local-first

Gentle Health Care tendrá identidad, configuración y comportamiento propios.

Su ejecución inicial se realizará dentro de Gentle Dot, sin depender de agentes especializados en programación.

El objetivo es que el producto pueda funcionar sin enviar conversaciones o datos emocionales a servicios externos.

Se priorizará:

- Procesamiento local.
- Modelos locales compatibles.
- PostgreSQL local.
- Engram local.
- Reconocimiento de voz local.
- Síntesis de voz local.
- Repositorio RAG local.
- Actualizaciones controladas.
- Ausencia de telemetría de contenido.

Las actualizaciones de software podrán requerir conexión, pero la función de acompañamiento no deberá depender permanentemente de Internet.

# 6. Contratos técnicos

## 6.1. Contrato con Gentle Dot

La lógica de Gentle Health Care debe ser independiente del asistente anfitrión.

La integración con Gentle Dot no debe ser un requisito para ejecutar las funciones locales esenciales.

## 6.2. Contrato con Gentle Shell

Las interfaces de Gentle Shell deben validarse con documentación y pruebas de sus versiones objetivo.

No se deben asumir funciones internas que no estén documentadas.

## 6.3. Contrato con Engram

Engram será la memoria contextual autorizada.

Debe respetar consentimiento, separación con información sensible y control de retención.

## 6.4. Contrato con Gentle AI

Gentle AI será el medio previsto para distribuir y configurar el paquete dentro del ecosistema Gentleman Programming.

## 6.5. Contrato con Knowledge RAG

El repositorio documental deberá conservar procedencia, licencias, condiciones de uso y trazabilidad.

# 7. Seguridad técnica

Se contemplarán:

- Cifrado de bases de datos y respaldos.
- Gestión segura de claves.
- Autenticación local.
- Control de acceso por roles.
- Separación de procesos.
- Registro de accesos administrativos sin almacenar contenido emocional.
- Protección contra exportaciones no autorizadas.
- Copias de seguridad cifradas.
- Procedimientos de recuperación.
- Pruebas de seguridad.

Además, según los requisitos del PRD:

- RS-001: Aplicar cifrado en tránsito cuando exista comunicación entre componentes.
- RS-002: Proteger los datos sensibles almacenados.
- RS-003: Aplicar control de acceso.
- RS-004: No registrar contenido emocional en logs técnicos.
- RS-005: No enviar datos sensibles a Engram automáticamente.
- RS-007: Solicitar consentimiento para operaciones que impliquen datos sensibles.

# 8. Riesgos técnicos y decisiones pendientes

Antes de cerrar el diseño técnico se deben verificar:

1. Interfaces disponibles de Gentle Dot.
2. Capacidades de integración de Gentle Shell.
3. Contratos y mecanismos de persistencia de Engram.
4. Capacidades de distribución de Gentle AI.
5. Compatibilidad de PostgreSQL con el entorno local objetivo.
6. Estrategia de autenticación y protección de datos locales.
7. Modelos de lenguaje que puedan ejecutarse localmente.
8. Opciones locales de STT y TTS.
9. Sistema de empaquetado y actualización.
10. Compatibilidad con los sistemas operativos objetivo.
11. Mecanismo de identificación y protección del perfil único.
12. Procedimiento de respaldo, restauración y eliminación integral.

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Secciones 9, 10, 11, 12, 13, 14, 15, 16, 17.
2. PRD v0.2 — Secciones 7, 8, 9, 17.
3. World Health Organization. (2022). *Guidelines on mental health at work*.
4. World Wide Web Consortium. (2024). *Web Content Accessibility Guidelines (WCAG) 2.2*.

# ANEXO B. Glosario

| Término | Definición |
|---|---|
| Emotional Check-in | Registro voluntario del estado emocional. |
| Stress Monitor | Seguimiento descriptivo del estrés. |
| Active Breaks | Pausas activas y descansos saludables. |
| Emotional Companion | Asistente de acompañamiento emocional. |
| Impostor Support | Apoyo ante inseguridad profesional. |
| Creative Reflection | Reflexión y organización de pensamientos. |
| Voice Companion | Comunicación mediante voz. |
| Burnout | Fenómeno ocupacional relacionado con estrés laboral crónico no gestionado. |
| RAG | Recuperación de información documental para generar respuestas fundamentadas. |
| STT | Reconocimiento de voz a texto. |
| TTS | Síntesis de texto a voz. |
| Local-first | Diseño que prioriza procesamiento y almacenamiento local. |

---

**Fin del Technical Design Document v0.2 — Borrador para revisión.**
