> ⚠️ **历史文档（2026-11-10 起部分失效）**
> 本文描述的「左步旅游」P1 导览兼容层 `/zb/api/web/**`、H5 移动版、模板站、
> 会员/媒体库/stats 等旧 CMS 能力已**整体退役并删除源码**：相关路由全部移除，
> 未知 `/zb/api/`、`/api/` 路径返回 404 JSON。当前有效契约见
> `contracts/v2.yaml` 与 `MINI_V2_REFACTOR.md`；后端启动口径见 `BACKEND_ADMIN.md`。
> 下文保留作历史设计记录，请勿据此配置反代或联调。

# 后端模块与 API 清单

> 基础路径：`http://localhost:8088`
> 统一请求头：`Authorization: Bearer <token>`、`Content-Type: application/json`
> 统一响应：成功 `{ "ok": true, "data": ..., "total"?: n }`；失败 `{ "ok": false, "error": "..." }`（HTTP 4xx/429）

---

## 模块与职责

| 文件 | 路由/能力 | 完成度 |
|------|-----------|--------|
| `auth.rs` | 登录、当前用户、改密、JWT、限速 | ✅ |
| `perm.rs` | 角色矩阵、通配匹配 | ✅ |
| `resources.rs` | 统一资源网关（11 张表 CRUD） | ✅ |
| `ai.rs` | AI 能力执行器 + 审计 | ✅ |
| `approvals`（resources.rs `decide`） | 审批裁决 | ✅ |
| `automation.rs` | 事件触发 + 工作流执行 + 插件清单 | ✅ |
| `scheduler.rs` | 后台定时调度 | ✅ |
| `oauth.rs` | OAuth2 授权码流 | ✅ |
| `team.rs` | 成员管理 | ✅ |
| `public_forms.rs` | 匿名表单收集 | ✅ |
| `notify.rs` | 企微 Webhook 推送 | ✅ |
| `cmsdb.rs` | SQLite / Turso 抽象 | ✅ |

---

## 接口清单

### 系统
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/healthz` | 健康检查（返回 phase/status） |

### 认证
| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| POST | `/api/auth/login` | 公开 | 登录，返回 `token` + `user` |
| GET | `/api/user/me` | 登录 | 当前用户 + 实时权限集 `permissions` |
| POST | `/api/me/password` | 登录 | 修改自身密码（≥8 位、不能与旧密码相同） |

### 统一资源网关（白名单表）
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/{table}` | 列表（支持 `?col=value` 白名单列等值过滤，按 `updated_at` 倒序） |
| POST | `/api/{table}` | 创建 |
| GET | `/api/{table}/{id}` | 读取单条 |
| PUT | `/api/{table}/{id}` | 更新 |
| DELETE | `/api/{table}/{id}` | 删除 |

可用 `{table}` 与权限前缀：

| table key | 表 | 读权限前缀 |
|-----------|----|-----------|
| `articles` | articles | `content.articles` |
| `pages` | pages | `content.pages` |
| `products` | products | `content.products` |
| `media` | media_items | `content.media`（上传/删除为独立码） |
| `customers` | customers | `business.customers` |
| `leads` | leads | `business.leads` |
| `forms` | forms | `business.forms` |
| `approvals` | approvals | `ai.approvals`（写收敛到裁决权） |
| `ai-tasks` | ai_tasks | `ai.tasks` |
| `workflows` | workflows | `automation.workflows`（启停为独立码） |
| `integrations` | integrations | `automation.integrations`（OAuth 凭证为 Secret 掩码） |

> 写动作的权限：默认 `.create/.update/.delete`；特殊语义动作由 `TableDef` 的 `create_perm/update_perm/delete_perm` 覆盖（如 `media.upload`、`ai.approvals.decide`、`automation.workflows.toggle`、`team.roles.manage`）。

### 审批
| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| POST | `/api/approvals/{id}/decide` | `ai.approvals.decide` | 裁决 `approved`/`rejected`；幂等；批准后执行 payload 携带动作（如发布文章）；写审计 + 推送结果 |

### 团队
| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| GET | `/api/team/users` | `team.users.view` | 成员列表 |
| POST | `/api/team/users` | `team.users.invite` | 邀请成员（初始密码 `demo1234`，强制改密） |
| PUT | `/api/team/users/{id}` | `team.users.invite` | 变更角色/昵称/启停（防自锁死） |

### AI
| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| POST | `/api/ai/invoke` | 登录 | 调用能力：`content.articles.draft/publish`、`content.seo.optimize`、`content.translate`；无码可升级则转审批（返回 `needs_approval`） |
| GET | `/api/ai/audit` | `ai.tasks.view` | 审计流水（支持 `?decision=`/`?capability=` 过滤） |

### 自动化
| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| POST | `/api/automation/trigger` | `automation.workflows.toggle` | 事件入口，匹配 `enabled` 且 `event` 相符的工作流并执行 |
| GET | `/api/plugins` | 登录 | 对外能力清单（与 AI 同源链路） |

### 公开收集（匿名）
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/public/forms/{id}` | 读取已发布表单标题/描述（用于公开页） |
| POST | `/api/public/forms/{id}/submit` | 提交：`{name, phone?, interest?, note?}`；落 `form_submissions`、计数 +1、有手机号则建线索（同表单同号去重） |

### OAuth2
| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| GET | `/api/integrations/{id}/oauth/start` | `automation.integrations.toggle` | 返回三方授权 URL + state |
| GET | `/api/integrations/{id}/oauth/status` | `automation.integrations.view` | 是否已授权 |
| GET | `/api/integrations/oauth/callback` | 公开（匿名） | 三方回调：校验 state → code 换 token → 存库 → 302 回前端 |

---

## 测试覆盖

- **单元测试**：`perm`（通配/角色矩阵）、`cmsdb`（行解析/值解析）、`scheduler`（窗口计算 + 同窗口不重复触发）。
- **集成测试**（`tests_api.rs`，对 `build_router` 直接发请求，无需起端口）：
  - 登录成功 + `/me` 返回权限
  - 密码错误 5 次 → 第 6 次 429 锁定
  - Editor 不能邀请成员、Owner 可以、受邀者强制改密
  - 发布审批闭环：Editor 触发转审批 → Owner 批准 → 文章变 `published`
  - 公开表单提交建线索 + 同号去重

> 运行：`cd server && cargo test`

---

## API Key / CLI / MCP 写入通道（2026-11-07 新增）

后台「设置 → API Key」签发的机器凭据，供 CLI 与本地 stdio MCP server 使用。
**不是**出站第三方凭据（`integrations.api_key` 是另一回事）。

### 凭据与鉴权

- 格式 `zbpat_<8位 id>_<40位 base64url>`；库里只存 SHA-256 摘要，明文仅在创建 / 轮换响应中出现一次。
- 复用 `Authorization: Bearer <key>`；`Auth` 提取器按前缀分流，JWT 路径行为不变。
- 有效期 1–365 天，不允许永不过期；撤销 / 轮换后下一请求即 401；改密会撤销该账号名下全部 key。
- 合成 Claims 沿用绑定用户身份，但 `ensure()` 对 key **只按 scopes 判权**，不继承 role 的 `*`。
- 按 `key_id` 进程内限流 300 次 / 60 秒；`audit_log.key_id` 记录「哪把 key 做了什么」。

### Key 管理（仅账号登录，`require_jwt()` 显式拦 key）

| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| GET | `/api/api-keys/scopes` | 登录 | scope 目录 + 有效期上下限（后台表单真源） |
| GET | `/api/api-keys` | `api.keys.manage` | 列表；永不返回明文或摘要；含 status / daysLeft / lastUsedAt |
| POST | `/api/api-keys` | `api.keys.manage` | `{name, scopes, expiresInDays}`；返回 `token` 一次 |
| POST | `/api/api-keys/{id}/rotate` | `api.keys.manage` | 撤旧签新，返回新明文与 `rotatedFrom` |
| POST | `/api/api-keys/{id}/revoke` | `api.keys.manage` | 撤销立即生效 |
| POST | `/api/api-keys/revoke-all` | 登录 | 撤销当前账号名下全部 key |

scope 码表：`content.read` / `content.write` / `media.write` / `taxonomy.write` / `settings.read` / `settings.write`（后者默认不勾选）。创建时校验 `scopes ⊆ 创建者自身权限`，防 scope 提升。

### Agent 写入面 `/api/agent/v1/*`（把前端多步打包下沉到后端）

| 方法 | 路径 | 需要的 scope | 说明 |
|------|------|--------------|------|
| GET | `/whoami` | 任意有效凭据 | key 名称 / scopes / 过期时间 / 剩余天数 |
| GET | `/schema?kind=marker` | 任意有效凭据 | 字段契约：必填、root/ext、坐标框、频道与栏目 |
| POST | `/articles` | `content.write` | 创建，默认 `status=published`；`clientToken` 幂等；返回 `h5Visible` 与 `warnings` |
| PATCH | `/articles/{id}` | `content.write` | 局部更新 / 发布 / 下线，同样支持幂等 |
| GET | `/articles` | `content.read` | 列表，含 H5 可见性判定 |
| POST | `/media` | `media.write` | 复用 `upload::upload`，multipart 字段名 `file`，返回 `url` |
| GET | `/config` | `content.read` / `settings.read` | 景区配置 + 站点设置 + 内容类型定义 |
| PUT | `/config` | `settings.write` | 按段写；复用既有 handler，不复制业务规则 |

约定：payload 用平铺 camelCase（后端负责 `extJson` / `gallery` 形状与 `article_category` 映射）；幂等令牌放独立 `api_idempotency` 表，**不给 articles 加列**（`hydrate_columns` 会把 PRAGMA 新列自动纳入网关可写白名单）。H5 只读契约 `/zb/api/web/**` 是裸 JSON、只返回 `status='published'` 内容、3 秒 TTL。

**首页露出**（2026-11-07）：`GET /zb/api/web/homeArticles` 只返回 `status='published' AND is_home=1` 的真实资讯文章，按 `home_slot`（hero → news → 其它）、`sort_order`、`updated_at DESC` 排序，最多 12 条；地图数据集里只有 `article_id`、没有正文的历史占位条目一概不进入。后台编辑器的「首页展示 / 首页区块」（`isHome` / `homeSlot`）就是这个开关，取消勾选后首页立即不再露出。H5 首页改读此端点，空结果才回退到公告栏目且同样过滤 `placeholder`；资讯列表页也一律不渲染占位条目，因此不会再出现「公告 · 01 / 原文待补录」。

### 对外声明与工具

- `/agent.json` 的 capabilities 含写能力（`auth: "api_key"` + scopes）；`/llms.txt` 的 Limits 改为「写入需 API Key，审批/支付/账号管理仍不对 Agent 开放」。
- CLI：`rust/cli/zbcli.py`（共用 `zbclient.py`），key 只从 `ZB_API_KEY` / `~/.config/zbcli/config.json` 读，不进 argv。
- MCP：`rust/mcp/zbmcp.py`（官方 `mcp` SDK，stdio，11 个 `zb_*` 工具），复用同一客户端层；注册 `~/.workbuddy/mcp.json` 需用户明确确认，仓库只提供 `mcp.example.json`。
- 验证脚本：`server/_verify_apikey.py`、`server/_verify_agent_v1.py`、`cli/_verify_cli.py`、`mcp/_verify_mcp.py`、`web/_verify_p2_ui.mjs`。
