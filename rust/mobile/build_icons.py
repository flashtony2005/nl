# -*- coding: utf-8 -*-
"""把 zbmap-mini 的本地图标移植到 H5。

- 全量复制 119 张 PNG（约 1.3 MB）到 assets/icons/，保留原目录结构；
- 生成 data/icon-manifest.json：引用次数、状态（active / unused）、尺寸、
  以及「语义 key → 图标」的 H5 落点映射；
- 只生成 assets/icons/**（H5 图标文件）与 data/icon-manifest.json（清单报告）。
  2026-11-06 起不再生成 inline-icons.js：H5 已改为只读后端，图标按文件加载。

重跑条件：小程序图标有增删、或 H5_MAP 调整。
"""
import base64
import json
import re
import shutil
from collections import Counter
from pathlib import Path

from PIL import Image

MINI = Path(r"F:/project/zb/zbmap-mini")
ROOT = Path(__file__).resolve().parent
SRC = MINI / "images"
DST = ROOT / "assets" / "icons"

# H5 里实际使用的语义映射（对齐小程序首页宫格 / tabBar / 详情页按钮）
H5_MAP = {
    "tab_home": "home/首页-未选中状态.png",
    "tab_home_on": "home/首页-选中状态.png",
    "tab_map": "home/导览-未选中状态.png",
    "tab_map_on": "home/导览-选中状态.png",
    "tab_my": "home/未选中-我的.png",
    "tab_my_on": "home/我的-选中状态.png",
    # 首页 8 宫格：按项目方逐条指定，用 B 套（images/ 根目录 123x123 彩色插画）
    "grid_sight": "左步景点.png",     "grid_sight_mini": "home/左步景点.png",
    "grid_food": "特色美食.png",       "grid_food_mini": "home/美味餐饮.png",
    "grid_stay": "休憩好地.png",       "grid_stay_mini": "home/智慧导览.png",
    "grid_park": "景区停车.png",       "grid_park_mini": "home/景区停车.png",
    "grid_toilet": "旅游厕所.png",     "grid_toilet_mini": "home/旅游厕所.png",
    "grid_route": "游径导览.png",      "grid_route_mini": "home/推荐路线.png",
    "grid_news": "通知公告.png",       "grid_news_mini": "home/通知公告.png",
    "grid_walk": "手绘地图.png",       "grid_walk_mini": "home/移步换景.png",
    "search": "home/搜索.png",
    # 首页三个区块标题横幅（小程序是图片标题，不是文字）
    "sec_route": "home/路线推荐/路线推荐.png",
    "sec_food": "home/美食推荐/美食推荐.png",
    "sec_famous": "home/热门推荐/热门推荐.png",
    "lang_cn": "内页/景点详情/中.png",
    "lang_en": "内页/景点详情/英.png",
    "locate": "当前定位.png",
    "route_bg": "home/路线背景.png",
    "marker": "Marker.png",
    "arrow": "right_arrow.png",
    "logo": "漫游左步.png",
    "logo_home": "home/漫游左步.png",
}

# 两套并存的首页宫格图标：A 套是源码事实，B 套是项目方指定的 H5 呈现
ICON_SETS = {
    "A_home_flat": {
        "desc": "home/ 目录 126x126 扁平青绿插画，小程序 index.wxml 实际引用（源码事实）",
        "h5Status": "保留为 *_mini 键，可一键切回",
        "icons": {
            "左步景点": "home/左步景点.png", "美味餐饮": "home/美味餐饮.png",
            "住宿(借用)": "home/智慧导览.png", "景区停车": "home/景区停车.png",
            "旅游厕所": "home/旅游厕所.png", "推荐路线": "home/推荐路线.png",
            "通知公告": "home/通知公告.png", "移步换景": "home/移步换景.png",
            "Logo(源码实际引用)": "home/漫游左步.png",
        },
    },
    "B_root_illustration": {
        "desc": "images/ 根目录 123x123 彩色插画，全库 0 引用；按项目方逐条指定用于 H5 首页",
        "h5Status": "H5 当前默认（grid_* 主键）",
        "icons": {
            "左步景点": "左步景点.png", "美味餐饮": "特色美食.png",
            "住宿(Stay)": "休憩好地.png", "景区停车": "景区停车.png",
            "旅游厕所": "旅游厕所.png", "推荐路线": "游径导览.png",
            "通知公告": "通知公告.png", "移步换景": "手绘地图.png",
            "Logo(H5 当前)": "漫游左步.png",
        },
    },
}

# 首页「真正可见」的本地图标（剔除 wxml 注释块、只看生效渲染）
# value = (角色, 证据位置)
HOME_VISIBLE = {
    "home/漫游左步.png": ("站点 Logo", "index.wxml:9"),
    "home/搜索.png": ("搜索按钮", "index.wxml:13"),
    "home/左步景点.png": ("宫格1 左步景点", "index.wxml:31"),
    "home/推荐路线.png": ("宫格2 推荐路线", "index.wxml:39"),
    "home/美味餐饮.png": ("宫格3 美味餐饮", "index.wxml:47"),
    "home/景区停车.png": ("宫格4 景区停车", "index.wxml:55"),
    "home/旅游厕所.png": ("宫格5 旅游厕所", "index.wxml:68"),
    "home/移步换景.png": ("宫格6 移步换景", "index.wxml:76"),
    "home/智慧导览.png": ("宫格7 预约（图标名与标题不一致）", "index.wxml:84"),
    "home/通知公告.png": ("宫格8 通知公告", "index.wxml:92"),
    "home/路线推荐/路线推荐.png": ("栏目标题横幅 路线推荐", "index.wxml:169"),
    "home/美食推荐/美食推荐.png": ("栏目标题横幅 美食推荐", "index.wxml:200"),
    "home/热门推荐/热门推荐.png": ("栏目标题横幅 名人栏目", "index.wxml:223"),
    "home/首页-未选中状态.png": ("tabBar 首页 未选中", "app.json"),
    "home/首页-选中状态.png": ("tabBar 首页 选中", "app.json"),
    "home/导览-未选中状态.png": ("tabBar 导览 未选中", "app.json"),
    "home/导览-选中状态.png": ("tabBar 导览 选中", "app.json"),
    "home/未选中-我的.png": ("tabBar 我的 未选中", "app.json"),
    "home/我的-选中状态.png": ("tabBar 我的 选中", "app.json"),
}

# 名字像首页、实际不在首页渲染的（用于避免误移植）
HOME_NOT_VISIBLE = {
    "home/景点介绍/景点介绍.png": "只出现在 index.wxml:176-193 的注释块内，首页不渲染",
    "home/路线背景.png": "首页 <router> 组件内该引用在注释块；生效引用在二级页 pages/index/router/router.wxml:12",
    "home/搜索框.png": "全库 0 引用，未使用素材",
    "home/美食推荐/2.png": "全库 0 引用，未使用素材",
    "手绘地图.png": "全库 0 引用；小程序源码用 home/移步换景.png。按用户指定在 H5 用作「移步换景」图标",
    "home/1.png": "不存在；index.js album 初始占位，运行时被远程 thumb 覆盖",
    "home/2.png": "不存在；index.js album 初始占位，运行时被远程 thumb 覆盖",
}

# B 套（根目录 123x123）在小程序源码里全部 0 引用，但项目方逐条指定了宫格语义
B_SEMANTICS = {
    "左步景点.png": "左步景点", "特色美食.png": "美味餐饮",
    "休憩好地.png": "住宿推荐 / Stay", "景区停车.png": "景区停车",
    "旅游厕所.png": "旅游厕所", "游径导览.png": "推荐路线",
    "通知公告.png": "通知公告", "手绘地图.png": "移步换景",
    "漫游左步.png": "Logo（258x84，H5 当前使用；home/ 219x59 版为源码引用，保留 logo_home 键）",
}
for _f, _role in B_SEMANTICS.items():
    HOME_NOT_VISIBLE.setdefault(
        _f, f"全库 0 引用；B 套设计稿，按项目方指定对应 H5 宫格「{_role}」")

# 源码中引用过但物理文件不存在的（CCMiniCloud 模板残留），仅记录不移植
refs = Counter()
for ext in ("*.wxml", "*.js", "*.wxss", "*.json"):
    for f in MINI.rglob(ext):
        if "images" in f.parts:
            continue
        try:
            t = f.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for m in re.findall(r"(?:/)?images/([A-Za-z0-9_一-龥./\-]+\.(?:png|jpg|jpeg|gif|svg))", t):
            refs[m] += 1

files = sorted(p for p in SRC.rglob("*") if p.is_file())
if DST.exists():
    shutil.rmtree(DST)
DST.mkdir(parents=True, exist_ok=True)

inline, manifest = {}, []
for p in files:
    rel = p.relative_to(SRC).as_posix()
    out = DST / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(p, out)
    try:
        with Image.open(p) as im:
            size = list(im.size)
            mode = im.mode
    except Exception:
        size, mode = [], ""
    n = refs.get(rel, 0)
    role, ref = HOME_VISIBLE.get(rel, ("", ""))
    manifest.append({
        "path": rel, "bytes": p.stat().st_size, "size": size, "mode": mode,
        "refCount": n, "status": "active" if n else "unused",
        "h5Keys": [k for k, v in H5_MAP.items() if v == rel],
        "homeVisible": rel in HOME_VISIBLE, "homeRole": role, "homeRef": ref,
        "homeNote": HOME_NOT_VISIBLE.get(rel, ""),
    })
    inline[rel] = "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode("ascii")

dead = sorted(set(refs) - {m["path"] for m in manifest})
(ROOT / "data" / "icon-manifest.json").write_text(json.dumps({
    "source": "zbmap-mini/images", "total": len(manifest),
    "active": sum(1 for m in manifest if m["status"] == "active"),
    "unused": sum(1 for m in manifest if m["status"] == "unused"),
    "deadRefs": dead, "h5Map": H5_MAP, "icons": manifest,
    "homeVisibleCount": len(HOME_VISIBLE),
    "homeVisible": {k: {"role": v[0], "ref": v[1]} for k, v in HOME_VISIBLE.items()},
    "homeNotVisible": HOME_NOT_VISIBLE,
    "iconSets": ICON_SETS,
}, ensure_ascii=False, indent=1), encoding="utf-8")
# 不再生成内联图标：H5 只读后端，图标按 assets/icons 文件加载

used_keys = set(H5_MAP)   # inline 映射仅用于校验图标是否齐全，不落盘
missing = [k for k, v in H5_MAP.items() if v not in inline]
print(f"copied {len(files)} icons -> assets/icons/  ({sum(p.stat().st_size for p in files)/1024:.0f} KB)")
print(f"active {sum(1 for m in manifest if m['status']=='active')} / unused {sum(1 for m in manifest if m['status']=='unused')} / dead refs {len(dead)}")
print(f"h5Map {len(used_keys)} keys | missing files: {missing or 'none'}")
print("icons written: assets/icons/**")
print(f"home visible icons: {len(HOME_VISIBLE)} | icon sets: {', '.join(ICON_SETS)}")
