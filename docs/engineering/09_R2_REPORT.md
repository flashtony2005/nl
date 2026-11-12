# R2 任务报告：内容写入事务边界（ADR-0003 第 1 步）

> 依据《项目重构工程标准 V1.0》§5.3 任务交付格式 / §2.11 / §6。
> 完成时间：2026-11-12 22:10（GMT+8）。前置：R0（git 基线）、R1（三道护栏）均已完成。

## 任务目标

把 `zzty/store.rs` 的内容写入（`upsert` / `remove`）收敛到**单个 SQLite 事务**，任一步失败整体回滚；保留零数据迁移的回滚开关；不改变 API 路径、方法、响应信封与业务语义。

## 现状与问题

重构前 `store::upsert` 逐条 `db.execute()`：`INSERT articles ON CONFLICT` → `DELETE article_category` → N 条 `INSERT OR IGNORE article_category`；`remove` 是 4 条独立 DELETE。中途失败会留下「内容在、分类被清空」的半成品，无补偿、无重试记录，命中 §3 一票否决项「关键状态不可恢复」。

## 源码证据

| 结论 | 证据 |
| --- | --- |
| 重构前 `store.rs` 无事务 | `git show refactor-baseline-20261112:rust/server/src/zzty/store.rs` 第 686–877 行，全文无 `exec_tx` / `begin` / `commit` |
| **底层事务能力本已存在** | `rust/server/src/cmsdb.rs:257` `CmsDb::exec_tx()`：本地用 `TransactionTrait::begin()` + 失败 `rollback()`，Turso 用单 pipeline `BEGIN IMMEDIATE … COMMIT`；`rust/server/src/zzty/admin.rs:423` 已有调用先例 |
| 写入口 | `rust/server/src/zzty/mod.rs:361-405`（`/zb/api/v2/{kind}/{id}` 的 `POST` / `DELETE`），`Err(e) => 500` |
| 响应信封 | `zzty/mod.rs:36` `ok(json!({"ok":true,"data":...}))`；错误侧 `{"ok":false,"error":...}` |
| **事实修正** | P1 报告与 ADR-0003 初稿写「upsert 5 条 SQL 含 DELETE/INSERT attachment」与源码不符：**upsert 实际不写 `attachment`**，该表只在 `remove` 中被删除。已在 ADR-0003 更正，本轮未擅自新增附件写入（§7） |
| 编译能力 | `cargo test --no-run` exit 0（5m41s）；本机 MSVC 链接器可用，与 R1 报告里「cargo test 待用户本机执行」的假设不同，本轮实测通过 |

## 目标设计

`ADR-0003` 决策 1/3/6：事务边界、幂等、保留物理删除语义。本轮**只实施第 1 步**；决策 2（`operationId`）、决策 4（写入口收敛）、决策 5（审计闭环）属 R4，未声称完成。

抽出两个纯函数让「SQL 构造」与「执行策略」正交（§2.4 / §2.10）：SQL 只保留一份，差异仅在是否落在同一事务内。

## 修改范围

| 文件 | 类型 | 内容 |
| --- | --- | --- |
| `rust/server/src/zzty/store.rs` | 修改 | 新增 `WriteSql` / `atomic_writes_from` / `atomic_writes` / `run_writes` / 4 个 SQL 常量 / `build_upsert_sqls` / `build_remove_sqls`；`upsert` / `remove` 改为薄编排；新增 `#[cfg(test)] mod tests`（6 个用例） |
| `docs/engineering/baseline/tx_http_test.py` | 新增 | 隔离影子实例端到端事务测试（含 `CONTENT_SERVICE=off` 对照） |
| `docs/engineering/baseline/run_r2.py` | 新增 | R2 统一验收入口（R1 护栏 + HTTP 测试 + R0 基线对比） |
| `docs/engineering/ADR/ADR-0003-transaction-boundary.md` | 修改 | 事实修正、状态回填、R2 实施记录、遗留风险 |
| `docs/engineering/09_R2_REPORT.md` | 新增 | 本报告 |
| `docs/engineering/06_REFACTOR_ROADMAP.md` / `05_ACCEPTANCE_PRECHECK.md` | 修改 | 状态回填 |
| `.gitignore` | 修改 | 排除 R2 运行产物 / 部署日志 |

**其它业务源码（`rust/admin/src/`、`webdist/`、`h5dist/`、`zzty-mini/`、`cmsdb.rs`、`zzty/mod.rs`、`schema.rs`）：0 个文件修改。**

## 数据影响

- **无表结构变更、无迁移、无数据变更**。`articles` 56 行保持不变；生产 `cms.db` sha256 `40caef66f052f95d…` 部署前后一致。
- 部署前一致快照：`rust/server/backups/cms.db.before_r2_20261112_220422.db`（3,153,920 bytes，SQLite backup API，WAL 安全）。
- 所有写测试都在**影子库**（临时目录内的 `cms.db` 副本）上进行，影子实例使用独立端口 18088/18089。

## 接口影响

- **无破坏性变更**：12 个只读端点摘要与 R0 基线 **0 差异**；Schema / 注释 / 迁移摘要 **0 差异**。
- 唯一可观察差异：**写失败时错误文案前缀**由 `SQLite 执行失败：…` 变为 `事务执行失败：…`。状态码仍为 500，信封仍为 `{"ok":false,"error":"…"}`，成功响应体逐字段不变。契约测试未覆盖 500 文案，此处如实登记。
- `CONTENT_SERVICE=off` 时错误文案回到旧前缀，已端到端验证。

## 业务语义影响

**无**。`status` 空值回落 `published` 未动（`ADR-0004` 仍 Proposed）；删除仍为物理删除；分类「整组替换」语义与 `is_primary` 规则未动；未新增附件写入。

## 实施内容

1. `build_upsert_sqls(kind, id, data, plan, cat_fields, now)`：纯函数，把一次 upsert 展开为有序 `(SQL, 参数)` 列表；`field_def` 配置读留在事务外（它只决定生成哪些 SQL，不是业务状态）。
2. `build_remove_sqls(kind, id)`：4 条 DELETE 展开为同一批语句。
3. `run_writes(db, sqls, atomic)`：`atomic=true` → `CmsDb::exec_tx`（单连接 BEGIN … COMMIT，失败 ROLLBACK）；`atomic=false` → 逐条 `execute`（重构前行为）。
4. `atomic_writes()` 读 `CONTENT_SERVICE`，`off`（大小写不敏感）走回滚路径；默认开启。
5. `upsert` 返回 `out[0]`（articles UPSERT 影响行数）、`remove` 返回 `out.last()`（DELETE articles 影响行数），与重构前一致。
6. 6 个 Rust 集成测试：内存 SQLite + `max_connections(1)`，表约束与生产一致（复合主键），不产生临时文件、不碰生产库。

## 测试命令

```bash
# Rust 全量测试（本机实测可执行）
cd rust/server && cargo test

# R2 统一验收（R1 护栏 + 影子实例 HTTP 事务 + R0 基线对比）
python docs/engineering/baseline/run_r2.py

# 回滚开关端到端对照
python docs/engineering/baseline/tx_http_test.py \
  --exe rust/server/target/debug/cms-server-r2.exe --port 18089 \
  --content-service off --expect-legacy \
  --report docs/engineering/baseline/tx_http_legacy_report.json

# 回归
cd rust/admin && node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
cd rust/admin && node node_modules/vitest/vitest.mjs run
cd rust/zzmcp && python _verify_classify.py && python _verify_query.py
```

## 测试结果（原始输出摘要）

| 项 | 结果 |
| --- | --- |
| `cargo test` | **25 passed; 0 failed**（其中 R2 新增 6/6：`atomic_upsert_rolls_back_on_injected_failure`、`legacy_path_leaves_partial_state_on_failure`、`upsert_is_idempotent`、`remove_is_atomic`、`flag_parsing_is_case_insensitive`、`public_upsert_commits_and_is_readable`） |
| `run_r2.py` | **5 PASS / 0 FAIL**：R1 护栏 PASS、影子 HTTP 12/12、重采基线、12 端点 vs R0 **0 差异**、Schema/注释/迁移摘要 vs R0 **0 差异** |
| 注入失败（事务路径） | HTTP **500** `事务执行失败：… (code: 1811) injected failure`；`articles / article_category` 行数 `(57,55) → (57,55)`，失败主记录 0 行 |
| 注入失败（回滚开关 off） | HTTP **500** `SQLite 执行失败：…`；`(57,55) → (58,56)` 且失败主记录 1 行 —— **复现重构前半成品**，证明开关可用且修复有效 |
| 幂等（HTTP） | 连续两次 POST 同一 `(kind,id)`：`articles=1`，`article_category 2→2` |
| 删除（HTTP） | 200 `{"deleted":1}`，主记录与关联均清空 |
| 生产库 | sha256 `40caef66f052f95d → 40caef66f052f95d`，56 条内容不变 |
| 切换后健康探针 | `8088/healthz`、`5188/healthz`、`/zb/api/v2/health`、`/site/`、`/H5/`、`/zzty/overview` **6/6 HTTP 200** |
| `tsc --noEmit` | **0 errors** |
| `vitest run` | **20 files / 130 tests PASS** |
| `_verify_classify.py` / `_verify_query.py` | **15/15**、**37/37** |
| 契约测试 / 严格对账 / 备份恢复 | R1 结果不变：100 项 PASS 97/DRIFT 3/FAIL 0；58 项 PASS 55/KNOWN 1/DRIFT 2/FAIL 0；演练 12/12 |

## 发布记录（P7 部分）

- 新二进制 sha256 `98A26D3DCF28F0BDFC5100F3456D1EBB0953E57538D2BF1648FFEBEFB621B4C1`（20,345,856 bytes）；旧版 `D3B34219…` 备份为 `rust/server/target/debug/cms-server.exe.bak-r2`。
- 因 `cargo build` 无法覆盖**正在运行**的 `target/debug/cms-server.exe`（`拒绝访问 os error 5`），使用编译生成的中间产物 `E:/Rust/cargo/targets/cms-server-8d259088/debug/build/cms-server/f4b2ed039e5b32c7/out/cms_server.exe` 复制为 `cms-server-r2.exe`；停 `ZZTY-CmsServer` → 进程退出确认 → 替换 → 启动。日志 `docs/engineering/baseline/R2_DEPLOY_LOG.txt`（已入库）。
- 计划任务 `ZZTY-CmsServer` 状态 Running，PID 38236。
- **已知重启副作用**：`.env` 未设 `JWT_SECRET`，重启后旧 JWT 全部失效，后台需重新登录（`owner / demo1234`）。只读端点与三端静态页不受影响。

## 风险与未完成事项

| 编号 | 事项 | 归属 |
| --- | --- | --- |
| R2-1 | **Turso 分支 `turso_tx()` 中间语句失败只返回 Err，不显式 ROLLBACK**，依赖服务端未 COMMIT 自动丢弃；当前部署 `.env` 未设 `TURSO_URL`，为本地 SQLite，不受影响。切远端前必须补显式 ROLLBACK + 兼容性矩阵 | R4 或独立 ADR |
| R2-2 | `cmsdb.rs:251` 注释写 `BEGIN IMMEDIATE`，实际 `db.begin()` 是默认 `BEGIN`（DEFERRED），锁获取时机与注释不符。本轮未改 `cmsdb.rs`（超出 R2 文件边界） | R4 |
| R2-3 | 决策 2 `operationId`、决策 4 四写入口收敛、决策 5 审计闭环与事务内写审计**均未做** | R4 |
| R2-4 | `attachment` 由哪个入口写入未在 R2 核实；未擅自新增写入逻辑 | R4（C1 死链清理时一并处理） |
| R2-5 | 无并发写压测（SQLite 写锁）、无三角色 × 读写端点权限矩阵、无四端 UI 层回归。理由：R2 未改前端与权限，静态资源与 API 契约 0 差异；健康探针 6/6 | P6 |
| R2-6 | `_verify_mcp.py`（37/37 含写后删）本轮未重跑：它会写生产库，与「DB 摘要 0 差异」验收冲突；R2 已用影子实例做更充分的真实写测试 | P6 |
| R2-7 | R1 遗留 2 条历史孤儿附件（`att_428` / `att_429`）仍登记在 `known_issues.json`，按 §7 未在本轮夹带数据清理 | 需单独授权 + ADR |
| R2-8 | `cargo build` 在默认 target 目录因进程占用失败（环境限制），部署走中间产物复制；后续发布应先停服务再编译 | P7 流程修订 |
| R2-9 | 质量总分 61.0 未重评：R2 只解一项，六维评分需在 P6 全量复评 | P6 |

## 回滚方式

1. **运行期即时回滚（无需重新部署）**：给进程设 `CONTENT_SERVICE=off` 并重启，回到重构前逐条提交路径。已用影子实例端到端验证（见上表「回滚开关 off」）。不改表结构、不改 API、不需要数据迁移。
2. **二进制回滚**：`Stop-ScheduledTask ZZTY-CmsServer` → 用 `rust/server/target/debug/cms-server.exe.bak-r2` 覆盖 `cms-server.exe` → `Start-ScheduledTask ZZTY-CmsServer`。
3. **数据回滚**：无需；如需恢复部署前状态，用 `rust/server/backups/cms.db.before_r2_20261112_220422.db`（先停服务，再按 `deployment/linux/backup.sh` 演练过的路径恢复）。
4. **代码回滚**：`git revert <R2 提交>`；R0 基线 tag `refactor-baseline-20261112` 可整体回退。

## 结论

R2 达成路线图验收条件：注入失败三表回滚、幂等、12 端点 0 差异、`articles` 行数与内容 hash 不变。**一票否决项「关键状态不可恢复」在 `/zb/api/v2` 这条写入口上已解除**；其余 3 个写入口与审计闭环仍待 R4，不夸大完成范围。
