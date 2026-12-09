const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  // 让 zb/api 慢 3 秒，模拟真实服务器/网络
  await p.route('**/zb/api/**', async route => {
    await new Promise(r => setTimeout(r, 3000));
    await route.continue();
  });
  p.goto('http://127.0.0.1:8088/index.html').catch(()=>{});
  const shots = [];
  let prev = 0;
  for (const t of [400, 1200, 2500, 4200, 6000]) {
    await p.waitForTimeout(t - prev); prev = t;
    const s = await p.evaluate(() => {
      const g = document.querySelector('.hero h1');
      const sec = document.getElementById('shanmen');
      return {
        scrollY: Math.round(window.scrollY),
        h1Top: g ? Math.round(g.getBoundingClientRect().top) : null,
        shanmenTop: sec ? Math.round(sec.getBoundingClientRect().top + window.scrollY) : null,
        feature: document.getElementById('yaowen')?.classList.contains('has-feature'),
        docH: document.body.scrollHeight,
      };
    });
    shots.push({ t, ...s });
    await p.screenshot({ path: `F:/project/nl/_recon/slow_${t}.png` });
  }
  console.log(JSON.stringify(shots, null, 1));
  await b.close();
})();
