const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8088/site/list.html?kind=nl_article', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('.list-row')];
    return {
      title: document.title,
      h1: (document.getElementById('listTitle')||{}).textContent,
      count: (document.getElementById('listCount')||{}).textContent,
      nRows: rows.length,
      rows: rows.map(r => ({
        t: (r.querySelector('h3')||{}).textContent?.slice(0,26),
        d: (r.querySelector('.list-row-date')||{}).textContent,
        img: (()=>{const i=r.querySelector('img'); return i?{ok:i.naturalWidth>0,src:i.getAttribute('src')?.slice(0,40)}:null;})(),
      })),
      filters: [...document.querySelectorAll('.list-filter')].map(f => f.textContent + (f.classList.contains('is-on')?'*':'')),
      moreVisible: !document.getElementById('listMoreWrap').hidden,
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/list_page.png', fullPage: true });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
