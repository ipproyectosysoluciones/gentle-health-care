//! Check-in commands

use crate::commands::{get_db, Result, generate_id};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use sqlx::Row;

/// Check-in input
#[derive(Debug, Deserialize, Serialize)]
pub struct CreateCheckinInput {
    pub perfil_id: Uuid,
    pub estado_emocional: String, // 'very_low', 'low', 'neutral', 'good', 'very_good'
    pub nivel_estres: i16,        // 1-10
    pub nivel_energia: i16,       // 1-10
    pub categorias_emocionales: Option<Vec<String>>,
    pub comentario: Option<String>,
}

/// Check-in update input
#[derive(Debug, Deserialize, Serialize)]
pub struct UpdateCheckinInput {
    pub estado_emocional: Option<String>,
    pub nivel_estres: Option<i16>,
    pub nivel_energia: Option<i16>,
    pub categorias_emocionales: Option<Vec<String>>,
    pub comentario: Option<String>,
}

/// Check-in response
#[derive(Debug, Serialize)]
pub struct CheckinResponse {
    pub id: Uuid,
    pub perfil_id: Uuid,
    pub estado_emocional: String,
    pub nivel_estres: i16,
    pub nivel_energia: i16,
    pub categorias_emocionales: Vec<String>,
    pub comentario: Option<String>,
    pub fecha_hora: DateTime<Utc>,
    pub fecha_creacion: DateTime<Utc>,
    pub fecha_actualizacion: DateTime<Utc>,
}

/// Create a new check-in
#[tauri::command]
pub async fn create_checkin(
    state: State<'_, AppState>,
    input: CreateCheckinInput,
) -> Result<CheckinResponse> {
    let db = get_db(state).await?;

    // Validate emotional state
    let valid_states = ["very_low", "low", "neutral", "good", "very_good"];
    if !valid_states.contains(&input.estado_emocional.as_str()) {
        return Err(crate::error::AppError::InvalidInput(
            "Invalid emotional state".to_string(),
        ));
    }

    // Validate ranges
    if !(1..=10).contains(&input.nivel_estres) {
        return Err(crate::error::AppError::InvalidInput(
            "Stress level must be between 1 and 10".to_string(),
        ));
    }
    if !(1..=10).contains(&input.nivel_energia) {
        return Err(crate::error::AppError::InvalidInput(
            "Energy level must be between 1 and 10".to_string(),
        ));
    }

    let id = generate_id();
    let now = Utc::now();

    sqlx::query(
        r#"
        INSERT INTO registros_emocionales (
            id, perfil_id, estado_emocional, nivel_estres, nivel_energia,
            categorias_emocionales, comentario, fecha_hora, fecha_creacion, fecha_actualizacion
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        "#,
    )
    .bind(id)
    .bind(input.perfil_id)
    .bind(&input.estado_emocional)
    .bind(input.nivel_estres)
    .bind(input.nivel_energia)
    .bind(&input.categorias_emocionales.clone().unwrap_or_default())
    .bind(&input.comentario)
    .bind(now)
    .bind(now)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(CheckinResponse {
        id,
        perfil_id: input.perfil_id,
        estado_emocional: input.estado_emocional,
        nivel_estres: input.nivel_estres,
        nivel_energia: input.nivel_energia,
        categorias_emocionales: input.categorias_emocionales.unwrap_or_default(),
        comentario: input.comentario,
        fecha_hora: now,
        fecha_creacion: now,
        fecha_actualizacion: now,
    })
}

/// Get a check-in by ID
#[tauri::command]
pub async fn get_checkin(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<Option<CheckinResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        r#"
        SELECT id, perfil_id, estado_emocional, nivel_estres, nivel_energia,
               categorias_emocionales, comentario, fecha_hora, fecha_creacion, fecha_actualizacion
        FROM registros_emocionales
        WHERE id = $1
        "#,
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| CheckinResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        estado_emocional: r.get("estado_emocional"),
        nivel_estres: r.get("nivel_estres"),
        nivel_energia: r.get("nivel_energia"),
        categorias_emocionales: r.get("categorias_emocionales"),
        comentario: r.get("comentario"),
        fecha_hora: r.get("fecha_hora"),
        fecha_creacion: r.get("fecha_creacion"),
        fecha_actualizacion: r.get("fecha_actualizacion"),
    }))
}

/// List check-ins for a perfil
#[tauri::command]
pub async fn list_checkins(
    state: State<'_, AppState>,
    perfil_id: Uuid,
    limit: Option<i64>,
    offset: Option<i64>,
) -> Result<Vec<CheckinResponse>> {
    let db = get_db(state).await?;

    let limit = limit.unwrap_or(50).min(200);
    let offset = offset.unwrap_or(0);

    let rows = sqlx::query(
        r#"
        SELECT id, perfil_id, estado_emocional, nivel_estres, nivel_energia,
               categorias_emocionales, comentario, fecha_hora, fecha_creacion, fecha_actualizacion
        FROM registros_emocionales
        WHERE perfil_id = $1
        ORDER BY fecha_hora DESC
        LIMIT $2 OFFSET $3
        "#,
    )
    .bind(perfil_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| CheckinResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            estado_emocional: r.get("estado_emocional"),
            nivel_estres: r.get("nivel_estres"),
            nivel_energia: r.get("nivel_energia"),
            categorias_emocionales: r.get("categorias_emocionales"),
            comentario: r.get("comentario"),
            fecha_hora: r.get("fecha_hora"),
            fecha_creacion: r.get("fecha_creacion"),
            fecha_actualizacion: r.get("fecha_actualizacion"),
        })
        .collect())
}

/// Update a check-in
#[tauri::command]
pub async fn update_checkin(
    state: State<'_, AppState>,
    id: Uuid,
    input: UpdateCheckinInput,
) -> Result<CheckinResponse> {
    let db = get_db(state).await?;

    // Validate if provided
    if let Some(ref estado) = input.estado_emocional {
        let valid_states = ["very_low", "low", "neutral", "good", "very_good"];
        if !valid_states.contains(&estado.as_str()) {
            return Err(crate::error::AppError::InvalidInput(
                "Invalid emotional state".to_string(),
            ));
        }
    }
    if let Some(nivel) = input.nivel_estres {
        if !(1..=10).contains(&nivel) {
            return Err(crate::error::AppError::InvalidInput(
                "Stress level must be between 1 and 10".to_string(),
            ));
        }
    }
    if let Some(nivel) = input.nivel_energia {
        if !(1..=10).contains(&nivel) {
            return Err(crate::error::AppError::InvalidInput(
                "Energy level must be between 1 and 10".to_string(),
            ));
        }
    }

    let now = Utc::now();

    // Build dynamic query
    let mut query = "UPDATE registros_emocionales SET fecha_actualizacion = $1".to_string();
    let mut bind_idx = 2;
    let mut binds: Vec<Box<dyn sqlx::Encode<'_, sqlx::Postgres> + Send + Sync>> = vec![Box::new(now)];

    if input.estado_emocional.is_some() {
        query.push_str(&format!(", estado_emocional = ${}", bind_idx));
        binds.push(Box::new(input.estado_emocional.clone().unwrap()));
        bind_idx += 1;
    }
    if input.nivel_estres.is_some() {
        query.push_str(&format!(", nivel_estres = ${}", bind_idx));
        binds.push(Box::new(input.nivel_estres.unwrap()));
        bind_idx += 1;
    }
    if input.nivel_energia.is_some() {
        query.push_str(&format!(", nivel_energia = ${}", bind_idx));
        binds.push(Box::new(input.nivel_energia.unwrap()));
        bind_idx += 1;
    }
    if input.categorias_emocionales.is_some() {
        query.push_str(&format!(", categorias_emocionales = ${}", bind_idx));
        binds.push(Box::new(input.categorias_emocionales.clone().unwrap()));
        bind_idx += 1;
    }
    if input.comentario.is_some() {
        query.push_str(&format!(", comentario = ${}", bind_idx));
        binds.push(Box::new(input.comentario.clone().unwrap()));
        bind_idx += 1;
    }

    query.push_str(&format!(" WHERE id = ${} RETURNING *", bind_idx));
    binds.push(Box::new(id));

    // Use query_as for returning
    let row = sqlx::query_as::<_, CheckinRow>(&query)
        .bind(now)
        .bind(input.estado_emocional)
        .bind(input.nivel_estres)
        .bind(input.nivel_energia)
        .bind(input.categorias_emocionales)
        .bind(input.comentario)
        .bind(id)
        .fetch_optional(&db)
        .await
        .map_err(|e| crate::error::AppError::Database(e.into()))?;

    row.ok_or_else(|| crate::error::AppError::NotFound("Check-in not found".to_string()))
        .map(|r| r.into())
}

/// Delete a check-in
#[tauri::command]
pub async fn delete_checkin(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<bool> {
    let db = get_db(state).await?;

    let result = sqlx::query("DELETE FROM registros_emocionales WHERE id = $1")
        .bind(id)
        .execute(&db)
        .await
        .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(result.rows_affected() > 0)
}

/// Get latest check-in for a perfil
#[tauri::command]
pub async fn get_latest_checkin(
    state: State<'_, AppState>,
    perfil_id: Uuid,
) -> Result<Option<CheckinResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        r#"
        SELECT id, perfil_id, estado_emocional, nivel_estres, nivel_energia,
               categorias_emocionales, comentario, fecha_hora, fecha_creacion, fecha_actualizacion
        FROM registros_emocionales
        WHERE perfil_id = $1
        ORDER BY fecha_hora DESC
        LIMIT 1
        "#,
    )
    .bind(perfil_id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| CheckinResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        estado_emocional: r.get("estado_emocional"),
        nivel_estres: r.get("nivel_estres"),
        nivel_energia: r.get("nivel_energia"),
        categorias_emocionales: r.get("categorias_emocionales"),
        comentario: r.get("comentario"),
        fecha_hora: r.get("fecha_hora"),
        fecha_creacion: r.get("fecha_creacion"),
        fecha_actualizacion: r.get("fecha_actualizacion"),
    }))
}

/// Internal row type for query_as
#[derive(sqlx::FromRow)]
struct CheckinRow {
    id: Uuid,
    perfil_id: Uuid,
    estado_emocional: String,
    nivel_estres: i16,
    nivel_energia: i16,
    categorias_emocionales: Vec<String>,
    comentario: Option<String>,
    fecha_hora: DateTime<Utc>,
    fecha_creacion: DateTime<Utc>,
    fecha_actualizacion: DateTime<Utc>,
}

impl From<CheckinRow> for CheckinResponse {
    fn from(r: CheckinRow) -> Self {
        Self {
            id: r.id,
            perfil_id: r.perfil_id,
            estado_emocional: r.estado_emocional,
            nivel_estres: r.nivel_estres,
            nivel_energia: r.nivel_energia,
            categorias_emocionales: r.categorias_emocionales,
            comentario: r.comentario,
            fecha_hora: r.fecha_hora,
            fecha_creacion: r.fecha_creacion,
            fecha_actualizacion: r.fecha_actualizacion,
        }
    }
}