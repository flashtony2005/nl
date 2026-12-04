#!/usr/bin/env python3
"""phase1_governance —— 迁移 0036 之后的存量数据治理（docs/SCHEMA_A2UI_REDESIGN.md §3.6）。

做什么（按顺序，全部幂等）：
  1. 用 field_def 编译每个业务域干净的 form_schema_json
  2. 写 content_type_versions v1 不可变快照（published）
  3. 回填 content_types.current_version / current_version_id
  4. 回填 articles.schema_version / schema_version_id
  5. 清空 content_types.field_schema（退役第二真源）
  6. 修 gear_1 正文错位（ext_json.content → articles.content）
  7. 统一 ext_json._v 为整数 2（只读兼容，新写入不再产生）
  8. 补 schema_comment 中文注释

用法：
    python scripts/phase1_governance.py --dry-run          # 只读，打印计划，不写库
    python scripts/phase1_governance.py --apply            # 真写（需先跑过 0036 迁移）
    python scripts/phase1_governance.py --db <path> --kind course --dry-run

dry-run 以 read-only 模式打开数据库，可安全对生产库执行。
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = ROOT / "rust" / "server" / "cms.db"
TENANT = "t_demo"
BASELINE_VERSION = 1
CST = timezone(timedelta(hours=8))

KNOWN_WIDGETS = {
    "text", "textarea", "richtext", "select", "switch", "number", "date",
    "image", "images", "video", "coords", "hidden",
    "centMoney", "objectList", "articlePicker", "attachmentUploader",
}


def now_iso() -> str:
    return datetime.now(CST).isoformat(timespec="seconds")


def jload(s, default):
    if not s:
        return default
    try:
        return json.loads(s)
    except (ValueError, TypeError):
        return default


def connect(path: Path, readonly: bool):
    if readonly:
        uri = f"file:{path.as_posix()}?mode=ro"
        return sqlite3.connect(uri, uri=True)
    return sqlite3.connect(str(path))


def table_cols(conn, table: str) -> set[str]:
    return {r[1] for r in conn.execute(f"PRAGMA table_info({table})")}


# ── 1. 编译 form_schema ───────────────────────────────────────────────────
def compile_form_schema(conn, kind: str, version: int) -> tuple[dict, list[str]]:
    """把 field_def 行编译成 form_schema_json；返回 (schema, warnings)。

    field_def 是唯一真源：这里只做结构转换，不做任何字段取舍。
    """
    rows = conn.execute(
        "SELECT * FROM field_def WHERE tenant_id=? AND enabled=1 AND (kind=? OR kind='*') "
        "ORDER BY sort_order, (kind='*') DESC, field_key",
        (TENANT, kind),
    ).fetchall()
    cols = [d[0] for d in conn.execute("SELECT * FROM field_def LIMIT 0").description]
    fields, warnings, seen = [], [], set()

    for raw in rows:
        r = dict(zip(cols, raw))
        key = r["field_key"]
        if key in seen:
            warnings.append(f"字段重复（已跳过后者）：{key}")
            continue
        seen.add(key)

        store = (r["store"] or "ext").strip()
        widget = (r["widget"] or "text").strip()
        if widget not in KNOWN_WIDGETS:
            warnings.append(f"{key}: 未知控件 {widget!r}，按 text 处理")
            widget = "text"

        f = {
            "key": key,
            "label": r["label"] or key,
            "store": store,
            "group": r["field_group"] or "main",
            "widget": widget,
            "required": bool(r["required"]),
        }
        if r["descr"]:
            f["help"] = r["descr"]
        if r["placeholder"]:
            f["placeholder"] = r["placeholder"]
        if r["default_value"] not in (None, ""):
            f["default"] = r["default_value"]

        if store == "column":
            col = (r["column_name"] or "").strip()
            if not col:
                warnings.append(f"{key}: store=column 但 column_name 为空")
            elif "," in col:
                f["columns"] = [c.strip() for c in col.split(",") if c.strip()]
            else:
                f["column"] = col
        elif store == "category":
            ref = (r["options_ref"] or "").strip()
            if ref.startswith("category:"):
                f["optionsScope"] = ref.split(":", 1)[1]
            elif ref:
                f["optionsRef"] = ref
            else:
                warnings.append(f"{key}: store=category 但没有 options_ref")
            opts = jload(r["options"], [])
            if opts:
                f["options"] = opts
        elif store == "ext":
            opts = jload(r["options"], [])
            if opts:
                f["options"] = opts

        val = jload(r["validate"], None)
        if val:
            f["validate"] = val

        fields.append(f)

    schema = {
        "protocolVersion": "1.0",
        "kind": kind,
        "version": version,
        "fields": fields,
    }
    return schema, warnings


def derive_list_columns(schema: dict) -> list[str]:
    keys = [f["key"] for f in schema["fields"]]
    out = [k for k in ("title",) if k in keys]
    for f in schema["fields"]:
        if f["group"] == "side" and f["widget"] != "hidden" and f["key"] not in out:
            out.append(f["key"])
        if len(out) >= 4:
            break
    return out


def derive_default_ext(schema: dict) -> dict:
    return {f["key"]: f["default"] for f in schema["fields"]
            if f["store"] == "ext" and "default" in f}


# ── 2. 计划 ───────────────────────────────────────────────────────────────
def build_plan(conn, only_kind: str | None) -> dict:
    kinds = [r[0] for r in conn.execute(
        "SELECT kind FROM content_types WHERE enabled=1 AND tenant_id=? ORDER BY sort_order, kind",
        (TENANT,),
    )]
    if only_kind:
        kinds = [k for k in kinds if k == only_kind]
        if not kinds:
            raise SystemExit(f"未知或未启用的 kind：{only_kind}")

    plan = {"kinds": [], "warnings": [], "articles": {}, "dirty": {}}

    for kind in kinds:
        schema, warns = compile_form_schema(conn, kind, BASELINE_VERSION)
        plan["warnings"] += [f"{kind}: {w}" for w in warns]
        plan["kinds"].append({
            "kind": kind,
            "id": f"ctv_{TENANT}_{kind}_v{BASELINE_VERSION}",
            "fieldCount": len(schema["fields"]),
            "schema": schema,
            "listColumns": derive_list_columns(schema),
            "defaultExt": derive_default_ext(schema),
        })

    # 内容版本回填统计
    for kind in kinds:
        n = conn.execute("SELECT COUNT(*) FROM articles WHERE kind=?", (kind,)).fetchone()[0]
        if n:
            plan["articles"][kind] = n

    # 已存在的快照（幂等提示）
    has_ctv = "content_type_versions" in {
        r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")
    }
    plan["snapshotsExist"] = 0
    if has_ctv:
        ids = [k["id"] for k in plan["kinds"]]
        q = ",".join("?" * len(ids))
        plan["snapshotsExist"] = conn.execute(
            f"SELECT COUNT(*) FROM content_type_versions WHERE id IN ({q})", ids
        ).fetchone()[0]

    # 脏数据统计
    bad_fs = conn.execute(
        "SELECT COUNT(*) FROM content_types WHERE field_schema NOT IN ('', '[]')"
    ).fetchone()[0]
    plan["dirty"]["fieldSchemaNonEmpty"] = bad_fs

    g = conn.execute("SELECT content, ext_json FROM articles WHERE id='gear_1'").fetchone()
    if g:
        ext = jload(g[1], {})
        plan["dirty"]["gear1"] = {
            "contentLen": len(g[0] or ""),
            "extContentLen": len(ext.get("content") or ""),
            "actionable": not (g[0] or "").strip() and bool((ext.get("content") or "").strip()),
        }

    vstat = {"int2": 0, "str2": 0, "missing": 0, "other": 0}
    for (ext_json,) in conn.execute("SELECT ext_json FROM articles"):
        d = jload(ext_json, {})
        v = d.get("_v", "<missing>")
        if v == "<missing>":
            vstat["missing"] += 1
        elif isinstance(v, int) and v == 2:
            vstat["int2"] += 1
        elif isinstance(v, str) and v.strip() == "2":
            vstat["str2"] += 1
        else:
            vstat["other"] += 1
    plan["dirty"]["_v"] = vstat
    return plan


def print_plan(plan: dict, db_path: Path) -> None:
    print(f"库：{db_path}")
    print(f"业务域：{len(plan['kinds'])} 个 ｜ 待回填内容：{sum(plan['articles'].values())} 条")
    print()
    print(f"{'kind':14}{'字段':>4}  快照 ID")
    print("-" * 78)
    for k in plan["kinds"]:
        print(f"{k['kind']:14}{k['fieldCount']:>4}  {k['id']}")
    print("-" * 78)
    print()
    print("数据修复项：")
    print(f"  field_schema 非空：{plan['dirty']['fieldSchemaNonEmpty']} 行 → 置为 '[]'")
    g = plan["dirty"].get("gear1")
    if g:
        print(f"  gear_1：articles.content {g['contentLen']} 字符，ext.content {g['extContentLen']} 字符"
              f" → {'搬回正文' if g['actionable'] else '无需处理'}")
    v = plan["dirty"]["_v"]
    print(f"  ext_json._v：整数2 {v['int2']} ／ 字符串'2' {v['str2']} ／ 缺失 {v['missing']} ／ 其他 {v['other']}"
          f" → 统一为整数 2")
    if plan["snapshotsExist"]:
        print(f"  已存在同名快照 {plan['snapshotsExist']} 条（apply 时跳过，不覆盖）")
    if plan["warnings"]:
        print()
        print(f"编译告警 {len(plan['warnings'])} 条：")
        for w in plan["warnings"][:20]:
            print("  -", w)
    print()
    print("样例（course 前 4 个字段）：")
    for k in plan["kinds"]:
        if k["kind"] == "course":
            print(json.dumps(k["schema"]["fields"][:4], ensure_ascii=False, indent=2))
            break


# ── 3. 应用 ───────────────────────────────────────────────────────────────
COMMENTS = [
    ("content_type_versions", "", "JSON 描述不可变版本快照：form（录入）/ view（L1 区块）/ ui（L2 组件），发布后只读。"),
    ("content_type_versions", "id", "快照主键，格式 ctv_{tenant}_{kind}_v{version}。"),
    ("content_type_versions", "version", "描述版本号，从 1 起；与 ext_json._v（结构版本）无关。"),
    ("content_type_versions", "status", "draft 可编辑 / published 只读不可变 / archived 归档。"),
    ("content_type_versions", "is_breaking", "1 表示删字段或改类型，升级内容时需人工确认。"),
    ("content_type_versions", "form_schema_json", "录入态契约：字段、分组、控件、校验、落库路由。"),
    ("content_type_versions", "view_schema_json", "展示态 L1：区块顺序与显隐，按端分面（mini/h5/site）。"),
    ("content_type_versions", "ui_schema_json", "展示态 L2：扁平组件表 + $bind，Phase 3 启用。"),
    ("content_type_versions", "published_by", "发布人，用于审计「发布即不可变」。"),
    ("ui_components", "", "声明式 JSON 可引用的原生组件白名单，端侧未实现时按 fallback 降级。"),
    ("ui_components", "type", "组件类型唯一标识（PascalCase）。"),
    ("ui_components", "props_schema_json", "组件 Props 的校验定义，发布时用于静态检查。"),
    ("ui_components", "min_client_version", "小程序支持该组件的最低版本。"),
    ("articles", "schema_version", "录入时绑定的描述版本号；存量基线为 1，与 ext_json._v 解耦。"),
    ("articles", "schema_version_id", "指向 content_type_versions.id；空串表示按 kind 取当前版本。"),
    ("articles", "draft_snapshot", "已发布内容二次修改的暂存 JSON，供真机预览，发布后清空。"),
    ("content_types", "current_version", "当前最新已发布描述版本号，新建内容默认使用。"),
    ("content_types", "current_version_id", "指向最新已发布快照。"),
    ("content_types", "draft_version_id", "指向编辑中的草稿快照；空串表示无草稿。"),
]


def apply_plan(conn, plan: dict) -> dict:
    now = now_iso()
    stat = {"snapshots": 0, "pointers": 0, "articles": 0, "fieldSchema": 0,
            "gear1": 0, "vNormalized": 0, "comments": 0}

    with conn:  # 单事务：任一失败整体回滚
        for k in plan["kinds"]:
            cur = conn.execute(
                "INSERT INTO content_type_versions "
                "(id, tenant_id, kind, version, status, is_breaking, form_schema_json, "
                " view_schema_json, ui_schema_json, list_columns_json, default_ext_json, "
                " min_client_version, changelog, created_by, published_by, published_at, "
                " created_at, updated_at) "
                "VALUES (?,?,?,?,'published',0,?,'{}','{}',?,?,'1.0.0',?,?,?,?,?,?) "
                "ON CONFLICT(id) DO NOTHING",
                (
                    k["id"], TENANT, k["kind"], BASELINE_VERSION,
                    json.dumps(k["schema"], ensure_ascii=False),
                    json.dumps(k["listColumns"], ensure_ascii=False),
                    json.dumps(k["defaultExt"], ensure_ascii=False),
                    "0036 基线快照：由 field_def 编译，去除 field_schema 的历史脏数据",
                    "phase1_governance", "phase1_governance", now, now, now,
                ),
            )
            stat["snapshots"] += cur.rowcount

            # 只在值真的变化时写，保证重复执行时统计为 0（幂等可观测）
            before = conn.execute(
                "SELECT current_version, current_version_id, field_schema "
                "FROM content_types WHERE tenant_id=? AND kind=?",
                (TENANT, k["kind"]),
            ).fetchone()
            want = (BASELINE_VERSION, k["id"], "[]")
            if before and tuple(before) != want:
                conn.execute(
                    "UPDATE content_types SET current_version=?, current_version_id=?, "
                    "field_schema='[]', updated_at=? WHERE tenant_id=? AND kind=?",
                    (BASELINE_VERSION, k["id"], now, TENANT, k["kind"]),
                )
                stat["pointers"] += 1
                if (before[2] or "") not in ("", "[]"):
                    stat["fieldSchema"] += 1
            cur = conn.execute(
                "UPDATE articles SET schema_version=?, schema_version_id=? "
                "WHERE kind=? AND (schema_version_id='' OR schema_version_id IS NULL)",
                (BASELINE_VERSION, k["id"], k["kind"]),
            )
            stat["articles"] += cur.rowcount

        # gear_1 正文错位
        row = conn.execute("SELECT content, ext_json FROM articles WHERE id='gear_1'").fetchone()
        if row:
            content, ext_json = row[0] or "", jload(row[1], {})
            body = ext_json.get("content")
            if not content.strip() and isinstance(body, str) and body.strip():
                ext_json.pop("content", None)
                conn.execute(
                    "UPDATE articles SET content=?, ext_json=? WHERE id='gear_1'",
                    (body, json.dumps(ext_json, ensure_ascii=False)),
                )
                stat["gear1"] += 1

        # _v 统一为整数 2
        for aid, ext_json in conn.execute("SELECT id, ext_json FROM articles").fetchall():
            d = jload(ext_json, None)
            if d is None:
                continue
            if d.get("_v") != 2:
                d["_v"] = 2
                conn.execute("UPDATE articles SET ext_json=? WHERE id=?",
                             (json.dumps(d, ensure_ascii=False), aid))
                stat["vNormalized"] += 1

        for table, column, comment in COMMENTS:
            cur = conn.execute(
                "INSERT INTO schema_comment (table_name, column_name, comment_zh, updated_at) "
                "VALUES (?,?,?,?) ON CONFLICT DO NOTHING",
                (table, column, comment, now),
            )
            stat["comments"] += cur.rowcount
    return stat


def verify(conn, plan: dict) -> list[str]:
    errs = []
    ids = [k["id"] for k in plan["kinds"]]
    q = ",".join("?" * len(ids))
    n = conn.execute(f"SELECT COUNT(*) FROM content_type_versions WHERE id IN ({q})", ids).fetchone()[0]
    if n != len(ids):
        errs.append(f"快照数不符：期望 {len(ids)}，实际 {n}")

    bad = conn.execute("SELECT COUNT(*) FROM content_types WHERE field_schema NOT IN ('','[]')").fetchone()[0]
    if bad:
        errs.append(f"仍有 {bad} 个 field_schema 非空")

    empty = conn.execute(
        "SELECT COUNT(*) FROM articles WHERE schema_version_id='' OR schema_version_id IS NULL"
    ).fetchone()[0]
    if empty:
        errs.append(f"仍有 {empty} 条内容未绑定 schema_version_id")

    g = conn.execute("SELECT content, ext_json FROM articles WHERE id='gear_1'").fetchone()
    if g:
        if not (g[0] or "").strip():
            errs.append("gear_1 正文仍为空")
        if "content" in jload(g[1], {}):
            errs.append("gear_1 ext_json 仍残留 content 键")

    for k in plan["kinds"]:
        row = conn.execute(
            "SELECT form_schema_json FROM content_type_versions WHERE id=?", (k["id"],)
        ).fetchone()
        if row:
            s = jload(row[0], {})
            if len(s.get("fields") or []) != k["fieldCount"]:
                errs.append(f"{k['kind']}: 快照字段数 {len(s.get('fields') or [])} != {k['fieldCount']}")
    return errs


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="0036 存量数据治理（幂等）")
    p.add_argument("--db", default=str(DEFAULT_DB))
    p.add_argument("--apply", action="store_true", help="真写；不加则为 dry-run（只读）")
    p.add_argument("--dry-run", action="store_true", help="只打印计划不写库（默认行为，显式写更清楚）")
    p.add_argument("--kind", default="", help="只处理某个业务域（调试用）")
    a = p.parse_args(argv)

    db_path = Path(a.db)
    if not db_path.is_file():
        raise SystemExit(f"数据库不存在：{db_path}")

    readonly = not a.apply
    conn = connect(db_path, readonly)
    conn.row_factory = None

    try:
        if not readonly:
            cols = table_cols(conn, "articles")
            if "schema_version" not in cols:
                raise SystemExit(
                    "articles 缺少 schema_version 列——请先启动新版本服务跑完 0036 迁移，"
                    "再执行 --apply（dry-run 不受此限制）。"
                )
        plan = build_plan(conn, a.kind or None)
    except sqlite3.OperationalError as e:
        raise SystemExit(f"读取失败（{db_path}）：{e}")

    print_plan(plan, db_path)

    if readonly:
        print("\n[dry-run] 未写库。确认无误后加 --apply 执行。")
        return 0

    stat = apply_plan(conn, plan)
    print("\n[apply] 写入统计：")
    for k, v in stat.items():
        print(f"  {k:14} {v}")
    errs = verify(conn, plan)
    if errs:
        print("\n[apply] 校验未通过：")
        for e in errs:
            print("  -", e)
        return 1
    print("\n[apply] 校验通过。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
