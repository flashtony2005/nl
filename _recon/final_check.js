const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  for (const [name, url] of [['classic','http://127.0.0.1:8088/'], ['zen','http://127.0.0.1:8088/?layout=zen'], ['palace','http://127.0.0.1:8088/?layout=palace']]) {
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2200);
    await p.evaluate(() => { const e = document.getElementById('yaowen'); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 20); });
    await p.waitForTimeout(1600);
    await p.screenshot({ path: `F:/project/nl/_recon/final_${name}.png` });
    const r = await p.evaluate(() => ({
      cards: [...document.querySelectorAll('.feature-card h3')].map(e => e.textContent.slice(0,20)),
      cardH: [...document.querySelectorAll('.feature-card')].map(e => Math.round(e.getBoundingClientRect().height)),
      imgs: [...document.querySelectorAll('.feature-card img')].map(i => ({ nw: i.naturalWidth, ok: i.naturalWidth > 0 })),
    }));
    console.log(name, JSON.stringify(r));
  }
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
