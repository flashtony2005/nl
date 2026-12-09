const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8088/?layout=classic', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  // 滚动到底触发 reveal
  await p.evaluate(async () => {
    const h = document.body.scrollHeight;
    for (let y = 0; y < h; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'F:/project/nl/_recon/full_classic.png', fullPage: true });
  const anomalies = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('body *').forEach(el => {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.position === 'absolute') {
        const r = el.getBoundingClientRect();
        const pr = (el.parentElement || document.body).getBoundingClientRect();
        // 绝对值超出父容器很多 → 可能跑出去
        if (el.clientWidth && r.top - pr.top > pr.height + 50) {
          out.push({ cls: String(el.className).slice(0,40), top: Math.round(r.top), parentH: Math.round(pr.height) });
        }
      }
    });
    const hero = document.querySelector('.hero');
    return { heroBottom: Math.round(hero.getBoundingClientRect().bottom), heroH: Math.round(hero.getBoundingClientRect().height), anomalies: out.slice(0,10) };
  });
  console.log(JSON.stringify(anomalies, null, 1));
  await b.close();
})();
