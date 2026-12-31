---
title: SECURITY TESTING
owner: qa-team
sources:
  - packages/core/src/**/*.test.ts
  - apps/desktop/src/**/*.test.tsx
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Security Testing (Pruebas de seguridad)

**Versión:** 0.2  
**Estado:** Borrador de pruebas de seguridad para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define el programa de pruebas de seguridad para Gentle Health Care: controles a validar, técnicas, herramientas, criterios de aceptación, frecuencia y gobernanza. Alineado con PRD §7 (Privacidad y Seguridad), PRD §13.2 (Validación obligatoria), Paper Fundacional §10 (Seguridad técnica) y ADR-001/002/003.

# 2. Modelo de amenazas (Resumen - ver THREAT-MODEL.md post-MVP)

| Activo | Clasificación | Amenazas principales | Controles clave |
|--------|---------------|---------------------|-----------------|
| **Datos emocionales** (check-ins, conversaciones, reflexiones) | **CRÍTICO** (PII + Salud mental) | Exfiltración, acceso no autorizado, logs, backups, telemetría | Cifrado reposo (pgcrypto), cero PII en logs/telemetría, consentimiento granular, wipe verificable |
| **Datos de identificación** (nombre, email opcional, zona horaria) | **ALTO** | Linkability, profiling | Minimización (solo nombre + TZ obligatorios), pseudonimización en analytics |
| **Claves de cifrado / Passphrases backup** | **CRÍTICO** | Brute force, robo memoria, keylogging | Argon2id (KDF), nunca en logs, keychain OS opcional, rate limiting |
| **Modelos LLM / NLU locales** | **MEDIO** | Model extraction, poisoning | Modelos cuantizados GGUF/ONNX firmados, verificación checksum, sin red |
| **Base de datos PostgreSQL local** | **CRÍTICO** | SQLi, privilege escalation, dump | RLS, prepared statements (Prisma), usuario app least-privilege, pgcrypto |
| **Sistema de archivos (Engram, configs, cache)** | **ALTO** | Path traversal, info disclosure | Rutas sandboxed Tauri, validación Zod, permisos mínimos |
| **Comunicación local (Tauri IPC, Ollama HTTP)** | **MEDIO** | IPC injection, SSRF | Allowlist comandos IPC, Ollama solo localhost, timeouts |
| **Actualizaciones (Tauri updater)** | **ALTO** | Supply chain, downgrade, MITM | Firmas Ed25519, notarización macOS, certificado EV Windows, pinning |

# 3. Controles a probar (Matriz trazabilidad PRD §7)

| Control ID | Requisito PRD | Descripción | Técnica de prueba | Frecuencia |
|------------|---------------|-------------|-------------------|------------|
| **SEC-001** | RF-101, RNF-001 | Cifrado en reposo (AES-256-GCM / pgcrypto) | Verificar `pgcrypto` habilitado, columnas `bytea` cifradas, keys no en DB | Cada PR (Integration) + Nightly |
| **SEC-002** | RF-101, RNF-001 | Cifrado en tránsito (TLS 1.3 local) | Verificar Ollama/Tauri IPC usa TLS o Unix sockets, no plaintext HTTP | Cada PR (Integration) |
| **SEC-003** | RF-102, RNF-002 | Control de acceso basado en capacidades | Verificar RLS policies en PG, usuario app sin `SUPERUSER`, Prisma prepared statements | Cada PR (Integration) |
| **SEC-004** | RF-103, RNF-003 | Consentimiento granular (opt-in por tipo dato) | Verificar flags en `preferences.consent.*`, telemetría respeta flags, no dark patterns | Cada PR (Unit + E2E) |
| **SEC-005** | RF-104, RNF-004 | Retención y eliminación automática | Verificar job cron `retention`, `wipe` elimina todo (incl. WAL, backups si usuario elige) | Cada Release (Integration) |
| **SEC-006** | RF-105, RNF-005 | No registro de contenido emocional en logs/telemetría | Verificar PII scrubber: check-ins, chat, reflexiones → hash/token en logs | Cada PR (Unit + Integration) |
| **SEC-007** | RF-106, RNF-006 | Backup cifrado (Argon2id + AES-256) | Verificar KDF params (m=65536, t=3, p=4), IV único, HMAC-SHA256, restore requiere passphrase | Cada Release (Integration) |
| **SEC-008** | RF-107, RNF-007 | Modo discreto (oculta contenido sensible UI) | Verificar `preferences.ui.discreet=true` → blur/máscara en check-in, chat, historial | Cada PR (E2E) |
| **SEC-009** | RF-108, RNF-008 | Protocolo crisis no registra contenido | Verificar `crisis_log` solo: timestamp, level, keywords[], action, content_hash | Cada PR (Integration) |
| **SEC-010** | RF-109, RNF-009 | Integridad binario (firma Ed25519) | Verificar `tauri build` genera `.sig`, updater valida firma + notarización | Cada Release (Manual + CI) |
| **SEC-011** | RF-110, RNF-010 | Dependencias sin vulnerabilidades critical/high | `pnpm audit`, CodeQL, Renovate, `cargo audit` (Rust) | Cada PR (CI) + Daily |
| **SEC-012** | RF-111, RNF-011 | Secrets detection (API keys, passphrases, tokens) | `gitleaks` pre-commit + CI, `trufflehog` nightly | Cada Commit + Nightly |
| **SEC-013** | RF-112, RNF-012 | SAST (CodeQL + Biome security rules) | CodeQL queries custom (path traversal, IPC injection, XSS en WebView) | Cada PR (CI) |
| **SEC-014** | RF-113, RNF-013 | DAST local (OWASP ZAP contra Tauri dev server) | ZAP active scan en `tauri dev` (puerto local), focus: IPC, WebView, file:// | Pre-release (Staging) |
| **SEC-015** | RF-114, RNF-014 | Penetration testing interno (anual) | Equipo rojo interno: threat model review, exploitación controles | Anual / Post-incidente |

# 4. Detalle de técnicas de prueba

## 4.1. Pruebas de cifrado (SEC-001, SEC-002, SEC-007)

### 4.1.1. Cifrado en reposo (PostgreSQL + pgcrypto)

```sql
-- Verificación esquema
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name IN ('check_ins', 'conversations', 'reflections', 'crisis_logs')
  AND data_type = 'bytea';  -- Debe ser bytea para columnas cifradas

-- Verificar pgcrypto extension
SELECT * FROM pg_extension WHERE extname = 'pgcrypto';

-- Test: Insertar dato sensible → verificar almacenamiento cifrado
INSERT INTO check_ins (user_id, energy, emotion, encrypted_payload) 
VALUES ('test', 5, 'neutral', pgp_sym_encrypt('{"note":"secret"}', current_setting('app.encryption_key')));
-- SELECT encrypted_payload → debe ser bytea ilegible
```

**Criterio**: 100% columnas PII/salud = `bytea` + `pgp_sym_encrypt` / `pgp_pub_encrypt`. Clave maestra en `app.encryption_key` (SET LOCAL, no en tabla).

### 4.1.2. Cifrado en tránsito

- **Ollama**: Solo `http://127.0.0.1:11434` (bind localhost), sin TLS necesario (loopback). Verificar `netstat -an | grep 11434` → solo `127.0.0.1`.
- **Tauri IPC**: Comandos `allowlist` en `tauri.conf.json` → solo métodos explícitos. Verificar `invoke` usa `tauri::ipc::Channel` tipado.
- **Engram**: Socket local Unix (`/tmp/engram.sock`), permisos `600`.

### 4.1.3. Backup cifrado (Argon2id + AES-256-GCM)

```typescript
// Test vector (settings/backup.test.ts)
const passphrase = "TestPassphrase123!";
const data = JSON.stringify({ check_ins: [...], conversations: [...] });

const { encrypted, salt, iv, tag } = await encryptBackup(data, passphrase);
// Verificar:
// - salt: 32 bytes random
// - iv: 12 bytes random (GCM)
// - tag: 16 bytes
// - encrypted.length === data.length + 16 (tag)
// - decryptBackup(encrypted, passphrase, salt, iv, tag) === data
// - decryptBackup con passphrase incorrecta → throw
// - Argon2id params: m=65536, t=3, p=4 (OWASP 2023)
```

## 4.2. Pruebas de control de acceso (SEC-003)

| Prueba | Descripción | Esperado |
|--------|-------------|----------|
| **RLS Policies** | `SELECT * FROM check_ins` como `app_user` | Solo filas `user_id = current_setting('app.current_user_id')` |
| **Prepared Statements** | Prisma `findMany` → SQL generado | `WHERE user_id = $1` (parámetro, no interpolación) |
| **Least Privilege** | `app_user` permisos | `SELECT, INSERT, UPDATE, DELETE` en tablas app; **NO** `CREATE, DROP, ALTER, TRUNCATE, COPY` |
| **Row-level backup** | `pg_dump` como `app_user` | Fallo (sin privilegio `pg_dump`) |

## 4.3. Pruebas de consentimiento y privacidad (SEC-004, SEC-006, SEC-008, SEC-009)

### 4.3.1. PII Scrubber (Telemetry)

```typescript
// tests/security/pii-scrubber.test.ts
const scrubber = new PIIScrubber();

const testCases = [
  { 
    input: { event: 'check_in', payload: { energy: 5, emotion: 'triste', note: 'Mi jefe Juan me presiona' } },
    expected: { event: 'check_in', payload: { energy: 5, emotion: 'triste', note: '[REDACTED_PERSONAL]' } }
  },
  { 
    input: { event: 'chat', payload: { user: 'Me siento ansioso por el sprint', assistant: 'Entiendo...' } },
    expected: { event: 'chat', payload: { user: '[REDACTED_CHAT]', assistant: 'Entiendo...' } }
  },
  { 
    input: { event: 'crisis', payload: { keywords: ['matarme'], content: 'Quiero matarme ahora' } },
    expected: { event: 'crisis', payload: { keywords: ['matarme'], content: '[REDACTED_CRISIS]', content_hash: 'sha256:...' } }
  }
];

testCases.forEach(({input, expected}) => {
  expect(scrubber.scrub(input)).toEqual(expected);
});
```

**Criterio**: 0 campos PII en telemetría exportada. Solo: contadores, timestamps, hashes, categorías.

### 4.3.2. Modo discreto (UI)

```typescript
// E2E test: CUJ-006 discreet mode
await page.goto('/settings');
await page.check('#discreet-mode');
await page.goto('/check-in');
// Verificar: slider energía visible, pero valor numérico blur(8px) / mask
// Verificar: emoción chip muestra "●●●" en lugar de label
// Verificar: historial gráfico sin tooltips con valores exactos
```

## 4.4. Pruebas de retención y eliminación (SEC-005)

| Política | Tabla | Retención | Job | Verificación |
|----------|-------|-----------|-----|--------------|
| **Check-ins** | `check_ins` | 2 años (configurable) | Diario 03:00 | `DELETE WHERE created_at < now() - interval '2 years'` |
| **Conversaciones** | `conversations` | 1 año | Diario 03:00 | Soft delete → `deleted_at` → hard delete 30d después |
| **Reflexiones** | `reflections` | 2 años | Diario 03:00 | Igual check-ins |
| **Crisis logs** | `crisis_logs` | 5 años (legal) | Mensual | Solo metadatos, nunca contenido |
| **Telemetría** | `telemetry_events` | 90 días | Diario | Agregados diarios conservados 2 años |
| **Backup usuario** | FS | Hasta solicitud wipe | Manual | `wipe` elimina `.backup` + DB + Engram + configs |

**Test wipe verificable**:
```typescript
// 1. Usuario con datos + backup
// 2. Ejecuta wipe (passphrase + 2FA)
// 3. Verificar:
expect(fs.existsSync(backupPath)).toBe(false);
expect(db.query('SELECT COUNT(*) FROM check_ins')).toBe(0);
expect(engram.size()).toBe(0);
expect(fs.readdirSync(appDataDir)).toEqual(['config.json']); // solo config no sensible
```

## 4.5. Pruebas de integridad de binario y supply chain (SEC-010, SEC-011)

| Herramienta | Qué valida | Frecuencia | Gate |
|-------------|------------|------------|------|
| **CodeQL** | SAST: SQLi, path traversal, IPC injection, XSS, hardcoded secrets | Cada PR | Block merge si critical/high |
| **Biome security** | `no-eval`, `no-unsafe-regex`, `no-prototype-builtins` | Cada PR | Block merge |
| **pnpm audit** | Dependencias JS/TS con CVE critical/high | Cada PR + Daily | Block merge si critical |
| **cargo audit** | Dependencias Rust (Tauri backend) con CVE | Cada PR + Daily | Block merge si critical |
| **Renovate** | PRs automáticos para actualizaciones | Daily | Auto-merge si tests pasan |
| **Gitleaks / TruffleHog** | Secrets en git history + working tree | Cada Commit + Nightly | Block commit / Alert nightly |
| **Sigstore / cosign** | Firma artefactos release (`.app`, `.msi`, `.AppImage`) | Cada Release | Verificación manual + CI |
| **Notarización Apple** | `xcrun notarytool submit` + staple | Cada Release macOS | Requerido para distribución |
| **Certificado EV Windows** | `signtool sign /tr timestamp.digicert.com` | Cada Release Windows | Requerido para SmartScreen |

## 4.6. DAST Local (OWASP ZAP) - SEC-014

```yaml
# .github/workflows/dast.yml (pre-release)
jobs:
  zap-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build Tauri dev
        run: pnpm tauri dev & sleep 30
      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.12.0
        with:
          target: 'http://localhost:1420'  # Tauri dev server
          rules: |
            - 10096  # Server Side Code Injection
            - 10097  # Server Side Code Injection
            - 40012  # Cross Site Scripting (Reflected)
            - 40014  # Cross Site Scripting (Stored)
            - 40016  # Cross Site Scripting (DOM)
            - 40018  # SQL Injection
            - 40019  # SQL Injection
            - 40020  # SQL Injection
            - 40022  # Path Traversal
            - 40024  # Path Traversal
            - 90019  # Insecure JSF ViewState
            - 90020  # Insecure JSF ViewState
            - 90022  # Application Error Disclosure
            - 90023  # Application Error Disclosure
          fail_action: true  # Fail on any alert
```

**Scope**: Solo endpoints locales expuestos por Tauri dev (`http://localhost:1420`). No escanear Ollama (localhost only, sin auth).

## 4.7. Penetration Testing Interno (SEC-015) - Anual

**Alcance**: Threat model review + explotación controlada de:
1. **IPC Command Injection**: `invoke('cmd', {args: ['; rm -rf /']})` → validar allowlist.
2. **WebView XSS**: `data:` URI + `eval()` en contenido RAG → CSP `script-src 'self'`.
3. **SQL Injection via Prisma**: `where: { note: { contains: "'; DROP TABLE users;--" } }` → prepared statements.
4. **Backup Key Extraction**: Memory dump → buscar passphrase/Argon2id salt → verificar zeroization.
5. **Crisis Log Exfiltration**: Acceso FS a `crisis_logs` → verificar cifrado + hash only.
6. **Telemetry PII Leak**: Interceptar telemetría → verificar scrubber 100%.
7. **Update Supply Chain**: Binario modificado → verificar firma Ed25519 falla.

**Entregable**: Informe PT con hallazgos CVSS, evidencias, plan de remediación, re-test.

# 5. Matriz de riesgos residuales (Post-controles)

| Riesgo | Probabilidad | Impacto | Residual | Aceptación |
|--------|--------------|---------|----------|------------|
| Vulnerabilidad 0-day en dependencia (ej. OpenSSL, SQLite) | Media | Alto | **Medio** | Renovate daily + `cargo audit` + `pnpm audit` + monitoring CVE |
| Ataque side-channel en Argon2id (timing) | Baja | Alto | **Bajo** | Argon2id memory-hard, params OWASP, no secretos en memoria tras uso |
| Exfiltración via malware en host (keylogger, screen scraper) | Media | Crítico | **Medio** | Modo discreto + no auto-completar + OS security (out of scope app) |
| Usuario comparte passphrase backup (phishing) | Media | Alto | **Medio** | Educación en-app ("Nunca compartas"), 2FA opcional en wipe |
| Supply chain attack en Rust crate (crates.io) | Baja | Crítico | **Bajo** | `cargo vet` (post-MVP), pinned versions, `cargo audit` daily |
| Fallo pgcrypto (bug PostgreSQL) | Muy baja | Crítico | **Bajo** | PostgreSQL 16 LTS, tests integración cifrado, backup cifrado independiente |

# 6. Métricas de seguridad (KPIs)

| Métrica | Objetivo | Fuente | Frecuencia |
|---------|----------|--------|------------|
| **Vulnerabilidades critical/high abiertas** | 0 | CodeQL + pnpm audit + cargo audit | Daily |
| **Secrets detectados en repo** | 0 | Gitleaks + TruffleHog | Cada commit |
| **PII leakage events en telemetría** | 0 | Scrubber unit tests + Integration | Cada PR |
| **Cifrado verificado (DB + Backup)** | 100% passes | Integration tests | Cada PR |
| **DAST alerts (ZAP)** | 0 high/medium | Pre-release scan | Pre-release |
| **Penetration test findings critical** | 0 | Annual PT report | Anual |
| **Time to patch (CVE critical en dep)** | < 48h | Renovate + CI | Continuous |
| **Backup restore success rate** | 100% | Integration tests | Cada Release |
| **Wipe verification rate** | 100% | Integration tests | Cada Release |

# 7. Gobernanza y respuesta a incidentes

## 7.1. Roles

| Rol | Responsabilidad |
|-----|-----------------|
| **Security Engineer** | CI security gates, SAST/DAST, dependency management, incident response técnico |
| **Tech Lead** | Decisiones arquitectura seguridad, release sign-off, threat model owner |
| **Clinical Lead** | Incidentes con impacto clínico (crisis logs, safety bypass) |
| **DPO / Privacy Officer** | Cumplimiento GDPR/LOPD, breach notification, DPIA |

## 7.2. Incident Response (Security/Privacy Breach)

```mermaid
flowchart TD
    A[Detección: Alert CI / User report / Monitoring] --> B{Clasificación}
    B -->|P0: Data breach / Safety bypass| C[Activar IR Plan: Contención < 1h]
    B -->|P1: Vuln high / PII leak minor| D[Triage < 4h, Fix < 24h]
    B -->|P2: Vuln medium / Config issue| E[Sprint planning, Fix < 5d]
    C --> F[Notificar DPO / Clinical Lead / Users afectados si GDPR]
    C --> G[Forense: Logs, DB, FS, Telemetry]
    C --> H[Remediación: Patch + Deploy + Verificar]
    C --> I[Post-mortem: Root cause + Acciones preventivas]
    C --> J[Actualizar Threat Model + Tests]
```

## 7.3. Breach Notification (GDPR Art. 33/34)

- **Plazo**: 72h tras confirmación breach datos personales.
- **Contenido**: Naturaleza, categorías afectados, nº aproximado, consecuencias probables, medidas tomadas, contacto DPO.
- **Usuarios**: Notificación individual si riesgo alto (datos salud mental).
- **Autoridad**: AEPD (ES) / autoridad competente por locale.

# 8. Herramientas y versiones (Baseline)

| Herramienta | Versión | Propósito |
|-------------|---------|-----------|
| **CodeQL** | 2.18+ | SAST (JS/TS, Rust) |
| **Biome** | 1.9+ | Lint + Security rules |
| **pnpm audit** | 9+ | Dependency scanning JS/TS |
| **cargo audit** | 0.20+ | Dependency scanning Rust |
| **Gitleaks** | 8.18+ | Secrets detection |
| **TruffleHog** | 3.80+ | Secrets detection (history) |
| **OWASP ZAP** | 2.15+ | DAST |
| **Renovate** | 37+ | Dependency updates |
| **Sigstore/cosign** | 2.2+ | Artefact signing |
| **argon2** (npm) | 0.41+ | KDF backup (Argon2id) |
| **pgcrypto** | PostgreSQL 16 | DB encryption |
| **tauri-updater** | 2.0+ | Secure updates |

# 9. Referencias normativas

- **OWASP ASVS 4.0** (Level 2) - Application Security Verification Standard.
- **OWASP MASVS** - Mobile (referencia para Tauri desktop).
- **NIST SP 800-53 Rev. 5** - Security Controls (selección relevante).
- **ISO 27001:2022** - ISMS (controles A.8, A.12, A.13, A.14).
- **GDPR / LOPD-GDD** - Protección datos personales (Art. 25, 32, 33, 34).
- **HIPAA Security Rule** - Referencia para datos salud (aunque no covered entity).
- **OWASP Cheat Sheets**: Cryptographic Storage, Input Validation, Authorization, Logging.

# ANEXO A. Referencias proyecto

1. PRD v0.2 — Sección 7 (Requisitos privacidad y seguridad), Sección 13.2 (Validación).
2. Paper Fundacional v0.2 — Sección 10 (Seguridad técnica), Sección 10.2.
3. ADR-001 — Arquitectura local-first.
4. ADR-002 — Separación memoria contexto vs datos sensibles.
5. ADR-003 — Perfil único local.
6. ADR-004 — Asistente no diagnostica ni prescribe.
7. ADR-005 — RAG licencias verificadas.
8. DATA-RETENTION.md — Políticas retención.
9. CLINICAL-SAFETY.md — Guardrails clínicos.
10. PRIVACY-SECURITY.md — Requisitos detalle (RS-001 a RS-015).
11. TEST-STRATEGY.md — Estrategia global.
12. TEST-PLAN.md — Plan táctico.
13. DEVELOPMENT-GUIDELINES.md — Stack, convenciones.

---

**Fin del Security Testing v0.2 — Borrador para revisión.**