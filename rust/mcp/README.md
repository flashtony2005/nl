# zbmcp —— 本地 stdio MCP server

让 Agent（WorkBuddy / Claude Desktop / 任意 MCP 客户端）用后台签发的 API Key 操作左步 CMS：生成文章与景点、上传封面、发布 / 下线、读写站点设定。

**它复用 `../cli/zbclient.py`，与 CLI 是同一套凭据、同一套 scope、同一套错误处理**，没有第二份 HTTP 逻辑。

## 1. 安装（隔离 venv，不污染全局 Python）

```bash
cd rust/mcp
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.txt   # Windows
# .venv/bin/python -m pip install -r requirements.txt         # macOS / Linux
```

已验证版本：`mcp 1.30.0`（`>=1.0,<2`）。

## 2. 配置

`mcp.example.json` 是配置片段模板（`command` / `args` / `env`）。`ZB_API_KEY` 填后台「设置 → API Key」生成的明文（只显示一次），`ZB_BASE_URL` 默认 `http://127.0.0.1:8088`。

**本机已于 2026-11-07 在用户明确授权下完成注册**：`~/.workbuddy/mcp.json` 的 `mcpServers` 新增 `zobu-cms`，命令指向本目录隔离 venv 的 python 与 `zbmcp.py`，key 名为 `workbuddy-mcp`、有效期 365 天、6 个 scope 全开（含 `settings.write`）。原有 5 个连接器未改动一步文本。新 server 需在连接器管理页点「信任」后才会激活。

注册与复验都做成脚本，可重复执行：

```bash
python _register_workbuddy.py                      # 幂等：已注册且 key 有效则跳过
python _register_workbuddy.py --replace           # 强制重签并替换（旧 key 不会自动撤销，需后台手动撤）
.venv/Scripts/python.exe _verify_registered_mcp.py  # 严格按 mcp.json 的 env 启动 stdio，14 项复验
```

> 修改 WorkBuddy 配置属于第三方工具文件变更，`_register_workbuddy.py` **必须**在获得明确确认后运行；脚本自身不做授权判断。明文 key 只在签发响应内存与 `mcp.json` 之间流转，不打印、不进 argv、不进日志。

凭据也可只放在环境变量里，或在 `~/.config/zbcli/config.json` 写 `{"apiKey":"...","baseUrl":"..."}`（Linux/macOS 需 0600）。**没有配置 key 时 server 启动即退出（码 2）并在 stderr 明确报错**，不会以匿名身份假装可用。

## 3. 工具清单

| 工具 | 作用 | 需要的 scope |
|---|---|---|
| `zb_whoami` | 查看 key 名称 / scopes / 过期时间 | 任意有效 key |
| `zb_get_schema(kind)` | 字段契约：必填、root/ext、坐标框、频道与栏目 | 任意有效 key |
| `zb_list_articles(kind,status,limit)` | 列表 + H5 可见性 | `content.read` |
| `zb_create_article(payload)` | 创建内容（默认 published），含幂等与诊断 | `content.write` |
| `zb_update_article(id,payload)` | 局部更新 | `content.write` |
| `zb_publish_article(id)` / `zb_unpublish_article(id)` | 发布 / 转草稿 | `content.write` |
| `zb_upload_media(file_path)` | 上传封面图集，返回 URL | `media.write` |
| `zb_get_config()` | 读取景区 / 站点 / 内容类型设定 | `content.read` 或 `settings.read` |
| `zb_set_config(payload)` | 按段写设定 | `settings.write`（默认不勾选） |
| `zb_raw(method,path,payload)` | 逃生舱，仍受 scopes 限制 | 视具体接口 |

**刻意不提供**：任意表写、任意 SQL、GraphQL Mutation、账号 / 审计 / key 管理。合成身份带真实 role，但这些接口在后端由 `require_jwt()` 显式拦截，key 一律 403。

## 4. 返回值与错误

所有工具统一返回：

```json
{ "ok": true,  "data": { ... } }
{ "ok": false, "status": 403, "error": "HTTP 403 需要权限：…（API Key 缺少对应 scope）" }
```

即 scope 不足、key 过期 / 撤销、网络失败都不会抛栈把会话打断，Agent 能据此自行降级或提示用户去后台重新签发。

## 5. 端到端验证

```bash
.venv/Scripts/python.exe _verify_mcp.py http://127.0.0.1:8088
```

会真实执行 `initialize` → `tools/list` → `tools/call`，创建一篇 marker 并确认 `/zb/api/web/markers` 在 3 秒 TTL 后出现，最后撤销测试 key、删除测试文章、还原配置。

## 6. H5 可见性口径

Facade 默认 `status='published'`，H5 契约 `/zb/api/web/**` 只返回已发布内容（3 秒 TTL）。`draft` 会写入成功但 H5 看不到；每个写工具都返回 `h5Visible` 与 `warnings`，可直接判断「写成功却不显示」的原因。
