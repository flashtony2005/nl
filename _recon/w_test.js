const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const w of [390, 768, 1100]) {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    await p.goto('http://127.0.0.1:8088/?layout=classic', { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const hero = document.querySelector('.hero');
      const inner = document.querySelector('.hero-inner');
      const h1 = document.querySelector('.hero h1');
      const acts = document.querySelector('.hero-actions');
      const box = e => e ? { top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height) } : null;
      return { hero: box(hero), inner: box(inner), h1: box(h1), acts: box(acts), docH: document.body.scrollHeight };
    });
    console.log(w, JSON.stringify(r));
    await p.screenshot({ path: `F:/project/nl/_recon/classic_${w}.png` });
    await p.close();
  }
  await b.close();
})();
