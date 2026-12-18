// Functional checks for the deck + presenter. usage: node tools/journeys.cjs <deckURL> [presenterRel]
const { chromium } = require('playwright');
(async () => {
  const [deck] = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; const reqs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const res = []; const ok = (n, c) => { res.push([c ? 'PASS' : 'FAIL', n]); };
  await p.goto(deck); await p.waitForTimeout(1500);
  const st = () => p.evaluate(() => location.hash);
  ok('starts on slide 1', (await st()) === '#1');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  ok('ArrowRight -> #2', (await st()) === '#2');
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  ok('Space -> #3', (await st()) === '#3');
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  ok('ArrowLeft -> #2', (await st()) === '#2');
  await p.keyboard.type('6'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok('type 6 Enter -> #6', (await st()) === '#6');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000); // caption fades in over 0.6s
  ok('fragment step -> #6.1', (await st()) === '#6.1');
  ok('step reveals Houston caption', await p.evaluate(() => getComputedStyle(document.querySelector('[data-id=claims] [data-at="1"]')).opacity) > 0.5);
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  ok('back to #6 step 0', (await st()) === '#6');
  await p.keyboard.press('End'); await p.waitForTimeout(300);
  ok('End -> #15', (await st()) === '#15');
  await p.keyboard.press('Home'); await p.waitForTimeout(300);
  ok('Home -> #1', (await st()) === '#1');
  await p.keyboard.press('o'); await p.waitForTimeout(300);
  ok('overview opens', await p.isVisible('#overview'));
  await p.click('#ovList li:nth-child(9) button'); await p.waitForTimeout(400);
  ok('overview click -> #9', (await st()) === '#9' && !(await p.isVisible('#overview')));
  await p.keyboard.press('b'); await p.waitForTimeout(200);
  ok('black screen on', await p.isVisible('#black'));
  await p.keyboard.press('b'); await p.waitForTimeout(200);
  ok('black screen off', !(await p.isVisible('#black')));
  await p.keyboard.press('?'); await p.waitForTimeout(200);
  ok('help opens', await p.isVisible('#help'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('Esc closes help', !(await p.isVisible('#help')));
  // demo
  await p.evaluate(() => { location.hash = '#12'; }); await p.waitForTimeout(1200);
  await p.keyboard.press('d'); await p.waitForTimeout(1400);
  ok('D opens concept overlay', await p.isVisible('#demo'));
  const fr = p.frameLocator('#demoFrame');
  ok('concept page loaded in iframe', (await fr.locator('h1').first().textContent({ timeout: 8000 })).length > 5);
  // scroll inside concept then return
  await p.mouse.move(800, 500); await p.mouse.wheel(0, 2500); await p.waitForTimeout(800);
  const y1 = await p.evaluate(() => { try { return document.getElementById('demoFrame').contentWindow.scrollY; } catch (e) { return -1; } });
  await p.click('#demoBack'); await p.waitForTimeout(600);
  ok('Back closes overlay, stays on #12', !(await p.isVisible('#demo')) && (await st()) === '#12');
  await p.keyboard.press('d'); await p.waitForTimeout(1400);
  const y2 = await p.evaluate(() => { try { return document.getElementById('demoFrame').contentWindow.scrollY; } catch (e) { return -1; } });
  ok('concept keeps scroll position on reopen (' + y1 + '/' + y2 + ')', y1 === y2);
  await p.click('#demoBack'); await p.waitForTimeout(500);
  // presenter
  const [pres] = await Promise.all([ctx.waitForEvent('page'), p.keyboard.press('p')]);
  await pres.waitForLoadState(); await pres.waitForTimeout(1500);
  ok('presenter shows current slide notes', /concept, not a proposal/i.test(await pres.textContent('#notes h1')));
  await pres.keyboard.press('ArrowRight'); await pres.waitForTimeout(600);
  ok('presenter → advances audience to #13', (await st()) === '#13');
  ok('presenter notes follow', /independent audit/i.test(await pres.textContent('#notes h1')));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600);
  ok('audience → updates presenter', /after the audit/i.test(await pres.textContent('#notes h1')));
  const pvsrc = await pres.getAttribute('#pvCur', 'src');
  ok('presenter preview uses ?preview (' + pvsrc + ')', /\?preview/.test(pvsrc));
  // privacy: audience page must not contain notes text
  const html = await p.content();
  ok('no private note text in audience DOM', !/Careful|1,500|retainer anchor|credit/i.test(html));
  ok('no console/page errors ' + JSON.stringify(errs), errs.length === 0);
  res.forEach(r => console.log(r[0], r[1]));
  console.log(res.filter(r => r[0] === 'PASS').length + '/' + res.length + ' passed');
  await b.close();
})();
