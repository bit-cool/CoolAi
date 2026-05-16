//! 错误处理模块
//! 定义应用程序的错误类型和转换

use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    // 认证相关错误 (1xxx)
    #[error("Unauthorized: {0}")]
    Unauthorized(String),
    
    #[error("Invalid credentials")]
    InvalidCredentials,
    
    #[error("Token expired")]
    TokenExpired,
    
    #[error("Invalid token")]
    InvalidToken,
    
    #[error("Email not verified")]
    EmailNotVerified,

    // 用户相关错误 (2xxx)
    #[error("User not found: {0}")]
    UserNotFound(String),
    
    #[error("User already exists: {0}")]
    UserAlreadyExists(String),
    
    #[error("User inactive")]
    UserInactive,

    // 数据相关错误 (3xxx)
    #[error("Resource not found: {0}")]
    ResourceNotFound(String),
    
    #[error("Resource already exists: {0}")]
    ResourceAlreadyExists(String),

    // 验证错误 (4xxx)
    #[error("Validation error: {0}")]
    ValidationError(String),
    
    #[error("Field error: {field} - {message}")]
    FieldError {
        field: String,
        message: String,
    },

    // 数据库错误 (5xxx)
    #[error("Database error")]
    DatabaseError(#[from] sqlx::Error),
    
    #[error("Database migration error")]
    MigrationError(#[from] sqlx::migrate::MigrateError),

    // Redis 错误 (6xxx)
    #[error("Redis error")]
    RedisError(#[from] redis::RedisError),

    // JWT 错误 (7xxx)
    #[error("JWT error: {0}")]
    JwtError(#[from] jsonwebtoken::errors::Error),

    // 加密错误 (8xxx)
    #[error("Bcrypt error: {0}")]
    BcryptError(#[from] bcrypt::BcryptError),

    // 服务器错误 (9xxx)
    #[error("Internal server error")]
    InternalServerError,
    
    #[error("Service unavailable")]
    ServiceUnavailable,

    // 外部错误
    #[error("External service error: {0}")]
    ExternalServiceError(String),
}

impl AppError {
    pub fn status_code(&self) -> StatusCode {
        match self {
            AppError::Unauthorized(_) => StatusCode::UNAUTHORIZED,
            AppError::InvalidCredentials => StatusCode::UNAUTHORIZED,
            AppError::TokenExpired => StatusCode::UNAUTHORIZED,
            AppError::InvalidToken => StatusCode::UNAUTHORIZED,
            AppError::EmailNotVerified => StatusCode::FORBIDDEN,
            
            AppError::UserNotFound(_) => StatusCode::NOT_FOUND,
            AppError::ResourceNotFound(_) => StatusCode::NOT_FOUND,
            
            AppError::UserAlreadyExists(_) => StatusCode::CONFLICT,
            AppError::ResourceAlreadyExists(_) => StatusCode::CONFLICT,
            
            AppError::ValidationError(_) => StatusCode::BAD_REQUEST,
            AppError::FieldError { .. } => StatusCode::BAD_REQUEST,
            
            AppError::DatabaseError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            AppError::MigrationError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            AppError::RedisError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            AppError::JwtError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            AppError::BcryptError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            AppError::InternalServerError => StatusCode::INTERNAL_SERVER_ERROR,
            
            AppError::ServiceUnavailable => StatusCode::SERVICE_UNAVAILABLE,
            AppError::ExternalServiceError(_) => StatusCode::BAD_GATEWAY,
            
            AppError::UserInactive => StatusCode::FORBIDDEN,
        }
    }

    pub fn error_code(&self) -> &'static str {
        match self {
            AppError::Unauthorized(_) => "AUTH_UNAUTHORIZED",
            AppError::InvalidCredentials => "AUTH_INVALID_CREDENTIALS",
            AppError::TokenExpired => "AUTH_TOKEN_EXPIRED",
            AppError::InvalidToken => "AUTH_TOKEN_INVALID",
            AppError::EmailNotVerified => "AUTH_EMAIL_NOT_VERIFIED",
            
            AppError::UserNotFound(_) => "USER_NOT_FOUND",
            AppError::UserAlreadyExists(_) => "USER_ALREADY_EXISTS",
            AppError::UserInactive => "USER_INACTIVE",
            
            AppError::ResourceNotFound(_) => "RESOURCE_NOT_FOUND",
            AppError::ResourceAlreadyExists(_) => "RESOURCE_ALREADY_EXISTS",
            
            AppError::ValidationError(_) => "VALIDATION_ERROR",
            AppError::FieldError { .. } => "VALIDATION_ERROR",
            
            AppError::DatabaseError(_) => "DATABASE_ERROR",
            AppError::MigrationError(_) => "DATABASE_ERROR",
            AppError::RedisError(_) => "REDIS_ERROR",
            AppError::JwtError(_) => "JWT_ERROR",
            AppError::BcryptError(_) => "BCRYPT_ERROR",
            AppError::InternalServerError => "INTERNAL_SERVER_ERROR",
            
            AppError::ServiceUnavailable => "SERVICE_UNAVAILABLE",
            AppError::ExternalServiceError(_) => "EXTERNAL_SERVICE_ERROR",
        }
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let status = self.status_code();
        let error_code = self.error_code();
        let message = self.to_string();
        
        let body = Json(json!({
            "success": false,
            "error": {
                "code": error_code,
                "message": message
            }
        }));
        
        (status, body).into_response()
    }
}

// 为验证错误实现转换
impl From<validator::ValidationErrors> for AppError {
    fn from(errors: validator::ValidationErrors) -> Self {
        AppError::ValidationError(format!("{:?}", errors))
    }
}

pub type Result<T> = std::result::Result<T, AppError>;
