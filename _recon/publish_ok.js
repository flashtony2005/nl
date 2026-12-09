const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('response', async r => {
    if (r.url().includes('/zb/api/v2/nl_') && r.request().method() === 'PATCH')
      console.log('PATCH ->', r.status());
  });
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const ins = await p.$$('input');
  await ins[0].fill('owner'); await ins[1].fill('demo1234');
  const h = await p.$('.cursor-grab');
  const hb = await h.boundingBox();
  await p.mouse.move(hb.x + 24, hb.y + 24); await p.mouse.down();
  for (let i = 1; i <= 25; i++) { await p.mouse.move(hb.x + 300 * i / 25, hb.y + 24); await p.waitForTimeout(20); }
  await p.mouse.up(); await p.waitForTimeout(900);
  const sb = await p.$('button[type="submit"]'); await sb.click();
  await p.waitForTimeout(3500);

  await p.goto('http://127.0.0.1:8088/admin/nl/content', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const tabs = await p.$$('.at-tab');
  for (const t of tabs) { const x = await t.textContent(); if (x && x.includes('寺务动态')) { await t.click(); break; } }
  await p.waitForTimeout(2500);

  const before = await p.evaluate(() => [...document.querySelectorAll('tbody tr')].slice(0,2).map(r => ({
    t: (r.querySelector('td')?.innerText||'').split('\n')[0].slice(0,20),
    s: r.innerText.includes('已发布') ? '已发布' : '草稿',
    b: [...r.querySelectorAll('button')].map(x=>x.innerText.trim())[0],
  })));
  console.log('切换前:', JSON.stringify(before));
  await p.screenshot({ path: 'F:/project/nl/_recon/pub_before.png' });

  const clicked = await p.evaluate(() => {
    for (const r of document.querySelectorAll('tbody tr')) {
      const btn = [...r.querySelectorAll('button')].find(x => /^(发布|撤回)$/.test(x.innerText.trim()));
      if (btn) { btn.click(); return btn.innerText.trim(); }
    }
    return null;
  });
  console.log('点击:', clicked);
  await p.waitForTimeout(3200);
  const after = await p.evaluate(() => ({
    toast: (document.querySelector('.ce-toast')||{}).innerText?.replace(/\n/g,' ') || null,
    rows: [...document.querySelectorAll('tbody tr')].slice(0,2).map(r => ({
      t: (r.querySelector('td')?.innerText||'').split('\n')[0].slice(0,20),
      s: r.innerText.includes('已发布') ? '已发布' : '草稿',
      b: [...r.querySelectorAll('button')].map(x=>x.innerText.trim())[0],
    })),
  }));
  console.log('切换后:', JSON.stringify(after, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/pub_after.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
