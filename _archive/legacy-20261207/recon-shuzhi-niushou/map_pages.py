"""P1-3: 生成页面—接口映射表 page_api_map.csv。
以 routes.csv 为主键，按分组语义 + 接口关键词关联，标注置信度。
静态推断，confidence=high 表示分组语义明确，medium 表示页面名关键词可推断，low 表示仅分组兜底。
"""
import csv, json, re, os

BASE = r"F:/project/nl/_recon"
routes = list(csv.DictReader(open(BASE + "/routes.csv", encoding="utf-8-sig")))
apis = json.load(open(BASE + "/_apis.json", encoding="utf-8"))
modules = list(csv.DictReader(open(BASE + "/modules.csv", encoding="utf-8-sig")))
mod_names = set(m["module"] for m in modules)

# 分组 -> (默认接口集, 阶段)
GROUP_API = {
    "pages/first": (["/account/loginByCode", "/applets/sights/getListSights"], "游前"),
    "pages/humanity": (["/appletsApp/humanities/getInfo/", "/appletsApp/humanities/yunyou/punch/card"], "游中"),
    "pages/travelGuide": (["/applets/sights/list", "/applets/sights/getOne", "/applets/sights/get/ticket"], "游中"),
    "pages/artToy": (["/kite/enableData"], "游后"),
    "pages/my": (["/account/userinfo", "/account/share/integral"], "游后"),
    "pagesA": (["/applets/sights/getOne", "/applets/sights/getOneCollect"], "游中"),
    "pagesTravel": (["/applets/sights/getListSights", "/applets/sights/list", "/applets/sights/getOne"], "游前"),
    "pagesMy": (["/account/userinfo", "/account/personalCollection", "/account/personalLike", "/account/share/integral", "/account/points/ranking/list", "/account/points/rules", "/account/sign/in"], "游后"),
    "meta": (["/meta/index/index", "/applets/movie/digital/collection"], "游后"),
    "pagesB": (["/account/loginByCode", "/account/getUserCode", "/account/verify/token"], "游前"),
    "pagesHumanity": (["/appletsApp/humanities/getInfo/", "/appletsApp/humanities/styleOneStatistics/styleOneId", "/appletsApp/humanities/yunyou/punch/card"], "游中"),
    "pagesGraph": (["/show/graph/searchVid", "/show/graph/searchDetail/", "/show/graph/searchHighlight"], "游中"),
    "pagesMall": (["/kite/enableData", "/kite/createOrder", "/kite/record/fly"], "游后"),
    "pagesSummer": (["/script/award/config", "/account/share/integral"], "游后"),
    "pagesAutumn": (["/script/award/config"], "游后"),
    "pagesAR": (["/applets/sights/getOne", "/account/upload"], "游中"),
    "pagesScriptV2": (["/script/v2/chapters", "/script/v2/create/prepay/order", "/script/v2/check/payment"], "游后"),
    "businessPage": (["/businessPage/knowledgeGraph/animals/index", "/businessPage/films/index", "/businessPage/nxchelper/index", "/businessPage/share/index"], "游中"),
    "pagesIllustrated": (["/kite/enableData", "/account/share/integral"], "游后"),
}

# 页面名关键词 -> 接口（更精确，覆盖分组默认）
KW_API = {
    "login": ["/account/loginByCode", "/account/getUserCode"],
    "integral": ["/account/share/integral", "/account/points/rules", "/account/points/ranking/personal"],
    "points": ["/account/share/integral", "/account/points/ranking/list"],
    "collection": ["/account/personalCollection"],
    "praise": ["/account/personalLike"],
    "sign": ["/account/sign/in", "/account/sign/list"],
    "message": ["/account/user/message"],
    "info": ["/account/userinfo"],
    "search": ["/applets/sights/hot/words", "/applets/sights/smart/completion"],
    "ticket": ["/applets/sights/get/ticket"],
    "detail": ["/applets/sights/getOne", "/appletsApp/humanities/getInfo/"],
    "list": ["/applets/sights/list", "/applets/sights/getListSights"],
    "route": ["/applets/sights/getListSights"],
    "graph": ["/show/graph/searchVid", "/show/graph/searchDetail/"],
    "relation": ["/show/graph/searchHighlight"],
    "theme": ["/show/graph/searchDetail/"],
    "film": ["/businessPage/films/index", "/applets/movie/listMovie"],
    "knowledge": ["/businessPage/knowledgeGraph/animals/index"],
    "helper": ["/businessPage/nxchelper/index"],
    "share": ["/account/share/integral", "/businessPage/share/index"],
    "order": ["/script/v2/payment/order", "/kite/createOrder"],
    "goods": ["/kite/enableData", "/kite/createOrder"],
    "lucky": ["/kite/record/random/fix/surpisebox"],
    "kite": ["/kite/fly", "/kite/record/fly"],
    "dia": ["/script/common/scene/dialogueList"],
    "chapter": ["/script/v2/chapters", "/script/v2/chapter/items"],
    "ar": ["/applets/sights/getOne"],
    "scan": ["/applets/sights/getOne"],
    "punch": ["/appletsApp/humanities/yunyou/punch/card"],
    "tower": ["/appletsApp/humanities/getInfo/"],
    "zen": ["/appletsApp/humanities/getInfo/"],
    "palace": ["/appletsApp/humanities/getInfo/"],
    "digital": ["/applets/movie/digital/collection"],
}

def title_from_route(route):
    leaf = route.rstrip("/").split("/")[-1]
    if leaf == "index":
        parts = route.split("/")
        leaf = parts[-2] if len(parts) > 1 else parts[-1]
    name = re.sub(r"([a-z])([A-Z])", r"\1 \2", leaf)
    return name.replace("-", " ")

rows = []
for r in routes:
    route, group = r["route"], r["group"]
    def_apis, stage = GROUP_API.get(group, ([], "未分类"))
    chosen = list(def_apis)
    conf = "high" if group in GROUP_API else "low"
    low = route.lower()
    hit = False
    for kw, api_list in KW_API.items():
        if kw in low:
            for a in api_list:
                if a not in chosen:
                    chosen.append(a)
            hit = True
    if hit and conf == "high":
        conf = "high"
    elif hit:
        conf = "medium"
    mod_js = route + ".js"
    matched_mod = "yes" if mod_js in mod_names else "no"
    rows.append([
        route, group, stage, title_from_route(route),
        matched_mod, "; ".join(chosen) if chosen else "待运行验证", conf,
    ])

out = BASE + "/page_api_map.csv"
with open(out, "w", newline="", encoding="utf-8-sig") as fp:
    w = csv.writer(fp)
    w.writerow(["route", "group", "stage", "title", "has_define_module", "api_calls", "confidence"])
    w.writerows(rows)
print("page_api_map rows", len(rows))
from collections import Counter
print("confidence", Counter(x[6] for x in rows))
print("stages", Counter(x[2] for x in rows))
print("api coverage", sum(1 for x in rows if x[5] != "待运行验证"))
