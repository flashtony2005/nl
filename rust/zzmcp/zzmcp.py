#!/usr/bin/env python3
"""zzmcp —— zzty 内容发布 MCP server（stdio，零第三方依赖）。

给 AI 客户端（WorkBuddy / Claude Desktop / Cursor…）用的最小工具集：
**判断这条素材属于哪个业务域 → 生成合规草稿 → 发布 → 回读确认**。

为什么手写协议而不用 `mcp` 包：
- 系统 Python 没装 mcp，装一套 venv 会让「换个客户端就起不来」；
- 只用到 initialize / tools/list / tools/call / ping 四个方法，几十行就能覆盖；
- 少一层依赖，也少一处和客户端版本对不上的地方。

线协议：JSON-RPC 2.0，**按行分隔**（每行一条消息），stdout 只写协议，
所有日志走 stderr —— 往 stdout 打一个 print 就会让客户端解析失败。

配置片段见 mcp.example.json；写入客户端配置需用户确认。
"""
from __future__ import annotations

import json
import sys
import traceback
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from classify import classify  # noqa: E402
from zzcli import do_classify, frontend_path, new_id, semantic_checks, validate  # noqa: E402
from zzclient import ZzClient, ZzError  # noqa: E402
from zzquery import find_duplicates as q_duplicates  # noqa: E402
from zzquery import resolve_ref  # noqa: E402
from zzquery import search as q_search  # noqa: E402
from zzquery import stats as q_stats  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

SERVER_NAME = "zzty-cms"
SERVER_VERSION = "1.0.0"
PROTOCOL = "2024-11-05"

_client: ZzClient | None = None


def client() -> ZzClient:
    global _client
    if _client is None:
        _client = ZzClient()
    return _client


def _ok(data) -> dict:
    return {"ok": True, "data": data}


def _fail(msg: str, status: int = -1) -> dict:
    return {"ok": False, "status": status, "error": msg}


def guard(fn, *args, **kwargs) -> dict:
    """把实现函数包成工具回执：成功套 _ok，异常转 _fail（不把栈抛给客户端）。

    新增工具一律用它，省掉每个函数里重复的 try/except。
    """
    try:
        return _ok(fn(*args, **kwargs))
    except ZzError as e:
        return _fail(e.message, e.status)
    except Exception as e:  # noqa: BLE001 —— 工具不能把栈抛给客户端
        return _fail(f"{type(e).__name__}: {e}")


# ── 工具实现 ───────────────────────────────────────────────────────────────
def t_whoami() -> dict:
    c = client()
    h = c.health()
    return _ok({
        "baseUrl": c.base_url,
        "auth": "admin-token" if c.admin_token else f"jwt({c.username})",
        "backend": h.get("backend"),
        "schemaVersion": h.get("schema_version"),
        "kinds": h.get("kinds"),
    })


def t_list_kinds() -> dict:
    c = client()
    schema = c.schema_merged()
    return _ok([
        {"kind": k["kind"], "label": k.get("label"), "fields": len(k.get("fields") or []),
         "hint": k.get("hint")}
        for k in schema.get("kinds") or []
    ])


def t_get_schema(kind: str | None = None) -> dict:
    c = client()
    if not kind:
        return t_list_kinds()
    d = c.schema(kind) or {}
    fields = []
    for f in d.get("fields") or []:
        fields.append({
            "key": f["key"],
            "label": f.get("label"),
            "widget": f.get("widget"),
            "required": bool(f.get("required")),
            "store": f.get("store"),
            "optionsRef": f.get("optionsRef"),
            "desc": f.get("desc"),
        })
    return _ok({"kind": kind, "label": d.get("label"), "hint": d.get("hint"),
                "fields": fields})


def t_list_categories(scope: str) -> dict:
    c = client()
    rows = c.categories(scope, all_=True)
    return _ok([{"code": r.get("code"), "name": r.get("name")} for r in rows])


def t_classify(title: str, content: str = "", summary: str = "") -> dict:
    r = do_classify(client(), title, summary, content)
    return _ok(r)


def t_prepare(title: str, content: str = "", summary: str = "",
              kind: str = "", status: str = "draft",
              check_duplicates: bool = True) -> dict:
    c = client()
    dupes = None
    if check_duplicates and title:
        try:
            dupes = q_duplicates(c, title, content or summary)
        except ZzError:
            dupes = None
    if kind and kind != "auto":
        from classify import local_draft
        payload, warns = local_draft(title, summary, content, kind)
        miss = validate(c, kind, payload)
        serrs, swarns = semantic_checks(kind, payload)
        out = {"kind": kind, "payload": payload, "missing": miss,
               "semanticErrors": serrs, "warnings": warns + swarns, "status": status}
        if dupes:
            out["duplicates"] = dupes["duplicates"][:3]
        return _ok(out)
    r = do_classify(c, title, summary, content)
    if not r.get("kind"):
        if dupes:
            r["duplicates"] = dupes["duplicates"][:3]
        return _ok(r)
    payload = r["payload"]
    payload["status"] = status
    serrs, swarns = semantic_checks(r["kind"], payload)
    out = {"kind": r["kind"], "label": r.get("label"),
           "confidence": r.get("confidence"), "reasons": r.get("reasons"),
           "category": r.get("category"), "categoryOptions": r.get("categoryOptions"),
           "payload": payload, "missing": validate(c, r["kind"], payload),
           "semanticErrors": serrs,
           "warnings": list(r.get("warnings") or []) + swarns}
    if dupes:
        out["duplicates"] = dupes["duplicates"][:3]
        if dupes["count"]:
            warns = list(out.get("warnings") or [])
            warns.append(f"发现 {dupes['count']} 条疑似重复，发布前请确认是否覆盖已有内容")
            out["warnings"] = warns
    return _ok(out)


def t_publish(payload: dict | None = None, kind: str = "", title: str = "",
              content: str = "", summary: str = "", article_id: str = "",
              status: str = "", dry_run: bool = False, client_token: str = "") -> dict:
    """发布。payload 优先；否则用 title/content 走自动分类生成草稿。"""
    c = client()
    warns: list[str] = []
    if client_token:
        idem = _idem_load()
        cached = idem.get(client_token)
        if cached and cached.get("op") == "publish":
            out = dict(cached.get("result") or {})
            out["idempotentReplay"] = True
            return _ok(out)
    if payload:
        data = dict(payload)
        kind = kind or data.pop("kind", "") or ""
        if not kind:
            return _fail("payload 里没有 kind，且未指定 kind")
    else:
        prep = t_prepare(title, content, summary, kind, status or "draft")
        if not prep.get("ok"):
            return prep
        d = prep["data"]
        if not d.get("kind"):
            return _ok(d)  # 判不准，原样返回候选让 AI 决定
        kind = d["kind"]
        data = d["payload"]
        warns += d.get("warnings") or []
    if status:
        data["status"] = status
    data.setdefault("status", "draft")
    aid = article_id or new_id(kind)
    miss = validate(c, kind, data)
    serrs, swarns = semantic_checks(kind, data)
    out = {
        "kind": kind, "articleId": f"{kind}_{aid}", "id": aid,
        "status": data.get("status"), "dryRun": bool(dry_run),
        "missing": miss, "semanticErrors": serrs,
        "warnings": warns + swarns, "payload": data,
    }
    if miss:
        out["error"] = "必填字段缺失，未写库"
        return {"ok": False, "data": out, "status": 400}
    if serrs:
        out["error"] = "字段自相矛盾，未写库：" + "；".join(serrs)
        return {"ok": False, "data": out, "status": 400}
    if dry_run:
        out["wouldWrite"] = True
        return _ok(out)
    res = c.upsert_article(kind, aid, data)
    out["write"] = res
    back = c.get_article(kind, aid)
    out["verify"] = {"title": back.get("title"), "status": back.get("status"),
                     "featuredImage": back.get("cover"), "summary": back.get("summary")}
    out["url"] = frontend_path(c.base_url, kind, aid)
    if res.get("droppedFields"):
        out["warnings"].append("以下字段被后端丢弃：" + ", ".join(res["droppedFields"]))
    if client_token:
        idem = _idem_load()
        idem[client_token] = {"op": "publish", "kind": kind, "articleId": aid, "result": out}
        _idem_save(idem)
    return _ok(out)


def _as_list(v) -> list[str]:
    """MCP 客户端可能传字符串也可能传数组，统一成 list[str]。"""
    if not v:
        return []
    if isinstance(v, str):
        return [x.strip() for x in v.split(",") if x.strip()]
    return [str(x).strip() for x in v if str(x).strip()]


def t_search(text: str = "", kinds=None, status: str = "", category=None,
             featured: bool | None = None, channel: str = "", since: str = "",
             until: str = "", has_image: bool | None = None,
             uncategorized: bool = False, price_min: float | None = None,
             price_max: float | None = None, limit: int = 20, page: int = 1,
             sort: str = "", fields: str = "slim", deep: bool = True,
             title_only: bool = False) -> dict:
    """跨域检索。比 zz_list 强：全文 + 分类 + 状态 + 时间 + 价格 + 配图 + 分页。"""
    return _ok(q_search(
        client(),
        text=text or "",
        kinds=_as_list(kinds) or None,
        status=status or "",
        category=_as_list(category),
        featured=featured,
        channel=channel or "",
        since=since or "",
        until=until or "",
        has_image=has_image,
        uncategorized=bool(uncategorized),
        price_min=price_min,
        price_max=price_max,
        sort=sort or "",
        limit=limit or 20,
        page=page or 1,
        fields=fields or "slim",
        deep=deep and not title_only,
    ))


def t_stats(days: int = 30) -> dict:
    return _ok(q_stats(client(), days=days or 30))


def t_check_duplicate(title: str, content: str = "",
                      threshold: float = 0.62) -> dict:
    return _ok(q_duplicates(client(), title, content, threshold=threshold or 0.62))


def t_list(kind: str, limit: int = 20, status: str = "", keyword: str = "",
           page: int = 1) -> dict:
    """某业务域的内容清单。status 留空=全部（含草稿），published/draft 精确过滤。"""
    return _ok(q_search(
        client(), text=keyword or "", kinds=[kind], status=status or "",
        limit=limit or 20, page=page or 1,
    ))


def t_get(kind: str = "", article_id: str = "") -> dict:
    """读单条。article_id 支持 `course_12` / `course:12` / 纯 id，纯 id 时跨域反查。"""
    c = client()
    k, ident = resolve_ref(c, article_id, kind or "")
    art = c.get_article(k, ident)
    art["kind"] = k
    art["id"] = ident
    return _ok(art)


def t_delete(kind: str = "", article_id: str = "", confirm: bool = False) -> dict:
    if not confirm:
        return _fail("删除不可逆，需 confirm=true", 400)
    c = client()
    k, ident = resolve_ref(c, article_id, kind or "")
    return _ok({"kind": k, "id": ident, "result": c.delete_article(k, ident)})


def t_patch(article_id: str, changes: dict, kind: str = "",
            client_token: str = "", dry_run: bool = False) -> dict:
    """局部更新：只写传入字段，其余（含 ext_json 未提及键与分类）保持原值。

    client_token 提供幂等：同一 token 重复调用直接返回首次结果，不重复写库。
    """
    c = client()
    aid = str(article_id or "").strip()
    if not aid:
        return _fail("article_id 必填")
    if not isinstance(changes, dict) or not changes:
        return _fail("changes 必填且必须是非空对象")
    try:
        k, ident = resolve_ref(c, aid, kind or "")
    except Exception as e:
        return _fail(f"无法解析内容引用：{e}")
    if not k or not ident:
        return _fail("无法确定 kind，请显式传 kind")

    idem = _idem_load()
    if client_token:
        cached = idem.get(client_token)
        if cached and cached.get("kind") == k and cached.get("articleId") == ident:
            out = dict(cached.get("result") or {})
            out["idempotentReplay"] = True
            return _ok(out)

    before = c.get_article(k, ident)
    out = {
        "kind": k, "articleId": f"{k}_{ident}", "id": ident,
        "changes": changes, "dryRun": bool(dry_run),
        "before": {x: before.get(x) for x in changes if x in before},
    }
    # 局部更新必须按「改完之后的样子」校验：只看 changes 看不出 startAt/endAt 谁大
    merged = dict(before)
    merged.update(changes)
    serrs, swarns = semantic_checks(k, merged)
    if serrs:
        out["semanticErrors"] = serrs
        out["error"] = "改完后字段自相矛盾，未写库：" + "；".join(serrs)
        return {"ok": False, "data": out, "status": 400}
    if swarns:
        out["warnings"] = swarns
    if dry_run:
        out["wouldWrite"] = True
        return _ok(out)
    res = c.patch_article(k, ident, changes)
    out["write"] = res
    back = c.get_article(k, ident)
    out["verify"] = {x: back.get(x) for x in changes}
    out["url"] = frontend_path(c.base_url, k, ident)
    if client_token:
        idem[client_token] = {"kind": k, "articleId": ident, "result": out}
        _idem_save(idem)
    return _ok(out)


def _idem_path() -> Path:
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


def t_upload(file_path: str, kind: str = "image", attach_to: str = "",
             field: str = "cover", article_id: str = "", dry_run: bool = False) -> dict:
    """上传本地图片/视频到 /api/upload，可顺带挂到某条内容的字段上。

    attach_to 为空时只上传并返回 URL；给定时会用 zz_patch 把 URL 写入该字段。
    """
    c = client()
    p = str(file_path or "").strip()
    if not p:
        return _fail("file_path 必填（本地文件路径）")
    out: dict = {"file": p, "kind": kind, "dryRun": bool(dry_run)}
    if dry_run:
        out["wouldWrite"] = True
        return _ok(out)
    item = c.upload_file(p)
    out["upload"] = item
    url = item.get("url") or ""
    if attach_to:
        ref = str(article_id or attach_to).strip()
        try:
            k, ident = resolve_ref(c, ref, kind or "")
        except Exception:
            k, ident = "", ""
        if not k or not ident:
            out["warning"] = "无法确定 kind，已上传但未挂载；请用 zz_patch 手动写入"
            return _ok(out)
        patch_data = {field: url}
        res = c.patch_article(k, ident, patch_data)
        out["patch"] = res
        out["kind"] = k
        out["id"] = ident
        out["url"] = frontend_path(c.base_url, k, ident)
    return _ok(out)


def _set_status(c: ZzClient, ref: str, kind: str, status: str,
                dry_run: bool = False) -> dict:
    """状态切换的唯一实现：只 PATCH status，绝不整对象回写。

    状态已经是目标值时直接返回 unchanged，不产生无意义的写库与审计噪音。
    """
    r = str(ref or "").strip()
    if not r:
        raise ZzError(400, "article_id 必填")
    k, ident = resolve_ref(c, r, kind or "")
    before = c.get_article(k, ident)
    prev = str(before.get("status") or "")
    out = {
        "kind": k, "articleId": f"{k}_{ident}", "id": ident,
        "from": prev, "to": status, "dryRun": bool(dry_run),
    }
    if prev == status:
        out["unchanged"] = True
        out["url"] = frontend_path(c.base_url, k, ident)
        return out
    if dry_run:
        out["wouldWrite"] = True
        return out
    out["write"] = c.patch_article(k, ident, {"status": status})
    back = c.get_article(k, ident)
    out["verify"] = {"status": back.get("status")}
    out["url"] = frontend_path(c.base_url, k, ident)
    return out


def _refs_list(refs) -> list[str]:
    """批量入参统一成 list[str]：接受数组，也接受逗号/空格分隔的字符串。"""
    if not refs:
        return []
    if isinstance(refs, str):
        return [x for x in refs.replace(",", " ").split() if x]
    return [str(x).strip() for x in refs if str(x).strip()]


def t_publish_now(article_id: str, kind: str = "", dry_run: bool = False) -> dict:
    """把草稿推上线：status → published。只改状态，不动正文。"""
    return guard(_set_status, client(), article_id, kind, "published", dry_run)


def t_unpublish(article_id: str, kind: str = "", dry_run: bool = False) -> dict:
    """下线回草稿：status → draft。前台随即不可见，内容不删。"""
    return guard(_set_status, client(), article_id, kind, "draft", dry_run)


def t_bulk_status(refs, status: str, kind: str = "", dry_run: bool = False) -> dict:
    """批量改状态。逐条独立处理，单条失败不中断整批，最后给成功/失败汇总。"""
    items = _refs_list(refs)
    if not items:
        return _fail("refs 必填：内容引用列表，或逗号分隔的字符串")
    if status not in ("published", "draft"):
        return _fail("status 只能是 published 或 draft")
    c = client()
    results: list[dict] = []
    ok_n = fail_n = 0
    for r in items:
        try:
            results.append(_set_status(c, r, kind, status, dry_run))
            ok_n += 1
        except Exception as e:  # noqa: BLE001 —— 单条失败要继续跑完其余
            results.append({"ref": r, "error": f"{type(e).__name__}: {e}"})
            fail_n += 1
    return _ok({
        "status": status, "requested": len(items), "succeeded": ok_n,
        "failed": fail_n, "dryRun": bool(dry_run), "items": results,
    })


def t_bulk_delete(refs, confirm: bool = False, kind: str = "") -> dict:
    """批量删除（不可逆，必须 confirm=true）。单条失败不影响其余。"""
    if not confirm:
        return _fail("批量删除不可逆，需 confirm=true", 400)
    items = _refs_list(refs)
    if not items:
        return _fail("refs 必填：内容引用列表")
    c = client()
    results: list[dict] = []
    ok_n = fail_n = 0
    for r in items:
        try:
            k, ident = resolve_ref(c, r, kind or "")
            c.delete_article(k, ident)
            results.append({"ref": r, "deleted": f"{k}_{ident}"})
            ok_n += 1
        except Exception as e:  # noqa: BLE001
            results.append({"ref": r, "error": f"{type(e).__name__}: {e}"})
            fail_n += 1
    return _ok({"requested": len(items), "deleted": ok_n,
                "failed": fail_n, "items": results})


def t_bulk_publish(items, dry_run: bool = False) -> dict:
    """批量发布：items 为 payload 数组，每项自带 kind（或用 kind 统一指定）。

    逐条走与 zz_publish 相同的校验/写库路径，单条缺必填只记失败、不影响其余。
    """
    if not isinstance(items, list) or not items:
        return _fail("items 必填且必须是 payload 数组")
    results: list[dict] = []
    ok_n = fail_n = 0
    for i, it in enumerate(items):
        if not isinstance(it, dict):
            results.append({"index": i, "error": "item 必须是对象"})
            fail_n += 1
            continue
        item = dict(it)
        kind = str(item.pop("kind", "") or "")
        payload = item.pop("payload", None)
        if not isinstance(payload, dict):
            payload = item
        if not payload.get("title"):
            # 没有标题就无法定域，t_publish 会走自动分类并「成功」返回空草稿，
            # 在批量场景里必须当失败处理，否则汇总数字会骗人。
            results.append({"index": i, "ok": False, "error": "缺少 title（或 payload 为空）"})
            fail_n += 1
            continue
        one = t_publish(payload=payload, kind=kind, dry_run=dry_run)
        d = one.get("data") or {}
        if one.get("ok") and d.get("articleId"):
            ok_n += 1
            results.append({"index": i, "ok": True, "articleId": d.get("articleId"),
                            "status": d.get("status"), "url": d.get("url")})
        else:
            fail_n += 1
            results.append({"index": i, "ok": False,
                            "error": one.get("error") or d.get("error") or "未能写入",
                            "missing": d.get("missing")})
    return _ok({"requested": len(items), "succeeded": ok_n,
                "failed": fail_n, "dryRun": bool(dry_run), "items": results})


def t_raw(method: str, path: str, payload: dict | None = None) -> dict:
    return _ok(client().raw(method, path, payload))


# ── 工具清单（name → 描述 / schema / 函数）────────────────────────────────
TOOLS: dict[str, dict] = {
    "zz_whoami": {
        "desc": "确认后端地址、凭据模式、schema 版本与可用业务域数。首次调用建议先跑它。",
        "schema": {"type": "object", "properties": {}},
        "fn": t_whoami,
    },
    "zz_list_kinds": {
        "desc": "列出 12 个业务域（kind）及各自的字段数与用途说明。做分类前可先看这个建立映射。",
        "schema": {"type": "object", "properties": {}},
        "fn": t_list_kinds,
    },
    "zz_get_schema": {
        "desc": "取某个业务域的字段契约（key/label/必填/控件/字典来源/说明）。写 payload 前用它核对字段名。",
        "schema": {
            "type": "object",
            "properties": {"kind": {"type": "string", "description": "业务域，如 course / venue / event"}},
            "required": ["kind"],
        },
        "fn": t_get_schema,
    },
    "zz_list_categories": {
        "desc": "取某个分类维度的候选值（code/name），如课程的运动类型 kcyylx、首页展示位类型 sytpsplx。",
        "schema": {
            "type": "object",
            "properties": {"scope": {"type": "string", "description": "字典编码，如 kcyylx / kclb / sytpsplx"}},
            "required": ["scope"],
        },
        "fn": t_list_categories,
    },
    "zz_classify": {
        "desc": "把素材判到业务域：返回 kind、置信度、命中理由、候选排序、分类字段建议与必填缺口。判不准时 kind 为空且 needs_review=true，此时不要猜，改用 zz_get_schema 人工定域。",
        "schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "description": "标题（最能定性）"},
                "summary": {"type": "string", "description": "摘要，可空"},
                "content": {"type": "string", "description": "正文，可空"},
            },
            "required": ["title"],
        },
        "fn": t_classify,
    },
    "zz_prepare": {
        "desc": "生成可直接发布的草稿（不写库）：自动定域、抽取价格/日期/地址/电话/图片、映射分类字段、校验必填。发布前建议先跑它并把 payload 给人看。",
        "schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string"},
                "summary": {"type": "string"},
                "content": {"type": "string"},
                "kind": {"type": "string", "description": "留空或 auto 表示自动分类"},
                "status": {"type": "string", "enum": ["draft", "published"], "description": "默认 draft"},
                "check_duplicates": {"type": "boolean", "default": True,
                                     "description": "是否顺带查重（默认开）"},
            },
            "required": ["title"],
        },
        "fn": t_prepare,
    },
    "zz_publish": {
        "desc": "发布内容。两种用法：① 传 payload（结构化字段，最可控）；② 传 title/content 让它自动分类并生成草稿。默认 status=draft（前台需再发布），写库后会回读校验并返回前台链接。",
        "schema": {
            "type": "object",
            "properties": {
                "payload": {"type": "object", "description": "完整字段对象，如 {title, summary, content, category, price, startAt}"},
                "kind": {"type": "string", "description": "业务域；payload 内含 kind 时可省略"},
                "title": {"type": "string"},
                "summary": {"type": "string"},
                "content": {"type": "string"},
                "article_id": {"type": "string", "description": "自定义 id（数字或短串），留空自动生成"},
                "status": {"type": "string", "enum": ["draft", "published"], "description": "默认 draft"},
                "dry_run": {"type": "boolean", "description": "true 时只校验不写库"},
                "client_token": {"type": "string", "description": "幂等键：同一 token 重复调用只写一次并回放首次结果，用于安全重试"},
            },
        },
        "fn": t_publish,
    },
    "zz_patch": {
        "desc": "局部更新：只改传入的字段，其余字段（含未提及的 ext 键与分类）保持原值，避免整对象覆盖。传 client_token 可安全重试。记录不存在返回 404，不会新建。",
        "schema": {
            "type": "object",
            "properties": {
                "article_id": {"type": "string", "description": "内容 id 或 course_12 形式引用"},
                "changes": {"type": "object", "description": "要改的字段，如 {\"title\":\"新标题\",\"link\":\"/pkg/pages/...\"}"},
                "kind": {"type": "string", "description": "业务域；引用含 kind 时可省略"},
                "client_token": {"type": "string", "description": "幂等键，重复调用回放首次结果"},
                "dry_run": {"type": "boolean", "description": "true 时只预览不写库"},
            },
            "required": ["article_id", "changes"],
        },
        "fn": t_patch,
    },
    "zz_upload": {
        "desc": "上传本地图片/视频到后台 /api/upload，返回可写进 cover/gallery/video 的 URL。传 attach_to 可顺带用 zz_patch 挂到某条内容。",
        "schema": {
            "type": "object",
            "properties": {
                "file_path": {"type": "string", "description": "本地文件路径（绝对路径更稳）"},
                "kind": {"type": "string", "description": "挂载时的业务域；不挂载可省略"},
                "attach_to": {"type": "string", "description": "要挂载的内容 id 或引用；留空只上传返回 URL"},
                "article_id": {"type": "string", "description": "显式 id，优先于 attach_to"},
                "field": {"type": "string", "description": "挂载字段名，默认 cover；图集用 gallery"},
                "dry_run": {"type": "boolean", "description": "true 时校验路径不上传"},
            },
            "required": ["file_path"],
        },
        "fn": t_upload,
    },
    "zz_publish_now": {
        "desc": "把草稿推上线（status → published）。只改状态字段，不动正文与其他字段；已是发布态则返回 unchanged 不写库。",
        "schema": {
            "type": "object",
            "properties": {
                "article_id": {"type": "string", "description": "内容 id 或 course_12 形式引用"},
                "kind": {"type": "string", "description": "业务域；引用含 kind 时可省略"},
                "dry_run": {"type": "boolean", "description": "true 时只预览不写库"},
            },
            "required": ["article_id"],
        },
        "fn": t_publish_now,
    },
    "zz_unpublish": {
        "desc": "下线回草稿（status → draft）。前台随即不可见，内容不删除，可再 zz_publish_now 恢复。",
        "schema": {
            "type": "object",
            "properties": {
                "article_id": {"type": "string"},
                "kind": {"type": "string"},
                "dry_run": {"type": "boolean"},
            },
            "required": ["article_id"],
        },
        "fn": t_unpublish,
    },
    "zz_bulk_status": {
        "desc": "批量上线/下线：一次传多个内容引用，统一改状态。逐条独立处理，单条失败不影响其余，返回成功/失败明细。",
        "schema": {
            "type": "object",
            "properties": {
                "refs": {"type": "array", "items": {"type": "string"},
                         "description": "内容引用列表，如 [\"course_12\",\"venue_7\"]；也接受逗号分隔字符串"},
                "status": {"type": "string", "enum": ["published", "draft"]},
                "kind": {"type": "string", "description": "统一业务域；引用自带 kind 时可省略"},
                "dry_run": {"type": "boolean"},
            },
            "required": ["refs", "status"],
        },
        "fn": t_bulk_status,
    },
    "zz_bulk_delete": {
        "desc": "批量删除（不可逆，必须 confirm=true）。逐条独立处理并返回每条结果，失败项会列出原因。",
        "schema": {
            "type": "object",
            "properties": {
                "refs": {"type": "array", "items": {"type": "string"},
                         "description": "内容引用列表"},
                "confirm": {"type": "boolean", "description": "必须显式 true"},
                "kind": {"type": "string"},
            },
            "required": ["refs", "confirm"],
        },
        "fn": t_bulk_delete,
    },
    "zz_bulk_publish": {
        "desc": "批量发布多条新内容：items 为 payload 数组，每项自带 kind（或 payload 内含 kind）。逐条走与 zz_publish 相同的校验与写库路径，缺必填的条目只记失败不中断。",
        "schema": {
            "type": "object",
            "properties": {
                "items": {"type": "array", "items": {"type": "object"},
                          "description": "payload 数组，如 [{\"kind\":\"course\",\"title\":\"...\",...}]"},
                "dry_run": {"type": "boolean", "description": "true 时只校验不写库"},
            },
            "required": ["items"],
        },
        "fn": t_bulk_publish,
    },
    "zz_search": {
        "desc": "跨业务域检索内容（首选查询入口）。关键词会匹配标题、摘要、标签、正文、工程展示、地址；支持按 kind/分类/状态/时间/推荐位筛选与分页。返回 total/pages/items，每条带 score 与 matchedIn（命中位置）。零结果时 diagnostics 会说明是哪个条件卡住了。发布前先用它查重。",
        "schema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "关键词；空格分隔多个词时为 AND 关系"},
                "kinds": {"type": "array", "items": {"type": "string"},
                          "description": "限定业务域，如 [\"course\",\"venue\"]；留空=全部 12 个"},
                "status": {"type": "string", "enum": ["", "published", "draft"],
                           "description": "留空=全部（含草稿）"},
                "category": {"type": "array", "items": {"type": "string"},
                             "description": "分类 code，支持 \"kcyylx:01\" 精确到维度，或裸 code"},
                "featured": {"type": "boolean", "description": "只看/排除推荐位"},
                "channel": {"type": "string"},
                "since": {"type": "string", "description": "更新时间 >= YYYY-MM-DD"},
                "until": {"type": "string", "description": "更新时间 <= YYYY-MM-DD"},
                "has_image": {"type": "boolean", "description": "只看有配图 / 只看缺图"},
                "uncategorized": {"type": "boolean",
                                  "description": "只看该域有分类维度却未分类的条目"},
                "price_min": {"type": "number", "description": "价格下限（含）"},
                "price_max": {"type": "number", "description": "价格上限（含）"},
                "sort": {"type": "string", "enum": ["relevance", "updated", "created", "title", "price"]},
                "limit": {"type": "integer", "default": 20},
                "page": {"type": "integer", "default": 1},
                "fields": {"type": "string", "description": "slim（默认）/ full / 逗号分隔字段名"},
                "deep": {"type": "boolean", "default": True, "description": "false 时只搜标题与摘要"},
            },
        },
        "fn": t_search,
    },
    "zz_stats": {
        "desc": "内容盘面：各业务域总数/已发布/草稿、有分类维度却未分类的条目、近 N 天更新量。回答「有多少内容」「哪块还缺」时用它。",
        "schema": {
            "type": "object",
            "properties": {"days": {"type": "integer", "default": 30}},
        },
        "fn": t_stats,
    },
    "zz_check_duplicate": {
        "desc": "发布前查重：给出标题相似度与正文重合判断，返回疑似重复条目（含 id/状态/相似度/理由）。阈值默认 0.62。",
        "schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string"},
                "content": {"type": "string"},
                "threshold": {"type": "number", "default": 0.62},
            },
            "required": ["title"],
        },
        "fn": t_check_duplicate,
    },
    "zz_list": {
        "desc": "列出某业务域的内容（zz_search 的简化版）：可只看已发布/草稿、按关键词过滤、分页。",
        "schema": {
            "type": "object",
            "properties": {
                "kind": {"type": "string"},
                "limit": {"type": "integer", "default": 20},
                "status": {"type": "string", "enum": ["", "published", "draft"]},
                "keyword": {"type": "string"},
                "page": {"type": "integer", "default": 1},
            },
            "required": ["kind"],
        },
        "fn": t_list,
    },
    "zz_get": {
        "desc": "读取单条内容全字段。article_id 可以是纯 id、`course_12` 或 `course:12`；纯 id 会自动跨域反查 kind。",
        "schema": {
            "type": "object",
            "properties": {
                "kind": {"type": "string", "description": "可省略，article_id 已带前缀或能反查时不必填"},
                "article_id": {"type": "string"},
            },
            "required": ["article_id"],
        },
        "fn": t_get,
    },
    "zz_delete": {
        "desc": "删除单条内容（不可逆，必须显式 confirm=true）。",
        "schema": {
            "type": "object",
            "properties": {
                "kind": {"type": "string", "description": "可省略，article_id 带前缀或可反查时不必填"},
                "article_id": {"type": "string"},
                "confirm": {"type": "boolean"},
            },
            "required": ["article_id", "confirm"],
        },
        "fn": t_delete,
    },
    "zz_raw": {
        "desc": "逃生舱：调用任意 /zb/api/v2 路径（仍受后端鉴权约束，不提供任意 SQL）。",
        "schema": {
            "type": "object",
            "properties": {
                "method": {"type": "string"},
                "path": {"type": "string"},
                "payload": {"type": "object"},
            },
            "required": ["method", "path"],
        },
        "fn": t_raw,
    },
}


# ── JSON-RPC 层 ────────────────────────────────────────────────────────────
def send(msg: dict) -> None:
    sys.stdout.write(json.dumps(msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def result(mid, payload: dict) -> None:
    send({"jsonrpc": "2.0", "id": mid, "result": payload})


def error(mid, code: int, message: str) -> None:
    send({"jsonrpc": "2.0", "id": mid, "error": {"code": code, "message": message}})


class ArgError(Exception):
    """工具入参不合规。与协议错误码 -32602 对应，让模型能直接改正重试。"""


def check_args(name: str, args: dict) -> None:
    """按 inputSchema 校验必填与未知参数。

    客户端本应自己校验，但实测里模型经常把 kind 传成 type、把 article_id 传成 id。
    服务端直接说清「不认识哪个参数、可用哪些」，比抛 TypeError 好排查。
    """
    sch = TOOLS[name]["schema"]
    props = sch.get("properties") or {}
    missing = [k for k in (sch.get("required") or []) if args.get(k) in (None, "")]
    if missing:
        raise ArgError(f"{name} 缺少必填参数：{', '.join(missing)}")
    extra = [k for k in args if k not in props]
    if extra:
        raise ArgError(
            f"{name} 不认识参数：{', '.join(extra)}；可用：{', '.join(props) or '（无）'}"
        )


def handle_call(mid, name: str, args: dict) -> None:
    tool = TOOLS.get(name)
    if not tool:
        error(mid, -32602, f"未知工具：{name}")
        return
    try:
        check_args(name, args)
        if name == "zz_publish" and not (args.get("payload") or args.get("title")):
            raise ArgError("zz_publish 需要 payload，或至少给 title（走自动分类）")
        res = tool["fn"](**(args or {}))
    except ArgError as e:
        error(mid, -32602, str(e))
        return
    except TypeError as e:
        # 参数名/类型不对是最常见的调用错误，直接回给模型让它改
        error(mid, -32602, f"{name} 参数不匹配：{e}")
        return
    except Exception as e:  # noqa: BLE001
        print(traceback.format_exc(), file=sys.stderr)
        res = _fail(f"{type(e).__name__}: {e}")
    text = json.dumps(res, ensure_ascii=False, indent=2)
    result(mid, {
        "content": [{"type": "text", "text": text}],
        "isError": not res.get("ok", True),
    })


def handle(msg: dict) -> None:
    mid = msg.get("id")
    method = msg.get("method") or ""
    params = msg.get("params") or {}
    is_notification = "id" not in msg

    if method == "initialize":
        result(mid, {
            "protocolVersion": params.get("protocolVersion") or PROTOCOL,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
        })
    elif method in ("notifications/initialized", "initialized"):
        return  # 通知不回包
    elif method == "ping":
        result(mid, {})
    elif method == "tools/list":
        result(mid, {"tools": [
            {"name": n, "description": t["desc"], "inputSchema": t["schema"]}
            for n, t in TOOLS.items()
        ]})
    elif method == "tools/call":
        handle_call(mid, params.get("name") or "", params.get("arguments") or {})
    elif is_notification:
        return
    else:
        error(mid, -32601, f"未实现的方法：{method}")


def main() -> int:
    c = client()
    print(f"zzmcp: base_url={c.base_url} auth={'admin-token' if c.admin_token else 'jwt'}",
          file=sys.stderr)
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except Exception:
            error(None, -32700, "JSON 解析失败")
            continue
        try:
            handle(msg)
        except Exception as e:  # noqa: BLE001
            print(traceback.format_exc(), file=sys.stderr)
            if "id" in msg:
                error(msg.get("id"), -32603, f"内部错误：{e}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
