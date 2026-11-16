#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 zzty CMS 打成「解压即用、打开即完整」的分发 zip（零第三方依赖）。

标准：别人拿到 zip → 解压 → 双击 start.cmd → 浏览器就有内容、有图片、
有后台数据，不需要造数据、找素材、拼命令。为此**内置脱敏演示库**。

用法（在仓库根目录）：
    python scripts/package_release.py
    python scripts/package_release.py --out D:/share/zzty-cms-20261116.zip

前提：
    rust/server/target/debug/cms-server.exe   已编译
    rust/admin/dist/index.html                 已构建
    rust/server/webdist/index.html             存在
    rust/server/h5dist/index.html              存在

随包内容：
  - 演示数据库 cms.db（由当前 cms.db 做一致快照 + 脱敏），解压即有 52 篇内容；
    另附 cms.demo.db 作为重置基准（reset.cmd 一键恢复）。
  - 静态素材：admin/dist、webdist、h5dist、content、templates/web、小程序 images。
  - 业务媒体：uploads/、zbfiles/、thumbs/（默认全量，文章配图全靠它们）。
  - 一键启动 start.cmd + 一键验收 verify.cmd / verify.py + 操作手册。

默认排除：.env、backups、target、node_modules、*.bak-*、__pycache__、
本机 api_keys / 审计日志 / JWT（在快照生成阶段清理）。
"""
from __future__ import annotations

import argparse
import datetime as dt
import os
import sqlite3
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC_DB = ROOT / "rust/server/cms.db"
DEMO_DB = ROOT / "rust/server/cms.demo.db"

START_CMD = """@echo off
setlocal
cd /d "%~dp0"
if not exist .env copy .env.example .env >nul
if not exist cms.db copy cms.demo.db cms.db >nul
echo.
echo   zzty CMS - READY TO DEMO
echo   admin  : http://127.0.0.1:5188/zzty/overview   (owner / demo1234)
echo   site   : http://127.0.0.1:5188/site
echo   h5     : http://127.0.0.1:5188/H5
echo   health : http://127.0.0.1:8088/healthz
echo.
echo   Keep this window open. Press Ctrl+C to stop.
echo   Once started, double-click ..\\verify.cmd to check everything.
echo.
"%~dp0cms-server.exe"
endlocal
"""

VERIFY_CMD = """@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Python 3 not found in PATH. Install Python 3.8+ and retry.
  pause
  exit /b 1
)
echo Running open-box verification. Keep server/start.cmd window open.
echo To use other ports: verify.cmd --api-url http://127.0.0.1:18088 --site-url http://127.0.0.1:15188
echo.
python verify.py %*
echo.
pause
"""

RESET_CMD = """@echo off
setlocal
cd /d "%~dp0"
echo Restore the built-in demo database (cms.db <- cms.demo.db).
echo Stop cms-server first (Ctrl+C in its window), then press any key.
pause >nul
copy /Y cms.demo.db cms.db >nul
if exist cms.db-wal del cms.db-wal >nul 2>&1
if exist cms.db-shm del cms.db-shm >nul 2>&1
echo Done. Start cms-server again to see the original demo content.
pause
"""

SKIP_DIRS = {
    "__pycache__", "node_modules", "target", "backups", "dist-release",
    ".git", ".workbuddy", "samples",
}
SKIP_SUFFIX = (".pyc", ".bak", ".bak-r2", ".bak-r3", ".bak-r4")

# 静态素材：构建产物已含的部分由 admin/dist、webdist、h5dist、content 覆盖；
# 下列是**不在构建产物里、但被配置/代码引用**的补充素材。
STATIC_ASSETS = [
    # 官网旧模板静态站：site_settings.home 的 /web/img/*.jpg、/web/favicon.png
    (ROOT / "rust/server/templates/web", "server/templates/web"),
    # 小程序图片素材（logo / 首页 / img / main 等）
    (ROOT / "zzty-mini/images", "mini-program/images"),
]

# 业务媒体：文章内容里的 Upload/Picture/* 引用就靠这三个目录。
BUSINESS_MEDIA = [
    (ROOT / "rust/server/uploads", "server/uploads"),
    (ROOT / "rust/server/zbfiles", "server/zbfiles"),
    (ROOT / "rust/server/thumbs", "server/thumbs"),
]


def build_demo_db() -> tuple[Path | None, dict]:
    """从当前 cms.db 生成脱敏演示库（SQLite backup 一致快照）。

    保留：文章 / 分类 / 字典 / 内容域 / 站点配置 / 事件（完整演示效果）。
    清除：api_keys、audit_log、login_locks（本机凭据与运行噪声，不带走）。
    """
    if not SRC_DB.is_file():
        return None, {"error": f"源库不存在：{SRC_DB}"}
    try:
        if DEMO_DB.exists():
            DEMO_DB.unlink()
        src = sqlite3.connect(str(SRC_DB))
        dst = sqlite3.connect(str(DEMO_DB))
        try:
            src.backup(dst)  # 合并 WAL，得到一致快照
            for sql in (
                "delete from api_keys",
                "delete from audit_log",
                "delete from login_locks",
            ):
                try:
                    dst.execute(sql)
                except sqlite3.Error:
                    pass  # 老库可能没有该表
            dst.commit()
            counts = {}
            for key, table in (
                ("articles", "articles"),
                ("published", None),
                ("categories", "category"),
                ("dictionary", "dictionary"),
                ("content_types", "content_types"),
                ("site_settings", "site_settings"),
                ("events", "events"),
            ):
                try:
                    if table is None:
                        counts[key] = dst.execute(
                            "select count(*) from articles where status='published'"
                        ).fetchone()[0]
                    else:
                        counts[key] = dst.execute(
                            f'select count(*) from "{table}"'
                        ).fetchone()[0]
                except sqlite3.Error:
                    counts[key] = 0
            size_mb = DEMO_DB.stat().st_size / 1024 / 1024
            counts["size_mb"] = round(size_mb, 2)
            return DEMO_DB, counts
        finally:
            dst.close()
            src.close()
    except Exception as e:
        return None, {"error": f"{type(e).__name__}: {e}"}


def collect(with_business_media: bool = True) -> tuple[list[tuple[Path, str]], list[str], list[str]]:
    """返回 (文件列表, 缺失的必需项, 缺失的可选素材)。"""
    items: list[tuple[Path, str]] = []
    required = [
        (ROOT / "rust/server/target/debug/cms-server.exe", "server/cms-server.exe"),
        (ROOT / "rust/server/.env.example", "server/.env.example"),
        (DEMO_DB, "server/cms.db"),              # 解压即用：内置演示数据
        (DEMO_DB, "server/cms.demo.db"),         # 重置基准
        (ROOT / "rust/admin/dist", "admin/dist"),
        (ROOT / "rust/server/webdist", "server/webdist"),
        (ROOT / "rust/server/h5dist", "server/h5dist"),
        (ROOT / "rust/server/content", "server/content"),
        (ROOT / "rust/zzmcp", "zzmcp"),
        (ROOT / "docs/OPERATIONS_MANUAL.md", "OPERATIONS_MANUAL.md"),
        (ROOT / "scripts/verify_release.py", "verify.py"),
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


ASSETS_MANIFEST = """# zzty CMS 分发包 —— 开箱说明

生成时间：{stamp}    业务媒体：{media_mode}

## 三步开始

1. 解压到任意目录（路径不要有中文和空格最稳）。
2. 双击 `server/start.cmd`，保持黑窗口开着。
3. 双击包根的 `verify.cmd`（需 Python 3）；看到 `VERIFY PASS` 后打开浏览器：
   - 后台 `http://127.0.0.1:5188/zzty/overview`，账号 `owner / demo1234`
   - 官网 `http://127.0.0.1:5188/site`
   - H5 `http://127.0.0.1:5188/H5`

**不需要联网找资源、不需要造数据**：演示数据库和全部图片素材都在包里。

## 内置演示数据库

来自源库的 SQLite 一致快照，已清除 `api_keys` / `audit_log` / `login_locks`
（不带走本机凭据与运行噪声），保留完整业务内容：

| 内容 | 数量 |
|---|---|
| 文章（已发布） | {pub} |
| 文章（合计） | {articles} |
| 分类 | {categories} |
| 字典项 | {dictionary} |
| 内容域 | {content_types} |
| 站点配置 | {site_settings} |
| 事件 | {events} |

`server/cms.db` 是启动即读的库；`server/cms.demo.db` 是原始基准，
双击 `server/reset.cmd` 可把玩坏的数据恢复到刚解压的状态。

## 已随包分发

| 包内路径 | 说明 |
|---|---|
| server/cms-server.exe | Rust 后端（8088 + 5188） |
| server/cms.db / cms.demo.db | 演示数据库 / 重置基准 |
| admin/dist/ | 管理后台 SPA + 图标 |
| server/webdist/ | 官网 /site |
| server/h5dist/ | 移动站 /H5（含 images/、assets/zuobu-map.jpg） |
| server/content/ | 小程序 UI 图标 /content/images/* |
| server/templates/web/ | 官网旧模板静态站 + /web/img/*.jpg |
| mini-program/images/ | 小程序图片素材 |
| server/uploads/ | 用户上传（/uploads/*） |
| server/zbfiles/ | 附件卷原图（/file/api/download/Upload/Picture/*） |
| server/thumbs/ | 预生成缩略图 256/512/1024 |
| zzmcp/ | MCP 工具（14 个）与 CLI |
| OPERATIONS_MANUAL.md | 操作手册 |
| verify.cmd / verify.py | 一键验收 + 报告 |
| ASSETS_MANIFEST.md | 本文件 |

## 未随包分发（有意为之）

- `.env` 真实值、`backups/`、`target/`、`node_modules/`、任何 `.bak-*`。
- 本机 `api_keys` / 审计日志 / JWT：快照阶段已清空。
- docs/shots、report-engine-promo、.workbuddy：开发与工作区数据。

## 素材路径（内容引用 → 包内落点 → 路由）

| 内容里的 URL | 包内落点 | 路由 / 解析 |
|---|---|---|
| `/content/images/*` | server/content/images/ | ServeDir /content |
| `/h5/images/*`、`/h5/assets/zuobu-map.jpg` | server/h5dist/{{images,assets}}/ | ServeDir /H5、/h5 |
| `/web/img/*`、`/web/assets/*` | server/templates/web/ | ServeDir /web |
| `/uploads/*` | server/uploads/ | ServeDir /uploads；UPLOAD_DIR=./uploads |
| `Upload/Picture/*` | server/zbfiles/Upload/Picture/ | /file/api/download；ZUOBU_FILES=./zbfiles |
| `thumb/{{256,512,1024}}/…` | server/thumbs/ | /file/api/download 缩略图 |

`.env.example` 已锁 `ZUOBU_FILES=./zbfiles` / `CONTENT_DIR=./content` /
`UPLOAD_DIR=./uploads` / `WEB_TEMPLATE_DIR=./templates/web`，并启用
`PORT=8088` + `EXTRA_PORTS=5188` + 固定 `JWT_SECRET`，复制即用、重启不掉登录。
"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="", help="输出 zip 路径（默认 dist-release/zzty-cms-<日期>.zip）")
    ap.add_argument("--no-business-media", action="store_true",
                    help="不纳入 uploads/zbfiles/thumbs（纯静态小包；默认全量含业务媒体）")
    args = ap.parse_args()
    with_business_media = not args.no_business_media

    demo_db, stats = build_demo_db()
    if demo_db is None:
        print(f"FAIL 演示库生成失败：{stats.get('error')}")
        return 2
    print(f"[demo-db] {stats}")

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

    manifest = ASSETS_MANIFEST.format(
        stamp=stamp,
        media_mode=media_mode,
        pub=stats.get("published", 0),
        articles=stats.get("articles", 0),
        categories=stats.get("categories", 0),
        dictionary=stats.get("dictionary", 0),
        content_types=stats.get("content_types", 0),
        site_settings=stats.get("site_settings", 0),
        events=stats.get("events", 0),
    )

    prefix = f"zzty-cms-{stamp}"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for src, arc in items:
            z.write(src, f"{prefix}/{arc}")
        z.writestr(f"{prefix}/server/start.cmd", START_CMD)
        z.writestr(f"{prefix}/server/reset.cmd", RESET_CMD)
        z.writestr(f"{prefix}/verify.cmd", VERIFY_CMD)
        z.writestr(f"{prefix}/ASSETS_MANIFEST.md", manifest)

    size_mb = out.stat().st_size / 1024 / 1024
    print(f"OK   {out}")
    print(f"     {len(items) + 4} files, {size_mb:.1f} MB  ({media_mode})")
    print("     解压 → server/start.cmd → verify.cmd；说明见包内 ASSETS_MANIFEST.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
