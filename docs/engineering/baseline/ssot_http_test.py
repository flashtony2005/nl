#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R3 端到端验收：新增一个业务域 **只改 DB 元数据**，不改/不重编译 Rust。

在隔离的影子实例上做「同一二进制、五次启动」对照：

  A. 基线（当前 cms.db 快照）：/kinds 12 域、/schema 11 可见域、新域 400；
  B. 只往 content_types 插 1 行 + 往 field_def 插 1 行（新域专属字段），重启：
     /kinds /health /schema /schema/{kind} /registry /manage/overview /{kind}
     全部自动出现新域；既有 7 个端点摘要保持 0 差异；
  D. 再往 field_def 插 1 行指向 articles 已有列，重启：读取列动态生效
     （这一步会改变列表响应，故与 B 的「0 差异」分开验证）；
  E. 把 asset 的 enabled 改成 1，重启：可见性由元数据决定；
  C. SCHEMA_REGISTRY=off 重启：回到硬编码清单（新域消失），证明回滚开关有效。

另外验证：
  - `asset` 的可见性由 content_types.enabled 决定（改 1 即进 /schema），
    不再靠 schema.rs 的 `.filter(k != "asset")`；
  - SELECT_COLS 由 field_def + PRAGMA 派生，新声明的列自动进入读取列；
  - 生产库 sha256 全程不变；影子库与进程在 finally 中收尾。

用法：
  python ssot_http_test.py --exe F:/project/zzty/rust/server/target/debug/cms-server-r3.exe
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SERVER = ROOT / "rust" / "server"
SOURCE_DB = SERVER / "cms.db"
ADMIN_TOKEN = "r3-ssot-drill-token"
NEW_KIND = "r3probe"
FINDINGS: list[dict] = []

# 与 capture_baseline.py 相同的规范化摘要（排除易变键）
VOLATILE = {"capturedAt", "timestamp", "serverTime", "generatedAt"}


def check(name: str, ok: bool, detail: str = "") -> None:
    FINDINGS.append({"name": name, "ok": bool(ok), "detail": detail})
    print("  %s  %-52s %s" % ("PASS" if ok else "FAIL", name, detail[:150]))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def normalize(obj):
    if isinstance(obj, dict):
        return {k: normalize(v) for k, v in sorted(obj.items()) if k not in VOLATILE}
    if isinstance(obj, list):
        return [normalize(v) for v in obj]
    return obj


def digest(obj) -> str:
    return hashlib.sha256(json.dumps(normalize(obj), ensure_ascii=False,
                                    sort_keys=True, separators=(",", ":"))
                          .encode("utf-8")).hexdigest()[:16]


def sql_exec(db: Path, sql: str, args=()) -> None:
    conn = sqlite3.connect(db)
    try:
        conn.execute("PRAGMA busy_timeout=5000")
        conn.execute(sql, args)
        conn.commit()
    finally:
        conn.close()


def sql_scalar(db: Path, sql: str, args=()) -> int:
    conn = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True)
    try:
        row = conn.execute(sql, args).fetchone()
        return int(row[0]) if row and row[0] is not None else 0
    finally:
        conn.close()


class ShadowServer:
    def __init__(self, exe: Path, work: Path, port: int, registry: str = "on"):
        self.exe, self.work, self.port, self.registry = exe, work, port, registry
        self.proc = None
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def url(self, path: str) -> str:
        return f"http://127.0.0.1:{self.port}{path}"

    def start(self) -> None:
        env = dict(os.environ)
        for k in ("TURSO_URL", "TURSO_AUTH_TOKEN", "CMS_ENV", "EXTRA_PORTS"):
            env.pop(k, None)
        env.update({
            "PORT": str(self.port),
            "DOTENV_PATH": str(self.work / "no-such-env-file"),
            "ZZTY_ADMIN_TOKEN": ADMIN_TOKEN,
            "CONTENT_SERVICE": "on",
            "SCHEMA_REGISTRY": self.registry,
            "STATIC_DIR": (ROOT / "rust" / "admin" / "dist").as_posix(),
            "WEB_DIR": (SERVER / "webdist").as_posix(),
            "H5_DIR": (SERVER / "h5dist").as_posix(),
            "CONTENT_DIR": (SERVER / "content").as_posix(),
        })
        self.proc = subprocess.Popen(
            [str(self.exe)], cwd=str(self.work), env=env,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        for _ in range(50):
            if self.proc.poll() is not None:
                raise RuntimeError(f"影子实例提前退出，code={self.proc.returncode}")
            try:
                if self.opener.open(self.url("/healthz"), timeout=2).status == 200:
                    return
            except Exception:
                time.sleep(0.4)
        raise RuntimeError("影子实例 20s 内未通过 /healthz")

    def get(self, path: str):
        try:
            r = self.opener.open(self.url(path), timeout=8)
            raw, status = r.read().decode("utf-8", "replace"), r.status
        except urllib.error.HTTPError as e:
            raw, status = e.read().decode("utf-8", "replace"), e.code
        try:
            return status, json.loads(raw)
        except Exception:
            return status, {"_raw": raw[:300]}

    def stop(self) -> None:
        if self.proc is None:
            return
        if self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait(timeout=5)
        self.proc = None


STABLE_ENDPOINTS = [
    "/zb/api/v2/schema/course",
    "/zb/api/v2/course?limit=20",
    "/zb/api/v2/venue?limit=20",
    "/zb/api/v2/event?limit=20",
    "/zb/api/v2/categories/kcyylx",
    "/zb/api/v2/dict/kcyylx",
    "/zb/api/v2/site_template",
]


def snap(srv: ShadowServer) -> dict:
    return {
        "registry": srv.get("/zb/api/v2/registry"),
        "kinds": srv.get("/zb/api/v2/kinds"),
        "health": srv.get("/zb/api/v2/health"),
        "schema": srv.get("/zb/api/v2/schema"),
        "overview": srv.get("/zb/api/v2/manage/overview"),
        "stable": {p: digest(srv.get(p)[1]) for p in STABLE_ENDPOINTS},
    }


def data_of(pair):
    body = pair[1]
    return body.get("data", body) if isinstance(body, dict) else body


def kinds_of(pair) -> list[str]:
    d = data_of(pair)
    return list(d.get("kinds") or []) if isinstance(d, dict) else []


def schema_kinds(pair) -> list[str]:
    d = data_of(pair)
    return [k.get("kind") for k in (d.get("kinds") or [])] if isinstance(d, dict) else []


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--exe", default=str(SERVER / "target" / "debug" / "cms-server.exe"))
    ap.add_argument("--port", type=int, default=18090)
    ap.add_argument("--source-db", default=str(SOURCE_DB))
    ap.add_argument("--report", default=str(HERE / "ssot_http_report.json"))
    args = ap.parse_args()

    exe, src = Path(args.exe), Path(args.source_db)
    print("=== R3 SSOT 端到端测试（隔离影子实例 / 同一二进制五次启动）===")
    print("  exe   :", exe)
    print("  port  :", args.port)
    if not exe.is_file() or not src.is_file():
        print("FAIL: exe 或 source-db 不存在")
        return 2

    pre_sha, post_sha = sha256(src), ""
    work = Path(tempfile.mkdtemp(prefix="zzty_r3_ssot_"))
    shadow = work / "cms.db"
    srv = None
    try:
        # 一致快照（WAL 安全）
        s = sqlite3.connect(f"file:{src.as_posix()}?mode=ro", uri=True)
        d = sqlite3.connect(shadow)
        s.backup(d)
        d.close()
        s.close()
        check("影子库一致快照", shadow.stat().st_size > 0, f"{shadow.stat().st_size} bytes")

        # ── A. 基线 ──
        srv = ShadowServer(exe, work, args.port)
        srv.start()
        a = snap(srv)
        base_kinds, base_schema = kinds_of(a["kinds"]), schema_kinds(a["schema"])
        reg_a = data_of(a["registry"])
        check("A 影子实例健康", reg_a.get("mode") == "database", json.dumps(reg_a, ensure_ascii=False)[:120])
        check("A /kinds = 12 域（与 R2 一致）", len(base_kinds) == 12 and "asset" in base_kinds,
              f"{len(base_kinds)} 域")
        check("A /schema = 11 可见域（asset 由 enabled=0 隐藏）",
              len(base_schema) == 11 and "asset" not in base_schema, f"{len(base_schema)} 域")
        check("A /health.kinds 与 /kinds 一致", kinds_of(a["health"]) == base_kinds)
        st_new, _ = srv.get(f"/zb/api/v2/{NEW_KIND}?limit=20")
        check("A 新域尚未注册 → 400", st_new == 400, f"HTTP {st_new}")
        srv.stop()

        # ── B. 只改 DB 元数据 ──
        sql_exec(shadow,
                 "INSERT OR REPLACE INTO content_types \
                  (kind,tenant_id,label,tab_label,hint,icon,id_prefix,field_schema,list_columns,home_slots,\
                   sort_default,sort_order,is_default,enabled,created_at,updated_at) \
                  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                 (NEW_KIND, "t_demo", "R3 探针域", "探针", "只改 DB 元数据新增的测试域", "🔬",
                  "r3probe_", "[]", "[]", "[]", 0, 98, 0, 1,
                  "2026-11-13T00:00:00Z", "2026-11-13T00:00:00Z"))
        sql_exec(shadow,
                 "INSERT OR REPLACE INTO field_def \
                  (id,tenant_id,kind,field_key,label,descr,store,column_name,value_type,widget,\
                   field_group,required,sort_order,enabled,created_at,updated_at) \
                  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                 ("fd_r3_probe", "t_demo", NEW_KIND, "probeNote", "探针备注",
                  "R3 验收用：证明字段清单来自 field_def", "ext", None,
                  "string", "text", "main", 0, 500, 1,
                  "2026-11-13T00:00:00Z", "2026-11-13T00:00:00Z"))
        # visibility 列声明留到 D 阶段单独验证：它会改变读取列与列表响应，
        # 与「B 既有端点摘要 0 差异」必须在时间上分开，否则两者互相矛盾。
        check("B 仅改 DB 元数据（未改/未重编译 Rust）",
              sql_scalar(shadow, "SELECT count(*) FROM content_types WHERE kind=?", (NEW_KIND,)) == 1)

        srv = ShadowServer(exe, work, args.port)
        srv.start()
        b = snap(srv)
        reg_b = data_of(b["registry"])
        check("B /registry mode=database 且版本已 bump",
              reg_b.get("mode") == "database" and reg_b.get("version") != reg_a.get("version"),
              f"version {reg_a.get('version')} -> {reg_b.get('version')}")
        check("B /kinds 自动出现新域", NEW_KIND in kinds_of(b["kinds"]) and
              len(kinds_of(b["kinds"])) == len(base_kinds) + 1,
              f"{len(kinds_of(b['kinds']))} 域")
        check("B /health.kinds 自动出现新域", NEW_KIND in kinds_of(b["health"]))
        check("B /schema 自动出现新域（后台菜单数据源）",
              NEW_KIND in schema_kinds(b["schema"]) and
              len(schema_kinds(b["schema"])) == len(base_schema) + 1,
              f"{len(schema_kinds(b['schema']))} 域")
        st_one, body_one = srv.get(f"/zb/api/v2/schema/{NEW_KIND}")
        one = data_of((st_one, body_one))
        check("B /schema/{newKind} 可读且字段来自 field_def",
              st_one == 200 and any(f.get("key") == "probeNote" for f in (one.get("fields") or [])),
              f"HTTP {st_one}, {len(one.get('fields') or [])} 字段")
        st_list, _ = srv.get(f"/zb/api/v2/{NEW_KIND}?limit=20")
        check("B /{newKind} 列表路由自动放行", st_list == 200, f"HTTP {st_list}")
        check("B /manage/overview 自动补零新域",
              NEW_KIND in (data_of(b["overview"]).get("byKind") or {}),
              json.dumps(data_of(b["overview"]).get("byKind"), ensure_ascii=False)[:120])
        check("B 未改列声明时 selectCols 与基线完全一致",
              reg_b.get("selectCols") == reg_a.get("selectCols"),
              f"{len(reg_b.get('selectCols') or [])} 列")
        stable_diff = [p for p in STABLE_ENDPOINTS if a["stable"][p] != b["stable"][p]]
        check("B 既有 7 个端点摘要 0 差异", not stable_diff, f"diff={stable_diff}")

        # ── D. 读取列动态派生（单独阶段：此处预期列表响应会变化）──
        # visibility 是 articles 已存在、但 R2 的 SELECT_COLS 没读的列。
        # 只往 field_def 插一行声明 + 给一条内容填值，不改 Rust、不重编译。
        sql_exec(shadow,
                 "INSERT OR REPLACE INTO field_def \
                  (id,tenant_id,kind,field_key,label,descr,store,column_name,value_type,widget,\
                   field_group,required,sort_order,enabled,created_at,updated_at) \
                  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                 ("fd_r3_vis", "t_demo", "*", "visibilityCol", "可见性列",
                  "R3 验收用：证明读取列由元数据派生", "column", "visibility",
                  "string", "text", "side", 0, 501, 1,
                  "2026-11-13T00:00:00Z", "2026-11-13T00:00:00Z"))
        sql_exec(shadow,
                 "UPDATE articles SET visibility='public' \
                  WHERE id=(SELECT id FROM articles WHERE kind='course' LIMIT 1)")
        srv.stop()
        srv = ShadowServer(exe, work, args.port)
        srv.start()
        reg_d = data_of(srv.get("/zb/api/v2/registry"))
        check("D field_def 新声明列自动进入 selectCols",
              "visibility" in (reg_d.get("selectCols") or []),
              f"{len(reg_a.get('selectCols') or [])} -> {len(reg_d.get('selectCols') or [])} 列")
        _, body_course = srv.get("/zb/api/v2/course?limit=20")
        check("D 列表响应真的读出了新列",
              "visibility" in json.dumps(body_course, ensure_ascii=False),
              "course 列表出现 visibility 字段")

        # ── E. asset 可见性改由元数据决定 ──
        sql_exec(shadow, "UPDATE content_types SET enabled=1 WHERE kind='asset'")
        srv.stop()
        srv = ShadowServer(exe, work, args.port)
        srv.start()
        _, raw_schema = srv.get("/zb/api/v2/schema")
        check("E asset 的可见性由 content_types.enabled 决定",
              "asset" in schema_kinds((200, raw_schema)),
              f"{len(schema_kinds((200, raw_schema)))} 可见域")
        srv.stop()

        # ── C. 回滚开关 ──
        srv = ShadowServer(exe, work, args.port, registry="off")
        srv.start()
        reg_c = data_of(srv.get("/zb/api/v2/registry"))
        check("C SCHEMA_REGISTRY=off → mode=legacy", reg_c.get("mode") == "legacy",
              json.dumps(reg_c, ensure_ascii=False)[:120])
        check("C 回滚后 /kinds 回到 R2 的 12 域",
              NEW_KIND not in kinds_of(srv.get("/zb/api/v2/kinds")) and
              len(kinds_of(srv.get("/zb/api/v2/kinds"))) == 12)
        check("C 回滚后新域路由重新 400",
              srv.get(f"/zb/api/v2/{NEW_KIND}?limit=20")[0] == 400)
        srv.stop()

        post_sha = sha256(src)
        check("生产库 sha256 全程未变", pre_sha == post_sha, f"{post_sha[:16]}…")
    except Exception as e:
        check("测试执行无异常", False, f"{type(e).__name__}: {e}")
    finally:
        if srv:
            srv.stop()
        try:
            import shutil
            shutil.rmtree(work, ignore_errors=True)
        except Exception:
            pass

    passed = sum(1 for f in FINDINGS if f["ok"])
    failed = len(FINDINGS) - passed
    report = {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "exe": str(exe), "port": args.port,
        "sourceDbSha256Before": pre_sha, "sourceDbSha256After": post_sha,
        "total": len(FINDINGS), "passed": passed, "failed": failed,
        "verdict": "PASS" if failed == 0 else "FAIL", "findings": FINDINGS,
    }
    Path(args.report).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nR3 SSOT：%s（%d PASS / %d FAIL）" % (report["verdict"], passed, failed))
    print("报告：", args.report)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
