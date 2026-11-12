# 六维质量评分（P0–P3 现状，附证据）

> 依据《项目重构工程标准 V1.0》§3。评分对象是**当前工程状态**，不是功能可用性：功能层面本轮实测 12/12 只读端点 200、130 个前端测试全绿，系统是能跑的；扣分集中在工程化欠账。所有扣分均给出文件位置或命令输出。

## 评分表

| 维度 | 权重 | 得分 | 加权 | 主要证据 |
| --- | ---: | ---: | ---: | --- |
| 架构质量 | 20% | **65** | 13.00 | 分层清晰、依赖单向（`main.rs:21-41`）；但 `articles` 有 4 个写入口、`resources.rs:675-730` 死链、`webdist`/`h5dist` 无构建层 |
| 数据质量 | 20% | **60** | 12.00 | 18 表 / 204 列 / 25 索引 / 35 迁移 / 222 条中文注释 ✅；但 0 外键、写无事务、`site_settings` 无版本、4 套字段清单 |
| 代码质量 | 15% | **70** | 10.50 | 模块头注释详尽、统一 `ok()` 信封、错误类型集中；但 `db.rs` 2167 行巨型文件、`settings.rs` 概念仍是「左步景区」、`ai.rs` 死角 |
| 执行质量 | 15% | **60** | 9.00 | 双探针、`assert_jwt_secret` 启动强校验、端口先全绑定、`audit_log` 1747 行 ✅；但事务缺失、`tokio::spawn` 静默吞错、v2 审计覆盖待验证 |
| 测试质量 | 15% | **65** | 9.75 | vitest 20/130、分类 15/15、查询 37/37、MCP 37/37、`capture_baseline.py` 12 端点快照 ✅；但 `cargo test` 未跑、无事务/迁移/权限/异常恢复测试、无 CI |
| 可演进性 | 15% | **45** | 6.75 | `schema_dict` 可重建注释、Linux 部署模板、MCP/CLI 工具链 ✅；但 **`rust/` git 跟踪数 = 0**、无配置版本与回滚、DEV_HOST 端口漂移、新增业务域要改 4 处 |
| **合计** | 100% | — | **61.0** | 低于 70：**不得进入生产发布阶段**（§3） |

## 一票否决项检查（§3）

| 否决项 | 判定 | 证据 |
| --- | --- | --- |
| 数据丢失 | ⚠️ 风险未消除 | `store::upsert` 无事务，中途失败会清空分类/附件（`store.rs:721-868`）；删除为物理 DELETE 无软删 |
| 权限绕过 | ✅ 未发现 | `auth::Auth` 逐请求回查 users；`zzty::admin_ok` 双门禁；`perm.rs` 角色矩阵；未做渗透测试（标注待验证） |
| 关键业务语义被擅自改变 | ✅ 未发生 | 本轮未改任何业务代码；`status` 默认值冲突已单列 `ADR-0004` 待批准 |
| 关键状态不可恢复 | 🔴 **命中** | 模板覆盖式无版本、内容物理删除、写无回滚、`rust/` 无版本控制 |
| 生产迁移没有回退方案 | 🔴 **命中** | `deployment/linux/` 仅为模板，未在真实 Linux 实跑；备份恢复演练未做 |

> 按 §3，一票否决项**不能由其他维度高分抵消**。当前判定：**不具备生产发布条件**，与 61.0 分的结论一致。

## 逐维扣分明细

### 架构质量 65
- ✅ `main → 中间件 → 接口 → 领域 → 基础设施` 方向单向，`db.rs` / `cmsdb.rs` 不反向引用路由。
- ✅ 三端同源、单进程双端口，部署面小。
- ❌ 同一张 `articles` 四个写入口（`zzty/store.rs`、`resources.rs`、`ai.rs`、后台两条路径），校验强度不同。
- ❌ `resources.rs:675-730` 引用不存在的 `approvals` / `ai_audit_log` 表（实库与 TABLES 白名单均无）。
- ❌ 官网/H5 是手写 JS 直接放在 `server/`，无源码目录与构建链，与 `admin/dist` 产物混放。

### 数据质量 60
- ✅ 本轮新增 `schema_comment` 222 条中文注释，覆盖率 18/18 表、204/204 列，`apply_comments.py --verify` PASS。
- ✅ 5 个唯一索引保护主分类、字典、字段定义等；35 条迁移可追溯。
- ❌ `PRAGMA foreign_key_list` 全库 0 条 FK；关系靠应用层维护。
- ❌ `status` 无 CHECK；`ext_json` 是半结构化黑盒（虽有 `field_def` 描述但无运行时约束）。
- ❌ `site_settings.web_home_template` 覆盖式更新，无历史版本、无 diff、无回滚。

### 代码质量 70
- ✅ 24 个 Rust 模块几乎都有 `//!` 设计说明，`resources.rs:192-197` 甚至记录了历史踩坑。
- ✅ `error.rs` 统一 `{ok,data}` 信封，前后端对齐。
- ❌ `db.rs` 2167 行同时承担迁移、种子、连接；`store.rs` 877 行混合查询与写入。
- ❌ `settings.rs` 与 `zuobu.*` 命名与当前「真珠体育 / zzty」业务概念不符（C6）。

### 执行质量 60
- ✅ `auth.rs:92-110` 生产弱密钥直接 panic；`main.rs:364-374` 先绑定全部端口再 serve，避免半启动。
- ✅ `audit_log` 有 request_id / key_id / duration_ms。
- ❌ 写链路 5 条 SQL 无事务（D1）；`resources.rs:716-721` `tokio::spawn` + `let _ =` 静默吞错。
- ⚠️ D6 待验证：`/zb/api/v2/**` 写操作是否进 `audit_log`。

### 测试质量 65
- ✅ 本轮实跑：tsc 0 errors、vitest 20 files/130 tests、分类 15/15、查询 37/37；`capture_baseline.py` 自对比 12 端点 0 差异。
- ❌ `cargo test` 未执行（本机编译需用户侧环境）；无集成测试覆盖事务回滚、迁移、权限矩阵、异常恢复。
- ❌ 无 CI，测试靠人工触发；380 个 `*verify*` / `*.test.*` 文件散落，无统一入口。

### 可演进性 45
- ✅ `schema_dict` 注释可由单一数据源全量重建；`deployment/linux` 提供 systemd/nginx/备份模板；MCP/CLI 让 AI 可发布。
- 🔴 `git ls-files rust | wc -l = 0`：核心资产无历史、无 diff、无回滚（R0 阻断）。
- ❌ 新增业务域需同步 `KINDS` / `content_types` / `full_schema` / `schema_merged()` 四处（C4）。
- ❌ 小程序 `DEV_HOST=8099` 与后端 8088/5188 漂移（C7）；前端权限码双写（C5）。

## 评分复现

```bash
git ls-files rust | wc -l
python docs/engineering/baseline/capture_baseline.py
python rust/zzmcp/_verify_classify.py
python rust/zzmcp/_verify_query.py
cd rust/admin && node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
cd rust/admin && node node_modules/vitest/vitest.mjs run
python rust/server/schema_dict/apply_comments.py --verify
```

评分结论：**61.0 / 100，低于阶段验收门槛（80）与生产发布门槛（70）**。目标不是把分数刷高，而是按 `06_REFACTOR_ROADMAP.md` 的 R0–R6 逐项消除一票否决与扣分证据后重新评分；每次重评必须同样附证据。
