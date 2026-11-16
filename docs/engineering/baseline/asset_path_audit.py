#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""素材路径审计（只读）：扫描 DB 内容里的图片引用，逐条判定"URL→落点→路由→状态"。

用途：R4 素材路径统一规划的 before/after 证据 + 后续回归护栏。
零第三方依赖，走 sqlite3 只读连接（兼容 WAL）。

用法：
    python docs/engineering/baseline/asset_path_audit.py
    python docs/engineering/baseline/asset_path_audit.py --json out.json
"""
from __future__ import annotations

import argparse
import json
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DB = ROOT / "rust/server/cms.db"

# 内容里出现的图片引用（URL 或相对路径）
PAT = re.compile(
    r"(?:/|[A-Za-z0-9_.-]+/)*(?:content/images|uploads|files|web/img|h5/assets|"
    r"h5/images|assets|images|Upload/Picture)/[A-Za-z0-9_./-]+\."
    r"(?:png|jpg|jpeg|gif|webp|svg|avif|mp4)",
    re.I,
)

# URL 前缀 → (磁盘目录, 路由是否已挂载, 说明)
PREFIX_MAP = {
    "/content/images/": ("rust/server/content/images", True, "小程序 UI 图标，ServeDir /content"),
    "/web/img/": ("rust/server/templates/web/img", True, "旧模板站素材，R4-assets 起 ServeDir /web 已挂"),
    "/web/assets/": ("rust/server/templates/web/assets", True, "旧模板站资源，ServeDir /web"),
    "/h5/assets/": ("rust/server/h5dist/assets", True, "H5 静态图（zuobu-map），ServeDir /h5"),
    "/h5/images/": ("rust/server/h5dist/images", True, "H5 首页图，ServeDir /H5"),
    "/site/": ("rust/server/webdist", True, "官网 ServeDir /site"),
    "/uploads/": ("rust/server/uploads", True, "用户上传，ServeDir /uploads"),
}

# 特殊：裸相对路径 Upload/Picture/* 走附件卷 /file/api/download/
ATTACH_PREFIX = "Upload/Picture/"


def classify(ref: str) -> dict:
    for prefix, (disk, mounted, note) in sorted(PREFIX_MAP.items(), key=lambda x: -len(x[0])):
        if ref.startswith(prefix):
            rel = ref[len(prefix):]
            p = ROOT / disk / rel
            return {
                "ref": ref,
                "kind": "static",
                "prefix": prefix,
                "disk": str(p.relative_to(ROOT)).replace("\\", "/"),
                "exists": p.exists(),
                "mounted": mounted,
                "note": note,
            }
    if ATTACH_PREFIX in ref or ref.startswith("thumb/"):
        rel = ref.split(ATTACH_PREFIX, 1)[-1] if ATTACH_PREFIX in ref else ref
        p = ROOT / "rust/server/zbfiles" / rel
        p2 = ROOT / "rust/server/zbfiles" / ATTACH_PREFIX / rel
        return {
            "ref": ref,
            "kind": "attachment",
            "prefix": "/file/api/download/",
            "disk": str(p2.relative_to(ROOT)).replace("\\", "/"),
            "exists": p.exists() or p2.exists(),
            "mounted": True,
            "note": "附件卷经 normRel→/file/api/download；不含在默认包，--with-business-media 可选",
        }
    return {"ref": ref, "kind": "unknown", "prefix": "", "disk": "", "exists": False,
            "mounted": False, "note": "未识别前缀"}


def scan_db() -> list[dict]:
    con = sqlite3.connect(str(DB))
    con.execute("PRAGMA query_only=ON")
    refs: dict[str, set[str]] = {}

    def add(ref: str, where: str):
        refs.setdefault(ref, set()).add(where)

    # articles 图片字段
    for r in con.execute("SELECT id,featured_image,gallery,content,ext_json FROM articles"):
        for col in (1, 2, 3, 4):
            for m in PAT.findall(str(r[col] or "")):
                add(m, f"articles#{r[0]}.{col}")

    # category / content_types / media_items
    for table, cols in (("category", ("icon", "cover")),
                        ("content_types", ("icon",)),
                        ("media_items", ("thumbnail", "url"))):
        try:
            info = [x[1] for x in con.execute(f"PRAGMA table_info({table})")]
            use = [c for c in cols if c in info]
            if not use:
                continue
            sql = "SELECT id," + ",".join(use) + f" FROM {table}"
            for r in con.execute(sql):
                for i in range(1, len(use) + 1):
                    for m in PAT.findall(str(r[i] or "")):
                        add(m, f"{table}#{r[0]}.{use[i-1]}")
        except Exception:
            pass

    # site_settings 全部键（home / zuobu.* 等）
    for r in con.execute("SELECT key,value FROM site_settings"):
        for m in PAT.findall(str(r[1] or "")):
            add(m, f"site_settings:{r[0]}")

    con.close()
    out = []
    for ref, where in sorted(refs.items()):
        d = classify(ref)
        d["where"] = sorted(where)
        out.append(d)
    return out


def probe_http(rows: list[dict], base: str) -> None:
    """对每个引用发 HEAD/GET，写入 http_status / http_ct / http_len / http_ok。

    http_ok = 2xx 且 content-type 是图片/音视频（排除 files.rs 的 SVG 占位兜底）。
    """
    import urllib.request
    import urllib.error

    for r in rows:
        ref = r["ref"]
        url = base.rstrip("/") + (ref if ref.startswith("/") else "/file/api/download/" + ref)
        try:
            req = urllib.request.Request(url, method="GET")
            with urllib.request.urlopen(req, timeout=5) as resp:
                body = resp.read()
                ct = resp.headers.get("content-type", "").lower()
                status = resp.status
        except urllib.error.HTTPError as e:
            status, ct, body = e.code, e.headers.get("content-type", "").lower(), b""
        except Exception as e:
            status, ct, body = 0, str(e)[:40], b""
        good_ct = any(t in ct for t in ("image/", "video/", "audio/", "octet-stream"))
        r["http_status"] = status
        r["http_ct"] = ct.split(";")[0]
        r["http_len"] = len(body)
        r["http_ok"] = bool(200 <= status < 300 and good_ct)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", default="", help="写出 JSON 报告路径")
    ap.add_argument("--base-url", default="", help="运行实例基址（如 http://127.0.0.1:5188）；给出则实测 HTTP 状态")
    args = ap.parse_args()

    rows = scan_db()
    if args.base_url:
        probe_http(rows, args.base_url)
        ok = sum(1 for r in rows if r.get("http_ok"))
        bad = [r for r in rows if not r.get("http_ok")]

        print(f"素材路径审计（HTTP 实测 @ {args.base_url}）：共 {len(rows)} 个引用，{ok} 返回真实资源，{len(bad)} 异常\n")
        print(f"{'引用':<52} {'状态':<5} {'长度':<9} {'类型':<18} 来源")
        print("-" * 104)
        for r in rows:
            print(f"{r['ref'][:51]:<52} {r.get('http_status', 0):<5} "
                  f"{r.get('http_len', 0):<9} {r.get('http_ct', '')[:17]:<18} {','.join(r['where'][:1])}")
        print()
        if bad:
            print("HTTP 异常引用：")
            for r in bad:
                print(f"  - {r['ref']}  status={r.get('http_status')} ct={r.get('http_ct')} len={r.get('http_len')}")
    else:
        ok = sum(1 for r in rows if r["exists"] and r["mounted"])
        bad_static = [r for r in rows if r["kind"] == "static" and not (r["exists"] and r["mounted"])]

        print(f"素材路径审计（静态落点）：共 {len(rows)} 个引用，{ok} 可达，{len(bad_static)} 个静态引用可达性异常\n")
        print(f"{'引用':<52} {'类型':<10} {'文件':<6} {'路由':<6} 来源")
        print("-" * 100)
        for r in rows:
            mark = "OK" if (r["exists"] and r["mounted"]) else "MISS"
            print(f"{r['ref'][:51]:<52} {r['kind']:<10} {mark:<6} "
                  f"{'Y' if r['mounted'] else 'N':<6} {','.join(r['where'][:2])}")
        print()
        if bad_static:
            print("可达性异常的静态引用：")
            for r in bad_static:
                print(f"  - {r['ref']}  ({r['note']})")

    if args.json:
        bad_count = len(bad) if args.base_url else len(bad_static)
        Path(args.json).write_text(
            json.dumps({"total": len(rows), "ok": ok, "bad": bad_count,
                        "mode": "http" if args.base_url else "static", "rows": rows},
                       ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        print(f"\nJSON -> {args.json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
