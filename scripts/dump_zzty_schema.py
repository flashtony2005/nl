#!/usr/bin/env python3
"""迁移期一次性工具：只读 dump 生产 MySQL `zzty` 库结构，生成 Turso/libSQL DDL 与 schema JSON。

目标架构运行时**不依赖 MySQL / Java**；本脚本只在历史数据迁移阶段用一次，之后可删除。
只读 SELECT information_schema 与业务表，绝不执行任何写语句。

用法（凭据走环境变量，不写进代码）：
    MYSQL_PWD='<pwd>' python scripts/dump_zzty_schema.py
    MYSQL_PWD='<pwd>' python scripts/dump_zzty_schema.py --with-data

输出：
    data/zzty_schema.json   完整表/列/类型/中文注释/主键/索引/行数
    data/zzty_turso.sql     可直接喂给 Turso 的 SQLite 方言 DDL
    data/zzty_snapshot.json --with-data 时生成，供 scripts/turso_bootstrap.py 灌库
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
OUT = ROOT / "data"
GUARD_DB = ROOT / "rust" / "server" / "cms.db"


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


# 只迁移业务相关表；系统表（user / oauth2_* / *_log / authority 等）不导出，
# 其能力由 rust/server 的 users / api_keys / audit_log 等表现成替代。
BUSINESS_PREFIX = "zz"
EXTRA_TABLES = {"dictionary", "file"}


def connect():
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "192.168.1.77"),
        port=int(os.environ.get("MYSQL_PORT", "3306")),
        user=os.environ.get("MYSQL_USER", "root"),
        password=os.environ.get("MYSQL_PWD", ""),
        database=os.environ.get("MYSQL_DB", "zzty"),
        charset="utf8mb4",
        connect_timeout=8,
        read_timeout=30,
    )


def sqlite_type(mysql_type: str) -> str:
    t = mysql_type.lower()
    if t.startswith("bit"):
        return "INTEGER"          # bit(1) → 0/1
    if "bigint" in t or t.startswith("int") or t.startswith("smallint") or t.startswith("tinyint"):
        return "INTEGER"
    if "decimal" in t or "numeric" in t:
        return "TEXT"             # 金额用 TEXT 保精度，避免浮点误差
    if "datetime" in t or t.startswith("date") or t.startswith("time") or "timestamp" in t:
        return "TEXT"             # ISO8601 字符串
    return "TEXT"


def norm_value(v, col: str):
    """把 MySQL 值转成 JSON 可序列化、且小程序能直接消费的形态。"""
    if v is None:
        return None
    if isinstance(v, (bytes, bytearray)):          # bit(1)
        return int.from_bytes(v, "big")
    if isinstance(v, decimal.Decimal):
        return str(v)
    if isinstance(v, datetime.datetime):
        return v.isoformat(sep=" ")
    if isinstance(v, datetime.date):
        return v.isoformat()
    if isinstance(v, str) and "\\" in v and col.lower().endswith(
        ("05", "06", "11", "12", "13", "09", "10")
    ):
        return v.replace("\\", "/")                # 图片/附件路径规范化
    return v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--with-data", action="store_true", help="同时导出业务数据快照")
    ap.add_argument("--force", action="store_true",
                    help="目标库已含 field_def / 语义 kind 时仍强制重建（默认拒绝）")
    args = ap.parse_args()
    migration_guard(args.force, GUARD_DB)
    OUT.mkdir(exist_ok=True)

    conn = connect()
    cur = conn.cursor()

    cur.execute("SELECT VERSION(), DATABASE()")
    server = cur.fetchone()

    cur.execute("""SELECT TABLE_NAME, TABLE_ROWS, TABLE_COMMENT
                   FROM information_schema.TABLES
                   WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME""")
    all_tables = cur.fetchall()

    cur.execute("""SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE,
                          COLUMN_KEY, COLUMN_COMMENT, COLUMN_DEFAULT, ORDINAL_POSITION
                   FROM information_schema.COLUMNS
                   WHERE TABLE_SCHEMA = DATABASE()
                   ORDER BY TABLE_NAME, ORDINAL_POSITION""")
    cols = {}
    for t, name, typ, nullable, key, comment, default, pos in cur.fetchall():
        cols.setdefault(t, []).append({
            "name": name, "mysql_type": typ, "nullable": nullable,
            "key": key, "comment": comment or "", "default": default,
            "ordinal": pos,
        })

    cur.execute("""SELECT TABLE_NAME, INDEX_NAME, COLUMN_NAME, NON_UNIQUE, SEQ_IN_INDEX
                   FROM information_schema.STATISTICS
                   WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX""")
    indexes = {}
    for t, idx, c, non_unique, seq in cur.fetchall():
        if idx == "PRIMARY":
            continue
        indexes.setdefault(t, {}).setdefault(idx, {"unique": not non_unique, "cols": []})["cols"].append((seq, c))

    schema = {"server": server, "generated_at": datetime.datetime.now().isoformat(), "tables": {}}
    ddl_lines = ["-- 由 scripts/dump_zzty_schema.py 生成；Turso / libSQL (SQLite 方言)",
                 "-- 金额 decimal -> TEXT 保精度；日期 -> ISO TEXT；bit(1) -> INTEGER 0/1", ""]

    selected = [t for t, _, _ in all_tables if t.startswith(BUSINESS_PREFIX) or t in EXTRA_TABLES]

    for t, approx_rows, table_comment in all_tables:
        cs = cols.get(t, [])
        entry = {
            "comment": table_comment or "", "approx_rows": approx_rows,
            "columns": cs,
            "indexes": {k: [c for _, c in sorted(v["cols"])] for k, v in indexes.get(t, {}).items()},
            "export": t in selected,
        }
        if args.with_data and t in selected:
            cur.execute(f"SELECT COUNT(*) FROM `{t}`")
            entry["exact_rows"] = cur.fetchone()[0]
        schema["tables"][t] = entry

        if t not in selected:
            continue

        pks = [c["name"] for c in cs if c["key"] == "PRI"]
        defs = []
        for c in cs:
            line = f'  "{c["name"]}" {sqlite_type(c["mysql_type"])}'
            if len(pks) == 1 and c["name"] == pks[0]:
                line += " PRIMARY KEY"
            if c["comment"]:
                line += f'  /* {c["comment"]} */'
            defs.append(line)
        if len(pks) > 1:
            defs.append("  PRIMARY KEY (" + ", ".join(f'"{p}"' for p in pks) + ")")
        ddl_lines.append(f"-- {t}: {table_comment or ''}")
        ddl_lines.append(f'CREATE TABLE IF NOT EXISTS "{t}" (')
        ddl_lines.append(",\n".join(defs))
        ddl_lines.append(");")
        for idx, meta in indexes.get(t, {}).items():
            unique = "UNIQUE " if meta["unique"] else ""
            names = ", ".join(f'"{c}"' for _, c in sorted(meta["cols"]))
            ddl_lines.append(f'CREATE {unique}INDEX IF NOT EXISTS "idx_{t}_{idx}" ON "{t}" ({names});')
        ddl_lines.append("")

    (OUT / "zzty_schema.json").write_text(
        json.dumps(schema, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "zzty_turso.sql").write_text("\n".join(ddl_lines) + "\n", encoding="utf-8")

    snapshot = None
    if args.with_data:
        entities = []
        for t in selected:
            cs = cols.get(t, [])
            pk = next((c["name"] for c in cs if c["key"] == "PRI"), None)
            cur.execute(f"SELECT * FROM `{t}`")
            names = [d[0] for d in cur.description]
            for row in cur.fetchall():
                data = {n: norm_value(v, n) for n, v in zip(names, row)}
                rid = str(data.get(pk)) if pk else str(len(entities))
                entities.append({"kind": t, "id": rid, "data": data})
        snapshot = {"source": "zzty-mysql-once", "generated_at": schema["generated_at"],
                    "entities": entities}
        (OUT / "zzty_snapshot.json").write_text(
            json.dumps(snapshot, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"server={server[0]} db={server[1]} tables={len(all_tables)} selected={len(selected)}")
    print(f"schema -> {OUT / 'zzty_schema.json'}")
    print(f"DDL    -> {OUT / 'zzty_turso.sql'}")
    if snapshot:
        print(f"data   -> {OUT / 'zzty_snapshot.json'} ({len(snapshot['entities'])} rows)")
    conn.close()


if __name__ == "__main__":
    main()
