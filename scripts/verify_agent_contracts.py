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


# ── 1. 后台模拟器路由 ↔ H5 路由（跨端契约）────────────────────
# 模拟器把路由写死在 ROUTES 里，H5 改路由后这里必须一起改，否则点「页面」没反应。
sim = (ROOT / "rust/admin/src/routes/nl/simulator.tsx").read_text(encoding="utf-8", errors="replace")
sim_routes = re.findall(r"hash:\s*'(#/[^']+)'", sim)
check(bool(sim_routes), "模拟器 ROUTES 为空，页面切换会失效")
app_js = (ROOT / "rust/server/h5dist/app.js").read_text(encoding="utf-8", errors="replace")
for r in sim_routes:
    name = r.replace("#/", "").split("/")[0]
    ok = f'case "{name}"' in app_js or name == "home"
    check(ok, f"模拟器路由 {r} 在 h5dist/app.js 里没有对应分支")

# H5 必须是南岭口径：旧体育业务标识与已下线的声明式渲染器都不得残留。
check(
    not (ROOT / "rust/server/h5dist/render.js").exists(),
    "h5dist/render.js 属于已下线的声明式渲染，应删除",
)
SPORTS = re.compile(r"场地预约|课程培训|停车券|赛事活动|slotType|\bvenue\b|\bcourse\b")
for name in ("index.html", "core.js", "home.js", "pages.js", "app.js", "app.css"):
    f = ROOT / "rust/server/h5dist" / name
    check(f.exists(), f"H5 缺少文件 {name}")
    if f.exists():
        text = f.read_text(encoding="utf-8", errors="replace")
        hit = SPORTS.search(text)
        check(not hit, f"h5dist/{name} 仍含已下线的体育业务标识：{hit.group(0) if hit else ''}")


# ── 2. 契约真源 ──────────────────────────────────────────────────────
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
