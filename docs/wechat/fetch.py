# -*- coding: utf-8 -*-
"""公众号文章抓取（南岭禅寺）—— 抓 HTML、抽正文、下图片，产出 raw/<slug>.json。

用法
----
    python fetch.py                    # 抓 urls.txt 里所有还没抓过的
    python fetch.py --url <文章链接>    # 只抓一篇
    python fetch.py --local inbox/a.html   # 解析手工另存的 HTML（被风控时用这条）
    python fetch.py --force           # 已抓过的重抓

产物
----
    docs/wechat/html/<YYYYMMDD>_<sn8>.html    原始 HTML（留档、可复查）
    docs/wechat/images/<slug>/g01.jpg ...     正文图片（按出现顺序）
    docs/wechat/raw/<slug>.json               {title,author,publishedAt,html,images[],sourceUrl}

抓不到会**如实失败**：微信对文章详情有风控，被挑战时会 302 到
`/mp/wappoc_appmsgcaptcha`，或返回「环境异常」页。脚本识别这些情况后报
`BLOCKED`，不会写出一份看起来成功的空记录。

依赖：标准库即可；装了 curl_cffi 会自动用它（浏览器 TLS 指纹，成功率更高）。
"""
from __future__ import annotations

import argparse
import hashlib
import html as htmllib
import json
import os
import random
import re
import sys
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
HTML_DIR = os.path.join(HERE, "html")
IMG_DIR = os.path.join(HERE, "images")
RAW_DIR = os.path.join(HERE, "raw")
URLS = os.path.join(HERE, "urls.txt")

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

try:  # 可选加速：浏览器指纹
    from curl_cffi import requests as cffi_requests  # type: ignore
except Exception:  # pragma: no cover
    cffi_requests = None


# ── 抓取 ────────────────────────────────────────────────────────────
class Blocked(Exception):
    """被微信风控挡住（验证码挑战 / 环境异常页）。"""


def _get(url: str, referer: str = "https://mp.weixin.qq.com/") -> tuple[str, str]:
    """返回 (最终 URL, HTML 文本)。被风控时抛 Blocked。"""
    headers = {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9",
        "Referer": referer,
    }
    if cffi_requests is not None:
        r = cffi_requests.get(url, headers=headers, impersonate="chrome", timeout=30, allow_redirects=True)
        final, text = str(r.url), r.text
    else:
        op = urllib.request.build_opener()  # 尊重系统/环境代理
        with op.open(urllib.request.Request(url, headers=headers), timeout=30) as resp:
            final = resp.geturl()
            raw = resp.read()
            ctype = resp.headers.get("Content-Type", "")
            enc = "utf-8"
            m = re.search(r"charset=([\w-]+)", ctype)
            if m:
                enc = m.group(1)
            text = raw.decode(enc, "replace")

    if "wappoc_appmsgcaptcha" in final:
        raise Blocked("被微信跳转到验证码页（wappoc_appmsgcaptcha）")
    if "环境异常" in text and "js_content" not in text:
        raise Blocked("返回「环境异常，完成验证后即可继续访问」页")
    if 'id="js_content"' not in text and "rich_media_content" not in text:
        raise Blocked("没有拿到正文容器（可能被风控或文章已删除）")
    return final, text


# ── 解析 ────────────────────────────────────────────────────────────
def _text(fragment: str) -> str:
    s = re.sub(r"<[^>]+>", "", fragment)
    return htmllib.unescape(s).strip()


def _slice_div(html: str, marker: str) -> str:
    """从含 marker 的 div 起，按 div 深度切出完整一块（避免非贪婪正则切半截）。"""
    i = html.find(marker)
    if i < 0:
        return ""
    start = html.rfind("<div", 0, i)
    if start < 0:
        return ""
    depth, j = 0, start
    for m in re.finditer(r"<div\b|</div\s*>", html[start:]):
        depth += 1 if m.group(0).startswith("<div") else -1
        j = start + m.end()
        if depth == 0:
            break
    return html[start:j]


def parse(html: str) -> dict:
    title = ""
    for pat in (
        r'<h1[^>]*id="activity-name"[^>]*>(.*?)</h1>',
        r'<meta[^>]+property="og:title"[^>]+content="([^"]*)"',
        r'<h1[^>]*class="rich_media_title[^"]*"[^>]*>(.*?)</h1>',
    ):
        m = re.search(pat, html, re.S)
        if m:
            title = _text(m.group(1))
            if title:
                break

    author = ""
    m = re.search(r'var nickname\s*=\s*"([^"]*)"', html) or re.search(
        r'id="js_name"[^>]*>(.*?)<', html, re.S
    )
    if m:
        author = _text(m.group(1))

    # 发布时间：优先 var ct（unix 秒），退到 id="publish_time"
    published = ""
    m = re.search(r'var\s+ct\s*=\s*"(\d{10})"', html)
    if m:
        published = time.strftime("%Y-%m-%d", time.localtime(int(m.group(1))))
    else:
        m = re.search(r'id="publish_time"[^>]*>(.*?)<', html, re.S)
        if m:
            published = _text(m.group(1))[:10]

    body = _slice_div(html, 'id="js_content"')
    if not body:
        body = _slice_div(html, 'class="rich_media_content')

    imgs = []
    for m in re.finditer(r'<img\b[^>]*>', body or "", re.S):
        tag = m.group(0)
        src = ""
        for attr in ("data-src", "src"):
            a = re.search(attr + r'="([^"]+)"', tag)
            if a and not a.group(1).startswith("data:"):
                src = htmllib.unescape(a.group(1))
                break
        if src and ("mmbiz.qpic.cn" in src or "mmbiz.qlogo.cn" in src):
            if src not in imgs:
                imgs.append(src)

    digest = ""
    m = re.search(r'<meta[^>]+name="description"[^>]+content="([^"]*)"', html)
    if m:
        digest = htmllib.unescape(m.group(1)).strip()

    return {
        "title": title,
        "author": author,
        "publishedAt": published,
        "digest": digest,
        "html": body,
        "images": imgs,
    }


def slugify(url: str, title: str = "") -> str:
    sn = re.search(r"[?&]sn=([0-9a-f]+)", url)
    base = sn.group(1)[:8] if sn else hashlib.md5(url.encode()).hexdigest()[:8]
    t = re.sub(r"[^\w\u4e00-\u9fa5]+", "", title or "")[:14]
    return f"{base}_{t}" if t else base


# ── 图片 ────────────────────────────────────────────────────────────
# 微信图床有防盗链：Referer 不是 mp.weixin.qq.com 时统一返回一张
# 140×140 的灰色占位图（约 2 KB，比 512B 阈值大，能骗过大小校验）。
# 走 --local 时 sourceUrl 形如 `local:xx.html`，拿它当 Referer 会让整篇图
# 全变占位图，所以这里固定回退到公众号域名。
_PLACEHOLDER_SIZES = {(140, 140), (1, 1), (200, 200)}


def _img_referer(source_url: str) -> str:
    if source_url.startswith("http"):
        return source_url
    return "https://mp.weixin.qq.com/"


def _looks_like_placeholder(data: bytes) -> bool:
    """图床占位图识别：尺寸命中白名单且体积很小，或所有图字节数完全相同。"""
    try:
        from PIL import Image  # 可选依赖；没有就只靠体积判断
    except Exception:
        return len(data) < 4096
    try:
        import io as _io

        with Image.open(_io.BytesIO(data)) as im:
            if im.size in _PLACEHOLDER_SIZES and len(data) < 8192:
                return True
    except Exception:
        return True
    return False


def download_images(urls: list[str], slug: str, referer: str) -> list[dict]:
    out_dir = os.path.join(IMG_DIR, slug)
    os.makedirs(out_dir, exist_ok=True)
    saved = []
    for i, u in enumerate(urls, 1):
        fmt = re.search(r"wx_fmt=(\w+)", u)
        ext = (fmt.group(1) if fmt else "jpg").lower()
        ext = {"jpeg": "jpg"}.get(ext, ext)
        if ext not in ("jpg", "png", "gif", "webp", "bmp"):
            # wx_fmt 缺失/异常（常见于老文章的 figure 图）——先按未知存，下面写完再嗅探改名
            ext = "bin"
        name = f"g{i:02d}.{ext}"
        path = os.path.join(out_dir, name)
        if os.path.exists(path) and os.path.getsize(path) > 1024:
            saved.append({"index": i, "url": u, "file": os.path.relpath(path, HERE).replace("\\", "/")})
            continue
        headers = {"User-Agent": UA, "Referer": referer}
        try:
            if cffi_requests is not None:
                r = cffi_requests.get(u, headers=headers, impersonate="chrome", timeout=40)
                data = r.content
            else:
                req = urllib.request.Request(u, headers=headers)
                with urllib.request.urlopen(req, timeout=40) as resp:
                    data = resp.read()
            if len(data) < 512:
                raise ValueError(f"太小（{len(data)}B）")
            # 防盗链占位图必须当成失败，否则会安静地存一堆一样的灰图
            if _looks_like_placeholder(data):
                raise ValueError(f"疑似图床占位图（{len(data)}B），多为 Referer 被拒")
            with open(path, "wb") as f:
                f.write(data)
            # 扩充名：按文件头判断真实格式（.bin → .webp/.jpg/.png/.gif）
            if ext == "bin":
                head = data[:12]
                real = (
                    "jpg" if head[:2] == b"\xff\xd8"
                    else "png" if head[:8] == b"\x89PNG\r\n\x1a\n"
                    else "gif" if head[:3] == b"GIF"
                    else "webp" if head[8:12] == b"WEBP"
                    else "bin"
                )
                if real != "bin":
                    newpath = os.path.join(out_dir, f"g{i:02d}.{real}")
                    os.replace(path, newpath)
                    path = newpath
                    name = os.path.basename(path)
            saved.append(
                {
                    "index": i,
                    "url": u,
                    "file": os.path.relpath(path, HERE).replace("\\", "/"),
                    "bytes": len(data),
                }
            )
        except Exception as e:  # 单张失败不影响整篇
            print(f"    ! 图 {i} 下载失败：{e}")
    return saved


# ── 主流程 ──────────────────────────────────────────────────────────
def handle(url: str, html: str, force: bool) -> bool:
    info = parse(html)
    if not info["html"]:
        print("  ✘ 没解析出正文")
        return False
    slug = slugify(url, info["title"])
    raw_path = os.path.join(RAW_DIR, slug + ".json")
    os.makedirs(RAW_DIR, exist_ok=True)
    os.makedirs(HTML_DIR, exist_ok=True)

    day = (info["publishedAt"] or time.strftime("%Y-%m-%d")).replace("-", "")
    html_path = os.path.join(HTML_DIR, f"{day}_{slug}.html")
    if force or not os.path.exists(html_path):
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(html)

    imgs = download_images(info["images"], slug, _img_referer(url)) if info["images"] else []
    rec = {
        "sourceUrl": url,
        "slug": slug,
        "title": info["title"],
        "author": info["author"] or "南岭禅寺",
        "publishedAt": info["publishedAt"],
        "digest": info["digest"],
        "html": info["html"],
        "images": imgs,
        "fetchedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    with open(raw_path, "w", encoding="utf-8") as f:
        json.dump(rec, f, ensure_ascii=False, indent=1)
    print(
        f"  ✔ {info['title'][:28]} | 正文 {len(info['html'])} 字 | 图 {len(imgs)}/{len(info['images'])} | {slug}"
    )
    return True


def load_urls() -> list[str]:
    if not os.path.exists(URLS):
        return []
    out = []
    with open(URLS, encoding="utf-8") as f:
        for line in f:
            s = line.strip()
            if s and not s.startswith("#") and "mp.weixin.qq.com" in s:
                out.append(s.split()[0])
    return out


def done_urls() -> set[str]:
    got = set()
    if os.path.isdir(RAW_DIR):
        for fn in os.listdir(RAW_DIR):
            if fn.endswith(".json"):
                try:
                    with open(os.path.join(RAW_DIR, fn), encoding="utf-8") as f:
                        got.add(json.load(f).get("sourceUrl", ""))
                except Exception:
                    pass
    return got


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url")
    ap.add_argument("--local", help="解析本地 HTML（手工另存的页面）")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    if args.local:
        with open(args.local, encoding="utf-8", errors="replace") as f:
            html = f.read()
        print(f"解析本地文件 {args.local}（{len(html)} 字节）")
        return 0 if handle("local:" + os.path.basename(args.local), html, True) else 1

    urls = [args.url] if args.url else load_urls()
    if not urls:
        print(f"没有可抓的链接：{URLS} 为空？")
        return 2

    done = set() if args.force else done_urls()
    todo = [u for u in urls if u not in done]
    print(f"共 {len(urls)} 条，待抓 {len(todo)} 条（已抓 {len(urls) - len(todo)}）\n")

    ok = blocked = bad = 0
    for i, u in enumerate(todo, 1):
        print(f"[{i}/{len(todo)}] {u[:96]}")
        try:
            final, html = _get(u)
            if ok + blocked + bad > 0:
                time.sleep(random.uniform(2.0, 4.0))  # 别把 IP 打急
            ok += 1 if handle(u, html, args.force) else 0
        except Blocked as e:
            blocked += 1
            print(f"  ⛔ BLOCKED：{e}")
        except Exception as e:
            bad += 1
            print(f"  ✘ 失败：{type(e).__name__}: {e}")

    print(f"\n完成：成功 {ok} / 被风控 {blocked} / 出错 {bad}")
    if blocked and not ok:
        print(
            "\n全部被风控挡住。可选：\n"
            "  1) 换网络/等一会儿再跑（微信按 IP 限流，冷却后可能自行放行）；\n"
            "  2) 浏览器打开文章 → Ctrl+S 存成 html → 放进 inbox/ → python fetch.py --local inbox/xx.html；\n"
            "  3) 从微信客户端打开 → 复制全文 → 粘到 inbox/xx.txt（build_entries.py 支持纯文本）。"
        )
        return 3
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
