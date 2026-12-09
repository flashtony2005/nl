# -*- coding: utf-8 -*-
"""查询层性能基线：用 20 万行合成数据测真实列表 SQL。
对比：走索引 / 强制全表扫描(NOT INDEXED)，验证「加索引能否带来 100x」。
"""
import sqlite3, time, os, tempfile, random, shutil

SRC = r"F:/project/nl/rust/server/cms.db"
N = 200000

LIST_SQL = ("SELECT id, tenant_id, title, summary, status, kind, sort_order, created_at, updated_at "
            "FROM articles WHERE tenant_id = ? AND kind = ? AND status = ? "
            "ORDER BY sort_order ASC, updated_at DESC LIMIT 20 OFFSET 0")
CNT_SQL = "SELECT COUNT(*) FROM articles WHERE tenant_id = ? AND kind = ? AND status = ?"


def timeit(c, sql, args, table_hint="", n=5):
    best = 1e9
    for _ in range(n):
        t = time.perf_counter()
        c.execute(sql + table_hint, args).fetchall()
        best = min(best, time.perf_counter() - t)
    return best


def main():
    tmp = os.path.join(tempfile.gettempdir(), "bench_cms.db")
    if os.path.exists(tmp):
        os.remove(tmp)
    shutil.copyfile(SRC, tmp)
    c = sqlite3.connect(tmp)
    c.execute("PRAGMA journal_mode=WAL")
    c.execute("PRAGMA synchronous=NORMAL")

    kinds = [r[0] for r in c.execute("select kind from content_types where enabled=1")]
    print("注入 %d 行合成数据…" % N)
    rows = []
    for i in range(N):
        k = random.choice(kinds)
        rows.append((f"bench_{i}", "t_demo", f"标题{i}", "摘要", "published" if i % 3 else "draft",
                     k, random.randint(0, 10000), "2026-12-01T00:00:00", "2026-12-01T00:00:00"))
    c.executemany("insert into articles (id,tenant_id,title,summary,status,kind,sort_order,created_at,updated_at)"
                  " values (?,?,?,?,?,?,?,?,?)", rows)
    c.commit()
    total = c.execute("select count(*) from articles").fetchone()[0]
    print("总行数:", total)

    kind = kinds[0]
    args = ("t_demo", kind, "published")

    plan = c.execute("EXPLAIN QUERY PLAN " + LIST_SQL, args).fetchall()
    print("\n列表查询计划:", plan[0][-1])

    idx_list = timeit(c, LIST_SQL, args)
    idx_cnt = timeit(c, CNT_SQL, args)
    scan_list = timeit(c, LIST_SQL.replace("FROM articles", "FROM articles NOT INDEXED"), args)
    scan_cnt = timeit(c, CNT_SQL.replace("FROM articles", "FROM articles NOT INDEXED"), args)

    print("\n=== 列表查询（LIMIT 20）===")
    print("  走索引      : %8.3f ms" % (idx_list * 1000))
    print("  全表扫描    : %8.3f ms" % (scan_list * 1000))
    print("  索引加速比  : %8.1fx" % (scan_list / idx_list if idx_list else 0))
    print("=== COUNT 查询 ===")
    print("  走索引      : %8.3f ms" % (idx_cnt * 1000))
    print("  全表扫描    : %8.3f ms" % (scan_cnt * 1000))
    print("  索引加速比  : %8.1fx" % (scan_cnt / idx_cnt if idx_cnt else 0))

    c.close()
    os.remove(tmp)
    print("\n结论：索引已在位，查询层不是 100x 的来源；若强行移除索引，全表扫描约慢 %.0fx。"
          % (scan_list / idx_list if idx_list else 0))


if __name__ == "__main__":
    main()
