#!/usr/bin/env python3
"""zbcli —— 用后台签发的 API Key，从命令行生成文章及相关设定。

所有 HTTP 逻辑都在 zbclient.py（MCP server 复用同一层）。
key 只从环境变量 / 配置文件读，**不接受命令行明文传参**。

例子：
  export ZB_API_KEY=zbpat_xxx      # Windows: set ZB_API_KEY=zbpat_xxx
  python zbcli.py whoami
  python zbcli.py schema --kind marker
  python zbcli.py upload ./cover.png
  python zbcli.py article create --file payload.json
  python zbcli.py article list --kind marker --limit 10
  python zbcli.py config get
  python zbcli.py config set --json '{"zuobu":{"map":{...}}}'
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

# 允许 `python rust/cli/zbcli.py` 直接跑：把本目录加进 sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from zbclient import ZbClient, ZbError  # noqa: E402


def emit(value) -> None:
    print(json.dumps(value, ensure_ascii=False, indent=2, default=str))


def payload_from(args) -> dict:
    raw = None
    if getattr(args, "file", None):
        raw = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8")
    elif getattr(args, "json", None):
        raw = args.json
    if raw is None:
        raise ZbError(0, "需要 --json '<json>' 或 --file <path>（--file - 表示从标准输入读）")
    try:
        v = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ZbError(0, f"JSON 解析失败：{e}") from None
    if not isinstance(v, dict):
        raise ZbError(0, "payload 必须是 JSON 对象")
    return v


def add_payload(p: argparse.ArgumentParser) -> None:
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--json", help="内联 JSON 字符串")
    g.add_argument("--file", help="JSON 文件路径；- 表示标准输入")


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="zbcli", description="左步后台 CLI（API Key 鉴权）")
    p.add_argument("--base-url", help="覆盖 ZB_BASE_URL（默认 http://127.0.0.1:8088）")
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("whoami", help="查看当前 key 的名称、scopes、过期时间")

    sc = sub.add_parser("schema", help="读取可直接用于生成文章的字段契约")
    sc.add_argument("--kind", default="post", help="post / marker / route（默认 post）")

    up = sub.add_parser("upload", help="上传封面 / 图集 / 音频，返回可填的 URL")
    up.add_argument("file", help="本地文件路径")

    art = sub.add_parser("article", help="文章 / 景点 / 游线")
    asub = art.add_subparsers(dest="action", required=True)
    ac = asub.add_parser("create", help="创建（默认 published，H5 可见）")
    add_payload(ac)
    au = asub.add_parser("update", help="局部更新")
    au.add_argument("id")
    add_payload(au)
    ap = asub.add_parser("publish", help="发布（PATCH status=published）")
    ap.add_argument("id")
    auo = asub.add_parser("unpublish", help="转草稿（H5 隐藏）")
    auo.add_argument("id")
    al = asub.add_parser("list", help="列表（含 H5 可见性判定）")
    al.add_argument("--kind")
    al.add_argument("--status")
    al.add_argument("--limit", type=int, default=50)

    cfg = sub.add_parser("config", help="站点 / 景区设定")
    csub = cfg.add_subparsers(dest="action", required=True)
    csub.add_parser("get", help="读取当前有效配置与内容类型")
    cs = csub.add_parser("set", help="按段写配置（需 settings.write scope）")
    add_payload(cs)

    rw = sub.add_parser("raw", help="逃生舱：调任意 /api 路径（仍受 scopes 限制）")
    rw.add_argument("method", help="GET / POST / PUT / PATCH / DELETE")
    rw.add_argument("path", help="例如 /api/agent/v1/whoami")
    rw.add_argument("--json", help="可选的请求体 JSON")

    return p


def run(args) -> object:
    # 构造客户端时才校验 key，保证 `zbcli.py --help` 在无 key 时也能用。
    c = ZbClient(base_url=args.base_url)
    if args.cmd == "whoami":
        return c.whoami()
    if args.cmd == "schema":
        return c.schema(args.kind)
    if args.cmd == "upload":
        return c.upload(args.file)
    if args.cmd == "config":
        return c.config_get() if args.action == "get" else c.config_set(payload_from(args))
    if args.cmd == "article":
        if args.action == "create":
            return c.article_create(payload_from(args))
        if args.action == "update":
            return c.article_update(args.id, payload_from(args))
        if args.action == "publish":
            return c.article_publish(args.id)
        if args.action == "unpublish":
            return c.article_unpublish(args.id)
        if args.action == "list":
            return c.article_list(args.kind, args.status, args.limit)
    if args.cmd == "raw":
        payload = json.loads(args.json) if args.json else None
        return c.raw(args.method, args.path, payload)
    raise ZbError(0, "未知命令")


def main() -> int:
    args = build_parser().parse_args()
    try:
        emit(run(args))
        return 0
    except ZbError as e:
        print(f"zbcli: {e.message}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("zbcli: 已取消", file=sys.stderr)
        return 130


if __name__ == "__main__":
    sys.exit(main())
