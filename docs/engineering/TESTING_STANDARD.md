# 测试规范（zzty 落地版）

> 上位规范：`REFACTORING_STANDARD.md` §2.11 / §6 A08。本文只写本项目**真实可跑**的命令与门槛。

## 1. 分层与当前资产

| 层 | 工具 | 位置 | 本轮基线（2026-11-12 实跑） |
| --- | --- | --- | --- |
| 前端单元 | vitest | `rust/admin/src/**/__tests__` | **20 files / 130 tests PASS**（31.16s） |
| 前端类型 | TypeScript | `tsconfig.app.json` | **0 errors** |
| 分类规则 | 自写断言 | `rust/zzmcp/_verify_classify.py` | **15/15 PASS** |
| 查询层（只读） | 自写断言 | `rust/zzmcp/_verify_query.py` | **37/37 PASS** |
| MCP 线协议 | 自写 JSON-RPC | `rust/zzmcp/_verify_mcp.py` | 上轮 37/37（含写后删）；本轮未重跑，避免动生产库 |
| Rust 单元 | `cargo test` | `rust/server/src/**` | **未执行**，需用户本机环境（待验证） |
| API 契约 | 只读快照 | `baseline/capture_baseline.py` | **12/12 HTTP 200，自对比 0 差异** |
| 数据注释 | 覆盖率校验 | `rust/server/schema_dict/apply_comments.py --verify` | **18/18 表、204/204 列、222/222 行 PASS** |

## 2. 标准命令（本机 Windows / Git Bash）

```bash
cd rust/admin
node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
node node_modules/vitest/vitest.mjs run

cd ../zzmcp
python _verify_classify.py
python _verify_query.py
python _verify_mcp.py            # 含写后删，避免在业务高峰对生产库执行

cd ../../..
python docs/engineering/baseline/capture_baseline.py
python docs/engineering/baseline/capture_baseline.py \
  --compare docs/engineering/baseline/api_snapshot.json <新快照>
python rust/server/schema_dict/apply_comments.py --verify
```

> 本机 `npx` 不可用（会拉起 `wsl.exe` 被安全策略拦截），一律用 `node` 直连本地包入口。`curl` 读 127.0.0.1 可能被系统代理劫持，契约脚本已显式禁用代理。

## 3. 每个增量（R1–R6）的必跑矩阵

见 `06_REFACTOR_ROADMAP.md` §5。至少包含：静态检查 → 单元 → 集成/数据读回 → API 契约对比 → 权限与安全 → 迁移/回滚演练 → 异常与恢复。

**当前缺口（P6 必须补齐）**：事务回滚注入测试、幂等测试、迁移前后数据 hash 对比、三角色 × 读写端点权限矩阵、备份恢复演练、`cargo test`、CI 统一入口。

## 4. 门槛与红线

- 任何增量：`capture_baseline.py --compare` 出现**非预期差异即暂停**，不得合并。
- 前端测试数量不得下降（当前 130）；不得删除有意义的测试或弱化断言（§5.2-10）。
- 测试失败、行为差异、未完成事项必须如实写进任务交付格式（§5.3）。
- 涉及生产库的写测试必须使用测试 id 并在结束时清理，且先做 `sqlite3 .backup`。
- 每个测试结论必须附原始输出摘要，不能以「应该通过」代替。
