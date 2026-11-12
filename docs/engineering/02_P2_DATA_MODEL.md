# P2 数据模型与读写路径报告（zzty）

> 依据《项目重构工程标准 V1.0》§2.3 / §2.5 / §2.8 / §4（P2）。数据源：实库 `rust/server/cms.db`、`baseline/schema_snapshot.json`、`schema_comment`（222 条中文注释）、`db.rs` 迁移数组。

## 1. 结构基线（实库只读采集，2026-11-12）

**18 表 / 204 列 / 25 索引 / 0 外键 / 0 触发器 / 0 视图 / 35 条已应用迁移**（`_migrations`，最新 `0035_articles_list_order`）。

| 分组 | 表 | 行数 | 角色 |
| --- | --- | ---: | --- |
| 统一内容模型 | `articles` | 56 | 11 个业务域的全部内容（宽表） |
| 内容关联 | `article_category` 53、`article_relation` 2、`attachment` 51、`category` 34 | — | 分类 / 内容互引 / 附件 / 分类字典 |
| 元数据 | `content_types` 11、`field_def` 65、`dictionary` 139、`site_settings` 13 | — | 类型定义 / 字段契约 / 通用字典 / 站点配置 |
| 身份与权限 | `users` 3、`wx_users` 0、`api_keys` 59、`login_locks` 0 | — | 后台账号 / 小程序身份 / 机器令牌 / 登录锁定 |
| 可观测 | `audit_log` 1747、`events` 160、`_migrations` 35 | — | 请求审计 / 行为埋点 / 迁移版本 |
| 注释元数据 | `schema_comment` 222 | — | 本轮新增，全库中文注释 |
| 遗留 | `media_items` 0 | — | 旧 CMS 媒体库，v2 不再写入 |

**约束现状**：25 个索引中 5 个唯一约束值得注意 —— `uk_ac_primary ON article_category(article_id) WHERE is_primary=1`（保证每条内容最多一个主分类）、`uk_category_scope_code`、`uk_dictionary_catalog_code`、`uk_field_def`、`uk_wx_users_openid`。**实体间关系全部由应用层维护，数据库层 0 外键**：孤儿 `article_category` / `attachment` 无法被 DB 拦截。

## 2. 单一事实来源（SSOT）分析

| 业务事实 | 当前权威来源 | 派生/副本 | 判定 |
| --- | --- | --- | --- |
| 一条内容存在及其字段 | `articles`（`id` 主键） | `api_snapshot` 列表视图、官网/H5 渲染、MCP 查询结果 | ✅ 权威唯一 |
| 内容分类 | `article_category.is_primary=1` + `category` | `articles.ext_json` 里历史仍可能残留 `category` 键；`store.rs:423` 注释说已迁出 | ⚠️ 需一次性核对 `ext_json` 是否仍有副本 |
| 字段含义与校验 | `field_def`（65 行） | `zzty/schema.rs` 输出、`content_types.field_schema` JSON、`resources.rs TABLES` 列清单、`admin` 表单布局 | 🔴 **四套表示**，无生成关系 |
| 业务域清单 | `store.rs:29 KINDS`（12，含 asset） | `content_types` 表（11 行）、`schema.rs full_schema`、`zzclient.schema_merged()` | 🔴 **四处维护** |
| 官网模板 | `site_settings.web_home_template` | `webdist/template.json`（回退用）、后台本地状态 | ✅ 真源明确（有降级副本，可接受） |
| 权限码 | `perm.rs` 角色矩阵 | `admin/src/config/permissions.ts`（手工镜像）、`api_keys.scopes` | 🔴 双写 + 第三套 scope 目录 |
| 已发生操作 | `audit_log`（请求级） | `events`（业务埋点）、`ai_audit_log`（**表不存在**） | 🔴 审批审计链断裂，见 `01_P1` C1 |
| ID 生成 | `content_types.id_prefix` | `store.rs` `format!("{kind}_{id}")` 与 `zzcli.new_id()` | ⚠️ 两处实现，规则未显式契约化 |

## 3. 读写路径与事务边界（§2.8 核心）

**写入主链**（`zzty/store.rs:686-877`）：

```
POST /zb/api/v2/{kind}/{id}
  → schema::WritePlan（字段白名单/必填校验）
  → ① INSERT INTO articles … ON CONFLICT(id) DO UPDATE …
  → ② DELETE FROM article_category WHERE article_id = ?
  → ③ INSERT OR IGNORE INTO article_category …（主分类 + 附加分类）
  → ④ DELETE FROM attachment WHERE owner_id = ?
  → ⑤ INSERT INTO attachment …
  → 返回 ok
```

每一步都是独立 `db.execute(...).await?`（`store.rs:721, 778, 791, 818, 858, 868`），**`store.rs` 内无 `transaction` / `begin` / `commit`**（全文检索无匹配）。

**准确提交边界**：接口返回成功代表「上述 5 条 SQL 都各自提交成功」；中途任一步失败时，①②③ 已提交，④⑤ 未提交 → 内容存在但分类/附件被清空或残留旧版本，**没有回滚、没有补偿、没有重试记录**。`remove`（`store.rs:854-877`）同样是 4 条无事务 DELETE。

这违反 §2.8「一个 API 返回成功，不等于所有底层资源已经一致。必须说明成功响应代表的准确提交边界」，并触及 §3 一票否决项「关键状态不可恢复」。列为 P4 第一优先级修复（见 `ADR/ADR-0003`）。

**其他写路径**：
- `resources.rs` 通用网关直接 CRUD `articles`（列清单 `TABLES`），不走 `WritePlan`；
- `ai.rs:199, 265` 直接 INSERT / UPDATE `articles`；
- `zzmcp` 经 v2 写入；后台 SPA 经 `/api/{table}` 与 `/zb/api/v2/{kind}/{id}` 两条并存。
→ **同一张 `articles` 至少 4 个写入口，校验强度不同**。

**读路径**：`store.rs::list` 按 `kind/status/sort_order/updated_at` 走覆盖索引 `idx_articles_kind_status_sort_full`；分类筛选通过 `EXISTS (SELECT … article_category JOIN category)`（`store.rs:299, 333`）；官网/H5/小程序只读 `/zb/api/v2` GET。

## 4. 状态与生命周期（State Map 摘要）

| 状态 | 存储 | 转换 | 持久化/恢复 |
| --- | --- | --- | --- |
| 内容发布态 | `articles.status` | `draft` ⇄ `published`（无审批流、无状态机校验，任意字符串可写入） | 直接 UPDATE；无历史版本表 |
| AI 发布默认值 | `zzcli/zzmcp` 默认 `draft` | 显式 `--status published` 才上线 | — |
| v2 upsert 默认值 | `store.rs:702-705` `status` 为空时回落 **`published`** | 与 AI 侧 `draft` 默认相反 | 🔴 隐式默认不一致，需契约化 |
| API Key | `api_keys.revoked_at` / `expires_at` | 创建 → 使用 → 吊销 / 轮换 / 过期 | `last_used_at/ip` 记录；无版本历史 |
| 登录锁定 | `login_locks.fails` / `locked_until` | 失败 5 次锁 15 分钟；成功清零 | 落库，重启可恢复 ✅ |
| 会话失效 | `users.token_version` | 改密 / 踢下线 +1，JWT `tv` 比对 | 落库，多实例一致 ✅ |
| 模板配置 | `site_settings.web_home_template` | 后台 POST 覆盖式更新 | **无版本、无历史、无回滚**（§2.7 不达标） |
| 迁移版本 | `_migrations` | 只增不减，启动比对 | ✅ 35 条可追溯 |

## 5. 一致性风险登记

| 编号 | 风险 | 影响 | 建议（P4） |
| --- | --- | --- | --- |
| D1 | 写入无跨表事务 | 分类/附件丢失，不可恢复 | 单事务包裹 5 条 SQL；失败整体回滚 |
| D2 | 0 外键 | 孤儿关联行 | 加 FK 或定期孤儿对账脚本（先对账再决定加约束） |
| D3 | `status` 双默认值 | 未声明状态的内容可能被直接公开 | 统一默认 `draft`，在 `WritePlan` 显式声明 |
| D4 | 4 个写入口校验不一 | 脏字段 / 静默丢字段 | 收敛到 v2 单一写入服务，网关转发 |
| D5 | `site_settings` 无版本 | 模板改错无法回滚 | 加 `config_version` 历史表 + 回滚端点（§2.7） |
| D6 | `audit_log` 是否覆盖 v2 写操作待验证 | 关键操作可能无审计 | P4 前用运行证据闭环 |

## 6. P2 验收

- ✅ Schema / 索引 / 约束 / 迁移记录全部来自实库采集，附 `baseline/schema_snapshot.json`。
- ✅ 数据所有权、读写入口、提交边界逐项说明。
- ✅ 状态定义与转换列表化，标注 2 处语义不一致（D3、D5）。
- ⚠️ D6 为「待验证」，需在 P4 前实测；本阶段未改任何表结构与数据。
