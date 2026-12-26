(async () => {
'use strict';
const $ = s => document.getElementById(s), G = SEA.glsl, V3 = THREE.Vector3, cv = $('c'), Q = new URLSearchParams(location.search);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const touch = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches || Q.has('touch');
let _liveMode = false, _sliceT = performance.now();
const nap = force => {
  if (!_liveMode) { _sliceT = performance.now(); return new Promise(r => setTimeout(r)); }
  if (!force && performance.now() - _sliceT < 1.8) return 0;
  return new Promise(r => requestAnimationFrame(() => { _sliceT = performance.now(); r(); }));
};
const fail = m => { $('oops').textContent = m; $('oops').style.display = 'grid'; $('go').style.display = 'none'; };
// ------------------------------------------------------------------ other places down the line.  WORLDS: their folders, PLACE: which one this page is, ROOT: the way back to the first
const WORLDS = SEA.WORLDS || [''], PLACE = SEA.PLACE || 0, ROOT = SEA.ROOT || '', boss = (() => { try { return parent !== window && parent.SEA && parent.SEA.hub ? parent : null; } catch (e) { return null; } })(), hashed = !boss && /^#(ride|sled)/.test(location.hash) ? { sled: location.hash === '#sled', dir: location.hash.includes('-') ? -1 : 1 } : null; let away = !!boss;
const hub = boss ? boss.SEA.hub : { at: PLACE, win: { [PLACE]: window }, el: {}, t0: {}, prefGot: {}, prefTot: {}, deadTop: false, busy: false, sKey: null,
  next(d) { const n = Math.min(2, WORLDS.length); return n < 2 || this.at > 1 ? -1 : (this.at + (d > 0 ? 1 : n - 1)) % n; } /* sleds only beyond */,
  want(k) { if (k < 0 || touch) return; this.t0[k] = this.t0[k] || performance.now(); this.fetch && this.fetch(k, true); },
  ready(k) { if (touch) return true; const tot = this.prefTot[k], t0 = this.t0[k] = this.t0[k] || performance.now(), dt_ = performance.now() - t0; return tot ? (this.prefGot[k] || 0) >= tot * .995 || dt_ > 45000 : dt_ > 9000; },
  share(k) { const S_ = this.win[k] && this.win[k].SEA, a = S_ && S_.share ? S_.share() : 0, b = this.prefTot[k] ? Math.min(1, (this.prefGot[k] || 0) / this.prefTot[k]) : 0; return Math.max(a, b); },
  still_(w, tram) {
    try {
      const a = w && w.document.getElementById('c');
      if (a && a.width && a.height) {
        const v = document.createElement('canvas'), x = v.getContext('2d');
        v.width = Math.min(1920, a.width); v.height = Math.round(v.width * a.height / a.width);
        w.SEA.draw(); x.drawImage(a, 0, 0, v.width, v.height);
        v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';
        v.animate(tram ? [{ transform: 'scale(1.012) translate(0,0)' }, { transform: 'scale(1.012) translate(.12%,.22%)' }, { transform: 'scale(1.012) translate(-.1%,.05%)' }, { transform: 'scale(1.012) translate(0,0)' }] : [{ transform: 'scale(1.02) translate(0,0)' }, { transform: 'scale(1.02) translate(.1%,.5%)' }, { transform: 'scale(1.02) translate(0,0)' }], { duration: tram ? 700 : 1500, iterations: Infinity });
        document.body.appendChild(v); return v;
      }
    } catch (e) {}
    const v = document.createElement('div');
    v.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:99;background:${tram ? '#141923' : '#9aa3a9'}`;
    document.body.appendChild(v); return v;
  },
  shut(i) {
    const w = this.win[i], f = this.el[i];
    try {
      if (w && w.SEA) {
        w.SEA.dead = true;
        if (w.SEA.sleep) w.SEA.sleep();
        w.SEA.pause = true;
        const cp = w.SEA._cp;
        if (cp && i !== PLACE) setTimeout(() => { try { cp.disconnect(); } catch (e) {} }, 500);
        const c = w.SEA.R && w.SEA.R.getContext(), ext = c && c.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
        try { w.SEA.R && w.SEA.R.dispose(); } catch (e) {}
      }
    } catch (e) {}
    if (i === PLACE) {
      this.deadTop = true; delete this.t0[i];
      for (const id of ['way', 'bar', 'dot']) { const el = $(id); if (el) el.classList.remove('on'); }
    } else {
      if (f) f.remove();
      delete this.el[i]; delete this.win[i]; delete this.t0[i];
    }
  },
  unveil(v) {
    if (!v) return;
    try { const a = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 150, fill: 'both' }); a.onfinish = () => v.remove(); } catch (e) { v.remove(); }
    setTimeout(() => v.isConnected && v.remove(), 1500);
  },
  go(k, s) { if (touch) { $('cut').classList.add('on'); setTimeout(() => location.assign((ROOT + WORLDS[k] || './') + location.search + (s.sled ? '#sled' : '#ride' + (s.dir > 0 ? '+' : '-'))), 200); return; }
    if (this.busy) return;
    this.busy = true; this.sKey = s.key || null;
    const oldAt = this.at, oldW = this.win[oldAt], v = this.still_(oldW, !s.sled);
    const hopHash = s.sled ? '#sled' : '#ride' + (s.dir > 0 ? '+' : '-');
    const hopSave = () => { try { sessionStorage.setItem('sea_hop', JSON.stringify({ ...s, key: {} })); } catch (e) {} };
    this.shut(oldAt);
    for (const i in this.el) if (+i !== PLACE) this.shut(+i);
    if (k === PLACE && this.deadTop) {
      this.sKey = null; hopSave();
      try { history.replaceState(null, '', location.pathname + location.search + hopHash); } catch (e) { location.hash = hopHash; }
      setTimeout(() => location.reload(), 60);
      return;
    }
    setTimeout(() => {
      const f = document.createElement('iframe'); f.className = 'world'; f.allow = 'fullscreen; autoplay'; f.tabIndex = -1;
      if (s.sled) f.style.background = '#9aa3a9';
      f.src = (ROOT + WORLDS[k] || './') + '?ride' + location.search.replace('?', '&');
      document.body.appendChild(f); if (v) f.after(v);
      this.el[k] = f; this.win[k] = f.contentWindow; this.at = k; delete this.t0[k];
      const t0 = performance.now(); let failed = false; f.onerror = () => { failed = true; };
      const giveUp = () => {
        this.busy = false; this.sKey = null;
        try {
          const b = f.isConnected && f.contentWindow, S_ = b && b.SEA;
          if (S_ && S_.ready) {
            if ((!s.sled || (S_.SL && S_.SL.ok)) && S_.enter) { S_.enter(s); f.classList.add('on'); this.unveil(v); return; }
            if (S_.begin) {
              S_.pause = false;
              try { b.document.getElementById('go').classList.add('gone'); b.document.getElementById('bg').style.display = 'none'; } catch (e) {}
              f.classList.add('on'); S_.begin(); this.unveil(v); return;
            }
          }
        } catch (e) {}
        this.shut(k); hopSave();
        location.assign((ROOT + WORLDS[k] || './') + location.search + hopHash);
      };
      const wait = () => {
        if (!f.isConnected) { this.busy = false; this.sKey = null; this.unveil(v); return; }
        let b = null, S_ = null, oops = false;
        try { b = f.contentWindow; S_ = b && b.SEA; const o = b && b.document && b.document.getElementById('oops'); oops = !!(o && o.style.display === 'grid'); } catch (e) {}
        const z = performance.now() - t0, ok = !!(S_ && S_.ready && S_.enter && (!s.sled || (S_.SL && S_.SL.ok)));
        if (ok) {
          try { S_.enter(s); f.classList.add('on'); this.busy = false; this.sKey = null; this.unveil(v); } catch (e) { giveUp(); }
          return;
        }
        if (failed || oops || z >= 75000) { giveUp(); return; }
        setTimeout(wait, 120);
      };
      wait();
    }, 60);
  }, // one place in VRAM at a time: capture still, free old WebGL, then mount the next
  locked() { return !!document.pointerLockElement || Object.values(this.win).some(w => { try { return !!(w && w.document && w.document.pointerLockElement); } catch (e) { return false; } }); } };
SEA.hub = hub; const other = () => hub.win[hub.at];
for (const t of ['keydown', 'keyup', 'mousemove', 'mousedown', 'mouseup', 'wheel']) addEventListener(t, e => { if (hub.at === PLACE && !hub.deadTop) return; if (hub.busy) { if (t === 'keyup' && hub.sKey) hub.sKey[e.code] = false; e.stopImmediatePropagation(); return; } const w = other(); if (!(w && w.SEA && w.SEA.feed)) { if (hub.deadTop) e.stopImmediatePropagation(); return; } e.stopImmediatePropagation(); if (e.cancelable && t !== 'keydown') e.preventDefault(); w.SEA.feed(t, e); }, { capture: true, passive: false }); // the pointer may still belong to the page one came from
SEA.feed = (t, e) => { const o = { bubbles: true, cancelable: true }; let v; if (t[0] === 'k') v = new KeyboardEvent(t, { ...o, code: e.code, key: e.key, repeat: e.repeat, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey }); else if (t === 'wheel') v = new WheelEvent(t, { ...o, deltaY: e.deltaY }); else { v = new MouseEvent(t, { ...o, clientX: e.clientX, clientY: e.clientY, button: e.button }); for (const k of ['movementX', 'movementY']) Object.defineProperty(v, k, { value: e[k] }); } cv.dispatchEvent(v); };
let prog = 0; const ring = $('ring').firstElementChild, step = p => { prog = Math.max(prog, p); ring.style.strokeDashoffset = 245 * (1 - prog); };
// ------------------------------------------------------------------ renderer
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false, preserveDrawingBuffer: Q.has('test') }); } catch (e) { return fail('这台设备打不开 3D 画面'); }
const gl = R.getContext(); R.setPixelRatio(1); R.autoClear = false; R.shadowMap.enabled = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false; R.debug.checkShaderErrors = false;
const maxTex = R.capabilities.maxTextureSize, LOW = Q.has('low') || touch || maxTex < 8192, TARGET_Q = +(Q.get('w') || 0);
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
// ------------------------------------------------------------------ fetching: what the first view needs, then the rest of the town while one walks
const FILES = SEA.files, FIRST = SEA.first.filter(n => FILES[n]), total = FIRST.reduce((s, n) => s + FILES[n][1], 0); let got = 0;
const STORE = self.caches && !Q.has('test') || Q.has('store') ? caches.open('seaside-data').catch(() => null) : null;
const CACHED = boss && boss.SEA._cached || new Set(); SEA._cached = CACHED; let cacheReady = false;
const STORE_P = STORE ? STORE.then(async c => {
  if (!c) return null;
  const here = new URL('data/', location.href).href, keep = new Set(Object.values(FILES).flatMap(f => { const u = new URL(f[0], location.href).href; return [u, ...(f[2] || []).map(p => u.slice(0, u.lastIndexOf('/') + 1) + 'p/' + p)]; }));
  for (const r of await c.keys()) { if (r.url.startsWith(here) && !keep.has(r.url)) c.delete(r); else CACHED.add(r.url); }
  cacheReady = true; return c;
}).catch(() => { cacheReady = true; return null; }) : Promise.resolve(null);
const LINE = { n: 0, q: [] };
// Adaptive multi-host scheduler: 10 independent connections (github.io x2 + 8 verified CORS mirrors), EWMA throughput/TTFB ranking, trickle abort, priority-aware hedging
const NET = SEA.NET = boss && boss.SEA.NET || (() => {
  const J = new Map(), LN = [{ h: '', c: 'same-origin' }, { h: '', c: 'omit' }, ...(SEA.HOSTS || []).map(h => ({ h, c: 'omit' }))].map(l => ({ ...l, n: 0, bad: 0, until: 0, got: 0, bw: 110000, ttfb: 1600, okN: 0 }));
  let seq = 0, tm_ = 0;
  const sha6 = async o => [...new Uint8Array(await crypto.subtle.digest('SHA-1', o))].slice(0, 6).map(v => v.toString(16).padStart(2, '0')).join('');
  const lineUrl = (l, j) => {
    if (!l.h) return j.dir + 'p/' + j.name;
    if (!j.cdn) return null;
    if (l.h === 'raw.githubusercontent.com') return `https://${l.h}/${j.cdn.replace(/^gh\//, '').replace('@', '/')}/${j.name}`;
    return `https://${l.h}/${j.cdn}/${j.name}`;
  };
  const cap = l => l.bad > 0 ? 1 : (l.okN >= 2 && l.bw > 260000) ? 3 : (l.okN >= 2 && l.bw < 55000) ? 1 : 2;
  const effPri = j => (j.place === N.first && !j.idle ? (j.first ? 3.8 : 3.4) : j.pri);
  const rank = j => effPri(j) * 1e9 - j.ord;
  const kick = () => { clearTimeout(tm_); tm_ = setTimeout(pump_, 0); };
  const N = {
    first: -1, LN, J,
    add(name, o, onk) {
      let j = J.get(name);
      if (j) {
        if (onk) { j.onk.push(onk); if (j.top) onk(j.top); }
        if (!o.idle) j.idle = false;
        if (o.pri > j.pri) { j.pri = o.pri; j.place = o.place; j.first = o.first; }
        if (o.ord !== undefined && o.ord < j.ord) j.ord = o.ord;
        if (o.cdn && !j.cdn) j.cdn = o.cdn;
      } else {
        j = { name, pri: o.pri ?? (o.idle ? 1 : 2), ord: o.ord ?? seq++, first: !!o.first, ...o, live: new Set(), top: 0, onk: onk ? [onk] : [], done: 0 };
        j.p = new Promise(r => { j.ok = r; });
        J.set(name, j);
        // Adopt early CDN prefetch kicked off in index.html while JS was loading
        const pre = SEA._pre && SEA._pre[name];
        if (pre) {
          delete SEA._pre[name];
          const me_ = { l: null, ab: { abort() {} }, t0: performance.now(), pre: 1 };
          j.live.add(me_);
          pre.then(b => {
            j.live.delete(me_);
            if (b && b.length === j.size && !j.done) {
              if (b.length > j.top) { const d = b.length - j.top; j.top = b.length; for (const f of j.onk) f(d); }
              j.done = 1; J.delete(j.name); j.ok(b);
              for (const q of j.live) q.ab.abort();
            } else if (!j.done) kick();
          });
        }
      }
      kick();
      return j.p;
    },
    boost(place) { N.first = place; for (const j of J.values()) if (j.place === place) j.idle = false; kick(); }
  };
  function pump_() {
    const now = performance.now(); let wait = 1e9;
    const Q_ = [...J.values()].sort((a, b) => rank(b) - rank(a));
    const free = Q_.filter(j => !j.live.size);
    const liveLines = LN.filter(l => l.until <= now);
    for (const l of LN) if (l.until > now) wait = Math.min(wait, l.until - now);
    // Keep dispatching to fastest available lines until every eligible line hits its adaptive cap
    for (let guard = 0; guard < 32; guard++) {
      const cand = liveLines.filter(l => l.n < cap(l));
      if (!cand.length) break;
      const topFree = free[0] || null;
      const topFreePri = topFree ? effPri(topFree) : -1;
      const refSz = topFree ? topFree.size : 262144;
      cand.sort((a, b) => ((a.ttfb + refSz / Math.max(a.bw, 15000) * 1000) * (1 + 0.45 * a.n)) - ((b.ttfb + refSz / Math.max(b.bw, 15000) * 1000) * (1 + 0.45 * b.n)));
      let picked = false;
      for (const l of cand) {
        // Priority-aware hedging: hedge slow high-priority in-flight jobs BEFORE spending fast lines on lower-priority work
        let hj = null;
        if (l.okN < 2 || l.bw >= 45000) {
          for (const q of Q_) {
            if (q.live.size !== 1) continue;
            const ep = effPri(q);
            if (topFree && ep < topFreePri) break;
            const a = [...q.live][0];
            if (a.l === l) continue;
            if (l.h && !q.cdn) continue;
            const age = now - a.t0;
            const thresh = ep >= 3.4 ? (a.n === 0 ? 1800 : 2400) : 3200;
            if (age > thresh && (!topFree || ep > topFreePri || age > 3500)) { hj = q; break; }
          }
        }
        if (hj) { run_(l, hj); picked = true; break; }
        const fi = free.findIndex(q => !l.h || q.cdn);
        if (fi >= 0) { const j = free.splice(fi, 1)[0]; run_(l, j); picked = true; break; }
      }
      if (!picked) break;
    }
    if (J.size) tm_ = setTimeout(pump_, Math.min(wait, 600));
  }
  async function run_(l, j) {
    const u = lineUrl(l, j); if (!u) return;
    const ab = new AbortController(), t0 = performance.now(), me_ = { l, ab, t0, n: 0 };
    let t, n = 0, gotFirst = 0; j.live.add(me_); l.n++;
    const alive = ms => { clearTimeout(t); t = setTimeout(() => ab.abort(), ms); };
    try {
      alive(7500);
      const r = await fetch(u, { signal: ab.signal, credentials: l.c, cache: l.bad ? 'reload' : 'default' });
      if (!r.ok) throw r.status;
      const rd = r.body.getReader(), P = [];
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        const now = performance.now();
        if (!gotFirst) { gotFirst = now - t0; l.ttfb = l.okN ? l.ttfb * 0.7 + gotFirst * 0.3 : gotFirst; }
        alive(5000);
        P.push(value); n += value.length; me_.n = n;
        if (n > j.size) throw 'long';
        if (n > j.top) { const d = n - j.top; j.top = n; for (const f of j.onk) f(d); }
        // Trickle guard: abort severely throttled connections if other healthy lines exist
        if (now - t0 > 4500 && n / ((now - t0) / 1000) < 12000 && LN.filter(x => x !== l && x.until <= now).length >= 2) throw 'slow';
      }
      clearTimeout(t);
      if (n !== j.size) throw 'short';
      const o = (P.length === 1 && P[0].byteOffset === 0 && P[0].byteLength === P[0].buffer.byteLength) ? P[0] : new Uint8Array(n);
      if (o !== P[0]) { let p = 0; for (const c of P) { o.set(c, p); p += c.length; } }
      if (self.crypto && crypto.subtle && await sha6(o) !== j.name.slice(0, 12)) throw 'wrong';
      const dt = Math.max(0.05, (performance.now() - t0) / 1000), spd = n / dt;
      l.bw = l.okN ? l.bw * 0.65 + spd * 0.35 : spd; l.okN++; l.bad = 0; l.got += n;
      if (!j.done) { j.done = 1; J.delete(j.name); j.ok(o); for (const q of j.live) if (q !== me_) q.ab.abort(); }
    } catch (e) {
      clearTimeout(t);
      if (!j.done) {
        l.bad++;
        if (e === 'slow') l.bw = Math.min(l.bw * 0.4, 25000);
        const baseWait = l.h && typeof e === 'number' ? 8000 : e === 'slow' ? 6000 : 400;
        l.until = performance.now() + Math.min(l.h ? 60000 : 5000, baseWait * 2 ** Math.min(l.bad, 5));
      }
    } finally { l.n--; j.live.delete(me_); kick(); }
  }
  return N;
})();
const cut_ = (F, base, S_ = SEA) => {
  const [url, size, P] = F, i = url.lastIndexOf('data/') + 5, dir = new URL(url.slice(0, i), base).href;
  const rootHref = new URL(S_.ROOT || ROOT || './', base).href, cdnMap = S_.CDN || SEA.CDN || {}, ps = S_.PS || SEA.PS;
  return P.map((name, k) => ({ name, dir, cdn: cdnMap[dir.slice(rootHref.length)] || '', size: Math.min(ps, size - k * ps), at: k * ps }));
};
const kept = async (box, u, size) => {
  if (!box) return null;
  const abs = new URL(u, location.href).href;
  if (cacheReady && !CACHED.has(abs)) return null;
  try { const h = await box.match(abs); if (h) { const o = new Uint8Array(await h.arrayBuffer()); if (o.length === size) return o; } } catch (e) {}
  return null;
};
const storePut = (box, u, b) => { if (!box) return; const abs = new URL(u, location.href).href; if (CACHED.has(abs)) return; CACHED.add(abs); box.put(abs, new Response(b.slice())).catch(() => { CACHED.delete(abs); }); };
let gotAll = 0, ordSeq = 0; const allBytes = Object.values(FILES).reduce((s, f) => s + f[1], 0); SEA.share = () => gotAll / allBytes;
async function get(n, pri, baseOrd) {
  const F = FILES[n]; if (!F[2]) return whole(n);
  const f = FIRST.includes(n), pVal = pri ?? (n === 'town' ? 5 : f ? 4 : 2), ord0 = baseOrd ?? (ordSeq += 10000);
  const add_ = k => { gotAll += k; if (f) { got += k; step(.84 * got / total); } };
  const box = STORE_P && await STORE_P;
  const old = await kept(box, F[0], F[1]); if (old) { add_(old.length); return old; }
  const pcs = cut_(F, location.href);
  if (pcs.length === 1) {
    const q = pcs[0], u = q.dir + 'p/' + q.name;
    let b = await kept(box, u, q.size);
    if (b) add_(b.length);
    else { b = await NET.add(q.name, { ...q, place: PLACE, pri: pVal, ord: ord0, first: f }, add_); storePut(box, u, b); }
    return b;
  }
  const parts = new Array(pcs.length);
  await Promise.all(pcs.map(async (q, k) => {
    const u = q.dir + 'p/' + q.name;
    let b = await kept(box, u, q.size);
    if (b) add_(b.length);
    else { b = await NET.add(q.name, { ...q, place: PLACE, pri: pVal, ord: ord0 + k, first: f }, add_); storePut(box, u, b); }
    parts[k] = b;
  }));
  const o = new Uint8Array(F[1]);
  for (let k = 0; k < parts.length; k++) { o.set(parts[k], pcs[k].at); parts[k] = null; }
  return o;
}
// Prefetch the next station into Cache Storage: serialized idle prefetch so walking stays smooth, full-speed as soon as user boards
const ahead = {}; hub.fetch = hub.fetch || (async (k, hot) => {
  if (k < 0 || !SEA.PS || !STORE) return;
  if (!hot && (touch || LOW || Q.has('test') || (navigator.connection && navigator.connection.saveData))) return;
  if (hot) NET.boost(k);
  const st_ = ahead[k];
  if (st_ && (st_.hot || !hot)) return;
  if (st_) st_.hot = true;
  else ahead[k] = { hot: !!hot, S: null };
  try {
    const base = new URL(ROOT + WORLDS[k] || './', location.href).href;
    const S_ = ahead[k].S || (ahead[k].S = new Function(await (await fetch(base + 'data/files.js', { cache: 'no-cache' })).text() + ';return SEA')());
    const box = await STORE_P; if (!box) return;
    const list = [...(S_.first || []), ...(S_.then || [])], firstSet = new Set(S_.first || []);
    if (!hub.prefTot[k]) { hub.prefTot[k] = list.reduce((s, n) => s + (S_.files[n] ? S_.files[n][1] : 0), 0); hub.prefGot[k] = 0; }
    let ord = 0;
    for (const n of list) {
      const F = S_.files[n]; if (!F || !F[2]) continue;
      const isF = firstSet.has(n), absF = new URL(F[0], base).href;
      if (CACHED.has(absF)) { hub.prefGot[k] += F[1]; continue; }
      for (const q of cut_(F, base, S_)) {
        if (SEA.dead) return;
        const u = q.dir + 'p/' + q.name;
        if (CACHED.has(u)) { hub.prefGot[k] += q.size; continue; }
        const p_ = NET.add(q.name, { ...q, place: k, idle: !ahead[k].hot, first: isF, pri: isF ? 1.5 : 1, ord: ord++ }, d => { hub.prefGot[k] = (hub.prefGot[k] || 0) + d; })
          .then(b => storePut(box, u, b)).catch(() => {});
        if (!ahead[k].hot) { await p_; await new Promise(r => setTimeout(r, 220)); }
      }
    }
  } catch (e) { delete ahead[k]; }
});
async function whole(n) { // fallback when files are not chunked
  const f = FIRST.includes(n), add_ = k => { gotAll += k; if (f) { got += k; step(.84 * got / total); } }, box = STORE_P && await STORE_P;
  const hit = await kept(box, FILES[n][0], FILES[n][1]); if (hit) { add_(hit.length); return hit; }
  while (LINE.n >= 5) await new Promise(r => LINE.q.push(r)); LINE.n++; const P = [], [url, size] = FILES[n], mark = url.split('?')[1]; let mine = 0, bad = 0, tm_;
  try { for (let k = 0; ; k++) { const ab = new AbortController(), alive = () => { clearTimeout(tm_); tm_ = setTimeout(() => ab.abort(), 15000); }, from = mine, drop = () => { add_(-mine); mine = P.length = 0; };
    try { if (mine < size) { alive(); const r = await fetch(url, mine ? { signal: ab.signal, headers: { Range: `bytes=${mine}-` }, cache: 'no-store' } : { signal: ab.signal, cache: bad ? 'reload' : 'default' }); if (!r.ok) throw new Error(n + ' ' + r.status); if (mine && r.status !== 206) drop();
        const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); P.push(value); mine += value.length; add_(value.length); } } clearTimeout(tm_);
      if (mine < size) throw new Error(n + ' short'); const o = new Uint8Array(mine); let p = 0; for (const c of P) { o.set(c, p); p += c.length; }
      if (mine > size || mark && self.crypto && crypto.subtle && [...new Uint8Array(await crypto.subtle.digest('SHA-1', o))].slice(0, 4).map(v => v.toString(16).padStart(2, '0')).join('') !== mark) { drop(); if (++bad > 3) { bad = 99; } throw new Error(n + ' is not what it should be'); }
      storePut(box, url, o); return o; }
    catch (e) { clearTimeout(tm_); if (bad > 3) throw e; if (mine > from) k = 0; await new Promise(r => setTimeout(r, 400 * 2 ** Math.min(k, 4))); } } } finally { LINE.n--; const r = LINE.q.shift(); if (r) r(); } }
if (typeof DecompressionStream === 'undefined') return fail('请换一个新一点的浏览器');
const load = {}; FIRST.forEach((n, idx) => { load[n] = get(n, n === 'town' ? 5 : 4, idx * 10000); load[n].catch(() => {}); });
// Worker pool: v1/v2 geometry & night unpacking, meshopt index + parallelogram/octahedral/YCoCg decoding, 3D Perlin noise, lawn, gunzip
const workPool = (() => { const src = `
const LF = [[0,0,0],[0,.35,-.01],[0,.7,-.02],[0,1,-.12],[-.2,.09,.05],[-.37,.32,.1],[-.33,.6,.08],[-.15,.84,0],[.2,.09,.05],[.37,.32,.1],[.33,.6,.08],[.15,.84,0]], LI = [0,1,4,4,1,5,5,1,6,1,2,6,6,2,7,7,2,3,0,8,1,8,9,1,9,10,1,1,10,2,10,11,2,11,3,2], BI = [0,1,2,0,2,3,3,2,4], BU = [0,0,1,0,1,.6,0,.6,.5,1];
const LN = LF.map(() => [0, 0, 0]); for (let t = 0; t < 36; t += 3) { const [a, b, c] = [LF[LI[t]], LF[LI[t + 1]], LF[LI[t + 2]]], u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) LN[LI[t + k]][i] += n[i]; } for (const n of LN) { const l = Math.hypot(...n); for (let i = 0; i < 3; i++) n[i] /= l; }
const F32 = new Float32Array(1), U32 = new Uint32Array(F32.buffer);
function toHalf(v) { F32[0] = v; const x = U32[0], s = (x >> 16) & 0x8000, e = ((x >> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) return e < -10 ? s : s | ((m | 0x800000) >> (14 - e)); if (e >= 31) return s | 0x7c00; return s | (e << 10) | (m >> 13); }
function makeNoise() {
  const N = 96, C = 24, S = N / C, g = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]], pr = new Uint8Array(C * C * C);
  let sd = 9; for (let i = 0; i < pr.length; i++) { sd = (sd * 1103515245 + 12345) & 0x7fffffff; pr[i] = (sd >> 12) % 12; }
  const v = new Float32Array(N * N * N), f = t => t * t * t * (t * (t * 6 - 15) + 10), mix = (a, b, k) => a + (b - a) * k;
  const at = (x, y, z, a, b, c) => { const q = g[pr[(x % C) + C * ((y % C) + C * (z % C))]]; return q[0] * a + q[1] * b + q[2] * c; };
  for (let k = 0, i = 0; k < N; k++) { const z0 = k / S | 0, c = k / S - z0, w = f(c); for (let j = 0; j < N; j++) { const y0 = j / S | 0, b = j / S - y0, vv = f(b); for (let l = 0; l < N; l++, i++) { const x0 = l / S | 0, a = l / S - x0, u = f(a);
    v[i] = mix(mix(mix(at(x0, y0, z0, a, b, c), at(x0 + 1, y0, z0, a - 1, b, c), u), mix(at(x0, y0 + 1, z0, a, b - 1, c), at(x0 + 1, y0 + 1, z0, a - 1, b - 1, c), u), vv), mix(mix(at(x0, y0, z0 + 1, a, b, c - 1), at(x0 + 1, y0, z0 + 1, a - 1, b, c - 1), u), mix(at(x0, y0 + 1, z0 + 1, a, b - 1, c - 1), at(x0 + 1, y0 + 1, z0 + 1, a - 1, b - 1, c - 1), u), vv), w); } } }
  const d = new Uint16Array(N * N * N * 4), s = S / 2;
  for (let k = 0, i = 0; k < N; k++) { const km = (k + N - 1) % N, kp = (k + 1) % N; for (let j = 0; j < N; j++) { const jm = (j + N - 1) % N, jp = (j + 1) % N; for (let l = 0; l < N; l++, i++) { const lm = (l + N - 1) % N, lp = (l + 1) % N;
    d[i * 4] = toHalf(v[i]); d[i * 4 + 1] = toHalf((v[lp + N * (j + N * k)] - v[lm + N * (j + N * k)]) * s); d[i * 4 + 2] = toHalf((v[l + N * (jp + N * k)] - v[l + N * (jm + N * k)]) * s); d[i * 4 + 3] = toHalf((v[l + N * (j + N * kp)] - v[l + N * (j + N * km)]) * s); } } }
  return d;
}
function unbyte(buf, off, n, s, c) {
  const m = n / c, a = new (s === 1 ? Uint8Array : s === 2 ? Uint16Array : Uint32Array)(n);
  for (let k = 0; k < c; k++) for (let b = 0; b < s; b++) {
    const p = off + (k * s + b) * m, h = 8 * b;
    if (b === 0) for (let i = 0, j = k; i < m; i++, j += c) a[j] = buf[p + i];
    else for (let i = 0, j = k; i < m; i++, j += c) a[j] |= buf[p + i] << h;
  }
  return a;
}
function decMeshopt(buf, off, n, s) {
  const nt = n / 3, dv = new DataView(buf.buffer, buf.byteOffset + off, 8);
  const codeLen = dv.getUint32(0, true);
  let cp = off + 8, dp = cp + codeLen, efP = 0, vfP = 0, nxt = 0;
  const out = new (s === 2 ? Uint16Array : Uint32Array)(n);
  const efA = new Int32Array(16).fill(-1), efB = new Int32Array(16).fill(-1), vf = new Int32Array(16).fill(-1);
  for (let ti = 0, op = 0; ti < nt; ti++) {
    const code = buf[cp++], hi = code >> 4, lo = code & 15;
    let a, b, c;
    if (hi < 15) {
      const idx = (efP - 1 - hi) & 15; a = efA[idx]; b = efB[idx];
      if (lo === 0) c = nxt++;
      else if (lo < 15) c = vf[(vfP - lo) & 15];
      else { let v = 0, sh = 0, by; do { by = buf[dp++]; v |= (by & 127) << sh; sh += 7; } while (by & 128); c = nxt - v; }
      efA[efP] = c; efB[efP] = b; efP = (efP + 1) & 15;
      efA[efP] = a; efB[efP] = c; efP = (efP + 1) & 15;
      vf[vfP] = c; vfP = (vfP + 1) & 15;
    } else {
      if (lo & 1) a = nxt++; else { let v = 0, sh = 0, by; do { by = buf[dp++]; v |= (by & 127) << sh; sh += 7; } while (by & 128); a = nxt - v; }
      if (lo & 2) b = nxt++; else { let v = 0, sh = 0, by; do { by = buf[dp++]; v |= (by & 127) << sh; sh += 7; } while (by & 128); b = nxt - v; }
      if (lo & 4) c = nxt++; else { let v = 0, sh = 0, by; do { by = buf[dp++]; v |= (by & 127) << sh; sh += 7; } while (by & 128); c = nxt - v; }
      efA[efP] = b; efB[efP] = a; efP = (efP + 1) & 15;
      efA[efP] = c; efB[efP] = b; efP = (efP + 1) & 15;
      efA[efP] = a; efB[efP] = c; efP = (efP + 1) & 15;
      vf[vfP] = a; vfP = (vfP + 1) & 15;
      vf[vfP] = b; vfP = (vfP + 1) & 15;
      vf[vfP] = c; vfP = (vfP + 1) & 15;
    }
    out[op++] = a; out[op++] = b; out[op++] = c;
  }
  return out;
}
function buildPreds(I, nv) {
  const seen = new Uint8Array(nv), ord = new Int32Array(nv), pa = new Int32Array(nv), pb = new Int32Array(nv), pc = new Int32Array(nv), pm = new Uint8Array(nv);
  const htA = new Int32Array(4096).fill(-1), htB = new Int32Array(4096).fill(-1), htC = new Int32Array(4096).fill(-1);
  let op = 0, prev = 0;
  for (let ti = 0; ti < I.length; ti += 3) {
    const v0 = I[ti], v1 = I[ti + 1], v2 = I[ti + 2];
    for (let k = 0; k < 3; k++) {
      const a = k === 0 ? v0 : k === 1 ? v1 : v2, b = k === 0 ? v1 : k === 1 ? v2 : v0, v = k === 0 ? v2 : k === 1 ? v0 : v1;
      if (!seen[v]) {
        ord[op] = v;
        if (seen[a] && seen[b]) {
          const sl = (Math.imul(b, 2654435761) ^ Math.imul(a, 2246822519)) & 4095;
          if (htA[sl] === b && htB[sl] === a && htC[sl] !== v && seen[htC[sl]]) { pm[v] = 2; pa[v] = a; pb[v] = b; pc[v] = htC[sl]; }
          else { pm[v] = 1; pa[v] = a; }
        } else if (seen[a]) { pm[v] = 1; pa[v] = a; }
        else if (seen[b]) { pm[v] = 1; pa[v] = b; }
        else { pm[v] = 0; pa[v] = op > 0 ? prev : -1; }
        seen[v] = 1; prev = v; op++;
      }
    }
    let sl = (Math.imul(v0, 2654435761) ^ Math.imul(v1, 2246822519)) & 4095; htA[sl] = v0; htB[sl] = v1; htC[sl] = v2;
    sl = (Math.imul(v1, 2654435761) ^ Math.imul(v2, 2246822519)) & 4095; htA[sl] = v1; htB[sl] = v2; htC[sl] = v0;
    sl = (Math.imul(v2, 2654435761) ^ Math.imul(v0, 2246822519)) & 4095; htA[sl] = v2; htB[sl] = v0; htC[sl] = v1;
  }
  if (op < nv) for (let v = 0; v < nv; v++) if (!seen[v]) { ord[op] = v; pm[v] = 0; pa[v] = op > 0 ? prev : -1; prev = v; op++; }
  return { ord, pm, pa, pb, pc };
}
function unpred(zz, P, c, mask, maxMode) {
  const { ord, pm, pa, pb, pc } = P, nv = ord.length, out = new (mask === 255 ? Uint8Array : Uint16Array)(nv * c);
  for (let k = 0; k < nv; k++) {
    const vi = ord[k], mode = pm[vi] < maxMode ? pm[vi] : maxMode, o = vi * c, ia = pa[vi] * c, ib = pb[vi] * c, ic = pc[vi] * c;
    if (mode === 2) { for (let j = 0; j < c; j++) { const z = zz[o + j]; out[o + j] = (out[ia + j] + out[ib + j] - out[ic + j] + ((z >>> 1) ^ -(z & 1))) & mask; } }
    else if (mode === 1 || pa[vi] >= 0) { for (let j = 0; j < c; j++) { const z = zz[o + j]; out[o + j] = (out[ia + j] + ((z >>> 1) ^ -(z & 1))) & mask; } }
    else { for (let j = 0; j < c; j++) { const z = zz[o + j]; out[o + j] = ((z >>> 1) ^ -(z & 1)) & mask; } }
  }
  return out;
}
function grow(q, B, A, C) {
  const n = q.un, nv = q.unit, N = n * nv, P = new Uint16Array(N * 4), R = new Int8Array(N * 4), T = new Uint16Array(N * 2), K = new Uint8Array(N * 4), Ix = nv === 5 ? BI : LI, I = new (N > 65535 ? Uint32Array : Uint16Array)(n * Ix.length), X = q.nl ? new Float32Array(N * 3) : null, S = q.sc.map(v => v / 127), D = new Int8Array(A.buffer), na = D.length / n, L = q.lo, E = q.ex.map(v => 65535 / v), Fx = q.uex.map(v => v / 65535), ust = q.ust || [1, 1, 1];
  for (let i = 0; i < n; i++) {
    const b = i * na, bx = Math.min(65535, B[i * 3] * ust[0]), by = Math.min(65535, B[i * 3 + 1] * ust[1]), bz = Math.min(65535, B[i * 3 + 2] * ust[2]);
    const x = q.ulo[0] + bx * Fx[0], y = q.ulo[1] + by * Fx[1], z = q.ulo[2] + bz * Fx[2];
    let a0, a1, a2, a3, a4, a5, a6 = 0, a7 = 0, a8 = 0;
    if (nv === 5) { a0 = D[b] * S[0]; a1 = D[b + 1] * S[1]; a2 = 0; a3 = D[b + 2] * S[2]; a4 = D[b + 3] * S[3]; a5 = D[b + 4] * S[4]; a6 = D[b + 5] * S[5]; a7 = D[b + 6] * S[6]; a8 = D[b + 7] * S[7]; }
    else { a0 = D[b] * S[0]; a1 = D[b + 1] * S[1]; a2 = D[b + 2] * S[2]; a3 = D[b + 3] * S[3]; a4 = D[b + 4] * S[4]; a5 = D[b + 5] * S[5]; }
    let nx = a1 * a5 - a2 * a4, ny = a2 * a3 - a0 * a5, nz = a0 * a4 - a1 * a3, nl = Math.hypot(nx, ny, nz) + 1e-9; nx /= nl; ny /= nl; nz /= nl; const w = Math.hypot(a0, a1, a2) + 1e-9, t = Math.hypot(a3, a4, a5) + 1e-9;
    for (let j = 0; j < nv; j++) { const o = i * nv + j, p = o * 4; let px, py, pz, rx, ry, rz, u, v;
      if (nv === 5) { const s = j === 0 ? -1 : j === 1 ? 1 : j === 2 ? .75 : j === 3 ? -.75 : 0, m = j === 2 || j === 3 ? 1 : 0, e = j === 4 ? 1 : 0; px = a0 * s + a3 * m + a6 * e; py = a1 * s + a4 * m + a7 * e; pz = a5 * m + a8 * e; rx = nx; ry = ny; rz = nz; u = BU[j * 2]; v = BU[j * 2 + 1]; }
      else { const f = LF[j], g = LN[j]; px = a0 * f[0] + a3 * f[1] + nx * t * f[2]; py = a1 * f[0] + a4 * f[1] + ny * t * f[2]; pz = a2 * f[0] + a5 * f[1] + nz * t * f[2]; rx = a0 / w * g[0] + a3 / t * g[1] + nx * g[2]; ry = a1 / w * g[0] + a4 / t * g[1] + ny * g[2]; rz = a2 / w * g[0] + a5 / t * g[1] + nz * g[2]; u = f[0] + .5; v = f[1]; }
      P[p] = (x + px - L[0]) * E[0] + .5; P[p + 1] = (y + py - L[1]) * E[1] + .5; P[p + 2] = (z + pz - L[2]) * E[2] + .5; P[p + 3] = C[i * 4 + 3] / 252 * 65535; R[p] = rx * 127; R[p + 1] = ry * 127; R[p + 2] = rz * 127; T[o * 2] = u * 65535; T[o * 2 + 1] = v * 65535; K[p] = C[i * 4]; K[p + 1] = C[i * 4 + 1]; K[p + 2] = C[i * 4 + 2]; K[p + 3] = 255; if (X) { X[o * 3] = x; X[o * 3 + 1] = y; X[o * 3 + 2] = z; } }
    for (let j = 0; j < Ix.length; j++) I[i * Ix.length + j] = Ix[j] + i * nv;
  }
  return [P, R, T, K, I, X];
}
async function gunzip(z) { return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
onmessage = async e => {
  const { id, op, z, L, Q, V2 } = e.data;
  try {
    if (op === 'noise') { const d = makeNoise(); postMessage({ id, out: d }, [d.buffer]); return; }
    if (op === 'gunzip') { const d = await gunzip(z); postMessage({ id, out: d }, [d.buffer]); return; }
    if (op === 'lawn') {
      const w = 584, h = 470, n = w * h, K = 7, b = await gunzip(z), hasN = b.length >= n * 10;
      const Z = new Float32Array(n), P0 = new Uint8Array(n * 4), P1 = hasN ? new Uint8Array(n * 4) : null;
      for (let j = 0, i = 0; j < h; j++) for (let x = 0, v = 0; x < w; x++, i++) { v = (v + (b[i] | (b[n + i] << 8))) & 65535; Z[i] = v / 65535 * 60 - 12; }
      for (let k = 0; k < 4; k++) { const o = n * (2 + k); for (let j = 0, i = 0; j < h; j++) for (let x = 0, v = 0; x < w; x++, i++) { v = (v + b[o + i]) & 255; P0[i * 4 + k] = v; } }
      if (P1) for (let k = 0; k < 4; k++) { const o = n * (6 + k); for (let j = 0, i = 0; j < h; j++) for (let x = 0, v = 0; x < w; x++, i++) { v = (v + b[o + i]) & 255; P1[i * 4 + k] = v; } }
      const nx = w / K | 0, ny = h / K | 0, tz = new Float32Array(nx * ny * 2);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let a = 1e9, mx = -1e9; for (let vv = 0; vv < K; vv++) for (let uu = 0; uu < K; uu++) { const q = (j * K + vv) * w + i * K + uu; if (P0[q * 4 + 3] > 30) { if (Z[q] < a) a = Z[q]; if (Z[q] > mx) mx = Z[q]; } } tz[(j * nx + i) * 2] = a; tz[(j * nx + i) * 2 + 1] = mx; }
      const tr = [Z.buffer, P0.buffer, tz.buffer]; if (P1) tr.push(P1.buffer);
      postMessage({ id, out: { Z, P0, P1, tz } }, tr); return;
    }
    if (op === 'lawnN') {
      const w = 584, h = 470, n = w * h, b = await gunzip(z), P1 = new Uint8Array(n * 4);
      for (let k = 0; k < 4; k++) { const o = n * k; for (let j = 0, i = 0; j < h; j++) for (let x = 0, v = 0; x < w; x++, i++) { v = (v + b[o + i]) & 255; P1[i * 4 + k] = v; } }
      postMessage({ id, out: P1 }, [P1.buffer]); return;
    }
    const buf = await gunzip(z), out = new Array(L.length);
    for (let idx = 0; idx < L.length; idx++) {
      const [off, n, s, c, kind] = L[idx];
      if (kind === 'm') { out[idx] = decMeshopt(buf, off, n, s); continue; }
      if (kind === 'p2' || kind === 'o2' || kind === 'u2' || kind === 'u1' || kind === 'l2') { out[idx] = unbyte(buf, off, n, s, c); continue; }
      const a = unbyte(buf, off, n, s, c);
      if (kind === 'd' || kind === 'ny' || kind === 'uy') {
        for (let k = 0; k < c; k++) { let v = 0; for (let j = k; j < n; j += c) { const zz = a[j]; v += (zz >>> 1) ^ -(zz & 1); a[j] = v; } }
        if (kind === 'ny') {
          for (let j = 0; j < n; j += 4) { const g = a[j], rg = a[j + 1], bg = a[j + 2], sk = a[j + 3]; a[j] = ((g + rg) & 255) * 2; a[j + 1] = (g & 255) * 2; a[j + 2] = ((g + bg) & 255) * 2; a[j + 3] = sk * 2; }
        } else if (kind === 'uy') {
          for (let j = 0; j < n; j += 4) { const g = a[j], rg = a[j + 1], bg = a[j + 2], vr = a[j + 3]; a[j] = Math.min(255, ((g + rg) & 255) * 3); a[j + 1] = Math.min(255, (g & 255) * 3); a[j + 2] = Math.min(255, ((g + bg) & 255) * 3); a[j + 3] = Math.min(252, vr * 4); }
        }
      } else if (kind === 'i') {
        let top = 0; for (let i = 0; i < n; i++) { const x = top - a[i]; if (x === top) top++; a[i] = x; }
      }
      out[idx] = a;
    }
    if (V2 && V2.length) {
      for (const c of V2) {
        const P = buildPreds(out[c.iAt], c.nv), nv = c.nv;
        if (c.pAt >= 0) {
          const p3 = unpred(out[c.pAt], P, 3, 65535, 2), pw = c.pwAt >= 0 ? out[c.pwAt] : null, st = c.st || [1, 1, 1];
          const p4 = new Uint16Array(nv * 4);
          for (let i = 0; i < nv; i++) { const s3 = i * 3, d4 = i * 4; p4[d4] = Math.min(65535, p3[s3] * st[0]); p4[d4 + 1] = Math.min(65535, p3[s3 + 1] * st[1]); p4[d4 + 2] = Math.min(65535, p3[s3 + 2] * st[2]); p4[d4 + 3] = pw ? pw[i] * 771 : 0; }
          out[c.pAt] = p4; if (c.pwAt >= 0) out[c.pwAt] = null;
        }
        if (c.nrAt >= 0) {
          const o2 = unpred(out[c.nrAt], P, 2, 255, 1), nr = new Int8Array(nv * 4), q = 127 / (c.nq || 1);
          for (let i = 0; i < nv; i++) {
            const ox = ((o2[i * 2] << 24) >> 24) / q, oy = ((o2[i * 2 + 1] << 24) >> 24) / q, oz = 1 - Math.abs(ox) - Math.abs(oy);
            let nx = ox, ny = oy; if (oz < 0) { nx = (1 - Math.abs(oy)) * (ox >= 0 ? 1 : -1); ny = (1 - Math.abs(ox)) * (oy >= 0 ? 1 : -1); }
            const il = 127 / (Math.hypot(nx, ny, oz) || 1), d4 = i * 4;
            nr[d4] = Math.round(nx * il); nr[d4 + 1] = Math.round(ny * il); nr[d4 + 2] = Math.round(oz * il); nr[d4 + 3] = 0;
          }
          out[c.nrAt] = nr;
        }
        if (c.uvAt >= 0) {
          const u = unpred(out[c.uvAt], P, 2, 65535, L[c.uvAt][4] === 'u2' ? 2 : 1), su = c.su;
          if (su && (su[0] !== 1 || su[1] !== 1)) for (let i = 0; i < nv * 2; i += 2) { u[i] = Math.min(65535, u[i] * su[0]); u[i + 1] = Math.min(65535, u[i + 1] * su[1]); }
          out[c.uvAt] = u;
        }
        if (c.lAt >= 0) {
          const ly = unpred(out[c.lAt], P, 3, 255, 1), l4 = new Uint8Array(nv * 4), ls = c.ls || 3, sun = c.sun ?? 255;
          for (let i = 0; i < nv; i++) { const s3 = i * 3, d4 = i * 4, g = ly[s3], rg = ly[s3 + 1], bg = ly[s3 + 2]; l4[d4] = Math.min(255, ((g + rg) & 255) * ls); l4[d4 + 1] = Math.min(255, (g & 255) * ls); l4[d4 + 2] = Math.min(255, ((g + bg) & 255) * ls); l4[d4 + 3] = sun; }
          out[c.lAt] = l4;
        }
      }
    }
    const made = Q.map(q => { const r = grow(q, out[q.at], out[q.at + 1], out[q.at + 2]); out[q.at] = out[q.at + 1] = out[q.at + 2] = null; return r; });
    postMessage({ id, out, made }, [...out, ...made.flat()].filter(Boolean).map(a => a.buffer));
  } catch (x) { postMessage({ id, x: String(x) }); }
};`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const nw = Math.min(3, Math.max(1, navigator.hardwareConcurrency || 2));
  const pool = Array.from({ length: nw }, () => ({ w: new Worker(url), busy: 0 }));
  const wait = {}; let k = 0;
  for (const item of pool) item.w.onmessage = e => {
    item.busy--; const p = wait[e.data.id]; delete wait[e.data.id];
    e.data.x ? p[1](new Error(e.data.x)) : p[0](e.data);
  };
  return (msg, xfer = []) => new Promise((a, b) => {
    let best = pool[0]; for (const p of pool) if (p.busy < best.busy) best = p;
    best.busy++; wait[++k] = [a, b]; best.w.postMessage({ ...msg, id: k }, xfer);
  });
})();
const work = (z, L, Q, V2 = []) => { if (z.byteLength < 4096) z = z.slice(); return workPool({ op: 'unpack', z, L, Q, V2 }, [z.buffer]); }; // two tiny files may be one and the same buffer
const specs = o => { const L = [], f = v => { if (Array.isArray(v) && v.length === 5 && typeof v[4] === 'string') L.push(v); else if (v && typeof v === 'object') for (const k in v) f(v[k]); }; f(o); return L; };
const kin = o => { const L = [], f = v => { if (v && typeof v === 'object') { if (v.unit) L.push(v); else for (const k in v) f(v[k]); } }; f(o); return L; };
const v2Chunks = o => { const L = [], f = v => { if (v && typeof v === 'object') { if (v.v === 2 && v.i) L.push(v); else for (const k in v) f(v[k]); } }; f(o); return L; };
const unpack = async (z, man) => {
  const L = specs(man), K = kin(man), V2 = v2Chunks(man);
  const idxOf = s => s ? L.indexOf(s) : -1;
  const o = await work(z, L, K.map(({ unit, un, ulo, uex, sc, lo, ex, nl, ub, ust }) => ({ unit, un, ulo, uex, sc, lo, ex, nl, ust, at: L.indexOf(ub) })),
    V2.map(c => ({ nv: c.n, iAt: idxOf(c.i), pAt: idxOf(c.p), pwAt: idxOf(c.pw), nrAt: idxOf(c.nr), uvAt: idxOf(c.uv), lAt: idxOf(c.l), st: c.st, su: c.su, nq: c.nq, ls: c.ls, sun: c.sun })));
  L.forEach((s, i) => { s.a = o.out[i]; });
  K.forEach((q, i) => { const s = a => { const v = [0, a.length, a.BYTES_PER_ELEMENT, 1, 'g']; v.a = a; return v; }, r = o.made[i]; q.p = s(r[0]); q.nr = s(r[1]); q.uv = s(r[2]); q.ue = [1, 1]; q.l = s(r[3]); q.i = s(r[4]); if (r[5]) q.x = s(r[5]); delete q.ub; delete q.ua; delete q.ul; });
}, arr = (s, C) => new C(s.a.buffer);
// ------------------------------------------------------------------ textures: decode all FIRST textures in parallel while geometry downloads & unpacks
const T = {}, TU = {}; const FAR_ = {}, REP = ['wood', 'stone', 'conc', 'asph', 'teal', 'rust', 'sand'], KEYS = [...REP, 'sky0', 'sky1', 'sky2', 'puddle', 'sign', 'signJP2']; for (const k of KEYS) TU[k] = { value: null };
// Start 3D Perlin noise generation in background worker immediately while FIRST downloads run
const noiseP = workPool({ op: 'noise' }).then(({ out }) => {
  const N = 96, t = T.noise = new THREE.Data3DTexture(out, N, N, N);
  t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 4; t.needsUpdate = true; R.initTexture(t); return t;
});
async function tex(file) { if (SEA.dead) return; const n = file.replace(/_s$/, ''), blob = new Blob([await (load[file] || get(file))], { type: 'image/webp' }); delete load[file]; if (SEA.dead) return; const o = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    let bmp = await createImageBitmap(blob, o); const lim = LOW ? (n.startsWith('sky') || n === 'puddle' || n.startsWith('sign') ? 4096 : REP.includes(n) ? 1024 : 2048) : (n.startsWith('sky') ? Math.min(4096, maxTex) : Math.min(2048, maxTex));
    if (Math.max(bmp.width, bmp.height) > lim && !n.startsWith('sp')) { const s = lim / Math.max(bmp.width, bmp.height); const b2 = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * s), resizeHeight: Math.round(bmp.height * s), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); bmp.close(); bmp = b2; }
    const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = n === 'puddle' ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = n.startsWith('sky') ? THREE.ClampToEdgeWrapping : REP.includes(n) ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = REP.includes(n) || n === 'puddle' ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = n.startsWith('sky') ? 1 : LOW ? 4 : 8; t.needsUpdate = true; const q_ = nap(true); if (q_) await q_; if (SEA.dead) { bmp.close(); return; } R.initTexture(t); bmp.close(); const old = TU[n].value; TU[n].value = T[n] = t; if (old) old.dispose(); }
const texFirstP = Promise.all(FIRST.filter(n => FILES[n][0].includes('.webp') && !n.startsWith('scan_')).map(n => tex(n)));
// ------------------------------------------------------------------ materials
const townRaw = await load.town; delete load.town;
const townBytes = townRaw[0] === 0x1f && townRaw[1] === 0x8b ? (await workPool({ op: 'gunzip', z: townRaw }, [townRaw.buffer])).out : townRaw;
const TOWN = JSON.parse(new TextDecoder().decode(townBytes)), M = TOWN.base, HX = SEA.H, PZ = HX.PZ, SEAZ = HX.SEAZ, ZR = HX.ZR, STZ = HX.STZ, RY = HX.RY;
await noiseP;
const lin = h => { const r = parseInt(h.slice(1), 16), f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return new V3(f(r >> 16), f(r >> 8 & 255), f(r & 255)); };
const v4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), M4 = () => new THREE.Matrix4(), V2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
const palT = (() => { const n = M.pal.length, d = new Float32Array(n * 12); M.pal.forEach((p, i) => d.set(p, i * 12)); const t = new THREE.DataTexture(d, 3, n, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const SUN = new V3(.44604, .74233, -.5).normalize(), U = { uGale: { value: new THREE.Vector4() }, uWd: { value: new V3(0, 1, 0) }, uScanOn: { value: 0 }, uScan: { value: (() => { const t = new THREE.DataArrayTexture(new Uint8Array(32).fill(128), 1, 1, 8); t.needsUpdate = true; return t; })() }, uT: { value: 0 }, uEye: { value: new V3() }, uN: { value: T.noise }, uSky: TU.sky0, uSkyB: TU.sky1, uSkyC: TU.sky2, uLampM: { value: null }, SUNC: { value: new V3(1, .57758, .35153).multiplyScalar(6.6) }, HAZE: { value: new V3(.39676, .521, .7454).multiplyScalar(.75) }, AMB: { value: new V3(.30947, .39157, .82279) }, uW: { value: new V3(1, 0, 0) }, uDayL: { value: new V3(1, 1, 1) }, uLampL: { value: new V3() }, uSkyL: { value: new V3() }, uCardL: { value: new V3(1, 1, 1) }, uGlow: { value: v4(1, 1, .55, 0) },
  uLp: { value: Array.from({ length: 18 }, () => v4(0, 0, 0, 0)) }, uLc: { value: Array.from({ length: 18 }, () => new V3()) }, uPet: { value: null }, uExt: { value: 1 }, uS0: { value: null }, uS1: { value: null }, uST: { value: null }, uG: { value: null }, uM0: { value: M4() }, uM1: { value: M4() }, uMT: { value: M4() }, uMG: { value: M4() }, uPx0: { value: V2() }, uPx1: { value: V2() }, uPxT: { value: V2() }, uTun: { value: v4(-28, -20.5, 86.5, 94) }, uRefl: { value: null }, uReflOn: { value: 0 }, uReflP: { value: M4() }, uRes: { value: V2(1, 1) }, uSeaZ: { value: SEAZ }, uGain: { value: 1.15 }, uSl: { value: .34 }, uPal: { value: palT }, uMiss: { value: null }, uMissK: { value: 0 }, uTunO: { value: 0 }, uFill: { value: new V3() }, uLz: { value: null }, uLa: { value: null }, uLn: { value: null }, uGust: { value: v4(-99, 0, 13, 0) }, uTop: { value: null }, uFall: { value: .6 }, uHallOn: { value: 0 } };
const tx = (m, r, s, b, g, sa, va, t) => ({ k: 'TEXD', map: m, P: v4(r, s * .08, 0, b * .01), Q: v4(g, sa, va, 0), tint: t || '#ffffff', fallen: 0 }), pl = (c, r, s, me, va, n = 0, sc = 8, x = {}) => ({ k: 'PLAIN', col: c, P: v4(r, s * .08, me, 0), Q: v4(sc, 1, va, n), ...x }), lf = (a, b, c, x = {}) => ({ k: 'LEAF', col: a, c1: b, c2: c, tt: '#fff0a0', thin: .38, P: v4(.55, .02, 0, 0), Q: v4(1, 1, 0, 0), ...x });
const MAT = {
  wood: tx('wood', .72, .25, .5, 1.55, .8, .4), woodL: tx('wood', .7, .25, .5, 1.9, .8, .4, '#ffe9d2'), woodR: tx('wood', .7, .25, .5, 1.6, .85, .4, '#ffdcc8'), teal: tx('teal', .7, .25, .45, 1.45, 1.25, .3), rust: tx('rust', .5, .4, .2, 1.25, 1, .35), conc: tx('conc', .8, .2, .4, 1.05, 1, .25, '#fff3ea'), stone: tx('stone', .8, .22, .55, 1.6, .55, 0, '#fff4e2'), sign: { ...tx('sign', .55, .3, .5, 1, 1, 0), Q: v4(1, 1, 0, 1), fallen: 0 }, signJP2: { ...tx('signJP2', .55, .3, .5, 1, 1, 0), Q: v4(1, 1, 0, 1), fallen: 0 }, roof: { k: 'ROOF', P: v4(.34, .045, 0, 0), Q: v4(1, 1, 0, 0) }, mural: { k: 'MURAL', P: v4(.5, .035, 0, 0), Q: v4(1, 1, 0, 0) }, ...Object.fromEntries([['carved', 1], ['lotus', 2], ['lotusd', 3], ['scroll', 4]].map(([n, k]) => [n, { k: 'RELIEF', P: v4(.8, .03, 0, 0), Q: v4(k, 1, 0, 0) }])),
  ...Object.fromEntries([['court', .62, .31, .455, .545, '#6e7371', '#565c5c'], ['top', .8, .4, .475, .565, '#7a7e7a', '#60666a'], ['way', 1.55, 2.3, .535, .635, '#92958f', '#7c807c'], ['way2', .5, .25, .515, .615, '#6c7170', '#545a5a']].map(([n, a, b, c, d, e, f]) => [n, { k: 'PAVE', col: e, c1: f, P: v4(.6, .04, 0, 0), Q: v4(a, b, c, d) }])), snowg: { k: 'SNOWG', P: v4(.93, .02, 0, 0), Q: v4(1, 1, 0, 0) }, cobb: { k: 'COBB', P: v4(.7, .04, 0, 0), Q: v4(1, 1, 0, 0) }, lantern: { ...tx('signJP2', .75, .1, 0, 1, 1, 0), fallen: 0, paper: 1 },
  paint: { k: 'PAL', P: v4(0, 0, 0, 0), Q: v4(1, 1, 0, 0), fallen: 0 }, wire: { k: 'PAL', P: v4(0, 0, 0, 0), Q: v4(1, 1, 0, 0) }, glaze: { k: 'PAL', glaze: 1 }, isle: pl('#4a78a8', 1, 0, 0, 0, 0, 8, { unlit: 1 }),
  petalW: pl('#fff3ea', .8, .1, 0, .25, 0, 8, { two: 1 }), petalP: pl('#f4a9c0', .8, .1, 0, .25, 0, 8, { two: 1 }), petalB: pl('#8fa4ee', .8, .1, 0, .25, 0, 8, { two: 1 }), petalE: pl('#f2b632', .8, .1, 0, .25, 0, 8, { two: 1 }),
  leafA: lf('#2e5426', '#6f9a35', '#b5c04a'), leafB: lf('#23472b', '#4f8238', '#93ac44'), leafI: lf('#2c5a2c', '#5f9436', '#a9bf4c'), grassm: lf('#4a6a2a', '#8aa83c', '#cfc65a', { blade: 1 }), bloom: lf('#dd8fa9', '#fce4ea', '#fffbfb', { bloom: 1, tt: '#ffeef0', thin: .42, P: v4(.6, .016, 0, 0) }),
  cream: { k: 'CREAM', map: 'rust', P: v4(.5, .028, 0, 0), Q: v4(1, 1, 0, 0) }, vend: { k: 'VEND', map: 'vend', P: v4(.35, .04, 0, 0), Q: v4(1, 1, 0, 0) }, road: { k: 'ROAD', map: 'asph', map2: 'puddle', P: v4(.72, .04, 0, 0), Q: v4(1, 1, 0, 0), fallen: 0 }, beach: { k: 'BEACH', map: 'sand', P: v4(.9, .032, 0, 0), Q: v4(1, 1, 0, 0) } };
for (const c of [...M.moving, ...TOWN.more.moving]) if (c.m.startsWith('cl#')) MAT[c.m] = { k: 'PLAIN', col: c.m.slice(2), P: v4(.85, .008, 0, 0), Q: v4(8, 1, 0, 0), thin: .35, tt: '#ffffff', cloth: 1, two: 1 };
const SKIN = { wood: 0, woodL: 0, woodR: 0, rust: 3, teal: 2, conc: 5, stone: 5 }, mats = {}, I4 = M4();
const shader = (vs, fs, uni, defs = {}, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: G.common + (o.vsh ? G.shadow : '') + vs, fragmentShader: G.common + G.fallen + G.shadow + (o.tone ? G.tone : '') + fs, uniforms: { ...U, ...uni }, defines: { ...(LOW ? { LOWQ: 1 } : {}), ...defs }, side: o.side === undefined ? THREE.DoubleSide : o.side, ...o.p });
{ const f = gl.frontFace.bind(gl); let cur = gl.CCW; R.mirror = on => { R.mir = on; f(on ? (cur === gl.CCW ? gl.CW : gl.CCW) : cur); }; gl.frontFace = m => { cur = m; f(R.mir ? (m === gl.CCW ? gl.CW : gl.CCW) : m); }; }
function mat(name, extra = {}, depth = 0) {
  const key = name + JSON.stringify(extra) + depth; if (mats[key]) return mats[key]; const m = MAT[name], d = { [m.k]: 1, ...extra }; if (SKIN[name] !== undefined && !depth) d.SK = SKIN[name]; if (m.thin) { d.THIN = m.thin.toFixed(3); d.TWO = 1; } if (m.two || m.k === 'LEAF') d.TWO = 1; if (m.unlit) d.UNLIT = 1; if (m.paper) d.PAPER = 1; if (m.bloom) d.BLOOM = 1; if (m.blade) d.BLADE = 1; if (m.cloth) d.CLOTH = 1; if (name === 'leafI' && !extra.INST) d.FLUTTER = 1; if (m.fallen && !depth && !extra.GROUP && !extra.INST) d.FALLEN = 1;
  const u = { uLo: { value: new V3() }, uEx: { value: new V3() }, uUe: { value: V2() }, uGr: { value: I4 }, uWv: { value: V2() }, uCount: { value: 1 }, uEm: { value: 1 }, uMap: TU[m.map] || { value: null }, uMap2: TU[m.map2] || { value: null }, uP: { value: m.P }, uQ: { value: m.Q }, uCol: { value: lin(m.col || '#ffffff') }, uC1: { value: lin(m.c1 || '#ffffff') }, uC2: { value: lin(m.c2 || '#ffffff') }, uC2T: { value: lin(m.tt || '#ffffff') }, uTint: { value: lin(m.tint || '#ffffff') } };
  return mats[key] = shader(extra.LAWN ? G.lawnV : G.vert, depth ? G.depth : m.glaze ? G.glaze : G.frag, u, d, depth ? { p: { colorWrite: depth === 2 } } : m.glaze ? { p: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } } : { side: d.TWO || d.INST || d.UNLIT ? THREE.DoubleSide : THREE.FrontSide });
}
// ------------------------------------------------------------------ geometry
const once = function () { this.array = null; }, still_ = (A, k, n) => new THREE.BufferAttribute(A, k, n).onUpload(once);
function geom(c, inst, index) {
  const g = inst ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry();
  if (!c.at_) { const t = c.at_ = { p4: still_(arr(c.p, Uint16Array), 4, true) }; if (c.nr) t.nr = still_(arr(c.nr, Int8Array), 4, true); if (c.uv) t.uv = still_(arr(c.uv, Uint16Array), 2, true); if (c.l) t.al = still_(arr(c.l, Uint8Array), 4, true); c.ix = still_(arr(c.i, c.w ? Uint32Array : Uint16Array), 1);
    if (c.x) { const a = arr(c.x, Float32Array), k = c.x[1] / c.n; if (k === 6) { const ib = new THREE.InterleavedBuffer(a, 6); t.xa = new THREE.InterleavedBufferAttribute(ib, 3, 0); t.xb = new THREE.InterleavedBufferAttribute(ib, 3, 3); } else t.x = still_(a, 3); } }
  (c.gs = c.gs || []).push(g); for (const k in c.at_) g.setAttribute(k, c.at_[k]); g.setIndex(index || c.ix); g.boundingSphere = new THREE.Sphere(new V3(), 1e9); return g;
}
const scene = new THREE.Scene(), dscene = new THREE.Scene(); scene.matrixAutoUpdate = dscene.matrixAutoUpdate = scene.matrixWorldAutoUpdate = dscene.matrixWorldAutoUpdate = false; const stat = [], hidden = [], bush = [], sprites = new THREE.Group(); scene.add(sprites);
function hook(mesh, c, it) { mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.onBeforeRender = (r, s, cam, g, m) => { const u = m.uniforms; u.uLo.value.fromArray(c.lo); u.uEx.value.fromArray(c.ex); if (c.ue) u.uUe.value.fromArray(c.ue); if (c.cnt) u.uCount.value = c.cnt; if (it) { u.uGr.value = it.gr || I4; u.uEm.value = it.em === undefined ? 1 : it.em; if (it.ph !== undefined) { const t = U.uT.value, ph = it.ph; u.uWv.value.set(.45 + .55 * Math.sin(t * 1.5 + ph) + .25 * Math.sin(t * 3.1 + ph * 2), Math.sin(t * 3.7 + ph) * .9); } } m.uniformsNeedUpdate = true; }; return mesh; }
// the sun's own frame: x across, y up the ground, z back to the sun
const LZ = SUN.clone().negate(), LY = (() => { const d = new V3(0, 1, -.145).normalize(); return d.addScaledVector(SUN, -d.dot(SUN)).normalize(); })(), LX = new V3().crossVectors(LY, LZ).normalize(), c8 = new V3();
const lrect = b => { let r = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < 8; i++) { c8.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z); const x = c8.dot(LX), y = c8.dot(LY); r = [Math.min(r[0], x), Math.max(r[1], x), Math.min(r[2], y), Math.max(r[3], y)]; } return r; };
const GRASS = { grassm: 3, leafI: 12 };
const isHallChunk = c => c.m !== 'roof' && c.lo && c.ex && c.lo[0] + c.ex[0] > 29.0 && c.lo[0] < 89.0 && c.lo[1] + c.ex[1] > 163.5 && c.lo[1] < 191.5 && c.lo[2] + c.ex[2] > 7.2 && c.lo[2] < 20.0;
function addItem(c, ex = {}, o = {}) { // one piece of the town: a mesh to look at and a twin that only throws shadow
  const ex_ = (!ex.TWO && c.m !== 'glaze' && c.m !== 'wire' && isHallChunk(c)) ? { ...ex, TWO: 1 } : ex;
  const it = { c, m: c.m, lod: c.lod, em: 1, ...o }; if (c.g === 'cloth') it.ph = rnd(0, 6); const g = it.g = geom(c), sh = c.m !== 'glaze' && c.m !== 'wire' && !o.dark;
  it.me = hook(new THREE.Mesh(g, mat(c.m, ex_)), c, it); scene.add(it.me); if (sh) { it.d = hook(new THREE.Mesh(g, mat(c.m, ex_, 1)), c, it); it.d.visible = false; dscene.add(it.d); }
  if (!it.box) it.box = new THREE.Box3(new V3(...c.lo).addScalar(c.g === 'cloth' ? -.5 : -.05), new V3(...c.lo).add(new V3(...c.ex)).addScalar(c.g === 'cloth' ? .5 : .05)); it.lr = lrect(it.box); it.size = it.box.getSize(c8).length(); stat.push(it); return it;
}
const AMB = [.30947, .39157, .82279], fr0 = new THREE.Frustum(), tmp = new V3(), tm = M4(), sph = new THREE.Sphere();
function addMany(k, parts, pl_, o) { // the same thing in many places.  o: NL vertices and `per` triangles of a leaf, KF, min, lods [[share, simple]], or rigid with size classes
  const A = arr(pl_.m, Float32Array), L = arr(pl_.l, Uint16Array), items = []; const bb = new THREE.Box3(); for (const q of parts) bb.union(new THREE.Box3(new V3(...q.lo), new V3(...q.lo).add(new V3(...q.ex)))); const bc = bb.getCenter(new V3()), br = bb.getSize(new V3()).length() / 2;
  for (let i = 0; i < pl_.n; i++) { const m = A.subarray(i * 12, i * 12 + 12), s = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[3], m[4], m[5]), Math.hypot(m[6], m[7], m[8])), p = o.rigid ? new V3(m[0] * bc.x + m[3] * bc.y + m[6] * bc.z + m[9], m[1] * bc.x + m[4] * bc.y + m[7] * bc.z + m[10], m[2] * bc.x + m[5] * bc.y + m[8] * bc.z + m[11]) : new V3(m[9], m[10], m[11]); items.push({ m, r: o.rigid ? br * s : s * 1.35, p, l: [0, 1, 2].map(j => Math.min(1.25, L[i * 3 + j] / 512 / AMB[j] * 1.12)), x: p.dot(LX), y: p.dot(LY) }); }
  const lods = o.lods.map(([f, simple]) => { const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(items.length * 20), 20); ib.setUsage(THREE.DynamicDrawUsage); let tri = 0;
    const ms = parts.map(q0 => { const leaf = !o.rigid && q0.nl > 1, cnt = leaf ? q0.n / q0.nl : 1, q = q0.cnt ? q0 : Object.assign(q0, { cnt }); let index = null, n; if (leaf && simple) { const P_ = q.nl === 21 ? [2, 6, 10, 2, 10, 14, 2, 14, 18] : [0, 3, 6, 0, 6, 5, 0, 9, 10, 0, 10, 3], w = P_.length; if (!q.simple) { const I = new (q.n > 65535 ? Uint32Array : Uint16Array)(cnt * w); for (let i = 0; i < cnt; i++) for (let j = 0; j < w; j++) I[i * w + j] = P_[j] + q.nl * i; q.simple = new THREE.BufferAttribute(I, 1); } index = q.simple; n = Math.ceil(cnt * f) * w; } else n = leaf ? Math.ceil(cnt * f) * q.per * 3 : o.rigid ? q.lod[f] * 3 : q.i[1];
      if (!n) return null; const g = geom(q, true, index); ['m0', 'm1', 'm2', 'm3'].forEach((a, i) => g.setAttribute(a, new THREE.InterleavedBufferAttribute(ib, 3, i * 3))); g.setAttribute('il', new THREE.InterleavedBufferAttribute(ib, 4, 12)); g.setAttribute('iln', new THREE.InterleavedBufferAttribute(ib, 4, 16)); g.setDrawRange(0, n); tri += n / 3; const ex = { INST: 1, ...(leaf ? { NLEAF: q.nl, ...(MAT[q.m].k === 'LEAF' && f > .3 && !LOW ? { SPRAY: 1 } : {}) } : {}), ...(o.rigid ? { RIGID: 1, TWO: 1 } : {}), ...(o.hang ? { HANG: 1 } : {}) }, me = hook(new THREE.Mesh(g, mat(q.m, ex)), q), d = q.m === 'wire' || q.m === 'glaze' || o.dark ? null : hook(new THREE.Mesh(g, mat(q.m, ex, 1)), q); scene.add(me); if (d) { d.visible = false; dscene.add(d); } return { me, d, g, m: q.m }; }).filter(Boolean); return { f, simple, ib, ms, tri, n: 0, near: 0 }; });
  items.forEach((it, i) => PV.set('*' + k + ':' + i, it)); const b = { k, items, lods, o }; pl_.b = b; bush.push(b); return b;
}
const put = (l, it, F) => { const a = l.ib.array, p = l.n++ * 20, q = it.nl; a.set(it.m, p); if (q) { a[p + 16] = q[0]; a[p + 17] = q[1]; a[p + 18] = q[2]; a[p + 19] = q[3]; } a[p + 12] = it.l[0]; a[p + 13] = it.l[1]; a[p + 14] = it.l[2]; a[p + 15] = F; }, flush = l => { if (l.n) { l.ib.needsUpdate = true; l.ib.clearUpdateRanges(); l.ib.addUpdateRange(0, l.n * 20); } for (const m of l.ms) m.g.instanceCount = l.n; };
const FAR = LOW ? [48, 20, 9] : [64, 28, 12]; let triN = 0, meshN = 0, DET = 1; // DET: share of the detail this machine can afford
const isInHall = e => !SL.far && e.x > 29.3 && e.x < 88.7 && e.y > 164.6 && e.y < 190.6 && e.z > 6.8 && e.z < 18.5;
function cull(cam, eye, scale, mirror) { // hide what this camera cannot see, thin what is far
  fr0.setFromProjectionMatrix(tm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); triN = meshN = 0;
  const inH = !mirror && isInHall(eye), inSouth = !mirror && eye.y < 1.5 && eye.z < 10.5, inNorth = !mirror && eye.y > 58;
  for (const it of stat) {
    let v = !it.off && !it.hid;
    if (v) {
      const b = it.box;
      if (inH) {
        if (b.max.x < 16 || b.min.x > 102) v = false;
        else if (b.max.y < 156 && (b.max.x < 34 || b.min.x > 84)) v = false;
        else if (b.min.y > 164.8 && (b.max.x < 29.2 || b.min.x > 88.8 || b.min.y > 190.8)) v = false;
        else if (it.m === 'roof' && b.min.z > 15.5) v = false;
      } else if (inSouth && b.min.y > 125 && b.max.z < 14.5) v = false;
      else if (inNorth && b.max.y < -4) v = false;
    }
    if (v) v = fr0.intersectsBox(it.box);
    let n = 0;
    if (v) { const d = it.box.distanceToPoint(eye) * ZM / scale / (.4 + .6 * DET); const fOut = inH && it.box.max.y < 163 ? [46, 20, 9] : FAR; if (it.size < d * .0030) v = false; else { const u = GRASS[it.m]; n = it.lod[3]; if (u) n = d < 18 ? n : d < 42 ? it.half : it.quarter; else n = it.lod[d < fOut[2] ? 3 : d < fOut[1] ? 2 : d < fOut[0] ? 1 : 0]; v = n > 0; it.me.renderOrder = it.m === 'glaze' ? 9690 - Math.min(150, d) : Math.round(Math.sqrt(d) * 2.5); } }
    it.me.visible = v; if (v) { it.g.setDrawRange(0, n * 3); triN += n; meshN++; }
  }
  for (const b of bush) { const o = b.o; for (const l of b.lods) { l.n = 0; l.near = 1e9; }
    for (const it of b.items) { if (it.hid) continue; if (inH && (it.p.x + it.r < 16 || it.p.x - it.r > 102 || (it.p.y - it.r > 164.8 && (it.p.x + it.r < 29.2 || it.p.x - it.r > 88.8 || it.p.y - it.r > 190.8)))) continue; if (inNorth && it.p.y + it.r < -4) continue; sph.center.copy(it.p); sph.radius = it.r; if (!fr0.intersectsSphere(sph)) continue; const d = Math.max(.1, eye.distanceTo(it.p) - it.r * .7) * ZM / scale; if (it.r < d * .0045) continue; let l = b.lods[0], F = 1; if (o.rigid) { l = b.lods[d < FAR[2] * .8 ? 0 : d < FAR[1] * .8 ? 1 : d < FAR[0] * .8 ? 2 : 3]; } else { F = clamp(o.KF * DET / d, o.min * DET, 1); for (const q of b.lods) if (q.f >= F * .999 && !(q.simple && d < o.near)) l = q; } put(l, it, F); if (d < l.near) l.near = d; }
    for (const l of b.lods) { flush(l); for (const m of l.ms) { m.me.visible = l.n > 0; m.me.renderOrder = Math.round(Math.sqrt(l.near) * 2.5); if (l.n) meshN++; } triN += l.n * l.tri; } }
}
// ------------------------------------------------------------------ sun: a sharp shadow picture that follows the walker, a wide one of the whole town, one that rides with the train
const gz = y => y < 56 ? STZ : HX.SQ;
function ortho(r, zn, zf) { const c = new THREE.OrthographicCamera(r[0], r[1], r[3], r[2], -zf, -zn); c.updateProjectionMatrix(); c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; c.matrixWorld.makeBasis(LX, LY, LZ); c.matrixWorldInverse.copy(c.matrixWorld).invert(); return c; }
const toUV = c => M4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
function depthRT(w, h) { const t = new THREE.WebGLRenderTarget(w, h, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), d = t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return t; }
const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null); quad.frustumCulled = false; const qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(quad); const pass = (m, rt) => { quad.material = m; R.setRenderTarget(rt); R.render(qs, qc); };
const post = (fs, uni, tone) => shader(G.fsq, fs, uni, {}, { tone, p: { depthTest: false, depthWrite: false } });
const jobs = [], hit = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];
function collect(j) { const L = []; for (const it of stat) if (it.d && !it.off && !it.nosh && it.size >= (j.far ? 1.8 : .25) && hit(it.lr, j.r)) { const u = GRASS[it.m], n = u ? (j.far ? it.quarter : it.half) : it.lod[1]; if (n && !(j.far && u === 3)) L.push({ tri: n, on() { it.d.visible = true; it.g.setDrawRange(0, n * 3); }, off() { it.d.visible = false; } }); }
  for (const h of hidden) if (hit(h.lr, j.r)) L.push({ tri: h.tri, on() { h.d.visible = true; }, off() { h.d.visible = false; } });
  for (const b of bush) { const o = b.o, l = o.rigid ? b.lods[j.far ? 2 : 1] : b.lods.find(q => q.f <= (j.far ? .12 : o.sh || .24)) || b.lods[b.lods.length - 1], I = b.items.filter(it => it.x + it.r > j.r[0] && it.x - it.r < j.r[1] && it.y + it.r > j.r[2] && it.y - it.r < j.r[3]); if (o.dark || !I.length) continue; const S = Math.max(1, Math.floor(120000 / Math.max(1, l.tri))); for (let i = 0; i < I.length; i += S) { const Q_ = I.slice(i, i + S); L.push({ tri: Q_.length * l.tri, solo: 1, on() { l.n = 0; for (const it of Q_) put(l, it, o.rigid ? 1 : l.f); flush(l); for (const m of l.ms) if (m.d) m.d.visible = true; }, off() { for (const m of l.ms) if (m.d) m.d.visible = false; } }); } } return L; }
function pump(budget, msLim = 1.8) { const j = jobs[0]; if (!j) return false; const pt0 = performance.now(); R.setRenderTarget(j.rt); if (!j.L) { j.L = collect(j); R.setClearColor(0, 1); R.clear(); if (msLim < 100 && performance.now() - pt0 >= msLim) return true; } let t = 0; const on = []; while (j.L.length && t < budget) { if (on.length && msLim < 100 && performance.now() - pt0 >= msLim) break; const q = j.L[j.L.length - 1]; if (q.solo && on.some(p => p.solo)) break; j.L.pop(); q.on(); on.push(q); t += q.tri; } if (on.length) R.render(dscene, j.cam); for (const q of on) q.off(); if (!j.L.length) { jobs.shift(); j.done(); } return true; }
const NEAR = { sx: LOW ? 32 : 36, sy: LOW ? 20 : 22.5, w: LOW ? 1536 : 2048, rt: null, back: null, cx: 1e9, cy: 1e9 }; NEAR.h = Math.round(NEAR.w * NEAR.sy / NEAR.sx); NEAR.rt = depthRT(NEAR.w, NEAR.h); NEAR.back = depthRT(NEAR.w, NEAR.h);
function nearJob(p) { const px = NEAR.sx / NEAR.w, x = Math.round(p.dot(LX) / px) * px, y = Math.round(p.dot(LY) / px) * px, r = [x - NEAR.sx / 2, x + NEAR.sx / 2, y - NEAR.sy / 2, y + NEAR.sy / 2], cam_ = ortho(r, -340, 340); NEAR.cx = x; NEAR.cy = y; jobs.push({ near: 1, rt: NEAR.back, cam: cam_, r, done() { const t = NEAR.rt; NEAR.rt = NEAR.back; NEAR.back = t; U.uS0.value = NEAR.rt.depthTexture; U.uM0.value = toUV(cam_); U.uPx0.value.set(.0085 / NEAR.sx, .0085 / NEAR.sy); } }); }
const WIDE = (() => { const b = new THREE.Box3(new V3(-22, -24, -1), new V3(138, 208, 30)), r0 = lrect(b), r1 = lrect(new THREE.Box3(new V3(24, 150, 0), new V3(94, 200, 46))), r = [Math.min(r0[0], r1[0]), Math.max(r0[1], r1[1]), Math.min(r0[2], r1[2]), Math.max(r0[3], r1[3])], w = Math.min(LOW ? 2048 : 3072, maxTex), h = Math.round(w * (r[3] - r[2]) / (r[1] - r[0])); return { r, rt: depthRT(w, h), cam: ortho(r, -340, 340), px: (r[1] - r[0]) / w }; })();
const TOPJ = (() => { const n = LOW ? 1024 : 2048, rt_ = depthRT(n, n), d = rt_.depthTexture; d.compareFunction = null; d.minFilter = d.magFilter = THREE.NearestFilter; const c = new THREE.OrthographicCamera(-61, 179, 212, -28, 0, 70); c.updateProjectionMatrix(); c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; c.matrixWorld.makeTranslation(0, 0, 60); c.matrixWorldInverse.copy(c.matrixWorld).invert(); U.uTop.value = d; return { rt: rt_, cam: c }; })(), topJob = () => { if (!jobs.some(j => j.rt === TOPJ.rt && !j.L)) jobs.push({ far: 1, rt: TOPJ.rt, cam: TOPJ.cam, r: [-1e9, 1e9, -1e9, 1e9], done() {} }); };
const wideJob = () => { if (jobs.some(j => j.rt === WIDE.rt && !j.L)) return; jobs.push({ far: 1, rt: WIDE.rt, cam: WIDE.cam, r: WIDE.r, done() {} }); }; U.uS1.value = WIDE.rt.depthTexture; U.uM1.value = toUV(WIDE.cam); U.uPx1.value.set(.045 / (WIDE.r[1] - WIDE.r[0]), .045 / (WIDE.r[3] - WIDE.r[2]));
// ------------------------------------------------------------------ the pieces themselves
// ------------------------------------------------------------------ the lake steamer: round the lake and back to the promenade
const SHIP = { P: [[80.4,48.9,1.5708],[79.55,50.67,1.5689],[78.37,52.29,1.5436],[76.84,53.55,1.4957],[74.98,54.29,1.4137],[73.14,55.06,1.2354],[71.52,56.23,0.9995],[70.05,57.59,0.8107],[68.71,59.07,0.6773],[67.54,60.69,0.5287],[66.7,62.5,0.3754],[66.11,64.41,0.3215],[65.47,66.31,0.4072],[64.55,68.08,0.5481],[63.38,69.7,0.6507],[62.12,71.25,0.7227],[60.74,72.7,0.8108],[59.23,74.01,0.9257],[57.56,75.11,1.0744],[55.73,75.91,1.2357],[53.8,76.41,1.3688],[51.82,76.7,1.4583],[49.83,76.85,1.5135],[47.83,76.92,1.5423],[45.83,76.96,1.5512],[43.83,77.0,1.5699],[41.83,76.97,1.6143],[39.83,76.83,1.6581],[37.85,76.62,1.6802],[35.86,76.39,1.6826],[33.87,76.17,1.666],[31.88,76.0,1.6286],[29.88,75.93,1.5687],[27.88,76.01,1.5119],[25.89,76.17,1.481],[23.9,76.37,1.4561],[21.91,76.63,1.4115],[19.95,77.0,1.3412],[18.02,77.53,1.2361],[16.18,78.3,1.0885],[14.5,79.37,0.9292],[12.99,80.69,0.798],[11.64,82.16,0.6893],[10.45,83.77,0.5768],[9.46,85.5,0.4378],[8.75,87.37,0.2383],[8.5,89.35,-0.021],[8.84,91.31,-0.2612],[9.55,93.18,-0.4294],[10.51,94.93,-0.5516],[11.65,96.58,-0.6544],[12.94,98.1,-0.7542],[14.38,99.49,-0.8686],[15.98,100.68,-1.0034],[17.74,101.63,-1.1308],[19.6,102.38,-1.2263],[21.5,102.97,-1.2944],[23.44,103.46,-1.3425],[25.4,103.88,-1.3755],[27.37,104.24,-1.3963],[29.34,104.57,-1.4067],[31.31,104.89,-1.4133],[33.29,105.2,-1.4304],[35.27,105.45,-1.4575],[37.26,105.65,-1.4825],[39.26,105.8,-1.5038],[41.25,105.92,-1.5219],[43.25,106.0,-1.5375],[45.25,106.05,-1.5507],[47.25,106.08,-1.562],[49.25,106.08,-1.5714],[51.25,106.07,-1.5792],[53.25,106.05,-1.5853],[55.25,106.02,-1.5898],[57.25,105.97,-1.593],[59.25,105.93,-1.5968],[61.25,105.87,-1.6026],[63.25,105.8,-1.6106],[65.25,105.71,-1.6207],[67.24,105.6,-1.6333],[69.24,105.46,-1.6482],[71.23,105.29,-1.6657],[73.22,105.08,-1.6861],[75.2,104.83,-1.7095],[77.18,104.53,-1.7364],[79.15,104.17,-1.763],[81.11,103.76,-1.779],[83.06,103.34,-1.7865],[85.01,102.91,-1.7975],[86.96,102.45,-1.8149],[88.9,101.94,-1.8391],[90.82,101.39,-1.8714],[92.72,100.76,-1.913],[94.59,100.05,-1.9663],[96.41,99.23,-2.0343],[98.16,98.27,-2.1207],[99.81,97.14,-2.2213],[101.34,95.85,-2.3193],[102.74,94.42,-2.4049],[104.02,92.89,-2.4821],[105.19,91.26,-2.5536],[106.24,89.56,-2.6218],[107.17,87.79,-2.6888],[107.99,85.97,-2.757],[108.67,84.09,-2.8305],[109.21,82.16,-2.9121],[109.58,80.2,-2.9937],[109.8,78.21,-3.0662],[109.88,76.21,-3.132],[109.84,74.21,-3.1954],[109.67,72.22,-3.2607],[109.36,70.25,-3.3328],[108.91,68.3,-3.4197],[108.27,66.4,-3.527],[107.41,64.6,-3.6397],[106.36,62.9,-3.7388],[105.16,61.3,-3.8239],[103.84,59.8,-3.9005],[102.41,58.4,-3.9762],[100.88,57.11,-4.0764],[99.21,56.02,-4.2009],[97.4,55.16,-4.3061],[95.53,54.46,-4.3627],[93.64,53.81,-4.3782],[91.75,53.14,-4.403],[89.84,52.57,-4.4602],[87.9,52.06,-4.517],[85.99,51.49,-4.5618],[84.15,50.7,-4.6198],[82.41,49.71,-4.6817],[80.61,48.87,-4.7103]], L: 260.213, s: 0, v: 0, wait: 16, x: 80.4, y: 48.9, a: Math.PI / 2, w: 0, bow: false, call: false, gr: new THREE.Matrix4(), sm: null, k: null, halo: null, u: { uShip: { value: new THREE.Vector4(80.4, 48.9, -1, 0) }, uWay: { value: new THREE.Vector4() } },
  q: { k: 'boat', yaw: Math.PI / 2, p: new THREE.Vector3(9e3, 9e3, 0), eye: [80.4, 48.9, 1.5] } };
function shipAt(s) { const P = SHIP.P, n = P.length, u = (s % SHIP.L + SHIP.L) % SHIP.L / 2, i = Math.min(n - 1, Math.floor(u)), A = P[i], C = P[(i + 1) % n], len = i === n - 1 ? SHIP.L / 2 - i : 1, k = (u - i) / len, wrap = i === n - 1 ? -2 * Math.PI : 0; return [A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k, A[2] + (C[2] + wrap - A[2]) * k]; }
function ship(dt, t) { const B = SHIP, aboard = B.on = HOLD.on === B.q, e = new THREE.Euler(), a0 = B.a;
  if (B.wait > 0) { B.v = 0; B.wait -= dt; if (aboard && HOLD.t < 3) B.wait = Math.max(B.wait, .4); if (B.wait < 2.2 && !B.bow) { B.bow = true; const p = new V3(B.x - .2, B.y, SEAZ + 4.6); play('horn', p, .34, .62, 9); } }
  else { const left = B.L - B.s, to = Math.min(3.1, .22 + .34 * Math.sqrt(left * 1.7), .35 + .30 * B.s); B.v += clamp(to - B.v, -.7 * dt, .38 * dt); B.s += B.v * dt; if (left < 40 && !B.call) { B.call = true; play('toll', new V3(B.x, B.y, 2), .10, 2.6, 6); } if (B.s >= B.L - .03) { B.s = 0; B.v = 0; B.wait = 20; B.bow = B.call = false; } }
  const [x, y, a] = shipAt(B.s), up = .010 * Math.sin(t * 1.2), roll = .006 * Math.sin(t) - 1.6 * B.w * B.v * .05; B.x = x; B.y = y; let da = wr(a - a0); B.a = a; B.w += ((dt > 0 ? da / dt : 0) - B.w) * Math.min(1, dt * 2);
  B.gr.makeRotationZ(a).multiply(tm.makeRotationFromEuler(e.set(.005 * Math.sin(t * .8 + 1), roll, 0))).setPosition(x, y, SEAZ + up); const f = [-Math.sin(a), Math.cos(a)]; B.u.uShip.value.set(x, y, f[0], f[1]); B.u.uWay.value.set(B.v / 3.1, B.v > .3 ? B.w / B.v : 0, 0, 0);
  const q = B.q, v = c8_.set(-.46, 6.55, 2.86).applyMatrix4(B.gr); q.eye[0] = v.x; q.eye[1] = v.y; q.eye[2] = v.z; q.yaw = a; if (aboard) { me.ty += da; me.yaw += da; } if (B.wait > .6) q.p.set(clamp(ey.x, 73.6, 87), 46.9, ey.z - .22); else q.p.set(9e3, 9e3, 0);
  if (B.sm) { const A_ = B.sm.geometry.attributes, at = A_.at, rn = A_.rnd, n = at.count; B.k = B.k || new Float32Array(n).fill(2); const s = c8_.set(0, .15, 5.3).applyMatrix4(B.gr); let up_ = false; for (let i = 0; i < n; i++) { const k = (t * .05 * (.92 + .16 * rn.getY(i)) + rn.getX(i)) % 1; if (k < B.k[i]) { at.setXYZ(i, s.x, s.y, s.z); up_ = true; } B.k[i] = k; } if (up_) at.needsUpdate = true; }
  if (B.halo) { const at = B.halo.geometry.attributes.at; B.bulbs.forEach((p, i) => { c8_.set(...p).applyMatrix4(B.gr); at.setXYZ(i, c8_.x, c8_.y, c8_.z); }); at.needsUpdate = true; } }
const c8_ = new THREE.Vector3(), afloat = () => HOLD.on === SHIP.q && SHIP.wait <= 0;
const DX = (TOWN.more.meta_train && TOWN.more.meta_train.doors_x) || [-9.725, -3.425, 3.425, 9.725], TR = { x: -60, v: 0, dx: 0, st: 'hid', t: 26, dir: 1, door: 0, items: [], doors: [], shut: 0, arm: 1, lamp: 0, near: 99 }, BOATS = [], SWING = [], MOVE = [], MOUNT = [], CARO = { x: 50.2, y: 22.6, a: 0, w: .30 };
function prep(c) { const u = GRASS[c.m]; if (u) { const n = c.lod[3] / u; c.half = Math.ceil(n / 2) * u; c.quarter = Math.ceil(n / 4) * u; } }
let pvs = null, pcell = -2; const PV = new Map(), BATCHED = []; // what can be seen from each 3 m of the walk
async function addPvs(b) { const d = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), n = new DataView(d.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + n))), nb = Math.ceil(h.n / 8), w = d.subarray(4 + n), L = []; for (let i = nb; i < w.length; i++) { w[i] ^= w[i - nb]; if ((i & 16383) === 0) { const q_ = nap(); if (q_) await q_; } } for (const [k, c] of h.names) { for (let i = 0; i < c; i++) { const it = PV.get(k + ':' + i); if (!it) { console.warn('pvs is for another build', k, i); return; } L.push(it); } const q_ = nap(); if (q_) await q_; } h.at = new Map(h.rows.map((c, i) => [c, i])); h.w = w; h.nb = nb; h.L = L; pvs = h; pcell = -2; }
function hide() { const h = pvs; if (!h) return; const i = Math.floor((ey.x - h.x0) / h.cs), j = Math.floor((ey.y - h.y0) / h.cs), u = j * h.nx + i + (ey.z > 12 ? h.nx * h.ny : 0), c = SHIP.on || i < 0 || j < 0 || i >= h.nx || j >= h.ny || !h.at.has(u) ? -1 : h.at.get(u); if (c === pcell) return; pcell = c; for (let q = 0; q < h.L.length; q++) h.L[q].hid = c >= 0 && !(h.w[c * h.nb + (q >> 3)] >> (q & 7) & 1); for (const b of BATCHED) { let allH = true; for (const s of b._src) if (!s.hid) { allH = false; break; } b.hid = allH; } }
for (const r in TOWN) if (TOWN[r] && TOWN[r].chunks) TOWN[r].chunks.forEach((c, i) => { c.pk = r + ':' + i; });
async function mergeGroup(G) {
  const m = G[0].m, hasNr = !!G[0].nr, hasUv = !!G[0].uv, hasL = !!G[0].l, isPal = MAT[m].k === 'PAL', isHl = isHallChunk(G[0]);
  let totV = 0, totT = [0, 0, 0, 0]; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], ue = isPal ? [1, 1] : [1e-4, 1e-4];
  for (const c of G) { totV += c.n; for (let b = 0; b < 4; b++) totT[b] += c.lod[b]; for (let k = 0; k < 3; k++) { if (c.lo[k] < lo[k]) lo[k] = c.lo[k]; if (c.lo[k] + c.ex[k] > hi[k]) hi[k] = c.lo[k] + c.ex[k]; } if (!isPal && c.ue) { if (c.ue[0] > ue[0]) ue[0] = c.ue[0]; if (c.ue[1] > ue[1]) ue[1] = c.ue[1]; } }
  const ex = [Math.max(1e-4, hi[0] - lo[0]), Math.max(1e-4, hi[1] - lo[1]), Math.max(1e-4, hi[2] - lo[2])];
  const p4 = new Uint16Array(totV * 4), nr = hasNr ? new Int8Array(totV * 4) : null, uv = hasUv ? new Uint16Array(totV * 2) : null, al = hasL ? new Uint8Array(totV * 4) : null, ix = new (totV > 65535 ? Uint32Array : Uint16Array)(totT[3] * 3);
  const vOffs = [], proxies = []; let vCur = 0;
  for (const c of G) {
    vOffs.push(vCur);
    const cp = arr(c.p, Uint16Array), ex0 = c.ex[0] / 65535, ex1 = c.ex[1] / 65535, ex2 = c.ex[2] / 65535, ie0 = 65535 / ex[0], ie1 = 65535 / ex[1], ie2 = 65535 / ex[2], d0 = c.lo[0] - lo[0], d1 = c.lo[1] - lo[1], d2 = c.lo[2] - lo[2];
    for (let i = 0; i < c.n; i++) { const s4 = i * 4, o4 = (vCur + i) * 4; p4[o4] = Math.min(65535, Math.max(0, Math.round((d0 + cp[s4] * ex0) * ie0))); p4[o4 + 1] = Math.min(65535, Math.max(0, Math.round((d1 + cp[s4 + 1] * ex1) * ie1))); p4[o4 + 2] = Math.min(65535, Math.max(0, Math.round((d2 + cp[s4 + 2] * ex2) * ie2))); p4[o4 + 3] = cp[s4 + 3]; }
    if (nr) nr.set(arr(c.nr, Int8Array), vCur * 4);
    if (al) al.set(arr(c.l, Uint8Array), vCur * 4);
    if (uv) { const cu = arr(c.uv, Uint16Array); if (isPal || !c.ue || (c.ue[0] === ue[0] && c.ue[1] === ue[1])) uv.set(cu, vCur * 2); else { const sx = c.ue[0] / ue[0], sy = c.ue[1] / ue[1]; for (let i = 0; i < c.n; i++) { const s2 = i * 2, o2 = (vCur + i) * 2; uv[o2] = Math.min(65535, Math.round(cu[s2] * sx)); uv[o2 + 1] = Math.min(65535, Math.round(cu[s2 + 1] * sy)); } } }
    vCur += c.n;
    const q_ = nap(); if (q_) await q_;
  }
  let iCur = 0; const lod = [0, 0, 0, 0];
  for (let b = 0; b < 4; b++) {
    for (let gi = 0; gi < G.length; gi++) {
      const c = G[gi], ci = arr(c.i, c.w ? Uint32Array : Uint16Array), s0 = (b ? c.lod[b - 1] : 0) * 3, s1 = c.lod[b] * 3, vo = vOffs[gi];
      for (let k = s0; k < s1; k++) ix[iCur++] = ci[k] + vo;
    }
    lod[b] = iCur / 3;
  }
  const mk = a => { const s = [0, a.length, a.BYTES_PER_ELEMENT, 1, 'm']; s.a = a; return s; };
  const mc = { m, lo, ex, ue: hasUv ? ue : null, n: totV, lod, w: totV > 65535 ? 1 : 0, pk: G[0].pk + '_b', p: mk(p4), i: mk(ix) };
  if (nr) mc.nr = mk(nr); if (uv) mc.uv = mk(uv); if (al) mc.l = mk(al);
  const it = addItem(mc, isHl ? { TWO: 1 } : {});
  if (FAR_[G[0].pk.split(':')[0]]) { it.off = true; it.late = 1; }
  it._src = proxies; it._nv = totV; it._anLeft = 0;
  for (let gi = 0; gi < G.length; gi++) {
    const c = G[gi], px = { hid: false, box: new THREE.Box3(new V3(...c.lo), new V3(...c.lo).add(new V3(...c.ex))) };
    PV.set(c.pk, px); proxies.push(px);
    if (c.nn !== undefined) { c._bm = { it, off: vOffs[gi] }; it._anLeft++; }
    if (c.p) c.p.a = null; if (c.nr) c.nr.a = null; if (c.uv) c.uv.a = null; if (c.l) c.l.a = null; if (c.i) c.i.a = null;
  }
  BATCHED.push(it);
}
const MERGE_OK = new Set(['paint', 'wood', 'woodL', 'woodR', 'stone', 'conc', 'teal', 'rust']);
async function addRegion(man) {
  const buckets = new Map(), solo = [];
  for (const c of man.chunks || []) {
    prep(c);
    if (!c.of && !c.x && MERGE_OK.has(c.m) && c.g !== 'cloth' && c.lod && c.lod[3] < 10000 && c.n < 36000 && c.pk) {
      const k = c.m + '|' + c.pk.split(':')[0] + '|' + (isHallChunk(c) ? 1 : 0) + '|' + Math.floor((c.lo[0] + c.ex[0] * .5) / 22) + '|' + Math.floor((c.lo[1] + c.ex[1] * .5) / 22) + '|' + (c.nr ? 1 : 0) + (c.uv ? 1 : 0) + (c.l ? 1 : 0);
      let b = buckets.get(k); if (!b) buckets.set(k, b = []); b.push(c);
    } else solo.push(c);
  }
  for (const L of buckets.values()) {
    if (L.length < 2) { solo.push(L[0]); continue; }
    let G = [], nv = 0, nt = 0;
    for (const c of L) {
      if (G.length && (nv + c.n > 55000 || nt + c.lod[3] > 16000)) { if (G.length > 1) await mergeGroup(G); else solo.push(G[0]); G = []; nv = nt = 0; }
      G.push(c); nv += c.n; nt += c.lod[3];
    }
    if (G.length > 1) await mergeGroup(G); else if (G.length === 1) solo.push(G[0]);
  }
  let cnt = 0;
  for (const c of solo) {
    const it = addItem(c);
    if (c.of) { (FAR_[c.of] = FAR_[c.of] || []).push(it); }
    else { if (FAR_[c.pk.split(':')[0]]) { it.off = true; it.late = 1; } PV.set(c.pk, it); it.half = c.half; it.quarter = c.quarter; }
    if (++cnt >= 2) { cnt = 0; const q_ = nap(); if (q_) await q_; }
  }
  for (const s of man.shadow || []) { const g = geom(s), d = hook(new THREE.Mesh(g, mat('wood', {}, 1)), s); d.visible = false; dscene.add(d); hidden.push({ d, tri: s.i[1] / 3, lr: lrect(new THREE.Box3(new V3(...s.lo), new V3(...s.lo).add(new V3(...s.ex)))) }); const q_ = nap(); if (q_) await q_; }
}
function swap(r) { const L = FAR_[r]; if (!L) return; delete FAR_[r]; for (const it of stat) if (it.late && it.c.pk.split(':')[0] === r) { it.off = false; it.late = 0; } const S_ = new Set(L); for (const it of L) { scene.remove(it.me); if (it.d) dscene.remove(it.d); it.g.dispose(); it.c.at_ = null; } for (let i = stat.length - 1; i >= 0; i--) if (S_.has(stat[i])) stat.splice(i, 1); for (const j of jobs) j.L = null; NEAR.cx = 1e9; }
async function addBase(M_) {
  let cnt = 0;
  for (const c of M_.moving) { const G_ = { GROUP: 1, TWO: 1 };
    if (c.g === 'cloth') addItem(c); else if (c.g === 'train') { const it = addItem(c, { ...G_, TRAIN: 1 }, { nosh: 1, gr: M4(), piv: new V3(...c.piv), part: c.part, box: new THREE.Box3() }); TR.items.push(it); if (c.part.startsWith('door')) it.slide = c.part.endsWith('L') ? -1 : 1; }
    else if (c.m0) { const m0 = M4().fromArray(c.m0), [k, n] = c.g.split(':'), a = Math.max(Math.abs(c.lo[0]), Math.abs(c.lo[0] + c.ex[0])), b = Math.max(Math.abs(c.lo[1]), Math.abs(c.lo[1] + c.ex[1])), d = Math.max(Math.abs(c.lo[2]), Math.abs(c.lo[2] + c.ex[2])), r = k === 'turn' || k === 'spin' ? Math.hypot(a, b) : Math.hypot(a, b, d), box = k === 'turn' || k === 'spin' ? new THREE.Box3(new V3(-r, -r, c.lo[2]), new V3(r, r, c.lo[2] + c.ex[2])).applyMatrix4(m0) : new THREE.Box3().setFromCenterAndSize(new V3().setFromMatrixPosition(m0), new V3(2 * r, 2 * r, 2 * r));
      if (k === 'ride') { box.min.set(CARO.x - 4.6, CARO.y - 4.6, HX.SQ); box.max.set(CARO.x + 4.6, CARO.y + 4.6, HX.SQ + 4.2); } const it = addItem(c, G_, { nosh: k === 'turn' && c.part !== 'snowtop' ? 0 : 1, gr: m0.clone(), m0, box, k, tag: n }); if (k === 'turn') { CARO.x = c.m0[12]; CARO.y = c.m0[13]; } MOVE.push(it);
      if (k === 'ride') { const x = c.m0[12] - CARO.x, y = c.m0[13] - CARO.y, id = c.m0.slice(12, 14).join(); let q = MOUNT.find(m => m.id === id); if (!q) MOUNT.push(q = { id, k: 'mount', n, r: Math.hypot(x, y), a: Math.atan2(y, x), z: c.m0[14], up: n === 'sleigh' ? .98 : n === 'stag' ? .84 : .92, yaw: 0, bob: 0, p: new V3(), eye: [0, 0, 0] }); it.q = q; } }
    else for (const [i, a] of (c.at || []).entries()) { const m0 = M4().fromArray(a), it = addItem(c, G_, { gr: m0.clone(), m0, q: i * 1.7 + a[12] * .13, box: new THREE.Box3(new V3(...c.lo), new V3(...c.lo).add(new V3(...c.ex))).applyMatrix4(m0).expandByScalar(.4) }); BOATS.push(it); if (c.g === 'boat:steamer') { it.nosh = 1; it.ship = 1; it.box.set(new V3(-10, -10, -1).add(new V3(80.4, 48.9, SEAZ)), new V3(10, 10, 6.6).add(new V3(80.4, 48.9, SEAZ))); if (!MOUNT.includes(SHIP.q)) MOUNT.push(SHIP.q); } }
    if (++cnt >= 2) { cnt = 0; const q_ = nap(); if (q_) await q_; } }
  for (const k in M_.fol) { const far = k[0] === 'l', ch = k[0] === 'c'; addMany(k, M_.fol[k], M_.places[k], ch ? { KF: LOW ? 4.2 : 6.2, near: LOW ? 3.5 : 5.2, min: .04, sh: .22, lods: [[1], [1, 1], [.55, 1], [.3, 1], [.14, 1], [.06, 1]] } : far ? { KF: LOW ? 7 : 11, min: .08, sh: .25, lods: [[1], [.5], [.2], [.1], [.05]] } : { KF: LOW ? 4.2 : 6.5, near: LOW ? 3 : 5.0, min: .04, sh: .24, lods: [[1], [1, 1], [.6, 1], [.34, 1], [.16, 1]] }); const q_ = nap(); if (q_) await q_; }
  for (const k in M_.props) { addMany(k, M_.props[k], M_.places[k], { rigid: 1, lods: [[3], [2], [1], [0]], dark: k === 'wires', hang: k.startsWith('chochin') }); const q_ = nap(); if (q_) await q_; }
  if (M_.places.cA) { // where blossom comes down
    const W_ = 300, H_ = 312, a = new Float32Array(W_ * H_); for (const k of ['cA', 'cB', 'cC']) if (M_.places[k]) { const A = arr(M_.places[k].m, Float32Array); for (let i = 0; i < M_.places[k].n; i++) { const s = Math.hypot(A[i * 12], A[i * 12 + 1], A[i * 12 + 2]), x = (A[i * 12 + 9] + 1.0 + 40) * 2, y = (A[i * 12 + 10] + .7 + 92) * 2, R_ = 5.5; for (let v = Math.max(0, Math.ceil(y - R_)); v <= Math.min(H_ - 1, y + R_); v++) for (let u = Math.max(0, Math.ceil(x - R_)); u <= Math.min(W_ - 1, x + R_); u++) a[v * W_ + u] += s * .16 * Math.exp(-((u - x) ** 2 + (v - y) ** 2) / 9); if ((i & 63) === 0) { const q_ = nap(); if (q_) await q_; } } }
    const d = new Uint8Array(W_ * H_); for (let i = 0; i < d.length; i++) d[i] = 255 * (1 - Math.exp(-a[i])); const t = new THREE.DataTexture(d, W_, H_, THREE.RedFormat, THREE.UnsignedByteType); t.unpackAlignment = 1; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uPet.value = t; SEA.petals = d; }
}
const hasFar = !!load.g_far;
await Promise.all([
  load.g_a.then(z => { delete load.g_a; return unpack(z, TOWN.a).then(() => step(.87)); }),
  load.g_base.then(z => { delete load.g_base; return unpack(z, M).then(() => step(.89)); }),
  hasFar ? load.g_far.then(z => { delete load.g_far; return unpack(z, TOWN.far).then(() => step(.91)); }) : Promise.resolve()
]);
await nap(); await addRegion(TOWN.a); await addBase(M); if (hasFar) await addRegion(TOWN.far); for (const r of ['a', 'base', 'far']) if (load['n_' + r]) { const z = load['n_' + r]; delete load['n_' + r]; await dusk(r, await z); } step(.91); await nap();
function trainShadow() { // the train's own shadow
  if (TR.rt) TR.rt.dispose();
  const b = new THREE.Box3(new V3(-13.6, -1.7, -.4), new V3(13.6, 1.7, 4.9)), r = lrect(b), w = LOW ? 1024 : 1536, h = Math.round(w * (r[3] - r[2]) / (r[1] - r[0])), rt_ = depthRT(w, h), c = ortho(r, -60, 60); for (const it of TR.items) if (it.d) { it.gr.makeTranslation(it.piv); it.d.visible = true; it.g.setDrawRange(0, it.lod[2] * 3); } R.setRenderTarget(rt_); R.clear(); R.render(dscene, c); for (const it of TR.items) if (it.d) it.d.visible = false; TR.rt = rt_; U.uST.value = rt_.depthTexture; TR.uv = toUV(c); U.uPxT.value.set(.0085 / (r[1] - r[0]), .0085 / (r[3] - r[2])); }
trainShadow(); nearJob(new V3(SEA.START[0], SEA.START[1] + 8, SEA.START[2] - 1)); wideJob(); topJob(); while (pump(2e6, 999)); step(.94); await nap();
// ------------------------------------------------------------------ sea, sky, light in the air
const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }, still = m => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([[-6000, 250, 6000, 6000], [-6000, -6000, 6000, -120], [-6000, -120, -130, 250], [250, -120, 6000, 250]].flatMap(([a, b, c, d]) => [a, b, 0, c, b, 0, c, d, 0, a, d, 0])), 3)); g.setIndex([0, 1, 2, 3].flatMap(i => [0, 1, 2, 0, 2, 3].map(k => i * 4 + k))); const m = still(new THREE.Mesh(g, shader(G.seaV, G.seaF, SHIP.u))); m.renderOrder = 9000; m.userData.sea = 1; scene.add(m); SEA.sea = m; }
if (SEA.UNDER) { const u = SEA.UNDER, h = new Int16Array(Uint8Array.from(atob(u.z), c => c.charCodeAt(0)).buffer), v = new Float32Array(u.nx * u.ny * 3), ix = []; for (let j = 0, k = 0; j < u.ny; j++) for (let i = 0; i < u.nx; i++, k++) { v[k * 3] = u.x + i * u.c; v[k * 3 + 1] = u.y + j * u.c; v[k * 3 + 2] = h[k] / 100; if (i && j) ix.push(k, k - 1, k - u.nx - 1, k, k - u.nx - 1, k - u.nx); } // earth under everything: a crack shows soil, never sky
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(ix); const m = still(new THREE.Mesh(g, shader(G.undV, G.undF, {}))); m.renderOrder = 8990; scene.add(m); SEA.under = m; }
const SKYM = { uMet: { value: v4(0, 0, 0, 0) }, uMet2: { value: v4(0, 0, 0, 0) } }, inv = { value: new THREE.Matrix4() }; { const m = still(new THREE.Mesh(quad.geometry, shader(G.skyV, G.skyF, { uInv: inv, ...SKYM }, {}, { p: { depthWrite: false } }))); m.renderOrder = 9500; scene.add(m); }
const inst = (base, idx, n, at) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base), 3)); g.setIndex(idx); g.instanceCount = n; for (const k in at) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(at[k]), at[k].length / n)); return g; }, Qd = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], Qi = [0, 1, 2, 0, 2, 3], R4 = n => Array.from({ length: n * 4 }, () => Math.random());
const air = new THREE.Group(); scene.add(air); const addAir = (g, m, o = 9900) => { const x = still(new THREE.Mesh(g, m)); x.renderOrder = o; air.add(x); return x; };
// ------------------------------------------------------------------ grass on every open patch of earth, grown around the walker (worker-decoded, supports split day/night & late arrival)
let LAWN = null;
async function initLawn(raw) {
  if (LAWN || !raw) return LAWN;
  const X0 = -60, Y0 = -92, C = .3, w = 584, h = 470, K = 7, TS = K * C, nx = w / K | 0, ny = h / K | 0;
  const { Z, P0, P1, tz } = (await workPool({ op: 'lawn', z: raw }, [raw.buffer])).out;
  const mk = (d, f, t, l) => { const x = new THREE.DataTexture(d, w, h, f, t); x.minFilter = x.magFilter = l; x.needsUpdate = true; return x; };
  U.uLz.value = mk(Z, THREE.RedFormat, THREE.FloatType, THREE.NearestFilter);
  U.uLa.value = mk(P0, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter);
  if (P1) U.uLn.value = mk(P1, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter);
  else if (!U.uLn.value) { const z1 = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType); z1.needsUpdate = true; U.uLn.value = z1; }
  const NB = LOW ? 620 : 1700, RCH = LOW ? 20 : 32, bl = new Float32Array(NB * 20), ix = new Uint16Array(NB * 9), g0 = new THREE.BufferAttribute(bl, 4), gi = new THREE.BufferAttribute(ix, 1);
  let sd = 7; const rd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < NB; i++) { const v = [rd() * TS, rd() * TS, rd() * 6.283, i / NB]; for (let j = 0; j < 5; j++) bl.set(v, (i * 5 + j) * 4); [0, 1, 2, 0, 2, 3, 3, 2, 4].forEach((k, j) => { ix[i * 9 + j] = i * 5 + k; }); }
  const m = mat('grassm', { LAWN: 1 }); m.uniforms.uLg = { value: v4(X0, Y0, 1 / C, RCH) }; m.uniforms.uLt = { value: V2(TS, 1) };
  const share = d => Math.min(1, Math.pow(7 / Math.max(d, 1), 1.5)), BK = [0, 8.5, 12, 17, 23].map(d => { const g = new THREE.InstancedBufferGeometry(), at = new THREE.InstancedBufferAttribute(new Float32Array(1400), 2); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('bl', g0); g.setAttribute('at', at); g.setIndex(gi); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new V3(), 1e9); const me = still(new THREE.Mesh(g, m)); me.renderOrder = 6; me.frustumCulled = false; air.add(me); return { d, g, at, me, n: 0 }; }), bx = new THREE.Box3();
  LAWN = SEA.LAWN = { m, on: true, tick() { const DD = Math.max(.35, DET); m.uniforms.uLt.value.y = DD; for (const q of BK) q.n = 0; if (this.on && U.uExt.value > 0) { const a = Math.max(0, Math.floor((ey.x - RCH - X0) / TS)), b = Math.min(nx - 1, Math.floor((ey.x + RCH - X0) / TS)), c = Math.max(0, Math.floor((ey.y - RCH - Y0) / TS)), d = Math.min(ny - 1, Math.floor((ey.y + RCH - Y0) / TS)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const z0 = tz[(j * nx + i) * 2]; if (z0 > 1e8) continue; const x = X0 + i * TS, y = Y0 + j * TS, dx = Math.max(x - ey.x, 0, ey.x - x - TS), dy = Math.max(y - ey.y, 0, ey.y - y - TS), D = Math.hypot(dx, dy); if (D > RCH) continue; bx.min.set(x - .1, y - .1, z0 - .1); bx.max.set(x + TS + .1, y + TS + .1, tz[(j * nx + i) * 2 + 1] + .3); if (!fr0.intersectsBox(bx)) continue; let k = 4; while (D < BK[k].d) k--; const q = BK[k]; if (q.n < 700) { q.at.array[q.n * 2] = x; q.at.array[q.n * 2 + 1] = y; q.n++; } } }
      for (const q of BK) { q.me.visible = q.n > 0; q.g.instanceCount = q.n; if (q.n) { q.at.needsUpdate = true; q.g.setDrawRange(0, Math.ceil(NB * Math.min(1, share(q.d) * DD)) * 9); } } }, count: () => BK.map(q => q.n) };
  return LAWN;
}
async function addLawnNight(raw) {
  if (!raw) return;
  const P1 = (await workPool({ op: 'lawnN', z: raw }, [raw.buffer])).out;
  const t = new THREE.DataTexture(P1, 584, 470, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const old = U.uLn.value; U.uLn.value = t; if (old) old.dispose();
}
if (load.lawn) { const lb = load.lawn; delete load.lawn; await initLawn(await lb); }
// ------------------------------------------------------------------ mist lies where a district is still on its way, and lifts when it has come
const MIST = (() => { const w = 96, h = 112, D = [], T_ = new Uint8Array(w * h), t = new THREE.DataTexture(T_, w, h, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; U.uMiss.value = t;
  if (!TOWN.far) for (const n of SEA.then) { const r = n.slice(2), man = n.startsWith('g_') && TOWN[r]; if (!man || !man.chunks || !man.chunks.length || !FILES[n]) continue; const c = new Uint8Array(w * h), z = new Float32Array(w * h).fill(1e9); for (const k of man.chunks) { if (k.ex[0] > 40 || k.ex[1] > 40) continue; const a = Math.max(0, (k.lo[0] + 64) / 2 | 0), b = Math.min(w - 1, (k.lo[0] + k.ex[0] + 64) / 2 | 0), e = Math.max(0, (k.lo[1] + 100) / 2 | 0), f = Math.min(h - 1, (k.lo[1] + k.ex[1] + 100) / 2 | 0); for (let j = e; j <= f; j++) for (let i = a; i <= b; i++) { c[j * w + i]++; z[j * w + i] = Math.min(z[j * w + i], k.lo[2]); } }
    if (r !== 'b') for (let q = 0; q < 1; q++) { const o = c.slice(), y = z.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; if (!o[k]) for (const e of [1, -1, w, -w]) if (o[k + e]) { c[k] = 1; z[k] = y[k + e]; } } } // blossom hangs over the edge
    const m = new Float32Array(w * h), P = []; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { let s = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) s += c[(j + v) * w + i + u] >= (r === 'b' ? 3 : 1) ? 1 : 0; m[j * w + i] = s / 9; if (s > 6 && (i * 7 + j * 13) % 17 === 0) P.push([i * 2 - 63, j * 2 - 99, z[j * w + i]]); }
    const q = P.filter((_, i) => i % Math.max(1, Math.ceil(P.length / 26)) === 0), u = { uA: { value: 1 } }; let me = null; if (q.length) { me = addAir(inst(Qd, Qi, q.length, { at: q.flatMap(p => [p[0] + rnd(-2, 2), p[1] + rnd(-2, 2), p[2] + rnd(2, 5), rnd(7, 11)]), rnd: R4(q.length) }), shader(G.puffV, G.puffF, u, {}, { p: { transparent: true, depthWrite: false } }), 9890); } D.push({ n, m, k: 1, to: 1, u, me }); }
  const paint = () => { let on = 0; T_.fill(0); for (const d of D) { if (d.me) { d.me.visible = d.k > 0; d.u.uA.value = d.k; } if (d.k <= 0) continue; on = 1; for (let i = 0; i < T_.length; i++) T_[i] = Math.max(T_[i], d.m[i] * d.k * 255); } U.uMissK.value = on; t.needsUpdate = true; }; paint();
  return { D, got: new Set(), come(n) { this.got.add(n); swap(n.slice(2)); if (this.got.has('g_more')) for (const d of D) if (this.got.has(d.n)) d.to = 0; }, clear() { for (const d of D) d.to = d.k = 0; paint(); }, tick(dt) { let ch = false; for (const d of D) if (d.k > d.to) { d.k = Math.max(d.to, d.k - dt / 1.6); ch = true; } if (ch) paint(); } }; })();
// ------------------------------------------------------------------ the inside of the hill
const TUN = (() => { const u = { uTrn: { value: v4(0, 0, 0, 1) } }, two = [[-27.5, -1, 0], [93.5, 1, 0]].map(([x0, s]) => { const P = [], N = [], K = [], I = [], cut = {}; const add = (p, n, k, u_ = 0) => { P.push(p[0], p[1] + RY, p[2] + ZR); N.push(...n); K.push(u_, k); return P.length / 3 - 1; }, quad_ = (a, b, c, d, n, k, U_ = [0, 0, 0, 0]) => { const q = [a, b, c, d].map((p, i) => add(p, n, k, U_[i])), e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], g = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; I.push(...(g > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(i => q[i])); }, box = (x, y, z, a, b, c, k) => { for (const [n, i] of [[[1, 0, 0], 0], [[-1, 0, 0], 0], [[0, 1, 0], 1], [[0, -1, 0], 1], [[0, 0, 1], 2]]) { const h = [a / 2, b / 2, c / 2], o = [x, y, z], j = (i + 1) % 3, l = (i + 2) % 3, pt = (e, f) => { const q = o.slice(); q[i] += n[i] * h[i]; q[j] += e * h[j]; q[l] += f * h[l]; return q; }; quad_(pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), n, k); } };
    const R_ = 2.15, prof = [[R_, -.56, 0, -1, 0]]; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; prof.push([Math.cos(a) * R_, 3.4 + Math.sin(a) * R_, 3.96 + a * R_, -Math.cos(a), -Math.sin(a)]); } prof.push([-R_, -.56, 3.96 * 2 + Math.PI * R_, 1, 0]);
    for (let j = 0; j < 24; j++) { const a = x0 + s * j * 4, b = a + s * 4; if (j === 9) cut.near = I.length; for (let i = 0; i + 1 < prof.length; i++) { const p = prof[i], q = prof[i + 1], o = P.length / 3; for (const [x, v] of [[a, p], [b, p], [b, q], [a, q]]) add([x, v[0], v[1]], [0, v[3], v[4]], 0, v[2]); I.push(...(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(k => k + o)); }
      const tr = s < 0 ? -30 : 102, c = s > 0 ? Math.max(a, tr) : Math.min(a, tr); quad_([a, R_, -.485], [b, R_, -.485], [b, -R_, -.485], [a, -R_, -.485], [0, 0, 1], 1); if ((b - c) * s > .1) { for (const y of [-.5335, .5335]) { box((b + c) / 2, y, -.012, Math.abs(b - c), .062, .024, 2); box((b + c) / 2, y, -.072, Math.abs(b - c), .022, .10, 2); } for (let x = Math.ceil(Math.min(b, c) / .66667) * .66667; x < Math.max(b, c); x += .66667) box(x, 0, -.21, .20, 2.1, .15, 3); }
      for (let k = Math.ceil(Math.min(a, b) / 7); k * 7 < Math.max(a, b); k++) { const x = k * 7, t = (k % 2 + 2) % 2 === 0 ? 1 : -1; if ((x - x0) * s < 3) continue; box(x, t * 2.105, 2.70, .13, .09, .05, 4); box(x, t * 2.105, 3.02, .13, .09, .05, 4); box(x, t * 2.135, 2.86, .10, .03, .36, 4); const o = P.length / 3; for (let i = 0; i <= 10; i++) { const a_ = i / 10 * 6.2832, n = [Math.cos(a_), Math.sin(a_), 0]; add([x + n[0] * .045, t * 2.06 + n[1] * .045, 2.725], n, 5); add([x + n[0] * .045, t * 2.06 + n[1] * .045, 2.995], n, 5); } for (let i = 0; i < 10; i++) I.push(o + i * 2, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 3); } }
    { const e = x0 + s * 95.9; quad_([e, 2.3, -.6], [e, -2.3, -.6], [e, -2.3, 5.7], [e, 2.3, 5.7], [-s, 0, 0], 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('nr', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('kd', new THREE.BufferAttribute(new Float32Array(K), 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); const mt = v => shader(G.tunV, G.tunF, { uTrn: v }, {}, { side: THREE.FrontSide }), v = { value: v4(0, 0, x0, s) }, me = still(new THREE.Mesh(g, mt(v))); me.frustumCulled = false; me.renderOrder = 7; air.add(me);
    const e = x0 + s * 36, cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([e, RY - 2.3, ZR - .7, e, RY + 2.3, ZR - .7, e, RY + 2.3, ZR + 5.7, e, RY - 2.3, ZR + 5.7]), 3)); cg.setAttribute('nr', new THREE.BufferAttribute(new Float32Array(12), 3)); cg.setAttribute('kd', new THREE.BufferAttribute(new Float32Array([0, 6, 0, 6, 0, 6, 0, 6]), 2)); cg.setIndex([0, 1, 2, 0, 2, 3]); const cm = mt(v); cm.side = THREE.DoubleSide; const cap = still(new THREE.Mesh(cg, cm)); cap.frustumCulled = false; cap.renderOrder = 7; air.add(cap); return { me, g, cap, v, near: cut.near, all: I.length, x0, s }; });
  return { two, tick() { for (const t of two) t.me.visible = t.cap.visible = false; return; const ride = !!me.car, out = U.uExt.value > .3 && (!ride || ey.x > -27 && ey.x < 93); if (SEA.fly) SEA.fly.visible = out; if (SEA.petal) SEA.petal.visible = out; for (const t of two) { const d = (ey.x - t.x0) * t.s; t.me.visible = d > -90; t.cap.visible = !ride && t.me.visible; t.g.setDrawRange(0, ride ? t.all : t.near); t.v.value.x = TR.x; t.v.value.y = TR.st !== 'hid' || ride ? 1 : 0; } } }; })();
const STX = x => 59.0 + x, STY = y => -13.0 + y, smoke = (L, n, h, w, a, v) => { const at = [], r = []; for (const p of L) for (let i = 0; i < n; i++) { at.push(...p); r.push(Math.random(), Math.random(), Math.random(), Math.random()); } return addAir(inst(Qd, Qi, L.length * n, { at, rnd: r }), shader(G.smokeV, G.smokeF, { uSm: { value: v4(h, w, a, v) } }, {}, { p: { transparent: true, depthWrite: false } }), 8100); };
smoke([[50.3, 147.0, 6.73], [50.3, 139.0, 4.33], [41.6, 147.0, 6.73], [41.6, 139.0, 4.33], [67.7, 147.0, 6.73], [67.7, 139.0, 4.33], [76.4, 147.0, 6.73], [76.4, 139.0, 4.33]], LOW ? 8 : 14, 3.2, .42, .30, .075); smoke([[-271, 690, 8], [-140, 640, 6], [294, 750, 8], [330, 520, 6], [-210, -330, 4], [300, -290, 4]], LOW ? 14 : 34, 120, 17, .13, .010);
{ const at = n => Array.from({ length: n * 3 }, () => Math.random()), fall = (n, x, z) => addAir(inst(Qd, Qi, n, { at: at(n), rnd: R4(n) }), shader(G.petV, G.petF, { uBox: { value: new V3(x, x, z) } }, {}, { vsh: 1, p: { transparent: true, depthWrite: false } }), 9700); const a = fall(LOW ? 4200 : 16000, 24, 12), b = fall(LOW ? 4200 : 30000, 90, 34); SEA.petal = { set visible(v) { a.visible = b.visible = v; } }; }
// ------------------------------------------------------------------ the hour: late sun, afterglow, night
const TURN = .42, LAMPMAP = (() => { const w = 484, h = 484, a = new Float32Array(w * h * 4), wt = new Float32Array(w * h); for (const [x, y, z, r, g, b, W_] of TOWN.lamps || []) { const u = (x + 62) * 2, v = (y + 28) * 2, R_ = 20; for (let j = Math.max(0, Math.ceil(v - R_)); j <= Math.min(h - 1, v + R_); j++) for (let i = Math.max(0, Math.ceil(u - R_)); i <= Math.min(w - 1, u + R_); i++) { const d2 = ((i - u) ** 2 + (j - v) ** 2) / 4, k = W_ * .021 / (d2 + 1.6) * Math.max(0, 1 - d2 / 100), p = j * w + i; a[p * 4] += r * k; a[p * 4 + 1] += g * k; a[p * 4 + 2] += b * k; a[p * 4 + 3] += z * k; wt[p] += k; } } for (let p = 0; p < w * h; p++) a[p * 4 + 3] = wt[p] ? a[p * 4 + 3] / wt[p] : 0;
  const H = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) H[i] = THREE.DataUtils.toHalfFloat(a[i]); const t = new THREE.DataTexture(H, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLampM.value = t; return { a, w, h }; })();
function lampNear(x, y, z) { const i = Math.round((x + 62) * 2), j = Math.round((y + 28) * 2), { a, w, h } = LAMPMAP; if (i < 0 || j < 0 || i >= w || j >= h) return [0, 0, 0]; const p = (j * w + i) * 4, d = z + .3 - a[p + 3], k = .8 / (1 + d * d * .10); return [a[p] * k, a[p + 1] * k, a[p + 2] * k]; }
const HOURS = [ // SUNC, HAZE, AMB, uDayL, uLampL, uSkyL, uCardL, uGlow (windows, lamps, paper, share of windows lit), bloom
  [[.62, .58, .53], [.360, .412, .448], [.470, .515, .550], [1.95, 1.78, 1.62], [.13, .13, .13], [0, 0, 0], [1, 1, 1], [.85, .85, .6, .6], .8, 1.18],
  [[.06, .065, .09], [.088, .115, .172], [.115, .150, .225], [.030, .032, .045], [1.35, 1.35, 1.35], [.125, .160, .245], [.34, .40, .54], [1.35, 1.35, .95, .85], 1.35, .75],
  [[.10, .135, .21], [.0165, .0220, .0355], [.030, .040, .068], [0, 0, 0], [1.8, 1.8, 1.8], [.032, .043, .074], [.10, .125, .18], [1.5, 1.6, 1.1, .85], 1.6, .95]];
const TOD = { k: 0, to: 0, ok: false, auto: !Q.has('test') || Q.has('auto'), age: 0, v: 8, flash: [0, 0, 0] }, hour = () => { if (TOD.ok) { TOD.auto = false; TOD.v = 8; TOD.to = (TOD.to + 1) % 3; icon(); wake(); } }, icon = () => { $('tod').dataset.k = (TOD.to + 1) % 3; };
function tod(dt) { const T = TOD; if (T.auto && T.ok && live) { T.age += dt; const w = T.age > 420 ? 2 : T.age > 200 ? 1 : 0; if (w > T.to) { T.to = w; T.v = 60; icon(); } } // left alone, the blue hour deepens into night after three and a half minutes
  if (T.k !== T.to) T.k = T.to > T.k ? Math.min(T.to, T.k + dt / T.v) : Math.max(T.to, T.k - dt / 5); const i = Math.min(1, Math.floor(T.k)), e = T.k - i, f = e * e * (3 - 2 * e), a = HOURS[i], b = HOURS[i + 1], m = (q, o) => { const v = a[q].map((x, j) => x + (b[q][j] - x) * f); o.value.set(...v); };
  m(0, U.SUNC); m(1, U.HAZE); m(2, U.AMB); m(3, U.uDayL); m(4, U.uLampL); m(5, U.uSkyL); m(6, U.uCardL); m(7, U.uGlow); mF.uniforms.uBl.value = a[8] + (b[8] - a[8]) * f; U.uFall.value = (a[9] + (b[9] - a[9]) * f) * (.78 + .22 * Math.sin(U.uT.value * .06)); U.uW.value.set(i ? 0 : 1 - f, i ? 1 - f : f, i ? f : 0); U.uFill.value.set(.016, .017, .018).multiply(U.uDayL.value).addScaledVector(U.uSkyL.value, .085); festival(dt); const F_ = T.flash; U.uSkyL.value.x += F_[0]; U.uSkyL.value.y += F_[1]; U.uSkyL.value.z += F_[2]; U.AMB.value.x += F_[0] * .6; U.AMB.value.y += F_[1] * .6; U.AMB.value.z += F_[2] * .6; }
async function dusk(r, z) { // lamplight and open sky for every point of a district, in the order the points already have
  const S_ = TOWN.night[r], o = (await work(z, S_.map(s => s.slice(0, 5)), [])).out, L = [], f = v => { if (v && typeof v === 'object') { if (v.nn !== undefined) L.push(v); for (const k in v) if (k !== 'at_' && k !== 'gs' && k !== 'b' && k !== '_bm' && !v[k]?.a) f(v[k]); } }; f(r === 'base' ? M : TOWN[r]); let n = 0;
  for (const c of L) { const a = o[c.nn], nv = S_[c.nn][5]; if (c.b) { const q = new Uint16Array(a.buffer); c.b.items.forEach((it, i) => { it.nl = [q[i * 4] / 1024, q[i * 4 + 1] / 1024, q[i * 4 + 2] / 1024, Math.min(1, q[i * 4 + 3] / 1024 * 1.15)]; }); continue; } let e = a; if (nv) { const m = a.length / 4, w = new Uint32Array(a.buffer, a.byteOffset, m), x = new Uint32Array(m * nv); for (let i = 0, p = 0; i < m; i++) for (let j = 0; j < nv; j++) x[p++] = w[i]; e = new Uint8Array(x.buffer); }
    if (c._bm) { const { it, off } = c._bm; if (!it._anBuf) it._anBuf = new Uint8Array(it._nv * 4); it._anBuf.set(e, off * 4); if (--it._anLeft <= 0) { const attr = still_(it._anBuf, 4, true); it.c.at_.an = attr; for (const g of it.c.gs) g.setAttribute('an', attr); it._anBuf = null; } }
    else if (c.at_) { c.at_.an = still_(e, 4, true); for (const g of c.gs) g.setAttribute('an', c.at_.an); }
    if ((n += e.length) > 120000) { n = 0; const q_ = nap(true); if (q_) await q_; } } }
// ------------------------------------------------------------------ halos round the lamps, a shooting star now and then
const SHOW = { met: 5 }, uFlare = { value: 0 };
function festival(dt) { const wz = U.uW.value.z; if (wz > .6 && live) { SHOW.met -= dt; if (SHOW.met < 0) { SHOW.met = rnd(18, 40); SHOW.mt = 0; const v = Math.random() < .5 ? -1 : 1; SKYM.uMet.value.set(rnd(-.9, .9), rnd(.55, .85), 0, 1); SKYM.uMet2.value.set(v * .93, -.37, 0, 0); } }
  if (SHOW.mt !== undefined) { SHOW.mt += dt; SKYM.uMet2.value.z = SHOW.mt * .75; SKYM.uMet.value.w = Math.max(0, 1 - SHOW.mt / .7); if (SHOW.mt > .8) { SHOW.mt = undefined; SKYM.uMet.value.w = 0; } } }
{ const at = [], col = [], siz = []; for (const [x, y, z, r, g, b, w, ng] of TOWN.lamps || []) { if (w < 10) continue; at.push(x, y, z + .06); const m = Math.max(r, g, b); col.push(r / m, g / m * .9, b / m * .8, ng ? .15 : .11); siz.push(.60 * Math.sqrt(Math.min(w, 40) / 9), 0, 0, .8); }
  if (at.length) SHOW.halo = addAir(inst(Qd, Qi, at.length / 3, { at, col, siz }), shader(G.haloV, G.haloF, { uFlare, uOff: { value: v4(0, 0, 0, 1) } }, {}, { p: add }), 9880); SHOW.tl = { value: v4(0, 0, 0, 1) }; SHOW.tm = addAir(inst(Qd, Qi, 3, { at: [13.12, 0, 3.302, -13.02, .769, 1.249, -13.02, -.769, 1.249], col: [1, .84, .58, 1.5, 1, .10, .05, .8, 1, .10, .05, .8], siz: [1.5, 3, 0, .9, .34, 2, 0, .9, .34, 2, 0, .9] }), shader(G.haloV, G.haloF, { uFlare, uOff: SHOW.tl }, {}, { p: add }), 9881); }
{ const L = SHIP.bulbs = [], run = (a, b, d, n) => { for (let i = 1; i < n; i++) { const t = i / n; L.push([0, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - d * 4 * t * (1 - t) - .04]); } }; run([9.6, 1.9], [7.3, 6.25], .1, 5); run([7.3, 6.25], [.15, 5.35], .7, 9); run([.15, 5.35], [-7.6, 5.35], .75, 9); run([-7.6, 5.35], [-9.3, 1.9], .1, 5);
  if (0) SHIP.halo = addAir(inst(Qd, Qi, L.length, { at: L.flatMap(() => [80.4, 48.9, 2]), col: L.flatMap(() => [1, .80, .50, .12]), siz: L.flatMap(() => [.34, 0, 0, .8]) }), shader(G.haloV, G.haloF, { uFlare, uOff: { value: v4(0, 0, 0, 1) } }, {}, { p: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } }), 9882); }
// ------------------------------------------------------------------ painted animals
const grid = (() => { const n = 45, p = [], ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) p.push(i / (n - 1), j / (n - 1), 0); for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; })();
const flat = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex(Qi); return g; })();
function card(tex, n, px, ox, oy, sc, kind, gain, tint, haze = 0) { const u = { uMap: TU[tex], uCell: { value: v4(px, ox, oy, sc) }, uAt: { value: new V3() }, uRot: { value: v4(0, 0, 0, 1) }, uK: { value: v4(0, 0, 0, 0) }, uKind: { value: kind }, uPose: { value: v4(n, 0, 0, 0) }, uTint: { value: lin(tint).multiplyScalar(gain) }, uHaze: { value: haze }, uAlpha: { value: 1 } }, m = still(new THREE.Mesh(kind > 5 ? flat : grid, shader(G.cardV, G.cardF, u, {}, { p: { transparent: true, depthWrite: false } }))); m.renderOrder = 9700; sprites.add(m); return { m, u }; }
function blob(x, y, z, rx, ry) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-rx, -ry, 0, rx, -ry, 0, rx, ry, 0, -rx, ry, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex(Qi); const m = new THREE.Mesh(g, shader(G.blobV, G.blobF, {}, {}, { p: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } })); m.frustumCulled = false; m.position.set(x, y, z); m.renderOrder = 9600; sprites.add(m); return m; }
const wrap = a => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
const birds = [], perched = [];
// ------------------------------------------------------------------ gulls with a body: some glide over the bay, some stand about and leave when one comes too near
const GK = {};
async function addGulls(m, z) { await unpack(z, m); for (const X of ['stand', 'fly']) { const q = m[X], N = q.n, w = 128, h = Math.ceil(N / w), Fn = q.names.length, S_ = w * h * 4, fp = new Float32Array(S_ * Fn), fn = new Float32Array(S_ * Fn), P0 = arr(q.p[0], Int16Array), ix = arr(q.f, Uint16Array);
    for (let k = 0; k < Fn; k++) { const o = k * S_, D = k ? arr(q.p[k], Int16Array) : null; for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) fp[o + i * 4 + c] = (P0[i * 3 + c] + (D ? D[i * 3 + c] : 0)) * m.step;
      for (let t = 0; t < ix.length; t += 3) { const A = o + ix[t] * 4, B_ = o + ix[t + 1] * 4, C = o + ix[t + 2] * 4, ax = fp[B_] - fp[A], ay = fp[B_ + 1] - fp[A + 1], az = fp[B_ + 2] - fp[A + 2], bx = fp[C] - fp[A], by = fp[C + 1] - fp[A + 1], bz = fp[C + 2] - fp[A + 2], x = ay * bz - az * by, y = az * bx - ax * bz, r = ax * by - ay * bx; for (const j of [A, B_, C]) { fn[j] += x; fn[j + 1] += y; fn[j + 2] += r; } }
      for (let i = 0; i < N; i++) { const j = o + i * 4, l = Math.hypot(fn[j], fn[j + 1], fn[j + 2]) || 1; fn[j] /= l; fn[j + 1] /= l; fn[j + 2] /= l; } const q_ = nap(true); if (q_) await q_; }
    const at = d => { const t = new THREE.DataArrayTexture(d, w, h, Fn); t.format = THREE.RGBAFormat; t.type = THREE.FloatType; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return { value: t }; };
    const g = new THREE.BufferGeometry(); g.setAttribute('gc', new THREE.BufferAttribute(arr(q.c, Uint8Array), 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); GK[X] = { g, sh: { uGP: at(fp), uGN: at(fn) }, id: Object.fromEntries(q.names.map((n, i) => [n, i])) }; const q2_ = nap(true); if (q2_) await q2_; }
  for (const b of birds) { b.b = body('fly'); const q_ = nap(); if (q_) await q_; } for (const p of SEA.PERCH || []) { perched.push(new Percher(p)); const q_ = nap(); if (q_) await q_; } GK.ok = true; }
function body(X) { const K = GK[X], u = { ...K.sh, uGr: { value: M4() }, uPose: { value: v4(0, 0, 0, 1) }, uAmb: { value: new V3() } }, m = new THREE.Mesh(K.g, shader(G.gullV, G.gullF, u, {}, { p: { transparent: true } })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 9500; m.visible = false; scene.add(m); return { m, u }; }
const tm2 = new V3(), eul = new THREE.Euler(0, 0, 0, 'ZXY'), glow_ = (u, p, k) => { const A = U.AMB.value, L = lampNear(p.x, p.y, p.z), l = U.uLampL.value; u.uAmb.value.set(A.x * k + L[0] * l.x, A.y * k + L[1] * l.y, A.z * k + L[2] * l.z); };
class Percher { constructor(o) { Object.assign(this, { yaw: 0, s: 1.12, near: 1.5, snd: 'crow1' }, o); this.p = new V3(...o.at); this.b = body('stand'); this.a = this.c = GK.stand.id.rest; this.w = 1; this.d = .2; this.t = rnd(1, 4); this.q = []; this.hush = rnd(4, 14); this.f = blob(this.p.x, this.p.y, this.p.z + .004, .15, .10); }
  go(n, d = .22) { const k = GK.stand.id[n]; if (k === this.c) return; this.a = this.c; this.c = k; this.w = 0; this.d = d; }
  cry() { const t = U.uT.value; this.hush = rnd(16, 40); this.q = [[t, 'call_half', .10], [t + .16, 'call_open', .12], [t + .72, 'call_half', .10], [t + .95, 'rest', .22]]; this.t = t + 2; play(this.snd, this.p.clone().add(new V3(0, 0, .35)), .6, rnd(.95, 1.06), 2.6, this.p.distanceTo(ey)); }
  tick(dt, t) { const D = this.p.distanceTo(ey), b = this.b; if (this.away) { if (t - this.away > 30 && D > 9 && !fr0.containsPoint(this.p) && U.uW.value.z < .5) this.away = 0; b.m.visible = this.f.visible = false; return; } const vis = D < 90 && (D < 1.5 || fr0.containsPoint(tmp.copy(this.p))); b.m.visible = this.f.visible = vis; this.hush -= dt;
    if (live && D < this.near + .2 && Math.hypot(ey.x - this.p.x, ey.y - this.p.y) < this.near) { this.away = t; const f = birds.reduce((a, q) => q.zone === 'sea' && q.p.distanceTo(ey) > a.p.distanceTo(ey) ? q : a, birds[0]); f.leave(this); play('flap', this.p, .5, 1, 2, D); play('crow0', this.p, .5, 1, 3, D); return; }
    while (this.q.length && t >= this.q[0][0]) { const q = this.q.shift(); this.go(q[1], q[2]); }
    if (!this.q.length && t > this.t && U.uW.value.z > .5) { this.go('tuck', .5); this.t = t + 3; } else if (!this.q.length && t > this.t) { const a = wrap(Math.atan2(-(ey.x - this.p.x), ey.y - this.p.y) - this.yaw), r = Math.random(), look = D < 7 && Math.abs(a) < 1.6 ? (a > .45 ? 'look_l' : a < -.45 ? 'look_r' : 'rest') : ['look_l', 'look_r', 'rest', 'tuck', 'rest'][Math.random() * 5 | 0]; if (r < .30) { this.q = [[t, 'blink', .05], [t + .12, 'rest', .07]]; this.t = t + rnd(1.5, 4); } else if (r < .40 && D > 5) { this.q = [[t, 'down', .3], [t + rnd(.6, 1.6), 'rest', .3]]; this.t = t + rnd(3, 5); } else if (r < .52 && D > 4) { this.q = [[t, 'step_l', .16], [t + .24, 'rest', .12], [t + .40, 'step_r', .16], [t + .64, 'rest', .14]]; this.t = t + rnd(2, 5); } else { this.go(look, .16); this.t = t + rnd(1.2, 4.2); } if (live && this.hush < 0 && D < 40 && U.uW.value.z < .5 && Math.random() < .5) this.cry(); }
    this.w = Math.min(1, this.w + dt / this.d); if (!vis) return; const k = this.w * this.w * (3 - 2 * this.w); b.u.uPose.value.set(this.a, this.c, k, 1); glow_(b.u, this.p, .95); b.u.uGr.value.makeRotationZ(this.yaw).scale(tmp.setScalar(this.s)).setPosition(this.p.x, this.p.y, this.p.z); } }
// ------------------------------------------------------------------ cats with a body: they walk the town, sit down, sleep, look up at one
const CATS = [], IRIS = { gold: [.62, .36, .05], green: [.28, .42, .10], amber: [.70, .27, .03] };
async function addCats(m, z) { await unpack(z, m); const N = m.n, w = 128, h = Math.ceil(N / w), Fn = m.names.length, fp = new Float32Array(w * h * 4 * Fn), fn = new Float32Array(w * h * 4 * Fn), P0 = arr(m.p, Uint16Array), ix = arr(m.f, Uint16Array), pv = []; let di = 0;
  for (let k = 0; k < Fn; k++) { const o = k * w * h * 4, D = k === m.stand ? null : arr(m.d[di++], Int16Array); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) fp[o + i * 4 + c] = m.lo[c] + m.ex[c] * P0[i * 3 + c] / 65535 + (D ? D[i * 3 + c] * m.step : 0); const q_ = nap(); if (q_) await q_; }
  const o0 = m.stand * w * h * 4; for (let i = 0; i < N; i++) { const y = fp[o0 + i * 4 + 1], q = fp[o0 + i * 4 + 2], t = ((y - .07) * .09 + (q - .17) * .07) / .013; const s = clamp(t, 0, 1); fp[o0 + i * 4 + 3] = q > .12 ? s * s * (3 - 2 * s) : 0; }
  for (let k = 0; k < Fn; k++) { const o = k * w * h * 4, a = [0, 0, 0]; let n = 0; for (let i = 0; i < N; i++) { const v = fp[o0 + i * 4 + 3]; if (v > .3 && v < .7) { for (let c = 0; c < 3; c++) a[c] += fp[o + i * 4 + c]; n++; } } pv.push(new V3(a[0] / n, a[1] / n, a[2] / n));
    for (let t = 0; t < ix.length; t += 3) { const A = o + ix[t] * 4, B_ = o + ix[t + 1] * 4, C = o + ix[t + 2] * 4, ax = fp[B_] - fp[A], ay = fp[B_ + 1] - fp[A + 1], az = fp[B_ + 2] - fp[A + 2], bx = fp[C] - fp[A], by = fp[C + 1] - fp[A + 1], bz = fp[C + 2] - fp[A + 2], x = ay * bz - az * by, y = az * bx - ax * bz, q = ax * by - ay * bx; for (const j of [A, B_, C]) { fn[j] += x; fn[j + 1] += y; fn[j + 2] += q; } }
    for (let i = 0; i < N; i++) { const j = o + i * 4, l = Math.hypot(fn[j], fn[j + 1], fn[j + 2]) || 1; fn[j] /= l; fn[j + 1] /= l; fn[j + 2] /= l; } const q_ = nap(true); if (q_) await q_; }
  const at = (d, n, type) => { const t = new THREE.DataArrayTexture(d, w, h, n); t.format = THREE.RGBAFormat; t.type = type; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return { value: t }; }, cc = new Uint8Array(w * h * 16); for (let k = 0; k < 4; k++) { const C = arr(m.co[k], Uint8Array); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) cc[(k * w * h + i) * 4 + c] = C[i * 3 + c]; }
  const q3_ = nap(true); if (q3_) await q3_;
  const sh = { uCP: at(fp, Fn, THREE.FloatType), uCN: at(fn, Fn, THREE.FloatType), uCC: at(cc, 4, THREE.UnsignedByteType) }, ms = new THREE.BufferAttribute(arr(m.ms, Uint8Array), 4, true), fu = new THREE.BufferAttribute(arr(m.fu, Uint8Array), 1, true), index = new THREE.BufferAttribute(ix, 1); Cat.kit = { m, sh, ms, fu, index, pv, id: Object.fromEntries(m.names.map((n, i) => [n, i])) };
  for (const o of SEA.CATSPOT || []) { CATS.push(new Cat(o)); const q_ = nap(true); if (q_) await q_; } }
// two toms on one street.  they see each other, stalk up, go stiff and sideways, sing at each other, spit, and one of them runs.  step in close and both stop and stare
const DUEL = [], CRY = [[.3, 'a', 0], [2.0, 'b', 0], [4.0, 'a', 1], [5.9, 'b', 1], [9.6, 'a', 0], [10.6, 'b', 3], [12.6, 'a', 3], [14.6, 'a', 4], [14.9, 'b', 4], [17.2, 'a', 2], [18.2, 'b', 2], [21.6, 'b', 5], [22.7, 'a', 5]], ROW = 23.9;
const cry = (c, n, v = 1) => { const S_ = c.tom[n], D = c.p.distanceTo(ey); c.yow = S[S_] ? S[S_].duration * .85 : 1; c.snd_ = play(S_, new V3(c.p.x, c.p.y, c.p.z + .26), v, rnd(.97, 1.03), 3.4, D); if (n === 5) { c.vz = 1.7; const f = c.foe; if (f) { f.kb = .9; f.vz = 1.3; } } };
const quiet = c => { const q = c.snd_; c.yow = 0; if (q && ac) { q.g.gain.cancelScheduledValues(ac.currentTime); q.g.gain.setTargetAtTime(0, ac.currentTime, .05); } c.snd_ = null; };
const hey = c => { const d = DUEL.find(d => d.a === c || d.b === c); if (!d || d.poked > 0) return; d.poked = 1.6; quiet(d.a); quiet(d.b); play(c.tom[5], new V3(c.p.x, c.p.y, c.p.z + .26), 1, rnd(.98, 1.05), 3.4, c.p.distanceTo(ey)); c.vz = 1.5; };
function brawl(dt, t) { if (!DUEL.length) for (const c of CATS) if (c.den) { const d = DUEL.find(d => d.den === c.den); d ? d.b = c : DUEL.push({ den: c.den, a: c, b: null, st: 'calm', t: 0, k: 0, cool: 5, poked: 0, side: 1 }); }
  for (const d of DUEL) { const { a, b } = d; if (!b) continue; const mx = (a.p.x + b.p.x) / 2, my = (a.p.y + b.p.y) / 2, D = Math.hypot(ey.x - mx, ey.y - my, ey.z - a.p.z), L = Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y); d.t += dt; d.poked -= dt;
    if (d.st === 'calm') { d.cool -= dt; if (d.cool < 0 && live && !me.car && D < 24 && L < 20) { let ok = 1; for (const c of [a, b]) { if (c.st === 'down') c.st = 'up'; if (c.st !== 'walk') ok = 0; } if (ok) { d.st = 'meet'; d.t = 0; a.foe = b; b.foe = a; } } }
    else if (d.st === 'meet') { if (L < 1.42) { d.st = 'face'; d.t = d.k = 0; d.side = Math.random() < .5 ? -1 : 1; a.st = b.st = 'duel'; } else if (d.t > 45) { a.foe = b.foe = null; d.st = 'calm'; d.cool = 15; } }
    else if (d.st === 'face') { const stare = live && (Math.hypot(ey.x - mx, ey.y - my) < 1.4 && D < 2.8 || d.poked > 0); if (stare !== a.eyeing) { a.eyeing = b.eyeing = stare; if (stare && d.poked <= 0) { quiet(a); quiet(b); } } if (stare) d.t -= dt; if (D > 45) { d.t = Math.max(d.t, ROW); }
      while (!stare && d.k < CRY.length && d.t >= CRY[d.k][0]) { const [, w, n] = CRY[d.k++]; if (D < 40) cry(d[w], n, .95); }
      for (const [c, f, s] of [[a, b, 1], [b, a, 1]]) { const dx = f.p.x - c.p.x, dy = f.p.y - c.p.y, to = Math.atan2(-dx, dy), want = to + d.side * s * .78; c.yaw += clamp(wrap(want - c.yaw), -dt * 1.9, dt * 1.9); const go = (L > 1.12 && !stare && d.t < 20 ? .035 : 0) - c.kb; c.kb = Math.max(0, c.kb - dt * 2.6); const s_ = go * dt / Math.max(L, .1); c.p.x += dx * s_; c.p.y += dy * s_; c.dist += Math.abs(go) * dt / .44; }
      if (d.t > ROW) { d.st = 'row'; d.t = 0; d.x = mx; d.y = my; d.r = L / 2; d.an = Math.atan2(a.p.y - my, a.p.x - mx); quiet(a); quiet(b); if (D < 40) { play('yow', new V3(mx, my, a.p.z + .25), 1, 1, 3.4, D); play('hissC', new V3(mx, my, a.p.z + .25), .7, 1.05, 3.4, D); d.late = 1; } } }
    else if (d.st === 'row') { const e = Math.min(1, d.t / .16), r = d.r + (.27 - d.r) * e; d.an += dt * 9.5 * e * d.side; if (d.late && d.t > .55) { d.late = 0; play('yow2', new V3(d.x, d.y, a.p.z + .25), 1, 1.04, 3.4, D); }
      for (const [c, q] of [[a, 0], [b, Math.PI]]) { c.p.x = d.x + Math.cos(d.an + q) * r; c.p.y = d.y + Math.sin(d.an + q) * r; c.yaw = d.an + q + Math.PI / 2 + .5 * Math.sin(d.t * 23 + q * 2); c.dist += dt * 4.5; if (!c.hz && c.vz <= 0) c.vz = rnd(1.1, 1.9); }
      if (d.t > 1.35) { const [w, l] = Math.random() < .5 ? [a, b] : [b, a]; let bi = 0, bd = -1e9; const ux = l.p.x - w.p.x, uy = l.p.y - w.p.y; l.path.forEach((q, i) => { const dx = q[0] - l.p.x, dy = q[1] - l.p.y, v = Math.hypot(dx, dy) * (Math.abs(dy) > 1 && dy * (l === a ? -1 : 1) > 0 ? 1 : .1); if (v > bd) { bd = v; bi = i; } }); l.i = bi; l.st = 'walk'; l.rush = 2.6; l.foe = null; w.foe = null; w.st = 'walk'; w.v = 0; w.t = rnd(7, 11); w.st = 'down'; d.st = 'calm'; d.cool = rnd(38, 65); } } } }
const headTo = (a, b, k) => a + (b - a) * k;
class Cat { constructor(o) { Object.assign(this, { s: 1, coat: 1, iris: 'gold', rest: .5, stay: 'sit', pose: null, snd: 'catA', yaw: 0, i: 1, dist: rnd(0, 1), v: 0, w: 0, hy: 0, hp: 0, t: rnd(4, 9), st: 'walk', hush: rnd(3, 9), nod: 0, lid: 0, nb: rnd(1, 5), q: rnd(0, 6), pitch: 0 }, o); const K = Cat.kit; this.p = new V3(...(o.at || [o.path[0][0], o.path[0][1], 0])); if (!o.at) { this.p.z = this.gnd(this.p.x, this.p.y); this.on = true; const a = o.path[1]; this.yaw = Math.atan2(-(a[0] - this.p.x), a[1] - this.p.y); } else { this.st = 'still'; this.w = 1; this.stay = o.pose || 'sit'; }
    const g = new THREE.InstancedBufferGeometry(); g.setIndex(K.index); g.setAttribute('ms', K.ms); g.setAttribute('fu', K.fu); g.setAttribute('position', K.fu); g.instanceCount = 1; g.boundingSphere = new THREE.Sphere(new V3(), 1e9); this.g = g; this.u = { ...K.sh, uGr: { value: M4() }, uCF: { value: v4(0, 0, 0, 0) }, uCW: { value: v4(0, 0, 0, 0) }, uSh: { value: v4(1, .011, 1, 0) }, uPv: { value: K.pv[K.m.stand].clone() }, uPw: { value: K.pv[K.m.stand].clone() }, uCo: { value: this.coat }, uIris: { value: new V3(...IRIS[this.iris]) }, uAmb: { value: new V3(...AMB).multiplyScalar(this.amb || .95) }, uLid: { value: 0 }, uPu: { value: v4(0, 0, 0, 0) } }; this.pu = this.ar = this.pace = this.rush = this.kb = this.hz = this.vz = this.yow = 0; this.foe = null;
    this.me = still(new THREE.Mesh(g, shader(G.catV, G.catF, this.u, { STAND: K.m.stand }))); this.me.renderOrder = 3; scene.add(this.me); this.sm = still(new THREE.Mesh(g, shader(G.catV, G.catS, this.u, { STAND: K.m.stand }))); this.ss = new THREE.Scene(); this.ss.add(this.sm); this.ss.matrixWorldAutoUpdate = false;
    this.rt = new THREE.WebGLRenderTarget(LOW ? 256 : 512, LOW ? 256 : 512, { format: THREE.RedFormat, type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }); this.hw = .66 * this.s; const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); d.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); d.setIndex(Qi);
    this.du = { uMap: { value: this.rt.texture }, uNg: { value: new V3(0, 0, 1) }, uBl: { value: v4(0, 0, 1, 0) }, uBr: { value: v4(.1, .2, 0, 0) }, uFade: { value: 1 } }; this.dm = still(new THREE.Mesh(d, shader(G.catGV, G.catGF, this.du, {}, { p: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor } }))); this.dm.renderOrder = 8990; scene.add(this.dm); this.fresh = true; }
  gnd(x, y) { let b = null; for (const q of ZONE) if (x > q.a[0] && x < q.a[1] && y > q.a[2] && y < q.a[3] && (!q.in || q.in(x, y))) { const h = q.h(x, y); if (b === null || (this.on ? Math.abs(h - this.p.z) < Math.abs(b - this.p.z) : h > b)) b = h; } return b === null ? this.p.z : b; }
  say(f) { if (this.st === 'duel') { if (f) hey(this); return; } if (!f && this.hush > 0) return; this.hush = f ? .8 : rnd(10, 24); this.nod = 1; play(this.snd, new V3(this.p.x, this.p.y, this.p.z + .25 * this.s), .8, rnd(.95, 1.06) * (this.s < .8 ? 1.22 : 1), 2.2, this.p.distanceTo(ey)); }
  tick(dt, t) { const K = Cat.kit, o = this, D = o.p.distanceTo(ey), seen = D < 60 && fr0.intersectsSphere(sph.set(tmp.set(o.p.x, o.p.y, o.p.z + .15), 1.3 * o.s)); o.hush -= dt; o.nod = Math.max(0, o.nod - dt * 1.6);
    o.yow -= dt; if (o.hz > 0 || o.vz > 0) { o.vz -= 9.8 * dt; o.hz = Math.max(0, o.hz + o.vz * dt); if (!o.hz) o.vz = 0; } { const k = o.foe && o.st !== 'down' ? clamp((3.6 - o.p.distanceTo(o.foe.p)) / 1.6, 0, 1) : 0; o.pu += clamp(k - o.pu, -dt * .22, dt * 2.6); o.ar += clamp((o.st === 'duel' ? k : k * .35) - o.ar, -dt * .8, dt * 2.2); }
    if (o.st === 'walk') { const a = o.foe ? [o.foe.p.x, o.foe.p.y] : o.path[o.i], dx = a[0] - o.p.x, dy = a[1] - o.p.y, L = Math.hypot(dx, dy); let go = .50 * o.s ** .6; o.rush -= dt; if (o.rush > 0) go = 3.1; else if (o.foe && L < 3.2) go = .24; const e = wrap(Math.atan2(-dx, dy) - o.yaw); go *= clamp(1.25 - Math.abs(e), .25, 1); if (D < 1.5 && live && o.rush <= 0) go = 0; o.v += clamp(go - o.v, -dt * (o.rush > 0 ? 1.1 : 2.4), dt * (o.rush > 0 ? 9 : .7)); o.yaw += clamp(e, -dt * (o.rush > 0 ? 9 : 1.7), dt * (o.rush > 0 ? 9 : 1.7)) * Math.min(1, o.v * 4 + .1); const s = o.v * dt; o.dist += s / (.44 * o.s); const nx = o.p.x - Math.sin(o.yaw) * s, ny = o.p.y + Math.cos(o.yaw) * s, z0 = o.p.z; o.p.x = nx; o.p.y = ny; o.p.z = headTo(z0, o.gnd(nx, ny), 1 - Math.exp(-dt * 9)); const zf = o.gnd(nx - Math.sin(o.yaw) * .2, ny + Math.cos(o.yaw) * .2) - o.gnd(nx + Math.sin(o.yaw) * .2, ny - Math.cos(o.yaw) * .2); o.pitch += (clamp(Math.atan2(zf, .4), -.45, .45) - o.pitch) * (1 - Math.exp(-dt * 6)); if (D < 1.5 && o.v < .02 && live && !o.foe) { o.st = 'down'; o.t = rnd(5, 9); o.say(); }
      if (L < (o.rush > 0 ? .5 : .16) && !o.foe) { o.i = (o.i + 1) % o.path.length; if (Math.random() < o.rest && o.rush <= 0) { o.st = 'down'; o.t = rnd(5, 12); } } }
    else if (o.st === 'down') { o.v = Math.max(0, o.v - dt * 1.3); if (o.v > 0) { const s = o.v * dt; o.dist += s / (.44 * o.s); o.p.x -= Math.sin(o.yaw) * s; o.p.y += Math.cos(o.yaw) * s; o.p.z = o.gnd(o.p.x, o.p.y); } else { o.w = Math.min(1, o.w + dt / .85); o.t -= dt; if (o.t < 0 && D > 1.7) o.st = 'up'; } }
    else if (o.st === 'duel') { o.v = 0; o.p.z = o.gnd(o.p.x, o.p.y); }
    else if (o.st === 'up') { o.w -= dt / .75; if (o.w <= 0) { o.w = 0; o.st = 'walk'; } }
    if (live && D < 4.5 && o.hush < 0 && Math.random() < dt * .25 && o.stay !== 'sleep') o.say();
    o.me.visible = seen; o.dm.visible = seen && D < 34; if (!seen) return;
    const fr = o.dist * 8, a = Math.floor(fr), kk = o.w * o.w * (3 - 2 * o.w), sleep = o.stay === 'sleep'; o.u.uCF.value.set(((a % 8) + 8) % 8, (((a + 1) % 8) + 8) % 8, fr - a, K.id[o.stay]); o.u.uPw.value.copy(K.pv[K.id[o.stay]]); const st_ = o.st === 'walk' && o.v < .02 ? 1 : 0;
    let ty = .28 * Math.sin(t * .31 + o.q) * (o.v > .1 ? .35 : 1), tp = 0; if (D < 7 && !sleep) { const f = wrap(Math.atan2(-(ey.x - o.p.x), ey.y - o.p.y) - o.yaw); if (Math.abs(f) < 1.9) { ty = clamp(f, -.95, .95); tp = clamp(Math.atan2(ey.z - o.p.z - .27 * o.s, Math.max(.5, Math.hypot(ey.x - o.p.x, ey.y - o.p.y))) * .75, -.3, .6); } } if (sleep) ty = 0; tp += .22 * Math.sin(o.nod * Math.PI); if (o.foe && o.st !== 'down') { const f = o.eyeing ? ey : o.foe.p; ty = clamp(wrap(Math.atan2(-(f.x - o.p.x), f.y - o.p.y) - o.yaw), -1.05, 1.05); tp = o.eyeing ? clamp(Math.atan2(ey.z - o.p.z - .27, Math.max(.5, Math.hypot(ey.x - o.p.x, ey.y - o.p.y))) * .75, -.3, .6) : (o.yow > 0 ? .16 + .05 * Math.sin(t * 11 + o.q) : -.16); } o.hy += (ty - o.hy) * (1 - Math.exp(-dt * 4)); o.hp += (tp - o.hp) * (1 - Math.exp(-dt * 4)); o.nb -= dt; if (o.nb < 0) { o.lid = 1; if (o.nb < -.13) { o.nb = rnd(1.5, 6); o.lid = 0; } } if (sleep) o.lid = 1;
    { const A = U.AMB.value, L = lampNear(o.p.x, o.p.y, o.p.z), k = o.amb || .95, l = U.uLampL.value; o.u.uAmb.value.set(A.x * k + L[0] * l.x, A.y * k + L[1] * l.y, A.z * k + L[2] * l.z); }
    o.u.uCW.value.set(kk, o.hy, o.hp, Math.sin(t * (sleep ? 1.3 : 2.2) + o.q)); o.u.uLid.value = o.lid; o.u.uSh.value.set(D < 2.6 ? (LOW ? 10 : 18) : D < 5 ? (LOW ? 7 : 12) : D < 10 ? 7 : D < 18 ? 3 : 1, .0125, 1, .05 * Math.sin(t * 1.4 + o.q) + .02 * Math.sin(t * 2.9)); o.g.instanceCount = o.u.uSh.value.x; { const f = o.foe && o.yow > 0 ? 1 : .35; o.u.uPu.value.set(o.pu, o.ar, Math.min(1, o.ar * 1.15), .0022 * o.ar * f * Math.sin(t * 61 + o.q)); if (o.ar > .01) o.u.uSh.value.w *= 1 + 2.5 * o.ar * f; }
    const G_ = o.u.uGr.value; G_.makeRotationZ(o.yaw).multiply(tm.makeRotationX(o.pitch * (1 - kk * .6))).scale(tmp.set(o.s, o.s, o.s)); G_.setPosition(o.p.x, o.p.y, o.p.z + o.hz);
    if (o.dm.visible && (o.fresh || D < 22)) { o.fresh = false; const C = new V3(o.p.x, o.p.y, o.p.z + .14 * o.s), H_ = o.hw, c = o.cam = o.cam || ortho([0, 1, 0, 1], -4, 4), x = C.dot(LX), y = C.dot(LY), z = C.dot(LZ); c.left = x - H_; c.right = x + H_; c.bottom = y - H_; c.top = y + H_; c.near = -z - 3; c.far = -z + 3; c.updateProjectionMatrix(); const n = o.g.instanceCount; o.g.instanceCount = 1; R.setRenderTarget(o.rt); R.setClearColor(0, 1); R.clear(); R.render(o.ss, c); o.g.instanceCount = n;
      const e = .3, gx = o.still ? 0 : (o.gnd(o.p.x + e, o.p.y) - o.gnd(o.p.x - e, o.p.y)) / (2 * e), gy = o.still ? 0 : (o.gnd(o.p.x, o.p.y + e) - o.gnd(o.p.x, o.p.y - e)) / (2 * e), ng = o.du.uNg.value.set(-gx, -gy, 1).normalize(), P = o.dm.geometry.attributes.position; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const q = C.clone().addScaledVector(LX, a * H_).addScaledVector(LY, b * H_), k = (o.p.z + .004 + gx * (q.x - o.p.x) + gy * (q.y - o.p.y) - q.z) / (SUN.z - gx * SUN.x - gy * SUN.y); q.addScaledVector(SUN, k); P.setXYZ(i, q.x, q.y, q.z); }); P.needsUpdate = true;
      const lying = sleep ? 1 : 0; o.du.uBl.value.set(o.p.x + Math.sin(o.yaw) * .05 * o.s * (1 - kk), o.p.y - Math.cos(o.yaw) * .05 * o.s * (1 - kk), Math.cos(o.yaw), Math.sin(o.yaw)); o.du.uBr.value.set((.075 + .05 * kk + .04 * lying) * o.s, (.20 - .06 * kk) * o.s, 0, 0); o.du.uFade.value = 1 - smooth(D, 26, 34); } } }
class Bird { constructor(zone) { this.zone = zone; this.p = new V3(); this.v = new V3(); this.age = 0; this.born(true); birds.push(this); }
  born(first) { const z = this.zone, s = Math.random() < .5 ? -1 : 1; this.age = first ? 3 : 0; this.life = rnd(14, 30); this.hd = 0; this.turn = rnd(-.05, .05);
    if (z === 'sea') { this.v.set(-s * rnd(1.8, 3), rnd(-.3, .5), rnd(-.02, .08)); this.p.set(59 + s * rnd(first ? 2 : 34, 60), rnd(110, 200), rnd(26, 44)); }
    else { const y = clamp(ey.y + rnd(14, 40), -4, 190); this.v.set(-s * rnd(2, 3.2), rnd(-.1, .7), rnd(.02, .2)); this.p.set(ey.x + s * rnd(first ? 0 : 14, 24), y, Math.max(gz(y) + 14, ey.z + 5) + rnd(0, 9)); this.life = 13; }
    this.bow = rnd(.25, .5); this.q = rnd(0, 6.28); this.call = rnd(1, 12); this.beats = 0; this.gl = rnd(0, 1); this.ph = 0; this.gw = 1; this.look = 0; }
  leave(o) { this.p.copy(o.p); this.p.z += .3; const a = o.yaw + rnd(-.5, .5); this.v.set(-Math.sin(a) * 3.4, Math.cos(a) * 3.4, 1.7); this.age = 2; this.life = 24; this.beats = 9; this.gl = 0; this.gw = 0; this.bow = .1; this.call = .15; this.turn = rnd(-.12, .12); }
  tick(dt, t, eye) { this.age += dt; if (this.age > this.life) this.born(); const b = this, F_ = GK.ok ? GK.fly.id : null, rate = b.v.z > .5 ? 3.1 : 2.3; // wing beats a second; between bouts it glides
    if (b.gl > 0) { b.gl -= dt; b.gw = Math.min(1, b.gw + dt / .35); if (b.gl <= 0) { b.beats = 2 + Math.random() * 4 | 0; b.ph = 0; b.look = Math.random() < .3 ? 1 : 0; } } else { b.gw = Math.max(0, b.gw - dt / .22); const p0 = b.ph; b.ph += dt * rate; if (Math.floor(b.ph) > Math.floor(p0) && --b.beats <= 0) b.gl = rnd(.9, 3.2); }
    const c = Math.cos(b.turn * dt), s = Math.sin(b.turn * dt), vx = b.v.x * c - b.v.y * s; b.v.y = b.v.x * s + b.v.y * c; b.v.x = vx; if (b.v.z > .3) b.v.z -= dt * .28; b.p.addScaledVector(b.v, dt); const l = tmp.copy(b.p); l.z += b.bow * Math.sin(b.age * .7 + b.q); const D = l.distanceTo(eye);
    if (b.b) { const u = b.b.u, sp = Math.hypot(b.v.x, b.v.y), cl = Math.atan2(b.v.z + b.bow * .7 * Math.cos(b.age * .7 + b.q), Math.max(1.5, sp)), al = (1 - U.uW.value.z) * smooth(b.age, 0, 1.5) * (1 - smooth(b.age, b.life - 1.5, b.life)); b.b.m.visible = al > .01 && D < 240 && (D < 3 || fr0.containsPoint(l)); if (b.b.m.visible) { const f = (b.ph % 1) * 8, i = Math.floor(f), g = b.look ? F_.bank_glide : F_.glide; if (b.gw > .999) u.uPose.value.set(g, g, 0, al); else if (b.gw > 0) u.uPose.value.set(F_['flap' + i], g, b.gw * b.gw * (3 - 2 * b.gw), al); else u.uPose.value.set(F_['flap' + i], F_['flap' + (i + 1) % 8], f - i, al); glow_(u, l, 1); u.uGr.value.makeRotationFromEuler(eul.set(cl * .8, -clamp(b.turn * 7, -.6, .6) + .10 * Math.sin(b.age * .9 + b.q), Math.atan2(-b.v.x, b.v.y))).scale(tm2.setScalar(1.3)).setPosition(l.x, l.y, l.z); } }
    b.call -= dt; if (b.call < 0) { b.call = rnd(9, 26); if (live && D < 75 && U.uW.value.z < .5) play('crow' + (Math.random() * 3 | 0), l.clone(), .42, rnd(.94, 1.07), 11, D); } } }
// ------------------------------------------------------------------ the train: out of one tunnel, over the crossing, into the station, away through the other
const HID = [-60, 126], STOP = 59, VM = 10, ACC = .72, DEC = .62;
const way = $('way'), way_ = way && way.firstElementChild; function train(dt) { const o = TR, ride = me.car; o.dx = 0; if (way) { const k = hub.next(o.dir), on = ride && k >= 0 && !o.fresh && (o.st === 'out' || o.st === 'hid') && !hub.ready(k); way.classList.toggle('on', on); if (on) way_.style.transform = `scaleX(${hub.share(k).toFixed(3)})`; } o.near = Math.abs(ey.y - RY) + Math.max(0, Math.abs(ey.x - o.x) - 13); let warn = false;
  if (o.st === 'hid') { if (ride) { U.uTunO.value -= VM * dt * o.dir; const k = hub.next(o.dir); if (k >= 0 && !o.fresh) { o.wait = (o.wait || 0) + dt; if (hub.ready(k)) { if (o.t < 2.4) { o.wait = 0; hub.go(k, { dir: o.dir, t: o.t, x: o.x, lx: me.x - o.x, ly: me.y - RY, yaw: me.yaw, pitch: me.pitch, ty: me.ty, tp: me.tp, tun: U.uTunO.value, T: U.uT.value, ph: me.ph, muted, key: { ...key }, scale, DET }); return; } } else if (o.wait < 260) o.t = Math.max(o.t, 2.4); } } if (live && o.items.length) o.t -= dt; if (o.dir > 0 && o.t < 8.5) warn = true; if (o.t <= 0) { o.st = 'in'; o.v = VM; o.fresh = 0; if (Math.random() < .5) o.horn = 1; } }
  else if (o.st === 'in') { const left = (STOP - o.x) * o.dir, v = Math.sqrt(Math.max(0, 2 * DEC * left)); o.v = Math.min(VM, Math.max(v, .06)); const d = Math.min(left, o.v * dt); o.dx = d * o.dir; if (o.v < 6.5 && !o.brk) { o.brk = 1; snd3('brake', o.x, 1.2, 9); } if (left - d < .004) { o.dx = left * o.dir; o.v = 0; o.st = 'stop'; o.t = 17; o.brk = 0; snd3('door', o.x, .9, 5); } }
  else if (o.st === 'stop') { o.t -= dt; o.door = clamp(o.door + (o.t > 2.6 ? dt : -dt) / 1.5, 0, 1); if (o.t < 4.6 && !o.ch) { o.ch = 1; snd3('chime', o.x, .8, 7); } if (o.t < 2.6 && !o.cl) { o.cl = 1; snd3('door', o.x, .9, 5); } if (o.dir < 0 && o.t < 2.2) warn = true; const inDoor = ride && Math.abs(me.y - RY) > .9; if (inDoor && o.t < 3) o.t = 3; if (ride && !o.ask && o.t < 16) { o.ask = 1; hub.fetch(hub.next(o.dir), true); } if (ride && !o.want && o.t < 2.6 && !inDoor) { o.want = 1; hub.want(hub.next(o.dir)); } if (o.t <= 0) { o.st = 'out'; o.door = o.ch = o.cl = o.ask = o.want = 0; o.v = 0; o.wait = 0; if (ride) { hub.fetch(hub.next(o.dir), true); hub.want(hub.next(o.dir)); } } }
  else { o.v = Math.min(VM, o.v + ACC * dt); o.dx = o.v * dt * o.dir; const end = o.dir > 0 ? HID[1] : HID[0]; if (o.dir < 0 && o.x > -17.5) warn = true; if ((o.x + o.dx - end) * o.dir >= 0) { o.v = ride ? o.v : 0; o.dx = 0; o.st = 'hid'; o.t = ride ? 3.2 : rnd(24, 36); const nx = ride ? HID[o.dir > 0 ? 0 : 1] : end; if (ride) { me.x += nx - o.x; U.uTunO.value += nx - o.x; } else o.dir = -o.dir; o.x = nx; } }
  if (o.st === 'in' && o.dir > 0 && o.x < 17.5) warn = true; o.x += o.dx; if (ride) { me.x += o.dx; } o.shut = warn ? 1 : 0;
  const seen = ride || o.st !== 'hid' && o.x > HID[0] + 6 && o.x < HID[1] - 6, sw = .012 * Math.min(1, o.v / 5), rl = Math.sin(U.uT.value * 2.3) * sw * .35, bz = Math.sin(U.uT.value * 7.1) * sw * .25; tm.makeRotationX(rl); const tx_ = M4().makeTranslation(o.x, RY, ZR + bz).multiply(tm);
  for (const it of o.items) { it.off = !seen; if (!seen) continue; const s = it.slide ? it.slide * .57 * smooth(o.door, 0, 1) : 0; it.gr.copy(tx_).multiply(tm.makeTranslation(it.piv.x + s, it.piv.y, it.piv.z)); it.box.min.set(o.x - 13.5, RY - 1.6, ZR - .1); it.box.max.set(o.x + 13.5, RY + 1.6, ZR + 4.8); it.size = 27; }
  U.uMT.value.copy(TR.uv).multiply(tm.makeTranslation(seen ? -o.x : 9999, -RY, -ZR)); U.uGust.value.set(o.x, seen ? o.v * o.dir : 0, 13, seen ? o.dir : 0); if (SHOW.tm) { SHOW.tm.visible = seen; SHOW.tl.value.set(o.x, RY, ZR + bz, o.dir); } o.gy = rl; o.gzz = bz;
  if (o.horn && o.x > -30) { o.horn = 0; snd3('horn', o.x, .9, 16); }
  U.uExt.value = ride ? smooth(ey.x, -48, -34) * (1 - smooth(ey.x, 100, 114)) : 1; }
const snd3 = (n, x, v, ref) => { const p = new V3(clamp(ey.x, x - 12, x + 12), RY, ZR + 1.5); play(n, p, v, 1, ref, p.distanceTo(ey)); };
// ------------------------------------------------------------------ walking
const ZONE = SEA.ZONE, CAR = { n: 'car', k: 'wood', h: () => ZR + 1.0 }, SLOW = { gstair: .74, step: .72, hstep: .78, rampe: .80, rampw: .80 };
function zone(x, y, z) { // the ground, plus the inside of the train
  const lx = x - TR.x, ly = y - RY, bay = DX.some(d => Math.abs(lx - d) < .5), open = TR.st === 'stop' && TR.door > .8;
  if (me.car) { const q = Math.abs(lx), w = bay || DX.some(d => Math.abs(lx - d) < .68) ? .84 : q < .7 ? .3 : Math.abs(q - 9) < .35 ? .36 : .40; if (q < 11.0 && Math.abs(ly) < w) return CAR; if (open && bay && ly > 0 && ly < 1.6) return CAR; if (!(open && bay && ly > 0)) return null; return SEA.zone(x, y, STZ); }
  if (open && bay && ly > .9 && ly < 1.6 && Math.abs(z - STZ) < .3) return CAR; return SEA.zone(x, y, z); }
const me = { x: SEA.START[0], y: SEA.START[1], z: SEA.START[2], yaw: SEA.START[3], pitch: -.03, vx: 0, vy: 0, eye: 1.6, ph: 0, amp: 0, zone: ZONE[0], ty: SEA.START[3], tp: -.03, car: false }, ey = new V3(0, 0, 1.6), key = {}, st = { x: 0, y: 0 };
const cam = new THREE.PerspectiveCamera(46, 16 / 9, .07, 14000); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; let live = false, freeze = null, wheel = 0;
// ------------------------------------------------------------------ shift, shift: sprint, with coloured selves left standing along the way
const DASH = { on: false, k: 0, tap: -1e9, idle: 0, sp: 0, run: 0, i: 0, u: new V3(0, 0, 1), a: Array.from({ length: 26 }, () => v4(0, 0, -99, 0)), b: Array.from({ length: 26 }, () => v4(0, 0, 0, 0)), life: new Float32Array(26) };
DASH.me = addAir(inst(Qd, Qi, 26, { at: new Array(78).fill(0) }), shader(G.ghostV, G.ghostF, { uGa: { value: DASH.a }, uGb: { value: DASH.b } }, {}, { p: { transparent: true, depthWrite: false } }), 9890); DASH.me.visible = false;
function trail(dt) { const D = DASH, v = me.v || 0; if (D.on !== D.was) { D.was = D.on; if (D.on) { D.u.z = 0; D.run = 1; } } D.sp += (smooth(v, 4.2, 10) * D.k - D.sp) * (1 - Math.exp(-dt * 7)); D.u.x = D.k; D.u.y = D.sp < .003 ? 0 : D.sp; D.u.z = Math.min(1, D.u.z + dt / .55); mF.uniforms.uAspect.value = W / Math.max(1, H);
  if (D.on && v > 4.2 && !HOP.air) { D.run += v * dt; if (D.run > 1.15) { D.run = 0; const i = D.i++ % 26; D.life[i] = 1; D.a[i].set(me.x, me.y, me.z, 0); D.b[i].set(Math.atan2(-me.vx, me.vy), me.ph, .47 + D.i * .085, 0); } }
  let any = false; for (let i = 0; i < 26; i++) if (D.life[i] > 0) { D.life[i] -= dt / 2.2; D.a[i].w = Math.pow(Math.max(0, D.life[i]), .7) * .9; any = true; } D.me.visible = any; }
// ------------------------------------------------------------------ jumping: the walk below goes on as ever, the eye leaves it for a moment
const HOP = { h: 0, v: 0, air: false, want: 0, dip: 0, dv: 0, key: false, tap: -1e9 }, LOWROOF = ['shelter', 'hall', 'shop', 'gallery', 'tower', 'porch', 'cabin', 'hut'];
const hop = k => { if (HOLD.on) { if (HOLD.t > .5) leave(); return; } HOP.want = .14; HOP.key = !!k; };
function hopping(dt) { const H = HOP; H.want -= dt;
  if (!H.air && H.want > 0 && !HOLD.on) { H.want = 0; H.air = true; H.v = me.car ? 2.2 : LOWROOF.includes(me.zone.n) ? 2.9 : 4.2; foot(2.4); }
  if (H.air) { const g = H.v > 0 && H.key && !key.Space ? 19 : 11.2; H.h += H.v * dt - g * dt * dt / 2; H.v -= g * dt; if (H.h <= 0) { H.h = 0; H.air = false; H.dv = Math.max(-1.5, H.v * .34); H.v = 0; foot(4); } }
  for (let i = 0; i < 4; i++) { const q = dt / 4; H.dv += (-230 * H.dip - 25 * H.dv) * q; H.dip += H.dv * q; } }
function move(dt) { hopping(dt);
  if (DASH.on) { DASH.idle = (me.v || 0) < .4 ? DASH.idle + dt : 0; if (DASH.idle > .8 || me.car || HOLD.on) DASH.on = false; } DASH.k += ((DASH.on ? 1 : 0) - DASH.k) * (1 - Math.exp(-dt * 9)); if (!DASH.on && DASH.k < .004) DASH.k = 0;
  let f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0), s = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0); me.ty += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * dt * 1.5; f += -st.y; s += st.x; if (Math.abs(wheel) > .01) { f += clamp(wheel, -1, 1); wheel *= Math.exp(-dt * 3.2); } if (HOLD.on && HOLD.on.k === 'mount') { me.ty += CARO.w * dt; me.yaw += CARO.w * dt; } holding(dt); if (HOLD.on) { HOLD.go = Math.hypot(f, s) > .35 ? (HOLD.go || 0) + dt : 0; if (HOLD.go > (afloat() ? 1.4 : 0) && HOLD.t > .5) leave(); f = s = 0; } const L = Math.hypot(f, s), sp = mix(key.ShiftLeft || key.ShiftRight ? 4.0 : 2.0, 11.0, DASH.k) * (SLOW[me.zone.n] || 1) * (me.car ? .8 : 1); if (L > 1) { f /= L; s /= L; }
  me.yaw += (me.ty - me.yaw) * (1 - Math.exp(-dt * 26)); me.pitch += (me.tp - me.pitch) * (1 - Math.exp(-dt * 26)); const c = Math.cos(me.yaw), n = Math.sin(me.yaw), wx = (s * c - f * n) * sp, wy = (s * n + f * c) * sp, k = 1 - Math.exp(-dt * (L > .05 ? 7 : 9)); me.vx += (wx - me.vx) * k; me.vy += (wy - me.vy) * k; if (me.zone.n === 'cross' && !me.car && TR.st !== 'hid' && TR.v > 1 && (TR.x - me.x) * TR.dir < 0 && Math.abs(TR.x - me.x) < 34) { const s_ = me.y > RY ? 1 : -1; me.vy += (s_ * 3.2 - me.vy) * Math.min(1, dt * 6); me.push = 1; } const ox = me.x, oy = me.y;
  for (let i = 0, N = Math.max(1, Math.ceil(Math.hypot(me.vx, me.vy) * dt / .08)); i < N; i++) { const dx = me.vx * dt / N, dy = me.vy * dt / N, tr = (x, y) => { const o = zone(x, y, me.z); if (!o) return false; me.x = x; me.y = y; me.zone = o; me.car = o === CAR; me.z = o.h(x, y); return true; }; if (!tr(me.x + dx, me.y + dy) && !tr(me.x + dx, me.y) && !tr(me.x, me.y + dy)) { const h = Math.hypot(dx, dy); let ok = false; for (const a of [.6, -.6, 1.1, -1.1]) if (tr(me.x + (dx * Math.cos(a) - dy * Math.sin(a)) * .7, me.y + (dx * Math.sin(a) + dy * Math.cos(a)) * .7)) { ok = true; break; } if (!ok) { me.vx *= .5; me.vy *= .5; } if (h < 1e-6) break; } }
  const v = Math.hypot(me.x - ox, me.y - oy) / Math.max(dt, 1e-3), lerp = (x, X, Y) => { for (let i = 1; i < X.length; i++) if (x < X[i]) return mix(Y[i - 1], Y[i], (x - X[i - 1]) / (X[i] - X[i - 1])); return Y[Y.length - 1]; }, p0 = me.ph; me.ph += v / lerp(v, [0, 1.2, 3.4, 11], [.62, .74, 1.55, 2.5]) * dt * Math.PI; me.amp += (lerp(v, [0, 1, 3.4], [0, .85, 1.15]) * (HOP.air ? 0 : 1) - me.amp) * (1 - Math.exp(-dt * 6)); if (Math.floor(me.ph / Math.PI) !== Math.floor(p0 / Math.PI) && v > .3 && !HOP.air) foot(v); if (v < .05) me.ph += (Math.round(me.ph / Math.PI) * Math.PI - me.ph) * Math.min(1, dt * 3);
  const tz = me.z + 1.6; if (me.sz === undefined) me.sz = tz; me.sz += (tz - me.sz) * (1 - Math.exp(-dt * (11 + 14 * DASH.k))); me.v = v;
}
// ------------------------------------------------------------------ sitting down: benches, the swing on the hill, the telescopes
const HOLD = { on: null, last: null, e: 0, t: 0, z: 1, zt: .17, amp: .085 }, wr = a => Math.atan2(Math.sin(a), Math.cos(a)), swa = t => HOLD.amp * Math.sin(t * 1.75) * (1 + .4 * Math.sin(t * .23)); let ZM = 1;
const seat = (q, t) => { return q.eye; const v = new V3(0, .03, -2.32).applyMatrix4(tm.makeRotationX(swa(t))).applyMatrix4(SWING[0].m0); return [v.x, v.y, v.z]; };
let SPT = null, SPN = -1; function spots() { if (SPT && SPN === MOUNT.length) return SPT; SPN = MOUNT.length; const L = (SEA.SEATS || []).map(([x, y, z, yaw, k]) => k === 'scope' ? { k, yaw, p: new V3(x, y, z + 1.32), eye: [x - .30 * Math.sin(yaw), y + .30 * Math.cos(yaw), z + 1.38] } : { k: 'bench', yaw, p: new V3(x, y, z + .15), eye: [x - .06 * Math.sin(yaw), y + .06 * Math.cos(yaw), z + .74] }); if (SWING.length) { const m = SWING[0].m0.elements; L.push({ k: 'swing', yaw: Math.atan2(-m[4], m[5]), p: new V3(0, 0, -2.75).applyMatrix4(SWING[0].m0) }); } L.push(...MOUNT); return SPT = L; }
function sight(dx, dy, dz) { let b = null, bd = .955; if (HOLD.on || !live) return null; for (const q of spots()) { const v = tmp.copy(q.p).sub(ey); if (q.k === 'swing') v.z = clamp(dz / Math.max(.2, Math.hypot(dx, dy)) * Math.hypot(v.x, v.y), v.z, v.z + 1.5); const d = v.length();  if (d > 2.5) continue; const c = v.x * dx + v.y * dy + v.z * dz; if (c / d > bd - (d < 1.3 ? .12 : 0)) { bd = c / d; b = q; } } return b; }
function sit(q) { HOLD.on = HOLD.last = q; HOLD.t = 0; const go = () => { me.ty = me.yaw + wr((q.k === 'scope' ? Math.atan2(q.eye[0] - 47, 103 - q.eye[1]) + .012 : q.yaw) - me.yaw); me.tp = q.k === 'scope' ? -.128 : -.02; me.vx = me.vy = 0; }; if (q.k === 'scope') { $('cut').classList.add('on'); play('iron1', q.p, .3, 1.5, 2); setTimeout(() => { if (HOLD.on !== q) return; go(); me.yaw = me.ty; me.pitch = me.tp; HOLD.e = 1; HOLD.z = 1; HOLD.zt = .17; $('lens').classList.add('on'); $('cut').classList.remove('on'); }, 190); } else { go(); play('wood1', q.p, .2, .8, 2); } }
function leave() { const q = HOLD.on; if (!q) return; if (q.k === 'sled') { if (SEA.SLED.locked()) return; const h = SLC.drop; HOLD.on = null; SL.on = false; me.ty = me.yaw; return; } const sea = afloat(); if (sea) { if (HOLD.off) return; HOLD.off = 1; $('cut').classList.add('on'); setTimeout(() => { HOLD.off = 0; HOLD.on = null; HOLD.e = 0; me.ty = me.yaw = 0; me.tp = me.pitch = -.04; $('cut').classList.remove('on'); }, 190); return; } HOLD.on = null; if (q.k === 'scope') { $('cut').classList.add('on'); setTimeout(() => { HOLD.e = 0; HOLD.z = ZM = 1; me.ty = me.yaw = 0; me.tp = me.pitch = -.08; $('lens').classList.remove('on'); $('cut').classList.remove('on'); }, 190); } }
function holding(dt) { const h = HOLD, q = h.on; h.t += dt; if (h.last && h.last.k !== 'scope') h.e = clamp(h.e + (q ? dt : -dt) / .75, 0, 1); h.amp += ((q && q.k === 'swing' ? .36 : .085) - h.amp) * (1 - Math.exp(-dt * .55)); if (h.last && h.last.k === 'scope' && h.e > 0) { h.z += (h.zt - h.z) * (1 - Math.exp(-dt * 7)); ZM = h.z; } else ZM = 1; }
function aim(t) { const w = innerWidth / innerHeight; cam.aspect = w; let vf = 2 * Math.atan(18 / 24 * 9 / 16); if (w < 1.3) vf = 2 * Math.atan(Math.tan(Math.min(vf * 1.35, Math.max(vf, 2 * Math.atan(Math.tan(.42) / w))) / 2)); let x = me.x, y = me.y, z = me.sz === undefined ? 1.6 : me.sz, yaw = me.yaw, p = me.pitch, roll = 0, shift = 0; const a = me.amp, c = Math.cos(yaw), s = Math.sin(yaw), b = .012 * Math.sin(me.ph) * a; x += b * c; y += b * s; z += .013 * Math.cos(2 * me.ph) * a + .005 * Math.sin(t * 1.4) + HOP.h + HOP.dip; p += .0017 * Math.cos(2 * me.ph) * a + .0016 * Math.sin(t * 1.1); yaw += .003 * Math.sin(t * .8); roll = .0017 * Math.sin(me.ph) * a; if (!live && !freeze) { yaw += .05 * Math.sin(t * .22); p += .012 * Math.sin(t * .17); }
  if (DASH.k) vf *= 1 + .14 * DASH.k * smooth(me.v || 0, 3, 10); if (HOLD.e > 0 && HOLD.last) { const q = HOLD.last, v = seat(q, t), e = HOLD.e * HOLD.e * (3 - 2 * HOLD.e); x = mix(x, v[0], e); y = mix(y, v[1], e); z = mix(z, v[2], e); if (q.k === 'swing') p += e * .45 * swa(t); if (ZM < 1) { vf = 2 * Math.atan(Math.tan(vf / 2) * ZM); yaw += .0011 * Math.sin(t * .8); } }
  if (freeze) { [x, y, z, p, , yaw, shift] = freeze; p -= Math.PI / 2; roll = freeze[4]; vf = 2 * Math.atan(18 / freeze[7] / w); } ey.set(x, y, z); const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(p), sp = Math.sin(p), F = new V3(-sy * cp, cy * cp, sp), X = new V3(cy, sy, 0), Y = new V3().crossVectors(X, F), xr = X.clone().multiplyScalar(Math.cos(roll)).addScaledVector(Y, -Math.sin(roll)), yr = Y.clone().multiplyScalar(Math.cos(roll)).addScaledVector(X, Math.sin(roll));
  cam.fov = vf * 180 / Math.PI; cam.updateProjectionMatrix(); if (shift) cam.projectionMatrix.elements[9] += shift * 2 * w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.matrixWorld.makeBasis(xr, yr, F.clone().negate()).setPosition(ey); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); cam.F = F; cam.X = X; }
let sndP = null;
// ------------------------------------------------------------------ sound
let ac = null, bus, wetBus, S = {}, amb = {}, muted = false;
async function sound() { if (SEA.dead) return; if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = boss && boss.SEA.ears_() || new A(); ac.resume(); const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; SEA._cp = cp; bus = ac.createGain(); bus.gain.value = 0; bus.connect(cp).connect(ac.destination); SEA.voice = on => { if (!ac) return; const g = bus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on && !muted ? 1 : 0, t + .35); clearTimeout(SEA.vt); if (on) cp.connect(ac.destination); else SEA.vt = setTimeout(() => cp.disconnect(), 900); }; bus.gain.linearRampToValueAtTime(muted ? 0 : 1, ac.currentTime + 1.4);
  const n = ac.sampleRate * .7 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = n * .017 | 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * .42; d[i] = lp * Math.exp(-i / ac.sampleRate / .15); } } const cv_ = ac.createConvolver(); cv_.buffer = ir; wetBus = ac.createGain(); wetBus.gain.value = .5; wetBus.connect(cv_).connect(bus);
  const pk = await (sndP = sndP || get('snd', 3.5, 0).catch(() => null)); if (SEA.dead) return; await Promise.all(Object.keys(SEA.snd).map(async k => { if (!pk || SEA.dead) return; const [o, n] = SEA.snd[k]; S[k] = await ac.decodeAudioData(pk.slice(o, o + n).buffer); })); if (SEA.dead) return;
  for (const k in SEA.loops) { if (!S[k]) continue; const s = ac.createBufferSource(); s.buffer = S[k]; s.loop = true; s.loopStart = SEA.pad * .5; s.loopEnd = SEA.pad * .5 + SEA.loops[k]; const g = ac.createGain(), p = ac.createStereoPanner(); g.gain.value = 0; s.connect(g).connect(p).connect(bus); s.start(0, SEA.pad * .5 + rnd(0, 3)); amb[k] = { g, p, s }; } }
function play(name, at, vol = 1, rate = 1, ref = 2, D = 0) { if (!ac || !S[name] || muted) return; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createPanner(); s.buffer = S[name]; s.playbackRate.value = rate; g.gain.value = vol; p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1; p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; let o = s; if (D > 14) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = D < 30 ? 7500 : 5000; s.connect(f); o = f; } o.connect(g).connect(p).connect(bus); const w = ac.createGain(); w.gain.value = clamp(D / 40 + .25, 0, .8); p.connect(w).connect(wetBus); s.start(); return { s, g }; }
let fi = 0; function foot(v) { const k = me.zone.k === 'snow' ? 'snow' : me.zone.k === 'stone' ? 'hard' : me.zone.k === 'wood' && S.wood0 ? 'wood' : me.zone.k === 'iron' && S.iron0 ? 'iron' : me.zone.k === 'iron' ? 'hard' : me.zone.k || 'hard', c = Math.cos(me.yaw), s = Math.sin(me.yaw), e = ++fi % 2 ? .16 : -.16; play(k + (Math.random() * 4 | 0), new V3(me.x + c * e, me.y + s * e, me.z), (k === 'snow' ? .30 : k === 'wood' ? .2 : k === 'iron' ? .13 : .16) * (.75 + .16 * Math.min(v, 4)), rnd(.9, 1.1), 1.6); }
let tolled = -1, tollN = 0, tollT = 0;
function ears(dt, t) { if (!ac || !amb.wind) return; const l = ac.listener, F = cam.F, tn_ = U.uExt.value, T_ = ac.currentTime; if (l.positionX) { l.positionX.value = ey.x; l.positionY.value = ey.y; l.positionZ.value = ey.z; l.forwardX.value = F.x; l.forwardY.value = F.y; l.forwardZ.value = F.z; l.upX.value = 0; l.upY.value = 0; l.upZ.value = 1; } else { l.setPosition(ey.x, ey.y, ey.z); l.setOrientation(F.x, F.y, F.z, 0, 0, 1); }
  const set = (k, v, p = 0) => { if (!amb[k]) return; if (k !== 'trn' && k !== 'cab') v *= .15 + .85 * tn_; amb[k].g.gain.setTargetAtTime(v, T_, .25); amb[k].p.pan.setTargetAtTime(p, T_, .25); }, pan = (x, y, k = .08) => clamp((-(x - ey.x) * Math.cos(me.yaw) - (y - ey.y) * Math.sin(me.yaw)) * -k, -.8, .8);
  set('wind', (.26 + .08 * Math.sin(t * .21) + .05 * Math.sin(t * .53 + 1) + .16 * smooth(ey.z, 5, 14)) * (me.zone.n === 'arch' ? .55 : me.zone.n === 'hall' ? .75 : 1), .25 * Math.sin(t * .13)); for (const k of ['lap', 'brook', 'box']) set(k, 0); { let b = 1e9, q = null; for (const f of BURN) { const e = Math.hypot(ey.x - f[0], ey.y - f[1], ey.z - f[2]); if (e < b) { b = e; q = f; } } set('fire', .34 / (1 + (b / 2.2) ** 2), pan(q[0], q[1])); }
  const tv = Math.min(1, TR.v / 9), td = Math.max(0, TR.near); set('trn', me.car ? .16 * tv : TR.items.length && !TR.items[0].off ? .75 * tv ** .8 / (1 + (td / 9) ** 1.7) : 0, me.car ? 0 : pan(clamp(ey.x, TR.x - 12, TR.x + 12), RY)); set('cab', me.car ? .10 + .30 * tv : 0);
  const d = new Date(), q = Math.floor(d.getMinutes() / 15); if (tolled < 0) { tolled = q; tollT = rnd(20, 40); tollN = 3; } else if (q !== tolled) { tolled = q; tollN = q || 4; tollT = .5; } if (live && tollN > 0) { tollT -= dt; if (tollT < 0) { tollT = 4.4; tollN--; const p = new V3(-20, 120, 18); play('toll', p, .8, .52, 60, p.distanceTo(ey)); } } }
const BURN = [[50.3, 147.0, 6.73], [50.3, 139.0, 4.33], [41.6, 147.0, 6.73], [41.6, 139.0, 4.33], [67.7, 147.0, 6.73], [67.7, 139.0, 4.33], [76.4, 147.0, 6.73], [76.4, 139.0, 4.33]];
const SWG = { t: 99 }, HAND = -1;
// ------------------------------------------------------------------ frames
const SCALES = [1, .90, .82, .74];
let rt, rf, rfb, b1, b2, b3, b4, W = 0, H = 0, scale = (() => { try { return Q.has('test') || Q.has('fix') ? 1 : clamp(+localStorage.getItem('seaside-scale3') || 1, .74, 1); } catch (e) { return 1; } })(), cw = 0, ch = 0; const HF = THREE.HalfFloatType, u2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), mB = post(G.bright, { uMap: { value: null }, uPx: u2(1, 1), uUv: u2(1, 1) }, 1), mG = post(G.blur, { uMap: { value: null }, uPx: u2(1, 1), uSg: { value: 4 } }), mF = post(G.final, { uMap: { value: null }, uB1: { value: null }, uB2: { value: null }, uFade: { value: 1 }, uBl: { value: 1 }, uLift: { value: 1 }, uAspect: { value: 1.78 }, uDash: { value: DASH.u }, uUv: u2(1, 1), uUvMax: u2(1, 1) }, 1), mir = new THREE.PerspectiveCamera(); mir.matrixAutoUpdate = false; mir.matrixWorldAutoUpdate = false; let dirty = true; const N8 = { type: HF, depthBuffer: false };
function size() { if (SEA.dead || away && SEA.ready) return; const dpr = Math.min(devicePixelRatio || 1, LOW ? 2 : 3), a = innerWidth / Math.max(1, innerHeight), lim = Math.min(maxTex, 8192); let w = TARGET_Q ? (a >= 1 ? TARGET_Q : Math.round(TARGET_Q * a)) : Math.max(2, Math.round(innerWidth * dpr)), h = TARGET_Q ? Math.round(w / a) : Math.max(2, Math.round(innerHeight * dpr)); if (LOW && !TARGET_Q && Math.max(w, h) > 2400) { const s = 2400 / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); } cw = Math.min(w, lim); ch = Math.min(h, lim); R.setSize(cw, ch, false); alloc(); }
function applyScale() { W = Math.max(2, Math.round(cw * scale / 2) * 2); H = Math.max(2, Math.round(ch * scale / 2) * 2); if (rt) { rt.viewport.set(0, 0, W, H); rt.scissor.set(0, 0, W, H); rt.scissorTest = W < cw || H < ch; } const ux = W / Math.max(1, cw), uy = H / Math.max(1, ch); mB.uniforms.uUv.value.set(ux, uy); mF.uniforms.uUv.value.set(ux, uy); mF.uniforms.uUvMax.value.set(Math.max(0, (W - .5) / Math.max(1, cw)), Math.max(0, (H - .5) / Math.max(1, ch))); }
function alloc() { MIR.ok = MIR.ph = 0; for (const t of [rt, rf, rfb, b1, b2, b3, b4]) t && t.dispose(); rt = new THREE.WebGLRenderTarget(cw, ch, { type: HF, samples: LOW || cw * ch > 1800000 && !Q.has('ms4') ? 2 : 4 }); const q = LOW ? .28 : .36; rf = new THREE.WebGLRenderTarget(Math.max(2, cw * q | 0), Math.max(2, ch * q | 0), { type: HF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 }); rfb = rf.clone(); const a = 480, b = Math.max(2, Math.round(480 * ch / Math.max(1, cw))); b1 = new THREE.WebGLRenderTarget(a, b, N8); b2 = new THREE.WebGLRenderTarget(a, b, N8); b3 = new THREE.WebGLRenderTarget(a >> 2, b >> 2, N8); b4 = new THREE.WebGLRenderTarget(a >> 2, b >> 2, N8); applyScale(); }
const blur = (src, a, b, sg) => { mG.uniforms.uSg.value = sg; mG.uniforms.uMap.value = src.texture; mG.uniforms.uPx.value.set(1 / a.width, 0); pass(mG, a); mG.uniforms.uMap.value = a.texture; mG.uniforms.uPx.value.set(0, 1 / a.height); pass(mG, b); };
const pn = new V3(0, 0, 1), pd = -SEAZ, Mr = new THREE.Matrix4().set(1 - 2 * pn.x * pn.x, -2 * pn.x * pn.y, -2 * pn.x * pn.z, -2 * pd * pn.x, -2 * pn.y * pn.x, 1 - 2 * pn.y * pn.y, -2 * pn.y * pn.z, -2 * pd * pn.y, -2 * pn.z * pn.x, -2 * pn.z * pn.y, 1 - 2 * pn.z * pn.z, -2 * pd * pn.z, 0, 0, 0, 1), rBox = [new THREE.Box3(new V3(-60, 45, SEAZ - .1), new V3(170, 900, SEAZ + .1))];
let pumpN = 45000;
// ------------------------------------------------------------------ imperial hall interior (hall.glb / hall_far.glb, optional with silent fallback)
const HALL = (() => {
  const root = new THREE.Group();
  root.position.set(59, 175.5, 7.43);
  root.rotation.x = Math.PI / 2;
  root.visible = false;
  scene.add(root);
  const lightGroup = new THREE.Group();
  root.add(lightGroup);
  const hemi = new THREE.HemisphereLight(0x6c90cc, 0x181c28, .18);
  hemi.position.set(0, 12, 6);
  lightGroup.add(hemi);
  const doorFill = new THREE.DirectionalLight(0x92b6ea, .15);
  doorFill.position.set(0, 5.5, 18);
  doorFill.target.position.set(0, 2.2, -4);
  lightGroup.add(doorFill); lightGroup.add(doorFill.target);
  const state = { root, near: null, far: null, gates: [], lights: [], mats: [], door: 0, env: null, loading: null, loaded: false, mode: 'none', lightScale: 1 / 260, envIntensity: .28, envMetal: .78 };
  const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  function makeEnv() {
    if (state.env) return state.env;
    const pm = new THREE.PMREMGenerator(R); pm.compileEquirectangularShader();
    const es = new THREE.Scene(); es.background = new THREE.Color().setRGB(.052, .076, .132, THREE.LinearSRGBColorSpace);
    const disposables = [];
    const mkP = (c, p, r, s) => {
      const g = new THREE.PlaneGeometry(s[0], s[1]), m = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(c[0], c[1], c[2], THREE.LinearSRGBColorSpace), side: THREE.DoubleSide });
      const me = new THREE.Mesh(g, m); me.position.set(...p); me.rotation.set(...r); es.add(me); disposables.push(g, m);
    };
    mkP([1.05, 1.28, 1.75], [0, 2, 10], [0, Math.PI, 0], [10, 7]);
    mkP([.14, .21, .34], [0, 10, 0], [Math.PI / 2, 0, 0], [22, 22]);
    mkP([.28, .12, .04], [-10, 1, 0], [0, Math.PI / 2, 0], [18, 9]);
    mkP([.28, .12, .04], [10, 1, 0], [0, -Math.PI / 2, 0], [18, 9]);
    mkP([.92, .54, .18], [0, 3, -10], [0, 0, 0], [16, 9]);
    mkP([.045, .04, .04], [0, -10, 0], [-Math.PI / 2, 0, 0], [22, 22]);
    const rtE = pm.fromScene(es, .04); pm.dispose(); R.setRenderTarget(null);
    for (const d of disposables) d.dispose();
    return state.env = rtE.texture;
  }
  function setDoor(t) {
    state.door = clamp(t, 0, 1);
    const a = state.door * 82 * Math.PI / 180;
    for (const g of state.gates) {
      if (g.l) { g.l.rotation.set(0, a, 0); g.l.updateMatrix(); }
      if (g.r) { g.r.rotation.set(0, Math.PI - a, 0); g.r.updateMatrix(); }
    }
    root.updateMatrixWorld(true);
  }
  function syncLight() {
    if (!state.loaded) return;
    const wz = U.uW.value.z, wy = U.uW.value.y, wx = U.uW.value.x;
    const coolK = wx * 1.0 + wy * .42 + wz * .18;
    const warmK = wx * 1.0 + wy * 1.18 + wz * 1.28;
    hemi.intensity = .18 * coolK + .035;
    doorFill.intensity = .15 * coolK;
    for (const L of state.lights) L.light.intensity = L.base * state.lightScale * (L.warm ? warmK : coolK);
  }
  async function loadGlb(url, isNear) {
    let res;
    try { res = await fetch(url, { cache: 'default' }); } catch (e) { return null; }
    if (!res || !res.ok || SEA.dead) return null;
    const ab = await res.arrayBuffer(); if (SEA.dead || ab.byteLength < 20) return null;
    const dv = new DataView(ab);
    if (dv.getUint32(0, true) !== 0x46546C67) return null;
    let off = 12, json = null, bin = null;
    while (off + 8 <= ab.byteLength) {
      const len = dv.getUint32(off, true), typ = dv.getUint32(off + 4, true); off += 8;
      if (typ === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, off, len)));
      else if (typ === 0x004E4942) bin = new Uint8Array(ab, off, len);
      off += len;
    }
    if (!json || !bin) return null;
    const q0 = nap(true); if (q0) await q0;
    const envTex = makeEnv();
    const acc = idx => {
      const a = json.accessors[idx], bv = json.bufferViews[a.bufferView], C = COMP[a.componentType], nc = NCOMP[a.type];
      const base = (bv.byteOffset || 0) + (a.byteOffset || 0), stride = bv.byteStride || 0, bpe = C.BYTES_PER_ELEMENT, elemBytes = nc * bpe;
      let arr_;
      if (stride && stride !== elemBytes) {
        arr_ = new C(a.count * nc);
        for (let i = 0; i < a.count; i++) {
          const sOff = bin.byteOffset + base + i * stride;
          const v = (sOff % bpe === 0) ? new C(bin.buffer, sOff, nc) : new C(bin.buffer.slice(sOff, sOff + elemBytes));
          arr_.set(v, i * nc);
        }
      } else {
        const sOff = bin.byteOffset + base, totalBytes = a.count * elemBytes;
        arr_ = (sOff % bpe === 0) ? new C(bin.buffer, sOff, a.count * nc) : new C(bin.buffer.slice(sOff, sOff + totalBytes));
      }
      return { arr: arr_, nc, count: a.count, comp: a.componentType, norm: !!a.normalized || (a.componentType !== 5126 && a.type !== 'SCALAR') };
    };
    const imgCache = new Array((json.images || []).length).fill(null);
    const texUsage = new Map();
    for (const m of json.materials || []) {
      const pbr = m.pbrMetallicRoughness || {};
      if (pbr.baseColorTexture) texUsage.set(pbr.baseColorTexture.index, 'srgb');
      if (m.emissiveTexture) texUsage.set(m.emissiveTexture.index, 'srgb');
    }
    const baseTex = new Array((json.textures || []).length).fill(null);
    for (let ti = 0; ti < (json.textures || []).length; ti++) {
      if (SEA.dead) return null;
      const tx = json.textures[ti], im = json.images[tx.source];
      if (!im || im.bufferView === undefined) continue;
      let bmp = imgCache[tx.source];
      if (!bmp) {
        const bv = json.bufferViews[im.bufferView], slice = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
        bmp = await createImageBitmap(new Blob([slice], { type: im.mimeType || 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        if (LOW && Math.max(bmp.width, bmp.height) > 1024) {
          const s = 1024 / Math.max(bmp.width, bmp.height);
          const b2 = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * s), resizeHeight: Math.round(bmp.height * s), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
          bmp.close(); bmp = b2;
        }
        imgCache[tx.source] = bmp;
      }
      const smp = tx.sampler !== undefined ? (json.samplers || [])[tx.sampler] : null;
      const wMap = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping, 10497: THREE.RepeatWrapping };
      const t = new THREE.Texture(bmp);
      t.flipY = false;
      t.colorSpace = texUsage.get(ti) === 'srgb' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.wrapS = (smp && wMap[smp.wrapS]) || THREE.RepeatWrapping;
      t.wrapT = (smp && wMap[smp.wrapT]) || THREE.RepeatWrapping;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = LOW ? 2 : 8;
      t.needsUpdate = true;
      const q_ = nap(true); if (q_) await q_;
      if (SEA.dead) { bmp.close(); return null; }
      R.initTexture(t);
      baseTex[ti] = t;
    }
    const extraTex = [];
    const pickTex = info => {
      if (!info) return null;
      const t = baseTex[info.index]; if (!t) return null;
      if (info.texCoord) { const c = t.clone(); c.channel = info.texCoord; c.needsUpdate = true; extraTex.push(c); return c; }
      return t;
    };
    const matList = (json.materials || []).map(m => {
      const pbr = m.pbrMetallicRoughness || {}, bc = pbr.baseColorFactor || [1, 1, 1, 1], em = m.emissiveFactor || [0, 0, 0];
      const emStr = (m.extensions && m.extensions.KHR_materials_emissive_strength && m.extensions.KHR_materials_emissive_strength.emissiveStrength) || 1;
      const met = pbr.metallicFactor !== undefined ? pbr.metallicFactor : (pbr.metallicRoughnessTexture ? 1 : 0);
      const isMetalName = /^(gilt|bronze|burnished|patina|rich)$/i.test(m.name || '');
      const opt = {
        color: new THREE.Color().setRGB(bc[0], bc[1], bc[2], THREE.LinearSRGBColorSpace),
        metalness: met,
        roughness: Math.max(.08, pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 1),
        emissive: new THREE.Color().setRGB(em[0], em[1], em[2], THREE.LinearSRGBColorSpace),
        emissiveIntensity: !isNear ? emStr * .36 : (m.emissiveTexture && m.emissiveTexture.texCoord ? emStr * 1.55 : emStr),
        envMap: envTex,
        envMapIntensity: (isMetalName || (pbr.metallicFactor !== undefined && pbr.metallicFactor > .35)) ? state.envMetal : state.envIntensity,
        side: m.doubleSided ? THREE.DoubleSide : THREE.FrontSide
      };
      if (pbr.baseColorTexture) opt.map = pickTex(pbr.baseColorTexture);
      if (pbr.metallicRoughnessTexture) { const mr = pickTex(pbr.metallicRoughnessTexture); opt.roughnessMap = mr; opt.metalnessMap = mr; }
      if (m.normalTexture) { opt.normalMap = pickTex(m.normalTexture); const ns = m.normalTexture.scale !== undefined ? m.normalTexture.scale : 1; opt.normalScale = new THREE.Vector2(ns, ns); }
      if (m.emissiveTexture) opt.emissiveMap = pickTex(m.emissiveTexture);
      const sm = new THREE.MeshStandardMaterial(opt);
      sm.userData.name = m.name || '';
      state.mats.push(sm);
      return sm;
    });
    for (const ct of extraTex) { const q_ = nap(true); if (q_) await q_; if (SEA.dead) break; R.initTexture(ct); }
    for (let i = 0; i < imgCache.length; i++) if (imgCache[i]) { imgCache[i].close(); imgCache[i] = null; }
    const defMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7, metalness: 0, envMap: envTex, envMapIntensity: state.envIntensity });
    const meshCache = new Array((json.meshes || []).length).fill(null);
    for (let mi = 0; mi < (json.meshes || []).length; mi++) {
      if (SEA.dead) return null;
      const prims = [];
      for (const pr of json.meshes[mi].primitives || []) {
        const g = new THREE.BufferGeometry(), A = pr.attributes || {};
        if (A.POSITION !== undefined) { const d = acc(A.POSITION); g.setAttribute('position', new THREE.BufferAttribute(d.arr, d.nc, false)); }
        if (A.NORMAL !== undefined) { const d = acc(A.NORMAL); g.setAttribute('normal', new THREE.BufferAttribute(d.arr, d.nc, false)); }
        if (A.TEXCOORD_0 !== undefined) { const d = acc(A.TEXCOORD_0); g.setAttribute('uv', new THREE.BufferAttribute(d.arr, d.nc, d.comp !== 5126)); }
        if (A.TEXCOORD_1 !== undefined) { const d = acc(A.TEXCOORD_1); g.setAttribute('uv1', new THREE.BufferAttribute(d.arr, d.nc, d.comp !== 5126)); }
        let hasVC = false;
        if (A.COLOR_0 !== undefined) { const d = acc(A.COLOR_0); g.setAttribute('color', new THREE.BufferAttribute(d.arr, d.nc, d.comp !== 5126)); hasVC = true; }
        if (pr.indices !== undefined) { const d = acc(pr.indices); g.setIndex(new THREE.BufferAttribute(d.arr, 1)); }
        let mt = pr.material !== undefined ? matList[pr.material] : defMat;
        if (hasVC && !mt.vertexColors) { mt = mt.clone(); mt.vertexColors = true; state.mats.push(mt); }
        if (mt.normalMap && g.index && g.attributes.position && g.attributes.normal && g.attributes.uv && !g.attributes.tangent) {
          try {
            g.computeTangents();
            const ta = g.attributes.tangent && g.attributes.tangent.array;
            if (ta) { for (let ti = 0; ti < ta.length; ti++) if (!Number.isFinite(ta[ti])) { g.deleteAttribute('tangent'); break; } }
          } catch (e) {}
        }
        prims.push({ g, mt });
        const q_ = nap(); if (q_) await q_;
      }
      meshCache[mi] = prims;
    }
    const grp = new THREE.Group(), gatePair = { l: null, r: null }, compileReps = [], seenM = new Set();
    const khrLights = (json.extensions && json.extensions.KHR_lights_punctual && json.extensions.KHR_lights_punctual.lights) || [];
    const tm4 = new THREE.Matrix4(), tp = new V3(), tq = new THREE.Quaternion(), ts = new V3();
    async function buildNode(ni, parent) {
      const nd = json.nodes[ni];
      const obj = new THREE.Group();
      obj.name = nd.name || '';
      if (nd.matrix) { obj.matrix.fromArray(nd.matrix); obj.matrix.decompose(obj.position, obj.quaternion, obj.scale); }
      else {
        if (nd.translation) obj.position.fromArray(nd.translation);
        if (nd.rotation) obj.quaternion.fromArray(nd.rotation);
        if (nd.scale) obj.scale.fromArray(nd.scale);
      }
      if (nd.name === 'Gate_L') gatePair.l = obj;
      if (nd.name === 'Gate_R') gatePair.r = obj;
      if (nd.mesh !== undefined && meshCache[nd.mesh]) {
        const instExt = nd.extensions && nd.extensions.EXT_mesh_gpu_instancing;
        let instMats = null;
        if (instExt && instExt.attributes) {
          const ia = instExt.attributes;
          const tr = ia.TRANSLATION !== undefined ? acc(ia.TRANSLATION) : null;
          const ro = ia.ROTATION !== undefined ? acc(ia.ROTATION) : null;
          const sc = ia.SCALE !== undefined ? acc(ia.SCALE) : null;
          const cnt = (tr || ro || sc).count;
          instMats = new Float32Array(cnt * 16);
          const roDiv = ro && ro.comp === 5122 ? 32767 : ro && ro.comp === 5120 ? 127 : 1;
          for (let i = 0; i < cnt; i++) {
            if (tr) tp.set(tr.arr[i * 3], tr.arr[i * 3 + 1], tr.arr[i * 3 + 2]); else tp.set(0, 0, 0);
            if (ro) tq.set(ro.arr[i * 4] / roDiv, ro.arr[i * 4 + 1] / roDiv, ro.arr[i * 4 + 2] / roDiv, ro.arr[i * 4 + 3] / roDiv).normalize(); else tq.identity();
            if (sc) ts.set(sc.arr[i * 3], sc.arr[i * 3 + 1], sc.arr[i * 3 + 2]); else ts.set(1, 1, 1);
            tm4.compose(tp, tq, ts); tm4.toArray(instMats, i * 16);
            if ((i & 511) === 511) { const q_ = nap(); if (q_) await q_; }
          }
        }
        for (const { g, mt } of meshCache[nd.mesh]) {
          let me;
          if (instMats) {
            const cnt = instMats.length / 16;
            me = new THREE.InstancedMesh(g, mt, cnt);
            me.instanceMatrix.array.set(instMats);
            me.instanceMatrix.needsUpdate = true;
          } else {
            me = new THREE.Mesh(g, mt);
          }
          me.frustumCulled = false;
          me.renderOrder = 2;
          obj.add(me);
          const mk_ = mt.uuid + '|' + (instMats ? 1 : 0);
          if (!seenM.has(mk_)) { seenM.add(mk_); compileReps.push(me); }
        }
      }
      if (isNear && nd.extensions && nd.extensions.KHR_lights_punctual && !state.lights.length) {
        // Defer light creation to post-pass so we never duplicate across reloads
      }
      if (isNear && nd.extensions && nd.extensions.KHR_lights_punctual) {
        const li = khrLights[nd.extensions.KHR_lights_punctual.light];
        if (li && li.type === 'point') {
          const col = li.color ? new THREE.Color().setRGB(li.color[0], li.color[1], li.color[2], THREE.LinearSRGBColorSpace) : new THREE.Color(1, 1, 1);
          const base = li.intensity !== undefined ? li.intensity : 1000;
          const pt = new THREE.PointLight(col, base * state.lightScale, li.range ? li.range * 1.35 : 0, 2);
          obj.add(pt);
          state.lights.push({ name: li.name || nd.name || '', light: pt, base, warm: true });
        }
      }
      parent.add(obj);
      for (const ch of nd.children || []) await buildNode(ch, obj);
      const q_ = nap(); if (q_) await q_;
    }
    const scIdx = json.scene !== undefined ? json.scene : 0;
    const roots = (json.scenes && json.scenes[scIdx] && json.scenes[scIdx].nodes) || [];
    for (const ni of roots) await buildNode(ni, grp);
    if (gatePair.l || gatePair.r) state.gates.push(gatePair);
    grp.visible = false;
    root.add(grp);
    setDoor(state.door);
    // Warm shaders & pre-upload VBOs in tiny slices across frames so switching to near hall causes 0ms stall
    const allMeshes = [];
    grp.traverse(o => { if (o.isMesh) allMeshes.push(o); });
    const tinyRt = new THREE.WebGLRenderTarget(16, 16, { type: HF, samples: 0 });
    for (let i = 0; i < compileReps.length; i++) {
      if (SEA.dead) { tinyRt.dispose(); return null; }
      const q_ = nap(true); if (q_) await q_;
      const was = grp.visible, rWas = root.visible;
      root.visible = true; grp.visible = true;
      try { R.compile(compileReps[i], cam, scene); } catch (e) {}
      grp.visible = was; root.visible = rWas;
    }
    for (let i = 0; i < allMeshes.length; i += 4) {
      if (SEA.dead) { tinyRt.dispose(); return null; }
      const q_ = nap(true); if (q_) await q_;
      const was = grp.visible, rWas = root.visible;
      const batch = allMeshes.slice(i, i + 4), prev = allMeshes.map(m => m.visible);
      for (const m of allMeshes) m.visible = false;
      for (const m of batch) m.visible = true;
      root.visible = true; grp.visible = true;
      try { R.setRenderTarget(tinyRt); R.render(root, cam); R.setRenderTarget(null); } catch (e) {}
      for (let j = 0; j < allMeshes.length; j++) allMeshes[j].visible = prev[j];
      grp.visible = was; root.visible = rWas;
    }
    tinyRt.dispose();
    return grp;
  }
  state.load = () => state.loading = state.loading || (async () => {
    const f = await loadGlb('hall_far.glb', false);
    if (f && !SEA.dead) { state.far = f; state.loaded = true; root.updateMatrixWorld(true); }
    const n = await loadGlb('hall.glb', true);
    if (n && !SEA.dead) { state.near = n; state.loaded = true; syncLight(); root.updateMatrixWorld(true); }
    return state.loaded;
  })();
  state.update = (eye, inH) => {
    if (!state.loaded || SL.far) { root.visible = false; state.mode = 'none'; U.uHallOn.value = 0; return; }
    // Completely behind Taihemen gate: keep hidden and restore fallback outer shell
    if (!inH && !freeze && eye.y < 14) { root.visible = false; state.mode = 'none'; U.uHallOn.value = 0; return; }
    const wantNear = state.near && (inH || (eye.y > 136 && eye.x > 16 && eye.x < 102));
    if (!freeze) {
      const wantDoor = (inH || eye.y > 146) ? 1 : 0;
      if (Math.abs(state.door - wantDoor) > 1e-3) setDoor(wantDoor);
    }
    root.visible = true;
    U.uHallOn.value = 1;
    if (state.near) state.near.visible = !!wantNear;
    if (state.far) state.far.visible = !wantNear;
    state.mode = wantNear ? 'near' : (state.far ? 'far' : 'none');
    syncLight();
  };
  state.setDoor = setDoor;
  state.setLight = (ls, ei, hi, di) => {
    if (ls !== undefined) state.lightScale = ls;
    if (ei !== undefined) { state.envIntensity = ei; for (const m of state.mats) m.envMapIntensity = ei; }
    if (hi !== undefined) hemi.intensity = hi;
    if (di !== undefined) doorFill.intensity = di;
    syncLight();
  };
  return state;
})();
// the mirror picture in two halves, one a frame, both from the same eye: the first takes the sky and every other solid thing, the second the rest and whatever is glass
const MIR = { near: () => pn.y ? 1 - smooth(Math.min(...rBox.map(b => b.distanceToPoint(ey))), 7, 11) : 1, ok: 0, ph: 0, ey: new V3(), F: new V3(), P: M4(), inv: M4(), late: new Set(), was: [], half() { const L = [], T_ = this.late; if (!this.ph) { T_.clear(); for (const it of stat) if (it.me.visible) L.push([it.m === 'glaze' ? 1e9 : it.g.drawRange.count / 3, it.me]); for (const b of bush) for (const l of b.lods) if (l.n) for (const m of l.ms) if (m.me.visible) L.push([l.n * l.tri, m.me]); L.sort((a, b) => b[0] - a[0]); let x = 0, y = 0; for (const [n, m] of L) if (n === 1e9) T_.add(m); else if (y < x) { y += n + 3000; T_.add(m); } else x += n + 3000; }
  if (!this.ph) { for (const m of T_) if (m.visible) { m.visible = false; this.was.push(m); } } else scene.traverse(m => { if ((m.isMesh || m.isPoints || m.isLine) && m.visible && !T_.has(m)) { m.visible = false; this.was.push(m); } }); }, back() { for (const m of this.was) m.visible = true; this.was.length = 0; } };
const _fences = [];
function gpuPace() {
  if (!gl.fenceSync) return;
  while (_fences.length && gl.getSyncParameter(_fences[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(_fences.shift());
  if (_fences.length >= 2) { gl.finish(); while (_fences.length) gl.deleteSync(_fences.shift()); }
}
function gpuMark() { if (gl.fenceSync) { _fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); } }
function draw(target) {
  if (!target && live) gpuPace();
  const inH = isInHall(ey);
  if (SEA.SLED && SEA.SLED.snow) { if (inH) SEA.SLED.snow[0].visible = false; }
  if (SEA.petal) SEA.petal.visible = !inH;
  { const fx = -Math.sin(me.yaw), fy = Math.cos(me.yaw), p = tmp.set(ey.x + fx * 8, ey.y + fy * 8, freeze ? ey.z - 1.6 : me.z); if (SL.far) jobs.length = 0; else if (!inH && jobs.length < 3 && !jobs.some(j => j.near) && Math.max(Math.abs(p.dot(LX) - NEAR.cx) / NEAR.sx, Math.abs(p.dot(LY) - NEAR.cy) / NEAR.sy) > .28) { nearJob(p); jobs.sort((a, b) => (b.near || 0) - (a.near || 0)); } if (!inH) pump(pumpN, 1.4); }
  R.setClearColor(0, 1);
  fr0.setFromProjectionMatrix(tm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const on = false && !me.car && ey.z > SEAZ + .2 && rBox.some(b => fr0.intersectsBox(b) && b.distanceToPoint(ey) < (LOW ? 14 : 34)) && MIR.near() > .01; U.uReflOn.value = 0;
  if (on) { const M = MIR, whole = !M.ok || freeze || M.ey.distanceToSquared(ey) > 2.2 || M.F.dot(cam.F) < .97; if (whole) M.ph = 0;
    if (!M.ph) { M.ey.copy(ey); M.F.copy(cam.F); M.P.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); mir.projectionMatrix.copy(cam.projectionMatrix); mir.matrixWorld.multiplyMatrices(Mr, cam.matrixWorld); mir.matrixWorldInverse.copy(mir.matrixWorld).invert(); M.inv.multiplyMatrices(mir.matrixWorld, cam.projectionMatrixInverse); // near plane laid onto the road
      const e = mir.projectionMatrix.elements, c = new THREE.Plane(pn.clone(), pd - .01).applyMatrix4(mir.matrixWorldInverse), n = v4(c.normal.x, c.normal.y, c.normal.z, c.constant), q = v4((Math.sign(n.x) + e[8]) / e[0], (Math.sign(n.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); n.multiplyScalar(2 / n.dot(q)); e[2] = n.x; e[6] = n.y; e[10] = n.z + 1; e[14] = n.w; mir.projectionMatrixInverse.copy(mir.projectionMatrix).invert(); }
    cull(mir, M.ey, LOW ? .14 : .26, 1); air.visible = SEA.sea.visible = false;
    U.uEye.value.copy(M.ey).applyMatrix4(Mr); U.uRes.value.set(rf.width, rf.height); inv.value.copy(M.inv); R.setRenderTarget(rfb); if (!M.ph) R.clear(); if (!whole) M.half(); R.mirror(true); R.render(scene, mir); R.mirror(false); air.visible = SEA.sea.visible = true; M.back(); if (whole || M.ph) { const t = rf; rf = rfb; rfb = t; U.uReflP.value.copy(M.P); M.ph = 0; M.ok = 1; } else M.ph = 1;
    U.uRefl.value = rf.texture; U.uReflOn.value = .5 + .5 * MIR.near(); } else MIR.ok = MIR.ph = 0;
  U.uEye.value.copy(ey); U.uRes.value.set(W, H); inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); hide(); HALL.update(ey, inH); if (SL.far) { R.setRenderTarget(rt); R.clear(); R.render(SEA.SLED.sc, cam); } else { cull(cam, ey, 1); LAWN && LAWN.tick(); TUN.tick(); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); }
  mB.uniforms.uMap.value = rt.texture; mB.uniforms.uPx.value.set(1 / b1.width / 4, 1 / b1.height / 4); pass(mB, b1); mG.uniforms.uMap.value = b1.texture; blur(b1, b3, b4, 4.2); blur(b1, b2, b1, 3.8); mF.uniforms.uMap.value = rt.texture; mF.uniforms.uB1.value = b1.texture; mF.uniforms.uB2.value = b4.texture; mF.uniforms.uLift.value = inH ? .38 : 1.0; pass(mF, target || null);
  if (!target && live) gpuMark();
}
let last = 0, ft = 16.7, slow = 0, fast = 0, hold = 0; const FT = [];
let lastDrop = -99, lastUp = -99, cap = 1, capUntil = 0;
function adapt(ms, t) { // keeps 100% native scale whenever meeting 60/120/180Hz; drops only on real sustained frame drops (>=0.74) and recovers without oscillation
  FT.push(ms); if (FT.length > 600) FT.shift(); if (Q.has('fix') || !live || !SEA.full || document.hidden || ms > 900) return;
  ft += (Math.min(ms, 60) - ft) * .08; if (t < hold) return; if (t > capUntil) cap = 1;
  if (ft > 21.0) { slow += ft > 30 ? 3 : ft > 24 ? 2 : 1; fast = 0; } else if (ft < 18.2) { fast++; slow = Math.max(0, slow - 2); } else { slow = Math.max(0, slow - 1); fast = 0; }
  const s0 = scale, idx = SCALES.reduce((bi, v, i) => Math.abs(v - scale) < Math.abs(SCALES[bi] - scale) ? i : bi, 0);
  if (slow > 45 && idx < SCALES.length - 1) { scale = SCALES[idx + 1]; if (t - lastUp < 14) { cap = scale; capUntil = t + 25; } slow = fast = 0; applyScale(); hold = t + 1.5; ft = 16.7; lastDrop = t; }
  else if (slow > 45 && DET > .65) { DET = Math.max(.65, DET * .84); slow = fast = 0; hold = t + 1.2; ft = 16.7; lastDrop = t; }
  else if (fast > 150 && DET < 1 && t - lastDrop > 6.0) { DET = Math.min(1, DET / .84); fast = 0; hold = t + 1.5; lastUp = t; }
  else if (fast > 150 && idx > 0 && SCALES[idx - 1] <= cap + 1e-4 && t - lastDrop > 6.0 && t - lastUp > 2.5) { scale = SCALES[idx - 1]; fast = 0; applyScale(); hold = t + 1.8; lastUp = t; }
  if (scale !== s0 && !Q.has('test')) try { localStorage.setItem('seaside-scale3', scale.toFixed(3)); } catch (e) {} }
function tick(now) { if (SEA.dead) return; requestAnimationFrame(tick); if (SEA.pause) return; const t = now / 1000, ms = now - last, dt = clamp(ms / 1000, .001, .06); last = now; U.uT.value += dt; const T_ = U.uT.value; adapt(ms, t); tod(dt); train(dt); if (!freeze) move(dt); trail(dt); sledge(dt, T_); aim(T_); world(dt, T_); ears(dt, T_); if (SLC && SL.ok) SEA.SLED.ears(); MIST.tick(dt); draw(); }
function world(dt, t) {
  const C = CARO, d = new Date(), mn = d.getMinutes() + d.getSeconds() / 60, hr = d.getHours() % 12 + mn / 60; C.a = (C.a + C.w * dt) % 6.2831853; SWG.t += dt;
  for (const q of MOUNT) { if (q === SHIP.q || q.k === 'sled') continue; const a = q.a + C.a, c = Math.cos(a), s = Math.sin(a); q.bob = q.n === 'sleigh' ? 0 : .13 * Math.sin(t * 1.55 + q.a * 2 + q.r); q.yaw = a; q.p.set(C.x + q.r * c, C.y + q.r * s, q.z + q.bob + (q.n === 'sleigh' ? .5 : 0)); q.eye[0] = q.p.x; q.eye[1] = q.p.y; q.eye[2] = q.z + q.bob + q.up; }
  for (const it of MOVE) { const T_ = it.tag; if (it.k === 'turn') it.gr.copy(it.m0).multiply(tm.makeRotationZ(C.a)); else if (it.k === 'ride') { it.gr.makeTranslation(C.x, C.y, 0).multiply(tm.makeRotationZ(C.a)).multiply(tm.makeTranslation(-C.x, -C.y, it.q.bob)).multiply(it.m0); } else if (it.k === 'spin') it.gr.copy(it.m0).multiply(tm.makeRotationZ(T_ === 'pyra_fan' ? t * 1.15 : t * (T_ === 'pyra_t2' ? -.24 : .20))); else if (it.k === 'hand') it.gr.copy(it.m0).multiply(tm.makeRotationX((T_ === 'clock_h' ? hr / 12 : mn / 60) * 6.2831853 * HAND)); else if (it.k === 'swing') it.gr.copy(it.m0).multiply(tm.makeRotationX(.42 * Math.exp(-SWG.t * .35) * Math.sin(SWG.t * 2.9)));
    else if (it.k === 'pose') { const n = T_, u = it.u = it.u || rnd(0, 6), h = n.endsWith('_head'); it.gr.copy(it.m0).multiply(tm.makeRotationFromEuler(h ? eul.set(.10 * Math.sin(t * .37 + u) * Math.max(0, Math.sin(t * .11 + u)), 0, .22 * Math.sin(t * .23 + u) * smooth(Math.sin(t * .17 + u * 2), -.2, .5)) : eul.set(0, 0, n[0] === 'd' ? .30 * Math.sin(t * 9) * smooth(Math.sin(t * .5 + u), .1, .5) : .16 * Math.sin(t * 1.3 + u) * smooth(Math.sin(t * .31 + u), 0, .6)))); } }
  for (const it of BOATS) { if (it.ship) { it.gr.copy(SHIP.gr); it.box.min.set(SHIP.x - 10, SHIP.y - 10, SEAZ - 1); it.box.max.set(SHIP.x + 10, SHIP.y + 10, SEAZ + 6.6); continue; } const b = it.c.g === 'boat:steamer' ? .3 : 1; it.gr.copy(it.m0).multiply(tm.makeRotationFromEuler(new THREE.Euler(.018 * b * Math.sin(t * 1.0 + it.q), .013 * b * Math.sin(t * .8 + it.q * 2), 0)).setPosition(0, 0, .022 * b * Math.sin(t * 1.2 + it.q))); } fr0.setFromProjectionMatrix(tm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const c_ of CATS) c_.tick(dt, t); brawl(dt, t);
  for (const b of perched) b.tick(dt, t); for (const b of birds) b.tick(dt, t, ey); }
for (let i = 0; i < 16; i++) new Bird('sea'); for (let i = 0; i < 3; i++) new Bird('street');
// ------------------------------------------------------------------ going to sleep in the tunnel and waking in it
SEA.ears_ = () => { if (!ac) { if (SEA.dead) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } else sound(); } return ac; };
SEA.sleep = () => { away = true; SEA.pause = true; if (SLC && SL.ok) { HOLD.on = HOLD.last = null; HOLD.e = 0; SEA.SLED.home(); } if (SEA.voice) SEA.voice(false); if (SEA.dead && ac) { const t_ = ac.currentTime + .45; for (const k in amb) try { amb[k].s && amb[k].s.stop(t_); } catch (e) {} } for (const k in key) key[k] = false; for (const t of [rt, rf, rfb, b1, b2, b3, b4]) t && t.dispose(); };
for (const p of [[59, -30.6, .95], [59, -29.2, .95], [59, -27.6, .7], [59, -26.2, .7]]) SEA.POST.push(p);
SEA.enterSled = s => { const first = !live, D = SEA.SLED; away = false; live = true; $('go').classList.add('gone'); $('bg').style.display = 'none'; cv.style.transition = 'none'; cv.classList.add('on'); muted = s.muted; $('mute').classList.toggle('off', muted); U.uT.value = s.T; if (first) { scale = Math.min(scale, s.scale); DET = Math.min(DET, s.DET); } D.rel = s.rel || 0; me.pitch = me.tp = s.pitch || 0; HOP.h = HOP.dip = 0; SEA.pause = false; size(); last = performance.now(); tod(0); D.arrive(); aim(U.uT.value); world(.0001, U.uT.value); draw(); if (ac) SEA.voice(true); else sound(); more(); wake(); };
SEA.enter = s => { if (s.sled) return SEA.enterSled(s); const o = TR, first = !live; away = false; live = true; $('go').classList.add('gone'); $('bg').style.display = 'none'; cv.style.transition = 'none'; cv.classList.add('on'); Object.assign(o, { st: 'hid', dir: s.dir, t: s.t, v: VM, x: HID[s.dir > 0 ? 0 : 1], door: 0, ch: 0, cl: 0, brk: 0, wait: 0, fresh: 1 }); me.car = true; me.zone = CAR; me.x = o.x + s.lx; me.y = RY + s.ly; me.z = ZR + 1; me.sz = me.z + 1.6; me.vx = me.vy = me.amp = 0; me.ph = s.ph; me.yaw = s.yaw; me.pitch = s.pitch; me.ty = s.ty; me.tp = s.tp; Object.assign(key, s.key); muted = s.muted; $('mute').classList.toggle('off', muted); U.uT.value = s.T; U.uTunO.value = s.tun + o.x - s.x; if (first) { scale = Math.min(scale, s.scale); DET = Math.min(DET, s.DET); } SEA.pause = false; size(); last = performance.now(); train(.0001); aim(U.uT.value); world(.0001, U.uT.value); draw(); if (ac) SEA.voice(true); else sound(); more(); wake(); };
// ------------------------------------------------------------------ hands
const ndc = new THREE.Vector2(), locked = () => document.pointerLockElement === cv || hub.locked(); let drag = null, moved = 0, fps = 0;
function poke(x, y) { if (HOLD.on && HOLD.on.k === 'scope') { if (HOLD.t > .5) leave(); return true; } let best = null, bd = 1; for (const b of perched) { if (b.away) continue; const v = tmp.copy(b.p); v.z += .24; const d = v.distanceTo(ey); if (d > 26) continue; v.applyMatrix4(cam.matrixWorldInverse); if (v.z > 0) continue; v.applyMatrix4(cam.projectionMatrix); const r = Math.max(.07, .75 / d / Math.tan(cam.fov * Math.PI / 360)), q = Math.hypot((v.x - x) * cam.aspect, v.y - y) / r; if (q < bd) { bd = q; best = b; } } for (const b of CATS) { const v = tmp.copy(b.p); v.z += .18 * b.s; const d = v.distanceTo(ey); if (d > 26) continue; v.applyMatrix4(cam.matrixWorldInverse); if (v.z > 0) continue; v.applyMatrix4(cam.projectionMatrix); const r = Math.max(.06, .5 / d / Math.tan(cam.fov * Math.PI / 360)), q = Math.hypot((v.x - x) * cam.aspect, v.y - y) / r; if (q < bd) { bd = q; best = b; } } if (best) { best.cry ? best.cry() : best.say(true); return true; } { const d = new V3(x, y, .5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(ey).normalize(), q = sight(d.x, d.y, d.z); if (q) { sit(q); return true; } } return false; }
const look = (dx, dy, k) => { k *= Math.min(1, ZM * 1.25); me.ty -= dx * k; me.tp = clamp(me.tp - dy * k, -1.35, 1.35); if (ZM < 1) { me.ty = clamp(me.ty, -1.2, 1.2); me.tp = clamp(me.tp, -.62, .4); } };
const grab = () => { if (touch || navigator.webdriver || !cv.requestPointerLock) return; try { const p = cv.requestPointerLock(); p && p.catch && p.catch(() => {}); } catch (e) {} };
let shown = 0; const hint = on => { $('keys').classList.toggle('on', on); };
async function begin() { if (live || !$('go').classList.contains('ok')) return; live = true; $('go').classList.add('gone'); cv.focus(); grab(); sound(); more(); setTimeout(() => { hint(true); shown = performance.now(); }, 700); setTimeout(() => hint(false), 9000); wake(); }
$('go').addEventListener('click', begin); let bt; function wake() { $('bar').classList.add('on'); clearTimeout(bt); bt = setTimeout(() => $('bar').classList.remove('on'), 2600); }
const walked = () => { if (shown && performance.now() - shown > 2200) hint(false); };
addEventListener('keydown', e => { if (ac && ac.state === 'suspended') ac.resume(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (!live) { if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyW') && document.activeElement !== $('go')) { begin(); e.preventDefault(); } if (e.code !== 'KeyW') return; } key[e.code] = true; if (/^Shift/.test(e.code)) { const t = performance.now(); if (t - DASH.tap < 340) { DASH.tap = -1e9; DASH.on = !DASH.on && !me.car && !HOLD.on; DASH.idle = 0; } else DASH.tap = t; } else DASH.tap = -1e9; if (e.code === 'Space') hop(1); if (e.code === 'KeyM') tog(); if (e.code === 'KeyF') fs(); if (e.code === 'KeyN') hour(); if (/^Arrow|Space/.test(e.code)) e.preventDefault(); walked(); });
addEventListener('keyup', e => { key[e.code] = false; }); const drop = () => { for (const k in key) key[k] = false; st.x = st.y = 0; drag = null; }; addEventListener('blur', drop);
document.addEventListener('visibilitychange', () => { drop(); if (ac && !boss) document.hidden ? ac.suspend() : ac.resume(); }); document.addEventListener('pointerlockchange', () => { $('dot').classList.toggle('on', false); if (!locked()) { if (hub.at === PLACE && !hub.deadTop) wake(); else { const w = other(); w && w.SEA && w.SEA.wake && w.SEA.wake(); } } });
addEventListener('mousemove', e => { if (!live || touch) return; if (locked()) { if (Math.abs(e.movementX) < 400) look(e.movementX, e.movementY, .0019); const near = [...perched, ...CATS].some(b => !b.away && ey.distanceTo(b.p) < 9 && (() => { const v = tmp.copy(b.p).sub(ey); v.z += .2; v.normalize(); return v.dot(cam.F) > .97; })()) || !!sight(cam.F.x, cam.F.y, cam.F.z); $('dot').classList.toggle('on', near); } else { wake(); if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); look(-dx, -dy, .0032); drag = { x: e.clientX, y: e.clientY }; } } });
cv.addEventListener('mousedown', e => { if (ac && ac.state === 'suspended') ac.resume(); if (!live || touch || e.button) return; if (locked()) { poke(0, 0); return; } drag = { x: e.clientX, y: e.clientY }; moved = 0; }); addEventListener('mouseup', e => { if (drag && moved < 5) { if (!poke(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2)) grab(); } drag = null; });
addEventListener('wheel', e => { if (live && HOLD.on && HOLD.on.k === 'scope') HOLD.zt = clamp(HOLD.zt * Math.exp(e.deltaY / 800), .085, .36); else if (live) { wheel = clamp(wheel - e.deltaY / 160, -2.4, 2.4); walked(); } e.preventDefault(); }, { passive: false }); addEventListener('contextmenu', e => e.preventDefault());
const F = {}, scoped = () => HOLD.on && HOLD.on.k === 'scope', apart = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); cv.addEventListener('touchstart', e => { e.preventDefault(); if (!live) return; for (const t of e.changedTouches) { const L = t.clientX < innerWidth * .42 && F.s === undefined && !scoped(); F[t.identifier] = { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, L, m: 0 }; if (L) { F.s = t.identifier; const s = $('stick'); s.style.left = t.clientX + 'px'; s.style.top = t.clientY + 'px'; s.classList.add('on'); s.firstChild.style.transform = ''; } } wake(); }, { passive: false });
cv.addEventListener('touchmove', e => { e.preventDefault(); if (scoped() && e.touches.length === 2) { const d = apart(e); if (F.d) HOLD.zt = clamp(HOLD.zt * F.d / Math.max(20, d), .085, .36); F.d = d; for (const t of e.changedTouches) { const f = F[t.identifier]; if (f) { f.m = 99; f.x = t.clientX; f.y = t.clientY; } } return; } F.d = 0; for (const t of e.changedTouches) { const f = F[t.identifier]; if (!f) continue; const dx = t.clientX - f.x, dy = t.clientY - f.y; f.m += Math.abs(dx) + Math.abs(dy); if (f.L) { let a = (t.clientX - f.x0) / 46, b = (t.clientY - f.y0) / 46; const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } st.x = a; st.y = b; $('stick').firstChild.style.transform = `translate(${a * 40}px,${b * 40}px)`; walked(); } else look(-dx, -dy, .0042); f.x = t.clientX; f.y = t.clientY; } }, { passive: false });
const up = e => { for (const t of e.changedTouches) { const f = F[t.identifier]; if (!f) continue; if (f.m < 8 && !poke(t.clientX / innerWidth * 2 - 1, 1 - t.clientY / innerHeight * 2) && !f.L) { const n = performance.now(); if (n - HOP.tap < 320) { HOP.tap = -1e9; hop(); } else HOP.tap = n; } if (f.L) { st.x = st.y = 0; F.s = undefined; $('stick').classList.remove('on'); } delete F[t.identifier]; } }; cv.addEventListener('touchend', up); cv.addEventListener('touchcancel', up);
const tog = () => { muted = !muted; $('mute').classList.toggle('off', muted); if (ac) bus.gain.linearRampToValueAtTime(muted ? 0 : 1, ac.currentTime + .25); }, fs = () => { const D = (boss || window).document; D.fullscreenElement ? D.exitFullscreen() : D.documentElement.requestFullscreen && D.documentElement.requestFullscreen().catch(() => {}); }; $('mute').addEventListener('click', () => { tog(); cv.focus(); }); $('full').addEventListener('click', () => { fs(); cv.focus(); }); $('tod').addEventListener('click', () => { hour(); cv.focus(); }); if (!document.documentElement.requestFullscreen) $('full').style.display = 'none'; if (touch) { $('kbd').style.display = $('mou').style.display = 'none'; $('thumb').style.display = 'block'; }
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 120); }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!SEA.dead) location.reload(); });
// ------------------------------------------------------------------ the rest of the town arrives while one looks around
const have = new Set(FIRST); let going = null;
// a place that waits its turn hands everything to the card in small bites, so that nothing stalls when one arrives there
const _warmedMat = new Set(), _uploadedGeo = new Set();
async function warmNew() {
  const todo = [], toUp = [];
  for (const [sc, tag] of [[scene, 'c'], [dscene, 'd']]) {
    sc.traverse(o => {
      if ((o.isMesh || o.isPoints || o.isLine) && o.material && !o.material.isMeshBasicMaterial) {
        const k = tag + '|' + o.material.uuid + '|' + (o.isInstancedMesh ? 1 : 0);
        if (!_warmedMat.has(k)) { _warmedMat.add(k); todo.push([o, sc]); }
        if (tag === 'c' && o.geometry && !_uploadedGeo.has(o.geometry.uuid) && (!o.isInstancedMesh || o.count > 0)) {
          _uploadedGeo.add(o.geometry.uuid); toUp.push(o);
        }
      }
    });
  }
  for (const [o, sc] of todo) {
    if (SEA.dead) return;
    const q_ = nap(true); if (q_) await q_;
    const chain = []; for (let p = o; p; p = p.parent) { chain.push([p, p.visible]); p.visible = true; }
    try { R.compile(o, cam, sc); } catch (e) {}
    for (const [p, v] of chain) p.visible = v;
  }
  if (toUp.length) {
    const tiny = new THREE.WebGLRenderTarget(16, 16, { type: HF, samples: 0 });
    const allC = []; scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) allC.push(o); });
    for (let i = 0; i < toUp.length; i += 4) {
      if (SEA.dead) break;
      const q_ = nap(true); if (q_) await q_;
      const batch = toUp.slice(i, i + 4), vis = allC.map(o => o.visible), savedIC = [];
      for (const o of allC) o.visible = false;
      const chains = batch.map(o => {
        if (o.geometry && o.geometry.isInstancedBufferGeometry && o.geometry.instanceCount === 0) { savedIC.push([o.geometry, 0]); o.geometry.instanceCount = 1; }
        const ch = []; for (let p = o; p; p = p.parent) { ch.push([p, p.visible]); p.visible = true; } return ch;
      });
      try { R.setRenderTarget(tiny); R.render(scene, cam); R.setRenderTarget(null); } catch (e) {}
      for (const [g, ic] of savedIC) g.instanceCount = ic;
      for (const ch of chains) for (const [p, v] of ch) p.visible = v;
      for (let j = 0; j < allC.length; j++) allC[j].visible = vis[j];
    }
    tiny.dispose();
  }
}
async function warm() {
  const kids = []; scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) kids.push(o); }); const was = kids.map(o => o.visible); try { if (R.compileAsync) { for (const o of kids) o.visible = true; await R.compileAsync(scene, cam); } } catch (e) {} kids.forEach((o, i) => o.visible = was[i]);
  const up = kids.filter(o => !o.isInstancedMesh || o.count); for (let i = 0; i < up.length && away; i += 6) { const L = up.slice(i, i + 6), v = kids.map(o => o.visible), c = L.map(o => o.frustumCulled); for (const o of kids) o.visible = false; for (const o of L) { o.visible = true; o.frustumCulled = false; } R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); kids.forEach((o, j) => o.visible = v[j]); L.forEach((o, j) => o.frustumCulled = c[j]); await new Promise(r => setTimeout(r, 8)); }
  for (let i = 0; i < 400 && away && jobs.length; i++) { pump(4e5); await nap(); } R.setRenderTarget(null); }
// scanned skins come last of all: four grey sheets of eight, woven into one stack
async function scans(q) { const L = q ? FIRST.filter(n => n.startsWith('scan_')) : SEA.scan || []; if (L.length < 4 || Q.has('noscan')) return; const z = q ? 256 : 512, D = new Uint8Array(z * z * 32), c = document.createElement('canvas'); c.width = c.height = z; const x = c.getContext('2d', { willReadFrequently: true });
  for (const [n, k] of [['scan_x', 0], ['scan_y', 1], ['scan_r', 2], ['scan_a', 3]]) { if (SEA.dead) return; const b = await createImageBitmap(new Blob([await (q ? load[n + 'q'] : get(n, 1, 9e6))], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), s = b.width / 4; if (SEA.dead) { b.close(); return; } for (let i = 0; i < 8; i++) { x.drawImage(b, i % 4 * s, (i >> 2) * s, s, s, 0, 0, z, z); const p = x.getImageData(0, 0, z, z).data, o = i * z * z * 4 + k, rowLen = z * 4; for (let r_ = 0; r_ < z; r_++) { const ro = r_ * rowLen; for (let j = 0; j < rowLen; j += 4) D[o + ro + j] = p[ro + j]; if ((r_ & 63) === 63) { const q_ = nap(); if (q_) await q_; if (SEA.dead) { b.close(); return; } } } const q_ = nap(true); if (q_) await q_; if (SEA.dead) { b.close(); return; } } b.close(); }
  if (SEA.dead) return;
  const q2_ = nap(true); if (q2_) await q2_;
  const t = new THREE.DataArrayTexture(D, z, z, 8); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = LOW ? 4 : 8; t.needsUpdate = true; R.initTexture(t); const w_ = U.uScan.value; U.uScan.value = t; w_.dispose(); if (q) { U.uScanOn.value = 1; return; } SEA.scanned = true; if (U.uScanOn.value === 1) { if (live) wake(); return; }
  if (Q.has('test')) U.uScanOn.value = 1; else for (let i = 1; i <= 40; i++) { U.uScanOn.value = i / 40; if (live) wake(); await new Promise(r => setTimeout(r, 30)); } }
function more() { return going = going || (async () => {
  const q = SEA.then.filter(n => FILES[n] && !have.has(n) && !(LOW && n.length < 6 && REP.includes(n)));
  const here = new Set(), feed = q.slice(); let tell = () => {}, inFlightBytes = 0, inFlightN = 0, seqIdx = 0;
  const BUDGET = LOW ? 5e6 : 8e6, MAX_FILES = LOW ? 3 : 5;
  const pumpFeed = () => {
    while (feed.length && (inFlightN < 2 || (inFlightN < MAX_FILES && inFlightBytes < BUDGET))) {
      const n = feed.shift(), ord = (100 + seqIdx++) * 10000;
      inFlightN++; inFlightBytes += FILES[n][1];
      const p = n === 'snd' ? (sndP = sndP || get('snd', 2.2, ord).catch(() => null)) : (load[n] || (load[n] = get(n, n === 'lawn' ? 3.5 : 2, ord)));
      load[n] = p;
      p.then(() => { here.add(n); tell(); }, () => { here.add(n); tell(); });
    }
  };
  const canProcess = k => {
    if (!here.has(k)) return false;
    if (k === 'pvs') return !q.some(x => x.startsWith('g_'));
    if (k === 'n_lawn') return !!LAWN || !q.includes('lawn');
    if (k.startsWith('n_')) { const gName = 'g_' + k.slice(2); return !FILES[gName] || have.has(gName) || !q.includes(gName); }
    return true;
  };
  pumpFeed();
  while (q.length) {
    if (SEA.dead) return;
    const n = q.find(canProcess);
    if (!n) { await new Promise(r => { tell = r; }); if (SEA.dead) return; continue; }
    q.splice(q.indexOf(n), 1);
    try {
      const b = load[n]; delete load[n];
      if (n === 'snd') await b;
      else if (n === 'lawn') { await initLawn(await b); await warmNew(); }
      else if (n === 'n_lawn') await addLawnNight(await b);
      else if (n === 'pvs') { if (!Q.has('nopvs')) await addPvs(await b); }
      else if (n.startsWith('n_')) { await dusk(n.slice(2), await b); MIST.come('g_' + n.slice(2)); }
      else if (n === 'g_gull') { await addGulls(TOWN.gull, await b); await warmNew(); }
      else if (n === 'g_cat') { await addCats(TOWN.cat, await b); await warmNew(); }
      else if (n.startsWith('g_')) {
        const man = TOWN[n.slice(2)]; await unpack(await b, man);
        if (man.moving) { await addBase(man); const q_ = nap(true); if (q_) await q_; trainShadow(); }
        await addRegion({ chunks: man.chunks, shadow: man.shadow });
        await warmNew();
        NEAR.cx = 1e9; if (!FILES['n_' + n.slice(2)]) MIST.come(n);
      } else await tex(n);
      have.add(n);
      if (!q.some(k => k.startsWith('g_') || k.startsWith('sky') || k.startsWith('n_'))) { if (!SEA._wDone) { SEA._wDone = 1; wideJob(); topJob(); } if (boss && away && !SEA.whole) await warm(); SEA.whole = true; }
    } catch (e) { console.warn(n, e); MIST.come(n); }
    inFlightN = Math.max(0, inFlightN - 1); inFlightBytes = Math.max(0, inFlightBytes - FILES[n][1]);
    pumpFeed();
  }
  if (SEA.dead) return;
  if (Q.has('test')) MIST.clear();
  if (SEA.then.every(n => have.has(n) || !(n.startsWith('n_') || n.startsWith('sky')))) { TOD.ok = true; $('tod').style.display = ''; if (live) wake(); }
  await HALL.load().catch(() => {});
  await scans().catch(e => console.warn('scan', e)); if (SLC) await SEA.SLED.soon(); await warmNew(); SEA.full = SEA.whole = true; if (!away) { hub.fetch(hub.next(1), false); if (SLC) hub.fetch(SLC.to, false); }
})(); }
SEA.SLEDGE = {"to":1,"dir":-1,"z":1.62,"fog":300,"wind":2.7,"v":3.3,"blow":7.5,"clear":13,"least":26,"out":[[59,-30],[59,-28.5],[58.956,-27.821],[58.823,-27.154],[58.604,-26.51],[58.303,-25.9],[57.925,-25.334],[57.477,-24.823],[56.966,-24.375],[56.4,-23.997],[55.79,-23.696],[55.146,-23.477],[54.479,-23.344],[53.8,-23.3],[53.121,-23.344],[52.454,-23.477],[51.81,-23.696],[51.2,-23.997],[50.634,-24.375],[50.123,-24.823],[49.675,-25.334],[49.297,-25.9],[48.996,-26.51],[48.777,-27.154],[48.644,-27.821],[48.6,-28.5],[48.663,-29.5],[48.842,-30.5],[49.127,-31.5],[49.506,-32.5],[49.967,-33.5],[50.499,-34.5],[51.089,-35.5],[51.725,-36.5],[52.397,-37.5],[53.093,-38.5],[53.8,-39.5],[54.507,-40.5],[55.203,-41.5],[55.875,-42.5],[56.511,-43.5],[57.101,-44.5],[57.633,-45.5],[58.094,-46.5],[58.473,-47.5],[58.758,-48.5],[58.937,-49.5],[59.0,-50.5],[59.0,-51.5],[59.0,-52.5],[59.0,-53.5],[59.0,-54.5],[59.0,-55.5],[59.0,-56.5],[59.0,-57.5],[59.0,-58.5],[59.0,-59.5],[59.0,-60.5],[59.0,-61.5],[59.0,-62.5],[59.0,-63.5],[59.0,-64.5],[59.0,-65.5],[59.0,-66.5],[59.0,-67.5]],"drop":[57.0,-29.6],"dz":1.62,"light":{"h":[0.185,0.185,0.31],"a":[0.19,0.225,0.42],"s":[0.185,0.215,0.43],"l":[1.25,1.25,1.25]},"still":0.3,"in":[[59,-168],[59,-100],[59,-26.4]]};
const SLC = SEA.SLEDGE || null, SL = SEA.SL = { ok: false, st: 'idle', t: 0, s: 0, v: 0, g: 0, far: false, on: false, ph: 0, x: 0, y: 0, a: 0, w: 0, tw: 0, ready: null, q: { k: 'sled', yaw: 0, p: new V3(9e3, 9e3, 0), eye: [0, 0, 0] } };
// ------------------------------------------------------------------ go
await texFirstP; size(); tod(0); world(0, 0); aim(0); await nap(); if (R.compileAsync) { for (const m of [...stat, ...bush.flatMap(b => b.lods.flatMap(l => l.ms))]) m.me.visible = true; try { await R.compileAsync(scene, cam); } catch (e) {} } step(.97); await nap();
if (!Q.has('fix')) { const px = new Uint8Array(4), t1 = performance.now(); let m = 1e9; for (let i = 0; i < 8 && performance.now() - t1 < 280; i++) { const t0 = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i) m = Math.min(m, performance.now() - t0); await nap(); } if (m < 1e9 && m > 32) { scale = clamp(Math.sqrt(18 / m), .74, 1); applyScale(); } } // clearly weak graphics start lighter instead of stuttering first
// ------------------------------------------------------------------ by sledge into the storm: out of the town, through the firs, to another place
if (SLC) await (async () => {
  const B = SL, STILL = SLC.still || 0, Y0 = 3000, midx = y => 5.5 * Math.sin(y / 61) + 2.4 * Math.sin(y / 37 + 1.3), line = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { len: L[L.length - 1], at(s) { let i = 1; while (i < P.length - 1 && L[i] < s) i++; const a = P[i - 1], b = P[i], k = (s - L[i - 1]) / (L[i] - L[i - 1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } }; };
  const out = line(SLC.out), inn = SLC.in ? line(SLC.in) : null, wood = { len: 1e9, at: s => [midx(Y0 + s), Y0 + s] }; let way = out;
  const pose = s => { const a = way.at(s - .9), b = way.at(s + .9), p = way.at(s); return [p[0], p[1], Math.atan2(-(b[0] - a[0]), b[1] - a[1])]; };
  const lin4 = () => new THREE.Vector4(), us = { uLa: { value: [lin4(), lin4(), lin4(), lin4()] }, uFogK: { value: SLC.fog }, uSk: { value: new THREE.Vector4(0, 0, 0, 1) }, uRime: { value: .1 }, uSunOn: { value: 1 }, uGait: { value: new THREE.Vector4() }, uGo: { value: new THREE.Vector4() }, uTr: { value: Array.from({ length: 16 }, lin4) }, uWo: { value: new V3() }, uWr: { value: new V3() }, uSnB: { value: new V3(34, 34, 15) }, uSnk: { value: new THREE.Vector4(0, .0085, 1, 0) } };
  const RD = SEA.SLED = { sc: new THREE.Scene(), B, us, out, inn }; RD.sc.matrixAutoUpdate = RD.sc.matrixWorldAutoUpdate = false; const lay = (m, o, sc) => { still(m); m.renderOrder = o; (sc || RD.sc).add(m); return m; };
  // wind and white, for the town and for the road alike
  const flakes = sc => { const n = LOW ? 5000 : 15000, at = Array.from({ length: n * 3 }, () => Math.random()); return lay(new THREE.Mesh(inst(Qd, Qi, n, { at, rnd: R4(n) }), shader(G.slwV, G.petF, us, {}, { p: { transparent: true, depthWrite: false } })), 9950, sc); };
  const white = sc => lay(new THREE.Mesh(quad.geometry, shader(G.skyV, G.slgaF, { ...us, uInv: inv }, {}, { p: { transparent: true, depthWrite: false, depthTest: false } })), 9990, sc);
  RD.snow = [flakes(scene), flakes()]; RD.white = [white(scene), white()]; for (const m of [RD.snow[0], RD.white[0]]) m.visible = false;
  lay(new THREE.Mesh(quad.geometry, shader(G.skyV, G.slsF, { ...us, uInv: inv }, {}, { p: { depthWrite: false } })), 9000);
  { const xs = [0], ys = []; for (let v = .12; v < 70; v += Math.max(.12, (v - 2.6) * .16)) { xs.push(v); xs.unshift(-v); } for (let v = -16; v < 150; v += v < 24 ? .22 : v < 60 ? .8 : 2.5) ys.push(v); const P = [], I = [], n = xs.length; for (const y of ys) for (const x of xs) P.push(x, y, 0); for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; I.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); lay(new THREE.Mesh(g, shader(G.slgV, G.slgF, us)), 50); }
  const HX_ = i => { let n = Math.imul(i | 0, 374761393) ^ 0x5bd1e995; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; }, h2 = (i, j, k) => HX_(i * 7919 + j * 104729 + k * 1299709);
  let GEO = null; RD.load = () => RD.busy = RD.busy || (async () => { const z = await get('sled', 3.2), u = (await workPool({ op: 'gunzip', z }, [z.buffer])).out.buffer, n = new DataView(u).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(u, 4, n))), o = 4 + n; GEO = {};
    for (const k in H) { const h = H[k], A = {}, at = (C, off, c) => new C(u, o + off, c); A.p4 = new THREE.BufferAttribute(at(Uint16Array, h.p, h.n * 4), 4, true); A.nor = new THREE.BufferAttribute(at(Int8Array, h.nr, h.n * 4), 4, true); A.col = new THREE.BufferAttribute(at(Uint8Array, h.c, h.n * 4), 4, true); if (h.b !== undefined) A.bn = new THREE.BufferAttribute(at(Uint8Array, h.b, h.n * 4), 4, true); GEO[k] = { A, ix: new THREE.BufferAttribute(at(h.w ? Uint32Array : Uint16Array, h.ix, h.i), 1), lo: new THREE.Vector4(...h.lo, h.s) }; const q_ = nap(); if (q_) await q_; }
    const geo = (k, I_) => { const g = I_ ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(), q = GEO[k]; for (const a in q.A) g.setAttribute(a, q.A[a]); g.setIndex(q.ix); return g; };
    RD.hm = { value: M4() }; RD.sm = { value: M4() }; const pair = sc => [lay(new THREE.Mesh(geo('horse'), shader(G.slV, G.slF, { ...us, uGr: RD.hm, uLo: { value: GEO.horse.lo } }, { HORSE: 1 })), 40, sc), lay(new THREE.Mesh(geo('sled'), shader(G.slV, G.slF, { ...us, uGr: RD.sm, uLo: { value: GEO.sled.lo } })), 41, sc)]; RD.town = pair(scene); pair(); RD.town.push(lay(new THREE.Mesh(quad.geometry, shader(G.slcV, G.slcF, { ...us, uGr: RD.sm }, {}, { p: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } })), 9860, scene)); const q1_ = nap(true); if (q1_) await q1_;
    RD.fir = []; for (let k = 0; k < 3; k++) for (let l = 0; l < 3; l++) { const mx = l ? 260 : 44, g = geo('fir' + k + l, 1), at = new THREE.InstancedBufferAttribute(new Float32Array(mx * 4), 4), rt = new THREE.InstancedBufferAttribute(new Float32Array(mx * 2), 2); at.setUsage(THREE.DynamicDrawUsage); rt.setUsage(THREE.DynamicDrawUsage); g.setAttribute('at', at); g.setAttribute('rt', rt); g.instanceCount = 0; lay(new THREE.Mesh(g, shader(G.slV, G.slF, { ...us, uGr: { value: M4() }, uLo: { value: GEO['fir' + k + l].lo } }, { TREE: 1 })), 42 + l); RD.fir.push({ g, at, rt, mx, n: 0 }); const q_ = nap(); if (q_) await q_; }
    { const g = geo('post', 1), at = new THREE.InstancedBufferAttribute(new Float32Array(24 * 4), 4), rt = new THREE.InstancedBufferAttribute(new Float32Array(24 * 2), 2); g.setAttribute('at', at); g.setAttribute('rt', rt); g.instanceCount = 0; lay(new THREE.Mesh(g, shader(G.slV, G.slF, { ...us, uGr: { value: M4() }, uLo: { value: GEO.post.lo } }, { TREE: 1 })), 45); const hg = inst(Qd, Qi, 26, { at: new Array(26 * 4).fill(0) }); RD.post = { g, at, rt, L: [], hg }; lay(new THREE.Mesh(hg, shader(G.slhV, G.slhF, us, {}, { p: add })), 9900); RD.halo = lay(new THREE.Mesh(hg, shader(G.slhV, G.slhF, us, {}, { p: add })), 9885, scene); }
    way = out; B.s = 0; B.ok = true; MOUNT.push(B.q); place(0, U.uT.value); return true; })().catch(e => { console.warn('sled', e); RD.busy = null; return false; });
  // the road through the firs: rows of trees come and go with the sledge
  let row = 1e9; const lampAt = (i, dir) => i >= 0 && (dir > 0 ? i < 3 || h2(i, 3, 1) < Math.exp(-(i - 2) * .30) : true);
  function trees() { const r = Math.floor(B.y / 2); if (r === row) return; row = r; const near = []; for (const f of RD.fir) f.n = 0; const C = 5.4, j0 = Math.floor((B.y - 14) / C), j1 = Math.ceil((B.y + 132) / C);
    for (let j = j0; j <= j1; j++) for (const sd of [-1, 1]) for (let i = 0; i < 11; i++) { if (h2(i * sd, j, 1) < (i ? .16 : .34)) continue; const y = (j + h2(i * sd, j, 2) * .9) * C, a = 5.0 + i * C + h2(i * sd, j, 3) * C * .85, x = midx(y) + sd * a, dy = y - B.y, D = Math.hypot(x - B.x, dy); if (Math.abs(x - B.x) > Math.max(16, dy * 1.3 + 16) || dy < -9 && a > 20) continue; const k = Math.floor(h2(i * sd, j, 4) * 2.999), l = D < 19 ? 0 : D < 46 ? 1 : 2, f = RD.fir[k * 3 + l]; if (f.n >= f.mx) continue; const z = .25 + .55 * smooth(a, 3, 22), sz = .72 + .55 * h2(i * sd, j, 5); near.push([dy < -4 ? D + 20 : D, x, y, sz]); f.at.array.set([x, y, z, sz], f.n * 4); f.rt.array.set([h2(i * sd, j, 6) * 6.283, h2(i * sd, j, 7)], f.n * 2); f.n++; }
    near.sort((p, q) => p[0] - q[0]); us.uTr.value.forEach((v, i) => near[i] ? v.set(near[i][1], near[i][2], near[i][3], 1) : v.set(0, 0, 1, 0)); for (const f of RD.fir) { f.g.instanceCount = f.n; f.at.needsUpdate = f.rt.needsUpdate = true; }
    const p = RD.post; p.L = []; let n = 0; for (let i = Math.max(0, Math.floor((B.y - 20 - Y0) / 21)); i < (B.y + 130 - Y0) / 21; i++) { if (!lampAt(i, SLC.dir)) continue; const sd = i % 2 ? 1 : -1, y = Y0 + 9 + i * 21, x = midx(y) + sd * 2.75, rot = sd > 0 ? Math.PI : 0; p.at.array.set([x, y, .12, 1], n * 4); p.rt.array.set([rot, .5], n * 2); p.L.push([x - sd * .54, y, 2.20]); n++; } p.g.instanceCount = n; p.at.needsUpdate = p.rt.needsUpdate = true; const ps = []; for (let i = 0; i < n; i++) ps.push([p.at.array[i * 4], p.at.array[i * 4 + 1]]); ps.sort((a, b) => Math.abs(a[1] - B.y - 4) - Math.abs(b[1] - B.y - 4)); for (let i = 0; i < 4; i++) { const v = us.uTr.value[12 + i]; ps[i] ? v.set(ps[i][0], ps[i][1], .15, 1) : v.set(0, 0, 1, 0); } }
  const v0 = new V3(), W_ = new V3();
  function place(dt, t) { const [x, y, a] = pose(B.s), [hx, hy, ha] = pose(B.s + 3.05), z = B.far ? 0 : SLC.z, tr = clamp(B.v / 2.6, 0, 1), da = wr(a - B.a); B.x = x; B.y = y; B.a = a; us.uGo.value.set(0, y, 0, 0);
    const hz = z + .020 * tr * Math.abs(Math.sin(B.ph * 6.2832)), jig = B.far || B.v > .1 ? tr : 0; RD.hm.value.makeRotationZ(ha + Math.PI / 2).multiply(tm.makeRotationY(.010 * tr * Math.sin(B.ph * 12.566))).setPosition(hx, hy, hz); const e = new THREE.Euler(.007 * jig * Math.sin(t * 2.3) + .004 * jig * Math.sin(t * 5.1), .008 * jig * Math.sin(t * 3.7 + 1) + .003 * jig * Math.sin(t * 9.3), 0); RD.sm.value.makeRotationZ(a + Math.PI / 2).multiply(tm.makeRotationFromEuler(e)).setPosition(x, y, z + .006 * jig * Math.sin(t * 6.1));
    const idle = 1 - tr; us.uGait.value.set(B.ph % 1, clamp(B.v / 3.4, 0, 1) ** .55, .035 * tr * Math.sin(B.ph * 12.566) + .02 + idle * (.10 * Math.sin(t * .7) * smooth(Math.sin(t * .23), .1, .7) + .05 * Math.sin(t * .31)), .10 * Math.sin(t * 1.9) * (1 - .4 * idle)); us.uSk.value.set(x, y, -Math.sin(a), Math.cos(a));
    v0.set(-.92, .02, 1.60).applyMatrix4(RD.sm.value); const q = B.q; q.eye[0] = v0.x; q.eye[1] = v0.y; q.eye[2] = v0.z; q.yaw = a; if (B.on) { me.ty += da; me.yaw += da; } if (B.st === 'idle') q.p.set(clamp(ey.x, x - .5, x + .5), clamp(ey.y, y - .9, y + .9), clamp(ey.z - .5, z + .7, z + 1.4)); else q.p.set(9e3, 9e3, 0);
    const La = us.uLa.value, dim = 1 - .75 * U.uW.value.x * (B.far ? 0 : 1), H = RD.post ? RD.post.hg.attributes.at : null; for (let i = 0; i < 2; i++) { v0.set(1.24, i ? .74 : -.74, 1.00).applyMatrix4(RD.sm.value); La[i].set(v0.x, v0.y, v0.z, .85 * dim * (.94 + .06 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3))); if (H) H.setXYZW(i, v0.x, v0.y, v0.z, .75 * dim); }
    const P = B.far && RD.post ? RD.post.L.map(p => [Math.hypot(p[0] - ey.x, p[1] - ey.y - 5), p]).sort((a, b) => a[0] - b[0]) : []; for (let i = 0; i < 2; i++) P[i] ? La[2 + i].set(...P[i][1], 2.0) : La[2 + i].set(9e3, 9e3, 0, 0); if (H) { for (let i = 0; i < 24; i++) P[i] ? H.setXYZW(2 + i, ...P[i][1], 1.0) : H.setXYZW(2 + i, 0, 0, -99, 0); H.needsUpdate = true; } }
  // light on the way: it takes on the colour of the place one is bound for
  const keep = {}, toward = k => { for (const [n, u] of [['h', U.HAZE], ['a', U.AMB], ['s', U.uSkyL], ['l', U.uLampL]]) { const b = SLC.light[n]; u.value.set(mix(u.value.x, b[0], k), mix(u.value.y, b[1], k), mix(u.value.z, b[2], k)); } };
  const go = st => { B.st = st; B.t = 0; }, gale = (g, dt) => { B.g = g; const f = B.far ? 1 : 0; const e = f ? g : Math.max(0, (g - STILL) / (1 - STILL)); U.uGale.value.set((f ? .20 : .34) * e ** 2.4, smooth(e, .62, 1), g, 0); const sp = 2.2 + 11 * g; W_.set(Math.sin(SLC.wind) * sp, Math.cos(SLC.wind) * sp, -.9 - 1.1 * g); W_.applyAxisAngle(SEA.Z_ || (SEA.Z_ = new V3(0, 0, 1)), .22 * Math.sin(U.uT.value * .37)); U.uWd.value.copy(W_); us.uWo.value.addScaledVector(W_, dt); us.uWo.value.x %= 34 * 60; us.uWo.value.y %= 34 * 60; const v = B.v; us.uWr.value.set(W_.x + Math.sin(B.a) * v, W_.y - Math.cos(B.a) * v, W_.z); us.uSnk.value.x = f ? .22 + .78 * g : g; const on = g > .004; RD.snow[0].visible = !f && on; RD.white[0].visible = !f && on; };
  const seated = () => { HOLD.on = HOLD.last = B.q; HOLD.e = 1; HOLD.t = 0; B.on = true; }, drop = () => { const [x, y] = SLC.drop, o = zone(x, y, SLC.dz) || me.zone; me.x = x; me.y = y; me.zone = o; me.car = false; me.z = o.h ? o.h(x, y) : SLC.dz; me.sz = me.z + 1.6; me.vx = me.vy = me.amp = 0; };
  RD.home = () => { way = out; B.s = 0; B.v = 0; B.far = false; B.st = 'idle'; B.on = false; us.uRime.value = .1; us.uFogK.value = SLC.fog; gale(STILL, 0); };
  RD.arrive = () => { B.far = false; us.uFogK.value = SLC.fog; way = inn || out; B.s = 0; B.v = inn ? 4.2 : 0; B.on = true; us.uRime.value = .5; go('in'); drop(); place(0, U.uT.value); me.ty = me.yaw = B.a + (RD.rel || 0); seated(); gale(1, 0); };
  RD.tick = (dt, t) => { if (!B.ok) return; B.t += dt; const riding = HOLD.on === B.q, want = v => { B.v += clamp(v - B.v, -1.5 * dt, .95 * dt); }; us.uSunOn.value = B.far ? 0 : 1 - smooth(B.g, 0, .5);
    if (B.st === 'idle') { B.v = 0; B.on = riding; if (riding && HOLD.t > .9 && !B.off) { go('go'); way = out; B.s = 0; B.snort = 0; hub.fetch(SLC.to, true); hub.want(SLC.to); } if (!riding) B.off = false; if (B.g || STILL) gale(Math.max(STILL, B.g - dt * .25), dt); }
    else if (B.st === 'go') { want(B.t < 1.0 ? 0 : SLC.v); B.s = Math.min(B.s + B.v * dt, out.len - 3.6); gale(Math.max(STILL, smooth(B.t, SLC.blow, SLC.blow + 5.2)), dt); if (B.g >= 1 && B.t > SLC.blow + 5.4) { const rel = wr(me.yaw - B.a); B.far = true; row = 1e9; way = wood; B.s = 0; B.a = 0; B.tw = 0; B.v = 4.6; us.uFogK.value = 34; go('wood'); place(0, t); me.ty = me.yaw = B.a + rel; trees(); } }
    else if (B.st === 'wood' || B.st === 'storm') { B.tw += dt; want(5.0 + .5 * Math.sin(t * .2)); B.s += B.v * dt; trees(); us.uRime.value = Math.min(1, .12 + B.tw * .018); toward(smooth(B.tw, 4, 40) * .85 + (B.st === 'storm' ? .15 * smooth(B.t, 0, 5) : 0));
      if (B.st === 'wood') { gale(Math.max(1 - smooth(B.t, 0, 4.5), .10 + .07 * Math.sin(t * .33) + .20 * smooth(B.tw, 14, 34) + .10 * smooth(Math.sin(t * .21), .3, 1)), dt); const ok = touch || hub.ready(SLC.to); if (B.tw > SLC.least && ok || B.tw > 70) { B.lost = false; B.g0 = B.g; go('storm'); } }
      else { gale(Math.max(B.g0 * (1 - smooth(B.t, 0, 1)), mix(B.g0, 1, smooth(B.t, 0, 6))), dt); if (B.t > 6.3) { RD.rel = wr(me.yaw - B.a); if (B.lost) { RD.arrive(); return; } const s = { sled: 1, rel: RD.rel, pitch: me.pitch, T: U.uT.value, muted, scale, DET }; B.st = 'gone'; hub.go(SLC.to, s); if (touch) { try { sessionStorage.sled = 1; } catch (e) {} } return; } } }
    else if (B.st === 'in') { const L = way === inn ? inn.len - 3.6 : 0, left = L - B.s; if (left > .02) { const to = Math.min(4.2, .25 + Math.sqrt(Math.max(0, left) * 1.5)); B.v += clamp(to - B.v, -2.2 * dt, 1 * dt); B.s = Math.min(L, B.s + B.v * dt); } else B.v = 0; gale(Math.max(STILL, 1 - smooth(B.t, .6, SLC.clear)), dt); us.uRime.value = .5; if (left <= .02 && B.t > SLC.clear) { const rel = wr(me.yaw - B.a); B.st = 'idle'; B.off = true; way = out; B.s = 0; B.a = pose(0)[2]; me.ty = me.yaw = B.a + rel; } }
    const cyc = B.v / mix(1.5, 2.75, clamp(B.v / 4, 0, 1)), p0 = B.ph; B.ph += cyc * dt; if (B.v > .2 && Math.floor(B.ph * 2) !== Math.floor(p0 * 2)) beat(); if (B.ph > 1e4) B.ph -= 1e4; place(dt, t); };
  RD.locked = () => B.st !== 'idle';
  // bells and hooves
  let BELL = null, SNORT = null; const make = () => { const r = ac.sampleRate, n = r * .7 | 0; BELL = [0, 1, 2, 3].map(() => { const b = ac.createBuffer(1, n, r), d = b.getChannelData(0); for (let k = 0; k < 7; k++) { const f = 2100 + Math.random() * 3600, o = Math.random() * .055 * r | 0, a = .10 + .16 * Math.random(), q = 5 + 9 * Math.random(); for (let i = o; i < n; i++) { const t = (i - o) / r, e = Math.exp(-t * q) * Math.min(1, t * 900); d[i] += a * e * (Math.sin(6.2832 * f * t) + .45 * Math.exp(-t * 9) * Math.sin(6.2832 * f * 2.76 * t) + .2 * Math.exp(-t * 16) * Math.sin(6.2832 * f * 5.4 * t)); } } return b; }); { const m = r * .75 | 0, b = ac.createBuffer(1, m, r), d = b.getChannelData(0); let l = 0, h = 0; for (let i = 0; i < m; i++) { const t = i / r; l += ((Math.random() * 2 - 1) - l) * .10; h += (l - h) * .02; d[i] = (l - h) * 3.2 * Math.sin(Math.min(1, t / .07) * 1.57) * Math.exp(-t * 3.6) * (.62 + .38 * Math.sin(6.2832 * (27 - 12 * t) * t)); } SNORT = b; } };
  const ring = (buf, vol, rate, dx) => { if (!ac || muted || !bus) return; if (!BELL) make(); buf = buf || SNORT; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createPanner(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; p.panningModel = 'HRTF'; p.refDistance = 2.5; v0.set(dx, 0, 1.2).applyMatrix4(RD.hm.value); p.positionX.value = v0.x; p.positionY.value = v0.y; p.positionZ.value = v0.z; s.connect(g).connect(p).connect(bus); s.start(); };
  function beat() { if (!ac || muted) return; if (!BELL) make(); const k = clamp(B.v / 4, .25, 1); ring(BELL[Math.random() * 4 | 0], .20 * k * rnd(.75, 1.1), rnd(.94, 1.06), .4); v0.set(.2, 0, 0).applyMatrix4(RD.hm.value); play('snow' + (Math.random() * 4 | 0), v0.clone(), .34 * k, rnd(.62, .78), 2.4); if (Math.random() < .035) ring(null, .5, rnd(.9, 1.1), 1.3); }
  RD.ears = () => { if (!ac || !amb.wind || B.st === 'idle' && B.g <= 0) return; amb.wind.g.gain.setTargetAtTime((B.far ? .16 : .12) + .62 * B.g, ac.currentTime, .2); if (B.far) for (const k in amb) if (k !== 'wind') amb[k].g.gain.setTargetAtTime(0, ac.currentTime, .3); if (B.st === 'go' && !B.snort && B.t > .15) { B.snort = 1; if (!BELL) make(); ring(null, .8, 1, 1.3); ring(BELL[0], .3, 1, .4); } };
  if (boss || hashed) RD.load(); RD.soon = () => RD.load();
})();
const sledge = (dt, t) => { if (SLC && SEA.SLED.B.ok) SEA.SLED.tick(dt, t); };
Object.assign(SEA, { SHIP, ship, afloat, DASH, HOP, hop, wake, LAWN, MIST, TUN, HOLD, spots, sit, leave, TOD, hour, SHOW, CARO, MOUNT, MOVE, topJob, setTod(k) { TOD.k = TOD.to = k; tod(0); }, CATS, Cat, DUEL, me, cam, perched, birds, U, R, draw, size, alloc, applyScale, HALL, world, aim, FT, zoneAt: zone, sim(dt) { U.uT.value += dt; tod(dt); train(dt); move(dt); sledge(dt, U.uT.value); aim(U.uT.value); world(dt, U.uT.value); }, poke, play, begin, scene, dscene, stat, bush, TR, NEAR, jobs, pump, nearJob, wideJob, train, more, ey, key, tally() { cull(cam, ey, 1); const o = {}; for (const it of stat) if (it.me.visible) o[it.m] = (o[it.m] || 0) + it.g.drawRange.count / 3; for (const b of bush) for (const l of b.lods) if (l.n) o[b.k] = (o[b.k] || 0) + l.n * l.tri; return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + Math.round(v / 1e3) + 'k').join('  '); }, setDet(v) { DET = v; }, things() { const N = {}, box = []; for (const [k, it] of PV) { const i = k.lastIndexOf(':'), a = k.slice(0, i); (N[a] = N[a] || []).push(it); } const names = Object.keys(N).sort().map(k => [k, N[k].length]); for (const [k] of names) for (const it of N[k]) { if (it.box) box.push(...it.box.min.toArray(), ...it.box.max.toArray()); else { const r = it.r * .8; box.push(it.p.x - r, it.p.y - r, it.p.z - r, it.p.x + r, it.p.y + r, it.p.z + r); } } return { names, box: box.map(v => +v.toFixed(2)) }; }, info: () => ({ W, H, scale, DET, ft, tri: triN, mesh: meshN, calls: R.info.render.calls, jobs: jobs.length, have: [...have], LOW, W0: cw, hall: HALL.mode }), film(c, t = 1) { freeze = c; if (t !== undefined) U.uT.value = t; }, setScale(s) { scale = clamp(s, .50, 1); applyScale(); },
  async gpu(n = 20) { const x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!x) return null; const L = []; SEA.pause = true; for (let i = 0; i < n; i++) { const q = gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT, q); const t0 = performance.now(); draw(); const cpu = performance.now() - t0; gl.endQuery(x.TIME_ELAPSED_EXT); while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) await new Promise(r => setTimeout(r, 2)); L.push([gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6, cpu]); } SEA.pause = false; L.sort((a, b) => a[0] - b[0]); return { gpu: +L[n >> 1][0].toFixed(2), cpu: +L.map(l => l[1]).sort((a, b) => a - b)[n >> 1].toFixed(2) }; },
  async shot(name, w, h) { const p = SEA.pause; SEA.pause = true; aim(U.uT.value); draw(); draw(); const px = new Uint8Array(cw * ch * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, cw, ch, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = new OffscreenCanvas(cw, ch), x = c.getContext('2d'); x.putImageData(new ImageData(new Uint8ClampedArray(px.buffer), cw, ch), 0, 0); const o = new OffscreenCanvas(w || cw, h || ch), y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.translate(0, o.height); y.scale(1, -1); y.drawImage(c, 0, 0, o.width, o.height); const b = await o.convertToBlob({ type: 'image/jpeg', quality: .93 }); await fetch('/' + name, { method: 'POST', body: b }); SEA.pause = p; return [cw, ch, b.size]; } });
await scans(1).catch(e => console.warn('scan', e)); last = performance.now(); R.info.reset(); requestAnimationFrame(tick); setTimeout(() => { step(1); cv.classList.add('on'); $('bg').classList.add('gone'); $('go').classList.add('ok'); SEA.ready = true; _liveMode = true; _sliceT = performance.now(); try { delete sessionStorage.again; delete sessionStorage.fresh; } catch (e) {} if (boss) { SEA.pause = true; more(); } else if (hashed) { history.replaceState(null, '', location.pathname + location.search); more(); let hop = null; try { const raw = sessionStorage.getItem('sea_hop'); if (raw) { sessionStorage.removeItem('sea_hop'); const o = JSON.parse(raw); if (o && !!o.sled === !!hashed.sled) hop = o; } } catch (e) {} if (hashed.sled) { const s_ = hop ? { ...hop, sled: 1 } : { sled: 1, rel: 0, pitch: 0, T: U.uT.value, muted, scale, DET }, T0 = performance.now(), wt = () => SL.ok ? SEA.enter(s_) : performance.now() - T0 < 60000 ? setTimeout(wt, 100) : ($('go').classList.add('gone'), $('bg').style.display = 'none', muted = !!s_.muted, $('mute').classList.toggle('off', muted), U.uT.value = s_.T || 0, live = true, sound(), wake()); wt(); return; } const d = hashed.dir, y = d > 0 ? -Math.PI / 2 : Math.PI / 2; SEA.enter(hop ? { ...hop, dir: d, key: {} } : { dir: d, t: 2.4, x: HID[d > 0 ? 0 : 1], lx: 0, ly: 0, ph: 0, yaw: y, pitch: 0, ty: y, tp: 0, key: {}, muted, T: U.uT.value, tun: 0, scale, DET }); } else if (!touch && !Q.has('test')) more(); else if (touch && FILES.lawn && !have.has('lawn') && !Q.has('test')) get('lawn', 3.5).then(b => { have.add('lawn'); return initLawn(b); }).catch(() => {}); }, 50);
})().catch(e => { console.error(e); try { if (!sessionStorage.again) { sessionStorage.again = 1; return location.reload(); } } catch (_) {} document.getElementById('oops').textContent = '没能打开，刷新再试一次'; document.getElementById('oops').style.display = 'grid'; document.getElementById('go').style.display = 'none'; });