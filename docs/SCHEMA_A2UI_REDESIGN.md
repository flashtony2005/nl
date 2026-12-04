# 内容管理架构升级：版本化 JSON 描述中心 + 声明式渲染

- **文档状态**：设计定稿（RFC，待评审）
- **基准库**：SQLite `rust/server/cms.db`，`_migrations` 当前最新 `0035_articles_list_order`
- **目标迁移**：`0036_schema_versioning`（在 `rust/server/src/db.rs` 的 `MIGRATIONS` 里追加 `Migration` 条目，**不是**独立 .sql 文件）
- **适用栈**：Rust 后端（`/zb/api/v2`）+ SQLite + React 管理后台 + H5 静态渲染 + 原生微信小程序 + `zzcli` / `zzmcp`
- **修订说明**：本稿在外部初稿基础上做了 5 处设计修订、补了 3 个前置隐患、砍了 2 个超前项，差异见第 11 节。
- **实施状态**：**Phase 1 / Phase 2 已完成**（2026-12-04）。
  Phase 1：迁移 `0036` 已应用（42 列 / 2 张新表 / 存量 v1）、治理脚本已执行、写路径四项改造上线。
  Phase 2：描述管理接口与后台页面（`/zzty/schemas`）、首页 `surfaces` 三端分面、`store=attachment/relation` 落库均已上线；course 已发布 v2（新增 `media` / `venues` 两个字段），17 条老内容仍绑 v1。
  Phase 3（小程序 L2 渲染器）**3.1 / 3.2 已完成**：`GET /render/{kind}/{id}`（五源归一化 + 版本路由 + 缓存头）、`view_schema → ui_schema` 编译层（8 个块，深度上限 5）、`POST /schemas/compile-view` 预览接口；course 已发布 v3 作为首个 L1 布局样例。3.3（H5 渲染器）**已完成**：`h5dist/render.js` 支持 14 个组件、$bind/visibleIf/动作白名单、未知组件降级；`app.js` 详情页先试 `/render`，无 ui 时回退 `legacyDetail()`。3.3 补充：声明式渲染页已支持模拟器点选编辑（`$bind` 路径反推字段名 → `data-edit` 埋点；附件图不埋 cover 避免无效编辑）。3.4（小程序渲染器）**试点完成**：`pkg/render/` 提供 buildTree + WXML 递归模板 + rpx 样式，课程详情页已接入（hasUi 为真走渲染树，否则旧版式）。场地/赛事/研学/团建四个详情页已接入；10 个域生成了默认布局（v2）。描述管理新增**可视化编排**（区块序列 + 字段选择器 + 实时预览），`/render` 支持 `?preview=<版本id>` 预览草稿。

---

## 1. 现状诊断（实测证据）

系统已从旧 MySQL（zzty）收敛到统一内容宽表 `articles`（39 列）+ `ext_json` + `category` / `article_category` + `attachment` + `article_relation`，覆盖 11 个启用业务域（`content_types` 共 12 行，`asset` 为 `enabled=0` 的内部域）。

字段契约这一半**已经数据驱动**：`field_def`（65 行）用 `store` 四态决定落库位置，`/schema/{kind}` 与写入闸门 `plan_write()` 都以它为准。真正的断层在视图层与版本层。

### 1.1 已核实的问题清单

| #  | 问题                                                                     | 实测证据                                                                                                                                           |
| -- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1  | **双真源**：`content_types.field_schema`（0021 建）与 `field_def`（0032 建）并存且漂移 | 11 个 kind **全部**存在 `cover` 重复定义；gear / company 仅重复 `cover`，其余 9 个还重复 `sortOrder`。`title` / `summary` / `content` / `cover` 一律误标 `target:"ext"` |
| 2  | **控件类型错标**                                                             | `home_slot.field_schema` 中 `video` 标成 `widget:"image"`                                                                                         |
| 3  | **无内容版本列**                                                             | `articles` 39 列，无 `schema_version` / `schema_version_id`                                                                                       |
| 4  | **`_v` 三种分裂状态**                                                        | 整数 `2`：**26 条**；字符串 `"2"`：**5 条**（`venue_1`、`gear_1` 等）；完全缺失：**23 条**（`course_1`、`company_1`、`home_slot_30` 等）                                 |
| 5  | **写前契约校验不统一**                                                          | `gear_1` 的 `articles.content` 长度为 0，正文 294 字符躺在 `ext_json.content` 里                                                                           |
| 6  | **同一语义双写**                                                             | `buddy_tennis` 的 `start_at` 与 `ext_json.startTime` 完全同值                                                                                        |
| 7  | **图集两条链路**                                                             | `articles.gallery` 非空只有 `home_slot`(22) + `tutorial`(1)；其余走 `attachment` 表（31 条 / 7 个 owner）                                                   |
| 8  | **嵌套数组无法编辑**                                                           | `course.ext_json.relations.specs` 存在（3 条课程各 1/2/3 个规格），但 `field_def` 只能标 `widget:"hidden"`                                                     |
| 9  | **无展示态描述层**                                                            | H5 首页顺序写死在 `h5dist/home.js::render()`；小程序是静态 `index.wxml`；后台又有一份 `editorLayout.ts`；官网还有 `webdist/core.js::SECTIONS`                            |
| 10 | **版本号三个常量互相矛盾**                                                        | `/health` 的 `schema_version=3`、`/schema` 的 `version=2`、种子 `zzty.fields.json` 的 `version=1`                                                     |
| 11 | **元数据写无审计**                                                            | `PUT /fields/{kind}/{key}`、`POST /site_template` 走 `/zb/` 前缀，绕过 `/api/` 的审计中间件                                                                 |
| 12 | **三端区块 key 分叉**                                                        | 后台面板 10 个（含 `construction/event/card`），H5 9 个（含 `search/video`）。后台勾选 `construction` 对 H5 无效，H5 的 `search` 在面板里关不掉                              |

### 1.2 目标

1. **单一真源**：`field_def` 是原子字段库，`content_type_versions` 是不可变发布快照；`content_types.field_schema` 退役。
2. **全链路版本化**：描述发布即冻结；每条内容绑定 `schema_version` + `schema_version_id`。
3. **补齐描述层**：一套声明式 JSON 同时驱动后台表单、H5 预览、小程序渲染。
4. **人机同源校验**：后台录入与 `zzcli` / `zzmcp` 共用同一套版本化校验与落库路由。

---

## 2. 总体架构

```
┌──────────────────────────────────────────────────────────────────────┐
│ ① 能力边界  ui_components                                            │
│    H5 与小程序共同实现的原生组件白名单 + Props 契约 + 最低端版本      │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ 发布时白名单校验
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│ ② 描述注册中心                                                       │
│    field_def                 原子字段库（草稿编辑源，可改）          │
│    content_type_versions     不可变快照 v1/v2/v3（发布即只读）        │
│      ├─ form_schema_json     录入表单：字段/分组/控件/校验/落库路由   │
│      ├─ view_schema_json     展示布局：区块级（L1）或组件级（L2）      │
│      └─ list_columns_json    后台列表展示列                          │
│    content_types             主控表：kind 清单 + current_version 指针 │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ 按 (kind, version) 加载
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│ ③ 录入与写入门禁（后台表单 / zzcli / zzmcp 共用）                     │
│    column → articles 列    ext → ext_json    category → 关联表        │
│    落库烙印：强制写入 schema_version + schema_version_id              │
└──────────────┬───────────────────────────────────┬───────────────────┘
               │ 草稿 postMessage                    │ status=published
               ▼                                     ▼
┌──────────────────────────────┐   ┌──────────────────────────────────┐
│ ④ H5 可视化模拟（录入右屏）   │   │ ⑤ 小程序渲染器                    │
│   同一份 view_schema + data   │   │   按 schema_version_id 取布局     │
│   输入即预览，可切机型/低版本  │   │   未知组件降级不白屏              │
└──────────────────────────────┘   └──────────────────────────────────┘
```

### 2.1 三个正交实体

| 实体          | 存哪                      | 谁改          | 变化频率   |
| ----------- | ----------------------- | ----------- | ------ |
| 能力边界（组件白名单） | `ui_components`         | 开发（随小程序发版）  | 极低     |
| 协议快照（描述）    | `content_type_versions` | 运营/开发，走发布流程 | 低，且不可变 |
| 业务数据（内容）    | `articles` + 关联表        | 运营/Agent    | 高      |

任何一层变化都不污染另外两层：改内容不动描述，改描述出 v(N+1)，加组件才动白名单。

### 2.2 两级描述（本稿与初稿的关键差异）

初稿把「首页区块」和「详情页组件树」合成一套 `ui_schema_json` 一起上。实际风险不对等：详情页结构稳定（富文本 + 图集 + 视频 + 字段行），JSON 化收益低；首页是改版最频繁的地方，且现在就有 key 分叉的 bug。

因此拆成两级，分期落地：

| 级别     | 名称                      | 描述什么                                       | 用于     | 期次      |
| ------ | ----------------------- | ------------------------------------------ | ------ | ------- |
| **L1** | `view_schema_json`（区块级） | 区块顺序、显隐、每个区块的 props（如轮播取几条）                | 首页、列表页 | Phase 2 |
| **L2** | `ui_schema_json`（组件级）   | 扁平组件表 + `$bind` + `visibleIf` + 声明式 action | 详情页    | Phase 3 |

两级共用同一个快照版本号，`content_type_versions` 同时存两个字段，L2 未就绪时 `ui_schema_json` 可为 `{}`。

---

## 3. 数据库改造（迁移 0036）

### 3.1 迁移落地方式

迁移不是独立 `.sql` 文件，而是在 `rust/server/src/db.rs` 的 `MIGRATIONS` 数组追加：

```rust
Migration {
    version: "0036_schema_versioning",
    name: "版本化 JSON 描述中心（快照表 + 组件目录 + 内容版本列）",
    lenient: false,
    sqls: &[ /* 见下 */ ],
},
```

执行后须同步 `schema_comment` 表的中文注释（与既有 222 条注释一致的做法）。

### 3.2 articles 增量补列

```sql
ALTER TABLE articles ADD COLUMN schema_version    INTEGER NOT NULL DEFAULT 1;
ALTER TABLE articles ADD COLUMN schema_version_id TEXT    NOT NULL DEFAULT '';
ALTER TABLE articles ADD COLUMN draft_snapshot    TEXT    NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_articles_schema_ver
  ON articles(tenant_id, kind, schema_version);
```

| 列                   | 说明                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------- |
| `schema_version`    | 录入时绑定的描述版本号。**存量基线为 1**（不是 2，理由见 5.4）                                               |
| `schema_version_id` | 精确指向 `content_type_versions.id`，如 `ctv_t_demo_course_v1`；空串表示"按 kind 取当前版本"，渲染端必须容错 |
| `draft_snapshot`    | 已发布内容的二次修改暂存（JSON 文本），供真机扫码预览；确认发布后覆盖正式列并清空                                         |

### 3.3 content_types 增量补列

```sql
ALTER TABLE content_types ADD COLUMN current_version    INTEGER NOT NULL DEFAULT 1;
ALTER TABLE content_types ADD COLUMN current_version_id TEXT    NOT NULL DEFAULT '';
ALTER TABLE content_types ADD COLUMN draft_version_id   TEXT    NOT NULL DEFAULT '';
```

| 列                                        | 说明                       |
| ---------------------------------------- | ------------------------ |
| `current_version` / `current_version_id` | 新建内容默认选用的版本与快照 ID        |
| `draft_version_id`                       | 当前编辑中的草稿快照 ID，空串表示无未发布草稿 |

> **`field_schema` 列保留但退役**：0036 执行时统一清空为 `'[]'`，代码侧标注 deprecated，`content_types.rs` 里未挂载的 `list_types` / `put_type` 一并清理。**不设"只读镜像"**——镜像仍是第二真源，只是多了同步动作。

### 3.4 新增表 content_type_versions

```sql
CREATE TABLE IF NOT EXISTS content_type_versions (
  id                 TEXT PRIMARY KEY,
  tenant_id          TEXT NOT NULL DEFAULT 't_demo',
  kind               TEXT NOT NULL,
  version            INTEGER NOT NULL,
  status             TEXT NOT NULL DEFAULT 'draft',
  is_breaking        INTEGER NOT NULL DEFAULT 0,
  form_schema_json   TEXT NOT NULL DEFAULT '{}',
  view_schema_json   TEXT NOT NULL DEFAULT '{}',
  ui_schema_json     TEXT NOT NULL DEFAULT '{}',
  list_columns_json  TEXT NOT NULL DEFAULT '[]',
  default_ext_json   TEXT NOT NULL DEFAULT '{}',
  min_client_version TEXT NOT NULL DEFAULT '1.0.0',
  changelog          TEXT NOT NULL DEFAULT '',
  created_by         TEXT NOT NULL DEFAULT '',
  published_by       TEXT NOT NULL DEFAULT '',
  published_at       TEXT NOT NULL DEFAULT '',
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL,
  UNIQUE(tenant_id, kind, version)
);

CREATE INDEX IF NOT EXISTS idx_ctv_tenant_kind_status
  ON content_type_versions(tenant_id, kind, status, version DESC);
```

| 字段                 | 说明                                               |
| ------------------ | ------------------------------------------------ |
| `status`           | `draft`（可编辑）/ `published`（只读不可变）/ `archived`（归档） |
| `is_breaking`      | `1` 表示删字段/改类型等破坏性变更，升级时强制人工确认                    |
| `form_schema_json` | 录入态契约                                            |
| `view_schema_json` | L1 区块级布局                                         |
| `ui_schema_json`   | L2 组件级布局，未启用时 `{}`                               |
| `published_by`     | 初稿缺这个字段，"发布不可变"没有留痕就等于没有约束                       |

约束（应用层强制）：同一 `(tenant_id, kind)` 同时只允许 1 条 `status='draft'`；`published` 行禁止 UPDATE 两个 schema 列。

### 3.5 新增表 ui_components

```sql
CREATE TABLE IF NOT EXISTS ui_components (
  type                   TEXT PRIMARY KEY,
  name                   TEXT NOT NULL,
  category               TEXT NOT NULL DEFAULT 'basic',
  props_schema_json      TEXT NOT NULL DEFAULT '{}',
  supported_actions_json TEXT NOT NULL DEFAULT '[]',
  min_client_version     TEXT NOT NULL DEFAULT '1.0.0',
  status                 TEXT NOT NULL DEFAULT 'active',
  created_at             TEXT NOT NULL,
  updated_at             TEXT NOT NULL
);
```

首批组件清单（Phase 3 启用，Phase 2 只用于 L1 区块）：

| 分类       | type                                                             | 适用域                                      |
| -------- | ---------------------------------------------------------------- | ---------------------------------------- |
| layout   | `Container` / `RichTextTabs`                                     | 全部 / course·venue·study·company·event    |
| basic    | `Text` / `TagGroup` / `InfoRow` / `PriceHeader` / `RichText`     | 全部或多数域                                   |
| media    | `HeroMedia` / `VideoPlayer` / `WechatFeedCard`                   | 全部 / home_slot·venue·gear / tutorial     |
| business | `SpecList` / `VenueLinkCard` / `LocationCard` / `FixedActionBar` | course / course / venue·study·event / 全部 |

### 3.6 数据治理（0036 执行后一次性脚本）

| 步骤 | 动作                                         | 规则                                                                                                      |
| -- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| 1  | 用 `field_def` 编译 11 份干净 `form_schema_json` | 去重 `cover`/`sortOrder`，主表列改回 `store:"column"`，`video` 改回 `widget:"video"`，字典选项改为 `optionsScope` 引用而非硬编码 |
| 2  | 生成 v1 快照                                   | `id = ctv_t_demo_{kind}_v1`，`version=1`，`status='published'`，`published_at` 取执行时间                       |
| 3  | 回填 `content_types` 指针                      | `current_version=1`、`current_version_id=ctv_t_demo_{kind}_v1`                                           |
| 4  | 回填 `articles` 版本列                          | 全表 `schema_version=1`、`schema_version_id=ctv_t_demo_{kind}_v1`                                          |
| 5  | 清空 `content_types.field_schema`            | 统一置 `'[]'`                                                                                              |
| 6  | 修 `gear_1` 正文错位                            | 把 `ext_json.content`（294 字符）搬回 `articles.content`，从 ext 删除该键                                            |
| 7  | 统一 `_v`                                    | 全部规范为整数 `2` 或直接删除；**新写入不再产生 `_v`**，该键仅作只读历史兼容                                                           |

> 第 6、7 步是一次性数据修复，脚本执行前必须 `cms.db` 备份。

---

## 4. 协议规范 v1.0

### 4.1 数据模型命名空间（五源归一）

服务端在组装下发给 H5 与小程序的数据时统一归一化，**只在这一层做**（避免 H5 的 `core.js` 与后端各写一套归一化，最终必然漂移）：

| 路径                | 来源                                | 约定                                                                                                                   |
| ----------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `/`               | `articles` 物理列                    | `id/kind/title/summary/content/cover/price/priceYuan/featured/address/lat/lng/validCoord/startAt/endAt/contact/tags` |
| `/ext/...`        | `ext_json`                        | 解析后的纯净业务 JSON，如 `/ext/ageRange`、`/ext/relations/specs`                                                               |
| `/categories/...` | `article_category` + `category`   | `primary: {code,name,scope}`、`items[]`、`names[]`                                                                     |
| `/media/...`      | `attachment` + `articles.gallery` | `images[]`（attachment 优先 → gallery 回退 → `[cover]`）、`videos[]`（attachment + `ext.video`）                              |
| `/relations/...`  | `article_relation` + 目标内容         | 按 relation 分组，如 `/relations/venue: [{id,title,address,cover}]`                                                       |


### 4.2 form_schema_json

```json
{
  "protocolVersion": "1.0",
  "kind": "course",
  "version": 1,
  "fields": [
    { "key": "title", "label": "课程名称", "store": "column", "column": "title",
      "group": "main", "widget": "text", "required": true, "validate": { "maxLength": 80 } },
    { "key": "category", "label": "运动类型", "store": "category",
      "optionsScope": "kcyylx", "isPrimary": true, "group": "side", "widget": "select", "required": true },
    { "key": "price", "label": "展示起价", "store": "column", "column": "price",
      "group": "side", "widget": "centMoney", "help": "按元输入，换算为分落库" },
    { "key": "relations.specs", "label": "课程规格价格表", "store": "ext", "group": "main",
      "widget": "objectList",
      "itemSchema": {
        "type": "object", "required": ["name"],
        "properties": { "name": { "type": "string", "title": "规格名称" },
                        "priceText": { "type": "string", "title": "价格显示（元）" } }
      } }
  ]
}
```

**`store` 枚举分两批**：

| 值            | 落库位置                                              | 状态                            |
| ------------ | ------------------------------------------------- | ----------------------------- |
| `column`     | `articles.{column}`（多列用 `columns: ["lat","lng"]`） | 已有                            |
| `ext`        | `ext_json`（支持点路径 `relations.specs`）               | 已有                            |
| `category`   | `article_category`                                | 已有                            |
| `derived`    | 不落库，读时计算                                          | 已有                            |
| `attachment` | `attachment` 表                                    | **Phase 2 新增**，需扩 `WritePlan` |
| `relation`   | `article_relation` 表                              | **Phase 2 新增**，需扩 `WritePlan` |

> 现有 `plan_write()` 只特判 `store=="ext"`，其余一律跳过；`build_upsert_sqls()` 只写 articles 列 + ext_json + article_category。新增两种 store 要改 `WritePlan` 结构、事务内多表写与回滚，**是独立任务，不塞进 0036**。

**`widget` 枚举**：沿用现有 `field_def.widget` 词表（`text/textarea/richtext/select/switch/number/date/image/images/video/coords/hidden`），新增 `centMoney` / `objectList` / `articlePicker` / `attachmentUploader`。

### 4.3 view_schema_json（L1 区块级，Phase 2）

关键是按**端**分面，直接消灭现在的 key 分叉：

```json
{
  "protocolVersion": "1.0",
  "code": "home_layout",
  "version": 1,
  "designWidth": 750,
  "surfaces": {
    "mini": ["search", "hero", "menu", "venue", "ad03", "course", "ad04", "ad11", "video"],
    "h5":   ["search", "hero", "menu", "venue", "ad03", "course", "ad04", "ad11", "video"],
    "site": ["hero", "menu", "venue", "ad03", "course", "construction", "ad04", "event", "ad11", "card"]
  },
  "sections": [
    { "code": "hero",  "visible": true, "props": { "limit": 5 } },
    { "code": "menu",  "visible": true },
    { "code": "video", "visible": false }
  ]
}
```

- `surfaces` 决定"这个端显示哪些区块、什么顺序"——后台面板按 `surfaces.mini` 渲染开关，不再出现"勾了没效果"。
- `sections` 只放 props 与开关，不描述 DOM。
- 渲染端仍用现有结构（H5 `home.js` 的 section 生成、小程序 `index.wxml`），只把**顺序与显隐**改为读 spec，不重写 DOM 生成逻辑。

### 4.4 ui_schema_json（L2 组件级，Phase 3）

```json
{
  "protocolVersion": "1.0",
  "designWidth": 750,
  "rootId": "page_root",
  "components": [
    { "id": "page_root", "type": "Container",
      "style": { "display": "flex", "flexDirection": "column", "paddingBottom": 140 },
      "children": ["hero_media", "summary_card", "bottom_bar"] },
    { "id": "hero_media", "type": "HeroMedia",
      "props": { "images": { "$bind": "/media/images" }, "videos": { "$bind": "/media/videos" },
                 "fallbackCover": { "$bind": "/cover" } },
      "style": { "width": "100%", "height": 460 } },
    { "id": "summary_card", "type": "Container",
      "style": { "margin": 24, "padding": 28, "backgroundColor": "#FFFFFF", "borderRadius": 20 },
      "children": ["price_header", "title_text"] },
    { "id": "price_header", "type": "PriceHeader",
      "visibleIf": { "$bind": "/price", "op": "gt", "value": 0 },
      "props": { "amountYuan": { "$bind": "/priceYuan" }, "hot": { "$bind": "/featured" } } },
    { "id": "title_text", "type": "Text",
      "props": { "content": { "$bind": "/title" } },
      "style": { "fontSize": 36, "fontWeight": "bold", "color": "#111111" } },
    { "id": "bottom_bar", "type": "FixedActionBar",
      "props": { "phone": { "$bind": "/contact" }, "primaryText": "预约咨询" },
      "actions": { "onPrimaryTap": [
        { "type": "MAKE_PHONE_CALL", "payload": { "phoneNumber": { "$bind": "/contact" } } } ] } }
  ]
}
```

约束：

- **扁平邻接表**：所有节点平铺，靠 `id` + `children` 组合，避免小程序递归组件层数限制。
- **数据绑定**：`{ "$bind": "/路径" }`，循环内支持相对路径 `$item/字段`。
- **条件显隐**：`notEmpty / empty / eq / neq / gt / lt`，无 eval。
- **动作白名单**：`NAVIGATE_CONTENT`、`NAVIGATE_PAGE`、`OPEN_LOCATION`、`MAKE_PHONE_CALL`、`OPEN_FEED`、`OPEN_MINIPROGRAM`、`PREVIEW_IMAGE`。
- **样式子集**：`designWidth` 固定 750，数值不带单位；小程序映射 rpx，H5 按预览框宽度等比换算。只开放 Flexbox 子集。  
  |  |  |  
  | --- | --- |
- **降级**：节点可声明 `fallback: { strategy: "HIDE" | "RENDER_COMPONENT" }`，未知组件静默跳过并上报，严禁白屏。

### 4.5 RenderPayload

```json
{
  "meta": {
    "articleId": "course_1", "kind": "course",
    "schemaVersion": 1, "schemaVersionId": "ctv_t_demo_course_v1",
    "minClientVersion": "1.0.0", "renderMode": "LIVE", "uiCached": false
  },
  "ui": { "view": {}, "components": {} },
  "data": { "id": "course_1", "title": "...", "priceYuan": "400",
            "categories": {}, "media": {}, "relations": {}, "ext": {} }
}
```

---

## 5. 版本控制与发布门禁

### 5.1 生命周期

```
[草稿 draft] ──通过 4 道门禁──▶ [published 只读] ──▶ [archived]
      ▲                                │
      └────── 基于已发布版克隆 v(N+1) ──┘
```

### 5.2 发布门禁（`POST /zb/api/v2/schemas/{kind}/publish`）

1. **组件白名单**：`ui_schema_json` / `view_schema_json` 里出现的 type 必须在 `ui_components` 且 `status='active'`。
2. **属性校验**：按 `props_schema_json` 校验静态 props 与 actions。
3. **`$bind` 路径静态检查**：所有绑定路径必须落在 5 个命名空间或 `form_schema_json` 声明的字段里，防拼写导致线上空白。
4. **最低端版本推导**：`min_client_version = max(引用组件的 min_client_version)`。**只写入，暂不校验**——小程序端目前没有任何版本上报（无 `X-Client-Version`、未调 `getAccountInfoSync`），没有上报就无法兜底。

### 5.3 老内容读取与升级

- **读**：按 `schema_version_id` 取当年快照；为空则回退该 kind 的 `current_version`，再为空回退内置默认。历史内容永远按录入时的结构渲染。
- **编辑**：默认按内容自身的版本加载表单，不丢字段。若 `schema_version < current_version`，顶部提示"模板已升级到 vN，[一键升级]"。
- **升级**：同名兼容字段自动带过 → 新增字段按 `default_ext_json` 填充 → `is_breaking=1` 时高亮冲突字段要求人工确认 → 保存后更新版本列。

### 5.4 为什么存量基线是 v1 而不是 v2

`ext_json._v=2` 是**清洗脚本写的"结构版本"**，与"描述版本"不是同一概念。两者同号会导致排查时永远分不清"这条内容的 2 是哪个 2"。因此：

- 描述版本从 **v1** 起；
- `_v` 保留为只读历史键，新写入不再产生，任何逻辑不依赖它。

---

## 6. 三个前置隐患（必须与 0036 同期修）

这三个不修，版本化会放大事故，而不是减少事故。

| # | 隐患                      | 现状                                                                                                    | 修法                                                                               |
| - | ----------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1 | **PATCH 丢弃未声明 ext 键**   | `store::patch` 把现有行摊平后重走 `plan_write`，未在 `field_def` 声明的 ext 键被静默删除。版本升级删字段后，老内容一被编辑就丢数据，与"历史零破坏"直接冲突 | patch 路径保留未知键（只合并不清理），或对未声明键直接 400 拒绝                                            |
| 2 | **schema 查询失败被当成"无字段"** | `schema::all()` 查询失败返回空 `Vec`，`plan_write` 于是把所有键判为 unknown，`ext_json` 被写成 `{}`                       | 查询失败即返回 500，拒绝写库，绝不降级为空契约                                                        |
| 3 | **元数据写无审计**             | `/zb/` 前缀绕过 `/api/` 审计中间件，`POST /site_template`、`PUT /fields/...` 都不留痕                                | 快照表自带 `published_by/published_at`；审计表加 `detail` 列（或独立 `schema_audit`），记录 diff 摘要 |

---

## 7. 界面与端侧改造

### 7.1 新增「JSON 描述管理」

**列表表格**（数据源 `content_types` + `content_type_versions` + `articles` 聚合）：

| 列                 | 说明                                   |
| ----------------- | ------------------------------------ |
| 业务域（label / kind） | 11 个启用域                              |
| 当前线上版本            | `current_version`                    |
| 草稿状态              | 有 `draft_version_id` 时显示徽标           |
| 最低小程序版本           | `min_client_version`（仅展示）            |
| 关联内容数             | 按 `schema_version` 分组统计，标出"旧版本待升级"数量 |
| 操作                | 编辑草稿 / 版本历史 Diff / 发布 / 克隆           |

**编辑器**：Tab1「录入表单设计」（字段表格或 JSON 源码）、Tab2「展示布局设计」（L1 区块 / L2 组件，带白名单提示）、右侧实时沙箱（Mock 或选真实内容）。

### 7.2 内容录入分屏

左屏按 `form_schema_json` 渲染（支持 `objectList`、`articlePicker`、`attachmentUploader`、动态字典下拉）；右屏 iframe 加载 H5 渲染页，输入防抖 150ms 经 `postMessage` 推送归一化 data，所见即所得；顶部可切机型、模拟低版本、生成真机预览码。

### 7.3 Action 对齐

| Action             | 小程序                        | H5 模拟器        |
| ------------------ | -------------------------- | ------------- |
| `NAVIGATE_CONTENT` | `wx.navigateTo` 统一详情容器     | 切换预览目标        |
| `NAVIGATE_PAGE`    | `navigateTo` / `switchTab` | Toast 显示路径与参数 |
| `OPEN_LOCATION`    | `wx.openLocation`          | 弹窗展示坐标与地址     |
| `MAKE_PHONE_CALL`  | `wx.makePhoneCall`         | Toast 模拟拨号    |
| `OPEN_FEED`        | `wx.openChannelsActivity`  | 视频号卡片占位       |
| `OPEN_MINIPROGRAM` | `wx.navigateToMiniProgram` | Toast 显示目标路径  |

### 7.4 MCP / CLI 协同

`GET /zb/api/v2/schema/{kind}` 直接返回最新 published 的 `form_schema_json`；`zz_publish` / `zz_patch` 复用同一套校验与 store 分流，自动写入版本列。远期可开放"AI 生成 `view_schema_json` 草稿"工具。

---

## 8. API 清单

### 8.1 描述与版本（`settings.manage`）

| 方法与路径                                        | 说明                       |
| -------------------------------------------- | ------------------------ |
| `GET /zb/api/v2/schemas`                     | 描述管理列表（含版本、草稿态、内容数、待升级数） |
| `GET /zb/api/v2/schemas/{kind}/versions`     | 版本列表                     |
| `GET /zb/api/v2/schemas/version/{versionId}` | 快照详情                     |
| `POST /zb/api/v2/schemas/{kind}/draft`       | 基于已发布版创建 v(N+1) 草稿       |
| `PUT /zb/api/v2/schemas/{kind}/draft`        | 保存草稿                     |
| `POST /zb/api/v2/schemas/{kind}/publish`     | 4 道门禁 → 冻结 → 更新指针        |
| `GET /zb/api/v2/ui-components`               | 组件目录                     |

> 权限点实际是 **`settings.manage`**（`rust/server/src/perm.rs`），owner 天然拥有，editor 没有。

### 8.2 内容录入（`content.write` 语义，沿用现有 admin 门禁）

| 方法与路径                                                   | 说明                      |
| ------------------------------------------------------- | ----------------------- |
| `GET /zb/api/v2/schema/{kind}?version=N`                | 指定版本录入契约 + 展开的字典选项      |
| `POST /zb/api/v2/{kind}` / `PUT /zb/api/v2/{kind}/{id}` | 强校验 + store 分流 + 强制写版本列 |
| `POST /zb/api/v2/{kind}/{id}/upgrade-schema`            | 升级预览（返回字段差异），确认后落库      |
| `POST /zb/api/v2/preview-token`                         | 生成 15 分钟预览 token        |

### 8.3 端侧渲染（公开读）

| 方法与路径                                   | 说明                                         |
| --------------------------------------- | ------------------------------------------ |
| `GET /zb/api/v2/render/{kind}/{id}`     | 标准 RenderPayload，支持 `X-Cached-Schemas` 省流量 |
| `GET /zb/api/v2/render/preview/{token}` | 草稿态 RenderPayload（`renderMode="PREVIEW"`）  |

---

## 9. 分期路线

### Phase 1：数据库收敛与版本闭环（2–3 天）

- 追加迁移 `0036_schema_versioning`（3 列 + 3 列 + 2 表 + 索引）
- 治理脚本：编译 11 份干净 `form_schema` → v1 快照 → 回填指针与内容版本列 → 清 `field_schema` → 修 `gear_1` → 统一 `_v`
- Rust：写前强校验、强制注入版本列、**patch 保留未知键**、schema 查询失败即报错

**验收**：非法字段类型/必填缺失返回 422；新建内容自动带 `schema_version_id`；老内容 PATCH 后字段不丢；`field_schema` 全库为空。

### Phase 2：描述管理界面 + H5 实时模拟 + L1 区块布局（5–8 天）

- 「JSON 描述管理」列表/草稿编辑器/版本 Diff/发布
- `view_schema_json` 按 `surfaces` 分面，修掉三端 key 分叉
- 内容录入分屏实时预览
- `store=attachment/relation` 两种落库路由（独立任务）
- 老内容版本提示 + 一键升级

**验收**：后台给 venue 发 v2（新增"停车说明"字段 + 对应 InfoRow），新场馆自动出现该输入框且右侧实时呈现；老场馆（v1）展示与编辑完全不受影响；后台勾选任意区块，H5 均真实生效。

### Phase 3：小程序 L2 渲染器 + MCP 协同（8–12 天）

- 小程序统一渲染容器（14 个组件、`$bind`、`visibleIf`、Action 映射、按 `schemaVersionId` 本地缓存、未知组件降级）
- 先覆盖 3 个高频域（study / teambuilding / buddy），稳定后扩面
- `zzcli` / `zzmcp` 读新版 schema，上线真机扫码预览

**验收**：新增第 12 个业务域时，仅配置 JSON + 预览 + 录内容 + 发布，不改小程序代码、不提审发版即可完整渲染。

---

## 10. 边界与非目标

**明确不做**：

1. **不引入 JSON Schema 标准校验器**——用 `field_def` 结构 + 轻量规则，保持零第三方依赖（`zzmcp` 目前纯标准库）。
2. **不为共享渲染器改技术栈**（不上 Taro/UniApp）——共享的是描述与数据契约，渲染代码各写各的，用同一份 fixture 做视觉一致性测试。
3. **`不把富文本正文 JSON 化`**`——content / notice 继续存 HTML 字符串，只做 RichText 组件包装。`
4. **不做全站一次性 SDUI**——按 Phase 2（首页/列表 L1）→ Phase 3（详情 L2）推进。
5. **不启用 `min_client_version` 强校验**——等小程序具备版本上报能力后再开。

**已知风险**：

| 风险           | 缓解                                  |
| ------------ | ----------------------------------- |
| 版本化后老内容升级丢字段 | Phase 1 先修 patch 保留未知键；升级走预览 + 人工确认 |
| 描述层与渲染器实现漂移  | 服务端唯一归一化；用真实内容做 fixture 回归          |
| 快照表膨胀        | `archived` 状态 + 只保留最近 N 个版本可查       |
| 三端 key 再次分叉  | `surfaces` 由同一份 spec 派生，禁止各端硬编码数组   |

---

## 11. 与原稿的差异说明

| #  | 原稿                                             | 本稿                                         | 理由                                                                     |
| -- | ---------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| 1  | `field_schema` 改为"发布时自动同步的只读镜像"                | 直接清空并退役，代码不读不写                             | 镜像仍是第二真源，只是多了同步动作；且代码里除未挂载的死路由外已无人读它                                   |
| 2  | Phase 1 内顺带支持 `store=attachment/relation`      | 拆为 Phase 2 独立任务                            | `plan_write` 只特判 `ext`，新增两种 store 要改 `WritePlan` + 事务多表写 + 回滚，工作量被严重低估 |
| 3  | 存量基线 `schema_version=2`                        | 改为 **1**                                   | 与 `ext_json._v=2`（结构版本）解耦，避免同号混淆                                       |
| 4  | 同时引入 `draft_snapshot` 列 + `article_revision` 表 | Phase 1 只上 `draft_snapshot`                | 两套草稿存储职责重叠，先上轻的                                                        |
| 5  | 权限点写 `settings.write`                          | 改为 **`settings.manage`**                   | 实际枚举值（`perm.rs:129`）                                                   |
| 6  | 未提 PATCH 清 ext 键                               | 列为前置隐患 #1                                  | 直接冲突于"历史内容零破坏"                                                         |
| 7  | 未提 schema 查询失败降级                               | 列为前置隐患 #2                                  | 会导致 `ext_json` 被写成 `{}`                                                |
| 8  | 未提元数据审计缺失                                      | 列为前置隐患 #3 + 快照表加 `published_by`            | "不可变"没有留痕等于没有约束                                                        |
| 9  | 首页与详情页共用一套 `ui_schema_json` 同期上线               | 拆为 L1（区块级，Phase 2）/ L2（组件级，Phase 3）        | 风险不对等，首页收益高且已有 bug，详情页结构稳定                                             |
| 10 | 三端区块 key 分叉未处理                                 | `view_schema_json.surfaces` 按端分面           | 现有真实 bug：后台 10 个 vs H5 9 个，勾选不生效                                       |
| 11 | `min_client_version` 自动推导并校验                   | 只写入不校验                                     | 小程序端无版本上报，无法兜底                                                         |
| 12 | 迁移写作 `0036_xxx.sql` 独立文件                       | 在 `db.rs` 的 `MIGRATIONS` 追加 `Migration` 条目 | 与既有 35 条迁移的落地方式一致                                                      |

---

## 附：本次诊断的实测数据

```
_migrations 最新        0035_articles_list_order（2026-11-10）
articles                39 列，无版本列
field_def               65 行（column 17 / ext 35 / category 8 / derived 5）
content_types           12 行（asset enabled=0）
content_type_versions   不存在
ui_components           不存在
ext_json._v             整数 2：26 条 ｜ 字符串 "2"：5 条 ｜ 缺失：23 条
gear_1                  articles.content 长度 0，ext_json.content 长度 294
buddy_tennis            start_at 与 ext.startTime 同值
gallery 非空            home_slot 22 + tutorial 1；其余走 attachment（31 条 / 7 owner）
field_schema 脏数据     11 个 kind 全部重复 cover；title/summary/content/cover 误标 target:ext
```
