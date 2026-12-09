const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8088/index.html#top', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: 'F:/project/nl/_recon/url_index_top.png' });
  const r = await p.evaluate(() => ({
    layout: document.body.getAttribute('data-layout'),
    scrollY: Math.round(window.scrollY),
    hash: location.hash,
    hero: (() => { const e = document.querySelector('.hero'); const b = e.getBoundingClientRect(); return { top: Math.round(b.top), h: Math.round(b.height) }; })(),
    h1: (() => { const e = document.querySelector('.hero h1'); return { text: e.textContent, top: Math.round(e.getBoundingClientRect().top) }; })(),
    sub: (document.querySelector('.hero p.sub') || {}).textContent,
    sections: [...document.querySelectorAll('header, .hero, .ticker, section')].map(e => e.id || e.className.split(' ')[0]).slice(0, 6),
  }));
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
