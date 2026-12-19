/**
 * API Database - Database management
 */

import { invokeCommand, invokeWithInput } from "./api-client-base";

export async function runMigrations() {
	return invokeCommand<unknown>("run_migrations");
}

export async function getMigrationStatus() {
	return invokeCommand<unknown>("get_migration_status");
}

export async function backupDatabase(path: string) {
	return invokeWithInput<string>("backup_database", { path });
}

export async function restoreDatabase(path: string) {
	return invokeWithInput<string>("restore_database", { path });
}
EOF
git add apps/desktop/src/lib/api-database.ts && git commit -m "feat(desktop): add api-database.ts

- Database API: runMigrations, getMigrationStatus, backupDatabase, restoreDatabase

~30 lines in 1 file

Refs: #desktop-infrastructure"
