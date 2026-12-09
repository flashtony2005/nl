# -*- coding: utf-8 -*-
"""属性测试 BUG-001：小程序跳转目标必须存在且分包前缀正确。
属性：∀ 跳转 url t：去掉 query 后，t 必须命中 app.json 的页面集合；
      若页面属于分包，则 t 必须以该分包 root 开头（/pkg/...），不得写成 /pages/...
用法: python prop_mini_paths.py [miniprogram根]
"""
import json, os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else r"F:/project/nl/nl-mini"
APP = os.path.join(ROOT, "app.json")


def load_pages():
    cfg = json.load(open(APP, encoding="utf-8"))
    main = {p if p.startswith("/") else "/" + p for p in cfg.get("pages", [])}
    sub = {}
    for sp in cfg.get("subPackages", []) or cfg.get("subpackages", []):
        r = sp["root"].strip("/")
        for p in sp.get("pages", []):
            full = "/" + r + "/" + p.lstrip("/")
            sub[full] = r
            main.add(full)
    return main, sub


NAV = re.compile(r"""(?:navigateTo|redirectTo|switchTab|reLaunch|navigateBack)\s*\(\s*\{?[^}]*?url\s*:\s*['"`]([^'"`]+)['"`]""", re.S)
TAG = re.compile(r"""<navigator[^>]*\burl\s*=\s*['"]([^'"]+)['"]""", re.S)


def scan():
    hits = []
    for dp, ds, fs in os.walk(ROOT):
        ds[:] = [d for d in ds if d not in {"node_modules", ".git", "minitest"}]
        for f in fs:
            if not f.endswith((".js", ".wxml")):
                continue
            p = os.path.join(dp, f)
            try:
                t = open(p, encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            for m in list(NAV.finditer(t)) + list(TAG.finditer(t)):
                hits.append((os.path.relpath(p, ROOT).replace("\\", "/"), m.group(1)))
    return hits


def main():
    if not os.path.exists(APP):
        print("找不到 app.json:", APP)
        return 2
    pages, sub = load_pages()
    hits = scan()
    missing, wrong_prefix, dynamic, ok = [], [], [], 0

    def candidates(src, url):
        """候选绝对路径：绝对写法直接用；相对写法按源文件目录归一化（试两级基准）。"""
        clean = url.split("?")[0]
        if clean.startswith("/"):
            return [clean]
        d = os.path.dirname(src).replace("\\", "/")
        out = []
        for base in (d, os.path.dirname(d)):
            p = os.path.normpath(os.path.join(base, clean)).replace("\\", "/")
            if not p.startswith("/"):
                p = "/" + p
            if p not in out:
                out.append(p)
        return out

    for src, url in hits:
        if "{{" in url or "${" in url:
            dynamic.append((src, url))
            continue
        cands = candidates(src, url)
        hit = next((c for c in cands if c in pages), None)
        if hit is None:
            missing.append((src, url, cands))
            continue
        root = sub.get(hit)
        if root and not hit.startswith("/" + root + "/"):
            wrong_prefix.append((src, url, root))
            continue
        ok += 1

    print("跳转引用 %d 处（静态 %d / 动态 %d）" % (len(hits), len(hits) - len(dynamic), len(dynamic)))
    print("  ✓ 合法        :", ok)
    print("  ✗ 目标不存在  :", len(missing))
    print("  ✗ 分包前缀错  :", len(wrong_prefix))
    for t, s in [("目标不存在", missing), ("分包前缀错", wrong_prefix)]:
        for row in s[:8]:
            print("   [%s] %s" % (t, row))
    bad = len(missing) + len(wrong_prefix)
    print("\n结论:", "属性成立" if bad == 0 else "属性被破坏 %d 处" % bad)
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
