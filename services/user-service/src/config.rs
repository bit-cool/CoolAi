//! 应用配置模块
//! 管理应用配置的加载和访问

use serde::Deserialize;
use std::env;
use once_cell::sync::OnceCell;

static CONFIG: OnceCell<AppConfig> = OnceCell::new();

#[derive(Debug, Clone, Deserialize)]
pub struct AppConfig {
    pub env: Environment,
    pub server: ServerConfig,
    pub database: DatabaseConfig,
    pub redis: RedisConfig,
    pub auth: AuthConfig,
    pub log: LogConfig,
}

#[derive(Debug, Clone, Deserialize, PartialEq)]
pub enum Environment {
    #[serde(rename = "development")]
    Development,
    #[serde(rename = "staging")]
    Staging,
    #[serde(rename = "production")]
    Production,
}

#[derive(Debug, Clone, Deserialize)]
pub struct ServerConfig {
    pub host: String,
    pub port: u16,
}

#[derive(Debug, Clone, Deserialize)]
pub struct DatabaseConfig {
    pub url: String,
    pub max_connections: u32,
    pub min_connections: u32,
    pub connect_timeout: u64,
    pub idle_timeout: u64,
}

#[derive(Debug, Clone, Deserialize)]
pub struct RedisConfig {
    pub url: String,
    pub max_connections: u32,
}

#[derive(Debug, Clone, Deserialize)]
pub struct AuthConfig {
    pub jwt_secret: String,
    pub jwt_access_token_expire: u64,  // 秒
    pub jwt_refresh_token_expire: u64, // 秒
    pub jwt_issuer: String,
    pub jwt_audience: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct LogConfig {
    pub level: String,
    pub file_path: Option<String>,
}

impl AppConfig {
    pub fn load() -> anyhow::Result<Self> {
        // 从环境变量加载配置
        dotenvy::dotenv().ok();

        let config = envy::prefixed("COOLAI_").from_env::<Self>()?;
        CONFIG.set(config.clone()).ok();
        
        Ok(config)
    }

    pub fn get() -> &'static Self {
        CONFIG.get().expect("Config not initialized")
    }
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            env: Environment::Development,
            server: ServerConfig {
                host: "0.0.0.0".to_string(),
                port: 8000,
            },
            database: DatabaseConfig {
                url: "postgres://coolai:coolai@localhost:5432/coolai_db".to_string(),
                max_connections: 20,
                min_connections: 5,
                connect_timeout: 10,
                idle_timeout: 600,
            },
            redis: RedisConfig {
                url: "redis://localhost:6379".to_string(),
                max_connections: 20,
            },
            auth: AuthConfig {
                jwt_secret: "default_jwt_secret_change_in_production".to_string(),
                jwt_access_token_expire: 3600,   // 1 小时
                jwt_refresh_token_expire: 2592000, // 30 天
                jwt_issuer: "coolai".to_string(),
                jwt_audience: "coolai-app".to_string(),
            },
            log: LogConfig {
                level: "info".to_string(),
                file_path: None,
            },
        }
    }
}

impl Default for Environment {
    fn default() -> Self {
        Self::Development
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_config() {
        let config = AppConfig::default();
        assert_eq!(config.env, Environment::Development);
        assert_eq!(config.server.port, 8000);
    }
}
