#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ADR-0002 决策 4：从 `perm.rs` 生成前端权限码表。

真源：`rust/server/src/perm.rs::P`（后端是权威）。
产物：`rust/admin/src/config/permissions.generated.ts`，文件头带来源 sha256，
`check_permissions.py` 会在 CI 校验 hash —— 手工改动生成文件视为失败。

用法：
  python gen_permissions.py            # 生成
  python gen_permissions.py --check    # 只校验是否过期（不写文件）
"""
from __future__ import annotations

import argparse
import hashlib
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = ROOT / "rust" / "server" / "src" / "perm.rs"
TARGET = ROOT / "rust" / "admin" / "src" / "config" / "permissions.generated.ts"
ADMIN = ROOT / "rust" / "admin" / "src" / "config" / "permissions.ts"

PAIR_RE = re.compile(r'\("(\w+)",\s*"([a-zA-Z0-9._]+)"\)')
BLOCK_RE = re.compile(r"pub const P: &\[\(&str, &str\)\] = &\[(.*?)\n\];", re.S)


def parse_rust_pairs(text: str) -> list[tuple[str, str]]:
    m = BLOCK_RE.search(text)
    if not m:
        raise ValueError("perm.rs 里找不到 `pub const P` 数组")
    pairs = PAIR_RE.findall(m.group(1))
    if not pairs:
        raise ValueError("perm.rs 的 P 数组解析结果为空")
    keys = [k for k, _ in pairs]
    dup = sorted({k for k in keys if keys.count(k) > 1})
    if dup:
        raise ValueError(f"perm.rs 的 P 有重复键：{dup}")
    return pairs


def render(pairs: list[tuple[str, str]], sha: str) -> str:
    lines = [
        "/**",
        " * 自动生成文件 —— 请勿手工编辑。",
        " * 真源：rust/server/src/perm.rs（ADR-0002 决策 4）",
        f" * 来源 sha256（行尾统一为 LF 后）：{sha}",
        " * 生成命令：python docs/engineering/baseline/gen_permissions.py",
        " * 校验命令：python docs/engineering/baseline/check_permissions.py",
        " */",
        "",
        "/** 所有权限码（字面量联合，拼写错误在编译期暴露）；后端 perm.rs::P 镜像 */",
        "export const P = {",
    ]
    lines += [f"  {k}: '{v}'," for k, v in pairs]
    lines += [
        "} as const",
        "",
        "export type PermCode = (typeof P)[keyof typeof P]",
        "",
    ]
    return "\n".join(lines)


def eol_of(path: Path) -> str:
    return "\r\n" if b"\r\n" in path.read_bytes() else "\n"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="只校验生成文件是否过期")
    args = ap.parse_args()

    raw = SOURCE.read_bytes()
    # 行尾规范化后再取摘要：core.autocrlf 在 Windows 会把工作区换成 CRLF，
    # 用原始字节会误判「生成文件过期」。真源是内容，不是行尾。
    sha = hashlib.sha256(raw.replace(b"\r\n", b"\n")).hexdigest()
    pairs = parse_rust_pairs(raw.decode("utf-8"))
    text = render(pairs, sha)
    eol = eol_of(ADMIN)
    payload = (text.replace("\n", eol) if eol != "\n" else text).encode("utf-8")

    if args.check:
        if not TARGET.exists():
            print("FAIL 生成文件不存在：", TARGET)
            return 1
        ok = TARGET.read_bytes() == payload
        print(("PASS 生成文件与 perm.rs 一致" if ok else "FAIL 生成文件已过期，请重跑 gen_permissions.py"),
              f"（{len(pairs)} 个权限码，sha256={sha[:16]}…）")
        return 0 if ok else 1

    TARGET.parent.mkdir(parents=True, exist_ok=True)
    TARGET.write_bytes(payload)
    print(f"生成 {TARGET.relative_to(ROOT)}：{len(pairs)} 个权限码，来源 sha256={sha[:16]}…")
    return 0


if __name__ == "__main__":
    sys.exit(main())
