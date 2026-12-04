//! zzty 业务域 v2 API —— 纯 Rust + Turso 单主，无 MySQL / 无 Java。
//!
//! 数据模型两条腿：
//!   - `articles(kind + ext_json)` —— 11 个业务域 + zzab_spec + 关联表 + 附件；
//!   - `dictionary` —— 独立扁平表，参照 MySQL 原设计（见 `zzty::dict`）。
//!
//! 挂到 `/zb/api/v2`，返回统一 `{ok, data}`（契约见 `contracts/v2.yaml`）。
//! 旧小程序仍走 `/zb/api/web/**`（`zuobu.rs`），两套并存到 v1 下线。
//!
//! `Router<()>`，用 `nest_service` 挂进主路由，与 `zuobu` 同一模式。

pub mod admin;
pub mod dict;
pub mod registry;
pub mod schema;
pub mod store;

use axum::{
    extract::{Path, Query, State},
    http::{header::HeaderName, HeaderMap, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    routing::{delete, get, patch, post, put},
    Json, Router,
};
use crate::cmsdb::{Backend, CmsDb};
use sea_orm::Value as SqlValue;
use serde_json::{json, Value};
use std::collections::HashMap;

const ADMIN_TOKEN_ENV: &str = "ZZTY_ADMIN_TOKEN";

/// 官网主页模板配置的存储键。与 site_settings 里既有的 theme / template / home
/// 并列，互不影响；官网 /site 公开读、管理台带 JWT 写。
const SITE_TPL_KEY: &str = "web_home_template";
const SITE_TPL_TENANT: &str = "t_demo";

fn ok(data: Value) -> Response {
    Json(json!({ "ok": true, "data": data })).into_response()
}

/// R4：把 operationId 放进响应头（JSON 信封保持原样，12 端点基线不受影响）。
fn with_operation_id(mut resp: Response, op_id: &str) -> Response {
    if let Ok(v) = HeaderValue::from_str(op_id) {
        resp.headers_mut()
            .insert(HeaderName::from_static("x-operation-id"), v);
    }
    resp
}

/// R4：从请求里取写入归因。JWT 优先（有真实 username/role/tenant），
/// 其次服务间 X-Admin-Token（记为 service/admin），最后留空由审计行标记 source。
fn write_ctx(headers: &HeaderMap, action: &str, path: String) -> crate::audit::WriteCtx {
    let jwt = headers
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.strip_prefix("Bearer "))
        .and_then(crate::auth::verify);
    let (actor, role, tenant) = match jwt {
        Some(c) => (c.username, c.role, c.tenant),
        None => (
            "service".into(),
            "admin".into(),
            "t_demo".into(),
        ),
    };
    let request_id = headers
        .get("x-request-id")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("")
        .to_string();
    crate::audit::WriteCtx {
        actor,
        role,
        tenant,
        source: "v2",
        action: action.into(),
        path,
        request_id,
    }
}

fn err(status: StatusCode, msg: &str) -> Response {
    (status, Json(json!({ "ok": false, "error": msg }))).into_response()
}

/// 写操作门禁。两条通路：
///
/// 1. `X-Admin-Token` —— 脚本 / 服务间调用，令牌来自 `ZZTY_ADMIN_TOKEN`；
/// 2. `Authorization: Bearer <JWT>` —— 管理台登录后直接带用户令牌，
///    角色限 owner / editor（viewer 只读）。
///
/// 早期只有第一条，导致管理台要么把管理令牌塞进前端、要么绕过接口直改库。
/// 两条都不可接受，所以让 JWT 也能过闸；`ZZTY_ADMIN_TOKEN` 未配置时第 1 条禁用，
/// 不会因此把第 2 条也关掉（否则本地开发必须设环境变量才能用后台）。
fn admin_ok(headers: &HeaderMap) -> bool {
    if let Ok(expected) = std::env::var(ADMIN_TOKEN_ENV) {
        if !expected.trim().is_empty() {
            let hit = headers
                .get("x-admin-token")
                .and_then(|v| v.to_str().ok())
                .map(|got| got == expected)
                .unwrap_or(false);
            if hit {
                return true;
            }
        }
    }
    headers
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.strip_prefix("Bearer "))
        .and_then(crate::auth::verify)
        .map(|c| matches!(c.role.as_str(), "owner" | "editor"))
        .unwrap_or(false)
}

pub fn router(db: CmsDb) -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/kinds", get(kinds))
        // R3 自检：`SchemaRegistry` 真源状态（新增端点，不在 12 端点基线内）。
        .route("/registry", get(registry_status))
        // 官网主页模板：公开读 + 后台写。静态段必须排在 `/{kind}` 之前，
        // 否则会被当成业务域 kind 走 list/one。
        .route("/site_template", get(site_template_get).post(site_template_put))
        // 字典：静态段优先于 `/{kind}`，不会被当成业务域。
        .route("/dict", get(dict_catalogs))
        .route("/dict/{code}", get(dict_items))
        .route("/dict/{code}/{item}", get(dict_item))
        // 分类与附件（同样是静态段，必须排在 `/{kind}` 之前）
        .route("/categories/{scope}", get(categories))
        .route("/attachments/{owner}", get(attachments))
        // 管理端：概览统计、分类维护、附件挂载、内容关联整体替换。
        // `/manage/*` 全是静态段前缀，不会被 `/{kind}` 抢走。
        .route("/manage/overview", get(admin::overview))
        .route(
            "/manage/categories",
            get(admin::list_categories).post(admin::create_category),
        )
        .route(
            "/manage/categories/{id}",
            put(admin::update_category).delete(admin::remove_category),
        )
        .route("/manage/attachments", post(admin::create_attachment))
        .route("/manage/attachments/{id}", delete(admin::remove_attachment))
        .route("/manage/relations/{from}", put(admin::put_relations))
        // 字段元数据：ext_json 里每个键都必须在 field_def 有一行说明。
        // `/schema` 供管理台一次拉全，`/schema/{kind}` 供表单渲染，`/fields/*` 供改标签与说明。
        .route("/schema", get(schema_all))
        .route("/schema/{kind}", get(schema_one))
        .route("/fields/seed", post(seed_fields))
        .route("/fields/{kind}", get(fields_of))
        .route("/fields/{kind}/{key}", put(patch_field))
        .route("/{kind}", get(list))
        .route(
            "/{kind}/{id}",
            get(one).post(upsert).patch(patch_article).delete(remove),
        )
        .with_state(db)
}

async fn health(State(db): State<CmsDb>) -> Response {
    let backend = match db.backend() {
        Backend::Turso { .. } => "turso",
        Backend::Local(_) => "local-sqlite",
    };
    let sv = schema::schema_version(&db).await;
    ok(json!({
        "status": "up",
        "backend": backend,
        "primary": backend == "turso",
        "model": "articles(kind+cross-domain cols) + category + article_category + article_relation + attachment",
        "schema_version": sv,
        "field_naming": "semantic",
        "kinds": registry::all_kinds(),
        // 前端据此判断 /site_template 是否已部署：老二进制没有这个键，
        // 官网会静默回退到 webdist/template.json，不会打出一条 400 探测错误。
        "site_template": true,
        "tables_created": 0,
        "mysql": false,
        "java": false
    }))
}

/// GET /zb/api/v2/site_template —— 公开读官网主页模板配置。
/// 未配置时返回 `{}`，前端据此静默回退到 webdist/template.json。
async fn site_template_get(State(db): State<CmsDb>) -> Response {
    let args: Vec<SqlValue> = vec![
        SqlValue::String(Some(SITE_TPL_TENANT.to_string())),
        SqlValue::String(Some(SITE_TPL_KEY.to_string())),
    ];
    match db
        .query_one(
            "SELECT value FROM site_settings WHERE tenant_id = ? AND key = ? LIMIT 1",
            args,
        )
        .await
    {
        Ok(Some(row)) => {
            let raw = store::row_str(&row, "value");
            ok(serde_json::from_str::<Value>(&raw).unwrap_or(json!({})))
        }
        _ => ok(json!({})),
    }
}

/// POST /zb/api/v2/site_template —— 管理台写官网主页模板（全站生效）。
/// 与 v2 其它写操作共用 admin_ok 门禁：X-Admin-Token 或 owner/editor JWT。
async fn site_template_put(
    State(db): State<CmsDb>,
    headers: HeaderMap,
    Json(data): Json<Value>,
) -> Response {
    if !admin_ok(&headers) {
        return err(
            StatusCode::FORBIDDEN,
            "保存官网模板需要管理员凭据：X-Admin-Token，或 owner/editor 登录令牌",
        );
    }
    if !data.is_object() {
        return err(StatusCode::BAD_REQUEST, "模板配置必须是 JSON 对象");
    }
    let text = serde_json::to_string(&data).unwrap_or_else(|_| "{}".to_string());
    let now = chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    let args: Vec<SqlValue> = vec![
        SqlValue::String(Some(SITE_TPL_KEY.to_string())),
        SqlValue::String(Some(text)),
        SqlValue::String(Some(SITE_TPL_TENANT.to_string())),
        SqlValue::String(Some(now.clone())),
        SqlValue::String(Some(now)),
    ];
    match db
        .execute(
            "INSERT INTO site_settings (key, value, tenant_id, created_at, updated_at) \
             VALUES (?,?,?,?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
            args,
        )
        .await
    {
        Ok(_) => ok(json!({ "saved": true, "key": SITE_TPL_KEY })),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

async fn kinds() -> Response {
    ok(json!({ "kinds": registry::all_kinds() }))
}

/// GET /registry —— R3 单一真源自检：模式 / 版本 / 全部域 / 可见域 / 派生列。
async fn registry_status() -> Response {
    ok(registry::status())
}

/// 列表查询。路径 `{kind}` 是入口，另有四个可 SQL 化的参数：
///
/// - `?kinds=venue,study,teambuilding` 跨域列表（场地预约页 tab00/04/05 就靠它，
///   单表 `kind IN` 直接取代旧 Java 的三表 UNION）；
/// - `?category=01` 分类 code（走 article_category JOIN）；
/// - `?kw=网球` 标题模糊搜索；
/// - `?channel=venue` 频道归属精确匹配。
///
/// 其余 query 参数按展开后的字段做等值过滤（如 `?slotType=02`），控制参数除外。
async fn list(
    State(db): State<CmsDb>,
    Path(kind): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Response {
    if !store::is_kind(&kind) {
        return err(StatusCode::BAD_REQUEST, "未知业务域");
    }
    let limit = q
        .get("limit")
        .and_then(|v| v.parse::<i64>().ok())
        .unwrap_or(20);

    let mut kinds = vec![kind.clone()];
    if let Some(extra) = q.get("kinds") {
        for k in extra.split(',').map(str::trim).filter(|s| !s.is_empty()) {
            if store::is_kind(k) && !kinds.iter().any(|x| x == k) {
                kinds.push(k.to_string());
            }
        }
    }

    let categories: Vec<String> = q
        .get("category")
        .map(|v| {
            v.split(',')
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(String::from)
                .collect()
        })
        .unwrap_or_default();

    let filters: Vec<(String, String)> = q.into_iter().collect();
    let query = store::ListQuery {
        kinds,
        categories,
        keyword: filters
            .iter()
            .find(|(k, _)| k == "kw" || k == "q")
            .map(|(_, v)| v.clone()),
        channel: filters
            .iter()
            .find(|(k, _)| k == "channel")
            .map(|(_, v)| v.clone()),
        filters: &filters,
        limit,
    };
    match store::list(&db, &query).await {
        Ok(rows) => ok(Value::Array(rows)),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

/// 分类清单：`{scope}` 是分类维度（= 原字典 catalog_code，如 kcyylx / kclb / ydlx），
/// **不是 kind**——一个 kind 可能有多个维度（course 同时有运动类型和课程级别）。
/// `?all=1` 连停用的一起返回（管理端）。
async fn categories(
    State(db): State<CmsDb>,
    Path(scope): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Response {
    if scope.trim().is_empty() {
        return err(StatusCode::BAD_REQUEST, "缺少分类维度");
    }
    let all = matches!(q.get("all").map(String::as_str), Some("1") | Some("true"));
    match store::categories(&db, &scope, all).await {
        Ok(v) => ok(Value::Array(v)),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

/// 附件：`?table=zzabImage` 按 MySQL 原表名过滤（旧 `getFileList` 的查法）。
async fn attachments(
    State(db): State<CmsDb>,
    Path(owner): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Response {
    let table = q.get("table").map(String::as_str);
    match store::attachments(&db, &owner, table).await {
        Ok(v) => ok(Value::Array(v)),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

// ---------- 字段元数据（ext_json 说明书） ----------

/// 全量 schema：管理台「字段字典」页与小程序初始化各取所需。
async fn schema_all(State(db): State<CmsDb>) -> Response {
    ok(schema::full_schema(&db).await)
}

/// 单个类型的字段清单（`*` 通用字段已合并进来，可直接渲染表单）。
async fn schema_one(State(db): State<CmsDb>, Path(kind): Path<String>) -> Response {
    if !store::is_kind(&kind) {
        return err(StatusCode::BAD_REQUEST, "未知业务域");
    }
    ok(schema::kind_view(&db, &kind).await)
}

/// POST /fields/seed?force=1 —— 从随包种子重新播种元数据。
/// `force=1` 覆盖已改过的标签/说明，用于升级字段定义；不带则只补缺失行。
async fn seed_fields(
    State(db): State<CmsDb>,
    headers: HeaderMap,
    Query(q): Query<HashMap<String, String>>,
) -> Response {
    if !admin_ok(&headers) {
        return err(StatusCode::FORBIDDEN, "写操作需要管理员凭据：X-Admin-Token，或 owner/editor 登录令牌");
    }
    let force = matches!(q.get("force").map(String::as_str), Some("1") | Some("true"));
    match schema::seed(&db, force).await {
        Ok(n) => {
            bump_registry(&db).await;
            ok(json!({ "seeded": n, "force": force }))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

/// 元数据写入后显式 bump `SchemaRegistry` 版本号（ADR-0002 不做定时轮询）。
/// 重载失败只告警，不让一次后台编辑把服务打挂；下次启动会自动重试。
async fn bump_registry(db: &CmsDb) {
    if let Err(e) = registry::reload(db).await {
        eprintln!("[registry] WARN 元数据写后重载失败，沿用上一版快照：{e}");
    }
}

/// 管理端：某类型自己的字段行（不含 `*`），一行一条，便于表格编辑。
async fn fields_of(State(db): State<CmsDb>, Path(kind): Path<String>) -> Response {
    let defs = schema::all(&db, Some(&kind)).await;
    ok(Value::Array(defs.iter().map(schema::FieldDef::to_json).collect()))
}

/// 管理端：改字段的标签 / 说明 / 必填 / 分组 / 控件 / 排序。
/// 结构属性（store、field_key）不可改 —— 改了会让存量数据落库位置失配。
async fn patch_field(
    State(db): State<CmsDb>,
    Path((kind, key)): Path<(String, String)>,
    headers: HeaderMap,
    Json(patch): Json<Value>,
) -> Response {
    if !admin_ok(&headers) {
        return err(StatusCode::FORBIDDEN, "写操作需要管理员凭据：X-Admin-Token，或 owner/editor 登录令牌");
    }
    match schema::update_field(&db, &kind, &key, &patch).await {
        Ok(v) => {
            bump_registry(&db).await;
            ok(v)
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

async fn one(State(db): State<CmsDb>, Path((kind, id)): Path<(String, String)>) -> Response {
    if !store::is_kind(&kind) {
        return err(StatusCode::BAD_REQUEST, "未知业务域");
    }
    match store::one(&db, &kind, &id).await {
        Ok(Some(v)) => ok(v),
        Ok(None) => err(StatusCode::NOT_FOUND, "记录不存在"),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

async fn upsert(
    State(db): State<CmsDb>,
    Path((kind, id)): Path<(String, String)>,
    headers: HeaderMap,
    Json(data): Json<Value>,
) -> Response {
    if !admin_ok(&headers) {
        return err(StatusCode::FORBIDDEN, "写操作需要管理员凭据：X-Admin-Token，或 owner/editor 登录令牌");
    }
    if !store::is_kind(&kind) {
        return err(StatusCode::BAD_REQUEST, "未知业务域");
    }
    // 先按 field_def 校验：必填缺失直接 400，不让半截数据落库。
    let plan = schema::plan_write(&db, &kind, &data).await;
    if !plan.is_ok() {
        // 元数据读不出来是服务端故障（500），字段不合规才是调用方问题（400）
        let code = if plan.error.is_some() {
            StatusCode::INTERNAL_SERVER_ERROR
        } else {
            StatusCode::BAD_REQUEST
        };
        return err(code, &plan.err_text());
    }
    let ctx = write_ctx(&headers, "UPSERT", format!("/zb/api/v2/{kind}/{id}"));
    match store::upsert(&db, &kind, &id, &data, &plan, &ctx).await {
        Ok(receipt) => with_operation_id(ok(json!({
            "id": id,
            "kind": kind,
            // 被丢弃的键：未在 field_def 声明，或属于只读派生（categoryName 等）。
            // 回传给调用方，避免「保存成功但字段消失」无从排查。
            "droppedFields": plan.dropped,
            "extFields": plan.ext.keys().cloned().collect::<Vec<_>>(),
        })), &receipt.operation_id),
        // 失败也回传同一个 operationId，便于把错误响应与 status=500 审计行对上。
        Err(e) => with_operation_id(
            err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
            &e.operation_id,
        ),
    }
}

/// 局部更新：只改传入字段，缺失字段保持原值（ext_json 按键合并）。
/// 与 POST 共用 admin 门禁与审计；记录不存在返回 404，不会误建新记录。
async fn patch_article(
    State(db): State<CmsDb>,
    Path((kind, id)): Path<(String, String)>,
    headers: HeaderMap,
    Json(changes): Json<Value>,
) -> Response {
    if !admin_ok(&headers) {
        return err(StatusCode::FORBIDDEN, "写操作需要管理员凭据：X-Admin-Token，或 owner/editor 登录令牌");
    }
    if !store::is_kind(&kind) {
        return err(StatusCode::BAD_REQUEST, "未知业务域");
    }
    let ctx = write_ctx(&headers, "PATCH", format!("/zb/api/v2/{kind}/{id}"));
    match store::patch(&db, &kind, &id, &changes, &ctx).await {
        Ok(Some(receipt)) => with_operation_id(
            ok(json!({ "id": id, "kind": kind, "patched": true })),
            &receipt.operation_id,
        ),
        Ok(None) => err(StatusCode::NOT_FOUND, "记录不存在"),
        Err(e) => with_operation_id(
            err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
            &e.operation_id,
        ),
    }
}

async fn remove(
    State(db): State<CmsDb>,
    Path((kind, id)): Path<(String, String)>,
    headers: HeaderMap,
) -> Response {
    if !admin_ok(&headers) {
        return err(StatusCode::FORBIDDEN, "写操作需要管理员凭据：X-Admin-Token，或 owner/editor 登录令牌");
    }
    if !store::is_kind(&kind) {
        return err(StatusCode::BAD_REQUEST, "未知业务域");
    }
    let ctx = write_ctx(&headers, "DELETE", format!("/zb/api/v2/{kind}/{id}"));
    match store::remove(&db, &kind, &id, &ctx).await {
        Ok(receipt) => with_operation_id(
            ok(json!({ "deleted": receipt.affected.last().copied().unwrap_or(0) })),
            &receipt.operation_id,
        ),
        Err(e) => with_operation_id(
            err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
            &e.operation_id,
        ),
    }
}

// ---------- 数据字典（只读） ----------

async fn dict_catalogs(State(db): State<CmsDb>) -> Response {
    match dict::catalogs(&db).await {
        Ok(v) => ok(Value::Array(v)),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

/// `?all=1` 时连同 `state=0` 的条目一起返回，供管理端维护。
async fn dict_items(
    State(db): State<CmsDb>,
    Path(code): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Response {
    let all = matches!(q.get("all").map(String::as_str), Some("1") | Some("true"));
    match dict::items(&db, &code, all).await {
        Ok(v) => ok(Value::Array(v)),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}

async fn dict_item(
    State(db): State<CmsDb>,
    Path((code, item)): Path<(String, String)>,
) -> Response {
    match dict::item(&db, &code, &item).await {
        Ok(Some(v)) => ok(v),
        Ok(None) => err(StatusCode::NOT_FOUND, "字典项不存在"),
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()),
    }
}
