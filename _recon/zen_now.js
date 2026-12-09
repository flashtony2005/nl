const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  await p.screenshot({ path: 'F:/project/nl/_recon/zen_hero.png' });
  const r = await p.evaluate(() => {
    const sec = document.querySelector('.sec-head');
    const cn = sec.querySelector('.cn');
    const col = document.querySelector('.news-col');
    const ch = col.querySelector('.col-head');
    const h3 = ch.querySelector('h3');
    const em = ch.querySelector('em');
    const B = e => e ? { w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) } : null;
    return {
      layout: document.body.getAttribute('data-layout'),
      secHead: B(sec), secCn: B(cn), secCnText: cn.textContent,
      secEn: B(sec.querySelector('.en')), secMore: B(sec.querySelector('.more')),
      secNote: B(document.querySelector('.sec-note')),
      col: B(col), colHead: B(ch), colH3: B(h3), colH3Text: h3.textContent, colEm: B(em),
      colEmText: em.textContent,
      listFirst: B(col.querySelector('.list li')),
      listPad: getComputedStyle(col.querySelector('.list')).padding,
      colPad: getComputedStyle(col).padding,
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.evaluate(() => document.getElementById('fahui').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(1800);
  await p.screenshot({ path: 'F:/project/nl/_recon/zen_fahui.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
