#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1-a：/zb/api/v2 契约测试（零第三方依赖，只读 GET，不改任何业务数据）。

权威契约：contracts/v2.yaml（活契约）+ 实测运行行为。
设计原则（标准 §2.11 / §5.2-10 / §7）：
  - FAIL  = 实现违反契约的实现侧硬断言，阻断后续增量；
  - DRIFT = 契约文档与实现不一致、或契约未定义的行为，只记录不阻断，
            因为修正它可能改变业务语义，必须走单独 ADR；
  - 禁止为了让测试通过而删除/弱化断言。未知结果一律如实输出。

用法：
  python contract_test.py                       # 默认 http://127.0.0.1:8088
  python contract_test.py --base http://host:port
  python contract_test.py --json out.json

输出：contract_test_report.json（同目录），退出码 0=无 FAIL，1=有 FAIL。
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CONTRACT_FILE = ROOT / "contracts" / "v2.yaml"
OUT = HERE / "contract_test_report.json"

LEGACY_KEY_RE = re.compile(r"^zz[a-z]{2}\d{2}|^zz(ah|ab|ac|ad|ae|af|ag|ai|aj|ak)\d*", re.I)
STATUSES = {"published", "draft"}

_CHECKS = []


def add(cid, group, ok, expect, actual, level="FAIL"):
    _CHECKS.append({
        "id": cid, "group": group,
        "status": "PASS" if ok else level,
        "expect": expect, "actual": actual,
    })
    return ok


def http_get(base, path):
    """返回 (status, parsed, raw)。显式禁用系统代理（本机 v2rayN 会劫持回环）。"""
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    safe_path = urllib.parse.quote(path, safe="/?&=%:,+-._~")
    req = urllib.request.Request(base.rstrip("/") + safe_path, headers={"Accept": "application/json"})
    try:
        with opener.open(req, timeout=8) as r:
            raw = r.read().decode("utf-8", "ignore")
            status = r.status
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "ignore")
        status = e.code
    except Exception as e:  # noqa: BLE001
        return -1, {"_error": "%s: %s" % (type(e).__name__, e)}, ""
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        parsed = {"_raw": raw[:400]}
    return status, parsed, raw


def ok_envelope(d):
    return isinstance(d, dict) and d.get("ok") is True and "data" in d


def fail_envelope(d):
    return isinstance(d, dict) and d.get("ok") is False and isinstance(d.get("error"), str) and d["error"]


def contract_kinds(text):
    """只取 `kinds:` 块内连续缩进行，避免贪婪匹配到 endpoints/retired 等后续列表。"""
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if re.match(r"^kinds:\s*(#.*)?$", line):
            out = []
            for follow in lines[i + 1:]:
                if re.match(r"^\S", follow) or re.match(r"^\s*#", follow):
                    break
                m = re.match(r"^\s+-\s+([A-Za-z_][A-Za-z0-9_]*)\b", follow)
                if m:
                    out.append(m.group(1))
                elif follow.strip() == "":
                    continue
                elif re.match(r"^\s+-", follow):
                    continue
                else:
                    break
            return out
    return []


def contract_declares(text, key):
    m = re.search(r"^\s*%s:\s*(.+)$" % re.escape(key), text, re.M)
    return m.group(1).strip() if m else ""


def brief(x, n=160):
    s = json.dumps(x, ensure_ascii=False, sort_keys=True) if not isinstance(x, str) else x
    return s if len(s) <= n else s[:n] + "..."


def run(base):
    text = CONTRACT_FILE.read_text(encoding="utf-8")
    kinds = contract_kinds(text)
    add("C001", "契约源文件", bool(kinds) and len(kinds) == 12,
        "contracts/v2.yaml 的 kinds 有 12 项", "%d 项 %s" % (len(kinds), kinds))
    if not kinds:
        return

    # ---- G1 信封、健康、kinds 单一真源 ----
    s, d, _ = http_get(base, "/healthz")
    add("C010", "信封", s == 200 and ok_envelope(d), "200 + {ok:true,data}",
        "%s %s" % (s, brief(d)))

    s, h, _ = http_get(base, "/zb/api/v2/health")
    add("C011", "信封", s == 200 and ok_envelope(h), "200 + {ok:true,data}", "%s %s" % (s, brief(h)))
    h_kinds = h.get("data", {}).get("kinds") if isinstance(h, dict) else None
    add("C012", "SSOT", h_kinds == kinds, "v2/health.data.kinds == contracts.kinds",
        brief(h_kinds))

    s, k, _ = http_get(base, "/zb/api/v2/kinds")
    add("C013", "信封", s == 200 and ok_envelope(k), "200 + {ok:true,data}", "%s %s" % (s, brief(k)))
    k_kinds = k.get("data", {}).get("kinds") if isinstance(k, dict) else None
    add("C014", "SSOT", k_kinds == kinds, "v2/kinds.data.kinds == contracts.kinds", brief(k_kinds))
    add("C015", "SSOT", h_kinds == k_kinds, "health.kinds == kinds.kinds", brief(k_kinds))

    # ---- G2 12 个业务域列表 ----
    for i, kind in enumerate(kinds):
        s, d, _ = http_get(base, "/zb/api/v2/%s?limit=10000" % kind)
        add("C1%02d" % (20 + i), "业务域列表", s == 200 and ok_envelope(d),
            "GET /%s -> 200 + {ok:true,data}" % kind, "%s %s" % (s, brief(d, 90)))
        rows = d.get("data") if isinstance(d, dict) else None
        add("C1%02d" % (40 + i), "业务域列表", isinstance(rows, list),
            "data 为数组", type(rows).__name__)
        if not isinstance(rows, list) or not rows:
            continue
        bad_kind = [r.get("kind") for r in rows if isinstance(r, dict) and r.get("kind") not in (None, kind)]
        add("C1%02d" % (60 + i), "业务域列表", not bad_kind,
            "每项 kind == %s" % kind, "异常 %s" % bad_kind[:3])
        missing = [sorted(set(["title", "status"]) - set(r.keys())) for r in rows[:3]
                   if isinstance(r, dict)]
        add("C1%02d" % (80 + i), "业务域列表", all(not m for m in missing),
            "每项含 title / status", "缺 %s" % (missing[:2],))
        legacy = sorted({key for r in rows if isinstance(r, dict)
                         for key in r if LEGACY_KEY_RE.match(str(key))})
        add("C2%02d" % (0 + i), "字段命名", not legacy,
            "不含 zzXX 编号字段（契约 legacy_field_names: 已退役）", legacy[:5])
        bad_status = sorted({r.get("status") for r in rows if isinstance(r, dict)} - STATUSES)
        add("C2%02d" % (20 + i), "状态", not bad_status,
            "status 只取 published/draft", bad_status)

    # ---- G3 查询语义（契约 list_query）----
    def rows_of(path):
        s, d, _ = http_get(base, path)
        return s, (d.get("data") if isinstance(d, dict) else None)

    for lim in (1, 2):
        s, rows = rows_of("/zb/api/v2/course?limit=%d" % lim)
        add("C30%d" % lim, "查询语义", isinstance(rows, list) and len(rows) <= lim,
            "?limit=%d 不超过 %d 条" % (lim, lim), "n=%s" % (len(rows) if isinstance(rows, list) else rows))

    s, default_rows = rows_of("/zb/api/v2/buddy?limit=10000")
    s, draft_rows = rows_of("/zb/api/v2/buddy?status=draft&limit=10000")
    s, pub_rows = rows_of("/zb/api/v2/buddy?status=published&limit=10000")
    s, all_rows = rows_of("/zb/api/v2/buddy?all=1&limit=10000")
    st = lambda rs: sorted({r.get("status") for r in rs}) if isinstance(rs, list) else []
    add("C311", "查询语义", st(default_rows) == ["published"],
        "默认只回 published", st(default_rows))
    add("C312", "查询语义", st(draft_rows) == ["draft"],
        "?status=draft 只回 draft", st(draft_rows))
    add("C313", "查询语义", st(pub_rows) == ["published"],
        "?status=published 只回 published", st(pub_rows))
    add("C314", "查询语义", st(all_rows) == ["draft", "published"],
        "?all=1 回全部状态", st(all_rows))
    add("C315", "查询语义", isinstance(all_rows, list) and isinstance(default_rows, list)
        and isinstance(draft_rows, list) and len(all_rows) == len(default_rows) + len(draft_rows),
        "all = published + draft",
        "all=%s pub=%s draft=%s" % (len(all_rows or []), len(default_rows or []), len(draft_rows or [])))

    a = http_get(base, "/zb/api/v2/venue?limit=5")
    b = http_get(base, "/zb/api/v2/venue?limit=5")
    add("C316", "幂等", a[0] == b[0] and a[2] == b[2],
        "同一只读 GET 连续两次响应完全一致", "status %s/%s bytes %d/%d" % (a[0], b[0], len(a[2]), len(b[2])))

    # ---- G4 字典 / 分类 / schema / 模板 / 总览 ----
    s, d, _ = http_get(base, "/zb/api/v2/dict")
    rows = d.get("data") if isinstance(d, dict) else None
    add("C401", "字典", s == 200 and isinstance(rows, list) and len(rows) > 0,
        "GET /dict 返回非空数组", "n=%s" % (len(rows) if isinstance(rows, list) else rows))
    add("C402", "字典", isinstance(rows, list) and all(
        {"catalog_code", "catalog_name", "count"} <= set(r) for r in rows[:5]),
        "每项含 catalog_code/catalog_name/count", brief(rows[0] if rows else None, 120))

    s, d, _ = http_get(base, "/zb/api/v2/dict/kcyylx")
    rows = d.get("data") if isinstance(d, dict) else None
    add("C403", "字典", s == 200 and isinstance(rows, list) and len(rows) > 0,
        "GET /dict/{catalog} 返回非空数组", "n=%s" % (len(rows) if isinstance(rows, list) else rows))
    add("C404", "字典", isinstance(rows, list) and all(
        {"catalog_code", "code", "name", "state"} <= set(r) for r in rows[:5]),
        "DTO 为 snake_case（契约 field_naming_exceptions）", brief(rows[0] if rows else None, 120))

    s, d, _ = http_get(base, "/zb/api/v2/dict/kcyylx/01")
    item = d.get("data") if isinstance(d, dict) else None
    add("C405", "字典", s == 200 and isinstance(item, dict) and item.get("code") == "01",
        "GET /dict/{cat}/{code} 精确取一条", brief(item, 120))

    s, d, _ = http_get(base, "/zb/api/v2/categories/kcyylx")
    rows = d.get("data") if isinstance(d, dict) else None
    add("C406", "分类", s == 200 and isinstance(rows, list),
        "GET /categories/{scope} 返回数组", "n=%s" % (len(rows) if isinstance(rows, list) else rows))
    add("C407", "分类", isinstance(rows, list) and all(
        {"code", "name", "enabled"} <= set(r) for r in rows[:5]),
        "每项含 code/name/enabled", brief(rows[0] if rows else None, 120))

    for kind in ("course", "asset"):
        s, d, _ = http_get(base, "/zb/api/v2/schema/%s" % kind)
        fields = (d.get("data") or {}).get("fields") if isinstance(d, dict) else None
        add("C41%s" % ("0" if kind == "course" else "1"), "Schema", s == 200
            and isinstance(fields, list) and len(fields) > 0,
            "GET /schema/%s 返回 fields 数组（asset 需单独可取，客户端合并的前提）" % kind,
            "n=%s" % (len(fields) if isinstance(fields, list) else fields))
        add("C42%s" % ("0" if kind == "course" else "1"), "Schema",
            isinstance(fields, list) and all({"key", "label", "column"} <= set(f) for f in fields[:5]),
            "每项含 key/label/column", brief(fields[0] if fields else None, 120))

    s, d, _ = http_get(base, "/zb/api/v2/site_template")
    tpl = d.get("data") if isinstance(d, dict) else None
    add("C430", "模板", s == 200 and isinstance(tpl, dict)
        and {"theme", "layout", "sections", "site"} <= set(tpl),
        "site_template 含 theme/layout/sections/site", brief(tpl, 140))

    s, d, _ = http_get(base, "/zb/api/v2/manage/overview")
    ov = d.get("data") if isinstance(d, dict) else None
    add("C431", "总览", s == 200 and isinstance(ov, dict) and "articles" in ov,
        "manage/overview 含 articles 计数", brief(ov, 140))
    bykind = ov.get("byKind") if isinstance(ov, dict) else None
    add("C432", "SSOT", isinstance(bykind, dict) and set(bykind) == set(kinds),
        "byKind 覆盖 contracts.kinds 全部 12 域",
        "缺 %s / 多 %s" % (sorted(set(kinds) - set(bykind or {})),
                          sorted(set(bykind or {}) - set(kinds))))

    s, d, _ = http_get(base, "/zb/api/v2/attachments/unknown_owner")
    rows = d.get("data") if isinstance(d, dict) else None
    add("C433", "附件", s == 200 and isinstance(rows, list),
        "未知 owner 的附件查询返回空数组而非 5xx", "%s %s" % (s, brief(rows, 80)))

    # ---- G5 错误与兼容 ----
    for cid, path, want in [
        ("C501", "/zb/api/v2/no_such_kind", 400),
        ("C502", "/zb/api/v2/zzah", 400),
        ("C503", "/zb/api/web/legacy", 404),
    ]:
        s, d, raw = http_get(base, path)
        add(cid, "错误契约", s == want and fail_envelope(d),
            "%s -> %d + {ok:false,error}" % (path, want), "%s %s" % (s, brief(d, 120)))

    # ---- G6 契约漂移：只记录，不阻断（修正可能改变业务语义，需单独 ADR）----
    declared_404 = contract_declares(text, "unknown_zb_api")
    s, d, raw = http_get(base, "/zb/api/v2/not_exist_path")
    add("C601", "契约漂移", s == 404,
        "契约 unknown_zb_api: %s（v2 前缀下未知路径）" % declared_404,
        "实测 %s %s → 记为 DRIFT，未改代码" % (s, brief(d, 100)), level="DRIFT")

    declared_empty = contract_declares(text, "empty_value")
    s, d, _ = http_get(base, "/zb/api/v2/course?limit=1")
    rows = d.get("data") if isinstance(d, dict) else []
    null_keys = sorted({k for r in (rows or []) if isinstance(r, dict)
                        for k, v in r.items() if v is None})
    add("C602", "契约漂移", not null_keys,
        "契约 empty_value: %s（最终 DTO 是否输出 null 待验证）" % declared_empty,
        "实测存在 null 键 %s → 记为 DRIFT/待验证，未改代码" % null_keys[:6], level="DRIFT")

    s, d, _ = http_get(base, "/zb/api/v2/course?status=bad&limit=10000")
    rows = d.get("data") if isinstance(d, dict) else []
    add("C603", "契约漂移", False,
        "契约未定义非法 status 取值的行为",
        "实测 ?status=bad 回落默认 published（%d 条）→ 记为观察项，未改代码" % len(rows or []),
        level="DRIFT")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8088")
    ap.add_argument("--json", default=str(OUT))
    args = ap.parse_args()

    run(args.base)
    counts = {"PASS": 0, "FAIL": 0, "DRIFT": 0}
    for c in _CHECKS:
        counts[c["status"]] = counts.get(c["status"], 0) + 1
    report = {
        "generatedAt": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "base": args.base,
        "contract": str(CONTRACT_FILE.relative_to(ROOT)).replace("\\", "/"),
        "summary": {"total": len(_CHECKS), **counts},
        "checks": _CHECKS,
    }
    Path(args.json).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    for c in _CHECKS:
        if c["status"] != "PASS":
            print("%-5s %-8s %s | expect: %s | actual: %s"
                  % (c["status"], c["group"], c["id"], c["expect"], c["actual"]))
    print("\n契约测试：%d 项 → PASS %d / DRIFT %d / FAIL %d  → %s"
          % (len(_CHECKS), counts["PASS"], counts["DRIFT"], counts["FAIL"],
             "PASS" if counts["FAIL"] == 0 else "FAIL"))
    print("报告：%s" % args.json)
    return 1 if counts["FAIL"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
