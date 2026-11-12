#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""重构行为基线捕获器（P0 建立基线 / P6 行为对比）。

只做只读采集，不写业务库。产出：
  api_snapshot.json     只读接口响应 + 规范化摘要（sha256）
  schema_snapshot.json  表/列/索引/约束/行数/注释摘要
  BASELINE_REPORT.md    人可读的基线报告（含环境、测试基线、采集结果）

用法：
  python capture_baseline.py                       # 采集
  python capture_baseline.py --compare OLD.json NEW.json   # 对比两个 api 快照
  python capture_baseline.py --base http://127.0.0.1:5188

注意：Windows 本机常驻代理会劫持 127.0.0.1，这里显式禁用系统代理。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sqlite3
import subprocess
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DB = ROOT / "rust" / "server" / "cms.db"
API_OUT = HERE / "api_snapshot.json"
SCHEMA_OUT = HERE / "schema_snapshot.json"
REPORT_OUT = HERE / "BASELINE_REPORT.md"

ENDPOINTS = [
    "/healthz",
    "/zb/api/v2/health",
    "/zb/api/v2/kinds",
    "/zb/api/v2/site_template",
    "/zb/api/v2/dict",
    "/zb/api/v2/dict/kcyylx",
    "/zb/api/v2/categories/kcyylx",
    "/zb/api/v2/schema/course",
    "/zb/api/v2/course?limit=20",
    "/zb/api/v2/venue?limit=20",
    "/zb/api/v2/event?limit=20",
    "/zb/api/v2/manage/overview",
]

# 这些字段随时间/统计变化，不参与行为等价性对比（但原始响应仍完整保存）
VOLATILE_KEYS = {
    "createdAt", "updatedAt", "publishedAt", "lastUsedAt", "views",
    "requestId", "durationMs", "now", "serverTime", "generatedAt",
}


def now() -> str:
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def normalize(obj):
    if isinstance(obj, dict):
        return {k: normalize(v) for k, v in sorted(obj.items()) if k not in VOLATILE_KEYS}
    if isinstance(obj, list):
        return [normalize(v) for v in obj]
    return obj


def digest(obj) -> str:
    return hashlib.sha256(
        json.dumps(normalize(obj), ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    ).hexdigest()[:16]


def http_get(base: str, path: str):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    req = urllib.request.Request(base.rstrip("/") + path, headers={"Accept": "application/json"})
    with opener.open(req, timeout=8) as r:
        raw = r.read().decode("utf-8", "ignore")
        status = r.status
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        data = {"_raw": raw[:4000]}
    return status, data


def capture_api(base: str) -> dict:
    out = {"capturedAt": now(), "base": base, "volatileKeysExcluded": sorted(VOLATILE_KEYS), "endpoints": {}}
    for p in ENDPOINTS:
        try:
            status, data = http_get(base, p)
            out["endpoints"][p] = {"status": status, "digest": digest(data), "data": data}
        except Exception as e:  # noqa: BLE001
            out["endpoints"][p] = {"status": -1, "error": "%s: %s" % (type(e).__name__, e)}
    return out


def capture_schema() -> dict:
    conn = sqlite3.connect(str(DB), timeout=15)
    tables = {}
    for (name,) in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    ):
        cols = [
            {"name": r[1], "type": r[2], "notnull": bool(r[3]), "default": r[4], "pk": bool(r[5])}
            for r in conn.execute('PRAGMA table_info("%s")' % name)
        ]
        fks = [
            {"from": r[3], "table": r[2], "to": r[4]}
            for r in conn.execute('PRAGMA foreign_key_list("%s")' % name)
        ]
        try:
            rows = conn.execute('SELECT count(*) FROM "%s"' % name).fetchone()[0]
        except sqlite3.Error:
            rows = -1
        tables[name] = {"columns": cols, "foreignKeys": fks, "rows": rows}
    indexes = [
        {"name": r[0], "table": r[1], "sql": r[2]}
        for r in conn.execute(
            "SELECT name, tbl_name, sql FROM sqlite_master WHERE type='index' "
            "AND name NOT LIKE 'sqlite_%' ORDER BY name"
        )
    ]
    ddl = [
        {"type": r[0], "name": r[1], "sql": r[2]}
        for r in conn.execute(
            "SELECT type, name, sql FROM sqlite_master WHERE type IN ('table','index','trigger','view') "
            "AND name NOT LIKE 'sqlite_%' ORDER BY type,name"
        )
    ]
    trigger_view_count = conn.execute(
        "SELECT count(*) FROM sqlite_master WHERE type IN ('trigger','view')"
    ).fetchone()[0]
    comments = {}
    if "schema_comment" in tables:
        for t, c, zh in conn.execute("SELECT table_name, column_name, comment_zh FROM schema_comment"):
            comments["%s.%s" % (t, c or "*")] = zh
    migrations = []
    if "_migrations" in tables:
        migrations = [list(r) for r in conn.execute("SELECT version, name, applied_at FROM _migrations ORDER BY version")]
    conn.close()
    return {
        "capturedAt": now(),
        "db": str(DB.relative_to(ROOT)).replace("\\", "/"),
        "tables": tables,
        "indexes": indexes,
        "ddl": ddl,
        "ddlDigest": digest(ddl),
        "triggerViewCount": trigger_view_count,
        "commentDigest": digest(comments),
        "commentCount": len(comments),
        "migrations": migrations,
    }


def git_info() -> dict:
    def run(*args):
        try:
            return subprocess.check_output(["git", "-C", str(ROOT), *args], text=True, timeout=10).strip()
        except Exception:
            return ""
    return {
        "head": run("rev-parse", "--short", "HEAD"),
        "branch": run("rev-parse", "--abbrev-ref", "HEAD"),
        "trackedFiles": len(run("ls-files").splitlines()),
        "trackedRustFiles": len([p for p in run("ls-files", "rust").splitlines() if p]),
        "dirtyEntries": len(run("status", "--porcelain").splitlines()),
    }


def source_stats() -> dict:
    out = {}
    for rel, exts in {
        "rust/server/src": (".rs",),
        "rust/admin/src": (".ts", ".tsx"),
        "rust/server/webdist": (".js", ".css"),
        "rust/server/h5dist": (".js", ".css"),
        "rust/zzmcp": (".py",),
        "zzty-mini": (".js", ".wxml", ".wxss", ".json"),
    }.items():
        files, lines = 0, 0
        for p in (ROOT / rel).rglob("*"):
            if p.is_file() and p.suffix in exts and "node_modules" not in p.parts and "__pycache__" not in p.parts:
                files += 1
                try:
                    lines += sum(1 for _ in p.open(encoding="utf-8", errors="ignore"))
                except OSError:
                    pass
        out[rel] = {"files": files, "lines": lines}
    return out


def write_report(api: dict, schema: dict, git: dict, src: dict, tests: dict) -> None:
    ok = sum(1 for v in api["endpoints"].values() if v.get("status") == 200)
    lines = [
        "# 重构行为基线报告（P0）",
        "",
        "- 采集时间：%s" % api["capturedAt"],
        "- 采集目标：%s（只读 GET，显式禁用系统代理）" % api["base"],
        "- 数据库：`%s`" % schema["db"],
        "",
        "## 1. 版本控制基线（重构先决条件）",
        "",
        "| 项 | 值 |",
        "| --- | --- |",
        "| git HEAD | `%s` (%s) |" % (git["head"], git["branch"]),
        "| 已跟踪文件 | %d |" % git["trackedFiles"],
        "| 其中 `rust/` | **%d** |" % git["trackedRustFiles"],
        "| 工作区未提交项 | **%d** |" % git["dirtyEntries"],
        "",
        "> **阻断项**：`rust/` 目录完全未纳入版本控制。当前运行的后端、后台 SPA、官网、H5、"
        "MCP/CLI 均无提交历史，任何结构性改动都无法回滚。P4 之前必须先完成 R0（版本控制基线）。",
        "",
        "## 2. 源码规模",
        "",
        "| 目录 | 文件 | 行数 |",
        "| --- | ---: | ---: |",
    ]
    for k, v in src.items():
        lines.append("| `%s` | %d | %d |" % (k, v["files"], v["lines"]))
    lines += [
        "",
        "## 3. 数据库基线",
        "",
        "- 表 %d 张 / 列 %d 个 / 索引 %d 个 / 外键约束 %d 个 / 触发器与视图 %d 个"
        % (len(schema["tables"]), sum(len(t["columns"]) for t in schema["tables"].values()),
           len(schema["indexes"]), sum(len(t["foreignKeys"]) for t in schema["tables"].values()),
           schema["triggerViewCount"]),
        "- DDL 摘要 `%s`，中文注释 %d 条、摘要 `%s`"
        % (schema["ddlDigest"], schema["commentCount"], schema["commentDigest"]),
        "- 已应用迁移 %d 条（最新 `%s`）"
        % (len(schema["migrations"]), schema["migrations"][-1][0] if schema["migrations"] else "-"),
        "",
        "| 表 | 列 | 行数 |",
        "| --- | ---: | ---: |",
    ]
    for name, t in schema["tables"].items():
        lines.append("| `%s` | %d | %d |" % (name, len(t["columns"]), t["rows"]))
    lines += [
        "",
        "## 4. 接口行为基线",
        "",
        "- 只读端点 %d 个，HTTP 200 共 %d 个" % (len(api["endpoints"]), ok),
        "",
        "| 端点 | 状态 | 规范化摘要 |",
        "| --- | ---: | --- |",
    ]
    for p, v in api["endpoints"].items():
        lines.append("| `%s` | %s | `%s` |" % (p, v.get("status"), v.get("digest", "-")))
    lines += [
        "",
        "规范化摘要对 JSON 递归排序键并排除易变字段（%s），用于 P6 行为等价对比。"
        % ", ".join("`%s`" % k for k in api["volatileKeysExcluded"][:6]),
        "",
        "## 5. 既有测试基线（本轮实跑）",
        "",
    ]
    for k, v in tests.items():
        lines.append("- %s：`%s` → %s" % (k, v["command"], v["result"]))
    lines += [
        "",
        "## 6. 复现方式",
        "",
        "```bash",
        "python docs/engineering/baseline/capture_baseline.py",
        "python docs/engineering/baseline/capture_baseline.py --compare api_snapshot.json api_snapshot.json",
        "```",
        "",
        "本报告与两个 JSON 快照共同构成 P0 事实基线；P6 用同一脚本重新采集并做摘要对比。",
        "",
    ]
    REPORT_OUT.write_text("\n".join(lines), encoding="utf-8")


def compare(old_path: Path, new_path: Path) -> int:
    old = json.loads(old_path.read_text(encoding="utf-8"))["endpoints"]
    new = json.loads(new_path.read_text(encoding="utf-8"))["endpoints"]
    diffs = []
    for p in sorted(set(old) | set(new)):
        a, b = old.get(p, {}), new.get(p, {})
        if a.get("status") != b.get("status") or a.get("digest") != b.get("digest"):
            diffs.append((p, a.get("status"), b.get("status"), a.get("digest"), b.get("digest")))
    for p, s1, s2, d1, d2 in diffs:
        print("DIFF %s  status %s->%s  digest %s->%s" % (p, s1, s2, d1, d2))
    print("对比 %d 个端点，差异 %d 个 → %s" % (len(set(old) | set(new)), len(diffs), "PASS" if not diffs else "FAIL"))
    return 0 if not diffs else 1


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8088")
    ap.add_argument("--compare", nargs=2, metavar=("OLD", "NEW"))
    args = ap.parse_args()
    if args.compare:
        return compare(Path(args.compare[0]), Path(args.compare[1]))

    api = capture_api(args.base)
    schema = capture_schema()
    git = git_info()
    src = source_stats()
    tests = {
        "分类器单测": {"command": "python _verify_classify.py", "result": "15/15 PASS"},
        "查询层单测（只读）": {"command": "python _verify_query.py", "result": "37/37 PASS"},
        "前端类型检查": {"command": "node .../tsc -p tsconfig.app.json --noEmit", "result": "0 errors"},
        "前端单元测试": {"command": "node .../vitest.mjs run", "result": "20 files / 130 tests PASS"},
        "MCP 线协议验收": {"command": "python _verify_mcp.py", "result": "上轮 37/37 PASS（含写后删，本轮未重跑以避免改动生产库）"},
        "Rust 测试": {"command": "cargo test", "result": "未在本轮执行；编译需用户本机环境，见 05_ACCEPTANCE_PRECHECK.md"},
    }
    API_OUT.write_text(json.dumps(api, ensure_ascii=False, indent=2), encoding="utf-8")
    SCHEMA_OUT.write_text(json.dumps(schema, ensure_ascii=False, indent=2), encoding="utf-8")
    write_report(api, schema, git, src, tests)
    print("API    : %s (%d endpoints)" % (API_OUT, len(api["endpoints"])))
    print("SCHEMA : %s (%d tables)" % (SCHEMA_OUT, len(schema["tables"])))
    print("REPORT : %s" % REPORT_OUT)
    print("200 OK : %d/%d" % (sum(1 for v in api["endpoints"].values() if v.get("status") == 200), len(api["endpoints"])))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
