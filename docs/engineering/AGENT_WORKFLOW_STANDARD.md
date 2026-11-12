# Agent 协作规范（zzty 落地版）

> 上位规范：`REFACTORING_STANDARD.md` §5。本文件把角色、文件边界与交付格式落到本项目具体路径。

## 1. 本轮（P0–P3）角色记录

| 角色 | 承担情况 | 交付物 |
| --- | --- | --- |
| Architect | 主 Agent | `03_P3_ARCHITECTURE_DESIGN.md`、`ADR/` 4 条、兼容性矩阵 |
| Researcher | 主 Agent | `00_P0_BASELINE.md`、`01_P1_SOURCE_ANALYSIS.md`、`baseline/` 证据 |
| Data Engineer | 主 Agent | `02_P2_DATA_MODEL.md`、`MAPS/DATA_MAP.md`、`schema_dict/` |
| Developer | **本轮未启用**（按 §2.12 不改业务代码） | — |
| Tester | 主 Agent（只跑既有测试与只读基线） | `04_QUALITY_SCORE.md`、`05_ACCEPTANCE_PRECHECK.md` |
| Reviewer | 待用户 / 后续 Agent | 审查意见（未产出） |

## 2. 文件边界（并行修改必须遵守 §5.2-5）

| 任务 | 允许修改 | 禁止修改 |
| --- | --- | --- |
| R0 | `git` 索引、`.gitignore`、标签 | 任何 `src/` 文件 |
| R1 | `docs/engineering/baseline/` 新增脚本 | `rust/server/src/**` |
| R2 | `rust/server/src/zzty/store.rs` + 对应测试 | `schema.rs` / `resources.rs` |
| R3 | `store.rs` / `schema.rs` / `resources.rs` / `content_types` 种子 / `zzclient.py` | `auth.rs` / 前端 `src/` |
| R4 | `resources.rs` / `ai.rs` / `audit.rs` | `store.rs`（与 R2/R3 串行） |
| R5 | 新迁移 + `site_template` 端点 + 后台设置页 | 既有列/API 路径 |
| R6 | 逐项独立提交（死链、空表、遗留配置） | 跨项混合提交 |

## 3. 开工前检查（每个 Agent 必答）

1. 我这次改哪些文件？是否与并行任务重叠？
2. 相关现有实现与测试读过了吗？（`01_P1` / `MAPS/` / `TESTING_STANDARD.md`）
3. 本次变更是否触及业务语义？若是 → 必须先有已批准的 ADR（如 `ADR-0004` 当前是 Proposed，**不得实施**）。
4. 回滚方式是什么？feature flag 还是 `git revert`？
5. 采过改前基线吗？`capture_baseline.py` 快照路径是？

## 4. 交付格式（§5.3，逐项填写，模板见 `06_REFACTOR_ROADMAP.md` §2）

```text
任务目标 / 现状与问题 / 源码证据 / 目标设计 / 修改范围 / 数据影响 /
接口影响 / 业务语义影响 / 实施内容 / 测试命令 / 测试结果 /
风险与未完成事项 / 回滚方式
```

## 5. 红线

- 研究结论必须带文件路径、符号或运行证据；推测标注「待验证」（本轮已标 D6、`ai::invoke` 可达性、`cargo test`）。
- 不得私自定义与 `SchemaRegistry` / `ContentService` 冲突的核心模型（§5.2-4）。
- 不得删除或弱化有意义的测试来让测试通过（§5.2-10）。
- 测试失败、行为差异、未完成事项如实报告，不得以「编译通过 / 页面能打开」认定完成（§2.11）。
- 不得在 R0 完成前修改业务源码；不得夹带未批准的业务语义变更（§7）。

## 6. 当前待验证清单（P4 前闭环）

| 项 | 位置 | 闭环方式 |
| --- | --- | --- |
| D6：`/zb/api/v2` 写操作是否入 `audit_log` | `audit.rs` 路径判定 | 测试 id 发一次写请求后查库 |
| `ai::invoke` 是否可达 | `ai.rs:82` / `main.rs` 路由表 | 全仓检索调用点 |
| `cargo test` 结果 | `rust/server` | 用户本机执行并附输出 |
| Turso 远端是否支持跨语句事务 | `cmsdb.rs` | 影响 `ADR-0003` 降级策略 |
