const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  const out = {};
  for (const [name, url] of [
    ['分类筛选=法讯转载', 'list.html?kind=nl_article&category=01'],
    ['法会列表', 'list.html?kind=nl_event'],
    ['寺务列表', 'list.html?kind=nl_rebuild'],
  ]) {
    await p.goto('http://127.0.0.1:8088/site/' + url, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2200);
    out[name] = await p.evaluate(() => ({
      h1: document.getElementById('listTitle')?.textContent,
      count: document.getElementById('listCount')?.textContent,
      rows: document.querySelectorAll('.list-row').length,
      firstTitle: document.querySelector('.list-row h3')?.textContent?.slice(0,24),
      firstDate: document.querySelector('.list-row-date')?.textContent,
      brokenImgs: [...document.querySelectorAll('.list-row img')].filter(i=>!i.naturalWidth).length,
      emptyShown: !document.getElementById('listEmpty').hidden,
      onFilter: document.querySelector('.list-filter.is-on')?.textContent,
    }));
  }
  console.log(JSON.stringify(out, null, 1));
  // 从首页点「更多」跳转
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const href = await p.evaluate(() => document.querySelector('.news-col .col-more')?.getAttribute('href'));
  console.log('首页「更多」href:', href);
  await p.click('.news-col .col-more');
  await p.waitForTimeout(2500);
  console.log('跳转后 URL:', p.url());
  console.log('跳转后 h1:', await p.evaluate(() => document.getElementById('listTitle')?.textContent));
  // 详情页跳转
  await p.click('.list-row h3 a');
  await p.waitForTimeout(2800);
  console.log('详情页 URL:', p.url());
  console.log('详情页标题:', await p.evaluate(() => document.getElementById('articleTitle')?.textContent?.slice(0,26)));
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
