#!/usr/bin/env python3
"""三表统一模型导入：MySQL `zzty` 17 张 zz* 表 → 5 张目标表。

用户 2026-11-09 17:45 定调（见 `SCHEMA_UNIFY_FEASIBILITY.md`）：

    articles          内容主表，kind 决定类型；9 个跨域列承接筛选/搜索/排序
    category          分类维度（scope = 原字典 catalog_code）
    article_category  内容↔分类，is_primary 保证每条内容恰好一个主分类
    article_relation  内容↔内容，relation=venue 承接 5 张 *_zzah
    attachment        内容附件，legacy_table 保留 zzabImage/zzabVideo 原值

字段清洗与编号列→语义字段映射全部复用 `clean_import_articles.py`
（DOMAINS / fetch_domain / fetch_relations / fetch_specs / fetch_files），
本脚本只负责"按新模型写库"，不重复实现一遍清洗逻辑。

用法（凭据走环境变量，只读 MySQL）：
    MYSQL_PWD=*** python scripts/import_business_tables.py --dry-run
    MYSQL_PWD=*** python scripts/import_business_tables.py --apply [--reset]
"""

import argparse
import datetime
import json
import os
import re
import sqlite3
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import pymysql  # noqa: E402

import clean_import_articles as base  # noqa: E402

DEFAULT_DB = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "rust", "server", "cms.db",
)


def migration_guard(force, db_path):
    """A5 执行 guard：目标库已有 field_def 表或语义 kind 时，不带 --force 直接退出且零写入。

    这些一次性迁移脚本会用旧 MySQL 数据覆盖最终展示数据；库一旦初始化过就不该再跑。
    检查用 sqlite 只读连接（库不存在则直接放行），绝不创建/写入任何文件。
    """
    if force:
        return
    from pathlib import Path
    if not Path(db_path).is_file():
        return
    import sqlite3
    try:
        con = sqlite3.connect("file:%s?mode=ro" % db_path, uri=True)
        names = {r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        has_field_def = "field_def" in names
        has_semantic_kind = False
        if "articles" in names:
            has_semantic_kind = con.execute(
                "SELECT 1 FROM articles WHERE kind NOT LIKE 'zz%' "
                "AND kind NOT IN ('asset','dictionary','marker','route','post') LIMIT 1"
            ).fetchone() is not None
        con.close()
    except sqlite3.Error:
        return
    if has_field_def or has_semantic_kind:
        sys.exit(
            "[guard] 目标库已含 field_def 表 / 语义 kind（已是 v2 正式库）。"
            "重跑会用旧数据覆盖现有内容；确认要重建请显式加 --force。零写入，已退出。"
        )


# kind → 频道归属（可后续在管理台改；默认与 kind 一致）
CHANNEL_BY_KIND = {
    "home_slot": "home", "course": "course", "venue": "venue", "study": "study",
    "teambuilding": "team", "buddy": "buddy", "gear": "gear", "event": "event",
    "company": "company", "construction": "construction", "tutorial": "tutorial",
    "asset": "asset",
}


def mysql_conn():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST", "192.168.1.77"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PWD", ""),
        database=os.getenv("MYSQL_DB", "zzty"),
        charset="utf8mb4",
        connect_timeout=8,
    )


def price_to_cents(v):
    """元 → 分（INTEGER），无法解析返回 None（= 面议）。"""
    if v in (None, ""):
        return None
    try:
        return int(round(float(str(v).strip()) * 100))
    except (TypeError, ValueError):
        return None


def collect_catalogs():
    """DOMAINS 里声明过的分类维度（原字典 catalog_code）。"""
    used = []
    for cfg in base.DOMAINS.values():
        for _key, cats in (cfg.get("dict") or {}).items():
            for c in cats:
                if c not in used:
                    used.append(c)
    return used


def build_categories(dicts: dict):
    """{catalog_code: {code: name}} → category 行。scope 就是分类维度本身。

    这样同一个 code（如 01）在不同维度下不冲突：`kcyylx:01` 网球课 ≠ `kclb:01` 私教课。
    """
    rows = []
    now = datetime.datetime.now().isoformat(timespec="seconds")
    for catalog in collect_catalogs():
        items = dicts.get(catalog) or {}
        for i, (code, name) in enumerate(sorted(items.items())):
            rows.append({
                "id": f"{catalog}_{code}",
                "scope": catalog,
                "code": str(code),
                "name": name,
                "sort_order": i,
                "legacy_catalog": catalog,
                "created_at": now,
                "updated_at": now,
            })
    return rows


def build_article_category(rows_by_kind: dict):
    """按每个域声明的 dict 字段写 内容↔分类。

    第一个命中的分类字段作主分类（is_primary=1）——热课分组靠它，必须唯一。
    """
    out = []
    for table, cfg in base.DOMAINS.items():
        kind = cfg["kind"]
        field_catalogs = cfg.get("dict") or {}
        if not field_catalogs:
            continue
        for row in rows_by_kind.get(kind, []):
            prim_done = False
            for order, (field, cats) in enumerate(field_catalogs.items()):
                code = row["ext"].get(field)
                if code in (None, ""):
                    continue
                catalog = cats[0]
                cid = f"{catalog}_{code}"
                out.append({
                    "article_id": row["id"],
                    "category_id": cid,
                    "is_primary": 0 if prim_done else 1,
                    "sort_order": order,
                })
                prim_done = True
    return out


def build_relations(rels: dict):
    """{kind: {parent_pk: [(venue_id, order)]}} → article_relation(relation='venue')。"""
    out = []
    for kind, per_parent in rels.items():
        for pid, items in per_parent.items():
            for vid, onum in items:
                out.append({
                    "from_id": f"{kind}_{pid}",
                    "to_id": f"venue_{vid}",
                    "relation": "venue",
                    "sort_order": int(onum or 0),
                })
    return out


def build_attachments(files: list):
    """file 行 → attachment。owner_id = `{语义kind}_{原主键}`，与 articles.id 对齐。"""
    out = []
    now = datetime.datetime.now().isoformat(timespec="seconds")
    for f in files:
        ext = f["ext"]
        kind = ext.get("tableName") or ""
        table_id = ext.get("tableId")
        if not kind or table_id in (None, ""):
            continue
        legacy_table = ext.get("legacyTable") or kind
        if legacy_table.endswith("Video"):
            media_kind = "video"
        elif legacy_table.endswith("Image"):
            media_kind = "image"
        else:
            mime = (ext.get("mimeType") or "").lower()
            media_kind = "video" if mime.startswith("video") else "image"
        url = ext.get("storeName") or ""
        if not url:
            continue
        out.append({
            "id": f"att_{f['pk']}",
            "owner_id": f"{kind}_{table_id}",
            "legacy_table": legacy_table,
            "kind": media_kind,
            "url": url,
            "name": ext.get("name") or ext.get("fileName") or "",
            "sort_order": int(ext.get("sort") or 0),
            "created_at": f.get("created_at") or now,
        })
    return out


ARTICLES_SQL = """
INSERT OR REPLACE INTO articles
  (id, tenant_id, kind, title, summary, content, status, featured_image, gallery,
   ext_json, sort_order, featured, price, address, lat, lng,
   start_at, end_at, contact, channel, legacy_table, legacy_id,
   author, created_at, updated_at)
VALUES (?, 't_demo', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
"""


def load_ext_whitelist(con: sqlite3.Connection) -> dict:
    """kind -> 允许写入 ext_json 的字段名集合。

    规则来自 field_def（0032 迁移 + 种子）：只有 store='ext' 的键才进 JSON，
    落在 articles 列（title/cover/price/…）与分类表（category/slotType/…）的
    字段不允许再复制一份 —— 那是此前 ext_json 变成黑盒的根源。
    """
    white: dict = {}
    common: set = set()
    for kind, key, store in con.execute(
        "SELECT kind, field_key, store FROM field_def WHERE enabled = 1"
    ):
        if store != "ext":
            continue
        if kind == "*":
            common.add(key)
        else:
            white.setdefault(kind, set()).add(key)
    for k in white:
        white[k] |= common
    return white


def article_params(row: dict, src_table: str, white: dict):
    ext = row["ext"]
    kind = row["kind"]
    # 先取列值，再过滤 ext —— 过滤后 ext 里已经没有 price/address/cover 了
    price = price_to_cents(ext.get("price"))
    contact = ext.get("phone") or ext.get("contact")
    gallery = json.dumps(ext.get("gallery") or [], ensure_ascii=False)
    # 时间字段各域命名不同：event 用 startDate/endDate，buddy 用 startTime
    start_at = ext.get("startTime") or ext.get("startDate")
    end_at = ext.get("endDate")
    # 只保留元数据声明的 ext 字段
    keep = white.get(kind, set())
    ext_clean = {k: v for k, v in ext.items() if k in keep}
    # relations 只留规格：场地引用的真源是 article_relation，JSON 里再存一份会漂移
    if "relations" in ext_clean:
        ext_clean["relations"] = {"specs": (ext.get("relations") or {}).get("specs") or []}

    return (
        row["id"], kind, row["title"], row["summary"], row["content"], row["status"],
        row["featured_image"], gallery, json.dumps(ext_clean, ensure_ascii=False),
        int(row["sort_order"] or 0), int(row["featured"] or 0),
        price,
        ext.get("address"), ext.get("lat"), ext.get("lng"),
        start_at, end_at, contact,
        CHANNEL_BY_KIND.get(kind, kind),
        src_table, str(row["pk"]),
        row["author"], row["created_at"], row["updated_at"],
    )


def require_schema(con: sqlite3.Connection):
    names = {r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    missing = {"category", "article_category", "article_relation", "attachment", "field_def"} - names
    if missing:
        raise SystemExit(
            f"目标库缺少 {sorted(missing)}，请先启动一次服务让迁移 0031 执行：\n"
            f"  cd rust/server && PORT=8099 ./target/debug/cms-server.exe"
        )
    cols = {r[1] for r in con.execute("PRAGMA table_info(articles)")}
    if "legacy_id" not in cols:
        raise SystemExit("articles 缺少 0031 新增列（legacy_id/price/…），请先跑迁移 0031")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="只读 MySQL 并打印统计，不写库")
    ap.add_argument("--apply", action="store_true", help="写入目标库")
    ap.add_argument("--reset", action="store_true", help="写前清空 5 张目标表（保留 dictionary/content_types）")
    ap.add_argument("--db", default=DEFAULT_DB, help="目标 SQLite 路径")
    ap.add_argument("--force", action="store_true",
                    help="目标库已含 field_def / 语义 kind 时仍强制重建（默认拒绝）")
    args = ap.parse_args()
    if not (args.dry_run or args.apply):
        ap.error("需要 --dry-run 或 --apply")
    if args.apply:
        migration_guard(args.force, args.db)

    # ── 1. 读 MySQL（只读 SELECT） ──
    conn = mysql_conn()
    cur = conn.cursor()
    dicts = base.load_dicts(cur)

    rows_by_kind: dict = {}
    table_of_kind: dict = {}
    for table, cfg in base.DOMAINS.items():
        rows = base.fetch_domain(cur, table, cfg, dicts)
        rows_by_kind.setdefault(cfg["kind"], []).extend(rows)
        table_of_kind[cfg["kind"]] = table

    venue_index = {r["pk"]: r["ext"] for r in rows_by_kind.get("venue", [])}
    rels = base.fetch_relations(cur)
    specs = base.fetch_specs(cur)
    base.attach_relations(rows_by_kind, rels, specs, venue_index)
    files = base.fetch_files(cur)
    conn.close()

    # ── 2. 组装目标行 ──
    categories = build_categories(dicts)
    ac_rows = build_article_category(rows_by_kind)
    rel_rows = build_relations(rels)
    att_rows = build_attachments(files)

    total_articles = sum(len(v) for v in rows_by_kind.values())
    print("── 源数据 ──")
    for kind in sorted(rows_by_kind):
        print(f"  {kind:<14} {len(rows_by_kind[kind]):>3} 行  (源表 {table_of_kind.get(kind, '-')})")
    print(f"  合计 {total_articles} 条内容")
    print(f"  category {len(categories)} 行 / article_category {len(ac_rows)} 行 / "
          f"relation {len(rel_rows)} 行 / attachment {len(att_rows)} 行")

    dup = {}
    for r in ac_rows:
        if r["is_primary"]:
            dup[r["article_id"]] = dup.get(r["article_id"], 0) + 1
    bad = {k: v for k, v in dup.items() if v > 1}
    if bad:
        raise SystemExit(f"主分类重复（会导致热课分组重复计数）：{bad}")

    if args.dry_run:
        print("\n[dry-run] 未写库。")
        return

    # ── 3. 写库 ──
    con = sqlite3.connect(args.db)
    require_schema(con)
    # 字段白名单来自 field_def：ext_json 只写元数据声明过的专属字段
    white = load_ext_whitelist(con)
    if not white:
        raise SystemExit("field_def 为空，请先启动服务完成 0032 迁移与元数据播种")
    try:
        with con:
            if args.reset:
                for t in ("attachment", "article_relation", "article_category", "category", "articles"):
                    con.execute(f"DELETE FROM {t}")
                print("已清空 5 张目标表")

            con.executemany(
                "INSERT OR REPLACE INTO category "
                "(id, tenant_id, scope, code, name, sort_order, legacy_catalog, created_at, updated_at) "
                "VALUES (?, 't_demo', ?, ?, ?, ?, ?, ?, ?)",
                [(c["id"], c["scope"], c["code"], c["name"], c["sort_order"],
                  c["legacy_catalog"], c["created_at"], c["updated_at"]) for c in categories],
            )

            n_articles = 0
            for table, cfg in base.DOMAINS.items():
                kind = cfg["kind"]
                rows = rows_by_kind.get(kind, [])
                if not rows:
                    continue
                con.executemany(ARTICLES_SQL, [article_params(r, table, white) for r in rows])
                n_articles += len(rows)

            con.executemany(
                "INSERT OR REPLACE INTO article_category "
                "(article_id, category_id, is_primary, sort_order) VALUES (?, ?, ?, ?)",
                [(r["article_id"], r["category_id"], r["is_primary"], r["sort_order"]) for r in ac_rows],
            )

            con.executemany(
                "INSERT OR REPLACE INTO article_relation "
                "(from_id, to_id, relation, sort_order) VALUES (?, ?, ?, ?)",
                [(r["from_id"], r["to_id"], r["relation"], r["sort_order"]) for r in rel_rows],
            )

            con.executemany(
                "INSERT OR REPLACE INTO attachment "
                "(id, tenant_id, owner_id, legacy_table, kind, url, name, sort_order, created_at) "
                "VALUES (?, 't_demo', ?, ?, ?, ?, ?, ?, ?)",
                [(a["id"], a["owner_id"], a["legacy_table"], a["kind"], a["url"],
                  a["name"], a["sort_order"], a["created_at"]) for a in att_rows],
            )

        # ── 4. 校验 ──
        print("\n── 写库结果 ──")
        print(f"  articles        {con.execute('SELECT COUNT(*) FROM articles').fetchone()[0]}")
        print(f"  category        {con.execute('SELECT COUNT(*) FROM category').fetchone()[0]}")
        print(f"  article_category{con.execute('SELECT COUNT(*) FROM article_category').fetchone()[0]:>4}")
        print(f"  article_relation{con.execute('SELECT COUNT(*) FROM article_relation').fetchone()[0]:>4}")
        print(f"  attachment      {con.execute('SELECT COUNT(*) FROM attachment').fetchone()[0]}")

        print("\n  按 kind：")
        for kind, n in con.execute(
            "SELECT kind, COUNT(*) FROM articles GROUP BY kind ORDER BY 2 DESC"
        ):
            print(f"    {kind:<14} {n}")

        orphan = con.execute(
            "SELECT COUNT(*) FROM articles a WHERE a.kind <> 'asset' "
            "AND NOT EXISTS (SELECT 1 FROM article_category ac WHERE ac.article_id = a.id)"
        ).fetchone()[0]
        print(f"\n  无分类内容: {orphan}（company/construction/gear/event/tutorial 本无分类字段，属正常）")

        missing_owner = con.execute(
            "SELECT COUNT(*) FROM attachment WHERE owner_id NOT IN (SELECT id FROM articles)"
        ).fetchone()[0]
        print(f"  附件找不到归属内容: {missing_owner}（MySQL 侧 table_Id 指向已删记录，原样保留）")
        for r in con.execute(
            "SELECT owner_id, legacy_table FROM attachment "
            "WHERE owner_id NOT IN (SELECT id FROM articles)"
        ):
            print(f"    - {r[0]} / {r[1]}")

        legacy = con.execute(
            "SELECT COUNT(*) FROM articles WHERE kind LIKE 'zz%'"
        ).fetchone()[0]
        print(f"  旧编号 kind 残留: {legacy}（应为 0）")
    finally:
        con.close()


if __name__ == "__main__":
    main()
