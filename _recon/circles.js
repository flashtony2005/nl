const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const out = {};
    ['jiaoguan','futian','canon'].forEach(id => {
      const s = document.getElementById(id);
      if (!s) return;
      out[id] = {
        html: s.innerHTML.length,
        imgs: [...s.querySelectorAll('img')].map(i=>({src:i.getAttribute('src')?.slice(0,44), ok:i.naturalWidth>0, w:i.naturalWidth})),
        circleLike: [...s.querySelectorAll('[class*="circle"],[class*="moon"],[class*="window"]')].map(e=>e.className).slice(0,6),
      };
    });
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
