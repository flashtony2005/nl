#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R4 审计闭环端到端测试（隔离影子实例，零第三方依赖）。

验证：
  1. /zb/api/v2 写入：业务 SQL 与领域审计同事务，响应头 X-Operation-Id == audit_log.id；
  2. /api/articles 网关 create/update：同样有领域审计；
  3. 失败路径：注入触发器使写入失败 → 业务表全回滚 + 一条 status=500 失败审计；
  4. C1 死链：approvals / ai_audit_log 表不存在，裁决路由不可达；
  5. CONTENT_SERVICE=off 对照：/zb 写入不再产生领域审计（回滚开关有效）；
  6. 生产库 sha256 全程不变。

用法：
  python docs/engineering/baseline/audit_http_test.py --exe <cms-server-r4.exe>
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SERVER = ROOT / "rust" / "server"
SOURCE_DB = SERVER / "cms.db"
ADMIN_TOKEN = "r4-audit-drill-token"
FINDINGS: list[dict] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    FINDINGS.append({"name": name, "ok": bool(ok), "detail": detail})
    print("  %s  %-52s %s" % ("PASS" if ok else "FAIL", name, detail[:130]))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sql_rows(db: Path, sql: str, args=()):
    conn = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True)
    try:
        conn.execute("PRAGMA busy_timeout=5000")
        return conn.execute(sql, args).fetchall()
    finally:
        conn.close()


def sql_exec(db: Path, sql: str, args=()) -> None:
    conn = sqlite3.connect(db)
    try:
        conn.execute("PRAGMA busy_timeout=5000")
        conn.execute(sql, args)
        conn.commit()
    finally:
        conn.close()


class ShadowServer:
    def __init__(self, exe: Path, work: Path, port: int, content_service: str = "on"):
        self.exe, self.work, self.port = exe, work, port
        self.content_service = content_service
        self.proc = None
        self.jwt = ""
        # 禁用系统代理（本机 v2rayN 常把代理指向无人监听端口）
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
            "CONTENT_SERVICE": self.content_service,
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
                r = self.opener.open(self.url("/healthz"), timeout=2)
                if r.status == 200:
                    return
            except Exception:
                time.sleep(0.4)
        raise RuntimeError("影子实例 20s 内未通过 /healthz")

    def login(self) -> None:
        """通用网关 /api/* 走 Auth extractor，只认 JWT；v2 才认 X-Admin-Token。"""
        st, body, _ = self.request("POST", "/api/auth/login",
                                   {"username": "owner", "password": "demo1234"})
        token = (body.get("data") or {}).get("token", "") if isinstance(body, dict) else ""
        if st != 200 or not token:
            raise RuntimeError(f"影子实例登录失败 HTTP {st}: {body}")
        self.jwt = token

    def request(self, method: str, path: str, body=None):
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers = {
            "X-Admin-Token": ADMIN_TOKEN,
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        if self.jwt and path.startswith("/api/"):
            headers["Authorization"] = f"Bearer {self.jwt}"
        req = urllib.request.Request(self.url(path), data=data, method=method, headers=headers)
        try:
            r = self.opener.open(req, timeout=10)
            raw = r.read().decode("utf-8", "replace")
            status, headers = r.status, dict(r.headers)
        except urllib.error.HTTPError as e:
            raw = e.read().decode("utf-8", "replace")
            status, headers = e.code, dict(e.headers)
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = {"_raw": raw[:300]}
        return status, parsed, headers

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


def audit_for(db: Path, op_id: str):
    rows = sql_rows(db, "SELECT id, method, path, status, username FROM audit_log WHERE id=?", (op_id,))
    return rows[0] if rows else None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--exe", default=str(SERVER / "target" / "debug" / "cms-server.exe"))
    ap.add_argument("--port", type=int, default=18090)
    ap.add_argument("--source-db", default=str(SOURCE_DB))
    ap.add_argument("--report", default=str(Path(__file__).with_name("audit_http_report.json")))
    args = ap.parse_args()

    exe, src = Path(args.exe), Path(args.source_db)
    print("=== R4 审计闭环端到端测试（隔离影子实例） ===")
    print("  exe    :", exe)
    print("  source :", src, "(只读)")
    if not exe.is_file() or not src.is_file():
        print("FAIL: exe 或 source-db 不存在")
        return 2

    pre_sha = sha256(src)
    work = Path(tempfile.mkdtemp(prefix="zzty_r4_audit_"))
    shadow = work / "cms.db"
    srv = None
    try:
        s = sqlite3.connect(f"file:{src.as_posix()}?mode=ro", uri=True)
        d = sqlite3.connect(shadow)
        s.backup(d)
        d.close()
        s.close()
        check("影子库一致快照（WAL 安全）", shadow.stat().st_size > 0)

        # C1：死链事实核对（在影子库上，不碰生产）
        tbls = {r[0] for r in sql_rows(shadow, "SELECT name FROM sqlite_master WHERE type='table'")}
        check("C1: approvals / ai_audit_log 表不存在",
              "approvals" not in tbls and "ai_audit_log" not in tbls,
              "approvals=%s ai_audit_log=%s" % ("approvals" in tbls, "ai_audit_log" in tbls))

        srv = ShadowServer(exe, work, args.port)
        srv.start()
        srv.login()
        check("影子实例 owner 登录", bool(srv.jwt))

        # 裁决路由从未注册：POST 不应返回 200
        st, _, _ = srv.request("POST", "/api/approvals/nonexistent/decide", {"status": "approved"})
        check("C1: 审批裁决路由不可达", st != 200, f"HTTP {st}")

        # 找 course 必填字段，构造合法的 v2 写入
        required = [r[0] for r in sql_rows(
            shadow,
            "SELECT field_key FROM field_def WHERE tenant_id='t_demo' AND enabled=1 "
            "AND (kind='course' OR kind='*') AND required=1")]
        body = {k: "R4 audit" for k in required}
        body["title"] = "R4 审计闭环测试"
        # 注入失败需要真的走到 article_category 写入：给 course 的分类字段赋值。
        cf = sql_rows(
            shadow,
            "SELECT field_key, options_ref FROM field_def WHERE tenant_id='t_demo' "
            "AND enabled=1 AND kind='course' AND store='category' "
            "AND options_ref LIKE 'category:%' ORDER BY sort_order LIMIT 1")
        if cf:
            cat_key, ref = cf[0]
            scope = ref.split(":", 1)[1]
            codes = [r[0] for r in sql_rows(
                shadow,
                "SELECT code FROM category WHERE scope=? AND enabled=1 ORDER BY sort_order LIMIT 2",
                (scope,))]
            if codes:
                body[cat_key] = codes[0]
                body["categories"] = codes[:2]
        check("构造分类字段（注入点前置）", bool(cf), f"field={cf[0][0] if cf else '-'}")
        aid = "r4audit_1"

        # 1) v2 写入
        st, resp, hdrs = srv.request("POST", f"/zb/api/v2/course/{aid}", body)
        op1 = hdrs.get("X-Operation-Id") or hdrs.get("x-operation-id") or ""
        row1 = audit_for(shadow, op1) if op1 else None
        check("v2 写入返回 200", st == 200, f"HTTP {st}")
        check("v2 响应带 X-Operation-Id", bool(op1), op1[:40])
        check("v2 领域审计与 opId 一致", row1 is not None and row1[1] == "DOMAIN.UPSERT",
              str(row1))
        check("v2 业务记录已落库",
              bool(sql_rows(shadow, "SELECT id FROM articles WHERE id=?", (f"course_{aid}",))))

        # 2) 网关 create / update：审计同样覆盖
        st2, resp2, h2 = srv.request("POST", "/api/articles", {
            "title": "R4 gateway create", "kind": "course", "status": "draft",
        })
        op2 = h2.get("X-Operation-Id") or h2.get("x-operation-id") or ""
        row2 = audit_for(shadow, op2) if op2 else None
        check("网关 create 返回 200", st2 == 200, f"HTTP {st2}")
        check("网关 create 有领域审计", row2 is not None and row2[1] == "DOMAIN.CREATE", str(row2))

        created_id = (resp2.get("data") or {}).get("id", "")
        if created_id:
            st3, _, h3 = srv.request("PUT", f"/api/articles/{created_id}", {"title": "R4 gateway update"})
            op3 = h3.get("X-Operation-Id") or h3.get("x-operation-id") or ""
            row3 = audit_for(shadow, op3) if op3 else None
            check("网关 update 有领域审计", st3 == 200 and row3 is not None and row3[1] == "DOMAIN.UPDATE",
                  f"HTTP {st3} {row3}")

        # 3) v2 删除
        st4, _, h4 = srv.request("DELETE", f"/zb/api/v2/course/{aid}")
        op4 = h4.get("X-Operation-Id") or h4.get("x-operation-id") or ""
        row4 = audit_for(shadow, op4) if op4 else None
        check("v2 删除有领域审计", st4 == 200 and row4 is not None and row4[1] == "DOMAIN.DELETE",
              f"HTTP {st4} {row4}")

        # 4) 失败路径：注入触发器 + 新 id（同事务回滚 + 失败审计）
        sql_exec(shadow,
                 "CREATE TRIGGER r4_abort BEFORE INSERT ON article_category "
                 "BEGIN SELECT RAISE(ABORT, 'r4 injected'); END;")
        try:
            st5, _, h5 = srv.request("POST", "/zb/api/v2/course/r4fail_1", body)
            op5 = h5.get("X-Operation-Id") or h5.get("x-operation-id") or ""
            row5 = audit_for(shadow, op5) if op5 else None
            rolled = not sql_rows(shadow, "SELECT id FROM articles WHERE id=?", ("course_r4fail_1",))
            check("注入失败返回非 200", st5 >= 400, f"HTTP {st5}")
            check("失败后业务表整体回滚", rolled)
            check("失败留有 status=500 审计", row5 is not None and row5[3] == 500, str(row5))
        finally:
            sql_exec(shadow, "DROP TRIGGER IF EXISTS r4_abort;")

        srv.stop()

        # 5) 回滚开关对照：CONTENT_SERVICE=off 下 /zb 写入不产生领域审计
        work2 = Path(tempfile.mkdtemp(prefix="zzty_r4_legacy_"))
        shadow2 = work2 / "cms.db"
        s2 = sqlite3.connect(f"file:{src.as_posix()}?mode=ro", uri=True)
        d2 = sqlite3.connect(shadow2)
        s2.backup(d2)
        d2.close()
        s2.close()
        before = len(sql_rows(shadow2, "SELECT id FROM audit_log WHERE method LIKE 'DOMAIN.%'"))
        srv2 = ShadowServer(exe, work2, args.port + 1, content_service="off")
        try:
            srv2.start()
            st6, _, _ = srv2.request("POST", "/zb/api/v2/course/r4legacy_1", body)
            after = len(sql_rows(shadow2, "SELECT id FROM audit_log WHERE method LIKE 'DOMAIN.%'"))
            check("CONTENT_SERVICE=off 写入仍成功", st6 == 200, f"HTTP {st6}")
            check("off 对照不写领域审计", after == before, f"{before} -> {after}")
        finally:
            srv2.stop()
            shutil.rmtree(work2, ignore_errors=True)

        check("生产库 sha256 未变", sha256(src) == pre_sha, pre_sha[:16])

    finally:
        if srv is not None:
            srv.stop()
        shutil.rmtree(work, ignore_errors=True)
        report = Path(args.report)
        report.parent.mkdir(parents=True, exist_ok=True)
        passed = sum(1 for f in FINDINGS if f["ok"])
        report.write_text(json.dumps({
            "passed": passed, "total": len(FINDINGS), "findings": FINDINGS,
            "source_sha256": pre_sha,
        }, ensure_ascii=False, indent=2), encoding="utf-8")

    total = len(FINDINGS)
    passed = sum(1 for f in FINDINGS if f["ok"])
    print(f"\nR4 AUDIT：{'PASS' if passed == total else 'FAIL'}（{passed} PASS / {total - passed} FAIL）")
    print("报告：", args.report)
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
