// zen 版式逐区块截图验证
const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
const fs = require('fs');

(async () => {
  const out = 'F:/project/nl/_recon/zen2';
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:8088/?layout=zen', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));

  const sections = ['top', 'shanmen', 'fahui', 'chashan', 'jiaoguan', 'canon', 'futian', 'ketang'];
  for (const id of sections) {
    if (id === 'top') {
      await page.evaluate(() => window.scrollTo(0, 0));
    } else {
      await page.evaluate((s) => {
        const el = document.getElementById(s);
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 10);
      }, id);
    }
    // 触发 reveal
    await page.evaluate(() => window.scrollBy(0, 400));
    await page.waitForTimeout(1800);
    await page.evaluate((s) => {
      if (s === 'top') { window.scrollTo(0, 0); return; }
      const el = document.getElementById(s);
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 10);
    }, id);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${id}.png` });
  }

  // 关键元素圆角自检
  const report = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { sel, radius: cs.borderRadius, bg: cs.backgroundColor };
    };
    return {
      layout: document.body.getAttribute('data-layout'),
      items: [
        pick('.brand-mark'), pick('.btn'), pick('.hero-tag'),
        pick('.news-col'), pick('.tile'), pick('.entry-img'),
        pick('.canon'), pick('.canon .no'), pick('.merit'),
        pick('.fact'), pick('.route-item'), pick('.map-card'),
        pick('.qa-list'), pick('.tab'), pick('.cat-tag'), pick('.to-top'),
      ].filter(Boolean),
    };
  });

  // 直角残留扫描：找出 zen 作用域内 border-radius 为 0 的元素
  const square = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('body[data-layout="zen"] *').forEach(el => {
      const cs = getComputedStyle(el);
      const r = cs.borderRadius;
      if (r && r.split(' ').every(v => v === '0px' || v === '0%')) {
        const cls = (el.className && el.className.baseVal !== undefined) ? el.className.baseVal : el.className;
        if (cls) out.push(el.tagName.toLowerCase() + '.' + String(cls).split(' ')[0]);
      }
    });
    return [...new Set(out)];
  });

  console.log(JSON.stringify({ report, square, errors }, null, 2));
  await browser.close();
})();
