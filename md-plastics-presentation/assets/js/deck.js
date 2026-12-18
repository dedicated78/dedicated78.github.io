/* MD Plastics — independent website review deck engine. No dependencies. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var PREVIEW = Q.has('preview');
  var STATIC = PREVIEW || Q.has('static');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var stage = $('#stage'), unit = $('#unit'), cellsEl = $('#cells');
  var slides = $$('.slide');
  var N = slides.length;
  var cur = -1, step = 0;
  var EV = 'assets/ev/';
  function asset(p) { return (window.MDP_ASSETS && window.MDP_ASSETS[p]) || p; }
  if (STATIC) document.documentElement.classList.add('static');
  if (PREVIEW) document.documentElement.classList.add('preview');

  /* ---------- stage scaling ---------- */
  var K = 1;
  function fit() {
    K = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.setProperty('--k', K);
  }
  addEventListener('resize', fit); fit();

  /* ---------- build the plasticating unit ---------- */
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var HX = [388, 524, 660, 796, 932];
  var heaters = $('.u-heaters', unit), bands = $('.u-bands', unit), flights = $('.u-flights', unit), pellets = $('.u-pellets', unit);
  HX.forEach(function (x) {
    el('rect', { x: x, y: 292, width: 92, height: 116, rx: 4, fill: 'url(#gHeater)', 'class': 'h' }, heaters);
    for (var r = 1; r < 4; r++) el('line', { x1: x + r * 23, y1: 296, x2: x + r * 23, y2: 404, 'class': 'rib' }, heaters);
    el('rect', { x: x + 36, y: 280, width: 20, height: 14, rx: 2, fill: '#2a302e' }, heaters);
    el('rect', { x: x - 4, y: 286, width: 100, height: 128, rx: 8 }, bands);
  });
  for (var fx = 342; fx < 1220; fx += 60) el('path', { d: 'M' + fx + ' 318h16l-12 64h-16z' }, flights);
  var rnd = mulberry(7);
  for (var p = 0; p < 30; p++) {
    var c = el('circle', { cx: (1032 + rnd() * 136).toFixed(1), cy: (120 + rnd() * 150).toFixed(1), r: (5 + rnd() * 2.5).toFixed(1), fill: rnd() > .82 ? '#c5d84a' : '#dfe3dc' }, pellets);
    c.style.setProperty('--d', (2.6 + rnd() * 1.6).toFixed(2) + 's');
    c.style.setProperty('--dl', (-rnd() * 4).toFixed(2) + 's');
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- unit states (stage px; unit is a 1280×700 drawing) ---------- */
  var UNIT = {
    title: { x: 820, y: 250, w: 1120, r: -13 },
    agenda: { x: 230, y: 230, w: 1500, cls: 'bands', lit: 5 },
    business: { x: 900, y: 40, w: 980, cls: 'x notes' },
    journey: { x: 240, y: 182, w: 1600, flip: true, cls: 'cut melt' },
    roadmap: { x: 230, y: 230, w: 1500, cls: 'bands bands4', lit: 4 },
    close: { x: 800, y: 260, w: 1150, r: -9 }
  };
  var lastUnit = { x: 1500, y: 260, w: 1100, r: -13 };
  function unitTransform(u, dy) {
    var s = u.w / 1280, tx = u.flip ? u.x + u.w : u.x;
    return 'translate(' + tx + 'px,' + (u.y + (dy || 0)) + 'px) rotate(' + (u.r || 0) + 'deg) scale(' + (u.flip ? -s : s) + ',' + s + ')';
  }
  function U2S(u, ux, uy) { // unit coords -> stage coords (no rotation states only)
    var s = u.w / 1280;
    return [u.flip ? u.x + u.w - ux * s : u.x + ux * s, u.y + uy * s];
  }
  var meltTimer;
  function applyUnit(id) {
    var u = UNIT[id];
    var cls = 'layer unitwrap';
    clearTimeout(meltTimer);
    if (!u) {
      unit.className = cls + ' idle';
      unit.style.opacity = 0;
      unit.style.transform = unitTransform(lastUnit, 50);
      return;
    }
    unit.className = cls + ' ' + (u.cls || '');
    unit.style.opacity = 1;
    unit.style.transform = unitTransform(u);
    lastUnit = u;
    // bands
    $$('rect', bands).forEach(function (b, i) {
      b.classList.remove('lit');
      b.style.transitionDelay = STATIC ? '0s' : (0.9 + i * 0.12) + 's';
      if (u.lit && i < u.lit) b.classList.add('lit');
    });
    // melt front
    if (/melt/.test(u.cls || '')) {
      unit.style.setProperty('--mft', '0s');
      unit.style.setProperty('--mf', STATIC ? 1 : 0);
      if (!STATIC) {
        void unit.offsetWidth;
        meltTimer = setTimeout(function () {
          unit.style.setProperty('--mft', MELT_D / 1000 + 's');
          unit.style.setProperty('--mf', 1);
        }, 900);
      }
    } else {
      unit.style.setProperty('--mf', 1);
    }
  }
  var MELT_D = 2400;

  /* ---------- browser frames (evidence screenshots) ---------- */
  var FR = {
    strengths: [{ A: { img: 'home', url: 'mdplastics.com', cx: 1440, cy: 560, s: .58, ry: -14 } }],
    claims: [
      { A: { img: 'meltiq-product', url: 'mdplastics.com/product/melt-iq-system', cx: 520, cy: 590, s: .55, ry: 9, marks: [{ x: 760, y: 400, w: 520, h: 300, t: 'Injection molding · quality control' }] },
        B: { img: 'meltiq-feeds', url: 'mdplastics.com/feeds/service/meltiq', cx: 1400, cy: 590, s: .55, ry: -9, marks: [{ x: 90, y: 250, w: 600, h: 290, t: 'Extrusion · software' }] } },
      { A: { img: 'houston', url: 'mdplastics.com/feeds/service/houston-injection-molding-screws', cx: 520, cy: 590, s: .55, ry: 9, marks: [{ x: 90, y: 230, w: 620, h: 350, t: 'Houston · Gulf Coast' }] },
        B: { img: 'china', url: 'mdplastics.com/feeds/category/china-single-bimetallic-screw-barrel', cx: 1400, cy: 590, s: .55, ry: -9, marks: [{ x: 90, y: 190, w: 620, h: 200, t: '“from China Manufacturers”' }, { x: 95, y: 515, w: 600, h: 40, t: '“Manufactured in the USA”', below: true }] } }
    ],
    sitemap: [{ A: { img: 'notfound', url: 'mdplastics.com/product/temp-sense-dynisco-style', cx: 1530, cy: 520, s: .42, ry: -12 } }],
    enquiry: [{ A: { img: 'quote', url: 'mdplastics.com · Get a quote', cx: 1340, cy: 560, s: .66, ry: -10, marks: [{ x: 476, y: 503, w: 488, h: 50, t: 'Pre-selected: MDP Non-Return Valve' }] } }],
    concept: [{ A: { img: 'home', then: 'concept', url: 'mdplastics.com', thenUrl: 'Concept homepage · exploratory', cx: 1300, cy: 545, s: .7, ry: -12 } }]
  };
  var FULL = { cx: 960, cy: 629, s: 1920 / 1440, ry: 0 };
  function Frame(node) {
    this.n = node; this.imgs = $$('.fr-view img', node); this.url = $('.fr-url', node); this.marks = $('.fr-marks', node);
    this.front = 0; this.src = ''; this.last = { cx: 960, cy: 600, s: .4, ry: 0 }; this.t = null;
  }
  Frame.prototype.set = function (st) {
    var self = this;
    clearTimeout(this.t);
    if (!st) {
      var l = this.last;
      this.n.style.opacity = 0;
      this.n.style.transform = ftx(l.cx, l.cy + 40, l.s * .94, l.ry);
      this.marks.innerHTML = '';
      return;
    }
    this.last = st;
    this.n.style.opacity = 1;
    this.n.style.transform = ftx(st.cx, st.cy, st.s, st.ry);
    this.show(st.img, st.url);
    this.marks.innerHTML = '';
    (st.marks || []).forEach(function (m, i) {
      var d = document.createElement('div');
      d.className = 'mark';
      d.style.cssText = 'left:' + m.x + 'px;top:' + m.y + 'px;width:' + m.w + 'px;height:' + m.h + 'px;--md:' + (STATIC ? 0 : 1 + i * .5) + 's';
      var b = document.createElement('b'); b.textContent = m.t;
      if (m.below) b.style.cssText = 'top:auto;bottom:-50px';
      d.appendChild(b); self.marks.appendChild(d);
    });
    if (st.then) {
      var go = function () { self.show(st.then, st.thenUrl); };
      if (STATIC) go(); else this.t = setTimeout(go, 1700);
    }
  };
  Frame.prototype.show = function (img, url) {
    var src = asset(EV + img + '.webp');
    this.url.textContent = url || '';
    if (src === this.src) return;
    this.src = src;
    var back = this.imgs[1 - this.front], front = this.imgs[this.front], self = this;
    var swap = function () { back.style.opacity = 1; front.style.opacity = 0; self.front = 1 - self.front; };
    back.style.opacity = 0;
    back.onload = swap;
    back.src = src;
    if (back.complete && back.naturalWidth) swap();
  };
  Frame.prototype.zoom = function (st) { this.n.style.transform = ftx(st.cx, st.cy, st.s, st.ry); };
  function ftx(cx, cy, s, ry) {
    return 'translate(' + (cx - 720) + 'px,' + (cy - 472) + 'px) rotateY(' + (ry || 0) + 'deg) scale(' + s + ')';
  }
  var frameA = new Frame($('#frameA')), frameB = new Frame($('#frameB'));
  frameA.imgs[1].style.opacity = 0; frameB.imgs[1].style.opacity = 0;
  function applyFrames(id, st) {
    var list = FR[id], f = list ? list[Math.min(st, list.length - 1)] : null;
    frameA.set(f && f.A); frameB.set(f && f.B);
  }

  /* ---------- waffle: 169 sitemap pages ---------- */
  var TYPES = [];
  function pushN(t, n) { for (var i = 0; i < n; i++) TYPES.push(t); }
  pushN('core', 27); pushN('cat', 97); pushN('svc', 24); pushN('blog', 20); pushN('hub', 1);
  var STATUS = [];
  for (var si = 0; si < 27; si++) STATUS.push(si < 19 ? 'core' : si < 23 ? 'redir' : 'dead');
  var cells = TYPES.map(function (t, i) {
    var d = document.createElement('i');
    d.className = 'cell c-' + t;
    d.style.setProperty('--d', 0);
    cellsEl.appendChild(d);
    return d;
  });
  function place(d, x, y, sz, o, delay) {
    d.style.width = d.style.height = sz + 'px';
    d.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    d.style.opacity = o;
    d.style.setProperty('--d', STATIC ? 0 : delay);
  }
  function applyCells(id) {
    if (id === 'halves') {
      var core = 0, feed = 0;
      cells.forEach(function (d, i) {
        d.className = 'cell c-' + TYPES[i];
        if (TYPES[i] === 'core') {
          place(d, 120 + (core % 9) * 40, 610 + Math.floor(core / 9) * 40, 32, 1, 300 + core * 14); core++;
        } else {
          place(d, 800 + (feed % 18) * 40, 610 + Math.floor(feed / 18) * 40, 32, 1, 600 + feed * 7); feed++;
        }
      });
    } else if (id === 'sitemap') {
      var k = 0;
      cells.forEach(function (d, i) {
        if (TYPES[i] === 'core') {
          d.className = 'cell c-' + STATUS[k];
          place(d, 120 + (k % 9) * 66, 440 + Math.floor(k / 9) * 66, 56, 1, 200 + k * 22); k++;
        } else {
          place(d, 2000 + (i % 7) * 30, 300 + (i * 37) % 600, 32, 0, (i % 40) * 6);
        }
      });
    } else {
      cells.forEach(function (d, i) {
        var t = d.style.transform || 'translate(960px,700px)';
        d.style.opacity = 0;
        d.style.setProperty('--d', (i % 30) * 4);
        if (!/scale/.test(t)) d.style.transform = t + ' scale(.3)';
      });
    }
  }

  /* ---------- per-slide builders ---------- */
  function leaders(svg, list, u, count) {
    if (!svg || !list) return;
    svg.innerHTML = '';
    var items = $$('li', list);
    var s = u.w / 1280;
    for (var i = 0; i < count; i++) {
      var b = U2S(u, HX[i] + 46, 414);
      var li = items[i];
      var lx = list.offsetLeft + li.offsetLeft + 36, ly = list.offsetTop + li.offsetTop - 4;
      var path = el('path', { d: 'M' + b[0] + ' ' + b[1] + ' C' + b[0] + ' ' + (b[1] + 70) + ' ' + lx + ' ' + (ly - 70) + ' ' + lx + ' ' + ly }, svg);
      path.style.setProperty('--i', i);
      var c1 = el('circle', { cx: b[0], cy: b[1], r: 6 }, svg); c1.style.setProperty('--i', i);
      var c2 = el('circle', { cx: lx, cy: ly, r: 6 }, svg); c2.style.setProperty('--i', i);
    }
  }
  // journey nodes anchored to the unit
  var JN = [
    { ux: 1100, uy: 418, dn: 1 }, { ux: 896, uy: 292 }, { ux: 712, uy: 408, dn: 1 }, { ux: 528, uy: 292 },
    { ux: 352, uy: 416, dn: 1 }, { ux: 208, uy: 286 }, { ux: 96, uy: 360, dn: 1 }
  ];
  function buildJourney() {
    var u = UNIT.journey, feedX = U2S(u, 1150, 0)[0], endX = U2S(u, 330, 0)[0];
    $$('#journey li').forEach(function (li, i) {
      var j = JN[i], a = U2S(u, j.ux, j.uy);
      li.className = j.dn ? 'dn' : 'up';
      li.style.left = a[0] + 'px';
      if (j.dn) { li.style.setProperty('--y', '770px'); li.style.setProperty('--l', (770 - a[1]) + 'px'); }
      else { li.style.setProperty('--y', '470px'); li.style.setProperty('--l', (a[1] - 470) + 'px'); }
      var delay = 900 + MELT_D * (a[0] - feedX) / (endX - feedX);
      li.style.setProperty('--i', 0);
      li.style.animationDelay = Math.max(900, delay) + 'ms';
    });
  }
  var PRIO = [[.12, .66, 1], [.22, .76, 1], [.36, .88, 1], [.62, .8], [.72, .62], [.86, .72], [.4, .42]];
  function buildPrio() {
    var chart = $('#prio'); if (!chart) return;
    $$('.dotp', chart).forEach(function (d) { d.remove(); });
    $$('#prioList li').forEach(function (li, i) { li.style.setProperty('--i', i); if (PRIO[i][2]) li.classList.add('qw'); });
    PRIO.forEach(function (p, i) {
      var d = document.createElement('span');
      d.className = 'dotp' + (p[2] ? ' qw' : '');
      d.textContent = i + 1;
      d.style.transitionDelay = STATIC ? '0s' : (0.7 + i * 0.14) + 's';
      chart.appendChild(d);
      var go = function () { d.style.left = (p[0] * 100) + '%'; d.style.top = (100 - p[1] * 100) + '%'; d.classList.add('in'); };
      if (STATIC) go(); else requestAnimationFrame(function () { requestAnimationFrame(go); });
    });
  }
  function countUp(slide) {
    $$('[data-count]', slide).forEach(function (n) {
      var to = +n.getAttribute('data-count');
      if (STATIC || RM) { n.textContent = to; return; }
      var t0 = performance.now() + 350, dur = 1300;
      n.textContent = 0;
      (function tick(t) {
        var k = Math.min(1, Math.max(0, (t - t0) / dur)); k = 1 - Math.pow(1 - k, 3);
        n.textContent = Math.round(to * k);
        if (k < 1 && slide.classList.contains('on')) requestAnimationFrame(tick); else n.textContent = to;
      })(performance.now());
    });
  }
  // stagger index for .rv elements
  slides.forEach(function (s) {
    $$('.rv', s).forEach(function (e, i) { e.style.setProperty('--i', i); });
    $$('.frow', s).forEach(function (r) { $$('span', r).forEach(function (sp, j) { sp.style.setProperty('--j', j); }); });
  });

  /* ---------- navigation ---------- */
  function stepsOf(i) { return +(slides[i].getAttribute('data-steps') || 0); }
  function go(i, st, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(N - 1, i));
    st = Math.max(0, Math.min(stepsOf(i), st || 0));
    var changed = i !== cur || opts.replay;
    var s = slides[i], id = s.getAttribute('data-id');
    if (changed) {
      slides.forEach(function (x) { x.classList.remove('on'); });
      if (opts.replay) void s.offsetWidth;
      s.classList.add('on');
      stage.classList.toggle('paper', s.getAttribute('data-theme') === 'paper');
      applyUnit(id);
      applyCells(id);
      if (id === 'agenda') leaders($('#agendaLeaders'), $('#agendaList'), UNIT.agenda, 5);
      if (id === 'roadmap') leaders($('#phaseLeaders'), $('#phaseList'), UNIT.roadmap, 4);
      if (id === 'priorities') buildPrio();
      if (id === 'halves') countUp(s);
      if (id === 'concept' || id === 'priorities') { preloadDemo(); preloadProp(); }
      stage.style.setProperty('--gx', (-i * 14) + 'px');
      stage.style.setProperty('--gy', ((i % 3) - 1) * 18 + 'px');
      stage.style.setProperty('--fx', (-i * 22) + 'px');
      stage.style.setProperty('--nx', (-i * 6) + 'px');
      $('#bgNum').textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      $('#sr').textContent = 'Slide ' + (i + 1) + ' of ' + N + ': ' + s.getAttribute('data-title');
    }
    if (changed || st !== step) applyFrames(id, st);
    $$('[data-at]', s).forEach(function (e) { e.classList.toggle('shown', st >= +e.getAttribute('data-at')); });
    $$('[data-hide-at]', s).forEach(function (e) { e.classList.toggle('gone', st >= +e.getAttribute('data-hide-at')); });
    cur = i; step = st;
    var h = '#' + (i + 1) + (st ? '.' + st : '');
    if (location.hash !== h) history.replaceState(null, '', h);
    $('#hudN') && ($('#hudN').textContent = (i + 1) + ' / ' + N + (stepsOf(i) ? ' · ' + (st + 1) + '/' + (stepsOf(i) + 1) : ''));
    $('#progFill') && ($('#progFill').style.width = ((i + (stepsOf(i) ? st / (stepsOf(i) + 1) : 0)) / (N - 1) * 100) + '%');
    broadcast();
  }
  function next() { if (step < stepsOf(cur)) go(cur, step + 1); else if (cur < N - 1) go(cur + 1, 0); }
  function prev() { if (step > 0) go(cur, step - 1); else if (cur > 0) go(cur - 1, stepsOf(cur - 1)); }
  function fromHash() {
    var m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash);
    if (m) go(+m[1] - 1, +(m[2] || 0)); else go(0, 0);
  }

  /* ---------- overlays ---------- */
  var ov = $('#overview'), help = $('#help'), black = $('#black'), demo = $('#demo'), frame = $('#demoFrame');
  var prop = $('#prop'), pframe = $('#propFrame'), pstate = null;
  function buildOverview() {
    var ol = $('#ovList'); ol.innerHTML = '';
    slides.forEach(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<b>' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</b><span></span><em></em>';
      b.querySelector('span').textContent = s.getAttribute('data-title');
      b.querySelector('em').textContent = s.getAttribute('data-chapter');
      b.addEventListener('click', function () { toggle(ov, false); go(i, 0); });
      li.appendChild(b); ol.appendChild(li);
    });
  }
  function toggle(node, on) {
    if (!node) return;
    on = on === undefined ? node.hidden : on;
    node.hidden = !on;
    if (node === ov && on) {
      $$('#ovList button').forEach(function (b, i) { b.classList.toggle('cur', i === cur); });
      var c = $$('#ovList button')[cur]; c && c.focus();
    }
    broadcast();
  }
  function preloadDemo() {
    if (frame && !frame.getAttribute('src')) frame.setAttribute('src', document.body.getAttribute('data-demo-src'));
  }
  var demoTimer;
  function openDemo() {
    if (!demo || !demo.hidden) return;
    preloadDemo();
    var onConcept = slides[cur].getAttribute('data-id') === 'concept';
    clearTimeout(demoTimer);
    if (onConcept && !STATIC && !RM) {
      frameA.zoom(FULL);
      demoTimer = setTimeout(function () { demo.hidden = false; frame.focus(); broadcast(); }, 900);
    } else { demo.hidden = false; frame.focus(); }
    broadcast();
  }
  function closeDemo() {
    if (!demo || demo.hidden) return;
    clearTimeout(demoTimer);
    demo.hidden = true;
    if (slides[cur].getAttribute('data-id') === 'concept') { frameA.zoom(FULL); requestAnimationFrame(function () { requestAnimationFrame(function () { applyFrames('concept', 0); }); }); }
    window.focus();
    broadcast();
  }
  function preloadProp() {
    if (pframe && !pframe.getAttribute('src')) pframe.setAttribute('src', document.body.getAttribute('data-proposal-src'));
  }
  function openProp() {
    if (!prop || !prop.hidden) return;
    closeDemo(); toggle(ov, false); toggle(help, false);
    preloadProp();
    prop.hidden = false; pframe.focus();
    broadcast();
  }
  function closeProp(to) {
    if (!prop || prop.hidden) return;
    prop.hidden = true;
    window.focus();
    if (to === 'close') { var j = slides.map(function (x) { return x.getAttribute('data-id'); }).indexOf('close'); if (j >= 0) go(j, 0); }
    broadcast();
  }
  function toProp(cmd) { try { pframe.contentWindow.postMessage({ mdp: 'cmd', cmd: cmd }, '*'); } catch (e) {} }
  function fullscreen() {
    if (!document.fullscreenElement) (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
    else document.exitFullscreen();
  }
  var pw = null;
  function presenter() {
    var path = document.body.getAttribute('data-presenter');
    if (!path) return;
    pw = window.open(path, 'mdp-presenter', 'width=1280,height=800');
    setTimeout(broadcast, 800);
  }

  /* ---------- presenter sync (postMessage: works on file:// and http) ---------- */
  var peers = [];
  if (window.opener && !PREVIEW) peers.push(window.opener);
  function broadcast() {
    if (PREVIEW) return;
    var msg = {
      mdp: 'state', i: cur, step: step, steps: stepsOf(cur), n: N,
      demo: demo ? !demo.hidden : false, black: black ? !black.hidden : false,
      prop: prop && !prop.hidden ? (pstate || { i: 0, n: 0, id: '' }) : null,
      slides: slides.map(function (s, i) { return { id: s.getAttribute('data-id'), title: s.getAttribute('data-title'), chapter: s.getAttribute('data-chapter'), steps: stepsOf(i) }; })
    };
    var all = peers.slice(); if (pw && !pw.closed) all.push(pw);
    all.forEach(function (w) { try { w.postMessage(msg, '*'); } catch (e) {} });
  }
  addEventListener('message', function (e) {
    var d = e.data;
    if (d && d.mdp === 'hash' && PREVIEW) { if (location.hash !== d.hash) location.hash = d.hash; return; }
    if (d && pframe && e.source === pframe.contentWindow) {
      if (d.mdp === 'pstate') { pstate = d; broadcast(); }
      if (d.mdp === 'pclose') closeProp(d.to);
      return;
    }
    if (!d || d.mdp !== 'cmd' || PREVIEW) return;
    if (e.source && peers.indexOf(e.source) < 0 && e.source !== pw) peers.push(e.source);
    run(d.cmd, d);
  });
  function run(cmd, d) {
    if (prop && !prop.hidden && /^(next|prev|first|last|replay)$/.test(cmd)) { toProp(cmd); return; }
    switch (cmd) {
      case 'proposal': prop.hidden ? openProp() : closeProp(); break;
      case 'next': next(); break;
      case 'prev': prev(); break;
      case 'go': go(d.i, d.step || 0); break;
      case 'first': go(0, 0); break;
      case 'last': go(N - 1, 0); break;
      case 'replay': go(cur, 0, { replay: true }); break;
      case 'demo': demo.hidden ? openDemo() : closeDemo(); break;
      case 'black': toggle(black); break;
      case 'overview': toggle(ov); break;
      case 'hello': broadcast(); break;
    }
  }

  /* ---------- input ---------- */
  var digits = '', digitT, showHud = function () {};
  function setDigits(v) {
    digits = v; clearTimeout(digitT);
    var n = $('#hudN');
    if (digits) { n.innerHTML = '<span class="digits">→ ' + digits + '</span>'; showHud(); digitT = setTimeout(function () { setDigits(''); go(cur, step); }, 2500); }
  }
  if (!PREVIEW) {
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var k = e.key;
      if (!prop.hidden) {
        var pm = { ArrowRight: 'next', ' ': 'next', PageDown: 'next', ArrowDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', ArrowUp: 'prev', Home: 'first', End: 'last', r: 'replay', R: 'replay' }[k];
        if (k === 'Escape' || k === 'a' || k === 'A') { e.preventDefault(); closeProp(); }
        else if (pm) { e.preventDefault(); toProp(pm); }
        else if (k === 'f' || k === 'F') fullscreen();
        return;
      }
      if (!demo.hidden) { if (k === 'Escape' || k === 'd' || k === 'D') { e.preventDefault(); closeDemo(); } return; }
      if (!black.hidden && k !== 'f' && k !== 'F') { toggle(black, false); e.preventDefault(); return; }
      if (/^[0-9]$/.test(k)) { setDigits((digits + k).slice(-2)); e.preventDefault(); return; }
      if (k === 'Enter' && digits) { var n = +digits; setDigits(''); toggle(ov, false); go(n - 1, 0); e.preventDefault(); return; }
      if (!ov.hidden && k !== 'o' && k !== 'O' && k !== 'Escape') return; // let the overview grid take arrows/Enter
      var handled = true;
      switch (k) {
        case 'ArrowRight': case 'PageDown': case ' ': case 'ArrowDown': next(); break;
        case 'ArrowLeft': case 'PageUp': case 'ArrowUp': prev(); break;
        case 'Home': go(0, 0); break;
        case 'End': go(N - 1, 0); break;
        case 'o': case 'O': toggle(ov); break;
        case 'd': case 'D': openDemo(); break;
        case 'a': case 'A': openProp(); break;
        case 'r': case 'R': go(cur, 0, { replay: true }); break;
        case 'f': case 'F': fullscreen(); break;
        case 'p': case 'P': presenter(); break;
        case 'b': case 'B': case '.': toggle(black); break;
        case '?': case 'h': case 'H': toggle(help); break;
        case 'Escape': toggle(ov, false); toggle(help, false); break;
        default: handled = false;
      }
      if (handled) e.preventDefault();
    });
    $$('#hud button').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-act');
        ({ prev: prev, next: next, overview: function () { toggle(ov); }, demo: openDemo, proposal: openProp, replay: function () { go(cur, 0, { replay: true }); }, full: fullscreen, presenter: presenter, help: function () { toggle(help); } })[a]();
        b.blur();
      });
    });
    $('#launchDemo').addEventListener('click', openDemo);
    $('#launchProp').addEventListener('click', openProp);
    $('#demoBack').addEventListener('click', closeDemo);
    ov.addEventListener('click', function (e) { if (e.target === ov) toggle(ov, false); });
    help.addEventListener('click', function () { toggle(help, false); });
    black.addEventListener('click', function () { toggle(black, false); });
    // touch swipe
    var tx0 = null;
    stage.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (tx0 === null) return; var dx = e.changedTouches[0].clientX - tx0; tx0 = null;
      if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    });
    // HUD autohide
    var hud = $('#hud'), hudT;
    var showHud = function () { hud.classList.add('show'); document.body.style.cursor = ''; clearTimeout(hudT); hudT = setTimeout(function () { if (!hud.matches(':hover')) { hud.classList.remove('show'); document.body.style.cursor = 'none'; } }, 2600); };
    addEventListener('mousemove', showHud);
    showHud();
    buildOverview();
  } else {
    ['hud', 'progress'].forEach(function (id) { var n = document.getElementById(id); n && n.remove(); });
  }

  buildJourney();
  addEventListener('hashchange', fromHash);
  // first paint: let the unit fly in
  if (!STATIC && !RM) {
    unit.style.transition = 'none';
    unit.style.transform = unitTransform({ x: 1400, y: 300, w: 1250, r: -13 });
    unit.style.opacity = 0;
    void unit.offsetWidth;
    unit.style.transition = '';
  }
  var start = function () { requestAnimationFrame(fromHash); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
