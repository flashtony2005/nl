const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const ins = await p.$$('input');
  await ins[0].fill('owner');
  await ins[1].fill('demo1234');

  const handle = await p.$('.cursor-grab');
  if (!handle) { console.log('❌ 未找到手柄'); await b.close(); return; }
  const box = await handle.boundingBox();
  console.log('手柄位置:', box);
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down();
  // 分步拖到最右：maxPos = 320 - 48 = 272
  for (let i = 1; i <= 25; i++) {
    await p.mouse.move(box.x + (300 * i) / 25, box.y + box.height / 2);
    await p.waitForTimeout(20);
  }
  await p.mouse.up();
  await p.waitForTimeout(1200);

  const ok = await p.evaluate(() => document.body.innerText.includes('验证通过'));
  console.log('滑块验证通过:', ok);
  const submit = await p.$('button[type="submit"]');
  console.log('提交按钮可用:', submit ? await submit.isEnabled() : false);
  if (submit && await submit.isEnabled()) await submit.click();
  await p.waitForTimeout(3500);
  console.log('URL:', p.url());
  console.log('token:', (await p.evaluate(() => localStorage.getItem('auth_token')))?.slice(0, 18) ?? '❌');
  console.log('errors:', errs);
  await b.close();
})();
