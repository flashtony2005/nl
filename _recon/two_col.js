const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2800);
  const r = await p.evaluate(() => {
    const cols = [...document.querySelectorAll('.news-col')].map(c => ({
      title: (c.querySelector('.col-head h3')||{}).textContent,
      en: (c.querySelector('.col-head em')||{}).textContent,
      n: c.querySelectorAll('.list li').length,
      dates: [...c.querySelectorAll('.list .date')].map(d => d.textContent),
      more: (c.querySelector('.col-more')||{}).getAttribute?.('href'),
      h: Math.round(c.getBoundingClientRect().height),
      w: Math.round(c.getBoundingClientRect().width),
    }));
    const band = document.getElementById('upcoming');
    return {
      cols,
      hasThird: !!document.getElementById('newsThird'),
      gridCols: getComputedStyle(document.querySelector('.news-grid')).gridTemplateColumns,
      band: {
        cards: band.querySelectorAll('.dharma-card').length,
        titles: [...band.querySelectorAll('.dharma-card h4')].map(h=>h.textContent.slice(0,20)),
        more: (band.querySelector('.dharma-more')||{}).getAttribute?.('href') || null,
        moreText: (band.querySelector('.dharma-more')||{}).textContent || null,
        footRight: (band.querySelector('.dharma-foot-right')||{}).innerText?.replace(/\n/g,' | '),
        imgs: [...band.querySelectorAll('img')].map(i=>i.naturalWidth>0),
      },
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.evaluate(() => document.getElementById('fahui').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(1800);
  await p.screenshot({ path: 'F:/project/nl/_recon/two_col.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
