#!/usr/bin/env python3
"""seed_ui_components —— 初始化声明式组件白名单（幂等）。

ui_components 是「描述层能引用哪些组件」的安全边界：发布门禁会拒绝
未登记的类型。这里只放首批 14 个，Phase 3 小程序渲染器按这份清单实现。

用法：
    python scripts/seed_ui_components.py            # dry-run，打印将写入的
    python scripts/seed_ui_components.py --apply
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = ROOT / "rust" / "server" / "cms.db"
CST = timezone(timedelta(hours=8))

# (type, name, category, min_client_version, actions)
COMPONENTS = [
    ("Container", "布局容器", "layout", "1.0.0", []),
    ("RichTextTabs", "富文本多 Tab", "layout", "1.0.0", []),
    ("Text", "文本", "basic", "1.0.0", []),
    ("TagGroup", "标签组", "basic", "1.0.0", []),
    ("InfoRow", "信息行", "basic", "1.0.0", ["onTap"]),
    ("PriceHeader", "价格区", "basic", "1.0.0", []),
    ("RichText", "富文本", "basic", "1.0.0", ["onImageTap"]),
    ("HeroMedia", "顶部媒体", "media", "1.0.0", ["onTap"]),
    ("VideoPlayer", "视频播放器", "media", "1.0.0", []),
    ("WechatFeedCard", "视频号卡片", "media", "1.0.0", ["onTap"]),
    ("SpecList", "规格价格表", "business", "1.0.0", []),
    ("VenueLinkCard", "关联场馆卡", "business", "1.0.0", ["onItemTap"]),
    ("LocationCard", "位置卡片", "business", "1.0.0", ["onNavigate"]),
    ("FixedActionBar", "底部操作栏", "business", "1.0.0", ["onPrimaryTap", "onSecondaryTap"]),
]

# Props 只约束「必须是个对象」，具体字段由组件实现方在 Phase 3 补齐
PROPS_SCHEMA = {"type": "object"}


def now_iso() -> str:
    return datetime.now(CST).isoformat(timespec="seconds")


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="初始化 ui_components 白名单")
    p.add_argument("--db", default=str(DEFAULT_DB))
    p.add_argument("--apply", action="store_true")
    a = p.parse_args(argv)

    conn = sqlite3.connect(a.db)
    existing = {r[0] for r in conn.execute("SELECT type FROM ui_components")}
    todo = [c for c in COMPONENTS if c[0] not in existing]
    print(f"库：{a.db}")
    print(f"已有 {len(existing)} 个，待写入 {len(todo)} 个：")
    for t, n, cat, v, _ in todo:
        print(f"  {t:18} {n:10} {cat:8} min={v}")

    if not a.apply:
        print("\n[dry-run] 未写库。加 --apply 执行。")
        return 0

    now = now_iso()
    with conn:
        for t, n, cat, v, actions in todo:
            conn.execute(
                "INSERT INTO ui_components (type,name,category,props_schema_json,"
                "supported_actions_json,min_client_version,status,created_at,updated_at) "
                "VALUES (?,?,?,?,?,?,'active',?,?) ON CONFLICT(type) DO NOTHING",
                (t, n, cat, json.dumps(PROPS_SCHEMA, ensure_ascii=False),
                 json.dumps(actions, ensure_ascii=False), v, now, now),
            )
    total = conn.execute("SELECT COUNT(*) FROM ui_components").fetchone()[0]
    print(f"\n[apply] 写入完成，当前共 {total} 个组件。")
    conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
