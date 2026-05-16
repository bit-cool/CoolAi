use axum::{Json, http::StatusCode};
use serde_json::json;

pub async fn health_check() -> (StatusCode, Json<serde_json::Value>) {
    let response = json!({
        "success": true,
        "data": {
            "status": "healthy",
            "service": "content-service",
            "version": "0.1.0",
        }
    });
    
    (StatusCode::OK, Json(response))
}
