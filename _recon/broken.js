const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  // 逐屏滚动，触发所有懒加载
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y); await new Promise(r => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(3500);
  const r = await p.evaluate(() => {
    const bad = [];
    document.querySelectorAll('img').forEach(i => {
      if (!i.naturalWidth) {
        const sec = i.closest('.section');
        bad.push({ src: i.getAttribute('src')?.slice(0,60), sec: sec?.id || '?', cls: i.className, hidden: i.offsetParent === null });
      }
    });
    return { total: document.querySelectorAll('img').length, broken: bad };
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
