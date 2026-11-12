"""注册后复验：严格按 ~/.workbuddy/mcp.json 里 zobu-cms 的配置启动 stdio MCP。

刻意不把 os.environ 合并进 env —— 这能暴露「WorkBuddy 用配置 env 覆盖进程环境时
Python 起不来」这类真实问题。跑法：.venv/Scripts/python.exe _verify_registered_mcp.py
"""
from __future__ import annotations

import asyncio
import json
import sqlite3
import sys
import time
import urllib.request
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

HERE = Path(__file__).resolve().parent
DB = HERE.parent / "server" / "cms.db"
MCP_JSON = Path.home() / ".workbuddy" / "mcp.json"
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))
PASS, FAIL = [], []
STAMP = str(int(time.time()))
TITLE = "registered-mcp-" + STAMP
ARTICLE_ID = ""
CLIENT_TOKEN = "reg-mcp-" + STAMP


def check(name, cond, detail=""):
    (PASS if cond else FAIL).append(name)
    print(("  OK   " if cond else "  FAIL ") + name + (("  | " + str(detail)[:170]) if detail else ""))


def payload_of(result):
    """MCP CallToolResult -> 业务 dict。"""
    parts = []
    for c in result.content:
        if getattr(c, "type", "") == "text":
            parts.append(c.text)
    raw = "\n".join(parts)
    try:
        j = json.loads(raw)
        return j.get("data", j) if isinstance(j, dict) else j
    except json.JSONDecodeError:
        return {"raw": raw[:300]}


def cleanup():
    global ARTICLE_ID
    con = sqlite3.connect(str(DB), timeout=8)
    try:
        if ARTICLE_ID:
            con.execute("DELETE FROM zb_article_category WHERE article_id = ?", (ARTICLE_ID,))
            con.execute("DELETE FROM articles WHERE id = ?", (ARTICLE_ID,))
        con.execute("DELETE FROM api_idempotency WHERE client_token = ?", (CLIENT_TOKEN,))
        con.commit()
        left = con.execute("SELECT COUNT(*) FROM articles WHERE title = ?", (TITLE,)).fetchone()[0]
    finally:
        con.close()
    check("测试文章与映射已清理", left == 0, f"left={left}")


async def main() -> int:
    cfg_all = json.loads(MCP_JSON.read_text(encoding="utf-8"))
    cfg = cfg_all["mcpServers"]["zobu-cms"]
    check("mcp.json 含 zobu-cms 且 key 格式正确",
          cfg["env"]["ZB_API_KEY"].startswith("zbpat_") and len(cfg["env"]["ZB_API_KEY"]) == 55,
          f"len={len(cfg['env']['ZB_API_KEY'])}")
    check("zbmcp.py 路径指向真实文件", Path(cfg["args"][0]).is_file(), cfg["args"][0])
    check("隔离 venv python 真实存在", Path(cfg["command"]).is_file(), cfg["command"])

    # 严格使用配置里的 env（不合并 os.environ），模拟 WorkBuddy 覆盖式传参
    params = StdioServerParameters(
        command=cfg["command"], args=cfg["args"], env=dict(cfg["env"]), cwd=str(HERE)
    )
    base = cfg["env"]["ZB_BASE_URL"]
    try:
        async with stdio_client(params) as (read, write):
            async with ClientSession(read, write) as s:
                init = await s.initialize()
                check("initialize 成功", bool(init.serverInfo and init.serverInfo.name),
                      getattr(init.serverInfo, "name", ""))
                tools = (await s.list_tools()).tools
                names = [t.name for t in tools]
                check("tools/list 返回 11 个 zb_* 工具", len(names) == 11 and all(n.startswith("zb_") for n in names),
                      f"{len(names)}: {', '.join(names[:4])}…")

                me = payload_of(await s.call_tool("zb_whoami", {}))
                check("zb_whoami 认出注册 key",
                      me.get("authKind") == "key" and me.get("name") == "workbuddy-mcp",
                      f"name={me.get('name')} daysLeft={me.get('daysLeft')}")
                check("key 具备全部 6 个 scope", len(me.get("scopes") or []) == 6, me.get("scopes"))

                schema = payload_of(await s.call_tool("zb_get_schema", {"kind": "marker"}))
                check("zb_get_schema 返回契约", bool(schema) and "raw" not in schema,
                      str(list(schema)[:6]))

                created = payload_of(await s.call_tool("zb_create_article", {
                    "payload": {
                        "clientToken": CLIENT_TOKEN,
                        "kind": "marker", "title": TITLE,
                        "lat": 22.55, "lng": 113.95,
                        "channelIds": [1], "content": "注册复验临时点位",
                    }
                }))
                global ARTICLE_ID
                ARTICLE_ID = str(created.get("id") or "")
                check("zb_create_article 真实写入成功", bool(ARTICLE_ID), str(created)[:170])
                check("默认 published 且 h5Visible=true",
                      created.get("status") == "published" and created.get("h5Visible") is True,
                      f"status={created.get('status')} h5Visible={created.get('h5Visible')}")

                idem = payload_of(await s.call_tool("zb_create_article", {
                    "payload": {"clientToken": CLIENT_TOKEN, "kind": "marker", "title": TITLE}
                }))
                check("clientToken 幂等重放命中",
                      str(idem.get("id") or "") == ARTICLE_ID and idem.get("idempotent") is True,
                      f"idempotent={idem.get('idempotent')}")

                # H5 契约（3 秒 TTL）出现该点位
                time.sleep(3.2)
                with OPENER.open(base + "/zb/api/web/markers", timeout=8) as r:
                    h5 = json.loads(r.read().decode("utf-8"))
                blob = json.dumps(h5, ensure_ascii=False)
                check("H5 markers 契约出现新点位", TITLE in blob, f"len={len(blob)}")

                listed = payload_of(await s.call_tool("zb_list_articles", {"kind": "marker", "limit": 100}))
                check("zb_list_articles 能查到刚建的内容",
                      TITLE in json.dumps(listed, ensure_ascii=False), "")
    except Exception as e:  # noqa: BLE001
        check("stdio MCP 会话全程无异常", False, f"{type(e).__name__}: {str(e)[:220]}")

    cleanup()
    print("\n===== 注册复验: %d passed, %d failed =====" % (len(PASS), len(FAIL)))
    for f in FAIL:
        print("  FAILED:", f)
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
