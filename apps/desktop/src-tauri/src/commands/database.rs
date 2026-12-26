//! Database commands

use crate::commands::{get_db, Result};
use crate::database::{Database, MigrationStatus};
use crate::AppState;
use tauri::State;

/// Run database migrations
#[tauri::command]
pub async fn run_migrations(state: State<'_, AppState>) -> Result<MigrationStatus> {
    let db = get_db(state).await?;
    let database = Database::from_pool(db);
    database.migrate().await?;
    database.migration_status().await
}

/// Get migration status
#[tauri::command]
pub async fn get_migration_status(state: State<'_, AppState>) -> Result<MigrationStatus> {
    let db = get_db(state).await?;
    let database = Database::from_pool(db);
    database.migration_status().await
}

/// Backup database
#[tauri::command]
pub async fn backup_database(
    state: State<'_, AppState>,
    path: String,
) -> Result<String> {
    let db = get_db(state).await?;
    let database = Database::from_pool(db);
    database.backup(&path).await?;
    Ok(format!("Database backed up to: {}", path))
}

/// Restore database
#[tauri::command]
pub async fn restore_database(
    state: State<'_, AppState>,
    path: String,
) -> Result<String> {
    let db = get_db(state).await?;
    let database = Database::from_pool(db);
    database.restore(&path).await?;
    Ok(format!("Database restored from: {}", path))
}