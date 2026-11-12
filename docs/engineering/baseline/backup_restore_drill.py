#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1-c：SQLite 备份 / 恢复演练（不触碰生产库）。

链路：
  生产 cms.db（只读） --backup()--> snapshot.db --backup()--> restored.db
                                          |
                                          +-- 逐表行数 / 内容摘要 / integrity_check 对账
  restored.db --模拟故障(DELETE course)--> 数据变少
             --从 snapshot 重新 backup()--> 数据完整读回（恢复成功）

为什么用 sqlite3.Connection.backup()：它拿的是**一致快照**，会包含 WAL
中尚未 checkpoint 的页；直接 cp cms.db 会漏 WAL，是数据迁移的经典坑。

安全性：源库始终 `file:...?mode=ro` + `PRAGMA query_only=ON`；所有写操作
只发生在 tempfile 临时目录里的影子库，演练结束自动清理（--keep 可保留）。

用法：
  python backup_restore_drill.py
  python backup_restore_drill.py --keep        # 保留临时目录供人工检查
  python backup_restore_drill.py --expect-articles 56

输出：backup_drill_report.json（同目录），退出码 0=全部通过，1=有失败。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sqlite3
import tempfile
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DB = ROOT / "rust" / "server" / "cms.db"
OUT = HERE / "backup_drill_report.json"

_STEPS = []


def step(cid, label, ok, expect, actual, extra=None):
    rec = {"id": cid, "label": label, "status": "PASS" if ok else "FAIL",
           "expect": expect, "actual": actual}
    if extra is not None:
        rec["extra"] = extra
    _STEPS.append(rec)
    return ok


def tables(conn):
    return [r[0] for r in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]


def table_digest(conn, table):
    """逐表内容摘要：行 repr 排序后 sha256，与行序无关但能发现任何内容变化。"""
    rows = conn.execute('SELECT * FROM "%s"' % table).fetchall()
    h = hashlib.sha256()
    for line in sorted(repr(r) for r in rows):
        h.update(line.encode("utf-8", "replace"))
        h.update(b"\n")
    return len(rows), h.hexdigest()[:16]


def fingerprint(conn):
    out = {}
    for t in tables(conn):
        n, d = table_digest(conn, t)
        out[t] = {"rows": n, "digest": d}
    return out


def diff_fp(a, b):
    out = []
    for t in sorted(set(a) | set(b)):
        if a.get(t) != b.get(t):
            out.append({"table": t, "source": a.get(t), "target": b.get(t)})
    return out


def integrity(conn):
    chk = conn.execute("PRAGMA integrity_check").fetchall()
    ok = len(chk) == 1 and chk[0][0] == "ok"
    fk = conn.execute("PRAGMA foreign_key_check").fetchall()
    return ok, [str(r[0]) for r in chk[:3]], len(fk)


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", default=str(DB))
    ap.add_argument("--expect-articles", type=int, default=56,
                    help="路线图 R1 验收：临时库成功读回 56 条内容")
    ap.add_argument("--json", default=str(OUT))
    ap.add_argument("--keep", action="store_true")
    args = ap.parse_args()

    src_path = Path(args.db).resolve()
    t0 = time.time()
    tmp = Path(tempfile.mkdtemp(prefix="zzty_r1_drill_"))
    snapshot = tmp / "snapshot.db"
    restored = tmp / "restored.db"
    wal = Path(str(src_path) + "-wal")
    report = {
        "generatedAt": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "source": str(src_path),
        "sourceSha256": sha256(src_path),
        "sourceBytes": src_path.stat().st_size,
        "walPresent": wal.exists(),
        "walBytes": wal.stat().st_size if wal.exists() else 0,
        "tempDir": str(tmp),
        "steps": _STEPS,
    }
    src = None
    try:
        # ① 只读打开生产库
        src = sqlite3.connect("file:%s?mode=ro" % src_path.as_posix(), uri=True, timeout=15)
        src.execute("PRAGMA query_only=ON")
        step("B001", "生产库只读打开", src.execute("PRAGMA query_only").fetchone()[0] == 1,
             "mode=ro + query_only=ON", "query_only=1")
        src_fp = fingerprint(src)
        src_tables = tables(src)
        articles_n = src_fp.get("articles", {}).get("rows", -1)
        step("B002", "源库基线", articles_n == args.expect_articles,
             "articles = %d 条" % args.expect_articles, "%d 条" % articles_n,
             {"tables": len(src_tables), "totalRows": sum(v["rows"] for v in src_fp.values()),
              "schemaCommentRows": src_fp.get("schema_comment", {}).get("rows", -1)})

        # ② 一致快照
        d1 = sqlite3.connect(str(snapshot))
        src.backup(d1)
        d1.close()
        step("B003", "生成一致快照", snapshot.exists() and snapshot.stat().st_size > 0,
             "backup() 产出非空 snapshot.db",
             "%d bytes sha256=%s" % (snapshot.stat().st_size, sha256(snapshot)[:16]))
        snap = sqlite3.connect("file:%s?mode=ro" % snapshot.as_posix(), uri=True)
        ok, chk, fk = integrity(snap)
        step("B004", "快照完整性", ok and fk == 0,
             "PRAGMA integrity_check=ok 且 foreign_key_check 为空",
             "integrity=%s fk_violations=%d" % (chk, fk))
        snap_fp = fingerprint(snap)
        step("B005", "快照逐表对账", not diff_fp(src_fp, snap_fp),
             "%d 张表行数与内容摘要逐项相等" % len(src_tables),
             "%d 处差异" % len(diff_fp(src_fp, snap_fp)), diff_fp(src_fp, snap_fp)[:5])
        snap.close()

        # ③ 恢复到新路径
        snap_w = sqlite3.connect(str(snapshot))
        d2 = sqlite3.connect(str(restored))
        snap_w.backup(d2)
        d2.close()
        snap_w.close()
        rst = sqlite3.connect(str(restored))  # 可写：下面要模拟故障
        rst_fp = fingerprint(rst)
        step("B006", "恢复到影子路径", not diff_fp(src_fp, rst_fp),
             "restored.db 与生产库 %d 张表完全一致" % len(src_tables),
             "%d 处差异 / articles=%d" % (len(diff_fp(src_fp, rst_fp)), rst_fp.get("articles", {}).get("rows", -1)))
        ok, chk, fk = integrity(rst)
        step("B007", "恢复库完整性", ok and fk == 0, "integrity_check=ok", "integrity=%s fk=%d" % (chk, fk))
        step("B008", "恢复后可读回内容", rst.execute("SELECT count(*) FROM articles").fetchone()[0] == args.expect_articles,
             "SELECT count(*) FROM articles = %d" % args.expect_articles,
             "%d" % rst.execute("SELECT count(*) FROM articles").fetchone()[0],
             {"byKind": dict(rst.execute("SELECT kind,count(*) FROM articles GROUP BY kind ORDER BY kind"))})

        # ④ 模拟故障 + 补偿恢复
        before = rst.execute("SELECT count(*) FROM articles").fetchone()[0]
        rst.execute("DELETE FROM articles WHERE kind='course'")
        rst.commit()
        after = rst.execute("SELECT count(*) FROM articles").fetchone()[0]
        step("B009", "模拟故障（仅影子库）", after < before,
             "删除 course 域后行数下降（证明演练确实改动了副本）",
             "%d -> %d" % (before, after))
        snap_w = sqlite3.connect(str(snapshot))
        snap_w.backup(rst)  # 从快照重新覆盖恢复
        snap_w.close()
        rst.commit()
        final_fp = fingerprint(rst)
        step("B010", "故障后补偿恢复", not diff_fp(src_fp, final_fp),
             "从 snapshot 重新 backup 后完全复原",
             "%d 处差异 / articles=%d" % (len(diff_fp(src_fp, final_fp)), final_fp.get("articles", {}).get("rows", -1)),
             diff_fp(src_fp, final_fp)[:5])
        ok, chk, fk = integrity(rst)
        step("B011", "恢复后完整性复验", ok and fk == 0, "integrity_check=ok", "integrity=%s fk=%d" % (chk, fk))
        rst.close()

        # ⑤ 生产库未被改动
        step("B012", "生产库零写入", sha256(src_path) == report["sourceSha256"],
             "演练前后 cms.db sha256 不变",
             "%s -> %s" % (report["sourceSha256"][:16], sha256(src_path)[:16]))
    finally:
        if src is not None:
            src.close()
        if not args.keep:
            shutil.rmtree(tmp, ignore_errors=True)

    counts = {"PASS": 0, "FAIL": 0}
    for s in _STEPS:
        counts[s["status"]] += 1
    report["summary"] = {"total": len(_STEPS), **counts,
                         "elapsedSec": round(time.time() - t0, 3),
                         "tempDirKept": bool(args.keep)}
    Path(args.json).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    for s in _STEPS:
        print("%-4s %-6s %-28s %s" % (s["status"], s["id"], s["label"], s["actual"]))
    print("\n备份恢复演练：%d 步 → PASS %d / FAIL %d → %s"
          % (len(_STEPS), counts["PASS"], counts["FAIL"], "PASS" if not counts["FAIL"] else "FAIL"))
    print("临时目录：%s%s" % (tmp, "（已保留）" if args.keep else "（已清理）"))
    print("报告：%s" % args.json)
    return 1 if counts["FAIL"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
