#!/usr/bin/env python3
"""业务数据清洗导入：MySQL `zzty` → Turso `articles(kind + ext_json)`。

**字段按语义设计**（2026-11-09 16:45 用户定调）：不再沿用 `zzXX01..16` 编号列，
`ext_json` 用语义化 key（title / address / lat / lng / openTime / price …），
小程序后续重构适配。编号列 → 语义字段的对照记录在 `data/field_mapping.json`。

## 三层处理

**1. 列投影**：语义字段同时投影到 `articles` 标准列（title / status /
featured_image / sort_order / content / created_at …），列表页直接走 SQL，
不必解析 JSON；`ext_json` 保留同一份，保证接口平铺后字段齐全。

**2. 值清洗**
| 问题 | 处理 |
|---|---|
| 图片路径 `Upload\\Picture\\..` | 统一正斜杠 |
| 富文本裸 `Upload/..` 图 | 补 `/api/file/download/` 前缀 |
| 空串 `""` | 转 null |
| `bit(1)` 返回 `b'\\x01'` | 转 booleans / status |
| 日期 `2026-05-11 03:19:30` | 转 ISO `2026-05-11T03:19:30` |
| 坐标是 varchar | 转 float `lat` / `lng` + `validCoord` |
| 状态 1/0 | `status`=published/draft + `enabled`=true/false |
| 字典 code | 解析中文名到 `{key}Name` |
| 正文里的图 | 提取成 `gallery` 数组 |

**3. JSON 字段对应**
- `ext_json` 语义 key；关联内联 `relations.zzah` / `relations.spec`（驼峰 `zzabSpec07`）
- `_v` = 结构版本 2
- 同步生成 `content_types.field_schema`（`target=ext` + 语义 key），管理台直接可编辑
- 输出 `data/field_mapping.json`：编号列 ↔ 语义字段 ↔ 中文名 ↔ 类型，作为小程序重构对照表

用法（凭据走环境变量，只读 MySQL）：
    MYSQL_PWD='<pwd>' python scripts/clean_import_articles.py --dry-run
    MYSQL_PWD='<pwd>' python scripts/clean_import_articles.py --apply
"""

import argparse
import datetime
import decimal
import json
import os
import re
import sqlite3
import sys
from pathlib import Path

import pymysql

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
DEFAULT_LOCAL_DB = ROOT / "rust" / "server" / "cms.db"


def migration_guard(force, db_path):
    """A5 执行 guard：目标库已有 field_def 表或语义 kind 时，不带 --force 直接退出且零写入。

    这些一次性迁移脚本会用旧 MySQL 数据覆盖最终展示数据；库一旦初始化过就不该再跑。
    检查用 sqlite 只读连接（库不存在则直接放行），绝不创建/写入任何文件。
    """
    if force:
        return
    from pathlib import Path
    if not Path(db_path).is_file():
        return
    import sqlite3
    try:
        con = sqlite3.connect("file:%s?mode=ro" % db_path, uri=True)
        names = {r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        has_field_def = "field_def" in names
        has_semantic_kind = False
        if "articles" in names:
            has_semantic_kind = con.execute(
                "SELECT 1 FROM articles WHERE kind NOT LIKE 'zz%' "
                "AND kind NOT IN ('asset','dictionary','marker','route','post') LIMIT 1"
            ).fetchone() is not None
        con.close()
    except sqlite3.Error:
        return
    if has_field_def or has_semantic_kind:
        sys.exit(
            "[guard] 目标库已含 field_def 表 / 语义 kind（已是 v2 正式库）。"
            "重跑会用旧数据覆盖现有内容；确认要重建请显式加 --force。零写入，已退出。"
        )


TENANT = "t_demo"
SCHEMA_VERSION = 2

# ── 域元数据 ────────────────────────────────────────────────────────────
# map 每项：(语义字段, 中文名, 语义类型, 原编号列)
# 语义类型决定清洗方式与表单 widget：
#   text 纯文本 · num 数值 · rich 富文本 · img 单图 · bool 状态位
#   lat 纬度 · lng 经度 · dict 字典码 · date 日期 · phone 电话 · url 链接
DOMAINS = {
    "zzaa": {
        "kind": "home_slot", "label": "首页展示位", "icon": "🏠", "tab": "首页",
        "hint": "小程序首页轮播 / 功能菜单 / 服务入口，按展示位类型区分",
        "pk_col": "zzaa01",
        "map": [
            ("title", "标题", "text", "zzaa02"),
            ("slotType", "展示位类型", "dict", "zzaa03"),
            ("sortOrder", "排序", "num", "zzaa04"),
            ("cover", "图片", "img", "zzaa05"),
            ("video", "视频", "img", "zzaa06"),
            ("link", "跳转链接", "url", "zzaa07"),
            ("enabled", "状态", "bool", "zzaa08"),
            ("openMode", "打开方式", "text", "zzaa09"),
        ],
        "dict": {"slotType": ["sytpsplx"]},
    },
    "zzab": {
        "kind": "course", "label": "课程预约", "icon": "📚", "tab": "课程",
        "hint": "课程名称、适合年龄、时间安排、规格价格、课程介绍与注意事项",
        "pk_col": "zzab01",
        "map": [
            ("category", "类型", "dict", "zzab02"),
            ("classType", "课程类别", "dict", "zzab03"),
            ("title", "课程名称", "text", "zzab04"),
            ("ageRange", "适合年龄", "text", "zzab05"),
            ("schedule", "时间安排", "text", "zzab06"),
            ("spec", "规格", "text", "zzab07"),
            ("price", "价格", "text", "zzab08"),
            ("content", "课程介绍", "rich", "zzab09"),
            ("notice", "注意事项", "rich", "zzab10"),
            ("cover", "图片", "img", "zzab11"),
            ("enabled", "状态", "bool", "zzab12"),
            ("phone", "联系电话", "phone", "zzab13"),
            ("hot", "是否热销", "bool", "zzab14"),
            ("sortOrder", "排序", "num", "zzab15"),
        ],
        "dict": {"category": ["kcyylx"], "classType": ["kclb"]},
        "rel": "zzab_zzah",
    },
    "zzac": {
        "kind": "study", "label": "农场研学", "icon": "🌾", "tab": "研学",
        "hint": "研学项目：主题、适合人群、价格、行程安排、亮点与安全保障",
        "pk_col": "zzac01",
        "map": [
            ("category", "项目分类", "dict", "zzac02"),
            ("title", "项目主题", "text", "zzac03"),
            ("lat", "坐标x(纬度)", "lat", "zzac04"),
            ("lng", "坐标y(经度)", "lng", "zzac05"),
            ("address", "地址", "text", "zzac06"),
            ("audience", "适合人群", "text", "zzac07"),
            ("price", "价格", "text", "zzac08"),
            ("itinerary", "行程安排", "rich", "zzac09"),
            ("highlights", "亮点介绍", "rich", "zzac10"),
            ("safety", "安全保障", "rich", "zzac11"),
            ("cover", "图片", "img", "zzac12"),
            ("enabled", "状态", "bool", "zzac13"),
            ("phone", "联系电话", "phone", "zzac14"),
            ("sortOrder", "排序", "num", "zzac15"),
        ],
        "dict": {"category": ["xmfl"]},
        "rel": "zzac_zzah",
    },
    "zzad": {
        "kind": "teambuilding", "label": "团建活动", "icon": "🎯", "tab": "团建",
        "hint": "团建套餐：适合人数、时长、价格、流程安排与服务说明",
        "pk_col": "zzad01",
        "map": [
            ("category", "套餐分类", "dict", "zzad02"),
            ("title", "套餐主题", "text", "zzad03"),
            ("lat", "坐标x(纬度)", "lat", "zzad04"),
            ("lng", "坐标y(经度)", "lng", "zzad05"),
            ("address", "地址", "text", "zzad06"),
            ("headcount", "适合人数", "text", "zzad07"),
            ("duration", "时长", "text", "zzad08"),
            ("price", "价格", "text", "zzad09"),
            ("flow", "流程安排", "rich", "zzad10"),
            ("service", "服务说明", "rich", "zzad11"),
            ("notice", "注意事项", "rich", "zzad12"),
            ("cover", "图片", "img", "zzad13"),
            ("enabled", "状态", "bool", "zzad14"),
            ("phone", "联系电话", "phone", "zzad15"),
            ("sortOrder", "排序", "num", "zzad16"),
        ],
        "dict": {"category": ["tcfl"]},
        "rel": "zzad_zzah",
    },
    "zzae": {
        "kind": "buddy", "label": "找搭子", "icon": "🤝", "tab": "搭子",
        "hint": "运动搭子招募：运动类型、时间、人数、水平要求与跳转链接",
        "pk_col": "zzae01",
        "map": [
            ("sportType", "运动类型", "dict", "zzae02"),
            ("title", "标题", "text", "zzae03"),
            ("content", "内容", "rich", "zzae04"),
            ("lat", "坐标x(纬度)", "lat", "zzae05"),
            ("lng", "坐标y(经度)", "lng", "zzae06"),
            ("address", "地址", "text", "zzae07"),
            ("startTime", "活动时间", "date", "zzae08"),
            ("capacity", "人数", "text", "zzae09"),
            ("level", "运动水平", "text", "zzae10"),
            ("notice", "注意事项", "rich", "zzae11"),
            ("cover", "图片", "img", "zzae12"),
            ("enabled", "状态", "bool", "zzae13"),
            ("link", "跳转链接", "url", "zzae14"),
            ("phone", "联系电话", "phone", "zzae15"),
            ("sortOrder", "排序", "num", "zzae16"),
        ],
        "dict": {"sportType": ["ydlx"]},
        "rel": "zzae_zzah",
    },
    "zzaf": {
        "kind": "gear", "label": "体育用品", "icon": "🛒", "tab": "用品",
        "hint": "体育用品推荐：标题、相关介绍、详情图文与购买链接",
        "pk_col": "zzaf01",
        "map": [
            ("contact", "联系方式", "phone", "zzaf02"),
            ("summary", "相关介绍", "text", "zzaf03"),
            ("content", "详情介绍", "rich", "zzaf04"),
            ("cover", "图片", "img", "zzaf05"),
            ("title", "标题", "text", "zzaf06"),
            ("buyUrl", "购买链接", "url", "zzaf07"),
        ],
    },
    "zzag": {
        "kind": "event", "label": "赛事活动", "icon": "🏆", "tab": "赛事",
        "hint": "赛事：名称、起止日期、详情介绍、成绩查询与往期精彩",
        "pk_col": "zzag01",
        "map": [
            ("title", "标题名称", "text", "zzag02"),
            ("lat", "坐标x(纬度)", "lat", "zzag03"),
            ("lng", "坐标y(经度)", "lng", "zzag04"),
            ("address", "地址", "text", "zzag05"),
            ("startDate", "活动开始日期", "date", "zzag06"),
            ("endDate", "活动结束日期", "date", "zzag07"),
            ("content", "详情介绍", "rich", "zzag08"),
            ("scoreQuery", "成绩查询", "rich", "zzag09"),
            ("pastHighlights", "往期精彩", "rich", "zzag10"),
            ("cover", "图片", "img", "zzag11"),
            ("enabled", "状态", "bool", "zzag12"),
            ("phone", "联系电话", "phone", "zzag13"),
            ("sortOrder", "排序", "num", "zzag14"),
        ],
        "rel": "zzag_zzah",
    },
    "zzah": {
        "kind": "venue", "label": "场地", "icon": "🏟", "tab": "场地",
        "hint": "场地主数据：坐标、地址、开放时间、介绍、收费标准与注意事项",
        "pk_col": "zzah01",
        "map": [
            ("title", "标题", "text", "zzah02"),
            ("lat", "坐标x(纬度)", "lat", "zzah03"),
            ("lng", "坐标y(经度)", "lng", "zzah04"),
            ("address", "地址", "text", "zzah05"),
            ("content", "内容", "rich", "zzah06"),
            ("openTime", "开放时间", "text", "zzah07"),
            ("intro", "场地介绍", "rich", "zzah08"),
            ("charges", "收费标准", "rich", "zzah09"),
            ("notice", "注意事项", "rich", "zzah10"),
            ("cover", "图片", "img", "zzah11"),
            ("enabled", "状态", "bool", "zzah12"),
            ("phone", "联系电话", "phone", "zzah13"),
            ("category", "类型", "dict", "zzah14"),
            ("sortOrder", "排序", "num", "zzah15"),
        ],
        "dict": {"category": ["zzah_zzah14", "xcx_cdyylx"]},
    },
    "zzai": {
        "kind": "company", "label": "企业简介", "icon": "🏢", "tab": "企业",
        "hint": "企业信息：名称、宣传标语、企业介绍、师资力量与荣誉资质",
        "pk_col": "zzai01",
        "map": [
            ("title", "企业名称", "text", "zzai02"),
            ("lat", "坐标x(纬度)", "lat", "zzai03"),
            ("lng", "坐标y(经度)", "lng", "zzai04"),
            ("address", "地址", "text", "zzai05"),
            ("slogan", "宣传标语", "text", "zzai06"),
            ("content", "企业介绍", "rich", "zzai07"),
            ("faculty", "师资力量", "rich", "zzai08"),
            ("honors", "荣誉资质", "rich", "zzai09"),
            ("phone", "联系电话", "phone", "zzai10"),
            ("cover", "封面图", "img", "zzai11"),
        ],
    },
    "zzaj": {
        "kind": "construction", "label": "场地建设", "icon": "🏗", "tab": "建设",
        "hint": "场地建设工程：名称、球场建设说明与工程展示",
        "pk_col": "zzaj01",
        "map": [
            ("title", "名称", "text", "zzaj02"),
            ("lat", "坐标x(纬度)", "lat", "zzaj03"),
            ("lng", "坐标y(经度)", "lng", "zzaj04"),
            ("address", "地址", "text", "zzaj05"),
            ("content", "球场建设", "rich", "zzaj06"),
            ("showcase", "工程展示", "rich", "zzaj07"),
            ("phone", "联系电话", "phone", "zzaj08"),
            ("cover", "封面图", "img", "zzaj09"),
            ("sortOrder", "排序", "num", "zzaj10"),
        ],
    },
    "zzak": {
        "kind": "tutorial", "label": "视频号教学", "icon": "🎬", "tab": "教学",
        "hint": "视频号教学：标题、相关介绍、详情图文与 feed-token",
        "pk_col": "zzak01",
        "map": [
            ("contact", "联系方式", "phone", "zzak02"),
            ("summary", "相关介绍", "text", "zzak03"),
            ("content", "详情介绍", "rich", "zzak04"),
            ("cover", "图片", "img", "zzak05"),
            ("title", "标题", "text", "zzak06"),
            ("feedToken", "feed-token", "text", "zzak07"),
            ("enabled", "状态", "bool", "zzak08"),
            ("sortOrder", "排序", "num", "zzak09"),
        ],
    },
}

# 中间表 → (父域语义 kind, 父表主键原列名)
# 旧表名 → 语义 kind（附件 tableName 映射、映射记录共用）
KIND_RENAME = {t: c["kind"] for t, c in DOMAINS.items()} | {"file": "asset"}

REL_PARENT = {
    "zzab_zzah": ("course", "zzab01"),
    "zzac_zzah": ("study", "zzac01"),
    "zzad_zzah": ("teambuilding", "zzad01"),
    "zzae_zzah": ("buddy", "zzae01"),
    "zzag_zzah": ("event", "zzag01"),
}

# zzab_spec 编号列 → 语义字段（小程序重构后读 spec[i].name / spec[i].priceText）
SPEC_MAP = [
    ("id", "规格ID", "num", "zzab_spec01"),
    ("courseId", "课程ID", "num", "zzab_spec02"),
    ("price", "课程价格", "text", "zzab_spec03"),
    ("sessions", "课程节数", "num", "zzab_spec04"),
    ("duration", "单节时长", "text", "zzab_spec05"),
    ("durationUnit", "时长单位", "text", "zzab_spec06"),
    ("name", "规格名称", "text", "zzab_spec07"),
    ("priceText", "价格显示", "text", "zzab_spec08"),
]

# 附件表字段映射（表名 → 语义 key）
FILE_MAP = [
    ("tableName", "所属表", "text", "table_name"),
    ("tableId", "所属记录ID", "text", "table_Id"),
    ("name", "附件名", "text", "name"),
    ("sort", "排序", "num", "sort"),
    ("storeName", "存储路径", "img", "store_name"),
    ("fileName", "文件名", "text", "file_name"),
    ("mimeType", "MIME 类型", "text", "mimetype"),
    ("type", "附件类型", "dict", "type"),
    ("memo", "备注", "text", "memo"),
]


# ── 清洗原语 ────────────────────────────────────────────────────────────
def path_fix(v: str) -> str:
    """Windows 反斜杠 → 正斜杠，去空白，压缩重复斜杠。"""
    if not v:
        return v
    v = v.replace("\\", "/").strip()
    return re.sub(r"/{2,}", "/", v)


def clean_rich(v):
    """富文本：路径规范化 + 裸 Upload 图补下载前缀。"""
    if not isinstance(v, str) or not v.strip():
        return None
    v = v.replace("\\", "/")
    v = re.sub(r'src="(Upload/[^"]+)"', r'src="/api/file/download/\1"', v)
    v = re.sub(r'src="/(Upload/[^"]+)"', r'src="/api/file/download/\1"', v)
    v = re.sub(r"!\[([^\]]*)\]\((Upload/[^)]+)\)", r"![\1](/api/file/download/\2)", v)
    v = re.sub(r"!\[([^\]]*)\]\(/(Upload/[^)]+)\)", r"![\1](/api/file/download/\2)", v)
    return v.strip()


def clean_text(v):
    if v is None:
        return None
    if isinstance(v, (bytes, bytearray)):
        v = v.decode("utf-8", "replace")
    s = str(v).strip()
    return s or None


def to_bool(v) -> bool:
    if v is None or v == "":
        return False
    if isinstance(v, (bytes, bytearray)):
        return any(v)
    if isinstance(v, bool):
        return v
    if isinstance(v, (int, float)):
        return int(v) != 0
    return str(v).strip().lower() in ("1", "true", "yes", "y", "on")


def to_float(v):
    try:
        return float(str(v).strip())
    except (TypeError, ValueError):
        return None


def iso_time(v):
    s = clean_text(v)
    if not s:
        return None
    s = s.replace("/", "-")
    return s if "T" in s else s.replace(" ", "T")


def norm(v, semantic: str):
    """按语义类型清洗单值。返回 (value, ok)。"""
    if isinstance(v, decimal.Decimal):
        return (f"{v:.2f}", True)
    if isinstance(v, datetime.datetime):
        return (v.isoformat(), True)
    if isinstance(v, datetime.date):
        return (v.isoformat(), True)
    if isinstance(v, (bytes, bytearray)):
        v = to_bool(v) if semantic == "bool" else v.decode("utf-8", "replace")

    if semantic == "img":
        return (clean_text(path_fix(v)) if isinstance(v, str) else clean_text(v), True)
    if semantic == "rich":
        return (clean_rich(v), True)
    if semantic == "bool":
        return (to_bool(v), True)
    if semantic == "lat":
        f = to_float(v)
        return (f if f is not None and -90 <= f <= 90 else None, f is not None)
    if semantic == "lng":
        f = to_float(v)
        return (f if f is not None and -180 <= f <= 180 else None, f is not None)
    if semantic == "num":
        if v is None or v == "":
            return (None, False)
        f = to_float(v)
        if f is None:
            return (clean_text(v), False)
        return (int(f) if f == int(f) else f, True)
    if semantic == "date":
        s = clean_text(v)
        if not s:
            return (None, False)
        s = s.replace("/", "-")
        return (s if "T" in s else s.replace(" ", "T"), True)
    if semantic == "url":
        s = clean_text(v)
        return (path_fix(s) if s and not s.startswith(("http", "#", "/")) else s, bool(s))
    if semantic == "phone":
        return (clean_text(v), True)
    return (clean_text(v), True)


def load_dicts(cur) -> dict:
    """catalog_code -> {code: name}，排除籍贯。"""
    cur.execute("SELECT catalog_code, code, name FROM dictionary WHERE catalog_code <> 'jg'")
    out: dict = {}
    for cat, code, name in cur.fetchall():
        out.setdefault(cat, {})[str(code)] = name
    return out


def resolve_label(dicts: dict, catalogs: list, code):
    if code in (None, ""):
        return None
    c = str(code)
    for cat in catalogs:
        m = dicts.get(cat)
        if m and c in m:
            return m[c]
    return None


DOWNLOAD_PREFIX = "/api/file/download/"


def extract_images(rich: str | None) -> list:
    """从富文本提取图片，统一成「相对 store 路径」去重保序。

    路径归一：`/api/file/download/zzah/x.jpg` → `zzah/x.jpg`，
    与 cover 的 `Upload/Picture/zzah/uuid.jpg` 同为相对路径，
    前端统一 `filepath(p) = baseURL + download + p` 即可拼接，
    不再出现「一半带前缀一半不带」的混用。
    """
    if not rich:
        return []
    urls = re.findall(r'src="([^"]+)"', rich) + re.findall(r"!\[[^\]]*\]\(([^)]+)\)", rich)
    seen, out = set(), []
    for u in urls:
        u = path_fix(u)
        if u.startswith(DOWNLOAD_PREFIX):
            u = u[len(DOWNLOAD_PREFIX):]
        u = u.lstrip("/")
        if u and u not in seen:
            seen.add(u)
            out.append(u)
    return out


# ── 读取与清洗 ──────────────────────────────────────────────────────────
def fetch_domain(cur, table: str, cfg: dict, dicts: dict) -> list:
    cur.execute(f"SELECT * FROM `{table}`")
    names = [d[0] for d in cur.description]
    rows = []
    for raw in cur.fetchall():
        src = dict(zip(names, raw))
        ext = {"_v": SCHEMA_VERSION, "legacyId": src.get(cfg["pk_col"])}

        for key, _label, semantic, col in cfg["map"]:
            val, _ok = norm(src.get(col), semantic)
            ext[key] = val
            # 字典码解析中文名
            catalogs = (cfg.get("dict") or {}).get(key)
            if catalogs:
                ext[key + "Name"] = resolve_label(dicts, catalogs, src.get(col))

        # 坐标有效性：按中国境内经纬度范围校验，占位值（如 2 / 2）不算有效
        if "lat" in ext or "lng" in ext:
            lat, lng = ext.get("lat"), ext.get("lng")
            ext["validCoord"] = (
                isinstance(lat, (int, float)) and isinstance(lng, (int, float))
                and 3.0 <= float(lat) <= 54.0 and 73.0 <= float(lng) <= 136.0
            )

        # 状态：enabled(bool) → status(published/draft)
        enabled = ext.get("enabled")
        ext["status"] = "published" if enabled is not False else "draft"

        # 图集：正文里提取的图
        imgs = []
        for k, v in ext.items():
            if k.endswith(("content", "intro", "itinerary", "highlights", "safety",
                           "flow", "service", "notice", "showcase", "scoreQuery",
                           "pastHighlights", "faculty", "honors", "charges")) and isinstance(v, str):
                imgs += extract_images(v)
        cover = ext.get("cover")
        if isinstance(cover, str) and cover.startswith(DOWNLOAD_PREFIX):
            cover = cover[len(DOWNLOAD_PREFIX):].lstrip("/")
            ext["cover"] = cover
        if cover:
            imgs = [cover] + [i for i in imgs if i != cover]
        if imgs:
            ext["gallery"] = list(dict.fromkeys(imgs))[:20]

        # 摘要：无 summary 从正文截
        summary = ext.get("summary")
        if not summary:
            body = ext.get("content") or ext.get("intro") or ext.get("itinerary") or ""
            plain = re.sub(r"<[^>]+>", "", body)
            plain = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", plain)
            plain = re.sub(r"\s+", " ", plain).strip()
            summary = plain[:120] or None
        ext["summary"] = summary

        title = ext.get("title") or f"{cfg['label']} {ext['legacyId']}"
        ext["title"] = title

        rows.append({
            "kind": cfg["kind"],
            "pk": ext["legacyId"],
            "id": f"{cfg['kind']}_{ext['legacyId']}",
            "title": title,
            "summary": summary or "",
            "content": ext.get("content") or "",
            "status": ext["status"],
            "featured_image": ext.get("cover"),
            "sort_order": int(ext.get("sortOrder") or 0),
            "featured": 1 if ext.get("hot") else 0,
            "author": clean_text(src.get("created_by")) or "",
            "created_at": iso_time(src.get("created_date")) or datetime.datetime.now().isoformat(timespec="seconds"),
            "updated_at": iso_time(src.get("last_modified_date")) or datetime.datetime.now().isoformat(timespec="seconds"),
            "ext": ext,
        })
    return rows


def fetch_relations(cur) -> dict:
    """中间表 → {父域: {父id: [(zzah_id, order_num)]}}"""
    out: dict = {}
    for t, (parent_kind, parent_pk) in REL_PARENT.items():
        cur.execute(f"SELECT `{parent_pk}`, `zzah01`, `order_num` FROM `{t}` ORDER BY `order_num`")
        for pid, zid, onum in cur.fetchall():
            out.setdefault(parent_kind, {}).setdefault(pid, []).append((zid, onum))
    return out


def fetch_specs(cur) -> dict:
    """zzab_spec → {课程id: [语义化规格行]}（price / name / priceText …）"""
    cur.execute("SELECT * FROM `zzab_spec` ORDER BY zzab_spec01")
    names = [d[0] for d in cur.description]
    out: dict = {}
    for raw in cur.fetchall():
        r = dict(zip(names, raw))
        row = {key: norm(r.get(col), sem)[0] for key, _l, sem, col in SPEC_MAP}
        out.setdefault(r.get("zzab_spec02"), []).append(row)
    return out


def attach_relations(rows_by_kind: dict, rels: dict, specs: dict, venue_index: dict):
    """把中间表与规格内联进父实体 ext_json.relations。

    输出键用语义名：`relations.venues`（场地摘要列表）、`relations.specs`（规格行），
    不再出现 `zzahMapList` / `zzabSpec07` 这类带表名的编号结构。
    """
    for kind, per_parent in rels.items():
        for row in rows_by_kind.get(kind, []):
            items = per_parent.get(row["pk"])
            if not items:
                continue
            enriched = []
            for zid, onum in items:
                base = venue_index.get(zid, {})
                enriched.append({
                    "id": zid,
                    "title": base.get("title"),
                    "cover": base.get("cover"),
                    "lat": base.get("lat"),
                    "lng": base.get("lng"),
                    "address": base.get("address"),
                    "order": onum,
                })
            row["ext"].setdefault("relations", {})["venues"] = enriched
    for row in rows_by_kind.get("course", []):
        s = specs.get(row["pk"])
        if s:
            row["ext"].setdefault("relations", {})["specs"] = s


def fetch_files(cur) -> list:
    # 只取业务表（zz*）及其 *Image/*Video 后缀的附件；
    # file 里还有 marker(62) / article(34) / router(3)，属导览域，混进来就是脏数据。
    cur.execute("SELECT * FROM `file` WHERE table_name LIKE 'zz%' ORDER BY id")
    names = [d[0] for d in cur.description]
    rows = []
    for raw in cur.fetchall():
        r = dict(zip(names, raw))
        ext = {"_v": SCHEMA_VERSION, "legacyId": r.get("id")}
        for key, _label, semantic, col in FILE_MAP:
            ext[key], _ = norm(r.get(col), semantic)
        # tableName 存的是旧表名（zzah/zzab/...），按 kind_rename 映射成语义 kind，
        # 原值保留在 legacyTable 便于追溯；前端查附件直接用 tableName=venue。
        old_table = ext.get("tableName")
        if old_table:
            ext["legacyTable"] = old_table
            # 附件命名有 zzab / zzabImage / zzabVideo 三种，去掉后缀再查语义 kind
            base = re.sub(r"(Image|Video)$", "", old_table)
            ext["tableName"] = KIND_RENAME.get(old_table) or KIND_RENAME.get(base) or old_table
        fid = r.get("id")
        title = ext.get("name") or ext.get("fileName") or f"asset_{fid}"
        ext["title"] = title
        rows.append({
            "kind": "asset", "pk": fid, "id": f"asset_{fid}",
            "title": title, "summary": "", "content": "",
            "status": "published", "featured_image": None,
            "sort_order": int(to_float(r.get("sort")) or 0), "featured": 0,
            "author": clean_text(r.get("created_by")) or "",
            "created_at": iso_time(r.get("created_date")) or datetime.datetime.now().isoformat(timespec="seconds"),
            "updated_at": iso_time(r.get("last_modified_date")) or datetime.datetime.now().isoformat(timespec="seconds"),
            "ext": ext,
        })
    return rows


# ── field_schema / 映射记录 ─────────────────────────────────────────────
WIDGET = {
    "text": "text", "num": "number", "rich": "richText", "img": "image",
    "bool": "switch", "dict": "select", "date": "text", "phone": "text",
    "lat": "coords", "lng": "coords", "url": "text",
}


def build_field_schema(cfg: dict, dicts: dict) -> list:
    out = [
        {"group": "main", "key": "title", "label": cfg["label"] + "标题",
         "required": True, "span": 2, "target": "ext", "widget": "text"},
        {"group": "main", "key": "summary", "label": "摘要（列表卡片用，留空自动截取正文）",
         "rows": 2, "span": 2, "target": "ext", "widget": "textarea"},
        {"group": "main", "key": "status", "label": "状态", "target": "root",
         "widget": "select", "defaultValue": "published",
         "options": [{"label": "已发布（小程序可见）", "value": "published"},
                     {"label": "草稿（小程序隐藏）", "value": "draft"}]},
        {"group": "side", "key": "cover", "label": "封面图", "target": "ext", "widget": "image"},
        {"group": "side", "key": "sortOrder", "label": "排序（越小越前）",
         "target": "ext", "widget": "number", "defaultValue": 0},
    ]
    coord_done = False
    for key, label, semantic, _col in cfg["map"]:
        if key in ("title", "summary"):
            continue
        if semantic in ("lat", "lng"):
            if coord_done:
                continue
            out.append({
                "group": "side", "key": "coords", "label": "坐标（点地图取点）",
                "target": "ext", "widget": "coords",
                "keys": ["lat", "lng", "validCoord"], "roundKeys": ["lat", "lng"],
                "validKey": "validCoord", "mapMode": "pin",
            })
            coord_done = True
            continue
        item = {"group": "main" if semantic == "rich" else "side",
                "key": key, "label": label, "target": "ext",
                "widget": WIDGET.get(semantic, "text")}
        if semantic == "rich":
            item["height"] = 240
        elif semantic == "dict":
            cats = (cfg.get("dict") or {}).get(key) or []
            opts = []
            for cat in cats:
                for code, name in (dicts.get(cat) or {}).items():
                    if code not in [o["value"] for o in opts]:
                        opts.append({"label": name, "value": code})
            item["options"] = opts
            item["dictCode"] = cats[0] if cats else None
        elif semantic == "bool":
            item["defaultValue"] = True
        out.append(item)
    return out


def build_list_columns() -> list:
    return [
        {"key": "title", "label": "标题", "source": "title", "subSource": "summary",
         "subWidget": "text", "widget": "primary"},
        {"key": "cover", "label": "封面", "source": "featuredImage", "widget": "image"},
        {"key": "status", "label": "状态", "source": "status", "widget": "text"},
        {"key": "sort", "label": "排序", "source": "sortOrder", "widget": "text"},
        {"key": "updated", "label": "更新时间", "source": "updatedAt", "widget": "text"},
    ]


def build_mapping_record(dicts: dict) -> dict:
    """编号列 ↔ 语义字段 对照表（小程序重构依据）。"""
    rec = {
        "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "schema_version": SCHEMA_VERSION,
        "model": "articles(kind + ext_json)，字段语义化，编号列退役",
        "common_fields": {
            "title": "标题（投影 articles.title）",
            "summary": "摘要（列表卡片，留空自动从正文截 120 字）",
            "content": "主富文本（投影 articles.content）",
            "status": "published / draft（投影 articles.status）",
            "cover": "封面图相对路径（投影 articles.featured_image）",
            "sortOrder": "排序（投影 articles.sort_order）",
            "gallery": "图集数组，从正文提取 + 封面去重",
            "legacyId": "原 MySQL 主键值，仅追溯用",
            "lat/lng/validCoord": "数值化坐标，免前端 parseFloat",
            "_v": "ext_json 结构版本",
        },
        "domains": {},
    }
    for table, cfg in DOMAINS.items():
        fields = []
        for key, label, semantic, col in cfg["map"]:
            item = {"legacy": col, "key": key, "label": label, "type": semantic}
            cats = (cfg.get("dict") or {}).get(key)
            if cats:
                item["dict"] = cats
                item["note"] = "取值解析为中文写入 " + key + "Name"
            fields.append(item)
        rec["domains"][cfg["kind"]] = {
            "label": cfg["label"], "legacy_table": table, "pk_col": cfg["pk_col"],
            "fields": fields,
        }
    rec["domains"]["asset"] = {
        "label": "附件", "legacy_table": "file", "pk_col": "id",
        "fields": [{"legacy": c, "key": k, "label": l, "type": s}
                   for k, l, s, c in FILE_MAP],
    }
    rec["kind_rename"] = KIND_RENAME
    rec["relations"] = {
        "note": "中间表 zz{域}_zzah 不再单独存行，内联到父实体 ext_json.relations.venues",
        "venues": [{"key": "id", "label": "场地ID"},
                   {"key": "title", "label": "场地标题"},
                   {"key": "cover", "label": "场地封面"},
                   {"key": "lat/lng", "label": "场地坐标"},
                   {"key": "address", "label": "场地地址"},
                   {"key": "order", "label": "排序"}],
        "specs": [{"legacy": c, "key": k, "label": l, "type": s} for k, l, s, c in SPEC_MAP],
    }
    return rec


# ── 写库 ────────────────────────────────────────────────────────────────
LEGACY_KINDS = ["zzaa", "zzab", "zzac", "zzad", "zzae", "zzaf", "zzag", "zzah",
                "zzai", "zzaj", "zzak", "zzab_spec", "zzab_zzah", "zzac_zzah",
                "zzad_zzah", "zzae_zzah", "zzag_zzah", "file", "dictionary"]


def write_sqlite(db_path: str, rows_by_kind: dict, content_types: list, reset: bool):
    db = sqlite3.connect(db_path)
    db.execute("PRAGMA foreign_keys=OFF")
    # 新语义 kind + 旧编号 kind 一并清，避免两套并存
    kinds = sorted(set(list(rows_by_kind.keys()) + LEGACY_KINDS))
    if reset:
        marks = ",".join("?" for _ in kinds)
        n = db.execute(f"DELETE FROM articles WHERE kind IN ({marks})", kinds).rowcount
        print(f"已清除 {n} 行（{len(kinds)} 个 kind，含旧编号 kind）")

    cols = ["id", "tenant_id", "title", "summary", "content", "status", "author",
            "created_at", "updated_at", "featured_image", "kind", "ext_json",
            "gallery", "sort_order", "featured", "published_at", "visibility"]
    total = 0
    for kind, rows in rows_by_kind.items():
        for r in rows:
            gal = r["ext"].get("gallery") or []
            db.execute(
                f"INSERT OR REPLACE INTO articles ({','.join(cols)}) "
                f"VALUES ({','.join('?' for _ in cols)})",
                [r["id"], TENANT, r["title"], r["summary"], r["content"], r["status"],
                 r["author"], r["created_at"], r["updated_at"], r["featured_image"],
                 kind, json.dumps(r["ext"], ensure_ascii=False),
                 json.dumps(gal, ensure_ascii=False),
                 r["sort_order"], r["featured"],
                 r["created_at"] if r["status"] == "published" else None, "public"],
            )
            total += 1

    now = datetime.datetime.now().isoformat(timespec="seconds")
    for ct in content_types:
        db.execute(
            """INSERT INTO content_types
               (kind,tenant_id,label,tab_label,hint,icon,id_prefix,field_schema,
                list_columns,home_slots,sort_default,sort_order,is_default,enabled,
                created_at,updated_at)
               VALUES (?,?,?,?,?,?,?,?,?,'[]',0,?,0,1,?,?)
               ON CONFLICT(kind) DO UPDATE SET
                 label=excluded.label, tab_label=excluded.tab_label, hint=excluded.hint,
                 icon=excluded.icon, field_schema=excluded.field_schema,
                 list_columns=excluded.list_columns, sort_order=excluded.sort_order,
                 updated_at=excluded.updated_at""",
            (ct["kind"], TENANT, ct["label"], ct["tab"], ct["hint"], ct["icon"],
             ct["prefix"], json.dumps(ct["field_schema"], ensure_ascii=False),
             json.dumps(ct["list_columns"], ensure_ascii=False),
             ct["sort_order"], now, now),
        )
    db.commit()
    print(f"\n写入 articles {total} 行；content_types {len(content_types)} 个域")
    for k, n in db.execute("SELECT kind,count(*) FROM articles GROUP BY kind ORDER BY 2 DESC"):
        print(f"  {k:<12} {n}")
    db.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--local-db", default=str(DEFAULT_LOCAL_DB))
    ap.add_argument("--host", default="192.168.1.77")
    ap.add_argument("--port", type=int, default=3306)
    ap.add_argument("--user", default="root")
    ap.add_argument("--database", default="zzty")
    ap.add_argument("--no-reset", action="store_true")
    ap.add_argument("--force", action="store_true",
                    help="目标库已含 field_def / 语义 kind 时仍强制重建（默认拒绝）")
    args = ap.parse_args()

    pwd = os.environ.get("MYSQL_PWD")
    if not pwd:
        sys.exit("缺少 MYSQL_PWD 环境变量")
    if args.apply and not args.dry_run:
        migration_guard(args.force, args.local_db)

    conn = pymysql.connect(host=args.host, port=args.port, user=args.user, password=pwd,
                           database=args.database, charset="utf8mb4",
                           connect_timeout=8, read_timeout=30)
    cur = conn.cursor()

    dicts = load_dicts(cur)
    print(f"字典分类 {len(dicts)} 个（已排除籍贯）")

    rows_by_kind: dict = {}
    for table, cfg in DOMAINS.items():
        rows = fetch_domain(cur, table, cfg, dicts)
        rows_by_kind[cfg["kind"]] = rows
        print(f"  {cfg['kind']:<14} {len(rows):>3} 行  (源表 {table})")

    rels = fetch_relations(cur)
    specs = fetch_specs(cur)
    zzah_index = {r["pk"]: {"title": r["ext"].get("title"), "cover": r["ext"].get("cover"),
                            "lat": r["ext"].get("lat"), "lng": r["ext"].get("lng"),
                            "address": r["ext"].get("address")}
                  for r in rows_by_kind["venue"]}
    attach_relations(rows_by_kind, rels, specs, zzah_index)
    print(f"关联内联 zzah {sum(len(v) for v in rels.values())} 条 / spec {sum(len(v) for v in specs.values())} 条")

    rows_by_kind["asset"] = fetch_files(cur)
    print(f"  {'asset':<14} {len(rows_by_kind['asset']):>3} 行  (源表 file)")

    content_types = []
    for i, (table, cfg) in enumerate(DOMAINS.items(), start=4):
        content_types.append({
            "kind": cfg["kind"], "label": cfg["label"], "tab": cfg["tab"],
            "hint": cfg["hint"], "icon": cfg["icon"], "prefix": f"{cfg['kind']}_",
            "field_schema": build_field_schema(cfg, dicts),
            "list_columns": build_list_columns(), "sort_order": i,
        })

    print("\n=== 清洗质量 ===")
    label_of = {c["kind"]: c["label"] for c in content_types}
    for kind, rows in rows_by_kind.items():
        if kind == "asset":
            continue
        no_img = sum(1 for r in rows if not r["featured_image"])
        draft = sum(1 for r in rows if r["status"] == "draft")
        no_title = sum(1 for r in rows if r["title"].startswith(label_of.get(kind, "")))
        print(f"  {kind:<8} 标题兜底 {no_title} / 无封面 {no_img} / 草稿 {draft}")

    cur.close()
    conn.close()

    mapping = build_mapping_record(dicts)
    mp = DATA / "field_mapping.json"
    mp.write_text(json.dumps(mapping, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n字段映射记录 -> {mp}")

    if args.dry_run or not args.apply:
        out = DATA / "clean_import_preview.json"
        out.write_text(json.dumps({
            "generated_at": datetime.datetime.now().isoformat(),
            "schema_version": SCHEMA_VERSION,
            "counts": {k: len(v) for k, v in rows_by_kind.items()},
            "samples": {k: v[0] for k, v in rows_by_kind.items() if v},
            "content_types": [{"kind": c["kind"], "label": c["label"],
                               "fields": len(c["field_schema"])} for c in content_types],
        }, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
        print(f"预览 -> {out}")
        print("\n[dry-run] 未写库。加 --apply 执行。")
        return

    write_sqlite(args.local_db, rows_by_kind, content_types, reset=not args.no_reset)
    print("\n完成。")


if __name__ == "__main__":
    main()
