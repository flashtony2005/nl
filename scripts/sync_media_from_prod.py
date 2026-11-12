"""【DEPRECATED】把业务图片从线上同步到本地 `rust/server/zbfiles/`（只读线上，不改任何数据）。

⚠ 已废弃：业务图片统一由 `scripts/sync_latest_ui.py` 同步（默认 dry-run、--apply 才写）。
本脚本仅作应急参考，且自 A6 起**默认 dry-run**：不带参数只打印计划、零写盘。

为什么需要：库里存的是 MySQL 时代的相对路径（`Upload/Picture/zzab/x.jpeg`、
`zzab/x.jpeg`），二进制文件从来没进过仓库；本地 `zbfiles/` 不存在，
`/file/api/download/**` 只能回占位 SVG，于是所有列表都是空图。

目录布局要与 `zuobu.rs::resolve_file` 的两个候选一致：
    zbfiles/<path>                      （path 以 Upload/ 开头）
    zbfiles/Upload/Picture/<path>       （path 是 zzab/x.jpg 这种短路径）

用法：
    python scripts/sync_media_from_prod.py            # 默认 dry-run，只打印计划、零写盘
    python scripts/sync_media_from_prod.py --apply   # 确需时才真正下载写盘
    （--dry-run 仍被接受，等价于不带参数）
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request

LOCAL_API = os.environ.get("LOCAL_API", "http://127.0.0.1:8099")
PROD = os.environ.get("PROD_BASE", "https://zhenzhutiyu.com")
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "rust", "server", "zbfiles"))

KINDS = [
    "home_slot", "course", "study", "teambuilding", "buddy",
    "gear", "event", "venue", "company", "construction", "tutorial",
]
# 正文里可能出现这两种前缀，都归一到相对路径
INLINE = re.compile(r"(?:/api/file/download/|/file/api/download/|/file/api/download/thumb/\d+/)([^\"')\s<>]+)")

# 默认 dry-run（A6/F22）：仅显式 --apply 且未给 --dry-run 才写盘，
# 与 sync_latest_ui.py 的默认行为统一；不带参数运行只打印计划、零写盘。
apply_write = "--apply" in sys.argv and "--dry-run" not in sys.argv
dry = not apply_write


def api(path):
    with urllib.request.urlopen(LOCAL_API + path, timeout=15) as r:
        return json.loads(r.read().decode())["data"]


def local_path(rel):
    rel = rel.lstrip("/")
    if rel.startswith("Upload/"):
        return os.path.join(ROOT, rel)
    return os.path.join(ROOT, "Upload", "Picture", rel)


def collect():
    paths = set()
    for kind in KINDS:
        for row in api(f"/zb/api/v2/{kind}?all=1&limit=500") or []:
            if row.get("cover"):
                paths.add(row["cover"])
            for g in row.get("gallery") or []:
                if g:
                    paths.add(g)
            for v in row.values():
                if isinstance(v, str) and "/api/file/download/" in v:
                    for m in INLINE.finditer(v):
                        paths.add(m.group(1))
            aid = row.get("_articleId")
            if aid:
                for a in api(f"/zb/api/v2/attachments/{aid}") or []:
                    if a.get("url"):
                        paths.add(a["url"])
    return sorted(p for p in paths if p and not p.startswith("http"))


targets = collect()
print(f"待同步 {len(targets)} 个文件 → {ROOT}")
ok = skip = fail = 0
failures = []

for rel in targets:
    dst = local_path(rel)
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        skip += 1
        continue
    if dry:
        print("  would fetch", rel)
        continue
    url = f"{PROD}/file/api/download/{rel.lstrip('/')}"
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            body = r.read()
            ctype = r.headers.get("content-type", "")
        # 占位图/错误页不要当素材落盘
        if not body or "svg" in ctype or "json" in ctype or "html" in ctype:
            fail += 1
            failures.append(f"{rel} → 线上返回 {ctype}（不是图片）")
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, "wb") as f:
            f.write(body)
        ok += 1
        print(f"  ✓ {rel} ({len(body)//1024}KB)")
    except urllib.error.HTTPError as e:
        fail += 1
        failures.append(f"{rel} → HTTP {e.code}")
    except Exception as e:
        fail += 1
        failures.append(f"{rel} → {e}")

print()
print(f"下载 {ok} / 已存在 {skip} / 失败 {fail}")
for f in failures[:15]:
    print("  ✗", f)
sys.exit(1 if fail else 0)
