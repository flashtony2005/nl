# 全面重构蓝图 · Rust + Turso 单主（无 MySQL、无 Java）

> 核验日期：2026-11-09 ｜ 决策链：`Turso 为主，全面重构` → `不要 MySQL` → `不要 JAVA`  
> 前版「MySQL 主 + ETL 同步 + Java 保留」方案**已全部作废**，本文为最终基线。

> ⚠️ **13:50 前提更新**：本文多处写「仓库 0 个 SQL 脚本、生产 schema 不可得」，该前提**已解除** —— 用户提供了生产 MySQL `zzty` 库只读访问，已取得 39 张表、全部字段中文注释与 19 张业务表的真实 DDL（见 `PROD_DB_ANALYSIS.md`、`data/zzty_schema.json`、`data/zzty_turso.sql`）。因此第 2 节「用 `zzty_entity` JSON 文档表绕开未知 schema」不再是唯一选择，**建议改按真实 DDL 1:1 建表**；第 7 节「历史数据来源未定」也已有明确路径（一次性只读 dump）。其余架构决策（Turso 单主、无 Java、换 `rust/admin`、三拍上线）不变。

---

## 0. 最终架构

**一个进程、一个库、一套管理台。**

| 层   | 最终形态                                                               |
| --- | ------------------------------------------------------------------ |
| 数据库 | **Turso（libSQL）单主**。无 MySQL、无 ETL / 双写 / CDC                       |
| 后台  | `rust/server`（Axum 0.8 + `CmsDb`，`TURSO_URL` 直连），单进程 8088          |
| 管理端 | **`rust/admin`**（现成 TanStack + JWT/RBAC + 通用资源网关），弃用 `webapp/main` |
| C 端 | `zzty-mini`（契约 v2）；H5 可用 `rust/mobile`                             |
| 附件  | `/files` 卷由 Rust 直读，**不入库**                                        |
| 契约  | `contracts/v2.yaml`（两端唯一活文件）                                       |

### 本轮已实际落地（可验证）

| 文件                                | 内容                                                                                                                    | 状态   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---- |
| `rust/server/src/zzty/store.rs`   | `zzty_entity(kind, data JSON)` 通用实体表 + 白名单 + list/one/upsert/remove；兼容 Turso(`RowData::Named`) 与本地 SQLite(`Sea`) 两种后端 | ✅ 新增 |
| `rust/server/src/zzty/mod.rs`     | `/zb/api/v2` 路由：`health` / `tables` / `{kind}` / `{kind}/{id}`，统一 `{ok,data}`；写接口由 `X-Admin-Token` 门禁，未配置即禁用          | ✅ 新增 |
| `rust/server/src/main.rs`         | 加 `mod zzty;` + `.nest_service("/zb/api/v2", zzty::router(st.db.clone()))` 两行                                         | ✅ 改动 |
| `contracts/v2.yaml`               | 共享契约 v2：版本头、DTO、附件规格、业务域白名单、退役清单                                                                                      | ✅ 新增 |
| `scripts/turso_bootstrap.py`      | 纯 libSQL HTTP 建表 + 导入 JSON 快照；**标准库实现，不连 MySQL、不依赖 Java**                                                             | ✅ 新增 |
| `data/zzty_snapshot.example.json` | 历史数据快照格式示例                                                                                                            | ✅ 新增 |
| **编译验证**                          | `cd rust/server && cargo check --offline` → **exit 0，48.96s，`Finished dev profile`**                                  | ✅ 通过 |

> 编译输出末尾有一条 Windows 构建目录清理失败（`reqwest ... .lock` 拒绝访问 os error 5），不影响编译结果。原有 19 条 warning 属存量；新增模块的 3 条 dead_code 已用模块级 allow 收敛。

---

## 1. 关键决策：为什么直接弃用 `webapp/main`

`webapp/main` 死绑 Java：

- `package.json` 依赖私有包 `react-infosys`（`npm:@infosys/react-infosys@^1.2.0`），仓库内无源码；
- `src/app/config/oauth2-config.ts:3-24`：`/oauth2/token`、`/oauth2/authorize`、`system/api/account`、`clientId=browser`、Basic `YnJvd3Nlcjpicm93c2Vy`，授权码 + refresh 全由 Java 私有包实现。

**不要 Java 后，与其在 Rust 里重写 OAuth2 授权服务器去迁就一个不可改的私有前端，不如直接换管理端。** `rust/admin` 本来就是这套 Rust 原型的自带管理台：`/api/{table}` 通用资源网关、JWT / Argon2、RBAC、API Key、审计、上传，全部现成且已经跑在同一进程里。

→ 省掉全项目最大的黑盒，`webapp/main` 连同 `react-infosys` 一起退役。

---

## 2. 数据模型重构：不依赖 MySQL schema

**问题**：Java 仓库 **0 个 SQL 脚本**（`ddl-auto: none` + `liquibase.enabled: false`），`zzaa`~`zzak` 12 张宽表（每张 `zzXX01..16` 编号列）的真实列定义不可得。既然不要 MySQL，就不该去猜 schema。

**方案**：收敛成一张通用实体表（已落地）：

```sql
CREATE TABLE IF NOT EXISTS zzty_entity (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,   -- zzaa / zzab / ... / dictionary / file
  data        TEXT NOT NULL,   -- 整行 JSON，字段名原样保留
  updated_at  TEXT NOT NULL
);
CREATE INDEX idx_zzty_entity_kind_updated ON zzty_entity(kind, updated_at DESC);
```

| 收益                                  | 代价                                                      |
| ----------------------------------- | ------------------------------------------------------- |
| 不需要生产 schema，不用猜字段                  | 跨行按 `zzXX03` 条件过滤需在应用层或表达式索引上做                          |
| 小程序读到的仍是 `zzXX01..16`，41 个页面字段名不改   | 无法用 SQL 直接 JOIN；关联（如 `specList`/`zzahMapList`）由 v2 投影组装 |
| 加字段无需 `ALTER TABLE`，Turso 单写者下少一次迁移 | 数据量上来后要加表达式索引（当前规模小，可接受）                                |
| 一张表覆盖 12 业务域 + 字典 + 附件元数据           | —                                                       |

**表名只来自 `store.rs::KINDS` 白名单**，SQL 里不拼接用户输入，杜绝注入。

---

## 3. 历史数据：唯一还需「旧系统」的环节

用户要求运行时不要 MySQL / Java —— 已满足（`scripts/turso_bootstrap.py` 与 Rust 代码里零连接）。但**历史业务数据**仍需一次性取出，三选一：

| 选项        | 做法                                               | 是否碰旧系统                          |
| --------- | ------------------------------------------------ | ------------------------------- |
| **A（推荐）** | 从现网只读接口 `/zb/api/web/**` 拉一份 JSON 快照，按 `kind` 归档 | 一次性 HTTP 只读，不改 Java 代码、不连 MySQL |
| B         | 一次性 `mysqldump` 导出后转 JSON，转完即删                   | 仅迁移期，之后彻底无 MySQL                |
| C         | 不迁历史数据，运营在 `rust/admin` 重新录入                     | 完全不碰                            |

快照格式见 `data/zzty_snapshot.example.json`，导入命令：

```bash
export TURSO_URL=libsql://<db>-<org>.turso.io
export TURSO_AUTH_TOKEN=<token>
python scripts/turso_bootstrap.py --snapshot data/zzty_snapshot.json --dry-run
python scripts/turso_bootstrap.py --snapshot data/zzty_snapshot.json
```



> ⚠️ 这是唯一需要用户拍板的输入：**历史数据从哪来**。不选 C 就必须提供现网只读访问或一次性 dump。



---

## 4. 功能实现清单

### 4.1 C 端接口（`/zb/api/v2`）

| 组                                                 | 实现                                                                                                                            |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 9 个列表（`zzaaList` / `zzabList` / `getHotCourse` 等） | `GET /zb/api/v2/{kind}?limit=N`，`store::list` 按 `kind` + `updated_at` 排序；过滤参数在 v2 投影层做                                        |
| 10 个详情（`zzab` / `zzac` / `zzad` / `zzag` 等）       | `GET /zb/api/v2/{kind}/{id}`；**v1 投影**还原 4 种历史形状（含 `specList` / `zzahMapList`），**v2 投影**输出 `{entity, relations}`，共用同一份 `data` |
| `getDict/{code}`                                  | `kind=dictionary`，按 `data.code` 过滤                                                                                            |
| `getFileList/{table}/{id}`                        | `kind=file`，按 `data.table_name/table_id` 过滤                                                                                   |
| 12 个遗留接口                                          | 继续由 `zuobu.rs` 的 `/zb/api/web/**` 提供，数据来自 `zuobu.json` / `articles` 表；**数据真源是否等同现网，未确认**                                      |

### 4.2 管理端（`rust/admin`）

- 在 `resources.rs` 白名单加 `zzty-entities`（或直接用 `/zb/api/v2` 写接口 + `X-Admin-Token`），让运营维护 12 个业务域。
- 登录走现成 JWT/RBAC，不再有 OAuth2、不再有 `react-infosys`。
- 文件上传写 `/files` 卷 + `kind=file` 元数据，复用 `upload.rs`。

### 4.3 附件与登录

- 附件前缀统一：`/api/file/download/**` + `thumb/{128,256,512,768,1024}/`（现 `zuobu.rs:1009` 只支持 256/512）；`safe_rel` 前先做 `\`→`/` 规范化；补 mp4 Range 206。
- 微信登录：`POST /zb/api/v2/wxLogin {code}` → `reqwest` 调 code2session → 自有 JWT；**删掉小程序 3 处硬编码 appsecret**（`pages/my/my.js:66`、`pages/Forward/index.js:226/366`）。

### 4.4 小程序端（同时改）

| P  | 文件                      | 改什么                                                               |
| -- | ----------------------- | ----------------------------------------------------------------- |
| P0 | `config/config.js`      | develop/trial/release 四分支现在全打生产域名，先分开环境；合并 `thumb`/`thumb512`     |
| P0 | `api/api.js`            | 33 接口单点收敛到 v2，在此层归一化 DTO，**31 个页面基本不动**                           |
| P1 | `utils/request.js`      | `X-Client-Ver`、错误 reject、幂等 GET 重试 1 次                            |
| P1 | 登录 3 处 + `app.js:15-19` | secret 服务端化                                                       |
| P2 | 页面散点                    | 删 `.replace(/\\/g,'/')`、富文本路径正则、`JSON.parse(markerList/polyline)` |
| P2 | 6 处 `bookSite()`        | 全是「预约提交成功」假 Toast，需产品决策                                           |
| P3 | `utils/setting.js`      | `CACHE_LIST_TIME=1800s` 收敛，按 `X-Data-Version` 失效                  |

---

## 5. 退役清单（**暂未删除**，保留作回滚基线）

| 类别      | 路径                                                                                                                                |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Java 后台 | `auth-service/`、`system-service/`、`file-service/`、`zzty-service/`、`develop-service/`、`common/`、`main-app/`                        |
| Java 构建 | `build.gradle`、`settings.gradle`、`gradle/`、`gradlew*`、`gradle.properties`、`Dockerfile`                                            |
| 旧管理前端   | `webapp/main/`（含 `react-infosys` 依赖）                                                                                              |
| MySQL   | 所有 `datasource.yml` 连接配置、MySQL 实例                                                                                                 |
| Java 部署 | `deployment/kubernetes/*/app.yaml` 中 `app: zbadmin` / `zzty.jar` / `/management/health` 探针、`.gitlab-ci.yml` 的 `SERVICE_NAME=zzty` |
| 双写/同步   | 前版设计的 ETL / CDC 脚本（不再需要）                                                                                                          |

> 我没有删除任何文件。理由：全面重构期间旧系统是唯一回滚基线，等新链路灰度验证通过再归档更稳妥。需要清理时说一声，我会先备份再分批删。

---

## 6. 部署与上线

**环境变量**（`rust/server/.env`，生产由容器注入）：  
`TURSO_URL`、`TURSO_AUTH_TOKEN`、`JWT_SECRET`、`ZZTY_ADMIN_TOKEN`、`ZBFILES_DIR`、`PUBLIC_BASE_URL`；不再有 `DATABASE_URL=sqlite:./cms.db` 作为主库。

**nginx**：最终只保留 `proxy_pass http://cms-server:8088`，去掉 11 个 Java 前缀。K8s liveness 改用 `/healthz`，或给 Rust 加 `/management/health` 别名。

**上线节奏（重要）**：虽然最终态没有 Java，但**迁移期不能同时退役 Java**：

1. **阶段 A（双跑）**：Rust + Turso 上线，nginx 按 `/zb/api/v2/`、`/zb/api/web/`、`/api/file/download/` 灰度切流；Java 部署保持不动作为回滚兜底。小程序仍是旧版（v1 兼容层）。
2. **阶段 B（发版）**：小程序提审，新版带 `X-Client-Ver: v2`。后台继续 v1/v2 双兼容——审核 + 冷启动延迟意味着线上长期有两版小程序。
3. **阶段 C（收口）**：旧版流量 < 1% 且观察指标稳定后，下线 v1 投影、**再**退役 Java 与 MySQL。

**观察指标**：v1/v2 请求占比、4xx/5xx、图片 404、字段 diff、P99、Turso 写入成功率。

---

## 7. 风险与待确认

1. ⚠️ **历史数据来源未定**（第 3 节三选一），这是当前唯一阻塞灌数的输入。
2. ⚠️ **窗口期仍需 Java 兜底**：直接删 Java 会失去回滚能力，阶段 A/C 顺序不能颠倒。
3. ⚠️ `resources.rs:84-89` 的 `PRAGMA table_info` 在 Turso HTTP pipeline 下能否执行，**待验证**；25 个既有迁移在全新 Turso 空库能否全量跑通（`ALTER TABLE ADD COLUMN`、lenient 错误匹配）也需实测。
4. `cmsdb.rs:312-315` 记过 `V::Double` 静默写 NULL 的 bug（已修），数值/日期列迁移后要逐表复测；`datetime` 必须对齐 Java 现网格式，否则 `event/detail.js:56-57` 的 `new Date()` 会崩。
5. **Turso 单写者**：写全走 primary（15-50ms，单库约 1k-5k writes/s）。当前小程序纯只读、写只有管理端低频操作，不受影响；将来加订单/支付需重评。
6. **远端 HTTP 直连不是 embedded replica**：每次查询一次网络 RTT，无本地副本。21 个接口要加 3 秒 TTL 缓存（复用 `zuobu.rs` 模式）。
7. 12 个遗留接口的数据真源（`zuobu.json`，2026-11-06 导出）是否等同现网，**未确认**。
8. `rust/admin` 需新增业务域维护页面；现有通用网关能力足够，但页面要接。
9. 2 GB `/files` 卷在 Turso 云部署下的挂载位置未定。
10. appsecret 已泄露在客户端 3 处，建议先在微信后台轮换。

---

## 附：关键证据路径

| 事实                   | 路径                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 管理端 OAuth2 绑定        | `webapp/main/src/app/config/oauth2-config.ts:3-24`、`package.json`（react-infosys）                                         |
| Turso 后端实现           | `rust/server/src/cmsdb.rs:1-10`、`:127-170`、`:302-475`                                                                    |
| Turso 切换开关           | `rust/server/src/db.rs:17-24`、`.env.example:29-31`                                                                       |
| 迁移机制 / 删预约表          | `rust/server/src/db.rs:43`、`:1058-1107`、`:1011-1022`                                                                     |
| 兼容层 16 端点 / 挂载       | `rust/server/src/zuobu.rs:1126-1152`、`main.rs:370-372`                                                                   |
| 缩略图规格                | `rust/server/src/zuobu.rs:1009`                                                                                          |
| 小程序 33 接口 / 环境 / 请求层 | `zzty-mini/api/api.js:20-170`、`config/config.js:9-23`、`utils/request.js:30-52`                                           |
| 硬编码 secret / 假提交     | `pages/my/my.js:66`、`pages/Forward/index.js:226/366`；6 处 `bookSite()`                                                    |
| 本轮新增                 | `rust/server/src/zzty/{mod,store}.rs`、`contracts/v2.yaml`、`scripts/turso_bootstrap.py`、`data/zzty_snapshot.example.json` |
