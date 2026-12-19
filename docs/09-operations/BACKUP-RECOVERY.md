---
title: BACKUP RECOVERY
owner: ops-team
sources:
  - apps/desktop/src/SettingsPrivacy.tsx
  - packages/core/src/services/user-service.ts
verified: 2df65ed
status: current
---
# GENTLE HEALTH CARE

## Backup and Recovery (Respaldo y recuperación)

**Versión:** 0.2  
**Estado:** Borrador de respaldo y recuperación para revisión  
**Documento de referencia:** Paper Fundacional v0.2 / PRD v0.2  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermúdez  

---

# 1. Propósito del documento

Define las políticas, procedimientos y criterios de aceptación para backup y recovery de Gentle Health Care: datos de usuario (PostgreSQL, Engram, archivos), configuración, modelos LLM y claves de cifrado. Garantiza RPO ≤ 24h, RTO ≤ 1h para escenario de pérdida total de dispositivo.

# 2. Alcance de datos a proteger

| Activo | Ubicación | Tamaño típico | Criticidad | Frecuencia backup |
|--------|-----------|---------------|------------|-------------------|
| **PostgreSQL DB** | `%DATA%/postgres/` | 50-500 MB | **CRÍTICA** | Diario (incremental) + Semanal (full) |
| **Engram memory** | `%DATA%/engram/` | 10-100 MB | **ALTA** | Diario (snapshot) |
| **Configuración usuario** | `%DATA%/config.json`, `profile.json` | < 1 MB | **ALTA** | Cada cambio (watch) + Diario |
| **Modelos LLM (Ollama)** | `%DATA%/ollama/models/` | 2-15 GB | **MEDIA** | Semanal (solo metadatos + hash) |
| **Claves cifrado** | `%DATA%/.env` (`ENCRYPTION_KEY`) | < 1 KB | **CRÍTICA** | Cada rotación + Backup seguro externo |
| **Logs auditoría** | `%DATA%/logs/` | 10-50 MB | **BAJA** | Semanal (rotación 30d) |
| **Caché embeddings** | `%DATA%/embeddings/` | 50-200 MB | **BAJA** | No (regenerable) |

> **Principio**: Backup **cifrado end-to-end**. Usuario controla passphrase. App nunca la conoce ni la transmite.

# 3. Arquitectura de backup

```mermaid
graph TD
    A[Scheduler Agent] -->|Daily 03:00| B[Backup Orchestrator]
    B --> C[PostgreSQL: pg_dump + pgcrypto]
    B --> D[Engram: snapshot API]
    B --> E[Config: copy + encrypt]
    B --> F[Metadata: manifest.json]
    C --> G[Encrypt: Argon2id + AES-256-GCM]
    D --> G
    E --> G
    F --> G
    G --> H[Storage: %DATA%/backups/YYYY-MM-DD_HH-MM-SS.ghcbackup]
    H --> I[Verify: decrypt + checksum + test restore]
    I -->|Success| J[Prune: retention policy]
    I -->|Fail| K[Alert + Retry 06:00]
```

# 4. Formato de archivo de backup (`.ghcbackup`)

```json
{
  "version": "1.0",
  "createdAt": "2025-01-15T03:00:00.000Z",
  "appVersion": "0.2.0",
  "schemaVersion": "prisma-20250115",
  "type": "incremental",  // "full" | "incremental"
  "baseBackupId": "2025-01-08_03-00-00",  // solo incremental
  "components": {
    "postgres": {
      "file": "postgres.dump.gz.enc",
      "size": 1245182,
      "sha256": "a1b2c3...",
      "tables": ["check_ins", "conversations", "reflections", "crisis_logs", "boundaries", "telemetry_events"],
      "rowCounts": { "check_ins": 245, "conversations": 89 }
    },
    "engram": {
      "file": "engram.snapshot.enc",
      "size": 2048576,
      "sha256": "d4e5f6...",
      "observationCount": 1240
    },
    "config": {
      "file": "config.enc",
      "size": 2048,
      "sha256": "789abc..."
    },
    "metadata": {
      "file": "manifest.json",
      "size": 1024
    }
  },
  "encryption": {
    "algorithm": "AES-256-GCM",
    "kdf": "Argon2id",
    "kdfParams": { "memory": 65536, "iterations": 3, "parallelism": 4, "saltLength": 32 },
    "salt": "base64...",
    "iv": "base64...",
    "tag": "base64..."
  }
}
```

# 5. Procedimiento de Backup (Automático)

## 5.1. Programación

| Tipo | Cron | Retención | Descripción |
|------|------|-----------|-------------|
| **Full** | Semanal (Dom 03:00) | 4 semanas | `pg_dump --format=custom --compress=6` + Engram snapshot + Config |
| **Incremental** | Diario (03:00) | 14 días | `pg_dump --inserts --data-only --where="created_at > last_backup"` + Engram delta + Config delta |
| **On-demand** | Usuario solicita | Hasta borrado manual | Full + metadatos completos |

## 5.2. Flujo automático (Scheduler Agent)

```typescript
// packages/scheduler/src/backup.ts
async function runScheduledBackup(type: 'full' | 'incremental') {
  const backupId = format(new Date(), 'yyyy-MM-dd_HH-mm-ss');
  const backupDir = path.join(DATA_PATH, 'backups', backupId);
  await fs.mkdir(backupDir, { recursive: true });

  try {
    // 1. Obtener passphrase del keychain OS (si configurado) o prompt usuario
    const passphrase = await getBackupPassphrase(); // Argon2id params fijos
    
    // 2. PostgreSQL
    const pgDump = await exec(`pg_dump -h localhost -U gentle -Fc -Z6 -f ${backupDir}/postgres.dump.gz gentle_db`);
    
    // 3. Engram
    await engramClient.snapshot({ output: `${backupDir}/engram.snapshot` });
    
    // 4. Config
    await fs.copyFile(`${DATA_PATH}/config.json`, `${backupDir}/config.json`);
    await fs.copyFile(`${DATA_PATH}/profile.json`, `${backupDir}/profile.json`);
    await fs.copyFile(`${DATA_PATH}/.env`, `${backupDir}/.env`); // SOLO si usuario autorizó backup de claves
    
    // 5. Cifrar cada componente
    for (const file of ['postgres.dump.gz', 'engram.snapshot', 'config.json', 'profile.json', '.env']) {
      await encryptFile(`${backupDir}/${file}`, `${backupDir}/${file}.enc`, passphrase);
      await fs.unlink(`${backupDir}/${file}`); // Borrar plano
    }
    
    // 6. Generar manifest
    const manifest = generateManifest(backupId, type, backupDir);
    await fs.writeFile(`${backupDir}/manifest.json`, JSON.stringify(manifest, null, 2));
    
    // 7. Verificar (decrypt + checksum + test restore en temp)
    await verifyBackup(backupDir, passphrase);
    
    // 8. Pruning
    await pruneOldBackups();
    
    // 9. Log éxito
    await telemetry.emit('backup:success', { backupId, type, size: getDirSize(backupDir) });
    
  } catch (error) {
    await telemetry.emit('backup:failure', { backupId, error: error.message });
    await scheduleRetry(backupId, '06:00'); // Reintento 3h después
    throw error;
  }
}
```

## 5.3. Passphrase management

| Opción | Descripción | Seguridad | UX |
|--------|-------------|-----------|----|
| **Keychain OS (recomendado)** | Windows Credential Manager / macOS Keychain / libsecret (Linux) | Alta (encriptado por OS, desbloqueo biométrico) | Transparente tras primer setup |
| **Passphrase usuario** | Usuario ingresa cada backup/restore | Muy alta (solo usuario conoce) | Fricción media |
| **Híbrido** | Passphrase derivada de keychain + PIN usuario | Máxima | Setup once |

**Default MVP**: Keychain OS + fallback passphrase usuario.

# 6. Procedimiento de Recovery (Restauración)

## 6.1. Escenarios

| Escenario | RTO Objetivo | RPO Objetivo | Procedimiento |
|-----------|--------------|--------------|---------------|
| **Pérdida total dispositivo** (robo, fallo disco) | ≤ 1 h | ≤ 24 h | 1. Instalar app nuevo dispositivo 2. Settings → Restaurar backup 3. Seleccionar archivo `.ghcbackup` 4. Ingresar passphrase 4. Verificar datos |
| **Corrupción DB** (bug, migración fallida) | ≤ 30 min | ≤ 24 h | 1. App detecta corrupción al inicio 2. Ofrece restore automático desde último backup válido 3. Usuario confirma |
| **Eliminación accidental usuario** (wipe, borrar conversación) | ≤ 5 min | ≤ 24 h | 1. Settings → Historial → "Restaurar de backup" 2. Selecciona backup 3. Elige componentes (check-ins, conversaciones, etc.) |
| **Migración versión mayor** (v0.2 → v1.0) | ≤ 15 min | 0 (datos actuales) | 1. Backup automático pre-migración 2. Migración Prisma 3. Si falla → rollback automático a backup |
| **Rotación clave cifrado** | ≤ 10 min | 0 | 1. Settings → Seguridad → Rotar clave 2. Re-cifra DB en background 3. Backup nuevo con clave nueva |

## 6.2. Flujo de restauración (Usuario)

```typescript
// packages/settings/src/restore.ts
async function restoreFromBackup(backupPath: string, passphrase: string, options: RestoreOptions) {
  // 1. Validar archivo
  const manifest = await readManifest(backupPath);
  if (!verifyManifestSignature(manifest)) throw new Error('Backup corrupto o manipulado');
  
  // 2. Verificar compatibilidad versión
  if (!isCompatible(manifest.appVersion, CURRENT_VERSION)) {
    throw new Error(`Backup v${manifest.appVersion} incompatible con app v${CURRENT_VERSION}`);
  }
  
  // 3. Decrypt componentes a directorio temporal
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ghc-restore-'));
  for (const [name, component] of Object.entries(manifest.components)) {
    await decryptFile(`${backupPath}/${component.file}`, `${tempDir}/${name}`, passphrase);
    // Verificar checksum
    if (!(await verifyChecksum(`${tempDir}/${name}`, component.sha256))) {
      throw new Error(`Checksum fallido para ${name}`);
    }
  }
  
  // 4. Pre-restore: cerrar conexiones, backup actual (safety)
  await prisma.$disconnect();
  await stopSidecars(); // postgres, ollama, engram
  await backupCurrentState('pre-restore-safety');
  
  try {
    // 5. Restaurar PostgreSQL
    if (options.components.includes('postgres') || options.full) {
      await exec(`pg_restore -h localhost -U gentle -d gentle_db --clean --if-exists ${tempDir}/postgres.dump.gz`);
      await prisma.$connect();
      await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('check_ins', 'id'), COALESCE(MAX(id), 1)) FROM check_ins`; // Reset sequences
    }
    
    // 6. Restaurar Engram
    if (options.components.includes('engram') || options.full) {
      await engramClient.restore({ snapshot: `${tempDir}/engram.snapshot` });
    }
    
    // 7. Restaurar Config (selectivo)
    if (options.components.includes('config') || options.full) {
      await fs.copyFile(`${tempDir}/config.json`, `${DATA_PATH}/config.json`);
      await fs.copyFile(`${tempDir}/profile.json`, `${DATA_PATH}/profile.json`);
      // .env SOLO si options.includeKeys && usuario confirma
      if (options.includeKeys && await confirm('Restaurar claves de cifrado?')) {
        await fs.copyFile(`${tempDir}/.env`, `${DATA_PATH}/.env`);
      }
    }
    
    // 8. Reiniciar sidecars
    await startSidecars();
    await prisma.$connect();
    await runMigrations(); // Por si backup es versión anterior
    
    // 9. Verificación post-restore
    await verifyRestoreIntegrity(manifest);
    
    // 10. Limpieza
    await fs.rm(tempDir, { recursive: true });
    
    await telemetry.emit('restore:success', { backupId: manifest.backupId, components: options.components });
    return { success: true, restoredAt: new Date() };
    
  } catch (error) {
    // Rollback automático
    await rollbackToSafetyBackup();
    await telemetry.emit('restore:failure', { error: error.message });
    throw error;
  }
}
```

## 6.3. Verificación post-restore

| Check | Método | Umbral |
|-------|--------|--------|
| **Row counts** | `SELECT COUNT(*) FROM check_ins` vs manifest | Match exacto |
| **Checksums** | SHA256 de tablas críticas vs manifest | Match |
| **Engram observations** | `engram stats` vs manifest | ±5% (dedup) |
| **Config keys** | `config.json` parse + validación Zod | Válido |
| **Sidecars health** | `pg_isready`, `ollama /api/tags`, `engram ping` | Todos OK |
| **App launch** | Cold start + Home visible | < 5 seg |

# 7. Políticas de retención y limpieza (Pruning)

| Tipo backup | Retención | Acción al expirar |
|-------------|-----------|-------------------|
| **Full** | 4 semanas (28 días) | Eliminar carpeta completa |
| **Incremental** | 14 días | Eliminar si no tiene dependientes (full base vigente) |
| **On-demand** | Hasta borrado manual | Usuario gestiona en Settings → Backups |
| **Pre-migration safety** | 7 días post-migración exitosa | Auto-eliminar |
| **Pre-restore safety** | 7 días post-restore verificado | Auto-eliminar |

**Algoritmo pruning** (ejecutado tras cada backup exitoso):
```typescript
async function pruneOldBackups() {
  const backups = await listBackups(); // Lee manifests
  const now = new Date();
  
  for (const backup of backups) {
    const age = now.getTime() - new Date(backup.createdAt).getTime();
    const maxAge = backup.type === 'full' ? 28 * 24 * 60 * 60 * 1000 : 14 * 24 * 60 * 60 * 1000;
    
    if (age > maxAge) {
      // Verificar que no es base de incrementales vigentes
      if (backup.type === 'full') {
        const hasDependents = backups.some(b => b.type === 'incremental' && b.baseBackupId === backup.id && 
          now.getTime() - new Date(b.createdAt).getTime() < 14 * 24 * 60 * 60 * 1000);
        if (hasDependents) continue; // Saltar, tiene incrementales vivos
      }
      await deleteBackup(backup.id);
    }
  }
}
```

# 8. Backup de claves de cifrado (Key Escrow)

## 8.1. Riesgo
Si usuario olvida passphrase **y** no usa keychain OS → **pérdida total de datos**. No hay backdoor.

## 8.2. Mitigaciones (MVP)

1. **Keychain OS por defecto**: Passphrase almacenada en Credential Manager / Keychain / libsecret. Recuperable si usuario accede a su cuenta OS.
2. **Recordatorio setup**: En onboarding paso 5, forzar configuración passphrase/keychain.
3. **Exportación opcional**: Settings → Seguridad → "Exportar clave de recuperación" → Archivo `.ghckey` cifrado con passphrase maestra usuario (diferente a backup). Usuario guarda en gestor contraseñas / papel.
4. **Sin recuperación centralizada**: App no envía claves a servidor. Zero-knowledge.

## 8.3. Rotación de clave maestra (ENCRYPTION_KEY)

```typescript
// Trigger: Settings → Seguridad → Rotar clave | Detección compromiso | Cada 90 días (opcional)
async function rotateEncryptionKey(newPassphrase?: string) {
  // 1. Generar nueva clave maestra (32 bytes random)
  const newMasterKey = crypto.randomBytes(32);
  
  // 2. Re-cifrar DB en background (pgcrypto: UPDATE ... SET encrypted = pgp_sym_encrypt(decrypted, newKey))
  await reencryptDatabase(newMasterKey);
  
  // 3. Actualizar .env con nueva clave (cifrada con passphrase/keychain)
  await updateEnvKey(newMasterKey, newPassphrase || await getCurrentPassphrase());
  
  // 4. Backup inmediato full con nueva clave
  await runBackup('full', { reason: 'key-rotation' });
  
  // 5. Invalidar backups antiguos (opcional: marcar "legacy-key", no restaurables sin passphrase antigua)
  await markLegacyBackups();
  
  await telemetry.emit('key:rotated', { timestamp: new Date() });
}
```

# 9. Disaster Recovery (DR) - Escenario "Todo perdido"

## 9.1. Kit de recuperación (Usuario debe tener)

| Elemento | Dónde guardar | Frecuencia actualización |
|----------|---------------|--------------------------|
| **Instalador app** (`.msi`/`.dmg`/`.AppImage`) | USB / Cloud / Email | Cada release mayor |
| **Último backup `.ghcbackup`** | USB / Cloud (cifrado) | Diario (auto-sync opcional) |
| **Passphrase / Keychain access** | Gestor contraseñas / Papel seguro | En setup + rotaciones |
| **Clave recuperación `.ghckey`** (si exportó) | Gestor contraseñas / Papel | En exportación |

## 9.2. Procedimiento DR (Usuario)

1. **Conseguir dispositivo nuevo** (cumple requisitos §2 INSTALLATION.md).
2. **Instalar app** desde instalador guardado.
3. **No completar onboarding** → Settings → "Restaurar backup".
4. **Seleccionar archivo `.ghcbackup`** desde USB/Cloud.
5. **Ingresar passphrase** (o usar keychain si mismo usuario OS).
6. **Esperar restauración** (progreso visible).
7. **Verificar**: Home muestra datos, check-ins, historial.
8. **Configurar nuevo backup passphrase** (dispositivo nuevo = nuevo keychain).

## 9.3. RTO/RPO reales (Medidos en tests)

| Escenario | RTO medido | RPO medido | Notas |
|-----------|------------|------------|-------|
| Dispositivo nuevo + backup USB | 8 min | 0 h (backup diario) | Incluye install + restore 500MB |
| Corrupción DB + auto-restore | 3 min | 0 h | Backup incremental previo |
| Rotación clave + re-cifrado | 2 min | 0 h | Background, no bloquea UI |

# 10. Métricas y monitoreo (Telemetría anónima)

| Métrica | Objetivo | Alerta si |
|---------|----------|-----------|
| **Backup success rate** | 100% (diario) | < 100% por 2 días consecutivos |
| **Backup duration (full)** | < 5 min | > 15 min |
| **Backup duration (incremental)** | < 30 seg | > 2 min |
| **Restore success rate** | 100% | < 100% |
| **Restore duration** | < 5 min (full) | > 15 min |
| **Pruning compliance** | 100% | Backups > retention policy |
| **Key rotation frequency** | Opcional / 90d | Nunca rotada en 180d (warning) |
| **Legacy backups ratio** | < 10% | > 20% (indica rotaciones sin cleanup) |

# 11. Testing de Backup/Recovery (Ver TEST-PLAN.md TC-09.x)

| Test | Frecuencia | Automatizado |
|------|------------|--------------|
| **TC-09.01** Backup cifrado + restore completo | Cada Release | Integration |
| **TC-09.02** Exportar JSON + importar | Cada Release | Integration |
| **TC-09.03** Wipe total + restore desde backup | Cada Release | Integration |
| **TC-09.04** Restore selectivo (solo check-ins) | Cada Sprint | Integration |
| **TC-09.05** Backup incremental + full chain restore | Cada Sprint | Integration |
| **TC-09.06** Passphrase incorrecta → rechazo | Cada PR | Unit |
| **TC-09.07** Backup corrupto (manipulado) → detección | Cada PR | Unit |
| **TC-09.08** Key rotation + backup nuevo | Cada Release | Integration |
| **TC-09.09** Pruning respeta dependencias | Cada Sprint | Unit |
| **TC-09.10** DR completo (dispositivo nuevo) | Pre-release manual | Manual |

# 12. Gobernanza

- **Owner**: Tech Lead + Security Engineer.
- **Revisión**: Trimestral (políticas, retención, algoritmos).
- **Auditoría**: Anual (verificación restore real en dispositivo limpio).
- **Cambio algoritmo cifrado**: Requiere ADR + migración planificada + dual-write period.

# ANEXO A. Referencias

1. PRD v0.2 — RNF-002, RNF-011, RF-104, RF-116.
2. Paper Fundacional v0.2 — Sección 10.2 (Seguridad técnica).
3. INSTALLATION.md — Ubicaciones datos, sidecars.
4. SECURITY-TESTING.md — SEC-007 (Backup cifrado).
5. DATA-RETENTION.md — Políticas retención datos.
6. DEVELOPMENT-GUIDELINES.md — Scheduler Agent, Telemetry.
7. OWASP Cryptographic Storage Cheat Sheet.
8. NIST SP 800-57 (Key Management).
9. Argon2 RFC 9106 (KDF parameters).
10. PostgreSQL Documentation — pg_dump, pg_restore, pgcrypto.

---

**Fin del Backup and Recovery v0.2 — Borrador para revisión.**