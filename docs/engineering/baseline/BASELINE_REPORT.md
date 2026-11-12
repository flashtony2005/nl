# 重构行为基线报告（P0）

- 采集时间：2026-11-12T20:19:40+08:00
- 采集目标：http://127.0.0.1:8088（只读 GET，显式禁用系统代理）
- 数据库：`rust/server/cms.db`

## 1. 版本控制基线（重构先决条件）

| 项 | 值 |
| --- | --- |
| git HEAD | `81ba999` (main) |
| 已跟踪文件 | 983 |
| 其中 `rust/` | **0** |
| 工作区未提交项 | **80** |

> **阻断项**：`rust/` 目录完全未纳入版本控制。当前运行的后端、后台 SPA、官网、H5、MCP/CLI 均无提交历史，任何结构性改动都无法回滚。P4 之前必须先完成 R0（版本控制基线）。

## 2. 源码规模

| 目录 | 文件 | 行数 |
| --- | ---: | ---: |
| `rust/server/src` | 24 | 10751 |
| `rust/admin/src` | 100 | 15721 |
| `rust/server/webdist` | 5 | 1780 |
| `rust/server/h5dist` | 4 | 1284 |
| `rust/zzmcp` | 8 | 3124 |
| `zzty-mini` | 258 | 34684 |

## 3. 数据库基线

- 表 18 张 / 列 204 个 / 索引 25 个 / 外键约束 0 个 / 触发器与视图 0 个
- DDL 摘要 `05e843d1ac90b171`，中文注释 222 条、摘要 `065c4e48340e44c2`
- 已应用迁移 35 条（最新 `0035_articles_list_order`）

| 表 | 列 | 行数 |
| --- | ---: | ---: |
| `_migrations` | 3 | 35 |
| `api_keys` | 14 | 59 |
| `article_category` | 4 | 53 |
| `article_relation` | 4 | 2 |
| `articles` | 39 | 56 |
| `attachment` | 9 | 51 |
| `audit_log` | 11 | 1747 |
| `category` | 13 | 34 |
| `content_types` | 16 | 11 |
| `dictionary` | 11 | 139 |
| `events` | 8 | 160 |
| `field_def` | 22 | 65 |
| `login_locks` | 4 | 0 |
| `media_items` | 13 | 0 |
| `schema_comment` | 4 | 222 |
| `site_settings` | 5 | 13 |
| `users` | 12 | 3 |
| `wx_users` | 12 | 0 |

## 4. 接口行为基线

- 只读端点 12 个，HTTP 200 共 12 个

| 端点 | 状态 | 规范化摘要 |
| --- | ---: | --- |
| `/healthz` | 200 | `06293e118d66c5d5` |
| `/zb/api/v2/health` | 200 | `3823c62688aba52a` |
| `/zb/api/v2/kinds` | 200 | `5a1d110bba3abdf6` |
| `/zb/api/v2/site_template` | 200 | `4fc7f87fea883d2e` |
| `/zb/api/v2/dict` | 200 | `a0c06d4f3918d8a7` |
| `/zb/api/v2/dict/kcyylx` | 200 | `917125a52746daf9` |
| `/zb/api/v2/categories/kcyylx` | 200 | `1670d97441514672` |
| `/zb/api/v2/schema/course` | 200 | `1b1b7baed4410a84` |
| `/zb/api/v2/course?limit=20` | 200 | `9d48a1a77af8cdbb` |
| `/zb/api/v2/venue?limit=20` | 200 | `8783acc4dfa70a92` |
| `/zb/api/v2/event?limit=20` | 200 | `4cee903243f3445b` |
| `/zb/api/v2/manage/overview` | 200 | `a1e4bb418790875a` |

规范化摘要对 JSON 递归排序键并排除易变字段（`createdAt`, `durationMs`, `generatedAt`, `lastUsedAt`, `now`, `publishedAt`），用于 P6 行为等价对比。

## 5. 既有测试基线（本轮实跑）

- 分类器单测：`python _verify_classify.py` → 15/15 PASS
- 查询层单测（只读）：`python _verify_query.py` → 37/37 PASS
- 前端类型检查：`node .../tsc -p tsconfig.app.json --noEmit` → 0 errors
- 前端单元测试：`node .../vitest.mjs run` → 20 files / 130 tests PASS
- MCP 线协议验收：`python _verify_mcp.py` → 上轮 37/37 PASS（含写后删，本轮未重跑以避免改动生产库）
- Rust 测试：`cargo test` → 未在本轮执行；编译需用户本机环境，见 05_ACCEPTANCE_PRECHECK.md

## 6. 复现方式

```bash
python docs/engineering/baseline/capture_baseline.py
python docs/engineering/baseline/capture_baseline.py --compare api_snapshot.json api_snapshot.json
```

本报告与两个 JSON 快照共同构成 P0 事实基线；P6 用同一脚本重新采集并做摘要对比。
