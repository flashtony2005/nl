#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R3 验收统一入口（§2.11 固定流程 + §5.3 证据留存）。

依次执行：
  1. R2 固定验收          run_r2.py（R1 护栏 + 事务影子测试 + 12 端点/Schema 摘要 vs R0）
  2. 权限契约             check_permissions.py（perm.rs 与生成 TS 集合相等 + hash）
  3. 生成文件新鲜度       gen_permissions.py --check
  4. SSOT 端到端          ssot_http_test.py（新增域只改 DB 元数据；flag 回退对照）
  5. AI 工具链只读自测    _verify_classify.py / _verify_query.py
  6. 前端回归             tsc --noEmit / vitest run

任一环节 FAIL → exit 1。汇总写入 r3_run_summary.json（已 gitignore）。

用法：
  python docs/engineering/baseline/run_r3.py
  python docs/engineering/baseline/run_r3.py --skip-http --skip-frontend
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ADMIN = ROOT / "rust" / "admin"
ZZMCP = ROOT / "rust" / "zzmcp"


def run(name: str, cmd: list[str], cwd: Path, timeout: int = 480) -> dict:
    try:
        p = subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True,
                           encoding="utf-8", errors="replace", timeout=timeout)
        out = ((p.stdout or "") + (p.stderr or "")).strip().splitlines()
        tail = " | ".join(x.strip() for x in out[-3:] if x.strip())
        r = {"name": name, "command": " ".join(cmd), "exit": p.returncode,
             "ok": p.returncode == 0, "tail": tail[:400]}
    except Exception as e:
        r = {"name": name, "command": " ".join(cmd), "exit": -1,
             "ok": False, "tail": f"{type(e).__name__}: {e}"}
    print("[%s] %-34s exit=%-3s %s" % ("OK" if r["ok"] else "FAIL", name, r["exit"], r["tail"][:170]))
    return r


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tag", default="refactor-baseline-20261112")
    ap.add_argument("--exe", default=str(ROOT / "rust/server/target/debug/cms-server-r3.exe"))
    ap.add_argument("--port", type=int, default=18090)
    ap.add_argument("--skip-http", action="store_true")
    ap.add_argument("--skip-frontend", action="store_true")
    args = ap.parse_args()

    print("=== R3 验收统一入口 ===")
    results = []
    py = sys.executable

    # 1) R2 固定流程（每个增量都必须先跑）
    results.append(run("R2 固定验收", [py, str(HERE / "run_r2.py"),
                                     "--tag", args.tag, "--exe", args.exe], ROOT))

    # 2) 权限单一真源契约
    results.append(run("权限契约（Rust/TS 相等）", [py, str(HERE / "check_permissions.py")], ROOT))
    results.append(run("生成文件未过期", [py, str(HERE / "gen_permissions.py"), "--check"], ROOT))

    # 3) SSOT 端到端：新增域只改 DB 元数据
    if args.skip_http:
        print("[SKIP] R3 SSOT 影子实例测试（--skip-http）")
    else:
        results.append(run("SSOT 新增域只改 DB", [py, str(HERE / "ssot_http_test.py"),
                                                "--exe", args.exe, "--port", str(args.port)], ROOT))

    # 4) AI 工具链（zzclient.schema_merged 已删补洞，只读回归）
    for name, script in [("分类规则自测", "_verify_classify.py"),
                         ("查询链路自测", "_verify_query.py")]:
        results.append(run(name, [py, script], ZZMCP))

    # 5) 前端回归（permissions.ts 已改为 re-export 生成文件）
    if args.skip_frontend:
        print("[SKIP] 前端回归（--skip-frontend）")
    else:
        results.append(run("tsc --noEmit",
                           ["node", "node_modules/typescript/bin/tsc", "-p",
                            "tsconfig.app.json", "--noEmit"], ADMIN))
        results.append(run("vitest run",
                           ["node", "node_modules/vitest/vitest.mjs", "run"], ADMIN))

    passed = sum(1 for r in results if r["ok"])
    failed = len(results) - passed
    summary = {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "exe": args.exe, "tag": args.tag,
        "total": len(results), "passed": passed, "failed": failed,
        "verdict": "PASS" if failed == 0 else "FAIL",
        "results": results,
    }
    out = HERE / "r3_run_summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nR3 验收总判定：%s（%d PASS / %d FAIL）" %
          (summary["verdict"], passed, failed))
    print("汇总：", out)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
