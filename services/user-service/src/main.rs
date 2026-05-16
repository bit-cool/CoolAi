//! CoolAi 用户服务
//! 生产级 Rust 后端服务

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
    BoxError,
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

use crate::config::AppConfig;
use crate::utils::db::create_db_pool;
use crate::utils::cache::create_redis_pool;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // 加载配置
    let config = AppConfig::load()?;

    // 初始化日志
    init_tracing(&config);

    info!("Starting CoolAi User Service...");
    info!("Version: {}", env!("CARGO_PKG_VERSION"));
    info!("Environment: {:?}", config.env);

    // 创建数据库连接池
    let db_pool = create_db_pool(&config.database).await?;
    info!("Database connected successfully");

    // 创建 Redis 连接池
    let redis_pool = create_redis_pool(&config.redis)?;
    info!("Redis connected successfully");

    // 运行数据库迁移
    run_migrations(&db_pool).await?;

    // 创建应用
    let app = create_app(config.clone(), db_pool, redis_pool);

    // 启动服务器
    let addr = format!("{}:{}", config.server.host, config.server.port);
    info!("Server listening on {}", addr);

    axum::Server::bind(&addr.parse()?)
        .serve(app.into_make_service())
        .await?;

    Ok(())
}

fn init_tracing(config: &AppConfig) {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "coolai_user_service=info,axum=info,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer().json())
        .init();
}

async fn run_migrations(pool: &sqlx::PgPool) -> anyhow::Result<()> {
    info!("Running database migrations...");
    sqlx::migrate!("./migrations")
        .run(pool)
        .await?;
    info!("Migrations completed successfully");
    Ok(())
}

fn create_app(
    config: AppConfig,
    db_pool: sqlx::PgPool,
    redis_pool: deadpool_redis::Pool,
) -> Router {
    // CORS 配置
    let cors = CorsLayer::new()
        .allow_methods(Any)
        .allow_headers(Any)
        .allow_origin(Any);

    // 公共路由 (无需认证)
    let public_routes = Router::new()
        .route("/health", get(handlers::health::health_check))
        .route("/auth/register", post(handlers::auth::register))
        .route("/auth/login", post(handlers::auth::login))
        .route("/auth/refresh", post(handlers::auth::refresh_token));

    // 受保护路由 (需要认证)
    let protected_routes = Router::new()
        .route("/users/me", get(handlers::users::get_current_user))
        .route("/users/me", put(handlers::users::update_current_user))
        .route("/fasting/sessions", post(handlers::fasting::start_session))
        .route("/fasting/sessions/current", get(handlers::fasting::get_current_session))
        .route("/fasting/sessions/:id/end", put(handlers::fasting::end_session))
        .route("/fasting/sessions", get(handlers::fasting::list_sessions))
        .route("/fasting/stats", get(handlers::fasting::get_stats))
        .route_layer(middleware::auth::AuthLayer::new(
            config.auth.jwt_secret.clone(),
        ));

    // 完整路由
    Router::new()
        .merge(public_routes)
        .merge(protected_routes)
        .layer(
            ServiceBuilder::new()
                .layer(HandleErrorLayer::new(|error: BoxError| async move {
                    if error.is::<tower::timeout::error::Elapsed>() {
                        (
                            StatusCode::REQUEST_TIMEOUT,
                            "Request timeout",
                        )
                    } else {
                        (
                            StatusCode::INTERNAL_SERVER_ERROR,
                            "Internal server error",
                        )
                    }
                }))
                .layer(BufferLayer::new(1024))
                .layer(ConcurrencyLimitLayer::new(1000))
                .layer(TimeoutLayer::new(Duration::from_secs(30)))
                .layer(TraceLayer::new_for_http())
                .layer(cors),
        )
        .layer(Extension(config))
        .layer(Extension(db_pool))
        .layer(Extension(redis_pool))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_health_check() {
        // 测试健康检查端点
    }
}
