#!/usr/bin/env python3
"""P5：zbmcp stdio MCP server 端到端回归（真实 MCP 客户端 + 真实后端）。

跑法：.venv/Scripts/python.exe _verify_mcp.py [BASE_URL]
覆盖：无 key 启动即报配置错误、initialize / tools/list / tools/call、
创建内容→H5 可见、发布/下线、上传、配置读写、scope 不足返回结构化错误、
工具集不含任意 SQL；末尾撤销测试 key、清理文章、还原配置。
"""
from __future__ import annotations

import asyncio
import base64
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

HERE = Path(__file__).resolve().parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8088").rstrip("/")
DB = HERE.parent / "server" / "cms.db"
SERVER = HERE / "zbmcp.py"
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
PASS, FAIL = [], []
STAMP = str(int(time.time()))
TITLE = "mcp-verify-" + STAMP


def check(name, cond, detail=""):
    (PASS if cond else FAIL).append(name)
    print(("  OK   " if cond else "  FAIL ") + name + (("  | " + str(detail)[:170]) if detail else ""))


def req(path, token=None, data=None, method=None):
    h = {}
    if token:
        h["authorization"] = "Bearer " + token
    raw = json.dumps(data, ensure_ascii=False).encode() if data is not None else None
    if raw is not None:
        h["content-type"] = "application/json"
    q = urllib.request.Request(BASE + path, data=raw, headers=h, method=method)
    try:
        with op.open(q, timeout=15) as x:
            body = x.read().decode("utf-8", "ignore")
            return x.status, (json.loads(body) if body.strip().startswith(("{", "[")) else body)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "ignore")
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, body
    except Exception as e:
        return -1, {"error": str(e)}


def d_of(resp):
    return resp[1].get("data", {}) if isinstance(resp[1], dict) else {}


def h5_has(title):
    st, body = req("/zb/api/web/markers")
    return st == 200 and isinstance(body, list) and any(m.get("name") == title for m in body)


async def call(session: ClientSession, name: str, args: dict) -> dict:
    r = await session.call_tool(name, args)
    parts = [getattr(c, "text", "") for c in (r.content or [])]
    text = "\n".join(p for p in parts if p)
    try:
        return json.loads(text)
    except Exception:
        return {"raw": text}


async def with_server(key: str, fn):
    env = dict(os.environ)
    env["ZB_API_KEY"] = key
    env["ZB_BASE_URL"] = BASE
    params = StdioServerParameters(
        command=sys.executable, args=[str(SERVER)], env=env, cwd=str(HERE),
    )
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            return await fn(session)


key_ids, article_ids = [], []
original_map = None


async def scenario(jwt: str, kf: str, kr: str, png_path: str):
    global original_map
    async def full(s: ClientSession):
        tools = (await s.list_tools()).tools
        names = [t.name for t in tools]
        check("tools/list 返回 11 个 zb_* 工具", len(names) == 11 and all(n.startswith("zb_") for n in names), names)
        check("工具集不含任意 SQL / 表写能力",
              not any("sql" in n.lower() or "execute" in n.lower() for n in names), "")

        who = await call(s, "zb_whoami", {})
        check("zb_whoami 返回 key 身份", who.get("ok") and who["data"].get("authKind") == "key", who.get("error"))

        sc = await call(s, "zb_get_schema", {"kind": "marker"})
        check("zb_get_schema 返回字段契约", sc.get("ok") and sc["data"].get("kind") == "marker"
              and bool(sc["data"].get("extFields")), sc.get("error"))
        box = (sc.get("data") or {}).get("coordBox") or {}
        lat = (float(box.get("minLat", 22.0)) + float(box.get("maxLat", 23.0))) / 2
        lng = (float(box.get("minLng", 113.0)) + float(box.get("maxLng", 114.0))) / 2
        chans = [c["id"] for c in (sc.get("data") or {}).get("channels", []) if str(c.get("id")).isdigit()]
        chan = int(chans[0]) if chans else 1

        up = await call(s, "zb_upload_media", {"file_path": png_path})
        check("zb_upload_media 返回 url", up.get("ok") and up["data"].get("url", "").startswith("/uploads/"), up.get("error"))
        cover = (up.get("data") or {}).get("url", "")

        payload = {
            "clientToken": "mcp-" + STAMP, "kind": "marker", "title": TITLE,
            "summary": "MCP 验证", "content": "MCP 验证正文",
            "cover": cover, "gallery": [cover], "channelIds": [chan],
            "lat": lat, "lng": lng, "ext": {"openTime": "09:00"},
        }
        made = await call(s, "zb_create_article", {"payload": payload})
        d = made.get("data") or {}
        aid = d.get("id", "")
        if aid:
            article_ids.append(aid)
        check("zb_create_article 默认 published / H5 可见", made.get("ok") and d.get("h5Visible") is True, made.get("error"))
        await asyncio.sleep(3.2)
        check("H5 markers 出现 MCP 创建的点位", h5_has(TITLE), TITLE)

        idem = await call(s, "zb_create_article", {"payload": payload})
        check("重复 clientToken 幂等重放", (idem.get("data") or {}).get("id") == aid
              and (idem.get("data") or {}).get("idempotent") is True, idem.get("error"))

        lst = await call(s, "zb_list_articles", {"kind": "marker", "limit": 80})
        rows = (lst.get("data") or {}).get("data", [])
        check("zb_list_articles 返回真数据", lst.get("ok") and any(x.get("id") == aid for x in rows), f"rows={len(rows)}")

        off = await call(s, "zb_unpublish_article", {"article_id": aid})
        check("zb_unpublish 让 H5 不可见", (off.get("data") or {}).get("h5Visible") is False, off.get("error"))
        on = await call(s, "zb_publish_article", {"article_id": aid})
        check("zb_publish 恢复 H5 可见", (on.get("data") or {}).get("h5Visible") is True, on.get("error"))

        cfg = await call(s, "zb_get_config", {})
        check("zb_get_config 返回真实配置", cfg.get("ok") and bool((cfg.get("data") or {}).get("zuobu")), cfg.get("error"))
        original_map = json.loads(json.dumps((cfg.get("data") or {}).get("zuobu", {}).get("map", {})))
        patched = json.loads(json.dumps(original_map))
        patched["mcpVerify"] = STAMP
        put = await call(s, "zb_set_config", {"payload": {"zuobu": {"map": patched}}})
        check("zb_set_config 写入生效", put.get("ok") and "zuobu" in ((put.get("data") or {}).get("written") or []), put.get("error"))

        raw = await call(s, "zb_raw", {"method": "GET", "path": "/api/agent/v1/whoami"})
        check("zb_raw 可用且仍受 key 约束", raw.get("ok") and (raw.get("data") or {}).get("authKind") == "key", raw.get("error"))
        blocked = await call(s, "zb_raw", {"method": "GET", "path": "/api/api-keys"})
        check("zb_raw 无法绕过 key 管理限制", blocked.get("ok") is False and blocked.get("status") == 403, blocked.get("status"))

    async def readonly(s: ClientSession):
        denied = await call(s, "zb_create_article", {"payload": {"title": "越权"}})
        check("scope 不足返回结构化错误而非崩溃", denied.get("ok") is False and denied.get("status") == 403
              and "error" in denied, denied.get("error"))
        who = await call(s, "zb_whoami", {})
        check("只读 key 仍能 whoami", who.get("ok") is True, "")

    await with_server(kf, full)
    await with_server(kr, readonly)


def main():
    print("BASE =", BASE, " SERVER =", SERVER)
    st, j = req("/api/auth/login", data={"username": "owner", "password": "demo1234"}, method="POST")
    jwt = d_of((st, j)).get("token")
    check("owner 可登录", bool(jwt), f"status={st}")
    if not jwt:
        return 1

    def mk(scopes, name):
        s, r = req("/api/api-keys", jwt, {"name": name, "scopes": scopes, "expiresInDays": 1}, "POST")
        d = d_of((s, r))
        if d.get("id"):
            key_ids.append(d["id"])
        return d.get("token", "")

    kf = mk(["content.read", "content.write", "media.write", "taxonomy.write",
             "settings.read", "settings.write"], "mcp-verify-full-" + STAMP)
    kr = mk(["content.read"], "mcp-verify-readonly-" + STAMP)
    check("两把测试 key 已签发", bool(kf) and bool(kr), "")

    print("\n-- 无 key 启动 --")
    with tempfile.TemporaryDirectory() as td:
        env = dict(os.environ)
        env.pop("ZB_API_KEY", None)
        env["USERPROFILE"] = td
        env["HOME"] = td
        p = subprocess.run([sys.executable, str(SERVER)], env=env, cwd=str(HERE),
                           capture_output=True, text=True, timeout=30)
        check("无 key 启动直接报配置错误（码 2）", p.returncode == 2 and "未配置 API Key" in p.stderr,
              (p.stderr or "")[:130])

    png = base64.b64decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg=="
    )
    print("\n-- MCP 会话 --")
    with tempfile.TemporaryDirectory() as td:
        img = Path(td) / "mcp-verify.png"
        img.write_bytes(png)
        try:
            asyncio.run(scenario(jwt, kf, kr, str(img)))
        except Exception as e:
            check("MCP 会话无异常", False, f"{type(e).__name__}: {e}")

    print("\n-- 清理 --")
    if original_map is not None:
        try:
            async def restore(s):
                return await call(s, "zb_set_config", {"payload": {"zuobu": {"map": original_map}}})
            asyncio.run(with_server(kf, restore))
        except Exception:
            pass
    for kid in key_ids:
        req("/api/api-keys/" + kid + "/revoke", jwt, {}, "POST")
    con = sqlite3.connect(str(DB), timeout=8)
    try:
        for a in article_ids:
            con.execute("DELETE FROM zb_article_category WHERE article_id = ?", (a,))
            con.execute("DELETE FROM articles WHERE id = ?", (a,))
        con.execute("DELETE FROM api_idempotency WHERE client_token = ?", ("mcp-" + STAMP,))
        con.commit()
        left = con.execute("SELECT COUNT(*) FROM articles WHERE title = ?", (TITLE,)).fetchone()[0]
    finally:
        con.close()
    check("MCP 创建的文章已清理", left == 0, f"left={left}")
    st, j = req("/api/api-keys", jwt)
    still = [r for r in (j.get("data") or []) if r.get("id") in key_ids and r.get("status") == "active"]
    check("无遗留 active 测试 key", len(still) == 0, f"left={len(still)}")

    print("\n===== P5 MCP: %d passed, %d failed =====" % (len(PASS), len(FAIL)))
    for f in FAIL:
        print("  FAILED:", f)
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
