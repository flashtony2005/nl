const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.evaluate(() => document.getElementById('upcoming').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const band = document.getElementById('upcoming');
    const head = band.querySelector('.dharma-head');
    const cards = band.querySelector('.dharma-cards');
    const card = band.querySelector('.dharma-card');
    const h3 = head.querySelector('h3');
    const em = head.querySelector('em');
    const txt = card.querySelector('.dharma-text');
    const th = card.querySelector('.dharma-thumb');
    const H = e => e ? Math.round(e.getBoundingClientRect().height) : null;
    const cs = getComputedStyle(head);
    return {
      band: H(band), head: H(head), cards: H(cards), card: H(card),
      headPad: cs.paddingTop + '/' + cs.paddingBottom,
      h3: H(h3), h3Scroll: h3.scrollHeight, em: H(em),
      text: H(txt), thumb: H(th),
      cardPad: getComputedStyle(card).paddingTop + '/' + getComputedStyle(card).paddingBottom,
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
