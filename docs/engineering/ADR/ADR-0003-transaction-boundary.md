# ADR-0003：内容写入收敛到单一服务并使用真实事务

| 项 | 值 |
| --- | --- |
| 状态 | **Implemented（R2 第 1 步 2026-11-12；R4 第 2 步 2026-11-16）** |
| 日期 | 2026-11-12 |
| 相关 | §2.6 可审计、§2.8 一致性、§3 一票否决项「关键状态不可恢复」、P2 风险 D1/D4 |

## 上下文

`zzty/store.rs::upsert`（重构前 `store.rs:686-834`）顺序执行**多条独立 SQL**：`INSERT articles ON CONFLICT` → `DELETE article_category` → N 条 `INSERT OR IGNORE article_category`（分类字段 + `categories` 数组）；`remove`（重构前 `store.rs:855-877`）是 4 条无事务 DELETE（`article_category` / `article_relation` / `attachment` / `articles`）。`store.rs` 全文无 `transaction` / `begin` / `commit`（本轮检索证据）。

> **R2 事实修正（2026-11-12 实读源码）**：P1 报告与本文初稿把 upsert 描述为「5 条 SQL，含 DELETE/INSERT attachment」，与源码不符 —— **upsert 实际不写 `attachment`**，该表只在 `remove` 里被删除、由其它入口写入。因此无事务时的半成品表现是「内容在、**分类被清空**」，而非「附件被清空」。决策与事务边界不变，此处只更正事实描述；`attachment` 的写入归属留待 R4 收敛写入口时核实，本轮不擅自新增写入逻辑（§7）。

另有一项**降低实施范围**的发现：`cmsdb.rs:257` 已有 `CmsDb::exec_tx()`，本地 SQLite 走 `TransactionTrait::begin()` + 失败 `rollback()`、Turso 走单 pipeline `BEGIN IMMEDIATE … COMMIT`；`zzty/admin.rs:423` 已有调用先例。即底层事务能力齐备，缺的只是 `store.rs` 没有使用它。R2 因此不需要新增基础设施。

同一张 `articles` 至少有 4 个写入口：`/zb/api/v2`（带 `WritePlan` 校验）、`/api/{table}` 通用网关（列白名单）、`ai.rs:199/265` 直写 SQL、后台 SPA 的两条并存路径。校验强度不一致，且中途失败会留下「内容在、**分类被清空**」的半成品状态，无补偿、无重试记录。

## 决策

1. **事务边界**：所有内容写入经 `ContentService` 在**一个 SQLite 事务**内完成；任一步失败整体回滚并返回结构化错误。事务内同时写 `audit_log`（或明确的 outbox），使「操作记录」与「业务变更」同生共死。
2. **成功语义**：仅当事务提交成功才返回 `ok:true`；响应中可带 `operationId` 便于追踪。文档明确写清这一提交边界（§2.8）。
3. **幂等**：以 `(kind, id)` 为幂等键；重复 `upsert` 不产生重复附件/分类行；`attachment` 采用「按 owner 整组替换」且必须在同一事务内。
4. **写入口收敛**（R4）：`/api/{table}` 网关对 `articles` 的写操作、`ai.rs` 的直写，统一转发到 `ContentService`；删除 `ai.rs` 中不可达的审批直写链（见 C1）。**API 路径、方法、响应信封保持不变**，只改内部实现（§2.9）。
5. **审计覆盖**：先用一次真实写请求 + 查 `audit_log` 验证 D6（`/zb/api/v2` 是否被现有中间件覆盖）；未覆盖则纳入同一事务显式写入，不依赖中间件路径判定。
6. **删除**：P4 阶段先保留物理删除语义（避免擅自改业务语义），但必须在事务内；软删/回收站另立 ADR。

## 理由

- 直接消除一票否决项「关键状态不可恢复」：失败即回滚，不再产生半成品。
- 4 个写入口收敛为 1 个，字段校验与审计口径统一，后续加规则只需改一处。
- 不改变任何对外契约，属于纯内部重构，兼容窗口为零风险。

## 后果与风险

- SQLite 写事务会短暂持有写锁；当前并发低（单实例、56 条内容），可接受，但需在 P6 做并发写压测并记录结果。
- **已验证（R2）**：本地后端 `Backend::Local` 使用 `sea_orm::TransactionTrait::begin()`，单连接内 `execute_raw` 逐条执行、任一条失败 `rollback()`，Rust 集成测试 6/6 通过（见 `09_R2_REPORT.md`）。
- **仍未验证（R2 遗留风险）**：`Turso` 分支 `turso_tx()`（`cmsdb.rs:373`）在中间语句失败时只返回 `Err`，**不显式发 ROLLBACK**，依赖服务端未 COMMIT 自动丢弃；且 `db.begin()` 实际是默认 `BEGIN`（注释写的是 `BEGIN IMMEDIATE`），锁获取时机与注释不符。当前部署 `.env` 未设 `TURSO_URL`，生产链路为本地 SQLite，不受影响；切远端前必须补兼容性矩阵与显式 ROLLBACK（建议归 R4 或独立 ADR）。
- 事务内写审计会让审计写入失败阻断业务写入 —— 这是刻意的（可审计性优先），需在测试中覆盖。

## 验收（R2 / R4）

- **R2 范围**：注入式测试（在第 3/4 条 SQL 处人为失败）→ `articles` / `article_category` 保持写前状态，接口返回非 2xx；`remove` 的 4 条 DELETE 失败时主记录与三类关联全部完好；幂等测试；`capture_baseline.py` 12 端点摘要 0 差异；`articles` 行数与内容 hash 不变。
- **R4 范围（已完成）**：4 个写入口各发一次请求 → `audit_log` 均产生带 `operationId` 的记录，字段口径一致；事务内写审计；写入口收敛；C1 死链删除。实测 `audit_http_test.py` 19/19 PASS，详见 `11_R4_REPORT.md`。

## R2 实施记录（2026-11-12）

- 修改文件仅 `rust/server/src/zzty/store.rs`（+ 新增测试在同文件 `#[cfg(test)]`）。抽出 `build_upsert_sqls` / `build_remove_sqls` 两个纯函数，SQL 只保留一份；`run_writes(db, sqls, atomic)` 按开关选择 `CmsDb::exec_tx` 或逐条 `execute`。
- `upsert` / `remove` 变为「读配置 → 构造 SQL → 一次事务提交」的薄编排；`field_def` 配置读留在事务外（它不是业务状态）。
- `CONTENT_SERVICE=off`（大小写不敏感）走旧路径，不改表结构、不改 API，可无数据迁移回滚。
- 详细测试命令、原始输出、风险与回滚见 `09_R2_REPORT.md`。

## R4 实施记录（2026-11-16）

- **事实纠偏**：C1 死链主体是 `resources.rs::decide`（无路由、`approvals`/`ai_audit_log` 表均不存在），不是 ADR 初稿写的 `ai.rs`；`ai.rs` 的问题是审计写不进不存在的 `ai_audit_log`，以及写 `approvals` 的 escalation 分支必然 500。前者改为写 `audit_log`，后者删除并返回明确 403。
- **收敛方式**：新增 `content_write::execute`，各入口只保留自己的 SQL 构造 adapter（业务规则不复制），执行策略（事务 + 领域审计 + operationId + 失败补审计）只有一份。`operationId` 复用 `audit_log.id`，通过 `X-Operation-Id` 响应头返回；JSON 信封与 12 端点基线 0 差异。
- **覆盖缺口如实登记**：`POST /api/ai/invoke` 路由当前未在 `main.rs` 注册，AI adapter 只有执行器层单测，无 HTTP 证据；等路由恢复需补测。
- **两层审计**：`/api/*` 原有请求级中间件审计保留，与领域审计并存；不是重复 bug，而是两种口径（HTTP 请求 vs 业务动作）。
- **失败审计边界**：事务失败后 `status=500` 审计在事务外尽力写入，极端情况下可能丢失；错误响应同样带 `X-Operation-Id`，可关联。

## 回滚

`CONTENT_SERVICE=off` feature flag 同时关闭原子事务与领域审计，回到重构前逐条提交；由于不改表结构、不改 API，回滚不需要数据迁移。若事务方案上线后发现锁竞争，可降级为「事务 + 更细粒度重试」，不改变已提交数据。R4 另有 `.bak-r4` 二进制与 `cms.db.before_r4_*.db` 备份，见 `11_R4_REPORT.md`。
