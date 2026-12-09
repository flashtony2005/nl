const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push('page: ' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8088/article.html?kind=nl_article&id=nl_article_n1796692016618e0b0f6cd', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: 'F:/project/nl/_recon/art_top.png' });
  await p.screenshot({ path: 'F:/project/nl/_recon/art_full.png', fullPage: true });
  const r = await p.evaluate(() => {
    const g = s => document.querySelector(s);
    const imgs = [...document.querySelectorAll('.prose img')].map(i => ({
      src: i.getAttribute('src'), nw: i.naturalWidth, nh: i.naturalHeight,
      w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height),
    }));
    return {
      title: (g('.article-head h1')||{}).textContent,
      crumb: (g('.crumb')||{}).textContent,
      meta: (g('.article-meta')||{}).innerText,
      bodyLen: (g('.prose')||{innerText:''}).innerText.length,
      bodyHead: (g('.prose')||{innerText:''}).innerText.slice(0,120).replace(/\n/g,'|'),
      imgs,
      docH: document.body.scrollHeight,
      hasLayoutAttr: document.body.getAttribute('data-layout'),
    };
  });
  console.log(JSON.stringify(r, null, 1));
  console.log('errors:', errs);
  await b.close();
})();
