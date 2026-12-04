#!/usr/bin/env python3
"""publish_schema —— 把 field_def 的当前状态发布成新的描述版本（幂等）。

流程：
  1.（可选）补 Phase 2 新增字段声明：course.media（附件）、course.venues（关联）
  2. 用 field_def 编译每个业务域的 form_schema
  3. 与「当前已发布快照」比对，有差异才发新版本（v+1），并推进 content_types 指针
  4. 老内容仍绑在旧版本上，不会被改写 —— 这正是版本化的意义

用法：
    python scripts/publish_schema.py                 # dry-run
    python scripts/publish_schema.py --apply
    python scripts/publish_schema.py --apply --kind course
    python scripts/publish_schema.py --apply --with-phase2-fields
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from phase1_governance import compile_form_schema, derive_default_ext, derive_list_columns  # noqa: E402

DEFAULT_DB = ROOT / "rust" / "server" / "cms.db"
TENANT = "t_demo"
CST = timezone(timedelta(hours=8))

# Phase 2 新增：附件与关联两种落库路由的字段声明
PHASE2_FIELDS = [
    {
        "kind": "course", "key": "media", "label": "实景图集与视频",
        "descr": "课程实拍图与视频，落 attachment 表（整组替换）。",
        "store": "attachment", "widget": "attachmentUploader", "group": "main", "sort": 45,
    },
    {
        "kind": "course", "key": "venues", "label": "关联上课场馆",
        "descr": "关联到场馆内容，落 article_relation（relation=venue，整组替换）。",
        "store": "relation", "widget": "articlePicker", "group": "side", "sort": 46,
        "options_ref": "relation:venue",
    },
]


def now_iso() -> str:
    return datetime.now(CST).isoformat(timespec="seconds")


def seed_fields(conn, apply: bool) -> int:
    added = 0
    for f in PHASE2_FIELDS:
        row = conn.execute(
            "SELECT field_key FROM field_def WHERE tenant_id=? AND kind=? AND field_key=?",
            (TENANT, f["kind"], f["key"]),
        ).fetchone()
        if row:
            print(f"  字段已存在：{f['kind']}.{f['key']}")
            continue
        print(f"  + {f['kind']}.{f['key']:8} store={f['store']:10} widget={f['widget']}")
        added += 1
        if apply:
            now = now_iso()
            conn.execute(
                "INSERT INTO field_def (id, tenant_id, kind, field_key, label, descr, store, "
                "column_name, value_type, widget, field_group, required, default_value, "
                "placeholder, options, options_ref, validate, legacy_column, sort_order, "
                "enabled, created_at, updated_at) "
                "VALUES (?,?,?,?,?,?,?,NULL,'string',?,?,0,NULL,'','[]',?,NULL,NULL,?,1,?,?)",
                (
                    f"fd_{TENANT}_{f['kind']}_{f['key']}", TENANT, f["kind"], f["key"],
                    f["label"], f["descr"], f["store"], f["widget"], f["group"],
                    f.get("options_ref"), f["sort"], now, now,
                ),
            )
    return added


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="发布描述版本（field_def → 快照）")
    p.add_argument("--db", default=str(DEFAULT_DB))
    p.add_argument("--apply", action="store_true")
    p.add_argument("--kind", default="", help="只处理某个业务域")
    p.add_argument("--with-phase2-fields", action="store_true",
                   help="先补 course.media / course.venues 字段声明")
    a = p.parse_args(argv)

    conn = sqlite3.connect(a.db)
    conn.row_factory = sqlite3.Row
    print(f"库：{a.db}")

    if a.with_phase2_fields:
        print("\n[1] 补字段声明：")
        n = seed_fields(conn, a.apply)
        if a.apply:
            conn.commit()
            print(f"  写入 {n} 条")

    kinds = [r["kind"] for r in conn.execute(
        "SELECT kind FROM content_types WHERE tenant_id=? AND enabled=1 ORDER BY sort_order, kind",
        (TENANT,))]
    if a.kind:
        kinds = [k for k in kinds if k == a.kind]
        if not kinds:
            raise SystemExit(f"未知或未启用的 kind：{a.kind}")

    print("\n[2] 编译并比对：")
    plans = []
    for kind in kinds:
        cur = conn.execute(
            "SELECT id, version, form_schema_json, list_columns_json, default_ext_json "
            "FROM content_type_versions WHERE tenant_id=? AND kind=? AND status='published' "
            "ORDER BY version DESC LIMIT 1", (TENANT, kind)).fetchone()
        schema, warns = compile_form_schema(conn, kind, 0)
        for w in warns:
            print(f"  ! {kind}: {w}")
        if cur:
            old = json.loads(cur["form_schema_json"] or "{}")
            same = (json.dumps(old.get("fields"), sort_keys=True, ensure_ascii=False)
                    == json.dumps(schema["fields"], sort_keys=True, ensure_ascii=False))
            if same:
                print(f"  = {kind:14} 无变化（v{cur['version']}）")
                continue
            newv = cur["version"] + 1
            print(f"  ↑ {kind:14} v{cur['version']} → v{newv}（{len(schema['fields'])} 字段）")
        else:
            newv = 1
            print(f"  + {kind:14} 新建 v1（{len(schema['fields'])} 字段）")
        schema["version"] = newv
        plans.append({
            "kind": kind, "version": newv,
            "id": f"ctv_{TENANT}_{kind}_v{newv}",
            "schema": schema,
            "list": derive_list_columns(schema),
            "defext": derive_default_ext(schema),
        })

    if not plans:
        print("\n所有业务域都是最新版本，无需发布。")
        return 0

    if not a.apply:
        print(f"\n[dry-run] 将发布 {len(plans)} 个版本，未写库。加 --apply 执行。")
        return 0

    now = now_iso()
    with conn:
        for pl in plans:
            conn.execute(
                "INSERT INTO content_type_versions (id,tenant_id,kind,version,status,is_breaking,"
                "form_schema_json,view_schema_json,ui_schema_json,list_columns_json,"
                "default_ext_json,min_client_version,changelog,created_by,published_by,"
                "published_at,created_at,updated_at) "
                "VALUES (?,?,?,?,'published',0,?,'{}','{}',?,?,'1.0.0',?,?,?,?,?,?) "
                "ON CONFLICT(id) DO NOTHING",
                (pl["id"], TENANT, pl["kind"], pl["version"],
                 json.dumps(pl["schema"], ensure_ascii=False),
                 json.dumps(pl["list"], ensure_ascii=False),
                 json.dumps(pl["defext"], ensure_ascii=False),
                 "field_def 变更自动发布（scripts/publish_schema.py）",
                 "publish_schema", "publish_schema", now, now, now),
            )
            conn.execute(
                "UPDATE content_types SET current_version=?, current_version_id=?, updated_at=? "
                "WHERE tenant_id=? AND kind=?",
                (pl["version"], pl["id"], now, TENANT, pl["kind"]),
            )
    print(f"\n[apply] 已发布 {len(plans)} 个版本。老内容仍绑旧版本，不受影响。")
    conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
