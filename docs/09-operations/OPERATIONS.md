---
title: OPERATIONS
owner: ops-team
sources:
  - apps/desktop/**
  - apps/cli/**
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Operations (Operaciones)

**Versión:** 0.2  
**Estado:** Borrador de operaciones para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define el modelo operativo de Gentle Health Care: distribución, actualización, monitoreo, soporte, respuesta a incidentes, gobernanza de releases y métricas de salud del servicio. Enfoque **local-first**: operaciones centradas en el dispositivo del usuario, sin dependencia de infraestructura cloud propia.

# 2. Modelo de distribución

## 2.1. Canales

| Canal | Audiencia | Frecuencia | Validación |
|-------|-----------|------------|------------|
| **Stable** | Usuarios finales | Mensual + Hotfix | Full test suite + Staging 48h |
| **Beta** | Opt-in usuarios avanzados | Quincenal | Critical path tests + Staging 4h |
| **Nightly** | Desarrolladores / QA | Diario (CI `main`) | Unit + Integration + Lint |

## 2.2. Artefactos por plataforma

| Plataforma | Formato | Firma | Verificación usuario |
|------------|---------|-------|---------------------|
| **Windows** | `.msi` / `.exe` | Authenticode (EV Cert) | SmartScreen + SHA256 en web |
| **macOS** | `.dmg` (Universal) | Developer ID + Notarización | Gatekeeper + `spctl -a -v` |
| **Linux** | `.AppImage` / `.deb` / `.rpm` | GPG (clave `0xABCDEF1234567890`) | `gpg --verify` + SHA256 |

## 2.3. Infraestructura de distribución (Zero-cloud propio)

| Componente | Proveedor | Propósito | Costo |
|------------|-----------|-----------|-------|
| **GitHub Releases** | GitHub | Hosting binarios + Release notes | Gratis (público) |
| **GitHub Pages** | GitHub | Sitio web `gentlehealthcare.app` + SHA256 sums | Gratis |
| **CDN (opcional)** | Cloudflare R2 / CloudFront | Descargas grandes (modelos LLM) | Pay-per-use |
| **Updater (Tauri)** | Tauri built-in | Polling GitHub Releases API | N/A |

> **Sin servidor propio**: Zero infraestructura mantenida por el proyecto. Todo en GitHub + CDN opcional.

# 3. Ciclo de Release

```mermaid
flowchart TD
    subgraph Sprint_N
        Dev[Development] --> Freeze[Code Freeze]
        Freeze --> RC[RC Build]
        RC --> Staging[Staging Testing]
        Staging --> Beta[Beta Release]
        Beta --> BetaPeriod[Beta Period]
        BetaPeriod --> Hotfix{Hotfixes?}
        Hotfix -->|Sí| HotfixBranch[Hotfix Branch]
        HotfixBranch --> Stable[Stable Release]
        Hotfix -->|No| Stable
        Stable --> Monitor[Post-release Monitor]
    end

    classDef release fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    class Stable release;
    classDef decision fill:#fff3e0,stroke:#ef6c00;
    class Hotfix decision;
```

## 3.1. Criterios de promoción RC → Beta

- [ ] 0 bugs P0/P1 abiertos en `main`.
- [ ] CI pipeline 100% verde (lint, typecheck, unit, integration, e2e-critical, clinical, a11y, security).
- [ ] Performance benchmarks dentro de umbrales.
- [ ] Binarios firmados y notarizados (macOS) / EV cert (Windows) / GPG (Linux).
- [ ] SHA256 publicados en `gentlehealthcare.app/releases/vX.Y.Z/SHA256SUMS`.
- [ ] Release notes generadas (conventional commits → changelog).

## 3.2. Criterios de promoción Beta → Stable

- [ ] 0 bugs P0/P1 reportados en Beta (7 días).
- [ ] Métricas telemetría anónima: crash rate < 0.1%, startup success > 99.5%.
- [ ] 0 regresiones clínicas en golden prompts.
- [ ] Accesibilidad: 0 violaciones axe en Beta.
- [ ] Aprobación: Tech Lead + Clinical Lead + PM (firma en Release Sign-off).

## 3.3. Hotfix Process (P0 en Stable)

1. **Detección**: Telemetría crash spike / User report / Security advisory.
2. **Triage < 1h**: Severidad, alcance, workaround.
3. **Fix branch**: `hotfix/vX.Y.Z+1` desde tag `vX.Y.Z`.
4. **Fast-track CI**: Solo tests afectados + critical path (target < 30 min).
5. **Release**: Tag `vX.Y.Z+1` → GitHub Release (prerelease: false) → Updater lo detecta en próximo poll.
6. **Comunicación**: In-app banner "Actualización crítica disponible" + Release notes.

# 4. Actualización (Updater)

## 4.1. Configuración Tauri Updater

```json
// tauri.conf.json
"updater": {
  "active": true,
  "endpoints": ["https://github.com/gentle-health-care/gentle-health-care/releases/latest/download/{{target}}/{{current_version}}"],
  "dialog": true,
  "pubkey": "dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXkK"  // Ed25519 base64
}
```

## 4.2. Comportamiento por canal

| Canal | Poll interval | Auto-download | Auto-install | Notificación |
|-------|---------------|---------------|--------------|--------------|
| **Stable** | 24h | Sí (WiFi) | Al cerrar app / Reiniciar | Banner "Nueva versión lista" |
| **Beta** | 12h | Sí | Al cerrar app | Banner + Changelog |
| **Nightly** | 6h | Manual | Manual | Solo badge en Settings |

## 4.3. Delta Updates (Post-MVP)

- **Tauri v2** soporta `xdelta3` para actualizaciones diferenciales.
- Reduce descarga ~70% (150 MB → 45 MB típico).
- Requiere almacenar versión anterior temporalmente.

## 4.4. Rollback (Usuario)

- Settings → Acerca de → "Volver a versión anterior" (mantiene 1 versión previa).
- Ejecuta desinstalación limpia + instalación versión previa + restore backup automático pre-update.
- Disponible 7 días post-update.

# 5. Monitoreo y Observabilidad (Local-first)

## 5.1. Telemetría anónima (Opt-in, granular)

| Métrica | Descripción | Frecuencia envío | Canal |
|---------|-------------|------------------|-------|
| **Health Check** | `app_startup_success`, `startup_duration_ms`, `memory_rss_mb`, `sidecars_healthy` | Cada inicio | Local (dashboard usuario) |
| **Usage Aggregado** | `dau`, `checkin_completion_rate`, `pause_completion_rate`, `conversation_initiation_rate` | Diario (batch) | Local + Opcional anonimo a GitHub Insights |
| **Errores** | `uncaught_exception` (stack trace sanitizado), `sidecar_crash`, `db_error` | Inmediato (batch 5 min) | Local + Opcional Sentry (scrubbed) |
| **Seguridad** | `backup_success`, `restore_success`, `key_rotation`, `wipe_events` | En evento | Local |
| **Clínica (anon)** | `safety_level_distribution`, `referral_clicks`, `crisis_detected_count` | Diario | Local + Clinical Lead review (agregado) |

## 5.2. Dashboard usuario (Settings → Diagnósticos)

- **Estado lado**: Verde/Amarillo/Rojo (sidecars, DB, Ollama, Engram, Espacio disco).
- **Métricas 30d**: Gráficas uso, completitud check-ins, pausas, conversaciones.
- **Logs recientes**: Últimos 100 eventos (filtrado PII).
- **Exportar diagnóstico**: JSON para soporte.

## 5.3. Alertas automáticas (Cliente-side)

| Condición | Acción |
|-----------|--------|
| Sidecar caído > 2 min | Toast "Reiniciando PostgreSQL/Ollama/Engram..." + auto-restart |
| Espacio disco < 1 GB | Banner "Espacio bajo: limpieza sugerida" + link Settings → Storage |
| Backup falla 2 días | Banner "Backup fallando: revisar passphrase/espacio" |
| Modelo LLM no responde | Fallback a modelo menor / modo solo texto |
| Migración Prisma falla | Auto-restore backup pre-migración + notificación |

# 6. Soporte

## 6.1. Canales

| Canal | SLA Respuesta | Audiencia | Herramienta |
|-------|---------------|-----------|-------------|
| **GitHub Issues** | 48h (P1), 5d (P2) | Usuarios Beta/Stable | GitHub |
| **Email soporte** | 72h | Usuarios Stable | `support@gentlehealthcare.app` |
| **In-app Feedback** | 5d | Todos | Settings → Enviar feedback |
| **Comunidad (post-MVP)** | Best effort | Opt-in | Discord / Matrix |

## 6.2. Triaje Issues (Plantilla)

```markdown
## Bug Report
**Versión**: 0.2.0 (stable/beta/nightly)
**OS**: Windows 11 23H2 / macOS 14.2 / Ubuntu 24.04
**Pasos para reproducir**: 1. 2. 3.
**Comportamiento esperado**: 
**Comportamiento real**: 
**Logs relevantes**: (adjuntar `diagnostics.json` exportado)
**Severidad**: P0 (crash/data loss/security) / P1 (core feature broken) / P2 (UX/performance) / P3 (cosmetic)
```

## 6.3. Escalado

| Nivel | Disparador | Acción | Responsable |
|-------|------------|--------|-------------|
| **L1** | Issue estándar | Triaje, etiquetar, asignar sprint | Support Engineer |
| **L2** | P0/P1 / Regressión clínica / Seguridad | Page Tech Lead + Clinical Lead | Tech Lead |
| **L3** | Brecha datos / Vulnerabilidad 0-day / Incidente legal | Activar IR Plan (SECURITY-TESTING.md §7) | Tech Lead + DPO + Legal |

# 7. Gestión de configuración (Config Management)

## 7.1. Feature Flags (Client-side)

| Flag | Default | Descripción | Control |
|------|---------|-------------|---------|
| `ff.new_conversation_ui` | false | Nueva UI chat (experimental) | Settings → Labs |
| `ff.advanced_rag` | false | RAG híbrido + rerank | Settings → Labs |
| `ff.community_features` | false | Grupos anónimos (post-MVP) | Settings → Labs |
| `ff.telemetry_detailed` | false | Métricas granulares (opt-in) | Settings → Privacidad |

## 7.2. Remote Config (Post-MVP)

- **Fuente**: GitHub Gist / JSON estático en CDN (firmado).
- **Contenido**: Umbrales safety, recursos crisis por locale, lista modelos recomendados, mensajes de bienvenida.
- **Actualización**: Poll 24h + fallback cache 7 días.
- **Seguridad**: Verificación Ed25519 + schema Zod.

# 8. Gobernanza de releases

## 8.1. Versionado (SemVer 2.0)

| Tipo | Formato | Ejemplo | Cuándo |
|------|---------|---------|--------|
| **Major** | `X.0.0` | `1.0.0` | Breaking changes: DB schema incompatible, API IPC, límites clínicos |
| **Minor** | `X.Y.0` | `0.3.0` | Nuevas skills, intents, cápsulas, features backward-compatible |
| **Patch** | `X.Y.Z` | `0.2.1` | Bug fixes, security patches, typos, performance, traducciones |

## 8.2. Changelog

- Generado automáticamente con `changesets` (conventional commits).
- Formato: `### Added / Changed / Fixed / Security / Clinical`.
- Publicado en GitHub Release + `gentlehealthcare.app/changelog`.

## 8.3. Branch Strategy

```
main (protected)
  ├── feature/* (PR → main, squash merge)
  ├── hotfix/* (PR → main, squash merge, tag patch)
  └── release/vX.Y (solo si LTS necesario, backport fixes)
```

## 8.4. Release Sign-off (Documento obligatorio)

```markdown
# Release Sign-off v0.2.0

**Fecha**: 2025-01-15
**Tag**: v0.2.0
**Commit**: a1b2c3d4e5f6...

## Verificaciones
- [ ] CI Pipeline 100% verde (todos los jobs)
- [ ] 0 bugs P0/P1 abiertos
- [ ] Clinical Regression Suite passing
- [ ] Accessibility Audit passing (axe 0 + manual)
- [ ] Security Scan passing (CodeQL 0 critical/high)
- [ ] Performance Benchmarks dentro de umbrales
- [ ] Binarios firmados + notarizados + SHA256 publicados
- [ ] Updater detecta nueva versión en canal Stable

## Aprobaciones
- **Tech Lead**: @techlead ✅
- **Clinical Lead**: @clinicallead ✅
- **Product Manager**: @pm ✅

## Notas de release
[Enlace a CHANGELOG.md v0.2.0]
```

# 9. Métricas operativas (KPIs)

| Métrica | Objetivo | Fuente | Frecuencia revisión |
|---------|----------|--------|---------------------|
| **Release frequency (Stable)** | 1/mes | GitHub Releases | Mensual |
| **Lead time (commit → stable)** | < 3 semanas | GitHub Actions + Releases | Mensual |
| **Change failure rate** | < 5% | Incidentes post-release / releases | Mensual |
| **MTTR (P0 incidents)** | < 4h | Incident timeline | Mensual |
| **Crash-free sessions** | > 99.5% | Telemetría anónima | Semanal |
| **Updater success rate** | > 98% | Telemetría (download + install) | Por release |
| **Backup success rate (usuarios)** | > 95% | Telemetría anónima | Semanal |
| **Support ticket volume** | Tendencia decreciente | GitHub Issues + Email | Mensual |
| **Clinical safety events** | 0 (P0) | Clinical Lead review | Semanal |

# 10. Capacidad y escalabilidad (Local-first)

| Recurso | Límite diseño | Alerta | Acción |
|---------|---------------|--------|--------|
| **DB size** | 2 GB | > 1.5 GB | Sugerir export + wipe antiguo |
| **Engram size** | 500 MB | > 400 MB | Compactación automática |
| **Modelos LLM** | 20 GB total | > 15 GB | Sugerir eliminar modelos no usados |
| **Backups** | 5 GB | > 4 GB | Pruning agresivo + notificar |
| **Logs** | 500 MB | > 400 MB | Rotación automática (30d) |
| **RAM app** | 500 MB RSS | > 400 MB sostenido | Memory leak investigation |

# 11. Continuidad del negocio (BCP)

| Escenario | Impacto | Mitigación | RTO |
|-----------|---------|------------|-----|
| **GitHub caído** (releases/updater) | Usuarios no reciben updates | Mirror en Cloudflare R2 + DNS failover | 1h |
| **Clave firma comprometida** | Supply chain risk | Rotación clave + revocación cert + nuevo release firmado | 4h |
| **Vulnerabilidad 0-day en dep crítica** | Seguridad | `pnpm audit` daily + hotfix process + workaround en app | 24h |
| **Pérdida maintainer clave** | Bus factor | Documentación completa + 2º maintainer + bus factor docs | N/A |

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 16 (Modelo de distribución).
2. PRD v0.2 — Sección 17 (Dependencias y decisiones técnicas pendientes).
3. INSTALLATION.md — Artefactos, firmas, canales.
4. BACKUP-RECOVERY.md — Backup, restore, DR.
5. SECURITY-TESTING.md — SEC-010, SEC-011, IR Plan.
6. TEST-STRATEGY.md / TEST-PLAN.md — Gates de release.
7. DEVELOPMENT-GUIDELINES.md — CI/CD, conventional commits, changesets.
8. Tauri Documentation — Updater, Bundler, Signing.
9. GitHub Docs — Releases, Pages, Actions.
10. SemVer 2.0 Specification.

---

**Fin del Operations v0.2 — Borrador para revisión.**