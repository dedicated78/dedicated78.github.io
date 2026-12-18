// QA capture: scroll-position screenshots + console errors + horizontal overflow.
// usage: node tools/shoot.js <url> <outdir> <width> <height> [label] [scale]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w, h, label = 'shot', scale = '1'] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale, hasTouch: +w < 900, isMobile: +w < 600 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const tops = await page.evaluate(() => [...document.querySelectorAll('[data-step]')].map(s => s.getBoundingClientRect().top + scrollY));
  const shots = (process.env.STEPS || '0,0.7,1,2,3,3.4,4,4.9,5,6').split(',').map(Number);
  for (const t of shots) {
    const i = Math.floor(t), f = t - i;
    const y = i < tops.length - 1 ? tops[i] + (tops[i + 1] - tops[i]) * f : tops[tops.length - 1];
    await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await page.waitForTimeout(t === 3 || t === 3.4 ? 1400 : 700);
    await page.screenshot({ path: `${out}/${label}-story-${String(t).replace('.', '_')}.png` });
  }
  for (const id of (process.env.SECS || 'products,matcher,applications,engineering,enquiry,faq').split(',')) {
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${label}-${id}.png` });
  }
  const ov = await page.evaluate(() => {
    const W = document.documentElement.clientWidth; const bad = [];
    document.querySelectorAll('body *').forEach(n => { const r = n.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !n.closest('.stage,.ftr-mark,.ex-tabs')) bad.push(n.tagName + '.' + n.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); });
    return { scrollW: document.documentElement.scrollWidth, W, bad: bad.slice(0, 15) };
  });
  console.log(JSON.stringify({ errors, overflow: ov }, null, 1));
  await browser.close();
})();
