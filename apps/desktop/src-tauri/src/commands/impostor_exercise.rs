//! Impostor exercise commands

use crate::commands::{get_db, Result, generate_id};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use sqlx::Row;

/// Exercise prompts
const EXERCISE_PROMPTS: &[(&str, &str)] = &[
    ("reframing", "Identify a recent situation where you felt like an impostor. Write down the thought, then reframe it with evidence of your actual competence."),
    ("evidence_log", "List 5 specific accomplishments or positive feedback you've received recently. Be specific about the impact."),
    ("strengths_inventory", "List your top 5 professional strengths. For each, write a specific example of when you used it successfully."),
    ("growth_mindset", "Describe a recent challenge or failure. What did you learn? How did it help you grow?"),
];

/// Impostor exercise input
#[derive(Debug, Deserialize, Serialize)]
pub struct StartExerciseInput {
    pub perfil_id: Uuid,
    pub tipo: String, // 'reframing', 'evidence_log', 'strengths_inventory', 'growth_mindset'
}

/// Complete exercise input
#[derive(Debug, Deserialize, Serialize)]
pub struct CompleteExerciseInput {
    pub respuesta: String,
}

/// Impostor exercise response
#[derive(Debug, Serialize)]
pub struct ImpostorExerciseResponse {
    pub id: Uuid,
    pub perfil_id: Uuid,
    pub tipo: String,
    pub prompt: String,
    pub respuesta: Option<String>,
    pub completado: bool,
    pub creado_en: DateTime<Utc>,
    pub completado_en: Option<DateTime<Utc>>,
}

/// Start an impostor exercise
#[tauri::command]
pub async fn start_exercise(
    state: State<'_, AppState>,
    input: StartExerciseInput,
) -> Result<ImpostorExerciseResponse> {
    let db = get_db(state).await?;

    let prompt = EXERCISE_PROMPTS
        .iter()
        .find(|(k, _)| *k == input.tipo)
        .map(|(_, v)| v.to_string())
        .ok_or_else(|| crate::error::AppError::InvalidInput(
            "Invalid exercise type".to_string(),
        ))?;

    // Check for incomplete exercise of same type
    let incomplete = sqlx::query(
        "SELECT id FROM impostor_exercises WHERE perfil_id = $1 AND tipo = $2 AND completado = FALSE LIMIT 1"
    )
    .bind(input.perfil_id)
    .bind(&input.tipo)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    if incomplete.is_some() {
        return Err(crate::error::AppError::InvalidInput(
            "An incomplete exercise of this type already exists".to_string(),
        ));
    }

    let id = generate_id();
    let now = Utc::now();

    sqlx::query(
        r#"
        INSERT INTO impostor_exercises (id, perfil_id, tipo, prompt, completado, creado_en)
        VALUES ($1, $2, $3, $4, FALSE, $5)
        "#,
    )
    .bind(id)
    .bind(input.perfil_id)
    .bind(&input.tipo)
    .bind(&prompt)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(ImpostorExerciseResponse {
        id,
        perfil_id: input.perfil_id,
        tipo: input.tipo,
        prompt,
        respuesta: None,
        completado: false,
        creado_en: now,
        completado_en: None,
    })
}

/// Complete an impostor exercise
#[tauri::command]
pub async fn complete_exercise(
    state: State<'_, AppState>,
    id: Uuid,
    input: CompleteExerciseInput,
) -> Result<ImpostorExerciseResponse> {
    let db = get_db(state).await?;

    let now = Utc::now();

    let row = sqlx::query(
        r#"
        UPDATE impostor_exercises
        SET respuesta = $1, completado = TRUE, completado_en = $2
        WHERE id = $3 AND completado = FALSE
        RETURNING id, perfil_id, tipo, prompt, respuesta, completado, creado_en, completado_en
        "#,
    )
    .bind(&input.respuesta)
    .bind(now)
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    let row = row.ok_or_else(|| crate::error::AppError::InvalidInput(
        "Exercise not found or already completed".to_string(),
    ))?;

    Ok(ImpostorExerciseResponse {
        id: row.get("id"),
        perfil_id: row.get("perfil_id"),
        tipo: row.get("tipo"),
        prompt: row.get("prompt"),
        respuesta: row.get("respuesta"),
        completado: row.get("completado"),
        creado_en: row.get("creado_en"),
        completado_en: row.get("completado_en"),
    })
}

/// List exercises for a perfil
#[tauri::command]
pub async fn list_exercises(
    state: State<'_, AppState>,
    perfil_id: Uuid,
    limit: Option<i64>,
    offset: Option<i64>,
) -> Result<Vec<ImpostorExerciseResponse>> {
    let db = get_db(state).await?;

    let limit = limit.unwrap_or(50).min(200);
    let offset = offset.unwrap_or(0);

    let rows = sqlx::query(
        "SELECT id, perfil_id, tipo, prompt, respuesta, completado, creado_en, completado_en FROM impostor_exercises WHERE perfil_id = $1 ORDER BY creado_en DESC LIMIT $2 OFFSET $3"
    )
    .bind(perfil_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| ImpostorExerciseResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            tipo: r.get("tipo"),
            prompt: r.get("prompt"),
            respuesta: r.get("respuesta"),
            completado: r.get("completado"),
            creado_en: r.get("creado_en"),
            completado_en: r.get("completado_en"),
        })
        .collect())
}

/// List incomplete exercises for a perfil
#[tauri::command]
pub async fn list_incomplete_exercises(
    state: State<'_, AppState>,
    perfil_id: Uuid,
) -> Result<Vec<ImpostorExerciseResponse>> {
    let db = get_db(state).await?;

    let rows = sqlx::query(
        "SELECT id, perfil_id, tipo, prompt, respuesta, completado, creado_en, completado_en FROM impostor_exercises WHERE perfil_id = $1 AND completado = FALSE ORDER BY creado_en DESC"
    )
    .bind(perfil_id)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(rows
        .into_iter()
        .map(|r| ImpostorExerciseResponse {
            id: r.get("id"),
            perfil_id: r.get("perfil_id"),
            tipo: r.get("tipo"),
            prompt: r.get("prompt"),
            respuesta: r.get("respuesta"),
            completado: r.get("completado"),
            creado_en: r.get("creado_en"),
            completado_en: r.get("completado_en"),
        })
        .collect())
}

/// Get exercise by ID
#[tauri::command]
pub async fn get_exercise(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<Option<ImpostorExerciseResponse>> {
    let db = get_db(state).await?;

    let row = sqlx::query(
        "SELECT id, perfil_id, tipo, prompt, respuesta, completado, creado_en, completado_en FROM impostor_exercises WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(row.map(|r| ImpostorExerciseResponse {
        id: r.get("id"),
        perfil_id: r.get("perfil_id"),
        tipo: r.get("tipo"),
        prompt: r.get("prompt"),
        respuesta: r.get("respuesta"),
        completado: r.get("completado"),
        creado_en: r.get("creado_en"),
        completado_en: r.get("completado_en"),
    }))
}