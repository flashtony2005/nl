# P4–P7 增量重构路线图与任务规范

> 依据《项目重构工程标准 V1.0》§2.12 / §4 / §5.3 / §6。
> **P0–P3 交付事实基线、五张地图、目标设计与规范（未改业务代码）；R0（git 基线）、R1（三道护栏）同样不改源码；R2 起才触碰 `src/`。** 依据标准 §2.2「系统地图未完成前，不开展大规模结构性修改」与 §2.12 增量原则。R2 已完成并发布，见 `09_R2_REPORT.md`。

## 0. 当前进度

| 阶段 | 状态 | 交付物 |
| --- | --- | --- |
| P0 现状调查 | ✅ 完成 | `00_P0_BASELINE.md` + `baseline/`（脚本、两份快照、报告） |
| P1 源码分析 | ✅ 完成 | `01_P1_SOURCE_ANALYSIS.md` + `MAPS/` 五张地图 |
| P2 数据分析 | ✅ 完成 | `02_P2_DATA_MODEL.md` + `schema_dict/` 全库中文注释 |
| P3 架构设计 | ✅ 完成 | `03_P3_ARCHITECTURE_DESIGN.md` + `ADR/` 4 条 |
| P4 核心重构 | 🟡 **R0 / R1 / R2 / R3 / R4 已完成，R5–R6 未启动** | `07_R0_REPORT.md` / `08_R1_REPORT.md` / `09_R2_REPORT.md` / `10_R3_REPORT.md` / `11_R4_REPORT.md` + `baseline/` 12 个护栏脚本 |
| P5 数据迁移 | ⏸ 未启动 | 迁移脚本 + 备份 + 回退（R5 时才涉及 schema 变更） |
| P6 验证测试 | 🟡 **护栏已就绪并实跑通过**（R1），尚未做重构后差异验收 | `run_r1.py` / `capture_baseline.py --compare`；测试报告 + 差异报告 |
| P7 发布验收 | ⏸ 未启动 | 发布记录 + 验收报告 |

## 1. 增量任务拆分（每个任务独立可回滚）

| 编号 | 目标 | 修改范围（文件边界） | 前置 | 验收命令 | 回滚 |
| --- | --- | --- | --- | --- | --- |
| **R0** | 版本控制基线（`ADR-0001`） | 仅 `git` 索引 / 标签 / `.gitignore`；**不改源码** | 用户批准 | `git ls-files rust \| wc -l > 0`；`capture_baseline --compare` 0 差异 | `git revert` 导入提交（保留工作区） |
| **R1** | 护栏：契约测试 + 只读对账 + 备份恢复演练 | 新增 `docs/engineering/baseline/` 下测试脚本；**不碰 `src/`** | R0 | 对账脚本输出 0 孤儿 / 0 非法 status；备份在临时库成功读回 56 条内容 | 删除新增脚本 |
| **R2** | 事务边界（`ADR-0003` 第 1 步） | `rust/server/src/zzty/store.rs` + 事务集成测试 | R1 | 注入失败测试：三张表回滚；幂等测试；12 端点 0 差异 | `CONTENT_SERVICE=off` flag |
| **R3** | 单一真源（`ADR-0002`） | `store.rs` / `schema.rs` / `resources.rs` / `content_types` 种子 / `zzclient.py` | R2 | 新增测试域只改 DB 即全链路生效；权限契约比对相等 | `SCHEMA_REGISTRY=off` |
| **R4** | 写入口收敛 + 审计闭环 | `resources.rs` / `ai.rs` / `audit.rs`；删除 C1 死链 | R3 | 4 个写入口均有审计；`capture_baseline` 0 差异 | feature flag + `git revert` |
| **R5** | 配置版本化（D5） | 新增 `config_version` 迁移、`site_template` 端点、后台设置页 | R4 | 版本 diff / 发布 / 回滚端点全通过；旧模板读回一致 | 迁移保留旧列为权威，新表可删 |
| **R6** | 清理复杂度（§2.10） | `media_items` 空表、`zuobu.*` 遗留配置、DEV_HOST 漂移、C8 构建链 | R5 | 逐项 ADR + 官网/H5/小程序回归 | 逐项独立提交，单独 revert |

**R0 / R1 完成回填（2026-11-12）**

| 编号 | 状态 | 实测结果 | 交付物 / 证据 |
| --- | --- | --- | --- |
| **R0** | ✅ 完成 | 8 个逻辑提交；`rust` 已跟踪 0 → 524；工作区 80 → 0；DB sha256 与 12 端点摘要 0 差异 | `07_R0_REPORT.md`、`ADR-0001`（Implemented）、tag `refactor-baseline-20261112` |
| **R1** | 🟡 护栏完成，**「0 孤儿」验收项未达成** | 契约 100 项 PASS 97/DRIFT 3/FAIL 0；严格对账 58 项 PASS 55/DRIFT 2/**FAIL 1**（2 条历史孤儿附件）；带基线 0 新增差异；演练 12/12 PASS 且 56 条内容完整读回 | `08_R1_REPORT.md`、`baseline/` 4 脚本 + `known_issues.json` |

R1 的 1 项 FAIL 是**基线既有数据**（`attachment.att_428/att_429` 指向不存在的 `gear_2`），不是 R1 引入；按 §7 不得在只读护栏任务里夹带数据清理，需单独授权 + ADR。其余 5 项漂移见 `08_R1_REPORT.md` §发现差异。

**R2 完成回填（2026-11-12）**

| 编号 | 状态 | 实测结果 | 交付物 / 证据 |
| --- | --- | --- | --- |
| **R2** | ✅ 完成并发布 | `cargo test` 25/25（新增 6 个事务集成用例）；影子实例 HTTP 注入失败 12/12 PASS 且 `(57,55)→(57,55)` 全回滚；`CONTENT_SERVICE=off` 对照 `(57,55)→(58,56)` 复现旧半成品；12 端点与 Schema 摘要 vs R0 **0 差异**；tsc 0 / vitest 130 / 分类 15 / 查询 37；新二进制已部署、6/6 入口 200 | `09_R2_REPORT.md`、`ADR-0003`（R2 实施记录）、`store.rs`、`baseline/tx_http_test.py`、`baseline/run_r2.py` |

R2 未覆盖项（归 R4 / P6）：其余 3 个写入口收敛、`operationId`、审计闭环、Turso 显式 ROLLBACK、并发写压测、三角色权限矩阵、Linux 主机实跑。逐项见 `09_R2_REPORT.md` §风险与未完成事项。

**R3 完成回填（2026-11-13）**

| 编号 | 状态 | 实测结果 | 交付物 / 证据 |
| --- | --- | --- | --- |
| **R3** | ✅ 完成并发布 | `cargo test` **31/31**（新增 6 个 registry 单测）；SSOT 影子实例 **23/23 PASS** —— 只往 `content_types` / `field_def` 插行、不改不重编译 Rust，`/kinds` `/health` `/schema` `/schema/{kind}` `/{kind}` `/manage/overview` `/registry` 自动出现新域，既有 7 端点摘要 0 差异，读取列 27→28 动态生效，`SCHEMA_REGISTRY=off` 回退对照通过；权限契约 **6/6**（`perm.rs` 102 == 生成 TS 102）；12 端点与 Schema 摘要 vs R0 **0 差异**；tsc 0 / vitest 130 / 分类 15 / 查询 37；R1 护栏 K003 升级为 DB 真源后 **59 项 PASS 57/DRIFT 1/KNOWN 1**、总判定 PASS，K004 由 DRIFT 转 PASS | `10_R3_REPORT.md`、`ADR-0002`（Implemented + 实施纠偏）、`registry.rs`、`permissions.generated.ts`、`baseline/` 4 个新脚本、`R3_DEPLOY_LOG.txt` |

R3 未覆盖项（归 R4 / P6 / R6）：角色→权限矩阵统一（editor 5/1、viewer 1/2 项差异）、`content_types.field_schema` 历史 JSON 与 `field_def` 并存、其余 3 个写入口、审计闭环、四端 UI 回归、Linux 主机实跑。逐项见 `10_R3_REPORT.md` §风险与未完成事项。

**R4 完成回填（2026-11-16）**

| 编号 | 状态 | 实测结果 | 交付物 / 证据 |
| --- | --- | --- | --- |
| **R4** | ✅ 完成并发布 | `cargo test` **32/32**；R4 审计闭环影子实例 **19/19 PASS** —— v2 / 网关 create / update / delete 四类写入均有 `DOMAIN.*` 审计且 `X-Operation-Id == audit_log.id`，注入失败全回滚 + `status=500` 审计，`CONTENT_SERVICE=off` 对照不写领域审计，C1 两表缺失且裁决路由 405；`run_r4.py` **3/3**（内含 `run_r3.py` 8/8）；12 端点 vs R0 **0 差异**；tsc 0 / vitest 130 / 分类 15 / 查询 37 随前置通过；部署后冒烟 16 项全 200 | `11_R4_REPORT.md`、`ADR-0003`（Implemented + R4 实施记录）、`content_write.rs`、`audit_http_test.py`、`run_r4.py`、`R4_DEPLOY_LOG.txt`、`docs/OPERATIONS_MANUAL.md`、`scripts/package_release.py` |

R4 未覆盖项（归 P6 / R6）：AI 路由未注册导致 AI adapter 无 HTTP 证据、角色矩阵双写、`api_keys.scopes` 未纳契约、四端 UI 回归、Linux 实跑、2 条历史孤儿附件。逐项见 `11_R4_REPORT.md` §风险与未完成事项。

**禁止并行修改同一文件**（§5.2-5）：R2 与 R3 都涉及 `store.rs`，必须串行；R1 的脚本与 R2 的 Rust 源码可并行但需不同 Agent 明确边界。

## 2. 任务交付格式（§5.3，每个任务提交时逐项填写）

```text
任务目标：
现状与问题：
源码证据：（文件路径 + 符号 + 行号 / 运行证据；推测标注「待验证」）
目标设计：（引用 ADR 编号）
修改范围：（精确到文件，含新增/删除）
数据影响：（哪些表、行数、是否需要迁移、是否需要备份）
接口影响：（路径 / 方法 / 响应信封是否变化）
业务语义影响：（明确「无」或引用已批准的 ADR）
实施内容：
测试命令：
测试结果：（附原始输出摘要）
风险与未完成事项：
回滚方式：
```

## 3. 每个增量的固定验收流程（§2.11）

```
1) 采集前基线     python docs/engineering/baseline/capture_baseline.py
2) 小步修改       仅任务声明的文件
3) 静态检查       tsc --noEmit / cargo test（用户本机） / py_compile
4) 单元+集成      vitest run / _verify_*.py / 新增事务集成测试
5) 数据读回       行数 + 内容 hash + 只读对账脚本
6) API 契约        capture_baseline.py --compare <前> <后> → 0 非预期差异
7) 权限与安全      三角色 × 读写端点矩阵；审计记录存在且脱敏
8) 迁移/回滚演练   在临时库执行迁移 + 回退，验证数据不丢
9) 审查合并        Reviewer 按 §5.1 检查，逻辑分离提交
10) 进入下一项
```

**红线**：不得为了让测试通过而删除有意义的测试或弱化断言（§5.2-10）；测试失败、行为差异、未完成事项必须如实报告（§5.2-9）。

**R2 起固定增加**：`python docs/engineering/baseline/run_r2.py` —— 一条命令跑完 R1 三道护栏、影子实例端到端事务测试、以及与 R0 tag 的 12 端点 / Schema 摘要对比，并自动还原带时间戳的生成文件。R3–R6 每个增量都必须先跑它。

**R3 起再固定增加**：`python docs/engineering/baseline/run_r3.py` —— 在 R2 之上再跑权限契约（集合 + 生成文件 hash）、SSOT「新增域只改 DB」影子测试、AI 只读自测与前端 tsc/vitest。

**R4 起再固定增加**：`python docs/engineering/baseline/run_r4.py` —— 在 R3 之上再跑 `cargo test` 与审计闭环影子测试（四写入口 / 失败回滚 / C1 / 回滚开关）。**R5–R6 每个增量先跑它**，再跑各自新增的验收项。

## 4. P5 数据迁移规范（预告）

- 新增迁移一律写进 `db.rs` 的 `MIGRATIONS` 数组（`lenient` 语义见 `db.rs:35-41`），版本号接 `0036+`；**同时提供反向 SQL 或明确「不可反向」的补偿方案**。
- 迁移前必须 `sqlite3 cms.db ".backup …"` 生成一致快照（WAL 模式下禁止直接 `cp`）；本轮已示范：`rust/server/backups/cms.db.before_comments_20261112_164617.db`。
- 迁移前后各跑一次 `capture_baseline.py` 与只读对账脚本，差异报告入库。
- 不改既有列类型、不删列；新增列必须有默认值与中文注释（同步 `schema_dict/comments_data.py`，由 `apply_comments.py --verify` 强制 100% 覆盖）。

## 5. P6 验证矩阵

| 类型 | 命令 / 工具 | 通过门槛 |
| --- | --- | --- |
| 单元测试 | `node .../vitest.mjs run` | ≥130/130 PASS，且不得减少用例 |
| 类型检查 | `node .../tsc -p tsconfig.app.json --noEmit` | 0 errors |
| Python 工具链 | `python _verify_classify.py` / `_verify_query.py` / `_verify_mcp.py` | 15/15、37/37、37/37 |
| Rust | `cargo test` | **R4 起已实测通过：32/32 PASS**（R2 的 6 个事务用例 + R3 的 6 个 registry 用例 + R4 写入服务开关/AI 适配层断言）；R5–R6 每个增量必须复跑 |
| API 契约 | `capture_baseline.py --compare` | 0 非预期差异 |
| 数据 | 只读对账 + 行数/hash 对比 | 56 条内容与关联表不丢 |
| 权限 | 三角色 × 读写端点矩阵 | viewer 不可写，写操作均有审计 |
| 异常/恢复 | 注入失败 + 事务回滚 + 备份恢复演练 | 回滚后状态与写前完全一致 |
| 兼容 | 小程序 / 官网 / H5 / 后台四端回归 | 首屏与详情正常，控制台无脚本错误 |

## 6. P7 发布与回滚

1. 构建：`npm run build`（后台 SPA）→ 产物 `rust/admin/dist/`；官网/H5 为手写产物，按文件清单同步。
2. **必须重启 `cms-server`**：SPA 的 `index.html` 在内存中缓存，不重启会加载旧 bundle（项目长期记忆，已实测）。
3. 预发布：先备 `cms.db`，再部署二进制与静态产物；`curl /zb/api/v2/health` 与 `/healthz` 双探针。
4. 灰度：先只放后台，验证 `/zzty/overview` 与内容编辑；再放 `/site`、`/H5`；小程序最后。
5. 读回验证：随机抽 3 条内容在四端各查一次，比对标题/封面/分类/详情。
6. 回滚：二进制回退到上一版本 + 恢复 DB 备份（按 `backup.sh` 演练过的路径）；若涉及 schema 变更，先执行反向 SQL 再回退二进制。**回滚步骤必须可重复，且在生产前演练一次**。
7. 发布记录：版本号、提交 hash、迁移号、备份路径、验收人、差异报告、回滚结果。

## 7. 下一步（等待指令）

最合理的第一步是 **R0**（解除阻断），然后 **R1**（护栏）。二者都不改业务源码，风险最低、收益最大。用户确认后按 §5.3 格式逐项提交；若希望直接跳到 R2，需先接受「无版本控制基线」这一未解除的一票否决风险，并明确记录。
