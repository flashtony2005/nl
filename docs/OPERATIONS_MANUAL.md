# zzty CMS 操作手册（打包 / 启动 / 自测 / MCP）

> 适用版本：R4（写入口收敛 + 审计闭环）之后。
> 目标读者：拿到分发包、需要**在自己机器上跑起来并让 AI 通过 MCP 发布内容**的人。
> 全部命令在 `F:/project/zzty` 根目录执行；Windows 用 Git Bash 或 PowerShell，Linux 用 bash。

---

## 1. 分发包里有什么

打包脚本 `scripts/package_release.py` 生成 `dist-release/zzty-cms-<日期>.zip`：

```text
zzty-cms-YYYYMMDD/
├─ server/
│  ├─ cms-server.exe          # Rust 后端（单文件）
│  ├─ .env.example            # 配置模板：复制为 .env（已锁包内素材目录）
│  ├─ start.cmd               # Windows 一键启动（8088 + 5188）
│  ├─ webdist/                # 官网 /site
│  ├─ h5dist/                 # 移动站 /H5（含 images/ + assets/zuobu-map.jpg）
│  ├─ content/                # 小程序 UI 静态资源 /content/images/*
│  ├─ templates/web/          # 官网旧模板静态站 + /web/img/*.jpg（见 §1.1）
│  ├─ uploads/                # 用户上传 /uploads/*（业务媒体）
│  ├─ zbfiles/                # 附件卷原图（文章 Upload/Picture/*）
│  └─ thumbs/                 # 预生成缩略图 256/512/1024
├─ admin/dist/                # 后台 SPA（根路径与 /zzty/*）+ 图标
├─ mini-program/images/       # 小程序图片素材（logo / 首页 / img / main）
├─ zzmcp/                     # Python 零依赖 CLI + stdio MCP server
│  ├─ zzcli.py, zzmcp.py, zzclient.py, classify.py, zzquery.py
│  ├─ mcp.example.json        # MCP 客户端配置样例
│  └─ README.md
├─ OPERATIONS_MANUAL.md       # 本手册
├─ ASSETS_MANIFEST.md         # 素材清单（来源 / 未纳入项 / 已知边界）
└─ smoke_test.py              # 部署后只读冒烟测试
```

**刻意不打进包的内容**：`cms.db`（首次启动自动建库并写入种子账号）、`backups/`、`.env` 真实值、`target/`、`node_modules/`、任何 `.bak-*`。
这样别人拿到的是干净实例，不会把你本机的数据和凭据带走。

### 1.1 图片与素材说明（内容引用 → URL → 包内落点）

所有素材**默认全部随包分发**，共 6 类。内容里的引用与包内落点、路由一一对应：

| 内容里的 URL / 引用 | 包内落点 | 来源 | 路由 / 解析 |
|---|---|---|---|
| `admin/dist/icons/*`、`favicon.svg` | `admin/dist/` | 构建产物 | 后台 SPA |
| `/content/images/*` | `server/content/images/` | 构建产物 | ServeDir `/content` |
| `/h5/images/*`、`/h5/assets/zuobu-map.jpg` | `server/h5dist/{images,assets}/` | 构建产物 + 补齐 | ServeDir `/H5`、`/h5` |
| `/web/img/*`、`/web/assets/*` | `server/templates/web/` | 旧模板站（14 文件） | ServeDir `/web`（已挂） |
| `/uploads/*` | `server/uploads/` | 用户上传（97 文件） | ServeDir `/uploads` |
| `Upload/Picture/*`（文章 featured_image/gallery） | `server/zbfiles/Upload/Picture/` | 附件卷（230 文件） | `/file/api/download` |
| `thumb/{256,512,1024}/…` | `server/thumbs/` | 预生成缩略图（440 文件） | `/file/api/download` |
| 小程序图片素材 | `mini-program/images/` | `zzty-mini`（42 文件） | 随源码分发 |

**全量包 ≈ 300 MB**（含 uploads≈15 MB + zbfiles≈269 MB + thumbs≈17 MB）。这三类是文章内容引用的实体，缺了会大面积裂图。想要纯静态小包（≈10 MB）用：

```bash
python scripts/package_release.py --no-business-media
```

**`.env.example` 已锁定包内素材目录**，解压后复制为 `.env` 即可，不必手填：

```dotenv
CONTENT_DIR=./content
ZUOBU_FILES=./zbfiles      # files_root() 默认先试 ../../zbfiles，必须显式锁定包内
UPLOAD_DIR=./uploads
WEB_TEMPLATE_DIR=./templates/web
```

> ✅ **路径一致性已实测**：`asset_path_audit.py --base-url http://127.0.0.1:5188` 对 DB 里
> 40 个素材引用逐个发 HTTP 请求，before 33/40 真资源（7 个 `/web/img/*` 404），
> 补挂 `/web` 路由 + 补齐 `zuobu-map.jpg` 后 **40/40 全部返回真实图片，0 异常**。
> 数据库里的引用值本身无需改（都是相对路径/标准 URL），裂图是"文件缺失 + 路由未挂"
> 导致的，已通过补文件 + 挂路由修正，不动数据。审计报告见
> `asset_http_{before,after}.json`。
>
> 当前官网 `/site` 走 `webdist/`（zzty 体育模板），不依赖 `/web/*`；`/web` 只是让
> `site_settings.home` 里残留的左步村历史内容不裂图。

---

## 2. 启动

### 2.1 Windows

1. 解压到任意目录，例如 `D:\zzty-cms`。
2. `cd server`，把 `.env.example` 复制为 `.env`。最小可用内容：

   ```dotenv
   PORT=8088
   EXTRA_PORTS=5188
   STATIC_DIR=../admin/dist
   ```

3. 双击 `start.cmd`（或 `cmd /c start.cmd`）。**保持窗口开着**，关闭窗口即停服务。
4. 看到 `listening on 0.0.0.0:8088` / `5188` 即可。

### 2.2 Linux

```bash
cd server
cp .env.example .env
chmod +x cms-server
PORT=8088 EXTRA_PORTS=5188 STATIC_DIR=../admin/dist ./cms-server
```

### 2.3 四端地址

| 端 | 地址 | 说明 |
|---|---|---|
| 后台 SPA | `http://127.0.0.1:5188/zzty/overview` | 根路径 `/` 也是后台，不是官网 |
| 官网 | `http://127.0.0.1:5188/site` | 公开读，走 `/zb/api/v2` |
| 移动 H5 | `http://127.0.0.1:5188/H5` | 公开读 |
| 小程序 | 开发者工具导入 `zzty-mini`，`baseURL` 指向 `http://127.0.0.1:8088` | 真机需用局域网 IP |

健康检查：`http://127.0.0.1:8088/healthz`、`http://127.0.0.1:8088/zb/api/v2/health`。

### 2.4 首次登录

默认种子账号 `owner / demo1234`（另有 `editor` / `viewer`，同密码）。
⚠️ `.env` 未设置 `JWT_SECRET` 时，密钥在每次重启后重新生成，**旧 JWT 全部失效，需重新登录**。
生产环境请在 `.env` 配一个固定 `JWT_SECRET`；配 `ZZTY_ADMIN_TOKEN` 可启用服务间 `X-Admin-Token` 通路（MCP 推荐用账号登录，不依赖该变量）。

---

## 3. 怎么测

### 3.1 部署后冒烟（只读，包内自带）

```bash
python smoke_test.py --base-url http://127.0.0.1:8088
```

检查：三个健康探针、`/kinds` 12 域、`/registry`（R3 自检）、`/schema/course`、`/site_template`、12 端点基线摘要。
任何一项 FAIL 就先不要往里写内容。

#### 素材路径验证（内容里的图片引用是否真可达）

```bash
# 静态落点检查（不依赖服务）
python docs/engineering/baseline/asset_path_audit.py

# HTTP 实测：对 DB 里所有素材引用逐个发请求，识别 404 与 SVG 占位图
python docs/engineering/baseline/asset_path_audit.py --base-url http://127.0.0.1:5188
```

实测结果：40 个引用 **40/40 返回真实资源，0 异常**（`/web/img/*`、`/h5/assets/zuobu-map.jpg`、
文章 `Upload/Picture/*` 全部 200 真图）。`--json out.json` 可导出报告。

#### 包布局验证（别人解压后能不能用）

```bash
python docs/engineering/baseline/package_layout_test.py
```

解压全量包 → 复制包内 `.env.example` 为 `.env` → 在解压目录启动随机端口实例 →
实测 `/web/*`、`/h5/*`、`/content/*`、附件路径与健康探针。实测 **10/10 PASS**，
0 个 SVG 占位；另用生产库副本验证附件 `Upload/Picture/*` 走包内 `zbfiles` 3/3 真图。

### 3.2 源码仓库全量验收（开发者）

```bash
# R4 固定前置（包含 R1/R2/R3 全部护栏）
python docs/engineering/baseline/run_r4.py

# Rust 单测（含 R2 事务 + R3 registry + R4 写入服务）
cd rust/server && cargo test

# 前端
cd rust/admin
node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit
node node_modules/vitest/vitest.mjs run

# AI 侧只读自测
cd rust/zzmcp
python _verify_classify.py     # 15/15
python _verify_query.py        # 37/37
python _verify_mcp.py          # 37/37
```

`run_r4.py` 的通过门槛：8/8（R3 全部）+ R4 新增审计条目，且 12 端点与 R0 基线 0 差异。

### 3.3 R4 的审计闭环怎么验

影子实例（隔离 DB、独立端口）里依次调用四个写入口，再查 `audit_log`：
每条业务写都应有一行 `method='DOMAIN.*'` 的审计，且 `audit_log.id` 与响应头 `X-Operation-Id` 一致。
事务注入失败时业务表整体回滚，并额外留一行 `status=500` 的失败审计；**错误响应也带同一个 `X-Operation-Id`**，可据此把报错与审计行对上。
脚本：`docs/engineering/baseline/audit_http_test.py`（由 `run_r4.py` 自动调用），实测 19/19 PASS。
注意：AI 的 `POST /api/ai/invoke` 路由当前**未注册到路由表**，其写入适配层由 Rust 单测覆盖，不通过 HTTP 冒烟。

---

## 4. MCP 接入（让 AI 直接发布）

### 4.1 配置

把 `rust/zzmcp/mcp.example.json` 放进 MCP 客户端配置（Claude Desktop / WorkBuddy 自定义连接器等）：

```json
{
  "mcpServers": {
    "zzty-cms": {
      "command": "python",
      "args": ["D:/zzty-cms/zzmcp/zzmcp.py"],
      "env": {
        "ZZTY_BASE_URL": "http://127.0.0.1:8088",
        "ZZTY_USER": "owner",
        "ZZTY_PASS": "demo1234"
      }
    }
  }
}
```

把 `args[0]` 改成你本机解压后的绝对路径。改完重启客户端（MCP 配置不热加载）。

### 4.2 两种鉴权

| 变量 | 通路 | 适用 |
|---|---|---|
| `ZZTY_ADMIN_TOKEN` | `X-Admin-Token` | 无人值守；**后端 `.env` 必须配同名变量**，否则该通路关闭 |
| `ZZTY_USER` / `ZZTY_PASS` | 登录拿 JWT，401 自动重登 | 默认方式；角色限 owner / editor |

首次调用建议先 `zz_whoami`，它会回报后端地址、实际生效的鉴权模式和 schema 版本。

### 4.3 14 个工具

| 工具 | 作用 |
|---|---|
| `zz_whoami` | 后端地址、鉴权模式、schema 版本 |
| `zz_list_kinds` | 12 个业务域 + 字段数 + 用途 |
| `zz_get_schema` | 单域字段契约（必填/控件/字典来源） |
| `zz_list_categories` | 分类维度候选值（kcyylx / sytpsplx / …） |
| `zz_search` | **跨域检索首选**：全文 + kind/分类/状态/时间/推荐位 + 分页 |
| `zz_stats` | 内容盘面：各域数量 / 草稿 / 未分类 |
| `zz_check_duplicate` | 发布前查重：标题相似度 + 正文重合 |
| `zz_classify` | 判域 + 理由 + 候选排序，不写库 |
| `zz_prepare` | 判域 + 抽价格/日期/地址/电话/图片 + 校验必填 + 查重，不写库 |
| `zz_publish` | 校验后写库、回读、返回链接（**默认 draft**） |
| `zz_list` | 单域清单（`zz_search` 简化版） |
| `zz_get` | 读全字段，支持 `course_12` / `course:12` / 纯 id |
| `zz_delete` | 删除（**需 `confirm=true`**） |
| `zz_raw` | 逃生舱：任意 `/zb/api/v2` 路径，仍受后端鉴权 |

### 4.4 典型调用顺序（AI 发布一条场地信息）

```text
zz_whoami
  → zz_list_kinds                  # 确认 venue 域
  → zz_get_schema(kind="venue")    # 看必填字段
  → zz_list_categories(scope=...)  # 取分类 code
  → zz_prepare(title=..., content=..., kind="auto")
  → zz_check_duplicate(title=...)
  → zz_publish(payload={...}, status="draft")
```

前台可见必须**显式** `status="published"`；默认 draft 是刻意的安全设定。
`zz_prepare` 默认带疑似重复项，别看到重复就以为写库了——它不写库。

### 4.5 CLI 等价用法（不接 MCP 也能用）

```bash
cd rust/zzmcp
python zzcli.py whoami
python zzcli.py kinds
python zzcli.py classify --title "秋季新品发布会" --content "..."
python zzcli.py search "桂花" --deep
python zzcli.py publish --title "..." --content "..." --status draft
python zzcli.py get course_12
python zzcli.py delete course_12 --yes
python zzcli.py raw GET /zb/api/v2/kinds
```

`python zzcli.py --help` 与各子命令 `--help` 查看完整参数。

---

## 5. 备份 / 回滚

```bash
# WAL 模式禁止直接 cp 主库；用 sqlite3 的一致快照
python -c "import sqlite3;s=sqlite3.connect('rust/server/cms.db');d=sqlite3.connect('rust/server/backups/cms.db.manual.db');s.backup(d);d.close();s.close()"

# R4 即时回滚（注册表 + 审计开关，重启生效）
CONTENT_SERVICE=off        # 退回 R2 的逐条提交、不写领域审计
SCHEMA_REGISTRY=off        # 退回 R2 的硬编码业务域清单（R3 回滚）

# 整包回滚
# 1) 换回 rust/server/target/debug/cms-server.exe.bak-r3
# 2) rust/admin/dist.bak-r3/ 覆盖 dist/ 并重启（SPA 的 index.html 在内存缓存，必须重启）
# 3) 还原 backups/cms.db.before_r3_*.db
```

---

## 6. 已知边界（别踩）

- `/api/approvals/*` 审批链已随 R4 的 C1 清理移除（`approvals` 表在迁移 0029 被删、裁决路由从未注册）；editor 缺发布权时 AI 返回明确 403，不再伪造 `approvalId`。
- `zzmcp.py` 是 stdio MCP，不是远程 HTTP MCP；远程暴露需要先补 `api_keys` / 加密凭据 / 状态机，当前不建议。
- Turso 远端后端的 `PRAGMA table_info` 与 `MAX(updated_at)` 行为未实测；本地 SQLite 已全量验证，读库失败会降级到 LEGACY 常量。
- R1 遗留 2 条历史孤儿附件（`att_428/att_429` 指向不存在的 `gear_2`），需单独授权后按 ADR 清理。
