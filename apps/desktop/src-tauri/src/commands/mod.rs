//! Tauri command handlers

pub mod sidecar;
pub mod database;
pub mod checkin;
pub mod user;
pub mod stress_log;
pub mod break_session;
pub mod impostor_exercise;
pub mod reflection;
pub mod burnout;
pub mod health;

use crate::error::Result;
use crate::AppState;
use tauri::State;

/// Helper to get database pool from state
async fn get_db(state: State<'_, AppState>) -> Result<sqlx::PgPool> {
    let db_guard = state.database.read().await;
    db_guard
        .as_ref()
        .map(|db| db.pool().clone())
        .ok_or_else(|| crate::error::AppError::DatabaseNotInitialized)
}

/// Helper to generate UUID
fn generate_id() -> uuid::Uuid {
    uuid::Uuid::new_v4()
}