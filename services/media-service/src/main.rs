//! CoolAi Media Service
//! Manages media upload, storage, and processing

mod config;
mod errors;
mod models;
mod handlers;
mod utils;

use std::time::Duration;

use axum::{
    error_handling::HandleErrorLayer,
    http::StatusCode,
    routing::{get, post},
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

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let config = AppConfig::load()?;
    init_tracing(&config)?;
    
    info!("Starting CoolAi Media Service...");
    info!("Version: 0.1.0");
    info!("Environment: {:?}", config.environment);
    
    let app = create_app(config);
    
    let addr = format!("{}:{}", config.server.host, config.server.port).parse()?;
    info!("Server listening on {}", addr);
    
    axum::Server::bind(&addr).serve(app.into_make_sv()).await?;
    
    Ok(())
}

fn create_app(config: AppConfig) -> Router {
    let cors = CorsLayer::new().allow_methods(Any).allow_headers(Any).allow_origin(Any);
    
    Router::new()
        .route("/health", get(handlers::health::health_check))
        .route("/upload", post(handlers::media::upload))
        .route("/media/:id", get(handlers::media::get_media))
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
        )
}

fn init_tracing(config: &AppConfig) -> anyhow::Result<()> {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "coolai_media_service=info,axum=info.into()),
        )
        .with(tracing_subscriber::fmt::layer().json())
        .init();
    Ok(())
}
