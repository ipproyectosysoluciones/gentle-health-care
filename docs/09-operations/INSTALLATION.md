---
title: INSTALLATION
owner: ops-team
sources:
  - apps/desktop/package.json
  - apps/cli/package.json
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Installation (Instalación)

**Versión:** 0.2  
**Estado:** Borrador de instalación para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define los requisitos, procedimientos y criterios de aceptación para la instalación de Gentle Health Care en los entornos soportados (Windows, macOS, Linux). Cubre ambas modalidades de distribución: integrada en Gentle Dot e independiente.

# 2. Requisitos del sistema (MVP)

## 2.1. Requisitos mínimos

| Componente | Windows | macOS | Linux (Ubuntu/Debian/Fedora/Arch) |
|------------|---------|-------|-----------------------------------|
| **OS** | Windows 10 1909+ (64-bit) | macOS 12 Monterey+ (Apple Silicon / Intel) | glibc 2.31+, kernel 5.10+, systemd |
| **CPU** | x64 (AVX2 recomendado) | ARM64 (M1+) / x64 | x64 / ARM64 |
| **RAM** | 4 GB (8 GB recomendado) | 4 GB (8 GB recomendado) | 4 GB (8 GB recomendado) |
| **Disco** | 2 GB libres (app + modelos + DB) | 2 GB libres | 2 GB libres |
| **GPU** | Opcional (aceleración ONNX) | Metal (Apple Silicon) | Opcional (Vulkan/ROCm) |
| **Red** | Localhost only (Ollama, Engram) | Localhost only | Localhost only |
| **Permisos** | Usuario estándar (sin admin) | Usuario estándar | Usuario estándar |

## 2.2. Requisitos recomendados (para modelos LLM mayores)

| Componente | Especificación |
|------------|----------------|
| **RAM** | 16 GB+ (permite modelos 7B-13B quantizados) |
| **CPU** | AVX2 + AVX-512 (Intel) / NEON (ARM) |
| **GPU** | NVIDIA CUDA 12+ (VRAM 8GB+) / Apple Metal / AMD ROCm |
| **Disco** | SSD NVMe 10 GB+ libres |

## 2.3. Dependencias incluidas en el instalador (Zero-runtime)

| Dependencia | Versión | Propósito | Incluida en |
|-------------|---------|-----------|-------------|
| **Node.js / Bun runtime** | Bun 1.1+ | JS/TS execution | Tauri sidecar |
| **PostgreSQL** | 16.4 | Base de datos local | Tauri sidecar (initdb automático) |
| **Ollama** | 0.1.47+ | LLM inference local | Sidecar opcional (descarga bajo demanda) |
| **Engram** | 0.3+ | Memoria episódica local | Sidecar |
| **sqlite-vec** | 0.1.6+ | Embeddings vectoriales (fallback) | Compilado en app |
| **CA Certificates** | Actualizadas | TLS para updater | Sistema + bundled |

> **Nota**: Zero-runtime = usuario no instala Node, PostgreSQL, Ollama, Python, Rust por separado. Todo viene empaquetado.

# 3. Modalidades de distribución

## 3.1. Modalidad Integrada: Gentle Dot

- Gentle Health Care como **plugin/módulo** dentro de la app Gentle Dot.
- Comparte: PostgreSQL, Engram, Configuración, Updater, Telemetría anónima.
- Instalación: Usuario ya tiene Gentle Dot → "Añadir módulo Salud" → Descarga diferencial (~50 MB).
- Ventajas: Un solo binario, memoria compartida, onboarding unificado.

## 3.2. Modalidad Independiente: Standalone

- App completa autónoma: `Gentle Health Care.app` / `Gentle Health Care.exe` / `Gentle-Health-Care.AppImage`.
- Incluye: Todos los sidecars (PostgreSQL, Ollama, Engram) + Tauri frontend.
- Tamaño estimado: **120-150 MB** (comprimido), **300-400 MB** instalado (con modelos base).
- Instalación: Siguiente → Siguiente → Finalizar (sin dependencias externas).

# 4. Artefactos de distribución

| Plataforma | Formato | Firma | Notarización / Certificado | Tamaño aprox. |
|------------|---------|-------|---------------------------|---------------|
| **Windows** | `.msi` (Windows Installer) + `.exe` (NSIS) | Authenticode (Certum EV Code Signing) | Windows Defender SmartScreen (EV cert) | 130 MB |
| **macOS** | `.dmg` (Universal: ARM64 + x64) | Apple Developer ID Application | `xcrun notarytool` + `stapler` | 140 MB |
| **Linux** | `.AppImage` (x64) + `.deb` + `.rpm` + `.tar.zst` (Arch) | GPG (clave proyecto) | N/A (verificación GPG) | 125 MB |

## 4.1. Canales de actualización

| Canal | Descripción | Frecuencia | Usuario |
|-------|-------------|------------|---------|
| **Stable** | Releases de producción | Mensual / Hotfix | Por defecto |
| **Beta** | Release candidates + features experimentales | Quincenal | Opt-in (Settings) |
| **Nightly** | Builds automáticos de `main` | Diario | Solo desarrolladores |

# 5. Proceso de instalación (Usuario final)

## 5.1. Windows (.msi)

```powershell
# 1. Descargar desde https://gentlehealthcare.app/download/windows
# 2. Ejecutar (doble clic o CLI)
msiexec /i Gentle-Health-Care-0.2.0-x64.msi /qn /l*v install.log

# 3. Verificar instalación
# - Acceso directo en Start Menu > Gentle Health Care
# - Registro: HKCU\Software\GentleHealthCare\InstallPath
# - Datos: %LOCALAPPDATA%\GentleHealthCare\ (DB, Engram, modelos, config)
# - Logs: %LOCALAPPDATA%\GentleHealthCare\logs\
```

**Silent install flags**: `/qn` (quiet), `/norestart`, `INSTALLDIR="C:\Custom\Path"`.

## 5.2. macOS (.dmg)

```bash
# 1. Descargar .dmg
# 2. Montar y arrastrar a Applications (o CLI)
hdiutil attach Gentle-Health-Care-0.2.0-universal.dmg
cp -R "/Volumes/Gentle Health Care/Gentle Health Care.app" /Applications/
hdiutil detach "/Volumes/Gentle Health Care"

# 3. Primer lanzamiento (Gatekeeper)
# - Si notarizado: se abre directo
# - Si no: Click derecho > Abrir > Confirmar

# 4. Datos: ~/Library/Application Support/GentleHealthCare/
#    Logs: ~/Library/Logs/GentleHealthCare/
```

## 5.3. Linux (.AppImage)

```bash
# 1. Descargar .AppImage
# 2. Hacer ejecutable y lanzar
chmod +x Gentle-Health-Care-0.2.0-x86_64.AppImage
./Gentle-Health-Care-0.2.0-x86_64.AppImage

# 3. Integración desktop (opcional)
# - Crea ~/.local/share/applications/gentle-health-care.desktop
# - Icono en ~/.local/share/icons/hicolor/256x256/apps/

# 4. Datos: ~/.local/share/GentleHealthCare/ (XDG_DATA_HOME)
#    Config: ~/.config/GentleHealthCare/ (XDG_CONFIG_HOME)
#    Logs: ~/.local/state/GentleHealthCare/ (XDG_STATE_HOME)
```

### 5.3.1. Dependencias sistema (AppImage)

| Paquete | Ubuntu/Debian | Fedora | Arch | openSUSE |
|---------|---------------|--------|------|----------|
| **libwebkit2gtk-4.1** | `libwebkit2gtk-4.1-0` | `webkit2gtk4.1` | `webkit2gtk-4.1` | `libwebkit2gtk-4_1-0` |
| **libayatana-appindicator** | `libayatana-appindicator3-1` | `libayatana-appindicator-gtk3` | `libayatana-appindicator` | `libayatana-appindicator3-1` |
| **librsvg** | `librsvg2-2` | `librsvg2` | `librsvg` | `librsvg2-2` |
| **openssl** | `libssl3` | `openssl-libs` | `openssl` | `libopenssl3` |
| **dbus** | `dbus` | `dbus` | `dbus` | `dbus` |

> El instalador `.deb`/`.rpm` declara estas dependencias automáticamente.

## 5.4. Primer lanzamiento (Onboarding automático)

1. **Splash** → Verifica sidecars (PostgreSQL, Ollama, Engram).
2. **Auto-inicio sidecars**:
   - PostgreSQL: `initdb` si no existe cluster → `postgres -D %DATA%/postgres`
   - Ollama: `ollama serve` (background) → Pull modelo base (`llama3.2:3b-instruct-q4_K_M`, ~2 GB)
   - Engram: `engram serve --socket %DATA%/engram.sock`
3. **Migraciones DB**: Prisma `migrate deploy` (idempotente).
4. **Onboarding UI**: Ver §5.5.

## 5.5. Onboarding integrado (Ver UX-UI-SPECIFICATION.md §4.1)

| Paso | Acción | Datos capturados | Opcional |
|------|--------|------------------|----------|
| 1 | Bienvenida + Lema | — | No |
| 2 | Privacidad local-first (3 viñetas) | Consentimiento `privacy.policy:v1` | No (aceptar para continuar) |
| 3 | Perfil básico | Nombre, Rol tech, Zona horaria (IANA), Idioma | Sí (Saltable) |
| 4 | Check-in inicial | Energía 1-10, Emoción, Foco 1-10, Nota | Sí |
| 5 | Notificaciones | 6 toggles + Quiet hours | Sí |
| 6 | Modelo LLM (opcional) | Seleccionar modelo / "Descargar luego" | Sí |

**Datos guardados**: `config.json` (preferencias), `profile.json` (perfil), `check_ins` (DB), `consent.log` (auditoría).

# 6. Configuración post-instalación (Archivos clave)

| Archivo | Ubicación | Formato | Descripción |
|---------|-----------|---------|-------------|
| `config.json` | `%DATA%/config.json` | JSON | Preferencias usuario (notificaciones, tema, discreto, locale, modelo) |
| `profile.json` | `%DATA%/profile.json` | JSON | Perfil usuario (nombre, rol, TZ, idioma, consentimientos) |
| `postgresql.conf` | `%DATA%/postgres/postgresql.conf` | CONF | Tuning: `shared_buffers=256MB`, `max_connections=20` |
| `ollama.yaml` | `%DATA%/ollama/config.yaml` | YAML | Modelos, GPU layers, context window |
| `engram.toml` | `%DATA%/engram/config.toml` | TOML | Socket path, retention, encryption |
| `.env` | `%DATA%/.env` | KEY=VALUE | `DATABASE_URL`, `ENCRYPTION_KEY`, `OLLAMA_HOST`, `ENGRAM_SOCKET` |

# 7. Verificación de instalación (Smoke Tests)

| Test | Comando / Acción | Éxito si |
|------|------------------|----------|
| **App lanza** | Ejecutar binario | Ventana Home visible en < 5 seg |
| **Sidecars vivos** | `ps aux | grep -E 'postgres|ollama|engram'` | 3 procesos activos |
| **DB conecta** | `psql -h localhost -U gentle -c 'SELECT 1'` | Returns `1` |
| **Ollama responde** | `curl -s http://127.0.0.1:11434/api/tags` | JSON con modelos |
| **Engram socket** | `nc -U %DATA%/engram.sock` | Conexión OK |
| **Prisma migrate** | `pnpm prisma migrate status` | "Database schema is up to date" |
| **Modelo base** | `ollama list | grep llama3.2` | Modelo presente |
| **Escritura DB** | Check-in via UI → `SELECT * FROM check_ins` | 1 fila insertada |
| **Notificación** | Settings → "Probar notificación" | Push nativa aparece |

# 8. Desinstalación

## 8.1. Windows

```powershell
# MSI
msiexec /x {PRODUCT_CODE} /qn

# NSIS
"%LOCALAPPDATA%\GentleHealthCare\uninstall.exe" /S

# Limpieza manual (opcional, preserva datos por defecto)
Remove-Item "$env:LOCALAPPDATA\GentleHealthCare" -Recurse -Force
```

## 8.2. macOS

```bash
# App
rm -rf "/Applications/Gentle Health Care.app"

# Datos (opcional - preserva por defecto)
rm -rf "~/Library/Application Support/GentleHealthCare"
rm -rf "~/Library/Logs/GentleHealthCare"
rm -rf "~/Library/Preferences/com.gentlehealthcare.plist"
```

## 8.3. Linux

```bash
# AppImage
rm -f ~/.local/bin/Gentle-Health-Care-*.AppImage
rm -f ~/.local/share/applications/gentle-health-care.desktop
rm -f ~/.local/share/icons/hicolor/*/apps/gentle-health-care.*

# .deb/.rpm
sudo apt remove gentle-health-care  # Debian/Ubuntu
sudo dnf remove gentle-health-care  # Fedora

# Datos (opcional)
rm -rf ~/.local/share/GentleHealthCare
rm -rf ~/.config/GentleHealthCare
rm -rf ~/.local/state/GentleHealthCare
```

**Política de datos**: Por defecto, **se preservan datos** (DB, Engram, backups, config) para permitir reinstalación sin pérdida. Usuario debe elegir explícitamente "Eliminar todos mis datos" en desinstalador o Settings → Borrar cuenta.

# 9. Solución de problemas comunes (Troubleshooting)

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| **App no abre / crash inmediato** | Sidecar falla inicio | Ver logs `%DATA%/logs/sidecar-*.log`; reiniciar PC; reinstalar |
| **Error "Database connection failed"** | PostgreSQL no inicia | Verificar puerto 5432 libre; `postgres -D %DATA%/postgres` manual |
| **Ollama: "model not found"** | Modelo no descargado | Settings → Modelos → Descargar; o `ollama pull llama3.2:3b-instruct-q4_K_M` |
| **Engram: "connection refused"** | Socket no existe | Verificar `engram serve` corriendo; permisos socket `600` |
| **Notificaciones no llegan** | Permisos SO denegados | Windows: Config > Privacidad > Notificaciones; macOS: Preferencias > Notificaciones; Linux: `notify-send` test |
| **Lento / alta memoria** | Modelo LLM grande en CPU | Cambiar a modelo menor (Settings → Modelo: `phi3:mini`, `qwen2:1.5b`) |
| **Error migración Prisma** | Schema drift | `pnpm prisma migrate reset --force` (pierde datos) → solo si acepta pérdida |
| **Firma inválida (Windows SmartScreen)** | Certificado expirado / revocado | Re-descargar desde web oficial; verificar hash SHA256 en página |

# 10. Criterios de aceptación de instalación (Release Gate)

| Criterio | Método verificación | Responsable |
|----------|---------------------|-------------|
| Instalación limpia en Win10/11, macOS 12+/13+/14+, Ubuntu 22.04/24.04, Fedora 39/40 | CI matrix + QA manual | QA Lead |
| Silent install (Windows) / CLI install (macOS/Linux) funciona | Script automatizado | DevOps |
| Sidecars inician automáticamente y saludable | Smoke tests (§7) | CI + QA |
| Onboarding completa sin errores | CUJ-001 (E2E) | CI |
| Tamaño instalado < 400 MB (incl. modelo base) | `du -sh` / `Get-ChildItem` | DevOps |
| Firma válida + Notarización (macOS) / EV Cert (Windows) / GPG (Linux) | Verificación manual | Release Manager |
| Desinstalación limpia (opcional preserva datos) | Script test | QA |
| Hash SHA256 publicado coincide con artefacto | `sha256sum` | Release Manager |

# ANEXO A. Referencias

1. Paper Fundacional v0.2 — Sección 16 (Modelo de distribución).
2. PRD v0.2 — Sección 17 (Dependencias y decisiones técnicas pendientes).
3. UX-UI-SPECIFICATION.md — Onboarding, primer lanzamiento.
4. DEVELOPMENT-GUIDELINES.md — Stack, sidecars, Tauri.
5. TEST-PLAN.md — TC-01.x (Casos de prueba instalación).
6. SECURITY-TESTING.md — SEC-010 (Integridad binario).
7. Tauri v2 Documentation — Bundler, Sidecar, Updater.
8. Ollama Documentation — Modelos, GPU, API.
9. PostgreSQL 16 Documentation — initdb, pgcrypto, tuning.
10. Engram Documentation — Socket, configuración.

---

**Fin del Installation v0.2 — Borrador para revisión.**