"""P1-4: 从 page_api_map.csv 生成可交互旅程报告 journey.html。"""
import csv, json, collections, html

BASE = r"F:/project/nl/_recon"
rows = list(csv.DictReader(open(BASE + "/page_api_map.csv", encoding="utf-8-sig")))

stages = ["游前", "游中", "游后"]
stage_desc = {
    "游前": "入口与准备：初遇页、游客/用户登录、路线预告与票务查询。让用户在到访前完成身份与行程准备。",
    "游中": "到访体验：路线导览、AR 实景、人文展陈、云游打卡、语音讲解、知识图谱与业务 H5。景区内的核心体验层。",
    "游后": "消费与沉淀：文创商城、盲盒风筝、剧本杀、积分会员、AI 拍照数字藏品与订单管理。把游览转化为留存与消费。",
}
stage_color = {"游前": "#3c6e8f", "游中": "#3f7d6e", "游后": "#b8863b"}

# 每阶段 -> 分组 -> 路由列表
tree = collections.defaultdict(lambda: collections.defaultdict(list))
for r in rows:
    tree[r["stage"]][r["group"]].append(r)

# 每阶段接口集合
stage_apis = collections.defaultdict(set)
for r in rows:
    for a in r["api_calls"].split("; "):
        if a and a != "待运行验证":
            stage_apis[r["stage"]].add(a)

# 分组中文标签
GROUP_LABEL = {
    "pages/first": "初遇入口", "pages/humanity": "人文(主包)", "pages/travelGuide": "畅游导览",
    "pages/artToy": "艺术玩具", "pages/my": "我的(主包)", "pagesA": "AR 视频/游戏",
    "pagesTravel": "文旅路线", "pagesMy": "会员中心", "meta": "AI 拍照/数字藏品",
    "pagesB": "登录/支付/问卷", "pagesHumanity": "人文展陈", "pagesGraph": "知识图谱",
    "pagesMall": "文创商城", "pagesSummer": "夏季活动", "pagesAutumn": "秋季活动",
    "pagesAR": "AR 导览", "pagesScriptV2": "剧本杀 V2", "businessPage": "业务 H5",
    "pagesIllustrated": "插画/明信片",
}

data = {}
for st in stages:
    data[st] = {
        "desc": stage_desc[st],
        "color": stage_color[st],
        "page_count": sum(len(v) for v in tree[st].values()),
        "groups": [
            {"group": g, "label": GROUP_LABEL.get(g, g), "count": len(rs),
             "routes": [{"route": r["route"], "title": r["title"], "api": r["api_calls"]} for r in rs]}
            for g, rs in sorted(tree[st].items(), key=lambda x: -len(x[1]))
        ],
        "apis": sorted(stage_apis[st]),
    }

payload = json.dumps(data, ensure_ascii=False)

html_tpl = r"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>数智牛首 · 用户旅程重构</title>
<style>
:root{--bg:#faf7f0;--card:#fffdf8;--ink:#2b2620;--sub:#6b6458;--line:#e8dfcd;--gold:#b8863b;--blue:#3c6e8f;--teal:#3f7d6e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;line-height:1.65;font-size:15px}
.wrap{max-width:1000px;margin:0 auto;padding:30px 22px 80px}
h1{font-size:27px;margin:0 0 6px}h1 span{color:var(--gold)}
.lead{color:var(--sub);margin:0 0 22px;border-left:3px solid var(--gold);padding-left:13px}
.tabs{display:flex;gap:10px;margin:20px 0;flex-wrap:wrap}
.tab{padding:9px 20px;border:1px solid var(--line);border-radius:22px;background:var(--card);cursor:pointer;font-size:14px;color:var(--sub);transition:.15s}
.tab.active{color:#fff;border-color:transparent}
.tab .n{font-size:12px;opacity:.8;margin-left:6px}
.panel{display:none}.panel.active{display:block}
.hero{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px 20px;margin-bottom:16px}
.hero h2{margin:0 0 6px;font-size:20px}.hero .desc{color:var(--sub);font-size:14px}
.hero .stats{display:flex;gap:24px;margin-top:12px;flex-wrap:wrap}
.stat b{font-size:22px;color:var(--gold)}.stat span{font-size:12px;color:var(--sub);display:block}
.flow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0;font-size:13px}
.flow .node{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:6px 11px}
.flow .arw{color:var(--gold)}
.gcard{background:var(--card);border:1px solid var(--line);border-radius:9px;margin:10px 0;overflow:hidden}
.ghead{padding:11px 15px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;user-select:none}
.ghead:hover{background:#f5efe2}
.ghead .l{font-weight:600}.ghead .l small{color:var(--sub);font-weight:400;margin-left:8px}
.ghead .cnt{font-size:12px;color:var(--sub);background:var(--bg);border-radius:10px;padding:2px 9px}
.gbody{display:none;border-top:1px solid var(--line);padding:6px 15px 12px}
.gbody.open{display:block}
.route{padding:7px 0;border-bottom:1px dashed var(--line);font-size:13px}
.route:last-child{border-bottom:none}
.route .rt{font-weight:500;color:var(--ink)}
.route .rp{font-family:Consolas,monospace;color:var(--sub);font-size:11.5px;margin-left:8px}
.route .api{color:var(--teal);font-family:Consolas,monospace;font-size:11px;margin-top:3px}
.apiwrap{margin-top:14px}
.apiwrap h3{font-size:14px;margin:0 0 8px}
.api{display:inline-block;background:var(--bg);border:1px solid var(--line);border-radius:4px;padding:3px 9px;font-family:Consolas,monospace;font-size:11.5px;color:var(--blue);margin:0 6px 6px 0}
.note{background:#fbf3e2;border-left:3px solid var(--gold);padding:10px 14px;font-size:13px;color:#6b5b3a;border-radius:0 6px 6px 0;margin-top:20px}
.legend{font-size:12px;color:var(--sub);margin-top:8px}
</style></head><body><div class="wrap">
<h1>数智牛首 · <span>用户旅程重构</span></h1>
<p class="lead">把 159 个页面按"游前 / 游中 / 游后"三段旅程重新组织。点击阶段切换，展开分组查看页面与关联接口。所有数据来自 P1-3 的 page_api_map.csv（静态推断）。</p>
<div class="tabs" id="tabs"></div>
<div id="panels"></div>
<p class="note">说明：接口关联为静态字符串推断，confidence=high 表示分组语义明确；要 100% 准确需运行态抓包（本期未做）。版权归南京牛首山文化旅游集团有限公司，仅供技术研究。</p>
</div>
<script>
const DATA = __PAYLOAD__;
const stages = ["游前","游中","游后"];
const tabs = document.getElementById('tabs');
const panels = document.getElementById('panels');
stages.forEach((st,i)=>{
  const d = DATA[st];
  const t = document.createElement('div');
  t.className = 'tab'+(i===1?' active':'');
  t.style.background = i===1?d.color:'var(--card)';
  t.innerHTML = st+'<span class="n">'+d.page_count+' 页</span>';
  t.onclick = ()=>{
    document.querySelectorAll('.tab').forEach(x=>{x.classList.remove('active');x.style.background='var(--card)'});
    document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
    t.classList.add('active'); t.style.background=d.color;
    document.getElementById('p'+i).classList.add('active');
  };
  tabs.appendChild(t);
  const p = document.createElement('div');
  p.className = 'panel'+(i===1?' active':''); p.id='p'+i;
  let groupsHtml = d.groups.map((g,gi)=>{
    const routesHtml = g.routes.map(r=>{
      const apiHtml = r.api && r.api!=='待运行验证' ? '<div class="api">'+r.api+'</div>' : '';
      return '<div class="route"><span class="rt">'+esc(r.title)+'</span><span class="rp">'+esc(r.route)+'</span>'+apiHtml+'</div>';
    }).join('');
    return '<div class="gcard"><div class="ghead" onclick="tog(this)"><span class="l">'+esc(g.label)+'<small>'+esc(g.group)+'</small></span><span class="cnt">'+g.count+' 页</span></div><div class="gbody'+(gi===0?' open':'')+'">'+routesHtml+'</div></div>';
  }).join('');
  const apisHtml = d.apis.map(a=>'<span class="api">'+esc(a)+'</span>').join('');
  p.innerHTML = '<div class="hero"><h2 style="color:'+d.color+'">'+st+'</h2><div class="desc">'+esc(d.desc)+'</div>'
    +'<div class="stats"><div class="stat"><b>'+d.page_count+'</b><span>页面</span></div>'
    +'<div class="stat"><b>'+d.groups.length+'</b><span>分包/模块</span></div>'
    +'<div class="stat"><b>'+d.apis.length+'</b><span>关联接口</span></div></div></div>'
    +groupsHtml
    +'<div class="apiwrap"><h3>本阶段接口全景（'+d.apis.length+'）</h3>'+apisHtml+'</div>';
  panels.appendChild(p);
});
function tog(el){el.nextElementSibling.classList.toggle('open')}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
</script></body></html>"""

open(BASE + "/journey.html", "w", encoding="utf-8").write(html_tpl.replace("__PAYLOAD__", payload))
print("journey.html written, payload bytes", len(payload))
