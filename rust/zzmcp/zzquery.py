#!/usr/bin/env python3
"""zzquery —— 查询层：跨域检索 / 精确筛选 / 分页 / 查重 / 统计。

CLI 与 MCP 共用这一层，避免「CLI 能搜、MCP 搜不到」的分叉。

为什么要自己写一层：后端 `/zb/api/v2/{kind}` 的 `?kw` 只对 `title` 做 LIKE，
`?category` 只能按 code 精确匹配，也没有跨域一次查完的入口。而 AI 的真实问法是
「有没有关于夜间照明的内容」「这条是不是已经发过了」「上周更新了哪些」——
所以在这一层补齐：

- **跨域**：一次请求取回 12 个业务域（后端 `?kinds=` 支持），按需在客户端再筛；
- **全文**：标题 / 摘要 / 标签 / 正文 / 工程展示 / 地址 都参与匹配，并记录命中位置；
- **可解释**：每条结果带 `score` 与 `matchedIn`，AI 能据此判断为什么命中；
- **零结果有诊断**：告诉你是状态、分类还是关键词卡住了，而不是干巴巴一个 `[]`；
- **分页**：`total / page / pageSize / pages`，不用把 500 条全塞给模型。

刻意不做缓存：内容写完要能立刻查到（发布后回读是最常见的路径），
本地 SQLite 一次全量拉取只要几十毫秒，缓存带来的陈旧风险不值得。
"""
from __future__ import annotations

import difflib
import re
import unicodedata
from typing import Any, Iterable

from classify import _plain
from zzclient import API_PREFIX, ZzClient, ZzError

# 后端 `list` 的 limit 上限（store.rs: clamp(1, 500)）
MAX_FETCH = 500

# 参与匹配的字段与权重：标题命中远大于正文命中，避免「正文里提了一句」排到最前
FIELD_WEIGHTS: tuple[tuple[str, float], ...] = (
    ("title", 10.0),
    ("tags", 6.0),
    ("summary", 4.5),
    ("address", 3.0),
    ("contact", 2.5),
    ("showcase", 2.5),
    ("content", 2.0),
)

SORTS = ("relevance", "updated", "created", "title", "price")

SLIM_FIELDS = (
    "id", "kind", "kindLabel", "title", "status", "category", "categoryName",
    "summary", "cover", "price", "address", "updatedAt", "url", "score", "matchedIn",
)


def _w(s: str) -> int:
    """按终端显示宽度算长度（中文占两格），否则表格会错位。"""
    return sum(2 if unicodedata.east_asian_width(c) in ("W", "F") else 1 for c in str(s))


def _pad(s: str, width: int) -> str:
    s = str(s)
    return s + " " * max(0, width - _w(s))


def _clip(s: str, n: int) -> str:
    s = str(s or "").replace("\n", " ").strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def kind_meta(client: ZzClient) -> dict[str, dict]:
    """kind → {label, catFields, catScopes}。分类字段与所属维度都从元数据取。

    `catScopes` 很关键：同一个 code（如 01）在 `kcyylx`（运动类型）和 `kclb`（课程级别）
    下都可能存在，只按 code 过滤会把不同维度的内容混在一起。
    """
    out: dict[str, dict] = {}
    try:
        schema = client.schema_merged()
    except ZzError:
        schema = {"kinds": []}
    for k in schema.get("kinds") or []:
        cat_fields: list[str] = []
        cat_scopes: dict[str, str] = {}
        for f in k.get("fields") or []:
            if f.get("store") != "category":
                continue
            cat_fields.append(f["key"])
            ref = str(f.get("optionsRef") or "")
            if ref.startswith("category:"):
                cat_scopes[f["key"]] = ref.split(":", 1)[1]
        out[k["kind"]] = {"label": k.get("label") or k["kind"],
                          "catFields": cat_fields, "catScopes": cat_scopes}
    for k in client.kinds():
        out.setdefault(k, {"label": k, "catFields": [], "catScopes": {}})
    return out


def fetch_rows(client: ZzClient, kinds: Iterable[str] | None = None,
               limit: int = MAX_FETCH) -> list[dict]:
    """一次请求取回若干业务域的内容（含 draft，状态由调用方筛）。

    后端 `/{kind}?kinds=a,b` 是「基准 kind + 追加」，所以把第一个当基准。
    """
    ks = [k for k in (kinds or client.kinds()) if k]
    if not ks:
        return []
    q = [f"limit={min(int(limit), MAX_FETCH)}", "all=1"]
    if len(ks) > 1:
        q.append("kinds=" + ",".join(ks[1:]))
    rows = client.get(f"{API_PREFIX}/{ks[0]}?" + "&".join(q)) or []
    return rows if isinstance(rows, list) else []


# ── 文本匹配 ───────────────────────────────────────────────────────────────
def _tokens(text: str) -> list[str]:
    """查询词切分：按空白/逗号分词。

    只返回需要「全部命中」的词；整串原样作为 `phrase` 单独参与加权
    （见 `search`），不混进 AND 条件 —— 否则「网球 高尔夫」还会要求
    正文里出现连写的「网球 高尔夫」，把结果误杀成零。
    """
    text = (text or "").strip()
    if not text:
        return []
    return list(dict.fromkeys(p for p in re.split(r"[\s,，、;；]+", text) if p))


def _row_text(row: dict, field: str) -> str:
    v = row.get(field)
    if isinstance(v, list):
        v = " ".join(str(x) for x in v)
    if field in ("content", "showcase", "summary"):
        return _plain(str(v or ""))
    return str(v or "")


def score_row(row: dict, tokens: list[str], phrase: str = "",
              weights: tuple[tuple[str, float], ...] = FIELD_WEIGHTS) -> tuple[float, list[str], int]:
    """返回 (分数, 命中字段列表, 命中的 token 数)。

    规则：每个 token 取它命中的最高权重字段计分；整串命中标题再加权。
    token 全部命中才算「强匹配」，否则会被过滤掉（AND 语义，避免召回噪声）。
    """
    if not tokens:
        return 0.0, [], 0
    texts = {f: _row_text(row, f).lower() for f, _ in weights}
    total = 0.0
    hit_fields: list[str] = []
    hit_tokens = 0
    for t in tokens:
        tl = t.lower()
        best = 0.0
        fields_hit = []
        for f, weight in weights:
            body = texts.get(f) or ""
            if not body or tl not in body:
                continue
            fields_hit.append(f)
            # 出现多次给一点点加成，但封顶，避免长正文把权重拉爆
            extra = min(body.count(tl), 3) * 0.35
            best = max(best, weight + extra)
        if fields_hit:
            hit_tokens += 1
            total += best
            for f in fields_hit:
                if f not in hit_fields:
                    hit_fields.append(f)
    if phrase:
        pl = phrase.lower()
        if pl and pl in texts.get("title", ""):
            total += 6.0
        if pl and pl in texts.get("tags", ""):
            total += 3.0
    return round(total, 2), hit_fields, hit_tokens


# ── 筛选 ───────────────────────────────────────────────────────────────────
def _truthy(v: Any) -> bool:
    return v is True or v in (1, "1", "true", "True")


def _row_id(row: dict) -> str:
    return str(row.get("legacyId") or str(row.get("_articleId", "")).split("_")[-1])


def _row_cat_pairs(row: dict, cinfo: dict) -> list[tuple[str, str, str]]:
    """返回 [(scope, code, fieldKey)]，只含真正有值的分类字段。"""
    scopes = cinfo.get("catScopes") or {}
    pairs: list[tuple[str, str, str]] = []
    for key in cinfo.get("catFields") or []:
        v = row.get(key)
        if v not in (None, "", []):
            pairs.append((scopes.get(key, ""), str(v), key))
    return pairs


def _row_categories(row: dict, cinfo: dict) -> list[str]:
    return [code for _, code, _ in _row_cat_pairs(row, cinfo)]


def _in_date_range(row: dict, since: str, until: str, key: str = "updated_at") -> bool:
    ts = str(row.get(key) or row.get("updatedAt") or row.get("created_at") or "")
    if not ts:
        return not (since or until)
    day = ts[:10]
    if since and day < since:
        return False
    if until and day > until:
        return False
    return True


def _matches(row: dict, f: dict, meta: dict) -> bool:
    kind = row.get("kind") or ""
    cinfo = meta.get(kind) or {"catFields": [], "catScopes": {}}
    if f.get("status") and row.get("status") != f["status"]:
        return False
    if f.get("channel") and row.get("channel") != f["channel"]:
        return False
    if f.get("featured") is not None and bool(_truthy(row.get("featured"))) != f["featured"]:
        return False
    if f.get("has_image") is not None and bool(row.get("cover")) != f["has_image"]:
        return False
    if not _in_date_range(row, f.get("since") or "", f.get("until") or ""):
        return False
    pairs = _row_cat_pairs(row, cinfo)
    cats = [code for _, code, _ in pairs]
    if f.get("category"):
        # `scope:code` 精确到维度；裸 code 匹配任意维度（它们本来就可能重名）
        ok = False
        for c in f["category"]:
            if ":" in c:
                scope, code = c.split(":", 1)
                if any(s == scope and cd == code for s, cd, _ in pairs):
                    ok = True
            elif c in cats:
                ok = True
        if not ok:
            return False
    if f.get("uncategorized"):
        has_dim = bool(cinfo.get("catFields"))
        if not has_dim or cats:
            return False
    pmin, pmax = f.get("price_min"), f.get("price_max")
    if pmin is not None or pmax is not None:
        try:
            price = float(row.get("price") or 0)
        except (TypeError, ValueError):
            price = 0.0
        if pmin is not None and price < pmin:
            return False
        if pmax is not None and price > pmax:
            return False
    return True


# ── 结果整形 ───────────────────────────────────────────────────────────────
def _url(base: str, kind: str, rid: str) -> str:
    h5 = {
        "course": f"/H5/#/course/{rid}",
        "venue": f"/H5/#/venue/{rid}",
        "event": f"/H5/#/event/{rid}",
        "home_slot": "/H5/#/home",
        "company": "/H5/#/company",
    }
    return base + h5.get(kind, "/H5/#/home")


def slim_row(row: dict, base: str, meta: dict) -> dict:
    kind = row.get("kind") or ""
    rid = _row_id(row)
    cats = _row_categories(row, meta.get(kind) or {})
    return {
        "id": rid,
        "kind": kind,
        "kindLabel": (meta.get(kind) or {}).get("label") or kind,
        "title": row.get("title"),
        "status": row.get("status"),
        "category": cats[0] if cats else None,
        "categoryName": row.get("categoryName") or None,
        "summary": _clip(_plain(str(row.get("summary") or "")), 60),
        "cover": row.get("cover") or None,
        "price": row.get("price"),
        "address": row.get("address") or None,
        "updatedAt": row.get("updated_at") or row.get("updatedAt"),
        "url": _url(base, kind, rid),
    }


def project(row: dict, mode: str, base: str, meta: dict,
            extra: dict | None = None) -> dict:
    """`mode` = slim / full / 逗号分隔字段名。"""
    if mode == "full":
        out = dict(row)
        out["id"] = _row_id(row)
        out["url"] = _url(base, row.get("kind") or "", out["id"])
    elif mode and mode != "slim" and "," in mode:
        out = {}
        for key in [x.strip() for x in mode.split(",") if x.strip()]:
            if key == "id":
                out["id"] = _row_id(row)
            elif key == "url":
                out["url"] = _url(base, row.get("kind") or "", _row_id(row))
            else:
                out[key] = row.get(key)
    else:
        out = slim_row(row, base, meta)
    if extra:
        out.update(extra)
    return out


# ── 主查询 ─────────────────────────────────────────────────────────────────
def search(
    client: ZzClient,
    text: str = "",
    kinds: Iterable[str] | None = None,
    status: str = "",
    category: Iterable[str] | None = None,
    featured: bool | None = None,
    channel: str = "",
    since: str = "",
    until: str = "",
    has_image: bool | None = None,
    uncategorized: bool = False,
    price_min: float | None = None,
    price_max: float | None = None,
    sort: str = "",
    limit: int = 20,
    page: int = 1,
    fields: str = "slim",
    deep: bool = True,
) -> dict:
    """跨域查询。返回 {total, page, pageSize, pages, items, diagnostics}。"""
    meta = kind_meta(client)
    ks = [k for k in (kinds or meta.keys()) if k in meta] or list(meta.keys())
    rows = fetch_rows(client, ks)
    truncated = len(rows) >= MAX_FETCH

    # 浅搜只看标题/摘要/标签，深搜连正文与工程展示一起扫。
    weights = FIELD_WEIGHTS if deep else tuple(x for x in FIELD_WEIGHTS if x[0] != "content")

    f = {
        "status": (status or "").strip(),
        "channel": (channel or "").strip(),
        "featured": featured,
        "has_image": has_image,
        "since": (since or "").strip(),
        "until": (until or "").strip(),
        "uncategorized": bool(uncategorized),
        "price_min": price_min,
        "price_max": price_max,
        "category": list(category or []),
    }
    tokens = _tokens(text)
    phrase = text.strip() if text else ""

    scored: list[tuple[float, list[str], dict]] = []
    for row in rows:
        if not _matches(row, f, meta):
            continue
        if tokens:
            sc, hit, n_hit = score_row(row, tokens, phrase, weights)
            # AND 语义：多词查询要求每个词都出现，否则「网球 场地」会召回一堆只含"场地"的
            if n_hit < len(tokens):
                continue
            scored.append((sc, hit, row))
        else:
            scored.append((0.0, [], row))

    order = (sort or ("relevance" if tokens else "updated")).lower()
    if order not in SORTS:
        order = "relevance" if tokens else "updated"
    if order == "relevance":
        # 先按更新时间倒序，再按分数稳定排序：同分时新的在前
        scored.sort(key=lambda x: str(x[2].get("updated_at") or ""), reverse=True)
        scored.sort(key=lambda x: -x[0])
    elif order == "created":
        scored.sort(key=lambda x: str(x[2].get("created_at") or ""), reverse=True)
    elif order == "title":
        scored.sort(key=lambda x: str(x[2].get("title") or ""))
    elif order == "price":
        scored.sort(key=lambda x: float(x[2].get("price") or 0), reverse=True)
    else:  # updated
        scored.sort(key=lambda x: str(x[2].get("updated_at") or ""), reverse=True)

    total = len(scored)
    size = max(1, min(int(limit), MAX_FETCH))
    pages = max(1, (total + size - 1) // size)
    pg = max(1, min(int(page), pages))
    chunk = scored[(pg - 1) * size: pg * size]

    items = []
    for sc, hit, row in chunk:
        extra = {"score": sc, "matchedIn": hit} if tokens else {"matchedIn": hit}
        items.append(project(row, fields, client.base_url, meta, extra))

    diagnostics: list[str] = []
    if not total:
        diagnostics = _diagnose(rows, f, tokens, meta, weights)
    if truncated:
        diagnostics.append(
            f"只扫描了前 {MAX_FETCH} 条（后端上限），结果可能不全；请用 kind / status 缩小范围"
        )
    return {
        "total": total,
        "page": pg,
        "pageSize": size,
        "pages": pages,
        "count": len(items),
        "items": items,
        "diagnostics": diagnostics,
        "filters": {k: v for k, v in f.items() if v not in (None, "", [], False)},
    }


def _diagnose(rows: list[dict], f: dict, tokens: list[str], meta: dict,
              weights: tuple[tuple[str, float], ...] = FIELD_WEIGHTS) -> list[str]:
    """零结果时给出「卡在哪一层」的判断，而不是让 AI 自己盲试。"""
    hints: list[str] = []
    base = [r for r in rows if r.get("kind") in meta]

    def count(**override) -> int:
        g = dict(f)
        g.update(override)
        n = 0
        for r in base:
            if not _matches(r, g, meta):
                continue
            if tokens:
                _, _, hit = score_row(r, tokens, "", weights)
                if hit < len(tokens):
                    continue
            n += 1
        return n

    if f["status"]:
        n = count(status="")
        if n:
            hints.append(f"按 status={f['status']} 无结果，但放宽状态后有 {n} 条（可能是草稿/已下架）")
    if f["category"]:
        n = count(category=[])
        if n:
            hints.append(f"分类过滤 {f['category']} 下没有命中，去掉分类后有 {n} 条")
    if f["featured"] is not None:
        n = count(featured=None)
        if n:
            hints.append(f"加上 featured={f['featured']} 后无结果，去掉该条件有 {n} 条")
    if f["since"] or f["until"]:
        n = count(since="", until="")
        if n:
            hints.append(f"时间范围内没有内容，放宽到全部时间有 {n} 条")
    if tokens:
        each = []
        for t in tokens:
            n = count()
            n2 = 0
            for r in base:
                if not _matches(r, f, meta):
                    continue
                _, _, hit = score_row(r, [t], "", weights)
                if hit:
                    n2 += 1
            each.append((t, n2))
        missed = [t for t, n in each if not n]
        if missed and len(tokens) > 1:
            hints.append("这些词没有任何内容命中：" + "、".join(missed) + "（多词是 AND 关系，去掉它们再试）")
    if not hints:
        hints.append("该业务域确实没有匹配内容；可用 zz_list_kinds 看有哪些域，或先发布一条")
    return hints


# ── 引用解析（入口增强）──────────────────────────────────────────────────
def resolve_ref(client: ZzClient, ref: str, kind: str = "") -> tuple[str, str]:
    """把 `course_123` / `course:123` / `123` / `n179436744024` 统一解析成 (kind, id)。

    AI 常直接把列表里的 `_articleId` 丢回来，以前必须再拆一次 kind；
    这里统一收口，`zz_get` / `zz_delete` 都能只给一个引用。
    """
    ref = str(ref or "").strip()
    if not ref:
        raise ZzError(400, "缺少内容引用")
    if kind:
        return kind, ref
    meta = kind_meta(client)
    for sep in ("_", ":"):
        if sep in ref:
            head, rest = ref.split(sep, 1)
            if head in meta and rest:
                return head, rest
    for row in fetch_rows(client, list(meta.keys())):
        aid = str(row.get("_articleId") or "")
        rid = str(row.get("legacyId") or aid.split("_")[-1])
        if ref in (rid, aid):
            return row.get("kind") or "", rid
    raise ZzError(404, f"找不到 {ref}：跨 {len(meta)} 个业务域都没有这个 id")


# ── 查重 ───────────────────────────────────────────────────────────────────
def _norm_title(s: str) -> str:
    return re.sub(r"[\s\W_]+", "", (s or "").lower(), flags=re.UNICODE)


def _bigrams(s: str) -> set[str]:
    return {s[i:i + 2] for i in range(len(s) - 1)} or ({s} if s else set())


def similarity(a: str, b: str) -> float:
    """标题相似度：字符级序列比 + 二元组 Jaccard，取较大值。

    中文标题改一个字（「翻新」→「改造」）时序列比会掉得很快，
    二元组重合度更稳，所以两者取大。
    """
    na, nb = _norm_title(a), _norm_title(b)
    if not na or not nb:
        return 0.0
    if na == nb:
        return 1.0
    seq = difflib.SequenceMatcher(None, na, nb).ratio()
    ba, bb = _bigrams(na), _bigrams(nb)
    jac = len(ba & bb) / len(ba | bb) if (ba | bb) else 0.0
    return round(max(seq, jac), 3)


def find_duplicates(client: ZzClient, title: str, text: str = "",
                    threshold: float = 0.62, limit: int = 5,
                    kinds: Iterable[str] | None = None) -> dict:
    """发布前查重：标题相似 + 正文首段高度重合都算疑似重复。"""
    meta = kind_meta(client)
    rows = fetch_rows(client, [k for k in (kinds or meta.keys()) if k in meta])
    body = _norm_title(_plain(text))[:200]
    out = []
    for row in rows:
        t = str(row.get("title") or "")
        sim = similarity(title, t)
        why = "标题相似"
        if sim < threshold and body:
            other = _norm_title(_plain(str(row.get("content") or "")))[:200]
            if other and body and (body[:60] in other or other[:60] in body):
                sim = max(sim, threshold + 0.05)
                why = "正文首段重合"
        if sim >= threshold:
            rid = _row_id(row)
            out.append({
                "id": rid,
                "kind": row.get("kind"),
                "title": t,
                "status": row.get("status"),
                "similarity": sim,
                "reason": why,
                "updatedAt": row.get("updated_at"),
                "url": _url(client.base_url, row.get("kind") or "", rid),
            })
    out.sort(key=lambda x: -x["similarity"])
    return {
        "threshold": threshold,
        "count": len(out),
        "duplicates": out[:limit],
        "checked": len(rows),
    }


# ── 统计 ───────────────────────────────────────────────────────────────────
def stats(client: ZzClient, days: int = 30) -> dict:
    """内容盘面：各域数量、状态分布、分类缺口、近期更新。"""
    meta = kind_meta(client)
    rows = fetch_rows(client, list(meta.keys()))
    try:
        overview = client.get(API_PREFIX + "/manage/overview") or {}
    except ZzError:
        overview = {}

    by_kind: dict[str, dict] = {}
    for k, info in meta.items():
        by_kind[k] = {"label": info["label"], "total": 0, "published": 0, "draft": 0,
                      "withCategory": 0, "totalWithCatDim": 0}
    recent = 0
    uncategorized = []
    for row in rows:
        kind = row.get("kind") or ""
        b = by_kind.setdefault(kind, {"label": kind, "total": 0, "published": 0,
                                      "draft": 0, "withCategory": 0, "totalWithCatDim": 0})
        b["total"] += 1
        if row.get("status") == "published":
            b["published"] += 1
        elif row.get("status") == "draft":
            b["draft"] += 1
        cinfo = meta.get(kind) or {}
        cats = _row_categories(row, cinfo)
        if cinfo.get("catFields"):
            b["totalWithCatDim"] += 1
            if cats:
                b["withCategory"] += 1
            else:
                uncategorized.append({"kind": kind, "id": _row_id(row),
                                      "title": row.get("title")})
        if _recent(row, days):
            recent += 1

    return {
        "articles": len(rows),
        "recentlyUpdated": recent,
        "recentDays": days,
        "byKind": by_kind,
        "uncategorized": uncategorized[:20],
        "uncategorizedCount": len(uncategorized),
        "assets": {k: overview.get(k) for k in
                   ("attachments", "categories", "dictionary", "fieldDefs") if k in overview},
    }


def _recent(row: dict, days: int) -> bool:
    import datetime as _dt
    ts = str(row.get("updated_at") or "")[:10]
    if not ts:
        return False
    try:
        d = _dt.date.fromisoformat(ts)
    except ValueError:
        return False
    return (_dt.date.today() - d).days <= max(1, days)


__all__ = [
    "search", "find_duplicates", "stats", "resolve_ref", "similarity",
    "kind_meta", "fetch_rows", "SORTS", "MAX_FETCH",
]
