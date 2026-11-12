# ADR-0002：字段与业务域清单以数据库元数据为唯一真源

| 项 | 值 |
| --- | --- |
| 状态 | **Accepted（设计），实施于 R3** |
| 日期 | 2026-11-12 |
| 相关 | §2.3 SSOT、§2.5 数据模型优先、P1 发现 C3/C4/C5、P2 SSOT 表 |

## 上下文

同一批事实目前有 4 套手工维护的表示（`01_P1_SOURCE_ANALYSIS.md` C3/C4）：

| 事实 | 位置 1 | 位置 2 | 位置 3 | 位置 4 |
| --- | --- | --- | --- | --- |
| 业务域清单 | `store.rs:29 KINDS`（12，含 `asset`） | `content_types` 表（11 行，无 asset） | `schema.rs:360-373` 过滤 asset | `zzclient.py::schema_merged()` 客户端补 asset |
| 字段清单 | `resources.rs:169+ TABLES` | `store.rs:35 SELECT_COLS` | `field_def` 表 65 行 | `content_types.field_schema` JSON |
| 权限码 | `perm.rs` | `admin/src/config/permissions.ts` | `api_keys.scopes` 目录 | — |

`resources.rs:192-197` 的源码注释自述历史教训：漏登记字段会让通用网关**静默丢弃**，表现为「后台保存成功但字段不变」。这是多真源的直接代价。

## 决策

1. **运行时真源**：`content_types`（业务域、ID 前缀、启用状态）+ `field_def`（字段键、标签、类型、控件、必填、落库位置）是唯一权威定义；数据库是业务事实的权威来源（§2.3）。
2. **代码常量降级为派生缓存**：`KINDS`、`SELECT_COLS`、`TABLES` 列清单、`/schema` 输出一律由启动时载入的 `SchemaRegistry` 生成，并带 `version`（取 `MAX(updated_at)` 或显式版本号）与失效策略。**禁止再在 Rust 里硬编码业务域列表**。
3. **`asset` 显式建模**：在 `content_types` 增加一行 `asset`（`enabled=0` 或 `is_internal=1`），由元数据决定是否对前台/后台可见；删除 `schema.rs` 的 `.filter(k != "asset")` 与客户端 `schema_merged()` 的补洞逻辑。
4. **权限码**：`perm.rs` 为唯一真源；构建期生成 `permissions.ts`（生成文件头带来源与 hash），CI 用契约测试比对两端，手工改动生成文件视为失败。
5. **中文注释**：`schema_dict/comments_data.py` → `schema_comment` / SQL / HTML（已实现），保持作为列注释真源。

## 理由

- 数据模型优先于代码模型（§2.5）：字段定义是会变的业务事实，不该编译进二进制。
- 新增一个业务域从「改 4 处 + 重新编译」变成「插一行元数据 + 失效缓存」。
- 消除「静默丢字段」这一类最难排查的缺陷。

## 后果与风险

- 启动期多一次元数据读取；需处理缓存失效（后台改 `field_def` 后要立刻生效）→ 采用「写后显式 bump 版本号」而非定时轮询。
- `SchemaRegistry` 引入后，`store.rs` 的 SQL 由静态列清单改为动态拼接 → **必须参数化 + 白名单校验**，防止注入。这一条是实施红线。
- 迁移期允许旧常量与注册表并存，但必须有断言校验二者一致，不一致即启动失败（避免两套真源长期共存）。

## 验收（R3）

- 新增一个测试业务域：只改 DB 元数据，重启后 `/kinds`、`/schema`、`SELECT_COLS`、后台菜单全部自动出现，且不需要改 Rust 代码。
- `capture_baseline.py` 12 端点摘要对比 0 差异（现有 11 域行为不变）。
- 契约测试：`perm.rs` 与 `permissions.ts` 权限集合相等。

## 回滚

保留旧常量一个版本（feature flag `SCHEMA_REGISTRY=off`），关闭即回到硬编码路径；R4 稳定后删除。数据库新增的 `asset` 行可 `DELETE` 回退，不影响其他数据。
