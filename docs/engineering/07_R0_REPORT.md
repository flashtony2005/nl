# R0 任务交付报告：git 版本控制基线

> 对应《项目重构工程标准 V1.0》§5.3 任务交付格式 / `ADR-0001` / 路线图 R0
> 执行日期：2026-11-12　执行角色：Architect + Developer（同一 Agent，职责已分列）
> 结论：**通过**。阻断项解除，P4 之前的版本控制先决条件已满足。

---

## 任务目标

在不修改任何业务源码、不触碰运行态数据的前提下，把当前正在运行的整套系统纳入版本控制，形成可 diff、可回滚、可作为 P6 行为对比基准的基线，并打标签。

## 现状与问题

`git ls-files rust | wc -l` = **0**；`git status --porcelain` = **80** 项（53 M + 27 ??）；`git log -1` = `81ba999`（2026-08-03，Java 时代）。正在运行的 Rust 后端、后台 SPA、官网、H5、MCP/CLI、小程序改动、Linux 部署模板**从未提交**。

命中标准 §3 一票否决项「关键状态不可恢复」：任何结构性改动无法 diff、无法 revert、无法行为对比，§5.2 的 Agent 文件边界划分也无从落地。

## 源码证据 / 运行证据

| 结论 | 证据（命令或文件位置） |
| --- | --- |
| rust 全部未跟踪 | `git ls-files rust \| wc -l` → `0`；`git status --porcelain` → ` M zzty-mini/...`（53）、`?? rust/`、`?? deployment/linux/`、`?? docs/` 等 27 |
| HEAD 停在 Java 时代 | `git log -1 --format='%h %ad %s' --date=iso` → `81ba999 2026-08-03 15:27:25 +0800 后端位置坐标获取添加查询` |
| 运行时文件确有密钥风险 | `rust/server/.env` 存在；`.gitignore:63 *.env` 生效，`git check-ignore rust/server/.env` → 命中 |
| 存在会误提交的产物 | `du`/`git ls-files --others --exclude-standard` 显示 `rust/dist-app/`（23 MB，含 20 MB Mac 二进制）、`rust/server/uploads/`（13.77 MB）、`rust/docs/shots/`（18.38 MB）在补规则前**未被忽略** |
| 存在嵌套独立仓库 | `rust/web/.git`、`zzty-mini/.git` 均为目录；`git ls-files rust/web` = 0，`git status --porcelain rust/web` → `?? rust/web/`（作为 submodule 风险） |
| lock 文件被误忽略 | `.gitignore:51 package-lock.json`；`git check-ignore rust/admin/package-lock.json` → 命中（影响可复现构建） |
| 换行符策略 | 仓库已有 `.gitattributes`：`*.sh text eol=lf`，`*.bat/*.cmd text eol=crlf`；`core.autocrlf=true`（只影响工作区检出，blob 存 LF，Linux 脚本安全） |

## 目标设计

引用 `ADR-0001`（先纳入版本控制再重构）。ADR 原文规划 **5 个**逻辑提交；执行时按实际资产补为 **7 个**（见「实施内容」中的修订理由），并把 `.gitignore` 修正独立成提交，保证后续 `git add` 的确定性。

## 修改范围（精确到文件）

| 文件 | 类型 | 说明 |
| --- | --- | --- |
| `.gitignore` | 修改（已跟踪） | 追加 13 行 R0 排除规则 + 1 行 lock 例外 |
| `docs/engineering/07_R0_REPORT.md` | 新增 | 本报告 |
| `docs/engineering/ADR/ADR-0001-version-control-baseline.md` | 修改 | 状态与提交数修订、验收结果回填 |

**业务源码：0 个文件修改。** 所有提交均为 `git add` / `git commit`，文件内容保持工作区原样。

## 数据影响

- `cms.db` 及其 WAL/SHM：**零写入**。提交前后 `sha256` 均为 `40caef66f052f95d…`（3,153,920 bytes）。
- 上传物、缩略图、备份、日志、构建产物：全部留在工作区，仅被忽略，未移动、未删除。
- 无需迁移，无需备份（本步骤不改数据；备份恢复演练在 R1-c 单独进行）。

## 接口影响

无。`GET /zb/api/v2/*` 12 个只读端点提交前后规范化摘要逐项比对 **0 差异**，HTTP 200 = 12/12。

## 业务语义影响

**无**。未改状态默认值、未改权限、未改写入口、未改任何路由。

## 实施内容

先补 `.gitignore` 排除规则（打包产物 / 运行时上传 / 截图 / dist 备份 / 嵌套独立仓库 / `*.bak-*` / `*.log`），并对 `rust/admin/package-lock.json` 开例外；随后按逻辑边界 7 个提交：

| # | Commit | 标题 | 文件数 |
| ---: | --- | --- | ---: |
| 1 | `dad101f` | `chore: harden .gitignore for R0 baseline` | 1 |
| 2 | `3533b7f` | `chore: import rust backend sources` | 92 |
| 3 | `b9f3961` | `chore: import admin SPA sources and test assets` | 141 |
| 4 | `c17afb3` | `chore: import site, H5 and mobile static assets` | 158 |
| 5 | `93b1e02` | `chore: import AI toolchain (MCP / CLI / mcp assets)` | 39 |
| 6 | `fee69e3` | `chore: sync mini program sources to current state` | 56 |
| 7 | `43059bc` | `docs: import engineering baseline, deployment templates and analysis docs` | 171 |
| 8 | 本提交 | `docs: R0 completion report and ADR-0001 amendment` | 2 |

**ADR 修订理由（5 → 7）**：ADR 撰写时未计入 ① `zzty-mini` 的 53 个已修改文件（这些是运行中的客户端，不入基线同样不可回滚）；② `rust/mobile`、`rust/mcp`、`rust/docs` 等既有资产；③ `.gitignore` 自身必须先修正，否则前 4 个提交会误纳 55 MB 产物。拆成 7 个提交符合用户既有「逻辑分离提交」约定，也让每个增量可单独 `git revert`。

**被明确排除且留在工作区的资产**（不删除、只不跟踪）：
`rust/dist-app/`（打包的 macOS .app）、`rust/web/`（自带 `.git` 的独立仓库，且不在当前运行链路——官网真源是 `rust/server/webdist`）、`rust/server/{uploads,thumbs,zbfiles,logs,backups,target}/`、`rust/docs/shots/`、`rust/docs/report-engine-promo/posters/`、`*.bak*`、`.env`、`*.db*`、`node_modules/`、`dist/`、`data/mysql_full_snapshot.json`。

标签：`refactor-baseline-20261112`（附注 tag，指向本提交，含 R0 全部交付物）。

## 测试命令

```bash
git status --porcelain | wc -l
git ls-files rust | wc -l
git rev-list --count 81ba999..HEAD
git tag -l 'refactor-baseline-*'
git ls-files | grep -E 'cms\.db|\.env$|/uploads/|/target/|/zbfiles/|/thumbs/|/backups/|dist-app|rust/web/'
python docs/engineering/baseline/capture_baseline.py --compare <快照A> <快照B>
# 提交前后行为守卫：DB sha256 + 12 端点规范化摘要
```

## 测试结果（原始输出摘要）

```
HEAD: 43059bc  commits since old HEAD: 7
tracked total: 1588          (提交前 983)
tracked rust : 524           (提交前 0)
tracked docs/engineering: 28 (提交前 0)
dirty entries: 0             (提交前 80)
确认运行时文件未被跟踪: none (clean)

DB  sha256 : 40caef66f052f95d -> 40caef66f052f95d  IDENTICAL
API digests: 12 endpoints, diffs=0 PASS
HTTP 200   : 12/12
git HEAD   : 81ba999 -> 43059bc
dirty      : 80 -> 0
```

提交 C6 时另验证 `git diff --cached --raw | grep -c '^:160000'` = **0**：`zzty-mini/.git` 与 `rust/web/.git` 均未被误建成 submodule/gitlink。

对照 `ADR-0001` 验收条件：`git ls-files rust > 0` ✅、`status --porcelain` 显著下降（80 → 0）✅、tag 存在 ✅、`capture_baseline --compare` 0 差异 ✅（以等价的 12 端点摘要比对执行）。

## 风险与未完成事项

| 编号 | 项 | 处置 |
| --- | --- | --- |
| R0-1 | 测试脚本与文档中硬编码开发口令 `demo1234`（`rust/admin/e2e/helpers.ts` 等 20+ 处），入基线后等于写入历史 | 属既有事实，R0 不改源码；登记为 R4 安全项，生产前须改为环境变量 + 清理历史（如需） |
| R0-2 | `rust/web/` 是独立嵌套仓库，未纳入本仓 | 已确认不在运行链路；若后续要纳入，需单独 ADR 决定 submodule / subtree |
| R0-3 | `core.autocrlf=true` 会在 Windows 检出时把部分文本转 CRLF | 现有 `.gitattributes` 已强制 `*.sh eol=lf`，Linux 部署脚本安全；R1 新增 `.sh` 仍受保护 |
| R0-4 | `cargo test` 未在本次执行（本机 MSVC 链接环境限制，见 `05_ACCEPTANCE_PRECHECK.md`） | 保持「待验证」，R2 起每次增量需用户本机执行并回填 |
| R0-5 | 8 月与 11 月之间存在提交语义断层 | 已用附注 tag + 本报告 + `ADR-0001` 修订说明补偿 |

## 回滚方式

**禁止** `git reset --hard 81ba999`（会丢失全部未跟踪资产）。

- 回到基线前状态：`git revert --no-commit 43059bc^..HEAD` 后按需提交——`revert` 只移除跟踪关系，**工作区文件全部保留**。
- 撤销单个逻辑提交：`git revert <hash>`（如 `git revert 43059bc` 只移除工程文档）。
- 只取消跟踪不改工作区：`git rm --cached -r <path>`。
- 行为对比基准：`git diff refactor-baseline-20261112 HEAD` / `python capture_baseline.py --compare ...`。
