#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R4 验收统一入口（R5/R6 每个增量必须先跑它）。

依次执行：
  1. R3 统一验收（含 R1/R2 全部护栏，使用本次新二进制）
  2. cargo test（R2 事务 + R3 registry + R4 写入服务）
  3. R4 审计闭环影子实例测试（四写入口 / 失败回滚 / C1 / 回滚开关）

用法：
  python docs/engineering/baseline/run_r4.py \
      --exe F:/project/zzty/rust/server/target/debug/cms-server-r4.exe
  python docs/engineering/baseline/run_r4.py --skip-http --skip-cargo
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
SERVER = ROOT / "rust" / "server"


def run(name: str, cmd: list[str], cwd: Path, timeout: int = 900) -> dict:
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
    ap.add_argument("--exe", default=str(SERVER / "target/debug/cms-server-r4.exe"))
    ap.add_argument("--port", type=int, default=18090)
    ap.add_argument("--skip-http", action="store_true")
    ap.add_argument("--skip-cargo", action="store_true")
    args = ap.parse_args()

    print("=== R4 验收统一入口 ===")
    results = []
    py = sys.executable

    # 1) R3 固定前置（把 R4 新二进制传下去，避免 R2/R3 影子测试验旧 exe）
    results.append(run("R3 统一验收（含 R1/R2）",
                       [py, str(HERE / "run_r3.py"), "--exe", args.exe,
                        "--port", str(args.port)], ROOT))

    # 2) Rust 全套单测
    if args.skip_cargo:
        print("[SKIP] cargo test（--skip-cargo）")
    else:
        results.append(run("cargo test",
                           ["cargo", "test"], SERVER, timeout=900))

    # 3) R4 审计闭环影子实例
    if args.skip_http:
        print("[SKIP] R4 审计闭环影子测试（--skip-http）")
    else:
        results.append(run("R4 审计闭环（四写入口）",
                           [py, str(HERE / "audit_http_test.py"),
                            "--exe", args.exe, "--port", str(args.port + 2)], ROOT))

    passed = sum(1 for r in results if r["ok"])
    failed = len(results) - passed
    summary = {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "exe": args.exe,
        "total": len(results), "passed": passed, "failed": failed,
        "verdict": "PASS" if failed == 0 else "FAIL",
        "results": results,
    }
    out = HERE / "r4_run_summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nR4 验收总判定：%s（%d PASS / %d FAIL）" %
          (summary["verdict"], passed, failed))
    print("汇总：", out)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
