#!/usr/bin/env python3
"""zzcli —— 在终端里完成「查找 → 分类 → 校验 → 发布」，与 zzmcp.py 共用同一套逻辑。

    python zzcli.py whoami
    python zzcli.py kinds
    python zzcli.py schema course
    python zzcli.py search 网球 --kind course,venue --status published
    python zzcli.py search --text 照明 --since 2026-11-01 --format table
    python zzcli.py list course --limit 5
    python zzcli.py get course_12            # 引用可省 kind
    python zzcli.py stats
    python zzcli.py dupes --title "秋季网球启蒙班"
    python zzcli.py classify --title "秋季网球启蒙班" --file 稿件.md
    python zzcli.py publish --file 稿件.md --kind auto --dry-run
    python zzcli.py publish --json payload.json --status published
    python zzcli.py prepare --file 稿件.md            # 只出草稿不写库
    python zzcli.py pub course_12                     # 上线
    python zzcli.py unpub course_12                   # 下线回草稿
    python zzcli.py bulk course_1,course_2 --status published
    python zzcli.py delete course 12 --yes

约定：
- 默认把人能读的结果打到 stdout；加 `--json` 输出机器可读（给脚本/Agent 用）；
- 发布默认 `status=draft`，要上线必须显式 `--status published`；
- 校验不通过直接退出码 2，不写库 —— 宁可不发，不发半截数据；
- 查询无结果退出码 3（与分类判不准一致），便于脚本区分「空」和「错」。
"""
from __future__ import annotations

import argparse
import json
import random
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from classify import classify  # noqa: E402
from zzclient import ZzClient, ZzError  # noqa: E402
from zzquery import SORTS, find_duplicates, resolve_ref  # noqa: E402
from zzquery import search as q_search  # noqa: E402
from zzquery import stats as q_stats  # noqa: E402
from zzquery import _pad, _w  # noqa: E402

try:  # Windows 控制台默认 GBK，中文会乱码
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass


def out(obj) -> None:
    print(json.dumps(obj, ensure_ascii=False, indent=2))


def _tri(v: str):
    """三态开关：不传/any → None；1/true/yes → True；其余 → False。"""
    s = (v or "").strip().lower()
    if s in ("", "any", "all", "none"):
        return None
    return s in ("1", "true", "yes", "y", "on")


def _cell(v, width: int = 44) -> str:
    s = "" if v is None else str(v)
    s = s.replace("\n", " ").strip()
    if width and len(s) > width:
        s = s[: width - 1] + "…"
    return s


def render_rows(items: list[dict], fmt: str = "table") -> str:
    """查询结果渲染。table 给人看、md 贴文档、csv 进表格、json 给机器。"""
    cols = ["id", "kind", "title", "status", "category", "updatedAt"]
    heads = ["ID", "业务域", "标题", "状态", "分类", "更新时间"]
    if fmt == "csv":
        import csv
        import io
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(cols)
        for it in items:
            w.writerow([_cell(it.get(c), 0) for c in cols])
        return buf.getvalue().rstrip()
    if fmt == "md":
        rows = ["| " + " | ".join(heads) + " |", "|" + "---|" * len(heads)]
        rows += ["| " + " | ".join(_cell(it.get(c)) for c in cols) + " |" for it in items]
        return "\n".join(rows)
    if not items:
        return "（无结果）"
    widths = []
    for h, c in zip(heads, cols):
        widths.append(max([_w(h)] + [_w(_cell(it.get(c))) for it in items]))
    lines = ["  ".join(_pad(h, w) for h, w in zip(heads, widths)),
             "  ".join("-" * w for w in widths)]
    for it in items:
        lines.append("  ".join(_pad(_cell(it.get(c)), w) for c, w in zip(cols, widths)))
    return "\n".join(lines)


def print_search(res: dict, fmt: str = "table") -> None:
    head = f"共 {res['total']} 条"
    if res["pages"] > 1:
        head += f" · 第 {res['page']}/{res['pages']} 页（每页 {res['pageSize']}）"
    if res.get("filters"):
        head += "  " + json.dumps(res["filters"], ensure_ascii=False)
    print(head)
    print(render_rows(res["items"], fmt))
    for d in res.get("diagnostics") or []:
        print(f"提示：{d}")



def read_material(args) -> tuple[str, str, str]:
    """素材来源：--file 整篇 / --text 直接给 / --title+--summary 分段。"""
    title = args.title or ""
    body = ""
    if args.file:
        body = Path(args.file).read_text(encoding="utf-8", errors="ignore")
    elif args.text:
        body = args.text
    if not title and body:
        # 没有显式标题时，取第一行（Markdown 的 # 前缀去掉）
        first = next((ln.strip() for ln in body.splitlines() if ln.strip()), "")
        title = first.lstrip("#").strip()[:80]
    return title, (args.summary or ""), body


def load_category_options(client: ZzClient, scope: str) -> list[dict]:
    try:
        return client.categories(scope, all_=True) or client.dict_items(scope)
    except ZzError:
        return []


def do_classify(client: ZzClient, title: str, summary: str, content: str) -> dict:
    schema = client.schema_merged()
    first = classify(title, content, summary, schema=schema)
    if not first.get("kind"):
        return first
    cat = first.get("category") or {}
    scope = cat.get("scope") or ""
    opts = load_category_options(client, scope) if scope else []
    if not opts:
        return first
    return classify(title, content, summary, schema=schema,
                    category_options={scope: opts})


def new_id(kind: str) -> str:
    return "n%d%02d" % (int(time.time()), random.randint(0, 99))


def schema_fields(client: ZzClient, kind: str) -> list[dict]:
    d = client.schema(kind) or {}
    return d.get("fields") or []


def validate(client: ZzClient, kind: str, payload: dict) -> list[str]:
    miss = []
    for f in schema_fields(client, kind):
        if not f.get("required"):
            continue
        v = payload.get(f["key"])
        if v is None or (isinstance(v, str) and not v.strip()):
            miss.append(f"{f['key']}({f.get('label')})")
    return miss


_DATE_RE = re.compile(r"^(\d{4})-(\d{2})-(\d{2})")
_LINK_OK_RE = re.compile(r"^(https?://|//|/|#|tel:|mailto:|weixin://|weixin:|alipays?://)", re.I)
_PKG_PATH_RE = re.compile(r"^(pkg|pages|images)/")


def semantic_checks(kind: str, payload: dict) -> tuple[list[str], list[str]]:
    """跨字段/格式校验，返回 (errors, warnings)。

    与 `validate()` 的分工：那个只管「必填有没有」，这个管「填了但是不是自相矛盾」。
    errors 会拦住写库（数据明显错误，写进去前台就出错）；
    warnings 只提示（可能是有意为之，比如先建记录后补图）。
    """
    errs: list[str] = []
    warns: list[str] = []

    # 1) 起止时间：日期字符串按字典序比较即可（YYYY-MM-DD）
    s = str(payload.get("startAt") or "").strip()
    e = str(payload.get("endAt") or "").strip()
    if _DATE_RE.match(s) and _DATE_RE.match(e) and s[:10] > e[:10]:
        errs.append(f"startAt({s[:10]}) 晚于 endAt({e[:10]})，起止时间写反了")

    # 2) 价格
    p = payload.get("price")
    if p not in (None, ""):
        try:
            if float(p) < 0:
                errs.append(f"price({p}) 是负数")
        except (TypeError, ValueError):
            warns.append(f"price({p!r}) 不是数字，前台可能显示异常")

    # 3) 跳转链接
    link = str(payload.get("link") or "").strip()
    if link:
        if " " in link:
            errs.append("link 含空格，URL 会被截断")
        elif _PKG_PATH_RE.match(link):
            warns.append(f"link「{link[:40]}」像包内路径但缺前导 /，小程序里会跳不动")
        elif not _LINK_OK_RE.match(link):
            warns.append(f"link「{link[:40]}」不是常见形式（http(s):// 或 / 开头）")
        if len(link) > 500:
            warns.append("link 超过 500 字符，部分客户端会截断")

    # 4) 首页展示位：类型与媒体是否配套（类型码见字典 sytpsplx）
    if kind == "home_slot":
        st = str(payload.get("slotType") or "").strip()
        if st == "05" and not str(payload.get("video") or "").strip():
            warns.append("展示位类型是「真珠体育视频」(05)，但 video 为空，前台会是空块")
        if st in ("01", "03", "04") and not str(payload.get("cover") or "").strip():
            warns.append(f"展示位类型 {st} 靠封面图展示，cover 为空时前台看不到")
        if st and payload.get("sortOrder") in (None, ""):
            warns.append("未设 sortOrder，同一展示位内的排序不稳定")

    # 5) 坐标成对出现
    coords = str(payload.get("coords") or "").strip()
    if coords and "," in coords:
        try:
            lat, lng = [float(x) for x in coords.split(",", 1)]
            if not (-90 <= lat <= 90 and -180 <= lng <= 180):
                errs.append(f"coords({coords}) 超出经纬度范围，注意是「纬度,经度」")
        except ValueError:
            warns.append(f"coords({coords!r}) 不是「纬度,经度」格式")

    return errs, warns


def frontend_path(base: str, kind: str, article_id: str) -> str:
    h5 = {
        "course": f"/H5/#/course/{article_id}",
        "venue": f"/H5/#/venue/{article_id}",
        "event": f"/H5/#/event/{article_id}",
        "home_slot": "/H5/#/home",
        "company": "/H5/#/company",
    }
    return base + h5.get(kind, "/H5/#/home")


# ── 子命令 ────────────────────────────────────────────────────────────────
def cmd_whoami(c: ZzClient, a) -> int:
    h = c.health()
    info = {
        "baseUrl": c.base_url,
        "authMode": "admin-token" if c.admin_token else f"jwt({c.username})",
        "backend": h.get("backend"),
        "schemaVersion": h.get("schema_version"),
        "kinds": len(h.get("kinds") or []),
        "siteTemplate": h.get("site_template"),
    }
    if a.json:
        out({"ok": True, "data": info})
    else:
        for k, v in info.items():
            print(f"{k:14} {v}")
    return 0


def cmd_kinds(c: ZzClient, a) -> int:
    schema = c.schema()
    rows = [{"kind": k["kind"], "label": k["label"],
             "fields": len(k.get("fields") or []), "hint": k.get("hint")}
            for k in schema.get("kinds") or []]
    if a.json:
        out({"ok": True, "data": rows})
    else:
        for r in rows:
            print(f"{r['kind']:14} {r['label']:8} {r['fields']:>3} 字段  {r['hint'] or ''}")
    return 0


def cmd_schema(c: ZzClient, a) -> int:
    d = c.schema(a.kind) if a.kind else c.schema()
    if a.json:
        out({"ok": True, "data": d})
        return 0
    kinds = d.get("kinds") if "kinds" in d else [d]
    for k in kinds:
        print(f"\n== {k['kind']}  {k['label']}  ({k.get('hint') or ''})")
        for f in k.get("fields") or []:
            if not a.all and not f.get("required") and f.get("group") not in ("main",):
                continue
            flag = "必填" if f.get("required") else "    "
            print(f"  {flag} {f['key']:16} {f.get('label',''):10} {f.get('widget',''):9}"
                  f" {f.get('optionsRef') or ''}")
    return 0


def cmd_dict(c: ZzClient, a) -> int:
    if not a.code:
        rows = c.dict_list()
        if a.json:
            out({"ok": True, "data": rows})
        else:
            for r in rows:
                print(f"{r.get('catalog_code'):22} {r.get('catalog_name',''):12} {r.get('count')}")
        return 0
    rows = c.dict_items(a.code)
    if a.json:
        out({"ok": True, "data": rows})
    else:
        for r in rows:
            print(f"{r.get('code')}  {r.get('name')}")
    return 0


def cmd_cats(c: ZzClient, a) -> int:
    rows = c.categories(a.scope, all_=True)
    if a.json:
        out({"ok": True, "data": rows})
    else:
        for r in rows:
            print(f"{r.get('code')}  {r.get('name')}")
    return 0


def cmd_classify(c: ZzClient, a) -> int:
    title, summary, content = read_material(a)
    if not title and not content:
        print("需要 --title / --text / --file 之一", file=sys.stderr)
        return 2
    res = do_classify(c, title, summary, content)
    if a.json:
        out(res)
        return 0 if res.get("kind") else 3
    if not res.get("kind"):
        print("判不准，需要人工指定 kind。候选：")
        for alt in res.get("alternatives") or []:
            print(f"  {alt['kind']:14} {alt['label']:8} {alt['score']:>5}  " +
                  "; ".join(alt["reasons"][:3]))
        return 3
    print(f"业务域  {res['kind']} / {res['label']}   置信 {res['confidence']}  分数 {res['score']}")
    print("理由    " + "; ".join(res["reasons"][:6]))
    if res.get("category"):
        cat = res["category"]
        print(f"分类    {cat['field']}={cat.get('code')} ({cat.get('name')})  scope={cat['scope']}")
    print(f"必填缺口 {res['missing'] or '无'}")
    for w in res.get("warnings") or []:
        print(f"提示    {w}")
    print("\npayload 草稿：")
    print(json.dumps(res.get("payload") or {}, ensure_ascii=False, indent=2))
    return 0


def cmd_publish(c: ZzClient, a) -> int:
    warnings: list[str] = []
    if a.json_file:
        payload = json.loads(Path(a.json_file).read_text(encoding="utf-8"))
        kind = a.kind if a.kind and a.kind != "auto" else (payload.pop("kind", None) or "")
        if not kind:
            print("payload 里没有 kind，且未指定 --kind", file=sys.stderr)
            return 2
    else:
        title, summary, content = read_material(a)
        if not title and not content:
            print("需要 --json / --text / --file 之一", file=sys.stderr)
            return 2
        if a.kind and a.kind != "auto":
            # 指定了 kind 就不再做分类，但仍按该 kind 的 schema 生成草稿
            from classify import local_draft
            payload, warnings = local_draft(title, summary, content, a.kind)
            kind = a.kind
        else:
            res = do_classify(c, title, summary, content)
            if not res.get("kind"):
                print("自动分类失败，请用 --kind 指定。候选：", file=sys.stderr)
                for alt in res.get("alternatives") or []:
                    print(f"  {alt['kind']} {alt['label']} {alt['score']}", file=sys.stderr)
                return 3
            kind, payload = res["kind"], res["payload"]
            warnings += res.get("warnings") or []

    if a.status:
        payload["status"] = a.status
    article_id = a.id or new_id(kind)
    miss = validate(c, kind, payload)
    serrs, swarns = semantic_checks(kind, payload)
    warnings = warnings + swarns
    result = {
        "ok": not (miss or serrs),
        "kind": kind,
        "id": article_id,
        "articleId": f"{kind}_{article_id}",
        "status": payload.get("status"),
        "dryRun": bool(a.dry_run),
        "missing": miss,
        "semanticErrors": serrs,
        "warnings": warnings,
        "payload": payload,
    }
    if miss:
        result["error"] = "必填字段缺失，未写库"
        out(result)
        return 2
    if serrs:
        result["error"] = "字段自相矛盾，未写库：" + "；".join(serrs)
        out(result)
        return 2
    if a.dry_run:
        result["wouldWrite"] = True
        out(result)
        return 0
    token = getattr(a, "client_token", "") or ""
    if token:
        idem = _idem_load()
        cached = idem.get(token)
        if cached and cached.get("op") == "publish":
            replay = dict(cached.get("result") or {})
            replay["idempotentReplay"] = True
            out(replay)
            return 0
    res = c.upsert_article(kind, article_id, payload)
    result["write"] = res
    # 回读确认：写接口返回 ok 不代表字段都落进去了
    try:
        back = c.get_article(kind, article_id)
        result["verify"] = {"title": back.get("title"), "status": back.get("status"),
                            "category": back.get("category") or back.get("sportType")}
        result["url"] = frontend_path(c.base_url, kind, article_id)
    except ZzError as e:
        result["verifyError"] = e.message
    if token:
        idem = _idem_load()
        idem[token] = {"op": "publish", "kind": kind, "id": article_id, "result": result}
        _idem_save(idem)
    out(result)
    return 0


def _split(v: str) -> list[str]:
    return [x.strip() for x in (v or "").split(",") if x.strip()]


def cmd_search(c: ZzClient, a) -> int:
    res = q_search(
        c,
        text=(a.text_opt or a.text or ""),
        kinds=_split(a.kind) or None,
        status=a.status,
        category=_split(a.category),
        featured=_tri(a.featured),
        channel=a.channel,
        since=a.since,
        until=a.until,
        has_image=_tri(a.has_image),
        uncategorized=a.uncategorized,
        price_min=a.price_min,
        price_max=a.price_max,
        sort=a.sort,
        limit=a.limit,
        page=a.page,
        fields=a.fields,
        deep=not a.title_only,
    )
    if a.json:
        out({"ok": True, "data": res})
        return 0 if res["total"] else 3
    if a.format == "json":
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        print_search(res, a.format)
    return 0 if res["total"] else 3


def cmd_stats(c: ZzClient, a) -> int:
    d = q_stats(c, days=a.days)
    if a.json:
        out({"ok": True, "data": d})
        return 0
    print(f"内容总量 {d['articles']} 条 · 近 {d['recentDays']} 天更新 {d['recentlyUpdated']} 条")
    print(f"{'业务域':14}{'名称':10}{'总数':>6}{'已发布':>7}{'草稿':>6}{'有分类/需分类':>14}")
    for k, v in sorted(d["byKind"].items(), key=lambda x: -x[1]["total"]):
        cat = f"{v['withCategory']}/{v['totalWithCatDim']}" if v["totalWithCatDim"] else "-"
        print(f"{k:14}{v['label']:10}{v['total']:>6}{v['published']:>7}{v['draft']:>6}{cat:>14}")
    if d["uncategorizedCount"]:
        print(f"\n有分类维度但未分类 {d['uncategorizedCount']} 条：")
        for x in d["uncategorized"][:10]:
            print(f"  {x['kind']}_{x['id']}  {x['title']}")
    if d.get("assets"):
        print("\n" + "  ".join(f"{k}={v}" for k, v in d["assets"].items()))
    return 0


def cmd_dupes(c: ZzClient, a) -> int:
    title = a.title
    text = ""
    if a.file:
        text = Path(a.file).read_text(encoding="utf-8", errors="ignore")
        if not title:
            first = next((ln.strip() for ln in text.splitlines() if ln.strip()), "")
            title = first.lstrip("#").strip()[:80]
    elif a.text:
        text = a.text
    if not title:
        print("需要 --title 或 --file", file=sys.stderr)
        return 2
    res = find_duplicates(c, title, text, threshold=a.threshold,
                          kinds=_split(a.kind) or None)
    if a.json:
        out({"ok": True, "data": res})
        return 0
    print(f"检索 {res['checked']} 条，相似度 ≥ {res['threshold']} 的疑似重复：{res['count']} 条")
    for d in res["duplicates"]:
        print(f"  {d['similarity']:.2f}  {d['kind']}_{d['id']}  [{d['status']}]  {d['title']}"
              f"  ({d['reason']})")
    if not res["count"]:
        print("  未发现重复，可安全发布")
    return 0


def cmd_list(c: ZzClient, a) -> int:
    """向后兼容入口：等价于 `search <kind>`，但把 all 语义翻成不过滤状态。"""
    res = q_search(c, text=a.kw, kinds=[a.kind], status="" if a.all else "published",
                   limit=a.limit, page=a.page, fields=a.fields, deep=True)
    if a.json:
        out({"ok": True, "data": res["items"], "total": res["total"]})
    else:
        print_search(res, a.format)
    return 0


def _ref_args(c: ZzClient, a) -> tuple[str, str]:
    """`get course 12` / `get course_12` / `get 12` 都接受。

    只给 id 时跨域反查 kind（发布回执、列表里拿到的 `_articleId` 可直接黏过来）。
    """
    refs = list(getattr(a, "refs", []) or [])
    if len(refs) >= 2:
        return refs[0], refs[1]
    if not refs:
        raise ZzError(400, "缺少内容引用")
    return resolve_ref(c, refs[0], "")


def cmd_get(c: ZzClient, a) -> int:
    kind, ident = _ref_args(c, a)
    data = c.get_article(kind, ident)
    out({"ok": True, "data": data, "kind": kind, "id": ident})
    return 0


def cmd_delete(c: ZzClient, a) -> int:
    if not a.yes:
        print("删除不可逆，请加 --yes", file=sys.stderr)
        return 2
    refs = list(a.refs)
    if len(refs) >= 2:
        kind, ident = refs[0], refs[1]
    else:
        kind, ident = resolve_ref(c, refs[0], "")
    res = c.delete_article(kind, ident)
    out({"ok": True, "data": res, "deleted": f"{kind}_{ident}"})
    return 0


def cmd_patch(c: ZzClient, a) -> int:
    changes = json.loads(a.changes) if a.changes else {}
    if not changes:
        print("需要 --changes JSON 对象", file=sys.stderr)
        return 2
    kind, ident = _ref_args(c, a)
    idem = _idem_load()
    if a.client_token:
        cached = idem.get(a.client_token)
        if cached and cached.get("kind") == kind and cached.get("id") == ident:
            res = dict(cached.get("result") or {})
            res["idempotentReplay"] = True
            out(res)
            return 0
    if a.dry_run:
        out({"ok": True, "kind": kind, "id": ident, "changes": changes,
             "wouldWrite": True, "dryRun": True})
        return 0
    before = c.get_article(kind, ident)
    # 局部更新也要做跨字段校验：单看 changes 看不出 startAt/endAt 谁大，
    # 必须先和现有值合并成「改完之后的样子」再校验。
    merged = dict(before)
    merged.update(changes)
    serrs, swarns = semantic_checks(kind, merged)
    if serrs:
        out({"ok": False, "kind": kind, "id": ident, "changes": changes,
             "semanticErrors": serrs,
             "error": "改完后字段自相矛盾，未写库：" + "；".join(serrs)})
        return 2
    res = c.patch_article(kind, ident, changes)
    back = c.get_article(kind, ident)
    result = {
        "ok": True, "kind": kind, "id": ident, "changes": changes,
        "before": {k: before.get(k) for k in changes if k in before},
        "verify": {k: back.get(k) for k in changes}, "write": res,
    }
    if swarns:
        result["warnings"] = swarns
    if a.client_token:
        idem[a.client_token] = {"kind": kind, "id": ident, "result": result}
        _idem_save(idem)
    out(result)
    return 0


def cmd_upload(c: ZzClient, a) -> int:
    p = str(a.file_path or "").strip()
    if not p:
        print("需要文件路径", file=sys.stderr)
        return 2
    if a.dry_run:
        from pathlib import Path as _P
        ok_ = _P(p).is_file()
        out({"ok": ok_, "file": p, "wouldWrite": True, "dryRun": True,
             "error": "" if ok_ else "文件不存在"})
        return 0 if ok_ else 2
    item = c.upload_file(p)
    result = {"ok": True, "file": p, "upload": item}
    if getattr(a, "refs", None):
        kind, ident = _ref_args(c, a)
        field = a.field or "cover"
        res = c.patch_article(kind, ident, {field: item.get("url") or ""})
        result["patch"] = res
        result["kind"] = kind
        result["id"] = ident
        result["field"] = field
    out(result)
    return 0


def cmd_prepare(c: ZzClient, a) -> int:
    """只出草稿不写库：定域 → 抽字段 → 校验必填 → 查重，结果给人/Agent 过目。"""
    title, summary, content = read_material(a)
    if not title and not content:
        print("需要 --title / --text / --file 之一", file=sys.stderr)
        return 2
    dupes = None
    if not a.no_dupes and title:
        try:
            dupes = find_duplicates(c, title, content or summary)
        except ZzError:
            dupes = None

    if a.kind and a.kind != "auto":
        from classify import local_draft
        payload, warns = local_draft(title, summary, content, a.kind)
        payload["status"] = a.status
        res = {"kind": a.kind, "payload": payload, "status": a.status,
               "missing": validate(c, a.kind, payload), "warnings": warns}
    else:
        res = do_classify(c, title, summary, content)
        if not res.get("kind"):
            if dupes:
                res["duplicates"] = dupes["duplicates"][:3]
            if a.json:
                out(res)
            else:
                print("判不准，需要人工指定 --kind。候选：")
                for alt in res.get("alternatives") or []:
                    print(f"  {alt['kind']:14} {alt['label']:8} {alt['score']:>5}  " +
                          "; ".join(alt["reasons"][:3]))
            return 3
        res["payload"]["status"] = a.status
        res["status"] = a.status
        res["missing"] = validate(c, res["kind"], res["payload"])

    serrs, swarns = semantic_checks(res["kind"], res["payload"])
    res["semanticErrors"] = serrs
    res["warnings"] = list(res.get("warnings") or []) + swarns

    if dupes:
        res["duplicates"] = dupes["duplicates"][:3]
        if dupes.get("count"):
            res["warnings"] = list(res.get("warnings") or []) + [
                f"发现 {dupes['count']} 条疑似重复，发布前请确认是否覆盖已有内容"]
    res["wouldWrite"] = False

    if a.json:
        out(res)
        return 0
    print(f"业务域  {res['kind']}   状态 {a.status}   必填缺口 {res['missing'] or '无'}")
    if res.get("semanticErrors"):
        print("冲突    " + "；".join(res["semanticErrors"]))
    if res.get("confidence") is not None:
        print(f"置信    {res['confidence']}   " + "; ".join((res.get("reasons") or [])[:4]))
    if res.get("category"):
        cat = res["category"]
        print(f"分类    {cat.get('field')}={cat.get('code')} ({cat.get('name')})")
    for w in res.get("warnings") or []:
        print(f"提示    {w}")
    for d in res.get("duplicates") or []:
        print(f"疑似重复 {d.get('kind')}_{d.get('id')}  {d.get('title')}  相似度 {d.get('score')}")
    print("\npayload 草稿（未写库）：")
    print(json.dumps(res.get("payload") or {}, ensure_ascii=False, indent=2))
    return 0


def _set_status_cli(c: ZzClient, a, status: str) -> int:
    kind, ident = _ref_args(c, a)
    before = c.get_article(kind, ident)
    prev = str(before.get("status") or "")
    res = {"ok": True, "kind": kind, "id": ident, "from": prev, "to": status}
    if prev == status:
        res["unchanged"] = True
        out(res)
        return 0
    if a.dry_run:
        res["wouldWrite"] = True
        out(res)
        return 0
    res["write"] = c.patch_article(kind, ident, {"status": status})
    back = c.get_article(kind, ident)
    res["verify"] = {"status": back.get("status")}
    res["url"] = frontend_path(c.base_url, kind, ident)
    out(res)
    return 0


def cmd_pub(c: ZzClient, a) -> int:
    """上线：status → published，只改状态不动正文。"""
    return _set_status_cli(c, a, "published")


def cmd_unpub(c: ZzClient, a) -> int:
    """下线回草稿：status → draft，内容不删。"""
    return _set_status_cli(c, a, "draft")


def cmd_bulk(c: ZzClient, a) -> int:
    """批量：改状态或删除，逐条独立处理并汇总。"""
    refs: list[str] = []
    for r in a.refs or []:
        refs += _split(r)
    if not refs:
        print("需要至少一个内容引用", file=sys.stderr)
        return 2
    if a.delete and not a.yes:
        print("批量删除不可逆，请加 --yes", file=sys.stderr)
        return 2
    if not a.delete and not a.status:
        print("需要 --status published|draft，或 --delete --yes", file=sys.stderr)
        return 2

    results: list[dict] = []
    ok_n = fail_n = 0
    for r in refs:
        try:
            kind, ident = resolve_ref(c, r, a.kind or "")
            if a.delete:
                c.delete_article(kind, ident)
                results.append({"ref": r, "deleted": f"{kind}_{ident}"})
            else:
                before = c.get_article(kind, ident)
                prev = str(before.get("status") or "")
                if prev == a.status:
                    results.append({"ref": r, "unchanged": True, "status": prev})
                elif a.dry_run:
                    results.append({"ref": r, "wouldWrite": True,
                                    "from": prev, "to": a.status})
                else:
                    c.patch_article(kind, ident, {"status": a.status})
                    back = c.get_article(kind, ident)
                    results.append({"ref": r, "from": prev, "to": back.get("status")})
            ok_n += 1
        except Exception as e:  # noqa: BLE001 —— 单条失败不影响其余
            results.append({"ref": r, "error": f"{type(e).__name__}: {e}"})
            fail_n += 1
    out({"ok": fail_n == 0, "requested": len(refs), "succeeded": ok_n,
         "failed": fail_n, "dryRun": bool(a.dry_run), "items": results})
    return 0 if fail_n == 0 else 1


def _idem_path():
    import os
    p = os.environ.get("ZZTY_IDEMPOTENCY_CACHE")
    return Path(p) if p else Path.home() / ".config" / "zztycli" / "idempotency.json"


def _idem_load() -> dict:
    try:
        p = _idem_path()
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    except Exception:
        return {}


def _idem_save(idem: dict) -> None:
    try:
        p = _idem_path()
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(idem, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception:
        pass


def cmd_raw(c: ZzClient, a) -> int:
    data = json.loads(a.data) if a.data else None
    out({"ok": True, "data": c.raw(a.method, a.path, data)})
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="zzcli", description="zzty 内容发布 CLI（分类 → 校验 → 发布）")
    p.add_argument("--base-url", default=None)
    sub = p.add_subparsers(dest="cmd", required=True)

    def add(name, fn, help_):
        sp = sub.add_parser(name, help=help_)
        sp.set_defaults(fn=fn)
        return sp

    sp = add("whoami", cmd_whoami, "查看后端与凭据状态")
    sp.add_argument("--json", action="store_true")

    sp = add("kinds", cmd_kinds, "列出业务域及其字段数")
    sp.add_argument("--json", action="store_true")

    sp = add("schema", cmd_schema, "查看字段契约")
    sp.add_argument("kind", nargs="?")
    sp.add_argument("--all", action="store_true", help="显示全部字段（默认只显示必填与主要分组）")
    sp.add_argument("--json", action="store_true")

    sp = add("dict", cmd_dict, "查看字典目录 / 字典项")
    sp.add_argument("code", nargs="?")
    sp.add_argument("--json", action="store_true")

    sp = add("cats", cmd_cats, "查看某个分类维度的候选项")
    sp.add_argument("scope")
    sp.add_argument("--json", action="store_true")

    for name, fn, desc in (("classify", cmd_classify, "判定业务域并生成草稿"),
                           ("publish", cmd_publish, "校验并发布（默认草稿）")):
        sp = add(name, fn, desc)
        sp.add_argument("--title", default="")
        sp.add_argument("--summary", default="")
        sp.add_argument("--text", default="")
        sp.add_argument("--file", default="")
        sp.add_argument("--json", action="store_true")
        if name == "publish":
            sp.add_argument("--kind", default="auto", help="auto 或具体 kind")
            sp.add_argument("--json-file", dest="json_file", default="", help="直接给结构化 payload")
            sp.add_argument("--id", default="")
            sp.add_argument("--status", default="", choices=["", "draft", "published"])
            sp.add_argument("--dry-run", action="store_true")
            sp.add_argument("--client-token", dest="client_token", default="", help="幂等键，安全重试")

    sp = add("search", cmd_search, "跨域检索（关键词 / 分类 / 状态 / 时间 / 分页）")
    sp.add_argument("text", nargs="?", default="", help="关键词，可空格分隔多个词（AND）")
    sp.add_argument("--text", dest="text_opt", default="", help="关键词（等价写法）")
    sp.add_argument("--kind", default="", help="业务域，逗号分隔，留空=全部 12 个")
    sp.add_argument("--status", default="", choices=["", "published", "draft"])
    sp.add_argument("--category", default="", help="分类 code，支持 scope:code，逗号分隔")
    sp.add_argument("--featured", default="", help="true / false / 留空=不限")
    sp.add_argument("--channel", default="")
    sp.add_argument("--since", default="", help="更新时间 >= YYYY-MM-DD")
    sp.add_argument("--until", default="", help="更新时间 <= YYYY-MM-DD")
    sp.add_argument("--has-image", dest="has_image", default="")
    sp.add_argument("--uncategorized", action="store_true", help="只看该域有分类维度却未分类的")
    sp.add_argument("--price-min", dest="price_min", type=float, default=None)
    sp.add_argument("--price-max", dest="price_max", type=float, default=None)
    sp.add_argument("--sort", default="", choices=[""] + list(SORTS))
    sp.add_argument("--limit", type=int, default=20)
    sp.add_argument("--page", type=int, default=1)
    sp.add_argument("--fields", default="slim", help="slim / full / 逗号分隔字段名")
    sp.add_argument("--title-only", dest="title_only", action="store_true",
                    help="只搜标题与摘要，不扫正文（更快）")
    sp.add_argument("--format", default="table", choices=["table", "md", "csv", "json"])
    sp.add_argument("--json", action="store_true", help="输出完整 JSON（含 total/pages/diagnostics）")

    sp = add("list", cmd_list, "列出某个业务域（search 的兼容入口）")
    sp.add_argument("kind")
    sp.add_argument("--kw", default="", help="标题/摘要关键词")
    sp.add_argument("--limit", type=int, default=20)
    sp.add_argument("--page", type=int, default=1)
    sp.add_argument("--all", action="store_true", help="含草稿（默认只看已发布）")
    sp.add_argument("--fields", default="slim")
    sp.add_argument("--format", default="table", choices=["table", "md", "csv"])
    sp.add_argument("--json", action="store_true")

    sp = add("stats", cmd_stats, "内容盘面：各域数量 / 状态 / 分类缺口")
    sp.add_argument("--days", type=int, default=30, help="近期更新统计窗口，默认 30 天")
    sp.add_argument("--json", action="store_true")

    sp = add("dupes", cmd_dupes, "发布前查重：标题相似 / 正文重合")
    sp.add_argument("--title", default="")
    sp.add_argument("--text", default="")
    sp.add_argument("--file", default="")
    sp.add_argument("--kind", default="", help="只在这些域里查，逗号分隔")
    sp.add_argument("--threshold", type=float, default=0.62)
    sp.add_argument("--json", action="store_true")

    sp = add("get", cmd_get, "读取单条内容（course 12 / course_12 / 12 均可）")
    sp.add_argument("refs", nargs="+")

    sp = add("delete", cmd_delete, "删除单条内容（引用同上，需 --yes）")
    sp.add_argument("refs", nargs="+")
    sp.add_argument("--yes", action="store_true")

    sp = add("patch", cmd_patch, "局部更新：只改传入字段，其余保持原值（支持 --client-token 幂等）")
    sp.add_argument("refs", nargs="+", help="内容引用：course_12 / course 12 / 12")
    sp.add_argument("--changes", required=True, help='JSON 对象，如 \'{"title":"新标题"}\'')
    sp.add_argument("--client-token", dest="client_token", default="", help="幂等键")
    sp.add_argument("--dry-run", action="store_true")

    sp = add("upload", cmd_upload, "上传本地图片/视频，可顺带挂到内容字段")
    sp.add_argument("file_path", help="本地文件路径")
    sp.add_argument("refs", nargs="*", help="可选内容引用，给定时挂载")
    sp.add_argument("--field", default="cover", help="挂载字段，默认 cover；图集用 gallery")
    sp.add_argument("--dry-run", action="store_true")

    sp = add("prepare", cmd_prepare, "只出草稿不写库：定域 + 校验 + 查重")
    sp.add_argument("--title", default="")
    sp.add_argument("--summary", default="")
    sp.add_argument("--text", default="")
    sp.add_argument("--file", default="")
    sp.add_argument("--kind", default="auto", help="auto 或具体 kind")
    sp.add_argument("--status", default="draft", choices=["draft", "published"])
    sp.add_argument("--no-dupes", dest="no_dupes", action="store_true", help="跳过查重")
    sp.add_argument("--json", action="store_true")

    for name, fn, desc in (("pub", cmd_pub, "上线：status → published（只改状态）"),
                           ("unpub", cmd_unpub, "下线回草稿：status → draft（不删内容）")):
        sp = add(name, fn, desc)
        sp.add_argument("refs", nargs="+", help="内容引用：course_12 / course 12 / 12")
        sp.add_argument("--dry-run", action="store_true")

    sp = add("bulk", cmd_bulk, "批量改状态 / 批量删除（逐条独立，失败不影响其余）")
    sp.add_argument("refs", nargs="+", help="内容引用，可用逗号分隔多个")
    sp.add_argument("--status", default="", choices=["", "published", "draft"])
    sp.add_argument("--kind", default="", help="统一业务域，引用自带 kind 时可省略")
    sp.add_argument("--delete", action="store_true", help="批量删除（需 --yes）")
    sp.add_argument("--yes", action="store_true")
    sp.add_argument("--dry-run", action="store_true")

    sp = add("raw", cmd_raw, "逃生舱：调用任意 /zb/api/v2 路径")
    sp.add_argument("method")
    sp.add_argument("path")
    sp.add_argument("--data", default="")

    a = p.parse_args(argv)
    try:
        c = ZzClient(base_url=a.base_url)
        return a.fn(c, a)
    except ZzError as e:
        out({"ok": False, "status": e.status, "error": e.message})
        return 1
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
