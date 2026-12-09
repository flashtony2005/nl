const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.evaluate(() => document.getElementById('upcoming').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    const band = document.getElementById('upcoming');
    return [...band.querySelectorAll('.dharma-card')].map(c => {
      const im = c.querySelector('.dharma-thumb img');
      const th = c.querySelector('.dharma-thumb');
      const h4 = c.querySelector('h4');
      return {
        title: h4?.textContent?.slice(0,24),
        imgOk: im ? im.naturalWidth > 0 : null,
        natural: im ? `${im.naturalWidth}x${im.naturalHeight}` : '-',
        rendered: im ? `${Math.round(im.getBoundingClientRect().width)}x${Math.round(im.getBoundingClientRect().height)}` : '-',
        thumbW: th ? Math.round(th.getBoundingClientRect().width) : '-',
        cardW: Math.round(c.getBoundingClientRect().width),
        cardH: Math.round(c.getBoundingClientRect().height),
      };
    });
  });
  console.log(JSON.stringify(r, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/fahui_band.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
