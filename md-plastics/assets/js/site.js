/* MD Plastics homepage concept — interactions & scroll narrative. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  root.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = RM.matches;
  RM.addEventListener?.('change', e => { reduced = e.matches; requestTick(); });
  const SVGNS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  // keyframe track: [[t, v], ...] with smoothstep easing between keys
  const kf = (t, keys) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return lerp(v0, v1, smooth(t, t0, t1)); }
    }
    return keys[keys.length - 1][1];
  };
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  /* ---------------- external links open in a new tab (demo convenience) ---------------- */
  $$('a[href^="https://mdplastics.com"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- header ---------------- */
  const hdr = $('[data-hdr]');
  const darkSecs = $$('.story, .apps, .enq, .ftr');
  let secRanges = [];
  const measureSecs = () => { secRanges = darkSecs.map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; }); };
  const updHdr = () => {
    const y = scrollY + 36;
    const dark = secRanges.some(([a, b]) => y >= a && y < b);
    hdr.classList.toggle('light', !dark);
    hdr.classList.toggle('solid', scrollY > 24);
  };

  // mega menu
  const megaBtn = $('.nav-btn'), mega = $('#mega');
  const setMega = open => {
    megaBtn.setAttribute('aria-expanded', open); mega.hidden = !open; mega.classList.toggle('open', open);
  };
  megaBtn.addEventListener('click', () => setMega(megaBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => { if (!e.target.closest('.has-mega')) setMega(false); });
  mega.addEventListener('click', e => { if (e.target.closest('a')) setMega(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!mega.hidden) { setMega(false); megaBtn.focus(); } if (!mnav.hidden) setMnav(false); } });
  // mobile nav
  const burger = $('.burger'), mnav = $('#mnav');
  const setMnav = open => { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); mnav.hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', () => setMnav(burger.getAttribute('aria-expanded') !== 'true'));
  mnav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; setMnav(false); if (a.dataset.family) selectFamily(a.dataset.family); });

  // demo pill
  const demoB = $('.demo-b'), demoP = $('#demo-p');
  demoB.addEventListener('click', () => { const o = demoB.getAttribute('aria-expanded') !== 'true'; demoB.setAttribute('aria-expanded', o); demoP.hidden = !o; });

  /* ---------------- story: build SVG parts ---------------- */
  const story = $('[data-story]');
  const svg = $('[data-machine]');
  const q = s => $(s, svg);
  const G = {
    cam: q('[data-cam]'), asm: q('[data-assembly]'), hopper: q('[data-hopper]'), feed: q('[data-feed]'), barrel: q('[data-barrel]'),
    skin: q('[data-skin]'), cut: q('[data-cutline]'), meltg: q('[data-meltg]'), screw: q('[data-screw]'), flights: q('[data-flights]'),
    nrv: q('[data-nrv]'), ring: q('[data-ring]'), cap: q('[data-cap]'), nozzle: q('[data-nozzle]'), poppet: q('[data-poppet]'),
    sensor: q('[data-sensor]'), cable: q('[data-cable]'), sglow: q('[data-sglow]'), notes: q('[data-notes]'), plabels: q('[data-plabels]'),
    specks: q('[data-specks]'), purge: q('[data-purge]'), am: q('[data-am]'), layers: q('[data-layers]'), pellets: q('[data-pellets]'), heaters: q('[data-heaters]')
  };
  // flights: slanted lands at 60-unit pitch, clipped to the screw length
  for (let x = 342; x <= 1210; x += 60) el('path', { d: `M${x} 318 h9 l18 64 h-9 z` }, G.flights);
  // heater bands
  [388, 524, 660, 796, 932].forEach(x => {
    el('rect', { x, y: 292, width: 92, height: 116, rx: 4, fill: 'url(#gHeater)' }, G.heaters);
    for (let i = 1; i < 6; i++) el('rect', { x: x + i * 15.3, y: 292, width: 1.2, height: 116, fill: '#4b5552', opacity: .7 }, G.heaters);
    el('rect', { x: x + 34, y: 280, width: 24, height: 14, rx: 2, fill: '#2a3130' }, G.heaters);
  });
  // pellets in hopper
  for (let i = 0; i < 34; i++) {
    const c = el('circle', { cx: 1036 + Math.random() * 128, cy: 130 + Math.random() * 30, r: 3.6 + Math.random() * 1.8, fill: i % 5 ? '#c9d0cc' : '#8f9a95', class: 'pel' }, G.pellets);
    c.style.setProperty('--d', (1.6 + Math.random() * 1.6).toFixed(2) + 's');
    c.style.setProperty('--dl', (-Math.random() * 3).toFixed(2) + 's');
  }
  // contamination specks in the melt
  const specks = [];
  for (let i = 0; i < 46; i++) { const x = 360 + Math.random() * 760; specks.push([el('circle', { cx: x, cy: 326 + Math.random() * 48, r: 2.4 + Math.random() * 2.6, opacity: 0 }, G.specks), x]); }
  const pfront = el('text', { class: 'pfront', y: 312, 'text-anchor': 'middle' }, G.plabels.parentNode); pfront.textContent = 'PURGE FRONT';
  pfront.setAttribute('style', 'font:500 13px var(--m);letter-spacing:.12em;fill:#e9efe9');
  // melt flow indicators around the check ring + shot leaving the nozzle
  const flowA = el('path', { d: 'M430 326 H340', class: 'flow' }, G.nrv), flowB = el('path', { d: 'M430 374 H340', class: 'flow' }, G.nrv);
  const shot = el('path', { d: 'M112 350 H40', class: 'flow shot' }, G.nozzle);
  // process labels
  const [plRec, plInj, plNz] = $$('text', G.plabels);
  plRec.textContent = 'RECOVERY — CHECK RING OPEN'; plInj.textContent = 'INJECTION — CHECK RING SEATED';
  plRec.setAttribute('x', 340); plInj.setAttribute('x', 340); plRec.setAttribute('y', 446); plInj.setAttribute('y', 446);
  plNz.setAttribute('x', 110); plNz.setAttribute('y', 304);
  // printed layers for the additive state
  const layers = [];
  for (let i = 0; i < 7; i++) layers.push(el('rect', { x: 400 + i * 14, y: 602 - i * 10, width: 480 - i * 28, height: 9, rx: 4.5, opacity: 0, fill: i > 4 ? '#ffae5e' : i > 2 ? '#ff8a3d' : '#c96a33' }, G.layers));
  const notes = Object.fromEntries($$('[data-note]', svg).map(n => [n.dataset.note, n]));

  const css = document.createElement('style');
  css.textContent = `.machine .pel{animation:fall var(--d) linear var(--dl) infinite;animation-play-state:paused}.machine.feeding .pel{animation-play-state:running}@keyframes fall{from{transform:translateY(0)}to{transform:translateY(150px)}}.flow{fill:none;stroke:#ffc37a;stroke-width:2.4;stroke-dasharray:6 8;stroke-linecap:round;animation:flow .7s linear infinite;opacity:0}.flow.shot{stroke:#ff9a3c;stroke-width:5}@keyframes flow{to{stroke-dashoffset:-28}}`;
  document.head.appendChild(css);

  /* ---------------- story: state ---------------- */
  const render = $('[data-render]'), scan = $('[data-scan]'), art = $('[data-art]'), hud = $('[data-hud]'), trace = $('[data-trace]');
  const capEl = $('[data-cap]'), numEl = $('[data-num]'), grid = $('[data-grid]'), railFill = $('[data-railfill]');
  const steps = $$('[data-step]');
  let stepTops = [], storyEnd = 0;
  const measureStory = () => {
    stepTops = steps.map(s => s.getBoundingClientRect().top + scrollY);
    const r = story.getBoundingClientRect(); storyEnd = r.bottom + scrollY;
  };
  const progress = () => {
    const y = scrollY; const n = stepTops.length;
    if (y <= stepTops[0]) return 0;
    for (let i = 0; i < n - 1; i++) if (y < stepTops[i + 1]) return i + (y - stepTops[i]) / (stepTops[i + 1] - stepTops[i]);
    return n - 1 + clamp((y - stepTops[n - 1]) / innerHeight, 0, 1) * .6;
  };
  let phase = 0, last = performance.now(), clock = 0, px = 0, py = 0, tpx = 0, tpy = 0, activeStep = -1;
  const set = (n, k, v) => n.setAttribute(k, v);
  const op = (n, v) => { n.style.opacity = v.toFixed(3); };

  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    let t = progress();
    if (reduced) t = Math.round(t);
    // pointer parallax (hero)
    px = lerp(px, tpx, .06); py = lerp(py, tpy, .06);

    /* hero render -> blueprint wipe */
    const wipe = reduced ? (t >= 1 ? 100 : 0) : kf(t, [[.42, 0], [.92, 100]]);
    const rOp = kf(t, [[0, 1], [.9, 1], [1, 0]]);
    render.style.opacity = rOp;
    capEl.style.opacity = kf(t, [[0, 1], [.35, 0]]);
    render.style.clipPath = `inset(-10% -10% -10% ${wipe}%)`;
    render.style.transform = `translate3d(${px * 14}px, ${py * 10 - t * 30}px, 0) rotate(${px * -1.2}deg) scale(${1 + t * .06})`;
    scan.style.opacity = wipe > 0 && wipe < 100 ? 1 : 0;
    scan.style.setProperty('--scan', wipe + '%');
    svg.style.opacity = wipe > 0 ? 1 : 0;
    svg.style.clipPath = wipe < 100 ? `inset(-10% ${100 - wipe}% -10% -10%)` : 'none';

    /* camera */
    const cs = kf(t, [[0, .92], [.95, .9], [1.9, .96], [2.45, .96], [2.95, 2.1], [3.5, 2.1], [3.95, 2.0], [4.35, 2.0], [4.8, 1.02], [5.35, 1.02], [5.85, .56]]);
    const cx = kf(t, [[0, 670], [.95, 640], [1.9, 676], [2.45, 676], [2.95, 300], [3.5, 300], [3.95, 255], [4.35, 255], [4.8, 676], [5.35, 676], [5.85, 660]]);
    const cy = kf(t, [[0, 350], [.95, 368], [1.9, 350], [2.45, 350], [2.95, 352], [3.5, 352], [3.95, 322], [4.35, 322], [4.8, 352], [5.35, 352], [5.85, 22]]);
    set(G.cam, 'transform', `translate(640 350) scale(${cs.toFixed(4)}) translate(${-cx.toFixed(2)} ${-cy.toFixed(2)})`);

    /* assembly orientation: hero diagonal -> flat -> vertical print head */
    const rot = kf(t, [[.4, -21], [1.05, 0], [5.35, 0], [5.85, -90]]);
    const lift = kf(t, [[5.35, 0], [5.85, -380]]);
    const amOn = smooth(t, 5.6, 5.9);
    const sway = reduced ? 0 : Math.sin(clock * 1.4) * 80 * amOn;
    set(G.asm, 'transform', `translate(${sway.toFixed(2)} ${lift.toFixed(2)}) rotate(${rot.toFixed(3)} 670 350)`);
    op(G.am, amOn);
    layers.forEach((l, i) => op(l, smooth(t, 5.7 + i * .06, 5.78 + i * .06)));

    /* exploded view */
    const e = kf(t, [[.6, 0], [.95, 1], [1.45, 1], [1.9, 0]]);
    set(G.nozzle, 'transform', `translate(${-150 * e} 0)`);
    set(G.sensor, 'transform', `translate(${-150 * e} ${-40 * e})`);
    set(G.cap, 'transform', `translate(${-95 * e} 0)`);
    set(G.barrel, 'transform', `translate(${60 * e} 0)`);
    set(G.feed, 'transform', `translate(${90 * e} 0)`);
    set(G.hopper, 'transform', `translate(${90 * e} ${-40 * e})`);
    const notesOp = kf(t, [[.82, 0], [.98, 1], [1.4, 1], [1.62, 0]]);
    op(G.notes, notesOp);
    set(notes.nozzle, 'transform', `translate(${230 - 150 * e} 316)`);
    set(notes.sensor, 'transform', `translate(${206 - 150 * e} ${286 - 40 * e})`);
    set(notes.nrv, 'transform', `translate(${380 - 50 * e} 322)`);
    set(notes.barrel, 'transform', `translate(${720 + 60 * e} 280)`);
    set(notes.screw, 'transform', `translate(${760 - 20 * e} ${362 + 120 * e})`);

    /* cutaway + melt */
    const cut = kf(t, [[1.6, 0], [2.05, 1]]);
    op(G.skin, 1 - cut * .86); op(G.cut, cut);
    op(G.meltg, kf(t, [[1.75, 0], [2.15, 1]]));

    /* deliver cycle: recovery <-> injection, time based while the step is in view */
    const dOn = smooth(t, 2.55, 2.9) * (1 - smooth(t, 3.45, 3.75));
    let inj = 0;
    if (dOn > 0) {
      const c = reduced ? .65 : (clock % 3.6) / 3.6;
      inj = smooth(c, .46, .54) - smooth(c, .84, .92);
    }
    const injK = inj * dOn;
    const scrX = -20 * e - 9 * injK;
    set(G.screw, 'transform', `translate(${scrX} ${120 * e})`);
    set(G.nrv, 'transform', `translate(${-50 * e - 9 * injK} 0)`);
    set(G.ring, 'x', (362 + 10 * injK).toFixed(2));
    op(G.plabels, dOn);
    op(plRec, 1 - inj); op(plInj, inj);
    plNz.textContent = inj > .5 ? 'NOZZLE OPEN' : 'NOZZLE SHUT · NO DROOL';
    op(flowA, dOn * (1 - inj)); op(flowB, dOn * (1 - inj)); op(shot, dOn * inj);
    op(G.poppet, dOn * (1 - inj));

    /* screw rotation */
    let spd = kf(t, [[1.7, 0], [2.1, 70], [2.6, 70], [2.9, 0], [4.45, 0], [4.7, 90], [5.4, 90], [5.8, 50]]);
    spd += dOn * (1 - inj) * 70;
    if (!reduced) phase = (phase + dt * spd) % 60;
    set(G.flights, 'transform', `translate(${(-phase).toFixed(2)} 0)`);
    svg.classList.toggle('feeding', !reduced && (spd > 5));

    /* monitor */
    const mOn = kf(t, [[3.55, 0], [3.85, 1], [4.35, 1], [4.6, 0]]);
    op(G.sglow, mOn * (.65 + .35 * Math.sin(clock * 3))); op(G.cable, mOn);
    hud.style.opacity = mOn; hud.style.transform = `translateY(${(1 - mOn) * 12}px)`;
    trace.style.setProperty('--trace', kf(t, [[3.65, 420], [4.2, 0]]));

    /* purge */
    const sv = kf(t, [[4.35, 0], [4.65, 1]]);
    const front = kf(t, [[4.75, 1160], [5.3, 300]]);
    specks.forEach(([n, x]) => op(n, x > front ? 0 : sv));
    set(G.purge, 'x', front.toFixed(1));
    set(pfront, 'x', (front + 60).toFixed(1)); op(pfront, kf(t, [[4.72, 0], [4.82, 1], [5.25, 1], [5.4, 0]]));
    op(G.purge, kf(t, [[4.7, 0], [4.8, 1], [5.4, 1], [5.6, 0]]));

    /* stage chrome */
    const s = clamp(Math.round(t), 0, 6);
    if (s !== activeStep) {
      activeStep = s; numEl.textContent = String(s).padStart(2, '0');
      steps.forEach((st, i) => st.classList.toggle('on', i === s));
    }
    grid.style.setProperty('--gy', (-(t * 46) % 88).toFixed(1) + 'px');
    numEl.style.setProperty('--ny', (-t * 18).toFixed(1) + 'px');
    railFill.style.setProperty('--rail', (t / 6).toFixed(4));
  }

  /* ---------------- render loop (runs only while the story is on screen) ---------------- */
  let storyVisible = true, raf = 0;
  const loop = now => { raf = 0; draw(now); if (storyVisible && !reduced) raf = requestAnimationFrame(loop); };
  function requestTick() { if (!raf) raf = requestAnimationFrame(loop); }
  new IntersectionObserver(([en]) => { storyVisible = en.isIntersecting; if (storyVisible) { last = performance.now(); requestTick(); } }).observe(story);
  addEventListener('scroll', () => { updHdr(); if (storyVisible) requestTick(); }, { passive: true });
  if (matchMedia('(pointer:fine)').matches) story.addEventListener('pointermove', e => { tpx = e.clientX / innerWidth * 2 - 1; tpy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const remeasure = () => { measureStory(); measureSecs(); updHdr(); requestTick(); };
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  document.fonts?.ready.then(remeasure);
  remeasure();

  /* ---------------- product explorer ---------------- */
  const ex = $('[data-explorer]'), pv = $('[data-preview]');
  const tabs = $$('[role=tab]', ex);
  const famName = { prep: 'Better Melt Preparation', delivery: 'Better Melt Delivery', monitor: 'Better Melt Monitoring', purge: 'Better Melt Purging', systems: 'Better Melt Systems' };
  const vt = fn => (document.startViewTransition && !reduced) ? document.startViewTransition(fn) : fn();
  let curCard = null;
  function fillPreview(card) {
    const img = $('img', card), name = $('h4', card).textContent, fam = card.closest('.ex-panel').id.replace('fam-', '');
    pv.innerHTML = `<div class="pv-art"><span class="pv-tag">${famName[fam]}</span><img class="pv-img" src="${img.dataset.full}" alt="${img.alt}" width="800" height="800" decoding="async"></div>
      <div class="pv-c"><p class="pv-name">${name}</p><p class="pv-s">${$('.pc-s', card).textContent}</p>
      <dl class="pv-d">${$('.pc-d', card).innerHTML}</dl>
      <div class="pv-a"><a class="btn" href="${$('.pc-l', card).href}" target="_blank" rel="noopener">Product details</a><a class="btn btn-ghost" href="#enquiry" data-ask-product="${name.replace(/[™"]/g, '')}">Request information</a></div></div>`;
  }
  function selectCard(card, animate = true) {
    if (card === curCard) return;
    const thumb = $('img', card), pvImg = $('.pv-img', pv);
    const go = () => {
      $$('.pc.on', ex).forEach(c => { c.classList.remove('on'); $('.pc-sel', c).setAttribute('aria-pressed', 'false'); });
      card.classList.add('on'); $('.pc-sel', card).setAttribute('aria-pressed', 'true');
      if (thumb) thumb.style.viewTransitionName = '';
      fillPreview(card); curCard = card;
    };
    if (animate && document.startViewTransition && !reduced) {
      // shared element: the clicked thumbnail morphs into the preview photo
      if (pvImg) pvImg.style.viewTransitionName = 'none';
      if (thumb) thumb.style.viewTransitionName = 'pv-img';
      document.startViewTransition(go);
    } else go();
  }
  $$('.pc', ex).forEach(card => {
    const b = document.createElement('button');
    b.className = 'pc-sel'; b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', 'Show ' + $('h4', card).textContent);
    b.addEventListener('click', () => { selectCard(card); if (innerWidth <= 800) pv.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); });
    card.prepend(b);
  });
  function selectFamily(fam, focus = false, animate = true) {
    const tab = tabs.find(t => t.dataset.fam === fam); if (!tab) return;
    const swap = () => {
      tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      $$('.ex-panel', ex).forEach(p => p.classList.toggle('on', p.id === 'fam-' + fam));
      curCard = null;
      const first = $('#fam-' + fam + ' .pc');
      $$('.pc.on', ex).forEach(c => c.classList.remove('on'));
      first.classList.add('on'); $('.pc-sel', first).setAttribute('aria-pressed', 'true'); fillPreview(first); curCard = first;
    };
    animate ? vt(swap) : swap();
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectFamily(t.dataset.fam));
    t.addEventListener('keydown', e => {
      const k = e.key; let j = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') j = 0; if (k === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectFamily(tabs[j].dataset.fam, true); }
    });
  });
  selectFamily('prep', false, false);

  /* ---------------- symptom matcher ---------------- */
  const mt = $('[data-matcher]'), mtOut = $('.mt-out-in', mt), mtAsk = $('[data-mt-ask]', mt);
  const items = $$('.mt-item', mt);
  let curSym = '';
  function pick(item, anim = true) {
    items.forEach(i => { const on = i === item; i.classList.toggle('on', on); $('.mt-q', i).setAttribute('aria-expanded', on); });
    const q = $('.mt-q', item).cloneNode(true); $('.mono', q).remove();
    curSym = q.textContent.trim();
    mtOut.innerHTML = `<p class="mt-sym">Symptom ${$('.mt-q .mono', item).textContent}</p><p class="mt-t">${curSym}</p>${$('.mt-a', item).innerHTML}`;
    if (anim) { mtOut.classList.remove('swap'); void mtOut.offsetWidth; mtOut.classList.add('swap'); }
  }
  items.forEach(i => $('.mt-q', i).addEventListener('click', () => pick(i)));
  pick(items[0], false);
  mtAsk.addEventListener('click', () => prefill({ type: 'review', issue: curSym }));

  /* ---------------- enquiry form (demo only, never submits) ---------------- */
  const fm = $('[data-form]'), fss = $$('[data-fs]', fm), stepLis = $$('.fm-steps li', fm), done = $('[data-done]', fm), err = $('[data-err]', fm);
  let fstep = 1;
  const showStep = n => {
    fstep = n;
    fss.forEach(f => f.classList.toggle('on', +f.dataset.fs === n));
    stepLis.forEach((li, i) => { li.classList.toggle('on', i + 1 === n); li.classList.toggle('done', i + 1 < n); });
  };
  const validate = n => {
    const fields = $$('[required]', fss[n - 1]); let ok = true;
    fields.forEach(f => { const bad = !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)); f.setAttribute('aria-invalid', bad); if (bad) ok = false; });
    err.hidden = ok; if (!ok) { err.textContent = 'Please complete the highlighted fields.'; fields.find(f => f.getAttribute('aria-invalid') === 'true')?.focus(); }
    return ok;
  };
  fm.addEventListener('click', e => {
    if (e.target.closest('[data-next]')) { if (validate(fstep)) { showStep(fstep + 1); $('legend', fss[fstep - 1]).scrollIntoView({ block: 'nearest' }); } }
    if (e.target.closest('[data-back]')) showStep(fstep - 1);
    if (e.target.closest('[data-reset]')) { fm.reset(); done.hidden = true; $('.fm-top', fm).hidden = false; showStep(1); }
  });
  fm.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(3)) return;
    fss.forEach(f => f.classList.remove('on')); $('.fm-top', fm).hidden = true; done.hidden = false; done.focus();
  });
  function prefill({ type, product, issue }) {
    if (type) { const r = $(`input[name=type][value=${type}]`, fm); if (r) r.checked = true; }
    if (product) { const sel = $('[data-product]', fm); const o = Array.from(sel.options).find(o => o.text.replace(/™/g, '') === product); if (o) sel.value = o.value || o.text; }
    if (issue) $('[data-issue]', fm).value = issue + ' — ';
    done.hidden = true; $('.fm-top', fm).hidden = false; showStep(1);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-ask-product]'); if (a) prefill({ type: 'quote', product: a.dataset.askProduct });
    const s = e.target.closest('[data-prefill-type]'); if (s) prefill({ type: s.dataset.prefillType, product: s.dataset.prefillType === 'sample' ? 'Barrel Blitz Universal Purging Compound' : '' });
  });

  /* ---------------- section header reveals ---------------- */
  const io = new IntersectionObserver(ens => ens.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.sec-h, .ledger').forEach(n => { n.classList.add('rv'); io.observe(n); });
})();
