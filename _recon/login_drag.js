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

  // 滑块：找到可拖动的手柄
  const handle = await p.$('.slider-handle, .drag-handle, [class*="slider"] button, [class*="handle"]');
  if (handle) {
    const box = await handle.boundingBox();
    const track = await p.evaluate(() => {
      const t = document.querySelector('[class*="slider"], [class*="captcha"]');
      const r = t ? t.getBoundingClientRect() : null;
      return r ? { x: r.x, y: r.y, w: r.width } : null;
    });
    console.log('handle box:', box, 'track:', track);
    if (box) {
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await p.mouse.down();
      const targetX = track ? track.x + track.w - 8 : box.x + 260;
      for (let i = 1; i <= 22; i++) {
        await p.mouse.move(box.x + (targetX - box.x) * i / 22, box.y + box.height / 2);
        await p.waitForTimeout(18);
      }
      await p.mouse.up();
      await p.waitForTimeout(1200);
    }
  } else {
    console.log('未找到滑块手柄');
  }
  await p.waitForTimeout(600);
  const submit = await p.$('button[type="submit"]');
  const enabled = submit ? await submit.isEnabled() : false;
  console.log('提交按钮可用:', enabled);
  if (enabled) await submit.click();
  await p.waitForTimeout(3500);
  console.log('URL:', p.url());
  console.log('token:', await p.evaluate(() => localStorage.getItem('auth_token')?.slice(0, 18) ?? '❌'));
  await p.screenshot({ path: 'F:/project/nl/_recon/after_login.png' });
  console.log('errors:', errs);
  await b.close();
})();
