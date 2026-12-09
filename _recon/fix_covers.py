# -*- coding: utf-8 -*-
"""补封面 + 补被 ID 撞车覆盖掉的那条「重建·规划设计」。"""
import json, sqlite3, subprocess, sys, os, tempfile

CLI = r"F:/project/nl/rust/zzmcp/zzcli.py"
DB = r"F:/project/nl/rust/server/cms.db"
PY = sys.executable
COVER = "/site/assets/img/covers/"
COVERS = ["c12", "c02", "c10", "c23", "c19", "c21", "c07", "c06", "c10", "c19",
          "c02", "c05", "c23", "c04", "c01", "c16", "c09", "c20", "c14", "c18",
          "c01", "c05", "c09", "c23", "c04", "c12", "c14", "c24", "c20", "c06"]


def cli(*args):
    r = subprocess.run([PY, CLI, *args], capture_output=True, text=True,
                       encoding="utf-8", errors="ignore")
    try:
        return json.loads((r.stdout or "").strip())
    except Exception:
        return {"ok": False, "raw": (r.stdout or r.stderr or "")[:160]}


def main():
    c = sqlite3.connect(DB)
    rows = c.execute(
        "select id, kind, title from articles order by kind, created_at").fetchall()
    print("待补封面 %d 条" % len(rows))
    ok = fail = 0
    for i, (aid, kind, title) in enumerate(rows):
        cover = COVER + COVERS[i % len(COVERS)] + ".webp"
        d = cli("patch", aid, "--changes", json.dumps({"cover": cover}, ensure_ascii=False))
        if d.get("ok"):
            ok += 1
        else:
            fail += 1
            print("  FAIL", aid, title[:20], d.get("raw") or d)
    print("封面补齐：成功 %d / 失败 %d" % (ok, fail))

    # 补回被覆盖的「重建·规划设计」
    payload = {
        "title": "规划设计：依山就势的殿宇群",
        "summary": "顺应鹿岐峰地形布置山门、主殿与塔楼，形成由下而上的礼佛动线。",
        "content": "<p>规划以「依山就势」为原则：山门在下，主殿居中，塔楼踞顶，形成自下而上的礼佛动线。自高铁西站方向即可望见塔影。</p>",
        "phase": "规划设计",
        "progress": 100,
        "cover": COVER + "c18.webp",
        "evidenceLevel": "C",
        "sortOrder": 20,
    }
    fd, path = tempfile.mkstemp(suffix=".json")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    d = cli("publish", "--kind", "nl_rebuild", "--id", "rb_plan_20261208",
            "--json-file", path, "--status", "published")
    os.unlink(path)
    print("补条：", d.get("articleId"), "ok=", d.get("ok"), d.get("missing") or "")

    miss = c.execute("select count(*) from articles where featured_image is null or featured_image=''").fetchone()[0]
    print("仍缺封面：", miss)
    print("各栏统计：")
    for k, n in c.execute("select kind,count(*) from articles group by kind order by kind"):
        print("  %-14s %d" % (k, n))
    print("合计", c.execute("select count(*) from articles").fetchone()[0])


if __name__ == "__main__":
    main()
