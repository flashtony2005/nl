const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8088/?layout=classic', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.screenshot({ path: 'F:/project/nl/_recon/classic_top.png' });
  const info = await p.evaluate(() => {
    const seq = [...document.querySelectorAll('header, .hero, .ticker, section')].map(e => ({
      tag: e.tagName.toLowerCase(),
      id: e.id || '',
      cls: (e.className || '').toString().slice(0, 40),
      top: Math.round(e.getBoundingClientRect().top + window.scrollY),
      h: Math.round(e.getBoundingClientRect().height),
      text: (e.innerText || '').trim().slice(0, 40).replace(/\n/g, '|'),
    }));
    return { layout: document.body.getAttribute('data-layout') || 'classic', seq };
  });
  console.log(JSON.stringify(info, null, 1));
  await b.close();
})();
