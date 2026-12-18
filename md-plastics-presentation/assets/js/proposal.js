/* Independent audit walkthrough engine. No dependencies. Same controls and modes as the deck. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var PREVIEW = Q.has('preview'), STATIC = PREVIEW || Q.has('static');
  var EMBED = window.parent !== window && !PREVIEW;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  if (STATIC) document.documentElement.classList.add('static');
  var stage = $('#stage'), steps = $$('.slide'), N = steps.length, cur = -1, sub = 0;
  var cover = $('#cover'), sheets = [0, 1, 2, 3].map(function (i) { return $('#s' + i); });

  function fit() { stage.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
  addEventListener('resize', fit); fit();

  /* ---------- mini visualizations inside the stream sheets ---------- */
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  var rnd = (function (a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(11);
  var g = $('#s0 .vz-grid');
  for (var r = 0; r < 7; r++) for (var c = 0; c < 26; c++) {
    var v = rnd(), rect = el('rect', { x: c * 20, y: r * 22, width: 16, height: 18, rx: 3, 'data-c': v < .1 ? 'nf' : v < .24 ? 'rd' : v < .86 ? 'ok' : 'x' }, g);
    rect.style.transitionDelay = (STATIC ? 0 : 0.5 + (c + r * 3) * 0.025) + 's';
  }
  var dots = $('#s1 .vz-dots'), counts = [3, 6, 3, 2, 3];
  counts.forEach(function (n, f) {
    var cx = 60 + f * 100;
    for (var k = 0; k < n; k++) {
      var d = el('circle', { cx: cx - (n - 1) * 7 + k * 14, cy: 140, r: 5 }, dots);
      d.style.transitionDelay = (STATIC ? 0 : 0.5 + (f * 3 + k) * 0.06) + 's';
    }
  });
  var fl = $('.cv-fl');
  for (var x = 50; x < 360; x += 26) el('path', { d: 'M' + x + ' 80l-10 40' }, fl);

  /* ---------- states: cx, cy, s, rx, ry, rz, z, o, f (face) ---------- */
  var SIZE = { doc: [600, 760], row: [1080, 92], page: [440, 570] };
  function stack(cx, cy, s, ry, rx, rz) {
    var o = { cover: { cx: cx, cy: cy, s: s, rx: rx || 6, ry: ry, rz: rz || -2, z: 40 }, s: [] };
    for (var i = 0; i < 4; i++) o.s.push({ f: 'page', cx: cx + 7 * (i + 1), cy: cy + 6 * (i + 1), s: s, rx: rx || 6, ry: ry, rz: rz || -2, z: 40 - 16 * (i + 1) });
    return o;
  }
  function focus(k) {
    var others = [0, 1, 2, 3].filter(function (j) { return j !== k; });
    return {
      cover: { cx: 1330, cy: 140, s: .8, ry: -24, rx: 6, z: -500, o: 0 },
      s: [0, 1, 2, 3].map(function (j) {
        if (j === k) return { f: 'doc', cx: 1300, cy: 545, s: 1, rx: 2, ry: -8, rz: 0, z: 60 };
        return { f: 'doc', cx: 1792, cy: 270 + others.indexOf(j) * 270, s: .3, rx: 0, ry: -24, rz: 0, z: -60, o: .5 };
      }),
      lit: k
    };
  }
  var HIDE_COVER = { cx: 1330, cy: 140, s: .8, ry: -24, rx: 6, z: -500, o: 0 };
  var ST = {
    intro: [stack(1330, 560, 1.25, -24)],
    streams: [{ cover: HIDE_COVER, s: [0, 1, 2, 3].map(function (i) { return { f: 'doc', cx: 1010 + i * 240, cy: 560 + (i % 2) * 22, s: .5, rx: 3, ry: 16, rz: 0, z: i * 30 }; }) }],
    's-crawl': [focus(0)], 's-struct': [focus(1)], 's-search': [focus(2)], 's-journey': [focus(3)],
    register: [{ cover: HIDE_COVER, s: [0, 1, 2, 3].map(function (i) { return { f: 'row', cx: 1240, cy: 450 + i * 118, s: 1, rx: 0, ry: -5, rz: 0, z: 0 }; }) }],
    report: [(function () {
      var cxs = [870, 1080, 1290, 1500, 1710];
      return { cover: { cx: cxs[0], cy: 540, s: .8, rx: 4, ry: 22, rz: -2, z: 0 }, s: [0, 1, 2, 3].map(function (i) { return { f: 'page', cx: cxs[i + 1], cy: 550 + i * 8, s: .8, rx: 4, ry: 22, rz: -1 + i, z: 30 + i * 30 }; }) };
    })()],
    needs: [stack(1460, 560, 1.05, -22)],
    scope: [stack(1580, 560, .92, -16)],
    price: [
      { cover: { cx: 1300, cy: 540, s: 1.3, rx: 2, ry: -168, rz: 0, z: 60, slow: 1 }, s: [0, 1, 2, 3].map(function (i) { return { f: 'page', cx: 1300, cy: 560, s: 1, rx: 2, ry: -20, rz: 0, z: -200, o: 0 }; }) },
      null // same layout, plus the reveal
    ]
  };
  function tf(st, w, h) {
    return 'translate3d(' + (st.cx - w / 2) + 'px,' + (st.cy - h / 2) + 'px,' + (st.z || 0) + 'px) rotateX(' + (st.rx || 0) + 'deg) rotateY(' + (st.ry || 0) + 'deg) rotateZ(' + (st.rz || 0) + 'deg) scale(' + st.s + ')';
  }
  function applyDoc(node, st, isSheet) {
    var w = 440, h = 570;
    if (isSheet) {
      var sz = SIZE[st.f]; w = sz[0]; h = sz[1];
      node.style.width = w + 'px'; node.style.height = h + 'px';
      node.className = 'doc sheet is-' + st.f;
    }
    node.classList.toggle('slow', !!st.slow);
    node.style.opacity = st.o === undefined ? 1 : st.o;
    node.style.transform = tf(st, w, h);
  }
  function applyScene(id, k) {
    var list = ST[id], st = list[k] || list[0];
    applyDoc(cover, st.cover, false);
    st.s.forEach(function (s, i) { applyDoc(sheets[i], s, true); sheets[i].classList.toggle('lit', st.lit === i || (st.lit === undefined && id !== 'intro' && id !== 'streams' ? false : false)); });
    if (st.lit !== undefined) sheets[st.lit].classList.add('lit');
    cover.classList.toggle('reveal', id === 'price' && k >= 1);
  }

  /* ---------- navigation ---------- */
  function stepsOf(i) { return +(steps[i].getAttribute('data-steps') || 0); }
  steps.forEach(function (s) {
    $$('.rv', s).forEach(function (e, i) { e.style.setProperty('--i', i); });
    $$('.scope li', s).forEach(function (e, i) { e.style.animationDelay = (STATIC ? 0 : 500 + i * 45) + 'ms'; });
  });
  function go(i, k, replay) {
    i = Math.max(0, Math.min(N - 1, i)); k = Math.max(0, Math.min(stepsOf(i), k || 0));
    var s = steps[i], id = s.getAttribute('data-id');
    if (i !== cur || replay) {
      steps.forEach(function (x) { x.classList.remove('on'); });
      if (replay) { void s.offsetWidth; sheets.forEach(function (x) { x.classList.remove('lit'); }); cover.classList.remove('reveal'); void cover.offsetWidth; }
      s.classList.add('on');
      // Background layers stay still here: the report and sheets carry the motion, and a moving backdrop halved the frame rate on CPU rendering.
      $('#bgNum').textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      $('#sr').textContent = 'Step ' + (i + 1) + ' of ' + N + ': ' + s.getAttribute('data-title');
    }
    if (replay && !STATIC) { var ii = i, kk = k; requestAnimationFrame(function () { applyScene(id, kk); }); }
    else applyScene(id, k);
    $$('[data-at]', s).forEach(function (e) { e.classList.toggle('shown', k >= +e.getAttribute('data-at')); });
    cur = i; sub = k;
    var h = '#' + (i + 1) + (k ? '.' + k : '');
    if (location.hash !== h) history.replaceState(null, '', h);
    $('#hudN').textContent = (i + 1) + ' / ' + N;
    $('#progFill').style.width = (i / (N - 1) * 100) + '%';
    report();
  }
  function next() { if (sub < stepsOf(cur)) go(cur, sub + 1); else if (cur < N - 1) go(cur + 1, 0); }
  function prev() { if (sub > 0) go(cur, sub - 1); else if (cur > 0) go(cur - 1, stepsOf(cur - 1)); }
  function fromHash() { var m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash); if (m) go(+m[1] - 1, +(m[2] || 0)); else go(0, 0); }

  /* ---------- embedding in the main deck ---------- */
  function report() {
    if (!EMBED) return;
    var s = steps[cur];
    try { window.parent.postMessage({ mdp: 'pstate', i: cur, sub: sub, subs: stepsOf(cur), n: N, id: s.getAttribute('data-id'), title: s.getAttribute('data-title') }, '*'); } catch (e) {}
  }
  function close(to) { if (EMBED) try { window.parent.postMessage({ mdp: 'pclose', to: to }, '*'); } catch (e) {} }
  addEventListener('message', function (e) {
    var d = e.data; if (!d) return;
    if (d.mdp === 'hash' && PREVIEW) { if (location.hash !== d.hash) location.hash = d.hash; return; }
    if (d.mdp !== 'cmd' || PREVIEW) return;
    ({ next: next, prev: prev, first: function () { go(0, 0); }, last: function () { go(N - 1, 0); }, replay: function () { go(cur, 0, true); }, hello: report }[d.cmd] || function () {})();
  });
  function fullscreen() {
    if (EMBED) return; // the deck owns fullscreen when embedded
    if (!document.fullscreenElement) (document.documentElement.requestFullscreen || function () {}).call(document.documentElement); else document.exitFullscreen();
  }

  if (!PREVIEW) {
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var k = e.key, h = true;
      switch (k) {
        case 'ArrowRight': case 'PageDown': case ' ': case 'ArrowDown': next(); break;
        case 'ArrowLeft': case 'PageUp': case 'ArrowUp': prev(); break;
        case 'Home': go(0, 0); break;
        case 'End': go(N - 1, 0); break;
        case 'r': case 'R': go(cur, 0, true); break;
        case 'f': case 'F': fullscreen(); break;
        case 'Escape': case 'a': case 'A': close(); break;
        default: h = false;
      }
      if (h) e.preventDefault();
    });
    var hud = $('#hud'), hudT;
    var showHud = function () { hud.classList.add('show'); document.body.style.cursor = ''; clearTimeout(hudT); hudT = setTimeout(function () { if (!hud.matches(':hover')) { hud.classList.remove('show'); document.body.style.cursor = 'none'; } }, 2600); };
    addEventListener('mousemove', showHud); showHud();
    $$('#hud button').forEach(function (b) {
      b.addEventListener('click', function () { ({ prev: prev, next: next, replay: function () { go(cur, 0, true); }, full: fullscreen, back: function () { close(); } })[b.getAttribute('data-act')](); b.blur(); });
    });
    if (EMBED) { $('#hudBack').hidden = false; $('[data-act=full]').hidden = true; $('#toClose').hidden = false; }
    $('#toClose').addEventListener('click', function () { close('close'); });
    var tx0 = null;
    stage.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (tx0 === null) return; var dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); });
  } else { ['hud', 'progress'].forEach(function (id) { var n = document.getElementById(id); n && n.remove(); }); }

  addEventListener('hashchange', fromHash);
  if (!STATIC && !RM) {
    // first paint: the report arrives from depth
    [cover].concat(sheets).forEach(function (n) { n.style.transition = 'none'; n.style.opacity = 0; n.style.transform = 'translate3d(1500px,700px,-900px) rotateY(-40deg) scale(.8)'; });
    void cover.offsetWidth;
    [cover].concat(sheets).forEach(function (n) { n.style.transition = ''; });
  }
  var start = function () { requestAnimationFrame(fromHash); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
