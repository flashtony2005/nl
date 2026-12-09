const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const [w, h] of [[1440, 600], [1366, 500], [1920, 700]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
    await p.waitForTimeout(1800);
    const r = await p.evaluate(() => {
      const q = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
      return { hero: q('.hero'), h1: q('.hero h1'), acts: q('.hero-actions'), vh: window.innerHeight };
    });
    console.log(`${w}x${h}`, JSON.stringify(r));
    await p.screenshot({ path: `F:/project/nl/_recon/vp_${w}x${h}.png` });
    await p.close();
  }
  await b.close();
})();
