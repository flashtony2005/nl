const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  // 限速：模拟真实网络下 CSS/JS 的到达顺序
  await p.route('**/*', async route => {
    const u = route.request().url();
    if (u.endsWith('.js') || u.endsWith('.css')) {
      await new Promise(r => setTimeout(r, 200));
    }
    await route.continue();
  });
  const shots = [80, 250, 500, 900, 1600, 2600];
  p.goto('http://127.0.0.1:8088/index.html#top').catch(()=>{});
  let prev = 0;
  for (const t of shots) {
    await p.waitForTimeout(t - prev); prev = t;
    try {
      await p.screenshot({ path: `F:/project/nl/_recon/jump_${t}.png` });
    } catch {}
  }
  const info = await p.evaluate(() => ({
    scrollY: Math.round(window.scrollY),
    heroTop: Math.round((document.querySelector('.hero')||{getBoundingClientRect:()=>({top:0})}).getBoundingClientRect().top),
    titleTop: Math.round((document.querySelector('.hero h1')||{getBoundingClientRect:()=>({top:0})}).getBoundingClientRect().top),
  }));
  console.log(JSON.stringify(info));
  await b.close();
})();
