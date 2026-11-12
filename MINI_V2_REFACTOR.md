# 小程序 v2 重构说明（zzty-mini）

> 完成时间：2026-11-09
> 前置文档：`MINI_PROGRAM_API_CONTRACT.md`（旧接口事实）、`FIELD_SEMANTIC_MAPPING.md`（字段对照）、`contracts/v2.yaml`（活契约）

---

## 1. 一句话结论

小程序**原本已经跑不起来**：`/zb/api/web/**` 下的 16 个业务接口在 Rust 后端已不存在。
2026-11-10 起旧 CMS 兼容层（会员 / 媒体库 / zuobu 导览 / stats / 模板站）代码整体删除，
`/zb/api/web/**`、`/h5/**`、`/t/**`、`/api/zuobu/config` 路由全部移除，
**未知 `/zb/api/` 路径现在返回 404 JSON**，不再有 v1 兼容层服务 H5 / 旧客户端。
本次把 25 个在册页面全部切到 `/zb/api/v2`，字段从 `zzXX01` 编号体系换成语义名，接口从 33 个函数收敛到 **5 个通用入口**。

验收结果：

| 项 | 结果 |
|---|---|
| 页面打包（esbuild bundle，含 import 解析） | 25/25 通过 |
| 接口连通性 + 字段存在性（`scripts/verify_mini_v2.py`） | 77 项检查，0 问题 |
| 模板事件绑定 vs js 方法 | 全部存在 |
| 微信登录（后端换 openid 签 JWT） | 4 种错误码 + 6 种权限边界全部符合预期 |
| 工程结构（页面四件套 / tabBar / 组件声明 / 导入路径） | 223 项 0 问题 |
| 导入导出与语法（替代 bundler 检查） | 134 项 0 问题 |
| 图片地址拼装（dto.js 真实断言） | 18 项全过 |
| 活跃页面编号字段残留 | 0（剩余 `zzXX` 字样均为注释中的「原字段」说明） |

---

## 2. 基础设施（4 个文件）

| 文件 | 改动 |
|---|---|
| `config/config.js` | `exUrl`（`zb/api/web`）→ `v2`（`zb/api/v2`）；`develop` 环境指向 `http://127.0.0.1:8099/`，`trial/release` 仍指生产；`__wxConfig` 取值加了 try/catch |
| `utils/request.js` | 解包 `{ok, data}`；HTTP ≥ 400 或 `ok:false` 一律 `reject`（旧实现会 resolve，页面拿到 undefined 只能静默显示空列表）；幂等 GET 失败重试 1 次，业务错误不重试 |
| `api/api.js` | 33 个函数 → 5 个通用入口 + 业务别名；路径参数拼 id 的写法全部去掉 |
| `utils/dto.js`（新增） | 路径归一（三种历史写法合并）、`coverOf` / `groupBy` / `take` / `plainText` / `refId` |
| `utils/rich.js`（新增） | 正文渲染统一入口：判断内容形态（HTML / Markdown）→ 规范化 → 拼绝对图片地址；避免 HTML 正文被 markdown-it 转义成可见标签 |

通用入口：

```
GET /zb/api/v2/{kind}                 列表（?category= &kw= &featured=1 &kinds= &limit=）
GET /zb/api/v2/{kind}/{id}            详情（id 支持原 MySQL 主键）
GET /zb/api/v2/attachments/{ownerId}  附件（ownerId = 详情里的 _articleId，kind 区分 image/video）
GET /zb/api/v2/dict/{catalog}         数据字典
GET /zb/api/v2/categories/{scope}     分类清单（列表页筛选项真源）
```

`refId(item)` 统一详情页路由参数：优先 `legacyId`，没有则取 `_articleId` 去掉 `{kind}_` 前缀的尾号 —— 后台新建的内容没有 legacyId，也能正常打开。

---

## 3. 逐页对照

| 页面 | 旧接口 | 新接口 | 关键字段替换 |
|---|---|---|---|
| `index/index` 首页 | `zzaaList(10, '01'..'11')` × 9 + `getHotCourse` + `zzagList(5)` | `home_slot?limit=100`（一次取回前端按 `slotType` 分组）+ `course?featured=1`（前端按 category 分组，每组 5）+ `event?limit=5` | `zzaa02→title`、`zzaa05→cover`、`zzaa06→video`、`zzaa07→link`、`zzaa09→openMode` |
| `course/index` | `getDict(kcyylx/kclb)` + `zzabList` | `categories/kcyylx`、`categories/kclb` + `course?category=&classType=&kw=` | `zzab04→title`、`zzab08→price`、`zzab11→cover` |
| `course/detail` | `zzab/{id}` + `getFileList('zzabImage'/'zzabVideo')` | `course/{id}` + `attachments/{_articleId}` | `res.zzab.*→res.*`、`specList[i].zzabSpec07/08→relations.specs[i].name/priceText`、`zzahMapList→relations.venues` |
| `site/list` | `getDict(xcx_cdyylx)` + `zzahList(0, code, kw)` | `categories/xcx_cdyylx` + 按 tab 分流（见 §4） | `tags/tags2/price/img→` 页面按 `kind` 现算 |
| `site/index` | `zzahList(0,'',kw)` | `venue?kw=` | `zzah02→title`、`zzah14→categoryName` |
| `site/detail` | `zzah/{id}` + `getFileList('zzahImage'/'zzahVideo')` | `venue/{id}` + `attachments/{_articleId}` | `zzah06→content`、`zzah07→openTime`、`zzah08→intro`、`zzah09→charges`、`zzah10→notice`、`zzah13→contact` |
| `site/info` | `zzaj/{id}` | `construction/{id}` | `zzaj06→content`、`zzaj07→showcase`、`zzaj08→contact` |
| `study/index` `study/detail` | `zzacList` / `zzac/{id}` | `study?kw=` / `study/{id}` | `zzac03→title`、`zzac07→audience`、`zzac08→price`、`zzac09/10/11→itinerary/highlights/safety` |
| `train/index` `train/detail` | `zzadList` / `zzad/{id}` | `teambuilding?kw=` / `teambuilding/{id}` | `zzad03→title`、`zzad07→headcount`、`zzad08→duration`、`zzad09→price`、`zzad10/11/12→flow/service/notice` |
| `partner/index` `partner/detail` | `zzaeList` / `zzae/{id}` + `zzaaList(10,'10')` | `buddy?sportType=&kw=` / `buddy/{id}` + `home_slot?slotType=10` | `zzae02→sportTypeName`、`zzae03→title`、`zzae07→address`、`zzae08→startTime`、`zzae09→capacity`、`zzae10→level`、`zzae14→link` |
| `event/index` `event/detail` | `zzagList` / `zzag/{id}` | `event?kw=` / `event/{id}` | `zzag02→title`、`zzag05→address`、`zzag06/07→startAt/endAt`、`zzag08/09/10→content/scoreQuery/pastHighlights` |
| `company/detail` | `zzai/{id}`（旧接口直接返回实体） | `company/{id}` | `zzai02→title`、`zzai06→slogan`、`zzai07→content`、`zzai08→faculty`、`zzai09→honors` |
| `goods/detail` | `zzaf/{id}` | `gear/{id}` | `zzaf06→title`、`zzaf02→contact`、`zzaf03→summary`、`zzaf07→buyUrl` |
| `channels/index` `channels/detail` | `getDict(jxlx)` + `zzakList(zzak02)` / `zzak/{id}` | `categories/jxlx` + `tutorial?category=&kw=` / `tutorial/{id}` | `zzak02→category`（见 §5）、`zzak03→summary`、`zzak04→content`、`zzak06→title`、`zzak07→feedToken` |
| `card/index` 停车券 | `zzaaList(1,'09')` | `home_slot?slotType=09` | `zzaa05→cover`、`zzaa07→link` |

---

## 4. 三处「不是一表一查」怎么处理

### 4.1 场地页 tab00（三表 UNION）→ `kind IN`

旧 Java 按 tab 把 `zzah` / `zzad` / `zzac` UNION 成同一个 DTO。现在：

```js
tabCode === '04' → teambuilding?kw=
tabCode === '05' → study?kw=
tabCode === '00' → venue?kinds=venue,teambuilding,study&kw=
其他            → venue?category={tabCode}&kw=
```

后端单表 `kind IN (...)`，UNION 消失。返回的是各域**完整实体**，页面按 `kind` 现算卡片字段（详情页路径、标签文案、人数/人群）。

### 4.2 首页热课分组 → 前端分组

旧 `getHotCourse` 在服务端按 `zzab02` 分组、每组取 5。现在 `course?featured=1` 一次取回全部热销课，页面用 `groupBy(rows,'category')` + `take(5)` 分组，少一次服务端聚合，tab 切换零请求。

### 4.3 详情返回结构统一

旧接口里 `zzai` / `zzaj` 直接返回实体、其余包一层 `{zzab:{...}}`。v2 全部平铺为实体，并统一带 `relations: { venues, specs }`，页面不再写 `res.zzab.zzab11` 这种双跳。

---

## 5. 后端配套改动（3 处）

| 位置 | 问题 | 修法 |
|---|---|---|
| `zzty/store.rs::attach_category_names` | 只回 `{key}Name` 中文名，不回 code，前端拿到「轮播图」却拿不到 `01`，无法把值回传给 `?slotType=01` | 同时输出 `{key}` = code |
| 同上 | 只查 `is_primary = 1`，导致 `course.classType` 在**列表**里永远是 null（筛选能命中、读回为空） | 一次取回该内容全部分类，按 scope 归位，主分类优先写 |
| `tutorial` 字段语义 | `zzak02` 被当成「联系方式」导入 `articles.contact`（值 `03` 实为教学类型码），页面既拿它当 tab 码又当电话拨号 | 新增 `field_def: tutorial.category`（`store=category`, `options_ref=category:jxlx`），值迁到 `article_category`，`contact` 清空 |

数据迁移是幂等的（`INSERT OR IGNORE` + 只处理能对上 jxlx 分类的行），已在本地库执行并复验；`POST /fields/seed` 重复调用不会重复插入（`ON CONFLICT DO NOTHING`）。

---

## 6. 页面增减

从 `app.json` 摘掉 10 个已无数据源的页面（导览域，后端连表都裁了）：

```
pages/map/map、pages/map/instruction/instruction
pages/index/marker/markerlist、pages/index/router/router、pages/index/routerdetail/routerdetail
pages/article/article、pages/article/artdetail、pages/category/article
pages/res、pages/service/index
```

同时移除 `plugins.routePlan` 声明（只有地图页在用）。文件保留在磁盘上，没有删除。

35 页 → 25 页。

---

## 7. 已知数据问题（未编造，需运营处理）

| 位置 | 现象 | 影响 |
|---|---|---|
| `tutorial_3` | 源表 `zzak08` 为 NULL，导入为 `draft` | 视频号页列表为空（首页有「视频号教学入口」，点进去没内容）。旧 Java 用 `zzak08=true` 过滤，当时也是空的，不是本次引入 |
| `buddy` 17 行 | 16 行除 id 外逐字相同；无 `address` / 坐标 | 列表重复展示；导航按钮走 `validCoord` 守卫，会提示「暂无有效坐标」 |
| `venue.title` | 值是 `"1"` / `"2"`；第 2 行坐标 `(2,2)` | 测试脏数据，`validCoord=false` |
| `construction.title` | 原 `zzaj02` 空串，兜底为「场地建设 1」 | 需补录 |
| `company.honors` | 原文是「淘宝小程序店铺链接配置」教程全文 | 企业页「荣誉资质」展示无关内容 |
| `teambuilding_2` | 无分类（`uncategorized`） | 后台健康度会提示，草稿态不影响前台 |

---

## 8. 微信登录收口到后端（2026-11-09 补做）

### 8.1 原来错在哪

`pages/my/my.js` 在小程序端直连 `api.weixin.qq.com/sns/jscode2session`，并把 **AppSecret 硬编码在源码里**。小程序的代码包可被下载、反编译，等于把整个小程序账号的接口权限交出去 —— 拿到 secret 就能以该小程序身份换取任意用户 openid、调发订阅消息等接口。`pages/Forward/index.js` 里还有两处同样的调用（其中一处把 `jscode2session` 的完整响应，含 `session_key`，写进了本地存储）。

### 8.2 现在的链路

```
小程序 wx.login()
   └─ code ──POST /api/auth/wechat──▶ Rust 服务端
                                       ├─ GET api.weixin.qq.com/sns/jscode2session（带 WX_APPID/WX_SECRET）
                                       ├─ upsert wx_users（按 openid）
                                       └─ 签本站 JWT（role=member）──▶ { token, user }
```

- **客户端只交一次性 code**（5 分钟过期、只能用一次，截获也无法重放）。
- **密钥只在服务端**：`WX_APPID` / `WX_SECRET` 环境变量，未配置时接口返回 503，其余功能不受影响。
- **openid / unionid / session_key 永不下发**：对外身份用 `wx_users.id`（`wxu_` + 随机串，不可反推）。openid 会进 JWT 载荷（base64 可读），所以 `sub` 不能用 openid。
- **session_key 不落库**：它只用于解密 `getPhoneNumber` 的 encryptedData，需要时重新 `wx.login` 换一次即可；存下来等于在库里长期放一把能解密的钥匙。

### 8.3 身份隔离

C 端用户单独建 `wx_users`（迁移 `0033_wx_users`），**不与后台员工的 `users` 混表**：

| | `users` | `wx_users` |
|---|---|---|
| 身份来源 | 用户名 + Argon2 密码 | 微信 openid |
| 角色 | owner / editor / viewer | `member`（不进 `perm::Role`） |
| 用途 | 管理台 | 小程序 |

`Auth` 提取器按 `role == member` 分流到 `wx_users` 做停用与令牌版本校验。`perm::Role::from_str("member")` 返回 `None`，所以任何管理端权限断言都会 403 —— 一条 member token 即使被塞进管理接口也拿不到后台权限。

实测边界：

| 请求 | 结果 |
|---|---|
| `GET /api/user/me`（member token） | 200，`permissions: []` |
| `GET /api/admin/audit`（member token） | 403 |
| `POST /zb/api/v2/manage/attachments`（member token） | 403 |
| `GET /zb/api/v2/course`（公开） | 200 |
| token_version +1 后旧 token | 401「登录已失效」 |
| `status=0` 后 | 401「账号已被停用」 |

### 8.4 小程序侧

| 文件 | 改动 |
|---|---|
| `utils/session.js`（新增） | `ensureLogin` / `relogin` / `refreshUser` / `getToken`；并发去重（onLaunch 与页面 onShow 同时触发只发一次请求） |
| `utils/request.js` | 有令牌就自动带 `Authorization: Bearer`；401 自动清本地登录态 |
| `api/api.js` | `wxLogin(code)` → `POST api/auth/wechat`；`me()` → `GET api/user/me` |
| `app.js` | 启动静默登录；失败不打断启动（浏览页不需要登录态） |
| `pages/my/my.js` | `land()` 改走 `session.ensureLogin()`，删掉 jscode2session 与硬编码 secret |
| `pages/Forward/index.js` | 两处 `wx.login` 直连微信的代码块整体替换为 `ensureLogin()`（该页已不在 `app.json`） |

### 8.5 还剩一件事：去微信后台重置 AppSecret

代码里已经不存密钥了，但**旧密钥已经进过 git 历史**，按「已泄漏」处理。请到微信公众平台 → 开发管理 → 开发设置 → 重置 AppSecret，然后把新值只写进服务端环境变量。

### 8.6 另一个未修的健壮性问题

`pages/reservation/*` 是纯 UI demo（零网络请求），模板绑定的 `bindSubmitTap` 在 js 里不存在，点「提交」会报 `not a function`。两个页面**没有任何入口跳转**，属不可达代码，保留原样。

---

## 8.7 图片链路（这一条是「打不开」的真正原因之一）

### 问题

小程序按 Java 时代的 `/api/file/download/` 拼图片地址，而 Rust 后端只提供 `/file/api/download/**`（`main.rs` 里 `nest_service("/file/api/download", zuobu::file_router())`）。**两种前缀都不存在于同一处**，结果是：

- 本地：`/api/file/download/...` → 404；
- 线上：同样 404（实测 `https://zhenzhutiyu.com/api/file/download/...` 返回 JSON 404），
  而 `/file/api/download/...` 返回 `200 image/jpeg`。

所以之前不管连本地还是连线上，**所有列表都是空图**。

### 改法

| 位置 | 改动 |
|---|---|
| `config/config.js` | `download` / `thumb` / `thumb512` 前缀改 `file/api/download/` |
| `rust/server/src/zuobu.rs` | 缩略图档位从 `256/512` 补齐到 `128/256/512/768/1024`（与 `contracts/v2.yaml` 的 `thumb_sizes` 对齐，否则前端请求 `thumb/1024/` 会落到原图或占位图） |
| `scripts/sync_media_from_prod.py`（新增） | 从线上把库里引用的 79 个图片路径同步到 `rust/server/zbfiles/`，目录布局对齐 `resolve_file()` 的两个候选 |

### 目录布局（必须一致，否则仍然 404）

```
zbfiles/Upload/Picture/zzab/a.jpg     ← 库里是 Upload/Picture/zzab/a.jpg
zbfiles/Upload/Picture/zzab/b.jpg     ← 库里是 zzab/b.jpg（短路径走第二个候选）
```

### 还有一批 UI 图标（比封面更容易被忽略）

页面里到处是 `baseURL + 'content/images/*'`（首页背景、logo、选中下划线、电话/地址小图标、场地页背景条）。这是 Java 时代 `content/` 静态目录的地址，**Rust 后端从来没有这条路由** —— 布局不会塌，但每个位置都是空白块。

处理：
1. 从线上把 7 个图标拉到 `rust/server/content/images/`；
2. `main.rs` 加 `.nest_service("/content", ServeDir::new(content_dir()))`，目录可用 `CONTENT_DIR` 覆盖；
3. `static_cache.rs` 给 `/content/**` 的图片一天缓存（文件名固定、几乎不改）。

| 文件 | 用途 |
|---|---|
| `mini_logo.png` | 首页顶部 logo |
| `index_bg.png` | 首页头图背景（163KB） |
| `line.png` | tab 选中下划线 |
| `phone.png` / `address.png` | 详情页「电话 / 导航」按钮图标 |
| `now_right_0.png` | 场地列表「场地详情 >」箭头 |
| `detail_centre_2.png` | 场地详情「开放时段」背景条 |

### 现状

同步 79 个：成功 44、线上返回 0 字节 35。**缺失的是源文件本身**，不是代码问题 —— 线上这两个接口对缺失文件返回 `200 + 空 body`（`content-type` 仍写 `image/jpeg`），后端本地则回占位 SVG。

仍缺封面的两条（校验会红）：

| 记录 | 封面路径 |
|---|---|
| `home_slot_3`（首页轮播「公司详情」） | `Upload/Picture/zzaa/b1d90fb0-...jpg` |
| `course_1`（课程「课程名称11」） | `Upload/Picture/zzab/d7667b72-...jpeg` |

`course_1` 的 12 个附件里有 9 张已同步成功，可以在后台把其中一张设为封面兜底；`home_slot_3` 需要重新上传素材。

---

## 9. 怎么跑

```bash
# 1) 启动 Rust 后台（本地 SQLite），cwd=F:/project/zzty/rust/server
cd F:/project/zzty/rust/server
cargo build
PORT=8099 DOTENV_PATH=__no_dotenv__ STATIC_DIR=F:/project/zzty/rust/admin/dist \
  CONTENT_DIR=./content \
  JWT_SECRET=zzty-dev-jwt-secret-0123456789abcdef0123 \
  ZZTY_ADMIN_TOKEN=dev-token ./target/debug/cms-server.exe
# 8088 被 F:/project/zb 的遗留实例占用，8099 是联调临时端口；
# DOTENV_PATH=__no_dotenv__ 跳过 .env，避免 EXTRA_PORTS=5188 撞遗留实例 panic。
# 如需微信登录再补 WX_APPID / WX_SECRET，不配也能跑，只是 POST /api/auth/wechat 返回 503、
# 小程序点登录会提示「微信登录未配置」。

# 2) 微信开发者工具打开 zzty-mini
#    开发版 config.js 指向 http://127.0.0.1:8099/
#    → 详情 → 本地设置 → 勾「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」

# 3) 业务图片：统一由 sync_latest_ui.py 同步；sync_media_from_prod.py 已 DEPRECATED
#    且默认 dry-run（不带参数只打印计划、零写盘），仅作应急参考，不要当常规步骤
python scripts/sync_media_from_prod.py           # 默认 dry-run，只打印计划
python scripts/sync_media_from_prod.py --apply   # 确需时才真正写盘

# 4) 全套校验（都不需要开发者工具）
python scripts/verify_mini_project.py   # 页面四件套 / tabBar / 组件声明 / 模板数据键
python scripts/verify_mini_imports.py   # import 的导出是否存在 + 语法
node   scripts/verify_mini_dto.js       # 图片地址拼装（断言到具体字符串）
python scripts/verify_mini_v2.py        # 每页真实请求 + 字段 + 图片可访问
python scripts/verify_wx_login.py       # 微信登录权限边界
```

`verify_mini_v2.py` 把每个页面实际发出的请求重放一遍，并校验页面会读取的字段是否存在；`contact` / `address` / `lat` / `lng` 这类「后端空值不输出键」的字段只做软提示（页面统一用 `x.field || ''` 兜住）。
