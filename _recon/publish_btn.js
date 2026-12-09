const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const ins = await p.$$('input');
  if (ins.length >= 2) { await ins[0].fill('owner'); await ins[1].fill('demo1234'); }
  await p.keyboard.press('Enter');
  await p.waitForTimeout(3000);
  await p.goto('http://127.0.0.1:8088/admin/nl/content', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  // 切到寺务动态
  const tabs = await p.$$('.at-tab');
  for (const t of tabs) {
    const txt = await t.textContent();
    if (txt && txt.includes('寺务动态')) { await t.click(); break; }
  }
  await p.waitForTimeout(2500);
  const before = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('tbody tr')];
    return rows.slice(0, 3).map(r => ({
      title: (r.querySelector('td')?.innerText || '').split('\n')[0].slice(0, 22),
      status: r.innerText.includes('已发布') ? '已发布' : '草稿',
      btns: [...r.querySelectorAll('button')].map(b => b.innerText.trim()),
    }));
  });
  console.log('列表行:', JSON.stringify(before, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/publish_list.png' });

  // 点第一行的 发布/撤回
  const clicked = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('tbody tr')];
    for (const r of rows) {
      const btn = [...r.querySelectorAll('button')].find(b => /^(发布|撤回)$/.test(b.innerText.trim()));
      if (btn) { btn.click(); return btn.innerText.trim(); }
    }
    return null;
  });
  console.log('点了:', clicked);
  await p.waitForTimeout(3000);
  const after = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('tbody tr')];
    return {
      toast: (document.querySelector('.ce-toast') || {}).innerText || null,
      rows: rows.slice(0, 3).map(r => ({
        title: (r.querySelector('td')?.innerText || '').split('\n')[0].slice(0, 22),
        status: r.innerText.includes('已发布') ? '已发布' : '草稿',
      })),
    };
  });
  console.log('切换后:', JSON.stringify(after, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/publish_after.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
