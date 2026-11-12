"""生成「小程序逐页对照表」：把每页应该显示的内容按真实数据列出来。

用途：模拟器里逐页比对时不用猜「这里该有东西吗」。发现某页不对，
直接报页码（如 P3），按表里的「数据来源」定位是接口问题还是模板问题。

用法：python scripts/mini_page_manifest.py  → 生成 MINI_PAGE_MANIFEST.md
"""
import json
import os
import urllib.parse
import urllib.request

B = "http://127.0.0.1:8099/zb/api/v2"
SITE = "http://127.0.0.1:8099/"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
IMG = os.path.join(ROOT, "rust", "server", "zbfiles")


def get(path, **kw):
    q = urllib.parse.urlencode({k: v for k, v in kw.items() if v not in (None, "")})
    url = B + path + ("?" + q if q else "")
    with urllib.request.urlopen(url, timeout=10) as r:
        return json.loads(r.read().decode())["data"]


def img_ok(rel):
    if not rel:
        return None
    rel = rel.lstrip("/")
    p = os.path.join(IMG, rel) if rel.startswith("Upload/") else os.path.join(IMG, "Upload", "Picture", rel)
    return os.path.exists(p) and os.path.getsize(p) > 2048


def mark(rel):
    ok = img_ok(rel)
    return "✓图" if ok else ("✗图" if ok is False else "无图")


def titles(rows, n=3, key="title"):
    out = [str(r.get(key) or "(无标题)")[:26] for r in rows[:n]]
    more = f" 等 {len(rows)} 条" if len(rows) > n else ""
    return "、".join(out) + more


L = []
A = L.append

A("# 小程序逐页对照表（按真实数据生成）")
A("")
A("> 生成时间：自动。数据来自本地 `8099` 的 v2 接口；图片列看的是 `rust/server/zbfiles/` 里有没有真文件。")
A("> 用法：在模拟器里逐页比对，发现不对直接报页码（P1…P22）。")
A("")

# ── P1 首页 ──
slots = get("/home_slot", limit=100)
# 展示位码表从字典 sytpsplx 动态取，与小程序首页同源，别再写死 01~11
slot_types = get("/dict/sytpsplx")
groups = {}
for s in slots:
    groups.setdefault(str(s.get("slotType")), []).append(s)
hot = get("/course", featured=1, limit=200)
ev = get("/event", limit=5)
A("## P1 `pages/index/index` 首页")
A("")
A("- 接口：`home_slot?limit=100` + `dict/sytpsplx` + `course?featured=1` + `event?limit=5`")
A("- 展示位码表（`dict/sytpsplx`，%d 类）：%s" % (
    len(slot_types), "、".join(f"{t.get('code')} {t.get('name','')}" for t in slot_types) or "空"))
for t in slot_types:
    code = str(t.get("code"))
    rows = groups.get(code, [])
    detail = ""
    if code == "01":  # 轮播：逐张列标题与图标记
        detail = " —— " + ("、".join(f"{s.get('title')}[{mark(s.get('cover'))}]" for s in rows) or "空")
    elif code == "02":  # 功能菜单：逐项列标题
        detail = " —— " + ("、".join(s.get("title", "") for s in rows) or "空")
    A("  - %s %s：%d 条%s" % (code, t.get("name", ""), len(rows), detail))
cats = {}
for c in hot:
    cats.setdefault(c.get("categoryName") or c.get("category"), []).append(c)
A("- 热销课程 tab：%d 个（%s），每组最多 5 条" % (
    len(cats), "、".join(f"{k}×{min(len(v),5)}" for k, v in cats.items())))
A("- 赛事活动：%d 条 —— %s" % (len(ev), "、".join(e.get("title", "") for e in ev)))
A("")

# ── P2 我的 ──
A("## P2 `pages/my/my` 我的")
A("")
A("- 未登录：昵称位显示「点击登录」，副标题「登录后可使用预约服务」")
A("- 已登录：显示微信昵称（当前服务端未配 `WX_APPID/WX_SECRET`，点登录会提示「微信登录未配置」）")
A("- 我的预约：空态「还没有预约记录」（还没有订单表，属预期）")
A("- 入口：课程预约 / 场地预约 / 找搭子 / 赛事活动 / 关于我们 / 预约咨询（号码来自展示位 slotType=10）")
A("")

# ── P3-P4 课程 ──
course = get("/course", limit=100)
A("## P3 `pages/course/index` 课程列表")
A("")
A("- 一级 tab（运动类型）：3 个 —— 网球课 / 匹克球 / 体能训练")
A("- 二级 tab（课程类别）：2 个 —— 私教课 / 团课")
A("- 列表：%d 条 —— %s" % (len(course), titles(course)))
for c in course:
    A("  - %s ｜ %s ｜ ¥%s ｜ %s ｜ %s" % (
        c.get("title"), c.get("classTypeName") or "-", c.get("price"), c.get("categoryName"), mark(c.get("cover"))))
A("- 搜「网球」应命中 0 条（两条课程标题分别是「课程名称11」「1」）")
A("")
if course:
    c0 = course[0]
    d = get(f"/course/{c0.get('legacyId')}")
    rel = d.get("relations") or {}
    specs = rel.get("specs") or []
    ven = rel.get("venues") or []
    A("## P4 `pages/course/detail` 课程详情（点第一条）")
    A("")
    A("- 标题：%s ｜ 标签：%s" % (d.get("title"), d.get("classTypeName") or "-"))
    A("- 适合年龄：%s ｜ 时间安排：%s" % (d.get("ageRange") or "空", d.get("schedule") or "空"))
    A("- 规格：%d 个 —— %s" % (len(specs), "、".join(f"{s.get('name')}({s.get('priceText')})" for s in specs)))
    A("- 轮播：附件 %d 个（图 %d / 视频 %d）" % (
        len(get(f"/attachments/{d.get('_articleId')}")),
        sum(1 for a in get(f"/attachments/{d.get('_articleId')}") if a["kind"] != "video"),
        sum(1 for a in get(f"/attachments/{d.get('_articleId')}") if a["kind"] == "video")))
    A("- tab「上课地点」：%d 个场地 —— %s" % (len(ven), "、".join(v.get("title", "") for v in ven)))
    A("- tab「课程介绍」「注意事项」应有富文本（不要出现 `<p style=` 这种源码）")
    A("")

# ── P5-P8 场地 ──
tabs = get("/categories/xcx_cdyylx")
A("## P5 `pages/site/list` 场地列表（tabBar 第 2 个）")
A("")
A("- tab：%s" % "、".join(f"{t['code']} {t['name']}" for t in tabs))
for t in tabs:
    code = t["code"]
    if code == "04":
        rows = get("/teambuilding", limit=100)
    elif code == "05":
        rows = get("/study", limit=100)
    else:
        rows = get("/venue", category=code, limit=100)
    A("  - tab %s：%d 条 %s" % (code, len(rows), titles(rows, 2) if rows else "（无数据，属数据问题不是代码问题）"))
union = get("/venue", kinds="venue,teambuilding,study", limit=100)
A("- 搜索（tab00 全部）：%d 条" % len(union))
A("")
ven = get("/venue", limit=100)
A("## P6 `pages/site/index` 场地纯列表")
A("")
A("- 条数：%d —— %s" % (len(ven), titles(ven)))
A("")
if ven:
    v = get(f"/venue/{ven[0].get('legacyId')}")
    A("## P7 `pages/site/detail` 场地详情")
    A("")
    A("- 标题：%s ｜ 类型：%s ｜ 地址：%s" % (v.get("title"), v.get("categoryName") or "-", v.get("address") or "空"))
    A("- 开放时段：%s" % (v.get("openTime") or "空"))
    A("- tab：场地介绍 / 收费标准 / 注意事项（三段富文本，后台数据里分别是 intro / charges / notice）")
    A("- 导航按钮：坐标 %s,%s validCoord=%s" % (v.get("lat"), v.get("lng"), v.get("validCoord")))
    A("- 电话按钮：%s" % ("有号码" if v.get("contact") else "无号码（点击会提示「暂无联系电话」）"))
    A("")
cons = get("/construction", all=1, limit=5)
if cons:
    k = get(f"/construction/{cons[0].get('legacyId')}")
    A("## P8 `pages/site/info` 场地建设")
    A("")
    A("- 标题：%s ｜ 地址：%s" % (k.get("title"), k.get("address") or "空"))
    A("- tab：球场建设 / 工程展示")
    A("")

# ── P9-P10 研学 ──
st = get("/study", limit=100)
A("## P9 `pages/study/index` 农场研学列表")
A("")
A("- 条数：%d —— %s" % (len(st), titles(st)))
if st:
    s = get(f"/study/{st[0].get('legacyId')}")
    A("")
    A("## P10 `pages/study/detail` 研学详情")
    A("")
    A("- 标题：%s ｜ 适合人群：%s ｜ 价格：%s" % (s.get("title"), s.get("audience") or "空", s.get("price")))
    A("- tab：行程安排 / 亮点介绍 / 安全保障")
    A("")

# ── P11-P12 团建 ──
tb = get("/teambuilding", all=1, limit=100)
A("## P11 `pages/train/index` 团建列表")
A("")
A("- 条数：%d（其中 2 条是草稿，前台只显示已发布）—— %s" % (
    len(tb), titles([x for x in tb if x.get("status") == "published"])))
if tb:
    t0 = [x for x in tb if x.get("status") == "published"] or tb
    t = get(f"/teambuilding/{t0[0].get('legacyId')}")
    A("")
    A("## P12 `pages/train/detail` 团建详情")
    A("")
    A("- 标题：%s ｜ 适合人数：%s ｜ 时长：%s ｜ 价格：%s" % (
        t.get("title"), t.get("headcount") or "空", t.get("duration") or "空", t.get("price")))
    A("- tab：流程安排 / 服务说明 / 注意事项")
    A("")

# ── P13-P14 找搭子 ──
bd = get("/buddy", limit=100)
A("## P13 `pages/partner/index` 找搭子")
A("")
A("- 条数：%d —— %s" % (len(bd), titles(bd)))
A("- 运动类型 tab：网球 / 匹克球 / 体能训练 / 其他（数据里 15 条都挂在「匹克球」）")
if bd:
    b = get(f"/buddy/{bd[0].get('legacyId')}")
    A("")
    A("## P14 `pages/partner/detail` 找搭子详情")
    A("")
    A("- 标题：%s ｜ 类型：%s ｜ 人数：%s" % (b.get("title"), b.get("sportTypeName") or "-", b.get("capacity") or "空"))
    A("- 地址/坐标：%s ｜ validCoord=%s（数据缺失，导航会提示「暂无有效坐标」）" % (
        b.get("address") or "空", b.get("validCoord")))
    A("")

# ── P15-P16 赛事 ──
A("## P15 `pages/event/index` 赛事列表")
A("")
A("- 条数：%d —— %s" % (len(ev), titles(ev)))
evd = get(f"/event/{ev[0].get('legacyId')}") if ev else None
if evd:
    A("")
    A("## P16 `pages/event/detail` 赛事详情")
    A("")
    A("- 标题：%s ｜ 日期：%s ~ %s" % (evd.get("title"), evd.get("startAt"), evd.get("endAt")))
    A("- 状态：已结束（今天是 2026-11-10，活动 2026-06-19 ~ 07-27）")
    A("- tab：详情介绍 / 成绩查询 / 往期精彩（三个内容必须各不相同）")
    A("")

# ── P17 用品 ──
gear = get("/gear", all=1, limit=5)
if gear:
    g0 = get(f"/gear/{gear[0].get('legacyId')}")
    A("## P17 `pages/goods/detail` 体育用品详情")
    A("")
    A("- 标题：%s ｜ 联系方式：%s" % (g0.get("title"), g0.get("contact") or "空"))
    A("- 购买链接：%s（点按钮复制到剪贴板）" % ("有" if g0.get("buyUrl") else "无"))
    A("")

# ── P18 企业 ──
co = get("/company", limit=5)
if co:
    c = get(f"/company/{co[0].get('legacyId')}")
    A("## P18 `pages/company/detail` 企业简介")
    A("")
    A("- 标题：%s ｜ 地址：%s" % (c.get("title"), c.get("address") or "空"))
    A("- tab：企业介绍 / 师资力量 / 荣誉资质")
    A("- ⚠ 「荣誉资质」原文是淘宝店铺配置教程（源数据污染），会显示无关内容")
    A("")

# ── P19-P20 视频号 ──
tut = get("/tutorial", all=1, limit=10)
A("## P19 `pages/channels/index` 视频号教学")
A("")
A("- 已发布条数：%d" % len(get("/tutorial", limit=10)))
A("- **页面会显示「暂无相关数据」**：唯一一条 `tutorial_3` 状态是 `draft`（源表 `zzak08` 为 NULL）")
A("- 教学类型 tab：网球课 / 匹克球 / 体能训练")
A("")
if tut:
    t = tut[0]
    A("## P20 `pages/channels/detail` 视频号详情")
    A("")
    A("- 标题：%s ｜ 教学类型：%s" % (t.get("title"), t.get("categoryName") or "-"))
    A("- feed-token：%s（详情页顶部有内嵌视频组件）" % ("有" if t.get("feedToken") else "无"))
    A("")

# ── P21 停车券 ──
slot9 = [s for s in slots if s.get("slotType") == "09"]
A("## P21 `pages/card/index` 停车券")
A("")
if slot9:
    A("- 图片：%s ｜ 跳转链接：%s" % (mark(slot9[0].get("cover")), slot9[0].get("link") or "未配置"))
else:
    A("- 无 slotType=09 数据")
A("")

A("## 已知会「看起来不对」的地方（都不是代码问题）")
A("")
A("| 位置 | 现象 | 原因 |")
A("|---|---|---|")
A("| P1 首页轮播第 1 张 | 占位图 | `Upload/Picture/zzaa/b1d90fb0-...jpg` 线上源文件 0 字节 |")
A("| P19 视频号 | 空列表 | 唯一一条是草稿（源表状态列为 NULL） |")
A("| P13 找搭子 | 15 条标题都叫「1」「2」 | 源数据就是重复测试数据 |")
A("| P14 搭子详情 | 导航按钮提示无坐标 | 源表没有经纬度 |")
A("| P5 tab02 匹克球场 | 0 条 | 该分类下没有场地 |")
A("| P18 荣誉资质 | 显示淘宝教程全文 | 源数据跨域污染 |")

out = os.path.join(ROOT, "MINI_PAGE_MANIFEST.md")
with open(out, "w", encoding="utf-8") as f:
    f.write("\n".join(L) + "\n")
print("已生成", out)
print("共", len(L), "行")
