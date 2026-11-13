# R3 任务报告：单一真源（ADR-0002）

> 依据《项目重构工程标准 V1.0》§5.3 任务交付格式 / §2.11 / §6。
> 完成时间：2026-11-13 11:35（GMT+8）。前置：R0（git 基线）、R1（三道护栏）、R2（事务边界）均已完成；R3 与 R2 串行（同改 `store.rs`）。

## 任务目标

把「业务域清单 / 字段清单 / 读取列 / 权限码」统一到数据库元数据这一唯一真源，消除 `store.rs::KINDS`、`content_types` 表、`schema.rs` 的 `.filter(asset)`、客户端 `schema_merged()` 补洞这 4 套并存表示；提供 `SCHEMA_REGISTRY=off` 回滚开关；**不改变现有 11 个业务域的接口行为**（12 端点摘要 0 差异）。

## 现状与问题

R3 前同一批业务事实有 4 套手工表示：新增一个业务域要改 Rust 常量 + DB 表 + schema 输出 + 客户端补洞并重新编译；`resources.rs` 注释自述的历史教训是「漏登记字段 → 通用网关静默丢弃 → 后台保存成功但字段不变」。权限码名义上「两端严格镜像」，实际后端 `P` 只有 43 项且无引用点、前端 100 项且真正在用。

## 源码证据（本轮读真实源码/库后的核查）

| 结论 | 证据 |
| --- | --- |
| 4 套真源 | `git show refactor-baseline-20261112:rust/server/src/zzty/store.rs:28-40`（`KINDS` 12 项含 asset + `SELECT_COLS` 27 列）；`schema.rs:360-368` `.filter(k != "asset")`；`zzclient.py:233-269` 逐个 `GET /schema/{kind}` 补洞；`cms.db.content_types` 11 行无 asset |
| **权限漂移比 ADR 初稿更严重** | `perm.rs::P` 43 项、全仓仅定义处 1 处引用；`admin/src/config/permissions.ts::P` 100 项；59 项 TS 独有、2 项 Rust 独有、0 项值冲突。ADR 表格写「严格镜像」不成立 |
| 种子文件不是运行时真源 | `data/zuobu.types.json` 的 `types` 仅 3 项（`post` / `marker` / `route` 类导览域），与库中 11 个内容域完全不同；`ensure_seeded` 且只在空库时播种 |
| 物理列已有半套机制 | `resources.rs:85` `hydrate_columns()` 早已用 `PRAGMA table_info` 自动补齐漏登记列（只读）；R3 只需统一入口，未重写网关 |
| 后台菜单无需改前端 | `admin/src/routes/zzty/content.tsx:56-60` 的 tabs 直接取 `/zb/api/v2/schema` 的 `kinds`；只要 `/schema` 的域清单来自 DB，新域自动出现 |
| 12 端点含 `/kinds` `/health` `/manage/overview` | `capture_baseline.py:37-50`；三者都引用 `store::KINDS`，必须保持 12 项与顺序一致 |

## 目标设计

`ADR-0002` 决策 1–5。本轮新增 `zzty/registry.rs::SchemaRegistry`：启动期一次读库（`content_types` + `field_def` + `PRAGMA`），进程内快照带 `version`；代码常量降级为**回滚基准 + 一致性断言**，不再是运行时真源。决策 4 的「生成整个 `permissions.ts`」按风险收窄为「生成 `permissions.generated.ts` 的 `P`，`permissions.ts` re-export」，理由与未覆盖项写入 ADR。

## 修改范围

| 文件 | 类型 | 内容 |
| --- | --- | --- |
| `rust/server/src/zzty/registry.rs` | 新增 | SchemaRegistry：`enabled/LEGACY_KINDS/LEGACY_SELECT_COLS/is_ident/pragma_columns/build_snapshot/derive_select_cols/reload/bootstrap/all_kinds/visible_kinds/is_kind/select_cols/version/status` + 6 个 Rust 单测 |
| `rust/server/src/zzty/store.rs` | 修改 | 删除 `KINDS` / `SELECT_COLS` 硬编码；`is_kind` / `cols_prefixed` / `row_entity` 改走 registry（列逐项白名单 + PRAGMA 校验） |
| `rust/server/src/zzty/schema.rs` / `mod.rs` / `admin.rs` | 修改 | `full_schema` 去 `.filter(asset)` 改 `visible_kinds()`；`/kinds` `/health` 改 `all_kinds()`；新增只读自检端点 `/registry`；overview 补零改 `all_kinds()`；`seed_fields` / `patch_field` 写后 `bump_registry` |
| `rust/server/src/content_types.rs` / `db.rs` / `resources.rs` | 修改 | 启动期 `INSERT OR IGNORE` 补 asset 内部域行（不写 `_migrations`）；bootstrap 载入顺序；`hydrate_columns` 的 PRAGMA 统一走 registry 缓存；`put_type` / `reseed` 写后 bump |
| `rust/server/src/perm.rs` | 修改 | `P` 43 → **102**（补齐 59 项 TS 独有），成为唯一真源 |
| `rust/admin/src/config/permissions.generated.ts` / `permissions.ts` | 新增/修改 | 生成文件带来源 sha256 头；`permissions.ts` 删除内嵌 `P` 改为 `export { P }` re-export |
| `rust/zzmcp/zzclient.py` | 修改 | 删除逐个 `GET /schema/{kind}` 补洞，改为合并 `/schema`（字段元数据）+ `/kinds`（域清单）；缓存加 `kindsComplete` 标记使旧缓存自动失效 |
| `docs/engineering/baseline/` 4 脚本 | 新增 | `gen_permissions.py` / `check_permissions.py` / `ssot_http_test.py` / `run_r3.py` |
| `docs/engineering/baseline/reconcile_readonly.py` | 修改 | **R1 护栏断言升级**：K003 由「运行时 == `store.rs::KINDS`」改为「运行时 == `content_types` 全部域」，新增 K006「`LEGACY_KINDS` ⊆ 运行时域」（DRIFT 级）；断言数 58 → 59 |
| `docs/engineering/ADR/ADR-0002-*.md` / `05_ACCEPTANCE_PRECHECK.md` / `06_REFACTOR_ROADMAP.md` / `10_R3_REPORT.md` / `.gitignore` / `R3_DEPLOY_LOG.txt` | 修改/新增 | 状态回填、事实纠偏、交付报告、发布记录、忽略运行产物 |

**未改**：`cmsdb.rs`、`ai.rs`、`audit.rs`、`webdist/`、`h5dist/`、小程序、官网/H5 页面源码、`rust/admin/dist/` 之外的业务组件（仅 `permissions.ts` 一处）。

## 数据影响

- **无表结构变更、无新增迁移**。`_migrations` 与 DDL / 中文注释摘要相对 R0 **0 差异**（`run_r2.py` 实测）。
- **唯一生产数据变化**：启动期 `INSERT OR IGNORE` 往 `content_types` 补 1 行 `asset`（`enabled=0, sort_order=99`），11 → 12 行；`articles` 仍 56 行，其它表 0 变化。
- **WAL 说明（如实）**：库为 `journal_mode=wal`，写入落在 `cms.db-wal`；`cms.db` 主文件 sha256 前后都是 `40caef66f052f95d…`，但**不能据此断言逻辑数据未变** —— 逻辑变更由 `content_types` 行数与 `/registry` 实测确认。备份用 SQLite `backup()` API（WAL 安全）：`rust/server/backups/cms.db.before_r3_20261113_112607.db`（3,153,920 bytes，插入 asset 行之前）。
- 所有写测试都在**影子库**（临时目录副本）上进行，生产库 sha256 在 SSOT / 事务测试前后均为 `40caef66f052f95d…`。

## 接口影响

- **无破坏性变更**：`run_r2.py` / `run_r3.py` 实测 12 端点摘要 vs R0 tag **0 差异**，Schema / 注释 / 迁移摘要 **0 差异**；`/kinds`、`/health.kinds` 仍 12 项且顺序一致，`/schema` 仍 11 可见域，`/schema/course`、`/course` 等逐字段不变。
- **新增** `GET /zb/api/v2/registry`（只读自检：mode / version / kinds / visibleKinds / selectCols / degraded），不在 12 端点基线内。
- 写失败错误文案、成功信封、状态默认值、删除语义**均未改动**（R2 的事务边界保持不变）。

## 业务语义影响

**一处，已实测无回归**：`asset` 从「只存在于代码白名单的域」变成 `content_types` 里 `enabled=0` 的内部域 —— `/schema` 仍不展示它（后台菜单不变），但 `/kinds` 仍暴露它。客户端 `schema_merged()` 不再逐个拉单域 schema，改由 `/kinds` 提供完整域清单，分类器候选域因此仍含 asset（`_verify_classify.py` 15/15）。

**其余无**：`status` 默认值（ADR-0004 仍 Proposed）、分类主次规则、物理删除、权限校验逻辑（`Role::perms` / `perm_matches`）逐字未动 —— 只补齐了 `P` 常量表，校验行为不变。

## 实施内容

1. `registry::build_snapshot()` 从 `content_types` 读全部域（`ORDER BY sort_order, kind`）与 `field_def`；`version` = `ct=行数/MAX(updated_at)|fd=行数/MAX(updated_at)`，写后显式 `reload()` bump，**不轮询**。
2. **实施红线**：所有拼进 SQL 的列名先过 `is_ident()`（`^[a-z][a-z0-9_]*$`）+ 存在于 `PRAGMA table_info(articles)`；`derive_select_cols()` = 框架列 ∪ `field_def.store='column'` 声明列，顺序沿用旧 27 列、新增列按名追加；旧列缺失即整体回退（防静默丢字段）。
3. 一致性断言从 ADR 原文的「完全相等否则启动失败」纠偏为**单向子集**（`LEGACY_KINDS ⊆ DB 域`）—— 否则「新增域只改 DB」会反过来让服务起不来。断言失败/读库异常不 panic，降级 LEGACY 并在 `/registry` 暴露 `degraded=true`。
4. `asset` 补齐用 `INSERT OR IGNORE`（只补不覆盖），且**刻意不写 `_migrations`**，保证 R0 基线摘要不变。
5. 权限：`gen_permissions.py` 从 `perm.rs` 解析 102 项生成 `permissions.generated.ts`（头部带来源 sha256）；`check_permissions.py` 比集合 + hash + 「`permissions.ts` 不得再内嵌 P」。
6. 客户端：`schema_merged()` 合并两个服务端真源端点，缓存带 `kindsComplete` 标记自动淘汰旧缓存。
7. R1 护栏随架构演进升级（断言强度不降：从「等于源码常量」改为「等于 DB 真源」，并新增回滚基准监控）。
8. 4 次影子实例启动对照 + 1 次 flag 回退，全部在 `ssot_http_test.py` 中一次跑完。

## 测试命令

```bash
cd rust/server && cargo test
python docs/engineering/baseline/run_r3.py                 # R3 统一验收（内含 run_r2.py）
python docs/engineering/baseline/ssot_http_test.py --exe rust/server/target/debug/cms-server-r3.exe --port 18090
python docs/engineering/baseline/check_permissions.py
python docs/engineering/baseline/gen_permissions.py --check
cd rust/admin && node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
cd rust/admin && node node_modules/vitest/vitest.mjs run
cd rust/zzmcp && python _verify_classify.py && python _verify_query.py
```

## 测试结果（原始输出摘要）

| 项 | 结果 |
| --- | --- |
| `cargo test` | **31 passed; 0 failed**（R2 的 25 + R3 新增 6：`snapshot_keeps_legacy_kinds_and_hides_internal`、`new_domain_from_db_only_needs_one_row`、`missing_legacy_domain_is_rejected`、`new_column_in_field_def_is_picked_up`、`injected_or_nonexistent_column_is_rejected`、`ident_whitelist`） |
| `run_r3.py` | **8 PASS / 0 FAIL**：R2 固定验收 5/5、权限契约 6/6、生成文件新鲜度、SSOT 23/23、分类 15/15、查询 37/37、tsc 0、vitest 130/130 |
| `run_r2.py` | **5 PASS / 0 FAIL**：R1 护栏 PASS、事务 HTTP 12/12、12 端点 0 差异、Schema/注释/迁移 0 差异 |
| R1 只读对账 | **59 项**：带基线 PASS 57 / KNOWN 1 / DRIFT 1 / **FAIL 0**；总判定 PASS。K004「content_types 覆盖全部业务域」由 R2 时的 DRIFT 转 **PASS**（asset 补齐的直接效果）。严格模式仍如实报 1 FAIL（R1 起既有的 2 条孤儿附件） |
| `ssot_http_test.py` | **23 PASS / 0 FAIL**（详见下节对照实验） |
| `check_permissions.py` | **6 PASS / 0 FAIL**：rust=102 ts=102、键集合差 0、值冲突 0、sha256 一致、`permissions.ts` 无内嵌 P、re-export 存在 |
| 回归 | tsc **0 errors**；vitest **130/130**；分类 **15/15 (100%)**；查询 **37/37**（覆盖 12/12 域）；R2 事务 HTTP **12/12**；`CONTENT_SERVICE=off` 对照 **11/11** |
| 入口健康 | 部署后 6/6：8088 / 5188 `/healthz`、`/zb/api/v2/health`、`/site/`、`/H5/`、`/zzty/overview` 全部 200 |

## 关键对照实验（`ssot_http_test.py`，同一 R3 二进制）

| 阶段 | 只改什么 | 实测结果 |
| --- | --- | --- |
| A 基线 | 无 | `/kinds` 12 域、`/schema` 11 可见域、`/r3probe` 400、`mode=database` |
| **B 新增业务域** | `content_types` 1 行 + `field_def` 1 行（**不改/不重编译 Rust**） | `/kinds` 12→13、`/health` 同步、`/schema` 11→12（后台菜单数据源）、`/schema/r3probe` 200 含 `probeNote`、`/r3probe` 400→200、`/manage/overview.byKind` 自动补零、`version` 由 `ct=12` bump 到 `ct=13`；**既有 7 端点摘要 0 差异** |
| D 动态列 | `field_def` 1 行指向 `articles.visibility` | `selectCols` 27→28，`/course?limit=20` 真的读出 `visibility`（与 B 分开，避免「0 差异」自相矛盾） |
| E 元数据可见性 | `asset.enabled` 0→1 | `/schema` 11→13 可见域，证明不再靠代码 `.filter(asset)` |
| **C 回滚开关** | 环境变量 `SCHEMA_REGISTRY=off` | `mode=legacy`、`/kinds` 回 12 域、`/r3probe` 回 400 |

生产库 sha256 全程 `40caef66f052f95d…` 未变。

## 发布记录

1. 构建：`cargo build --target-dir E:/Rust/cargo/targets/...` 成功；末步复制 `target/debug/cms-server.exe` 因**运行进程占用**报 `os error 5`（与 R2 相同），改用编译中间产物 `cms_server.exe` 复制为 `cms-server-r3.exe`。
2. 前端：`vite build` 第一次被沙箱 `safe-delete` 钩子拦截（`genie-trash ... ETIMEDOUT`，发生在 `emptyOutDir`）；把旧 `dist` 改名为 `dist.bak-r3/` 后构建到全新目录，**exit 0**，资源前缀 `/assets/...` 校验正常。
3. 部署：`R3_DEPLOY_LOG.txt` 保留**两次**记录 —— 第一次 `Stop-ScheduledTask` 后 `Wait-Process` 判断出现竞态（`PROC_AFTER_STOP=True` 但 `FINAL_PIDS=` 空），脚本保守 `ABORT_REPLACE` 未换文件；确认 `PROC_BEFORE=0` 后第二次成功：旧 exe → `.bak-r3`（sha `98A26D3D…`），新 exe sha `59B6EA44…`，`ZZTY-CmsServer` Running（PID 33128）。**如实保留失败尝试，未粉饰。**
4. 运行态：`/registry` = `mode=database / degraded=false / version=ct=12/...|fd=65/...`、`kinds=12`、`visibleKinds=11`、`selectCols=27`；`content_types` 12 行（asset `enabled=0`），`articles` 56 行。
5. ⚠️ 重启后**旧 JWT 全部失效**（`.env` 未设 `JWT_SECRET`），后台需重新登录 `owner / demo1234`；只读端点与三端页面不受影响。

## 风险与未完成事项（如实登记）

1. **角色→权限矩阵仍双写**：`perm.rs::Role::perms()` 与 `ROLE_PERMS` 实测 editor 5/1、viewer 1/2 项差异（`check_permissions.py` 的 advisory，不阻塞 R3）。归 R4 / P6。
2. `content_types.field_schema` 历史 JSON 与 `field_def` 并存：运行时已不用前者，但数据仍在，未清理（§7 不夹带数据清理）。归 R6。
3. `api_keys.scopes` 权限目录未纳入契约测试。归 R4。
4. **Turso 远端后端未实测**：`PRAGMA table_info` / `MAX(updated_at)` 在远端 backend 的行为待验证；本地 SQLite 路径已全量验证。降级路径存在（读库失败 → LEGACY）。
5. ADR 原文纠偏 3 处：①「不一致即启动失败」改为单向子集断言；②「asset 行可 DELETE 回退」不严谨（启动期幂等补回）；③「彻底删 `schema_merged` 补洞」会弄丢分类器 asset（实测删干净后 14/15、exit 1，已改为合并 `/kinds`）。三处均已写入 ADR。
6. R1 护栏 K003 因删除 `store.rs::KINDS` 而 FAIL —— 这是**断言前提过时**，已升级为 DB 真源并新增 K006，断言数 58→59、强度不降；未删除或弱化任何断言。
7. 其余 3 个写入口、`operationId`、审计闭环（R4）；配置版本化（R5）；四端 UI 回归、三角色权限矩阵、Linux 主机实跑（P6）；2 条历史孤儿附件（R1，需单独授权）—— 均未在 R3 处理。
8. `SELECT_COLS` 的「输出语义键映射」（`cover` / `startAt` / 分转元 / `validCoord`）仍在 `row_entity` 代码中：这是渲染逻辑，不是业务事实，DB 只决定读哪些物理列。
9. `cargo build` / `cargo test` 期间出现 `failed to clean the build directory ... os error 5`（incremental 锁被占用），不影响编译与测试结果；`cargo build` 覆盖运行中 exe 的失败说明「以后发布必须先停服务再编译」。
10. 部署与构建各有一处环境钩子/竞态（见发布记录 2、3），已保留原始日志。

## 回滚路径

| # | 路径 | 适用 |
| --- | --- | --- |
| 1 | `SCHEMA_REGISTRY=off` 重启 | 即时回到 R2 硬编码清单（已端到端实测） |
| 2 | 换回 `cms-server.exe.bak-r3`（R2 二进制） | 整包回退 Rust 侧 |
| 3 | `rust/admin/dist.bak-r3/` 覆盖 `dist/` 并重启 | 回退前端静态产物（SPA `index.html` 内存缓存，必须重启） |
| 4 | 还原 `backups/cms.db.before_r3_20261113_112607.db` | 回退 asset 行插入；注意单独 `DELETE asset` 会在下次启动被 `INSERT OR IGNORE` 补回 |

## 结论

R3 已完成并**部署到正在运行的服务**：业务域、读取列、权限码三类事实收敛到数据库/单一生成源，「新增业务域只改 DB 元数据」由 23/23 端到端对照证明，12 端点行为 0 差异，权限双真源漂移（43 vs 100）修复为 102 == 102。A02「模型统一」由 🔴 升 🟡（仍余矩阵与历史列）。**仍不具备阶段验收条件**：写入口收敛、审计闭环、配置版本化、四端 UI 与 Linux 实跑未完成，评分 61.0 未重算（留 P6 统一复评）。

**下一步 R4（写入口收敛 + 审计闭环）**，与 R3 同样涉及 `resources.rs` / `ai.rs`，必须串行；每个增量固定先跑 `python docs/engineering/baseline/run_r3.py`。
