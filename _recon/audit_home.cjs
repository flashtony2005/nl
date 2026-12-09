// 全面核查：首页每个区块是否真从后台取数 + 破图/报错 + 接口与路由
// 用法: node _recon/audit_home.cjs  （在 rust/admin 目录下执行以解析 playwright）
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8088';
const API = BASE + '/zb/api/v2';

(async () => {
  const out = { api: {}, home: {}, admin: {}, issues: [] };

  // 1) 接口层：每个栏目的已发布条数
  const kinds = ['nl_temple', 'nl_hall', 'nl_teaching', 'nl_practice', 'nl_patriarch',
    'nl_canon', 'nl_merit', 'nl_event', 'nl_article', 'nl_rebuild', 'nl_faq',
    'nl_route', 'home_slot'];
  for (const k of kinds) {
    const r = await fetch(`${API}/${k}?limit=50`);
    const j = await r.json();
    const n = (j.data || []).length;
    out.api[k] = { status: r.status, count: n };
    if (n === 0) out.issues.push(`栏目 ${k} 无已发布内容`);
  }

  // 2) 页面层：区块来源、破图、控制台错误
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  p.on('requestfailed', r => errs.push('reqfail: ' + r.url()));
  await p.goto(BASE + '/site/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);

  out.home = await p.evaluate(() => {
    const src = sel => { const n = document.querySelector(sel); return n ? n.getAttribute('data-src') : null; };
    return {
      heroTitle: (document.querySelector('#heroTitle') || {}).textContent,
      ticker: ((document.querySelector('#tickerText') || {}).textContent || '').slice(0, 40),
      sources: {
        '主视觉(hero)': src('.hero'),
        '快讯(ticker)': src('.ticker'),
        '山门(about)': src('#aboutIntro'),
        '法讯(fahui)': src('#fahui'),
        '殿堂(halls)': src('#chashan'),
        '教观/行门/法脉': src('#jiaoguan'),
        '经论(canon)': src('#canon'),
        '福田(merit)': src('#futian'),
        '客堂(ketang)': src('#ketang'),
        '问答(qaBlock)': src('#qaBlock'),
        '朝山路线(routeRow)': src('#routeRow')
      },
      counts: {
        hallTiles: document.querySelectorAll('#halls .tile').length,
        newsItems: document.querySelectorAll('#fahui .list li').length,
        pillars: document.querySelectorAll('#pillars .entry').length,
        canons: document.querySelectorAll('#canons .canon').length,
        merits: document.querySelectorAll('#meritList .merit').length,
        qa: document.querySelectorAll('#qaBlock .qa').length,
        routes: document.querySelectorAll('#routeRow .route-item').length,
        visitRows: document.querySelectorAll('#visitTable tr').length
      },
      brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)
    };
  });

  // 3) 后台：新路由与页签数
  await p.goto(BASE + '/nl/content', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  out.admin.newRouteStatus = (await (await fetch(BASE + '/nl/content')).text()).length > 0 ? 200 : 0;
  out.admin.title = await p.title();

  await b.close();

  // 结论
  const missingSrc = Object.entries(out.home.sources).filter(([k, v]) => !v).map(([k]) => k);
  if (missingSrc.length) out.issues.push('以下区块未标记后台来源：' + missingSrc.join('、'));
  if (out.home.brokenImages.length) out.issues.push('破图 ' + out.home.brokenImages.length + ' 张');
  if (errs.length) out.issues.push('页面报错 ' + errs.length + ' 条');
  out.errors = errs.slice(0, 6);

  console.log(JSON.stringify(out, null, 1));
})();
