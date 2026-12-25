// The book. One entry is one chapter: a door in the corridor of earlier chapters. All set out from that corridor, all come home to the last page.
//   n      number on the plate, new ones count down: 40, 39, 38 ...
//   name   [Chinese, English] on the plate
//   play   function* (K): build the place in K.room(), tell it with K.say(id), end with yield* K.home('line id or 0')
//   Its lines live in story.txt as ch<n>a, ch<n>b ... and are spoken by vo3.py like all the others.
// K: T3 M C box door label tone FX me run tween fade say busy hush G hit(o, r, f) wait(seconds, until) room(w, d, h) home(line)
window.CHAPTERS = [
  { n: 40, name: ['莱特坐了一会儿', 'WRIGHT SAT DOWN'], *play(K) {
    const { T3, M, box, me, G } = K; if (G.L && G.L.four && !G.L.packed) { yield* G.LO.chairs(); return; } const g = K.room(9, 12, 4.2);
    const seat = new T3.Group(); box(.52, .06, .52, M.door, 0, .46, 0, seat); box(.52, .56, .05, M.door, 0, .80, .235, seat); for (const x of [-.22, .22]) for (const z of [-.22, .22]) box(.05, .45, .05, M.door, x, .225, z, seat); seat.position.set(0, 0, -5.2); seat.rotation.y = Math.PI; g.add(seat);
    let sat = false; K.hit(seat, 4, () => { sat = true; }); yield .8; yield* K.say('ch40a'); yield K.wait(16, () => sat || Math.hypot(me.p.x, me.p.z + 5.2) < .75 || (G.L && G.L.sulkCh40No));
    if (G.L && G.L.sulkCh40No) return; if (!sat && Math.hypot(me.p.x, me.p.z + 5.2) >= .75) { yield* K.say('ch40c', .8); yield* K.home('ch40e'); return; }
    me.on = false; const p0 = me.p.clone(), e0 = me.eye; me.look = { yaw: Math.PI, pitch: 0, t: 1.6 }; yield K.tween(1.6, k => { me.p.x = p0.x * (1 - k); me.p.z = p0.z + (-5.15 - p0.z) * k; me.eye = e0 + (1.12 - e0) * k; });
    yield 7; yield* K.say('ch40b', .4); me.free = true; const t = G.T; yield K.wait(12, () => G.key.KeyW || G.key.KeyS || G.key.KeyA || G.key.KeyD || G.key.Space); if (G.T - t > 11.5) yield* K.say('ch40d', 1); me.eye = e0; yield* K.home('ch40e'); } },
  // the only man who ever disagreed with Wright: a chair in a coat, who says two and two is four
  { n: 39, name: ['莱特的死对头', "WRIGHT'S WORST ENEMY"], *play(K) {
    const { T3, M, box, label, me, G, FX, tween, run } = K, g = K.room(10, 13, 4.4), here = () => G.stage === 'chapter' && G.chapter === 39, black = new T3.MeshStandardMaterial({ color: 0x1b1a1c, roughness: .92, side: T3.DoubleSide }), red = new T3.MeshStandardMaterial({ color: 0xb3382a, roughness: .38 }), stem = new T3.MeshStandardMaterial({ color: 0x4d3a28, roughness: .9 }), zb = -10.93;
    // the board and its two buttons
    box(4.5, 1.5, .08, M.frame, 0, 2.55, zb - .03, g); let bd = null; const write = n => { const l = label([['2 + 2 = ' + (n > 99 ? '很多' : n < 0 ? '−' + -n : n), .53, .62, '#f1eee4', 500]], 4.3, 1.3, { bg: '#34423b' }); l.position.set(0, 2.55, zb + .015); if (bd) { g.remove(bd); bd.material.map.dispose(); bd.material.dispose(); bd.geometry.dispose(); } g.add(bd = l); };
    // the table, and what is on it
    const tb = new T3.Group(); box(2.3, .06, 1.0, M.white, 0, .80, 0, tb); for (const x of [-1.05, 1.05]) for (const z of [-.4, .4]) box(.06, .78, .06, M.frame, x, .39, z, tb); tb.position.set(0, 0, -7.6); g.add(tb);
    const ag = new T3.SphereGeometry(.085, 20, 14), sg = new T3.CylinderGeometry(.006, .008, .06, 6), apple = (x, y, z, h, far) => { const a = new T3.Group(), b = new T3.Mesh(ag, red), s = new T3.Mesh(sg, stem); b.scale.y = .9; b.castShadow = b.receiveShadow = true; s.position.y = .095; s.rotation.z = .3; a.add(b, s); g.add(a); const r = Math.random() * 6.3, ox = far ? Math.cos(r) * .8 : 0, oz = far ? Math.sin(r) * .8 : 0; a.position.set(x - ox, y + h, z - oz); a.rotation.y = r; if (h) { tween(.30 + h * .09, k => { a.position.y = y + h * (1 - k); }, q => q < .7 ? (q / .7) ** 2 : 1 - .07 * Math.sin((q - .7) / .3 * Math.PI)); if (far) tween(1.5, k => { a.position.x = x - ox * (1 - k); a.position.z = z - oz * (1 - k); a.rotation.x = 9 * (1 - k); }, q => 1 - (1 - q) ** 3); } return a; };
    const seatOf = i => i < 4 ? [[-.62, -.36, .36, .62][i], .905, -7.5, 0] : i < 14 ? [-.95 + ((i - 4) % 5) * .475, .905, i < 9 ? -7.88 : -7.28, 0] : [(Math.random() - .5) * 8.6, .078, -10.2 + Math.random() * 10.6, 1], A = [], holes = [], hm = new T3.MeshBasicMaterial({ color: 0x14110f });
    let n = 4, hits_ = 0, last = G.T, over = false; const said = { 4: 1 }, LINE = { 5: 'n5', 6: 'n6', 10: 'n10', 20: 'n20', 3: 'n3', 0: 'n0', [-1]: 'nm', 4: 'n4' }, speak = id => { K.hush(); run(function* () { yield* K.say('ch39' + id, .2); }); };
    const lay = () => { const w = Math.max(0, Math.min(70, n)), v = Math.max(0, Math.min(5, -n)); while (A.length < w) { const s = seatOf(A.length); A.push(apple(s[0], s[1], s[2], bd ? 2.9 : 0, s[3])); } while (A.length > w) { const a = A.pop(); tween(.16, k => a.scale.setScalar(Math.max(.01, 1 - k))); run(function* () { yield .2; g.remove(a); }); } while (holes.length < v) { const h = new T3.Mesh(new T3.CircleGeometry(.09, 24), hm); h.rotation.x = -Math.PI / 2; h.position.set([-.62, .62, -.2, .3, 0][holes.length], .8325, -7.5); g.add(h); holes.push(h); } while (holes.length > v) g.remove(holes.pop()); };
    const set = (v, mute) => { n = Math.max(-9, Math.min(100, v)); if (G.L) G.L.appleNow = n; hits_++; last = G.T; write(n); lay(); FX.tick(); if (LINE[n] && !said[n] && !over && !mute) { said[n] = 1; speak(LINE[n]); } }; lay(); write(n); said[4] = 0;
    for (const s of [-1, 1]) { const b = new T3.Group(); box(.62, .46, .14, s > 0 ? M.star : M.door, 0, 0, 0, b); const l = label([[s > 0 ? '+' : '−', .52, .92, '#fff8ea', 700]], .5, .36, { bg: s > 0 ? '#c27a24' : '#a5402c' }); l.position.z = .073; b.add(l); b.position.set(s * .62, 1.42, zb + .07); g.add(b); K.hit(b, 11, () => { tween(.16, k => { b.position.z = zb + .07 - .05 * Math.sin(k * Math.PI); }); set(n + s); }); }
    // him
    const him = new T3.Group(), X = -3.0, Z = -8.3; box(.52, .06, .52, M.door, 0, .46, 0, him); box(.52, .56, .05, M.door, 0, .80, .235, him); for (const x of [-.22, .22]) for (const z of [-.22, .22]) box(.05, .45, .05, M.door, x, .225, z, him); him.position.set(X, 0, Z); him.rotation.y = Math.PI + .38; g.add(him);
    const coat = new T3.Group(), cg = new T3.CylinderGeometry(.15, .44, .98, 60, 10, true), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), t = Math.atan2(z, x), q = .5 - y / .98, sh = 1 + .50 * Math.exp(-(((q - .17) / .13) ** 2)) * Math.abs(Math.cos(t)), f = 1 + .07 * q * Math.cos(t * 9 + 1) ; cp.setX(i, x * f * sh); cp.setZ(i, z * f); } cg.computeVertexNormals(); const cl = new T3.Mesh(cg, black); cl.position.y = .80; cl.castShadow = cl.receiveShadow = true; coat.add(cl); const co = new T3.Mesh(new T3.CylinderGeometry(.19, .13, .13, 30, 1, true), black); co.position.y = 1.30; co.castShadow = true; coat.add(co); him.add(coat);
    const hat = new T3.Group(), hb = new T3.Mesh(new T3.CylinderGeometry(.29, .30, .018, 40), black), hc = new T3.Mesh(new T3.CylinderGeometry(.155, .175, .20, 36), black), hr = new T3.Mesh(new T3.CylinderGeometry(.178, .180, .045, 36), M.door); hc.position.y = .10; hr.position.y = .03; hb.castShadow = hc.castShadow = true; hat.add(hb, hc, hr); hat.position.set(0, 1.40, 0); hat.rotation.z = .07; him.add(hat);
    const card = new T3.Group(); box(.016, .62, .016, M.frame, 0, -.36, 0, card); box(.34, .28, .014, M.white, 0, .08, 0, card); for (const s of [1, -1]) { const l = label([['4', .54, .82, '#2b2927', 700]], .32, .26, { bg: '#f6f3ea' }); l.position.set(0, .08, s * .009); if (s < 0) l.rotation.y = Math.PI; card.add(l); } card.position.set(.56, 1.18, -.12); card.rotation.y = Math.PI; him.add(card);
    let pk = 0; K.hit(him, 7, () => { if (over) return; last = G.T; tween(.5, k => { him.rotation.z = .05 * Math.sin(k * 12.6) * (1 - k); }); FX.bump(); if (G.mood) G.mood.note('coat_poke'); if (n === 4 && hits_ && !said.p3) { said.p3 = 1; speak('p3'); } else if (pk < 2) speak('p' + ++pk); });
    const dr = K.door(1.15, 2.25, null); dr.position.set(-4.94, 0, Z); dr.rotation.y = Math.PI / 2; const lt = new T3.Mesh(new T3.PlaneGeometry(1.15, 2.25), M.lamp); lt.position.set(0, 1.125, -.045); dr.add(lt); g.add(dr);
    run(function* () { while (here()) { const p = me.p; for (const [x, z, w, d] of [[0, -7.6, 1.45, .80], [him.position.x, him.position.z, .62, .62]]) { const a = p.x - x, b = p.z - z; if (Math.abs(a) < w && Math.abs(b) < d) { if (w - Math.abs(a) < d - Math.abs(b)) p.x = x + Math.sign(a || 1) * w; else p.z = z + Math.sign(b || 1) * d; } } yield 0; } });
    // the telling
    yield .8; for (const id of ['a', 'b', 'c', 'd']) if (!hits_) yield* K.say('ch39' + id, .5); yield K.wait(24, () => hits_); if (!hits_) { yield* K.say('ch39q', .1); if (!hits_) { said[5] = 1; set(5); yield 1; } }
    if (G.L && hits_ < 1) G.L.appleNow = n; const t39 = G.T; // however long one goes on pressing, he closes the book within the minute
    for (;;) { yield () => !K.busy() && (G.T - last > 5.2 || G.T - t39 > 45); if (n !== 4) break; if (!said.v1) { said.v1 = 1; const h = hits_; yield* K.say('ch39v1'); yield K.wait(5.5, () => hits_ !== h); if (hits_ !== h && G.T - t39 < 45) continue; } break; }
    over = true; const turn = (o, b, d) => { const a = o.rotation.y; return tween(d, k => { o.rotation.y = a + (b - a) * k; }); };
    if (n === 4) { // nobody left to disagree with: he is a chair and always was
      const fall = (o, y, rz, d) => { const p = o.position.clone(), r = o.rotation.z; return tween(d, k => { o.position.y = p.y + (y - p.y) * k; o.rotation.z = r + (rz - r) * k; }, q => q * q); };
      yield .4; yield tween(1.5, k => { him.rotation.x = .16 * Math.sin(k * Math.PI); }); yield .9; yield* K.say('ch39v4', .3); // he nods: they are of one mind, and the story is in trouble
      yield fall(hat, .10, 1.45, .42); FX.bump(); hat.position.x = .5; yield fall(card, .02, 1.57, .34); FX.tick(); yield .25; const s0 = coat.scale.clone(); yield tween(.55, k => { coat.scale.set(s0.x * (1 + .35 * k), 1 - .93 * k, s0.z * (1 + .35 * k)); }, q => q * q); FX.thud(); yield 2.2; yield* K.say('ch39v2', .4); FX.creak(); yield turn(him, him.rotation.y + Math.PI * .92, 2.6); yield .5; yield* K.say('ch39v3', 1.4); if (G.L) G.L.four = 1; if (G.mood) G.mood.note('ch39_four'); yield* K.home('ch39k'); return; }
    yield* K.say('ch39w1', .5); FX.creak(); yield turn(card, card.rotation.y + Math.PI * 2, 2.8); K.tone(196, .8, .16); yield 1.5; yield* K.say('ch39w2', .4); FX.creak(); dr.open(-1.75, .8); yield 1.0; yield tween(2.6, k => { him.position.x = X + (-5.9 - X) * k; him.rotation.z = .02 * Math.sin(k * 40); }); yield .3; yield tween(.45, k => { dr.leaf.rotation.y = -1.75 * (1 - k); }, q => q * q); FX.slam(.5); him.visible = false; yield .9; yield* K.say('ch39w3', .8);
    for (const x of [-.16, .16, .62, .94]) { apple(X + x - .4, .078, Z + .1 * Math.sin(x * 9), 1.4, 0); FX.tick(); yield x === .16 ? 1.1 : .28; } yield .5; yield* K.say('ch39w4', 1.8); if (G.L) { G.L.apples = n; G.L.spilt = G.L.paid = 0; } yield* K.home('ch39h'); } },
];
// a chapter still being written stays out of the corridor; ?draft lets it in
window.CHAPTERS = window.CHAPTERS.filter(c => !c.draft || /draft/.test(location.search));

// What one does in one place comes out in another. Nothing here announces itself: G.L remembers, the places read it.
//   apples  what the sum came to when he left chapter 39      four  the card that says 4 was left lying there
//   cat     how tall the captain got (0..4)                   moonOut  the moon has rolled into the earlier chapters
// hall() pages(plates) room() are called when those places are built; paper() is the part that was never written, margin() what is outside of it
window.LOOSE = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, X } = K, V3 = T3.Vector3, L = G.L = { apples: 0, four: 0, cat: 0 }, $ = s => document.querySelector(s), R = Math.random, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = x => x * x * (3 - 2 * x);
  const HX = 6, red = new T3.MeshStandardMaterial({ color: 0xb3382a, roughness: .38 }), stem = new T3.MeshStandardMaterial({ color: 0x4d3a28, roughness: .9 }), white = new T3.MeshBasicMaterial({ color: 0xfbfaf5 });
  const wait_ = {}, talk = (id, gap = .3) => { if (G.once[id] || wait_[id] && wait_[id].w === X.W && wait_[id].t > G.T - 60) return; const w_ = X.W, st = G.stage; wait_[id] = { w: w_, t: G.T }; run(function* () { while (busy()) yield 0; if (wait_[id] && wait_[id].w === w_) delete wait_[id]; if (G.stage !== st || X.W !== w_) return; G.once[id] = 1; yield* say(id, gap); }); }; // a line that never got said is still owed
  const apple = () => { const a = new T3.Group(), b = new T3.Mesh(new T3.SphereGeometry(.085, 18, 12), red), s = new T3.Mesh(new T3.CylinderGeometry(.006, .008, .06, 6), stem); b.scale.y = .9; b.castShadow = true; s.position.y = .095; s.rotation.z = .3; a.add(b, s); return a; };
  const moonBall = () => { const m = new T3.Mesh(new T3.SphereGeometry(.34, 32, 24), M.moon); m.castShadow = m.receiveShadow = true; return m; };
  const card = () => { const g = new T3.Group(); box(.022, .5, .022, M.frame, 0, .25, 0, g); box(.36, .30, .02, M.white, 0, .60, 0, g); for (const s of [1, -1]) { const l = label([['4', .54, .84, '#2b2927', 700]], .34, .28, { bg: '#f6f3ea' }); l.position.set(0, .60, s * .012); if (s < 0) l.rotation.y = Math.PI; g.add(l); } g.leaf = new T3.Group(); return g; };
  // ---- things that roll
  let B = [], T = null; const moon = () => B.find(b => b.moon);
  const ball = (o, r, x, z, q = {}) => { const b = { o, r, x, z, y: r, vx: 0, vy: 0, vz: 0, f: .9, push: 1.7, b: .35, ...q }; o.position.set(x, b.y, z); X.W.add(o); B.push(b); return b; };
  const ax_ = new V3(), roll = (b, dt) => { const v = Math.hypot(b.vx, b.vz); if (v > .01) b.o.rotateOnWorldAxis(ax_.set(b.vz / v, 0, -b.vx / v), v * dt / b.r); };
  function step(dt) { if (L.mtScale && L.mtScale < 1) { dt *= L.mtScale; L._mtStepHook = 1; } const H = X.H, m = moon(); for (const b of [...B]) {
    if (b.orbit) { if (!m) { b.orbit = 0; continue; } b.a += dt * b.w; const d = b.R, tx = m.x + Math.cos(b.a) * d, tz = m.z + Math.sin(b.a) * d, ty = Math.max(.1, m.y + .10 + Math.sin(b.a + b.ph) * b.tilt), k = Math.min(1, dt * 6); b.x += (tx - b.x) * k; b.z += (tz - b.z) * k; b.y += (ty - b.y) * k; b.o.position.set(b.x, b.y, b.z); b.o.rotation.y += dt * 2; continue; }
    b.vy -= 13 * dt; b.y += b.vy * dt; if (b.y < b.r) { b.y = b.r; if (b.vy < -1.2) { b.moon ? FX.bump() : FX.tick(); b.vy *= -b.b; } else b.vy = 0; }
    const k = Math.exp(-b.f * dt); b.vx *= k; b.vz *= k; if (Math.hypot(b.vx, b.vz) < .03) b.vx = b.vz = 0;
    const dx = b.x - me.p.x, dz = b.z - me.p.z, d = Math.hypot(dx, dz); if (d < b.r + .36 && d > .001 && me.p.y < .9) { const nx = dx / d, nz = dz / d, vp = me.v.x * nx + me.v.z * nz, vb = b.vx * nx + b.vz * nz; if (vp > .2 && vb < vp * b.push) { const j = vp * b.push - vb; b.vx += nx * j; b.vz += nz * j; if (b.moon) { if (G.T - (b.kick || -9) > .5) FX.bump(); talk('e2'); } else FX.tick(); b.kick = G.T; } b.x = me.p.x + nx * (b.r + .36); b.z = me.p.z + nz * (b.r + .36); }
    if (b.moon && H.back && b.vz > 1.2) b.vx += (-b.x * 2.2 - b.vx * 1.4) * dt * 1.6; // it has always leaned a little towards what is behind him
    b.x += b.vx * dt; b.z += b.vz * dt;
    if (H.solid) { const w = HX - .05 - b.r, e = H.Ln; if (Math.abs(b.x) > w && b.z > -e) { b.x = Math.sign(b.x) * w; if (Math.abs(b.vx) > .8) (b.moon ? FX.bump : FX.tick)(); b.vx *= -.5; } if (b.z > 4.9 - b.r) { if (H.back && Math.abs(b.x) < .85 && b.vz > 0 && b.moon) { away_(b); continue; } b.z = 4.9 - b.r; b.vz *= -.5; } if (b.z < -e + b.r + .1 && !(H.doorOpen && Math.abs(b.x) < .5)) { if (b.z > -e - .4) { b.z = -e + b.r + .1; b.vz *= -.5; } } if (b.z < -e - 5.9) { b.z = -e - 5.9; b.vz *= -.5; } if (H.board) { const q = H.board.position, x = b.x - q.x, z = b.z - q.z, l = Math.hypot(x, z); if (l < .75 + b.r && l > .01) { b.x = q.x + x / l * (.75 + b.r); b.z = q.z + z / l * (.75 + b.r); const v = b.vx * x / l + b.vz * z / l; if (v < 0) { b.vx -= 1.6 * v * x / l; b.vz -= 1.6 * v * z / l; } } } }
    if (m && !b.moon && Math.hypot(m.x - b.x, m.z - b.z) < 2.3 && G.T - (b.free || -9) > 1.5) { const i = B.filter(q => q.orbit).length; if (i < 14) { b.orbit = 1; b.a = Math.atan2(b.z - m.z, b.x - m.x); b.R = .62 + (i % 7) * .17; b.w = 2.6 / Math.sqrt(b.R) * (i % 5 === 4 ? -1 : 1); b.tilt = .10 + .05 * (i % 4); b.ph = i * 1.9; tone(420 + i * 45, .3, .06); if (i >= 1) talk('e3'); } }
    roll(b, dt); b.o.position.set(b.x, b.y, b.z); if (T) T.touch(b); } }
  const loop = f => run(function* () { let t = G.T; for (;;) { yield 0; const dt = Math.min(.05, G.T - t); t = G.T; if (dt > 0) { step(dt); f && f(dt); } } });
  function away_(b) { const d = X.H.back; L.moonOut = 1; L.ring = B.filter(q => q.orbit).length; for (const q of B.filter(q => q.orbit)) X.W.remove(q.o); B = B.filter(q => q !== b && !q.orbit); X.W.remove(b.o); FX.slam(.7); me.shake = .05; const a = d.leaf.rotation.y; tween(.5, k => { d.leaf.rotation.y = lerp(a, -1.85, k); }); run(function* () { yield .9; FX.bump(); yield 1.1; tone(80, .5, .12); yield .3; talk('e6'); }); }
  // ---- the captain, or as much of him as fits
  function tail() { const N = 46, S = 14, len = 8.7, base = [-6.05, -13], tex = (() => { const c = L.coat === 1 ? ['#3a3734', '#2b2927'] : L.coat === 2 ? ['#e9e2d4', '#d6cbb7'] : ['#c98a4b', '#9c5f2c']; return X.canvasTex(64, 1024, (g, w, h) => { g.fillStyle = c[0]; g.fillRect(0, 0, w, h); for (let i = 0; i < 13; i++) { g.fillStyle = c[1]; g.fillRect(0, i * 80 + 14, w, 30); } for (let i = 0; i < 5200; i++) { g.fillStyle = R() < .5 ? 'rgba(255,240,215,.16)' : 'rgba(50,26,8,.18)'; g.fillRect(R() * w, R() * h, 1, 5 + R() * 13); } }); })();
    const fuzz = X.canvasTex(256, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 9500; i++) g.fillRect(R() * w, R() * h, 1.6, 3.4); }); fuzz.wrapS = fuzz.wrapT = T3.RepeatWrapping; fuzz.repeat.set(2, 3);
    const g = new T3.Group(), sh = [], P = [], idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j; idx.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2); }
    for (let k = 0; k < 9; k++) { const q = new T3.BufferGeometry(), uv = new Float32Array((N + 1) * (S + 1) * 2); for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) uv.set([j / S, i / N], (i * (S + 1) + j) * 2); q.setAttribute('position', new T3.BufferAttribute(new Float32Array((N + 1) * (S + 1) * 3), 3)); q.setAttribute('normal', new T3.BufferAttribute(new Float32Array((N + 1) * (S + 1) * 3), 3)); q.setAttribute('uv', new T3.BufferAttribute(uv, 2)); q.setIndex(idx); const m = new T3.MeshStandardMaterial({ map: tex, roughness: 1, side: T3.DoubleSide, ...(k ? { alphaMap: fuzz, alphaTest: .25 + k * .055 } : {}) }); const o = new T3.Mesh(q, m); o.frustumCulled = false; o.castShadow = !k; o.receiveShadow = true; g.add(o); sh.push(o); }
    const hole = new T3.Mesh(new T3.CircleGeometry(.62, 26), new T3.MeshBasicMaterial({ color: 0x17130f })); hole.rotation.y = Math.PI / 2; hole.position.set(-5.985, .52, -13); hole.scale.y = .92; g.add(hole); X.W.add(g);
    const th = { a: 0, b: 0, t: 0 }; let q0 = 0; const ang = [], hist = [];
    const set = now => { hist.unshift([now, th.a]); while (hist.length > 200) hist.pop(); let x = base[0], z = base[1], y = .5; P.length = 0; for (let i = 0; i <= N; i++) { const s = i / N, back = now - s * .16; let h = hist[hist.length - 1][1]; for (const e of hist) if (e[0] <= back) { h = e[1]; break; } h += .10 * Math.sin(s * 5 + now * .9) * (.3 + s) + (s > .8 ? (s - .8) * 3.2 * Math.sin(now * .7) : 0); P.push([x, y, z, h]); const d = len / N; x += Math.cos(h) * d; z += Math.sin(h) * d; const r = rad(s); y = lerp(.52, r + .02 + th.b * s * 1.2, Math.min(1, s * 6)); }
      sh.forEach((o, k) => { const p = o.geometry.attributes.position.array, n = o.geometry.attributes.normal.array; for (let i = 0; i <= N; i++) { const [px, py, pz, h] = P[i], r = rad(i / N) + k * .013, c = Math.cos(h), s_ = Math.sin(h); for (let j = 0; j <= S; j++) { const a = j / S * 6.2832, u = Math.cos(a), v = Math.sin(a), e = (i * (S + 1) + j) * 3; const nx = -s_ * u, nz = c * u; p[e] = px + nx * r; p[e + 1] = py + v * r - k * k * .0006; p[e + 2] = pz + nz * r; n[e] = nx; n[e + 1] = v; n[e + 2] = nz; } } o.geometry.attributes.position.needsUpdate = o.geometry.attributes.normal.needsUpdate = true; }); }, rad = s => s > .97 ? .30 * Math.sqrt(Math.max(.02, (1 - s) / .03)) : .30 + .07 * Math.sin(s * 2.6);
    const near = (x, z, r) => P.some(q => Math.hypot(q[0] - x, q[2] - z) < r); let st = 0; set(0);
    const flick = () => { if (st) return; st = 1; run(function* () { yield tween(.30, k => { th.a = -.34 * k; th.b = .5 * k; }); FX.rise(); X.noise && X.noise(500, .5, .5, 'bandpass', 1500); yield tween(.42, k => { th.a = -.34 + 1.95 * k; }, x => x * x); st = 2; yield tween(1.4, k => { th.a = 1.61 - .16 * k; th.b = .5 * (1 - k); }); }); };
    return { tick(dt) { set(G.T); if (!st && near(me.p.x, me.p.z, .78)) { flick(); } if (st === 1 && near(me.p.x, me.p.z, .8) && !this.hit && th.a > .1) { this.hit = 1; me.v.z += 7; me.shake = .22; FX.thud(); } }, touch(b) { if (!near(b.x, b.z, b.r + .42)) return; if (!st) { flick(); return; } if (st === 1 && th.a > 0 && G.T - (b.free || -9) > .8) { b.free = G.T; if (b.moon) { const l = Math.hypot(b.x, 4.9 - b.z); b.vx = -b.x / l * 11.5; b.vz = (4.9 - b.z) / l * 11.5; b.vy = 2.6; b.f = .16; FX.thud(); run(function* () { yield 1.0; talk('e5'); }); } else { b.vx = (R() - .3) * 7; b.vz = 5 + R() * 7; b.vy = 2 + R() * 3; } } else if (st === 2) { b.x += .06; } }, flick }; }
  // ---- he said he was one chair short. Seen from above; what cannot go any further takes the wall along
  function* chairs() { L.packed = 1; const W = X.W, C_ = 1.2, nx = 7, nz = 6, hx = nx * C_ / 2, hz = nz * C_ / 2, st = G.L.push = { in: 0, moves: 0, open: 0 }; const fl = K.tile(box(nx * C_, .1, nz * C_, M.floor, 0, -.05, 0, W), nx * C_, nz * C_); fl.castShadow = false; for (let i = 1; i < nx; i++) box(.02, .004, nz * C_, M.trim, i * C_ - hx, .002, 0, W).castShadow = false; for (let i = 1; i < nz; i++) box(nx * C_, .004, .02, M.trim, 0, .002, i * C_ - hz, W).castShadow = false; const out = new T3.Mesh(new T3.PlaneGeometry(90, 90), new T3.MeshStandardMaterial({ color: 0xcfcabd, roughness: 1 })); out.rotation.x = -Math.PI / 2; out.position.y = -.12; out.receiveShadow = true; W.add(out);
    const seg = {}, wall = (i, j, dx, dz) => { const g = new T3.Group(); g.position.set((i + .5) * C_ - hx, 0, (j + .5) * C_ - hz); const b = new T3.Group(); g.add(b); box(dx ? .16 : C_ + .01, 1.7, dz ? .16 : C_ + .01, M.wall, dx * (C_ / 2 + .08), .85, dz * (C_ / 2 + .08), b); box(dx ? .05 : C_, .12, dz ? .05 : C_, M.trim, dx * (C_ / 2 - .02), .06, dz * (C_ / 2 - .02), b); W.add(g); seg[[i, j, dx, dz]] = { g, b, i, j, dx, dz, in: 0 }; }; for (let i = 0; i < nx; i++) { wall(i, 0, 0, -1); wall(i, nz - 1, 0, 1); } for (let j = 0; j < nz; j++) { wall(0, j, -1, 0); wall(nx - 1, j, 1, 0); }
    const px = i => (i + .5) * C_ - hx, pz = j => (j + .5) * C_ - hz, CH = []; const at = (i, j) => CH.find(c => c.i === i && c.j === j && !c.gone); me.p.set(0, 0, .6); me.yaw = me.pitch = 0; const ceil = box(nx * C_, .1, nz * C_, M.panel, 0, 3.6, 0, W); ceil.castShadow = false; for (const [w_, d_, x, z] of [[nx * C_, .1, 0, -hz - .1], [nx * C_, .1, 0, hz + .1], [.1, nz * C_, -hx - .1, 0], [.1, nz * C_, hx + .1, 0]]) { const u = box(w_, 1.9, d_, M.wall, x, 2.65, z, W); u.castShadow = false; (st.up = st.up || []).push(u); }
    yield .9; for (const [i, j] of [[1, 1], [3, 1], [5, 1], [2, 3], [5, 3], [1, 4]]) { const c = { o: chair(), i, j, x: px(i), z: pz(j), t: 0 }; c.o.rotation.y = R() * .5 - .25 + (R() < .3 ? Math.PI : 0); c.o.position.set(c.x, 4, c.z); W.add(c.o); CH.push(c); tween(.42, k => { c.o.position.y = 3.4 * (1 - k); }, X.bounce, () => { FX.bump(); me.shake = .04; }); yield .16 + R() * .2; } run(say('pk1')); yield .7;
    const dot = new T3.Mesh(new T3.CircleGeometry(.23, 32), new T3.MeshBasicMaterial({ color: 0xffffff })), sh = new T3.Mesh(new T3.CircleGeometry(.29, 32), new T3.MeshBasicMaterial({ color: 0x2b2a28, transparent: true, opacity: .7, depthWrite: false })); dot.rotation.x = sh.rotation.x = -Math.PI / 2; dot.position.y = .06; const pan = [0, 0, 0]; W.add(dot, sh); let k_ = 0; const A0 = X.cam.position.clone(), Q0 = X.cam.quaternion.clone(), ob = new T3.PerspectiveCamera(); X.lens(() => { const f = Math.max(1, 1.42 / X.cam.aspect); ob.position.set(pan[0] * 2.6, (10.6 + 1.6 * pan[2]) * f, (3.6 + .5 * pan[2]) * f + pan[1] * 2.6); ob.lookAt(pan[0] * 2.6, 0, .25 + pan[1] * 2.6); X.cam.position.lerpVectors(A0, ob.position, k_); X.cam.quaternion.slerpQuaternions(Q0, ob.quaternion, k_); }); ceil.visible = false; for (const u of st.up) u.visible = false; me.on = false; FX.rise(); yield tween(1.5, k => { k_ = k; }); me.on = true;
    const H_ = .50, rr = .30; let wait0 = G.T, T0 = G.T, jumps = G.jumps, fallen = null, over = false; const slide = (c, dx, dz) => { c.i += dx; c.j += dz; c.busy = 1; const x0 = c.x, z0 = c.z; st.moves++; if (X.noise) X.noise(420, .22, .3, 'bandpass'); tween(.20, k => { c.x = lerp(x0, px(c.i), k); c.z = lerp(z0, pz(c.j), k); c.o.position.set(c.x, 0, c.z); }, ease, () => { c.busy = 0; }); if (st.moves === 22 && !st.in) talk('pk10'); if (st.moves === 1) run(function* () { yield .3; talk('pk2'); }); };
    const push = (c, dx, dz) => { const i = c.i + dx, j = c.j + dz; if (i >= 0 && j >= 0 && i < nx && j < nz) { const o = at(i, j); if (!o) { if (c.t > .10) slide(c, dx, dz); } else if (c.t > .75) { o.t = c.t; push(o, dx, dz); if (!at(i, j)) { slide(c, dx, dz); talk('pk9'); } } return; } const s = seg[[c.i, c.j, dx, dz]]; if (!s || s.in || c.t < .55 || c.busy) return 0; s.in = 1; c.gone = 1; c.busy = 1; st.in++; const n = st.in, x0 = c.x, z0 = c.z; FX.creak(); if (X.noise) X.noise(180, .9, .7); me.shake = .06; for (const q of [-1, 1]) { const w = box(dx ? C_ : .1, 1.7, dz ? C_ : .1, M.wall, dx ? dx * C_ : q * C_ / 2, .85, dz ? dz * C_ : q * C_ / 2, s.g); w.castShadow = false; } box(C_, .1, C_, M.floor, dx * C_, -.05, dz * C_, s.g).castShadow = false; tween(.9, k => { s.b.position.set(dx * C_ * k, 0, dz * C_ * k); c.x = x0 + dx * C_ * k; c.z = z0 + dz * C_ * k; c.o.position.set(c.x, 0, c.z); }); run(function* () { yield .9; if (n === 1) talk('pk5'); else if (n === 2) { hush(); talk('pk6'); yield 2.0; fall([dx, dz]); } }); };
    const fall = ([dx, dz]) => { if (fallen) return; fallen = [dx, dz]; tween(1.8, k => { k = k * k * (3 - 2 * k); pan[0] = dx * k; pan[1] = dz * k; pan[2] = k; }); const L_ = Object.values(seg).filter(s => s.dx === dx && s.dz === dz); L_.forEach((s, i) => { run(function* () { yield i * .09; const g = s.g, x0 = g.position.x, z0 = g.position.z; tween(.7, k => { g.rotation.x = dz * k * 1.5; g.rotation.z = -dx * k * 1.5; g.position.set(x0 + dx * .8 * k, -.1 * k, z0 + dz * .8 * k); }, x => x * x, () => { FX.slam(.35); me.shake = .07; }); }); }); for (const c of CH) if (c.gone) { const x0 = c.x, z0 = c.z; tween(1.0, k => { c.o.position.set(x0 + dx * 1.2 * k, .4 * Math.sin(k * 3.1), z0 + dz * 1.2 * k); c.o.rotation.x = dz * 1.5 * k; c.o.rotation.z = -dx * 1.5 * k; }); } const D = door(1.15, 2.25, 'THE END'); D.position.set(dx * (hx + 4.4), 0, dz * (hz + 4.0)); D.rotation.y = dx ? -dx * Math.PI / 2 : dz > 0 ? Math.PI : 0; D.scale.setScalar(.01); W.add(D); st.D = D; run(function* () { yield 1.3; FX.pop(); tween(.6, k => D.scale.setScalar(Math.max(.01, k)), X.back); talk('pk7'); yield 1.0; yield D.open(); }); };
    X.clamp((p) => { for (const c of CH) { if (c.gone && fallen) continue; const dx = p.x - c.x, dz = p.z - c.z, ox = H_ + rr - Math.abs(dx), oz = H_ + rr - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) p.x = c.x + Math.sign(dx || 1) * (H_ + rr); else p.z = c.z + Math.sign(dz || 1) * (H_ + rr); c.hit = ox < oz ? [-Math.sign(dx || 1), 0] : [0, -Math.sign(dz || 1)]; } } const f = fallen || [0, 0], m = 5.6; p.x = clamp(p.x, -hx + rr - (f[0] < 0 ? m : 0), hx - rr + (f[0] > 0 ? m : 0)); p.z = clamp(p.z, -hz + rr - (f[1] < 0 ? m : 0), hz - rr + (f[1] > 0 ? m : 0)); return null; });
    let t = G.T; for (;;) { yield 0; const dt = Math.min(.05, G.T - t); t = G.T; me.yaw = 0; me.pitch = 0; const k = G.key, a = X.stick(), ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + a[0], iz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + a[1]; for (const c of CH) { if (c.hit && !c.busy && !c.gone && (c.hit[0] ? ix * c.hit[0] : iz * c.hit[1]) > .4) { c.t += dt; push(c, c.hit[0], c.hit[1]); if (c.busy) c.t = 0; } else c.t = 0; c.hit = null; } if (Math.hypot(ix, iz) > .2) wait0 = G.T; if (!fallen && st.in < 2 && (G.T - T0 > 45 || G.T - wait0 > 34)) { hush(); talk('pk6'); run(function* () { yield 1.6; fall([1, 0]); }); T0 = 1e9; wait0 = G.T; } if (G.jumps > jumps) { jumps = G.jumps; talk('pk3'); } if (G.T - wait0 > 8 && !busy()) talk('pk4'); if (G.T - wait0 > 24 && st.moves > 0 && !G.once.pk3 && !busy()) talk('pk3'); dot.position.x = sh.position.x = me.p.x; dot.position.z = sh.position.z = me.p.z; sh.position.y = .02; if (st.D && !st.dT) st.dT = G.T; if (st.D && (Math.hypot(me.p.x - st.D.position.x, me.p.z - st.D.position.z) < .9 || G.T - st.dT > 32)) { X.lens(null); yield* K.onward('chairs', 0); return; } } }
  // ---- so much praise that one cannot get out of the room
  function* praise() { const H = X.H, g = X.H.room, z = X.H.rz - 5.72, W = X.W, st = G.L.wall = { left: 0, w: 1.5, miss: 0 }; L.praised = 1; const dot = document.querySelector('#dot'); dot.style.display = 'none'; if (H.quest) H.quest.visible = false; for (const s of X.H.stars) { X.unhit(s); } X.H.stars.done = true; me.on = false; me.look = { yaw: 0, pitch: .02, t: .8 }; const p0 = me.p.clone(); yield tween(.9, k => { me.p.x = lerp(p0.x, 0, k); me.p.z = lerp(p0.z, X.H.rz - 1.25, k); }); H.solid = false; X.clamp(null); const S = []; for (const s of X.H.stars) { s.position.y = 3.02; s.material = M.star; }
    const black = X.star(.245).geometry; const cols = 8, rows = 4, all = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const four = L.four && r === 2 && c === 4, o = four ? (() => { const q = new T3.Group(); box(.58, .40, .10, M.dim, 0, 0, 0, q); const l = label([['4', .54, .86, '#2b2927', 700]], .5, .34, { bg: '#8f8b83' }); l.position.z = .056; q.add(l); return q; })() : new T3.Mesh(black, M.star); const x = (c - (cols - 1) / 2) * .80, y = 1.52 + r * .50; o.position.set(x, y, z); o.scale.setScalar(.01); o.castShadow = true; W.add(o); S.push({ o, x, y, r: .29, four }); } for (const s of X.H.stars) s.visible = false; for (const q of S) { tween(.35, k => q.o.scale.setScalar(Math.max(.01, k)), X.back); FX.tick(); yield .035; } st.left = S.filter(q => !q.four).length; const total = st.left; FX.ding(); run(say('br1'));
    const pl = new T3.Group(), face = () => { while (pl.children.length) { const o = pl.children[0]; pl.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== M.dim) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } } box(st.w, .24, .10, M.dim, 0, 0, 0, pl); const l = label([['很多  MANY', .53, .74, C.ink, 700]], Math.min(st.w * .94, 1.5), .21, { bg: '#ece9e2' }); l.position.z = .056; pl.add(l); }; face(); pl.position.set(0, .42, z + .02); W.add(pl); FX.thud(); const b = { o: apple(), x: 0, y: .62, vx: 0, vy: 0, on: 0 }; b.o.scale.setScalar(1.35); W.add(b.o); let x = 0, idle = 0, t = G.T, jl = 0, open = 0; const widen = (w, id) => { const w0 = st.w; tween(.5, k => { st.w = lerp(w0, w, k); face(); }, X.back); FX.creak(); talk(id); }; const fire = () => { if (b.on) return; b.on = 1; b.vx = (R() < .5 ? -1 : 1) * 1.3; b.vy = 3.5; FX.pop(); }; X.hit(g, 9, fire); me.free = 1; const J = X.jump; yield .8;
    for (;;) { yield 0; const dt = Math.min(.03, G.T - t); t = G.T; const k = G.key, a = X.stick(), ix = clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + a[0], -1, 1), lim = Math.max(0, 3.3 - st.w / 2); x = clamp(x + ix * 5.2 * dt, -lim, lim); pl.position.x = x; me.yaw = me.pitch = 0; me.p.x = x * .22; if (J()) fire(); idle = ix ? 0 : idle + dt; if (!b.on) { b.x = x; b.y = .42 + .10 + .115; if (idle > 5 && G.once.br1 !== 0) talk('br9'); if (idle > 11) fire(); } else { const sp = 3.7 + 1.1 * (1 - st.left / total); const l = Math.hypot(b.vx, b.vy); b.vx *= sp / l; b.vy *= sp / l; if (Math.abs(b.vy) < 1.1) b.vy = 1.1 * Math.sign(b.vy || 1); b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.x) > 3.2) { b.x = 3.2 * Math.sign(b.x); b.vx *= -1; FX.tick(); } if (b.y > 3.24) { b.y = 3.24; b.vy = -Math.abs(b.vy); FX.tick(); } if (b.vy < 0 && b.y < .64 && b.y > .36 && Math.abs(b.x - x) < st.w / 2 + .1) { b.vy = Math.abs(b.vy); b.vx = (b.x - x) / (st.w / 2) * 2.9 * Math.min(1, 2.4 / st.w) + (R() - .5) * .5; b.y = .64; FX.bump(); } if (b.y < .10) { b.y = .10; b.vy = Math.abs(b.vy); st.miss++; st.run = 0; FX.bump(); widen(Math.min(6.5, st.w * 1.45), st.miss > 2 ? 'br4' : 'br3'); }
          for (const q of S) if (!q.dead && Math.hypot(b.x - q.x, b.y - q.y) < q.r + .10) { const nx = b.x - q.x, ny = b.y - q.y; if (Math.abs(nx) > Math.abs(ny)) b.vx = Math.abs(b.vx) * Math.sign(nx); else b.vy = Math.abs(b.vy) * Math.sign(ny || -1); if (q.four) { FX.thud(); talk('br5'); tween(.3, e => { q.o.rotation.z = .12 * Math.sin(e * 19) * (1 - e); }); } else { q.dead = 1; st.left--; tone(660 + (total - st.left) * 22, .5, .12); const o = q.o; tween(.7, e => { o.position.y = q.y - 3.2 * e * e; o.position.z = z + 1.0 * e; o.rotation.z = e * 4; o.scale.setScalar(1 - .6 * e); }, e => e, () => W.remove(o)); st.run = (st.run || 0) + 1; if (st.run === 11) talk('br10'); if (total - st.left === 1) talk('br2'); if (st.left === Math.round(total / 2)) talk('br6'); } break; }
          if (idle > 5 && st.left < total * .7 && st.w < 6.4) talk('br11'); if (idle > 10 && st.w < 6.4) { idle = 0; widen(6.5, 'br4'); } } b.o.position.set(b.x, b.y, z); st.b = b; st.x = x; b.o.rotation.z -= b.vx * dt * 5; if (st.left <= total * .22 || G.T - (st.t0 = st.t0 || G.T) > 95) break; }
    FX.slam(1); me.shake = .14; for (const q of S) if (!q.dead) { const o = q.o, d = R() * .5; run(function* () { yield d; tween(.7, e => { o.position.y = Math.max(.1, q.y - 3.2 * e * e); o.position.z = z + 1.3 * e; o.rotation.z = e * 5; }, e => e, FX.tick); }); } const bk = g.children.filter(o => o.position.z < -6.0 && o.isMesh); for (const o of bk) { const y0 = o.position.y, z0 = o.position.z; tween(1.0, e => { o.rotation.x = -e * 1.5; o.position.y = lerp(y0, .1, e); o.position.z = z0 - 1.6 * e; }, e => e * e, () => FX.slam(.5)); } W.remove(b.o); tween(.8, e => { pl.position.y = .42 - .32 * e; pl.rotation.x = -1.4 * e; }); const D = door(1.15, 2.25, 'THE END'); D.position.set(0, 0, X.H.rz - 8.8); const f2 = box(9, .1, 7, M.path, 0, -.06, X.H.rz - 9.5, W); f2.castShadow = false; W.add(D); yield 1.4; talk('br7'); D.open(); X.clamp(p => { p.x = clamp(p.x, -2.9, 2.9); p.z = clamp(p.z, X.H.rz - 9.2, X.H.rz - .9); return null; }); me.on = true; dot.style.display = ''; L.dust = 1; const tD = G.T; yield () => me.p.z < D.position.z + .8 && Math.abs(me.p.x) < 1 || G.T - tD > 32; G.last = 'path'; run(K.onward('praise', 0)); }
  function dust() { const g = X.star(.055).geometry, D = []; let foot = me.p.clone(), said = 0; run(function* () { yield 4.5; talk('br8'); }); return () => { if (Math.hypot(me.p.x - foot.x, me.p.z - foot.z) > .62 && !me.air) { foot = me.p.clone(); for (let i = 0; i < 2; i++) { const o = new T3.Mesh(g, M.star); o.rotation.x = -Math.PI / 2; o.position.set(me.p.x + (R() - .5) * .35, .05, me.p.z + (R() - .5) * .3); o.rotation.z = R() * 6; X.W.add(o); D.push(o); } if (D.length > 90) for (const o of D.splice(0, 2)) X.W.remove(o); tone(2200 + R() * 900, .22, .025); } }; }
  // ---- the last corridor
  const follow = far => { if (!L.four) return; const d = card(); d.position.set(far ? -1.0 : .5, 0, far ? -6.4 : me.p.z + 1.6); X.W.add(d); const f = { d, h: .7, ph: 0, px: 0 }; if (L.met) { (me.follow = me.follow || []).push(f); return; } run(function* () { yield () => Math.hypot(me.p.x - d.position.x, me.p.z - d.position.z) < 2.2; yield () => Math.hypot(me.p.x - d.position.x, me.p.z - d.position.z) > 2.4; L.met = 1; FX.tick(); (me.follow = me.follow || []).push(f); yield 1.6; talk('e7'); }); };
  function hall() { B = []; T = null; if (G.seen.jump && !L.moonOut) ball(moonBall(), .34, .85, -9.6, { moon: 1, f: .30, push: 1.9, b: .3 }); if (L.cat >= 3 && !L.wagged) { T = tail(); run(function* () { yield () => me.p.z < -6.2; talk('e4'); }); }
    const du = L.dust ? dust() : null; loop(dt => { if (T) T.tick(dt); if (du) du(); }); if (L.packed) { const c = chair(); c.position.set(-5.86, .02, -7.2); c.rotation.y = Math.PI / 2 + .12; X.W.add(c); run(function* () { yield () => me.p.z < -3.4; talk('pk8'); }); } follow(true); const n = Math.min(22, L.apples - 4); if (n > 0) { if (L.spilt) for (let i = 0; i < n; i++) ball(apple(), .078, (R() - .5) * 9, 2 - R() * 17); else run(function* () { yield 3.2; L.spilt = 1; for (let i = 0; i < n; i++) { const b = ball(apple(), .078, (R() - .5) * .5, 4.75); b.vz = -(i ? 3.5 + R() * 5 : 3.1); b.vx = (R() - .5) * (i ? 2.6 : .3); b.f = .55; FX.tick(); yield i === 0 ? 2.4 : i === 1 ? 1.2 : .10 + R() * .16; } yield .6; if (G.stage === 'hall') talk('e1'); }); } }
  // ---- the room with the stars: the table wants its apple back
  function room() { if (G.nk > 2 && !L.praised && X.H.stars && (L.apples > 4 || G.seen.jump)) { run(function* () { const s = X.H.stars; yield () => me.p.z < X.H.rz - 1.0; yield 1.4; if (!s.done && G.stage === 'room' && !L.sulkRoomHold) yield* praise(); }); return; } if (!(L.apples < 0) || L.paid || !X.H.stars) return; const a = X.H.stars, g = X.H.room; run(function* () { const s = a[4]; yield () => me.p.z < X.H.rz - 1.2; yield 1.2; if (a.done || G.stage !== 'room' || L.sulkRoomHold) return; L.paid = 1; if (G.mood) G.mood.note('ledger', 'cut_star'); X.unhit(s); a.pop(); const p = s.position.clone(), h = new T3.Mesh(s.geometry, new T3.MeshBasicMaterial({ color: 0x17130f })); s.material = red; FX.creak(); yield tween(.8, k => { s.rotation.z = .3 * Math.sin(k * 25) * k; }); h.scale.z = .02; h.position.set(p.x, p.y, p.z - .03); g.add(h); FX.pop(); yield tween(.28, k => { s.position.z = p.z + .5 * k; s.scale.setScalar(1 - .72 * k); }); g.remove(s); const b = ball(apple(), .078, p.x, X.H.rz + p.z + .5, { y: p.y, vx: -1.6, vz: 2.6, f: .5, b: .55 }); yield 1.7; talk('e9'); }); }
  // ---- the corridor of earlier chapters, and the plates nobody has written behind
  let PL = []; const crack = (p, to) => { if (to <= p.k) return; const k0 = p.k; p.k = to; p.t = G.T; const l = p.l, r0 = l.rotation.z, y0 = l.position.y; FX.bump(); if (to < 3) { tween(.5, k => { l.rotation.z = lerp(r0, to === 1 ? -.13 : .62, k); if (to === 2) l.position.y = lerp(y0, y0 - .18, k); }, X.bounce); if (to === 1) talk('e11'); return; }
    const w = new T3.Group(); w.position.set(p.s * (HX - .02), 0, p.z); w.rotation.y = -p.s * Math.PI / 2; const q = new T3.Mesh(new T3.PlaneGeometry(1.5, 2.5), white); q.position.y = 1.25; w.add(q); const pen = X.canvasTex(300, 500, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(60,56,50,.75)'; g.lineWidth = 2.2; for (let i = 0; i < 3; i++) { g.beginPath(); const j = () => (R() - .5) * 5; g.moveTo(42 + j(), H); g.lineTo(42 + j(), 44 + j()); g.lineTo(W - 42 + j(), 44 + j()); g.lineTo(W - 42 + j(), H * .7 + j()); g.stroke(); } g.beginPath(); g.arc(W - 78, H * .55, 7, 0, 5); g.stroke(); }); const o = new T3.Mesh(new T3.PlaneGeometry(1.5, 2.5), new T3.MeshBasicMaterial({ map: pen, transparent: true })); o.position.set(0, 1.25, .004); w.add(o); const f = new T3.Mesh(new T3.PlaneGeometry(1.7, 1.9), new T3.MeshBasicMaterial({ color: 0xfffdf6, transparent: true, opacity: .32, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(0, .03, .98); w.add(f); X.W.add(w); p.hole = w; w.scale.y = .01; tween(.35, k => { w.scale.y = Math.max(.01, k); });
    tween(.55, k => { l.position.y = lerp(y0, .52, k); l.position.x = p.s * (HX - .012 - .55 * k); l.rotation.z = lerp(r0, r0 + .5, k); l.position.z = p.z + 1.25 * k; }, x => x * x, () => { FX.slam(.5); me.shake = Math.max(me.shake, .05); }); run(function* () { yield 1.3; talk('e12'); }); };
  function pages(plates) { B = []; T = null; PL = plates; let nb = G.bumps; const at = p => Math.abs(me.p.z - p.z) < 1.05 && p.s * me.p.x > HX - .75; for (const p of PL) { p.k = 0; X.hit(p.l, 3.2, () => crack(p, p.k + 1)); }
    loop(() => { if (G.bumps > nb) { nb = G.bumps; const p = PL.find(at); if (p && p.k < 3) crack(p, p.k + 1); } const p = PL.find(p => p.k === 3 && G.T - p.t > .8 && Math.abs(me.p.z - p.z) < .72 && p.s * me.p.x > HX - .55); if (p && G.stage === 'pages' && !G.L.in) { G.L.in = 1; run(paper()); } }); L.in = 0; follow(false);
    if (L.moonOut && !L.moonSpent && PL.length) run(function* () { yield 1.4; const p = PL[0], P0 = [.95, 4.4], P1 = [.1, p.z + 3], P2 = [p.s * 5.7, p.z], m = moonBall(), n = L.ring || 0, ring = [...Array(n)].map(() => { const a = apple(); X.W.add(a); return a; }); X.W.add(m); let o = P0; const rumble = G.T; yield tween(Math.max(2.2, (P0[1] - p.z) / 5.6), k => { const q = 1 - k, x = q * q * P0[0] + 2 * q * k * P1[0] + k * k * P2[0], z = q * q * P0[1] + 2 * q * k * P1[1] + k * k * P2[1], b = { o: m, r: .34, vx: x - o[0], vz: z - o[1] }; roll(b, 1); m.position.set(x, .34, z); o = [x, z]; ring.forEach((a, i) => { const t = G.T * 3 + i * 1.7, r = .62 + (i % 7) * .16; a.position.set(x + Math.cos(t) * r, .5 + .15 * Math.sin(t + i), z + Math.sin(t) * r); }); if (R() < .10) tone(58, .2, .10); }, x => x * (.55 + .45 * x)); L.moonSpent = 1; FX.slam(1.1); me.shake = .10; crack(p, 3); yield tween(.4, k => { m.position.x = p.s * (5.7 + 1.0 * k); m.scale.setScalar(1 - .5 * k); }); X.W.remove(m); for (const a of ring) { X.W.remove(a); const b = ball(apple(), .078, p.s * 5.2, p.z + (R() - .5), { y: .6, vx: -p.s * (1 + R() * 4), vz: (R() - .5) * 6, vy: 1 + R() * 2 }); } });
    if (G.seen.wall && !L.debris && PL.length) run(function* () { const t0 = G.T; yield () => G.T - t0 > 8 && !busy(); const p = PL.find(q => q.k < 2 && q.z < me.p.z - 1) || PL.find(q => q.k < 2) || PL[0]; L.debris = 1; const H = X.H, m4 = new T3.Matrix4(), pr = (x, z) => { H.cp.forEach((q, a) => { if (Math.hypot(q[0] - x, q[1] - z) < 1.5) { m4.makeTranslation(q[0], 900, q[1]); H.cm.setMatrixAt(a, m4); } }); H.lp.forEach((q, a) => { if (Math.hypot(q[0] - x, q[1] - z) < 1.6) { m4.makeTranslation(q[0], 900, q[1]); H.lm.setMatrixAt(a, m4); } }); H.cm.instanceMatrix.needsUpdate = H.lm.instanceMatrix.needsUpdate = true; }; const drop = (x, z, tilt, ry, hit) => { pr(x, z); const s = box(1.98, .16, 1.98, M.floor, x, 9, z, X.W); s.rotation.y = ry; return tween(.62, k => { s.position.y = lerp(9, .09 + Math.abs(tilt) * .85, k); s.rotation.z = tilt * k + (1 - k) * .9; }, q => q * q, () => { FX.slam(.8); me.shake = Math.max(me.shake, .12); hit && hit(); }); }; const s = p.s; drop(s * 3.4, p.z + 1.6, .10, .4); yield 1.5; drop(s * 4.7, p.z - .4, -s * .55, .1, () => crack(p, 2)); yield .5; drop(s * 3.6, p.z - 1.9, -.12, .9); yield .35; const st = X.star(.34); st.material = M.star; X.W.add(st); tween(.6, k => { st.position.set(s * 2.6, lerp(8, .06, k), p.z + .3); st.rotation.x = -Math.PI / 2 * k; }, q => q * q, () => FX.ding()); yield 1.1; talk('e10'); }); }
  // ---- the part that is not written. He writes it under one's feet; whoever hurries gets there first
  const INK = { zh: [['地板', '地木', '土'], ['墙', '土', '丶'], ['灯', '火', '丿'], ['窗户', '穴户', '穴'], ['门', '丨', '丶'], ['椅子', '木子', '木'], ['天花板', '天花', '大']], en: [['floor', 'flo', 'f'], ['wall', 'wal', 'w'], ['lamp', 'lam', 'l'], ['window', 'wind', 'wi'], ['door', 'doo', 'd'], ['chair', 'chai', 'ch'], ['ceiling', 'ceili', 'c']] };
  const word = (s, h, up) => { const w = Math.max(1, s.length) * h * (/[a-z]/.test(s) ? .62 : 1.06), t = X.canvasTex(Math.min(1024, Math.round(256 * w / h)), 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#26231f'; g.font = '500 205px Georgia, "Songti SC", "SimSun", "Noto Serif CJK SC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const k = Math.min(1, W * .97 / g.measureText(s).width); g.translate(W / 2, H * .54); g.scale(k, k); g.fillText(s, 0, 0); }), m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })), g = new T3.Group(); if (!up) m.rotation.x = -Math.PI / 2; g.add(m); g.m = m; return g; };
  const chair = () => { const s = new T3.Group(); box(.52, .06, .52, M.door, 0, .46, 0, s); box(.52, .56, .05, M.door, 0, .80, .235, s); for (const x of [-.22, .22]) for (const z of [-.22, .22]) box(.05, .45, .05, M.door, x, .225, z, s); return s; };
  function* paper() { me.on = false; hush(); yield fade(1, .4, '#fbfaf5'); const la = G.last; X.clearWorld(); B = []; T = null; G.last = la; G.stage = G.route = 'paper'; X.H = { solid: false, walls: [], Ln: 0 }; X.floor(() => 0); X.clamp(null); X.sky(0xf7f5ee, 12, 62); X.sun(X.DAY, 1.1); X.hemi.intensity = 2.5; X.hemi.groundColor.set(0xe9e5da); me.p.set(0, 0, 0); me.yaw = me.pitch = 0; const sp = new T3.Mesh(new T3.PlaneGeometry(400, 400), new T3.ShadowMaterial({ opacity: .20 })); sp.rotation.x = -Math.PI / 2; sp.receiveShadow = true; X.W.add(sp); follow(false); fade(0, 1.1, '#fbfaf5'); run(write()); }
  function* write() { const W = X.W, zh = X.cc() !== 2, ink = INK[zh ? 'zh' : 'en'], soft = X.coarse, pen = { x: 0, z: -2.2, on: false }, st = G.L.st = { lv: 0, t: 0, far: 0, lead: 9, n: 0 }; let yaw = 0, acc = 0, side = 0, last = me.p.clone();
    const put = (o, x, z, a) => { o.position.x = x; o.position.z = z; o.rotation.y = a; W.add(o); return o; }, scratch = () => { if (X.noise) X.noise(2600, .09, .07, 'bandpass', 3800); };
    const lay = (x, z, a) => { const lv = st.lv; st.n++; scratch(); const f = word(ink[0][Math.min(2, lv)], 1.0); f.position.y = .012; put(f, x, z, a); if (!lv) { const b = box(2.2, .05, 2.2, M.path, 0, 0, 0); b.castShadow = false; b.scale.set(.6, .01, .6); run(function* () { yield .42; put(b, x, z, a); b.position.y = .0; tween(.4, k => { b.scale.set(.6 + .4 * k, Math.max(.01, k), .6 + .4 * k); }, X.back); FX.step(); yield .3; W.remove(f); }); }
      const c = Math.cos(a), s = Math.sin(a), k = 1 + (side++ % 6), solid = !lv; for (const q of [-1, 1]) { if (lv > 1 && R() < .35) continue; const i = k === 1 || k === 4 ? 1 : k === 2 ? 3 : k === 3 ? 5 : k === 5 ? 4 : 2, ox = q * (i === 5 || i === 2 ? 1.55 : 2.4), wx = x + c * ox, wz = z - s * ox, t = word(ink[i][Math.min(2, lv)], i === 1 ? 1.25 : .75, true); t.position.y = i === 1 ? 1.25 : .95; put(t, wx, wz, a - q * Math.PI / 2 * (lv ? .7 + R() * .5 : 1)); if (lv) { t.rotation.z = (R() - .5) * .5 * lv; t.position.y += (R() - .5) * .8 * (lv - 1); continue; }
        let o; if (i === 1) { o = box(2.2, 2.7, .12, M.wall, 0, 1.35, 0); } else if (i === 3) { o = new T3.Group(); box(2.2, .95, .12, M.wall, 0, .475, 0, o); box(2.2, .5, .12, M.wall, 0, 2.45, 0, o); for (const e of [-.95, .95]) box(.3, 1.25, .12, M.wall, e, 1.575, 0, o); box(.05, 1.25, .06, M.frame, 0, 1.575, 0, o); } else if (i === 5) { o = chair(); } else if (i === 4) { o = door(1.05, 2.2, null); } else { o = new T3.Group(); box(.05, 1.5, .05, M.dark, 0, .75, 0, o); const b = new T3.Mesh(new T3.SphereGeometry(.16, 20, 14), M.lamp); b.position.y = 1.6; o.add(b); } const u = new T3.Group(); u.add(o); u.scale.y = .01; run(function* () { yield .5 + R() * .25; put(u, wx, wz, i === 5 ? a + R() * 2 : a - q * Math.PI / 2); tween(.5, e => { u.scale.y = Math.max(.01, e); }, X.back); FX.pop(); yield .25; W.remove(t); }); } };
    const junk = () => { const a = yaw + (R() - .5) * 2.4, d = 3.2 + R() * 4.5 + Math.hypot(me.v.x, me.v.z) * .8, x = me.p.x - Math.sin(a) * d, z = me.p.z - Math.cos(a) * d, k = R(); let o, y = 0; if (k < .34) { o = apple(); y = .078; o.scale.setScalar(1 + R() * 1.5); } else if (k < .50) { o = door(1.0, 2.1, null); o.rotation.z = (R() - .5) * .6; } else if (k < .64) { o = chair(); o.rotation.z = (R() - .5) * 1.4; y = .1; } else if (k < .76) { o = X.star(.3); o.material = M.star; y = .3; } else if (k < .86) { o = moonBall(); y = .34; } else { const cv_ = new T3.CatmullRomCurve3([0, 1, 2, 3, 4].map(i => new V3(i * .42, .2 + (i === 4 ? .7 : i === 3 ? .25 : 0), Math.sin(i * 1.3) * .28))); o = new T3.Mesh(new T3.TubeGeometry(cv_, 28, .10, 10), new T3.MeshStandardMaterial({ color: 0xbd7b3f, roughness: 1 })); o.castShadow = true; } const g = new T3.Group(); g.add(o); put(g, x, z, R() * 6.3); tween(.45, q => { g.position.y = y + 5 * (1 - q); }, X.bounce, () => (R() < .5 ? FX.bump : FX.tick)()); };
    me.on = false; yield .7; run(function* () { yield 1.1; yield* say('u1', .2); me.on = true; yield .4; if (!st.lv) yield* say('u2', .2); }); pen.on = true; let idle = 0, jt = 0, still = 0, t = G.T, talked = 0, lost = 0, end = null; for (;;) { yield 0; const dt = Math.min(.05, G.T - t); t = G.T; const v = Math.hypot(me.v.x, me.v.z), mv = Math.hypot(me.p.x - last.x, me.p.z - last.z); last.copy(me.p); st.far += mv; if (v > .6) { const h = Math.atan2(-me.v.x, -me.v.z); yaw += Math.atan2(Math.sin(h - yaw), Math.cos(h - yaw)) * Math.min(1, dt * 5); still = 0; } else if (me.on) still += dt; if (st.lv === 0 && still > 9 && !busy()) talk('u10'); if (me.on && !st.lv && still > 13) { const q = 2.1 * Math.min(1, (still - 13) / 2) * dt; me.p.x -= Math.sin(yaw) * q; me.p.z -= Math.cos(yaw) * q; st.far += q * .8; } // nobody walks? then the paper is pulled along under him
     
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), lead = (pen.x - me.p.x) * fx + (pen.z - me.p.z) * fz, late = st.lv === 1 || st.lv === 2, want = late ? 4.6 : 7.2; st.lead = lead; const sp = late ? Math.max(3, v + 2.4) : soft ? 2.35 : 3.15; if (st.lv < 4 && !end) { const tx = me.p.x + fx * want, tz = me.p.z + fz * want, dx = tx - pen.x, dz = tz - pen.z, d = Math.hypot(dx, dz); if (d > .3) { const q = Math.min(d, sp * dt); pen.x += dx / d * q; pen.z += dz / d * q; acc += q; if (acc > (late ? 1.2 : 2.15)) { acc = 0; if (st.lv < 3) lay(pen.x, pen.z, Math.atan2(-dx, -dz)); } } }
      st.t += dt; const ahead = lead < 1.1 && v > 1.2; if (st.lv === 0) { if (!talked && st.far > 7 && !ahead) { talked = 1; talk('u3'); } if (ahead) { lost += dt; if (lost > .25) { st.lv = 1; st.t = 0; hush(); talk('u4'); } } else lost = 0; if (st.far > (soft ? 40 : 52) && !end) { end = door(1.15, 2.25, 'THE END'); end.position.set(me.p.x + fx * 6.5, 0, me.p.z + fz * 6.5); end.rotation.y = yaw; end.scale.setScalar(.01); W.add(end); FX.pop(); tween(.6, k => end.scale.setScalar(Math.max(.01, k)), X.back); talk('u8'); run(function* () { yield 1.2; yield end.open(); }); } if (end && Math.hypot(me.p.x - end.position.x, me.p.z - end.position.z) < .8) { G.last = 'path'; run(L.been && L.been.dg ? K.onward('margin', 0) : X.toRoom()); return; } if (end && st.lv) end = null; }
      else if (st.lv === 1) { if (still > 7) { st.lv = 0; lost = 0; pen.x = me.p.x + fx * 2; pen.z = me.p.z + fz * 2; } if (st.t > 3 && v > 1.2 && !busy()) { st.lv = 2; st.t = 0; talk('u5'); } } else if (st.lv === 2) { if (st.t > 4 && v > 1.2 && !busy()) { st.lv = 3; st.t = 0; run(function* () { yield 1.6; talk('u6'); }); } } else if (st.lv === 3) { jt -= dt; if (jt < 0) { jt = .16 + R() * .3; junk(); } if (st.t > 6.5 && v > 1.2 && !busy()) { st.lv = 4; st.t = 0; st.f0 = st.far; talk('u7'); } } else { if (st.t > 4 && !busy() && L.four && !G.once.u9) talk('u9'); if (st.t > 3 && !busy() && st.far - st.f0 > 9) { run(margin()); return; } } } }
  // ---- outside. What stood in the middle of the picture all along gets up and goes
  function* margin() { G.stage = 'margin'; me.on = false; const cv = X.cv, D = $('#dot'), cap = $('#cap'), b = document.body, cc0 = X.cc(), st = G.L.out = { x: 0, y: 0, r: 2.5, off: 0, hits: 0 }, old = [cv, D, cap, b].map(e => e.getAttribute('style')); document.documentElement.style.background = b.style.background = '#fbfaf5'; cv.style.pointerEvents = 'none'; cv.style.boxShadow = '0 0 0 1px rgba(43,42,40,.28)'; D.style.cssText = 'transition:none;opacity:1;mix-blend-mode:normal;background:#2b2a28'; D.classList.remove('hot');
    const wd = document.createElement('div'); wd.style.cssText = 'position:fixed;left:0;top:0;padding:0;font:600 clamp(20px,3.1vh,36px)/1.35 "Helvetica Neue",Arial,"Microsoft YaHei",sans-serif;color:#2b2a28;white-space:nowrap;pointer-events:none;opacity:0;text-align:center'; b.appendChild(wd); let tx = 0, ty = 0, t0 = null; const on = e => { const q = e.touches[0]; if (e.target.closest && e.target.closest('#ui')) return; if (e.type === 'touchstart') t0 = [q.clientX, q.clientY]; else if (e.type === 'touchmove' && t0) { tx = clamp((q.clientX - t0[0]) / 45, -1, 1); ty = clamp((q.clientY - t0[1]) / 45, -1, 1); } else if (!e.touches.length) { tx = ty = 0; t0 = null; } }; for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(k, on, { passive: true });
    const undo = () => { for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) removeEventListener(k, on); wd.remove(); [cv, D, cap, b].forEach((e, i) => old[i] === null ? e.removeAttribute('style') : e.setAttribute('style', old[i])); document.documentElement.style.background = ''; X.setcc(cc0); }; G.L.undo = undo;
    const w = () => innerWidth, h = () => innerHeight; let sc = 1; const place = () => { D.style.left = w() / 2 + st.x + 'px'; D.style.top = h() / 2 + st.y + 'px'; D.style.width = D.style.height = st.r * 2 + 'px'; D.style.margin = -st.r + 'px'; }; st.x = 0; st.y = 0; place(); FX.rise(); yield tween(2.0, k => { sc = lerp(1, .42, k); cv.style.transform = `scale(${sc})`; st.r = lerp(2.5, 7, k); place(); }); yield 1.0;
    let t = G.T, press = 0, mode = 0, out_ = 0, t1 = 0, gx = 0, gy = 0, gw = 0, gh = 0, shown = '', shy = 0; const text = id => { const l = X.L[id][X.cc() === 2 ? 0 : 1].split('|').filter(s => s.trim() !== '…'); return l.map(s => s.trim()).join('\n'); }, words = id => { shown = id; wd.style.whiteSpace = 'pre'; wd.textContent = text(id); };
    for (;;) { yield 0; const dt = Math.min(.05, G.T - t); t = G.T; const k = G.key, sv = Math.min(w(), h()) * .36, a = X.stick(); let ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + tx + a[0], iy = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + ty + a[1]; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } let nx = st.x + ix * sv * dt, ny = st.y + iy * sv * dt; const ex = w() / 2 - st.r, ey = h() / 2 - st.r;
      if (mode === 0 && (Math.abs(nx) > w() / 2 * sc + 6 || Math.abs(ny) > h() / 2 * sc + 6)) { mode = 1; t1 = G.T; tone(520, .25, .12); hush(); run(function* () { yield .5; yield* say('d1', 1.1); st.said1 = 1; }); } if (mode === 0 && G.T - (st.t0 = st.t0 || G.T) > 14 && !l) { st.t0 = G.T + 1e6; tween(1.2, q => { if (!mode) st.x = w() * .30 * q; }); }
      if (mode === 1 && st.said1) { mode = 2; t1 = G.T; words('d2'); run(say('d2', .4)); const r = wd.getBoundingClientRect(); gw = r.width; gh = r.height; gx = 0; gy = h() * .36; }
      if (mode === 2) { const none = X.cc() === 3; if (none) { mode = 3; t1 = G.T; wd.style.opacity = 0; FX.tick(); hush(); run(function* () { yield .7; yield* say('d4', .5); }); } else { wd.style.opacity = 1; cap.style.opacity = 0; if (shown && wd.dataset.c !== '' + X.cc()) { words(shown); wd.dataset.c = '' + X.cc(); const r = wd.getBoundingClientRect(); gw = r.width; gh = r.height; }
          // his words put themselves between the dot and the nearest way out
          const e = [[ex - st.x, 1, 0], [st.x + ex, -1, 0], [ey - st.y, 0, 1], [st.y + ey, 0, -1]].sort((p, q) => p[0] - q[0])[0], gap = Math.min(70, Math.max(st.r + 8, e[0] * .5)), wx = clamp(e[1] ? st.x + e[1] * (gap + gw / 2) : st.x, -w() / 2 + gw / 2 * (e[1] ? 0 : 1), w() / 2 - gw / 2 * (e[1] ? 0 : 1)), wy = clamp(e[2] ? st.y + e[2] * (gap + gh / 2) : st.y, -h() / 2 + gh / 2, h() / 2 - gh / 2), u = $('#cc').getBoundingClientRect(), bx = u.left + u.width / 2 - w() / 2, by = u.top + u.height / 2 - h() / 2, db = Math.hypot(st.x - bx, st.y - by); const q = Math.min(1, dt * 7); if (db > Math.min(w(), h()) * .34) { gx += (wx - gx) * q; gy += (wy - gy) * q; } wd.style.transform = `translate(${w() / 2 + gx - gw / 2}px,${h() / 2 + gy - gh / 2}px)`;
          const ox = nx - gx, oy = ny - gy, px_ = gw / 2 + st.r - Math.abs(ox), py_ = gh / 2 + st.r - Math.abs(oy); if (px_ > 0 && py_ > 0) { if (px_ < py_) nx = gx + Math.sign(ox || 1) * (gw / 2 + st.r); else ny = gy + Math.sign(oy || 1) * (gh / 2 + st.r); if (l) st.push = (st.push || 0) + dt; if (l && G.T - shy > .5) { shy = G.T; FX.tick(); } }
          if (!st.d3 && !busy() && (db < Math.min(w(), h()) * .30 || st.push > .9 || G.T - t1 > 13)) { st.d3 = 1; const u_ = $('#cc'); run(function* () { for (let i = 0; i < 4; i++) { u_.style.background = '#b5533c'; u_.style.color = '#fff8ee'; yield .28; u_.style.background = u_.style.color = ''; yield .3; } }); words('d3'); const r = wd.getBoundingClientRect(); gw = r.width; gh = r.height; run(say('d3', .3)); } if (Math.abs(nx - bx) < u.width / 2 + st.r && Math.abs(ny - by) < u.height / 2 + st.r || G.T - t1 > 14) X.setcc(3);
          nx = clamp(nx, -ex + 16, ex - 16); ny = clamp(ny, -ey + 16, ey - 16); } } // while there are words the edge stays just out of reach
      st.x = clamp(nx, -ex, ex); st.y = clamp(ny, -ey, ey); place(); const edge = (Math.abs(nx) > ex - .5 && ix * nx > 0) || (Math.abs(ny) > ey - .5 && iy * ny > 0); if (mode === 3 && G.T - t1 > 1.0 && edge && l) press += dt; else press = 0;
      if (mode === 3 && !st.d5 && G.T - t1 > 9 && !busy()) { st.d5 = 1; run(say('d5')); } if (mode === 3 && press > .08) { mode = 4; hush(); FX.thud(); const dx = Math.abs(nx) > ex - .5 ? Math.sign(nx) : 0, dy = dx ? 0 : Math.sign(ny); run(function* () { yield tween(.5, q => { const j = 9 * Math.sin(q * 26) * (1 - q); b.style.transform = `translate(${dx * j}px,${dy * j}px)`; }); b.style.transform = ''; yield 1.7; yield* say('d6', 2.2); yield* say('d7', 1.8); X.hum(0); const f = $('#fade'); f.style.background = '#000'; f.style.opacity = 1; yield 1.4; undo(); if (L.been && L.been.dg) run(K.onward('margin', 0)); else X.alone(); }); } } }
  const near = () => { const m = moon(); return !!(m && Math.hypot(m.x - me.p.x, m.z - me.p.z) < 3.2) || !!T || B.some(b => G.T - (b.kick || -9) < 2.5); };
  return { hall, room, pages, paper, margin, chairs, near, balls: () => B, plates: () => PL, crack };
};

// 玩法后果承接与触发监测模块 —— 对应 wl / dg / mt 的后续后果与 mt 触发计数
// 接口：window.PLAY_after = K => ({ hall: () => {...}, chapter: n => {...}, watch: dt => {...} })
//
// 读取 / 维护的 G.L 记忆字段：
//   G.L.wlRing        (number)  柳树跟屁队留下的永久自转小门圈数（>= 1 时生成切线弹射小门圈）
//   G.L.wlHalf        (0 | 1)   尾随物数量减半（另一半留在原地自转）
//   G.L.dug           (0 | 1)   抠字漏墙是否已完成
//   G.L.dgWord        ('wall' | 'door' | 'chair' | 'room') 玩家最后抠掉的实体词
//   G.L.mtJumps       (number)  旁白说话期间连跳计数（>= 4 满足 PLAY_mt.when）
//   G.L.mtInterrupts  (number)  旁白刚开口即转身往回走的打断计数（>= 3 满足 PLAY_mt.when）
//   G.L.mtDone        (0 | 1)   错拍节拍器是否已完成
//   G.L.mtAfter       ('' | 'fast' | 'slow') 节拍器留下的余波类型（崩簧余震 / 慢半拍）
//   G.L.mtPeriod      (number)  节拍器破局时残留拍间隔（秒）
//   G.L.mtAfterSeen   (0 | 1)   首次触发余波并播报 mt9 后置 1
//   G.L.mtScale       (number)  本模块输出的慢半拍时间缩放（'slow' 时为 0.42，否则 1）
//   G.L.voidWait / G.L.paperStill (number) 顺带维护给 play_dg.when() 的静止计时（秒）
//
// ============================================================================
// 建议在宿主文件中补充的钩子（全部为可选增强，缺失时本文件绝不报错且自动降级）：
//
// 1. game.js —— 接入本模块的 hall / chapter / watch 调用：
//    - 第 76 行 start() 中，在 `if (!b && LO) LO.hall();` 后面加：
//        if (PLAY.after) PLAY.after.hall();
//    - 第 114 行 chapter(c) 中，在 `run(c.play(KIT));` 后面加：
//        if (PLAY.after) PLAY.after.chapter(c.n);
//    - 第 168 行 sim(dt) 中，在 `G.tick && G.tick(dt);` 后面加：
//        if (PLAY.after) PLAY.after.watch(dt);
//    - （可选）第 113 行 KIT.X 对象中，在 `jump: ...` 后面加：
//        voice: () => V
//      说明：用于更精确读取旁白当前句 id 与开口时长 V.t；缺失时本文件通过 busy() 与 G.said.length 自动估算。
//
// 2. loose.js —— 露出滚动球列表、待写牌破损函数与慢半拍速度系数：
//    - 第 107 行末尾 `return { hall, room, pages, paper, margin, chairs, near };` 改为：
//        return { hall, room, pages, paper, margin, chairs, near, balls: () => B, plates: () => PL, crack };
//      说明：用于小门圈切线弹射月球/苹果，以及余震直接震落 pages 里的待写牌并露出后方白纸洞；
//            缺失时本文件不报错，小门圈改做近身气流视觉交互，待写牌则直接操作 G.plates 晃落。
//    - 第 16 行 `function step(dt) {` 开头加：
//        if (L.mtScale && L.mtScale < 1) { dt *= L.mtScale; L._mtStepHook = 1; }
//      说明：让滚动苹果、绕月苹果与猫尾物理按慢半拍减速；缺失时本文件在存在 balls() 时自动做温和速度回拉补偿。
//    - 第 86 行 write() 里 `const sp = (soft ? ...)[Math.min(3, st.lv)]` 后面乘以：
//        * (L.mtScale || 1)
//      说明：让未写白纸上旁白写字速度同步慢半截；缺失时本文件不报错，仍呈现慢飘纸尘与 mt9 提示。
// ============================================================================

window.PLAY_after = K => {
  const { T3, M, box, door, tone, FX, me, run, tween, say, busy, G, X } = K;
  const V3 = T3.Vector3;
  const $ = s => document.querySelector(s);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const mem = () => G.L || (G.L = {});

  // 兜底补齐后果台词（若 lines.js 尚未合入，不覆盖已有条目）
  const AFTER_LINES = {
    wl9: ['Half your followers stayed behind to spin.|Try kicking the moon in.', '一半跟屁虫留原地转圈了。|有空把小月球踢进去试试。'],
    dg9: ['Mind the gap by the ____.|Someone mislaid the noun earlier.', '留神那块空着的____。|前面有人把词给弄丢了。'],
    mt9: ['Everything still moves to your odd count.|Take advantage while it lasts.', '屋里还跟着你的歪拍子晃。|趁劲儿没过，赶紧用吧。']
  };
  const ensureLines = () => {
    if (!X || !X.L) return;
    for (const id in AFTER_LINES) if (!X.L[id]) X.L[id] = AFTER_LINES[id];
  };
  ensureLines();

  // ---- 场景级状态与彻底清理器（离开或换世界时清空一切自建对象、材质、几何体与样式）
  let sessionId = 0;
  let activeW = null;
  let builtW = null;
  let roomAppliedW = null;
  let pagesAppliedW = null;
  let paperAppliedW = null;
  let lastStage = '';

  const ownObjs = [];   // [{ o, parent }]
  const ownMats = [];
  const ownGeos = [];
  const sceneUpdaters = []; // 每帧由 watch(dt) 驱动的局部动画/物理步进函数
  const talkQueue = [];
  const talkQueued = {};
  let talkRunner = false;
  let capShakeT = 0;
  let gravityPatched = false;
  let savedGravity = 15;
  let lastCapZh = '';
  let lastCapEn = '';
  let lastVisualT = 0;

  const trackMat = m => { ownMats.push(m); return m; };
  const trackGeo = g => { ownGeos.push(g); return g; };
  const addObj = (o, parent) => {
    const p = parent || (X && X.W);
    if (p) p.add(o);
    ownObjs.push({ o, parent: p });
    return o;
  };

  const resetCapStyle = () => {
    const cap = $('#cap');
    if (cap && cap.style.transform) cap.style.transform = '';
    capShakeT = 0;
  };

  const cleanupScene = () => {
    sessionId++;
    sceneUpdaters.length = 0;
    talkQueue.length = 0;
    for (const k in talkQueued) delete talkQueued[k];
    talkRunner = false;
    resetCapStyle();
    lastCapZh = '';
    lastCapEn = '';

    // 移出本模块添加到旧世界的对象，并释放自建几何体与自建材质（不碰 K.M 共享材质）
    for (let i = ownObjs.length - 1; i >= 0; i--) {
      const it = ownObjs[i];
      if (it.o && it.o.parent) it.o.parent.remove(it.o);
    }
    ownObjs.length = 0;
    for (let i = 0; i < ownGeos.length; i++) {
      try { ownGeos[i].dispose(); } catch (e) {}
    }
    ownGeos.length = 0;
    for (let i = 0; i < ownMats.length; i++) {
      try { ownMats[i].dispose(); } catch (e) {}
    }
    ownMats.length = 0;

    // 仅在未切入月球/坠落等特殊重力阶段时还原重力
    if (gravityPatched) {
      gravityPatched = false;
      if (G.stage !== 'moon' && G.stage !== 'fall') {
        me.g = savedGravity;
      }
    }
    if (G.L) {
      G.L.mtScale = 1;
      G.L._mtStepHook = 0;
    }
    activeW = X ? X.W : null;
  };

  // ---- 不抢话串行播报：绝不打断正在念的台词
  const alreadySpoken = id => {
    if (!id) return true;
    if (G.once && G.once[id]) return true;
    if (G.from === id) return true;
    if (G.said && G.said.includes(id)) return true;
    return false;
  };

  const queueSay = (id, gap = .35, delay = 0, onDone) => {
    ensureLines();
    if (!X || !X.L || !X.L[id]) return;
    if (alreadySpoken(id) || talkQueued[id]) return;
    talkQueued[id] = 1;
    talkQueue.push({ id, gap, at: G.T + delay, onDone });
    if (talkRunner) return;
    talkRunner = true;
    const mySid = sessionId;
    const myW = X.W;
    run(function* () {
      try {
        while (mySid === sessionId && X.W === myW && talkQueue.length) {
          const item = talkQueue[0];
          if (G.T < item.at) { yield 0; continue; }
          if (busy() || G.quiet) { yield 0; continue; }
          talkQueue.shift();
          if (alreadySpoken(item.id)) {
            item.onDone && item.onDone();
            continue;
          }
          // 留出极短喘息，确保与宿主上一句自然衔接
          yield .22;
          if (mySid !== sessionId || X.W !== myW) return;
          if (busy() || G.quiet) {
            talkQueue.unshift(item);
            yield 0;
            continue;
          }
          G.once[item.id] = 1;
          lastVisualT = G.T;
          yield* say(item.id, item.gap);
          if (mySid !== sessionId || X.W !== myW) return;
          item.onDone && item.onDone();
        }
      } finally {
        if (mySid === sessionId) talkRunner = false;
      }
    });
  };

  // ---- 简易几何体拼装助手（零贴图，仅用 three.js 原生几何体 + K 已有材质）
  const makeMiniChair = scale => {
    const g = new T3.Group();
    const s = scale || 1;
    box(.52 * s, .06 * s, .52 * s, M.door, 0, .46 * s, 0, g);
    box(.52 * s, .56 * s, .05 * s, M.door, 0, .80 * s, .235 * s, g);
    for (const x of [-.22, .22]) {
      for (const z of [-.22, .22]) {
        box(.05 * s, .45 * s, .05 * s, M.door, x * s, .225 * s, z * s, g);
      }
    }
    return g;
  };

  const makeMiniCard = scale => {
    const g = new T3.Group();
    const s = scale || 1;
    box(.025 * s, .46 * s, .025 * s, M.frame, 0, .23 * s, 0, g);
    box(.32 * s, .26 * s, .025 * s, M.white, 0, .54 * s, 0, g);
    // 用细暗条在牌面上勾出简笔“4”轮廓，零贴图
    box(.028 * s, .15 * s, .032 * s, M.dark, .04 * s, .54 * s, 0, g);
    box(.13 * s, .026 * s, .032 * s, M.dark, 0, .52 * s, 0, g);
    box(.026 * s, .10 * s, .032 * s, M.dark, -.055 * s, .57 * s, 0, g);
    return g;
  };

  // ==========================================================================
  // 1. wl 后果：永久自转的小门圈（切线弹射月球/苹果） + 尾随物减半
  // ==========================================================================
  const applyWlHalf = () => {
    const L = mem();
    if (!L.wlHalf || !me.follow || me.follow.length <= 1) return;
    const keep = Math.max(1, Math.floor(me.follow.length / 2));
    while (me.follow.length > keep) {
      const f = me.follow.pop();
      if (f && f.d && f.d.parent) f.d.parent.remove(f.d);
    }
  };

  const spawnSpinRing = (cx, cz, radius, omega, isHall) => {
    const W = X.W;
    if (!W) return null;
    const ringG = new T3.Group();
    ringG.position.set(cx, 0, cz);
    addObj(ringG, W);

    // 地面细环轨道 + 旋转方向小箭头（零贴图）
    const trackMatLocal = trackMat(new T3.MeshBasicMaterial({
      color: 0x99958b, transparent: true, opacity: .68, side: T3.DoubleSide, depthWrite: false
    }));
    const ringTrackGeo = trackGeo(new T3.RingGeometry(radius - .055, radius + .055, 40));
    const trackMesh = new T3.Mesh(ringTrackGeo, trackMatLocal);
    trackMesh.rotation.x = -Math.PI / 2;
    trackMesh.position.y = .018;
    ringG.add(trackMesh);

    const pulseMat = trackMat(new T3.MeshBasicMaterial({
      color: 0xd98a2b, transparent: true, opacity: .18, side: T3.DoubleSide, depthWrite: false
    }));
    const pulseGeo = trackGeo(new T3.RingGeometry(radius - .16, radius + .16, 40));
    const pulseMesh = new T3.Mesh(pulseGeo, pulseMat);
    pulseMesh.rotation.x = -Math.PI / 2;
    pulseMesh.position.y = .015;
    ringG.add(pulseMesh);

    // 3 枚绕轨流转的方向小箭头，让玩家直观看到切线甩飞方向
    const arrowGeo = trackGeo(new T3.ConeGeometry(.075, .20, 6));
    const arrows = [];
    for (let i = 0; i < 3; i++) {
      const m = new T3.Mesh(arrowGeo, M.star);
      m.castShadow = false;
      m.rotation.order = 'YXZ';
      ringG.add(m);
      arrows.push(m);
    }

    // 6 节首尾相接自转的小门/小椅/小木牌
    const count = 6;
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let o;
      if (i % 3 === 0 || i % 3 === 1) {
        // door() 传 text = null 不产生贴图
        o = door(.30, .58, null);
      } else if (i === 2) {
        o = makeMiniChair(.54);
      } else {
        o = makeMiniCard(.72);
      }
      ringG.add(o);
      nodes.push({ o, offset: (i / count) * Math.PI * 2, ph: i * 1.1 });
    }

    let angle = 0;
    let boost = 0;
    let saidNear = false;
    const sgn = omega < 0 ? -1 : 1;

    // 兜底检查：即使未加 loose.js 的 balls() 钩子，也记录本帧近身交互
    const getBalls = () => {
      if (G.LO && typeof G.LO.balls === 'function') {
        try { return G.LO.balls() || []; } catch (e) {}
      }
      return null;
    };

    const update = dt => {
      const L = mem();
      const slowK = L.mtAfter === 'slow' ? .46 : 1;
      const curW = omega * (1 + boost * 1.55) * slowK;
      angle += curW * dt;
      boost = Math.max(0, boost - dt * 1.6);

      // 更新脉动光圈
      const baseOp = .14 + .08 * Math.sin(G.T * 2.2);
      pulseMat.opacity = clamp(baseOp + boost * .55, .08, .75);
      const ps = 1 + boost * .16 + .02 * Math.sin(G.T * 2.2);
      pulseMesh.scale.set(ps, ps, 1);

      // 更新切线方向小箭头
      for (let i = 0; i < arrows.length; i++) {
        const a = angle * 1.35 + (i / arrows.length) * Math.PI * 2;
        const ax = Math.cos(a) * (radius + .18);
        const az = Math.sin(a) * (radius + .18);
        const tx = -Math.sin(a) * sgn;
        const tz = Math.cos(a) * sgn;
        const ar = arrows[i];
        ar.position.set(ax, .06, az);
        // 在 YXZ 欧拉序下，先绕局部 X 转 +90° 使圆锥尖端朝 +Z，再绕 Y 转 atan2(tx, tz) 对准水平切线
        ar.rotation.set(Math.PI / 2, Math.atan2(tx, tz), 0);
      }

      // 更新自转小门阵节点
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const a = angle + n.offset;
        const nx = Math.cos(a) * radius;
        const nz = Math.sin(a) * radius;
        const tx = -Math.sin(a) * sgn;
        const tz = Math.cos(a) * sgn;
        n.ph += dt * (8.5 + boost * 8) * slowK;
        n.o.position.set(nx, Math.abs(Math.sin(n.ph)) * .038, nz);
        n.o.rotation.y = Math.atan2(tx, tz);
        n.o.rotation.z = Math.sin(n.ph) * .09;
        if (n.o.leaf) {
          n.o.leaf.rotation.y = .18 + .26 * Math.abs(Math.sin(n.ph * .65)) + boost * .55;
        }
      }

      // 玩家靠近小门圈时播报 wl9（若尚未播过）
      const pd = Math.hypot(me.p.x - cx, me.p.z - cz);
      if (!saidNear && pd < radius + 3.4) {
        saidNear = true;
        queueSay('wl9', .35, .4);
      }

      // 若玩家直接踏进自转小门圈内，给一个轻微有趣的切线带偏（手机/电脑都能感到旋转气流）
      if (me.on && pd < radius + .15 && pd > .12 && me.p.y < .65) {
        const rx = (me.p.x - cx) / pd;
        const rz = (me.p.z - cz) / pd;
        const tx = -rz * sgn;
        const tz = rx * sgn;
        me.v.x += tx * 3.2 * dt;
        me.v.z += tz * 3.2 * dt;
      }

      // 切线弹射月球与苹果（需要 loose.js 的 balls() 钩子）
      const balls = getBalls();
      if (balls && balls.length) {
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          if (!b || b.orbit) continue;
          const dx = b.x - cx;
          const dz = b.z - cz;
          const d = Math.hypot(dx, dz);
          if (d < radius + (b.r || .1) + .36 && G.T - (b._wlLaunch || -9) > .45) {
            b._wlLaunch = G.T;
            const len = Math.max(.08, d);
            const rx = dx / len;
            const rz = dz / len;
            let tx = -rz * sgn;
            let tz = rx * sgn;

            // 主走廊里若小月球被切线大致甩向后门(+Z)，轻微朝后门收束，方便顺势轰进后门
            if (isHall && b.moon && X.H && X.H.back && tz > .28) {
              const bx = 0 - b.x;
              const bz = 4.9 - b.z;
              const bl = Math.hypot(bx, bz) || 1;
              tx = lerp(tx, bx / bl, .48);
              tz = lerp(tz, bz / bl, .48);
              const tl = Math.hypot(tx, tz) || 1;
              tx /= tl;
              tz /= tl;
            }

            const curSp = Math.hypot(b.vx || 0, b.vz || 0);
            const launchSp = b.moon
              ? clamp(Math.max(curSp * 1.7, 11.4), 10.5, 16.5)
              : clamp(Math.max(curSp * 1.8, 8.8), 8.0, 14.0);
            b.vx = (tx * .92 + rx * .26) * launchSp;
            b.vz = (tz * .92 + rz * .26) * launchSp;
            b.vy = Math.max(b.vy || 0, b.moon ? 2.3 : 2.6);
            if (b.moon) b.f = Math.min(b.f || .3, .16);
            b.free = G.T;

            boost = 1;
            lastVisualT = G.T;
            FX.pop();
            tone(b.moon ? 300 : 540, .28, .12, 'triangle', b.moon ? 680 : 940);
            me.shake = Math.max(me.shake, b.moon ? .045 : .02);
            if (!saidNear) {
              saidNear = true;
              queueSay('wl9', .35, .25);
            }
          }
        }
      }
    };

    sceneUpdaters.push(update);
    return ringG;
  };

  // ==========================================================================
  // 2. dg 后果：缺掉的实体（墙白洞 / 空芯红门 / 无面椅子 / 缺顶房间）+ 字幕空词卡顿
  // ==========================================================================
  const DG_PATTERNS = {
    wall:  { zh: /白墙|砖墙|墙壁|墙面|墙皮|墙/g, en: /\bwalls?\b/gi },
    door:  { zh: /红门|门板|门芯|门框|门/g,     en: /\bdoors?\b/gi },
    chair: { zh: /空椅|木椅|椅子|椅面|椅/g,     en: /\bchairs?\b/gi },
    room:  { zh: /房间|屋子|屋里|屋/g,          en: /\brooms?\b/gi }
  };

  // 在主走廊或房间左墙开出纯白穿人空洞
  const carveHallWallHole = () => {
    const H = X.H;
    const W = X.W;
    if (!H || !H.walls || !H.walls.length || !W) return null;
    // 找主走廊左侧、靠近 z = -12.5 的那段 5m 墙（避开 -7.2 椅子与 -9 墙标）
    let target = null, bestD = 1e9;
    for (let i = 0; i < H.walls.length; i++) {
      const w = H.walls[i];
      if (w.s !== -1) continue;
      const d = Math.abs(w.z - (-12.5));
      if (d < bestD) { bestD = d; target = w; }
    }
    if (!target || !target.p) return null;

    const grp = target.p;
    const HX = 6, HH = 4.6;
    // 读取原墙段厚度与长度（game.js 中第一个 Mesh 是 box(.2, HH, d - .012, M.wall, ...)）
    const origWall = grp.children.find(o => o.isMesh && o.material === M.wall);
    if (!origWall || !origWall.geometry || !origWall.geometry.parameters) return null;
    const segD = origWall.geometry.parameters.depth || 4.988;
    const holeW = Math.min(1.62, segD * .46);
    const holeH = 2.48;
    origWall.visible = false;

    // 同步隐藏踢脚线以免挡在白洞底边
    for (let i = 0; i < grp.children.length; i++) {
      const o = grp.children[i];
      if (o.isMesh && o.material === M.trim) o.visible = false;
    }

    const sideD = Math.max(.2, (segD - holeW) / 2);
    // 左、右、上三块实体墙拼出中空洞口（挂在 grp 下，若撞墙倒墙会一起倒）
    addObj(box(.2, HH, sideD, M.wall, 0, HH / 2, -(holeW + sideD) / 2), grp);
    addObj(box(.2, HH, sideD, M.wall, 0, HH / 2, (holeW + sideD) / 2), grp);
    addObj(box(.2, HH - holeH, holeW, M.wall, 0, holeH + (HH - holeH) / 2, 0), grp);
    // 补回洞口两侧的踢脚线
    addObj(box(.05, .14, sideD, M.trim, .12, .07, -(holeW + sideD) / 2), grp);
    addObj(box(.05, .14, sideD, M.trim, .12, .07, (holeW + sideD) / 2), grp);

    // 洞口四边细铅笔线框
    const lineMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3833 }));
    addObj(box(.04, holeH, .035, lineMat, .11, holeH / 2, -holeW / 2), grp);
    addObj(box(.04, holeH, .035, lineMat, .11, holeH / 2, holeW / 2), grp);
    addObj(box(.04, .035, holeW, lineMat, .11, holeH, 0), grp);
    addObj(box(.04, .025, holeW, lineMat, .11, .016, 0), grp);

    // 洞外纯白纸盒壁龛（深 1.55m，玩家真能钻进去）
    const paperMat = trackMat(new T3.MeshBasicMaterial({ color: 0xfbfaf5, side: T3.DoubleSide }));
    const nicheD = 1.55;
    const mkPlane = (w, h, x, y, z, rx, ry) => {
      const m = new T3.Mesh(trackGeo(new T3.PlaneGeometry(w, h)), paperMat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, 0);
      addObj(m, grp);
      return m;
    };
    mkPlane(holeW, holeH, -nicheD, holeH / 2, 0, 0, Math.PI / 2); // 背板
    mkPlane(nicheD, holeH, -nicheD / 2, holeH / 2, -holeW / 2, 0, 0); // 北侧壁
    mkPlane(nicheD, holeH, -nicheD / 2, holeH / 2, holeW / 2, 0, Math.PI); // 南侧壁
    mkPlane(nicheD, holeW, -nicheD / 2, .012, 0, -Math.PI / 2, 0); // 地面
    mkPlane(nicheD, holeW, -nicheD / 2, holeH, 0, Math.PI / 2, 0); // 顶面

    // 洞口向走廊地面溢出的柔白纸光
    const spillMat = trackMat(new T3.MeshBasicMaterial({
      color: 0xfffef8, transparent: true, opacity: .34, depthWrite: false, side: T3.DoubleSide
    }));
    const spill = new T3.Mesh(trackGeo(new T3.PlaneGeometry(1.5, holeW * 1.18)), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(.86, .018, 0);
    addObj(spill, grp);

    // 白洞里缓慢漂浮的三枚纯色小标点（句号与逗号）
    const dotGeo = trackGeo(new T3.SphereGeometry(.032, 10, 8));
    const commaGeo = trackGeo(new T3.BoxGeometry(.026, .072, .026));
    const puncts = [];
    for (let i = 0; i < 3; i++) {
      const m = new T3.Mesh(i === 1 ? commaGeo : dotGeo, lineMat);
      m.position.set(-.35 - i * .34, .65 + i * .42, (i - 1) * .36);
      addObj(m, grp);
      puncts.push({ m, y0: m.position.y, ph: i * 2.1 });
    }

    const holeZ = target.z;
    // 包装主走廊边界：允许玩家钻进左墙白洞，且钻洞时不误触发撞墙路线
    X.clamp(p => {
      if (!H.solid) return null;
      let hit = null;
      const r = .32, e = H.Ln, inDoor = Math.abs(p.x) < .42;
      if (p.z > -e + .02) {
        if (p.x > HX - r) { p.x = HX - r; hit = 'E'; }
        const inHoleBand = Math.abs(p.z - holeZ) < (holeW / 2 - .24);
        if (p.x < -HX + r) {
          if (inHoleBand) {
            if (p.x < -HX - 1.15) p.x = -HX - 1.15;
            if (p.x < -HX + .06) {
              p.z = clamp(p.z, holeZ - (holeW / 2 - .26), holeZ + (holeW / 2 - .26));
            }
          } else {
            p.x = -HX + r;
            hit = 'W';
          }
        }
        if (p.z > 5 - r) { p.z = 5 - r; hit = 'S'; }
        if (p.z < -e + r && !(H.doorOpen && inDoor)) {
          p.z = -e + r;
          hit = Math.abs(p.x) < .75 ? 'D' : 'N';
        }
        if (H.board) {
          const b = H.board.position, x = p.x - b.x, z = p.z - b.z, q = Math.hypot(x, z * 1.6);
          if (q < .8 && Math.hypot(x, z) > .001) {
            p.x = b.x + x / q * .8;
            p.z = b.z + z / q * .8;
            if (G.quiet) hit = 'B';
          }
        }
      } else {
        if (p.z > -e - .5) p.x = clamp(p.x, -.42, .42);
        else {
          p.x = clamp(p.x, -2.9, 2.9);
          if (p.z > -e - .8 && !(H.doorOpen && inDoor)) p.z = -e - .8;
        }
        p.z = Math.max(p.z, -e - 5.2);
      }
      return hit;
    });

    let wasInside = false;
    let saidNear = false;
    sceneUpdaters.push(dt => {
      spillMat.opacity = .26 + .12 * Math.sin(G.T * 1.8);
      for (let i = 0; i < puncts.length; i++) {
        const q = puncts[i];
        q.m.position.y = q.y0 + Math.sin(G.T * 1.6 + q.ph) * .11;
        q.m.rotation.y += dt * .9;
      }
      const inside = me.p.x < -HX + .05 && Math.abs(me.p.z - holeZ) < holeW / 2;
      if (inside && !wasInside) {
        wasInside = true;
        lastVisualT = G.T;
        if (X.noise) X.noise(560, .28, .06, 'bandpass', 240);
        queueSay('dg9', .35, .15);
      } else if (!inside) {
        wasInside = false;
      }
      if (!saidNear && Math.hypot(me.p.x - (-HX), me.p.z - holeZ) < 4.8) {
        saidNear = true;
        queueSay('dg9', .35, .3);
      }
    });
    return { z: holeZ };
  };

  // 在章节 K.room(w, d, h) 的左墙挖出纯白穿人空洞
  const carveChapterWallHole = () => {
    const W = X.W;
    if (!W) return null;
    // 查找 K.room 建出的左墙（位于 x < -1、材质 M.wall、厚度约 0.2）
    let leftWall = null;
    for (let i = 0; i < W.children.length; i++) {
      const o = W.children[i];
      if (!o.isMesh || o.material !== M.wall || !o.geometry || !o.geometry.parameters) continue;
      const p = o.geometry.parameters;
      if (o.position.x < -1.5 && p.width <= .35 && p.depth > 4) {
        leftWall = o;
        break;
      }
    }
    if (!leftWall) return null;

    const p = leftWall.geometry.parameters;
    const wx = leftWall.position.x;
    const wy = leftWall.position.y;
    const wz = leftWall.position.z;
    const roomH = p.height;
    const roomD = p.depth;
    const halfW = Math.abs(wx) - .1;
    const holeZ = wz + .6;
    const holeW = 1.5;
    const holeH = Math.min(2.35, roomH - .45);

    leftWall.visible = false;
    // 隐藏左侧贴墙踢脚线
    for (let i = 0; i < W.children.length; i++) {
      const o = W.children[i];
      if (o.isMesh && o.material === M.trim && o.position.x < -1.5) o.visible = false;
    }

    const zMin = wz - roomD / 2;
    const zMax = wz + roomD / 2;
    const northD = Math.max(.2, (holeZ - holeW / 2) - zMin);
    const southD = Math.max(.2, zMax - (holeZ + holeW / 2));

    addObj(box(.2, roomH, northD, M.wall, wx, wy, zMin + northD / 2), W);
    addObj(box(.2, roomH, southD, M.wall, wx, wy, zMax - southD / 2), W);
    addObj(box(.2, roomH - holeH, holeW, M.wall, wx, holeH + (roomH - holeH) / 2, holeZ), W);

    const lineMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3833 }));
    addObj(box(.04, holeH, .035, lineMat, wx + .11, holeH / 2, holeZ - holeW / 2), W);
    addObj(box(.04, holeH, .035, lineMat, wx + .11, holeH / 2, holeZ + holeW / 2), W);
    addObj(box(.04, .035, holeW, lineMat, wx + .11, holeH, holeZ), W);

    const paperMat = trackMat(new T3.MeshBasicMaterial({ color: 0xfbfaf5, side: T3.DoubleSide }));
    const nicheD = 1.25;
    const mkP = (w, h, x, y, z, rx, ry) => {
      const m = new T3.Mesh(trackGeo(new T3.PlaneGeometry(w, h)), paperMat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, 0);
      addObj(m, W);
      return m;
    };
    mkP(holeW, holeH, wx - nicheD, holeH / 2, holeZ, 0, Math.PI / 2);
    mkP(nicheD, holeH, wx - nicheD / 2, holeH / 2, holeZ - holeW / 2, 0, 0);
    mkP(nicheD, holeH, wx - nicheD / 2, holeH / 2, holeZ + holeW / 2, 0, Math.PI);
    mkP(nicheD, holeW, wx - nicheD / 2, .012, holeZ, -Math.PI / 2, 0);
    mkP(nicheD, holeW, wx - nicheD / 2, holeH, holeZ, Math.PI / 2, 0);

    // 放宽章节左墙边界以允许探身入洞
    const zBack = 2 - roomD + .35;
    X.clamp(pos => {
      const inBand = Math.abs(pos.z - holeZ) < (holeW / 2 - .25);
      const minX = inBand ? -halfW - .95 : -halfW + .35;
      pos.x = clamp(pos.x, minX, halfW - .35);
      if (pos.x < -halfW + .1) {
        pos.z = clamp(pos.z, holeZ - (holeW / 2 - .26), holeZ + (holeW / 2 - .26));
      } else {
        pos.z = clamp(pos.z, zBack, 1.65);
      }
      return null;
    });

    const dotGeo = trackGeo(new T3.SphereGeometry(.03, 10, 8));
    const d1 = addObj(new T3.Mesh(dotGeo, lineMat), W);
    const d2 = addObj(new T3.Mesh(dotGeo, lineMat), W);
    d1.position.set(wx - .45, 1.0, holeZ - .2);
    d2.position.set(wx - .75, 1.45, holeZ + .22);
    sceneUpdaters.push(() => {
      d1.position.y = 1.0 + Math.sin(G.T * 1.9) * .12;
      d2.position.y = 1.45 + Math.cos(G.T * 1.5) * .12;
    });
    queueSay('dg9', .35, 1.8);
    return { z: holeZ };
  };

  // 将一扇 door() 挖空门芯，只剩细红框 + 微亮纯白镂空边，免开门直接穿行
  const hollowDoor = (d, allowWalkThrough) => {
    if (!d || !d.leaf || d.userData._dgHollow) return false;
    d.userData._dgHollow = 1;
    const w = d.w || 1.15;
    const h = d.h || 2.25;
    // 隐藏实心门芯，只留空框
    d.leaf.visible = false;

    // 门框内侧补一圈细红框，保留“红门轮廓”但中间彻底空透
    const t = .065;
    addObj(box(t, h, .07, M.door, -w / 2 + t / 2, h / 2, 0), d);
    addObj(box(t, h, .07, M.door, w / 2 - t / 2, h / 2, 0), d);
    addObj(box(w, t, .07, M.door, 0, h - t / 2, 0), d);
    addObj(box(w, t * .6, .07, M.door, 0, t * .3, 0), d);

    // 门芯中空位置放一圈极淡纸白边缘微光（可穿行）
    const veilMat = trackMat(new T3.MeshBasicMaterial({
      color: 0xfbfaf5, transparent: true, opacity: .16, side: T3.DoubleSide, depthWrite: false
    }));
    const veil = new T3.Mesh(trackGeo(new T3.PlaneGeometry(w - t * 2, h - t * 1.6)), veilMat);
    veil.position.set(0, h / 2, 0);
    addObj(veil, d);

    const rimMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3833 }));
    addObj(box(.016, h - t * 2, .016, rimMat, -w / 2 + t, h / 2, .04), d);
    addObj(box(.016, h - t * 2, .016, rimMat, w / 2 - t, h / 2, .04), d);
    addObj(box(w - t * 2, .016, .016, rimMat, 0, h - t, .04), d);

    if (allowWalkThrough && X.H) {
      X.H.doorOpen = true;
    }

    let said = false;
    const wp = new V3();
    sceneUpdaters.push(() => {
      veilMat.opacity = .11 + .09 * Math.sin(G.T * 2.1);
      if (!said && d.parent) {
        d.getWorldPosition(wp);
        if (Math.hypot(me.p.x - wp.x, me.p.z - wp.z) < 5.5) {
          said = true;
          queueSay('dg9', .35, .3);
        }
      }
    });
    return true;
  };

  // 将场景中的椅子抠掉椅面，只剩四条腿与极细纯白座框
  const hollowChairsInWorld = spawnFallbackInHall => {
    const W = X.W;
    if (!W) return 0;
    let found = 0;

    W.traverse(g => {
      if (!g || !g.isGroup || g.userData._dgChair) return;
      // 识别椅子：同级 children 中存在 4 条细腿 (0.05 x 0.45 x 0.05) 与椅面 (0.52 x 0.06 x 0.52, y≈0.46)
      let seatMesh = null, backMesh = null, legCount = 0;
      for (let i = 0; i < g.children.length; i++) {
        const c = g.children[i];
        if (!c.isMesh || !c.geometry || !c.geometry.parameters) continue;
        const p = c.geometry.parameters;
        if (c.material === M.door && Math.abs(c.position.y - .46) < .07 && p.height < .12 && p.width > .35 && p.depth > .35) {
          seatMesh = c;
        } else if (c.material === M.door && Math.abs(c.position.y - .80) < .10 && p.height > .35 && p.depth < .12) {
          backMesh = c;
        } else if (c.material === M.door && p.width < .10 && p.depth < .10 && p.height > .30) {
          legCount++;
        }
      }
      if (seatMesh && legCount >= 4) {
        g.userData._dgChair = 1;
        seatMesh.visible = false;
        // 40 章纯空椅（没有额外大衣/帽子子节点）连椅背也一并隐藏，仅留四条腿与白框，贴合“只剩四条腿”
        const hasCoat = g.children.length > 7;
        if (backMesh && !hasCoat) backMesh.visible = false;
        found++;

        const lineMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3833 }));
        const yS = seatMesh.position.y;
        const sW = seatMesh.geometry.parameters.width;
        const sD = seatMesh.geometry.parameters.depth;
        const rimG = new T3.Group();
        rimG.position.set(0, yS, 0);
        addObj(rimG, g);
        addObj(box(sW, .022, .022, lineMat, 0, 0, -sD / 2), rimG);
        addObj(box(sW, .022, .022, lineMat, 0, 0, sD / 2), rimG);
        addObj(box(.022, .022, sD, lineMat, -sW / 2, 0, 0), rimG);
        addObj(box(.022, .022, sD, lineMat, sW / 2, 0, 0), rimG);
        const ghost = new T3.Mesh(trackGeo(new T3.PlaneGeometry(sW - .05, sD - .05)), trackMat(new T3.MeshBasicMaterial({
          color: 0xfbfaf5, transparent: true, opacity: .28, side: T3.DoubleSide, depthWrite: false
        })));
        ghost.rotation.x = -Math.PI / 2;
        addObj(ghost, rimG);

        // 让消失的椅面白框轻微上下呼吸
        sceneUpdaters.push(() => {
          rimG.position.y = yS + Math.sin(G.T * 2.0) * .018;
          ghost.material.opacity = .18 + .14 * Math.sin(G.T * 2.0);
        });
      }
    });

    // 主走廊若本来没有椅子，靠左墙摆一把“只剩四条腿的空座椅”让后果一眼可见
    if (!found && spawnFallbackInHall) {
      const c = new T3.Group();
      for (const x of [-.22, .22]) {
        for (const z of [-.22, .22]) {
          box(.05, .45, .05, M.door, x, .225, z, c);
        }
      }
      const lineMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3833 }));
      const rim = new T3.Group();
      rim.position.y = .46;
      c.add(rim);
      box(.52, .02, .02, lineMat, 0, 0, -.26, rim);
      box(.52, .02, .02, lineMat, 0, 0, .26, rim);
      box(.02, .02, .52, lineMat, -.26, 0, 0, rim);
      box(.02, .02, .52, lineMat, .26, 0, 0, rim);
      const ghostMat = trackMat(new T3.MeshBasicMaterial({
        color: 0xfbfaf5, transparent: true, opacity: .30, side: T3.DoubleSide, depthWrite: false
      }));
      const ghost = new T3.Mesh(trackGeo(new T3.PlaneGeometry(.46, .46)), ghostMat);
      ghost.rotation.x = -Math.PI / 2;
      rim.add(ghost);
      c.position.set(-4.7, 0, -10.4);
      c.rotation.y = .42;
      addObj(c, W);
      found = 1;

      let said = false;
      sceneUpdaters.push(() => {
        rim.position.y = .46 + Math.sin(G.T * 2.0) * .018;
        ghostMat.opacity = .18 + .15 * Math.sin(G.T * 2.0);
        if (!said && Math.hypot(me.p.x - (-4.7), me.p.z - (-10.4)) < 4.5) {
          said = true;
          queueSay('dg9', .35, .3);
        }
      });
    } else if (found > 0) {
      queueSay('dg9', .35, 1.4);
    }
    return found;
  };

  // 主走廊 dgWord === 'room' 时顺带移走两块天花板透下白纸光
  const carveHallCeilingGap = () => {
    const H = X.H;
    const W = X.W;
    if (!H || !H.cm || !H.cp || !W) return;
    const m4 = new T3.Matrix4();
    let changed = false;
    for (let i = 0; i < H.cp.length; i++) {
      const q = H.cp[i];
      if (Math.hypot(q[0] - (-1), q[1] - (-12)) < 1.6) {
        m4.makeTranslation(q[0], 900, q[1]);
        H.cm.setMatrixAt(i, m4);
        changed = true;
      }
    }
    if (changed) {
      H.cm.instanceMatrix.needsUpdate = true;
      const beamMat = trackMat(new T3.MeshBasicMaterial({
        color: 0xfbfaf5, transparent: true, opacity: .20, side: T3.DoubleSide, depthWrite: false
      }));
      const beam = new T3.Mesh(trackGeo(new T3.PlaneGeometry(2.2, 4.6)), beamMat);
      beam.position.set(-1, 2.3, -12);
      beam.rotation.y = .4;
      addObj(beam, W);
      sceneUpdaters.push(() => {
        beamMat.opacity = .14 + .09 * Math.sin(G.T * 1.5);
      });
    }
  };

  // 字幕空词替换与轻卡顿（在 watch(dt) 中运行，无需额外监听）
  const stepCaptionBlank = dt => {
    if (capShakeT > 0) {
      capShakeT -= dt;
      const cap = $('#cap');
      if (cap) {
        if (capShakeT <= 0) {
          cap.style.transform = '';
        } else {
          const dx = Math.sin(capShakeT * 95) * 4.5 * (capShakeT / .14);
          cap.style.transform = `translateX(${dx.toFixed(1)}px)`;
        }
      }
    }

    const L = mem();
    if (!L.dug || G.stage === 'dg') return;
    if (!busy()) {
      lastCapZh = '';
      lastCapEn = '';
      return;
    }
    const word = DG_PATTERNS[L.dgWord] ? L.dgWord : 'wall';
    const pat = DG_PATTERNS[word];
    const zhEl = $('#zh');
    const enEl = $('#en');
    let hit = false;

    if (zhEl) {
      const t = zhEl.textContent || '';
      if (t && t !== lastCapZh) {
        pat.zh.lastIndex = 0;
        if (pat.zh.test(t)) {
          pat.zh.lastIndex = 0;
          const nt = t.replace(pat.zh, '____');
          zhEl.textContent = nt;
          lastCapZh = nt;
          hit = true;
        } else {
          lastCapZh = t;
        }
      }
    }
    if (enEl) {
      const t = enEl.textContent || '';
      if (t && t !== lastCapEn) {
        pat.en.lastIndex = 0;
        if (pat.en.test(t)) {
          pat.en.lastIndex = 0;
          const nt = t.replace(pat.en, '____');
          enEl.textContent = nt;
          lastCapEn = nt;
          hit = true;
        } else {
          lastCapEn = t;
        }
      }
    }

    if (hit) {
      capShakeT = .14;
      lastVisualT = G.T;
      FX.tick();
      tone(250, .065, .04, 'triangle', 180);
    }
  };

  // ==========================================================================
  // 3. mt 后果：崩簧余震（fast）与慢半拍余波（slow）
  // ==========================================================================
  const spawnPlasterChips = (cx, cz, spreadX, spreadZ, ceilingY, sharedGeo) => {
    const W = X.W;
    if (!W) return;
    const chipGeo = sharedGeo || trackGeo(new T3.BoxGeometry(.055, .024, .055));
    const chips = [];
    for (let i = 0; i < 3; i++) {
      const m = new T3.Mesh(chipGeo, M.wall);
      m.castShadow = false;
      m.position.set(
        cx + (R() - .5) * spreadX,
        ceilingY - .15 - R() * .4,
        cz + (R() - .5) * spreadZ
      );
      m.rotation.set(R() * 3, R() * 3, R() * 3);
      addObj(m, W);
      chips.push({ m, vx: (R() - .5) * .6, vy: -.3 - R() * .5, vz: (R() - .5) * .6, t: 0 });
    }
    const mySid = sessionId;
    const myW = W;
    run(function* () {
      let prev = G.T;
      while (mySid === sessionId && X.W === myW && chips.length) {
        yield 0;
        const d = Math.min(.05, Math.max(0, G.T - prev));
        prev = G.T;
        for (let i = chips.length - 1; i >= 0; i--) {
          const c = chips[i];
          c.t += d;
          c.vy -= 11 * d;
          c.m.position.x += c.vx * d;
          c.m.position.y += c.vy * d;
          c.m.position.z += c.vz * d;
          c.m.rotation.x += 5 * d;
          c.m.rotation.z += 4 * d;
          if (c.m.position.y <= .02) {
            c.m.position.y = .02;
            c.vy = Math.abs(c.vy) > .9 ? -c.vy * .28 : 0;
            c.vx *= .4;
            c.vz *= .4;
          }
          if (c.t > 4.2) {
            if (c.m.parent) c.m.parent.remove(c.m);
            const idx = ownObjs.findIndex(it => it.o === c.m);
            if (idx >= 0) ownObjs.splice(idx, 1);
            chips.splice(i, 1);
          }
        }
      }
    });
  };

  // 震落五星房中一颗松动的金星（保留其他星可正常点击评分，绝不卡关）
  const dropLooseStarInRoom = () => {
    const H = X.H;
    if (!H || !H.stars || H.stars.done || !H.stars.length) return false;
    // 从最右侧挑选一颗尚未被震落的金星（留足至少 4 颗给玩家点）
    let target = null;
    for (let i = H.stars.length - 1; i >= 1; i--) {
      const s = H.stars[i];
      if (s && s.parent && !s.userData._mtDropped) {
        target = s;
        break;
      }
    }
    if (!target) return false;
    target.userData._mtDropped = 1;
    const y0 = target.position.y;
    const z0 = target.position.z;
    const rz0 = target.rotation.z;
    FX.creak();
    tween(.35, k => {
      target.rotation.z = rz0 + Math.sin(k * 28) * .22;
    }, x => x, () => {
      tween(.52, k => {
        target.position.y = lerp(y0, .14, k * k);
        target.position.z = lerp(z0, z0 + .65, k);
        target.rotation.x = -Math.PI / 2 * k;
        target.rotation.z = rz0 + .8 * k;
      }, x => x, () => {
        FX.ding();
        FX.bump();
        me.shake = Math.max(me.shake, .045);
      });
    });
    return true;
  };

  // 震晃或震落 pages 走廊里的“待写”牌匾
  const rattlePlatesInPages = pulseCount => {
    const plates = G.plates || (G.LO && typeof G.LO.plates === 'function' ? G.LO.plates() : null);
    if (!plates || !plates.length) return false;
    // 优先找离玩家最近、尚未掉落的待写牌
    let pick = null, bestD = 1e9;
    for (let i = 0; i < plates.length; i++) {
      const p = plates[i];
      if (!p || !p.l || p.k >= 3 || p._mtDropped) continue;
      const d = Math.abs(p.z - me.p.z);
      if (d < bestD) { bestD = d; pick = p; }
    }
    if (!pick) return false;
    if (G.LO && typeof G.LO.crack === 'function') {
      const nextLv = Math.min(3, (pick.k || 0) + 1);
      G.LO.crack(pick, nextLv);
      return true;
    }
    // 无 crack 钩子时直接轻晃，累计两次后震落在地
    const l = pick.l;
    const y0 = l.position.y;
    const rz0 = l.rotation.z;
    pick._mtHits = (pick._mtHits || 0) + 1;
    if (pick._mtHits < 2 && pulseCount < 2) {
      FX.bump();
      tween(.42, k => {
        l.rotation.z = lerp(rz0, -.22, k);
      }, X.bounce);
    } else {
      pick._mtDropped = 1;
      FX.creak();
      tween(.55, k => {
        l.position.y = lerp(y0, .52, k * k);
        l.position.x = pick.s * (6 - .012 - .5 * k);
        l.rotation.z = lerp(rz0, rz0 + .65, k);
      }, x => x, () => {
        FX.slam(.45);
        me.shake = Math.max(me.shake, .04);
      });
    }
    return true;
  };

  // 安装崩簧余震周期步进
  const installFastAftershock = mode => {
    const L = mem();
    const interval = clamp((L.mtPeriod || .45) * 6.4, 2.8, 4.5);
    const sharedChipGeo = trackGeo(new T3.BoxGeometry(.055, .024, .055));
    let timer = 1.6;
    let pulses = 0;
    let starDropped = false;

    const triggerMt9 = () => {
      if (!L.mtAfterSeen) {
        queueSay('mt9', .35, .25, () => { mem().mtAfterSeen = 1; });
      }
    };

    sceneUpdaters.push(dt => {
      if (G.stage === 'mt' || G.stage === 'fall' || G.stage === 'moon') return;
      timer -= dt;
      if (timer > 0) return;
      timer = interval;
      pulses++;
      lastVisualT = G.T;

      // 节拍余震：轻颤 + 低频发条轻响 + 掉墙皮
      me.shake = Math.max(me.shake, .036);
      FX.tick();
      tone(108, .22, .055, 'triangle', 70);
      const ceilY = mode === 'chapter' ? 4.1 : 4.55;
      spawnPlasterChips(me.p.x, me.p.z - 2.6, 4.2, 4.0, ceilY, sharedChipGeo);

      if (mode === 'hall' && X.H) {
        // 晃动主走廊 4380 牌
        if (X.H.board) {
          const b = X.H.board;
          const r0 = b.rotation.z;
          tween(.38, k => {
            b.rotation.z = r0 + Math.sin(k * 20) * .065 * (1 - k);
          });
        }
        // 玩家走进五星房（或已切入 room）时震落松动金星
        if (!starDropped && (G.stage === 'room' || me.p.z < -(X.H.Ln || 50) - .4)) {
          starDropped = dropLooseStarInRoom();
        }
        triggerMt9();
      } else if (mode === 'room') {
        if (!starDropped) starDropped = dropLooseStarInRoom();
        triggerMt9();
      } else if (mode === 'pages') {
        rattlePlatesInPages(pulses);
        triggerMt9();
      } else if (mode === 'chapter') {
        // 章节房间里轻晃可交互道具（如 39 章木牌或 40 章椅子）
        const W = X.W;
        if (W) {
          for (let i = 0; i < W.children.length; i++) {
            const o = W.children[i];
            if (o && o.isGroup && !o.userData._mtShaking && o.position.z < -3) {
              o.userData._mtShaking = 1;
              const r0 = o.rotation.z;
              tween(.36, k => {
                o.rotation.z = r0 + Math.sin(k * 18) * .045 * (1 - k);
              }, x => x, () => { o.userData._mtShaking = 0; });
              break;
            }
          }
        }
        triggerMt9();
      }
    });
  };

  // 安装慢半拍余波（慢速微尘 + mtScale=0.42 + 无钩子球速减速补偿）
  const installSlowAfterwave = mode => {
    const L = mem();
    const W = X.W;
    L.mtScale = .42;
    L._mtStepHook = 0;

    // 柔和下调跳跃重力，让脚感与落物同频发慢（退场时自动还原）
    if (G.stage !== 'moon' && G.stage !== 'fall') {
      savedGravity = 15;
      me.g = 11.2;
      gravityPatched = true;
    }

    // 生成半空极慢沉降的灰尘颗粒（纯小方块，零贴图）
    const dustMat = trackMat(new T3.MeshBasicMaterial({
      color: 0xf4efe4, transparent: true, opacity: .55
    }));
    const dustGeo = trackGeo(new T3.BoxGeometry(.032, .032, .032));
    const dusts = [];
    const spanX = mode === 'chapter' ? 8 : 10;
    const spanZ = mode === 'hall' ? 28 : 12;
    const baseZ = mode === 'paper' ? 0 : -spanZ * .45;

    if (W) {
      for (let i = 0; i < 16; i++) {
        const m = new T3.Mesh(dustGeo, dustMat);
        m.castShadow = false;
        m.position.set(
          (R() - .5) * spanX,
          .4 + R() * 3.4,
          baseZ + (R() - .5) * spanZ
        );
        addObj(m, W);
        dusts.push({
          m,
          vy: .09 + R() * .08,
          ph: R() * 6.28,
          x0: m.position.x,
          z0: m.position.z
        });
      }
    }

    let announced = false;
    let slowBeatT = 0;

    sceneUpdaters.push(dt => {
      if (G.stage === 'mt') return;
      L.mtScale = .42;
      slowBeatT += dt;
      if (slowBeatT > 4.2) {
        slowBeatT = 0;
        lastVisualT = G.T;
        // 慢拍呼吸声极轻点缀
        tone(220, .32, .022, 'sine', 196);
      }

      // 慢速微尘飘落（若在白纸上，围绕玩家周边循环）
      for (let i = 0; i < dusts.length; i++) {
        const d = dusts[i];
        d.m.position.y -= d.vy * dt;
        if (d.m.position.y < .15) {
          d.m.position.y = 3.6 + R() * .5;
          if (mode === 'paper') {
            d.x0 = me.p.x + (R() - .5) * 9;
            d.z0 = me.p.z + (R() - .5) * 9;
          }
        }
        d.m.position.x = d.x0 + Math.sin(G.T * .55 + d.ph) * .18;
        d.m.position.z = d.z0 + Math.cos(G.T * .45 + d.ph) * .14;
        d.m.rotation.y += dt * .4;
      }
      dustMat.opacity = .38 + .22 * Math.sin(G.T * .9);

      // 若宿主 loose.js 尚未接入 mtScale 钩子但露出了 balls()，做温和逆向位移补偿使球类真变慢
      if (!L._mtStepHook && G.LO && typeof G.LO.balls === 'function') {
        try {
          const balls = G.LO.balls();
          if (balls && balls.length) {
            for (let i = 0; i < balls.length; i++) {
              const b = balls[i];
              if (!b || b.orbit) continue;
              b.x -= (b.vx || 0) * dt * .52;
              b.z -= (b.vz || 0) * dt * .52;
              if (b.o) b.o.position.set(b.x, b.y, b.z);
            }
          }
        } catch (e) {}
      }

      if (!announced && !L.mtAfterSeen) {
        announced = true;
        queueSay('mt9', .35, 2.0, () => { mem().mtAfterSeen = 1; });
      }
    });
  };

  // ==========================================================================
  // 4. 场景组装入口：hall() / chapter(n) 以及自动识别的 pages / room / paper
  // ==========================================================================
  const hall = () => {
    ensureLines();
    cleanupScene();
    const W = X.W;
    if (!W) return;
    activeW = W;
    builtW = W;
    lastStage = G.stage;
    lastVisualT = G.T;

    const L = mem();

    // 1) wl 后果：尾随物减半 + 永久自转小门圈（顺时针 omega < 0，西侧切线指向后门）
    if (L.wlHalf) applyWlHalf();
    const rings = L.wlRing || 0;
    if (rings >= 1) {
      // 放在主走廊中段偏右，避开左墙猫尾(-6,-13)与右前4380牌(2.35,-4.2)，靠近小月球(.85,-9.6)
      spawnSpinRing(2.85, -13.4, 1.18, -1.68, true);
      if (rings >= 2 && X.H && (X.H.Ln || 0) >= 34) {
        spawnSpinRing(-2.75, -26.2, 1.12, 1.55, true);
      }
    }

    // 2) dg 后果：按最后抠掉的实体词呈现纯白空洞或缺失物件
    if (L.dug) {
      const w = L.dgWord || 'wall';
      if (w === 'wall') {
        carveHallWallHole();
      } else if (w === 'door') {
        if (X.H && X.H.door) hollowDoor(X.H.door, true);
        if (X.H && X.H.back) hollowDoor(X.H.back, false);
      } else if (w === 'chair') {
        hollowChairsInWorld(true);
      } else if (w === 'room') {
        carveHallWallHole();
        carveHallCeilingGap();
      }
    }

    // 3) mt 后果：崩簧余震 / 慢半拍余波
    if (L.mtAfter === 'fast') {
      installFastAftershock('hall');
    } else if (L.mtAfter === 'slow') {
      installSlowAfterwave('hall');
    }
  };

  const chapter = n => {
    ensureLines();
    cleanupScene();
    const myW = X.W;
    if (!myW) return;
    activeW = myW;
    builtW = myW;
    lastStage = G.stage;
    lastVisualT = G.T;
    const mySid = sessionId;

    // 章节 c.play(KIT) 是协程，下一帧才把 K.room()、椅子、门建出来，因此等场景建好后再接管后果
    run(function* () {
      const t0 = G.T;
      yield 0;
      while (mySid === sessionId && X.W === myW && myW.children.length < 2 && G.T - t0 < 2.0) {
        yield 0;
      }
      if (mySid !== sessionId || X.W !== myW) return;

      const L = mem();
      // 若第 40 章切进了推椅子俯视小游戏（L.push 已建立），不破坏推椅网格，仅保留温和慢尘/余震
      const isChairsGame = !!(n === 40 && L.push && L.push.up);

      // 1) wl 自转小门圈放在章节房间角落
      if ((L.wlRing || 0) >= 1 && !isChairsGame) {
        const rx = n === 39 ? 3.15 : 2.75;
        const rz = n === 39 ? -3.1 : -7.5;
        spawnSpinRing(rx, rz, .88, -1.6, false);
      }

      // 2) dg 缺掉物件
      if (L.dug && !isChairsGame) {
        const w = L.dgWord || 'wall';
        if (w === 'wall' || w === 'room') {
          carveChapterWallHole();
        } else if (w === 'door') {
          let hitDoor = false;
          myW.traverse(o => {
            if (o && o.leaf && !o.userData._dgHollow) {
              if (hollowDoor(o, false)) hitDoor = true;
            }
          });
          if (hitDoor) queueSay('dg9', .35, 1.2);
        } else if (w === 'chair') {
          hollowChairsInWorld(false);
        }
      }

      // 3) mt 余波
      if (L.mtAfter === 'fast') {
        installFastAftershock('chapter');
      } else if (L.mtAfter === 'slow') {
        installSlowAfterwave('chapter');
      }
    });
  };

  // 当玩家进入前面章节走廊 (pages) 时自动布置后果
  const applyPages = () => {
    const W = X.W;
    if (!W || pagesAppliedW === W) return;
    pagesAppliedW = W;
    const L = mem();
    if ((L.wlRing || 0) >= 1) {
      spawnSpinRing(2.8, -5.6, 1.05, -1.6, false);
    }
    if (L.dug) {
      const w = L.dgWord || 'wall';
      if (w === 'door') {
        if (X.H && X.H.door) hollowDoor(X.H.door, false);
        if (G.doors && G.doors.length) {
          for (let i = 0; i < G.doors.length; i++) hollowDoor(G.doors[i], false);
        }
      } else if (w === 'wall' || w === 'room') {
        carveHallWallHole();
      }
    }
    if (L.mtAfter === 'fast') {
      installFastAftershock('pages');
    } else if (L.mtAfter === 'slow') {
      installSlowAfterwave('pages');
    }
  };

  // 当玩家进入五星房 (room) 时自动承接 mt 余震震落松动金星与 dg 空门
  const applyRoom = () => {
    const W = X.W;
    if (!W || roomAppliedW === W) return;
    roomAppliedW = W;
    const L = mem();
    if (L.dug && L.dgWord === 'door' && X.H && X.H.door) {
      hollowDoor(X.H.door, true);
    }
    // 若是从 toRoom() 进来的新世界（hall() 没跑过），补挂 mt 余波
    if (builtW !== W) {
      if (L.mtAfter === 'fast') installFastAftershock('room');
      else if (L.mtAfter === 'slow') installSlowAfterwave('room');
    }
  };

  // 当玩家进入未写白纸 (paper) 时承接 mt 慢半拍余波
  const applyPaper = () => {
    const W = X.W;
    if (!W || paperAppliedW === W) return;
    paperAppliedW = W;
    const L = mem();
    if (L.mtAfter === 'slow') {
      installSlowAfterwave('paper');
    } else if (L.mtAfter === 'fast') {
      installFastAftershock('chapter');
    }
  };

  // ==========================================================================
  // 5. watch(dt)：每帧触发条件监测（mtJumps / mtInterrupts）与动态后果步进
  // ==========================================================================
  // 排除不该统计跳/转身打断的特殊玩法与无行走场景，防止正常玩家误触发
  const IGNORE_MT_STAGE = {
    mt: 1, wl: 1, dg: 1, na: 1, nb: 1, nc: 1,
    margin: 1, fall: 1, moon: 1, void: 1, alone: 1, town: 1
  };

  // 连跳状态
  let prevAir = false;
  let prevGJumpCount = G.jumps || 0;
  let lastJumpT = -99;
  let jumpStreak = 0;
  let quietSince = 0;

  // 打断状态（旁白刚开口就转身往回走）
  let prevBusy = false;
  let prevSaidLen = G.said ? G.said.length : 0;
  let prevVoiceId = '';
  let utterId = 0;
  let utterStartT = -99;
  let utterCounted = false;
  let baseFx = 0;
  let baseFz = -1;
  let baseYaw = 0;
  let turnedBack = false;
  let retreatTime = 0;
  let retreatDist = 0;
  let lastInterruptT = -99;

  const resetUtterWatch = () => {
    utterId++;
    utterStartT = G.T;
    utterCounted = false;
    turnedBack = false;
    retreatTime = 0;
    retreatDist = 0;
    // 以旁白开口瞬间玩家的移动朝向（若静止则以视线朝向）作为“原本方向”
    const sp = Math.hypot(me.v.x, me.v.z);
    if (sp > .7) {
      baseFx = me.v.x / sp;
      baseFz = me.v.z / sp;
      baseYaw = Math.atan2(-baseFx, -baseFz);
    } else {
      baseYaw = me.yaw;
      baseFx = -Math.sin(me.yaw);
      baseFz = -Math.cos(me.yaw);
    }
  };

  const watch = dt => {
    if (!dt || dt <= 0) return;
    const step = Math.min(dt, .05);
    const L = mem();

    // 1) 侦测世界切换：一旦宿主调用 clearWorld() 换了 X.W，先彻底清理旧场景残留
    if (X && X.W !== activeW) {
      cleanupScene();
    }

    // 2) 自动衔接宿主未显式回调 hall()/chapter() 的 pages / room / paper 阶段
    if (G.stage !== lastStage) {
      lastStage = G.stage;
      if (G.stage === 'pages') applyPages();
      else if (G.stage === 'room') applyRoom();
      else if (G.stage === 'paper') applyPaper();
    } else if (G.stage === 'pages' && pagesAppliedW !== X.W) {
      applyPages();
    } else if (G.stage === 'room' && roomAppliedW !== X.W) {
      applyRoom();
    } else if (G.stage === 'paper' && paperAppliedW !== X.W) {
      applyPaper();
    }

    // 3) 顺带维护 play_dg.when() 的可选静止计时
    if (!L.dug) {
      if (G.stage === 'void' && G.bad >= 2) {
        L.voidWait = G.still || 0;
      } else if (L.voidWait) {
        L.voidWait = 0;
      }
      if (G.stage === 'paper') {
        L.paperStill = G.still || 0;
      } else if (L.paperStill) {
        L.paperStill = 0;
      }
    }

    // 4) 推进当前场景所有后果动画/物理
    for (let i = 0; i < sceneUpdaters.length; i++) {
      try { sceneUpdaters[i](step); } catch (e) {}
    }

    // 5) 处理 dg 字幕空词与轻卡顿
    stepCaptionBlank(step);

    // 6) 若处于可触发 mt 的普通叙事场景，精准统计 mtJumps 与 mtInterrupts
    const speaking = !!busy();
    const curSaidLen = G.said ? G.said.length : 0;
    let curVoiceId = '';
    let curVoiceT = -1;
    if (X && typeof X.voice === 'function') {
      try {
        const v = X.voice();
        if (v) {
          curVoiceId = v.id || '';
          curVoiceT = typeof v.t === 'number' ? v.t : -1;
        }
      } catch (e) {}
    }

    // 识别“新一句旁白刚开口”
    const newVoice = speaking && (
      !prevBusy ||
      curSaidLen > prevSaidLen ||
      (curVoiceId && curVoiceId !== prevVoiceId)
    );
    if (newVoice) {
      resetUtterWatch();
      if (curVoiceT >= 0 && curVoiceT < 1.5) {
        utterStartT = G.T - curVoiceT;
      }
    }
    prevBusy = speaking;
    prevSaidLen = curSaidLen;
    prevVoiceId = curVoiceId;

    const airNow = !!me.air;
    const gJumpsNow = G.jumps || 0;
    const canTrackMt = !L.mtDone && !G.quiet && me.on && !IGNORE_MT_STAGE[G.stage];

    if (!canTrackMt) {
      prevAir = airNow;
      prevGJumpCount = gJumpsNow;
      if ((L.mtJumps || 0) < 4) jumpStreak = 0;
      return;
    }

    // ---- 6a. 监测 mtJumps：旁白说话期间连续起跳（防散跳/误碰）
    const jumped = (
      (!prevAir && airNow && me.v.y > 2.2) ||
      (gJumpsNow > prevGJumpCount)
    ) && (G.T - lastJumpT > .28);

    prevAir = airNow;
    prevGJumpCount = gJumpsNow;

    if (speaking) {
      quietSince = 0;
      if (jumped) {
        // 两次起跳间隔 <= 2.8s 视为连续起跳，否则重新起算
        if (G.T - lastJumpT <= 2.8) {
          jumpStreak++;
        } else {
          jumpStreak = 1;
        }
        lastJumpT = G.T;
        if ((L.mtJumps || 0) < 4) {
          L.mtJumps = Math.min(4, jumpStreak);
        }
      } else if (jumpStreak > 0 && G.T - lastJumpT > 2.8 && (L.mtJumps || 0) < 4) {
        jumpStreak = 0;
        L.mtJumps = 0;
      }
    } else {
      quietSince += step;
      // 旁白安静超过 1.8s 且未满 4 次，连跳断掉清零（相邻两句换气间隔通常 0.35s~1.2s，不误清）
      if (quietSince > 1.8 && (L.mtJumps || 0) < 4) {
        jumpStreak = 0;
        L.mtJumps = 0;
      }
    }

    // ---- 6b. 监测 mtInterrupts：旁白刚开口（<= 3.8s）立刻大角度转身（>= 115°）并真往回走（>= 0.85m）
    if (speaking && !utterCounted && (L.mtInterrupts || 0) < 3) {
      const sinceStart = G.T - utterStartT;
      if (sinceStart >= .08 && sinceStart <= 3.8 && G.T - lastInterruptT > 2.4) {
        const yawDelta = Math.abs(angDiff(me.yaw, baseYaw));
        if (yawDelta >= 2.0) turnedBack = true;

        if (turnedBack) {
          // 沿与原朝向相反的方向移动速度分量
          const backSpeed = -(me.v.x * baseFx + me.v.z * baseFz);
          if (backSpeed > 1.25) {
            retreatTime += step;
            retreatDist += backSpeed * step;
            if (retreatTime >= .45 && retreatDist >= .85) {
              utterCounted = true;
              lastInterruptT = G.T;
              L.mtInterrupts = (L.mtInterrupts || 0) + 1;
            }
          } else {
            retreatTime = Math.max(0, retreatTime - step * .5);
          }
        }
      }
    }
  };

  return { hall, chapter, watch };
};

/*
我自己觉得最可能出错的三处：
1. loose.js 钩子未接入时的物理降级边界：
   loose.js 原本没有把滚动球列表 B、待写牌列表 PL、crack() 和白纸写字速度系数暴露给外部。
   本文件虽然做了无钩子不报错的兜底（无 balls() 时小门圈仍能旋转并轻推玩家；无 crack() 时直接晃落 G.plates；无 _mtStepHook 时对 balls() 做速度回拉补偿），
   但如果宿主迟迟不按开头注释给 loose.js 暴露 balls()，玩家把小月球或苹果踢进自转小门圈时就无法真正获得切线弹射加速；
   同理，若 loose.js 的 write() 不乘 (L.mtScale || 1)，未写白纸上的旁白写字速度也不会真的减半。
2. dgWord === 'wall' 在主走廊与章节房间里替换 X.clamp 的耦合风险：
   game.js 没有暴露原 hallClamp，本文件为了让人能真正钻进左墙纯白空洞，重写了一份与当前 game.js 等价的边界约束并通过 X.clamp 挂上；
   如果后续 game.js 修改了主走廊尺寸（HX=6）、后门边界或 4380 牌碰撞逻辑，或者某新章节不是用标准 K.room(w, d, h) 建房却也触发了 carveChapterWallHole()，
   这里的自写 clamp 可能会与新房间几何边界或自定义障碍物出现轻微偏差（例如把 39 章或后续新章节的额外墙体碰撞覆盖掉）。
3. 旁白连跳（mtJumps）与主走廊跳高路线（jumpRoute）的天然冲突，以及字幕空词替换的轮询时序：
   game.js 主走廊的 watch() 只要检测到 G.jumps > 0 就会在第一跳立刻切入 jumpRoute() 上月球，因此在主走廊里几乎无法完成“连跳 4 次”，
   玩家实际只能在前面章节走廊（pages）、具体章节（39/40）或五星房（room）里攒满 mtJumps；
   此外，dg 的字幕空词替换是在 watch(dt) 轮询修改 #zh/#en 的 textContent，如果在 game.js 的 show() 刚更新字幕后的同一帧渲染与下一帧 sim() 之间，
   高刷屏上可能会有一帧极短的原词闪现后再变成 ____，同时若同一句台词切页（| 分段）的两段文本恰好完全相同，lastCapZh 去重判断会跳过第二次卡顿音效。
*/

// 抠字漏墙（文字冒险，台词前缀 dg）
//
// 新增/读取的 G.L 记忆字段：
//   G.L.dug         0 | 1，是否已完成过「抠字漏墙」（防重复触发）
//   G.L.dgWord      'wall' | 'door' | 'chair' | 'room'，玩家最后抠掉的实体词，供主走廊与后续章节生成纯白空洞与字幕空词卡顿
//   G.L.dgCount     数字，本次抠空的实体词数量
//   G.L.dgAuto      0 | 1，是否由旁白手抖漏字/自动穿洞脱身
//   G.L.voidWait    可选数字（秒），五星房二次一星删光场景后（G.stage === 'void'）既不离开也不点星的停留时长；>= 10 触发
//   G.L.paperStill  可选数字（秒），进入未写白纸（G.stage === 'paper'）后停步不动的时长；>= 12 触发
//                   （若宿主未单独维护 voidWait / paperStill，when() 也会直接检查 G.stage / G.bad / G.still）

window.PLAY_dg = K => {
  const { T3, M, C, box, door, tone, FX, me, run, tween, fade, say, busy, hush, G, home, X } = K;
  const $ = s => document.querySelector(s);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);

  // 兜底写入 dg1..dg9 台词（若 lines.js 尚未合入，避免 game.js 的 speak() 读到 undefined）
  const DG_LINES = {
    dg1: ['Three dimensions felt rather loud.|A clean page suits a gentleman better.', '三维画面太吵闹了。|干干净净的纯文字才体面。'],
    dg2: ['You looked at the door. It stayed red.|How reassuring literature is.', '你看了眼门，它依然很红。|文学就是这么让人踏实。'],
    dg3: ['A slight misprint on that button.|There. Wright happily said yes.', '那个按钮刚才印错了。|改好了，莱特痛快地说了行。'],
    dg4: ['Take your time reading the wall.|Careful, that word looks a bit loose.', '慢慢读这面墙，不着急。|留神，那个字看着有点松。'],
    dg5: ['Hands off the prose, please.|You have left a draught in the brick.', '请别动手抠正文。|好端端的砖墙叫你抠漏风了。'],
    dg6: ['A very thick, solid, reliable wall.|Stop picking at the adjectives.', '这是一面厚实稳固的真砖墙。|别连形容词一块抠啊。'],
    dg7: ['Half the sentence is missing now.|I can barely keep the roof up.', '半句话都被你抠没了。|房顶我都快托不住了。'],
    dg8: ['Nothing left to read at all.|Crawl through the blank, then.', '整间屋子都读空了。|行吧，从空白里钻出去。'],
    dg9: ['Mind the gap by the ____.|Someone mislaid the noun earlier.', '留神那块空着的____。|前面有人把词给弄丢了。'],
    dg10: ['Wright tossed my best adjectives on the floor.|Those took a fortnight. Pick a brick instead.', '莱特顺手就把我最得意的修饰词扔地上了。|琢磨了半个月呢。要抠抠那堵砖墙去。'],
    dg11: ['That white crack is definitely meant for air.|Stop staring at it. I barely skimped on plaster.', '墙上那道白缝本来就是留着透气的。|别老盯着看，这版灰泥我真没怎么省。'],
    dg12: ['Half a sentence ripped, then polite silence.|Finish it or leave. Those dots make me itch.', '句子拆了一半，莱特倒讲起礼貌停手了。|要抠抠到底。这几颗句号硌得我脚底痒。'],
    dg13: ["The whole page is gone. Still standing here.|Take your time. I haven't drafted outside yet.", '字都散光了，莱特还站着不走。|倒也不急，门外头那段我还没动笔呢。'],
  };
  const ensureLines = () => {
    const tb = X && X.L;
    if (!tb) return;
    for (const id of Object.keys(DG_LINES)) if (!tb[id]) tb[id] = DG_LINES[id];
  };
  ensureLines();

  const when = L => {
    const l = L || G.L || {};
    if (l.dug) return false;
    const voidIdle = (l.voidWait >= 10) || (G.stage === 'void' && G.bad >= 2 && G.still >= 10);
    const paperIdle = (l.paperStill >= 12) || (G.stage === 'paper' && G.still >= 12);
    return !!(voidIdle || paperIdle);
  };

  function* play() {
    ensureLines();
    const L = G.L || (G.L = {});
    const W = X.W;
    G.stage = G.route = 'dg';
    X.H = { solid: false, walls: [], Ln: 0 };
    X.floor(() => 0);
    X.clamp(null);

    // 释放可能存在的鼠标锁定，确保本玩法全程不锁鼠标
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }

    // 保存并调整画布与准星样式，离开时原样恢复
    const cv = X.cv;
    const dotEl = $('#dot');
    const oldCvStyle = cv ? cv.getAttribute('style') : null;
    const oldDotStyle = dotEl ? dotEl.getAttribute('style') : null;
    if (cv) cv.style.pointerEvents = 'none';
    if (dotEl) {
      dotEl.style.opacity = '0';
      dotEl.classList.remove('hot');
    }

    // 淡白纸底光照与雾效（零贴图）
    X.sky(0xf7f5ee, 8, 36);
    X.sun(X.DAY, 0.28);
    X.hemi.intensity = 2.6;
    X.hemi.groundColor.set(0xf2efe6);

    // 本场局部纯色材质（离开时统一 dispose，不碰 K.M 共享材质）
    const localMats = [];
    const mkMat = (Cls, opt) => { const m = new Cls(opt); localMats.push(m); return m; };
    const paperWhite = mkMat(T3.MeshBasicMaterial, { color: 0xfcfbf6, side: T3.DoubleSide });
    const paleWall = mkMat(T3.MeshStandardMaterial, { color: 0xf4f1e8, roughness: 0.96 });
    const paleFloor = mkMat(T3.MeshStandardMaterial, { color: 0xefece3, roughness: 0.95 });
    const paleChair = mkMat(T3.MeshStandardMaterial, { color: 0xd9cfc3, roughness: 0.88 });
    const paleDoor = mkMat(T3.MeshStandardMaterial, { color: 0xd9a89d, roughness: 0.85 });
    const faintLine = mkMat(T3.MeshBasicMaterial, { color: 0xc2bdb2 });
    const holeLine = mkMat(T3.MeshBasicMaterial, { color: 0x45413b });
    const lightSpill = mkMat(T3.MeshBasicMaterial, { color: 0xfffef9, transparent: true, opacity: 0.65, depthWrite: false, side: T3.DoubleSide });

    // ---- 3D 惨白纸底房间（多段 box() 拼墙 + 可拆卸红门 + 可拆卸木椅）
    const RW = 8.4, RD = 7.6, RH = 3.6, FZ = -3.4, BZ = 4.2;
    const fl = box(RW, 0.1, RD, paleFloor, 0, -0.05, (FZ + BZ) / 2, W);
    fl.castShadow = false;

    // 地面与墙角极淡铅笔线框
    const wire = (w, h, d, x, y, z, mat = faintLine, parent = W) => {
      const m = box(w, h, d, mat, x, y, z, parent);
      m.castShadow = m.receiveShadow = false;
      return m;
    };
    wire(RW, 0.012, 0.025, 0, 0.008, FZ + 0.02);
    wire(RW, 0.012, 0.025, 0, 0.008, BZ - 0.02);
    wire(0.025, 0.012, RD, -RW / 2 + 0.02, 0.008, (FZ + BZ) / 2);
    wire(0.025, 0.012, RD, RW / 2 - 0.02, 0.008, (FZ + BZ) / 2);
    for (const sx of [-1, 1]) wire(0.022, RH, 0.022, sx * (RW / 2 - 0.03), RH / 2, FZ + 0.03);

    // 侧墙与后墙
    const sideL = box(0.18, RH, RD, paleWall, -RW / 2 - 0.09, RH / 2, (FZ + BZ) / 2, W);
    const sideR = box(0.18, RH, RD, paleWall, RW / 2 + 0.09, RH / 2, (FZ + BZ) / 2, W);
    const backW = box(RW + 0.36, RH, 0.18, paleWall, 0, RH / 2, BZ + 0.09, W);
    sideL.castShadow = sideR.castShadow = backW.castShadow = false;

    // 屋顶（抠到第二词时开始歪斜透白光）
    const ceilG = new T3.Group();
    ceilG.position.set(0, RH, (FZ + BZ) / 2);
    const ceilMesh = box(RW, 0.1, RD, paleWall, 0, 0.05, 0, ceilG);
    ceilMesh.castShadow = false;
    wire(RW, 0.02, 0.02, 0, -0.01, -RD / 2 + 0.04, faintLine, ceilG);
    W.add(ceilG);

    // 前墙分块拼接（左主墙 A、左中墙 B、门楣 Lintel、右中墙 C、右主墙 D）
    // 门位中心 x = 0.75，宽 1.15，高 2.25
    const doorX = 0.75, dw = 1.15, dh = 2.25;
    const mkWallSeg = (w, h, x, y) => {
      const g = new T3.Group();
      g.position.set(x, y, FZ);
      const b = box(w, h, 0.16, paleWall, 0, 0, 0, g);
      b.castShadow = false;
      wire(w, 0.02, 0.02, 0, -h / 2 + 0.01, 0.085, faintLine, g);
      W.add(g);
      return g;
    };
    const wallA = mkWallSeg(2.3, RH, -3.05, RH / 2);      // x: -4.20 .. -1.90
    const wallB = mkWallSeg(2.075, RH, -0.8625, RH / 2);  // x: -1.90 .. +0.175
    const wallLint = mkWallSeg(dw, RH - dh, doorX, dh + (RH - dh) / 2);
    const wallC = mkWallSeg(2.875, RH, 2.7625, RH / 2);   // x: +1.325 .. +4.20

    // 洞口白面 + 细线框工厂
    const holeOutlines = [];
    const addHoleFrame = (w, h, x, y, z, spill = true) => {
      const g = new T3.Group();
      g.position.set(x, y, z);
      const p = new T3.Mesh(new T3.PlaneGeometry(w, h), paperWhite);
      g.add(p);
      const t = 0.026;
      wire(w + t, t, t, 0, h / 2, 0.015, holeLine, g);
      wire(w + t, t, t, 0, -h / 2, 0.015, holeLine, g);
      wire(t, h + t, t, -w / 2, 0, 0.015, holeLine, g);
      wire(t, h + t, t, w / 2, 0, 0.015, holeLine, g);
      if (spill) {
        const sp = new T3.Mesh(new T3.PlaneGeometry(w * 1.05, 1.9), lightSpill);
        sp.rotation.x = -Math.PI / 2;
        sp.position.set(0, -y + 0.016, 0.98);
        g.add(sp);
      }
      g.scale.y = 0.01;
      W.add(g);
      tween(0.32, k => { g.scale.y = Math.max(0.01, k); }, X.back || ease);
      holeOutlines.push(g);
      return g;
    };

    // 门：复用 K.door()，使用淡化门材质保留红门轮廓
    const dr = door(dw, dh, null, paleDoor);
    dr.position.set(doorX, 0, FZ + 0.06);
    W.add(dr);
    const doorState = { open: 0, hole: null };

    // 椅子：复用 loose.js 的 6-box 结构
    const chG = new T3.Group();
    const chSeat = box(0.52, 0.06, 0.52, paleChair, 0, 0.46, 0, chG);
    const chBack = box(0.52, 0.56, 0.05, paleChair, 0, 0.80, 0.235, chG);
    const chLegs = [];
    for (const lx of [-0.22, 0.22]) for (const lz of [-0.22, 0.22]) {
      chLegs.push(box(0.05, 0.45, 0.05, paleChair, lx, 0.225, lz, chG));
    }
    chG.position.set(-1.65, 0, -1.75);
    chG.rotation.y = 0.52;
    W.add(chG);

    // 墙面细裂纹（发呆 25 秒视觉预告用）
    const seamG = new T3.Group();
    seamG.position.set(-0.9, 1.35, FZ + 0.09);
    const seamLine = new T3.Mesh(new T3.PlaneGeometry(0.04, 2.3), paperWhite);
    seamG.add(seamLine);
    seamG.visible = false;
    W.add(seamG);

    // 旁白补砖用的临时砖块组
    const patchBricks = [];
    const spawnBricks = (cx, cy, count = 4) => {
      for (let i = 0; i < count; i++) {
        const b = box(0.52, 0.22, 0.14, M.white, cx + (R() - 0.5) * 1.1, cy + (R() - 0.5) * 1.0, FZ + 0.06 + i * 0.01, W);
        b.castShadow = false;
        b.rotation.z = (R() - 0.5) * 0.14;
        b.scale.setScalar(0.01);
        tween(0.28, k => b.scale.setScalar(Math.max(0.01, k)), X.back || ease);
        patchBricks.push(b);
      }
    };
    const dropBricks = () => {
      while (patchBricks.length) {
        const b = patchBricks.pop();
        const y0 = b.position.y, rz0 = b.rotation.z, dir = R() < 0.5 ? -1 : 1;
        tween(0.55, k => {
          b.position.y = Math.max(0.11, y0 - 2.6 * k * k);
          b.position.z += 0.018;
          b.rotation.z = rz0 + dir * k * 1.6;
        }, x => x, () => { W.remove(b); });
      }
    };

    // ---- 掉落标点物理（极小黑 SphereGeometry 句号 + 细短 box 逗号）
    const puncts = [];
    const dotGeo = new T3.SphereGeometry(0.046, 10, 8);
    const commaGeo = new T3.BoxGeometry(0.036, 0.11, 0.036);
    const spawnPunct = (n = 3, ox = 0, oz = -2.0) => {
      for (let i = 0; i < n; i++) {
        const isDot = (i % 2 === 0);
        const o = new T3.Mesh(isDot ? dotGeo : commaGeo, M.dark);
        o.castShadow = false;
        o.position.set(ox + (R() - 0.5) * 2.2, 1.45 + R() * 1.15, oz + (R() - 0.5) * 1.1);
        o.rotation.set(R() * 3, R() * 3, R() * 3);
        W.add(o);
        puncts.push({
          o,
          r: isDot ? 0.046 : 0.055,
          vx: (R() - 0.5) * 1.4,
          vy: 0.3 + R() * 0.9,
          vz: 0.4 + R() * 1.3,
          wx: (R() - 0.5) * 8,
          wz: (R() - 0.5) * 8,
          bounces: 0,
        });
      }
    };

    // 撕纸与漏风音效
    const tearSfx = (big = false) => {
      if (X.noise) {
        X.noise(big ? 1600 : 2400, big ? 0.24 : 0.16, big ? 0.26 : 0.18, 'bandpass', big ? 480 : 900);
        X.noise(520, big ? 0.75 : 0.45, big ? 0.12 : 0.07, 'bandpass', 260);
      }
      if (big) { FX.bump(); me.shake = Math.max(me.shake, 0.065); }
      else { FX.tick(); me.shake = Math.max(me.shake, 0.03); }
    };

    // ---- 严格不抢话的旁白队列
    const spoken = {};
    const talkQ = [];
    let sayBusy = false;
    let lastSpeakEndT = G.T;
    const queueTalk = (id, gap = 0.28) => {
      if (!id || spoken[id] || talkQ.some(q => q.id === id)) return;
      spoken[id] = 1;
      talkQ.push({ id, gap });
    };
    run(function* () {
      while (G.stage === 'dg') {
        if (talkQ.length && !busy()) {
          const item = talkQ.shift();
          if (G.stage !== 'dg') return;
          sayBusy = true;
          yield* say(item.id, item.gap);
          sayBusy = false;
        } else {
          yield 0;
        }
      }
    });

    // ---- 状态变量
    const tStart = G.T;
    let phase = 'text';        // 'text' -> 'escape' -> 'done'
    let phaseBStart = 0;
    let lastEventT = G.T;      // 保障每 8 秒内必有旁白或画面变化
    let lastActT = G.T;        // 玩家最后操作时间
    let firstDigT = 0;         // 首次抠实体词时间
    let minorDug = 0;          // 抠掉普通修饰词次数
    let optClicks = 0;
    let saidNoFlipped = false;
    let wallLoose = false;
    let autoTypoDone = false;
    let autoEscalated = false;
    let hintPulse = 0;
    let praiseCount = 0;
    let glideT = 0;
    let gliding = false;
    let autoEscaped = false;
    let lastDug = '';
    const dugSet = new Set();  // 已彻底抠空的实体：'wall' | 'door' | 'chair' | 'room'

    // 实体挖空阶段：0 初始，1 已抠一次并被旁白加形容词补丁，2 彻底抠空
    const ent = {
      wall: { stage: 0, patch: false, adjs: 0 },
      door: { stage: 0, patch: false, adjs: 0 },
      chair: { stage: 0, patch: false, adjs: 0 },
      room: { stage: 0, patch: false, adjs: 0 },
    };

    // 镜头：Phase A 固定平视稍俯，按竖屏自适应后退确保墙、门、椅全入画
    me.p.set(0, 0, 1.5);
    me.yaw = 0;
    me.pitch = 0;
    me.on = false;
    let lensBlend = 1; // 1 = 纸面固定镜头, 0 = 第一人称
    const camPosA = new T3.Vector3();
    const camLook = new T3.Vector3(0, 1.28, FZ);
    const tmpCam = new T3.PerspectiveCamera();
    const fpPos = new T3.Vector3();
    const fpQuat = new T3.Quaternion();
    const fpEuler = new T3.Euler(0, 0, 0, 'YXZ');

    X.lens(() => {
      const asp = X.cam.aspect || 1;
      const pull = asp < 1 ? (1 - asp) * 2.1 : 0;
      const j = me.shake;
      const jx = (R() - 0.5) * 2 * j, jy = (R() - 0.5) * 2 * j;
      camPosA.set(jx, 1.68 + jy, 2.35 + pull);
      tmpCam.position.copy(camPosA);
      tmpCam.lookAt(camLook.x, camLook.y, camLook.z);
      if (lensBlend >= 0.999) {
        X.cam.position.copy(camPosA);
        X.cam.quaternion.copy(tmpCam.quaternion);
      } else {
        fpPos.set(me.p.x + jx, me.p.y + me.eye + jy, me.p.z);
        fpEuler.set(me.pitch, me.yaw, 0, 'YXZ');
        fpQuat.setFromEuler(fpEuler);
        X.cam.position.lerpVectors(fpPos, camPosA, lensBlend);
        X.cam.quaternion.slerpQuaternions(fpQuat, tmpCam.quaternion, lensBlend);
      }
    });

    // ---- 纯 DOM 文字层（复刻 margin() 风格，挂在 cv 之后以保持在 #cap / #ui / #fade 之下）
    const root = document.createElement('div');
    root.style.cssText = 'position:fixed;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:9vh 6vw 23vh;box-sizing:border-box;background:rgba(247,245,238,.36);transition:opacity .7s ease,background .7s ease;pointer-events:auto;user-select:none;-webkit-user-select:none;touch-action:none;';
    if (cv && cv.parentNode) cv.after(root);
    else document.body.appendChild(root);

    const proseBox = document.createElement('div');
    proseBox.style.cssText = 'width:min(640px,88vw);font:500 clamp(17px,2.55vh,23px)/1.92 Georgia,"Songti SC","SimSun","Noto Serif CJK SC",serif;color:#26231f;text-align:left;text-shadow:0 0 12px rgba(247,245,238,.95),0 0 4px rgba(247,245,238,.9);letter-spacing:.03em;transition:opacity .6s ease,transform .6s ease;';
    root.appendChild(proseBox);

    const optRow = document.createElement('div');
    optRow.style.cssText = 'width:min(640px,88vw);margin-top:clamp(18px,3.2vh,34px);display:flex;flex-wrap:wrap;gap:clamp(16px,3.6vw,38px);justify-content:flex-start;font:600 clamp(15px,2.2vh,19px)/1.5 Georgia,"Songti SC","SimSun","Noto Serif CJK SC",serif;color:#2b2927;text-shadow:0 0 10px rgba(247,245,238,.95);transition:opacity .5s ease;';
    root.appendChild(optRow);

    // ---- 正文段落与词块数据模型
    const isEn = () => X.cc() === 2;
    let lastCC = X.cc();

    // 每条 token: { k: 'txt'|'word'|'gap', zh, en, entity?, role?, minor?, gone?, loose?, patch?, el? }
    const paras = [
      [
        { k: 'txt', zh: '你站在一间体面的', en: 'You stand inside a tidy ' },
        { k: 'word', entity: 'room', role: 'noun', zh: '房间', en: 'room' },
        { k: 'txt', zh: '里。', en: '.' },
      ],
      [
        { k: 'txt', zh: '正前方是一面', en: 'Ahead rises a ' },
        { k: 'word', minor: 1, zh: '结实的', en: 'solid ' },
        { k: 'word', entity: 'wall', role: 'noun', zh: '白墙', en: 'white wall' },
        { k: 'txt', zh: '，墙当中嵌着一扇', en: ', with a ' },
        { k: 'word', minor: 1, zh: '安静的', en: 'quiet ' },
        { k: 'word', entity: 'door', role: 'noun', zh: '红门', en: 'red door' },
        { k: 'txt', zh: '，左手边放着一把', en: ' in the middle and a ' },
        { k: 'word', entity: 'chair', role: 'noun', zh: '椅子', en: 'chair' },
        { k: 'txt', zh: '。', en: '.' },
      ],
      [
        { k: 'txt', zh: '一切都写得', en: 'Everything is written ' },
        { k: 'word', minor: 1, zh: '清清楚楚', en: 'plainly' },
        { k: 'txt', zh: '，用不着', en: '; no ' },
        { k: 'word', minor: 1, zh: '三维画面', en: 'third dimension' },
        { k: 'txt', zh: '来凑热闹。', en: ' is needed.' },
      ],
    ];

    const extraParas = []; // 按钮堆出来的新句子（最多保留 3 句防溢出屏幕）
    const pushExtra = (tokens) => {
      extraParas.push(tokens);
      if (extraParas.length > 3) extraParas.shift();
    };

    const options = [
      { id: 'north', zh: '往北', en: 'Go North' },
      { id: 'look', zh: '看门', en: 'Inspect Door' },
      { id: 'praise', zh: '赞美', en: 'Praise' },
      { id: 'no', zh: '说不', en: 'Say No', flipped: false },
    ];

    // 焦点系统（电脑键盘 / 手机摇杆与拖拽均可在所有可点词块与底部选项间切换下划线焦点）
    let focusList = [];
    let focusIdx = -1;
    let cursorEl = null;

    const applyFocusStyle = () => {
      focusList.forEach((item, i) => {
        const el = item.el;
        if (!el) return;
        const on = i === focusIdx;
        if (item.loose) {
          el.style.color = on ? '#b53824' : '#943020';
          el.style.textDecoration = 'underline';
          el.style.textDecorationThickness = on ? '2px' : '1.5px';
          el.style.textUnderlineOffset = '0.24em';
        } else if (on) {
          el.style.color = '#9e3424';
          el.style.textDecoration = 'underline';
          el.style.textDecorationThickness = '1.5px';
          el.style.textUnderlineOffset = '0.24em';
        } else {
          el.style.color = item.isOpt ? '#2b2927' : '#26231f';
          el.style.textDecoration = 'none';
        }
      });
    };

    const moveFocus = (dir) => {
      if (!focusList.length) return;
      if (focusIdx < 0) focusIdx = dir > 0 ? 0 : focusList.length - 1;
      else focusIdx = (focusIdx + dir + focusList.length) % focusList.length;
      FX.tick();
      lastEventT = G.T;
      applyFocusStyle();
    };

    // ---- 渲染无框纯文字 DOM
    const render = () => {
      const en = isEn();
      const prevTarget = focusIdx >= 0 && focusList[focusIdx] ? focusList[focusIdx].ref : null;
      focusList = [];
      proseBox.innerHTML = '';
      optRow.innerHTML = '';

      const allParas = [...paras, ...extraParas];
      allParas.forEach((pTokens, pi) => {
        const p = document.createElement('p');
        p.style.cssText = 'text-wrap:balance;margin:0 0 .55em 0;padding:0;border:0;background:transparent;';
        pTokens.forEach(tk => {
          if (tk.k === 'txt') {
            let t = en ? tk.en : tk.zh; const q = p.lastChild, m = q && q.nodeType === 1 && t.match(/^[，。、；：！？”’,.!?;:"]+/);
            if (m) { const w = document.createElement('span'); w.style.whiteSpace = 'nowrap'; p.replaceChild(w, q); w.append(q, m[0]); t = t.slice(m[0].length); } // a full stop stays with its word
            if (t) p.appendChild(document.createTextNode(window.TIE ? window.TIE(t, 0) : t));
            return;
          }
          if (tk.k === 'gap' || tk.gone) {
            const g = document.createElement('span');
            const w = Math.max(2, (en ? (tk.en || 'word').length * 0.55 : (tk.zh || '墙').length));
            g.style.cssText = `display:inline-block;width:${w.toFixed(1)}em;height:1em;vertical-align:baseline;border:0;background:transparent;`;
            g.innerHTML = '&nbsp;';
            p.appendChild(g);
            return;
          }
          const sp = document.createElement('span');
          sp.dataset.dgAct = '1';
          sp.textContent = en ? tk.en : tk.zh;
          const isLoose = !!(tk.loose || (wallLoose && tk.entity === 'wall' && !tk.gone));
          sp.style.cssText = 'display:inline-block;cursor:pointer;padding:2px 2px;border:0;background:transparent;transition:color .2s ease,transform .35s ease;';
          if (isLoose) {
            sp.style.transform = `translateY(${tk.slip ? tk.slip : 0.38}em) rotate(-1.5deg)`;
          }
          const idx = focusList.length;
          focusList.push({ el: sp, ref: tk, loose: isLoose, act: () => clickWord(tk, sp) });
          sp.addEventListener('mouseenter', () => { focusIdx = idx; applyFocusStyle(); });
          sp.addEventListener('click', e => {
            e.stopPropagation();
            if (phase !== 'text') return;
            focusIdx = idx;
            clickWord(tk, sp);
          });
          p.appendChild(sp);
        });
        if (pi === allParas.length - 1) {
          cursorEl = document.createElement('span');
          cursorEl.textContent = '｜';
          cursorEl.style.cssText = 'display:inline-block;margin-left:2px;color:#6d6860;opacity:.65;transition:opacity .25s ease;pointer-events:none;';
          p.appendChild(cursorEl);
        }
        proseBox.appendChild(p);
      });

      options.forEach(opt => {
        const sp = document.createElement('span');
        sp.dataset.dgAct = '1';
        sp.textContent = en ? opt.en : opt.zh;
        sp.style.cssText = 'display:inline-block;cursor:pointer;padding:6px 4px;border:0;background:transparent;transition:color .18s ease,transform .18s ease;';
        const idx = focusList.length;
        focusList.push({ el: sp, ref: opt, isOpt: true, act: () => clickOption(opt, sp) });
        sp.addEventListener('mouseenter', () => { focusIdx = idx; applyFocusStyle(); });
        sp.addEventListener('click', e => {
          e.stopPropagation();
          if (phase !== 'text') return;
          focusIdx = idx;
          clickOption(opt, sp);
        });
        optRow.appendChild(sp);
      });
      // never into his subtitle: smaller type when the page grows long
      proseBox.style.zoom = 1; proseBox.style.width = 'min(640px,88vw)'; for (let z = 1; z > .68;) { const r = proseBox.getBoundingClientRect(), o = optRow.getBoundingClientRect(); if (r.top >= innerHeight * .055 && o.bottom <= innerHeight * .79) break; z -= .06; proseBox.style.zoom = z; proseBox.style.width = `calc(min(640px,88vw) / ${z})`; }

      if (prevTarget) {
        const ni = focusList.findIndex(f => f.ref === prevTarget);
        focusIdx = ni >= 0 ? ni : clamp(focusIdx, -1, focusList.length - 1);
      } else if (focusIdx >= focusList.length) {
        focusIdx = focusList.length - 1;
      }
      applyFocusStyle();
    };

    // ---- 3D 联动：挖空墙 / 门 / 椅子 / 房间
    const openWallPart1 = () => {
      if (!wallB.visible) return;
      wallB.visible = false;
      seamG.visible = false;
      addHoleFrame(2.05, 2.55, -0.86, 1.28, FZ + 0.02, true);
      spawnPunct(4, -0.85, -2.2);
      root.style.background = 'rgba(247,245,238,.24)';
    };

    const openWallPart2 = () => {
      if (!wallB.visible && !wallA.visible) return;
      wallB.visible = false;
      wallA.visible = false;
      seamG.visible = false;
      dropBricks();
      addHoleFrame(4.32, 2.95, -2.02, 1.48, FZ + 0.03, true);
      spawnPunct(6, -1.3, -2.0);
      root.style.background = 'rgba(247,245,238,.12)';
    };

    const openDoorPart1 = () => {
      if (doorState.open >= 1) return;
      doorState.open = 1;
      dr.leaf.visible = false;
      doorState.hole = addHoleFrame(dw - 0.04, dh - 0.04, doorX, dh / 2, FZ + 0.05, true);
      spawnPunct(4, doorX, -2.1);
    };

    const openDoorPart2 = () => {
      openDoorPart1();
      if (doorState.open >= 2) return;
      doorState.open = 2;
      wallLint.visible = false;
      dr.visible = false;
      addHoleFrame(dw + 0.25, RH - 0.2, doorX, (RH - 0.2) / 2, FZ + 0.04, true);
      spawnPunct(5, doorX, -1.8);
    };

    const openChairPart1 = () => {
      if (!chSeat.visible) return;
      chSeat.visible = false;
      chBack.visible = false;
      addHoleFrame(0.56, 0.56, chG.position.x, 0.46, chG.position.z, false).rotation.x = -Math.PI / 2;
      spawnPunct(3, chG.position.x, chG.position.z + 0.3);
    };

    const openChairPart2 = () => {
      openChairPart1();
      if (!chG.visible) return;
      chG.visible = false;
      addHoleFrame(0.76, 0.92, chG.position.x, 0.46, chG.position.z, false);
      spawnPunct(5, chG.position.x, chG.position.z + 0.2);
    };

    const tiltRoof = () => {
      if (ceilG.userData.tilted) return;
      ceilG.userData.tilted = 1;
      FX.creak();
      tween(0.9, k => {
        ceilG.position.y = RH + 0.48 * k;
        ceilG.rotation.z = 0.09 * k;
        ceilG.rotation.x = -0.05 * k;
      });
    };

    const tearWholeRoom = () => {
      openWallPart2();
      openDoorPart1();
      wallC.visible = false;
      addHoleFrame(2.8, 2.7, 2.75, 1.35, FZ + 0.03, true);
      tiltRoof();
      spawnPunct(8, 0, -1.9);
      root.style.background = 'rgba(247,245,238,0)';
    };

    // 插入旁白慌忙补写的形容词 + 强化名词
    const patchEntityInProse = (entity, tk) => {
      if (phase !== 'text' || ent[entity].stage >= 2) return;
      const packs = {
        wall: [
          { k: 'word', entity: 'wall', role: 'adj', patch: 1, zh: '极其', en: 'extremely ' },
          { k: 'word', entity: 'wall', role: 'adj', patch: 1, zh: '厚实稳固的', en: 'thick, solid, reliable ' },
          { k: 'word', entity: 'wall', role: 'noun2', patch: 1, zh: '真砖墙', en: 'brick wall' },
        ],
        door: [
          { k: 'word', entity: 'door', role: 'adj', patch: 1, zh: '刷了三遍漆的', en: 'triple-coated ' },
          { k: 'word', entity: 'door', role: 'noun2', patch: 1, zh: '实心红门', en: 'solid red door' },
        ],
        chair: [
          { k: 'word', entity: 'chair', role: 'adj', patch: 1, zh: '四脚着地的', en: 'sturdy four-legged ' },
          { k: 'word', entity: 'chair', role: 'noun2', patch: 1, zh: '实木椅子', en: 'oak chair' },
        ],
      };
      const add = packs[entity];
      if (!add) return;
      for (const p of [...paras, ...extraParas]) {
        const idx = p.indexOf(tk);
        if (idx >= 0) {
          p.splice(idx, 1, ...add);
          break;
        }
      }
      if (entity === 'wall') spawnBricks(-0.85, 1.45, 4);
      FX.tick();
      lastEventT = G.T;
      render();
    };

    // 检查是否进入 Phase B（穿洞离开）
    const enterEscape = (fromAuto = false) => {
      if (phase !== 'text') return;
      phase = 'escape';
      phaseBStart = G.T;
      autoEscaped = fromAuto;
      lastEventT = G.T;

      // 确保正前方一定有宽敞醒目的纯白缺口可直接穿过
      if (wallB.visible) openWallPart1();
      if (wallA.visible && !dugSet.has('door')) openWallPart2();
      tiltRoof();
      spawnPunct(6, -0.3, -2.0);
      queueTalk('dg8', 0.2);

      // 纸面文字散去
      proseBox.style.opacity = '0';
      proseBox.style.transform = 'translateY(-14px)';
      optRow.style.opacity = '0';
      root.style.background = 'rgba(247,245,238,0)';
      root.style.pointerEvents = 'none';

      // 移动端恢复 cv 的触控摇杆与点按；桌面端由捕获监听拦住锁鼠标
      if (cv) cv.style.pointerEvents = '';

      // 镜头平滑切回第一人称并解锁移动
      me.p.set(0, 0, 1.45);
      me.yaw = 0;
      me.pitch = 0;
      tween(0.65, k => { lensBlend = 1 - k; }, ease, () => {
        if (G.stage !== 'dg') return;
        X.lens(null);
        me.on = true;
      });

      // 设置房间碰撞：允许从前墙纯白缺口（x in [-3.4, 1.5]）直接穿出
      X.clamp(p => {
        p.x = clamp(p.x, -RW / 2 + 0.36, RW / 2 - 0.36);
        p.z = Math.min(p.z, BZ - 0.36);
        const inGap = (p.x > -3.4 && p.x < (wallC.visible ? 1.45 : 3.9));
        if (!inGap && p.z < FZ + 0.36) p.z = FZ + 0.36;
        return null;
      });
    };

    // ---- 点击正文词语
    const clickWord = (tk, spEl) => {
      if (phase !== 'text' || tk.gone) return;
      lastActT = G.T;
      lastEventT = G.T;

      // 普通修饰词：抠掉并掉标点
      if (tk.minor) {
        tk.gone = 1;
        minorDug++;
        tearSfx(false);
        spawnPunct(2, (R() - 0.5) * 1.4, -2.1);
        if (!wallLoose) { wallLoose = true; }
        render();
        return;
      }

      const key = tk.entity;
      if (!key || !ent[key]) return;
      if (!firstDigT) firstDigT = G.T;

      // 直接抠掉「房间」：整间屋子瞬间漏空，直接转入穿洞
      if (key === 'room') {
        if (dugSet.size < 1) { // the whole room does not come loose until something in it has
          tearSfx(false); dropBricks(); spawnPunct(3, (R() - 0.5) * 2, -2.1); render(); return;
        }
        tk.gone = 1;
        ent.room.stage = 2;
        dugSet.add('room');
        lastDug = 'room';
        tearSfx(true);
        tearWholeRoom();
        render();
        run(function* () {
          yield 0.55;
          if (G.stage === 'dg' && phase === 'text') enterEscape(false);
        });
        return;
      }

      // 抠掉旁白刚补上的浮夸形容词
      if (tk.role === 'adj') {
        tk.gone = 1;
        ent[key].adjs++;
        tearSfx(false);
        dropBricks();
        spawnPunct(3, key === 'chair' ? -1.5 : key === 'door' ? doorX : -0.8, -2.0);
        if (key === 'wall') queueTalk('dg6', 0.25);
        render();
        return;
      }

      // 首次抠实体名词（或该实体尚未进入二阶段）
      if (ent[key].stage === 0) {
        tk.gone = 1;
        ent[key].stage = 1;
        lastDug = key;
        tearSfx(true);
        if (key === 'wall') openWallPart1();
        else if (key === 'door') openDoorPart1();
        else if (key === 'chair') openChairPart1();

        // 若正文中存在同类冗余词，保留互动并安排旁白补写形容词
        if (key === 'wall') queueTalk('dg5', 0.25);
        render();

        const snapTk = tk;
        run(function* () {
          yield 1.25;
          if (G.stage === 'dg' && phase === 'text' && ent[key].stage === 1 && !ent[key].patch) {
            ent[key].patch = true;
            patchEntityInProse(key, snapTk);
          }
        });
        return;
      }

      // 二次抠强化名词（或额外句里的同类实体词）-> 彻底抠空该实体
      tk.gone = 1;
      ent[key].stage = 2;
      dugSet.add(key);
      lastDug = key;
      tearSfx(true);

      // 清除同一实体残留的补丁形容词
      for (const p of [...paras, ...extraParas]) {
        for (const q of p) if (q.entity === key && !q.gone) q.gone = 1;
      }

      if (key === 'wall') openWallPart2();
      else if (key === 'door') openDoorPart2();
      else if (key === 'chair') openChairPart2();

      if (dugSet.size === 1) { if (key === 'wall') queueTalk('dg6', 0.25); }
      else if (dugSet.size === 2) { tiltRoof(); queueTalk('dg7', 0.25); }
      render();

      if (dugSet.size >= 3) {
        run(function* () {
          yield 0.6;
          if (G.stage === 'dg' && phase === 'text') enterEscape(false);
        });
      }
    };

    // ---- 点击底部四个纯文字选项
    const clickOption = (opt, spEl) => {
      if (phase !== 'text') return;
      lastActT = G.T;
      lastEventT = G.T;
      optClicks++;

      if (opt.id === 'north') {
        FX.step();
        pushExtra([
          { k: 'txt', zh: '莱特礼貌地往北迈了半步，又稳稳站回', en: 'Wright politely stepped half a pace north, then returned to ' },
          { k: 'word', minor: 1, zh: '原处', en: 'his spot' },
          { k: 'txt', zh: '。', en: '.' },
        ]);
      } else if (opt.id === 'look') {
        FX.tick();
        if (ent.door.stage >= 2) pushExtra([{ k: 'txt', zh: '门没有了，只剩门的位置。', en: 'The door was gone. Only its place was left. ' }]);
        else pushExtra([
          { k: 'txt', zh: '你又看了眼那扇', en: 'You looked again at the ' },
          { k: 'word', entity: 'door', role: ent.door.stage ? 'noun2' : 'noun', zh: '红门', en: 'red door' },
          { k: 'txt', zh: '，它依然很红，不必再看。', en: '. It stayed red; no need to look again.' },
        ]);
        if (!ent.door.stage) queueTalk('dg2', 0.28);
      } else if (opt.id === 'praise') {
        tone(640 + praiseCount * 45, 0.14, 0.05);
        praiseCount++;
        const lines = [
          [
            { k: 'txt', zh: '纯文字比会穿模的立体房间', en: 'Clean prose is far more dignified than a clumsy ' },
            { k: 'word', minor: 1, zh: '高雅得多', en: 'three-dimensional room' },
            { k: 'txt', zh: '。', en: '.' },
          ],
          [
            { k: 'txt', zh: '眼前这面', en: 'This ' },
            { k: 'word', entity: 'wall', role: ent.wall.stage ? 'noun2' : 'noun', zh: '白墙', en: 'white wall' },
            { k: 'txt', zh: '工整扎实，连缝隙都找不出来。', en: ' is impeccably composed, without a single seam.' },
          ],
          [
            { k: 'txt', zh: '连那把', en: 'Even the ' },
            { k: 'word', entity: 'chair', role: ent.chair.stage ? 'noun2' : 'noun', zh: '椅子', en: 'chair' },
            { k: 'txt', zh: '都落在了恰如其分的标点上。', en: ' rests neatly on its proper punctuation.' },
          ],
        ];
        const whole = lines.filter((_, i) => !(i === 1 && ent.wall.stage) && !(i === 2 && ent.chair.stage)); // no praise for what has been dug out
        pushExtra(whole[(praiseCount - 1) % whole.length]);
      } else if (opt.id === 'no') {
        if (!saidNoFlipped) {
          saidNoFlipped = true;
          FX.flip();
          opt.zh = '说行';
          opt.en = 'Say Yes';
          opt.flipped = true;
          // 抖动两下后改字
          if (spEl) {
            tween(0.32, k => {
              spEl.style.transform = `translateX(${Math.sin(k * Math.PI * 4) * 5 * (1 - k)}px)`;
            }, x => x, () => { if (spEl) spEl.style.transform = ''; });
          }
          pushExtra([
            { k: 'txt', zh: '莱特痛快地点了点头，说：“', en: 'Wright happily nodded and said, "' },
            { k: 'word', minor: 1, zh: '行', en: 'Yes' },
            { k: 'txt', zh: '。”', en: '."' },
          ]);
          queueTalk('dg3', 0.28);
        } else {
          FX.tick();
          pushExtra([
            { k: 'txt', zh: '莱特又痛快地答应了一遍，比刚才还诚恳。', en: 'Wright cheerfully agreed a second time, even more warmly.' },
          ]);
        }
      }

      // 累计点底部按钮满 6 次：让「白墙」滑落泛暗红并触发 dg4
      if (optClicks >= 6 && !wallLoose && ent.wall.stage === 0) {
        wallLoose = true;
        queueTalk('dg4', 0.25);
      }
      // 若反复狂点按钮满 12 次仍未抠正文，旁白手抖自己把「墙」漏打成空白
      if (optClicks >= 12 && !autoTypoDone && dugSet.size === 0) {
        triggerAutoTypo();
      }
      render();
    };

    const activateFocused = () => {
      if (phase === 'text') {
        if (focusIdx < 0 && focusList.length) {
          // 默认先选中有实体或松动的词
          const wi = focusList.findIndex(f => f.loose || (f.ref && f.ref.entity === 'wall'));
          focusIdx = wi >= 0 ? wi : 0;
          applyFocusStyle();
          return;
        }
        const item = focusList[focusIdx];
        if (item && item.act) item.act();
      } else if (phase === 'escape') {
        gliding = true;
      }
    };

    // 旁白手抖漏字：自动把「白墙」漏成空白并开出 3D 墙洞
    const triggerAutoTypo = () => {
      if (autoTypoDone || phase !== 'text') return;
      autoTypoDone = true;
      wallLoose = true;
      lastEventT = G.T;
      for (const p of paras) {
        for (const tk of p) {
          if (tk.entity === 'wall' && !tk.gone) { tk.gone = 1; }
        }
      }
      ent.wall.stage = 1;
      lastDug = lastDug || 'wall';
      tearSfx(true);
      openWallPart1();
      queueTalk('dg5', 0.25);
      render();
    };

    // ---- 输入监听（电脑键鼠 + 手机触控，严禁锁鼠标）
    const onMouseBlock = e => {
      if (G.stage !== 'dg') { cleanup(); return; }
      if (e.target !== cv) return;
      // 阻止冒泡到 game.js 里 cv 的 mousedown/mouseup -> lock()
      e.stopPropagation();
      if (e.type === 'mousedown' && phase === 'escape') {
        gliding = true;
        lastActT = G.T;
        lastEventT = G.T;
      }
    };

    const onKeyDown = e => {
      if (G.stage !== 'dg') { cleanup(); return; }
      if (phase === 'text') {
        if (e.code === 'ArrowRight' || e.code === 'ArrowDown' || e.code === 'KeyD' || e.code === 'KeyS') {
          e.preventDefault(); moveFocus(1);
        } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp' || e.code === 'KeyA' || e.code === 'KeyW') {
          e.preventDefault(); moveFocus(-1);
        } else if (e.code === 'Enter' && !e.repeat) {
          e.preventDefault(); activateFocused();
        }
      } else if (phase === 'escape') {
        if (e.code === 'Enter' && !e.repeat) {
          e.preventDefault(); gliding = true;
        }
      }
    };

    // 手机与触屏拖拽（Phase A 充当左摇杆切焦点；点词块直接 click；点空白确认焦点）
    let tStartPos = null, tMoved = false, tStepCd = 0;
    const onTouchStart = e => {
      if (phase !== 'text' || !e.touches.length) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      const q = e.touches[0];
      tStartPos = [q.clientX, q.clientY];
      tMoved = false;
    };
    const onTouchMove = e => {
      if (phase !== 'text' || !tStartPos || !e.touches.length) return;
      const q = e.touches[0];
      const dx = q.clientX - tStartPos[0], dy = q.clientY - tStartPos[1];
      if (Math.hypot(dx, dy) > 26) {
        tMoved = true;
        if (G.T - tStepCd > 0.24) {
          tStepCd = G.T;
          const dir = (Math.abs(dx) >= Math.abs(dy) ? dx : dy) > 0 ? 1 : -1;
          moveFocus(dir);
          tStartPos = [q.clientX, q.clientY];
        }
      }
    };
    const onTouchEnd = e => {
      if (phase !== 'text') { tStartPos = null; return; }
      const hitAct = e.target && e.target.closest && (e.target.closest('[data-dg-act]') || e.target.closest('#ui'));
      if (tStartPos && !tMoved && !hitAct) {
        // 点空白处等效于确认焦点；若已漏墙则直接穿洞
        if (autoTypoDone && dugSet.size === 0 && !wallB.visible) {
          enterEscape(true);
        } else {
          activateFocused();
        }
      }
      tStartPos = null;
    };

    // 桌面点击空白处：若已因发呆漏出墙洞，随手点一下空白即可钻出去
    const onRootClick = e => {
      if (phase !== 'text') return;
      if (e.target && e.target.closest && e.target.closest('[data-dg-act]')) return;
      if (autoTypoDone && !wallB.visible) enterEscape(true);
    };

    addEventListener('mousedown', onMouseBlock, true);
    addEventListener('mouseup', onMouseBlock, true);
    addEventListener('keydown', onKeyDown);
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchmove', onTouchMove, { passive: true });
    root.addEventListener('touchend', onTouchEnd, { passive: true });
    root.addEventListener('touchcancel', onTouchEnd, { passive: true });
    root.addEventListener('click', onRootClick);

    // ---- 彻底清理函数（保证离开时不留任何监听、DOM、镜头或画布样式）
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      removeEventListener('mousedown', onMouseBlock, true);
      removeEventListener('mouseup', onMouseBlock, true);
      removeEventListener('keydown', onKeyDown);
      root.removeEventListener('touchstart', onTouchStart);
      root.removeEventListener('touchmove', onTouchMove);
      root.removeEventListener('touchend', onTouchEnd);
      root.removeEventListener('touchcancel', onTouchEnd);
      root.removeEventListener('click', onRootClick);
      if (root.parentNode) root.remove();
      if (cv) {
        if (oldCvStyle === null) cv.removeAttribute('style');
        else cv.setAttribute('style', oldCvStyle);
      }
      if (dotEl) {
        if (oldDotStyle === null) dotEl.removeAttribute('style');
        else dotEl.setAttribute('style', oldDotStyle);
      }
      X.lens(null);
      X.clamp(null);
      G.tick = null;
      dotGeo.dispose();
      commaGeo.dispose();
      for (const m of localMats) m.dispose();
      if (L.dgUndo === cleanup) delete L.dgUndo;
    };
    L.dgUndo = cleanup;

    // ---- 每帧物理更新（掉落标点重力弹跳 + 轻微纸页呼吸）
    G.tick = dt => {
      for (let i = puncts.length - 1; i >= 0; i--) {
        const q = puncts[i];
        q.vy -= 11.5 * dt;
        q.o.position.x += q.vx * dt;
        q.o.position.y += q.vy * dt;
        q.o.position.z += q.vz * dt;
        q.o.rotation.x += q.wx * dt;
        q.o.rotation.z += q.wz * dt;
        if (q.o.position.y < q.r) {
          q.o.position.y = q.r;
          if (Math.abs(q.vy) > 0.45) {
            q.vy *= -0.52;
            q.vx *= 0.78;
            q.vz *= 0.78;
            q.wx *= 0.7;
            q.wz *= 0.7;
            if (q.bounces < 2) {
              q.bounces++;
              tone(980 + R() * 820, 0.055, 0.028);
            }
          } else {
            q.vy = 0; q.vx *= 0.85; q.vz *= 0.85; q.wx = q.wz = 0;
          }
        }
      }
      // Phase B 穿洞滑行
      if (phase === 'escape' && gliding && me.on) {
        const tx = -0.55, tz = FZ - 0.6;
        const dx = tx - me.p.x, dz = tz - me.p.z, d = Math.hypot(dx, dz) || 1;
        glideT += dt; const sp = (glideT > 2.5 ? 8 : 3.1) * dt;
        me.p.x += dx / d * Math.min(d, sp);
        me.p.z += dz / d * Math.min(d, sp);
        me.yaw += Math.atan2(Math.sin(0 - me.yaw), Math.cos(0 - me.yaw)) * Math.min(1, dt * 6);
      }
    };

    // ---- 开场淡入 + 渲染正文 + dg1
    render();
    proseBox.style.opacity = '0';
    optRow.style.opacity = '0';
    yield fade(0, 0.75, '#fbfaf5');
    if (G.stage !== 'dg') { cleanup(); return; }
    proseBox.style.opacity = '1';
    optRow.style.opacity = '1';
    FX.tick();
    queueTalk('dg1', 0.3);
    lastEventT = G.T;

    // ---- 主循环：响应跳键/摇杆/字幕切换、维持 <=8 秒节奏、确保 <=75 秒必脱身
    let stickCd = 0;
    let cursorBlinkT = 0;
    let prevT = G.T;

    const tryFiller = (noDig, idle) => {
      if (busy() || sayBusy || talkQ.length) return;
      const silentT = G.T - lastSpeakEndT;
      // 条件触发（batch5）
      if (phase === 'text') {
        if (!spoken.dg11 && noDig >= 17 && seamG.visible && !autoTypoDone && silentT >= 1.0) { queueTalk('dg11', 0.25); return; }
        if (!spoken.dg10 && minorDug >= 2 && firstDigT === 0 && silentT >= 7.5) { queueTalk('dg10', 0.25); return; }
        if (!spoken.dg12 && (firstDigT > 0 || autoTypoDone) && dugSet.size < 2 && idle >= 7.5 && silentT >= 7.5) { queueTalk('dg12', 0.25); return; }
      } else if (phase === 'escape') {
        if (!spoken.dg13 && me.p.z >= FZ - 0.22 && (G.T - phaseBStart >= 9 || silentT >= 7.5)) { queueTalk('dg13', 0.25); return; }
      }
      // 8 秒冷场兜底：距上一句说完超 7.5 秒且无人说话，按最不违和顺序补一句
      if (silentT >= 7.5) {
        const order = phase === 'escape'
          ? ['dg13', 'dg12', 'dg11', 'dg10']
          : (firstDigT > 0 || autoTypoDone)
            ? ['dg12', 'dg10', 'dg11', 'dg13']
            : seamG.visible
              ? ['dg11', 'dg10', 'dg12', 'dg13']
              : minorDug >= 1
                ? ['dg10', 'dg11', 'dg12', 'dg13']
                : ['dg11', 'dg10', 'dg12', 'dg13'];
        const true_ = { dg10: minorDug >= 1, dg11: seamG.visible && phase === 'text', dg12: (firstDigT > 0 || autoTypoDone) && phase === 'text', dg13: phase === 'escape' };
        for (const id of order) {
          if (!true_[id]) continue;
          if (!spoken[id]) { queueTalk(id, 0.25); return; }
        }
      }
    };

    for (;;) {
      yield 0;
      if (G.stage !== 'dg') { cleanup(); return; }
      const dt = Math.min(0.05, Math.max(0, G.T - prevT));
      prevT = G.T;
      if (busy()) lastSpeakEndT = G.T;
      const elapsed = G.T - tStart;
      const idle = G.T - lastActT;
      const noDig = firstDigT ? 0 : elapsed;

      // 字幕语言切换时同步刷新正文与选项语言
      if (X.cc() !== lastCC) {
        lastCC = X.cc();
        render();
      }

      // 读跳键（Space 或手机跳/点按）
      if (X.jump()) {
        lastActT = G.T;
        lastEventT = G.T;
        activateFocused();
      }

      // 读取摇杆（若宿主在 Phase A 仍推送 stick 值）
      if (phase === 'text') {
        const st = X.stick();
        if (Math.hypot(st[0], st[1]) > 0.45 && G.T - stickCd > 0.26) {
          stickCd = G.T;
          moveFocus((Math.abs(st[0]) >= Math.abs(st[1]) ? st[0] : st[1]) > 0 ? 1 : -1);
        }
        // 光标轻闪
        cursorBlinkT += dt;
        if (cursorEl && cursorBlinkT > 0.55) {
          cursorBlinkT = 0;
          cursorEl.style.opacity = cursorEl.style.opacity === '0.15' ? '0.72' : '0.15';
        }

        // 18 秒发呆未抠词：「白墙」自行滑落半行并微颤泛暗红 + dg4
        if (!wallLoose && noDig >= 10) {
          wallLoose = true;
          lastEventT = G.T;
          FX.tick();
          queueTalk('dg4', 0.25);
          render();
        }

        // 25 秒仍未抠词：墙面现细白缝 + 掉两枚标点吸引视线
        if (wallLoose && !autoTypoDone && noDig >= 17 && !seamG.visible) {
          seamG.visible = true;
          lastEventT = G.T;
          FX.creak();
          spawnPunct(2, -0.85, -2.2);
          for (const p of paras) for (const tk of p) if (tk.entity === 'wall') tk.slip = 0.56;
          render();
        }

        // 35 秒发呆：旁白写太急自己把「白墙」漏打成空白，3D 墙当场漏出一道小口
        if (!autoTypoDone && noDig >= 24) {
          triggerAutoTypo();
        }

        // 43 秒仍卡在文字层：补写失控，顺带漏出第二块白洞 + 屋顶微斜
        if (!autoEscalated && elapsed >= 43) {
          autoEscalated = true;
          lastEventT = G.T;
          openWallPart2();
          tiltRoof();
          spawnPunct(5, -0.4, -2.0);
          queueTalk('dg7', 0.25);
        }

        // 51 秒硬保底：无论是否抠满三词，自动散去文字进入穿洞阶段，保证 75 秒内一定走出
        if (elapsed >= 51) {
          enterEscape(true);
        }

        // 8 秒节奏兜底：若距上次旁白或画面变化超过 6.5 秒且当前无人说话，给出轻画面反馈
        if (!busy() && G.T - lastEventT > 6.5) {
          lastEventT = G.T;
          hintPulse++;
          spawnPunct(1, (R() - 0.5) * 1.6, -2.1);
          if (focusIdx < 0 && focusList.length) {
            const wi = focusList.findIndex(f => f.ref && f.ref.entity === 'wall');
            focusIdx = wi >= 0 ? wi : 0;
            applyFocusStyle();
          } else if (wallLoose) {
            for (const p of paras) for (const tk of p) if (tk.entity === 'wall') tk.slip = (hintPulse % 2 ? 0.46 : 0.34);
            render();
          }
        }
        tryFiller(noDig, idle);
      } else if (phase === 'escape') {
        // 8 秒节奏兜底：若在穿洞阶段停住，微风吹动标点滚向洞口
        if (!busy() && G.T - lastEventT > 6.5) {
          lastEventT = G.T;
          spawnPunct(2, 0, -1.6);
          if (X.noise) X.noise(560, 0.5, 0.08, 'bandpass', 240);
        }
        tryFiller(noDig, idle);

        // 穿洞阶段发呆超 11 秒或总耗时达 63 秒：自动轻滑穿过纯白缺口（70 秒前必然完成）
        if (!gliding && (G.T - phaseBStart > 11 || elapsed > 63)) {
          gliding = true;
          autoEscaped = true;
          lastEventT = G.T;
        }

        // 穿过前墙纯白缺口 -> 写回记忆、清理并回到主走廊
        if (me.p.z < FZ - 0.22 || elapsed > 72) {
          phase = 'done';
          me.on = false;
          L.dug = 1;
          L.dgWord = lastDug || 'wall';
          L.dgCount = dugSet.size;
          L.dgAuto = autoEscaped ? 1 : 0;
          if (G.bad >= 2) G.bad = 0; // 避免 start() 因 G.bad >= 2 跳回空虚白屏而非主走廊
          for (const w0 = G.T; busy() && G.T - w0 < 10;) yield 0; // let him finish the sentence
          FX.rise();
          yield fade(1, 0.55, '#fbfaf5');
          cleanup();
          yield* home('dg9');
          return;
        }
      }
    }
  }

  function* runPlay() {
    me.on = false;
    hush();
    yield fade(1, 0.45, '#fbfaf5');
    const la = G.last;
    const lp = G.loop;
    const bd = G.bad;
    X.clearWorld();
    G.last = la;
    G.loop = lp;
    G.bad = bd;
    // clearWorld() 会清空 game.js 的 tasks 数组，因此换场后的主体循环必须通过 run() 重新入队
    run(play());
  }

  return { run: runPlay, when };
};

/*
最可能出错的三处：
1. clearWorld() 清空任务队列与调用方式的配合：game.js 里 clearWorld() 会直接把 tasks = []，因此 run() 必须按 fade -> clearWorld -> run(play()) 换场；如果外部宿主用 yield* dg.run() 并期待它在玩法结束后再继续执行后续代码，clearWorld() 会把外层协程一并清掉，外层应改为直接 K.run(dg.run())。
2. 退出时 K.home('dg9') 对 G.bad 与 X.L 的依赖：若玩家从五星房二次一星后的 void（G.bad >= 2）进入，game.js 的 start() 见到 G.bad >= 2 会直接进 blank() 而不建主走廊也不念 G.from，这里把 G.bad 归零以保证回到主走廊；另外若宿主延迟加载 lines.js 并在之后覆盖 window.LINES，需确保 dg1..dg9 已合入 window.LINES，否则回走廊念 dg9 时可能找不到台词。
3. 电脑防锁鼠标与手机原生触控摇杆的交接：文字阶段把 X.cv.style.pointerEvents 设为 none 并用捕获阶段监听拦住对 X.cv 的 mousedown/mouseup（防止触发 game.js 的 requestPointerLock），穿洞阶段恢复 X.cv 的触控以复用 game.js 原生左半屏摇杆与点按跳键；若在同时具备触屏与鼠标的设备上，浏览器对单次触控额外派发兼容 mousedown，可能会把轻点屏幕直接当成自动滑行穿洞。
*/

// the old places where he used to run dry: the five stars, the two doors, the round room, the end of the road.
// a line with no recording is never shown, so nothing can appear without his voice
window.PLAY_idle = K => {
  const { G, T3, run, say, busy, me, FX, tween } = K, S = { room: ['rs', 8], quiz: ['qd', 6], sixteen: ['ss', 8], road: ['rd', 6] }, test = /[?&]test/.test(location.search);
  let st = '', n = 0, still = 0, talking = false, round = 0;
  const has = id => !!(window.LINES && window.LINES[id]) && (test || !!(window.VO && window.VO[id]));
  const hop = () => { // he carries the end of the road after Wright
    const D = G.roadEnd; if (!D || !D.parent) return; const dx = me.p.x - D.position.x, dz = me.p.z - D.position.z; if (Math.hypot(dx, dz) < 12) return;
    const l = Math.hypot(me.v.x, me.v.z), fx = l > .4 ? me.v.x / l : -Math.sin(me.yaw), fz = l > .4 ? me.v.z / l : -Math.cos(me.yaw), W = D.parent;
    tween(.35, k => D.scale.setScalar(Math.max(.01, 1 - k))); run(function* () { yield .4; if (D.parent !== W || G.stage !== 'road') return; D.position.x = me.p.x + fx * 6.5; D.position.z = me.p.z + fz * 6.5; D.rotation.y = Math.atan2(-fx, -fz); FX.pop(); yield tween(.5, k => D.scale.setScalar(Math.max(.01, k))); D.scale.setScalar(1); });
  };
  const ok = s => !(G.L && G.L.sulkRoomHold) && (s === 'road' ? !!(G.roadEnd && G.roadEnd.parent) && me.on : s === 'sixteen' ? !!(G.exit && G.exit.parent) && me.on : me.on);
  return { when: () => false, watch: dt => {
    const s = S[G.stage] ? G.stage : ''; if (s !== st) { st = s; still = 0; round = 0; n = s && G.L.idleAt && G.L.idleAt[s] || 0; talking = false; } if (!s) return;
    if (busy() || !ok(s)) { still = 0; return; } still += dt; if (talking || still < (round ? 14 : s === 'quiz' ? 6.5 : 7.5)) return;
    const [p, max] = S[s], used = G.L.idleSaid = G.L.idleSaid || {}; let i = 0;
    if (s === 'quiz') { for (i = 1; i <= max && (used[p + i] || !has(p + i)); i++); if (i > max) return; }
    else { i = ++n; if (i > max) { n = 1; i = 1; round++; } (G.L.idleAt = G.L.idleAt || {})[s] = n; if (!has(p + i)) return; }
    const id = p + i; used[id] = 1; talking = true; still = 0; run(function* () { if (s === 'road') hop(); yield* say(id, .2); talking = false; });
  } };
};

// 错拍节拍器（mt）—— 玩法插件模块
// 接口：window.PLAY_mt = K => ({ run: function* () {...}, when: L => 布尔 })
//
// 需要新加到 G.L 的记忆字段：
//   mtJumps       (number, 初始 0)  旁白说话期间玩家连续起跳次数；达到 >= 4 时 when(L) 为真
//   mtInterrupts  (number, 初始 0)  旁白刚开口念句时玩家立刻转身往回走的累计打断次数；达到 >= 3 时 when(L) 为真
//   mtDone        (0 | 1)           是否已玩过「错拍节拍器」，防止重复触发
//   mtAfter       ('' | 'fast' | 'slow')
//                                   破局后留给后续章节的余波：
//                                     'fast' = 崩簧余震（下章定时轻颤，震落歪斜墙牌与松动金星）
//                                     'slow' = 慢半拍余波（下章落物、滚动苹果、巨猫尾与白纸写字速度减半）
//   mtPeriod      (number)          破局时节拍器残留的拍间隔（秒），供下章余震/慢速参考
//   mtAfterSeen   (0 | 1)           下章首次触发余波并播报 mt9 后由后续章节置 1
window.PLAY_mt = K => {
  const { T3, M, box, door, tone, FX, me, run, tween, fade, say, busy, hush, G, home, X } = K;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);
  const R = Math.random;

  // 兜底补齐 mt1..mt9 台词（若宿主 lines.js 尚未合并，不覆盖已有条目）
  const MT_LINES = {
    mt1: ['Good prose has a steady beat.|Walk on the line, if you please.', '好散文都讲究步点。|麻烦踩着横线走，莱特。'],
    mt2: ['Right on the tick.|Now that sounds like a proper chapter.', '分毫不差。|听听，这才像个正经章节。'],
    mt3: ['A touch early? No, syncopation.|I have adjusted the clock to match.', '抢拍了？不，这叫切分音。|钟摆已经照你的意思调好了。'],
    mt4: ['A dramatic pause. Very brave.|The pendulum can wait all afternoon.', '好一个留白，胆子真大。|这摆锤耗得起，陪你晾着。'],
    mt5: ['Brisk. Remarkably brisk.|Modern readers do love a sprint.', '真利索，太利索了。|如今的读者就爱看冲刺。'],
    mt6: ['Mind the plaster, Wright.|The spring was not built for jazz.', '留神墙皮，莱特。|这根发条本来没打算奏爵士。'],
    mt7: ["The dust has stopped falling too.|Quite restful, isn't it.", '连灰尘都不往下落了。|挺清静的，不是吗。'],
    mt8: ['Well, the clock gave up.|Walk however you like, then.', '行，节拍器自己认输了。|爱怎么走就怎么走吧。'],
    mt9: ['Everything still moves to your odd count.|Take advantage while it lasts.', '屋里还跟着你的歪拍子晃。|趁劲儿没过，赶紧用吧。'],
    mt10: ["Wright prefers walking sideways over my beat bars.|Marvelous weather for crabs. Still, the door's ahead.", '莱特偏爱踩着我的光条横着蹭。|今儿这天气真适合螃蟹。反正门在正前头。'],
    mt11: ['Right on every bar. Such good manners.|Funny, you kept interrupting me five minutes ago.', '条条踩得这么准，真懂礼貌。|怪了，刚才打断我说话那股劲儿上哪儿去了。'],
    mt12: ["Fast, slow, fast, slow, marvelous, truly.|Keep that up and I'm billing you the weight.", '快慢快慢，真时髦，佩服佩服。|再这么拽，摆杆上那块配重算你头上。'],
    mt13: ['Wright seems quite attached to this half.|I wind that clock by hand, you know.', '莱特倒挺留恋这半截光条。|这破节拍器可是我一只手一只手拧着弦的。']
  };
  if (X && X.L) {
    for (const id in MT_LINES) if (!X.L[id]) X.L[id] = MT_LINES[id];
  }

  const when = L => {
    const l = L || G.L;
    return !!(l && !l.mtDone && ((l.mtJumps || 0) >= 4 || (l.mtInterrupts || 0) >= 3));
  };

  function* play() {
    // 若当前锁着鼠标先释放，全程不锁鼠标
    try { if (document.pointerLockElement) document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
    me.on = false;
    hush();
    const fadeEl = document.querySelector('#fade');
    const alreadyDark = !!(fadeEl && (+fadeEl.style.opacity || 0) > .94);
    if (!alreadyDark) yield fade(1, .35, '#171513');
    // clearWorld() 会清空 tasks，因此先清场再启动本玩法主任务
    X.clearWorld();
    run(stage());
  }

  function* stage() {
    const W = X.W;
    const L = G.L || (G.L = {});
    const HX = 4.2, HH = 5.4, LEN = 31;
    const MET_Z = -24.8, DOOR_Z = -LEN;

    G.stage = G.route = 'mt';
    X.H = { solid: false, walls: [], Ln: LEN };
    X.floor(() => 0);
    X.clamp(null);
    X.sky(0xd6d3cb, 24, 115);
    X.sun(X.DAY, 1.15);
    X.hemi.intensity = 1.95;
    X.hemi.groundColor.set(0xe2dccf);

    me.p.set(0, 0, 1.4);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = 0;
    me.roll = 0;
    me.eye = 1.62;
    me.on = false;

    // 仅记录本模块自建的无贴图材质，退出时统一 dispose（不动 K.M 共享材质）
    const ownMats = [];
    const mkMat = m => { ownMats.push(m); return m; };
    const lineMatBase = mkMat(new T3.MeshBasicMaterial({ color: 0xf7efe0, transparent: true, opacity: .88 }));
    const refMat = mkMat(new T3.MeshBasicMaterial({ color: 0xd98a2b, transparent: true, opacity: .45 }));
    const ringMat = mkMat(new T3.MeshBasicMaterial({ color: 0xfff5dd, transparent: true, opacity: 0, depthWrite: false }));
    const dustMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf3eee4, transparent: true, opacity: .52 }));
    const chipMat = mkMat(new T3.MeshStandardMaterial({ color: 0xded9ce, roughness: .92 }));
    const barMats = [];
    for (let i = 0; i < 6; i++) barMats.push(mkMat(new T3.MeshBasicMaterial({ color: 0xf6eedf, transparent: true, opacity: .82 })));

    // ---- 1. 构建走廊与尽头红门（纯几何体 + K 已有材质/模型）
    const floor = K.tile(box(HX * 2 + .6, .16, LEN + 12, M.floor, 0, -.08, -LEN / 2 + 1.5, W), HX * 2 + .6, LEN + 12);
    floor.castShadow = false;
    const runner = K.tile(box(2.4, .022, LEN + 5, M.path, 0, .006, -LEN / 2 + 1.2, W), 2.4, LEN + 5);
    runner.castShadow = false;

    // 侧墙、踢脚线与纵深节拍肋条
    for (const s of [-1, 1]) {
      box(.24, HH, LEN + 8, M.wall, s * (HX + .12), HH / 2, -LEN / 2 + 1.5, W);
      box(.06, .16, LEN + 8, M.trim, s * (HX - .02), .08, -LEN / 2 + 1.5, W);
      for (let z = 2; z > -LEN; z -= 4.2) {
        box(.08, HH - .2, .12, M.trim, s * (HX - .03), HH / 2, z, W).castShadow = false;
      }
    }
    // 后墙与前门墙
    box(HX * 2 + .6, HH, .24, M.wall, 0, HH / 2, 4.6, W);
    const dw = 1.32, dh = 2.34;
    box(HX - dw / 2 + .2, HH, .24, M.wall, -(HX + dw / 2) / 2 - .05, HH / 2, DOOR_Z - .12, W);
    box(HX - dw / 2 + .2, HH, .24, M.wall, (HX + dw / 2) / 2 + .05, HH / 2, DOOR_Z - .12, W);
    box(dw + .1, HH - dh, .24, M.wall, 0, (HH + dh) / 2, DOOR_Z - .12, W);
    // 天花板与顶灯
    box(HX * 2 + .4, .12, LEN + 8, M.panel, 0, HH + .06, -LEN / 2 + 1.5, W).castShadow = false;
    for (let z = 1; z > -LEN + 1; z -= 5.2) {
      box(1.7, .03, .42, M.lamp, 0, HH - .02, z, W).castShadow = false;
    }

    // 尽头红门与门后亮面
    const exitDoor = door(1.15, 2.25, 'THE END');
    exitDoor.position.set(0, 0, DOOR_Z);
    W.add(exitDoor);
    const doorGlow = new T3.Mesh(new T3.PlaneGeometry(1.3, 2.32), M.lamp);
    doorGlow.position.set(0, 1.16, DOOR_Z - .22);
    W.add(doorGlow);

    // ---- 2. 地面 6 条循环滚动光条 + 脚前基准踩拍线
    const BAR_N = 6, BAR_STEP = 4.2, REF_OFF = 1.45;
    const bars = [];
    for (let i = 0; i < BAR_N; i++) {
      const b = box(HX * 1.88, .02, .11, barMats[i], 0, .022, -4 - i * BAR_STEP, W);
      b.castShadow = false;
      b.scale.x = .001;
      bars.push(b);
    }
    const refGroup = new T3.Group();
    const refLine = box(HX * 1.86, .014, .18, refMat, 0, .016, 0, refGroup);
    refLine.castShadow = false;
    for (const s of [-1, 1]) {
      box(.24, .022, .34, M.star, s * (HX - .25), .022, 0, refGroup).castShadow = false;
    }
    const pulseRing = new T3.Mesh(new T3.RingGeometry(.18, .32, 28), ringMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = .028;
    refGroup.add(pulseRing);
    refGroup.position.z = me.p.z - REF_OFF;
    W.add(refGroup);

    // ---- 3. 巨型几何节拍器（两底座 box + 四细长 box 中空梯形框 + 圆柱摆杆 + 滑动配重块）
    const met = new T3.Group();
    met.position.set(0, 7.2, MET_Z); met.scale.setScalar(1.35);
    W.add(met);

    // 底座两块分左右组以便破局时向两侧让出中央红门通道
    const baseL = new T3.Group(), baseR = new T3.Group();
    box(1.45, .34, 1.15, M.dark, -.73, .17, 0, baseL);
    box(1.12, .22, .92, M.trim, -.57, .45, 0, baseL);
    box(1.45, .34, 1.15, M.dark, .73, .17, 0, baseR);
    box(1.12, .22, .92, M.trim, .57, .45, 0, baseR);
    met.add(baseL, baseR);

    // 中空梯形框（四根细长 box）
    const frameL = new T3.Group(), frameR = new T3.Group();
    const sideL = box(.14, 4.15, .18, M.frame, -1.04, 2.55, 0, frameL);
    sideL.rotation.z = -.145;
    box(1.22, .14, .20, M.dark, -.61, .60, 0, frameL);
    box(.76, .14, .20, M.dark, -.38, 4.55, 0, frameL);
    const sideR = box(.14, 4.15, .18, M.frame, 1.04, 2.55, 0, frameR);
    sideR.rotation.z = .145;
    box(1.22, .14, .20, M.dark, .61, .60, 0, frameR);
    box(.76, .14, .20, M.dark, .38, 4.55, 0, frameR);
    // 框内细刻度标线（不挡中间看红门的视线，仅留左右短刻痕）
    for (let i = 0; i < 6; i++) {
      const y = 1.1 + i * .58, half = lerp(1.16, .68, i / 5);
      box(.22, .03, .04, M.trim, -half + .16, y, .05, frameL).castShadow = false;
      box(.22, .03, .04, M.trim, half - .16, y, .05, frameR).castShadow = false;
    }
    met.add(frameL, frameR);

    // 摆杆（CylinderGeometry 绕底轴旋转）+ 配重块（BoxGeometry 随速度上下滑动）
    const pivot = new T3.Group();
    pivot.position.set(0, .58, .12);
    met.add(pivot);
    const rodLen = 4.35;
    const rod = new T3.Mesh(new T3.CylinderGeometry(.042, .055, rodLen, 14), M.knob);
    rod.position.y = rodLen / 2;
    rod.castShadow = true;
    pivot.add(rod);
    const tip = new T3.Mesh(new T3.SphereGeometry(.095, 14, 10), M.door);
    tip.position.y = rodLen;
    tip.castShadow = true;
    pivot.add(tip);
    const hub = new T3.Mesh(new T3.CylinderGeometry(.14, .14, .20, 16), M.dark);
    hub.rotation.x = Math.PI / 2;
    pivot.add(hub);
    const weight = new T3.Mesh(new T3.BoxGeometry(.44, .34, .26), M.star);
    weight.position.y = 1.9;
    weight.castShadow = true;
    pivot.add(weight);

    // ---- 4. 走廊浮尘（慢拍时跟着放慢静止）与墙皮碎灰池（快拍敲墙时抖落）
    const dusts = [];
    for (let i = 0; i < 22; i++) {
      const d = new T3.Mesh(new T3.BoxGeometry(.038, .038, .038), dustMat);
      d.position.set((R() - .5) * (HX * 1.7), .6 + R() * (HH - 1.2), -2 - R() * (LEN - 4));
      W.add(d);
      dusts.push({ o: d, vy: .14 + R() * .16, ph: R() * 6.28, sp: .6 + R() * .8 });
    }
    const chips = [];
    const spawnChips = (side, count = 5) => {
      for (let i = 0; i < count; i++) {
        const s = .05 + R() * .07;
        const c = new T3.Mesh(new T3.BoxGeometry(s, s * .7, s), chipMat);
        c.position.set(side * (HX - .18), 2.2 + R() * 2.1, MET_Z + (R() - .5) * 1.6);
        W.add(c);
        chips.push({
          o: c,
          vx: -side * (.8 + R() * 2.1),
          vy: .6 + R() * 1.8,
          vz: (R() - .3) * 2.4,
          rx: (R() - .5) * 9,
          rz: (R() - .5) * 9,
          life: 2.2
        });
      }
      while (chips.length > 36) {
        const old = chips.shift();
        W.remove(old.o);
      }
    };

    // ---- 5. 串行不抢断旁白队列（严格保证上一句说完才播下一句）
    let alive = true;
    const said = {};
    const talkQ = [];
    let talkRunning = false;
    let sayBusy = false;
    let lastVisualT = G.T;
    let lastSpeakEndT = G.T;

    const markActive = () => { lastVisualT = G.T; };
    const enqueueTalk = (id, gap = .28) => {
      if (!alive || said[id] || !X.L[id]) return;
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
      if (!talkRunning) {
        talkRunning = true;
        run(function* () {
          while (alive && talkQ.length) {
            const [nid, ngap] = talkQ.shift();
            while (alive && busy()) yield 0;
            if (!alive) break;
            sayBusy = true;
            markActive();
            yield* say(nid, ngap);
            sayBusy = false;
            markActive();
          }
          talkRunning = false;
        });
      }
    };

    // ---- 6. 统一输入监听（电脑空格/左键/WASD + 手机左摇杆/跳/点屏，严禁锁鼠标）
    let stepQueued = false;
    let lastTouchTapT = -9;
    let lastStepEventT = -9;
    const touchMap = Object.create(null);

    const requestStep = () => {
      if (G.T - lastStepEventT < .11) return;
      lastStepEventT = G.T;
      stepQueued = true;
    };

    const guard = () => {
      if (!alive || G.stage !== 'mt') { cleanup(); return false; }
      return true;
    };
    const onMouseDown = e => {
      if (!guard() || e.target !== X.cv || e.button !== 0) return;
      // 阻止 game.js 在 cv 上触发 pointerLock
      e.stopImmediatePropagation();
      if (G.T - lastTouchTapT < .5) return;
      requestStep();
    };
    const onMouseUp = e => {
      if (!guard() || e.target !== X.cv || e.button !== 0) return;
      e.stopImmediatePropagation();
    };
    const onTouchStart = e => {
      if (!guard()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        const isLeft = t.clientX < innerWidth * .42;
        touchMap[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now(), left: isLeft };
        if (!isLeft) {
          lastTouchTapT = G.T;
          requestStep();
        }
      }
    };
    const onTouchEnd = e => {
      if (!guard()) return;
      for (const t of e.changedTouches) {
        const q = touchMap[t.identifier];
        delete touchMap[t.identifier];
        if (!q) continue;
        // 左半屏轻点无拖动时也允许踩步，拖拽仍由 game.js 交给左摇杆
        if (q.left && performance.now() - q.t < 220 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 12) {
          lastTouchTapT = G.T;
          requestStep();
        }
      }
    };

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      talkQ.length = 0;
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('mouseup', onMouseUp, true);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      X.lens(null);
      X.clamp(null);
      G.tick = null;
      me.roll = 0;
      me.eye = 1.62;
      me.yaw = 0;
      me.pitch = 0;
      for (const m of ownMats) { try { m.dispose(); } catch (e) {} }
      ownMats.length = 0;
    };

    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mouseup', onMouseUp, true);
    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);

    // ---- 7. 第一人称正前方镜头（含轻步起伏、左右微倾与震动）
    let camStepY = 0, camTilt = 0, camPitch = .04, camNod = 0, metShake = 0;
    let ringT = 0;
    X.lens(() => {
      const j = me.shake || 0;
      X.cam.position.set(
        me.p.x + (R() - .5) * j * 2,
        me.p.y + me.eye + camStepY + (R() - .5) * j * 2,
        me.p.z + (R() - .5) * j * 2
      );
      X.cam.rotation.set(camPitch + camNod, 0, camTilt);
    });

    try {
      // ---- 8. 开场演出：淡出黑屏、地面拍线逐一亮起、巨型节拍器从尽头上空降下
      fade(0, .65, '#171513');
      markActive();
      yield .35;
      FX.rise();
      for (let i = 0; i < BAR_N; i++) {
        const b = bars[i];
        tween(.32, k => { b.scale.x = Math.max(.001, k); }, X.back);
        FX.tick();
        yield .08;
      }
      yield tween(.95, k => { met.position.y = lerp(7.2, 0, k); }, X.bounce, () => {
        FX.slam(.75);
        me.shake = .09;
      });
      markActive();
      enqueueTalk('mt1', .25);

      // ---- 9. 核心节奏循环状态
      let period = 1.05, targetPeriod = 1.05;
      let beatPhase = .35, lastBeatIdx = 0, tickSide = 1;
      let timeScale = 1.0, targetTimeScale = 1.0;
      let rodAngle = 0, rodAmp = .46, weightY = 1.85, targetWeightY = 1.85;
      let spasmT = 0, spasmDir = 1, lastTickSnd = -9;

      let steps = 0, fastStreak = 0, slowStreak = 0, onBeatStreak = 0;
      let totalFast = 0, totalSlow = 0;
      let firstOffSaid = false, wallHitCount = 0;
      let targetZ = me.p.z;
      const playT0 = G.T;
      let lastStepT = G.T;
      let prevT = G.T;
      let outcome = ''; // 'fast' | 'slow' | 'honest' | 'walked'
      let stallPulseAt = 0;
      let sideMoveT = 0, mt4At = -1;

      const tryFiller = (ix, idleT, elapsed) => {
        if (busy() || sayBusy || talkQ.length) return;
        const silentT = G.T - lastSpeakEndT;
        if (silentT < 7.5) return;
        // 条件触发（batch5）
        if (!said.mt11 && onBeatStreak >= 4 && !firstOffSaid) { enqueueTalk('mt11'); return; }
        if (!said.mt12 && totalFast >= 1 && totalSlow >= 1 && steps >= 4 && !outcome) { enqueueTalk('mt12'); return; }
        if (!said.mt10 && ((idleT >= 7.5 && (Math.abs(ix) > .15 || sideMoveT >= 1.0)))) { enqueueTalk('mt10'); return; }
        if (!said.mt13 && elapsed >= 24 && !outcome) { enqueueTalk('mt13'); return; }
        // 8 秒冷场兜底：选最不违和的未说补句
        const order = (onBeatStreak >= 2 && !firstOffSaid)
          ? ['mt11', 'mt13', 'mt10', 'mt12']
          : (totalFast >= 1 && totalSlow >= 1)
            ? ['mt12', 'mt13', 'mt10', 'mt11']
            : (sideMoveT > .5 || idleT >= 6)
              ? ['mt10', 'mt13', 'mt12', 'mt11']
              : ['mt13', 'mt10', 'mt12', 'mt11'];
        const true_ = { mt10: sideMoveT > .5, mt11: onBeatStreak >= 2, mt12: totalFast >= 1 && totalSlow >= 1, mt13: !outcome };
        for (const id of order) {
          if (!true_[id]) continue;
          if (!said[id]) { enqueueTalk(id); return; }
        }
      };

      // 消费开场期间可能误按的跳跃标记
      X.jump();
      stepQueued = false;

      const flashFeedback = (hex, boost = 1) => {
        ringMat.color.setHex(hex);
        refMat.color.setHex(hex);
        ringT = .34 * boost;
        markActive();
      };

      const playMetTick = (side, p) => {
        if (G.T - lastTickSnd < .13) return;
        lastTickSnd = G.T;
        const speedMul = clamp(1.05 / Math.max(.16, p), .55, 2.2);
        FX.tick();
        tone((side > 0 ? 860 : 620) * speedMul, clamp(p * .12, .035, .11), clamp(.13 * (timeScale + .35), .04, .14), 'triangle', (side > 0 ? 590 : 420) * speedMul);
        if (fastStreak >= 3) {
          wallHitCount++;
          FX.bump();
          me.shake = Math.max(me.shake, .035 + Math.min(.045, fastStreak * .008));
          spawnChips(side, 4 + Math.min(4, fastStreak));
        }
      };

      const doStep = () => {
        const now = G.T;
        const gap = now - lastStepT;
        const frac = beatPhase - Math.floor(beatPhase);
        const phaseErr = Math.min(frac, 1 - frac);

        steps++;
        lastStepT = now;
        sideMoveT = 0;
        markActive();

        // 每次踩步必然向前迈进，不锁死时机
        const stepDist = targetZ > -20.5 ? 1.65 : .75;
        targetZ = Math.max(-22.8, targetZ - stepDist);
        camStepY = .11;
        camNod = -.035;
        FX.step();

        let kind = 'on';
        if (steps === 1) {
          if (gap >= 3.0) kind = 'slow';
          else if (phaseErr <= .25) kind = 'on';
          else kind = frac < .5 ? 'slow' : 'fast';
        } else {
          // 已经很快时，只要持续高速连点就继续算抢拍，避免手速极限导致误判
          if (gap < period * .78 || (period <= .44 && gap < .48)) kind = 'fast';
          else if (gap >= 3.0 || (gap > period * 1.48 && gap >= 2.15)) kind = 'slow';
          else kind = 'on';
        }

        if (kind === 'fast') {
          fastStreak++;
          slowStreak = 0;
          onBeatStreak = 0;
          totalFast++;
          targetPeriod = clamp(Math.min(gap, period * .75), .17, .92);
          targetTimeScale = clamp(1 + fastStreak * .14, 1, 1.85);
          spasmT = .28;
          spasmDir = -spasmDir;
          metShake = Math.min(.22, .05 + fastStreak * .03);
          flashFeedback(0xd45a3a, 1.2);
          tone(360 + fastStreak * 75, .12, .10, 'square', 520 + fastStreak * 95);
          if (!firstOffSaid) { firstOffSaid = true; enqueueTalk('mt3'); }
          if (fastStreak >= 3) enqueueTalk('mt5');
          if (fastStreak >= 5) enqueueTalk('mt6');
          if (fastStreak >= 6) outcome = 'fast';
        } else if (kind === 'slow') {
          slowStreak++;
          fastStreak = 0;
          onBeatStreak = 0;
          totalSlow++;
          targetPeriod = clamp(Math.max(gap * .9, period * 1.55), 1.55, 4.6);
          targetTimeScale = slowStreak >= 2 ? .18 : .42;
          spasmT = .24;
          spasmDir = -spasmDir;
          flashFeedback(0x8899a6, 1.1);
          FX.creak();
          if (!firstOffSaid) { firstOffSaid = true; enqueueTalk('mt3'); }
          if (slowStreak >= 2) enqueueTalk('mt7');
          if (slowStreak >= 3) outcome = 'slow';
        } else {
          onBeatStreak++;
          fastStreak = Math.max(0, fastStreak - 1);
          slowStreak = 0;
          targetTimeScale = lerp(targetTimeScale, 1.0, .4);
          flashFeedback(0xe6b450, 1.0);
          tone(500 + onBeatStreak * 26, .16, .06, 'sine', 540 + onBeatStreak * 26);
          if (steps === 1 || !said.mt2) enqueueTalk('mt2');
          if (onBeatStreak >= 8) outcome = 'honest';
        }

        if (!outcome && (steps >= 14 || targetZ <= -22.6)) {
          outcome = period > 1.3 ? 'slow' : 'walked';
        }
      };

      // ---- 10. 主互动循环
      while (alive && !outcome) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - prevT));
        prevT = G.T;
        if (busy()) lastSpeakEndT = G.T;

        // 消费键盘空格/手机跳键（屏蔽右半屏刚 touchstart 的抬手重复）
        if (X.jump()) {
          if (G.T - lastTouchTapT > .35) requestStep();
        }
        if (stepQueued) {
          stepQueued = false;
          doStep();
          if (outcome) break;
        }

        // 左右位置微调（电脑 A/D/方向键 + 手机左摇杆）
        const k = G.key, st = X.stick();
        const ix = clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + st[0], -1, 1);
        const iz = clamp((k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + st[1], -1, 1);
        if (Math.abs(ix) > .15) sideMoveT += dt;
        me.p.x = clamp(me.p.x + ix * 3.4 * dt, -HX + .85, HX - .85);
        me.p.z += (targetZ - me.p.z) * Math.min(1, dt * 7.5);
        camTilt = lerp(camTilt, -ix * .026, Math.min(1, dt * 8));
        camPitch = lerp(camPitch, .045 - iz * .025, Math.min(1, dt * 6));
        camStepY = lerp(camStepY, 0, Math.min(1, dt * 11));
        camNod = lerp(camNod, 0, Math.min(1, dt * 9));
        refGroup.position.z = me.p.z - REF_OFF;

        // 发呆检测：不踩步逐渐拖慢全场直至停摆破局
        const idleT = G.T - lastStepT;
        const elapsed = G.T - playT0;
        if (idleT > 5.5 && !outcome) {
          const slowK = clamp((idleT - 5.5) / 10.5, 0, 1);
          targetPeriod = Math.max(targetPeriod, lerp(1.35, 5.2, slowK));
          targetTimeScale = Math.min(targetTimeScale, lerp(.72, .08, slowK));
          if (idleT > 8.0 && !said.mt4) { mt4At = G.T; enqueueTalk('mt4'); }
          if (idleT > 12.0 && !said.mt7) enqueueTalk('mt7');
          if (idleT >= 16.0) { outcome = 'slow'; break; }
        }

        // 每 8 秒之内确保必有旁白或清晰画面变化（5.5 秒保底脉冲）
        if (G.T - lastVisualT > 5.5 && !busy()) {
          stallPulseAt++;
          flashFeedback(targetTimeScale < .6 ? 0x9aa9b4 : 0xf0c975, 1.0);
          spasmT = .18;
          FX.tick();
          if (idleT > 4.5 && !said.mt4) { mt4At = G.T; enqueueTalk('mt4'); }
        }

        // 补句与 8 秒冷场兜底（放在主线台词判定之后，绝不抢主线）
        tryFiller(ix, idleT, elapsed);

        // 硬性 52 秒防卡死兜底，保证总耗时远小于 75 秒
        if (elapsed >= 52) {
          outcome = totalFast >= totalSlow && totalFast > 0 ? 'fast' : 'slow';
          break;
        }

        // 节拍器物理与视觉推进
        period = lerp(period, targetPeriod, Math.min(1, dt * 5.2));
        timeScale = lerp(timeScale, targetTimeScale, Math.min(1, dt * 2.8));
        beatPhase += dt / Math.max(.14, period);
        const curBeat = Math.floor(beatPhase);
        if (curBeat > lastBeatIdx) {
          lastBeatIdx = curBeat;
          tickSide = -tickSide;
          playMetTick(tickSide, period);
        }

        const wantAmp = clamp(.44 + fastStreak * .125 - Math.max(0, period - 1.3) * .06, .32, 1.08);
        rodAmp = lerp(rodAmp, wantAmp, Math.min(1, dt * 4.5));
        let angle = Math.cos(beatPhase * Math.PI) * rodAmp;
        if (spasmT > 0) {
          spasmT = Math.max(0, spasmT - dt);
          angle += Math.sin(G.T * 78) * .16 * (spasmT / .28) * spasmDir;
        }
        rodAngle = angle;
        pivot.rotation.z = rodAngle;

        // 配重块随拍速上下滑动（越快越低，越慢越高）
        const speedNorm = clamp((period - .18) / (3.4 - .18), 0, 1);
        targetWeightY = lerp(.72, 3.45, speedNorm) + (spasmT > 0 ? Math.sin(G.T * 52) * .28 : 0);
        weightY = lerp(weightY, targetWeightY, Math.min(1, dt * 8.5));
        weight.position.y = clamp(weightY, .62, 3.65);

        // 节拍器高频剧颤（连抢 4 拍以上）
        const vib = fastStreak >= 4 ? (.02 + (fastStreak - 3) * .025) : 0;
        metShake = lerp(metShake, vib, Math.min(1, dt * 5));
        met.position.x = (R() - .5) * metShake;
        met.rotation.z = (R() - .5) * metShake * .25;

        // 地面 6 条光条按节拍滚向脚下，精准对齐基准线
        const frac = beatPhase - Math.floor(beatPhase);
        for (let i = 0; i < BAR_N; i++) {
          const z = (me.p.z - REF_OFF) - (i - frac) * BAR_STEP;
          const b = bars[i];
          b.position.z = z;
          const visible = z > MET_Z + .4 && z < me.p.z + 2.2;
          b.visible = visible;
          if (visible) {
            const dRef = Math.abs(z - (me.p.z - REF_OFF));
            const hot = clamp(1 - dRef / 1.1, 0, 1);
            b.scale.z = 1 + hot * 1.1;
            barMats[i].opacity = .36 + hot * .58;
            if (fastStreak >= 3) barMats[i].color.setHex(hot > .45 ? 0xe06d47 : 0xf4d8c8);
            else if (timeScale < .55) barMats[i].color.setHex(hot > .45 ? 0xb5c6d1 : 0xdadfe3);
            else barMats[i].color.setHex(hot > .45 ? 0xffe29c : 0xf4ede0);
          }
        }

        // 基准线反馈光环衰减
        if (ringT > 0) {
          ringT = Math.max(0, ringT - dt);
          const u = 1 - ringT / .34;
          pulseRing.scale.setScalar(1 + u * 3.8);
          ringMat.opacity = (1 - u) * .72;
        } else {
          ringMat.opacity = 0;
          refMat.color.lerp(lineMatBase.color, Math.min(1, dt * 3));
        }

        // 红门微晃与微尘（随 timeScale 减速，慢拍进入慢镜头）
        exitDoor.leaf.rotation.y = .04 + Math.sin(G.T * 1.7 * Math.max(.08, timeScale)) * .035 * Math.max(.12, timeScale);
        for (const d of dusts) {
          d.o.position.y -= d.vy * dt * timeScale;
          d.o.position.x += Math.sin(G.T * d.sp * timeScale + d.ph) * .08 * dt * timeScale;
          if (d.o.position.y < .25) d.o.position.y = HH - .35;
        }
        for (let i = chips.length - 1; i >= 0; i--) {
          const c = chips[i];
          c.life -= dt;
          c.vy -= 12 * dt;
          c.o.position.x += c.vx * dt;
          c.o.position.y += c.vy * dt;
          c.o.position.z += c.vz * dt;
          c.o.rotation.x += c.rx * dt;
          c.o.rotation.z += c.rz * dt;
          if (c.o.position.y < .04) { c.o.position.y = .04; c.vy *= -.35; c.vx *= .7; c.vz *= .7; }
          if (c.life <= 0) { W.remove(c.o); chips.splice(i, 1); }
        }
      }

      if (!alive) return;
      markActive();

      // ---- 11. 破局演出分叉：快拍崩簧撞开门 / 慢拍停摆滑开门
      // 清掉尚未开始播报的旧排队台词，但不打断正在说的这一句
      talkQ.length = 0;
      const isFast = outcome === 'fast' || outcome === 'honest';

      if (outcome === 'honest') {
        // 老实人连踩 8 拍：旁白得意加速炫技，摆锤飙速两下当场卡壳崩断
        for (let i = 0; i < 6; i++) {
          const side = i % 2 ? 1 : -1;
          pivot.rotation.z = side * (1.02 + i * .03);
          weight.position.y = .65;
          met.position.x = side * .12;
          FX.tick();
          tone(920 + i * 110, .06, .12, 'triangle', 680);
          spawnChips(side, 5);
          me.shake = .07;
          yield .14;
        }
      }

      // 地面光条收回
      for (const b of bars) tween(.38, k => { b.scale.x = Math.max(.001, 1 - k); });
      refGroup.visible = false;

      if (isFast) {
        // 快拍崩簧：发条崩断、金属片四散、长摆杆甩飞把尽头红门撞开
        L.mtDone = 1;
        L.mtAfter = 'fast';
        L.mtPeriod = +period.toFixed(2);
        L.mtAfterSeen = 0;

        FX.slam(1.1);
        FX.creak();
        tone(175, .48, .22, 'sawtooth', 48);
        me.shake = .18;
        met.position.x = 0;
        met.rotation.z = 0;

        // 崩飞的发条碎片
        const shards = [];
        for (let i = 0; i < 8; i++) {
          const sh = box(.16, .04, .04, M.knob, 0, .65, MET_Z + .1, W);
          shards.push({ o: sh, vx: (R() - .5) * 7, vy: 2.5 + R() * 3.5, vz: 2 + R() * 5 });
        }
        run(function* () {
          let st0 = G.T;
          for (let n = 0; n < 50 && alive; n++) {
            yield 0;
            const dt = Math.min(.04, G.T - st0);
            st0 = G.T;
            for (const q of shards) {
              q.vy -= 14 * dt;
              q.o.position.x += q.vx * dt;
              q.o.position.y = Math.max(.03, q.o.position.y + q.vy * dt);
              q.o.position.z += q.vz * dt;
              q.o.rotation.x += 11 * dt;
              q.o.rotation.z += 9 * dt;
            }
          }
        });

        // 将摆杆脱离节拍器并沿 -Z 甩飞撞开红门
        const fly = new T3.Group();
        fly.position.set(0, .58, MET_Z + .12);
        fly.rotation.z = pivot.rotation.z;
        pivot.visible = false;
        const flyRod = new T3.Mesh(new T3.CylinderGeometry(.042, .055, rodLen, 12), M.knob);
        flyRod.position.y = rodLen / 2;
        const flyTip = new T3.Mesh(new T3.SphereGeometry(.095, 12, 10), M.door);
        flyTip.position.y = rodLen;
        const flyW = new T3.Mesh(new T3.BoxGeometry(.44, .34, .26), M.star);
        flyW.position.y = weight.position.y;
        fly.add(flyRod, flyTip, flyW);
        W.add(fly);

        // 梯形框与底座震开让路
        tween(.7, k => {
          baseL.position.x = -1.75 * k;
          frameL.position.x = -1.75 * k;
          frameL.rotation.z = .28 * k;
          baseR.position.x = 1.75 * k;
          frameR.position.x = 1.75 * k;
          frameR.rotation.z = -.28 * k;
        }, ease);

        yield tween(.42, k => {
          fly.position.z = lerp(MET_Z + .12, DOOR_Z + .25, k);
          fly.position.y = .58 + Math.sin(k * Math.PI) * 1.15;
          fly.rotation.x = -k * 3.1;
          fly.rotation.z = lerp(rodAngle, .9, k);
        }, x => x * x, () => {
          FX.slam(1.0);
          me.shake = .16;
        });

        // 红门被狠狠撞开，摆杆弹落一旁
        tween(.42, k => { exitDoor.leaf.rotation.y = lerp(.04, 2.08, k); }, X.back);
        tween(.55, k => {
          fly.position.set(lerp(0, 2.1, k), lerp(.9, .14, k * k), lerp(DOOR_Z + .25, DOOR_Z + 1.4, k));
          fly.rotation.z = lerp(.9, 1.56, k);
        });
        yield .45;
      } else {
        // 慢拍停摆（或稳步抵达）：摆杆僵死半空，框架让道，红门缓缓滑开
        L.mtDone = 1;
        L.mtAfter = 'slow';
        L.mtPeriod = +period.toFixed(2);
        L.mtAfterSeen = 0;

        const freezeA = rodAngle >= 0 ? Math.max(.46, rodAngle) : Math.min(-.46, rodAngle);
        FX.creak();
        yield tween(.65, k => {
          pivot.rotation.z = lerp(rodAngle, freezeA, k);
          met.position.x = lerp(met.position.x, 0, k);
        }, ease);
        yield .35;
        // 节拍器缓缓向两侧退开并停在门廊边，红门滑开
        tone(310, .65, .07, 'sine', 240);
        tween(1.1, k => {
          baseL.position.x = -1.9 * k;
          frameL.position.x = -1.9 * k;
          baseR.position.x = 1.9 * k;
          frameR.position.x = 1.9 * k;
          pivot.position.x = 1.9 * k;
        }, ease);
        yield exitDoor.open(1.9, 1.25);
      }

      enqueueTalk('mt8', .25);
      markActive();

      // ---- 12. 恢复自由行走，穿出尽头红门（发呆 9 秒则温和滑步送出门，绝不卡死）
      me.yaw = 0;
      me.pitch = 0;
      me.roll = 0;
      X.lens(null);
      X.clamp(p => {
        p.x = clamp(p.x, -HX + .42, HX - .42);
        p.z = clamp(p.z, DOOR_Z - 1.4, 3.6);
        return null;
      });
      me.on = true;

      let led = false; // once he is being shown out, his own drift must not count as walking
      let exitT0 = G.T, prevExitT = G.T, lastMoveT = G.T, lastPosZ = me.p.z;
      while (alive && me.p.z > DOOR_Z + .95) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - prevExitT));
        prevExitT = G.T;
        if (busy()) lastSpeakEndT = G.T;
        tryFiller(0, G.T - lastMoveT, G.T - playT0);

        // 仍支持空格/点屏朝红门稳步前推
        if (X.jump()) {
          if (G.T - lastTouchTapT > .35) requestStep();
        }
        if (stepQueued) {
          stepQueued = false;
          me.p.z = Math.max(DOOR_Z + .5, me.p.z - 1.55);
          me.p.x = lerp(me.p.x, 0, .28);
          FX.step();
          lastMoveT = G.T;
        }
        if (Math.abs(me.p.z - lastPosZ) > .02) {
          lastPosZ = me.p.z;
          lastMoveT = G.T;
        }
        // 开门后如果发呆超过 7.5 秒（或总时间已超 62 秒），温和送进红门
        if (led || G.T - lastMoveT > 5 || G.T - playT0 > 62) { led = !(G.key.KeyS || G.key.ArrowDown);
          me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 3.2));
          me.p.z -= 4.8 * dt;
        }
        if (G.T - exitT0 > 12) { me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 12)); me.p.z -= 8 * dt; } // nobody can walk against this
      }

      // 等当前最后一句旁白自然说完（不抢断，上限 4 秒防阻塞）
      const waitVoiceT = G.T;
      while (alive && busy() && G.T - waitVoiceT < 10) yield 0;

      cleanup();
      yield* home(0);
      return;
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
};

// 我自己觉得最可能出错的三处：
// 1. 移动端触摸输入与 game.js 原生 cv 触摸监听的交互竞态：
//    本模块用 window capture 监听 touchstart 让右半屏轻点立刻踩拍，并用 0.35s 窗口过滤随后 game.js 在 touchend 置位的 X.jump()；
//    如果玩家在手机上以刚好 0.35s~0.40s 的节奏点按右半屏，或外接/自定义虚拟“跳”按钮与触屏同时触发，可能出现一次轻点误计两步或漏掉一次跳键。
// 2. X.clearWorld() 清空全局 tasks 数组对调用方式的耦合：
//    game.js 的 clearWorld() 会直接把 tasks 重置为 []，因此 play() 在清场后必须另起 run(stage()) 才能继续执行；
//    如果宿主不是用 run(PLAY_mt(K).run()) 而是用 yield* PLAY_mt(K).run() 并期望在返回后继续跑后续语句，原外层协程会被 clearWorld() 抹掉而不会继续，只能由本模块内部 yield* home(0) 自行回主走廊。
// 3. 触发条件与破局余波跨模块衔接依赖宿主配合：
//    when(L) 依赖外部将旁白期连跳/转身打断记入 G.L.mtJumps 与 G.L.mtInterrupts，破局写入的 G.L.mtAfter ('fast'/'slow') 与 mt9 也需下一章或 loose.js 读取才能兑现“慢半拍”与“崩簧余震”；
//    此外，若 lines.js 尚未合并 mt1..mt9 且无对应 VO 音频文件，兜底注入 X.L 后会走字数估算时长与浏览器 speechSynthesis，某些环境下可能出现语速或静音表现差异。

// 倒带换位（na）—— 对应 batch3.txt 台词前缀 na
// 接口：window.PLAY_na = K => ({ run: function* () {...}, when: L => 布尔 })
//
// 读取的既有记忆：
//   G.L.spilt / G.L.apples > 4   39 章滚出的苹果
//   G.L.paid  / G.L.apples < 0   负苹果债变红的第五颗星
//   G.L.packed                   40 章顶进主走廊墙面的半截椅背
//   G.nk > 2                     主走廊“4380”好评牌已被点成“MANY”
//   G.L.moonOut                  小月球已被踢进后门
//   G.L.four                     39 章留下的“4”木牌
//
// 本文件新加到 G.L 的记忆：
//   G.L.naDone        (0 | 1)    是否已完成「倒带换位」，防止 when(L) 重复触发
//   G.L.naOutcome     ('rewritten' | 'partial' | 'washed')
//                                收场结果：改写锁死 / 部分改写 / 原位洗白
//   G.L.naSwaps       (Array)    每件错位塞入槽的记录 [{ item, from, to }]
//   G.L.naCh39Stars   (0 | 1)    红星或旧物塞回 39 章槽：39 章桌面苹果变金星、负苹果债销账
//   G.L.naChairStar3  (0 | 1)    木椅或旧物塞进五星房槽：抹除一星暴走、三号星位嵌木椅
//   G.L.naBoard4      (0 | 1)    “4”木牌或旧物塞进 4380 槽：主走廊好评牌永久改回“4”
//   G.L.naChalk       (0 | 1)    全程按兵不动洗白清零：主走廊地板留下擦不掉的校对白粉印
//   G.L.naBack        (number)   可选触发计数：宿主在主走廊监测面朝红门连续倒退秒数（>= 5）
//   G.L.naBump        (0 | 1)    可选触发标记：宿主在主走廊监测倒退撞上拍翻在地的 4380 牌
//   G.L.naReady       (0 | 1)    可选触发标记：宿主手动标记条件就绪
window.PLAY_na = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, home, X } = K;
  const V3 = T3.Vector3;
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);
  const mem = () => G.L || (G.L = {});

  // 兜底补齐 na1..na9 台词（若宿主 lines.js 尚未合并，不覆盖已有条目）
  const NA_LINES = {
    na1: ['Walking backwards? Having second thoughts.|Lovely. Let us tidy the earlier pages.', '倒着走？这是反悔了。|正好，咱们把前头收拾干净。'],
    na2: ['Put the apple back where it belongs.|Wait, why is it heading left.', '把那东西放回原处去。|等等，你往哪边推呢。'],
    na3: ['Still as a statue. Good boy.|Soon it will be as if nothing happened.', '站得纹丝不动，真听话。|马上就当什么都没发生过。'],
    na4: ['I saw that twitch.|Freeze when the lamp looks, please.', '我看见你动了一下。|校对灯照过来时别乱动。'],
    na5: ['A chair in the star slot?|Odd. My notes say it was always there.', '把椅子塞进星坑里了？|怪了，稿子上本来就这么写。'],
    na6: ['Hold on, the dates are slipping.|Did I check behind you just now.', '慢着，前后顺序乱套了。|我刚才是不是漏看你一眼。'],
    na7: ['Four readers only, and stars on the desk.|How tidy my draft is.', '四位读者，桌上摆金星。|我的初稿可真工整啊。'],
    na8: ['Revision complete. Much cleaner now.|Do not ask how it used to look.', '修订完毕，清清爽爽。|以前长什么样，就别问了。'],
    na9: ['Never gave one star, you see.|Just a lovely chair where star three sat.', '看吧，你从没打过一星。|三号星位本来就嵌着椅子。'],
    na10: ['Wright stood quite still under my lamp.|Saves me lying about the dotted lines later.', '莱特在校对灯底下老实得跟塑像似的。|也好，省得待会儿我还得替虚线编圆谎。'],
    na11: ['Wright twitched under the lamp yet again.|My eyesight can easily spare him another second.', '校对灯一亮，莱特又没忍住动了一下。|我眼神够好，黑灯多宽限他一秒也照样看得清。'],
    na12: ['Wright batted everything loose and picked no slot.|Typical. Break my filing system, walk away.', '莱特把旧物全拍散了，倒没往一个槽里塞。|真行，把我好端端的档案柜掀翻就完事。'],
    na13: ['One piece went back where I put it.|Ignore the chalk. Only tidy drafts leave dust.', '总算有一件乖乖钻回原槽了。|别盯那圈白粉印，干净的稿子才掉粉呢。']
  };
  const ensureLines = () => {
    if (!X || !X.L) return;
    for (const id in NA_LINES) if (!X.L[id]) X.L[id] = NA_LINES[id];
  };
  ensureLines();

  const countConseq = l => {
    let n = 0;
    if (l.spilt || (l.apples || 0) > 4) n++;
    if (l.paid || (l.apples || 0) < 0) n++;
    if (l.packed) n++;
    if (G.nk > 2 || l.manyBoard) n++;
    if (l.moonOut) n++;
    return n;
  };

  const when = L => {
    const l = L || G.L || {};
    if (l.naDone) return false;
    if (countConseq(l) < 2) return false;
    // 若宿主维护了倒退秒数或撞牌标记，则按实时动作触发；否则仅凭既有两件以上怪事后果返回就绪
    if (l.naBack !== undefined || l.naBump !== undefined) {
      return (l.naBack || 0) >= 5 || !!l.naBump || !!l.naReady;
    }
    return true;
  };

  function* play() {
    ensureLines();
    try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
    me.on = false;
    hush();
    const fadeEl = document.querySelector('#fade');
    const curOp = +(fadeEl && fadeEl.style.opacity || 0);
    if (curOp < .92) yield fade(1, .38, '#e3ebf1');
    // clearWorld() 会清空 tasks，因此清场后另起 run(stage())
    X.clearWorld();
    run(stage());
  }

  function* stage() {
    ensureLines();
    const W = X.W;
    const L = mem();
    const la = G.last, lp = G.loop;

    const HX = 5.4, HH = 4.6, Z_BACK = 5.0, Z_DOOR = -15.4;
    const LEN = Z_BACK - Z_DOOR;
    const MID_Z = (Z_BACK + Z_DOOR) / 2;

    G.stage = G.route = 'na';
    G.last = la;
    G.loop = lp;
    X.H = { solid: false, walls: [], Ln: -Z_DOOR };
    X.floor(() => 0);
    X.clamp(null);
    X.sky(0xdce5ed, 18, 92);
    X.sun(new V3(.06, 1, .14).normalize(), .92);
    X.hemi.color.set(0xedf4ff);
    X.hemi.groundColor.set(0xc9d2dc);
    X.hemi.intensity = 1.82;

    try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e) {}

    me.p.set(0, 0, 2.2);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = -.03;
    me.roll = 0;
    me.eye = 1.62;
    me.on = false;

    // 统一资源登记，退场时彻底移出场景并释放自建材质、几何体与 label 纹理
    const ownObjs = [];
    const ownMats = [];
    const ownGeos = [];
    const ownLabels = [];
    const mkMat = m => { ownMats.push(m); return m; };
    const mkGeo = g => { ownGeos.push(g); return g; };
    const trackLabel = m => { ownLabels.push(m); return m; };
    const addOwn = (o, parent = W) => { parent.add(o); ownObjs.push(o); return o; };

    // 仅使用纯色/半透明材质与 three.js 几何体，零外部贴图、零 AI 图
    const appleMat = mkMat(new T3.MeshStandardMaterial({ color: 0xb8372a, roughness: .36 }));
    const stemMat = mkMat(new T3.MeshStandardMaterial({ color: 0x4d3a28, roughness: .9 }));
    const redStarMat = mkMat(new T3.MeshStandardMaterial({ color: 0xbf3a2c, roughness: .4, emissive: 0x6b1810, emissiveIntensity: .22 }));
    const dashBaseMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: .78 }));
    const dashWarnMat = mkMat(new T3.MeshBasicMaterial({ color: 0xd98a2b, transparent: true, opacity: .92 }));
    const floorRingMat = mkMat(new T3.MeshBasicMaterial({ color: 0x6f8296, transparent: true, opacity: .45, depthWrite: false }));
    const chalkMat = mkMat(new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    const coneMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf4faff, transparent: true, opacity: .03, side: T3.DoubleSide, depthWrite: false }));
    const poolMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf5faff, transparent: true, opacity: .05, depthWrite: false }));
    const poolRimMat = mkMat(new T3.MeshBasicMaterial({ color: 0x9ab7d6, transparent: true, opacity: .08, depthWrite: false }));
    const bulbMat = mkMat(new T3.MeshBasicMaterial({ color: 0xdde7f0 }));
    const coolStripMat = mkMat(new T3.MeshBasicMaterial({ color: 0xeef6ff }));

    // ---- 1. 搭建冷白倒带走廊与尽头红门
    const floorMesh = K.tile(box(HX * 2 + .6, .16, LEN + 5, M.floor, 0, -.08, MID_Z, W), HX * 2 + .6, LEN + 5);
    floorMesh.castShadow = false;
    const runner = K.tile(box(2.2, .016, LEN - .6, M.path, 0, .006, MID_Z, W), 2.2, LEN - .6);
    runner.castShadow = false;
    // 地面淡细标尺线，强化“时间倒放校对台”观感
    for (let z = 3.2; z >= Z_DOOR + 1.4; z -= 2.2) {
      box(HX * 1.85, .006, .03, M.trim, 0, .011, z, W).castShadow = false;
    }

    // 侧墙、踢脚线与纵深立柱
    for (const s of [-1, 1]) {
      box(.24, HH, LEN + .6, M.wall, s * (HX + .12), HH / 2, MID_Z, W);
      box(.06, .14, LEN, M.trim, s * (HX - .02), .07, MID_Z, W);
      for (let z = 3.4; z >= Z_DOOR + 1; z -= 4.8) {
        box(.08, HH - .2, .12, M.trim, s * (HX - .03), HH / 2, z, W).castShadow = false;
      }
    }
    // 后墙与前门墙
    box(HX * 2 + .6, HH, .24, M.wall, 0, HH / 2, Z_BACK + .12, W);
    const dw = 1.32, dh = 2.34;
    box(HX - dw / 2 + .2, HH, .24, M.wall, -(HX + dw / 2) / 2 - .05, HH / 2, Z_DOOR - .12, W);
    box(HX - dw / 2 + .2, HH, .24, M.wall, (HX + dw / 2) / 2 + .05, HH / 2, Z_DOOR - .12, W);
    box(dw + .1, HH - dh, .24, M.wall, 0, (HH + dh) / 2, Z_DOOR - .12, W);
    // 天花板与冷白顶灯
    box(HX * 2 + .4, .12, LEN + .6, M.panel, 0, HH + .06, MID_Z, W).castShadow = false;
    for (let z = 2.6; z >= Z_DOOR + 2; z -= 4.4) {
      const st = box(1.8, .026, .34, coolStripMat, 0, HH - .02, z, W);
      st.castShadow = false;
      ownObjs.push(st);
    }

    // 尽头红门与门后出口台
    const exitDoor = door(1.15, 2.25, 'THE END');
    exitDoor.position.set(0, 0, Z_DOOR);
    W.add(exitDoor);
    const exitPad = K.tile(box(4.8, .10, 4.4, M.path, 0, -.055, Z_DOOR - 2.2, W), 4.8, 4.4);
    exitPad.castShadow = false;
    const exitGlow = new T3.Mesh(mkGeo(new T3.PlaneGeometry(1.36, 2.34)), M.lamp);
    exitGlow.position.set(0, 1.17, Z_DOOR - .28);
    addOwn(exitGlow, W);

    // 走廊入口旁斜倒着的“4380/MANY”旧牌残影（呼应触发场景）
    const fallenBoard = new T3.Group();
    box(1.35, .92, .05, M.white, 0, .5, 0, fallenBoard);
    box(.05, .8, .05, M.trim, -.52, .12, 0, fallenBoard);
    box(.05, .8, .05, M.trim, .52, .12, 0, fallenBoard);
    const fbLabel = trackLabel(label([
      ['AFFIRMATION FIRST', .13, .11, '#f4f1ea', 700],
      [G.nk > 2 ? 'MANY' : String(G.days || 4380), .52, .42, C.ink, 700],
      ['好评记录', .84, .13, '#6d6860', 600]
    ], 1.26, .84, { bar: '#5d7466' }));
    fbLabel.position.set(0, .5, .03);
    fallenBoard.add(fbLabel);
    fallenBoard.position.set(3.2, .14, 2.3);
    fallenBoard.rotation.set(-1.12, -.55, .18);
    addOwn(fallenBoard, W);

    // ---- 2. 走廊两侧四个发光章节槽位（四根细 box 外框 + label 标章号 + 地面导引条）
    const SLOT_W = 1.62, SLOT_H = 1.78, SLOT_Y = 1.32;
    const slotDefs = [
      { id: 'star5', side: -1, z: -8.6, zh: '五星房', en: 'FIVE STARS', sub: 'STAR SLOT' },
      { id: 'board4380', side: -1, z: -3.6, zh: G.nk > 2 ? 'MANY 牌' : '4380 牌', en: G.nk > 2 ? 'MANY' : String(G.days || 4380), sub: 'BOARD SLOT' },
      { id: 'ch39', side: 1, z: -8.6, zh: '第39章', en: 'CH.39 APPLES', sub: 'ARITHMETIC' },
      { id: 'ch40', side: 1, z: -3.6, zh: '第40章', en: 'CH.40 CHAIR', sub: 'EMPTY CHAIR' }
    ];
    const slots = {};
    const slotList = [];

    for (const def of slotDefs) {
      const g = new T3.Group();
      const sx = def.side * (HX - .14);
      g.position.set(sx, 0, def.z);
      g.rotation.y = -def.side * Math.PI / 2;

      const frameMat = mkMat(new T3.MeshStandardMaterial({
        color: 0xe6f2ff,
        emissive: 0x8bb6e0,
        emissiveIntensity: .42,
        roughness: .35
      }));
      const fillMat = mkMat(new T3.MeshBasicMaterial({
        color: 0xdff0ff,
        transparent: true,
        opacity: .16,
        side: T3.DoubleSide,
        depthWrite: false
      }));

      // 四根细 box() 拼出外框
      const railT = .075, railD = .12;
      box(SLOT_W + railT, railT, railD, frameMat, 0, SLOT_Y + SLOT_H / 2, .05, g);
      box(SLOT_W + railT, railT, railD, frameMat, 0, SLOT_Y - SLOT_H / 2, .05, g);
      box(railT, SLOT_H, railD, frameMat, -SLOT_W / 2, SLOT_Y, .05, g);
      box(railT, SLOT_H, railD, frameMat, SLOT_W / 2, SLOT_Y, .05, g);

      const backPlane = new T3.Mesh(mkGeo(new T3.PlaneGeometry(SLOT_W - .08, SLOT_H - .08)), fillMat);
      backPlane.position.set(0, SLOT_Y, .02);
      g.add(backPlane);

      // 底部地板光带，方便俯视或远处辨认槽位
      const floorStrip = box(SLOT_W, .016, .62, fillMat, 0, .015, .36, g);
      floorStrip.castShadow = false;

      // 槽位上方章号牌
      const mkPlaque = (zh, en, barCol = '#587086') => {
        const lb = trackLabel(label([
          [zh, .38, .40, C.ink, 700],
          [en, .78, .20, '#5a626a', 600]
        ], 1.56, .52, { bg: '#f1f5f9', bar: barCol }));
        lb.position.set(0, SLOT_Y + SLOT_H / 2 + .36, .04);
        return lb;
      };
      let plaque = mkPlaque(def.zh, def.en);
      g.add(plaque);

      addOwn(g, W);
      const slotObj = {
        ...def,
        g,
        frameMat,
        fillMat,
        plaque,
        setPlaque: (zh, en, barCol) => {
          g.remove(slotObj.plaque);
          slotObj.plaque = mkPlaque(zh, en, barCol);
          g.add(slotObj.plaque);
        },
        center: new V3(def.side * (HX - .46), SLOT_Y, def.z),
        occupied: null,
        homeCount: 0,
        wrongFilled: false,
        pulse: 0
      };
      slots[def.id] = slotObj;
      slotList.push(slotObj);
    }

    // ---- 3. 复用几何体构建四件旧物（apple / chair / X.star / card4）
    const card4Tpl = trackLabel(label([['4', .54, .84, '#2b2927', 700]], .42, .34, { bg: '#f6f3ea' }));
    const card4FaceMat = card4Tpl.material;
    card4Tpl.geometry.dispose();

    const mkApple = (sc = 2.15) => {
      const a = new T3.Group();
      const b = new T3.Mesh(mkGeo(new T3.SphereGeometry(.095, 18, 12)), appleMat);
      b.scale.y = .9;
      b.castShadow = true;
      const s = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.007, .009, .07, 6)), stemMat);
      s.position.y = .105;
      s.rotation.z = .3;
      a.add(b, s);
      a.scale.setScalar(sc);
      return a;
    };
    const mkChair = (sc = .82) => {
      const g = new T3.Group();
      box(.52, .06, .52, M.door, 0, -.04, 0, g);
      box(.52, .56, .05, M.door, 0, .28, .235, g);
      for (const x of [-.22, .22]) for (const z of [-.22, .22]) box(.05, .45, .05, M.door, x, -.275, z, g);
      g.scale.setScalar(sc);
      return g;
    };
    const mkRedStar = () => {
      const g = new T3.Group();
      const st = X.star(.40);
      st.material = redStarMat;
      st.castShadow = true;
      g.add(st);
      // 残缺缺口视觉标记（一角深色暗痕）
      const notch = box(.14, .14, .11, M.dark, .21, .21, 0, g);
      notch.rotation.z = .55;
      return g;
    };
    const mkCard4 = (sc = 1.05) => {
      const g = new T3.Group();
      box(.026, .46, .026, M.frame, 0, -.23, 0, g);
      box(.44, .36, .026, M.white, 0, .14, 0, g);
      const fg = mkGeo(new T3.PlaneGeometry(.42, .34));
      for (const s of [1, -1]) {
        const p = new T3.Mesh(fg, card4FaceMat);
        p.position.set(0, .14, s * .016);
        if (s < 0) p.rotation.y = Math.PI;
        g.add(p);
      }
      g.scale.setScalar(sc);
      return g;
    };

    // 四件浮空旧物及其原本归属槽与虚线轨迹
    const itemDefs = [
      { id: 'apple',   home: 'ch39',  pref: 'star5',     spawn: [ .45, 1.38, -6.6], build: mkApple },
      { id: 'chair',   home: 'ch40',  pref: 'star5',     spawn: [ .65, 1.32, -3.2], build: mkChair },
      { id: 'redstar', home: 'star5', pref: 'ch39',      spawn: [-.60, 1.46, -7.8], build: mkRedStar },
      { id: 'card4',   home: 'ch39',  pref: 'board4380', spawn: [ .35, 1.36, -4.6], build: mkCard4 }
    ];

    const items = [];
    const DASH_N = 7;
    const dashGeo = mkGeo(new T3.BoxGeometry(.10, .026, .24));
    const shadowGeo = mkGeo(new T3.RingGeometry(.20, .30, 20));

    for (let i = 0; i < itemDefs.length; i++) {
      const def = itemDefs[i];
      const o = def.build();
      o.position.set(def.spawn[0], .12, def.spawn[2]);
      addOwn(o, W);

      const ring = new T3.Mesh(shadowGeo, floorRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(def.spawn[0], .022, def.spawn[2]);
      addOwn(ring, W);

      const dashes = [];
      for (let d = 0; d < DASH_N; d++) {
        const dm = new T3.Mesh(dashGeo, dashBaseMat);
        dm.castShadow = false;
        dm.visible = false;
        addOwn(dm, W);
        dashes.push(dm);
      }

      items.push({
        id: def.id,
        o,
        ring,
        dashes,
        homeSlot: slots[def.home],
        prefSlot: slots[def.pref],
        pos: new V3(def.spawn[0], def.spawn[1], def.spawn[2]),
        vel: new V3(),
        baseY: def.spawn[1],
        ph: i * 1.6 + R(),
        driftSp: .13 + i * .014,
        state: 'drift', // 'drift' | 'pushed' | 'snapback' | 'locked_wrong' | 'returned'
        touched: false,
        lockSlot: null,
        snapFrom: new V3(),
        snapTo: new V3(),
        snapT: 0
      });
    }

    const updateDashes = (it, t) => {
      if (it.state === 'locked_wrong' || it.state === 'returned') {
        for (const dm of it.dashes) dm.visible = false;
        return;
      }
      const p0 = it.pos, p1 = it.homeSlot.center;
      const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
      const yaw = Math.atan2(dx, dz);
      const horiz = Math.hypot(dx, dz) || .001;
      const pitch = -Math.atan2(dy, horiz);
      for (let i = 0; i < it.dashes.length; i++) {
        const dm = it.dashes[i];
        // 虚线向原槽位缓慢倒卷流动
        const u = ((i + (t * .85) % 1) / it.dashes.length);
        dm.visible = true;
        dm.material = it.state === 'pushed' ? dashWarnMat : dashBaseMat;
        dm.position.set(lerp(p0.x, p1.x, u), lerp(p0.y, p1.y, u), lerp(p0.z, p1.z, u));
        dm.rotation.set(pitch, yaw, 0, 'YXZ');
      }
    };

    // ---- 4. 走廊上空来回扫射的半透明白光锥 + 点光源 + 地面光斑
    const lampPivot = new T3.Group();
    lampPivot.position.set(0, HH - .12, -5.8);
    addOwn(lampPivot, W);

    const housing = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.20, .34, .32, 16)), M.dark);
    housing.position.y = -.14;
    lampPivot.add(housing);
    const bulb = new T3.Mesh(mkGeo(new T3.CircleGeometry(.28, 20)), bulbMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.y = -.305;
    lampPivot.add(bulb);

    const CONE_H = 5.3;
    const coneMesh = new T3.Mesh(mkGeo(new T3.ConeGeometry(3.2, CONE_H, 32, 1, true)), coneMat);
    coneMesh.position.y = -CONE_H / 2 - .22;
    lampPivot.add(coneMesh);

    const spotLight = new T3.PointLight(0xf2f8ff, .25, 22, 1.35);
    spotLight.position.set(0, 2.5, -5.8);
    addOwn(spotLight, W);

    const floorPool = new T3.Mesh(mkGeo(new T3.CircleGeometry(2.35, 32)), poolMat);
    floorPool.rotation.x = -Math.PI / 2;
    floorPool.position.set(0, .024, -5.8);
    addOwn(floorPool, W);
    const floorPoolRim = new T3.Mesh(mkGeo(new T3.RingGeometry(2.26, 2.44, 36)), poolRimMat);
    floorPoolRim.rotation.x = -Math.PI / 2;
    floorPoolRim.position.set(0, .026, -5.8);
    addOwn(floorPoolRim, W);

    // 地板洗白校对白粉印（全程不动或归位时显现）
    const chalkGroup = new T3.Group();
    const chalkRing = new T3.Mesh(mkGeo(new T3.RingGeometry(1.55, 1.72, 48)), chalkMat);
    chalkRing.rotation.x = -Math.PI / 2;
    chalkRing.position.y = .026;
    chalkGroup.add(chalkRing);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const tick = new T3.Mesh(mkGeo(new T3.BoxGeometry(.09, .01, .52)), chalkMat);
      tick.position.set(Math.cos(a) * 1.62, .027, Math.sin(a) * 1.62);
      tick.rotation.y = -a + Math.PI / 2;
      chalkGroup.add(tick);
    }
    chalkGroup.position.set(0, 0, -5.6);
    addOwn(chalkGroup, W);

    const DOWN = new V3(0, -1, 0);
    const tmpDir = new V3();
    const tmpQuat = new T3.Quaternion();
    const aimLampAt = (tx, ty, tz, lerpK = 1) => {
      tmpDir.set(tx - lampPivot.position.x, ty - lampPivot.position.y, tz - lampPivot.position.z).normalize();
      tmpQuat.setFromUnitVectors(DOWN, tmpDir);
      if (lerpK >= 1) lampPivot.quaternion.copy(tmpQuat);
      else lampPivot.quaternion.slerp(tmpQuat, clamp(lerpK, 0, 1));
      // 同步地面光斑与点光源位置
      const worldDir = tmpDir.copy(DOWN).applyQuaternion(lampPivot.quaternion);
      if (worldDir.y < -.15) {
        const tFloor = (.024 - lampPivot.position.y) / worldDir.y;
        const fx = clamp(lampPivot.position.x + worldDir.x * tFloor, -HX + .4, HX - .4);
        const fz = clamp(lampPivot.position.z + worldDir.z * tFloor, Z_DOOR + .6, Z_BACK - .6);
        floorPool.position.set(fx, .024, fz);
        floorPoolRim.position.set(fx, .026, fz);
        spotLight.position.set(lerp(lampPivot.position.x, fx, .55), 2.35, lerp(lampPivot.position.z, fz, .55));
      }
    };

    // ---- 5. 串行不抢断旁白队列（上一句说完才接下一句）
    let alive = true, cleaned = false;
    const said = {};
    const talkQ = [];
    let talkPumpOn = false;
    let sayBusy = false;
    let lastBeatT = G.T;
    let lastSpeakEndT = G.T;
    const markBeat = () => { lastBeatT = G.T; };

    const enqueueTalk = (id, gap = .28) => {
      if (!alive || said[id] || !X.L || !X.L[id]) return;
      said[id] = 1;
      talkQ.push([id, gap]);
      if (!talkPumpOn) {
        talkPumpOn = true;
        run(function* () {
          while (alive && talkQ.length) {
            const [nid, ngap] = talkQ.shift();
            while (alive && busy()) yield 0;
            if (!alive) break;
            sayBusy = true;
            markBeat();
            yield* say(nid, ngap);
            sayBusy = false;
            markBeat();
          }
          talkPumpOn = false;
        });
      }
    };

    // ---- 6. 电脑与手机统一输入（不锁鼠标：左键点击/拖视角 + 手机摇杆/跳/点屏）
    let pendingAction = null;
    let dragActive = false, dragMoved = 0, dragX = 0, dragY = 0, dragT0 = 0;
    let lastTouchActionT = -9;
    const touchTrack = Object.create(null);

    const guard = () => {
      if (!alive || G.stage !== 'na') { cleanup(); return false; }
      return true;
    };
    const onMouseDown = e => {
      if (!guard() || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      // 拦截 game.js 在 cv 上触发的 pointerLock
      e.stopImmediatePropagation();
      dragActive = true;
      dragMoved = 0;
      dragX = e.clientX;
      dragY = e.clientY;
      dragT0 = performance.now();
    };
    const onMouseMove = e => {
      if (!guard() || !dragActive) return;
      const dx = e.clientX - dragX, dy = e.clientY - dragY;
      dragX = e.clientX;
      dragY = e.clientY;
      dragMoved += Math.abs(dx) + Math.abs(dy);
      if (me.on && dragMoved > 5) {
        me.yaw -= dx * .0045;
        me.pitch = clamp(me.pitch - dy * .0036, -1.05, 1.05);
      }
    };
    const onMouseUp = e => {
      if (!guard() || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      e.stopImmediatePropagation();
      const wasDrag = dragActive;
      dragActive = false;
      if (wasDrag && dragMoved < 12 && performance.now() - dragT0 < 380 && G.T - lastTouchActionT > .45) {
        pendingAction = { x: e.clientX, y: e.clientY, touch: false };
      }
    };
    const onTouchStart = e => {
      if (!guard()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        touchTrack[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now(), left: t.clientX < window.innerWidth * .42 };
      }
    };
    const onTouchEnd = e => {
      if (!guard()) return;
      const hasLeft = [...e.changedTouches].some(x => touchTrack[x.identifier] && touchTrack[x.identifier].left);
      for (const t of e.changedTouches) {
        const q = touchTrack[t.identifier];
        delete touchTrack[t.identifier];
        if (!q) continue;
        if (performance.now() - q.t < 260 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 16) {
          lastTouchActionT = G.T;
          pendingAction = { x: t.clientX, y: t.clientY, touch: true };
          if (!q.left && !hasLeft && e.target === X.cv) e.stopImmediatePropagation();
        }
      }
    };
    const onKeyDown = e => {
      if (!guard()) return;
      if (e.code === 'KeyE' && !e.repeat) {
        pendingAction = { x: window.innerWidth / 2, y: window.innerHeight / 2, touch: false };
      }
    };

    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mousemove', onMouseMove, true);
    window.addEventListener('mouseup', onMouseUp, true);
    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);
    window.addEventListener('keydown', onKeyDown, true);

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      dragActive = false;
      talkQ.length = 0;
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('mousemove', onMouseMove, true);
      window.removeEventListener('mouseup', onMouseUp, true);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      window.removeEventListener('keydown', onKeyDown, true);
      X.lens(null);
      X.clamp(null);
      G.tick = null;
      me.look = null;
      me.roll = 0;
      me.eye = 1.62;
      me.pitch = 0;
      X.hemi.color.set(0xffffff);
      X.cam.fov = 68;
      X.cam.updateProjectionMatrix();
      for (const lb of ownLabels) {
        if (lb.parent) lb.parent.remove(lb);
        try { if (lb.material && lb.material.map) lb.material.map.dispose(); } catch (e) {}
        try { if (lb.material) lb.material.dispose(); } catch (e) {}
      }
      ownLabels.length = 0;
      for (const o of ownObjs) { if (o.parent) o.parent.remove(o); }
      ownObjs.length = 0;
      for (const g of ownGeos) { try { g.dispose(); } catch (e) {} }
      ownGeos.length = 0;
      for (const m of ownMats) { try { m.dispose(); } catch (e) {} }
      ownMats.length = 0;
    };

    // 房间碰撞边界（开红门前封住门洞，开门后允许穿门而出）
    let doorOpen = false;
    X.clamp(p => {
      const inDoor = doorOpen && Math.abs(p.x) < .62;
      p.x = clamp(p.x, -HX + .46, HX - .46);
      p.z = clamp(p.z, inDoor ? Z_DOOR - 2.4 : Z_DOOR + .55, Z_BACK - .46);
      return null;
    });

    try {
      // ---- 7. 进场演出：淡入冷白走廊，旧物缓缓浮空，虚线亮起，白光锥亮灯咔哒定格
      const stageT0 = G.T;
      aimLampAt(0, 0, -5.8, 1);
      fade(0, .55, '#e3ebf1');
      markBeat();
      yield .3;

      FX.rise();
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        tween(.55, k => {
          it.o.position.set(it.pos.x, lerp(.12, it.baseY, k), it.pos.z);
        }, X.back);
        FX.tick();
        yield .12;
      }
      for (const it of items) updateDashes(it, 0);
      // 首次闪亮一下光锥，清晰交代“亮灯咔哒”规则
      FX.tick();
      tone(980, .08, .10, 'square', 720);
      coneMat.opacity = .24;
      poolMat.opacity = .26;
      spotLight.intensity = 2.8;
      bulbMat.color.setHex(0xffffff);
      yield .45;
      tween(.35, k => {
        coneMat.opacity = lerp(.24, .035, k);
        poolMat.opacity = lerp(.26, .04, k);
        spotLight.intensity = lerp(2.8, .3, k);
      });
      enqueueTalk('na1', .25);
      markBeat();

      // ---- 8. 倒带换位主循环（最长 55 秒，塞错两件或耗尽即开门，绝不判负）
      const ray = new T3.Raycaster();
      const swaps = [];
      let wrongLocks = 0, returnedCount = 0;
      let anyTouched = false, lastSlapped = null;
      let caughtStreak = 0, mercyBonus = 0;
      let freezeT = 0, redTintT = 0;

      // 白光锥状态机：'off' -> 'warn' -> 'on' -> 'off'
      let lampState = 'off';
      let lampTimer = 3.8;
      let lampElapsed = 0;
      let cycleCount = 0;
      let feintReady = false, feintDone = false;
      let caughtThisOn = false;

      const playStartT = G.T;
      let prevT = G.T;
      let prevPx = me.p.x, prevPy = me.p.y, prevPz = me.p.z;

      X.jump();
      pendingAction = null;
      me.on = true;

      // 为被拍旧物挑选最顺手的错位槽（优先其经典错位槽，其次顺推方向未占用槽）
      const pickWrongSlot = (it, pushX, pushZ) => {
        const cands = slotList.filter(s => s !== it.homeSlot && !s.occupied);
        if (!cands.length) return null;
        let best = cands[0], bestScore = -1e9;
        for (const s of cands) {
          const dx = s.center.x - it.pos.x, dz = s.center.z - it.pos.z;
          const d = Math.hypot(dx, dz) || 1;
          const align = (dx / d) * pushX + (dz / d) * pushZ;
          const prefBonus = (s === it.prefSlot) ? .55 : 0;
          const score = align + prefBonus - d * .04;
          if (score > bestScore) { bestScore = score; best = s; }
        }
        return best;
      };

      const slapItem = (it, fromBump = false) => {
        if (!it || it.state === 'locked_wrong' || it.state === 'returned') return false;
        anyTouched = true;
        it.touched = true;
        lastSlapped = it;
        markBeat();

        // 计算从玩家推向旧物的水平方向
        let px = it.pos.x - me.p.x, pz = it.pos.z - me.p.z;
        const pl = Math.hypot(px, pz);
        if (pl > .05) { px /= pl; pz /= pl; }
        else { px = -Math.sin(me.yaw); pz = -Math.cos(me.yaw); }

        const targetSlot = pickWrongSlot(it, px, pz);
        if (targetSlot) {
          const tx = targetSlot.center.x - it.pos.x;
          const tz = targetSlot.center.z - it.pos.z;
          const td = Math.hypot(tx, tz) || 1;
          // 强辅助瞄准错位槽，确保电脑点按和手机靠近拍打都利落不别扭
          const blend = fromBump ? .62 : .88;
          const dirX = lerp(px, tx / td, blend);
          const dirZ = lerp(pz, tz / td, blend);
          const dl = Math.hypot(dirX, dirZ) || 1;
          const speed = fromBump ? 3.8 : 6.1;
          it.vel.set((dirX / dl) * speed, fromBump ? .75 : 1.15, (dirZ / dl) * speed);
          targetSlot.pulse = .8;
        } else {
          it.vel.set(px * 4.5, .9, pz * 4.5);
        }
        it.state = 'pushed';
        FX.pop();
        tone(420 + R() * 140, .14, .09, 'triangle', 640);
        if (!said.na2 && it.id === 'apple') enqueueTalk('na2', .28);
        return true;
      };

      const findClickTarget = (clientX, clientY) => {
        const unlocked = items.filter(it => it.state !== 'locked_wrong' && it.state !== 'returned');
        if (!unlocked.length) return null;

        // 1. 屏幕射线命中（带 0.95m 宽容球半径，点小苹果/木牌绝不吃力）
        const rect = X.cv.getBoundingClientRect();
        const ndcX = ((clientX - rect.left) / (rect.width || 1)) * 2 - 1;
        const ndcY = -((clientY - rect.top) / (rect.height || 1)) * 2 + 1;
        X.cam.updateMatrixWorld();
        ray.setFromCamera({ x: ndcX, y: ndcY }, X.cam);

        let rayBest = null, rayBestD = 1e9;
        const toIt = new V3();
        for (const it of unlocked) {
          toIt.subVectors(it.pos, ray.ray.origin);
          const along = toIt.dot(ray.ray.direction);
          if (along < .2 || along > 14) continue;
          const perpSq = ray.ray.distanceSqToPoint(it.pos);
          if (perpSq < .95 * .95 && along < rayBestD) {
            rayBestD = along;
            rayBest = it;
          }
        }
        if (rayBest) return rayBest;

        // 2. 兜底：若玩家站在旧物附近点击屏幕，自动拍打身前最近的一件
        const fwdX = -Math.sin(me.yaw), fwdZ = -Math.cos(me.yaw);
        let nearBest = null, nearBestScore = 1e9;
        for (const it of unlocked) {
          const dx = it.pos.x - me.p.x, dz = it.pos.z - me.p.z;
          const d = Math.hypot(dx, dz);
          if (d > 4.2) continue;
          const dot = (dx * fwdX + dz * fwdZ) / (d || 1);
          const score = d - dot * 1.1;
          if (score < nearBestScore) { nearBestScore = score; nearBest = it; }
        }
        return nearBest;
      };

      const triggerCaught = () => {
        caughtThisOn = true;
        caughtStreak++;
        freezeT = .75;
        redTintT = .75;
        me.v.set(0, 0, 0);
        me.on = false;
        me.shake = .09;
        markBeat();

        FX.bump();
        tone(640, .12, .12, 'square', 280);
        aimLampAt(me.p.x, .8, me.p.z, 1);

        // 把刚拍偏的一件旧物啪地弹回原轨一截
        const target = (lastSlapped && lastSlapped.state !== 'locked_wrong' && lastSlapped.state !== 'returned')
          ? lastSlapped
          : items.find(it => it.state === 'pushed') || items.find(it => it.state === 'drift' && it.touched);
        if (target) {
          target.state = 'snapback';
          target.vel.set(0, 0, 0);
          target.snapFrom.copy(target.pos);
          target.snapTo.lerpVectors(target.pos, target.homeSlot.center, .40);
          target.snapTo.y = target.baseY;
          target.snapT = 0;
          FX.pop();
        }
        enqueueTalk('na4', .25);
        // 连续三次被照中：旁白显摆眼神好，反而把熄灯切换放慢一秒更好卡点
        if (caughtStreak >= 3 && mercyBonus < 1.0) {
          mercyBonus = 1.0;
        }
      };

      const lockIntoSlot = (it, slot, isWrong) => {
        if (isWrong || !slot.occupied) slot.occupied = it;
        it.lockSlot = slot;
        it.vel.set(0, 0, 0);
        markBeat();

        const p0 = it.pos.clone();
        const p1 = slot.center.clone();
        if (!isWrong) {
          // 同一章节槽（如第39章的苹果与“4”牌）自然归位时错开摆放，避免重叠
          if (slot.homeCount > 0) p1.z += (slot.homeCount % 2 ? .32 : -.32);
          slot.homeCount++;
        }
        const ry0 = it.o.rotation.y;
        const ry1 = -slot.side * Math.PI / 2;
        tween(.36, k => {
          it.pos.lerpVectors(p0, p1, k);
          it.o.position.copy(it.pos);
          it.o.rotation.y = lerp(ry0, ry1, k);
          it.o.rotation.z = 0;
        }, X.back);
        it.ring.visible = false;
        for (const dm of it.dashes) dm.visible = false;

        if (isWrong) {
          it.state = 'locked_wrong';
          slot.wrongFilled = true;
          wrongLocks++;
          swaps.push({ item: it.id, from: it.homeSlot.id, to: slot.id });
          FX.slam(.52);
          FX.ding();
          tone(580 + wrongLocks * 140, .28, .12, 'triangle', 840 + wrongLocks * 120);
          me.shake = .08;
          slot.frameMat.color.setHex(0xe59c42);
          slot.frameMat.emissive.setHex(0xc86428);
          slot.frameMat.emissiveIntensity = .65;
          slot.fillMat.color.setHex(0xffe0ad);
          slot.fillMat.opacity = .28;

          // 若“4”牌或旧物塞进 4380 槽，槽牌当场翻成“4”
          if (slot.id === 'board4380') {
            FX.flip();
            slot.setPlaque('4 位读者', '4 ONLY', '#9b4a36');
          } else if (slot.id === 'star5') {
            slot.setPlaque('三星位：椅', 'CHAIR AT #3', '#9b4a36');
          } else if (slot.id === 'ch39') {
            slot.setPlaque('第39章 金星', 'STARS PAID', '#9b4a36');
          }

          if (wrongLocks === 1) {
            if (slot.id === 'star5' && it.id === 'chair') enqueueTalk('na5', .25);
            feintReady = true;
          } else if (wrongLocks >= 2) {
            if (slot.id === 'board4380' || slot.id === 'ch39') enqueueTalk('na7', .25);
          }
        } else {
          it.state = 'returned';
          returnedCount++;
          FX.tick();
          tone(340, .22, .07, 'sine', 280);
          slot.frameMat.color.setHex(0xffffff);
          slot.frameMat.emissive.setHex(0x8899aa);
          slot.frameMat.emissiveIntensity = .2;
          slot.fillMat.color.setHex(0xffffff);
          slot.fillMat.opacity = .08;
          chalkMat.opacity = Math.max(chalkMat.opacity, .18 * returnedCount);
        }
      };

      const tryFiller = elapsed => {
        if (busy() || sayBusy || talkQ.length) return;
        const silentT = G.T - lastSpeakEndT;
        // 条件触发（batch5）
        if (!said.na11 && caughtStreak >= 3 && mercyBonus >= 1.0 && silentT >= 1.0) { enqueueTalk('na11', .25); return; }
        if (silentT < 7.5) return;
        if (!said.na10 && !anyTouched && caughtStreak === 0 && elapsed >= 22) { enqueueTalk('na10', .25); return; }
        if (!said.na12 && anyTouched && wrongLocks === 0 && elapsed >= 18) { enqueueTalk('na12', .25); return; }
        if (!said.na13 && returnedCount >= 1 && wrongLocks < 2) { enqueueTalk('na13', .25); return; }
        // 8 秒冷场兜底：距上一句说完超 7.5 秒且无人说话，按最不违和顺序补一句
        const order = (returnedCount >= 1 && wrongLocks < 2)
          ? ['na13', 'na12', 'na10', 'na11']
          : (anyTouched && wrongLocks === 0)
            ? ['na12', 'na13', 'na10', 'na11']
            : !anyTouched
              ? ['na10', 'na13', 'na11', 'na12']
              : caughtStreak >= 2
                ? ['na11', 'na13', 'na12', 'na10']
                : ['na12', 'na13', 'na10', 'na11'];
        const true_ = { na10: !anyTouched && caughtStreak === 0, na11: caughtStreak >= 1, na12: anyTouched && wrongLocks === 0, na13: returnedCount >= 1 };
        for (const id of order) {
          if (!true_[id]) continue;
          if (!said[id]) { enqueueTalk(id, .25); return; }
        }
      };

      // ---- 主循环体
      while (alive) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - prevT));
        prevT = G.T;
        if (dt <= 0) continue;
        if (busy()) lastSpeakEndT = G.T;

        const elapsed = G.T - playStartT;

        // 1. 结束条件：塞错两件 / 全部归位 / 总计 55 秒倒带耗尽
        if (wrongLocks >= 2 || (wrongLocks + returnedCount >= items.length) || elapsed >= 55) {
          break;
        }

        // 2. 解冻恢复控制
        if (freezeT > 0) {
          freezeT = Math.max(0, freezeT - dt);
          me.v.set(0, 0, 0);
          if (freezeT <= 0) me.on = true;
        }
        if (redTintT > 0) redTintT = Math.max(0, redTintT - dt);

        // 3. 白光锥状态机更新（4s 切到 1.5s + 回马枪偷照 + 连续三次被照慢一秒宽容）
        lampTimer -= dt;
        lampElapsed += dt;
        if (lampTimer <= 0) {
          if (lampState === 'off') {
            lampState = 'warn';
            lampTimer = feintDone ? .46 : .52;
            lampElapsed = 0;
            FX.tick();
            tone(740, .09, .06, 'sine', 920);
            markBeat();
          } else if (lampState === 'warn') {
            lampState = 'on';
            lampTimer = wrongLocks >= 1 ? 1.55 : 2.15;
            lampElapsed = 0;
            caughtThisOn = false;
            FX.tick();
            tone(1160, .07, .12, 'square', 780);
            markBeat();
          } else {
            // 结束亮灯
            if (!caughtThisOn) caughtStreak = 0;
            lampState = 'off';
            lampElapsed = 0;
            cycleCount++;
            FX.tick();
            markBeat();
            if (feintReady && !feintDone) {
              // 故意熄灯半秒再杀回马枪偷照
              feintDone = true;
              lampTimer = .62;
              enqueueTalk('na6', .25);
            } else {
              const baseOff = wrongLocks >= 1 ? clamp(2.1 - cycleCount * .12, 1.55, 2.2) : clamp(3.9 - cycleCount * .35, 2.6, 3.9);
              lampTimer = baseOff + mercyBonus;
            }
          }
        }

        // 光锥视觉、摆动与亮度
        if (lampState === 'on') {
          if (redTintT > 0) {
            aimLampAt(me.p.x, .8, me.p.z, dt * 10);
            coneMat.color.setHex(0xffd2c4);
            poolMat.color.setHex(0xffc9b8);
            poolRimMat.color.setHex(0xd96045);
          } else {
            const sweepX = Math.sin(G.T * (wrongLocks ? 2.6 : 1.7)) * (HX - 1.1);
            const sweepZ = -5.6 + Math.cos(G.T * 1.15) * 3.1;
            aimLampAt(sweepX, 0, sweepZ, dt * 4.2);
            coneMat.color.setHex(0xf5fbff);
            poolMat.color.setHex(0xf6fbff);
            poolRimMat.color.setHex(0x8eb8e2);
          }
          coneMat.opacity = lerp(coneMat.opacity, .32, Math.min(1, dt * 14));
          poolMat.opacity = lerp(poolMat.opacity, .36, Math.min(1, dt * 14));
          poolRimMat.opacity = lerp(poolRimMat.opacity, .68, Math.min(1, dt * 14));
          spotLight.intensity = lerp(spotLight.intensity, 4.2, Math.min(1, dt * 12));
          bulbMat.color.setHex(redTintT > 0 ? 0xffb39e : 0xffffff);
          X.hemi.intensity = lerp(X.hemi.intensity, 2.08, Math.min(1, dt * 8));
        } else if (lampState === 'warn') {
          const flick = Math.sin(G.T * 52) > 0 ? 1 : .35;
          const sweepX = Math.sin(G.T * 1.9) * (HX - 1.5);
          aimLampAt(sweepX, 0, -5.6, dt * 4.5);
          coneMat.color.setHex(0xfff1d6);
          poolMat.color.setHex(0xfff0cf);
          poolRimMat.color.setHex(0xd99b43);
          coneMat.opacity = .12 * flick;
          poolMat.opacity = .16 * flick;
          poolRimMat.opacity = .42 * flick;
          spotLight.intensity = 1.6 * flick;
          bulbMat.color.setHex(0xffe6b3);
        } else {
          const sweepX = Math.sin(G.T * 1.1) * (HX - 1.6);
          const sweepZ = -5.8 + Math.cos(G.T * .7) * 2.4;
          aimLampAt(sweepX, 0, sweepZ, dt * 2.2);
          coneMat.color.setHex(0xe8f2fa);
          poolMat.color.setHex(0xeaf3fa);
          poolRimMat.color.setHex(0x9ab5cc);
          coneMat.opacity = lerp(coneMat.opacity, .035, Math.min(1, dt * 8));
          poolMat.opacity = lerp(poolMat.opacity, .04, Math.min(1, dt * 8));
          poolRimMat.opacity = lerp(poolRimMat.opacity, .09, Math.min(1, dt * 8));
          spotLight.intensity = lerp(spotLight.intensity, .30, Math.min(1, dt * 8));
          bulbMat.color.setHex(0x9fb0bf);
          X.hemi.intensity = lerp(X.hemi.intensity, 1.58, Math.min(1, dt * 5));
        }

        // 4. 亮灯红灯定格抓包检测（给 0.36s 人类反应宽限）
        const movedSpeed = Math.hypot(me.p.x - prevPx, me.p.z - prevPz) / dt;
        const jumpedNow = Math.abs(me.p.y - prevPy) > .08;
        prevPx = me.p.x;
        prevPy = me.p.y;
        prevPz = me.p.z;

        const jumpTrig = X.jump();
        if (lampState === 'on' && lampElapsed > .36 && !caughtThisOn && freezeT <= 0) {
          if (movedSpeed > .58 || jumpedNow || pendingAction) {
            pendingAction = null;
            triggerCaught();
          }
        }

        // 5. 处理点击/点屏拍物（熄灯或预警期允许出手）
        if (pendingAction) {
          const act = pendingAction;
          pendingAction = null;
          if (freezeT <= 0 && lampState !== 'on') {
            const target = findClickTarget(act.x, act.y);
            if (target) {
              slapItem(target, false);
            } else {
              // 没点中旧物但附近空挥也有轻声反馈
              FX.tick();
            }
          }
        } else if (jumpTrig && freezeT <= 0 && lampState !== 'on' && G.T - lastTouchActionT > .32) {
          // 手机按跳或键盘空格贴近旧物时也可顺手顶拍
          const nearIt = items.find(it =>
            it.state !== 'locked_wrong' && it.state !== 'returned' &&
            Math.hypot(it.pos.x - me.p.x, it.pos.z - me.p.z) < 2.2
          );
          if (nearIt) slapItem(nearIt, true);
        }

        // 6. 超过 10 秒未碰任何旧物 -> na3
        if (!anyTouched && caughtStreak === 0 && elapsed > 10.0) {
          enqueueTalk('na3', .28);
        }

        // 7. 更新所有浮空旧物移动、贴身顶推、弹回与进槽锁死
        for (const it of items) {
          if (it.state === 'locked_wrong' || it.state === 'returned') {
            if (it.state === 'locked_wrong') {
              it.o.rotation.z = Math.sin(G.T * 2.5 + it.ph) * .05;
            }
            continue;
          }

          if (it.state === 'snapback') {
            it.snapT += dt * 2.3;
            const k = ease(clamp(it.snapT, 0, 1));
            it.pos.lerpVectors(it.snapFrom, it.snapTo, k);
            it.pos.y = it.baseY + Math.sin(k * Math.PI) * .35;
            if (it.snapT >= 1) it.state = 'drift';
          } else if (it.state === 'pushed') {
            it.vel.y -= 4.8 * dt;
            it.pos.addScaledVector(it.vel, dt);
            const drag = Math.exp(-2.0 * dt);
            it.vel.x *= drag;
            it.vel.z *= drag;
            if (it.pos.y < .65) { it.pos.y = .65; it.vel.y = Math.abs(it.vel.y) * .45; }
            if (it.pos.y > HH - .8) { it.pos.y = HH - .8; it.vel.y *= -.4; }
            if (Math.abs(it.pos.x) > HX - .42) { it.pos.x = Math.sign(it.pos.x) * (HX - .42); it.vel.x *= -.55; FX.tick(); }
            if (it.pos.z > Z_BACK - .6) { it.pos.z = Z_BACK - .6; it.vel.z *= -.55; }
            if (it.pos.z < Z_DOOR + .8) { it.pos.z = Z_DOOR + .8; it.vel.z *= -.55; }
            if (Math.hypot(it.vel.x, it.vel.z) < .38) {
              it.vel.set(0, 0, 0);
              it.state = 'drift';
            }
          } else {
            // 慢速倒放漂向原本章槽（亮灯时几乎凝滞）
            const driftScale = lampState === 'on' ? .14 : 1.0;
            const toH = tmpDir.subVectors(it.homeSlot.center, it.pos);
            const distH = Math.hypot(toH.x, toH.z);
            if (distH > .05) {
              const step = Math.min(distH, it.driftSp * driftScale * dt);
              it.pos.x += (toH.x / distH) * step;
              it.pos.z += (toH.z / distH) * step;
            }
            it.pos.y = lerp(it.pos.y, it.baseY + Math.sin(G.T * 2.1 + it.ph) * .11, Math.min(1, dt * 4));
          }

          // 熄灯时主角靠近身体顶推旧物
          if (freezeT <= 0 && lampState !== 'on' && it.state !== 'snapback') {
            const dMe = Math.hypot(it.pos.x - me.p.x, it.pos.z - me.p.z);
            if (dMe < 1.12 && movedSpeed > .35) {
              slapItem(it, true);
            }
          }

          // 槽位吸合判定：先查非原属的错位槽（玩家拍偏塞入），再查原属槽（自然归位）
          let lockedNow = false;
          if (it.touched || it.state === 'pushed') {
            for (const s of slotList) {
              if (s === it.homeSlot || s.occupied) continue;
              if (Math.hypot(it.pos.x - s.center.x, it.pos.z - s.center.z) < 1.38) {
                lockIntoSlot(it, s, true);
                lockedNow = true;
                break;
              }
            }
          }
          if (!lockedNow && !it.homeSlot.wrongFilled && it.state === 'drift') {
            if (Math.hypot(it.pos.x - it.homeSlot.center.x, it.pos.z - it.homeSlot.center.z) < .78) {
              lockIntoSlot(it, it.homeSlot, false);
              lockedNow = true;
            }
          }
          if (lockedNow) continue;

          it.o.position.copy(it.pos);
          it.o.rotation.y += dt * (it.state === 'pushed' ? 4.8 : .85);
          it.o.rotation.z = it.state === 'pushed' ? Math.sin(G.T * 14 + it.ph) * .22 : Math.sin(G.T * 2.2 + it.ph) * .06;
          it.ring.position.set(it.pos.x, .022, it.pos.z);
          updateDashes(it, G.T);
        }

        // 8. 槽位脉冲衰减
        for (const s of slotList) {
          if (s.wrongFilled || s.occupied) continue;
          if (s.pulse > 0) {
            s.pulse = Math.max(0, s.pulse - dt * 1.4);
            s.frameMat.emissiveIntensity = .42 + s.pulse * .65;
            s.fillMat.opacity = .16 + s.pulse * .22;
          } else {
            s.frameMat.emissiveIntensity = .38 + .08 * Math.sin(G.T * 2.6 + s.z);
            s.fillMat.opacity = .14 + .03 * Math.sin(G.T * 2.6 + s.z);
          }
        }

        // 9. 每 8 秒之内保底有清晰画面变化，并执行补句与 8 秒冷场兜底
        if (G.T - lastBeatT > 6.2) {
          markBeat();
          FX.tick();
          const activeSlot = slotList.find(s => !s.occupied);
          if (activeSlot) activeSlot.pulse = .85;
        }
        tryFiller(elapsed);
      }

      if (!alive) return;

      // ---- 9. 收尾演出：若塞错两件则半空虚线缠成死结卡死倒带；若洗白则地板现校对白粉印
      me.on = false;
      me.v.set(0, 0, 0);
      markBeat();

      // 熄灭顶上校对白光锥
      const cOp0 = coneMat.opacity, pOp0 = poolMat.opacity, rOp0 = poolRimMat.opacity, sInt0 = spotLight.intensity;
      tween(.55, k => {
        coneMat.opacity = lerp(cOp0, 0, k);
        poolMat.opacity = lerp(pOp0, 0, k);
        poolRimMat.opacity = lerp(rOp0, 0, k);
        spotLight.intensity = lerp(sInt0, 0, k);
      });
      bulbMat.color.setHex(0x6e7882);

      if (wrongLocks >= 2) {
        // 收集所有虚线方块飞往走廊半空缠成死结，倒带咔嚓卡死
        const knot = [];
        for (const it of items) {
          for (const dm of it.dashes) {
            dm.visible = true;
            dm.material = dashWarnMat;
            knot.push({
              o: dm,
              p0: dm.position.clone(),
              ang: R() * 6.28,
              rad: .22 + R() * .68,
              yOff: (R() - .5) * .85,
              sp: (R() < .5 ? -1 : 1) * (4 + R() * 5)
            });
          }
        }
        FX.creak();
        tone(220, .55, .14, 'sawtooth', 95);
        me.shake = .12;
        yield tween(.95, k => {
          const e = ease(k);
          for (const q of knot) {
            const a = q.ang + q.sp * e;
            const tx = Math.cos(a) * q.rad * (1.25 - .55 * e);
            const ty = 1.9 + q.yOff * (1.2 - .6 * e);
            const tz = -6.0 + Math.sin(a) * q.rad * (1.25 - .55 * e);
            q.o.position.set(lerp(q.p0.x, tx, e), lerp(q.p0.y, ty, e), lerp(q.p0.z, tz, e));
            q.o.rotation.set(a * 1.4, a, a * .7);
          }
        }, x => x, () => {
          FX.slam(.78);
          me.shake = .14;
        });
      } else if (wrongLocks === 0) {
        // 洗白收场：未归位旧物顺势飞回原槽，地板印出擦不掉的校对白粉印
        for (const it of items) {
          if (it.state !== 'returned' && it.state !== 'locked_wrong') {
            lockIntoSlot(it, it.homeSlot, false);
          }
        }
        FX.ding();
        const ch0 = chalkMat.opacity;
        yield tween(.75, k => { chalkMat.opacity = lerp(ch0, .88, k); });
      } else {
        FX.ding();
        yield .45;
      }

      // 走廊光线恢复些许暖意，红门弹开
      X.hemi.color.set(0xfaf8f2);
      X.hemi.intensity = 1.92;
      doorOpen = true;
      enqueueTalk('na8', .25);
      yield exitDoor.open(1.88, 1.05);

      // ---- 10. 恢复移动穿出红门（发呆超 4.5 秒或总耗时近 64 秒则温和送出门，确保 75 秒内离开）
      me.on = true;
      const outT0 = G.T;
      let exitPrevT = G.T, lastMoveT = G.T, lastZ = me.p.z;

      while (alive && me.p.z > Z_DOOR - .15) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - exitPrevT));
        exitPrevT = G.T;
        if (dt <= 0) continue;
        if (busy()) lastSpeakEndT = G.T;
        tryFiller(G.T - playStartT);

        if (Math.abs(me.p.z - lastZ) > .02) {
          lastZ = me.p.z;
          lastMoveT = G.T;
        }
        // 点屏/按跳也帮玩家朝门滑进一小步
        if (pendingAction || X.jump()) {
          pendingAction = null;
          me.p.x = lerp(me.p.x, 0, .35);
          me.p.z = Math.max(Z_DOOR - .3, me.p.z - 1.6);
          FX.step();
          lastMoveT = G.T;
        }
        if (G.T - lastMoveT > 4.5 || G.T - stageT0 > 63.5) {
          me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 3.5));
          me.p.z -= 5.2 * dt;
        }
        if (G.T - outT0 > 10) { me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 12)); me.p.z -= 8 * dt; }
        if (G.T - stageT0 > 69.5) break;
      }

      // 等待正在说的最后一句旁白自然落音（不强抢，且总耗时严格压在 74 秒内）
      me.on = false;
      const waitEnd0 = G.T;
      while (alive && busy() && G.T - waitEnd0 < 10) {
        yield 0;
      }

      // ---- 11. 写回历史改写后果到 G.L 与 G（直接改写前账与主走廊状态）
      L.naDone = 1;
      L.naSwaps = swaps;
      L.naOutcome = wrongLocks >= 2 ? 'rewritten' : (wrongLocks === 1 ? 'partial' : 'washed');

      if (wrongLocks > 0) {
        if (swaps.some(s => s.to === 'ch39')) {
          L.naCh39Stars = 1;
          if ((L.apples || 0) < 0) L.apples = 5;
          L.paid = 0;
        }
        if (swaps.some(s => s.to === 'star5')) {
          L.naChairStar3 = 1;
          G.bad = 0;
        }
        if (swaps.some(s => s.to === 'board4380')) {
          L.naBoard4 = 1;
          G.days = 4;
          G.nk = 0;
        }
      } else {
        // 全程未篡改：前账洗白清零，主走廊地板保留擦不掉的校对白粉印
        L.naChalk = 1;
        L.spilt = 0;
        L.paid = 0;
        if ((L.apples || 0) < 0) L.apples = 0;
        G.bad = 0;
        G.nk = 0;
        G.days = 4380;
      }

      // 先淡出到纯色遮罩再执行 cleanup()，避免 home() 淡出期间出现已释放材质/物件突兀消失
      yield fade(1, .45, '#efece6');
      cleanup();
      yield* home(swaps.some(s => s.to === 'star5' && s.item === 'chair') ? 'na9' : 0);
      return;
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
};

/*
我自己觉得最可能出错的三处：
1. 移动端点击拍物与 game.js 原生触摸跳键的叠加冲突：
   本模块为了保留 game.js 原生左摇杆（X.stick）与右半屏拖动转向，没有对 touchstart/touchend 调用 stopImmediatePropagation()；这会导致手机端短点右半屏拍打旧物时，game.js 随后也可能在 touchend 置位 wantJump 触发一次顺带跳跃（尤其若恰好在亮灯红灯瞬间误触，可能放大移动判定）。
2. 光锥抓包与“不锁鼠标”左键拖拽的边界误判：
   电脑端通过 window 捕获阶段拦截 mousedown/mouseup 来阻止 game.js 调用 requestPointerLock，并用 12px 拖动阈值区分“拖屏转视角”和“点击拍物”；若玩家在亮灯期间只是轻微点击画布想拖动视角，或者快速松手刚好小于 12px，可能触发一次无效拍击而被白光锥判定违动。
3. 改写前账的跨房间实体落地仍依赖宿主读取 G.L 新字段：
   本文件不能改动 game.js 与 loose.js，收尾时已直接改写 G.days=4 / G.nk=0 / G.bad=0 让主走廊“4”牌与返岗红门立即生效，并写入了 G.L.naCh39Stars、G.L.naChairStar3、G.L.naBoard4、G.L.naChalk；但 39 章桌面苹果全变金星、五星房三号星位嵌木椅、以及洗白后的地板白粉印实体渲染，仍需宿主旧房间脚本读取这些字段来呈现。
*/

// 猫尾掸灰（低重力与巨猫甩尾连锁）—— 对应 batch3.txt 台词前缀 nb
//
// 读取的既有记忆：
//   G.seen.jump         玩家已跳上过月亮（主走廊刷出 34cm 小月球）
//   G.once.e2 / G.L.moonOut / G.L.nbKicked
//                       玩家已在主走廊踢动过小月球（低重力开始渗漏）
//   G.L.cat >= 3        41 章猫船长已养大到长尾巴伸进主走廊左墙
//   G.L.coat            猫船长毛色（1=黑、2=白、其余=橘），用于纯色分段条纹尾巴
//
// 本文件新加到 G.L 的记忆：
//   G.L.nbDone          1 = 已完成「猫尾掸灰」，when(L) 不再重复触发
//   G.L.nbReady         可选宿主触发标记（如主走廊走入猫尾范围或小月球撞中猫尾时置 1）
//   G.L.nbKicked        可选宿主标记（主走廊踢动小月球时可置 1，若未置则自动回退查 G.once.e2 / G.L.moonOut）
//   G.L.nbSkylight      1 = 主走廊与章节走廊顶棚永久缺掉三块吊顶板，透入灰白天光并在左墙洞口留轻晃尾尖
//   G.L.nbLowG          1 = 低重力余波渗入下一章（下一章跳跃高度翻倍，白纸上可跳上“墙”字头顶）
//   G.L.nbRoute         破局方式记录（'roof' | 'launch' | 'dodge' | 'timeout'）
//
// 接口：window.PLAY_nb = K => ({ run: function* () {...}, when: L => 布尔 })
window.PLAY_nb = K => {
  const { T3, M, box, door, tone, FX, me, run, tween, fade, say, busy, hush, G, home, X } = K;
  const V3 = T3.Vector3;
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);
  const mem = () => G.L || (G.L = {});

  // 若 window.LINES 尚未合入 nb1..nb9，按 batch3.txt 兜底补齐（不覆盖已有条目）
  const NB_LINES = {
    nb1: ['The captain is dusting the corridor.|Hop over it, Wright. Lightly.', '船长顺手给走廊掸掸灰。|轻点蹦过去，莱特。'],
    nb2: ['Graceful leap.|Gravity was always a touch optional in here.', '跳得真轻巧。|这儿的重力本来就可有可无。'],
    nb3: ['Sitting through the sweep?|Fair enough. The broom handles the rest.', '站在原地硬挨掸子？|也行，剩下的归扫把管。'],
    nb4: ['Please stop headbutting the ceiling tiles.|They are only floating for show.', '别拿脑袋顶吊顶板了。|它们浮着只是图个好看。'],
    nb5: ['He swept up the moon as well.|Mind your shins and your forehead.', '连小月球一块扫起来了。|脚脖子跟脑门一块护着点。'],
    nb6: ['That wall was leaning already.|And those tiles make decent stairs.', '那面墙本来就有点歪。|浮着的板子踩着倒像楼梯。'],
    nb7: ['Almost above the doorframe now.|Nobody inspects the rafters, Wright.', '快飘到门框顶上去了。|莱特，没人爬横梁看风景的。'],
    nb8: ['Right through the roof.|The skylight does open up the hall.', '干脆把屋顶撞开了。|开个天窗，走廊倒亮堂。'],
    nb9: ['Still a bit floaty, are we?|Watch you do not hop over the words.', '脚下还发飘呢？|当心一蹦，直接跨过字墙去。'],
    nb10: ['Wright parked himself safely by the red door.|Fine. That tail works hard for an empty floor.', '莱特安安稳稳躲在红门边上看热闹。|行吧，那条大尾巴就白替空走廊出力了。'],
    nb11: ['Wright kicked my moon three times now.|Still missed the tail. Poor tides, poor plaster.', '莱特把我的小月球踢了足足三脚。|尾尖还没碰着呢，白瞎我这屋子墙皮和潮水。'],
    nb12: ['Five lovely hops, nowhere near the tiles.|I turned gravity down for art, not cardio.', '连蹦五下了，头顶那几块板一动没动。|重力调低图个意境，倒叫他拿来练腿了。'],
    nb13: ["Six sweeps and daylight's poking through my ceiling.|Don't look up. I haven't finished the sky.", '扫了六下，天花板缝都漏进天光来了。|别往上看，外头那片天我还没画完呢。']
  };
  const ensureLines = () => {
    if (!X || !X.L) return;
    for (const id in NB_LINES) if (!X.L[id]) X.L[id] = NB_LINES[id];
  };
  ensureLines();

  const when = L => {
    const l = L || G.L || {};
    if (l.nbDone) return false;
    if (l.nbReady) return true;
    const hasCat = (l.cat || 0) >= 3;
    const hasMoon = !!(G.seen && G.seen.jump);
    const kicked = !!((G.once && G.once.e2) || l.moonOut || l.nbKicked);
    return hasCat && hasMoon && kicked;
  };

  function* play() {
    ensureLines();
    try {
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    } catch (e) {}
    me.on = false;
    hush();
    const fadeEl = document.querySelector('#fade');
    const alreadyDark = !!(fadeEl && (+fadeEl.style.opacity || 0) > .92);
    if (!alreadyDark) yield fade(1, .38, '#dcd9d0');
    // clearWorld() 会重置全局 tasks 数组，因此清场后立即用 run(stage()) 启动本玩法主协程
    X.clearWorld();
    run(stage());
  }

  function* stage() {
    ensureLines();
    const W = X.W;
    const L = mem();
    const prevLast = G.last, prevLoop = G.loop;
    const HX = 5.4, HH = 4.6, Z_BACK = 4.4, DOOR_Z = -22.0;
    const TAIL_Z = -10.6, TAIL_LEN = 11.1;
    const LOW_G = 3.8, LOW_JV = 4.62; // 单跳净高度约 2.81m，滞空约 2.43s

    G.stage = G.route = 'nb';
    G.last = prevLast;
    G.loop = prevLoop;
    X.H = { solid: false, walls: [], Ln: Math.abs(DOOR_Z) };
    X.sky(0xd9d8d2, 26, 130);
    X.sun(new V3(-.24, 1, .28).normalize(), 1.35);
    X.hemi.intensity = 2.05;
    X.hemi.groundColor.set(0xe3ded3);

    me.p.set(0, 0, -4.8);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = .06;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 15;
    me.jv = 4.6;
    me.on = false;

    // 统一追踪自建纯色材质与场景对象，退场前彻底移出并释放，绝不释放 K.M 共享材质
    const ownObjs = [];
    const ownMats = [];
    const mkMat = m => { ownMats.push(m); return m; };
    const track = o => { ownObjs.push(o); return o; };

    const coat = L.coat === 1 ? [0x3a3734, 0x262422] : L.coat === 2 ? [0xe9e2d4, 0xd4c8b2] : [0xc98a4b, 0x985b28];
    const furA = mkMat(new T3.MeshStandardMaterial({ color: coat[0], roughness: .92 }));
    const furB = mkMat(new T3.MeshStandardMaterial({ color: coat[1], roughness: .95 }));
    const holeMat = mkMat(new T3.MeshBasicMaterial({ color: 0x17130f }));
    const redMat = mkMat(new T3.MeshStandardMaterial({ color: 0xb3382a, roughness: .38 }));
    const stemMat = mkMat(new T3.MeshStandardMaterial({ color: 0x4d3a28, roughness: .9 }));
    const skyLightMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf7f8f5, transparent: true, opacity: .16, depthWrite: false, side: T3.DoubleSide }));
    const holeSkyMat = mkMat(new T3.MeshBasicMaterial({ color: 0xeaf0f2 }));
    const warnLowMat = mkMat(new T3.MeshBasicMaterial({ color: 0xd98a2b, transparent: true, opacity: 0, depthWrite: false }));
    const warnHighMat = mkMat(new T3.MeshBasicMaterial({ color: 0x7b9bb0, transparent: true, opacity: 0, depthWrite: false }));
    const stepTopMat = mkMat(new T3.MeshStandardMaterial({ color: 0xe4dfd3, roughness: .75 }));
    const stepHiMat = mkMat(new T3.MeshStandardMaterial({ color: 0xd98a2b, roughness: .55, emissive: 0xd98a2b, emissiveIntensity: .14 }));
    const dropRingMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf6efe0, transparent: true, opacity: 0, depthWrite: false }));
    const roofMat = mkMat(new T3.MeshStandardMaterial({ color: 0xc9c6be, roughness: .94 }));
    const dustMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf3f0e8, transparent: true, opacity: .48 }));

    // ---- 1. 构建主走廊与可向外扫斜的侧墙、可透天光的顶棚豁口、屋顶背面滑道
    const corLen = Z_BACK - DOOR_Z;
    const corMidZ = (Z_BACK + DOOR_Z) / 2;

    const floorMesh = K.tile(box(HX * 2 + .6, .16, corLen + 14, M.floor, 0, -.08, corMidZ - 4.5, W), HX * 2 + .6, corLen + 14);
    floorMesh.castShadow = false;
    const pathMesh = K.tile(box(2.4, .022, corLen + 10, M.path, 0, .008, corMidZ - 3.5, W), 2.4, corLen + 10);
    pathMesh.castShadow = false;

    // 左右分 5 段侧墙（绕底部外倾，猫尾越猛越斜）
    const wallSegs = [];
    const segN = 5, segLen = corLen / segN;
    for (const side of [-1, 1]) {
      for (let i = 0; i < segN; i++) {
        const zc = Z_BACK - (i + .5) * segLen;
        const piv = new T3.Group();
        piv.position.set(side * (HX + .06), 0, zc);
        box(.22, HH, segLen - .03, M.wall, 0, HH / 2, 0, piv);
        box(.05, .15, segLen - .02, M.trim, -side * .12, .075, 0, piv);
        // 顶部细压条
        box(.08, .10, segLen - .02, M.trim, -side * .12, HH - .06, 0, piv).castShadow = false;
        W.add(piv);
        wallSegs.push({ piv, side, z: zc, tilt: 0, phase: i * .7 + (side > 0 ? 1.2 : 0) });
      }
    }

    // 后墙与尽头红门墙（门框上方保留顶梁与豁口衔接）
    box(HX * 2 + .6, HH, .24, M.wall, 0, HH / 2, Z_BACK + .12, W);
    const dw = 1.34, dh = 2.34;
    box(HX - dw / 2 + .2, HH, .24, M.wall, -(HX + dw / 2) / 2 - .05, HH / 2, DOOR_Z - .12, W);
    box(HX - dw / 2 + .2, HH, .24, M.wall, (HX + dw / 2) / 2 + .05, HH / 2, DOOR_Z - .12, W);
    box(dw + .12, HH - dh, .24, M.wall, 0, (HH + dh) / 2, DOOR_Z - .12, W);
    // 门框顶部横梁（显眼木色，提示往上跳到此处即可穿顶）
    const lintel = box(3.4, .18, .34, M.trim, 0, dh + .12, DOOR_Z + .14, W);
    lintel.castShadow = false;

    const exitDoor = door(1.15, 2.25, 'THE END');
    exitDoor.position.set(0, 0, DOOR_Z);
    W.add(exitDoor);
    const doorGlow = new T3.Mesh(new T3.PlaneGeometry(1.32, 2.32), M.lamp);
    doorGlow.position.set(0, 1.16, DOOR_Z - .22);
    W.add(doorGlow);

    // 红门后侧主线落脚台与屋顶下坡滑道（翻上屋顶后沿屋顶滑过红门上方落地）
    const roofExitZ = DOOR_Z - 7.8;
    const roofDeck = new T3.Group();
    W.add(roofDeck);
    // 走廊屋顶背面左右走道（中间 z=-19.4..-15.4 留出 3 块吊顶板对应的天窗豁口）
    const GAP_Z0 = -19.2, GAP_Z1 = -15.4, GAP_X = 2.2;
    const addRoofSlab = (w, d, x, z) => {
      const b = box(w, .12, d, roofMat, x, HH + .06, z, roofDeck);
      b.castShadow = false;
      track(b);
      return b;
    };
    addRoofSlab(HX * 2 + .6, Z_BACK - GAP_Z1, 0, (Z_BACK + GAP_Z1) / 2);
    addRoofSlab(HX * 2 + .6, GAP_Z0 - DOOR_Z, 0, (GAP_Z0 + DOOR_Z) / 2);
    addRoofSlab(HX - GAP_X + .3, GAP_Z1 - GAP_Z0, -(HX + GAP_X) / 2 - .15, (GAP_Z0 + GAP_Z1) / 2);
    addRoofSlab(HX - GAP_X + .3, GAP_Z1 - GAP_Z0, (HX + GAP_X) / 2 + .15, (GAP_Z0 + GAP_Z1) / 2);
    // 屋顶两侧低矮护栏边条（引导视野望向红门上方滑道）
    for (const s of [-1, 1]) {
      box(.18, .28, corLen, M.trim, s * (HX - .15), HH + .24, corMidZ, roofDeck).castShadow = false;
    }
    // 屋顶越过红门上方后平缓滑向主线地面的滑道（z: DOOR_Z -> DOOR_Z - 6.8）
    const SLIDE_LEN = 6.8;
    const slideSteps = 9;
    for (let i = 0; i < slideSteps; i++) {
      const u = (i + .5) / slideSteps;
      const sz = DOOR_Z - u * SLIDE_LEN;
      const sy = lerp(HH + .04, .06, ease(u));
      const b = box(4.4, .14, SLIDE_LEN / slideSteps + .18, M.path, 0, sy - .07, sz, roofDeck);
      b.rotation.x = .58 * (1 - Math.abs(u - .5));
      b.castShadow = false;
    }
    // 屋顶尽头主线出口门（滑落地面后穿出）
    const roofExitDoor = door(1.15, 2.25, 'THE END');
    roofExitDoor.position.set(0, 0, roofExitZ - 1.2);
    roofExitDoor.leaf.rotation.y = 1.9;
    W.add(roofExitDoor);
    const roofExitGlow = new T3.Mesh(new T3.PlaneGeometry(1.4, 2.4), M.lamp);
    roofExitGlow.position.set(0, 1.2, roofExitZ - 1.45);
    W.add(roofExitGlow);

    // 天花板灯带与三块可撞碎的顶棚天窗封板
    for (let z = 2.0; z > DOOR_Z + 1.5; z -= 5.0) {
      if (z < GAP_Z1 + .8 && z > GAP_Z0 - .8) continue;
      box(1.6, .03, .42, M.lamp, 0, HH - .03, z, W).castShadow = false;
    }
    // 天窗豁口处的三块薄吊顶板（撞穿时向上炸飞，透进灰白天光）
    const skylightTiles = [];
    for (let i = 0; i < 3; i++) {
      const tx = (i - 1) * 1.42;
      const tz = (GAP_Z0 + GAP_Z1) / 2 + (i % 2 ? .28 : -.22);
      const st = box(1.36, .08, 3.2, M.panel, tx, HH - .02, tz, W);
      st.castShadow = false;
      skylightTiles.push({ o: st, x: tx, z: tz, broken: false, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0 });
    }
    // 豁口上方灰白天光面与斜射光柱（破顶后高亮，平时在裂缝间隐约透光）
    const skyPatch = track(new T3.Mesh(new T3.PlaneGeometry(GAP_X * 2, GAP_Z1 - GAP_Z0), holeSkyMat));
    skyPatch.rotation.x = Math.PI / 2;
    skyPatch.position.set(0, HH + .22, (GAP_Z0 + GAP_Z1) / 2);
    W.add(skyPatch);

    const beamGeo = new T3.ConeGeometry(2.6, 5.4, 16, 1, true);
    const skyBeam = track(new T3.Mesh(beamGeo, skyLightMat));
    skyBeam.position.set(.45, HH / 2 + .2, (GAP_Z0 + GAP_Z1) / 2 + .6);
    skyBeam.rotation.z = -.18;
    skyBeam.rotation.x = .12;
    skyBeam.visible = false;
    W.add(skyBeam);

    // 躲满 8 次后猫尾从左墙洞口扯出的倾斜梯板（初始隐藏）
    const rampGroup = new T3.Group();
    rampGroup.visible = false;
    const rampPlank = box(2.5, .10, 9.6, M.path, 0, .05, 0, rampGroup);
    rampPlank.castShadow = false;
    for (const s of [-1, 1]) {
      box(.09, .14, 9.6, M.trim, s * 1.24, .09, 0, rampGroup).castShadow = false;
    }
    rampGroup.position.set(-1.3, .22, -16.4);
    rampGroup.rotation.y = .22;
    rampGroup.rotation.x = -.045;
    W.add(rampGroup);

    // ---- 2. 浮空吊顶板阶梯（5 块松脱下坠漂浮板，初高均高于眼高防穿模，头顶撞击可翻升拼出空中阶梯）
    const tileSpecs = [
      { x: -1.85, z: -6.4, y0: 1.82, yMax: 2.15, w: 2.35, d: 2.15 },
      { x: 1.80, z: -9.1, y0: 2.18, yMax: 2.55, w: 2.35, d: 2.15 },
      { x: -1.55, z: -12.0, y0: 2.55, yMax: 3.05, w: 2.35, d: 2.15 },
      { x: 1.55, z: -14.8, y0: 3.05, yMax: 3.55, w: 2.40, d: 2.15 },
      { x: 0.0, z: -17.4, y0: 3.50, yMax: 4.02, w: 2.75, d: 2.25 }
    ];
    const floatTiles = [];
    for (let i = 0; i < tileSpecs.length; i++) {
      const sp = tileSpecs[i];
      const g = new T3.Group();
      const body = box(sp.w, .11, sp.d, M.panel, 0, 0, 0, g);
      body.castShadow = true;
      const topCap = track(new T3.Mesh(new T3.BoxGeometry(sp.w - .14, .022, sp.d - .14), stepTopMat));
      topCap.position.y = .062;
      g.add(topCap);
      // 四角细边条让浮空板高度一目了然
      box(sp.w + .04, .03, .05, M.trim, 0, -.05, sp.d / 2, g).castShadow = false;
      box(sp.w + .04, .03, .05, M.trim, 0, -.05, -sp.d / 2, g).castShadow = false;
      g.position.set(sp.x, HH - .05, sp.z);
      W.add(g);
      floatTiles.push({
        idx: i, o: g, cap: topCap,
        x: sp.x, z: sp.z,
        hw: sp.w / 2, hd: sp.d / 2,
        baseY: sp.y0, targetY: sp.y0, y: HH - .05, yMax: sp.yMax,
        ph: i * 1.35 + .4, bumped: 0, flipT: 0, lastHit: -9, dropped: false
      });
    }

    // ---- 3. 巨型猫尾（零贴图多段光滑圆柱骨骼 + 分段条纹纯色块 + 左墙洞口）
    const tailHole = new T3.Group();
    tailHole.position.set(-HX + .01, .95, TAIL_Z);
    const holeDisc = track(new T3.Mesh(new T3.CircleGeometry(.74, 24), holeMat));
    holeDisc.rotation.y = Math.PI / 2;
    const holeRim = new T3.Mesh(new T3.TorusGeometry(.74, .065, 10, 24), M.trim);
    holeRim.rotation.y = Math.PI / 2;
    tailHole.add(holeDisc, holeRim);
    W.add(tailHole);

    const TAIL_N = 18;
    const tailSegs = [];
    const tailPts = [];
    const tailGroup = new T3.Group();
    W.add(tailGroup);
    const segStep = TAIL_LEN / TAIL_N;
    for (let i = 0; i < TAIL_N; i++) {
      const u = i / TAIL_N;
      const r0 = lerp(.38, .24, u * u) + Math.sin(u * Math.PI) * .07;
      const r1 = lerp(.38, .20, ((i + 1) / TAIL_N) ** 2) + Math.sin(((i + 1) / TAIL_N) * Math.PI) * .07;
      const matSeg = (Math.floor(i / 2) % 2 === 0) ? furA : furB;
      const cylGeo = new T3.CylinderGeometry(r1, r0, segStep + .08, 12);
      cylGeo.rotateZ(-Math.PI / 2); // 默认沿 +X 轴延伸
      const mesh = track(new T3.Mesh(cylGeo, matSeg));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const joint = track(new T3.Mesh(new T3.SphereGeometry(r0 * .98, 10, 8), matSeg));
      joint.castShadow = false;
      const segG = new T3.Group();
      segG.add(mesh, joint);
      mesh.position.x = segStep * .5;
      tailGroup.add(segG);
      tailSegs.push({ g: segG, r: (r0 + r1) * .5 });
    }
    const tailTipBall = track(new T3.Mesh(new T3.SphereGeometry(.26, 12, 10), furB));
    tailTipBall.castShadow = true;
    tailGroup.add(tailTipBall);

    // 地面扫尾提示光带（低扫橙色贴地提示 / 高扫冷蓝提示可站立或钻过）
    const warnLow = track(box(HX * 1.9, .016, 1.35, warnLowMat, 0, .022, TAIL_Z, W));
    warnLow.castShadow = false;
    const warnHigh = track(box(HX * 1.9, .016, 1.35, warnHighMat, 0, .022, TAIL_Z, W));
    warnHigh.castShadow = false;

    // 空中下蹬落地光环提示
    const dropRing = track(new T3.Mesh(new T3.RingGeometry(.22, .38, 24), dropRingMat));
    dropRing.rotation.x = -Math.PI / 2;
    dropRing.position.y = .03;
    W.add(dropRing);

    // 猫尾历史角队列，营造自然甩鞭延迟波浪
    const tailState = {
      ang: -0.95,      // 水平摆角（负在北偏后，正在南偏前）
      height: 0.48,    // 当前扫尾高度（低扫 ~0.48m，高扫 ~2.05m）
      targetH: 0.48,
      retract: 0,      // 0 = 全伸出，1 = 缩回左墙洞口仅留尾尖
      sweeping: false,
      highMode: false,
      dir: 1,
      power: 1.0,
      hist: []
    };
    const updateTail = now => {
      tailState.hist.unshift([now, tailState.ang, tailState.height]);
      while (tailState.hist.length > 120) tailState.hist.pop();

      const scaleLen = lerp(1.0, 0.16, tailState.retract);
      let px = -HX - .06, py = .95, pz = TAIL_Z;
      tailPts.length = 0;

      for (let i = 0; i < TAIL_N; i++) {
        const s = i / TAIL_N;
        const backT = now - s * .14;
        let ha = tailState.ang, hh = tailState.height;
        for (const e of tailState.hist) {
          if (e[0] <= backT) { ha = e[1]; hh = e[2]; break; }
        }
        const wag = Math.sin(s * 4.4 + now * 2.1) * (.08 + s * .14);
        const a = ha + wag;
        const seg = tailSegs[i];
        const step = segStep * scaleLen;
        const nx = px + Math.cos(a) * step;
        const nz = pz + Math.sin(a) * step;
        const baseTargetY = lerp(.95, hh + Math.sin(s * 3.14) * .12, Math.min(1, s * 3.2));
        const ny = tailState.retract > .6
          ? lerp(.95, .62 + Math.sin(now * 2.6 + s * 2) * .06, s)
          : baseTargetY;

        seg.g.position.set(px, py, pz);
        seg.g.scale.set(scaleLen, 1, 1);
        const dx = nx - px, dy = ny - py, dz = nz - pz;
        const horiz = Math.hypot(dx, dz) || 1e-4;
        seg.g.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(dy, horiz));
        tailPts.push({ x: (px + nx) * .5, y: (py + ny) * .5, z: (pz + nz) * .5, r: seg.r, s });
        px = nx; py = ny; pz = nz;
      }
      tailTipBall.position.set(px, py, pz);
      tailPts.push({ x: px, y: py, z: pz, r: .28, s: 1 });
    };
    updateTail(G.T);

    // ---- 4. 34cm 小月球与 5 颗红苹果（零贴图，复用 M.moon 与纯色苹果）
    const mkApple = () => {
      const g = new T3.Group();
      const b = track(new T3.Mesh(new T3.SphereGeometry(.095, 14, 10), redMat));
      b.scale.y = .9;
      b.castShadow = true;
      const st = track(new T3.Mesh(new T3.CylinderGeometry(.007, .009, .065, 6), stemMat));
      st.position.y = .105;
      st.rotation.z = .28;
      g.add(b, st);
      return g;
    };
    const moonMesh = new T3.Mesh(new T3.SphereGeometry(.34, 28, 20), M.moon);
    moonMesh.castShadow = true;
    moonMesh.receiveShadow = true;
    W.add(moonMesh);

    const balls = [];
    const moonObj = {
      o: moonMesh, moon: true, r: .34,
      x: 1.35, y: .34, z: -7.2,
      vx: 0, vy: 0, vz: 0,
      orbit: false, kickT: -9, tipHitCd: -9
    };
    moonMesh.position.set(moonObj.x, moonObj.y, moonObj.z);
    balls.push(moonObj);

    for (let i = 0; i < 5; i++) {
      const ao = mkApple();
      const ang = i * 1.25;
      const rad = .78 + (i % 3) * .22;
      const bx = moonObj.x + Math.cos(ang) * rad;
      const bz = moonObj.z + Math.sin(ang) * rad;
      ao.position.set(bx, .45, bz);
      W.add(ao);
      balls.push({
        o: ao, moon: false, r: .10,
        x: bx, y: .45, z: bz,
        vx: 0, vy: 0, vz: 0,
        orbit: true, a: ang, R: rad, w: (i % 2 ? 1 : -1) * (1.8 + i * .22), ph: i * 1.5,
        kickT: -9
      });
    }

    // 浮尘粒子与破顶木片池
    const dusts = [];
    for (let i = 0; i < 20; i++) {
      const d = track(new T3.Mesh(new T3.BoxGeometry(.04, .04, .04), dustMat));
      d.position.set((R() - .5) * (HX * 1.7), .5 + R() * (HH - 1.0), Z_BACK - 2 - R() * (corLen - 3));
      W.add(d);
      dusts.push({ o: d, vy: .08 + R() * .14, ph: R() * 6.28 });
    }

    // ---- 5. 串行旁白队列（上一句未说完绝不抢下一句）
    let alive = true, cleaned = false;
    const said = Object.create(null);
    const talkQ = [];
    let talkActive = false;
    let sayBusy = false;
    let lastBeatT = G.T;
    let lastSpeakEndT = G.T;
    const markBeat = () => { lastBeatT = G.T; };

    const enqueueTalk = (id, gap = .28) => {
      if (!alive || said[id] || !X.L || !X.L[id]) return;
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
      if (!talkActive) {
        talkActive = true;
        run(function* () {
          while (alive && G.stage === 'nb' && talkQ.length) {
            const [nid, ngap] = talkQ.shift();
            while (alive && G.stage === 'nb' && busy()) yield 0;
            if (!alive || G.stage !== 'nb') break;
            sayBusy = true;
            markBeat();
            yield* say(nid, ngap);
            sayBusy = false;
            markBeat();
          }
          talkActive = false;
        });
      }
    };

    // ---- 6. 统一输入监听（电脑 WASD/方向键 + 空格高跳 + 空中左键下蹬/拖拽微调视角；手机左摇杆 + 跳/点屏；绝不锁鼠标）
    let wantStomp = false, wantKick = false;
    let lastTouchT = -9, lastStompT = -9;
    let mouseDown = false, dragDist = 0, mx0 = 0, my0 = 0;
    const touchTap = Object.create(null);

    const requestStomp = () => {
      if (G.T - lastStompT < .22) return;
      lastStompT = G.T;
      wantStomp = true;
    };

    const guardStage = () => {
      if (!alive || G.stage !== 'nb') {
        cleanup();
        return false;
      }
      return true;
    };

    const onMouseDown = e => {
      if (!guardStage()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      if (e.button !== 0) return;
      // 阻止 game.js 在 canvas 上触发 pointerLock
      e.stopImmediatePropagation();
      if (G.T - lastTouchT < .45) return;
      mouseDown = true;
      dragDist = 0;
      mx0 = e.clientX;
      my0 = e.clientY;
      // 在空中按鼠标左键：立刻向下轻蹬提前落地
      if (me.on && me.air) {
        requestStomp();
      }
    };
    const onMouseMove = e => {
      if (!guardStage() || !mouseDown) return;
      if (!(e.buttons & 1)) { mouseDown = false; return; }
      const dx = e.clientX - mx0, dy = e.clientY - my0;
      mx0 = e.clientX; my0 = e.clientY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      if (me.on) {
        me.yaw -= dx * .0034;
        me.pitch = clamp(me.pitch - dy * .0030, -.95, 1.15);
      }
    };
    const onMouseUp = e => {
      if (!guardStage()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      if (e.button !== 0) return;
      e.stopImmediatePropagation();
      if (mouseDown && dragDist < 10 && me.on && !me.air && G.T - lastTouchT > .45) {
        wantKick = true;
      }
      mouseDown = false;
    };
    const onTouchStart = e => {
      if (!guardStage()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      lastTouchT = G.T;
      for (const t of e.changedTouches) {
        const isLeft = t.clientX < window.innerWidth * .42;
        touchTap[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now(), left: isLeft };
      }
    };
    const onTouchEnd = e => {
      if (!guardStage()) return;
      lastTouchT = G.T;
      for (const t of e.changedTouches) {
        const q = touchTap[t.identifier];
        delete touchTap[t.identifier];
        if (!q) continue;
        // 左半屏短点（未拖动摇杆）在空中时同样可触发快速下蹬
        if (q.left && performance.now() - q.t < 220 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 12) {
          if (me.on && me.air) requestStomp();
        }
      }
    };

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      talkQ.length = 0;
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('mousemove', onMouseMove, true);
      window.removeEventListener('mouseup', onMouseUp, true);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      X.lens(null);
      X.clamp(null);
      X.floor(() => 0);
      G.tick = null;
      me.g = 15;
      me.jv = 4.6;
      me.eye = 1.62;
      me.roll = 0;
      me.look = null;
      for (const o of ownObjs) {
        if (o && o.parent) o.parent.remove(o);
      }
      ownObjs.length = 0;
      for (const m of ownMats) {
        try { m.dispose(); } catch (e) {}
      }
      ownMats.length = 0;
    };

    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mousemove', onMouseMove, true);
    window.addEventListener('mouseup', onMouseUp, true);
    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);

    // ---- 7. 地面高度与碰撞约束（支持 5 块浮空吊顶板、屋顶背面滑道、收尾倾斜梯板）
    let onRoof = false, doorOpen = false, rampOn = false;
    let phase = 'intro'; // 'intro' | 'play' | 'launch' | 'roof' | 'ramp'

    const roofFloorAt = (x, z) => {
      if (z >= DOOR_Z) return HH + .12;
      const u = clamp((DOOR_Z - z) / SLIDE_LEN, 0, 1);
      return lerp(HH + .12, 0, ease(u));
    };

    X.floor((x, z) => {
      if (onRoof) return roofFloorAt(x, z);
      let fy = 0;
      // 仅当脚底已经接近或高于某块浮空板顶面时才踩上，防止从板下方被直接吸上去
      for (const t of floatTiles) {
        if (!t.dropped) continue;
        const top = t.y + .06;
        if (Math.abs(x - t.x) < t.hw + .26 && Math.abs(z - t.z) < t.hd + .26 && me.p.y >= top - .36) {
          if (top > fy) fy = top;
        }
      }
      // 躲满 8 次收尾的倾斜梯板
      if (rampOn && x < .4 && x > -2.8 && z < -11.4 && z > -21.2) {
        const u = clamp((z - (-11.6)) / (-21.0 - (-11.6)), 0, 1);
        const ry = lerp(.36, .04, u);
        if (me.p.y >= ry - .35) fy = Math.max(fy, ry);
      }
      return fy;
    });

    X.clamp(p => {
      const r = .34;
      if (onRoof) {
        p.x = clamp(p.x, -HX + .65, HX - .65);
        p.z = clamp(p.z, roofExitZ - 2.2, Z_BACK - .6);
        return null;
      }
      p.x = clamp(p.x, -HX + r, HX - r);
      const inDoor = doorOpen && Math.abs(p.x) < .62 && p.y < 2.2;
      p.z = clamp(p.z, inDoor ? DOOR_Z - 2.8 : DOOR_Z + r, Z_BACK - r);
      return null;
    });

    // ---- 8. 破顶特效与球体/猫尾物理步进函数
    let roofBroken = false;
    const shatterSkylight = () => {
      if (roofBroken) return;
      roofBroken = true;
      skyBeam.visible = true;
      FX.slam(1.05);
      me.shake = .20;
      markBeat();
      skylightTiles.forEach((st, i) => {
        st.broken = true;
        st.vx = (i - 1) * (2.6 + R() * 1.4);
        st.vy = 4.2 + R() * 2.4;
        st.vz = (R() - .5) * 2.2;
        st.rx = (R() - .5) * 7;
        st.rz = (R() - .5) * 7;
      });
    };

    let playerKickCount = 0;
    const kickBall = (b, vx, vy, vz, fromPlayer = false) => {
      if (fromPlayer) playerKickCount++;
      b.orbit = false;
      b.vx = vx;
      b.vy = vy;
      b.vz = vz;
      b.kickT = G.T;
      markBeat();
      if (b.moon) FX.bump(); else FX.tick();
    };

    const axTmp = new V3();
    let moonHitTailTip = false;

    const stepBalls = (dt, lowG) => {
      const grav = lowG ? 3.2 : 12.5;
      const drag = lowG ? .32 : .85;
      const damp = Math.exp(-drag * dt);
      for (const b of balls) {
        if (b.orbit && !b.moon) {
          b.a += dt * b.w;
          const tx = moonObj.x + Math.cos(b.a) * b.R;
          const tz = moonObj.z + Math.sin(b.a) * b.R;
          const ty = Math.max(.14, moonObj.y + .18 + Math.sin(b.a * 1.4 + b.ph) * .22);
          const k = Math.min(1, dt * 6);
          b.x += (tx - b.x) * k;
          b.y += (ty - b.y) * k;
          b.z += (tz - b.z) * k;
          b.o.position.set(b.x, b.y, b.z);
          b.o.rotation.y += dt * 1.8;
          continue;
        }
        b.vy -= grav * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.vx *= damp;
        b.vz *= damp;

        // 地板与天花板弹跳
        if (b.y < b.r) {
          b.y = b.r;
          if (b.vy < -.9) {
            b.vy *= -(lowG ? .72 : .42);
            if (b.moon) FX.bump(); else FX.tick();
          } else {
            b.vy = lowG ? (.45 + R() * .4) : 0;
          }
        }
        if (b.y > HH - b.r - .15 && !(Math.abs(b.x) < GAP_X && b.z > GAP_Z0 && b.z < GAP_Z1)) {
          b.y = HH - b.r - .15;
          b.vy = -Math.abs(b.vy) * .65;
        }
        // 四周墙壁反弹
        if (Math.abs(b.x) > HX - b.r - .12) {
          b.x = Math.sign(b.x) * (HX - b.r - .12);
          b.vx *= -.78;
          if (b.moon) FX.tick();
        }
        if (b.z > Z_BACK - b.r - .12) {
          b.z = Z_BACK - b.r - .12;
          b.vz *= -.78;
        }
        if (b.z < DOOR_Z + b.r + .12) {
          b.z = DOOR_Z + b.r + .12;
          b.vz *= -.78;
        }

        // 玩家触碰踢动小月球与苹果
        const pdx = b.x - me.p.x, pdz = b.z - me.p.z, pdy = b.y - (me.p.y + .55);
        const pd = Math.hypot(pdx, pdz);
        if (pd < b.r + .44 && Math.abs(pdy) < .95 && G.T - b.kickT > .25) {
          const nx = pd > .01 ? pdx / pd : -Math.sin(me.yaw);
          const nz = pd > .01 ? pdz / pd : -Math.cos(me.yaw);
          const spd = Math.max(3.6, Math.hypot(me.v.x, me.v.z) * 1.9);
          kickBall(b, nx * spd, lowG ? 2.8 : 1.1, nz * spd, true);
        }

        // 小月球或苹果撞击猫尾（特别检测月球命中尾尖）
        if (tailState.retract < .5) {
          const tip = tailPts[tailPts.length - 1];
          if (b.moon && tip && Math.hypot(b.x - tip.x, b.y - tip.y, b.z - tip.z) < 1.15 && G.T - b.tipHitCd > 1.8) {
            b.tipHitCd = G.T;
            moonHitTailTip = true;
            b.vx = -b.vx * .6;
            b.vy = 5.4;
            b.vz = -4.2;
            FX.ding();
            FX.bump();
            me.shake = Math.max(me.shake, .09);
            markBeat();
          } else if (tailState.sweeping && G.T - b.kickT > .45) {
            for (let i = 3; i < tailPts.length; i += 2) {
              const q = tailPts[i];
              if (Math.hypot(b.x - q.x, b.z - q.z) < b.r + q.r + .28 && Math.abs(b.y - q.y) < .9) {
                kickBall(b, (R() - .3) * 4.8, 2.4 + R() * 2.2, tailState.dir * (3.8 + R() * 3.5));
                break;
              }
            }
          }
        }

        const spdH = Math.hypot(b.vx, b.vz);
        if (spdH > .05) {
          b.o.rotateOnWorldAxis(axTmp.set(b.vz / spdH, 0, -b.vx / spdH), spdH * dt / b.r);
        }
        b.o.position.set(b.x, b.y, b.z);
      }
    };

    const stepAmbient = (dt, wallLeanTarget) => {
      // 侧墙向外歪斜
      for (const ws of wallSegs) {
        const distK = clamp(1 - Math.abs(ws.z - TAIL_Z) / 14, .35, 1);
        const want = -ws.side * wallLeanTarget * distK;
        ws.tilt = lerp(ws.tilt, want, Math.min(1, dt * 3.5));
        ws.piv.rotation.z = ws.tilt + Math.sin(G.T * 1.4 + ws.phase) * .005 * (wallLeanTarget > .01 ? 1 : 0);
      }
      // 浮尘慢飘
      for (const d of dusts) {
        d.o.position.y += Math.sin(G.T * .9 + d.ph) * d.vy * dt;
        d.o.position.x += Math.cos(G.T * .6 + d.ph) * .05 * dt;
        if (d.o.position.y < .3) d.o.position.y = HH - .4;
        if (d.o.position.y > HH - .25) d.o.position.y = .5;
      }
      // 炸飞的天窗板物理
      for (const st of skylightTiles) {
        if (!st.broken) continue;
        st.vy -= 5.2 * dt;
        st.o.position.x += st.vx * dt;
        st.o.position.y += st.vy * dt;
        st.o.position.z += st.vz * dt;
        st.o.rotation.x += st.rx * dt;
        st.o.rotation.z += st.rz * dt;
        if (st.o.position.y < HH + .16 && st.vy < 0 && Math.abs(st.o.position.x) > GAP_X) {
          st.o.position.y = HH + .16;
          st.vy *= -.25;
          st.vx *= .6;
          st.vz *= .6;
        }
      }
      // 浮空吊顶板上下正弦浮动 + 顶翻动画
      for (const t of floatTiles) {
        if (!t.dropped) continue;
        t.baseY = lerp(t.baseY, t.targetY, Math.min(1, dt * 5.2));
        t.y = t.baseY + Math.sin(G.T * 1.65 + t.ph) * .065;
        t.o.position.y = t.y;
        if (t.flipT > 0) {
          t.flipT = Math.max(0, t.flipT - dt);
          const u = 1 - t.flipT / .42;
          t.o.rotation.x = Math.sin(u * Math.PI) * .52;
          t.o.rotation.z = Math.sin(u * Math.PI * 2) * .18;
        } else {
          t.o.rotation.x = Math.sin(G.T * 1.1 + t.ph) * .025;
          t.o.rotation.z = Math.cos(G.T * .9 + t.ph) * .025;
        }
      }
    };

    try {
      // ---- 9. 开场演出：猫尾大力一甩搅散天花板与重力，吊顶板松脱漂浮，小月球浮起
      fade(0, .55, '#dcd9d0');
      markBeat();
      yield .35;

      // 猫尾蓄力猛甩第一下，震落吊顶板并切入低重力
      FX.creak();
      yield tween(.38, k => {
        tailState.ang = lerp(-.95, -1.25, k);
        updateTail(G.T);
      });
      FX.slam(.95);
      FX.rise();
      if (X.noise) X.noise(480, .55, .45, 'bandpass', 1400);
      me.shake = .16;
      tailState.sweeping = true;
      yield tween(.52, k => {
        tailState.ang = lerp(-1.25, .58, k * k);
        updateTail(G.T);
      });
      tailState.sweeping = false;

      // 切入低重力！吊顶板逐块松脱下坠漂浮，小月球轻轻浮起
      me.g = LOW_G;
      me.jv = LOW_JV;
      skyBeam.visible = true;
      skyLightMat.opacity = .10;
      moonObj.vy = 2.1;
      moonObj.vz = -1.1;
      for (const b of balls) if (!b.moon) b.vy = 1.4;

      floatTiles.forEach((t, i) => {
        run(function* () {
          yield i * .11;
          FX.tick();
          yield tween(.68, k => {
            t.y = lerp(HH - .05, t.targetY, k);
            t.o.position.y = t.y;
            t.o.rotation.z = Math.sin(k * Math.PI) * (i % 2 ? .22 : -.22);
          }, X.bounce);
          t.dropped = true;
          t.o.rotation.z = 0;
        });
      });
      yield .55;

      enqueueTalk('nb1', .25);
      markBeat();

      // 消费开场期间可能残留的跳跃标记，开放自由移动与低重力高跳
      X.jump();
      wantStomp = false;
      wantKick = false;
      me.on = true;
      phase = 'play';

      // ---- 10. 主玩法循环（猫尾规律横扫、高低双档、头顶吊顶板成阶梯、冲顶/抽飞/躲 8 次破局）
      const playT0 = G.T;
      let prevT = G.T;
      let prevAir = false;
      let airStartT = -9;
      let lastJumpT = G.T;
      let jumpsMade = 0;
      let stompRingT = 0;

      let sweepCount = 0;
      let dodges = 0;
      let hitCount = 0;
      let groundHitsInRow = 0;
      let bumpedTileCount = 0;
      let wallLean = 0;
      let climbedHigh = false;
      let safeZoneT = 0;
      let outcome = ''; // 'roof' | 'launch' | 'dodge' | 'timeout'

      const tryFiller = () => {
        if (busy() || sayBusy || talkQ.length) return;
        const silentT = G.T - lastSpeakEndT;
        if (silentT < 7.5) return;
        // 条件触发（batch5）
        if (!said.nb10 && safeZoneT >= 7.5) { enqueueTalk('nb10'); return; }
        if (!said.nb11 && playerKickCount >= 3 && !moonHitTailTip) { enqueueTalk('nb11'); return; }
        if (!said.nb12 && jumpsMade >= 5 && bumpedTileCount === 0 && me.p.y < 1.5) { enqueueTalk('nb12'); return; }
        if (!said.nb13 && sweepCount >= 6 && !outcome) { enqueueTalk('nb13'); return; }
        // 8 秒冷场兜底：距上一句说完超 7.5 秒且无人说话，按最不违和顺序补一句
        const order = sweepCount >= 6
          ? ['nb13', 'nb12', 'nb11', 'nb10']
          : (safeZoneT >= 3 || me.p.z > 0.5 || me.p.z < -17.5)
            ? ['nb10', 'nb12', 'nb11', 'nb13']
            : (playerKickCount >= 1 && !moonHitTailTip)
              ? ['nb11', 'nb12', 'nb10', 'nb13']
              : (jumpsMade >= 1 && bumpedTileCount === 0)
                ? ['nb12', 'nb11', 'nb10', 'nb13']
                : ['nb12', 'nb10', 'nb11', 'nb13'];
        const true_ = { nb10: me.p.z < -17.5, nb11: playerKickCount >= 3 && !moonHitTailTip, nb12: jumpsMade >= 5 && bumpedTileCount === 0, nb13: sweepCount >= 6 };
        for (const id of order) {
          if (!true_[id]) continue;
          if (!said[id]) { enqueueTalk(id); return; }
        }
      };

      // 猫尾状态机：'wait' -> 'windup' -> 'sweep' -> 'recover'
      let tPhase = 'wait', tTimer = 1.35;
      let sweepHitThisPass = false;
      let sweepPlayerJumped = false;
      let sweepDir = -1; // -1 朝 -Z 扫，+1 朝 +Z 扫
      let sweepFrom = 1.04, sweepTo = -1.04;

      while (alive && !outcome) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - prevT));
        prevT = G.T;
        if (dt <= 0) continue;
        if (busy()) lastSpeakEndT = G.T;
        if ((me.p.z > 0.5 || me.p.z < -17.5) && me.p.y < 1.2) safeZoneT += dt;
        else safeZoneT = 0;

        const elapsed = G.T - playT0;
        const k = G.key;

        // 键盘 Q/E 辅助微调视角（即使不用鼠标或触屏拖拽也能轻松看清全场）
        if (k.KeyQ) me.yaw += 1.65 * dt;
        if (k.KeyE) me.yaw -= 1.65 * dt;

        // 检测玩家起跳与滞空时刻
        const rawJump = X.jump();
        if (!prevAir && me.air) {
          airStartT = G.T;
          lastJumpT = G.T;
          jumpsMade++;
          sweepPlayerJumped = true;
          markBeat();
        } else if (rawJump && me.air && G.T - airStartT > .20) {
          // 手机点屏幕 / 跳键 / 电脑空中再次按空格 -> 触发空中向下轻蹬快速落地
          requestStomp();
        }
        prevAir = me.air;

        // 执行空中向下轻蹬一把提前落地
        if (wantStomp) {
          wantStomp = false;
          if (me.air && G.T - airStartT > .16) {
            me.v.y = Math.min(me.v.y - 4.8, -5.8);
            stompRingT = .34;
            dropRing.position.set(me.p.x, Math.max(.03, me.p.y - .05), me.p.z);
            FX.pop();
            tone(240, .14, .09, 'sine', 110);
            markBeat();
          }
        }
        if (stompRingT > 0) {
          stompRingT = Math.max(0, stompRingT - dt);
          const u = 1 - stompRingT / .34;
          dropRing.scale.setScalar(1 + u * 2.6);
          dropRingMat.opacity = (1 - u) * .65;
        } else {
          dropRingMat.opacity = 0;
        }

        // 地面轻点鼠标左键：顺脚把面前小月球或近身苹果往前/朝猫尾踢一脚
        if (wantKick) {
          wantKick = false;
          const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
          for (const b of balls) {
            if (Math.hypot(b.x - me.p.x, b.z - me.p.z) < 3.4) {
              kickBall(b, fx * 6.8, 3.1, fz * 6.8, true);
              break;
            }
          }
        }

        // 头顶顶翻浮空吊顶板（拼接空中阶梯）
        if (me.v.y > .35) {
          const headY = me.p.y + me.eye + .12;
          for (const t of floatTiles) {
            if (!t.dropped || G.T - t.lastHit < .45) continue;
            if (Math.abs(me.p.x - t.x) < t.hw + .26 && Math.abs(me.p.z - t.z) < t.hd + .26) {
              if (headY >= t.y - .08 && me.p.y < t.y - .35) {
                t.lastHit = G.T;
                t.flipT = .42;
                if (t.bumped === 0) {
                  bumpedTileCount++;
                  t.cap.material = stepHiMat;
                }
                t.bumped++;
                t.targetY = Math.min(t.yMax, t.targetY + .42);
                me.v.y = Math.min(me.v.y, 1.4);
                FX.bump();
                FX.creak();
                tone(340 + t.idx * 55, .18, .08, 'triangle', 490 + t.idx * 55);
                markBeat();
                enqueueTalk('nb4');
                break;
              }
            }
          }
        }

        // 站上高空吊顶板逼近门框顶梁 -> 触发 nb7；顶穿天窗豁口 -> 直接翻上屋顶破局！
        if (me.p.y >= 2.85 && !climbedHigh) {
          climbedHigh = true;
          enqueueTalk('nb7');
          markBeat();
        }
        if (me.p.y >= HH - .72 && me.p.z < -12.6 && me.p.z > DOOR_Z - .4) {
          outcome = 'roof';
          break;
        }
        // 若小月球精准击中猫尾尖且玩家已在半空/浮空板上，借余波直接冲破顶棚
        if (moonHitTailTip && me.p.y >= 2.2) {
          outcome = 'launch';
          break;
        }

        // 猫尾规律横扫状态机
        tTimer -= dt;
        if (tPhase === 'wait') {
          tailState.sweeping = false;
          warnLowMat.opacity = lerp(warnLowMat.opacity, 0, Math.min(1, dt * 6));
          warnHighMat.opacity = lerp(warnHighMat.opacity, 0, Math.min(1, dt * 6));
          if (tTimer <= 0) {
            sweepCount++;
            // 前 3 次贴地慢扫，第 4 次起高低交替横扫
            tailState.highMode = sweepCount >= 4 && (sweepCount % 2 === 0);
            tailState.targetH = tailState.highMode ? 2.10 : .48;
            sweepDir = -sweepDir;
            tailState.dir = sweepDir;
            sweepFrom = sweepDir > 0 ? -1.04 : 1.04;
            sweepTo = sweepDir > 0 ? 1.04 : -1.04;
            sweepHitThisPass = false;
            sweepPlayerJumped = false;
            tPhase = 'windup';
            tTimer = sweepCount <= 3 ? 1.15 : .88;
            FX.creak();
            tone(tailState.highMode ? 520 : 190, .26, .09, 'triangle', tailState.highMode ? 680 : 140);
            markBeat();

            if (sweepCount === 4) {
              // 第 4 次切高低双档并卷飞小月球与苹果
              enqueueTalk('nb5');
              kickBall(moonObj, (R() - .5) * 4.5, 3.6, 3.2);
              for (const b of balls) {
                if (!b.moon) kickBall(b, (R() - .5) * 5.8, 2.8 + R() * 1.8, (R() - .3) * 5.2);
              }
            }
          }
        } else if (tPhase === 'windup') {
          const dur = sweepCount <= 3 ? 1.15 : .88;
          const u = clamp(1 - tTimer / dur, 0, 1);
          tailState.ang = lerp(tailState.ang, sweepFrom - sweepDir * .24, Math.min(1, dt * 6));
          tailState.height = lerp(tailState.height, tailState.targetH, Math.min(1, dt * 7));
          if (tailState.highMode) {
            warnHighMat.opacity = .22 + Math.sin(u * Math.PI * 3) * .12;
            warnLowMat.opacity = 0;
          } else {
            warnLowMat.opacity = .24 + Math.sin(u * Math.PI * 3) * .14;
            warnHighMat.opacity = 0;
          }
          if (tTimer <= 0) {
            tPhase = 'sweep';
            tTimer = sweepCount <= 3 ? 1.05 : .78;
            tailState.sweeping = true;
            FX.rise();
            if (X.noise) X.noise(tailState.highMode ? 760 : 380, .42, .38, 'bandpass', 1200);
          }
        } else if (tPhase === 'sweep') {
          const dur = sweepCount <= 3 ? 1.05 : .78;
          const u = clamp(1 - tTimer / dur, 0, 1);
          tailState.ang = lerp(sweepFrom, sweepTo, ease(u));
          tailState.height = lerp(tailState.height, tailState.targetH, Math.min(1, dt * 8));

          // 猫尾横扫碰撞玩家检测（绝不判负，只滑飞弹高；第 3 次硬挨或高空迎抽直接撞穿顶棚！）
          if (!sweepHitThisPass) {
            for (let i = 2; i < tailPts.length; i++) {
              const q = tailPts[i];
              const dXZ = Math.hypot(me.p.x - q.x, me.p.z - q.z);
              const playerLow = me.p.y;
              const playerHigh = me.p.y + me.eye;
              const yHit = q.y + q.r + .12 > playerLow && q.y - q.r - .12 < playerHigh;
              if (dXZ < q.r + .48 && yHit) {
                sweepHitThisPass = true;
                hitCount++;
                markBeat();
                FX.thud();
                me.shake = .18;

                // 判定是否直接像炮弹一样抽飞撞穿屋顶：
                // 1) 在半空迎着第 4 次以后的全力一扫挨抽；或
                // 2) 原地硬挨累计满 3 次扫尾（保底必脱身！）
                if ((me.p.y >= 1.45 && sweepCount >= 4) || hitCount >= 3) {
                  outcome = 'launch';
                  break;
                }

                // 普通扫中：不掉血不重来，带主角滑飞一段并弹高半米以上
                if (!me.air) groundHitsInRow++;
                else groundHitsInRow = 0;
                me.v.x += (me.p.x >= 0 ? -1.4 : 1.8) + (R() - .5) * 1.4;
                me.v.z += sweepDir * 5.2;
                me.v.y = Math.max(me.v.y, 3.35);
                me.air = true;
                airStartT = G.T;

                if (groundHitsInRow >= 2 || hitCount >= 2) enqueueTalk('nb3');
                break;
              }
            }
          }
          if (outcome) break;

          if (tTimer <= 0) {
            tPhase = 'recover';
            tTimer = sweepCount <= 3 ? 1.25 : .95;
            tailState.sweeping = false;
            // 每次猛扫把左右侧墙越拍越斜，天窗微光变亮
            wallLean = Math.min(.22, wallLean + (sweepCount >= 3 ? .042 : .018));
            skyLightMat.opacity = clamp(.10 + wallLean * .8, .10, .28);
            if (sweepCount >= 3) {
              FX.slam(.38);
              me.shake = Math.max(me.shake, .05);
            }

            if (!sweepHitThisPass) {
              dodges++;
              groundHitsInRow = 0;
              if (dodges === 1 && (sweepPlayerJumped || me.air || me.p.y > .6)) {
                enqueueTalk('nb2');
              }
              if (dodges >= 8) {
                outcome = 'dodge';
                break;
              }
            }

            // 若侧墙已斜且 3 块以上吊顶板浮成阶梯（或已进入第 5 轮），提示板子像楼梯
            if (wallLean >= .09 && (bumpedTileCount >= 3 || sweepCount >= 5)) {
              enqueueTalk('nb6');
            }
          }
        } else {
          // recover
          warnLowMat.opacity = lerp(warnLowMat.opacity, 0, Math.min(1, dt * 6));
          warnHighMat.opacity = lerp(warnHighMat.opacity, 0, Math.min(1, dt * 6));
          if (tTimer <= 0) {
            tPhase = 'wait';
            tTimer = sweepCount <= 3 ? .55 : .35;
          }
        }

        // 发呆超 8 秒未跳 -> 播 nb3；同时若玩家一直站在靠前安全区不靠近猫尾，猫尾把小月球朝玩家抛来并微抬吊顶板吸引注意
        if (G.T - lastJumpT > 8.0 && hitCount > 0 && !said.nb3) {
          enqueueTalk('nb3');
        }
        // 每 8 秒之内确保必有旁白或画面变化（5.5 秒保底）
        if (G.T - lastBeatT > 5.5 && !busy()) {
          markBeat();
          FX.tick();
          kickBall(moonObj, (me.p.x - moonObj.x) * .8, 2.6, (me.p.z - moonObj.z) * .8);
          const ft = floatTiles[sweepCount % floatTiles.length];
          if (ft && ft.dropped) ft.flipT = .35;
        }

        // 补句与 8 秒冷场兜底（放在主线台词判定之后，绝不抢主线）
        tryFiller();

        // 场内撑满 54 秒防卡死兜底（确保含退场总时长绝对 < 75 秒）
        if (elapsed >= 54) {
          outcome = 'timeout';
          break;
        }

        updateTail(G.T);
        stepBalls(dt, true);
        stepAmbient(dt, wallLean);
      }

      if (!alive) return;
      talkQ.length = 0;
      warnLowMat.opacity = 0;
      warnHighMat.opacity = 0;

      // ---- 11. 破局演出与退场
      const goRoof = outcome === 'roof' || outcome === 'launch';

      if (goRoof) {
        // 路线 A / B：撞穿天花板顶棚豁口，翻上走廊屋顶背面，沿屋顶滑过红门上方落地回主线
        me.on = false;
        const p0 = me.p.clone();
        const peakX = clamp(p0.x * .4, -1.2, 1.2);
        const targetZ = clamp(Math.min(p0.z - 2.6, -16.8), GAP_Z0 + .6, GAP_Z1 - .4);

        if (outcome === 'launch') {
          FX.thud();
          tone(180, .42, .16, 'sawtooth', 420);
        } else {
          FX.rise();
        }

        let trPrev = G.T;
        yield tween(outcome === 'launch' ? 1.05 : .68, k => {
          const d = Math.min(.05, Math.max(0, G.T - trPrev));
          trPrev = G.T;
          me.p.x = lerp(p0.x, peakX, ease(k));
          me.p.z = lerp(p0.z, targetZ, ease(k));
          me.p.y = lerp(p0.y, HH + .42, k) + Math.sin(k * Math.PI) * 1.15;
          if (k > .48 && !roofBroken) shatterSkylight();
          if (d > 0) {
            updateTail(G.T);
            stepBalls(d, true);
            stepAmbient(d, Math.max(wallLean, .16));
          }
        });
        shatterSkylight();

        onRoof = true;
        me.p.y = HH + .12;
        me.v.set(0, 0, 0);
        me.yaw = 0;
        me.pitch = -.06;
        skyLightMat.opacity = .24;
        enqueueTalk('nb8', .25);
        markBeat();

        // 猫尾在下方得意地缓缓缩回大半，留一截尾尖轻晃
        run(function* () {
          yield tween(1.4, k => { tailState.retract = lerp(0, .82, ease(k)); });
        });

        me.on = true;
        phase = 'roof';
        const roofT0 = G.T;
        let roofPrev = G.T, lastMoveT = G.T, lastZ = me.p.z;

        while (alive && me.p.z > roofExitZ + .45) {
          yield 0;
          const dt = Math.min(.05, Math.max(0, G.T - roofPrev));
          roofPrev = G.T;
          if (dt <= 0) continue;
          if (busy()) lastSpeakEndT = G.T;
          tryFiller();

          if (G.key.KeyQ) me.yaw += 1.65 * dt;
          if (G.key.KeyE) me.yaw -= 1.65 * dt;

          // 在滑道段自动提供顺滑向前惯性，体验“滑过红门上方落地”
          if (me.p.z < DOOR_Z + .4 && me.p.z > DOOR_Z - SLIDE_LEN) {
            me.p.z -= 3.2 * dt;
            me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 2.5));
          }
          if (Math.abs(me.p.z - lastZ) > .03) {
            lastZ = me.p.z;
            lastMoveT = G.T;
          }
          // 发呆超过 4.2 秒或总耗时逼近 65 秒 -> 低重力微风轻托沿屋顶滑过红门落地
          if (G.T - lastMoveT > 4.2 || G.T - playT0 > 65 || G.T - roofT0 > 12) {
            me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 3.0));
            me.p.z -= 4.9 * dt;
          }
          if (G.T - roofT0 > 14) { me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 12)); me.p.z -= 8 * dt; }

          updateTail(G.T);
          stepBalls(dt, true);
          stepAmbient(dt, Math.max(wallLean, .16));
        }
      } else {
        // 路线 C：躲过 8 次横扫或 54 秒收尾 —— 猫尾心满意足缩回洞口，扯出倾斜梯板并打开红门
        markBeat();

        FX.creak();
        rampGroup.visible = true;
        rampGroup.scale.set(.05, 1, .05);
        rampOn = true;
        doorOpen = true;
        exitDoor.open(1.9, 1.1);

        let rtPrev = G.T;
        yield tween(1.15, k => {
          const d = Math.min(.05, Math.max(0, G.T - rtPrev));
          rtPrev = G.T;
          tailState.retract = lerp(0, .86, ease(k));
          rampGroup.scale.set(Math.max(.05, k), 1, Math.max(.05, k));
          if (d > 0) {
            updateTail(G.T);
            stepBalls(d, true);
            stepAmbient(d, Math.max(wallLean, .12));
          }
        }, X.back);

        phase = 'ramp';
        const exitT0 = G.T;
        let exPrev = G.T, lastMoveT = G.T, lastZ = me.p.z;

        while (alive && me.p.z > DOOR_Z - .65) {
          yield 0;
          const dt = Math.min(.05, Math.max(0, G.T - exPrev));
          exPrev = G.T;
          if (dt <= 0) continue;
          if (busy()) lastSpeakEndT = G.T;
          tryFiller();

          if (G.key.KeyQ) me.yaw += 1.65 * dt;
          if (G.key.KeyE) me.yaw -= 1.65 * dt;

          if (Math.abs(me.p.z - lastZ) > .03) {
            lastZ = me.p.z;
            lastMoveT = G.T;
          }
          // 发呆超过 4.2 秒或总耗时逼近 65 秒 -> 顺低重力轻推过红门
          if (G.T - lastMoveT > 4.2 || G.T - playT0 > 65 || G.T - exitT0 > 12) {
            me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 3.0));
            me.p.z -= 4.6 * dt;
          }
          if (G.T - exitT0 > 14) { me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 12)); me.p.z -= 8 * dt; }

          updateTail(G.T);
          stepBalls(dt, true);
          stepAmbient(dt, Math.max(wallLean, .12));
        }
      }

      // ---- 12. 等待正在说的 nb8 自然说完（绝不抢断，上限 3.5 秒且总耗时不超过 72.5 秒）
      me.on = false;
      const waitVoiceT = G.T;
      let wPrev = G.T;
      while (alive && (busy() || talkQ.length) && G.T - waitVoiceT < 10) {
        const d = Math.min(.05, Math.max(0, G.T - wPrev));
        wPrev = G.T;
        if (d > 0) {
          updateTail(G.T);
          stepBalls(d, true);
          stepAmbient(d, Math.max(wallLean, .16));
        }
        yield 0;
      }

      // 写回 G.L 记忆，供主走廊与后续章节读取顶棚豁口、垂落尾尖与低重力余波
      L.nbDone = 1;
      L.nbSkylight = 1;
      L.nbLowG = 1;
      L.nbRoute = outcome;

      yield fade(1, .45, '#dcd9d0');
      cleanup();
      yield* home('nb9');
      return;
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
};

/*
我自己觉得最可能出错的三处：
1. 手机端“点屏幕快速下落”与 game.js 原生触屏跳键的时序边界：
   本模块依赖 game.js 在右半屏 touchend 时置位 G.jump_（由 X.jump() 消费）来触发空中向下轻蹬，并用 0.20s 起跳保护窗口避免刚起跳那帧的 G.jump_ 立刻反过来触发下蹬；如果玩家在极短时间内连点右半屏，或者在触控设备上同时接入了自定义虚拟跳键并在 touchstart 就直接调用 G.jump()，可能会出现极偶然的空中误触发或漏掉一次下蹬。
2. 浮空吊顶板头顶碰撞与 floorAt() 站立切换的临界高度：
   game.js 的 sim(dt) 在 me.p.y <= fy 且差值大于 0.3 时会把玩家平滑拉向 fy，因此本模块在 floorAt() 中要求 me.p.y >= top - 0.36 才把浮空板视为脚下地面；但如果帧率骤降（dt 逼近 0.05s）且玩家以最大上升速度擦着浮空板边缘向上穿越，可能在一帧内跨过头顶顶翻区间直接落到板面上，跳过该板的顶翻计数（不过仍可直接踩板向上走完阶梯，不会卡死）。
3. X.clearWorld() 清空任务数组与后续章节余波的宿主衔接：
   与 play_wl.js、play_mt.js 相同，play() 必须在 X.clearWorld() 后用 run(stage()) 另起协程，若外部不是用 run(PLAY.nb.run()) 而是用 yield* 等待返回，外层协程会被 clearWorld() 抹掉；另外本文件只写 play_nb.js 而不修改 game.js / loose.js，因此离开时写入的 G.L.nbSkylight（走廊缺三块顶板透光与垂落尾尖）与 G.L.nbLowG（下章跳跃翻倍、白纸跳上字墙）仍需宿主在 hall()/pages()/paper() 中读取兑现。
*/

// 空衣代班（nc）—— 对应 batch3.txt 台词前缀 nc（十六门放走仇人与四十章披衣椅连锁）
// 接口：window.PLAY_nc = K => ({ run: function* () {...}, when: L => 布尔 })
//
// 读取的既有记忆：
//   G.once.sixteen / G.type   十六扇人格门圆厅已推开全部门、牌子翻成“YOU”
//   G.L.four                  39 章仇人失去执念脱掉大衣离开
//
// 需要新加到 G.L 的记忆字段：
//   ncSat       (0 | 1)       在 40 章空椅房坐满十秒，披衣对面椅挪到眼前
//   ncOrbit     (number)      绕着披大衣椅子连转圈数（>= 3 时配合 ncSat 触发）
//   ncPokes     (number)      连续点击椅子上空大衣次数（>= 3 时配合 ncSat 触发）
//   ncReady     (0 | 1)       可选快捷触发标记（宿主判定已满足触发条件时可直接置 1）
//   ncDone      (0 | 1)       是否已玩过「空衣代班」，防止重复触发
//   ncProxy     (0 | 1)       破局后果：被认作正牌莱特的空大衣跟着来到主走廊与章节走廊代步溜达
//   ncBlind     (number)      破局后果：真玩家获得“旁白盲区”秒数（默认 5，贴墙偷撬牌匾晚 5 秒才被发现）
//   ncEnd       ('plates' | 'wall' | 'merge')
//                             记录本次破局方式：双压板开闸 / 让出光环翻侧矮墙 / 发呆人衣合一放行
window.PLAY_nc = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, home, tile, X } = K;
  const V3 = T3.Vector3;
  const V2 = T3.Vector2;
  const $ = s => document.querySelector(s);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const mem = () => G.L || (G.L = {});

  // 兜底补齐 nc1..nc9 台词（若 window.LINES 尚未合入，不覆盖已有条目）
  const NC_LINES = {
    nc1: ['The coat stood up on its own.|Polite of it to follow your lead.', '大衣自己站起来了。|紧跟着你学步，真有礼貌。'],
    nc2: ['Two seconds behind, step for step.|Quite a flattering tribute.', '晚两秒半，一步不差。|这算是相当诚恳的致敬。'],
    nc3: ['Standing still together.|Hard to tell which sleeve is yours now.', '俩人一块站着发愣。|现在真分不清哪只袖子归你。'],
    nc4: ['Look at Wright striding ahead.|Wait. Who is that poking his coat.', '瞧莱特大步往前多精神。|等等，旁边谁在戳他大衣。'],
    nc5: ['Three Wrights in one hall.|The chapter feels twice as distinguished.', '一屋子站了三个莱特。|这章的气派一下翻了倍。'],
    nc6: ['After you. No, after you.|Such manners. Forget the extra guest.', '您先请。不，您先请。|真体面，别理边上那位外人。'],
    nc7: ['Both plates down. Brilliant teamwork.|The real Wright may step through.', '两块板都踩实了，好配合。|真的莱特现在可以过去。'],
    nc8: ['He walked right out the front.|Oh, you are coming along too.', '他昂首挺胸走正门出去了。|哦，你也顺路一块跟来啊。'],
    nc9: ['Wright is strolling nicely ahead.|Good, nobody is tampering with the wall.', '莱特在前头溜达得多安分。|很好，墙板肯定没人偷撬。'],
    nc10: ['Wright dodged both floor plates like hot coals.|At least his coats respect my layout.', '两块压板摆在那儿，莱特绕得跟避火盆似的。|到底还是那几件大衣懂事，肯赏脸跟着走。'],
    nc11: ['He keeps passing the spotlight round the coats.|Fine. An empty collar never interrupts me.', '光环叫他塞给这件大衣又换那件。|也好，空领口安分，从来不打断我说话。'],
    nc12: ["One plate down, the other already loose.|Give my coat a break. I'll wedge it shortly.", '这边压板刚沉下去，那边就自己松了。|少催那件大衣，再不成我偷偷拿东西垫上了。'],
    nc13: ['A fourth coat stood up off the corner chair.|The hall is nearly all Wright now. Much cosier.', '墙角椅子上又站起第四件大衣。|整座礼堂快全是莱特了，省得空着。']
  };
  const ensureLines = () => {
    if (!X || !X.L) return;
    for (const id in NC_LINES) {
      if (!X.L[id]) X.L[id] = NC_LINES[id];
    }
  };

  const when = L => {
    const l = L || G.L || {};
    if (l.ncDone) return false;
    if (l.ncReady) return true;
    const didSixteen = !!(G.once && G.once.sixteen || G.type);
    const didEnemy = !!l.four;
    const didChair = !!l.ncSat && ((l.ncOrbit || 0) >= 3 || (l.ncPokes || 0) >= 3);
    return didSixteen && didEnemy && didChair;
  };

  function* play() {
    ensureLines();
    // 全程绝不锁鼠标；若进入前处于指针锁定先退出
    try {
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    } catch (e) {}
    me.on = false;
    hush();
    const f = $('#fade');
    const curOp = +(f && f.style.opacity || 0);
    if (curOp < .92) yield fade(1, .4, '#efece6');
    // clearWorld() 会清空全局 tasks，先清场再启动本玩法独立协程
    X.clearWorld();
    run(stage());
  }

  function* stage() {
    ensureLines();
    const W = X.W;
    const L = mem();
    const la = G.last, lp = G.loop;
    G.stage = G.route = 'nc';
    G.last = la;
    G.loop = lp;

    // 场地几何参数：对称礼堂、左右双压板、中央双道矮闸门、两侧半高侧矮墙、尽头红门
    const HX = 5.6;
    const Z_SOUTH = 5.0;
    const Z_WALL = -2.4;
    const Z_GATE2 = -3.7;
    const Z_NORTH = -6.55;
    const WH = 1.65;
    const LOW_H = 0.54;
    const GATE_X = 1.62;
    const SIDE_X = 3.88;
    const PLATE_X = 3.2;
    const PLATE_Z = -0.4;
    const PLATE_SZ = 1.68;

    X.H = { solid: false, walls: [], Ln: 12 };
    X.floor(() => 0);
    X.clamp(null);
    X.sky(0xd9d5cc, 38, 155);
    X.sun(new V3(.24, 1, .32).normalize(), 1.25);
    X.hemi.intensity = 1.9;
    X.hemi.groundColor.set(0xe2dccf);

    me.p.set(0, 0, 2.2);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = 0;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 15;
    me.jv = 4.9;
    me.on = false;

    // 跟踪所有自建材质与独立挂载对象，退场清理时完整释放（绝不动 K.M 共享材质）
    const ownMats = [];
    const ownObjs = [];
    const mkMat = m => { ownMats.push(m); return m; };
    const track = o => { ownObjs.push(o); return o; };

    const outMat = mkMat(new T3.MeshStandardMaterial({ color: 0xcfcabd, roughness: 1 }));
    const shadowMat = mkMat(new T3.MeshBasicMaterial({ color: 0x262421, transparent: true, opacity: .36, depthWrite: false }));
    const playerDotMat = mkMat(new T3.MeshBasicMaterial({ color: 0xfbfaf5 }));
    const playerRimMat = mkMat(new T3.MeshBasicMaterial({ color: 0x3b3936, transparent: true, opacity: .75, depthWrite: false }));
    const playerTipMat = mkMat(new T3.MeshBasicMaterial({ color: 0xb5533c }));
    const beamMat = mkMat(new T3.MeshBasicMaterial({ color: 0xfff3d4, transparent: true, opacity: .16, depthWrite: false, side: T3.DoubleSide }));
    const haloMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf2c15a, transparent: true, opacity: .95 }));
    const wireMatL = mkMat(new T3.MeshStandardMaterial({ color: 0x8f8b83, roughness: .55, emissive: 0xd98a2b, emissiveIntensity: 0 }));
    const wireMatR = mkMat(new T3.MeshStandardMaterial({ color: 0x8f8b83, roughness: .55, emissive: 0xd98a2b, emissiveIntensity: 0 }));
    const plateMatL = mkMat(new T3.MeshStandardMaterial({ color: 0x9b988f, roughness: .5, emissive: 0xd98a2b, emissiveIntensity: 0 }));
    const plateMatR = mkMat(new T3.MeshStandardMaterial({ color: 0x9b988f, roughness: .5, emissive: 0xd98a2b, emissiveIntensity: 0 }));
    const wallGlowMat = mkMat(new T3.MeshBasicMaterial({ color: 0xf7e6b8, transparent: true, opacity: 0, depthWrite: false }));
    const hitProxyMat = mkMat(new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    const hintRingMat = mkMat(new T3.MeshBasicMaterial({ color: 0xe8b54c, transparent: true, opacity: 0, depthWrite: false }));

    // ---- 1. 纯几何体模型构建函数（零贴图、零外部文件）
    const mkChair = () => {
      const g = new T3.Group();
      box(.52, .06, .52, M.door, 0, .46, 0, g);
      box(.52, .56, .05, M.door, 0, .80, .235, g);
      for (const x of [-.22, .22]) {
        for (const z of [-.22, .22]) {
          box(.05, .45, .05, M.door, x, .225, z, g);
        }
      }
      return g;
    };

    // 无头空大衣：上窄下宽六棱台躯干 + 摆动细长袖子 + 领口极薄空心圆环 + 地面长影
    const mkCoat = (index, delay, homeX, homeZ) => {
      const root = new T3.Group();

      const bodyG = new T3.Group();
      root.add(bodyG);

      // 上窄下宽六棱台躯干
      const torso = new T3.Mesh(new T3.CylinderGeometry(.17, .38, 1.08, 6, 1, false), M.dark);
      torso.position.y = .72;
      torso.castShadow = true;
      torso.receiveShadow = true;
      bodyG.add(torso);

      // 胸前微斜翻领，强化大衣轮廓
      for (const s of [-1, 1]) {
        const lapel = box(.09, .24, .035, M.dim, s * .085, 1.11, .165, bodyG);
        lapel.rotation.z = -s * .28;
        lapel.rotation.y = s * .25;
      }

      // 领口极薄空心 TorusGeometry（里面空无一物）
      const collar = new T3.Mesh(new T3.TorusGeometry(.165, .022, 10, 24), M.dim);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.27;
      collar.castShadow = true;
      bodyG.add(collar);

      // 左右摆动细长袖子
      const mkSleeve = side => {
        const piv = new T3.Group();
        piv.position.set(side * .255, 1.16, 0);
        const arm = box(.095, .60, .105, M.dark, 0, -.28, 0, piv);
        arm.rotation.z = side * .12;
        const cuff = box(.108, .05, .118, M.dim, side * .035, -.57, 0, piv);
        cuff.rotation.z = side * .12;
        bodyG.add(piv);
        return piv;
      };
      const sleeveL = mkSleeve(-1);
      const sleeveR = mkSleeve(1);

      // 地面长影（独立在 root 下随位置贴地，随跳跃高度略缩）
      const sh = new T3.Mesh(new T3.CircleGeometry(.30, 20), shadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.scale.set(1.0, 2.45, 1.0);
      sh.position.set(-.18, .016, -.36);
      root.add(sh);

      // 脚下提示脉冲环（用于引导可点击戳碰）
      const hint = new T3.Mesh(new T3.RingGeometry(.42, .52, 24), hintRingMat);
      hint.rotation.x = -Math.PI / 2;
      hint.position.y = .024;
      root.add(hint);

      // 宽容点击射线体（不可见透明圆柱，便于电脑点击与手机触点命中）
      const hitMesh = new T3.Mesh(new T3.CylinderGeometry(.56, .56, 1.55, 10), hitProxyMat);
      hitMesh.position.y = .80;
      hitMesh.userData.coatIdx = index;
      root.add(hitMesh);

      root.position.set(homeX, 0, homeZ);
      W.add(root);
      track(root);

      return {
        index,
        delay,
        root,
        bodyG,
        sleeveL,
        sleeveR,
        sh,
        hitMesh,
        homeX,
        homeZ,
        x: homeX,
        y: 0,
        z: homeZ,
        ang: 0,
        phase: R() * 6.28,
        active: false,
        wakeT: 0,
        yieldT: 0,
        yieldCd: 0,
        yieldFace: 0,
        pokeT: 0,
        autoPlate: null, // 'L' | 'R' | null（超久防卡死时自动分工踩板）
        marchDoor: false
      };
    };

    // ---- 2. 搭建对称礼堂与可拉宽侧墙
    const totalLen = Z_SOUTH - Z_NORTH;
    const midZ = (Z_SOUTH + Z_NORTH) / 2;
    const fl = tile(K.tile(box(HX * 2 + .2, .12, totalLen + .4, M.floor, 0, -.06, midZ, W), HX * 2 + .2, totalLen + .4), HX * 2, totalLen);
    fl.castShadow = false;
    // 中央礼堂地毯带与对称细格线
    K.tile(box(2.8, .012, totalLen - .3, M.path, 0, .006, midZ, W), 2.8, totalLen - .3).castShadow = false;
    for (let x = -4.2; x <= 4.21; x += 1.4) {
      box(.022, .005, totalLen - .2, M.trim, x, .003, midZ, W).castShadow = false;
    }
    for (let z = Z_NORTH + 1.0; z < Z_SOUTH; z += 1.4) {
      box(HX * 2 - .2, .005, .022, M.trim, 0, .003, z, W).castShadow = false;
    }
    // 场外衬底平面
    const outPlane = new T3.Mesh(new T3.PlaneGeometry(110, 110), outMat);
    outPlane.rotation.x = -Math.PI / 2;
    outPlane.position.y = -.13;
    outPlane.receiveShadow = true;
    W.add(outPlane);
    track(outPlane);

    // 左右可拉宽侧墙（开场在 ±3.1 窄房，随后向外拉开至 ±HX）
    const sideWalls = [];
    for (const s of [-1, 1]) {
      const wg = new T3.Group();
      box(.20, WH, totalLen + .4, M.wall, s * .10, WH / 2, midZ, wg);
      box(.05, .12, totalLen, M.trim, -s * .02, .06, midZ, wg);
      wg.position.x = s * 3.1;
      W.add(wg);
      sideWalls.push({ g: wg, s });
    }
    // 南墙与北墙（北墙居中留红门门洞）
    box(HX * 2 + .4, WH, .20, M.wall, 0, WH / 2, Z_SOUTH + .10, W);
    box(HX * 2, .12, .05, M.trim, 0, .06, Z_SOUTH - .02, W);
    const dw = 1.30;
    const nw = HX - dw / 2;
    for (const s of [-1, 1]) {
      box(nw + .2, WH, .20, M.wall, s * (dw / 2 + nw / 2 + .1), WH / 2, Z_NORTH - .10, W);
      box(nw, .12, .05, M.trim, s * (dw / 2 + nw / 2), .06, Z_NORTH + .02, W);
    }

    // 门后出口白光台与尽头红门
    const exitPad = K.tile(box(4.6, .10, 3.8, M.path, 0, -.055, Z_NORTH - 1.9, W), 4.6, 3.8);
    exitPad.castShadow = false;
    const exitGlow = new T3.Mesh(new T3.PlaneGeometry(1.4, 2.4), M.lamp);
    exitGlow.position.set(0, 1.2, Z_NORTH - 1.3);
    W.add(exitGlow);
    const redDoor = door(1.15, 2.25, 'THE END');
    redDoor.position.set(0, 0, Z_NORTH - .02);
    W.add(redDoor);

    // 进场第一人称阶段的天花板与上部墙体（升至礼堂斜俯视时隐藏）
    const upper = [];
    const ceil = box(HX * 2 + .2, .10, totalLen + .4, M.panel, 0, 3.7, midZ, W);
    ceil.castShadow = false;
    upper.push(ceil);
    for (const [w_, d_, x_, z_] of [
      [HX * 2 + .4, .20, 0, Z_NORTH - .10],
      [HX * 2 + .4, .20, 0, Z_SOUTH + .10]
    ]) {
      const u = box(w_, 2.05, d_, M.wall, x_, WH + 1.025, z_, W);
      u.castShadow = false;
      upper.push(u);
    }

    // ---- 3. 左右双压板 + 连向双道矮闸门的导线 + 隔断护栏 + 两侧半高侧矮墙 + 双道矮闸门
    const mkPlate = (px, matObj) => {
      const g = new T3.Group();
      g.position.set(px, 0, PLATE_Z);
      // 外框底座
      box(PLATE_SZ + .18, .03, PLATE_SZ + .18, M.frame, 0, .015, 0, g).castShadow = false;
      // 可下沉方板
      const pad = box(PLATE_SZ, .085, PLATE_SZ, matObj, 0, .055, 0, g);
      pad.castShadow = false;
      // 四角定位细钉
      for (const sx of [-.66, .66]) {
        for (const sz of [-.66, .66]) {
          box(.08, .02, .08, M.dark, sx, .102, sz, g).castShadow = false;
        }
      }
      g.scale.setScalar(.01);
      W.add(g);
      track(g);
      return { g, pad, mat: matObj, down: false, sink: 0 };
    };
    const plateL = mkPlate(-PLATE_X, plateMatL);
    const plateR = mkPlate(PLATE_X, plateMatR);

    // 地面导线（左/右压板分别连接到两道闸门的立柱底部）
    const mkWire = (side, matObj) => {
      const wg = new T3.Group();
      const px = side * PLATE_X;
      const gx = side * (GATE_X - .06);
      const lenZ = Math.abs(Z_WALL - PLATE_Z);
      box(.09, .014, lenZ, matObj, px, .011, (PLATE_Z + Z_WALL) / 2, wg).castShadow = false;
      const lenX = Math.abs(px - gx) + .09;
      box(lenX, .014, .09, matObj, (px + gx) / 2, .011, Z_WALL, wg).castShadow = false;
      box(.09, .014, Math.abs(Z_GATE2 - Z_WALL), matObj, gx, .011, (Z_WALL + Z_GATE2) / 2, wg).castShadow = false;
      wg.visible = false;
      W.add(wg);
      track(wg);
      return wg;
    };
    const wireL = mkWire(-1, wireMatL);
    const wireR = mkWire(1, wireMatR);

    // 隔断结构容器（随礼堂拉宽一起浮起）
    const barrierG = new T3.Group();
    barrierG.position.y = -1.6;
    W.add(barrierG);

    // 中间两段实心护栏墙（x: ±1.62 .. ±3.88）+ 正门两侧短纵隔墙（把正门双闸和侧廊清晰分开）
    const midBarW = SIDE_X - GATE_X;
    for (const s of [-1, 1]) {
      box(midBarW, 1.38, .22, M.wall, s * (GATE_X + midBarW / 2), .69, Z_WALL, barrierG);
      box(midBarW + .04, .08, .28, M.trim, s * (GATE_X + midBarW / 2), 1.40, Z_WALL, barrierG);
      // 正门短纵隔墙（z = -2.4 .. -3.82）
      box(.18, 1.38, Math.abs(Z_GATE2 - Z_WALL) + .24, M.wall, s * (GATE_X + .05), .69, (Z_WALL + Z_GATE2) / 2 - .06, barrierG);
      box(.24, .08, Math.abs(Z_GATE2 - Z_WALL) + .28, M.trim, s * (GATE_X + .05), 1.40, (Z_WALL + Z_GATE2) / 2 - .06, barrierG);
    }

    // 两侧“无人看管的半高侧矮墙”（x: ±3.88 .. ±5.6，高 0.54m，一跳即过）
    const lowWallW = HX - SIDE_X;
    const lowWallGlows = [];
    for (const s of [-1, 1]) {
      const lx = s * (SIDE_X + lowWallW / 2);
      box(lowWallW, LOW_H, .22, M.wall, lx, LOW_H / 2, Z_WALL, barrierG);
      box(lowWallW + .02, .06, .28, M.trim, lx, LOW_H + .03, Z_WALL, barrierG);
      // 侧矮墙顶沿柔光提示条（光环让给大衣后点亮）
      const gl = box(lowWallW - .14, .045, .14, wallGlowMat, lx, LOW_H + .08, Z_WALL, barrierG);
      gl.castShadow = false;
      lowWallGlows.push(gl);
    }

    // 双道矮闸门（两根立柱 + 可升降横栏，复用 M.dark / M.door / M.frame）
    const mkGate = gz => {
      const g = new T3.Group();
      g.position.set(0, 0, gz);
      const span = GATE_X * 2 - .16;
      for (const s of [-1, 1]) {
        box(.16, 1.45, .16, M.dark, s * (GATE_X - .08), .725, 0, g);
        box(.22, .08, .22, M.frame, s * (GATE_X - .08), 1.48, 0, g);
      }
      const bar = new T3.Group();
      box(span, .15, .11, M.door, 0, 1.06, 0, bar);
      box(span, .10, .09, M.frame, 0, .54, 0, bar);
      for (let bx = -1.1; bx <= 1.11; bx += .55) {
        box(.06, .52, .06, M.dark, bx, .80, 0, bar);
      }
      g.add(bar);
      barrierG.add(g);
      return { g, bar, lift: 0 };
    };
    const gate1 = mkGate(Z_WALL);
    const gate2 = mkGate(Z_GATE2);

    // ---- 4. 椅子与四件不同延迟的无头空大衣
    // 开场中央披衣椅（大衣立起后移到南墙边靠墙停放，不挡礼堂中央）
    const mainChair = mkChair();
    mainChair.position.set(0, 0, -.35);
    mainChair.rotation.y = Math.PI;
    W.add(mainChair);

    // 墙角四把候场椅（对称排布）
    const cornerChairs = [
      [-4.92, 4.05, .52],
      [4.92, 4.05, -.52],
      [-4.92, 1.45, 1.25],
      [4.92, 1.45, -1.25]
    ].map(([cx, cz, ry]) => {
      const ch = mkChair();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = ry;
      ch.scale.setScalar(.01);
      W.add(ch);
      return ch;
    });

    // 四件空大衣：延迟 2.5s / 5.0s / 7.5s / 10.0s
    const coats = [
      mkCoat(0, 2.5, 0, -.35),
      mkCoat(1, 5.0, -4.92, 4.05),
      mkCoat(2, 7.5, 4.92, 4.05),
      mkCoat(3, 10.0, -4.92, 1.45)
    ];
    // 第一件开场时先“披挂”在中央椅背上（压低微倾），其余三件先伏在各自墙角椅背上
    coats[0].bodyG.scale.set(1.06, .56, 1.06);
    coats[0].bodyG.position.set(0, .38, .12);
    coats[0].bodyG.rotation.x = .26;
    for (let i = 1; i < coats.length; i++) {
      coats[i].root.visible = false;
      coats[i].bodyG.scale.set(1.04, .52, 1.04);
      coats[i].bodyG.position.set(0, .36, .08);
      coats[i].bodyG.rotation.x = .24;
    }

    // ---- 5. 主角俯视标记（白圆盘 + 深色轮廓 + 朝向小三角 + 地面底影）
    const playerG = new T3.Group();
    const playerSh = new T3.Mesh(new T3.CircleGeometry(.34, 24), shadowMat);
    playerSh.rotation.x = -Math.PI / 2;
    playerSh.position.y = .018;
    playerG.add(playerSh);

    const playerBody = new T3.Group();
    const pRim = new T3.Mesh(new T3.CircleGeometry(.28, 28), playerRimMat);
    pRim.rotation.x = -Math.PI / 2;
    pRim.position.y = .48;
    const pDot = new T3.Mesh(new T3.CircleGeometry(.22, 28), playerDotMat);
    pDot.rotation.x = -Math.PI / 2;
    pDot.position.y = .495;
    const pPost = new T3.Mesh(new T3.CylinderGeometry(.14, .21, .46, 16), M.white);
    pPost.position.y = .23;
    pPost.castShadow = true;
    const pConeGeo = new T3.ConeGeometry(.115, .28, 14);
    pConeGeo.rotateX(Math.PI / 2);
    const pCone = new T3.Mesh(pConeGeo, playerTipMat);
    pCone.position.set(0, .50, -.30);
    playerBody.add(pRim, pDot, pPost, pCone);
    playerG.add(playerBody);
    playerG.visible = false;
    playerG.position.set(me.p.x, 0, me.p.z);
    W.add(playerG);
    track(playerG);

    // ---- 6. 叙事聚光圆环（最初悬在主角头顶，点击空大衣后立刻跳到大衣领口上）
    const spotG = new T3.Group();
    const spotRing = new T3.Mesh(new T3.TorusGeometry(.42, .034, 12, 32), haloMat);
    spotRing.rotation.x = Math.PI / 2;
    spotRing.position.y = 1.62;
    const spotBeam = new T3.Mesh(new T3.ConeGeometry(.62, 2.15, 22, 1, true), beamMat);
    spotBeam.position.y = .72;
    spotG.add(spotRing, spotBeam);
    spotG.position.set(me.p.x, 0, me.p.z);
    spotG.visible = false;
    W.add(spotG);
    track(spotG);

    // 地面扩散涟漪（用于点击反馈、8 秒防闷脉冲与压板提示）
    const ripples = [];
    const spawnRipple = (x, z, hex = 0xf2c15a, maxSc = 2.6) => {
      const rm = new T3.MeshBasicMaterial({ color: hex, transparent: true, opacity: .72, depthWrite: false });
      const m = new T3.Mesh(new T3.RingGeometry(.22, .30, 26), rm);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, .026, z);
      W.add(m);
      ripples.push({ o: m, m: rm, t: 0, dur: .55, maxSc });
    };

    // ---- 7. 串行不抢断旁白队列（严格等上一句说完才播下一句）
    let alive = true;
    const said = {};
    const talkQ = [];
    let sayBusy = false;
    let lastBeatT = G.T;
    let lastSpeakEndT = G.T;
    const markBeat = () => { lastBeatT = G.T; };
    const talk = (id, gap = .28) => {
      if (!alive || said[id] || !X.L || !X.L[id]) return;
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
    };
    run(function* () {
      while (alive && G.stage === 'nc') {
        if (!talkQ.length || busy()) { yield 0; continue; }
        const [id, gap] = talkQ.shift();
        sayBusy = true;
        markBeat();
        yield* say(id, gap);
        sayBusy = false;
        markBeat();
      }
    });

    // ---- 8. 输入监听（电脑 WASD/空格/左键点大衣 + 手机左摇杆/跳/点大衣，绝不锁鼠标）
    const ray = new T3.Raycaster();
    const ndc = new V2();
    const projV = new V3();
    let phase = 'intro';
    let spotlightCoat = null; // null 表示主角戴着光环；否则指向某件空大衣对象
    let spotlightTransfer = null; // { x0, z0, t, dur }
    let hintBoostT = 0;
    let pokeCount = 0;
    let nc4SaidAt = -1;
    let lastActionT = G.T;
    let idleT = 0;
    let wallTries = 0;
    let wallUnlocked = false;
    let gatesOpen = false;
    let redOpen = false;
    let outcome = '';

    const pickCoatAt = (clientX, clientY, allowNearFallback) => {
      const rect = X.cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, X.cam);
      const activeMeshes = coats.filter(c => c.active).map(c => c.hitMesh);
      if (!activeMeshes.length) return null;

      // 优先 3D 射线直接命中宽容碰撞体
      const hits = ray.intersectObjects(activeMeshes, false);
      if (hits.length) {
        const idx = hits[0].object.userData.coatIdx;
        if (coats[idx] && coats[idx].active) return coats[idx];
      }

      // 次选屏幕投影距离容错（手机手指点击或快移点大衣更友好）
      let best = null, bestPx = 60;
      for (const c of coats) {
        if (!c.active) continue;
        projV.set(c.x, c.y + .78, c.z).project(X.cam);
        if (projV.z > 1) continue;
        const sx = rect.left + (projV.x * .5 + .5) * rect.width;
        const sy = rect.top + (-projV.y * .5 + .5) * rect.height;
        const dpx = Math.hypot(clientX - sx, clientY - sy);
        if (dpx < bestPx) { bestPx = dpx; best = c; }
      }
      if (best) return best;

      // 兜底：若允许近身戳碰，且主角身边 2.1m 内有激活大衣
      if (allowNearFallback) {
        let nearC = null, nd = 2.15;
        for (const c of coats) {
          if (!c.active) continue;
          const d = Math.hypot(c.x - me.p.x, c.z - me.p.z);
          if (d < nd) { nd = d; nearC = c; }
        }
        return nearC;
      }
      return null;
    };

    const pokeCoat = (c, quiet) => {
      if (!c || !c.active) return;
      pokeCount++;
      idleT = 0;
      lastActionT = G.T;
      markBeat();
      c.pokeT = .42;
      FX.pop();
      tone(640 + c.index * 55, .24, .09, 'triangle', 860 + c.index * 55);
      spawnRipple(c.x, c.z, 0xf2c15a, 2.8);

      // 叙事聚光圆环立刻跳到大衣领口上
      spotlightTransfer = { x0: spotG.position.x, z0: spotG.position.z, t: 0, dur: .34 };
      spotlightCoat = c;
      wallUnlocked = true;
      if (nc4SaidAt < 0) nc4SaidAt = G.T;
      if (!quiet) talk('nc4', .25);
    };

    const guard = () => {
      if (!alive || G.stage !== 'nc') { cleanup(); return false; }
      return true;
    };
    let lastTouchPokeT = -9;
    const onMouseDown = e => {
      if (!guard() || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      // 拦截画布左键，阻止 game.js 调用 requestPointerLock
      if (e.target === X.cv) {
        e.stopImmediatePropagation();
        if (G.T - lastTouchPokeT < .5) return;
        if (phase === 'play' || phase === 'exit') {
          const hitC = pickCoatAt(e.clientX, e.clientY, true);
          if (hitC) pokeCoat(hitC);
          else {
            // 点到空地时给最近大衣闪一下可点提示环，不锁鼠标
            hintBoostT = 1.1;
          }
        }
      }
    };
    const onMouseUp = e => {
      if (!guard() || e.button !== 0) return;
      if (e.target === X.cv) e.stopImmediatePropagation();
    };

    const touchRec = Object.create(null);
    const onTouchStart = e => {
      if (!guard()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        touchRec[t.identifier] = {
          x: t.clientX,
          y: t.clientY,
          t: performance.now(),
          left: t.clientX < window.innerWidth * .42
        };
      }
    };
    const onTouchEnd = e => {
      if (!guard()) return;
      for (const t of e.changedTouches) {
        const q = touchRec[t.identifier];
        delete touchRec[t.identifier];
        if (!q || (phase !== 'play' && phase !== 'exit')) continue;
        const dtMs = performance.now() - q.t;
        const moved = Math.hypot(t.clientX - q.x, t.clientY - q.y);
        if (dtMs < 260 && moved < 16) {
          // 优先检查是否直接点中屏幕上的空大衣
          const direct = pickCoatAt(t.clientX, t.clientY, false);
          if (direct) {
            lastTouchPokeT = G.T;
            pokeCoat(direct);
            // 若右半屏精准点中大衣，阻止本次轻点误触发跳跃
            if (!q.left && e.target === X.cv) e.stopImmediatePropagation();
          } else if (!q.left) {
            // 右半屏轻点空白处：正常交由 game.js 触发跳跃；若紧贴大衣(<1.5m)同时顺手戳碰它
            const nearC = pickCoatAt(t.clientX, t.clientY, true);
            if (nearC && Math.hypot(nearC.x - me.p.x, nearC.z - me.p.z) < 1.55) {
              lastTouchPokeT = G.T;
              pokeCoat(nearC);
            }
          }
        }
      }
    };

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      talkQ.length = 0;
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('mouseup', onMouseUp, true);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      X.lens(null);
      X.clamp(null);
      X.floor(() => 0);
      G.tick = null;
      me.look = null;
      me.eye = 1.62;
      me.roll = 0;
      me.yaw = 0;
      me.pitch = 0;
      me.g = 15;
      me.jv = 4.6;
      for (const rp of ripples) {
        if (rp.o.parent) rp.o.parent.remove(rp.o);
        if (rp.o.geometry) rp.o.geometry.dispose();
        if (rp.m) { try { rp.m.dispose(); } catch (e) {} }
      }
      ripples.length = 0;
      for (const o of ownObjs) {
        if (o.parent) o.parent.remove(o);
      }
      ownObjs.length = 0;
      for (const m of ownMats) {
        try { m.dispose(); } catch (e) {}
      }
      ownMats.length = 0;
    };

    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mouseup', onMouseUp, true);
    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);

    try {
      // ---- 9. 开场演出：空大衣自己立起 -> 房间向两侧拉宽成对称礼堂 -> 升起双压板与矮闸门 -> 镜头平滑升至礼堂斜俯视
      const fEl = $('#fade');
      const bgCol = (fEl && fEl.style.background) || '#efece6';
      fade(0, .55, bgCol);
      markBeat();
      yield .35;

      // 空大衣从椅背上自己直立起来
      FX.creak();
      yield tween(.85, k => {
        const e = ease(k);
        coats[0].bodyG.scale.set(lerp(1.06, 1, e), lerp(.56, 1, e), lerp(1.06, 1, e));
        coats[0].bodyG.position.set(0, lerp(.38, 0, e), lerp(.12, 0, e));
        coats[0].bodyG.rotation.x = lerp(.26, 0, e);
      });
      FX.pop();
      markBeat();

      // 房间左右侧墙拉宽成礼堂，压板与双道矮闸门浮现，空椅滑至南墙边，墙角候场椅弹出
      FX.rise();
      tween(1.05, k => {
        const e = ease(k);
        for (const w of sideWalls) w.g.position.x = w.s * lerp(3.1, HX, e);
        barrierG.position.y = lerp(-1.6, 0, e);
        mainChair.position.z = lerp(-.35, 4.18, e);
      });
      tween(.65, k => {
        const s = Math.max(.01, k);
        plateL.g.scale.setScalar(s);
        plateR.g.scale.setScalar(s);
        for (const ch of cornerChairs) ch.scale.setScalar(s);
      }, X.back);
      wireL.visible = true;
      wireR.visible = true;
      for (let i = 1; i < coats.length; i++) coats[i].root.visible = true;

      talk('nc1', .3);

      // 镜头平滑升至对称礼堂斜俯视（兼容横屏电脑与竖屏手机）
      const A0 = X.cam.position.clone();
      const Q0 = X.cam.quaternion.clone();
      const ob = new T3.PerspectiveCamera();
      let camK = 0;
      let camPanZ = 0;
      const updateCam = () => {
        const asp = Math.max(.44, X.cam.aspect || 1);
        const f = Math.max(1, .80 / asp);
        ob.position.set(0, 12.6 * f, (7.4 + camPanZ * .45) * f);
        ob.lookAt(0, .25, -1.05 + camPanZ * .55);
      };
      X.lens(() => {
        updateCam();
        X.cam.position.lerpVectors(A0, ob.position, camK);
        X.cam.quaternion.slerpQuaternions(Q0, ob.quaternion, camK);
      });
      for (const u of upper) u.visible = false;
      playerG.visible = true;
      spotG.visible = true;
      yield tween(1.25, k => { camK = ease(k); });
      markBeat();

      // ---- 10. 历史轨迹队列与激活控制
      const playStartT = G.T;
      let playTime = 0;
      const hist = [];
      // 预先填充 12 秒静止初始历史，避免采样越界
      for (let i = 120; i >= 0; i--) {
        hist.push({ t: -i * .1, x: me.p.x, y: 0, z: me.p.z, ang: Math.PI, sp: 0 });
      }
      const sampleHist = targetT => {
        if (targetT <= hist[0].t) return hist[0];
        const last = hist[hist.length - 1];
        if (targetT >= last.t) return last;
        let lo = 0, hi = hist.length - 1;
        while (lo + 1 < hi) {
          const mid = (lo + hi) >> 1;
          if (hist[mid].t <= targetT) lo = mid;
          else hi = mid;
        }
        const a = hist[lo], b = hist[hi], dt_ = b.t - a.t || 1e-4;
        const u = clamp((targetT - a.t) / dt_, 0, 1);
        return {
          x: lerp(a.x, b.x, u),
          y: lerp(a.y, b.y, u),
          z: lerp(a.z, b.z, u),
          ang: a.ang + angDiff(b.ang, a.ang) * u,
          sp: lerp(a.sp, b.sp, u)
        };
      };

      const wakeCoat = c => {
        if (c.active) return;
        c.active = true;
        c.wakeT = 0;
        FX.creak();
        FX.pop();
        spawnRipple(c.homeX, c.homeZ, 0xd98a2b, 2.2);
        markBeat();
        tween(.55, k => {
          const e = ease(k);
          c.bodyG.scale.set(lerp(1.04, 1, e), lerp(.52, 1, e), lerp(1.04, 1, e));
          c.bodyG.position.set(0, lerp(.36, 0, e), lerp(.08, 0, e));
          c.bodyG.rotation.x = lerp(.24, 0, e);
        });
      };
      // 第一件大衣直接启动，平滑衔接到主角 2.5s 滞后轨迹
      coats[0].active = true;
      coats[0].wakeT = 0;

      // 打开双道矮闸门与红门
      const openGatesAndDoor = why => {
        if (gatesOpen) return;
        gatesOpen = true;
        if (!outcome) outcome = why;
        markBeat();
        FX.creak();
        FX.ding();
        me.shake = Math.max(me.shake, .05);
        tween(.95, k => {
          const e = ease(k);
          gate1.lift = e;
          gate2.lift = e;
          gate1.bar.position.y = e * 2.25;
          gate2.bar.position.y = e * 2.25;
        });
        if (!redOpen) {
          redOpen = true;
          redDoor.open(1.85, 1.0);
        }
      };

      const openRedOnly = why => {
        if (!outcome) outcome = why;
        if (!redOpen) {
          redOpen = true;
          FX.ding();
          redDoor.open(1.85, .95);
        }
        // 同时让双闸升起，使戴着光环的大衣也能昂首走正门
        openGatesAndDoor(why);
      };

      // ---- 11. 场地碰撞约束（严防卡死，清晰区分双闸正门、实心护栏与半高侧矮墙）
      let prevPlayerZ = me.p.z;
      let lastWallBumpT = -9;
      const chairObs = [
        [0, 4.18],
        [-4.92, 4.05],
        [4.92, 4.05],
        [-4.92, 1.45],
        [4.92, 1.45]
      ];

      X.clamp(p => {
        // 外墙边界（红门开启且对准门洞时允许穿出红门）
        const inRed = redOpen && Math.abs(p.x) < .72;
        p.x = clamp(p.x, -HX + .34, HX - .34);
        p.z = clamp(p.z, inRed ? Z_NORTH - 2.4 : Z_NORTH + .36, Z_SOUTH - .34);

        // 角落椅子轻量圆形推离
        for (const [cx, cz] of chairObs) {
          const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
          if (d < .56 && d > .001) {
            p.x = cx + dx / d * .56;
            p.z = cz + dz / d * .56;
          }
        }

        // 正门双闸两侧短纵隔墙（x = ±GATE_X, z ∈ [Z_GATE2 - .22, Z_WALL + .14]）
        if (p.z < Z_WALL + .16 && p.z > Z_GATE2 - .28) {
          for (const s of [-1, 1]) {
            const wx = s * (GATE_X + .05);
            const dx = p.x - wx;
            if (Math.abs(dx) < .38) {
              p.x = wx + (dx >= 0 ? .38 : -.38);
            }
          }
        }

        // 横贯隔断线 z = Z_WALL（-2.4）：中间闸门 / 护栏 / 两侧半高侧矮墙
        const inBand = p.z < Z_WALL + .34 && p.z > Z_WALL - .34;
        if (inBand) {
          const ax = Math.abs(p.x);
          if (ax < GATE_X - .10) {
            // 中央正门双闸
            if (!gatesOpen) {
              p.z = prevPlayerZ >= Z_WALL ? Z_WALL + .34 : Z_WALL - .34;
            }
          } else if (ax < SIDE_X) {
            // 护栏实心段
            p.z = prevPlayerZ >= Z_WALL ? Z_WALL + .34 : Z_WALL - .34;
          } else {
            // 两侧半高侧矮墙（|x| >= SIDE_X）
            const canVault = !!(spotlightCoat || gatesOpen || wallUnlocked);
            if (canVault && me.p.y >= .26) {
              // 空中跨过矮墙：顺势轻轻帮推落到另一侧，防止落地卡墙里
              if (prevPlayerZ >= Z_WALL && p.z < Z_WALL + .10) p.z = Z_WALL - .38;
            } else {
              // 未起跳，或光环还在主角头上时试图翻墙
              if (!canVault && me.p.y >= .26 && prevPlayerZ >= Z_WALL && G.T - lastWallBumpT > .8) {
                lastWallBumpT = G.T;
                wallTries++;
                FX.bump();
                hintBoostT = 1.8;
                // 连续坚持翻 3 次或久玩后，直接把光环自动让给最近的大衣以解锁侧矮墙
                if (wallTries >= 3 || playTime > 34) {
                  const activeCoats = coats.filter(c => c.active);
                  if (activeCoats.length) pokeCoat(activeCoats[0], true);
                } else {
                  const firstA = coats.find(c => c.active);
                  if (firstA) spawnRipple(firstA.x, firstA.z, 0xe8b54c, 2.5);
                }
              }
              p.z = prevPlayerZ >= Z_WALL ? Z_WALL + .34 : Z_WALL - .34;
            }
          }
        }

        // 第二道矮闸门（z = Z_GATE2，仅拦中央正门）
        if (!gatesOpen && Math.abs(p.x) < GATE_X + .06 && p.z < Z_GATE2 + .32 && p.z > Z_GATE2 - .32) {
          p.z = prevPlayerZ >= Z_GATE2 ? Z_GATE2 + .32 : Z_GATE2 - .32;
        }

        prevPlayerZ = p.z;
        return null;
      });

      // 消费开场残留跳键，正式开启游玩控制
      X.jump();
      me.on = true;
      phase = 'play';

      // ---- 12. 核心游戏循环
      let tPrev = G.T;
      let moveTime = 0;
      let bothHoldT = 0;
      let playerHeading = Math.PI;
      let playerTouchedL = false;
      let playerTouchedR = false;
      let coatMatchedSaid = false;
      let threeWrightsSaid = false;
      let politeSaid = false;
      let autoAssignStarted = false;
      let exitPromptT = -1;
      let lastPlateSoundL = false;
      let lastPlateSoundR = false;
      let mergeTriggered = false;

      const tryFiller = () => {
        if (busy() || sayBusy || talkQ.length) return;
        const silentT = G.T - lastSpeakEndT;
        if (silentT < 7.5) return;
        // 条件触发（batch5）
        if (!said.nc13 && coats[3].active && !gatesOpen) { talk('nc13', .25); return; }
        if (!said.nc11 && ((spotlightCoat !== null && !gatesOpen && nc4SaidAt >= 0 && G.T - nc4SaidAt >= 10) || pokeCount >= 3)) { talk('nc11', .25); return; }
        if (!said.nc10 && !playerTouchedL && !playerTouchedR && moveTime >= 6 && playTime >= 10) { talk('nc10', .25); return; }
        if (!said.nc12 && !gatesOpen && (playerTouchedL || playerTouchedR) && bothHoldT === 0) { talk('nc12', .25); return; }
        // 8 秒冷场兜底：距上一句说完超 7.5 秒且无人说话，按最不违和顺序补一句
        const order = (coats[3].active && !gatesOpen)
          ? ['nc13', 'nc12', 'nc11', 'nc10']
          : (spotlightCoat !== null && !gatesOpen)
            ? ['nc11', 'nc12', 'nc13', 'nc10']
            : ((playerTouchedL || playerTouchedR) && !gatesOpen)
              ? ['nc12', 'nc13', 'nc11', 'nc10']
              : ['nc10', 'nc12', 'nc13', 'nc11'];
        const true_ = { nc10: !playerTouchedL && !playerTouchedR && moveTime >= 6, nc11: spotlightCoat !== null, nc12: (playerTouchedL || playerTouchedR) && !gatesOpen, nc13: coats[3].active };
        for (const id of order) {
          if (!true_[id]) continue;
          if (!said[id]) { talk(id, .25); return; }
        }
      };

      const onPlate = (x, y, z, side) => {
        if (y > .38) return false;
        const px = side * PLATE_X;
        return Math.abs(x - px) < PLATE_SZ * .56 && Math.abs(z - PLATE_Z) < PLATE_SZ * .56;
      };

      const updatePlateVisual = (pl, wireMat, down, dt) => {
        pl.down = down;
        const targetSink = down ? 1 : 0;
        pl.sink = lerp(pl.sink, targetSink, Math.min(1, dt * 14));
        pl.pad.position.y = lerp(.055, .012, pl.sink);
        pl.mat.color.setHex(down ? 0xd98a2b : 0x9b988f);
        pl.mat.emissiveIntensity = down ? .42 : 0;
        wireMat.color.setHex(down ? 0xe0a243 : 0x8f8b83);
        wireMat.emissiveIntensity = down ? .38 : 0;
      };

      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = Math.min(.05, Math.max(0, G.T - tPrev));
        tPrev = G.T;
        if (dt <= 0) continue;
        if (busy()) lastSpeakEndT = G.T;

        playTime = G.T - playStartT;
        // 礼堂斜俯视保持固定正北朝向，确保 WASD/方向键/手机左摇杆永远严格对应屏幕上下左右
        me.yaw = 0;
        me.pitch = 0;

        // 统计主角水平速度与发呆计时
        const hSp = Math.hypot(me.v.x, me.v.z);
        const moving = hSp > .25 || me.p.y > .08;
        if (moving) {
          moveTime += dt;
          idleT = 0;
          lastActionT = G.T;
          if (hSp > .25) {
            const wantA = Math.atan2(me.v.x, me.v.z);
            playerHeading += angDiff(wantA, playerHeading) * Math.min(1, dt * 14);
          }
        } else {
          idleT += dt;
        }

        // 更新主角俯视标记与底影
        playerG.position.set(me.p.x, 0, me.p.z);
        playerBody.position.y = me.p.y;
        const shScale = clamp(1 - me.p.y * .45, .45, 1);
        playerSh.scale.setScalar(shScale);
        pCone.position.set(Math.sin(playerHeading) * .30, .50, Math.cos(playerHeading) * .30);
        pCone.rotation.y = playerHeading;

        // 记录主角历史轨迹
        hist.push({ t: playTime, x: me.p.x, y: me.p.y, z: me.p.z, ang: playerHeading, sp: hSp });
        while (hist.length > 16 && playTime - hist[0].t > 15.5) hist.shift();

        // 依次唤醒第 2、3、4 件不同延迟的空大衣（每徘徊约 15 秒补醒，最多 4 件）
        if (!coats[1].active && (moveTime > 5.0 || playTime > 9.0)) wakeCoat(coats[1]);
        if (!coats[2].active && (moveTime > 10.5 || playTime > 17.5)) {
          wakeCoat(coats[2]);
          if (!threeWrightsSaid) {
            threeWrightsSaid = true;
            talk('nc5', .3);
          }
        }
        if (!coats[3].active && playTime > 31.0) wakeCoat(coats[3]);

        // 48 秒仍未破局：自动派两件大衣分工踩住左右压板，确保 75 秒内必脱身
        if (!gatesOpen && !autoAssignStarted && playTime > 48.0) {
          autoAssignStarted = true;
          if (!coats[1].active) wakeCoat(coats[1]);
          coats[0].autoPlate = 'L';
          coats[1].autoPlate = 'R';
          markBeat();
        }

        // 发呆超 12 秒 -> nc3；发呆超 20 秒 -> 第一件大衣与主角重叠站定，旁白直接升双闸放行
        if (!gatesOpen && idleT > 12.0) talk('nc3', .3);
        if (!gatesOpen && !mergeTriggered && idleT > 20.0) {
          mergeTriggered = true;
          spawnRipple(me.p.x, me.p.z, 0xf2c15a, 3.2);
          openGatesAndDoor('merge');
        }

        // 检测大衣之间在旧路线交点碰头 -> 停步彼此礼貌谦让（触发 nc6）
        const activeList = coats.filter(c => c.active && !c.marchDoor && !c.autoPlate);
        for (let i = 0; i < activeList.length; i++) {
          for (let j = i + 1; j < activeList.length; j++) {
            const a = activeList[i], b = activeList[j];
            if (a.wakeT < .9 || b.wakeT < .9) continue;
            if (a.yieldT > 0 || b.yieldT > 0 || a.yieldCd > 0 || b.yieldCd > 0) continue;
            const d = Math.hypot(a.x - b.x, a.z - b.z);
            const angBetween = Math.abs(angDiff(a.ang, b.ang));
            // 靠近且并非完全静止贴在一起时触发礼貌谦让
            if (d < .84 && d > .06 && (angBetween > .55 || !politeSaid)) {
              a.yieldT = 1.55;
              b.yieldT = 1.55;
              a.yieldCd = 6.2;
              b.yieldCd = 6.2;
              a.yieldFace = Math.atan2(b.x - a.x, b.z - a.z);
              b.yieldFace = Math.atan2(a.x - b.x, a.z - b.z);
              FX.tick();
              markBeat();
              if (!politeSaid) {
                politeSaid = true;
                talk('nc6', .3);
              }
            }
          }
        }

        // 步进每件空大衣的位置与肢体动作
        for (const c of coats) {
          if (!c.active) continue;
          c.wakeT = Math.min(1, c.wakeT + dt * 1.15);
          if (c.yieldCd > 0) c.yieldCd = Math.max(0, c.yieldCd - dt);
          if (c.pokeT > 0) c.pokeT = Math.max(0, c.pokeT - dt);

          let tx = c.x, ty = 0, tz = c.z, tang = c.ang, movingSp = 0;

          if (c.marchDoor) {
            // 戴着主角光环的大衣昂首挺胸先对准正门过道，再直穿双闸奔向红门
            let gx = 0, gz = Z_NORTH - .6;
            if (c.z > Z_WALL + .2 && Math.abs(c.x) > 1.1) {
              gx = 0;
              gz = Z_WALL + 1.0;
            } else if (c.z <= Z_WALL + .2 && c.z > Z_GATE2 - .35 && Math.abs(c.x) > GATE_X - .3) {
              gx = Math.sign(c.x) * 4.55;
              gz = Z_GATE2 - .95;
            }
            const dx = gx - c.x, dz = gz - c.z, dd = Math.hypot(dx, dz);
            if (dd > .12) {
              const step = Math.min(dd, 2.85 * dt);
              tx = c.x + dx / dd * step;
              tz = c.z + dz / dd * step;
              tang = Math.atan2(dx, dz);
              movingSp = 2.85;
            }
          } else if (c.autoPlate) {
            // 48 秒防卡死分工：径直走去踩实指定压板
            const gx = c.autoPlate === 'L' ? -PLATE_X : PLATE_X;
            const gz = PLATE_Z;
            const dx = gx - c.x, dz = gz - c.z, dd = Math.hypot(dx, dz);
            if (dd > .12) {
              const step = Math.min(dd, 3.1 * dt);
              tx = c.x + dx / dd * step;
              tz = c.z + dz / dd * step;
              tang = Math.atan2(dx, dz);
              movingSp = 3.1;
            }
          } else if (c.yieldT > 0) {
            // 交叉谦让：停步微鞠躬、单袖摊出“您先请”
            c.yieldT = Math.max(0, c.yieldT - dt);
            tang = c.yieldFace;
            movingSp = 0;
          } else {
            // 常规模式：按固定滞后秒数精准复刻主角轨迹与起跳
            const sp = sampleHist(playTime - c.delay);
            let wantX = sp.x, wantY = sp.y, wantZ = sp.z;
            // 发呆超 10 秒时，第一件大衣缓缓与主角中心重合
            if (c.index === 0 && idleT > 10.0) {
              const mK = clamp((idleT - 10.0) / 4.0, 0, 1);
              wantX = lerp(wantX, me.p.x, mK);
              wantZ = lerp(wantZ, me.p.z, mK);
            }
            const blend = c.wakeT < 1 ? Math.min(1, dt * 4.5) : Math.min(1, dt * 16);
            tx = lerp(c.x, wantX, blend);
            ty = lerp(c.y, wantY, Math.min(1, dt * 16));
            tz = lerp(c.z, wantZ, blend);
            const mv = Math.hypot(tx - c.x, tz - c.z);
            movingSp = mv / dt;
            tang = mv > .005 ? Math.atan2(tx - c.x, tz - c.z) : sp.ang;
          }

          c.x = tx;
          c.y = ty;
          c.z = tz;
          c.ang += angDiff(tang, c.ang) * Math.min(1, dt * 12);

          c.root.position.set(c.x, 0, c.z);
          c.root.rotation.y = c.ang;
          c.bodyG.position.y = c.y + (movingSp > .35 && c.y < .05 ? Math.abs(Math.sin(c.phase)) * .065 : 0);
          c.sh.scale.set(clamp(1 - c.y * .4, .5, 1), clamp(2.45 - c.y * .8, 1.1, 2.45), 1);

          // 袖子摆动 / 谦让手势 / 被戳晃动
          if (c.yieldT > 0) {
            const bow = Math.sin(clamp(c.yieldT / 1.55, 0, 1) * Math.PI);
            c.bodyG.rotation.x = .16 * bow;
            c.bodyG.rotation.z = 0;
            c.sleeveL.rotation.x = -.15;
            c.sleeveR.rotation.x = -.95 * bow;
            c.sleeveR.rotation.z = -.32 * bow;
          } else {
            const stride = clamp(movingSp / 2.6, 0, 1.3);
            c.phase += dt * (4.2 + stride * 7.5);
            const swing = Math.sin(c.phase) * .56 * stride;
            c.sleeveL.rotation.x = c.y > .12 ? -.55 : swing;
            c.sleeveR.rotation.x = c.y > .12 ? -.55 : -swing;
            c.sleeveL.rotation.z = c.y > .12 ? .24 : 0;
            c.sleeveR.rotation.z = c.y > .12 ? -.24 : 0;
            c.bodyG.rotation.x = 0;
            c.bodyG.rotation.z = (c.pokeT > 0 ? Math.sin(c.pokeT * 36) * .16 : 0) + Math.sin(c.phase) * .05 * stride;
          }
        }

        // 更新左右压板状态（主角或任意激活大衣压上皆有效）
        const pOnL = onPlate(me.p.x, me.p.y, me.p.z, -1);
        const pOnR = onPlate(me.p.x, me.p.y, me.p.z, 1);
        if (pOnL) playerTouchedL = true;
        if (pOnR) playerTouchedR = true;

        let coatOnL = false, coatOnR = false;
        for (const c of coats) {
          if (!c.active) continue;
          if (onPlate(c.x, c.y, c.z, -1)) coatOnL = true;
          if (onPlate(c.x, c.y, c.z, 1)) coatOnR = true;
        }

        const downL = pOnL || coatOnL;
        const downR = pOnR || coatOnR;
        updatePlateVisual(plateL, wireMatL, downL, dt);
        updatePlateVisual(plateR, wireMatR, downR, dt);

        if (downL !== lastPlateSoundL) {
          lastPlateSoundL = downL;
          FX.tick();
          if (downL) {
            tone(510, .14, .06);
            markBeat();
            if (coatOnL && playerTouchedL && !coatMatchedSaid) {
              coatMatchedSaid = true;
              talk('nc2', .25);
            }
          }
        }
        if (downR !== lastPlateSoundR) {
          lastPlateSoundR = downR;
          FX.tick();
          if (downR) {
            tone(610, .14, .06);
            markBeat();
            if (coatOnR && playerTouchedR && !coatMatchedSaid) {
              coatMatchedSaid = true;
              talk('nc2', .25);
            }
          }
        }

        // 双压板同时压实 -> 双道矮闸门升起、红门弹开（触发 nc7）
        if (!gatesOpen) {
          if (downL && downR) {
            bothHoldT += dt;
            if (bothHoldT >= .14) {
              openGatesAndDoor('plates');
              talk('nc7', .25);
              if (spotlightCoat) spotlightCoat.marchDoor = true;
            }
          } else {
            bothHoldT = Math.max(0, bothHoldT - dt * 2);
          }
        }

        // 检测玩家翻过侧矮墙绕到北侧（路线二：趁旁白夸大衣，真玩家翻侧矮墙绕进红门）
        if (me.p.z < Z_WALL - .25 && Math.abs(me.p.x) >= SIDE_X - .35 && !redOpen) {
          openRedOnly('wall');
          const starCoat = spotlightCoat || coats.find(c => c.active);
          if (starCoat) {
            spotlightCoat = starCoat;
            starCoat.marchDoor = true;
          }
        }

        // 更新头顶叙事聚光圆环位置与旋转呼吸
        const targetX = spotlightCoat ? spotlightCoat.x : me.p.x;
        const targetY = spotlightCoat ? spotlightCoat.y : me.p.y;
        const targetZ = spotlightCoat ? spotlightCoat.z : me.p.z;
        if (spotlightTransfer) {
          spotlightTransfer.t += dt;
          const u = clamp(spotlightTransfer.t / spotlightTransfer.dur, 0, 1);
          const eu = ease(u);
          spotG.position.set(
            lerp(spotlightTransfer.x0, targetX, eu),
            Math.sin(u * Math.PI) * .95 + targetY,
            lerp(spotlightTransfer.z0, targetZ, eu)
          );
          if (u >= 1) spotlightTransfer = null;
        } else {
          spotG.position.set(targetX, targetY, targetZ);
        }
        spotRing.scale.setScalar(1 + Math.sin(G.T * 3.6) * .06);
        spotBeam.rotation.y += dt * .8;

        // 侧矮墙提示光带（把光环让给大衣后点亮）与大衣脚下提示环
        const wantWallGlow = (spotlightCoat || wallUnlocked) && !gatesOpen ? (.42 + .28 * Math.sin(G.T * 4.2)) : 0;
        wallGlowMat.opacity = lerp(wallGlowMat.opacity, wantWallGlow, Math.min(1, dt * 6));

        if (hintBoostT > 0) hintBoostT = Math.max(0, hintBoostT - dt);
        const wantHint = hintBoostT > 0 ? .65 * Math.abs(Math.sin(G.T * 9)) : 0;
        hintRingMat.opacity = lerp(hintRingMat.opacity, wantHint, Math.min(1, dt * 10));

        // 镜头随主角靠近红门轻轻北推，看清红门与正门过道
        const targetPan = clamp((me.p.z - 1.0) * -.22, -.2, 1.35);
        camPanZ = lerp(camPanZ, targetPan, Math.min(1, dt * 3.5));

        // 推进地面扩散涟漪
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.t += dt;
          const u = clamp(rp.t / rp.dur, 0, 1);
          rp.o.scale.setScalar(1 + u * rp.maxSc);
          rp.m.opacity = .72 * (1 - u);
          if (u >= 1) {
            W.remove(rp.o);
            rp.o.geometry.dispose();
            rp.m.dispose();
            ripples.splice(i, 1);
          }
        }

        // 每 8 秒之内确保必有旁白或画面变化（5.6 秒保底脉冲）
        if (G.T - lastBeatT > 5.6 && !busy()) {
          markBeat();
          FX.tick();
          if (!gatesOpen) {
            spawnRipple(-PLATE_X, PLATE_Z, 0xe8b54c, 2.2);
            spawnRipple(PLATE_X, PLATE_Z, 0xe8b54c, 2.2);
            const firstActive = coats.find(c => c.active);
            if (firstActive && !spotlightCoat) {
              hintBoostT = 1.2;
              spawnRipple(firstActive.x, firstActive.z, 0xf2c15a, 2.0);
            }
          } else {
            spawnRipple(0, Z_NORTH + .5, 0xf2c15a, 2.5);
          }
        }

        // 闸门与红门敞开后的出门引导（绝不卡死在门前）
        if (redOpen) {
          if (exitPromptT < 0) {
            exitPromptT = G.T;
            phase = 'exit';
            const leader = spotlightCoat || coats.find(c => c.active);
            if (leader) leader.marchDoor = true;
          }
          // 若开启红门后玩家 5.5 秒仍原地不动，或总耗时超 58 秒，按无碰撞路点温和滑步送进红门
          if ((G.T - exitPromptT > 5.5 && idleT > 2.2) || G.T - exitPromptT > 12 || playTime > 58.0) {
            let gx = 0, gz = Z_NORTH - 1.0;
            if (me.p.z > Z_WALL + .2 && Math.abs(me.p.x) > 1.1) {
              gx = 0;
              gz = Z_WALL + 1.0;
            } else if (me.p.z <= Z_WALL + .2 && me.p.z > Z_GATE2 - .35 && Math.abs(me.p.x) > GATE_X - .25) {
              gx = Math.sign(me.p.x) * 4.55;
              gz = Z_GATE2 - .95;
            }
            const dx = gx - me.p.x, dz = gz - me.p.z, dd = Math.hypot(dx, dz) || 1;
            me.p.x += dx / dd * (G.T - exitPromptT > 12 ? 8 : 2.9) * dt;
            me.p.z += dz / dd * (G.T - exitPromptT > 12 ? 8 : 2.9) * dt;
          }
          // 大衣先跨出门槛时补发 nc8
          const anyOut = coats.some(c => c.active && c.z < Z_NORTH + .4);
          if (anyOut) talk('nc8', .25);
        }

        // 补句与 8 秒冷场兜底（放在主线台词判定之后，绝不抢主线）
        tryFiller();

        // 跨出红门或到达安全总时长上限（66 秒）结束循环
        if ((redOpen && me.p.z < Z_NORTH - .25) || playTime > 66.0) {
          break;
        }
      }

      if (!alive) return;
      me.on = false;

      // 等待当前正在说的一句旁白自然播完（不抢断，总时长严守 75 秒以内）
      const waitT0 = G.T;
      while (alive && busy() && G.T - waitT0 < 10) {
        yield 0;
      }

      // 写回 G.L 记忆供主走廊与后续章节读取（空衣代步 + 旁白盲区 5 秒）
      L.ncDone = 1;
      L.ncProxy = 1;
      L.ncBlind = 5;
      L.ncEnd = outcome || (spotlightCoat ? 'wall' : 'plates');

      yield fade(1, .45, '#efece6');
      cleanup();
      yield* home('nc9');
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
};

/*
我自己觉得最可能出错的三处：
1. 两侧半高侧矮墙的跨墙碰撞与跳起落点衔接：X.clamp 依赖 me.p.y >= 0.26 判断玩家正在空中翻越 z = -2.4 的侧矮墙，并在进入墙带时用 prevPlayerZ 与轻推位置把玩家送过墙沿；如果玩家贴着矮墙斜角起跳、刚好在墙顶正上方高度跌破 0.26，可能出现被弹回南侧需要多跳一次的手感抖动，或从北侧折返时与正门短纵隔墙转角轻微蹭边。
2. 手机右半屏轻点在“戳碰空大衣”与“跳跃”之间的区分：捕获阶段 touchend 会优先按射线与 60px 屏幕投影容错判断是否点中空大衣，命中时调用 stopImmediatePropagation() 阻止 game.js 的原生轻点起跳；在礼堂斜俯视下如果玩家贴着大衣想往侧矮墙起跳，而点击落点恰好落进大衣的 60px 投影圈内，可能会被判成戳大衣而吞掉那次跳跃。
3. 触发条件与后续“空衣代步 / 旁白盲区”效果的跨模块耦合：本文件只写 play_nc.js 且不改 chapters.js、loose.js 与 game.js，when(L) 依赖宿主在 40 章坐满十秒并绕椅三圈或连点大衣三次后写入 G.L.ncSat / ncOrbit / ncPokes（或 ncReady）；同样，破局写入的 G.L.ncProxy 与 G.L.ncBlind = 5 也需要宿主在 hall() 与 pages() 中读取，才能真正把空大衣实体带回主走廊并延迟偷撬牌匾时的旁白察觉。
*/

// walking too fast for him: he complains, talks faster, shortens the corridor, tells it in one breath, brings the stars to your nose, and at last asks for one slow walk
// G.L.rush: 0 nothing, 1 complained, 2 talks fast (next corridor is short), 3 (next is a few steps), 4 (next has the stars in it), 5 he asks, 9 over;  G.L.rushEnd = 'slow' | 'fast'
window.PLAY_rush = K => {
  const { T3, M, box, FX, me, run, tween, say, busy, hush, G, X } = K, n = () => (G.L && G.L.rush) || 0, set = v => { G.L.rush = v; }; let t0 = 0, slow = 0, len = 50;
  const jam = Ln => { const cols = [0x5d7466, 0xb5533c, 0x55616b, 0xc49a4a, 0x2d5674]; for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const f = new T3.Group(), w = .7 + (i * 37 % 5) * .14, h = .6 + (i * 53 % 4) * .16; box(w, h, .05, M.door, 0, 0, 0, f); box(w - .14, h - .14, .06, new T3.MeshStandardMaterial({ color: cols[(i * 3 + (s > 0)) % 5], roughness: .9 }), 0, 0, .006, f); f.position.set(s * (X.HX - .06 - i * .012), 1.25 + (i * 29 % 7) * .17, -Ln * .5 - 1.6 + i * .30); f.rotation.y = -s * Math.PI / 2; f.rotation.z = ((i * 31 % 9) - 4) * .05; X.W.add(f); } };
  return {
    ready: () => !!(window.VO && window.VO.hu1 && window.VO.hu12) || /draft/.test(location.search) || !!(G.L && G.L.test && window.LINES.hu12),
    len: () => { t0 = G.T; slow = 0; return len = [50, 50, 28, 8, 12, 50][n()] || 50; },
    odd: () => n() >= 2 && n() <= 4,
    // what he says in this corridor instead of the usual, or null
    open: () => { const k = n(), H = X.H; if (k === 2) { jam(28); return function* () { yield .8; yield* say('hu3', .2); yield* say('hu4'); }; }
      if (k === 3) return function* () { yield .5; yield* say('hu5'); };
      if (k === 4) return function* () { const g = new T3.Group(); g.position.set(0, 0, -.9); X.W.add(g); let hit = 0; const st = G.stars(g, 0, 1.5, 0, (q, a) => { hit = 1; hush(); if (q < 3) { set(5); run(function* () { yield* say('hu7'); G.rated(q, a); }); return; } a.forEach((s, i) => { s.material = i < q ? M.star : M.dim; }); set(5); run(function* () { yield* say('hu7', .5); yield* say('hu8', .6); G.last = 'path'; yield* X.next(); }); }); st.forEach((s, i) => { s.scale.setScalar(.01); tween(.4 + i * .1, e => s.scale.setScalar(Math.max(.01, e)), X.back); }); const w0 = X.W; run(function* () { while (X.W === w0) { if (me.p.z < .3) me.p.z = .3; yield 0; } }); yield .4; yield* say('hu6'); const t = G.T; yield () => hit || G.T - t > 24; if (!hit) { hit = 1; st.forEach(s => X.unhit(s)); set(5); G.last = 'path'; yield* X.next(); } };
      if (k === 5) return function* () { yield .8; yield* say('hu9', .1); const z = me.p.z, t = G.T; let far = 0; yield () => { far = z - me.p.z; return G.T - t > 6 || far > 15; }; if (far < 11) { slow = 1; yield* say('hu10'); } else { yield () => me.p.z < -len * .55; if (H.door && !H.doorOpen) { H.doorOpen = true; yield H.door.open(); } } };
      return null; },
    // he has come through the door: what to say before asking for the stars
    room: () => { const k = n(), dt = G.T - t0, quick = dt < len / 2.6 + 3.5; if (k === 0 && quick) { set(1); return 'hu1'; } if (k === 1 && quick) { set(2); G.rate = 1.16; return 'hu2'; } if (k === 2 || k === 3) { set(k + 1); return null; } if (k === 5) { set(9); G.rate = 1; G.L.rushEnd = slow && !quick ? 'slow' : 'fast'; return slow && !quick ? 'hu11' : 'hu12'; } return null; } };
};

// the personality test, played instead of read out: the doors dodge, the last wall is cardboard, and sixteen kinds of people go over like dominoes
// memory: G.L.fell = 16 once they are down, G.L.sixBack = 1 if Wright came in from behind, G.L.sixCaught = how many doors he caught
window.PLAY_six = K => {
  const { T3, M, C, box, door, label, FX, me, run, tween, fade, say, busy, hush, G, X } = K, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x), KIND = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
  const light = k => { X.sun(X.LAMP || X.DAY, 1.0 * k); X.hemi.intensity = 1.95 * k + .02; const c = new T3.Color(0xe6e2d8).multiplyScalar(.002 + .998 * k); X.sky(c.getHex(), 20, 90); };
  const stage = name => { const la = G.last; X.clearWorld(); G.stage = name; G.last = la; X.H = { solid: false, walls: [], Ln: 0 }; X.floor(() => 0); X.hemi.groundColor.set(0xe2dccf); light(1); return X.W; };
  let turn_ = 0; const over = id => { turn_++; hush(); run(function* () { yield* say(id, .1); }); };
  // he never cuts himself short here: a line waits for the one before it, and only the newest one waiting is spoken
  const after = id => { const t = ++turn_; run(function* () { yield () => !busy() || t !== turn_; if (t === turn_) yield* say(id, .1); }); };
  const face = (x, z, t, pitch = -.04) => { let y = Math.atan2(-(x - me.p.x), -(z - me.p.z)); y = me.yaw + Math.atan2(Math.sin(y - me.yaw), Math.cos(y - me.yaw)); me.look = { yaw: y, pitch, t }; };
  let type = '', caught = 0, dodged = 0, meek = 0;

  function* ask(g) {
    const w = 8.2, z1 = -5.2, z0 = 3;
    const fl = K.tile(box(w, .1, z0 - z1, M.floor, 0, -.05, (z0 + z1) / 2, g), w, z0 - z1); fl.castShadow = false; box(.2, 3.5, z0 - z1, M.wall, -w / 2 - .1, 1.75, (z0 + z1) / 2, g); box(w + .4, 3.5, .2, M.wall, 0, 1.75, z1 - .12, g); box(w + .4, 3.5, .2, M.wall, 0, 1.75, z0 + .1, g); box(w, .1, z0 - z1, M.panel, 0, 3.52, (z0 + z1) / 2, g).castShadow = false; box(3, .03, .6, M.lamp, 0, 3.45, -1.4, g).castShadow = false;
    const card = new T3.Group(); card.position.set(w / 2, 0, 0); g.add(card); box(.05, 3.5, z0 - z1, M.wall, .03, 1.75, (z0 + z1) / 2, card); for (const z of [-3.6, -1.2, 1.2]) { const b = box(.05, 3.2, .09, M.door, .36, 1.5, z, card); b.rotation.z = .17; } // a flat, held up by three sticks
    let pick = -1, wall = 0, i = 0, D = [], first = -1, runs = 0, tq = 0, pushed = 0, Qb = null, moving = 0, said8 = 0, th = -9; const zd = z1 + .10;
    const hop = k => { if (moving) return; moving = 1; runs++; dodged++; const a = D[k], b = D[1 - k], xa = a.x, xb = b.x, t = Math.max(.24, .62 - .1 * dodged); FX.creak(); a.o.position.z = zd + .16; tween(t, q => { a.x = xa + (xb - xa) * q; b.x = xb + (xa - xb) * q; a.o.position.x = a.x; b.o.position.x = b.x; a.o.rotation.z = -.10 * Math.sign(xb - xa) * Math.sin(q * Math.PI); }, ease, () => { a.o.position.z = zd; moving = 0; FX.bump(); }); th = G.T; if (dodged === 1) over('sx2'); else if (dodged <= 3) after('sx' + (dodged + 1)); };
    const lay = n => { i = G.qi = n; pick = -1; first = -1; runs = 0; tq = G.T; pushed = 0; moving = 0; for (const d of D) { g.remove(d.o); X.unhit(d.o); } if (Qb) g.remove(Qb); const Q = window.QUIZ[n], tx = (a, W_, H_, z) => label([[a[1], .40, .50, C.ink, 700], [a[0], .80, .20, '#6d6860', 500]], W_, H_); Qb = label([[Q.q[1], .40, .24, C.ink, 700], [Q.q[0], .67, .12, '#6d6860', 500], [(n + 1) + ' / 4', .87, .09, '#8d877c', 500]], 2.6, .88); Qb.position.set(0, 3.0, z1 + .03); g.add(Qb);
      D = [-1, 1].map((s, k) => { const o = door(1.15, 2.25, null), lt = new T3.Mesh(new T3.PlaneGeometry(1.15, 2.25), M.lamp), t = tx(k ? Q.b : Q.a, 1.06, .46); lt.position.set(0, 1.125, -.07); t.position.set(0, 1.62, .07); o.add(lt); o.add(t); o.position.set(s * 2.1, 0, zd); g.add(o); const d = { o, t, x: s * 2.1, on: 0 }; X.hit(o, 7, () => want(k)); return d; }); };
    const want = k => { if (pick >= 0 || moving || G.T - th < 1.5) return; if (first < 0) first = k; if (k === first && i < 3 && runs < i + 1) hop(k); else if (!D[k].on) { D[k].on = 1; D[k].o.remove(D[k].t); D[k].o.open(-1.8, .4); } };
    X.clamp(p => { p.x = clamp(p.x, -w / 2 + .32, w / 2 - .32); p.z = clamp(p.z, z1 + .32, z0 - .32); if (!me.on) return null; if (i >= 1 && p.x > w / 2 - .36) wall = 1; D.forEach((d, k) => { const ax = Math.abs(p.x - d.o.position.x), az = p.z - d.o.position.z; if (ax < 1.0 && az < 2.3) want(k); if (d.on && !moving && ax < .6 && Math.abs(az) < .8) pick = k; }); return null; });
    me.p.set(0, 0, 1.6); me.yaw = me.pitch = 0; lay(0); fade(0, .5); me.on = true; run(say('sx1', .1));
    for (let n = 0; n < 4; n++) {
      if (n) { me.on = false; yield fade(1, .18); lay(n); me.p.set(0, 0, 1.6); me.v.set(0, 0, 0); me.yaw = me.pitch = 0; fade(0, .25); me.on = true; if (n === 1) tween(1.2, k => { card.rotation.z = -.035 * k; }); }
      for (;;) { yield 0; if (pick >= 0 || wall) break; const t = G.T - tq; if (t > (n ? 5 : 8) && !pushed && !moving && (!busy() || t > 14)) { pushed = G.T; if (!said8 ) { said8 = 1; after('sx8'); } const d = D[1], x = clamp(me.p.x, -3, 3), z = clamp(me.p.z - 1.9, z1 + .3, 1); const x0 = d.x, y0 = d.o.position.z; FX.creak(); runs = 9; moving = 1; tween(1.4, k => { d.x = x0 + (x - x0) * k; d.o.position.set(d.x, 0, y0 + (z - y0) * k); }, ease, () => { moving = 0; }); } if (pushed && G.T - pushed > 8) { pick = 1; break; } }
      if (wall) { me.on = false; over('sx10'); tween(.9, k => { card.rotation.z = -1.5 * k; }, x => x * x, () => { FX.slam(1); me.shake = .1; }); G.L.sixBack = 1; yield 1.2; yield () => !busy(); type += 'JP'[Math.random() * 2 | 0]; return true; }
      type += ['EI', 'SN', 'TF', 'JP'][n][pick]; if (n < 3) { if (pick === first && runs && !pushed) { if (!caught++) after('sx5'); } else if (first >= 0 && !pushed) { if (!busy() && ++meek < 3) after(meek === 1 ? 'sx6' : 'sx7'); } FX.pop(); }
    }
    G.L.sixCaught = caught; me.on = false; const S = label([['满分', .42, .46, '#b2351f', 800], ['FULL MARKS', .80, .15, '#b2351f', 600]], 2.8, .95); S.position.set(0, 3.0, z1 + .3); g.remove(Qb); g.add(S); { const p0 = me.p.clone(); tween(.8, k => { me.p.x = p0.x * (1 - k); me.p.z = p0.z + (-.6 - p0.z) * k; }, ease); me.look = { yaw: 0, pitch: .16, t: .8 }; } FX.ding(); turn_++; yield () => !busy(); run(say('sx9', .1)); yield 1.0; me.look = { yaw: 0, pitch: -.1, t: .7 }; yield tween(.5, k => { S.position.y = 3.0 - 2.5 * k; S.rotation.z = .5 * k; }, x => x * x); FX.slam(.7); me.shake = .08; yield () => !busy(); return false;
  }

  function* ring(g, back) {
    const RR = 5.2, st = G.ring = { down: 0 }, fl = K.tile(box(34, .1, 34, M.floor, 0, -.05, 0, g), 34, 34); fl.castShadow = false;
    const P = KIND.map((n, i) => { const a = i * Math.PI / 8, w = new T3.Group(), F = new T3.Group(), Q = new T3.Group(), d = door(1.05, 2.2, null), l = label([[n, .53, .62, C.ink, 700]], .92, .32); w.position.set(Math.sin(a) * RR, 0, -Math.cos(a) * RR); w.rotation.y = -a; g.add(w); F.position.z = -.35; w.add(F); box(2.2, 3.3, .05, M.wall, 0, 1.65, 0, F); for (const x of [-.7, .7]) { const b = box(.08, 2.9, .08, M.door, x, 1.30, -.52, F); b.rotation.x = .30; } Q.position.set(.56, 0, .35); F.add(Q); d.position.x = -.56; l.position.set(0, 1.72, .07); d.add(l); Q.add(d); X.hit(d, 6, () => tip(i)); return { a, w, F, Q }; });
    const lamp = new T3.Group(); box(.03, 5, .03, M.dark, 0, 5.6, 0, lamp); box(1.0, .14, 1.0, M.lamp, 0, 3.05, 0, lamp); g.add(lamp);
    let from = -1; const tip = i => { if (from < 0) from = i; }; X.clamp(p => { const r = Math.hypot(p.x, p.z) || .01, lim = v => { p.x *= v / r; p.z *= v / r; }; if (st.flat) { if (r > 12) lim(12); return null; } const m = back ? r < RR + 1.7 : r > RR - .55; if (m) { lim(back ? RR + 1.7 : RR - .55); if (me.on && from < 0) { let b = 0, bd = 9; P.forEach((q, i) => { const e = Math.hypot(q.w.position.x - p.x, q.w.position.z - p.z); if (e < bd) { bd = e; b = i; } }); tip(b); } } if (back && r > 12) lim(12); return null; });
    me.p.set(0, 0, back ? RR + 4.6 : 1.6); me.v.set(0, 0, 0); me.yaw = me.pitch = 0; fade(0, .5); me.on = true; run(say(back ? 'sx11' : 'sx12', .1)); const t = G.T; yield () => from >= 0 || G.T - t > 11; const own = from < 0; turn_++; me.on = false; me.v.set(0, 0, 0);
    if (own) { hush(); yield* say('sx17', .1); from = 8; FX.creak(); }
    hush(); run(function* () { if (own) yield* say('sx18', .1); else yield* say('sx13', .1); yield* say('sx14', .1); st.late = 1; yield* say('sx15', .1); st.done = 1; }());
    if (back && !own) { const q = P[from], p0 = me.p.clone(); FX.creak(); st.in = from; yield tween(.8, k => { q.F.rotation.x = 1.5 * k; }, x => x * x, () => { FX.slam(.8); me.shake = .1; }); yield tween(1.5, k => { me.p.x = p0.x * (1 - k); me.p.z = p0.z * (1 - k); }, ease); from = (from + 1) % 16; } else { const p0 = me.p.clone(), q = P[from].w.position; face(q.x, q.z, .6); yield tween(.8, k => { me.p.x = p0.x + (-q.x * .42 - p0.x) * k; me.p.z = p0.z + (-q.z * .42 - p0.z) * k; }, ease); }
    const lean = (q, a0, a1, d, f) => tween(d, k => { q.Q.rotation.z = -(a0 + (a1 - a0) * k); }, x => x * x, f);
    for (let n = 0; n < 16; n++) { const q = P[(from + n) % 16]; if (n === 15 && st.in !== undefined) break; face(q.w.position.x, q.w.position.z, .4); if (n === (st.in === undefined ? 15 : 14)) { while (!st.done) { yield tween(.5, k => { q.Q.rotation.z = -.07 * Math.sin(k * Math.PI); }); } } const d = Math.max(.34, .95 - .05 * n); yield lean(q, 0, .47, d); FX.slam(.28); me.shake = .03; st.down = n + 1; lean(q, .47, 1.38, .8, () => FX.bump()); }
    G.L.fell = 16; yield .25; yield tween(.42, k => { lamp.position.y = -2.95 * k; }, x => x * x); FX.slam(1); me.shake = .16; light(0); lamp.visible = false; me.on = false; hush(); run(say('sx16', .6)); yield .5;
    for (const [n, q] of P.entries()) { if (n === st.in) continue; const s = n % 2 ? 1 : -1; tween(.6, k => { q.F.rotation.x = -1.53 * k; }, x => x * x, () => { FX.slam(.4); }); yield .09 + .03 * s; } yield () => !busy(); yield .5; st.flat = 1; light(1); FX.tick(); me.on = true;
    P.forEach((q, i) => { const l = label([[KIND[i], .53, .62, C.ink, 700]], 1.0, .34); l.rotation.x = -Math.PI / 2; l.rotation.z = -q.a; l.position.set(Math.sin(q.a) * (RR - .9), .02, -Math.cos(q.a) * (RR - .9)); g.add(l); });
    yield .3; yield* say('sx19', .5); yield* say('sx20', .6); yield* say('sx21', .5);
    const D = door(1.15, 2.25, 'THE END'), f = new T3.Vector3(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)); if (Math.hypot(me.p.x + f.x * 4, me.p.z + f.z * 4) > 10.5) f.set(-me.p.x, 0, -me.p.z).normalize(); D.position.set(me.p.x + f.x * 4, 0, me.p.z + f.z * 4); D.rotation.y = Math.atan2(-f.x, -f.z); D.scale.setScalar(.01); g.add(D); G.exit = D; FX.pop(); yield tween(.5, k => D.scale.setScalar(Math.max(.01, k)), X.back); run(say('sx22')); yield D.open(); const te = G.T; yield () => Math.hypot(me.p.x - D.position.x, me.p.z - D.position.z) < .85 || G.T - te > 18; G.type = type; yield* X.next();
  }
  return { ready: () => !!(window.VO && window.VO.sx1 && window.VO.sx22) || /draft/.test(location.search) || !!(G.L && G.L.test && window.LINES && window.LINES.sx22), run: function* () { type = ''; caught = dodged = meek = 0; me.on = false; yield fade(1, .5); const g = stage('quiz'); /* a new place drops every task that was running, so each half starts its own */ run(function* () { const back = yield* ask(g); me.on = false; yield fade(1, .5); const h = stage('sixteen'); run(ring(h, back)); }()); } };
};

// 六个玩法的统一触发入口 —— 监听玩家自己的怪操作，满足条件后启动对应玩法
// 接口：window.PLAY_trig = K => ({ watch: dt => {...} })（每帧调用一次）
//
// ============================================================================
// 一、六个玩法最终的触发条件（说给玩家听）
// ============================================================================
// 1. 柳树跟屁队（wl）
//    先在主走廊走偏踩出过柳树巷，而且身上正跟着小门或“4”号木牌；
//    再回到主走廊走过前中段后，别直冲红门，带着跟屁虫在走廊里逛着拐弯、回头看它们累计 3.5 秒，
//    或者去踩地板上那条黑色微缩柳树轨迹停一两秒，队伍就会自己追上来。
//    （比原设定放宽：原设定要过中段再走 6 秒，30 米短走廊直走来不及；改为过前中段后有明显逗留/拐弯 3.5 秒或踩微缩轨迹 1.5 秒，同时保证一路直奔红门不会误触。）
//
// 2. 抠字漏墙（dg）
//    办法一：五星房连续两次给一星、场景被删成一片空白后，不点星星也不乱走，原地站着不动 8 秒。
//    办法二：钻进“未写白纸”后，原地站着不动 10 秒（若已跑乱甩开旁白后再突然刹停，站满 8 秒即可）。
//    （比原设定放宽：虚空从 10 秒放宽到 8 秒，白纸从 12 秒放宽到 10 秒，刚好接在白纸 9 秒催促台词说完之后。）
//
// 3. 错拍节拍器（mt）
//    办法一：在前面章节走廊、章节房间、五星房或白纸上，趁旁白正在说话时连续蹦跳 3 次。
//    办法二：旁白刚开口念句时，立刻大幅转身（超过 95 度）往反方向走开，累计这样打断 3 次。
//    （比原设定放宽：连跳从 4 次放宽到 3 次且兼容短句换气间隙；转身打断窗口放宽到开口 4.5 秒内、转角 95 度、退走 0.7 米即可，避开主走廊第一跳直接上月球的冲突。）
//
// 4. 倒带换位（na）
//    前面至少已经在场景里留下两件怪事后果（把“4380”牌点成 MANY、39 章把苹果改多或改负、40 章把椅子推穿墙、把小月球踢进后门，任选两件）；
//    再回到主走廊，面朝红门方向连续倒退着走满 3.5 秒，或者倒退着撞上走廊里的“4380”牌。
//    （比原设定放宽：连续倒退从 5 秒放宽到 3.5 秒，避免还没倒退够就被走廊后墙或后门截停。）
//
// 5. 猫尾掸灰（nb）
//    既跳上过月亮（主走廊刷出小月球），又去 41 章把猫船长养大到长尾巴伸进主走廊左墙，并且踢动过小月球；
//    之后在主走廊把小月球踢去撞中猫尾巴，或者亲自走进猫尾扫动区挨上一记扫尾 / 贴着猫尾逗留 1.6 秒。
//    （与原设定一致，额外补齐“小月球已被踢出后门后，贴近猫尾逗留也能触发”的通路，且无钩子也能识别小月球碰撞。）
//
// 6. 空衣代班（nc）
//    走进 39 章见到那把披着黑大衣的椅子，绕着它连续转满 2 圈，或者连续戳/点这把大衣椅 4 次
//    （若已经过十六扇人格门或让仇人留牌离开，连戳 3 次即可）；
//    也可以在 40 章普通空椅房里，坐下前绕着空椅子连续转满 2 圈。
//    （比原设定大幅放宽：原设定要求推完十六门 + 39 章留牌 + 40 章坐满 10 秒后再绕椅三圈，但 40 章坐下后会直接锁移动并退回主走廊无法绕圈；改为直接在 39 章大衣椅或 40 章空椅旁绕 2 圈或连戳大衣椅，既躲开 39 章前两下彩蛋台词，又让爱捣乱玩家真能撞上。）
//
// ============================================================================
// 二、建议宿主补充的钩子（没加可选钩子时绝不报错）
// ============================================================================
// 1. 必加入口（驱动本触发器每帧运行）：
//    - 页面 HTML 在加载 game.js 之前引入 escape/play_trig.js 与六个 plays/*.js，
//      game.js 第 113 行会自动实例化并挂到 G.PLAY.trig。
//    - game.js 第 168 行 sim(dt) 中，在 `G.tick && G.tick(dt);` 后面加一行：
//        PLAY.trig && PLAY.trig.watch(dt);
//
// 2. 可选增强钩子（缺省自动降级，绝不报错）：
//    - game.js 第 113 行 KIT.X 对象末尾（`jump: ...` 后面）加：
//        voice: () => V
//      用途：精确读取当前旁白句 id 与已播时长 V.t，提高 mt 转身打断判定精度；缺失时用 busy() 与 G.said.length 估算。
//    - loose.js 第 107 行末尾 `return { hall, room, pages, paper, margin, chairs, near };` 改为：
//        return { hall, room, pages, paper, margin, chairs, near, balls: () => B };
//      用途：直接读取主走廊小月球实时速度与踢球时间；缺失时自动扫描 X.W 中的 M.moon 球体位移兜底。
// ============================================================================

window.PLAY_trig = K => {
  if (!K || !K.G || !K.me || !K.X) {
    return { watch: () => {} };
  }

  const { T3, M, me, run, busy, G, X } = K;
  const V2 = T3 ? T3.Vector2 : null;
  const V3 = T3 ? T3.Vector3 : null;
  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const mem = () => G.L || (G.L = {});

  // 玩法自身的 stage 名，以及不允许切入玩法的过场/独立空间
  const PLAY_STAGES = { willow: 1, wl: 1, mt: 1, dg: 1, na: 1, nb: 1, nc: 1 };
  const BLOCKED_STAGES = {
    willow: 1, wl: 1, mt: 1, dg: 1, na: 1, nb: 1, nc: 1,
    quiz: 1, sixteen: 1, fall: 1, nofloor: 1, moon: 1, road: 1,
    town: 1, margin: 1, alone: 1, chairs: 1, praise: 1, end_a: 1, end_b: 1, end_c: 1, end_d: 1
  };
  const IGNORE_MT_STAGE = {
    willow: 1, wl: 1, mt: 1, dg: 1, na: 1, nb: 1, nc: 1,
    quiz: 1, sixteen: 1, fall: 1, nofloor: 1, moon: 1, road: 1,
    town: 1, margin: 1, alone: 1, chairs: 1, praise: 1, end_a: 1, end_b: 1, end_c: 1, end_d: 1, void: 1
  };

  // 一局内单次触发记录 + 40 秒全局冷却 + 同一时刻单玩法锁
  const COOLDOWN_SEC = 40;
  const AFTER_PLAY_BREATH_SEC = 12;
  const fired = { wl: false, mt: false, dg: false, na: false, nb: false, nc: false };
  let activePlay = null;
  let activeLaunchT = -999;
  let enteredPlayStage = false;
  let lastTriggerT = -999;
  let cooldownUntil = -999;

  // 跨帧共享感知状态
  let prevGT = G.T || 0;
  let prevW = X.W || null;
  let prevStage = G.stage || '';
  let quietFor = 0;

  // 各玩法状态容器
  // 1) wl（柳树跟屁队）
  let wlPassedMid = false;
  let wlQuirkT = 0;
  let wlTrailT = 0;
  let wlWalkT = 0;
  let wlTurnAcc = 0;
  let wlLatAcc = 0;
  let wlPrevYaw = me.yaw || 0;
  let wlPrevX = me.p ? me.p.x : 0;

  // 2) dg（抠字漏墙）
  let dgVoidStill = 0;
  let dgVoidRoam = 0; // walking about in the white with nothing said counts too
  let dgPaperStill = 0;
  let dgMoveGrace = 0;

  // 3) mt（错拍节拍器）
  let mtPrevAir = !!me.air;
  let mtPrevGJumps = G.jumps || 0;
  let mtLastJumpT = -99;
  let mtJumpStreak = 0;
  let mtQuietSince = 0;
  let mtPrevBusy = false;
  let mtPrevSaidLen = G.said ? G.said.length : 0;
  let mtPrevVoiceId = '';
  let mtUtterStartT = -99;
  let mtUtterCounted = false;
  let mtBaseYaw = 0;
  let mtBaseFx = 0;
  let mtBaseFz = -1;
  let mtTurnedBack = false;
  let mtRetreatT = 0;
  let mtRetreatDist = 0;
  let mtLastIntT = -99;
  let mtIntCount = 0;
  let mtLastAfterInt = 0;
  let mtArmed = '';
  let mtArmedAt = -99;

  // 4) na（倒带换位）
  let naBackT = 0;
  let naBackDropGrace = 0;
  let naBoardBumpT = 0;
  let naArmedAt = -99;
  let naArmedKind = '';

  // 5) nb（猫尾掸灰）
  let nbMoonMesh = null;
  let nbMoonSearchedW = null;
  let nbMoonPrevX = 0;
  let nbMoonPrevZ = 0;
  let nbMoonPrevReady = false;
  let nbTailStayT = 0;
  let nbArmedAt = -99;
  let nbPrevE5 = !!(G.once && G.once.e5);

  // 6) nc（空衣代班）
  let ncOrbitAcc = 0;
  let ncOrbitPrevAng = null;
  let ncOrbitIdleT = 0;
  let ncPokeCount = 0;
  let ncLastPokeT = -99;
  let ncPokeEventT = -99;
  let ncArmedAt = -99;
  let ncArmedKind = '';
  let chSaidBase = 0;

  const isChapterEnding = () => {
    if (G.stage !== 'chapter' || !G.said || G.said.length <= chSaidBase) return false;
    for (let i = chSaidBase; i < G.said.length; i++) {
      const id = G.said[i];
      if (id === 'ch39v4' || id === 'ch39v2' || id === 'ch39v3' ||
          id === 'ch39w1' || id === 'ch39w2' || id === 'ch39w3' ||
          id === 'ch40c' || id === 'ch40d') {
        return true;
      }
    }
    return false;
  };

  // 判断当前是否已经完成过某玩法（同步各玩法自有标记）
  const isDone = id => {
    if (fired[id]) return true;
    const L = mem();
    if (id === 'wl') return !!L.wl;
    if (id === 'mt') return !!L.mtDone;
    if (id === 'dg') return !!L.dug;
    if (id === 'na') return !!L.naDone;
    if (id === 'nb') return !!L.nbDone;
    if (id === 'nc') return !!L.ncDone;
    return false;
  };

  // 判断是否正在 40 章推椅子或五星房打砖块小游戏中
  const inSubMiniGame = () => {
    const L = mem();
    if (G.stage === 'chapter' && G.chapter === 40 && L.push && L.push.up && L.push.up[0] && L.push.up[0].parent === X.W) {
      return true;
    }
    if (G.stage === 'room' && L.praised && X.H && X.H.stars && X.H.stars.done) {
      return true;
    }
    if (G.stage === 'pages' && L.in) {
      return true;
    }
    if (G.stage === 'paper' && L.st && L.st.lv >= 4) {
      return true;
    }
    if (isChapterEnding()) {
      return true;
    }
    return false;
  };

  // 启动前总闸门：玩家能动、没有别的换场在进行、旁白这句说完了、不在冷却且无其他玩法在跑
  const armedFor = () => Math.max(naArmedKind ? G.T - naArmedAt : 0, nbArmedAt > 0 ? G.T - nbArmedAt : 0, ncArmedKind ? G.T - ncArmedAt : 0, mtArmed ? G.T - mtArmedAt - 2 : 0);
  const canLaunch = () => {
    if (activePlay) return false;
    if (G.T < cooldownUntil || G.T - lastTriggerT < COOLDOWN_SEC) return false;
    if (G.hold || G.done) return false;
    if (!me.on || me.look) return false;
    if ((busy() || quietFor < 0.14) && !(armedFor() > 1.2)) return false; // he hardly ever stops talking: once the odd thing is done, wait a moment and go
    if (BLOCKED_STAGES[G.stage]) return false;
    if (inSubMiniGame()) return false;
    if (G.stage === 'hall' && G.route) return false;
    if (G.stage === 'room' && X.H && X.H.stars && X.H.stars.done) return false;
    if (G.stage === 'void' && G.shade && G.shade.visible === false) return false;

    const fadeEl = $('#fade');
    if (fadeEl) {
      const op = parseFloat(fadeEl.style.opacity || '0');
      if (op > 0.06) return false;
    }
    const bigEl = $('#big');
    if (bigEl && bigEl.classList && bigEl.classList.contains('on')) return false;

    return true;
  };

  const canCountNow = () => {
    if (activePlay) return false;
    if (G.T < cooldownUntil || G.T - lastTriggerT < COOLDOWN_SEC) return false;
    if (G.hold || G.done) return false;
    return true;
  };

  const tryLaunch = (id, prepareFn) => {
    if (isDone(id)) return false;
    if (!canLaunch()) return false;
    if (G.L && G.L.been && Object.keys(G.L.been).length) return false; // already on a road to an ending: nothing may pull the player off it
    const play = G.PLAY && G.PLAY[id];
    if (!play || typeof play.run !== 'function') return false;

    const L = mem();
    if (prepareFn) prepareFn(L);

    if (typeof play.when === 'function') {
      let ok = false;
      try { ok = !!play.when(L); } catch (e) { ok = false; }
      if (!ok) return false;
    }

    fired[id] = true;
    activePlay = id;
    activeLaunchT = G.T;
    enteredPlayStage = false;
    lastTriggerT = G.T;
    cooldownUntil = G.T + COOLDOWN_SEC;

    // 立刻占位主走廊 route，避免淡出 0.4 秒期间被 watch() 抢进 wall/jump/road/pages
    if (G.stage === 'hall' && !G.route) {
      G.route = id;
    }
    me.on = false;
    if (busy()) K.hush(); // the new game speaks at once: never two sentences on top of each other

    try {
      run(play.run());
      return true;
    } catch (e) {
      activePlay = null;
      me.on = true;
      if (G.stage === 'hall' && G.route === id) G.route = null;
      return false;
    }
  };

  // 重置单场景临时计数（切换世界 X.W 或切换 stage 时调用）
  const resetWorldTrackers = () => {
    wlPassedMid = false;
    wlQuirkT = 0;
    wlTrailT = 0;
    wlWalkT = 0;
    wlTurnAcc = 0;
    wlLatAcc = 0;
    wlPrevYaw = me.yaw || 0;
    wlPrevX = me.p ? me.p.x : 0;

    dgVoidStill = 0;
    dgPaperStill = 0;
    dgMoveGrace = 0;

    mtArmed = '';
    mtJumpStreak = 0;

    naBackT = 0;
    naBackDropGrace = 0;
    naBoardBumpT = 0;
    naArmedAt = -99;
    naArmedKind = '';

    nbMoonMesh = null;
    nbMoonSearchedW = null;
    nbMoonPrevReady = false;
    nbTailStayT = 0;
    nbArmedAt = -99;

    ncOrbitAcc = 0;
    ncOrbitPrevAng = null;
    ncOrbitIdleT = 0;
    ncPokeCount = 0;
    ncLastPokeT = -99;
    ncArmedAt = -99;
    ncArmedKind = '';
    chSaidBase = G.said ? G.said.length : 0;
  };

  // 读取当前是否已有至少两件怪事后果（与 plays/na.js 的 countConseq 保持一致）
  const countNaConseq = L => {
    let n = 0;
    if (L.spilt || (L.apples || 0) > 4) n++;
    if (L.paid || (L.apples || 0) < 0) n++;
    if (L.packed) n++;
    if ((G.nk || 0) > 2 || L.manyBoard) n++;
    if (L.moonOut) n++;
    return n;
  };

  // ==========================================================================
  // 39 章大衣椅点击只读探测（不阻断任何游戏输入，电脑/手机/E 键通用）
  // ==========================================================================
  const CH39_CHAIR_X = -3.0;
  const CH39_CHAIR_Y = 0.92;
  const CH39_CHAIR_Z = -8.3;
  const ray = T3 ? new T3.Raycaster() : null;
  const rayNdc = V2 ? new V2() : null;
  const rayCenter = V3 ? new V3(CH39_CHAIR_X, CH39_CHAIR_Y, CH39_CHAIR_Z) : null;
  const rayToChair = V3 ? new V3() : null;
  const touchStartMap = Object.create(null);

  const isAimingCh39Coat = (clientX, clientY, useCenter) => {
    if (!ray || !X.cam || !me.p) return false;
    const dist = Math.hypot(me.p.x - CH39_CHAIR_X, me.p.z - CH39_CHAIR_Z);
    if (dist > 7.2) return false;

    try {
      X.cam.updateMatrixWorld();
      if (useCenter || clientX === undefined || clientY === undefined || !X.cv) {
        rayNdc.set(0, 0);
      } else {
        const rect = X.cv.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        rayNdc.set(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1
        );
      }
      ray.setFromCamera(rayNdc, X.cam);
      rayToChair.subVectors(rayCenter, ray.ray.origin);
      const along = rayToChair.dot(ray.ray.direction);
      if (along < 0.2 || along > 7.5) return false;
      const perpSq = ray.ray.distanceSqToPoint(rayCenter);
      return perpSq <= 0.78 * 0.78;
    } catch (e) {
      return false;
    }
  };

  const recordCh39Poke = (clientX, clientY, useCenter) => {
    if (isDone('nc') || !canCountNow()) return;
    if (G.stage !== 'chapter' || G.chapter !== 39 || !me.on) return;
    if (G.T - ncPokeEventT < 0.24) return;
    if (!isAimingCh39Coat(clientX, clientY, useCenter)) return;

    ncPokeEventT = G.T;
    if (G.T - ncLastPokeT <= 4.5) ncPokeCount++;
    else ncPokeCount = 1;
    ncLastPokeT = G.T;

    const L = mem();
    const hasLink = !!((G.once && G.once.sixteen) || G.type || L.four);
    const need = hasLink ? 3 : 4;
    L.ncPokes = Math.max(L.ncPokes || 0, ncPokeCount);
    if (ncPokeCount >= need) {
      if (!ncArmedKind) ncArmedAt = G.T;
      ncArmedKind = 'poke';
    }
  };

  if (typeof window !== 'undefined' && window.addEventListener) {
    let mdX = 0, mdY = 0, mdT = 0;
    window.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      mdX = e.clientX;
      mdY = e.clientY;
      mdT = performance.now();
      // 指针锁定时直接按屏幕中心准星判定
      if (typeof document !== 'undefined' && document.pointerLockElement === X.cv) {
        recordCh39Poke(undefined, undefined, true);
      }
    }, { passive: true });

    window.addEventListener('mouseup', e => {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      if (typeof document !== 'undefined' && document.pointerLockElement === X.cv) return;
      if (performance.now() - mdT < 360 && Math.hypot(e.clientX - mdX, e.clientY - mdY) < 10) {
        // 非锁定模式下既检查点击位置也检查中心准星（兼容 game.js 的 free 模式点击）
        if (!isAimingCh39Coat(e.clientX, e.clientY, false)) {
          recordCh39Poke(undefined, undefined, true);
        } else {
          recordCh39Poke(e.clientX, e.clientY, false);
        }
      }
    }, { passive: true });

    window.addEventListener('keydown', e => {
      if (e.code === 'KeyE' && !e.repeat) {
        recordCh39Poke(undefined, undefined, true);
      }
    }, { passive: true });

    window.addEventListener('touchstart', e => {
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        touchStartMap[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now() };
      }
    }, { passive: true });

    window.addEventListener('touchend', e => {
      for (const t of e.changedTouches) {
        const q = touchStartMap[t.identifier];
        delete touchStartMap[t.identifier];
        if (!q) continue;
        if (performance.now() - q.t < 260 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 16) {
          if (isAimingCh39Coat(t.clientX, t.clientY, false)) {
            recordCh39Poke(t.clientX, t.clientY, false);
          } else {
            recordCh39Poke(undefined, undefined, true);
          }
        }
      }
    }, { passive: true });

    window.addEventListener('touchcancel', e => {
      for (const t of e.changedTouches) delete touchStartMap[t.identifier];
    }, { passive: true });
  }

  // ==========================================================================
  // 各个玩法的每帧监测函数
  // ==========================================================================

  // 1) wl：踩出过柳树巷 + 带尾随物回主走廊过前中段 + 拐弯逗留 / 踩微缩轨迹
  const watchWl = step => {
    if (isDone('wl')) return false;
    const L = mem();
    const hasTrail = !!(G.seen && G.seen.road);
    const hasFollowers = !!(
      (me.follow && me.follow.length > 0) ||
      G.bad === 1 ||
      L.four ||
      L.met
    );
    if (!hasTrail || !hasFollowers || G.stage !== 'hall' || G.route) {
      wlQuirkT = Math.max(0, wlQuirkT - step);
      wlTrailT = 0;
      wlWalkT = 0;
      return false;
    }

    const Ln = (X.H && X.H.Ln) || 50;
    const midZ = -Math.min(16, Ln * 0.32);
    if (me.p.z < midZ) wlPassedMid = true;
    if (!wlPassedMid || !me.on) {
      wlPrevYaw = me.yaw;
      wlPrevX = me.p.x;
      return false;
    }

    const spd = Math.hypot(me.v.x, me.v.z);
    const dyaw = Math.abs(angDiff(me.yaw, wlPrevYaw));
    const dx = Math.abs(me.p.x - wlPrevX);
    wlPrevYaw = me.yaw;
    wlPrevX = me.p.x;

    // 靠红门太近（准备进五星房）就不抢戏
    if (me.p.z < -Ln + 4.2) return false;

    // 怪动作 A：去踩或围观主走廊地板上画着的黑色微缩柳树轨迹（game.js marks() 在 -3.6, -20）
    const dTrail = Math.hypot(me.p.x - (-3.6), me.p.z - (-20));
    if (dTrail < 3.2) {
      wlTrailT += step;
    } else {
      wlTrailT = Math.max(0, wlTrailT - step * 0.6);
    }

    // 怪动作 B：过前中段后偏离正中走、回头看跟屁虫或带着跟屁虫蛇形拐弯
    const offAxis = Math.abs(me.p.x) > 0.72;
    const lookingBack = Math.abs(angDiff(me.yaw, 0)) > 1.05;
    const walkingBack = me.v.z > 0.35;
    const curving = spd > 0.35 && (offAxis || lookingBack || walkingBack || Math.abs(me.v.x) > 0.55 || dyaw > 0.03);
    if (curving || (lookingBack && spd < 0.35)) {
      wlQuirkT += step;
    } else {
      wlQuirkT = Math.max(0, wlQuirkT - step * 0.35);
    }

    // 怪动作 C：过中段后持续走满 6 秒且确实有过明显转弯或横向摆动（绝非一路按 W 直线冲红门）
    if (spd > 0.35) {
      wlWalkT += step;
      wlTurnAcc += dyaw;
      wlLatAcc += dx;
    }

    const ready = (
      wlTrailT >= 1.5 ||
      wlQuirkT >= 3.5 ||
      (wlWalkT >= 6.0 && (wlTurnAcc >= 0.9 || wlLatAcc >= 1.8))
    );
    if (ready) {
      return tryLaunch('wl', l => { l.wlReady = 1; });
    }
    return false;
  };

  // 2) dg：二次一星虚空站定 8 秒，或未写白纸站定 10 秒（跑乱后刹停 8 秒）
  const watchDg = step => {
    if (isDone('dg')) return false;
    const L = mem();
    const spd = Math.hypot(me.v.x, me.v.z);
    const keyMove = !!(G.key && (
      G.key.KeyW || G.key.KeyS || G.key.KeyA || G.key.KeyD ||
      G.key.ArrowUp || G.key.ArrowDown || G.key.ArrowLeft || G.key.ArrowRight
    ));
    const st = X.stick ? X.stick() : [0, 0];
    const stickMove = Math.hypot(st[0] || 0, st[1] || 0) > 0.2;
    const moving = spd > 0.3 || keyMove || stickMove || !!me.air;

    if (G.stage === 'void' && G.bad >= 2 && (!G.shade || G.shade.visible !== false)) {
      dgPaperStill = 0;
      if (me.on && !moving) {
        dgMoveGrace = 0;
        dgVoidStill += step;
      } else {
        dgMoveGrace += step;
        if (dgMoveGrace > 0.35 || spd > 0.7) dgVoidStill = 0;
      }
      dgVoidRoam = me.on && !K.busy() ? dgVoidRoam + step : dgVoidRoam;
      if (dgVoidStill >= 8.0 || dgVoidRoam >= 12) {
        dgVoidRoam = 0;
        return tryLaunch('dg', l => { l.voidWait = Math.max(l.voidWait || 0, 10); });
      }
      return false;
    }

    if (G.stage === 'paper' && (!L.st || L.st.lv < 4)) {
      dgVoidStill = 0;
      if (me.on && !moving) {
        dgMoveGrace = 0;
        dgPaperStill += step;
      } else {
        dgMoveGrace += step;
        if (dgMoveGrace > 0.35 || spd > 0.7) dgPaperStill = 0;
      }
      const needStill = (L.st && L.st.lv >= 1) ? 8.0 : 10.0;
      if (dgPaperStill >= needStill) {
        return tryLaunch('dg', l => { l.paperStill = Math.max(l.paperStill || 0, 12); });
      }
      return false;
    }

    dgVoidStill = 0;
    dgPaperStill = 0;
    return false;
  };

  // 3) mt：旁白说话时连跳 3 次，或旁白刚开口转身往回走累计打断 3 次
  const watchMt = step => {
    const speaking = !!busy();
    const curSaidLen = G.said ? G.said.length : 0;
    let curVoiceId = '';
    let curVoiceT = -1;
    if (typeof X.voice === 'function') {
      try {
        const v = X.voice();
        if (v) {
          curVoiceId = v.id || '';
          curVoiceT = typeof v.t === 'number' ? v.t : -1;
        }
      } catch (e) {}
    }

    const newVoice = speaking && (
      !mtPrevBusy ||
      curSaidLen > mtPrevSaidLen ||
      (curVoiceId && curVoiceId !== mtPrevVoiceId)
    );
    if (newVoice) {
      mtUtterStartT = (curVoiceT >= 0 && curVoiceT < 1.5) ? (G.T - curVoiceT) : G.T;
      mtUtterCounted = false;
      mtTurnedBack = false;
      mtRetreatT = 0;
      mtRetreatDist = 0;
      const sp = Math.hypot(me.v.x, me.v.z);
      if (sp > 0.65) {
        mtBaseFx = me.v.x / sp;
        mtBaseFz = me.v.z / sp;
        mtBaseYaw = Math.atan2(-mtBaseFx, -mtBaseFz);
      } else {
        mtBaseYaw = me.yaw;
        mtBaseFx = -Math.sin(me.yaw);
        mtBaseFz = -Math.cos(me.yaw);
      }
    }
    mtPrevBusy = speaking;
    mtPrevSaidLen = curSaidLen;
    mtPrevVoiceId = curVoiceId;

    const airNow = !!me.air;
    const gJumpsNow = G.jumps || 0;
    const jumped = (
      (!mtPrevAir && airNow && me.v.y > 2.2) ||
      (gJumpsNow > mtPrevGJumps)
    ) && (G.T - mtLastJumpT > 0.25);
    mtPrevAir = airNow;
    mtPrevGJumps = gJumpsNow;

    if (isDone('mt')) return false;
    const L = mem();

    // 兼容 after.js 已经单独记满的打断/连跳（仅在刚增长的近 6 秒内响应，避免凭空弹出）
    const afterInt = L.mtInterrupts || 0;
    if (afterInt > mtLastAfterInt) {
      mtLastAfterInt = afterInt;
      if (afterInt >= 3 && !mtArmed) {
        if (!mtArmed) mtArmedAt = G.T;
        mtArmed = 'int';
      }
    }

    // 若已挂起待发（等当前这句旁白说完）：超过 10 秒未触发就撤回，避免事后凭空弹出
    if (mtArmed) {
      if (G.T - mtArmedAt > 10.0) {
        mtArmed = '';
        mtJumpStreak = 0;
        mtIntCount = Math.min(mtIntCount, 2);
      } else if (canLaunch()) {
        const kind = mtArmed;
        const launched = tryLaunch('mt', l => {
          if (kind === 'jump') l.mtJumps = Math.max(l.mtJumps || 0, 4);
          else l.mtInterrupts = Math.max(l.mtInterrupts || 0, 3);
        });
        if (launched) {
          mtArmed = '';
          return true;
        }
      }
    }

    const canTrack = me.on && !G.quiet && !IGNORE_MT_STAGE[G.stage] && !inSubMiniGame() &&
      !(G.stage === 'hall' && G.route);
    if (!canTrack) {
      mtJumpStreak = 0;
      return false;
    }

    // 3a) 旁白说话期间连续起跳（允许 1.2s 内短句换气衔接；主走廊外均可连跳 3 次触发）
    if (speaking) {
      mtQuietSince = 0;
    } else {
      mtQuietSince += step;
      if (mtQuietSince > 2.2) mtJumpStreak = 0;
    }

    if (jumped && (speaking || mtQuietSince <= 1.2)) {
      if (G.T - mtLastJumpT <= 3.2) mtJumpStreak++;
      else mtJumpStreak = 1;
      mtLastJumpT = G.T;
      L.mtJumps = Math.max(L.mtJumps || 0, Math.min(3, mtJumpStreak));
      if (mtJumpStreak >= 3) {
        if (!mtArmed) mtArmedAt = G.T;
        mtArmed = 'jump';
        L.mtJumps = 4;
      }
    } else if (mtJumpStreak > 0 && G.T - mtLastJumpT > 3.2) {
      mtJumpStreak = 0;
    }

    // 3b) 旁白刚开口就转身往回走，累计打断 3 次（75 秒无新打断自然清零，防长时间零散拼凑）
    if (mtIntCount > 0 && G.T - mtLastIntT > 75) {
      mtIntCount = 0;
    }
    if (speaking && !mtUtterCounted) {
      const sinceStart = G.T - mtUtterStartT;
      if (sinceStart >= 0.08 && sinceStart <= 4.5 && G.T - mtLastIntT > 2.0) {
        const yawDelta = Math.abs(angDiff(me.yaw, mtBaseYaw));
        if (yawDelta >= 1.65) mtTurnedBack = true;
        if (mtTurnedBack) {
          const backSpeed = -(me.v.x * mtBaseFx + me.v.z * mtBaseFz);
          if (backSpeed > 1.0) {
            mtRetreatT += step;
            mtRetreatDist += backSpeed * step;
            if (mtRetreatT >= 0.35 && mtRetreatDist >= 0.70) {
              mtUtterCounted = true;
              mtLastIntT = G.T;
              mtIntCount++;
              L.mtInterrupts = Math.max(L.mtInterrupts || 0, mtIntCount);
              if (mtIntCount >= 3) {
                if (!mtArmed) mtArmedAt = G.T;
                mtArmed = 'int';
              }
            }
          } else {
            mtRetreatT = Math.max(0, mtRetreatT - step * 0.5);
          }
        }
      }
    }

    // 若恰好在换气瞬间达成且此时已经说完，尝试当帧启动
    if (mtArmed && canLaunch()) {
      const kind = mtArmed;
      const launched = tryLaunch('mt', l => {
        if (kind === 'jump') l.mtJumps = Math.max(l.mtJumps || 0, 4);
        else l.mtInterrupts = Math.max(l.mtInterrupts || 0, 3);
      });
      if (launched) {
        mtArmed = '';
        return true;
      }
    }
    return false;
  };

  // 4) na：已有 >= 2 件怪事后果，回主走廊面朝红门连续倒退 3.5 秒，或倒退撞上 4380 牌
  const watchNa = step => {
    if (isDone('na')) return false;
    const L = mem();

    // 若刚达成动作正等旁白落音（最多等 6 秒）
    if (naArmedKind) {
      if (G.stage !== 'hall' || G.route || G.T - naArmedAt > 6.0) {
        naArmedKind = '';
      } else if (canLaunch()) {
        const kind = naArmedKind;
        const launched = tryLaunch('na', l => {
          if (kind === 'bump') l.naBump = 1;
          else l.naBack = 5;
          l.naReady = 1;
        });
        if (launched) {
          naArmedKind = '';
          return true;
        }
      }
    }

    if (G.stage !== 'hall' || G.route || !me.on || countNaConseq(L) < 2) {
      naBackT = 0;
      naBoardBumpT = 0;
      return false;
    }

    // 红门在 -Z 方向，面朝红门即 fwdZ = -cos(yaw) < -0.55 => cos(yaw) > 0.55
    const facingDoor = Math.cos(me.yaw) > 0.55;
    const fwdX = -Math.sin(me.yaw);
    const fwdZ = -Math.cos(me.yaw);
    const backSpd = -(me.v.x * fwdX + me.v.z * fwdZ);
    const st = X.stick ? X.stick() : [0, 0];
    const pressBack = !!(G.key && (G.key.KeyS || G.key.ArrowDown)) || (st[1] || 0) > 0.35;

    // 4a) 连续倒退着走满 3.5 秒（避开后门触发区 z > 3.15 以免被 previously 抢跑）
    if (facingDoor && backSpd > 0.85 && me.v.z > 0.65 && me.p.z < 3.15) {
      naBackDropGrace = 0;
      naBackT += step;
      L.naBack = Math.min(4.9, +naBackT.toFixed(2));
      if (naBackT >= 3.5) {
        if (!naArmedKind) naArmedAt = G.T;
        naArmedKind = 'back';
      }
    } else {
      naBackDropGrace += step;
      if (naBackDropGrace > 0.3 || backSpd < -0.3) {
        naBackT = 0;
        if (L.naBack && L.naBack < 5) L.naBack = 0;
      }
    }

    // 4b) 面朝红门倒退着撞上走廊里的“4380/MANY”牌
    if (X.H && X.H.board && facingDoor && (pressBack || backSpd > 0.4)) {
      const bp = X.H.board.position;
      const dx = me.p.x - bp.x;
      const dz = me.p.z - bp.z;
      const d = Math.hypot(dx, dz);
      // 玩家在牌子前侧（偏红门一侧，dz < 0.3）倒退顶到牌子附近
      if (d < 1.25 && dz < 0.35) {
        naBoardBumpT += step;
        if (naBoardBumpT >= 0.25) {
          if (!naArmedKind) naArmedAt = G.T;
          naArmedKind = 'bump';
        }
      } else {
        naBoardBumpT = Math.max(0, naBoardBumpT - step * 2);
      }
    } else {
      naBoardBumpT = 0;
    }

    if (naArmedKind && canLaunch()) {
      const kind = naArmedKind;
      const launched = tryLaunch('na', l => {
        if (kind === 'bump') l.naBump = 1;
        else l.naBack = 5;
        l.naReady = 1;
      });
      if (launched) {
        naArmedKind = '';
        return true;
      }
    }
    return false;
  };

  // 定位主走廊小月球（优先走 loose.js 的 balls() 钩子，无钩子时扫描 X.W）
  const getHallMoon = () => {
    if (G.LO && typeof G.LO.balls === 'function') {
      try {
        const bs = G.LO.balls();
        if (bs && bs.length) {
          const m = bs.find(b => b && b.moon);
          if (m) return { x: m.x, z: m.z, vx: m.vx || 0, vz: m.vz || 0, kick: m.kick || -9, fromHook: true };
        }
      } catch (e) {}
    }
    if (!X.W) return null;
    if (nbMoonSearchedW !== X.W) {
      nbMoonSearchedW = X.W;
      nbMoonMesh = null;
      for (let i = 0; i < X.W.children.length; i++) {
        const o = X.W.children[i];
        if (o && o.isMesh && o.material === M.moon && o.geometry && o.geometry.type === 'SphereGeometry') {
          nbMoonMesh = o;
          break;
        }
      }
    }
    if (nbMoonMesh && nbMoonMesh.parent === X.W) {
      return { x: nbMoonMesh.position.x, z: nbMoonMesh.position.z, fromHook: false };
    }
    return null;
  };

  // 5) nb：跳上过月亮 + 猫船长 >= 3 + 踢过小月球，然后踢月撞猫尾或进猫尾区挨抽/逗留
  const watchNb = step => {
    if (isDone('nb')) return false;
    const L = mem();
    const curE5 = !!(G.once && G.once.e5);
    const e5JustFired = curE5 && !nbPrevE5;
    nbPrevE5 = curE5;

    if (nbArmedAt > 0) {
      if (G.stage !== 'hall' || G.route || G.T - nbArmedAt > 7.0) {
        nbArmedAt = -99;
      } else if (canLaunch()) {
        const launched = tryLaunch('nb', l => {
          l.nbKicked = 1;
          l.nbReady = 1;
        });
        if (launched) {
          nbArmedAt = -99;
          return true;
        }
      }
    }

    const hasCat = (L.cat || 0) >= 3 && !L.wagged;
    const hasMoon = !!(G.seen && G.seen.jump);
    if (!hasCat || !hasMoon || G.stage !== 'hall' || G.route) {
      nbTailStayT = 0;
      nbMoonPrevReady = false;
      return false;
    }

    // 探测小月球是否被踢动及是否撞入猫尾扫动带（猫尾在左墙 -6.05, -13，伸展至 x ≈ +2.65）
    const m = getHallMoon();
    let moonSpd = 0;
    let moonVz = 0;
    if (m) {
      if (m.fromHook) {
        moonSpd = Math.hypot(m.vx, m.vz);
        moonVz = m.vz;
        if (m.kick > 0 || Math.hypot(m.x - 0.85, m.z - (-9.6)) > 0.35 || moonSpd > 0.5) {
          L.nbKicked = 1;
        }
      } else {
        if (nbMoonPrevReady && step > 0) {
          const mvx = (m.x - nbMoonPrevX) / step;
          moonVz = (m.z - nbMoonPrevZ) / step;
          moonSpd = Math.hypot(mvx, moonVz);
        }
        nbMoonPrevX = m.x;
        nbMoonPrevZ = m.z;
        nbMoonPrevReady = true;
        if (Math.hypot(m.x - 0.85, m.z - (-9.6)) > 0.35 || moonSpd > 0.55) {
          L.nbKicked = 1;
        }
      }
    } else {
      nbMoonPrevReady = false;
    }

    const kicked = !!((G.once && G.once.e2) || L.moonOut || L.nbKicked);
    if (!kicked) return false;

    // 5a) 小月球撞中猫尾巴（进入猫尾带且在运动，或被猫尾瞬间抽飞，或刚播 e5）
    const moonHitTail = !!(
      e5JustFired ||
      (m && m.x < 2.95 && m.z > -14.8 && m.z < -11.0 && (moonSpd > 0.45 || Math.abs(m.z - (-13.0)) < 1.35)) ||
      (m && moonVz > 5.5 && m.z > -14.5 && m.z < -8.0)
    );

    // 5b) 玩家故意走入猫尾扫动带：被猫尾实打实抽中（loose.js: me.v.z += 7, me.shake = 0.22），或贴着猫尾逗留 1.6 秒
    const inTailBand = me.p.x < 2.65 && me.p.z > -14.6 && me.p.z < -11.2;
    const hitByTail = inTailBand && me.shake >= 0.15 && me.v.z > 3.8;
    if (inTailBand && me.on) {
      nbTailStayT += step;
    } else {
      nbTailStayT = Math.max(0, nbTailStayT - step * 1.2);
    }

    if (moonHitTail || hitByTail || nbTailStayT >= 1.6) {
      if (nbArmedAt < 0) nbArmedAt = G.T;
    }

    if (nbArmedAt > 0 && canLaunch()) {
      const launched = tryLaunch('nb', l => {
        l.nbKicked = 1;
        l.nbReady = 1;
      });
      if (launched) {
        nbArmedAt = -99;
        return true;
      }
    }
    return false;
  };

  // 6) nc：在 39 章大衣椅或 40 章空椅旁连续绕 2 圈，或连戳 39 章大衣椅 3~4 次
  const watchNc = step => {
    if (isDone('nc')) return false;
    const L = mem();

    if (ncArmedKind) {
      if (G.stage !== 'chapter' || (G.chapter !== 39 && G.chapter !== 40) || G.T - ncArmedAt > 7.0) {
        ncArmedKind = '';
      } else if (canLaunch()) {
        const kind = ncArmedKind;
        const launched = tryLaunch('nc', l => {
          l.ncSat = 1;
          if (kind === 'poke') l.ncPokes = Math.max(l.ncPokes || 0, 3);
          else l.ncOrbit = Math.max(l.ncOrbit || 0, 3);
          l.ncReady = 1;
        });
        if (launched) {
          ncArmedKind = '';
          return true;
        }
      }
    }

    if (G.stage !== 'chapter' || !me.on || inSubMiniGame()) {
      ncOrbitAcc = 0;
      ncOrbitPrevAng = null;
      return false;
    }

    let cx = 0, cz = 0, minR = 0.6, maxR = 3.8;
    if (G.chapter === 39) {
      cx = CH39_CHAIR_X;
      cz = CH39_CHAIR_Z;
      minR = 0.55;
      maxR = 3.8;
    } else if (G.chapter === 40) {
      cx = 0;
      cz = -5.2;
      minR = 0.80; // 40 章靠近 < 0.75 会直接触发坐下
      maxR = 3.8;
    } else {
      ncOrbitAcc = 0;
      ncOrbitPrevAng = null;
      return false;
    }

    const d = Math.hypot(me.p.x - cx, me.p.z - cz);
    const spd = Math.hypot(me.v.x, me.v.z);
    if (d >= minR && d <= maxR) {
      const ang = Math.atan2(me.p.z - cz, me.p.x - cx);
      if (ncOrbitPrevAng !== null) {
        const da = angDiff(ang, ncOrbitPrevAng);
        if (Math.abs(da) > 0.002 && Math.abs(da) < 1.2) {
          // 保持单向连续绕圈；若明显掉头反绕则清零重算，防止来回蹭步凑圈数
          if (ncOrbitAcc === 0 || Math.sign(da) === Math.sign(ncOrbitAcc)) {
            ncOrbitAcc += da;
          } else if (Math.abs(ncOrbitAcc) > 0.6) {
            ncOrbitAcc = da;
          } else {
            ncOrbitAcc += da;
          }
        }
      }
      ncOrbitPrevAng = ang;
      if (spd < 0.25) {
        ncOrbitIdleT += step;
        if (ncOrbitIdleT > 3.5) ncOrbitAcc *= Math.exp(-step * 1.4);
      } else {
        ncOrbitIdleT = 0;
      }

      const turns = Math.abs(ncOrbitAcc) / (Math.PI * 2);
      L.ncOrbit = Math.max(L.ncOrbit || 0, +turns.toFixed(2));
      if (turns >= 2.0) {
        if (!ncArmedKind) ncArmedAt = G.T;
        ncArmedKind = 'orbit';
      }
    } else if (d > maxR + 0.6) {
      ncOrbitAcc = 0;
      ncOrbitPrevAng = null;
      ncOrbitIdleT = 0;
    }

    if (ncArmedKind && canLaunch()) {
      const kind = ncArmedKind;
      const launched = tryLaunch('nc', l => {
        l.ncSat = 1;
        if (kind === 'poke') l.ncPokes = Math.max(l.ncPokes || 0, 3);
        else l.ncOrbit = Math.max(l.ncOrbit || 0, 3);
        l.ncReady = 1;
      });
      if (launched) {
        ncArmedKind = '';
        return true;
      }
    }
    return false;
  };

  // ==========================================================================
  // 每帧总入口：watch(dt)
  // ==========================================================================
  const watch = dt => {
    if (!dt || dt <= 0 || !Number.isFinite(dt)) return;
    const step = Math.min(dt, 0.05);

    // 若外部重置了 G.T（例如测试脚本重开时间线），同步纠正时间戳防永久锁死
    if (G.T < prevGT - 1.0) {
      lastTriggerT = -999;
      cooldownUntil = -999;
      activeLaunchT = -999;
      mtLastJumpT = -99;
      mtLastIntT = -99;
      ncLastPokeT = -99;
      ncPokeEventT = -99;
    }
    prevGT = G.T;

    // 追踪旁白连续安静时长，避开单帧切句毛刺
    quietFor = busy() ? 0 : (quietFor + step);

    // 追踪当前正在运行的玩法何时真正进入并结束
    if (activePlay) {
      if (PLAY_STAGES[G.stage]) {
        enteredPlayStage = true;
      } else if (enteredPlayStage) {
        // 玩法已退回主世界：保证距上次启动 >= 40s，且退回后至少留 12s 喘息看后果
        activePlay = null;
        enteredPlayStage = false;
        cooldownUntil = Math.max(lastTriggerT + COOLDOWN_SEC, G.T + AFTER_PLAY_BREATH_SEC);
        resetWorldTrackers();
      } else if (G.T - activeLaunchT > 5.0) {
        // 异常兜底：超过 5 秒仍未进入玩法场景，释放锁防止整局哑火
        activePlay = null;
        enteredPlayStage = false;
      }
    }

    // 切换世界或阶段时重置局部动作计时，防止跨场景脏状态残留
    if (X.W !== prevW || G.stage !== prevStage) {
      prevW = X.W;
      prevStage = G.stage;
      resetWorldTrackers();
    }

    // 玩法运行中或处于 40 秒冷却期内，只刷新基础感知，不累积可瞬发的怪动作
    if (!canCountNow()) {
      mtPrevAir = !!me.air;
      mtPrevGJumps = G.jumps || 0;
      mtPrevBusy = !!busy();
      mtPrevSaidLen = G.said ? G.said.length : 0;
      nbPrevE5 = !!(G.once && G.once.e5);
      return;
    }

    // 按场景专属性顺序逐一监测，同一帧命中一个立刻返回，保证同一时刻只启动一个
    if (watchDg(step)) return;
    if (watchNc(step)) return;
    if (watchNb(step)) return;
    if (watchNa(step)) return;
    if (watchWl(step)) return;
    watchMt(step);
  };

  return { watch };
};

/*
最可能出错的三处：
1. 启动淡出窗口（0.35~0.45 秒）与宿主原有协程的竞态：
   六个玩法的 run() 都先执行 yield fade(1, ...) 再调用 X.clearWorld() 清空 game.js 的全局 tasks 数组并另起主体协程。
   本文件虽在启动瞬间立刻占位 G.route 并设 me.on = false，但若宿主某个已在排队的协程（如 39/40 章收尾的 yield* K.home()、五星房自动跳进 praise() 或白纸到期跳进 margin()）恰好在这 0.4 秒淡出期间先一步调用了 clearWorld()，会把刚入队的 play.run() 清掉，导致该玩法被记为已触发却未能进入（5 秒兜底仅释放 activePlay 锁，不会重试同一玩法）。
2. 无钩子模式下 39 章大衣椅点击计数与非锁定鼠标/触屏事件的边界偏差：
   在不改 chapters.js 的前提下，nc 的“连戳大衣椅”通过 window 只读监听 mousedown/mouseup/touchend + 中心或点击位置射线距 (-3.0, 0.92, -8.3) <= 0.78m 来计数；
   如果在自由视角（未锁鼠标）下玩家对着大衣椅做了小幅短促拖拽（<10px）只想微调镜头，或者某些触屏设备对一次轻点同时派发 touchend 与延迟超过 0.24s 的兼容 mouseup，可能出现多计一次戳击或漏计一次的情况；此外若后续改动 39 章大衣椅或 40 章空椅坐标，需同步更新本文件里的固定坐标常量。
3. 与 plays/after.js 共存时的 G.L 字段覆写，以及连续旁白两句之间换气间隙的抢切：
   after.js 的 watch(dt) 也会每帧覆写 G.L.voidWait / paperStill 并维护 G.L.mtJumps / mtInterrupts；虽然本文件内部独立计数并在启动瞬间才写入目标值，但若宿主把 after.js 放在本文件之前或之后，且某句旁白刚说完处于 say(id, gap) 的 0.35~1.2 秒换气间隔中（此时 busy() 为 false 超过 0.14 秒），待发的 mt/nb/nc 可能会抢在连播的下一句旁白开口前切入玩法，把原定下一句剧情词带走。
*/

// 柳树跟屁队（贪吃蛇）—— 对应 batch3.txt 台词前缀 wl
//
// 读取的既有记忆：
//   G.seen.road         已在主走廊走偏踩出柳树巷（全城记住了莱特的走法）
//   G.bad === 1         五星房给一星后身后跟着四扇小门（或 me.follow 非空）
//   G.L.four / G.L.met  39 章按“4”后粘上来的木牌
//
// 本文件新加到 G.L 的记忆：
//   G.L.wl              1 = 已完成「柳树跟屁队」，when(L) 不再重复触发
//   G.L.wlRing          留在主走廊与后续章节角落的自转小门圈数（>=1 时可做月球/苹果切线弹射轨）
//   G.L.wlHalf          1 = 尾随物数量减半（另一半已留在原地自转）
//   G.L.wlReady         可选触发标记（若宿主仅通过 G.L 传递“已踩柳树巷且走过走廊中段”，可置 1）
//
// 接口：window.PLAY_wl = K => ({ run: function* () {...}, when: L => 布尔 })
window.PLAY_wl = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, X } = K;
  const V3 = T3.Vector3, $ = s => document.querySelector(s), R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const mem = () => G.L || (G.L = {});

  // 若 window.LINES 尚未合入 wl1..wl9，按 batch3.txt 兜底补齐（不覆盖已有条目）
  const WL_LINES = {
    wl1: ['The town voted to walk as Wright walks.|Do lead on. They are rather close.', '全城投票要照莱特走。|往前带路吧，他们贴得挺紧。'],
    wl2: ['Another joins the line.|Popularity does take up corridor space.', '又多一个跟上来的。|人缘太好，走廊都显窄了。'],
    wl3: ['Wright trusts the straight line.|A bold faith, with a wall ahead.', '莱特很信任走直线。|前面有墙还这么稳，佩服。'],
    wl4: ['Hurrying only makes them trot faster.|You set the pace, after all.', '跑快了，他们只会小跑着追。|毕竟步子是你定的。'],
    wl5: ['Your own footprints again.|Waste not, want not, as the town says.', '又是你自己刚留的脚印。|全城讲究节俭，一点不糟蹋。'],
    wl6: ['Wright met his own past.|Splendid. They agree so well they loop.', '莱特撞上自己的旧路了。|好极了，默契到自己转起圈来。'],
    wl7: ['See how nicely they march without you.|Quite self-sufficient now.', '瞧，离了你他们照样走得齐。|已经完全能自理了。'],
    wl8: ['The door gave way to public demand.|Step out of the circle, Wright.', '红门拗不过群众热情，让开了。|莱特，迈出圈子走吧。'],
    wl9: ['Half your followers stayed behind to spin.|Try kicking the moon in.', '一半跟屁虫留原地转圈了。|有空把小月球踢进去试试。'],
    wl10: ["Wright let go of his own queue.|Fine, I'll steer them. We'll skip the door twice.", '莱特把那串队伍撒手甩给我了。|行，我替他带。路过门框也不往里拐。'],
    wl11: ["Wright keeps rubbing his doors down my skirting.|That's fresh gloss. Next scrape, I narrow the hall.", '莱特净领着那串小门蹭我踢脚线。|那是昨天刚刷的漆。再蹭，我把走廊收窄。'],
    wl12: ['Those apples fell in that curve by pure chance.|Nobody is hinting at his tail. Not loudly.', '那几颗苹果纯属自己摔成弯的。|我手可没碰过，更没拿它往他尾巴根那儿指。'],
    wl13: ['That loose ring just ate my good apple.|I saved it for Wright. Not the spare parts.', '那截断圈把我的好苹果抢吃了。|明明留给莱特的，谁让这帮边角料上桌了。']
  };
  const ensureLines = () => {
    if (!X.L) return;
    for (const k in WL_LINES) if (!X.L[k]) X.L[k] = WL_LINES[k];
  };

  // 俯视贪吃蛇主场景（在 clearWorld 之后作为独立新任务启动）
  function* scene() {
    ensureLines();
    const W = X.W, L = mem();
    const la = G.last, lp = G.loop;
    G.stage = G.route = 'willow';
    G.last = la;
    G.loop = lp;
    X.H = { solid: false, walls: [], Ln: 0 };
    X.floor(() => 0);
    X.clamp(null);
    X.sky(0xd6d3cb, 45, 165);
    X.sun(new V3(.12, 1, .18).normalize(), 1.25);
    X.hemi.intensity = 1.9;
    X.hemi.groundColor.set(0xe2dccf);

    // 释放可能存在的指针锁定，绝不主动锁鼠标
    try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e) {}

    // 状态与统一清理器（离开前必须调用，确保不残留监听、镜头、任务或画布状态）
    let alive = true, phase = 'intro', wantDash = false, cleaned = false;
    const onMouse = e => {
      if (!alive || G.stage !== 'willow') { cleanup(); return; }
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      if (e.type === 'mousedown' && e.button === 0) {
        e.stopImmediatePropagation();
        if (phase === 'play') wantDash = true;
      } else if (e.type === 'mouseup' && e.button === 0) {
        e.stopImmediatePropagation();
      }
    };
    const tapL = {};
    const onTouch = e => {
      if (!alive || G.stage !== 'willow') { cleanup(); return; }
      if (phase !== 'play') return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      if (e.type === 'touchstart') {
        for (const t of e.changedTouches) {
          if (t.clientX < innerWidth * .42) tapL[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now() };
        }
      } else {
        for (const t of e.changedTouches) {
          const q = tapL[t.identifier];
          if (!q) continue;
          if (e.type === 'touchend' && performance.now() - q.t < 240 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 14) {
            wantDash = true;
          }
          delete tapL[t.identifier];
        }
      }
    };
    addEventListener('mousedown', onMouse, true);
    addEventListener('mouseup', onMouse, true);
    addEventListener('touchstart', onTouch, { passive: true });
    addEventListener('touchend', onTouch, { passive: true });
    addEventListener('touchcancel', onTouch, { passive: true });

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      removeEventListener('mousedown', onMouse, true);
      removeEventListener('mouseup', onMouse, true);
      removeEventListener('touchstart', onTouch);
      removeEventListener('touchend', onTouch);
      removeEventListener('touchcancel', onTouch);
      X.lens(null);
      X.clamp(null);
      G.tick = null;
      me.look = null;
      me.eye = 1.62;
      me.roll = 0;
    };

    // 顺序旁白队列：绝不打断正在说的一句
    const qLines = [], queued = {};
    let lastBeatT = G.T, lastSpeakEndT = G.T, sayBusy = false;
    const talk = (id, gap = .3) => {
      if (!alive || queued[id] || !X.L || !X.L[id]) return;
      queued[id] = 1;
      qLines.push([id, gap]);
    };
    run(function* () {
      while (alive && G.stage === 'willow') {
        if (!qLines.length || busy()) { yield 0; continue; }
        const [id, gap] = qLines.shift();
        sayBusy = true;
        lastBeatT = G.T;
        yield* say(id, gap);
        sayBusy = false;
        lastBeatT = G.T;
      }
    });

    // ---- 局部材质与复用几何体模型（零贴图、零外部图，仅复用 K 材质与 three.js 几何体）
    const redMat = new T3.MeshStandardMaterial({ color: 0xb3382a, roughness: .38 });
    const stemMat = new T3.MeshStandardMaterial({ color: 0x4d3a28, roughness: .9 });
    const dotMat = new T3.MeshBasicMaterial({ color: 0xffffff });
    const coneMat = new T3.MeshBasicMaterial({ color: 0xb5533c });
    const shMat = new T3.MeshBasicMaterial({ color: 0x2b2a28, transparent: true, opacity: .48, depthWrite: false });
    const fpMat = new T3.MeshBasicMaterial({ color: 0xfbfaf5, transparent: true, opacity: .88, depthWrite: false });
    const ringMat = new T3.MeshBasicMaterial({ color: 0x2b2a28, transparent: true, opacity: .24, depthWrite: false });
    const outMat = new T3.MeshStandardMaterial({ color: 0xcfcabd, roughness: 1 });
    // 单次生成“4”字牌材质供所有小木牌共享，避免重复创建画布纹理
    const cardTpl = label([['4', .54, .84, '#2b2927', 700]], .34, .28, { bg: '#f6f3ea' });
    const cardFaceMat = cardTpl.material;
    cardTpl.geometry.dispose();

    const mkApple = (sc = 1.65) => {
      const a = new T3.Group();
      const b = new T3.Mesh(new T3.SphereGeometry(.085, 16, 12), redMat);
      b.scale.y = .9;
      b.position.y = .08;
      b.castShadow = true;
      const s = new T3.Mesh(new T3.CylinderGeometry(.006, .008, .06, 6), stemMat);
      s.position.y = .17;
      s.rotation.z = .3;
      const sh = new T3.Mesh(new T3.CircleGeometry(.11, 16), shMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = .008;
      a.add(b, s, sh);
      a.scale.setScalar(sc);
      return a;
    };
    const mkChair = (sc = .72) => {
      const g = new T3.Group();
      box(.52, .06, .52, M.door, 0, .46, 0, g);
      box(.52, .56, .05, M.door, 0, .80, .235, g);
      for (const x of [-.22, .22]) for (const z of [-.22, .22]) box(.05, .45, .05, M.door, x, .225, z, g);
      g.scale.setScalar(sc);
      return g;
    };
    const mkCard = (sc = .84) => {
      const g = new T3.Group();
      box(.024, .50, .024, M.frame, 0, .25, 0, g);
      box(.36, .30, .022, M.white, 0, .60, 0, g);
      const fg = new T3.PlaneGeometry(.34, .28);
      for (const s of [1, -1]) {
        const p = new T3.Mesh(fg, cardFaceMat);
        p.position.set(0, .60, s * .013);
        if (s < 0) p.rotation.y = Math.PI;
        g.add(p);
      }
      g.scale.setScalar(sc);
      return g;
    };
    const mkMiniDoor = (sc = .92) => {
      const d = door(.38, .74, null);
      d.scale.setScalar(sc);
      return d;
    };
    const mkFootprint = () => {
      const g = new T3.Group();
      const ring = new T3.Mesh(new T3.RingGeometry(.17, .23, 20), shMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = .012;
      g.add(ring);
      for (const [ox, oz] of [[-.07, -.05], [.07, .06]]) {
        const s = new T3.Mesh(new T3.CircleGeometry(.065, 14), fpMat);
        s.rotation.x = -Math.PI / 2;
        s.scale.set(.72, 1.35, 1);
        s.position.set(ox, .016, oz);
        g.add(s);
      }
      return g;
    };
    const mkNode = kind => {
      const o = kind === 'door' ? mkMiniDoor() : kind === 'card' ? mkCard() : mkChair();
      return { o, kind, ph: R() * 6.28, x: 0, z: 0, a: 0 };
    };

    // ---- 搭建走廊格网场地（参考 chairs() 比例与质感）
    const CS = 1.0, NX = 10, NZ = 12, HX = NX * CS / 2, HZ = NZ * CS / 2, WH = 1.55;
    const fl = K.tile(box(NX * CS, .12, NZ * CS, M.floor, 0, -.06, 0, W), NX * CS, NZ * CS);
    fl.castShadow = false;
    for (let i = 1; i < NX; i++) box(.022, .004, NZ * CS, M.trim, i * CS - HX, .003, 0, W).castShadow = false;
    for (let j = 1; j < NZ; j++) box(NX * CS, .004, .022, M.trim, 0, .003, j * CS - HZ, W).castShadow = false;
    // 中轴地毯带，呼应主走廊
    K.tile(box(2.0, .008, NZ * CS - .2, M.path, 0, .004, 0, W), 2, NZ * CS).castShadow = false;
    const out = new T3.Mesh(new T3.PlaneGeometry(110, 110), outMat);
    out.rotation.x = -Math.PI / 2;
    out.position.y = -.13;
    out.receiveShadow = true;
    W.add(out);

    // 四周矮墙与踢脚线（北墙居中留红门门洞）
    const dw = 1.32;
    for (const s of [-1, 1]) {
      box(.18, WH, NZ * CS + .32, M.wall, s * (HX + .09), WH / 2, 0, W);
      box(.05, .12, NZ * CS, M.trim, s * (HX - .02), .06, 0, W);
    }
    box(NX * CS + .32, WH, .18, M.wall, 0, WH / 2, HZ + .09, W);
    box(NX * CS, .12, .05, M.trim, 0, .06, HZ - .02, W);
    const nw = HX - dw / 2;
    for (const s of [-1, 1]) {
      box(nw + .16, WH, .18, M.wall, s * (dw / 2 + nw / 2 + .08), WH / 2, -HZ - .09, W);
      box(nw, .12, .05, M.trim, s * (dw / 2 + nw / 2), .06, -HZ + .02, W);
    }
    // 门后白色出口落脚台与红门
    const exitPad = box(4.6, .10, 4.4, M.path, 0, -.055, -HZ - 2.2, W);
    exitPad.castShadow = false;
    const exitGlow = new T3.Mesh(new T3.PlaneGeometry(1.5, 2.5), M.lamp);
    exitGlow.position.set(0, 1.25, -HZ - 1.5);
    W.add(exitGlow);
    const redDoor = door(1.15, 2.25, 'THE END');
    redDoor.position.set(0, 0, -HZ - .02);
    W.add(redDoor);

    // 进场第一人称阶段的天花板与上部墙体（升俯视时隐藏）
    const upper = [];
    const ceil = box(NX * CS + .2, .10, NZ * CS + .2, M.panel, 0, 3.6, 0, W);
    ceil.castShadow = false;
    upper.push(ceil);
    for (const [w_, d_, x_, z_] of [
      [NX * CS + .3, .18, 0, -HZ - .09],
      [NX * CS + .3, .18, 0, HZ + .09],
      [.18, NZ * CS + .3, -HX - .09, 0],
      [.18, NZ * CS + .3, HX + .09, 0]
    ]) {
      const u = box(w_, 2.05, d_, M.wall, x_, WH + 1.025, z_, W);
      u.castShadow = false;
      upper.push(u);
    }

    // 地面黑色微缩柳树巷轨迹（复用 G.trail 或生成微缩弯道）
    const micro = new T3.Group();
    const rawTrail = (G.trail && G.trail.length > 6)
      ? G.trail.map(q => [clamp(q[0] * .05, -2.6, 2.6), clamp(q[1] * .05, -2.6, 2.6)])
      : Array.from({ length: 28 }, (_, i) => {
          const u = i / 27;
          return [Math.sin(u * 5.2) * 1.45 + Math.cos(u * 2.1) * .4, (u - .5) * 4.8];
        });
    for (const [qx, qz] of rawTrail) {
      const b = box(.09, .012, .09, M.dark, qx, .006, qz, micro);
      b.castShadow = false;
    }
    micro.position.set(0, -.03, .4);
    W.add(micro);

    // 红门前堆积的杂物（待两圈自转小队撞散）
    const clutter = [];
    const clutterSpecs = [
      ['chair', -.55, -HZ + .68, .4],
      ['chair', .52, -HZ + .72, -.7],
      ['card', -.05, -HZ + .58, .15],
      ['door', -.92, -HZ + .86, .55],
      ['card', .88, -HZ + .92, -.45],
      ['chair', .08, -HZ + 1.05, 1.3]
    ];
    for (const [k, cx, cz, ry] of clutterSpecs) {
      const o = k === 'chair' ? mkChair(.66) : k === 'card' ? mkCard(.78) : mkMiniDoor(.78);
      o.position.set(cx, 0, cz);
      o.rotation.y = ry;
      W.add(o);
      clutter.push({ o, x: cx, z: cz, ry, scattered: false });
    }

    // 主角俯视标记：白圆点 + 半透明底影 + 朝向小三角锥
    const headDot = new T3.Mesh(new T3.CircleGeometry(.21, 28), dotMat);
    headDot.rotation.x = -Math.PI / 2;
    headDot.position.y = .48;
    const headSh = new T3.Mesh(new T3.CircleGeometry(.33, 28), shMat);
    headSh.rotation.x = -Math.PI / 2;
    headSh.position.y = .018;
    const headConeGeo = new T3.ConeGeometry(.13, .32, 16);
    headConeGeo.rotateX(Math.PI / 2); // 几何体预先放平使锥尖沿局部 +Z，绕 Y 旋转即可精准指向行进方向
    const headCone = new T3.Mesh(headConeGeo, coneMat);
    headCone.position.y = .48;
    const headG = new T3.Group();
    headG.add(headDot, headSh, headCone);
    headG.visible = false;
    W.add(headG);

    // ---- 初始位置、历史轨迹与四节尾随物
    let hx = 0, hz = 2.6, dirX = 0, dirZ = -1, headAng = Math.PI;
    me.p.set(hx, 0, hz);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = 0;
    me.on = false;

    const SEG_GAP = .62, HEAD_GAP = .82;
    const trail = [];
    let totalS = 0;
    for (let i = 0; i <= 40; i++) {
      const back = (40 - i) * .12;
      trail.push({ x: hx, z: hz + back, a: Math.PI, s: i * .12 });
    }
    totalS = trail[trail.length - 1].s;

    const sampleTrail = targetS => {
      if (targetS <= trail[0].s) return trail[0];
      const last = trail[trail.length - 1];
      if (targetS >= last.s) return last;
      let lo = 0, hi = trail.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (trail[mid].s <= targetS) lo = mid; else hi = mid;
      }
      const p0 = trail[lo], p1 = trail[hi], ds = p1.s - p0.s || 1e-4;
      const u = clamp((targetS - p0.s) / ds, 0, 1);
      return {
        x: lerp(p0.x, p1.x, u),
        z: lerp(p0.z, p1.z, u),
        a: p0.a + angDiff(p1.a, p0.a) * u
      };
    };

    const followers = [];
    const kindSeq = G.bad === 1 ? ['door', 'door', 'door', 'chair', 'card'] : ['card', 'door', 'chair', 'door', 'card'];
    let kindIdx = 0;
    const addFollower = (popAnim = true) => {
      const k = kindSeq[kindIdx++ % kindSeq.length];
      const node = mkNode(k);
      const sp = sampleTrail(totalS - (HEAD_GAP + followers.length * SEG_GAP));
      node.x = sp.x;
      node.z = sp.z;
      node.a = sp.a;
      node.o.position.set(node.x, 0, node.z);
      node.o.rotation.y = node.a;
      W.add(node.o);
      if (popAnim) {
        const ts = node.o.scale.x;
        node.o.scale.setScalar(.01);
        tween(.32, e => { node.o.scale.setScalar(Math.max(.01, ts * e)); }, X.back);
      }
      followers.push(node);
      return node;
    };

    // 淡入画面（兼容从黑屏进入或从当前走廊淡入）
    const fEl = $('#fade');
    const bgCol = (fEl && fEl.style.background) || '#efece6';
    fade(0, .55, bgCol);
    yield .35;

    // 进场演出：黑色微缩轨迹浮出地面，脚后跟陆续冒出四节尾随物顶着主角往前推
    FX.tick();
    tween(.65, k => { micro.position.y = lerp(-.03, .008, k); });
    for (let i = 0; i < 4; i++) {
      addFollower(true);
      FX.pop();
      yield .16;
    }
    talk('wl1', .35);
    yield .35;

    // 镜头平滑升至高空俯视（参考 chairs()，兼顾横屏电脑与竖屏手机）
    const A0 = X.cam.position.clone(), Q0 = X.cam.quaternion.clone(), ob = new T3.PerspectiveCamera();
    let camK = 0, exitCamK = 0, camMode = 'rise';
    const fpPos = new V3(), fpQuat = new T3.Quaternion();
    const updateOverhead = () => {
      const asp = Math.max(.42, X.cam.aspect || 1);
      const f = Math.max(1, .68 / asp);
      ob.position.set(0, 13.8 * f, 3.1 * f);
      ob.lookAt(0, 0, -.35);
    };
    X.lens(() => {
      updateOverhead();
      if (camMode === 'rise') {
        X.cam.position.lerpVectors(A0, ob.position, camK);
        X.cam.quaternion.slerpQuaternions(Q0, ob.quaternion, camK);
      } else if (camMode === 'top') {
        X.cam.position.copy(ob.position);
        X.cam.quaternion.copy(ob.quaternion);
      } else if (camMode === 'drop') {
        X.cam.position.lerpVectors(ob.position, fpPos, exitCamK);
        X.cam.quaternion.slerpQuaternions(ob.quaternion, fpQuat, exitCamK);
      }
    });
    for (const u of upper) u.visible = false;
    headG.visible = true;
    headG.position.set(hx, 0, hz);
    headCone.position.set(Math.sin(headAng) * .30, .48, Math.cos(headAng) * .30);
    headCone.rotation.y = headAng;
    FX.rise();
    yield tween(1.35, k => { camK = k; });
    camMode = 'top';

    // ---- 场上可拾取物件（红苹果、散落木牌、十节后刷出的旧脚印）
    const items = [];
    const margin = .72;
    const isClearSpot = (x, z) => {
      if (z < -HZ + 1.6 && Math.abs(x) < 1.8) return false; // 避开红门前杂物区
      if (Math.hypot(x - hx, z - hz) < 1.5) return false;
      for (const it of items) if (Math.hypot(it.x - x, it.z - z) < 1.0) return false;
      return true;
    };
    const spawnItem = (kind, gx, gz, ang = 0) => {
      let x = gx, z = gz;
      if (x === undefined || z === undefined) {
        for (let tries = 0; tries < 24; tries++) {
          const rx = (R() * 2 - 1) * (HX - 1.0);
          const rz = -HZ + 1.8 + R() * (NZ * CS - 2.8);
          if (isClearSpot(rx, rz)) { x = rx; z = rz; break; }
        }
        if (x === undefined) { x = (R() * 2 - 1) * (HX - 1.2); z = (R() * 2 - 1) * (HZ - 2.0); }
      }
      x = clamp(x, -HX + margin, HX - margin);
      z = clamp(z, -HZ + 1.5, HZ - margin);
      const o = kind === 'apple' ? mkApple(1.65) : kind === 'card' ? mkCard(.78) : mkFootprint();
      o.position.set(x, 0, z);
      o.rotation.y = ang || (R() * 6.28);
      W.add(o);
      const ts = o.scale.x;
      o.scale.setScalar(.01);
      tween(.28, k => { o.scale.setScalar(Math.max(.01, ts * k)); }, X.back);
      const it = { o, kind, x, z, ph: R() * 6.28, baseScale: ts, born: G.T };
      items.push(it);
      lastBeatT = G.T;
      return it;
    };
    const removeItem = it => {
      const idx = items.indexOf(it);
      if (idx >= 0) items.splice(idx, 1);
      W.remove(it.o);
    };

    // 初始刷出三颗红苹果与两块散落木牌
    spawnItem('apple', -2.4, -1.2);
    spawnItem('apple', 2.4, .4);
    spawnItem('apple', -.4, -3.2);
    spawnItem('card', 3.0, -2.6);
    spawnItem('card', -3.0, 2.2);

    // ---- 断尾后留在原地自转、会主动抢苹果与顶杂物的闭环小队
    const loops = [];
    const createLoop = cutIndex => {
      const keepMin = Math.min(3, Math.max(2, followers.length - 4));
      let idx = clamp(cutIndex, keepMin, Math.max(keepMin, followers.length - 4));
      const taken = followers.splice(idx);
      while (taken.length < 5) {
        const extra = mkNode(kindSeq[kindIdx++ % kindSeq.length]);
        extra.x = taken.length ? taken[taken.length - 1].x : hx;
        extra.z = taken.length ? taken[taken.length - 1].z : hz;
        W.add(extra.o);
        taken.push(extra);
      }
      let cx = 0, cz = 0;
      for (const n of taken) { cx += n.x; cz += n.z; }
      cx /= taken.length;
      cz /= taken.length;
      const rad = clamp(taken.length * .145, .82, 1.48);
      cx = clamp(cx, -HX + rad + .35, HX - rad - .35);
      cz = clamp(cz, -HZ + rad + 1.3, HZ - rad - .35);

      const floorRing = new T3.Mesh(new T3.RingGeometry(rad - .06, rad + .06, 36), ringMat);
      floorRing.rotation.x = -Math.PI / 2;
      floorRing.position.set(cx, .014, cz);
      W.add(floorRing);

      const lpObj = {
        nodes: taken,
        cx, cz,
        rad,
        ang: 0,
        w: (loops.length % 2 ? -1 : 1) * 1.95,
        ring: floorRing,
        rushDoor: false,
        parkTarget: null
      };
      loops.push(lpObj);
      FX.ding();
      FX.bump();
      me.shake = .08;
      lastBeatT = G.T;
      return lpObj;
    };

    const stepLoops = dt => {
      for (const lpObj of loops) {
        lpObj.ang += lpObj.w * dt;
        // 目标移动：收尾退到走廊两侧，两圈齐聚时冲向红门杂物，平时去抢最近的苹果
        let tx = lpObj.cx, tz = lpObj.cz, sp = .95;
        if (lpObj.parkTarget) {
          tx = lpObj.parkTarget[0];
          tz = lpObj.parkTarget[1];
          sp = 2.4;
        } else if (lpObj.rushDoor) {
          tx = (loops.indexOf(lpObj) % 2 ? .55 : -.55);
          tz = -HZ + 1.1;
          sp = 3.2;
        } else {
          let best = null, bd = 1e9;
          for (const it of items) {
            if (it.kind !== 'apple') continue;
            const d = Math.hypot(it.x - lpObj.cx, it.z - lpObj.cz);
            if (d < bd) { bd = d; best = it; }
          }
          if (best) { tx = best.x; tz = best.z; sp = 1.05; }
        }
        const dx = tx - lpObj.cx, dz = tz - lpObj.cz, dist = Math.hypot(dx, dz);
        if (dist > .08) {
          const step = Math.min(dist, sp * dt);
          lpObj.cx = clamp(lpObj.cx + dx / dist * step, -HX + lpObj.rad + .25, HX - lpObj.rad - .25);
          lpObj.cz = clamp(lpObj.cz + dz / dist * step, -HZ + lpObj.rad + .35, HZ - lpObj.rad - .25);
        }
        lpObj.ring.position.set(lpObj.cx, .014, lpObj.cz);

        const N = lpObj.nodes.length;
        for (let i = 0; i < N; i++) {
          const n = lpObj.nodes[i];
          const a = lpObj.ang + (i / N) * Math.PI * 2;
          n.x = lpObj.cx + Math.cos(a) * lpObj.rad;
          n.z = lpObj.cz + Math.sin(a) * lpObj.rad;
          const tanA = Math.atan2(-Math.sin(a) * Math.sign(lpObj.w), Math.cos(a) * Math.sign(lpObj.w));
          n.o.position.set(n.x, Math.abs(Math.sin(G.T * 7.5 + n.ph)) * .045, n.z);
          n.o.rotation.y = tanA;
          n.o.rotation.z = Math.sin(G.T * 7.5 + n.ph) * .11;
          if (n.o.leaf) n.o.leaf.rotation.y = .18 + .28 * Math.abs(Math.sin(G.T * 6 + n.ph));
        }

        // 自转小队主动抢地上冒出的苹果
        if (phase === 'play' && !lpObj.rushDoor) {
          for (const it of [...items]) {
            if (it.kind !== 'apple') continue;
            if (Math.hypot(it.x - lpObj.cx, it.z - lpObj.cz) < lpObj.rad + .36) {
              removeItem(it);
              if (loops.indexOf(lpObj) === 0) loopAteApple = true;
              FX.tick();
              tone(620 + loops.length * 60, .18, .06);
              if (lpObj.nodes.length < 10) {
                const add = mkNode(kindSeq[kindIdx++ % kindSeq.length]);
                add.o.position.set(lpObj.cx, 0, lpObj.cz);
                W.add(add.o);
                lpObj.nodes.push(add);
              }
              spawnItem('apple');
              break;
            }
          }
        }
      }
    };

    const scatterClutter = () => {
      FX.slam(.75);
      me.shake = .12;
      lastBeatT = G.T;
      clutter.forEach((c, i) => {
        if (c.scattered) return;
        c.scattered = true;
        const side = i % 2 ? 1 : -1;
        const x0 = c.o.position.x, z0 = c.o.position.z, r0 = c.o.rotation.y;
        const tx = side * (2.2 + (i % 3) * .85), tz = -HZ + 1.3 + (i % 3) * .55;
        tween(.75 + (i % 3) * .1, k => {
          c.o.position.set(lerp(x0, tx, k), Math.sin(k * Math.PI) * .95, lerp(z0, tz, k));
          c.o.rotation.y = r0 + side * k * 2.8;
          c.o.rotation.z = side * k * 1.15;
        }, ease, () => FX.tick());
      });
    };

    // 引导弧线：队伍满 20 节或耗时过久时，把新苹果排成引向尾部中段的弧线
    let arcSpawned = false;
    const spawnGuidingArc = () => {
      if (arcSpawned || followers.length < 6) return;
      arcSpawned = true;
      const mid = followers[Math.floor(followers.length * .62)];
      const mx = (hx + mid.x) / 2 + (hx >= 0 ? -.9 : .9);
      const mz = (hz + mid.z) / 2;
      for (let i = 1; i <= 4; i++) {
        const u = i / 5, q = 1 - u;
        const ax = q * q * hx + 2 * q * u * mx + u * u * mid.x;
        const az = q * q * hz + 2 * q * u * mz + u * u * mid.z;
        spawnItem('apple', ax, az);
      }
      FX.pop();
    };

    // 清掉进场前可能残留的跳跃标记
    X.jump();

    // ---- 贪吃蛇主循环
    phase = 'play';
    const startT = G.T;
    let tPrev = G.T, idleT = 0, straightT = 0, dashT = 0, dashCd = 0;
    let dashes = 0, wallScrapes = 0, eaten = 0, cuts = 0, lastCutT = -99, loopAteApple = false;
    let footAcc = 0, clatterT = 0, rushStartT = -1, clutterCleared = false;
    let footprintsOn = false, autoSteerT = 0;

    const tryFiller = () => {
      if (busy() || sayBusy || qLines.length) return;
      const silentT = G.T - lastSpeakEndT;
      // 条件触发（batch5）
      if (arcSpawned && cuts === 0 && !queued.wl12 && silentT >= 1.0) { talk('wl12'); return; }
      if (cuts === 1 && !queued.wl13 && loopAteApple && silentT >= 7.5) { talk('wl13'); return; }
      if (idleT >= 15 && cuts === 0 && !queued.wl10 && silentT >= 7.5) { talk('wl10'); return; }
      if (wallScrapes >= 8 && cuts < 2 && !queued.wl11 && silentT >= 7.5) { talk('wl11'); return; }
      // 8 秒冷场兜底：距上一句说完超 7.5 秒且无人说话，按当前场景最不违和顺序补一句
      if (silentT >= 7.5) {
        const order = cuts >= 1
          ? ['wl13', 'wl11', 'wl12', 'wl10']
          : idleT >= 5
            ? ['wl10', 'wl11', 'wl12', 'wl13']
            : wallScrapes >= 2
              ? ['wl11', 'wl12', 'wl10', 'wl13']
              : ['wl11', 'wl12', 'wl10', 'wl13'];
        const true_ = { wl10: idleT >= 5 && cuts === 0, wl11: wallScrapes >= 2, wl12: arcSpawned && cuts === 0, wl13: loopAteApple };
        for (const id of order) {
          if (!true_[id]) continue;
          if (!queued[id]) { talk(id); return; }
        }
      }
    };

    const tryTurn = (nx, nz, manual) => {
      if (nx === 0 && nz === 0) return false;
      // 禁止原地 180 度折返
      if (nx * dirX + nz * dirZ < -.5) return false;
      if (nx === dirX && nz === dirZ) return false;
      dirX = nx;
      dirZ = nz;
      straightT = 0;
      if (manual) idleT = 0;
      if (followers.length >= 10 && G.T - clatterT > .32) {
        clatterT = G.T;
        FX.tick();
      }
      return true;
    };

    for (;;) {
      yield 0;
      if (!alive) { cleanup(); return; }
      const dt = Math.min(.05, Math.max(0, G.T - tPrev));
      tPrev = G.T;
      if (dt <= 0) continue;

      const elapsed = G.T - startT;
      if (busy()) lastSpeakEndT = G.T;
      const k = G.key, st = X.stick();

      // 读取电脑 WASD/方向键 与 手机左摇杆转向
      let inX = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      let inZ = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
      let manualInput = false;
      if (inX !== 0 || inZ !== 0) {
        manualInput = true;
        if (Math.abs(inX) >= Math.abs(inZ)) tryTurn(Math.sign(inX), 0, true);
        else tryTurn(0, Math.sign(inZ), true);
      } else if (Math.hypot(st[0], st[1]) > .34) {
        manualInput = true;
        if (Math.abs(st[0]) >= Math.abs(st[1])) tryTurn(Math.sign(st[0]), 0, true);
        else tryTurn(0, Math.sign(st[1]), true);
      }

      // 冲刺：空格 / 鼠标左键 / 手机跳或点屏幕
      if (X.jump()) wantDash = true;
      if (dashCd > 0) dashCd -= dt;
      if (dashT > 0) dashT -= dt;
      if (wantDash) {
        wantDash = false;
        idleT = 0;
        if (dashCd <= 0) {
          dashT = .22;
          dashCd = .62;
          dashes++;
          FX.pop();
          lastBeatT = G.T;
          // 脚下小波纹
          const wf = new T3.Mesh(new T3.CircleGeometry(.18, 18), shMat.clone());
          wf.rotation.x = -Math.PI / 2;
          wf.position.set(hx, .02, hz);
          W.add(wf);
          tween(.32, q => { wf.scale.setScalar(1 + q * 2.2); wf.material.opacity = .42 * (1 - q); }, ease, () => {
            W.remove(wf);
            wf.geometry.dispose();
            wf.material.dispose();
          });
          if (dashes >= 2) talk('wl4');
        }
      }

      if (!manualInput) {
        idleT += dt;
        straightT += dt;
      } else {
        idleT = 0;
      }

      // 超过 6 秒不转向发呆 -> wl3
      if (straightT > 6.0) talk('wl3');

      // 彻底松手发呆超 12 秒 -> 温和自动引导，沿边兜圈并撞向自己尾巴
      if (idleT > 12.0 && rushStartT < 0) {
        autoSteerT += dt;
        if (autoSteerT > .55) {
          autoSteerT = 0;
          let tx = null, tz = null;
          if (followers.length >= 7) {
            const targetNode = followers[Math.floor(followers.length * .62)];
            tx = targetNode.x;
            tz = targetNode.z;
          } else {
            let best = null, bd = 1e9;
            for (const it of items) {
              const d = Math.hypot(it.x - hx, it.z - hz);
              if (d < bd) { bd = d; best = it; }
            }
            if (best) { tx = best.x; tz = best.z; }
          }
          if (tx !== null) {
            const dx = tx - hx, dz = tz - hz;
            const cands = Math.abs(dx) > Math.abs(dz)
              ? [[Math.sign(dx), 0], [0, Math.sign(dz || 1)]]
              : [[0, Math.sign(dz)], [Math.sign(dx || 1), 0]];
            for (const [cx, cz] of cands) {
              if (tryTurn(cx, cz, false)) break;
            }
          }
        }
      }

      // 匀速自动前行（随节数略微提速，冲刺时短加速）
      const paceScale = X.coarse ? .92 : 1.0;
      const baseSpeed = clamp(2.65 + (followers.length - 4) * .075, 2.55, 3.85) * paceScale;
      const speed = baseSpeed * (dashT > 0 ? 2.15 : 1.0);
      const stepDist = speed * dt;
      hx += dirX * stepDist;
      hz += dirZ * stepDist;

      // 贴墙绝不判死，顺墙自然挤成大弯
      const limX = HX - margin, limZ = HZ - margin, limN = -HZ + (clutterCleared ? .68 : 1.38);
      let scraped = false;
      if (hx > limX) {
        hx = limX;
        dirX = 0; dirZ = hz > 0 ? -1 : 1;
        scraped = true;
      } else if (hx < -limX) {
        hx = -limX;
        dirX = 0; dirZ = hz < 0 ? 1 : -1;
        scraped = true;
      }
      if (hz > limZ) {
        hz = limZ;
        dirZ = 0; dirX = hx < 0 ? 1 : -1;
        scraped = true;
      } else if (hz < limN) {
        hz = limN;
        dirZ = 0; dirX = hx > 0 ? -1 : 1;
        scraped = true;
      }
      if (scraped) {
        wallScrapes++;
        FX.tick();
        me.shake = Math.max(me.shake, .018);
      }

      // 同步主角坐标与朝向标记
      me.p.set(hx, 0, hz);
      me.v.set(0, 0, 0);
      const wantAng = Math.atan2(dirX, dirZ);
      headAng += angDiff(wantAng, headAng) * Math.min(1, dt * 16);
      headG.position.set(hx, 0, hz);
      headCone.position.set(Math.sin(headAng) * (.31 + (dashT > 0 ? .09 : 0)), .48, Math.cos(headAng) * (.31 + (dashT > 0 ? .09 : 0)));
      headCone.rotation.y = headAng;
      headCone.scale.setScalar(dashT > 0 ? 1.25 : 1.0);

      // 写入历史轨迹队列并按弧长采样排布尾随物
      const prevPt = trail[trail.length - 1];
      const ds = Math.hypot(hx - prevPt.x, hz - prevPt.z);
      if (ds > .005) {
        totalS += ds;
        trail.push({ x: hx, z: hz, a: headAng, s: totalS });
        while (trail.length > 8 && totalS - trail[0].s > 36) trail.shift();
      }
      const trotRate = dashT > 0 ? 14 : 8.5;
      for (let i = 0; i < followers.length; i++) {
        const n = followers[i];
        const sp = sampleTrail(totalS - (HEAD_GAP + i * SEG_GAP));
        n.x = sp.x;
        n.z = sp.z;
        n.a = sp.a;
        n.ph += dt * trotRate;
        n.o.position.set(n.x, Math.abs(Math.sin(n.ph)) * .055, n.z);
        n.o.rotation.y = n.a;
        n.o.rotation.z = Math.sin(n.ph) * (n.kind === 'card' ? .19 : .12);
        if (n.o.leaf) n.o.leaf.rotation.y = .16 + .30 * Math.abs(Math.sin(n.ph * .75));
      }

      // 更新场上物件微动与拾取判定
      for (const it of [...items]) {
        if (it.kind === 'apple') {
          it.o.position.y = .04 + Math.sin(G.T * 3.4 + it.ph) * .04;
          it.o.rotation.y += dt * 1.4;
        } else if (it.kind === 'card') {
          it.o.rotation.z = Math.sin(G.T * 2.8 + it.ph) * .08;
        } else {
          const p = 1 + .08 * Math.sin(G.T * 4.5 + it.ph);
          it.o.scale.set(p, 1, p);
        }
        if (Math.hypot(it.x - hx, it.z - hz) < .62) {
          removeItem(it);
          eaten++;
          lastBeatT = G.T;
          if (it.kind === 'foot') {
            FX.step();
            tone(380 + followers.length * 14, .18, .06);
            addFollower(true);
          } else {
            FX.pop();
            tone(460 + followers.length * 18, .22, .08);
            addFollower(true);
            addFollower(true);
            if (eaten === 1) talk('wl2');
            spawnItem(it.kind === 'card' && R() < .35 ? 'card' : 'apple');
          }
        }
      }

      // 长度过十节后开始刷出主角几秒前的浅色旧脚印
      if (!footprintsOn && (followers.length > 10 || elapsed > 32) && !busy()) {
        footprintsOn = true;
        talk('wl5');
      }
      if (footprintsOn && rushStartT < 0) {
        footAcc += dt;
        const fpCount = items.filter(q => q.kind === 'foot').length;
        if (footAcc > 1.9 && fpCount < 4 && totalS > 6.5) {
          footAcc = 0;
          const old = sampleTrail(totalS - 5.8);
          if (Math.hypot(old.x - hx, old.z - hz) > 1.4) spawnItem('foot', old.x, old.z, old.a);
        }
      }

      // 检测主角撞上自己尾巴（绝不判负，断尾首尾相接留在原地自转）
      if (rushStartT < 0 && G.T - lastCutT > 1.6 && followers.length >= 6) {
        for (let i = 4; i < followers.length; i++) {
          const n = followers[i];
          if (Math.hypot(n.x - hx, n.z - hz) < .46) {
            lastCutT = G.T;
            cuts++;
            createLoop(i);
            if (cuts === 1) {
              talk('wl6');
            } else if (cuts >= 2) {
              talk('wl7');
              rushStartT = G.T;
              for (const lpObj of loops) lpObj.rushDoor = true;
            }
            break;
          }
        }
      }

      // 过谨慎玩家的自动引导与 75 秒必脱身兜底
      if ((followers.length >= 20 || elapsed > 45) && !arcSpawned && rushStartT < 0) {
        spawnGuidingArc();
      }
      if (elapsed > 54 && cuts === 0 && rushStartT < 0) {
        lastCutT = G.T;
        cuts = 1;
        createLoop(Math.max(3, Math.floor(followers.length * .5)));
      }
      if (elapsed > 60 && cuts < 2 && rushStartT < 0) {
        lastCutT = G.T;
        cuts = 2;
        createLoop(Math.max(2, Math.floor(followers.length * .5)));
        talk('wl7');
        rushStartT = G.T;
        for (const lpObj of loops) lpObj.rushDoor = true;
      }

      // 每 8 秒之内保证有旁白或画面变化
      if (G.T - lastBeatT > 6.5 && rushStartT < 0) {
        lastBeatT = G.T;
        if (items.length < 7) {
          spawnItem('apple');
          FX.tick();
        } else if (clutter.length) {
          const c = clutter[Math.floor(R() * clutter.length)];
          if (!c.scattered) {
            FX.tick();
            tween(.32, q => { c.o.position.y = Math.sin(q * Math.PI) * .22; });
          }
        }
      }

      // 更新自转闭环小队
      stepLoops(dt);

      // 补句与 8 秒冷场兜底（放在主线台词判定之后，绝不抢主线）
      if (rushStartT < 0) tryFiller();

      // 两圈自转队冲到红门杂物区（或 1.8 秒兜底）后撞散杂物并弹开红门
      if (rushStartT >= 0 && !clutterCleared) {
        const hitDoor = loops.some(lpObj => Math.hypot(lpObj.cx, lpObj.cz - (-HZ + 1.1)) < 1.55);
        if (hitDoor || G.T - rushStartT > 1.8) {
          clutterCleared = true;
          scatterClutter();
          break;
        }
      }
    }

    // ---- 收尾阶段：红门弹开，俯视镜头平滑降回第一人称，走出圆圈推门回主走廊
    phase = 'exit';
    // 清理剩余拾取物，让两圈自转小队退到走廊左右两侧继续优雅转圈，留出中央出口通道
    for (const it of [...items]) removeItem(it);
    loops.forEach((lpObj, i) => {
      lpObj.rushDoor = false;
      lpObj.parkTarget = [i % 2 ? 2.75 : -2.75, -1.6 - i * .5];
    });

    // 留一半尾随物留在主角身后
    const keepHalf = Math.max(2, Math.min(4, Math.ceil(followers.length / 2)));
    while (followers.length > keepHalf) {
      const rm = followers.pop();
      W.remove(rm.o);
    }

    talk('wl8', .35);
    redDoor.open(1.85, 1.0);
    yield .55;

    // 准备平滑降回第一人称视角
    hx = clamp(hx, -1.8, 1.8);
    hz = clamp(hz, -2.1, 1.6);
    me.p.set(hx, 0, hz);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = 0;
    headG.visible = false;
    for (const u of upper) u.visible = true;
    fpPos.set(me.p.x, me.eye, me.p.z);
    fpQuat.setFromEuler(new T3.Euler(0, 0, 0, 'YXZ'));
    camMode = 'drop';
    FX.rise();
    let dropPrevT = G.T;
    yield tween(1.3, k => {
      exitCamK = k;
      const d = Math.min(.05, Math.max(0, G.T - dropPrevT));
      dropPrevT = G.T;
      if (d > 0) stepLoops(d);
    });

    X.lens(null);
    X.clamp(p => {
      const inDoor = Math.abs(p.x) < .62;
      p.x = clamp(p.x, -HX + .35, HX - .35);
      p.z = clamp(p.z, inDoor ? -HZ - 2.6 : -HZ + .38, HZ - .35);
      return null;
    });
    me.on = true;

    const exitT0 = G.T;
    tPrev = G.T;
    for (;;) {
      yield 0;
      if (!alive) { cleanup(); return; }
      const dt = Math.min(.05, Math.max(0, G.T - tPrev));
      tPrev = G.T;
      if (dt <= 0) continue;
      if (busy()) lastSpeakEndT = G.T;

      stepLoops(dt);
      tryFiller();
      // 身后剩下的一半尾随物继续小步跟着走
      let tx_ = me.p.x, tz_ = me.p.z, gap = 1.2;
      for (const n of followers) {
        const dx = tx_ - n.x, dz = tz_ - n.z, d = Math.hypot(dx, dz);
        if (d > gap) {
          const v = Math.min(3.4, (d - gap) * 3.2) * dt;
          n.x += dx / d * v;
          n.z += dz / d * v;
          n.ph += dt * 11;
        }
        n.o.position.set(n.x, Math.abs(Math.sin(n.ph)) * .04, n.z);
        n.o.rotation.y = Math.atan2(dx, dz);
        if (n.o.leaf) n.o.leaf.rotation.y = .16 + .22 * Math.abs(Math.sin(n.ph * .7));
        tx_ = n.x; tz_ = n.z; gap = .65;
      }

      // 若玩家在红门前继续发呆超过 4.8 秒（或总耗时逼近 68 秒），身后的尾随物轻推主角出门
      if (G.T - exitT0 > 4.8 || G.T - startT > 68) {
        const gx = 0 - me.p.x, gz = (-HZ - 1.2) - me.p.z, gd = Math.hypot(gx, gz) || 1;
        me.p.x += (gx / gd) * (G.T - exitT0 > 10 ? 9 : 2.5) * dt;
        me.p.z += (gz / gd) * (G.T - exitT0 > 10 ? 9 : 2.5) * dt;
      }

      if (me.p.z < -HZ - .25 || G.T - startT > 72.5) break;
    }

    // 等待正在说的 wl8 自然说完（不超过 74 秒总上限），不强抢台词
    me.on = false;
    const waitSay0 = G.T;
    let waitPrevT = G.T;
    while (busy() && G.T - waitSay0 < 10) {
      const d = Math.min(.05, Math.max(0, G.T - waitPrevT));
      waitPrevT = G.T;
      if (d > 0) stepLoops(d);
      yield 0;
    }

    // 写回 G.L 记忆，供主走廊与后续章节读取自转小门阵与尾随物减半后果
    L.wl = 1;
    L.wlRing = Math.max(1, loops.length);
    L.wlHalf = 1;

    // 清理全部监听与镜头后再调用 K.home('wl9')（home 内部会 clearWorld 并切回主走廊）
    cleanup();
    yield* K.home('wl9');
  }

  return {
    run: function* () {
      ensureLines();
      me.on = false;
      hush();
      const f = $('#fade');
      const curOp = +(f && f.style.opacity || 0);
      if (curOp < .92) yield fade(1, .45, '#efece6');
      X.clearWorld();
      run(scene());
    },
    when: L => {
      const m = L || G.L || {};
      const hasTrail = !!((G.seen && G.seen.road) || m.wlReady);
      const hasFollowers = !!(m.four || m.met || G.bad === 1 || (me.follow && me.follow.length > 0));
      return !m.wl && hasTrail && hasFollowers;
    }
  };
};

/*
最可能出错的三处：
1. run() 换场与宿主 await/yield* 的衔接：因 X.clearWorld() 会直接清空 game.js 的全局 tasks 数组，本文件按 loose.js 的 paper() 范式在 clearWorld() 后通过 run(scene()) 启动新任务并立刻返回；若宿主不是用 run(play.run()) 启动，而是用 yield* play.run() 并指望等玩法彻底结束后才执行后续语句，宿主后续代码会因任务被清掉或提前返回而失步。
2. 俯视阶段阻止锁鼠标的捕获监听：game.js 在 cv 上直接绑了 mousedown 调 lock()，本文件通过 window 捕获阶段 mousedown/mouseup 调用 stopImmediatePropagation() 拦截（仅放行 #ui）来实现左键冲刺且不锁鼠标；若宿主页面另有挂在 #ui 之外的自定义点击浮层，或外部强行中止场景未走到收尾，可能出现点击被拦截或捕获监听残留的风险。
3. 回主走廊后的“永久自转小门阵”实体表现：本文件只写 play_wl.js 而不改动 loose.js/game.js，离开时已将后果写入 G.L.wlRing / G.L.wlHalf 并通过 K.home('wl9') 触发返廊旁白，但主走廊与后续章节真正渲染自转小门圈并给小月球/苹果施加切线弹射加速，仍需要宿主在 hall() 里读取 G.L.wlRing 来接上。
*/
