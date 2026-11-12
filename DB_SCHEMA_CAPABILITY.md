# 现有数据表结构 · 功能支撑分析

> 核验日期：2026-11-09 ｜ 方法：只读打开 `rust/server/cms.db`（`mode=ro`），查 `sqlite_master` / `PRAGMA table_info` / 逐表 count / 关键表分组统计；对照 `db.rs` 的 25 个迁移、`resources.rs` 的 TableDef 白名单、`zzty-mini/api/api.js` 的 33 个接口。全程只读，未改库。

> ⚠️ **13:50 前提更新**：本文写于取得生产 schema 之前，分析对象是 **Rust 侧 `cms.db` 的 66 张表**。文中「schema 不可得」「无字典表」「附件元数据为空」「21 个接口零表」等结论，均指 Rust 侧存量库。用户随后提供了生产 MySQL `zzty` 库访问权限，已连上拿到 **39 张表、全部字段中文注释、19 张业务表**，完整结果见 **`PROD_DB_ANALYSIS.md`** 与 `data/zzty_schema.json`。因此第 4 节「不必新建表 / 推荐复用 articles」与第 5 节缺口清单已被新事实推翻，**以 `PROD_DB_ANALYSIS.md` 第 6 节的 A′ 方案为准**：按真实 DDL 在 Turso 建 19 张表。本文保留作为 Rust 侧存量能力清单，仍然有效。

---

## 0. 一句话结论

**现有 66 张表是「完整 CMS + 商业层 + 左步旅游导览数据」，不是珍珠体育的业务库。** 它能撑起整个后台骨架和 12 个遗留接口，但对小程序 21 个现行接口（`zzaaList` / `zzabList` / `getDict` / `getFileList` / `getHotCourse` 等）**覆盖为 0**——`zzaa`~`zzak` 12 个业务域一张对应表都没有。

**接口覆盖率：12 / 33 现成（36%），21 / 33 需补业务域（64%）。**

---

## 1. 存量盘点

| 指标 | 实测 |
|---|---|
| 表总数 | **66**（含 `_migrations`） |
| 已应用迁移 | **25**（`0001`~`0025`，`_migrations` 25 行） |
| 通用资源网关白名单 | **33 个 `TableDef`**（`resources.rs:172`） |
| 有数据的表 | 45；**空表 21 张** |
| 索引 | 62 个（含 `idx_articles_kind` / `idx_articles_home`） |

### 按主题分组（括号内为实际行数）

| 组 | 表 |
|---|---|
| 内容 / 发布 | `articles`(67)、`contents`(13)、`content_types`(3)、`contexts`(4)、`content_contexts`(3)、`content_channels`(4)、`pages`(0)、`tags`(0)、`sections`(5)、`home_pins`(4)、`nav_links`(4)、`templates`(4)、`template_versions`(4)、`themes`(1)、`theme_versions`(1)、`site_templates`(4)、`site_themes`(1)、`sites`(1) |
| 左步导览 `zb_*` | `zb_channel`(6)、`zb_category`(15)、`zb_marker_category`(24)、`zb_article_category`(46)、`zb_scenic_config`(1)、`site_settings`(12) |
| 用户 / 权限 / 管理 | `users`(3)、`api_keys`(59)、`audit_log`(1661)、`login_locks`(1)、`tenants`(1)、`approvals`(9)、`workflows`(1)、`integrations`(0)、`ai_tasks`(0)、`ai_audit_log`(34)、`api_idempotency`(3) |
| 会员 / 商业 | `members`(19)、`orders`(13)、`order_fulfill_log`(4)、`tiers`(2)、`subscriptions`(1)、`products`(0)、`customers`(0)、`leads`(0)、`forms`(0)、`form_submissions`(0)、`subscribers`(0)、`points_ledger`(0)、`redeem_codes`(0)、`invite_codes`(0)、`member_tags`(0) |
| 社区 | `comments`(4)、`comment_reactions`(0)、`comment_reports`(0)、`notifications`(0) |
| 统计 / SEO / 链接 | `events`(160)、`link_clicks`(2)、`smart_links`(2)、`redirects`(6)、`not_found_log`(3)、`channels`(8)、`article_dispatches`(0) |
| Webhook / 集成 | `webhook_events`(9)、`webhook_subscriptions`(0)、`webhook_deliveries`(0) |
| 基础设施 | `_migrations`(25) |
| **21 张空表** | `ai_tasks`、`article_dispatches`、`comment_reactions`、`comment_reports`、`customers`、`form_submissions`、`forms`、`integrations`、`invite_codes`、`leads`、`media_items`、`member_tags`、`notifications`、`pages`、`points_ledger`、`products`、`redeem_codes`、`subscribers`、`tags`、`webhook_deliveries`、`webhook_subscriptions` |

---

## 2. 真实数据分布（决定了它到底是什么库）

| 查询 | 结果 |
|---|---|
| `articles.kind` | **marker 61 / route 3 / post 3**（共 67，其中 published 65） |
| `articles` 首页 | `is_home=1, home_slot='news'` 3 条；draft 2 条 |
| `content_types` | 只有 3 种：`post`(资讯文章)、`marker`(景点，默认)、`route`(推荐线路) |
| ` zb_category` | 热门推荐、必游景点、美食推荐、住宿推荐、名人栏目… **全是旅游导览栏目** |
| `zb_channel` | 路线 / 景点 / 餐厅 / 停车 / 洗手间 / 住宿 |
| `site_settings` | 含 `zuobu.map` / `zuobu.map.bounds` / `zuobu.map.center` / `zuobu.map.sourceImage` —— **底图配准参数** |
| `articles.ext_json`（marker 样例） | `address`、`audioCn`、`audioEn`、`channelId`、`channelName`、`channelPhoto`、`contentExtra`… 完整 POI 扩展字段 |
| `users` | owner / editor / viewer 各 1 |
| `members` | 19（free 15 / annual 4）；`orders` 13（manual paid 4 / pending 8 / stripe paid 1） |
| 缺失表查询 | `zzty_entity` / 预约表 / `dictionary` 表 **均不存在** |

> 即：`articles` 通过 `kind` + `ext_json` 承担统一内容模型（迁移 `0020_content_unified` 明确写了 "articles carries marker/route via kind+ext_json"），`zb_*` 6 张表是导览关系表。数据是 2026-11-06 从「左步旅游」导出的，不是珍珠体育。

---

## 3. 功能支撑矩阵

| 小程序功能（页面 / 接口） | 现成表 | 状态 |
|---|---|---|
| 地图导览：61 POI、3 游线、频道筛选、详情中英讲解、语音 | `articles(kind=marker/route)`、`zb_channel`、`zb_marker_category`、`zb_article_category`、`zb_scenic_config`、`site_settings.zuobu.map.*` | ✅ **已实现且有数据**（`zuobu.rs` 16 端点） |
| 12 个遗留接口（channels / markers / routers / article / searchMarkers…） | 同上 | ✅ 兼容层已跑通 |
| 首页轮播 / 热门 / 资讯栏目 / 文章详情 | `articles`(`is_home`/`home_slot`/`featured`/`views`)、`sections`(5)、`home_pins`(4)、`nav_links`(4)、`zb_category`(15) | ✅ 结构齐全；⚠️ `post` 仅 3 篇（README 记 33 篇正文待补录） |
| 后台管理台 / RBAC / 审计 / API Key / 审批 / 工作流 | `users`、`api_keys`(59)、`audit_log`(1661)、`approvals`(9)、`workflows`(1)、`integrations`、`content_types` | ✅ **非常完整，直接可用** |
| 会员 / 订单 / 积分 / 兑换 / 订阅 / 微信 Native 支付 | `members`、`orders`、`points_ledger`、`redeem_codes`、`tiers`、`subscriptions` + `wechat_pay.rs` | ✅ 结构完整（小程序当前不用支付） |
| 评论 / 点赞 / 举报 / 通知 | `comments`、`comment_reactions`、`comment_reports`、`notifications` | ✅ 表齐全，数据为空 |
| 埋点 / 归因 / 短链 / SEO 重定向 / 404 监控 | `events`(160)、`link_clicks`、`smart_links`、`redirects`、`not_found_log` | ✅ 完整且已在跑 |
| 多语言 / 模板 / 主题 / 站点 / 多租户 | `i18n`、`templates`、`themes`、`sites`、几乎全表带 `tenant_id` | ✅ 完整 |
| 附件图片 / 缩略图 / 音视频 | `media_items`(**0 行**) + `/files` 卷直读（1013 文件 / 2 GB） | ⚠️ 元数据表空，靠卷直读可用 |
| `getDict/{code}` | **无字典表**；`site_settings` / `zb_category` 只能近似 | ❌ 需补 |
| `getFileList/{table}/{id}` | `media_items` 空且无 `table_name/table_id` 关联 | ❌ 需灌数据或改模型 |
| 微信登录（openid / unionid） | `members` 列里**没有** openid（只有 email / password_hash / visitor_id / first_touch_*） | ⚠️ 需加列或映射表 |
| **12 业务域**：场地 / 课程 / 培训 / 研学 / 赛事 / 搭子 / 企业 / 商品 / 视频号 / 停车券（`zzaa`~`zzak`） | **零张表** | ❌ 21 个现行接口全落这里 |
| 预约 | 迁移 `0024_drop_reservation_tables` 已删 `zb_reservation` / `zb_reservation_rule` / `zb_booking` | ❌ 需新建；小程序端本就是 6 处假 Toast |

---

## 4. 关键发现：其实不必新建表

上一轮我写了 `zzty_entity(id, kind, data JSON)` 来绕开「MySQL schema 不可得」。**但现有库里已经有两套等价的 JSON 文档模型**，其中一套是生产真源：

| 方案 | 表现状 | 通用网关 | 管理端 | 评价 |
|---|---|---|---|---|
| **A. 复用 `articles.kind` + `ext_json`（推荐）** | ✅ 现成、67 行在用、有 `idx_articles_kind` | ✅ `TableDef` 已登记 `kind`/`extJson`/`gallery`/`sortOrder`/`isHome`/`homeSlot`（`resources.rs:174-207`），带 `content.articles.*` 权限码 | ✅ `content_types.field_schema` 驱动编辑器表单 | **零建表、零迁移、现成权限与索引**；只需插 12 行类型定义 |
| B. 复用 `contents` + `content_types` | ⚠️ `contents` 仅 13 行测试数据，`type`=article 与 `content_types.kind`=post **口径不一致** | ❌ **未进 `resources.rs` 白名单**，`main.rs` 里没有 contents 路由 | ⚠️ 要补网关与路由 | 更通用但半成品，改动反而更大 |
| C. 新建 `zzty_entity`（上轮方案） | ❌ **运行库里还没有这张表**，目前只存在于 `src/zzty/store.rs` 和 `scripts/turso_bootstrap.py` | 自己写 | 自己接 | 隔离性好，但重复造轮子 |

**推荐 A 的具体动作**：

1. `content_types` 插 12 行：`kind=zzaa..zzak`，`field_schema` 声明各自 `zzXX01..16` 字段，`list_columns` / `id_prefix` 按管理端需要配置。
2. 业务数据写进 `articles`：`kind='zzab'`、`ext_json={"zzab01":...,"zzab11":...}`，`title`/`summary`/`content`/`status` 复用现成列。
3. v2 投影按 `kind` 展开 `ext_json` → 小程序仍读到原字段名，41 个页面不用改。
4. `rust/admin` 的编辑器按 `field_schema` 自动渲染 12 类表单，运营直接维护。
5. `zzty_entity` 可保留作隔离备选，或直接撤销（目前未建表、未接入网关，撤销成本极低）。

> 迁移 `0020` 的注释和 `resources.rs` 里「漏列会让通用网关静默丢弃」的血泪注释都说明：这套 `kind + ext_json` 模式就是原项目为「加新内容类型不用改代码」而设计的，正好对上 12 个业务域。

---

## 5. 仍然要补的 4 个缺口

| 缺口 | 最小改法 |
|---|---|
| 字典 `getDict` | 新建 `zz_dict(code, value, label, sort)` 一张表，或用 `zzty_entity(kind='dictionary')`；不要塞进 `site_settings`（会污染站点配置命名空间） |
| 附件元数据 `getFileList` | 灌 `media_items` 并补 `table_name/table_id` 两列；或 v2 投影直接扫 `/files` 卷 + `file` 元数据集 |
| 微信 openid | 迁移 `0026`：`ALTER TABLE members ADD COLUMN openid TEXT` + 唯一索引；或建 `wx_identity(openid, member_id)` 映射表，**不改 members 更安全** |
| 预约 | 本期不做（小程序是假提交）；要做得新建 3 张表，别混进内容模型 |

---

## 6. 待确认

1. 12 业务域的真实字段清单（`zzXX01..16` 各自含义）——Java 仓库 0 个 SQL 脚本，只能从现网 API 响应或运营处取，用来写 `field_schema`。
2. `content_types.field_schema` 的 widget 白名单能否表达所有业务字段（现有 `text`/`textarea`/`richText`/`select` 等，需核对 `put_type` 校验规则）。
3. 33 篇「待补录」资讯正文是否还要迁入。
4. `media_items` 是否值得灌 1013 个文件，还是继续直读卷。
5. `zzty_entity` 是否撤销——建议按方案 A 走，把它降级为备选。

---

## 附：核验命令与路径

```bash
# 只读打开运行库
python - <<'PY'
import sqlite3
con = sqlite3.connect("file:F:/project/zzty/rust/server/cms.db?mode=ro", uri=True)
con.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
PY
```

| 事实 | 路径 |
|---|---|
| 25 个迁移 / 统一内容模型 / 删预约表 | `rust/server/src/db.rs:43`、`:952-968`、`:1011-1022` |
| 33 个 TableDef / articles 列登记 | `rust/server/src/resources.rs:172-207` |
| `content_types` 3 个端点 | `rust/server/src/main.rs:379-385` |
| 兼容层 16 端点 | `rust/server/src/zuobu.rs:1126-1152` |
| 小程序 33 接口 | `zzty-mini/api/api.js:20-170` |
| 上轮新增（未建表） | `rust/server/src/zzty/store.rs`、`scripts/turso_bootstrap.py` |
