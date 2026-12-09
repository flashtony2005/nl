const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const samples = [];
  await p.goto('http://127.0.0.1:8088/index.html#top', { waitUntil: 'commit' });
  for (const t of [0, 60, 150, 300, 600, 1000, 2000, 3000]) {
    await p.waitForTimeout(t === 0 ? 0 : t - (samples.length ? samples[samples.length-1].t : 0));
    const s = await p.evaluate(() => {
      const hero = document.querySelector('.hero');
      const h1 = document.querySelector('.hero h1');
      const acts = document.querySelector('.hero-actions');
      const r = e => e ? { top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height), op: getComputedStyle(e).opacity } : null;
      return {
        scrollY: Math.round(window.scrollY),
        hero: r(hero), h1: r(h1), acts: r(acts),
        docH: document.body.scrollHeight,
        heroText: h1 ? h1.textContent : '',
        layout: document.body.getAttribute('data-layout') || 'classic',
      };
    });
    s.t = t;
    samples.push(s);
  }
  console.log(JSON.stringify(samples, null, 1));
  await b.close();
})();
