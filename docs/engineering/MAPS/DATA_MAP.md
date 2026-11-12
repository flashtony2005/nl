# Data Map — zzty 实体关系、索引与数据所有权

> 五张系统地图之一（§2.2）。结构证据：`baseline/schema_snapshot.json`；列级中文注释：`rust/server/schema_dict/` 与实库 `schema_comment`（222 条）。

```mermaid
erDiagram
  articles ||--o{ article_category : "被分类"
  category ||--o{ article_category : "定义分类"
  articles ||--o{ article_relation : "from_id / to_id"
  articles ||--o{ attachment : "owner_id"
  content_types ||--o{ articles : "kind 决定类型"
  field_def ||--o{ articles : "描述 ext_json 键"
  users ||--o{ api_keys : "签发"
  users ||--o{ audit_log : "操作者（弱关联）"
  api_keys ||--o{ audit_log : "key_id（弱关联）"
  site_settings }o--|| articles : "首页模板配置（无 FK）"
  events }o--o| articles : "ref_id 弱关联"
```

> 图中所有连线均为**应用层逻辑关联**：实库 `PRAGMA foreign_key_list` 返回 0 条 FK。

## 表分组与所有权

| 表 | 所有者（唯一写入方） | 主要读取方 | 重建方式 |
| --- | --- | --- | --- |
| `articles` | `zzty/store.rs::upsert`（+ 3 个历史写口） | v2 GET / 官网 / H5 / 小程序 / MCP | 不可重建（业务事实） |
| `article_category` / `article_relation` / `attachment` | `store.rs::upsert` / `admin.rs` | v2 列表 / 详情 | 可由 `articles.ext_json` + 上传物重建（需脚本，当前无） |
| `category` / `content_types` / `field_def` / `dictionary` | 后台管理接口 / 种子迁移 | `/schema` `/dict` `/categories` / 后台表单 | 由迁移 `0030-0032` 种子重建 |
| `site_settings` | 后台设置 / `site_template` 端点 | 官网 `/site` 与 H5 | 可由 `webdist/template.json` 降级，但**无版本历史** |
| `users` / `wx_users` / `api_keys` / `login_locks` | `auth.rs` / `api_keys.rs` | 鉴权链路 | 账号不可重建；Key 可重新签发 |
| `audit_log` / `events` | `audit.rs` / 埋点 | 后台审计页 / 统计看板 | 不可重建（历史事实） |
| `_migrations` | `db.rs::bootstrap` | 启动时比对 | 随迁移代码 |
| `schema_comment` | `schema_dict/apply_comments.py` | 数据字典 / DBA | ✅ 可由 `comments_data.py` 全量重建 |
| `media_items` | 无（遗留） | 无 | 可删除（0 行） |

## 关键约束（25 索引摘录）

| 索引 | 约束语义 | 保护对象 |
| --- | --- | --- |
| `uk_ac_primary ON article_category(article_id) WHERE is_primary=1` | 每条内容至多一个主分类 | 热课分组不重复计数 |
| `uk_category_scope_code (tenant_id, scope, code)` | 同域分类码唯一 | 分类字典 |
| `uk_dictionary_catalog_code (catalog_code, code)` | 字典项唯一 | 参考数据 |
| `uk_field_def (tenant_id, kind, field_key)` | 字段定义唯一 | 表单契约 |
| `uk_wx_users_openid (tenant_id, openid)` | 小程序身份唯一 | 登录 |
| `idx_articles_kind_status_sort_full (kind,status,sort_order,updated_at,id)` | 列表覆盖索引 | 读性能 |

**缺口**：无 FK、无 `CHECK` 约束（`status` 可为任意字符串）、无触发器记录行级变更历史、`articles` 无软删除/版本列。

## 数据流向（写入）

```mermaid
flowchart LR
  A["后台表单 / AI 发布"] --> B{"哪个入口？"}
  B -->|"/zb/api/v2"| C["schema::WritePlan"]
  B -->|"/api/{table}"| D["resources.rs TABLES 列白名单"]
  B -->|"ai.rs capability"| E["直写 SQL（遗留）"]
  C --> F["store::upsert<br/>5 条独立 SQL"]
  D --> G["单表 UPDATE/INSERT"]
  E --> G
  F --> H[("articles")]
  F --> I[("article_category")]
  F --> J[("attachment")]
  G --> H
```

## 一致性快照（本轮）

- 数据量：`articles` 56、`audit_log` 1747、`events` 160、`api_keys` 59、`dictionary` 139、`field_def` 65。
- 完整性现状：`article_category` 53 行对应 56 条内容（部分内容无分类，符合设计）；`media_items` / `login_locks` / `wx_users` 为 0 行空表。
- 校验工具：`baseline/capture_baseline.py` 采集 DDL 摘要 `c600d9c5d9970afc` 与注释摘要，P6 重采对比。
- **未做**：孤儿行对账（`article_category` 指向不存在 articles、`attachment.owner_id` 悬空）—— 列为 P4 前置检查项，需只读 SQL 取证后再决定是否加 FK。
