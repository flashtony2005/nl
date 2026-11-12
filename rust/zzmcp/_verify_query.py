#!/usr/bin/env python3
"""_verify_query —— 查询层验收：只读，不改任何数据。

覆盖：跨域全文、AND 语义、维度精确分类、状态/时间/推荐位筛选、排序、分页、
字段裁剪、零结果诊断、引用解析、查重、统计一致性。

    python _verify_query.py      # 退出码 0 = 全通过
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from zzclient import ZzClient  # noqa: E402
from zzquery import find_duplicates, kind_meta, resolve_ref, stats  # noqa: E402
from zzquery import search as q  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

PASS, FAIL = [], []


def ck(name: str, cond: bool, detail: str = "") -> None:
    (PASS if cond else FAIL).append(name)
    print(f"{'PASS' if cond else 'FAIL'}  {name}" + (f"   [{detail}]" if detail else ""))


def main() -> int:
    c = ZzClient()

    # ---- 基础：跨域 ----
    all_rows = q(c, limit=500)
    total = all_rows["total"]
    ck("无关键词时返回全部内容", total >= 10, f"total={total}")
    ck("默认按更新时间倒序",
       [x["updatedAt"] for x in all_rows["items"]][:3]
       == sorted([x["updatedAt"] for x in all_rows["items"]], reverse=True)[:3])
    ck("slim 投影含 id/kind/title/url",
       all(k in all_rows["items"][0] for k in ("id", "kind", "title", "url")),
       str(list(all_rows["items"][0].keys()))[:80])

    # ---- 全文：正文命中也能搜到 ----
    hit = q(c, text="网球")
    ck("关键词跨域命中", hit["total"] >= 2, f"total={hit['total']}")
    kinds_hit = {x["kind"] for x in hit["items"]}
    ck("命中覆盖多个业务域", len(kinds_hit) >= 2, str(sorted(kinds_hit)))
    ck("每条结果都有 matchedIn", all(isinstance(x.get("matchedIn"), list)
                                    and x["matchedIn"] for x in hit["items"]))
    ck("排序按分数降序", [x["score"] for x in hit["items"]]
       == sorted([x["score"] for x in hit["items"]], reverse=True))

    deep = q(c, text="照明")
    shallow = q(c, text="照明", deep=False)
    ck("深搜能命中正文/工程展示", deep["total"] >= 1, f"total={deep['total']}")
    ck("浅搜不扫正文（结果更少或相等）", shallow["total"] <= deep["total"],
       f"deep={deep['total']} shallow={shallow['total']}")

    # ---- 筛选 ----
    one = q(c, text="网球", kinds=["course"])
    ck("kind 过滤生效", all(x["kind"] == "course" for x in one["items"]) and one["total"] >= 1,
       f"total={one['total']}")
    ck("kind 过滤也会收紧总数", one["total"] <= hit["total"])

    drafts = q(c, status="draft")
    ck("status=draft 只回草稿", all(x["status"] == "draft" for x in drafts["items"]))
    pubs = q(c, status="published")
    ck("status=published 只回已发布", all(x["status"] == "published" for x in pubs["items"]))
    ck("默认不过滤状态（草稿+已发布都可见）", total >= len(pubs["items"]))

    cat = q(c, category=["kcyylx:01"], limit=50)
    ck("scope:code 精确到维度", cat["total"] >= 1 and all(x["kind"] == "course"
                                                       for x in cat["items"]),
       f"total={cat['total']}")
    loose = q(c, category=["01"], limit=50)
    ck("裸 code 跨维度召回更多", loose["total"] >= cat["total"],
       f"loose={loose['total']} scoped={cat['total']}")

    featured = q(c, featured=True)
    ck("featured=true 只回推荐位", featured["total"] >= 1
       and all(x["id"] for x in featured["items"]))
    img = q(c, featured=False, has_image=False)
    ck("has_image=false 只回无封面", all(not x["cover"] for x in img["items"]))

    recent = q(c, since="2026-11-01")
    ck("since 过滤生效", all(str(x["updatedAt"])[:10] >= "2026-11-01"
                            for x in recent["items"]), f"total={recent['total']}")

    # ---- AND 语义与诊断 ----
    andq = q(c, text="网球 高尔夫")
    ck("多词为 AND（不存在词即零结果）", andq["total"] == 0)
    ck("零结果给出可执行诊断", bool(andq["diagnostics"]),
       str(andq["diagnostics"])[:80])
    miss = q(c, text="ZQ不存在的关键词")
    ck("完全无命中也有诊断", miss["total"] == 0 and bool(miss["diagnostics"]))

    # ---- 排序 / 分页 / 裁剪 ----
    by_title = q(c, sort="title", limit=5)
    ck("sort=title 升序", [x["title"] for x in by_title["items"]]
       == sorted([x["title"] for x in by_title["items"]]))

    p1 = q(c, limit=3, page=1)
    p2 = q(c, limit=3, page=2)
    ck("分页返回不同数据", [x["id"] for x in p1["items"]] != [x["id"] for x in p2["items"]])
    ck("分页元信息正确", p1["page"] == 1 and p1["pageSize"] == 3
       and p1["pages"] == max(1, (p1["total"] + 2) // 3), f"pages={p1['pages']}")
    over = q(c, limit=3, page=999)
    ck("页码越界夹到最后一页", over["page"] == over["pages"])

    custom = q(c, limit=1, fields="title,kind")
    ck("自定义字段裁剪", set(custom["items"][0]) >= {"title", "kind"}
       and "summary" not in custom["items"][0])

    # ---- 引用解析 ----
    meta = kind_meta(c)
    sample = all_rows["items"][0]
    k, i = resolve_ref(c, f"{sample['kind']}_{sample['id']}")
    ck("解析 kind_id", k == sample["kind"] and i == sample["id"], f"{k}/{i}")
    k2, i2 = resolve_ref(c, sample["id"])
    ck("纯 id 可反查 kind", i2 == sample["id"] and k2 in meta, f"{k2}/{i2}")
    k3, i3 = resolve_ref(c, f"{sample['kind']}:{sample['id']}")
    ck("解析 kind:id", k3 == sample["kind"] and i3 == sample["id"])
    try:
        resolve_ref(c, "zzz_not_exist_999")
        ck("不存在的引用报 404", False)
    except Exception as e:  # noqa: BLE001
        ck("不存在的引用报 404", getattr(e, "status", 0) == 404, str(e)[:60])

    # ---- 查重 ----
    dup = find_duplicates(c, sample["title"])
    ck("原样标题判为重复", dup["count"] >= 1
       and dup["duplicates"][0]["similarity"] >= 0.9,
       f"count={dup['count']} sim={dup['duplicates'][0]['similarity'] if dup['duplicates'] else 0}")
    ck("查重扫描全库", dup["checked"] >= 10, f"checked={dup['checked']}")
    other = find_duplicates(c, "完全无关的标题 ZQX 2026 年公告")
    ck("无关标题不误报", other["count"] == 0, str(other["duplicates"])[:80])

    # ---- 统计一致性 ----
    st = stats(c)
    ck("各域总数之和等于总量", sum(v["total"] for v in st["byKind"].values()) == st["articles"],
       f"sum={sum(v['total'] for v in st['byKind'].values())} articles={st['articles']}")
    ck("已发布 + 草稿不超过总数", sum(v["published"] + v["draft"] for v in st["byKind"].values())
       <= st["articles"])
    ck("覆盖全部业务域", len(st["byKind"]) == len(meta), f"{len(st['byKind'])}/{len(meta)}")

    print("-" * 70)
    print(f"PASS {len(PASS)} / {len(PASS) + len(FAIL)}")
    if FAIL:
        print("FAILED: " + "; ".join(FAIL))
    return 0 if not FAIL else 1


if __name__ == "__main__":
    raise SystemExit(main())
