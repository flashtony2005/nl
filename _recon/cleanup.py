# -*- coding: utf-8 -*-
"""南岭禅寺四端重构 · 第一步：清理无关数据与程序无关文件
用法:
  python cleanup.py            # 演练，只打印计划
  python cleanup.py --apply    # 执行
所有动作写入 _recon/cleanup_manifest.csv
"""
import os, sys, csv, shutil, hashlib

ROOT = r"F:/project/nl"
ARC = os.path.join(ROOT, "_archive", "legacy-20261207")
MAN = os.path.join(ROOT, "_recon", "cleanup_manifest.csv")

# (相对路径, 动作, 目标子目录)
# 动作: move=移入归档(可恢复) / delete=直接删除 / tar=打包后删除
PLAN = []

def add(paths, action, bucket=""):
    for p in paths:
        PLAN.append((p, action, bucket))

# ── A. Java 多模块全栈（用户明确全部清掉）→ 打包归档后删除原目录
add([
    "auth-service", "common", "develop-service", "file-service",
    "main-app", "system-service", "nl-service", "webapp",
    "build.gradle", "settings.gradle", "gradle.properties",
    "gradlew", "gradlew.bat", "gradle", "contracts", "deployment",
    "Dockerfile", ".gitlab-ci.yml",
    "package.json", ".husky", ".lintstagedrc.js",
    ".prettierrc", ".prettierignore", ".npmrc",
], "tar", "java-stack")

# ── B. 旧站点副本 / 旧发布包 / 与本项目无关的应用
add(["rust/web", "rust/rust.zip", "rust/web.zip", "rust/dist-app", "dist-release"],
    "move", "legacy-web")
add(["rust/docs"], "move", "legacy-docs")

# ── C. 旧业务数据、备份、旧媒体
add(["data", "backups", "rust/server/backups"], "move", "legacy-content")
add(["rust/server/zbfiles", "rust/server/uploads", "rust/server/thumbs", ".imgbak"],
    "move", "legacy-media")
add(["rust/server/cms.db.diag_1704",
     "rust/server/cms.db.bak-pre0036-20261204-093125",
     "rust/server/cms.db.bak-premini-20261201-162113",
     "rust/server/cms.demo.db",
     "rust/server/cms.demo.db.bak-pre0036-20261204-093140",
     "rust/server/cms.demo.db.bak-premini-20261201-162113"],
    "move", "legacy-content/cms-db-baks")
add(["线上正式版-首页.png", "线上正式版-课程区.png"], "move", "legacy-media")

# ── D. 与本项目无关的零散脚本/索引
add([".cap_long.py", ".grab.py", ".stitch.py", "grabmod.py", ".imgs.json"],
    "move", "legacy-scripts")

# ── E. 数智牛首调研产物（参考已完成，整体归档，释放 _recon）
add(["_recon/shuzhi_niushou", "_recon/数智牛首汇报PPT", "_recon/tools",
     "_recon/journey.html", "_recon/routes.csv", "_recon/modules.csv",
     "_recon/page_api_map.csv", "_recon/_apis.json",
     "_recon/decrypt.py", "_recon/unpack.py", "_recon/reproduce.py",
     "_recon/map_pages.py", "_recon/gen_journey.py", "_recon/gen_report.py",
     "_recon/数智牛首-分析报告.html", "_recon/数智牛首-P0P1执行手册.html",
     "_recon/数智牛首-P0P1汇报.html", "_recon/三端改数智牛首风格-调研与计划.html"],
    "move", "recon-shuzhi-niushou")

# ── F. 纯重复副本（已哈希校验与正式目录逐字节一致）→ 直接删除
add(["rust/server/" + n + " - 副本" for n in [
    "zbfiles", "thumbs", "uploads", "templates", "src", "h5dist",
    "schema_dict", "data", "webdist", "logs", "docs", "migrations"]],
    "delete")
add(["rust/server/- 副本.DS_Store", "rust/server/.DS_Store"], "delete")
# 旧运行日志 / 构建日志
add([".tools", "rust/server/logs"], "delete")


def sizeof(p):
    if os.path.isfile(p):
        return os.path.getsize(p)
    t = 0
    for dp, _, fs in os.walk(p):
        for f in fs:
            try:
                t += os.path.getsize(os.path.join(dp, f))
            except OSError:
                pass
    return t


def count(p):
    if os.path.isfile(p):
        return 1
    n = 0
    for dp, _, fs in os.walk(p):
        n += len(fs)
    return n


def main():
    apply = "--apply" in sys.argv
    todo = [(p, a, b) for p, a, b in PLAN if os.path.exists(os.path.join(ROOT, p))]
    missing = [p for p, a, b in PLAN if not os.path.exists(os.path.join(ROOT, p))]

    total = sum(sizeof(os.path.join(ROOT, p)) for p, a, b in todo)
    print("待处理项 %d 个，合计 %.1f MB" % (len(todo), total / 1024 / 1024))
    print("已不存在（跳过）%d 个" % len(missing))
    if missing:
        print("  跳过:", ", ".join(missing[:10]))
    print()
    by_bucket = {}
    for p, a, b in todo:
        k = (a, b or "-")
        by_bucket.setdefault(k, [0, 0])
        by_bucket[k][0] += 1
        by_bucket[k][1] += sizeof(os.path.join(ROOT, p))
    for (a, b), (n, s) in sorted(by_bucket.items()):
        print("  %-7s %-28s %3d 项  %8.1f MB" % (a, b, n, s / 1024 / 1024))
    print()
    for p, a, b in todo:
        print(("  [%s] %-46s %8.2f MB" % (a, p, sizeof(os.path.join(ROOT, p)) / 1024 / 1024)))

    if not apply:
        print("\n（演练模式，未改动任何文件；加 --apply 执行）")
        return

    os.makedirs(ARC, exist_ok=True)
    tar_groups = {}
    rows = []
    for p, a, b in todo:
        src = os.path.join(ROOT, p)
        sz = sizeof(src)
        nf = count(src)
        try:
            if a == "move":
                dst = os.path.join(ARC, b)
                os.makedirs(dst, exist_ok=True)
                target = os.path.join(dst, os.path.basename(p))
                if os.path.exists(target):
                    shutil.rmtree(target) if os.path.isdir(target) else os.remove(target)
                shutil.move(src, target)
                rows.append([p, "move", os.path.relpath(target, ROOT), sz, nf, "ok"])
            elif a == "tar":
                tar_groups.setdefault(b, []).append(p)
            elif a == "delete":
                if os.path.isdir(src):
                    shutil.rmtree(src)
                else:
                    os.remove(src)
                rows.append([p, "delete", "", sz, nf, "ok"])
        except Exception as e:
            rows.append([p, a, "", sz, nf, "FAIL: %s" % e])

    # 分组打包（保留可恢复副本），再删除原目录
    for bucket, paths in tar_groups.items():
        base = os.path.join(ARC, bucket)
        os.makedirs(base, exist_ok=True)
        stage = os.path.join(ARC, "_stage_" + bucket)
        os.makedirs(stage, exist_ok=True)
        for p in paths:
            src = os.path.join(ROOT, p)
            shutil.move(src, os.path.join(stage, os.path.basename(p)))
        arcname = os.path.join(base, bucket + "-20261207")
        made = shutil.make_archive(arcname, "zip", stage)
        shutil.rmtree(stage)
        total_sz = os.path.getsize(made)
        for p in paths:
            rows.append([p, "tar->" + os.path.basename(made), os.path.relpath(made, ROOT),
                         "", "", "ok"])
        print("  打包 %s -> %s (%.1f MB)" % (bucket, os.path.basename(made), total_sz / 1024 / 1024))

    os.makedirs(os.path.dirname(MAN), exist_ok=True)
    with open(MAN, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["path", "action", "archive_location", "bytes", "files", "result"])
        w.writerows(rows)
    ok = sum(1 for r in rows if r[5] == "ok")
    print("\n执行完成：成功 %d / %d，清单 %s" % (ok, len(rows), MAN))


if __name__ == "__main__":
    main()
