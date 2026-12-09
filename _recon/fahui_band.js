const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const band = document.getElementById('upcoming');
    if (!band) return { found: false };
    band.scrollIntoView({ block: 'center' });
    const cs = getComputedStyle(band);
    const cards = [...band.querySelectorAll('.dharma-card')].map(c => {
      const im = c.querySelector('.dharma-thumb img');
      return {
        title: (c.querySelector('h4')||{}).textContent?.slice(0,26),
        tag: (c.querySelector('.dharma-tag')||{}).textContent,
        img: im ? { src: im.getAttribute('src')?.slice(0,46), ok: im.naturalWidth>0, w: im.naturalWidth } : null,
      };
    });
    return {
      found: true,
      display: cs.display, gridCols: cs.gridTemplateColumns,
      bandW: Math.round(band.getBoundingClientRect().width),
      head: (band.querySelector('.dharma-head h3')||{}).textContent,
      cards,
      foot: (band.querySelector('.dharma-foot')||{}).innerText?.replace(/\n/g,' | '),
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: 'F:/project/nl/_recon/fahui_band.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
