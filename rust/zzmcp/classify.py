#!/usr/bin/env python3
"""classify —— 把一段素材判到 zzty 的业务域（kind），并生成可发布草稿。

为什么是规则而不是调用大模型：
- MCP/CLI 的调用方本身就是 AI，这里再套一层模型只会多一次幻觉；
- 规则打分**可解释**，每个候选都带命中理由，AI 与人都能复核后改判；
- 零依赖、离线可用、结果稳定，同一个标题不会今天判 course 明天判 study。

判定依据三层：
1. 关键词（人工维护的强/弱信号词，标题权重高于正文）；
2. 结构信号（有价格 / 有起止日期 / 有坐标地址 / 有视频链接 / 有电话）；
3. schema 的 hint 文本（弱信号，兜住人工词表漏掉的近义说法）。

输出包含：候选排序 + 命中理由 + 分类字段建议（字典 label→code）+ 必填缺口 +
可直接 `publish` 的 payload 草稿。判不准时 `needs_review=True` 且 kind 留空，
不硬猜 —— 猜错的代价比多问一句高。
"""
from __future__ import annotations

import re
import time
from typing import Any

# ── 各业务域的强/弱信号词 ────────────────────────────────────────────────
# 权重经验值：8=几乎决定性，5=强，3=中，1=弱。
# 泛词（网球、比赛……）故意给低权重，靠搭配词（课程/场地/报名……）区分。
SIGNALS: dict[str, dict[str, int]] = {
    "home_slot": {
        "首页": 6, "轮播": 8, "banner": 6, "展示位": 8, "首屏": 6, "功能菜单": 8,
        "八宫格": 8, "服务入口": 7, "广告位": 7, "开屏": 5, "首页图片": 6,
    },
    "course": {
        "课程": 8, "培训": 6, "培训班": 8, "课时": 6, "教练": 4, "私教": 6,
        "适合年龄": 8, "招生": 6, "报名": 3, "上课": 6, "网球课": 8, "匹克球课": 8,
        "体能课": 8, "青少年班": 6, "体验课": 7, "学费": 4, "学期": 4,
    },
    "study": {
        "研学": 9, "农场": 7, "农耕": 7, "采摘": 5, "劳动教育": 8, "自然教育": 7,
        "亲子研学": 9, "研学基地": 8, "行程安排": 5, "研学课程": 6,
    },
    "teambuilding": {
        "团建": 9, "拓展": 6, "企业活动": 6, "适合人数": 6, "套餐": 4,
        "团建方案": 8, "破冰": 5, "年会": 4, "趣味运动会": 7,
    },
    "buddy": {
        "搭子": 9, "找搭子": 10, "约球": 8, "球友": 7, "一起打": 6,
        "招募球友": 9, "水平要求": 6, "缺人": 5, "组队打球": 7, "拼场": 6,
    },
    "gear": {
        "用品": 6, "球拍": 7, "球鞋": 7, "装备": 6, "器材": 5, "购买链接": 8,
        "推荐": 2, "测评": 5, "价保": 5, "球包": 6, "护具": 5, "球线": 5,
    },
    "event": {
        "赛事": 9, "比赛": 5, "联赛": 8, "锦标赛": 9, "公开赛": 8, "杯赛": 8,
        "报名费": 4, "赛程": 8, "成绩查询": 9, "颁奖": 6, "分组抽签": 7,
        "竞赛规程": 8, "冠军": 3,
    },
    "venue": {
        "场地": 9, "订场": 9, "场地预约": 10, "开放时间": 7, "收费标准": 8,
        "片场": 6, "球场": 5, "馆": 4, "地址": 3, "停车": 3, "淋浴": 4,
        "场地租赁": 8, "预订": 4, "场次": 5,
    },
    "company": {
        "企业简介": 10, "公司简介": 10, "关于我们": 9, "师资": 7, "荣誉": 6,
        "资质": 6, "企业文化": 8, "发展历程": 7, "团队介绍": 6, "联系方式": 4,
    },
    "construction": {
        "场地建设": 10, "球场建设": 10, "施工": 6, "工程": 6, "改造": 4,
        "地坪": 6, "围网": 5, "灯光工程": 6, "工程案例": 7, "建造": 5,
    },
    "tutorial": {
        "视频号": 9, "教学视频": 9, "动作讲解": 7, "技术教学": 8, "喂球": 5,
        "慢动作": 5, "教学": 4, "视频教程": 8, "发球教学": 8, "握拍": 6,
    },
    "asset": {
        "资产": 8, "设备台账": 10, "台账": 9, "固定资产": 9, "报修": 6, "维保": 6,
        "灯光设备": 8, "器材台账": 9,
    },
}

# 组合规则：单个泛词（网球 / 场地）不足以定域，但「X 课程」「场地 + 预约」
# 这种搭配几乎不会出现在别的域。命中即额外加分，理由里写明搭配。
COMBOS: list[tuple[str, tuple[str, ...], tuple[str, ...], float]] = [
    ("course", ("课程", "培训班", "班", "教学"), ("网球", "匹克球", "体能", "篮球", "羽毛球", "足球", "游泳"), 6.0),
    ("venue", ("场地", "球场", "馆"), ("预约", "订场", "开放时间", "收费"), 4.0),
    ("event", ("赛", "比赛"), ("报名", "赛程", "成绩", "奖金"), 4.0),
]

# schema hint 里的泛词，做弱信号时剔除，否则每个域都命中。
HINT_STOP = {
    "内容", "信息", "项目", "介绍", "说明", "详情", "名称", "相关", "展示",
    "时间", "价格", "安排", "要求", "链接", "图文", "类型", "方式", "列表",
}


def _plain(text: str) -> str:
    """去标签、去 Markdown 记号，压成一行可读文本。

    `_clip` 以前只剥 HTML，稿件里的 `## 工程概况`、`**面层系统**` 会原样进摘要，
    前台列表就出现「## 工程概况 真珠体育……」这种半截标记。
    """
    t = re.sub(r"<[^>]+>", "", text or "")
    t = re.sub(r"^\s{0,3}#{1,6}\s*", "", t, flags=re.M)
    t = re.sub(r"\*\*|__|`", "", t)
    t = re.sub(r"^\s*[-*+]\s+", "", t, flags=re.M)
    return re.sub(r"\s+", " ", t).strip()


def _clip(text: str, n: int = 120) -> str:
    return _plain(text)[:n]


def strip_md_title(text: str, title: str) -> str:
    """去掉正文首行的 Markdown 标题。

    稿件常以 `# 标题` 开头，而标题已被 `--title`/首行逻辑单独取走；
    留在正文里会变成 `<p># 标题</p>`，还会串进自动摘要。
    """
    if not text:
        return ""
    lines = text.splitlines()
    if lines and lines[0].lstrip().startswith("#"):
        head = lines[0].lstrip("# ").strip()
        if not title or head == title.strip() or head[:16] == title.strip()[:16]:
            return "\n".join(lines[1:]).lstrip("\n")
    return text


_MD_HEAD = re.compile(r"^(#{1,6})\s+(.+)$")
_MD_UL = re.compile(r"^[-*+]\s+(.+)$")
_MD_OL = re.compile(r"^\d{1,2}[.)]\s+(.+)$")


def _inline(s: str) -> str:
    """行内标记：粗体、斜体、行内代码。顺序不能反，否则 `**x**` 会先被斜体规则吃掉。"""
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return s


def text_to_html(text: str) -> str:
    """Markdown/纯文本 → HTML 正文。

    只覆盖稿件里真会出现的语法：`##` 小节标题、`-` / `1.` 列表、`**粗体**`。
    以前一律包成 `<p>`，于是后台富文本编辑区里全是字面量 `## 工程概况`，
    前台也是原样显示。已是 HTML 的输入（含 `<p>`/`<div>`）原样返回，不二次加工。
    """
    if not text or "<p" in text.lower() or "<div" in text.lower():
        return text or ""

    out: list[str] = []
    para: list[str] = []
    items: list[str] = []
    list_tag = ""

    def flush_para() -> None:
        if para:
            out.append("<p>" + "<br/>".join(_inline(x) for x in para) + "</p>")
            para.clear()

    def flush_list() -> None:
        nonlocal list_tag
        if items:
            tag = list_tag or "ul"
            out.append(
                f"<{tag}>" + "".join(f"<li>{_inline(x)}</li>" for x in items) + f"</{tag}>"
            )
            items.clear()
        list_tag = ""

    for raw in text.splitlines():
        s = raw.strip()
        if not s:
            flush_para()
            flush_list()
            continue
        m = _MD_HEAD.match(s)
        if m:
            flush_para()
            flush_list()
            level = min(len(m.group(1)), 6)
            out.append(f"<h{level}>{_inline(m.group(2).strip())}</h{level}>")
            continue
        m = _MD_UL.match(s)
        if m:
            flush_para()
            if list_tag and list_tag != "ul":
                flush_list()
            list_tag = "ul"
            items.append(m.group(1).strip())
            continue
        m = _MD_OL.match(s)
        if m:
            flush_para()
            if list_tag and list_tag != "ol":
                flush_list()
            list_tag = "ol"
            items.append(m.group(1).strip())
            continue
        flush_list()
        para.append(s)
    flush_para()
    flush_list()
    return "".join(out)


def extract_price(text: str) -> int | None:
    """抓「199 元」「￥1,280」「199元/节」里的金额，返回元。"""
    for m in re.finditer(r"(?:¥|￥|RMB\s*)?\s*(\d{1,6}(?:,\d{3})*)\s*(?:元|块|rmb|RMB)", text):
        try:
            return int(m.group(1).replace(",", ""))
        except ValueError:
            continue
    return None


_DATE = re.compile(
    r"(?:(\d{4})\s*[年\-/.]\s*)?(\d{1,2})\s*[月\-/.]\s*(\d{1,2})\s*[日号]?"
)


def extract_dates(text: str) -> tuple[str | None, str | None]:
    """抓起止日期。只有月日时补当前年份（并交给调用方提示需复核）。"""
    found: list[str] = []
    for m in _DATE.finditer(text):
        y, mo, d = m.groups()
        year = int(y) if y else time.localtime().tm_year
        try:
            mo_i, d_i = int(mo), int(d)
        except ValueError:
            continue
        if not (1 <= mo_i <= 12 and 1 <= d_i <= 31):
            continue
        found.append(f"{year:04d}-{mo_i:02d}-{d_i:02d}")
    if not found:
        return None, None
    return found[0], (found[1] if len(found) > 1 else None)


def extract_phone(text: str) -> str | None:
    m = re.search(r"(?:1[3-9]\d{9}|0\d{2,3}[-\s]?\d{7,8})", text)
    return m.group(0) if m else None


def extract_address(text: str) -> str | None:
    m = re.search(r"(?:地址|地点|位置)\s*[：:]\s*([^\n。；;]{4,60})", text)
    return m.group(1).strip() if m else None


def extract_coords(text: str) -> tuple[float | None, float | None]:
    m = re.search(r"(2[0-9]\.\d{3,})\s*[,，\s]\s*(1[0-3][0-9]\.\d{3,})", text)
    if not m:
        return None, None
    return float(m.group(1)), float(m.group(2))


def extract_images(text: str) -> list[str]:
    urls = re.findall(r"https?://[^\s\"'）)]+\.(?:png|jpe?g|webp|gif)", text, re.I)
    seen, out = set(), []
    for u in urls:
        if u not in seen:
            seen.add(u)
            out.append(u)
    return out


def extract_videos(text: str) -> list[str]:
    return re.findall(r"https?://[^\s\"'）)]+\.(?:mp4|m3u8|mov)", text, re.I)


_SUFFIX_RE = re.compile(
    r"(课程|培训|训练|图片|贴图|帖图|海报|套餐|活动|项目|类型|服务|课|班|图)$"
)
_SPLIT_RE = re.compile(r"[/、，,；;·|]+")
_PAREN_RE = re.compile(r"[（(][^）)]*[）)]")


def _stem(name: str) -> str:
    """字典项词干：`网球课`→`网球`、`体能训练`→`体能`、`轮播图`→`轮播`。

    后台字典的命名带业务后缀（课/训练/图…），而正文里往往只写核心词。
    整词匹配会漏掉「网球一对一体验课」这类标题，所以再退一步用词干匹配。
    """
    return _SUFFIX_RE.sub("", name or "").strip()


def _name_variants(name: str) -> list[str]:
    """字典项的全部可匹配写法。

    `赛事招商/广告招募贴图` 这种复合名在正文里只会出现其中一段，光靠整词
    永远匹配不上；`服务入口（左）` 的括号补充说明同理。这里拆成变体，
    但**不按 `-` 拆**——`服务入口-左/右上/右下` 拆完会互相混淆。
    """
    n = (name or "").strip()
    if not n:
        return []
    out: list[str] = []

    def push(x: str) -> None:
        x = (x or "").strip()
        if len(x) >= 2 and x not in out:
            out.append(x)

    push(n)
    base = _PAREN_RE.sub("", n).strip()
    push(base)
    for part in _SPLIT_RE.split(base):
        push(part)
    for part in list(out):
        push(_stem(part))
    return out


def match_category(opts: list[dict], body: str) -> tuple[dict | None, str]:
    """在正文里找字典项，返回 (命中项, 命中说明)。

    三级匹配，优先级从高到低：
    1. 整词——字典项原名完整出现；
    2. 词干——剥掉 课/训练/图 等业务后缀（解决「轮播图」↔「图片轮播」）；
    3. 变体——复合名切分后的子名。

    同级取正文里最先出现的。若还有别的字典项也命中，会写进命中说明，
    避免「正文同时提到轮播与功能菜单」时静默选一个、调用方毫不知情。
    """
    text = body or ""
    scored: list[tuple[int, int, dict, str]] = []  # (质量, 位置, 字典项, 说明)
    for o in opts:
        n = (o.get("name") or "").strip()
        if not n:
            continue
        stem = _stem(n)
        best: tuple[int, int, str] | None = None
        for v in _name_variants(n):
            pos = text.find(v)
            if pos < 0:
                continue
            quality = 3 if v == n else (2 if v == stem else 1)
            if best is None or (quality, -pos) > (best[0], -best[1]):
                best = (quality, pos, v)
        if best is None:
            continue
        quality, pos, v = best
        how = ("整词" if quality == 3 else "词干" if quality == 2 else "变体") + f"命中「{v}」"
        if quality != 3:
            how += f"（字典项「{n}」）"
        scored.append((quality, pos, o, how))

    if not scored:
        return None, ""
    scored.sort(key=lambda x: (-x[0], x[1]))
    quality, _pos, hit, how = scored[0]
    others = [str(s[2].get("name")) for s in scored[1:3] if s[2].get("name")]
    if others:
        how += "；另命中「" + "」「".join(others) + "」，请确认主次"
    return hit, how


def _hint_terms(hint: str) -> list[str]:
    parts = re.split(r"[、，,/；;（）()\s]+", hint or "")
    return [p for p in parts if len(p) >= 2 and p not in HINT_STOP]


def _score_kind(kind: str, title: str, summary: str, content: str,
                hint: str, structural: dict[str, bool]) -> tuple[float, list[str]]:
    score = 0.0
    reasons: list[str] = []
    table = SIGNALS.get(kind, {})
    for word, weight in table.items():
        t_hit = word in title
        s_hit = word in summary
        c_hit = word in content
        if not (t_hit or s_hit or c_hit):
            continue
        # 标题里的信号最能定性，正文里的最弱
        w = weight * (2.0 if t_hit else 1.4 if s_hit else 0.7)
        score += w
        where = "标题" if t_hit else ("摘要" if s_hit else "正文")
        reasons.append(f"{where}命中「{word}」+{w:.1f}")
    for term in _hint_terms(hint):
        if term in title:
            score += 1.4
        elif term in summary or term in content:
            score += 0.7
        else:
            continue
        reasons.append(f"业务域说明词「{term}」")
    body = title + "\n" + summary + "\n" + content
    for ckind, left, right, bonus in COMBOS:
        if ckind != kind:
            continue
        lw = next((w for w in left if w in title), None)
        rw = next((w for w in right if w in body), None)
        if lw and rw:
            score += bonus
            reasons.append(f"标题含「{lw}」且同时出现「{rw}」+{bonus}")
    # 结构信号：价格/日期/坐标/视频这些「只有这个域才要」的字段最能定域
    for key, bonus in (
        ("has_price", {"course": 1.5, "study": 1.5, "teambuilding": 1.5,
                       "venue": 2.0, "gear": 1.0, "event": 1.0}),
        ("has_dates", {"event": 4.0, "course": 1.0, "teambuilding": 1.0, "study": 1.0}),
        ("has_location", {"venue": 4.0, "event": 1.0, "construction": 1.0}),
        ("has_video", {"tutorial": 4.0, "gear": 1.0}),
        ("has_phone", {"venue": 1.0, "company": 1.0}),
    ):
        if structural.get(key) and kind in bonus:
            score += bonus[kind]
            reasons.append(f"结构信号 {key} +{bonus[kind]}")
    return score, reasons


def _first_para(text: str) -> str:
    """取第一段正文（跳过 `##` 小节标题），用于没写摘要时的兜底。

    以前直接截正文前 120 字，结构化的稿件摘要会变成「## 工程概况 真珠体育……」。
    """
    for block in re.split(r"\n\s*\n", text or ""):
        b = block.strip()
        if not b:
            continue
        first = b.splitlines()[0].strip()
        if _MD_HEAD.match(first):
            rest = "\n".join(b.splitlines()[1:]).strip()
            if rest:
                return _plain(rest)
            continue
        if first.startswith(("#", "|", "```")):
            continue
        return _plain(b)
    return _plain(text)


def local_draft(title: str, summary: str, content: str, kind: str,
                schema_fields: list[dict] | None = None) -> tuple[dict, list[str]]:
    """把素材抽成 payload 草稿。只填能确定推断的字段，剩下留给调用方补。"""
    raw = "\n".join(x for x in (title, summary, content) if x)
    body_text = strip_md_title(content or summary or "", title)
    payload: dict[str, Any] = {
        "title": title.strip(),
        "summary": (summary or _clip(_first_para(body_text), 120)).strip(),
        "content": text_to_html(body_text or summary or ""),
    }
    warnings: list[str] = []

    price = extract_price(raw)
    if price is not None:
        payload["price"] = price
    start, end = extract_dates(raw)
    if start:
        payload["startAt"] = start
        warnings.append(f"日期按「{start}{(', ' + end) if end else ''}」解析，仅凭文本推断，请复核")
    if end:
        payload["endAt"] = end
    addr = extract_address(raw)
    if addr:
        payload["address"] = addr
    phone = extract_phone(raw)
    if phone:
        payload["contact"] = phone
    lat, lng = extract_coords(raw)
    if lat is not None:
        payload["lat"], payload["lng"] = lat, lng
    imgs = extract_images(raw)
    if imgs:
        payload["cover"] = imgs[0]
        if len(imgs) > 1:
            payload["gallery"] = imgs
    vids = extract_videos(raw)
    if vids:
        payload.setdefault("video", vids[0])
    payload["status"] = "draft"  # 默认草稿：AI 发布也要先能人工过一眼
    return payload, warnings


def classify(
    title: str,
    content: str = "",
    summary: str = "",
    schema: dict | None = None,
    category_options: dict[str, list[dict]] | None = None,
    top: int = 3,
) -> dict:
    """判定业务域 + 分类字段 + 必填缺口，返回结构化结果。

    schema: `GET /zb/api/v2/schema` 的 data（含 commonKind 与 kinds）
    category_options: {scope: [{code,name}, ...]}，用于把「网球」映射成 kcyylx 的 code
    """
    title = title or ""
    summary = summary or ""
    content = content or ""
    body = "\n".join(x for x in (title, summary, content) if x)

    structural = {
        "has_price": extract_price(body) is not None or "价格" in body or "收费" in body,
        "has_dates": extract_dates(body)[0] is not None,
        "has_location": bool(extract_address(body) or extract_coords(body)[0]),
        "has_video": bool(extract_videos(body)),
        "has_phone": extract_phone(body) is not None,
    }

    kinds = (schema or {}).get("kinds") or []
    meta = {k["kind"]: k for k in kinds}

    scored: list[dict] = []
    for kind in meta:
        score, reasons = _score_kind(
            kind, title, summary, content, meta[kind].get("hint") or "", structural
        )
        if score > 0:
            scored.append({"kind": kind, "label": meta[kind].get("label", kind),
                           "score": round(score, 1), "reasons": reasons})
    scored.sort(key=lambda x: -x["score"])

    if not scored:
        return {
            "ok": True, "needs_review": True, "kind": None, "label": "",
            "confidence": 0.0, "alternatives": [], "reasons": [],
            "warnings": ["素材里没有任何业务域信号词，无法自动定域，请人工指定 kind"],
            "payload": {}, "missing": [],
        }

    best = scored[0]
    second = scored[1]["score"] if len(scored) > 1 else 0.0
    conf = best["score"] / (best["score"] + second + 1e-9) if best["score"] else 0.0
    # 分数太低的判定不硬猜：宁可让调用方指定
    confident = best["score"] >= 3.0 and conf >= 0.55

    kind = best["kind"] if confident else None
    fields = meta[best["kind"]].get("fields") or []
    payload, warnings = local_draft(title, summary, content, best["kind"], fields)

    # 分类字段：从 schema 里找 store=category 的字段，拉对应字典做 label→code
    cat_info = None
    options_out: list[dict] = []
    if kind:
        cat_field = next((f for f in fields if f.get("store") == "category"), None)
        if cat_field:
            ref = (cat_field.get("optionsRef") or "")
            scope = ref.split(":", 1)[1] if ref.startswith("category:") else ""
            opts = (category_options or {}).get(scope, [])
            options_out = [{"code": o.get("code"), "name": o.get("name")} for o in opts]
            hit, how = match_category(opts, body)
            if hit:
                payload[cat_field["key"]] = hit["code"]
                cat_info = {"field": cat_field["key"], "label": cat_field.get("label"),
                            "scope": scope, "code": hit["code"], "name": hit.get("name"),
                            "matchedBy": how}
            else:
                cat_info = {"field": cat_field["key"], "label": cat_field.get("label"),
                            "scope": scope, "code": None, "name": None}
                if len(opts) == 1:  # 字典只有一个值就直接填，省一轮往返
                    payload[cat_field["key"]] = opts[0].get("code")
                    cat_info.update(code=opts[0].get("code"), name=opts[0].get("name"))
                else:
                    warnings.append(
                        f"分类字段「{cat_field.get('label') or cat_field['key']}」未匹配到，"
                        f"候选：{', '.join(o.get('name') or '' for o in opts[:8]) or '（字典为空）'}"
                    )

    # 必填缺口（用 schema 的 required 校验草稿）
    missing = []
    for f in fields:
        if not f.get("required"):
            continue
        v = payload.get(f["key"])
        if v is None or (isinstance(v, str) and not v.strip()):
            missing.append(f["key"])
    if kind is None:
        missing = []

    return {
        "ok": True,
        "needs_review": kind is None,
        "kind": kind,
        "label": best["label"] if kind else "",
        "confidence": round(conf, 2),
        "score": best["score"],
        "alternatives": scored[1:top] if kind else scored[:top],
        "reasons": best["reasons"] if kind else [],
        "category": cat_info,
        "categoryOptions": options_out[:20],
        "missing": missing,
        "payload": payload if kind else {},
        "warnings": warnings,
        "signals": structural,
    }


__all__ = ["classify", "local_draft", "text_to_html", "SIGNALS"]
