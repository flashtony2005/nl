const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const ins = await p.$$('input');
  for (const i of ins) console.log('input:', await i.getAttribute('type'), await i.getAttribute('name'), await i.getAttribute('placeholder'));
  const btns = await p.$$('button');
  for (const bt of btns) console.log('button:', (await bt.innerText()).trim().slice(0,20), await bt.getAttribute('type'));
  await p.screenshot({ path: 'F:/project/nl/_recon/login_page.png' });
  await b.close();
})();
