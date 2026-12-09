# -*- coding: utf-8 -*-
"""探测：普通 Chrome UA 能否直连拿到公众号正文（用户已自测通过，这里在本机复核）。"""
import re, sys, urllib.request

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
URL = "https://mp.weixin.qq.com/s?__biz=MzA4NTYwOTk5Ng==&mid=2650268723&idx=1&sn=3a7f004bb7e9872d09033615005a1d84"

req = urllib.request.Request(URL, headers={"User-Agent": UA, "Accept-Language": "zh-CN,zh;q=0.9"})
with urllib.request.urlopen(req, timeout=30) as r:
    html = r.read().decode("utf-8", "replace")

print("bytes =", len(html))
print("has js_content =", 'id="js_content"' in html)
print("blocked =", "环境异常" in html)
m = re.search(r'<h1[^>]*class="rich_media_title[^"]*"[^>]*>(.*?)</h1>', html, re.S)
print("title =", re.sub(r"<[^>]+>", "", m.group(1)).strip() if m else None)
body = re.search(r'<div class="rich_media_content[^"]*"[^>]*id="js_content"[^>]*>(.*?)<script', html, re.S)
print("body chars =", len(body.group(1)) if body else 0)
print("img count =", html.count("mmbiz.qpic.cn"))
print("pub time =", re.findall(r'var ct = "(\d+)"', html)[:1])
print("nickname =", re.findall(r'var nickname = "([^"]*)"', html)[:1])
