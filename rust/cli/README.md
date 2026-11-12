# zbcli —— 后台 API Key 命令行

用后台「设置 → API Key」签发的 key，不依赖浏览器、不用账号口令，即可生成文章 / 景点 / 游线、上传封面图集、改站点设定。所有写操作都走 `/api/agent/v1/*` Facade，**不需要复刻前端编辑器的 extJson 打包逻辑**。

## 1. 配置凭据

只支持两种来源（优先级从高到低）：

| 来源 | 写法 |
|---|---|
| 环境变量 | `export ZB_API_KEY=zbpat_...`（Windows CMD：`set ZB_API_KEY=zbpat_...`） |
| 配置文件 | `~/.config/zbcli/config.json`：`{"apiKey":"zbpat_...","baseUrl":"http://127.0.0.1:8088"}` |

- `ZB_BASE_URL` 可覆盖服务地址，默认 `http://127.0.0.1:8088`；`--base-url` 只覆盖本次调用。
- **不接受命令行明文传 key**：argv 会进 shell history、`ps` 输出与 CI 日志。`--help` 在没有 key 时也能正常显示。
- Linux/macOS 下配置文件若权限宽于 0600 会被拒绝读取；创建后请 `chmod 600 ~/.config/zbcli/config.json`。
- 明文 key 只在后台创建时显示一次；客户端异常、日志、`repr()` 都不会带出明文。

## 2. 命令

```bash
python zbcli.py whoami                         # key 名称 / scopes / 过期时间 / 剩余天数
python zbcli.py schema --kind marker           # 字段契约：必填、root/ext、坐标框、频道与栏目
python zbcli.py upload ./cover.png             # 返回 {url, thumbnail, mime, ...}，直接填 cover/gallery

python zbcli.py article create --file payload.json
python zbcli.py article create --json '{"kind":"marker","title":"新点位","lat":22.5,"lng":113.5,"channelIds":[1]}'
python zbcli.py article update <id> --json '{"status":"published"}'
python zbcli.py article publish <id>
python zbcli.py article unpublish <id>
python zbcli.py article list --kind marker --limit 10

python zbcli.py config get
python zbcli.py config set --json '{"zuobu":{"map":{...}}}'
python zbcli.py raw GET /api/agent/v1/whoami  # 逃生舱，仍受 scopes 限制
```

`--file -` 表示从标准输入读 JSON，方便管道：

```bash
cat payload.json | python zbcli.py article create --file -
```

### 创建 payload 的字段

| 字段 | 说明 |
|---|---|
| `clientToken` | 可选幂等令牌；重复提交返回同一 id 且 `idempotent=true`，不会建出第二篇 |
| `kind` | `post` / `marker` / `route`，默认 `post` |
| `status` | **默认 `published`（H5 可见）**；`draft` 会让 H5 看不到 |
| `title` | 必填 |
| `summary` / `content` | 列表摘要 / 正文（marker 的 `desc_cn` 取 content） |
| `cover` / `gallery` | 封面 URL / 图集 URL 数组 |
| `categoryId` | 资讯栏目 id，自动写 `article_category` 映射 |
| `channelIds` / `lat` / `lng` | 平铺传入即可，后端负责收进 `ext_json` |
| `ext` | 其它专属字段，如 `openTime` / `phone` / `address` / `audioCn` |
| `root` | 额外 articles 实列的逃生舱对象 |

返回值含 `h5Visible` 与 `warnings`，能直接判断「写成功了但 H5 看不见」的原因。H5 契约有 3 秒 TTL，最多 3 秒后 `/zb/api/web/markers` 可见。

## 3. scope 与错误

| scope | 能做什么 |
|---|---|
| `content.read` | 读 schema、文章列表、配置 |
| `content.write` | 创建 / 更新 / 发布内容、写栏目映射 |
| `media.write` | `upload` |
| `taxonomy.write` | 维护频道 / 栏目（经 `raw`） |
| `settings.read` / `settings.write` | 读 / 改站点设定；`settings.write` 默认不勾选 |

- 401：key 无效、过期、被撤销或绑定账号停用 → 到后台重新签发。
- 403：缺对应 scope，或该操作仅限账号登录（key 不能管理 key、改密、查审计）。
- 连接失败 / 超时（20s）**不自动重试**，直接报错，避免重复提交产生脏数据；需要重试请用同一个 `clientToken`。
- 命令退出码：0 成功、1 业务/网络错误、2 参数错误、130 用户中断。

## 4. 安全注意

- key 强制 1–365 天有效期，不允许永不过期；撤销立即生效（下一请求 401）。
- 改密码会撤销该账号名下全部 key，CI 里的长期 key 需重新签发。
- 不要把 key 写进仓库、脚本或 `--json` 参数；用环境变量或 0600 配置文件。
- `raw` 是逃生舱，不是任意 SQL：后端仍按 scope 校验，且 key 无法访问账号 / 审计 / key 管理接口。
