# 生产 MySQL `zzty` 库 · 只读结构分析

> 核验日期：2026-11-09 13:49 ｜ 服务器 MySQL **8.0.20** @ `192.168.1.77:3306/zzty`
> 方式：`pymysql` 只读连接，仅查询 `information_schema` 与 `SELECT COUNT/样例`；**未执行任何写语句、未导出业务数据内容**，凭据走环境变量。
> 用途：为「Turso 单主、无 MySQL、无 Java」全面重构提供真实 schema 与字段语义。**运行时仍不依赖 MySQL**，本库只在迁移期读一次。

---

## 0. 结论（推翻此前一个关键假设）

此前方案里反复写着「仓库 0 个 SQL 脚本、生产 schema 不可得」，因此才设计了 `zzty_entity(kind, data JSON)` 通用文档表来绕开未知字段。**现在这个前提解除了**：连上生产库后拿到 **39 张表、全部字段的中文注释、主键与索引**。

| 关键事实 | 数值 |
|---|---|
| 表总数 | **39**（此前推测 31） |
| 业务相关表（要迁） | **19**：11 主表 + `zzab_spec` + 5 张 `*_zzah` 关联 + `dictionary` + `file` |
| 主业务数据 | **51 行**（11 张主表合计），`zzab_spec` 3 行，关联表仅 2 行 |
| 字典 / 附件 | `dictionary` **3660** 行、`file` **150** 行 |
| 系统表 | 20 张（user / authority / oauth2_* / *_log / menu 等），**不需要迁**，`rust/server` 已有等价表 |

**⇒ 一次性迁移成本极低**，而且字段语义全部已知，可以改成 1:1 保真建表，不必再用 JSON 文档表妥协。

---

## 1. 库全景（39 表）

| 组 | 表（行数） |
|---|---|
| 业务主表 11 | `zzaa`(21) `zzab`(2) `zzac`(1) `zzad`(3) `zzae`(17) `zzaf`(1) `zzag`(1) `zzah`(2) `zzai`(1) `zzaj`(1) `zzak`(1) |
| 规格 / 关联 6 | `zzab_spec`(3)、`zzab_zzah`(2)、`zzac_zzah`(0)、`zzad_zzah`(0)、`zzae_zzah`(0)、`zzag_zzah`(0) |
| 公共服务 2 | `dictionary`(3660)、`file`(150) |
| 系统 / 权限 20 | `application` `article_comment` `authority` `authority_menu`(48) `authority_permission` `department` `enterprise` `error_log`(680) `field_dictionary` `menu`(37) `oauth2_authorization`(64) `oauth2_authorization_consent` `oauth2_registered_client` `operation_log`(381) `permission` `private_word` `subsystem` `user`(5) `user_authority`(8) `workflow_permission` |

> 全库仅 **2 个外键**（`user_authority` → `authority` / `user`）；业务表之间靠 5 张中间表关联，**无外键约束**。

---

## 2. 真实业务模型（表注释直接给出语义）

| 表 | 中文名 | 行 | 主键 | 对应小程序接口 |
|---|---|---|---|---|
| `zzaa` | 首页图片或视频 | 21 | `zzaa01` | `zzaaList/{limit}`、首页轮播 |
| `zzab` | 课程预约（课程） | 2 | `zzab01` | `zzabList/{类型}/{类别}`、`zzab/{id}`、`getHotCourse` |
| `zzab_spec` | 课程规格 | 3 | `zzab_spec01` | `zzab/{id}` 的 `specList` |
| `zzac` | 农场研学 | 1 | `zzac01` | `zzacList`、`zzac/{id}` |
| `zzad` | 团建活动 | 3 | `zzad01` | `zzadList`、`zzad/{id}` |
| `zzae` | 找搭子 | 17 | `zzae01` | `zzaeList`、`zzae/{id}` |
| `zzaf` | 体育用品 | 1 | `zzaf01` | `zzaf/{id}` |
| `zzag` | 赛事活动 | 1 | `zzag01` | `zzagList`、`zzag/{id}` |
| `zzah` | **场地预约（场地）** | 2 | `zzah01` | `zzahList`、`zzah/{id}` |
| `zzai` | 企业简介 | 1 | `zzai01` | `zzai/{id}` |
| `zzaj` | 场地建设 | 1 | `zzaj01` | `zzaj/{id}` |
| `zzak` | 视频号教学 | 1 | `zzak01` | `zzakList/{zzak02}`、`zzak/{id}` |
| `*_zzah` ×5 | 课程/研学/团建/搭子/赛事 ↔ 场地 | 2 | 复合主键 | 详情页的 `zzahMapList` |

**结构洞察**：`zzah`（场地）是关系中枢，5 张中间表都指向它 —— 这解释了小程序详情页为什么每个都要带 `zzahMapList`。

---

## 3. 字段语义（完整版见 `data/zzty_schema.json`）

所有业务表都有 5 个审计列：`created_by` / `created_date` / `last_modified_by` / `last_modified_date`（+ 主键）。字段规律高度一致：

| 语义 | 各表对应列 |
|---|---|
| 标题 / 名称 | `zzaa02` `zzab04` `zzac03` `zzad03` `zzae03` `zzaf06` `zzag02` `zzah02` `zzai02` `zzaj02` `zzak06` |
| 类型 / 分类 | `zzaa03` `zzab02/03` `zzac02` `zzad02` `zzae02` `zzag01` `zzah14` |
| 图片 | `zzaa05` `zzab11` `zzac12` `zzad13` `zzae12` `zzaf05` `zzag11` `zzah11` `zzai11` `zzaj09` `zzak05` |
| 视频 / 链接 | `zzaa06/07`、`zzaf07`(淘宝)、`zzak07`(feed-token)、`zzae14`(跳转) |
| 富文本详情 | `zzab09/10`、`zzac09/10/11`、`zzad10/11/12`、`zzae11`、`zzaf04`、`zzag08/09/10`、`zzah06/08/09/10`、`zzai07/08/09`、`zzaj06/07`、`zzak04` |
| 坐标 x / y | `zzac04/05`、`zzad04/05`、`zzae05/06`、`zzag03/04`、`zzah03/04`、`zzai03/04`、`zzaj03/04` |
| 价格 | `zzab08`、`zzab_spec03/05`(decimal 20,2)、`zzac08`、`zzad09`(decimal 18,2) |
| 联系电话 | `zzab13` `zzac14` `zzad15` `zzae15` `zzag13` `zzah13` `zzai10` `zzaj08` |
| 状态位 | `zzaa08` `zzab12` `zzac13` `zzad14` `zzae13` `zzag12` `zzah12` `zzak08`（`bit(1)`） |
| 排序 | `zzaa04` `zzab15` `zzac15` `zzad16` `zzae16` `zzag14` `zzah15` `zzaj10` `zzak09` |
| 热销标记 | `zzab14`（0 否 / 1 是）→ `getHotCourse` |
| 活动日期 | `zzag06`(开始) `zzag07`(结束)，`date` 类型 |

**接口参数全对上了**：`zzabList/{zzab02}/{zzab03}?zzab04=` = 类型 / 课程类别 / 课程名称；`zzagList/{limit}?zzag02=` = 标题名；`zzakList/{zzak02}` = 联系方式。

---

## 4. 公共服务表（此前判断为「缺口」的两项其实都在）

### `dictionary`（3660 行，21 个 `catalog_code`）

| 小程序会用到 | 行数 | 用途 |
|---|---|---|
| `kcyylx` 课程预约类型 | 3 | `zzab02` 下拉 |
| `kclb` 课程类别 | 2 | `zzab03` 下拉 |
| `jxlx` 教学类型 | 3 | 课程 |
| `xcx_cdyylx` 小程序场地预约类型 | 5 | `zzah14` |
| `ydlx` 运动类型 | 4 | `zzae02` |
| `sytpsplx` 首页图片或视频类型 | 11 | `zzaa03` |
| `zzah_zzah14` 球场类型 | 3 | 场地 |
| `xmfl` 项目分类 / `tcfl` 套餐分类 / `yylx` 预约类型 | 2 / 1 / 2 | 研学 / 团建 |
| 其余 | — | `jg` 籍贯 3521、`mz` 民族 56、`sszq` 所属镇区 24 等系统字典 |

结构：`catalog_code` / `catalog_name` / `code` / `name` / `state` / `hold1~3` → **`getDict/{code}` 就是 `WHERE catalog_code = ?`**。

### `file`（150 行）

`table_name` 取值：`marker`(62)、`article`(34)、`zzac`(10)、`zzab`(5+4)、`zzai`(4)、`router`(3)、`zzaf`(3)、`zzad`/`zzae`/`zzag`/`zzah`(各 2)，以及 `{entity}Image` / `{entity}Video` 这类命名（如 `zzabImage`、`zzafVideo`）。`type` 多为 `'2'` 或 NULL。

→ **`getFileList/{table}/{id}` = `WHERE table_name = ? AND table_Id = ?`**，且解释了小程序里 9 组 `{table}Video/{table}Image` 映射的由来。注意列名是 `table_Id`（大写 I）。

> 另外 `marker`(62) / `article`(34) / `router`(3) 的附件记录说明：**左步旅游导览数据也曾在这个库里**，与 Rust 侧 `zuobu.json` 是同一批数据的不同来源。

---

## 5. 迁移必须处理的 6 个格式坑

| 坑 | 实测 | 处理 |
|---|---|---|
| Windows 反斜杠路径 | `Upload\Picture\zzaa\b1d90....jpg` | 转 `/`；这正是小程序 `.replace(/\\/g,'/')` 的原因 |
| `bit(1)` | pymysql 返回 `b'\x01'` | 转 0/1 整数，否则 JSON 序列化失败 |
| `date` / `datetime` / `timestamp` | `2026-06-19` | 转 ISO TEXT，保持 Java 现网格式，否则 `new Date()` 会崩 |
| `decimal(18,2)/(20,2)` | 金额 | 转 **TEXT 保精度**，别用 REAL |
| 复合主键 | 5 张 `*_zzah` 是 `(实体ID, zzah01)` | DDL 用表级 `PRIMARY KEY (a,b)` |
| 无外键 | 业务表间只有中间表 | 迁移后靠应用层维护一致性 |

---

## 6. 对全面重构方案的影响（重要）

| 项 | 此前（schema 未知） | 现在（schema 已知） |
|---|---|---|
| 数据模型 | `zzty_entity(kind, data JSON)` 通用文档表 | **建议改为按真实 DDL 1:1 建 19 张表**：SQL 可直接过滤/排序/关联，`zzahMapList` 用 JOIN 而非应用层拼装，字段语义由中文注释驱动管理端表单 |
| 字段清单 | 「只能从现网 API 抓包推测」 | `data/zzty_schema.json` 已含全部列名 + 中文注释 + 类型 + 主键 + 索引 |
| 字典 / 附件 | 「无字典表、media_items 空」 | 生产库 `dictionary`(3660) / `file`(150) 直接迁 |
| 迁移成本 | 未知 | **主业务 51 行**，一次性导出秒级完成 |
| 12 遗留接口 | 「数据真源未确认」 | 库里有 `marker`/`article`/`router` 的 99 条附件记录，可一并核对 |

**三个选项**：

- **A′（推荐）**：执行生成的 `data/zzty_turso.sql` 在 Turso 建 19 张表，21 个现行接口直接写 SQL，v2 投影只需组装 4 种 DTO 形状。`rust/admin` 的 `content_types.field_schema` 可由 `zzty_schema.json` 的中文注释自动生成 12 类表单。
- **B′**：保留 `zzty_entity` 文档表，但把真实字段灌进 `data`、用真实 schema 生成 `field_schema` —— 改动小，但列表过滤/关联仍要应用层做。
- **C**：复用 `articles.kind + ext_json`（上一份报告的推荐）—— 现在不如 A′ 保真，因为字段语义已经清楚。

> `scripts/turso_bootstrap.py` 目前只建 `zzty_entity`，若走 A′ 需加一个 `--ddl data/zzty_turso.sql` 分支；`scripts/dump_zzty_schema.py --with-data` 可生成多表快照。这两处是下一步要补的代码。

---

## 7. 本轮已生成资产

| 文件 | 内容 |
|---|---|
| `scripts/dump_zzty_schema.py` | 只读 dump 工具，凭据走环境变量；类型映射、复合主键、索引、注释全部保留；默认**不导出数据**，`--with-data` 才生成快照 |
| `data/zzty_schema.json` | 39 张表完整结构（99 KB）：列 / MySQL 类型 / 中文注释 / 主键 / 索引 / 行数 / 是否导出 |
| `data/zzty_turso.sql` | 19 张业务表的 **libSQL/SQLite 方言 DDL**（11 KB），含 `/* 中文注释 */` 与索引 |
| `PROD_DB_ANALYSIS.md` | 本报告 |

> 未运行 `--with-data`，因此没有把任何业务数据内容落到本地磁盘。需要灌库时再显式执行一次。

---

## 8. 待确认

1. 是否采用 **A′ 真实 DDL** 方案（会调整已落地的 `zzty/` 模块与 `turso_bootstrap.py`）。
2. 是否导出数据快照（含联系电话等业务字段，属小程序本来就会展示的内容，但仍建议确认）。
3. 12 个遗留接口对应的 `marker`/`article`/`router` 正文数据是否也从这个库迁（当前 Rust 侧用 `zuobu.json`）。
4. `file.store_name` 与 `/files` 卷（约 1013 文件 / 2 GB）的实际路径映射规则。
5. 系统表（user / oauth2 / authority / log）确认不迁，改由 `rust/server` 的 `users` / `api_keys` / `audit_log` 承接。
