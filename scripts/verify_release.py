#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""开箱验收：一条命令证明「解压即启动、启动即有完整效果」。

    python verify.py                                  # 包内运行，默认 8088 + 5188
    python verify.py --api-url http://127.0.0.1:18088 --site-url http://127.0.0.1:15188
    python verify.py --no-open                        # 不自动弹浏览器（CI / SSH）

它同时验三件事（全部只读，不写库）：
  1) 服务层：两个端口健康、12 域 registry 未降级、关键只读端点 200；
  2) 数据层：种子库确实带内容（文章/分类/字典/站点配置非空）；
  3) 素材层：DB 里的图片引用逐个发 HTTP，必须返回真图（不是 SVG 占位图）。
最后自动打开四端页面并写 VERIFY_REPORT.md。

退出码：0 = 全部通过（可放心演示）；1 = 有 FAIL；2 = 参数/网络不可用。
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sqlite3
import sys
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent

# 显式绕开系统代理：本机 v2rayN 常把代理指向无人监听的端口，
# 会让 urllib 报 ENOTFOUND / ConnectionRefused，看上去像服务没起来。
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))

# 与 asset_path_audit.py 同款引用识别，避开 http(s) 外链（配色等由前端兜底）
PAT = re.compile(
    r"(?:/|[A-Za-z0-9_.-]+/)*(?:content/images|uploads|web/img|h5/assets|"
    r"h5/images|Upload/Picture)/[A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|gif|webp|avif)",
    re.I,
)

MAGIC = (
    (b"\xff\xd8\xff", "JPEG"),
    (b"\x89PNG\r\n\x1a\n", "PNG"),
    (b"GIF87a", "GIF"),
    (b"GIF89a", "GIF"),
    (b"RIFF", "WEBP/RIFF"),
)

HEALTH = ["/healthz", "/zb/api/v2/health"]
DATA_ENDPOINTS = [
    "/zb/api/v2/kinds",
    "/zb/api/v2/site_template",
    "/zb/api/v2/course?limit=5",
    "/zb/api/v2/venue?limit=5",
    "/zb/api/v2/event?limit=5",
    "/zb/api/v2/dict/kcyylx",
]


def get(url: str, timeout: int = 8):
    req = urllib.request.Request(url, headers={"Accept": "*/*"})
    with OPENER.open(req, timeout=timeout) as r:
        return r.status, r.headers, r.read()


def find_db(explicit: str = "") -> Path | None:
    if explicit:
        p = Path(explicit)
        return p if p.is_file() else None
    for cand in (
        HERE / "server/cms.db",                 # 包内：verify.py 在包根
        HERE.parent / "rust/server/cms.db",     # 源码：scripts/verify_release.py
        HERE / "cms.db",
    ):
        if cand.is_file():
            return cand
    return None


def db_stats(db: Path) -> dict:
    con = sqlite3.connect(str(db))
    con.execute("PRAGMA query_only=ON")
    out: dict = {}
    try:
        for key, sql in {
            "articles_published": "select count(*) from articles where status='published'",
            "articles_total": "select count(*) from articles",
            "categories": "select count(*) from category",
            "dictionary": "select count(*) from dictionary",
            "content_types": "select count(*) from content_types",
            "site_settings": "select count(*) from site_settings",
        }.items():
            try:
                out[key] = con.execute(sql).fetchone()[0]
            except sqlite3.Error:
                out[key] = 0
        # 抽素材引用：优先首页轮播 + 文章封面，去重后取前 16 个
        refs: list[str] = []
        for r in con.execute(
            "select featured_image,gallery,content from articles "
            "where status='published' order by kind='home_slot' desc, id limit 60"
        ):
            for col in r:
                for m in PAT.findall(str(col or "")):
                    if m not in refs:
                        refs.append(m)
        for r in con.execute("select value from site_settings where key in ('home','zuobu.map')"):
            for m in PAT.findall(str(r[0] or "")):
                if m not in refs:
                    refs.append(m)
        out["sample_refs"] = refs[:16]
    finally:
        con.close()
    return out


def payload_size(data) -> int:
    """统计信封 data 里的条目数：兼容 list 与 {items/list/rows/kinds:[...]} 两种形态。"""
    if isinstance(data, list):
        return len(data)
    if isinstance(data, dict):
        for key in ("items", "list", "rows", "kinds"):
            v = data.get(key)
            if isinstance(v, list):
                return len(v)
        return len(data)
    return 0


def check_image(url: str) -> tuple[bool, str]:
    status, headers, body = get(url, timeout=8)
    ct = (headers.get("content-type") or "").lower()
    if not (200 <= status < 300):
        return False, f"HTTP {status}"
    if "svg" in ct:
        return False, "SVG 占位图（非真实素材）"
    fmt = next((name for magic, name in MAGIC if body.startswith(magic)), "")
    if fmt:
        return True, f"{fmt} {len(body)//1024}KB"
    # 少数 webp/avif 无标准 magic 头，按 content-type + 长度兜底
    if ct.startswith("image/") and len(body) > 512:
        return True, f"{ct.split(';')[0]} {len(body)//1024}KB"
    return False, f"非图片：ct={ct[:30]} len={len(body)}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--api-url", default="http://127.0.0.1:8088")
    ap.add_argument("--site-url", default="http://127.0.0.1:5188")
    ap.add_argument("--db", default="", help="种子库路径（默认自动探测包内 server/cms.db）")
    ap.add_argument("--wait", type=int, default=60, help="等待服务就绪秒数")
    ap.add_argument("--no-open", action="store_true", help="不自动打开浏览器")
    ap.add_argument("--report", default="", help="报告输出路径（默认 VERIFY_REPORT.md）")
    args = ap.parse_args()

    api = args.api_url.rstrip("/")
    site = args.site_url.rstrip("/")
    results: list[tuple[str, bool, str]] = []

    def add(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, ok, detail))
        print(f"{'PASS' if ok else 'FAIL'} {name:<42} {detail}")

    print("=== zzty CMS 开箱验收 ===")
    print(f"API  : {api}")
    print(f"SITE : {site}")
    print(f"TIME : {dt.datetime.now().isoformat(timespec='seconds')}\n")

    # ── 0. 等服务就绪 ────────────────────────────────────────────────
    ready = False
    for _ in range(max(1, args.wait // 2)):
        try:
            get(api + "/healthz", timeout=3)
            get(site + "/site", timeout=3)
            ready = True
            break
        except Exception:
            import time
            time.sleep(2)
    add("服务就绪（API + 站点）", ready, "" if ready else f"等待 {args.wait}s 仍未就绪")
    if not ready:
        print("\n服务未启动。请先双击 server/start.cmd，保持窗口开着，再运行本脚本。")
        return 1

    # ── 1. 服务层 ────────────────────────────────────────────────────
    for p in HEALTH:
        try:
            status, _, _ = get(api + p)
            add(f"健康探针 {p}", status == 200, f"status={status}")
        except Exception as e:
            add(f"健康探针 {p}", False, f"{type(e).__name__}: {e}")

    try:
        status, _, body = get(api + "/zb/api/v2/registry")
        reg = ((json.loads(body.decode("utf-8", "replace")).get("data")) or {})
        ok = status == 200 and bool(reg.get("enabled")) and not reg.get("degraded")
        add("R3 注册表自检", ok,
            f"kinds={len(reg.get('kinds') or [])} degraded={reg.get('degraded')}")
    except Exception as e:
        add("R3 注册表自检", False, f"{type(e).__name__}: {e}")

    for p in DATA_ENDPOINTS:
        try:
            status, _, body = get(api + p)
            ok = status == 200
            detail = f"status={status}"
            if ok:
                d = json.loads(body.decode("utf-8", "replace"))
                n = payload_size(d.get("data", d))
                detail += f" items={n}"
                if n == 0:
                    ok = False  # 端点 200 但空数据，说明种子库没生效
            add(f"只读端点 {p}", ok, detail)
        except Exception as e:
            add(f"只读端点 {p}", False, f"{type(e).__name__}: {e}")

    # ── 2. 数据层：种子库确实带内容 ──────────────────────────────────
    db = find_db(args.db)
    stats: dict = {}
    if db is None:
        add("种子库内置（cms.db）", False, "未找到 server/cms.db")
    else:
        stats = db_stats(db)
        need = ("articles_published", "categories", "dictionary", "content_types", "site_settings")
        ok = all(stats.get(k, 0) > 0 for k in need)
        add("种子库内置（cms.db）", ok,
            f"文章 {stats.get('articles_published')} / 分类 {stats.get('categories')} / "
            f"字典 {stats.get('dictionary')} / 站点 {stats.get('site_settings')}")

    # ── 3. 素材层：真实可达（非 SVG 占位） ───────────────────────────
    refs = stats.get("sample_refs") or []
    if not refs:
        add("素材真实可达（抽样）", False, "DB 中未抽到素材引用")
    else:
        bad: list[str] = []
        for ref in refs:
            url = site + (ref if ref.startswith("/") else "/file/api/download/" + ref)
            try:
                ok, detail = check_image(url)
            except Exception as e:
                ok, detail = False, f"{type(e).__name__}: {e}"
            if not ok:
                bad.append(f"{ref} -> {detail}")
        add("素材真实可达（抽样）", not bad,
            f"{len(refs) - len(bad)}/{len(refs)} 真图" + ("" if not bad else "；异常：" + "; ".join(bad[:3])))

    # ── 4. 登录可用 ──────────────────────────────────────────────────
    try:
        req = urllib.request.Request(
            api + "/api/auth/login",
            data=json.dumps({"username": "owner", "password": "demo1234"}).encode("utf-8"),
            headers={"content-type": "application/json"},
            method="POST",
        )
        with OPENER.open(req, timeout=8) as r:
            status, body = r.status, r.read()
        token = ((json.loads(body.decode("utf-8", "replace")).get("data") or {}).get("token") or "")
        add("默认账号可登录（owner/demo1234）", status == 200 and bool(token),
            f"status={status} token={'yes' if token else 'no'}")
    except Exception as e:
        add("默认账号可登录（owner/demo1234）", False, f"{type(e).__name__}: {e}")

    # ── 5. 前端页面能开 ──────────────────────────────────────────────
    pages = {
        "官网 /site": site + "/site",
        "移动站 /H5": site + "/H5",
        "后台 /zzty/overview": site + "/zzty/overview",
    }
    for name, url in pages.items():
        try:
            status, _, body = get(url)
            ok = status == 200 and len(body) > 400 and b"<" in body[:2000]
            add(f"页面可打开 {name}", ok, f"status={status} bytes={len(body)}")
        except Exception as e:
            add(f"页面可打开 {name}", False, f"{type(e).__name__}: {e}")

    # ── 汇总 ─────────────────────────────────────────────────────────
    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    all_ok = passed == total
    print(f"\n{'VERIFY PASS' if all_ok else 'VERIFY FAIL'}：{passed}/{total} 项通过")
    if all_ok:
        print("结论：解压包开箱即用，内容/素材/四端效果完整，可直接演示。")

    report = Path(args.report) if args.report else (HERE / "VERIFY_REPORT.md")
    lines = [
        "# zzty CMS 开箱验收报告",
        "",
        f"- 时间：{dt.datetime.now().isoformat(timespec='seconds')}",
        f"- API：{api}",
        f"- SITE：{site}",
        f"- 种子库：{db if db else '未找到'}",
        f"- 结论：**{'PASS' if all_ok else 'FAIL'}（{passed}/{total}）**",
        "",
        "| 检查项 | 结果 | 详情 |",
        "|---|---|---|",
    ]
    for name, ok, detail in results:
        lines.append(f"| {name} | {'PASS' if ok else 'FAIL'} | {detail.replace('|', '/')} |")
    if stats:
        lines += [
            "",
            "## 内置数据量",
            "",
            "| 指标 | 数量 |",
            "|---|---|",
        ] + [f"| {k} | {v} |" for k, v in stats.items() if k != "sample_refs"]
    lines += [
        "",
        "## 四端地址",
        "",
        f"- 后台：{site}/zzty/overview",
        f"- 官网：{site}/site",
        f"- H5：{site}/H5",
        f"- 健康检查：{api}/healthz",
        "",
    ]
    try:
        report.write_text("\n".join(lines), encoding="utf-8")
        print(f"报告 -> {report}")
    except Exception as e:
        print(f"[warn] 报告写入失败：{e}")

    if not args.no_open and all_ok:
        for url in (site + "/site", site + "/H5", site + "/zzty/overview"):
            try:
                webbrowser.open(url)
            except Exception:
                pass
        print("已在默认浏览器打开官网 / H5 / 后台三个页面。")

    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
