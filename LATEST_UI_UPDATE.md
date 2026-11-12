# 最新 UI 更新核查报告

> 核验时间：2026-11-10 14:36（GMT+8）
> 输入：`D:\Backup\Downloads\真珠体育20261110\20261110\`
> - 代码 `zzty-main\zzty-main`（983 个文件，全部 2026-08-03 时间戳）
> - 资源 `files`（785 个文件 / 1.2 GB，2026-11-10 10:16–10:28）
> - 数据 `zzty.sql`（35 MB，Navicat 导出时间 2026-11-10 10:13:51，源库 14.22.81.32 真珠体育）
>
> **本次只读分析，未导入任何数据、未拷贝任何资源、未改动业务代码。**
> 随后 15:00 按「最小改动」执行了同步，实际改动与验收见第七节。

---

## 一、结论先行

**这份「最新代码」没有带来任何 UI 代码更新；真正的最新 UI 变化全部在数据和图片资源层。**

| 层 | 结论 |
|---|---|
| 代码 | 代码包 = 本仓库 `git HEAD`（2026-08-03 快照），与重构前基线逐字节一致；小程序的 WXSS、图片、组件模板 **零差异** |
| 数据 | `zzty.sql`（11/10）中 `zzaa` 展示位 25 条，与本地 `cms.db` 的 21 条 **图片 UUID 几乎全部不同** |
| 资源 | 线上新图在 `files` 里 100% 可找到（首页展示位 21/21），本地 `zbfiles` 只有 4/349 命中 |

也就是说：**线上小程序界面变了，不是因为改了代码，而是运营换了首页的图标/轮播/卡片图，并新增了几条展示位。** 要让本地界面变成线上最新样子，需要同步的是「展示位数据 + 图片文件」，不是代码。

---

## 二、代码核验（可复现）

对 `zzty-mini` 441 个文件做规范化比较（忽略 CRLF / BOM）：

| 结果 | 数量 | 说明 |
|---|---|---|
| 完全相同 | 390 | 含 **全部 WXSS**、全部 `images/`、全部组件模板、`app.wxss` |
| 内容不同 | 51 | 28 个 js + 20 个 wxml + 3 个 json，**全部是 v2 重构时我们自己改过的文件** |
| 仅新代码有 | 0 | 没有任何新增页面 / 组件 / 图片 |
| 仅当前有 | 4 | `.gitignore`、`utils/dto.js`、`utils/rich.js`、`utils/session.js`（v2 新增） |

抽样把新代码与 `git HEAD` 对比，`README.md`、`build.gradle`、`package.json`、`webapp/main/package.json`、`zzty-mini/app.json`、`app.wxss`、`pages/index/index.wxml`、`pages/my/my.wxml`、`config/config.js`、`api/api.js` 全部**逐字节相同**。

> 判断依据：如果线上真改过 UI，样式表几乎必然跟着变；这里 0 个 WXSS 变化，所以 51 个差异只能是我们自己重构造成的。

---

## 三、真正的 UI 更新：首页展示位（`zzaa`）

线上 25 条 / 本地 21 条。按 `(slotType, 标题)` 精确对照：

### 3.1 换了图的 19 条（新图全部在 `files` 里 ✓）

| slot | 位置 | 标题 | 本地旧图 | 线上新图 |
|---|---|---|---|---|
| 01 | 轮播 1 | 公司详情 | `b1d90fb0-….jpg` ❌ 404 | `b870c7d1-….jpg` ✓ |
| 01 | 轮播 2 | 首页轮播图2 | `fd06f7b5-….jpg` | `427945e5-….jpg` ✓ |
| 01 | 轮播 3 | 首页轮播图3 | `6e0b7200-….jpg` | `26872feb-….jpg` ✓ |
| 02 | 圆形入口 | 网球培训 / 匹克球培训 / 体能训练 / 农场研学 / 团建活动 / 找搭子 / 体育用品 / 赛事活动 | 8 张旧 png | 8 张新 png ✓ |
| 03 | 卡片 | 赛事招商 | `c3e8befb-….jpg` | `379babb2-….jpg` ✓ |
| 04 | 卡片 | 体育用品帖图 | `5442eb8f-….jpg` | `fa52ac12-….jpg` ✓ |
| 06/07/08 | 卡片 | 课程预约 / 场地预约 / 场地建设 | 3 张旧 jpg | 3 张新 jpg ✓ |
| 09 | tab | 停车券 | `80a178e2-….png` | `95295874-….jpeg` ✓ |
| 10 | 电话 | 打搭子联系电话 | 本地无图 | `95c588ef-….jpg` ✓ |
| 05 | 视频 | 真珠体育首页视频 | `9a56bd13-….jpg` | 线上改为无图（纯视频位） |

### 3.2 线上新增、本地没有的 6 条

| slot | 标题 | 新图 | files |
|---|---|---|---|
| 01 | 首页轮播图5 | `61ac301b-….jpg` | ✓ |
| 01 | 真珠体育用品 | `85b665e9-….jpg` | ✓ |
| 11 | 视频号教学贴图 | `bff7a31d-….jpg` | ✓ |
| 05 | 真珠体育航拍 | 无图（视频位） | — |
| 05 | 真珠体育视频 | 无图（视频位） | — |
| 05 | 大学生网球赛事 | 无图（视频位） | — |

### 3.3 本地残留、线上已删的 2 条

- `slot 01 首页轮播图4`（`home_slot_6`）
- `slot 11 视频号教学入口`（`home_slot_23`，线上已改名「视频号教学贴图」）

### 3.4 顺带能修掉的已知问题

`verify_mini_v2.py` 里唯一那条红（`home_slot_3` 封面三档 404），根因是本地引用了线上已废弃的 `b1d90fb0-….jpg`；线上新图 `b870c7d1-….jpg` 就在 `files/Upload/Picture/zzaa/` 里，且带 `_thumb_1024` 档位。**同步后该红项自动消失**，不需要重新上传素材。

---

## 四、UI 覆盖范围差异（线上完整版 vs 当前重构版）

`app.json`：线上 **35 页** / 当前 **21 页**；tabBar 四项完全一致；线上多一个 `plugins.routePlan`（腾讯位置服务路线规划插件）。

当前摘掉、线上仍存在的 14 个页面：

| 分组 | 页面 | 标题 / 用途 |
|---|---|---|
| 地图导航 | `pages/map/map`、`pages/service/index`、`pages/map/instruction/instruction` | 地图、说明（含音频讲解 / 中英切换 / 导航） |
| 路线景点 | `pages/index/marker/markerlist`、`pages/index/router/router`、`pages/index/routerdetail/routerdetail` | 景点、推荐路线、路线详情 |
| 资讯 | `pages/article/article`、`pages/article/artdetail`、`pages/category/article` | 通知公告列表 / 详情 / 分类 |
| 预约 | `pages/reservation/reservation`、`pages/reservation/rvadd` | 预约日历（带表单：姓名/手机/人数）、预约登记 |
| 其它 | `pages/partner/activity`（web-view）、`pages/company/index`、`pages/res` | 活动外链、公司简介、占位页 |

WXML 结构层面，线上比当前重构版多出的元素（都是我们重构时删掉的，不是线上新增）：

| 元素 | 涉及页面 | 说明 |
|---|---|---|
| `<rich-text>` | 12 个详情页 | 富文本正文展示 |
| `<dictionary-text>` | 10 个页面 | 字典码表转中文文案 |
| 赛事活动区块 `section-header / section-more / goEventList` | 首页 | 首页底部赛事入口 |
| 会员中心订单列表（状态标签、项目卡片、`upImg` 头像） | `pages/my/my` | 我们重做成了简洁版 |
| `course-desc ellipsis-2` | 课程列表 | 课程描述两行省略 |
| 开放时间区块 `time-block / 开放时间` | 场地详情 | 营业时间展示 |

---

## 五、资源层核查

| 项 | 线上最新 | 当前本地 |
|---|---|---|
| 文件数 / 体积 | 785 / 1.2 GB | 44 / 19 MB |
| 目录 | `Upload/Picture/{article,marker,zzaa,zzab,zzac,zzad,zzae,zzaf,zzag,zzah,zzak}` + 顶层 `zzab/zzabImage/zzabVideo/...` | 仅按 44 个引用从线上按需拉取 |
| `zzaa` 展示位图 | 21 张，全部命中 | 旧 UUID 命中 0 |
| 缩略图档位 | 自带 `_thumb_256 / _thumb_512 / _thumb_1024`（展示位多为 1024 档） | 后端运行时生成 |

路径统计：

- `zzty.sql` 中共出现 **349** 个业务图片路径，`files` 命中 **149**（43%，其余是历史/富文本里的旧引用），当前 `zbfiles` 只命中 **4**。
- 当前 `cms.db` v2 接口共引用 **79** 个路径，其中 **70 个是旧引用**（线上已换图），仅 **9 个**与线上最新数据重合。
- 本地 35 个 404 路径（如 `zzab/1781752178919.jpg`、`b1d90fb0-….jpg`）在最新 `files` 里**也找不到**，属于历史脏引用；`files` 里的短时间戳图是更新的一批（`1783495xxx` 起）。

> 风险提醒：本次只读分析。若后续要同步，只能按 `zzaa` 白名单 + 当前 v2 实际引用的 kind 逐条导入，**不要整库导入** —— 用户一开始就强调过「不要混入别的数据」；`zzai/zzaj` 等非业务表和历史展示位不在当前七表模型里。

---

## 六、建议的下一步（待确认，未执行）

1. **最小改动拿到线上最新 UI**：按 `zzaa` 25 条重建 `home_slot`（只导展示位，不动其它业务域），并把 21 张新图从 `files/Upload/Picture/zzaa/` 拷到 `rust/server/zbfiles/Upload/Picture/zzaa/`。预计首页立刻变成线上最新样子，同时消掉 `home_slot_3` 的 404。
2. **补齐其它业务域图片**：按 v2 各 kind 的 `cover/gallery/attachments` 引用，从 `files` 里按 UUID 或时间戳匹配，只拷命中的文件；能补齐的优先，补不了的（35 个历史脏引用）单独列清单。
3. **UI 元素是否补回**：第四节那 14 个页面和 `rich-text / dictionary-text` 是线上完整功能。是否补，取决于产品上还要不要地图导航、公告、预约日历 —— 这属于功能范围决策，不建议直接把旧页面塞回 v2。
4. **14 个额外页面当前用的是 `/zb/api/web/**` 旧接口**，后端已下线，直接放回去会全 404；必须先用 `field_def` 建模才能接 v2。

---

## 七、执行记录（2026-11-10 15:00，最小改动同步）

> 第一~六节是 14:36 的只读核查；本节是随后实际执行的改动。
> **全程未改任何 Rust / 小程序源码**，只改了 `cms.db` 的数据行和资源文件。

### 7.1 改了什么

| 层 | 改动 | 范围 |
|---|---|---|
| 首页 UI | 按 `zzaa` 主键对齐成线上 25 条：20 条更新（含全部换图、标题、排序、`video/link/openMode`）、5 条新增、1 条删除（`home_slot_6` 首页轮播图4）；`article_category` 同步 25 行 | 只动 `kind='home_slot'` |
| 其它业务域 | 按 `(legacy_table, legacy_id)` **精确对齐**的 5 条封面换成线上最新图：`study_1` / `teambuilding_1` / `buddy_4` / `venue_1` / `tutorial_3`。不改标题、价格、正文、分类，不新增记录 | 5 行 `UPDATE` |
| 资源 | 从 `files` 拷 186 个文件 / 249.5 MB 到 `zbfiles`（含首页 4 个视频位 mp4，约 78 MB）；目录布局对齐 `zuobu.rs::resolve_file` | `zbfiles` 44 → 230 个文件 / 19 MB → 269 MB |

统一脚本：`scripts/sync_latest_ui.py`（默认 dry-run，`--apply` 才写）。执行前备份了数据库与整个 `zbfiles`。

### 7.2 验收结果

| 检查 | 结果 |
|---|---|
| `verify_mini_v2.py` | **95 项 / 0 问题**（此前 91/1，`home_slot_3` 的 404 已消失） |
| `verify_mini_project.py` / `verify_mini_imports.py` / `verify_mini_dto.js` | 222/0、133/0、18/0 |
| `GET /zb/api/v2/home_slot` | 25 条；`01`×5、`02`×8、`03/04/06/07/08/09/10/11` 各 1、`05`×4；`video/openMode` 字段齐全 |
| 首页 4 个视频位 | `file/api/download/Upload/Video/zzaa/*.mp4` 全部 200 |
| 图片三档 | `home_slot / course / venue / study / teambuilding / gear / event` 原图 + 512 + 1024 全 ✓ |
| 真实渲染 | 开发者工具 Ctrl+B 重新编译后，首页轮播换成线上新图（奖杯柜），8 个圆形入口全部换成新图标，课程/场地/场地建设三张卡片出图；截图 `backups/crop-ui-screen-sim.png` |

### 7.3 其它业务域图片：补到什么程度

- 线上快照里能被引用到的 194 个图片/视频路径已全部落盘，v2 引用路径 82 个中 **50 个可访问**（原先 44 个）。
- 仍有 **32 个 404**，全部是历史脏引用，分布：`zzac` 9 / `zzab` 6 / `zzai` 4 / `zzae` 3 / `zzaf` 3 / `zzad` 2 / `zzag` 2 / `zzah` 2 / `article` 1。
- 三条补齐路径都验证过，**都走不通**：
  1. 线上 `https://zhenzhutiyu.com/file/api/download/**` 对这 32 个路径全部返回 `image/jpeg` 但 **0 字节**；
  2. 最新 `files` 快照里连同名文件都搜不到（按文件名全库索引，命中 0）；
  3. 按 `(业务表, 附件名)` 对齐线上 `file` 表命中 0，按 `(业务表, 主键)` 也基本对不上。
- **根因不是缺资源，是数据**：本地其它业务域大多是早期 seed 的测试数据（`course_1`「课程名称11」、`course_2`「1」、`buddy_1..17`「333」、`event_1`「标题名称12121」），而线上 `zzab` 有 17 门课程、`zzah` 有 4 个场地，主键完全不同。这些假数据引用的图片线上早已删除。
- 要彻底消掉这 32 个 404，只能「按线上业务表全量重建其它业务域数据」或人工重传素材 —— 会引入新记录，超出本次「最小改动 + 不混入别的数据」的边界，故未执行。

### 7.4 回滚

- 数据库：`backups/cms.db.20261110-150050.bak`（SQLite 在线备份，后端进程当时在跑）
- 资源：`backups/zbfiles-20261110-150050/`（同步前的 44 个文件）
- 脚本可反复执行：`python scripts/sync_latest_ui.py --apply` 是幂等的（相同文件按大小跳过）。
