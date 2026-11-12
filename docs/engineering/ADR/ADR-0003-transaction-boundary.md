# ADR-0003：内容写入收敛到单一服务并使用真实事务

| 项 | 值 |
| --- | --- |
| 状态 | **Accepted（设计），实施于 R2 + R4** |
| 日期 | 2026-11-12 |
| 相关 | §2.6 可审计、§2.8 一致性、§3 一票否决项「关键状态不可恢复」、P2 风险 D1/D4 |

## 上下文

`zzty/store.rs::upsert`（`store.rs:686-877`）顺序执行 5 条独立 SQL：`INSERT articles ON CONFLICT` → `DELETE article_category` → `INSERT OR IGNORE article_category` → `DELETE attachment` → `INSERT attachment`；`remove`（`store.rs:854-877`）同样 4 条无事务 DELETE。`store.rs` 全文无 `transaction` / `begin` / `commit`（本轮检索证据）。

同一张 `articles` 至少有 4 个写入口：`/zb/api/v2`（带 `WritePlan` 校验）、`/api/{table}` 通用网关（列白名单）、`ai.rs:199/265` 直写 SQL、后台 SPA 的两条并存路径。校验强度不一致，且中途失败会留下「内容在、分类附件被清空」的半成品状态，无补偿、无重试记录。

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
- `sea-orm` / `CmsDb` 当前是「逐条 execute」封装，需先确认所用连接是否支持 `TransactionTrait`；若 `Turso` 远端后端不支持跨语句事务，需明确「本地 SQLite 强事务 / 远端后端降级」并写入兼容性矩阵（**待验证**）。
- 事务内写审计会让审计写入失败阻断业务写入 —— 这是刻意的（可审计性优先），需在测试中覆盖。

## 验收（R2 / R4）

- 注入式测试：在第 4 条 SQL 处人为失败 → `articles` / `article_category` / `attachment` 全部保持写前状态，接口返回非 2xx，且有错误记录。
- 幂等测试：同一 `(kind,id)` 连续 upsert 两次 → 附件数与分类数不翻倍。
- 4 个写入口各发一次请求 → `audit_log` 均产生带 `operationId` 的记录，字段口径一致。
- `capture_baseline.py` 12 端点摘要对比 0 差异；`articles` 行数与内容 hash 不变。

## 回滚

`CONTENT_SERVICE=off` feature flag 回到旧 `store::upsert` 路径；由于不改表结构、不改 API，回滚不需要数据迁移。若事务方案上线后发现锁竞争，可降级为「事务 + 更细粒度重试」，不改变已提交数据。
