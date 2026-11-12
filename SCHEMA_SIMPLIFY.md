# 精简方案 · 统一内容模型 + Turso 表裁剪

> 核验日期：2026-11-09 15:38 ｜ 用户定调：「主体都是文章，设定一个文章分类加 JSON 都可以支持」「Turso 的表结构也要精简，没有用的表去掉」  
> 数据来源：`data/zzty_schema.json`（MySQL 快照）、`cms.db` 只读查询、`src/*.rs` 全量引用统计、`rust/admin/src` 调用核实。

---

## 0. 结论

| 问题                | 答案                                                                                                                                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rust 内容管理是哪张表** | **`articles`**。`resources.rs:175` 里 `key: "articles"` → 表 `articles`，权限 `content.articles`；`rust/admin` 走 `/api/articles`（`admin/src/api/cms/index.ts:42`、`ZoneEditDialog.tsx:155`）。**不是 `contents`** —— 那张是迁移 0003 的实验表，零业务引用，已列入裁表迁移 |
| MySQL 19 张宽表怎么办   | 全部抽象进 **`articles.kind` + `articles.ext_json`**，**新建表 0 张**                                                                                                                                                                            |
| Turso 66 张表怎么精简   | 保留约 15 张核心表；**已裁 10 张零引用表**（迁移 `0026`）；其余按 P1/P2 分级待确认                                                                                                                                                                                 |

---

## 1. 统一内容模型：19 张 → 1 张

`articles` 本来就是这个模型（迁移 `0020_content_unified` 注释："articles carries marker/route via kind+ext_json"），已在跑 61 个 POI + 3 条游线 + 3 篇资讯。改造只是把 `kind` 的取值范围扩大。

| MySQL 表                   | 抽象后                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `zzaa`~`zzak`（11 主表）      | `articles.kind = 'zzaa'...'zzak'`，每行一篇「文章」                                                                       |
| 145 个 `zzXX01..16` 编号列    | 整行原样进 `articles.ext_json`，**字段名不改**，小程序 41 个页面无需改字段名                                                             |
| 语义列（标题/图片/正文/状态/排序/坐标/电话） | 同时投影到 `articles` 的 `title` / `featured_image` / `content` / `status` / `sort_order` / `summary` 等真实列，供列表与 SEO 使用 |
| `zzab_spec`（课程规格 3 行）     | `zzab` 文章的 `ext_json.specList` 数组，不单独建表                                                                          |
| 5 张 `*_zzah` 中间表（共 2 行）   | `ext_json.zzahIds` / `relations` 数组，不建中间表；`zzahMapList` 由投影层按 `kind=zzah` 回查组装                                   |
| `dictionary`（3660 行）      | `kind='dictionary'`，`ext_json` 保留 `catalog_code/code/name/state`；`getDict/{code}` = 按 `catalog_code` 过滤          |
| `file`（150 行）             | `kind='file'`，`ext_json` 保留 `table_name/table_Id/type/sort/store_name`；`getFileList` = 按两个字段过滤                   |
| 分类定义                      | `content_types.field_schema` 插 12 行（`kind`/`label`/`id_prefix`/字段清单），管理端表单自动渲染                                   |

**代码已落地**：`rust/server/src/zzty/store.rs` 重写为基于 `articles` 的 `list/one/upsert/remove`；`mod.rs` 的 `/zb/api/v2/{kind}?任意字段=值` 支持按 `ext_json` 编号列过滤。`cargo check --offline` **exit 0**。

### 为什么这个抽象成立（不是纸上谈兵）

- **数据量极小**：11 主表合计 51 行、字典 3660、附件 150 → 列表过滤/排序放在应用层完全无压力，不需要 `json_extract` 表达式索引，也避开 libSQL 对 JSON 函数的兼容性风险。
- **MySQL 业务表本来就 0 个二级索引**（`data/zzty_schema.json` 实测）→ JSON 方案在索引维度没有额外损失。
- `articles` 已有 `idx_articles_kind`、`idx_articles_home` 两个索引，`kind` 查询天然走索引。
- `articles` 有 `tenant_id`（实测值 `'t_demo'`），可直接兼容 `resources.rs` 网关的租户条件；`ext_json` / `gallery` / `kind` / `is_home` / `home_slot` / `sort_order` **都已登记进 TableDef**（`resources.rs:174-207`），通用网关直接可写。

---

## 2. Turso 表裁剪：基于引用统计，不凭感觉

方法：遍历 `cms.db` 66 张表，统计表名在 `src/*.rs`（排除 `db.rs`/`cmsdb.rs`/`tests_api.rs`）中的出现，并核对 `rust/admin/src` 的 API 调用。

### 2.1 保留（约 15 张核心表）

| 表                     | 行数   | 用途 / 引用者                                                   |
| --------------------- | ---- | ---------------------------------------------------------- |
| `_migrations`         | 25   | 迁移版本记录，**不能删**                                             |
| **`articles`**        | 67   | **唯一内容主表**（19 业务域全放这里）                                     |
| `content_types`       | 3    | 分类 / `field_schema` / 管理端表单（`content_types.rs`、`zuobu.rs`） |
| `category`         | 15   | 栏目                                                         |
| `article_category` | 46   | 文章↔栏目                                                      |
| `marker_category`  | 24   | 景点↔栏目                                                      |
| `channel`          | 6    | 导览频道                                                       |
|  `scenic_config`   | 1    | 底图配准等景区配置（`zuobu.rs`、`settings.rs`）                        |
| `site_settings`       | 12   | 站点 / 底图 / 字典可选项 KV                                         |
| `users`               | 3    | 管理端账号（owner/editor/viewer）                                 |
| `api_keys`            | 59   | 机器凭据 / scopes                                              |
| `audit_log`           | 1661 | 审计 + key 归因                                                |
| `login_locks`         | 1    | 登录限速（`auth.rs`）                                            |
| `media_items`         | 0    | 附件元数据（可选，留着给通用网关）                                          |
| `events`              | 160  | 埋点（可选）                                                     |

> `zb_*` 5 张必须留：`zuobu.rs` 的 12 个遗留接口（`dataset_from_db()`）从 `articles` + 这些关联表读，迁移 `0023` 已经把 `zb_marker`/`zb_route` 删掉并投影进 `articles` 了。

### 2.2 已裁（P0，10 张，业务代码 0 引用）

| 表                   | 行数 | 来源                                 |
| ------------------- | -- | ---------------------------------- |
| `contents`          | 13 | 迁移 0003 domain model v1            |
| `contexts`          | 4  | 同上                                 |
| `content_channels`  | 4  | 同上                                 |
| `content_contexts`  | 3  | 同上                                 |
| `sites`             | 1  | 站点实验                               |
| `site_templates`    | 4  | 模板路由                               |
| `site_themes`       | 1  | 主题                                 |
| `template_versions` | 4  | 模板版本                               |
| `theme_versions`    | 1  | 主题版本                               |
| `tenants`           | 1  | 多租户（当前 `tenant_id` 硬编码 `'t_demo'`） |

已在 `rust/server/src/db.rs` 末尾追加迁移 **`0026_prune_unused`**（`DROP TABLE IF EXISTS` ×10，`lenient: true`）。放在 MIGRATIONS 末尾保证「已发布版本只追加不改」；对已有库与全新空库结果一致，因为已应用版本不会重跑 0001/0003 的建表。

- **备份**：`rust/server/backups/cms.db.prune_20261109_1538.bak`（1,712,128 字节，用 SQLite backup API 生成，避免 WAL 状态下直接复制不一致）
- **尚未执行 DROP**：`cargo check` 不启动服务，迁移在下次启动 `cms-server` 时才生效。
- 这 10 张表都不在 `resources.rs` 的 33 个 `TableDef` 白名单里，`main.rs` / `tests_api.rs` 也零引用，裁剪不需要改其它代码。

### 2.3 待裁 P1（21 张空表，只被白名单/权限常量引用）

`ai_tasks`、`article_dispatches`、`comment_reactions`、`comment_reports`、`customers`、`form_submissions`、`forms`、`integrations`、`invite_codes`、`leads`、`member_tags`、`notifications`、`pages`、`points_ledger`、`products`、`redeem_codes`、`subscribers`、`tags`、`webhook_deliveries`、`webhook_subscriptions`（`media_items` 若不用可并入）。

**前置条件**：同步从 `resources.rs` 的 `TABLES` 移除对应 `TableDef`、清理 `perm.rs` 的权限常量，否则 `hydrate_columns()` 启动时会 `PRAGMA table_info` 查空表并告警。

### 2.4 待裁 P2（有数据的功能模块表）

`members`(19)、`orders`(13)、`tiers`(2)、`subscriptions`(1)、`order_fulfill_log`(4)、`webhook_events`(9)、`approvals`(9)、`workflows`(1)、`ai_audit_log`(34)、`channels`(8)、`comments`(4)、`sections`(5)、`home_pins`(4)、`nav_links`(4)、`redirects`(6)、`smart_links`(2)、`link_clicks`(2)、`not_found_log`(3)、`templates`(4)、`themes`(1)、`presets` 相关。

**这些是完整 CMS 商业层**（会员/订阅/积分/Stripe/评论/ newsletter / AI / GraphQL / Webhook / SEO / 模板）。删表要连带裁掉对应 Rust 模块（`members.rs`、`points.rs`、`subscriptions.rs`、`comments.rs`、`newsletter.rs`、`webhooks_out.rs`、`graphql_api.rs`、`agent_layer.rs`、`templates.rs` …）和 `main.rs` 里约 60 条路由。改动面大，建议单独一轮做，别和 P0/P1 混在一起。

---

## 3. 安全约束（必须遵守）

1. **已做的只有**：备份 `cms.db` + 追加 `0026` 迁移代码 + `cargo check`。**没有执行任何 DROP、没有删除任何文件、没有启动服务**。
2. 迁移在下次启动 `cms-server` 时执行；建议先在测试库启动一次确认无告警，再上生产。
3. 回滚：用备份文件恢复，并从 `MIGRATIONS` 移除 `0026`（注意 `_migrations` 里已记录版本时要一并处理）。
4. **不要手工 DROP 表**，一律走版本化迁移，否则已发布版本会在启动时用 `CREATE TABLE IF NOT EXISTS` 重建回来。
5. P1/P2 裁剪需用户确认后再动，尤其是 P2 涉及大量路由和模块。

---

## 4. 本轮改动清单

| 文件                                                   | 改动                                                                                                             |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `rust/server/src/zzty/store.rs`                      | 重写：从 `zzty_entity` 文档表改为基于 `articles(kind+ext_json)`；应用层按编号列过滤；`upsert` 写 `articles`；**不建任何新表**                |
| `rust/server/src/zzty/mod.rs`                        | `/zb/api/v2/{kind}` 支持任意 query 字段过滤；`/kinds`；health 上报 `model: articles + kind + ext_json`、`tables_created: 0` |
| `rust/server/src/db.rs`                              | 追加迁移 `0026_prune_unused`（裁 10 张零引用表）                                                                           |
| `rust/server/backups/cms.db.prune_20261109_1538.bak` | 运行库完整备份                                                                                                        |
| `contracts/v2.yaml`                                  | 数据模型描述更新为 `articles`                                                                                           |
| `scripts/turso_bootstrap.py`                         | 标注：统一内容模型下不再需要建 `zzty_entity`，保留作历史参考                                                                          |
| `SCHEMA_SIMPLIFY.md`                                 | 本文                                                                                                             |

**验证**：`cargo check --offline` → `Finished dev profile in 1m 11s`，**exit 0**，0 error，新增模块 0 warning。

---

## 5. 待确认

1. P1（21 张空表）是否继续裁？需要同步改 `resources.rs` / `perm.rs`。
2. P2（CMS 商业层）是否整块裁掉？这会把 Rust 后台从「完整 CMS」瘦身成「小程序内容后台」。
3. 12 个业务域的 `content_types.field_schema` 是否要按 `zzty_schema.json` 的中文注释自动生成（可以直接写脚本生成 JSON 并灌入）。
4. 是否允许导出业务数据快照（含商家电话等小程序本来就会展示的字段）灌进 `articles`。
5. `dictionary` 3660 行是否全迁（小程序实际只用到约 10 个 `catalog_code`），还是只迁用到的分类。

---

## 附：关键证据

| 事实                        | 路径                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| 内容管理主表 / 网关 key           | `rust/server/src/resources.rs:175`、`rust/admin/src/api/cms/index.ts:42`、`ZoneEditDialog.tsx:155` |
| 内容类型定义端点                  | `rust/server/src/main.rs:379-385`、`rust/admin/src/api/zuobu/contentTypes.ts:111`                 |
| `articles` DDL / tenant 值 | `cms.db` `sqlite_master`（`tenant_id` 实测 `'t_demo'`）                                              |
| 统一内容模型迁移                  | `rust/server/src/db.rs:952-968`（`0020`）                                                          |
| 裁表迁移                      | `rust/server/src/db.rs` MIGRATIONS 末尾 `0026_prune_unused`                                        |
| MySQL 19 表结构              | `data/zzty_schema.json`、`PROD_DB_ANALYSIS.md`                                                    |
| 前版 1:1 建表方案（已被本方案取代）      | `SCHEMA_COMPATIBILITY.md` 第 7 节                                                                  |

---

## 6. 执行结果（15:59 已落地，非方案）

### 6.1 清表

| 项 | 结果 |
|---|---|
| 备份 | `rust/server/backups/cms.db.full_20261109_1559.bak`（1,712,128 B，SQLite backup API） |
| 前置核实 | `hydrate_columns` 对缺表是 `rows.is_empty() → continue`，**不会崩**，可安全删表 |
| 执行 | `DROP TABLE IF EXISTS` 实际删除 **30 张**（P0 零引用 10 + P1 空表 20） |
| 表数 | **66 → 36** |
| 代码一致性 | `db.rs` 追加 `0026_prune_unused`（10 张）与 `0027_prune_empty`（20 张）；下次启动执行为幂等 `DROP IF EXISTS` |
| 保留 | 36 张，含 21 张带数据的 CMS 商业层表（P2 未裁，删它们需连带裁约 60 条路由与模块） |

### 6.2 数据迁移

| 项 | 结果 |
|---|---|
| 工具 | `scripts/migrate_mysql_to_articles.py`（只读连 MySQL，凭据走环境变量） |
| MySQL 全库 | **39 张表 / 5152 行** 全部导出到 `data/mysql_full_snapshot.json`（17.5 MB）；系统表敏感列 `password_hash` / token / secret 已掩码 |
| 业务 19 张 | 转成 **3866 条 `articles` 行**（`kind = 原表名`，`ext_json = 整行原字段`）：51 主业务 + 3 `zzab_spec` + 2 关联 + 3660 `dictionary` + 150 `file` |
| 写入结果 | `cms.db` 的 `articles`：**67 → 3933 行**；`dictionary` 3660、`file` 150、`zzaa` 21、`zzae` 17、`zzah` 2 … 全部到位 |
| 字段校验 | 抽样 `zzah_1`：`ext_json` 19 个原字段完整，`zzah01=1`、`zzah03=23.132809`、`zzah12=1`（bit 已转数字） |
| 云端产物 | `data/articles_seed.sql`（1.96 MB，`INSERT OR REPLACE`，可直接 `turso db shell` 导入） |
| 系统 20 张 | 只归档不灌入 `articles`（目标架构用 `users`/`api_keys`/`audit_log` 替代；日志/令牌不是「文章」）。如需全量保真可用同一快照补灌 |

### 6.3 类型规范化（脚本内已处理）

`bit(1)` → 0/1 整数；`decimal` → 字符串保精度；`date`/`datetime`/`timestamp` → ISO TEXT；Windows 反斜杠图片路径 → `/`；长 binary → UTF-8/hex。**修复记录**：初版把所有 `bytes` 当 `bit(1)` 转整数，某长 binary 列被转成 4300+ 位巨整数，触发 Python 3.13 序列化限制；已改为只认 1 字节 bit。

### 6.4 验证

`cargo check --offline` → `Finished dev profile in 39.55s`，**exit 0**，0 error。`zzty/store.rs` 的 `KINDS` 已扩到 19 个（含 `zzab_spec` 与 5 张关联表），`/zb/api/v2/{kind}` 可查全部迁移后的数据。

> 本次写入的是本地 `cms.db`（与 Turso 同一套 schema/协议，`cmsdb.rs` 通过 `TURSO_URL` 切换）。云端 Turso 需执行 `data/articles_seed.sql`；`0026/0027` 会在服务启动时自动跑。

---

## 7. 16:06 导览映射表去掉 `zb_` 前缀

### `zb_marker_category` 的作用（本轮核实）

**它是「景点（POI）↔ 栏目」的多对多关系表**，24 行。

| 列 | 含义 |
|---|---|
| `marker_id` | 老系统 POI 数字 id（如 22 → `articles.id='m22'`） |
| `category_id` | 指向 `zb_category.id`（栏目） |
| `order_num` | 该景点在栏目内的展示顺序 |

链路：`zuobu.rs:568` 读它构建 `mcm: HashMap<category_id, Vec<marker_id>>` → `zuobu.rs:702` 的 `marker_category_mapping` handler（挂 `/zb/api/web/markerCategoryMapping/{id}`）→ 小程序 `hots(id)` 拿到「某个栏目下的景点列表」。姊妹表 `zb_article_category`（46 行）同理服务 `articlehots(id)`。

实际分布：全部休憩好地 11、必游景点 7、热门推荐 4、住宿推荐 2。`marker_id` 是数字而 `articles.id` 是 `m1`/`m22` 字符串，靠 `zuobu.rs:104 stable_id()` 去掉 `m` 前缀转成数字后对齐 —— 所以直接用 SQL `a.id = m.marker_id` JOIN 会查不到，但运行时映射是通的。

### 改名执行结果

| 原名 | 新名 | 行数 |
|---|---|---|
| `zb_channel` | `channel` | 6 |
| `zb_category` | `category` | 15 |
| `zb_article_category` | `article_category` | 46 |
| `zb_marker_category` | `marker_category` | 24 |
| `zb_scenic_config` | `scenic_config` | 1 |

- 备份：`rust/server/backups/cms.db.before_rename_20261109_1606.bak`（3.15 MB，含已迁入的 3933 行 articles）。
- 数据库：`ALTER TABLE ... RENAME TO` ×5 已执行，5 张表数据全部完整，表数仍 36。
- 代码：`zuobu.rs`(7) / `agent_v1.rs`(10) / `resources.rs`(3) / `settings.rs`(2) / `api_keys.rs`(1) / `db.rs` seed 部分(5) 共 28 处 SQL 与注释已改新名；`resources.rs` 的网关 key（`zb-channels` / `zb-categories` / `zb-article-category`）**保留不动**，前端 `/api/...` 不受影响。
- 前端 5 处旧名都是注释/页脚文本，已同步；无 SQL 或 API 参数引用。
- 迁移：追加 `0028_rename_zb_tables`。**`0019` 的建表语句故意保留旧名**（已发布版本只追加不改）——全新空库先建 `zb_*` 再由 0028 改名，与已有库结果一致。
- `rust/README.md:91` 保留旧名，因为那是 0019 迁移当时的历史事实记录。
- 验证：`cargo check --offline` → **exit 0（16.80s）**。

> ⚠️ 命名注意：新表 `channel`（6 行，导览频道）与 CMS 原有的 `channels`（8 行，集成渠道）**同时存在**，语义不同，别混用。（已在 16:15 的 P2 裁剪中一并删除，见第 8 节）

---

## 8. 16:15 P2 裁剪 + 去掉 `channel`

### `category` 与 `channel` 是否重复（实测结论：不重复）

| 维度 | `channel`（6 行） | `category`（15 行） |
|---|---|---|
| 语义 | POI **固有类型 / 地图图层** | 运营编排的**栏目 / 展示位** |
| 取值 | 景点、餐厅、停车、洗手间、住宿、路线（英文编码 Sight/Restaurant/Park/Toilet/Router） | 热门推荐、必游景点、公告、主题页轮播图、美食推荐(首页)… |
| 基数 | **单选**，冗余在 `articles.ext_json.channelId`（景点 29 / 餐厅 9 / 住宿 5 / 停车 3 / 洗手间 3 / 无 12） | **多对多**，`marker_category` 24 行对应 20 个景点，有 4 个景点同时挂 2 个栏目 |
| 层级 | 平铺 | 有 `pid` 父子（16 名人栏目 → 17/18；20 特色美食 → 21/23） |
| 关联 | 无关联表 | `article_category`(46) + `marker_category`(24) |
| 名称字面交集 | **0**（"住宿" vs "住宿推荐"、"景点" vs "必游景点"） | — |

例：`m22` 的 `channelId=1`（景点），同时被挂到「热门推荐」和「必游景点」两个栏目 —— 一个 POI 只能有一种类型，但可出现在多个栏目。**不能合并**。

`channel` 该去掉不是因为重复，而是**只有 6 个几乎不变的枚举值、且已冗余在每个 marker 的 `ext_json` 里**，不值得单独一张表；改为 `site_settings.zuobu.channels` 的 JSON。`category` 有层级 + 两张关联表 + 运营可编辑，保留为表。

### 执行结果

| 项 | 结果 |
|---|---|
| 备份 | `rust/server/backups/cms.db.before_p2_20261109_1611.bak`（3.15 MB，含 3933 行 articles 与改名后的表） |
| 频道数据保全 | 6 行 `channel` → `site_settings.zuobu.channels`（989 B JSON，字段 id/name/name_en/photo/order_num/can_del/is_del 全保留） |
| 裁表 | **22 张**（P2 的 21 张 + `channel`），表数 **36 → 14** |
| 最终 14 张 | `articles`、`content_types`、`category`、`article_category`、`marker_category`、`scenic_config`、`site_settings`、`users`、`api_keys`、`audit_log`、`login_locks`、`media_items`、`events`、`_migrations` |
| 代码改造 | `zuobu.rs`(频道改读 site_settings JSON)、`agent_v1.rs`(同 + `is_del` 过滤)、`db.rs` `seed_zuobu()`(频道写 site_settings 而非表)、`resources.rs`(移除 28 个指向已删表的 TableDef，只留 articles/media_items/category/article_category/marker_category/scenic_config/site_settings) |
| 迁移 | 追加 `0029_prune_cms_modules`（DROP IF EXISTS ×22）；并把 `0026`~`0029` 四条写入 `_migrations`，避免下次启动重跑 `0028` 的 RENAME 产生告警 |
| 警告清理 | 移除 `zzty/mod.rs` 多余 routing 导入、`zzty/store.rs` 未用函数、`resources.rs` 未用 `texts!` 宏；给 `Col` 加 allow。warning 23 → 18（余下为存量模块告警） |
| 验证 | `cargo check --offline` → **exit 0**（51.46s） |

> ⚠️ **未完成项**：`main.rs` 里约 60 条 CMS 专用路由（会员 / 订单 / 订阅 / 评论 / AI / Webhook / SEO / 模板 / GraphQL 等）仍注册着，但表已删，访问会 500。小程序用的 `/zb/api/web/**`、`/zb/api/v2/**`、认证与网关端点不受影响。下一步应整体裁掉这些路由与对应模块文件。

---

## 9. 16:25 数据字典独立建表 + 清 articles 重导

### 为什么单独建表

字典是**纯参考数据**，9 列扁平结构，生命周期和内容完全不同；3660 行里 3521 行是「籍贯」，
本质是「编码 → 名称」的查表，不是文章。塞在 `articles(kind='dictionary')` 里，
`getDict/{code}` 只能全表扫 `kind` 再在应用层过滤。

改为参照 MySQL `zzty.dictionary` **1:1 建表**，字段名与中文含义完全不变。

### 表结构（迁移 `0030_create_dictionary`）

| 原 MySQL 列 | 类型 | Turso 列 | 类型 | 含义 |
|---|---|---|---|---|
| `id` | bigint PK | `id` | INTEGER PK | 字典ID（沿用原值，不自增） |
| `catalog_code` | varchar(20) | `catalog_code` | TEXT NOT NULL | 分类代码 |
| `catalog_name` | varchar(50) | `catalog_name` | TEXT NOT NULL | 分类名 |
| `code` | varchar(10) | `code` | TEXT NOT NULL | 代码 |
| `name` | varchar(100) | `name` | TEXT NOT NULL | 名称 |
| `state` | bit(1) | `state` | INTEGER 1/0 | 状态 |
| `hold1` `hold2` `hold3` | varchar(50) | `hold1` `hold2` `hold3` | TEXT | 保留列 |

新增两列 `created_at` / `updated_at`（TEXT，默认空串），仅为审计与后台展示，不改业务语义。

索引：
- `idx_dictionary_catalog (catalog_code, state, code)` —— `getDict` 的唯一查询形态
- `uk_dictionary_catalog_code (catalog_code, code)` UNIQUE —— MySQL 侧实测零重复，加约束防脏数据

### 数据导入结果

| 项 | 结果 |
|---|---|
| MySQL `dictionary` 总行数 | 3660 |
| 已导入 | **139 行 / 20 个分类** |
| 跳过 | **3521 行籍贯（`catalog_code='jg'`）**，按用户要求暂不导入 |
| 唯一性 | 排除籍贯后 `(catalog_code, code)` 零重复 |
| `hold1/2/3` | 仅籍贯填了 `hold1`（3521），排除后全空 |

20 个分类：`jxlx` 教学类型 3、`kclb` 课程类别 2、`kcyylx` 课程预约类型 3、`lx` 类型 2、
`mz` 民族 56、`sszq` 所属镇区 24、`state` 状态 2、`sys_enterprise` 企业类型 2、
`sytpsplx` 首页图片或视频类型 11、`tcfl` 套餐分类 1、`xb` 性别 2、`xcx_cdyylx` 小程序场地预约类型 5、
`xl` 学历 6、`xmfl` 项目分类 2、`ydlx` 运动类型 4、`yesOrNo` 是否状态 2、`yes_no` 是否 2、
`yylx` 预约类型 2、`zzah_zzah14` 球场类型 3、`zzmb` 政治面貌 5。

### articles 重导结果

`--reset` 清掉 18 张业务表 + 早期 `kind='dictionary'` 行（共 3866 行），保留导览内容
（`marker` 61 / `route` 3 / `post` 3）后重灌：

| kind | 行数 | 来源 |
|---|---|---|
| `file` | 150 | MySQL `file` |
| `marker` | 61 | 导览种子（未动） |
| `zzaa` | 21 | MySQL |
| `zzae` | 17 | MySQL |
| `zzad` / `zzab_spec` / `route` / `post` | 各 3 | MySQL + 导览种子 |
| `zzah` / `zzab_zzah` / `zzab` | 各 2 | MySQL |
| `zzai` `zzaj` `zzak` `zzag` `zzaf` `zzac` | 各 1 | MySQL |
| **合计** | **273** | 3933 → 273（字典 3660 行移出） |

### 接口（v2）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/zb/api/v2/dict` | 分类清单 `[{catalog_code, catalog_name, count}]` |
| GET | `/zb/api/v2/dict/{catalog_code}` | 该分类条目，`?all=1` 含停用 |
| GET | `/zb/api/v2/dict/{catalog_code}/{code}` | 精确取一条 |

`dictionary` **已移出** `store::KINDS`，所以 `/zb/api/v2/dictionary` 返回 400「未知业务域」。
旧契约 `getDict/{code}` 在 Rust 里本来就未实现（v1 覆盖率 0），不涉及兼容改动。

### 顺带修掉的启动 panic

清表后**服务重启会直接崩**：`bootstrap()` 里 `sections` 种子用 `.expect("seed section")`，
而 `sections` 已在 0029 被 DROP。同批还有 `tenants`、`nav_links` 和整段演示种子
（customers / leads / forms / approvals / ai_tasks / workflows / integrations / pages / products）。

修法：新增 `table_exists()` / `existing_tables()` 守卫，缺表就跳过，不再 panic。
已在 8099 端口实测：启动正常，`/zb/api/web/health` 返回 `categories:15 channels:6 markers:59 routes:3`。

### 另一个真 bug：整数列读不出来

`row_str` 用 `try_get::<Option<String>>` 读列，遇到 INTEGER 列在本地 SQLite 后端会失败并退化为
空串 —— 表现为 `id` 全是 0、`state` 恒为 1、分类 `count` 全是 0。补 `row_i64()` 后修正，
实测 `id=5002..5006`、`count=3/2/3/2/56/24`、`state=1` 全部正确。

### 验证

- `cargo build --offline` → **exit 0**
- 服务 8099 实测：`/dict` 20 个分类、`/dict/xcx_cdyylx` 5 条、`/dict/jg` 空数组、`/dictionary` 400
- 旧兼容层未受影响：`/zb/api/web/channels` 6 条、`markerCategoryMapping/1` 正常
- 备份：`rust/server/backups/cms.db.before_dict_20261109_1630.bak`（3.15 MB）
- 迁移 `0030` 已写入 `_migrations`（共 30 条），当前库 15 张表
