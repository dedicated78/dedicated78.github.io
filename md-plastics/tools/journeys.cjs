// Buyer-journey checks. usage: node tools/journeys.cjs <url> <outdir>
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const [url, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const requests = [];
  p.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:')) requests.push(r.url()); });
  await p.goto(url, { waitUntil: 'networkidle' });

  // 1. mega menu
  await p.click('.nav-btn');
  ok(await p.isVisible('#mega'), 'mega menu opens');
  await p.screenshot({ path: out + '/j-mega.png' });
  await p.keyboard.press('Escape');
  ok(!(await p.isVisible('#mega')), 'mega menu closes on Escape');

  // 2. explorer: family tab + product selection morph
  await p.locator('#products').scrollIntoViewIfNeeded();
  await p.click('#tab-delivery');
  await p.waitForTimeout(700);
  ok((await p.textContent('.pv-name')).includes('Non-Return'), 'Delivery tab shows MDP NRV in preview');
  await p.click('#fam-delivery .pc[data-id=minishut] .pc-sel');
  await p.waitForTimeout(700);
  ok((await p.textContent('.pv-name')).includes('Mini-Shut'), 'product click updates preview');
  await p.focus('#tab-delivery'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(600);
  ok(await p.getAttribute('#tab-monitor', 'aria-selected') === 'true', 'arrow keys move between family tabs');
  await p.evaluate(() => document.getElementById('products').scrollIntoView({ behavior: 'instant' }));
  await p.waitForTimeout(500);
  await p.screenshot({ path: out + '/j-explorer-monitor.png' });
  // request information -> prefills form
  await p.click('#tab-systems'); await p.waitForTimeout(600);
  await p.click('.pv-a [data-ask-product]');
  await p.waitForTimeout(900);
  ok((await p.$eval('[data-product]', s => s.value)).includes('Inject-EX'), 'Request information prefills product in form');

  // 3. matcher
  await p.evaluate(() => document.getElementById('matcher').scrollIntoView({ behavior: 'instant' }));
  await p.click('[data-sym=specks] .mt-q');
  await p.waitForTimeout(700);
  ok((await p.textContent('.mt-out-in')).includes('Barrel Blitz'), 'symptom D shows purging compounds');
  await p.screenshot({ path: out + '/j-matcher.png' });
  await p.click('[data-mt-ask]');
  await p.waitForTimeout(800);
  ok((await p.$eval('[data-issue]', t => t.value)).includes('Black specks'), 'Ask an engineer prefills symptom');

  // 4. form progression + validation + demo success (no network)
  const before = requests.length;
  await p.click('[data-fs="1"] [data-next]');
  await p.click('[data-fs="2"] [data-next]');
  await p.click('[data-fs="3"] button[type=submit]');
  ok(await p.isVisible('[data-err]'), 'empty contact step shows validation error');
  await p.fill('input[name=name]', 'Test Engineer'); await p.fill('input[name=company]', 'Test Molding');
  await p.fill('input[name=email]', 'not-an-email');
  await p.click('[data-fs="3"] button[type=submit]');
  ok(await p.getAttribute('input[name=email]', 'aria-invalid') === 'true', 'invalid email rejected');
  await p.fill('input[name=email]', 'engineer@example.com');
  await p.click('[data-fs="3"] button[type=submit]');
  await p.waitForTimeout(600);
  ok(await p.isVisible('[data-done]'), 'demo success state shown');
  await p.screenshot({ path: out + '/j-form-done.png' });
  ok(requests.length === before, 'form sent no network requests');

  // 5. FAQ
  await p.click('.qa details:nth-child(3) summary');
  ok(await p.$eval('.qa details:nth-child(3)', d => d.open), 'FAQ item opens');

  // 6. headings & SEO basics
  const seo = await p.evaluate(() => ({
    h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()),
    title: document.title, desc: document.querySelector('meta[name=description]').content,
    robots: document.querySelector('meta[name=robots]').content,
    imgsNoAlt: [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length,
    h2: document.querySelectorAll('h2').length,
    ld: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].length,
    links: [...document.querySelectorAll('a[href^="https://mdplastics.com"]')].length
  }));
  ok(seo.h1.length === 1, 'single H1: ' + seo.h1[0]);
  ok(seo.title.length <= 65, `title ${seo.title.length} chars`);
  ok(seo.desc.length >= 120 && seo.desc.length <= 160, `meta description ${seo.desc.length} chars`);
  ok(seo.robots.includes('noindex'), 'demo is noindex');
  ok(seo.imgsNoAlt === 0, 'every img has alt');
  console.log('  h2 count', seo.h2, '| JSON-LD nodes', seo.ld, '| internal product/category links', seo.links);
  ok(errs.length === 0, 'no console errors ' + errs.join(' | '));
  ok(requests.filter(u => !u.includes('mdplastics.com')).length === 0, 'no third-party requests: ' + requests.join(','));
  await p.close();

  // 7. mobile menu
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(url, { waitUntil: 'networkidle' });
  await m.click('.burger');
  ok(await m.isVisible('#mnav'), 'mobile menu opens');
  await m.screenshot({ path: out + '/j-mobile-menu.png' });
  await m.click('#mnav a[data-family=purge]');
  await m.waitForTimeout(1200);
  ok(await m.getAttribute('#tab-purge', 'aria-selected') === 'true', 'mobile menu family link selects Purging');
  const tiny = await m.evaluate(() => [...document.querySelectorAll('a,button,summary,input,select')].filter(n => { const r = n.getBoundingClientRect(); return r.width && r.height && r.height < 32 && getComputedStyle(n).visibility !== 'hidden' && !n.closest('.ftr-n,.lg-r,.plinks') && n.offsetParent; }).map(n => n.textContent.trim().slice(0, 30) + ' ' + Math.round(n.getBoundingClientRect().height)));
  console.log('  small touch targets:', tiny.slice(0, 12));
  await m.close();

  // 8. reduced motion
  const r = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await r.goto(url, { waitUntil: 'networkidle' });
  const tops = await r.evaluate(() => [...document.querySelectorAll('[data-step]')].map(s => s.getBoundingClientRect().top + scrollY));
  await r.evaluate(y => scrollTo(0, y), tops[2] + 200); await r.waitForTimeout(400);
  await r.screenshot({ path: out + '/j-reduced-2.png' });
  ok(await r.$eval('[data-machine]', s => getComputedStyle(s).opacity === '1'), 'reduced motion: diagram shown in discrete state');
  await r.close();

  // 9. no-JS
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const n = await ctx.newPage();
  await n.goto(url, { waitUntil: 'networkidle' });
  const vis = await n.evaluate(() => [...document.querySelectorAll('.pc')].filter(c => c.offsetParent).length);
  ok(vis === 17, `no-JS: all ${vis} product cards visible`);
  await n.evaluate(() => document.getElementById('products').scrollIntoView());
  await n.screenshot({ path: out + '/j-nojs-products.png' });
  await b.close();
})();
