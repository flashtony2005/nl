# ext_json 字段元数据（field_def）

> 2026-11-09 19:43 用户要求：「json 要有元数据表来管理，来说明字段」
> 落地：迁移 `0032_create_field_def` + `zzty::schema` 模块 + `rust/server/data/zzty.fields.json` 种子

## 1. 为什么要有这张表

改造前 `ext_json` 是黑盒，实测四个问题：

| 问题 | 证据 |
|---|---|
| 实际写入的键远多于声明 | 11 个 kind 实际出现 **40+ 个键**，`content_types.field_schema` 只声明 12~18 个 |
| 与表列重复存两份 | `title / summary / status / cover / sortOrder / price / address / lat / lng / gallery / legacyId` 全是 `articles` 的列，JSON 里又存一遍 |
| 快照与真源漂移 | `categoryName / slotTypeName / sportTypeName / classTypeName` 是分类中文名的手抄副本，改了分类表它们不会跟着变 |
| 完全无说明 | `_v`、`validCoord`、`relations` 没有任何定义，新人不看代码不可能知道是什么 |

更糟的是**写入路径直接把整个请求体灌进 JSON**：

```rust
// 改造前 store::upsert
arg(&data.to_string()),   // 前端传什么就存什么，无过滤、无校验
```

## 2. 表结构

```sql
CREATE TABLE field_def (
  id            TEXT PRIMARY KEY,          -- {kind}:{field_key}
  tenant_id     TEXT NOT NULL DEFAULT 't_demo',
  kind          TEXT NOT NULL,             -- '*' = 所有内容类型共享
  field_key     TEXT NOT NULL,             -- ext_json 的键，或列的语义名
  label         TEXT NOT NULL DEFAULT '',  -- 中文标签
  descr         TEXT NOT NULL DEFAULT '',  -- 这个字段到底是什么、从哪来
  store         TEXT NOT NULL DEFAULT 'ext',
  column_name   TEXT,                      -- store=column 时的真实列名
  value_type    TEXT NOT NULL DEFAULT 'string',
  widget        TEXT NOT NULL DEFAULT 'text',
  field_group   TEXT NOT NULL DEFAULT 'main',   -- main / side / meta
  required      INTEGER NOT NULL DEFAULT 0,
  default_value TEXT,
  placeholder   TEXT NOT NULL DEFAULT '',
  options       TEXT NOT NULL DEFAULT '[]',     -- 静态选项 JSON
  options_ref   TEXT,                      -- category:kcyylx / dict:籍贯
  validate      TEXT,
  legacy_column TEXT,                      -- MySQL 原列名，迁移溯源
  sort_order    INTEGER NOT NULL DEFAULT 0,
  enabled       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT '',
  updated_at    TEXT NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX uk_field_def ON field_def(tenant_id, kind, field_key);
CREATE INDEX idx_field_def_kind  ON field_def(tenant_id, kind, enabled, sort_order);
```

**为什么用 `kind='*'` 而不是每个类型抄一遍通用字段**：11 个 kind × 17 个通用字段 = 187 行重复，
改一次标签要改 11 处。现在通用字段只写一行，查询时 `WHERE kind = ? OR kind = '*'` 合并。

## 3. `store` 是「列 vs JSON」边界的唯一真源

| store | 写入去向 | 读取方式 | 例子 |
|---|---|---|---|
| `column` | `articles` 对应列（可筛选/排序/建索引） | 列值直接投影到顶层 | `title` → `title`，`cover` → `featured_image`，`price` → `price`（分） |
| `ext` | `ext_json` | 展开到顶层 | `ageRange`、`schedule`、`openTime`、`feedToken` |
| `category` | `article_category`（值是分类 code） | join `category` 取中文名 | `category`(kcyylx)、`slotType`(sytpsplx)、`sportType`(ydlx) |
| `derived` | **不存**，读时计算 | 由 join / 计算得出 | `categoryName`、`slotTypeName`、`validCoord` |

规则一句话：**参与列表过滤、搜索、排序的必须是列；只在详情展示的才进 JSON；能算出来的不许存。**

## 4. 当前数据规模

```
65 行 = 通用 20 + 专属 45（真源 `rust/server/data/zzty.fields.json`；库中 `field_def` 实测同为 65 行）
store 分布：column 17 / ext 35 / category 8 / derived 5
```

ext_json 从 40+ 个键收敛到 **30 个**，且每一个都能在表里查到 `label` 与 `descr`：

| kind | ext 字段 |
|---|---|
| 通用 | `_v` |
| home_slot | `video` `link` `openMode` |
| course | `ageRange` `schedule` `spec` `notice` `relations` |
| study | `audience` `itinerary` `highlights` `safety` |
| teambuilding | `headcount` `duration` `flow` `service` `notice` |
| buddy | `capacity` `level` `startTime` `notice` `link` |
| gear | `buyUrl` |
| event | `scoreQuery` `pastHighlights` |
| venue | `openTime` `intro` `charges` `notice` |
| company | `slogan` `faculty` `honors` |
| construction | `showcase` |
| tutorial | `feedToken` |

## 5. 接口

| 方法 | 路径 | 用途 |
|---|---|---|
| GET | `/zb/api/v2/schema` | 全量：11 个类型的字段清单，管理台初始化一次拉全 |
| GET | `/zb/api/v2/schema/{kind}` | 单类型（含 `*` 合并），表单渲染直接消费 |
| GET | `/zb/api/v2/fields/{kind}` | 管理端字段表格（一行一字段，便于编辑） |
| PUT | `/zb/api/v2/fields/{kind}/{key}` | 改 label / desc / required / group / widget / sortOrder |
| POST | `/zb/api/v2/fields/seed?force=1` | 从随包种子重种（升级字段定义用） |

`PUT` **不允许改 `store` 和 `field_key`** —— 改了会让存量数据的落库位置与 JSON 键名瞬间失配，
属于结构性变更，必须走迁移。

### 响应示例

```json
{
  "kind": "course",
  "label": "课程预约",
  "fieldCount": 28,
  "fields": [
    {
      "key": "category", "label": "运动类型",
      "desc": "网球/匹克球/体能等，决定列表页第一个筛选项，字典 kcyylx",
      "store": "category", "type": "string", "widget": "select",
      "required": true, "optionsRef": "category:kcyylx", "legacyColumn": "zzab02"
    }
  ]
}
```

## 6. 写入闸门（防止 JSON 再次退化成垃圾场）

`store::upsert` 不再存整个请求体，改由 `schema::plan_write` 生成写入计划：

1. `store=ext` 的键才进 `ext_json`；`column` / `category` 走各自写入路径，**不再复制一份**；
2. `store=derived` 一律剔除，避免手改的 `categoryName` 与分类表打架；
3. 元数据里没有的键直接丢弃，并在响应里回传 `droppedFields`；
4. `required=true` 缺失时返回 400，不让半截数据落库。

```json
// POST /zb/api/v2/course/99 的响应
{
  "ok": true,
  "data": {
    "id": "99", "kind": "course",
    "droppedFields": ["zzab99"],
    "extFields": ["ageRange", "notice", "schedule"]
  }
}
```

## 7. 读时派生

`categoryName / slotTypeName / sportTypeName / classTypeName` 不再存快照，改由 `attach_category_names`
批量 join 补回，字段名映射来自 `options_ref`（`zzah_zzah14 → category`、`sytpsplx → slotType`）。

好处：改一次分类名，全站立刻一致，不会出现「JSON 里还是旧名」的幽灵数据。

旧参数 `?slotType=02` / `?sportType=01` / `?classType=03` 仍然可用 —— 服务端按元数据把
「分类型字段等值过滤」翻译成 `article_category` 查询，不再依赖 JSON。

## 8. 维护规则

### 加一个字段

1. 改 `rust/server/data/zzty.fields.json`，决定 `store`（先问自己：要不要筛选/排序？要就 `column`）；
2. 若 `store=column`，加一条迁移给 `articles` 补列；
3. `POST /zb/api/v2/fields/seed?force=1` 重种；
4. `GET /zb/api/v2/schema/{kind}` 确认字段出现。

### 改字段的标签或说明

直接 `PUT /zb/api/v2/fields/{kind}/{key}`，或后台「字段字典」页改，重启不覆盖。

### 校验 JSON 是否有未声明字段

```bash
python scripts/normalize_ext_json.py --dry-run
```

输出里带 `← 元数据未声明` 的键就是漏网的，需要补元数据或从来源清理。

## 9. 与 `content_types` 的分工

| 表 | 管什么 |
|---|---|
| `content_types` | 类型级：label、hint、icon、`list_columns`（列表显示哪些列）、`home_slots`、排序 |
| `field_def` | 字段级：一个字段一行，管属性、控件、落库位置、说明 |

`content_types.field_schema` **已废弃**，保留列仅作历史兼容，不再被读取 —— 它正是「重复 cover/sortOrder」
和「通用字段标成 ext」的来源。字段定义一律以 `field_def` 为准。
