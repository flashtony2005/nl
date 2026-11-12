> ⚠️ **历史文档（2026-11-10 起部分失效）**
> 本文描述的「左步旅游」P1 导览兼容层 `/zb/api/web/**`、H5 移动版、模板站、
> 会员/媒体库/stats 等旧 CMS 能力已**整体退役并删除源码**：相关路由全部移除，
> 未知 `/zb/api/`、`/api/` 路径返回 404 JSON。当前有效契约见
> `contracts/v2.yaml` 与 `MINI_V2_REFACTOR.md`；后端启动口径见 `BACKEND_ADMIN.md`。
> 下文保留作历史设计记录，请勿据此配置反代或联调。

# crm_admin

面向现代在线发布的轻量内容管理后台。专注内容创作体验，自托管优先。

## 技术栈

- **后端** `server/`：Rust + Axum，数据层使用 SQLite（sea-orm / sqlx）。服务名 `cms-server`，默认端口 **8088**。
- **前端** `web/`：React + Vite + HeroUI v3 + TanStack Router。开发端口 **5188**，通过 Vite 代理把 `/api` 转发到后端 8088。
- **文档** `docs/`：项目说明文档。

## 目录结构

```
server/   后端源码（Rust / Axum）
web/      前端源码（React / Vite）
docs/     文档
```

## 本地运行

```bash
# 后端
cd server
cargo build            # 或 --release
./target/debug/cms-server.exe   # 配套 cms_live.db

# 前端
cd web
pnpm install
pnpm dev                # http://localhost:5188
```

> 前端经 Vite 代理访问 `http://127.0.0.1:8088/api`，请先启动后端。

## 一键启动（开箱即用）

本仓库已附带 `web/node_modules` 与预编译的 `web/dist`，并内置一键脚本（位于 `zb/rust/` 根目录）：

| 脚本 | 用途 |
|---|---|
| `start.cmd` | 一键拉起全栈：`:8081` libSQL 模拟器 + `:8088` cms-server（同时托管 `web/dist` 前端）。首次运行自动安装前端依赖、构建 `web/dist`，无预编译后端时自动 `cargo build`。重跑安全（已监听则跳过）。`start.cmd /nobuild` 仅运行、不构建。 |
| `dev.cmd`  | 开发模式：`:8081` + `:8088` + `:5188` Vite 开发服务器（HMR，`/api` 代理到 8088）。 |
| `stop.cmd` | 一键停止上述后台窗口与 cms-server 进程。 |

> 后端首次运行需要本机具备 `cargo` + MSVC 工具链；`build_sections.cmd` 已把构建目录改为当前 `server/tgt_build4`（修复原 `F:/project/admin` 旧路径）。

## 左步旅游 H5 移动版 + P1 兼容层（2026-11-06 移植）

按 `docs/移植可行性评估与计划_2026-11-06.html` 的 P1「兼容层先行」落地，把 `zbmap-mini` 小程序功能移植为 H5 移动版，后端由 **Rust（Axum）** 提供。

| 部分 | 位置 | 说明 |
|---|---|---|
| 兼容层 | `server/src/zuobu.rs` | 挂 `/zb/api/web/**`，裸 JSON 出参、双命名字段、`markerList`/`polyline` 保持 JSON 字符串；零新增依赖、不改 `db.rs`/`resources.rs`，可整体移除回滚 |
| 数据源 | `server/data/zuobu.json` | `docs/地图数据.json` 的副本（61 POI / 6 频道 / 3 游线 / 15 栏目 / 67 映射）；可用 `ZUOBU_DATA` 覆盖 |
| 附件兼容 | `/file/api/download/**` | 图片/缩略图返回确定性占位 SVG（原始附件未导出），音频返回 404 |
| H5 前端 | `mobile/` | 零构建静态页，由 cms-server 挂到 `/h5/`；可用 `H5_DIR` 覆盖 |
| 底图 | `mobile/assets/zuobu-map.jpg` | 景区官方手绘导览图，POI 按实测经纬度线性投影（复用 2D 导览图配准参数） |

**访问**：启动后打开 `http://127.0.0.1:8088/h5/`（H5 也可直接用静态服务器单独托管，此时自动回退 `mobile/data/zuobu.json` 离线数据）。

**单文件版**：先 `python mobile/build_assets.py` 生成图片副本，再 `python mobile/build_standalone.py` 生成 `mobile/standalone.html`（CSS/JS/数据/底图/164 张压缩配图全内联，约 10 MB）。双击即可打开、无需服务器与后端，适合预览面板、演示与离线分发；改完 `app.js`/`app.css`/数据/底图/图标后按下方三脚本顺序重跑即可。站内链接采用**显式点击委派**（不依赖 `hashchange`），在 iframe 沙箱与 `file://` 下也能点动。

**图片显示**：`build_assets.py` 把 `zbfiles` 中数据集引用的 164 张图（39 张富文本大图 + 125 张封面）压成 `mobile/assets/files/*.jpg`（219 MB → 6.19 MB），并生成 `mobile/data/inline-images.js` 供单文件版内联。H5 的图片走三级回退：**本地压缩副本/内联图 → Rust 后端原图 → 内置占位图**，不再用 `onerror="display:none"` 把加载失败的正文配图直接藏掉。富文本里的 `/api/file/download/...` 会统一规范化后寻址。

**小程序图标**：`python mobile/build_icons.py` 把 `zbmap-mini/images/` 的 **119 张 PNG / 1.3 MB** 全量复制到 `mobile/assets/icons/`，生成 `data/icon-manifest.json`（引用计数 / 活跃状态 / 尺寸 / 首页可见标记 / 两套宫格设计 / H5 落点）与 `data/inline-icons.js`（单文件版内联）。构建顺序：`build_assets.py → build_icons.py → build_standalone.py`。

首页图标的**精确口径**：真正可见 19 张（主页面 13 + tabBar 6）；`images/` 里并存两套宫格设计——A 套 `home/` 126×126 扁平青绿是小程序源码实际引用的，B 套根目录 123×123 彩色插画全库 0 引用、由项目方逐条指定语义，H5 当前用 B 套（A 套保留 `*_mini` / `logo_home` 键可切回）。Logo `漫游左步.png` 放在「逛左步 / EXPLORE」区块标题位，8 宫格图标 32×32、Logo 高 28px。详见 `docs/首页图标精确对账_2026-11-06.html` 与 `docs/小程序图标移植报告_2026-11-06.html`。

**视觉层**：`mobile/app.css` 末尾追加获奖级覆盖层（宣纸噪点 + 水田等高线、宋体/等宽双字体系统、赤陶印章、stagger 动效、微交互、暗色模式、桌面展台、`prefers-reduced-motion`），纯追加不改动已验证规则，可整段删除回滚；保留 `[hidden]{display:none !important}` 契约。JS 未执行时 `index.html` 的内联 SVG 仍作降级。

**推荐游线轮播**：首页「路线推荐」区块由横向滚动改为单张轮播（`app.js` 的 `initCarousel()` + `app.css` 的 `.carousel*`）：自动播放 4.8s、左右箭头、指示点、`n / 总数` 计数、手势拖拽、键盘方向键、悬停/切页暂停、`prefers-reduced-motion` 下不自动播放；卡片可点进线路详情。`#/routes` 列表页仍用原 `.rcard` 样式，不受影响。拖拽需 `draggable="false"` + `-webkit-user-drag:none` + 阻止 `dragstart`，否则浏览器原生链接拖拽会打断 pointer 事件序列。

**已移植功能**：首页（6 宫格/推荐游线/热门景点/资讯）、手绘导览地图（56 个有效 POI 图钉、3 条游线描线、频道筛选、拖拽/双指/按钮缩放、点击弹卡）、景点列表与搜索、景点详情（中英讲解切换）、游线列表与详情、资讯栏目、我的（数据源切换与状态）。底部 3 tab 对齐小程序。

**资源接入（2026-11-06 更新）**：`F:/project/zb/zbfiles` 是生产 `/files` 附件卷（1013 文件 / 2.0 GB）。Rust 兼容层的 `/file/api/download/**` 已改为**原目录直读真实文件**，支持 256/512 动态缩略图（带缓存）、mp3 讲解、mp4 视频，未命中回退占位 SVG、目录穿越返回 400；H5 景点详情的「语音讲解」可真实播放并随中英切换换轨。对账结果 208/210（99%）与音频 44/44（100%），详见 `docs/zbfiles资源对账报告_2026-11-06.html`。可用 `ZUOBU_FILES` 覆盖附件根目录。

**仍缺 / 未实现**（不造假数据，均已在页面标注）：33 篇文章正文未导出（显示「待补录」）；2 个栏目图标物理文件缺失；5 个景点无有效坐标（已从地图剔除）；预约链路在小程序端本就未打通，本版不实现。地图为自有手绘示意导览，不提供精确定位与导航。离线单文件版不含音频二进制，会提示「离线版不含音频」。

## 后端脚本（`server/`）

| 脚本 | 用途 |
|---|---|
| `server/build_sections.cmd` | 重编译 cms-server（热缓存 `tgt_build4` 增量）并重启 8088（经 `start_turso.cmd`） |
| `server/start_turso.cmd`    | 本地 Turso 模式入口：先起 `:8081` 模拟器，再起 `:8088` 后端（配置来自 `server/.env`） |
| `server/start_sqlite.cmd`   | 纯本地 SQLite 回退：用 `DOTENV_PATH` 跳过 `.env`，忽略 `TURSO_URL` |
| `server/run_turso_local.cmd` / `run_cms_turso.cmd` | 内部辅助：分别前台运行 8081 / 8088 |
| `server/unlock_login.cmd`   | 清除登录锁定（账户 owner/editor/viewer，密码 demo1234） |

## P2：左步旅游领域数据落库（2026-11-06）

- **迁移** `0019_zuobu_domain`（追加在 `MIGRATIONS` 末尾）：建 `zb_marker / zb_channel / zb_route / zb_category / zb_marker_category / zb_article_category / zb_scenic_config / zb_reservation / zb_reservation_rule / zb_booking`，统一带 `id TEXT / tenant_id / created_at / updated_at` 四列以适配通用资源网关。
- **ETL** `db::seed_zuobu()`：启动时 `zb_marker` 判空即灌，数据源为编译期嵌入的 `server/data/zuobu.json`；已导入后运营改动不会被覆盖。ETL 紧跟 `run_migrations` 执行（不能放在 `bootstrap` 末尾，那里有「users 非空即 return」的短路）。
- **网关** `resources.rs` 白名单新增 `zb-markers / zb-channels / zb-routes / zb-categories`，权限码 `zuobu.*` 已在 `perm.rs` 与 `web/src/config/permissions.ts` 镜像（Owner 通配 `*`，Editor 全量可维护）。
- **闭环** `zuobu.rs` 主数据源改为 DB（3 秒 TTL 缓存），JSON 仅作兜底；`dataset_from_db()` 把表读成同构 Value 后复用 P1 的视图逻辑，契约一行未改。管理台通过 `/api/zb-markers` 改数据 → 约 3 秒后 `/zb/api/web/**` 与 H5 生效。
- 验证：`0019` 已应用；ETL 61/6/3/15/24/43/1 行；8 个契约端点数量全对；PUT 改名 3.6s 生效、POST 新建 62 条、恢复 61 条；`cargo build`/`test` 与前端 `tsc + vite build` 均通过。
- 已知限制：网关新建记录 id 为 uuid，兼容层映射为稳定负 id（P3 统一 DTO 时收敛）；`PUT` 只更新 body 中出现的列，编辑 POI 时需带上 `channelId` 等要保留的字段；33 篇文章正文仍待从 prod 库导出。

## 数据库迁移

建表与补列走 `server/src/db.rs` 中 `MIGRATIONS` 版本化迁移，由 `_migrations`
表记录已应用版本，启动时判重跳过。**已发布的 version 只追加、不修改**；
新增 schema 变更在列表末尾追加新版本即可。运行库（`*.db`）不入库，
空库首次启动自动建表并写入演示种子。
