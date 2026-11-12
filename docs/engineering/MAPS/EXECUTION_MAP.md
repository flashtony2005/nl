# Execution Map — 请求、命令、任务与调用链

> 五张系统地图之一（§2.2）。函数级证据见 `01_P1_SOURCE_ANALYSIS.md` §3。

## 链路总览

```mermaid
flowchart TB
  subgraph E1["① 登录鉴权"]
    L1["POST /api/auth/login"] --> L2["auth::login<br/>login_locks 检查"] --> L3["argon2 校验 password_hash"] --> L4["签 JWT(sub,role,tenant,tv)"]
    L4 --> L5["每次请求 Auth 提取器<br/>回查 users.status / token_version"] --> L6["perm::Role::perms()"]
  end
  subgraph E2["② 内容发布（主链）"]
    P1["后台表单 / AI Agent"] --> P2["POST /zb/api/v2/{kind}/{id}"] --> P3["zzty::admin_ok 双门禁"] --> P4["schema::WritePlan 校验"]
    P4 --> P5["store::upsert"] --> P6["① articles UPSERT"] --> P7["② 删+插 article_category"] --> P8["③ 删+插 attachment"] --> P9["返回 ok"]
  end
  subgraph E3["③ AI 发布"]
    A1["zzmcp.py (stdio JSON-RPC)"] --> A2["classify.py 规则分类"] --> A3["zzquery.py 查重/检索"] --> A4["zzclient.upsert_article"] --> P2
  end
  subgraph E4["④ 官网 / H5 首屏"]
    W1["GET /site/ 或 /H5/"] --> W2["core.js 探测 /health 能力"] --> W3["并行取 site_template + 各域列表"] --> W4["layouts.js / home.js 渲染 DOM"]
  end
  subgraph E5["⑤ 审计与通知"]
    M1["audit::middleware"] --> M2[("audit_log")]
    N1["ai.rs 审批链（遗留）"] --> N2["notify.rs 企微 webhook"]
  end
```

## 关键执行路径逐步说明

| # | 步骤 | 位置 | 失败行为 |
| --- | --- | --- | --- |
| 1 | `.env` 加载（只注入缺失变量） | `main.rs:314-337` | 文件不存在则静默跳过 |
| 2 | DB 连接 + 35 条迁移比对 | `db.rs:16-28, 35-41` | 迁移失败 `lenient=false` 直接 panic |
| 3 | `assert_jwt_secret()` | `auth.rs:92-110` | `CMS_ENV=production` 且密钥弱 → **拒绝启动** |
| 4 | 端口先全部绑定再 serve | `main.rs:364-390` | 任一端口占用 → panic，避免半启动 |
| 5 | 请求 → 中间件栈 | `main.rs:234-240` | 安全头/缓存头始终附加 |
| 6 | v2 写门禁 | `zzty/mod.rs:46-60` | 无 token 或非 owner/editor → 拒绝 |
| 7 | `WritePlan` 字段校验 | `zzty/schema.rs` | 缺必填 → 返回错误，不写库 |
| 8 | `store::upsert` 5 条 SQL | `store.rs:721-868` | **中途失败不回滚**（D1） |
| 9 | 审计落库 | `audit.rs:78-90` | 写失败不阻断主流程（吞错） |
| 10 | 前端渲染 | `webdist`/`h5dist` | 接口失败 `catch` 返回空数组，页面降级 |

## 异步任务、事件与补偿

| 机制 | 位置 | 状态 | 风险 |
| --- | --- | --- | --- |
| `tokio::spawn` 写 `ai_audit_log` | `resources.rs:716-721` | **目标表不存在**，且 `let _ =` 吞掉错误 | 审计静默丢失；属死链 C1 |
| `notify.rs` 企微 webhook | `notify.rs:25` | 依赖 `PUBLIC_BASE_URL` / webhook 配置 | 失败无重试、无补偿 |
| 登录锁定 | `auth.rs:128-155` | 落库、UPSERT 原子 | ✅ 可恢复 |
| 统计埋点 `events` | 前端调用 | 当前仅 `article_view` 160 行 | 无幂等键，重复上报会重复计数（待验证） |
| 定时任务 | `deployment/linux/backup.sh` + cron（模板） | 未在生产实跑 | 恢复演练未做 |

## 可观察性现状

- ✅ `X-Request-Id`（`audit.rs:29`）、`audit_log` 1747 行、`/healthz` 与 `/zb/api/v2/health` 双探针。
- ✅ 响应耗时 `duration_ms`、状态码、操作者、所用 Key 均有记录。
- ⚠️ **待验证**：`/zb/api/v2/**` 写操作是否落入 `audit_log`（中间件判定路径描述只提 `/api/`）。P4 前需用一次真实写请求 + 查库确认。
- ⚠️ 无结构化日志级别、无 trace 跨进程串联（小程序 → 后端 → DB 无统一 trace id）。
