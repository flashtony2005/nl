# 三表统一模型可行性分析

> 核验时间：2026-11-09 17:40
> 输入事实：`MYSQL_BUSINESS_TABLES.md`（17 张 zz* 表实况）、`MINI_PROGRAM_API_CONTRACT.md`（19 页面 / 16 接口）
> 结论：**可行**。但不是"3 张表"，是 **articles + category + article_category + article_relation（+ attachment）**。少一张 `article_relation` 就承接不了场地引用。

---

## 1. 先理清业务功能（不是表，是用户能做什么）

小程序实际只有 **6 条业务线 + 2 个信息页 + 1 个站点配置**：

| # | 业务线 | 用户动作 | 页面 | 需要的数据能力 |
|---|---|---|---|---|
| B1 | 首页导流 | 看轮播、点 8 个频道入口、看广告/视频、拨客服、看停车券 | `index` | 按"展示位类型"分组，组内排序 |
| B2 | 课程培训 | 按运动类型 + 课程级别筛，看规格与可用场地 | `course/index` `course/detail` | 两级筛选 + 标题搜索 + 子集合(规格/场地) |
| B3 | 场地预约 | tab 切 5 类，看坐标地址开放时间 | `site/list` `site/detail` | **跨 3 类实体的统一列表**（见 2.3） |
| B4 | 活动报名 | 研学(少儿/亲子)、团建(企业)、赛事(起止日期) | `study/*` `train/*` `event/*` | 分类筛选 + 日期 |
| B5 | 找搭子 | 按运动类型筛帖子，看人数/水平/联系方式 | `partner/*` | 筛选 + 搜索 + 联系方式 |
| B6 | 内容了解 | 企业简介、场地建设、体育用品(淘宝外链)、视频号教学卡片 | `company` `site/info` `goods` `channels` | 单条详情 + 附件/视频 |

| # | 非业务 | 说明 |
|---|---|---|
| S1 | 首页展示位配置 | 11 种类型（轮播/功能菜单/广告/视频/服务入口×3/停车券/电话/视频号），21 行 |
| S2 | 数据字典 | 值域定义，20 分类 139 行（籍贯 3521 行不导） |

### 1.1 数据角色只有 4 种

| 角色 | 实体 | 特征 |
|---|---|---|
| **A 列表型内容** | course、venue、study、teambuilding、event、buddy、gear、tutorial | 有列表页、要筛选/搜索/排序、要详情页 |
| **B 单例内容** | company、construction | 只有一条，无列表，无筛选 |
| **C 展示位配置** | home_slot | 按类型分组渲染，不是"内容" |
| **D 主数据** | **venue** | 既是 A（场地预约列表主体），又被 5 条业务线引用（多对多） |

**唯一的结构性难点是 D**：`venue` 同时是"列表项"和"被引用对象"。`article_category` 只能表达 article→category，表达不了 article→article。

### 1.2 一个关键事实：B3 是跨实体的统一列表

`ZzahService.getList(tab)` 把三张表 UNION 成同一份 DTO：

| tab | 来源 | 统一成 |
|---|---|---|
| 01/02/03 | `zzah` 场地 | `{id, title, address, price, img, tags, tags2, url}` |
| 04 | `zzad` 团建 | 同上 |
| 05 | `zzac` 研学 | 同上 |

这正好是**合并成单表的最强理由**：三张表合一后，UNION 退化成 `kind IN (...)`，比一域一表更简单。

---

## 2. 三表能不能承接？逐项判定

### 2.1 实体层：11 个 kind 全进 articles ✅

| kind | 来源 | category 承接的分类 | 剩余进 ext_json |
|---|---|---|---|
| `home_slot` | zzaa | 展示位类型(11) | link / video / openMode / phone |
| `course` | zzab | 运动类型(kcyylx) + 课程级别(kclb) | 年龄/上课时间/注意事项/**规格(3 行)** |
| `venue` | zzah | 场地类型(zzah_zzah14) | 开放时间/收费说明/介绍 |
| `study` | zzac | 研学分类(xmfl) | 行程/亮点/安全须知 |
| `teambuilding` | zzad | 团建分类(tcfl) | 人数/时长/流程/服务 |
| `event` | zzag | — | 成绩查询/往期精彩 |
| `buddy` | zzae | 运动类型(ydlx) | 时间/人数/水平 |
| `gear` | zzaf | — | 淘宝链接/详情图 |
| `tutorial` | zzak | — | feedToken |
| `company` | zzai | — | 标语/师资/荣誉 |
| `construction` | zzaj | — | 工程展示 |

**11/11 可以承接。** 且 `kind` 与 `category` 是两个正交维度，不重复：
- `kind` = 内容类型 → 决定 field_schema、详情模板、管理台表单
- `category` = 类型内的分类 → 决定列表页筛选项

### 2.2 分类层：category 承接 7 套枚举 ✅（但有一个必须先拍板的冲突）

原业务分类全部来自 `dictionary` 的 catalog：`sytpsplx / kcyylx / kclb / xmfl / tcfl / ydlx / zzah_zzah14`。

**这里与「字典独立建表」的既有决策冲突**：dictionary 现有 20 个分类，其中 19 个是业务分类，只有 `jg`（籍贯）是系统码表。若业务分类全搬进 category，dictionary 会被掏空。

三个选项：

| 方案 | 做法 | 代价 |
|---|---|---|
| **C1（推荐）** | 业务分类迁入 `category`（带 `legacy_catalog` 溯源）；`dictionary` 只留系统码表（籍贯等） | 迁 139 行；dictionary 变薄但职责清晰 |
| C2 | `category` 只是 dictionary 的读写视图，article_category 存 dictionary.id | 不新增数据，但 category 表名存实亡，树结构没地方放 |
| C3 | 两表并存，靠 catalog_code 同步 | 双写冗余，长期必漂移 |

### 2.3 关联层：article_category 承接不了场地引用 ❌ → 必须补第 4 张表

5 张 `*_zzah` 中间表是 **article → article**：

```sql
-- article_category 只能这样
(article_id, category_id)

-- 场地引用需要这样
article_relation(from_id='课程id', to_id='场地id', relation='venue', sort_order)
```

同理 `zzab_spec`（规格 3 行）：
- 只有 3 行、只详情页整取、不筛选不排序 → **建议直接进 `ext_json.specs`**，不建表；
- 若运营要独立编辑规格，再升级为 `article_relation(relation='spec')`。

> 结论：用户说的"三表"要变成 **4 张**。这不算破例——`article_relation` 是关系型存储的必要构件，不是把模型复杂化。

### 2.4 附件层：需要第 5 张表（或复用 media_items）⚠️

`file` 表 51 行，按 `(table_name, table_Id)` 反查，`table_name` 还区分 `zzabImage`/`zzabVideo`。
现有 `media_items` 是**无归属的媒体库**（`id/name/url/size/kind/thumbnail...`），没有 owner 概念。

两个选择：
- **A1（推荐）** 新建 `attachment(owner_id, legacy_table, kind, url, sort)`，读写路径清晰；
- A2 给 `media_items` 加 `owner_id + legacy_table`，但会污染已有媒体库语义。

---

## 3. 核心矛盾：JSON 过滤 vs 结构化列

三表模型唯一真正的风险是"什么字段进 ext_json"。规则必须一条：

> **参与列表过滤/搜索/排序的字段 → 必须是列；只在详情页展示的字段 → 才能进 ext_json。**

按这条规则，articles 需要补 **9 个跨域列**（覆盖 ≥2 个业务域才提升为列）：

| 列 | 覆盖域 | 用途 |
|---|---|---|
| `price INTEGER`（分） | course / study / teambuilding / venue | B3 列表价格、排序 |
| `address TEXT` | venue / study / teambuilding / buddy | B3 列表展示 + 搜索 |
| `lat REAL` / `lng REAL` | venue / buddy | 地图打点、距离排序 |
| `start_at` / `end_at TEXT` | event / buddy / teambuilding | 日期筛选、过期判断 |
| `contact TEXT` | venue / buddy / home_slot | 拨号 |
| `channel TEXT` | 全部 | 承接"场地页跨域列表"的频道归属 |
| `legacy_table` / `legacy_id TEXT` | 全部 | 对账 + 附件反查 |

已有可复用列：`featured`（原 `zzab14` 热销）、`sort_order`、`status`、`title`、`summary`、`content`、`featured_image`、`gallery`、`published_at`。

**有这 9 列，16 个接口全部能落到普通 SQL，不需要任何 `json_extract` 过滤。**

---

## 4. 16 个接口逐条验证（可行性硬证据）

| 旧接口 | 三表模型下的写法 | 判定 |
|---|---|---|
| `zzaaList(type)` | `kind='home_slot'` JOIN `article_category` WHERE `category.code=?` ORDER BY `sort_order` | ✅ |
| `getHotCourse` | `kind='course' AND featured=1`，按 primary category 分组，每组 `ORDER BY sort_order LIMIT 5` | ✅ |
| `zzagList(limit,kw)` | `kind='event' AND title LIKE ?` ORDER BY `sort_order, id DESC` | ✅ |
| `zzahList(tab)` | **`kind IN ('venue','study','teambuilding')`** + `channel/category` 过滤 → 单表天然 UNION | ✅ **更简单** |
| `zzahApi(id)`+file | `articles/1` + `attachment WHERE owner_id=?` | ✅ |
| `zzabList(c1,c2,kw)` | `kind='course'` + 两次 `article_category` JOIN + `title LIKE` | ✅ |
| `zzabApi`+spec+venue | `ext_json.specs` + `article_relation(relation='venue')` JOIN articles | ✅ |
| `zzac/zzad/zzae/zzag` 详情+场地 | `article_relation(relation='venue')` | ✅ |
| `zzafApi` / `zzaiApi` / `zzajApi` | 单条 + attachment | ✅ |
| `zzakList/Api` | `kind='tutorial'` + attachment | ✅ |
| `getDict(code)` | `category WHERE scope/code`（或 dictionary，取决于 2.2 选择） | ✅ |
| `getFileList(table,id)` | `attachment WHERE legacy_table=? AND owner_id=?` | ✅ |

**16/16 通过。** 之前 `MINI_PROGRAM_API_CONTRACT.md` 里"B 方案 UNION 难"的判断需要修正——那是针对"articles 单表 + json 过滤"说的；有 category 表做枚举过滤后，单一物理表反而让 UNION 消失。

---

## 5. 合并后的表结构（4+1 张）

```sql
-- ① 内容主表（在现有 articles 上补 9 列，不动已有列）
ALTER TABLE articles ADD COLUMN price INTEGER;         -- 分，NULL=面议
ALTER TABLE articles ADD COLUMN address TEXT;
ALTER TABLE articles ADD COLUMN lat REAL;
ALTER TABLE articles ADD COLUMN lng REAL;
ALTER TABLE articles ADD COLUMN start_at TEXT;
ALTER TABLE articles ADD COLUMN end_at TEXT;
ALTER TABLE articles ADD COLUMN contact TEXT;
ALTER TABLE articles ADD COLUMN channel TEXT;          -- 频道归属（venue 页跨域列表用）
ALTER TABLE articles ADD COLUMN legacy_table TEXT;
ALTER TABLE articles ADD COLUMN legacy_id TEXT;
CREATE INDEX idx_articles_list ON articles(tenant_id, kind, status, sort_order);
CREATE INDEX idx_articles_channel ON articles(tenant_id, channel, status);
CREATE INDEX idx_articles_price ON articles(tenant_id, kind, price);

-- ② 分类（承接 7 套原字典分类，可建树）
CREATE TABLE category (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 't_demo',
  scope TEXT NOT NULL,            -- 归属 kind: course/venue/buddy/home_slot/...
  code TEXT NOT NULL,             -- 稳定码 01/02/...
  name TEXT NOT NULL,
  parent_id TEXT,                 -- 二级分类用
  icon TEXT DEFAULT '', cover TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  enabled INTEGER DEFAULT 1,
  legacy_catalog TEXT,            -- 原字典 catalog_code，如 kcyylx
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX uk_category_scope_code ON category(tenant_id, scope, code);

-- ③ 内容↔分类
CREATE TABLE article_category (
  article_id  TEXT NOT NULL,
  category_id TEXT NOT NULL,
  is_primary  INTEGER DEFAULT 0,  -- 列表页按哪个分类分组，必须唯一
  sort_order  INTEGER DEFAULT 0,
  PRIMARY KEY (article_id, category_id)
);
CREATE INDEX idx_ac_category ON article_category(category_id, is_primary);

-- ④ 内容↔内容（场地引用 / 规格）
CREATE TABLE article_relation (
  from_id    TEXT NOT NULL,
  to_id      TEXT NOT NULL,
  relation   TEXT NOT NULL,       -- venue | spec
  sort_order INTEGER DEFAULT 0,
  PRIMARY KEY (from_id, to_id, relation)
);
CREATE INDEX idx_rel_from ON article_relation(from_id, relation);
CREATE INDEX idx_rel_to   ON article_relation(to_id, relation);

-- ⑤ 附件
CREATE TABLE attachment (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 't_demo',
  owner_id TEXT NOT NULL,
  legacy_table TEXT NOT NULL,     -- zzabImage / zzabVideo / zzahImage ...
  kind TEXT NOT NULL,             -- image | video | file
  url TEXT NOT NULL,
  name TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_attachment_owner  ON attachment(owner_id, kind);
CREATE INDEX idx_attachment_legacy ON attachment(legacy_table, owner_id);
```

**表数：11 业务表 + 1 规格 + 5 关联 + 1 附件 = 18 → 5 张。**

---

## 6. 收益 vs 代价

### 收益

| 项 | 一域一表 | 三表统一 |
|---|---|---|
| 表数 | 18 | 5 |
| 跨域列表(B3) | 3 表 UNION | `kind IN (...)` 单表 |
| 新增频道 | 建表 + 迁移 + 接口 + 管理台页面 | **插一行 content_types** |
| 管理台 | 每表一套 CRUD | 现有 v2 通用 CRUD 直接复用（已跑通） |
| 字段定义 | 分散在各表 | 集中 `content_types.field_schema`（已有） |
| 搜索 | 各表分别 LIKE | 全局 `title LIKE`，可做全站搜索 |

### 代价（必须守住的三条）

1. **ext_json 边界一旦松动就退化成垃圾场**。必须用 `content_types.field_schema` 做写入门禁——不在 schema 里的 key 拒绝写入，否则三个月后没人知道某个字段在哪。
2. **多对多必须定主分类**。`article_category.is_primary` 要保证"每个 article 恰好一条"，否则 `getHotCourse` 分组会重复计数。建议加唯一部分索引：`CREATE UNIQUE INDEX uk_ac_primary ON article_category(article_id) WHERE is_primary=1`。
3. **category 与 dictionary 职责必须一次划清**（2.2 的 C1/C2/C3），否则两套码表并行，导入和接口会各查一边。

---

## 7. 工作量

| 项 | 文件 | 规模 |
|---|---|---|
| 迁移 0031（1 张改 + 4 张建） | `rust/server/src/db.rs` | +120 行 |
| v2 列表支持 `kind IN` / `category` / `kw` / `channel` | `rust/server/src/zzty/store.rs` | +150 行 |
| 分类与关系子资源接口 | `rust/server/src/zzty/store.rs` + `mod.rs` | +120 行 |
| 导入脚本改造（kind + category + relation + attachment） | `scripts/import_business_tables.py`（新建） | ~450 行 |
| 现有 102 行重导 | 脚本执行 | — |

**总计 4 个文件、约 840 行；现有 `articles` 的 102 行需清空重导（结构变了，增量迁移不划算）。**

---

## 8. 已拍板并落地（2026-11-09 17:45）

| 决策项 | 结论 |
|---|---|
| category vs dictionary | **业务分类迁入 category**；`scope` = 原字典 `catalog_code`（kcyylx/kclb/xmfl/tcfl/ydlx/zzah_zzah14/sytpsplx/xcx_cdyylx）；dictionary 只留系统码表（籍贯等） |
| 课程规格 zzab_spec | **进 `ext_json.relations.specs`**，不建表（3 行、只详情整取） |
| 附件 | **新建 `attachment` 表** |

### 落地结果

| 项 | 结果 |
|---|---|
| 迁移 | `0031_unify_content_model`（4 张表 + articles 10 列 + 6 个索引），`lenient:true` |
| 导入脚本 | `scripts/import_business_tables.py`（复用 `clean_import_articles.py` 的清洗逻辑） |
| 数据 | articles **51** / category **31** / article_category **47** / article_relation **2** / attachment **51** |
| 接口对拍 | **22/22 通过**（16 个旧接口 + 分类/附件/字典） |
| 旧编号 kind 残留 | 0 |

### 落地时发现并修掉的 4 个 bug

1. `?category=kcyylx:01` 只按 `code` 匹配 → 改成 `(c.scope || ':' || c.code) IN (...)`，同时兼容只传 code。
2. 详情页用 `article_relation` 的空 specs 覆盖了 `ext_json.relations.specs` → 改为 relation 为空时保留 ext_json 快照。
3. `/categories/{scope}` 误用 `is_kind()` 校验 → scope 是分类维度不是 kind，放开校验。
4. 布尔字段输出 `"true"` 导致 `?featured=1` 静默失效 → 统一输出 `"1"/"0"`，并把 featured 提到 SQL 过滤。

### 遗留

- 附件 `gear_2` 两条（zzafImage/zzafVideo）在 MySQL 里 `table_Id=2`，但 `zzaf` 只有 1 行 —— 源数据孤儿，原样保留。
- `content_types.field_schema` 里存在重复 key（`cover` / `sortOrder` 各出现两次），是早期生成脚本的去重缺陷，待清理。
- 管理台写接口（`upsert`）已同步写 10 个新列 + 主分类，但 relation / attachment 的写入还没做增删改。
