#!/usr/bin/env python3
"""migrate_home_layout —— 把 site_settings.web_home_template 迁进版本表。

迁移后首页布局与详情页布局同构：有版本号、草稿/发布、历史与回滚。

    content_type_versions(kind='home_layout', version=1, status='published',
                          view_schema_json=<原 web_home_template 的 JSON>)

设计取舍：
- **不在 content_types 里加行** —— 那是业务域注册表，加进去会让 home_layout
  出现在 /kinds、内容列表、字段说明里，变成一个没有内容的空域。
- **不改动 site_settings** —— 保留原键作为迁移期兜底；`/site_template` 读不到
  版本时才会回退到它。确认无误后可手工删除。

用法：
    python scripts/migrate_home_layout.py            # dry-run
    python scripts/migrate_home_layout.py --apply
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = ROOT / "rust" / "server" / "cms.db"
TENANT = "t_demo"
KIND = "home_layout"
CST = timezone(timedelta(hours=8))


def now_iso() -> str:
    return datetime.now(CST).isoformat(timespec="seconds")


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="迁移首页布局到版本表")
    p.add_argument("--db", default=str(DEFAULT_DB))
    p.add_argument("--apply", action="store_true")
    a = p.parse_args(argv)

    conn = sqlite3.connect(a.db)
    conn.row_factory = sqlite3.Row
    print(f"库：{a.db}")

    existing = conn.execute(
        "SELECT id, version, status FROM content_type_versions "
        "WHERE tenant_id=? AND kind=? ORDER BY version DESC", (TENANT, KIND)).fetchall()
    if existing:
        print(f"已存在 {len(existing)} 个 home_layout 版本（最新 v{existing[0]['version']}），"
              f"跳过迁移。如需重建请先手工删除这些行。")
        return 0

    row = conn.execute(
        "SELECT value FROM site_settings WHERE key='web_home_template' LIMIT 1").fetchone()
    if not row or not (row["value"] or "").strip():
        print("site_settings 里没有 web_home_template，没有可迁移的配置。")
        return 1

    try:
        tpl = json.loads(row["value"])
    except json.JSONDecodeError as e:
        print(f"web_home_template 不是合法 JSON：{e}")
        return 1

    sections = tpl.get("sections") or {}
    surfaces = tpl.get("surfaces") or {}
    print(f"\n待迁移配置：theme={tpl.get('theme')} layout={tpl.get('layout')} "
          f"sections={len(sections)} surfaces={ {k: len(v) for k, v in surfaces.items()} }")
    print(f"站点标题：{(tpl.get('site') or {}).get('title')}")

    if not a.apply:
        print("\n[dry-run] 未写库。加 --apply 执行。")
        return 0

    vid = f"ctv_{TENANT}_{KIND}_v1"
    now = now_iso()
    with conn:
        conn.execute(
            "INSERT INTO content_type_versions (id,tenant_id,kind,version,status,is_breaking,"
            "form_schema_json,view_schema_json,ui_schema_json,list_columns_json,"
            "default_ext_json,min_client_version,changelog,created_by,published_by,"
            "published_at,created_at,updated_at) "
            "VALUES (?,?,?,1,'published',0,'{}',?,'{}','[]','{}','1.0.0',?,'migrate','migrate',?,?,?)",
            (vid, TENANT, KIND, json.dumps(tpl, ensure_ascii=False),
             "从 site_settings.web_home_template 迁入", now, now, now),
        )
    n = conn.execute("SELECT COUNT(*) FROM content_type_versions WHERE kind=? AND tenant_id=?",
                     (KIND, TENANT)).fetchone()[0]
    print(f"\n[apply] 已写入 v1（{vid}），当前 home_layout 版本数：{n}")
    print("site_settings.web_home_template 保留未动，作为回退兜底。")
    conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
