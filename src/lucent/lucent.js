/* FORGEI patch: the cursor lamp and the ambient light now run from tier 1 (was tier 2). Lucent's own tier table only removes backdrop blur at tier 1 (glow is removed at tier 0), and Windows' 'Transparency effects: off' lands on tier 1, which used to switch the cards' glow off entirely. */
/*! Lucent 1.0 runtime · the light bus, bloom, afterglow, lamp and tier watcher · no dependencies
 *
 *   Lucent.emit(el, 0.9)        make an element a lamp (power 0–1). Neighbouring plates are lit and turn toward it.
 *   Lucent.emit(el, 0)          switch it off.
 *   Lucent.lamp(box)            gliding selection lamp for a group of [data-lc-item] children (tabs, lyrics, menus).
 *   Lucent.bloom(el, x, y)      touch feedback: fast flash, long tail.   Lucent.afterglow(el)  leave light behind.
 *   Lucent.hue(240)             recolour the whole scene (OKLCH hue);  Lucent.hue(240, el) for a subtree.
 *   Lucent.tier(0..3 | null)    force a tier; null returns to automatic: the system's accessibility settings, then frame time.
 *   Lucent.tilt()               device-tilt key light (experimental).
 *   Lucent.theme('night'|'day'|'auto')   set the theme; 'auto' follows the OS (and a host's data-theme="dark|light").
 *
 * Pointer light is hover-only (mouse/pen). Touch and keyboard light the thing you act on, so nothing depends on a cursor.
 */
(function (g) {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = g.matchMedia ? g.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var PLATE = '.lc-plate, .lc-crystal';
  var cfg = { pointerPower: 0.36, pointerReach: 280, emitReach: 380, autoTier: true, bus: true };
  var emitters = new Map();       // element -> power
  var plates = new Set();         // plates near the viewport
  var pointer = null, dirty = false, raf = 0;
  var io = 'IntersectionObserver' in g ? new IntersectionObserver(onVisible, { rootMargin: '240px' }) : null;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function tierNow() { var t = parseInt(root.getAttribute('data-lc-tier'), 10); return isNaN(t) ? 3 : t; }
  function springEase() {
    var s = g.getComputedStyle(root).getPropertyValue('--lc-spring-lamp').trim();
    return s || 'cubic-bezier(.2,.9,.25,1)';
  }

  /* ── light bus ─────────────────────────────────────────────────────────────────────────── */
  function mark() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }

  function clearPlate(el) {
    if (!el._lc) return;
    el.style.removeProperty('--lc-bus'); el.style.removeProperty('--lc-lx');
    el.style.removeProperty('--lc-ly'); el.style.removeProperty('--lc-la');
    el._lc = 0;
  }

  function frame() {
    raf = 0; if (!dirty) return; dirty = false;
    var lamps = [], vw = g.innerWidth, vh = g.innerHeight, ambient = null;
    if (pointer && tierNow() >= 1) lamps.push({ x: pointer.x, y: pointer.y, p: cfg.pointerPower, reach: cfg.pointerReach });
    emitters.forEach(function (p, el) {
      if (!el.isConnected || p <= 0.01) return;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      var L = { x: r.left + r.width / 2, y: r.top + r.height / 2, p: p, reach: cfg.emitReach };
      lamps.push(L);
      if (L.y > -80 && L.y < vh + 80 && (!ambient || p >= ambient.p)) ambient = L;
    });

    /* ambient: the room is lit by the strongest lamp on screen */
    if (ambient && tierNow() >= 1) {
      root.style.setProperty('--lc-ax', clamp(ambient.x / vw * 100, 0, 100).toFixed(1) + '%');
      root.style.setProperty('--lc-ay', clamp(ambient.y / vh * 100, -10, 110).toFixed(1) + '%');
    }

    var list = [];
    plates.forEach(function (el) { if (el.isConnected) list.push(el); else plates.delete(el); });
    var rects = list.map(function (el) { return el.getBoundingClientRect(); });     // read…
    for (var i = 0; i < list.length; i++) {                                           // …then write
      var el = list[i], r = rects[i], cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var sum = 0, best = null, bestV = 0;
      for (var j = 0; j < lamps.length; j++) {
        var L = lamps[j];
        var ex = Math.max(r.left - L.x, 0, L.x - r.right), ey = Math.max(r.top - L.y, 0, L.y - r.bottom);
        var q = Math.hypot(ex, ey) / L.reach;
        var v = L.p / (1 + 3 * q * q);                  // soft inverse-square falloff
        if (v < 0.012) continue;
        sum += v;
        if (v > bestV) { bestV = v; best = L; }
      }
      if (cfg.bus && best && sum > 0.02) {
        el.style.setProperty('--lc-bus', Math.min(1, sum).toFixed(3));
        el.style.setProperty('--lc-lx', clamp((best.x - r.left) / r.width * 100, -14, 114).toFixed(1) + '%');
        el.style.setProperty('--lc-ly', clamp((best.y - r.top) / r.height * 100, -14, 114).toFixed(1) + '%');
        if (Math.hypot(cx - best.x, cy - best.y) > 8) {
          el.style.setProperty('--lc-la', (Math.atan2(cy - best.y, cx - best.x) * 180 / Math.PI).toFixed(1) + 'deg');
        }
        el._lc = 1;
      } else clearPlate(el);
    }
  }

  function onVisible(entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) plates.add(en.target); else { plates.delete(en.target); clearPlate(en.target); }
    });
    mark();
  }
  function watch(node) {
    if (!node || node.nodeType !== 1) return;
    var found = node.matches && node.matches(PLATE) ? [node] : [];
    if (node.querySelectorAll) found = found.concat([].slice.call(node.querySelectorAll(PLATE)));
    found.forEach(function (el) {
      if (el._lcSeen) return; el._lcSeen = 1;
      if (io) io.observe(el); else plates.add(el);
    });
  }

  /* ── emitters ──────────────────────────────────────────────────────────────────────────── */
  function emit(el, power) {
    if (power > 0) { emitters.set(el, power); el.style.setProperty('--lc-pow', power); }
    else { emitters.delete(el); el.style.removeProperty('--lc-pow'); }
    mark();
  }

  /* ── touch: bloom + afterglow ──────────────────────────────────────────────────────────── */
  function afterglow(el, prop, peak, ms) {
    prop = prop || '--lc-lit'; peak = peak == null ? 1 : peak; ms = ms || 5200;
    if (reduce.matches || tierNow() < 2) return;
    el.style.transition = 'none';
    el.style.setProperty(prop, peak);
    void el.offsetWidth;                                   // commit the peak now, so the decay really starts from it
    el.style.transition = prop + ' ' + ms + 'ms cubic-bezier(.08,.62,.22,1)';
    el.style.removeProperty(prop);                         // ...and fall back to whatever the element's state says
    clearTimeout(el.__lcAg);
    el.__lcAg = setTimeout(function () { el.style.transition = ''; }, ms + 60);
  }

  function bloom(host, x, y) {
    if (reduce.matches || tierNow() < 3 || !host.animate) return;
    var r = host.getBoundingClientRect();
    var size = clamp(Math.max(r.width, r.height) * 1.7, 140, 900);
    var b = doc.createElement('i'); b.className = 'lc-bloom'; b.setAttribute('aria-hidden', 'true');
    b.style.width = b.style.height = size + 'px';
    b.style.left = ((x == null ? r.width / 2 : x - r.left) - size / 2) + 'px';
    b.style.top = ((y == null ? r.height / 2 : y - r.top) - size / 2) + 'px';
    host.appendChild(b);
    var a = b.animate([
      { transform: 'scale(.12)', opacity: 0.95 },
      { transform: 'scale(.62)', opacity: 0.5, offset: 0.2 },
      { transform: 'scale(1)', opacity: 0 }
    ], { duration: 1700, easing: 'cubic-bezier(.14,.7,.24,1)' });
    a.onfinish = a.oncancel = function () { b.remove(); };
  }

  function press(host, x, y) {
    bloom(host, x, y);
    if (host.matches('.lc-emitter')) afterglow(host, '--lc-pow', 1, 2600);
    else afterglow(host.closest(PLATE) || host, '--lc-lit', 1, 5200);
    probe();
  }

  /* ── lamp: a selection light that glides, spills onto neighbours, and leaves afterglow ── */
  function lamp(box, opts) {
    opts = opts || {};
    var sel = opts.items || '[data-lc-item]';
    var glow = doc.createElement('i'); glow.className = 'lc-lamp-glow'; glow.setAttribute('aria-hidden', 'true');
    box.classList.add('lc-lamp'); box.insertBefore(glow, box.firstChild);
    var api = { box: box, glow: glow, current: null, last: null };
    function items() { return [].slice.call(box.querySelectorAll(sel)); }
    function geom(el) {
      var b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - b.left - box.clientLeft + box.scrollLeft, y: r.top - b.top - box.clientTop + box.scrollTop, w: r.width, h: r.height };
    }
    function spill(el) {
      var list = items(), idx = list.indexOf(el);
      list.forEach(function (it, i) {
        var d = Math.abs(i - idx);
        it.style.setProperty('--lc-lit', (d === 0 ? 1 : Math.max(0.06, 1 / (1 + 1.6 * d * d))).toFixed(3));
      });
    }
    api.set = function (el, animate) {
      if (!el) return api;
      var to = geom(el), from = api.last;
      var rest = 'translate(' + to.x + 'px,' + to.y + 'px)';
      glow.style.width = to.w + 'px'; glow.style.height = to.h + 'px'; glow.style.transform = rest;
      glow.style.borderRadius = getComputedStyle(el).borderRadius;
      if (animate !== false && from && !reduce.matches && glow.animate && tierNow() >= 1) {
        glow.animate([
          { transform: 'translate(' + from.x + 'px,' + from.y + 'px)', width: from.w + 'px', height: from.h + 'px' },
          { transform: rest, width: to.w + 'px', height: to.h + 'px' }
        ], { duration: 520, easing: springEase() });
      }
      api.current = el; api.last = to; spill(el);
      box.classList.add('is-ready');
      return api;
    };
    api.refresh = function () { if (api.current) api.set(api.current, false); };
    if (g.ResizeObserver) new ResizeObserver(function () { api.refresh(); }).observe(box);
    return api;
  }

  /* ── tiers ─────────────────────────────────────────────────────────────────────────────── */
  var forced = false, probing = 0;
  var SYS = g.matchMedia ? [['(forced-colors: active)', 0], ['(prefers-contrast: more)', 0], ['(prefers-reduced-transparency: reduce)', 1], ['(prefers-reduced-motion: reduce)', 2]]
    .map(function (p) { return { q: g.matchMedia(p[0]), t: p[1] }; }) : [];
  function sysTier() { var t = 3; SYS.forEach(function (s) { if (s.q.matches && s.t < t) t = s.t; }); return t; }
  function settle() {                              // follow the system's accessibility settings unless a tier was forced
    if (forced) return;
    var t = sysTier();
    if (t === 3) root.removeAttribute('data-lc-tier'); else root.setAttribute('data-lc-tier', String(t));
    root.dispatchEvent(new CustomEvent('lucent:tier', { detail: tierNow() }));
    mark();
  }
  function tier(n) {
    if (n == null) { forced = false; settle(); return tierNow(); }
    forced = true; root.setAttribute('data-lc-tier', String(n));
    root.dispatchEvent(new CustomEvent('lucent:tier', { detail: tierNow() }));
    mark();
    return tierNow();
  }
  SYS.forEach(function (s) { if (s.q.addEventListener) s.q.addEventListener('change', settle); });
  settle();
  function probe() {                               // sample frame times for ~2.4 s while something animates
    if (!cfg.autoTier || forced || probing) return;
    probing = 1;
    var last = 0, n = 0, bad = 0, t0 = 0;
    (function tick(t) {
      if (!t0) t0 = t;
      if (last) { var d = t - last; if (d < 300) { n++; if (d > 30) bad++; } }
      last = t;
      if (t - t0 < 2400) return requestAnimationFrame(tick);
      probing = 0;
      if (n > 40 && bad / n > 0.4 && tierNow() > 1) {          // sustained jank → step down one tier
        root.setAttribute('data-lc-tier', String(tierNow() - 1));
        root.dispatchEvent(new CustomEvent('lucent:tier', { detail: tierNow(), auto: true }));
      }
    })(0 + performance.now());
  }

  /* ── theme ─────────────────────────────────────────────────────────────────────────────── */
  var themeMode = 'night', schemeQ = g.matchMedia ? g.matchMedia('(prefers-color-scheme: light)') : null;
  function hostTheme() { var t = root.getAttribute('data-theme'); return t === 'light' ? 'day' : t === 'dark' ? 'night' : null; }
  function applyTheme() {
    var eff = themeMode === 'auto' ? (hostTheme() || (schemeQ && schemeQ.matches ? 'day' : 'night')) : themeMode;
    if (root.getAttribute('data-lc-theme') !== eff) root.setAttribute('data-lc-theme', eff);
    root.dispatchEvent(new CustomEvent('lucent:theme', { detail: { mode: themeMode, theme: eff } }));
    mark();
  }
  function theme(mode) {
    if (mode === 'night' || mode === 'day' || mode === 'auto') { themeMode = mode; applyTheme(); }
    return { mode: themeMode, theme: root.getAttribute('data-lc-theme') || 'night' };
  }
  if (schemeQ && schemeQ.addEventListener) schemeQ.addEventListener('change', function () { if (themeMode === 'auto') applyTheme(); });
  if (g.MutationObserver) new MutationObserver(function () { if (themeMode === 'auto') applyTheme(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ── colour & tilt ─────────────────────────────────────────────────────────────────────── */
  function hue(h, el) { (el || root).style.setProperty('--lc-hue', h); }
  function tilt() {
    function on(e) {
      if (e.gamma == null) return;
      root.style.setProperty('--lc-la', (45 + clamp(e.gamma, -35, 35) * 0.9).toFixed(1) + 'deg');
    }
    var D = g.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      return D.requestPermission().then(function (s) { if (s === 'granted') g.addEventListener('deviceorientation', on); });
    }
    g.addEventListener('deviceorientation', on);
  }

  /* ── wiring ────────────────────────────────────────────────────────────────────────────── */
  function init() {
    watch(doc.body);
    new MutationObserver(function (list) { list.forEach(function (m) { [].forEach.call(m.addedNodes, watch); }); })
      .observe(doc.body, { childList: true, subtree: true });
    doc.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      pointer = { x: e.clientX, y: e.clientY }; mark();
    }, { passive: true });
    doc.addEventListener('pointerout', function (e) { if (!e.relatedTarget) { pointer = null; mark(); } });
    g.addEventListener('blur', function () { pointer = null; mark(); });
    g.addEventListener('resize', mark);
    doc.addEventListener('scroll', mark, { passive: true, capture: true });
    doc.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || !e.target.closest) return;
      var host = e.target.closest('[data-lc-bloom], .lc-emitter, .lc-act, .lc-chip, .lc-toggle');
      if (host) press(host, e.clientX, e.clientY);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var host = e.target.closest && e.target.closest('[data-lc-bloom], .lc-emitter, .lc-act, .lc-chip, .lc-toggle');
      if (host) press(host);
    });
    mark();
  }

  g.Lucent = { version: '1.0.0', cfg: cfg, emit: emit, lamp: lamp, bloom: bloom, afterglow: afterglow, press: press, hue: hue, tier: tier, theme: theme, tilt: tilt, refresh: mark, watch: watch };
  if (doc.currentScript && doc.currentScript.hasAttribute('data-lc-manual')) return;
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof self !== 'undefined' ? self : this);
