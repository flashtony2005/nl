# P1 源码分析报告（zzty）

> 依据《项目重构工程标准 V1.0》§2.1 / §2.2 / §2.4 / §4（P1）。所有结论标注文件与符号；无法证实的标为「待验证」。

## 1. 模块职责与依赖方向

`rust/server/src/` 共 24 个 `.rs`，入口 `main.rs` 用 `mod` 声明 20 个顶层模块 + `zzty` 子模块（`main.rs:21-41`）。分层如下：

| 层 | 模块 | 输入 → 输出 / 核心职责 | 明确不负责 | 证据 |
| --- | --- | --- | --- | --- |
| 入口 | `main.rs` | 组装 Router、绑定端口、加载 .env、SPA 回退 | 业务规则 | `main.rs:183-240, 340-390` |
| 横切 | `security.rs` / `static_cache.rs` / `audit.rs` | 安全头、Cache-Control、审计与 `X-Request-Id` | 业务写库 | `audit.rs:40-100`；`main.rs:234-240` |
| 认证授权 | `auth.rs` / `perm.rs` / `api_keys.rs` | 登录、JWT、角色矩阵、PAT 生命周期 | 内容存储 | `auth.rs:92-110, 244-263`；`perm.rs:78-92` |
| 数据底座 | `db.rs` / `cmsdb.rs` / `state.rs` / `error.rs` | 迁移、种子、SQLite/Turso 双后端、`AppState`、响应信封 | HTTP 路由 | `db.rs:35-41, 16-28` |
| 通用网关 | `resources.rs` / `team.rs` / `content_types.rs` | 白名单表 CRUD、团队成员、内容类型元数据 | v2 业务域 | `resources.rs:169+ TABLES` |
| 文件 | `upload.rs` / `files.rs` | multipart 上传、`/file/api/download` 读 | 业务语义 | `upload.rs:203-249` |
| 配置 | `settings.rs` | 站点/上传/地图运行配置 | DB 迁移 | `settings.rs:1-12` |
| 遗留链路 | `ai.rs` / `notify.rs` | AI capability 执行、企微 webhook 通知 | 见 C1 风险 | `ai.rs:150, 199, 265` |
| v2 业务域 | `zzty/mod.rs` `store.rs` `schema.rs` `admin.rs` `dict.rs` | `/zb/api/v2` 读写、统一内容模型、字段元数据、字典 | 认证实现 | `zzty/mod.rs:77-111`；`store.rs:686-877` |

**依赖方向**：`main → 横切/认证/网关/zzty → 数据底座`；`zzty/* → cmsdb/db → 实库`。未发现反向依赖（数据底座不引用路由层）。`#[cfg(test)]` 断言分布在 `auth.rs` / `perm.rs` / `resources.rs` 等文件内。

## 2. 路由契约（现状全量）

管理侧（`main.rs:183-232`）：

```
POST /api/auth/login · /api/auth/wechat · /api/me/password · /api/me/profile
GET  /api/user/me · /api/api-keys · /api/api-keys/scopes · /api/admin/audit
POST /api/api-keys/revoke-all · /api/api-keys/{id}/revoke · /api/api-keys/{id}/rotate
GET|POST /api/{table} · GET|PUT|DELETE /api/{table}/{id}      ← resources.rs 白名单网关
GET|POST /api/team/users · PUT /api/team/users/{id}
POST /api/upload · /uploads/* · /content/* · /file/api/download/*
```

v2 业务域（`zzty/mod.rs:77-111`）：`/health` `/kinds` `/site_template` `/dict[/{code}[/{item}]]` `/categories/{scope}` `/attachments/{owner}` `/manage/*` `/schema[/{kind}]` `/fields/*` `/{kind}` `/{kind}/{id}`。

静态三端：`/site`、`/H5`、`/h5` 用 `ServeDir`（`main.rs:218-223`），其余路径由 `spa_fallback` 回退后台 SPA。**同一进程、同一份路由、两个端口**，无独立 BFF 层。

## 3. 关键执行链（追踪到函数级）

**A. 登录与鉴权**
`POST /api/auth/login` → `auth::login` → 查 `login_locks`（`auth.rs:128-155`，连续失败 5 次锁 15 分钟）→ argon2 校验 `users.password_hash` → 签发 JWT（载荷含 `sub/role/tenant/tv`）→ 每次请求的 `Auth` 提取器**回查 users** 比对 `status` 与 `token_version`（`auth.rs:244-263`）→ `perm::Role::perms()` 推导权限码。改密时 `token_version + 1`（`auth.rs:684-686`）使旧 token 全失效。

**B. v2 内容写入**
`zzty::admin_ok`（`zzty/mod.rs:46-60`）双门禁：`X-Admin-Token`（环境变量 `ZZTY_ADMIN_TOKEN`）或 `Authorization: Bearer` + 角色 owner/editor → `POST /zb/api/v2/{kind}/{id}` → `zzty::schema::WritePlan` 校验 → `store::upsert`（`store.rs:686+`）→ 依次 `INSERT articles ON CONFLICT` → `DELETE article_category` → `INSERT OR IGNORE article_category` → `DELETE attachment` → `INSERT attachment`。**逐条 `db.execute().await?`，无显式事务**（详见 `02_P2_DATA_MODEL.md`）。

**C. AI 发布链路**
`rust/zzmcp/zzmcp.py`（stdio MCP，14 工具）或 `zzcli.py` → `classify.py` 规则打分 → `zzquery.py` 查重/全文检索 → `zzclient.upsert_article`（`zzclient.py:294`）→ `POST /zb/api/v2/{kind}/{id}` → 链路 B。`zzclient` 鉴权优先 `X-Admin-Token`，否则自动登录换 JWT 并缓存。

**D. 官网 / H5 渲染**
`/site/` → `webdist/core.js` 先取 `/zb/api/v2/health` 做能力探测（`core.js:178-180`，`site_template` 标记决定是否请求模板端点）→ `site_template` + 各域列表 → `layouts.js` 渲染；`h5dist` 同构但按小程序首页区块顺序。`site_settings.web_home_template` 为官网模板唯一真源（`zzty/mod.rs:33, 137-192`）。

**E. 审计**
`audit::middleware`（`audit.rs:40-100`）对 `/api/` 写操作记录 `user_id / username / key_id / method / path / status / duration_ms / request_id / created_at`，并给响应加 `X-Request-Id`。**注意：`/zb/api/v2/**` 不在 `main.rs` 该中间件的路径判定描述内，是否覆盖 v2 写操作需实测确认（待验证）**。

## 4. 复杂度与风险清单（按 §2.10 优先删除）

| 编号 | 问题 | 证据 | 判定 |
| --- | --- | --- | --- |
| C1 | `resources.rs:675-730` 审批裁决链路 `def("approvals")` 与 `INSERT INTO ai_audit_log`；`approvals` / `ai_audit_log` **实库不存在**且不在 `TABLES` 白名单（白名单仅 `articles` / `media_items` / `category` / `article_category`，`resources.rs:172-271`） | 实库 `sqlite_master` 查询 + 白名单 | **死代码 + 不可达路径**；`tokio::spawn` 静默吞掉写审计失败（`resources.rs:716-721`），违反 §2.6 |
| C2 | `ai.rs:199, 265` 直接 `INSERT INTO articles` / `UPDATE articles SET status`，绕过 `store::upsert` 与 `schema::WritePlan` 校验 | 源码 | 第二套写入路径，字段校验不一致风险 |
| C3 | 字段清单三处维护：`resources.rs:169+ TABLES`、`store.rs:35 SELECT_COLS`、`field_def` 表 + `schema.rs` | 源码 + 实库 65 行 `field_def` | SSOT 违反（§2.3），`resources.rs:192-197` 注释自述「漏登记会静默丢弃字段」 |
| C4 | 类型真源四处：`store.rs:29 KINDS`（12 个含 `asset`）、`content_types` 表（11 行，无 asset）、`schema.rs:360-373 full_schema` 过滤 asset、`zzmcp/zzclient.py::schema_merged()` 客户端补 asset | 源码 + 实库 | 概念不统一，新增业务域要改 4 处 |
| C5 | `perm.rs` 与 `admin/src/config/permissions.ts:326-357` 手工镜像角色矩阵 | 双文件 | 双写易漂移，需契约测试固定 |
| C6 | `settings.rs:1-12` 仍称「左步景区运行配置」，读 `zuobu.json` / `zuobu.types.json`；`site_settings` 13 键中 4 个为 `zuobu.map.*` | 源码 + 实库 | 概念漂移（项目已是 zzty 真珠体育），配置真源不清 |
| C7 | 小程序 `zzty-mini/config/config.js:6` `DEV_HOST=http://127.0.0.1:8099/`，后端实际监听 8088/5188 | 配置 + 运行态 | 开发态配置漂移；`8099` 是历史联调端口 |
| C8 | `webdist/` / `h5dist/` 是手写 JS 产物直接放在 `server/` 下，无源码目录、无构建/压缩/类型检查 | 目录结构 | 与 `admin/dist` 构建产物混放，发布边界不清 |
| C9 | 根目录 17 个 `.md` + `rust/docs/` 45 个历史 `.html` 报告，无统一工程目录 | 目录结构 | 文档无 SSOT，A10 不达标 |
| C10 | `ai.rs::invoke`（`ai.rs:82`）在 `main.rs` 路由表中无挂载点 | `main.rs:183-232` | 待验证：需确认是否被 `run_capability` 间接调用；目前看是无对外入口的 handler |

## 5. P1 验收

- ✅ 模块职责、依赖方向、接口契约已列表化，全部带文件/符号位置。
- ✅ 五张系统地图见 `MAPS/`（Architecture / Data / Execution / State / Dependency）。
- ✅ 关键执行链 5 条追踪到函数与 SQL 级别。
- ⚠️ 标注 2 处「待验证」：v2 写操作是否进入审计中间件、`ai::invoke` 可达性。二者不影响 P3 设计，但需在 P4 前用运行证据闭环。
- ⚠️ 本阶段未修改任何源码（§2.12 增量原则）。
