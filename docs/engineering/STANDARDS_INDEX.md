# 工程规范分册索引

> 上位规范：`REFACTORING_STANDARD.md` §8 建议 9 个文件。zzty 项目采取「**不建空文档**」原则：有实质内容的写独立分册，已被现有交付物完整承担的明确指向，避免为了对齐目录造空壳。

## 1. §8 建议目录 → 本项目落档状态

| 建议文件 | 状态 | 承担文档 |
| --- | --- | --- |
| `REFACTORING_STANDARD.md` | ✅ 全文落档 | 本目录同名文件（用户提供的 V1.0 原文） |
| `ARCHITECTURE_STANDARD.md` | ✅ 由现有交付物承担 | `MAPS/ARCHITECTURE_MAP.md`（分层/边界/依赖/独立可测试性）+ `03_P3_ARCHITECTURE_DESIGN.md` §1-2（目标模块边界） |
| `DATA_MODEL_STANDARD.md` | ✅ 由现有交付物承担 | `MAPS/DATA_MAP.md`（实体关系/所有权/约束）+ `02_P2_DATA_MODEL.md` + `rust/server/schema_dict/`（列级中文注释 SSOT） |
| `CODING_STANDARD.md` | 🟡 待 P4 细化 | 现有约定散见 `01_P1_SOURCE_ANALYSIS.md` §4（复杂度清单）与 `ADR-0002/0003` 的实施红线；R4 后按实际落地补写 |
| `TESTING_STANDARD.md` | ✅ 独立分册 | 真实命令、基线数字、每增量必跑矩阵、红线 |
| `VERSIONING_STANDARD.md` | ✅ 独立分册 | 工件版本清单、目标规则、R5 验收 |
| `MIGRATION_STANDARD.md` | ✅ 独立分册 | `db.rs` 迁移机制、备份、回退、验收顺序 |
| `RELEASE_STANDARD.md` | ✅ 独立分册 | 发布物清单、灰度、监控、回滚、A09 缺口 |
| `AGENT_WORKFLOW_STANDARD.md` | ✅ 独立分册 | 角色、文件边界、开工检查、交付格式、红线 |

## 2. 本目录实际文件树

```
docs/engineering/
├── REFACTORING_STANDARD.md         总规范（用户提供 V1.0 全文）
├── STANDARDS_INDEX.md              本文件
├── 00_P0_BASELINE.md               P0 现状调查与事实基线
├── 01_P1_SOURCE_ANALYSIS.md        P1 源码分析报告
├── 02_P2_DATA_MODEL.md             P2 数据模型与读写路径
├── 03_P3_ARCHITECTURE_DESIGN.md    P3 目标架构与迁移策略
├── 04_QUALITY_SCORE.md             六维评分（61.0，附证据）
├── 05_ACCEPTANCE_PRECHECK.md       A01–A10 预检
├── 06_REFACTOR_ROADMAP.md          P4–P7 增量路线图与任务规范
├── TESTING_STANDARD.md
├── VERSIONING_STANDARD.md
├── MIGRATION_STANDARD.md
├── RELEASE_STANDARD.md
├── AGENT_WORKFLOW_STANDARD.md
├── MAPS/
│   ├── ARCHITECTURE_MAP.md
│   ├── DATA_MAP.md
│   ├── EXECUTION_MAP.md
│   ├── STATE_MAP.md
│   └── DEPENDENCY_MAP.md
├── ADR/
│   ├── ADR-0001-version-control-baseline.md   Accepted（R0 阻断项）
│   ├── ADR-0002-schema-ssot.md                Accepted（R3）
│   ├── ADR-0003-transaction-boundary.md       Accepted（R2/R4）
│   └── ADR-0004-status-default.md             Proposed，未实施（业务语义需单独批准）
└── baseline/
    ├── capture_baseline.py         可复现采集 + --compare
    ├── api_snapshot.json           12 端点行为快照
    ├── schema_snapshot.json        18 表结构快照
    └── BASELINE_REPORT.md          人可读基线报告
```

另有可视化总览 `REFACTOR_BASELINE_2026-11-12.html`（本目录）。

## 3. 怎么用这套文档

| 场景 | 先看 |
| --- | --- |
| 想知道现在系统是什么样 | `00_P0_BASELINE.md` → `MAPS/` 五张地图 |
| 想知道哪里最该改 | `01_P1` §4 复杂度清单 → `02_P2` §5 风险登记 |
| 想批准/否决一个改动 | `ADR/` + `03_P3` §6 兼容性矩阵 |
| 准备开工一个增量 | `06_REFACTOR_ROADMAP.md` §1-§3 + `AGENT_WORKFLOW_STANDARD.md` |
| 改完要验收 | `TESTING_STANDARD.md` + `05_ACCEPTANCE_PRECHECK.md` |
| 要发布 | `RELEASE_STANDARD.md` + `MIGRATION_STANDARD.md` |

## 4. A10 对应说明

A10 要求「架构、数据、操作、测试和发布文档齐全」：架构与数据由 5 张地图 + P1/P2/P3 报告承担；测试、版本、迁移、发布、Agent 协作由 5 个独立分册承担；**操作手册（运维日常）尚未编写**，另需归档根目录 17 个历史 `.md` 与 `rust/docs/` 45 个历史 `.html` 报告。故 `05_ACCEPTANCE_PRECHECK.md` 中 A10 判定为「🟡 部分」，不算通过。
