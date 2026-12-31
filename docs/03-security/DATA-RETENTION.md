---
title: DATA RETENTION
owner: security-team
sources:
  - packages/core/src/services/user-service.ts
  - apps/desktop/src/SettingsPrivacy.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Data Retention Policy (Política de retención de datos)

**Versión:** 0.2  
**Estado:** Borrador de política para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

El presente documento establece la política de retención de datos de Gentle Health Care.

# 2. Alcance en el MVP

La política aplica a los datos personales, emocionales, de conversación y de configuración gestionados por el MVP, respetando el consentimiento del usuario.

# 3. Política de retención

- La retención será configurable por el usuario.
- Los datos emocionales y de conversación se regirán por la política específica de retención autorizada mediante consentimiento.
- Los datos sensibles se almacenarán protegidos en PostgreSQL.
- La memoria contextual no clínica se gestionará en Engram con consentimiento.

# 4. Ciclo de vida de la información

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

# 5. Eliminación integral

- RF-116: ejecutar la eliminación del perfil único y sus datos asociados en PostgreSQL, Engram, archivos locales y respaldos, conforme a la política de retención y los requisitos legales aplicables.

# 6. Exportación

- RF-098: permitir exportar registros personales con un formato documentado.

# ANEXO A. Referencias

1. PRD v0.2 — Sección 5.13 (GH-F13 Data Management) y Sección 7.3 (Principio de minimización).
2. Paper Fundacional v0.2 — Sección 9.3 (Separación de datos).

---

**Fin del Data Retention Policy v0.2 — Borrador para revisión.**
