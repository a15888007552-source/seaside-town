// The book. One entry is one chapter: a door in the corridor of earlier chapters. All set out from that corridor, all come home to the last page.
//   n      number on the plate, new ones count down: 40, 39, 38 ...
//   name   [Chinese, English] on the plate
//   play   function* (K): build the place in K.room(), tell it with K.say(id), end with yield* K.home('line id or 0')
//   Its lines live in story.txt as ch<n>a, ch<n>b ... and are spoken by vo3.py like all the others.
// K: T3 M C box door label tone FX me run tween fade say busy hush G hit(o, r, f) wait(seconds, until) room(w, d, h) home(line)
window.CHAPTERS = [
  { n: 40, name: ['莱特坐了一会儿', 'WRIGHT SAT DOWN'], *play(K) {
    const { T3, M, box, me, G } = K, g = K.room(9, 12, 4.2);
    const seat = new T3.Group(); box(.52, .06, .52, M.door, 0, .46, 0, seat); box(.52, .56, .05, M.door, 0, .80, .235, seat); for (const x of [-.22, .22]) for (const z of [-.22, .22]) box(.05, .45, .05, M.door, x, .225, z, seat); seat.position.set(0, 0, -5.2); seat.rotation.y = Math.PI; g.add(seat);
    let sat = false; K.hit(seat, 4, () => { sat = true; }); yield .8; yield* K.say('ch40a'); yield K.wait(16, () => sat || Math.hypot(me.p.x, me.p.z + 5.2) < .75);
    if (!sat && Math.hypot(me.p.x, me.p.z + 5.2) >= .75) { yield* K.say('ch40c', .8); yield* K.home('ch40e'); return; }
    me.on = false; const p0 = me.p.clone(), e0 = me.eye; me.look = { yaw: Math.PI, pitch: 0, t: 1.6 }; yield K.tween(1.6, k => { me.p.x = p0.x * (1 - k); me.p.z = p0.z + (-5.15 - p0.z) * k; me.eye = e0 + (1.12 - e0) * k; });
    yield 7; yield* K.say('ch40b', .4); me.free = true; const t = G.T; yield K.wait(12, () => G.key.KeyW || G.key.KeyS || G.key.KeyA || G.key.KeyD || G.key.Space); if (G.T - t > 11.5) yield* K.say('ch40d', 1); me.eye = e0; yield* K.home('ch40e'); } },
];
