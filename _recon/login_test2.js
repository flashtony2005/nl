const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  p.on('response', async r => {
    if (r.url().includes('/api/auth/login')) {
      console.log('login resp:', r.status(), (await r.text()).slice(0, 200));
    }
  });
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  const ins = await p.$$('input');
  await ins[0].fill('owner');
  await ins[1].fill('demo1234');
  // 点「登录」提交按钮
  const submit = await p.$('button[type="submit"]');
  await submit.click();
  await p.waitForTimeout(3500);
  console.log('URL:', p.url());
  const st = await p.evaluate(() => ({
    token: localStorage.getItem('auth_token')?.slice(0,20) ?? null,
    store: localStorage.getItem('auth-store')?.slice(0,80) ?? null,
  }));
  console.log('storage:', JSON.stringify(st));
  await b.close();
})();
