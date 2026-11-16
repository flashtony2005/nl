# zzty CMS 操作手册（开箱版）

> **一句话**：解压 → 双击 `server/start.cmd` → 双击 `verify.cmd` → 看到 `VERIFY PASS` → 浏览器看效果。
>
> **不需要联网找资源、不需要自己造数据、不需要拼命令**：演示数据库和全部图片素材都在包里。

适用版本：R4（写入口收敛 + 审计闭环）之后。读者：拿到分发包、想立刻跑起来看效果和测试的人。

---

## 0. 三步开始（只看这一节就够了）

### 0.1 操作

| 步骤 | 动作 | 预期 |
|---|---|---|
| 1 | 把 `zzty-cms-YYYYMMDD.zip` 解压到任意目录 | 看到 `server/`、`admin/`、`zzmcp/`、`verify.cmd` |
| 2 | 双击 `server/start.cmd`，**保持黑窗口开着** | 打印 `READY TO DEMO` 和四端地址；关窗口=停服务 |
| 3 | 双击包根的 `verify.cmd`（需 Python 3） | 打印 `VERIFY PASS：xx/xx 项通过`，并自动打开三个浏览器页 |

首次启动时 `start.cmd` 会自动把 `.env.example` 复制成 `.env`、把 `cms.demo.db` 复制成 `cms.db`。
**你什么都不用手填。**

### 0.2 打开后应该看到什么（效果清单）

| 端 | 地址 | 应该看到 |
|---|---|---|
| 官网 | `http://127.0.0.1:5188/site` | 左步村主题首页：大图 Hero、轮播、六个系列卡片、实用信息 |
| 移动站 | `http://127.0.0.1:5188/H5` | H5 首页 + 本地地图 `zuobu-map.jpg` |
| 后台 | `http://127.0.0.1:5188/zzty/overview` | 统计看板 + 12 个业务域 + 56 篇文章（52 已发布） |
| 健康检查 | `http://127.0.0.1:8088/healthz` | `ok` |

**种子账号**：`owner / demo1234`（另有 `editor` / `viewer` 同密码）。
`.env.example` 已设固定 `JWT_SECRET`，重启后登录不会失效，不用反复登录。

### 0.3 端口被占用怎么办

极少数机器上 8088/5188 已被占用。改 `server/.env`：

```dotenv
PORT=18088
EXTRA_PORTS=15188
```

重启后，验收脚本也要跟着改（它支持参数透传）：

```bat
verify.cmd --api-url http://127.0.0.1:18088 --site-url http://127.0.0.1:15188
```

### 0.4 如果 verify 报 FAIL

先看 FAIL 那行的详情，常见三种：

| FAIL 项 | 原因 | 处理 |
|---|---|---|
| 服务就绪 | 没启动 / 窗口被关 | 重新双击 `server/start.cmd` 并保持窗口开着 |
| 种子库内置 | `cms.db` 不在 `server/` | 双击 `server/reset.cmd` 从基准恢复 |
| 素材真实可达 | 素材目录被挪动 | 确认 `server/uploads`、`zbfiles`、`thumbs` 三个目录存在 |

验收脚本是**只读**的，不会改你的数据，可以多跑几次。

---

## 1. 包里有什么

```text
zzty-cms-YYYYMMDD/
├─ server/
│  ├─ cms-server.exe          # Rust 后端（单文件，8088 + 5188）
│  ├─ .env.example            # 开箱配置：复制为 .env，端口/密钥/素材目录已配好
│  ├─ start.cmd               # ① 一键启动
│  ├─ reset.cmd               # 一键把演示库恢复到刚解压的状态
│  ├─ cms.db                  # 内置演示数据库（启动即读）
│  ├─ cms.demo.db             # 演示库原始基准（reset.cmd 用）
│  ├─ webdist/                # 官网 /site
│  ├─ h5dist/                 # 移动站 /H5（含 images/、assets/zuobu-map.jpg）
│  ├─ content/                # 小程序 UI 静态资源 /content/images/*
│  ├─ templates/web/          # 官网旧模板静态站 + /web/img/*.jpg
│  ├─ uploads/                # 用户上传（/uploads/*）
│  ├─ zbfiles/                # 附件卷原图（文章 Upload/Picture/*）
│  └─ thumbs/                 # 预生成缩略图 256/512/1024
├─ admin/dist/                # 后台 SPA（根路径与 /zzty/*）+ 图标
├─ mini-program/images/       # 小程序图片素材
├─ zzmcp/                     # Python 零依赖 CLI + stdio MCP server
│  ├─ zzcli.py, zzmcp.py, zzclient.py, classify.py, zzquery.py
│  ├─ mcp.example.json        # MCP 客户端配置样例
│  └─ README.md
├─ verify.cmd / verify.py     # ③ 一键验收 + VERIFY_REPORT.md
├─ OPERATIONS_MANUAL.md       # 本手册
└─ ASSETS_MANIFEST.md         # 素材清单与内置数据量
```

**内置演示数据**（来自源库的一致快照，已清除 `api_keys` / `audit_log` / `login_locks`）：

| 文章 | 已发布 | 分类 | 字典 | 内容域 | 站点配置 | 事件 |
|---|---|---|---|---|---|---|
| 56 | 52 | 34 | 139 | 12 | 13 | 160 |

**刻意不带走的**：`.env` 真实值、`backups/`、`target/`、`node_modules/`、任何 `.bak-*`，
以及本机的凭据和审计日志。别人拿到的是干净但完整的演示实例。

---

## 2. 一键验收在验什么

`verify.cmd` 调 `verify.py`，只读、不改数据，覆盖三层：

1. **服务层**：两个端口健康、R3 注册表未降级、6 个关键只读端点（域清单 / 站点模板 / 课程 / 场馆 / 活动 / 字典）200 **且返回非空数据**；
2. **数据层**：`server/cms.db` 的文章 / 分类 / 字典 / 内容域 / 站点配置非空——证明"不是空库"；
3. **素材层**：从 DB 抽 16 个真实图片引用逐个发 HTTP，必须是真图（JPEG/PNG/GIF/WEBP magic bytes），**不是 SVG 占位图**；
4. **登录层**：`owner / demo1234` 能换到 JWT；
5. **页面层**：`/site`、`/H5`、`/zzty/overview` 三个 HTML 页面能打开。

跑完写 `VERIFY_REPORT.md`（时间、地址、逐项结果、内置数据量），成功时自动打开浏览器。

手动跑（例如 Linux / SSH）：

```bash
python verify.py --no-open
```

---

## 3. 四端与登录

| 端 | 地址 | 说明 |
|---|---|---|
| 后台 SPA | `http://127.0.0.1:5188/zzty/overview` | 根路径 `/` 也是后台，不是官网 |
| 官网 | `http://127.0.0.1:5188/site` | 公开读，走 `/zb/api/v2` |
| 移动 H5 | `http://127.0.0.1:5188/H5` | 公开读 |
| 小程序 | 开发者工具导入 `zzty-mini`，`baseURL` 指向 `http://127.0.0.1:8088` | 真机需用局域网 IP |

默认种子账号 `owner / demo1234`（`editor` / `viewer` 同密码）。
`.env.example` 已配固定 `JWT_SECRET`；若你改成随机值或未设置，重启后旧 JWT 会失效，重新登录即可。
配 `ZZTY_ADMIN_TOKEN` 可启用服务间 `X-Admin-Token` 通路（MCP 推荐账号登录，不依赖它）。

---

## 4. 素材说明（全部本地，离线可用）

| 内容里的 URL / 引用 | 包内落点 | 路由 / 解析 |
|---|---|---|
| `admin/dist/icons/*`、`favicon.svg` | `admin/dist/` | 后台 SPA |
| `/content/images/*` | `server/content/images/` | ServeDir `/content` |
| `/h5/images/*`、`/h5/assets/zuobu-map.jpg` | `server/h5dist/{images,assets}/` | ServeDir `/H5`、`/h5` |
| `/web/img/*`、`/web/assets/*` | `server/templates/web/` | ServeDir `/web` |
| `/uploads/*` | `server/uploads/` | ServeDir `/uploads` |
| `Upload/Picture/*`（文章 featured_image/gallery） | `server/zbfiles/Upload/Picture/` | `/file/api/download` |
| `thumb/{256,512,1024}/…` | `server/thumbs/` | `/file/api/download` |
| 小程序图片素材 | `mini-program/images/` | 随源码分发 |

**没有需要联网加载的展示图片**：`site_settings.zuobu.map.sourceImage` 里那个外链只是地图的
"原始图源"元数据，实际展示用的是本地 `/h5/assets/zuobu-map.jpg`，不影响离线演示。

`.env.example` 已锁定包内目录，避免误读解压目录之外的同名文件：

```dotenv
CONTENT_DIR=./content
ZUOBU_FILES=./zbfiles      # files_root() 默认会先试 ../../zbfiles，必须显式锁定
UPLOAD_DIR=./uploads
WEB_TEMPLATE_DIR=./templates/web
```

全量包约 300 MB；想生成不带业务媒体的纯静态小包（约 10 MB）：

```bash
python scripts/package_release.py --no-business-media
```

---

## 5. 重置与备份

演示数据被改乱了？关掉服务窗口后双击 `server/reset.cmd`，从 `cms.demo.db` 恢复 `cms.db`。

手动备份（WAL 模式禁止直接 `cp` 主库，用 SQLite 一致快照）：

```bash
python -c "import sqlite3;s=sqlite3.connect('server/cms.db');d=sqlite3.connect('server/backups/cms.manual.db');s.backup(d);d.close();s.close()"
```

---

## 6. MCP 接入（让 AI 直接发布）

### 6.1 配置

把 `zzmcp/mcp.example.json` 放进 MCP 客户端配置（Claude Desktop / WorkBuddy 自定义连接器等）：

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

### 6.2 两种鉴权

| 变量 | 通路 | 适用 |
|---|---|---|
| `ZZTY_ADMIN_TOKEN` | `X-Admin-Token` | 无人值守；**后端 `.env` 必须配同名变量**，否则通路关闭 |
| `ZZTY_USER` / `ZZTY_PASS` | 登录换 JWT，401 自动重登 | 默认方式；角色限 owner / editor |

首次调用建议先 `zz_whoami`，回报后端地址、鉴权模式和 schema 版本。

### 6.3 14 个工具

| 工具 | 作用 |
|---|---|
| `zz_whoami` | 后端地址、鉴权模式、schema 版本 |
| `zz_list_kinds` | 12 个业务域 + 字段数 + 用途 |
| `zz_get_schema` | 单域字段契约（必填/控件/字典来源） |
| `zz_list_categories` | 分类维度候选值（kcyylx / sytpsplx / …） |
| `zz_search` | 跨域检索首选：全文 + kind/分类/状态/时间/推荐位 + 分页 |
| `zz_stats` | 内容盘面：各域数量 / 草稿 / 未分类 |
| `zz_check_duplicate` | 发布前查重：标题相似度 + 正文重合 |
| `zz_classify` | 判域 + 理由 + 候选排序，不写库 |
| `zz_prepare` | 判域 + 抽价格/日期/地址/电话/图片 + 校验必填 + 查重，不写库 |
| `zz_publish` | 校验后写库、回读、返回链接（**默认 draft**） |
| `zz_list` | 单域清单（`zz_search` 简化版） |
| `zz_get` | 读全字段，支持 `course_12` / `course:12` / 纯 id |
| `zz_delete` | 删除（**需 `confirm=true`**） |
| `zz_raw` | 逃生舱：任意 `/zb/api/v2` 路径，仍受后端鉴权 |

### 6.4 典型调用顺序（AI 发布一条场地信息）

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

### 6.5 CLI 等价用法（不接 MCP 也能用）

```bash
cd zzmcp
python zzcli.py whoami
python zzcli.py kinds
python zzcli.py classify --title "秋季新品发布会" --content "..."
python zzcli.py search "桂花" --deep
python zzcli.py publish --title "..." --content "..." --status draft
python zzcli.py get course_12
python zzcli.py raw GET /zb/api/v2/kinds
```

`python zzcli.py --help` 查看完整参数。

---

## 7. 从源码自己打包（开发者）

前提：`cms-server.exe` 已编译，admin / webdist / h5dist 已构建。在仓库根目录：

```bash
python scripts/package_release.py                 # 全量包（含演示库 + 业务媒体）
python scripts/package_release.py --no-business-media   # 纯静态小包
```

脚本会：从 `rust/server/cms.db` 做一致快照并脱敏 → 生成 `server/cms.db` + `cms.demo.db`
→ 写入 `start.cmd` / `reset.cmd` / `verify.cmd` / `ASSETS_MANIFEST.md` → 打 zip。

源码侧验收入口：

```bash
python docs/engineering/baseline/run_r4.py        # R4 固定统一验收（含 R3 8/8 + 审计 19/19）
python docs/engineering/baseline/asset_path_audit.py --base-url http://127.0.0.1:5188
python docs/engineering/baseline/package_layout_test.py   # 解压新包起影子实例验证
cd rust/server && cargo test                       # 32/32
```

**R4 审计闭环**：四个写入口的每条业务写都有 `audit_log` 行，`audit_log.id` 与响应头
`X-Operation-Id` 一致；事务失败时业务表整体回滚并额外留一行 `status=500` 的失败审计。
即时回滚开关（重启生效）：`CONTENT_SERVICE=off`（退回 R2）、`SCHEMA_REGISTRY=off`（退回 R2 域清单）。

---

## 8. FAQ 与已知边界

- **`/api/approvals/*` 审批链已移除**（R4 的 C1 清理）：`approvals` 表在迁移 0029 删除、裁决路由从未注册；editor 缺发布权时 AI 返回明确 403，不再伪造 `approvalId`。
- **`zzmcp.py` 是 stdio MCP**，不是远程 HTTP MCP；远程暴露需先补 `api_keys` / 加密凭据 / 状态机，当前不建议。
- **Turso 远端后端**的 `PRAGMA table_info` 与 `MAX(updated_at)` 行为未实测；本地 SQLite 已全量验证，读库失败会降级到 LEGACY 常量。
- **R1 遗留 2 条历史孤儿附件**（`att_428/att_429` 指向不存在的 `gear_2`），需单独授权后按 ADR 清理。
- **前端 bundle 在内存缓存**：改动 `admin/dist` 后必须重启服务，不能只刷新浏览器。
