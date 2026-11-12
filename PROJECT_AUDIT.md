# 全项目审计报告

**核验日期**：2026-11-10 16:03–16:25（GMT+8）
**本次性质**：纯只读审计，**未修改任何业务代码、数据或资源**。
**核验环境**：Rust 后端 `127.0.0.1:8099`（pid 37804）在跑；`8088` / `5188` 是另一个项目 `F:/project/zb` 的遗留实例（pid 23564）占用；`cms.db` = 17 表 / articles 55 行 / field_def 65 行。

---

## 0. 范围与口径

按你的指示收窄后的四域：

| 纳入 | 排除（Java 线，不看） |
|---|---|
| `rust/server/**`（Rust 后端） | Java 7 模块（auth/common/develop/file/main/system/zzty-service） |
| `rust/admin/**`（React 管理台） | `webapp/**`（旧前端） |
| `zzty-mini/**`（小程序） | Gradle / Dockerfile / `.gitlab-ci.yml` / `deployment/**` 的 Java 部分 |
| `scripts/**`（Python 工具链） + `rust/mcp/.venv` 等产物 | 根 `README.md` 的 Java 启动说明 |
| 影响这四者的根配置：`.gitignore`、`contracts/v2.yaml`、根目录分析 md、`.env*` | 旧的 MySQL 表结构设计决策（仅保留脚本硬编码地址这一项） |

**方法**：4 路分域深读 → 我逐条用 `curl` / `git check-ignore` / 只读 `sqlite` / `cargo check` / 源码行号复核。**agent 报告里 3 处夸张或互相矛盾的结论已在第 2 节修正**，不照抄。

---

## 1. 结论速览

| 分类 | 已确认条数 | 有把握（排进计划） | 没把握（列给你看） |
|---|---|---|---|
| 坏掉的 | 11 | 7 | 4 |
| 前后不一致 | 14 | 8 | 6 |
| 太慢的 | 9 | 5 | 4 |
| 已经用不上的 | 8 | 1 | 7 |
| **合计** | **42** | **21** | **21** |

最要紧的三条：

1. **`git ls-files rust/ | wc -l` = 0** —— 整个新系统（Rust 后端 + React 管理台）零版本控制，同时根目录 `.gitignore` 没有 Rust/Python 规则，`git check-ignore` 对 `.env`、`cms.db`、`target/`、`zbfiles/`、`thumbs/`、`backups/`、`*.pyc` 全部返回 NOT IGNORED。一次 `git add .` 就会把约 **500 MB** 产物和运行态数据库灌进仓库。这是当前最大的工程风险。
2. **一次性迁移脚本仍能用 `DELETE` / `INSERT OR REPLACE` 覆盖最终库** —— `scripts/import_business_tables.py:325`、`clean_import_articles.py:761`、`migrate_mysql_to_articles.py:249` 都是无条件写。误跑一次即把 11-10 同步好的 25 条线上展示位、5 条业务域封面、139 行字典打回旧数据。
3. **`verify_mini_v2.py` 报 95/0 绿灯时，32 个历史脏引用仍在** —— 不是白名单放行，是**漏检**：`verify_mini_v2.py:216-226` 每个 kind 只取 `next(...)` 首张 cover，共 7 张；82 个引用路径里 32 个缺文件根本没进检查集合。

---

## 2. 已实测复核的硬事实（证据表）

| # | 事实 | 证据 / 实测结果 |
|---|---|---|
| F1 | `rust/` 0 文件被 git 跟踪；`.gitignore` 只有 Java/Node 规则 | `git ls-files rust/ \| wc -l` → `0`；`.gitignore:1-51` 无 `target/`、`.env`、`*.db`、`__pycache__` |
| F2 | 大目录体积且全部未忽略 | zbfiles 269M / target 82M / .venv 73M / backups 50M / .tools 22M / thumbs 15M / data 18M / cms.db+wal 7.1M；`git check-ignore -v` 全部 NOT IGNORED |
| F3 | `?hot=1` 恒返回空 | `GET /zb/api/v2/course?hot=1` → `200 {"data":[],"ok":true}` 21B；`?limit=1` → 2511B。根因 `store.rs:351-362` 的 `controls` 不含 `hot`，`featured` 才走 SQL，`hot` 落到应用层比不存在的键 |
| F4 | `?all=true` 不生效 | `store.rs:368` 只判 `v == "1"`，而 `mod.rs:204,352` 接受 `"1" \| "true"`；实测 `all=true` 与不传返回同一批 |
| F5 | 未知 v2 路径返 400；`/tables` 是绑错 handler 的死路由 | `/zb/api/v2/nope` → 400；`/tables` → 149B，与 `/kinds` 完全相同（`zzty/mod.rs:73` `.route("/tables", get(kinds))`） |
| F6 | `spa_fallback` 用 HTML 冒充 API | `main.rs:113-170` 无 `/api/` 防护；实测 `/api/admin/orders/recon?days=7`、`/api/team/roles/editor` → `200 text/html 2066B`；`/api/crawlers` 等两段路径被 `/api/{table}` 通配吞掉 → `401 {"error":"未登录"}` |
| F7 | 管理端读接口可匿名访问，写接口有门禁 | 无凭据 `GET /manage/overview`→200 389B、`/manage/categories`→200 5851B、`/schema`→200 95820B；`POST /fields/seed`→403（未落库）。`admin_ok`（`zzty/mod.rs:47-67`）双通路，JWT 旁路不受 `ZZTY_ADMIN_TOKEN` 影响，与 `contracts/v2.yaml:11`「未配置即禁用」矛盾 |
| F8 | `static_cache.rs` 单测与实现矛盾，且 no-store 分支不可达 | `:45-47` 先 `return max-age=604800` 命中 `/file/api/download/`，`:74-76` 的 `/file/api/ → no-store` 永远到不了；`:166-169` 单测断言 `/zb/api/web/markers` == `None`，实测 HTTP 头是 `no-store` → `cargo test` 必挂 |
| F9 | `schema::all()` 吞 DB 异常 | `schema.rs:289-291` `.unwrap_or_default()`；`plan_write` 的必填/未知键校验全部依赖它，失败时静默放行 |
| F10 | `field_def` 元数据与落库字段两套 | 只读查库：`('*', 'coords', 'column', 'lat,lng')`，**没有 lat/lng 两行**；`store.rs:35-40,702-703` 硬编码读 `data["lat"]/["lng"]`；契约 `v2.yaml:123` 写 `lat,lng`；管理台 `content.tsx:315-321` 手写补丁拆 `coords` → 提交后 `plan_write` 把 lat/lng 判为未声明进 `droppedFields`，但 `upsert` 又写了列 |
| F11 | `cargo check` 编译无错，但 422 条 dead_code | `--message-format=short` → warning 437 行 / `never used\|constructed\|read` 422 行 / `error[` 0 行；`main.rs:17-76` 声明 46 个 mod，29 个零引用（路由摘除只删了 `.route()`）。**exit 1 是构建目录 `E:\Rust\cargo\targets\... 拒绝访问 (os error 5)`**，不是源码错误 |
| F12 | 旧 CMS 页面是活路由，但菜单不露出 | TanStack Router 自动生成 `routeTree.generated.ts`，含 `/content/media`、`/membership`、`/read/$key`、`/zuobu/*`、`/stats` 等 16 个旧页；`config/nav.ts` 只露出 9 项（5 个 zzty + team/users/roles/audit + settings）。**修正 agent 结论**：菜单可达页里 `/team/users`→`/api/team/users`（`main.rs:237` 已注册）、`/team/audit`→`/api/admin/audit`（已注册）、`/settings`→`api/auth`（已注册）、`/team/roles`→`teamUsersApi`（同 `/api/team/users`），都在工作。真正落空的是手敲 URL 才到的旧页 |
| F13 | `/zb/api/web` **仍在线** | `main.rs:252` `.nest_service("/zb/api/web", zuobu::router(...))`；`contracts/v2.yaml:33`、`rust/README.md:53` 都确认。但 `zzty-mini/config/config.js:4` 与 `MINI_V2_REFACTOR.md:11` 白纸黑字写「后端已下线/一律 404」——文档错，会误导运维在反代层封禁仍在服务 H5 的兼容层 |
| F14 | vite 代理指向 8088，联调实际在 8099 | `vite.config.ts:23-58` 8 条 proxy 全 `http://127.0.0.1:8088`；实测 8088 是 pid 23564（另一个项目），8099 才是 pid 37804 |
| F15 | 缺文件返回 200 SVG 占位图 | `/file/api/download/zzag/x.jpg` → `200 image/svg+xml 977B`（`zuobu.rs:1106`）；`/api/file/download/...` → 404。前端按契约拼错前缀时拿到 200 不会报错 |
| F16 | 小程序 21 页外仍有 6 个整目录 + 散文件，7 个 js 引了已删除的 api 导出 | `app.json` 21 页；`pages/Forward`(14)、`article`(8)、`category`(4)、`map`(11)、`reservation`(8)、`service`(4)；`pages/article/artdetail.js:2`、`pages/map/map.js:3` 等 import 了 `channels/markers/router/hots/article` —— `api/api.js` 早已不导出。`verify_mini_imports.py:77-78` 有意跳过未注册文件，所以永久报不出来 |
| F17 | 图片档位命名与实际档位颠倒；列表页混用 | `config.js:16-18` `thumb512` 键 = `thumb/1024/`；`dto.js:44-49` `filethumb512path` 返回 1024。实测同一图：原图 204782B / 512 档 32011B / 1024 档 92201B。site/study/train/event/card 列表吃 1024，course/channels/partner/index 吃 512 |
| F18 | `dto.js` / `rich.js` 硬编码旧 Java 前缀 | `dto.js:10` `PREFIX='/api/file/download/'`、`rich.js:17-20` 替换同串，而 `config.js:14-16` 明确说新前缀是 `file/api/download/`。当前仅因后端返回相对路径才没出错，是定时炸弹 |
| F19 | 401 无兜底，`session.relogin()` 是死函数 | `request.js:47-51` 只 `removeStorageSync(tokenKey)` 后 reject；`session.js:79-82` 定义 `relogin()` 全仓 0 调用点；`session.js:59-60` 有 token（哪怕过期）直接返回 |
| F20 | `channels/index.js` 读错跨页 tab key | `:73-79` 读 `course_tab`，但首页 `index.js:145-155` 只在 path 含 course/site 时写 key，**从不给 channels 写**；channels 的 tab 是 `jxlx` 码表，与 course 的运动类型码不同 |
| F21 | `verify_mini_v2.py` 漏检 32 个脏引用 | `:216-226` 每域只取首张 cover；实测 82 个引用 / 32 个本地缺文件，分布 `zzac 9 / zzab 6 / zzai 4 / zzae 3 / zzaf 3 / zzad 2 / zzag 2 / zzah 2 / article 1` |
| F22 | 两套同步脚本默认行为相反 | `sync_latest_ui.py:177,285` **默认 dry-run**，`--apply` 才写；`sync_media_from_prod.py:31` `dry = "--dry-run" in sys.argv` → **默认直接下载写盘**，且 `MINI_V2_REFACTOR.md:285` 把它当常规步骤不带 `--dry-run` |
| F23 | `verify_wx_login.py` 会写生产库 | `:91,115,119,124` 对 `wx_users` 做 INSERT/UPDATE/DELETE，中途崩溃残留假用户；`:24` 硬编码 dev `JWT_SECRET` |
| F24 | 启动口径分裂 | `BACKEND_ADMIN.md:11-15` 只有 `PORT=8099`，缺 `DOTENV_PATH=__no_dotenv__` 与 `CONTENT_DIR`；`.env:28` 会注入 `EXTRA_PORTS=5188` 撞遗留实例 → panic；`MINI_V2_REFACTOR.md:272-276` 才有正确命令。`.env.example` 两份（`rust/` 与 `rust/server/`）互斥，都缺 `CONTENT_DIR` 与 `ZZTY_ADMIN_TOKEN` |
| F25 | `sync_latest_ui.py` 每次全量解析 35MB SQL + 无条件备份 | `:188-199` 11 次遍历同一份 `lines`；`:289-300` 每次 `--apply` 全量 `copytree` 268MB zbfiles + 3MB db 备份。业务数据层面幂等（UPSERT + 删残留），但**不是无副作用** |

---

## 3. 有把握的 → 修复计划

**原则**：先零风险、后需重编；每批独立可回滚；全部附验收命令。等你点头后按批次执行。

### 批次 A · 纯配置 / 文档 / 校验脚本（零风险，不动运行时，约 1 轮）

| ID | 改动 | 文件 | 验收 |
|---|---|---|---|
| A1 | 补 `.gitignore` 规则 | 根 `.gitignore` | `git check-ignore -v` 对 11 个产物路径全部命中；`git status --short` 的 `??` 从 27 降到 ≤8 |
| | 建议规则：`rust/server/.env`、`*.env`（保留 `!.env.example`）、`**/target/`、`*.db*`、`.venv/`、`__pycache__/`、`*.pyc`、`rust/server/zbfiles/`、`rust/server/thumbs/`、`backups/`、`rust/server/backups/`、`data/mysql_full_snapshot.json`、`.tools/auto/node_modules/`、`*.tsb`、`.shots/`、`.DS_Store` | | 注意别误伤 `rust/server/data/zzty.fields.json`（`schema.rs:36` 的 `include_str!` 编译期依赖） |
| A2 | 修「活契约」与实现不符 | `contracts/v2.yaml` | 逐条对照 `MINI_V2_REFACTOR.md` + 实测接口 |
| | `:35` `files_prefix` → `/file/api/download`；`:172` 附件 endpoint → `/attachments/{owner}?table=`；`:60` `field_naming: camelCase` 与 `:143` dict 的 snake_case 例外写清；`:58` 明确「列表不含 relations，详情才内联」；`:65` `X-Data-Version` / `:9` `X-Client-Ver` 代码零读取，标为「未实现」；`:131` paging 标「未实现」；`:123` common_fields 对齐 `coords`；`:62` 空值改为「不输出键」 | | |
| A3 | 统一启动 / 端口 / 路径口径 | `BACKEND_ADMIN.md:11`、`rust/server/.env.example`、两份 `.env.example` 合并、`FIELD_METADATA.md:4,159,72`、`MINI_PAGE_MANIFEST.md:136`、`zzty-mini/config/config.js:4`、`MINI_V2_REFACTOR.md:11` | 按 `BACKEND_ADMIN.md` 新命令冷启动一次能起 8099 且 `/content/images/*` 200；`FIELD_METADATA.md` 改 65 行并指向 `rust/server/data/zzty.fields.json` |
| | 命令补 `DOTENV_PATH=__no_dotenv__ CONTENT_DIR=./content ZZTY_ADMIN_TOKEN=...`，注明 8099 是联调临时端口、8088 被 `F:/project/zb` 占用；v1 注释改成「仍在线，仅服务 H5/旧客户端，v2 小程序不用」 | | |
| A4 | 校验脚本补强 | `scripts/verify_mini_v2.py`、`verify_mini_imports.py`、`verify_wx_login.py`、`verify_mini_dto.js` | 4 个脚本重跑；`verify_mini_v2` 应报「95 通过 + 32 KNOWN_MISSING」而不是全绿 |
| | v2 图片检查改遍历所有 `cover` + `gallery` + `attachments/{id}` + 富文本内嵌图；32 个已知脏引用写 `KNOWN_MISSING` 显式豁免并**单独计数**（不再算通过）；UI 资源检查加 content-type 校验；`verify_mini_imports` 的 node 缺失改为计 fail + 加 `--include-dead` 把 7 个坏 import 列为警告；`verify_wx_login` 写库改事务内 try/finally 清理 | | |
| A5 | 给一次性迁移脚本加执行 guard，**不删文件** | `import_business_tables.py`、`clean_import_articles.py`、`migrate_mysql_to_articles.py`、`normalize_ext_json.py`、`turso_bootstrap.py`、`dump_zzty_schema.py` | 在含 `field_def` / 语义 kind 的库上不带 `--force` 应直接 `sys.exit` 且零写入 |
| A6 | `sync_media_from_prod.py` 改默认 dry-run + 顶部标 DEPRECATED（统一由 `sync_latest_ui.py` 同步） | `scripts/sync_media_from_prod.py:31`、`MINI_V2_REFACTOR.md:285` | 不带参数运行只打印计划、零写盘 |
| A7 | `devtools_cli.py:12` 的 `auto --auto-port 9420` 示例标注「已知不可用」 | `scripts/devtools_cli.py` | 文档可读，避免重复踩坑（已验证不是端口/代理/信任问题） |

### 批次 B · 小程序（前端改动，需开发者工具重编译回归）

| ID | 改动 | 文件 | 风险 |
|---|---|---|---|
| B1 | **零风险直改**：删 `channels/index.js:73-79` 读错 `course_tab` 的 onShow；删 `pages/index/index.json` 3 个冗余 `usingComponents`；删 `app.js:7-10` logs 模板；删 `globalData.userInfo/filepath`（已确认 0 读取者，只留 `statusBarHeight`）；`app.json:51-52` 补前导 `/`；去掉 `index.js:42` 的 `index_bg?t=时间戳` 改固定 `?v=2` | 对应 5 个文件 | 无 |
| B2 | **性能**：列表 `toCard` / map 改白名单字段（不再 `...item` 把 `content` 富文本塞进 setData）；列表页 `filethumb512path` → `filethumbpath`（1024→512，流量降 2.9 倍）；`homeSlots()` 明确为全量、另设 `homeSlotsByType(type)`；`SLOT_TYPES` 改从 `dict/sytpsplx` 动态生成（同时修 `verify_mini_v2.py` / `mini_page_manifest.py` 里另外两份硬编码码表） | 约 12 个页面 + 2 个脚本 | 低，重编译后逐页看列表出图 |
| B3 | **收口图片前缀**：`dto.normalize` 的 PREFIX 从 `config.download` 派生并兼容新旧两种；`rich.absolutize` 委托 dto，删掉两份重复实现；同步更新 `verify_mini_dto.js:30` 断言 | `utils/dto.js`、`utils/rich.js`、`verify_mini_dto.js` | 中：需回归详情页富文本渲染 |
| B4 | **401 兜底**：`request.js` 401 分支 `session.clear()` + 发全局失效事件 + 轻提示（**不强制跳登录**），把死函数 `session.relogin()` 接进这个入口 | `utils/request.js`、`utils/session.js` | 中：只做「清态 + 提示 + 点击重登」，不打断浏览类用户 |

### 批次 C · Rust 后端（需 `cargo build` + 停旧实例重启 8099）

| ID | 改动 | 文件 | 验收 |
|---|---|---|---|
| C1 | 查询兼容：`hot` 与 `featured` 同等处理并加进 `controls`（修 `?hot=1` 恒空，顺带消除一次无谓全表扫描）；`want_all` 改 `matches!(v, "1"\|"true")` | `rust/server/src/zzty/store.rs:351-368` | `?hot=1` 返回非空；`?all=true` 含草稿 |
| C2 | 删 `/tables` 死路由；`spa_fallback` 开头加 `/api/` → `404 JSON {"ok":false,"error":"接口不存在"}`，杜绝 HTML 冒充 API | `zzty/mod.rs:73`、`main.rs:113` | `/api/admin/orders/recon` 返 404 JSON；`/zzty/overview` 仍 200 HTML |
| C3 | 修 `static_cache.rs` 单测断言为 `Some("no-store")`；删 `:45-47` 不可达的 `/file/api/download` 长缓存分支，让 `:74` 的 no-store 生效；把注释与实现对齐 | `static_cache.rs` | `cargo test --bin cms-server api_responses_are_not_cached` 通过；`curl -I /zb/api/web/markers` → `no-store` |
| C4 | `schema::all()` 至少加 `eprintln!` 记录 DB 错误（先不改返回类型，避免 200→500 的行为变更） | `zzty/schema.rs:289` | 编译通过，错误可见 |
| C5 | 性能：`category_fields` / `full_schema` 加进程内缓存（`Arc<RwLock<SchemaSnapshot>>`，`patch_field` / `seed` 后失效）；`make_thumb` 与 `std::fs` IO 包进 `spawn_blocking`；补 `idx_articles_kind_status_sort` 索引（现索引前导列 `tenant_id` 失配，EXPLAIN 显示 `SCAN + TEMP B-TREE`） | `zzty/schema.rs`、`zuobu.rs`、`db.rs` | `/schema` 响应体不增、耗时下降；`EXPLAIN QUERY PLAN` 不再 `USE TEMP B-TREE` |
| C6 | SW 对 `/assets/**` 改 cache-first（命中直接 return，不发后台 fetch），发布时 bump `CACHE` 名并清旧缓存 | `rust/admin/public/sw.js:80-93` + 同步 `dist/sw.js` | 重复访问 `/assets/*` 无二次网络请求 |

**批次间依赖**：A → B → C 顺序执行；C5 的缓存失效必须覆盖 `PUT /fields/{kind}/{key}` 与 `POST /fields/seed`。每批结束跑一次第 6 节的验收命令集。

---

## 4. 没把握的 → 列出来给你看

这些我**不改**，因为要么是不可逆删除、要么是破坏性契约变更、要么需要产品/团队决策。每条写清「需要你回答什么」。

| # | 问题 | 证据 | 需要你拍板 |
|---|---|---|---|
| Q1 | **`rust/` 整个新系统 0 文件被 git 跟踪** | `git ls-files rust/ \| wc -l` = 0；`git status` 显示 `?? rust/` | 这是最大工程风险。要不要把 `rust/server/{src,Cargo.toml,Cargo.lock,data}`、`rust/admin/{src,package.json,vite.config.ts,public}`、`scripts/`、`contracts/v2.yaml` 纳入版本控制？**必须先定提交范围**，且要先做完 A1 的 `.gitignore`，否则会连 500MB 产物一起提交 |
| Q2 | 29 个孤儿模块 / 422 条 dead_code / 16 个旧 CMS 活路由 | `main.rs:17-76`、`routeTree.generated.ts`、`cargo check` | 旧 CMS 能力（会员、媒体库、zuobu 导览、stats、模板站）是**彻底放弃并删代码**，还是**恢复路由注册**？两条路互斥，且会决定 Q1 的提交范围 |
| Q3 | 鉴权边界：`admin_ok` 双通路、管理读接口匿名 200 | F7；`contracts/v2.yaml:11` 承诺「未配置 ZZTY_ADMIN_TOKEN 即禁用写接口」但 JWT 旁路不受影响 | 契约那句是安全要求还是文档笔误？`/manage/overview`、`/manage/categories`、`/schema`、`/fields/*` 要不要加门禁？收紧后本地无 token 环境会完全不能写，需同步发令牌 + 改管理台 |
| Q4 | 端口 8088 vs 8099 | F14；`main.rs:186` 默认 8088，`.env`/`start.cmd`/`rust/README.md` 全是 8088，小程序 + 5 个脚本 + vite proxy 全指 8099/8088 混用 | 8088 是否永久让给 `F:/project/zb`？要不要把默认端口改成 8099 并统一所有脚本的 `CMS_BASE`？改默认会影响部署/反代 |
| Q5 | 21 页外的死目录（6 个整目录 + 散文件，7 个坏 import） | F16 | 确认产品不再要地图/路线/通知公告/预约日历/公司简介列表等 14 页后**才能删**（不可逆）。注意这些页打的是旧契约，直接注册回去会全 404，必须先建 `field_def` |
| Q6 | 图片档位改名 `thumb512`→`thumb1024` | F17 | 改名要动 12 个 import + `verify_mini_dto.js:34` 断言 + 可能的线上缓存 URL。只改「列表页用 512」零风险（已排进 B2），**是否连命名一起纠正**你定 |
| Q7 | `dto.normalize` 前缀收口 | F18 | 改了要同步改 `verify_mini_dto.js:30` 断言并回归富文本。若线上正文里同时存在新旧两种前缀，需要你确认数据分布 |
| Q8 | 401 是否自动跳登录页 | F19 | 产品决策。我倾向只「清态 + 轻提示 + 点击重登」，不强跳；若你要强跳，需定哪些页面豁免 |
| Q9 | 缓存三层矛盾的完整修复 | F8 + `zuobu.rs:1065,1092,1114,1151` 四处 handler 自设 Cache-Control 使中间件「不覆盖已有头」失效；`sw.js:5,61` 声明 `/file/` 绝不缓存 | 真正调整缓存时长会影响带宽与「运营改图后多久生效」。C3/C6 只做零风险部分；**handler 是否交出缓存头、占位 SVG 是否改 404** 需要你定期望值 |
| Q10 | 字段命名 camelCase 还是 snake_case | `v2.yaml:60` 声明 camelCase，实测响应是 `created_at`/`updated_at`/`featured:false`/`catalog_code`；`rust/admin/src/api/zzty.ts:103-105` 却声明 `featured?: string` / `createdAt` | 改响应字段名是破坏性契约变更，会同时影响小程序和管理台。只改 TS 类型零风险（可进 A），**改后端输出**需确认所有消费方 |
| Q11 | 列表查询：`page/pageSize` 无 OFFSET、未知参数触发全表扫描 | `store.rs:351-404`；实测 `?page=2&pageSize=1&limit=3` 与 `?limit=3` 同批 | 要不要实现分页（改返回顺序语义）？未知键改成 400 会不会打断现有客户端？最好先抓一遍线上 query 参数再定 |
| Q12 | `field_def` coords 与 lat/lng 两套 | F10 | 补 `lat`/`lng` 两行需要 `POST /fields/seed?force=1` 或新迁移，可能覆盖后台改过的字段标签。是否允许？ |
| Q13 | **32 个历史脏引用** | F21；11-10 已三条路验证：线上原路径返回 `image/jpeg` 但 0 字节、最新 files 按文件名索引命中 0、按业务表+附件名对齐线上 `file` 表命中 0 | 根因是本地其它业务域多为早期 seed 假数据（`course_1`「课程名称11」、`buddy`「333」），主键与线上完全不同。彻底消掉只能**按线上业务表全量重建其它业务域数据**（会引入新记录）或人工重传素材。超出「最小改动 + 不混入别的数据」边界，你定 |
| Q14 | 其它：v1 兼容层是否下线、私有配置入库 | `main.rs:252` 仍服务 H5；`project.private.config.json` 被 git 跟踪且把基础库从 3.1.1 覆盖成 3.18.0 | H5 是否还有真实流量？私有配置是否改为本地化 + 团队统一 libVersion？ |
| Q15 | 磁盘清理 | F2；`backups/` 50M（含 70 张重复截图 + 6 个 db 备份）、`.venv` 73M、`.tools/auto/node_modules` 22M、`thumbs` 15M、1537 个 `.pyc` 18M | 按你一贯要求：先列完整清单 → 明确保留项（**必须留** `backups/cms.db.20261110-150050.bak` + `backups/zbfiles-20261110-150050/` 两个回滚点、`cms.db`/`-wal`、`zbfiles/` 本地唯一副本、`content/` 7 个图标）→ 删除后实测 `du` 验证释放空间。给清单我执行 |
| Q16 | MySQL 源库两个 IP | 4 个脚本 + 2 份文档写 `192.168.1.77`，`LATEST_UI_UPDATE.md:7` 写 11-10 快照源 `14.22.81.32` | 是同一实例内外网出口，还是两台不同库？哪个现在有效？我没做网络探测 |
| Q17 | `sync_latest_ui.py` 备份膨胀 | F25；每次 `--apply` 无条件备份 271MB | 改成「仅确有变更才备份」+ 保留最近 N 份？这会改脚本已有行为，需你确认 |
| Q18 | `schema::all()` 返回 `Result` → 失败时 500 | F9 | 把「200 空 schema」变成 500 需确认管理台对 500 的展示；C4 先只加日志 |
| Q19 | `tests_api.rs` 里 55 个请求指向已摘路由 | `rust/server/src/tests_api.rs`（2471 行 `#[cfg(test)]`） | `cargo test` 全量是否大面积失败尚未跑（会触发全量测试编译）。是否要跑一次并决定删用例/恢复路由？与 Q2 同一决策 |
| Q20 | `verify_mini_v2.py` 的 `BASE` 硬编码 8099 / cwd 强依赖 | F24 + `verify_mini_v2.py:11,16` | 抽 `scripts/_config.py` 统一 `CMS_BASE` 是零风险，但会动 5 个脚本；是否纳入 A4 一起做 |
| Q21 | 富文本内嵌 `/api/file/download/...` 落到占位 SVG | 实测 `event/1.content`、`course/1.relations.venues[0].intro` 含旧前缀；`rich.js` 只做字符串替换 | 只测了 2 个样本，需确认是普遍缺源还是个别脏数据。若普遍，属数据清洗而非代码修复 |

---

## 5. 已核实并排除的误报（避免误改）

- **列表查询没有分类 N+1**：`store.rs:433-441` 用一次 `WHERE article_id IN (?,?,…)` 批量取回再内存分组；真正的重复查询在 `field_def`（按 kind 循环，已排进 C5）。
- **`rust/admin/dist/` 已正确忽略**：`git ls-files rust/admin/dist` = 0，`.gitignore:7:dist/` 命中；`public/sw.js` 与 `dist/sw.js` 内容一致（历史「SW 缓存 `/zb/api/v2`」的坑已修）。
- **迁移不会每次启动清库**：`db.rs:1409-1418` 有 `_migrations` 版本表，`0031` 的 `DROP TABLE` 只在首次执行；只读查库确认 0030/0031/0032/0033 已记录。
- **AppSecret 直连已彻底清理**：全仓 `jscode2session` / `WX_SECRET` / `api.weixin.qq.com` 命中全是注释；实际登录只走 `POST /api/auth/wechat`。`/zb/api/web/**` 在小程序里 0 处实际请求。
- **`.env` 当前无真实凭据泄漏**：未被 git 跟踪，内容只有 `EXTRA_PORTS` / `STATIC_DIR`，`JWT_SECRET`/`WX_*` 全是注释占位。风险是**机制敞口**（无 ignore 规则），不是已泄漏。
- **「1.2GB 资源」是外部快照**：`D:\Backup\Downloads\...\files`，不在仓库内；`sync_latest_ui.py` 按相对路径 `stat` 定位，没有全量 walk。真实开销是 35MB SQL 的 11 轮解析（F25）。
- **占位 SVG 未落盘**：`zbfiles` 实测 0 字节文件 = 0、svg = 0；`verify_mini_v2.py` 的 svg 误判是潜在缺陷，不是正在发生的事故。
- **菜单可达的 `/team/*` `/settings` 大多正常**：见 F12 修正，不要按「60+ 接口全落空」去大改前端。

---

## 6. 每批完成后的回归命令

```bash
cd F:/project/zzty

# 结构与契约
python scripts/verify_mini_project.py     # 当前 222/0
python scripts/verify_mini_imports.py    # 当前 133/0
node   scripts/verify_mini_dto.js        # 当前 18/18
python scripts/verify_mini_v2.py         # 当前 95/0（A4 后应显示 95 通过 + 32 KNOWN_MISSING）

# 后端（C 批后才需要）
cargo check --manifest-path rust/server/Cargo.toml --message-format=short
cargo test  --manifest-path rust/server/Cargo.toml --bin cms-server api_responses_are_not_cached

# 接口与图片
curl --noproxy '*' -s -o /dev/null -w '%{http_code}\n' \
  'http://127.0.0.1:8099/zb/api/v2/course?hot=1'
curl --noproxy '*' -s -o /dev/null -w '%{http_code} %{content_type}\n' \
  'http://127.0.0.1:8099/file/api/download/Upload/Picture/zzaa/c9f115da-68ff-40b4-9ff9-46022d6f3a42.png'

# 版本控制（A1 后）
git check-ignore -v rust/server/.env rust/server/cms.db rust/server/target \
  rust/server/zbfiles backups scripts/__pycache__ .tools
```

---

## 7. 当前状态

- 后端 8099 仍在跑（上一轮「透明 PNG 图标」修复后重编的二进制），本次审计**未重启、未改动**。
- 8088 / 5188 由 pid 23564（`F:/project/zb` 遗留实例）占用，重启后端必须用 `PORT=8099 DOTENV_PATH=__no_dotenv__ STATIC_DIR=... CONTENT_DIR=./content ...`，直接跑 exe 会抢 8088 失败。
- `.env` 未配 `WX_APPID/WX_SECRET`，Console 里那条 `POST /api/auth/wechat 503` 仍是可预期状态，与本次审计无关。


---

## 8. 执行记录（2026-11-10 16:49–17:50 GMT+8）

**用户决策**：Q2 选「旧 CMS 能力（会员 / 媒体库 / zuobu 导览 / stats / 模板站）**彻底放弃并删代码**」；随后要求第 3 节「有把握的 → 修复计划」A/B/C 全部执行。

### 8.1 删除（不可逆，已物理备份）

备份点：`backups/cms-removal-20261110-1650/`（2.9 MB / 203 文件：删除前的 `server/src`、`admin/src`、`Cargo.toml`、`data`、`vite.config.ts`、`package.json`、`public`、`v2.yaml`）。`rust/` 仍 0 文件被 git 跟踪，**这是唯一回滚点**。

- 后端：删 28 个 `.rs`（26 个从活跃入口不可达的旧 CMS 模块 + `zuobu.rs` + `tests_api.rs`）。`zuobu.rs` 的附件服务剥离成新 `files.rs`（294 行），`/file/api/download/**` 保留 —— 它是 v2 小程序与管理台唯一的图片来源。
- `main.rs`：46 → 20 个 `mod`；摘除 `/zb/api/web`、`/h5`、`/api/zuobu/config` 路由与 scheduler / templates / ensure_from_scenic 启动调用；`looks_like_asset` 内联；`/api/`、`/zb/api/` 未知路径统一 404 JSON；`/h5`、`/t/` 明确 404；`spa_fallback` 不再冒充接口。
- `Cargo.toml`：删 cargo 判定 unused 的 7 个依赖（aes-gcm / async-graphql-axum / hmac / lettre / qrcode / rsa / zip）。
- 管理台：删 31 个文件（15 个旧页面 + `api/zuobu`、`components/zuobu`、`themes`、`Seo`、`AreaChart`、过时 `nav.test`）；路由树由 vite 重新生成，页面 30 → 15。
- **保留**共享基础设施：`auth`/`api_keys`/`resources`/`team`/`audit`/`upload`/`settings`/`db`/`cmsdb`/`perm`/`ai`/`notify`/`content_types`/`security`/`static_cache`/`zzty`/`files`；管理台 `api/cms`（team 页仍依赖）与 `components/cms/*`（zzty 表单仍依赖）。
- **未删**：`data/zuobu.json`（`db.rs` 的 `include_str!`）、`zuobu.types.json`（`content_types.rs`）、`zuobu.config.json`（`settings.rs`），以及 `db.rs` 里旧表的迁移 SQL —— 动迁移风险大于收益，仅表现为几张空表。

### 8.2 A/B/C 21 条执行结果

| 批次 | 结果 |
|---|---|
| A1 | `.gitignore` 补 Rust/Python/env 规则；12 个产物路径 `git check-ignore` 全部命中，`zzty.fields.json` 与两份 `.env.example` 未误伤。`??` 27→25，**未降到 ≤8**：剩余是应跟踪的源码，需 Q1 拍板提交范围（本次未做 git add） |
| A2 | `contracts/v2.yaml` 8 处契约对齐 + 标注旧前缀已下线；补做严格 YAML 解析（js-yaml 通过） |
| A3 | 启动命令 / 端口 / `.env.example` / 65 行字段真源口径统一；`rust/README.md`、`rust/docs/BACKEND_API.md` 追加「历史文档已失效」标注 |
| A4 | `verify_mini_v2.py` 遍历全部 cover/gallery/attachments/富文本图，32 个脏引用转 `KNOWN_MISSING` 单独计数；视频附件不再误当图片（补修 6 个误报）；`verify_mini_imports.py` 加 `--include-dead`（7 条坏 import 警告）；`verify_wx_login.py` 写库改事务 + finally 清理 |
| A5 | 6 个迁移脚本加 `--force` guard；子代理只读实测 6/6 在已有 field_def 库上不带 force 直接退出且零写入 |
| A6 | `sync_media_from_prod.py` 默认 dry-run + DEPRECATED；端到端实测「下载 0 / 已存在 50 / 失败 0」零写盘 |
| A7 | `devtools_cli.py` 的 `auto --auto-port 9420` 标「已知不可用」 |
| B1 | 5 个文件零风险清理（误读 course_tab、冗余组件、logs 模板、globalData、背景图时间戳、app.json 前导 `/`） |
| B2 | 10 处列表白名单、6 个列表页 1024→512、`homeSlotsByType()`、`SLOT_TYPES` 改从 `dict/sytpsplx` 动态生成；`mini_page_manifest.py` 与 `verify_mini_v2.py` 两份硬编码码表同步动态化 |
| B3 | `dto.js` PREFIX 从 `config.download` 派生并兼容新旧前缀，`rich.js` 委托 dto；`verify_mini_dto.js` 18→27 条断言 |
| B4 | `request.js` 401 清态 + 全局失效事件 + 轻提示（不强跳），`session.relogin()` 接入。注：页面按钮尚未订阅该事件 |
| C1 | `hot` 与 `featured` 同走 SQL、`controls` 加 hot；`want_all` 兼容 `1|true` |
| C2 | 删 `/tables` 死路由；`/api/`、`/zb/api/` 未知路径返 404 JSON |
| C3 | 删不可达的 `/file/api/download` 长缓存分支与 H5 死分支；单测断言改为 `no-store` 并补 `/file/api/`；`cargo test api_responses_are_not_cached` 通过 |
| C4 | `schema::all()` DB 异常不再静默吞掉，留 `eprintln!` |
| C5 | field_def / full_schema 进程内缓存 + 写入失效；`make_thumb`/文件 IO 包进 `spawn_blocking`；迁移 0034 + 0035 建 `idx_articles_kind_status_sort_full(kind,status,sort_order,updated_at DESC,id DESC)` |
| C6 | SW `cms-pwa-v3`：`/assets/**` cache-first、清旧缓存、移除已退役 `/m` 壳，`dist/sw.js` 同步 |

### 8.3 验收（8099 已按标准命令冷启动新二进制）

- `cargo check` 0 error（warning 437 → 55）；`cargo test --bin cms-server api_responses_are_not_cached` 1 passed；`cargo build` EXIT 0。
- 管理台 `npm run build`（tsc -b + vite build）成功；`vitest run` 20 文件 / 130 测试全过；`node --check` 两份 sw.js 通过。
- 校验脚本：`verify_mini_project` 219/0、`verify_mini_imports` 129/0、`verify_mini_dto` 27/0、`verify_wx_login` 11/0、`verify_mini_v2` **132/0 + 32 KNOWN_MISSING**（原来 95/0 是漏检）。
- 冒烟：v2 course/schema/dict/manage 全 200 且 `no-store`；`?hot=1` 由 0 条变 2 条；`/zb/api/web/markers`、`/api/admin/orders/recon` 404 JSON；`/h5/`、`/t/web` 404；图片与 `/content/images/*` 200 `image/png`；SPA `/zzty/overview` 200 `text/html`。
- `EXPLAIN QUERY PLAN` 只剩 `SEARCH a USING INDEX idx_articles_kind_status_sort_full (kind=? AND status=?)`，**不再 TEMP B-TREE**。
- 后端 `.rs` 24 个（原 47 + zzty 目录），管理台页面 15 个（原 30）。

### 8.4 仍待拍板（本次未动）

1. **Q1**：`rust/`、`scripts/`、`contracts/` 仍未纳入版本控制（A1 只忽略产物）。需定提交范围后再 `git add`；Q1 未定前 A1 的 `?? ≤8` 不可能达成。
2. `?all=true` 代码已修，但当前库 `course` 只有 2 条 published、无草稿，**数据层面观测不到差异**。
3. `/api/{table}` 通配网关仍会吞掉两段未匹配路径（如 `/api/zuobu/config` → 401 JSON 而非 404），属既有行为，未改。
4. B4 的「点击重登」有入口无页面订阅；若要用户真点得到，需补一个页面绑定。
5. `course_tab` 在 `pages/course/index.js` 的读取是首页写入的合法配套方，未删（F20 的误读点在 channels 页，已清）。
6. 开发者工具真机回归（B3 富文本、B4 401 交互、列表 512 档出图）尚未做，需模拟器/真机逐页看。
7. Q3 鉴权边界、Q4 端口、Q5 死目录、Q13 32 个脏引用、Q15 磁盘清理等仍按第 4 节待确认。
