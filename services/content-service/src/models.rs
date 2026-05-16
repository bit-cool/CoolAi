use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Post {
    pub id: Uuid,
    pub author_id: Uuid,
    pub title: String,
    pub content: String,
    pub category: String,
    pub visibility: String,
    pub media_urls: Vec<String>,
    pub tags: Vec<String>,
    pub is_premium: bool,
    pub price_cents: Option<i32>,
    pub preview_percentage: i32,
    pub like_count: i64,
    pub comment_count: i64,
    pub share_count: i64,
    pub view_count: i64,
    pub purchase_count: i64,
    pub quality_score: f64,
    pub trending_score: f64,
    pub published_at: Option<DateTime<Utc>>,
    pub is_deleted: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, Validate)]
pub struct CreatePostDto {
    #[validate(length(min = 1, max = 200))]
    pub title: String,
    
    #[validate(length(min = 1, max = 100000))]
    pub content: String,
    
    pub category: String,
    pub visibility: Option<String>,
    pub media_urls: Option<Vec<String>>,
    pub tags: Option<Vec<String>>,
    pub is_premium: Option<bool>,
    pub price_cents: Option<i32>,
    pub preview_percentage: Option<i32>,
    pub publish_now: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PostPreview {
    pub id: Uuid,
    pub author_id: Uuid,
    pub author: Option<SimpleUser>,
    pub title: String,
    pub preview_content: String,
    pub preview_end_index: usize,
    pub has_more: bool,
    pub category: String,
    pub media_urls: Vec<String>,
    pub tags: Vec<String>,
    pub is_premium: bool,
    pub price_cents: Option<i32>,
    pub like_count: i64,
    pub comment_count: i64,
    pub view_count: i64,
    pub is_purchased: bool,
    pub published_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SimpleUser {
    pub id: Uuid,
    pub username: String,
    pub display_name: Option<String>,
    pub avatar_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Comment {
    pub id: Uuid,
    pub post_id: Uuid,
    pub author_id: Uuid,
    pub parent_comment_id: Option<Uuid>,
    pub content: String,
    pub like_count: i64,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub is_deleted: bool,
}

#[derive(Debug, Clone, Deserialize, Validate)]
pub struct CreateCommentDto {
    #[validate(length(min = 1, max = 5000))]
    pub content: String,
    pub parent_comment_id: Option<Uuid>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CreatorProfile {
    pub id: Uuid,
    pub user_id: Uuid,
    pub bio: Option<String>,
    pub specialties: Vec<String>,
    pub social_links: serde_json::Value,
    pub subscriber_count: i64,
    pub post_count: i64,
    pub verified: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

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

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaginatedResponse<T> {
    pub items: Vec<T>,
    pub total: i64,
    pub page: i64,
    pub page_size: i64,
    pub total_pages: i64,
    pub has_next: bool,
    pub has_prev: bool,
}
