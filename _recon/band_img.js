const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.evaluate(() => document.getElementById('upcoming').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(3000);
  console.log(JSON.stringify(await p.evaluate(() => ({
    imgs: [...document.querySelectorAll('#upcoming img')].map(i=>({ok:i.naturalWidth>0,n:i.naturalWidth})),
    bandH: Math.round(document.getElementById('upcoming').getBoundingClientRect().height),
    cardH: Math.round(document.querySelector('.dharma-card').getBoundingClientRect().height),
  }))));
  await p.evaluate(() => document.getElementById('fahui').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'F:/project/nl/_recon/two_col.png' });
  await b.close();
})();
