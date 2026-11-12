#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R1 统一入口：把三个护栏串成一次可复跑的验证（供 R2-R6 每个增量复用）。

  python run_r1.py                # 控制台 + r1_run_summary.json
  python run_r1.py --base http://host:port

判定口径（标准 §2.11 / §5.2-10）：
  - 契约测试 0 FAIL、带基线对账 0 FAIL、备份演练 0 FAIL → 整体 PASS；
  - 严格对账单独跑一次，其 FAIL 如实记录在报告里（基线既有差异），
    不被基线模式吞掉；新增差异才是阻断项。
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
KNOWN = HERE / "known_issues.json"
SUMMARY = HERE / "r1_run_summary.json"

COMMANDS = [
    ("契约测试", "contract_test.py", [], 0),
    ("只读对账（严格，暴露全部差异）", "reconcile_readonly.py", [], None),
    ("只读对账（已知基线，监控新增差异）", "reconcile_readonly.py", ["--baseline", str(KNOWN)], 0),
    ("备份恢复演练", "backup_restore_drill.py", [], 0),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8088")
    args = ap.parse_args()

    results = []
    for label, script, extra, expected in COMMANDS:
        # 备份演练不访问 HTTP，没有 --base 参数；其余脚本统一注入
        cmd = [sys.executable, str(HERE / script)]
        if script != "backup_restore_drill.py":
            cmd += ["--base", args.base]
        cmd += extra
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180)
        out = (p.stdout or "").strip().splitlines()
        tail = " | ".join(out[-3:]) if out else (p.stderr or "").strip()[:200]
        ok = (p.returncode == expected) if expected is not None else True
        results.append({"label": label, "command": " ".join(cmd[1:]),
                        "exit": p.returncode, "expected": expected,
                        "gate": "PASS" if ok else "FAIL", "tail": tail})
        print("[%s] %-40s exit=%d %s" % ("OK" if ok else "!!", label, p.returncode, tail[:150]))

    gates = [r for r in results if r["expected"] is not None]
    overall = "PASS" if all(r["gate"] == "PASS" for r in gates) else "FAIL"
    summary = {
        "generatedAt": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "base": args.base, "overall": overall, "results": results,
        "note": "严格对账的 FAIL 为 R1 基线既有差异，已登记在 known_issues.json；"
                "带基线对账 0 FAIL 表示没有新增差异。",
    }
    SUMMARY.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nR1 护栏总判定：%s（严格对账差异见上方单独一行）" % overall)
    print("汇总：%s" % SUMMARY)
    return 0 if overall == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())
