//! Reflection commands

use crate::commands::{get_db, Result, generate_id};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use sqlx::Row;

/// Valid reflection types
const VALID_REFLECTION_TYPES: &[&str] = &[
    "gratitude",
    "achievement",
    "challenge",
    "learning",
    "free_form",
];

/// Reflection input
#[derive(Debug, Deserialize, Serialize)]
pub struct CreateReflectionInput {
    pub perfil_id: Uuid,
    pub tipo: String,
    pub contenido: String,
}

/// Reflection response
#[derive(Debug, Serialize)]
pub struct ReflectionResponse {
    pub id: Uuid,
    pub perfil_id: Uuid,
    pub tipo: String,
    pub contenido: String,
    pub fecha_creacion: DateTime<Utc>,
}

/// Create a reflection
#[tauri::command]
pub async fn create_reflection(
    state: State<'_, AppState>,
    input: CreateReflectionInput,
) -> Result<ReflectionResponse> {
    let db = get_db(state).await?;

    if !VALID_REFLECTION_TYPES.contains(&input.tipo.as_str()) {
        return Err(crate::error::AppError::InvalidInput(
            "Invalid reflection type".to_string(),
        ));
    }

    let contenido = input.contenido.trim();
    if contenido.is_empty() {
        return Err(crate::error::AppError::InvalidInput(
            "Content is required".to_string(),
        ));
    }

    let id = generate_id();
    let now = Utc::now();

    sqlx::query(
        r#"
        INSERT INTO reflections (id, perfil_id, tipo, contenido, fecha_creacion)
        VALUES ($1, $2, $3, $4, $5)
        "#,
    )
    .bind(id)
    .bind(input.perfil_id)
    .bind(&input.tipo)
    .bind(contenido)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(ReflectionResponse {
        id,
        perfil_id: input.perfil_id,
        tipo: input.tipo,
        contenido: contenido.to_string(),
        fecha_creacion: now,
    })
}

/// List reflections for a perfil
#[tauri::command]
pub async fn list_reflections(
    state: State<'_, AppState>,
    perfil_id: Uuid,
    limit: Option<i64>,
    offset: Option<i64>,
) -> Result<Vec<ReflectionResponse>> {
    let db = get_db(state).await?;

    let limit = limit.unwrap_or(50).min(200);
    let offset = offset.unwrap_or(0);

    let rows = sqlx::query(
        "SELECT id, perfil_id, tipo, contenido, fecha_creacion FROM reflections WHERE perfil_id = $1 ORDER BY fecha_creacion DESC LIMIT $2 OFFSET $3"
    )
    .bind(perfil_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| ReflectionResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            tipo: r.get("tipo"),
            contenido: r.get("contenido"),
            fecha_creacion: r.get("fecha_creacion"),
        })
        .collect())
}

/// List reflections by type for a perfil
#[tauri::command]
pub async fn list_reflections_by_type(
    state: State<'_, AppState>,
    perfil_id: Uuid,
    tipo: String,
    limit: Option<i64>,
    offset: Option<i64>,
) -> Result<Vec<ReflectionResponse>> {
    let db = get_db(state).await?;

    if !VALID_REFLECTION_TYPES.contains(&tipo.as_str()) {
        return Err(crate::error::AppError::InvalidInput(
            "Invalid reflection type".to_string(),
        ));
    }

    let limit = limit.unwrap_or(50).min(200);
    let offset = offset.unwrap_or(0);

    let rows = sqlx::query(
        "SELECT id, perfil_id, tipo, contenido, fecha_creacion FROM reflections WHERE perfil_id = $1 AND tipo = $2 ORDER BY fecha_creacion DESC LIMIT $3 OFFSET $4"
    )
    .bind(perfil_id)
    .bind(&tipo)
    .bind(limit)
    .bind(offset)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| ReflectionResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            tipo: r.get("tipo"),
            contenido: r.get("contenido"),
            fecha_creacion: r.get("fecha_creacion"),
        })
        .collect())
}

/// Get reflection by ID
#[tauri::command]
pub async fn get_reflection(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<Option<ReflectionResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        "SELECT id, perfil_id, tipo, contenido, fecha_creacion FROM reflections WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| ReflectionResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        tipo: r.get("tipo"),
        contenido: r.get("contenido"),
        fecha_creacion: r.get("fecha_creacion"),
    }))
}