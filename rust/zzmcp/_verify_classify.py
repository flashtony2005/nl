#!/usr/bin/env python3
"""_verify_classify —— 自动分类的准确率与可解释性验收。

覆盖 12 个业务域各一条 + 3 条故意歧义/无信号样本。
期望值写死在这里，改分类器后重跑就能看出有没有回退：
    python _verify_classify.py
退出码 0 = 全部命中；1 = 有偏差（会列出明细）。
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from zzcli import do_classify  # noqa: E402
from zzclient import ZzClient  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

# (用例名, 标题, 正文, 期望 kind；None 表示应判不准/交给人工)
CASES = [
    ("课程", "秋季网球启蒙班开始招生（4-8岁）",
     "每周六上午 10:00 上课，共 12 课时，学费 2400 元，主教练带班，适合零基础学员。", "course"),
    ("场地", "网球场开放预约",
     "收费标准 80 元/小时，开放时间 07:00-22:00，地址：中山市东区体育路 8 号，可停车。", "venue"),
    ("赛事", "2026 中山市网球公开赛",
     "11月20日 开赛，11月22日 决赛，赛程与成绩查询见现场公告，设男女单双打。", "event"),
    ("找搭子", "周末找搭子打网球",
     "水平 3.0 左右，缺 2 人，周六下午 4 点，可拼场，费用 AA。", "buddy"),
    ("研学", "亲子农场研学一日营",
     "采摘、农耕体验、劳动教育，含午餐，价格 168 元/人，适合 6-12 岁。", "study"),
    ("团建", "企业团建拓展套餐",
     "适合 20-50 人，半天，含破冰与趣味运动会，价格 180 元/人。", "teambuilding"),
    ("企业简介", "关于我们：真珠体育",
     "真珠体育成立于 2015 年，师资团队 30 人，拥有多项荣誉资质与企业文化介绍。", "company"),
    ("场地建设", "匹克球场地建设工程案例",
     "地坪、围网、灯光工程施工，工期 30 天，含改造前后对比。", "construction"),
    ("视频教学", "发球教学慢动作讲解",
     "视频号教学，动作讲解与握拍细节，附 https://example.com/a.mp4", "tutorial"),
    ("体育用品", "尤尼克斯网球拍推荐",
     "测评与购买链接 https://example.com/buy，适合进阶球友，球线搭配建议。", "gear"),
    ("首页展示位", "首页轮播展示位更新",
     "首页图片轮播第 1 张，八宫格功能菜单同步调整。", "home_slot"),
    ("资产", "球场灯光设备台账",
     "固定资产编号、维保记录与报修流程。", "asset"),
    # 歧义/对抗样本
    ("歧义-单词", "网球", "", None),
    ("歧义-课程在场地", "网球课程在网球场地举办",
     "本次课程安排在场馆内，共 8 课时。", "course"),
    ("歧义-空文本", "", "", None),
]


# 展示位类型（slotType，字典 sytpsplx）的定向用例：
# 正文写法与字典名不一致时最容易漏判，期望值是字典 code。
CATEGORY_CASES = [
    ("轮播-词干", "首页展示位更新", "首页图片轮播第 1 张换新。", "slotType", "01"),
    ("轮播-整词", "首页展示位更新", "轮播图换新，尺寸 750x420。", "slotType", "01"),
    ("轮播-口语", "首页展示位更新", "首页轮播位更新。", "slotType", "01"),
    ("复合名切分", "首页展示位更新", "赛事招商贴图已上线。", "slotType", "03"),
    ("用品帖图", "首页展示位更新", "体育用品帖图换成新款球拍。", "slotType", "04"),
]


def main() -> int:
    c = ZzClient()
    ok = 0
    print(f"{'用例':16} {'期望':14} {'实际':14} {'置信':>5}  {'命中':4} 理由")
    print("-" * 108)
    for name, title, content, expect in CASES:
        try:
            r = do_classify(c, title, "", content)
        except Exception as e:  # noqa: BLE001
            print(f"{name:16} {str(expect):14} {'ERROR':14} {'':>5}  {'✗':4} {e}")
            continue
        got = r.get("kind")
        hit = (got == expect)
        ok += 1 if hit else 0
        reason = "; ".join((r.get("reasons") or [])[:2])[:60]
        if got is None:
            reason = "判不准 → " + "; ".join(
                f"{a['kind']}:{a['score']}" for a in (r.get("alternatives") or [])[:2])
        print(f"{name:16} {str(expect):14} {str(got):14} {r.get('confidence', 0):>5} "
              f"{'✓' if hit else '✗':4} {reason}")
    total = len(CASES)
    print("-" * 108)
    print(f"命中 {ok}/{total}  ({ok * 100 // total}%)")

    print()
    print("展示位类型（slotType）定向用例")
    print("-" * 108)
    cok = 0
    for name, title, content, field, expect in CATEGORY_CASES:
        try:
            r = do_classify(c, title, "", content)
            cat = r.get("category") or {}
            got = cat.get("code") if cat.get("field") == field else None
            how = cat.get("matchedBy") or ""
        except Exception as e:  # noqa: BLE001
            got, how = None, f"ERROR {e}"
        hit = (got == expect)
        cok += 1 if hit else 0
        print(f"{name:16} {expect:14} {str(got):14} {'':>5}  {'✓' if hit else '✗':4} {how[:70]}")
    print("-" * 108)
    print(f"展示位命中 {cok}/{len(CATEGORY_CASES)}")

    return 0 if (ok == total and cok == len(CATEGORY_CASES)) else 1


if __name__ == "__main__":
    raise SystemExit(main())
