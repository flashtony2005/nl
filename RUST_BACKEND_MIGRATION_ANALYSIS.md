# 用 Rust 改造为 zzty-mini 小程序后台 · 分析与实施方案

> 核验日期：2026-11-09 ｜ 方式：全仓只读勘察（未修改任何现有文件）
> 范围：`zzty-mini/`（小程序）、`webapp/main/`（管理端）、`*-service/` + `main-app/`（Java 后台）、`rust/`（Rust 原型）、`deployment/`、`README.md`

---

## 0. 一句话结论

**Rust 原型不是「半成品的小程序后台」，而是「另一套完整 CMS（coucouya/crm_admin）+ 一层面向老导览小程序的兼容层」。**

`rust/server/src/zuobu.rs` 挂的 `/zb/api/web/**` 只有 16 个端点，服务的是「左步旅游地图导览」老契约（channels / markers / routers / article），**恰好对应 zzty-mini 里那 12 个「遗留接口」**；而 zzty-mini 真正在用的 21 个业务接口（`zzaaList` / `zzabList` / `zzab/{id}` / `getDict` / `getFileList` / `getHotCourse` 等）在 `rust/server/src/` 下全局检索 **`zzaa|zzab|...|zzak|getDict|getFileList|getHotCourse|jscode2session` 零命中**。

所以改造的本质不是「把小程序 baseURL 指向 Rust」，而是：**在 Rust 里补建一套面向现有 MySQL `zzty` 库的 C 端只读 API + 附件服务 + 微信登录**，并让 Java 管理端继续写库。这样零数据迁移、零双写、可按路径灰度切流、随时回滚。

---

## 1. 三方现状对照（可核验事实）

| 维度 | 现有 Java 后台（生产） | zzty-mini（要服务的小程序） | rust/（原型） |
|---|---|---|---|
| 技术栈 | Spring Boot 3.0.5 / Java 17 / Undertow，单 jar `main-app.jar` | 原生微信小程序（appid `wxb0697333f9553ba9`） | Axum 0.8 + SeaORM 2.0 **SQLite/Turso** + JWT/Argon2，约 25,000 行 Rust |
| 端口 | 8080 | 固定 `https://zhenzhutiyu.com/`（`config/config.js:9-23`，dev/trial/release 四分支全指向生产域名） | 8088（`.env.example:18`） |
| 数据库 | MySQL 8，主库 `zzty`（`datasource.yml:22/33/44`），约 31 张表 | — | `server/cms.db`（SQLite，1.7 MB），25 个版本化迁移（`db.rs:43`），表为 `articles/users/.../content_types` |
| 数据模型 | 12 张业务表 `zzaa`~`zzak` + `zzab_spec` + 5 张 `*_zzah` 关联表；字段名 `zzXX01..16`；另有 `user/authority/permission/menu/dictionary/file` 等 | 按 `zzXX*` 编号字段直接读，如 `res.zzab11`、`res.zzag06` | CMS 内容模型（`articles` 等）+ `zb_*` 导览表；`0023` 删除 `zb_marker/zb_route`，`0024` 删除三张预约表 |
| 认证 | 自建 OAuth2 授权服务器 + JWT + DB 动态 RBAC；`/api/web/**` 全 permitAll（`ZbServiceSecurityConfiguration.java:21`） | **无 token**，`utils/request.js:36` 仅 `content-type`；`wx.login` 后 appsecret 硬编码在前端直连微信（`pages/my/my.js:64-86`） | 账号密码 JWT + RBAC + API Key（`zbpat_*`）；`/zb/api/web/**` 匿名可读；**无微信 code2session / openid** |
| 小程序接口 | `/api/web/**`（`WebResource.java:33`，22 个 GET），经 `UrlRewriteFilterConfig` 前缀剥离对外为 `/zb/api/web/**` | 33 个接口定义（`api/api.js`）：**21 个现行** + **12 个遗留** | `/zb/api/web` 16 个端点（`zuobu.rs:1126-1144`），全是遗留契约 |
| 附件 | `/api/file/download/**` + `thumb/{128,256,512,768,1024}/`，落 `/files` 卷，`file` 表存元数据 | `api/file/download/{path}`、`thumb/512/`、`thumb/1024/`；后端返回 Windows 反斜杠路径，前端 `.replace(/\\/g,'/')` | 只挂 `/file/api/download/**`（`main.rs:371`），直读 `F:/project/zb/zbfiles`，仅支持 `thumb/256|512` |
| 管理端 | `zb/api/{entity}/*` CRUD + `system/api/*` + OAuth2 | — | `/api/{table}` 通用网关，出参 `{ok,data}` 包装 |
| 支付 | 无 | 未使用 `wx.requestPayment` | 微信支付 **v3 Native 扫码**（`wechat_pay.rs`），非小程序 JSAPI；另有 Stripe 订阅 |
| 健康检查 | `GET /management/health`（K8s liveness，`app.yaml:74-79`） | — | 只有 `GET /healthz`（`main.rs:213`） |

### 关键结构事实

- Java 侧**不是微服务**：只有 `main-app` 打可执行 jar，`@ComponentScan("com.infosys.cloud")` 扫描全部 7 个模块；Feign 客户端被 `main-app/client/*Impl` 本地 Bean 覆盖。nginx 的 11 个前缀指向同一个 8080。
- Java 侧**有黑盒**：`/oauth2/*`、`/workflow/api/*`、部分文件端点来自私有 Maven 包 `com.infosys:infosys-*`（仓库内无源码）；**0 个 SQL 迁移脚本**（`ddl-auto: none` + `liquibase.enabled: false`），schema 由外部维护。
- Rust 侧 CMS 能力很完整（GraphQL、AI、订阅、评论、CLI/MCP、审计、限流），但**和「珍珠体育」业务无关**；`zuobu.rs` 是 2026-11-06 才追加的 P1 兼容层，数据来自 `server/data/zuobu.json`（61 POI / 6 频道 / 3 游线）。
- 小程序侧：预约是**假提交**（6 个详情页 `bookSite()` 只有 Toast）；`pages/reservation/*` 为 mock/空壳；无写接口、无支付、无订阅消息需求。

---

## 2. 差距清单（按阻塞程度排序）

| # | 差距 | 证据 | 影响 |
|---|---|---|---|
| 1 | **21 个现行 C 端接口在 Rust 里完全没有** | `rust/server/src` 全局检索 `zzaa..zzak` 零命中；`api/api.js:101-167` | 直接切 baseURL → 首页/场地/课程等主页面全白屏。这是头号阻塞 |
| 2 | **数据库不兼容** | `Cargo.toml:13` 仅 `sqlx-sqlite`；Java 用 MySQL `zzty` 且 schema 无脚本 | Rust 读不到 `zzaa~zzak`；必须先 dump 生产 schema |
| 3 | **响应契约必须裸 JSON，不能套 CMS 包装** | `utils/request.js:45` 直接 `resolve(res1.data)`；CMS 主 API 是 `{ok,data}`（`BACKEND_API.md:5`） | 新接口必须放进兼容层 Router，不能复用 `/api/{table}` 网关 |
| 4 | **详情 DTO 形状不统一** | `zzab/{id}` → `{zzab, specList, zzahMapList}`；`zzac/{id}`/`zzad/{id}` → 包装对象；`zzag/zzah/zzai/zzaj/zzak/zzaf/zzae` → 裸实体 | 逐接口对拍，不能统一写一个 `Json<T>` |
| 5 | **附件前缀不一致** | 小程序 `/api/file/download/**`；Rust 挂 `/file/api/download/**`（`main.rs:371`）；管理端还有 `file/api/download/` | 所有图片/视频/富文本配图 404 |
| 6 | **缩略图规格缺失** | 小程序用 `thumb/512`、`thumb/1024`；`zuobu.rs:1009` 只认 `256/512` | `filethumb512path()` 拼出的 1024 图失效 |
| 7 | **appsecret 前端硬编码（安全漏洞）** | `pages/my/my.js:66`、`pages/Forward/index.js:226/366` | 与后台选型无关，但借改造必须修：改为服务端 code2session |
| 8 | **健康检查路径不匹配** | Java `/management/health`；Rust `/healthz` | 若整体替换 Java，K8s liveness 会判死 |
| 9 | 12 个遗留接口数据口径不同 | Rust `zuobu.json`（导览数据）vs Java 侧无实现 | 切到 Rust 后地图/文章页反而能显示，但需运营确认数据是否为现行版本 |
| 10 | 管理端 OAuth2 协议不兼容 | 前端依赖私有 `react-infosys`，授权码 + refresh + `browser/browser`（`oauth2-config.ts:3-24`）；Rust `oauth.rs` 是**出站**第三方 OAuth | 全量替换 Java 的最大障碍；建议管理端不动 |
| 11 | 权限模型不同 | Java DB 动态 URL 权限；Rust 静态角色矩阵 | 管理端迁移需重建权限映射 |
| 12 | 图片路径 Windows 反斜杠 | `pages/index/index.js:85-98` 做替换；`zuobu.rs:960 safe_rel` 的穿越防护 | Rust 需先规范化路径再 `safe_rel` |

---

## 3. 三条路线与推荐

| 路线 | 做法 | 优点 | 代价 / 风险 | 结论 |
|---|---|---|---|---|
| **A. Rust 直连 MySQL，只接管 C 端（推荐）** | Java 保留管理端继续写库；Rust 新增 MySQL 只读连接池 + `/zb/api/web/**` 业务接口 + 附件；nginx 只对这两类路径切流 | 零数据迁移、零双写、无同步延迟、按 location 灰度、删两行配置即可回滚；Java 私有黑盒完全绕开 | Rust 进程同时连 SQLite（CMS）与 MySQL（业务），需管两个连接池 | ✅ 首选 |
| B. 全量迁到 Rust + SQLite/Turso | 把 31 张表与全部原生 SQL 迁到 SQLite，重写 OAuth2 授权服务器、动态权限、工作流、文件元数据 | 彻底下线 Java，单一技术栈 | 需反编译私有 `infosys-*` 拿端点台账；改写 `react-infosys` 登录协议；~60 处硬编码 SQL 逐条移植；schema 无脚本可依 | ❌ 除非确定长期废掉 Java，否则不划算 |
| C. 只做只读镜像 | Rust 定时从 MySQL 同步数据到自己的 SQLite，仅服务 C 端 | 不动 MySQL 连接 | 引入同步延迟与一致性问题；小程序无写需求但运营改数据要等同步；多一套调度 | ⚠️ 仅在「不允许 Rust 连生产库」时考虑 |

**推荐 A 的核心理由**：小程序是纯只读、全匿名、无写操作（预约是假提交），因此 Rust 只需读；Java 管理端负责写。两者共享同一个 MySQL 库和 `/files` 卷即可天然一致，不产生双写。

---

## 4. 推荐路线 A · 分阶段实施

### 阶段 0：前置（必须先做，否则后面全是猜）

1. 从生产 MySQL `zzty` **dump 完整 schema**（仓库内 0 个 SQL 脚本）：12 张 `zz*` 主表 + `zzab_spec` + 5 张 `*_zzah` + `dictionary` + `file`，记录列类型（`datetime`/`decimal` 会影响 JSON 序列化）。
2. 建立**接口契约台账**：把 `api/api.js` 33 个接口逐个记录「路径 / 方法 / 参数 / 响应形状 / 调用页面」，用 Java 后台现有响应抓一批样本作为 golden case。
3. 写一个**对拍脚本**：同一请求分别打 Java 8080 与 Rust 8088，逐字段 diff（含 `null` vs 缺省、数字精度、日期格式、数组顺序）。这是切换的唯一验收依据。
4. 确认 `/files` 卷在 Rust 部署环境可挂载（Java prod 为 `/files`，Rust 现用 `ZUOBU_FILES` 指向 `F:/project/zb/zbfiles`）。

### 阶段 1：Rust 具备读 MySQL 的能力

| 文件 | 改动 |
|---|---|
| `rust/server/Cargo.toml` | 增加 MySQL 驱动。建议直接加 `sqlx`（`mysql` + `runtime-tokio-native-tls` + `chrono`），版本与 `Cargo.lock` 中 SeaORM 传递依赖对齐；**不要**给 12 张表建 SeaORM Entity（12×16 列强类型收益极低），用 `Row` → `serde_json::Map` 直通，保留 `zzXX01..16` 原字段名 |
| `rust/server/.env.example` / `.env` | 新增 `ZZTY_DATABASE_URL`、`ZBFILES_DIR`、`WX_APPID`、`WX_SECRET`；`ZZTY_DATABASE_URL` 只读账号 |
| 新建 `rust/server/src/zzty/` | `mod.rs`（`MySqlPool` + 连接初始化）、`web_api.rs`（21 个 handler）、`dto.rs`（详情 DTO 组装）、`dict.rs`、`files.rs` |
| `rust/server/src/main.rs:370` | `.nest_service("/zb/api/web", zuobu::router(...))` 改为 `zuobu::router(...).merge(zzty::router(...))`（两者都是 `Router<()>`，可直接合并），**保留 zuobu 的 16 个端点不动** |

### 阶段 2：补齐 21 个现行接口（核心工作量）

| 组 | 接口（前缀均为 `/zb/api/web`） | Rust 实现要点 |
|---|---|---|
| 列表（9 个） | `zzaaList/{limit}`、`zzahList/{limit}`、`zzaeList/{limit}`、`zzagList/{limit}`、`zzabList/{zzab02}/{zzab03}`、`zzacList/{limit}`、`zzadList/{limit}`、`zzakList/{zzak02}`、`getHotCourse` | 裸数组 `Vec<Map>`；查询串 `zzaa03/zzah02/zzab04/zzac03/...` 作为可选过滤；`limit` 按 Java 实际行为对齐（Java `zzahList` 其实**未使用** `limit`，`WebResource.java:327-332` → 需按样本对拍决定） |
| 详情（10 个） | `zzab/{id}`、`zzac/{id}`、`zzad/{id}`、`zzaf/{id}`、`zzae/{id}`、`zzag/{id}`、`zzah/{id}`、`zzai/{id}`、`zzaj/{id}`、`zzak/{id}` | 按 4 类形状分别组装：`zzab` 带 `specList`+`zzahMapList`；`zzac` 带关联；`zzad` 包一层 `{zzad}`；其余裸实体。关联查 `zzab_spec` 与 5 张 `*_zzah` |
| 字典 | `getDict/{code}` | `select * from dictionary where catalog_code=?` 裸数组；注意字典组件额外传 `?all=true`（`dictionary-text.js:64-88`），Java 未处理，Rust 需兼容；`kcyylx/kclb/jxlx/xcx_cdyylx` 等 code 要能查到 |
| 附件列表 | `getFileList/{table}/{id}` | 裸数组；9 组 `{table}Video/{table}Image` 映射到 `file` 表的 `table_name/table_id/type` |
| 遗留（12 个） | `channels`、`channel/{id}`、`channel/{id}/markers`、`markers`、`marker/{id}`、`routers`、`router/{id}`、`router/{id}/markers`、`markerCategoryMapping/{id}`、`articleCategoryMapping/{id}`、`article/{id}`、`searchMarkers`(POST) | **Rust 已实现**（`zuobu.rs`），无需重写；但需运营确认 `zuobu.json` 是否即现行生产数据；`searchMarkers` 的 `keyword` body 已支持（`zuobu.rs:865-871`） |

> 契约红线：所有新 handler 返回 `Json(Value)` / 裸数组，**绝不**走 CMS 的 `{ok,data}` 包装；错误保持与 Java 一致（404 返回体、空数组而非 `null`）。

### 阶段 3：附件与静态资源对齐

- `main.rs:371` 增加别名：`.nest_service("/api/file/download", zuobu::file_router())`，与 `/file/api/download` 并存。
- `zuobu.rs:1009` 的缩略图规格从 `(256,512)` 扩到 `(128,256,512,768,1024)`，对齐 `FileOperationResource.java:147`。
- `zuobu.rs:960 safe_rel` 之前先做 `\` → `/` 规范化（Java 返回 Windows 反斜杠路径），并保留目录穿越 400。
- 富文本里的 `/api/file/download/` 由小程序前端自行替换（`pages/course/detail.js:75-76`），Rust 只需保证该路径能命中。
- 音频/视频保持 `Range` 206 行为（Java 支持 mp4 Range；Rust `raw_file` 需补 Range 处理）。

### 阶段 4：微信登录服务端化（修安全漏洞）

1. 新增 `POST /zb/api/web/wxLogin {code}`：Rust 用 `reqwest`（已在依赖中）调 `api.weixin.qq.com/sns/jscode2session`，appid/secret 只存服务端；返回自有 JWT，`openid` 可落 Rust 自己的 `cms.db` 新表（**不碰 Java 的 `user` 表**，保持 Rust 只读 MySQL）。
2. 改小程序：`pages/my/my.js:64-86` 与 `pages/Forward/index.js:224-246/365-382` 删除硬编码 secret，改调新接口；`app.js:15-19` 的空 `wx.login` 可一并接上。
3. `utils/request.js` 视需要加 `Authorization`（当前 21 个接口匿名，可不强制）。
4. Java 侧 `/api/web/jscode2session`（`WebResource.java:105-116`）只是返回拼好的 URL 字符串、未真正发请求，不要作为参照实现。

> 注：小程序当前**不需要微信支付**（无 `requestPayment`）。Rust 已有的是 Native 扫码支付，若将来要做小程序支付，需另实现 JSAPI 下单 + 签名 + 回调，属于新需求。

### 阶段 5：灰度切流（按路径，不整体替换）

现有 nginx 规则（`README.md:86`、`deployment/kubernetes/test/nginx.yaml:29-32`）把 11 个前缀全部转 Java 8080。**不要整段改**，只插入两条更精确的 location：

```
location ^~ /zb/api/web/      { proxy_pass http://rust-backend:8088; }
location ^~ /api/file/download/ { proxy_pass http://rust-backend:8088; }
# 其余 location ~ ^/(api|management|oauth2|v3|uaa|system|workflow|file|dev|zb|login) 仍指向 Java 8080
```

- 管理端 `zb/api/{entity}/*`、`system/api/*`、`oauth2/*` 全部继续走 Java → 无需重写 OAuth2 与动态权限。
- 回滚 = 删掉这两条 location。
- 灰度顺序：先只切 `/zb/api/web/health` 之类低风险路径 → 再切 12 个遗留接口（Rust 已有）→ 最后切 21 个业务接口。
- 若将来要整体下线 Java：补 `GET /management/health` 别名（`main.rs:213` 旁）、把 Rust 监听改为 8080、并实现 OAuth2 授权码端点或用网关代发 token。

### 阶段 6：管理端迁移（可选，暂不建议）

若确需替换 Java，需额外：实现 OAuth2 授权码 + refresh（`/oauth2/authorize|token|jwks`，客户端 `browser/browser`，access 30min / refresh 120min）、`system/api/account` 会话、`zb/api/{entity}` 的 `PUT/DELETE/list`、11 个实体的分页协议（现由私有 `react-infosys` 封装，仓库内无源码，需抓包确认）、文件上传写 `file` 表、工作流与代码生成。**这是另一个量级的项目，建议单独立项。**

---

## 5. 验收清单

- [ ] 33 个接口对拍脚本全绿（字段、类型、数组顺序、null 行为一致）
- [ ] 首页 / 场地 / 课程 / 赛事 / 研学 / 培训 / 搭子 / 企业 / 商品 / 视频号 / 停车券 11 类页面在 Rust 下渲染正常
- [ ] 图片、512 与 1024 缩略图、富文本配图、视频/音频均可加载
- [ ] 地图导览 12 个遗留接口有数据且与运营口径一致
- [ ] 小程序登录不再出现 appsecret，openid/token 流程可用
- [ ] nginx 两条 location 可独立开/关，回滚演练通过
- [ ] Rust 侧 MySQL 使用只读账号；`/zb/api/web/**` 匿名可访问，写接口不可达
- [ ] 压测：列表接口在 Rust 下的 P99 不劣于 Java（注意 `zuobu.rs` 的 3 秒 TTL 缓存对业务接口是否需要）

---

## 6. 风险与未确认项（不臆测）

1. **生产 schema 未知**：仓库 0 个 SQL 脚本，`ddl-auto: none`；必须 dump 后才能写查询。
2. **私有 `com.infosys:infosys-*` 黑盒**：`/oauth2/*`、`/workflow/api/*`、分页协议无源码；路线 A 绕开了它们，路线 B 必须反编译。
3. **响应样本缺失**：`limit` 语义、DTO 字段名（如 `zzahMapList` 的实际键）、空值行为只能靠抓生产响应对拍确定。
4. **12 个遗留接口的数据真源**：`zuobu.json` 来自 2026-11-06 导览数据导出，是否等同现行生产地图数据，未确认。
5. **附件卷路径**：Rust 现指向 `F:/project/zb/zbfiles`，生产为 `/files`；部署时需确认挂载与文件命名规则一致。
6. **SeaORM 2.0 与 sqlx 版本对齐**：新增 MySQL 依赖前先核对 `Cargo.lock`，避免同一 sqlx 多版本冲突。
7. **小程序前端本身的技术债**：dev/体验/正式全打生产域名（`config/config.js:12-22`）、`thumb512` 实际指向 1024、6 处预约假提交、若干引用不存在目录的死代码 —— 借改造一并清理更划算。
8. **CI 标签不一致**：`.gitlab-ci.yml:90` `SERVICE_NAME=zzty` vs `app.yaml` `app: zbadmin`，部署 Rust 时需重新确认 K8s 清单。

---

## 附：核心证据文件索引

| 主题 | 路径 |
|---|---|
| Rust 兼容层 16 端点 / 附件路由 | `rust/server/src/zuobu.rs:1126-1152`、`:1006-1050`、`:960` |
| Rust 路由挂载 | `rust/server/src/main.rs:213`、`:370-371`、`:410-421` |
| Rust 依赖与迁移 | `rust/server/Cargo.toml:7-34`、`rust/server/src/db.rs:43`、`:1000-1022` |
| Rust 原型定位与 P1/P2 说明 | `rust/README.md:47-96`、`rust/docs/BACKEND_API.md:1-30` |
| 小程序 33 接口 / 配置 / 请求层 | `zzty-mini/api/api.js`、`zzty-mini/config/config.js`、`zzty-mini/utils/request.js` |
| 小程序登录漏洞 | `zzty-mini/pages/my/my.js:64-86`、`zzty-mini/app.js:15-19` |
| Java 公开接口 / 放行规则 / 前缀剥离 | `zzty-service/.../WebResource.java:33,105-386`、`ZbServiceSecurityConfiguration.java:21`、`main-app/.../UrlRewriteFilterConfig.java:18-29` |
| Java 数据库与附件 | `main-app/src/main/resources/config/datasource.yml`、`file-service.yml` |
| 部署与探针 | `deployment/kubernetes/test/nginx.yaml:29-32`、`app.yaml:74-79`、`README.md:86` |
