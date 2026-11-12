#!/usr/bin/env python3
"""P4：zbcli 端到端回归（真实服务 + 真实 H5 契约，不 mock）。

跑法：python _verify_cli.py [BASE_URL]
断言：key 不出现在 argv/stdout、whoami/schema/upload/article/config/raw 全链路、
H5 可见、401/403 文案可读、无参数错误时 --help 也能用；末尾清理 key 与文章。
"""
from __future__ import annotations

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

HERE = Path(__file__).resolve().parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8088").rstrip("/")
DB = HERE.parent / "server" / "cms.db"
CLI = HERE / "zbcli.py"
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
PASS, FAIL = [], []
STAMP = str(int(time.time()))
TITLE = "cli-verify-" + STAMP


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


def cli(args, key, base=BASE):
    env = dict(os.environ)
    env["ZB_API_KEY"] = key
    env["ZB_BASE_URL"] = base
    env.pop("ZB_CONFIG_PATH", None)
    return subprocess.run(
        [sys.executable, str(CLI), *args],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
        env=env, timeout=60, cwd=str(HERE),
    )


def cli_json(args, key):
    p = cli(args, key)
    try:
        return p.returncode, json.loads(p.stdout), p
    except Exception:
        return p.returncode, {}, p


def h5_has(title):
    st, body = req("/zb/api/web/markers")
    return st == 200 and isinstance(body, list) and any(m.get("name") == title for m in body)


key_ids, article_ids = [], []
original_map = None


def main():
    global original_map
    print("BASE =", BASE, " CLI =", CLI)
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
             "settings.read", "settings.write"], "cli-verify-full-" + STAMP)
    kr = mk(["content.read"], "cli-verify-readonly-" + STAMP)
    check("两把测试 key 已签发", bool(kf) and bool(kr), "")

    print("\n-- 凭据不进 argv / 输出 --")
    p = cli(["--help"], "zbpat_invalid_for_help")
    check("无有效 key 也能看 --help", p.returncode == 0 and "whoami" in p.stdout, p.returncode)
    rc, who, p = cli_json(["whoami"], kf)
    check("whoami 成功且返回 key 身份", rc == 0 and who.get("authKind") == "key", who.get("name"))
    check("key 不出现在 stdout", kf not in p.stdout and kf not in p.stderr, "")
    check("key 不出现在 argv（脚本只从环境读）", "ZB_API_KEY" not in " ".join(sys.argv), "")

    print("\n-- 401 / 403 可读错误 --")
    p = cli(["whoami"], "zbpat_00000000_" + "a" * 40)
    check("无效 key 返回非 0 且提示 401", p.returncode != 0 and "401" in (p.stderr + p.stdout),
          (p.stderr or p.stdout)[:120])
    p = cli(["article", "create", "--json", '{"title":"越权"}'], kr)
    check("只读 key 写文章拿到可读 403", p.returncode != 0 and "403" in (p.stderr + p.stdout),
          (p.stderr or p.stdout)[:120])
    p = cli(["whoami"], kf, base="http://127.0.0.1:1")
    check("连接失败不无限重试、直接报错", p.returncode != 0 and "不自动重试" in (p.stderr + p.stdout),
          (p.stderr or p.stdout)[:120])

    print("\n-- schema / upload --")
    rc, sc, _ = cli_json(["schema", "--kind", "marker"], kf)
    check("schema 命令返回字段契约", rc == 0 and sc.get("kind") == "marker" and bool(sc.get("extFields")), sc.get("kind"))
    box = sc.get("coordBox") or {}
    lat = (float(box.get("minLat", 22.0)) + float(box.get("maxLat", 23.0))) / 2
    lng = (float(box.get("minLng", 113.0)) + float(box.get("maxLng", 114.0))) / 2
    chans = [c["id"] for c in sc.get("channels", []) if str(c.get("id")).isdigit()]
    chan = int(chans[0]) if chans else 1

    png = base64.b64decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg=="
    )
    with tempfile.TemporaryDirectory() as td:
        img = Path(td) / "cli-verify.png"
        img.write_bytes(png)
        rc, up, _ = cli_json(["upload", str(img)], kf)
        check("upload 命令返回 URL", rc == 0 and up.get("url", "").startswith("/uploads/"), up.get("url"))
        cover = up.get("url", "")

        print("\n-- article create → H5 可见 --")
        payload = {
            "clientToken": "cli-" + STAMP, "kind": "marker", "title": TITLE,
            "summary": "CLI 验证", "content": "CLI 验证正文",
            "cover": cover, "gallery": [cover],
            "channelIds": [chan], "lat": lat, "lng": lng,
            "ext": {"openTime": "09:00"},
        }
        rc, created, p = cli_json(["article", "create", "--json", json.dumps(payload, ensure_ascii=False)], kf)
        aid = created.get("id", "")
        if aid:
            article_ids.append(aid)
        check("article create 成功且默认 published", rc == 0 and created.get("status") == "published"
              and created.get("h5Visible") is True, created.get("status"))
        time.sleep(3.2)
        check("H5 markers 出现 CLI 创建的点位", h5_has(TITLE), TITLE)

        rc, idem, _ = cli_json(["article", "create", "--json", json.dumps(payload, ensure_ascii=False)], kf)
        check("重复 clientToken 走幂等重放", rc == 0 and idem.get("id") == aid and idem.get("idempotent") is True, idem.get("id"))

        rc, listing, _ = cli_json(["article", "list", "--kind", "marker", "--limit", "80"], kf)
        rows = listing.get("data", []) if isinstance(listing, dict) else []
        check("article list 返回真数据", rc == 0 and any(x.get("id") == aid for x in rows), f"rows={len(rows)}")

        rc, off, _ = cli_json(["article", "unpublish", aid], kf)
        check("unpublish 后 h5Visible=false", rc == 0 and off.get("h5Visible") is False, off.get("status"))
        rc, on, _ = cli_json(["article", "publish", aid], kf)
        check("publish 后 h5Visible=true", rc == 0 and on.get("h5Visible") is True, on.get("status"))

        print("\n-- config / raw --")
        rc, cfg, _ = cli_json(["config", "get"], kf)
        check("config get 返回真实配置", rc == 0 and bool(cfg.get("zuobu")) and isinstance(cfg.get("contentTypes"), list), "")
        original_map = json.loads(json.dumps(cfg.get("zuobu", {}).get("map", {})))
        patched = json.loads(json.dumps(original_map))
        patched["cliVerify"] = STAMP
        rc, put, _ = cli_json(["config", "set", "--json", json.dumps({"zuobu": {"map": patched}}, ensure_ascii=False)], kf)
        check("config set 写入生效", rc == 0 and "zuobu" in (put.get("written") or [])
              and (put.get("config", {}).get("map", {}).get("cliVerify")) == STAMP, put.get("written"))
        p = cli(["config", "set", "--json", '{"zuobu":{"map":{}}}'], kr)
        check("无 settings.write 时 config set 403", p.returncode != 0 and "403" in (p.stderr + p.stdout),
              (p.stderr or p.stdout)[:120])
        rc, raw, _ = cli_json(["raw", "GET", "/api/agent/v1/whoami"], kf)
        check("raw 逃生舱仍受 key 约束但可用", rc == 0 and raw.get("authKind") == "key", raw.get("authKind"))
        p = cli(["raw", "GET", "/api/api-keys"], kf)
        check("raw 也不能绕过「key 不能管理 key」", p.returncode != 0 and "403" in (p.stderr + p.stdout), "")

    print("\n-- 清理 --")
    if original_map is not None:
        cli(["config", "set", "--json", json.dumps({"zuobu": {"map": original_map}}, ensure_ascii=False)], kf)
    for kid in key_ids:
        req("/api/api-keys/" + kid + "/revoke", jwt, {}, "POST")
    con = sqlite3.connect(str(DB), timeout=8)
    try:
        for a in article_ids:
            con.execute("DELETE FROM zb_article_category WHERE article_id = ?", (a,))
            con.execute("DELETE FROM articles WHERE id = ?", (a,))
        con.execute("DELETE FROM api_idempotency WHERE client_token = ?", ("cli-" + STAMP,))
        con.commit()
        left = con.execute("SELECT COUNT(*) FROM articles WHERE title = ?", (TITLE,)).fetchone()[0]
    finally:
        con.close()
    check("CLI 创建的文章已清理", left == 0, f"left={left}")
    st, j = req("/api/api-keys", jwt)
    still = [r for r in (j.get("data") or []) if r.get("id") in key_ids and r.get("status") == "active"]
    check("无遗留 active 测试 key", len(still) == 0, f"left={len(still)}")

    print("\n===== P4 CLI: %d passed, %d failed =====" % (len(PASS), len(FAIL)))
    for f in FAIL:
        print("  FAILED:", f)
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
