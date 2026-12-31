//! Database connection and migrations

use crate::error::{AppError, DatabaseError, Result};
use sqlx::{postgres::PgPoolOptions, PgPool, Row};
use std::time::Duration;
use tracing::{info, warn};

/// Database wrapper
pub struct Database {
    pool: PgPool,
}

impl Database {
    /// Create from existing pool
    pub fn from_pool(pool: PgPool) -> Self {
        Self { pool }
    }

    /// Connect to PostgreSQL
    pub async fn connect(database_url: &str) -> Result<Self> {
        info!("Connecting to database: {}", database_url);

        let pool = PgPoolOptions::new()
            .max_connections(10)
            .acquire_timeout(Duration::from_secs(10))
            .connect(database_url)
            .await
            .map_err(|e| DatabaseError::ConnectionFailed(e.to_string()))?;

        info!("Database connection established");
        Ok(Self { pool })
    }

    /// Get the connection pool
    pub fn pool(&self) -> &PgPool {
        &self.pool
    }

    /// Run migrations
    pub async fn migrate(&self) -> Result<()> {
        info!("Running database migrations...");

        sqlx::migrate!("./migrations")
            .run(&self.pool)
            .await
            .map_err(|e| DatabaseError::MigrationFailed(e.to_string()))?;

        info!("Migrations completed");
        Ok(())
    }

    /// Check migration status
    pub async fn migration_status(&self) -> Result<MigrationStatus> {
        let rows = sqlx::query(
            r#"
            SELECT version, description, installed_on, success
            FROM _sqlx_migrations
            ORDER BY version
            "#,
        )
        .fetch_all(&self.pool)
        .await
        .map_err(|e| DatabaseError::QueryFailed(e.to_string()))?;

        let migrations: Vec<MigrationRecord> = rows
            .into_iter()
            .map(|row| MigrationRecord {
                version: row.get("version"),
                description: row.get("description"),
                installed_on: row.get("installed_on"),
                success: row.get("success"),
            })
            .collect();

        let pending = self.get_pending_migrations().await?;
        let applied_count = migrations.iter().filter(|m| m.success).count();
        let failed_count = migrations.iter().filter(|m| !m.success).count();

        Ok(MigrationStatus {
            total_applied: applied_count as i64,
            total_failed: failed_count as i64,
            pending_count: pending.len() as i64,
            migrations,
            pending,
        })
    }

    /// Get pending migrations
    async fn get_pending_migrations(&self) -> Result<Vec<String>> {
        // In a real implementation, this would check the migrations directory
        // against what's in the database
        Ok(vec![])
    }

    /// Backup database to file
    pub async fn backup(&self, path: &str) -> Result<()> {
        info!("Backing up database to: {}", path);

        // Use pg_dump via command
        let output = tokio::process::Command::new("pg_dump")
            .arg("--no-owner")
            .arg("--no-privileges")
            .arg("--format=custom")
            .arg("--file")
            .arg(path)
            .arg("postgresql://postgres:postgres@127.0.0.1:5432/gentle_health_care")
            .output()
            .await
            .map_err(|e| DatabaseError::QueryFailed(format!("pg_dump failed: {}", e)))?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(DatabaseError::QueryFailed(format!("pg_dump failed: {}", stderr)).into());
        }

        info!("Backup completed: {}", path);
        Ok(())
    }

    /// Restore database from file
    pub async fn restore(&self, path: &str) -> Result<()> {
        info!("Restoring database from: {}", path);

        // Terminate existing connections
        sqlx::query(
            r#"
            SELECT pg_terminate_backend(pid)
            FROM pg_stat_activity
            WHERE datname = 'gentle_health_care' AND pid <> pg_backend_pid()
            "#,
        )
        .execute(&self.pool)
        .await
        .map_err(|e| DatabaseError::QueryFailed(e.to_string()))?;

        // Drop and recreate database
        sqlx::query("DROP DATABASE IF EXISTS gentle_health_care")
            .execute(&self.pool)
            .await
            .map_err(|e| DatabaseError::QueryFailed(e.to_string()))?;

        sqlx::query("CREATE DATABASE gentle_health_care")
            .execute(&self.pool)
            .await
            .map_err(|e| DatabaseError::QueryFailed(e.to_string()))?;

        // Restore using pg_restore
        let output = tokio::process::Command::new("pg_restore")
            .arg("--dbname=postgresql://postgres:postgres@127.0.0.1:5432/gentle_health_care")
            .arg("--no-owner")
            .arg("--no-privileges")
            .arg(path)
            .output()
            .await
            .map_err(|e| DatabaseError::QueryFailed(format!("pg_restore failed: {}", e)))?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(DatabaseError::QueryFailed(format!("pg_restore failed: {}", stderr)).into());
        }

        // Re-run migrations
        self.migrate().await?;

        info!("Restore completed");
        Ok(())
    }

    /// Health check
    pub async fn health_check(&self) -> Result<bool> {
        let result = sqlx::query("SELECT 1")
            .fetch_one(&self.pool)
            .await;
        Ok(result.is_ok())
    }

    /// Close the pool
    pub async fn close(&self) {
        self.pool.close().await;
    }
}

/// Migration record
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MigrationRecord {
    pub version: i64,
    pub description: String,
    pub installed_on: chrono::DateTime<chrono::Utc>,
    pub success: bool,
}

/// Migration status
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MigrationStatus {
    pub total_applied: i64,
    pub total_failed: i64,
    pub pending_count: i64,
    pub migrations: Vec<MigrationRecord>,
    pub pending: Vec<String>,
}