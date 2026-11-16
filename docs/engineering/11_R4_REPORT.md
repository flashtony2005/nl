# R4 交付报告：写入口收敛 + 审计闭环

日期：2026-11-16
前置：R3（`9c25cb2`）已部署并通过 `run_r3.py` 8/8；R4 开工前复跑同一门槛再次 PASS。
回滚开关：`CONTENT_SERVICE=off`（与 R2 共用）；`SCHEMA_REGISTRY=off`（R3）。

## 任务目标

按路线图 R4：把 `articles` 的写入口收到统一执行服务，让每次写都在同一事务里留下领域审计，`operationId` 可追踪；删除 C1 死链；API 路径/方法/JSON 响应信封保持不变。附带交付可分发包、自测脚本与操作手册（含 MCP 调用）。

## 现状与问题（源码 + 运行证据）

| 问题 | 证据 |
|---|---|
| `audit_log` 中间件只覆盖 `/api/*` | `src/audit.rs:73`：`is_mutation && path.starts_with("/api/")`。`/zb/api/v2/{kind}/{id}` 的 POST/DELETE **完全无审计** |
| 四个写入口各自直写 | `store.rs:868/926`（v2）、`resources.rs:511/564/620`（网关）、`ai.rs:198/265/281`（AI 直写） |
| AI 审计表不存在 | 实库 `sqlite_master` 无 `ai_audit_log`；`ai.rs:46` 的审计写入静默失败只打 stderr |
| C1 死链 | `approvals` / `ai_audit_log` 两表均不存在（迁移 0029 删除）；`resources.rs::decide` 从未注册到 `main.rs` 路由表；影子实例 POST 该路径得 405 |
| AI escalation 分支必然 500 | 写 `approvals` 失败 → `ApiError::bad("创建审批失败")`，属不可达分支 |
| AI 模块无路由 | `main.rs` 只 `mod ai;`，无 `/api/ai/*` 注册；故 AI 适配层只能做执行器层测试 |

**事实纠偏（相对 ADR-0003 初稿）**：C1 死链主体在 `resources.rs::decide`，不在 `ai.rs`；`ai.rs` 的问题是审计写不进不存在的 `ai_audit_log` 以及不可达的 approvals 分支。

## 目标设计

ADR-0003 决策 2/4/5 的落地：

1. 新增 `src/content_write.rs` 作为唯一写入执行器：业务 SQL 构造仍留在各入口 adapter（避免复制业务规则），执行策略只有一份。
2. 统一追加 `audit_log` 领域审计行，与业务 SQL 同事务（`CmsDb::exec_tx`）；失败时业务回滚 + 独立补一条 `status=500` 尽力审计。
3. `operationId` = 审计行 `audit_log.id`，通过响应头 `X-Operation-Id` 返回（成功与失败都有），**不新增表列、不改 JSON 信封**。
4. `CONTENT_SERVICE=off` 维持 R2 语义：逐条提交、不写领域审计。

## 修改范围

**源码**
- `rust/server/src/content_write.rs`（新增）：`WriteReceipt` / `WriteFailure` / `execute()` / `enabled()`。
- `rust/server/src/audit.rs`：新增 `WriteCtx`、`operation_sql()`、`record_failure()`、`record_ai_decision()`。
- `rust/server/src/zzty/store.rs`：`upsert` / `remove` 接收 `WriteCtx`，返回 `WriteReceipt`；测试 DDL 补 `audit_log`，新增 AI adapter 审计断言。
- `rust/server/src/zzty/mod.rs`：`write_ctx()` 从 JWT/X-Admin-Token 归因；写入响应带 `X-Operation-Id`（成功/失败）。
- `rust/server/src/resources.rs`：网关对 `key=="articles"` 的 create/update/delete 改走统一执行器；**删除 `decide()` 死链**。
- `rust/server/src/ai.rs`：AI 审计改写 `audit_log`；三处直写改走统一执行器；不可达 escalation 改明确 403。
- `rust/server/src/main.rs`：注册 `mod content_write;`。

**护栏 / 交付物（新增）**
- `docs/engineering/baseline/audit_http_test.py`、`run_r4.py`
- `scripts/package_release.py`、`scripts/smoke_test.py`
- `docs/OPERATIONS_MANUAL.md`（打包 / 启动 / 自测 / MCP）
- `.gitignore`：R4 运行产物、`dist-release/`

## 数据影响

- **无 schema 迁移**：不新增列/表；`audit_log` 已存在且含 `key_id`。
- 每次内容写多一行 `audit_log`（`method='DOMAIN.*'`）；`/api/*` 原有的请求级中间件审计仍在，形成「请求级 + 领域级」两层，互不覆盖。
- 影子实例验证后用一致快照备份/还原，生产库 sha256 全程 `b63bfcde008e3788…` 未变。
- 部署前备份：`rust/server/backups/cms.db.before_r4_20261116_172931.db`。

## 接口影响

| 项 | 变化 |
|---|---|
| 路径 / 方法 / JSON 信封 | **不变**（12 端点摘要与 R0 基线 0 差异） |
| 响应头 | 新增 `X-Operation-Id`（成功与失败均返回） |
| C1 裁决路由 | 原本不可达（405），删除后仍 405；无能力损失 |
| AI escalation | 原本因表缺失返回 500，现返回明确 403（不再伪造 approvalId） |

## 测试与实测结果

```text
R4 统一验收：    PASS（3 PASS / 0 FAIL）
  ├─ R3 统一验收：PASS（8 PASS / 0 FAIL）
  │    ├─ R2 固定验收：PASS（5/5，含 12 端点/Schema 摘要 vs R0：0 差异）
  │    ├─ 权限契约 6/6、生成文件 hash 一致（102 码）
  │    ├─ SSOT 影子实例 23/23、分类 15/15、查询 37/37
  │    └─ tsc 0 errors、vitest 130/130
  ├─ cargo test：32 passed / 0 failed
  └─ R4 审计闭环影子实例：19/19 PASS
       四写入口审计、opId 一致、失败整体回滚 + 500 审计、
       C1 表缺失/路由 405、CONTENT_SERVICE=off 对照、生产库 sha 不变
部署后冒烟：  SMOKE PASS（16 项全 200，registry mode=database / degraded=false）
打包：        dist-release/zzty-cms-20261116.zip，82 files / 7.8 MB
              zip 内 exe sha256 = a6f7bdcc3ab7f1e1，与已部署二进制一致
```

测试过程中修正的两个夹具问题（非产品缺陷，如实登记）：
1. 网关 `/api/*` 只认 JWT，测试夹具补 `POST /api/auth/login` 后携带 Bearer；
2. course 分类字段为空时不会走到 `article_category` 写入，注入失败测试补了 `field_def.store='category'` 的赋值。

另外首轮失败审计无法与错误响应关联（响应无 `X-Operation-Id`）——这是**真实产品缺口**，已通过 `WriteFailure { operation_id, error }` 修正并回归通过。

## 发布记录

1. `cargo build --target-dir E:/Rust/cargo/targets/cms-server-8d259088` 成功；覆盖运行中的 `target/debug/cms-server.exe` 仍会 `os error 5`，沿用中间产物 `out/cms_server.exe` 复制为 `cms-server-r4.exe`。
2. 部署日志 `R4_DEPLOY_LOG.txt`：旧 sha `59B6EA44…` → 新 sha `A6F7BDCC…`；`AFTER_STOP_PIDS=` 空后才替换；`TASK_STATE=Running`、`FINAL_PIDS=31100`。
3. 三探针 200；`/registry` 未降级；冒烟 16 项全通过。
4. 重启后旧 JWT 失效（`.env` 未设 `JWT_SECRET`），后台需重新登录 `owner / demo1234`。

## 风险与未完成事项

1. AI 路由未在 `main.rs` 注册，`ai.rs` 适配层只有执行器层单测，没有 HTTP 层证据；等路由恢复时需补一轮。
2. `operationId` 只走响应头；若客户端经过会剥离自定义头的代理，追踪能力会丢失（JSON 信封刻意不变）。
3. 失败审计在业务事务外尽力写入，极端情况下（磁盘满/库锁）可能丢失；HTTP 中间件对 `/api/*` 仍留有请求级行。
4. 角色→权限矩阵仍双写（editor 5/1、viewer 1/2 差异）、`content_types.field_schema` 历史 JSON 未清理、`api_keys.scopes` 未纳入契约、Turso 远端未实测、2 条历史孤儿附件待授权——均未在 R4 处理。
5. 配置版本化（R5）、四端 UI 回归与 Linux 实跑（P6）仍未做；阶段验收暂不具备条件。

## 回滚路径

| # | 路径 |
|---|---|
| 1 | `CONTENT_SERVICE=off` 重启：回到逐条提交 + 无领域审计（已端到端实测） |
| 2 | 换回 `target/debug/cms-server.exe.bak-r4`（sha `59B6EA44…`） |
| 3 | 还原 `backups/cms.db.before_r4_20261116_172931.db`（WAL 一致快照） |
| 4 | `git revert` 对应逻辑提交（源码改动未夹带数据清理） |

## 结论

R4 已完成并部署：四个写入口统一经 `content_write::execute` 提交，领域审计与业务写同事务，`operationId` 贯通成功与失败响应；C1 死链删除；12 端点行为 0 差异。新增分发包与操作手册已实测可用（含 MCP 配置与 14 个工具说明）。

**下一步 R5（配置版本化，D5）**，文件边界为新增 `config_version` 迁移 + `site_template` 端点 + 后台设置页；必须串行，每个增量先跑 `python docs/engineering/baseline/run_r4.py`。
