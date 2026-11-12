"""小程序工程结构校验（模拟微信开发者工具在编译期会拒绝的几类问题）。

没有安装开发者工具时，这些是「打开就报错」的主要来源：
1. app.json 里的页面缺 .js/.json/.wxml；
2. tabBar 的 pagePath 不在 pages 里，或图标文件不存在；
3. 页面 json 的 usingComponents 指向不存在的组件；
4. wxml 里用了自定义组件但没在 json 里声明；
5. wxml 的 <import>/<include> 指向不存在的文件；
6. 模板用到的数据 key 没在 js 的 data / setData 里出现。

用法：python scripts/verify_mini_project.py
"""
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "zzty-mini")
ROOT = os.path.normpath(ROOT)

fails = []
checks = 0


def check(ok, msg):
    global checks
    checks += 1
    if not ok:
        fails.append(msg)
    return ok


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def rel(p):
    return os.path.normpath(os.path.join(ROOT, p.lstrip("/")))


def comp_files(path):
    """组件路径可能是 /cmpts/x/x 也可能不带后缀。"""
    base = rel(path)
    return all(os.path.exists(base + ext) for ext in (".js", ".json", ".wxml"))


app = load_json(os.path.join(ROOT, "app.json"))
pages = app["pages"]

print("1) app.json 页面与 tabBar")
for p in pages:
    missing = [e for e in (".js", ".json", ".wxml") if not os.path.exists(os.path.join(ROOT, p + e))]
    check(not missing, f"页面 {p} 缺文件 {missing}")

for it in app.get("tabBar", {}).get("list", []):
    check(it["pagePath"] in pages, f"tabBar 的 pagePath 不在 pages 里：{it['pagePath']}")
    for k in ("iconPath", "selectedIconPath"):
        icon = it.get(k)
        if icon:
            check(os.path.exists(rel(icon)), f"tabBar 图标不存在：{icon}")
check(os.path.exists(rel(app.get("sitemapLocation", "sitemap.json"))), "sitemap.json 不存在")

print("2) usingComponents 与 wxml 引用")
CUSTOM_TAG = re.compile(r"<([a-z][a-z0-9]*-[a-z0-9-]+)[\s/>]", re.I)
BUILTIN_PREFIX = ("wx-", "swiper-", "movable-", "cover-", "rich-", "scroll-", "match-", "page-")
# 平台内置组件（不是自定义组件，不需要 usingComponents）
BUILTIN_TAGS = {
    "web-view", "channel-video", "channel-live", "open-data", "ad", "ad-custom",
    "official-account", "native-component", "functional-page-navigator",
    "live-player", "live-pusher", "voip-room", "editor", "keyboard-accessory",
}

for p in pages:
    page_json = load_json(os.path.join(ROOT, p + ".json"))
    using = page_json.get("usingComponents", {}) or {}
    for name, path in using.items():
        if path.startswith("plugin://"):
            continue
        check(comp_files(path), f"{p}.json 声明的组件 {name} → {path} 缺文件")

    wxml_path = os.path.join(ROOT, p + ".wxml")
    raw = open(wxml_path, encoding="utf-8").read()
    wxml = re.sub(r"<!--.*?-->", "", raw, flags=re.S)

    for src in re.findall(r"<(?:import|include)\s+src=[\"']([^\"']+)[\"']", wxml):
        target = os.path.normpath(os.path.join(os.path.dirname(wxml_path), src))
        check(os.path.exists(target), f"{p}.wxml 的 import/include 指向不存在的文件：{src}")

    used = {t.lower() for t in CUSTOM_TAG.findall(wxml)}
    for tag in sorted(used):
        if any(tag.startswith(b) for b in BUILTIN_PREFIX):
            continue
        # wxs / template 等不是组件
        if tag in ("wxs", "template") or tag in BUILTIN_TAGS:
            continue
        check(
            any(k.lower() == tag for k in using),
            f"{p}.wxml 用了 <{tag}> 但 json 里没声明（usingComponents）",
        )

print("3) 模板数据键 vs js")
IGNORE = {"true", "false", "null", "undefined", "item", "index", "wxParseData"}
for p in pages:
    js_path = os.path.join(ROOT, p + ".js")
    wxml = re.sub(r"<!--.*?-->", "", open(os.path.join(ROOT, p + ".wxml"), encoding="utf-8").read(), flags=re.S)
    js = open(js_path, encoding="utf-8").read()
    roots = set(re.findall(r"\{\{\s*!?\s*([A-Za-z_$][\w$]*)", wxml))
    for r in sorted(roots - IGNORE):
        check(
            re.search(r"\b" + re.escape(r) + r"\b", js) is not None,
            f"{p}.wxml 用了 {{{{{r}}}}} 但 js 里没有",
        )

print()
print(f"检查项 {checks} 个，问题 {len(fails)} 个")
for f in fails:
    print("  ✗", f)
sys.exit(1 if fails else 0)
