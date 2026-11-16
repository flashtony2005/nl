#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""包布局影子测试：解压分发包 → 复制 .env.example→.env → 在解压目录启动 → 实测素材与接口。

回答一个问题：别人拿到 zip、解压、按手册启动，素材是否全部可达（不是占位图/404）？
零第三方依赖。用随机端口 + 临时目录，不碰运行实例、不改生产库。

用法：
    python docs/engineering/baseline/package_layout_test.py
    python docs/engineering/baseline/package_layout_test.py --zip dist-release/zzty-cms-20261116.zip
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import sqlite3
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_ZIP = ROOT / "dist-release/zzty-cms-20261116.zip"


class PackagedServer:
    def __init__(self, srv_dir: Path, port: int):
        self.srv_dir, self.port = srv_dir, port
        self.proc = None
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def url(self, path: str) -> str:
        return f"http://127.0.0.1:{self.port}{path}"

    def start(self) -> None:
        # 关键：复制包内 .env.example → .env，让服务读取包内素材目录配置。
        env_example = self.srv_dir / ".env.example"
        env_file = self.srv_dir / ".env"
        shutil.copyfile(env_example, env_file)

        env = dict(os.environ)
        for k in ("TURSO_URL", "TURSO_AUTH_TOKEN", "DOTENV_PATH", "EXTRA_PORTS",
                  "CONTENT_DIR", "ZUOBU_FILES", "UPLOAD_DIR", "WEB_TEMPLATE_DIR",
                  "WEB_DIR", "H5_DIR", "STATIC_DIR"):
            env.pop(k, None)  # 确保全部来自包内 .env，不由宿主注入
        env["PORT"] = str(self.port)
        env["CMS_ENV"] = "development"
        # 只给一个端口：EXTRA_PORTS 在 .env.example 里是注释，避免撞本机 5188。

        exe = self.srv_dir / "cms-server.exe"
        self.proc = subprocess.Popen(
            [str(exe)], cwd=str(self.srv_dir), env=env,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        for _ in range(60):
            if self.proc.poll() is not None:
                raise RuntimeError(f"包内实例提前退出 code={self.proc.returncode}；检查 .env / 端口")
            try:
                r = self.opener.open(self.url("/healthz"), timeout=2)
                if r.status == 200:
                    return
            except Exception:
                time.sleep(0.5)
        raise RuntimeError("包内实例 30s 内未通过 /healthz")

    def fetch(self, path: str):
        try:
            with self.opener.open(self.url(path), timeout=8) as r:
                return r.status, r.headers.get("content-type", "").lower(), r.read()
        except urllib.error.HTTPError as e:
            return e.code, e.headers.get("content-type", "").lower(), b""
        except Exception as e:
            return 0, str(e)[:40], b""

    def stop(self) -> None:
        if self.proc and self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(timeout=10)
            except Exception:
                self.proc.kill()
                self.proc.wait(timeout=5)


def extract(zip_path: Path, work: Path) -> Path:
    with zipfile.ZipFile(zip_path) as z:
        z.extractall(work)
    tops = [p for p in work.iterdir() if p.is_dir()]
    if len(tops) != 1:
        raise RuntimeError(f"zip 顶层目录数异常：{tops}")
    return tops[0]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", default=str(DEFAULT_ZIP))
    ap.add_argument("--port", type=int, default=0, help="0=自动选端口")
    args = ap.parse_args()
    zip_path = Path(args.zip)
    if not zip_path.exists():
        print("FAIL zip 不存在:", zip_path)
        return 2

    port = args.port or (19000 + int(time.time()) % 20000)
    work = Path(tempfile.mkdtemp(prefix="zzty_pkg_"))
    srv = None
    checks = []
    try:
        root = extract(zip_path, work)
        srv_dir = root / "server"
        print(f"解压 -> {root}")
        print(f"包内 .env.example -> .env，启动于端口 {port}\n")
        srv = PackagedServer(srv_dir, port)
        srv.start()

        # 1. 静态素材路径（新增的 /web、补齐的 zuobu-map、小程序/官网图）
        static_urls = [
            "/web/img/hero-rice-sunny.jpg",
            "/web/img/spot-paifang.jpg",
            "/web/favicon.png",
            "/web/assets/index-CYnGa4u1.js",
            "/h5/assets/zuobu-map.jpg",
            "/h5/images/home/1-1.png",
            "/content/images/index_bg.png",
        ]

        # 2. 业务媒体：从包内 DB 取 3 个真实文章附件引用（经 /file/api/download）
        db = root / "server" / "cms.db"
        attach_urls = []
        if db.exists():
            con = sqlite3.connect(str(db))
            for (img,) in con.execute(
                "SELECT featured_image FROM articles WHERE featured_image LIKE 'Upload/%' LIMIT 3"
            ):
                attach_urls.append("/file/api/download/" + img)
            con.close()

        # 3. 接口健康检查
        api_urls = ["/healthz", "/zb/api/v2/health", "/zb/api/v2/registry"]

        for path in static_urls + attach_urls + api_urls:
            st, ct, body = srv.fetch(path)
            if path.startswith("/healthz") or "/zb/api/v2" in path:
                good = st == 200
            elif path.lower().endswith((".js", ".css")):
                # 静态脚本/样式：2xx + 非空 + 内容是 JS/CSS（不是 HTML 兜底）
                good = (200 <= st < 300 and len(body) > 100
                        and "html" not in ct
                        and any(t in ct for t in ("javascript", "text/css", "ecmascript")))
            else:
                # 图片/音视频：2xx + 真实二进制类型（排除 files.rs 的 SVG 占位兜底）
                good = 200 <= st < 300 and any(
                    t in ct for t in ("image/", "video/", "audio/", "octet-stream")
                ) and "svg" not in ct
            checks.append({"path": path, "status": st, "ct": ct.split(";")[0],
                           "len": len(body), "ok": good})
            print(f"  [{'OK ' if good else 'FAIL'}] {path[:60]:<60} {st} {ct.split(';')[0][:16]} {len(body)}")

        # 4. .env 生效验证：DB 里 articles/attachment 能读到真图（非 SVG 占位）
        svg_placeholders = [c for c in checks
                            if c["path"].startswith("/file/api/download/")
                            and "svg" in c["ct"]]
        failed = [c for c in checks if not c["ok"]]
        print()
        print("=" * 70)
        print(f"包布局验证：{len(checks) - len(failed)}/{len(checks)} PASS，"
              f"{len(failed)} FAIL，SVG 占位 {len(svg_placeholders)}")
        if failed:
            for c in failed:
                print("  FAIL", c["path"], c["status"], c["ct"])
        verdict = "PASS" if not failed and not svg_placeholders else "FAIL"
        print(f"VERDICT: {verdict}")

        report = ROOT / "docs/engineering/baseline/package_layout_report.json"
        report.write_text(json.dumps({"zip": str(zip_path), "port": port,
                                      "total": len(checks), "failed": failed,
                                      "svg_placeholders": svg_placeholders,
                                      "verdict": verdict, "checks": checks},
                                     ensure_ascii=False, indent=2), encoding="utf-8")
        print("报告 ->", report)
        return 0 if verdict == "PASS" else 1
    finally:
        if srv:
            srv.stop()
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    raise SystemExit(main())
