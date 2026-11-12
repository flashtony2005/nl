# Architecture Map — zzty 系统分层与边界

> 五张系统地图之一（§2.2）。证据见 `01_P1_SOURCE_ANALYSIS.md`；本图是索引视图，细节以源码为准。

```mermaid
flowchart TB
  subgraph Client["客户端层"]
    MP["微信小程序<br/>zzty-mini/"]
    WEB["桌面官网 /site/<br/>server/webdist/"]
    H5["移动 H5 /H5/<br/>server/h5dist/"]
    ADM["后台 SPA /zzty/*<br/>admin/dist/"]
    AI["AI Agent<br/>zzmcp MCP / zzcli"]
  end

  subgraph Edge["接入层（单进程 axum，8088 + 5188）"]
    MW["中间件栈<br/>security / audit / static_cache / compression / CORS"]
    RT["路由表 main.rs:183-240"]
  end

  subgraph API["接口层"]
    V2["/zb/api/v2/**<br/>zzty/mod.rs"]
    GATE["/api/{table}<br/>resources.rs 白名单网关"]
    AUTH["/api/auth · /api/me<br/>auth.rs"]
    KEY["/api/api-keys<br/>api_keys.rs"]
    UPL["/api/upload · /file/api/download<br/>upload.rs / files.rs"]
  end

  subgraph Domain["领域层"]
    PLAN["schema::WritePlan 校验"]
    STORE["zzty/store.rs 统一内容模型"]
    META["field_def / content_types / dictionary"]
    PERM["perm.rs 角色矩阵"]
    AIX["ai.rs capability（遗留链）"]
  end

  subgraph Infra["基础设施层"]
    CMSDB["cmsdb.rs 双后端"]
    DB["SQLite cms.db<br/>18 表 / 25 索引"]
    MIG["db.rs 35 条迁移"]
    FILES["uploads/ · content/ · thumbs/"]
  end

  MP --> RT
  WEB --> RT
  H5 --> RT
  ADM --> RT
  AI --> RT
  RT --> MW
  MW --> V2 & GATE & AUTH & KEY & UPL
  V2 --> PLAN --> STORE
  GATE -.->|"直通 articles"| CMSDB
  AUTH --> PERM
  KEY --> PERM
  AIX -.->|"直通 articles（待清理）"| CMSDB
  STORE --> META
  STORE --> CMSDB
  UPL --> FILES
  CMSDB --> DB
  MIG --> DB
```

## 边界与依赖方向

| 边界 | 入口 | 出口 | 当前问题 |
| --- | --- | --- | --- |
| 客户端 → 接入层 | HTTP 同源 | JSON / 静态文件 | 三端静态产物无构建链（C8） |
| 接入 → 接口 | `main.rs` Router | `ok()` 统一信封 `error.rs` | v2 是否被 audit 覆盖待验证 |
| 接口 → 领域 | 参数 + `Auth`/admin_ok | `Value` / `ApiResult` | **4 个写入口并存**（D4） |
| 领域 → 基础设施 | `CmsDb::execute` | SQLite 行 | 无事务边界（D1） |

**依赖规则**：单向自上而下。`db.rs` / `cmsdb.rs` 不引用路由层；`perm.rs` 不依赖 `auth.rs` 的 HTTP 类型。`ai.rs` → `notify.rs` 是唯一横切到外部服务的链路（企微 webhook）。

## 模块职责速查（输入 / 输出 / 不负责）

| 模块 | 输入 | 输出 | 明确不负责 |
| --- | --- | --- | --- |
| `zzty/store.rs` | kind + id + payload + WritePlan | articles 及三张关联表的读写 | 鉴权、HTTP |
| `zzty/schema.rs` | kind + field_def | 字段契约 / WritePlan | 落库 |
| `resources.rs` | `/api/{table}` 请求 | 白名单表 CRUD | v2 业务语义 |
| `auth.rs` | 凭据 / JWT | 身份 Claims | 权限码定义 |
| `perm.rs` | Role | 权限码集合 | 用户存储 |
| `audit.rs` | Request + Response | `audit_log` 行 + `X-Request-Id` | 业务补偿 |
| `upload.rs` | multipart | 文件 + URL | 内容关联 |
| `settings.rs` | 环境变量 + 数据文件 | 配置对象 | DB 结构 |

## 独立可测试性

| 模块 | 现状 | 证据 |
| --- | --- | --- |
| `classify.py` / `zzquery.py` | ✅ 纯函数 + 只读 API，15/15、37/37 单测 | `rust/zzmcp/_verify_*.py` |
| `perm.rs` / `resources.rs` | ✅ 文件内 `#[cfg(test)]` | `perm.rs:240+` |
| `admin` 前端 | ✅ vitest 20 files / 130 tests | 本轮实跑 |
| `zzty/store.rs` | ⚠️ 依赖 `CmsDb`，无独立集成测试 | 待 P4 补 |
| 全链路回归 | ⚠️ 依赖手工验证脚本；已建 `baseline/capture_baseline.py` 只读快照 | 本轮新增 |
