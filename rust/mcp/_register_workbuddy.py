"""把 zobu-cms 这个 stdio MCP server 注册到 WorkBuddy 的 ~/.workbuddy/mcp.json。

设计约束：
- 只在 mcpServers 对象开头插入一段，其余连接器文本一字不动。
- 明文 key 由后端动态签发，只落盘到 mcp.json，不打印、不进 argv、不进日志。
- 幂等：已存在且凭据仍有效时直接跳过；--replace 强制重签并替换。
- 需要用户明确授权后运行（修改 WorkBuddy 配置）。

用法：python _register_workbuddy.py [--replace] [--base-url URL] [--days N]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

MCP_NAME = "zobu-cms"
SCOPES = [
    "content.read",
    "content.write",
    "media.write",
    "taxonomy.write",
    "settings.read",
    "settings.write",
]
HERE = Path(__file__).resolve().parent
VENV_PY = HERE / ".venv" / "Scripts" / "python.exe"
SERVER_PY = HERE / "zbmcp.py"
MCP_JSON = Path.home() / ".workbuddy" / "mcp.json"

# 不走系统代理（127.0.0.1 走代理会 502）
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def req(base: str, path: str, token: str | None = None, payload=None, method=None):
    headers = {}
    if token:
        headers["Authorization"] = "Bearer " + token
    raw = None
    if payload is not None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json"
    r = urllib.request.Request(base.rstrip("/") + path, data=raw, headers=headers, method=method)
    try:
        with OPENER.open(r, timeout=10) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "ignore")
        try:
            return e.code, json.loads(body)
        except json.JSONDecodeError:
            return e.code, {"raw": body[:300]}
    except Exception as e:  # noqa: BLE001
        return -1, {"error": str(e)}


def data_of(resp):
    body = resp[1] if isinstance(resp, tuple) else resp
    if isinstance(body, dict) and "data" in body:
        return body["data"] if isinstance(body["data"], dict) else {}
    return body if isinstance(body, dict) else {}


def key_is_alive(base: str, token: str) -> bool:
    st, body = req(base, "/api/agent/v1/whoami", token=token)
    return st == 200 and bool(data_of((st, body)).get("scopes"))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--replace", action="store_true", help="强制重新签发并替换已有条目")
    ap.add_argument("--base-url", default=os.environ.get("ZB_BASE_URL", "http://127.0.0.1:8088"))
    ap.add_argument("--days", type=int, default=365, help="有效期天数（后端允许 1-365）")
    ap.add_argument("--password", default=os.environ.get("CMS_ADMIN_PASSWORD", "demo1234"))
    args = ap.parse_args()
    base = args.base_url

    # 前置检查：不写坏配置
    for label, ok, detail in [
        ("MCP 配置文件存在", MCP_JSON.is_file(), str(MCP_JSON)),
        ("隔离 venv 存在", VENV_PY.is_file(), str(VENV_PY)),
        ("MCP server 脚本存在", SERVER_PY.is_file(), str(SERVER_PY)),
    ]:
        print(f"[{'OK' if ok else 'FAIL'}] {label}: {detail}")
        if not ok:
            return 2

    with open(MCP_JSON, "r", encoding="utf-8", newline="") as f:
        raw = f.read()
    try:
        cfg = json.loads(raw)
    except json.JSONDecodeError as e:
        print("[FAIL] 现有 mcp.json 不是合法 JSON，拒绝修改：", e)
        return 2
    existing = (cfg.get("mcpServers") or {}).get(MCP_NAME)
    before = sorted((cfg.get("mcpServers") or {}).keys())

    if existing and not args.replace:
        old_key = ((existing.get("env") or {}).get("ZB_API_KEY") or "")
        if old_key.startswith("zbpat_") and key_is_alive(base, old_key):
            print(f"[SKIP] {MCP_NAME} 已注册且凭据有效，无需改动（要重签请加 --replace）")
            print("现有连接器：", ", ".join(before))
            return 0
        print("[INFO] 已有条目但凭据失效，将重新签发并替换")

    # 1) 登录并核对 scope 目录（不硬编码猜测）
    st, body = req(base, "/api/auth/login", payload={"username": "owner", "password": args.password}, method="POST")
    jwt = data_of((st, body)).get("token")
    if st != 200 or not jwt:
        print("[FAIL] owner 登录失败：", st, str(data_of((st, body)))[:200])
        return 2
    st, body = req(base, "/api/api-keys/scopes", token=jwt)
    catalog = [x["name"] for x in data_of((st, body)).get("scopes", [])]
    if st != 200 or not set(SCOPES).issubset(set(catalog)):
        print("[FAIL] scope 目录与脚本预期不符：", st, catalog)
        return 2
    print("[OK] scope 目录核对通过：", ", ".join(SCOPES))

    # 2) 签发专用 key
    st, body = req(base, "/api/api-keys", token=jwt,
                   payload={"name": "workbuddy-mcp", "scopes": SCOPES, "expiresInDays": args.days},
                   method="POST")
    d = data_of((st, body))
    token = d.get("token", "")
    if st != 200 or not token.startswith("zbpat_"):
        print("[FAIL] 签发 key 失败：", st, str(d)[:200])
        return 2
    key_id = d.get("id", "")

    # 3) 用新 key 实调 Facade，确认 scope / 鉴权链路真的通
    if not key_is_alive(base, token):
        print("[FAIL] 新 key 无法通过 /api/agent/v1/whoami，已撤销，不写配置")
        req(base, f"/api/api-keys/{key_id}/revoke", token=jwt, payload={}, method="POST")
        return 2
    print("[OK] 新 key 实调 whoami 通过")

    # 4) 最小文本插入 / 精确替换，其余连接器一字不动
    entry_obj = {
        "command": str(VENV_PY).replace("\\", "/"),
        "args": [str(SERVER_PY).replace("\\", "/")],
        "env": {"ZB_BASE_URL": base, "ZB_API_KEY": token},
    }
    if existing:
        # 精确替换该条目（用 json 重新序列化整个对象会动到别人的格式，故按文本范围替换）
        pattern = re.compile(r'(^\s*"%s"\s*:\s*\{)' % re.escape(MCP_NAME), re.M)
        m = pattern.search(raw)
        if not m:
            print("[FAIL] 无法定位已有条目，key 已撤销")
            req(base, f"/api/api-keys/{key_id}/revoke", token=jwt, payload={}, method="POST")
            return 2
        start = m.start()
        # 从条目起点做括号配对，找到该对象的结束位置（含其后的逗号）
        i = raw.index("{", m.end() - 1)
        depth, in_str, esc = 0, False, False
        end = None
        for j in range(i, len(raw)):
            ch = raw[j]
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == '"':
                    in_str = False
                continue
            if ch == '"':
                in_str = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    end = j + 1
                    break
        if end is None:
            print("[FAIL] 已有条目括号不配对，key 已撤销")
            req(base, f"/api/api-keys/{key_id}/revoke", token=jwt, payload={}, method="POST")
            return 2
        k = end
        while k < len(raw) and raw[k] in " \t":
            k += 1
        comma = raw[k] == ","
        if comma:
            k += 1
        indent = re.match(r"[ \t]*", raw[raw.rfind("\n", 0, start) + 1:start]).group(0)
        nl = "\r\n" if "\r\n" in raw else "\n"
        block = json.dumps(entry_obj, ensure_ascii=False, indent=2)
        block = nl.join(indent + line if idx else line for idx, line in enumerate(block.split("\n")))
        replacement = indent + json.dumps(MCP_NAME) + ": " + block + ("," if comma else "")
        new_raw = raw[:start] + replacement + raw[k:]
    else:
        m = re.search(r'("mcpServers"\s*:\s*\{[ \t]*)(\r?\n)', raw)
        if not m:
            print("[FAIL] 找不到 mcpServers 对象，key 已撤销")
            req(base, f"/api/api-keys/{key_id}/revoke", token=jwt, payload={}, method="POST")
            return 2
        nl = m.group(2)
        block = json.dumps({MCP_NAME: entry_obj}, ensure_ascii=False, indent=2)
        # 去掉最外层花括号，得到 `"zobu-cms": {...},`
        inner = block.split("\n")[1:-1]
        inner = [line[2:] if line.startswith("  ") else line for line in inner]
        piece = nl.join("    " + line for line in inner) + "," + nl
        new_raw = raw[:m.end()] + piece + raw[m.end():]

    try:
        after = json.loads(new_raw)
    except json.JSONDecodeError as e:
        print("[FAIL] 合并结果不是合法 JSON，未写入；key 已撤销：", e)
        req(base, f"/api/api-keys/{key_id}/revoke", token=jwt, payload={}, method="POST")
        return 2
    servers_after = sorted((after.get("mcpServers") or {}).keys())
    if set(before) - set(servers_after):
        print("[FAIL] 合并会丢失已有连接器，未写入；key 已撤销")
        req(base, f"/api/api-keys/{key_id}/revoke", token=jwt, payload={}, method="POST")
        return 2

    with open(MCP_JSON, "w", encoding="utf-8", newline="") as f:
        f.write(new_raw)

    # 5) 落盘后复读校验
    with open(MCP_JSON, "r", encoding="utf-8", newline="") as f:
        final_raw = f.read()
    final = json.loads(final_raw)
    saved = ((final.get("mcpServers") or {}).get(MCP_NAME) or {}).get("env", {}).get("ZB_API_KEY", "")
    ok = saved == token and key_is_alive(base, saved) and set(before).issubset(set(final["mcpServers"]))
    if not ok:
        print("[FAIL] 落盘复读校验失败，请在后台撤销 id=" + key_id)
        return 2

    print("\n=== 注册完成 ===")
    print("配置文件 :", MCP_JSON)
    print("连接器   :", ", ".join(sorted(final["mcpServers"].keys())))
    print("key id   :", key_id)
    print("key 前缀 :", token[:14] + "…" + token[-4:], "（明文仅存于 mcp.json，未打印）")
    print("有效期   :", d.get("expiresAt"), f"({args.days} 天)")
    print("scopes   :", ", ".join(SCOPES))
    print("提示     : settings.write 为高敏感权限，不需要可在后台撤销后重签。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
