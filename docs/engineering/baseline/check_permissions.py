#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R3 权限契约测试（ADR-0002 决策 4 / 验收项）。

硬门槛（任一 FAIL → exit 1）：
  1. `perm.rs::P` 与生成的 `permissions.generated.ts::P` 键值集合完全相等；
  2. 生成文件头的 sha256 与 `perm.rs` 实际字节一致（手工改生成文件视为失败）；
  3. `permissions.ts` 不再内嵌 P，必须从生成文件 re-export（防两套真源复活）。

信息项（advisory，不阻塞）：角色矩阵 `Role::perms()` 与 `ROLE_PERMS` 的差异。
这是 P1 审计 C4 的既有漂移，R3 只统一「权限码集合」，矩阵统一留 R4/P6。
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
RUST = ROOT / "rust" / "server" / "src" / "perm.rs"
GEN = ROOT / "rust" / "admin" / "src" / "config" / "permissions.generated.ts"
ADMIN = ROOT / "rust" / "admin" / "src" / "config" / "permissions.ts"
REPORT = HERE / "permissions_contract_report.json"


def rust_pairs(text: str) -> dict[str, str]:
    m = re.search(r"pub const P: &\[\(&str, &str\)\] = &\[(.*?)\n\];", text, re.S)
    if not m:
        raise ValueError("perm.rs 找不到 P 数组")
    return dict(re.findall(r'\("(\w+)",\s*"([a-zA-Z0-9._]+)"\)', m.group(1)))


def ts_pairs(text: str) -> dict[str, str]:
    m = re.search(r"export const P = \{(.*?)\n\} as const", text, re.S)
    if not m:
        raise ValueError("生成文件找不到 P 对象")
    return dict(re.findall(r"^\s*(\w+):\s*'([a-zA-Z0-9._]+)',", m.group(1), re.M))


def str_literals(block: str, quote: str) -> set[str]:
    pat = r"%s([a-z][a-z0-9.*_]*)%s" % (re.escape(quote), re.escape(quote))
    return set(re.findall(pat, block))


def rust_role(text: str, role: str) -> set[str]:
    m = re.search(r"Role::%s => \[(.*?)\]\s*\.iter\(\)" % role, text, re.S)
    return str_literals(m.group(1), '"') if m else set()


def ts_role(text: str) -> tuple[set[str], set[str]]:
    view = re.search(r"const VIEW_ALL: PermString\[\] = \[(.*?)\n\]", text, re.S)
    v = str_literals(view.group(1), "'") if view else set()
    ed = re.search(r"editor: \[(.*?)\n  \],", text, re.S)
    editor = v | (str_literals(ed.group(1), "'") if ed else set())
    vw = re.search(r"viewer: \[(.*?)\n\]", text, re.S)
    viewer = v | (str_literals(vw.group(1), "'") if vw else set())
    return editor, viewer


def main() -> int:
    checks: list[dict] = []

    def ck(name: str, ok: bool, detail: str = "") -> None:
        checks.append({"name": name, "ok": bool(ok), "detail": detail})
        print("[%s] %-46s %s" % ("PASS" if ok else "FAIL", name, detail[:120]))

    try:
        rust_raw = RUST.read_bytes()
        rust_text = rust_raw.decode("utf-8")
        gen_text = GEN.read_text(encoding="utf-8")
        admin_text = ADMIN.read_text(encoding="utf-8")
    except Exception as e:
        print("FAIL 读取权限文件：", e)
        return 1

    rp, tp = rust_pairs(rust_text), ts_pairs(gen_text)
    # 与 gen_permissions.py 口径一致：行尾规范化后再取摘要。
    sha = hashlib.sha256(rust_raw.replace(b"\r\n", b"\n")).hexdigest()
    declared = re.search(r"来源 sha256[^：]*：([0-9a-f]{64})", gen_text)

    ck("Rust / TS 权限码数量相等", len(rp) == len(tp), f"rust={len(rp)} ts={len(tp)}")
    only_rust = sorted(set(rp) - set(tp))
    only_ts = sorted(set(tp) - set(rp))
    ck("权限码键集合相等", not only_rust and not only_ts,
       f"rust-only={len(only_rust)} ts-only={len(only_ts)}")
    mismatched = {k: (rp[k], tp[k]) for k in set(rp) & set(tp) if rp[k] != tp[k]}
    ck("同名键的权限码值相等", not mismatched, f"mismatch={len(mismatched)}")
    ck("生成文件头 sha256 与 perm.rs 一致", declared is not None and declared.group(1) == sha,
       f"declared={declared.group(1)[:16] if declared else 'NONE'} actual={sha[:16]}")
    ck("permissions.ts 不再内嵌 P 对象", "export const P = {" not in admin_text,
       "已改为 re-export")
    ck("permissions.ts 引用生成文件", "./permissions.generated" in admin_text,
       "import 存在")

    # 信息项：角色矩阵漂移（不作为门槛）
    r_ed, r_vw = rust_role(rust_text, "Editor"), rust_role(rust_text, "Viewer")
    t_ed, t_vw = ts_role(admin_text)
    advisory = {
        "editor": {
            "rustOnly": sorted(r_ed - t_ed)[:20], "tsOnly": sorted(t_ed - r_ed)[:20],
            "rustOnlyCount": len(r_ed - t_ed), "tsOnlyCount": len(t_ed - r_ed),
        },
        "viewer": {
            "rustOnly": sorted(r_vw - t_vw)[:20], "tsOnly": sorted(t_vw - r_vw)[:20],
            "rustOnlyCount": len(r_vw - t_vw), "tsOnlyCount": len(t_vw - r_vw),
        },
        "note": "角色矩阵漂移是 P1 C4 既有事实，ADR-0002 验收只要求权限码集合相等",
    }
    print("[INFO] 角色矩阵差异（advisory，不阻塞）：editor %d/%d，viewer %d/%d" %
          (advisory["editor"]["rustOnlyCount"], advisory["editor"]["tsOnlyCount"],
           advisory["viewer"]["rustOnlyCount"], advisory["viewer"]["tsOnlyCount"]))

    failed = [c for c in checks if not c["ok"]]
    report = {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "source": str(RUST.relative_to(ROOT)).replace("\\", "/"),
        "sourceSha256": sha,
        "rustCodes": len(rp), "tsCodes": len(tp),
        "checks": checks, "roleMatrixDrift": advisory,
        "verdict": "PASS" if not failed else "FAIL",
    }
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\n权限契约：%s（%d PASS / %d FAIL）" %
          (report["verdict"], len(checks) - len(failed), len(failed)))
    print("报告：", REPORT)
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
