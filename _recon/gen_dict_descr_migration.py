# -*- coding: utf-8 -*-
"""生成迁移 0038：给字典条目补「说明」（hold1）。

为什么单独一条迁移：0037 只播种了编码/名称（结构数据），说明是内容层面的
解释文字，后续还可能继续补；拆成独立迁移可以随时追加而不动 0037 的既有语义。
语句全部是 `UPDATE ... WHERE catalog_code=? AND code=?`，重放幂等。
"""
import io, os

DESC = {
    "nl_tradition": {
        "taijing": "本寺现行口径：以天台教观为宗、以净土念佛为行",
        "tiantai": "单以天台教观为宗",
        "jingtu": "单以净土念佛为行",
        "chan": "禅宗一路，本寺不作主弘",
    },
    "nl_lineage": {
        "tiantai": "法脉承天台一系",
        "jingtu": "法脉承净土一系",
        "both": "既承天台教观，亦归净土行门",
        "local": "地方性传承，无明确宗派归属",
    },
    "nl_school": {
        "tiantai": "天台宗教典",
        "jingtu": "净土宗经论",
        "common": "二宗共通，不作宗派区分",
    },
    "nl_teaching_topic": {
        "jiao": "判教与教理体系",
        "guan": "止观修法次第",
        "li": "义理阐释与辨析",
        "base": "入门常识与名词解释",
    },
    "nl_method": {
        "nianfo": "称念南无阿弥陀佛，本寺主行",
        "zhiguan": "天台止观：止息妄念、观照实相",
        "guanxiang": "依经观想依正二报",
        "libai": "拜佛、拜忏等礼拜行门",
        "songjing": "课诵与读诵经典",
        "huixiang": "以所修功德回向众生与净土",
    },
    "nl_difficulty": {
        "1": "平缓路段，老少皆宜",
        "2": "有起伏，需基本体力",
        "3": "长距离或陡坡，需较好体力",
    },
    "nl_level": {
        "1": "入门可读，不预设基础",
        "2": "需一定教理基础",
        "3": "义理较深，宜循序而入",
    },
    "nl_evidence": {
        "A": "寺方直述或教内一致认定",
        "B": "志书、地方志、正规媒体报道",
        "C": "二手转述，未核实一手来源",
        "D": "民间传说，正文须标注「据传」",
    },
    "nl_event_type": {
        "fosi": "日常佛事，非节庆法会",
        "yufo": "四月初八释迦牟尼诞辰",
        "guanyin": "二月十九、六月十九、九月十九观音圣诞",
        "yulan": "七月十五盂兰盆，荐亡超度",
        "qifu": "祈福类法会，非节庆固定日",
        "other": "未归入以上类别的活动",
    },
    "nl_merit": {
        "deng": "一年为期，客堂登记",
        "xiang": "日常供香，客堂登记",
        "paiwei": "延生／往生牌位，客堂登记",
        "zhai": "罗汉斋、如意斋等，客堂登记",
        "jiansi": "随喜建寺修缮，仅作说明，不经手线上款项",
    },
    "nl_faq_group": {
        "visit": "开放时间、交通停车、入寺礼仪",
        "event": "法会时间、报名与随喜方式",
        "practice": "日常功课、共修、念佛堂使用",
        "merit": "供灯、供斋、牌位等登记办法",
        "volunteer": "义工报名与分工",
    },
    "nl_vow_type": {
        "qifu": "延生祈福，祈求平安顺遂",
        "chaodu": "往生超度，荐亡亲眷属",
        "xueye": "考试、升学类祈愿",
        "jiankang": "祛病康健类祈愿",
    },
    "nl_vow_status": {
        "pending": "信众已提交，待知客处理",
        "done": "已由知客登记办理",
    },
}


def q(s):
    return "'" + s.replace("'", "''") + "'"


def main():
    stmts = []
    for cat, items in DESC.items():
        for code, text in items.items():
            stmts.append(
                "UPDATE dictionary SET hold1 = %s, updated_at = datetime('now') "
                "WHERE catalog_code = %s AND code = %s AND COALESCE(hold1, '') <> %s"
                % (q(text), q(cat), q(code), q(text))
            )

    lines = []
    lines.append("    // ── 0038 字典条目说明 ─────────────────────────────────────────")
    lines.append("    // 0037 只播了「编码 + 名称」，页面上说明列全是空的。这里按条补一句")
    lines.append("    // 人话解释（福田类统一写「客堂登记」，不出现任何线上收款表述）。")
    lines.append("    Migration {")
    lines.append('        version: "0038_dict_item_descr",')
    lines.append('        name: "字典条目补说明（hold1）",')
    lines.append("        lenient: false,")
    lines.append("        sqls: &[")
    for s in stmts:
        lines.append('            r#"' + s + '"#,')
    lines.append("        ],")
    lines.append("    },")
    snippet = "\n".join(lines)

    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    p = os.path.join(base, "rust", "server", "src", "db.rs")
    src = io.open(p, encoding="utf-8").read()
    if "0038_dict_item_descr" in src:
        print("已存在，跳过")
    else:
        marker = "];\n\n/// 迁移执行器"
        assert marker in src
        src = src.replace(marker, snippet + "\n" + marker, 1)
        io.open(p, "w", encoding="utf-8").write(src)
        print("已写入 0038，语句数 =", len(stmts))


if __name__ == "__main__":
    main()
