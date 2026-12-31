//! Stress log commands

use crate::commands::{get_db, Result, generate_id};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use sqlx::Row;

/// Stress log input
#[derive(Debug, Deserialize, Serialize)]
pub struct CreateStressLogInput {
    pub perfil_id: Uuid,
    pub nivel: i16, // 1-10
    pub triggers: Option<Vec<String>>,
    pub contexto: Option<String>,
}

/// Stress log response
#[derive(Debug, Serialize)]
pub struct StressLogResponse {
    pub id: Uuid,
    pub perfil_id: Uuid,
    pub nivel: i16,
    pub triggers: Vec<String>,
    pub contexto: Option<String>,
    pub fecha_creacion: DateTime<Utc>,
}

/// Create a stress log
#[tauri::command]
pub async fn create_stress_log(
    state: State<'_, AppState>,
    input: CreateStressLogInput,
) -> Result<StressLogResponse> {
    let db = get_db(state).await?;

    if !(1..=10).contains(&input.nivel) {
        return Err(crate::error::AppError::InvalidInput(
            "Stress level must be between 1 and 10".to_string(),
        ));
    }

    let id = generate_id();
    let now = Utc::now();

    sqlx::query(
        r#"
        INSERT INTO stress_logs (id, perfil_id, nivel, triggers, contexto, fecha_creacion)
        VALUES ($1, $2, $3, $4, $5, $6)
        "#,
    )
    .bind(id)
    .bind(input.perfil_id)
    .bind(input.nivel)
    .bind(&input.triggers.clone().unwrap_or_default())
    .bind(&input.contexto)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(StressLogResponse {
        id,
        perfil_id: input.perfil_id,
        nivel: input.nivel,
        triggers: input.triggers.unwrap_or_default(),
        contexto: input.contexto,
        fecha_creacion: now,
    })
}

/// Get stress log by ID
#[tauri::command]
pub async fn get_stress_log(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<Option<StressLogResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        "SELECT id, perfil_id, nivel, triggers, contexto, fecha_creacion FROM stress_logs WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| StressLogResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        nivel: r.get("nivel"),
        triggers: r.get("triggers"),
        contexto: r.get("contexto"),
        fecha_creacion: r.get("fecha_creacion"),
    }))
}

/// List stress logs for a perfil
#[tauri::command]
pub async fn list_stress_logs(
    state: State<'_, AppState>,
    perfil_id: Uuid,
    start_date: Option<DateTime<Utc>>,
    end_date: Option<DateTime<Utc>>,
    limit: Option<i64>,
    offset: Option<i64>,
) -> Result<Vec<StressLogResponse>> {
    let db = get_db(state).await?;

    let limit = limit.unwrap_or(50).min(200);
    let offset = offset.unwrap_or(0);

    let mut query = String::from(
        "SELECT id, perfil_id, nivel, triggers, contexto, fecha_creacion FROM stress_logs WHERE perfil_id = $1"
    );
    let mut bind_idx = 2;

    if start_date.is_some() {
        query.push_str(&format!(" AND fecha_creacion >= ${}", bind_idx));
        bind_idx += 1;
    }
    if end_date.is_some() {
        query.push_str(&format!(" AND fecha_creacion <= ${}", bind_idx));
        bind_idx += 1;
    }

    query.push_str(&format!(" ORDER BY fecha_creacion DESC LIMIT ${} OFFSET ${}", bind_idx, bind_idx + 1));

    let mut q = sqlx::query(&query).bind(perfil_id);

    if let Some(sd) = start_date {
        q = q.bind(sd);
    }
    if let Some(ed) = end_date {
        q = q.bind(ed);
    }
    q = q.bind(limit).bind(offset);

    let rows = q.fetch_all(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| StressLogResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            nivel: r.get("nivel"),
            triggers: r.get("triggers"),
            contexto: r.get("contexto"),
            fecha_creacion: r.get("fecha_creacion"),
        })
        .collect())
}

/// Get latest stress log for a perfil
#[tauri::command]
pub async fn get_latest_stress_log(
    state: State<'_, AppState>,
    perfil_id: Uuid,
) -> Result<Option<StressLogResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        "SELECT id, perfil_id, nivel, triggers, contexto, fecha_creacion FROM stress_logs WHERE perfil_id = $1 ORDER BY fecha_creacion DESC LIMIT 1"
    )
    .bind(perfil_id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| StressLogResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        nivel: r.get("nivel"),
        triggers: r.get("triggers"),
        contexto: r.get("contexto"),
        fecha_creacion: r.get("fecha_creacion"),
    }))
}