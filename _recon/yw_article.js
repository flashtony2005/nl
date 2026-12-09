const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8088/article.html?kind=nl_article&id=nl_article_n1796713626782a957b463', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: 'F:/project/nl/_recon/yw_top.png' });
  await p.screenshot({ path: 'F:/project/nl/_recon/yw_full.png', fullPage: true });
  const r = await p.evaluate(() => ({
    title: (document.querySelector('.article-head h1') || {}).textContent,
    meta: (document.querySelector('.article-meta') || {}).innerText,
    imgs: [...document.querySelectorAll('.prose img')].map(i => ({ ok: i.naturalWidth > 0, w: i.naturalWidth })),
    broken: [...document.querySelectorAll('.prose img')].filter(i => !i.naturalWidth).length,
    bodyLen: (document.querySelector('.prose') || { innerText: '' }).innerText.length,
    docH: document.body.scrollHeight,
  }));
  console.log(JSON.stringify(r, null, 1));
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
