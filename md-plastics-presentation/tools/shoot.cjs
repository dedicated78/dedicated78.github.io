// Screenshot every slide/step. usage: node tools/shoot.cjs <baseURL> <outdir> [scale] [mode]
const { chromium } = require('playwright');
(async () => {
  const [base, out, scale = '1', mode = 'static'] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: +scale });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(base + (mode ? '?' + mode : '') + '#1');
  await p.waitForTimeout(800);
  const list = await p.evaluate(() => [...document.querySelectorAll('.slide')].map(s => [s.dataset.id, +(s.dataset.steps || 0)]));
  let n = 0;
  for (let i = 0; i < list.length; i++) for (let st = 0; st <= list[i][1]; st++) {
    await p.evaluate(h => { location.hash = h; }, '#' + (i + 1) + (st ? '.' + st : ''));
    await p.waitForTimeout(mode === 'static' ? 700 : 4200);
    const f = `${out}/${String(i + 1).padStart(2, '0')}${st ? '-' + st : ''}-${list[i][0]}.png`;
    await p.screenshot({ path: f }); n++;
  }
  console.log('shots', n, 'errors', JSON.stringify(errs));
  await b.close();
})();
