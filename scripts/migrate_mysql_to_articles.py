#!/usr/bin/env python3
"""迁移期一次性工具：把 MySQL `zzty` 全库数据搬到 Turso。

两类数据落两处：

- **18 张业务宽表** → `articles(kind + ext_json)`，kind = 原表名，ext_json = 整行原字段
- **`dictionary`** → 独立的 `dictionary` 扁平表（参照 MySQL 原设计 9 列），
  **不**进 articles。`籍贯(jg)` 3521 行按用户要求暂不导入。
- 系统 20 张表 → 全量导出到 JSON 归档（不灌库，敏感列做掩码）

用法（凭据走环境变量）：
    MYSQL_PWD='<pwd>' python scripts/migrate_mysql_to_articles.py --reset
    MYSQL_PWD='<pwd>' python scripts/migrate_mysql_to_articles.py --dry-run
    MYSQL_PWD='<pwd>' python scripts/migrate_mysql_to_articles.py --local-db /path/cms.db
"""

import argparse
import datetime
import decimal
import json
import os
import sys
from pathlib import Path

import pymysql

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
DEFAULT_LOCAL_DB = ROOT / "rust" / "server" / "cms.db"


def migration_guard(force, db_path):
    """A5 执行 guard：目标库已有 field_def 表或语义 kind 时，不带 --force 直接退出且零写入。

    这些一次性迁移脚本会用旧 MySQL 数据覆盖最终展示数据；库一旦初始化过就不该再跑。
    检查用 sqlite 只读连接（库不存在则直接放行），绝不创建/写入任何文件。
    """
    if force:
        return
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


# 19 张业务表（与 data/zzty_schema.json 的 export=true 一致）
BUSINESS = [
    "zzaa", "zzab", "zzac", "zzad", "zzae", "zzaf", "zzag", "zzah", "zzai", "zzaj", "zzak",
    "zzab_spec", "zzab_zzah", "zzac_zzah", "zzad_zzah", "zzae_zzah", "zzag_zzah",
    "dictionary", "file",
]

# 字典单独建表，其余业务表仍进 articles
DICT_SRC = "dictionary"
ARTICLES_TABLES = [t for t in BUSINESS if t != DICT_SRC]
# 需要从 articles 里清掉的旧 kind：18 张业务表 + 早期的 kind='dictionary' 遗留行
# （字典已迁到独立表，articles 里那 3660 行必须一起清，否则新旧两份并存）
PURGE_KINDS = ARTICLES_TABLES + [DICT_SRC]

# 暂不导入的字典分类：籍贯（jg）3521 行，用户明确「暂时不要导入」
SKIP_CATALOGS = {"jg"}

DICT_COLS = ["id", "catalog_code", "catalog_name", "code", "name",
             "state", "hold1", "hold2", "hold3", "created_at", "updated_at"]

# 标题 / 图片 / 排序 / 时间的语义映射（用于投影到 articles 真实列）
TITLE = {
    "zzaa": "zzaa02", "zzab": "zzab04", "zzac": "zzac03", "zzad": "zzad03",
    "zzae": "zzae03", "zzaf": "zzaf06", "zzag": "zzag02", "zzah": "zzah02",
    "zzai": "zzai02", "zzaj": "zzaj02", "zzak": "zzak06",
    "zzab_spec": "zzab_spec07", "dictionary": "name", "file": "file_name",
}
IMAGE = {
    "zzaa": "zzaa05", "zzab": "zzab11", "zzac": "zzac12", "zzad": "zzad13",
    "zzae": "zzae12", "zzaf": "zzaf05", "zzag": "zzag11", "zzah": "zzah11",
    "zzai": "zzai11", "zzaj": "zzaj09", "zzak": "zzak05",
}
SORT = {
    "zzaa": "zzaa04", "zzab": "zzab15", "zzac": "zzac15", "zzad": "zzad16",
    "zzae": "zzae16", "zzag": "zzag14", "zzah": "zzah15", "zzaj": "zzaj10", "zzak": "zzak09",
}
SUMMARY = {"zzaa": "zzaa03", "zzab": "zzab09", "zzac": "zzac10", "zzad": "zzad11",
           "zzae": "zzae04", "zzaf": "zzaf03", "zzag": "zzag08", "zzah": "zzah08",
           "zzai": "zzai06", "zzaj": "zzaj06", "zzak": "zzak03", "dictionary": "catalog_name"}

MASK_COLS = {"password_hash", "activation_key", "reset_key", "access_token",
             "refresh_token", "token", "authorization_code", "secret"}
PATH_HINT = ("05", "06", "11", "12", "13", "09", "10", "store_name", "file_name")


def norm(v, col=""):
    if v is None:
        return None
    if isinstance(v, (bytes, bytearray)):
        # 只有 bit(1) 是 1 字节布尔；其它 binary/BLOB 不能当整数转，
        # 否则会把长字节串变成几千位的巨整数（Python 3.13 序列化会拒绝）。
        if len(v) == 1:
            return int.from_bytes(v, "big")
        try:
            return v.decode("utf-8")
        except UnicodeDecodeError:
            return v.hex()
    if isinstance(v, decimal.Decimal):
        return str(v)
    if isinstance(v, datetime.datetime):
        return v.isoformat(sep=" ")
    if isinstance(v, datetime.date):
        return v.isoformat()
    if isinstance(v, str) and "\\" in v and any(col.lower().endswith(h) for h in PATH_HINT):
        return v.replace("\\", "/")
    return v


def connect():
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "192.168.1.77"),
        port=int(os.environ.get("MYSQL_PORT", "3306")),
        user=os.environ.get("MYSQL_USER", "root"),
        password=os.environ.get("MYSQL_PWD", ""),
        database=os.environ.get("MYSQL_DB", "zzty"),
        charset="utf8mb4", connect_timeout=8, read_timeout=60,
    )


def sql_lit(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "1" if v else "0"
    if isinstance(v, (int, float)):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--local-db", default=str(DEFAULT_LOCAL_DB))
    ap.add_argument("--skip-local", action="store_true", help="只生成文件，不写本地 cms.db")
    ap.add_argument("--reset", action="store_true",
                    help="先清空 articles 中来自 MySQL 的业务行再导入（保留 marker/route/post）")
    ap.add_argument("--force", action="store_true",
                    help="目标库已含 field_def / 语义 kind 时仍强制重建（默认拒绝）")
    args = ap.parse_args()
    if not (args.dry_run or args.skip_local):
        migration_guard(args.force, args.local_db)
    DATA.mkdir(exist_ok=True)

    conn = connect()
    cur = conn.cursor()
    cur.execute("""SELECT TABLE_NAME FROM information_schema.TABLES
                   WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME""")
    all_tables = [r[0] for r in cur.fetchall()]

    full = {"source": "mysql-zzty", "generated_at": datetime.datetime.now().isoformat(),
            "tables": {}}
    articles_rows = []
    dict_rows = []
    skipped_dict = 0

    for t in all_tables:
        cur.execute(f"SELECT * FROM `{t}`")
        names = [d[0] for d in cur.description]
        raw_rows = cur.fetchall()
        rows = []
        for r in raw_rows:
            if t in BUSINESS:
                rows.append({n: norm(v, n) for n, v in zip(names, r)})
            else:
                rows.append({n: ("***" if n.lower() in MASK_COLS else norm(v, n))
                             for n, v in zip(names, r)})
        full["tables"][t] = {"rows": len(rows), "data": rows}

        if t not in BUSINESS:
            continue

        now = datetime.datetime.now().isoformat(timespec="seconds")

        # 字典：独立扁平表，1:1 保留原字段，籍贯暂不导入。
        if t == DICT_SRC:
            for row in rows:
                if str(row.get("catalog_code") or "") in SKIP_CATALOGS:
                    skipped_dict += 1
                    continue
                dict_rows.append({
                    "id": int(row.get("id") or 0),
                    "catalog_code": str(row.get("catalog_code") or ""),
                    "catalog_name": str(row.get("catalog_name") or ""),
                    "code": str(row.get("code") or ""),
                    "name": str(row.get("name") or ""),
                    "state": int(row.get("state") or 0),
                    "hold1": row.get("hold1"),
                    "hold2": row.get("hold2"),
                    "hold3": row.get("hold3"),
                    "created_at": now,
                    "updated_at": now,
                })
            continue

        cur.execute("""SELECT COLUMN_NAME FROM information_schema.COLUMNS
                       WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=%s AND COLUMN_KEY='PRI'
                       ORDER BY ORDINAL_POSITION""", (t,))
        pks = [r[0] for r in cur.fetchall()] or [names[0]]

        for row in rows:
            rid = "_".join(str(row.get(p, "")) for p in pks)
            ext = dict(row)
            created = row.get("created_date") or now
            updated = row.get("last_modified_date") or created
            title = str(row.get(TITLE.get(t, ""), "") or "")
            summary = str(row.get(SUMMARY.get(t, ""), "") or "")
            image = row.get(IMAGE.get(t, "")) or ""
            sort_col = SORT.get(t)
            sort_val = row.get(sort_col, 0) if sort_col else 0
            try:
                sort_val = int(float(sort_val or 0))
            except (TypeError, ValueError):
                sort_val = 0
            articles_rows.append({
                "id": f"{t}_{rid}", "tenant_id": "t_demo",
                "title": title, "summary": summary[:2000], "content": "",
                "status": "published", "featured_image": str(image or ""),
                "gallery": "[]", "kind": t, "ext_json": json.dumps(ext, ensure_ascii=False),
                "sort_order": sort_val, "created_at": str(created), "updated_at": str(updated),
            })

    conn.close()

    (DATA / "mysql_full_snapshot.json").write_text(
        json.dumps(full, ensure_ascii=False, indent=2), encoding="utf-8")

    cols = ["id", "tenant_id", "title", "summary", "content", "status", "featured_image",
            "gallery", "kind", "ext_json", "sort_order", "created_at", "updated_at"]
    lines = ["-- 由 scripts/migrate_mysql_to_articles.py 生成；Turso/libSQL 可直接执行",
             "-- 幂等：INSERT OR REPLACE（articles.id 主键为 {kind}_{原主键}）", ""]
    for r in articles_rows:
        lines.append("INSERT OR REPLACE INTO articles (" + ", ".join(cols) + ") VALUES ("
                     + ", ".join(sql_lit(r[c]) for c in cols) + ");")
    (DATA / "articles_seed.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

    dlines = ["-- 数据字典种子；参照 MySQL zzty.dictionary 结构（迁移 0030_create_dictionary）",
              "-- 幂等：INSERT OR REPLACE；id 沿用 MySQL 原主键",
              "-- 已排除分类：" + ", ".join(sorted(SKIP_CATALOGS)) + "（籍贯，按用户要求暂不导入）", ""]
    for r in dict_rows:
        dlines.append("INSERT OR REPLACE INTO dictionary (" + ", ".join(DICT_COLS) + ") VALUES ("
                      + ", ".join(sql_lit(r[c]) for c in DICT_COLS) + ");")
    (DATA / "dictionary_seed.sql").write_text("\n".join(dlines) + "\n", encoding="utf-8")

    print(f"MySQL 表 {len(all_tables)} 张（业务 {len(BUSINESS)} / 系统 {len(all_tables)-len(BUSINESS)}）")
    print(f"原表总行数 {sum(v['rows'] for v in full['tables'].values())}")
    print(f"生成 articles 行 {len(articles_rows)}（业务表 {len(ARTICLES_TABLES)} 张）")
    print(f"生成 dictionary 行 {len(dict_rows)}（跳过籍贯 {skipped_dict} 行）")
    print(f"full snapshot -> {DATA / 'mysql_full_snapshot.json'}")
    print(f"seed SQL      -> {DATA / 'articles_seed.sql'}")
    print(f"dict seed SQL -> {DATA / 'dictionary_seed.sql'}")

    if args.dry_run or args.skip_local:
        print("dry-run / skip-local：未写入 cms.db")
        return

    import sqlite3
    db = sqlite3.connect(args.local_db)
    db.execute("PRAGMA foreign_keys=OFF")
    before = db.execute("SELECT count(*) FROM articles").fetchone()[0]
    before_dict = db.execute("SELECT count(*) FROM dictionary").fetchone()[0] \
        if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='dictionary'").fetchone() \
        else 0
    # 重建字典：整表清掉再灌，保证与 MySQL 当前状态一致（籍贯不会被旧数据带回来）
    db.execute("DELETE FROM dictionary")
    for r in dict_rows:
        db.execute(
            "INSERT OR REPLACE INTO dictionary (" + ", ".join(DICT_COLS) + ") VALUES ("
            + ", ".join("?" for _ in DICT_COLS) + ")",
            [r[c] for c in DICT_COLS],
        )
    # --reset：清掉 articles 里来自 MySQL 的业务行（保留 marker/route/post 等导览内容）
    if args.reset:
        marks = ",".join("?" for _ in PURGE_KINDS)
        n = db.execute(f"DELETE FROM articles WHERE kind IN ({marks})", PURGE_KINDS).rowcount
        print(f"清理 articles 旧业务行: {n}")
    for r in articles_rows:
        db.execute(
            "INSERT OR REPLACE INTO articles (" + ", ".join(cols) + ") VALUES ("
            + ", ".join("?" for _ in cols) + ")",
            [r[c] for c in cols],
        )
    db.commit()
    after = db.execute("SELECT count(*) FROM articles").fetchone()[0]
    after_dict = db.execute("SELECT count(*) FROM dictionary").fetchone()[0]
    print(f"cms.db articles:   {before} -> {after}")
    print(f"cms.db dictionary: {before_dict} -> {after_dict}")
    print("--- dictionary 分类 ---")
    for code, name, n in db.execute(
            "SELECT catalog_code, catalog_name, count(*) FROM dictionary "
            "GROUP BY catalog_code, catalog_name ORDER BY catalog_code"):
        print(f"  {code:<14} {name:<12} {n}")
    print("--- articles 按 kind ---")
    for k, n in db.execute("SELECT kind, count(*) FROM articles GROUP BY kind ORDER BY 2 DESC"):
        print(f"  {k:<16} {n}")
    db.close()


if __name__ == "__main__":
    main()
