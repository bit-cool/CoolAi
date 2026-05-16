use crate::config::RedisConfig;
use deadpool_redis::{Config, Pool, Runtime};

pub fn create_redis_pool(config: &RedisConfig) -> anyhow::Result<Pool> {
    let redis_config = Config::from_url(&config.url);
    let pool = redis_config.create_pool(Some(Runtime::Tokio1), config.max_connections as usize)?;
    
    Ok(pool)
}
