//! CoolAi Content Service
//! Manages posts, content, and content-related operations

mod config;
mod errors;
mod models;
mod handlers;
mod repositories;
mod services;
mod middleware;
mod utils;

use std::time::Duration;

use axum::{
    error_handling::HandleErrorLayer,
    http::StatusCode,
    routing::{get, post, put, delete},
    Router,
    Extension,
};
use tower::{
    buffer::BufferLayer,
    limit::ConcurrencyLimitLayer,
    ServiceBuilder,
};
use tower_http::{
    cors::{Any, CorsLayer},
    trace::TraceLayer,
    timeout::TimeoutLayer,
};
use tracing::{info, error};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use config::AppConfig;
use utils::db::create_db_pool;
use utils::cache::create_redis_pool;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let config = AppConfig::load()?;
    
    init_tracing(&config)?;
    
    info!("Starting CoolAi Content Service...");
    info!("Version: 0.1.0");
    info!("Environment: {:?}", config.environment);
    
    let db_pool = create_db_pool(&config.database).await?;
    info!("Database connected successfully");
    
    let redis_pool = create_redis_pool(&config.redis)?;
    info!("Redis connected successfully");
    
    run_migrations(&db_pool).await?;
    
    let app = create_app(config, db_pool, redis_pool);
    
    let addr = format!("{}:{}", config.server.host, config.server.port).parse()?;
    info!("Server listening on {}", addr);
    
    axum::Server::bind(&addr).serve(app.into_make_sv())
        .await?;
    
    Ok(())
}

fn create_app(
    config: AppConfig,
    db_pool: sqlx::PgPool,
    redis_pool: deadpool_redis::Pool,
) -> Router {
    let cors = CorsLayer::new()
        .allow_methods(Any)
        .allow_headers(Any)
        .allow_origin(Any);
    
    Router::new()
        .route("/health", get(handlers::health::health_check))
        .route("/posts", get(handlers::posts::list_posts))
        .route("/posts", post(handlers::posts::create_post))
        .route("/posts/:id", get(handlers::posts::get_post))
        .route("/posts/:id/preview", get(handlers::posts::get_post_preview))
        .route("/feed", get(handlers::posts::get_feed))
        .route("/creators", get(handlers::creators::list_creators))
        .route("/creators/:id", get(handlers::creators::get_creator))
        .layer(
            ServiceBuilder::new()
                .layer(HandleErrorLayer::new(|_: BoxError| async {
            StatusCode::REQUEST_TIMEOUT
        }))
                .layer(BufferLayer::new(1024))
                .layer(ConcurrencyLimitLayer::new(1000))
                .layer(TimeoutLayer::new(Duration::from_secs(30)))
                .layer(TraceLayer::new_for_http())
                .layer(cors)
                .layer(Extension(config))
                .layer(Extension(db_pool))
                .layer(Extension(redis_pool))
        )
}

fn init_tracing(config: &AppConfig) -> anyhow::Result<()> {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "coolai_content_service=info,axum=info,tower_http=info.into()),
        )
        .with(tracing_subscriber::fmt::layer().json())
        .init();
    Ok(())
}

async fn run_migrations(pool: &sqlx::PgPool) -> anyhow::Result<()> {
    info!("Running database migrations...");
    sqlx::migrate!("./migrations").run(pool).await?;
    info!("Migrations complete");
    Ok(())
}
