# 版本管理规范（zzty 落地版）

> 上位规范：`REFACTORING_STANDARD.md` §2.7 / §6 A06。当前 A06 **不通过**。

## 1. 关键工件与现状

| 工件 | 权威来源 | 版本能力 | 现状 |
| --- | --- | --- | --- |
| 数据库 Schema | `db.rs::MIGRATIONS` + `_migrations` | ✅ 版本、顺序、已应用记录 | 35 条，可追溯 |
| 代码 | git | 🔴 版本、diff、回滚 | **`rust/` 跟踪数 = 0**（R0） |
| 字段契约 | `field_def` / `content_types` | 🔴 无历史、无 diff、无发布态 | 可随时改，无审计 |
| 官网模板 | `site_settings.web_home_template` | 🔴 覆盖式、无版本、无回滚 | 后台 POST 直接覆盖 |
| API 契约 | 代码 + 运行时 | 🟡 本轮新增只读快照 | `baseline/api_snapshot.json` 可作对比基准 |
| 中文注释 | `schema_dict/comments_data.py` | ✅ 单一真源 + 幂等重建 | 222 条，`--verify` 100% |
| 权限矩阵 | `perm.rs` / `permissions.ts` | 🔴 双写、无版本 | 靠人工保持一致 |
| 发布物 | 二进制 + 静态产物 | 🔴 无版本号、无制品清单 | 手工 scp / 构建 |

## 2. 目标规则

1. 每个关键工件必须能回答：当前生效版本是什么？谁在何时改的？改了什么（diff）？如何回到上一版？
2. **只增不覆盖**：配置类写入改为追加版本行 + 指向当前生效版本；保留历史读取端点。
3. **版本认证**：模板/字段契约变更后需 owner 审批才生效（按 §7，若改变业务语义需单独需求）。
4. **兼容性检查**：新增字段/类型必须有默认值；删除必须走弃用窗口（至少一版 + 告警）。
5. **操作审计**：每次版本变更写 `audit_log`，附 `operationId` 与 diff 摘要。
6. **回滚**：`config_version` 提供「重新发布历史版本」端点；回滚本身也要记版本。

## 3. 本轮已具备的可复用组件

- `schema_comment` + `apply_comments.py`：演示了「单一数据源 → 幂等落库 → 覆盖率校验 → SQL/HTML 派生」的完整版本化模式，可作为 `config_version` 的实现参考。
- `capture_baseline.py`：演示了「快照 + 规范化摘要 + `--compare`」的契约版本对比模式。
- `_migrations`：演示了「版本号 + 只增 + 启动比对」的迁移版本模式。

## 4. 验收（R5 后）

- 任选一个模板配置：改两次 → 能列出 3 个版本、看到两次 diff、回滚到第 1 版并读回一致。
- 每次变更在 `audit_log` 有对应记录，且不含密钥/令牌。
- `git tag` 中存在 `refactor-baseline-20261112`，任一轮增量可 `git revert`。
