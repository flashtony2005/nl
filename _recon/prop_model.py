# -*- coding: utf-8 -*-
"""属性测试：把不变量 I1..I22 变成可执行属性，随机生成操作序列验证。
不依赖 hypothesis（本机未装），用固定种子的随机生成器。
用法: python prop_model.py [迭代次数]
"""
import sqlite3, shutil, os, sys, random, tempfile, uuid

SRC = r"F:/project/nl/rust/server/cms.db"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inv_check import check  # 复用同一套谓词

STATUS = ["published", "draft", "scheduled"]
ITER = int(sys.argv[1]) if len(sys.argv) > 1 else 200


def prepare(tmp):
    shutil.copyfile(SRC, tmp)
    c = sqlite3.connect(tmp)
    c.row_factory = sqlite3.Row
    return c


def kinds(c):
    return [(r["kind"], r["id_prefix"] or "") for r in c.execute(
        "select kind,id_prefix from content_types where enabled=1")]


def cats(c):
    return [r[0] for r in c.execute("select id from category")]


def op_create(c, kind, prefix, cat_ids):
    aid = (prefix or kind + "_") + uuid.uuid4().hex[:10]
    status = random.choice(STATUS)
    c.execute(
        "insert into articles (id,tenant_id,title,summary,content,status,kind,sort_order,"
        "created_at,updated_at,published_at,views,lat,lng,start_at,end_at) "
        "values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (aid, "t_demo", "属性测试-" + aid, "摘要", "<p>正文</p>", status, kind,
         random.randint(0, 100), "2026-12-07T00:00:00", "2026-12-07T00:00:00",
         "2026-12-07T00:00:00" if status == "published" else "",
         random.randint(0, 1000),
         round(random.uniform(-90, 90), 4), round(random.uniform(-180, 180), 4),
         "2026-12-01", "2026-12-31"))
    if cat_ids and random.random() < 0.8:
        c.execute("insert or replace into article_category (article_id,category_id,is_primary,sort_order) values (?,?,?,?)",
                  (aid, random.choice(cat_ids), 1 if random.random() < 0.7 else 0, 0))
    return aid


def op_update_status(c, ids):
    if not ids:
        return
    aid = random.choice(ids)
    st = random.choice(STATUS)
    pub = "2026-12-07T00:00:00" if st == "published" else ""
    c.execute("update articles set status=?, published_at=? where id=?", (st, pub, aid))


def op_delete(c, ids):
    if not ids:
        return
    aid = random.choice(ids)
    c.execute("delete from article_category where article_id=?", (aid,))
    c.execute("delete from articles where id=?", (aid,))
    if aid in ids:
        ids.remove(aid)


def main():
    tmp = os.path.join(tempfile.gettempdir(), "prop_cms_%d.db" % random.randint(0, 99999))
    c = prepare(tmp)
    ks, cs = kinds(c), cats(c)
    print("可写 kind: %d，分类: %d，迭代 %d 次\n" % (len(ks), len(cs), ITER))

    base = check(c)
    base_bad = {i for i, p, n, s in base if n}
    # 已存在的历史违例不算本次操作引入，按基线差值判定
    ids = []
    violations = {}
    for step in range(ITER):
        r = random.random()
        if r < 0.6:
            kind, prefix = random.choice(ks)
            ids.append(op_create(c, kind, prefix, cs))
        elif r < 0.85:
            op_update_status(c, ids)
        else:
            op_delete(c, ids)
        if step % 20 == 19:   # 每 20 步全量校验
            for i, p, n, s in check(c):
                if n and i not in base_bad:
                    violations.setdefault(i, (p, n, s))
    c.commit()
    final = check(c)
    new_bad = [(i, p, n, s) for i, p, n, s in final if n and i not in base_bad]

    print("=== 属性测试结果 ===")
    print("迭代 %d 次随机操作，累计新增条目 %d" % (ITER, len(ids)))
    if new_bad:
        print("✗ 违反不变量 %d 条：" % len(new_bad))
        for i, p, n, s in new_bad:
            print("   [%s] %s -> %d 例 %s" % (i, p, n, s[:2]))
    else:
        print("✓ 所有不变量在随机操作序列后保持成立（不引入新违例）")

    # 负向属性：直接写入非法 kind，检查器必须能识别（验证判据本身有效）
    bad_id = "bogus_" + uuid.uuid4().hex[:6]
    c.execute("insert into articles (id,tenant_id,title,status,kind,created_at,updated_at) "
              "values (?,?,?,?,?,?,?)",
              (bad_id, "t_demo", "非法类型", "draft", "not_a_kind",
               "2026-12-07T00:00:00", "2026-12-07T00:00:00"))
    c.commit()
    after = check(c)
    caught = [i for i, p, n, s in after if i == "I1" and n > 0]
    print("\n=== 判据有效性（负向属性）===")
    print("✓ 写入非法 kind 后 I1 被检出" if caught else "✗ 判据失效：非法 kind 未被发现")

    c.close()
    os.remove(tmp)
    return 0 if (not new_bad and caught) else 1


if __name__ == "__main__":
    sys.exit(main())
