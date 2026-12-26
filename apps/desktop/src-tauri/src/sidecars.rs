//! Sidecar management for PostgreSQL, Ollama, and Engram

use crate::error::{AppError, SidecarError, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Duration;
use tauri::Manager;
use tokio::process::{Child, Command as TokioCommand};
use tokio::sync::Mutex;
use tokio::time::{sleep, timeout};

/// Configuration for a sidecar
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SidecarConfig {
    pub name: String,
    pub binary_name: String,
    pub args: Vec<String>,
    pub env_vars: HashMap<String, String>,
    pub working_dir: Option<PathBuf>,
    pub health_check_url: Option<String>,
    pub startup_timeout_secs: u64,
    pub required: bool,
}

impl Default for SidecarConfig {
    fn default() -> Self {
        Self {
            name: String::new(),
            binary_name: String::new(),
            args: Vec::new(),
            env_vars: HashMap::new(),
            working_dir: None,
            health_check_url: None,
            startup_timeout_secs: 30,
            required: true,
        }
    }
}

/// Running sidecar process
#[derive(Debug)]
struct RunningSidecar {
    config: SidecarConfig,
    process: Option<Child>,
    started_at: Option<std::time::Instant>,
}

/// Sidecar status
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SidecarStatus {
    pub name: String,
    pub running: bool,
    pub pid: Option<u32>,
    pub uptime_secs: Option<u64>,
    pub health_check: Option<HealthCheckResult>,
    pub error: Option<String>,
}

/// Health check result
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HealthCheckResult {
    pub healthy: bool,
    pub latency_ms: Option<u64>,
    pub details: Option<String>,
}

/// Sidecar manager
pub struct SidecarManager {
    sidecars: HashMap<String, Arc<Mutex<RunningSidecar>>>,
    configs: HashMap<String, SidecarConfig>,
    app_data_dir: Option<PathBuf>,
}

impl SidecarManager {
    /// Create a new sidecar manager
    pub fn new() -> Self {
        Self {
            sidecars: HashMap::new(),
            configs: HashMap::new(),
            app_data_dir: None,
        }
    }

    /// Initialize sidecar configurations
    pub async fn initialize(&mut self, handle: &tauri::AppHandle) -> Result<()> {
        let app_data_dir = handle
            .path()
            .app_data_dir()
            .map_err(|e| SidecarError::ConfigError(e.to_string()))?;

        std::fs::create_dir_all(&app_data_dir)
            .map_err(|e| SidecarError::ConfigError(e.to_string()))?;

        self.app_data_dir = Some(app_data_dir.clone());

        // PostgreSQL sidecar
        let pg_data_dir = app_data_dir.join("postgresql");
        std::fs::create_dir_all(&pg_data_dir)
            .map_err(|e| SidecarError::ConfigError(e.to_string()))?;

        self.register(SidecarConfig {
            name: "postgresql".to_string(),
            binary_name: if cfg!(windows) { "postgres.exe" } else { "postgres" }.to_string(),
            args: vec![
                "-D".to_string(),
                pg_data_dir.to_string_lossy().to_string(),
                "-c".to_string(),
                "listen_addresses=127.0.0.1".to_string(),
                "-c".to_string(),
                "port=5432".to_string(),
                "-c".to_string(),
                "max_connections=20".to_string(),
                "-c".to_string(),
                "shared_buffers=64MB".to_string(),
            ],
            env_vars: {
                let mut env = HashMap::new();
                env.insert("PGDATA".to_string(), pg_data_dir.to_string_lossy().to_string());
                env
            },
            working_dir: Some(app_data_dir.clone()),
            health_check_url: Some("postgresql://localhost:5432".to_string()),
            startup_timeout_secs: 30,
            required: true,
        });

        // Ollama sidecar
        let ollama_data_dir = app_data_dir.join("ollama");
        std::fs::create_dir_all(&ollama_data_dir)
            .map_err(|e| SidecarError::ConfigError(e.to_string()))?;

        self.register(SidecarConfig {
            name: "ollama".to_string(),
            binary_name: if cfg!(windows) { "ollama.exe" } else { "ollama" }.to_string(),
            args: vec!["serve".to_string()],
            env_vars: {
                let mut env = HashMap::new();
                env.insert("OLLAMA_HOST".to_string(), "127.0.0.1:11434".to_string());
                env.insert("OLLAMA_MODELS".to_string(), ollama_data_dir.to_string_lossy().to_string());
                env
            },
            working_dir: Some(app_data_dir.clone()),
            health_check_url: Some("http://127.0.0.1:11434/api/version".to_string()),
            startup_timeout_secs: 60,
            required: true,
        });

        // Engram sidecar
        let engram_data_dir = app_data_dir.join("engram");
        std::fs::create_dir_all(&engram_data_dir)
            .map_err(|e| SidecarError::ConfigError(e.to_string()))?;

        self.register(SidecarConfig {
            name: "engram".to_string(),
            binary_name: if cfg!(windows) { "engram.exe" } else { "engram" }.to_string(),
            args: vec!["serve".to_string()],
            env_vars: {
                let mut env = HashMap::new();
                env.insert("ENGRAM_DATA_DIR".to_string(), engram_data_dir.to_string_lossy().to_string());
                env.insert("ENGRAM_BIND".to_string(), "127.0.0.1:7777".to_string());
                env
            },
            working_dir: Some(app_data_dir.clone()),
            health_check_url: Some("http://127.0.0.1:7777/health".to_string()),
            startup_timeout_secs: 30,
            required: false, // Optional for now
        });

        Ok(())
    }

    /// Register a sidecar configuration
    fn register(&mut self, config: SidecarConfig) {
        let name = config.name.clone();
        self.sidecars.insert(
            name.clone(),
            Arc::new(Mutex::new(RunningSidecar {
                config,
                process: None,
                started_at: None,
            })),
        );
    }

    /// Start all registered sidecars
    pub async fn start_all(&mut self) -> Result<()> {
        let names: Vec<String> = self.sidecars.keys().cloned().collect();
        for name in names {
            if let Err(e) = self.start(&name).await {
                let running = self.sidecars.get(&name).unwrap();
                let mut running = running.lock().await;
                if running.config.required {
                    return Err(e);
                } else {
                    tracing::warn!("Optional sidecar {} failed to start: {}", name, e);
                }
            }
        }
        Ok(())
    }

    /// Start a specific sidecar
    pub async fn start(&self, name: &str) -> Result<()> {
        let running = self.sidecars.get(name)
            .ok_or_else(|| SidecarError::NotRunning(name.to_string()))?;

        let mut running = running.lock().await;

        if running.process.is_some() {
            return Err(SidecarError::AlreadyRunning(name.to_string()).into());
        }

        let config = running.config.clone();
        let binary_path = self.find_binary(&config.binary_name)?;

        tracing::info!("Starting sidecar: {} ({})", name, binary_path.display());

        let mut cmd = TokioCommand::new(&binary_path);
        cmd.args(&config.args)
            .envs(&config.env_vars)
            .stdout(std::process::Stdio::piped())
            .stderr(std::process::Stdio::piped());

        if let Some(dir) = &config.working_dir {
            cmd.current_dir(dir);
        }

        let mut child = cmd.spawn()
            .map_err(|e| SidecarError::StartFailed(format!("{}: {}", name, e)))?;

        running.process = Some(child);
        running.started_at = Some(std::time::Instant::now());

        // Wait for health check
        if let Some(health_url) = &config.health_check_url {
            self.wait_for_health(health_url, config.startup_timeout_secs).await?;
        }

        tracing::info!("Sidecar {} started successfully", name);
        Ok(())
    }

    /// Stop all sidecars
    pub async fn stop_all(&self) -> Result<()> {
        let names: Vec<String> = self.sidecars.keys().cloned().collect();
        for name in names {
            let _ = self.stop(&name).await;
        }
        Ok(())
    }

    /// Stop a specific sidecar
    pub async fn stop(&self, name: &str) -> Result<()> {
        let running = self.sidecars.get(name)
            .ok_or_else(|| SidecarError::NotRunning(name.to_string()))?;

        let mut running = running.lock().await;

        if let Some(mut child) = running.process.take() {
            tracing::info!("Stopping sidecar: {}", name);
            let _ = child.kill().await;
            let _ = child.wait().await;
            running.started_at = None;
            tracing::info!("Sidecar {} stopped", name);
        }
        Ok(())
    }

    /// Restart a specific sidecar
    pub async fn restart(&self, name: &str) -> Result<()> {
        self.stop(name).await?;
        sleep(Duration::from_secs(2)).await;
        self.start(name).await
    }

    /// Get status of all sidecars
    pub async fn get_all_status(&self) -> Vec<SidecarStatus> {
        let mut statuses = Vec::new();
        for (name, running) in &self.sidecars {
            let running = running.lock().await;
            let running_process = running.process.as_ref();
            let pid = running_process.and_then(|p| p.id());
            let uptime = running.started_at.map(|t| t.elapsed().as_secs());

            let health_check = if let Some(health_url) = &running.config.health_check_url {
                Some(self.check_health(health_url).await)
            } else {
                None
            };

            statuses.push(SidecarStatus {
                name: name.clone(),
                running: running_process.is_some(),
                pid,
                uptime_secs: uptime,
                health_check,
                error: None,
            });
        }
        statuses
    }

    /// Get status of a specific sidecar
    pub async fn get_status(&self, name: &str) -> Result<SidecarStatus> {
        let running = self.sidecars.get(name)
            .ok_or_else(|| SidecarError::NotRunning(name.to_string()))?;

        let running = running.lock().await;
        let running_process = running.process.as_ref();
        let pid = running_process.and_then(|p| p.id());
        let uptime = running.started_at.map(|t| t.elapsed().as_secs());

        let health_check = if let Some(health_url) = &running.config.health_check_url {
            Some(self.check_health(health_url).await)
        } else {
            None
        };

        Ok(SidecarStatus {
            name: name.to_string(),
            running: running_process.is_some(),
            pid,
            uptime_secs: uptime,
            health_check,
            error: None,
        })
    }

    /// Get PostgreSQL connection URL
    pub fn get_postgres_url(&self) -> Option<String> {
        Some("postgresql://postgres:postgres@127.0.0.1:5432/gentle_health_care".to_string())
    }

    /// Find binary in PATH or app directory
    fn find_binary(&self, binary_name: &str) -> Result<PathBuf> {
        // Check PATH first
        if let Ok(path) = which::which(binary_name) {
            return Ok(path);
        }

        // Check app data dir
        if let Some(app_dir) = &self.app_data_dir {
            let local_bin = app_dir.join("bin").join(binary_name);
            if local_bin.exists() {
                return Ok(local_bin);
            }
        }

        Err(SidecarError::BinaryNotFound(binary_name.to_string()).into())
    }

    /// Wait for health check to pass
    async fn wait_for_health(&self, health_url: &str, timeout_secs: u64) -> Result<()> {
        let deadline = std::time::Instant::now() + Duration::from_secs(timeout_secs);

        loop {
            if std::time::Instant::now() >= deadline {
                return Err(SidecarError::Timeout(format!("Health check timeout for {}", health_url)).into());
            }

            match self.check_health(health_url).await {
                HealthCheckResult { healthy: true, .. } => return Ok(()),
                _ => sleep(Duration::from_millis(500)).await,
            }
        }
    }

    /// Perform health check
    async fn check_health(&self, health_url: &str) -> HealthCheckResult {
        let start = std::time::Instant::now();

        if health_url.starts_with("postgresql://") {
            // PostgreSQL health check via TCP connection
            match timeout(Duration::from_secs(2), tokio::net::TcpStream::connect("127.0.0.1:5432")).await {
                Ok(Ok(_)) => HealthCheckResult {
                    healthy: true,
                    latency_ms: Some(start.elapsed().as_millis() as u64),
                    details: Some("TCP connection successful".to_string()),
                },
                _ => HealthCheckResult {
                    healthy: false,
                    latency_ms: None,
                    details: Some("TCP connection failed".to_string()),
                },
            }
        } else if health_url.starts_with("http://") {
            // HTTP health check
            match timeout(Duration::from_secs(5), reqwest::get(health_url)).await {
                Ok(Ok(response)) if response.status().is_success() => {
                    let latency = start.elapsed().as_millis() as u64;
                    let text = response.text().await.unwrap_or_default();
                    HealthCheckResult {
                        healthy: true,
                        latency_ms: Some(latency),
                        details: Some(text),
                    }
                }
                _ => HealthCheckResult {
                    healthy: false,
                    latency_ms: None,
                    details: Some("HTTP request failed".to_string()),
                },
            }
        } else {
            HealthCheckResult {
                healthy: false,
                latency_ms: None,
                details: Some("Unknown health check type".to_string()),
            }
        }
    }
}

impl Default for SidecarManager {
    fn default() -> Self {
        Self::new()
    }
}