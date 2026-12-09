# -*- coding: utf-8 -*-
"""字典重构的收尾：
1) 被绑定字段的 field.options 内联候选，改成与字典一致的 (code,name) —— 字典请求失败时的兜底不再报错值；
2) 内容里历史口径 '台净' 迁到新 code 'taijing'。
"""
import json, sqlite3, sys

DB = r"F:/project/nl/rust/server/cms.db"
c = sqlite3.connect(DB)

# 1) 内联候选归一
binds = c.execute(
    "select kind, field_key, options_ref from field_def where options_ref like 'dict:%'"
).fetchall()
print("绑定字段", len(binds))
fixed_options = 0
for kind, fk, ref in binds:
    code = ref.split(":", 1)[1]
    items = c.execute(
        "select code, name from dictionary where catalog_code=? order by cast(coalesce(nullif(hold2,''),'9999') as integer), code",
        (code,),
    ).fetchall()
    if not items:
        print("  跳过（无条目）", code)
        continue
    opts = json.dumps([{"label": n, "value": v} for v, n in items], ensure_ascii=False)
    c.execute("update field_def set options=? where kind=? and field_key=?", (opts, kind, fk))
    fixed_options += 1
print("内联候选已归一", fixed_options)

# 2) '台净' → 'taijing'
n = 0
for (aid, ext) in c.execute("select id, ext_json from articles where ext_json like '%台净%'").fetchall():
    try:
        d = json.loads(ext)
    except Exception:
        continue
    if d.get("tradition") == "台净":
        d["tradition"] = "taijing"
        c.execute("update articles set ext_json=? where id=?", (json.dumps(d, ensure_ascii=False), aid))
        n += 1
print("tradition 迁移", n, "条")

c.commit()

# 3) 复验
print("tradition 值:", c.execute(
    "select json_extract(ext_json,'$.tradition'), count(*) from articles where json_extract(ext_json,'$.tradition') is not null group by 1"
).fetchall())
