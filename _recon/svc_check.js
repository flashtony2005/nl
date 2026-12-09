const { chromium } = require('F:/project/nl/rust/admin/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push('page: ' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

  // 官网
  await p.goto('http://127.0.0.1:8088/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  const site = await p.evaluate(() => ({
    layout: document.body.getAttribute('data-layout') || 'classic',
    feature: document.querySelectorAll('.feature-card').length,
    featureTitles: [...document.querySelectorAll('.feature-card h3')].map(e => e.textContent),
    brand: (document.querySelector('.brand-text strong') || {}).textContent,
  }));
  console.log('官网:', JSON.stringify(site, null, 1));

  // 后台
  await p.goto('http://127.0.0.1:8088/admin/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const admin = await p.evaluate(() => ({
    url: location.pathname,
    title: document.title,
    hasForm: !!document.querySelector('input[type="password"]'),
    bodyText: document.body.innerText.slice(0, 60).replace(/\n/g, ' '),
  }));
  console.log('后台:', JSON.stringify(admin, null, 1));
  await p.screenshot({ path: 'F:/project/nl/_recon/svc_admin.png' });

  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
