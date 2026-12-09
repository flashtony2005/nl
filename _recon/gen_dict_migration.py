# -*- coding: utf-8 -*-
"""生成 0037 迁移：把字典从「旧场馆码表」重构成「本寺枚举码表」。

产出两段：
1) db.rs 里 MIGRATIONS 末尾追加的 Rust 片段（dict_catalog 表 + 13 套码表 + 字段 options_ref 绑定）
2) 打印一份 SQL，供人工核对/直接执行
"""
import io, os

# ── 目录元数据：(code, name, grp, descr) ─────────────────────────────
CATALOGS = [
    ("nl_tradition", "宗风定位", "法义", "本寺整体宗风口径，用于寺院概况与法脉页"),
    ("nl_lineage", "法脉归属", "法义", "祖师与传承的法脉归属，可跨宗"),
    ("nl_school", "教观所属", "法义", "经论内容所属教观体系"),
    ("nl_teaching_topic", "教观分类", "法义", "教观栏目的内容分类：教/观/理/基础"),
    ("nl_method", "行门方式", "法义", "行门（修持）内容的主要用功方式"),
    ("nl_difficulty", "行持强度", "法义", "朝山路线等体力强度分级"),
    ("nl_level", "教观深浅", "法义", "教观内容的深浅程度，供初学筛选"),
    ("nl_evidence", "证据等级", "内容", "史料与表述的可信度分级，详情页展示"),
    ("nl_event_type", "法会类型", "法会福田", "法讯与法会回顾的分类"),
    ("nl_merit", "福田类型", "法会福田", "供灯、供香等福田项目类别（仅作说明，不经手线上款项）"),
    ("nl_faq_group", "问答分组", "内容", "常见问题的归属分组"),
    ("nl_vow_type", "心愿类别", "互动", "祈福登记的心愿类别（仅后台可见）"),
    ("nl_vow_status", "登记状态", "互动", "祈福登记的处理状态"),
]

# ── 条目：(code, name, 说明) ────────────────────────────────────────
ITEMS = {
    "nl_tradition": [
        ("taijing", "教宗天台 · 行归净土", "本寺现行宗风口径"),
        ("tiantai", "天台宗", "单归天台"),
        ("jingtu", "净土宗", "单归净土"),
        ("chan", "禅宗", "禅宗一路"),
    ],
    "nl_lineage": [
        ("tiantai", "天台宗", ""),
        ("jingtu", "净土宗", ""),
        ("both", "台净兼修", "既承天台亦归净土"),
        ("local", "本寺与地方", "地方性传承，无明确宗派"),
    ],
    "nl_school": [
        ("tiantai", "天台", ""),
        ("jingtu", "净土", ""),
        ("common", "共通", "二宗共通的经论"),
    ],
    "nl_teaching_topic": [
        ("jiao", "教", "判教与教理"),
        ("guan", "观", "止观修法"),
        ("li", "理", "义理阐释"),
        ("base", "基础", "入门常识"),
    ],
    "nl_method": [
        ("nianfo", "持名念佛", ""),
        ("zhiguan", "止观", ""),
        ("guanxiang", "观想", ""),
        ("libai", "礼拜", ""),
        ("songjing", "诵经", ""),
        ("huixiang", "回向", ""),
    ],
    "nl_difficulty": [
        ("1", "轻松", "平缓路段，老少皆宜"),
        ("2", "适中", "有起伏，需基本体力"),
        ("3", "费力", "长距离或陡坡，需较好体力"),
    ],
    "nl_level": [
        ("1", "浅近", "入门可读"),
        ("2", "中等", "需一定基础"),
        ("3", "深入", "义理较深"),
    ],
    "nl_evidence": [
        ("A", "寺方直述 / 教内公认", "寺方或教内一致认定"),
        ("B", "权威史料 / 媒体", "志书、地方志、正规媒体报道"),
        ("C", "转述", "二手转述，未核实一手来源"),
        ("D", "传说（据传）", "民间传说，正文标注据传"),
    ],
    "nl_event_type": [
        ("fosi", "佛事", ""),
        ("yufo", "浴佛", ""),
        ("guanyin", "观音法会", ""),
        ("yulan", "盂兰盆", ""),
        ("qifu", "祈福", ""),
        ("other", "其他", ""),
    ],
    "nl_merit": [
        ("deng", "长年灯", ""),
        ("xiang", "供香", ""),
        ("paiwei", "牌位", ""),
        ("zhai", "供斋", ""),
        ("jiansi", "建寺修缮", ""),
    ],
    "nl_faq_group": [
        ("visit", "参访", ""),
        ("event", "法会", ""),
        ("practice", "修持", ""),
        ("merit", "福田", ""),
        ("volunteer", "义工", ""),
    ],
    "nl_vow_type": [
        ("qifu", "祈福", ""),
        ("chaodu", "超度", ""),
        ("xueye", "学业", ""),
        ("jiankang", "健康", ""),
    ],
    "nl_vow_status": [
        ("pending", "待处理", ""),
        ("done", "已处理", ""),
    ],
}

# ── 字段绑定：(kind, field_key, catalog) ──────────────────────────
BINDS = [
    ("nl_temple", "tradition", "nl_tradition"),
    ("nl_temple", "evidenceLevel", "nl_evidence"),
    ("nl_hall", "evidenceLevel", "nl_evidence"),
    ("nl_patriarch", "evidenceLevel", "nl_evidence"),
    ("nl_patriarch", "lineage", "nl_lineage"),
    ("nl_rebuild", "evidenceLevel", "nl_evidence"),
    ("nl_event", "evidenceLevel", "nl_evidence"),
    ("nl_event", "eventType", "nl_event_type"),
    ("nl_canon", "school", "nl_school"),
    ("nl_teaching", "topicType", "nl_teaching_topic"),
    ("nl_teaching", "level", "nl_level"),
    ("nl_practice", "method", "nl_method"),
    ("nl_route", "difficulty", "nl_difficulty"),
    ("nl_merit", "meritType", "nl_merit"),
    ("nl_faq", "faqGroup", "nl_faq_group"),
    ("nl_vow", "vowType", "nl_vow_type"),
    ("nl_vow", "vowStatus", "nl_vow_status"),
]


def q(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def sql_statements():
    out = []
    out.append(
        """CREATE TABLE IF NOT EXISTS dict_catalog (
                catalog_code TEXT PRIMARY KEY,
                catalog_name TEXT NOT NULL DEFAULT '',
                grp          TEXT NOT NULL DEFAULT '',
                descr        TEXT NOT NULL DEFAULT '',
                sort_order   INTEGER NOT NULL DEFAULT 100,
                enabled      INTEGER NOT NULL DEFAULT 1,
                created_at   TEXT NOT NULL DEFAULT '',
                updated_at   TEXT NOT NULL DEFAULT ''
            )"""
    )
    rows = []
    for i, (code, name, grp, descr) in enumerate(CATALOGS):
        rows.append(
            "(%s,%s,%s,%s,%d,1,datetime('now'),datetime('now'))"
            % (q(code), q(name), q(grp), q(descr), (i + 1) * 10)
        )
    out.append(
        "INSERT INTO dict_catalog (catalog_code,catalog_name,grp,descr,sort_order,enabled,created_at,updated_at) VALUES "
        + ",".join(rows)
        + " ON CONFLICT(catalog_code) DO UPDATE SET catalog_name=excluded.catalog_name,"
        " grp=excluded.grp, descr=excluded.descr, sort_order=excluded.sort_order,"
        " enabled=excluded.enabled, updated_at=excluded.updated_at"
    )
    # 旧场馆码表（教学类型/球场类型/运动类型/套餐分类…）与本寺无关，整批清掉
    keep = ",".join(q(c[0]) for c in CATALOGS)
    out.append("DELETE FROM dictionary WHERE catalog_code NOT IN (%s)" % keep)

    for code, name, _grp, _descr in CATALOGS:
        items = ITEMS[code]
        vs = []
        for idx, (icode, iname, idesc) in enumerate(items):
            vs.append(
                "(%s,%s,%s,%s,1,%s,%s,'',datetime('now'),datetime('now'))"
                % (q(code), q(name), q(icode), q(iname), q(idesc), q(str((idx + 1) * 10)))
            )
        out.append(
            "INSERT INTO dictionary (catalog_code,catalog_name,code,name,state,hold1,hold2,hold3,created_at,updated_at) VALUES "
            + ",".join(vs)
            + " ON CONFLICT(catalog_code,code) DO UPDATE SET name=excluded.name, state=excluded.state,"
            " catalog_name=excluded.catalog_name, hold1=excluded.hold1, hold2=excluded.hold2,"
            " updated_at=excluded.updated_at"
        )

    for kind, fk, cat in BINDS:
        out.append(
            "UPDATE field_def SET options_ref='dict:%s' WHERE kind=%s AND field_key=%s"
            % (cat, q(kind), q(fk))
        )
    return out


def rust_literal(sql: str) -> str:
    # Rust 原始字符串 r#"..."# 最稳，注意 SQL 里不含 "# 序列
    assert '"#' not in sql
    return 'r#"' + sql + '"#'


def main():
    stmts = sql_statements()
    lines = []
    lines.append("    // ── 0037 字典重构：清掉旧场馆码表，改建本寺枚举码表 ────────────")
    lines.append("    // 背景：dictionary 里 20 套码表（教学类型/球场类型/运动类型/套餐分类…）")
    lines.append("    // 全部来自旧场馆业务，本寺栏目一个都不引用；而本寺真正在用的枚举")
    lines.append("    // （证据等级/福田类型/行门方式…）此前散落在各字段的 options 内联里，")
    lines.append("    // 同一套值在 6 个字段各抄一遍，改一处必漏。此迁移把它们收敛到字典，")
    lines.append("    // 字段用 options_ref='dict:xxx' 指向，字典自此是枚举的唯一真源。")
    lines.append("    Migration {")
    lines.append('        version: "0037_dict_temple_rebuild",')
    lines.append('        name: "字典重构：清旧场馆码表 + 本寺 13 套枚举码表 + 字段绑定",')
    lines.append("        lenient: false,")
    lines.append("        sqls: &[")
    for s in stmts:
        lines.append("            " + rust_literal(s) + ",")
    lines.append("        ],")
    lines.append("    },")
    snippet = "\n".join(lines)

    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    db_rs = os.path.join(base, "rust", "server", "src", "db.rs")
    src = io.open(db_rs, encoding="utf-8").read()
    if "0037_dict_temple_rebuild" in src:
        print("迁移已存在，跳过写入")
    else:
        # 末尾的 "];" 是 MIGRATIONS 的收尾（前面紧邻 0036 的 "},"）
        marker = "];\n\n/// 迁移执行器"
        assert marker in src, "找不到 MIGRATIONS 结尾"
        src = src.replace(marker, snippet + "\n" + marker, 1)
        io.open(db_rs, "w", encoding="utf-8").write(src)
        print("已写入 db.rs，语句数 =", len(stmts))

    # 落一份可执行 SQL，便于核对/手工重放
    out_sql = os.path.join(base, "_recon", "dict_rebuild.sql")
    io.open(out_sql, "w", encoding="utf-8").write(
        "\n".join(s.rstrip().rstrip(";") + ";" for s in stmts) + "\n"
    )
    print("SQL 已写出:", out_sql)


if __name__ == "__main__":
    main()
