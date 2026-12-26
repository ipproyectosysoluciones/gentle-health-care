//! Break session commands

use crate::commands::{get_db, Result, generate_id};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use sqlx::Row;

/// Break session input
#[derive(Debug, Deserialize, Serialize)]
pub struct StartBreakInput {
    pub perfil_id: Uuid,
    pub tipo: String, // 'micro', 'short', 'long', 'custom'
    pub duracion_minutos: i16,
}

/// Break session response
#[derive(Debug, Serialize)]
pub struct BreakSessionResponse {
    pub id: Uuid,
    pub perfil_id: Uuid,
    pub tipo: String,
    pub duracion_minutos: i16,
    pub iniciado_en: DateTime<Utc>,
    pub completado_en: Option<DateTime<Utc>>,
    pub completado: bool,
}

/// Start a break session
#[tauri::command]
pub async fn start_break(
    state: State<'_, AppState>,
    input: StartBreakInput,
) -> Result<BreakSessionResponse> {
    let db = get_db(state).await?;

    let valid_types = ["micro", "short", "long", "custom"];
    if !valid_types.contains(&input.tipo.as_str()) {
        return Err(crate::error::AppError::InvalidInput(
            "Invalid break type".to_string(),
        ));
    }
    if input.duracion_minutos < 1 {
        return Err(crate::error::AppError::InvalidInput(
            "Duration must be a positive integer".to_string(),
        ));
    }

    // Check for active session
    let active = sqlx::query(
        "SELECT id FROM break_sessions WHERE perfil_id = $1 AND completado = FALSE LIMIT 1"
    )
    .bind(input.perfil_id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    if active.is_some() {
        return Err(crate::error::AppError::InvalidInput(
            "An active break session already exists".to_string(),
        ));
    }

    let id = generate_id();
    let now = Utc::now();

    sqlx::query(
        r#"
        INSERT INTO break_sessions (id, perfil_id, tipo, duracion_minutos, iniciado_en, completado)
        VALUES ($1, $2, $3, $4, $5, FALSE)
        "#,
    )
    .bind(id)
    .bind(input.perfil_id)
    .bind(&input.tipo)
    .bind(input.duracion_minutos)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(BreakSessionResponse {
        id,
        perfil_id: input.perfil_id,
        tipo: input.tipo,
        duracion_minutos: input.duracion_minutos,
        iniciado_en: now,
        completado_en: None,
        completado: false,
    })
}

/// Complete a break session
#[tauri::command]
pub async fn complete_break(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<BreakSessionResponse> {
    let db = get_db(state).await?;

    let now = Utc::now();

    let row = sqlx::query(
        r#"
        UPDATE break_sessions
        SET completado = TRUE, completado_en = $1
        WHERE id = $2 AND completado = FALSE
        RETURNING id, perfil_id, tipo, duracion_minutos, iniciado_en, completado_en, completado
        "#,
    )
    .bind(now)
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    let row = row.ok_or_else(|| crate::error::AppError::InvalidInput(
        "Break session not found or already completed".to_string(),
    ))?;

    Ok(BreakSessionResponse {
        id: row.get("id"),
        perfil_id: row.get("perfil_id"),
        tipo: row.get("tipo"),
        duracion_minutos: row.get("duracion_minutos"),
        iniciado_en: row.get("iniciado_en"),
        completado_en: row.get("completado_en"),
        completado: row.get("completado"),
    })
}

/// Get active break session for a perfil
#[tauri::command]
pub async fn get_active_break(
    state: State<'_, AppState>,
    perfil_id: Uuid,
) -> Result<Option<BreakSessionResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        "SELECT id, perfil_id, tipo, duracion_minutos, iniciado_en, completado_en, completado FROM break_sessions WHERE perfil_id = $1 AND completado = FALSE LIMIT 1"
    )
    .bind(perfil_id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| BreakSessionResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        tipo: r.get("tipo"),
        duracion_minutos: r.get("duracion_minutos"),
        iniciado_en: r.get("iniciado_en"),
        completado_en: r.get("completado_en"),
        completado: r.get("completado"),
    }))
}

/// List break sessions for a perfil
#[tauri::command]
pub async fn list_breaks(
    state: State<'_, AppState>,
    perfil_id: Uuid,
    limit: Option<i64>,
    offset: Option<i64>,
) -> Result<Vec<BreakSessionResponse>> {
    let db = get_db(state).await?;

    let limit = limit.unwrap_or(50).min(200);
    let offset = offset.unwrap_or(0);

    let rows = sqlx::query(
        "SELECT id, perfil_id, tipo, duracion_minutos, iniciado_en, completado_en, completado FROM break_sessions WHERE perfil_id = $1 ORDER BY iniciado_en DESC LIMIT $2 OFFSET $3"
    )
    .bind(perfil_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| BreakSessionResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            tipo: r.get("tipo"),
            duracion_minutos: r.get("duracion_minutos"),
            iniciado_en: r.get("iniciado_en"),
            completado_en: r.get("completado_en"),
            completado: r.get("completado"),
        })
        .collect())
}

/// Get break session by ID
#[tauri::command]
pub async fn get_break(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<Option<BreakSessionResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        "SELECT id, perfil_id, tipo, duracion_minutos, iniciado_en, completado_en, completado FROM break_sessions WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| BreakSessionResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        tipo: r.get("tipo"),
        duracion_minutos: r.get("duracion_minutos"),
        iniciado_en: r.get("iniciado_en"),
        completado_en: r.get("completado_en"),
        completado: r.get("completado"),
    }))
}