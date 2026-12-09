const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
const fs = require('fs');
(async () => {
  const out = 'F:/project/nl/_recon/yaowen';
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  for (const layout of ['zen', 'classic', 'palace']) {
    const url = 'http://127.0.0.1:8088/' + (layout === 'zen' ? '' : '?layout=' + layout);
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2000);
    await p.evaluate(() => {
      const el = document.getElementById('yaowen');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 20);
    });
    await p.waitForTimeout(2200);
    await p.screenshot({ path: `${out}/${layout}.png` });
  }
  // 结构自检
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  const info = await p.evaluate(() => {
    const sec = document.getElementById('yaowen');
    const cards = [...document.querySelectorAll('.feature-card')];
    return {
      sectionExists: !!sec,
      hasFeature: sec ? sec.classList.contains('has-feature') : null,
      display: sec ? getComputedStyle(sec).display : null,
      order: [...document.querySelectorAll('.hero,.ticker,#yaowen,#shanmen')].map(e => e.id || e.className.split(' ')[0]),
      cards: cards.map(c => ({
        title: (c.querySelector('h3') || {}).textContent,
        date: (c.querySelector('.feature-date') || {}).textContent,
        img: !!c.querySelector('img'),
        href: c.getAttribute('href'),
        h: Math.round(c.getBoundingClientRect().height),
      })),
    };
  });
  console.log(JSON.stringify({ info, errs }, null, 2));
  await b.close();
})();
