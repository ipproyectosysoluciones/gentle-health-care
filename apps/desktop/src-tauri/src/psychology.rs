//! Psychology sidecar client (engram-psychology, HTTP 127.0.0.1:7438).
//!
//! Exposes the six RPC commands of the Psychology RPC contract
//! (docs/02-architecture/PSYCHOLOGY-RPC-CONTRACT.md, issue #330) as Tauri
//! commands. Each command adapts between the RPC surface and the physical
//! wire format of the vendored sidecar
//! (sidecars/engram-psychology/internal/api/server.go):
//!
//! | RPC command             | HTTP endpoint         | Adaptation                                  |
//! |-------------------------|-----------------------|---------------------------------------------|
//! | `psychology_search`     | `POST /search`        | wire `{results: [Hit], count}` → `{result, count}` |
//! | `psychology_upsert`     | `POST /upsert`        | wire `{ok, id}` → `{tok, id}`               |
//! | `psychology_get_exercise` | `POST /get_exercise` | RPC `query` → wire `tipo`; `{results, count}` → JSON-encoded `{result, count}` |
//! | `psychology_complete`   | `POST /complete_exercise` | RPC `{id, response?}` → wire `{ejercicio_id, respuesta}` |
//! | `psychology_patterns`   | `POST /patterns`      | wire `PatronBurnout` object → `{result: summary}` |
//! | `psychology_checkin`    | `POST /checkin`       | RPC Spanish fields → `RegistroEmocional` wire fields |
//!
//! The sidecar is optional (`required: false` in sidecars.rs): every failure
//! path returns an `AppError` the frontend renders as a graceful error state.

use crate::error::{AppError, Result};
use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::time::Duration;

/// Default sidecar port; the `EP_PORT` env var overrides it (the same var the
/// SidecarManager uses to start the sidecar — see sidecars.rs).
pub const EP_DEFAULT_PORT: u16 = 7438;

/// Request timeout: the sidecar answers fast once up, but a hung process must
/// not freeze the UI forever.
const EP_TIMEOUT: Duration = Duration::from_secs(30);

/// Contract default for `psychology_search` (RPC contract §3.1: default 5).
const EP_DEFAULT_SEARCH_K: u32 = 5;

/// Contract default for `psychology_get_exercise` (RPC contract §3.3: default 1).
const EP_DEFAULT_EXERCISE_K: u32 = 1;

/// The sidecar `/patterns` accepts only window 14 or 30 (server.go
/// `handlePatterns`); absent window_days falls back to the sidecar default.
const EP_DEFAULT_PATTERNS_WINDOW: i32 = 14;

// ============================================
// RPC surface types (contract parity with tauri-api.ts)
// ============================================

/// `psychology_search` response: id/text of the most relevant result + total.
#[derive(Debug, Clone, Serialize)]
pub struct PsychologySearchResponse {
    pub result: String,
    pub count: u32,
}

/// `psychology_upsert` response.
#[derive(Debug, Clone, Serialize)]
pub struct PsychologyUpsertResponse {
    pub tok: bool,
    pub id: String,
}

/// `psychology_get_exercise` response. `result` carries a JSON-encoded array
/// of `{id, text}` records so the frontend can list and select exercises;
/// `count` is the number of exercises found.
#[derive(Debug, Clone, Serialize)]
pub struct PsychologyGetExerciseResponse {
    pub result: String,
    pub count: u32,
}

/// `psychology_complete` response.
#[derive(Debug, Clone, Serialize)]
pub struct PsychologyCompleteResponse {
    pub tok: bool,
    pub id: String,
}

/// `psychology_patterns` response: human-readable pattern summary.
#[derive(Debug, Clone, Serialize)]
pub struct PsychologyPatternsResponse {
    pub result: String,
}

/// `psychology_checkin` input (RPC contract §3.6).
#[derive(Debug, Deserialize)]
pub struct PsychologyCheckinInput {
    pub perfil_id: String,
    pub estado_emocional: String,
    pub nivel_estres: i16,
    pub nivel_energia: i16,
    #[serde(default)]
    pub categorias_emocionales: Option<Vec<String>>,
    #[serde(default)]
    pub comentario: Option<String>,
}

/// `psychology_checkin` response.
#[derive(Debug, Clone, Serialize)]
pub struct PsychologyCheckinResponse {
    pub ok: bool,
    pub id: String,
}

// ============================================
// Wire types (sidecar JSON, server.go)
// ============================================

/// `/search` returns fused hits; only the id is needed for the RPC surface.
#[derive(Debug, Deserialize)]
struct WireSearchResponse {
    #[serde(default)]
    results: Vec<WireHit>,
    #[serde(default)]
    count: u32,
}

#[derive(Debug, Deserialize)]
struct WireHit {
    #[serde(default)]
    id: String,
}

/// `/get_exercise` returns knowledge records (Record in search.go).
#[derive(Debug, Deserialize)]
struct WireExerciseResponse {
    #[serde(default)]
    results: Vec<WireRecord>,
    #[serde(default)]
    count: u32,
}

#[derive(Debug, Deserialize)]
struct WireRecord {
    #[serde(default)]
    id: String,
    #[serde(default)]
    text: String,
}

/// `/upsert` answers `{ok, id}`.
#[derive(Debug, Deserialize)]
struct WireUpsertResponse {
    #[serde(default)]
    ok: bool,
    #[serde(default)]
    id: String,
}

/// `/complete_exercise` answers `{tok, id}`.
#[derive(Debug, Deserialize)]
struct WireCompleteResponse {
    #[serde(default)]
    tok: bool,
    #[serde(default)]
    id: String,
}

/// `/patterns` answers the `PatronBurnout` object directly (models.go).
#[derive(Debug, Deserialize)]
struct WirePatterns {
    #[serde(default)]
    risk_level: String,
    #[serde(default)]
    indicators: BTreeMap<String, bool>,
    #[serde(default)]
    recommended_actions: Vec<String>,
    #[serde(default)]
    window_days: i32,
}

/// `/checkin` answers `{ok, id}`.
#[derive(Debug, Deserialize)]
struct WireCheckinResponse {
    #[serde(default)]
    ok: bool,
    #[serde(default)]
    id: String,
}

/// `RegistroEmocional` wire shape (models.go). Field names are fixed by the
/// sidecar decoder, which rejects unknown fields.
#[derive(Debug, Serialize)]
struct WireCheckin<'a> {
    id: &'a str,
    user_id: &'a str,
    emotional_state: &'a str,
    energy_level: i16,
    stress_level: i16,
    tags: &'a [String],
    #[serde(skip_serializing_if = "Option::is_none")]
    notes: Option<&'a str>,
}

// ============================================
// Base URL (EP_PORT override pattern, as sidecars.rs)
// ============================================

/// Sidecar base URL honouring the `EP_PORT` env override.
pub fn ep_base_url() -> String {
    ep_base_url_with_port(std::env::var("EP_PORT").ok())
}

/// Pure base-URL builder: an unparseable port falls back to the default so a
/// bad override degrades to the documented port instead of failing every call.
pub fn ep_base_url_with_port(port: Option<String>) -> String {
    let port = port
        .and_then(|p| p.parse::<u16>().ok())
        .unwrap_or(EP_DEFAULT_PORT);
    format!("http://127.0.0.1:{port}")
}

// ============================================
// HTTP core
// ============================================

/// POST a JSON body to the sidecar and decode the response into `T`.
///
/// Connection failures (sidecar down) surface as [`AppError::Http`]; non-2xx
/// responses surface as [`AppError::NotFound`] carrying the sidecar's `error`
/// field when present (e.g. "ejercicio no encontrado: id=...").
async fn ep_post<T: DeserializeOwned>(base_url: &str, path: &str, body: &Value) -> Result<T> {
    let url = format!("{base_url}{path}");
    let client = reqwest::Client::builder()
        .timeout(EP_TIMEOUT)
        .build()
        .map_err(AppError::Http)?;

    let response = client.post(&url).json(body).send().await?;
    let status = response.status();
    let text = response.text().await?;

    if !status.is_success() {
        let message = serde_json::from_str::<Value>(&text)
            .ok()
            .and_then(|v| {
                v.get("error")
                    .and_then(Value::as_str)
                    .map(std::string::ToString::to_string)
            })
            .unwrap_or_else(|| format!("HTTP {}: {}", status.as_u16(), text));
        return Err(AppError::NotFound(message));
    }

    Ok(serde_json::from_str(&text)?)
}

// ============================================
// Pure adapters (unit-tested without a sidecar)
// ============================================

/// Wire `/search` → RPC surface: the most relevant result is the first hit's
/// id (the contract: "Descripción o ID del resultado más relevante").
fn search_rpc(wire: &WireSearchResponse) -> PsychologySearchResponse {
    PsychologySearchResponse {
        result: wire.results.first().map(|h| h.id.clone()).unwrap_or_default(),
        count: wire.count,
    }
}

/// Wire `/get_exercise` → RPC surface: `{result}` carries the JSON-encoded
/// `[{id, text}]` list so ExerciseLibrary can browse and select exercises.
fn get_exercise_rpc(wire: &WireExerciseResponse) -> PsychologyGetExerciseResponse {
    let items: Vec<Value> = wire
        .results
        .iter()
        .map(|r| json!({ "id": r.id, "text": r.text }))
        .collect();
    PsychologyGetExerciseResponse {
        result: Value::Array(items).to_string(),
        count: wire.count,
    }
}

/// Wire `/patterns` `PatronBurnout` → human-readable summary string.
/// `BTreeMap` iteration keeps the indicator order deterministic.
fn patterns_summary(patterns: &WirePatterns) -> String {
    let mut parts = vec![format!("riesgo: {}", patterns.risk_level)];

    let active: Vec<&str> = patterns
        .indicators
        .iter()
        .filter_map(|(k, v)| if *v { Some(k.as_str()) } else { None })
        .collect();
    if !active.is_empty() {
        parts.push(format!("indicadores: {}", active.join(", ")));
    }
    if !patterns.recommended_actions.is_empty() {
        parts.push(format!(
            "recomendaciones: {}",
            patterns.recommended_actions.join("; ")
        ));
    }
    parts.push(format!("ventana: {} días", patterns.window_days));

    parts.join(" | ")
}

/// RPC checkin input → `RegistroEmocional` wire body (Spanish → Go field
/// names). `id` is generated by the app; the sidecar requires it (Validate).
fn checkin_wire<'a>(
    input: &'a PsychologyCheckinInput,
    id: &'a str,
) -> WireCheckin<'a> {
    WireCheckin {
        id,
        user_id: &input.perfil_id,
        emotional_state: &input.estado_emocional,
        energy_level: input.nivel_energia,
        stress_level: input.nivel_estres,
        tags: input.categorias_emocional_list(),
        notes: input.comentario.as_deref(),
    }
}

impl PsychologyCheckinInput {
    fn categorias_emocional_list(&self) -> &[String] {
        self.categorias_emocionales.as_deref().unwrap_or(&[])
    }
}

// ============================================
// Tauri commands
// ============================================

/// Search the clinical knowledge base (vector + BM25).
#[tauri::command]
pub async fn psychology_search(query: String, k: Option<u32>) -> Result<PsychologySearchResponse> {
    let body = json!({ "query": query, "k": k.unwrap_or(EP_DEFAULT_SEARCH_K) });
    let wire: WireSearchResponse = ep_post(&ep_base_url(), "/search", &body).await?;
    Ok(search_rpc(&wire))
}

/// Insert or update a psychological record in the sidecar store.
#[tauri::command]
pub async fn psychology_upsert(
    id: String,
    text: String,
    kind: String,
) -> Result<PsychologyUpsertResponse> {
    let body = json!({ "id": id, "text": text, "kind": kind });
    let wire: WireUpsertResponse = ep_post(&ep_base_url(), "/upsert", &body).await?;
    Ok(PsychologyUpsertResponse {
        tok: wire.ok,
        id: wire.id,
    })
}

/// Fetch exercises by type (`query` maps to the wire `tipo` field).
#[tauri::command]
pub async fn psychology_get_exercise(
    query: String,
    k: Option<u32>,
) -> Result<PsychologyGetExerciseResponse> {
    let body = json!({
        "tipo": query,
        "contexto": "",
        "k": k.unwrap_or(EP_DEFAULT_EXERCISE_K),
    });
    let wire: WireExerciseResponse = ep_post(&ep_base_url(), "/get_exercise", &body).await?;
    Ok(get_exercise_rpc(&wire))
}

/// Mark an exercise as completed with the user's response.
#[tauri::command]
pub async fn psychology_complete(
    id: String,
    response: Option<String>,
) -> Result<PsychologyCompleteResponse> {
    let body = json!({
        "ejercicio_id": id,
        "respuesta": response.unwrap_or_default(),
    });
    let wire: WireCompleteResponse = ep_post(&ep_base_url(), "/complete_exercise", &body).await?;
    Ok(PsychologyCompleteResponse {
        tok: wire.tok,
        id: wire.id,
    })
}

/// Detect burnout patterns over the trailing window (14 or 30 days).
#[tauri::command]
pub async fn psychology_patterns(window_days: Option<i32>) -> Result<PsychologyPatternsResponse> {
    let body = json!({ "window_days": window_days.unwrap_or(EP_DEFAULT_PATTERNS_WINDOW) });
    let patterns: WirePatterns = ep_post(&ep_base_url(), "/patterns", &body).await?;
    Ok(PsychologyPatternsResponse {
        result: patterns_summary(&patterns),
    })
}

/// Record an emotional check-in in the sidecar (pattern analysis source).
#[tauri::command]
pub async fn psychology_checkin(
    input: PsychologyCheckinInput,
) -> Result<PsychologyCheckinResponse> {
    let id = uuid::Uuid::new_v4().to_string();
    let body = serde_json::to_value(checkin_wire(&input, &id))?;
    let wire: WireCheckinResponse = ep_post(&ep_base_url(), "/checkin", &body).await?;
    Ok(PsychologyCheckinResponse {
        ok: wire.ok,
        id: wire.id,
    })
}

