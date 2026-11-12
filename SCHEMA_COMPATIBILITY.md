# MySQL 表设计 vs Turso 表设计 · 支撑性分析

> 核验日期：2026-11-09 15:31 ｜ 方法：自动集合比对 —— MySQL 侧用已导出的 `data/zzty_schema.json`（39 表全结构），Turso 侧只读打开 `rust/server/cms.db`（66 表 `sqlite_master` + `PRAGMA table_info`）；再核对 `resources.rs` 网关过滤逻辑与 `content_types.rs` 的动态建模能力。**本轮未连 MySQL**（用上轮已核验的 schema 快照）。

---

## 0. 结论

**「Turso 现有表设计能不能支撑 MySQL 的表设计」要分三层回答，答案不一样：**

| 层 | 结论 |
|---|---|
| ① 业务数据层 | ❌ **不能**。表名 0 重叠、145 个 `zz*` 编号列 0 命中、19 张业务表全缺 |
| ② 建模能力层 | ⚠️ **能装下，但不是等价替代**。Turso 有 JSON 文档列和 `field_schema` 动态建模，但会丢类型约束、SQL 过滤/排序、JOIN、复合主键 |
| ③ 后台骨架层 | ✅ **能，且是净收益**。MySQL 的 20 张系统表基本都能被 Turso 现成表替代，不必迁 |

**推荐「混合方案」：19 张业务表按真实 DDL 1:1 建 + 骨架层复用 Turso 现成表**。总共只需新建 19 张表，而不是 39 张。

---

## 1. 硬数据（集合比对）

| 指标 | 实测 |
|---|---|
| MySQL 总表 / 业务表 / 系统表 | **39 / 19 / 20** |
| Turso 现有表 | **66** |
| **表名交集** | **0**（连 `file`、`dictionary`、`user` 都不重名） |
| MySQL 全库列名 | 270 个 |
| 列名交集 | **23 个（8.5%）**，且全是通用词：`id` `status` `name` `content` `code` `type` `url` `sort` `created_by` `order_num` `password_hash` `email` `user_id` `article_id` … |
| `zz*` 编号列 | **145 个，Turso 命中 0** |
| Turso 带 JSON 列的表 | 20 张（`ext_json` / `data_json` / `metadata_json` / `config_json` / `payload` / `steps` 等） |
| Turso 复合主键表 | 4 张（`content_channels`、`content_contexts`、`site_templates`、`site_themes`）——说明 SQLite/Turso **支持复合主键** |
| Turso 带 `tenant_id` | 50 / 66（多租户）；MySQL 业务表**全部没有** tenant_id |
| MySQL 业务表二级索引 | **0 张**（19 张都只有主键索引） |
| MySQL 业务表类型分布 | varchar 124、timestamp 26、bigint 25、text 24、int 16、bit 9、decimal 4、date 2、datetime 1 |

> 两套库是**完全独立演进的两套设计**，不是同一套 schema 的两种方言。

---

## 2. 设计范式差异

| 维度 | MySQL `zzty` | Turso `cms.db` |
|---|---|---|
| 建模风格 | **宽表 + 编号列**：每张业务表 15~19 列，`zzXX01..16` 靠中文注释说明语义 | **语义化列 + JSON 扩展**：`title`/`content`/`status` 为真实列，业务专属字段放 `articles.ext_json` |
| 类型约束 | 强：`varchar(100)`、`decimal(18,2)`、`bit(1)`、`date`、`timestamp` | SQLite 动态类型，实际都用 `TEXT` / `INTEGER` / `REAL` |
| 内容类型扩展 | 加字段要 `ALTER TABLE` | `content_types.field_schema` 加一行即可，表单自动渲染 |
| 关系 | 5 张 `*_zzah` 中间表（复合主键），**无外键** | `zb_marker_category` / `zb_article_category` 等关联表，也基本无外键 |
| 租户 | 无 | 50/66 表带 `tenant_id`，网关查询强制带租户条件 |
| 审计 | 每张业务表 4 个审计列 | `audit_log` 统一审计表 + `api_keys` 归因 |
| 通用网关 | Java 侧 `/zb/api/{entity}/*`（私有包实现） | `resources.rs` 33 个 `TableDef` 白名单 + `hydrate_columns` |

---

## 3. 四种方案对比

| 方案 | 做法 | 能否支撑 | 代价 / 限制 |
|---|---|---|---|
| **A. 直接用现有 66 表** | 不建表，把业务数据塞进 `articles.ext_json` / `contents.data_json` | ❌ 业务域 0 表；勉强算「能存」 | 145 个编号列全靠 JSON 约定，无类型校验；`resources.rs:754-756` 只按 TableDef 白名单列做 `?col=value` 等值过滤，**JSON 内部字段无法过滤/排序**；列表强制 `tenant_id = ?` |
| **B. `zzty_entity` 通用文档表**（上轮代码，运行库尚未建） | 1 张表 `kind + data JSON` | ⚠️ 只读展示够用 | 丢复合主键、`decimal` 精度、审计列、SQL JOIN；`zzahMapList` 要应用层拼装；`content_types` 表单也接不上 |
| **C. 按 `zzty_turso.sql` 1:1 建 19 张表** | 真源转换，含主键/索引/中文注释 | ✅ **完整支撑** | 只需处理 6 个类型坑；**不能挂 `resources.rs` 网关**（见第 6 节），要独立模块写 SQL |
| **D. 混合（推荐）** | C 的 19 张业务表 + A 的现成骨架表 | ✅ 完整且建表最少 | 两套表风格并存，靠 `zzty/` 模块隔离 |

> 上轮在 `PROD_DB_ANALYSIS.md` 里推荐的 A′ 就是这里的 C/D。本轮比对进一步确认：**B 不是等价替代**，因为动态建模只解决「表单怎么填」，不解决「数据怎么查」。

---

## 4. 逐表映射

### 4.1 MySQL 19 张业务表 → Turso

| MySQL 表 | Turso 同名表 | 处理 |
|---|---|---|
| `zzaa` `zzab` `zzac` `zzad` `zzae` `zzaf` `zzag` `zzah` `zzai` `zzaj` `zzak`（11 主表） | 无 | 按 `zzty_turso.sql` 新建，字段名保留 `zzXX01..16` |
| `zzab_spec` | 无 | 新建；`zzab_spec03/05` 是 decimal，转 TEXT 保精度 |
| `zzab_zzah` `zzac_zzah` `zzad_zzah` `zzae_zzah` `zzag_zzah`（5 中间表） | 无（Turso 的 4 张复合主键表都是 CMS 内部） | 新建，SQLite 支持 `PRIMARY KEY (业务ID, zzah01)` |
| `dictionary` | 无 | **必须新建**。`site_settings` 是 KV 配置命名空间，不能拿来存 3660 行字典 |
| `file` | 无同名；`media_items` 列是 `name/url/size/kind/thumbnail/large/width/height/srcset`，**缺 `table_name` / `table_Id` / `type` / `sort` / `memo`**，且 0 行 | 按 `zzty_turso.sql` 新建 `file` 表；或给 `media_items` 补 2 列，但语义会混 |

### 4.2 MySQL 20 张系统表 → Turso 现成替代（**不用迁**）

| MySQL 系统表 | Turso 现成能力 |
|---|---|
| `user`(5) | `users`(3：owner/editor/viewer) + `members`(19) |
| `authority` / `permission` / `menu` / `authority_menu` / `authority_permission` / `user_authority` | `perm.rs` 静态角色矩阵 + `users.role` + `api_keys.scopes`（从 DB 驱动改为代码驱动） |
| `oauth2_authorization` / `oauth2_registered_client` / `oauth2_authorization_consent` | **不需要** —— `rust/admin` 用 JWT + Argon2，无 OAuth2 授权服务器 |
| `operation_log`(381) / `error_log`(680) | `audit_log`(1661)，含 `key_id` 归因 |
| `article_comment` | `comments` + `comment_reactions` + `comment_reports` + `notifications` |
| `application` / `subsystem` / `enterprise` / `department` / `private_word` / `workflow_permission` / `field_dictionary` | Java/私有框架专有，目标架构不需要 |
| 工作流 | `workflows`(1) + `approvals`(9) + `automation.rs` |

> 结论：**20 张系统表几乎全部不用迁**，Turso 侧已有等价甚至更完整的能力（API Key、审计归因、多租户、订阅、Webhook、GraphQL、埋点）。

---

## 5. 支撑性判定的三个关键证据

1. **`resources.rs:751-761`**：列表查询固定拼 `tenant_id = ?`，且只接受 TableDef 登记的列做等值过滤。→ 1:1 建的 19 张表没有 `tenant_id`，**不能直接挂 `/api/{table}` 网关**；动态塞进 `ext_json` 的字段也过滤不了。
2. **`content_types.rs:90-121`**：`field_schema` 是自由 JSON、按 `key` 合并覆盖，没有对 key 格式做硬校验 → 理论上能放 `zzah01` 这种编号列，管理端表单能渲染；但这只解决「录入」，不解决「查询」。
3. **MySQL 业务表 0 个二级索引** → 迁移到 Turso 时反而是改进机会：可按 `kind`/状态位/`排序` 建索引；也说明 A/B 方案在「索引」维度上并没有明显劣势，劣势主要在 SQL 表达力与类型约束。

---

## 6. 6 个适配点（容易被忽略）

| # | 点 | 处理 |
|---|---|---|
| 1 | 网关强制 `tenant_id` | 19 张表要么加 `tenant_id` 默认 `'t_demo'` 列，要么用独立 `zzty/` 模块自己写 SQL（上轮骨架已是后者） |
| 2 | `bigint AUTO_INCREMENT` → `INTEGER PRIMARY KEY` | SQLite 会复用已删除的最大 id；本项目 51 行数据直接写原值即可，不依赖自增 |
| 3 | `bit(1)` 状态位 | 转 `INTEGER 0/1`；导出时 pymysql 返回 `b'\x01'`，必须转换否则 JSON 序列化失败 |
| 4 | `decimal(18,2)/(20,2)` 金额 | 转 **TEXT** 保精度；用 REAL 会有浮点误差 |
| 5 | `date` / `datetime` / `timestamp` | 转 ISO TEXT，保持 Java 现网返回格式，否则小程序 `new Date()` 会崩 |
| 6 | Windows 反斜杠图片路径 | `Upload\Picture\...` → `/`；富文本里的 `/api/file/download/` 一并规范化 |

---

## 7. 推荐落地路径（D 混合）

1. **建表**：`scripts/turso_bootstrap.py` 增加 `--ddl data/zzty_turso.sql` 分支，一次性在 Turso 建 19 张业务表。
2. **灌数**：`scripts/dump_zzty_schema.py --with-data` 生成多表快照（需用户确认是否允许导出业务数据），写入新建的真实表；或改成逐表 `INSERT`。
3. **接口**：把上轮 `rust/server/src/zzty/` 从「`zzty_entity` 通用文档网关」改成「按真实表的 v2 查询层」——21 个现行接口直接写 SQL，`zzahMapList` 用 JOIN 5 张中间表，`specList` 查 `zzab_spec`，`getDict` 查 `dictionary.catalog_code`，`getFileList` 查 `file.table_name/table_Id`。
4. **骨架**：用户/权限/审计/评论/埋点全部复用 Turso 现成表，不写第二套。
5. **管理端**：`content_types` 可按 `zzty_schema.json` 的中文注释生成 12 类 `field_schema`，但 CRUD 走独立 v2 写接口（带 `X-Admin-Token`），不走 `resources.rs` 网关。

> 若选 B（`zzty_entity`），上述第 3 步的 JOIN、过滤、排序都要搬到应用层，且 `content_types` 表单接不上，长期维护成本更高。**不建议**。

---

## 8. 待确认

1. 是否按 D 方案调整 `zzty/` 模块（当前代码仍是 `zzty_entity` 版本）。
2. 是否允许导出业务数据快照（含商家联系电话等小程序本来就会展示的字段）。
3. 19 张新表是否统一加 `tenant_id` 以复用 `resources.rs` 网关（会牺牲 1:1 保真，换取后台零代码）。
4. `media_items` 是保留为空、还是与新建 `file` 表做同步。

---

## 附：数据来源

| 数据 | 路径 |
|---|---|
| MySQL 39 表全结构 + 中文注释 | `data/zzty_schema.json`（由 `scripts/dump_zzty_schema.py` 只读生成） |
| 19 张业务表 Turso DDL | `data/zzty_turso.sql` |
| 生产库完整分析 | `PROD_DB_ANALYSIS.md` |
| Turso 侧 66 表能力清单 | `DB_SCHEMA_CAPABILITY.md`（注意顶部前提更新块） |
| 网关过滤逻辑 | `rust/server/src/resources.rs:737-796`、`:84-130` |
| 动态建模 | `rust/server/src/content_types.rs:80-121`、`:270` |
