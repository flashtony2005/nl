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

随包素材（默认全部纳入）：
  静态素材：admin/dist 图标、webdist、h5dist/images、content/images（构建产物内）
            + templates/web 官网模板站、zzty-mini/images 小程序素材（构建产物外）
  业务媒体：uploads/（用户上传）、zbfiles/（附件卷）、thumbs/（预生成缩略图）
            —— 文章内容引用的 Upload/Picture/* 就靠这三个目录，缺了会大面积裂图。

默认排除：cms.db、.env、backups、target、node_modules、*.bak-*、__pycache__。
首次启动自动建空库；不带走本机凭据。想要纯静态、不带业务媒体的小包，用
--no-business-media（约 10 MB；默认含业务媒体约 290 MB）。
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
SKIP_SUFFIX = (".pyc", ".bak", ".bak-r2", ".bak-r3", ".bak-r4")

# 静态素材（随包分发，缺了会裂图/丢图标）：前端构建产物里已含的部分由 admin/dist、
# webdist、h5dist、content 覆盖；下列是**不在构建产物里、但被配置/代码引用**的补充素材。
STATIC_ASSETS = [
    # 官网旧模板静态站：site_settings.home 的 /web/img/*.jpg、/web/favicon.png
    # 与 index.html 的 /web/assets/* 全指向这里。main.rs 已挂 /web → ServeDir，
    # .env.example 里 WEB_TEMPLATE_DIR=./templates/web 锁定包内目录。
    (ROOT / "rust/server/templates/web", "server/templates/web"),
    # 小程序图片素材（logo / 首页 / img / main 等）。
    (ROOT / "zzty-mini/images", "mini-program/images"),
]

# 业务媒体：文章内容里的 Upload/Picture/* 引用就靠这三个目录，缺了会大面积裂图，
# 因此**默认随包分发**（约 300 MB）。--no-business-media 可生成纯静态小包。
# uploads/ 是用户上传、zbfiles/ 是附件卷原图、thumbs/ 是预生成缩略图（256/512/1024）。
BUSINESS_MEDIA = [
    (ROOT / "rust/server/uploads", "server/uploads"),
    (ROOT / "rust/server/zbfiles", "server/zbfiles"),
    (ROOT / "rust/server/thumbs", "server/thumbs"),
]


def collect(with_business_media: bool = True) -> tuple[list[tuple[Path, str]], list[str], list[str]]:
    """返回 (文件列表, 缺失的必需项, 缺失的可选素材)。

    必需项缺失直接 fail；可选素材（templates/web、小程序 images、业务媒体）
    缺失只告警，不阻断打包 —— 它们不是启动前提。
    """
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
    optional = list(STATIC_ASSETS) + (BUSINESS_MEDIA if with_business_media else [])
    missing = [str(src.relative_to(ROOT)) for src, _ in required if not src.exists()]
    missing_optional = [str(src.relative_to(ROOT)) for src, _ in optional if not src.exists()]
    for src, arc in required + optional:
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
    return items, missing, missing_optional


ASSETS_MANIFEST = """# zzty CMS 分发包 —— 内容清单

生成时间：{stamp}    业务媒体：{media_mode}

## 已随包分发

| 包内路径 | 来源 | 说明 |
|---|---|---|
| server/cms-server.exe | rust/server/target/debug | 后端（8088 + 5188） |
| admin/dist/ | rust/admin/dist | 管理后台 SPA + 图标 |
| server/webdist/ | rust/server/webdist | 官网 /site |
| server/h5dist/ | rust/server/h5dist | 移动站 /H5（含 images/、assets/zuobu-map.jpg） |
| server/content/ | rust/server/content | 小程序 UI 图标 /content/images/* |
| server/templates/web/ | rust/server/templates/web | 官网旧模板静态站 + /web/img/*.jpg |
| mini-program/images/ | zzty-mini/images | 小程序图片素材（logo / 首页 / img / main） |
| server/uploads/ | rust/server/uploads | 用户上传（/uploads/*） |
| server/zbfiles/ | rust/server/zbfiles | 附件卷原图（/file/api/download/Upload/Picture/*） |
| server/thumbs/ | rust/server/thumbs | 预生成缩略图 256/512/1024 |
| zzmcp/ | rust/zzmcp | MCP 工具（14 个）与 CLI |
| OPERATIONS_MANUAL.md | docs/ | 操作手册（含打包/自测/MCP） |
| smoke_test.py | scripts/ | 只读冒烟测试 |

## 未随包分发（有意为之）

- **cms.db / .env / backups/**：本机数据与凭据，首次启动自动建空库，不带走。
- **docs/shots / report-engine-promo / .workbuddy**：开发截图、历史素材、工作区数据。

## 素材路径（内容引用 → 包内落点 → 路由）

| 内容里的 URL | 包内落点 | 路由 / 解析 |
|---|---|---|
| `/content/images/*` | server/content/images/ | ServeDir /content |
| `/h5/images/*`、`/h5/assets/zuobu-map.jpg` | server/h5dist/{{images,assets}}/ | ServeDir /H5、/h5 |
| `/web/img/*`、`/web/assets/*` | server/templates/web/ | ServeDir /web（main.rs 已挂） |
| `/uploads/*` | server/uploads/ | ServeDir /uploads；UPLOAD_DIR=./uploads |
| `Upload/Picture/*`（文章 featured_image/gallery） | server/zbfiles/Upload/Picture/ | /file/api/download；ZUOBU_FILES=./zbfiles |
| `thumb/{{256,512,1024}}/…` | server/thumbs/ | /file/api/download 缩略图 |

`.env.example` 已设 `ZUOBU_FILES=./zbfiles` / `CONTENT_DIR=./content` /
`UPLOAD_DIR=./uploads` / `WEB_TEMPLATE_DIR=./templates/web`，打包实例启动即锁定包内目录，
不会误读解压目录之外的同名 zbfiles。
"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="", help="输出 zip 路径（默认 dist-release/zzty-cms-<日期>.zip）")
    ap.add_argument("--no-business-media", action="store_true",
                    help="不纳入 uploads/zbfiles/thumbs（生成约 10 MB 纯静态小包；默认全量约 300 MB）")
    args = ap.parse_args()
    with_business_media = not args.no_business_media

    items, missing, missing_optional = collect(with_business_media)
    if missing:
        print("FAIL 缺少必需文件/目录：")
        for m in missing:
            print("  -", m)
        print("请先构建后端/前端，再打包。")
        return 2
    if missing_optional:
        print("WARN 可选素材缺失（跳过，不影响启动）：")
        for m in missing_optional:
            print("  -", m)

    stamp = dt.datetime.now().strftime("%Y%m%d")
    out = Path(args.out) if args.out else ROOT / "dist-release" / f"zzty-cms-{stamp}.zip"
    out.parent.mkdir(parents=True, exist_ok=True)
    media_mode = "含业务媒体（默认）" if with_business_media else "不含业务媒体（纯静态小包）"

    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for src, arc in items:
            z.write(src, f"zzty-cms-{stamp}/{arc}")
        z.writestr(f"zzty-cms-{stamp}/server/start.cmd", START_CMD)
        z.writestr(
            f"zzty-cms-{stamp}/ASSETS_MANIFEST.md",
            ASSETS_MANIFEST.format(stamp=stamp, media_mode=media_mode),
        )

    size_mb = out.stat().st_size / 1024 / 1024
    print(f"OK   {out}")
    print(f"     {len(items) + 2} files, {size_mb:.1f} MB  ({media_mode})")
    print("     解压后双击 server/start.cmd；素材说明见包内 ASSETS_MANIFEST.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
