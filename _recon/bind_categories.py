# -*- coding: utf-8 -*-
"""补充分类 + 把现有内容挂到分类上（article_category）。
后端目前只有分类 CRUD（/manage/categories），没有「内容↔分类」写入接口，
故绑定用 SQL 直写，随后用公开读接口验证是否生效。
"""
import sqlite3, json, datetime, sys

DB = r"F:/project/nl/rust/server/cms.db"
TENANT = "t_demo"
NOW = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S")

# ① 补充分类（scope, code, name）
NEW_CATS = [
    ("nl_hall", "05", "静修空间"),
    ("nl_event", "06", "法会回顾"),
    ("nl_article", "04", "慈善公益"),
    ("nl_article", "05", "重建报道"),
    ("nl_canon", "04", "祖师著述"),
    ("nl_canon", "05", "仪轨忏法"),
    ("nl_teaching", "05", "经典导读"),
    ("nl_practice", "07", "拜忏"),
    ("nl_patriarch", "05", "当代住持"),
    ("nl_route", "04", "团体参访"),
    ("nl_vow", "05", "年度祈福"),
    ("nl_rebuild", "04", "殿堂修缮"),
    ("nl_product", "05", "法器"),
    ("nl_faq", "06", "交通停车"),
]

# ② 内容 → 分类（标题 → scope/code）
BIND = {
    # 殿堂
    "大雄宝殿": ("nl_hall", "01"), "观音殿": ("nl_hall", "01"),
    "琉璃瓦塔楼": ("nl_hall", "02"), "钟楼与鼓楼": ("nl_hall", "02"),
    "山泉": ("nl_hall", "04"), "抄经静修区": ("nl_hall", "05"),
    # 法会
    "乙巳年四月初八浴佛法会通告": ("nl_event", "02"),
    "浴佛净心，共沐佛恩｜南岭禅寺启建浴佛法会": ("nl_event", "02"),
    "盂兰盆暨地藏孝亲法会通启": ("nl_event", "04"),
    "观音菩萨成道日法会通启": ("nl_event", "03"),
    # 寺务
    "南岭禅寺官网启用「山门 · 教观 · 行门」栏目": ("nl_article", "02"),
    "壬寅年万佛宝忏新年祈福法会暨长年供奉登记公告": ("nl_article", "02"),
    "南岭禅寺：耒阳古城西郊的千年古道场": ("nl_article", "03"),
    # 经论
    "妙法莲华经": ("nl_canon", "01"), "摩诃止观": ("nl_canon", "01"),
    "佛说阿弥陀经": ("nl_canon", "02"),
    # 教观
    "五时八教：天台判教总纲": ("nl_teaching", "01"),
    "一念三千": ("nl_teaching", "03"),
    "三谛圆融：空、假、中": ("nl_teaching", "02"),
    # 行门
    "持名念佛": ("nl_practice", "01"), "止观入门：先止后观": ("nl_practice", "02"),
    "回向：功课的收束": ("nl_practice", "06"),
    # 法脉
    "智者大师（538–597）": ("nl_patriarch", "01"),
    "蕅益智旭（1599–1655）": ("nl_patriarch", "04"),
    "幽溪传灯（1554–1628）": ("nl_patriarch", "04"),
    # 福田
    "长年灯": ("nl_merit", "01"), "供香": ("nl_merit", "02"),
    "牌位": ("nl_merit", "03"), "供斋": ("nl_merit", "04"),
    "建寺修缮": ("nl_merit", "05"),
    # 朝山
    "半日礼佛：山门 · 主殿 · 塔楼": ("nl_route", "01"),
    "一日朝山：礼佛 · 抄经 · 静坐": ("nl_route", "02"),
    # 重建
    "重建工程分期推进": ("nl_rebuild", "02"),
    "规划设计：依山就势的殿宇群": ("nl_rebuild", "01"),
    "总体规划：南亭禅境 · 岭悟胜境": ("nl_rebuild", "01"),
    # 问答
    "来寺参访需要提前预约吗？": ("nl_faq", "01"),
    "怎么去南岭禅寺？": ("nl_faq", "06"),
    "来寺着装有什么要求？": ("nl_faq", "01"),
    "法会怎么参加？需要报名吗？": ("nl_faq", "02"),
    # 文创
    "念珠（菩提子）": ("nl_product", "05"),
    "环保香（寺院自制）": ("nl_product", "02"),
}


def main():
    apply = "--apply" in sys.argv
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row

    added = 0
    for scope, code, name in NEW_CATS:
        cid = f"{scope}_{code}"
        if c.execute("select 1 from category where id=?", (cid,)).fetchone():
            continue
        added += 1
        if apply:
            c.execute(
                "insert into category (id,tenant_id,scope,code,name,parent_id,icon,cover,sort_order,"
                "enabled,legacy_catalog,created_at,updated_at) values (?,?,?,?,?,?,?,?,?,1,?,?,?)",
                (cid, TENANT, scope, code, name, None, "", "", int(code), scope, NOW, NOW))

    binds, miss = 0, []
    for title, (scope, code) in BIND.items():
        row = c.execute("select id from articles where title=? order by created_at desc limit 1", (title,)).fetchone()
        if not row:
            miss.append(title)
            continue
        cid = f"{scope}_{code}"
        if not c.execute("select 1 from category where id=?", (cid,)).fetchone():
            miss.append(f"{title}（分类 {cid} 不存在）")
            continue
        binds += 1
        if apply:
            c.execute(
                "insert or replace into article_category (article_id,category_id,is_primary,sort_order) "
                "values (?,?,?,?)",
                (row["id"], cid, 1, 0))

    print(f"新增分类 {added} 条；建立绑定 {binds} 条；未匹配 {len(miss)}")
    for m in miss[:6]:
        print("   ! 未匹配:", m)
    if apply:
        c.commit()
        print("\n=== 复核 ===")
        print("分类总数", c.execute("select count(*) from category").fetchone()[0])
        print("绑定总数", c.execute("select count(*) from article_category").fetchone()[0])
        print("未挂分类的内容",
              c.execute("select count(*) from articles a where not exists "
                        "(select 1 from article_category ac where ac.article_id=a.id)").fetchone()[0])
        for r in c.execute("""select a.kind, c.name, count(*) n from article_category ac
                              join articles a on a.id=ac.article_id
                              join category c on c.id=ac.category_id
                              group by a.kind, c.name order by a.kind, n desc"""):
            print("  %-12s %-12s %d" % (r[0], r[1], r[2]))
    else:
        print("\n（演练，未写库；加 --apply 执行）")
    c.close()


if __name__ == "__main__":
    main()
