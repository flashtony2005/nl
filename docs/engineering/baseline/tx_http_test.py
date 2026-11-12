#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""R2 端到端事务测试（ADR-0003 验收的 HTTP 层证据）。

在一个**隔离的影子实例**上验证「接口返回非 2xx + 数据库整体回滚」：
  - 用 sqlite3 backup API 把生产 cms.db 复制成一致快照（绝不直接 cp WAL 库）；
  - 用独立端口 + 临时 cwd 启动新编译的 cms-server.exe，DB 指向影子库；
  - 通过真实 HTTP 发 POST /zb/api/v2/{kind}/{id}，在影子库注入触发器使第 4 条
    SQL 失败，检查 articles / article_category 是否与写前完全一致；
  - 覆盖正常写、幂等、注入失败回滚、删除事务四条路径；
  - 全程校验生产库 sha256 不变，进程与临时目录在 finally 中收尾。

只用标准库。进程启动 → 验证 → 关闭必须在同一次调用内完成（不留后台进程）。

用法：
  python docs/engineering/baseline/tx_http_test.py \
      --exe F:/project/zzty/rust/server/target/debug/cms-server.exe
  python docs/engineering/baseline/tx_http_test.py --port 18089 --report out.json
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
ADMIN_TOKEN = "r2-http-drill-token"
FINDINGS: list[dict] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    FINDINGS.append({"name": name, "ok": bool(ok), "detail": detail})
    print("  %s  %-46s %s" % ("PASS" if ok else "FAIL", name, detail[:150]))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sql_scalar(db: Path, sql: str, args=()) -> int:
    conn = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True)
    try:
        conn.execute("PRAGMA busy_timeout=5000")
        row = conn.execute(sql, args).fetchone()
        return int(row[0]) if row and row[0] is not None else 0
    finally:
        conn.close()


def sql_rows(db: Path, sql: str, args=()):
    conn = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True)
    try:
        conn.execute("PRAGMA busy_timeout=5000")
        return conn.execute(sql, args).fetchall()
    finally:
        conn.close()


def sql_exec(db: Path, sql: str) -> None:
    conn = sqlite3.connect(db)
    try:
        conn.execute("PRAGMA busy_timeout=5000")
        conn.execute(sql)
        conn.commit()
    finally:
        conn.close()


class ShadowServer:
    def __init__(self, exe: Path, work: Path, port: int, content_service: str = "on"):
        self.exe, self.work, self.port = exe, work, port
        self.content_service = content_service
        self.proc = None
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def url(self, path: str) -> str:
        return f"http://127.0.0.1:{self.port}{path}"

    def start(self) -> None:
        env = dict(os.environ)
        # 只保留本地 SQLite：清掉可能让实例连到远端/生产的环境变量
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
        for _ in range(40):
            if self.proc.poll() is not None:
                raise RuntimeError(f"影子实例提前退出，code={self.proc.returncode}")
            try:
                r = self.opener.open(self.url("/healthz"), timeout=2)
                if r.status == 200:
                    return
            except Exception:
                time.sleep(0.4)
        raise RuntimeError("影子实例 16s 内未通过 /healthz")

    def request(self, method: str, path: str, body=None):
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            self.url(path), data=data, method=method,
            headers={"X-Admin-Token": ADMIN_TOKEN,
                     "Content-Type": "application/json",
                     "Accept": "application/json"},
        )
        try:
            r = self.opener.open(req, timeout=8)
            raw = r.read().decode("utf-8", "replace")
            status = r.status
        except urllib.error.HTTPError as e:
            raw = e.read().decode("utf-8", "replace")
            status = e.code
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = {"_raw": raw[:300]}
        return status, parsed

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


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--exe", default=str(SERVER / "target" / "debug" / "cms-server.exe"))
    ap.add_argument("--port", type=int, default=18088)
    ap.add_argument("--source-db", default=str(SOURCE_DB))
    ap.add_argument("--report", default=str(Path(__file__).with_name("tx_http_report.json")))
    ap.add_argument("--content-service", default="on",
                    help="传给影子实例的 CONTENT_SERVICE；off 用于验证回滚开关")
    ap.add_argument("--expect-legacy", action="store_true",
                    help="与 --content-service off 配套：注入失败应留下半成品（旧行为）")
    args = ap.parse_args()

    exe = Path(args.exe)
    src = Path(args.source_db)
    mode = "LEGACY(off)" if args.expect_legacy else "ATOMIC(on)"
    print("=== R2 端到端事务测试（隔离影子实例） === [%s]" % mode)
    print("  mode    : CONTENT_SERVICE=%s" % args.content_service)
    print("  exe     :", exe)
    print("  port    :", args.port)
    print("  source  :", src, "(只读)")
    if not exe.is_file() or not src.is_file():
        print("FAIL: exe 或 source-db 不存在")
        return 2

    pre_sha = sha256(src)
    work = Path(tempfile.mkdtemp(prefix="zzty_r2_http_"))
    shadow = work / "cms.db"
    srv = None
    try:
        # 1) 一致快照（WAL 安全）
        s = sqlite3.connect(f"file:{src.as_posix()}?mode=ro", uri=True)
        d = sqlite3.connect(shadow)
        s.backup(d)
        d.close()
        s.close()
        check("影子库一致快照", shadow.exists() and shadow.stat().st_size > 0,
              f"{shadow.stat().st_size} bytes")

        # 2) 元数据：找出 course 的分类字段与两个不同 code，构造出 4 条 SQL 的写入
        cf = sql_rows(shadow,
                      "SELECT field_key, options_ref FROM field_def WHERE tenant_id='t_demo' "
                      "AND enabled=1 AND kind='course' AND store='category' "
                      "AND options_ref LIKE 'category:%' ORDER BY sort_order LIMIT 1")
        if not cf:
            print("FAIL: 影子库缺少 course 分类字段，无法构造注入点")
            return 2
        cat_key, ref = cf[0]
        scope = ref.split(":", 1)[1]
        codes = [r[0] for r in sql_rows(
            shadow, "SELECT code FROM category WHERE scope=? AND enabled=1 ORDER BY sort_order LIMIT 2",
            (scope,))]
        if not codes:
            print(f"FAIL: scope={scope} 无可用分类 code")
            return 2
        required = [r[0] for r in sql_rows(
            shadow, "SELECT field_key FROM field_def WHERE tenant_id='t_demo' AND enabled=1 "
                    "AND (kind='course' OR kind='*') AND required=1")]
        body = {k: "R2" for k in required}
        body["title"] = "R2 事务 HTTP 测试"
        body[cat_key] = codes[0]
        body["categories"] = [codes[1] if len(codes) > 1 else codes[0]]
        conditional = len(codes) > 1
        print("  meta    : cat_key=%s scope=%s codes=%s conditional=%s"
              % (cat_key, scope, codes, conditional))

        # 3) 启动影子实例
        srv = ShadowServer(exe, work, args.port, args.content_service)
        srv.start()
        check("影子实例健康探针", True, f"127.0.0.1:{args.port}/healthz = 200")

        # 4) 正常写
        st, res = srv.request("POST", "/zb/api/v2/course/r2ok1", body)
        check("正常 upsert 返回 2xx 且 ok=true", st < 300 and res.get("ok") is True,
              f"HTTP {st} {json.dumps(res, ensure_ascii=False)[:90]}")
        check("主记录已落库",
              sql_scalar(shadow, "SELECT count(*) FROM articles WHERE id='course_r2ok1'") == 1)
        cats1 = sql_scalar(shadow, "SELECT count(*) FROM article_category WHERE article_id='course_r2ok1'")
        check("分类关联已落库", cats1 >= 1, f"{cats1} 行")

        # 5) 幂等：同一 (kind,id) 再写一次
        srv.request("POST", "/zb/api/v2/course/r2ok1", body)
        n_art = sql_scalar(shadow, "SELECT count(*) FROM articles WHERE id='course_r2ok1'")
        cats2 = sql_scalar(shadow, "SELECT count(*) FROM article_category WHERE article_id='course_r2ok1'")
        check("重复 upsert 不产生重复行", n_art == 1 and cats2 == cats1,
              f"articles={n_art} article_category={cats1}->{cats2}")

        # 6) 注入失败（第 4 条 SQL：categories 补充分类，sort_order>=1）
        when = "WHEN NEW.sort_order >= 1" if conditional else ""
        sql_exec(shadow,
                 "CREATE TRIGGER r2_abort_fourth BEFORE INSERT ON article_category %s "
                 "BEGIN SELECT RAISE(ABORT, 'injected failure'); END;" % when)
        before = (
            sql_scalar(shadow, "SELECT count(*) FROM articles"),
            sql_scalar(shadow, "SELECT count(*) FROM article_category"),
        )
        st2, res2 = srv.request("POST", "/zb/api/v2/course/r2fail", body)
        check("注入失败时接口返回非 2xx", st2 >= 400,
              f"HTTP {st2} {json.dumps(res2, ensure_ascii=False)[:90]}")
        after = (
            sql_scalar(shadow, "SELECT count(*) FROM articles"),
            sql_scalar(shadow, "SELECT count(*) FROM article_category"),
        )
        if args.expect_legacy:
            # 回滚开关端到端对照：off 时逐条提交，注入失败后主记录应已落盘、
            # 分类已被清空 —— 与 R2 修复前行为一致，证明开关确实可回退。
            leftover = sql_scalar(
                shadow, "SELECT count(*) FROM articles WHERE id='course_r2fail'")
            check("CONTENT_SERVICE=off 复现旧行为（半成品）",
                  leftover == 1 and after != before,
                  f"失败主记录={leftover} before={before} after={after}")
        else:
            check("失败写入的主记录被回滚",
                  sql_scalar(shadow, "SELECT count(*) FROM articles WHERE id='course_r2fail'") == 0)
            check("articles / article_category 与写前完全一致", before == after,
                  f"before={before} after={after}")
        sql_exec(shadow, "DROP TRIGGER r2_abort_fourth")

        # 7) 删除事务：正常删除应把主记录与关联一起清掉
        st3, res3 = srv.request("DELETE", "/zb/api/v2/course/r2ok1")
        check("删除返回 2xx", st3 < 300, f"HTTP {st3} {json.dumps(res3, ensure_ascii=False)[:80]}")
        left = (
            sql_scalar(shadow, "SELECT count(*) FROM articles WHERE id='course_r2ok1'"),
            sql_scalar(shadow, "SELECT count(*) FROM article_category WHERE article_id='course_r2ok1'"),
        )
        check("删除后主记录与关联均清空", left == (0, 0), f"left={left}")

        # 8) 生产库字节不变
        post_sha = sha256(src)
        check("生产 cms.db 字节摘要未变", pre_sha == post_sha,
              f"{pre_sha[:16]} -> {post_sha[:16]}")

    except Exception as e:
        check("执行过程无异常", False, f"{type(e).__name__}: {e}")
    finally:
        if srv is not None:
            srv.stop()
        shutil.rmtree(work, ignore_errors=True)

    passed = sum(1 for f in FINDINGS if f["ok"])
    failed = len(FINDINGS) - passed
    summary = {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "exe": str(exe), "port": args.port,
        "contentService": args.content_service,
        "expectLegacy": args.expect_legacy,
        "sourceDbSha256Before": pre_sha,
        "sourceDbSha256After": sha256(src) if src.is_file() else None,
        "total": len(FINDINGS), "passed": passed, "failed": failed,
        "findings": FINDINGS,
    }
    out = Path(args.report)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\n结果：%d 项 PASS / %d 项 FAIL → %s" % (passed, failed, "PASS" if failed == 0 else "FAIL"))
    print("报告：", out)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
