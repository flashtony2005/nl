# P0 现状调查与事实基线（zzty 项目重构）

> 依据《项目重构工程标准 V1.0》§2.1 / §2.12 / §4（P0）。本阶段**不修改任何业务代码**。
> 采集时间：2026-11-12 20:19 (+08:00)。可复现工具：`baseline/capture_baseline.py`。

## 1. 任务目标与调查范围

| 项 | 内容 |
| --- | --- |
| 目标 | 确认系统范围、运行方式、业务目标，建立可复现的事实基线，判断能否进入 P1/P3 |
| 在范围内 | `rust/server`（Rust 后端）、`rust/admin`（后台 SPA 源码）、`rust/server/webdist`（官网）、`rust/server/h5dist`（H5）、`zzty-mini`（小程序）、`rust/zzmcp`（AI 发布工具链）、`deployment/linux`（部署模板）、`cms.db` |
| 不在范围内 | 根目录下的 Java/Gradle 旧工程（`auth-service` / `main-app` / `webapp` 等）、历史归档文档内容校订、生产服务器实机验证 |
| 角色 | Researcher（现状取证）+ Architect（口径统一），本阶段一人承担，交付物按 §5.3 记录 |

## 2. 系统概览（运行形态）

一套 Rust 进程同时承载三套前端 + 一套后台，真实接口前缀 `/zb/api/v2`：

| 入口 | 实际路径 | 静态目录 | 证据 |
| --- | --- | --- | --- |
| 后台管理 SPA | `/`、`/zzty/overview` | `STATIC_DIR=../admin/dist` | `rust/server/src/main.rs:220-232`（`.fallback(get(spa_fallback))`） |
| 桌面官网 | `/site/` | `WEB_DIR` → `server/webdist` | `main.rs:223` `.nest_service("/site", …)` |
| 移动 H5 | `/H5/`、`/h5/` | `H5_DIR` → `server/h5dist` | `main.rs:218-219` |
| 小程序 | 独立包，HTTP 调同域 `/zb/api/v2` | `zzty-mini/` | `zzty-mini/config/config.js:6-10` |
| v2 业务 API | `/zb/api/v2/**` | — | `main.rs:225` + `src/zzty/mod.rs:77-111` |
| AI 发布 | CLI + MCP stdio → `/zb/api/v2` | `rust/zzmcp/` | `zzclient.py:32` `API_PREFIX` |

端口：单进程监听 `0.0.0.0:{PORT}` 与 `EXTRA_PORTS`（`main.rs:157-158, 364-374`）。本机 `.env` 设 `EXTRA_PORTS=5188`，故 8088 与 5188 同源同路由。

**运行证据（本轮实跑，禁用系统代理直连）**：

```
http://127.0.0.1:8088/zb/api/v2/health   200
http://127.0.0.1:5188/zb/api/v2/health   200
http://127.0.0.1:8088/site/              200 (5075 bytes)
http://127.0.0.1:8088/H5/                200 (2846 bytes)
http://127.0.0.1:8088/zzty/overview      200 (1508 bytes)
12/12 只读端点 HTTP 200，见 baseline/api_snapshot.json
```

## 3. 源码规模基线

| 目录 | 文件 | 行数 | 最大文件 |
| --- | ---: | ---: | --- |
| `rust/server/src` | 24 | 10,751 | `db.rs` 2167、`auth.rs` 939、`zzty/store.rs` 877 |
| `rust/admin/src` | 100 | 15,721 | `content.tsx` 1107、`roles.tsx` 1023 |
| `rust/server/webdist` | 5 | 1,780 | 原生 JS/CSS，无构建链 |
| `rust/server/h5dist` | 4 | 1,284 | 原生 JS/CSS，无构建链 |
| `rust/zzmcp` | 8 | 3,124 | `zzquery.py` 624、`zzcli.py` 592 |
| `zzty-mini` | 258 | 34,684 | `showdown.js` 2538（第三方） |

合计约 68,344 行；后台 SPA 有 Vite/TS 构建链，官网与 H5 是**直接提交到 `server/` 的手写产物**（无源码目录、无构建步骤）。

## 4. 版本控制基线 —— 🔴 P0 阻断项

| 项 | 实测值 | 命令 |
| --- | ---: | --- |
| git HEAD | `81ba999`（2026-08-03，「后端位置坐标获取添加查询」） | `git log -1` |
| 已跟踪文件 | 983 | `git ls-files \| wc -l` |
| 其中 `rust/` | **0** | `git ls-files rust \| wc -l` |
| 工作区未提交项 | **80**（53 个 M + 27 个 `??`） | `git status --porcelain` |

**结论（附证据）**：整套 Rust 后端、后台 SPA 源码、官网/H5、MCP/CLI、Linux 部署模板全部处于 `?? rust/` 与 `?? deployment/linux/` 状态，**从未进入版本控制**。最后一次提交停留在 Java 时代（2026-08-03）。

这直接触犯标准：
- §2.7「不得在没有历史记录、备份或恢复策略的情况下直接覆盖关键生产状态」；
- §2.9 向后兼容与回退；§3 一票否决项「关键状态不可恢复」；
- A09 部署可靠、A10 文档完整。

→ **P4 之前必须先完成 R0：把现有资产按逻辑边界分批入库，形成可回滚基线。** 具体做法见 `ADR/ADR-0001` 与 `06_REFACTOR_ROADMAP.md`。在此之前不开展结构性改动。

## 5. 既有可验证资产（本轮实跑）

| 项 | 命令 | 结果 |
| --- | --- | --- |
| 分类器单测 | `python _verify_classify.py`（`rust/zzmcp`） | **15/15 PASS** |
| 查询层单测（只读） | `python _verify_query.py` | **37/37 PASS** |
| 前端类型检查 | `node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit` | **0 errors** |
| 前端单元测试 | `node node_modules/vitest/vitest.mjs run` | **20 files / 130 tests PASS**（31.16s） |
| MCP 线协议验收 | `python _verify_mcp.py` | 上一轮 37/37 PASS（含写后删）；本轮**未重跑**，避免改动生产库 |
| Rust 测试 | `cargo test` | **未执行**：`cargo 1.101.0` 存在，但本机编译需用户侧环境（历史上 `.cargo-build-lock` 被沙箱拦截）。列为 P6 待办，标注「待验证」 |

数据库基线（实库只读采集）：**18 表 / 204 列 / 25 索引 / 0 外键 / 0 触发器与视图 / 35 条已应用迁移**，中文注释 222 条（`schema_comment`，本轮之前完成）。完整结构见 `baseline/schema_snapshot.json`。

## 6. P0 交付物与验收

| 交付物 | 位置 | 状态 |
| --- | --- | --- |
| 系统概览、调查范围 | 本文件 | ✅ |
| 可复现基线捕获器 | `baseline/capture_baseline.py` | ✅ 采集 + 自对比 PASS（12 端点 / 0 差异） |
| 接口行为快照 | `baseline/api_snapshot.json` | ✅ 12/12 HTTP 200 |
| 数据结构快照 | `baseline/schema_snapshot.json` | ✅ DDL 摘要 `c600d9c5d9970afc` |
| 基线报告 | `baseline/BASELINE_REPORT.md` | ✅ |

**P0 结论**：系统范围与运行方式已确认，基线可复现。**可以进入 P1/P2**，但存在 1 项一票否决级阻断（R0 版本控制），P4 实施前必须解除。所有数字来自命令输出；未验证项已明确标注。
