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
  // 点第一行进入编辑
  const btn = await p.$('tbody tr button, tbody tr a');
  if (btn) await btn.click();
  await p.waitForTimeout(2200);
  const r = await p.evaluate(() => {
    const d = document.querySelector('[role="dialog"], dialog');
    if (!d) return { open: false };
    const labels = [...d.querySelectorAll('.ce-label')].map(e => e.textContent.trim());
    // 找分类下拉
    const sels = [...d.querySelectorAll('select')].map(s => ({
      value: s.value,
      opts: [...s.options].slice(0, 4).map(o => o.text),
      n: s.options.length,
    }));
    return { open: true, hasCategory: labels.some(l => /分类/.test(l)), labels, sels };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/cat_editor.png' });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
