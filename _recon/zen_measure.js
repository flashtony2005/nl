const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8088/?layout=zen', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const t = document.querySelector('.tile');
    const img = t.querySelector('img');
    const txt = t.querySelector('.tile-txt');
    const box = e => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), top: Math.round(r.top) }; };
    return {
      tile: box(t), img: box(img), txt: box(txt),
      txtPos: getComputedStyle(txt).position,
      imgFlex: getComputedStyle(img).flex,
      imgHeight: getComputedStyle(img).height,
      tileDisplay: getComputedStyle(t).display,
    };
  });
  console.log(JSON.stringify(r, null, 2));
  await b.close();
})();
