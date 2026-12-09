# -*- coding: utf-8 -*-
"""把 nanling.types.json 里每个栏目的专属字段播入 field_def。
通用字段（kind='*'）已存在，不重复插入。
用法: python seed_fields.py [--apply]
"""
import json, sqlite3, sys, datetime

DB = r"F:/project/nl/rust/server/cms.db"
TYPES = r"F:/project/nl/rust/server/data/nanling.types.json"
TENANT = "t_demo"
NOW = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S")

# 可落到 articles 真实列的字段：key -> (column, value_type)
COLUMN_MAP = {
    "address": ("address", "string"),
    "lat": ("lat", "float"),
    "lng": ("lng", "float"),
    "contact": ("contact", "string"),
    "startAt": ("start_at", "datetime"),
    "endAt": ("end_at", "datetime"),
    "gallery": ("gallery", "json"),
    "price": ("price", "int"),
}

WIDGET_TYPE = {
    "text": "string", "textarea": "string", "richtext": "richtext",
    "number": "int", "select": "string", "image": "image", "images": "json",
    "audio": "string", "coords": "coords", "homeSlot": "string",
}


def main():
    apply = "--apply" in sys.argv
    raw = json.load(open(TYPES, encoding="utf-8"))
    c = sqlite3.connect(DB)
    have = {(r[0], r[1]) for r in c.execute("select kind, field_key from field_def")}

    rows = []
    for t in raw["types"]:
        kind = t["kind"]
        for i, f in enumerate(t.get("fields", [])):
            key = f.get("key")
            if not key:
                continue
            widget = f.get("widget", "text")
            column, vtype = COLUMN_MAP.get(key, (None, WIDGET_TYPE.get(widget, "string")))
            store = "column" if column else "ext"
            options = json.dumps(f.get("options", []), ensure_ascii=False) if f.get("options") else ""
            default = f.get("defaultValue", "")
            rows.append((
                f"{kind}:{key}", TENANT, kind, key, f.get("label", key), f.get("hint", ""),
                store, column or "", vtype, widget, f.get("group", "main"),
                1 if f.get("required") else 0, str(default), f.get("placeholder", ""),
                options, f.get("optionsRef", "") or "", f.get("validate", "") or "",
                "", (i + 1) * 10, 1, NOW, NOW,
            ))

    new = [r for r in rows if (r[2], r[3]) not in have]
    print("专属字段 %d 条，其中新增 %d 条；已存在跳过 %d 条" % (len(rows), len(new), len(rows) - len(new)))
    by_kind = {}
    for r in new:
        by_kind[r[2]] = by_kind.get(r[2], 0) + 1
    for k, n in sorted(by_kind.items()):
        print("  %-14s +%d" % (k, n))
    if not apply:
        print("\n（演练，未写库；加 --apply 执行）")
        return

    c.executemany(
        "INSERT OR REPLACE INTO field_def (id,tenant_id,kind,field_key,label,descr,store,column_name,"
        "value_type,widget,field_group,required,default_value,placeholder,options,options_ref,"
        "validate,legacy_column,sort_order,enabled,created_at,updated_at) "
        "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", new)
    c.commit()
    print("\n=== 复核 ===")
    for k, n in c.execute("select kind, count(*) from field_def group by kind order by kind"):
        print("  %-14s %d" % (k, n))
    print("合计", c.execute("select count(*) from field_def").fetchone()[0])
    c.close()


if __name__ == "__main__":
    main()
