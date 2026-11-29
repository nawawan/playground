use axum::{
    Json,
    extract::{Multipart, Path, Query, State},
};
use std::collections::HashMap;
use std::sync::Arc;
use tracing::error;

use crate::model::blog::BlogResponse;
use crate::model::image::ImageResponse;
use crate::{extractor::AuthorizedUser, model::blog::UpdateBlogRequest};

use super::error::UsecaseError;
use super::handler::Handler;
use super::helper;
use usecase::model::blog::{BlogRequest, BlogStatus, BlogTag};
use usecase::service::blog::blog_service::BlogService;
use usecase::service::service::Service;

impl Handler {
    // 認証なしで呼べる一覧。下書きを返さないよう status は PUBLISHED に固定する。
    pub async fn list_blogs(
        Query(params): Query<HashMap<String, String>>,
        state: State<Arc<Service>>,
    ) -> Json<serde_json::Value> {
        let blogs = state
            .0
            .list_blogs(
                params.get("year"),
                params.get("month"),
                Some(BlogStatus::Published),
                params.get("tag"),
            )
            .await;

        Self::blogs_json(blogs)
    }

    // 管理画面用の一覧。下書きも含め、status で絞り込める。
    pub async fn list_admin_blogs(
        user: AuthorizedUser,
        Query(params): Query<HashMap<String, String>>,
        state: State<Arc<Service>>,
    ) -> Result<Json<serde_json::Value>, UsecaseError> {
        if let Err(e) = helper::validate_admin(&user) {
            error!("Permission denied: {}", e.error.message);
            return Err(e);
        }

        let status = match params.get("status").map(String::as_str) {
            None => None,
            Some("DRAFT") => Some(BlogStatus::Draft),
            Some("PUBLISHED") => Some(BlogStatus::Published),
            Some(_) => return Err(UsecaseError::bad_request("Invalid blog status")),
        };

        let blogs = state
            .0
            .list_blogs(
                params.get("year"),
                params.get("month"),
                status,
                params.get("tag"),
            )
            .await;

        Ok(Self::blogs_json(blogs))
    }

    fn blogs_json(blogs: Vec<usecase::model::blog::Blog>) -> Json<serde_json::Value> {
        Json(serde_json::json!({
            "status": "success",
            "data": {
                "blogs": blogs.into_iter().map(BlogResponse::from).collect::<Vec<_>>()
            }
        }))
    }

    pub async fn get_blog(
        state: State<Arc<Service>>,
        Path(blog_id): Path<String>,
    ) -> Result<Json<serde_json::Value>, UsecaseError> {
        let service = state.0.clone();

        let blog = service.get_blog(blog_id).await?;
        Ok(Json(serde_json::json!({
            "status": "success",
            "data": {
                "blog": BlogResponse::from(blog)
            }
        })))
    }

    pub async fn create_draft(
        user: AuthorizedUser,
        state: State<Arc<Service>>,
    ) -> Result<Json<String>, UsecaseError> {
        let service = state.0.clone();

        if let Err(e) = helper::validate_admin(&user) {
            error!("Permission denied: {}", e.error.message);
            return Err(e);
        }

        let id = service.create_draft().await?;

        Ok(Json(id))
    }

    pub async fn update_blog(
        user: AuthorizedUser,
        state: State<Arc<Service>>,
        Json(req): Json<UpdateBlogRequest>,
    ) -> Result<Json<BlogResponse>, UsecaseError> {
        if let Err(e) = helper::validate_admin(&user) {
            error!("Permission denied: {}", e.error.message);
            return Err(e);
        }

        let tag = match req.tag {
            Some(t) => Some(
                BlogTag::try_from(t)
                    .map_err(|e| UsecaseError::bad_request(&e))?
                    .to_string(),
            ),
            None => None,
        };

        let blog_req = BlogRequest {
            id: req.id,
            title: req.title,
            slug: req.slug,
            content: req.content,
            status: req.status.map(BlogStatus::from),
            tag,
        };

        let service = state.0.clone();

        let result = service
            .update_blog(blog_req)
            .await
            .map_err(UsecaseError::from);
        let blog = result?;
        Ok(Json(blog.into()))
    }

    pub async fn upload_blog_image(
        user: AuthorizedUser,
        state: State<Arc<Service>>,
        mut multipart: Multipart,
    ) -> Result<Json<ImageResponse>, UsecaseError> {
        if let Err(e) = helper::validate_admin(&user) {
            error!("Permission denied: {}", e.error.message);
            return Err(e);
        }

        while let Some(field) = multipart
            .next_field()
            .await
            .map_err(|e| UsecaseError::bad_request(&e.body_text()))?
        {
            let name = field.name().unwrap_or("unknown").to_string();
            let data = field
                .bytes()
                .await
                .map_err(|e| UsecaseError::bad_request(&e.body_text()))?;
            if name != "image" {
                continue;
            }
            let service = state.0.clone();
            return service
                .upload_blog_image(data)
                .await
                .map(|image| Json(image.into()))
                .map_err(UsecaseError::from);
        }
        Err(UsecaseError::bad_request("No image field in multipart"))
    }
}
