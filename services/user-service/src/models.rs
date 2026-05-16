//! 数据模型定义

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use validator::Validate;

// ============================================================================
// = 用户模型 ================================================================
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub username: String,
    pub display_name: Option<String>,
    pub avatar_url: Option<String>,
    pub bio: Option<String>,
    pub role: UserRole,
    pub email_verified: bool,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub last_login_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, sqlx::Type)]
#[sqlx(rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    User,
    Creator,
    Admin,
}

impl Default for UserRole {
    fn default() -> Self {
        Self::User
    }
}

// DTO: 创建用户
#[derive(Debug, Clone, Deserialize, Validate)]
pub struct CreateUserDto {
    #[validate(email(message = "Invalid email format"))]
    #[validate(length(min = 5, max = 255, message = "Email must be 5-255 characters"))]
    pub email: String,
    
    #[validate(length(min = 3, max = 50, message = "Username must be 3-50 characters"))]
    #[validate(regex(path = "crate::utils::validators::USERNAME_REGEX", message = "Username can only contain letters, numbers, and underscores"))]
    pub username: String,
    
    #[validate(length(min = 8, max = 128, message = "Password must be 8-128 characters"))]
    pub password: String,
    
    #[validate(length(min = 1, max = 100, message = "Display name must be 1-100 characters"))]
    pub display_name: Option<String>,
}

// DTO: 登录
#[derive(Debug, Clone, Deserialize, Validate)]
pub struct LoginDto {
    #[validate(email(message = "Invalid email format"))]
    pub email: String,
    
    #[validate(length(min = 1, message = "Password is required"))]
    pub password: String,
}

// DTO: 更新用户
#[derive(Debug, Clone, Deserialize, Validate)]
pub struct UpdateUserDto {
    #[validate(length(min = 1, max = 100))]
    pub display_name: Option<String>,
    
    #[validate(length(max = 1000))]
    pub bio: Option<String>,
    
    #[validate(url(message = "Invalid avatar URL"))]
    pub avatar_url: Option<String>,
}

// ============================================================================
// = 断食模型 ================================================================
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct FastingSession {
    pub id: Uuid,
    pub user_id: Uuid,
    pub mode: FastingMode,
    pub start_time: DateTime<Utc>,
    pub end_time: Option<DateTime<Utc>>,
    pub target_duration_minutes: i32,
    pub actual_duration_minutes: Option<i32>,
    pub status: FastingSessionStatus,
    pub notes: Option<String>,
    pub mood: Option<Mood>,
    pub weight_kg: Option<f64>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, sqlx::Type)]
#[sqlx(rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum FastingMode {
    #[serde(rename = "16:8")]
    SixteenEight,
    #[serde(rename = "18:6")]
    EighteenSix,
    #[serde(rename = "omad")]
    Omad,
    #[serde(rename = "5:2")]
    FiveTwo,
    #[serde(rename = "custom")]
    Custom,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, sqlx::Type)]
#[sqlx(rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum FastingSessionStatus {
    Active,
    Completed,
    Cancelled,
}

impl Default for FastingSessionStatus {
    fn default() -> Self {
        Self::Active
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, sqlx::Type)]
#[sqlx(rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum Mood {
    Great,
    Good,
    Okay,
    Tired,
    Difficult,
}

// DTO: 开始断食
#[derive(Debug, Clone, Deserialize, Validate)]
pub struct StartFastingDto {
    pub mode: FastingMode,
    
    #[validate(range(min = 60, max = 2880, message = "Custom duration must be 1-48 hours"))]
    pub custom_duration_minutes: Option<i32>,
    
    pub start_time: Option<DateTime<Utc>>,
    
    #[validate(length(max = 1000))]
    pub notes: Option<String>,
}

// DTO: 结束断食
#[derive(Debug, Clone, Deserialize, Validate)]
pub struct EndFastingDto {
    #[validate(length(max = 1000))]
    pub notes: Option<String>,
    
    pub mood: Option<Mood>,
    
    #[validate(range(min = 20.0, max = 500.0, message = "Weight must be 20-500 kg"))]
    pub weight_kg: Option<f64>,
    
    pub end_time: Option<DateTime<Utc>>,
}

// 断食统计
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FastingStats {
    pub total_sessions: i64,
    pub completed_sessions: i64,
    pub cancelled_sessions: i64,
    pub streak_days: i32,
    pub best_streak_days: i32,
    pub total_fasting_hours: f64,
    pub average_session_hours: f64,
    pub this_week: FastingPeriodStats,
    pub this_month: FastingPeriodStats,
    pub completion_rate: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FastingPeriodStats {
    pub sessions: i64,
    pub total_hours: f64,
}

// ============================================================================
// = 饮食模型 ================================================================
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Meal {
    pub id: Uuid,
    pub user_id: Uuid,
    pub name: String,
    pub meal_type: MealType,
    pub description: Option<String>,
    pub calorie_count: Option<i32>,
    pub protein_grams: Option<f64>,
    pub carbs_grams: Option<f64>,
    pub fat_grams: Option<f64>,
    pub fiber_grams: Option<f64>,
    pub sugar_grams: Option<f64>,
    pub sodium_mg: Option<i32>,
    pub photo_urls: Vec<String>,
    pub tags: Vec<String>,
    pub eaten_at: DateTime<Utc>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, sqlx::Type)]
#[sqlx(rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum MealType {
    Breakfast,
    Lunch,
    Dinner,
    Snack,
    Drink,
    Other,
}

#[derive(Debug, Clone, Deserialize, Validate)]
pub struct CreateMealDto {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    
    pub meal_type: MealType,
    
    #[validate(length(max = 1000))]
    pub description: Option<String>,
    
    #[validate(range(min = 0, max = 100000))]
    pub calorie_count: Option<i32>,
    
    #[validate(range(min = 0.0, max = 10000.0))]
    pub protein_grams: Option<f64>,
    
    #[validate(range(min = 0.0, max = 10000.0))]
    pub carbs_grams: Option<f64>,
    
    #[validate(range(min = 0.0, max = 10000.0))]
    pub fat_grams: Option<f64>,
    
    pub photo_urls: Option<Vec<String>>,
    pub tags: Option<Vec<String>>,
    pub eaten_at: Option<DateTime<Utc>>,
}

// ============================================================================
// = JWT 模型 ===============================================================
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
    pub sub: Uuid,
    pub username: String,
    pub role: UserRole,
    pub exp: usize,
    pub iat: usize,
    pub iss: String,
    pub aud: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TokensResponse {
    pub access_token: String,
    pub refresh_token: String,
    pub expires_in: u64,
}

// ============================================================================
// = API 响应 ===============================================================
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiResponse<T> {
    pub success: bool,
    pub data: T,
    pub meta: Option<Meta>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Meta {
    pub page: Option<i64>,
    pub page_size: Option<i64>,
    pub total: Option<i64>,
    pub total_pages: Option<i64>,
    pub has_next: Option<bool>,
    pub has_prev: Option<bool>,
}

impl<T> ApiResponse<T> {
    pub fn success(data: T) -> Self {
        Self {
            success: true,
            data,
            meta: None,
        }
    }
    
    pub fn paginated(data: T, page: i64, page_size: i64, total: i64) -> Self {
        let total_pages = (total + page_size - 1) / page_size;
        Self {
            success: true,
            data,
            meta: Some(Meta {
                page: Some(page),
                page_size: Some(page_size),
                total: Some(total),
                total_pages: Some(total_pages),
                has_next: Some(page < total_pages),
                has_prev: Some(page > 1),
            }),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiErrorResponse {
    pub success: bool,
    pub error: ApiErrorDetails,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiErrorDetails {
    pub code: String,
    pub message: String,
    pub details: Option<Vec<String>>,
    pub field_errors: Option<std::collections::HashMap<String, Vec<String>>>,
}
