//! Gentle Health Care - Tauri Backend
//!
//! Local-first emotional accompaniment app for tech professionals.
//! Manages sidecars (PostgreSQL, Ollama, Engram, engram-psychology) and exposes Tauri commands.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod sidecars;
mod commands;
mod database;
mod error;
mod psychology;

use crate::error::AppError;
use crate::sidecars::{SidecarManager, SidecarConfig};
use crate::database::{Database, MigrationStatus};
use std::sync::Arc;
use tokio::sync::RwLock;
use tauri::Manager;

/// Application state shared across commands
pub struct AppState {
    pub sidecar_manager: Arc<RwLock<SidecarManager>>,
    pub database: Arc<RwLock<Option<Database>>>,
}

/// Initialize the application with sidecars and database
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_http::init())
        // .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_sql::Builder::default().build())
        .manage(AppState {
            sidecar_manager: Arc::new(RwLock::new(SidecarManager::new())),
            database: Arc::new(RwLock::new(None)),
        })
        .setup(|app| {
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = initialize_app(handle).await {
                    tracing::error!("Failed to initialize app: {}", e);
                }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Sidecar commands
            commands::sidecar::start_sidecars,
            commands::sidecar::stop_sidecars,
            commands::sidecar::get_sidecar_status,
            commands::sidecar::restart_sidecar,
            // Database commands
            commands::database::run_migrations,
            commands::database::get_migration_status,
            commands::database::backup_database,
            commands::database::restore_database,
            // Core service commands (CheckIn)
            commands::checkin::create_checkin,
            commands::checkin::get_checkin,
            commands::checkin::list_checkins,
            commands::checkin::update_checkin,
            commands::checkin::delete_checkin,
            commands::checkin::get_latest_checkin,
            // Core service commands (User)
            commands::user::create_user,
            commands::user::get_user,
            commands::user::get_user_by_email,
            commands::user::update_profile,
            commands::user::update_preferences,
            commands::user::get_preferences,
            // Core service commands (StressLog)
            commands::stress_log::create_stress_log,
            commands::stress_log::get_stress_log,
            commands::stress_log::list_stress_logs,
            commands::stress_log::get_latest_stress_log,
            // Core service commands (BreakSession)
            commands::break_session::start_break,
            commands::break_session::complete_break,
            commands::break_session::get_active_break,
            commands::break_session::list_breaks,
            commands::break_session::get_break,
            // Core service commands (ImpostorExercise)
            commands::impostor_exercise::start_exercise,
            commands::impostor_exercise::complete_exercise,
            commands::impostor_exercise::list_exercises,
            commands::impostor_exercise::list_incomplete_exercises,
            commands::impostor_exercise::get_exercise,
            // Core service commands (Reflection)
            commands::reflection::create_reflection,
            commands::reflection::list_reflections,
            commands::reflection::list_reflections_by_type,
            commands::reflection::get_reflection,
            // Core service commands (BurnoutPrevention)
            commands::burnout::assess_burnout_risk,
            // Psychology sidecar commands (RPC contract, issue #330)
            psychology::psychology_search,
            psychology::psychology_upsert,
            psychology::psychology_get_exercise,
            psychology::psychology_complete,
            psychology::psychology_patterns,
            psychology::psychology_checkin,
            // Health/Info
            commands::health::get_app_info,
            commands::health::get_system_health,
        ])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}

/// Initialize sidecars and database
async fn initialize_app(handle: tauri::AppHandle) -> Result<(), AppError> {
    let state = handle.state::<AppState>();

    // Initialize sidecar manager
    {
        let mut manager = state.sidecar_manager.write().await;
        manager.initialize(&handle).await?;
    }

    // Start sidecars
    {
        let mut manager = state.sidecar_manager.write().await;
        manager.start_all().await?;
    }

    // Initialize database connection
    {
        let mut db_guard = state.database.write().await;
        let manager = state.sidecar_manager.read().await;
        if let Some(postgres_url) = manager.get_postgres_url() {
            let database = Database::connect(&postgres_url).await?;
            *db_guard = Some(database);
        }
    }

    // Run migrations
    if let Some(db) = &*state.database.read().await {
        db.migrate().await?;
    }

    tracing::info!("Gentle Health Care initialized successfully");
    Ok(())
}
