# 小程序接口契约分析（导入数据前的前置事实）

> 核验时间：2026-11-09 17:30
> 范围：`zzty-mini` 全部页面 + `zzty-service` 的 `WebResource`/Service 实现
> 结论用途：先明确「页面要什么数据、接口怎么组装」，再决定 Turso 表结构与导入方式。

---

## 1. 一句话结论

小程序不是「11 张表各查各的」，而是 **19 个页面 → 16 个接口 → 11 张业务表 + 3 种聚合**：

- **同一张表被多个页面复用**（`zzad` 既被团建页用，也被"场地预约"页当 04 tab 用）；
- **一个页面跨三张表**（`zzahList` 按 tab 把 `zzah`/`zzad`/`zzac` UNION 成同一份 DTO）；
- **详情返回结构不统一**：`zzab/zzac/zzad/zzae/zzag/zzah/zzaf/zzak` 包一层（`{zzab:{...}, specList, zzahList}`），`zzai/zzaj` 直接返回实体。

所以「把 19 张表拍平成 articles 一列 JSON」这条路走不通：页面要的是**按类型过滤 + 标题模糊搜索 + 排序 + 跨表 UNION**，`json_extract` 既过滤不了也没索引。

---

## 2. 页面 → 接口 → 数据源

| 页面 | 接口 | 数据源 | 返回形态 |
|---|---|---|---|
| 首页 `index` | `zzaaList(10, type)` × 9（01–08、11） | `zzaa` | 原表行 |
| 首页 | `getHotCourse` | `zzab` + `dictionary(kcyylx)` | `[{code,name,list:[zzab 8 列]}]`，按 `zzab02` 分组、每组取 5 条热销 |
| 首页 | `zzagList(5)` | `zzag` | 原表行 |
| 场地预约 `site/list` | `zzahList(0, code, 搜索词)` | **`zzah` + `zzad` + `zzac`** | 聚合 DTO：`{id,tags,tags2,price,img,title,address,url}` |
| 场地详情 `site/detail` | `zzahApi(id)` + `getFileList('zzahImage'/'zzahVideo')` | `zzah` + `file` | `{zzah:{...}, fileVideo}` |
| 课程列表 `course/index` | `getDict(kcyylx/kclb)` + `zzabList(zzab02,zzab03,搜索)` | `zzab` + `dictionary` | 原表行 |
| 课程详情 `course/detail` | `zzabApi(id)` + `getFileList('zzabImage'/'zzabVideo')` | `zzab` + `zzab_spec` + `zzab_zzah` + `file` | `{zzab:{...}, specList:[...], zzahMapList:[...]}` |
| 研学 `study/index` `study/detail` | `zzacList(limit, zzac03)` / `zzacApi` | `zzac` + `zzac_zzah` | `{zzac:{...}, zzahList:[...]}` |
| 团建 `train/index` `train/detail` | `zzadList(limit, zzad03)` / `zzadApi` | `zzad` + `zzad_zzah` | `{zzad:{...}, zzahList:[...]}` |
| 找搭子 `partner/index` `partner/detail` | `zzaeList(0, 运动类型, 搜索)` / `zzaeApi` + `zzaaList(10,'10')` | `zzae` + `zzaa`（客服电话） | `{zzae:{...}, zzahList:[...]}` |
| 赛事 `event/index` `event/detail` | `zzagList(limit, 搜索)` / `zzagApi` | `zzag` + `zzag_zzah` | `{zzag:{...}, zzahList:[...]}` |
| 用品 `goods/detail` | `zzafApi(id)` + `getFileList` | `zzaf` + `file` | `{zzaf:{...}, fileVideo}` |
| 企业 `company/detail` | `zzaiApi(id)` + `getFileList` | `zzai` + `file` | **直接实体**（不包层） |
| 建设 `site/info` | `zzajApi(id)` + `getFileList` | `zzaj` + `file` | **直接实体**（不包层） |
| 视频号 `channels/index` `detail` | `zzaaList(10,'11')` + `zzakList(zzak02,搜索)` / `zzakApi` | `zzaa` + `zzak` | `{zzak:{...}, fileVideo}` |
| 停车券 `card/index` | `zzaaList(1,'09')` | `zzaa` | 取第 1 条 |
| 通用 | `getDict(code)` | `dictionary` | 原表行（`code/name`） |
| 通用 | `getFileList(table, id)` | `file` | 附件项，字段 `file`/`name` |

导览页（`index/marker`、`index/router*`、`article`、`category`、`map`）走 `/channels`、`/markers`、`/routes`、`markerCategoryMapping`，**已确认裁掉**，不在本次数据范围。

---

## 3. 三个必须照抄的接口细节

### 3.1 场地页是「三表 UNION」，不是场地表

`ZzahService.getList(code, 搜索词)`：

| tab | 来源 | tags | tags2 | price | 详情页 |
|---|---|---|---|---|---|
| 01/02/03 | `zzah`（`zzah14=code`） | `zzah14` | 空 | 空 | `/pages/site/detail` |
| 04 | `zzad` | `'04'` | `zzad07` 适合人数 | `zzad09` | `/pages/train/detail` |
| 05 | `zzac` | `'05'` | `zzac07` 适合人群 | `zzac08` | `/pages/study/detail` |
| 00 | 三表 UNION | — | — | — | — |

也就是说 `zzad`、`zzac` 必须能被 `title/address/price/cover` 直接查出来 —— 这是 JSON 单表最难满足的一条。

### 3.2 热课是「分组 + 每组 5 条」

```sql
-- 先按 zzab02 分组（只取热销 zzab14='1'）
select zzab02 code, (select name from dictionary where catalog_code='kcyylx' and code=zzab02) name
from zzab where zzab12=true and zzab14='1' group by zzab02 order by zzab02;
-- 再每组取 5 条
select zzab01,zzab02,zzab03,zzab04,zzab05,zzab08,zzab09,zzab11
from zzab where zzab12=true and zzab02=? and zzab14='1' order by zzab15, zzab01 desc limit 5;
```

### 3.3 列表/详情的排序与过滤

| 接口 | WHERE | ORDER BY |
|---|---|---|
| `zzaaList` | `zzaa08=true AND zzaa03=?` | `zzaa04 ASC` |
| `zzabList` | `zzab12=true AND zzab02=? AND zzab03=? AND zzab04 LIKE ?` | `zzab15 ASC, zzab01 DESC` |
| `zzahList` | `zzah12=true AND zzah02 LIKE ? AND zzah14=?` | `zzah15 ASC, zzah01 DESC` |
| `zzacList` | `zzac13=true AND zzac03 LIKE ?` | `zzac15 ASC, zzac01 DESC` |
| `zzadList` | `zzad14=true AND zzad03 LIKE ?` | `zzad16 ASC, zzad01 DESC` |
| `zzaeList` | `zzae13=true AND zzae02=? AND zzae03 LIKE ?` | `zzae16 ASC, zzae01 DESC` |
| `zzagList` | `zzag12=true AND zzag02 LIKE ?` | `zzag14 ASC, zzag01 DESC` |
| `zzakList` | `zzak08=true AND zzak02=? AND zzak06 LIKE ?` | `zzak09 ASC, zzak01 DESC` |

---

## 4. 对存储的硬要求

1. **能按枚举码过滤**（`zzab02`、`zzah14`、`zzae02`、`zzak02`）→ 必须是列，且最好有索引。
2. **能做标题/名称模糊搜索**（`LIKE '%词%'`）→ 必须是列；JSON 内字段无法建索引。
3. **能按排序字段排序**（各表最后一位 `zzXX15/16/14/09/04`）→ 必须是列。
4. **能跨表 UNION 出统一 DTO**（场地页）→ 各表要有同义列（title/address/price/cover），或建视图。
5. **详情要能带子集合**（`specList`、`zzahMapList`）→ 规格表 + 关联表。
6. **附件按 `(table_name, table_Id)` 反查**，`table_name` 还区分 `zzabImage`/`zzabVideo`。

---

## 5. 三种存储方案对比

| | A. 一域一表 | B. articles 单表（已废弃） | C. 三表统一（**已采用**） |
|---|---|---|---|
| 结构 | 11 张业务表 + 1 规格表 + 5 关联表 + `dictionary` + `attachments` | `articles(kind, ext_json)`，分类靠 JSON | `articles` + `category` + `article_category` + `article_relation` + `attachment` |
| 类型过滤 | 原生 WHERE + 索引 | `json_extract` 全表扫 | 原生 WHERE + 索引（`kind` 列） |
| 标题搜索 | 原生 LIKE | `json_extract`，无索引 | 原生 LIKE（`title` 列） |
| 分类筛选 | 原生 WHERE | `json_extract`，无索引 | `category.scope+code` JOIN，有索引 |
| 跨表 UNION | 直接 UNION | 需 UNION 多个 kind | **`kind IN (...)` 单表，UNION 消失** |
| 详情子集合 | JOIN | 解析 JSON | `article_relation` JOIN |
| 管理台 | 每表一个列表 | 一套通用 CRUD | 一套通用 CRUD |
| 与现有 Java 接口对齐 | 1:1 可平移 | 要重写查询 | 16 个接口已实测 22/22 通过 |

数据量只有 51 行，性能不是理由；**理由是接口形态**。修正此前的判断：**B 方案（articles + 纯 JSON）确实不行，但加了 `category` 表做枚举过滤、并把 9 个跨域字段提为列之后，"跨表 UNION 难"这一条消失**——三张表合一后，场地页的 UNION 退化成 `kind IN ('venue','study','teambuilding')`。详见 `SCHEMA_UNIFY_FEASIBILITY.md`。

---

## 6. 若选 A：导入怎么做

| 步骤 | 做法 |
|---|---|
| 建表 | 每张 MySQL 表建一张同义表，列名语义化（`zzab04→title`、`zzab08→price`、`zzah03→lat`…），保留 `legacy_id` |
| 导数据 | 逐表 `SELECT *` → 按语义列写入；行数不变（51 行 + 3 规格 + 2 关联） |
| 关联 | `*_zzah` 五张 → 各自 `{域}_venue(domain_id, venue_id, sort)`；`zzab_spec` → `course_spec(course_id, …)` |
| 附件 | `file` → `attachments(table_name, record_id, kind=image/video, path, sort, name)`，`table_name` 保留 `zzabImage` 这类原值（接口按它查） |
| 字典 | 已建 `dictionary`（139 行，排除籍贯） |
| 首页 | `zzaa` → `home_slots(slot_type, title, cover, video, link, open_mode, sort, enabled)`，接口按 `slot_type` 分组 |
| 校验 | 用第 2、3 节的 SQL 逐条对拍，确保 16 个接口返回结构与旧 Java 一致 |

> 保留 `legacy_id` 是为了和 MySQL 对账、以及附件 `table_Id` 能直接关联。

---

## 7. 若选 B/C 需要额外做的事

- B：把第 3 节所有 SQL 改写成 `json_extract(ext_json,'$.xxx')`，并为每个域建表达式索引（SQLite 支持，但 libSQL 远程同样受限）；
- C：需要维护两套读写路径，管理台要区分「表」和「文章」。

---

## 8. 待用户拍板

1. 选 A / B / C 哪种表结构；
2. 现有 102 行 articles（业务 51 + 附件 51）是保留待迁、还是直接清掉重来；
3. 测试占位数据（16 条重复找搭子、`1/2/333` 这类）是否照原样导，还是导入时标记 `is_demo`。
