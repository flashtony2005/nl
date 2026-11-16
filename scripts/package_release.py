#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把已构建的 zzty CMS 打成可分发 zip（Windows / Linux 通用，零第三方依赖）。

用法（在仓库根目录）：
    python scripts/package_release.py
    python scripts/package_release.py --out D:/share/zzty-cms-20261116.zip

前提：
    rust/server/target/debug/cms-server.exe   已编译
    rust/admin/dist/index.html                 已构建
    rust/server/webdist/index.html             存在
    rust/server/h5dist/index.html              存在

刻意排除：cms.db、.env、backups、target、node_modules、*.bak-*、__pycache__。
首次启动会自动建库；不带走本机数据与凭据。
"""
from __future__ import annotations

import argparse
import datetime as dt
import os
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

START_CMD = """@echo off
setlocal
cd /d "%~dp0"
if not exist .env (
  copy .env.example .env >nul
  echo [setup] created .env from .env.example - edit it if you need other ports
)
echo [start] zzty CMS on :8088 (api) + :5188 (admin / site / H5)
echo [start] admin : http://127.0.0.1:5188/zzty/overview
echo [start] site  : http://127.0.0.1:5188/site
echo [start] h5    : http://127.0.0.1:5188/H5
echo [start] press Ctrl+C to stop
"%~dp0server\\cms-server.exe"
endlocal
"""

SKIP_DIRS = {
    "__pycache__", "node_modules", "target", "backups", "dist-release",
    ".git", ".workbuddy", "samples",
}
SKIP_SUFFIX = (".pyc", ".bak", ".bak-r2", ".bak-r3")


def collect() -> tuple[list[tuple[Path, str]], list[str]]:
    """返回 (源文件, zip 内路径) 列表 与 缺失的必需文件列表。"""
    items: list[tuple[Path, str]] = []
    required = [
        (ROOT / "rust/server/target/debug/cms-server.exe", "server/cms-server.exe"),
        (ROOT / "rust/server/.env.example", "server/.env.example"),
        (ROOT / "rust/admin/dist", "admin/dist"),
        (ROOT / "rust/server/webdist", "server/webdist"),
        (ROOT / "rust/server/h5dist", "server/h5dist"),
        (ROOT / "rust/server/content", "server/content"),
        (ROOT / "rust/zzmcp", "zzmcp"),
        (ROOT / "docs/OPERATIONS_MANUAL.md", "OPERATIONS_MANUAL.md"),
        (ROOT / "scripts/smoke_test.py", "smoke_test.py"),
    ]
    missing = [str(src.relative_to(ROOT)) for src, _ in required if not src.exists()]
    for src, arc in required:
        if src.is_file():
            items.append((src, arc))
            continue
        if not src.is_dir():
            continue
        for path in src.rglob("*"):
            rel = path.relative_to(src).as_posix()
            if any(part in SKIP_DIRS for part in rel.split("/")):
                continue
            if path.is_dir() or path.name.startswith(".") or path.name.endswith(SKIP_SUFFIX):
                continue
            items.append((path, f"{arc}/{rel}"))
    return items, missing


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="", help="输出 zip 路径（默认 dist-release/zzty-cms-<日期>.zip）")
    args = ap.parse_args()

    items, missing = collect()
    if missing:
        print("FAIL 缺少必需文件/目录：")
        for m in missing:
            print("  -", m)
        print("请先构建后端/前端，再打包。")
        return 2

    stamp = dt.datetime.now().strftime("%Y%m%d")
    out = Path(args.out) if args.out else ROOT / "dist-release" / f"zzty-cms-{stamp}.zip"
    out.parent.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for src, arc in items:
            z.write(src, f"zzty-cms-{stamp}/{arc}")
        z.writestr(f"zzty-cms-{stamp}/server/start.cmd", START_CMD)

    size_mb = out.stat().st_size / 1024 / 1024
    print(f"OK   {out}")
    print(f"     {len(items) + 1} files, {size_mb:.1f} MB")
    print("     解压后双击 server/start.cmd；详见包内 OPERATIONS_MANUAL.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
