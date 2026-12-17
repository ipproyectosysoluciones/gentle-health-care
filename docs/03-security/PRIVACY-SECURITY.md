---
title: PRIVACY SECURITY
owner: security-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Privacy and Security Policy (Política de privacidad y seguridad)

**Versión:** 0.2  
**Estado:** Borrador de política para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El presente documento establece la política de privacidad y seguridad de Gentle Health Care.

La política es una derivación de los principios del Paper Fundacional (Sección 10) y de los requisitos del PRD (Sección 7).

# 2. Principios de privacidad

1. Consentimiento explícito.
2. Minimización de datos.
3. Almacenamiento local.
4. Cifrado de información sensible.
5. Acceso restringido.
6. Separación de permisos.
7. Control de retención.
8. Eliminación verificable.
9. Transparencia sobre el procesamiento.
10. Ausencia de explotación comercial de conversaciones emocionales.

# 3. Clasificación de la información

| Categoría | Ejemplos | Almacenamiento previsto |
|---|---|---|
| Preferencias | Idioma, horarios, notificaciones | Configuración local |
| Datos personales | Perfil e identificador | Almacenamiento local protegido |
| Datos emocionales | Check-ins, estrés, notas | PostgreSQL protegido |
| Conversaciones | Mensajes de acompañamiento | Política específica de retención |
| Memoria no clínica | Preferencias autorizadas | Engram |
| Datos de voz | Audio temporal | Procesamiento local preferente |

# 4. Controles de seguridad técnica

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

# 5. Requisitos obligatorios

| Código | Requisito |
|---|---|
| RS-001 | Aplicar cifrado en tránsito cuando exista comunicación entre componentes. |
| RS-002 | Proteger los datos sensibles almacenados. |
| RS-003 | Aplicar control de acceso. |
| RS-004 | No registrar contenido emocional en logs técnicos. |
| RS-005 | No enviar datos sensibles a Engram automáticamente. |
| RS-006 | No compartir información individual con empleadores. |
| RS-007 | Solicitar consentimiento para operaciones que impliquen datos sensibles. |
| RS-008 | Permitir revocar consentimientos. |
| RS-009 | Documentar las operaciones de acceso y modificación. |
| RS-010 | Establecer una política de retención y eliminación. |
| RS-011 | Evitar secretos y credenciales dentro de registros o respaldos sin protección. |
| RS-012 | Documentar cualquier transferencia de información fuera del dispositivo. |
| RS-013 | Asociar los controles de acceso y protección de datos a un único perfil local. |
| RS-014 | Evitar mecanismos de administración multiusuario dentro de una instalación. |
| RS-015 | Garantizar que la eliminación del perfil contemple todos los almacenes de información asociados. |

# 6. Privacidad frente a empleadores

Gentle Health Care no deberá proporcionar información emocional individual a empleadores, responsables de equipos ni administradores de sistemas.

Tampoco deberá utilizarse para evaluar trabajadores, asignar calificaciones de desempeño o tomar decisiones de contratación.

# 7. Alcance en el MVP

En la versión MVP se aplicarán los principios y controles descritos, quedando pendiente la implementación completa de respaldos cifrados y recuperación en fases posteriores.

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 10 (Privacidad y protección de datos).
2. PRD v0.2 — Sección 7 (Requisitos de privacidad y seguridad).

---

**Fin del Privacy and Security Policy v0.2 — Borrador para revisión.**
