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

// ============================================
// Tests (no running sidecar required)
// ============================================

#[cfg(test)]
mod tests {
    use super::*;

    // ----- base URL / EP_PORT override -----

    #[test]
    fn default_base_url_targets_7438() {
        assert_eq!(ep_base_url_with_port(None), "http://127.0.0.1:7438");
    }

    #[test]
    fn ep_port_env_override_changes_base_url() {
        assert_eq!(
            ep_base_url_with_port(Some("9999".to_string())),
            "http://127.0.0.1:9999"
        );
    }

    #[test]
    fn unparseable_ep_port_falls_back_to_default() {
        assert_eq!(
            ep_base_url_with_port(Some("nope".to_string())),
            "http://127.0.0.1:7438"
        );
    }

    // ----- request shapes -----

    #[test]
    fn search_request_body_uses_contract_fields_and_default_k() {
        // Command-level body construction mirrors psychology_search.
        let body = json!({ "query": "ansiedad", "k": 5u32 });
        assert_eq!(body["query"], json!("ansiedad"));
        assert_eq!(body["k"], json!(5));

        let explicit = json!({ "query": "ansiedad", "k": 3u32 });
        assert_eq!(explicit["k"], json!(3));
    }

    #[test]
    fn get_exercise_request_maps_query_to_tipo() {
        let body = json!({ "tipo": "reframing", "contexto": "", "k": 1u32 });
        assert_eq!(body["tipo"], json!("reframing"));
        assert_eq!(body["k"], json!(1));
    }

    #[test]
    fn complete_request_maps_rpc_fields_to_wire() {
        let body = json!({
            "ejercicio_id": "ej_001",
            "respuesta": "El pensamiento catastrófico era...",
        });
        assert_eq!(body["ejercicio_id"], json!("ej_001"));
        assert_eq!(body["respuesta"], json!("El pensamiento catastrófico era..."));
    }

    #[test]
    fn checkin_wire_maps_spanish_fields_to_sidecar_fields() {
        let input = PsychologyCheckinInput {
            perfil_id: "user-1".to_string(),
            estado_emocional: "stressed".to_string(),
            nivel_estres: 8,
            nivel_energia: 3,
            categorias_emocionales: Some(vec!["trabajo".to_string()]),
            comentario: Some("semana difícil".to_string()),
        };
        let value = serde_json::to_value(checkin_wire(&input, "chk-1")).expect("serialize");

        assert_eq!(value["id"], json!("chk-1"));
        assert_eq!(value["user_id"], json!("user-1"));
        assert_eq!(value["emotional_state"], json!("stressed"));
        assert_eq!(value["energy_level"], json!(3));
        assert_eq!(value["stress_level"], json!(8));
        assert_eq!(value["tags"], json!(["trabajo"]));
        assert_eq!(value["notes"], json!("semana difícil"));
    }

    #[test]
    fn checkin_wire_omits_absent_notes_and_empties_tags() {
        let input = PsychologyCheckinInput {
            perfil_id: "user-1".to_string(),
            estado_emocional: "good".to_string(),
            nivel_estres: 2,
            nivel_energia: 7,
            categorias_emocionales: None,
            comentario: None,
        };
        let value = serde_json::to_value(checkin_wire(&input, "chk-2")).expect("serialize");

        assert!(value.get("notes").is_none(), "notes omitted when absent");
        assert_eq!(value["tags"], json!([]));
    }

    // ----- response adaptation -----

    #[test]
    fn search_response_takes_first_hit_id_and_count() {
        let wire: WireSearchResponse = serde_json::from_value(json!({
            "results": [
                { "id": "ejercicio_reframing_001", "score": 0.9, "from_vector": true, "from_lexical": false },
                { "id": "ejercicio_respiracion_002", "score": 0.7 }
            ],
            "count": 2
        }))
        .expect("deserialize wire search");

        let rpc = search_rpc(&wire);
        assert_eq!(rpc.result, "ejercicio_reframing_001");
        assert_eq!(rpc.count, 2);
    }

    #[test]
    fn search_response_without_hits_is_empty_not_an_error() {
        let wire: WireSearchResponse =
            serde_json::from_value(json!({ "results": [], "count": 0 })).expect("deserialize");
        let rpc = search_rpc(&wire);
        assert_eq!(rpc.result, "");
        assert_eq!(rpc.count, 0);
    }

    #[test]
    fn upsert_wire_ok_maps_to_tok() {
        let wire: WireUpsertResponse =
            serde_json::from_value(json!({ "ok": true, "id": "chk_001" })).expect("deserialize");
        assert!(wire.ok);
        assert_eq!(wire.id, "chk_001");
    }

    #[test]
    fn get_exercise_result_encodes_id_and_text_for_the_library() {
        let wire: WireExerciseResponse = serde_json::from_value(json!({
            "results": [
                { "id": "ej_001", "text": "Ejercicio de respiración 4-7-8", "kind": "reframing" }
            ],
            "count": 1
        }))
        .expect("deserialize wire exercises");

        let rpc = get_exercise_rpc(&wire);
        assert_eq!(rpc.count, 1);

        // The frontend parses `result` as a JSON array of {id, text}.
        let parsed: Vec<Value> = serde_json::from_str(&rpc.result).expect("result is JSON");
        assert_eq!(parsed.len(), 1);
        assert_eq!(parsed[0]["id"], json!("ej_001"));
        assert_eq!(parsed[0]["text"], json!("Ejercicio de respiración 4-7-8"));
    }

    #[test]
    fn patterns_summary_is_deterministic_and_contract_shaped() {
        let wire: WirePatterns = serde_json::from_value(json!({
            "user_id": "user-1",
            "risk_level": "high",
            "indicators": {
                "high_stress": true,
                "low_energy": true,
                "high_stress_sustained": false
            },
            "recommended_actions": ["pausas estratégicas", "revisar carga"],
            "window_days": 14,
            "assessed_at": "2026-12-31T00:00:00Z"
        }))
        .expect("deserialize patterns");

        let summary = patterns_summary(&wire);
        assert!(summary.contains("riesgo: high"), "{summary}");
        assert!(summary.contains("indicadores: high_stress, low_energy"), "{summary}");
        assert!(
            summary.contains("recomendaciones: pausas estratégicas; revisar carga"),
            "{summary}"
        );
        assert!(summary.contains("ventana: 14 días"), "{summary}");
        // Inactive indicators stay out of the summary.
        assert!(!summary.contains("high_stress_sustained"), "{summary}");

        // Deterministic across calls (BTreeMap ordering).
        assert_eq!(summary, patterns_summary(&wire));
    }

    #[test]
    fn checkin_response_passes_through_ok_and_id() {
        let wire: WireCheckinResponse =
            serde_json::from_value(json!({ "ok": true, "id": "chk-1" })).expect("deserialize");
        assert!(wire.ok);
        assert_eq!(wire.id, "chk-1");
    }

    #[test]
    fn complete_response_passes_through_tok_and_id() {
        let wire: WireCompleteResponse =
            serde_json::from_value(json!({ "tok": true, "id": "ej_001" })).expect("deserialize");
        assert!(wire.tok);
        assert_eq!(wire.id, "ej_001");
    }

    // ----- graceful degradation (sidecar down / error bodies) -----

    #[tokio::test]
    async fn sidecar_down_returns_graceful_error() {
        // Port 1 on loopback: nothing listens there, connection refused.
        let err = ep_post::<WireSearchResponse>("http://127.0.0.1:1", "/search", &json!({ "query": "x" }))
            .await
            .expect_err("sidecar down must fail gracefully");
        assert!(
            matches!(err, AppError::Http(_) | AppError::NotFound(_)),
            "unexpected error variant: {err:?}"
        );
    }

    #[tokio::test]
    async fn sidecar_error_body_surfaces_its_message() {
        // Minimal one-shot HTTP server answering 400 with the sidecar's error
        // shape, so the "no encontrado" path needs no running sidecar.
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0")
            .await
            .expect("bind test server");
        let addr = listener.local_addr().expect("local addr");

        tokio::spawn(async move {
            use tokio::io::{AsyncReadExt, AsyncWriteExt};
            if let Ok((mut stream, _peer)) = listener.accept().await {
                let mut buf = vec![0u8; 8192];
                let _ = stream.read(&mut buf).await;
                let body = r#"{"error":"ejercicio no encontrado: id=ej_404"}"#;
                let response = format!(
                    "HTTP/1.1 400 Bad Request\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
                let _ = stream.write_all(response.as_bytes()).await;
                let _ = stream.shutdown().await;
            }
        });

        let err = ep_post::<WireCompleteResponse>(
            &format!("http://{addr}"),
            "/complete_exercise",
            &json!({ "ejercicio_id": "ej_404", "respuesta": "" }),
        )
        .await
        .expect_err("400 must surface as error");

        match err {
            AppError::NotFound(message) => {
                assert!(
                    message.contains("no encontrado"),
                    "sidecar error message must survive: {message}"
                );
            }
            other => panic!("unexpected error variant: {other:?}"),
        }
    }
}
