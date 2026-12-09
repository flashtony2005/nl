const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.click('.dharma-more');
  await p.waitForTimeout(2500);
  console.log('跳转 URL:', p.url());
  console.log('列表 h1:', await p.evaluate(() => document.getElementById('listTitle')?.textContent));
  console.log('列表条数:', await p.evaluate(() => document.querySelectorAll('.list-row').length));
  console.log('首条:', await p.evaluate(() => document.querySelector('.list-row h3')?.textContent?.slice(0,24)));

  // 移动端
  const m = await b.newPage({ viewport: { width: 390, height: 844 } });
  m.on('pageerror', e => errs.push('mobile: ' + e));
  await m.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await m.waitForTimeout(2500);
  const mr = await m.evaluate(() => {
    const g = document.querySelector('.news-grid');
    const band = document.getElementById('upcoming');
    return {
      gridCols: getComputedStyle(g).gridTemplateColumns,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      bandCols: getComputedStyle(band).gridTemplateColumns,
      cardCols: getComputedStyle(band.querySelector('.dharma-cards')).gridTemplateColumns,
    };
  });
  console.log('移动端:', JSON.stringify(mr));
  await m.evaluate(() => document.getElementById('fahui').scrollIntoView({ block: 'start' }));
  await m.waitForTimeout(1800);
  await m.screenshot({ path: 'F:/project/nl/_recon/mobile_fahui.png', fullPage: false });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
