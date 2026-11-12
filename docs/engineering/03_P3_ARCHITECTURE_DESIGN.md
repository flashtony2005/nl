# P3 目标架构设计与迁移策略（zzty）

> 依据《项目重构工程标准 V1.0》§2.3 / §2.4 / §2.5 / §2.9 / §2.12 / §4（P3）。
> **本文件是设计方案，不是已完成的实现。** 按 §2.12，P4 之前不得开展大规模结构性修改。

## 0. 设计前提

- 目标不是换技术栈、不是推倒重写，也不是减少行数；目标是**降低复杂度、提高行为确定性、降低演进成本**（§9）。
- 保留现有可工作的运行形态：单 Rust 进程、同源三端、`/zb/api/v2` 契约、`articles` 宽表模型。这些是既有业务资产，不在本次授权范围内改变。
- **一票否决约束**：不丢数据、不绕过权限、不擅自改业务语义、关键状态可恢复、生产迁移有回退。
- 前置阻断：R0 版本控制基线（`ADR-0001`）。未解除前 P4 不启动。

## 1. 目标架构（保持单进程，收敛写入口）

```mermaid
flowchart TB
  subgraph Clients["客户端（不变）"]
    MP["小程序"]; WEB["官网 /site"]; H5["H5 /H5"]; ADM["后台 SPA"]; AI["AI Agent / MCP"]
  end
  subgraph Http["接入层"]
    RT["Router + 中间件栈（不变）"]
  end
  subgraph Contracts["契约层（新增，单一定义）"]
    REG["Schema Registry<br/>field_def + content_types 为唯一真源"]
    PLAN["WritePlan 校验（唯一入口）"]
  end
  subgraph Services["应用服务层（收敛）"]
    CS["ContentService<br/>唯一内容写入口"]
    QS["QueryService（只读）"]
    AS["AuthService（认证/授权，不变）"]
    CFG["ConfigService（配置 + 版本）"]
  end
  subgraph Infra["基础设施层"]
    TX["UnitOfWork / 事务边界"]
    REPO["Repository（SQL 集中）"]
    DB[("SQLite cms.db")]
    AUDIT["Audit + 事件"]
  end
  MP & WEB & H5 & ADM & AI --> RT --> PLAN --> CS
  RT --> QS & AS & CFG
  REG --> PLAN
  CS --> TX --> REPO --> DB
  CS --> AUDIT
  CFG --> DB
```

**与现状的关键差异**：`/api/{table}` 网关与 `ai.rs` 直写 SQL 不再各自写 `articles`，统一转发到 `ContentService`；`store.rs` 的 5 条 SQL 包进一个事务；字段/类型清单从 `field_def` + `content_types` 派生，代码常量只作缓存。

## 2. 模块边界目标（输入 / 输出 / 不负责 / 独立测试）

| 模块 | 输入 | 输出 | 明确不负责 | 独立测试方式 |
| --- | --- | --- | --- | --- |
| `SchemaRegistry` | `field_def` / `content_types` 行 | 字段契约、KINDS、WritePlan | 落库、HTTP | 固定 DB 快照的纯函数单测 |
| `WritePlan` | kind + payload | 校验结果 / 规范化字段 | 写库 | 表驱动单测（含缺字段、越界、非法 status） |
| `ContentService` | 规范化 payload + 操作者 | 事务结果 + 审计事件 | HTTP 解析 | 事务集成测试（含中途失败回滚） |
| `Repository` | 参数化 SQL | 行 / 影响行数 | 业务规则 | 内存/临时 SQLite 集成测试 |
| `ConfigService` | key + 新值 + 操作者 | 版本号 + 生效配置 | 直接覆盖旧值 | 版本读写/回滚测试 |
| `Audit` | 操作上下文 | `audit_log` 行 | 业务补偿 | 断言必填字段与脱敏 |

**禁止**：循环依赖、隐式全局状态、跨模块直接改对方内部数据、为复用新增无收益抽象层（§2.4）。`UnitOfWork` 不是新抽象层，它是把已存在的 5 条 SQL 收进一个真实事务，直接消除 D1。

## 3. SSOT 目标状态（对应 C3/C4/C5）

| 事实 | 目标唯一真源 | 其他表示如何派生 | 一致性要求 |
| --- | --- | --- | --- |
| 业务域与字段 | `content_types` + `field_def`（DB） | 启动时载入 `SchemaRegistry` 并缓存；`KINDS` / `SELECT_COLS` / `TABLES` 列清单由注册表生成 | 强一致（同事务读）；缓存有版本号与失效策略 |
| `asset` 特例 | `content_types.enabled=0` 或显式 `is_internal=1` 标记 | `full_schema` 按标记过滤，客户端不再自行合并 | 消灭 4 处硬编码 |
| 权限码 | `perm.rs`（Rust 单一真源） | 构建期生成 `permissions.ts`（生成文件带 hash 校验） | 契约测试比对两端口径 |
| 官网模板 | `site_settings` + `config_version` 历史表 | 官网读「当前生效版本」 | 可回滚、可比较 |
| 已发生操作 | `audit_log` | 统计看板只读派生 | 不可变、只追加 |
| 列中文注释 | `schema_dict/comments_data.py` | 生成 `schema_comment` / SQL / HTML | ✅ 已实现 |

## 4. 数据一致性与事务边界目标

- `ContentService` 的每次写入 = **一个 SQLite 事务**覆盖 `articles` + `article_category` + `article_relation` + `attachment`；失败整体回滚，返回明确错误。
- 明确「成功」语义：事务提交 + 审计事件入队成功，才返回 `ok:true`（§2.8）。
- 幂等：`upsert` 以 `(kind, id)` 为幂等键；重复请求不产生第二条内容/附件。
- 删除：改为软删（新增 `deleted_at`）或先做备份快照，**二选一须经 ADR 批准**；不做静默物理删除。
- 对账：新增只读对账脚本（孤儿 `article_category` / `attachment`、`ext_json` 残留分类键、`status` 非法值），P5 迁移前后各跑一次并保存输出。

## 5. 版本与状态管理目标（§2.7）

| 工件 | 现状 | 目标 |
| --- | --- | --- |
| DB Schema | `_migrations` 35 条 ✅ | 保持；新增迁移必须幂等 + 可回退脚本 |
| 字段契约 | `field_def` 可改但无历史 | 增 `field_def_version` 或每次变更写 `audit_log` diff |
| 官网模板 | 覆盖式、无历史 | `config_version` 表：版本、diff、发布人、生效状态、回滚端点 |
| API 契约 | 无机器可读描述 | 由 `baseline/api_snapshot.json` + 契约测试固定（本轮已建） |
| 发布 | 手工重启 | `RELEASE_STANDARD.md` 定义构建→备份→灰度→读回→回滚 |

## 6. 兼容性矩阵（§2.9，P6 逐项验证）

| 维度 | 保证 | 验证方式 |
| --- | --- | --- |
| API 契约 | 所有现有路径、方法、响应信封 `{ok,data}` 不变 | `capture_baseline.py` 12 端点摘要对比 0 差异 |
| DB Schema | 不删列、不改类型；新增列/表只增 | 迁移前后 `schema_snapshot.json` DDL diff |
| 历史数据 | 56 条内容、53 分类关联、51 附件、1747 审计行不丢 | 行数与内容 hash 前后对比 |
| 文件/序列化 | `ext_json` / `gallery` / 上传物 URL 格式不变 | 抽样读回 + 官网/H5 渲染回归 |
| 配置项 | 现有环境变量名不变；新增项必须有默认值 | 启动矩阵（开发态 / `CMS_ENV=production`） |
| 外部接口 | 小程序 `baseURL` 形态不变（仅修 DEV_HOST 漂移需单独批准） | 小程序开发者工具联调 |
| 业务行为 | **发布状态、权限判定、首页区块顺序不变** | 行为对比 + 人工验收 |
| 事件/消息格式 | `events.payload`、`audit_log` 字段不变 | 契约测试 |

**破坏性变更**：本次设计不引入。若后续需要（如 `status` 默认值统一为 `draft`），按 §7 单独提需求 + ADR + 影响分析 + 兼容窗口，不夹带进纯重构（见 `ADR/ADR-0004`，状态 Proposed / 未实施）。

## 7. 迁移策略（增量，非推倒）

采用绞杀者模式，共 6 个可独立回滚的增量（详见 `06_REFACTOR_ROADMAP.md`）：

```
R0 版本控制基线（阻断项解除）
  ↓
R1 基线护栏：契约测试 + 只读对账 + 备份恢复演练
  ↓
R2 事务边界：ContentService 包事务（不改任何 API）
  ↓
R3 单一真源：SchemaRegistry 生成 KINDS/列清单（不改 DB）
  ↓
R4 写入口收敛：网关 / ai.rs 转发到 ContentService
  ↓
R5 配置版本化：config_version + 回滚端点
  ↓
R6 清理：删除 C1 死链、media_items 空表、zuobu 遗留概念（逐项 ADR）
```

每一步：小步修改 → 跑测试与行为对比 → 审查 → 合并 → 下一步（§2.12）。任一步 `capture_baseline.py --compare` 出现非预期差异即暂停。

## 8. 明确不做

- 不换数据库、不引入 ORM 之外的持久化层、不拆微服务。
- 不重写官网/H5 为框架（先补构建链与契约测试，是否重写另立需求）。
- 不清理 Java 旧工程（超出本次范围，且需单独评估）。
- 不改动 `articles.status` 默认值、不改权限矩阵、不改首页区块顺序 —— 这三项属业务语义，需单独批准。
- 不在 R0 完成前修改任何业务源码。

## 9. P3 验收

| 交付物 | 位置 | 状态 |
| --- | --- | --- |
| 目标架构与模块边界 | 本文件 | ✅ |
| ADR（4 条，含 1 条 Proposed 未实施） | `ADR/` | ✅ |
| 兼容性矩阵与迁移策略 | 本文件 §6-§7 | ✅ |
| 增量路线图与回滚方案 | `06_REFACTOR_ROADMAP.md` | ✅ |
| 未验证项 | D6（v2 审计覆盖）、`ai::invoke` 可达性 | ⏳ P4 前闭环 |
