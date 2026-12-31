---
title: AI SAFETY
owner: security-team
sources:
  - packages/core/src/services/burnout-prevention-service.ts
  - apps/desktop/src/CompanionChat.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## AI Safety Policy (Política de seguridad de la IA)

**Versión:** 0.2  
**Estado:** Borrador de política para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El presente documento establece la política de seguridad para el asistente de inteligencia artificial de Gentle Health Care.

# 2. Riesgos de IA identificados

| Código | Riesgo | Tratamiento requerido |
|---|---|---|
| R-001 | Interpretación erróea de señales emocionales | Respuestas prudentes y límites explícitos |
| R-002 | Falsa sensación de atención clínica | Comunicación clara del alcance |
| R-003 | Exposición de datos sensibles | Protección, minimización y control de acceso |
| R-004 | Dependencia excesiva del asistente | Promover autonomía y apoyo humano |
| R-005 | Respuestas inadecuadas ante crisis | Protocolo validado profesionalmente |
| R-006 | Contenido científico incorrecto | Revisión y trazabilidad de fuentes |
| R-007 | Notificaciones invasivas | Control completo del usuario |
| R-008 | Sesgo hacia la responsabilidad individual | Considerar factores organizacionales |
| R-009 | Transferencia involuntaria de datos | Separación de servicios y permisos |
| R-010 | Clasificación incorrecta del burnout | Prohibir diagnóstico automatizado |
| R-011 | Acceso no autorizado al dispositivo | Protección del perfil y datos locales |
| R-012 | Eliminación incompleta de datos | Procedimiento de eliminación verificable |

# 3. Límites de respuesta del asistente

El asistente deberá rechazar o redirigir solicitudes que pretendan convertirlo en:

- Programador.
- Depurador de código.
- Asistente de infraestructura.
- Evaluador de productividad.
- Profesional que emite diagnósticos.
- Prescriptor de medicamentos.
- Servicio de emergencias.

# 4. Controles de seguridad de la IA

- El asistente no diagnosticará ni prescribirá (ADR-004).
- No utilizará el miedo para retener al usuario.
- No generará falsas alarmas.
- Priorizará la seguridad sobre la continuidad de la conversación.
- Los protocolos de riesgo serán revisados y validados por profesionales.

# 5. Alcance en el MVP

En el MVP se aplicarán los límites de respuesta y los controles de contenido, quedando pendiente la evaluación de riesgos de modelos de lenguaje y las pruebas de respuestas adversas.

# ANEXO A. Referencias

1. PRD v0.2 — Sección 13 (Riesgos identificados) y Sección 6 (Límites de respuesta).
2. Technical Design Document v0.2 — Sección 2.4 (ADR-004).

---

**Fin del AI Safety Policy v0.2 — Borrador para revisión.**
