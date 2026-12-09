const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2200);
  const r = await p.evaluate(() => {
    const tags = [...document.querySelectorAll('.cat-tag')].map(e => e.textContent);
    const feature = [...document.querySelectorAll('.feature-card')].map(c => ({
      t: (c.querySelector('h3')||{}).textContent,
      tag: (c.querySelector('.cat-tag')||{}).textContent || null,
    }));
    return { tagCount: tags.length, tags: [...new Set(tags)], feature };
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
