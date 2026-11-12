#!/usr/bin/env python3
"""Turso 单主初始化：建 zzty_entity 表 + 导入历史数据快照。

⚠️ 2026-11-09 15:38 起已不是主路径：用户定调「主体都是文章，分类 + JSON 即可」，
数据统一存进现成的 `articles(kind, ext_json)`，`rust/server/src/zzty/store.rs` 已重写，
**不再需要建任何新表**。本脚本及其 zzty_entity DDL 保留作历史参考；
后续若要灌数据，应改为写 `content_types` 定义 + `articles` 行，而不是调用本脚本建表。

纯 libSQL HTTP /v2/pipeline，标准库实现。**不连接 MySQL，不依赖 Java，不需要 Rust 编译**。
与 rust/server/src/cmsdb.rs 使用同一协议，DDL 与 src/zzty/store.rs 保持一致。

用法：
    export TURSO_URL=libsql://<db>-<org>.turso.io
    export TURSO_AUTH_TOKEN=<token>
    python scripts/turso_bootstrap.py --schema-only
    python scripts/turso_bootstrap.py --snapshot data/zzty_snapshot.json
    python scripts/turso_bootstrap.py --snapshot data/zzty_snapshot.json --dry-run

快照格式见 data/zzty_snapshot.example.json：
    { "entities": [ {"kind": "zzaa", "id": "...", "data": {...原字段...} }, ... ] }
"""

import argparse
import json
import os
import sys
import urllib.request
import urllib.error
from datetime import datetime, timezone

DDL_ENTITY = """CREATE TABLE IF NOT EXISTS zzty_entity (
    id          TEXT PRIMARY KEY,
    kind        TEXT NOT NULL,
    data        TEXT NOT NULL,
    updated_at  TEXT NOT NULL
)"""

DDL_INDEX = (
    "CREATE INDEX IF NOT EXISTS idx_zzty_entity_kind_updated "
    "ON zzty_entity(kind, updated_at DESC)"
)

UPSERT = """INSERT INTO zzty_entity (id, kind, data, updated_at) VALUES (?, ?, ?, ?)
ON CONFLICT(id) DO UPDATE SET data = excluded.data,
                              kind = excluded.kind,
                              updated_at = excluded.updated_at"""

KINDS = {
    "zzaa", "zzab", "zzac", "zzad", "zzae", "zzaf", "zzag", "zzah", "zzai",
    "zzaj", "zzak", "zzab_spec", "dictionary", "file",
}

# guard 的探测目标：本脚本写的是远程 Turso，无法用 sqlite 直连探测；
# 用本地正式库是否已初始化（field_def / 语义 kind）作为「迁移阶段是否已过」的代理信号。
GUARD_DB = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "rust", "server", "cms.db")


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


def endpoint() -> str:
    raw = os.environ.get("TURSO_URL", "").strip()
    token = os.environ.get("TURSO_AUTH_TOKEN", "").strip()
    if not raw or not token:
        sys.exit("缺少 TURSO_URL 或 TURSO_AUTH_TOKEN 环境变量")
    url = raw.rstrip("/")
    for scheme in ("libsql://", "wss://", "ws://"):
        if url.startswith(scheme):
            url = "https://" + url[len(scheme):]
            break
    return url + "/v2/pipeline", token


def pipeline(statements, url: str, token: str) -> dict:
    """statements: [(sql, [arg, ...])]；arg 为 Python 基本类型。"""
    def to_param(v):
        if v is None:
            return {"type": "null", "value": None}
        if isinstance(v, bool):
            return {"type": "integer", "value": int(v)}
        if isinstance(v, int):
            return {"type": "integer", "value": v}
        if isinstance(v, float):
            return {"type": "real", "value": v}
        return {"type": "text", "value": str(v)}

    body = {
        "requests": [
            {"type": "execute", "stmt": {"sql": sql, "args": [to_param(a) for a in args]}}
            for sql, args in statements
        ]
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            result = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        sys.exit(f"Turso HTTP {e.code}: {e.read().decode('utf-8', 'replace')}")
    except urllib.error.URLError as e:
        sys.exit(f"Turso 连接失败: {e}")

    for i, r in enumerate(result.get("results", [])):
        problem = r.get("error") or r.get("response", {}).get("error")
        if problem:
            sys.exit(f"第 {i} 条语句失败: {problem}\n  SQL: {statements[i][0][:120]}")
    return result


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--snapshot", help="历史数据快照 JSON 路径")
    ap.add_argument("--schema-only", action="store_true", help="只建表，不导数据")
    ap.add_argument("--dry-run", action="store_true", help="只校验快照，不发请求")
    ap.add_argument("--batch", type=int, default=50, help="每批语句数")
    ap.add_argument("--force", action="store_true",
                    help="目标库已含 field_def / 语义 kind 时仍强制重建（默认拒绝）")
    args = ap.parse_args()
    if not args.dry_run:
        migration_guard(args.force, GUARD_DB)

    entities = []
    if args.snapshot:
        with open(args.snapshot, "r", encoding="utf-8") as f:
            payload = json.load(f)
        entities = payload.get("entities", [])
        for i, e in enumerate(entities):
            if e.get("kind") not in KINDS:
                sys.exit(f"快照第 {i} 条 kind 不在白名单: {e.get('kind')!r}")
            if not e.get("id") or "data" not in e:
                sys.exit(f"快照第 {i} 条缺少 id 或 data")

    print(f"表: zzty_entity | 索引: idx_zzty_entity_kind_updated")
    print(f"待导入记录: {len(entities)}（业务域白名单 {len(KINDS)} 个）")
    if args.dry_run:
        print("dry-run：未发送任何请求")
        return

    url, token = endpoint()

    pipeline([(DDL_ENTITY, []), (DDL_INDEX, [])], url, token)
    print("schema 就绪")

    if args.schema_only or not entities:
        print("完成（未导入数据）")
        return

    now = datetime.now(timezone.utc).isoformat()
    total = 0
    for start in range(0, len(entities), args.batch):
        batch = []
        for e in entities[start:start + args.batch]:
            batch.append((
                UPSERT,
                [e["id"], e["kind"], json.dumps(e["data"], ensure_ascii=False), now],
            ))
        pipeline(batch, url, token)
        total += len(batch)
        print(f"  已导入 {total}/{len(entities)}")
    print(f"完成，共 {total} 条。Turso 已是唯一主库。")


if __name__ == "__main__":
    main()
