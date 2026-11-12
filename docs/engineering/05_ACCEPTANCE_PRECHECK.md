# A01–A10 硬性验收清单预检（P0–P3 阶段）

> 依据《项目重构工程标准 V1.0》§6。状态：✅ 通过 / 🟡 部分 / 🔴 不通过 / ⏳ 待验证。每项附证据位置。
> **说明**：本表是**预检**，不是最终验收。P7 前必须逐项转为 ✅，且每项附测试输出或具体文件位置。

| 编号 | 验收要求 | 状态 | 证据 | 补齐动作（对应任务） |
| --- | --- | --- | --- | --- |
| **A01** | 架构完整：模块职责、边界和依赖清晰 | 🟡 | `MAPS/ARCHITECTURE_MAP.md`、`01_P1` §1-2：分层单向、24 模块职责表齐全；但 4 个写入口与 `resources.rs:675-730` 死链破坏边界 | R4 收敛写入口、删死链；重画 Architecture Map |
| **A02** | 模型统一：核心概念有唯一权威定义 | 🔴 | `02_P2` §2：业务域 4 处、字段清单 4 套、权限码双写；`store.rs:29` vs `content_types` 11 行 | R3（`ADR-0002`）：SchemaRegistry 单一真源 + 权限契约测试 |
| **A03** | 数据可靠：所有权、一致性和迁移策略明确 | 🟡 | `MAPS/DATA_MAP.md` 所有权表 + 35 条迁移 + 222 条注释 ✅；`02_P2` §3/§5：0 外键、写无事务、无版本 | R1 对账、R2 事务、R5 配置版本；迁移脚本 + 备份 + 回退 |
| **A04** | 执行可追踪：关键操作具有可关联的执行记录 | 🟡 | `audit.rs:40-100` `X-Request-Id` + `audit_log` 1747 行 ✅；`resources.rs:716-721` 写不存在的 `ai_audit_log` 且吞错；**D6 待验证**（v2 写是否入审计） | R4：先实测 D6，再统一审计入口 + `operationId` |
| **A05** | 状态可恢复：异常后可恢复、重试或执行补偿 | 🟡 | `MAPS/STATE_MAP.md`：模板覆盖无版本、内容物理删除；**R1** `backup_restore_drill.py` 12/12 PASS（一致快照 → 影子恢复 → 模拟 DELETE 56→53 → 补偿恢复逐表 0 差异）；**R2** `/zb/api/v2` 写入已事务化：注入失败 HTTP 500 且 `articles/article_category (57,55)→(57,55)` 全回滚，`CONTENT_SERVICE=off` 对照复现旧半成品，`09_R2_REPORT.md` 6 项 Rust 集成 + 12 项 HTTP 测试。但其余 3 个写入口、配置版本仍缺 | R4 收敛其余写入口、R5 配置版本 |
| **A06** | 版本可管理：关键工件可比较、发布和回滚 | 🟡 | **R0 已补**：8 个逻辑提交 + tag `refactor-baseline-20261112`，`rust` 跟踪 0→524，工作区 80→0，可按提交 `git revert`；仍缺 `site_settings` 版本历史，`ADR-0004` 默认值歧义未决 | R5（config_version + 回滚端点）、`ADR-0004` 决策 |
| **A07** | 接口稳定：兼容性已验证，破坏性变更有迁移方案 | 🟡 | `baseline/api_snapshot.json` 12/12 HTTP 200 ✅；**R1** 100 项契约断言（PASS 97 / DRIFT 3）；**R2 已完成「重构后再对比」**：`run_r2.py` 12 端点摘要 vs R0 tag **0 差异**、Schema/注释/迁移摘要 **0 差异**，6 个入口 HTTP 200；唯一变化是写失败时 error 文案前缀（`SQLite 执行失败` → `事务执行失败`），已登记。仍有小程序 DEV_HOST 漂移与 3 项契约 DRIFT | P6 每步跑 `--compare` + `run_r1.py`；C601/C603 契约漂移需单独 ADR；R6 修配置漂移 |
| **A08** | 测试充分：核心业务路径和关键异常通过测试 | 🟡 | 实跑：tsc 0、vitest 130/130、分类 15/15、查询 37/37；**R1** 契约 100 项 + 只读对账 58 项 + 恢复演练 12 步；**R2** `cargo test` **25/25 PASS**（含 6 个事务集成用例：注入失败回滚 / 旧路径半成品对照 / 幂等 / 删除原子 / 开关解析 / 公开入口）+ 影子实例 HTTP 12/12（`09_R2_REPORT.md`）。仍缺迁移、权限三角色矩阵、四端 UI 回归 | R4 审计测试、P6 按 `06_REFACTOR_ROADMAP.md` §5 矩阵补齐 |
| **A09** | 部署可靠：构建、部署和回退步骤可重复 | 🟡 | **R0/R1** git 基线可回退 + 恢复演练通过；**R2 完成一次真实发布/回滚演练**：备份 `cms.db` → 停 `ZZTY-CmsServer` → 替换 exe（保留 `.bak-r2`）→ 启动 → 6/6 健康探针 200 → `CONTENT_SERVICE=off` 开关端到端验证，全部记录于 `09_R2_REPORT.md` §发布记录；`deployment/linux/` 8 模板 + `deploy.sh` `bash -n` 通过，但**未在真实 Linux 主机实跑** | 生产前在目标主机跑完整 deploy + 回滚；R1/R2 护栏脚本在 Linux 复跑 |
| **A10** | 文档完整：架构、数据、操作、测试和发布文档齐全 | 🟡 | 本轮新建 `docs/engineering/`：P0–P3 报告、5 张地图、4 条 ADR、评分、本表、5 个规范分册 + 索引（另 3 项由现有地图/设计承担，见 `STANDARDS_INDEX.md`）；但历史 17 个根 `.md` + 45 个 `.html` 报告未归档，操作手册待补 | 归档历史文档到 `docs/archive/`，补 OPERATIONS 手册（P7） |

## 汇总

| 状态 | 数量 | 编号 |
| ---: | --- | --- |
| ✅ 通过 | 0 | — |
| 🟡 部分 | 9 | A01、A03、A04、A05、A06、A07、A08、A09、A10 |
| 🔴 不通过 | 1 | A02 |
| ⏳ 待验证 | 3 | D6（v2 审计覆盖）、`ai::invoke` 可达性、Linux 部署模板实跑（`cargo test` 已于 R2 闭环：25/25 PASS） |

**结论（R2 后复评）**：R0/R1 解除「无版本控制基线」「无恢复演练」阻断；R2 在 `/zb/api/v2` 写入口解除了「关键状态不可恢复」，并完成一次可重复的发布与回滚演练，`cargo test` 由「待验证」闭环为 25/25。但 A02（模型统一）仍不通过，A01/A04 的死链与审计缺口未修，其余 3 个写入口、配置版本化与 Linux 主机实跑仍未完成，**当前仍不具备阶段验收条件**。评分未重新计算（§3 要求附完整证据，留待 P6 统一复评）；R1 暴露的 2 条历史孤儿数据见 `08_R1_REPORT.md`，清理需单独授权。

## 待验证项的闭环方式（P4 前必须完成）

| 项 | 方法 | 期望输出 |
| --- | --- | --- |
| D6：v2 写是否入 `audit_log` | 用 `X-Admin-Token` 或 owner JWT 发一次 `POST /zb/api/v2/{kind}/{id}`（**用测试 id，发完删除**），随后 `SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 3` | 明确「有/无」记录，写入本报告 |
| `ai::invoke` 可达性 | 全仓检索 `invoke(` 调用点 + `run_capability` 定义 | 若不可达 → 列入 R6 删除清单 |
| `cargo test` | ✅ **R2 已闭环**：`cd rust/server && cargo test` → 25 passed / 0 failed（含 6 个事务集成用例），原始输出见 `09_R2_REPORT.md` | 已达成 |
| Linux 部署模板 | 目标主机执行 `deploy.sh` + 回滚 | 健康检查 + 回滚后数据读回一致 |

## 预检复现

```bash
python docs/engineering/baseline/capture_baseline.py
python rust/server/schema_dict/apply_comments.py --verify
git ls-files rust | wc -l
```
