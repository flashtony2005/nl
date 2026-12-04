#!/usr/bin/env python3
"""gen_view_schema —— 为还没有展示布局的业务域生成默认 view_schema 并发布新版本。

默认布局规则（与后台「从字段生成」一致）：
    hero → title → price → infoRows（ext 主字段）→ venues（非 venue/company）
         → tabs（正文）→ actionBar

生成结果与「手写」完全等价：写进 content_type_versions.view_schema_json，
ui_schema 仍留空 —— 渲染时由 compile.rs 现编译成组件树。

用法：
    python scripts/gen_view_schema.py                # dry-run，打印将生成什么
    python scripts/gen_view_schema.py --apply
    python scripts/gen_view_schema.py --apply --kind venue
    python scripts/gen_view_schema.py --apply --force   # 已有 view_schema 也覆盖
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

# 这些域没有「关联场馆」概念，生成时不带 venues 块
NO_VENUES = {"venue", "company", "home_slot"}


def now_iso() -> str:
    return datetime.now(CST).isoformat(timespec="seconds")


def bind(path: str) -> str:
    return f"$bind:{path}"


def build_view(conn, kind: str) -> dict:
    fields = [dict(zip(
        [d[0] for d in conn.execute("SELECT * FROM field_def LIMIT 0").description], row))
        for row in conn.execute(
            "SELECT * FROM field_def WHERE tenant_id=? AND enabled=1 AND kind=? "
            "ORDER BY sort_order, field_key", (TENANT, kind))]

    rows = [
        {"label": f["label"], "value": bind(f"/ext/{f['field_key']}")}
        for f in fields
        if (f["store"] or "") == "ext" and (f["field_group"] or "") == "main"
        and f["field_key"] != "_v"
    ][:6]

    blocks = [
        {"type": "hero", "props": {
            "images": bind("/media/images"), "videos": bind("/media/videos"),
            "cover": bind("/cover")}},
        {"type": "title", "props": {
            "text": bind("/title"), "tags": bind("/categories/names")}},
        {"type": "price", "props": {"amount": bind("/priceYuan")}},
    ]
    if rows:
        blocks.append({"type": "infoRows", "props": {"rows": rows}})
    if kind not in NO_VENUES:
        blocks.append({"type": "venues", "props": {
            "title": "关联场馆", "items": bind("/relations/venues")}})
    blocks.append({"type": "tabs", "props": {"tabs": [
        {"label": "详情介绍", "html": bind("/content")},
    ]}})
    blocks.append({"type": "actionBar", "props": {
        "phone": bind("/contact"), "primaryText": "立即咨询"}})

    return {"code": f"{kind}_detail", "designWidth": 750, "blocks": blocks}


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="生成默认 view_schema 并发布")
    p.add_argument("--db", default=str(DEFAULT_DB))
    p.add_argument("--apply", action="store_true")
    p.add_argument("--kind", default="")
    p.add_argument("--force", action="store_true", help="已有 view_schema 也覆盖")
    a = p.parse_args(argv)

    conn = sqlite3.connect(a.db)
    conn.row_factory = sqlite3.Row
    print(f"库：{a.db}")

    kinds = [r["kind"] for r in conn.execute(
        "SELECT kind FROM content_types WHERE tenant_id=? AND enabled=1 ORDER BY sort_order, kind",
        (TENANT,))]
    if a.kind:
        kinds = [k for k in kinds if k == a.kind]
        if not kinds:
            raise SystemExit(f"未知 kind：{a.kind}")

    plans = []
    for kind in kinds:
        cur = conn.execute(
            "SELECT id, version, form_schema_json, list_columns_json, default_ext_json, "
            "view_schema_json FROM content_type_versions "
            "WHERE tenant_id=? AND kind=? AND status='published' "
            "ORDER BY version DESC LIMIT 1", (TENANT, kind)).fetchone()
        if not cur:
            print(f"  - {kind:14} 没有已发布版本，跳过（先跑 publish_schema.py）")
            continue
        has_view = bool((cur["view_schema_json"] or "").strip() not in ("", "{}"))
        if has_view and not a.force:
            print(f"  = {kind:14} 已有 view_schema（v{cur['version']}），跳过")
            continue

        view = build_view(conn, kind)
        view["version"] = cur["version"] + 1
        schema, _ = compile_form_schema(conn, kind, cur["version"] + 1)
        plans.append({
            "kind": kind, "version": cur["version"] + 1,
            "id": f"ctv_{TENANT}_{kind}_v{cur['version'] + 1}",
            "view": view,
            "form": json.dumps(schema, ensure_ascii=False),
            "list": cur["list_columns_json"] or "[]",
            "defext": cur["default_ext_json"] or "{}",
        })
        print(f"  ↑ {kind:14} v{cur['version']} → v{cur['version'] + 1}"
              f"（{len(view['blocks'])} 块：{', '.join(b['type'] for b in view['blocks'])}）")

    if not plans:
        print("\n无需生成。")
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
                "VALUES (?,?,?,?,'published',0,?,?,'{}',?,?,'1.0.0',?,?,?,?,?,?) "
                "ON CONFLICT(id) DO NOTHING",
                (pl["id"], TENANT, pl["kind"], pl["version"], pl["form"],
                 json.dumps(pl["view"], ensure_ascii=False),
                 pl["list"],
                 pl["defext"],
                 "默认展示布局（scripts/gen_view_schema.py 生成，可在后台可视化调整）",
                 "gen_view_schema", "gen_view_schema", now, now, now),
            )
            conn.execute(
                "UPDATE content_types SET current_version=?, current_version_id=?, updated_at=? "
                "WHERE tenant_id=? AND kind=?",
                (pl["version"], pl["id"], now, TENANT, pl["kind"]),
            )
    print(f"\n[apply] 已发布 {len(plans)} 个版本。老内容仍绑旧版本。")
    conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
