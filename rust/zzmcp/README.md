# zzmcp / zzcli —— 让 AI 直接发布 zzty 内容

把「**查一下有没有 → 判断属于哪个业务域 → 生成合规草稿 → 发布 → 回读确认**」
做成一等公民，提供两个入口（CLI 与 MCP），共用同一套客户端、分类器与查询层：

```
        ┌────────────── 素材（标题 / 正文 / Markdown 文件）──────────────┐
        │                                                              │
   zzcli.py  (终端 / 脚本 / CI)                               zzmcp.py (MCP stdio)
        │                                                              │
        └───────────────┬──────────────────────────────────────────────┘
                        ▼
                  zzquery.py    查询层：跨域全文检索 / 分类维度 / 状态 / 时间 / 分页 / 查重 / 统计
                        │
                        ▼
                  classify.py   三层信号打分：关键词 → 组合搭配 → 结构信号
                        │        + 字典词干匹配（网球 → 网球课）
                        ▼
                  zzclient.py   /zb/api/v2：schema / categories / upsert / get
                        │        鉴权：X-Admin-Token 或 owner JWT（自动登录+续期）
                        ▼
               articles + article_category（kind 决定前台落到哪个页面）
```

## 为什么是规则分类，而不是再调一次大模型

调用方本身就是 AI，这里再套一层模型只会多一次幻觉，还多一次费用。
规则打分的好处是**可解释**：每个候选都带「标题命中『课程』+16.0」这种理由，
AI 与人拿到后可以直接复核、改判；同一个标题也不会今天判 `course` 明天判 `study`。

三层依据：

1. **关键词**（`classify.py::SIGNALS`）—— 人工维护的强/弱信号词，标题权重 ×2、摘要 ×1.4、正文 ×0.7。
2. **组合搭配**（`COMBOS`）—— 单说「网球」不足以定域，但「X 课程」「场地 + 预约」几乎只出现在一个域。
3. **结构信号** —— 有起止日期偏 event、有坐标/地址偏 venue、有 mp4 偏 tutorial。

判定门槛：最高分 < 3 或与次高分差距 < 55% 时**不硬猜**，返回 `kind=null` 与候选列表，
让调用方补信息或指定 `kind`。实测 15 条覆盖 12 个域 + 3 条歧义的样本：**15/15**

```
$ python zzcli.py classify --file samples/course-网球体验课.md
业务域  course / 课程预约   置信 0.71  分数 23.9
理由    正文命中「课程」+5.6; 标题命中「体验课」+14.0; 结构信号 has_price +1.5
分类    category=01 (网球课)  scope=kcyylx
必填缺口 无
```

## 快速开始

```bash
cd F:/project/zzty/rust/zzmcp

python zzcli.py whoami                     # 确认后端与凭据
python zzcli.py kinds                      # 12 个业务域
python zzcli.py schema course              # 字段契约（--all 看全部）

# 只判断+生成草稿，不写库
python zzcli.py classify --file samples/course-网球体验课.md
python zzcli.py publish  --file samples/course-网球体验课.md --dry-run

# 真发（默认 draft；要前台可见必须显式 published）
python zzcli.py publish  --file samples/course-网球体验课.md --status published

# 查询：跨 12 个域全文检索，标题/摘要/标签/正文/工程展示都会命中
python zzcli.py search 网球                        # 全部业务域
python zzcli.py search 照明 --kind construction    # 限定域
python zzcli.py search --status draft --sort updated
python zzcli.py search --category kcyylx:01 --limit 5
python zzcli.py search --since 2026-11-01 --format md
python zzcli.py stats                              # 各域数量 / 草稿 / 未分类
python zzcli.py dupes --title "秋季网球启蒙班"      # 发布前查重

python zzcli.py list course --limit 5
python zzcli.py get course n179436744024           # 也可直接 get n179436744024

# 只出草稿不写库（定域 + 抽字段 + 校验 + 查重）
python zzcli.py prepare --file 稿件.md

# 局部更新：只改传入字段，别处刚改的内容不会被覆盖回旧值
python zzcli.py patch course_12 --changes '{"title":"新标题"}'
python zzcli.py upload 封面.webp course_12 --field cover

# 上下线与批量
python zzcli.py pub course_12                      # 上线
python zzcli.py unpub course_12                    # 下线回草稿
python zzcli.py bulk course_1,course_2 --status published
python zzcli.py delete course n179436744024 --yes
```

零第三方依赖，`python` 直接用（本机 3.13）。所有输出是结构化 JSON，加 `--json` 更严格。

## 接入 MCP 客户端

把 `mcp.example.json` 里的片段合并到客户端的 MCP 配置（WorkBuddy 是 `~/.workbuddy/mcp.json`）。
**改配置需要你确认**，工具不会自己写。

```json
{
  "mcpServers": {
    "zzty-cms": {
      "command": "python",
      "args": ["F:/project/zzty/rust/zzmcp/zzmcp.py"],
      "env": { "ZZTY_BASE_URL": "http://127.0.0.1:8088",
               "ZZTY_USER": "owner", "ZZTY_PASS": "demo1234" }
    }
  }
}
```

接上后 AI 侧的典型调用链：

```
zz_search("秋季网球", kinds=["course"])   → 先看有没有重复（total/items/matchedIn）
zz_classify("秋季网球启蒙班招生…")        → course, category=01, 缺 0 项
zz_prepare("…", status="draft")          → 完整 payload + 疑似重复（duplicates）
zz_publish(payload={…})                  → 写库 + 回读 + 返回 /H5/#/course/xxx
```

## 工具清单（21 个）

| 工具 | 作用 |
|---|---|
| `zz_whoami` | 后端地址、鉴权模式、schema 版本 |
| `zz_list_kinds` | 12 个业务域 + 字段数 + 用途 |
| `zz_get_schema` | 单个域的字段契约（必填/控件/字典来源/说明） |
| `zz_list_categories` | 分类维度候选值（kcyylx / sytpsplx / …） |
| `zz_search` | **跨域检索（首选查询入口）**：全文 + kind/分类/状态/时间/价格/配图/未分类 + 分页，每条带 `score` 与 `matchedIn`，零结果带诊断 |
| `zz_stats` | 内容盘面：各域总数/已发布/草稿、未分类条目、近 N 天更新 |
| `zz_check_duplicate` | 发布前查重：标题相似度 + 正文重合 |
| `zz_classify` | **判域 + 理由 + 候选排序 + 分类建议**，不写库 |
| `zz_prepare` | 判域 + 抽取价格/日期/地址/电话/图片 + 校验必填 + 疑似重复，不写库 |
| `zz_publish` | 校验后写库、回读、返回前台链接（默认 draft，支持 `client_token` 幂等） |
| `zz_patch` | **局部更新**：只改传入字段，未提及的 ext 键与分类保持原值，不再整对象覆盖 |
| `zz_upload` | 上传本地图片/视频到 `/api/upload`，可顺带挂到内容字段 |
| `zz_publish_now` | 上线：`status → published`，只改状态不动正文 |
| `zz_unpublish` | 下线回草稿：`status → draft`，内容不删 |
| `zz_bulk_status` | 批量上线/下线，逐条独立、单条失败不影响其余 |
| `zz_bulk_publish` | 批量发布多条 payload，逐条校验，缺必填只记失败 |
| `zz_bulk_delete` | 批量删除（需 `confirm=true`），逐条返回结果 |
| `zz_list` | 单域清单（`zz_search` 的简化版，可按状态/关键词/分页） |
| `zz_get` | 读全字段，引用支持 `course_12` / `course:12` / 纯 id 自动反查 |
| `zz_delete` | 删除（需 `confirm=true`，引用同上） |
| `zz_raw` | 逃生舱：任意 `/zb/api/v2` 路径，仍受后端鉴权 |

写操作全部走 `PATCH /zb/api/v2/{kind}/{id}`（局部更新），只有新建才用 `POST`；
因此「改一个字段」不会再把别处刚改的内容覆盖回旧值。

### 写库前的两道校验

| 校验 | 查什么 | 不通过时 |
|---|---|---|
| `validate()` | 必填字段有没有（按 `/schema/{kind}` 的 required） | 拒绝写库 |
| `semantic_checks()` | 填了但是不是自相矛盾：`startAt > endAt`、`price` 负数、`link` 含空格/缺前导 `/`、`coords` 越界、展示位类型与媒体不配套 | 矛盾项**拒绝写库**；可能是有意为之的（如视频位还没传 video）只给 warning |

`zz_patch` 也会校验——它把「现有值 + 本次 changes」合并成改完之后的样子再判断，
所以「只改 endAt 改成比 startAt 早」同样会被拦住。

### 查询能力边界（为什么客户端再包一层）

后端 `GET /zb/api/v2/{kind}` 只支持 `?kw`（**只 LIKE 标题**）、`?category`（裸 code）、
`?status`、`?featured` 与等值过滤，没有跨域一次查完、也没有正文检索。`zzquery.py` 的做法是：

- 一次请求 `?kinds=…&all=1&limit=500` 取回多域，再在客户端做全文与维度过滤，**不改后端**；
- `scope:code`（如 `kcyylx:01`）按元数据的 `optionsRef` 精确到维度，避免不同维度的同名 code 混在一起；
- 多词查询是 **AND**：每个词都要命中，「网球 场地」不会召回只含「场地」的一堆；
- 零结果返回 `diagnostics`：是状态、分类、时间还是某个词卡住了，直接说清楚；
- 每条结果带 `score` 与 `matchedIn`（命中在 title / summary / content / showcase…），可复核；
- 单次最多扫 500 条（后端上限），超过会显式提示结果可能不全。

服务端会按 `inputSchema` 校验必填与**未知参数**——模型把 `kind` 写成 `type` 时会直接回
`-32602 zz_classify 不认识参数：type；可用：title, summary, content`，而不是抛栈。

## 鉴权

后端写操作只认两种凭据（`zzty::mod::admin_ok`）：

- `ZZTY_ADMIN_TOKEN` → `X-Admin-Token`，适合服务间/无人值守。需在后端 `.env` 配同名变量；
  **未配置时该通路关闭**，不影响下面的 JWT。
- 账号登录 → `Authorization: Bearer <JWT>`，角色限 owner/editor。本机默认 `owner / demo1234`，
  可用 `ZZTY_USER` / `ZZTY_PASS` 覆盖。JWT 用进程级随机密钥签名，**服务重启即失效**，
  客户端会自动重登（并缓存到 `~/.config/zztycli/token.json`）。

网络相关的可调项（都有默认值，一般不用改）：

| 环境变量 | 默认 | 作用 |
|---|---|---|
| `ZZTY_TIMEOUT_READ` | 20s | 读请求超时 |
| `ZZTY_TIMEOUT_WRITE` | 30s | 写请求超时 |
| `ZZTY_TIMEOUT_UPLOAD` | 120s | 上传超时（大图/视频） |
| `ZZTY_RETRIES` | 2 | 读请求遇连接失败/5xx 的退避重试次数（写请求不重试，避免重复落库） |

## 已知边界

- **`asset` 域没进全量 `/schema`**：后端 `schema::full_schema` 里有一行
  `.filter(|k| **k != "asset")`，但 `/schema/asset` 单域可取（20 字段）。客户端用
  `/kinds` 补齐并缓存 5 分钟（`ZZTY_SCHEMA_TTL`）。要根治得去掉那行 filter，
  但会改变后台「内容管理」里可见的业务域，需单独评估 UI 影响。
- **图片只能引用已有 URL**：AI 生成的图片要先进文件服务再填 `cover`/`gallery`；
  `/zb/api/v2/manage/attachments` 只登记 URL，不做上传。本地素材用 `zz_upload` /
  `zzcli.py upload` 走 `/api/upload`（会落盘到 `rust/server/uploads/`）。
- **整对象写仍可能覆盖**：`zz_publish` 对同一 id 是全量覆盖。改已有内容一律用
  `zz_patch`；只在新建时用 `zz_publish`。
- **`zz_publish` 幂等键只对同一 token 有效**：换 token 重试仍会新建。批量导入前先
  `zz_check_duplicate` / `zzcli.py dupes`，或按 `zz_search` 结果决定覆盖哪个 id。
- **分类器是关键词表**：新业务的说法（比如「匹克球社团」）需要往 `SIGNALS` 补词；
  改完跑 `_verify_classify.py` 防回退。字典项匹配做了词干（`轮播图`→`轮播`）与
  复合名切分（`赛事招商/广告招募贴图`→`赛事招商`），所以正文写「图片轮播」也能
  判到 01；但一句话同时提到多个展示位时仍会二选一，命中说明里会写明「另命中 X」，
  需要人/Agent 复核。

## 自测

```bash
python _verify_classify.py   # 15 条分类样本 + 5 条展示位类型定向用例
python _verify_query.py      # 37 项查询层验收（只读，不改数据）
python _verify_mcp.py        # 61 项 JSON-RPC 线协议验收（含真写、局部更新、批量、跨字段校验与删除清理）
```
