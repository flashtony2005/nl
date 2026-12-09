# -*- coding: utf-8 -*-
"""把 raw/*.json（或 inbox/*.txt 纯文本）清洗成「可直接入库」的 entries.json。

做四件事
--------
1) **清洗正文**：去 script/style/内联样式/微信专属属性，只留语义标签；
2) **合规扫描**：命中「账号 / 收款二维码 / 网络募捐」等红线即拦下（可 --allow-risk 强制落草稿）；
3) **图片本地化**：逐张 POST /api/upload，正文 `<img src>` 换成后台 URL；
4) **生成 entries.json**：带 kind 推断、cover（首图）、source、sourceUrl、publishedAt。

用法
----
    python build_entries.py                 # 处理 raw/ 下全部
    python build_entries.py --allow-risk    # 命中合规风险也生成（入库时由人复核，建议 draft）
    python build_entries.py --no-upload     # 只清洗，不上传（调试用）
产物
----
    docs/wechat/entries.json    可直接喂给 _recon/import_wechat.py
"""
from __future__ import annotations

import argparse
import html
import json
import mimetypes
import os
import re
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
RAW_DIR = os.path.join(HERE, "raw")
INBOX = os.path.join(HERE, "inbox")
OUT = os.path.join(HERE, "entries.json")

API = os.environ.get("CMS_API", "http://127.0.0.1:8088")
USER = os.environ.get("CMS_USER", "owner")
PASS = os.environ.get("CMS_PASS", "demo1234")

try:
    import requests
except Exception:  # pragma: no cover
    requests = None

# 合规红线（与 _recon/import_wechat.py 同一套口径）
RISK = [
    (r"\d{10,}", "疑似银行/支付账号"),
    (r"(开户行|开户名|账号|帐号)\s*[:：]", "疑似护持账户信息"),
    (r"(扫码|二维码|收款码)", "疑似收款二维码"),
    (r"(募捐|募款|筹款链接|捐赠链接)", "疑似网络募捐"),
]

DROP_TAGS = ("script", "style", "iframe", "video", "audio", "svg", "noscript")
KEEP_ATTRS = ()  # 微信正文的 class/style/data-* 一律不留


def sanitize(html_str: str) -> str:
    """只留语义标签：去脚本/样式/内联样式/微信专属属性，span 一类纯包裹层直接脱掉。"""
    s = html_str or ""
    for tag in DROP_TAGS:
        s = re.sub(rf"<{tag}\b.*?</{tag}>", "", s, flags=re.S | re.I)
        s = re.sub(rf"<{tag}\b[^>]*/?>", "", s, flags=re.I)

    UNWRAP = {"span", "font", "o:p", "center", "section"}

    def repl(m: "re.Match[str]") -> str:
        closing, name, attrs = m.group(1), m.group(2).lower(), m.group(3) or ""
        if name in UNWRAP:
            return ""
        if closing:
            return f"</{name}>"
        if name == "img":
            src = re.search(r'(?:data-src|src)="([^"]+)"', attrs)
            # 微信 URL 带 &amp; 实体：不反转义的话，后面按原图 URL 替换会匹配不上
            return f'<img src="{html.unescape(src.group(1))}">' if src else ""
        if name == "a":
            href = re.search(r'href="([^"]+)"', attrs)
            return f'<a href="{html.unescape(href.group(1))}">' if href else ""
        if name == "br":
            return "<br>"
        return f"<{name}>"

    s = re.sub(r"<(/?)(\w+)([^>]*)>", repl, s)
    # 标签之间的缩进空白：本地另存的页面常带几十个空格的深缩进，
    # 不清掉会让正文长度虚高好几倍（实测 2045 字被撑到 16651），
    # 也会让后续按段落切分的正则对不上。
    s = re.sub(r">\s+<", "><", s)
    s = re.sub(r"[ \t]{2,}", " ", s)
    # 空段落 / 空 section
    s = re.sub(r"<p>\s*(?:&nbsp;|<br>)?\s*</p>", "", s, flags=re.I)
    s = re.sub(r"(?:<br>\s*){3,}", "<br><br>", s)
    # 微信尾巴
    s = re.sub(r"(轻点两下取消(?:赞|在看)|预览时标签不可点|微信扫一扫|长按识别二维码).*", "", s)
    return s.strip()


def merge_short_lines(body: str, max_len: int = 24) -> str:
    """把「一句一段」的公众号排版收成诗行块。

    公众号为了手机阅读常把每个短句单独成段（实测一篇 43 段里 30 段不足 15 字）。
    这种结构搬到网页上，`<p>` 的段间距会把原本连贯的一句话拆成十几行松散文字。
    做法：连续 3 段以上都很短时，合并进一个 `<p class="verse">`，句间用 <br>
    保留断行（尊重原文的分句节奏），由 CSS 收紧行距。

    只合并「短段连续成片」的情况；正文里的长段落与图片位置完全不动。
    """
    parts = re.split(r"(?=<p>)|(?=<img\b)|(?=<h[1-6]\b)", body)
    out, buf = [], []

    def flush():
        if not buf:
            return
        if len(buf) >= 3:
            out.append('<p class="verse">' + "<br>".join(buf) + "</p>")
        else:
            out.extend("<p>" + x + "</p>" for x in buf)
        buf.clear()

    for seg in parts:
        seg = seg.strip()
        if not seg:
            continue
        m = re.fullmatch(r"<p>(.*?)</p>", seg, re.S)
        if m:
            # 段内可能还夹着 <strong> 等行内标签与缩进空白：先压成单行文本
            txt = re.sub(r">\s+<", "><", m.group(1))
            txt = re.sub(r"\s{2,}", " ", txt).strip()
            plain = re.sub(r"<[^>]+>", "", txt).strip()
            if plain and len(plain) <= max_len:
                buf.append(txt)
                continue
        flush()
        out.append(seg)
    flush()
    return "".join(out)


def plain_text(html: str) -> str:
    t = re.sub(r"<br\s*/?>", "\n", html or "", flags=re.I)
    t = re.sub(r"</(?:p|div|section|h[1-6]|li|tr)>", "\n", t, flags=re.I)
    t = re.sub(r"<[^>]+>", "", t)
    t = t.replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n{2,}", "\n", t)
    return t.strip()


def guess_kind(title: str) -> str:
    t = title or ""
    if re.search(r"(重建|工程|修缮|募化|规划)", t):
        return "nl_rebuild"
    if re.search(r"(禅七|佛七|共修|念佛|止观|拜忏|法华|楞严)", t):
        return "nl_practice"
    if re.search(r"(法会|通启|通告|启建|法讯|浴佛|盂兰盆|观音|祈福|超度|供灯|供斋|牌位)", t):
        return "nl_event"
    if re.search(r"(经|论|讲义|开示|法语|祖师|教观)", t):
        return "nl_canon"
    return "nl_article"


def scan(text: str) -> list[str]:
    hits = []
    for pat, why in RISK:
        if re.search(pat, text):
            hits.append(why)
    return hits


# ── 图片级合规：二维码 ────────────────────────────────────────────
# 文字扫描管不住「图里写着账号」的情况：公众号常见一张「护持账户」海报，
# 开户名 / 开户行 / 卡号 / 收款二维码全在图上，正文一个字都不提。
# 这里用 OpenCV 检测二维码作为强信号 —— 寺院正当用途的图（殿堂、法会现场、
# 经文）基本不含二维码；命中即按红线处理，宁可多拦不可误发。
def has_qrcode(path: str) -> bool:
    try:
        import cv2
        import numpy as np
    except Exception:
        return False  # 没装 OpenCV 就退化为只看文字扫描
    try:
        buf = np.fromfile(path, dtype=np.uint8)  # cv2.imread 读不了中文路径
        img = cv2.imdecode(buf, cv2.IMREAD_COLOR)
        if img is None:
            return False
        ok, _ = cv2.QRCodeDetector().detect(img)
        return bool(ok)
    except Exception:
        return False


class Uploader:
    def __init__(self, api: str, user: str, pwd: str):
        self.api = api.rstrip("/")
        self.token = ""
        self.cache = {}
        if requests is None:
            raise SystemExit("需要 requests：pip install requests")
        r = requests.post(
            f"{self.api}/api/auth/login",
            json={"username": user, "password": pwd},
            timeout=15,
        )
        try:
            self.token = r.json()["data"]["token"]
        except Exception:
            raise SystemExit(f"登录失败：{r.status_code} {r.text[:160]}")

    def upload(self, path: str) -> str:
        if path in self.cache:
            return self.cache[path]
        name = os.path.basename(path)
        mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
        with open(path, "rb") as f:
            files = {"file": (name, f.read(), mime)}
        r = requests.post(
            f"{self.api}/api/upload",
            headers={"Authorization": f"Bearer {self.token}"},
            files=files,
            timeout=120,
        )
        j = r.json()
        if not j.get("ok"):
            raise RuntimeError(f"上传 {name} 失败：{j.get('error') or r.text[:120]}")
        url = j["data"]["items"][0]["url"]
        self.cache[path] = url
        return url


def process(rec: dict, up: Uploader | None, allow_risk: bool) -> dict | None:
    title = (rec.get("title") or "").strip()
    body = sanitize(rec.get("html") or "")
    # 先按纯文本做合规扫描（此时结构还是原始段落，扫得最全）
    text = plain_text(body)
    # 再把「一句一段」收成诗行块，避免网页上被段间距拆得七零八落
    body = merge_short_lines(body)
    risks = scan(text + " " + title)
    if risks and not allow_risk:
        print(f"  ⛔ 命中合规红线：{'、'.join(risks)} —— 已跳过（如确需入库加 --allow-risk，建议 draft）")
        return None

    # 图片级红线：含二维码的图直接不进正文（多为护持账户 / 收款码海报）。
    # 正文本身合规，只是要摘掉这一张，所以不整篇跳过。
    blocked_imgs = []
    clean_images = []
    for im in rec.get("images") or []:
        local = os.path.join(HERE, im.get("file", ""))
        if im.get("file") and os.path.exists(local) and has_qrcode(local):
            blocked_imgs.append(im.get("index"))
        else:
            clean_images.append(im)
    if blocked_imgs:
        print(f"    ⛔ 图 {blocked_imgs} 含二维码（疑似护持账户/收款码），已剔除不入正文")
        risks = risks + ["图片含二维码（疑似收款信息）"]
    rec = dict(rec, images=clean_images)

    # 图片：本地文件 → 后台 URL
    #
    # 关键坑：`raw/*.json` 里的 `images[].url` 是**未转义**的（`&`），
    # 而正文 HTML 里是 `&amp;`。直接 `if url in body` 永远不成立，
    # 结果所有图都被当成「外链」摘掉（表现为「图 0/N」）。
    # 这里两种形态都试一遍，命中即替换。
    uploaded = 0
    if up is not None:
        for im in rec.get("images") or []:
            local = os.path.join(HERE, im.get("file", ""))
            if not im.get("file") or not os.path.exists(local):
                continue
            variants = [im["url"], html.escape(im["url"], quote=True), im["url"].replace("&", "&amp;")]
            hit = next((v for v in dict.fromkeys(variants) if v in body), None)
            if not hit:
                continue
            try:
                url = up.upload(local)
                body = body.replace(hit, url)
                im["uploadedUrl"] = url
                uploaded += 1
            except Exception as e:
                print(f"    ! 图 {im.get('index')} 上传失败：{e}")
    if not up:
        uploaded = 0

    # 没下载/没上传成功的图会留下 mmbiz 外链：外链哪天带防盗链或过期就是破图，
    # 且与「图片本地化」的既定做法冲突 —— 一律摘掉，并统计条数供人工复核。
    leftover = re.findall(r'<img src="https?://mmbiz\.q(?:pic|logo)\.cn[^"]*">', body)
    if leftover:
        body = re.sub(r'<img src="https?://mmbiz\.q(?:pic|logo)\.cn[^"]*">', "", body)
        body = re.sub(r"<p>\s*(?:<br>)?\s*</p>", "", body)
        print(f"    · 摘除外链图 {len(leftover)} 张（未下载成功，见 fetch 日志）")

    cover = ""
    for im in rec.get("images") or []:
        if im.get("uploadedUrl"):
            cover = im["uploadedUrl"]
            break
    # 封面取首图后，正文开头那张同一张图会重复出现（详情页顶部大图 + 正文第一张）
    # —— 把正文里紧邻开头的这张去掉，避免一进来看到两遍。
    if cover:
        body = re.sub(
            r"^(?:<div>|<p>)?\s*<img src=\"" + re.escape(cover) + r"\">\s*(?:</div>|</p>)?",
            "",
            body,
            count=1,
        )

    summary = (rec.get("digest") or "").strip() or text[:110].replace("\n", " ")
    if len(summary) > 160:
        summary = summary[:160]

    return {
        "kind": guess_kind(title),
        "title": title or "未命名",
        "summary": summary,
        "content": body,
        "cover": cover,
        "source": f"微信公众号「{rec.get('author') or '南岭禅寺'}」",
        "sourceUrl": rec.get("sourceUrl", ""),
        "publishedAt": norm_date(rec.get("publishedAt", "")),
        "evidenceLevel": "B",
        "status": "draft" if risks else "published",
        "_risk": risks,
        "_images": {
            "total": len(rec.get("images") or []),
            "uploaded": uploaded,
            "blocked": blocked_imgs,
        },
    }


def norm_date(s: str) -> str:
    """把「2025年05月25」「2025/5/25」「2025-05-25 10:00」统一成 ISO 的 YYYY-MM-DD。

    公众号页面里 publish_time 有多种写法；不归一的话前台日期排序与显示都会歪，
    入库脚本也会因为拿不到可解析日期而退回创建时间。
    """
    s = (s or "").strip()
    m = re.search(r"(\d{4})\s*[-/年.]\s*(\d{1,2})\s*[-/月.]\s*(\d{1,2})", s)
    if m:
        y, mo, d = m.groups()
        return f"{int(y):04d}-{int(mo):02d}-{int(d):02d}"
    return s


def from_txt(path: str) -> dict:
    with open(path, encoding="utf-8", errors="replace") as f:
        lines = [ln.strip() for ln in f.read().splitlines()]
    lines = [ln for ln in lines if ln]
    title = lines[0] if lines else os.path.basename(path)
    body = "".join(f"<p>{ln}</p>" for ln in lines[1:])
    return {"title": title, "html": body, "images": [], "sourceUrl": "", "author": "南岭禅寺"}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--allow-risk", action="store_true")
    ap.add_argument("--no-upload", action="store_true")
    args = ap.parse_args()

    recs = []
    if os.path.isdir(RAW_DIR):
        for fn in sorted(os.listdir(RAW_DIR)):
            if fn.endswith(".json"):
                with open(os.path.join(RAW_DIR, fn), encoding="utf-8") as f:
                    recs.append(json.load(f))
    if os.path.isdir(INBOX):
        for fn in sorted(os.listdir(INBOX)):
            if fn.lower().endswith(".txt"):
                recs.append(from_txt(os.path.join(INBOX, fn)))

    if not recs:
        print(f"raw/ 与 inbox/ 都没有素材。先跑 fetch.py。")
        return 2

    # 去重：同一篇常被「在线抓取」和「本地另存」各留一份（标题相同、sourceUrl 不同）。
    # 保留有真实公众号链接的那份 —— 入库要求可追溯出处，`local:xx.html` 不算。
    # 若两份都没有真实链接，就留正文最长的那份（信息更全）。
    def norm_title(t: str) -> str:
        return re.sub(r"[\s|｜:：·、,，。.!！?？]", "", t or "")

    def quality(r: dict) -> tuple:
        has_url = 1 if str(r.get("sourceUrl", "")).startswith("http") else 0
        return (has_url, len(r.get("html") or ""))

    kept: dict[str, dict] = {}
    for r in recs:
        k = norm_title(r.get("title", ""))
        if not k:
            kept[f"_#{id(r)}"] = r
            continue
        if k not in kept or quality(r) > quality(kept[k]):
            if k in kept:
                print(f"  · 重复条目，保留更优的一份：{r.get('title', '')[:26]}")
            kept[k] = r
        else:
            print(f"  · 跳过重复条目：{r.get('title', '')[:26]}（{r.get('sourceUrl', '')[:36]}）")
    recs = list(kept.values())

    up = None
    if not args.no_upload:
        print(f"登录 {API} …")
        up = Uploader(API, USER, PASS)

    out = []
    for i, rec in enumerate(recs, 1):
        print(f"[{i}/{len(recs)}] {rec.get('title', '')[:30]}")
        e = process(rec, up, args.allow_risk)
        if e:
            out.append(e)
            print(
                f"  ✔ {e['kind']} | 正文 {len(e['content'])} 字 | 图 {e['_images']['uploaded']}/{e['_images']['total']}"
                + (f" | ⚠ {','.join(e['_risk'])}" if e["_risk"] else "")
            )
        if up and i < len(recs):
            time.sleep(0.2)

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"\n写出 {OUT}：{len(out)} 条")
    print(f"入库：python ../../_recon/import_wechat.py {OUT} --dry-run  # 先演练，去掉 --dry-run 真跑")
    return 0 if out else 1


if __name__ == "__main__":
    sys.exit(main())
