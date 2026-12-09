const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(0,70)); });
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('jiaoguan').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(3500);
  const r = await p.evaluate(() => {
    const s = document.getElementById('jiaoguan');
    return [...s.querySelectorAll('img')].map(i => {
      const cs = getComputedStyle(i);
      const box = i.getBoundingClientRect();
      return {
        src: i.getAttribute('src')?.slice(0,44),
        ok: i.naturalWidth > 0, nw: i.naturalWidth,
        rendered: `${Math.round(box.width)}x${Math.round(box.height)}`,
        display: cs.display, opacity: cs.opacity, visibility: cs.visibility,
        clip: cs.clipPath, mask: cs.webkitMaskImage?.slice(0,40),
        borderRadius: cs.borderRadius,
        parentCls: i.parentElement?.className,
      };
    });
  });
  console.log(JSON.stringify(r, null, 1));
  console.log('HTTP 错误:', errs.length ? errs : 'none');
  await p.screenshot({ path: 'F:/project/nl/_recon/jiaoguan.png' });
  await b.close();
})();
