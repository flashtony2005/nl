# zzty 后台：结构与接口

> 2026-11-09 重构。前端 `rust/admin`，后端 `rust/server`，数据 `cms.db`（本地 SQLite）/ Turso。
> 旧「左步旅游」导览后台整体退役。

## 一、启动

```bash
# 后端（含前端静态托管），cwd 必须是 F:/project/zzty/rust/server
cd F:/project/zzty/rust/server
PORT=8099 DOTENV_PATH=__no_dotenv__ \
  STATIC_DIR=F:/project/zzty/rust/admin/dist \
  CONTENT_DIR=./content \
  JWT_SECRET=zzty-dev-jwt-secret-0123456789abcdef0123 \
  ZZTY_ADMIN_TOKEN=dev-token \
  ./target/debug/cms-server.exe

# 前端改动后
cd F:/project/zzty/rust/admin && npx vite build   # 产物落到 admin/dist，刷新即可生效
```

- `8088` 被 `F:/project/zb` 的遗留实例占用，`8099` 只是联调临时端口；别用默认端口直接跑 exe。
- `DOTENV_PATH=__no_dotenv__` 指向不存在的文件 → 整份 `.env` 跳过，避免 `.env` 里 `EXTRA_PORTS=5188` 撞遗留实例导致启动 panic。
- `CONTENT_DIR=./content` 挂 `content/images/*`（小程序 UI 图标），不设则 `/content/**` 取不到。
- `ZZTY_ADMIN_TOKEN=dev-token` 供管理端脚本写接口用，与 `X-Admin-Token` 对齐。
- `JWT_SECRET` 不设会启用进程级随机密钥：重启后所有人需重新登录（本地开发可以，生产必须设）。
- `STATIC_DIR` 不设默认 `./dist-app`；开发直接指到 `rust/admin/dist`。

## 二、页面

| 路由 | 作用 | 数据来源 |
|---|---|---|
| `/zzty/overview` | 内容规模 + 三项数据健康度 | `GET /manage/overview` |
| `/zzty/content` | 11 个业务域的内容增删改 | `GET /{kind}`、`GET/POST/DELETE /{kind}/{id}` |
| `/zzty/categories` | 7 个分类维度的分类维护 | `GET /manage/categories` 等 |
| `/zzty/fields` | `field_def` 一览，可改标签/说明/必填 | `GET /schema`、`PUT /fields/{kind}/{key}` |
| `/zzty/dict` | 系统码表（只读） | `GET /dict`、`/dict/{code}` |
| `/team/*`、`/settings` | 成员、角色、审计、企业设置（沿用） | 旧接口 |
| `/home` | 重定向到 `/zzty/overview` | — |

**页面里没有任何业务字段名。** 表单控件、标签、必填、下拉候选全部来自 `/schema/{kind}`；
新增业务域只需往 `field_def` 加行，前端零改动。

## 三、接口（前缀 `/zb/api/v2`）

### 读

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/kinds` | 业务域白名单 |
| GET | `/{kind}` | 列表。`?kinds=a,b` 跨域、`?category=scope:code` 分类、`?kw=` 搜索、`?all=1` 含草稿、`?limit=` |
| GET | `/{kind}/{id}` | 详情（含 `categories`、`relations.venues`、`relations.specs`） |
| GET | `/categories/{scope}` | 某维度分类，`?all=1` 含停用 |
| GET | `/attachments/{owner}` | 某条内容的附件，`?table=zzabImage` 按原表名 |
| GET | `/schema` / `/schema/{kind}` | 字段元数据 |
| GET | `/fields/{kind}` | 某域字段行（管理端表格） |
| GET | `/dict` / `/dict/{code}` | 码表 |
| GET | `/manage/overview` | 概览 + 健康度明细 |
| GET | `/manage/categories` | 全部分类（带 `refs` 引用数） |

### 写（需凭据）

凭据二选一：`X-Admin-Token: <ZZTY_ADMIN_TOKEN>`，或 `Authorization: Bearer <JWT>`（角色 owner / editor）。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/{kind}/{id}` | 新建或更新。`id` 是 `{kind}_` 之后的部分；新建用 `n{ts}` |
| DELETE | `/{kind}/{id}` | 删除 |
| POST | `/manage/categories` | 新建分类，id 自动为 `{scope}_{code}`；重复 409 |
| PUT | `/manage/categories/{id}` | 改名称/图标/封面/父级/排序/启停（只改传入字段） |
| DELETE | `/manage/categories/{id}` | 删除；被内容引用时 409 并给出引用数 |
| POST | `/manage/attachments` | 挂附件 `{ownerId,url,legacyTable,kind}` |
| DELETE | `/manage/attachments/{id}` | 删附件 |
| PUT | `/manage/relations/{from}` | 整体替换关联 `{relation:"venue",toIds:[...]}` |
| PUT | `/fields/{kind}/{key}` | 改标签/说明/必填/排序（不能改 `store`、`field_key`） |
| POST | `/fields/seed?force=1` | 从随包种子重种元数据 |

### 写入口的清洗规则

`POST /{kind}/{id}` 的请求体会被 `schema::plan_write` 过滤：

- `store=column` → 落到 `articles` 对应列（`title`/`cover`→`featured_image`/`price` 分/`lat`/`lng`…）
- `store=ext` → 进 `ext_json`，且只允许元数据声明过的键
- `store=category` → 写 `article_category`，由 `optionsRef` 决定落哪个维度
- `store=derived` → 拒绝写入（`categoryName`、`validCoord` 读时计算）
- 未声明的键 → 丢弃，并在响应 `droppedFields` 里回传

## 四、数据模型

```text
articles           内容主表：kind 定类型，10 个跨域列承接筛选/搜索/排序
category           分类：scope = 分类维度（kcyylx / kclb / sytpsplx / …）
article_category   内容↔分类，is_primary 唯一
article_relation   内容↔内容，relation=venue 承接场地引用
attachment         内容附件，legacy_table 保留 zzabImage 等原值
dictionary         系统码表（只读）
field_def          ext_json 的说明书：一行一个字段，store 决定落库位置
```

## 五、本次修掉的两个真问题

### 1. Service Worker 缓存了业务接口

`public/sw.js` 只把 `/api/*` 加入「不缓存」白名单，而业务接口前缀是 `/zb/api/v2`。
结果：后台保存成功、列表仍显示上一版数据，看起来像写入失败。

修法三层：
- `sw.js` 白名单加 `/zb/`、`/file/`，缓存版本升到 `cms-pwa-v2`（install 后旧缓存由 activate 清掉）；
- 后端 `static_cache.rs` 对 `/zb/api/`、`/file/api/` 显式返回 `Cache-Control: no-store`；
- 前端保存后 `invalidateQueries` 已在，不需要额外处理。

### 2. 弹窗遮罩只盖住内容区

`MainLayout` 里有 `transform`（framer-motion），`position: fixed` 会相对它定位，
导致遮罩不覆盖侧栏、弹窗被内容区裁剪。三个弹窗改为 `createPortal(..., document.body)`。

## 六、死路由清理

`main.rs` 原本注册了 60+ 条指向已删除表的路由（members / comments / newsletter /
subscriptions / points / wechat_pay / templates / graphql / seo / public_forms /
oauth / webhooks / attribution / stats / i18n / automation / agent），访问即 500。

现在只保留：`/healthz`、`/api/auth/*`、`/api/user/me`、`/api/api-keys/*`、
`/api/{table}` 网关（articles / media / category / article_category）、`/api/team/*`、
`/api/admin/audit`、`/api/upload`、`/uploads`、`/zb/api/v2`、`/file/api/download`、SPA 兜底。

⚠ 2026-11-10 更新：旧 CMS 兼容层已整体下线 —— `/zb/api/web/**`、`/h5/**`、
`/t/**`、`/api/zuobu/config` 路由全部移除，会员 / 媒体库 / zuobu 导览 / stats /
模板站代码已删除。`/zb/api/` 下未知路径现在返回 404 JSON，不再有 v1 兼容层服务 H5 / 旧客户端。

被删路由现在返回 404（`/api/admin/stats` 会被 `{table}/{id}` 网关兜住返回 401，
属正常鉴权拒绝）。

> 未做：模块文件仍在 `src/` 下（只摘了路由），编译期会有 dead_code 警告。
> 物理删除涉及 scheduler / state 的交叉引用，等小程序端切到 v2 后再单独做。

## 七、验收脚本

`rust/admin/scripts/` 下两个一次性脚本（依赖本机 chromium-1200）：

- `ui-check.mjs`：5 个新页面渲染 + 控制台报错收集，截图到 `backups/ui-*.png`
- `ui-edit-check.mjs`：新建 → 保存 → 列表可见 → 切 tab 复核 → 删除清理，全链路

两者都用自签 JWT 注入登录态，并 mock `/api/user/me`（本地没有可用密码）。
