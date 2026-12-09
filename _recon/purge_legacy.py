# -*- coding: utf-8 -*-
"""清除旧导览/南岭禅寺旧业务数据（保留寺院栏目与账号）。
用法: python purge_legacy.py [--apply]
"""
import sqlite3, sys, os

DB = r"F:/project/nl/rust/server/cms.db"
IDS_OUT = r"F:/project/nl/_recon/purged_old_ids.txt"
KEEP_TYPES = ("home_slot", "asset")   # 首页展示位/内部资产域：保留类型定义，清数据


def main():
    apply = "--apply" in sys.argv
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row

    old_types = [r[0] for r in c.execute(
        "select kind from content_types where kind not like 'nl\\_%' escape '\\'")]
    kill_types = [k for k in old_types if k not in KEEP_TYPES]

    # 待删文章：不属于任何启用中的寺院栏目
    rows = c.execute(
        "select id, kind from articles where kind not like 'nl\\_%' escape '\\'").fetchall()
    ids = [r["id"] for r in rows]
    by_kind = {}
    for r in rows:
        by_kind[r["kind"]] = by_kind.get(r["kind"], 0) + 1

    q = ",".join("?" * len(ids)) or "''"
    ac = c.execute("select count(*) from article_category where article_id in (%s)" % q, ids).fetchone()[0]
    ar = c.execute("select count(*) from article_relation where from_id in (%s) or to_id in (%s)" % (q, q), ids + ids).fetchone()[0]
    att = c.execute("select count(*) from attachment where owner_id in (%s)" % q, ids).fetchone()[0]
    old_cats = [r[0] for r in c.execute(
        "select id from category where scope not like 'nl\\_%' escape '\\'")]
    old_fd = c.execute("select count(*) from field_def where kind not like 'nl\\_%' escape '\\' and kind<>'*'").fetchone()[0]
    old_ctv = c.execute("select count(*) from content_type_versions where kind not like 'nl\\_%' escape '\\'").fetchone()[0]
    old_settings = [r[0] for r in c.execute("select key from site_settings where key like 'zuobu%'")]

    print("待删文章 %d 篇：%s" % (len(ids), ", ".join("%s=%d" % kv for kv in sorted(by_kind.items()))))
    print("级联：分类关联 %d 条 · 引用关系 %d 条 · 附件 %d 条" % (ac, ar, att))
    print("待删分类 %d 个（旧 scope）· field_def %d 条 · 版本 %d 条 · 设置键 %d 个" % (
        len(old_cats), old_fd, old_ctv, len(old_settings)))
    print("待删栏目定义 %d 个：%s" % (len(kill_types), ", ".join(kill_types)))
    print("保留：%s（类型保留、数据清空），用户/密钥/审计不动" % ", ".join(KEEP_TYPES))

    if not apply:
        print("\n（演练，未写库；加 --apply 执行）")
        return

    c.execute("BEGIN")
    c.execute("delete from article_category where article_id in (%s)" % q, ids)
    c.execute("delete from article_relation where from_id in (%s) or to_id in (%s)" % (q, q), ids + ids)
    c.execute("delete from attachment where owner_id in (%s)" % q, ids)
    c.execute("delete from articles where kind not like 'nl\\_%' escape '\\'")
    c.execute("delete from category where scope not like 'nl\\_%' escape '\\'")
    c.execute("delete from field_def where kind not like 'nl\\_%' escape '\\' and kind<>'*'")
    c.execute("delete from content_type_versions where kind not like 'nl\\_%' escape '\\'")
    for k in old_settings:
        c.execute("delete from site_settings where key=?", (k,))
    for k in kill_types:
        c.execute("delete from content_types where kind=?", (k,))
    c.commit()

    open(IDS_OUT, "w", encoding="utf-8").write("\n".join(ids))

    print("\n=== 清理后 ===")
    for t in ["articles", "article_category", "article_relation", "attachment",
              "content_types", "content_type_versions", "field_def", "category", "site_settings"]:
        print("  %-22s %d" % (t, c.execute("select count(*) from " + t).fetchone()[0]))
    print("  剩余文章 kind:", [r[0] for r in c.execute("select distinct kind from articles")])
    print("  被删 id 清单（仅 id，便于追溯）:", IDS_OUT)
    c.close()


if __name__ == "__main__":
    main()
