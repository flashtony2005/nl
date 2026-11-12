#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R2 验收统一入口（§2.11 固定流程 + §5.3 证据留存）。

依次执行：
  1. R1 三道护栏                 run_r1.py
  2. R2 端到端 HTTP 事务测试      tx_http_test.py（隔离影子实例）
  3. 重采行为基线                 capture_baseline.py
  4. 与 R0 tag 内的基线快照对比   capture_baseline.py --compare（12 端点）
  5. Schema / 注释 / 迁移摘要对比（同样取 R0 tag 内的快照）
  6. 把 3 生成的带时间戳文件还原为 R0 版本，避免污染工作区

任一环节 FAIL → exit 1。汇总写入 r2_run_summary.json（已 gitignore）。

用法：
  python docs/engineering/baseline/run_r2.py
  python docs/engineering/baseline/run_r2.py --skip-http
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
TAG_DEFAULT = "refactor-baseline-20261112"
GENERATED = [
    "docs/engineering/baseline/api_snapshot.json",
    "docs/engineering/baseline/schema_snapshot.json",
    "docs/engineering/baseline/BASELINE_REPORT.md",
]


def run(name: str, script: str, args=None) -> dict:
    cmd = [sys.executable, str(HERE / script)] + [str(a) for a in (args or [])]
    try:
        p = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True,
                           encoding="utf-8", errors="replace", timeout=420)
        out = (p.stdout or "").strip().splitlines()
        tail = " | ".join(x.strip() for x in out[-3:] if x.strip())
        r = {"name": name, "command": " ".join(cmd[1:]), "exit": p.returncode,
             "ok": p.returncode == 0, "tail": tail[:400]}
        if not r["ok"] and p.stderr:
            r["tail"] += " | STDERR: " + p.stderr.strip()[-200:]
    except Exception as e:
        r = {"name": name, "command": " ".join(cmd[1:]), "exit": -1,
             "ok": False, "tail": f"{type(e).__name__}: {e}"}
    print("[%s] %-34s exit=%-3s %s" % ("OK" if r["ok"] else "FAIL", name, r["exit"], r["tail"][:160]))
    return r


def git_show(rel: str, tag: str) -> bytes | None:
    p = subprocess.run(["git", "show", f"{tag}:{rel}"],
                       cwd=str(ROOT), capture_output=True)
    return p.stdout if p.returncode == 0 else None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tag", default=TAG_DEFAULT)
    ap.add_argument("--exe", default=str(ROOT / "rust/server/target/debug/cms-server-r2.exe"))
    ap.add_argument("--port", type=int, default=18088)
    ap.add_argument("--skip-http", action="store_true")
    args = ap.parse_args()

    print("=== R2 验收统一入口 ===")
    results = []

    # 1) R1 护栏
    results.append(run("R1 三道护栏", "run_r1.py"))

    # 2) R2 端到端事务测试
    if args.skip_http:
        print("[SKIP] R2 端到端 HTTP 事务测试（--skip-http）")
    else:
        results.append(run("R2 端到端 HTTP 事务测试", "tx_http_test.py",
                           ["--exe", args.exe, "--port", args.port]))

    # 3) 重采行为基线
    results.append(run("重采行为基线", "capture_baseline.py"))

    # 4) 12 端点摘要与 R0 对比（从 tag 取回，避免用被覆盖的工作区文件当"旧值"）
    with tempfile.TemporaryDirectory(prefix="zzty_r2_base_") as td:
        tmp = Path(td)
        r0_api = git_show("docs/engineering/baseline/api_snapshot.json", args.tag)
        r0_schema = git_show("docs/engineering/baseline/schema_snapshot.json", args.tag)
        if not r0_api or not r0_schema:
            print("[FAIL] 无法从 tag 读取 R0 基线快照")
            results.append({"name": "读取 R0 基线快照", "ok": False, "exit": -1,
                            "command": f"git show {args.tag}:...", "tail": "git show 失败"})
        else:
            a = tmp / "r0_api.json"
            a.write_bytes(r0_api)
            cur = ROOT / "docs/engineering/baseline/api_snapshot.json"
            results.append(run("12 端点摘要 vs R0", "capture_baseline.py",
                               ["--compare", a, cur]))

            # 5) Schema / 注释 / 迁移摘要对比
            s = tmp / "r0_schema.json"
            s.write_bytes(r0_schema)
            old = json.loads(r0_schema.decode("utf-8"))
            new = json.loads((ROOT / "docs/engineering/baseline/schema_snapshot.json")
                             .read_text(encoding="utf-8"))
            keys = ["ddlDigest", "commentDigest", "commentCount",
                    "triggerViewCount", "migrations"]
            diffs = [f"{k}: {old.get(k)} -> {new.get(k)}"
                     for k in keys if old.get(k) != new.get(k)]
            ot, nt = set(old.get("tables", {})), set(new.get("tables", {}))
            if ot != nt:
                diffs.append(f"tables: {sorted(ot ^ nt)}")
            ok = not diffs
            results.append({"name": "Schema/注释/迁移摘要 vs R0", "ok": ok,
                            "exit": 0 if ok else 1,
                            "command": "json diff (ddlDigest/commentDigest/migrations)",
                            "tail": "0 差异" if ok else "; ".join(diffs)[:300]})
            print("[%s] %-34s exit=%-3s %s" %
                  ("OK" if ok else "FAIL", "Schema/注释/迁移摘要 vs R0",
                   0 if ok else 1, results[-1]["tail"][:160]))

        # 6) 还原生成文件为 R0 版本，保持工作区基线快照为真值
        #    core.autocrlf=true 时工作区约定 CRLF；git show 返回的是仓库内 LF，
        #    直接写回会产生「内容相同但 git status 标 M」的行尾伪差异。
        restored = []
        for rel in GENERATED:
            data = git_show(rel, args.tag)
            if data is not None:
                if os.name == "nt" and b"\r\n" not in data:
                    data = data.replace(b"\n", b"\r\n")
                (ROOT / rel).write_bytes(data)
                restored.append(rel.rsplit("/", 1)[-1])
        print("  还原 R0 生成文件：", ", ".join(restored))

    passed = sum(1 for r in results if r["ok"])
    failed = len(results) - passed
    summary = {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "tag": args.tag, "total": len(results),
        "passed": passed, "failed": failed,
        "verdict": "PASS" if failed == 0 else "FAIL",
        "results": results,
    }
    out = HERE / "r2_run_summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nR2 验收总判定：%s（%d PASS / %d FAIL）" %
          (summary["verdict"], passed, failed))
    print("汇总：", out)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
