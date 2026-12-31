//! Sidecar management commands

use crate::commands::Result;
use crate::{AppState, SidecarConfig};
use tauri::State;

/// Start all sidecars
#[tauri::command]
pub async fn start_sidecars(state: State<'_, AppState>) -> Result<Vec<SidecarStatus>> {
    let mut manager = state.sidecar_manager.write().await;
    manager.start_all().await?;
    drop(manager);
    let manager = state.sidecar_manager.read().await;
    Ok(manager.get_all_status().await)
}

/// Stop all sidecars
#[tauri::command]
pub async fn stop_sidecars(state: State<'_, AppState>) -> Result<Vec<SidecarStatus>> {
    let mut manager = state.sidecar_manager.write().await;
    manager.stop_all().await?;
    drop(manager);
    let manager = state.sidecar_manager.read().await;
    Ok(manager.get_all_status().await)
}

/// Get status of all sidecars
#[tauri::command]
pub async fn get_sidecar_status(state: State<'_, AppState>) -> Result<Vec<SidecarStatus>> {
    let manager = state.sidecar_manager.read().await;
    Ok(manager.get_all_status().await)
}

/// Restart a specific sidecar
#[tauri::command]
pub async fn restart_sidecar(
    state: State<'_, AppState>,
    name: String,
) -> Result<SidecarStatus> {
    let mut manager = state.sidecar_manager.write().await;
    manager.restart(&name).await?;
    drop(manager);
    let manager = state.sidecar_manager.read().await;
    manager.get_status(&name).await
}

/// Re-export SidecarStatus for commands
use crate::sidecars::{SidecarStatus, HealthCheckResult};