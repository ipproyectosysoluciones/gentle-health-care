//! Health and info commands

use crate::commands::{get_db, Result};
use crate::AppState;
use crate::sidecars::SidecarStatus;
use serde::{Deserialize, Serialize};
use tauri::State;

/// App info response
#[derive(Debug, Serialize)]
pub struct AppInfoResponse {
    pub name: String,
    pub version: String,
    pub description: String,
    pub tauri_version: String,
    pub rust_version: String,
}

/// System health response
#[derive(Debug, Serialize)]
pub struct SystemHealthResponse {
    pub app: ComponentHealth,
    pub database: ComponentHealth,
    pub sidecars: Vec<SidecarStatus>,
    pub overall: String,
}

/// Component health
#[derive(Debug, Serialize)]
pub struct ComponentHealth {
    pub status: String, // 'healthy', 'degraded', 'unhealthy'
    pub message: Option<String>,
    pub latency_ms: Option<u64>,
}

/// Get app info
#[tauri::command]
pub async fn get_app_info() -> Result<AppInfoResponse> {
    Ok(AppInfoResponse {
        name: "Gentle Health Care".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        description: "Local-first emotional accompaniment app for tech professionals".to_string(),
        tauri_version: tauri::VERSION.to_string(),
        rust_version: option_env!("RUSTC_VERSION").unwrap_or("unknown").to_string(),
    })
}

/// Get system health
#[tauri::command]
pub async fn get_system_health(
    state: State<'_, AppState>,
) -> Result<SystemHealthResponse> {
    // Check database
    let db_health = match get_db(state.clone()).await {
        Ok(db) => {
            let start = std::time::Instant::now();
            match sqlx::query("SELECT 1").fetch_one(&db).await {
                Ok(_) => ComponentHealth {
                    status: "healthy".to_string(),
                    message: Some("Database connection OK".to_string()),
                    latency_ms: Some(start.elapsed().as_millis() as u64),
                },
                Err(e) => ComponentHealth {
                    status: "unhealthy".to_string(),
                    message: Some(format!("Database query failed: {}", e)),
                    latency_ms: None,
                },
            }
        }
        Err(_) => ComponentHealth {
            status: "unhealthy".to_string(),
            message: Some("Database not initialized".to_string()),
            latency_ms: None,
        },
    };

    // Check sidecars
    let sidecars = {
        let manager = state.sidecar_manager.read().await;
        manager.get_all_status().await
    };

    // Determine overall health
    let sidecar_healthy = sidecars.iter().all(|s| s.running);
    let overall = if db_health.status == "healthy" && sidecar_healthy {
        "healthy"
    } else if db_health.status == "healthy" {
        "degraded"
    } else {
        "unhealthy"
    };

    Ok(SystemHealthResponse {
        app: ComponentHealth {
            status: "healthy".to_string(),
            message: Some("Application running".to_string()),
            latency_ms: None,
        },
        database: db_health,
        sidecars,
        overall: overall.to_string(),
    })
}