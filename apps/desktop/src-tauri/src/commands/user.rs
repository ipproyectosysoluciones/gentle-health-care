//! User/Profile commands

use crate::commands::{get_db, Result, generate_id};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use sqlx::Row;

/// Create user input
#[derive(Debug, Deserialize, Serialize)]
pub struct CreateUserInput {
    pub nombre_visual: String,
    pub email: Option<String>,
    pub preferencias: Option<UserPreferencesInput>,
}

/// Update profile input
#[derive(Debug, Deserialize, Serialize)]
pub struct UpdateProfileInput {
    pub nombre_visual: Option<String>,
    pub email: Option<String>,
}

/// Update preferences input
#[derive(Debug, Deserialize, Serialize)]
pub struct UpdatePreferencesInput {
    pub idioma: Option<String>,
    pub zona_horaria: Option<String>,
    pub horario_inicio_trabajo: Option<String>, // HH:MM
    pub horario_fin_trabajo: Option<String>,
    pub recordatorios_pausa: Option<bool>,
    pub intervalo_pausa_minutos: Option<i16>,
    pub seguimiento_estres: Option<bool>,
    pub apoyo_impostor: Option<bool>,
    pub prompts_reflexion: Option<bool>,
    pub monitoreo_burnout: Option<bool>,
    pub notificaciones: Option<bool>,
    pub tema: Option<String>,
}

/// User preferences input
#[derive(Debug, Deserialize, Serialize)]
pub struct UserPreferencesInput {
    pub idioma: Option<String>,
    pub zona_horaria: Option<String>,
    pub horario_inicio_trabajo: Option<String>,
    pub horario_fin_trabajo: Option<String>,
    pub recordatorios_pausa: Option<bool>,
    pub intervalo_pausa_minutos: Option<i16>,
    pub seguimiento_estres: Option<bool>,
    pub apoyo_impostor: Option<bool>,
    pub prompts_reflexion: Option<bool>,
    pub monitoreo_burnout: Option<bool>,
    pub notificaciones: Option<bool>,
    pub tema: Option<String>,
}

/// User response
#[derive(Debug, Serialize)]
pub struct UserResponse {
    pub id: Uuid,
    pub nombre_visual: String,
    pub email: Option<String>,
    pub fecha_creacion: DateTime<Utc>,
    pub fecha_actualizacion: DateTime<Utc>,
    pub preferencias: UserPreferencesResponse,
}

/// User preferences response
#[derive(Debug, Serialize)]
pub struct UserPreferencesResponse {
    pub perfil_id: Uuid,
    pub idioma: String,
    pub zona_horaria: String,
    pub horario_inicio_trabajo: String,
    pub horario_fin_trabajo: String,
    pub recordatorios_pausa: bool,
    pub intervalo_pausa_minutos: i16,
    pub seguimiento_estres: bool,
    pub apoyo_impostor: bool,
    pub prompts_reflexion: bool,
    pub monitoreo_burnout: bool,
    pub notificaciones: bool,
    pub tema: String,
    pub fecha_actualizacion: DateTime<Utc>,
}

/// Create a new user/profile
#[tauri::command]
pub async fn create_user(
    state: State<'_, AppState>,
    input: CreateUserInput,
) -> Result<UserResponse> {
    let db = get_db(state).await?;

    if input.nombre_visual.trim().is_empty() {
        return Err(crate::error::AppError::InvalidInput(
            "Display name is required".to_string(),
        ));
    }

    // Check email uniqueness
    if let Some(ref email) = input.email {
        let existing = sqlx::query("SELECT id FROM perfil_local WHERE email = $1")
            .bind(email)
            .fetch_optional(&db)
            .await
            .map_err(|e| crate::error::AppError::Database(e.into()))?;

        if existing.is_some() {
            return Err(crate::error::AppError::InvalidInput(
                "Email already registered".to_string(),
            ));
        }
    }

    let id = generate_id();
    let now = Utc::now();

    // Create profile
    sqlx::query(
        r#"
        INSERT INTO perfil_local (id, nombre_visual, email, fecha_creacion, fecha_actualizacion)
        VALUES ($1, $2, $3, $4, $5)
        "#,
    )
    .bind(id)
    .bind(input.nombre_visual.trim())
    .bind(input.email.as_deref().map(|e| e.to_lowercase()))
    .bind(now)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    // Create default preferences
    let prefs = input.preferencias.unwrap_or_default();

    // Extract preference values to avoid move issues
    let idioma = prefs.idioma.clone().unwrap_or_else(|| "es".to_string());
    let zona_horaria = prefs.zona_horaria.clone().unwrap_or_else(|| "UTC".to_string());
    let horario_inicio_trabajo = prefs.horario_inicio_trabajo.clone().unwrap_or_else(|| "09:00".to_string());
    let horario_fin_trabajo = prefs.horario_fin_trabajo.clone().unwrap_or_else(|| "18:00".to_string());
    let recordatorios_pausa = prefs.recordatorios_pausa.unwrap_or(true);
    let intervalo_pausa_minutos = prefs.intervalo_pausa_minutos.unwrap_or(90);
    let seguimiento_estres = prefs.seguimiento_estres.unwrap_or(true);
    let apoyo_impostor = prefs.apoyo_impostor.unwrap_or(true);
    let prompts_reflexion = prefs.prompts_reflexion.unwrap_or(true);
    let monitoreo_burnout = prefs.monitoreo_burnout.unwrap_or(true);
    let notificaciones = prefs.notificaciones.unwrap_or(true);
    let tema = prefs.tema.clone().unwrap_or_else(|| "system".to_string());

    sqlx::query(
        r#"
        INSERT INTO user_preferences (
            perfil_id, idioma, zona_horaria, horario_inicio_trabajo, horario_fin_trabajo,
            recordatorios_pausa, intervalo_pausa_minutos, seguimiento_estres,
            apoyo_impostor, prompts_reflexion, monitoreo_burnout, notificaciones, tema,
            fecha_actualizacion
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        "#,
    )
    .bind(id)
    .bind(&idioma)
    .bind(&zona_horaria)
    .bind(&horario_inicio_trabajo)
    .bind(&horario_fin_trabajo)
    .bind(recordatorios_pausa)
    .bind(intervalo_pausa_minutos)
    .bind(seguimiento_estres)
    .bind(apoyo_impostor)
    .bind(prompts_reflexion)
    .bind(monitoreo_burnout)
    .bind(notificaciones)
    .bind(&tema)
    .bind(now)
    .execute(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    Ok(UserResponse {
        id,
        nombre_visual: input.nombre_visual.trim().to_string(),
        email: input.email.map(|e| e.to_lowercase()),
        fecha_creacion: now,
        fecha_actualizacion: now,
        preferencias: UserPreferencesResponse {
            perfil_id: id,
            idioma,
            zona_horaria,
            horario_inicio_trabajo,
            horario_fin_trabajo,
            recordatorios_pausa,
            intervalo_pausa_minutos,
            seguimiento_estres,
            apoyo_impostor,
            prompts_reflexion,
            monitoreo_burnout,
            notificaciones,
            tema,
            fecha_actualizacion: now,
        },
    })
}

/// Get user by ID
#[tauri::command]
pub async fn get_user(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<Option<UserResponse>> {
    let db = get_db(state).await?;

    let profile_row = sqlx::query(
        "SELECT id, nombre_visual, email, fecha_creacion, fecha_actualizacion FROM perfil_local WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    let profile = match profile_row {
        Some(r) => r,
        None => return Ok(None),
    };

    let prefs_row = sqlx::query(
        "SELECT * FROM user_preferences WHERE perfil_id = $1"
    )
    .bind(id)
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    let prefs = match prefs_row {
        Some(p) => p,
        None => {
            sqlx::query("SELECT * FROM user_preferences WHERE perfil_id = (SELECT id FROM perfil_local LIMIT 1)")
                .fetch_one(&db)
                .await
                .map_err(|e| crate::error::AppError::Database(e.into()))?
        }
    };

    Ok(Some(UserResponse {
        id: profile.get("id"),
        nombre_visual: profile.get("nombre_visual"),
        email: profile.get("email"),
        fecha_creacion: profile.get("fecha_creacion"),
        fecha_actualizacion: profile.get("fecha_actualizacion"),
        preferencias: UserPreferencesResponse {
            perfil_id: prefs.get("perfil_id"),
            idioma: prefs.get("idioma"),
            zona_horaria: prefs.get("zona_horaria"),
            horario_inicio_trabajo: prefs.get("horario_inicio_trabajo"),
            horario_fin_trabajo: prefs.get("horario_fin_trabajo"),
            recordatorios_pausa: prefs.get("recordatorios_pausa"),
            intervalo_pausa_minutos: prefs.get("intervalo_pausa_minutos"),
            seguimiento_estres: prefs.get("seguimiento_estres"),
            apoyo_impostor: prefs.get("apoyo_impostor"),
            prompts_reflexion: prefs.get("prompts_reflexion"),
            monitoreo_burnout: prefs.get("monitoreo_burnout"),
            notificaciones: prefs.get("notificaciones"),
            tema: prefs.get("tema"),
            fecha_actualizacion: prefs.get("fecha_actualizacion"),
        },
    }))
}

/// Get user by email
#[tauri::command]
pub async fn get_user_by_email(
    state: State<'_, AppState>,
    email: String,
) -> Result<Option<UserResponse>> {
    let state_clone = state.clone();
    let db = get_db(state).await?;

    let profile_row = sqlx::query(
        "SELECT id, nombre_visual, email, fecha_creacion, fecha_actualizacion FROM perfil_local WHERE email = $1"
    )
    .bind(email.to_lowercase())
    .fetch_optional(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    let profile = match profile_row {
        Some(r) => r,
        None => return Ok(None),
    };

    get_user(state_clone, profile.get("id")).await
}

/// Update profile
#[tauri::command]
pub async fn update_profile(
    state: State<'_, AppState>,
    id: Uuid,
    input: UpdateProfileInput,
) -> Result<UserResponse> {
    let state_clone = state.clone();
    let db = get_db(state).await?;

    let now = Utc::now();

    if let Some(ref email) = input.email {
        let existing = sqlx::query("SELECT id FROM perfil_local WHERE email = $1 AND id != $2")
            .bind(email.to_lowercase())
            .bind(id)
            .fetch_optional(&db)
            .await
            .map_err(|e| crate::error::AppError::Database(e.into()))?;

        if existing.is_some() {
            return Err(crate::error::AppError::InvalidInput(
                "Email already registered".to_string(),
            ));
        }
    }

    // Build dynamic update
    let mut query = "UPDATE perfil_local SET fecha_actualizacion = $1".to_string();
    let mut params: Vec<Box<dyn sqlx::Encode<'_, sqlx::Postgres> + Send + Sync>> = vec![Box::new(now)];
    let mut bind_idx = 2;

    if let Some(ref nombre) = input.nombre_visual {
        if nombre.trim().is_empty() {
            return Err(crate::error::AppError::InvalidInput(
                "Display name cannot be empty".to_string(),
            ));
        }
        query.push_str(&format!(", nombre_visual = ${}", bind_idx));
        params.push(Box::new(nombre.trim().to_string()));
        bind_idx += 1;
    }

    if let Some(ref email) = input.email {
        query.push_str(&format!(", email = ${}", bind_idx));
        params.push(Box::new(email.to_lowercase()));
        bind_idx += 1;
    }

    query.push_str(&format!(" WHERE id = ${} RETURNING *", bind_idx));
    params.push(Box::new(id));

    // Use a simpler approach with individual updates
    if input.nombre_visual.is_some() {
        sqlx::query("UPDATE perfil_local SET nombre_visual = $1, fecha_actualizacion = $2 WHERE id = $3")
            .bind(input.nombre_visual.unwrap().trim())
            .bind(now)
            .bind(id)
            .execute(&db)
            .await
            .map_err(|e| crate::error::AppError::Database(e.into()))?;
    }

    if input.email.is_some() {
        sqlx::query("UPDATE perfil_local SET email = $1, fecha_actualizacion = $2 WHERE id = $3")
            .bind(input.email.unwrap().to_lowercase())
            .bind(now)
            .bind(id)
            .execute(&db)
            .await
            .map_err(|e| crate::error::AppError::Database(e.into()))?;
    }

    get_user(state_clone, id).await?.ok_or_else(|| crate::error::AppError::NotFound("User not found".to_string()))
}

/// Update preferences
#[tauri::command]
pub async fn update_preferences(
    state: State<'_, AppState>,
    id: Uuid,
    input: UpdatePreferencesInput,
) -> Result<UserPreferencesResponse> {
    let state_clone = state.clone();
    let db = get_db(state).await?;

    let now = Utc::now();

    // Extract values first to avoid move issues
    let idioma = input.idioma.clone();
    let zona_horaria = input.zona_horaria.clone();
    let horario_inicio_trabajo = input.horario_inicio_trabajo.clone();
    let horario_fin_trabajo = input.horario_fin_trabajo.clone();
    let recordatorios_pausa = input.recordatorios_pausa;
    let intervalo_pausa_minutos = input.intervalo_pausa_minutos;
    let seguimiento_estres = input.seguimiento_estres;
    let apoyo_impostor = input.apoyo_impostor;
    let prompts_reflexion = input.prompts_reflexion;
    let monitoreo_burnout = input.monitoreo_burnout;
    let notificaciones = input.notificaciones;
    let tema = input.tema.clone();

    // Build dynamic update for preferences
    let mut updates = vec!["fecha_actualizacion = $1".to_string()];
    let mut bind_idx = 2;

    macro_rules! add_update {
        ($field:ident, $val:expr) => {
            if $val.is_some() {
                updates.push(format!("{} = ${}", stringify!($field), bind_idx));
                bind_idx += 1;
            }
        };
    }

    add_update!(idioma, idioma);
    add_update!(zona_horaria, zona_horaria);
    add_update!(horario_inicio_trabajo, horario_inicio_trabajo);
    add_update!(horario_fin_trabajo, horario_fin_trabajo);
    add_update!(recordatorios_pausa, recordatorios_pausa);
    add_update!(intervalo_pausa_minutos, intervalo_pausa_minutos);
    add_update!(seguimiento_estres, seguimiento_estres);
    add_update!(apoyo_impostor, apoyo_impostor);
    add_update!(prompts_reflexion, prompts_reflexion);
    add_update!(monitoreo_burnout, monitoreo_burnout);
    add_update!(notificaciones, notificaciones);
    add_update!(tema, tema);

    if updates.len() == 1 {
        // No changes
        return get_preferences(state_clone, id).await;
    }

    // For simplicity, do individual updates
    if let Some(v) = idioma {
        sqlx::query("UPDATE user_preferences SET idioma = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = zona_horaria {
        sqlx::query("UPDATE user_preferences SET zona_horaria = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = horario_inicio_trabajo {
        sqlx::query("UPDATE user_preferences SET horario_inicio_trabajo = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = horario_fin_trabajo {
        sqlx::query("UPDATE user_preferences SET horario_fin_trabajo = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = recordatorios_pausa {
        sqlx::query("UPDATE user_preferences SET recordatorios_pausa = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = intervalo_pausa_minutos {
        sqlx::query("UPDATE user_preferences SET intervalo_pausa_minutos = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = seguimiento_estres {
        sqlx::query("UPDATE user_preferences SET seguimiento_estres = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = apoyo_impostor {
        sqlx::query("UPDATE user_preferences SET apoyo_impostor = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = prompts_reflexion {
        sqlx::query("UPDATE user_preferences SET prompts_reflexion = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = monitoreo_burnout {
        sqlx::query("UPDATE user_preferences SET monitoreo_burnout = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = notificaciones {
        sqlx::query("UPDATE user_preferences SET notificaciones = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }
    if let Some(v) = tema {
        sqlx::query("UPDATE user_preferences SET tema = $1, fecha_actualizacion = $2 WHERE perfil_id = $3")
            .bind(v).bind(now).bind(id)
            .execute(&db).await.map_err(|e| crate::error::AppError::Database(e.into()))?;
    }

    get_preferences(state_clone, id).await
}

/// Get preferences
#[tauri::command]
pub async fn get_preferences(
    state: State<'_, AppState>,
    id: Uuid,
) -> Result<UserPreferencesResponse> {
    let db = get_db(state).await?;

    let prefs = sqlx::query("SELECT * FROM user_preferences WHERE perfil_id = $1")
        .bind(id)
        .fetch_optional(&db)
        .await
        .map_err(|e| crate::error::AppError::Database(e.into()))?;

    let prefs = prefs.ok_or_else(|| crate::error::AppError::NotFound("Preferences not found".to_string()))?;

    Ok(UserPreferencesResponse {
        perfil_id: prefs.get("perfil_id"),
        idioma: prefs.get("idioma"),
        zona_horaria: prefs.get("zona_horaria"),
        horario_inicio_trabajo: prefs.get("horario_inicio_trabajo"),
        horario_fin_trabajo: prefs.get("horario_fin_trabajo"),
        recordatorios_pausa: prefs.get("recordatorios_pausa"),
        intervalo_pausa_minutos: prefs.get("intervalo_pausa_minutos"),
        seguimiento_estres: prefs.get("seguimiento_estres"),
        apoyo_impostor: prefs.get("apoyo_impostor"),
        prompts_reflexion: prefs.get("prompts_reflexion"),
        monitoreo_burnout: prefs.get("monitoreo_burnout"),
        notificaciones: prefs.get("notificaciones"),
        tema: prefs.get("tema"),
        fecha_actualizacion: prefs.get("fecha_actualizacion"),
    })
}

impl Default for UserPreferencesInput {
    fn default() -> Self {
        Self {
            idioma: Some("es".to_string()),
            zona_horaria: Some("UTC".to_string()),
            horario_inicio_trabajo: Some("09:00".to_string()),
            horario_fin_trabajo: Some("18:00".to_string()),
            recordatorios_pausa: Some(true),
            intervalo_pausa_minutos: Some(90),
            seguimiento_estres: Some(true),
            apoyo_impostor: Some(true),
            prompts_reflexion: Some(true),
            monitoreo_burnout: Some(true),
            notificaciones: Some(true),
            tema: Some("system".to_string()),
        }
    }
}