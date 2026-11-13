#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1-b：只读对账（API 输出 ↔ cms.db 权威数据 ↔ 契约文档 ↔ 三端配置）。

权威事实来源（SSOT）：
  1. 业务数据：rust/server/cms.db 的 articles / 关联表；
  2. 业务域清单：**content_types 表**（ADR-0002 / R3 起），
     旧断言「store.rs::KINDS」已随 R3 删除硬编码常量而失效；
     contracts/v2.yaml 与 registry.rs::LEGACY_KINDS 只作契约/回滚基准对照；
  3. 官网模板：site_settings.web_home_template。
接口输出与配置必须能追溯到上述来源。

严格只读：sqlite3 `file:...?mode=ro` + `PRAGMA query_only=ON`；
HTTP 只发 GET；不写任何业务表、不修改任何文件（除自身报告）。

用法：
  python reconcile_readonly.py                         # 严格模式，任何差异 exit 1
  python reconcile_readonly.py --write-baseline known_issues.json
  python reconcile_readonly.py --baseline known_issues.json   # 已登记的基线例外降为 KNOWN
  python reconcile_readonly.py --base http://host:port

输出：reconcile_report.json（同目录）。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DB = ROOT / "rust" / "server" / "cms.db"
CONTRACT = ROOT / "contracts" / "v2.yaml"
STORE_RS = ROOT / "rust" / "server" / "src" / "zzty" / "store.rs"
REGISTRY_RS = ROOT / "rust" / "server" / "src" / "zzty" / "registry.rs"
OUT = HERE / "reconcile_report.json"

_FINDINGS = []
_PASS = []


def check(key, group, ok, expect, actual, severity="FAIL", evidence=None):
    rec = {"key": key, "group": group, "expect": expect, "actual": actual,
           "severity": severity, "status": "PASS" if ok else severity}
    if evidence is not None:
        rec["evidence"] = evidence
    ( _PASS if ok else _FINDINGS).append(rec)
    return ok


def http_data(base, path):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    req = urllib.request.Request(base.rstrip("/") + urllib.parse.quote(path, safe="/?&=%:,+-._~"),
                                 headers={"Accept": "application/json"})
    try:
        with opener.open(req, timeout=8) as r:
            return r.status, json.loads(r.read().decode("utf-8", "ignore"))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode("utf-8", "ignore") or "{}")
    except Exception as e:  # noqa: BLE001
        return -1, {"_error": "%s: %s" % (type(e).__name__, e)}


def brief(x, n=150):
    s = json.dumps(x, ensure_ascii=False, sort_keys=True) if not isinstance(x, str) else x
    return s if len(s) <= n else s[:n] + "..."


def legacy_kinds():
    """R3：回滚基准常量从 `store.rs::KINDS` 迁到 `registry.rs::LEGACY_KINDS`。

    它**不再是运行时真源**，只用于 K006 的一致性监控（防止回滚路径落后）。
    """
    src = REGISTRY_RS.read_text(encoding="utf-8")
    m = re.search(r"pub const LEGACY_KINDS[^=]*=\s*&\[(.*?)\];", src, re.S)
    return re.findall(r'"([a-z_]+)"', m.group(1)) if m else []


def yaml_kinds():
    lines = CONTRACT.read_text(encoding="utf-8").splitlines()
    for i, line in enumerate(lines):
        if re.match(r"^kinds:\s*(#.*)?$", line):
            out = []
            for f in lines[i + 1:]:
                if re.match(r"^\S", f):
                    break
                m = re.match(r"^\s+-\s+([A-Za-z_][A-Za-z0-9_]*)\b", f)
                if m:
                    out.append(m.group(1))
            return out
    return []


def run(base):
    # 只读连接 + 双保险
    conn = sqlite3.connect("file:%s?mode=ro" % DB.as_posix(), uri=True, timeout=15)
    conn.execute("PRAGMA query_only=ON")
    check("RO001", "只读保证", conn.execute("PRAGMA query_only").fetchone()[0] == 1,
          "连接为只读（mode=ro + query_only=ON）", "query_only=1")
    db_bytes = DB.read_bytes()
    check("RO002", "数据库指纹", len(db_bytes) > 0,
          "记录权威库字节摘要", "sha256=%s size=%d" % (hashlib.sha256(db_bytes).hexdigest()[:16], len(db_bytes)))

    kinds = yaml_kinds()
    s, kind_resp = http_data(base, "/zb/api/v2/kinds")
    runtime_kinds = (kind_resp.get("data") or {}).get("kinds") if isinstance(kind_resp, dict) else []
    # R3（ADR-0002）：业务域清单的唯一真源是 content_types 表，且排序口径
    # 与 SchemaRegistry 的 `ORDER BY sort_order, kind` 保持一致。
    ct_kinds = [r[0] for r in conn.execute(
        "SELECT kind FROM content_types ORDER BY sort_order, kind")]
    check("K001", "SSOT", s == 200 and len(runtime_kinds) == 12,
          "运行时 /kinds 有 12 个业务域", "%s %d" % (s, len(runtime_kinds or [])))
    check("K002", "SSOT", runtime_kinds == kinds,
          "运行时 kinds == contracts/v2.yaml kinds", "运行=%s 契约=%s" % (brief(runtime_kinds, 120), brief(kinds, 120)))
    check("K003", "SSOT", runtime_kinds == ct_kinds,
          "运行时 /kinds == content_types 全部域（ADR-0002 唯一真源）",
          "运行=%s DB=%s" % (brief(runtime_kinds, 120), brief(ct_kinds, 120)))
    # K006：回滚基准不得落后于真源（R3 前这条隐含在 K003 里，现单独列出）。
    legacy = legacy_kinds()
    check("K006", "SSOT", bool(legacy) and set(legacy) <= set(runtime_kinds or []),
          "registry.rs::LEGACY_KINDS ⊆ 运行时域（回滚路径可用）",
          "legacy=%d runtime=%d 缺=%s" % (len(legacy), len(runtime_kinds or []),
                                        sorted(set(legacy) - set(runtime_kinds or []))),
          severity="DRIFT")
    kinds = runtime_kinds or kinds

    fd_kinds = [r[0] for r in conn.execute("SELECT DISTINCT kind FROM field_def ORDER BY 1")]
    check("K004", "SSOT", set(ct_kinds) == set(kinds),
          "content_types.kind 覆盖全部业务域",
          "缺 %s / 多 %s" % (sorted(set(kinds) - set(ct_kinds)), sorted(set(ct_kinds) - set(kinds))),
          severity="DRIFT")
    check("K005", "SSOT", set(fd_kinds) - {"*"} <= set(kinds),
          "field_def.kind 不超出业务域白名单", sorted(set(fd_kinds) - {"*"} - set(kinds)),
          severity="DRIFT")

    # ---- G1：接口输出 vs 权威 articles ----
    for kind in kinds:
        s, resp = http_data(base, "/zb/api/v2/%s?all=1&limit=100000" % kind)
        rows = resp.get("data") if isinstance(resp, dict) else None
        db_rows = conn.execute("SELECT id, status FROM articles WHERE kind=?", (kind,)).fetchall()
        db_ids = {r[0] for r in db_rows}
        api_ids = {r.get("_articleId") for r in rows} if isinstance(rows, list) else set()
        check("A1-%s" % kind, "API↔DB", s == 200 and isinstance(rows, list) and len(rows) == len(db_rows),
              "GET /%s?all=1 条数 == articles WHERE kind=%s" % (kind, kind),
              "api=%s db=%d" % (len(rows) if isinstance(rows, list) else rows, len(db_rows)))
        check("A2-%s" % kind, "API↔DB", api_ids == db_ids,
              "%s 的 _articleId 集合与 articles.id 完全一致" % kind,
              "api缺=%s / api多=%s" % (sorted(db_ids - api_ids)[:3], sorted(api_ids - db_ids)[:3]),
              evidence={"missing": sorted(db_ids - api_ids)[:10], "extra": sorted(api_ids - db_ids)[:10]})
        s, pub = http_data(base, "/zb/api/v2/%s?limit=100000" % kind)
        pub_rows = pub.get("data") if isinstance(pub, dict) else None
        db_pub = sum(1 for r in db_rows if r[1] == "published")
        check("A3-%s" % kind, "API↔DB", isinstance(pub_rows, list) and len(pub_rows) == db_pub,
              "默认列表只回 published", "api=%s db_published=%d" % (len(pub_rows) if isinstance(pub_rows, list) else pub_rows, db_pub))

    # ---- G2：状态合法性 ----
    statuses = [r[0] for r in conn.execute("SELECT DISTINCT status FROM articles")]
    illegal = [x for x in statuses if x not in ("published", "draft")]
    check("S001", "状态", not illegal, "articles.status ⊆ {published,draft} 且无 NULL", illegal)
    check("S002", "状态", conn.execute("SELECT count(*) FROM articles WHERE status IS NULL OR trim(status)=''").fetchone()[0] == 0,
          "无空状态行", "count=%d" % conn.execute("SELECT count(*) FROM articles WHERE status IS NULL OR trim(status)=''").fetchone()[0])

    # ---- G3：引用完整性 / 孤儿 ----
    orphan_specs = [
        ("article_category.article_id → articles.id",
         "SELECT ac.article_id, ac.category_id FROM article_category ac "
         "WHERE NOT EXISTS(SELECT 1 FROM articles a WHERE a.id=ac.article_id)"),
        ("article_category.category_id → category.id",
         "SELECT ac.article_id, ac.category_id FROM article_category ac "
         "WHERE NOT EXISTS(SELECT 1 FROM category c WHERE c.id=ac.category_id)"),
        ("attachment.owner_id → articles.id",
         "SELECT at.id, at.owner_id, at.legacy_table, at.kind FROM attachment at "
         "WHERE NOT EXISTS(SELECT 1 FROM articles a WHERE a.id=at.owner_id)"),
        ("article_relation.from_id → articles.id",
         "SELECT r.from_id, r.to_id FROM article_relation r "
         "WHERE NOT EXISTS(SELECT 1 FROM articles a WHERE a.id=r.from_id)"),
        ("article_relation.to_id → articles.id",
         "SELECT r.from_id, r.to_id FROM article_relation r "
         "WHERE NOT EXISTS(SELECT 1 FROM articles a WHERE a.id=r.to_id)"),
        ("category.parent_id → category.id",
         "SELECT c.id, c.parent_id FROM category c WHERE c.parent_id IS NOT NULL AND trim(c.parent_id)<>'' "
         "AND NOT EXISTS(SELECT 1 FROM category p WHERE p.id=c.parent_id)"),
    ]
    for i, (label, sql) in enumerate(orphan_specs, 1):
        rows = conn.execute(sql).fetchall()
        check("O%03d" % i, "孤儿", len(rows) == 0, "%s 无孤儿" % label,
              "%d 条孤儿" % len(rows), evidence=[list(map(str, r)) for r in rows[:10]])

    # ---- G4：其它 SSOT ----
    s, tpl = http_data(base, "/zb/api/v2/site_template")
    api_tpl = tpl.get("data") if isinstance(tpl, dict) else None
    row = conn.execute("SELECT value FROM site_settings WHERE key='web_home_template'").fetchone()
    db_tpl = json.loads(row[0]) if row else None
    check("T001", "SSOT", api_tpl == db_tpl,
          "GET /site_template == site_settings.web_home_template",
          "equal=%s" % (api_tpl == db_tpl))

    tables = [r[0] for r in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")]
    missing_t, missing_c = [], []
    for t in tables:
        if not conn.execute("SELECT 1 FROM schema_comment WHERE table_name=? AND column_name=''", (t,)).fetchone():
            missing_t.append(t)
        for col in (r[1] for r in conn.execute('PRAGMA table_info("%s")' % t)):
            if not conn.execute("SELECT 1 FROM schema_comment WHERE table_name=? AND column_name=?", (t, col)).fetchone():
                missing_c.append("%s.%s" % (t, col))
    check("D001", "数据字典", not missing_t and not missing_c,
          "schema_comment 覆盖 100% 表与列", "缺表=%s 缺列=%d" % (missing_t, len(missing_c)))
    check("D002", "数据字典", conn.execute("SELECT count(*) FROM schema_comment WHERE length(trim(comment_zh))=0").fetchone()[0] == 0,
          "无空中文注释", "0")

    # ---- G5：三端取数基址 ----
    js_files = {
        "官网 webdist/core.js": ROOT / "rust" / "server" / "webdist" / "core.js",
        "H5 h5dist/core.js": ROOT / "rust" / "server" / "h5dist" / "core.js",
    }
    for label, p in js_files.items():
        txt = p.read_text(encoding="utf-8") if p.exists() else ""
        check("F-%s" % label, "三端基址", '"/zb/api/v2"' in txt,
              "%s 使用 /zb/api/v2" % label, "found=%s" % ('"/zb/api/v2"' in txt))
    mini = ROOT / "zzty-mini" / "config" / "config.js"
    txt = mini.read_text(encoding="utf-8") if mini.exists() else ""
    check("F-mini", "三端基址", "'zb/api/v2'" in txt or '"zb/api/v2"' in txt,
          "小程序 config.v2 前缀为 zb/api/v2", "found=%s" % ("zb/api/v2" in txt))
    m = re.search(r"DEV_HOST\s*=\s*'([^']+)'", txt)
    dev_port = re.search(r":(\d+)", m.group(1)).group(1) if m and re.search(r":(\d+)", m.group(1)) else "?"
    check("F-port", "三端基址", dev_port in ("8088", "5188"),
          "小程序 DEV_HOST 端口与后端实际监听一致（8088 / 5188）",
          "DEV_HOST 端口=%s，后端 8088/5188 → 记为 DRIFT，未改代码" % dev_port, severity="DRIFT")

    conn.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8088")
    ap.add_argument("--json", default=str(OUT))
    ap.add_argument("--baseline", help="已授权的基线例外 key 列表 JSON（{\"keys\":[...]}）")
    ap.add_argument("--write-baseline", help="把本次全部 FAIL/DRIFT 的 key 写入该文件")
    args = ap.parse_args()

    run(args.base)
    known = set()
    if args.baseline and Path(args.baseline).exists():
        known = set(json.loads(Path(args.baseline).read_text(encoding="utf-8")).get("keys", []))
    for f in _FINDINGS:
        if f["key"] in known:
            f["status"] = "KNOWN"

    all_recs = _PASS + _FINDINGS
    counts = {"PASS": 0, "FAIL": 0, "DRIFT": 0, "KNOWN": 0}
    for r in all_recs:
        counts[r["status"]] = counts.get(r["status"], 0) + 1
    report = {
        "generatedAt": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "base": args.base,
        "db": str(DB.relative_to(ROOT)).replace("\\", "/"),
        "summary": {"total": len(all_recs), **counts},
        "findings": _FINDINGS,
        "passed": [{"key": r["key"], "group": r["group"], "expect": r["expect"]} for r in _PASS],
    }
    Path(args.json).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.write_baseline:
        # 只登记真正阻断的 FAIL；DRIFT 保持常显，避免被基线悄悄吞掉
        keys = sorted({f["key"] for f in _FINDINGS if f["severity"] == "FAIL"})
        Path(args.write_baseline).write_text(
            json.dumps({"generatedAt": report["generatedAt"],
                        "note": "R1 基线既有差异；只有新增差异才应阻断。清理需单独授权/ADR。",
                        "keys": keys}, ensure_ascii=False, indent=2), encoding="utf-8")
        print("已登记基线例外 %d 项 → %s" % (len(keys), args.write_baseline))

    for f in _FINDINGS:
        print("%-5s %-10s %-16s %s" % (f["status"], f["group"], f["key"], f["actual"]))
    print("\n只读对账：%d 项 → PASS %d / KNOWN %d / DRIFT %d / FAIL %d → %s"
          % (len(all_recs), counts["PASS"], counts["KNOWN"], counts["DRIFT"], counts["FAIL"],
             "PASS" if counts["FAIL"] == 0 else "FAIL"))
    print("报告：%s" % args.json)
    return 1 if counts["FAIL"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
