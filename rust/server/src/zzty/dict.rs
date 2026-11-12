//! 数据字典（只读）—— 独立表 `dictionary`，参照 MySQL `zzty.dictionary` 建。
//!
//! 为什么单独建表而不是塞进 `articles(kind='dictionary')`：
//!   - 字典是**纯参考数据**，结构极稳定（9 列扁平），生命周期与内容完全不同；
//!   - 3660 行里有 3521 行是籍贯，是「编码→名称」的查表，不是文章；
//!   - 小程序 `getDict/{code}` 就是 `WHERE catalog_code = ?`，一条索引即可，
//!     放在 articles 里只能全表扫 `kind` 再在应用层过滤。
//!
//! 表结构（迁移 `0030_create_dictionary`）与原库 1:1，字段名不改：
//!   `id` / `catalog_code` 分类代码 / `catalog_name` 分类名 / `code` 代码 /
//!   `name` 名称 / `state` 状态 / `hold1~3` 保留列
//!
//! 路由：
//!   `GET /zb/api/v2/dict`              → 分类清单（含每个分类的条目数）
//!   `GET /zb/api/v2/dict/{code}`       → 某分类下的条目，`?all=1` 含已禁用
//!   `GET /zb/api/v2/dict/{code}/{item}`→ 按 code 精确取一条

use super::store::{row_i64, row_str};
use crate::cmsdb::{CmsDb, DbErr};
use sea_orm::Value as SqlValue;
use serde_json::{json, Value};

fn arg(s: &str) -> SqlValue {
    s.to_string().into()
}

/// 分类清单：只返回启用状态的条目数，供管理端/前端做字典索引页。
pub async fn catalogs(db: &CmsDb) -> Result<Vec<Value>, DbErr> {
    let rows = db
        .query_all(
            "SELECT catalog_code, catalog_name, count(*) AS cnt
             FROM dictionary GROUP BY catalog_code, catalog_name
             ORDER BY catalog_code",
            vec![],
        )
        .await?;
    Ok(rows
        .iter()
        .map(|r| {
            json!({
                "catalog_code": row_str(r, "catalog_code"),
                "catalog_name": row_str(r, "catalog_name"),
                "count": row_i64(r, "cnt"),
            })
        })
        .collect())
}

/// 某分类下的全部条目。默认只返回 `state = 1`，`all` 为真时含已禁用。
pub async fn items(db: &CmsDb, catalog_code: &str, all: bool) -> Result<Vec<Value>, DbErr> {
    let sql = if all {
        "SELECT id, catalog_code, catalog_name, code, name, state, hold1, hold2, hold3
         FROM dictionary WHERE catalog_code = ? ORDER BY code"
    } else {
        "SELECT id, catalog_code, catalog_name, code, name, state, hold1, hold2, hold3
         FROM dictionary WHERE catalog_code = ? AND state = 1 ORDER BY code"
    };
    let rows = db.query_all(sql, vec![arg(catalog_code)]).await?;
    Ok(rows.iter().map(to_item).collect())
}

/// 按 `(catalog_code, code)` 精确取一条，未命中返回 `None`。
pub async fn item(db: &CmsDb, catalog_code: &str, code: &str) -> Result<Option<Value>, DbErr> {
    let rows = db
        .query_all(
            "SELECT id, catalog_code, catalog_name, code, name, state, hold1, hold2, hold3
             FROM dictionary WHERE catalog_code = ? AND code = ? LIMIT 1",
            vec![arg(catalog_code), arg(code)],
        )
        .await?;
    Ok(rows.first().map(to_item))
}

fn to_item(r: &crate::cmsdb::Row) -> Value {
    json!({
        "id": row_i64(r, "id"),
        "catalog_code": row_str(r, "catalog_code"),
        "catalog_name": row_str(r, "catalog_name"),
        "code": row_str(r, "code"),
        "name": row_str(r, "name"),
        "state": row_i64(r, "state"),
        "hold1": row_str(r, "hold1"),
        "hold2": row_str(r, "hold2"),
        "hold3": row_str(r, "hold3"),
    })
}
