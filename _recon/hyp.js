const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8088/index.html#top', { waitUntil: 'commit' });
  const out = [];
  for (let i = 0; i < 8; i++) {
    const s = await p.evaluate(() => {
      const h = document.querySelector('.hero');
      const t = document.querySelector('.hero h1');
      return {
        layout: document.body.getAttribute('data-layout') || 'classic',
        heroH: h ? Math.round(h.getBoundingClientRect().height) : 0,
        titleTop: t ? Math.round(t.getBoundingClientRect().top) : 0,
      };
    });
    out.push(s);
    await p.waitForTimeout(120);
  }
  console.log(JSON.stringify(out));
  await b.close();
})();
