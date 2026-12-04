#!/usr/bin/env python3
"""_verify_mcp —— 直接按 JSON-RPC 线协议实测 MCP server。

不依赖任何 MCP 客户端库：起子进程、喂一行一条消息、逐条核对回包。
覆盖 initialize / 通知不回包 / tools/list / tools/call / 错误码 / 只读与 dry-run。

    python _verify_mcp.py      # 退出码 0 = 全通过
"""
from __future__ import annotations

import json
import queue
import subprocess
import sys
import threading
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

HERE = Path(__file__).resolve().parent
PASS, FAIL = [], []


def ck(name: str, cond: bool, detail: str = "") -> None:
    (PASS if cond else FAIL).append(name)
    print(f"{'PASS' if cond else 'FAIL'}  {name}" + (f"   [{detail}]" if detail else ""))


class Server:
    def __init__(self) -> None:
        self.p = subprocess.Popen(
            [sys.executable, str(HERE / "zzmcp.py")],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            text=True, encoding="utf-8", bufsize=1,
        )
        self.q: queue.Queue = queue.Queue()
        threading.Thread(target=self._pump, daemon=True).start()
        self.n = 0

    def _pump(self) -> None:
        for line in self.p.stdout:  # type: ignore[union-attr]
            line = line.strip()
            if line:
                try:
                    self.q.put(json.loads(line))
                except Exception:
                    self.q.put({"__raw__": line})

    def send(self, obj: dict) -> None:
        self.p.stdin.write(json.dumps(obj, ensure_ascii=False) + "\n")  # type: ignore[union-attr]
        self.p.stdin.flush()  # type: ignore[union-attr]

    def rpc(self, method: str, params: dict | None = None) -> dict:
        self.n += 1
        self.send({"jsonrpc": "2.0", "id": self.n, "method": method, "params": params or {}})
        try:
            msg = self.q.get(timeout=30)
        except queue.Empty:
            return {"__timeout__": True}
        if msg.get("id") != self.n:
            return {"__mismatch__": msg}
        return msg

    def notify(self, method: str, params: dict | None = None) -> None:
        self.send({"jsonrpc": "2.0", "method": method, "params": params or {}})

    def call(self, name: str, **args) -> dict:
        r = self.rpc("tools/call", {"name": name, "arguments": args})
        res = r.get("result") or {}
        if not res:
            return {"ok": False, "__error__": r.get("error")}
        try:
            return json.loads(res["content"][0]["text"])
        except Exception:
            return {"ok": False, "__raw__": res}

    def close(self) -> None:
        try:
            self.p.stdin.close()  # type: ignore[union-attr]
        except Exception:
            pass
        try:
            self.p.wait(timeout=5)
        except Exception:
            self.p.kill()


def main() -> int:
    s = Server()
    try:
        r = s.rpc("initialize", {"protocolVersion": "2024-11-05",
                                 "capabilities": {}, "clientInfo": {"name": "verify"}})
        info = (r.get("result") or {}).get("serverInfo") or {}
        ck("initialize 返回 serverInfo", info.get("name") == "zzty-cms", json.dumps(info, ensure_ascii=False))
        ck("initialize 协商协议版本", bool((r.get("result") or {}).get("protocolVersion")))
        ck("initialize 声明 tools 能力",
           "tools" in ((r.get("result") or {}).get("capabilities") or {}))

        # 通知不回包：紧接着 ping，若收到的是 ping 的回复说明通知没占位
        s.notify("notifications/initialized")
        p = s.rpc("ping")
        ck("notifications/initialized 不产生回包", "result" in p and "__mismatch__" not in p)

        r = s.rpc("tools/list")
        tools = (r.get("result") or {}).get("tools") or []
        names = [t["name"] for t in tools]
        ck("tools/list 返回 21 个工具", len(tools) == 21, f"n={len(tools)} {names}")
        ck("每个工具都有 inputSchema", all(t.get("inputSchema", {}).get("type") == "object" for t in tools))
        ck("核心工具齐全",
           {"zz_classify", "zz_prepare", "zz_publish", "zz_get_schema"} <= set(names))
        ck("查询入口齐全",
           {"zz_search", "zz_stats", "zz_check_duplicate", "zz_list", "zz_get"} <= set(names))
        ck("生命周期与批量工具齐全",
           {"zz_publish_now", "zz_unpublish", "zz_bulk_status",
            "zz_bulk_delete", "zz_bulk_publish"} <= set(names))

        w = s.call("zz_whoami")
        ck("zz_whoami 连通后端", w.get("ok") and w["data"]["backend"] == "local-sqlite",
           str(w.get("data", {}).get("backend")))

        c = s.call("zz_classify", title="秋季网球启蒙班开始招生（4-8岁）",
                   content="每周六上课，共 12 课时，学费 2400 元，主教练带班。")
        d = c.get("data") or {}
        ck("zz_classify 判为 course", d.get("kind") == "course", f"kind={d.get('kind')} conf={d.get('confidence')}")
        ck("zz_classify 给出理由", bool(d.get("reasons")))

        c2 = s.call("zz_classify", title="网球")
        d2 = c2.get("data") or {}
        ck("证据不足时不硬猜", d2.get("needs_review") is True and d2.get("kind") is None)

        pr = s.call("zz_prepare", title="2026 中山市网球公开赛",
                    content="11月20日 开赛，11月22日 决赛，成绩查询见现场公告。", status="published")
        pd = pr.get("data") or {}
        ck("zz_prepare 抽出起止日期", pd.get("payload", {}).get("startAt") == "2026-11-20",
           str(pd.get("payload", {}).get("startAt")))
        ck("zz_prepare 判为 event", pd.get("kind") == "event", str(pd.get("kind")))
        ck("zz_prepare 不写库（只回草稿）", "write" not in pd)

        # 真发一条，再删掉：验证写链路，但不留垃圾数据
        pub = s.call("zz_publish", kind="venue", article_id="mcpverify1",
                     status="draft", payload={
                         "title": "MCP 验收用场地（自动生成）",
                         "summary": "该记录由 _verify_mcp.py 创建，验收后自动删除。",
                         "content": "<p>验收占位 ZQVERIFY，夜间照明与排水。</p>",
                         "category": "01",
                     })
        pubd = pub.get("data") or {}
        ck("zz_publish 写库并回读", pub.get("ok") and (pubd.get("verify") or {}).get("title") == "MCP 验收用场地（自动生成）",
           str(pubd.get("verify")))
        ck("zz_publish 返回前台链接", str(pubd.get("url", "")).endswith("/H5/#/venue/mcpverify1"),
           str(pubd.get("url")))

        g = s.call("zz_get", kind="venue", article_id="mcpverify1")
        ck("zz_get 读回刚落库的记录", (g.get("data") or {}).get("title") == "MCP 验收用场地（自动生成）")

        # ---------- PATCH 局部更新 + 幂等 ----------
        pt = s.call("zz_patch", article_id="venue_mcpverify1", changes={"summary": "PATCH 改过的摘要"})
        ptd = pt.get("data") or {}
        ck("zz_patch 单字段写入", pt.get("ok") and (ptd.get("verify") or {}).get("summary") == "PATCH 改过的摘要",
           str(ptd.get("verify")))
        gp = s.call("zz_get", kind="venue", article_id="mcpverify1")
        gpdata = gp.get("data") or {}
        ck("zz_patch 不丢其它字段", gpdata.get("title") == "MCP 验收用场地（自动生成）" and gpdata.get("category") == "01",
           f"title={gpdata.get('title')} cat={gpdata.get('category')}")

        pt2 = s.call("zz_patch", article_id="venue_mcpverify1", changes={"summary": "PATCH 改过的摘要"},
                     client_token="verify-token-1")
        pt3 = s.call("zz_patch", article_id="venue_mcpverify1", changes={"summary": "不应生效"},
                     client_token="verify-token-1")
        ck("client_token 幂等回放", pt3.get("ok") and (pt3.get("data") or {}).get("idempotentReplay") is True)
        gp2 = s.call("zz_get", kind="venue", article_id="mcpverify1")
        ck("幂等回放未重复写库", (gp2.get("data") or {}).get("summary") == "PATCH 改过的摘要",
           str((gp2.get("data") or {}).get("summary")))

        import os as _os
        _os.environ["ZZTY_IDEMPOTENCY_CACHE"] = str(Path(__file__).resolve().parent / "_verify_idem.json")
        ck("zz_upload 缺路径被拒", s.call("zz_upload").get("ok") is False)
        up = s.call("zz_upload", file_path=str(Path(__file__).resolve().parent / "README.md"), dry_run=True)
        ck("zz_upload dry_run 校验路径", up.get("ok") and (up.get("data") or {}).get("wouldWrite") is True)
        Path(_os.environ["ZZTY_IDEMPOTENCY_CACHE"]).unlink(missing_ok=True)

        # ---------- 生命周期 + 批量 ----------
        pn = s.call("zz_publish_now", article_id="venue_mcpverify1")
        pnd = pn.get("data") or {}
        ck("zz_publish_now 上线", pn.get("ok") and (pnd.get("verify") or {}).get("status") == "published",
           str(pnd.get("verify")))
        pn2 = s.call("zz_publish_now", article_id="venue_mcpverify1")
        ck("已上线时返回 unchanged 不重复写", (pn2.get("data") or {}).get("unchanged") is True)
        gs = s.call("zz_get", article_id="venue_mcpverify1")
        ck("上线只改状态不丢字段", (gs.get("data") or {}).get("title") == "MCP 验收用场地（自动生成）")

        up2 = s.call("zz_unpublish", article_id="venue_mcpverify1")
        ck("zz_unpublish 回草稿", (up2.get("data") or {}).get("verify", {}).get("status") == "draft",
           str(up2.get("data", {}).get("verify")))

        bs = s.call("zz_bulk_status", refs=["venue_mcpverify1"], status="published")
        bsd = bs.get("data") or {}
        ck("zz_bulk_status 批量上线", bs.get("ok") and bsd.get("succeeded") == 1
           and bsd.get("failed") == 0, str(bsd.get("succeeded")))
        bs2 = s.call("zz_bulk_status", refs="venue_mcpverify1", status="draft")
        ck("zz_bulk_status 接受逗号分隔字符串", (bs2.get("data") or {}).get("succeeded") == 1)
        bs3 = s.call("zz_bulk_status", refs=["venue_mcpverify1", "venue_不存在_zzz"], status="draft")
        bs3d = bs3.get("data") or {}
        ck("批量里单条失败不影响其余", bs3d.get("failed") == 1
           and bs3d.get("succeeded") >= 1, f"ok={bs3d.get('succeeded')} fail={bs3d.get('failed')}")
        bs4 = s.call("zz_bulk_status", refs=["venue_mcpverify1"], status="archived")
        ck("zz_bulk_status 拒绝非法状态", bs4.get("ok") is False)

        bd = s.call("zz_bulk_delete", refs=["venue_mcpverify1"], confirm=False)
        ck("zz_bulk_delete 未确认时拒绝", bd.get("ok") is False)

        bp = s.call("zz_bulk_publish", dry_run=True, items=[
            {"kind": "venue", "title": "批量验收占位（不会落库）", "category": "01"},
            {"kind": "venue"},
        ])
        bpd = bp.get("data") or {}
        ck("zz_bulk_publish 逐条隔离（1 成 1 败）", bpd.get("succeeded") == 1
           and bpd.get("failed") == 1, f"ok={bpd.get('succeeded')} fail={bpd.get('failed')}")
        ck("zz_bulk_publish 缺标题的条目被记失败", any(
            not x.get("ok") and "title" in str(x.get("error"))
            for x in bpd.get("items") or []))
        ck("zz_bulk_publish dry_run 未落库", (bp.get("data") or {}).get("dryRun") is True)

        # ---------- 跨字段 / 格式校验 ----------
        bad = s.call("zz_publish", kind="event", dry_run=True, payload={
            "title": "跨字段校验占位（不会落库）",
            "startAt": "2026-11-22", "endAt": "2026-11-20"})
        badd = bad.get("data") or {}
        ck("起止时间写反被拦下", bad.get("ok") is False and "起止时间" in str(badd.get("error")),
           str(badd.get("error"))[:60])

        bl = s.call("zz_publish", kind="home_slot", dry_run=True, payload={
            "title": "链接校验占位", "slotType": "01", "cover": "/uploads/x.webp",
            "sortOrder": 1, "link": "/pkg/pages/a b"})
        ck("link 含空格被拦下", bl.get("ok") is False
           and "空格" in str((bl.get("data") or {}).get("error")), str(bl.get("data", {}).get("error"))[:60])

        sl = s.call("zz_publish", kind="home_slot", dry_run=True, payload={
            "title": "视频位占位", "slotType": "05", "cover": "/uploads/x.webp", "sortOrder": 1})
        sld = sl.get("data") or {}
        ck("视频位缺 video 只提示不拦",
           sl.get("ok") is True and any("video 为空" in w for w in sld.get("warnings") or []),
           str(sld.get("warnings"))[:80])

        lp = s.call("zz_publish", kind="home_slot", dry_run=True, payload={
            "title": "链接前缀提示", "slotType": "01", "cover": "/uploads/x.webp",
            "sortOrder": 1, "link": "pkg/pages/goods/detail?id=1"})
        ck("包内路径缺前导 / 给提示",
           any("前导 /" in w for w in (lp.get("data") or {}).get("warnings") or []),
           str((lp.get("data") or {}).get("warnings"))[:80])

        s.call("zz_patch", article_id="venue_mcpverify1", changes={"startAt": "2026-12-10"})
        badp = s.call("zz_patch", article_id="venue_mcpverify1", changes={"endAt": "2026-12-01"})
        ck("PATCH 按改完之后的样子校验跨字段",
           badp.get("ok") is False and "起止时间" in str((badp.get("data") or {}).get("error")),
           str((badp.get("data") or {}).get("error"))[:60])
        s.call("zz_patch", article_id="venue_mcpverify1", changes={"startAt": "", "endAt": ""})

        # ---------- 查询能力 ----------
        sr = s.call("zz_search", text="ZQVERIFY")
        sd = sr.get("data") or {}
        items = sd.get("items") or []
        ck("zz_search 全文命中正文（跨域）", sd.get("total", 0) >= 1
           and any(i.get("kind") == "venue" for i in items), f"total={sd.get('total')}")
        ck("zz_search 返回命中位置 matchedIn",
           bool(items) and "content" in (items[0].get("matchedIn") or []),
           str(items[0].get("matchedIn")) if items else "")

        sr2 = s.call("zz_search", text="ZQVERIFY", kinds=["venue"], status="draft")
        ck("zz_search 按 kind + status 过滤", (sr2.get("data") or {}).get("total") == 1,
           f"total={(sr2.get('data') or {}).get('total')}")

        sr3 = s.call("zz_search", text="ZQVERIFY", status="published")
        d3 = sr3.get("data") or {}
        ck("zz_search 零结果时给出诊断", d3.get("total") == 0 and bool(d3.get("diagnostics")),
           str(d3.get("diagnostics"))[:80])

        sr4 = s.call("zz_search", limit=1, page=2)
        d4 = sr4.get("data") or {}
        ck("zz_search 分页正确", d4.get("page") == 2 and d4.get("pageSize") == 1
           and d4.get("pages", 0) >= 2, f"pages={d4.get('pages')}")

        sr5 = s.call("zz_search", text="ZQVERIFY", sort="title", fields="title,kind")
        d5 = sr5.get("data") or {}
        ck("zz_search 支持字段裁剪", bool(d5.get("items")) and "title" in d5["items"][0]
           and "summary" not in d5["items"][0], str(list((d5.get("items") or [{}])[0].keys())))

        g2 = s.call("zz_get", article_id="venue_mcpverify1")
        ck("zz_get 只给带前缀的引用即可",
           (g2.get("data") or {}).get("title") == "MCP 验收用场地（自动生成）")

        g3 = s.call("zz_get", article_id="mcpverify1")
        ck("zz_get 纯 id 自动反查 kind", (g3.get("data") or {}).get("kind") == "venue",
           str((g3.get("data") or {}).get("kind")))

        dup = s.call("zz_check_duplicate", title="MCP 验收用场地（自动生成）")
        dd = dup.get("data") or {}
        ck("zz_check_duplicate 识别出刚发的那条", dd.get("count", 0) >= 1
           and any(x.get("id") == "mcpverify1" for x in dd.get("duplicates") or []),
           f"count={dd.get('count')}")

        st = s.call("zz_stats")
        std = st.get("data") or {}
        ck("zz_stats 返回各域盘面", std.get("articles", 0) >= 1 and bool(std.get("byKind")),
           f"articles={std.get('articles')}")

        l2 = s.call("zz_list", kind="venue", status="draft")
        ck("zz_list 可按草稿过滤", any(i.get("id") == "mcpverify1"
                                      for i in (l2.get("data") or {}).get("items") or []))

        dele = s.call("zz_delete", kind="venue", article_id="mcpverify1", confirm=False)
        ck("zz_delete 未确认时拒绝", dele.get("ok") is False)
        dele2 = s.call("zz_delete", article_id="venue_mcpverify1", confirm=True)
        ck("zz_delete 用带前缀引用即可删除", dele2.get("ok") is True, str(dele2)[:120])

        # 错误路径：未知工具 / 参数不匹配 / 未知方法
        r = s.rpc("tools/call", {"name": "zz_not_exist", "arguments": {}})
        ck("未知工具返回 -32602", (r.get("error") or {}).get("code") == -32602)
        r = s.rpc("tools/call", {"name": "zz_get_schema", "arguments": {}})
        ck("缺必填参数返回 -32602", (r.get("error") or {}).get("code") == -32602,
           str((r.get("error") or {}).get("message"))[:60])
        r = s.rpc("tools/call", {"name": "zz_classify", "arguments": {"title": "网球", "type": "course"}})
        ck("未知参数返回 -32602 并给出可用参数",
           (r.get("error") or {}).get("code") == -32602
           and "type" in str((r.get("error") or {}).get("message")),
           str((r.get("error") or {}).get("message"))[:70])
        r = s.rpc("tools/call", {"name": "zz_publish", "arguments": {}})
        ck("zz_publish 空调用被拒", (r.get("error") or {}).get("code") == -32602)
        r = s.rpc("no/such/method")
        ck("未实现方法返回 -32601", (r.get("error") or {}).get("code") == -32601)

        dry = s.call("zz_publish", title="首页轮播展示位更新",
                     content="首页图片轮播第 1 张", dry_run=True)
        dryd = dry.get("data") or {}
        ck("dry_run 不写库", dryd.get("dryRun") is True and dryd.get("wouldWrite") is True
           and "write" not in dryd, f"kind={dryd.get('kind')}")
    finally:
        s.close()

    print("-" * 70)
    print(f"PASS {len(PASS)} / {len(PASS) + len(FAIL)}")
    if FAIL:
        print("FAILED: " + "; ".join(FAIL))
    return 0 if not FAIL else 1


if __name__ == "__main__":
    raise SystemExit(main())
