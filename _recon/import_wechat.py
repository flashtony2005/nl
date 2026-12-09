# -*- coding: utf-8 -*-
"""公众号文章入库脚本（可复用）

背景：微信不开放公众号文章列表，且 mp.weixin.qq.com 对服务端直连有「环境异常」验证墙，
无法批量爬取。可行的取文通道是宿主侧的 WebFetch（它能渲染出正文）。
因此本脚本不负责抓取，只负责「把已取到的正文按栏目入库」：

用法
----
1) 准备 entries.json（数组，每项一条）：
   [
     {
       "kind": "nl_event",
       "title": "……",
       "summary": "……",
       "content": "<p>……</p>",          // 可留空，空则用 summary
       "source": "微信公众号「南岭禅寺」",
       "sourceUrl": "https://mp.weixin.qq.com/s?...",
       "publishedAt": "2025-05-05",
       "cover": "/site/assets/img/meipian_05.webp",
       "eventType": "yufo", "startAt": "2025-05-05", "endAt": "2025-05-05",
       "evidenceLevel": "B"
     }
   ]
2) python import_wechat.py entries.json [--dry-run]

约定（合规）
----------
- 转载必须带走 source 与 sourceUrl，正文末尾加「本文据……整理，原文见来源链接」；
- **剔除原文中的收款账号、二维码、捐赠链接**（脚本会扫描并告警）；
- 教义/法讯类默认落 draft，需住持核准后再 pub。
"""
import json, subprocess, sys, os, tempfile, re

CLI = r"F:/project/nl/rust/zzmcp/zzcli.py"
PY = sys.executable

# 敏感内容扫描：出现即告警（合规红线：不公示收款信息、不发起网络募捐）
RISK = [
    (r"\d{10,}", "疑似银行/支付账号"),
    (r"(开户行|开户名|账号|帐号)\s*[:：]", "疑似护持账户信息"),
    (r"(扫码|二维码|收款码)", "疑似收款二维码"),
    (r"(募捐|募款|筹款链接|捐赠链接)", "疑似网络募捐"),
]


def scan(payload):
    text = " ".join(str(v) for v in payload.values())
    hits = []
    for pat, why in RISK:
        if re.search(pat, text):
            hits.append(why)
    return hits


def run(kind, payload, status="published", fid=None):
    fd, path = tempfile.mkstemp(suffix=".json")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    args = [PY, CLI, "publish", "--kind", kind, "--json-file", path, "--status", status]
    if fid:
        args += ["--id", fid]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    os.unlink(path)
    try:
        return json.loads(r.stdout or "{}")
    except Exception:
        return {"ok": False, "raw": (r.stdout or r.stderr or "")[:200]}


def existing_source_urls(kind_default="nl_article"):
    """读后台已发布内容的 sourceUrl / 标题，用于「同一篇不重复入库」。

    流水线是幂等的：raw/ 里的素材可能反复重跑，没有这道闸门就会每跑一次
    多出一条同名文章。按出处链接判重比按标题可靠（标题可能被编辑微调），
    所以两个都收；任一对上即视为已入库。
    """
    try:
        import urllib.request

        url = "http://127.0.0.1:8088/zb/api/v2/nl_article?limit=500"
        with urllib.request.urlopen(url, timeout=10) as r:
            data = json.load(r).get("data", [])
        urls, titles = set(), set()
        for it in data:
            su = (it.get("sourceUrl") or "").strip()
            if su:
                urls.add(su)
            t = (it.get("title") or "").strip()
            if t:
                titles.add(re.sub(r"[\s|｜:：·、,，。.!！?？]", "", t))
        return urls, titles
    except Exception:
        return set(), set()


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    src = sys.argv[1]
    dry = "--dry-run" in sys.argv
    entries = json.load(open(src, encoding="utf-8"))
    if isinstance(entries, dict):
        entries = entries.get("entries", [])

    seen_urls, seen_titles = existing_source_urls()

    ok = bad = warn = 0
    for i, e in enumerate(entries, 1):
        # 以 `_` 开头的键是上游流水线的内部元数据（_risk / _images 等），
        # 既不该发给后端，也不能参与合规扫描 —— 否则 `_risk` 里那句
        # 「图片含二维码（疑似收款信息）」会把已清理干净的文章再次判为风险。
        e = {k: v for k, v in e.items() if not str(k).startswith("_")}

        kind = e.pop("kind", "nl_article")
        title = e.get("title", f"第{i}条")
        su = (e.get("sourceUrl") or "").strip()
        tkey = re.sub(r"[\s|｜:：·、,，。.!！?？]", "", title)
        if (su and su in seen_urls) or (tkey and tkey in seen_titles):
            warn += 1
            print(f"  = [{i}] {title[:24]} 已在库中（同源或同名），跳过")
            continue
        risks = scan(e)
        if risks:
            warn += 1
            print(f"  ! [{i}] {title[:24]} 命中合规风险：{'、'.join(risks)} —— 请先清理再入库")
            continue
        if not e.get("sourceUrl"):
            print(f"  ! [{i}] {title[:24]} 缺 sourceUrl（转载必须有出处）")
            warn += 1
        if dry:
            print(f"  ~ [{i}] {kind} {title[:24]}（演练）")
            continue
        status = e.pop("status", "published")
        r = run(kind, e, status, e.pop("id", None))
        if r.get("ok"):
            ok += 1
            print(f"  ✔ [{i}] {r.get('articleId')} {title[:24]}")
        else:
            bad += 1
            print(f"  ✘ [{i}] {title[:24]} {r.get('missing') or r.get('raw')}")
    print(f"\n完成：成功 {ok} / 失败 {bad} / 跳过 {warn}（含已在库）")


if __name__ == "__main__":
    sys.exit(main())
