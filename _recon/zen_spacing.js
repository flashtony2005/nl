const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    const secs = [...document.querySelectorAll('.section')];
    const out = [];
    for (let i = 0; i < secs.length - 1; i++) {
      const a = secs[i].getBoundingClientRect(), c = secs[i+1].getBoundingClientRect();
      out.push({ from: secs[i].id, to: secs[i+1].id, gap: Math.round(c.top - a.bottom) });
    }
    return {
      layout: document.body.getAttribute('data-layout'),
      sectionPad: getComputedStyle(secs[0]).paddingTop,
      gaps: out,
      totalH: document.body.scrollHeight,
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.evaluate(() => document.getElementById('fahui').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(1800);
  await p.screenshot({ path: 'F:/project/nl/_recon/zen_final_fahui.png' });
  // 整页缩略图看全局疏密
  await p.screenshot({ path: 'F:/project/nl/_recon/zen_full.png', fullPage: true });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
