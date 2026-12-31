//! Burnout prevention commands

use crate::commands::{get_db, Result};
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;
use chrono::{DateTime, Utc, Duration};
use uuid::Uuid;
use sqlx::Row;

/// Burnout risk assessment response
#[derive(Debug, Serialize)]
pub struct BurnoutRiskResponse {
    pub risk_level: String, // 'low', 'moderate', 'high', 'critical'
    pub indicators: BurnoutIndicators,
    pub recommended_actions: Vec<String>,
    pub assessed_at: DateTime<Utc>,
}

/// Burnout indicators
#[derive(Debug, Serialize, Default)]
pub struct BurnoutIndicators {
    pub low_energy: bool,
    pub high_stress: bool,
    pub very_low_emotion: bool,
    pub low_emotion: bool,
    pub high_stress_sustained: bool,
}

/// Assess burnout risk for a perfil
#[tauri::command]
pub async fn assess_burnout_risk(
    state: State<'_, AppState>,
    perfil_id: Uuid,
) -> Result<BurnoutRiskResponse> {
    let db = get_db(state).await?;

    let thirty_days_ago = Utc::now() - Duration::days(30);

    // Get check-ins from last 30 days
    let checkins = sqlx::query(
        r#"
        SELECT estado_emocional, nivel_energia, nivel_estres, fecha_hora
        FROM registros_emocionales
        WHERE perfil_id = $1 AND fecha_hora >= $2
        ORDER BY fecha_hora DESC
        "#,
    )
    .bind(perfil_id)
    .bind(thirty_days_ago)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    // Get stress logs from last 30 days
    let stress_logs = sqlx::query(
        r#"
        SELECT nivel, fecha_creacion
        FROM stress_logs
        WHERE perfil_id = $1 AND fecha_creacion >= $2
        ORDER BY fecha_creacion DESC
        "#,
    )
    .bind(perfil_id)
    .bind(thirty_days_ago)
    .fetch_all(&db)
    .await
    .map_err(|e| crate::error::AppError::Database(e.into()))?;

    // Analyze indicators
    let mut indicators = BurnoutIndicators::default();

    for row in &checkins {
        let energia: i16 = row.get("nivel_energia");
        let estres: i16 = row.get("nivel_estres");
        let emocion: String = row.get("estado_emocional");

        if energia <= 3 {
            indicators.low_energy = true;
        }
        if estres >= 7 {
            indicators.high_stress = true;
        }
        if emocion == "very_low" {
            indicators.very_low_emotion = true;
        }
        if emocion == "low" {
            indicators.low_emotion = true;
        }
    }

    // High stress sustained: 3+ high stress days in 30 days
    let high_stress_days = stress_logs.iter().filter(|r| {
        let nivel: i16 = r.get("nivel");
        nivel >= 7
    }).count();

    if high_stress_days >= 3 {
        indicators.high_stress_sustained = true;
    }

    // Calculate risk score
    let mut score = 0;
    if indicators.low_energy { score += 25; }
    if indicators.high_stress { score += 25; }
    if indicators.very_low_emotion { score += 20; }
    if indicators.low_emotion { score += 15; }
    if indicators.high_stress_sustained { score += 20; }

    let risk_level = if score >= 70 {
        "critical"
    } else if score >= 50 {
        "high"
    } else if score >= 30 {
        "moderate"
    } else {
        "low"
    };

    // Generate recommended actions
    let mut actions = Vec::new();

    if indicators.low_energy {
        actions.push("Take a 15-minute break every 90 minutes".to_string());
        actions.push("Ensure 7-8 hours of sleep tonight".to_string());
    }
    if indicators.high_stress {
        actions.push("Practice 5-minute breathing exercise now".to_string());
        actions.push("Schedule a 15-minute walk outside".to_string());
    }
    if indicators.very_low_emotion {
        actions.push("Reach out to a trusted colleague or friend".to_string());
        actions.push("Consider speaking with a mental health professional".to_string());
    }
    if indicators.low_emotion {
        actions.push("Write down 3 things you're grateful for today".to_string());
        actions.push("Listen to uplifting music for 10 minutes".to_string());
    }
    if indicators.high_stress_sustained {
        actions.push("Schedule a 30-minute break from screens".to_string());
        actions.push("Consider delegating or postponing non-critical tasks".to_string());
    }

    if actions.is_empty() {
        actions.push("Keep up the great work! Maintain current habits.".to_string());
    }

    Ok(BurnoutRiskResponse {
        risk_level: risk_level.to_string(),
        indicators,
        recommended_actions: actions,
        assessed_at: Utc::now(),
    })
}