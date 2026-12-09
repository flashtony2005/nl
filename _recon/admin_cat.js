const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));

  // 登录
  await p.goto('http://127.0.0.1:8088/admin/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const inputs = await p.$$('input');
  if (inputs.length >= 2) {
    await inputs[0].fill('owner');
    await inputs[1].fill('demo1234');
  }
  await p.keyboard.press('Enter');
  await p.waitForTimeout(3000);
  console.log('登录后URL:', p.url());

  // 分类页
  await p.goto('http://127.0.0.1:8088/admin/nl/categories', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const catPage = await p.evaluate(() => ({
    tabs: [...document.querySelectorAll('.at-tab')].map(t => t.textContent.trim().replace(/\s+/g,' ')),
    rows: document.querySelectorAll('tbody tr').length,
    h1: (document.querySelector('h1') || {}).textContent,
  }));
  console.log('分类页:', JSON.stringify(catPage, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/admin_categories.png' });

  // 内容页 → 打开一条编辑弹窗，看有没有分类控件
  await p.goto('http://127.0.0.1:8088/admin/nl/content', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const contentPage = await p.evaluate(() => ({
    tabs: [...document.querySelectorAll('.at-tab')].map(t => t.textContent.trim().replace(/\s+/g,' ')).slice(0,12),
    rows: document.querySelectorAll('tbody tr').length,
  }));
  console.log('内容页:', JSON.stringify(contentPage, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/admin_content.png' });

  // 点第一行的编辑
  const editBtn = await p.$('tbody tr button, tbody tr a');
  if (editBtn) {
    await editBtn.click();
    await p.waitForTimeout(1800);
    const dlg = await p.evaluate(() => {
      const d = document.querySelector('[role="dialog"], .ce-dialog, dialog');
      if (!d) return { open: false };
      const labels = [...d.querySelectorAll('.ce-label')].map(e => e.textContent.trim());
      return { open: true, fieldCount: labels.length, hasCategory: labels.some(l => /分类/.test(l)), labels: labels.slice(0, 25) };
    });
    console.log('编辑弹窗:', JSON.stringify(dlg, null, 1));
    await p.screenshot({ path: 'F:/project/nl/_recon/admin_editor.png' });
  } else {
    console.log('未找到编辑按钮');
  }
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
