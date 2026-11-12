# ADR-0001：先把现有资产纳入版本控制，再开始重构

| 项 | 值 |
| --- | --- |
| 状态 | **Accepted（前置阻断项，P4 启动前必须完成）** |
| 日期 | 2026-11-12 |
| 决策者 | Architect（待用户确认执行） |
| 相关 | §2.7 版本管理、§2.9 兼容、§3 一票否决项「关键状态不可恢复」、A09/A10 |

## 上下文

`git ls-files rust | wc -l` = **0**；`git status --porcelain` = 80 项（53 M + 27 ??）；`git log -1` = `81ba999`（2026-08-03，Java 时代）。当前正在运行的 Rust 后端、后台 SPA 源码、官网、H5、MCP/CLI、部署模板**从未提交**。证据见 `00_P0_BASELINE.md` §4 与 `baseline/BASELINE_REPORT.md` §1。

在这种基线下做任何结构性修改：无法 diff、无法回滚、无法做行为对比、无法按 §5.2 划分 Agent 文件边界。

## 决策

1. **先建立可回滚基线**：在 `main` 上按逻辑边界分 5 个提交纳入现有资产，不做任何代码改写：
   - `chore: import rust backend sources`（`rust/server/src`、`Cargo.toml/lock`、`.env.example`、`migrations/`）
   - `chore: import admin SPA sources`（`rust/admin/src`、`package.json`、配置；排除 `dist/`、`node_modules/`）
   - `chore: import site assets`（`webdist/`、`h5dist/`、`content/`）
   - `chore: import ai toolchain`（`rust/zzmcp/`、`rust/cli/`、`rust/mcp/`）
   - `docs: import engineering baseline`（`docs/engineering/`、`deployment/linux/`、根目录既有分析文档）
2. **保持排除**：`*.db*`、`target/`、`node_modules/`、`dist/`、`.env`、`backups/`、`thumbs/`、`uploads/` 中运行时数据 —— 现有 `.gitignore` 已覆盖大部分，执行前用 `git status --porcelain` 复核。
3. **打基线标签** `refactor-baseline-20261112`，并把 `baseline/*.json` 一并入库作为 P6 对比基准。
4. **不改任何业务代码**；本步骤只改变版本控制状态。

## 理由

- 满足「没有历史记录/备份/恢复策略不得覆盖关键生产状态」（§2.7）。
- 每个提交逻辑分离，符合用户既有约定（排除运行时 DB 与 `.bak`）。
- 之后每个 R1-R6 增量可以独立 `git revert`，回滚成本从「不可行」降到「一条命令」。

## 后果

- 正面：可 diff、可回滚、可并行分工（§5.2）、可出测试差异报告。
- 负面：一次提交的文件较多；`git log` 里 8 月与 11 月之间存在语义断层（用基线标签与文档说明弥补）。
- 风险：`rust/server/uploads/`、`zbfiles/` 等若含大文件需先确认体积；执行前用 `du -sh` 检查，必要时补 `.gitignore` 规则。

## 验收

```
git ls-files rust | wc -l            > 0
git status --porcelain | wc -l       显著下降（仅剩真实改动）
git tag -l refactor-baseline-*       存在
python baseline/capture_baseline.py --compare <基线> <新采集>   → 0 差异
```

## 回滚

`git reset --hard 81ba999` 会**丢失**未跟踪文件，禁止使用。正确回滚是 `git revert` 对应导入提交（只移除跟踪关系，工作区文件保留），或 `git rm --cached -r rust/` 后重新评估。
