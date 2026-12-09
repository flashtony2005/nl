# -*- coding: utf-8 -*-
"""cms.db 隐式不变量检查器（只读）
每个不变量给出形式化谓词 + 反例样本。
用法: python inv_check.py [db路径]
"""
import sqlite3, sys, json, re, os

DB = sys.argv[1] if len(sys.argv) > 1 else r"F:/project/nl/rust/server/cms.db"

STATUS_OK = {"published", "draft", "scheduled", "pending_review", "offline", "archived", "trashed"}
ROLES = {"owner", "editor", "viewer"}


def q(c, sql, args=()):
    return c.execute(sql, args).fetchall()


def check(c):
    """返回 [(编号, 谓词, 反例数, 样本)]"""
    res = []

    def add(i, pred, rows, sample_n=3):
        rows = list(rows)
        res.append((i, pred, len(rows), rows[:sample_n]))

    # I1 kind 外键完整性
    add("I1", "∀a: a.kind ∈ content_types.kind",
        q(c, "select id,kind from articles where kind not in (select kind from content_types)"))

    # I2 id 前缀与 kind 的 id_prefix 一致（stable_id 不变量）
    rows = []
    prefix = {k: p or "" for k, p in q(c, "select kind,id_prefix from content_types")}
    for aid, kind in q(c, "select id,kind from articles"):
        p = prefix.get(kind)
        if p and not aid.startswith(p):
            rows.append((aid, kind, p))
    add("I2", "∀a: a.id 以 content_types[a.kind].id_prefix 开头", rows)

    # I3 状态枚举
    add("I3", "∀a: a.status ∈ 合法状态集",
        q(c, "select id,status from articles where status not in (%s)" % ",".join("?" * len(STATUS_OK)),
          tuple(STATUS_OK)))

    # I4 租户一致性
    add("I4", "∀a: a.tenant_id 与站点租户一致",
        q(c, "select id,tenant_id from articles where tenant_id <> 't_demo'"))

    # I5 每篇至多一个主分类
    add("I5", "∀a: |{ac: ac.is_primary=1}| ≤ 1",
        q(c, "select article_id,count(*) n from article_category where is_primary=1 group by article_id having n>1"))

    # I6/I7/I18 引用完整性（孤儿）
    add("I6", "∀ac: ac.article_id ∈ articles",
        q(c, "select ac.article_id from article_category ac left join articles a on a.id=ac.article_id where a.id is null"))
    add("I7", "∀ac: ac.category_id ∈ category",
        q(c, "select ac.category_id from article_category ac left join category g on g.id=ac.category_id where g.id is null"))
    add("I8", "∀ar: ar.from_id, to_id ∈ articles",
        q(c, "select from_id,to_id from article_relation r left join articles a on a.id=r.from_id left join articles b on b.id=r.to_id where a.id is null or b.id is null"))
    add("I9", "∀att(owner_id): attachment.owner_id ∈ articles",
        q(c, "select t.owner_id from attachment t left join articles a on a.id=t.owner_id where a.id is null and t.owner_id is not null"))

    # I10 版本指针一致性
    add("I10", "∀ct: ct.current_version_id ∈ content_type_versions",
        q(c, "select kind,current_version_id from content_types where current_version_id<>'' and current_version_id not in (select id from content_type_versions)"))
    mismatch = []
    for kind, cv in q(c, "select kind,current_version from content_types"):
        row = q(c, "select max(cast(version as integer)) from content_type_versions where kind=? and status='published'", (kind,))
        mx = row[0][0]
        if mx is not None and str(mx) != str(cv):
            mismatch.append((kind, cv, mx))
    add("I11", "∀ct: ct.current_version = max(published version)", mismatch)

    # I12 field_def 完整性 + 唯一
    add("I12", "∀fd: fd.kind ∈ content_types",
        q(c, "select kind,field_key from field_def where kind not in (select kind from content_types)"))
    add("I13", "∀fd: (kind,field_key) 唯一",
        q(c, "select kind,field_key,count(*) n from field_def group by kind,field_key having n>1"))

    # I14 分类树无环 & 父存在
    add("I14", "∀g: parent_id ∈ category ∪ {null}",
        q(c, "select g.id,g.parent_id from category g left join category p on p.id=g.parent_id where g.parent_id is not null and g.parent_id<>'' and p.id is null"))
    # 环检测
    parent = {i: p for i, p in q(c, "select id,parent_id from category")}
    cycles = []
    for start in parent:
        seen, cur = set(), start
        while cur in parent and parent[cur]:
            if cur in seen:
                cycles.append((start, cur))
                break
            seen.add(cur)
            cur = parent[cur]
    add("I15", "∀g: category 树无环", cycles)

    # I16 用户约束
    add("I16", "∀u: role ∈ {owner,editor,viewer}",
        q(c, "select id,role from users where role not in (%s)" % ",".join("?" * len(ROLES)), tuple(ROLES)))
    add("I17", "∀u: username 唯一",
        q(c, "select username,count(*) n from users group by username having n>1"))

    # I18 数值域
    add("I18", "∀a: views ≥ 0", q(c, "select id,views from articles where views<0"))
    add("I19", "∀a: lat ∈ [-90,90] ∧ lng ∈ [-180,180]",
        q(c, "select id,lat,lng from articles where (lat is not null and (lat<-90 or lat>90)) or (lng is not null and (lng<-180 or lng>180))"))
    add("I20", "∀a: start_at ≤ end_at",
        q(c, "select id,start_at,end_at from articles where start_at<>'' and end_at<>'' and start_at>end_at"))

    # I21 site_settings 唯一
    add("I21", "∀k: site_settings.key 唯一",
        q(c, "select key,count(*) n from site_settings group by key having n>1"))

    # I22 published 必须有 published_at
    add("I22", "∀a(status=published): published_at 非空",
        q(c, "select id,status from articles where status='published' and (published_at is null or published_at='')"))

    return res


def main():
    if not os.path.exists(DB):
        print("DB 不存在:", DB)
        return 2
    c = sqlite3.connect(DB)
    res = check(c)
    bad = [r for r in res if r[2] > 0]
    print("不变量总数 %d，被违例 %d\n" % (len(res), len(bad)))
    print("%-5s %-46s %6s" % ("ID", "形式化谓词", "反例"))
    print("-" * 70)
    for i, pred, n, sample in res:
        flag = "✗" if n else "✓"
        print("%-5s %s %-44s %6d" % (i, flag, pred[:44], n))
    if bad:
        print("\n=== 反例样本 ===")
        for i, pred, n, sample in bad:
            print("[%s] %s  (共 %d 例)" % (i, pred, n))
            for s in sample:
                print("     ", s)
    print("\n结论:", "全部成立" if not bad else "存在 %d 条不变量在真实数据中被破坏" % len(bad))
    return 0


if __name__ == "__main__":
    sys.exit(main())
