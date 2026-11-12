#!/usr/bin/env python3
"""zbmcp —— 本地 stdio MCP server：让 Agent 用后台 API Key 操作左步 CMS。

设计（docs/API-Key-开发计划.md D7）：
- 复用 `../cli/zbclient.py`，不写第二套 HTTP / 凭据逻辑；
- 工具集只覆盖 `/api/agent/v1/*` Facade 的能力，**不暴露任意表写 / 任意 SQL**；
- 缺 key 时启动即报配置错误（退出码 2），不静默以匿名身份运行；
- 所有错误以结构化 `{"ok":false,"status":...,"error":...}` 返回，不抛栈给 Agent。

启动（由 MCP 客户端拉起，不要手动在终端跑）：
  ZB_API_KEY=zbpat_... python zbmcp.py
配置片段见 mcp.example.json；**写入 ~/.workbuddy/mcp.json 需用户明确确认**。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

# 复用 CLI 的客户端层（同源凭据、同 scope、同错误处理）
CLI_DIR = Path(__file__).resolve().parent.parent / "cli"
sys.path.insert(0, str(CLI_DIR))
from zbclient import ZbClient, ZbError  # noqa: E402

from mcp.server.fastmcp import FastMCP  # noqa: E402

mcp = FastMCP("zobu-cms")
_client: ZbClient | None = None


def client() -> ZbClient:
    global _client
    if _client is None:
        _client = ZbClient()
    return _client


def guard(fn, *args, **kwargs):
    """统一错误封装：scope 不足 / key 过期 / 网络错误都变成结构化返回。"""
    try:
        return {"ok": True, "data": fn(*args, **kwargs)}
    except ZbError as e:
        return {"ok": False, "status": e.status, "error": e.message}
    except Exception as e:  # noqa: BLE001 —— MCP 工具不该把栈抛给调用方
        return {"ok": False, "status": -1, "error": f"{type(e).__name__}: {e}"}


@mcp.tool(description="查看当前 API Key 的名称、scopes、过期时间与剩余天数。首次调用建议先跑它确认凭据有效性。")
def zb_whoami() -> dict:
    return guard(client().whoami)


@mcp.tool(description="读取生成文章所需的字段契约：kind、必填字段、root/ext 字段、坐标有效框、可选频道与栏目。kind 取 post/marker/route。")
def zb_get_schema(kind: str = "post") -> dict:
    return guard(client().schema, kind)


@mcp.tool(description="列出内容（含 H5 可见性判定 h5Visible），可按 kind / status 过滤。")
def zb_list_articles(kind: str | None = None, status: str | None = None, limit: int = 50) -> dict:
    return guard(client().article_list, kind, status, limit)


@mcp.tool(description="创建文章/景点/游线。payload 用平铺字段：title(必填)、kind、status(默认 published，H5 可见)、summary、content、cover、gallery、categoryId、channelIds、lat、lng、ext、clientToken(幂等)。后端负责 extJson 打包与栏目映射，返回 h5Visible 与 warnings。")
def zb_create_article(payload: dict) -> dict:
    return guard(client().article_create, payload)


@mcp.tool(description="局部更新已有内容。payload 只传要改的字段，例如 {\"status\":\"published\"} 发布、{\"title\":\"新标题\"} 改名。")
def zb_update_article(article_id: str, payload: dict) -> dict:
    return guard(client().article_update, article_id, payload)


@mcp.tool(description="发布内容（等价于 update status=published），返回 H5 可见性判定。")
def zb_publish_article(article_id: str) -> dict:
    return guard(client().article_publish, article_id)


@mcp.tool(description="把内容转为草稿，H5 立即隐藏（3 秒 TTL 后生效）。")
def zb_unpublish_article(article_id: str) -> dict:
    return guard(client().article_unpublish, article_id)


@mcp.tool(description="上传本地文件作为封面/图集/音频，返回可直接填入 cover/gallery 的 url。需 media.write scope。")
def zb_upload_media(file_path: str) -> dict:
    return guard(client().upload, file_path)


@mcp.tool(description="读取当前有效的景区配置、站点设置与内容类型定义。需 settings.read 或 content.read scope。")
def zb_get_config() -> dict:
    return guard(client().config_get)


@mcp.tool(description="按段写入站点设定。payload 形如 {\"zuobu\":{\"map\":{...}},\"site\":{...},\"contentTypes\":{...}}；写入需显式授予 settings.write scope。")
def zb_set_config(payload: dict) -> dict:
    return guard(client().config_set, payload)


@mcp.tool(description="逃生舱：调用任意 /api 路径（仍受 key 的 scopes 限制，且 key 无法访问账号/审计/key 管理）。不提供任意 SQL。")
def zb_raw(method: str, path: str, payload: dict | None = None) -> dict:
    return guard(client().raw, method, path, payload)


def preflight() -> None:
    """没有凭据就立刻报错退出，避免 MCP 客户端连上一个「什么都 401」的僵尸 server。"""
    try:
        c = ZbClient()
    except ZbError as e:
        print(f"zbmcp: {e.message}", file=sys.stderr)
        raise SystemExit(2)
    # 明文绝不进日志：只输出 base_url 与是否配置了 key
    print(f"zbmcp: base_url={c.base_url} api_key=configured", file=sys.stderr)


if __name__ == "__main__":
    preflight()
    mcp.run(transport="stdio")
