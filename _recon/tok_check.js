const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  const ins = await p.$$('input');
  console.log('输入框数:', ins.length, await Promise.all(ins.map(i => i.getAttribute('type'))));
  if (ins.length >= 2) { await ins[0].fill('owner'); await ins[1].fill('demo1234'); }
  await p.keyboard.press('Enter');
  await p.waitForTimeout(3000);
  console.log('URL:', p.url());
  const tok = await p.evaluate(() => localStorage.getItem('auth_token'));
  console.log('token 前缀:', tok ? tok.slice(0, 24) + '...' : '❌ 无 token');
  await b.close();
})();
