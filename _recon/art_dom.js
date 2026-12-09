const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8088/article.html?kind=nl_article&id=nl_article_n1796692016618e0b0f6cd', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const art = document.querySelector('.article');
    const dump = (el, d = 0) => {
      const out = [];
      for (const c of el.children) {
        const cs = getComputedStyle(c);
        const b = c.getBoundingClientRect();
        out.push({
          d, tag: c.tagName.toLowerCase(), cls: String(c.className).slice(0, 40),
          top: Math.round(b.top), h: Math.round(b.height),
          pos: cs.position, mh: cs.maxHeight, ov: cs.overflow,
          src: c.getAttribute && c.getAttribute('src') ? c.getAttribute('src').slice(0, 60) : undefined,
        });
        if (d < 2 && c.children.length) out.push(...dump(c, d + 1));
      }
      return out;
    };
    return { artBox: (() => { const b = art.getBoundingClientRect(); return { top: Math.round(b.top), h: Math.round(b.height) }; })(), tree: dump(art) };
  });
  console.log(JSON.stringify(r, null, 1).slice(0, 4000));
  await b.close();
})();
