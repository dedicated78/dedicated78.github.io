// PDF fallback of the deck (raster, one page per slide/step) + private playbook PDFs.
// usage: node tools/pdf.cjs <deckBaseURL> <presentationRootDir>
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
(async () => {
  const [base, root] = process.argv.slice(2);
  const tmp = fs.mkdtempSync('/tmp/claude-0/s/813844786297/scratchpad/pdf-');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.25 });
  for (const [page, name] of [[base, 'MD-Plastics-Presentation.pdf'], [base.replace(/index\.html$/, 'proposal.html'), 'MD-Plastics-Independent-Audit-Proposal.pdf']]) {
  await p.goto(page + '?preview#1'); await p.waitForTimeout(1200);
  const list = await p.evaluate(() => [...document.querySelectorAll('.slide')].map(s => +(s.dataset.steps || 0)));
  const shots = [];
  for (let i = 0; i < list.length; i++) for (let st = 0; st <= list[i]; st++) {
    await p.evaluate(h => { location.hash = h; }, '#' + (i + 1) + (st ? '.' + st : ''));
    await p.waitForTimeout(900);
    const f = path.join(tmp, name + String(shots.length).padStart(2, '0') + '.jpg');
    await p.screenshot({ path: f, type: 'jpeg', quality: 88 }); shots.push(f);
  }
  const out = path.join(root, 'dist', name);
  execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
ims=[Image.open(f).convert('RGB') for f in sys.argv[2:]]
ims[0].save(sys.argv[1], save_all=True, append_images=ims[1:], resolution=180)
`, out, ...shots]);
  console.log('pdf', out, shots.length, 'pages');
  }
  const priv = path.join(root, 'private');
  if (fs.existsSync(priv)) {
    fs.mkdirSync(path.join(root, 'dist', 'private'), { recursive: true });
    for (const [src, name] of [['playbook.html', 'MD-Plastics-PRIVATE-Meeting-Playbook.pdf'], ['discovery-checklist.html', 'MD-Plastics-PRIVATE-Discovery-Checklist.pdf']]) {
      const q = await b.newPage();
      await q.goto('file://' + path.join(priv, src)); await q.waitForTimeout(500);
      const o = path.join(root, 'dist', 'private', name);
      await q.pdf({ path: o, format: 'Letter', printBackground: true, preferCSSPageSize: true });
      console.log('private pdf', o);
    }
  }
  await b.close();
})();
