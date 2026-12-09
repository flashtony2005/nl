const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 390, height: 800 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/H5/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const txt = document.body.innerText;
    return {
      hasTitle: txt.includes('南岭禅寺'),
      hasChaoshan: txt.includes('朝山礼佛'),
      hasFahui: txt.includes('法会通启'),
      firstScreen: txt.slice(0, 200).replace(/\n/g, '|'),
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/h5_home.png' });
  console.log('errors:', errs);
  await b.close();
})();
