const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3200);
  const r = await p.evaluate(() => {
    const t = document.getElementById('heroTag');
    return {
      layout: document.body.getAttribute('data-layout'),
      tagText: t.textContent,
      tagHidden: t.hidden,
      tagVisible: t.getBoundingClientRect().height > 0,
      title: document.getElementById('heroTitle').textContent,
      sub: document.getElementById('heroSub').textContent.slice(0,26),
      cap: document.getElementById('heroCap').textContent,
      heroImg: { ok: document.getElementById('heroImg').naturalWidth>0, w: document.getElementById('heroImg').naturalWidth },
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/zen_final_hero.png' });
  await p.evaluate(() => document.getElementById('fahui').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(1800);
  await p.screenshot({ path: 'F:/project/nl/_recon/zen_final_fahui.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
