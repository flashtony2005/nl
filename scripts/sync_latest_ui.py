#!/usr/bin/env python3
"""按线上最新快照同步「首页 UI + 业务图片」，走最小改动路线。

背景（2026-11-10）：`zzty-main` 代码包与仓库基线逐字节一致，线上界面的变化
全部来自 `zzaa` 展示位数据 + `files` 资源。所以这里**不改任何 Rust / 小程序
代码**，只做三件事：

1. `articles(kind='home_slot')` 按 `zzaa` 主键对齐成线上 25 条
   （更新 / 新增 / 删除残留），同时同步 `article_category` 的展示位类型；
2. 其它业务域只按 `(legacy_table, legacy_id)` 精确对齐的**封面图**做替换，
   且新图必须真的在 `files` 里存在；不新增记录、不改标题/价格/正文；
3. 把线上快照里能找到的图片/视频拷进 `zbfiles`，目录布局对齐
   `zuobu.rs::resolve_file`（`Upload/` 开头放原位，短路径放 `Upload/Picture/`）。

默认 dry-run；`--apply` 才落盘。数据库与 `zbfiles` 都会先备份到 `backups/`。

用法：
    python scripts/sync_latest_ui.py                 # 只看计划
    python scripts/sync_latest_ui.py --apply        # 执行
    python scripts/sync_latest_ui.py --apply --sql <path> --files <path>
"""

import argparse
import datetime
import json
import os
import re
import shutil
import sqlite3
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SQL = Path(r"D:\Backup\Downloads\真珠体育20261110\20261110\zzty.sql")
DEFAULT_FILES = Path(r"D:\Backup\Downloads\真珠体育20261110\20261110\files")
DB = ROOT / "rust" / "server" / "cms.db"
ZBF = ROOT / "rust" / "server" / "zbfiles"
BACKUPS = ROOT / "backups"

# 原业务表 → (主键列, 图片列)。与 clean_import_articles.py 的 DOMAINS 一致。
BUSINESS = {
    "zzab": ("zzab01", "zzab11"),
    "zzac": ("zzac01", "zzac12"),
    "zzad": ("zzad01", "zzad13"),
    "zzae": ("zzae01", "zzae12"),
    "zzaf": ("zzaf01", "zzaf05"),
    "zzag": ("zzag01", "zzag11"),
    "zzah": ("zzah01", "zzah11"),
    "zzai": ("zzai01", "zzai11"),
    "zzaj": ("zzaj01", "zzaj09"),
    "zzak": ("zzak01", "zzak05"),
}

IMG_EXT = r"(?:jpg|jpeg|png|gif|webp|mp4)"
PATH_RE = re.compile(
    rf"(?:Upload/(?:Picture|Video)/)?[A-Za-z0-9_-]+/[A-Za-z0-9._-]+\.{IMG_EXT}",
    re.I,
)


# ---------- SQL 快照解析（Navicat 导出：每条 INSERT 独占一行） ----------

def split_values(text):
    """切一条 VALUES (...) 里的字段，处理 MySQL 反斜杠转义与 '' 双写。"""
    out, cur, quoted, i = [], "", False, 0
    while i < len(text):
        c = text[i]
        if c == "\\" and i + 1 < len(text):
            cur += text[i + 1]
            i += 2
            continue
        if c == "'":
            if quoted and i + 1 < len(text) and text[i + 1] == "'":
                cur += "'"
                i += 2
                continue
            quoted = not quoted
            i += 1
            continue
        if c == "," and not quoted:
            out.append(cur.strip())
            cur = ""
            i += 1
            continue
        cur += c
        i += 1
    out.append(cur.strip())

    def clean(v):
        if v == "NULL":
            return None
        if v.startswith("b'") and v.endswith("'"):   # bit(1)
            return v[2:-1]
        if v.startswith("'") and v.endswith("'"):
            return v[1:-1]
        return v

    return [clean(v) for v in out]


def sql_columns(sql, table):
    m = re.search(r"CREATE TABLE `%s`\s*\((.*?)\n\) ENGINE" % table, sql, re.S)
    if not m:
        return []
    return re.findall(r"^\s*`(\w+)`\s+\w+", m.group(1), re.M)


def sql_rows(sql, lines, table):
    cols = sql_columns(sql, table)
    if not cols:
        return {}, []
    prefix = "INSERT INTO `%s` VALUES (" % table
    rows, bad = [], 0
    for line in lines:
        if not line.startswith(prefix):
            continue
        body = line[len(prefix):].rstrip()
        if body.endswith(");"):
            body = body[:-2]
        vals = split_values(body)
        if len(vals) != len(cols):
            bad += 1
            continue
        rows.append(dict(zip(cols, vals)))
    if bad:
        print(f"  [warn] {table}: {bad} 行列数不符，已跳过", file=sys.stderr)
    return cols, rows


# ---------- 资源定位 ----------

def src_path(files_root, rel):
    """线上快照里这个相对路径对应的真实文件。"""
    rel = rel.lstrip("/").replace("\\", "/")
    cands = [files_root / rel]
    if not rel.startswith("Upload/"):
        cands += [
            files_root / "Upload" / "Picture" / rel,
            files_root / "Upload" / "Video" / rel,
        ]
    for c in cands:
        if c.is_file() and c.stat().st_size > 0:
            return c
    return None


def dst_path(rel):
    """后端 resolve_file 的两个候选之一，选与现有 zbfiles 布局一致的位置。"""
    rel = rel.lstrip("/").replace("\\", "/")
    if rel.startswith("Upload/"):
        return ZBF / rel
    return ZBF / "Upload" / "Picture" / rel


def gallery_for(cover, old_gallery=None):
    if cover:
        return json.dumps([cover], ensure_ascii=False)
    if old_gallery:
        try:
            arr = json.loads(old_gallery)
            if isinstance(arr, list) and arr:
                return old_gallery
        except (ValueError, TypeError):
            pass
    return "[]"


def now_iso():
    return datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S")


# ---------- 主流程 ----------

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="真正写库 + 拷资源（默认只 dry-run）")
    ap.add_argument("--sql", default=str(DEFAULT_SQL))
    ap.add_argument("--files", default=str(DEFAULT_FILES))
    args = ap.parse_args()

    sql_path, files_root = Path(args.sql), Path(args.files)
    if not sql_path.is_file():
        sys.exit(f"找不到 SQL 快照：{sql_path}")
    if not files_root.is_dir():
        sys.exit(f"找不到资源目录：{files_root}")

    sql = sql_path.read_text(encoding="utf-8", errors="ignore")
    lines = sql.split("\n")

    _, zzaa = sql_rows(sql, lines, "zzaa")
    online_slots = {r["zzaa01"]: r for r in zzaa}
    print(f"线上 zzaa 展示位 {len(online_slots)} 条")

    covers = {}
    for table, (pk, img) in BUSINESS.items():
        _, rows = sql_rows(sql, lines, table)
        covers[table] = {r[pk]: r.get(img) for r in rows}
    print("线上业务表：", ", ".join(f"{t}={len(v)}" for t, v in covers.items()))

    # 线上快照里出现过的所有图片/视频相对路径（含富文本里的 /api/file/download/...）
    sql_paths = {m.group(0) for m in PATH_RE.finditer(sql)}
    print(f"SQL 里出现的资源路径 {len(sql_paths)} 个")

    conn = sqlite3.connect(str(DB), timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout=10000")
    cur = conn.cursor()

    local_slots = {
        r["legacy_id"]: dict(r)
        for r in cur.execute("SELECT * FROM articles WHERE kind='home_slot'")
    }
    print(f"本地 home_slot {len(local_slots)} 条")

    # ---------- 1. 首页展示位变更计划 ----------
    slot_changes = []          # (动作, 主键, 线上行)
    for pk in sorted(online_slots, key=lambda x: int(x)):
        slot_changes.append(("新增" if pk not in local_slots else "更新", pk, online_slots[pk]))
    for pk in sorted(set(local_slots) - set(online_slots), key=lambda x: int(x)):
        slot_changes.append(("删除", pk, None))

    print("\n--- 首页展示位 ---")
    for act, pk, row in slot_changes:
        if row is None:
            print(f"  删除 home_slot_{pk}（{local_slots[pk]['title']}）")
        else:
            old = local_slots.get(pk, {}).get("featured_image") or ""
            new = row["zzaa05"] or ""
            mark = "换图" if old != new else "同图"
            print(f"  {act} home_slot_{pk:<3} {row['zzaa02'][:14]:<14} "
                  f"type={row['zzaa03']} sort={row['zzaa04']} {mark}")

    # ---------- 2. 其它业务域封面（只按主键精确对齐 + 图片必须存在） ----------
    cover_changes = []
    for table, by_pk in covers.items():
        rows = cur.execute(
            "SELECT id, legacy_id, title, featured_image, gallery FROM articles WHERE legacy_table=?",
            (table,),
        )
        for r in rows:
            pk = r["legacy_id"]
            new = by_pk.get(pk)
            if not new or new == "NULL" or not src_path(files_root, new):
                continue
            if (r["featured_image"] or "") == new:
                continue
            cover_changes.append((r["id"], (r["featured_image"] or ""), new, r["gallery"]))
    print(f"\n--- 其它业务域封面（按 legacy 主键精确对齐）: {len(cover_changes)} 条 ---")
    for aid, old, new, _ in cover_changes:
        print(f"  {aid:<18} {os.path.basename(old) or '(无)':<40} -> {os.path.basename(new)}")

    # ---------- 3. 需要落盘的资源 ----------
    wanted = set()
    for _, _, row in slot_changes:
        if row is None:
            continue
        for key in ("zzaa05", "zzaa06"):
            if row.get(key) and row[key] != "NULL":
                wanted.add(row[key])
    for _, _, new, _ in cover_changes:
        wanted.add(new)
    for p in sql_paths:
        # 视频只带首页展示位实际引用的 4 个（上面已显式加入 wanted）。
        # 其它业务域视频共 600+ MB，当前 v2 数据一条都没引用，拷进来纯属占盘。
        if p.lower().endswith(".mp4"):
            continue
        wanted.add(p)

    copies, missing = [], []
    for rel in sorted(wanted):
        src = src_path(files_root, rel)
        if not src:
            missing.append(rel)
            continue
        dst = dst_path(rel)
        if dst.is_file() and dst.stat().st_size == src.stat().st_size:
            continue
        copies.append((rel, src, dst))
    total_mb = sum(src.stat().st_size for _, src, _ in copies) / 1024 / 1024
    print(f"\n--- 资源 ---")
    print(f"  线上快照可命中 {len(wanted) - len(missing)} 个；需拷贝 {len(copies)} 个 "
          f"({total_mb:.1f} MB)；快照里也找不到 {len(missing)} 个（历史引用，忽略）")

    if not args.apply:
        print("\n[dry-run] 未做任何改动。加 --apply 执行。")
        return

    # ---------- 备份 ----------
    BACKUPS.mkdir(exist_ok=True)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    db_bak = BACKUPS / f"cms.db.{stamp}.bak"
    out = sqlite3.connect(str(db_bak))
    conn.backup(out)          # 在线备份，后端进程仍在跑也安全
    out.close()
    print(f"\n[备份] 数据库 → {db_bak.relative_to(ROOT)}")
    if ZBF.is_dir():
        zbf_bak = BACKUPS / f"zbfiles-{stamp}"
        shutil.copytree(ZBF, zbf_bak)
        print(f"[备份] 资源目录 → {zbf_bak.relative_to(ROOT)}")

    # ---------- 写库（单事务） ----------
    ts = now_iso()
    try:
        conn.execute("BEGIN")
        for act, pk, row in slot_changes:
            aid = f"home_slot_{pk}"
            if act == "删除":
                conn.execute("DELETE FROM article_category WHERE article_id=?", (aid,))
                conn.execute("DELETE FROM articles WHERE id=?", (aid,))
                continue

            old = local_slots.get(pk, {})
            try:
                ext = json.loads(old.get("ext_json") or "{}")
                if not isinstance(ext, dict):
                    ext = {}
            except (ValueError, TypeError):
                ext = {}
            ext["_v"] = ext.get("_v", 2)
            ext["video"] = row["zzaa06"] if row["zzaa06"] and row["zzaa06"] != "NULL" else None
            ext["link"] = row["zzaa07"] if row["zzaa07"] and row["zzaa07"] != "NULL" else None
            ext["openMode"] = row["zzaa09"] if row["zzaa09"] and row["zzaa09"] != "NULL" else None
            cover = row["zzaa05"] if row["zzaa05"] and row["zzaa05"] != "NULL" else None
            gallery = gallery_for(cover, old.get("gallery"))
            created = (old.get("created_at") or row.get("created_date") or ts).replace(" ", "T")
            updated = ts

            conn.execute(
                """INSERT INTO articles
                   (id, tenant_id, title, status, featured_image, gallery, kind, ext_json,
                    sort_order, channel, legacy_table, legacy_id, created_at, updated_at,
                    author, tags, locale, visibility)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                   ON CONFLICT(id) DO UPDATE SET
                     title=excluded.title, status=excluded.status,
                     featured_image=excluded.featured_image, gallery=excluded.gallery,
                     ext_json=excluded.ext_json, sort_order=excluded.sort_order,
                     channel=excluded.channel, legacy_table=excluded.legacy_table,
                     legacy_id=excluded.legacy_id, updated_at=excluded.updated_at""",
                (
                    aid, "t_demo", row["zzaa02"], "published", cover, gallery,
                    "home_slot", json.dumps(ext, ensure_ascii=False),
                    int(row["zzaa04"] or 0), "home", "zzaa", pk, created, updated,
                    old.get("author") or "admin", old.get("tags") or "[]",
                    old.get("locale") or "zh", old.get("visibility") or "public",
                ),
            )
            conn.execute("DELETE FROM article_category WHERE article_id=?", (aid,))
            cat = f"sytpsplx_{row['zzaa03']}"
            conn.execute(
                "INSERT OR IGNORE INTO article_category (article_id, category_id, is_primary, sort_order) "
                "SELECT ?, id, 1, 0 FROM category WHERE id=?",
                (aid, cat),
            )

        for aid, _old, new, old_gallery in cover_changes:
            conn.execute(
                "UPDATE articles SET featured_image=?, gallery=?, updated_at=? WHERE id=?",
                (new, gallery_for(new, old_gallery), ts, aid),
            )
        conn.commit()
        print(f"[写库] home_slot {len(slot_changes)} 条变更 + 其它域封面 {len(cover_changes)} 条，已提交")
    except Exception as e:
        conn.rollback()
        print(f"[写库失败] 已回滚：{e}", file=sys.stderr)
        raise

    # ---------- 拷资源 ----------
    ok = 0
    for rel, src, dst in copies:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        ok += 1
    print(f"[资源] 拷贝 {ok} 个文件 → {ZBF.relative_to(ROOT)}")

    # ---------- 复核 ----------
    rows = conn.execute(
        "SELECT id,title,featured_image FROM articles WHERE kind='home_slot' ORDER BY id"
    ).fetchall()
    print(f"\n[复核] home_slot 现在 {len(rows)} 条")
    miss = [r["id"] for r in rows if r["featured_image"] and not dst_path(r["featured_image"]).is_file()]
    print(f"[复核] 展示位有封面但本地缺文件: {len(miss)} 条 {miss[:5]}")
    conn.close()


if __name__ == "__main__":
    main()
