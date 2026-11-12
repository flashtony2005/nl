#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""按 field_def 元数据清洗 ext_json —— 让 JSON 里只剩「元数据声明过、且必须存 JSON」的键。

背景（2026-11-09 19:43 用户要求）：
    ext_json 此前是黑盒，实际写入 40+ 个键，其中 title / summary / content /
    status / cover / sortOrder / price / address / lat / lng / gallery /
    legacyId 这些**已经是 articles 的列**，却又在 JSON 里存了一份；另有
    categoryName / slotTypeName / sportTypeName / classTypeName / validCoord
    这类派生快照，以及没有任何说明的 `_v`。

    元数据表 field_def 落地后，规则收敛为一条：
    **store=ext 的键才允许留在 ext_json，其余一律剔除。**

清洗后 ext_json 只保留各域真正的专属字段（如 course 的 ageRange / schedule /
spec / notice），派生字段改由读接口 join category 实时补，避免两份真源漂移。

用法：
    python scripts/normalize_ext_json.py --dry-run
    python scripts/normalize_ext_json.py --apply
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "rust" / "server" / "cms.db"


def migration_guard(force, db_path):
    """A5 执行 guard：目标库已有 field_def 表或语义 kind 时，不带 --force 直接退出且零写入。

    这些一次性迁移脚本会用旧 MySQL 数据覆盖最终展示数据；库一旦初始化过就不该再跑。
    检查用 sqlite 只读连接（库不存在则直接放行），绝不创建/写入任何文件。
    """
    if force:
        return
    if not Path(db_path).is_file():
        return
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


def load_allowed(con: sqlite3.Connection) -> tuple[dict[str, set[str]], set[str]]:
    """返回 (kind -> 允许留在 ext_json 的键, 全部已声明的键)。

    第一个集合只含 `store=ext`，用于判断该不该留在 JSON 里；
    第二个集合含所有 store（含 category / derived / column），用于区分
    「元数据没声明这个键」和「声明了但落库位置不是 JSON」这两件事。
    """
    allowed: dict[str, set[str]] = defaultdict(set)
    declared: set[str] = set()
    common: set[str] = set()
    for kind, key, store in con.execute(
        "SELECT kind, field_key, store FROM field_def WHERE enabled = 1"
    ):
        declared.add(key)
        if store != "ext":
            continue
        if kind == "*":
            common.add(key)
        else:
            allowed[kind].add(key)
    for k in allowed:
        allowed[k] |= common
    return allowed, declared


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="实际写库（默认只预览）")
    ap.add_argument("--dry-run", action="store_true", help="只统计不写库")
    ap.add_argument("--force", action="store_true",
                    help="目标库已含 field_def / 语义 kind 时仍强制重建（默认拒绝）")
    args = ap.parse_args()
    apply = args.apply and not args.dry_run
    if apply:
        migration_guard(args.force, DB)

    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    allowed, declared = load_allowed(con)
    if not allowed:
        print("✗ field_def 为空，先启动服务完成 0032 迁移与种子")
        return 1

    rows = list(con.execute(
        "SELECT id, kind, ext_json FROM articles WHERE kind <> 'asset'"
    ))
    removed: Counter[str] = Counter()
    kept: Counter[str] = Counter()
    unknown: dict[str, set[str]] = defaultdict(set)
    changed = 0

    for r in rows:
        try:
            old = json.loads(r["ext_json"] or "{}")
        except json.JSONDecodeError:
            print(f"  ! {r['id']} ext_json 不是合法 JSON，跳过")
            continue
        if not isinstance(old, dict):
            continue

        white = allowed.get(r["kind"], set())
        new: dict[str, object] = {}
        for k, v in old.items():
            if k in white:
                new[k] = v
                kept[k] += 1
            else:
                removed[k] += 1
                # 元数据里查不到的键才值得报警：声明过但落库位置不是 JSON 的
                # （如 slotType / categoryName）属于正常剔除。
                if k not in declared and k not in COLUMN_KEYS:
                    unknown[r["kind"]].add(k)

        if new != old:
            changed += 1
            if apply:
                con.execute(
                    "UPDATE articles SET ext_json = ? WHERE id = ?",
                    (json.dumps(new, ensure_ascii=False), r["id"]),
                )

    print(f"扫描 {len(rows)} 行，需要改写 {changed} 行  {'（已写入）' if apply else '（预览）'}")
    print("\n剔除的键：")
    for k, n in removed.most_common():
        mark = "" if (k in declared or k in COLUMN_KEYS) else "   ← 元数据未声明"
        print(f"  {k:<16} {n:>3}{mark}")
    print("\n保留的键：")
    for k, n in kept.most_common():
        print(f"  {k:<16} {n:>3}")

    if unknown:
        print("\n⚠ 以下键既不是列字段也没在 field_def 声明，需补元数据或从来源清理：")
        for kind, keys in unknown.items():
            print(f"  {kind}: {', '.join(sorted(keys))}")

    if apply:
        con.commit()
        for r in con.execute("SELECT kind, count(*) FROM articles WHERE kind<>'asset' GROUP BY kind"):
            pass
        print("\n已提交。抽查：")
        for r in con.execute("SELECT id, kind, ext_json FROM articles WHERE kind <> 'asset' LIMIT 4"):
            print(f"  {r['id']:<16} {r['ext_json']}")
    con.close()
    return 0


# articles 的真实列名（语义键 → 列名），用于区分「重复存了一份」与「元数据缺声明」
COLUMN_KEYS = {
    "title", "summary", "content", "status", "cover", "featured_image", "gallery",
    "sortOrder", "sort_order", "featured", "hot", "price", "address", "lat", "lng",
    "startAt", "startDate", "startTime", "endAt", "endDate", "contact", "phone",
    "channel", "legacyTable", "legacyId", "category", "categories",
    "categoryName", "slotTypeName", "sportTypeName", "classTypeName", "validCoord",
    "enabled", "relations", "specs", "venues",
}

if __name__ == "__main__":
    sys.exit(main())
