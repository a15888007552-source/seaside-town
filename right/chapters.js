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
          L.mtJumps = Math.min(3, jumpStreak); // a jump is only a jump: never enough to start another story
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

// 结局 A《替身》（end_a｜味道：有点寂寞）
// 接口：window.PLAY_end_a = K => ({ run: function* () {...}, when: L => true })
window.PLAY_end_a = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, home, tile, X } = K || {};
  const V3 = T3 ? T3.Vector3 : null;
  const V2 = T3 ? T3.Vector2 : null;
  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const sm = (x, a, b) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const ease = x => x * x * (3 - 2 * x);
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  // 安全包装 K 中可能缺失的可选能力
  const safeTile = (mesh, w, d, e = 2) => {
    if (typeof tile === 'function') return tile(mesh, w, d, e);
    const u = mesh && mesh.geometry && mesh.geometry.attributes && mesh.geometry.attributes.uv;
    if (u) for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / e, u.getY(i) * d / e);
    return mesh;
  };
  const safeNoise = (f, dur, vol, type = 'lowpass', f2) => {
    if (X && typeof X.noise === 'function') X.noise(f, dur, vol, type, f2);
  };
  const safeHum = v => {
    if (X && typeof X.hum === 'function') X.hum(v);
  };
  const safeStick = () => (X && typeof X.stick === 'function' ? X.stick() : [0, 0]);
  const safeJump = () => {
    if (X && typeof X.jump === 'function') return !!X.jump();
    const j = G && G.jump_;
    if (G) G.jump_ = 0;
    return !!j;
  };
  const safeSky = (c, a, b) => { if (X && typeof X.sky === 'function') X.sky(c, a, b); };
  const safeSun = (v, i) => { if (X && typeof X.sun === 'function') X.sun(v, i); };
  const safeHemi = (i, gc, col) => {
    if (!X || !X.hemi) return;
    if (i !== undefined) X.hemi.intensity = i;
    if (gc !== undefined && X.hemi.groundColor) X.hemi.groundColor.set(gc);
    if (col !== undefined && X.hemi.color) X.hemi.color.set(col);
  };
  const safeFloor = f => { if (X && typeof X.floor === 'function') X.floor(f); };
  const safeClamp = f => { if (X && typeof X.clamp === 'function') X.clamp(f); };
  const safeLens = f => { if (X && typeof X.lens === 'function') X.lens(f); };
  const backEase = (X && typeof X.back === 'function') ? X.back : ease;
  const hasLedgerTag = tag => {
    if (G && G.mood && typeof G.mood.hasLedger === 'function') {
      try { if (G.mood.hasLedger(tag)) return true; } catch (e) {}
    }
    if (G && Array.isArray(G.ledger)) {
      return G.ledger.some(it => it === tag || (it && (it.key === tag || it.id === tag || it.tag === tag)));
    }
    return false;
  };
  const mkCanvasTex = (w, h, fn, rep) => {
    if (X && typeof X.canvasTex === 'function') return X.canvasTex(w, h, fn, rep);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    if (rep) {
      t.wrapS = t.wrapT = T3.RepeatWrapping;
      t.repeat.set(rep[0], rep[1]);
    }
    return t;
  };

  // 台词表（ends2.txt A 部分 + ea_fix.txt 重写后的 ea13/ea14/ea15）
  const EA_LINES = {
    ea1:  ['Wright strode ahead, quite the proper hero.|Every step rang out like fine prose.', '莱特大步走在前头，很有主角的架势。|每一步踩下去，都像一段好文章。'],
    ea2:  ['Mind the back row, whoever you are.|We only lit the path for Wright.', '后排那位留神脚下，不管你是谁。|这条路上的灯，本来只够照着莱特。'],
    ea3:  ["He's through the door! Listen to them clap.|Oh, the red paint came out splendidly.", '他进门了！听听里头这掌声。|红漆今天涂得可真精神啊。'],
    ea4:  ["A draught from the skirting board, nothing more.|Don't wander down those steps, please.", '踢脚线漏了点穿堂风，没什么。|别往那些灰石台阶底下乱钻。'],
    ea5:  ['Sea air ruins the binding, you know.|Nobody ever puts a shore in chapter forty-two.', '海风吹久了，书脊都要受潮的。|哪有人把海滩放进第四十二章里。'],
    ea6:  ["Wait. Is that my little moon floating there?|Tell me you didn't drag the tides out.", '等等，水里浮着的是我那颗小月球吗？|别告诉我，是你把涨潮给惹出来的。'],
    ea7:  ['You always did prefer the sea to me.|First that cat, now a puddle of salt.', '你向来宁愿看海，也不肯搭理我。|先是那只猫，如今又来守着这片咸水坑。'],
    ea8:  ['And so Wright reached the final red door…|…Hold on.', '就这样，莱特终于来到了最后的红门前……|……慢着。'],
    ea9:  ["There's nobody inside this collar at all!|Just two sleeves and a very good walk.", '这领子里面压根没人啊！|白长了两只袖子，还真会装模作样走路。'],
    ea10: ['That sleeve by the rock? Seaweed, obviously.|Look, I brought the red door all this way.', '礁石边那只袖子？海带，多明显。|你看，我把红门都给你扛到海边来了。'],
    ea11: ['Stand up, Wright. The carpet is dry.|Three steps, and everybody claps for you.', '起来吧，莱特，地毯是干的。|就迈三步，全场照样为你鼓掌。'],
    ea12: ["You're not actually staying on that wet rock?|It's terribly damp. You'll catch your death.", '你不会真打算赖在那块湿石头上吧？|风寒露重的，冻出病来可算谁的。'],
    ea13: ["Fine, stay on that rock.|Are you cold, coat? I'll bring the lamp closer.", '行，你就在那块石头上待着吧。|大衣，冷不冷啊？我把灯替你拎近点。'],
    ea14: ["Now here's a sensible coat. Never talks back.|Always happy to stand on the carpet I laid.", '这件大衣才叫懂事呢，从来不顶嘴。|铺好哪条红毯，它就安安分分站哪儿。'],
    ea15: ["You won't wander off to the sea, will you?|What a relief, talking to someone with proper manners.", '你可不会丢下我去看海，对吧？|跟一个真懂礼数的主角说话，就是省心。'],
    ea16: ["Oh, very well. Move over a bit.|The wind is rather stiff out here, isn't it?", '算了算了，往边上挪半寸。|这外头的海风，吹着还真挺硬的。'],
    ea17: ['Look at those clouds out past the pier.|I never bothered painting them before.', '你瞧栈桥外头那几朵云。|我从前压根懒得画这么远的天。'],
    ea18: ["Well, if you're walking back after all…|Mind the sand. I just swept that carpet.", '哟，到底还是肯跟我往回走啊……|留神脚底下沙子，那红毯我刚掸干净。'],
    ea19: ["You haven't stirred an inch in half an hour.|Too tired to argue, I suppose. Stay then.", '半天一动不动，是真走乏了吧。|连拌嘴都懒得拌了，那我替你举着灯吧。'],
    ea20: ["There's a crooked board out on those rocks.|Don't ask me what chapter forty-three is.", '前头黑礁石上歪着一块木牌子。|别问我第四十三章写什么，我还没想好呢。'],

    // 《替身》专属补句（按六段与三路走法情绪贴合，绝不借用他处旧句）
    ea1b: ["Look at that red carpet unrolling ahead.|Not a single wrinkle under Wright's boots.", '瞧前头那条红毯铺得多平整。|莱特靴子底下，连半道褶子都不起。'],
    ea1c: ["Hands off those wooden signs, please.|I painted Wright's name on them myself.", '墙边那几块木牌子，别乱碰。|上头莱特的名字是我亲手刷的漆。'],
    ea2b: ["Leave those old apples in the dark.|Don't kick them onto Wright's carpet.", '暗处那些旧苹果别乱踢。|别滚到莱特的红毯上挡道。'],
    ea2c: ['I turned those back ceiling lamps off.|Bright bulbs belong in front, with Wright.', '后排那些顶灯是我关掉的。|亮堂灯泡本来就该照在前头莱特身上。'],
    ea3b: ['Hear that clapping behind the red door?|Everybody stood up the moment he walked in.', '听见红门里头那阵掌声了吗？|他刚迈进去，满屋子就全站起来拍手了。'],
    ea4b: ['That narrow grey door has no paint on it.|Only builders use those cold stone steps.', '那道灰木窄门连漆都没刷。|只有干活的人才走外头那截冷石阶。'],
    ea4c: ['Grey mist is climbing past those stone posts.|Nothing down this ramp is in my book.', '灰雾都漫过路边那些石墩了。|这条斜坡底下的东西，我书里可没写。'],
    ea5b: ['Wet sand on your boots, weeds round the posts.|Look at that rotting pier sticking out.', '靴子全沾湿沙了，木桩边全是草。|瞧远处那排破木头栈桥，真够寒碜的。'],
    ea6b: ['Kick those wet things back in the foam.|Every old mess washes up at your boots.', '把那些泡水的东西踢回白沫里去吧。|你惹下的旧东西，回回都冲到你脚边。'],
    ea7b: ['Sitting on a wet rock, staring at grey waves.|My red door was warmer than this beach.', '挑块湿石头坐着，光盯这片灰浪。|我那扇红门里头，可比这海滩暖和。'],
    ea9b: ['Stop staring at that empty coat by the door.|It fooled me down the whole hall, alright?', '别盯着门边那件空大衣看了。|它把我从走廊头骗到尾，行了吧？'],
    ea10b: ['See? I pushed the tide back three paces.|Your boots stay dry on the sand now.', '看见没？我把潮水往后退了三大步。|你这会儿踩在沙子上，鞋都不会湿。'],
    ea10c: ['Three fresh red carpets, all swept clean.|I hung this warm brass lantern right here.', '三条崭新的红地毯，刚全掸干净。|这盏暖黄铜吊灯，我也替你挂这儿了。'],
    ea11b: ["Get off that cold grey rock, please.|The lantern's keeping the red rug warm.", '快从那块冷石头上下来吧，行不行。|吊灯正把红地毯给你烤热乎呢。'],
    ea12b: ['Look at the red door, not the waves.|Sea spray is wetting the carpet edge already.', '瞧一眼红门行吗，别老盯着海浪。|浪花都要把红毯边打湿了。'],
    ea14b: ['Never mind the sand on your hem, coat.|Stay right here under the lamp with me.', '大衣，衣摆底下沾点沙子别介意。|你就安生留在这盏灯底下陪着我。'],
    ea17b: ['There goes the empty coat past the pier.|Let it float. The water looks wider now.', '那件空大衣都漂过栈桥了。|随它漂去吧，海面看着反倒宽敞了。'],
    ea18b: ["Look how neatly that coat hangs on the rail.|Much quieter now it's off the stage.", '瞧那件大衣挂在铜架上多规矩。|不上台瞎晃悠，它可安分多了。'],
    ea18c: ['Dry floorboards underfoot, warm lamps overhead.|No cold sea breeze gets under this door.', '脚底下地板干爽，头顶灯也暖和。|外头那股冷海风，半点钻不进这门缝。'],
    ea19b: ["I'll hold the lantern steady above your head.|Those red rugs can stay by your boots.", '我就把灯稳稳举在你头顶上。|这几条红毯也留在你靴子边吧。']
  };

  const ensureLines = () => {
    const L = X && X.L;
    if (!L) return;
    for (const k in EA_LINES) {
      if (!L[k]) { // the page's own words always win
        L[k] = EA_LINES[k];
      }
    }
  };

  const when = () => true;

  function* play() {
    if (!K || !X || !T3 || !G || !me) return;
    ensureLines();
    try {
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    } catch (e) {}
    me.on = false;
    hush();
    const fadeEl = $('#fade');
    const curOp = +(fadeEl && fadeEl.style.opacity || 0);
    if (curOp < .92) yield fade(1, .45, '#1a1b1f');
    X.clearWorld();
    G.stage = 'end_a';
    G.route = 'end_a';
    run(stage());
  }

  function* stage() {
    ensureLines();
    const worldRef = X.W;
    const W = X.W;
    const L = G.L || (G.L = {});
    const la = G.last;
    const lp = G.loop;

    G.stage = 'end_a';
    G.route = 'end_a';
    G.last = la;
    G.loop = lp;
    X.H = { solid: false, walls: [], Ln: 46 };

    const stageStartT = G.T;
    let curSeg = 1;
    let choice = '';
    G.end = { seg: 1, choice: '', t: 0 };

    // 玩家与相机初值
    me.p.set(0, 0, 2.0);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = .02;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 15;
    me.jv = 4.6;
    me.look = null;
    me.on = false;

    // 统一追踪自建资源，退场或外部清场时彻底拆除（绝不释放 K.M 共享材质）
    const ownObjs = [];
    const ownMats = [];
    const ownGeos = [];
    const ownTexs = [];
    const localHits = [];
    const mkMat = m => { ownMats.push(m); return m; };
    const mkGeo = g => { ownGeos.push(g); return g; };
    const mkTex = t => { ownTexs.push(t); return t; };
    const addObj = (o, p = W) => { p.add(o); ownObjs.push({ o, p }); return o; };
    const addHit = (o, r, click, over) => {
      const h = { o, r, click, over };
      localHits.push(h);
      if (typeof K.hit === 'function') K.hit(o, r, click);
      else if (X && typeof X.hit === 'function') X.hit(o, r, click);
      return h;
    };
    const dropHit = o => {
      if (X && typeof X.unhit === 'function') X.unhit(o);
      for (let i = localHits.length - 1; i >= 0; i--) {
        if (localHits[i].o === o) localHits.splice(i, 1);
      }
    };

    // ---- 1. 程序化质感纹理（避免平淡纯色或塑料反光）
    const texCorridorFloor = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#53514d';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = R() < .5 ? 'rgba(30,29,27,.18)' : 'rgba(130,124,114,.14)';
        g.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 5);
      }
      g.strokeStyle = 'rgba(26,25,23,.55)';
      g.lineWidth = 3;
      g.strokeRect(1.5, 1.5, w - 3, h - 3);
      g.strokeStyle = 'rgba(255,248,236,.06)';
      g.lineWidth = 1.5;
      g.strokeRect(5, 5, w - 10, h - 10);
    }, [1, 1]));
    texCorridorFloor.wrapS = texCorridorFloor.wrapT = T3.RepeatWrapping;

    const texCarpet = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#8b2e23';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = R() < .5 ? 'rgba(55,16,12,.16)' : 'rgba(182,78,56,.14)';
        g.fillRect(R() * w, R() * h, 2, 4 + R() * 6);
      }
      g.fillStyle = '#c89d58';
      g.fillRect(10, 0, 6, h);
      g.fillRect(w - 16, 0, 6, h);
    }, [1, 1]));
    texCarpet.wrapS = texCarpet.wrapT = T3.RepeatWrapping;

    const texStone = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#7b8085';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2000; i++) {
        g.fillStyle = R() < .5 ? 'rgba(42,48,54,.18)' : 'rgba(185,196,204,.16)';
        g.fillRect(R() * w, R() * h, 2 + R() * 6, 2 + R() * 5);
      }
      g.strokeStyle = 'rgba(46,52,58,.45)';
      g.lineWidth = 2;
      for (let y = 0; y < h; y += 128) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.stroke();
      }
      for (let r = 0; r < 4; r++) {
        const off = (r % 2) * 128;
        for (let x = off; x < w; x += 256) {
          g.beginPath();
          g.moveTo(x, r * 128);
          g.lineTo(x, (r + 1) * 128);
          g.stroke();
        }
      }
    }, [1, 1]));
    texStone.wrapS = texStone.wrapT = T3.RepeatWrapping;

    const texSand = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#b9b2a2';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 22) {
        g.fillStyle = 'rgba(128,122,110,.09)';
        g.beginPath();
        for (let x = 0; x <= w; x += 32) {
          const yy = y + Math.sin(x * .045 + y * .1) * 4;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.lineTo(w, y + 10);
        g.lineTo(0, y + 10);
        g.closePath();
        g.fill();
      }
      for (let i = 0; i < 3200; i++) {
        g.fillStyle = R() < .5 ? 'rgba(84,78,68,.12)' : 'rgba(232,226,214,.15)';
        g.fillRect(R() * w, R() * h, 1.5, 1.5);
      }
    }, [1, 1]));
    texSand.wrapS = texSand.wrapT = T3.RepeatWrapping;

    const texWetSand = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#787e7e');
      grad.addColorStop(1, '#8d908b');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = R() < .5 ? 'rgba(40,48,52,.13)' : 'rgba(182,192,196,.12)';
        g.fillRect(R() * w, R() * h, 2 + R() * 4, 1.5);
      }
    }, [1, 1]));
    texWetSand.wrapS = texWetSand.wrapT = T3.RepeatWrapping;

    const texGlowPool = mkTex(mkCanvasTex(128, 128, (g, w) => {
      const q = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      q.addColorStop(0, 'rgba(255,232,175,.68)');
      q.addColorStop(.52, 'rgba(255,214,132,.24)');
      q.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
    }));

    const texFoam = mkTex(mkCanvasTex(256, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const x = R() * w, y = R() * h, r = 4 + R() * 14;
        const q = g.createRadialGradient(x, y, 1, x, y, r);
        q.addColorStop(0, 'rgba(244,248,250,.48)');
        q.addColorStop(1, 'rgba(244,248,250,0)');
        g.fillStyle = q;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    }, [6, 1]));
    texFoam.wrapS = T3.RepeatWrapping;

    const texAO = mkTex(mkCanvasTex(8, 128, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, 'rgba(20,18,16,0)');
      q.addColorStop(1, 'rgba(20,18,16,.44)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    }));

    // 材质定义
    const matCorFloor = mkMat(new T3.MeshStandardMaterial({ map: texCorridorFloor, roughness: .72, metalness: .04 }));
    const matDimWall = mkMat(new T3.MeshStandardMaterial({ color: 0x9b978f, roughness: .92 }));
    const matDimTrim = mkMat(new T3.MeshStandardMaterial({ color: 0x6f6b63, roughness: .84 }));
    const matCarpet = mkMat(new T3.MeshStandardMaterial({ map: texCarpet, roughness: .88, transparent: true, opacity: 1 }));
    const matStone = mkMat(new T3.MeshStandardMaterial({ map: texStone, roughness: .86 }));
    const matSand = mkMat(new T3.MeshStandardMaterial({ map: texSand, roughness: .92 }));
    const matWetSand = mkMat(new T3.MeshStandardMaterial({ map: texWetSand, roughness: .38, metalness: .06 }));
    const matSea = mkMat(new T3.MeshStandardMaterial({
      color: 0x6d93a5, roughness: .22, metalness: .12, transparent: true, opacity: .82
    }));
    const matFoam = mkMat(new T3.MeshBasicMaterial({ map: texFoam, transparent: true, opacity: .52, depthWrite: false }));
    const matRock = mkMat(new T3.MeshStandardMaterial({ color: 0x5c6266, roughness: .92 }));
    const matDarkRock = mkMat(new T3.MeshStandardMaterial({ color: 0x2d3237, roughness: .94 }));
    const matPebble = mkMat(new T3.MeshStandardMaterial({ color: 0x717578, roughness: .88 }));
    const matGrass = mkMat(new T3.MeshStandardMaterial({ color: 0x677965, roughness: .9 }));
    const matPier = mkMat(new T3.MeshStandardMaterial({ color: 0x4b423b, roughness: .95 }));
    const matHillFar = mkMat(new T3.MeshStandardMaterial({ color: 0x7a8d99, roughness: 1 }));
    const matHillMid = mkMat(new T3.MeshStandardMaterial({ color: 0x697c88, roughness: 1 }));
    const matCloud = mkMat(new T3.MeshStandardMaterial({ color: 0xecf1f4, roughness: 1, transparent: true, opacity: .78 }));
    const matSpotRing = mkMat(new T3.MeshBasicMaterial({ color: 0xffefc8 }));
    const matSpotCone = mkMat(new T3.MeshBasicMaterial({
      color: 0xffe4a8, transparent: true, opacity: .14, depthWrite: false, side: T3.DoubleSide
    }));
    const matSpotPool = mkMat(new T3.MeshBasicMaterial({
      map: texGlowPool, transparent: true, opacity: .82, depthWrite: false, blending: T3.AdditiveBlending
    }));
    const matAO = mkMat(new T3.MeshBasicMaterial({ map: texAO, transparent: true, depthWrite: false }));
    const matShadowBlob = mkMat(new T3.MeshBasicMaterial({ color: 0x1a1917, transparent: true, opacity: .45, depthWrite: false }));
    const matFootprint = mkMat(new T3.MeshBasicMaterial({ color: 0x2c2b28, transparent: true, opacity: .20, depthWrite: false }));
    const matApple = mkMat(new T3.MeshStandardMaterial({ color: 0xa6382b, roughness: .42 }));
    const matAppleStem = mkMat(new T3.MeshStandardMaterial({ color: 0x4a3726, roughness: .9 }));
    const matBrass = mkMat(new T3.MeshStandardMaterial({ color: 0xc59a4a, metalness: .72, roughness: .3 }));
    const matLanternGlow = mkMat(new T3.MeshBasicMaterial({ color: 0xffe8b2 }));
    const matStageGold = mkMat(new T3.MeshStandardMaterial({
      color: 0xd9a84e, roughness: .4, emissive: 0xc98b2c, emissiveIntensity: .45
    }));
    const matCurtain = mkMat(new T3.MeshStandardMaterial({
      color: 0x8d2b22, roughness: .8, emissive: 0x3b0f0b, emissiveIntensity: .25
    }));
    const matTransom = mkMat(new T3.MeshBasicMaterial({ color: 0xffdf9e, transparent: true, opacity: .45 }));
    const matWoodSign = mkMat(new T3.MeshStandardMaterial({ color: 0x8a7964, roughness: .88 }));

    // 唯一的额外非阴影点光源（阴影光源只留 game.js 自带的 sun）
    const narratorLight = new T3.PointLight(0xffe1a6, 2.8, 22, 1.4);
    narratorLight.castShadow = false;
    addObj(narratorLight);

    // 预分配常量方向与颜色缓存，避免每帧分配对象
    const COR_SUN = new V3(.15, 1, .22).normalize();
    const SEA_SUN = new V3(-.36, 1, .30).normalize();
    const LAMP_SUN = new V3(.10, 1, .16).normalize();
    const _tmpCol = new T3.Color();

    // 初始氛围：昏暗走廊，聚光在前方
    safeSky(0x1f2126, 10, 56);
    safeSun(COR_SUN, .45);
    safeHemi(.72, 0x52504c, 0xd7d5cf);
    safeHum(.035);

    // ---- 2. 第 1 段：加长昏暗走廊（z = +5 .. -46）与可熄顶灯、聚光环、空大衣
    const HX = 5.6, HH = 4.6, Z_COR_START = 5.0, Z_COR_END = -46.0;
    const corLen = Z_COR_START - Z_COR_END;
    const corMid = (Z_COR_START + Z_COR_END) / 2;

    const corFloor = safeTile(box(HX * 2 + .6, .16, corLen + 2, matCorFloor, 0, -.08, corMid, W), HX * 2 + .6, corLen + 2, 2.2);
    corFloor.castShadow = false;

    // 走廊墙壁（左墙在 z = -43.5 留出 1.05m 宽侧门洞口）
    const SIDE_DOOR_Z = -43.5;
    const SIDE_DOOR_W = 1.04;
    const SIDE_DOOR_H = 2.15;

    // 右墙整段
    box(.24, HH, corLen, matDimWall, HX + .12, HH / 2, corMid, W);
    box(.06, .14, corLen, matDimTrim, HX - .02, .07, corMid, W);
    // 左墙门北/南两段与门楣
    const lwSouthLen = Z_COR_START - (SIDE_DOOR_Z + SIDE_DOOR_W / 2);
    box(.24, HH, lwSouthLen, matDimWall, -HX - .12, HH / 2, Z_COR_START - lwSouthLen / 2, W);
    box(.06, .14, lwSouthLen, matDimTrim, -HX + .02, .07, Z_COR_START - lwSouthLen / 2, W);
    const lwNorthLen = (SIDE_DOOR_Z - SIDE_DOOR_W / 2) - Z_COR_END;
    box(.24, HH, lwNorthLen, matDimWall, -HX - .12, HH / 2, Z_COR_END + lwNorthLen / 2, W);
    box(.06, .14, lwNorthLen, matDimTrim, -HX + .02, .07, Z_COR_END + lwNorthLen / 2, W);
    box(.24, HH - SIDE_DOOR_H, SIDE_DOOR_W, matDimWall, -HX - .12, SIDE_DOOR_H + (HH - SIDE_DOOR_H) / 2, SIDE_DOOR_Z, W);

    // 墙脚环境暗边
    for (const s of [-1, 1]) {
      const ao = new T3.Mesh(mkGeo(new T3.PlaneGeometry(corLen - 2, .9)), matAO);
      ao.rotation.set(-Math.PI / 2, 0, s * Math.PI / 2);
      ao.position.set(s * (HX - .45), .012, corMid);
      addObj(ao);
    }

    // 后墙 & 尽头正门墙（z = -46）
    box(HX * 2 + .6, HH, .24, matDimWall, 0, HH / 2, Z_COR_START + .12, W);
    const dw = 1.32, dh = 2.35;
    box(HX - dw / 2 + .2, HH, .24, matDimWall, -(HX + dw / 2) / 2 - .05, HH / 2, Z_COR_END - .12, W);
    box(HX - dw / 2 + .2, HH, .24, matDimWall, (HX + dw / 2) / 2 + .05, HH / 2, Z_COR_END - .12, W);
    box(dw + .1, HH - dh, .24, matDimWall, 0, (HH + dh) / 2, Z_COR_END - .12, W);

    // 门后舞台暗箱（第 2 段亮出红光再灭）
    const backStage = new T3.Group();
    backStage.position.set(0, 0, Z_COR_END - 2.6);
    box(6.5, 4.4, 5.2, matDimWall, 0, 2.2, 0, backStage);
    const stageWarmPlane = new T3.Mesh(mkGeo(new T3.PlaneGeometry(3.2, 3.6)), matLanternGlow);
    stageWarmPlane.position.set(0, 1.8, -1.8);
    backStage.add(stageWarmPlane);
    addObj(backStage);

    // 走廊顶部高窗透出暖光（第 2 段在屋外走下堤道时仰头可见）
    for (let i = 0; i < 4; i++) {
      const tr = new T3.Mesh(mkGeo(new T3.PlaneGeometry(2.6, .34)), matTransom);
      tr.rotation.y = -Math.PI / 2;
      tr.position.set(-HX - .25, 3.55, -14 - i * 8);
      addObj(tr);
    }

    // 走廊尽头红门 + “主角已入场”翻转牌
    const mainRedDoor = door(1.18, 2.28, 'THE END');
    mainRedDoor.position.set(0, 0, Z_COR_END - .02);
    W.add(mainRedDoor);
    const starSign = label([
      ['主角已入场', .38, .44, '#f7f3ea', 700],
      ['STAR ON STAGE', .78, .22, '#e2c99e', 600]
    ], 1.25, .42, { bg: '#68241b', bar: '#a74934' });
    starSign.position.set(0, 1.48, Z_COR_END + .14);
    starSign.scale.setScalar(.001);
    starSign.visible = false;
    addObj(starSign);

    // 第 2 段左侧未上漆窄灰木门
    const sideDoor = door(.94, 2.08, null, M.trim);
    sideDoor.position.set(-HX - .02, 0, SIDE_DOOR_Z);
    sideDoor.rotation.y = Math.PI / 2;
    W.add(sideDoor);

    // InstancedMesh 批量走廊吊顶板（300 块）与可逐排熄灭的顶灯（28 盏）
    const ceilCoords = [];
    for (let x = -5; x <= 5; x += 2) {
      for (let z = 4; z >= -45; z -= 2) ceilCoords.push([x, z]);
    }
    const m4 = new T3.Matrix4();
    const ceilIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(1.98, .08, 1.98)), M.panel, ceilCoords.length);
    ceilCoords.forEach((p, i) => {
      m4.makeTranslation(p[0], HH, p[1]);
      ceilIM.setMatrixAt(i, m4);
    });
    ceilIM.castShadow = false;
    ceilIM.receiveShadow = true;
    ceilIM.frustumCulled = false;
    addObj(ceilIM);

    // 墙边柱装饰 InstancedMesh
    const pilCoords = [];
    for (const s of [-1, 1]) {
      for (let z = 2; z >= -42; z -= 6.5) pilCoords.push([s * (HX - .06), z]);
    }
    const pilIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.14, HH, .26)), matDimTrim, pilCoords.length);
    pilCoords.forEach((p, i) => {
      m4.makeTranslation(p[0], HH / 2, p[1]);
      pilIM.setMatrixAt(i, m4);
    });
    pilIM.castShadow = true;
    pilIM.frustumCulled = false;
    addObj(pilIM);

    const lampCoords = [];
    for (const x of [-2.4, 2.4]) {
      for (let z = 2; z >= -43; z -= 4.5) lampCoords.push([x, z, true]);
    }
    const lampIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.95, .03, .42)), M.lamp, lampCoords.length);
    const poolIM = new T3.InstancedMesh(mkGeo(new T3.PlaneGeometry(3.6, 4.2)).rotateX(-Math.PI / 2), matSpotPool, lampCoords.length);
    const syncLampInstances = () => {
      lampCoords.forEach((q, i) => {
        if (q[2]) m4.makeTranslation(q[0], HH - .05, q[1]);
        else m4.makeScale(0, 0, 0);
        lampIM.setMatrixAt(i, m4);
        if (q[2]) m4.makeTranslation(q[0], .02, q[1]);
        else m4.makeScale(0, 0, 0);
        poolIM.setMatrixAt(i, m4);
      });
      lampIM.instanceMatrix.needsUpdate = true;
      poolIM.instanceMatrix.needsUpdate = true;
    };
    syncLampInstances();
    lampIM.frustumCulled = false;
    poolIM.frustumCulled = false;
    addObj(lampIM);
    addObj(poolIM);

    // 主角在走廊里的“变浅脚印”池（复用同一几何体，比平时更浅）
    const footprintGeo = mkGeo(new T3.PlaneGeometry(.14, .28));
    const footprints = [];
    let lastFootPos = new V3(0, 0, 2.0);
    let footSide = 1;
    const spawnFootprint = (x, z, yaw) => {
      if (footprints.length > 26) {
        const old = footprints.shift();
        if (old.m.parent) old.m.parent.remove(old.m);
      }
      const m = new T3.Mesh(footprintGeo, matFootprint);
      m.rotation.set(-Math.PI / 2, 0, yaw);
      m.position.set(x + Math.cos(yaw) * .13 * footSide, .016, z - Math.sin(yaw) * .13 * footSide);
      footSide = -footSide;
      addObj(m);
      footprints.push({ m, born: G.T });
    };

    // 随空大衣铺展的中心红毯（越铺越长）
    const corCarpet = safeTile(box(1.9, .024, 1.0, matCarpet, 0, .012, -1, W), 1.9, 1.0, 2);
    corCarpet.castShadow = false;
    let carpetLen = 18.0;
    const setCorCarpetLen = len => {
      carpetLen = clamp(len, 6, 48);
      corCarpet.scale.z = carpetLen;
      corCarpet.position.z = 2 - carpetLen / 2;
    };
    setCorCarpetLen(18.0);

    // 构建无头空大衣（可复用与变形瘫软）
    const mkEmptyCoat = () => {
      const root = new T3.Group();
      const bodyG = new T3.Group();
      root.add(bodyG);
      const torso = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.17, .38, 1.08, 6, 1, false)), M.dark);
      torso.position.y = .72;
      torso.castShadow = true;
      torso.receiveShadow = true;
      bodyG.add(torso);
      for (const s of [-1, 1]) {
        const lapel = box(.09, .24, .035, M.dim, s * .085, 1.11, .165, bodyG);
        lapel.rotation.z = -s * .28;
        lapel.rotation.y = s * .25;
      }
      const collar = new T3.Mesh(mkGeo(new T3.TorusGeometry(.165, .022, 10, 24)), M.dim);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.27;
      collar.castShadow = true;
      bodyG.add(collar);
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
      const sh = new T3.Mesh(mkGeo(new T3.CircleGeometry(.34, 18)), matShadowBlob);
      sh.rotation.x = -Math.PI / 2;
      sh.scale.set(1.0, 2.2, 1.0);
      sh.position.set(0, .018, 0);
      root.add(sh);
      addObj(root);
      return { root, bodyG, sleeveL, sleeveR, sh, phase: 0 };
    };

    const heroCoat = mkEmptyCoat();
    heroCoat.root.position.set(0, 0, -10.5);
    heroCoat.root.rotation.y = Math.PI; // 朝向 -Z 阔步前行

    // 悬于空大衣头顶的暖黄聚光圈
    const spotG = new T3.Group();
    const spotRing = new T3.Mesh(mkGeo(new T3.TorusGeometry(.56, .042, 12, 32)), matSpotRing);
    spotRing.rotation.x = Math.PI / 2;
    spotRing.position.y = 2.65;
    const spotCone = new T3.Mesh(mkGeo(new T3.ConeGeometry(1.45, 3.0, 22, 1, true)), matSpotCone);
    spotCone.position.y = 1.25;
    const spotPool = new T3.Mesh(mkGeo(new T3.PlaneGeometry(3.8, 3.8)), matSpotPool);
    spotPool.rotation.x = -Math.PI / 2;
    spotPool.position.y = .028;
    spotG.add(spotRing, spotCone, spotPool);
    spotG.position.set(0, 0, -10.5);
    addObj(spotG);

    // 走廊小道具：3 块可推歪的“莱特今日步态极佳”小木牌 + 3 颗可踢旧苹果
    const corSigns = [];
    const signSpecs = [
      { x: -2.4, z: -11.5, ry: .26, zh: '莱特今日步态极佳', en: "WRIGHT'S STRIDE: FINE" },
      { x: 2.5, z: -22.5, ry: -.28, zh: '正牌主角专用红毯', en: 'HERO CARPET ONLY' },
      { x: -2.3, z: -33.5, ry: .22, zh: '请勿抢入聚光范围', en: 'KEEP OUT OF LIGHT' }
    ];
    for (const sp of signSpecs) {
      const sg = new T3.Group();
      sg.position.set(sp.x, 0, sp.z);
      sg.rotation.y = sp.ry;
      box(.06, .88, .06, matDimTrim, 0, .44, 0, sg);
      box(.96, .52, .05, matWoodSign, 0, .92, 0, sg);
      const face = label([[sp.zh, .38, .36, C.ink, 700], [sp.en, .78, .20, '#5a564f', 600]], .88, .44, { bg: '#ece7dc' });
      face.position.set(0, .92, .03);
      sg.add(face);
      addObj(sg);
      const item = { g: sg, x: sp.x, z: sp.z, knocked: false, tilt: 0, targetTilt: 0 };
      const knock = () => {
        if (item.knocked) return;
        item.knocked = true;
        item.targetTilt = (R() < .5 ? -1 : 1) * .92;
        FX.bump();
        tone(180, .18, .12, 'triangle', 95);
        markBeat();
        if (!said.ea1c && !busy() && !talkQ.length) enqueueTalk('ea1c', .25);
      };
      item.knock = knock;
      addHit(sg, 5.5, knock);
      corSigns.push(item);
    }

    const mkApple = (x, y, z) => {
      const g = new T3.Group();
      const b = new T3.Mesh(mkGeo(new T3.SphereGeometry(.095, 14, 10)), matApple);
      b.scale.y = .88;
      b.castShadow = true;
      const st = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.007, .009, .06, 6)), matAppleStem);
      st.position.y = .10;
      st.rotation.z = .25;
      g.add(b, st);
      g.position.set(x, y, z);
      addObj(g);
      return { o: g, x, y, z, vx: 0, vy: 0, vz: 0, r: .095, kickT: -9, minY: y };
    };
    const corApples = [
      mkApple(-3.8, .095, -9.2),
      mkApple(3.6, .095, -19.8),
      mkApple(-3.5, .095, -31.2)
    ];
    for (const ap of corApples) {
      addHit(ap.o, 5.5, () => {
        const dx = ap.x - me.p.x, dz = ap.z - me.p.z, d = Math.hypot(dx, dz) || 1;
        ap.vx = dx / d * 6.4;
        ap.vz = dz / d * 6.4;
        ap.vy = 2.6;
        FX.tick();
        markBeat();
        if (!said.ea2b && !busy() && !talkQ.length) enqueueTalk('ea2b', .25);
      });
    }

    // ---- 3. 第 2 段：侧门外下坡灰石堤道（x: -11.4..-5.6, z: -42.5..-84, y: 0 -> -6.4）
    const RAMP_X = -8.4, RAMP_W = 5.4, RAMP_Z0 = -44.0, RAMP_Z1 = -83.0, SEA_FLOOR_Y = -6.4;
    const rampYAt = z => {
      if (z >= RAMP_Z0) return 0;
      if (z <= RAMP_Z1) return SEA_FLOOR_Y;
      return lerp(0, SEA_FLOOR_Y, (RAMP_Z0 - z) / (RAMP_Z0 - RAMP_Z1));
    };
    // 侧门外平台（y = 0）
    const sideLanding = safeTile(box(5.6, .24, 5.0, matStone, RAMP_X, -.12, -43.0, W), 5.6, 5.0, 2);
    sideLanding.castShadow = false;
    // 分段倾斜灰石坡道（视觉顺滑，地面高度与 rampYAt 一致）
    const rampLen = RAMP_Z0 - RAMP_Z1;
    const rampSlopeAng = Math.atan2(-SEA_FLOOR_Y, rampLen);
    const rampHyp = Math.hypot(rampLen, SEA_FLOOR_Y);
    const rampDeck = safeTile(box(RAMP_W, .36, rampHyp + .4, matStone, RAMP_X, SEA_FLOOR_Y / 2 - .18, (RAMP_Z0 + RAMP_Z1) / 2, W), RAMP_W, rampHyp, 2);
    rampDeck.rotation.x = -rampSlopeAng;
    rampDeck.castShadow = false;
    // 坡道外侧矮石墩护栏（InstancedMesh，保持通透海景视野）
    const postCount = 16;
    const postIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.22, .68, .22)), matDimTrim, postCount);
    for (let i = 0; i < postCount; i++) {
      const pz = lerp(RAMP_Z0 - 1, RAMP_Z1 + 1, i / (postCount - 1));
      m4.makeTranslation(RAMP_X - RAMP_W / 2 + .22, rampYAt(pz) + .34, pz);
      postIM.setMatrixAt(i, m4);
    }
    postIM.castShadow = true;
    postIM.frustumCulled = false;
    addObj(postIM);

    // ---- 4. 第 3–6 段：退潮浅海滩、远处层叠海岸、InstancedMesh 卵石海草栈桥、旧账漂流物
    const BEACH_Z0 = -80.0, BEACH_Z1 = -138.0;
    const beachMidZ = (BEACH_Z0 + BEACH_Z1) / 2;
    const beachFloor = safeTile(box(88, .4, 62, matSand, 0, SEA_FLOOR_Y - .20, beachMidZ, W), 88, 62, 4);
    beachFloor.castShadow = false;
    // 靠近水边的湿沙渐变带
    const wetSandStrip = safeTile(box(88, .04, 24, matWetSand, 0, SEA_FLOOR_Y + .012, -118, W), 88, 24, 4);
    wetSandStrip.castShadow = false;

    // 半透明浅海水面（32x18 网格，手机 60 帧流畅起伏）
    const hasMoonDebt = !!L.moonOut;
    let baseSeaY = SEA_FLOOR_Y - (hasMoonDebt ? .04 : .16);
    let seaShoreOffset = 0;
    const seaGeo = mkGeo(new T3.PlaneGeometry(220, 130, 32, 18));
    seaGeo.rotateX(-Math.PI / 2);
    const seaMesh = new T3.Mesh(seaGeo, matSea);
    seaMesh.position.set(0, baseSeaY, -165);
    seaMesh.receiveShadow = true;
    addObj(seaMesh);
    const seaPosAttr = seaGeo.attributes.position;
    const seaBaseZ = new Float32Array(seaPosAttr.count);
    for (let i = 0; i < seaPosAttr.count; i++) seaBaseZ[i] = seaPosAttr.getZ(i);

    // 海岸泡沫白线
    const foamMesh = new T3.Mesh(mkGeo(new T3.PlaneGeometry(140, 2.6)), matFoam);
    foamMesh.rotation.x = -Math.PI / 2;
    foamMesh.position.set(0, SEA_FLOOR_Y + .035, -104.5);
    addObj(foamMesh);

    // InstancedMesh: 180 颗沙滩卵石 + 200 簇海边草 + 36 根远处栈桥木桩
    const pebCount = 180;
    const pebIM = new T3.InstancedMesh(mkGeo(new T3.DodecahedronGeometry(.14, 0)), matPebble, pebCount);
    const qDummy = new T3.Object3D();
    for (let i = 0; i < pebCount; i++) {
      qDummy.position.set((R() - .5) * 62, SEA_FLOOR_Y + .04, -84 - R() * 28);
      qDummy.rotation.set(R() * 3, R() * 3, R() * 3);
      qDummy.scale.set(.7 + R() * 1.6, .32 + R() * .35, .7 + R() * 1.5);
      qDummy.updateMatrix();
      pebIM.setMatrixAt(i, qDummy.matrix);
    }
    pebIM.receiveShadow = true;
    pebIM.frustumCulled = false;
    addObj(pebIM);

    const grassCount = 200;
    const grassIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.04, .46, .02)), matGrass, grassCount);
    const grassData = [];
    for (let i = 0; i < grassCount; i++) {
      const gx = (R() < .5 ? -1 : 1) * (5 + R() * 28);
      const gz = -82 - R() * 18;
      const sc = .65 + R() * .95;
      const ph = R() * 6.28;
      grassData.push({ x: gx, z: gz, sc, ph, ry: R() * 3.14 });
      qDummy.position.set(gx, SEA_FLOOR_Y + .20 * sc, gz);
      qDummy.rotation.set(0, grassData[i].ry, 0);
      qDummy.scale.set(1, sc, 1);
      qDummy.updateMatrix();
      grassIM.setMatrixAt(i, qDummy.matrix);
    }
    grassIM.castShadow = false;
    grassIM.frustumCulled = false;
    addObj(grassIM);

    const pierCount = 36;
    const pierIM = new T3.InstancedMesh(mkGeo(new T3.CylinderGeometry(.16, .18, 3.2, 8)), matPier, pierCount);
    for (let i = 0; i < 18; i++) {
      for (let s = 0; s < 2; s++) {
        const idx = i * 2 + s;
        qDummy.position.set(-22 + s * 2.2, SEA_FLOOR_Y + .55, -108 - i * 3.2);
        qDummy.rotation.set((R() - .5) * .06, 0, (R() - .5) * .06);
        qDummy.scale.set(1, 1, 1);
        qDummy.updateMatrix();
        pierIM.setMatrixAt(idx, qDummy.matrix);
      }
    }
    pierIM.castShadow = true;
    pierIM.frustumCulled = false;
    addObj(pierIM);
    // 栈桥木板通道（视觉远近层次）
    box(2.5, .12, 58, matPier, -20.9, SEA_FLOOR_Y + 1.32, -135, W);

    // 远处层叠海岸山脊与高空云团
    const hillSpecs = [
      [-65, -210, 82, 16, 26, matHillMid],
      [60, -225, 90, 19, 28, matHillMid],
      [-15, -255, 130, 24, 34, matHillFar],
      [110, -260, 100, 22, 30, matHillFar],
      [-125, -240, 95, 18, 28, matHillFar]
    ];
    for (const [hx, hz, hw, hh, hd, hm] of hillSpecs) {
      const hill = new T3.Mesh(mkGeo(new T3.ConeGeometry(hw * .6, hh, 7)), hm);
      hill.position.set(hx, SEA_FLOOR_Y + hh * .35, hz);
      hill.scale.set(1.4, 1, hd / hw);
      addObj(hill);
    }
    const clouds = [];
    for (let i = 0; i < 12; i++) {
      const cg = new T3.Group();
      for (let k = 0; k < 4; k++) {
        const cm = new T3.Mesh(mkGeo(new T3.SphereGeometry(2.6 + R() * 2.4, 10, 8)), matCloud);
        cm.position.set((R() - .5) * 6, (R() - .5) * 1.1, (R() - .5) * 3);
        cm.scale.set(1.6, .48, 1.1);
        cg.add(cm);
      }
      cg.position.set(-85 + i * 16 + R() * 8, 18 + R() * 14, -145 - R() * 95);
      addObj(cg);
      clouds.push({ g: cg, sp: .28 + R() * .35 });
    }

    // 沙滩上的平坦干礁石（可站可坐）+ 伴生小礁石
    const DRY_ROCK = { x: -2.2, z: -102.5, w: 3.1, h: .56, d: 2.5 };
    const dryRock = box(DRY_ROCK.w, DRY_ROCK.h, DRY_ROCK.d, matRock, DRY_ROCK.x, SEA_FLOOR_Y + DRY_ROCK.h / 2 - .04, DRY_ROCK.z, W);
    dryRock.rotation.y = .18;
    // 周围点缀几块海岸灰岩
    box(2.0, .42, 1.7, matRock, -6.2, SEA_FLOOR_Y + .15, -100.5, W).rotation.y = -.4;
    box(1.6, .34, 1.4, matRock, 4.8, SEA_FLOOR_Y + .12, -98.0, W).rotation.y = .6;
    box(2.6, .75, 2.2, matRock, -11.5, SEA_FLOOR_Y + .30, -113.5, W).rotation.y = .3;

    // 远处黑色礁石与“第四十三章：海那边没有走廊（待定）”歪斜木牌（第 6 段线头）
    const FAR_ROCK_Z = -140;
    const farRockG = new T3.Group();
    farRockG.position.set(-1.5, SEA_FLOOR_Y, FAR_ROCK_Z);
    box(3.8, .92, 2.9, matDarkRock, 0, .32, 0, farRockG).rotation.y = .22;
    box(2.0, .58, 1.9, matDarkRock, 1.6, .18, 1.1, farRockG).rotation.y = -.3;
    const ch43Group = new T3.Group();
    ch43Group.position.set(.2, .68, .2);
    ch43Group.rotation.set(-.10, .14, .18);
    box(.06, .95, .06, matPier, 0, .45, 0, ch43Group);
    const ch43Board = label([
      ['第四十三章：海那边没有走廊（待定）', .38, .24, '#e9e4d9', 700],
      ['CH.43: NO CORRIDOR PAST THE SEA (TBD)', .74, .13, '#b8b3a8', 600]
    ], 1.72, .56, { bg: '#3f4448' });
    ch43Board.position.set(0, .86, .035);
    ch43Group.add(ch43Board);
    farRockG.add(ch43Group);
    addObj(farRockG);

    // ---- 5. 第 3 段读取 G.L 旧账漂流物（均可踢回水里）
    const beachBalls = [];
    const addBeachKickable = (o, x, z, r, isMoon = false) => {
      o.position.set(x, SEA_FLOOR_Y + r, z);
      addObj(o);
      const item = { o, x, y: SEA_FLOOR_Y + r, z, vx: 0, vy: 0, vz: 0, r, minY: SEA_FLOOR_Y + r, isMoon, kicked: false, kickT: -9 };
      const kickFn = () => {
        const dx = item.x - me.p.x, dz = item.z - me.p.z;
        const d = Math.hypot(dx, dz) || 1;
        item.vx = (dx / d) * (isMoon ? 5.8 : 6.6);
        item.vz = (dz / d) * (isMoon ? 5.8 : 6.6) - 1.5;
        item.vy = isMoon ? 2.8 : 3.2;
        item.kicked = true;
        item.kickT = G.T;
        FX.bump();
        markBeat();
        if (curSeg === 3) {
          if (!said.ea6 && isMoon) enqueueTalk('ea6', .3);
          else if (!said.ea6b && !busy() && !talkQ.length) enqueueTalk('ea6b', .25);
        }
      };
      item.kick = kickFn;
      addHit(o, 6.0, kickFn);
      beachBalls.push(item);
      return item;
    };

    // 小月球（G.L.moonOut 或默认也留一颗半浮潮水里方便测试，有 moonOut 则明显高潮与靠近）
    let littleMoon = null;
    if (hasMoonDebt || G.seen && G.seen.jump) {
      const mMesh = new T3.Mesh(mkGeo(new T3.SphereGeometry(.34, 24, 18)), M.moon);
      mMesh.castShadow = true;
      mMesh.receiveShadow = true;
      littleMoon = addBeachKickable(mMesh, 1.4, -106.5, .34, true);
    }
    // “4”木牌与沾沙苹果（读取 G.L.four / G.L.apples）
    if (L.four || (L.apples || 0) > 4 || !hasMoonDebt) {
      const fourG = new T3.Group();
      box(.03, .44, .03, M.frame, 0, .22, 0, fourG);
      box(.42, .32, .03, M.white, 0, .54, 0, fourG);
      const fl = label([['4', .54, .82, '#5a5853', 700]], .36, .28, { bg: '#d6d2c7' });
      fl.position.z = .02;
      fourG.add(fl);
      fourG.rotation.z = .26;
      addBeachKickable(fourG, -5.0, -104.5, .28, false);
    }
    const appleDebtCount = (L.apples || 0) > 4 ? 3 : 2;
    for (let i = 0; i < appleDebtCount; i++) {
      const ag = new T3.Group();
      const b = new T3.Mesh(mkGeo(new T3.SphereGeometry(.095, 12, 8)), matApple);
      b.scale.y = .88;
      b.castShadow = true;
      ag.add(b);
      addBeachKickable(ag, 2.2 + i * 1.4, -103.5 - i * .8, .095, false);
    }
    // 自转小门圈（G.L.wlRing >= 1）
    let tideDoorRing = null;
    if ((L.wlRing || 0) >= 1) {
      tideDoorRing = new T3.Group();
      tideDoorRing.position.set(6.2, SEA_FLOOR_Y + .02, -104.5);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const d = door(.26, .48, null);
        d.position.set(Math.cos(a) * .72, 0, Math.sin(a) * .72);
        d.rotation.y = -a;
        tideDoorRing.add(d);
      }
      addObj(tideDoorRing);
    }
    // 猫船长尾巴尖（G.L.cat >= 3）
    let beachTail = null;
    if ((L.cat || 0) >= 3) {
      const cCol = L.coat === 1 ? [0x3a3734, 0x262422] : L.coat === 2 ? [0xe9e2d4, 0xd4c8b2] : [0xc98a4b, 0x985b28];
      const tMatA = mkMat(new T3.MeshStandardMaterial({ color: cCol[0], roughness: .92 }));
      const tMatB = mkMat(new T3.MeshStandardMaterial({ color: cCol[1], roughness: .92 }));
      beachTail = new T3.Group();
      beachTail.position.set(-10.8, SEA_FLOOR_Y + .45, -112.2);
      const segs = [];
      for (let i = 0; i < 6; i++) {
        const sg = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.24 - i * .025, .26 - i * .025, .55, 10)), i % 2 ? tMatA : tMatB);
        sg.rotation.z = Math.PI / 2;
        sg.position.set(i * .48, -.06 * i, 0);
        sg.castShadow = true;
        beachTail.add(sg);
        segs.push(sg);
      }
      beachTail.userData.segs = segs;
      addObj(beachTail);
    }

    // ---- 6. 第 4–5 段演出元素：半空舞台框、海边孤立红门、暖黄小吊灯、三条红地毯、袖子
    // 半空舞台投影框
    const stageFrameG = new T3.Group();
    stageFrameG.position.set(0, SEA_FLOOR_Y + 2.4, -124);
    box(4.8, .28, .24, matStageGold, 0, 3.2, 0, stageFrameG).castShadow = false;
    box(.28, 3.4, .24, matStageGold, -2.3, 1.5, 0, stageFrameG).castShadow = false;
    box(.28, 3.4, .24, matStageGold, 2.3, 1.5, 0, stageFrameG).castShadow = false;
    box(1.1, 3.1, .16, matCurtain, -1.75, 1.55, .08, stageFrameG).castShadow = false;
    box(1.1, 3.1, .16, matCurtain, 1.75, 1.55, .08, stageFrameG).castShadow = false;
    const stageFloorBox = box(4.4, .18, 2.4, matWoodSign, 0, -.09, 0, stageFrameG);
    stageFloorBox.castShadow = false;
    const stageRedDoor = door(1.12, 2.2, 'THE END');
    stageRedDoor.position.set(0, 0, -.6);
    stageFrameG.add(stageRedDoor);
    const stageCoat = mkEmptyCoat();
    stageFrameG.add(stageCoat.root);
    stageCoat.root.position.set(0, 0, .35);
    stageCoat.root.rotation.y = Math.PI;
    stageFrameG.visible = false;
    stageFrameG.scale.setScalar(.01);
    addObj(stageFrameG);

    // 孤立红门（第 4 段冒出到海边 x=4.4, z=-114）
    const BEACH_DOOR_POS = { x: 4.4, z: -114.0 };
    const beachRedDoor = door(1.16, 2.28, 'THE END');
    beachRedDoor.position.set(BEACH_DOOR_POS.x, SEA_FLOOR_Y, BEACH_DOOR_POS.z);
    beachRedDoor.rotation.y = -.42;
    beachRedDoor.visible = false;
    beachRedDoor.scale.setScalar(.01);
    W.add(beachRedDoor);

    // 门侧站着/挂着的空大衣（第 4–5 段）
    const beachCoat = mkEmptyCoat();
    beachCoat.root.position.set(BEACH_DOOR_POS.x + 1.15, SEA_FLOOR_Y, BEACH_DOOR_POS.z + .55);
    beachCoat.root.rotation.y = -.6;
    beachCoat.root.visible = false;

    // 礁石后露出的一只空袖子（第 4 段被踢进水里）
    const straySleeve = new T3.Group();
    const ssArm = box(.11, .62, .12, M.dark, 0, 0, 0, straySleeve);
    ssArm.rotation.z = 1.28;
    const ssCuff = box(.12, .06, .13, M.dim, -.32, .10, 0, straySleeve);
    ssCuff.rotation.z = 1.28;
    straySleeve.position.set(-4.3, SEA_FLOOR_Y + .18, -104.2);
    straySleeve.visible = false;
    addObj(straySleeve);

    // 旁白拎来的暖黄小吊灯实体
    const lanternG = new T3.Group();
    box(.02, .55, .02, matBrass, 0, .42, 0, lanternG).castShadow = false;
    box(.24, .05, .24, matBrass, 0, .14, 0, lanternG).castShadow = false;
    const lGlobe = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.11, .09, .24, 12)), matLanternGlow);
    lGlobe.position.y = .0;
    lanternG.add(lGlobe);
    box(.22, .04, .22, matBrass, 0, -.13, 0, lanternG).castShadow = false;
    lanternG.position.set(6.5, SEA_FLOOR_Y + 2.2, -120);
    lanternG.visible = false;
    addObj(lanternG);

    // 三条海边干净红地毯
    const beachCarpets = [];
    for (let i = 0; i < 3; i++) {
      const u = (i + .5) / 3;
      const cx = lerp(-.2, BEACH_DOOR_POS.x - .6, u);
      const cz = lerp(-105.0, BEACH_DOOR_POS.z + 1.0, u);
      const cp = safeTile(box(1.55, .026, 3.2, matCarpet, cx, SEA_FLOOR_Y + .016, cz, W), 1.55, 3.2, 2);
      cp.rotation.y = -.46;
      cp.castShadow = false;
      cp.visible = false;
      cp.scale.z = .01;
      beachCarpets.push({ m: cp, x: cx, z: cz, ry: -.46, scuffed: false });
    }

    // ---- 7. 第 6 段（顺从分支）专属封闭小走廊 + 整洁衣架（x = 26, z = -114）
    const BACKSTAGE = { x: 26.0, y: SEA_FLOOR_Y, z: -114.0 };
    const backstageG = new T3.Group();
    backstageG.position.set(BACKSTAGE.x, BACKSTAGE.y, BACKSTAGE.z);
    backstageG.visible = false;
    const bsFloor = safeTile(box(4.8, .16, 11.0, M.floor, 0, -.08, -4.5, backstageG), 4.8, 11.0, 2);
    bsFloor.castShadow = false;
    box(4.8, .12, 11.0, M.panel, 0, 3.4, -4.5, backstageG).castShadow = false;
    box(2.2, .03, 5.2, M.lamp, 0, 3.32, -4.5, backstageG).castShadow = false;
    box(.2, 3.4, 11.0, M.wall, -2.5, 1.7, -4.5, backstageG);
    box(.2, 3.4, 11.0, M.wall, 2.5, 1.7, -4.5, backstageG);
    box(5.0, 3.4, .2, M.wall, 0, 1.7, 1.0, backstageG);
    box(5.0, 3.4, .2, M.wall, 0, 1.7, -10.0, backstageG);
    // 衣架横杆与衣钩
    box(1.9, .08, .08, matBrass, 0, 1.85, -8.8, backstageG);
    box(.08, 1.9, .08, matBrass, -.9, .95, -8.8, backstageG);
    box(.08, 1.9, .08, matBrass, .9, .95, -8.8, backstageG);
    // 挂在衣钩上的安分空大衣
    const rackCoat = mkEmptyCoat();
    backstageG.add(rackCoat.root);
    rackCoat.root.position.set(0, .54, -8.75);
    rackCoat.sh.visible = false;
    // 墙边小木牌（顺从结局同样保留第四十三章线头）
    const bsPlate = label([
      ['第四十三章：衣架后头没有走廊（待定）', .38, .24, C.ink, 700],
      ['CH.43: NOTHING PAST THE RACK (TBD)', .74, .13, '#6d6860', 600]
    ], 1.65, .52, { bg: '#ece8df' });
    bsPlate.position.set(0, 2.45, -9.87);
    backstageG.add(bsPlate);
    addObj(backstageG);

    // ---- 8. 串行不抢断旁白队列 + 防超 8 秒无声保护
    let alive = true;
    let cleaned = false;
    const said = Object.create(null);
    const spokenDone = Object.create(null);
    const talkQ = [];
    let lastBeatT = G.T;
    let lastVoiceEndT = G.T;
    let inIntentionalSilence = false;
    let fadeOutStarted = false;

    const markBeat = () => { lastBeatT = G.T; };
    const enqueueTalk = (id, gap = .28) => {
      if (!alive || said[id] || !X.L || !X.L[id]) return;
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
    };

    run(function* () {
      while (alive && G.stage === 'end_a' && X.W === worldRef) {
        if (!talkQ.length || busy()) { yield 0; continue; }
        const [id, gap] = talkQ.shift();
        markBeat();
        if (typeof K.talk === 'function') {
          K.talk(id, gap);
          while (alive && G.stage === 'end_a' && busy()) yield 0;
          lastVoiceEndT = G.T;
          yield gap;
        } else {
          yield* say(id, gap);
          lastVoiceEndT = G.T;
        }
        spokenDone[id] = 1;
        markBeat();
      }
    });

    // ---- 9. 输入与清理监听（检查 G.stage，外部清场自动自毁）
    let sitting = false;
    let sitX = 0, sitZ = 0;
    let lastActionT = G.T;
    let stillTime = 0;
    let anyPlayerInput = false;
    let seg5PlayerActed = false;
    const markInput = () => {
      anyPlayerInput = true;
      lastActionT = G.T;
      if (curSeg === 5) seg5PlayerActed = true;
    };

    const ray = new T3.Raycaster();
    const ndc = V2 ? new V2() : null;

    const tryDirectTapHit = (clientX, clientY) => {
      if (!ndc || !X.cv || !X.cam) return false;
      const rect = X.cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, X.cam);
      let best = null, bestDist = 1e9;
      for (const h of localHits) {
        if (!h.o || !h.o.parent) continue;
        const res = ray.intersectObject(h.o, true);
        if (res.length && res[0].distance <= Math.min(h.r || 6, bestDist)) {
          best = h;
          bestDist = res[0].distance;
        }
      }
      if (best && typeof best.click === 'function') {
        best.click();
        return true;
      }
      return false;
    };

    const guardStage = () => {
      if (!alive || G.stage !== 'end_a' || X.W !== worldRef) {
        cleanup();
        return false;
      }
      return true;
    };

    const touchMap = Object.create(null);
    const onTouchStart = e => {
      if (!guardStage()) return;
      markInput();
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        touchMap[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now(), moved: false };
      }
    };
    const onTouchMove = e => {
      if (!guardStage()) return;
      for (const t of e.changedTouches) {
        const q = touchMap[t.identifier];
        if (q && Math.hypot(t.clientX - q.x, t.clientY - q.y) > 12) q.moved = true;
      }
    };
    const onTouchEnd = e => {
      if (!guardStage()) return;
      lastActionT = G.T;
      for (const t of e.changedTouches) {
        const q = touchMap[t.identifier];
        delete touchMap[t.identifier];
        if (!q || q.moved || performance.now() - q.t > 280) continue;
        if (e.target && e.target.closest && e.target.closest('#ui')) continue;
        // 手机点一下屏幕上的物体即直接互动，命中时不误触发跳跃
        if (me.on && tryDirectTapHit(t.clientX, t.clientY)) {
          e.stopImmediatePropagation();
        }
      }
    };
    const onMouseDown = e => {
      if (!guardStage()) return;
      markInput();
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      // 非指针锁定下点中物体也可直接互动
      if (me.on && !document.pointerLockElement) {
        tryDirectTapHit(e.clientX, e.clientY);
      }
    };
    const onKeyDown = () => {
      if (!guardStage()) return;
      markInput();
    };

    let rafId = 0;
    const watchdog = () => {
      if (cleaned) return;
      if (!alive || G.stage !== 'end_a' || X.W !== worldRef) {
        cleanup();
        return;
      }
      rafId = requestAnimationFrame(watchdog);
    };

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      talkQ.length = 0;
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchmove', onTouchMove, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
      for (const h of [...localHits]) dropHit(h.o);
      safeLens(null);
      safeClamp(null);
      safeFloor(() => 0);
      G.tick = null;
      me.g = 15;
      me.jv = 4.6;
      me.eye = 1.62;
      me.roll = 0;
      me.look = null;
      safeHum(.05);
      for (let i = ownObjs.length - 1; i >= 0; i--) {
        const it = ownObjs[i];
        if (it.o && it.o.parent) it.o.parent.remove(it.o);
      }
      ownObjs.length = 0;
      for (const g of ownGeos) { try { g.dispose(); } catch (e) {} }
      ownGeos.length = 0;
      for (const m of ownMats) { try { m.dispose(); } catch (e) {} }
      ownMats.length = 0;
      for (const t of ownTexs) { try { t.dispose(); } catch (e) {} }
      ownTexs.length = 0;
    };

    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchmove', onTouchMove, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);
    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    rafId = requestAnimationFrame(watchdog);

    // ---- 10. 地面高度与无卡死全段碰撞边界
    let sideDoorOpen = false;
    let mainDoorLocked = true;
    let rampUnlocked = false;
    let inBackstage = false;

    const onDryRock = (x, z) => {
      const dx = x - DRY_ROCK.x, dz = z - DRY_ROCK.z;
      const c = Math.cos(-.18), s = Math.sin(-.18);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      return Math.abs(lx) < DRY_ROCK.w * .54 && Math.abs(lz) < DRY_ROCK.d * .54;
    };

    safeFloor((x, z) => {
      if (inBackstage) return BACKSTAGE.y;
      if (z >= RAMP_Z0 && x >= -HX - .45) return 0;
      if (z >= RAMP_Z1 && x < -HX + .1) return rampYAt(z);
      if (z < RAMP_Z1 + 3.0) {
        if (onDryRock(x, z)) return SEA_FLOOR_Y + DRY_ROCK.h - .04;
        return SEA_FLOOR_Y;
      }
      return 0;
    });

    safeClamp(p => {
      const r = .34;
      if (inBackstage) {
        p.x = clamp(p.x, BACKSTAGE.x - 2.05, BACKSTAGE.x + 2.05);
        p.z = clamp(p.z, BACKSTAGE.z - 8.5, BACKSTAGE.z + .65);
        return null;
      }
      // 走廊内部 (x > -HX - .15, z > -46.2)
      if (p.x > -HX - .15 && p.z > Z_COR_END - .4) {
        p.x = Math.min(p.x, HX - r);
        p.z = clamp(p.z, Z_COR_END + r, Z_COR_START - r);
        const nearSideGap = sideDoorOpen && Math.abs(p.z - SIDE_DOOR_Z) < .46;
        if (p.x < -HX + r) {
          if (!nearSideGap) p.x = -HX + r;
          else p.z = clamp(p.z, SIDE_DOOR_Z - .44, SIDE_DOOR_Z + .44);
        }
        return null;
      }
      // 侧门外平台与斜坡 (z > RAMP_Z1)
      if (p.z > RAMP_Z1) {
        p.x = clamp(p.x, RAMP_X - RAMP_W / 2 + .42, sideDoorOpen && p.z > -44.2 ? -HX + .35 : RAMP_X + RAMP_W / 2 - .35);
        p.z = Math.min(p.z, -40.8);
        if (!rampUnlocked && p.z < RAMP_Z1 + 2.0) p.z = RAMP_Z1 + 2.0;
        return null;
      }
      // 第 3–6 段海滩与浅海
      p.x = clamp(p.x, -34, 34);
      const maxBeachNorth = curSeg >= 6 && choice === 'no' ? -144 : -134;
      p.z = clamp(p.z, maxBeachNorth, -81.0);
      return null;
    });

    // 干礁石点击坐下 / 起身互动
    const sitOnRock = () => {
      if (curSeg < 3 || inBackstage) return;
      markInput();
      if (Math.hypot(me.p.x - DRY_ROCK.x, me.p.z - DRY_ROCK.z) > 3.2) {
        me.p.x = lerp(me.p.x, DRY_ROCK.x, .65);
        me.p.z = lerp(me.p.z, DRY_ROCK.z, .65);
      }
      sitting = !sitting;
      sitX = me.p.x;
      sitZ = me.p.z;
      FX.step();
      markBeat();
      if (curSeg === 3 && !said.ea7 && !busy()) enqueueTalk('ea7', .3);
    };
    addHit(dryRock, 6.2, sitOnRock);

    // 海岸环境海浪声脉冲控制
    let nextWaveAudioT = G.T + 2.0;
    let nextApplauseT = 99999;

    // 主每帧更新：海水波浪、草叶摇曳、大衣摆动、脚印淡出、物体踢飞、坐姿相机与防 >8s 静音守护
    const stepWorld = (dt, now) => {
      G.end.seg = curSeg;
      G.end.choice = choice;
      G.end.t = +(now - stageStartT).toFixed(2);

      // 统计发呆与移动
      const spH = Math.hypot(me.v.x, me.v.z);
      if (spH > .22 || me.air) {
        stillTime = 0;
        lastActionT = now;
        if (curSeg === 1 && !me.air && Math.hypot(me.p.x - lastFootPos.x, me.p.z - lastFootPos.z) > .85) {
          lastFootPos.copy(me.p);
          spawnFootprint(me.p.x, me.p.z, me.yaw);
        }
        if (sitting && Math.hypot(me.p.x - sitX, me.p.z - sitZ) > .75) sitting = false;
      } else if (me.on) {
        stillTime += dt;
      }
      if (sitting) {
        me.eye = lerp(me.eye, .98, Math.min(1, dt * 6));
      } else {
        me.eye = lerp(me.eye, 1.62, Math.min(1, dt * 6));
      }

      // 脚印淡出
      for (let i = footprints.length - 1; i >= 0; i--) {
        if (now - footprints[i].born > 6.5) {
          const f = footprints.splice(i, 1)[0];
          if (f.m.parent) f.m.parent.remove(f.m);
        }
      }

      // 走廊小木牌倾倒插值 + 碰撞推倒
      for (const sg of corSigns) {
        if (!sg.knocked && curSeg === 1 && Math.hypot(me.p.x - sg.x, me.p.z - sg.z) < .82) sg.knock();
        if (sg.knocked) {
          sg.tilt = lerp(sg.tilt, sg.targetTilt, Math.min(1, dt * 9));
          sg.g.rotation.z = sg.tilt;
        }
      }

      // 走廊旧苹果物理
      for (const ap of corApples) {
        if (curSeg === 1 && Math.hypot(me.p.x - ap.x, me.p.z - ap.z) < .58 && now - ap.kickT > .35) {
          const dx = ap.x - me.p.x, dz = ap.z - me.p.z, d = Math.hypot(dx, dz) || 1;
          ap.vx = dx / d * Math.max(3.4, spH * 1.6);
          ap.vz = dz / d * Math.max(3.4, spH * 1.6);
          ap.vy = 1.6;
          ap.kickT = now;
          FX.tick();
          if (!said.ea2b && !busy() && !talkQ.length) enqueueTalk('ea2b', .25);
        }
        if (Math.abs(ap.vx) + Math.abs(ap.vz) + Math.abs(ap.vy) > .01) {
          ap.vy -= 14 * dt;
          ap.x += ap.vx * dt;
          ap.y += ap.vy * dt;
          ap.z += ap.vz * dt;
          if (ap.y < ap.minY) { ap.y = ap.minY; ap.vy = Math.abs(ap.vy) > 1 ? -ap.vy * .42 : 0; }
          if (Math.abs(ap.x) > HX - .2) { ap.x = Math.sign(ap.x) * (HX - .2); ap.vx *= -.6; }
          ap.z = clamp(ap.z, Z_COR_END + .3, Z_COR_START - .3);
          const damp = Math.exp(-1.4 * dt);
          ap.vx *= damp;
          ap.vz *= damp;
          ap.o.position.set(ap.x, ap.y, ap.z);
          ap.o.rotation.x += ap.vz * dt * 6;
          ap.o.rotation.z -= ap.vx * dt * 6;
        }
      }

      // 海滩旧账可踢物件物理与水波浮沉
      for (const b of beachBalls) {
        const inWater = b.z < -105.5 - seaShoreOffset;
        if (curSeg >= 3 && curSeg <= 6 && !inBackstage && Math.hypot(me.p.x - b.x, me.p.z - b.z) < b.r + .52 && now - b.kickT > .35) {
          b.kick();
        }
        if (inWater && !b.kicked && b.vy <= 0.1) {
          b.y = baseSeaY + Math.sin(now * 2.1 + b.x) * .045 + (b.isMoon ? .14 : .03);
        } else {
          b.vy -= 13 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          const floorY = inWater ? baseSeaY + (b.isMoon ? .10 : .02) : b.minY;
          if (b.y < floorY) {
            b.y = floorY;
            if (b.vy < -1.2) { b.vy *= -.35; FX.tick(); }
            else { b.vy = 0; b.kicked = false; }
          }
        }
        const damp = Math.exp(-(inWater ? 1.8 : 1.1) * dt);
        b.vx *= damp;
        b.vz *= damp;
        b.x = clamp(b.x, -30, 30);
        b.z = clamp(b.z, -148, -84);
        b.o.position.set(b.x, b.y, b.z);
        if (Math.hypot(b.vx, b.vz) > .08) {
          b.o.rotation.x += b.vz * dt * 2.5;
          b.o.rotation.z -= b.vx * dt * 2.5;
        }
      }

      // 海水波浪起伏与岸边泡沫线
      if (curSeg >= 2 && !inBackstage) {
        const tideBob = Math.sin(now * .9) * .035;
        seaMesh.position.y = baseSeaY + tideBob;
        seaMesh.position.z = -165 - seaShoreOffset;
        for (let i = 0; i < seaPosAttr.count; i++) {
          const vx = seaPosAttr.getX(i), vz = seaBaseZ[i];
          seaPosAttr.setY(i, Math.sin(vx * .14 + now * 1.35) * .09 + Math.cos(vz * .18 + now * 1.05) * .07);
        }
        seaPosAttr.needsUpdate = true;
        foamMesh.position.z = -104.5 - seaShoreOffset + Math.sin(now * 1.0) * .95;
        foamMesh.position.y = SEA_FLOOR_Y + .032;
        texFoam.offset.x = now * .02;

        for (const cl of clouds) {
          cl.g.position.x += cl.sp * dt;
          if (cl.g.position.x > 110) cl.g.position.x = -110;
        }
        for (let i = 0; i < grassData.length; i++) {
          const gd = grassData[i];
          qDummy.position.set(gd.x, SEA_FLOOR_Y + .20 * gd.sc, gd.z);
          qDummy.rotation.set(Math.sin(now * 1.9 + gd.ph) * .16, gd.ry, Math.cos(now * 1.4 + gd.ph) * .10);
          qDummy.scale.set(1, gd.sc, 1);
          qDummy.updateMatrix();
          grassIM.setMatrixAt(i, qDummy.matrix);
        }
        grassIM.instanceMatrix.needsUpdate = true;

        if (tideDoorRing) tideDoorRing.rotation.y += dt * 1.1;
        if (beachTail) {
          const segs = beachTail.userData.segs;
          for (let i = 0; i < segs.length; i++) {
            segs[i].position.y = -.06 * i + Math.sin(now * 1.8 - i * .6) * (.04 + i * .018);
          }
        }
      }

      // 海风 / 浪涛低频声效 & 第 2 段走廊内闷闷掌声（仅用 K.X.noise）
      if (curSeg >= 2 && now >= nextWaveAudioT && !inBackstage) {
        nextWaveAudioT = now + 2.6 + R() * 1.8;
        safeNoise(260 + R() * 120, 1.9, curSeg >= 3 ? .075 : .04, 'bandpass', 170);
      }
      if (curSeg === 2 && now >= nextApplauseT) {
        nextApplauseT = now + 4.4 + R() * 2.2;
        safeNoise(780, .95, .045, 'bandpass', 420);
      }
    };

    G.tick = dt => {
      if (!guardStage()) return;
      stepWorld(dt, G.T);
    };

    // 防“任何玩法下超过 8 秒没人说话”：返回是否需要由外层触发桥接句
    const silenceExceeded = () => {
      if (busy() || talkQ.length || inIntentionalSilence || fadeOutStarted) {
        if (busy()) lastVoiceEndT = G.T;
        return false;
      }
      return G.T - lastVoiceEndT >= 5.2;
    };

    const speakBridgeIfNeeded = pool => {
      if (!silenceExceeded()) return false;
      for (const id of pool) {
        if (!said[id] && X.L && X.L[id]) {
          enqueueTalk(id, .25);
          return true;
        }
      }
      return false;
    };

    try {
      // ======================================================================
      // 第 1 段（0:00–0:44）：光圈外侧的尾随走廊
      // ======================================================================
      curSeg = 1;
      fade(0, .85, '#1a1b1f');
      narratorLight.position.set(0, 3.2, -10.5);
      yield .55;
      enqueueTalk('ea1', .35);

      const seg1Start = G.T;
      let prevLoopT = G.T;
      let coatZ = -10.5;
      let coatTargetZ = -10.5;
      let surgeActive = false;
      let lampDimIdx = 0;

      const dimBehindLamps = zLimit => {
        let changed = false;
        for (let i = 0; i < lampCoords.length; i++) {
          if (lampCoords[i][2] && lampCoords[i][1] > zLimit) {
            lampCoords[i][2] = false;
            changed = true;
          }
        }
        if (changed) {
          syncLampInstances();
          FX.tick();
        }
      };
      // 先熄掉玩家出生点背后及脚边两盏顶灯
      dimBehindLamps(-1.0);

      me.on = true;
      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = clamp(G.T - prevLoopT, 0, .05);
        prevLoopT = G.T;
        const t1 = G.T - seg1Start;

        // 空大衣沿走廊核心路径稳步前行，红毯随脚步铺长
        const coatProgress = clamp(t1 / 38.5, 0, 1);
        coatTargetZ = lerp(-10.5, -44.2, coatProgress);
        if (me.p.z - coatZ < 4.5 && coatZ > -42.5) {
          // 玩家冲到 4.5 米内，聚光圈存心往前蹿一截把玩家甩在影子里
          coatTargetZ = Math.min(coatTargetZ, me.p.z - 7.5);
          if (!surgeActive) {
            surgeActive = true;
            dimBehindLamps(me.p.z - 3.5);
            enqueueTalk('ea2', .3);
          }
        }
        coatZ = lerp(coatZ, clamp(coatTargetZ, -44.5, -10.5), clamp(dt * 2.8, 0, 1));
        heroCoat.root.position.set(0, 0, coatZ);
        heroCoat.phase += dt * 4.8;
        heroCoat.bodyG.position.y = Math.abs(Math.sin(heroCoat.phase)) * .055;
        heroCoat.sleeveL.rotation.x = Math.sin(heroCoat.phase) * .52;
        heroCoat.sleeveR.rotation.x = -Math.sin(heroCoat.phase) * .52;
        spotG.position.set(0, 0, coatZ);
        narratorLight.position.set(0, 3.1, coatZ);
        setCorCarpetLen(Math.max(18, 2 - coatZ + 1.5));

        // 玩家若一路往前走，逐步关掉脚边后面的顶灯
        if (t1 > 9 && lampDimIdx === 0) {
          lampDimIdx = 1;
          dimBehindLamps(me.p.z - 1.5);
          if (!said.ea2 && me.p.z < -8) enqueueTalk('ea2', .3);
        }
        if (t1 > 16 && !said.ea2) {
          dimBehindLamps(me.p.z - 2.0);
          enqueueTalk('ea2', .3);
        }

        // 不动手保底：20 秒后若玩家仍停在后方，聚光余风温柔将其推往走廊深处
        if (stillTime > 12 && t1 > 20 && me.p.z > -38.0) {
          me.p.z -= 2.25 * dt;
          me.p.x = lerp(me.p.x, -1.6, clamp(dt * .9, 0, 1));
        }

        speakBridgeIfNeeded(['ea1b', 'ea1c', 'ea2b', 'ea2c']);

        if (t1 >= 49.0 && !busy() && !talkQ.length) break;
      }

      // ======================================================================
      // 第 2 段（0:45–1:32）：被锁的正门与窄侧门斜坡
      // ======================================================================
      curSeg = 2;
      const seg2Start = G.T;
      // 正门为大衣敞开 -> 大衣昂首走入 -> 砰地关门落锁 -> 挂“主角已入场”木牌
      yield mainRedDoor.open(1.65, .75);
      yield tween(.9, k => {
        heroCoat.root.position.z = lerp(coatZ, Z_COR_END - 1.4, ease(k));
        spotG.position.z = heroCoat.root.position.z;
        narratorLight.position.z = heroCoat.root.position.z;
      });
      yield mainRedDoor.open(0, .38);
      FX.slam(.85);
      mainDoorLocked = true;
      heroCoat.root.visible = false;
      spotG.visible = false;
      starSign.visible = true;
      tween(.45, k => starSign.scale.setScalar(Math.max(.001, k)), backEase);
      enqueueTalk('ea3', .35);

      // 同时左侧踢脚线边无人看管的灰木窄侧门悄然裂开，淡蓝灰冷天光漫入
      yield .45;
      sideDoorOpen = true;
      sideDoor.open(-1.55, .95);
      FX.creak();
      nextApplauseT = G.T + 1.8;

      let steppedOut = false;
      let envBlended = false;
      const corSky = new T3.Color(0x1f2126);
      const seaSky = new T3.Color(0x9ab0be);
      prevLoopT = G.T;

      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = clamp(G.T - prevLoopT, 0, .05);
        prevLoopT = G.T;
        const t2 = G.T - seg2Start;

        // 玩家走出侧门踏上灰石堤道
        if (!steppedOut && me.p.x < -HX + .15) {
          steppedOut = true;
          enqueueTalk('ea4', .3);
        }

        // 随着沿斜坡往下走，天光和雾气从昏暗走廊渐渐过渡到冷淡灰蓝海雾
        if (steppedOut || me.p.x < -HX + 1.2) {
          const u = clamp((-43.5 - me.p.z) / 38.0, 0, 1);
          _tmpCol.copy(corSky).lerp(seaSky, u * .92);
          safeSky(_tmpCol, lerp(12, 26, u), lerp(56, 175, u));
          safeSun(SEA_SUN, lerp(.45, 1.35, u));
          safeHemi(lerp(.72, 1.68, u), u > .5 ? 0x8f999d : 0x676b6c);
          narratorLight.intensity = lerp(2.2, 0.2, u);
          envBlended = true;
        }

        // 不动手保底：如果玩家滞留走廊内，第 13 秒起由微风温柔牵引挤出侧门并沿坡下行
        if (stillTime > 8.5 && t2 > 13.0) {
          if (me.p.x > -HX - 1.5 && Math.abs(me.p.z - SIDE_DOOR_Z) > .45) {
            me.p.z = lerp(me.p.z, SIDE_DOOR_Z, clamp(dt * 2.1, 0, 1));
          } else if (me.p.x > RAMP_X) {
            me.p.x -= 2.3 * dt;
            me.p.z = lerp(me.p.z, SIDE_DOOR_Z, clamp(dt * 3.0, 0, 1));
          } else if (me.p.z > RAMP_Z1 + 3.0) {
            me.p.z -= 2.4 * dt;
          }
        }

        if (t2 > 18 && !said.ea4 && !steppedOut) {
          enqueueTalk('ea4', .3);
        }
        speakBridgeIfNeeded(['ea3b', 'ea4b', 'ea4c']);

        // 到斜坡底部且时长到约 48 秒时解锁进入宽阔海滩
        if (t2 >= 42 && !rampUnlocked) {
          rampUnlocked = true;
          if (!envBlended) {
            safeSky(seaSky, 26, 175);
            safeSun(SEA_SUN, 1.35);
            safeHemi(1.68, 0x8f999d);
          }
        }
        if ((rampUnlocked && me.p.z < RAMP_Z1 + 2.5 && t2 >= 48) || t2 >= 52) {
          rampUnlocked = true;
          if (me.p.z > RAMP_Z1 - 2.0) {
            // 确保平滑落到海滩开阔处
            me.p.z = RAMP_Z1 - 2.0;
          }
          break;
        }
      }

      // ======================================================================
      // 第 3 段（1:32–2:22）：退潮浅海滩（旧账漂流物）
      // ======================================================================
      curSeg = 3;
      const seg3Start = G.T;
      safeSky(0x9ab0be, 26, 180);
      safeSun(SEA_SUN, 1.42);
      safeHemi(1.72, 0x8e989c);
      narratorLight.intensity = 0;
      safeHum(.01);

      enqueueTalk('ea5', .35);

      let debtMentioned = false;
      const hasSeaLedger = hasLedgerTag('left_for_cat') || hasLedgerTag('cut_star');
      prevLoopT = G.T;
      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = clamp(G.T - prevLoopT, 0, .05);
        prevLoopT = G.T;
        const t3 = G.T - seg3Start;

        // 检测接近水边旧物或点击踢回触发 ea6
        const nearDebt = beachBalls.some(b => Math.hypot(me.p.x - b.x, me.p.z - b.z) < 4.2);
        if (!debtMentioned && (nearDebt || t3 > 11.5) && !busy()) {
          debtMentioned = true;
          enqueueTalk('ea6', .35);
        }

        // 触发吃醋翻旧账 ea7（若 G.ledger 记有 left_for_cat / cut_star 更早翻账）
        if ((sitting || (hasSeaLedger && t3 > 17.0) || (me.p.z < -98.0 && t3 > 20.0) || t3 > 24.0) && !said.ea7 && !busy()) {
          enqueueTalk('ea7', .35);
        }

        // 不动手保底：温柔海风把原地不动的主角带向平礁石边
        if (stillTime > 12 && t3 > 18 && me.p.z > -100.5) {
          me.p.x = lerp(me.p.x, DRY_ROCK.x + 1.2, clamp(dt * .95, 0, 1));
          me.p.z -= 1.65 * dt;
        }

        speakBridgeIfNeeded(['ea5b', 'ea6b', 'ea7b']);

        if (t3 >= 51.0 && spokenDone.ea7 && !busy() && !talkQ.length) break;
      }

      // ======================================================================
      // 第 4 段（2:22–3:12）：反转：红门前的空壳，拎灯找来海边
      // ======================================================================
      curSeg = 4;
      const seg4Start = G.T;

      // 1) 半空浮起舞台投影框，暖灯骤亮
      stageFrameG.visible = true;
      FX.rise();
      narratorLight.position.set(0, SEA_FLOOR_Y + 4.4, -121);
      narratorLight.color.setHex(0xffe1a6);
      yield tween(.95, k => {
        stageFrameG.scale.setScalar(Math.max(.01, ease(k)));
        narratorLight.intensity = 3.2 * k;
      }, backEase);
      enqueueTalk('ea8', .15);
      while (alive && !spokenDone.ea8) yield 0;

      // 2) 方案写明的故意安静 5 秒：大衣空壳软塌塌栽倒在舞台门槛，灯随即熄灭
      inIntentionalSilence = true;
      const silenceT0 = G.T;
      yield 1.0;
      FX.thud();
      me.shake = Math.max(me.shake, .06);
      yield tween(.65, k => {
        const e = ease(k);
        stageCoat.bodyG.scale.set(1 + .25 * e, lerp(1, .16, e), 1 + .25 * e);
        stageCoat.bodyG.position.y = lerp(0, -.12, e);
        stageCoat.bodyG.rotation.x = lerp(0, 1.38, e);
      });
      while (alive && G.T - silenceT0 < 5.0) yield 0;
      inIntentionalSilence = false;
      lastVoiceEndT = G.T;

      // 舞台灯瞬间熄灭，海边雾里冒出孤立红门，旁白亲自拎着暖黄吊灯跑来海边！
      FX.pop();
      narratorLight.intensity = 0;
      yield tween(.45, k => stageFrameG.scale.setScalar(Math.max(.001, 1 - k)));
      stageFrameG.visible = false;

      beachRedDoor.visible = true;
      tween(.6, k => beachRedDoor.scale.setScalar(Math.max(.01, k)), backEase);
      beachCoat.root.visible = true;
      straySleeve.visible = true;
      lanternG.visible = true;
      lanternG.position.set(11.0, SEA_FLOOR_Y + 2.3, -124.0);
      narratorLight.position.copy(lanternG.position);
      narratorLight.intensity = 2.8;

      enqueueTalk('ea9', .35);

      // 拎灯奔来海边（靠近玩家与礁石）
      const lx0 = lanternG.position.x, lz0 = lanternG.position.z;
      const lx1 = 1.6, lz1 = -106.2;
      yield tween(2.1, k => {
        const e = ease(k);
        lanternG.position.set(lerp(lx0, lx1, e), SEA_FLOOR_Y + 2.1 + Math.abs(Math.sin(k * 18)) * .16, lerp(lz0, lz1, e));
        narratorLight.position.copy(lanternG.position);
      });

      // 3) 旁白私心掩饰：把潮水往后调退、现铺三条干净红地毯、一脚把礁石后空袖子踹进水里
      while (alive && !spokenDone.ea9) yield 0;
      FX.pop();
      tween(1.8, k => {
        seaShoreOffset = 3.2 * ease(k);
        baseSeaY = SEA_FLOOR_Y - (hasMoonDebt ? .04 : .16) - .14 * ease(k);
      });
      for (let i = 0; i < beachCarpets.length; i++) {
        const cp = beachCarpets[i];
        cp.m.visible = true;
        tween(.65, k => { cp.m.scale.z = Math.max(.01, ease(k)); });
        FX.step();
        yield .18;
      }
      // 吊灯冲向袖子一脚踹进海里
      yield tween(.55, k => {
        lanternG.position.x = lerp(lx1, -3.5, ease(k));
        lanternG.position.z = lerp(lz1, -104.5, ease(k));
        narratorLight.position.copy(lanternG.position);
      });
      FX.bump();
      tween(.85, k => {
        straySleeve.position.set(lerp(-4.3, -6.4, k), SEA_FLOOR_Y + .18 + Math.sin(k * Math.PI) * .9, lerp(-104.2, -112.5, k));
        straySleeve.rotation.y = k * 5;
      }, ease, () => { straySleeve.visible = false; FX.tick(); });

      enqueueTalk('ea10', .35);

      // 吊灯回到红门前地毯上方
      yield tween(1.1, k => {
        lanternG.position.set(lerp(-3.5, BEACH_DOOR_POS.x - .9, ease(k)), SEA_FLOOR_Y + 2.25, lerp(-104.5, BEACH_DOOR_POS.z + 1.4, ease(k)));
        narratorLight.position.copy(lanternG.position);
      });

      while (alive && (G.T - seg4Start < 50.5 || !spokenDone.ea10 || busy() || talkQ.length)) {
        yield 0;
        speakBridgeIfNeeded(['ea9b', 'ea10b', 'ea10c']);
      }

      // ======================================================================
      // 第 5 段（3:12–4:05）：说“不”的抉择（暖光地毯红门 vs 冰凉空阔海面）
      // ======================================================================
      curSeg = 5;
      const seg5Start = G.T;
      enqueueTalk('ea11', .3);

      // 绑定地毯边互动（踩乱 / 点击地毯）与红门点击（顺从）
      let carpetMessed = false;
      for (const cp of beachCarpets) {
        addHit(cp.m, 5.5, () => {
          if (curSeg !== 5 || choice) return;
          if (!cp.scuffed) {
            cp.scuffed = true;
            carpetMessed = true;
            cp.m.rotation.y = cp.ry + (R() < .5 ? .24 : -.24);
            cp.m.position.x += (R() - .5) * .35;
            FX.step();
            markBeat();
          }
        });
      }
      let doorClickedObey = false;
      addHit(beachRedDoor, 6.5, () => {
        if (curSeg === 5 && !choice) doorClickedObey = true;
      });

      let seaFaceT = 0;
      let seg5IdleT = 0;
      let hesitatingT = 0;
      let yaw0Seg5 = me.yaw;
      prevLoopT = G.T;

      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = clamp(G.T - prevLoopT, 0, .05);
        prevLoopT = G.T;
        const t5 = G.T - seg5Start;
        const spH = Math.hypot(me.v.x, me.v.z);
        if (spH > .25 || Math.abs(angDiff(me.yaw, yaw0Seg5)) > .18) seg5PlayerActed = true;

        // 顺从判定：走上红地毯靠近红门，或点击红门
        const distDoor = Math.hypot(me.p.x - BEACH_DOOR_POS.x, me.p.z - BEACH_DOOR_POS.z);
        const onCarpetNearDoor = me.p.x > 1.8 && me.p.z < -108.0 && distDoor < 3.4;
        if ((doorClickedObey || (onCarpetNearDoor && t5 > 1.5 && seg5PlayerActed)) && spokenDone.ea11) {
          choice = 'obey';
          break;
        }

        // 踩乱地毯边缘判定（斜跨/横踩地毯未去门前）
        for (const cp of beachCarpets) {
          if (!cp.scuffed && Math.hypot(me.p.x - cp.x, me.p.z - cp.z) < 1.25 && me.p.x < 2.2) {
            cp.scuffed = true;
            carpetMessed = true;
            seg5PlayerActed = true;
            cp.m.rotation.y = cp.ry + .18;
            FX.step();
          }
        }

        // 说“不”判定（不用按钮）：主动操作后在水边/礁石区域面向大海背对红门满 10 秒（或踩乱地毯后再面朝大海站/坐满 10 秒）
        const awayFromDoor = distDoor > 4.0 && me.p.x < 2.4;
        const fwdZ = -Math.cos(me.yaw); // yaw=0 时望向 -Z 大海
        const facingSea = fwdZ < -.32;
        if (seg5PlayerActed && awayFromDoor && (facingSea || carpetMessed)) {
          seaFaceT += dt;
        } else {
          seaFaceT = Math.max(0, seaFaceT - dt * 1.5);
        }

        if (spH < .18 && !me.air) seg5IdleT += dt;
        else seg5IdleT = 0;

        // 迟疑或静候期间说 ea12（同时保证与 ea11/ea19 之间不超 8 秒无声）
        if (!said.ea12 && !busy()) {
          hesitatingT += dt;
          if (hesitatingT >= 5.5 || seaFaceT >= 3.5 || seg5IdleT >= 11.0) {
            enqueueTalk('ea12', .3);
          }
        }

        // 面向大海满 10 秒 -> 说“不”！
        if (seaFaceT >= 10.0 || (seg5PlayerActed && t5 > 42 && distDoor > 4.0)) { // not going, for this long, is an answer too
          choice = 'no';
          break;
        }

        // 不动手挂机满 25 秒 -> 自动温和收尾
        if (seg5IdleT >= 25.0 && t5 >= 24.5) {
          choice = 'idle';
          break;
        }

        // 防止在说“不”10 秒或犹豫/静候过程中超过 8 秒无声
        if (said.ea12) speakBridgeIfNeeded(['ea11b', 'ea12b']);
      }

      // 清理第 5 段互动热区
      dropHit(beachRedDoor);
      for (const cp of beachCarpets) dropHit(cp.m);

      // ======================================================================
      // 第 6 段（4:05–4:50）：三种结局、20 秒自由漫步、慢慢变白、yield* K.home(0)
      // ======================================================================
      curSeg = 6;
      G.end.choice = choice;

      if (choice === 'obey') {
        // ---- 分支 A：顺从（踩地毯进红门 -> 暖灯亮 -> 整洁衣架小走廊里安分挂着空大衣）
        beachRedDoor.open(1.75, .85);
        FX.ding();
        narratorLight.intensity = 3.8;
        enqueueTalk('ea18', .35);
        while (alive && !spokenDone.ea18) yield 0;

        // 步入红门并切入暖灯小走廊
        yield fade(1, .55, '#f2ece0');
        inBackstage = true;
        backstageG.visible = true;
        lanternG.visible = false;
        beachRedDoor.visible = false;
        beachCoat.root.visible = false;
        for (const cp of beachCarpets) cp.m.visible = false;
        safeSky(0xe5dfd3, 18, 90);
        safeSun(LAMP_SUN, 1.1);
        safeHemi(1.9, 0xdad4c8);
        narratorLight.position.set(BACKSTAGE.x, BACKSTAGE.y + 2.6, BACKSTAGE.z - 6.0);
        narratorLight.intensity = 1.8;
        me.p.set(BACKSTAGE.x, BACKSTAGE.y, BACKSTAGE.z - .4);
        me.yaw = 0;
        me.pitch = 0;
        sitting = false;
        yield fade(0, .75, '#f2ece0');

        // 玩家可触碰衣架上的空大衣轻晃
        addHit(rackCoat.root, 5.5, () => {
          FX.tick();
          tween(.5, k => { rackCoat.root.rotation.z = Math.sin(k * Math.PI * 3) * .12 * (1 - k); });
          if (!said.ea18b && !busy() && !talkQ.length) enqueueTalk('ea18b', .25);
        });

        // 20 秒左右自由漫步（4.2s 播 ea20，保证衔接不超 8 秒）
        const freeT0 = G.T;
        while (alive && G.T - freeT0 < 21.0) {
          yield 0;
          if (!said.ea20 && G.T - freeT0 > 4.2 && !busy() && !talkQ.length) {
            enqueueTalk('ea20', .3);
          }
          if (spokenDone.ea20) speakBridgeIfNeeded(['ea18b', 'ea18c']);
        }
      } else if (choice === 'no') {
        // ---- 分支 B：说“不”（关半盏灯、赌气只哄空大衣、地毯融沙、红门远退、雾气散尽、气消陪你看海）
        // 1) 关半盏灯，吊灯拧身跑去照着红门边的空大衣，旁白只跟空大衣说话
        FX.tick();
        narratorLight.intensity = 1.25;
        narratorLight.color.setHex(0xd6d1c6);
        tween(.85, k => {
          const e = ease(k);
          lanternG.position.set(
            lerp(BEACH_DOOR_POS.x - .9, BEACH_DOOR_POS.x + .8, e),
            SEA_FLOOR_Y + 2.05,
            lerp(BEACH_DOOR_POS.z + 1.4, BEACH_DOOR_POS.z + .7, e)
          );
          narratorLight.position.copy(lanternG.position);
        });
        enqueueTalk('ea13', .35);
        while (alive && !spokenDone.ea13) yield 0;

        // 2) ea14：继续夸大衣懂事，同时三条红地毯融化进沙子里
        yield 2.4;
        enqueueTalk('ea14', .35);
        tween(2.4, k => {
          const e = ease(k);
          matCarpet.opacity = 1 - e;
          for (const cp of beachCarpets) cp.m.position.y = SEA_FLOOR_Y + .016 - .04 * e;
        }, ease, () => {
          for (const cp of beachCarpets) cp.m.visible = false;
        });
        while (alive && !spokenDone.ea14) yield 0;

        // 2b) ea14b：继续赌气只跟大衣说话
        yield 1.8;
        enqueueTalk('ea14b', .35);
        while (alive && !spokenDone.ea14b) yield 0;

        // 3) ea15：接着跟大衣热络，同时红门退成天边小黑点、空大衣瘪掉漂入浅海、所有雾气彻底散尽！
        yield 2.2;
        enqueueTalk('ea15', .35);
        const doorX0 = beachRedDoor.position.x, doorZ0 = beachRedDoor.position.z;
        const coatX0 = beachCoat.root.position.x, coatZ0 = beachCoat.root.position.z;
        const fogStartColor = new T3.Color(0x9ab0be);
        const clearSkyColor = new T3.Color(0xb9d1de);
        tween(5.8, k => {
          const e = ease(k);
          beachRedDoor.position.set(lerp(doorX0, 8.5, e), SEA_FLOOR_Y, lerp(doorZ0, -210, e));
          beachRedDoor.scale.setScalar(lerp(1, .35, e));
          beachCoat.root.position.set(lerp(coatX0, -14.0, e), SEA_FLOOR_Y - .22 * e, lerp(coatZ0, -158, e));
          beachCoat.bodyG.scale.y = lerp(1, .36, e);
          beachCoat.bodyG.rotation.x = lerp(0, 1.32, e);
          _tmpCol.copy(fogStartColor).lerp(clearSkyColor, e);
          safeSky(_tmpCol, lerp(26, 145, e), lerp(180, 660, e));
          safeHemi(lerp(1.72, 2.05, e));
        });
        while (alive && !spokenDone.ea15) yield 0;

        // 4) 生完闷气，又磨蹭凑回礁石旁（ea16 -> ea17 用“我”陪看海）
        yield 2.8;
        enqueueTalk('ea16', .35);
        tween(2.8, k => {
          const e = ease(k);
          lanternG.position.set(
            lerp(BEACH_DOOR_POS.x + .8, DRY_ROCK.x + 2.4, e),
            SEA_FLOOR_Y + 1.85,
            lerp(BEACH_DOOR_POS.z + .7, DRY_ROCK.z - .4, e)
          );
          narratorLight.position.copy(lanternG.position);
          narratorLight.intensity = lerp(1.25, 2.15, e);
          narratorLight.color.setHex(0xffe1a6);
        });
        while (alive && !spokenDone.ea16) yield 0;

        yield 2.8;
        enqueueTalk('ea17', .35);
        while (alive && !spokenDone.ea17) yield 0;

        // 5) 最后画面停住：允许玩家自由海边漫步、踢小月球或走向远方礁石木牌约 20 秒
        const freeT0 = G.T;
        prevLoopT = G.T;
        while (alive && G.T - freeT0 < 20.5) {
          yield 0;
          const dt = clamp(G.T - prevLoopT, 0, .05);
          prevLoopT = G.T;
          if (!said.ea20 && G.T - freeT0 > 4.5 && !busy() && !talkQ.length) {
            enqueueTalk('ea20', .3);
          }
          if (spokenDone.ea20) speakBridgeIfNeeded(['ea17b']);
          if (spokenDone.ea17b && !busy() && !talkQ.length && G.T - lastVoiceEndT > 5.0 && G.T - freeT0 >= 16.5) break;
          // 远方海天边瘪掉的空大衣随浪轻轻远漂
          beachCoat.root.position.z -= .35 * dt;
          beachCoat.root.position.y = SEA_FLOOR_Y - .22 + Math.sin(G.T * 1.4) * .04;
        }
      } else {
        // ---- 分支 C：不动手挂机满 25 秒（嘴硬圆场“走乏了”，暖灯始终稳举头顶，地毯留脚边）
        enqueueTalk('ea19', .35);
        tween(2.2, k => {
          const e = ease(k);
          lanternG.position.set(
            lerp(BEACH_DOOR_POS.x - .9, me.p.x, e),
            SEA_FLOOR_Y + 2.65,
            lerp(BEACH_DOOR_POS.z + 1.4, me.p.z, e)
          );
          narratorLight.position.copy(lanternG.position);
          narratorLight.intensity = 2.75;
        });
        // 空大衣自己飘去海边远景，地毯留在原地
        tween(6.5, k => {
          const e = ease(k);
          beachCoat.root.position.set(lerp(BEACH_DOOR_POS.x + 1.15, -10.5, e), SEA_FLOOR_Y - .20 * e, lerp(BEACH_DOOR_POS.z + .55, -148, e));
          beachCoat.bodyG.scale.y = lerp(1, .42, e);
          beachCoat.bodyG.rotation.x = lerp(0, 1.25, e);
          safeSky(0xa9c0ce, lerp(26, 68, e), lerp(180, 320, e));
        });
        while (alive && !spokenDone.ea19) yield 0;

        // 20 秒自由漫步（可醒来走动看牌或继续原地听海）
        const freeT0 = G.T;
        prevLoopT = G.T;
        while (alive && G.T - freeT0 < 20.5) {
          yield 0;
          const dt = clamp(G.T - prevLoopT, 0, .05);
          prevLoopT = G.T;
          lanternG.position.x = lerp(lanternG.position.x, me.p.x, clamp(dt * 1.8, 0, 1));
          lanternG.position.z = lerp(lanternG.position.z, me.p.z, clamp(dt * 1.8, 0, 1));
          narratorLight.position.copy(lanternG.position);
          if (!said.ea20 && G.T - freeT0 > 4.5 && !busy() && !talkQ.length) {
            enqueueTalk('ea20', .3);
          }
          if (spokenDone.ea20) speakBridgeIfNeeded(['ea19b']);
          if (spokenDone.ea19b && !busy() && !talkQ.length && G.T - lastVoiceEndT > 5.0 && G.T - freeT0 >= 16.5) break;
        }
      }

      if (!alive) return;

      // 等待最后一句台词完全说完，再慢慢变白退场
      fadeOutStarted = true;
      const waitVoiceT = G.T;
      while (alive && (busy() || talkQ.length) && G.T - waitVoiceT < 5.0) {
        yield 0;
      }

      L.endADone = 1;
      L.endAChoice = choice;

      me.on = false;
      yield fade(1, 2.4, '#ffffff');
      cleanup();
      if (typeof home === 'function') {
        yield* home(0);
      }
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
};

/*
===============================================================================
三种走法怎么操作 & 没把握的地方
===============================================================================
一、三种走法操作说明
1. 顺从（obey）：
   - 前 4 段沿聚光灯走廊前行、挤出左侧灰木窄门走下灰石堤道、在海滩听海后迎来反转与红地毯；
   - 第 5 段看到三条红地毯与孤立红门后，直接走上红地毯并走近红门（或点一下红门），即可打开红门并走进摆着衣架的整洁小走廊，看到安分挂在衣钩上的空大衣。
2. 说“不”（no）：
   - 第 5 段无任何按钮或提示文字：站/坐到水边礁石区（远离红门一侧），面朝开阔大海背对红门保持满 10 秒（也可顺脚踩乱或点歪脚边红地毯再面朝大海站/坐满 10 秒）；
   - 旁白会关掉半盏灯、赌气转头只哄那件空大衣、红毯融进沙子、红门退成天边黑点，海岸雾气彻底散尽；气消后他凑回你身边用“我”看海，最后可自由漫步约 20 秒。
3. 不动手（idle）：
   - 全程不操作也绝不会卡死：第 1、2 段有聚光余风与坡道微风温柔推你出侧门下堤道并走到沙滩；
   - 第 5 段在原地保持不动满 25 秒，系统自动按默认收尾：旁白圆场称你只是走乏了，稳稳把暖灯一直举在你头顶不熄灭，地毯也留在脚边。

二、我自己没把握的地方
1. `K.talk` 与 `K.X.wind` 在当前宿主 `game.js` 中的缺失适配：
   - 实际检查 `game.js` 后，传入的 `K` 只有 `say`/`busy`/`hush`（没有 `K.talk`）与 `X.noise`/`X.hum`（没有 `X.wind` 音频通道）。本文件用 `typeof K.talk === 'function'` 做了先判后调，缺失时走基于 `K.say` 的串行不抢断队列；海风海浪用 `K.X.noise` 低频脉冲代替。如宿主日后把 `wind` 挂进 `K.X`，当前这里不会自动切 `wind` 增益。
2. 全局总时长与“任何玩法下不超 8 秒无人说话”之间的平衡：
   - `ea1`..`ea20` 在无外挂配音文件时依赖 `game.js` 的 `guess()` 时长，各分支实际语音总长约 75–105 秒，而 6 段加末尾 20 秒自由漫步共需约 4–5 分钟；为防止某段提前说完台词而出现 >8 秒静默，本文件在各段与三条走法中接入了《替身》专属补句（`ea1b`..`ea19b`，共 20 句），在 5.2 秒无声阈值或对应互动时按序播报且每句仅说一次。
3. 手机端直点互动与 `game.js` 原生右半屏轻点跳跃的抢占边界：
   - 手机在捕获阶段 `touchend` 对屏幕点击位置做射线检测（木牌、苹果、小月球、平礁石、地毯、红门），命中时调用 `stopImmediatePropagation()` 防止误跳；但如果玩家站在海滩上本来只想点击右半屏跳跃，而镜头正巧大面积对着平坦灰礁石或红地毯，该次轻点会被优先判成坐下/踩地毯互动而非起跳。
===============================================================================
*/

// 结局 B《初稿》（end_b｜味道：安静）—— 对应 escape/ends2.txt B 部分
// 接口：window.PLAY_end_b = K => ({ run: function* () {...}, when: L => true })
//
// 读取的既有记忆（全部安全判空，缺失不报错）：
//   G.L.dgWord         抠字漏墙抠掉的实体词 -> 第 2 段半画镜框内现出空框 [   ]
//   G.L.naChairStar3 / G.L.naBoard4 / G.L.naChalk
//                      倒带改写的旧账 -> 第 2 段废纸团底下压着红字便利贴
//   G.ledger           said_no / cut_star -> 废纸团夹着编辑批语“下个主角得找个脾气好点的”
//
// 暴露测试进度：
//   G.end = { seg, choice, t }  (seg: 1..6, choice: 'none' | 'obey' | 'no' | 'idle', t: 秒)

window.PLAY_end_b = K => {
  if (!K || !K.T3 || !K.G || !K.me) {
    return { run: function* () {}, when: () => true };
  }

  const T3 = K.T3;
  const V3 = T3.Vector3;
  const V2 = T3.Vector2;
  const Q4 = T3.Quaternion;
  const M4 = T3.Matrix4;
  const M = K.M || {};
  const me = K.me;
  const G = K.G;
  const FX = K.FX || {};
  const X = K.X || {};

  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const backEase = (X && typeof X.back === 'function')
    ? X.back
    : x => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const bounceEase = (X && typeof X.bounce === 'function')
    ? X.bounce
    : x => (x < .62 ? (x / .62) ** 2 : 1 - .10 * Math.sin((x - .62) / .38 * Math.PI) * (1 - (x - .62) / .38 * .4));

  const mem = () => G.L || (G.L = {});
  const hasLedger = key => {
    const lg = G.ledger || (G.mood && G.mood.ledger);
    if (Array.isArray(lg)) return lg.some(it => it === key || (it && it.key === key));
    if (lg && typeof lg === 'object') return !!lg[key];
    return false;
  };

  // 安全包装 K 里的能力（缺省时优雅降级）
  const box = K.box || ((w, h, d, m, x = 0, y = 0, z = 0, g) => {
    const b = new T3.Mesh(new T3.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    if (g) g.add(b);
    return b;
  });
  const door = K.door;
  const tile = K.tile || ((b, w, d, e = 2) => {
    const u = b && b.geometry && b.geometry.attributes && b.geometry.attributes.uv;
    if (u) {
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / e, u.getY(i) * d / e);
    }
    return b;
  });
  const tone = K.tone || (() => {});
  const run = K.run || (g => { if (typeof g === 'function') g(); });
  const tween = K.tween || ((d, f, e, end) => { f(1); end && end(); return () => true; });
  const fade = K.fade || (() => () => true);
  const say = K.say;
  const busy = K.busy || (() => false);
  const hush = K.hush || (() => {});
  const home = K.home || (function* () {});
  const hit = K.hit || (X && X.hit) || (() => {});
  const unhit = (X && X.unhit) || (() => {});
  const noise = (X && typeof X.noise === 'function') ? X.noise : (() => {});
  const hum = (X && typeof X.hum === 'function') ? X.hum : (() => {});
  const setSky = (X && typeof X.sky === 'function') ? X.sky : (() => {});
  const setSun = (X && typeof X.sun === 'function') ? X.sun : (() => {});
  const setFloor = (X && typeof X.floor === 'function') ? X.floor : (() => {});
  const setClamp = (X && typeof X.clamp === 'function') ? X.clamp : (() => {});
  const setLens = (X && typeof X.lens === 'function') ? X.lens : (() => {});
  const clearWorld = (X && typeof X.clearWorld === 'function') ? X.clearWorld : (() => {});
  const mkCanvasTex = (w, h, fn, rep) => {
    if (X && typeof X.canvasTex === 'function') return X.canvasTex(w, h, fn, rep);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(...rep); }
    return t;
  };

  // ends2.txt B 部分完整台词 eb1..eb20 + 年轻旁白草稿自言自语衔接句（确保任意玩法均无 >8s 静默）
  const EB_LINES = {
    eb1: ['Careful with the lines.|They aren\'t dry yet, strictly speaking.', '踩那些线条当心点。|严格来说，这几笔还没蹭牢呢。'],
    eb2: ['This is before the mountains.|Before I knew what colour the door was.', '这是翻雪山前头的事。|那会儿连门该涂什么漆，我都没定呢。'],
    eb3: ['Don\'t kick those crumpled sheets.|Those are names I tried before Wright.', '别踢地上那些纸团。|都是我想“莱特”以前，瞎起过的名字。'],
    eb4: ['Wait, why is there a blank bracket?|Did someone take the noun earlier?', '等等，那儿怎么少了个词，只剩括号？|是不是前头谁顺手把名词抠走了？'],
    eb5: ['That note under the frame isn\'t mine.|Probably an editor\'s shopping list.', '镜框底下那张字条可不是我写的。|八成是哪个编辑落下的买菜单子。'],
    eb6: ['Step on the full stops, gently.|I sketched them in a terrible hurry.', '踩那几颗句号轻点脚。|我昨晚上画得急，没怎么加厚。'],
    eb7: ['Look at the ink spreading now.|Once upon a time, someone…', '瞧，墨水顺着格子洇开了。|从前，有一个人……'],
    eb8: ['One more step onto the name square.|Just Wright, and the whole book runs.', '再往前踩上那块名字格就行。|只要写下莱特，整本书自己就能转起来。'],
    eb9: ['Please don\'t touch the pencil yet.|I\'ve been waiting weeks to write this.', '先别碰那支铅笔，算我求你。|这一句，我对着白纸攒了好几个礼拜。'],
    eb10: ['You knocked the pencil clean over!|That was my best nib, you know.', '你竟敢把铅笔整根推倒了！|那可是我削得最顺手的一支笔。'],
    eb11: ['Fine. Keep your blank page then.|Terrible light in here anyway. Too pale.', '行。那就留着你的大白纸吧。|屋里光线原本也差劲，白得晃眼睛。'],
    eb12: ['The lead was awful, too.|And this paper takes ink like a sponge.', '再说那铅芯也硬得硌手。|这种破纸，一落墨就洇成一团。'],
    eb13: ['Everybody wants a neat little opening.|Only you insist on rubbing it out.', '人人都盼着有个齐整的开头。|偏就你，非要拿橡皮全蹭个精光。'],
    eb14: ['…It is awfully quiet, isn\'t it?|Without any walls, there\'s nowhere to hurry to.', '……现在可真够安静的，不是吗？|没了墙框，连赶路都不知道该往哪儿赶了。'],
    eb15: ['I suppose I needn\'t name him tonight.|Just walking on clean paper isn\'t bad.', '兴许今晚真不用急着给他起名。|光是在干净纸上走两步，好像也不差。'],
    eb16: ['Ah, you stepped on Wright after all!|Listen, the floor is already painting itself.', '啊，到底还是踩上莱特那格了！|听见没，地板自己已经长出来了。'],
    eb17: ['Chapter one! Or wait, forty-two?|Funny, the ink looped straight to the end.', '第一章！咦，等等，怎么印成了第四十二？|怪了，这墨水怎么直接拐到末尾去了。'],
    eb18: ['Still standing there? Not moving a muscle?|Well, I\'ll just try another opener myself.', '还站在那儿一动不动？|行吧，那我自己另起个头试一遍。'],
    eb19: ['Snap went the pencil. Brilliant.|Even I don\'t know how this begins now.', '铅笔又断了，真有你的。|这下连我自己都不知道该从哪儿落笔了。'],
    eb20: ['Look down in the corner there.|Before I knew your name, it said.', '瞧瞧纸角最底下那行淡印子。|上面写着，那时还不知道你叫什么。'],

    // 年轻旁白草稿期衔接碎念（同声线，每半句 <=10 词，只在非故意安静时段防超 8s 空白）
    eb1b: ['Hold on, let me tidy that corner.|No, wait, leave the gap.', '等等，我先把那角描齐。|算了，空着就空着吧。'],
    eb1c: ['Watch the seams along the wall.|Eraser dust gets everywhere on this sheet.', '墙缝透风，别老往上蹭。|一蹭就掉一地橡皮屑。'],
    eb2b: ['I wrote "Corridor?" up there twice.|Still not sure it needs a roof.', '我在天上写了两个“走廊？”。|到现在也没拿准要不要封顶。'],
    eb2c: ['Those snowy peaks outside are only pencil.|Haven\'t shaded the clouds behind them yet.', '外头那些雪山还只是几道铅笔线。|后头的云彩我都还没腾出手画。'],
    eb3b: ['"Smith" sounded far too stiff.|And "Nobody" felt a bit rude.', '叫“史密斯”听着太板正了。|叫“无名氏”又好像有点不客气。'],
    eb3c: ['There are seven or eight more scraps.|I kept crossing the same line out.', '地上还有七八团废纸呢。|同一句话我划掉了好几回。'],
    eb4b: ['Wait, a red sticky note under there?|Who wrote "remove the four"?', '咦，纸团底下还压着红字条？|谁往上写了“记住把四去掉”？'],
    eb4c: ['And someone scribbled "better-tempered hero".|Honestly, the cheek of these margins.', '居然还批了一句“脾气好点的主角”。|这页边批注也太不留情面了。'],
    eb5b: ['Through the half-drawn oval, careful.|Mind the missing side of the frame.', '从半截椭圆镜框里穿过去吧。|留神右边我还没来得及合上。'],
    eb6b: ['That comma is crooked, I know.|Don\'t look down, just hop across.', '那个逗号画歪了，我知道。|别低头看缝，一步步踩过去就行。'],
    eb6c: ['Soft landing on the long dash.|It bends a bit, won\'t snap.', '踩上那道长破折号稳着点。|会往下软一点，断不了。'],
    eb7b: ['"Once upon a time, someone…"|Yes, that rhythm sounds much steadier.', '“从前，有一个人……”|对，这回口风听着稳当多了。'],
    eb7c: ['Just up the step to the desk.|The name square is waiting right there.', '再迈上这级稿台就到了。|名字格就在桌前亮着等你。'],
    eb8b: ['Look how warm the ink glows there.|Mountains, captain, red door, all ready.', '你看那格墨水泛着多暖的光。|雪山、船长、红门，我全给你留着。'],
    eb9b: ['Please, just step onto the square.|Don\'t push the pencil off the ink.', '求你了，踩上名字格就好。|千万别把铅笔推离墨水瓶。'],
    eb11b: ['Even the air smells like damp chalk.|Nothing dries properly in this weather.', '连屋里空气都带着潮粉笔味。|这种鬼天气，什么字都晾不干。'],
    eb11c: ['Cold draughts from every direction too.|No wonder nobody finishes chapter one.', '四面八方都在漏冷风。|怪不得谁也写不完第一章。'],
    eb12b: ['My wrist aches, the desk tilts.|Worst light I have ever drafted in.', '手腕发酸，桌子也歪。|我从没在这么糟的光线下起过稿。'],
    eb12c: ['Twenty whole seconds without a single word.|See how pleasant your silence feels.', '整整二十秒连一个字都不落。|你倒自己体会体会这干瞪眼的滋味。'],
    eb14b: ['Not bad, actually, this plain white.|Even the stray commas stopped queuing.', '其实这干干净净的白纸也挺好。|连标点都不用再排成一队了。'],
    eb15b: ['If we aren\'t writing tonight,|we can at least stand in the sun.', '不写的话，|光站在这张纸上晒会儿太阳总可以吧。'],
    eb15c: ['Walk toward the pencil shadow if you like.|There is no rush anywhere now.', '想往铅笔影子那头走就走两步。|这会儿哪儿也不催着赶路了。'],
    eb16b: ['Look at those timber boards locking in.|Proper walls, proper ceiling, proper prose.', '瞧这些木地板一块块严丝合缝。|像样的墙、像样的顶、像样的文章。'],
    eb16c: ['Straight ahead to the new red door.|A punctual beginning at last.', '往前直走就是崭新的红门。|总算有个准时开场的好开头了。'],
    eb17b: ['Wait, the corridors look identical.|Did chapter one just fold into itself?', '慢着，里头这走廊怎么一模一样？|第一章难不成直接叠回自己身上去了？'],
    eb18b: ['"Once… no, cross that out."|"In a corridor… no, too plain."', '“从前……不行，划掉。”|“在一条走廊……太干巴了。”'],
    eb19b: ['Half a border left around us.|Looks like today really isn\'t the day.', '边上还留着半圈草稿框线呢。|看来今天确实不是动笔的时候。'],
    eb20b: ['Stay as long as you care to.|The ink won\'t rush you anymore.', '你想在这儿多站会儿就站会儿。|墨水这回再也不催你了。'],
    eb21: ['Those dotted tiles darken as you pass.|Good, my pencil still holds.', '地上的虚线砖你踩过就变深了。|太好了，这铅笔道总算蹭得住。'],
    eb22: ['The big full stop bobs under your shoe.|Give it a second to float back.', '脚底下那颗大句号一踩就往下沉。|等它自己慢慢浮上来再迈步。'],
    eb23: ['That dash plank looks wider than the comma.|I drew it twice just to be safe.', '前头那根横杠比逗号宽一些。|我怕你踩滑，特意多描了两笔。'],
    eb24: ['See those fresh squares soaking up the ink?|Even the handwriting looks steady today.', '你看这些格子吸墨多顺溜。|连我今天写的字都看着稳当。'],
    eb25: ['The inkwell is open right beside the square.|One foot on Wright, and we start.', '墨水瓶盖我都拧开摆在格边了。|往莱特那格踩一脚，咱们就能开写。'],
    eb26: ['Leave that big blue sleeve eraser alone.|It smears the whole page grey.', '离那块蓝套大白橡皮远点。|蹭一下能把半张纸抹得灰扑扑的。'],
    eb27: ['The yellow border is dimming a little.|Step on the gold square before it fades.', '地上那圈黄边都快暗下去了。|趁它还没淡掉，赶紧踩上去吧。'],
    eb28: ['My pencil tip is shaking on the margin.|I am starting the sentence without you.', '铅笔尖在纸边上抖得我都按不住了。|你不踩，我就先替你落第一笔了。'],
    eb29: ['Look at that crossed-out mess underfoot.|Even the lead snapped clean in half.', '瞧脚底下那堆划花的废字。|连铅笔芯都咔嚓一声断成两截了。'],
    eb30: ['Half the black border is still sitting there.|I never even finished the back wall.', '周围那半圈黑框线还晾在那儿呢。|后头那面墙我压根没画完。'],
    eb31: ['Listen to your boots on real wood.|Not a single pencil line left showing.', '听听鞋底踩在真木地板上的声响。|一根铅笔印子都没露在外头。'],
    eb32: ['Five little eraser crumbs beside that stamp.|Leave them there. The page looks quieter.', '水印边上还落着五颗橡皮屑。|别扫了，留着反倒让纸面显得清静。']
  };

  const ensureLines = () => {
    const tb = (X && X.L) || (typeof window !== 'undefined' && window.LINES);
    if (!tb) return;
    for (const id in EB_LINES) {
      if (!tb[id]) tb[id] = EB_LINES[id];
    }
  };
  ensureLines();

  // ---- 2D 手绘铅笔纹理辅助（粗细不匀、微抖、收笔断开与轻微出头）
  const sketchLine2D = (g, x1, y1, x2, y2, col = '#2f2c28', wBase = 2.0, passes = 2, gapChance = .18) => {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    for (let p = 0; p < passes; p++) {
      g.strokeStyle = col;
      g.globalAlpha = p === 0 ? .84 : .36;
      const segs = Math.max(3, Math.round(len / 28));
      for (let i = 0; i < segs; i++) {
        if (i > 0 && i < segs - 1 && R() < gapChance && p === 0) continue;
        const u0 = i / segs, u1 = (i + 1) / segs;
        const ov0 = i === 0 ? (R() - .45) * 7 : 0;
        const ov1 = i === segs - 1 ? (R() - .45) * 7 : 0;
        const j0 = (R() - .5) * 3.4, j1 = (R() - .5) * 3.4;
        const ax = lerp(x1, x2, u0) - (x2 - x1) / len * ov0 + nx * j0;
        const ay = lerp(y1, y2, u0) - (y2 - y1) / len * ov0 + ny * j0;
        const bx = lerp(x1, x2, u1) + (x2 - x1) / len * ov1 + nx * j1;
        const by = lerp(y1, y2, u1) + (y2 - y1) / len * ov1 + ny * j1;
        const mx = (ax + bx) * .5 + nx * (R() - .5) * 2.8;
        const my = (ay + by) * .5 + ny * (R() - .5) * 2.8;
        g.lineWidth = Math.max(.7, wBase * (.58 + R() * .82) * (p === 0 ? 1 : .65));
        g.beginPath();
        g.moveTo(ax, ay);
        g.quadraticCurveTo(mx, my, bx, by);
        g.stroke();
      }
    }
    g.restore();
  };

  const sketchBox2D = (g, x, y, w, h, col = '#35312c', wBase = 2.0) => {
    sketchLine2D(g, x, y, x + w, y, col, wBase, 2, .14);
    sketchLine2D(g, x + w, y, x + w, y + h, col, wBase, 2, .14);
    sketchLine2D(g, x + w, y + h, x, y + h, col, wBase, 2, .14);
    sketchLine2D(g, x, y + h, x, y, col, wBase, 2, .14);
  };

  function* play() {
    ensureLines();
    me.on = false;
    hush();
    const fadeEl = $('#fade');
    const curOp = +(fadeEl && fadeEl.style.opacity || 0);
    if (curOp < .92) yield fade(1, .42, '#f6f2e8');
    clearWorld();
    run(stage());
  }

  function* stage() {
    ensureLines();
    const W = X.W;
    if (!W) return;
    const myW = W;
    const L = mem();
    const prevLast = G.last, prevLoop = G.loop;

    G.stage = G.route = 'end_b';
    G.last = prevLast;
    G.loop = prevLoop;
    const t0 = G.T;
    G.end = { seg: 1, choice: 'none', t: 0 };

    X.H = { solid: false, walls: [], Ln: 190 };
    me.p.set(0, 0, 2.2);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = .02;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 15;
    me.jv = 4.65;
    me.on = false;
    me.look = null;

    // 灯光与天空：只保留宿主唯一太阳阴影灯，调成温润手抄稿纸晨光
    const skyCol = new T3.Color(0xf4efe2);
    const skyTarget = new T3.Color(0xf4efe2);
    const sunDirCur = new V3(-.36, 1, .32).normalize();
    const sunDirTarget = new V3(-.36, 1, .32).normalize();
    let skyNear = 24, skyFar = 155, sunInt = 1.32;
    setSky(skyCol, skyNear, skyFar);
    setSun(sunDirCur, sunInt);
    if (X.hemi) {
      X.hemi.color.setHex(0xfffdf8);
      X.hemi.groundColor.setHex(0xd6cdbe);
      X.hemi.intensity = 1.85;
    }
    hum(.025);

    // ---- 1. 统一资源追踪（绝不释放 K.M 共享材质）
    const sharedMats = new Set();
    for (const k in M) if (M[k]) sharedMats.add(M[k]);

    const ownObjs = [];
    const ownGeos = [];
    const ownMats = [];
    const ownTexs = [];
    const ownHits = [];

    const trackGeo = g => { if (g && ownGeos.indexOf(g) < 0) ownGeos.push(g); return g; };
    const trackMat = m => { if (m && !sharedMats.has(m) && ownMats.indexOf(m) < 0) ownMats.push(m); return m; };
    const trackTex = t => { if (t && ownTexs.indexOf(t) < 0) ownTexs.push(t); return t; };
    const addObj = (o, parent = W) => { if (parent) parent.add(o); ownObjs.push({ o, parent }); return o; };
    const regHit = (o, r, click) => {
      const h = { o, r, click };
      ownHits.push(h);
      hit(o, r, click);
      return h;
    };

    // ---- 2. 专用贴图与哑光纸感材质（K.tile 铺地，温润非塑料感）
    const paperFloorTex = trackTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#f5f0e4';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4800; i++) {
        g.fillStyle = R() < .55 ? 'rgba(130,118,100,.048)' : 'rgba(255,253,248,.24)';
        g.fillRect(R() * w, R() * h, 1 + R() * 2.6, 1 + R() * 1.8);
      }
      // 淡淡水渍与棉纸细纤维
      g.fillStyle = 'rgba(195,180,152,.07)';
      g.beginPath(); g.arc(360, 180, 68, 0, 6.28); g.fill();
      sketchLine2D(g, 38, 0, 38, h, 'rgba(181,92,76,.24)', 1.6, 1, .16);
      for (let y = 64; y < h; y += 64) {
        sketchLine2D(g, 0, y, w, y, 'rgba(128,124,116,.18)', 1.15, 1, .28);
      }
    }, [1, 1]));

    const gridFloorTex = trackTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#f6f2e6';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3600; i++) {
        g.fillStyle = 'rgba(115,108,96,.040)';
        g.fillRect(R() * w, R() * h, 1.5, 1.5);
      }
      const step = 128;
      for (let i = 0; i <= 4; i++) {
        sketchLine2D(g, i * step, 0, i * step, h, 'rgba(84,106,96,.32)', 1.45, 2, .12);
        sketchLine2D(g, 0, i * step, w, i * step, 'rgba(84,106,96,.32)', 1.45, 2, .12);
      }
    }, [1, 1]));

    const cleanPaperTex = trackTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#fbf8f0';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 5200; i++) {
        g.fillStyle = R() < .5 ? 'rgba(145,136,120,.028)' : 'rgba(255,255,252,.28)';
        g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2);
      }
    }, [1, 1]));

    const woodFloorTex = trackTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#c9ab85';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        g.fillStyle = `rgba(92,62,36,${(.06 + R() * .07).toFixed(3)})`;
        g.fillRect(0, y, w, 62);
        g.fillStyle = 'rgba(65,44,24,.36)';
        g.fillRect(0, y + 62, w, 2);
      }
      for (let i = 0; i < 2800; i++) {
        g.fillStyle = 'rgba(84,56,30,.055)';
        g.fillRect(R() * w, R() * h, 10 + R() * 28, 1.5);
      }
    }, [1, 1]));

    const paperFloorMat = trackMat(new T3.MeshStandardMaterial({ map: paperFloorTex, roughness: .94, metalness: 0 }));
    const gridFloorMat = trackMat(new T3.MeshStandardMaterial({ map: gridFloorTex, roughness: .92, metalness: 0 }));
    const cleanPaperMat = trackMat(new T3.MeshStandardMaterial({ map: cleanPaperTex, roughness: .96, metalness: 0 }));
    const woodFloorMat = trackMat(new T3.MeshStandardMaterial({ map: woodFloorTex, roughness: .72, metalness: 0 }));

    const pencilMat = trackMat(new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .90, metalness: 0 }));
    const wallMat = trackMat(new T3.MeshStandardMaterial({ color: 0x35312c, roughness: .92, metalness: 0 }));
    const wallFaintMat = trackMat(new T3.MeshStandardMaterial({ color: 0x6c665d, roughness: .95, metalness: 0 }));
    const eraserCrumbMat = trackMat(new T3.MeshStandardMaterial({ color: 0x7b7770, roughness: .95 }));
    const paperBallMat = trackMat(new T3.MeshStandardMaterial({ color: 0xf7f3e8, roughness: .96 }));
    const stickyRedMat = trackMat(new T3.MeshStandardMaterial({ color: 0xf8e2d8, roughness: .93 }));
    const inkMat = trackMat(new T3.MeshStandardMaterial({ color: 0x242220, roughness: .42, metalness: .06 }));
    const glowSquareMat = trackMat(new T3.MeshBasicMaterial({ color: 0xd99b3c, transparent: true, opacity: .34, depthWrite: false, side: T3.DoubleSide }));
    const cedarMat = trackMat(new T3.MeshStandardMaterial({ color: 0xd19b58, roughness: .68 }));
    const paintMat = trackMat(new T3.MeshStandardMaterial({ color: 0xd9a83e, roughness: .58 }));
    const brassMat = trackMat(new T3.MeshStandardMaterial({ color: 0xc29e52, roughness: .35, metalness: .65 }));
    const pinkCapMat = trackMat(new T3.MeshStandardMaterial({ color: 0xd48b84, roughness: .78 }));
    const bigEraserMat = trackMat(new T3.MeshStandardMaterial({ color: 0xfaf8f3, roughness: .85 }));
    const sleeveBlueMat = trackMat(new T3.MeshStandardMaterial({ color: 0x5c7282, roughness: .80 }));
    const rulerWoodMat = trackMat(new T3.MeshStandardMaterial({ color: 0xd9c7a4, roughness: .82 }));
    const farRidgeMat = trackMat(new T3.MeshStandardMaterial({ color: 0xe6dfd0, roughness: .98 }));
    const midRidgeMat = trackMat(new T3.MeshStandardMaterial({ color: 0xd9d1bf, roughness: .98 }));
    const ch42WallMat = trackMat(new T3.MeshStandardMaterial({ color: 0xe9e4d9, roughness: .88 }));
    const carpetRedMat = trackMat(new T3.MeshStandardMaterial({ color: 0xb2513d, roughness: .86 }));
    const proxyInvisibleMat = trackMat(new T3.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));

    // ---- 3. InstancedMesh 铅笔线建造器（手绘：粗细不匀、微抖、有接不上/出头，支持 8Hz 动态微颤）
    const pencilSegs = [];
    const addPencilLine = (ax, ay, az, bx, by, bz, opts = {}) => {
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const len = Math.hypot(dx, dy, dz);
      if (len < .02) return;
      const dir = new V3(dx / len, dy / len, dz / len);
      const ref = Math.abs(dir.y) < .9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
      const n1 = new V3().crossVectors(dir, ref).normalize();
      const n2 = new V3().crossVectors(dir, n1).normalize();

      const passes = opts.passes || 1;
      const wBase = opts.w || .024;
      const jitter = opts.jitter !== undefined ? opts.jitter : .032;
      const gapProb = opts.gap !== undefined ? opts.gap : .15;
      const segs = opts.segs || clamp(Math.ceil(len / 1.25), 2, 7);
      const colHex = opts.col || 0x36322d;
      const groupId = opts.group || 0; // 1 = 室内草稿线（说“不”后消融 + 动态微颤）, 2 = 远景雪山线

      for (let p = 0; p < passes; p++) {
        const wPass = wBase * (p === 0 ? 1 : .60);
        // 故意留出起点/终点接不上或微微画过头的手绘错位
        const startOff = (R() - .42) * (opts.endErr !== undefined ? opts.endErr : .18);
        const endOff = (R() - .42) * (opts.endErr !== undefined ? opts.endErr : .18);
        let prev = null;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const along = lerp(startOff, len + endOff, u);
          const jAmt = (i === 0 || i === segs) ? jitter * .55 : jitter;
          const o1 = (R() - .5) * 2 * jAmt + (p > 0 ? (R() - .5) * .036 : 0);
          const o2 = (R() - .5) * 2 * jAmt + (p > 0 ? (R() - .5) * .036 : 0);
          const pt = new V3(
            ax + dir.x * along + n1.x * o1 + n2.x * o2,
            ay + dir.y * along + n1.y * o1 + n2.y * o2,
            az + dir.z * along + n1.z * o1 + n2.z * o2
          );
          if (prev) {
            if (i > 1 && i < segs && R() < gapProb) {
              prev = pt;
              continue;
            }
            const sx = pt.x - prev.x, sy = pt.y - prev.y, sz = pt.z - prev.z;
            const slen = Math.hypot(sx, sy, sz);
            if (slen > .01) {
              // 笔压粗细不匀：两头轻中间略重再随机起伏
              const taper = Math.sin(clamp(u, .08, .92) * Math.PI);
              const pressure = (.55 + taper * .35) * (.65 + R() * .75);
              const th = wPass * pressure;
              const shade = p === 0 ? (.82 + R() * .34) : (1.18 + R() * .36);
              const c = new T3.Color(colHex).multiplyScalar(clamp(shade, .50, 1.48));
              pencilSegs.push({
                mx: (prev.x + pt.x) * .5,
                my: (prev.y + pt.y) * .5,
                mz: (prev.z + pt.z) * .5,
                dx: sx / slen, dy: sy / slen, dz: sz / slen,
                len: slen + .016,
                w: th,
                col: c,
                group: groupId,
                ph: R() * 6.28
              });
            }
          }
          prev = pt;
        }
      }
    };

    const makeSketchLabel = (lines, w, h, o = {}) => {
      const cw = 768, ch = Math.max(128, Math.round(768 * h / w));
      const tex = trackTex(mkCanvasTex(cw, ch, (g, W_, H_) => {
        if (o.bg) {
          g.fillStyle = o.bg;
          g.fillRect(0, 0, W_, H_);
        } else {
          g.clearRect(0, 0, W_, H_);
        }
        if (o.border) sketchBox2D(g, 14, 14, W_ - 28, H_ - 28, o.borderCol || '#3d3934', o.borderW || 3.2);
        if (o.strike) {
          sketchLine2D(g, 24, H_ * .52, W_ - 24, H_ * .48, '#9b3c2c', 4.6, 2, .05);
          sketchLine2D(g, 32, H_ * .42, W_ - 32, H_ * .58, '#4a443d', 2.8, 1, .08);
        }
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (const [txt, yFrac, sz, col, font] of lines) {
          g.fillStyle = col || '#2b2824';
          g.font = font || `600 ${Math.round(sz * H_)}px "Kaiti", "STKaiti", "Georgia", "PingFang SC", "Microsoft YaHei", serif`;
          const k = Math.min(1, (W_ * .88) / Math.max(1, g.measureText(txt).width));
          g.save();
          g.translate(W_ / 2, yFrac * H_);
          g.rotate((R() - .5) * .038);
          g.scale(k, k);
          g.fillText(txt, 0, 0);
          g.restore();
        }
      }));
      const mat = trackMat(new T3.MeshBasicMaterial({
        map: tex,
        transparent: !o.bg,
        opacity: o.opacity !== undefined ? o.opacity : 1,
        depthWrite: !!o.bg,
        side: T3.DoubleSide
      }));
      const mesh = new T3.Mesh(trackGeo(new T3.PlaneGeometry(w, h)), mat);
      return { mesh, mat };
    };

    // ---- 4. 屋外远近三层层次（远景暖纸山脊 / 中景铅笔排线雪山与手绘云 / 近景大木尺与未完门框）
    // 远景层叠山脊
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? 1 : -1;
      const dist = 74 + R() * 56;
      const z = 14 - i * 11.2;
      const rw = 28 + R() * 24;
      const rh = 15 + R() * 19;
      const m = new T3.Mesh(trackGeo(new T3.ConeGeometry(rw, rh, 4)), i % 3 ? farRidgeMat : midRidgeMat);
      m.position.set(side * dist, rh * .32 - 4, z);
      m.rotation.y = R() * 3.14;
      m.scale.set(1.25, 1, .52);
      m.castShadow = false; m.receiveShadow = false;
      addObj(m);
    }

    // 中景铅笔线雪山（含素描斜排线与半画云弧）
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1;
      const px = side * (30 + R() * 24);
      const pz = 8 - i * 10.6;
      const pw = 11 + R() * 9;
      const ph = 9.5 + R() * 9.5;
      addPencilLine(px, -2, pz - pw, px + side * 2, ph, pz, { w: .068, passes: 2, jitter: .24, gap: .12, col: 0x57524a, group: 2 });
      addPencilLine(px + side * 2, ph, pz, px, -2, pz + pw, { w: .068, passes: 2, jitter: .24, gap: .14, col: 0x57524a, group: 2 });
      // 雪线与素描排线
      addPencilLine(px - side * 1.4, ph * .58, pz - pw * .34, px + side * 3.4, ph * .54, pz + pw * .34, { w: .042, jitter: .14, gap: .20, col: 0x767066, group: 2 });
      addPencilLine(px + side * .5, ph * .35, pz + pw * .22, px + side * 1.6, ph * .72, pz - pw * .08, { w: .034, jitter: .10, gap: .24, col: 0x868075, group: 2 });
      // 偶尔高处添几笔半圆手绘云
      if (i % 3 === 0) {
        const cy = ph + 5.5 + R() * 4;
        addPencilLine(px, cy, pz - 4, px, cy + 1.4, pz, { w: .048, jitter: .16, gap: .18, col: 0x9b9488, group: 2 });
        addPencilLine(px, cy + 1.4, pz, px, cy + .4, pz + 4.5, { w: .044, jitter: .16, gap: .22, col: 0x9b9488, group: 2 });
      }
    }

    // 近景：浮空未画完的门框、斜立巨型木尺、插在纸外的铅笔桩
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const rx = side * (12.5 + R() * 7.5);
      const rz = -4 - i * 13.5;
      const ry = 2.0 + R() * 5.0;
      const w = 1.6, h = 2.8;
      addPencilLine(rx, ry, rz, rx, ry + h, rz, { w: .036, jitter: .06, gap: .22, col: 0x4b463f, group: 2 });
      addPencilLine(rx, ry + h, rz, rx, ry + h, rz - w, { w: .036, jitter: .06, gap: .22, col: 0x4b463f, group: 2 });
      addPencilLine(rx, ry + h, rz - w, rx, ry + .6, rz - w, { w: .030, jitter: .06, gap: .32, col: 0x6c675e, group: 2 });
      if (i % 4 === 1) {
        // 一把斜立在走廊外的淡木尺
        const ruler = box(.14, 9.5, 1.05, rulerWoodMat, rx + side * 2.5, 3.2, rz + 2.5, W);
        ruler.rotation.z = side * .22;
        ruler.rotation.y = side * .35;
        ruler.castShadow = false;
        addObj(ruler);
      }
    }

    // =========================================================================
    // 第 1 段（z = +4 .. -42）：铅笔勾线的未完成走廊（无天花板、墙缝透亮、蹭墙抖动掉橡皮屑）
    // =========================================================================
    const seg1Floor = tile(box(10.8, .16, 47, paperFloorMat, 0, -.08, -19, W), 10.8, 47, 3);
    seg1Floor.castShadow = false;
    seg1Floor.receiveShadow = true;
    addObj(seg1Floor);

    // 17 块虚线地砖（走过之处铅笔虚线渐连成实线）
    const dashTiles = [];
    for (let i = 0; i < 17; i++) {
      const tz = -.6 - i * 2.35;
      const g = new T3.Group();
      g.position.set(0, .012, tz);
      const mkTileMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3731, transparent: true, opacity: .28 }));
      const bars = [];
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const b = new T3.Mesh(trackGeo(new T3.BoxGeometry(.032 + (k % 2) * .01, .008, .48)), mkTileMat);
          b.position.set(s * (1.14 + (R() - .5) * .04), 0, (k - 1) * .72);
          b.rotation.y = (R() - .5) * .035;
          g.add(b);
          bars.push(b);
        }
        const hBar = new T3.Mesh(trackGeo(new T3.BoxGeometry(2.12, .008, .034)), mkTileMat);
        hBar.position.set((R() - .5) * .08, 0, s * 1.06);
        hBar.rotation.y = (R() - .5) * .03;
        g.add(hBar);
        bars.push(hBar);
      }
      addObj(g);
      dashTiles.push({ g, z: tz, mat: mkTileMat, bars, inked: false, fill: 0 });
    }

    // 第 1 段两侧手绘线框墙（每段多笔不匀、接角故意留缝、斜向素描排线，蹭到会剧烈轻颤掉橡皮屑）
    const wallPanels = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const z0 = 3.6 - i * 4.95;
        const z1 = z0 - 4.38; // 0.57m 透亮墙缝，望得见外面雪山
        const grp = new T3.Group();
        const wx = side * 4.75;
        grp.position.set(wx, 0, (z0 + z1) * .5);
        const halfD = (z0 - z1) * .5;
        const H_ = 3.75 + (R() - .5) * .55;

        const addWBar = (w, h, d, lx, ly, lz, rz = 0, rx = 0, faint = false) => {
          const m = new T3.Mesh(trackGeo(new T3.BoxGeometry(w, h, d)), faint ? wallFaintMat : wallMat);
          m.position.set(lx, ly, lz);
          m.rotation.set(rx, 0, rz);
          m.castShadow = false;
          grp.add(m);
        };
        // 前立柱（两截微错位，像手画没一气拉直）
        addWBar(.036, H_ * .52, .040, 0, H_ * .26, halfD - .06, (R() - .5) * .03, (R() - .5) * .025);
        addWBar(.024, H_ * .54, .030, .02, H_ * .76, halfD - .09, (R() - .5) * .035, (R() - .5) * .03);
        // 后立柱（顶部差一截没接上顶梁）
        addWBar(.028, H_ * .86, .034, 0, H_ * .43, -halfD + .14, (R() - .5) * .03, (R() - .5) * .03);
        // 顶横线（左右出头 + 复描淡线）
        addWBar(.034, .038, halfD * 2.08, 0, H_ - .14, .06, 0, (R() - .5) * .028);
        addWBar(.020, .022, halfD * 1.72, .03, H_ - .04, -.12, 0, (R() - .5) * .032, true);
        // 踢脚草稿线（中段断成两截）
        addWBar(.030, .030, halfD * .86, 0, .07, halfD * .52);
        addWBar(.024, .024, halfD * .82, 0, .09, -halfD * .48, 0, .01, true);
        // 素描斜排线
        if (i % 2 === 0) {
          addWBar(.020, H_ * .95, .024, .03, H_ * .5, .1, 0, .68, true);
        } else {
          addWBar(.018, 1.35, .022, .03, 1.1, -.4, 0, -.55, true);
          addWBar(.018, 1.25, .022, .03, 1.35, -.1, 0, -.55, true);
        }
        addObj(grp);
        wallPanels.push({ g: grp, side, x: wx, z: (z0 + z1) * .5, halfD, shakeT: 0, lastHit: -9 });

        // 额外手绘外延笔触进 InstancedMesh
        addPencilLine(wx, 0, z0 + .18, wx, H_ + .42, z0 + .08, { w: .022, jitter: .048, gap: .24, passes: 2, group: 1 });
        addPencilLine(wx, H_ + .06, z0 + .24, wx, H_ - .10, z1 - .28, { w: .028, jitter: .052, gap: .20, passes: 2, group: 1 });
      }
    }

    // 头顶无天花板：两个手写潦草“走廊？” + 一盏半画的铅笔吊灯框
    const signCorridor1 = makeSketchLabel([['走廊？', .44, .46, '#2f2b27'], ['Corridor?', .80, .20, '#6a645b']], 2.5, 1.18);
    signCorridor1.mesh.position.set(-1.15, 4.15, -10.5);
    signCorridor1.mesh.rotation.z = .09;
    addObj(signCorridor1.mesh);

    const signCorridor2 = makeSketchLabel([['走廊？', .46, .48, '#38342f'], ['Corridor?', .82, .19, '#736d64']], 2.3, 1.10);
    signCorridor2.mesh.position.set(1.25, 4.65, -25.5);
    signCorridor2.mesh.rotation.z = -.11;
    addObj(signCorridor2.mesh);

    // 悬空半画吊灯线框
    addPencilLine(0, 6.4, -18.5, 0, 4.2, -18.5, { w: .024, jitter: .04, gap: .12, group: 1 });
    addPencilLine(-.75, 3.8, -18.5, .75, 3.85, -18.5, { w: .026, jitter: .04, gap: .18, passes: 2, group: 1 });
    addPencilLine(-.75, 3.8, -18.5, 0, 4.2, -18.5, { w: .022, jitter: .04, group: 1 });

    // 第 1 段出口轻手绘铅笔帘（走完或旁白说完 eb2 后迅速擦净让路，不再硬卡太久）
    const SEG1_GATE_Z = -40.8;
    const seg1Curtain = [];
    for (let i = 0; i < 7; i++) {
      const m = new T3.Mesh(trackGeo(new T3.BoxGeometry(9.4, .034, .034)), wallFaintMat);
      m.position.set((R() - .5) * .4, .42 + i * .45, SEG1_GATE_Z);
      m.rotation.z = (R() - .5) * .18;
      addObj(m);
      seg1Curtain.push({ m });
    }
    let seg1Open = false;

    // 橡皮灰屑粒子池（限制上限 72，防性能掉帧）
    const crumbs = [];
    const crumbGeo = trackGeo(new T3.BoxGeometry(.058, .028, .042));
    const spawnCrumbs = (x, y, z, dirX, count = 6) => {
      for (let i = 0; i < count; i++) {
        if (crumbs.length >= 72) {
          const old = crumbs.shift();
          if (old && old.m && old.m.parent) old.m.parent.remove(old.m);
        }
        const m = new T3.Mesh(crumbGeo, eraserCrumbMat);
        m.position.set(x + dirX * .2, y, z + (R() - .5) * 1.1);
        m.rotation.set(R() * 3, R() * 3, R() * 3);
        m.castShadow = false;
        addObj(m);
        crumbs.push({ m, vx: dirX * (.8 + R() * 1.7), vy: .7 + R() * 1.5, vz: (R() - .5) * 1.5, dead: false });
      }
    };

    // =========================================================================
    // 第 2 段（z = -42 .. -64）：没想好名字的试写角（半画椭圆镜框 + 废纸团 + 旧账清算）
    // =========================================================================
    const seg2Floor = tile(box(14.0, .16, 23, paperFloorMat, 0, -.08, -53, W), 14.0, 23, 3);
    seg2Floor.castShadow = false;
    seg2Floor.receiveShadow = true;
    addObj(seg2Floor);

    for (const s of [-1, 1]) {
      addPencilLine(s * 6.7, 0, -42, s * 6.7, 3.3, -42, { w: .028, jitter: .045, passes: 2, group: 1 });
      addPencilLine(s * 6.7, 2.9, -42, s * 6.7, 2.7, -63, { w: .026, jitter: .055, gap: .22, passes: 2, group: 1 });
      addPencilLine(s * 6.7, .08, -42, s * 6.7, .08, -63, { w: .022, jitter: .04, gap: .28, group: 1 });
    }

    const MIRROR_Z = -62.2;
    const ovalPts = 30;
    const rxM = 1.72, ryM = 2.15, cyM = 2.12;
    for (let i = 0; i < ovalPts; i++) {
      const a0 = (i / ovalPts) * Math.PI * 2;
      const a1 = ((i + 1) / ovalPts) * Math.PI * 2;
      const x0 = Math.cos(a0) * rxM, y0 = cyM + Math.sin(a0) * ryM;
      const x1 = Math.cos(a1) * rxM, y1 = cyM + Math.sin(a1) * ryM;
      const onLeft = (x0 + x1) * .5 < .25;
      if (!onLeft && i % 2 === 1) continue;
      if (y0 < .22 && y1 < .22) continue;
      addPencilLine(x0, y0, MIRROR_Z, x1, y1, MIRROR_Z, {
        w: onLeft ? .046 : .022,
        passes: onLeft ? 2 : 1,
        jitter: onLeft ? .034 : .055,
        gap: onLeft ? .06 : .30,
        col: onLeft ? 0x262421 : 0x6f6960,
        group: 1
      });
    }

    // 镜框内旧账：有 G.L.dgWord 显示对应被抠走的词空框，否则显示未定名空框 [   ]
    const bracketLbl = makeSketchLabel(
      L.dgWord
        ? [['[      ]', .45, .52, '#3a3630'], [`(${L.dgWord} ?)`, .82, .16, '#847e74']]
        : [['[      ]', .46, .52, '#3a3630'], ['（还没定下名字）', .82, .15, '#847e74']],
      1.68, .88, { opacity: .88 }
    );
    bracketLbl.mesh.position.set(0, 2.42, MIRROR_Z + .16);
    addObj(bracketLbl.mesh);

    const mirrorSketchBars = [];
    for (let i = 0; i < 6; i++) {
      const mb = new T3.Mesh(trackGeo(new T3.BoxGeometry(2.6, .026, .026)), wallFaintMat);
      mb.position.set((R() - .5) * .3, .45 + i * .46, MIRROR_Z + .05);
      mb.rotation.z = (R() - .5) * .16;
      addObj(mb);
      mirrorSketchBars.push({ m: mb, x0: mb.position.x });
    }

    // 废纸团与旧账批语
    const paperNames = [
      ['史密斯', 'Smith', true],
      ['先生', 'Mr.', true],
      ['无名氏', 'Nobody', true],
      ['那谁', 'Someone', true],
      ['路人甲', 'Passerby', true],
      ['第零章', 'Chapter 0', true]
    ];
    if (L.naBoard4 || L.naChalk) {
      paperNames.push(['记住把四去掉', 'Remove the 4', false, '#b53f32', '#fbe6df']);
    } else if (L.naChairStar3) {
      paperNames.push(['三号位别放星', 'No star at #3', false, '#b53f32', '#fbe6df']);
    } else {
      paperNames.push(['记住把四去掉', 'Remove the 4', false, '#b53f32', '#fbe6df']);
    }
    if (hasLedger('said_no') || hasLedger('cut_star')) {
      paperNames.push(['下个主角得找个脾气好点的', 'Need a calmer hero next time', false, '#38342f', '#f4efe2']);
    }

    const crumpledGeo = trackGeo(new T3.IcosahedronGeometry(.25, 0));
    const paperBalls = [];
    const spawnPaperBall = (x, z, info, hiddenNote = false) => {
      const grp = new T3.Group();
      const ball = new T3.Mesh(crumpledGeo, (!hiddenNote && info[4]) ? stickyRedMat : paperBallMat);
      ball.scale.set(1 + (R() - .5) * .38, .72 + R() * .26, 1 + (R() - .5) * .38);
      ball.rotation.set(R() * 3, R() * 3, R() * 3);
      ball.castShadow = true;
      ball.receiveShadow = true;
      grp.add(ball);

      const card = makeSketchLabel(
        [[info[0], .42, .36, info[3] || '#2b2824'], [info[1], .76, .20, info[3] ? '#93483e' : '#6f6960']],
        1.18, .58,
        { bg: info[4] || '#faf7ee', border: true, borderCol: info[3] || '#4c4740', strike: !!info[2] }
      );
      card.mesh.position.set(0, .58, 0);
      card.mesh.scale.setScalar(.01);
      card.mesh.visible = false;
      grp.add(card.mesh);

      grp.position.set(x, .19, z);
      addObj(grp);

      const pb = {
        g: grp, ball, card: card.mesh, info,
        x, y: .19, z, vx: 0, vy: 0, vz: 0,
        opened: false, openT: 0, hiddenNote, kickT: -9
      };
      const openBall = (impulseX = 0, impulseZ = -2.2) => {
        if (!pb.opened) {
          pb.opened = true;
          pb.card.visible = true;
          FX.tick && FX.tick();
          noise(1400, .11, .09, 'bandpass', 2400);
        }
        pb.vx += impulseX;
        pb.vz += impulseZ;
        pb.vy = 1.6;
        pb.kickT = G.T;
      };
      regHit(ball, 5.5, () => {
        if (!pb.opened) ballsKicked++;
        openBall((R() - .5) * 1.4, -1.6);
        if (pb.hiddenNote && !secretRevealed) { secretRevealed = true; qTalk('eb5', .3); }
      });
      pb.open = openBall;
      paperBalls.push(pb);
      return pb;
    };

    paperNames.forEach((info, idx) => {
      const ang = idx * 1.18 + .42;
      const rad = 1.45 + (idx % 3) * 1.35;
      const px = clamp(Math.cos(ang) * rad, -4.9, 4.9);
      const pz = -46.8 - (idx * 1.48);
      spawnPaperBall(px, pz, info, false);
    });

    const secretBall = spawnPaperBall(1.05, -57.2, ['他其实不想走', 'He didn\'t want to leave', false, '#b5533c', '#fdf6e8'], true);

    // =========================================================================
    // 第 3 段（z = -64 .. -112）：巨大标点浮桥（8 块）+ 方格纸海（4 格透墨）
    // =========================================================================
    const chasmFloor = new T3.Mesh(trackGeo(new T3.PlaneGeometry(200, 180)), cleanPaperMat);
    chasmFloor.rotation.x = -Math.PI / 2;
    chasmFloor.position.set(0, -8.2, -88);
    chasmFloor.receiveShadow = false;
    addObj(chasmFloor);

    // 纸缝下漂浮的淡墨草稿字浪线
    for (let i = 0; i < 14; i++) {
      addPencilLine(-14 + R() * 28, -6.5 + R() * 2.6, -65 - i * 2.1, -9 + R() * 19, -6.2 + R() * 2.6, -66 - i * 2.1, {
        w: .062, jitter: .26, gap: .30, col: 0xaba497, group: 2
      });
    }

    const punctBlocks = [];
    const punctMat = trackMat(new T3.MeshStandardMaterial({ color: 0xf7f3e8, roughness: .88 }));
    const punctOutlineMat = trackMat(new T3.MeshStandardMaterial({ color: 0x35312c, roughness: .85 }));

    const addPunctBlock = (kind, x, z, y0) => {
      const grp = new T3.Group();
      grp.position.set(x, y0, z);
      let hw = 1.5, hd = 1.5;

      if (kind === 'dot') {
        const s = new T3.Mesh(trackGeo(new T3.SphereGeometry(1.52, 22, 16)), punctMat);
        s.scale.set(1.05, .38, 1.05);
        s.castShadow = true; s.receiveShadow = true;
        grp.add(s);
        const ring = new T3.Mesh(trackGeo(new T3.TorusGeometry(1.52, .044, 8, 28)), punctOutlineMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = .12;
        grp.add(ring);
        hw = 1.56; hd = 1.56;
      } else if (kind === 'comma') {
        const head = new T3.Mesh(trackGeo(new T3.SphereGeometry(1.38, 20, 14)), punctMat);
        head.scale.set(1.05, .38, 1.05);
        head.castShadow = true; head.receiveShadow = true;
        const tail = box(1.22, .42, 1.72, punctMat, .58, -.04, .98, grp);
        tail.rotation.y = -.48;
        tail.castShadow = true;
        const ring = new T3.Mesh(trackGeo(new T3.TorusGeometry(1.38, .042, 8, 24)), punctOutlineMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = .10;
        grp.add(head, ring);
        hw = 1.62; hd = 1.82;
      } else {
        const plank = box(3.6, .42, 2.05, punctMat, 0, 0, 0, grp);
        plank.castShadow = true; plank.receiveShadow = true;
        box(3.64, .05, .05, punctOutlineMat, 0, .21, 1.02, grp).castShadow = false;
        box(3.64, .05, .05, punctOutlineMat, 0, .21, -1.02, grp).castShadow = false;
        hw = 1.86; hd = 1.15;
      }
      addObj(grp);
      punctBlocks.push({ g: grp, kind, x, z, y0, y: y0, vy: 0, hw, hd, ph: R() * 6.28, stepped: false });
    };

    // 7 块错落宽容、跨距均匀的立体标点浮桥（普通走路与跳跃都能轻松通过）
    addPunctBlock('dot',   -.40, -65.4, -.10);
    addPunctBlock('comma',  .55, -68.9, -.04);
    addPunctBlock('dash',  -.15, -72.6,  .02);
    addPunctBlock('dot',    .50, -76.2,  .08);
    addPunctBlock('comma', -.45, -79.8,  .04);
    addPunctBlock('dot',    .30, -83.4,  .06);
    addPunctBlock('dash',   0.0, -86.8,  .02);

    // 方格纸海平地（z = -88.5 .. -112.5）
    const seg3Plaza = tile(box(16.0, .20, 25, gridFloorMat, 0, -.10, -100.5, W), 16.0, 25, 3.2);
    seg3Plaza.castShadow = false;
    seg3Plaza.receiveShadow = true;
    addObj(seg3Plaza);

    const inkCells = [];
    const cellWords = [
      ['从前', 'Once', -1.8, -92.0],
      ['有个人', 'someone', 1.7, -96.5],
      ['翻过山前', 'before the peaks', -.5, -101.8],
      ['停下了', 'and paused', .6, -107.0]
    ];
    for (const [zh, en, cx, cz] of cellWords) {
      const g = new T3.Group();
      g.position.set(cx, .016, cz);
      const padMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3730, transparent: true, opacity: .10, depthWrite: false }));
      const pad = new T3.Mesh(trackGeo(new T3.PlaneGeometry(2.6, 2.6)), padMat);
      pad.rotation.x = -Math.PI / 2;
      g.add(pad);

      const lbl = makeSketchLabel([[zh, .40, .42, '#24211e'], [en, .78, .20, '#5a554c']], 2.4, 2.4, { opacity: 0 });
      lbl.mesh.rotation.x = -Math.PI / 2;
      lbl.mesh.position.y = .008;
      g.add(lbl.mesh);
      addObj(g);
      inkCells.push({ g, x: cx, z: cz, padMat, lblMat: lbl.mat, lit: false, alpha: 0 });
    }

    let carry3 = false;

    // =========================================================================
    // 第 4 段（z = -112.5 .. -136.5）：未落墨的巨型稿台 + 发光“莱特”格 + 大铅笔 + 大橡皮
    // =========================================================================
    const DESK_Y = .24;
    const deskSlab = tile(box(18.0, .34, 24.5, gridFloorMat, 0, DESK_Y - .17, -124.7, W), 18.0, 24.5, 3.2);
    deskSlab.castShadow = false;
    deskSlab.receiveShadow = true;
    addObj(deskSlab);
    const deskStep = tile(box(9.0, .14, 1.5, paperFloorMat, 0, .06, -112.5, W), 9.0, 1.5, 2);
    deskStep.castShadow = false;
    addObj(deskStep);

    const deskBorderMeshes = [];
    for (const [bw, bd, bx, bz] of [
      [18.0, .06, 0, -112.5], [18.0, .06, 0, -136.9],
      [.06, 24.5, -9.0, -124.7], [.06, 24.5, 9.0, -124.7]
    ]) {
      const bm = new T3.Mesh(trackGeo(new T3.BoxGeometry(bw, .025, bd)), wallMat);
      bm.position.set(bx, DESK_Y + .015, bz);
      addObj(bm);
      deskBorderMeshes.push(bm);
    }

    // 玻璃墨水瓶
    const inkwellG = new T3.Group();
    inkwellG.position.set(-1.35, DESK_Y, -124.2);
    const bottleGlassMat = trackMat(new T3.MeshStandardMaterial({ color: 0x3b484c, roughness: .22, metalness: .15 }));
    const bottle = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.36, .46, .62, 14)), bottleGlassMat);
    bottle.position.y = .31;
    bottle.castShadow = true;
    const inkPool = new T3.Mesh(trackGeo(new T3.CircleGeometry(.34, 16)), inkMat);
    inkPool.rotation.x = -Math.PI / 2;
    inkPool.position.y = .63;
    const rim = new T3.Mesh(trackGeo(new T3.TorusGeometry(.24, .055, 10, 20)), inkMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = .64;
    inkwellG.add(bottle, inkPool, rim);
    addObj(inkwellG);

    // 发光的“莱特 / Wright”名字墨水格
    const NAME_X = 0, NAME_Z = -122.4;
    const nameGroup = new T3.Group();
    nameGroup.position.set(NAME_X, DESK_Y + .016, NAME_Z);
    const nameGlow = new T3.Mesh(trackGeo(new T3.PlaneGeometry(2.45, 2.45)), glowSquareMat);
    nameGlow.rotation.x = -Math.PI / 2;
    nameGroup.add(nameGlow);
    const nameLbl = makeSketchLabel([['莱特', .40, .44, '#3a2c16'], ['Wright', .78, .22, '#6d542d']], 2.2, 2.2, {
      bg: '#fbf5e4', border: true, borderCol: '#c68a32', borderW: 4
    });
    nameLbl.mesh.rotation.x = -Math.PI / 2;
    nameLbl.mesh.position.y = .008;
    nameGroup.add(nameLbl.mesh);

    const chargeMat = trackMat(new T3.MeshBasicMaterial({ color: 0xc67c24, transparent: true, opacity: .65, depthWrite: false, side: T3.DoubleSide }));
    const chargeRing = new T3.Mesh(trackGeo(new T3.RingGeometry(1.20, 1.36, 32)), chargeMat);
    chargeRing.rotation.x = -Math.PI / 2;
    chargeRing.position.y = .012;
    chargeRing.scale.setScalar(.01);
    nameGroup.add(chargeRing);
    addObj(nameGroup);

    // 比人还高的六棱柱木头铅笔（分成上下两段，挂机 35s 时可从中断裂）
    const PENCIL_X = -2.55, PENCIL_Z = -123.4;
    const pencilRoot = new T3.Group();
    pencilRoot.position.set(PENCIL_X, DESK_Y, PENCIL_Z);
    const pencilPivot = new T3.Group();
    pencilRoot.add(pencilPivot);

    const pBodyLow = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.22, .22, 1.15, 6)), paintMat);
    pBodyLow.position.y = 1.05;
    pBodyLow.castShadow = true; pBodyLow.receiveShadow = true;
    const pCone = new T3.Mesh(trackGeo(new T3.ConeGeometry(.22, .48, 6)), cedarMat);
    pCone.position.y = .24;
    pCone.rotation.x = Math.PI;
    pCone.castShadow = true;
    const pTip = new T3.Mesh(trackGeo(new T3.ConeGeometry(.07, .16, 6)), inkMat);
    pTip.position.y = .04;
    pTip.rotation.x = Math.PI;
    pencilPivot.add(pBodyLow, pCone, pTip);

    const pencilUpper = new T3.Group();
    pencilUpper.position.y = 1.62;
    const pBodyHigh = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.22, .22, 1.22, 6)), paintMat);
    pBodyHigh.position.y = .61;
    pBodyHigh.castShadow = true; pBodyHigh.receiveShadow = true;
    const pFerrule = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.228, .228, .22, 12)), brassMat);
    pFerrule.position.y = 1.32;
    pFerrule.castShadow = true;
    const pCap = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.21, .21, .24, 12)), pinkCapMat);
    pCap.position.y = 1.54;
    pCap.castShadow = true;
    pencilUpper.add(pBodyHigh, pFerrule, pCap);
    pencilPivot.add(pencilUpper);

    const pencilHitProxy = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.62, .62, 3.35, 8)), proxyInvisibleMat);
    pencilHitProxy.position.y = 1.65;
    pencilRoot.add(pencilHitProxy);
    addObj(pencilRoot);

    // 微斜的大白橡皮
    const ERASER_X = 2.55, ERASER_Z = -122.2;
    const eraserG = new T3.Group();
    eraserG.position.set(ERASER_X, DESK_Y + .36, ERASER_Z);
    eraserG.rotation.y = -.28;
    eraserG.rotation.z = .04;
    const erWhite = box(1.18, .72, 1.88, bigEraserMat, 0, 0, 0, eraserG);
    erWhite.castShadow = true; erWhite.receiveShadow = true;
    const erSleeve = box(1.22, .75, .96, sleeveBlueMat, 0, 0, .18, eraserG);
    erSleeve.castShadow = true;
    addObj(eraserG);

    const draftInkBoard = makeSketchLabel([['从前，有一个人……', .48, .34, '#24211e'], ['Once upon a time, someone…', .78, .17, '#5c564e']], 3.9, 1.18, { opacity: .92 });
    draftInkBoard.mesh.rotation.x = -Math.PI / 2;
    draftInkBoard.mesh.position.set(0, DESK_Y + .018, -118.8);
    addObj(draftInkBoard.mesh);

    // =========================================================================
    // 第 5 & 6 段（z = -136.5 .. -188）：按三种选择彻底分化的世界
    // =========================================================================
    // A. 'no'：无比宽阔、淡奶白的彻底干净空地 + 180 枚不排队飘散标点 + 可滚大铅笔 + 可滑行大橡皮
    const blankWorldG = new T3.Group();
    const cleanGround = tile(box(130, .2, 115, cleanPaperMat, 0, -.10, -172, blankWorldG), 130, 115, 4);
    cleanGround.castShadow = false;
    cleanGround.receiveShadow = true;
    blankWorldG.visible = false;
    addObj(blankWorldG);

    // 倒在干净空地里的大铅笔（玩家撞上去能推滚一段）
    const fallenPencil = pencilPivot.clone();
    fallenPencil.position.set(-2.8, .24, -148);
    fallenPencil.rotation.z = Math.PI * .5;
    fallenPencil.rotation.y = .38;
    blankWorldG.add(fallenPencil);
    const fpState = { x: -2.8, z: -148, vx: 0, vz: 0 };

    // 可踩上去滑行一段的大白橡皮
    const slideEraserG = new T3.Group();
    slideEraserG.position.set(2.9, .26, -152);
    slideEraserG.rotation.y = -.22;
    box(1.35, .52, 2.05, bigEraserMat, 0, 0, 0, slideEraserG);
    box(1.39, .55, .96, sleeveBlueMat, 0, 0, .2, slideEraserG);
    blankWorldG.add(slideEraserG);
    const erSlide = { x: 2.9, z: -152, vx: 0, vz: 0, riding: false };

    const FLOAT_PUNCT_N = 180;
    const floatPunctMesh = new T3.InstancedMesh(trackGeo(new T3.BoxGeometry(.10, .10, .10)), inkMat, FLOAT_PUNCT_N);
    floatPunctMesh.castShadow = false;
    floatPunctMesh.receiveShadow = false;
    floatPunctMesh.frustumCulled = false;
    const floatPunctData = [];
    const _m4 = new M4(), _p4 = new V3(), _q4 = new Q4(), _s4 = new V3(), _e4 = new T3.Euler();
    for (let i = 0; i < FLOAT_PUNCT_N; i++) {
      const kind = i % 3;
      floatPunctData.push({
        x: (R() - .5) * 66,
        y: .8 + R() * 11,
        z: -136 - R() * 64,
        vy: .11 + R() * .17,
        ph: R() * 6.28,
        sx: kind === 2 ? 3.2 : 1.0,
        sy: kind === 1 ? 2.0 : .7,
        sz: .8
      });
    }
    blankWorldG.add(floatPunctMesh);

    // B. 'obey'：墨水长出的实木地板、白墙、暖灯、红毯与“第四十二章”轮回门
    const obeyWorldG = new T3.Group();
    obeyWorldG.visible = false;
    const obeyFloor = tile(box(11.6, .2, 38, woodFloorMat, 0, -.10, -152, obeyWorldG), 11.6, 38, 2.5);
    obeyFloor.castShadow = false; obeyFloor.receiveShadow = true;
    const obeyCarpet = box(2.4, .02, 34, carpetRedMat, 0, .01, -151, obeyWorldG);
    obeyCarpet.castShadow = false;
    box(.24, 3.9, 34, ch42WallMat, -5.6, 1.95, -152, obeyWorldG);
    box(.24, 3.9, 34, ch42WallMat, 5.6, 1.95, -152, obeyWorldG);
    box(11.4, .14, 34, M.panel || ch42WallMat, 0, 3.92, -152, obeyWorldG).castShadow = false;
    for (let z = -140; z >= -164; z -= 6) {
      box(1.8, .03, .45, M.lamp || cleanPaperMat, 0, 3.84, z, obeyWorldG).castShadow = false;
    }
    box(4.9, 3.9, .24, ch42WallMat, -3.15, 1.95, -169, obeyWorldG);
    box(4.9, 3.9, .24, ch42WallMat, 3.15, 1.95, -169, obeyWorldG);
    box(1.4, 1.5, .24, ch42WallMat, 0, 3.15, -169, obeyWorldG);
    const obeyDoor = door ? door(1.15, 2.25, 'THE END') : box(1.15, 2.25, .08, M.door || inkMat, 0, 1.125, 0);
    obeyDoor.position.set(0, 0, -168.95);
    obeyWorldG.add(obeyDoor);

    const ch42RoomFloor = tile(box(8.4, .2, 16, woodFloorMat, 0, -.10, -177, obeyWorldG), 8.4, 16, 2.5);
    ch42RoomFloor.castShadow = false;
    box(.24, 3.9, 16, ch42WallMat, -4.1, 1.95, -177, obeyWorldG);
    box(.24, 3.9, 16, ch42WallMat, 4.1, 1.95, -177, obeyWorldG);
    box(8.4, 3.9, .24, ch42WallMat, 0, 1.95, -185, obeyWorldG);
    box(8.4, .14, 16, M.panel || ch42WallMat, 0, 3.92, -177, obeyWorldG).castShadow = false;
    const ch42Sign = makeSketchLabel([['第四十二章', .40, .44, '#b53b2c'], ['CHAPTER 42', .78, .22, '#4a443c']], 2.6, .95, { bg: '#faf6ec', border: true });
    ch42Sign.mesh.position.set(0, 2.15, -184.8);
    obeyWorldG.add(ch42Sign.mesh);
    addObj(obeyWorldG);

    // C. 'idle'：半涂半改、留着划痕与半圈未擦净框线的草稿纸
    const idleWorldG = new T3.Group();
    idleWorldG.visible = false;
    const idleGround = tile(box(44, .2, 48, paperFloorMat, 0, -.10, -156, idleWorldG), 44, 48, 3);
    idleGround.castShadow = false; idleGround.receiveShadow = true;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * .2 + (i / 11) * Math.PI * 1.15;
      const rx = Math.cos(a) * 14.5, rz = -154 + Math.sin(a) * 14.5;
      const bar = box(3.2, .08, .08, wallMat, rx, .05, rz, idleWorldG);
      bar.rotation.y = -a + Math.PI * .5;
    }
    const idleScribble = makeSketchLabel([['写不成了……', .46, .34, '#6d665c'], ['(crossed out)', .78, .18, '#8d867c']], 3.6, 1.4, { strike: true, opacity: .78 });
    idleScribble.mesh.rotation.x = -Math.PI / 2;
    idleScribble.mesh.position.set(0, .02, -150);
    idleWorldG.add(idleScribble.mesh);
    for (let i = 0; i < 5; i++) {
      const b = new T3.Mesh(crumpledGeo, paperBallMat);
      b.position.set(-4 + i * 2.1, .20, -148 - (i % 3) * 3.4);
      b.scale.set(1.1, .75, .95);
      b.rotation.set(i, i * 1.4, 0);
      idleWorldG.add(b);
    }
    addObj(idleWorldG);

    // D. 第 6 段纸角钢印水印（“初稿：写于我还不知道你叫什么之前。”）
    const watermarkG = new T3.Group();
    watermarkG.position.set(3.2, .024, -170);
    const wmLbl = makeSketchLabel(
      [['初稿：写于我还不知道你叫什么之前。', .44, .22, '#7b7468'], ['First draft: written before I knew your name.', .76, .15, '#948d80']],
      4.5, 1.18, { opacity: 0 }
    );
    wmLbl.mesh.rotation.x = -Math.PI / 2;
    watermarkG.add(wmLbl.mesh);
    for (let i = 0; i < 6; i++) {
      const c = new T3.Mesh(crumbGeo, eraserCrumbMat);
      c.position.set(-1.6 + R() * 3.2, .02, -.35 + R() * .7);
      c.rotation.y = R() * 3;
      watermarkG.add(c);
    }
    watermarkG.visible = false;
    addObj(watermarkG);

    // 烘培全部铅笔线进单一 InstancedMesh
    const pencilGeo = trackGeo(new T3.BoxGeometry(1, 1, 1));
    const pencilInst = new T3.InstancedMesh(pencilGeo, pencilMat, Math.max(1, pencilSegs.length));
    pencilInst.castShadow = false;
    pencilInst.receiveShadow = false;
    pencilInst.frustumCulled = false;
    const upY = new V3(0, 1, 0);
    const dirV = new V3();
    let pencilDissolve = 1; // 1 = 全显, 0 = 室内草稿线消融完
    const writePencilInstances = (boilStep = 0) => {
      for (let i = 0; i < pencilSegs.length; i++) {
        const s = pencilSegs[i];
        const sc = s.group === 1 ? pencilDissolve : 1;
        if (sc <= .002) {
          _p4.set(0, -900, 0);
          _s4.set(.001, .001, .001);
          _m4.compose(_p4, _q4, _s4);
          pencilInst.setMatrixAt(i, _m4);
          continue;
        }
        dirV.set(s.dx, s.dy, s.dz);
        _q4.setFromUnitVectors(upY, dirV);
        // 8Hz 手绘铅笔微微抖（室内线幅度 ±3mm，远景线保持沉稳）
        const j = s.group === 1 ? .0032 : 0;
        const jx = j ? Math.sin(boilStep * 1.9 + s.ph * 3.1) * j : 0;
        const jy = j ? Math.cos(boilStep * 2.3 + s.ph * 2.7) * j : 0;
        const jw = j ? (1 + Math.sin(boilStep * 3.1 + s.ph) * .08) : 1;
        _p4.set(s.mx + jx, s.my + jy, s.mz);
        _s4.set(s.w * sc * jw, s.len * sc, s.w * sc * jw);
        _m4.compose(_p4, _q4, _s4);
        pencilInst.setMatrixAt(i, _m4);
      }
      pencilInst.instanceMatrix.needsUpdate = true;
    };
    for (let i = 0; i < pencilSegs.length; i++) {
      pencilInst.setColorAt(i, pencilSegs[i].col);
    }
    if (pencilInst.instanceColor) pencilInst.instanceColor.needsUpdate = true;
    writePencilInstances(0);
    addObj(pencilInst);

    // ---- 5. 串行旁白队列与“绝不超过 8 秒无人说话”导演
    let alive = true, cleaned = false;
    const said = Object.create(null);
    const talkQ = [];
    let lastSpeechEndT = G.T;
    let silentHoldUntil = -1;
    let talkBusyLocal = false;

    const qTalk = (id, gap = .28, allowRepeat = false) => {
      if (!alive) return;
      if (!allowRepeat && said[id]) return;
      ensureLines();
      const tb = (X && X.L) || (typeof window !== 'undefined' && window.LINES);
      if (!tb || !tb[id]) return;
      said[id] = 1;
      G.once = G.once || {};
      G.once[id] = 1;
      talkQ.push([id, gap]);
    };

    run(function* () {
      while (alive && G.stage === 'end_b' && X.W === myW) {
        if (!talkQ.length || busy() || G.T < silentHoldUntil) {
          yield 0;
          continue;
        }
        const [id, gap] = talkQ.shift();
        talkBusyLocal = true;
        if (typeof K.talk === 'function') {
          const ret = K.talk(id);
          if (ret && typeof ret.next === 'function') yield* ret;
          else while (alive && G.stage === 'end_b' && X.W === myW && busy()) yield 0;
        } else if (typeof say === 'function') {
          yield* say(id, gap);
        }
        lastSpeechEndT = G.T;
        talkBusyLocal = false;
      }
    });

    // ---- 6. 交互状态与触控/点击适配
    let choice = 'none'; // 'none' | 'obey' | 'no' | 'idle'
    let choiceAtT = -1;
    let curSeg = 1;
    let segStartT = G.T;
    let pushPencilProg = 0;
    let pushEraserProg = 0;
    let nameStandProg = 0;
    let pencilToppled = false;
    let eraseDone = false;
    let mirrorBarsCleared = false;
    let ballsKicked = 0;
    let secretRevealed = false;
    let obeyDoorOpened = false;
    let ch42Triggered = false;
    let seg6SilenceDone = false;
    let seg6FinalStarted = false;
    let seg6FreeWalkStart = -1;
    let lastFootPos = me.p.clone();
    const footprints = [];

    const triggerNo = why => {
      if (choice !== 'none') return;
      choice = 'no';
      choiceAtT = G.T;
      G.end.choice = 'no';
      if (why === 'pencil' && !pencilToppled) {
        pencilToppled = true;
        FX.slam && FX.slam(.9);
        me.shake = .14;
        tween(.68, k => {
          pencilPivot.rotation.z = bounceEase(k) * 1.54;
          pencilRoot.position.x = lerp(PENCIL_X, PENCIL_X - .95, ease(k));
        });
      }
      if (!eraseDone) {
        eraseDone = true;
        tween(.85, k => {
          draftInkBoard.mat.opacity = lerp(.92, 0, k);
          nameLbl.mat.opacity = lerp(1, 0, k);
          glowSquareMat.opacity = lerp(.34, 0, k);
        });
      }
      blankWorldG.visible = true;
      for (const bm of deskBorderMeshes) {
        tween(1.4, k => { bm.scale.setScalar(Math.max(.001, 1 - k)); }, ease, () => { bm.visible = false; });
      }
      tween(1.9, k => {
        pencilDissolve = Math.max(0, 1 - ease(k));
        writePencilInstances(0);
      });
      hush();
      talkQ.length = 0;
      qTalk('eb10', .25);
      qTalk('eb11', .30);
      qTalk('eb11b', .25);
      qTalk('eb12', .25);
      qTalk('eb12b', .25);
      qTalk('eb13', .25);
    };

    const triggerObey = () => {
      if (choice !== 'none') return;
      choice = 'obey';
      choiceAtT = G.T;
      G.end.choice = 'obey';
      FX.ding && FX.ding();
      obeyWorldG.visible = true;
      obeyWorldG.scale.y = .02;
      tween(1.1, k => { obeyWorldG.scale.y = Math.max(.02, ease(k)); });
      hush();
      talkQ.length = 0;
      qTalk('eb16', .30);
      qTalk('eb16b', .35);
      qTalk('eb16c', .35);
    };

    const triggerIdle = () => {
      if (choice !== 'none') return;
      choice = 'idle';
      choiceAtT = G.T;
      G.end.choice = 'idle';
      FX.bump && FX.bump();
      tone(155, .28, .14, 'sawtooth', 85);
      idleWorldG.visible = true;
      // 铅笔从中断成两截掉在纸上
      tween(.62, k => {
        const e = bounceEase(k);
        pencilPivot.rotation.z = -.52 * e;
        pencilUpper.rotation.z = -1.65 * e;
        pencilUpper.position.set(.85 * ease(k), lerp(1.62, .22, ease(k)), .35 * ease(k));
      });
      hush();
      talkQ.length = 0;
      qTalk('eb19', .35);
      qTalk('eb19b', .40);
    };

    regHit(pencilHitProxy, 6.0, () => {
      if (choice === 'none' && me.p.z < -111) triggerNo('pencil');
    });
    regHit(erWhite, 6.0, () => {
      if (choice === 'none' && me.p.z < -111) {
        tween(.55, k => {
          eraserG.position.x = lerp(ERASER_X, 0, ease(k));
          eraserG.position.z = lerp(ERASER_Z, -118.8, ease(k));
        });
        triggerNo('eraser');
      }
    });
    regHit(nameLbl.mesh, 5.5, () => {
      if (choice === 'none' && me.p.z < -111) triggerObey();
    });

    // 移动端“点一下就是互动”：支持 3D 射线 + 宽容屏幕投影拾取
    const ray = new T3.Raycaster();
    const ndc = new V2();
    const projV = new V3();
    const touchInfo = Object.create(null);

    const screenDistPx = (worldPos, clientX, clientY, rect) => {
      projV.copy(worldPos).project(X.cam);
      if (projV.z > 1) return 1e9;
      const sx = rect.left + (projV.x * .5 + .5) * rect.width;
      const sy = rect.top + (-projV.y * .5 + .5) * rect.height;
      return Math.hypot(clientX - sx, clientY - sy);
    };

    const tryTapAt = (clientX, clientY) => {
      if (!X.cv || !X.cam) return false;
      const rect = X.cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, X.cam);

      // 1) 第 2 段废纸团
      if (curSeg === 2 || me.p.z < -38 && me.p.z > -66) {
        const ballMeshes = paperBalls.map(p => p.ball);
        const hitBalls = ray.intersectObjects(ballMeshes, false);
        let picked = null;
        if (hitBalls.length && hitBalls[0].distance < 8.0) {
          picked = paperBalls.find(p => p.ball === hitBalls[0].object);
        } else {
          let bestPx = 56;
          for (const pb of paperBalls) {
            if (Math.hypot(pb.x - me.p.x, pb.z - me.p.z) > 7.5) continue;
            const dpx = screenDistPx(_p4.set(pb.x, pb.y + .1, pb.z), clientX, clientY, rect);
            if (dpx < bestPx) { bestPx = dpx; picked = pb; }
          }
        }
        if (picked) {
          if (!picked.opened) ballsKicked++;
          picked.open((R() - .5) * 1.4, -1.6);
          if (picked.hiddenNote && !secretRevealed) { secretRevealed = true; qTalk('eb5', .3); }
          return true;
        }
      }

      // 2) 第 4 段铅笔 / 橡皮 / 名字格
      if (choice === 'none' && me.p.z < -108) {
        if (ray.intersectObject(pencilHitProxy, false).length ||
            (Math.hypot(PENCIL_X - me.p.x, PENCIL_Z - me.p.z) < 7.5 && screenDistPx(_p4.set(PENCIL_X, DESK_Y + 1.4, PENCIL_Z), clientX, clientY, rect) < 62)) {
          triggerNo('pencil');
          return true;
        }
        if (ray.intersectObject(erWhite, false).length ||
            (Math.hypot(ERASER_X - me.p.x, ERASER_Z - me.p.z) < 7.5 && screenDistPx(_p4.set(ERASER_X, DESK_Y + .4, ERASER_Z), clientX, clientY, rect) < 62)) {
          tween(.55, k => {
            eraserG.position.x = lerp(ERASER_X, 0, ease(k));
            eraserG.position.z = lerp(ERASER_Z, -118.8, ease(k));
          });
          triggerNo('eraser');
          return true;
        }
        if (ray.intersectObject(nameLbl.mesh, false).length ||
            (Math.hypot(NAME_X - me.p.x, NAME_Z - me.p.z) < 6.5 && screenDistPx(_p4.set(NAME_X, DESK_Y + .1, NAME_Z), clientX, clientY, rect) < 58)) {
          triggerObey();
          return true;
        }
      }

      // 3) 顺从路线的尽头红门
      if (choice === 'obey' && !obeyDoorOpened && obeyDoor && ray.intersectObject(obeyDoor, true).length) {
        obeyDoorOpened = true;
        if (obeyDoor.open) obeyDoor.open(1.85, 1.0);
        return true;
      }

      // 4) 第 5–6 段空白纸面推倒的大铅笔
      if (choice === 'no' && blankWorldG.visible && Math.hypot(fpState.x - me.p.x, fpState.z - me.p.z) < 6.0) {
        if (screenDistPx(_p4.set(fpState.x, .35, fpState.z), clientX, clientY, rect) < 56) {
          fpState.vx += (fpState.x - me.p.x) * 1.4;
          fpState.vz += (fpState.z - me.p.z) * 1.4;
          FX.tick && FX.tick();
          return true;
        }
      }
      return false;
    };

    const guardStage = () => {
      if (!alive || G.stage !== 'end_b' || X.W !== myW) {
        cleanup();
        return false;
      }
      return true;
    };

    const onTouchStart = e => {
      if (!guardStage()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        touchInfo[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now() };
      }
    };
    const onTouchEnd = e => {
      if (!guardStage()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        const q = touchInfo[t.identifier];
        delete touchInfo[t.identifier];
        if (!q) continue;
        if (performance.now() - q.t < 260 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 16) {
          if (tryTapAt(t.clientX, t.clientY)) {
            if (e.cancelable) e.preventDefault();
            e.stopImmediatePropagation();
          }
        }
      }
    };
    const onWindowKey = () => { guardStage(); };

    if (typeof window !== 'undefined') {
      window.addEventListener('touchstart', onTouchStart, true);
      window.addEventListener('touchend', onTouchEnd, true);
      window.addEventListener('touchcancel', onTouchEnd, true);
      window.addEventListener('keydown', onWindowKey, true);
    }

    // ---- 7. 高度函数与碰撞边界（绝不卡死）
    setFloor((x, z) => {
      if (z <= -63.6 && z >= -88.2) {
        for (const pb of punctBlocks) {
          if (Math.abs(x - pb.x) < pb.hw + .36 && Math.abs(z - pb.z) < pb.hd + .36) {
            return pb.y + .22;
          }
        }
        return carry3 ? .18 : -8.2;
      }
      if (z < -112.4 && z > -136.9) return DESK_Y;
      if (choice === 'no' && blankWorldG.visible && Math.abs(x - erSlide.x) < .82 && Math.abs(z - erSlide.z) < 1.15) {
        return .52;
      }
      return 0;
    });

    setClamp(p => {
      const r = .34;
      p.z = Math.min(p.z, [3.6, 3.6, -40, -61, -110, -134, -134][curSeg]); // no strolling back to page one
      if (p.z > -42.2) {
        p.x = clamp(p.x, -4.45 + r, 4.45 - r);
        if (!seg1Open && p.z < SEG1_GATE_Z + .45) p.z = SEG1_GATE_Z + .45;
        p.z = clamp(p.z, -195, 3.6);
      } else if (p.z > -62.8) {
        p.x = clamp(p.x, -6.3 + r, 6.3 - r);
        if (p.z < MIRROR_Z + .45 && (!mirrorBarsCleared || Math.abs(p.x) > 1.45)) {
          p.z = MIRROR_Z + .45;
        }
      } else if (p.z > -88.6) {
        p.x = clamp(p.x, -5.4, 5.4);
      } else if (p.z > -112.6) {
        p.x = clamp(p.x, -7.6 + r, 7.6 - r);
        if (curSeg === 3 && G.T - segStartT < 38) p.z = Math.max(p.z, -111.4);
      } else if (p.z > -136.9) {
        p.x = clamp(p.x, -8.5 + r, 8.5 - r);
        if (choice === 'none' && p.z < -136.0) p.z = -136.0;
      } else if (choice === 'obey') {
        p.x = clamp(p.x, p.z < -169 ? -3.7 : -5.1, p.z < -169 ? 3.7 : 5.1);
        const inDoor = obeyDoorOpened && Math.abs(p.x) < .68;
        if (!inDoor && p.z > -169.3 && p.z < -168.4) p.z = -168.4;
        p.z = Math.max(p.z, -183.5);
      } else if (choice === 'idle') {
        p.x = clamp(p.x, -13.5, 13.5);
        p.z = Math.max(p.z, -168);
      } else {
        p.x = clamp(p.x, -42, 42);
        p.z = Math.max(p.z, -198);
      }
      return null;
    });

    // ---- 8. 脚印与外部清场安全自拆
    const footGeo = trackGeo(new T3.BoxGeometry(.16, .008, .32));
    const footMat = trackMat(new T3.MeshBasicMaterial({ color: 0x3b3730, transparent: true, opacity: .34, depthWrite: false }));
    const addFootprint = (x, z, yaw) => {
      const m = new T3.Mesh(footGeo, footMat);
      m.position.set(x, .016, z);
      m.rotation.y = yaw;
      addObj(m);
      footprints.push(m);
      if (footprints.length > 48) {
        const old = footprints.shift();
        if (old && old.parent) old.parent.remove(old);
      }
    };

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      talkQ.length = 0;
      if (typeof window !== 'undefined') {
        window.removeEventListener('touchstart', onTouchStart, true);
        window.removeEventListener('touchend', onTouchEnd, true);
        window.removeEventListener('touchcancel', onTouchEnd, true);
        window.removeEventListener('keydown', onWindowKey, true);
      }
      const stillOwnsWorld = (G.stage === 'end_b' && X.W === myW);
      if (stillOwnsWorld) {
        for (const h of ownHits) unhit(h.o);
        setLens(null);
        setClamp(null);
        setFloor(() => 0);
        G.tick = null;
        me.g = 15;
        me.jv = 4.6;
        me.eye = 1.62;
        me.roll = 0;
        me.look = null;
        hum(.05);
      }
      ownHits.length = 0;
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
      for (let i = 0; i < ownTexs.length; i++) {
        try { ownTexs[i].dispose(); } catch (e) {}
      }
      ownTexs.length = 0;
    };

    try {
      fade(0, .85, '#f6f2e8');
      yield .55;
      me.on = true;
      qTalk('eb1', .3);

      let hauled = false; // too long in one place: he is carried on, whichever way he pushes, then let go
      const haul = (on, dt, x = 0) => {
        if (on !== hauled) { hauled = on; me.on = !on; }
        if (!on) return;
        me.v.x = me.v.z = 0;
        me.p.z -= 9 * dt;
        me.p.x += clamp(x - me.p.x, -7 * dt, 7 * dt);
      };
      let prevT = G.T;
      let stillTimer = 0;
      let seg4IdleT = 0;
      let seg4NearTipSaid = false;
      let secretKicked = false;
      let eb2Said = false, eb3Said = false, eb4Said = false, eb6Said = false, eb7Said = false, eb8Said = false;
      let seg3Falls = 0;
      let boilAcc = 0, boilStep = 0;

      const fillerBySeg = {
        1: ['eb1b', 'eb1c', 'eb2b', 'eb2c', 'eb21'],
        2: ['eb3b', 'eb3c', 'eb4b', 'eb4c', 'eb5b'],
        3: ['eb6b', 'eb6c', 'eb7b', 'eb7c', 'eb22', 'eb23', 'eb24'],
        4: ['eb8b', 'eb25', 'eb9b', 'eb26', 'eb27', 'eb28'],
        5: {
          no: ['eb11c', 'eb12c'],
          obey: ['eb16b', 'eb16c', 'eb31'],
          idle: ['eb18b', 'eb29', 'eb30', 'eb19b']
        },
        6: {
          no: ['eb14b', 'eb15b', 'eb15c', 'eb20b', 'eb32'],
          obey: ['eb17b', 'eb20b', 'eb32'],
          idle: ['eb20b', 'eb32']
        }
      };

      // ---- 9. 主循环（6 段递进，总长 4–5.5 分钟，全分支绝不卡死、不超 8 秒静默）
      while (alive && G.stage === 'end_b' && X.W === myW) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - prevT));
        prevT = G.T;
        if (dt <= 0) continue;

        const elapsed = G.T - t0;
        G.end.t = +elapsed.toFixed(2);
        if (busy()) lastSpeechEndT = G.T;

        const hSp = Math.hypot(me.v.x, me.v.z);
        const inSeg = G.T - segStartT;
        haul((curSeg === 1 && seg1Open && inSeg > 40 && me.p.z > -42.2) || (curSeg === 2 && mirrorBarsCleared && inSeg > 32 && me.p.z > -63.4)
          || (curSeg === 3 && inSeg > 40 && me.p.z > -113) || (curSeg === 4 && choice !== 'none' && choiceAtT > 0 && G.T - choiceAtT > 28 && me.p.z > -138), dt, choice === 'idle' ? 3.2 : 0);
        const moving = hSp > .25 || Math.abs(me.v.y) > .4;
        stillTimer = moving ? 0 : stillTimer + dt;

        // 8Hz 手绘铅笔线微微抖动（60fps 零压力）
        if (pencilDissolve > .02 && curSeg <= 4) {
          boilAcc += dt;
          if (boilAcc >= .125) {
            boilAcc = 0;
            boilStep++;
            writePencilInstances(boilStep);
          }
        }

        // 随段落平滑过渡灯光与天空色温（只改宿主唯一太阳光与天空雾）
        if (curSeg === 1) { skyTarget.setHex(0xf4efe2); sunDirTarget.set(-.36, 1, .32).normalize(); }
        else if (curSeg === 2) { skyTarget.setHex(0xf2eadc); sunDirTarget.set(-.22, 1, .28).normalize(); }
        else if (curSeg === 3) { skyTarget.setHex(0xeef2f0); sunDirTarget.set(.18, 1, .24).normalize(); }
        else if (curSeg === 4) { skyTarget.setHex(0xf5ede0); sunDirTarget.set(-.12, 1, .36).normalize(); }
        else if (choice === 'no') { skyTarget.setHex(0xfbf9f2); sunDirTarget.set(-.55, .72, .42).normalize(); }
        else if (choice === 'obey') { skyTarget.setHex(0xe4ded2); sunDirTarget.set(.10, 1, .16).normalize(); }
        else { skyTarget.setHex(0xeee8db); sunDirTarget.set(-.25, .92, .30).normalize(); }

        skyCol.lerp(skyTarget, Math.min(1, dt * 1.4));
        sunDirCur.lerp(sunDirTarget, Math.min(1, dt * 1.2)).normalize();
        setSky(skyCol, curSeg >= 5 && choice === 'no' ? 36 : 24, curSeg >= 5 && choice === 'no' ? 190 : 155);
        setSun(sunDirCur, sunInt);

        // 段落单向推进判定（正常游玩与挂机全长稳落在 4–5.5 分钟，不改动物体坐标）
        let targetSeg = curSeg;
        if (me.p.z < -41.6 && curSeg < 2) targetSeg = 2;
        if (me.p.z < -62.8 && curSeg < 3) targetSeg = 3;
        if (me.p.z < -112.2 && curSeg < 4) targetSeg = 4;
        if (curSeg === 4 && choice !== 'none') {
          const sinceChoice = choiceAtT > 0 ? G.T - choiceAtT : 0;
          if ((me.p.z < -136.6 && sinceChoice > 34) || sinceChoice > 42) {
            targetSeg = 5;
          }
        }
        if (curSeg === 5) {
          const s5Age = G.T - segStartT;
          if (choice === 'no' && said.eb13 && !busy() && !talkQ.length && ((me.p.z < -158 && s5Age > 20) || s5Age > 28)) targetSeg = 6;
          else if (choice === 'obey' && ((ch42Triggered && !busy() && !talkBusyLocal && !talkQ.length && G.T - lastSpeechEndT > 2.5) || (s5Age > 36 && !busy() && !talkQ.length))) targetSeg = 6;
          else if (choice === 'idle' && s5Age > 9 && !busy() && !talkQ.length) targetSeg = 6;
        }
        if (targetSeg !== curSeg) {
          curSeg = targetSeg;
          segStartT = G.T;
          G.end.seg = curSeg;
        }

        // ---- 第 1 段：铅笔虚线连成实线、蹭墙轻颤掉橡皮屑
        if (curSeg === 1) {
          for (const dtile of dashTiles) {
            if (!dtile.inked && Math.abs(me.p.z - dtile.z) < 1.35) {
              dtile.inked = true;
              noise(2400, .08, .05, 'bandpass', 3600);
            }
            if (dtile.inked && dtile.fill < 1) {
              dtile.fill = Math.min(1, dtile.fill + dt * 2.8);
              dtile.mat.opacity = lerp(.28, .88, dtile.fill);
              for (const b of dtile.bars) b.scale.z = lerp(1, 1.38, dtile.fill);
            }
          }
          if (!eb2Said && (me.p.z < -10.0 || G.T - segStartT > 13)) { eb2Said = true; qTalk('eb2', .3); }

          for (const wp of wallPanels) {
            if (Math.abs(me.p.z - wp.z) < wp.halfD && Math.abs(me.p.x - wp.x) < .84 && G.T - wp.lastHit > .85) {
              wp.lastHit = G.T;
              wp.shakeT = .55;
              FX.tick && FX.tick();
              spawnCrumbs(wp.x, 1.3 + R() * 1.1, me.p.z, -wp.side, 6);
            }
            if (wp.shakeT > 0) {
              wp.shakeT = Math.max(0, wp.shakeT - dt);
              wp.g.rotation.z = Math.sin(G.T * 42) * .048 * (wp.shakeT / .55);
            } else {
              wp.g.rotation.z = Math.sin(G.T * 1.2 + wp.z) * .004;
            }
          }
          signCorridor1.mesh.position.y = 4.15 + Math.sin(G.T * 1.1) * .12;
          signCorridor2.mesh.position.y = 4.65 + Math.cos(G.T * .9) * .14;

          if (!seg1Open && eb2Said && G.T - segStartT > 30) {
            seg1Open = true;
            FX.pop && FX.pop();
            for (let i = 0; i < seg1Curtain.length; i++) {
              const sc = seg1Curtain[i];
              tween(.55 + i * .08, k => { sc.m.scale.x = Math.max(.01, 1 - k); }, ease, () => { sc.m.visible = false; });
            }
          }
          if (seg1Open && stillTimer > 10 && me.p.z > -42.2) {
            me.p.z -= 2.55 * dt;
            me.p.x = lerp(me.p.x, 0, dt * 1.5);
          }
        }

        // 橡皮灰屑物理
        for (const cr of crumbs) {
          if (cr.dead) continue;
          cr.vy -= 11 * dt;
          cr.m.position.x += cr.vx * dt;
          cr.m.position.y += cr.vy * dt;
          cr.m.position.z += cr.vz * dt;
          if (cr.m.position.y <= .016) { cr.m.position.y = .016; cr.dead = true; }
        }

        // ---- 第 2 段：试写角废纸团、私心踢纸条、半画椭圆镜框
        if (curSeg === 2) {
          if (!eb3Said) { eb3Said = true; qTalk('eb3', .3); }
          if (!eb4Said && (me.p.z < -52.5 || G.T - segStartT > 14)) { eb4Said = true; qTalk('eb4', .3); }

          if (!secretKicked && (me.p.z < -54.5 || G.T - segStartT > 20)) {
            secretKicked = true;
            FX.tick && FX.tick();
            secretBall.vx = -.85;
            secretBall.vz = -3.1;
            secretBall.vy = 1.15;
          }

          for (const pb of paperBalls) {
            pb.vy -= 12 * dt;
            pb.x += pb.vx * dt; pb.y += pb.vy * dt; pb.z += pb.vz * dt;
            pb.vx *= Math.exp(-3.5 * dt); pb.vz *= Math.exp(-3.5 * dt);
            if (pb.y < .19) { pb.y = .19; pb.vy = 0; }
            pb.g.position.set(pb.x, pb.y, pb.z);

            const dx = pb.x - me.p.x, dz = pb.z - me.p.z, d = Math.hypot(dx, dz);
            if (d < .68 && G.T - pb.kickT > .4) {
              if (!pb.opened) ballsKicked++;
              const nx = d > .01 ? dx / d : 0, nz = d > .01 ? dz / d : -1;
              pb.open(nx * 2.4, nz * 2.4);
              if (pb.hiddenNote && !secretRevealed) {
                secretRevealed = true;
                qTalk('eb5', .3);
              }
            }
            if (pb.opened && pb.openT < 1) {
              pb.openT = Math.min(1, pb.openT + dt * 4.5);
              pb.card.scale.setScalar(backEase(pb.openT));
            }
            if (pb.opened) {
              pb.card.lookAt(me.p.x, pb.card.getWorldPosition(_p4).y, me.p.z);
            }
          }

          if (!secretRevealed && G.T - segStartT > 34) {
            secretRevealed = true;
            secretBall.open(.6, .9);
            qTalk('eb5', .3);
          }

          if (!mirrorBarsCleared && ((G.T - segStartT > 45 && (ballsKicked >= 3 || secretRevealed)) || G.T - segStartT > 50)) {
            mirrorBarsCleared = true;
            FX.pop && FX.pop();
            for (const mb of mirrorSketchBars) {
              tween(.7, k => {
                mb.m.position.x = mb.x0 + (mb.x0 >= 0 ? 1 : -1) * 2.2 * ease(k);
                mb.m.scale.x = Math.max(.02, 1 - k);
              }, ease, () => { mb.m.visible = false; });
            }
          }

          if (mirrorBarsCleared && stillTimer > 10 && me.p.z > -63.4) {
            me.p.z -= 2.35 * dt;
            me.p.x = lerp(me.p.x, 0, dt * 1.8);
          }
        }

        // ---- 第 3 段：巨大标点浮桥 + 方格纸海透墨
        if (curSeg === 3) {
          if (!eb6Said && (me.p.z < -63.2 || G.T - segStartT > 1.5)) { eb6Said = true; qTalk('eb6', .3); }
          for (const pb of punctBlocks) {
            const onThis = Math.abs(me.p.x - pb.x) < pb.hw + .28 && Math.abs(me.p.z - pb.z) < pb.hd + .28 && Math.abs(me.p.y - (pb.y + .22)) < .34;
            const wantY = pb.y0 + Math.sin(G.T * 1.6 + pb.ph) * .06 - (onThis ? .18 : 0);
            pb.vy += (wantY - pb.y) * 26 * dt;
            pb.vy *= Math.exp(-5.2 * dt);
            pb.y += pb.vy * dt;
            pb.g.position.y = pb.y;
            if (onThis && !pb.stepped) {
              pb.stepped = true;
              FX.tick && FX.tick();
            }
          }
          // 失足防卡死：温软上升气流托回浮桥，连摔几次则前送一格
          if (me.p.y < -1.1) {
            seg3Falls++;
            let bestIdx = 0, bd = 1e9;
            for (let i = 0; i < punctBlocks.length; i++) {
              const pb = punctBlocks[i];
              const d = Math.hypot(pb.x - me.p.x, pb.z - me.p.z);
              if (d < bd) { bd = d; bestIdx = i; }
            }
            if (seg3Falls >= 3) {
              if (bestIdx < punctBlocks.length - 1) {
                const nxt = punctBlocks[bestIdx + 1];
                me.p.set(nxt.x, nxt.y + .62, nxt.z);
              } else {
                const lastPb = punctBlocks[punctBlocks.length - 1];
                me.p.set(0, .5, lastPb.z - 4.2);
              }
            } else {
              const best = punctBlocks[bestIdx];
              me.p.set(best.x, best.y + .62, best.z);
            }
            me.v.set(0, 1.8, 0);
            FX.rise && FX.rise();
          }

          for (const ic of inkCells) {
            if (!ic.lit && Math.hypot(me.p.x - ic.x, me.p.z - ic.z) < 2.3) {
              ic.lit = true;
              noise(1900, .14, .06, 'bandpass', 2800);
              if (!eb7Said) { eb7Said = true; qTalk('eb7', .3); }
            }
            if (ic.lit && ic.alpha < 1) {
              ic.alpha = Math.min(1, ic.alpha + dt * 1.6);
              ic.padMat.opacity = lerp(.10, .28, ic.alpha);
              ic.lblMat.opacity = ic.alpha;
            }
          }
          if (!eb7Said && G.T - segStartT > 24) { eb7Said = true; qTalk('eb7', .3); }

          // 挂机不动超过 12 秒，纸风自动托起滑过标点裂谷并送往第 4 段稿台
          const late3 = G.T - segStartT > 40;
          if (late3) carry3 = true; else if (hSp > 1.2) carry3 = false;
          else if (stillTimer > 12) carry3 = true;
          if (carry3 && me.p.z > -113.0) {
            me.p.z -= 2.4 * dt;
            me.p.x = lerp(me.p.x, 0, dt * 1.6);
          }
        }

        // ---- 第 4 段：未落墨的巨型稿台 & 抉择
        if (curSeg === 4) {
          if (hSp > 1.2) carry3 = false;
          if (carry3 && choice === 'none' && me.p.z > -115.5) me.p.z -= 2.2 * dt;
          if (choice !== 'none' && stillTimer > 4.5 && me.p.z > -138.0) {
            // 已经做出选择后如果停在原处不往前走，柔和送往第 5 段分支区域
            me.p.z -= 2.35 * dt;
            me.p.x = lerp(me.p.x, choice === 'idle' ? 3.2 : 0, dt * 1.6);
          }
        }

        if (curSeg === 4 && choice === 'none') {
          if (!eb8Said) { eb8Said = true; qTalk('eb8', .3); }
          glowSquareMat.opacity = .26 + Math.sin(G.T * 3.0) * .10;

          const dPencil = Math.hypot(me.p.x - PENCIL_X, me.p.z - PENCIL_Z);
          const dEraser = Math.hypot(me.p.x - ERASER_X, me.p.z - ERASER_Z);
          if (!seg4NearTipSaid && Math.abs(me.p.x) > 1.35 && (dPencil < 3.6 || dEraser < 3.6)) {
            seg4NearTipSaid = true;
            talkQ.length = 0;
            lastSpeechEndT = G.T;
            qTalk('eb9', .3);
          }

          // 顺从：站进发光的“莱特”格 1.15 秒
          const dName = Math.hypot(me.p.x - NAME_X, me.p.z - NAME_Z);
          if (dName < 1.25) {
            nameStandProg = Math.min(1, nameStandProg + dt / 1.15);
            chargeRing.scale.setScalar(.2 + nameStandProg * .85);
            if (nameStandProg >= 1) triggerObey();
          } else {
            nameStandProg = Math.max(0, nameStandProg - dt * 1.5);
            chargeRing.scale.setScalar(Math.max(.01, nameStandProg));
          }

          // 说“不”A：走近推倒巨型木头铅笔（带微沉阻力手感，给 eb9 央求留出呼吸）
          if (dPencil < 1.12 && moving) {
            pushPencilProg = Math.min(1, pushPencilProg + dt / .95);
            pencilPivot.rotation.z = pushPencilProg * .32;
            if (pushPencilProg >= 1) triggerNo('pencil');
          } else {
            pushPencilProg = Math.max(0, pushPencilProg - dt * 1.2);
            if (!pencilToppled) pencilPivot.rotation.z = pushPencilProg * .32;
          }

          // 说“不”B：推动微斜的大白橡皮擦去“从前有个人”（兼顾初始与滑移位置防脱手）
          const dErNow = Math.hypot(me.p.x - eraserG.position.x, me.p.z - eraserG.position.z);
          const dErOrig = Math.hypot(me.p.x - ERASER_X, me.p.z - ERASER_Z);
          if ((dErNow < 1.55 || dErOrig < 1.55) && moving) {
            pushEraserProg = Math.min(1, pushEraserProg + dt / .85);
            eraserG.position.x = lerp(ERASER_X, .35, pushEraserProg);
            eraserG.position.z = lerp(ERASER_Z, -118.8, pushEraserProg);
            if (pushEraserProg >= 1) triggerNo('eraser');
          }

          // 不动手挂机：18 秒焦急自写 -> 35 秒铅笔咔嚓折断（兜底 58 秒哪怕原地打转也不卡死）
          if (stillTimer > 0 && me.p.z < -113.5) {
            seg4IdleT += dt;
            if (seg4IdleT > 18.0 && !said.eb18) qTalk('eb18', .3);
            if (seg4IdleT > 35.0 && (!(busy() || talkBusyLocal) || seg4IdleT > 44)) triggerIdle(); // lets him finish the sentence
          } else if (moving && dName > 1.5) {
            seg4IdleT = Math.max(0, seg4IdleT - dt * .4);
          }
          if (choice === 'none' && G.T - segStartT > 44 && !said.eb18) qTalk('eb18', .3);
          if (choice === 'none' && G.T - segStartT > 58 && (!(busy() || talkBusyLocal) || G.T - segStartT > 67)) triggerIdle();
        }

        // ---- 第 5 & 6 段动态世界演化
        if (curSeg >= 5) {
          if (choice === 'no') {
            for (let i = 0; i < FLOAT_PUNCT_N; i++) {
              const q = floatPunctData[i];
              q.y += q.vy * dt;
              if (q.y > 12.2) q.y = .6;
              _p4.set(q.x + Math.sin(G.T * .4 + q.ph) * .35, q.y, q.z);
              _q4.setFromEuler(_e4.set(G.T * .2 + q.ph, G.T * .15, q.ph));
              _s4.set(q.sx, q.sy, q.sz);
              _m4.compose(_p4, _q4, _s4);
              floatPunctMesh.setMatrixAt(i, _m4);
            }
            floatPunctMesh.instanceMatrix.needsUpdate = true;

            // 推推躺平的大铅笔
            const dFP = Math.hypot(me.p.x - fpState.x, me.p.z - fpState.z);
            if (dFP < 1.35 && moving) {
              fpState.vx += (fpState.x - me.p.x) * 2.2 * dt;
              fpState.vz += (fpState.z - me.p.z) * 2.2 * dt;
            }
            fpState.x += fpState.vx * dt;
            fpState.z += fpState.vz * dt;
            fpState.vx *= Math.exp(-2.8 * dt);
            fpState.vz *= Math.exp(-2.8 * dt);
            fallenPencil.position.set(fpState.x, .24, fpState.z);
            fallenPencil.rotation.x += Math.hypot(fpState.vx, fpState.vz) * dt * 2.2;

            // 踩上大白橡皮滑行一段
            const onSlideEr = Math.abs(me.p.x - erSlide.x) < .82 && Math.abs(me.p.z - erSlide.z) < 1.15 && me.p.y > .42 && me.p.y < .78;
            if (onSlideEr) {
              if (!erSlide.riding) {
                erSlide.riding = true;
                const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
                erSlide.vx = fx * 3.6;
                erSlide.vz = fz * 3.6;
                noise(1800, .18, .06, 'bandpass', 900);
                spawnCrumbs(erSlide.x, .25, erSlide.z, -fx, 4);
              }
              me.p.x += erSlide.vx * dt;
              me.p.z += erSlide.vz * dt;
            } else {
              erSlide.riding = false;
            }
            erSlide.x += erSlide.vx * dt;
            erSlide.z += erSlide.vz * dt;
            erSlide.vx *= Math.exp(-1.5 * dt);
            erSlide.vz *= Math.exp(-1.5 * dt);
            slideEraserG.position.set(erSlide.x, .26, erSlide.z);

            // 干净白纸留下零星墨水脚印
            if (Math.hypot(me.p.x - lastFootPos.x, me.p.z - lastFootPos.z) > .98 && !me.air && !onSlideEr) {
              lastFootPos.copy(me.p);
              addFootprint(me.p.x, me.p.z, me.yaw);
            }
            if (curSeg === 5 && stillTimer > 12 && me.p.z > -159) {
              me.p.z -= 1.85 * dt;
            }
          }

          if (choice === 'obey') {
            if (!obeyDoorOpened && me.p.z < -165.0 && Math.abs(me.p.x) < 2.0) {
              obeyDoorOpened = true;
              if (obeyDoor.open) obeyDoor.open(1.85, 1.0);
            }
            if (obeyDoorOpened && !ch42Triggered && me.p.z < -169.8) {
              ch42Triggered = true;
              qTalk('eb17', .35);
            }
            // 顺从路线若一直不动，实木走廊温和送向红门，绝不卡死
            if (curSeg === 5 && stillTimer > 10 && me.p.z > -170.5) {
              me.p.z -= 2.4 * dt;
              me.p.x = lerp(me.p.x, 0, dt * 2.5);
            }
          }

          if (choice === 'idle') {
            if (curSeg === 5 && me.p.z > -150) {
              me.p.z -= 1.65 * dt;
            }
          }
        }

        // ---- 第 6 段收束：说“不”先故意安静 6 秒 -> 角落钢印水印 -> 自由走 20 秒 -> 变白 -> home(0)
        if (curSeg === 6) {
          if (choice === 'no' && !seg6SilenceDone) {
            seg6SilenceDone = true;
            hush();
            talkQ.length = 0;
            hum(.005);
            silentHoldUntil = G.T + 6.1; // 精准 6 秒故意安静留白（防止补句抢在 eb14 前）
            run(function* () {
              yield 5.85;
              if (!alive || G.stage !== 'end_b' || X.W !== myW) return;
              hum(.02);
              lastSpeechEndT = G.T;
              silentHoldUntil = -1;
              qTalk('eb14', .35);
              qTalk('eb15', .40);
              watermarkG.position.set(clamp(me.p.x + 2.8, -30, 30), .024, clamp(me.p.z - 4.2, -190, -142));
              watermarkG.visible = true;
              tween(1.8, k => { wmLbl.mat.opacity = lerp(0, .78, ease(k)); });
              qTalk('eb20', .40);
              seg6FinalStarted = true;
              seg6FreeWalkStart = G.T;
            });
          } else if (choice !== 'no' && !seg6FinalStarted) {
            seg6FinalStarted = true;
            if (choice === 'obey' && !ch42Triggered) {
              ch42Triggered = true;
              qTalk('eb17', .35);
            }
            watermarkG.visible = true;
            watermarkG.position.set(choice === 'obey' ? 2.1 : 3.2, .024, choice === 'obey' ? -177 : -156);
            tween(1.5, k => { wmLbl.mat.opacity = lerp(0, .75, ease(k)); });
            qTalk('eb20', .40);
            seg6FreeWalkStart = G.T;
          }

          if (seg6FinalStarted && seg6FreeWalkStart > 0 && G.T - seg6FreeWalkStart >= 20.0) {
            break;
          }
        }

        // ---- 严守 8 秒台词保底（每句优先只说一次、不打断主线，严格避开故意安静 6 秒期间）
        if (G.T >= silentHoldUntil && !busy() && !talkBusyLocal && !talkQ.length && G.T - lastSpeechEndT > 5.2) {
          const effSeg = (curSeg === 4 && choice !== 'none') ? 5 : curSeg;
          const pool = (effSeg >= 5 && fillerBySeg[effSeg])
            ? (fillerBySeg[effSeg][choice] || fillerBySeg[effSeg].no || [])
            : (fillerBySeg[effSeg] || []);
          let picked = null;
          for (let i = 0; i < pool.length; i++) {
            const cand = pool[i];
            if (!said[cand]) { picked = cand; break; }
          }
          if (picked) {
            qTalk(picked, .3);
          } // never the same line twice
        }
      }

      if (!alive || G.stage !== 'end_b' || X.W !== myW) return;

      // ---- 10. 慢慢变白，然后 yield* K.home(0)
      me.on = false;
      const waitVoiceT = G.T;
      while (alive && G.stage === 'end_b' && X.W === myW && (busy() || talkQ.length) && G.T - waitVoiceT < 4.5) {
        yield 0;
      }
      yield fade(1, 2.8, '#ffffff');
      cleanup();
      yield* home(0);
    } finally {
      cleanup();
    }
  }

  return { run: play, when: () => true };
};

/*
===============================================================================
三种走法各怎么操作：
1. 顺从（'obey'，陪他写出来）：
   - 沿第 1 段铅笔虚线走廊往前走 -> 第 2 段踢开/点开废纸团并穿过半画椭圆镜框 -> 第 3 段踩着
     7 块立体标点浮桥跨越纸缝、走过透墨方格纸海并迈上第 4 段巨型稿台。
   - 站进稿台正中央亮着微光的“莱特 (Wright)”墨水格停留约 1.15 秒（或电脑准星左键/按 E、
     手机直接点一下“莱特”格），地板与墙壁会随墨水长出，沿红毯走进第 5–6 段崭新红门看见
     “第四十二章”循环与纸角钢印水印，自由漫步 20 秒后慢慢变白回到主走廊。
2. 说“不”（'no'，把东西还回去，不让他写）：
   - 全程不出现任何按钮与提示文字。到第 4 段巨型稿台后绕开发光的“莱特”格，任选其一：
     a) 走去顶住 3.2 米高六棱柱木头铅笔持续推约 0.95 秒（或电脑点击/按 E、手机直接点铅笔）推倒；
     b) 走去推动微斜的大白橡皮约 0.85 秒（或电脑/手机直接点橡皮）把“从前有个人”擦成纯白。
   - 四周草稿框线无声消融，进入第 5 段干净无边空地（可推滚倒下的大铅笔、踩上大白橡皮滑行、
     在白纸上踩出零星墨脚印，伴随 180 枚飘散标点），第 6 段经历 6 秒故意留白与角落水印后
     自由漫步 20 秒再慢慢变白回到主走廊。
3. 不动手挂机（'idle'，让他自己涂改断笔）：
   - 全程放手不动即可（第 1–3 段草稿通道敞开后，滞留超时会有轻柔纸风托送过缝进入下段）；
   - 到第 4 段稿台站着不动满 18 秒触发焦急自写（eb18），满 35 秒铅笔从中断成两截掉在纸上
     （eb19），进入半涂半改、仍留半圈边界框线的第 5–6 段收尾，同样自由漫步 20 秒后慢慢变白。

我没把握的地方：
1. “全长 4 到 6 分钟”与“任何玩法下超过 8 秒没人说话都算错”同时满足的衔接台词：
   ends2.txt B 部分的原始编号为 eb1–eb20（单条分支实际触发约 15 句，纯朗读总长约 80–95 秒），
   若完全不补句，在 4–6 分钟里必然出现超过 8 秒的静默。因此在不改动任何外部文件的前提下，
   在 X.L 兜底表里补充了 eb1b..eb32 这批同声线草稿碎念（严格控制每半句 <=10 词，只在非留白
   静默达到 5.2 秒时补位）；若项目后续配音文件 VO 只录了 eb1–eb20，这批补充句会走字幕或 TTS。
2. 8Hz 动态铅笔微颤（Line Boil）在超低端旧手机上的矩阵更新开销：
   当前 pencilInst 约含 650–850 个实例，每 0.125 秒（8Hz）写一次 instanceMatrix，且在第 5–6 段
   消融后完全停止更新；在中高端手机和电脑上完全 60 帧，但如果遇到极老的低端移动 GPU，
   把 boilAcc >= 0.125 调大到 0.18 或仅在 curSeg <= 2 更新会更省电。
3. 移动端“点一下就是互动”与 game.js 原生触屏跳跃的边界：
   捕获阶段监听对纸团、铅笔、橡皮、名字格、红门做了 3D 射线 + 约 58px 屏幕投影容错拾取，
   命中时阻止事件冒泡避免误跳；但若玩家想在第 2/4 段紧贴这些互动体原地起跳且点到其 58px 范围内，
   会优先触发互动而非起跳，点周围空白纸面即可正常跳跃。
===============================================================================
*/

// 结局 C《不准时》（end_c｜味道：好看）
// 接口：window.PLAY_end_c = K => ({ run: function* () {...}, when: L => true })
window.PLAY_end_c = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, home, tile, X } = K || {};
  const V3 = T3 ? T3.Vector3 : null;
  const V2 = T3 ? T3.Vector2 : null;
  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const sm = (x, a, b) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const ease = x => x * x * (3 - 2 * x);

  // 安全包装 K / X 中可能缺失的可选能力（绝不假定未提供的接口）
  const safeTile = (mesh, w, d, e = 2) => {
    if (typeof tile === 'function') return tile(mesh, w, d, e);
    const u = mesh && mesh.geometry && mesh.geometry.attributes && mesh.geometry.attributes.uv;
    if (u) for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / e, u.getY(i) * d / e);
    return mesh;
  };
  const safeNoise = (f, dur, vol, type = 'lowpass', f2) => {
    if (X && typeof X.noise === 'function') X.noise(f, dur, vol, type, f2);
  };
  const safeHum = v => {
    if (X && typeof X.hum === 'function') X.hum(v);
  };
  const safeJump = () => {
    if (X && typeof X.jump === 'function') return !!X.jump();
    const j = G && G.jump_;
    if (G) G.jump_ = 0;
    return !!j;
  };
  const mkCanvasTex = (w, h, fn, rep) => {
    if (X && typeof X.canvasTex === 'function') return X.canvasTex(w, h, fn, rep);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    if (rep) {
      t.wrapS = t.wrapT = T3.RepeatWrapping;
      t.repeat.set(rep[0], rep[1]);
    }
    return t;
  };

  // 台词表（ends2.txt C 部分 ec1..ec20）
  const EC_LINES = {
    ec1:  ['Through the roof, and right on schedule.|Almost. Give or take three metres.', '一头撞穿屋顶，倒是挺准时的。|差不离吧，顶多偏了三米远。'],
    ec2:  ['Mind the odd rattle underfoot.|That\'s just my old clock, still sulking.', '脚底下要是跟着一颤一颤的，别理。|是我那只破节拍器，还在那儿赌气呢。'],
    ec3:  ['Look down if you dare.|The corridor looks rather small from up here.', '有胆子往下瞟一眼看看。|那条走廊从这儿瞧着，真跟火柴盒似的。'],
    ec4:  ['Wait, don\'t outrun the ladder!|That white string is a safety rail!', '等等，别跑得比梯子还快！|那根白线是我给你拉的防滑栏杆！'],
    ec5:  ['Right, a spider\'s web then. Never mind.|Could you slow down slightly?', '行吧，算蜘蛛丝，不提了。|你到底能不能稍微走慢半拍？'],
    ec6:  ['Even the little moon climbed up here.|Nobody gave it permission to leave the hall.', '连那颗小月球也跟着飘上来了。|我可没准它擅自离开走廊啊。'],
    ec7:  ['Wait a moment. Let me check the next page.|…Ah.', '慢着，等我翻一翻下一页。|……啊。'],
    ec8:  ['Strictly speaking, the notes stop at the ceiling.|Nothing to worry about. I brought spare bricks.', '严格说来，我的草稿只写到天花板那儿。|别慌，我随身还带了几块备用砖。'],
    ec9:  ['Take the warm bridge back down, Wright.|Five seconds, and we finish properly.', '顺着这座暖光桥走回去，莱特。|五秒钟，咱们就能体体面面收尾了。'],
    ec10: ['Don\'t you step near that black drop!|There isn\'t a single floorboard written there!', '千万别往那道黑窟窿边上凑！|那外头我连半块木板都没写啊！'],
    ec11: ['You jumped! You actually kicked the bridge loose!|Don\'t expect me to catch you now!', '你真跳了！还一脚把桥给踢散了！|摔下去了可别指望我伸手接你！'],
    ec12: ['Freezing up there, isn\'t it? Good!|Dreadful forecast tonight. Zero atmosphere.', '上头冷得够呛吧？活该！|今晚天象糟糕透顶，连半点空气都没有。'],
    ec13: ['I was trying to keep you safe!|Some people simply can\'t bear a tidy finish.', '我还不是怕你摔着才搭的桥！|有些人，就是见不得一个稳当收场。'],
    ec14: ['…I have no idea what comes next.|None at all. That\'s a first.', '……我是真不知道下文该怎么接了。|半个字也没了。头一回碰上这种事。'],
    ec15: ['Look at the blue marble hanging over there.|Wait, is my corridor inside that?', '瞧那边挂着的那颗蓝珠子。|等等，我那条走廊就在那里面头吗？'],
    ec16: ['What\'s over the ridge, then?|Walk on, I\'ll take notes from behind.', '那道山脊后头还有什么东西？|你往前走吧，我在后头跟着记笔记。'],
    ec17: ['Good boy. Straight onto the nice dry bridge.|Nothing beats a punctual ending.', '真听话，一步踩上干爽体面的桥了。|天底下什么都比不过准时收工。'],
    ec18: ['Standing still on a cloud? Very poetic.|Mind the breeze doesn\'t blow you off.', '站在云端一动不动？倒挺有诗意。|留神别让这股高空风给吹歪了。'],
    ec19: ['Well, the wind settled it for both of us.|At least my bridge is still standing there.', '行，这阵风替咱俩一块拿了主意。|好在我那座桥还好好立在半空呢。'],
    ec20: ['There\'s a green signpost stuck in that crater.|Half buried. Says “North to…” and stops.', '前面那个坑里斜插着块绿路牌。|埋了一半，只露着“此路向北，直通……”'],

    // 《不准时》专属补句（按六段与三路走法情绪贴合，绝不借用他处旧句）
    ec1b: ['That hole in the roof is a skylight now.|Never mind those bare lamp frames sticking out.', '屋顶撞开那道口子，正好当个天窗。|两边露出来的灯箱铁架，别管它。'],
    ec2b: ['Mind the gap between those white roof slabs.|Those tilted wood signs are meant to lean.', '两块白屋脊中间空着道缝，留神脚下。|前头那两块旧木牌本来就是斜着摆的。'],
    ec2c: ['Not a bad sunset past the clouds, eh?|I painted that orange glow there myself.', '云海外头这片黄昏落日还不赖吧？|那圈橘黄光晕，是我特意画在那儿的。'],
    ec3b: ['That floating desk always had its chair underneath.|Good timber too, holds your boots just fine.', '那张浮着的桌子本来就把椅子倒挂在底下的。|木板结实着呢，踩上去一点不晃。'],
    ec4b: ['Wait, those three gold stars are slipping away!|My voice barely clears the lower clouds now.', '等等，残墙上那三颗金星快溜走了！|我这嗓子喊穿底下那层云都费劲。'],
    ec5b: ['Look down through that cloud gap, that red dot.|That tiny speck is my whole front door.', '顺着云洞往下瞧那粒小红点。|那么一丁点儿，就是我整扇红门啊。'],
    ec6b: ['Half my brass clock rod is stuck in marble.|It never had business flying above the clouds.', '我半截铜摆杆还斜插在这白台上呢。|它本来压根不该飞到云层上头来。'],
    ec6c: ['Those red apples are orbiting the little moon.|Nobody invited them up to this terrace.', '那些红苹果居然绕着小月球打转。|谁请它们一块飘上这座白台的。'],
    ec7b: ['Hold on, those silver steps just lit up!|Stop kicking things, let me check my notes.', '慢着，前头那排银台阶怎么自己亮了！|别乱踢东西，让我先翻翻笔记。'],
    ec7c: ["Don't walk past the white ledge yet!|My notebook feels awfully thin at the back.", '先别迈过那道白台边去！|我手里这本稿子翻到后头，薄得吓人。'],
    ec9b: ["Look how warm those spare bricks glow, Wright.|One short slide and you're back indoors.", '莱特，你看这排备用砖照得多暖和。|顺着滑下去，眨眼就回屋里了。'],
    ec10b: ["Leave that little moon holding the bridge down.|There's only black drop past your toes.", '压住桥头那颗小月球，千万别碰。|你鞋尖前头可全是黑窟窿。'],
    ec12b: ['Look at my bricks drifting into the dark!|Not a single plank left to walk back!', '瞧我那些砖块全飘进黑太空里了！|连块能走回去的木板都没剩！'],
    ec15b: ['Look how high your boots bounce in that dust.|And the blue earth keeps turning right there.', '瞧你靴子在这月灰里一蹦多高。|远处那颗蓝地球还在那儿慢悠悠转着。'],
    ec15c: ['My broken bricks turned into tiny silver specks.|Never guessed a broken bridge would look nice.', '摔散的砖头飘远了倒像一串银星点。|真没想到桥塌了还能这么好看。'],
    ec16b: ["Give that red apple a kick across the dust.|It'll drift halfway across the crater.", '把脚边那颗红苹果往灰里踢一脚吧。|它顺着大坑能飘出去老远。'],
    ec17b: ['Thick curtains drawn, warm lamp over the table.|Not a stray star can peek through now.', '厚窗帘拉得严实，桌上灯也暖烘烘的。|这会儿半颗星星都透不进来了。'],
    ec17c: ["The book is shut flat on the desk.|That red door won't open onto clouds again.", '书已经在桌面上合平了。|这扇红门外头，再不会通到云上去了。'],
    ec19b: ['Soft grey dust in this little crater, alright.|And my warm bridge is still hanging behind you.', '这小浅坑里的灰月尘踩着倒还软和。|我那座暖光桥还在你身后好好挂着呢。'],
    ec19c: ['That green sign sits half buried by the rim.|Stay in the pit if the dust feels nice.', '那块绿路牌半截埋在坑边上。|觉得这坑里避风，就在这儿多待会儿吧。']
  };

  const ensureLines = () => {
    const L = X && X.L;
    if (!L) return;
    for (const k in EC_LINES) {
      if (!L[k]) L[k] = EC_LINES[k];
    }
  };

  const when = () => true;

  function* play() {
    if (!K || !X || !T3 || !G || !me) return;
    ensureLines();
    try {
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    } catch (e) {}
    me.on = false;
    hush();
    const fadeEl = $('#fade');
    const curOp = +(fadeEl && fadeEl.style.opacity || 0);
    if (curOp < .92) yield fade(1, .45, '#2b3248');
    X.clearWorld();
    G.stage = 'end_c';
    G.route = 'end_c';
    run(stage());
  }

  function* stage() {
    ensureLines();
    const worldRef = X.W;
    const W = X.W;
    const L = G.L || (G.L = {});
    const la = G.last;
    const lp = G.loop;

    G.stage = 'end_c';
    G.route = 'end_c';
    G.last = la;
    G.loop = lp;
    X.H = { solid: false, walls: [], Ln: 44 };

    const stageStartT = G.T;
    let curSeg = 1;
    let choice = '';
    G.end = { seg: 1, choice: '', t: 0 };

    // 初始站在屋顶天窗豁口前沿，面向黄昏云海与远方月亮
    const ROOF_Y = 4.74;
    me.p.set(0, ROOF_Y, 3.8);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = .05;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 4.6;
    me.jv = 5.0;
    me.look = null;
    me.on = false;

    // 资源追踪：全部场景对象统一挂入 rootG，外部清场或退场时一键拆净（绝不碰 K.M 共享材质）
    const rootG = new T3.Group();
    W.add(rootG);
    const sharedMats = new Set(M ? Object.values(M) : []);
    const ownMats = [];
    const ownGeos = [];
    const ownTexs = [];
    const localHits = [];
    const mkMat = m => { ownMats.push(m); return m; };
    const mkGeo = g => { ownGeos.push(g); return g; };
    const mkTex = t => { ownTexs.push(t); return t; };
    const addObj = (o, p = rootG) => { p.add(o); return o; };
    const addHit = (o, r, click, over) => {
      const h = { o, r, click, over };
      localHits.push(h);
      if (typeof K.hit === 'function') K.hit(o, r, click);
      else if (X && typeof X.hit === 'function') X.hit(o, r, click);
      return h;
    };
    const dropHit = o => {
      if (X && typeof X.unhit === 'function') X.unhit(o);
      for (let i = localHits.length - 1; i >= 0; i--) {
        if (localHits[i].o === o) localHits.splice(i, 1);
      }
    };

    // ---- 1. 程序化质感纹理（非塑料感 PBR：高粗糙度 + 细粒度纹理）
    const texRoofPlaster = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#ddd7ca';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        g.fillStyle = R() < .5 ? 'rgba(90,82,72,.08)' : 'rgba(255,252,245,.16)';
        g.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 5);
      }
      g.strokeStyle = 'rgba(110,104,95,.34)';
      g.lineWidth = 2.5;
      g.strokeRect(2, 2, w - 4, h - 4);
      g.strokeStyle = 'rgba(110,104,95,.22)';
      g.beginPath();
      g.moveTo(w / 2, 0);
      g.lineTo(w / 2, h);
      g.moveTo(0, h / 2);
      g.lineTo(w, h / 2);
      g.stroke();
    }, [1, 1]));
    texRoofPlaster.wrapS = texRoofPlaster.wrapT = T3.RepeatWrapping;

    const texMarbleDeck = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#e8e5dc';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = R() < .5 ? 'rgba(165,160,152,.13)' : 'rgba(255,255,252,.22)';
        const x = R() * w, y = R() * h, r = 1 + R() * 4;
        g.beginPath();
        g.arc(x, y, r, 0, 6.28);
        g.fill();
      }
      g.strokeStyle = 'rgba(140,136,128,.24)';
      g.lineWidth = 2;
      for (let r = 64; r <= 240; r += 64) {
        g.beginPath();
        g.arc(w / 2, h / 2, r, 0, 6.28);
        g.stroke();
      }
    }, [1, 1]));
    texMarbleDeck.wrapS = texMarbleDeck.wrapT = T3.RepeatWrapping;

    const texLunarDust = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#8b8f98';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2800; i++) {
        g.fillStyle = R() < .52 ? 'rgba(54,58,66,.22)' : 'rgba(218,224,234,.18)';
        g.fillRect(R() * w, R() * h, 1.5 + R() * 3.5, 1.5 + R() * 3.5);
      }
      for (let i = 0; i < 36; i++) {
        const cx = R() * w, cy = R() * h, cr = 4 + R() * 14;
        g.strokeStyle = 'rgba(210,214,224,.16)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(cx, cy, cr, 0, 6.28);
        g.stroke();
      }
    }, [1, 1]));
    texLunarDust.wrapS = texLunarDust.wrapT = T3.RepeatWrapping;

    const texEarth = mkTex(mkCanvasTex(1024, 512, (g, w, h) => {
      const oc = g.createLinearGradient(0, 0, 0, h);
      oc.addColorStop(0, '#4d7798');
      oc.addColorStop(.14, '#1b4b75');
      oc.addColorStop(.5, '#17426b');
      oc.addColorStop(.86, '#1b4b75');
      oc.addColorStop(1, '#587d9a');
      g.fillStyle = oc;
      g.fillRect(0, 0, w, h);
      // 大陆轮廓（多层软笔触）
      const landCols = ['#627f54', '#7a8a59', '#948862', '#4c6d48'];
      for (let i = 0; i < 28; i++) {
        const x = R() * w, y = 75 + R() * (h - 150);
        g.fillStyle = landCols[i % landCols.length];
        for (let k = 0; k < 18; k++) {
          g.beginPath();
          g.ellipse(x + (R() - .5) * 120, y + (R() - .5) * 55, 8 + R() * 28, 6 + R() * 18, R() * 3, 0, 6.28);
          g.fill();
        }
      }
      // 南北极冰冠
      g.fillStyle = 'rgba(235,244,252,.82)';
      g.fillRect(0, 0, w, 26);
      g.fillRect(0, h - 26, w, 26);
      // 大气涡旋云带
      for (let i = 0; i < 190; i++) {
        g.fillStyle = `rgba(244,249,255,${.22 + R() * .48})`;
        g.beginPath();
        g.ellipse(R() * w, R() * h, 14 + R() * 68, 2 + R() * 7, (R() - .5) * .35, 0, 6.28);
        g.fill();
      }
    }));

    const texEarthCloud = mkTex(mkCanvasTex(512, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        g.fillStyle = `rgba(255,255,255,${.12 + R() * .32})`;
        g.beginPath();
        g.ellipse(R() * w, R() * h, 10 + R() * 44, 2 + R() * 5, (R() - .5) * .28, 0, 6.28);
        g.fill();
      }
    }));

    const texWood = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#7b634b';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        g.fillStyle = R() < .5 ? 'rgba(46,32,20,.14)' : 'rgba(154,126,95,.12)';
        g.fillRect(0, y, w, 4 + R() * 4);
      }
    }, [1, 1]));
    texWood.wrapS = texWood.wrapT = T3.RepeatWrapping;

    const texCottageWall = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#dfd6c5';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        g.fillStyle = R() < .5 ? 'rgba(110,98,82,.07)' : 'rgba(255,250,242,.12)';
        g.fillRect(R() * w, R() * h, 2, 2 + R() * 3);
      }
    }, [2, 2]));
    texCottageWall.wrapS = texCottageWall.wrapT = T3.RepeatWrapping;

    // ---- 2. 材质库（全部追踪进 ownMats）
    const matRoof = mkMat(new T3.MeshStandardMaterial({ map: texRoofPlaster, roughness: .86, metalness: .02 }));
    const matRib = mkMat(new T3.MeshStandardMaterial({ color: 0x8f8a81, roughness: .78, metalness: .12 }));
    const matLampBone = mkMat(new T3.MeshStandardMaterial({ color: 0x5c5b57, roughness: .74, metalness: .18 }));
    const matSkylightGlow = mkMat(new T3.MeshBasicMaterial({ color: 0xffe4ad, transparent: true, opacity: .75, side: T3.DoubleSide }));
    const matWood = mkMat(new T3.MeshStandardMaterial({ map: texWood, roughness: .88 }));
    const matMarble = mkMat(new T3.MeshStandardMaterial({ map: texMarbleDeck, roughness: .76, metalness: .04 }));
    const matMoonTerrain = mkMat(new T3.MeshStandardMaterial({ map: texLunarDust, roughness: .96, metalness: .0 }));
    const matMoonPebble = mkMat(new T3.MeshStandardMaterial({ color: 0x6f747e, roughness: .94 }));
    const matBrass = mkMat(new T3.MeshStandardMaterial({ color: 0xc89549, metalness: .74, roughness: .32 }));
    const matApple = mkMat(new T3.MeshStandardMaterial({ color: 0xb3382a, roughness: .42 }));
    const matStem = mkMat(new T3.MeshStandardMaterial({ color: 0x4a3624, roughness: .9 }));
    const matString = mkMat(new T3.MeshBasicMaterial({ color: 0xfefaf0 }));
    const matStarPad = mkMat(new T3.MeshStandardMaterial({
      color: 0xd9e4f5, roughness: .45, emissive: 0x9ab8ec, emissiveIntensity: .38, transparent: true, opacity: .88
    }));
    const matStarPadDim = mkMat(new T3.MeshStandardMaterial({
      color: 0x687791, roughness: .68, emissive: 0x3b4d70, emissiveIntensity: .12, transparent: true, opacity: .45
    }));
    const matBridgeFloor = mkMat(new T3.MeshStandardMaterial({
      map: texRoofPlaster, color: 0xf9ebd2, roughness: .78, emissive: 0xf5b864, emissiveIntensity: .22
    }));
    const matBridgeWall = mkMat(new T3.MeshStandardMaterial({
      color: 0xede3d2, roughness: .85, emissive: 0xd99b48, emissiveIntensity: .12
    }));
    const matWarmGlow = mkMat(new T3.MeshBasicMaterial({ color: 0xffe4a8 }));
    const matCloudLower = mkMat(new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .98, metalness: 0 }));
    const matCloudUpper = mkMat(new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .95, metalness: 0, transparent: true, opacity: .92 }));
    const matFarRidge = mkMat(new T3.MeshStandardMaterial({ color: 0x424a6e, roughness: 1 }));
    const matCurtain = mkMat(new T3.MeshStandardMaterial({ color: 0x5c362e, roughness: .92 }));
    const matCottageWall = mkMat(new T3.MeshStandardMaterial({ map: texCottageWall, roughness: .88 }));
    const matDust = mkMat(new T3.MeshBasicMaterial({ color: 0xeaf1ff, transparent: true, opacity: .65, depthWrite: false }));

    // 唯一额外非阴影点光源（阴影光源只留 game.js 自带的 sun）
    const warmPoint = new T3.PointLight(0xffcf82, 0, 28, 1.35);
    warmPoint.castShadow = false;
    addObj(warmPoint);

    // ---- 3. 渐变穹顶天幕（黄昏金橙 -> 暮紫 -> 群青 -> 深空黑）+ 1800 颗星点
    const skyGeo = mkGeo(new T3.SphereGeometry(480, 36, 22));
    const skyPos = skyGeo.attributes.position;
    const skyColAttr = new T3.BufferAttribute(new Float32Array(skyPos.count * 3), 3);
    skyGeo.setAttribute('color', skyColAttr);
    const skyMat = mkMat(new T3.MeshBasicMaterial({
      vertexColors: true, side: T3.BackSide, fog: false, depthWrite: false
    }));
    const skyDome = new T3.Mesh(skyGeo, skyMat);
    skyDome.frustumCulled = false;
    skyDome.onBeforeRender = () => {
      if (X && X.cam) {
        skyDome.position.copy(X.cam.position);
        skyDome.updateMatrixWorld();
      }
    };
    addObj(skyDome);

    // 黄昏地平线落日圆盘与双层柔光晕（随海拔升高沉入脚下云海，强化黄昏到深空的截屏层次）
    const sunsetG = new T3.Group();
    const sunDiscMat = mkMat(new T3.MeshBasicMaterial({ color: 0xffdfaa, transparent: true, opacity: .94, fog: false, depthWrite: false }));
    const sunHalo1Mat = mkMat(new T3.MeshBasicMaterial({ color: 0xffa65e, transparent: true, opacity: .34, fog: false, depthWrite: false }));
    const sunHalo2Mat = mkMat(new T3.MeshBasicMaterial({ color: 0xe87a58, transparent: true, opacity: .14, fog: false, depthWrite: false }));
    const sunDisc = new T3.Mesh(mkGeo(new T3.CircleGeometry(14, 36)), sunDiscMat);
    const sunHalo1 = new T3.Mesh(mkGeo(new T3.CircleGeometry(30, 36)), sunHalo1Mat);
    const sunHalo2 = new T3.Mesh(mkGeo(new T3.CircleGeometry(56, 36)), sunHalo2Mat);
    sunHalo1.position.z = -.3;
    sunHalo2.position.z = -.6;
    sunsetG.add(sunDisc, sunHalo1, sunHalo2);
    sunsetG.position.set(-148, 28, -320);
    sunsetG.lookAt(0, 14, -40);
    addObj(sunsetG);

    const cLowA = new T3.Color(), cMidA = new T3.Color(), cTopA = new T3.Color();
    const cUnderA = new T3.Color(), cTmp = new T3.Color();
    const applySkyGradient = (spaceK, inCottage) => {
      if (inCottage) {
        cUnderA.setHex(0x8e7d69);
        cLowA.setHex(0xcabca6);
        cMidA.setHex(0xd8cbb6);
        cTopA.setHex(0xe5dac7);
      } else {
        // spaceK = 0: 暖金黄昏 + 群青天顶 -> 0.5: 暮蓝平流层 -> 1.0: 深黑太空 + 远方细大气蓝金光晕
        cUnderA.setHex(0x283254).lerp(new T3.Color(0x05070e), sm(spaceK, .2, .95));
        cLowA.setHex(0xf2a866).lerp(new T3.Color(0xd2706b), sm(spaceK, 0, .35)).lerp(new T3.Color(0x1f3668), sm(spaceK, .35, .82)).lerp(new T3.Color(0x070a14), sm(spaceK, .75, 1));
        cMidA.setHex(0x465b91).lerp(new T3.Color(0x13224a), sm(spaceK, 0, .55)).lerp(new T3.Color(0x050811), sm(spaceK, .5, 1));
        cTopA.setHex(0x14224b).lerp(new T3.Color(0x04060d), sm(spaceK, 0, .75));
      }
      for (let i = 0; i < skyPos.count; i++) {
        const ny = skyPos.getY(i) / 480;
        if (ny < 0) {
          cTmp.copy(cLowA).lerp(cUnderA, sm(-ny, 0, .42));
        } else if (ny < .28) {
          cTmp.copy(cLowA).lerp(cMidA, sm(ny, 0, .28));
        } else {
          cTmp.copy(cMidA).lerp(cTopA, sm(ny, .28, .92));
        }
        skyColAttr.setXYZ(i, cTmp.r, cTmp.g, cTmp.b);
      }
      skyColAttr.needsUpdate = true;
    };
    applySkyGradient(0, false);

    // 星空粒子（微带冷暖星色）
    const STAR_N = 1800;
    const starPos = new Float32Array(STAR_N * 3);
    const starCol = new Float32Array(STAR_N * 3);
    for (let i = 0; i < STAR_N; i++) {
      const u = lerp(-.35, 1, R());
      const a = R() * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - u * u));
      starPos.set([r * Math.cos(a) * 440, u * 440, r * Math.sin(a) * 440], i * 3);
      const tint = R();
      if (tint < .22) starCol.set([1.0, .88, .74], i * 3);
      else if (tint < .45) starCol.set([.78, .88, 1.0], i * 3);
      else starCol.set([.98, .98, 1.0], i * 3);
    }
    const starGeo = mkGeo(new T3.BufferGeometry());
    starGeo.setAttribute('position', new T3.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new T3.BufferAttribute(starCol, 3));
    const starMat = mkMat(new T3.PointsMaterial({
      size: 1.85, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .18, fog: false, depthWrite: false
    }));
    const starsObj = new T3.Points(starGeo, starMat);
    starsObj.frustumCulled = false;
    starsObj.onBeforeRender = () => {
      if (X && X.cam) {
        starsObj.position.copy(X.cam.position);
        starsObj.updateMatrixWorld();
      }
    };
    addObj(starsObj);

    // ---- 4. 脚下真正的走廊（y = 0）与屋顶外脊 + InstancedMesh 灯箱骨架 + 暖窗格 + 远近层次云海
    const COR_Z0 = 8.0, COR_Z1 = -38.0;
    const COR_LEN = COR_Z0 - COR_Z1;
    const COR_MID = (COR_Z0 + COR_Z1) / 2;
    const COR_W = 8.8;
    // 走廊本体底座（随攀升缩成火柴棍）
    box(COR_W, 4.4, COR_LEN, M.wall, 0, 2.2, COR_MID, rootG).castShadow = false;
    // 走廊尽头小红门（在上方俯瞰像一粒红豆！）
    const tinyEndDoor = door(1.2, 2.25, null, M.door);
    tinyEndDoor.position.set(0, 0, COR_Z1 - .1);
    addObj(tinyEndDoor);
    // 走廊屋顶白色外脊行走带（分段制造 2 处真实断口供高飘跳跃）
    const roofSlabs = [
      { z0: 6.5, z1: -8.5, w: 3.6, y: ROOF_Y },
      { z0: -11.4, z1: -17.6, w: 3.4, y: ROOF_Y + .18 },
      { z0: -20.4, z1: -26.0, w: 3.4, y: ROOF_Y + .36 }
    ];
    for (const rs of roofSlabs) {
      const len = rs.z0 - rs.z1;
      const m = safeTile(box(rs.w, .24, len, matRoof, 0, rs.y - .12, (rs.z0 + rs.z1) / 2, rootG), rs.w, len, 2);
      m.castShadow = false;
      box(rs.w + .2, .08, len + .04, matRib, 0, rs.y - .26, (rs.z0 + rs.z1) / 2, rootG).castShadow = false;
    }
    // 走廊两侧暖黄窗缝微光（InstancedMesh，高空俯瞰云洞底下火柴棍走廊清晰发光）
    const winCount = 36;
    const winIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.08, .55, 1.35)), matWarmGlow, winCount);
    const dummy = new T3.Object3D();
    let wIdx = 0;
    for (let i = 0; i < 18; i++) {
      const wz = 4.2 - i * 2.3;
      for (const s of [-1, 1]) {
        dummy.position.set(s * (COR_W * .5 + .03), 3.15, wz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        winIM.setMatrixAt(wIdx++, dummy.matrix);
      }
    }
    winIM.frustumCulled = false;
    addObj(winIM);
    // 走廊背后刚撞穿的暖光天窗豁口
    const holeLight = new T3.Mesh(mkGeo(new T3.PlaneGeometry(2.6, 2.8)), matSkylightGlow);
    holeLight.rotation.x = -Math.PI / 2;
    holeLight.position.set(0, ROOF_Y + .03, 5.4);
    addObj(holeLight);

    // InstancedMesh: 走廊屋顶两侧 112 根外露灯箱反面骨架
    const boneCount = 112;
    const boneIM = new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(1.15, .16, .16)), matLampBone, boneCount);
    let bIdx = 0;
    for (let i = 0; i < 28 && bIdx < boneCount; i++) {
      const z = 5.5 - i * 1.55;
      for (const s of [-1, 1]) {
        dummy.position.set(s * 2.55, ROOF_Y - .22, z);
        dummy.rotation.set(0, 0, s * .08);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        boneIM.setMatrixAt(bIdx++, dummy.matrix);
        if (bIdx < boneCount) {
          dummy.position.set(s * 3.10, ROOF_Y - .42, z);
          dummy.rotation.set(0, 0, s * .38);
          dummy.scale.set(.62, .8, .8);
          dummy.updateMatrix();
          boneIM.setMatrixAt(bIdx++, dummy.matrix);
        }
      }
    }
    boneIM.castShadow = true;
    boneIM.frustumCulled = false;
    addObj(boneIM);

    // 第 1 段末尾两块被震斜/承接起跳的旧木牌（读 G.L.mtAfter）
    const mtMode = L.mtAfter || ''; // 'fast' | 'slow' | ''
    const mtPeriod = clamp(L.mtPeriod || 1.25, .65, 2.2);
    const tiltPlanks = [];
    for (let i = 0; i < 2; i++) {
      const g = new T3.Group();
      const pz = -26.2 - i * 2.9;
      const py = ROOF_Y + .55 + i * .85;
      g.position.set(i % 2 ? .55 : -.55, py, pz);
      const boardMesh = safeTile(box(2.3, .14, 2.4, matWood, 0, 0, 0, g), 2.3, 2.4, 2);
      boardMesh.castShadow = true;
      const tag = label([
        [i ? '云顶请留神' : '第四十二章', .42, .38, C.ink, 700],
        [i ? 'MIND THE CLOUDS' : 'CH.42 ROOF', .78, .19, '#5e564c', 600]
      ], 1.5, .48, { bg: '#e6dfd0' });
      tag.rotation.x = -Math.PI / 2;
      tag.position.set(0, .08, 0);
      g.add(tag);
      addObj(g);
      tiltPlanks.push({ g, baseY: py, x: g.position.x, z: pz, w: 2.3, d: 2.4, tilt: mtMode === 'fast' ? .14 : .08 });
    }

    // 第 1 段屋脊上可踩滚的 3 颗旧红苹果（'slow' 时速度减半）
    const mkAppleMesh = () => {
      const g = new T3.Group();
      const b = new T3.Mesh(mkGeo(new T3.SphereGeometry(.10, 14, 10)), matApple);
      b.scale.y = .88;
      b.castShadow = true;
      const st = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.007, .009, .06, 6)), matStem);
      st.position.y = .10;
      st.rotation.z = .25;
      g.add(b, st);
      return g;
    };
    const roofApples = [];
    for (let i = 0; i < 3; i++) {
      const ao = mkAppleMesh();
      const ax = (i - 1) * .95, az = -4.2 - i * 8.4;
      const ay = (az > -8.5 ? ROOF_Y : az > -17.6 ? ROOF_Y + .18 : ROOF_Y + .36) + .10;
      ao.position.set(ax, ay, az);
      addObj(ao);
      const item = { o: ao, x: ax, y: ay, z: az, vx: 0, vy: 0, vz: 0, minY: ay, kickT: -9 };
      addHit(ao, 5.5, () => {
        item.vx = (R() - .5) * 2.4;
        item.vz = -5.2;
        item.vy = 2.4;
        FX.tick();
      });
      roofApples.push(item);
    }

    // InstancedMesh 远近双层云海（180 下层黄昏云 + 140 上层暮蓝银云 = 仅 2 次 Draw Call）
    const puffGeo = mkGeo(new T3.IcosahedronGeometry(1, 1));
    const LOWER_CLOUD_N = 180;
    const cloudLowerIM = new T3.InstancedMesh(puffGeo, matCloudLower, LOWER_CLOUD_N);
    const cColor = new T3.Color();
    for (let i = 0; i < LOWER_CLOUD_N; i++) {
      const ang = R() * Math.PI * 2;
      const dist = 16 + R() * 195;
      const cx = Math.cos(ang) * dist;
      const cz = -40 + Math.sin(ang) * dist * 1.15;
      // 避开正中下方走廊观测井（留下“云洞”好让玩家往下瞥见火柴棍走廊与红豆红门！）
      if (Math.abs(cx) < 11 && cz > -48 && cz < 16) {
        dummy.position.set(cx + (cx >= 0 ? 15 : -15), 7.5 + R() * 4.5, cz);
      } else {
        dummy.position.set(cx, 6.2 + R() * 5.8, cz);
      }
      dummy.rotation.set(0, R() * 6.28, 0);
      dummy.scale.set(4.5 + R() * 11, 1.3 + R() * 2.1, 3.8 + R() * 9.5);
      dummy.updateMatrix();
      cloudLowerIM.setMatrixAt(i, dummy.matrix);
      // 越靠近黄昏地平线越暖橘桃粉，越远偏暮紫蓝
      const warmMix = clamp(1 - dist / 185, .15, 1);
      cColor.setHex(0x8893b8).lerp(new T3.Color(0xf8cfb2), warmMix);
      cloudLowerIM.setColorAt(i, cColor);
    }
    cloudLowerIM.instanceMatrix.needsUpdate = true;
    if (cloudLowerIM.instanceColor) cloudLowerIM.instanceColor.needsUpdate = true;
    cloudLowerIM.frustumCulled = false;
    addObj(cloudLowerIM);

    const UPPER_CLOUD_N = 140;
    const cloudUpperIM = new T3.InstancedMesh(puffGeo, matCloudUpper, UPPER_CLOUD_N);
    for (let i = 0; i < UPPER_CLOUD_N; i++) {
      const ang = R() * Math.PI * 2;
      const dist = 22 + R() * 185;
      let cx = Math.cos(ang) * dist;
      const cz = -72 + Math.sin(ang) * dist;
      if (Math.abs(cx) < 14 && cz > -96 && cz < -26) cx += cx >= 0 ? 16 : -16;
      dummy.position.set(cx, 23.0 + R() * 7.5, cz);
      dummy.rotation.set(0, R() * 6.28, 0);
      dummy.scale.set(4.2 + R() * 8.5, 1.1 + R() * 1.7, 3.5 + R() * 7.5);
      dummy.updateMatrix();
      cloudUpperIM.setMatrixAt(i, dummy.matrix);
      cColor.setHex(0xb4c4de).lerp(new T3.Color(0xfff1e4), clamp(.4 + R() * .6, 0, 1));
      cloudUpperIM.setColorAt(i, cColor);
    }
    cloudUpperIM.instanceMatrix.needsUpdate = true;
    if (cloudUpperIM.instanceColor) cloudUpperIM.instanceColor.needsUpdate = true;
    cloudUpperIM.frustumCulled = false;
    addObj(cloudUpperIM);

    // 远景黄昏山脊剪影圈（增强屋外远近层次）
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 240 + (i % 3) * 35;
      const h = 24 + (i % 4) * 11;
      const ridge = new T3.Mesh(mkGeo(new T3.ConeGeometry(88, h, 7)), matFarRidge);
      ridge.position.set(Math.cos(a) * r, -6 + h * .3, -60 + Math.sin(a) * r);
      ridge.scale.set(1.5, 1, .9);
      addObj(ridge);
    }

    // ---- 5. 第 2 段：高空家具云海栈道（z = -31 .. -74, y = 7.6 -> 33.8）
    const skyPlatforms = [];
    const addPlat = (x, y, z, w, d, opts = {}) => {
      const g = new T3.Group();
      g.position.set(x, y, z);
      const top = safeTile(box(w, .16, d, opts.mat || matMarble, 0, -.08, 0, g), w, d, 2);
      top.castShadow = true;
      top.receiveShadow = true;
      if (opts.trim !== false) {
        box(w + .1, .06, d + .1, matBrass, 0, -.18, 0, g).castShadow = false;
      }
      addObj(g);
      const p = { g, x, y, z, hw: w / 2, hd: d / 2, baseY: y, ph: R() * 6.28, isStringTile: !!opts.isStringTile };
      skyPlatforms.push(p);
      return p;
    };

    // 第 1 阶：云边浮空板
    addPlat(-1.6, 8.2, -32.6, 2.8, 2.8);
    // 第 2 阶：横飘的十六门半扇红门板
    {
      const p = addPlat(1.5, 11.4, -37.2, 3.0, 2.6, { mat: M.door });
      const knob = new T3.Mesh(mkGeo(new T3.SphereGeometry(.08, 12, 10)), matBrass);
      knob.position.set(1.0, .06, -.7);
      p.g.add(knob);
    }
    // 第 3 阶：倒挂椅子的算术桌（桌面可踩，桌底倒挂 4 条椅腿+椅背）
    {
      const p = addPlat(-1.4, 15.0, -42.4, 3.4, 3.0, { mat: matWood });
      const ch = new T3.Group();
      box(.65, .07, .65, M.door, 0, -.25, 0, ch);
      box(.65, .7, .07, M.door, 0, -.62, .29, ch);
      for (const sx of [-.27, .27]) for (const sz of [-.27, .27]) {
        box(.06, .55, .06, M.door, sx, -.55, sz, ch);
      }
      p.g.add(ch);
      const card4 = label([['4', .54, .82, C.ink, 700]], .6, .48, { bg: '#f5f1e6' });
      card4.rotation.x = -Math.PI / 2;
      card4.position.set(.8, .02, .4);
      p.g.add(card4);
    }
    // 第 4 阶：半截评星残墙（横卧半截墙 + 3 颗残缺金星）
    {
      const p = addPlat(1.6, 18.8, -47.8, 3.6, 2.6, { mat: matRoof });
      for (let i = 0; i < 3; i++) {
        const st = X.star ? X.star(.26) : new T3.Mesh(mkGeo(new T3.OctahedronGeometry(.22, 0)), M.star);
        st.material = M.star;
        st.position.set((i - 1) * .85, .28, -1.1);
        st.castShadow = true;
        p.g.add(st);
      }
    }
    // 第 5 阶（关键：旁白偷偷从云下甩出细白绳钩住此吊顶板拉慢半米！）
    const stringTile = addPlat(-1.1, 22.8, -53.6, 3.6, 3.2, { mat: matRoof, isStringTile: true });
    // 细长白绳（从深云底垂直斜拉到 stringTile 边缘，绷直颤动）
    const stringG = new T3.Group();
    const stringMesh = box(.055, 19.0, .055, matString, 0, -9.5, 0, stringG);
    stringMesh.castShadow = false;
    // 打结套圈
    const knot = new T3.Mesh(mkGeo(new T3.TorusGeometry(.16, .03, 8, 16)), matString);
    knot.rotation.x = Math.PI / 2;
    stringG.add(knot);
    stringG.position.set(stringTile.x + 1.5, stringTile.y, stringTile.z + 1.3);
    stringG.rotation.z = .14;
    stringG.rotation.x = -.16;
    stringG.visible = false;
    addObj(stringG);

    // 第 6–8 阶：通往平流层云上圆台的星阶
    addPlat(1.4, 26.8, -59.5, 3.3, 2.9);
    addPlat(-1.0, 30.8, -65.4, 3.4, 3.0);
    addPlat(0.0, 34.4, -71.2, 4.0, 3.4);

    // ---- 6. 第 3 段：云上钟摆台（纯白平流层圆台 + 铜摆杆 + 小月球苹果环 + 自转小门圈 + 银白月尘跳道）
    const TERRACE = { x: 0, y: 36.2, z: -83.5, r: 7.4 };
    const terraceMesh = safeTile(new T3.Mesh(mkGeo(new T3.CylinderGeometry(TERRACE.r, TERRACE.r * .86, .46, 48)), matMarble), 14, 14, 3);
    terraceMesh.position.set(TERRACE.x, TERRACE.y - .23, TERRACE.z);
    terraceMesh.receiveShadow = true;
    terraceMesh.castShadow = true;
    addObj(terraceMesh);
    // 圆台外圈细金边环
    const terraceRim = new T3.Mesh(mkGeo(new T3.TorusGeometry(TERRACE.r + .04, .06, 10, 48)), matBrass);
    terraceRim.rotation.x = Math.PI / 2;
    terraceRim.position.set(TERRACE.x, TERRACE.y - .02, TERRACE.z);
    addObj(terraceRim);

    // 半截崩断的巨型铜摆杆（斜插在圆台边缘指向深空星道）
    const pendulumG = new T3.Group();
    pendulumG.position.set(-4.3, TERRACE.y + .1, -85.0);
    pendulumG.rotation.set(-.34, -.26, -.28);
    const pendRod = new T3.Mesh(mkGeo(new T3.CylinderGeometry(.11, .16, 7.6, 16)), matBrass);
    pendRod.position.y = 3.6;
    pendRod.castShadow = true;
    const pendWeight = new T3.Mesh(mkGeo(new T3.BoxGeometry(.88, .58, .48)), M.star);
    pendWeight.position.y = 2.5;
    pendWeight.castShadow = true;
    pendulumG.add(pendRod, pendWeight);
    addObj(pendulumG);

    // 小月球（34cm）与绕转红苹果（读 G.L.moonOut；未设时默认也留3颗苹果以保可玩性）
    const hasMoonDebt = !!L.moonOut;
    const littleMoonMesh = new T3.Mesh(mkGeo(new T3.SphereGeometry(.34, 24, 18)), M.moon);
    littleMoonMesh.castShadow = true;
    const littleMoon = {
      o: littleMoonMesh, x: 1.8, y: TERRACE.y + .68, z: -83.2,
      vx: 0, vy: 0, vz: 0, launched: false, pathLit: false
    };
    littleMoonMesh.position.set(littleMoon.x, littleMoon.y, littleMoon.z);
    addObj(littleMoonMesh);

    const orbitApples = [];
    const orbitN = hasMoonDebt ? 6 : 3;
    for (let i = 0; i < orbitN; i++) {
      const ao = mkAppleMesh();
      addObj(ao);
      orbitApples.push({ o: ao, a: (i / orbitN) * Math.PI * 2, R: .78 + (i % 3) * .18, w: (i % 2 ? 1 : -1) * 1.9, tilt: .18 + (i % 2) * .12 });
    }

    // 自转小门圈（读 G.L.wlRing >= 1）
    const hasWlRing = (L.wlRing || 0) >= 1;
    let wlRingG = null;
    if (hasWlRing) {
      wlRingG = new T3.Group();
      wlRingG.position.set(-2.3, TERRACE.y + .06, -80.4);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const d = door(.34, .64, null);
        d.position.set(Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35);
        d.rotation.y = -a;
        wlRingG.add(d);
      }
      addObj(wlRingG);
    }

    // 撞亮后的银白月尘跳道（z: -91 -> -104, y: 36.8 -> 40.4）
    let dustPathLit = false;
    const starPads = [];
    const starPadSpecs = [
      { x: .8, y: 37.0, z: -92.6, w: 2.5, d: 2.4 },
      { x: -.9, y: 38.0, z: -96.2, w: 2.5, d: 2.4 },
      { x: .7, y: 39.0, z: -99.8, w: 2.6, d: 2.4 },
      { x: 0, y: 40.0, z: -103.5, w: 3.0, d: 2.6 }
    ];
    for (const sp of starPadSpecs) {
      const m = safeTile(box(sp.w, .14, sp.d, matStarPadDim, sp.x, sp.y - .07, sp.z, rootG), sp.w, sp.d, 2);
      m.castShadow = false;
      starPads.push({ m, ...sp, hw: sp.w / 2, hd: sp.d / 2 });
    }
    // 小月球飞掠点亮星道时留下的银光尘带
    const trailDusts = [];
    for (let i = 0; i < 24; i++) {
      const tm = new T3.Mesh(mkGeo(new T3.OctahedronGeometry(.09, 0)), matDust);
      tm.visible = false;
      addObj(tm);
      trailDusts.push({ m: tm, ph: i * .6 });
    }
    const lightDustPath = () => {
      if (dustPathLit) return;
      dustPathLit = true;
      FX.ding();
      tone(660, .6, .12, 'sine', 990);
      for (let i = 0; i < starPads.length; i++) {
        const sp = starPads[i];
        run(function* () {
          yield i * .14;
          sp.m.material = matStarPad;
          FX.tick();
          tween(.36, k => sp.m.scale.setScalar(1 + Math.sin(k * Math.PI) * .18));
        });
      }
      for (let i = 0; i < trailDusts.length; i++) {
        const u = i / (trailDusts.length - 1);
        trailDusts[i].m.position.set(Math.sin(u * 4.5) * .9, lerp(36.9, 40.6, u) + (R() - .5) * .6, lerp(-89.5, -106.5, u));
        trailDusts[i].m.visible = true;
      }
    };

    // ---- 7. 第 4 段：深空边缘悬台、半空现拼安全折返桥、压桥最后一颗小月球
    const LEDGE = { x: 0, y: 40.5, z: -110.2, w: 8.4, d: 8.2 };
    const ledgeMesh = safeTile(box(LEDGE.w, .26, LEDGE.d, matMarble, LEDGE.x, LEDGE.y - .13, LEDGE.z, rootG), LEDGE.w, LEDGE.d, 2);
    ledgeMesh.castShadow = true;
    ledgeMesh.receiveShadow = true;

    // 压在桥头的最后一颗小月球（踢飞它 或 跨栏跳入月亮深渊，皆算说“不”！）
    const anchorMoonMesh = new T3.Mesh(mkGeo(new T3.SphereGeometry(.34, 24, 18)), M.moon);
    anchorMoonMesh.castShadow = true;
    anchorMoonMesh.position.set(1.45, LEDGE.y + .34, LEDGE.z - 2.6);
    addObj(anchorMoonMesh);
    let anchorMoonKicked = false;

    // 现拼安全折返滑梯桥（初始隐藏，ec8 时逐块拼起，向右后下方滑向温馨红门小屋）
    const bridgeG = new T3.Group();
    bridgeG.visible = false;
    addObj(bridgeG);
    const bridgePieces = []; // { o, x, y, z, vx, vy, vz, rx, rz }
    const BRIDGE_STEPS = 8;
    const bridgeOrigin = { x: 3.8, y: LEDGE.y, z: LEDGE.z - .4 };
    const bridgeDir = new V3(.84, -.46, .28).normalize(); // 向 +X 偏 +Z 斜下延伸约 14 米
    const bridgeSide = new V3(-bridgeDir.z, 0, bridgeDir.x).normalize();

    const bridgeBounds = []; // 用于脚底支撑与碰撞检测
    for (let i = 0; i < BRIDGE_STEPS; i++) {
      const dist = .7 + i * 1.85;
      const bx = bridgeOrigin.x + bridgeDir.x * dist;
      const by = bridgeOrigin.y + bridgeDir.y * dist;
      const bz = bridgeOrigin.z + bridgeDir.z * dist;
      const tileM = safeTile(box(2.6, .18, 2.2, matBridgeFloor, bx, by - .09, bz, bridgeG), 2.6, 2.2, 2);
      tileM.rotation.y = Math.atan2(bridgeDir.x, bridgeDir.z);
      tileM.rotation.x = .32;
      tileM.castShadow = true;
      bridgePieces.push({ o: tileM, orig: tileM.position.clone() });
      bridgeBounds.push({ x: bx, y: by, z: bz });

      // 两侧暖白栏墙
      if (i % 2 === 0) {
        for (const s of [-1, 1]) {
          const wallM = box(.16, 1.05, 3.6, matBridgeWall, bx + bridgeSide.x * s * 1.38, by + .52, bz + bridgeSide.z * s * 1.38, bridgeG);
          wallM.rotation.y = Math.atan2(bridgeDir.x, bridgeDir.z);
          wallM.castShadow = true;
          bridgePieces.push({ o: wallM, orig: wallM.position.clone() });
        }
      }
    }
    // 桥尽头“终点”红门 + 暖光小屋轮廓
    const bEndDist = 1.2 + BRIDGE_STEPS * 1.85;
    const bridgeDoorPos = new V3(
      bridgeOrigin.x + bridgeDir.x * bEndDist,
      bridgeOrigin.y + bridgeDir.y * bEndDist,
      bridgeOrigin.z + bridgeDir.z * bEndDist
    );
    const bridgeRedDoor = door(1.22, 2.32, 'THE END');
    bridgeRedDoor.position.copy(bridgeDoorPos);
    bridgeRedDoor.rotation.y = Math.atan2(-bridgeDir.x, -bridgeDir.z);
    bridgeG.add(bridgeRedDoor);
    const bridgeDoorGlow = new T3.Mesh(mkGeo(new T3.PlaneGeometry(1.3, 2.3)), matWarmGlow);
    bridgeDoorGlow.position.set(0, 1.15, -.16);
    bridgeRedDoor.add(bridgeDoorGlow);
    bridgePieces.push({ o: bridgeRedDoor, orig: bridgeRedDoor.position.clone() });

    let bridgeBroken = false;
    const shatterPieces = [];
    const shatterSafeBridge = () => {
      if (bridgeBroken) return;
      bridgeBroken = true;
      FX.slam(1.1);
      FX.creak();
      me.shake = Math.max(me.shake, .16);
      for (const bp of bridgePieces) {
        shatterPieces.push({
          o: bp.o,
          vx: (R() - .2) * 3.8 + 1.4,
          vy: (R() - .3) * 2.8 + .9,
          vz: (R() - .5) * 4.2,
          rx: (R() - .5) * 1.4,
          ry: (R() - .5) * 1.4,
          rz: (R() - .5) * 1.4
        });
      }
    };

    // ---- 8. 第 4–6 段：巨型真实可走月亮环形山地形 + 240 颗 InstancedMesh 月石 + 远方旋转蓝绿地球 + 绿路牌
    const MOON_CENTER_Z = -182.0;
    const MOON_BASE_Y = 40.2;
    const moonGeo = mkGeo(new T3.PlaneGeometry(240, 220, 128, 120));
    moonGeo.rotateX(-Math.PI / 2);
    const mPos = moonGeo.attributes.position;

    // 环形山数组（刻意留出着陆安全区与路线走向）
    const craters = [];
    for (let i = 0; i < 58; i++) {
      const cx = (R() - .5) * 190;
      const cz = -126 - R() * 145;
      const cr = 2.4 + R() * 11.5;
      // 避开正中着陆入口带与挂机浅坑中心，单独定置主线坑位
      if (Math.abs(cx) < cr + 4.5 && cz > -142) continue;
      craters.push([cx, cz, cr]);
    }
    // 明确一个宽浅的着陆环形山 & 远方斜插路牌的环形山
    craters.push([-12.0, -138.0, 6.2]); // idle 挂机落入的避风小浅坑
    craters.push([4.5, -162.0, 7.6]);   // ec20 绿路牌所在的远方环形山

    const moonHeightAt = (wx, wz) => {
      // wz 相对于 MOON_CENTER_Z 的局部坐标
      const lz = wz - MOON_CENTER_Z;
      // 月面宏大球冠微弧：离边缘越远略微下倾，形成地平线远景感
      const rimFade = sm(wz, -125.0, -131.0);
      const curve = -(wx * wx + lz * lz) * .00048;
      let y = MOON_BASE_Y + curve
        + (Math.sin(wx * .09 + wz * .07) * .65 + Math.cos(wx * .05 - wz * .11) * .95) * rimFade;
      for (const c of craters) {
        const d = Math.hypot(wx - c[0], wz - c[1]) / c[2];
        if (d < 1.65) {
          const bowl = d < 1 ? (d * d * 1.35 - .95) : (.40 * (1 - (d - 1) / .65) ** 2);
          y += c[2] * .14 * bowl;
        }
      }
      return y;
    };

    for (let i = 0; i < mPos.count; i++) {
      const lx = mPos.getX(i);
      const lz = mPos.getZ(i);
      const wz = MOON_CENTER_Z + lz;
      mPos.setY(i, moonHeightAt(lx, wz) - MOON_BASE_Y);
    }
    moonGeo.computeVertexNormals();
    const moonTerrain = safeTile(new T3.Mesh(moonGeo, matMoonTerrain), 54, 50, 2);
    moonTerrain.position.set(0, MOON_BASE_Y, MOON_CENTER_Z);
    moonTerrain.receiveShadow = true;
    moonTerrain.castShadow = true;
    moonTerrain.visible = false;
    addObj(moonTerrain);

    // 月球近端断崖底裙（第 3–6 段隔着深空裂隙望去厚实立体，绝不穿帮成薄片）
    const moonCliff = new T3.Mesh(
      mkGeo(new T3.CylinderGeometry(86, 62, 16, 48, 1, false, Math.PI * .7, Math.PI * .6)),
      matMoonTerrain
    );
    moonCliff.position.set(0, MOON_BASE_Y - 8.2, -206);
    moonCliff.visible = false;
    addObj(moonCliff);

    // 第 1–2 段抬头可见的黄昏深空大月亮球体（攀升进平流层圆台后由真实可走月面地形接棒）
    const skyMoon = new T3.Mesh(
      mkGeo(new T3.SphereGeometry(26, 42, 28)),
      mkMat(new T3.MeshStandardMaterial({ map: texLunarDust, roughness: .92, emissive: 0x3e4658, emissiveIntensity: .45, fog: false }))
    );
    skyMoon.position.set(4, 62, -172);
    addObj(skyMoon);

    // InstancedMesh: 240 颗月面碎石散落在环形山坡间
    const PEB_N = 240;
    const moonPebIM = new T3.InstancedMesh(mkGeo(new T3.DodecahedronGeometry(.18, 0)), matMoonPebble, PEB_N);
    for (let i = 0; i < PEB_N; i++) {
      const px = (R() - .5) * 140;
      const pz = -128 - R() * 110;
      const py = moonHeightAt(px, pz);
      dummy.position.set(px, py + .04, pz);
      dummy.rotation.set(R() * 3.14, R() * 3.14, R() * 3.14);
      const sc = .5 + R() * 2.1;
      dummy.scale.set(sc, sc * (.45 + R() * .4), sc);
      dummy.updateMatrix();
      moonPebIM.setMatrixAt(i, dummy.matrix);
    }
    moonPebIM.castShadow = true;
    moonPebIM.receiveShadow = true;
    moonPebIM.frustumCulled = false;
    moonPebIM.visible = false;
    addObj(moonPebIM);

    // 悬于月脊前方的漂亮蓝绿地球 + 半透明旋转大气云层 + 外层淡蓝辉光环
    const earthG = new T3.Group();
    earthG.position.set(-44, 88, -285);
    const earthMesh = new T3.Mesh(
      mkGeo(new T3.SphereGeometry(28, 48, 32)),
      mkMat(new T3.MeshStandardMaterial({ map: texEarth, roughness: .72, metalness: .04, fog: false }))
    );
    const earthCloudMesh = new T3.Mesh(
      mkGeo(new T3.SphereGeometry(28.45, 40, 28)),
      mkMat(new T3.MeshStandardMaterial({ map: texEarthCloud, transparent: true, opacity: .78, depthWrite: false, fog: false }))
    );
    const earthHaloMesh = new T3.Mesh(
      mkGeo(new T3.SphereGeometry(29.8, 32, 24)),
      mkMat(new T3.MeshBasicMaterial({ color: 0x67aef8, transparent: true, opacity: .16, side: T3.BackSide, fog: false, depthWrite: false }))
    );
    earthG.add(earthMesh, earthCloudMesh, earthHaloMesh);
    addObj(earthG);

    // 跟随飘上月亮的半颗红苹果（在月面踢出不会轻易落地的超长抛物线）
    const moonApple = { o: mkAppleMesh(), x: 1.1, y: moonHeightAt(1.1, -135) + .12, z: -135, vx: 0, vy: 0, vz: 0, kickT: -9 };
    moonApple.o.scale.setScalar(1.35);
    moonApple.o.position.set(moonApple.x, moonApple.y, moonApple.z);
    addObj(moonApple.o);
    addHit(moonApple.o, 6.0, () => {
      const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
      moonApple.vx = fx * 7.2;
      moonApple.vz = fz * 7.2;
      moonApple.vy = 3.8;
      moonApple.kickT = G.T;
      FX.pop();
    });

    // 漂浮的细微月尘光点（第 5–6 段氛围）
    const lunarDusts = [];
    for (let i = 0; i < 36; i++) {
      const m = new T3.Mesh(mkGeo(new T3.BoxGeometry(.045, .045, .045)), matDust);
      m.position.set((R() - .5) * 42, MOON_BASE_Y + .5 + R() * 7.5, -130 - R() * 48);
      addObj(m);
      lunarDusts.push({ o: m, ph: R() * 6.28, sp: .35 + R() * .6 });
    }

    // 留下的线头：月背最远环形山坡上斜插的绿色路牌（“此路向北，直通……”）
    const signX = 4.5, signZ = -161.2, signY = moonHeightAt(signX, signZ);
    const greenSignG = new T3.Group();
    greenSignG.position.set(signX, signY - .18, signZ);
    greenSignG.rotation.set(.16, -.22, -.24);
    box(.08, 2.1, .08, M.dark, -.7, .85, 0, greenSignG);
    const signPlate = label([
      ['此路向北，直通……', .40, .36, '#f4f1e8', 700],
      ['NORTH TO…', .78, .22, '#cfd8d1', 600]
    ], 1.95, .48, { bg: '#486557' });
    signPlate.position.set(.15, 1.55, .05);
    const signBack = signPlate.clone();
    signBack.rotation.y = Math.PI;
    signBack.position.z = -.05;
    greenSignG.add(signPlate, signBack);
    addObj(greenSignG);

    // ---- 9. 顺从分支专属：关着窗帘的小屋（x = 60, y = 0, z = -110）
    const COTTAGE = { x: 60, y: 0, z: -110 };
    const cottageG = new T3.Group();
    cottageG.position.set(COTTAGE.x, COTTAGE.y, COTTAGE.z);
    cottageG.visible = false;
    const cotFloor = safeTile(box(8.4, .16, 9.6, matWood, 0, -.08, -3.2, cottageG), 8.4, 9.6, 2);
    cotFloor.castShadow = false;
    box(8.4, .12, 9.6, M.panel, 0, 3.6, -3.2, cottageG).castShadow = false;
    box(8.4, 3.6, .2, matCottageWall, 0, 1.8, 1.6, cottageG);
    box(8.4, 3.6, .2, matCottageWall, 0, 1.8, -8.0, cottageG);
    box(.2, 3.6, 9.6, matCottageWall, -4.2, 1.8, -3.2, cottageG);
    box(.2, 3.6, 9.6, matCottageWall, 4.2, 1.8, -3.2, cottageG);
    // 紧闭的厚窗帘（左右各一扇被帘布遮死的窗，透不出星光）
    for (const s of [-1, 1]) {
      box(.18, 2.2, 2.4, matCurtain, s * 4.02, 1.75, -3.4, cottageG);
    }
    // 桌前摆着的合上红门模型 & 合上的书本
    box(2.2, .78, 1.2, matWood, 0, .39, -5.6, cottageG);
    const deskBook = box(.55, .10, .72, M.door, -.35, .83, -5.6, cottageG);
    deskBook.rotation.y = .18;
    const cottageDoor = door(1.15, 2.25, 'THE END');
    cottageDoor.position.set(0, 0, -7.88);
    cottageG.add(cottageDoor);
    const cotSign = label([
      ['准时归来 · 全书完', .40, .34, C.ink, 700],
      ['PUNCTUALLY RETURNED · THE END', .78, .18, '#6d6860', 600]
    ], 1.75, .52, { bg: '#ece6d9' });
    cotSign.position.set(0, 2.6, -7.86);
    cottageG.add(cotSign);
    addObj(cottageG);

    // ---- 10. 串行不抢断旁白队列 + 防超 8 秒无声保护
    let alive = true;
    let cleaned = false;
    const said = Object.create(null);
    const talkQ = [];
    let lastVoiceEndT = G.T;
    let inIntentionalSilence = false;
    let fadeOutStarted = false;

    const enqueueTalk = (id, gap = .30) => {
      if (!alive || said[id] || !X.L || !X.L[id]) return;
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
    };

    run(function* () {
      while (alive && G.stage === 'end_c' && X.W === worldRef) {
        if (!talkQ.length || busy()) { yield 0; continue; }
        const [id, gap] = talkQ.shift();
        if (typeof K.talk === 'function') {
          K.talk(id, gap);
          while (alive && G.stage === 'end_c' && busy()) yield 0;
          yield gap;
        } else {
          yield* say(id, gap);
        }
        lastVoiceEndT = G.T;
      }
    });

    const silenceExceeded = () => {
      if (busy() || talkQ.length || inIntentionalSilence || fadeOutStarted) {
        if (busy()) lastVoiceEndT = G.T;
        return false;
      }
      return G.T - lastVoiceEndT >= 5.2;
    };

    const speakBridgeIfNeeded = pool => {
      if (!silenceExceeded()) return false;
      for (const id of pool) {
        if (!said[id] && X.L && X.L[id]) {
          enqueueTalk(id, .25);
          return true;
        }
      }
      return false;
    };

    // ---- 11. 输入监听与自毁清理（电脑鼠标/键盘 + 手机左摇杆/右滑看/点一下互动）
    let stillTime = 0;
    let inCottage = false;
    let airStartT = -9;
    let prevAir = false;
    let lastHopNudgeT = -9;
    let stringBroken = false;
    let stringAttached = false;
    let midAirNudgeCount = 0;

    const ray = new T3.Raycaster();
    const ndc = V2 ? new V2() : null;

    const doAirNudge = () => {
      if (!me.on || !me.air || curSeg > 3) return false;
      if (G.T - airStartT < .18 || G.T - lastHopNudgeT < .32) return false;
      lastHopNudgeT = G.T;
      midAirNudgeCount++;
      const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
      me.v.x += fx * 1.45;
      me.v.z += fz * 1.45;
      me.v.y = Math.min(me.v.y - 2.6, -2.2);
      FX.pop();
      tone(440, .12, .07, 'sine', 260);
      return true;
    };

    const tryDirectTapHit = (clientX, clientY) => {
      if (!ndc || !X.cv || !X.cam) return false;
      const rect = X.cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, X.cam);
      let best = null, bestDist = 1e9;
      for (const h of localHits) {
        if (!h.o || !h.o.parent || !h.o.visible) continue;
        const res = ray.intersectObject(h.o, true);
        if (res.length && res[0].distance <= Math.min(h.r || 6.5, bestDist)) {
          best = h;
          bestDist = res[0].distance;
        }
      }
      if (best && typeof best.click === 'function') {
        best.click();
        return true;
      }
      return false;
    };

    const guardStage = () => {
      if (!alive || G.stage !== 'end_c' || X.W !== worldRef) {
        cleanup();
        return false;
      }
      return true;
    };

    const touchMap = Object.create(null);
    const onTouchStart = e => {
      if (!guardStage()) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      for (const t of e.changedTouches) {
        touchMap[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now(), moved: false };
      }
    };
    const onTouchMove = e => {
      if (!guardStage()) return;
      for (const t of e.changedTouches) {
        const q = touchMap[t.identifier];
        if (q && Math.hypot(t.clientX - q.x, t.clientY - q.y) > 12) q.moved = true;
      }
    };
    const onTouchEnd = e => {
      if (!guardStage()) return;
      for (const t of e.changedTouches) {
        const q = touchMap[t.identifier];
        delete touchMap[t.identifier];
        if (!q || q.moved || performance.now() - q.t > 280) continue;
        if (e.target && e.target.closest && e.target.closest('#ui')) continue;
        if (!me.on) continue;
        // 手机点一下屏幕：优先射线触发互动，空中其次触发微调下蹬
        if (tryDirectTapHit(t.clientX, t.clientY)) {
          e.stopImmediatePropagation();
        } else if (me.air && doAirNudge()) {
          e.stopImmediatePropagation();
        }
      }
    };
    const onMouseDown = e => {
      if (!guardStage() || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#ui')) return;
      if (!me.on) return;
      if (!document.pointerLockElement) {
        if (!tryDirectTapHit(e.clientX, e.clientY) && me.air) doAirNudge();
      } else if (me.air) {
        doAirNudge();
      }
    };
    const onKeyDown = e => {
      if (!guardStage()) return;
      if (!e.repeat && e.code === 'Space' && me.air) doAirNudge();
    };

    let rafId = 0;
    const watchdog = () => {
      if (cleaned) return;
      if (!alive || G.stage !== 'end_c' || X.W !== worldRef) {
        cleanup();
        return;
      }
      rafId = requestAnimationFrame(watchdog);
    };

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      talkQ.length = 0;
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchmove', onTouchMove, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
      for (const h of [...localHits]) dropHit(h.o);
      X.lens(null);
      X.clamp(null);
      X.floor(() => 0);
      G.tick = null;
      me.g = 15;
      me.jv = 4.6;
      me.eye = 1.62;
      me.roll = 0;
      me.look = null;
      safeHum(.05);
      if (rootG.parent) rootG.parent.remove(rootG);
      rootG.traverse(o => {
        if (o.geometry && !ownGeos.includes(o.geometry)) {
          try { o.geometry.dispose(); } catch (e) {}
        }
        if (o.material) {
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) {
            if (!m || sharedMats.has(m)) continue;
            if (m.map && !ownTexs.includes(m.map)) { try { m.map.dispose(); } catch (e) {} }
            if (!ownMats.includes(m)) { try { m.dispose(); } catch (e) {} }
          }
        }
      });
      for (const g of ownGeos) { try { g.dispose(); } catch (e) {} }
      ownGeos.length = 0;
      for (const m of ownMats) { try { m.dispose(); } catch (e) {} }
      ownMats.length = 0;
      for (const t of ownTexs) { try { t.dispose(); } catch (e) {} }
      ownTexs.length = 0;
    };

    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchmove', onTouchMove, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);
    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    rafId = requestAnimationFrame(watchdog);

    // ---- 12. 全流程地面高度与无卡死边界
    let bridgeActive = false;
    let slidingToCottage = false;

    X.floor((x, z) => {
      if (inCottage) return COTTAGE.y;
      if (slidingToCottage) return me.p.y;
      let best = -60;
      const tol = me.v.y > .5 ? .20 : .65;

      // 第 1 段屋脊 3 块踏面
      for (const rs of roofSlabs) {
        if (Math.abs(x) < rs.w * .54 && z <= rs.z0 + .35 && z >= rs.z1 - .35) {
          if (me.p.y >= rs.y - tol) best = Math.max(best, rs.y);
        }
      }
      // 屋脊末端 2 块斜木牌
      for (const tp of tiltPlanks) {
        if (Math.abs(x - tp.x) < tp.w * .58 && Math.abs(z - tp.z) < tp.d * .58) {
          const u = clamp((tp.z + tp.d * .5 - z) / tp.d, 0, 1);
          const y = tp.baseY + (u - .5) * .35;
          if (me.p.y >= y - tol - .25) best = Math.max(best, y);
        }
      }
      // 第 2 段浮空家具云海栈道
      for (const sp of skyPlatforms) {
        if (Math.abs(x - sp.x) < sp.hw + .34 && Math.abs(z - sp.z) < sp.hd + .34) {
          if (me.p.y >= sp.y - tol) best = Math.max(best, sp.y);
        }
      }
      // 第 3 段纯白圆台
      if (Math.hypot(x - TERRACE.x, z - TERRACE.z) < TERRACE.r + .36) {
        if (me.p.y >= TERRACE.y - tol - .2) best = Math.max(best, TERRACE.y);
      }
      // 第 3->4 段银白月尘跳道
      for (const pd of starPads) {
        if (Math.abs(x - pd.x) < pd.hw + .35 && Math.abs(z - pd.z) < pd.hd + .35) {
          if (me.p.y >= pd.y - tol) best = Math.max(best, pd.y);
        }
      }
      // 第 4 段深空悬台
      if (Math.abs(x - LEDGE.x) < LEDGE.w * .54 && Math.abs(z - LEDGE.z) < LEDGE.d * .54) {
        if (me.p.y >= LEDGE.y - tol - .3) best = Math.max(best, LEDGE.y);
      }
      // 第 4 段现拼安全折返桥面
      if (bridgeActive && !bridgeBroken) {
        for (const bb of bridgeBounds) {
          if (Math.hypot(x - bb.x, z - bb.z) < 2.05) {
            if (me.p.y >= bb.y - 1.35) best = Math.max(best, bb.y);
          }
        }
      }
      // 第 4–6 段：大月亮环形山表面（z <= -123.5，包含防跌落捕获网：若在黑渊中下落低过 33 米直接由月球Rim接住）
      if (z <= -123.0 || (curSeg >= 4 && me.p.y < 33.5 && !inCottage)) {
        const mh = moonHeightAt(x, Math.min(z, -124.5));
        best = Math.max(best, mh);
      }
      return best;
    });

    X.clamp(p => {
      if (inCottage) {
        p.x = clamp(p.x, COTTAGE.x - 3.7, COTTAGE.x + 3.7);
        p.z = clamp(p.z, COTTAGE.z - 7.4, COTTAGE.z + 1.1);
        return null;
      }
      if (curSeg === 4 && !choice && p.z > -114.6 && p.z < -105.5) {
        // 第 4 段悬台限制：要么往右(+X)踏上安全桥，要么往北(-Z)跨出悬台跳入月亮深空
        const onBridgeMouth = p.x > 3.2 && p.z > LEDGE.z - 2.2 && p.z < LEDGE.z + 1.4;
        if (!onBridgeMouth) {
          p.x = clamp(p.x, -LEDGE.w * .5 + .4, LEDGE.w * .5 - .2);
        }
      } else {
        p.x = clamp(p.x, -44, 44);
      }
      p.z = clamp(p.z, -210, 6.2);
      // 第 1–3 段如果玩家意外跳出平台掉下去，由下方云海气垫柔和托回最近安全平台上方，绝不无限坠落卡死
      if (curSeg <= 3 && p.y < (curSeg === 1 ? 1.5 : curSeg === 2 ? 4.0 : 28.0)) {
        FX.rise();
        if (curSeg === 1) {
          p.x = 0;
          p.z = clamp(p.z, -24, 3);
          p.y = ROOF_Y + 1.2;
        } else if (curSeg === 2) {
          let bestP = skyPlatforms[0];
          for (const sp of skyPlatforms) if (Math.abs(sp.z - p.z) < Math.abs(bestP.z - p.z)) bestP = sp;
          p.x = bestP.x;
          p.z = bestP.z;
          p.y = bestP.y + 1.1;
        } else {
          p.x = TERRACE.x;
          p.z = TERRACE.z;
          p.y = TERRACE.y + 1.4;
        }
        me.v.set(0, 1.0, 0);
      }
      return null;
    });

    // ---- 13. 物理与画面每帧推进
    let nextTremorT = G.T + mtPeriod;
    let sunDir = new V3(-.65, .36, -.65).normalize();
    let sunInt = 1.65;
    let lastSpaceK = -1;

    const stepWorld = (dt, now) => {
      G.end.seg = curSeg;
      G.end.choice = choice;
      G.end.t = +(now - stageStartT).toFixed(2);

      const spH = Math.hypot(me.v.x, me.v.z);
      if (spH > .22 || me.air) stillTime = 0;
      else if (me.on) stillTime += dt;

      if (!prevAir && me.air) airStartT = now;
      prevAir = me.air;

      // 根据海拔平滑渐变天色、星光与光照（黄昏 -> 深蓝 -> 深空）
      if (!inCottage) {
        const spaceK = clamp((me.p.y - 6.0) / 33.0, 0, 1);
        if (Math.abs(spaceK - lastSpaceK) > .005) {
          lastSpaceK = spaceK;
          applySkyGradient(spaceK, false);
          starMat.opacity = lerp(.16, 1.0, sm(spaceK, .12, .72));
          const fogC = new T3.Color(0xc59a84).lerp(new T3.Color(0x2d4375), sm(spaceK, 0, .55)).lerp(new T3.Color(0x060913), sm(spaceK, .5, 1));
          X.sky(fogC, lerp(48, 220, spaceK), lerp(310, 860, spaceK));
          sunDir.set(lerp(-.65, -.75, spaceK), lerp(.36, .48, spaceK), lerp(-.65, .42, spaceK)).normalize();
          sunInt = lerp(1.65, 3.05, spaceK);
          X.sun(sunDir, sunInt);
          X.hemi.color.setHex(0xffd6af).lerp(new T3.Color(0xd2e0ff), spaceK);
          X.hemi.groundColor.setHex(0x4b5675).lerp(new T3.Color(0x181c26), spaceK);
          X.hemi.intensity = lerp(1.35, .28, spaceK);
        }
        // 云海随风慢移，随着攀升云海留在脚下越来越远；落日随之沉入云海淡出
        cloudLowerIM.position.x = Math.sin(now * .04) * 5.0;
        cloudUpperIM.position.x = Math.cos(now * .05) * 6.5;
        const sunFade = clamp(1 - spaceK * 1.45, 0, 1);
        sunsetG.visible = sunFade > .01;
        if (sunsetG.visible) {
          sunsetG.position.y = lerp(28, -18, spaceK);
          sunDiscMat.opacity = .94 * sunFade;
          sunHalo1Mat.opacity = .34 * sunFade;
          sunHalo2Mat.opacity = .14 * sunFade;
        }
      }

      // 地球缓慢自转 + 大气云层略快自转 + 云上巨型铜摆杆轻微共振
      earthMesh.rotation.y += dt * .018;
      earthCloudMesh.rotation.y += dt * .026;
      pendulumG.rotation.z = -.28 + Math.sin(now * (Math.PI / mtPeriod)) * .055;
      if (dustPathLit) {
        for (const td of trailDusts) {
          td.m.rotation.y += dt * 1.5;
          td.m.position.y += Math.sin(now * 2.2 + td.ph) * .08 * dt;
        }
      }

      // 第 1 段：mtAfter 崩簧余震 / 慢半拍苹果与木牌
      const appleSlow = mtMode === 'slow' ? .48 : 1.0;
      if (curSeg === 1 && mtMode === 'fast' && now >= nextTremorT) {
        nextTremorT = now + mtPeriod;
        me.shake = Math.max(me.shake, .028);
        FX.tick();
        for (const tp of tiltPlanks) tp.tilt = -.22;
      }
      for (const tp of tiltPlanks) {
        tp.tilt = lerp(tp.tilt, mtMode === 'fast' ? .14 : .08, Math.min(1, dt * 4));
        tp.g.rotation.x = tp.tilt;
      }
      for (const ap of roofApples) {
        if (curSeg === 1 && Math.hypot(me.p.x - ap.x, me.p.z - ap.z) < .58 && now - ap.kickT > .35) {
          ap.kickT = now;
          ap.vx = (ap.x - me.p.x) * 3.8;
          ap.vz = (ap.z - me.p.z) * 3.8 - 1.4;
          ap.vy = 1.9;
          FX.tick();
        }
        if (Math.abs(ap.vx) + Math.abs(ap.vz) + Math.abs(ap.vy) > .01) {
          const adt = dt * appleSlow;
          ap.vy -= 9 * adt;
          ap.x += ap.vx * adt;
          ap.y += ap.vy * adt;
          ap.z += ap.vz * adt;
          if (ap.y < ap.minY) { ap.y = ap.minY; ap.vy = Math.abs(ap.vy) > .8 ? -ap.vy * .45 : 0; }
          ap.vx *= Math.exp(-.9 * adt);
          ap.vz *= Math.exp(-.9 * adt);
          ap.o.position.set(ap.x, ap.y, ap.z);
          ap.o.rotation.x += ap.vz * adt * 4;
        }
      }

      // 第 2 段：浮空板微呼吸 + 被白绳钩住时的回拉抵抗
      for (const sp of skyPlatforms) {
        sp.y = sp.baseY + Math.sin(now * 1.3 + sp.ph) * .08;
        sp.g.position.y = sp.y;
      }
      if (stringAttached && !stringBroken) {
        stringG.position.set(stringTile.x + 1.5, stringTile.y, stringTile.z + 1.3);
        // 站在被拉住的那块板上时轻微往后扯半米
        if (Math.hypot(me.p.x - stringTile.x, me.p.z - stringTile.z) < 2.1 && !me.air) {
          me.p.z += .38 * dt;
        }
      }

      // 第 3 段：圆台小月球、绕转红苹果与自转小门圈
      if (!littleMoon.launched) {
        littleMoon.y = TERRACE.y + .68 + Math.sin(now * 1.5) * .09;
        littleMoon.o.position.set(littleMoon.x, littleMoon.y, littleMoon.z);
        littleMoon.o.rotation.y += dt * .4;
        for (const oa of orbitApples) {
          oa.a += dt * oa.w;
          oa.o.position.set(
            littleMoon.x + Math.cos(oa.a) * oa.R,
            littleMoon.y + Math.sin(oa.a * 1.3) * oa.tilt,
            littleMoon.z + Math.sin(oa.a) * oa.R
          );
          oa.o.rotation.y += dt * 1.6;
        }
      } else {
        littleMoon.x += littleMoon.vx * dt;
        littleMoon.y += littleMoon.vy * dt;
        littleMoon.z += littleMoon.vz * dt;
        littleMoon.vy -= 1.2 * dt;
        littleMoon.o.position.set(littleMoon.x, littleMoon.y, littleMoon.z);
        littleMoon.o.rotation.x += dt * 2.4;
        for (let i = 0; i < orbitApples.length; i++) {
          const oa = orbitApples[i];
          oa.a += dt * oa.w * 1.6;
          oa.o.position.set(
            littleMoon.x + Math.cos(oa.a) * (oa.R + .25),
            littleMoon.y + Math.sin(oa.a) * .35,
            littleMoon.z + Math.sin(oa.a) * (oa.R + .25)
          );
        }
      }
      if (wlRingG) wlRingG.rotation.y += dt * 1.35;

      // 第 4–6 段：碎桥星带缓慢漂远
      if (bridgeBroken) {
        for (const sp of shatterPieces) {
          sp.o.position.x += sp.vx * dt;
          sp.o.position.y += sp.vy * dt;
          sp.o.position.z += sp.vz * dt;
          sp.o.rotation.x += sp.rx * dt;
          sp.o.rotation.y += sp.ry * dt;
          sp.o.rotation.z += sp.rz * dt;
        }
      }

      // 月球上的红苹果 & 微尘光点
      if (curSeg >= 4 && !inCottage) {
        if (Math.hypot(me.p.x - moonApple.x, me.p.z - moonApple.z) < .75 && Math.abs(me.p.y - moonApple.y) < 1.2 && now - moonApple.kickT > .4) {
          moonApple.kickT = now;
          const dx = moonApple.x - me.p.x, dz = moonApple.z - me.p.z, d = Math.hypot(dx, dz) || 1;
          moonApple.vx = dx / d * 5.8;
          moonApple.vz = dz / d * 5.8;
          moonApple.vy = 3.2;
          FX.pop();
        }
        if (Math.abs(moonApple.vx) + Math.abs(moonApple.vz) + Math.abs(moonApple.vy) > .01) {
          moonApple.vy -= 1.9 * dt;
          moonApple.x += moonApple.vx * dt;
          moonApple.y += moonApple.vy * dt;
          moonApple.z += moonApple.vz * dt;
          const floorM = moonHeightAt(moonApple.x, moonApple.z) + .12;
          if (moonApple.y < floorM) {
            moonApple.y = floorM;
            if (moonApple.vy < -.6) { moonApple.vy *= -.55; FX.tick(); }
            else moonApple.vy = 0;
          }
          moonApple.vx *= Math.exp(-.25 * dt);
          moonApple.vz *= Math.exp(-.25 * dt);
          moonApple.o.position.set(moonApple.x, moonApple.y, moonApple.z);
          moonApple.o.rotation.x += moonApple.vz * dt * 2;
        }
        for (const ld of lunarDusts) {
          ld.o.position.y += Math.sin(now * ld.sp + ld.ph) * .16 * dt;
        }
      }
    };

    G.tick = dt => {
      if (!guardStage()) return;
      stepWorld(dt, G.T);
    };

    try {
      // ======================================================================
      // 第 1 段（0:00–0:45）：走廊屋脊与松脱的灯架
      // ======================================================================
      curSeg = 1;
      fade(0, .9, '#2b3248');
      safeHum(.03);
      yield .5;
      enqueueTalk('ec1', .35);

      const seg1Start = G.T;
      let prevLoopT = G.T;
      me.on = true;

      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = Math.min(.05, Math.max(0, G.T - prevLoopT));
        prevLoopT = G.T;
        const t1 = G.T - seg1Start;

        if (!said.ec2 && (t1 > 9.5 || me.p.z < -6.5) && !busy()) {
          enqueueTalk('ec2', .35);
        }

        // 不动手保底：12 秒不动后高空微风温柔托起玩家越过屋脊断口
        if (stillTime > 12.0 && t1 > 16.0 && me.p.z > -32.0) {
          me.p.z -= 2.3 * dt;
          me.p.x = lerp(me.p.x, -.4, Math.min(1, dt * 1.8));
          if (me.p.z < -8.0 && me.p.z > -11.8 || me.p.z < -17.0 && me.p.z > -20.8 || me.p.z < -25.5) {
            me.p.y = Math.max(me.p.y, ROOF_Y + 1.4);
          }
        }

        speakBridgeIfNeeded(['ec1b', 'ec2b', 'ec2c']);

        if ((me.p.z <= -30.5 && me.p.y >= 6.8 && t1 >= 42.0) || t1 >= 47.0) {
          if (me.p.z > -31.5) {
            me.p.set(-1.6, 8.3, -32.4);
            me.v.set(0, 0, 0);
          }
          break;
        }
      }

      // ======================================================================
      // 第 2 段（0:45–1:35）：家具云海栈道（走廊在脚下缩成火柴棍）
      // ======================================================================
      curSeg = 2;
      const seg2Start = G.T;
      prevLoopT = G.T;
      enqueueTalk('ec3', .35);

      const breakWhiteString = () => {
        if (stringBroken) return;
        stringBroken = true;
        FX.pop();
        tone(520, .25, .10, 'triangle', 180);
        tween(.45, k => {
          stringG.scale.y = Math.max(.01, 1 - k);
          stringG.position.y -= .22;
        }, ease, () => { stringG.visible = false; });
        enqueueTalk('ec5', .35);
      };
      addHit(stringMesh, 7.5, breakWhiteString);

      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = Math.min(.05, Math.max(0, G.T - prevLoopT));
        prevLoopT = G.T;
        const t2 = G.T - seg2Start;

        // 走到中段栈道时，旁白偷偷甩出白绳钩住第 5 阶吊顶板
        if (!stringAttached && (me.p.z < -45.5 || t2 > 14.0)) {
          stringAttached = true;
          stringG.visible = true;
          stringG.scale.y = .01;
          FX.creak();
          tween(.55, k => { stringG.scale.y = Math.max(.01, k); }, X.back);
          enqueueTalk('ec4', .35);
        }
        // 越过白绳板往前跳跃即挣断白绳
        if (stringAttached && !stringBroken && (me.p.z < -56.5 || t2 > 28.0)) {
          breakWhiteString();
        }

        // 不动手保底：高空上升气流载着玩家顺浮空家具板逐级上跃
        if (stillTime > 10.5 && t2 > 14.0) {
          let nextP = skyPlatforms.find(sp => sp.z < me.p.z - 1.2) || skyPlatforms[skyPlatforms.length - 1];
          if (nextP) {
            me.p.x = lerp(me.p.x, nextP.x, Math.min(1, dt * 2.2));
            me.p.z = lerp(me.p.z, nextP.z, Math.min(1, dt * 1.8));
            me.p.y = Math.max(me.p.y, lerp(me.p.y, nextP.y + .2, Math.min(1, dt * 3.6)));
          }
        }

        speakBridgeIfNeeded(['ec3b', 'ec4b', 'ec5b']);

        if ((me.p.z <= -69.5 && me.p.y >= 32.5 && t2 >= 45.0) || t2 >= 51.0) {
          if (me.p.z > -74.0) {
            me.p.set(0, TERRACE.y + .5, -77.5);
            me.v.set(0, 0, 0);
          }
          break;
        }
      }
      dropHit(stringMesh);

      // ======================================================================
      // 第 3 段（1:35–2:25）：云上钟摆台（算账与反转一：纸翻到底）
      // ======================================================================
      curSeg = 3;
      const seg3Start = G.T;
      prevLoopT = G.T;
      skyMoon.visible = false;
      moonTerrain.visible = true;
      moonCliff.visible = true;
      moonPebIM.visible = true;
      me.g = 3.6;
      me.jv = 4.9;
      enqueueTalk('ec6', .35);

      const launchLittleMoon = () => {
        if (littleMoon.launched) return;
        littleMoon.launched = true;
        FX.bump();
        FX.pop();
        me.shake = Math.max(me.shake, .06);
        littleMoon.vx = -.9;
        littleMoon.vy = 2.4;
        littleMoon.vz = -13.5;
        lightDustPath();
      };
      addHit(littleMoonMesh, 6.5, launchLittleMoon);

      let wlLaunched = false;
      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = Math.min(.05, Math.max(0, G.T - prevLoopT));
        prevLoopT = G.T;
        const t3 = G.T - seg3Start;

        // 碰撞踢动小月球
        if (!littleMoon.launched && Math.hypot(me.p.x - littleMoon.x, me.p.z - littleMoon.z) < .92 && Math.abs(me.p.y - littleMoon.y) < 1.5) {
          launchLittleMoon();
        }
        // 踩入自转小门圈被切线甩起高跳并点亮星道
        if (hasWlRing && !wlLaunched && Math.hypot(me.p.x - (-2.3), me.p.z - (-80.4)) < 1.75) {
          wlLaunched = true;
          FX.rise();
          me.v.set(.5, 6.2, -5.8);
          me.air = true;
          lightDustPath();
        }
        // 到 16 秒自动让星道微微亮起以防卡关
        if (!dustPathLit && (t3 > 16.0 || me.p.z < -88.5)) {
          lightDustPath();
        }

        // 不动手保底
        if (stillTime > 10.5 && t3 > 16.0) {
          if (!littleMoon.launched) launchLittleMoon();
          me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 1.8));
          me.p.z -= 2.4 * dt;
          me.p.y = Math.max(me.p.y, lerp(TERRACE.y, LEDGE.y, clamp((-86 - me.p.z) / 22, 0, 1)) + .2);
        }

        speakBridgeIfNeeded(['ec6b', 'ec6c', 'ec7b', 'ec7c']);

        // 踏上深空悬台边缘，触发反转 ec7
        if ((me.p.z <= -104.5 && me.p.y >= 38.5 && t3 >= 45.0) || t3 >= 50.0) {
          if (me.p.z > -106.5) {
            me.p.set(0, LEDGE.y + .2, -107.2);
            me.v.set(0, 0, 0);
          }
          break;
        }
      }
      dropHit(littleMoonMesh);

      // 反转一：翻纸声响了两下突然停住 —— 原来草稿只写到天花板
      FX.flip();
      yield .38;
      FX.flip();
      while (alive && busy()) yield 0;
      enqueueTalk('ec7', .35);
      while (alive && (!said.ec7 || busy())) yield 0;

      // ======================================================================
      // 第 4 段（2:25–3:25）：半空现拼安全桥 & 说“不”的抉择
      // ======================================================================
      curSeg = 4;
      const seg4Start = G.T;
      prevLoopT = G.T;
      me.g = 2.4;
      me.jv = 5.4; // 低重力足够轻松一跃跨越 11 米深空裂隙登上月亮

      // 旁白慌忙搬出走廊砖块在裂隙旁向右搭出暖光安全折返桥
      bridgeActive = true;
      bridgeG.visible = true;
      bridgeG.scale.setScalar(.01);
      warmPoint.position.set(bridgeOrigin.x + 3.5, LEDGE.y + 1.8, bridgeOrigin.z + 1.0);
      warmPoint.intensity = 3.2;
      FX.rise();
      tween(1.15, k => {
        bridgeG.scale.setScalar(Math.max(.01, ease(k)));
      }, X.back);
      enqueueTalk('ec8', .35);

      let clickedDoorObey = false;
      addHit(bridgeRedDoor, 24.0, () => {
        if (curSeg === 4 && !choice) clickedDoorObey = true;
      });
      // 点击桥面本身同样响应顺从踏上折返桥
      const bridgeEntrySlab = bridgePieces[0] && bridgePieces[0].o;
      if (bridgeEntrySlab) {
        addHit(bridgeEntrySlab, 9.0, () => {
          if (curSeg === 4 && !choice) clickedDoorObey = true;
        });
      }

      const kickAnchorMoon = () => {
        if (anchorMoonKicked || curSeg !== 4 || choice) return;
        anchorMoonKicked = true;
        FX.bump();
        tween(.9, k => {
          anchorMoonMesh.position.set(
            lerp(1.45, -4.5, k),
            LEDGE.y + .34 + Math.sin(k * Math.PI) * 2.2 - 1.5 * k,
            lerp(LEDGE.z - 2.6, -138, k)
          );
        });
        shatterSafeBridge();
        choice = 'no';
        // 给一个柔和的向前弧跃托力，确保脚下不留桥时直接划弧落上月亮
        me.v.set(-.2, 4.4, -7.8);
        me.air = true;
      };
      addHit(anchorMoonMesh, 6.5, kickAnchorMoon);

      let seg4IdleT = 0;
      let warnedEdge = false;
      for (;;) {
        yield 0;
        if (!alive) return;
        const dt = Math.min(.05, Math.max(0, G.T - prevLoopT));
        prevLoopT = G.T;
        const t4 = G.T - seg4Start;

        if (!said.ec9 && t4 > 7.5 && !busy()) {
          enqueueTalk('ec9', .35);
        }

        // 走近裂隙边缘时旁白急切喊停（ec10 [精彩]）
        if (!warnedEdge && me.p.z < LEDGE.z - 2.1 && me.p.x < 2.2) {
          warnedEdge = true;
          enqueueTalk('ec10', .30);
        }

        // 碰撞踢飞压桥小月球 -> 说“不”
        if (!anchorMoonKicked && Math.hypot(me.p.x - anchorMoonMesh.position.x, me.p.z - anchorMoonMesh.position.z) < .88 && Math.abs(me.p.y - anchorMoonMesh.position.y) < 1.3) {
          kickAnchorMoon();
          if (choice === 'no') break;
        }

        // 说“不”动作：跨出悬台往没有台阶的月亮深空大跳出去
        if (me.p.z < LEDGE.z - LEDGE.d * .5 - .85 && me.p.x < 3.0) {
          shatterSafeBridge();
          choice = 'no';
          if (me.v.z > -5.5) me.v.z = -6.8;
          if (me.v.y < 1.5) me.v.y = 2.6;
          break;
        }

        // 顺从动作：踏上安全折返桥向红门走去，或点击红门/桥头
        const distOnBridge = Math.hypot(me.p.x - bridgeOrigin.x, me.p.z - bridgeOrigin.z);
        if (clickedDoorObey || (me.p.x > 5.6 && distOnBridge > 1.8 && me.p.y < LEDGE.y + 1.5)) {
          choice = 'obey';
          break;
        }

        // 不动手挂机计时（使用真实 dt）
        const spH = Math.hypot(me.v.x, me.v.z);
        if (spH < .16 && !me.air) seg4IdleT += dt;
        else seg4IdleT = 0;

        if (!said.ec18 && (seg4IdleT >= 11.0 || t4 >= 34.0) && !busy() && !talkQ.length) {
          enqueueTalk('ec18', .35);
        }
        if ((seg4IdleT >= 25.0 && t4 >= 24.5) || t4 >= 42.0) {
          choice = 'idle';
          break;
        }

        if (said.ec9) speakBridgeIfNeeded(['ec9b', 'ec10b']);
      }

      dropHit(bridgeRedDoor);
      if (bridgeEntrySlab) dropHit(bridgeEntrySlab);
      dropHit(anchorMoonMesh);

      // ======================================================================
      // 第 5 段（3:25–4:15）：无词月面 / 暖屋归途
      // ======================================================================
      curSeg = 5;
      G.end.choice = choice;
      // 确保前 5 段结束后总耗时至少 ~235 秒（加上第 6 段 ~21 秒与淡白，全程稳落 4–6 分钟）
      const minTotalAfterSeg5 = 236.0;

      if (choice === 'obey') {
        // ---- 分支 A：顺从（沿暖光滑梯滑进关着窗帘的小屋，合上书本准时收工）
        slidingToCottage = true;
        me.on = false;
        bridgeRedDoor.open(1.75, .75);
        FX.ding();
        enqueueTalk('ec17', .35);

        const p0 = me.p.clone();
        yield tween(2.1, k => {
          const e = ease(k);
          me.p.x = lerp(p0.x, bridgeDoorPos.x, e);
          me.p.y = lerp(p0.y, bridgeDoorPos.y, e);
          me.p.z = lerp(p0.z, bridgeDoorPos.z, e);
        });
        yield fade(1, .55, '#f2eadc');
        inCottage = true;
        slidingToCottage = false;
        cottageG.visible = true;
        sunsetG.visible = false;
        applySkyGradient(0, true);
        X.sky(0xd9ccb8, 12, 48);
        X.sun(new V3(.2, 1, .3).normalize(), .85);
        X.hemi.color.setHex(0xffeacc);
        X.hemi.groundColor.setHex(0x8e7c66);
        X.hemi.intensity = 1.65;
        warmPoint.position.set(COTTAGE.x, COTTAGE.y + 2.6, COTTAGE.z - 4.2);
        warmPoint.intensity = 2.6;
        me.g = 15;
        me.jv = 4.6;
        me.p.set(COTTAGE.x, COTTAGE.y, COTTAGE.z - .4);
        me.yaw = 0;
        me.pitch = .02;
        yield fade(0, .75, '#f2eadc');
        me.on = true;

        // 桌前合上的书可点击微动（提示外面再无通往天上的口子）
        addHit(deskBook, 5.0, () => {
          FX.tick();
          tween(.35, k => { deskBook.rotation.y = .18 + Math.sin(k * Math.PI) * .12; });
          if (!said.ec17b && !busy() && !talkQ.length) enqueueTalk('ec17b', .25);
        });
        const seg5ObeyT = G.T;
        let seg5ObeyDoneT = 0;
        while (alive) {
          yield 0;
          speakBridgeIfNeeded(['ec17b']);
          if (said.ec17b && !busy() && !talkQ.length) {
            if (!seg5ObeyDoneT) seg5ObeyDoneT = G.T;
            if (G.T - seg5ObeyT >= 14.0 && G.T - seg5ObeyDoneT >= 4.2) break;
          }
        }
      } else if (choice === 'no') {
        // ---- 分支 B：说“不”（飞越黑渊落入月尘 -> 气急念天气 -> 6 秒故意安静 -> 认输自白）
        const seg5NoT = G.T;
        me.g = 1.9;
        me.jv = 3.1;
        warmPoint.intensity = 0;
        enqueueTalk('ec11', .35);

        // 确保玩家稳稳划过弧线落到月面环形山尘土中（使用真实 dt）
        const jumpT0 = G.T;
        let jpPrev = G.T;
        while (alive && (me.p.z > -128.0 || me.air) && G.T - jumpT0 < 4.5) {
          const jdt = Math.min(.05, Math.max(0, G.T - jpPrev));
          jpPrev = G.T;
          if (me.p.z > -129.0) me.p.z -= 7.2 * jdt;
          yield 0;
        }
        FX.step();
        while (alive && (!said.ec11 || busy())) yield 0;

        enqueueTalk('ec12', .35);
        while (alive && (!said.ec12 || busy())) yield 0;
        yield 1.0;
        enqueueTalk('ec12b', .35);
        while (alive && (!said.ec12b || busy())) yield 0;
        yield 1.0;
        enqueueTalk('ec13', .35);
        while (alive && (!said.ec13 || busy())) yield 0;

        // 方案写明的故意安静 6 秒：月尘慢慢落定，四周只有星海与缓慢旋转的地球
        inIntentionalSilence = true;
        const silT0 = G.T;
        while (alive && G.T - silT0 < 6.0) yield 0;
        inIntentionalSilence = false;
        lastVoiceEndT = G.T;

        enqueueTalk('ec14', .35);
        while (alive && (!said.ec14 || busy())) yield 0;
        yield 1.4;
        enqueueTalk('ec15', .35);
        while (alive && (!said.ec15 || busy())) yield 0;

        let seg5NoDoneT = 0;
        while (alive) {
          yield 0;
          speakBridgeIfNeeded(['ec15b', 'ec15c']);
          if (said.ec15c && !busy() && !talkQ.length) {
            if (!seg5NoDoneT) seg5NoDoneT = G.T;
            if (G.T - seg5NoT >= 46.0 && (G.T - stageStartT >= minTotalAfterSeg5 || G.T - seg5NoDoneT >= 4.2)) break;
          }
        }
      } else {
        // ---- 分支 C：不动手挂机（羽毛般被风吹落月面浅坑，安全桥仍完整悬在半空）
        const seg5IdleT = G.T;
        me.on = false;
        me.g = 1.9;
        me.jv = 3.1;
        warmPoint.intensity = 2.0;
        FX.rise();
        enqueueTalk('ec19', .35);
        const p0 = me.p.clone();
        const landX = -12.0, landZ = -138.0, landY = moonHeightAt(landX, landZ);
        yield tween(4.6, k => {
          const e = ease(k);
          me.p.x = lerp(p0.x, landX, e);
          me.p.z = lerp(p0.z, landZ, e);
          me.p.y = lerp(p0.y, landY, e) + Math.sin(k * Math.PI) * 3.8;
          me.yaw = lerp(me.yaw, -.32, .03);
        });
        FX.step();
        me.on = true;
        while (alive && (!said.ec19 || busy())) yield 0;
        yield 1.6;
        enqueueTalk('ec15', .35);
        while (alive && (!said.ec15 || busy())) yield 0;

        let seg5IdleDoneT = 0;
        while (alive) {
          yield 0;
          speakBridgeIfNeeded(['ec19b']);
          if (said.ec19b && !busy() && !talkQ.length) {
            if (!seg5IdleDoneT) seg5IdleDoneT = G.T;
            if (G.T - seg5IdleT >= 22.0 && (G.T - stageStartT >= minTotalAfterSeg5 || G.T - seg5IdleDoneT >= 4.2)) break;
          }
        }
      }

      // ======================================================================
      // 第 6 段（4:15–5:05）：最后画面、自由漫步、慢慢变白、yield* K.home(0)
      // ======================================================================
      curSeg = 6;
      const seg6Start = G.T;

      if (choice === 'no') enqueueTalk('ec16', .35);
      else if (choice === 'idle') enqueueTalk('ec20', .35);

      // 最后画面停住以后让玩家随便走 20 秒左右（保证衔接不超 8 秒）
      let seg6TailDoneT = 0;
      while (alive && G.T - seg6Start < 21.0) {
        yield 0;
        if (choice === 'no') {
          if (!said.ec20 && G.T - seg6Start > 4.5 && !busy() && !talkQ.length) {
            enqueueTalk('ec20', .35);
          }
          if (said.ec20) speakBridgeIfNeeded(['ec16b']);
          if (said.ec16b && !busy() && !talkQ.length) {
            if (!seg6TailDoneT) seg6TailDoneT = G.T;
            if (G.T - seg6TailDoneT >= 4.8 && G.T - seg6Start >= 15.0) break;
          }
        } else if (choice === 'obey') {
          speakBridgeIfNeeded(['ec17c']);
          if (said.ec17c && !busy() && !talkQ.length) {
            if (!seg6TailDoneT) seg6TailDoneT = G.T;
            if (G.T - seg6TailDoneT >= 4.8) break;
          }
        } else {
          if (said.ec20) speakBridgeIfNeeded(['ec19c']);
          if (said.ec19c && !busy() && !talkQ.length) {
            if (!seg6TailDoneT) seg6TailDoneT = G.T;
            if (G.T - seg6TailDoneT >= 4.8 && G.T - seg6Start >= 14.0) break;
          }
        }
      }

      if (!alive) return;

      // 等待最后一句旁白自然落音，再慢慢变白，然后 yield* K.home(0)
      fadeOutStarted = true;
      const waitVoiceT = G.T;
      while (alive && (busy() || talkQ.length) && G.T - waitVoiceT < 5.0) {
        yield 0;
      }

      L.endCDone = 1;
      L.endCChoice = choice;

      me.on = false;
      yield fade(1, 2.4, '#ffffff');
      cleanup();
      if (typeof home === 'function') {
        yield* home(0);
      }
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
};

/*
===============================================================================
一、三种走法各怎么操作
===============================================================================
1. 顺从（obey）：
   - 前 3 段沿黄昏走廊屋脊高跳越过断口，踩着浮空家具云海栈道（挣断/跳过白绳）登上云上钟摆台，踢动小月球（或踩入自转小门圈）点亮银白月尘跳道走进第 4 段深空悬台。
   - 第 4 段旁白向右下方搭起暖光“安全折返滑梯桥”后，顺着走上折返桥（或直接点一下桥头/远端的“终点”红门），即可滑入关着窗帘的小屋，听旁白准时收工，自由在屋里走 20 秒后淡白回主走廊。
2. 说“不”（no）：
   - 全程无任何按钮与提示文字。到第 4 段深空悬台看见暖光折返桥后，无视折返桥，面向前方的巨大月亮直接跨越悬台边缘跳进深空裂隙，或者走近踢飞/点击压在桥头的那颗 34 厘米小月球。
   - 折返桥瞬间散成漫天星带砖块，旁白气急念天气后陷入 6 秒无词留白，接着认输自白并用“我”看远方蓝绿地球；最后可在低重力月面自由跳走、踢红苹果、看绿路牌 20 秒后淡白退场。
3. 不动手（idle）：
   - 进入 `end_c` 后全程不操作也不会卡死：第 1–3 段在停留超过约 10–12 秒后，高空微风会温柔牵引主角自动越过屋脊与浮空家具板、点亮月尘跳道来到第 4 段悬台。
   - 在第 4 段静止站立满 25 秒，残余低重力微风会将主角像羽毛一样吹进月亮外围一个避风浅坑，身后安全桥完整悬在半空；醒来后仍可自由在月面散步 20 秒后淡白退场。

二、我自己没把握的地方
===============================================================================
1. 无配音时的台词节奏与总时长平衡：
   - 当未挂载 `VO` 语音文件时，宿主 `game.js` 走 `guess()` 估算每句字幕时长；为确保任何走法下绝不出现超过 8 秒的无声冷场，本模块除 `ec1..ec20`（及第 5 段说“不”写明的 6 秒故意安静）外，在 `5.2` 秒空闲阈值处穿插了《不准时》专属补句（`ec1b`..`ec19c`，共 20 句），每句仅说一次且按三路走法独立分配。
2. 移动端虚拟摇杆与“点一下互动 / 空中微调”的边界：
   - 宿主 `game.js` 在屏幕右半区 `touchend` 会自动把非点击热区的轻点判作跳跃，而本模块在捕获阶段先以 `(clientX, clientY)` 做射线拾取（白绳、小月球、红苹果、折返桥红门等），命中时通过 `stopImmediatePropagation()` 阻止误跳；若第 2 段玩家正站在白绳正前方想原地起跳而非断绳，屏幕射线恰好对准白绳时可能优先触发断绳动作（同样可推进剧情，不会卡死）。
3. `K.talk` 与渐变穹顶在极低端移动设备上的兼容性：
   - 实查 `game.js` 的 `KIT` 仅暴露 `say`/`busy`/`hush` 而无 `K.talk`，本文件已对 `typeof K.talk === 'function'` 做先判后调并自建串行协程队列；天空穹顶仅在海拔变化超过 `0.5%` 时才重算 825 个顶点颜色并上传一次 GPU，云海与月石全部采用 `InstancedMesh` 合并 Draw Call 且阴影光源只保留宿主 `sun` 一盏，理论上可在手机端维持 60 帧，但尚未在真机低端 GPU 上实测极限填充率。
===============================================================================
*/

// 结局 D《满分》（end_d｜味道：吵、荒唐）—— 对应 ends2.txt 的 D 部分（六段推进、三种走法、全长约 4–5.5 分钟）
// 接口：window.PLAY_end_d = K => ({ run: function* () {...}, when: L => true })
//
// 暴露进度：G.end = { seg, choice, t }
//   seg:    1..6（当前段号）
//   choice: null | 'no' | 'obey' | 'idle'（当前走法）
//   t:      本结局已运行秒数
window.PLAY_end_d = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, home, tile, X } = K;
  const V3 = T3.Vector3;
  const V2 = T3.Vector2;
  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x * x * (3 - 2 * x);
  const mem = () => G.L || (G.L = {});

  // ends2.txt 原版 20 句（ed1..ed20）+ 防超过 8 秒冷场的段内接话（绝不覆盖宿主已有 LINES）
  const ED_LINES = {
    ed1:  ['Listen to that applause! Not an empty seat…|well, technically they\'re all empty.', '听听这掌声！全场座无虚席……|嗯，按理说椅子上是没坐人。'],
    ed2:  ['One hundred percent! Unanimous again!|Mind your elbows, the crowd is pressing in.', '百分百！又是全票通过！|留神胳膊肘，热心观众快挤上来了。'],
    ed3:  ['Remember that card marked four?|We gilded it! Now it means top marks.', '还记得前头那块写着“四”的木牌吗？|我给它镀了金！现在它专指一百分。'],
    ed4:  ['Even your little complaints earlier…|the hall voted them charming, extra points!', '连你早先挑过的那些刺……|全场一致认为那是真性情，照样给你加分！'],
    ed5:  ['Don\'t look under the podium!|Those two stars on my desk are samples.', '别往讲台底下瞎瞄！|我桌上放的那两颗金星，是厂家样品。'],
    ed6:  ['Hit another praise pillar, Wright!|Look at those chairs climbing up the ceiling!', '再去碰一根赞美柱吧，莱特！|瞧那些椅子，高兴得都快爬上天花板了！'],
    ed7:  ['Up to the gold chair now.|Sit down, stamp the page, never leave!', '迈上这把金椅子吧。|坐稳了，盖上章，一辈子都别走了！'],
    ed8:  ['Why aren\'t you sitting? Everybody\'s waiting!|The applause is getting awfully loud in here.', '怎么还不落座？大伙儿可都干等着呢！|这屋里的掌声，再拍下去耳朵都要震聋了。'],
    ed9:  ['Don\'t touch that dusty grey chair!|It\'s ugly, and it ruins the symmetry!', '千万别动那把沾灰的破椅子！|难看死了，多破坏全场对称啊！'],
    ed10: ['Put the stamp down, Wright! I\'m begging you!|One clap more, and we\'re home!', '把印章放下，莱特！我真求你了！|再多忍一声掌声，咱们就体体面面回家了！'],
    ed11: ['…I don\'t like you like this.', '……我不喜欢你这样。'],
    ed12: ['Happy now? Everybody\'s gone quiet.|Cold in this hall, isn\'t it? Terrible draughts.', '这下如愿了？全场人都叫你晾这儿了。|这大屋子真够冷的，门缝风钻得难受。'],
    ed13: ['Go on, take your wide empty road.|Don\'t expect a single clap out there.', '走吧，走你那条没人鼓掌的宽大马路去。|出去了可别指望谁替你拍半下巴掌。'],
    ed14: ['The stone\'s uneven. The sky\'s too bright.|Proper stories stay indoors out of the sun.', '石板铺得歪，外头日头也晒得刺眼。|正经故事都该待在屋里头，谁出来吹风啊。'],
    ed15: ['…Walked quite a way, haven\'t we?|I suppose the chairs were getting crowded.', '……不知不觉，倒也走出挺远一段路了。|不过话又说回来，屋里那些椅子确实挤得慌。'],
    ed16: ['Anyway, as Wright walked down that wide road…|oh, ignore me, I just like the sound.', '话说回来，莱特走在宽敞的大路上……|算了，别理我，我就是嘴闲不住爱念叨。'],
    ed17: ['Ten thousand chairs, all cheering for Wright!|Wait, I can barely see your face now!', '一万把椅子，齐刷刷给莱特叫好！|等等，金纸叠太高，我都快看不见你脸了！'],
    ed18: ['Standing still? Ah, modest to a fault!|Give the hero a nudge onto the stage.', '原地站着不动？哎呀，太谦虚了！|大伙儿搭把手，把主角请上台去！'],
    ed19: ['Too lazy even to take a prize.|Fine, half a door, and keep the folding chairs.', '连领个奖都犯懒，真服了你了。|行，给你开半扇门，边上那两排折叠椅你自己留着吧。'],
    ed20: ['Look at that fresh sign by the kerb.|Days since last “no”: zero.', '瞧瞧路边刚刷上白漆的新牌子。|上头写着：距离上次说“不”已有天数，零。'],
    // 仅在单段停留/挂机等待/20 秒收尾自由漫步期间防超过 8 秒冷场的段内短接话
    ed1b: ['Keep stepping forward, Wright.|Every plank here has been pre-approved.', '继续往前走吧，莱特。|这儿每块地板都是提前投过票的。'],
    ed6b: ['Another shower of gold for you.|The grand podium is straight ahead.', '又是一阵满堂金礼花！|金光高台就在正前头了。'],
    ed8b: ['The red ink is still wet on the pad.|Just one polite little sit-down.', '印泥还湿着呢。|只要体面地往金椅子上一坐就行。'],
    ed17b:['Higher and higher, all gold and cheers!|Isn\'t this every hero\'s dream?', '越叠越高，满眼全是金光和叫好！|这不正是主角梦寐以求的排场吗？'],
    ed20b:['Walk anywhere you please out here.|Nobody\'s keeping score any more.', '外头随便往哪儿走都行。|这儿再没人拿着满分牌记账了。'],
    ed21: ['Look at those yellow hundred plaques shining!|Every single wall agrees with you.', '瞧两面墙上那些亮黄的一百分牌子！|满屋子砖头瓦块都举手赞成你。'],
    ed22: ['The front row just edged closer again.|Through that gold arch, Wright, hurry up.', '前排那几溜椅子又往前凑了半步。|快穿过前头那道金框拱门吧，莱特。'],
    ed23: ['Even those golden apples on the velvet agree!|Look up, the ceiling chairs are nodding faster.', '连绒布台子上的镀金苹果都夸你呢！|抬头瞧，天花板那圈椅子点得更欢了。'],
    ed24: ['Three gold steps, all carpeted in red.|Just climb straight up to the big seat.', '三层金台阶，红毯铺得平平整整。|直接迈上去坐那把大椅子就行。'],
    ed25: ['Ignore those stacked chairs behind the throne.|Nobody needs that red door anyway.', '别管大椅子后头叠成堆的那些空椅。|反正那扇红门留着也没什么用。'],
    ed26: ['Awful chill in this hall all of a sudden.|And look how crooked these wooden chairs sit.', '这屋里怎么说冷就冷下来了。|再瞧地上这些木头椅子，摆得东倒西歪的。'],
    ed27: ['Damp weather makes every chair leg creak.|Not a single decent backrest in the room.', '天气一潮，每条椅子腿都吱呀乱响。|满屋子找不出半张像样的靠背。'],
    ed28: ['Biting draught coming straight under the door.|Those stacked chairs look downright shabby now.', '门底下的冷风直往裤脚里灌。|后头那堆叠着的椅子，这会儿看着真寒碜。'],
    ed29: ['Dreadful air in here, far too dry.|Two hundred empty chairs, and every cushion flat.', '屋里这空气干巴巴的，闷得慌。|两百把空椅子，垫子全坐塌了似的。'],
    ed30: ['Sharp wind out here, right in your face.|Least those noisy chairs stayed behind us.', '外头这风硬得很，直往脸上吹。|好歹屋里那些吵人的椅子没跟出来。'],
    ed31: ['Tall cypress trees along both sides now.|The blue hills sit awfully far off.', '大路两边一排排全是高柏树。|前头那些淡蓝山影看着还远着呢。'],
    ed32: ['Fresh white paint on that wooden board.|Funny how quiet the stones sound out here.', '那块木牌上的白漆瞧着刚干透。|怪了，脚底石板声在这儿听着还挺清静。']
  };

  const ensureLines = () => {
    const tb = (X && X.L) || (typeof window !== 'undefined' && window.LINES);
    if (!tb) return;
    for (const k in ED_LINES) if (!tb[k]) tb[k] = ED_LINES[k];
  };
  ensureLines();

  // 合并多个 BoxGeometry 为单几何体，使上百把椅子/树木仅占 1 个 InstancedMesh DrawCall
  const mergeBoxes = parts => {
    const pos = [], norm = [], uv = [], idx = [];
    let vOff = 0;
    for (const [w, h, d, x, y, z] of parts) {
      const g = new T3.BoxGeometry(w, h, d);
      const p = g.attributes.position.array;
      const n = g.attributes.normal.array;
      const u = g.attributes.uv.array;
      const ix = g.index.array;
      for (let i = 0; i < p.length; i += 3) {
        pos.push(p[i] + x, p[i + 1] + y, p[i + 2] + z);
        norm.push(n[i], n[i + 1], n[i + 2]);
      }
      for (let i = 0; i < u.length; i++) uv.push(u[i]);
      for (let i = 0; i < ix.length; i++) idx.push(ix[i] + vOff);
      vOff += p.length / 3;
      g.dispose();
    }
    const out = new T3.BufferGeometry();
    out.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new T3.Float32BufferAttribute(norm, 3));
    out.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    out.setIndex(idx);
    return out;
  };

  const CHAIR_PARTS = [
    [.50, .055, .50, 0, .46, 0],
    [.50, .54, .05, 0, .79, .225],
    [.05, .44, .05, -.21, .22, -.21],
    [.05, .44, .05,  .21, .22, -.21],
    [.05, .44, .05, -.21, .22,  .21],
    [.05, .44, .05,  .21, .22,  .21]
  ];

  // 程序化 WebAudio 掌声合成器：支持旁白自动让声、说“不”0ms 干脆掐断、4 秒死寂灯丝微嗡
  const createApplause = () => {
    let ctx = null, master = null, appBus = null, bedGain = null, buzzGain = null;
    let bedSrc = null, buzzSrcA = null, buzzSrcB = null;
    let active = true, targetLevel = 0.25, curDuck = 1, clapAcc = 0, closed = false, cheerT = 0;

    const init = () => {
      if (ctx || closed) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.85;
        master.connect(ctx.destination);

        appBus = ctx.createGain();
        appBus.gain.value = 0;
        appBus.connect(master);

        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        let b0 = 0, b1 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = b0 * 0.94 + w * 0.06;
          b1 = b1 * 0.72 + w * 0.28;
          ch[i] = w * 0.52 + b1 * 0.35 + b0 * 0.25;
        }
        init.buf = buf;

        bedSrc = ctx.createBufferSource();
        bedSrc.buffer = buf;
        bedSrc.loop = true;
        const fLow = ctx.createBiquadFilter();
        fLow.type = 'bandpass'; fLow.frequency.value = 880; fLow.Q.value = 0.85;
        const fHi = ctx.createBiquadFilter();
        fHi.type = 'bandpass'; fHi.frequency.value = 2050; fHi.Q.value = 1.05;
        bedGain = ctx.createGain();
        bedGain.gain.value = 0.16;
        bedSrc.connect(fLow).connect(bedGain);
        bedSrc.connect(fHi).connect(bedGain);
        bedGain.connect(appBus);
        bedSrc.start();

        // 4 秒死寂专用冷光灯丝微弱嗡鸣
        buzzGain = ctx.createGain();
        buzzGain.gain.value = 0;
        buzzGain.connect(master);
        buzzSrcA = ctx.createOscillator();
        buzzSrcA.type = 'sawtooth';
        buzzSrcA.frequency.value = 120;
        const bzF = ctx.createBiquadFilter();
        bzF.type = 'bandpass'; bzF.frequency.value = 220; bzF.Q.value = 2.5;
        buzzSrcB = ctx.createOscillator();
        buzzSrcB.type = 'sine';
        buzzSrcB.frequency.value = 2480;
        const bzHiG = ctx.createGain();
        bzHiG.gain.value = 0.16;
        buzzSrcA.connect(bzF).connect(buzzGain);
        buzzSrcB.connect(bzHiG).connect(buzzGain);
        buzzSrcA.start();
        buzzSrcB.start();
      } catch (e) {}
    };

    const resume = () => {
      try { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => 0); } catch (e) {}
    };

    const spawnClap = (vol, bright) => {
      if (!ctx || !appBus || !active || ctx.state !== 'running') return;
      try {
        const t = ctx.currentTime;
        const s = ctx.createBufferSource();
        s.buffer = init.buf;
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = (bright ? 1650 : 1050) + Math.random() * 1150;
        f.Q.value = 1.2 + Math.random() * 1.1;
        const g = ctx.createGain();
        const dur = 0.028 + Math.random() * 0.032;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
        s.connect(f).connect(g).connect(appBus);
        s.start(t, Math.random() * 1.5, dur + 0.01);
      } catch (e) {}
    };

    const spawnCheer = vol => {
      if (!ctx || !appBus || !active || ctx.state !== 'running') return;
      try {
        const t = ctx.currentTime;
        const s = ctx.createBufferSource();
        s.buffer = init.buf;
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(520 + Math.random() * 180, t);
        f.frequency.exponentialRampToValueAtTime(780 + Math.random() * 200, t + 0.45);
        f.Q.value = 2.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
        s.connect(f).connect(g).connect(appBus);
        s.start(t, Math.random() * 1.0, 0.7);
      } catch (e) {}
    };

    return {
      init,
      resume,
      setLevel: v => { targetLevel = clamp(v, 0, 1.5); },
      burstCheer: () => {
        if (!active) return;
        spawnCheer(0.18);
        for (let i = 0; i < 6; i++) spawnClap(0.16, true);
        if (FX && FX.pop) FX.pop();
      },
      // 说“不”掀翻瞬间：立刻断开整条掌声总线，零残响干脆掐断
      cutDead: () => {
        active = false;
        targetLevel = 0;
        clapAcc = 0;
        if (!ctx) return;
        try {
          const t = ctx.currentTime;
          if (appBus) {
            appBus.gain.cancelScheduledValues(t);
            appBus.gain.setValueAtTime(0, t);
            try { appBus.disconnect(); } catch (e) {}
            appBus = null;
          }
        } catch (e) {}
      },
      setBuzz: v => {
        if (!ctx || !buzzGain) return;
        try {
          buzzGain.gain.setTargetAtTime(clamp(v, 0, 0.05), ctx.currentTime, 0.05);
        } catch (e) {}
      },
      tick: (dt, isBusy, muted) => {
        if (closed || !ctx) return;
        try {
          const t = ctx.currentTime;
          if (master) master.gain.setTargetAtTime(muted ? 0 : 0.85, t, 0.05);
          if (!active || !appBus) return;
          // 旁白开口时迅速压低到 22%，确保掌声绝不盖过旁白
          const wantDuck = isBusy ? 0.22 : 1.0;
          curDuck = lerp(curDuck, wantDuck, Math.min(1, dt * (isBusy ? 15 : 4)));
          const eff = targetLevel * curDuck;
          appBus.gain.setTargetAtTime(clamp(eff * 0.22, 0, 0.30), t, 0.06);
          if (bedGain) {
            const swell = 0.72 + 0.28 * Math.sin(t * 2.1) * Math.cos(t * 0.85);
            bedGain.gain.setTargetAtTime(clamp(eff * 0.24 * swell, 0, 0.34), t, 0.08);
          }
          if (!muted && eff > 0.04 && ctx.state === 'running') {
            const rate = 4 + targetLevel * 22;
            clapAcc += dt * rate;
            let cap = 3;
            while (clapAcc >= 1 && cap-- > 0) {
              clapAcc -= 1;
              spawnClap(clamp(0.11 + eff * 0.14, 0.05, 0.26), Math.random() < 0.55);
            }
            if (clapAcc > 3) clapAcc = 0;
            cheerT += dt;
            if (targetLevel > 0.55 && cheerT > 1.8) {
              cheerT = 0;
              if (Math.random() < 0.65) spawnCheer(clamp(0.08 * eff, 0.02, 0.14));
            }
          }
        } catch (e) {}
      },
      dispose: () => {
        if (closed) return;
        closed = true;
        active = false;
        try { if (bedSrc) bedSrc.stop(); } catch (e) {}
        try { if (buzzSrcA) buzzSrcA.stop(); } catch (e) {}
        try { if (buzzSrcB) buzzSrcB.stop(); } catch (e) {}
        try { if (appBus) appBus.disconnect(); } catch (e) {}
        try { if (buzzGain) buzzGain.disconnect(); } catch (e) {}
        try { if (master) master.disconnect(); } catch (e) {}
        try { if (ctx) ctx.close().catch(() => 0); } catch (e) {}
        ctx = null;
      }
    };
  };

  function* play() {
    ensureLines();
    G.stage = G.route = 'end_d';
    me.on = false;
    hush();

    const fadeEl = $('#fade');
    const curOp = +(fadeEl && fadeEl.style.opacity || 0);
    if (curOp < 0.92) yield fade(1, 0.45, '#efece6');

    // clearWorld() 会清空全局 tasks，清场后立即用 run(stage()) 启动本结局主协程
    X.clearWorld();
    run(stage());
  }

  function* stage() {
    ensureLines();
    const W = X.W;
    const L = mem();
    const prevLast = G.last;
    const prevLoop = G.loop;

    G.stage = G.route = 'end_d';
    G.last = prevLast;
    G.loop = prevLoop;
    X.H = { solid: false, walls: [], Ln: 185 };

    const t0 = G.T;
    const prog = G.end = { seg: 1, choice: null, t: 0 };

    me.p.set(0, 0, 4.0);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = 0;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 15;
    me.jv = 4.6;
    me.on = false;

    // 统一追踪自建几何体、材质、贴图与对象，退场彻底释放（绝不释放 K.M 共享材质）
    const ownGeos = [];
    const ownMats = [];
    const ownTexs = [];
    const ownObjs = [];
    const domEls = [];
    const trackGeo = g => { ownGeos.push(g); return g; };
    const trackMat = m => { ownMats.push(m); return m; };
    const trackTex = t => { ownTexs.push(t); return t; };
    const mkMat = (Cls, opt) => trackMat(new Cls(opt));

    // ---- 1. 有机质感材质与程序化贴图（避免塑料感与单调灰，且兼容 K.tile 平铺）
    const texTex = (w, h, fn, rep) => {
      let t;
      if (X.canvasTex) {
        t = X.canvasTex(w, h, fn, rep);
      } else {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        fn(c.getContext('2d'), w, h);
        t = new T3.CanvasTexture(c);
        t.colorSpace = T3.SRGBColorSpace;
        if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(...rep); }
      }
      return trackTex(t);
    };

    const marbleTex = texTex(512, 512, (g, w, h) => {
      g.fillStyle = '#ddd5c5';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = i % 3 === 0 ? 'rgba(170,156,136,.32)' : i % 3 === 1 ? 'rgba(250,244,234,.44)' : 'rgba(128,114,96,.18)';
        g.fillRect(R() * w, R() * h, 2 + R() * 8, 2 + R() * 8);
      }
      g.strokeStyle = 'rgba(108,94,76,.26)';
      g.lineWidth = 3;
      g.strokeRect(2, 2, w - 4, h - 4);
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    }, [1, 1]);

    const carpetTex = texTex(256, 256, (g, w, h) => {
      g.fillStyle = '#8b241d';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = i % 2 ? 'rgba(170,58,42,.24)' : 'rgba(62,13,9,.22)';
        g.fillRect(R() * w, R() * h, 2, 4);
      }
      g.fillStyle = '#d8a948';
      g.fillRect(0, 0, 14, h);
      g.fillRect(w - 14, 0, 14, h);
      g.fillStyle = '#5e1712';
      g.fillRect(16, 0, 4, h);
      g.fillRect(w - 20, 0, 4, h);
    }, [1, 1]);

    const stoneTex = texTex(512, 512, (g, w, h) => {
      g.fillStyle = '#7c8791';
      g.fillRect(0, 0, w, h);
      const cols = 4, rows = 4, cw = w / cols, ch = h / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const v = 116 + Math.floor(R() * 24);
          g.fillStyle = `rgb(${v - 6},${v + 3},${v + 11})`;
          g.fillRect(c * cw + off + 3, r * ch + 3, cw - 6, ch - 6);
          g.fillStyle = 'rgba(255,255,255,.07)';
          g.fillRect(c * cw + off + 5, r * ch + 5, cw - 10, 4);
        }
      }
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = i % 2 ? 'rgba(38,46,54,.14)' : 'rgba(222,234,242,.12)';
        g.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 4);
      }
    }, [1, 1]);

    const grassTex = texTex(256, 256, (g, w, h) => {
      g.fillStyle = '#6c7d64';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = i % 3 === 0 ? 'rgba(84,102,76,.46)' : i % 3 === 1 ? 'rgba(134,150,114,.34)' : 'rgba(56,66,52,.36)';
        g.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 5);
      }
    }, [1, 1]);

    const creamWallMat  = mkMat(T3.MeshStandardMaterial, { color: 0xebe2d1, roughness: 0.90 });
    const wainscotMat   = mkMat(T3.MeshStandardMaterial, { color: 0xc5b294, roughness: 0.80 });
    const marbleMat     = mkMat(T3.MeshStandardMaterial, { map: marbleTex, roughness: 0.74 });
    const carpetMat     = mkMat(T3.MeshStandardMaterial, { map: carpetTex, roughness: 0.92 });
    const chairWoodMat  = mkMat(T3.MeshStandardMaterial, { color: 0x994a34, roughness: 0.72 });
    const chairGoldMat  = mkMat(T3.MeshStandardMaterial, { color: 0xd4a43c, roughness: 0.40, metalness: 0.54 });
    const chairGreyMat  = mkMat(T3.MeshStandardMaterial, { color: 0x676560, roughness: 0.94 });
    const foldChairMat  = mkMat(T3.MeshStandardMaterial, { color: 0x59636b, roughness: 0.66, metalness: 0.30 });
    const goldMat       = mkMat(T3.MeshStandardMaterial, { color: 0xd8a438, roughness: 0.38, metalness: 0.62, emissive: 0x68480c, emissiveIntensity: 0.14 });
    const velvetMat     = mkMat(T3.MeshStandardMaterial, { color: 0x7a1e18, roughness: 0.90 });
    const confettiMat   = mkMat(T3.MeshBasicMaterial, { color: 0xf6c94d, side: T3.DoubleSide });
    const dustSparkMat  = mkMat(T3.MeshBasicMaterial, { color: 0xffd764, transparent: true, opacity: 0.92 });
    const stoneRoadMat  = mkMat(T3.MeshStandardMaterial, { map: stoneTex, roughness: 0.86 });
    const grassMat      = mkMat(T3.MeshStandardMaterial, { map: grassTex, roughness: 0.96 });
    const hillNearMat   = mkMat(T3.MeshStandardMaterial, { color: 0x687e6b, roughness: 0.95 });
    const hillMidMat    = mkMat(T3.MeshStandardMaterial, { color: 0x778f9c, roughness: 0.97 });
    const hillFarMat    = mkMat(T3.MeshStandardMaterial, { color: 0x98b3c8, roughness: 1.0 });
    const treeLeafMat   = mkMat(T3.MeshStandardMaterial, { color: 0x486250, roughness: 0.90 });
    const treeTrunkMat  = mkMat(T3.MeshStandardMaterial, { color: 0x5c4738, roughness: 0.92 });
    const cloudMat      = mkMat(T3.MeshBasicMaterial, { color: 0xf8fbff, transparent: true, opacity: 0.62, depthWrite: false });
    const stonePostMat  = mkMat(T3.MeshStandardMaterial, { color: 0xb6bcc1, roughness: 0.86 });
    const shadowAlcMat  = mkMat(T3.MeshBasicMaterial, { color: 0x384554, transparent: true, opacity: 0.28, depthWrite: false });
    const poolGlowMat   = mkMat(T3.MeshBasicMaterial, { color: 0xfff0cc, transparent: true, opacity: 0.22, depthWrite: false, blending: T3.AdditiveBlending });
    const darkScreenMat = mkMat(T3.MeshStandardMaterial, { color: 0x202328, roughness: 0.55 });
    const paintBucketMat= mkMat(T3.MeshStandardMaterial, { color: 0xd8dce0, roughness: 0.5, metalness: 0.35 });

    const chairGeo = trackGeo(mergeBoxes(CHAIR_PARTS));

    // 检查 G.ledger 旧账（供第 2 段镀金展台呈现“反差萌加分”）
    const hasLedger = key => Array.isArray(G.ledger) && G.ledger.some(it => it && it.key === key);
    const hasOldCritique = hasLedger('cut_star') || hasLedger('said_no') || G.bad > 0;

    // ---- 2. 分段搭建六个视觉截然不同的连续空间（沿 -Z 一直往前走）

    // === 第 1 段：掌声迎宾道（z: +6 .. -32，暖金+红毯+160 把步步夹紧的木椅方阵+亮黄奖牌）
    const SEG1_W = 18.4, SEG1_Z0 = 6.0, SEG1_Z1 = -32.0;
    const s1Len = SEG1_Z0 - SEG1_Z1, s1MidZ = (SEG1_Z0 + SEG1_Z1) / 2;
    const f1 = tile(box(SEG1_W, .16, s1Len, marbleMat, 0, -.08, s1MidZ, W), SEG1_W, s1Len);
    f1.castShadow = false;
    const c1 = tile(box(2.8, .022, s1Len - 1.2, carpetMat, 0, .011, s1MidZ, W), 2.8, s1Len - 1.2);
    c1.castShadow = false;

    box(SEG1_W + .4, 5.4, .24, creamWallMat, 0, 2.7, SEG1_Z0 + .12, W);
    for (const s of [-1, 1]) {
      box(.24, 5.4, s1Len, creamWallMat, s * (SEG1_W / 2 + .12), 2.7, s1MidZ, W);
      box(.08, 1.05, s1Len, wainscotMat, s * (SEG1_W / 2 - .02), .525, s1MidZ, W);
      for (let z = 3.5; z > -30; z -= 6.5) {
        box(.16, 5.2, .28, M.trim, s * (SEG1_W / 2 - .06), 2.6, z, W).castShadow = false;
        const bd = label([['100', .34, .46, '#b3382a', 800], ['满分 · YES!', .78, .24, '#2b2a28', 700]], 1.45, .92, { bg: '#f6d865', bar: '#d99a26' });
        bd.position.set(s * (SEG1_W / 2 - .03), 2.65, z - 3.2);
        bd.rotation.y = -s * Math.PI / 2;
        W.add(bd);
      }
    }
    box(SEG1_W, .14, s1Len, M.panel, 0, 5.4, s1MidZ, W).castShadow = false;
    for (let z = 2; z > -31; z -= 5.2) {
      box(2.8, .04, .55, M.lamp, 0, 5.31, z, W).castShadow = false;
      const p = new T3.Mesh(trackGeo(new T3.CircleGeometry(2.6, 20)), poolGlowMat);
      p.rotation.x = -Math.PI / 2; p.position.set(0, .025, z); W.add(p);
    }

    // 第 1 段尽头金框拱门与实体双开红金闸门（z = -32，彻底告别隐形空气墙）
    for (const s of [-1, 1]) {
      box(6.4, 5.4, .4, creamWallMat, s * 6.0, 2.7, -32.0, W);
      box(.24, 3.8, .55, goldMat, s * 2.8, 1.9, -32.0, W);
    }
    box(5.8, 1.6, .4, creamWallMat, 0, 4.6, -32.0, W);
    box(5.8, .24, .55, goldMat, 0, 3.8, -32.0, W);
    const archLbl1 = label([['一致同意', .38, .44, '#fff8ea', 800], ['100% UNANIMOUS', .78, .22, '#f6d865', 600]], 3.2, .75, { bg: '#7d241c' });
    archLbl1.position.set(0, 4.45, -31.76); W.add(archLbl1);

    const mkDoubleGate = (gz, wHalf, h) => {
      const lPiv = new T3.Group(), rPiv = new T3.Group();
      lPiv.position.set(-wHalf, 0, gz);
      rPiv.position.set( wHalf, 0, gz);
      box(wHalf - .06, h, .12, velvetMat,  wHalf / 2, h / 2, 0, lPiv);
      box(wHalf - .06, h, .12, velvetMat, -wHalf / 2, h / 2, 0, rPiv);
      box(wHalf - .26, .16, .16, goldMat,  wHalf / 2, h * .65, 0, lPiv);
      box(wHalf - .26, .16, .16, goldMat, -wHalf / 2, h * .65, 0, rPiv);
      W.add(lPiv, rPiv);
      return {
        open: () => tween(.95, k => {
          const e = ease(k);
          lPiv.rotation.y =  1.65 * e;
          rPiv.rotation.y = -1.65 * e;
        })
      };
    };
    const gate1 = mkDoubleGate(-31.95, 2.65, 3.6);

    // 第 1 段 160 把迎宾空椅方阵（InstancedMesh）
    const S1_ROWS = 10, S1_COLS = 8;
    const s1Chairs = [];
    for (const s of [-1, 1]) {
      for (let r = 0; r < S1_ROWS; r++) {
        for (let c = 0; c < S1_COLS; c++) {
          const z = 2.6 - r * 3.35 + (R() - .5) * .18;
          const baseX = s * (2.35 + c * 0.84);
          s1Chairs.push({ s, r, c, x: baseX, baseX, z, ry: -s * Math.PI / 2 + (R() - .5) * .14, ph: R() * 6.28 });
        }
      }
    }
    const s1Inst = new T3.InstancedMesh(chairGeo, chairWoodMat, s1Chairs.length);
    s1Inst.castShadow = true; s1Inst.receiveShadow = true; s1Inst.frustumCulled = false;
    W.add(s1Inst);

    // 4 把挂机助推空椅（身后滑来架起玩家）
    const herdInst = new T3.InstancedMesh(chairGeo, chairWoodMat, 4);
    herdInst.castShadow = true; herdInst.receiveShadow = true; herdInst.frustumCulled = false;
    W.add(herdInst);
    const herdChairs = [
      { x: -1.1, z: 10, ry: Math.PI, on: false },
      { x:  1.1, z: 10, ry: Math.PI, on: false },
      { x: -0.5, z: 11, ry: Math.PI, on: false },
      { x:  0.5, z: 11, ry: Math.PI, on: false }
    ];

    // === 第 2 段：赞美流水线圆场（中心 (0, -51)，半径 14.8m，高顶倒挂点头椅 + 旧账镀金展台 + 三灯柱）
    const S2_CZ = -51.0, S2_R = 14.8;
    const f2 = tile(box(32, .16, 38, marbleMat, 0, -.08, S2_CZ, W), 32, 38);
    f2.castShadow = false;
    const f2Carpet = new T3.Mesh(trackGeo(new T3.RingGeometry(2.6, 5.4, 48)), carpetMat);
    f2Carpet.rotation.x = -Math.PI / 2; f2Carpet.position.set(0, .012, S2_CZ); f2Carpet.receiveShadow = true;
    W.add(f2Carpet);
    const f2Center = new T3.Mesh(trackGeo(new T3.CircleGeometry(2.4, 36)), velvetMat);
    f2Center.rotation.x = -Math.PI / 2; f2Center.position.set(0, .014, S2_CZ); f2Center.receiveShadow = true;
    W.add(f2Center);
    // 南北红毯贯通中轴线
    tile(box(2.6, .016, 33, carpetMat, 0, .009, S2_CZ, W), 2.6, 33).castShadow = false;

    const S2_SEGS = 24;
    for (let i = 0; i < S2_SEGS; i++) {
      const a = (i / S2_SEGS) * Math.PI * 2;
      const wx = Math.sin(a) * (S2_R + .4), wz = S2_CZ + Math.cos(a) * (S2_R + .4);
      if (Math.abs(wx) < 2.65 && Math.abs(wz - (S2_CZ + S2_R)) < 3.0) continue;
      if (Math.abs(wx) < 2.65 && Math.abs(wz - (S2_CZ - S2_R)) < 3.0) continue;
      const segW = 2 * (S2_R + .4) * Math.tan(Math.PI / S2_SEGS) + .35;
      const wg = new T3.Group();
      wg.position.set(wx, 0, wz);
      wg.rotation.y = a;
      box(segW, 6.8, .28, creamWallMat, 0, 3.4, 0, wg);
      box(segW, 1.1, .08, wainscotMat, 0, .55, -.14, wg);
      if (i % 2 === 0) box(.22, 6.8, .34, goldMat, 0, 3.4, -.04, wg).castShadow = false;
      W.add(wg);
    }
    for (const s of [-1, 1]) {
      box(.24, 5.4, 5.0, creamWallMat, s * 2.8, 2.7, -34.2, W);
      box(.24, 5.4, 6.2, creamWallMat, s * 2.8, 2.7, -68.2, W);
    }
    const s2Ceil = new T3.Mesh(trackGeo(new T3.CircleGeometry(S2_R + 1.5, 40)), M.panel);
    s2Ceil.rotation.x = Math.PI / 2; s2Ceil.position.set(0, 6.8, S2_CZ); W.add(s2Ceil);
    const s2RingLamp = new T3.Mesh(trackGeo(new T3.RingGeometry(6.8, 7.6, 48)), M.lamp);
    s2RingLamp.rotation.x = Math.PI / 2; s2RingLamp.position.set(0, 6.72, S2_CZ); W.add(s2RingLamp);

    // 圆场北口实体双开金红闸门（z = -65.8，三根赞美灯柱亮齐后轰然打开）
    const gate2 = mkDoubleGate(-65.8, 2.65, 3.8);

    // 半空三块巨大发光牌：“一致同意：100%”
    for (let i = 0; i < 3; i++) {
      const a = (i - 1) * .58;
      const bn = label([['一致同意：100%', .40, .38, '#fff7dc', 800], ['UNANIMOUS: 100%', .78, .20, '#ffd86b', 600]], 4.4, 1.25, { bg: '#9b2c20', bar: '#d49d2a' });
      bn.position.set(Math.sin(a) * 9.5, 4.9, S2_CZ - Math.cos(a) * 9.5);
      bn.rotation.y = -a;
      W.add(bn);
    }

    // 天花板倒挂点头空椅圈（48 把 InstancedMesh）
    const CEIL_CHAIRS = 48;
    const ceilChairData = [];
    for (let i = 0; i < CEIL_CHAIRS; i++) {
      const a = (i / CEIL_CHAIRS) * Math.PI * 2;
      const r = i % 2 === 0 ? 5.6 : 9.6;
      ceilChairData.push({ a, r, x: Math.sin(a) * r, z: S2_CZ + Math.cos(a) * r, ph: i * .45 });
    }
    const ceilChairInst = new T3.InstancedMesh(chairGeo, chairGoldMat, CEIL_CHAIRS);
    ceilChairInst.castShadow = false; ceilChairInst.frustumCulled = false;
    W.add(ceilChairInst);

    // 圆场外圈逼近空椅群（120 把 InstancedMesh，南北通道留缝不穿模）
    const s2ChairData = [];
    for (let i = 0; i < 126; i++) {
      const ring = i % 3;
      const idx = Math.floor(i / 3);
      const a = (idx / 42) * Math.PI * 2 + ring * .05;
      if (Math.abs(Math.sin(a)) < .25) continue;
      s2ChairData.push({ a, ring, baseR: 11.4 + ring * 1.15, curR: 11.4 + ring * 1.15, ph: R() * 6.28 });
    }
    const s2ChairInst = new T3.InstancedMesh(chairGeo, chairWoodMat, s2ChairData.length);
    s2ChairInst.castShadow = true; s2ChairInst.receiveShadow = true; s2ChairInst.frustumCulled = false;
    W.add(s2ChairInst);

    // 旧账镀金展台（读取 G.L.four / G.L.packed / G.L.apples / G.ledger）
    const mkPedestal = (px, pz, titleZh, titleEn) => {
      const g = new T3.Group();
      g.position.set(px, 0, pz);
      box(.95, .92, .95, velvetMat, 0, .46, 0, g);
      box(1.06, .08, 1.06, goldMat, 0, .94, 0, g);
      const lb = label([[titleZh, .38, .40, '#fff8ea', 700], [titleEn, .78, .22, '#f4d36e', 500]], .90, .36, { bg: '#2c2926' });
      lb.position.set(0, .55, .485); g.add(lb);
      W.add(g);
      return g;
    };
    const pedL = mkPedestal(-5.0, -41.5, L.four ? '绝对正确：100' : '原版满分：100', L.four ? 'CARD “4” GILDED' : 'PERFECT SCORE');
    const gFour = new T3.Group();
    gFour.position.set(0, 1.38, 0);
    box(.74, .60, .08, goldMat, 0, 0, 0, gFour);
    const fLbl = label([[L.four ? '4 → 100' : '100', .44, .56, '#b3382a', 800], ['绝对正确', .82, .20, '#2b2a28', 700]], .64, .50, { bg: '#fff5d6' });
    fLbl.position.z = .045; gFour.add(fLbl);
    pedL.add(gFour);

    const pedR = mkPedestal(5.0, -41.5, hasOldCritique ? '反差萌加分' : '观众加分奖杯', hasOldCritique ? 'CRITIQUE → +100' : 'GILDED MEMORIES');
    const gMiniCh = new T3.Group();
    for (const [w, h, d, x, y, z] of CHAIR_PARTS) box(w * .6, h * .6, d * .6, chairGoldMat, x * .6, y * .6, z * .6, gMiniCh);
    gMiniCh.position.set(-.18, .98, 0); gMiniCh.rotation.y = .4; pedR.add(gMiniCh);
    const appleCnt = clamp(L.apples || 3, 2, 5);
    for (let i = 0; i < appleCnt; i++) {
      const ap = new T3.Mesh(trackGeo(new T3.SphereGeometry(.09, 14, 10)), chairGoldMat);
      ap.position.set(.16 + (i % 2) * .18, 1.06 + Math.floor(i / 2) * .15, (i % 3 - 1) * .14);
      ap.castShadow = true; pedR.add(ap);
    }

    // 旁白讲台（偷藏“反对：0”黑木牌 + 别两颗金星）
    const narratorDesk = new T3.Group();
    narratorDesk.position.set(5.2, 0, -49.2);
    narratorDesk.rotation.y = -.75;
    box(1.5, 1.08, .72, wainscotMat, 0, .54, 0, narratorDesk);
    box(1.62, .08, .82, goldMat, 0, 1.12, 0, narratorDesk);
    const deskStars = [];
    if (X.star) {
      for (const sx of [-.52, .52]) {
        const st = X.star(.18);
        st.material = M.star;
        st.position.set(sx, 1.24, .22);
        st.scale.setScalar(.01);
        narratorDesk.add(st);
        deskStars.push(st);
      }
    }
    const hiddenNoSign = new T3.Group();
    box(.90, .44, .06, M.dark, 0, 0, 0, hiddenNoSign);
    const hnLbl = label([['反对：0', .40, .42, '#dedad2', 700], ['NO: 0', .78, .22, '#9b988f', 500]], .82, .38, { bg: '#262523' });
    hnLbl.position.z = .034; hiddenNoSign.add(hnLbl);
    hiddenNoSign.position.set(0, .82, .39);
    narratorDesk.add(hiddenNoSign);
    W.add(narratorDesk);

    // 三根赞美灯柱（落在圆心 5m 半径内，略偏中轴避免直走或椅推顶死）
    const pillarSpecs = [
      { x: -3.2, z: -47.2, zh: '行', en: 'YES' },
      { x:  3.2, z: -51.6, zh: '太棒了', en: 'BRAVO' },
      { x: -1.15, z: -55.4, zh: '完全同意', en: 'AGREED' }
    ];
    const pillars = [];
    const pillarInteractives = [];
    for (let i = 0; i < pillarSpecs.length; i++) {
      const sp = pillarSpecs[i];
      const pg = new T3.Group();
      pg.position.set(sp.x, 0, sp.z);
      box(1.15, .18, 1.15, goldMat, 0, .09, 0, pg).castShadow = false;
      const bodyMat = mkMat(T3.MeshStandardMaterial, { color: 0x9b907f, roughness: .48, metalness: .35, emissive: 0xe69f24, emissiveIntensity: 0 });
      const col = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.32, .38, 2.75, 18)), bodyMat);
      col.position.y = 1.54; col.castShadow = true; pg.add(col);
      const cap = new T3.Mesh(trackGeo(new T3.SphereGeometry(.38, 18, 12)), bodyMat);
      cap.position.y = 3.05; pg.add(cap);
      const sign = label([[sp.zh, .40, .44, '#2b2a28', 800], [sp.en, .78, .22, '#6d6860', 600]], 1.05, .52, { bg: '#fbf6e6' });
      sign.position.set(0, 1.75, .39); pg.add(sign);
      const signB = sign.clone(); signB.rotation.y = Math.PI; signB.position.z = -.39; pg.add(signB);
      W.add(pg);
      const pObj = { idx: i, g: pg, mat: bodyMat, x: sp.x, z: sp.z, lit: false };
      pillars.push(pObj);
      pillarInteractives.push({ o: pg, obj: pObj });
    }

    // 漫天金色小方块（InstancedMesh 160 枚礼花粒子）
    const CONF_N = 160;
    const confGeo = trackGeo(new T3.BoxGeometry(.11, .11, .02));
    const confInst = new T3.InstancedMesh(confGeo, confettiMat, CONF_N);
    confInst.frustumCulled = false; confInst.visible = false;
    W.add(confInst);
    const confPool = [];
    for (let i = 0; i < CONF_N; i++) confPool.push({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, life: 0 });
    const burstConfetti = (cx, cy, cz) => {
      confInst.visible = true;
      for (let i = 0; i < CONF_N; i++) {
        const c = confPool[i];
        if (c.life > 0 && Math.random() < 0.45) continue;
        const a = Math.random() * 6.283, sp = 1.2 + Math.random() * 4.5;
        c.x = cx + (Math.random() - .5) * 1.6;
        c.y = cy + Math.random() * 1.2;
        c.z = cz + (Math.random() - .5) * 1.6;
        c.vx = Math.cos(a) * sp; c.vy = 3.2 + Math.random() * 5.2; c.vz = Math.sin(a) * sp;
        c.rx = Math.random() * 6; c.ry = Math.random() * 6; c.rz = Math.random() * 6;
        c.life = 2.4 + Math.random() * 1.8;
      }
    };

    // === 第 3 & 4 段：满分高台大厅（z: -66 .. -99，三层金台 + 叠罗汉堵门椅 + 左侧阴影死角）
    const S3_Z0 = -66.0, S3_Z1 = -99.0, S3_LEN = S3_Z0 - S3_Z1, S3_MID = (S3_Z0 + S3_Z1) / 2;
    const f3 = tile(box(34, .16, S3_LEN + 2, marbleMat, 0, -.08, S3_MID, W), 34, S3_LEN + 2);
    f3.castShadow = false;
    tile(box(3.8, .022, S3_LEN - 2, carpetMat, 0, .011, S3_MID, W), 3.8, S3_LEN - 2).castShadow = false;

    const s3WallL = new T3.Group(), s3WallR = new T3.Group();
    s3WallL.position.x = -6.8; s3WallR.position.x = 6.8;
    for (const [wg, s] of [[s3WallL, -1], [s3WallR, 1]]) {
      box(.30, 7.0, S3_LEN + 2, creamWallMat, 0, 3.5, S3_MID, wg);
      box(.10, 1.1, S3_LEN, wainscotMat, -s * .16, .55, S3_MID, wg);
      for (let z = S3_Z0 - 2; z > S3_Z1 + 2; z -= 6.0) {
        box(.18, 6.8, .28, goldMat, -s * .14, 3.4, z, wg).castShadow = false;
      }
      W.add(wg);
    }
    const s3Ceil = box(34, .16, S3_LEN + 2, M.panel, 0, 7.0, S3_MID, W);
    s3Ceil.castShadow = false;
    box(3.2, .05, 16, M.lamp, 0, 6.88, -84, W).castShadow = false;

    // 北墙、干净出口大门 + 面向门外的礼堂方盒外立面（回头望去就是小方盒）
    const exitWallL = box(14.0, 7.0, .35, creamWallMat, -8.35, 3.5, -98.8, W);
    const exitWallR = box(14.0, 7.0, .35, creamWallMat,  8.35, 3.5, -98.8, W);
    box(3.0, 4.15, .35, creamWallMat, 0, 4.925, -98.8, W);
    // 礼堂北立面金檐（屋外回头看很精致）
    box(15.2, .45, .65, goldMat, 0, 7.15, -99.1, W).castShadow = false;
    const cleanExitDoor = door(2.4, 2.85, 'THE END');
    cleanExitDoor.position.set(0, 0, -98.65);
    W.add(cleanExitDoor);

    // 堵死红门的 14 把叠罗汉空椅
    const barChairs = [];
    for (let i = 0; i < 14; i++) {
      const ch = new T3.Group();
      for (const [w, h, d, x, y, z] of CHAIR_PARTS) box(w, h, d, chairWoodMat, x, y, z, ch);
      const col = i % 4, row = Math.floor(i / 4);
      const bx = (col - 1.5) * .62 + (row % 2 ? .18 : -.12);
      const by = row * .76;
      const bz = -96.9 - (row % 2) * .45;
      ch.position.set(bx, by, bz);
      ch.rotation.set((R() - .5) * .25, (R() - .5) * .8, (R() - .5) * .22);
      W.add(ch);
      barChairs.push({ g: ch, bx, by, bz, side: bx < 0 ? -1 : 1 });
    }

    // 第 3 段两侧逼近的观众椅群（100 把 InstancedMesh）
    const s3CrowdData = [];
    for (const s of [-1, 1]) {
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 5; c++) {
          s3CrowdData.push({
            s, r, c,
            x: s * (3.1 + c * .78),
            baseX: s * (3.1 + c * .78),
            y: 0,
            z: -70.5 - r * 2.45,
            ry: -s * Math.PI / 2 + (R() - .5) * .15,
            ph: R() * 6.28
          });
        }
      }
    }
    const s3CrowdInst = new T3.InstancedMesh(chairGeo, chairWoodMat, s3CrowdData.length);
    s3CrowdInst.castShadow = true; s3CrowdInst.receiveShadow = true; s3CrowdInst.frustumCulled = false;
    W.add(s3CrowdInst);

    // 三层金光刺眼高台（进 Seg 3 升起）
    const podiumG = new T3.Group();
    podiumG.position.set(0, -1.6, 0);
    W.add(podiumG);
    box(4.6, .30, 6.6, goldMat, 0, .15, -91.2, podiumG);
    box(3.8, .30, 5.2, goldMat, 0, .45, -91.9, podiumG);
    box(3.0, .30, 3.8, goldMat, 0, .75, -92.6, podiumG);
    box(2.8, .02, 6.4, carpetMat, 0, .31, -91.2, podiumG).castShadow = false;
    box(2.4, .02, 5.0, carpetMat, 0, .61, -91.9, podiumG).castShadow = false;
    box(2.0, .02, 3.6, carpetMat, 0, .91, -92.6, podiumG).castShadow = false;

    // 终章金主席椅
    const goldChair = new T3.Group();
    goldChair.position.set(0, .91, -93.15);
    for (const [w, h, d, x, y, z] of CHAIR_PARTS) box(w * 1.18, h * 1.18, d * 1.18, chairGoldMat, x * 1.18, y * 1.18, z * 1.18, goldChair);
    box(.56, .08, .54, velvetMat, 0, .57, 0, goldChair);
    const chairHalo = new T3.Mesh(trackGeo(new T3.RingGeometry(.48, .58, 28)), mkMat(T3.MeshBasicMaterial, { color: 0xffdf70, transparent: true, opacity: .65, side: T3.DoubleSide }));
    chairHalo.rotation.x = -Math.PI / 2; chairHalo.position.y = .02; goldChair.add(chairHalo);
    podiumG.add(goldChair);

    // 大号红印章台 + “100%”大金牌（可被顺从盖下，也可被说“不”掀翻滚下台阶）
    const stampStand = new T3.Group();
    stampStand.position.set(.86, .91, -91.65);
    box(.58, .72, .58, goldMat, 0, .36, 0, stampStand);
    const stampPlaque = label([['100%', .42, .50, '#a3281d', 800], ['满分印章 · STAMP', .80, .20, '#2b2a28', 700]], .52, .38, { bg: '#fff3c4' });
    stampPlaque.position.set(0, .44, .30); stampStand.add(stampPlaque);
    const redStamp = new T3.Group();
    redStamp.position.set(0, .74, 0);
    const stampBase = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.22, .25, .14, 20)), velvetMat);
    stampBase.position.y = .07; stampBase.castShadow = true; redStamp.add(stampBase);
    const stampHandle = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.06, .09, .30, 14)), chairGoldMat);
    stampHandle.position.y = .26; stampHandle.castShadow = true; redStamp.add(stampHandle);
    const stampKnob = new T3.Mesh(trackGeo(new T3.SphereGeometry(.11, 16, 12)), velvetMat);
    stampKnob.position.y = .44; redStamp.add(stampKnob);
    stampStand.add(redStamp);
    podiumG.add(stampStand);

    const goldMedal = new T3.Group();
    goldMedal.position.set(-.88, .91, -91.2);
    box(.82, .72, .12, goldMat, 0, .38, 0, goldMedal);
    const gmLbl = label([['100%', .40, .54, '#a6261a', 800], ['满分奖牌', .80, .24, '#2b2a28', 700]], .70, .58, { bg: '#ffefb8' });
    gmLbl.position.set(0, .38, .068); goldMedal.add(gmLbl);
    podiumG.add(goldMedal);

    // 高台左侧阴影死角：抽屉里的黑牌“反对：0” + 沾灰破灰椅 + 刺眼的“一致同意：100%”发光大屏幕
    const alcoveShadow = new T3.Mesh(trackGeo(new T3.CircleGeometry(2.8, 24)), shadowAlcMat);
    alcoveShadow.rotation.x = -Math.PI / 2; alcoveShadow.position.set(-3.8, .016, -86.6); W.add(alcoveShadow);

    const sideDrawer = new T3.Group();
    sideDrawer.position.set(-2.55, 0, -88.2);
    box(.95, .64, .85, wainscotMat, 0, .32, 0, sideDrawer);
    const noDrawerPlaque = new T3.Group();
    box(.88, .44, .06, M.dark, 0, 0, 0, noDrawerPlaque);
    const noPlLbl = label([['反对：0', .40, .44, '#e6e0d4', 700], ['NO: 0', .78, .22, '#9b988f', 500]], .80, .38, { bg: '#262523' });
    noPlLbl.position.z = .034; noDrawerPlaque.add(noPlLbl);
    noDrawerPlaque.position.set(-.45, .44, .44);
    noDrawerPlaque.rotation.y = .32;
    sideDrawer.add(noDrawerPlaque);
    W.add(sideDrawer);

    const dustyChair = new T3.Group();
    for (const [w, h, d, x, y, z] of CHAIR_PARTS) box(w * 1.05, h * 1.05, d * 1.05, chairGreyMat, x * 1.05, y * 1.05, z * 1.05, dustyChair);
    dustyChair.position.set(-3.85, 0, -85.4);
    dustyChair.rotation.set(.05, .36, -.09);
    W.add(dustyChair);

    const screenG = new T3.Group();
    screenG.position.set(-3.85, 0, -91.8);
    screenG.rotation.y = .22;
    box(3.2, 2.55, .28, goldMat, 0, 1.48, 0, screenG);
    box(.32, .55, .34, darkScreenMat, -1.0, .275, 0, screenG);
    box(.32, .55, .34, darkScreenMat,  1.0, .275, 0, screenG);
    const screenFace = label([['一致同意：100%', .36, .34, '#fff9df', 800], ['UNANIMOUS APPROVAL', .66, .16, '#ffd666', 600], ['★★★ 满分 ★★★', .86, .14, '#fff', 700]], 2.95, 2.25, { bg: '#b22e22', bar: '#d49a24' });
    screenFace.position.set(0, 1.48, .15);
    screenG.add(screenFace);
    const screenDead = new T3.Group();
    screenDead.visible = false;
    const deadBg = new T3.Mesh(trackGeo(new T3.PlaneGeometry(2.96, 2.26)), darkScreenMat);
    deadBg.position.set(0, 1.48, .155);
    screenDead.add(deadBg);
    // 撞屏后裂纹细条
    for (const [cx, cy, rz, len] of [[0, 1.48, .48, 1.8], [-.25, 1.55, -.75, 1.3], [.32, 1.38, 1.12, 1.1]]) {
      const cr = box(len, .025, .01, M.white, cx, cy, .165, screenDead);
      cr.rotation.z = rz; cr.castShadow = false;
    }
    screenG.add(screenDead);
    W.add(screenG);

    // === 第 5 & 6 段：屋外青灰石板大路 + 四层远近景致 + 白漆新木牌（z: -99 .. -190）
    const outGroup = new T3.Group();
    outGroup.visible = false;
    W.add(outGroup);

    const outGrass = tile(box(260, .14, 210, grassMat, 0, -.12, -172, outGroup), 260, 210, 4);
    outGrass.castShadow = false;
    const wideRoad = tile(box(17.6, .12, 92, stoneRoadMat, 0, -.05, -144.5, outGroup), 17.6, 92, 2);
    wideRoad.castShadow = false;
    const terrace = tile(box(26.0, .14, 22, stoneRoadMat, 0, -.04, -184, outGroup), 26.0, 22, 2);
    terrace.castShadow = false;

    for (let z = -108; z >= -176; z -= 11.5) {
      for (const s of [-1, 1]) {
        box(.38, .66, .38, stonePostMat, s * 9.0, .33, z, outGroup);
      }
    }

    // 挂机路线专显：左半边大路顽固留着两排灰蓝折叠椅
    const idleFoldChairs = [];
    for (let r = 0; r < 18; r++) {
      for (let c = 0; c < 2; c++) {
        idleFoldChairs.push({ x: -7.2 + c * 2.2, z: -104 - r * 3.6, ry: (R() - .5) * .25 });
      }
    }
    const idleFoldInst = new T3.InstancedMesh(chairGeo, foldChairMat, idleFoldChairs.length);
    idleFoldInst.castShadow = true; idleFoldInst.receiveShadow = true; idleFoldInst.visible = false;
    outGroup.add(idleFoldInst);

    // 远近三层山丘（近坡绿、中远灰蓝、远山淡青蓝）
    const addHill = (x, y, z, rx, ry, rz, mat) => {
      const m = new T3.Mesh(trackGeo(new T3.ConeGeometry(1, 1, 7)), mat);
      m.position.set(x, y, z);
      m.scale.set(rx, ry, rz);
      m.rotation.y = R() * 3.14;
      m.castShadow = false; m.receiveShadow = false;
      outGroup.add(m);
    };
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      addHill(side * (34 + R() * 34), 6.5, -108 - i * 8, 22 + R() * 14, 14 + R() * 11, 22 + R() * 14, hillNearMat);
      addHill(side * (66 + R() * 54), 14, -118 - i * 10, 38 + R() * 20, 30 + R() * 18, 38 + R() * 20, hillMidMat);
    }
    for (let i = 0; i < 12; i++) {
      const x = -235 + i * 44 + (R() - .5) * 18;
      addHill(x, 26, -268 - R() * 48, 58 + R() * 28, 60 + R() * 26, 52 + R() * 24, hillFarMat);
    }

    // 中景松柏林（树冠 + 树干各 1 个 InstancedMesh，共 72 棵，60 帧零压力）
    const treeCrownGeo = trackGeo(new T3.ConeGeometry(.95, 3.2, 7));
    const treeTrunkGeo = trackGeo(new T3.CylinderGeometry(.16, .22, 1.1, 6));
    const treeCrownInst = new T3.InstancedMesh(treeCrownGeo, treeLeafMat, 72);
    const treeTrunkInst = new T3.InstancedMesh(treeTrunkGeo, treeTrunkMat, 72);
    treeCrownInst.castShadow = true; treeCrownInst.frustumCulled = false;
    treeTrunkInst.castShadow = false; treeTrunkInst.frustumCulled = false;
    {
      const m4 = new T3.Matrix4(), q4 = new T3.Quaternion(), p4 = new V3(), s4 = new V3();
      for (let i = 0; i < 72; i++) {
        const s = i % 2 ? 1 : -1;
        const tx = s * (13.2 + R() * 26);
        const tz = -104 - R() * 94;
        const sc = .85 + R() * .95;
        q4.setFromAxisAngle(new V3(0, 1, 0), R() * 6.28);
        p4.set(tx, .55 * sc, tz);
        s4.set(sc, sc, sc);
        m4.compose(p4, q4, s4);
        treeTrunkInst.setMatrixAt(i, m4);

        p4.set(tx, 2.35 * sc, tz);
        s4.set(sc, sc * (1.0 + R() * .35), sc);
        m4.compose(p4, q4, s4);
        treeCrownInst.setMatrixAt(i, m4);
      }
      treeCrownInst.instanceMatrix.needsUpdate = true;
      treeTrunkInst.instanceMatrix.needsUpdate = true;
    }
    outGroup.add(treeCrownInst, treeTrunkInst);

    // 屋外高空慢飘云带（柔和层次）
    const clouds = [];
    for (let i = 0; i < 10; i++) {
      const cg = new T3.Group();
      for (let k = 0; k < 3; k++) {
        const puff = new T3.Mesh(trackGeo(new T3.BoxGeometry(10 + R() * 10, 1.4 + R() * 1.2, 4 + R() * 4)), cloudMat);
        puff.position.set((k - 1) * 6.5, (R() - .5) * .9, (R() - .5) * 2.5);
        cg.add(puff);
      }
      cg.position.set(-95 + i * 24, 34 + (i % 3) * 6, -155 - (i % 4) * 28);
      outGroup.add(cg);
      clouds.push({ g: cg, sp: .35 + (i % 3) * .18 });
    }

    // 第 6 段尽头白漆新木牌：“距上次说‘不’已有天数：0” + 旁边的白漆桶
    const finalSign = new T3.Group();
    finalSign.position.set(3.2, 0, -176.5);
    finalSign.rotation.y = -.35;
    box(.12, 1.55, .12, M.dark, -.82, .775, 0, finalSign);
    box(.12, 1.55, .12, M.dark,  .82, .775, 0, finalSign);
    box(2.35, 1.45, .10, M.white, 0, 2.0, 0, finalSign);
    const fsLbl = label([
      ['AFFIRMATION FIRST', .11, .095, '#f6f3ea', 700],
      ['0', .44, .44, '#b3382a', 800],
      ['DAYS SINCE LAST “NO”: 0', .74, .09, '#2b2a28', 700],
      ['距上次说“不”已有天数：0', .89, .085, '#4b4944', 600]
    ], 2.22, 1.32, { bg: '#faf8f2', bar: '#4f6d5e' });
    fsLbl.position.set(0, 2.0, .056);
    finalSign.add(fsLbl);
    const bucket = new T3.Mesh(trackGeo(new T3.CylinderGeometry(.18, .15, .30, 14)), paintBucketMat);
    bucket.position.set(1.25, .15, .32); bucket.castShadow = true; finalSign.add(bucket);
    const paintTop = new T3.Mesh(trackGeo(new T3.CircleGeometry(.16, 14)), M.white);
    paintTop.rotation.x = -Math.PI / 2; paintTop.position.set(1.25, .305, .32); finalSign.add(paintTop);
    outGroup.add(finalSign);

    // 顺从路线专用：220 把金色椅子高塔 + 24 张逼近视线的 “100%” 金贴纸
    const obeyGroup = new T3.Group();
    obeyGroup.visible = false;
    W.add(obeyGroup);
    const OBEY_CHAIRS = 220;
    const obeyInst = new T3.InstancedMesh(chairGeo, chairGoldMat, OBEY_CHAIRS);
    obeyInst.castShadow = false; obeyInst.frustumCulled = false;
    obeyGroup.add(obeyInst);
    const obeyChairData = [];
    for (let i = 0; i < OBEY_CHAIRS; i++) {
      const layer = Math.floor(i / 20);
      const a = (i % 20) / 20 * Math.PI * 2 + layer * .22;
      const rad = 2.05 + (layer % 3) * .58;
      obeyChairData.push({ a, rad, targetY: layer * .82, curY: -3.5 - layer * .45, tilt: (R() - .5) * .32, ph: R() * 6.28 });
    }
    const stickerPlanes = [];
    for (let i = 0; i < 24; i++) {
      const st = label([[i % 3 === 0 ? '满分!' : i % 3 === 1 ? '100%' : 'YES!', .42, .52, '#a3281d', 800], ['PERFECT · 100%', .80, .20, '#2b2a28', 700]], 1.25, .82, { bg: '#ffe785', bar: '#d99a26' });
      const a = (i / 24) * Math.PI * 2;
      const r0 = 2.8, r1 = 1.48 + (i % 3) * .22;
      const y0 = 1.15 + (i % 5) * .48;
      st.position.set(Math.sin(a) * r0, y0, -93.0 + Math.cos(a) * r0);
      st.rotation.y = a + Math.PI;
      st.scale.setScalar(.01);
      obeyGroup.add(st);
      stickerPlanes.push({ o: st, a, r0, r1, baseY: y0, ph: i * .8 });
    }

    // 脚下金色星尘粒子池（承接 G.L.dust）
    const SPARK_N = 32;
    const sparkGeo = trackGeo(new T3.BoxGeometry(.09, .04, .09));
    const sparkInst = new T3.InstancedMesh(sparkGeo, dustSparkMat, SPARK_N);
    sparkInst.frustumCulled = false;
    W.add(sparkInst);
    const sparkPool = [];
    for (let i = 0; i < SPARK_N; i++) sparkPool.push({ x: 0, y: -20, z: 0, vx: 0, vy: 0, vz: 0, life: 0 });
    const spawnDustSparks = (px, pz) => {
      for (let k = 0; k < 4; k++) {
        const s = sparkPool.find(q => q.life <= 0) || sparkPool[Math.floor(R() * SPARK_N)];
        s.x = px + (R() - .5) * .45; s.y = .08; s.z = pz + (R() - .5) * .45;
        s.vx = (R() - .5) * 1.8; s.vy = 1.4 + R() * 1.6; s.vz = (R() - .5) * 1.8;
        s.life = .55 + R() * .35;
      }
    };

    // ---- 3. 串行旁白队列与“绝不超 8 秒冷场”保障器
    let alive = true, cleaned = false;
    const audio = createApplause();
    audio.init();

    const said = Object.create(null);
    const talkQ = [];
    let lastSpeakEndT = G.T;
    let talkBusy = false;
    let inSilence = false;
    const fillerIdx = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

    const sayLine = (id, gap = 0.25, allowRepeat = false) => {
      if (!alive) return;
      if (!allowRepeat && said[id]) return;
      ensureLines();
      const tb = (X && X.L) || (typeof window !== 'undefined' && window.LINES);
      if (!tb || !tb[id]) return;
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
    };

    const forceCutTo = (id, gap = 0.25) => {
      if (!alive || said[id]) return;
      ensureLines();
      talkQ.length = 0;
      hush();
      said[id] = 1;
      G.once[id] = 1;
      talkQ.push([id, gap]);
    };

    const pickFiller = (curSeg, curChoice) => {
      let pool;
      if (curSeg === 1) {
        pool = ['ed1b', 'ed21', 'ed22'];
      } else if (curSeg === 2) {
        pool = ['ed6b', 'ed23'];
      } else if (curSeg === 3) {
        pool = ['ed8b', 'ed24', 'ed25'];
      } else if (curSeg === 4) {
        const upset = medalKnocked || noPlaqueOut || dustyShove > 0 || curChoice === 'no' || curChoice === 'idle';
        pool = upset
          ? (curChoice === 'no' ? ['ed26', 'ed27', 'ed28', 'ed29'] : ['ed26', 'ed27', 'ed28', 'ed29'])
          : ['ed8b', 'ed24', 'ed25', 'ed26', 'ed27', 'ed28', 'ed29'];
      } else if (curSeg === 5) {
        pool = curChoice === 'obey' ? ['ed17b'] : ['ed30', 'ed31'];
      } else {
        pool = curChoice === 'obey' ? ['ed17b'] : ['ed20b', 'ed32'];
      }
      for (let i = 0; i < pool.length; i++) {
        if (!said[pool[i]]) return pool[i];
      }
      return null;
    };

    run(function* () {
      while (alive && G.stage === 'end_d') {
        if (!talkQ.length) {
          if (busy()) lastSpeakEndT = G.T;
          yield 0;
          continue;
        }
        if (busy()) { lastSpeakEndT = G.T; yield 0; continue; }
        const [id, gap] = talkQ.shift();
        if (!alive || G.stage !== 'end_d') break;
        talkBusy = true;
        lastSpeakEndT = G.T;
        if (typeof K.talk === 'function') {
          K.talk(id, gap);
          while (alive && G.stage === 'end_d' && busy()) { lastSpeakEndT = G.T; yield 0; }
          yield gap;
        } else {
          yield* say(id, gap);
        }
        lastSpeakEndT = G.T;
        talkBusy = false;
      }
    });

    // ---- 4. 交互状态机与三大走法动作
    let seg = 1;
    let choice = null; // null | 'no' | 'obey' | 'idle'
    let segEnterT = G.T;
    let lastMoveT = G.T;
    let stayX = 1e9, stayZ = 1e9; // where he last really was: treading water does not count
    let lastPlayerPos = me.p.clone();
    let outsideDist = 0;

    let s1Wave = 0, s1CarpetHalf = 2.6, s1Open = false;
    let s2ArenaR = 11.4, s2LitCount = 0, s2Open = false;
    let s3PodiumUp = 0, s3EnteredT = -1, s3Tight = 0;
    let stampTouches = 0;
    let noPlaqueOut = false, medalKnocked = false, dustyShove = 0, dustyShoveCd = -9;
    let idleNudged = false, idleStampWaitT = 0, idleDone = false;
    let doorMode = 'closed'; // 'closed' | 'wide' | 'half'
    let wallRetreat = 0;
    let obeyTowerY = 0, obeyStickK = 0;
    let climaxDoneT = -1;
    let finishing = false;

    const ray = new T3.Raycaster();
    const ndc = new V2();
    const interactiveTargets = [];
    const addInteract = (o, range, fn) => {
      interactiveTargets.push({ o, range, fn });
      if (X.hit) X.hit(o, range, fn);
      else if (K.hit) K.hit(o, range, fn);
    };

    const openGate1 = () => {
      if (s1Open) return;
      s1Open = true;
      FX.ding();
      FX.creak();
      gate1.open();
    };

    const openGate2 = () => {
      if (s2Open) return;
      s2Open = true;
      FX.ding();
      FX.creak();
      gate2.open();
    };

    const lightPillar = pObj => {
      if (!alive || pObj.lit || seg !== 2) return;
      pObj.lit = true;
      s2LitCount++;
      pObj.mat.color.setHex(0xf4c34f);
      pObj.mat.emissiveIntensity = 0.65;
      audio.burstCheer();
      FX.ding();
      tone(520 + s2LitCount * 110, .35, .14, 'triangle');
      me.shake = Math.max(me.shake, .05);
      burstConfetti(pObj.x, 3.3, pObj.z);
      s2ArenaR = Math.max(5.2, 11.4 - s2LitCount * 1.9);
      if (s2LitCount === 1) sayLine('ed6');
      if (s2LitCount >= 3) openGate2();
    };

    for (const pi of pillarInteractives) {
      addInteract(pi.o, 7.5, () => lightPillar(pi.obj));
    }

    const triggerNoPlaque = () => {
      if (seg < 3 || choice) return;
      if (!noPlaqueOut) {
        noPlaqueOut = true;
        FX.creak();
        tween(.45, k => {
          noDrawerPlaque.position.set(lerp(-.45, -1.05, k), lerp(.44, .18, k), lerp(.44, .95, k));
          noDrawerPlaque.rotation.set(k * 1.2, .32 - k * .5, k * .4);
        });
      }
      sayLine('ed9');
    };

    const knockMedal = () => {
      if (seg < 3 || choice || medalKnocked) return;
      medalKnocked = true;
      FX.slam(.65);
      me.shake = Math.max(me.shake, .08);
      sayLine('ed10');
      tween(.65, k => {
        goldMedal.position.set(lerp(-.88, -1.8, k), lerp(.91, -.68, k * k), lerp(-91.2, -87.4, k));
        goldMedal.rotation.set(-k * 1.4, k * .8, k * 2.2);
      }, x => x);
      tween(.55, k => {
        stampStand.rotation.z = k * .95;
        stampStand.position.y = lerp(.91, .35, k * k);
      });
    };

    const triggerCrashNo = () => {
      if (choice) return;
      choice = 'no';
      prog.choice = 'no';
      seg = 4;
      prog.seg = 4;
      if (!medalKnocked) knockMedal();
      screenFace.visible = false;
      screenDead.visible = true;

      // 核心瞬间：所有掌声与音乐 0ms 彻底掐断 + 礼堂灯色骤冷 + 4 秒极难受死寂
      audio.cutDead();
      hush();
      talkQ.length = 0;
      FX.slam(1.0);
      me.shake = 0.24;
      X.sky(0x9ca3a8, 18, 95);
      X.hemi.intensity = 1.45;
      X.hemi.groundColor.set(0x8c9296);

      run(function* () {
        inSilence = true;
        audio.setBuzz(0.024);
        const s0 = G.T;
        while (alive && G.stage === 'end_d' && G.T - s0 < 4.0) yield 0;
        inSilence = false;
        audio.setBuzz(0);
        if (!alive || G.stage !== 'end_d') return;
        lastSpeakEndT = G.T;

        // 4 秒死寂后，冷脸亲口说出 ed11
        forceCutTo('ed11', 0.35);
        while (alive && G.stage === 'end_d' && (busy() || talkQ.length)) yield 0;
        if (!alive || G.stage !== 'end_d') return;

        // 话音刚落：堵门空椅哗啦退散 + 左右白墙轰隆退开 10 米 + 大门痛快敞开
        doorMode = 'wide';
        outGroup.visible = true;
        FX.slam(0.75);
        FX.creak();
        me.shake = 0.12;
        cleanExitDoor.open(1.85, 1.0);
        sayLine('ed12');

        for (const bc of barChairs) {
          const sx = bc.side * (4.4 + R() * 3.8);
          const sz = bc.bz + 1.8 + R() * 2.5;
          tween(.95, k => {
            const e = ease(k);
            bc.g.position.set(lerp(bc.bx, sx, e), lerp(bc.by, .02, e * e), lerp(bc.bz, sz, e));
            bc.g.rotation.z = bc.side * e * 1.45;
          });
        }
        tween(1.8, k => {
          const e = ease(k);
          wallRetreat = e;
          s3WallL.position.x = lerp(-6.8, -16.8, e);
          s3WallR.position.x = lerp( 6.8,  16.8, e);
          exitWallL.position.x = lerp(-8.35, -18.35, e);
          exitWallR.position.x = lerp( 8.35,  18.35, e);
        });
      });
    };

    const shoveDustyChair = () => {
      if (seg < 3 || choice) return;
      if (G.T - dustyShoveCd < 0.95) return;
      dustyShoveCd = G.T;
      dustyShove++;
      FX.creak();
      me.shake = Math.max(me.shake, .04);
      if (!noPlaqueOut) triggerNoPlaque();
      if (dustyShove === 1) {
        sayLine('ed10');
        tween(.52, k => {
          dustyChair.position.set(-3.85, 0, lerp(-85.4, -88.2, ease(k)));
          dustyChair.rotation.y = lerp(.36, .18, k);
        });
      } else {
        tween(.42, k => {
          dustyChair.position.set(-3.85, .36 * Math.sin(k * Math.PI), lerp(-88.2, -91.35, k));
          dustyChair.rotation.x = -k * .48;
        }, x => x, () => triggerCrashNo());
      }
    };

    const commitObey = () => {
      if (choice) return;
      choice = 'obey';
      prog.choice = 'obey';
      seg = 5;
      prog.seg = 5;
      me.on = false;
      FX.ding();
      audio.setLevel(1.42);
      audio.burstCheer();
      obeyGroup.visible = true;
      const p0 = me.p.clone();
      me.look = { yaw: 0, pitch: .10, t: 1.0 };
      tween(.9, k => {
        me.p.x = lerp(p0.x, 0, ease(k));
        me.p.z = lerp(p0.z, -93.0, ease(k));
      });
      forceCutTo('ed17', 0.45);
      run(function* () {
        yield 1.2;
        // 220 把金椅螺旋涌上 + 24 张 “100%” 金贴纸层层围满四周视线
        yield tween(8.5, k => {
          const e = ease(k);
          obeyTowerY = e * 6.4;
          obeyStickK = e;
          goldChair.position.y = .91 + obeyTowerY;
          podiumG.position.y = obeyTowerY * .32;
          obeyGroup.position.y = obeyTowerY;
          stickerPlanes.forEach((sp, idx) => {
            const u = clamp((e * 1.45 - idx * 0.025), 0.01, 1);
            sp.o.scale.setScalar(u);
          });
        });
        seg = 6;
        prog.seg = 6;
        me.on = true;
        climaxDoneT = G.T;
      });
    };

    const touchGoldChairOrStamp = isChair => {
      if (seg < 3 || choice) return;
      stampTouches++;
      FX.ding();
      audio.burstCheer();
      if (isChair || stampTouches >= 2) {
        commitObey();
      } else {
        // 第一次礼貌碰印章：主席椅后堵门椅子反而更热烈往台前合拢
        s3Tight = Math.min(.80, s3Tight + .24);
        FX.bump();
        tween(.35, () => {
          for (const bc of barChairs) bc.g.position.z = bc.bz + s3Tight;
        });
        sayLine('ed8');
      }
    };

    addInteract(noDrawerPlaque, 6.5, triggerNoPlaque);
    addInteract(goldMedal, 6.5, knockMedal);
    addInteract(dustyChair, 6.8, shoveDustyChair);
    addInteract(screenG, 7.5, shoveDustyChair);
    addInteract(goldChair, 6.5, () => touchGoldChairOrStamp(true));
    addInteract(stampStand, 6.5, () => touchGoldChairOrStamp(false));

    // ---- 5. 电脑点击与手机触屏点击（摇杆走、滑动看交由 game.js 原生处理）
    const pickAtPoint = (cx, cy) => {
      const rect = X.cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, X.cam);
      let best = null, bestD = 1e9;
      for (const it of interactiveTargets) {
        const res = ray.intersectObject(it.o, true);
        if (res.length && res[0].distance < Math.min(it.range, bestD)) {
          bestD = res[0].distance;
          best = it;
        }
      }
      return best;
    };

    const onMouseDown = e => {
      if (!alive || G.stage !== 'end_d' || X.W !== W) { cleanup(); return; }
      audio.resume();
      if (e.button !== 0 || (e.target && e.target.closest && e.target.closest('#ui'))) return;
      if (document.pointerLockElement !== X.cv) {
        const hit = pickAtPoint(e.clientX, e.clientY);
        if (hit) hit.fn();
      }
    };

    const tchTap = Object.create(null);
    const onTouchStart = e => {
      if (!alive || G.stage !== 'end_d' || X.W !== W) { cleanup(); return; }
      audio.resume();
      for (const t of e.changedTouches) {
        tchTap[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now(), l: t.clientX < window.innerWidth * .42 };
      }
    };
    const onTouchEnd = e => {
      if (!alive || G.stage !== 'end_d' || X.W !== W) { cleanup(); return; }
      for (const t of e.changedTouches) {
        const q = tchTap[t.identifier];
        delete tchTap[t.identifier];
        if (!q) continue;
        if (!q.l && performance.now() - q.t < 270 && Math.hypot(t.clientX - q.x, t.clientY - q.y) < 16) {
          const hit = pickAtPoint(t.clientX, t.clientY);
          if (hit) {
            e.stopImmediatePropagation();
            hit.fn();
            break;
          }
        }
      }
    };
    const onKeyDown = () => {
      if (!alive || G.stage !== 'end_d' || X.W !== W) { cleanup(); return; }
      audio.resume();
    };

    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('touchstart', onTouchStart, true);
    window.addEventListener('touchend', onTouchEnd, true);
    window.addEventListener('touchcancel', onTouchEnd, true);
    window.addEventListener('keydown', onKeyDown, true);

    const watchdog = setInterval(() => {
      if (!alive || G.stage !== 'end_d' || X.W !== W) cleanup();
    }, 200);

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      clearInterval(watchdog);
      talkQ.length = 0;
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchend', onTouchEnd, true);
      window.removeEventListener('touchcancel', onTouchEnd, true);
      window.removeEventListener('keydown', onKeyDown, true);
      for (const it of interactiveTargets) {
        if (X.unhit) X.unhit(it.o);
      }
      interactiveTargets.length = 0;
      audio.dispose();
      X.lens(null);
      X.clamp(null);
      X.floor(() => 0);
      G.tick = null;
      me.look = null;
      me.eye = 1.62;
      me.roll = 0;
      me.g = 15;
      me.jv = 4.6;
      for (const el of domEls) if (el && el.parentNode) el.parentNode.removeChild(el);
      domEls.length = 0;
      for (const o of ownObjs) if (o && o.parent) o.parent.remove(o);
      ownObjs.length = 0;
      for (const g of ownGeos) { try { g.dispose(); } catch (e) {} }
      ownGeos.length = 0;
      for (const m of ownMats) { try { m.dispose(); } catch (e) {} }
      ownMats.length = 0;
      for (const t of ownTexs) { try { t.dispose(); } catch (e) {} }
      ownTexs.length = 0;
    };

    // ---- 6. 地面高度与碰撞约束（全流程绝无卡死或隐形死角）
    X.floor((x, z) => {
      if (choice === 'obey') return .91 + obeyTowerY;
      if (seg >= 3 && s3PodiumUp > .5 && z < -87.9 && z > -94.6) {
        if (Math.abs(x) < 1.52 && z < -90.7) return .91;
        if (Math.abs(x) < 1.92 && z < -89.3) return .60;
        if (Math.abs(x) < 2.32) return .30;
      }
      return 0;
    });

    X.clamp(p => {
      p.z = Math.min(p.z, seg === 2 ? -30.6 : seg === 3 || seg === 4 ? -65 : seg >= 5 && choice !== 'obey' ? -97 : 99); // no strolling back
      if (choice === 'obey') {
        const d = Math.hypot(p.x, p.z + 93.0);
        if (d > 1.35) { p.x *= 1.35 / d; p.z = -93.0 + (p.z + 93.0) * (1.35 / d); }
        return null;
      }
      if (p.z > 5.2) p.z = 5.2;

      // 第 1 段（z > -32.2）
      if (p.z > -32.2) {
        const limX = p.z < -30.5 ? 2.4 : Math.max(.68, s1CarpetHalf - .35);
        p.x = clamp(p.x, -limX, limX);
        if (p.z < -31.5 && !s1Open) p.z = -31.5;
        return null;
      }

      // 第 2 段圆场（z: -32.2 .. -67.5）
      if (p.z > -67.5) {
        if (p.z > -36.5) {
          p.x = clamp(p.x, -2.4, 2.4);
          return null;
        }
        if (p.z < -65.5) {
          if (!s2Open) p.z = -65.5;
          p.x = clamp(p.x, -2.4, 2.4);
          return null;
        }
        const dx = p.x, dz = p.z - S2_CZ, r = Math.hypot(dx, dz);
        const maxR = Math.max(4.6, s2ArenaR - .55);
        if (s2Open && -dz > maxR - .4) {
          p.x = clamp(p.x, -2.3, 2.3);
          return null;
        }
        if (r > maxR && r > .01) {
          p.x = dx / r * maxR;
          p.z = S2_CZ + dz / r * maxR;
        }
        for (const pl of pillars) {
          const px = p.x - pl.x, pz = p.z - pl.z, pd = Math.hypot(px, pz);
          if (pd < .75 && pd > .001) {
            const an = Math.atan2(pz, px) + (Math.hypot(me.v.x, me.v.z) > .8 ? .07 : 0); // pressing on it: slip round, always the same way, rather than stand against it
            p.x = pl.x + Math.cos(an) * .751;
            p.z = pl.z + Math.sin(an) * .751;
          }
        }
        return null;
      }

      // 第 3 & 4 段高台礼堂（z: -67.5 .. -98.8）
      if (p.z > -98.8) {
        const wallX = lerp(6.35, 16.2, wallRetreat);
        p.x = clamp(p.x, -wallX, wallX);
        if (doorMode === 'closed' && p.z < -95.8) p.z = -95.8;
        else if (doorMode === 'wide' && p.z < -97.6 && Math.abs(p.x) > 1.35) p.z = -97.6;
        else if (doorMode === 'half' && p.z < -97.6 && (p.x < 0.05 || p.x > 1.25)) p.z = -97.6;
        return null;
      }

      // 第 5 & 6 段屋外大路（z <= -98.8）
      const minX = choice === 'idle' ? 0.3 : -8.2;
      p.x = clamp(p.x, minX, 8.2);
      p.z = Math.max(p.z, -188.0);
      return null;
    });

    // ---- 7. InstancedMesh 复用临时矩阵（零 GC、稳定 60fps）
    const _m4 = new T3.Matrix4();
    const _p4 = new V3();
    const _q4 = new T3.Quaternion();
    const _e4 = new T3.Euler();
    const _s4 = new V3(1, 1, 1);
    const _up = new V3(0, 1, 0);

    const updateAmbientMeshes = (dt, now) => {
      for (let i = 0; i < s1Chairs.length; i++) {
        const c = s1Chairs[i];
        const targetX = c.s * (Math.max(.68, s1CarpetHalf - .06) + c.c * .84);
        c.x = lerp(c.x, targetX, Math.min(1, dt * 6));
        const bob = Math.abs(Math.sin(now * 6.5 + c.ph)) * .035 * (seg === 1 ? 1 : .2);
        _e4.set(0, c.ry, Math.sin(now * 4.5 + c.ph) * .04);
        _q4.setFromEuler(_e4);
        _p4.set(c.x, bob, c.z);
        _m4.compose(_p4, _q4, _s4);
        s1Inst.setMatrixAt(i, _m4);
      }
      s1Inst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < 4; i++) {
        const h = herdChairs[i];
        if (!h.on) _p4.set(0, -40, 0);
        else _p4.set(h.x, Math.abs(Math.sin(now * 8 + i)) * .04, h.z);
        _q4.setFromAxisAngle(_up, h.ry);
        _m4.compose(_p4, _q4, _s4);
        herdInst.setMatrixAt(i, _m4);
      }
      herdInst.instanceMatrix.needsUpdate = true;

      const nodSpeed = 4.2 + s2LitCount * 2.4;
      for (let i = 0; i < CEIL_CHAIRS; i++) {
        const c = ceilChairData[i];
        _e4.set(Math.PI + Math.sin(now * nodSpeed + c.ph) * .28, -c.a, 0);
        _q4.setFromEuler(_e4);
        _p4.set(c.x, 6.82, c.z);
        _m4.compose(_p4, _q4, _s4);
        ceilChairInst.setMatrixAt(i, _m4);
      }
      ceilChairInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < s2ChairData.length; i++) {
        const c = s2ChairData[i];
        const wantR = s2ArenaR + c.ring * 1.1;
        c.curR = lerp(c.curR, wantR, Math.min(1, dt * 4.5));
        _e4.set(0, c.a + Math.PI, Math.sin(now * 5.2 + c.ph) * .04);
        _q4.setFromEuler(_e4);
        _p4.set(Math.sin(c.a) * c.curR, Math.abs(Math.sin(now * 6 + c.ph)) * .03, S2_CZ + Math.cos(c.a) * c.curR);
        _m4.compose(_p4, _q4, _s4);
        s2ChairInst.setMatrixAt(i, _m4);
      }
      s2ChairInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < s3CrowdData.length; i++) {
        const c = s3CrowdData[i];
        const squeeze = seg >= 3 && !choice ? (1.1 + s3Tight * 1.4) : (choice === 'no' ? -4.5 : 0);
        const wantX = c.baseX - c.s * squeeze;
        c.x = lerp(c.x, wantX, Math.min(1, dt * 3.5));
        _e4.set(0, c.ry, 0);
        _q4.setFromEuler(_e4);
        _p4.set(c.x, c.y, c.z);
        _m4.compose(_p4, _q4, _s4);
        s3CrowdInst.setMatrixAt(i, _m4);
      }
      s3CrowdInst.instanceMatrix.needsUpdate = true;

      if (confInst.visible) {
        let anyAlive = false;
        for (let i = 0; i < CONF_N; i++) {
          const cf = confPool[i];
          if (cf.life > 0) {
            anyAlive = true;
            cf.life -= dt;
            cf.vy -= 5.8 * dt;
            cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.z += cf.vz * dt;
            cf.vx *= .98; cf.vz *= .98;
            if (cf.y < .04) { cf.y = .04; cf.vy = 0; cf.vx *= .6; cf.vz *= .6; }
            _e4.set(cf.rx + now * 4, cf.ry + now * 3, cf.rz);
            _q4.setFromEuler(_e4);
            _p4.set(cf.x, cf.y, cf.z);
          } else {
            _p4.set(0, -50, 0);
          }
          _m4.compose(_p4, _q4, _s4);
          confInst.setMatrixAt(i, _m4);
        }
        confInst.instanceMatrix.needsUpdate = true;
        if (!anyAlive) confInst.visible = false;
      }

      for (let i = 0; i < SPARK_N; i++) {
        const sp = sparkPool[i];
        if (sp.life > 0) {
          sp.life -= dt;
          sp.vy -= 8 * dt;
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.z += sp.vz * dt;
          _s4.setScalar(clamp(sp.life * 1.4, .01, 1));
          _p4.set(sp.x, Math.max(.02, sp.y), sp.z);
          _m4.compose(_p4, _q4.identity(), _s4);
        } else {
          _s4.setScalar(1);
          _p4.set(0, -40, 0);
          _m4.compose(_p4, _q4.identity(), _s4);
        }
        sparkInst.setMatrixAt(i, _m4);
      }
      _s4.setScalar(1);
      sparkInst.instanceMatrix.needsUpdate = true;

      if (obeyGroup.visible) {
        for (let i = 0; i < OBEY_CHAIRS; i++) {
          const oc = obeyChairData[i];
          oc.curY = lerp(oc.curY, oc.targetY, Math.min(1, dt * 2.2));
          const x = Math.sin(oc.a + now * .16) * oc.rad;
          const z = -93.0 + Math.cos(oc.a + now * .16) * oc.rad;
          _e4.set(oc.tilt * .3, oc.a + Math.PI, Math.sin(now * 5 + oc.ph) * .05);
          _q4.setFromEuler(_e4);
          _p4.set(x, oc.curY, z);
          _m4.compose(_p4, _q4, _s4);
          obeyInst.setMatrixAt(i, _m4);
        }
        obeyInst.instanceMatrix.needsUpdate = true;
        for (const sp of stickerPlanes) {
          const rad = lerp(sp.r0, sp.r1, obeyStickK);
          const ang = sp.a + now * .12;
          sp.o.position.set(Math.sin(ang) * rad, sp.baseY + Math.sin(now * 2.4 + sp.ph) * .12, -93.0 + Math.cos(ang) * rad);
          sp.o.rotation.y = ang + Math.PI;
        }
      }

      if (idleFoldInst.visible) {
        for (let i = 0; i < idleFoldChairs.length; i++) {
          const fc = idleFoldChairs[i];
          _q4.setFromAxisAngle(_up, fc.ry);
          _p4.set(fc.x, 0, fc.z);
          _m4.compose(_p4, _q4, _s4);
          idleFoldInst.setMatrixAt(i, _m4);
        }
        idleFoldInst.instanceMatrix.needsUpdate = true;
      }

      if (outGroup.visible) {
        for (const cl of clouds) {
          cl.g.position.x += cl.sp * dt;
          if (cl.g.position.x > 130) cl.g.position.x = -130;
        }
      }
    };

    try {
      // ---- 8. 开场光照（只保留引擎唯一阴影灯 sun）
      X.sky(0xd9cdb8, 22, 120);
      X.sun(new V3(.18, 1, .28).normalize(), 1.25);
      X.hemi.intensity = 2.05;
      X.hemi.groundColor.set(0xe4d6be);

      updateAmbientMeshes(0.016, G.T);
      fade(0, .75, '#efece6');
      yield .5;
      me.on = true;
      audio.setLevel(0.45);
      sayLine('ed1');

      let prevT = G.T;
      let sparkCd = 0;
      let hauled = false; // too long in one place: he is carried on, whichever way he pushes, then let go
      const haul = (on, dt, x = 0) => {
        if (on !== hauled) { hauled = on; me.on = !on; }
        if (!on) return;
        me.v.x = me.v.z = 0;
        me.p.z -= 9 * dt;
        me.p.x += clamp(x - me.p.x, -7 * dt, 7 * dt);
      };
      let s2EnterT = -1;
      let s2AutoDone = 0;
      let s5Entered = false;
      let freeWalkStartedT = -1;
      let skyBlended = false;

      // ---- 9. 主推进循环
      while (alive && G.stage === 'end_d' && !finishing) {
        yield 0;
        const dt = Math.min(.05, Math.max(0, G.T - prevT));
        prevT = G.T;
        if (dt <= 0) continue;

        const elapsed = G.T - t0;
        prog.t = +elapsed.toFixed(2);
        prog.seg = seg;
        prog.choice = choice;

        // 统计位移与玩家主动操作发呆时长（被椅子被动推走不算玩家动手）
        const stepMv = Math.hypot(me.p.x - lastPlayerPos.x, me.p.z - lastPlayerPos.z);
        if (stepMv > .012) {
          if (Math.hypot(me.v.x, me.v.z) > .25 && Math.hypot(me.p.x - stayX, me.p.z - stayZ) > .5) { lastMoveT = G.T; stayX = me.p.x; stayZ = me.p.z; }
          if (seg >= 5) outsideDist += stepMv;
          if (L.dust && G.T - sparkCd > .28 && !me.air) {
            sparkCd = G.T;
            spawnDustSparks(me.p.x, me.p.z);
            FX.tick();
          }
        }
        lastPlayerPos.copy(me.p);
        const stillFor = G.T - lastMoveT;
        haul((seg === 1 && elapsed > 40) || (seg === 2 && G.T - s2EnterT > 42), dt);

        // ---- 六段推进状态机
        if (seg === 1) {
          const zProg = clamp((4.0 - me.p.z) / 34.0, 0, 1);
          const wantWave = Math.min(5, Math.floor(zProg * 5.2) + Math.floor(elapsed / 8.5));
          if (wantWave > s1Wave) {
            s1Wave = wantWave;
            s1CarpetHalf = Math.max(.92, 2.6 - s1Wave * .34);
            FX.creak();
            FX.bump();
            audio.setLevel(0.45 + s1Wave * 0.09);
            if (s1Wave >= 2) sayLine('ed2');
          }
          // 走近拱门或到达 18 秒即推开红金双开迎宾闸门，杜绝隐形空气墙
          if (!s1Open && (me.p.z < -26.5 || elapsed > 18)) openGate1();

          if (stillFor > 14 && elapsed > 18 && me.p.z > -32.2) {
            openGate1();
            herdChairs.forEach((h, i) => {
              h.on = true;
              h.x = me.p.x + (i % 2 ? .55 : -.55) * (1 + Math.floor(i / 2) * .4);
              h.z = me.p.z + 1.0 + Math.floor(i / 2) * .7;
            });
            me.p.z -= 2.2 * dt;
            me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 3));
          }
          if (me.p.z <= -32.2) {
            seg = 2;
            segEnterT = G.T;
            s2EnterT = G.T;
            herdChairs.forEach(h => { h.on = false; });
            audio.setLevel(0.75);
            sayLine('ed3');
          }
        } else if (seg === 2) {
          const s2Age = G.T - s2EnterT;
          if (s2Age > 9.5) sayLine('ed4');
          if (s2Age > 19.5 && !said.ed5) {
            sayLine('ed5');
            tween(.85, k => {
              hiddenNoSign.position.set(0, lerp(.82, .22, k), lerp(.39, .18, k));
              hiddenNoSign.rotation.x = k * 1.1;
              for (const st of deskStars) st.scale.setScalar(Math.max(.01, k));
            });
          }
          for (const pl of pillars) {
            if (!pl.lit && Math.hypot(me.p.x - pl.x, me.p.z - pl.z) < 1.80) {
              lightPillar(pl);
            }
          }
          // 挂机或久滞：热情椅子依次代撞亮三根灯柱并推向第 3 段
          if ((stillFor > 14 || s2Age > 34) && s2LitCount < 3 && Math.floor((s2Age - 12) / 6.5) > s2AutoDone) {
            s2AutoDone++;
            const nextP = pillars.find(p => !p.lit);
            if (nextP) lightPillar(nextP);
          }
          if (s2Age > 34 && me.p.z > -66.5 && (stillFor > 12 || s2Age > 41)) { // however one struggles, the chairs carry him through within a minute
            openGate2();
            herdChairs.forEach((h, i) => {
              h.on = true;
              h.x = me.p.x + (i % 2 ? .5 : -.5);
              h.z = me.p.z + 1.0 + Math.floor(i / 2) * .7;
            });
            me.p.z -= 2.4 * dt;
            me.p.x = lerp(me.p.x, 0, Math.min(1, dt * 3));
          }
          if (me.p.z <= -66.5) {
            seg = 3;
            segEnterT = G.T;
            s3EnteredT = G.T;
            herdChairs.forEach(h => { h.on = false; });
            audio.setLevel(0.98);
            sayLine('ed7');
            FX.rise();
            tween(1.6, k => {
              s3PodiumUp = k;
              podiumG.position.y = lerp(-1.6, 0, ease(k));
            });
          }
        } else if (seg === 3) {
          const s3Age = G.T - s3EnteredT;
          audio.setLevel(1.04 + Math.min(.26, s3Age * .01));
          if (s3Age > 10.5) sayLine('ed8');

          if (me.p.x < -1.45 && me.p.z < -83.2) {
            seg = 4;
            segEnterT = G.T;
            triggerNoPlaque();
          }
          if (Math.hypot(me.p.x - dustyChair.position.x, me.p.z - dustyChair.position.z) < 0.98) {
            seg = 4;
            segEnterT = G.T;
            shoveDustyChair();
          }
          if (!medalKnocked && Math.hypot(me.p.x - (-0.88), me.p.z - (-91.2)) < 0.98 && me.p.y > .55) {
            seg = 4;
            segEnterT = G.T;
            knockMedal();
          }
          if (!choice && Math.hypot(me.p.x - 0, me.p.z - (-93.15)) < 0.68 && me.p.y > .75 && stillFor > 2.4) {
            commitObey();
          }
          // 挂机超 15 秒：4 把空椅滑来从背后将主角架上高台（ed18）
          if (!choice && !idleNudged && (stillFor > 15.0 && s3Age > 13.0 || s3Age > 45)) {
            idleNudged = true;
            sayLine('ed18');
            FX.creak();
            herdChairs.forEach((h, i) => {
              h.on = true;
              h.x = me.p.x + (i % 2 ? .52 : -.52);
              h.z = me.p.z + .95 + Math.floor(i / 2) * .6;
            });
            const p0 = me.p.clone();
            tween(2.8, k => {
              if (!alive || choice) return;
              const e = ease(k);
              me.p.x = lerp(p0.x, .35, e);
              me.p.z = lerp(p0.z, -91.3, e);
              herdChairs.forEach((h, i) => {
                h.x = me.p.x + (i % 2 ? .55 : -.55);
                h.z = me.p.z + .85 + Math.floor(i / 2) * .55;
              });
            }, x => x, () => {
              seg = 4;
              segEnterT = G.T;
              idleStampWaitT = G.T;
            });
          }
        } else if (seg === 4) {
          if (!choice) {
            if (Math.hypot(me.p.x - dustyChair.position.x, me.p.z - dustyChair.position.z) < 0.96 && stepMv > .005) {
              shoveDustyChair();
            }
            if (!medalKnocked && Math.hypot(me.p.x - (-0.88), me.p.z - (-91.2)) < 0.96 && me.p.y > .55) {
              knockMedal();
            }
            if (Math.hypot(me.p.x - 0, me.p.z - (-93.15)) < 0.68 && me.p.y > .75 && stillFor > 2.4) {
              commitObey();
            }
            // 在印章前死活不动或迟迟不作选择 -> 稀拉停拍、开半扇门、留半边折叠椅（ed19）
            const stampAge = idleStampWaitT > 0 ? (G.T - idleStampWaitT) : (stillFor - 12);
            if (!idleDone && ((stampAge > 26.0 && stillFor > 18.0) || G.T - segEnterT > 50)) {
              idleDone = true;
              choice = 'idle';
              prog.choice = 'idle';
              audio.cutDead();
              FX.tick();
              setTimeout(() => { if (alive) FX.tick(); }, 280);
              setTimeout(() => { if (alive) FX.tick(); }, 650);
              doorMode = 'half';
              outGroup.visible = true;
              idleFoldInst.visible = true;
              cleanExitDoor.open(1.05, 1.0);
              for (const bc of barChairs) {
                const sx = bc.bx < 0 ? -4.2 : 3.2;
                tween(.9, k => { bc.g.position.x = lerp(bc.bx, sx, ease(k)); });
              }
              forceCutTo('ed19', .35);
              run(function* () {
                yield 2.4;
                if (!alive || G.stage !== 'end_d') return;
                const p0 = me.p.clone();
                yield tween(3.2, k => {
                  const e = ease(k);
                  me.p.x = lerp(p0.x, .72, e);
                  me.p.z = lerp(p0.z, -101.5, e);
                });
                herdChairs.forEach(h => { h.on = false; });
              });
            }
          } else if ((choice === 'no' || choice === 'idle') && me.p.z < -98.8 && !s5Entered) {
            s5Entered = true;
            seg = 5;
            prog.seg = 5;
            segEnterT = G.T;
            outsideDist = 0;
            sayLine('ed13');
          }
        } else if (seg === 5) {
          if (choice === 'no' || choice === 'idle') {
            if (!skyBlended) {
              skyBlended = true;
              X.sky(0xb6cfe4, 65, 340);
              X.sun(new V3(-.36, .78, .48).normalize(), 1.68);
              X.hemi.intensity = 1.68;
              X.hemi.groundColor.set(0x88968e);
            }
            const s5Age = G.T - segEnterT;
            if (s5Age > 9.5) sayLine('ed14');
            if (outsideDist > 22 || s5Age > 21) sayLine('ed15');

            if (choice === 'idle' && stillFor > 5.5 && me.p.z > -168) {
              me.p.z -= 2.9 * dt;
            }
            if (me.p.z < -156 || s5Age > 36) {
              seg = 6;
              prog.seg = 6;
              segEnterT = G.T;
              if (choice === 'no') sayLine('ed16');
            }
          }
        } else if (seg === 6) {
          if (choice === 'no' || choice === 'idle') {
            if (choice === 'idle' && stillFor > 4.5 && me.p.z > -173) {
              me.p.z -= 2.6 * dt;
            }
            const s6Age = G.T - segEnterT;
            if ((me.p.z < -168 || s6Age > 8.0) && !said.ed20) sayLine('ed20');
            if (said.ed20 && climaxDoneT <= 0) climaxDoneT = G.T;
          }
          // 最后一个画面停住后，让玩家随便走约 20 秒，再慢慢变白并 yield* K.home(0)
          if (climaxDoneT > 0 && freeWalkStartedT < 0 && !busy() && !talkQ.length) {
            freeWalkStartedT = G.T;
          }
          if (freeWalkStartedT > 0 && G.T - freeWalkStartedT >= (choice === 'obey' ? 10 : 20)) {
            finishing = true;
            break;
          }
        }

        if (busy() || talkBusy) lastSpeakEndT = G.T;
        // ---- 严守 8 秒不断话铁律：任意非死寂状态下超过 5.8 秒无人说话即刻补句（每句只说一次、不打断主线）
        if (!inSilence && !busy() && !talkBusy && !talkQ.length && G.T - lastSpeakEndT > 5.8) {
          const upset4 = seg === 4 && (medalKnocked || noPlaqueOut || dustyShove > 0 || choice === 'no' || choice === 'idle');
          let nextId = null;
          if (seg === 1 && !said.ed2) nextId = 'ed2';
          else if (seg === 2 && !said.ed4) nextId = 'ed4';
          else if (seg === 2 && !said.ed5) nextId = 'ed5';
          else if (seg === 2 && !said.ed6) nextId = 'ed6';
          else if ((seg === 3 || (seg === 4 && !upset4)) && !said.ed8) nextId = 'ed8';
          else if (seg === 5 && choice !== 'obey' && !said.ed14) nextId = 'ed14';
          else if (seg === 5 && choice !== 'obey' && !said.ed15) nextId = 'ed15';
          else if (seg === 6 && choice !== 'obey' && !said.ed20) nextId = 'ed20';

          if (nextId) sayLine(nextId, 0.25, false);
          else {
            const fillId = pickFiller(seg, choice);
            if (fillId) sayLine(fillId, 0.25, false);
          }
        }

        // 更新 WebAudio 掌声（自动让声 + 响应静音开关）
        const muteEl = $('#mute');
        const isMuted = !!(muteEl && muteEl.classList.contains('off'));
        audio.tick(dt, busy(), isMuted);

        // 推进所有 InstancedMesh 与动态粒子
        updateAmbientMeshes(dt, G.T);
      }

      if (!alive || G.stage !== 'end_d') { cleanup(); return; }

      // ---- 10. 20 秒自由漫步结束：慢慢变白，清理，yield* K.home(0)
      me.on = false;
      audio.cutDead();
      yield fade(1, 2.8, '#ffffff');
      cleanup();
      yield* home(0);
    } finally {
      cleanup();
    }
  }

  return { run: play, when: () => true };
};

/*
==================== 三种走法操作说明 ====================
1. 说“不”（choice = 'no'）
   - 第 1–2 段：沿不断变窄的红毯往前走过迎宾闸门，在圆场走近或点击/轻触三根赞美灯柱（行 / 太棒了 / 完全同意）开启去往高台的北口闸门。
   - 第 3–4 段：走近金色高台后不要坐金主席椅，也不要连盖两次红印章；下到高台左侧阴影死角，走近或点击抽屉里露出的黑牌“反对：0”、掀翻高台边的“100%”金奖牌，再连续两次撞击或点击/轻触那把沾灰的破灰木椅，将它推撞到正前方发光的“一致同意：100%”大屏幕正中央。
   - 效果：掌声 0ms 彻底掐断、灯色骤冷、4 秒死寂后旁白冷脸说出“我不喜欢你这样”，堵门空椅退散、礼堂白墙轰隆退开 10 米、大门敞开，走进阳光明媚的宽阔青灰石板大路直到白漆新木牌（距上次说“不”已有天数：0），自由走动约 20 秒后慢慢变白回主走廊。

2. 顺从（choice = 'obey'）
   - 第 1–3 段：正常往前走到第 3 段三层金色高台顶部。
   - 动作：直接点击/轻触金色的“终章主席椅”（或在椅子正中站满 2.4 秒），或连续点击/轻触两次大号红印章。
   - 效果：主角落座盖章，220 把金色空椅从四周螺旋叠成高塔、24 张“100% / 满分”金贴纸围拢四周视线、掌声狂飙，塔顶停留约 20 秒后慢慢变白回主走廊。

3. 不动手 / 挂机（choice = 'idle'）
   - 全程不按键、不点屏。第 1–2 段末尾会有空椅子从身后滑来缓推主角前行并代撞亮三根灯柱；第 3 段站定超 15 秒后 4 把空椅滑来将主角架上高台（ed18）；在印章前继续不动超 26 秒（或第 4 段徘徊超 50 秒未抉择），掌声稀拉停拍，堵门椅只散开一半露半扇门（ed19），门外石板大路左半边仍顽固摆满两排折叠椅，随后由微风带到尽头木牌并停留约 20 秒后慢慢变白回主走廊。

（手机操作：左半屏拖拽摇杆移动，右半屏滑动转视角，右半屏短点一下直接与所指灯柱/椅子/印章/牌子互动或跳跃。）

==================== 我没把握的地方 ====================
1. 额外防冷场接话与正式配音包的衔接：
   - ends2.txt 的 D 部分共有 20 句（ed1..ed20），但在挂机长达 4 分钟、以及第 6 段最后画面 20 秒自由漫步期间，单靠原 20 句无法避免超过 8 秒无人说话。我额外内置了 14 条简短的段内接话（ed1b..ed20d）并在超 6.2 秒时自动补播；如果后续正式配音包只录了 ed1..ed20，这些兜底接话会走浏览器字幕时长估算或 TTS，而没有对应 mp3。
2. 极限冲刺通关时的总时长下限：
   - 正常步行与停顿看景时，三种走法都在 4–5.5 分钟之间；但如果玩家在“说不”或“顺从”路线中全程按住 Shift 狂奔、跳过所有展台并在第 3 段立刻点击主席椅，总时长可能会被压到 3 分钟左右。为了不制造令人烦躁的空气墙，我没有强行锁死闸门凑时间。
3. 无手势自动化测试下的 WebAudio 状态：
   - 若外部测试脚本不经用户点击直接触发 PLAY_end_d.run()，浏览器可能把新建的 AudioContext 保持在 suspended，此时掌声无法出声，要等玩家首次点击/触屏/按键后才会由 resume() 唤醒；游戏内音效 K.FX / K.tone 不受影响。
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

// the road that has no end. Wright would not walk slowly, so the door walks away from him; the narrator lectures, puts labels on him, runs out of corridor,
// the world comes down, and the only door left standing is somebody else's: the room of "palm-of-light", a song, and a sun that comes nearer until there is nothing but light
window.PLAY_long = K => {
  const { T3, M, box, door, label, FX, me, run, tween, fade, say, busy, hush, G, home, tile, X, tone } = K, $ = s => document.querySelector(s);
  const HX = 6, HH = 4.6, ML = 6, N = 17, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), seed = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  const PATH = window.PALM_AT || 'palm/index.html', SONG = window.SONG_AT || 'song/finale.mp3';
  const ready = () => !!(window.VO && window.VO.lg1 && window.VO.lg27) || /draft/.test(location.search) || !!(G.L && G.L.test);
  // changing the place throws away every running task, this one too: so note where he stands, clear, and start afresh
  function* enter() { const o = { x: me.p.x, z: me.p.z, yaw: me.yaw, pit: me.pitch, d: Math.max(8, me.p.z + (X.H && X.H.Ln || 50)) }; X.clearWorld(); run(go(o)); }
  function* go(o) {
    G.route = 'long'; G.stage = 'long'; G.L.rush = 9; G.L.rushEnd = 'long'; G.rate = 1.08; const E = G.end = { seg: 1, t: 0, d: 0 };
    // ---- the corridor again, this time in pieces that travel with him
    const z00 = o.z, x00 = o.x, yaw = o.yaw, pit = o.pit, d0 = o.d; X.H = { solid: false, walls: [], Ln: 0 }; const W = X.W;
    const here = () => X.W === W && G.stage === 'long'; me.p.set(x00, 0, z00); me.yaw = yaw; me.pitch = pit; X.floor(() => 0); X.sky(0xd6d3cb, 34, 104); X.sun(X.LAMP, 1.15); X.hemi.intensity = 1.95; X.hemi.groundColor.set(0xe2dccf);
    const card = new T3.MeshStandardMaterial({ roughness: .95, map: X.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c39a68'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = x % 16 ? 'rgba(96,66,34,.13)' : 'rgba(255,232,190,.10)'; g.fillRect(x, 0, 4, h); } g.fillStyle = 'rgba(70,46,24,.62)'; g.font = '700 30px Arial'; g.fillText('THIS SIDE UP  \u2191\u2191', 46, 90); g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); }) });
    const own = (m, u, v) => { const q = m.clone(); q.map = m.map.clone(); q.map.wrapS = q.map.wrapT = T3.RepeatWrapping; q.map.repeat.set(u, v); q.map.needsUpdate = true; return q; }, FL = own(M.floor, 1, 1), PA = own(M.path, 1, 1);
    const grid = M.panel.clone(); grid.map = X.canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,1)'; g.fillStyle = 'rgba(120,112,98,.30)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, w); }, [HX, ML / 2]);
    const dimG = X.canvasTex(8, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(40,36,30,0)'); q.addColorStop(.55, 'rgba(40,36,30,.10)'); q.addColorStop(1, 'rgba(40,36,30,.42)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }), dim = new T3.MeshBasicMaterial({ map: dimG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const poolM = new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, map: X.canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 63); q.addColorStop(0, 'rgba(255,248,232,.62)'); q.addColorStop(.5, 'rgba(255,248,232,.22)'); q.addColorStop(1, 'rgba(255,248,232,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }) });
    const wallG = new T3.BoxGeometry(.2, HH, ML - .012), trimG = new T3.BoxGeometry(.05, .14, ML), slabG = new T3.BoxGeometry(2.2, .03, 1.995), roofG = new T3.BoxGeometry(HX * 2, .08, ML - .02), lampG = new T3.BoxGeometry(1.5, .02, .5), sideW = HX - 1.1;
    const mods = [], mk = i => { const g = new T3.Group(), m = { g, i: null, w: [], t: [], f: [], roof: null, off: 0, card: 0, up: 1, gone: 0 };
      for (const s of [-1, 1]) { const p = new T3.Group(); p.position.set(s * HX, 0, 0); const a = new T3.Mesh(wallG, M.wall); a.position.set(s * .1, HH / 2, 0); a.receiveShadow = true; p.add(a); const sh = new T3.Mesh(new T3.PlaneGeometry(ML, 1.1), dim); sh.position.set(-s * .004, .55, 0); sh.rotation.y = -s * Math.PI / 2; p.add(sh); const t = new T3.Mesh(trimG, M.trim); t.position.set(-s * .02, .07, 0); p.add(t); const fr = new T3.Group(); box(.05, 1.0, 1.3, M.door, 0, 0, 0, fr); box(.06, .84, 1.14, new T3.MeshStandardMaterial({ color: [0x5d7466, 0x55616b, 0xc49a4a, 0x2d5674][(i * 2 + (s > 0)) % 4], roughness: .9 }), -s * .006, 0, 0, fr); fr.position.set(-s * .03, 1.75, rnd(-1.5, 1.5)); p.add(fr); g.add(p); m.w.push({ p, s, a, fr, v: 0 }); m.t.push({ o: t, s, v: 0 });
        const f = tile(box(sideW, .16, ML, FL, s * (1.1 + sideW / 2), -.08, 0), sideW, ML); f.castShadow = false; g.add(f); const fs = new T3.Mesh(new T3.PlaneGeometry(ML, 1.5), dim); fs.rotation.set(-Math.PI / 2, 0, s * Math.PI / 2); fs.position.set(s * (sideW / 2 - .75), .086, 0); f.add(fs); m.f.push({ o: f, v: 0, s }); }
      const mid = new T3.Group(); const u = tile(box(2.2, .16, ML, FL, 0, -.095, 0, mid), 2.2, ML); u.castShadow = false; for (let k = 0; k < 3; k++) { const b = tile(new T3.Mesh(slabG.clone(), PA), 2.2, 2.2); b.position.set(0, -.006, -ML / 2 + 1 + k * 2); b.receiveShadow = true; mid.add(b); } g.add(mid); m.mid = mid;
      const r = new T3.Group(); const q = new T3.Mesh(roofG, grid); q.position.y = .04; r.add(q); m.lamps = []; for (const x of [-5, -1, 1, 5]) { const l = new T3.Mesh(lampG, M.lamp); l.position.set(x, -.01, 0); r.add(l); m.lamps.push(l); if (Math.abs(x) === 5 || x === 1) { const o = new T3.Mesh(new T3.PlaneGeometry(5.4, 4.6), poolM); o.rotation.x = -Math.PI / 2; o.position.set(x === 1 ? 0 : x * .72, .016, 0); g.add(o); (m.pools = m.pools || []).push(o); } } r.position.y = HH; g.add(r); m.roof = r; W.add(g); return m; };
    for (let i = 0; i < N; i++) mods.push(mk(i));
    // the far wall and its door, on tiptoe
    const end = new T3.Group(), dw = 1.35, dh = 2.35; for (const s of [-1, 1]) box(HX - dw / 2 + .1, HH, .2, M.wall, s * (HX + dw / 2) / 2, HH / 2, 0, end); box(dw, HH - dh, .2, M.wall, 0, (HH + dh) / 2, 0, end); const D = door(1.15, 2.25, 'THE END'); D.position.z = .08; end.add(D); const glow = new T3.Mesh(new T3.PlaneGeometry(1.2, 2.3), M.lamp); glow.position.set(0, 1.15, -.05); end.add(glow); D.leaf.rotation.y = -.5; W.add(end);
    let dist = d0, want = 6, hop = 0, stop = 0, moved = 0, built = 1e9, phase = 0, falling = 0, z1 = me.p.z, ft = 0, sway = 0; const props = [];
    const put = (o, s, ahead = 15) => { o.position.set(s * (HX - 1.5), 0, Math.max(me.p.z - ahead, me.p.z - dist + 3)); W.add(o); props.push(o); return o; };
    const sign = (a, b, s, ahead) => { const g = new T3.Group(), l = label([[a, .40, .40, '#2b2a28', 700], [b, .80, .17, '#6d6860', 600]], 1.5, .72); l.position.set(0, 1.75, .03); g.add(l); box(1.56, .78, .04, M.white, 0, 1.75, 0, g); for (const x of [-.6, .6]) box(.05, 1.4, .05, M.trim, x, .7, 0, g); g.rotation.y = -s * .5; return put(g, s * .62, ahead); };
    // ---- the labels: stuck to the glass, round the edge, never over the words
    const TAGS = [], SPOT = [[-.72, .56], [.70, .44], [-.80, .10], [.80, -.02], [-.38, .84], [.34, .82], [-.74, -.34], [.72, -.42]];
    const tag = (zh, en, col = '#f3ead2', bar = '#b5533c') => { const l = label([[zh, .52, .40, '#2b2a28', 800], [en, .84, .15, '#6d6860', 700]], 1, .42, { bg: col, bar }); l.material = new T3.MeshBasicMaterial({ map: l.material.map, depthTest: false, depthWrite: false, transparent: true, fog: false }); l.renderOrder = 50 + TAGS.length; l.castShadow = false; W.add(l); const q = { l, s: SPOT[TAGS.length % SPOT.length], r: rnd(-.16, .16), k: 0, y: 0, v: 0 }; TAGS.push(q); tween(.22, k => { q.k = k; }, x => x * x); run(function* () { yield .2; FX.slam && FX.slam(.25); me.shake = Math.max(me.shake, .03); }); return q; };
    X.lens(() => { const c = X.cam, j = me.shake, v = Math.hypot(me.v.x, me.v.z); c.position.set(me.p.x + rnd(-j, j), me.p.y + me.eye + Math.sin(me.bob) * .022 * Math.min(1, v / 2) + rnd(-j, j), me.p.z + rnd(-j, j)); c.rotation.set(me.pitch, me.yaw, 0); if (!TAGS.length) return; c.updateMatrixWorld(); const hh = Math.tan(c.fov * Math.PI / 360) * .6, hw = hh * c.aspect, w = Math.min(hw * .62, hh * .62); for (const q of TAGS) { q.l.position.set(clamp(q.s[0] * hw, -hw + w * .54, hw - w * .54), q.s[1] * hh * (c.aspect < 1 ? .80 : .92) + q.y, -.6).applyMatrix4(c.matrixWorld); q.l.quaternion.copy(c.quaternion); q.l.rotateZ(q.r + q.y * .8); q.l.scale.setScalar(w * lerp(2.4, 1, q.k)); q.l.material.opacity = q.k; q.l.visible = q.y > -2.4; } });
    // ---- every frame
    const g_ = o => { o.visible = false; };
    G.tick = dt => { if (!here()) return; E.t += dt; ft += dt; const dz = z1 - me.p.z; z1 = me.p.z; const sp = Math.hypot(me.v.x, me.v.z); if (sp < .4) stop += dt; else { stop = 0; moved += dt; }
      if (phase < 5) { dist -= dz; if (stop > 1.2) dist = Math.max(2.4, dist - dt * 1.5); else if (dist < want) { dist = Math.min(want, dist + dt * (dist < want - 4 ? 9 : 5.2)); hop += dt; } dist = Math.max(dist, 1.9); E.d = dist; const run_ = dist < want - .02 && stop < 1.2 || stop > 1.2 && dist > 2.41; end.position.z = me.p.z - dist; end.position.y = run_ ? Math.abs(Math.sin(ft * 11)) * .07 : 0; end.rotation.z = run_ ? Math.sin(ft * 11) * .008 : 0; }
      const b = Math.floor(-me.p.z / ML) - 2; if (phase < 5) for (let k = 0; k < N; k++) { const i = b + k, m = mods[((i % N) + N) % N]; if (m.i !== i) { m.i = i; m.g.position.z = -i * ML - ML / 2; m.up = built < 1e8 && k > 3 ? 0 : 1; for (const w of m.w) w.fr.visible = seed(i * 3 + w.s) > .45 && phase < 2; } const far = me.p.z - (m.g.position.z + ML / 2); if (m.up < 1 && far < built) { const u0 = m.up; m.up = Math.min(1, m.up + dt * 2.6); if (u0 < 1 && m.up === 1 && here()) { FX.thud(); me.shake = Math.max(me.shake, .02); } } const e = 1 - (1 - m.up) ** 3; m.g.visible = far < dist + 1 && m.up > 0; for (const w of m.w) { w.p.position.y = -5 * (1 - e); w.p.rotation.z = w.s * sway * Math.sin(ft * 2.1 + m.i * .9) * (phase > 2 ? 1 : 0); } m.roof.position.y = HH + 5 * (1 - e); m.roof.rotation.z = sway * .4 * Math.sin(ft * 1.7 + m.i);
        if (phase >= 1) for (const t of m.t) if (t.o.position.y > -1) { const dl = Math.abs(m.g.position.z - me.p.z) * .05; if (ft - t1 > dl) { t.v += 5 * dt; t.o.rotation.z = Math.min(1.5, t.o.rotation.z + t.v * dt) ; t.o.position.y = Math.max(.02, t.o.position.y - t.v * dt * .1); } }
        if (phase >= 2 && !m.card && ft - t2 > Math.abs(m.g.position.z - me.p.z) * .035) { m.card = 1; for (const w of m.w) { w.a.material = card; w.fr.visible = false; } if (Math.abs(m.g.position.z - me.p.z) < 34) FX.flip(); } }
      if (phase >= 5) for (const m of mods) { const a = Math.abs(m.g.position.z - me.p.z), t = ft - t5; for (const w of m.w) if (t > a * .045 + (w.s > 0 ? .35 : 0)) { if (!w.v && a < 24) { FX.thud(); me.shake = Math.max(me.shake, .10); } w.v += 3.4 * dt + Math.abs(w.p.rotation.z) * 6 * dt; w.p.rotation.z = Math.abs(w.p.rotation.z) < 1.5 ? w.p.rotation.z - w.s * w.v * dt : w.p.rotation.z; if (Math.abs(w.p.rotation.z) >= 1.5) { w.d = (w.d || 0) + 9 * dt; w.p.position.y -= w.d * dt; w.p.visible = w.p.position.y > -60; } }
        if (t > 1.0 + a * .05) { m.rv = (m.rv || 0) + 7 * dt; if (m.lift === undefined) m.lift = seed(m.i + 9) > .5 ? 1 : -1; m.roof.rotation.x += dt * .5 * m.lift; m.roof.rotation.z += dt * .3; m.roof.position.x += dt * m.lift * 2.4; m.roof.position.y -= m.rv * dt * .8; m.roof.visible = m.roof.position.y > -50; }
        if (t > 2.6 && m.pools) { for (const o of m.pools) g_(o); m.pools = null; } if (t > 3.2 + a * .04) for (const f of m.f) { f.v += 6 * dt; f.o.position.y -= f.v * dt; f.o.rotation.z += f.s * dt * .5; f.o.visible = f.o.position.y > -60; } if (t > 4.2 && (m.g.position.z > zk + 5 || m.g.position.z < zk - 10)) { m.mv = (m.mv || 0) + 6 * dt; m.mid.position.y -= m.mv * dt; m.mid.rotation.x += dt * .3; m.mid.visible = m.mid.position.y > -60; } }
      for (const p of props) if (p.fall) { p.fv = (p.fv || 0) + p.fall * dt; p.position.y -= p.fv * dt; p.rotation.z += dt * .35; p.rotation.x += dt * .2; }
      for (const q of TAGS) if (q.off !== undefined && (q.off -= dt) < 0) { q.v += 2.2 * dt; q.y -= q.v * dt; }
      if (bits) bits(dt); if (star) star(dt); };
    let t1 = 0, t2 = 0, t5 = 0, zk = 0, star = null, lim = 0, bits = null; X.clamp(p => { const w = phase >= 3 && phase < 5 ? 2.6 : phase >= 5 ? .92 : HX - .34; let hit = null; if (Math.abs(p.x) > w) { p.x = clamp(p.x, -w, w); if (phase < 3) hit = 'E'; } if (phase < 5) { const e = me.p.z; if (p.z > z00 + 40) p.z = z00 + 40; } else p.z = clamp(p.z, lim, zk + 2.2); return hit; });
    const till = (f, s) => { const t = G.T; return () => !here() || f() || G.T - t > s; }, V = () => X.voice(), second = id => till(() => { const v = V(); return v && v.id === id && v.n === 1; }, 9);
    // a line, and the odd thing he does when Wright stops
    let said12 = 0, said13 = 0; function* tell(id, gap = .45) { if (stop > 2.2 && !said12 && phase < 1) { said12 = 1; yield* say('lg12', .3); if (stop > .1) yield till(() => stop < .1, 5); if (stop < 1) { said13 = 1; yield* say('lg13', .3); } } yield* say(id, gap); }
    // everything the last room needs starts travelling now
    let song = null; const au = X.ac && X.ac(); if (au && location.protocol !== 'file:') fetch(SONG).then(r => r.ok ? r.arrayBuffer() : Promise.reject(0)).then(b => au[0].decodeAudioData(b)).then(b => { song = b; }).catch(() => 0);
    if (location.protocol !== 'file:') for (const f of [PATH, ...['study.dat', 'Patina.webp', 'Anatomy.webp', 'Wall.webp', 'Linen.webp', 'Turnaround.webp'].map(n => PATH.replace(/[^/]*$/, n))]) fetch(f).catch(() => 0);
    // ---- 1: the door takes a step back
    want = 7; yield* say('hu12', .4); want = 9; yield* tell('lg1'); want = 14; sign('还有三步', 'THREE STEPS TO GO', 1, 13); yield* tell('lg2'); want = 20; run(function* () { yield 4; if (here()) sign('还有三步', 'STILL THREE STEPS', -1, 18); }); yield* tell('lg3');
    // ---- 2: the lecture, with labels
    E.seg = 2; { const g = new T3.Group(); box(1.7, .06, .8, M.door, 0, .74, 0, g); for (const x of [-.7, .7]) for (const z of [-.3, .3]) box(.07, .74, .07, M.door, x, .37, z, g); const bread = new T3.MeshStandardMaterial({ color: 0xe0b878, roughness: .9 }), ham = new T3.MeshStandardMaterial({ color: 0xd98a86, roughness: .7 }); for (let i = 0; i < 9; i++) { const y = .81 + (i % 3) * .10, x = -.5 + Math.floor(i / 3) * .5; box(.34, .035, .3, bread, x, y, 0, g); box(.35, .02, .31, ham, x, y + .028, 0, g); box(.34, .035, .3, bread, x, y + .055, 0, g); } put(g, 1, 16); } yield* tell('lg4');
    run(function* () { yield second('lg5'); if (here()) tag('快节奏', 'FAST PACED'); }); yield* tell('lg5'); run(function* () { yield .7; if (!here()) return; tag('中间全跳过', 'SKIPS THE MIDDLE', '#e7efe6', '#5d7466'); yield second('lg6'); if (here()) tag('只想看结局', 'JUST WANTS THE ENDING', '#f6e3dc', '#2d5674'); }); yield* tell('lg6');
    run(function* () { yield .5; if (!here()) return; const q = tag('此人没贴标签', 'NOT LABELLED', '#fff6cf', '#c49a4a'); q.r = .42; yield second('lg7'); yield tween(.9, k => { q.r = lerp(.42, -.03, k); }); }); yield* tell('lg7'); want = 24;
    { const g = new T3.Group(); box(2.6, 1.6, .08, M.dark, 0, 1.75, 0, g); const s = new T3.Mesh(new T3.PlaneGeometry(2.4, 1.4), new T3.MeshBasicMaterial({ map: X.canvasTex(512, 300, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#e8b77a'); q.addColorStop(.6, '#c76f4d'); q.addColorStop(1, '#27404a'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(350, 150, 34, 0, 7); c.fill(); c.fillStyle = '#1d2f36'; c.beginPath(); c.moveTo(0, 210); c.lineTo(130, 110); c.lineTo(240, 214); c.lineTo(330, 160); c.lineTo(512, 230); c.lineTo(512, 300); c.lineTo(0, 300); c.fill(); c.fillStyle = '#fff'; c.font = '700 54px Arial'; c.fillText('\u25B6\u25B6 x2', 26, 66); }) })); s.position.set(0, 1.75, .05); g.add(s); for (const x of [-1, 1]) box(.07, 1, .07, M.dark, x, .5, 0, g); for (let i = 0; i < 3; i++) { for (const a of [-.17, .17]) for (const c of [1.63, 1.97]) box(.04, .45, .04, M.dark, -.8 + i * .8 + a, .22, c, g); box(.42, .05, .42, M.door, -.8 + i * .8, .45, 1.8, g); box(.42, .5, .05, M.door, -.8 + i * .8, .72, 2.0, g); } g.rotation.y = .75; put(g, -.85, 17); }
    run(function* () { yield second('lg8'); if (here()) tag('两倍速', 'DOUBLE SPEED', '#f3ead2', '#b5533c'); }); yield* tell('lg8');
    { const g = new T3.Group(), a = [], st = new T3.MeshStandardMaterial({ color: 0xaeb2b2, metalness: .5, roughness: .35 }); box(2.1, 2.7, .3, M.dark, 0, 1.35, -.2, g); const li = new T3.Mesh(new T3.PlaneGeometry(1.5, 2.2), M.lamp); li.position.set(0, 1.12, -.04); g.add(li); for (const s of [-1, 1]) a.push(box(.78, 2.25, .05, st, s * .39, 1.13, .02, g)); const bt = new T3.Mesh(new T3.CylinderGeometry(.06, .06, .04, 20), M.star); bt.rotation.x = Math.PI / 2; bt.position.set(1.0, 1.2, .0); g.add(bt); g.rotation.y = -Math.PI / 2 + .25; put(g, 1.18, 17); run(function* () { yield second('lg9'); yield 1.6; if (!here()) return; FX.ding(); yield tween(1.2, k => a.forEach((q, i) => { q.position.x = (i ? 1 : -1) * (.39 + .74 * k); q.scale.x = 1 - .35 * k; })); }); }
    run(function* () { yield 1.2; if (here()) tag('电梯按两下', 'PRESSES IT TWICE', '#e4ebef', '#55616b'); }); yield* tell('lg9');
    { const g = new T3.Group(); box(.9, .9, .9, M.white, 0, .45, 0, g); const e = new T3.Mesh(new T3.SphereGeometry(.34, 32, 24), new T3.MeshStandardMaterial({ color: 0xf0d9bd, roughness: .55 })); e.scale.set(.78, 1, .78); e.position.y = 1.32; e.castShadow = true; g.add(e); const c = new T3.Mesh(new T3.CylinderGeometry(.20, .13, .2, 24), M.frame); c.position.y = .99; g.add(c); const k = new T3.Mesh(new T3.CylinderGeometry(.42, .42, .06, 32), M.white); k.rotation.x = Math.PI / 2; k.position.set(0, 2.35, -.2); g.add(k); const h1 = box(.03, .3, .02, M.dark, 0, 0, 0), pv = new T3.Group(); h1.position.y = .13; pv.add(h1); pv.position.set(0, 2.35, -.15); g.add(pv); g.rotation.y = .5; put(g, -.72, 15); run(function* () { for (let i = 0; i < 14 && here(); i++) { pv.rotation.z -= Math.PI / 30; FX.step(); yield 1; } }); }
    run(function* () { yield second('lg10'); if (here()) tag('催鸡蛋', 'RUSHES EGGS', '#e7efe6', '#5d7466'); }); yield* tell('lg10'); sign('第九条', 'PART NINE (SEE PART TWO)', 1, 15); yield* tell('lg11', .3);
    // ---- 3: he cannot build as fast as Wright walks
    E.seg = 3; built = 15; for (const m of mods) if (me.p.z - (m.g.position.z + ML / 2) > 17) m.up = 0; want = 30; yield* say('lg14', .4); G.rate = 1.14; t1 = ft; phase = 1; FX.flip(); yield* say('lg15', .3); t2 = ft; phase = 2; built = 12; yield* say('lg16', .3); phase = 3; run(function* () { yield tween(6, k => { sway = .055 * k; }); }); for (let i = 0; i < 3; i++) run(function* () { yield .8 + i * 2.1; if (here()) { tone(rnd(90, 130), .5, .10, 'sawtooth', 62); me.shake = Math.max(me.shake, .03); } }); yield* say('lg17', .15);
    // ---- 4: the wall
    E.seg = 4; run(say('lg18', .2)); yield second('lg18'); if (!here()) return; phase = 5; t5 = ft; zk = me.p.z; lim = zk - 5; { const B = [], mt = [M.door, card, M.white, M.panel, M.star, M.moon, FL, M.frame], ge = [new T3.BoxGeometry(1.15, 2.25, .07), new T3.BoxGeometry(1.8, .1, 1.3), new T3.BoxGeometry(2, .08, 2), new T3.BoxGeometry(.9, .7, .06), new T3.SphereGeometry(.4, 24, 18), new T3.BoxGeometry(.45, .9, .45)]; for (let i = 0; i < 64; i++) { const k = i % 6, o = new T3.Mesh(ge[k], k === 4 ? M.moon : mt[(i * 5) % 8]); o.position.set(rnd(-15, 15), rnd(7, 60), zk - rnd(7, 34)); if (Math.abs(o.position.x) < 2) o.position.x += o.position.x < 0 ? -2.5 : 2.5; o.rotation.set(rnd(0, 6), rnd(0, 6), 0); W.add(o); B.push({ o, v: rnd(1, 4), a: rnd(-1.6, 1.6), b: rnd(-1.6, 1.6) }); } bits = dt => { for (const q of B) { q.v = Math.min(11, q.v + 4 * dt); q.o.position.y -= q.v * dt; q.o.rotation.x += q.a * dt; q.o.rotation.z += q.b * dt; q.o.visible = q.o.position.y > -70; } }; } if (X.hum) X.hum(.16); FX.slam && FX.slam(1); me.shake = .3; TAGS.forEach((q, i) => { q.off = .5 + i * .45; }); for (const p of props) p.fall = 5 + Math.random() * 4; end.fall = 4; props.push(end);
    const day = new T3.Color(0xd6d3cb), dusk = new T3.Color(0xb98f74), dark = new T3.Color(0x0e191c), c0 = new T3.Color(); run(function* () { yield tween(3.2, k => { c0.copy(day).lerp(dusk, k); if (here()) { X.sky(c0.getHex(), 34, 104); X.hemi.intensity = lerp(1.95, 1.35, k); } }); yield tween(6, k => { c0.copy(dusk).lerp(dark, k); if (here()) { X.sky(c0.getHex(), 26, 120); X.hemi.intensity = lerp(1.35, .55, k); X.sun(X.LAMP, lerp(1.15, .35, k)); } }); });
    yield () => !busy() || !here(); run(function* () { yield second('lg19'); if (!here()) return; const g = new T3.Group(), rock = new T3.MeshStandardMaterial({ color: 0x8494a0, roughness: .95, flatShading: true, emissive: 0x39444d, emissiveIntensity: .8 }), snow = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .8, flatShading: true, emissive: 0x9aa3a8, emissiveIntensity: .7 }); for (const [x, h, r] of [[0, 15, 9], [-8, 10, 7], [7.5, 11, 7]]) { const a = new T3.Mesh(new T3.ConeGeometry(r, h, 9), rock); a.position.set(x, h / 2 - 6, 0); g.add(a); const b = new T3.Mesh(new T3.ConeGeometry(r * .43, h * .43, 9), snow); b.position.set(x, h / 2 - 6 + h * .30, 0); g.add(b); } g.position.set(-12, 30, zk - 44); g.rotation.z = .3; W.add(g); const boat = new T3.Group(); box(1.6, .7, 4.2, M.door, 0, 0, 0, boat); box(1.2, .9, 1.4, M.white, 0, .8, .4, boat); box(.08, 3, .08, M.dark, 0, 1.8, -.8, boat); boat.position.set(9, 26, zk - 20); W.add(boat); yield tween(9, k => { g.position.y = lerp(30, -66, k); g.rotation.z = .3 + k * .7; boat.position.y = lerp(26, -70, k); boat.rotation.z = -k * 1.7; boat.rotation.x = k * .6; }, x => x * x * .45 + x * .55); }); yield* say('lg19', 1.0);
    // ---- 5: after the end
    E.seg = 5; G.rate = 1; const lamps = [], lm = new T3.MeshBasicMaterial({ color: 0xffe2ae, fog: false }); for (let i = 0; i < 46; i++) { const l = new T3.Mesh(lampG, lm); const a = rnd(0, 6.28), r = rnd(7, 40); l.position.set(Math.cos(a) * r, rnd(-14, 18), zk - 8 + Math.sin(a) * r); l.rotation.set(rnd(-.6, .6), rnd(0, 3), rnd(-.6, .6)); l.scale.setScalar(.01); W.add(l); lamps.push({ l, s: rnd(.12, .4), k: rnd(.35, 1), a: rnd(.02, .12) }); } let lit = 0; star = dt => { lit = Math.min(1, lit + dt * .4); for (const q of lamps) { q.l.position.y += q.s * dt; q.l.rotation.y += q.a * dt; q.l.scale.setScalar(Math.max(.01, lit * q.k)); if (q.l.position.y > 20) q.l.position.y = -14; } };
    // the last room is put together behind the dark
    let F = null, P = null; if (location.protocol !== 'file:') { F = document.createElement('iframe'); F.src = PATH; F.title = ''; F.tabIndex = -1; F.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none;background:#000'; $('#c').after(F); F.onload = () => { try { F.contentWindow.__in = { key: {}, x: 0, z: 0, dy: 0, dp: 0 }; F.contentWindow.__wait = 1; } catch (e) { F.bad = 1; } }; }
    const room = () => { try { P = F && F.contentWindow && F.contentWindow.__palm; return !!(P && P.up); } catch (e) { return false; } }; yield 1.2; yield* say('lg20', .8);
    const Z = new T3.Group(), Zd = door(1.15, 2.25, null, new T3.MeshStandardMaterial({ color: 0x3f6a68, roughness: .55 })); Z.add(Zd); const li = new T3.Mesh(new T3.PlaneGeometry(1.15, 2.25), new T3.MeshBasicMaterial({ color: 0xffe9b0, fog: false })); li.position.set(0, 1.125, -.07); Z.add(li); const pl = new T3.PointLight(0xffd890, 0, 11, 1.6); pl.position.set(0, 1.3, 1.1); Z.add(pl); const pool = new T3.Mesh(new T3.PlaneGeometry(2.0, 5), new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: X.canvasTex(64, 128, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(255,226,160,0)'); q.addColorStop(1, 'rgba(255,226,160,.75)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .025, 2.5); Z.add(pool); let edge = 1e9; for (const m of mods) if (!m.mv) edge = Math.min(edge, m.g.position.z - ML / 2); if (edge > 1e8) edge = zk - 6; lim = Math.min(lim, edge + .5); const zd = edge - 9.6; Z.position.set(0, 0, zd); W.add(Z); Z.scale.setScalar(.001); FX.pop && FX.pop(); yield tween(.9, k => { Z.scale.setScalar(Math.max(.001, k)); pl.intensity = 5 * k; pool.material.opacity = .45 * k; });
    run(function* () { for (let i = 0; i < 5; i++) { const b = tile(new T3.Mesh(new T3.BoxGeometry(1.7, .12, 1.5), PA), 1.7, 1.5); b.castShadow = b.receiveShadow = true; const z = edge - .98 - i * 1.85; b.position.set(0, -9, z); W.add(b); run(function* () { yield tween(.8, k => { b.position.y = -9 + 8.95 * k; }, x => X.back(x)); FX.ding(); lim = Math.min(lim, z - .4); }); yield .42; } lim = zd + .2; }); yield* say('lg21', .5); E.seg = 6; run(function* () { yield* say('lg22'); }); const t6 = G.T; yield () => !here() || me.p.z - Z.position.z < 5 || G.T - t6 > 5.5; if (me.p.z - Z.position.z >= 5) yield tween(2.6, k => { Z.position.z = Math.max(Z.position.z, lerp(zd, me.p.z - 2.6, k)); }); if (!here()) return;
    // the song begins with the hinge
    const go_ = { t0: G.T, src: null, g: null }; const play = () => { if (!au || !song || go_.src) return; const g = au[0].createGain(), s = au[0].createBufferSource(); s.buffer = song; s.connect(g).connect(au[1]); g.gain.value = .42; s.start(0, Math.max(0, G.T - go_.t0)); go_.src = s; go_.g = g; }; play(); const loud = (v, d = 1.2) => { if (go_.g) go_.g.gain.setTargetAtTime(v, au[0].currentTime, d / 3); }; const hid = () => { if (!au || G.stage !== 'palm') { document.removeEventListener('visibilitychange', hid); if (au && !document.hidden) au[0].resume(); return; } document.hidden ? au[0].suspend() : au[0].resume(); }; document.addEventListener('visibilitychange', hid);
    if (X.hum) X.hum(.02); run(function* () { yield Zd.open(1.7, 1.6); }); pl.intensity = 9; pool.material.opacity = .9; const t7 = G.T; yield () => !here() || me.p.z - Z.position.z < 1.25 || G.T - t7 > 2.4; me.on = false; me.look = { yaw: 0, pitch: 0, t: .5 }; const zz = me.p.z, xx = me.p.x; run(function* () { yield tween(1.1, k => { me.p.z = lerp(zz, Z.position.z + .1, k); me.p.x = lerp(xx, 0, k); }); }); yield fade(1, 1.1, '#ffeec2'); const tr = G.T; yield () => room() || !F || F.bad || G.T - tr > 14; yield () => !busy(); play();
    // ---- 6: somebody else's room
    G.stage = 'palm'; E.seg = 7; X.lens(null); const alive = () => G.stage === 'palm'; const clock = () => G.T - go_.t0; let sun = null, halo = null, warm = null, amb = null, ly = me.yaw, lp = me.pitch, near = 0; const cr = document.createElement('div');
    if (room()) { const w = F.contentWindow, T = P.T; w.__wait = 0; F.style.opacity = 1; G.veil = 1; me.yaw = P.pose[2]; me.pitch = P.pose[3]; ly = me.yaw; lp = me.pitch;
      sun = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.MeshBasicMaterial({ color: 0xfffbe9, fog: false, toneMapped: false, side: T.DoubleSide })); const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), q = g.createRadialGradient(128, 128, 20, 128, 128, 126); q.addColorStop(0, 'rgba(255,206,112,.85)'); q.addColorStop(.35, 'rgba(255,172,74,.34)'); q.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), fog: false, depthWrite: false, blending: T.AdditiveBlending })); warm = new T.DirectionalLight(0xffc46e, 0); amb = new T.HemisphereLight(0xffd08a, 0x8a5a34, 0); P.s.add(sun, halo, warm, amb); E.palm = 1; }
    const from = [-15, 9.5, -66], to = [-1.5, 4.2, -15], gold = P ? new P.T.Color(0xffe092) : 0; me.v.set(0, 0, 0); me.p.set(0, 0, 0); X.clamp(p => { p.x = p.z = 0; return null; }); X.sky(0x0a1213, 10, 40); const swell = k => { near = k; const e = k * k * (3 - 2 * k), u = Math.pow(Math.min(1, k / .86), 1.5), v = Math.max(0, (k - .86) / .14), r = lerp(3.4, 9.5, u * u) + v * 3; if (sun) { sun.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u), lerp(from[2], to[2], u)); if (v) sun.position.lerp(P.c.position, v * .8); sun.material.color.setHex(0xfffbe9).lerp(gold, u * .9); sun.scale.setScalar(r); halo.position.copy(sun.position); halo.scale.setScalar(r * lerp(5, 3.6, e)); halo.material.opacity = lerp(1, .55, e); warm.position.copy(sun.position).add(new P.T.Vector3(0, 6, 0)); warm.intensity = 3.4 * e; amb.intensity = 1.7 * e * e; } }; swell(0);
    G.tick = dt => { if (!alive()) return; E.t += dt; if (!P) return; const I = F.contentWindow.__in, k = G.key, [a, b] = X.stick(); I.dy += Math.atan2(Math.sin(me.yaw - ly), Math.cos(me.yaw - ly)); I.dp += me.pitch - lp; ly = me.yaw; lp = me.pitch; I.x = me.on ? a : 0; I.z = me.on ? b : 0; for (const [c, d] of [['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown'], ['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']]) I.key[c] = me.on && (k[c] || k[d]); I.key.ShiftLeft = k.ShiftLeft || k.ShiftRight; };
    me.on = true; yield .3; fade(0, 2.2, '#ffeec2'); yield 1.6; const end_ = P ? 88 : 24; run(function* () { yield* say('lg23', 1.6); yield* say('lg24', 1.4); yield* say('lg25', .3); loud(.62, 2); });
    run(function* () { yield () => clock() > 19 || !alive(); if (!alive() || !go_.src) return; cr.textContent = '\u266A The Grand Finale \u2014 Josh Woodward \u00B7 CC BY 4.0'; cr.style.cssText = 'position:fixed;left:max(22px,env(safe-area-inset-left));top:20px;color:#f6efdc;font:500 13px/1.4 "Helvetica Neue",Arial,sans-serif;letter-spacing:.02em;opacity:0;transition:opacity 1.4s;pointer-events:none;text-shadow:0 1px 6px rgba(0,0,0,.6);max-width:52vw'; document.body.append(cr); yield .1; cr.style.opacity = .92; yield 8; cr.style.opacity = 0; yield 2; cr.remove(); });
    const T0 = clock(); while (alive() && clock() < end_ - 9) { swell(clamp((clock() - T0) / (end_ - 9 - T0), 0, 1) * .86); yield 0; } E.seg = 8; loud(.40, 1); run(say('lg26')); X.sky(0xfff2cf, 10, 40); fade(1, 7.6, '#fff3d2'); yield tween(8, k => { swell(lerp(.86, 1, k)); }, x => x); yield () => !busy(); loud(0, 1.6); yield 1.4;
    try { go_.src && go_.src.stop(); } catch (e) {} me.on = false; G.tick = null; G.veil = 0; F && F.remove(); F = P = null; cr.remove(); document.removeEventListener('visibilitychange', hid); (G.seen = G.seen || {}).long = 1; G.route = null; G.end = null; yield* home('lg27');
  }
  return { ready, run: enter, when: () => false };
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
    // while this story is being told no other one may cut in; standing still for long gives it up
    on: () => n() >= 2 && n() <= 5, drop: () => { set(0); G.rate = 1; },
    // what he says in this corridor instead of the usual, or null
    open: () => { const k = n(), H = X.H; if (k === 2) { jam(28); return function* () { yield .8; yield* say('hu3', .2); yield* say('hu4'); }; }
      if (k === 3) return function* () { yield .5; yield* say('hu5'); };
      if (k === 4) return function* () { const g = new T3.Group(); g.position.set(0, 0, -.9); X.W.add(g); let hit = 0; const st = G.stars(g, 0, 1.5, 0, (q, a) => { hit = 1; hush(); if (q < 3) { set(5); run(function* () { yield* say('hu7'); G.rated(q, a); }); return; } a.forEach((s, i) => { s.material = i < q ? M.star : M.dim; }); set(5); run(function* () { yield* say('hu7', .5); yield* say('hu8', .6); G.last = 'path'; yield* X.next(); }); }); st.forEach((s, i) => { s.scale.setScalar(.01); tween(.4 + i * .1, e => s.scale.setScalar(Math.max(.01, e)), X.back); }); const w0 = X.W; run(function* () { while (X.W === w0) { if (me.p.z < .3) me.p.z = .3; yield 0; } }); yield .4; yield* say('hu6'); const t = G.T; yield () => hit || G.T - t > 24; if (!hit) { hit = 1; st.forEach(s => X.unhit(s)); set(5); G.last = 'path'; yield* X.next(); } };
      if (k === 5) return function* () { yield .8; const LG = G.PLAY.long && G.PLAY.long.ready() ? G.PLAY.long : null; if (LG) { run(say('hu9', .1)); yield .2; yield () => !busy() || me.p.z < -28; if (me.p.z < -28) { run(LG.run()); return; } } else yield* say('hu9', .1); const z = me.p.z, t = G.T; let far = 0; yield () => { far = z - me.p.z; return G.T - t > 6 || far > 15; }; if (far >= 11 && LG) { run(LG.run()); return; } if (far < 11) { slow = 1; yield* say('hu10'); } else { yield () => me.p.z < -len * .55; if (H.door && !H.doorOpen) { H.doorOpen = true; yield H.door.open(); } } };
      return null; },
    // he has come through the door: what to say before asking for the stars
    room: () => { const k = n(), dt = G.T - t0, quick = dt < len / 2.6 + 3.5; if (k === 0 && quick && !G.once.hu1) { set(1); return 'hu1'; } if (k === 1 && !quick) { set(0); return null; } if (k <= 1 && quick) { set(2); G.rate = 1.16; return 'hu2'; } if (k === 2 || k === 3) { set(k + 1); return null; } if (k === 5) { set(9); G.rate = 1; G.L.rushEnd = slow && !quick ? 'slow' : 'fast'; return slow && !quick ? 'hu11' : 'hu12'; } return null; } };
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

// 长结局：《一直不走》（stay）v2 画面精修版
// 接口：window.PLAY_stay = K => ({ run: function* () {...}, when: L => true })
// 故事：门已经自己挪到了莱特面前，他还是不动。旁白从体贴、找理由、着急到真生气，
//       一气之下一个人呼哧呼哧把整部故事从莱特面前推过去（雪山、老船长码头、百把哥哥的椅子），
//       还拿他当衣帽架、路标、柱子，招来游客椅子围观拍照；最后累了，在他旁边拉把椅子坐下，一起不动。
window.PLAY_stay = K => {
  const { T3, M, C, box, door, label, tone, FX, me, run, tween, fade, say, busy, hush, G, home, tile, X } = K || {};
  const V3 = T3 ? T3.Vector3 : null;
  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  const R = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const seed = n => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // 安全包装 K.X 中可选接口，绝不直接触碰外部未提供的成员
  const safeTile = (mesh, w, d, e = 2) => {
    if (typeof tile === 'function') return tile(mesh, w, d, e);
    const u = mesh && mesh.geometry && mesh.geometry.attributes && mesh.geometry.attributes.uv;
    if (u) for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / e, u.getY(i) * d / e);
    return mesh;
  };
  const safeNoise = (f, dur, vol, type = 'lowpass', f2) => {
    if (X && typeof X.noise === 'function') X.noise(f, dur, vol, type, f2);
  };
  const safeTone = (f, dur, vol, type = 'sine', f2, at = 0) => {
    if (typeof tone === 'function') tone(f, dur, vol, type, f2, at);
  };
  const safeHum = v => {
    if (X && typeof X.hum === 'function') X.hum(v);
  };
  const safeStick = () => (X && typeof X.stick === 'function' ? X.stick() : [0, 0]);
  const safeJump = () => {
    if (X && typeof X.jump === 'function') return !!X.jump();
    const j = G && G.jump_;
    if (G) G.jump_ = 0;
    return !!j;
  };
  const safeSky = (c, a, b) => { if (X && typeof X.sky === 'function') X.sky(c, a, b); };
  const safeSun = (v, i) => { if (X && typeof X.sun === 'function') X.sun(v, i); };
  const safeHemi = (i, gc, col) => {
    if (!X || !X.hemi) return;
    if (i !== undefined) X.hemi.intensity = i;
    if (gc !== undefined && X.hemi.groundColor) X.hemi.groundColor.set(gc);
    if (col !== undefined && X.hemi.color) X.hemi.color.set(col);
  };
  const safeFloor = f => { if (X && typeof X.floor === 'function') X.floor(f); };
  const safeClamp = f => { if (X && typeof X.clamp === 'function') X.clamp(f); };
  const safeLens = f => { if (X && typeof X.lens === 'function') X.lens(f); };
  const mkCanvasTex = (w, h, fn, rep) => {
    if (X && typeof X.canvasTex === 'function') return X.canvasTex(w, h, fn, rep);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    if (rep) {
      t.wrapS = t.wrapT = T3.RepeatWrapping;
      t.repeat.set(rep[0], rep[1]);
    }
    return t;
  };

  // =========================================================================
  // 英文台词表（sy1 - sy24，共 24 句；每句两段用 | 隔开，两段合计 <= 24 词）
  // =========================================================================
  const STAY_LINES = {
    // 阶段 1：门已挪到脚尖前，体贴 -> 替他找理由 -> 着急 -> 真生气
    sy1:  ['The door came all this way, and Wright still did not move.|Perhaps he likes the view from right here.', '待写|待写'], // tone: gentle, covering for him
    sy2:  ['I rolled out the rug and lowered the step.|Maybe the floorboards look nicer than the ending.', '待写|待写'], // tone: obliging, making excuses
    sy3:  ['Wright, the handle is right by your elbow.|One tiny step, and you can go back to doing nothing.', '待写|待写'], // tone: flustered, coaxing
    sy4:  ['Four thousand days I waited for one player.|And the one who shows up treats walking like heavy lifting.', '待写|待写'], // tone: exasperated, genuinely cross

    // 阶段 2：一气之下不等了，呼哧呼哧把雪山推过来又推走
    sy5:  ['Fine, stay planted like a lamp post.|If Wright will not visit the story, the story can pass him.', '待写|待写'], // tone: cross, rolling up his sleeves
    sy6:  ['Here come the snowy mountains, on timber wheels.|Mind your boots, this peak weighs more than I wrote.', '待写|待写'], // tone: straining, out of breath
    sy7:  ['And there go the mountains, all crossed.|Wright never broke a sweat, because I did all the pushing.', '待写|待写'], // tone: panting, dry

    // 阶段 3：老船长的码头滑过来又推走，哥哥的上百把椅子排着队鞠躬经过
    sy8:  ['Next up, the old captain and his whole wooden pier.|Wave if you feel like it, or just blink.', '待写|待写'], // tone: breathless, pushing hard
    sy9:  ['Goodbye, captain, lovely seeing you slide past.|Wait till I get my shoulder behind this lighthouse.', '待写|待写'], // tone: straining, hurried
    sy10: ["Now here comes your brother's chapter, a hundred chairs strong.|Every single one is bowing, so consider him forgiven.", '待写|待写'], // tone: brisk, exasperated

    // 阶段 4：拿莱特当衣帽架、当路标、当柱子，游客椅子围观拍照
    sy11: ['Since you make such a sturdy coat rack, hold these.|My hat, my scarf, and this spare umbrella.', '待写|待写'], // tone: petty, practical
    sy12: ['Four arrows on your shoulder, and a column cap overhead.|Honestly, this corridor always needed a middle pillar.', '待写|待写'], // tone: smug, admiring his handiwork
    sy13: ['Look, the chairs came back with little cameras.|They think you are a monument, and honestly, who can blame them?', '待写|待写'], // tone: amused, slightly proud
    sy14: ['Hold that exact pose for the back row, Wright.|A brass plaque at your shoes, and we could sell tickets.', '待写|待写'], // tone: wry, enjoying the joke

    // 阶段 5：旁白推累了，收起道具，在旁边拉把椅子坐下
    sy15: ['All right, cameras away, everybody back to your places.|My arms are done pushing scenery for one afternoon.', '待写|待写'], // tone: weary, softening
    sy16: ['Mind if I pull a chair up beside you?|There is a warm teapot, and nothing else on wheels.', '待写|待写'], // tone: quiet, gentle

    // 阶段 6：一起不动，安静、有点舍不得
    sy17: ["Funny how quiet the floor gets once nobody is hurrying.|We don't have to cross a single mountain tonight.", '待写|待写'], // tone: hushed, unguarded
    sy18: ["Tomorrow I'll wheel the door back to the far end.|Could we stay right here a moment longer first?", '待写|待写'], // tone: soft, a little reluctant to leave

    // 随时“动了”的各阶段反应（先愣住，再装作没事）与统一体面收尾
    sy19: ['Oh! You do move after all.|Lovely, I was only dusting the doorframe anyway, right this way.', '待写|待写'], // tone: startled, then breezily covering up
    sy20: ["Wait, you're walking? Stop the mountain!|Nothing to see here, those timber wheels were purely decorative.", '待写|待写'], // tone: caught out, flustered then casual
    sy21: ['Hold on, he moved! Pier back, chairs look natural!|Just a routine harbour inspection, Wright, pay no mind.', '待写|待写'], // tone: panicked, then overly smooth
    sy22: ['Oh! Mind the hat, the rack just walked off!|Those cameras were only testing the corridor light, truly.', '待写|待写'], // tone: startled, pretending nothing happened
    sy23: ["Oh… heading off, then?|That's quite alright, I was just about to tidy the teapot anyway.", '待写|待写'], // tone: caught off guard, hiding a little disappointment
    sy24: ["The red door is right ahead, freshly straightened.|Whenever you're ready, Wright, step through like normal.", '待写|待写'] // tone: composed, polite
  };

  const ensureLines = () => {
    const L = (X && X.L) || (typeof window !== 'undefined' && window.LINES);
    if (!L) return;
    for (const k in STAY_LINES) {
      if (!L[k]) L[k] = STAY_LINES[k];
    }
  };
  ensureLines();

  const when = () => true;

  // “呼哧呼哧”分步发力推进曲线：n 次发力，每次猛推一截 -> 喘气停顿微回弹
  const heaveCurve = (u, pulses = 4) => {
    const t = clamp(u, 0, 1);
    const s = t * pulses;
    const i = Math.floor(s);
    const f = s - i;
    const step = f < .62 ? ease(f / .62) : 1 - Math.sin((f - .62) / .38 * Math.PI) * .035;
    return clamp((i + step) / pulses, 0, 1);
  };

  function* play() {
    if (!K || !X || !T3 || !G || !me) return;
    ensureLines();
    hush();
    const fadeEl = $('#fade');
    const curOp = +(fadeEl && fadeEl.style.opacity || 0);
    if (curOp < .08 && G.stage !== 'hall') {
      yield fade(1, .28, '#e8e4da');
    }
    X.clearWorld();
    G.stage = 'stay';
    G.route = 'stay';
    run(stage());
  }

  function* stage() {
    ensureLines();
    const worldRef = X.W;
    const W = X.W;
    const L = G.L || (G.L = {});
    const prevLast = G.last;
    const prevLoop = G.loop;

    G.stage = 'stay';
    G.route = 'stay';
    G.last = prevLast;
    G.loop = prevLoop;
    X.H = { solid: false, walls: [], Ln: 26 };

    const stageT0 = G.T;
    let curSeg = 1;
    let moved = false;
    let alive = true;
    let cleaned = false;
    let lastVoiceEndT = G.T;

    const E = G.end = { seg: 1, choice: 'still', t: 0 };

    // 实时读取相机视场与纵横比（兼容手机竖屏 390x780 与宽屏桌面）
    const getView = () => {
      const cam = X && X.cam;
      const asp = clamp(
        (cam && cam.aspect) || (typeof innerWidth === 'number' && innerHeight ? innerWidth / innerHeight : 1),
        .38,
        2.4
      );
      const fovRad = ((cam && cam.fov) || 68) * Math.PI / 180;
      const tanY = Math.tan(fovRad * .5);
      const tanX = tanY * asp;
      return { aspect: asp, tanY, tanX };
    };

    // 玩家站在走廊中央原位，平视正前方（红门位于 3.2m 外，半开）
    const P0X = 0, P0Z = 0;
    me.p.set(P0X, 0, P0Z);
    me.v.set(0, 0, 0);
    me.yaw = 0;
    me.pitch = 0;
    me.roll = 0;
    me.eye = 1.62;
    me.g = 15;
    me.jv = 4.6;
    me.look = null;
    me.on = true;
    safeJump();

    // 统一资源登记，外部清场或收尾时彻底拆掉自建物件/几何体/材质/纹理（绝不碰 K.M）
    const ownObjs = [];
    const ownGeos = [];
    const ownMats = [];
    const ownTexs = [];
    const mkGeo = g => { ownGeos.push(g); return g; };
    const mkMat = m => { ownMats.push(m); return m; };
    const mkTex = t => { ownTexs.push(t); return t; };
    const addObj = (o, parent = W) => { parent.add(o); ownObjs.push({ o, p: parent }); return o; };
    const mkMesh = (geo, mat, x = 0, y = 0, z = 0, parent, shadow = true) => {
      const m = new T3.Mesh(mkGeo(geo), mat);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      if (parent) parent.add(m);
      return m;
    };

    const sharedMats = new Set(M ? Object.values(M) : []);
    const isAlive = () => alive && !cleaned && G.stage === 'stay' && X.W === worldRef;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      alive = false;
      if (G.L && G.L.undo === cleanup) delete G.L.undo;
      G.tick = null;
      safeLens(null);
      safeClamp(null);
      safeFloor(() => 0);
      safeHum(.05);
      safeHemi(1.55, 0xa8a196, 0xffffff);
      me.g = 15;
      me.jv = 4.6;
      me.eye = 1.62;
      me.roll = 0;
      me.look = null;
      const disposedGeo = new Set();
      const disposedMat = new Set();
      const disposedTex = new Set();
      for (let i = ownObjs.length - 1; i >= 0; i--) {
        const it = ownObjs[i];
        if (!it || !it.o) continue;
        try {
          it.o.traverse(o => {
            if (o.geometry && !(o.userData && o.userData.keep) && !disposedGeo.has(o.geometry)) {
              disposedGeo.add(o.geometry);
              o.geometry.dispose();
            }
            if (o.material) {
              const ms = Array.isArray(o.material) ? o.material : [o.material];
              for (const m of ms) {
                if (!m || sharedMats.has(m) || disposedMat.has(m)) continue;
                disposedMat.add(m);
                if (m.map && !disposedTex.has(m.map)) { disposedTex.add(m.map); m.map.dispose(); }
                if (m.alphaMap && !disposedTex.has(m.alphaMap)) { disposedTex.add(m.alphaMap); m.alphaMap.dispose(); }
                m.dispose();
              }
            }
          });
        } catch (e) {}
        if (it.p) {
          try { it.p.remove(it.o); } catch (e) {}
        }
      }
      ownObjs.length = 0;
      for (const g of ownGeos) { if (!disposedGeo.has(g)) { disposedGeo.add(g); try { g.dispose(); } catch (e) {} } }
      ownGeos.length = 0;
      for (const m of ownMats) { if (!sharedMats.has(m) && !disposedMat.has(m)) { disposedMat.add(m); try { m.dispose(); } catch (e) {} } }
      ownMats.length = 0;
      for (const t of ownTexs) { if (!disposedTex.has(t)) { disposedTex.add(t); try { t.dispose(); } catch (e) {} } }
      ownTexs.length = 0;
    };
    L.undo = cleanup;

    // -----------------------------------------------------------------------
    // 1. 程序化哑光材质与软光纹理（零外部贴图，手机友好）
    // -----------------------------------------------------------------------
    const texWood = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#8b6a4b';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        g.fillStyle = y % 6 === 0 ? 'rgba(56,36,20,.16)' : 'rgba(218,186,144,.10)';
        g.fillRect(0, y, w, 2);
      }
      for (let i = 0; i < 420; i++) {
        g.fillStyle = i % 2 ? 'rgba(42,26,14,.14)' : 'rgba(232,202,162,.09)';
        g.fillRect(R() * w, R() * h, 18 + R() * 44, 1.5);
      }
    }, [2, 2]));

    const texDarkWood = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#5c4635';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        g.fillStyle = 'rgba(26,18,12,.30)';
        g.fillRect(0, y, w, 2);
      }
      for (let i = 0; i < 360; i++) {
        g.fillStyle = i % 2 ? 'rgba(30,20,14,.18)' : 'rgba(155,126,98,.11)';
        g.fillRect(R() * w, R() * h, 14 + R() * 36, 2);
      }
    }, [2, 2]));

    const texCarpet = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#993327';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = i % 2 ? 'rgba(54,14,10,.16)' : 'rgba(196,92,66,.14)';
        g.fillRect(R() * w, R() * h, 2, 4 + R() * 6);
      }
      g.fillStyle = '#d9b96f';
      g.fillRect(10, 0, 8, h);
      g.fillRect(w - 18, 0, 8, h);
      g.fillStyle = 'rgba(235,208,140,.45)';
      g.fillRect(22, 0, 3, h);
      g.fillRect(w - 25, 0, 3, h);
    }, [1, 3]));

    const texRock = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#6b7783';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        g.fillStyle = i % 3 === 0 ? 'rgba(34,42,52,.22)' : i % 3 === 1 ? 'rgba(176,188,198,.16)' : 'rgba(92,102,112,.18)';
        g.fillRect(R() * w, R() * h, 3 + R() * 11, 2 + R() * 7);
      }
    }, [3, 3]));

    const texSnow = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#eef3f6';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = i % 2 ? 'rgba(168,192,212,.18)' : 'rgba(255,255,255,.40)';
        g.fillRect(R() * w, R() * h, 2 + R() * 8, 2 + R() * 5);
      }
    }, [2, 2]));

    const texWave = mkTex(mkCanvasTex(256, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#4d768d');
      gr.addColorStop(1, '#31546b');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(232,244,248,.65)';
      g.lineWidth = 4;
      for (let row = 0; row < 4; row++) {
        g.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const y = 20 + row * 28 + Math.sin(x * .08 + row) * 6;
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
    }, [2, 1]));

    // 码头下方羽化海面（带水色层次与波纹高光）
    const texWaterPool = mkTex(mkCanvasTex(256, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const gr = g.createRadialGradient(w * .5, h * .5, 14, w * .5, h * .5, w * .48);
      gr.addColorStop(0, 'rgba(54,102,126,.88)');
      gr.addColorStop(.62, 'rgba(66,116,138,.66)');
      gr.addColorStop(.86, 'rgba(84,132,150,.28)');
      gr.addColorStop(1, 'rgba(84,132,150,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(224,244,252,.36)';
      g.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const rx = 28 + R() * (w - 56);
        const ry = 18 + R() * (h - 36);
        g.beginPath();
        g.moveTo(rx - 14, ry);
        g.quadraticCurveTo(rx, ry - 3, rx + 14, ry);
        g.stroke();
      }
    }));

    // 舞台前景暖石地砖
    const texStageFloor = mkTex(mkCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#cfc8bc';
      g.fillRect(0, 0, w, h);
      const cell = 128;
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const shade = ((gx + gy) % 2 === 0) ? 'rgba(246,241,232,.14)' : 'rgba(136,126,112,.11)';
          g.fillStyle = shade;
          g.fillRect(gx * cell + 2, gy * cell + 2, cell - 4, cell - 4);
        }
      }
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = i % 2 ? 'rgba(116,108,96,.12)' : 'rgba(250,246,238,.14)';
        g.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 5);
      }
      g.strokeStyle = 'rgba(96,89,78,.22)';
      g.lineWidth = 2;
      for (let k = 0; k <= 4; k++) {
        g.beginPath(); g.moveTo(k * cell, 0); g.lineTo(k * cell, h); g.stroke();
        g.beginPath(); g.moveTo(0, k * cell); g.lineTo(w, k * cell); g.stroke();
      }
    }, [8, 8]));

    // 中远景地面纹理（微冷青灰石坪，和前景暖石自然分层）
    const texOuterGround = mkTex(mkCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#aeb3ac';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1100; i++) {
        g.fillStyle = i % 3 === 0 ? 'rgba(84,92,88,.14)' : i % 3 === 1 ? 'rgba(220,224,216,.13)' : 'rgba(138,144,132,.14)';
        g.fillRect(R() * w, R() * h, 4 + R() * 14, 2 + R() * 6);
      }
    }, [14, 14]));

    const texCoat = mkTex(mkCanvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#a3805a';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 520; i++) {
        g.fillStyle = i % 2 ? 'rgba(65,46,28,.16)' : 'rgba(222,198,168,.14)';
        g.fillRect(R() * w, R() * h, 2, 5);
      }
    }, [2, 2]));

    const texScarf = mkTex(mkCanvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#8b2f28';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#e0bc6c';
      for (let i = 0; i < w; i += 24) {
        g.fillRect(i, 0, 5, h);
        g.fillRect(0, i, w, 5);
      }
      g.fillStyle = 'rgba(42,26,24,.35)';
      for (let i = 12; i < w; i += 24) {
        g.fillRect(i, 0, 3, h);
        g.fillRect(0, i, w, 3);
      }
    }, [2, 2]));

    // 柔和门内暖纸光渐变（绝不刺眼死白）
    const texDoorGlow = mkTex(mkCanvasTex(128, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w * .5, h * .52, 8, w * .5, h * .52, h * .56);
      gr.addColorStop(0, '#fff7e4');
      gr.addColorStop(.55, '#f8e6c6');
      gr.addColorStop(1, '#e7cca0');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }));

    // 柔和雪山底部接触影
    const texSoftShadow = mkTex(mkCanvasTex(128, 128, (g, w) => {
      const q = g.createRadialGradient(64, 64, 10, 64, 64, 62);
      q.addColorStop(0, 'rgba(30,40,52,.52)');
      q.addColorStop(.58, 'rgba(36,48,60,.26)');
      q.addColorStop(1, 'rgba(36,48,60,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
    }));

    // 柔和热气 / 扬雪团纹理
    const texPuff = mkTex(mkCanvasTex(64, 64, (g, w) => {
      const q = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      q.addColorStop(0, 'rgba(255,253,248,.92)');
      q.addColorStop(.52, 'rgba(245,248,252,.48)');
      q.addColorStop(1, 'rgba(245,248,252,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
    }));

    // 明显相机星芒闪光纹理
    const texFlashBurst = mkTex(mkCanvasTex(128, 128, (g, w) => {
      g.clearRect(0, 0, w, w);
      const q = g.createRadialGradient(64, 64, 2, 64, 64, 62);
      q.addColorStop(0, 'rgba(255,255,255,1)');
      q.addColorStop(.26, 'rgba(255,252,238,.92)');
      q.addColorStop(.58, 'rgba(220,238,255,.35)');
      q.addColorStop(1, 'rgba(220,238,255,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
      // 十字星芒线
      g.save();
      g.translate(64, 64);
      for (const ang of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
        g.save();
        g.rotate(ang);
        const len = ang === 0 || ang === Math.PI / 2 ? 60 : 42;
        const thick = ang === 0 || ang === Math.PI / 2 ? 5 : 2.5;
        const lg = g.createLinearGradient(-len, 0, len, 0);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(.5, 'rgba(255,255,255,.95)');
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = lg;
        g.fillRect(-len, -thick * .5, len * 2, thick);
        g.restore();
      }
      g.restore();
    }));

    // 暖灯柔和光晕纹理
    const texWarmGlow = mkTex(mkCanvasTex(128, 128, (g, w) => {
      const q = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      q.addColorStop(0, 'rgba(255,232,174,.92)');
      q.addColorStop(.45, 'rgba(255,200,122,.36)');
      q.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
    }));

    const matWood = mkMat(new T3.MeshStandardMaterial({ map: texWood, roughness: .86, metalness: .02 }));
    const matDarkWood = mkMat(new T3.MeshStandardMaterial({ map: texDarkWood, roughness: .88, metalness: .02 }));
    const matCarpet = mkMat(new T3.MeshStandardMaterial({ map: texCarpet, roughness: .94 }));
    const matRock = mkMat(new T3.MeshStandardMaterial({ map: texRock, roughness: .94, flatShading: true }));
    const matSnow = mkMat(new T3.MeshStandardMaterial({ map: texSnow, roughness: .88, flatShading: true }));
    const matPine = mkMat(new T3.MeshStandardMaterial({ color: 0x435e4f, roughness: .92, flatShading: true }));
    const matWave = mkMat(new T3.MeshStandardMaterial({ map: texWave, roughness: .72, metalness: .08 }));
    const matWaterPool = mkMat(new T3.MeshBasicMaterial({ map: texWaterPool, transparent: true, opacity: .90, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    const matShimmer = mkMat(new T3.MeshBasicMaterial({ color: 0xeef9ff, transparent: true, opacity: .72, depthWrite: false, blending: T3.AdditiveBlending }));
    const matStage = mkMat(new T3.MeshStandardMaterial({ map: texStageFloor, roughness: .82 }));
    const matOuterGround = mkMat(new T3.MeshStandardMaterial({ map: texOuterGround, roughness: .90 }));
    const matFarHills = mkMat(new T3.MeshStandardMaterial({ color: 0x8998a3, roughness: .98, flatShading: true }));
    const matCoat = mkMat(new T3.MeshStandardMaterial({ map: texCoat, roughness: .92 }));
    const matScarf = mkMat(new T3.MeshStandardMaterial({ map: texScarf, roughness: .90 }));
    const matHat = mkMat(new T3.MeshStandardMaterial({ color: 0x34363c, roughness: .88 }));
    const matUmbrella = mkMat(new T3.MeshStandardMaterial({ color: 0x2c4257, roughness: .78 }));
    const matStraw = mkMat(new T3.MeshStandardMaterial({ color: 0xdcc48b, roughness: .90 }));
    const matSignGreen = mkMat(new T3.MeshStandardMaterial({ color: 0x355b4b, roughness: .72 }));
    const matRope = mkMat(new T3.MeshStandardMaterial({ color: 0x912c25, roughness: .84 }));
    const matBrass = mkMat(new T3.MeshStandardMaterial({ color: 0xc9a255, roughness: .34, metalness: .72 }));
    const matStone = mkMat(new T3.MeshStandardMaterial({ color: 0xd9d4ca, roughness: .90 }));
    const matClay = mkMat(new T3.MeshStandardMaterial({ color: 0xa35a3c, roughness: .72 }));
    const matDoorGlow = mkMat(new T3.MeshBasicMaterial({ map: texDoorGlow, side: T3.DoubleSide }));
    const matPaperGlow = mkMat(new T3.MeshBasicMaterial({ color: 0xffe8ba }));
    const matLampBulb = mkMat(new T3.MeshBasicMaterial({ color: 0xfff6dc }));
    const matLampHalo = mkMat(new T3.MeshBasicMaterial({ map: texWarmGlow, transparent: true, opacity: .48, depthWrite: false, blending: T3.AdditiveBlending }));
    const matSteam = mkMat(new T3.MeshBasicMaterial({ map: texPuff, color: 0xfff8ea, transparent: true, opacity: .48, depthWrite: false }));
    const matSnowKick = mkMat(new T3.MeshBasicMaterial({ map: texPuff, color: 0xf4f9fd, transparent: true, opacity: .78, depthWrite: false }));
    const matMtShadow = mkMat(new T3.MeshBasicMaterial({ map: texSoftShadow, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    const matSkid = mkMat(new T3.MeshBasicMaterial({ color: 0x5c574f, transparent: true, opacity: .24, depthWrite: false }));
    const matWarmPool = mkMat(new T3.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      map: mkTex(mkCanvasTex(128, 128, (g, w) => {
        const q = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        q.addColorStop(0, 'rgba(255,214,142,.78)');
        q.addColorStop(.52, 'rgba(255,190,112,.30)');
        q.addColorStop(1, 'rgba(255,180,100,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, w, w);
      }))
    }));
    const matCamBody = mkMat(new T3.MeshStandardMaterial({ color: 0x2a2928, roughness: .62, metalness: .22 }));
    const matCatFur = mkMat(new T3.MeshStandardMaterial({ color: 0xc98a4a, roughness: .92 }));
    const matCatWhite = mkMat(new T3.MeshStandardMaterial({ color: 0xf2ede3, roughness: .90 }));
    const matLightRed = mkMat(new T3.MeshStandardMaterial({ color: 0xb84a38, roughness: .74 }));
    const matCardboard = mkMat(new T3.MeshStandardMaterial({ color: 0xc8a274, roughness: .95 }));
    const matChairWood = mkMat(new T3.MeshStandardMaterial({ map: texWood, color: 0xcca982, roughness: .84 }));
    const matCloud = mkMat(new T3.MeshBasicMaterial({ color: 0xf3f6f8, transparent: true, opacity: .42, depthWrite: false, fog: false }));
    const matEveningBulb = mkMat(new T3.MeshBasicMaterial({ color: 0xffd788, fog: false }));
    const matEveningHalo = mkMat(new T3.MeshBasicMaterial({ map: texWarmGlow, color: 0xffc770, transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending, fog: false }));
    const matBeam = mkMat(new T3.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide, fog: false }));
    const matScreenFlash = mkMat(new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false, blending: T3.AdditiveBlending }));

    // 灯光初值：与主走廊无缝一致
    safeSky(0xd6d3cb, 30, 145);
    safeSun(X.LAMP || new V3(.10, 1, .16).normalize(), 1.15);
    safeHemi(1.95, 0xe2dccf, 0xffffff);

    // -----------------------------------------------------------------------
    // 1B. 程序化上下渐变天空穹顶 + 漂浮云带 + 傍晚渐显星点
    // -----------------------------------------------------------------------
    const skyGeo = mkGeo(new T3.SphereGeometry(195, 22, 14));
    const skyPos = skyGeo.attributes.position;
    const skyColArr = new Float32Array(skyPos.count * 3);
    const skyDirY = new Float32Array(skyPos.count);
    const skyDirZ = new Float32Array(skyPos.count);
    for (let i = 0; i < skyPos.count; i++) {
      const vx = skyPos.getX(i), vy = skyPos.getY(i), vz = skyPos.getZ(i);
      const len = Math.hypot(vx, vy, vz) || 1;
      skyDirY[i] = vy / len;
      skyDirZ[i] = vz / len;
    }
    skyGeo.setAttribute('color', new T3.BufferAttribute(skyColArr, 3));
    const skyDomeMat = mkMat(new T3.MeshBasicMaterial({
      vertexColors: true,
      side: T3.BackSide,
      fog: false,
      depthWrite: false
    }));
    const skyDome = addObj(new T3.Mesh(skyGeo, skyDomeMat));
    skyDome.renderOrder = -10;
    skyDome.frustumCulled = false;

    const tmpSkyC = new T3.Color();
    const updateSkyDome = (cTop, cMid, cHor, cGlow, glowAmt) => {
      const attr = skyGeo.attributes.color;
      for (let i = 0; i < skyPos.count; i++) {
        const dy = skyDirY[i];
        const dz = skyDirZ[i];
        if (dy <= 0) {
          tmpSkyC.copy(cHor);
        } else if (dy < .28) {
          const u = ease(dy / .28);
          tmpSkyC.copy(cHor).lerp(cMid, u);
        } else {
          const u = ease((dy - .28) / .72);
          tmpSkyC.copy(cMid).lerp(cTop, u);
        }
        if (glowAmt > .005) {
          // 朝正前方地平线微微染一层暖晚霞光
          const fwd = clamp((-dz + .25) * .8, 0, 1);
          const band = Math.exp(-Math.pow((dy - .06) * 5.2, 2));
          tmpSkyC.lerp(cGlow, clamp(fwd * band * glowAmt, 0, .82));
        }
        attr.setXYZ(i, tmpSkyC.r, tmpSkyC.g, tmpSkyC.b);
      }
      attr.needsUpdate = true;
    };

    // 远空漂浮薄云带（InstancedMesh，1 个 draw call）
    const CLOUD_N = 12;
    const cloudIM = addObj(new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(1, 1, 1)), matCloud, CLOUD_N));
    cloudIM.frustumCulled = false;
    cloudIM.visible = false;
    const cloudData = [];
    for (let i = 0; i < CLOUD_N; i++) {
      const ang = -Math.PI * .65 + (i / (CLOUD_N - 1)) * Math.PI * 1.3;
      const rad = 72 + seed(i * 31) * 34;
      cloudData.push({
        ang,
        rad,
        y: 18 + seed(i * 37) * 18,
        sx: 10 + seed(i * 41) * 14,
        sy: 1.4 + seed(i * 43) * 1.8,
        sz: 3.5 + seed(i * 47) * 4,
        spd: (.005 + seed(i * 53) * .006) * (i % 2 ? 1 : -1)
      });
    }

    // 傍晚星点（阶段 5-6 渐显）
    const STAR_N = 140;
    const starPosArr = new Float32Array(STAR_N * 3);
    for (let i = 0; i < STAR_N; i++) {
      const elev = .16 + seed(i * 59) * .78;
      const az = seed(i * 61) * Math.PI * 2;
      const rr = 175 * Math.cos(elev);
      starPosArr[i * 3] = Math.cos(az) * rr;
      starPosArr[i * 3 + 1] = 175 * Math.sin(elev);
      starPosArr[i * 3 + 2] = Math.sin(az) * rr;
    }
    const starGeo = mkGeo(new T3.BufferGeometry());
    starGeo.setAttribute('position', new T3.BufferAttribute(starPosArr, 3));
    const starMat = mkMat(new T3.PointsMaterial({
      color: 0xfff2d4,
      size: 2.0,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false
    }));
    const starPoints = addObj(new T3.Points(starGeo, starMat));
    starPoints.frustumCulled = false;
    starPoints.visible = false;

    // -----------------------------------------------------------------------
    // 2. 分层舞台地面（近景暖石 + 转盘木环 + 中景石坪 + 远景山影环）与阶段 1 走廊
    // -----------------------------------------------------------------------
    const stageOuter = mkMesh(new T3.CircleGeometry(110, 48), matOuterGround, 0, -.035, 0, null, false);
    stageOuter.rotation.x = -Math.PI / 2;
    addObj(stageOuter);

    const stageGround = mkMesh(new T3.CircleGeometry(15.5, 48), matStage, 0, -.01, 0, null, false);
    stageGround.rotation.x = -Math.PI / 2;
    addObj(stageGround);

    const stageRim = mkMesh(new T3.RingGeometry(15.2, 15.85, 48), matDarkWood, 0, .004, 0, null, false);
    stageRim.rotation.x = -Math.PI / 2;
    addObj(stageRim);

    // 远景起伏丘陵剪影环（打破空灰地平线，手机与桌面都见层次）
    const hillRingGeo = mkGeo(new T3.CylinderGeometry(78, 86, 9, 44, 1, true));
    const hPos = hillRingGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      const y = hPos.getY(i);
      if (y > 0) {
        const x = hPos.getX(i), z = hPos.getZ(i);
        const a = Math.atan2(x, -z);
        const wave = 3.2 + Math.sin(a * 5 + .8) * 2.4 + Math.cos(a * 9 - .4) * 1.3 + Math.sin(a * 15) * .6;
        hPos.setY(i, wave);
      } else {
        hPos.setY(i, -1.2);
      }
    }
    hillRingGeo.computeVertexNormals();
    const hillRing = addObj(new T3.Mesh(hillRingGeo, matFarHills));
    hillRing.material.side = T3.BackSide;
    hillRing.receiveShadow = false;
    hillRing.visible = false;

    const hallGroup = addObj(new T3.Group());
    const HX = 5.8, HH = 4.5, HLEN = 26, HZ0 = 4.6;
    const hFloor = safeTile(box(HX * 2 + .4, .12, HLEN + 2, M.floor, 0, -.06, HZ0 - HLEN / 2 - .5, hallGroup), HX * 2 + .4, HLEN + 2);
    hFloor.castShadow = false;
    const hPath = safeTile(box(2.2, .022, HLEN, M.path, 0, .006, HZ0 - HLEN / 2, hallGroup), 2.2, HLEN);
    hPath.castShadow = false;

    // 门自己滑过来时地板留下的两条拖痕
    const skidGroup = addObj(new T3.Group(), hallGroup);
    for (const sx of [-.62, .62]) {
      const sk = mkMesh(new T3.PlaneGeometry(.12, 15), matSkid, sx, .022, -10.8, skidGroup, false);
      sk.rotation.x = -Math.PI / 2;
    }

    // 左右可滑开侧墙 + 装裱画框 + 吊顶灯带
    const wallLeft = new T3.Group();
    const wallRight = new T3.Group();
    const wallBack = new T3.Group();
    const ceilGroup = new T3.Group();
    hallGroup.add(wallLeft, wallRight, wallBack, ceilGroup);

    const picCols = [0x5d7466, 0x55616b, 0xb88f4c, 0x8a5243];
    for (const [wg, s] of [[wallLeft, -1], [wallRight, 1]]) {
      box(.22, HH, HLEN, M.wall, s * (HX + .11), HH / 2, HZ0 - HLEN / 2, wg);
      box(.06, .16, HLEN, M.trim, s * (HX - .02), .08, HZ0 - HLEN / 2, wg);
      box(.06, .12, HLEN, M.trim, s * (HX - .02), HH - .08, HZ0 - HLEN / 2, wg).castShadow = false;
      for (let i = 0; i < 4; i++) {
        const fz = 1.2 - i * 5.6;
        const fr = new T3.Group();
        fr.position.set(s * (HX - .03), 1.88, fz);
        box(.05, .96, 1.24, M.door, 0, 0, 0, fr).castShadow = false;
        const pMat = mkMat(new T3.MeshStandardMaterial({ color: picCols[(i + (s > 0 ? 1 : 0)) % 4], roughness: .92 }));
        mkMesh(new T3.BoxGeometry(.06, .80, 1.08), pMat, -s * .008, 0, 0, fr, false);
        wg.add(fr);
      }
    }
    box(HX * 2 + .6, HH, .22, M.wall, 0, HH / 2, HZ0 + .11, wallBack);
    box(HX * 2 + .4, .12, HLEN, M.panel, 0, HH + .06, HZ0 - HLEN / 2, ceilGroup).castShadow = false;
    for (let z = 2; z > -20; z -= 4.8) {
      box(1.7, .03, .45, M.lamp, 0, HH - .02, z, ceilGroup).castShadow = false;
    }

    // 歪在旁边的“DAYS SINCE LAST NO”木牌
    const signBoard = addObj(new T3.Group(), hallGroup);
    box(1.5, 1.0, .05, M.white, 0, 1.68, 0, signBoard);
    box(.06, 1.25, .06, M.trim, -.58, .62, 0, signBoard);
    box(.06, 1.25, .06, M.trim, .58, .62, 0, signBoard);
    const sbFace = label([
      ['AFFIRMATION FIRST', .11, .10, '#f4f1ea', 700],
      ['4,380', .46, .38, C.ink, 700],
      ['DAYS SINCE LAST "NO"', .78, .10]
    ], 1.42, .92, { bar: '#5d7466' });
    sbFace.position.set(0, 1.68, .03);
    signBoard.add(sbFace);
    signBoard.position.set(2.35, 0, -4.4);
    signBoard.rotation.y = -.46;

    // -----------------------------------------------------------------------
    // 3. 阶段 1 道具：3.2 米外半开的红门（红色门扇、门框、柔暖门缝光、木滑板、地毯、小木坡、暖灯、箭头牌）
    //    全部落在正前方 2–3.2 米视野内，手机竖屏完整可见
    // -----------------------------------------------------------------------
    const mainDoorGroup = addObj(new T3.Group());
    const mainDoor = door(1.18, 2.26, 'THE END');
    mainDoor.leaf.rotation.y = -.68; // 半开朝外微敞：清晰露出红色门扇与金色门把手，右侧透出一道温柔暖光
    mainDoorGroup.add(mainDoor);
    // 门框内柔和奶油暖光（位于 z=-0.08，半开朝外绝不穿插）
    mkMesh(new T3.PlaneGeometry(1.16, 2.24), matDoorGlow, 0, 1.13, -.08, mainDoorGroup, false);
    // 门底木滑板与 4 只小木轮
    mkMesh(new T3.BoxGeometry(1.54, .07, .58), matDarkWood, 0, .06, 0, mainDoorGroup, true);
    for (const wx of [-.62, .62]) {
      for (const wz of [-.18, .18]) {
        const wh = mkMesh(new T3.CylinderGeometry(.075, .075, .07, 12), matWood, wx, .075, wz, mainDoorGroup, false);
        wh.rotation.z = Math.PI / 2;
      }
    }
    mainDoorGroup.position.set(0, 0, -3.22);

    // 红地毯（从门前 -3.02 朝莱特方向滚展到 -1.62，带滚筒前缘）
    const redRug = addObj(new T3.Group());
    const rugLen = 1.42;
    const rugMesh = mkMesh(new T3.BoxGeometry(1.12, .018, rugLen), matCarpet, 0, .022, rugLen / 2, redRug, false);
    redRug.position.set(0, 0, -3.04);
    redRug.scale.set(1, 1, .001);
    redRug.visible = false;

    const rugRoll = addObj(new T3.Group());
    const rugCyl = mkMesh(new T3.CylinderGeometry(.065, .065, 1.14, 14), matCarpet, 0, .072, 0, rugRoll, true);
    rugCyl.rotation.z = Math.PI / 2;
    rugRoll.position.set(0, 0, -3.04);
    rugRoll.visible = false;

    // 小木坡道（落位在正前方 z = -2.62，手机清晰可见）
    const stepRamp = addObj(new T3.Group());
    const rampWedge = mkMesh(new T3.BoxGeometry(1.14, .11, .56), matWood, 0, .055, 0, stepRamp, true);
    rampWedge.rotation.x = .16;
    for (const rz of [-.16, 0, .16]) {
      mkMesh(new T3.BoxGeometry(1.06, .016, .035), matDarkWood, 0, .115 - rz * .16, rz, stepRamp, false);
    }
    stepRamp.position.set(-3.8, 0, -2.62);
    stepRamp.visible = false;

    // 两盏暖落地灯（按视口宽自动收拢在门框两侧 z = -2.84，手机竖屏完整可见）
    const floorLamps = [];
    for (const s of [-1, 1]) {
      const lg = addObj(new T3.Group());
      mkMesh(new T3.CylinderGeometry(.15, .19, .055, 14), matBrass, 0, .028, 0, lg, true);
      mkMesh(new T3.CylinderGeometry(.022, .026, 1.38, 10), matDarkWood, 0, .71, 0, lg, true);
      mkMesh(new T3.CylinderGeometry(.12, .20, .30, 14, 1, false), matPaperGlow, 0, 1.46, 0, lg, false);
      const lh = mkMesh(new T3.PlaneGeometry(.82, .82), matLampHalo, 0, 1.46, .06, lg, false);
      lh.renderOrder = 2;
      lg.position.set(s * 4.4, 0, -2.84);
      lg.visible = false;
      floorLamps.push(lg);
    }

    // 手写纸板垂箭头（落位 z = -2.42, y = 2.74，在门匾正上方清晰指下来）
    const arrowSign = addObj(new T3.Group());
    mkMesh(new T3.CylinderGeometry(.012, .012, 1.9, 6), matDarkWood, 0, 1.05, 0, arrowSign, false);
    const arrowCard = label([['THIS WAY', .38, .40, '#2b2a28', 800], ['↓', .78, .46, '#b5533c', 800]], .96, .50, { bg: '#ead8b6' });
    arrowCard.position.set(0, 0, .02);
    mkMesh(new T3.BoxGeometry(1.00, .54, .03), matCardboard, 0, 0, 0, arrowSign, false);
    arrowSign.add(arrowCard);
    arrowSign.position.set(0, 5.0, -2.42);
    arrowSign.visible = false;

    // -----------------------------------------------------------------------
    // 4. 阶段 2 道具：木滑轨 + 带轮多峰雪山 + 底部接触影 + 扬起的雪 + 傍晚山坡小灯
    // -----------------------------------------------------------------------
    const railGroup = addObj(new T3.Group());
    for (const rz of [-6.8, -11.4]) {
      mkMesh(new T3.BoxGeometry(46, .08, .22), matDarkWood, 0, .04, rz, railGroup, false);
      for (let x = -21; x <= 21; x += 2.2) {
        mkMesh(new T3.BoxGeometry(.18, .04, .58), matWood, x, .02, rz, railGroup, false);
      }
    }
    // 铁轨旁几枚低矮木止轮楔块，增加中景地面尺度感
    for (const [cx, cz] of [[-2.6, -6.3], [2.4, -6.3], [-4.8, -11.9], [4.6, -11.9]]) {
      mkMesh(new T3.BoxGeometry(.36, .14, .22), matWood, cx, .07, cz, railGroup, true);
    }
    railGroup.position.y = -.28;
    railGroup.visible = false;

    const mtGroup = addObj(new T3.Group());
    // 底座接触影（紧贴地面随雪山滑行）
    const mtShadow = mkMesh(new T3.PlaneGeometry(18.5, 9.2), matMtShadow, 0, .035, .5, mtGroup, false);
    mtShadow.rotation.x = -Math.PI / 2;

    // 底座拖车与 6 个大木轮
    mkMesh(new T3.BoxGeometry(15.6, .34, 6.2), matDarkWood, 0, .58, 0, mtGroup, true);
    const mtWheels = [];
    for (const wx of [-6.4, 0, 6.4]) {
      for (const wz of [-2.85, 2.85]) {
        const wg = new T3.Group();
        wg.position.set(wx, .54, wz);
        const rim = mkMesh(new T3.CylinderGeometry(.54, .54, .18, 16), matWood, 0, 0, 0, wg, true);
        rim.rotation.x = Math.PI / 2;
        mkMesh(new T3.BoxGeometry(.96, .09, .22), matDarkWood, 0, 0, 0, wg, false);
        mkMesh(new T3.BoxGeometry(.09, .96, .22), matDarkWood, 0, 0, 0, wg, false);
        mtGroup.add(wg);
        mtWheels.push(wg);
      }
    }
    // 三座多面哑光雪峰
    const peaks = [
      { x: 0, z: -.4, r: 4.9, h: 10.6 },
      { x: -4.8, z: .3, r: 3.6, h: 7.4 },
      { x: 4.9, z: .1, r: 3.9, h: 8.2 }
    ];
    for (const pk of peaks) {
      mkMesh(new T3.ConeGeometry(pk.r, pk.h, 7), matRock, pk.x, .75 + pk.h / 2, pk.z, mtGroup, true);
      mkMesh(new T3.ConeGeometry(pk.r * .45, pk.h * .44, 7), matSnow, pk.x, .75 + pk.h * .78, pk.z, mtGroup, false);
    }
    // 背面剧场木三角支架
    for (const bx of [-3.6, 0, 3.6]) {
      const strut = mkMesh(new T3.BoxGeometry(.18, 5.8, .18), matWood, bx, 3.2, -2.55, mtGroup, false);
      strut.rotation.x = .38;
      mkMesh(new T3.BoxGeometry(.16, 4.6, .16), matWood, bx, 2.8, -1.65, mtGroup, false);
    }
    // 覆雪松树 + 隧道纸板牌
    const pinePos = [[-6.1, 2.1, .9], [-2.5, 2.3, 1.15], [2.8, 2.2, 1.05], [6.0, 2.0, .85]];
    for (const [px, pz, sc] of pinePos) {
      mkMesh(new T3.CylinderGeometry(.10, .14, .7 * sc, 6), matDarkWood, px, .95, pz, mtGroup, false);
      mkMesh(new T3.ConeGeometry(.75 * sc, 1.6 * sc, 6), matPine, px, 1.85 * sc, pz, mtGroup, true);
      mkMesh(new T3.ConeGeometry(.42 * sc, .85 * sc, 6), matSnow, px, 2.55 * sc, pz, mtGroup, false);
    }
    const tunnelSign = label([['SNOWY PASS', .38, .36, '#2b2a28', 800], ['CROSSED', .76, .28, '#5d7466', 700]], 2.1, .76, { bg: '#ece7da' });
    tunnelSign.position.set(0, 2.15, 2.86);
    mtGroup.add(tunnelSign);
    mkMesh(new T3.BoxGeometry(2.2, .84, .06), matDarkWood, 0, 2.15, 2.81, mtGroup, false);

    // 雪山傍晚亮起的暖色山间小屋/山口小灯（阶段 5-6 渐亮）
    const mtNightLights = new T3.Group();
    const mtLightCoords = [
      [-4.9, 2.2, 2.5], [-3.2, 3.4, 2.0], [-1.3, 2.8, 2.4],
      [0.4, 4.4, 1.9], [2.1, 2.6, 2.5], [4.4, 3.5, 2.1], [5.8, 1.9, 2.4]
    ];
    for (const [lx, ly, lz] of mtLightCoords) {
      mkMesh(new T3.BoxGeometry(.22, .22, .22), matEveningBulb, lx, ly, lz, mtNightLights, false);
      const hl = mkMesh(new T3.PlaneGeometry(1.5, 1.5), matEveningHalo, lx, ly, lz + .12, mtNightLights, false);
      hl.renderOrder = 3;
    }
    mtNightLights.visible = false;
    mtGroup.add(mtNightLights);

    mtGroup.position.set(-14, 0, -10.8);
    mtGroup.visible = false;

    // 轻盈飘雪粒子（InstancedMesh）
    const SNOW_N = 96;
    const snowGeo = mkGeo(new T3.BoxGeometry(.06, .06, .06));
    const snowIM = addObj(new T3.InstancedMesh(snowGeo, matSnow, SNOW_N));
    snowIM.frustumCulled = false;
    snowIM.visible = false;
    const snowData = [];
    for (let i = 0; i < SNOW_N; i++) {
      snowData.push({
        x: (seed(i * 3) - .5) * 18,
        y: seed(i * 3 + 1) * 7.5 + .4,
        z: -1.4 - seed(i * 3 + 2) * 14,
        vy: .68 + seed(i * 5) * .9,
        ph: seed(i * 7) * 6.28
      });
    }

    // 雪山推动时轮底与底座扬起的雪雾（InstancedMesh，性能极佳）
    const KICK_N = 48;
    const snowKickIM = addObj(new T3.InstancedMesh(mkGeo(new T3.PlaneGeometry(.75, .75)), matSnowKick, KICK_N));
    snowKickIM.frustumCulled = false;
    snowKickIM.visible = false;
    const kickData = [];
    for (let i = 0; i < KICK_N; i++) {
      kickData.push({
        x: 0, y: -20, z: -10.8,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: .7,
        sc: .6
      });
    }
    let kickCursor = 0;

    // -----------------------------------------------------------------------
    // 5. 阶段 3 道具：老船长木头码头（滚轮、水光海面、矮灯塔 + 旋转灯束、小船、摇摆波浪、猫船长、傍晚串灯）
    // -----------------------------------------------------------------------
    const pierGroup = addObj(new T3.Group());
    // 码头下方微光海面
    const waterApron = mkMesh(new T3.PlaneGeometry(14.2, 6.8), matWaterPool, 0, .042, .65, pierGroup, false);
    waterApron.rotation.x = -Math.PI / 2;

    // 闪烁水光（InstancedMesh，1 个 draw call）
    const SHIMMER_N = 36;
    const shimmerGeo = mkGeo(new T3.PlaneGeometry(.72, .08));
    shimmerGeo.rotateX(-Math.PI / 2);
    const shimmerIM = addObj(new T3.InstancedMesh(shimmerGeo, matShimmer, SHIMMER_N), pierGroup);
    shimmerIM.frustumCulled = false;
    const shimmerData = [];
    for (let i = 0; i < SHIMMER_N; i++) {
      shimmerData.push({
        x: (seed(i * 29) - .5) * 11.4,
        z: 1.6 + seed(i * 31) * 2.15,
        ph: seed(i * 37) * 6.28,
        spd: 2.4 + seed(i * 41) * 2.8,
        baseSx: .55 + seed(i * 43) * 1.1
      });
    }

    // 带滚轮的拖板与木栈桥甲板
    mkMesh(new T3.BoxGeometry(11.4, .28, 4.8), matDarkWood, 0, .42, 0, pierGroup, true);
    const pierWheels = [];
    for (const wx of [-4.6, 0, 4.6]) {
      for (const wz of [-2.2, 2.2]) {
        const w = mkMesh(new T3.CylinderGeometry(.36, .36, .16, 14), matWood, wx, .36, wz, pierGroup, false);
        w.rotation.x = Math.PI / 2;
        pierWheels.push(w);
      }
    }
    // 码头木桩
    for (const px of [-4.8, -1.8, 1.8, 4.8]) {
      mkMesh(new T3.CylinderGeometry(.14, .16, 1.55, 8), matDarkWood, px, 1.25, 2.1, pierGroup, true);
      mkMesh(new T3.CylinderGeometry(.14, .16, 1.55, 8), matDarkWood, px, 1.25, -2.1, pierGroup, false);
    }
    // 矮红白条纹灯塔 + 旋转灯头 + 傍晚灯塔光晕与旋转光束
    const lhX = 3.8, lhZ = -.8;
    mkMesh(new T3.CylinderGeometry(.56, .74, 1.6, 12), matCatWhite, lhX, 1.35, lhZ, pierGroup, true);
    mkMesh(new T3.CylinderGeometry(.46, .56, 1.3, 12), matLightRed, lhX, 2.8, lhZ, pierGroup, true);
    mkMesh(new T3.CylinderGeometry(.40, .46, 1.1, 12), matCatWhite, lhX, 4.0, lhZ, pierGroup, true);
    const lhGlowMat = mkMat(new T3.MeshBasicMaterial({ color: 0xffe49e, fog: false }));
    mkMesh(new T3.CylinderGeometry(.32, .32, .56, 12), lhGlowMat, lhX, 4.8, lhZ, pierGroup, false);
    mkMesh(new T3.ConeGeometry(.48, .65, 12), matLightRed, lhX, 5.4, lhZ, pierGroup, false);

    const lhHalo = mkMesh(new T3.PlaneGeometry(3.4, 3.4), matEveningHalo, lhX, 4.8, lhZ + .38, pierGroup, false);
    lhHalo.renderOrder = 3;
    const lhBeamPivot = new T3.Group();
    lhBeamPivot.position.set(lhX, 4.8, lhZ);
    for (const s of [-1, 1]) {
      const bm = mkMesh(new T3.ConeGeometry(1.15, 7.5, 10, 1, true), matBeam, s * 3.8, 0, 0, lhBeamPivot, false);
      bm.rotation.z = s * Math.PI / 2;
    }
    pierGroup.add(lhBeamPivot);

    // 码头傍晚亮起的串灯与小船舷窗暖灯
    const pierNightLights = new T3.Group();
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const lx = lerp(-4.7, 4.7, u);
      const sag = Math.sin((u * 3 % 1) * Math.PI) * .28;
      const ly = 2.02 - sag;
      mkMesh(new T3.SphereGeometry(.10, 6, 6), matEveningBulb, lx, ly, 2.15, pierNightLights, false);
      const hl = mkMesh(new T3.PlaneGeometry(1.25, 1.25), matEveningHalo, lx, ly, 2.25, pierNightLights, false);
      hl.renderOrder = 3;
    }
    // 船舱小暖窗
    mkMesh(new T3.BoxGeometry(.34, .24, .12), matEveningBulb, -3.1, 1.50, 1.92, pierNightLights, false);
    const boatHl = mkMesh(new T3.PlaneGeometry(1.5, 1.5), matEveningHalo, -3.1, 1.50, 2.04, pierNightLights, false);
    boatHl.renderOrder = 3;
    pierNightLights.visible = false;
    pierGroup.add(pierNightLights);

    // 摇摆小红船
    const boatGroup = new T3.Group();
    boatGroup.position.set(-3.3, .72, 1.45);
    mkMesh(new T3.BoxGeometry(2.6, .52, 1.12), matLightRed, 0, .24, 0, boatGroup, true);
    mkMesh(new T3.BoxGeometry(1.1, .64, .82), matCatWhite, .2, .78, 0, boatGroup, true);
    mkMesh(new T3.CylinderGeometry(.035, .045, 2.3, 8), matDarkWood, -.6, 1.35, 0, boatGroup, false);
    const sail = mkMesh(new T3.PlaneGeometry(1.15, 1.65), matCatWhite, -.02, 1.55, .02, boatGroup, false);
    sail.material.side = T3.DoubleSide;
    pierGroup.add(boatGroup);

    // 坐木箱上的猫船长 + 滴水茶壶
    const catGroup = new T3.Group();
    catGroup.position.set(.2, .56, .25);
    mkMesh(new T3.BoxGeometry(1.25, .86, 1.15), matWood, 0, .43, 0, catGroup, true);
    mkMesh(new T3.CylinderGeometry(.34, .44, 1.05, 12), matCatFur, 0, 1.38, 0, catGroup, true);
    mkMesh(new T3.SphereGeometry(.38, 14, 12), matCatFur, 0, 2.08, .05, catGroup, true);
    for (const s of [-1, 1]) {
      mkMesh(new T3.ConeGeometry(.14, .32, 4), matCatFur, s * .22, 2.46, .04, catGroup, false);
      const wh = mkMesh(new T3.BoxGeometry(.36, .035, .035), matCatWhite, s * .26, 1.98, .36, catGroup, false);
      wh.rotation.z = -s * .14;
    }
    mkMesh(new T3.CylinderGeometry(.26, .24, .18, 12), matHat, 0, 2.48, .06, catGroup, false);
    mkMesh(new T3.BoxGeometry(.42, .05, .30), matHat, 0, 2.39, .20, catGroup, false);
    mkMesh(new T3.SphereGeometry(.16, 10, 8), matClay, .82, 1.02, .18, catGroup, false);
    mkMesh(new T3.CylinderGeometry(.04, .05, .18, 6), matClay, .98, 1.08, .18, catGroup, false).rotation.z = -.8;
    const dropMesh = mkMesh(new T3.SphereGeometry(.032, 6, 6), matWave, 1.06, .95, .18, catGroup, false);
    pierGroup.add(catGroup);

    // 码头前摇摆的两层手工“纸板海浪”
    const waveBoardA = mkMesh(new T3.BoxGeometry(11.6, .88, .08), matWave, 0, .62, 2.46, pierGroup, false);
    const waveBoardB = mkMesh(new T3.BoxGeometry(10.8, .66, .08), matWave, .3, .48, 2.74, pierGroup, false);
    const pierSign = label([['CAPTAIN PIER', .40, .34, '#2b2a28', 800], ['FAREWELL', .78, .28, '#2d5674', 700]], 1.8, .68, { bg: '#ece7da' });
    pierSign.position.set(-1.7, 1.92, 2.18);
    pierGroup.add(pierSign);

    pierGroup.position.set(11, 0, -8.4);
    pierGroup.visible = false;

    // -----------------------------------------------------------------------
    // 6. 百把椅子大军（128 把 InstancedMesh，前排向正前方视锥加密排布，手机也能看见满眼游客举相机）
    // -----------------------------------------------------------------------
    const CHAIR_N = 128;
    const TOURIST_N = 24;
    const seatIM = addObj(new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.46, .055, .44)), matChairWood, CHAIR_N));
    const backIM = addObj(new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.44, .52, .05)), matChairWood, CHAIR_N));
    const legIM = addObj(new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.05, .46, .05)), matDarkWood, CHAIR_N * 4));
    const hatIM = addObj(new T3.InstancedMesh(mkGeo(new T3.CylinderGeometry(.18, .30, .14, 10)), matStraw, TOURIST_N));
    const camIM = addObj(new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.20, .13, .13)), matCamBody, TOURIST_N));
    for (const im of [seatIM, backIM, legIM, hatIM, camIM]) {
      im.frustumCulled = false;
      im.receiveShadow = true;
      im.castShadow = false;
      im.visible = false;
    }

    const chairs = [];
    for (let i = 0; i < CHAIR_N; i++) {
      const row = i % 4;
      const col = Math.floor(i / 4);
      // 游客围观三层半圆：正前方 ±20° 加密，让手机窄视场也挤满戴草帽举相机的椅子
      const ring = i < TOURIST_N ? 0 : i < 64 ? 1 : 2;
      const idxInRing = ring === 0 ? i : ring === 1 ? (i - TOURIST_N) : (i - 64);
      const countInRing = ring === 0 ? TOURIST_N : ring === 1 ? (64 - TOURIST_N) : (CHAIR_N - 64);
      const u = (idxInRing + .5) / countInRing * 2 - 1; // [-1, 1]
      // 非线性聚拢：正前方密度更高，同时仍包住左右视野
      const uFocused = Math.sign(u) * Math.pow(Math.abs(u), 1.45);
      const halfArc = ring === 0 ? Math.PI * .56 : ring === 1 ? Math.PI * .68 : Math.PI * .82;
      const ang = uFocused * halfArc;
      const rad = ring === 0 ? 4.25 + (i % 2) * .45 : ring === 1 ? 6.15 + (i % 2) * .55 : 8.4 + (i % 3) * .65;
      // 阶段 4 前半段（挂衣帽期间）在稍远处好奇停步观望的目标
      const gRad = rad + 3.2;
      // 阶段 5-6 退到远方的安静圆环
      const farAng = (i / CHAIR_N) * Math.PI * 2;
      const farRad = 15.8 + (i % 3) * 1.5;
      chairs.push({
        row, col,
        x: 6 + col * 1.15,
        y: 0,
        z: -3.7 - row * 1.75,
        yaw: -Math.PI / 2,
        bow: 0,
        hopPh: seed(i * 11) * 6.28,
        // 好奇观望目标
        gx: Math.sin(ang) * gRad,
        gz: -Math.cos(ang) * gRad,
        gyaw: -ang,
        // 游客目标
        tx: Math.sin(ang) * rad,
        tz: -Math.cos(ang) * rad,
        tyaw: -ang,
        tang: ang,
        // 远环目标
        fx: Math.sin(farAng) * farRad,
        fz: -Math.cos(farAng) * farRad,
        fyaw: -farAng
      });
    }

    // 明显相机星芒闪光片（8 枚复用）+ 局部冷白闪光灯 + 镜头前柔白闪光幕
    const flashes = [];
    for (let i = 0; i < 8; i++) {
      const fm = mkMat(new T3.MeshBasicMaterial({
        map: texFlashBurst,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: T3.AdditiveBlending,
        fog: false
      }));
      const fl = mkMesh(new T3.PlaneGeometry(1.75, 1.75), fm, 0, -20, 0, null, false);
      fl.renderOrder = 6;
      addObj(fl);
      flashes.push({ o: fl, m: fm, life: 0, maxLife: .24, chairIdx: i });
    }
    const flashLight = addObj(new T3.PointLight(0xeef6ff, 0, 16, 1.2));
    flashLight.position.set(0, 1.9, -3.2);

    const screenFlashPlane = addObj(new T3.Mesh(mkGeo(new T3.PlaneGeometry(4, 4)), matScreenFlash));
    screenFlashPlane.renderOrder = 20;
    screenFlashPlane.frustumCulled = false;
    screenFlashPlane.visible = false;

    // 矩阵复用池（零每帧 GC）
    const dummy = new T3.Object3D();
    const childM = new T3.Matrix4();
    const localM = new T3.Matrix4();
    const legOffsets = [[-.18, .23, -.17], [.18, .23, -.17], [-.18, .23, .17], [.18, .23, .17]];

    const syncChairs = (showTouristGear, bowAmtScale = 1) => {
      for (let i = 0; i < CHAIR_N; i++) {
        const c = chairs[i];
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(c.bow * bowAmtScale, c.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        const baseM = dummy.matrix;

        localM.makeTranslation(0, .48, 0);
        childM.multiplyMatrices(baseM, localM);
        seatIM.setMatrixAt(i, childM);

        localM.makeTranslation(0, .76, -.19);
        childM.multiplyMatrices(baseM, localM);
        backIM.setMatrixAt(i, childM);

        for (let k = 0; k < 4; k++) {
          const lo = legOffsets[k];
          localM.makeTranslation(lo[0], lo[1], lo[2]);
          childM.multiplyMatrices(baseM, localM);
          legIM.setMatrixAt(i * 4 + k, childM);
        }

        if (i < TOURIST_N) {
          if (showTouristGear) {
            localM.makeTranslation(0, 1.12, -.16);
            childM.multiplyMatrices(baseM, localM);
            hatIM.setMatrixAt(i, childM);

            localM.makeTranslation(0, .75, .20);
            childM.multiplyMatrices(baseM, localM);
            camIM.setMatrixAt(i, childM);
          } else {
            localM.makeTranslation(0, -40, 0);
            hatIM.setMatrixAt(i, localM);
            camIM.setMatrixAt(i, localM);
          }
        }
      }
      seatIM.instanceMatrix.needsUpdate = true;
      backIM.instanceMatrix.needsUpdate = true;
      legIM.instanceMatrix.needsUpdate = true;
      hatIM.instanceMatrix.needsUpdate = true;
      camIM.instanceMatrix.needsUpdate = true;
    };

    // -----------------------------------------------------------------------
    // 7. 阶段 4 道具：镜头边缘清晰可见的礼帽檐、围巾风衣、雨伞、四块绿路牌、石柱头、红绒绳与铭牌
    //    全部在 G.tick 中按 K.X.cam.aspect 动态往里收，手机竖屏与宽屏皆清晰入画且不挡正中游客
    // -----------------------------------------------------------------------
    const plazaGroup = addObj(new T3.Group());
    const plazaDisc = mkMesh(new T3.CylinderGeometry(3.25, 3.4, .05, 32), matStone, 0, .025, 0, plazaGroup, false);
    plazaDisc.receiveShadow = true;
    // 8 根黄铜柱 + 红色绒绳圈起莱特（正面两柱落在视野中对称位置）
    const POST_N = 8, R_ROPE = 2.75;
    for (let i = 0; i < POST_N; i++) {
      const a0 = i / POST_N * Math.PI * 2 + Math.PI / 8;
      const a1 = (i + 1) / POST_N * Math.PI * 2 + Math.PI / 8;
      const x0 = Math.sin(a0) * R_ROPE, z0 = -Math.cos(a0) * R_ROPE;
      const x1 = Math.sin(a1) * R_ROPE, z1 = -Math.cos(a1) * R_ROPE;
      mkMesh(new T3.CylinderGeometry(.035, .04, .92, 8), matBrass, x0, .46, z0, plazaGroup, true);
      mkMesh(new T3.SphereGeometry(.065, 8, 8), matBrass, x0, .95, z0, plazaGroup, false);
      const len = Math.hypot(x1 - x0, z1 - z0);
      const rp = mkMesh(new T3.CylinderGeometry(.026, .026, len, 6), matRope, (x0 + x1) / 2, .80, (z0 + z1) / 2, plazaGroup, false);
      rp.rotation.z = Math.PI / 2;
      rp.rotation.y = Math.atan2(-(z1 - z0), x1 - x0);
    }
    plazaGroup.position.y = -1.2;
    plazaGroup.visible = false;

    // 挂在莱特身上的衣帽架组（从画面上沿压下的帽檐、从左右两边伸进画面的围巾风衣与雨伞）
    const rackGroup = addObj(new T3.Group());

    // 左侧：红金格子围巾 + 垂穗 + 风衣肩角 + 木挂钩
    const rackLeft = new T3.Group();
    mkMesh(new T3.CylinderGeometry(.016, .018, .28, 8), matDarkWood, -.06, .08, 0, rackLeft, false).rotation.z = Math.PI / 2;
    // 风衣肩角（偏外侧衬底）
    mkMesh(new T3.BoxGeometry(.16, .64, .10), matCoat, -.08, -.28, -.05, rackLeft, true).rotation.z = .08;
    // 主围巾垂带（偏内侧伸进画面，清晰可见格子纹）
    mkMesh(new T3.BoxGeometry(.11, .56, .035), matScarf, .03, -.20, .03, rackLeft, false).rotation.z = -.06;
    mkMesh(new T3.BoxGeometry(.095, .42, .035), matScarf, -.01, -.16, .06, rackLeft, false).rotation.z = .07;
    // 围巾底部金色流苏
    for (let f = 0; f < 4; f++) {
      mkMesh(new T3.BoxGeometry(.014, .09, .016), matBrass, -.005 + f * .024, -.51, .03, rackLeft, false);
    }
    rackLeft.position.set(-.32, 1.66, -.92);
    rackGroup.add(rackLeft);

    // 右侧：弯钩柄收起的长雨伞（从右边伸进画面）
    const rackRight = new T3.Group();
    mkMesh(new T3.CylinderGeometry(.016, .018, .28, 8), matDarkWood, .06, .08, 0, rackRight, false).rotation.z = Math.PI / 2;
    // 伞杆与弯钩黄铜手柄（醒目伸入右上/右中边沿）
    mkMesh(new T3.CylinderGeometry(.014, .014, .82, 8), matDarkWood, -.02, -.28, .02, rackRight, false);
    mkMesh(new T3.TorusGeometry(.056, .015, 8, 12, Math.PI), matBrass, -.02, .12, .02, rackRight, false);
    // 折叠藏蓝伞身 + 金色束带 + 伞尖
    mkMesh(new T3.ConeGeometry(.072, .62, 10), matUmbrella, -.02, -.34, .02, rackRight, true).rotation.x = Math.PI;
    mkMesh(new T3.CylinderGeometry(.052, .052, .032, 10), matBrass, -.02, -.28, .02, rackRight, false);
    mkMesh(new T3.CylinderGeometry(.008, .016, .10, 6), matBrass, -.02, -.69, .02, rackRight, false);
    rackRight.position.set(.32, 1.66, -.94);
    rackGroup.add(rackRight);

    // 上沿：从画面顶部压下来一点的宽檐黑礼帽 + 红帽带
    const hatGroup = new T3.Group();
    mkMesh(new T3.CylinderGeometry(.48, .50, .035, 18), matHat, 0, 0, 0, hatGroup, false);
    mkMesh(new T3.CylinderGeometry(.27, .30, .22, 14), matHat, 0, .12, -.04, hatGroup, false);
    mkMesh(new T3.CylinderGeometry(.305, .305, .048, 14), matRope, 0, .04, -.04, hatGroup, false);
    hatGroup.rotation.x = .15; // 微微前压，帽檐前缘稳稳压进画面上沿
    hatGroup.position.set(0, 1.98, -.64);
    rackGroup.add(hatGroup);
    rackGroup.visible = false;

    // 四块绿路牌（左右各两块竖在画面边上，按 aspect 动态收拢）+ 顶部古典石柱头
    const pillarGroup = addObj(new T3.Group());
    const spLeft = new T3.Group();
    const spRight = new T3.Group();
    pillarGroup.add(spLeft, spRight);

    // 左右两根细木路牌柱
    mkMesh(new T3.CylinderGeometry(.032, .038, 2.55, 8), matDarkWood, 0, 1.28, 0, spLeft, true);
    mkMesh(new T3.CylinderGeometry(.032, .038, 2.55, 8), matDarkWood, 0, 1.28, 0, spRight, true);

    const mkRoadSign = (txt, y, side, rotY) => {
      // side: -1 挂在左柱并向内伸出一点，+1 挂在右柱并向内伸出一点
      const ag = new T3.Group();
      ag.position.set(0, y, 0);
      ag.rotation.y = rotY;
      const bw = .50, bh = .17;
      const cx = -side * .18;
      mkMesh(new T3.BoxGeometry(bw, bh, .032), matSignGreen, cx, 0, 0, ag, false);
      // 箭头尖角（指向牌面外端）
      const tip = mkMesh(new T3.ConeGeometry(bh * .58, .12, 3), matSignGreen, cx - side * (bw * .5 + .05), 0, 0, ag, false);
      tip.rotation.z = side * Math.PI / 2;
      const lb = label([[txt, .54, .46, '#f4f0e5', 700]], bw * .94, bh * .86, { bg: '#355b4b' });
      lb.position.set(cx, 0, .02);
      ag.add(lb);
      return ag;
    };

    // 齐备四块路牌（呼应 sy12 "Four arrows on your shoulder"）
    spLeft.add(mkRoadSign('← MOUNTAINS', 2.12, -1, .16));
    spLeft.add(mkRoadSign('← CAPTAIN 4m', 1.76, -1, .08));
    spRight.add(mkRoadSign('BROTHER →', 2.20, 1, -.16));
    spRight.add(mkRoadSign('THE END ↑', 1.84, 1, -.08));
    spLeft.position.set(-.62, 0, -2.15);
    spRight.position.set(.62, 0, -2.15);

    // 顶部古典石柱头（底沿从屏幕最上沿微微压出，与帽檐呼应）+ 牵绳小纸片
    const capGroup = new T3.Group();
    capGroup.position.set(0, 2.40, -1.25);
    mkMesh(new T3.BoxGeometry(1.16, .16, .62), matStone, 0, .14, 0, capGroup, true);
    mkMesh(new T3.CylinderGeometry(.42, .34, .18, 12), matStone, 0, -.02, 0, capGroup, false);
    for (const s of [-1, 1]) {
      const ln = mkMesh(new T3.CylinderGeometry(.010, .010, 3.2, 6), matBrass, s * 1.7, .02, -.15, capGroup, false);
      ln.rotation.z = Math.PI / 2 + s * .09;
      const tag = mkMesh(new T3.PlaneGeometry(.18, .24), matCatWhite, s * .68, -.16, -.15, capGroup, false);
      tag.material.side = T3.DoubleSide;
    }
    pillarGroup.add(capGroup);
    pillarGroup.visible = false;

    // 莱特脚前景点铜铭牌（置于 z = -2.45，手机竖屏完整可见、不被字幕挡住）
    const plaqueGroup = addObj(new T3.Group());
    mkMesh(new T3.CylinderGeometry(.045, .06, .58, 8), matDarkWood, 0, .29, -.05, plaqueGroup, true);
    mkMesh(new T3.BoxGeometry(.82, .48, .07), matStone, 0, .68, 0, plaqueGroup, true).rotation.x = -.28;
    const plFace = label([
      ['WRIGHT · STILL HERE', .36, .26, '#2b2a28', 800],
      ['MONUMENT NO. 1', .72, .18, '#6b5324', 700]
    ], .74, .38, { bg: '#dbb972' });
    plFace.position.set(0, .70, .045);
    plFace.rotation.x = -.28;
    plaqueGroup.add(plFace);
    plaqueGroup.position.set(0, -.95, -2.45);
    plaqueGroup.visible = false;

    // -----------------------------------------------------------------------
    // 8. 阶段 5 & 6 道具：正前方偏右 2 米左右的旧木椅、矮木凳、冒热气的茶壶与双杯、暖色吊灯
    //    手机竖屏（390x780）也能完整看见全部细节
    // -----------------------------------------------------------------------
    const calmGroup = addObj(new T3.Group());

    // 旁白拉过来的旧木椅（带温软坐垫与木条靠背）
    const narChair = new T3.Group();
    mkMesh(new T3.BoxGeometry(.50, .06, .48), matWood, 0, .48, 0, narChair, true);
    mkMesh(new T3.BoxGeometry(.44, .055, .42), matCoat, 0, .535, 0, narChair, false);
    // 靠背左右立柱与三条横木
    for (const bx of [-.21, .21]) {
      mkMesh(new T3.BoxGeometry(.055, .58, .055), matDarkWood, bx, .78, -.21, narChair, true);
    }
    for (const by of [.66, .82, .98]) {
      mkMesh(new T3.BoxGeometry(.44, .085, .042), matWood, 0, by, -.21, narChair, true);
    }
    for (const [lx, lz] of [[-.20, -.19], [.20, -.19], [-.20, .19], [.20, .19]]) {
      mkMesh(new T3.BoxGeometry(.055, .48, .055), matDarkWood, lx, .24, lz, narChair, true);
    }
    // 椅子下方横向加固撑木
    mkMesh(new T3.BoxGeometry(.38, .035, .035), matDarkWood, 0, .18, -.19, narChair, false);
    mkMesh(new T3.BoxGeometry(.38, .035, .035), matDarkWood, 0, .18, .19, narChair, false);
    narChair.position.set(3.4, 0, -2.62);
    narChair.rotation.y = -.46;
    calmGroup.add(narChair);

    // 矮木凳 + 陶土茶壶 + 两只茶杯 + 12 缕清晰柔和上升的热气
    const teaGroup = new T3.Group();
    mkMesh(new T3.CylinderGeometry(.29, .31, .055, 16), matWood, 0, .44, 0, teaGroup, true);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + .3;
      mkMesh(new T3.CylinderGeometry(.028, .034, .44, 6), matDarkWood, Math.cos(a) * .19, .22, Math.sin(a) * .19, teaGroup, false);
    }
    // 陶土茶壶（壶身、壶盖、壶嘴、提梁）
    mkMesh(new T3.SphereGeometry(.135, 14, 10), matClay, -.02, .57, -.02, teaGroup, true);
    mkMesh(new T3.CylinderGeometry(.05, .062, .05, 10), matClay, -.02, .70, -.02, teaGroup, false);
    mkMesh(new T3.SphereGeometry(.025, 8, 6), matClay, -.02, .74, -.02, teaGroup, false);
    mkMesh(new T3.CylinderGeometry(.022, .034, .14, 6), matClay, .12, .61, -.02, teaGroup, false).rotation.z = -.9;
    mkMesh(new T3.TorusGeometry(.085, .014, 6, 12, Math.PI), matDarkWood, -.02, .69, -.02, teaGroup, false);
    // 两只米白茶杯
    for (const [cx, cz] of [[-.15, .14], [.14, .15]]) {
      mkMesh(new T3.CylinderGeometry(.048, .038, .078, 10), matCatWhite, cx, .505, cz, teaGroup, false);
    }
    const steams = [];
    for (let i = 0; i < 12; i++) {
      const sm = mkMat(new T3.MeshBasicMaterial({ map: texPuff, color: 0xfff6e5, transparent: true, opacity: .45, depthWrite: false }));
      const sp = mkMesh(new T3.PlaneGeometry(.24, .24), sm, .15, .68 + i * .07, -.02, teaGroup, false);
      sp.renderOrder = 4;
      steams.push({ o: sp, m: sm, ph: i / 12 });
    }
    teaGroup.position.set(2.8, 0, -2.36);
    calmGroup.add(teaGroup);

    // 暖色纸罩吊灯 + 灯芯暖泡 + 柔和光晕 + 局部暖色 PointLight + 地面暖光晕
    const lampGroup = new T3.Group();
    mkMesh(new T3.CylinderGeometry(.012, .012, 4.6, 6), matDarkWood, 0, 2.48, 0, lampGroup, false);
    mkMesh(new T3.CylinderGeometry(.045, .055, .08, 10), matBrass, 0, .20, 0, lampGroup, false);
    mkMesh(new T3.CylinderGeometry(.20, .34, .34, 16, 1, false), matPaperGlow, 0, 0, 0, lampGroup, false);
    mkMesh(new T3.SphereGeometry(.075, 10, 8), matLampBulb, 0, -.08, 0, lampGroup, false);
    const mainLampHalo = mkMesh(new T3.PlaneGeometry(1.45, 1.45), matLampHalo, 0, -.04, .18, lampGroup, false);
    mainLampHalo.renderOrder = 4;
    const warmLight = new T3.PointLight(0xffcb82, 0, 14, 1.35);
    warmLight.position.set(0, -.26, 0);
    lampGroup.add(warmLight);
    lampGroup.position.set(.28, 5.8, -2.46);
    calmGroup.add(lampGroup);

    const warmPool = mkMesh(new T3.PlaneGeometry(5.6, 5.6), matWarmPool, .28, .022, -2.48, calmGroup, false);
    warmPool.rotation.x = -Math.PI / 2;

    // 灯下浮尘（阶段 5-6 静谧氛围）
    const DUST_N = 32;
    const dustIM = addObj(new T3.InstancedMesh(mkGeo(new T3.BoxGeometry(.022, .022, .022)), matPaperGlow, DUST_N), calmGroup);
    dustIM.frustumCulled = false;
    const dustData = [];
    for (let i = 0; i < DUST_N; i++) {
      dustData.push({
        x: .26 + (seed(i * 13) - .5) * 3.2,
        y: .35 + seed(i * 17) * 2.5,
        z: -2.45 + (seed(i * 19) - .5) * 2.6,
        ph: seed(i * 23) * 6.28
      });
    }
    calmGroup.visible = false;

    // -----------------------------------------------------------------------
    // 9. 统一动画状态机（全部由 G.tick 推进，玩家一动可在 1 帧内急刹）
    // -----------------------------------------------------------------------
    const S = {
      hallOpen: 0,
      hallTarget: 0,
      rugTarget: 0,
      rugCur: 0,
      rampIn: 0,
      lampsIn: 0,
      arrowIn: 0,
      doorWiggle: 0,
      doorPushZ: -3.22,
      doorLeafTarget: -.68,
      doorShow: 1,
      doorX: 0,
      doorYaw: 0,
      railTarget: 0,
      railCur: 0,
      // 雪山推进状态
      mtMode: 'hide',    // 'hide' | 'peek' | 'in' | 'hold' | 'out' | 'brake' | 'retreat' | 'far'
      mtU: 0,
      mtDur: 1,
      mtX: -14,
      mtX0: -14,
      mtX1: 0,
      mtPulsePrev: -1,
      mtTilt: 0,
      snowOn: false,
      // 码头推进状态
      pierMode: 'hide',  // 'hide' | 'peek' | 'in' | 'hold' | 'out' | 'brake' | 'retreat' | 'far'
      pierU: 0,
      pierDur: 1,
      pierX: 11,
      pierX0: 11,
      pierX1: 0,
      pierPulsePrev: -1,
      pierTilt: 0,
      // 128 把椅子状态
      chairMode: 'hide', // 'hide' | 'peek_march' | 'march' | 'gather' | 'tourist' | 'brake' | 'flee' | 'far'
      chairT: 0,
      chairMarchX: 5.5,
      flashOn: false,
      flashTimer: 0,
      flashScreen: 0,
      // 阶段 4 挂在身上的道具
      plazaTarget: 0,
      plazaCur: 0,
      rackOn: false,
      rackIn: 0,
      rackDrop: 0,
      pillarOn: false,
      pillarDrop: 0,
      plaqueTarget: 0,
      plaqueCur: 0,
      // 阶段 5-6 安静坐下与傍晚暮色
      calmIn: 0,
      calmTarget: 0,
      calmShiftBack: 0,
      duskMode: 0,       // 0=白天, 1=傍晚暖霞, 2=暮色入夜
      duskVal: 0,
      nightLights: 0,
      // 渐变天空与光照目标
      skyTop: new T3.Color(0xcfd7de),
      skyTopT: new T3.Color(0xcfd7de),
      skyMid: new T3.Color(0xe0ddd5),
      skyMidT: new T3.Color(0xe0ddd5),
      skyHor: new T3.Color(0xd6d3cb),
      skyHorT: new T3.Color(0xd6d3cb),
      skyGlow: new T3.Color(0xffc994),
      skyGlowT: new T3.Color(0xffc994),
      skyGlowAmt: 0,
      skyGlowAmtT: 0,
      hemiCol: new T3.Color(0xffffff),
      hemiColT: new T3.Color(0xffffff),
      hemiGnd: new T3.Color(0xe2dccf),
      hemiGndT: new T3.Color(0xe2dccf),
      sunI: 1.15,
      sunITarget: 1.15,
      hemiI: 1.95,
      hemiITarget: 1.95,
      sunDir: (X.LAMP || new V3(.10, 1, .16).normalize()).clone(),
      sunDirT: (X.LAMP || new V3(.10, 1, .16).normalize()).clone(),
      // 玩家移动检测辅助
      moveHoldT: 0,
      allowBreak: true,
      exitReady: false
    };

    const setMood = (horHex, sunI, hemiI, opt = {}) => {
      S.skyHorT.setHex(horHex);
      S.skyTopT.setHex(opt.top !== undefined ? opt.top : horHex);
      S.skyMidT.setHex(opt.mid !== undefined ? opt.mid : horHex);
      if (opt.glow !== undefined) S.skyGlowT.setHex(opt.glow);
      S.skyGlowAmtT = opt.glowAmt !== undefined ? opt.glowAmt : 0;
      S.hemiColT.setHex(opt.hemiCol !== undefined ? opt.hemiCol : 0xffffff);
      S.hemiGndT.setHex(opt.hemiGnd !== undefined ? opt.hemiGnd : 0xc6beb2);
      S.sunITarget = sunI;
      S.hemiITarget = hemiI;
      if (opt.sunDir) S.sunDirT.copy(opt.sunDir).normalize();
    };

    // 初始刷一次天空穹顶顶点色
    updateSkyDome(S.skyTop, S.skyMid, S.skyHor, S.skyGlow, 0);

    const playHeaveFx = (heavy = true) => {
      if (FX && FX.creak) FX.creak();
      safeNoise(heavy ? 170 : 230, heavy ? .42 : .30, heavy ? .34 : .22, 'lowpass', 75);
      safeTone(heavy ? 76 : 108, .28, .12, 'triangle', heavy ? 52 : 78);
      me.shake = Math.max(me.shake, heavy ? .042 : .026);
    };

    const playShutterFx = () => {
      if (FX && FX.tick) FX.tick();
      safeTone(1750 + R() * 450, .035, .048, 'square', 920);
    };

    const emitSnowKick = (baseX, dirX, burstCount) => {
      for (let k = 0; k < burstCount; k++) {
        const kd = kickData[kickCursor];
        kickCursor = (kickCursor + 1) % KICK_N;
        const wx = baseX + (R() - .5) * 13.5;
        const wz = -10.8 + (R() < .65 ? 2.85 + R() * .6 : -2.6);
        kd.x = wx;
        kd.y = .18 + R() * .45;
        kd.z = wz;
        kd.vx = -dirX * (1.2 + R() * 2.2) + (R() - .5) * 1.4;
        kd.vy = .9 + R() * 1.7;
        kd.vz = .6 + R() * 1.6;
        kd.maxLife = .55 + R() * .55;
        kd.life = kd.maxLife;
        kd.sc = .45 + R() * .75;
      }
    };

    // 碰撞限制
    safeFloor(() => 0);
    safeClamp(p => {
      if (S.hallOpen < .35) {
        p.x = clamp(p.x, -HX + .42, HX - .42);
        const allowThrough = S.exitReady && Math.abs(p.x - S.doorX) < .85;
        const minZ = allowThrough ? S.doorPushZ - 2.6 : Math.max(-14, S.doorPushZ + .55);
        p.z = clamp(p.z, minZ, HZ0 - .45);
      } else {
        const d = Math.hypot(p.x, p.z);
        if (d > 17.5) {
          p.x *= 17.5 / d;
          p.z *= 17.5 / d;
        }
      }
      return null;
    });

    // -----------------------------------------------------------------------
    // 10. 每帧步进（G.tick）：移动检测、按视口自适配道具、渐变天空、粒子与灯光
    // -----------------------------------------------------------------------
    let stepT = 0;
    const tmpSunV = new V3();
    const tmpCloudCol = new T3.Color();
    const tmpHillCol = new T3.Color();
    const tmpShimmerCol = new T3.Color();

    G.tick = dt => {
      if (!isAlive()) {
        cleanup();
        return;
      }
      const d = Math.min(.05, Math.max(0, dt));
      stepT += d;
      E.t = +(G.T - stageT0).toFixed(2);
      E.seg = curSeg;
      if (busy()) lastVoiceEndT = G.T;

      const view = getView();
      const { aspect, tanY, tanX } = view;

      // 键盘 Q/E 辅助转头（不触发“动了”）
      if (me.on && G.key) {
        if (G.key.KeyQ) me.yaw += 1.55 * d;
        if (G.key.KeyE) me.yaw -= 1.55 * d;
      }

      // ---- 随时检测玩家是否真的动了（迈步或跳跃）
      const jumped = safeJump();
      if (S.allowBreak && !moved && me.on) {
        const disp = Math.hypot(me.p.x - P0X, me.p.z - P0Z);
        const spd = Math.hypot(me.v.x, me.v.z);
        const [sx, sy] = safeStick();
        const k = G.key || {};
        const wantMove = !!(k.KeyW || k.KeyS || k.KeyA || k.KeyD || k.ArrowUp || k.ArrowDown || k.ArrowLeft || k.ArrowRight || Math.hypot(sx, sy) > .22);
        if (wantMove || spd > .42) S.moveHoldT += d;
        else S.moveHoldT = Math.max(0, S.moveHoldT - d * 2);

        if (disp > .36 || me.p.y > .22 || jumped || S.moveHoldT > .22) {
          moved = true;
          E.choice = 'moved_' + curSeg;
        }
      }

      // ---- 傍晚 -> 入夜平滑渐进（阶段 5-6）
      const targetDusk = S.duskMode === 2 ? 1 : S.duskMode === 1 ? .36 : 0;
      S.duskVal = lerp(S.duskVal, targetDusk, Math.min(1, d * (S.duskMode === 2 ? .18 : .75)));
      if (S.duskMode === 2 && !moved) {
        // 阶段 6 天色持续从暖晚霞缓缓暗进蓝调夜色
        const dv = ease(clamp((S.duskVal - .34) / .66, 0, 1));
        S.skyTopT.setHex(0x465878).lerp(tmpCloudCol.setHex(0x131c33), dv);
        S.skyMidT.setHex(0xc9836a).lerp(tmpCloudCol.setHex(0x273452), dv);
        S.skyHorT.setHex(0xe8b17e).lerp(tmpCloudCol.setHex(0x56464f), dv);
        S.skyGlowT.setHex(0xffb570).lerp(tmpCloudCol.setHex(0xc47558), dv);
        S.skyGlowAmtT = lerp(.62, .36, dv);
        S.hemiColT.setHex(0xffe1c4).lerp(tmpCloudCol.setHex(0x7c8eb8), dv);
        S.hemiGndT.setHex(0xa8836c).lerp(tmpCloudCol.setHex(0x3a3746), dv);
        S.sunITarget = lerp(.72, .18, dv);
        S.hemiITarget = lerp(1.22, .62, dv);
      }

      // ---- 渐变天空、雾色、光照与云带平滑更新
      const skyRate = Math.min(1, d * 1.45);
      S.skyTop.lerp(S.skyTopT, skyRate);
      S.skyMid.lerp(S.skyMidT, skyRate);
      S.skyHor.lerp(S.skyHorT, skyRate);
      S.skyGlow.lerp(S.skyGlowT, skyRate);
      S.skyGlowAmt = lerp(S.skyGlowAmt, S.skyGlowAmtT, skyRate);
      S.hemiCol.lerp(S.hemiColT, skyRate);
      S.hemiGnd.lerp(S.hemiGndT, skyRate);
      S.sunI = lerp(S.sunI, S.sunITarget, Math.min(1, d * 1.6));
      S.hemiI = lerp(S.hemiI, S.hemiITarget, Math.min(1, d * 1.6));
      S.sunDir.lerp(S.sunDirT, Math.min(1, d * 1.2)).normalize();

      skyDome.position.set(me.p.x, 0, me.p.z);
      updateSkyDome(S.skyTop, S.skyMid, S.skyHor, S.skyGlow, S.skyGlowAmt);
      safeSky(S.skyHor.getHex(), 32, 148);
      safeHemi(S.hemiI, S.hemiGnd, S.hemiCol);
      tmpSunV.copy(S.sunDir);
      safeSun(tmpSunV, S.sunI);

      // 远景丘陵环与漂浮云带仅在走廊推开后显示，并随天色染色
      const openAir = S.hallOpen > .12;
      hillRing.visible = openAir;
      cloudIM.visible = openAir;
      if (openAir) {
        tmpHillCol.copy(S.skyMid).lerp(S.skyHor, .48).multiplyScalar(lerp(.78, .48, S.duskVal));
        matFarHills.color.copy(tmpHillCol);
        tmpCloudCol.copy(S.skyHor).lerp(S.skyGlow, S.skyGlowAmt * .55).lerp(tmpShimmerCol.setHex(0xffffff), .35 * (1 - S.duskVal));
        matCloud.color.copy(tmpCloudCol);
        matCloud.opacity = lerp(.44, .22, S.duskVal);
        for (let i = 0; i < CLOUD_N; i++) {
          const cl = cloudData[i];
          const a = cl.ang + stepT * cl.spd;
          dummy.position.set(me.p.x + Math.sin(a) * cl.rad, cl.y, me.p.z - Math.cos(a) * cl.rad);
          dummy.rotation.set(0, -a, 0);
          dummy.scale.set(cl.sx, cl.sy, cl.sz);
          dummy.updateMatrix();
          cloudIM.setMatrixAt(i, dummy.matrix);
        }
        cloudIM.instanceMatrix.needsUpdate = true;
      }

      // 傍晚星点渐显
      const starOp = clamp((S.duskVal - .42) / .52, 0, .88);
      starPoints.visible = starOp > .01;
      if (starPoints.visible) {
        starPoints.position.set(me.p.x, 0, me.p.z);
        starMat.opacity = starOp * (.85 + .15 * Math.sin(stepT * 2.1));
      }

      // ---- 走廊墙壁退场与阶段 1 小道具
      S.hallOpen = lerp(S.hallOpen, S.hallTarget, Math.min(1, d * 1.65));
      if (S.hallOpen > .002) {
        const eo = ease(S.hallOpen);
        wallLeft.position.x = -eo * 28;
        wallRight.position.x = eo * 28;
        wallBack.position.z = eo * 28;
        ceilGroup.position.y = eo * 22;
        signBoard.position.x = 2.35 + eo * 18;
        skidGroup.visible = eo < .5;
        hallGroup.visible = eo < .98;
      }

      // 红门移动、半开/关门与焦急晃动
      mainDoorGroup.visible = S.doorShow > .01;
      mainDoorGroup.position.x = lerp(mainDoorGroup.position.x, S.doorX, Math.min(1, d * 2.6));
      mainDoorGroup.position.z = lerp(mainDoorGroup.position.z, S.doorPushZ, Math.min(1, d * 2.8));
      mainDoorGroup.rotation.y += angDiff(S.doorYaw, mainDoorGroup.rotation.y) * Math.min(1, d * 4.5);
      mainDoor.leaf.rotation.y = lerp(mainDoor.leaf.rotation.y, S.doorLeafTarget, Math.min(1, d * 4.5));
      if (S.doorWiggle > 0 && !moved) {
        mainDoorGroup.rotation.z = Math.sin(stepT * 11) * .036 * S.doorWiggle;
        mainDoorGroup.position.y = Math.abs(Math.sin(stepT * 11)) * .032 * S.doorWiggle;
      } else {
        mainDoorGroup.rotation.z = lerp(mainDoorGroup.rotation.z, 0, Math.min(1, d * 8));
        mainDoorGroup.position.y = lerp(mainDoorGroup.position.y, 0, Math.min(1, d * 8));
      }

      // 红地毯与卷筒展开（发生在 2–3 米正前方）
      S.rugCur = lerp(S.rugCur, S.rugTarget, Math.min(1, d * 2.1));
      const rugVis = S.rugCur > .01 && S.hallOpen < .7;
      redRug.visible = rugVis;
      redRug.scale.z = Math.max(.001, S.rugCur);
      rugRoll.visible = rugVis && S.rugCur < .96;
      if (rugRoll.visible) {
        rugRoll.position.z = -3.04 + rugLen * S.rugCur;
        const rScale = Math.max(.22, 1 - S.rugCur * .72);
        rugRoll.scale.set(1, rScale, rScale);
        rugCyl.rotation.x = S.rugCur * 14;
      }

      // 小木坡道、暖灯（按屏幕宽往里收）、垂箭头
      if (S.rampIn > 0) {
        stepRamp.visible = S.hallOpen < .7;
        stepRamp.position.x = lerp(stepRamp.position.x, 0, Math.min(1, d * 4.2));
      }
      if (S.lampsIn > 0) {
        const lampTargetX = clamp(2.84 * tanX - .14, .78, 1.26);
        for (let i = 0; i < 2; i++) {
          const s = i === 0 ? -1 : 1;
          floorLamps[i].visible = S.hallOpen < .7;
          floorLamps[i].position.x = lerp(floorLamps[i].position.x, s * lampTargetX, Math.min(1, d * 3.2));
        }
      }
      if (S.arrowIn > 0) {
        arrowSign.visible = S.hallOpen < .7;
        arrowSign.position.y = lerp(arrowSign.position.y, 2.74, Math.min(1, d * 3.6));
        arrowSign.rotation.z = Math.sin(stepT * 3.2) * .065;
      }

      // 木滑轨升降
      S.railCur = lerp(S.railCur, S.railTarget, Math.min(1, d * 2.5));
      railGroup.visible = S.railCur > .02;
      railGroup.position.y = lerp(-.28, 0, ease(S.railCur));

      // ---- 阶段 2：呼哧呼哧推雪山（含提前露头、地面影与扬雪）
      let mtMovingDx = 0;
      if (S.mtMode === 'peek') {
        // sy5 期间从左侧先把山肩与松树推入画面左沿，消除空铁轨
        mtGroup.visible = true;
        const prevX = S.mtX;
        const peekTarget = -Math.min(10.8 * tanX + 5.8, 10.6);
        S.mtX = lerp(S.mtX, peekTarget, Math.min(1, d * 1.4));
        mtMovingDx = S.mtX - prevX;
        mtGroup.position.set(S.mtX, Math.abs(Math.sin(S.mtX * 1.4)) * .035, -10.8);
        mtGroup.scale.setScalar(1);
        mtGroup.rotation.z = lerp(mtGroup.rotation.z, -.018, Math.min(1, d * 5));
        for (const w of mtWheels) w.rotation.z -= mtMovingDx / .54;
      } else if (S.mtMode === 'in' || S.mtMode === 'out') {
        mtGroup.visible = true;
        S.mtU = Math.min(1, S.mtU + d / S.mtDur);
        const pulses = 4;
        const pIdx = Math.min(pulses - 1, Math.floor(S.mtU * pulses));
        if (pIdx !== S.mtPulsePrev && S.mtU < .98) {
          S.mtPulsePrev = pIdx;
          playHeaveFx(true);
          emitSnowKick(S.mtX, Math.sign(S.mtX1 - S.mtX0) || 1, 9);
        }
        const h = heaveCurve(S.mtU, pulses);
        const prevX = S.mtX;
        S.mtX = lerp(S.mtX0, S.mtX1, h);
        mtMovingDx = S.mtX - prevX;
        const fInPulse = (S.mtU * pulses) % 1;
        const pushBurst = fInPulse < .62 ? Math.sin(fInPulse / .62 * Math.PI) : 0;
        S.mtTilt = lerp(S.mtTilt, -Math.sign(S.mtX1 - S.mtX0) * (.045 * pushBurst), Math.min(1, d * 10));
        mtGroup.position.set(S.mtX, Math.abs(Math.sin(S.mtX * 1.4)) * .06, -10.8);
        mtGroup.scale.setScalar(1);
        mtGroup.rotation.z = S.mtTilt;
        for (const w of mtWheels) w.rotation.z -= mtMovingDx / .54;
        // 推走过半时，提前让码头从右侧探头入画，保证不断档
        if (S.mtMode === 'out' && S.mtU > .42 && S.pierMode === 'hide' && !moved) {
          S.pierMode = 'peek';
          S.pierX = Math.max(9.6, 8.4 * tanX + 6.4);
          pierGroup.position.set(S.pierX, 0, -8.4);
          pierGroup.scale.setScalar(1);
        }
        if (S.mtU >= 1) {
          S.mtMode = S.mtMode === 'in' ? 'hold' : 'far';
          mtGroup.rotation.z = 0;
        }
      } else if (S.mtMode === 'hold') {
        mtGroup.visible = true;
        mtGroup.rotation.z = lerp(mtGroup.rotation.z, Math.sin(stepT * 2.2) * .008, Math.min(1, d * 4));
      } else if (S.mtMode === 'brake') {
        mtGroup.visible = true;
        S.mtTilt = lerp(S.mtTilt, 0, Math.min(1, d * 5));
        mtGroup.rotation.z = S.mtTilt;
      } else if (S.mtMode === 'retreat') {
        mtGroup.visible = true;
        S.mtX = lerp(S.mtX, -32, Math.min(1, d * 1.8));
        mtGroup.position.x = S.mtX;
        mtGroup.rotation.z = lerp(mtGroup.rotation.z, .03, Math.min(1, d * 4));
        for (const w of mtWheels) w.rotation.z += d * 3.5;
        if (S.mtX < -30) mtGroup.visible = false;
      } else if (S.mtMode === 'far') {
        // 停在正前偏右远处地平线（按视口宽收进手机画面，傍晚亮起山间小灯）
        mtGroup.visible = true;
        const farMtX = Math.min(37 * tanX * .48, 13.5);
        mtGroup.position.x = lerp(mtGroup.position.x, farMtX, Math.min(1, d * .9));
        mtGroup.position.z = lerp(mtGroup.position.z, -37, Math.min(1, d * .9));
        mtGroup.scale.setScalar(lerp(mtGroup.scale.x, .80, Math.min(1, d * 1.1)));
        mtGroup.rotation.z = lerp(mtGroup.rotation.z, 0, Math.min(1, d * 4));
      }

      // 持续轮底扬雪粒子推进
      if (Math.abs(mtMovingDx) > .018 && mtGroup.visible && S.mtMode !== 'far') {
        emitSnowKick(S.mtX, Math.sign(mtMovingDx), 2);
      }
      let anyKick = false;
      for (let i = 0; i < KICK_N; i++) {
        const kd = kickData[i];
        if (kd.life > 0) {
          anyKick = true;
          kd.life = Math.max(0, kd.life - d);
          kd.x += kd.vx * d;
          kd.y += kd.vy * d;
          kd.z += kd.vz * d;
          kd.vy -= 2.4 * d;
          if (kd.y < .08) { kd.y = .08; kd.vy = 0; }
          const kNorm = kd.life / kd.maxLife;
          const sc = kd.sc * (.45 + (1 - kNorm) * 1.15) * clamp(kNorm * 3, 0, 1);
          dummy.position.set(kd.x, kd.y, kd.z);
          dummy.rotation.set(0, me.yaw, 0);
          dummy.scale.setScalar(Math.max(.001, sc));
          dummy.updateMatrix();
          snowKickIM.setMatrixAt(i, dummy.matrix);
        } else {
          dummy.position.set(0, -40, 0);
          dummy.scale.setScalar(.001);
          dummy.updateMatrix();
          snowKickIM.setMatrixAt(i, dummy.matrix);
        }
      }
      snowKickIM.visible = anyKick;
      if (anyKick) snowKickIM.instanceMatrix.needsUpdate = true;

      // 飘雪粒子
      snowIM.visible = S.snowOn;
      if (S.snowOn) {
        for (let i = 0; i < SNOW_N; i++) {
          const sn = snowData[i];
          sn.y -= sn.vy * d;
          if (sn.y < .08) sn.y = 7.4;
          dummy.position.set(sn.x + Math.sin(stepT * 1.2 + sn.ph) * .45, sn.y, sn.z);
          dummy.rotation.set(stepT + sn.ph, stepT * .7, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          snowIM.setMatrixAt(i, dummy.matrix);
        }
        snowIM.instanceMatrix.needsUpdate = true;
      }

      // ---- 阶段 3：老船长码头滑过来又推走（带水光与提前露头）
      if (S.pierMode === 'peek') {
        pierGroup.visible = true;
        const prevX = S.pierX;
        const peekTarget = Math.min(8.4 * tanX + 3.8, 7.6);
        S.pierX = lerp(S.pierX, peekTarget, Math.min(1, d * 1.35));
        const dx = S.pierX - prevX;
        pierGroup.position.set(S.pierX, Math.abs(Math.sin(S.pierX * 1.6)) * .03, -8.4);
        pierGroup.scale.setScalar(1);
        for (const w of pierWheels) w.rotation.z -= dx / .36;
      } else if (S.pierMode === 'in' || S.pierMode === 'out') {
        pierGroup.visible = true;
        S.pierU = Math.min(1, S.pierU + d / S.pierDur);
        const pulses = 3;
        const pIdx = Math.min(pulses - 1, Math.floor(S.pierU * pulses));
        if (pIdx !== S.pierPulsePrev && S.pierU < .98) {
          S.pierPulsePrev = pIdx;
          playHeaveFx(false);
        }
        const h = heaveCurve(S.pierU, pulses);
        const prevX = S.pierX;
        S.pierX = lerp(S.pierX0, S.pierX1, h);
        const dx = S.pierX - prevX;
        pierGroup.position.set(S.pierX, Math.abs(Math.sin(S.pierX * 1.6)) * .04, -8.4);
        pierGroup.scale.setScalar(1);
        pierGroup.rotation.z = lerp(pierGroup.rotation.z, -Math.sign(S.pierX1 - S.pierX0) * .03, Math.min(1, d * 6));
        for (const w of pierWheels) w.rotation.z -= dx / .36;
        // 码头往左推走过半时，百把椅子先头部队从右侧踏步露头，不断档
        if (S.pierMode === 'out' && S.pierU > .42 && S.chairMode === 'hide' && !moved) {
          S.chairMode = 'peek_march';
          S.chairT = 0;
          S.chairMarchX = Math.max(3.6, 4.2 * tanX + 2.4);
        }
        if (S.pierU >= 1) S.pierMode = S.pierMode === 'in' ? 'hold' : 'far';
      } else if (S.pierMode === 'hold' || S.pierMode === 'brake') {
        pierGroup.visible = true;
        pierGroup.rotation.z = lerp(pierGroup.rotation.z, 0, Math.min(1, d * 6));
      } else if (S.pierMode === 'retreat') {
        pierGroup.visible = true;
        S.pierX = lerp(S.pierX, 30, Math.min(1, d * 2.1));
        pierGroup.position.x = S.pierX;
        if (S.pierX > 28) pierGroup.visible = false;
      } else if (S.pierMode === 'far') {
        // 停在正前偏左远处地平线（按视口宽收进手机画面，灯塔在左中亮起暖灯）
        pierGroup.visible = true;
        const farPierX = -Math.min(29 * tanX * .45, 10.5);
        pierGroup.position.x = lerp(pierGroup.position.x, farPierX, Math.min(1, d * .95));
        pierGroup.position.z = lerp(pierGroup.position.z, -29, Math.min(1, d * .95));
        pierGroup.scale.setScalar(lerp(pierGroup.scale.x, .78, Math.min(1, d * 1.1)));
        pierGroup.rotation.z = lerp(pierGroup.rotation.z, 0, Math.min(1, d * 4));
      }

      // 远处雪山、码头、灯塔在阶段 5-6 亮起小灯
      const nightTarget = (S.duskMode >= 1 && !moved) ? clamp((S.duskVal - .12) / .55, 0, 1) : 0;
      S.nightLights = lerp(S.nightLights, nightTarget, Math.min(1, d * 1.8));
      const nlOn = S.nightLights > .02;
      mtNightLights.visible = nlOn;
      pierNightLights.visible = nlOn;
      matEveningHalo.opacity = S.nightLights * (.72 + .18 * Math.sin(stepT * 2.8));
      matBeam.opacity = S.nightLights * .24;
      lhHalo.visible = nlOn || pierGroup.visible;

      if (pierGroup.visible) {
        waveBoardA.position.y = .62 + Math.sin(stepT * 2.8) * .12;
        waveBoardB.position.y = .48 + Math.cos(stepT * 2.4) * .10;
        boatGroup.rotation.z = Math.sin(stepT * 2.3) * .09;
        const blink = .62 + .38 * Math.sin(stepT * 3.1);
        lhGlowMat.color.setRGB(1 * blink + .35, .86 * blink + .2, .52 * blink + .1);
        lhBeamPivot.rotation.y = stepT * .72;
        const dropPhase = (stepT * .9) % 1;
        dropMesh.position.y = lerp(.96, .52, dropPhase * dropPhase);
        if (S.pierMode === 'hold') {
          catGroup.rotation.y = Math.sin(stepT * 1.6) * .25;
        }
        // 水面闪烁水光
        tmpShimmerCol.setHex(0xeefaff).lerp(tmpCloudCol.setHex(0xffd28e), S.duskVal * .85);
        matShimmer.color.copy(tmpShimmerCol);
        matShimmer.opacity = lerp(.76, .58, S.duskVal);
        for (let i = 0; i < SHIMMER_N; i++) {
          const sh = shimmerData[i];
          const tw = .5 + .5 * Math.sin(stepT * sh.spd + sh.ph);
          const sx = sh.baseSx * (.35 + tw * .95);
          dummy.position.set(sh.x + Math.sin(stepT * .9 + sh.ph) * .18, .062, sh.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(sx, 1, .6 + tw * .7);
          dummy.updateMatrix();
          shimmerIM.setMatrixAt(i, dummy.matrix);
        }
        shimmerIM.instanceMatrix.needsUpdate = true;
      }

      // ---- 阶段 3 / 4 / 5：128 把椅子 InstancedMesh 状态机
      const chairsVisible = S.chairMode !== 'hide';
      seatIM.visible = backIM.visible = legIM.visible = chairsVisible;
      hatIM.visible = camIM.visible = S.chairMode === 'tourist' || S.chairMode === 'brake';

      if (S.chairMode === 'peek_march' || S.chairMode === 'march') {
        S.chairT += d;
        const marchSpd = S.chairMode === 'peek_march' ? 1.55 : 3.6;
        S.chairMarchX -= d * marchSpd;
        for (let i = 0; i < CHAIR_N; i++) {
          const c = chairs[i];
          c.x = S.chairMarchX + c.col * 1.15;
          c.z = -3.7 - c.row * 1.75;
          c.y = Math.abs(Math.sin(S.chairT * 8.5 + c.col * .7 + c.row)) * .09;
          const nearWright = clamp(1 - Math.abs(c.x) / 2.6, 0, 1);
          c.yaw = lerp(-Math.PI / 2, 0, ease(nearWright));
          c.bow = ease(nearWright) * .42;
        }
        syncChairs(false, 1);
      } else if (S.chairMode === 'gather') {
        // 阶段 4 前半段：椅子停下脚步在稍远处围拢观望，过渡到围观拍照
        S.chairT += d;
        for (let i = 0; i < CHAIR_N; i++) {
          const c = chairs[i];
          c.x = lerp(c.x, c.gx, Math.min(1, d * 1.4));
          c.z = lerp(c.z, c.gz, Math.min(1, d * 1.4));
          c.yaw += angDiff(c.gyaw, c.yaw) * Math.min(1, d * 3.0);
          c.bow = lerp(c.bow, 0, Math.min(1, d * 4));
          c.y = Math.abs(Math.sin(S.chairT * 3.2 + c.hopPh)) * .03;
        }
        syncChairs(false, 1);
      } else if (S.chairMode === 'tourist') {
        S.chairT += d;
        for (let i = 0; i < CHAIR_N; i++) {
          const c = chairs[i];
          c.x = lerp(c.x, c.tx, Math.min(1, d * 2.5));
          c.z = lerp(c.z, c.tz, Math.min(1, d * 2.5));
          c.yaw += angDiff(c.tyaw, c.yaw) * Math.min(1, d * 4.5);
          c.bow = lerp(c.bow, -.06, Math.min(1, d * 4));
          const hop = i >= TOURIST_N ? Math.max(0, Math.sin(S.chairT * 3.4 + c.hopPh) - .68) * .45 : Math.sin(S.chairT * 2.1 + c.hopPh) * .02;
          c.y = Math.max(0, hop);
        }
        syncChairs(true, 1);
      } else if (S.chairMode === 'brake') {
        for (let i = 0; i < CHAIR_N; i++) {
          const c = chairs[i];
          c.y = lerp(c.y, 0, Math.min(1, d * 10));
          c.bow = lerp(c.bow, 0, Math.min(1, d * 10));
          const lookA = Math.atan2(me.p.x - c.x, me.p.z - c.z);
          c.yaw += angDiff(lookA, c.yaw) * Math.min(1, d * 9);
        }
        syncChairs(S.plazaCur > .1, 1);
      } else if (S.chairMode === 'flee') {
        for (let i = 0; i < CHAIR_N; i++) {
          const c = chairs[i];
          c.x = lerp(c.x, c.fx * 1.45, Math.min(1, d * 1.6));
          c.z = lerp(c.z, c.fz * 1.45, Math.min(1, d * 1.6));
          c.yaw += angDiff(c.fyaw + Math.PI, c.yaw) * Math.min(1, d * 4);
          c.y = Math.abs(Math.sin(stepT * 9 + c.hopPh)) * .07;
          c.bow = 0;
        }
        syncChairs(false, 1);
      } else if (S.chairMode === 'far') {
        for (let i = 0; i < CHAIR_N; i++) {
          const c = chairs[i];
          c.x = lerp(c.x, c.fx, Math.min(1, d * 1.5));
          c.z = lerp(c.z, c.fz, Math.min(1, d * 1.5));
          c.yaw += angDiff(c.fyaw, c.yaw) * Math.min(1, d * 2.5);
          c.y = lerp(c.y, 0, Math.min(1, d * 5));
          c.bow = lerp(c.bow, 0, Math.min(1, d * 5));
        }
        syncChairs(false, 1);
      }

      // 游客拍照明显闪光（优先在当前可见前排椅子上爆发 + 强星芒 + 瞬时冷白补光 + 柔和屏幕闪白）
      if (S.flashOn && !moved) {
        S.flashTimer -= d;
        if (S.flashTimer <= 0) {
          S.flashTimer = .18 + R() * .34;
          const slot = flashes.find(f => f.life <= 0) || flashes[0];
          const maxVisibleAng = Math.atan(tanX) * .92;
          const visibleIndices = [];
          for (let i = 0; i < TOURIST_N; i++) {
            if (Math.abs(chairs[i].tang) <= Math.max(.26, maxVisibleAng)) visibleIndices.push(i);
          }
          const ci = (visibleIndices.length && R() < .82)
            ? visibleIndices[Math.floor(R() * visibleIndices.length)]
            : Math.floor(R() * TOURIST_N);
          const ch = chairs[ci];
          slot.chairIdx = ci;
          slot.maxLife = .24;
          slot.life = slot.maxLife;
          slot.o.position.set(ch.x, .86, ch.z + .24);
          slot.o.lookAt(me.p.x, me.p.y + me.eye, me.p.z);
          // 同步触发强闪光点光源与轻屏幕闪光
          flashLight.position.set(ch.x * .55, 1.85, Math.max(-3.6, ch.z * .75));
          flashLight.intensity = 7.5;
          S.flashScreen = Math.max(S.flashScreen, .26);
          playShutterFx();
        }
      }
      flashLight.intensity = Math.max(0, flashLight.intensity - d * 36);
      S.flashScreen = Math.max(0, S.flashScreen - d * 1.55);
      screenFlashPlane.visible = S.flashScreen > .005;
      if (screenFlashPlane.visible && X && X.cam) {
        matScreenFlash.opacity = S.flashScreen;
        screenFlashPlane.position.copy(X.cam.position);
        screenFlashPlane.quaternion.copy(X.cam.quaternion);
        screenFlashPlane.translateZ(-.35);
      }
      for (const fl of flashes) {
        if (fl.life > 0) {
          fl.life = Math.max(0, fl.life - d);
          const u = fl.life / fl.maxLife;
          fl.m.opacity = Math.pow(u, .65);
          fl.o.scale.setScalar(.85 + (1 - u) * 1.15);
          fl.o.lookAt(me.p.x, me.p.y + me.eye, me.p.z);
        } else {
          fl.m.opacity = 0;
        }
      }

      // ---- 阶段 4 广场、按 aspect 自适配的衣帽架、四块路牌、石柱头与铭牌
      S.plazaCur = lerp(S.plazaCur, S.plazaTarget, Math.min(1, d * 2.4));
      plazaGroup.visible = S.plazaCur > .01;
      plazaGroup.position.y = lerp(-1.1, 0, ease(S.plazaCur));

      S.plaqueCur = lerp(S.plaqueCur, S.plaqueTarget, Math.min(1, d * 3.0));
      plaqueGroup.visible = S.plaqueCur > .01;
      plaqueGroup.position.y = lerp(-.95, 0, ease(S.plaqueCur));

      rackGroup.visible = S.rackOn;
      if (S.rackOn) {
        S.rackIn = Math.min(1, S.rackIn + d * 2.6);
        const er = ease(S.rackIn);
        const leftX = -Math.min(.92 * tanX * .82, .68);
        const rightX = Math.min(.94 * tanX * .82, .68);
        const hatYTop = 1.62 + .64 * tanY; // 画面上沿在 z=-0.64 处的高度 (~2.05)
        const hatRestY = hatYTop - .07;    // 帽檐稳稳从画面上沿压下来一点 (~1.98)
        hatGroup.scale.set(clamp(tanX * 1.15, .62, 1.15), 1, 1);

        if (S.rackDrop > 0) {
          S.rackDrop = Math.min(1, S.rackDrop + d * 2.8);
          const e = ease(S.rackDrop);
          rackLeft.position.set(leftX, lerp(1.66, .22, e), -.92);
          rackLeft.rotation.z = e * 1.1;
          rackRight.position.set(rightX, lerp(1.66, .20, e), -.94);
          rackRight.rotation.z = -e * 1.2;
          hatGroup.position.set(0, lerp(hatRestY, .16, e), lerp(-.64, -1.65, e));
          hatGroup.rotation.x = lerp(.15, .85, e);
        } else {
          // 登场时围巾与雨伞从左右滑入，帽檐从正上沿压下来
          rackLeft.position.set(lerp(leftX - .45, leftX, er), 1.66, -.92);
          rackLeft.rotation.z = Math.sin(stepT * 2.1) * .045;
          rackRight.position.set(lerp(rightX + .45, rightX, er), 1.66, -.94);
          rackRight.rotation.z = Math.cos(stepT * 1.9) * .045;
          hatGroup.position.set(0, lerp(hatRestY + .42, hatRestY, er), -.64);
          hatGroup.rotation.x = .15 + Math.sin(stepT * 1.6) * .012;
        }
      }

      pillarGroup.visible = S.pillarOn;
      if (S.pillarOn) {
        const spX = Math.min(2.15 * tanX * .86, 1.32);
        spLeft.position.set(-spX, 0, -2.15);
        spRight.position.set(spX, 0, -2.15);
        capGroup.position.y = 1.62 + 1.25 * tanY - .06; // 石柱头底沿稳稳贴近屏幕最上沿
        if (S.pillarDrop > 0) {
          S.pillarDrop = Math.min(1, S.pillarDrop + d * 2.2);
          pillarGroup.position.y = lerp(0, 4.5, ease(S.pillarDrop));
        } else {
          pillarGroup.position.y = lerp(pillarGroup.position.y, 0, Math.min(1, d * 3.2));
        }
      }

      // ---- 阶段 5 & 6：正前方偏右 2 米左右的旧木椅、矮凳、热茶壶与暖色吊灯
      S.calmIn = lerp(S.calmIn, S.calmTarget, Math.min(1, d * 1.2));
      calmGroup.visible = S.calmIn > .01;
      if (calmGroup.visible) {
        const ec = ease(S.calmIn);
        const shift = ease(S.calmShiftBack);
        const calmWide = clamp(aspect / .5, 1, 1.42);
        // 手机上椅中心在 +0.54 (全宽 0.29..0.79 < hw 0.88)，矮凳在 +0.02，吊灯在 +0.28，完整可见
        const chairTx = lerp(.54, .78, (calmWide - 1) / .42) + shift * .65;
        const chairTz = lerp(-2.62, -2.52, (calmWide - 1) / .42) - shift * .45;
        const teaTx = lerp(.02, .10, (calmWide - 1) / .42);
        const teaTz = -2.35;
        const lampTx = (chairTx + teaTx) * .5;
        const lampTz = -2.46;

        narChair.position.set(lerp(3.2, chairTx, ec), 0, lerp(-2.7, chairTz, ec));
        teaGroup.position.set(lerp(2.6, teaTx, ec), 0, lerp(-2.5, teaTz, ec));
        lampGroup.position.set(lampTx, lerp(5.4, 2.28, ec), lampTz);
        warmPool.position.set(lampTx, .022, lampTz);
        warmLight.intensity = lerp(3.4, 4.6, S.duskVal) * ec;
        matWarmPool.opacity = lerp(.52, .74, S.duskVal) * ec;
        mainLampHalo.lookAt(me.p.x, me.p.y + me.eye, me.p.z);

        // 蒸汽袅袅上升（面向相机，清晰轻柔）
        for (const st of steams) {
          const u = ((stepT * .38 + st.ph) % 1);
          st.o.position.set(.15 + Math.sin(u * 5.2 + st.ph * 6.28) * .055, .68 + u * .78, -.02 + Math.cos(u * 4 + st.ph * 6.28) * .035);
          st.o.scale.setScalar(.55 + u * 1.15);
          st.m.opacity = Math.sin(u * Math.PI) * .54 * ec;
          st.o.lookAt(me.p.x, me.p.y + me.eye, me.p.z);
        }
        // 灯下柔和浮尘
        for (let i = 0; i < DUST_N; i++) {
          const dd = dustData[i];
          dd.y += .042 * d;
          if (dd.y > 2.95) dd.y = .32;
          dummy.position.set(dd.x + Math.sin(stepT * .5 + dd.ph) * .15, dd.y, dd.z + Math.cos(stepT * .4 + dd.ph) * .15);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(ec);
          dummy.updateMatrix();
          dustIM.setMatrixAt(i, dummy.matrix);
        }
        dustIM.instanceMatrix.needsUpdate = true;
      }
    };

    // -----------------------------------------------------------------------
    // 11. 可随时 1 帧中断的旁白播报与等待工具
    // -----------------------------------------------------------------------
    function* speakStill(id, afterSec = 1.5) {
      if (!isAlive() || moved) return false;
      while (isAlive() && !moved && busy()) yield 0;
      if (!isAlive() || moved) return false;
      const tStart = G.T;
      run(say(id, 0));
      while (isAlive() && !moved && !busy() && G.T - tStart < .35) yield 0;
      while (isAlive() && !moved && busy()) {
        lastVoiceEndT = G.T;
        yield 0;
      }
      lastVoiceEndT = G.T;
      if (!isAlive() || moved) return false;
      if (afterSec > 0) {
        const t0 = G.T;
        while (isAlive() && !moved && G.T - t0 < afterSec) yield 0;
      }
      return isAlive() && !moved;
    }

    function* waitStill(sec) {
      const t0 = G.T;
      while (isAlive() && !moved && G.T - t0 < sec) yield 0;
      return isAlive() && !moved;
    }

    function* speakAlways(id, afterSec = .8) {
      if (!isAlive()) return;
      while (isAlive() && busy()) yield 0;
      if (!isAlive()) return;
      const tStart = G.T;
      run(say(id, 0));
      while (isAlive() && !busy() && G.T - tStart < .35) yield 0;
      while (isAlive() && busy()) {
        lastVoiceEndT = G.T;
        yield 0;
      }
      lastVoiceEndT = G.T;
      if (afterSec > 0) {
        const t0 = G.T;
        while (isAlive() && G.T - t0 < afterSec) yield 0;
      }
    }

    // -----------------------------------------------------------------------
    // 12. 任意阶段“动了”的统一接管：先愣住 -> 对应阶段尴尬收场 -> 红门体面收尾
    // -----------------------------------------------------------------------
    function* breakOut(segAtBreak) {
      S.allowBreak = false;
      hush();
      if (FX && FX.bump) FX.bump();
      me.shake = Math.max(me.shake, .06);
      S.doorWiggle = 0;
      S.flashOn = false;
      S.snowOn = false;

      if (segAtBreak === 2) {
        if (S.mtMode === 'peek' || S.mtMode === 'in' || S.mtMode === 'out' || S.mtMode === 'hold') {
          S.mtMode = 'brake';
          S.mtTilt = .10;
        }
        if (S.pierMode === 'peek') S.pierMode = 'brake';
      }
      if (segAtBreak === 3) {
        if (S.pierMode === 'peek' || S.pierMode === 'in' || S.pierMode === 'out' || S.pierMode === 'hold') S.pierMode = 'brake';
        if (S.chairMode === 'peek_march' || S.chairMode === 'march') S.chairMode = 'brake';
      }
      if (segAtBreak === 4) {
        S.chairMode = 'brake';
        if (S.rackOn) S.rackDrop = .02;
        if (S.pillarOn) S.pillarDrop = .02;
        S.plaqueTarget = 0;
        if (FX && FX.slam) FX.slam(.35);
      }
      if (segAtBreak >= 5) {
        S.calmShiftBack = 1;
        S.duskMode = 0;
      }

      const freezeT = G.T;
      while (isAlive() && G.T - freezeT < .85) yield 0;
      if (!isAlive()) return;

      const reactId = segAtBreak === 1 ? 'sy19'
        : segAtBreak === 2 ? 'sy20'
          : segAtBreak === 3 ? 'sy21'
            : segAtBreak === 4 ? 'sy22'
              : 'sy23';

      if (segAtBreak === 1) {
        S.doorShow = 1;
        S.doorX = 0;
        S.doorPushZ = -3.4;
        S.doorLeafTarget = -1.78;
      } else if (segAtBreak === 2) {
        S.mtMode = 'retreat';
        if (S.pierMode === 'brake') S.pierMode = 'retreat';
        S.railTarget = 0;
        setMood(0xd6d3cb, 1.15, 1.95, { top: 0x9ab4c8, mid: 0xc8d4db, hemiGnd: 0xd6cfc3 });
      } else if (segAtBreak === 3) {
        S.pierMode = 'retreat';
        if (S.chairMode === 'brake') S.chairMode = 'flee';
        S.railTarget = 0;
        setMood(0xd6d3cb, 1.15, 1.95, { top: 0x9ab4c8, mid: 0xc8d4db, hemiGnd: 0xd6cfc3 });
      } else if (segAtBreak === 4) {
        S.chairMode = 'flee';
        S.plazaTarget = 0;
        setMood(0xd6d3cb, 1.15, 1.95, { top: 0x9ab4c8, mid: 0xc8d4db, hemiGnd: 0xd6cfc3 });
      } else {
        setMood(0xe8e2d8, 1.1, 1.8, { top: 0xb0c2cf, mid: 0xd9d8d2, hemiGnd: 0xd8cfc2 });
      }

      yield* speakAlways(reactId, 1.1);
      if (!isAlive()) return;

      const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
      let tx = clamp(me.p.x + fx * 3.6, -12, 12);
      let tz = clamp(me.p.z + fz * 3.6, -12, 12);
      if (S.hallOpen < .35) {
        tx = 0;
        tz = Math.min(-3.0, me.p.z - 2.8);
      }
      S.doorShow = 1;
      S.doorX = tx;
      S.doorPushZ = tz;
      S.doorYaw = Math.atan2(me.p.x - tx, me.p.z - tz);
      S.doorLeafTarget = -1.78;
      S.exitReady = true;
      if (FX && FX.creak) FX.creak();

      yield* speakAlways('sy24', .6);
      if (!isAlive()) return;

      const waitEndT = G.T;
      while (isAlive()) {
        const dist = Math.hypot(me.p.x - mainDoorGroup.position.x, me.p.z - mainDoorGroup.position.z);
        if (dist < 1.35) break;
        if (G.T - waitEndT > 5.2) {
          S.doorX = lerp(S.doorX, me.p.x, .08);
          S.doorPushZ = lerp(S.doorPushZ, me.p.z, .08);
        }
        if (G.T - waitEndT > 6.8) break;
        yield 0;
      }
      if (!isAlive()) return;

      me.on = false;
      safeHum(.01);
      yield fade(1, 2.8, '#ffffff');
      cleanup();
      if (typeof home === 'function') yield* home(0);
    }

    // -----------------------------------------------------------------------
    // 13. 主线剧情 6 阶段（戏、编号、台词、时间完全照旧）
    // -----------------------------------------------------------------------
    try {
      const fadeEl = $('#fade');
      if (fadeEl && (+fadeEl.style.opacity || 0) > .05) {
        yield fade(0, .5, '#e8e4da');
      }

      // ================== 阶段 1（seg=1，约 32s）：门在 3.2m 外半开，从体贴到破防 ==================
      curSeg = 1;
      E.seg = 1;
      if (!(yield* waitStill(.5))) { yield* breakOut(1); return; }

      // sy1：体贴，顺便铺红地毯并把半开的红门往前轻挪 17cm 至 3.05m
      S.rugTarget = 1;
      S.doorPushZ = -3.05;
      if (FX && FX.creak) FX.creak();
      if (!(yield* speakStill('sy1', 1.1))) { yield* breakOut(1); return; }

      // sy2：替他找理由，滑出小木坡道、滚来两盏暖灯、垂下手写箭头牌（全在正前方 2–3m 内）
      S.rampIn = 1;
      S.lampsIn = 1;
      S.arrowIn = 1;
      if (FX && FX.pop) FX.pop();
      if (!(yield* speakStill('sy2', 1.2))) { yield* breakOut(1); return; }

      // sy3：着急了，红门开始轻轻晃动吸引注意
      S.doorWiggle = 1;
      safeTone(210, .14, .06, 'triangle', 160);
      if (!(yield* speakStill('sy3', 1.1))) { yield* breakOut(1); return; }

      // sy4：真生气！赌气甩上红门、把门推往后方侧边滑走（保持可见衔接），推开走廊墙壁与吊顶，亮出舞台滑轨
      S.doorWiggle = 0;
      S.doorLeafTarget = 0;
      if (FX && FX.slam) FX.slam(.85);
      me.shake = Math.max(me.shake, .10);
      S.doorPushZ = -10.2;
      S.doorX = 3.2;
      S.doorYaw = -.22;
      S.hallTarget = 1;
      S.railTarget = 1;
      setMood(0xd9e1e6, 1.55, 1.55, {
        top: 0x5c84aa,
        mid: 0x9dbbd0,
        glow: 0xf4ece0,
        glowAmt: .18,
        hemiCol: 0xf2f7fc,
        hemiGnd: 0xb6b2a8,
        sunDir: new V3(-.46, .78, .42)
      });
      if (!(yield* speakStill('sy4', 1.2))) { yield* breakOut(1); return; }

      // ================== 阶段 2（seg=2，约 25s）：呼哧呼哧把雪山推过来又推走 ==================
      curSeg = 2;
      E.seg = 2;
      setMood(0xdce5ea, 1.72, 1.52, {
        top: 0x4f7ba5,
        mid: 0x96b8d0,
        glow: 0xf7f2e8,
        glowAmt: .22,
        hemiCol: 0xf0f7ff,
        hemiGnd: 0xb5bcc2,
        sunDir: new V3(-.50, .74, .44)
      });
      S.snowOn = true;
      // 红门顺势继续滑出右缘，同时雪山立刻从左缘露头，铁轨不留空白
      S.doorX = 11.8;
      S.mtMode = 'peek';
      S.mtX = -Math.max(12.2, 10.8 * getView().tanX + 7.6);
      mtGroup.position.set(S.mtX, 0, -10.8);

      // sy5：宣布不等了，故事自己路过（左缘雪峰与右缘红门交错）
      if (!(yield* speakStill('sy5', 1.0))) { yield* breakOut(2); return; }
      S.doorShow = 0;

      // sy6：从已经露头的位置呼哧呼哧把 11 米高带木轮雪山硬推到莱特正前方
      S.mtMode = 'in';
      S.mtU = 0;
      S.mtDur = 6.6;
      S.mtX0 = S.mtX;
      S.mtX1 = 0;
      S.mtPulsePrev = -1;
      if (!(yield* speakStill('sy6', 1.4))) { yield* breakOut(2); return; }

      // sy7：再把雪山呼哧呼哧往右边推出去（推过一半时码头已在右侧露头衔接）
      S.mtMode = 'out';
      S.mtU = 0;
      S.mtDur = 6.4;
      S.mtX0 = S.mtX;
      S.mtX1 = 15.8;
      S.mtPulsePrev = -1;
      if (!(yield* speakStill('sy7', 1.2))) { yield* breakOut(2); return; }

      // ================== 阶段 3（seg=3，约 26s）：老船长码头滑过来 + 百把哥哥的椅子排队鞠躬 ==================
      curSeg = 3;
      E.seg = 3;
      S.snowOn = false;
      setMood(0xe2e0d4, 1.62, 1.60, {
        top: 0x4a7ea4,
        mid: 0x91bccb,
        glow: 0xf9ebd2,
        glowAmt: .28,
        hemiCol: 0xf7fbff,
        hemiGnd: 0xbcb7aa,
        sunDir: new V3(-.40, .82, .40)
      });

      // sy8：老船长连码头、水光、矮灯塔、锯齿海浪从已露头的右侧滑到正前方
      if (S.pierMode === 'hide') S.pierX = 9.2;
      S.pierMode = 'in';
      S.pierU = 0;
      S.pierDur = 6.0;
      S.pierX0 = S.pierX;
      S.pierX1 = 0;
      S.pierPulsePrev = -1;
      safeNoise(340, 1.8, .12, 'bandpass', 220);
      if (!(yield* speakStill('sy8', 1.3))) { yield* breakOut(3); return; }

      // sy9：旁白拿肩膀顶着灯塔把码头呼哧呼哧往左推走（推过一半时百把椅子先头部队在右侧露头衔接）
      S.pierMode = 'out';
      S.pierU = 0;
      S.pierDur = 5.6;
      S.pierX0 = S.pierX;
      S.pierX1 = -12.6;
      S.pierPulsePrev = -1;
      if (!(yield* speakStill('sy9', 1.2))) { yield* breakOut(3); return; }

      // sy10：128 把哥哥的椅子无缝承接从右侧踏步经过并齐刷刷鞠躬
      if (S.chairMode === 'hide') S.chairMarchX = 4.6;
      S.chairMode = 'march';
      S.chairT = 0;
      if (FX && FX.step) FX.step();
      if (!(yield* speakStill('sy10', 1.4))) { yield* breakOut(3); return; }

      // ================== 阶段 4（seg=4，约 36s）：当衣帽架、路标、柱子，游客椅子围观拍照 ==================
      curSeg = 4;
      E.seg = 4;
      S.railTarget = 0;
      S.plazaTarget = 1;
      S.chairMode = 'gather'; // 椅子停在稍远处好奇围拢，过渡自然不冷场
      setMood(0xe8e0cf, 1.75, 1.68, {
        top: 0x5484b0,
        mid: 0xa2c3d8,
        glow: 0xfff0d4,
        glowAmt: .24,
        hemiCol: 0xfffbf2,
        hemiGnd: 0xc5bca8,
        sunDir: new V3(-.34, .88, .34)
      });

      // sy11：帽檐从画面上沿压下来，围巾与雨伞从左右两边伸进画面
      S.rackOn = true;
      S.rackIn = 0;
      if (FX && FX.pop) FX.pop();
      if (!(yield* speakStill('sy11', 1.1))) { yield* breakOut(4); return; }

      // sy12：画面两边立起四块绿路牌，顶部降下古典石柱头
      S.pillarOn = true;
      pillarGroup.position.y = 3.2;
      if (FX && FX.bump) FX.bump();
      if (!(yield* speakStill('sy12', 1.2))) { yield* breakOut(4); return; }

      // sy13：128 把椅子戴草帽举相机涌回来围成三圈，闪光灯明显连闪
      S.chairMode = 'tourist';
      S.chairT = 0;
      S.flashOn = true;
      S.flashTimer = .08;
      if (!(yield* speakStill('sy13', 1.4))) { yield* breakOut(4); return; }

      // sy14：脚前升起黄铜景点铭牌，继续咔嚓拍照
      S.plaqueTarget = 1;
      if (FX && FX.ding) FX.ding();
      if (!(yield* speakStill('sy14', 1.3))) { yield* breakOut(4); return; }

      // ================== 阶段 5（seg=5，约 17s）：旁白推累了，天色转傍晚暖霞，拉椅子坐到正前方偏右 ==================
      curSeg = 5;
      E.seg = 5;
      S.flashOn = false;
      S.chairMode = 'far';
      S.plazaTarget = 0;
      S.plaqueTarget = 0;
      S.rackOn = false;
      S.pillarOn = false;
      S.duskMode = 1;
      setMood(0xe8b17e, .76, 1.26, {
        top: 0x465878,
        mid: 0xc9836a,
        glow: 0xffb672,
        glowAmt: .64,
        hemiCol: 0xffe2c6,
        hemiGnd: 0xa6846e,
        sunDir: new V3(-.38, .36, -.85)
      });
      safeHum(.03);

      // sy15：推累了，围观椅子们静静退远，天色暖下来，远处的雪山与码头留在眼前地平线
      if (!(yield* speakStill('sy15', 1.3))) { yield* breakOut(5); return; }

      // sy16：旧木椅滑到正前方偏右，矮凳陶壶冒起热气，暖色吊灯降落
      S.calmTarget = 1;
      if (FX && FX.creak) FX.creak();
      if (!(yield* speakStill('sy16', 1.9))) { yield* breakOut(5); return; }

      // ================== 阶段 6（seg=6，约 27s）：傍晚渐暗、远处雪山码头灯塔亮起小灯，一起坐着 ==================
      curSeg = 6;
      E.seg = 6;
      S.duskMode = 2; // 天色从暖晚霞缓慢暗进蓝调暮色，星点浮现，远处小灯与近处暖吊灯越发温暖
      safeHum(.018);

      // sy17：平实安静地待在一起，留出 8.2 秒温柔安静的共处空白
      if (!(yield* speakStill('sy17', 8.2))) { yield* breakOut(6); return; }

      // sy18：有点舍不得的轻声道别（保持温柔暮色与暖灯，不突兀跳白）
      if (!(yield* speakStill('sy18', 1.0))) { yield* breakOut(6); return; }

      // 慢慢变白，然后 yield* K.home(0)
      S.allowBreak = false;
      me.on = false;
      safeHum(0);
      yield fade(1, 4.2, '#ffffff');
      cleanup();
      if (typeof home === 'function') yield* home(0);
    } finally {
      cleanup();
    }
  }

  return { run: play, when };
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
    town: 1, margin: 1, alone: 1, chairs: 1, praise: 1, end_a: 1, end_b: 1, end_c: 1, end_d: 1, long: 1, palm: 1, stay: 1
  };
  const IGNORE_MT_STAGE = {
    willow: 1, wl: 1, mt: 1, dg: 1, na: 1, nb: 1, nc: 1,
    quiz: 1, sixteen: 1, fall: 1, nofloor: 1, moon: 1, road: 1,
    town: 1, margin: 1, alone: 1, chairs: 1, praise: 1, end_a: 1, end_b: 1, end_c: 1, end_d: 1, long: 1, palm: 1, stay: 1, void: 1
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
    if (G.PLAY && G.PLAY.rush && G.PLAY.rush.on && G.PLAY.rush.on()) return false; // one story at a time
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

    if (0 && jumped && (speaking || mtQuietSince <= 1.2)) { // a jump is only a jump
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
