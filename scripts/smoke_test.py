#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""部署后只读冒烟测试（零第三方依赖，不写任何数据）。

    python smoke_test.py --base-url http://127.0.0.1:8088

检查 3 个健康探针 + R3 registry 自检 + 12 个基线只读端点。
退出码：0 = 全通过；1 = 有 FAIL；2 = 参数/网络不可用。
"""
from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASELINE = HERE.parent / "docs/engineering/baseline/api_snapshot.json"

ENDPOINTS = [
    "/healthz",
    "/zb/api/v2/health",
    "/zb/api/v2/kinds",
    "/zb/api/v2/site_template",
    "/zb/api/v2/dict",
    "/zb/api/v2/dict/kcyylx",
    "/zb/api/v2/categories/kcyylx",
    "/zb/api/v2/schema/course",
    "/zb/api/v2/course?limit=20",
    "/zb/api/v2/venue?limit=20",
    "/zb/api/v2/event?limit=20",
    "/zb/api/v2/manage/overview",
]

# 显式禁用系统代理：本机 v2rayN 常把代理指到无人监听的 10808，
# 会让 urllib 报 ENOTFOUND / ConnectionRefused，看上去像服务没起来。
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def get(base: str, path: str):
    req = urllib.request.Request(
        base.rstrip("/") + path,
        headers={"Accept": "application/json"},
    )
    with OPENER.open(req, timeout=8) as resp:
        raw = resp.read().decode("utf-8", "replace")
        try:
            return resp.status, json.loads(raw)
        except json.JSONDecodeError:
            return resp.status, {"_raw": raw[:200]}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", default="http://127.0.0.1:8088")
    ap.add_argument("--no-baseline", action="store_true", help="不与仓库基线摘要比对（纯部署冒烟）")
    args = ap.parse_args()

    failures: list[str] = []
    print(f"=== 南岭禅寺 部署冒烟测试 === {args.base_url}")

    for p in ["/healthz", "/zb/api/v2/health"]:
        try:
            status, body = get(args.base_url, p)
        except Exception as e:
            print(f"FAIL {p:<40} {type(e).__name__}: {e}")
            failures.append(p)
            continue
        ok = status == 200
        print(f"{'PASS' if ok else 'FAIL'} {p:<40} status={status}")
        if not ok:
            failures.append(p)

    try:
        status, body = get(args.base_url, "/zb/api/v2/registry")
        data = body.get("data") or {}
        ok = status == 200 and data.get("enabled") and not data.get("degraded")
        print(f"{'PASS' if ok else 'FAIL'} {'/zb/api/v2/registry':<40} "
              f"mode={data.get('mode')} degraded={data.get('degraded')} "
              f"kinds={len(data.get('kinds') or [])} cols={len(data.get('selectCols') or [])}")
        if not ok:
            failures.append("/zb/api/v2/registry")
    except Exception as e:
        print(f"FAIL /zb/api/v2/registry {type(e).__name__}: {e}")
        failures.append("/zb/api/v2/registry")

    baseline = {}
    if not args.no_baseline and BASELINE.is_file():
        try:
            old = json.loads(BASELINE.read_text(encoding="utf-8"))["endpoints"]
            baseline = {p: v.get("digest") for p, v in old.items()}
        except Exception as e:
            print(f"[warn] 基线文件读取失败，跳过摘要比对：{e}")

    for p in ENDPOINTS:
        try:
            status, body = get(args.base_url, p)
        except Exception as e:
            print(f"FAIL {p:<40} {type(e).__name__}: {e}")
            failures.append(p)
            continue
        tag = "PASS" if status == 200 else "FAIL"
        if status != 200:
            failures.append(p)
        if p in baseline and status == 200:
            # 冒烟不做严格 volatile 归一化，仅报告；严格比对请用 run_r4.py
            tag += " (digest 见 run_r4.py)"
        print(f"{tag} {p:<40} status={status}")

    if failures:
        print(f"\nSMOKE FAIL：{len(failures)} 项失败 -> {', '.join(failures)}")
        return 1
    print("\nSMOKE PASS：所有端点可用，registry 未降级。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
