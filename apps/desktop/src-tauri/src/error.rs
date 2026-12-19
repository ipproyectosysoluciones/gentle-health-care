//! Error types for Gentle Health Care

use thiserror::Error;

#[derive(Error, Debug)]
pub enum AppError {
    #[error("Sidecar error: {0}")]
    Sidecar(#[from] SidecarError),

    #[error("Database error: {0}")]
    Database(#[from] DatabaseError),

    #[error("Migration error: {0}")]
    Migration(#[from] sqlx::migrate::MigrateError),

    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),

    #[error("Serialization error: {0}")]
    Serde(#[from] serde_json::Error),

    #[error("Tauri error: {0}")]
    Tauri(#[from] tauri::Error),

    #[error("Configuration error: {0}")]
    Config(#[from] config::ConfigError),

    #[error("HTTP error: {0}")]
    Http(#[from] reqwest::Error),

    #[error("UUID error: {0}")]
    Uuid(#[from] uuid::Error),

    #[error("Anyhow error: {0}")]
    Anyhow(#[from] anyhow::Error),

    #[error("Not found: {0}")]
    NotFound(String),

    #[error("Invalid input: {0}")]
    InvalidInput(String),

    #[error("Sidecar not running: {0}")]
    SidecarNotRunning(String),

    #[error("Database not initialized")]
    DatabaseNotInitialized,
}

impl serde::Serialize for AppError {
    fn serialize<S>(&self, serializer: S) -> std::result::Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        serializer.serialize_str(&self.to_string())
    }
}

pub type Result<T> = std::result::Result<T, AppError>;

#[derive(Error, Debug)]
pub enum SidecarError {
    #[error("Sidecar binary not found: {0}")]
    BinaryNotFound(String),

    #[error("Sidecar failed to start: {0}")]
    StartFailed(String),

    #[error("Sidecar already running: {0}")]
    AlreadyRunning(String),

    #[error("Sidecar not running: {0}")]
    NotRunning(String),

    #[error("Sidecar process error: {0}")]
    ProcessError(String),

    #[error("Timeout waiting for sidecar: {0}")]
    Timeout(String),

    #[error("Configuration error: {0}")]
    ConfigError(String),
}

#[derive(Error, Debug)]
pub enum DatabaseError {
    #[error("Connection failed: {0}")]
    ConnectionFailed(String),

    #[error("Migration failed: {0}")]
    MigrationFailed(String),

    #[error("Query failed: {0}")]
    QueryFailed(String),

    #[error("Pool error: {0}")]
    PoolError(String),

    #[error("Not connected")]
    NotConnected,

    #[error("SQLx error: {0}")]
    Sqlx(#[from] sqlx::Error),
}