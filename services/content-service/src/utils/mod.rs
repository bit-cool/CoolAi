use crate::config::DatabaseConfig;
use sqlx::postgres::PgPoolOptions;

pub async fn create_db_pool(config: &DatabaseConfig) -> anyhow::Result<sqlx::PgPool> {
    let pool = PgPoolOptions::new()
        .max_connections(config.max_connections)
        .min_connections(config.min_connections)
        .acquire_timeout(std::time::Duration::from_secs(config.connect_timeout))
        .idle_timeout(std::time::Duration::from_secs(config.idle_timeout))
        .connect(&config.url)
        .await?;
    
    Ok(pool)
}
