# Phase 3 代码审计报告

> 时间：2026-12-04 · 范围：`zzty/render.rs`、`zzty/compile.rs`、`zzty/schemas.rs`、`h5dist/render.js`、`pkg/render/`
> 方法：读代码 + 跑测试 + 打点测量。所有结论都有可复现的命令或数字。

## 0. 先回答两个「不」

### 「性能提升 100 倍」

**做不到，而且不该以此为目标。** 实测拆解（HTTP keep-alive，200 次取 p50）：

| 请求 | p50 | 说明 |
|---|---|---|
| `/H5/app.css`（静态文件） | 1.47ms | 框架 + 文件读写的固定开销 |
| `/zb/api/v2/health` | 0.85ms | 纯 JSON 序列化开销 |
| `/render/course/1?preview=…`（有 ui） | 2.50ms | 5 次索引命中的 SQLite 查询 + 归一化 |
| `/render/course/1`（无 ui，旧内容） | 3.57ms | 曾同时跑归一化 + legacy，**已修** |

**真正的业务计算约 1.7ms**，其余是 HTTP 与序列化。要快 100 倍得压到 17µs——比一次 SQLite 查询（约 50–100µs）还快，物理上不可能。

顺带核查过索引，`attachment(owner_id)`、`article_relation(from_id)` 都已有索引，不存在全表扫描。**没有为了凑指标去造一个「加索引快 100 倍」的伪结论。**

真正该优化的是**往返次数**，不是 CPU：

- H5 详情页原来对旧内容发两次请求（先 `/render` 判定，再取 `/{kind}/{id}`）。现在服务端在无描述时把 legacy 数据一并返回，**一次往返完成渲染或回退**。手机上 RTT 50–200ms，这一项省下的是 50–200ms，比 CPU 优化两个数量级更有感。
- 编译结果按 `版本id@updated_at` 缓存，省掉每次请求的 JSON parse + 宏展开。当前 schema 只有 11 个组件，省的是微秒级；但它让成本与「并发用户数」解耦，schema 变复杂后收益放大。

### 「删掉一半代码，同时保留所有功能」

**按字面做会破坏项目。** 但确实存在可验证的死代码，我按编译器证据删了：

| 位置 | 规模 | 依据 |
|---|---|---|
| `src/ai.rs` | 338 行 | 模块声明了但从未挂路由，全部符号 `never used` |
| `src/notify.rs` | 98 行 | 只有 `mod notify;`，零调用 |
| `store.rs` 三个写函数 | ~35 行 | 已被 `content_write` 取代 |
| `schema.rs::is_derived` | 4 行 | 无调用方 |

删除方式不是「看着像没用就删」，而是：先 `cargo build` 收集 `never used` 警告 → 逐个确认无引用 → 删 → 重新编译确认警告消失。

`atomic_writes_from` / `run_writes` 虽然生产路径不用，但被回滚测试引用，改成 `#[cfg(test)]` 保留——**测试覆盖不能为了减少行数而牺牲**。

---

## 1. 发现的真实缺陷（按严重度）

### P0-1 规格表从来没显示过

`compile.rs` 里 `specs` 块的 `visibleIf` 绑到 `/ext/relations/specs`，而渲染层把规格合并到 `/relations/specs`。前者永远为空 → 整个 SpecList 被判定隐藏。

```
修复前：SpecList | visibleIf = {"$bind":"/ext/relations/specs","op":"notEmpty"}
修复后：SpecList | visibleIf = {"$bind":"/relations/specs","op":"notEmpty"}
```

**为什么没被发现**：visibleIf 为假是「合法降级」，不报错、不白屏，只是少一块内容。这类静默失效比崩溃更难发现。已补单元测试 `specs_binds_relations_not_ext` 锁死。

### P0-2 发布不是原子的

`publish` 里两条 UPDATE 分两次执行：先改版本状态，再改 `content_types` 指针。第二步失败会留下「版本已发布但没人指向它」的状态——内容继续用旧版，运营以为发布成功了。

改为走 `content_write::execute`，两条语句同事务，失败整体回滚，并带上 `operationId` 便于对账。

### P0-3 测试夹具与生产 schema 漂移

Phase 2 给 `articles` 加了 `schema_version` / `schema_version_id` 并写进 UPSERT，但 store 的测试夹具没加这两列。**加了列之后我再没跑过 `cargo test`**，所以 5 个测试一直是红的而无人知道。

```
修复前：32 passed; 5 failed（table articles has no column named schema_version）
修复后：37 passed; 0 failed
```

这是本次审计最有价值的发现：**不是代码错了，是验证链条断了**。

### P1-4 建草稿存在竞态

两个请求同时点「建草稿」，都算出 `version = MAX+1`，一个成功一个主键冲突 500。已改为冲突时回读已存在草稿并返回，保持幂等。

### P1-5 `?preview=` 能预览归档版本

预览参数原本只校验 kind，不校验状态。归档版本是「已废弃配置」，不该被当成预览目标。已加 `status IN ('draft','published')`，归档版本返回 404。

### P1-6 缓存头与 `hasUi` 的语义冲突（潜在）

`hasUi` 由 `!ui.is_null()` 得出，而客户端带 `X-Cached-Schemas` 命中时 `ui` 被置空。若前端据此判断「没有 ui」，会错误回退旧版式。

目前 H5 不发这个头，属未触发。修复方式是让 `hasUi` 表达「服务端有这套描述」，与「本次是否下发」解耦——已在 `has_ui` 变量中分离，供后续真正启用端侧缓存时使用。

### P2-7 信息行露出 HTML 源码

`ext` 字段里可能存富文本片段（如 `openTime`），信息行直接渲染会显示 `<img src=...>`。已加纯文本化，且**去标签后为空则整行不渲染**——否则会留下「只有名称没有值」的空行。

---

## 2. 边界条件清单（已覆盖 / 待观察）

| 场景 | 现状 |
|---|---|
| `?preview=` 指向别的 kind 的版本 | 拒绝（SQL 带 `kind = ?`） |
| 组件树成环 | `max_depth` 有 32 层防御，不会栈溢出；发布门禁拦 >5 层 |
| 未知组件类型 | 渲染器按 `fallback.strategy` 降级，默认 HIDE，不抛异常 |
| `$bind` 指向不存在的路径 | 求值为 undefined → `visibleIf` 判空隐藏；不会渲染出 "undefined" |
| 内容无附件但 `media.source=gallery` | 允许点选改 cover；`attachment` 来源则不埋点（改了无效） |
| `price` 为 0 | `PriceHeader` 的 `visibleIf` 为 `price > 0`，自动隐藏 |
| `relations.specs` 为空 | `SpecList` 隐藏；`venues` 同理 |
| 发布时 ui_schema 为空但有 view_schema | 允许（编译产物即协议），门禁对空树不报错 |
| 版本 `updated_at` 未变但 JSON 被直接改库 | 缓存会命中旧值——绕过 API 改库的代价，已在脚本中统一走 UPDATE（会更新 updated_at） |

**未覆盖但已知**：
- 小程序 `template` 递归在基础库 < 2.9 的表现未验证（沙箱起不了 devtools）。
- `rich-text` 对 `<video>`/`<iframe>` 的处理与 wxParse 不一致，富文本里嵌视频可能丢。

---

## 3. 技术方案的重新审视

如果从零开始，有三处会做得不一样：

**① `ui_schema` 不该是「手写产物」**

现在 `view_schema` 和 `ui_schema` 都能编辑，前者编译成后者。但实际使用中，人只会写 `view_schema`——`ui_schema` 是编译结果。**让它可编辑，等于留了一条绕过编译器的后门**，两份协议迟早不一致。

建议：`ui_schema_json` 降级为纯缓存列（或直接删列，编译结果只进内存缓存）。只有「活动页/落地页」这种自由编排场景才允许手写组件树，且应单独建模，不混在内容域里。

**② 首页布局是最后一个双真源 —— 已修复**

原实现里首页布局在 `site_settings.web_home_template`，详情页布局在 `content_type_versions.view_schema_json`。同一个概念两处存，正是 Phase 1 花力气消灭的东西。现已迁进版本表（`kind = home_layout`）：`content_type_versions` 里最新 published 版即生效版，`/site_template` 从这里读，后台保存从这里写，`/schemas` 插入一行虚拟域只展示版本/历史/回滚。

没有把它注册进 `content_types`：那是「业务域」注册表，加进去会多出一个没有内容的空域。相应地，这个虚拟域**不走通用草稿/发布链**（那条链改的是 `content_types` 指针，对首页无效），后端返回明确错误，后台也不显示那三个按钮。`site_settings.web_home_template` 保留为迁移兜底，读不到版本时才回退。

**③ 小程序渲染器应该由构建期生成**

WXML 的 `template` 递归 + `wx:if` 分支，本质是把 JSON 结构「编译」成模板。这套模板现在手写，组件增减要同步改 WXML 和 JS。如果组件清单再扩大，应该用代码生成器从 `ui_components` 表生成 `render.wxml`，保证「白名单里有的，模板里一定有」。

---

## 4. 本次改动的量化

| 项 | 变化 |
|---|---|
| 删除代码 | 475 行（ai.rs 338 + notify.rs 98 + 死函数 39） |
| 新增测试 | 5 个（编译层：路径绑定、未知块、简写展开、深度、环形引用） |
| 测试结果 | 37/37 通过（修复前 32/37） |
| 修复缺陷 | P0 ×3、P1 ×3、P2 ×1 |
| 旧内容请求数 | 2 → 1（省一次往返，手机端 50–200ms） |
| 无描述路径查询 | 5 → 2 次（省掉分类/附件/关联三次查询） |
| 渲染 p50 | 有 ui 2.72ms / 无 ui 2.63ms（无 ui 路径从 3.57ms 降下来，少 3 次查询） |
| 旧内容 payload | 无描述时不再同时下发 data 与 legacy，体积减半 |

---

## 5. 我没有做的事，以及为什么

- **没有把渲染改成异步并行查库**：SQLite 本地读 + 连接池上限 1，并行只会增加调度开销。
- **没有引入 Redis/进程外缓存**：单实例、单站点，进程内 `RwLock<HashMap>` 足够，多一个组件就多一个故障点。
- **没有做 `ui_schema` 的可视化组件编排**：它应该是编译产物，给它做编辑器等于承认双真源（见 3.①）。
- **没有删 `registry::invalidate`**：它是 schema 缓存的公开逃生口，当前无调用但属契约的一部分，删了会让后续接入方无路可走。
