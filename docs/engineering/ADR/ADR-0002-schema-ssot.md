# ADR-0002：字段与业务域清单以数据库元数据为唯一真源

| 项 | 值 |
| --- | --- |
| 状态 | **Implemented（R3，2026-11-13）**；实施纠偏与遗留风险见文末「R3 实施记录」 |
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

**R3 实施前补充核查（2026-11-13，读真实源码与库后的纠正）**：

1. 权限码并非「严格镜像」：`perm.rs::P` 只有 **43** 项且全仓无引用点，`admin/src/config/permissions.ts::P` 有 **100** 项且是前端实际使用的码表；两端 59 项 TS 独有、2 项 Rust 独有，无值冲突。本 ADR 上下文表格把它写成「镜像」低估了漂移程度。
2. `data/zuobu.types.json` 的 `types` 只有 **3** 项（`post` / `marker` / `route` 一类的导览域），与 `cms.db` 里实际 11 个内容域完全不同。它只是空库自举种子，**不是**当前业务域清单的来源；运行时真源只能是 `content_types` 表。
3. `resources.rs::hydrate_columns()` 早已用 `PRAGMA table_info` 自动补齐漏登记列（只读），所以「列清单」问题并非完全无解，缺的是统一入口与写入侧校验。R3 把它接到同一个物理列缓存，未重写网关。
4. 后台菜单（`admin/src/routes/zzty/content.tsx`）本来就由 `/zb/api/v2/schema` 的 `kinds` 渲染，不需要改前端即可让新域自动出现；真正需要改的是 `/schema` 的域清单来源。

## 决策

1. **运行时真源**：`content_types`（业务域、ID 前缀、启用状态）+ `field_def`（字段键、标签、类型、控件、必填、落库位置）是唯一权威定义；数据库是业务事实的权威来源（§2.3）。
2. **代码常量降级为派生缓存**：`KINDS`、`SELECT_COLS`、`TABLES` 列清单、`/schema` 输出一律由启动时载入的 `SchemaRegistry` 生成，并带 `version`（取 `MAX(updated_at)` 或显式版本号）与失效策略。**禁止再在 Rust 里硬编码业务域列表**。
3. **`asset` 显式建模**：在 `content_types` 增加一行 `asset`（`enabled=0` 或 `is_internal=1`），由元数据决定是否对前台/后台可见；删除 `schema.rs` 的 `.filter(k != "asset")` 与客户端 `schema_merged()` 的补洞逻辑。
   - **R3 实现**：表已有 `enabled` 列，不新增列；启动期 `INSERT OR IGNORE` 补齐 `enabled=0, sort_order=99` 的 asset 行（只补不覆盖，且**不写入 `_migrations`**，因此 DDL / 迁移摘要与 R0 一致）。`/kinds` 返回全部域（含内部域，保持 12 项兼容），`/schema` 只返回 `enabled=1` 的域。前端 `content.tsx` 菜单取 `/schema`，无需改动。
   - **客户端纠偏**：原计划「彻底删掉 `schema_merged()` 补洞」会悄悄弄丢一个既有能力 —— `_verify_classify.py` 的「资产」用例靠 `schema_merged().kinds` 里的 asset 命中（实测删干净后 15/15 → 14/15、exit 1）。最终实现是删除**逐个 `GET /schema/{kind}` 的旧补洞**，改为合并两个服务端真源端点：`/schema` 给可见域字段元数据，`/kinds` 给完整域清单（含内部域），缺的域补空壳。客户端不硬编码任何域名，也没有第 4 套真源；缓存加 `kindsComplete` 标记让旧缓存自动失效。修复后 15/15。
4. **权限码**：`perm.rs` 为唯一真源；生成前端码表（生成文件头带来源与 sha256），CI 用契约测试比对两端，手工改动生成文件视为失败。
   - **R3 实现（范围收窄说明）**：`permissions.ts` 除 `P` 之外还手写 `DEFAULT_ROLES` / `PERMISSION_GROUPS` / `ROLE_PERMS` / `VIEW_ALL` / `permMatches`，整文件生成会重写大量业务语义、风险过高。因此只生成 `permissions.generated.ts`（`P` + `PermCode`），`permissions.ts` 改为 `export { P }` re-export。`perm.rs::P` 补齐 59 项 → **102**，生成文件同源 102 项，`check_permissions.py` 比对集合 + hash + 「`permissions.ts` 不得再内嵌 P」。
   - **未覆盖**：角色→权限矩阵仍是手写镜像（实测 editor 5/1、viewer 1/2 项差异），矩阵统一留 R4 / P6，不在 R3 假称已解决。
5. **中文注释**：`schema_dict/comments_data.py` → `schema_comment` / SQL / HTML（已实现），保持作为列注释真源。

## 理由

- 数据模型优先于代码模型（§2.5）：字段定义是会变的业务事实，不该编译进二进制。
- 新增一个业务域从「改 4 处 + 重新编译」变成「插一行元数据 + 失效缓存」。
- 消除「静默丢字段」这一类最难排查的缺陷。

## 后果与风险

- 启动期多一次元数据读取；需处理缓存失效（后台改 `field_def` 后要立刻生效）→ 采用「写后显式 bump 版本号」而非定时轮询。
- `SchemaRegistry` 引入后，`store.rs` 的 SQL 由静态列清单改为动态拼接 → **必须参数化 + 白名单校验**，防止注入。这一条是实施红线。
- 迁移期允许旧常量与注册表并存，但必须有断言校验二者一致，不一致即启动失败（避免两套真源长期共存）。
  - **R3 纠偏**：原文「完全一致即启动失败」与验收项「新增域只改 DB」自相矛盾 —— 若完全相等，往 `content_types` 插一行反而会让服务启动失败。实际实现改为**单向子集断言**：`LEGACY_KINDS ⊆ DB 域`（DB 少一个旧域 = 破坏性变更，拒绝启用 registry；DB 多一个域 = 合法扩展）。同理 `LEGACY_SELECT_COLS ⊆ 派生列`（宁可整体回退也不静默丢字段）。断言失败或读库异常时**不 panic**：打印 ERROR、保持 `None`，运行时自动降级到 LEGACY 路径，并由新增的 `/zb/api/v2/registry` 端点暴露 `degraded=true`，避免异常库直接拒绝服务。
- `SELECT_COLS` 动态化后，输出语义键（`cover` / `startAt` / `price` 分转元 / `validCoord` 派生）仍由 `row_entity` 代码定义 —— 这是渲染逻辑而不是业务事实，保留在代码里；DB 只决定「读哪些物理列」。

## 验收（R3，2026-11-13 实测）

| 验收项 | 结果 | 证据 |
| --- | --- | --- |
| 新增测试业务域只改 DB 元数据 | ✅ **23/23 PASS** | `ssot_http_test.py`：同一 R3 二进制五次启动。B 阶段插 `content_types` 1 行 + `field_def` 1 行（**不改 / 不重编译 Rust**）→ `/kinds` 12→13、`/health.kinds` 与 `/schema` 11→12、`/schema/r3probe` 200（含 `probeNote` 字段）、`/r3probe` 200（原为 400）、`/manage/overview.byKind` 自动补零、`/registry` version bump；后台菜单数据源 `/schema` 因此自动出现新域。既有 7 个端点摘要 **0 差异** |
| `SELECT_COLS` 由 DB 派生 | ✅ | D 阶段只往 `field_def` 插一行指向 `articles.visibility` → `selectCols` 27→28，且 `/course?limit=20` 真的读出 `visibility`；注入式非法列名 / 不存在列被 registry 拒绝（Rust 单测） |
| asset 可见性由元数据决定 | ✅ | E 阶段 `UPDATE content_types SET enabled=1 WHERE kind='asset'` → `/schema` 11→13 可见域（含 asset），代码里已无 `.filter(k != "asset")` |
| 12 端点摘要 0 差异 | ✅ | `run_r2.py` / `run_r3.py`：12 端点 vs R0 tag **0 差异**，Schema / 注释 / 迁移摘要 **0 差异**（未新增迁移） |
| `perm.rs` 与前端权限集合相等 | ✅ **6/6 PASS** | `check_permissions.py`：102 == 102 键值、来源 sha256 一致、`permissions.ts` 不再内嵌 P；`gen_permissions.py --check` 通过 |
| 回滚开关 | ✅ | `SCHEMA_REGISTRY=off` → `/registry mode=legacy`、`/kinds` 回 12 域、新域路由回 400 |
| 回归 | ✅ | `cargo test` 31/31、tsc 0 errors、vitest 130/130、分类 15/15、查询 37/37、R2 事务 HTTP 12/12 + 回滚开关 11/11、R1 护栏 59 项总判定 PASS |

## 回滚

- `SCHEMA_REGISTRY=off`（大小写不敏感）→ `bootstrap()` 不载入快照，`all_kinds` / `visible_kinds` / `select_cols` 全部回落到 `registry.rs` 里的 `LEGACY_KINDS` / `LEGACY_SELECT_COLS`（R2 原值）。已端到端实测，见上表。R4 稳定后可删。
- 二进制回退：`rust/server/target/debug/cms-server.exe.bak-r3`（R2 版 sha `98A26D3D…`）；前端静态产物回退：`rust/admin/dist.bak-r3/`；数据回退：`rust/server/backups/cms.db.before_r3_20261113_112607.db`（一致快照，插入 asset 行之前）。
- **原文纠偏**：「数据库新增的 asset 行可 `DELETE` 回退」不严谨 —— 启动期 `ensure_internal_types()` 会 `INSERT OR IGNORE` 幂等补回。要彻底回退该行，需同时移除该调用（或改回 `enabled=0`）；单独 `DELETE` 只在本次进程内有效。真实回退路径以「换回 R2 二进制 + 还原备份库」为准。
- 读库异常 / 一致性断言失败时 registry 不 panic，降级 LEGACY 并在 `/zb/api/v2/registry` 暴露 `degraded=true`，服务仍可用。

## R3 实施记录（2026-11-13）

**新增**：`rust/server/src/zzty/registry.rs`（SchemaRegistry + 6 个单测）、`rust/admin/src/config/permissions.generated.ts`、`docs/engineering/baseline/` 下 `gen_permissions.py` / `check_permissions.py` / `ssot_http_test.py` / `run_r3.py`。

**修改**：`store.rs`（删 `KINDS` / `SELECT_COLS` 硬编码）、`schema.rs`（`full_schema` 去 filter）、`zzty/mod.rs`（`/kinds` `/health` `/registry`）、`zzty/admin.rs`（overview 补零）、`resources.rs`（PRAGMA 统一走 registry）、`content_types.rs`（内部域补齐 + 写后 bump）、`db.rs`（bootstrap 载入顺序）、`perm.rs`（P 补齐 102）、`permissions.ts`（re-export）、`zzclient.py`（合并两个真源端点）、`reconcile_readonly.py`（K003 升级为 DB 真源 + 新增 K006）。

**发布**：新二进制 sha `59B6EA44…` 已替换 `target/debug/cms-server.exe`，`ZZTY-CmsServer` Running；`/registry` 实测 `mode=database / degraded=false / 12 域 / 11 可见域 / 27 列`；`content_types` 11→12 行（仅新增 asset 一行），`articles` 56 行不变。详见 `R3_DEPLOY_LOG.txt` 与 `10_R3_REPORT.md`。

**遗留风险（如实登记，不在 R3 假称解决）**：① 角色→权限矩阵仍双写；② `content_types.field_schema` 历史 JSON 与 `field_def` 并存（运行时已不用前者，但数据仍在）；③ `api_keys.scopes` 目录未纳入契约；④ Turso 远端后端的 `PRAGMA` / `MAX(updated_at)` 行为未实测，本地 SQLite 路径已验证；⑤ 四端 UI 回归、三角色权限矩阵、Linux 主机实跑仍归 P6；⑥ 启动期 `INSERT OR IGNORE` 会补回被删的 asset 行（见「回滚」纠偏）。
