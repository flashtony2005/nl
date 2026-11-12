"""小程序 v2 接口连通性校验（只读，不改数据）。

把每个页面实际发出的请求重放一遍，并检查页面会读取的字段是否存在。
用途：在没有微信开发者工具的环境下，先确认「页面要的东西后端都有」。
"""
import json
import sys
import urllib.parse
import urllib.request

BASE = "http://127.0.0.1:8099/zb/api/v2"
SITE = "http://127.0.0.1:8099/"

# 图片前缀直接从 config/config.js 里读，避免「脚本和前端各写一份」然后悄悄漂移
import re
_cfg = open("zzty-mini/config/config.js", encoding="utf-8").read()
def _cfg_val(key):
    m = re.search(rf"{key}:\s*'([^']+)'", _cfg)
    return m.group(1) if m else ""
DOWNLOAD = SITE + _cfg_val("download")
THUMB = SITE + _cfg_val("thumb")
THUMB_LG = SITE + _cfg_val("thumb512")


def get(path, **params):
    q = {k: v for k, v in params.items() if v not in (None, "")}
    url = BASE + path + ("?" + urllib.parse.urlencode(q) if q else "")
    with urllib.request.urlopen(url, timeout=10) as r:
        body = json.loads(r.read().decode("utf-8"))
    if not body.get("ok"):
        raise RuntimeError(f"{url} -> {body.get('error')}")
    return body["data"]


fails = []
checks = 0


# 后端 `row_entity` 对空串不输出键（不是输出 null），所以「可能为空」的字段
# 只做软提示：页面统一用 `x.field || ''` / `wx:if="{{x.field}}"` 兜住。
OPTIONAL = {"contact", "address", "lat", "lng", "validCoord", "phone", "summary"}
soft = []


def need(label, obj, keys):
    """硬校验：页面无条件渲染的字段必须在。"""
    global checks
    checks += 1
    if obj is None:
        fails.append(f"{label}: 无数据")
        return
    missing = [k for k in keys if k not in obj and k not in OPTIONAL]
    if missing:
        fails.append(f"{label}: 缺字段 {missing}")
    absent = [k for k in keys if k not in obj and k in OPTIONAL]
    if absent:
        soft.append(f"{label}: 空值字段 {absent}")


# ── 首页 ────────────────────────────────────────────────────────────
slots = get("/home_slot", limit=100)
groups = {}
for s in slots:
    groups.setdefault(s.get("slotType"), []).append(s)
# 码表与小程序首页同源（dict/sytpsplx），别再写死 01~11（B2）。
# 字典不可用时回退到数据里实际出现的 slotType，避免校验脚本先崩掉。
try:
    slot_types = get("/dict/sytpsplx")
    codes = [str(x.get("code") or x.get("value") or "") for x in slot_types]
    codes = [c for c in codes if c]
except Exception as e:  # noqa: BLE001 - 校验脚本要继续跑完其它检查
    soft.append(f"dict/sytpsplx 不可用，展示位码表回退实际分组：{e}")
    codes = []
if not codes:
    codes = sorted({str(s.get("slotType")) for s in slots if s.get("slotType")})
for code in codes:
    rows = groups.get(code, [])
    print(f"  展示位 {code}: {len(rows)} 条")
for s in slots:
    need("home_slot", s, ["title", "slotType", "openMode", "cover", "link"])

hot = get("/course", featured=1, limit=200)
print(f"  热销课程: {len(hot)} 条")
for c in hot:
    need("course.hot", c, ["category", "categoryName", "title", "price", "cover", "legacyId"])

ev = get("/event", limit=5)
print(f"  首页赛事: {len(ev)} 条")
for e in ev:
    need("event.card", e, ["title", "startAt", "endAt", "cover", "legacyId"])

# ── 课程 ────────────────────────────────────────────────────────────
for scope in ["kcyylx", "kclb"]:
    cats = get(f"/categories/{scope}")
    print(f"  分类 {scope}: {len(cats)} 项")
    for c in cats:
        need(f"category.{scope}", c, ["code", "name"])

courses = get("/course", limit=100)
print(f"  课程列表: {len(courses)} 条")
for c in courses:
    need("course.list", c, ["title", "price", "cover", "legacyId", "_articleId", "classTypeName"])

if courses:
    d = get(f"/course/{courses[0]['legacyId']}")
    need("course.detail", d,
         ["title", "content", "ageRange", "schedule", "notice", "contact", "relations", "_articleId"])
    rel = d.get("relations") or {}
    if "specs" not in rel or "venues" not in rel:
        fails.append("course.detail: relations 缺 specs/venues")
    for sp in rel.get("specs") or []:
        need("course.spec", sp, ["name", "priceText"])
    att = get(f"/attachments/{d['_articleId']}")
    print(f"  课程附件: {len(att)} 个（image {sum(1 for a in att if a['kind']!='video')} / video {sum(1 for a in att if a['kind']=='video')}）")
    for a in att:
        need("course.attachment", a, ["kind", "url", "name"])

# ── 场地 ────────────────────────────────────────────────────────────
tabs = get("/categories/xcx_cdyylx")
print(f"  场地 tab: {len(tabs)} 项")
for t in tabs:
    code = t["code"]
    if code == "04":
        rows = get("/teambuilding", limit=100)
    elif code == "05":
        rows = get("/study", limit=100)
    else:
        rows = get("/venue", category=code, limit=100)
    print(f"    tab {code} {t['name']}: {len(rows)} 条")

union = get("/venue", kinds="venue,teambuilding,study", limit=100)
print(f"  场地全部(tab00): {len(union)} 条，kind 分布 "
      f"{ {k: sum(1 for r in union if r['kind']==k) for k in ('venue','teambuilding','study')} }")
for r in union:
    need("site.card", r, ["kind", "title", "address", "cover", "legacyId", "_articleId"])

venues = get("/venue", limit=100)
if venues:
    v = get(f"/venue/{venues[0]['legacyId']}")
    need("venue.detail", v,
         ["title", "address", "content", "openTime", "intro", "charges", "notice",
          "lat", "lng", "validCoord", "contact", "categoryName", "_articleId"])

cons = get("/construction", limit=10)
if cons:
    c = get(f"/construction/{cons[0]['legacyId']}")
    need("construction.detail", c,
         ["title", "address", "content", "showcase", "lat", "lng", "validCoord", "contact"])

# ── 研学 / 团建 ─────────────────────────────────────────────────────
for kind in ["study", "teambuilding"]:
    rows = get(f"/{kind}", limit=100)
    print(f"  {kind}: {len(rows)} 条")
    for r in rows:
        need(f"{kind}.card", r, ["title", "address", "cover", "price", "legacyId"])
    if rows:
        d = get(f"/{kind}/{rows[0]['legacyId']}")
        common = ["title", "address", "price", "contact", "lat", "lng", "validCoord", "_articleId"]
        extra = ["itinerary", "highlights", "safety", "audience"] if kind == "study" else \
                ["flow", "service", "notice", "headcount", "duration"]
        need(f"{kind}.detail", d, common + extra)

# ── 找搭子 ──────────────────────────────────────────────────────────
ydlx = get("/categories/ydlx")
print(f"  运动类型: {len(ydlx)} 项")
for t in ydlx:
    rows = get("/buddy", sportType=t["code"], limit=100)
    print(f"    {t['code']} {t['name']}: {len(rows)} 条")
buddies = get("/buddy", limit=100)
for b in buddies:
    need("buddy.card", b, ["title", "address", "cover", "sportTypeName", "legacyId"])
if buddies:
    b = get(f"/buddy/{buddies[0]['legacyId']}")
    need("buddy.detail", b,
         ["title", "content", "address", "startTime", "capacity", "level", "notice",
          "link", "contact", "lat", "lng", "validCoord", "sportTypeName"])

# ── 赛事 ────────────────────────────────────────────────────────────
if ev:
    e = get(f"/event/{ev[0]['legacyId']}")
    need("event.detail", e,
         ["title", "address", "content", "scoreQuery", "pastHighlights",
          "startAt", "endAt", "contact", "lat", "lng", "validCoord"])
    print(f"  赛事附件: {len(get('/attachments/' + e['_articleId']))} 个")

# ── 企业 / 用品 / 视频号 / 停车券 ──────────────────────────────────
for kind, keys in [
    ("company", ["title", "address", "slogan", "content", "faculty", "honors",
                 "contact", "lat", "lng", "validCoord"]),
    ("gear", ["title", "contact", "summary", "content", "buyUrl"]),
    ("tutorial", ["title", "summary", "content", "feedToken", "category", "categoryName"]),
]:
    rows = get(f"/{kind}", all=1, limit=10)
    print(f"  {kind}: {len(rows)} 条")
    if rows:
        d = get(f"/{kind}/{rows[0]['legacyId']}")
        need(f"{kind}.detail", d, keys)

# ── 字典 ────────────────────────────────────────────────────────────
for cat in ["jxlx", "ydlx", "kcyylx", "kclb", "xcx_cdyylx", "sytpsplx"]:
    items = get(f"/dict/{cat}")
    if not items:
        fails.append(f"dict.{cat}: 空")

# ── 图片：页面拼出来的地址必须真能取到 ──────────────────────────────
# 这一条曾经全线 404：小程序按 Java 时代的 `api/file/download/` 拼，
# 而服务端只提供 `file/api/download/`，结果所有列表都是空图。
# A4 补强：不再只取每个 kind 的首张 cover，而是遍历所有
# cover + gallery + attachments/{id} + 富文本内嵌图；32 个历史脏引用
# 用 KNOWN_MISSING 显式豁免并单独计数（不再算通过）。
import urllib.request as _u

# 11-10 审计 F21 的 32 个历史脏引用（本地 cms.db 只读枚举 + zbfiles 比对复现，
# 分布与 F21 精确吻合：zzac 9 / zzab 6 / zzai 4 / zzae 3 / zzaf 3 /
# zzad 2 / zzag 2 / zzah 2 / article 1）。源文件线上即 0 字节，属历史
# seed 假数据（见 Q13），无法补齐；显式豁免、单独计数，不再算通过。
KNOWN_MISSING = frozenset({
    "Upload/Picture/zzab/d7667b72-6f82-41aa-b4ed-684048c5dfbd.jpeg",
    "Upload/Picture/zzae/e72e1a1c-efe3-47da-8f83-0c24d0ae99ad.jpg",
    "article/1780965259456.jpeg",
    "zzab/1781752178919.jpg",
    "zzab/1781752221199.jpg",
    "zzab/1782355399346.jpg",
    "zzab/1782462437004.jpg",
    "zzab/1783671857588.jpg",
    "zzac/1780563455728.jpg",
    "zzac/1780648791146.jpg",
    "zzac/1780648796097.jpeg",
    "zzac/1781574200190.jpg",
    "zzac/1781580500872.jpg",
    "zzac/1781746179687.jpg",
    "zzac/1781746906633.jpg",
    "zzac/1781746906634.jpg",
    "zzac/1781746906637.jpeg",
    "zzad/1780649711981.jpg",
    "zzad/1780649716190.jpg",
    "zzae/1780970334668.jpg",
    "zzae/1785119428565.jpg",
    "zzaf/1781492769262.jpg",
    "zzaf/1781492776785.png",
    "zzaf/1781492780589.png",
    "zzag/1780976634038.jpg",
    "zzag/1780976638780.jpg",
    "zzah/1780977264403.jpg",
    "zzah/1780977272605.jpg",
    "zzai/1780977799151.jpg",
    "zzai/1780977803724.jpg",
    "zzai/1783476369104.jpg",
    "zzai/1783499540592.jpg",
})
# 另 2 个附件 legacy_table 前缀残留（zzafImage / zzafVideo），同为线上缺源，
# F21 的 32 口径未含；一并豁免、单独提示，不混入上面 32。
KNOWN_MISSING_ATTACH = frozenset({
    "zzafImage/6413d4eb-d947-43c7-a837-4036fed666ff.jpg",
    "zzafVideo/4d9b701a-7dcc-4317-a172-bd8057ce3741.mp4",
})
KNOWN_MISSING_BASES = {p.rsplit("/", 1)[-1] for p in KNOWN_MISSING}
KNOWN_MISSING_ATTACH_BASES = {p.rsplit("/", 1)[-1] for p in KNOWN_MISSING_ATTACH}

_REF_PREFIX = re.compile(
    r"/file/api/download/thumb/\d+/|/api/file/download/|/file/api/download/|"
    r"file/api/download/thumb/\d+/|api/file/download/|file/api/download/"
)
_RICH_IMG = re.compile(r"""src=["']([^"']+)["']|!\[[^\]]*\]\(([^)]+)\)""")


def normalize_ref(u):
    """把各种历史写法归一成相对 store 路径，供 KNOWN_MISSING 比对。"""
    if not isinstance(u, str) or not u.strip():
        return None
    u = u.replace("\\", "/").strip()
    u = _REF_PREFIX.sub("", u)
    u = re.sub(r"^thumb/\d+/", "", u)
    u = u.strip("/")
    if not u or u.startswith("http"):
        return None
    return u


def inline_refs(text):
    """富文本里 src="..." / ![...](...) / 裸下载前缀 的内嵌图。"""
    out = []
    if not isinstance(text, str):
        return out
    for m in _RICH_IMG.finditer(text):
        out.append(m.group(1) or m.group(2))
    for m in re.finditer(r"/(?:api/file/download|file/api/download)/([^\"'\s<>()]+)", text):
        out.append(m.group(1))
    return out


def _add_ref(refs, u):
    n = normalize_ref(u)
    if n:
        refs.add(n)


def collect_image_refs():
    """遍历所有 cover + gallery + attachments/{id} + 富文本内嵌图（不止首张 cover）。"""
    refs = set()
    for kind in ["home_slot", "course", "venue", "study", "teambuilding",
                 "buddy", "gear", "event", "company", "construction", "tutorial"]:
        try:
            rows = get(f"/{kind}", all=1, limit=200)
        except Exception as e:
            fails.append(f"{kind} 列表取回失败：{e}")
            continue
        for r in rows or []:
            _add_ref(refs, r.get("cover"))
            for g in r.get("gallery") or []:
                _add_ref(refs, g)
            for v in r.values():
                if isinstance(v, str):
                    for u in inline_refs(v):
                        _add_ref(refs, u)
            aid = r.get("_articleId")
            if aid:
                try:
                    for a in get(f"/attachments/{aid}") or []:
                        _add_ref(refs, a.get("url"))
                except Exception:
                    pass
            rid = r.get("legacyId") or aid
            if rid:
                try:
                    d = get(f"/{kind}/{rid}")
                    for v in d.values():
                        if isinstance(v, str):
                            for u in inline_refs(v):
                                _add_ref(refs, u)
                    rel = d.get("relations") or {}
                    for item in (rel.get("venues") or []) + (rel.get("specs") or []):
                        if isinstance(item, dict):
                            for v in item.values():
                                if isinstance(v, str):
                                    for u in inline_refs(v):
                                        _add_ref(refs, u)
                except Exception:
                    pass
    return refs


def img_ok(url):
    """真图才算通。后端对缺失文件会回占位 SVG（image/svg+xml），
    只判 `startswith("image")` 会把占位图当成成功，等于自己骗自己。"""
    try:
        with _u.urlopen(url, timeout=8) as r:
            ctype = r.headers.get("content-type", "")
            size = int(r.headers.get("content-length") or 0)
            return (
                r.status == 200
                and ctype.startswith("image/")
                and "svg" not in ctype
                and size > 2048
            )
    except Exception:
        return False


print("图片可访问性（遍历所有 cover / gallery / attachments / 富文本内嵌图，原图 / 512 / 1024）")
refs = collect_image_refs()
known_missing_hits = set()
known_attach_hits = set()
img_pass = 0
img_fail = 0
video_refs = 0
VIDEO_EXT = (".mp4", ".webm", ".mov", ".m4v", ".mp3", ".wav", ".m4a", ".aac")
for rel in sorted(refs):
    # 视频 / 音频附件没有 512/1024 缩略图档位，不能当图片检查（A4 加强后的误报）。
    if rel.lower().split("?", 1)[0].endswith(VIDEO_EXT):
        video_refs += 1
        continue
    base = rel.rsplit("/", 1)[-1]
    if rel in KNOWN_MISSING or base in KNOWN_MISSING_BASES:
        known_missing_hits.add(rel)
        continue
    if rel in KNOWN_MISSING_ATTACH or base in KNOWN_MISSING_ATTACH_BASES:
        known_attach_hits.add(rel)
        continue
    checks += 1
    got = (img_ok(DOWNLOAD + rel), img_ok(THUMB + rel), img_ok(THUMB_LG + rel))
    if all(got):
        img_pass += 1
    else:
        img_fail += 1
        fails.append(f"图片三种尺寸未全通（{got}）：{rel}")
print(f"  引用 {len(refs)} 个（视频 {video_refs} 个不查缩略图）/ 三种尺寸全通 {img_pass} / 未通 {img_fail} / "
      f"KNOWN_MISSING {len(known_missing_hits)} / 附件前缀残留 {len(known_attach_hits)}")
for rel in sorted(known_missing_hits):
    print(f"  - 已知脏引用（豁免，不计通过）：{rel}")

# ── UI 资源：小程序里 baseURL + 'content/xxx' 引用的图标必须真能取到 ──
# 这批图标（logo / 选中下划线 / 首页背景 / 电话地址小图标）是 Java 时代
# `content/` 静态目录的产物，Rust 后端一度没有这条路由，结果全 404，
# 页面布局看着没塌但到处是空白块。
import glob

print("UI 资源（content/**）")
ui_refs = set()
for f in glob.glob("zzty-mini/**/*.*", recursive=True):
    if not f.endswith((".js", ".wxml", ".wxss", ".json")):
        continue
    txt = open(f, encoding="utf-8", errors="ignore").read()
    for m in __import__("re").finditer(r"content/[A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|gif|svg)", txt):
        ui_refs.add(m.group(0))
for rel in sorted(ui_refs):
    checks += 1
    try:
        with urllib.request.urlopen(SITE + rel, timeout=8) as r:
            ctype = r.headers.get("content-type", "")
            ok = (r.status == 200 and ctype.startswith("image/") and "svg" not in ctype
                  and int(r.headers.get("content-length") or 0) > 200)
    except Exception:
        ok = False
    print(f"  {'✓' if ok else '✗'} {rel}")
    if not ok:
        fails.append(f"UI 资源取不到或 content-type 非图片：{rel}")

print()
print(f"检查项 {checks} 个，问题 {len(fails)} 个，"
      f"已知脏引用 KNOWN_MISSING {len(known_missing_hits)} 个"
      f"（+ 附件前缀残留 {len(known_attach_hits)} 个）")
for f in fails:
    print("  ✗", f)
sys.exit(1 if fails else 0)
