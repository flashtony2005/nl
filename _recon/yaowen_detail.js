const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  for (const id of ['nl_article_n1796701983123kz80','nl_article_n1796692016618e0b0f6cd']) {
    await p.goto('http://127.0.0.1:8088/article.html?kind=nl_article&id=' + id, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({
      h1: (document.querySelector('.article-head h1') || {}).textContent,
      crumb: (document.querySelector('.crumb') || {}).textContent,
      imgs: [...document.querySelectorAll('.prose img')].map(i => i.getAttribute('src')),
      bodyLen: (document.querySelector('.prose') || {textContent:''}).textContent.trim().length,
    }));
    console.log(id, JSON.stringify(r, null, 1));
    await p.screenshot({ path: `F:/project/nl/_recon/yaowen/detail_${id.slice(-6)}.png` });
  }
  console.log('errors:', errs);
  await b.close();
})();
