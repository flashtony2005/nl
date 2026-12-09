# -*- coding: utf-8 -*-
"""南岭禅寺栏目建设：把 nanling.types.json 的 14 个栏目播入 cms.db，
并停用旧导览/南岭旧业务栏目；同时建立栏目分类树。
用法:
  python seed_columns.py            # 演练（只统计，不写库）
  python seed_columns.py --apply    # 执行，并生成回滚 SQL
"""
import json, sqlite3, sys, copy, os, datetime

DB = r"F:/project/nl/rust/server/cms.db"
TYPES = r"F:/project/nl/rust/server/data/nanling.types.json"
DOWN = r"F:/project/nl/_recon/migrate_nanling_columns_down.sql"
TENANT = "t_demo"
NOW = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S")

# 旧业务栏目（旧导览/南岭禅寺）→ 停用，不删除数据
OLD_BUSINESS = ["course", "study", "teambuilding", "buddy", "gear",
                "event", "venue", "company", "construction", "tutorial"]

# 寺院栏目分类树：scope -> [(code, name, parent)]
CATS = {
    "nl_hall": [("01", "主殿", None), ("02", "塔与楼阁", None), ("03", "山门与山径", None), ("04", "山林胜迹", None)],
    "nl_patriarch": [("01", "天台宗", None), ("02", "净土宗", None), ("03", "本寺与地方", None), ("04", "台净合流", None)],
    "nl_canon": [("01", "天台教典", None), ("02", "净土经论", None), ("03", "共通经律", None)],
    "nl_teaching": [("01", "判教·五时八教", None), ("02", "观法·三观十乘", None), ("03", "理趣·一念三千", None), ("04", "入门·正信因果", None)],
    "nl_practice": [("01", "持名念佛", None), ("02", "止观", None), ("03", "观想", None), ("04", "礼拜拜忏", None), ("05", "诵经", None), ("06", "回向", None)],
    "nl_event": [("01", "佛七共修", None), ("02", "浴佛", None), ("03", "观音法会", None), ("04", "盂兰盆", None), ("05", "祈福消灾", None)],
    "nl_route": [("01", "半日礼佛", None), ("02", "一日朝山", None), ("03", "登高观景", None)],
    "nl_merit": [("01", "长年灯", None), ("02", "供香", None), ("03", "牌位", None), ("04", "供斋", None), ("05", "建寺修缮", None)],
    "nl_vow": [("01", "祈福消灾", None), ("02", "超荐回向", None), ("03", "学业事业", None), ("04", "健康", None)],
    "nl_rebuild": [("01", "规划设计", None), ("02", "施工进展", None), ("03", "募化说明", None)],
    "nl_article": [("01", "法讯转载", None), ("02", "寺务公告", None), ("03", "走访记录", None)],
    "nl_faq": [("01", "来寺参访", None), ("02", "法会参加", None), ("03", "修行入门", None), ("04", "福田登记", None), ("05", "义工", None)],
    "nl_product": [("01", "法物", None), ("02", "香品", None), ("03", "书籍", None), ("04", "文创", None)],
}


def merged_defs():
    raw = json.load(open(TYPES, encoding="utf-8"))
    base = raw["baseFields"]
    gover = raw.get("fieldOverridesGlobal", {})
    out = []
    for t in raw["types"]:
        # 与 content_types.rs 的合并规则一致：base 套全局 override，再套类型 override，最后接专属字段
        fields = []
        for f in base:
            m = copy.deepcopy(f)
            m.update(gover.get(f["key"], {}))
            m.update(t.get("fieldOverrides", {}).get(f["key"], {}))
            fields.append(m)
        fields += t.get("fields", [])
        out.append({
            "kind": t["kind"],
            "label": t.get("label", t["kind"]),
            "tabLabel": t.get("tabLabel", ""),
            "hint": t.get("hint", ""),
            "icon": t.get("icon", ""),
            "idPrefix": t.get("idPrefix", ""),
            "sortOrder": t.get("sortOrder", 50),
            "isDefault": 1 if t.get("isDefault") else 0,
            "fieldSchema": json.dumps(fields, ensure_ascii=False),
            "listColumns": json.dumps(raw.get("baseColumns", []), ensure_ascii=False),
            "homeSlots": json.dumps(raw.get("homeSlots", []), ensure_ascii=False),
        })
    return out, raw


def main():
    apply = "--apply" in sys.argv
    defs, raw = merged_defs()
    c = sqlite3.connect(DB)
    kinds_now = [r[0] for r in c.execute("select kind from content_types")]
    will_add = [d["kind"] for d in defs if d["kind"] not in kinds_now]
    will_off = [k for k in OLD_BUSINESS if k in kinds_now]
    cat_rows = sum(len(v) for v in CATS.values())

    print("栏目定义 %d 个（新增 %d：%s）" % (len(defs), len(will_add), ", ".join(will_add)))
    print("停用旧业务栏目 %d 个：%s" % (len(will_off), ", ".join(will_off)))
    print("将写入栏目分类 %d 条，覆盖 %d 个 scope" % (cat_rows, len(CATS)))
    if not apply:
        print("\n（演练，未写库；加 --apply 执行）")
        return

    up_lines, down_lines = [], []
    for kind in will_off + will_add:
        up_lines.append("-- 处理 %s" % kind)
    for d in defs:
        up_lines.append(
            "DELETE FROM content_types WHERE kind='%s';" % d["kind"])
        up_lines.append(
            "INSERT INTO content_types (kind,tenant_id,label,tab_label,hint,icon,id_prefix,"
            "field_schema,list_columns,home_slots,sort_default,sort_order,is_default,enabled,"
            "created_at,updated_at) VALUES ('%s','%s','%s','%s','%s','%s','%s',"
            "'%s','%s','%s',0,%d,%d,1,'%s','%s');" % (
                d["kind"], TENANT, d["label"], d["tabLabel"], d["hint"], d["icon"], d["idPrefix"],
                d["fieldSchema"].replace("'", "''"), d["listColumns"].replace("'", "''"),
                d["homeSlots"].replace("'", "''"), d["sortOrder"], d["isDefault"], NOW, NOW))
        c.execute(
            "INSERT OR REPLACE INTO content_types (kind,tenant_id,label,tab_label,hint,icon,id_prefix,"
            "field_schema,list_columns,home_slots,sort_default,sort_order,is_default,enabled,"
            "created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,0,?,?,1,?,?)",
            (d["kind"], TENANT, d["label"], d["tabLabel"], d["hint"], d["icon"], d["idPrefix"],
             d["fieldSchema"], d["listColumns"], d["homeSlots"], d["sortOrder"], d["isDefault"], NOW, NOW))

    for k in will_off:
        c.execute("UPDATE content_types SET enabled=0, updated_at=? WHERE kind=?", (NOW, k))
        down_lines.append("UPDATE content_types SET enabled=1 WHERE kind='%s';" % k)

    for scope, rows in CATS.items():
        for code, name, parent in rows:
            cid = "%s_%s" % (scope, code)
            c.execute(
                "INSERT OR REPLACE INTO category (id,tenant_id,scope,code,name,parent_id,icon,cover,"
                "sort_order,enabled,legacy_catalog,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,1,?,?,?)",
                (cid, TENANT, scope, code, name, parent, "", "", int(code), scope, NOW, NOW))
            down_lines.append("DELETE FROM category WHERE id='%s';" % cid)

    c.commit()

    # 回滚脚本：删除新栏目、恢复旧栏目、清理新分类
    down = ["-- 回滚：南岭禅寺栏目建设（%s）" % NOW, "BEGIN;"]
    down += down_lines
    for d in defs:
        down.append("DELETE FROM content_types WHERE kind='%s';" % d["kind"])
    down.append("COMMIT;")
    open(DOWN, "w", encoding="utf-8").write("\n".join(down))

    # 复核
    rows = c.execute("select kind,label,tab_label,sort_order,enabled from content_types order by enabled desc, sort_order").fetchall()
    print("\n=== 生效栏目（%d）===" % len([r for r in rows if r[4]]))
    for k, label, tab, so, en in rows:
        print("  %-12s %-10s %-6s sort=%s %s" % (k, label, tab, so, "启用" if en else "停用"))
    print("\n分类条数:", c.execute("select count(*) from category where scope like 'nl_%'").fetchone()[0])
    print("回滚脚本:", DOWN)
    c.close()


if __name__ == "__main__":
    main()
