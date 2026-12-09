const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2200);
  await p.evaluate(() => { const e = document.getElementById('fahui'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 20); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'F:/project/nl/_recon/fahui_now.png' });
  const r = await p.evaluate(() => {
    const up = document.getElementById('upcoming');
    const items = [...document.querySelectorAll('.dharma-item')].map(e => ({
      tag: (e.querySelector('.tag')||{}).textContent,
      h4: (e.querySelector('h4')||{}).textContent,
      p: (e.querySelector('p')||{}).textContent?.slice(0,30),
    }));
    return {
      hasUpcoming: !!up,
      title: (up?.querySelector('.col-head h3')||{}).textContent,
      items,
      cardW: Math.round(up?.getBoundingClientRect().width || 0),
      gridW: Math.round(document.querySelector('.news-grid')?.getBoundingClientRect().width || 0),
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
