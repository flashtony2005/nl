# Dependency Map — 外部服务、库、配置与部署依赖

> 五张系统地图之一（§2.2）。版本来自 `Cargo.lock` / `package.json` / 本机实测。

## 1. 运行时外部依赖

| 依赖 | 是否必需 | 配置项 | 当前状态 | 证据 |
| --- | --- | --- | --- | --- |
| 本地 SQLite 文件 | ✅ 必需 | `DATABASE_URL`（缺省 `sqlite:./cms.db?mode=rwc`） | 在用，`backend=local-sqlite` | `db.rs:21`；`/zb/api/v2/health` |
| Turso / libSQL 远端 | 可选 | `TURSO_URL` + `TURSO_AUTH_TOKEN` | 未启用（`.env` 已注释） | `cmsdb.rs:140-151`；`server/.env` |
| 微信小程序登录 | 可选 | `WX_APPID` / `WX_SECRET` | 未配置 → `/api/auth/wechat` 返回 503 | `auth.rs:398-399, 507-512` |
| 企微群机器人 Webhook | 可选 | `notify.rs` 内配置 + `PUBLIC_BASE_URL` | 审批链为死代码，实际未触发 | `notify.rs:25` |
| 系统代理 | ❌ 需排除 | — | 本机 v2rayN 会劫持 127.0.0.1；基线脚本显式禁用 | `capture_baseline.py` |
| 对象存储 / CDN | 可选 | `PUBLIC_BASE_URL` | 未配置，上传物走相对 `/uploads/*` | `upload.rs:40-43` |

## 2. 后端依赖（Cargo.toml）

| crate | 版本线 | 用途 | 迁移注意 |
| --- | --- | --- | --- |
| `axum 0.8` + `tower-http 0.6` | HTTP / CORS / fs / 压缩 | 路由与静态服务 | 路由宏语法跨版本敏感 |
| `sea-orm 2.0`（`sqlx-sqlite`, `runtime-tokio-native-tls`） | ORM / SQLite | **`native-tls` 依赖系统 OpenSSL**，Linux 需 `libssl-dev` | 可改 rustls 去掉系统库依赖 |
| `reqwest 0.12`（`rustls-tls`，无默认 feature） | 外呼（Turso / 微信） | ✅ 已避开 OpenSSL | — |
| `jsonwebtoken 9` / `argon2 0.5` | JWT / 口令哈希 | 认证 | 密钥配置见下 |
| `image 0.25`（jpeg/png/gif） | 缩略图 | 上传处理 | 纯 Rust，无系统库 |
| `chrono` / `uuid` / `serde_json` | 基础 | — | — |

## 3. 前端与工具链依赖

| 端 | 技术 | 构建命令 | 产物 |
| --- | --- | --- | --- |
| 后台 SPA | React 19 + Vite + HeroUI v3 + TanStack Router | `npm run build`（`tsc -b && vite build`） | `rust/admin/dist/` |
| 官网 / H5 | **原生 ES5 风格 JS + CSS，无框架、无构建** | 无 | `rust/server/webdist/`、`h5dist/`（直接落盘） |
| 小程序 | 微信原生（WXML/WXSS/JS） | 微信开发者工具 | `zzty-mini/` |
| AI 工具链 | Python 3 标准库（零第三方依赖） | 无 | `rust/zzmcp/*.py` |
| 数据字典 | Python 3 标准库 | `python apply_comments.py` | `schema_comment` 表 + SQL + HTML |
| 测试 | vitest / TypeScript / 自写 `_verify_*.py` | 见 `00_P0_BASELINE.md` §5 | — |

## 4. 配置与环境变量清单

| 变量 | 用途 | 本机 | 生产（`deployment/linux/zzty.env.example`） |
| --- | --- | --- | --- |
| `PORT` / `EXTRA_PORTS` | 监听端口 | 8088 + 5188 | 仅 8088（nginx 反代） |
| `CMS_ENV` | 生产开关 | 未设（开发态） | `production`（触发 JWT 强校验 + CORS 收紧） |
| `JWT_SECRET` | JWT 签名 | **未设** → 重启会话全失效 | 强制 ≥32 字节随机值 |
| `CMS_ADMIN_PASSWORD` | 空库种子口令 | 默认 `demo1234` | 强制设置；已存在库需手动改密 |
| `ZZTY_ADMIN_TOKEN` | v2 写接口令牌 | **未设** → 仅 JWT 可用 | 与 MCP 客户端同值 |
| `STATIC_DIR` / `WEB_DIR` / `H5_DIR` / `CONTENT_DIR` / `UPLOAD_DIR` | 静态目录 | 相对 `cwd=server/` | 全部绝对路径 |
| `CORS_ORIGINS` | 跨域白名单 | 未设（开发态很宽松） | 站点域名 |
| `PUBLIC_BASE_URL` | 上传物 URL 前缀 | 未设 | 站点根域名 |
| `TURSO_*` / `WX_*` | 可选外部服务 | 未启用 | 按需 |

🔴 **配置漂移**：`zzty-mini/config/config.js:6` `DEV_HOST=http://127.0.0.1:8099/`，而后端实际监听 8088/5188；`.env` 注释也仍以 8099 为「联调统一端口」。同属历史遗留，需在 P4 用单一配置常量收敛。

## 5. 部署依赖

| 层 | 现状 | 证据 |
| --- | --- | --- |
| 本机 | Windows 计划任务 `ZZTY-CmsServer`（cwd=`rust/server`，读 `.env`） | 项目长期记忆 |
| Linux 模板 | systemd `zzty-cms.service` + nginx TLS 反代 + `deploy.sh` + `backup.sh` + SSH stdio MCP | `deployment/linux/`（本轮已加入注释同步步骤） |
| 静态资源 | 官网/H5 由 Rust `ServeDir` 直出，后台 SPA 由 `spa_fallback` | `main.rs:218-232` |
| 构建前置 | `vite build` 后**必须重启 cms-server**（`index.html` 内存缓存） | 项目长期记忆 |
| 编译 | `cargo 1.101.0` 存在；完整编译需用户本机环境 | 本轮实测 `cargo --version` |

## 6. 依赖方向规则（目标）

```
业务模块 → 端口/接口（trait） → 适配器（SQLite / HTTP / 文件）
配置 → 启动时一次性校验并注入，禁止运行期隐式读取散落环境变量
```

当前 `settings.rs` + 各模块内 `std::env::var` 分散读取，尚无统一配置对象与启动校验；列为 P3 目标架构的一项。
