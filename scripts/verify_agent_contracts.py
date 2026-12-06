#!/usr/bin/env python3
"""把过去写在 markdown 里的工程约定变成可执行断言（零第三方依赖）。

这些规则以前散落在根目录规格文档和工作记忆里，靠人读、靠人记，实测
217 个会话中大部分文档只写不读。现在规则只有这一份，且每次提交都能跑。

用法：python scripts/verify_agent_contracts.py
退出码：0 全部通过；1 有违规。
"""
from __future__ import annotations

import json
import re
import sqlite3
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MINI = ROOT / "zzty-mini"
DB = ROOT / "rust" / "server" / "cms.db"

fails: list[str] = []
checks = 0
skipped: list[str] = []


def check(ok: bool, msg: str) -> None:
    global checks
    checks += 1
    if not ok:
        fails.append(msg)


def rel(p: Path) -> str:
    try:
        return str(p.relative_to(ROOT)).replace("\\", "/")
    except ValueError:
        return str(p)


# ── 1. 小程序分包边界 ────────────────────────────────────────────────
app = json.loads((MINI / "app.json").read_text(encoding="utf-8"))
main_pages = app.get("pages", [])
sub = app.get("subPackages", app.get("subpackages", []))
detail_like = re.compile(r"(detail|info|channels|partner|train|study|goods|company)")

check(len(main_pages) <= 5, f"主包页面过多：{main_pages}")
for p in main_pages:
    check(not detail_like.search(p), f"详情页不得放主包：{p}")
    for ext in (".js", ".json", ".wxml", ".wxss"):
        check((MINI / (p + ext)).exists(), f"主包页面缺文件：{p}{ext}")

for pkg in sub:
    root = pkg.get("root", "")
    for p in pkg.get("pages", []):
        for ext in (".js", ".json", ".wxml", ".wxss"):
            check((MINI / root / (p + ext)).exists(), f"分包页面缺文件：{root}/{p}{ext}")

# pkg 内不得写死 /pages/... 跳转；tabBar 目标除外（switchTab 必须用主包路径）。
tab_targets = {"/" + it["pagePath"].lstrip("/")
               for it in app.get("tabBar", {}).get("list", [])}
for path in (MINI / "pkg").rglob("*"):
    if path.suffix not in {".js", ".wxml"}:
        continue
    text = path.read_text(encoding="utf-8", errors="replace")
    for m in re.finditer(r"['\"](/(?:pages|pkg/pages)/[A-Za-z0-9_/-]+)['\"]", text):
        target = m.group(1)
        check(target in tab_targets or "/pkg/" in target,
              f"{rel(path)} 用了分包内绝对路径 {target}")

# ── 2. 图片规约 ──────────────────────────────────────────────────────
main_data = MINI / "images" / "data"
pkg_data = MINI / "pkg" / "images" / "data"
allowed = re.compile(r"^(slot_|a_home_slot_|venue_)")
if main_data.exists():
    for f in main_data.iterdir():
        if f.is_file():
            check(f.suffix == ".webp", f"主包数据图必须 webp：{rel(f)}")
            check(bool(allowed.match(f.name)), f"主包数据图前缀不合法：{rel(f)}")
if pkg_data.exists():
    for f in pkg_data.rglob("*"):
        if f.is_file():
            check(f.suffix == ".webp", f"分包数据图必须 webp：{rel(f)}")

# ── 3. 组件树三端一致 ────────────────────────────────────────────────
compiler = (ROOT / "rust/server/src/zzty/compile.rs").read_text(encoding="utf-8", errors="replace")
emitted = set(re.findall(r'"type"\s*:\s*"([A-Z][A-Za-z]+)"', compiler))
for label, source, pattern in (
    ("H5", ROOT / "rust/server/h5dist/render.js", r"COMPONENTS\.([A-Z][A-Za-z]+)\s*="),
    ("小程序", MINI / "pkg/render/index.js", r"case\s+'([A-Z][A-Za-z]+)'"),
):
    text = source.read_text(encoding="utf-8", errors="replace")
    have = set(re.findall(pattern, text))
    missing = emitted - have - {"Text"}
    check(not missing, f"{label}渲染器缺组件：{sorted(missing)}；编译器输出 {sorted(emitted)}")

# ── 4. 契约真源 ──────────────────────────────────────────────────────
STORE_ENUM = {"column", "ext", "category", "derived", "attachment", "relation"}
if DB.exists():
    conn = sqlite3.connect(f"file:{DB.as_posix()}?mode=ro", uri=True)
    stores = {r[0] for r in conn.execute("SELECT DISTINCT store FROM field_def")}
    check(stores <= STORE_ENUM, f"field_def.store 出现未定义值：{sorted(stores - STORE_ENUM)}")
    kinds = {r[0] for r in conn.execute("SELECT kind FROM content_types")}
    check("home_layout" not in kinds, "home_layout 是虚拟域，不得写入 content_types")
    versions = conn.execute(
        "SELECT count(*) FROM content_type_versions WHERE kind='home_layout' AND status='published'"
    ).fetchone()[0]
    check(versions >= 1, "home_layout 缺已发布版本，官网模板会退回旧 setting")
    conn.close()
else:
    skipped.append("数据库不存在，跳过 schema 契约检查")

# ── 5. 工具链约定 ────────────────────────────────────────────────────
tracked = [p for p in subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.splitlines()
           if (ROOT / p).exists()]
for p in tracked:
    active = (p.startswith("scripts/") or p in {".gitlab-ci.yml", ".lintstagedrc.js"}
              or p.startswith("rust/admin/") and p.endswith("package.json"))
    if active:
        text = (ROOT / p).read_text(encoding="utf-8", errors="replace")
        check(not re.search(r"(?<![A-Za-z])npx\s", text), f"{p} 含 npx（本机不可用）")

migrations = (ROOT / "rust/server/src/db.rs").read_text(encoding="utf-8", errors="replace")
for m in re.finditer(r"DROP\s+TABLE(?!\s+IF\s+EXISTS)", migrations, re.I):
    check(False, f"db.rs 含非幂等 DROP TABLE：{m.group(0)}")

# ── 6. 过期事实哨兵 ──────────────────────────────────────────────────
STALE = (
    "rust/ 跟踪数 = 0",
    "20 files / 130 tests PASS",
    "130 tests PASS",
    "cargo test` 未执行",
    "A06 **不通过**",
    "A09 不通过",
)
for p in tracked:
    if not p.endswith(".md"):
        continue
    if p.startswith("docs/engineering/ADR/"):
        continue  # ADR 是有日期的决策记录，不是当前状态
    text = (ROOT / p).read_text(encoding="utf-8", errors="replace")
    for s in STALE:
        if s in text:
            check(False, f"{p} 含过期状态断言：{s}")

# ── 结果 ─────────────────────────────────────────────────────────────
print(f"contracts: {checks} checks, {len(fails)} failures" + (f", skipped: {skipped}" if skipped else ""))
for f in fails:
    print("  FAIL:", f)
sys.exit(1 if fails else 0)
