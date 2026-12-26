// the palace in the snow: where one can walk, and how high the ground is there.  Same numbers as town/scene.py, gate.py, wsite.py, moved by (59, 50, -.67).  Shared by the page and by the visibility pass of the build
(() => {
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ZR = 2.1, RY = -16, STZ = 3.05, G = -.67, YD = 1.62, X0 = 59, TOP = 13.63, A = Math.abs;
const ARCH = [[0, 2.7], [-10.2, 2.1], [10.2, 2.1], [-19.4, 1.7], [19.4, 1.7]], arch = x => ARCH.some(([c, r]) => A(x - X0 - c) < r - .06), flight = d => d > 2.74 && d < 7.06 || d > 10.34 && d < 14.46;
const FR = [134, 142, 150], RUN = 4.95, tier = (x, y) => { let h = G; for (const f of FR) h += 2.4 * clamp((y - (f - RUN)) / RUN + .03, 0, 1); return h; }, off = (x, y, w, a, b) => !(A(x - X0) < w && y > a && y < b);
const ramp = (x, s) => STZ + (TOP - STZ) * clamp((s * (x - X0) - 32.4) / 21.4 + .006, 0, 1), up = (n, s) => ({ n, k: 'hard', a: s > 0 ? [91.45, 112.9, 16.6, 19.62] : [5.1, 26.55, 16.6, 19.62], h: x => ramp(x, s) }), land = (n, s) => ({ n, k: 'hard', a: s > 0 ? [112.7, 115.6, 15.6, 19.62] : [2.4, 5.3, 15.6, 19.62], h: () => TOP });
const ZONE = [
  { n: 'yard', k: 'snow', a: [45.2, 72.8, -66, -14.1], h: () => YD, in: (x, y) => A(x - X0) < 3.4 + 10.2 * clamp((y + 42) / 10, 0, 1) }, { n: 'fstair', k: 'hard', a: [52.05, 65.95, -14.4, -11.1], h: (x, y) => YD + (STZ - YD) * clamp((y + 14.17) / 2.97 + .055, 0, 1) }, { n: 'fore', k: 'hard', a: [25.8, 92.2, -11.15, 1.9], h: () => STZ },
  { n: 'arch', k: 'hard', a: [37.8, 80.2, 1.6, 17.5], h: () => STZ + .012, in: arch }, { n: 'terr', k: 'hard', a: [26.2, 91.8, 17.1, 50.02], h: () => STZ },
  up('rampe', 1), up('rampw', -1), land('lande', 1), land('landw', -1), { n: 'gtop', k: 'hard', a: [2.3, 115.7, 2.5, 16.6], h: () => TOP, in: (x, y) => A(x - X0) < 33 || y > 4.4 },
  { n: 'gstair', k: 'hard', a: [51.9, 66.1, 49.9, 58.1], h: (x, y) => STZ - 3.72 * clamp((y - 50) / 7.92 + .02, 0, 1), in: x => A(x - X0) > 2.74 && A(x - X0) < 7.06 },
  { n: 'court', k: 'snow', a: [-3.6, 121.6, 50.1, 180.9], h: x => A(x - X0) < 2.3 ? G + .07 : A(x - X0) < 7.2 ? G + .035 : G, in: (x, y) => y < 133.6 || A(x - X0) > 52.5 },
  { n: 'step', k: 'hard', a: [44.4, 73.6, 128.9, 150.05], h: tier, in: (x, y) => flight(A(x - X0)) && FR.some(f => y > f - RUN - .15 && y < f + .05) },
  { n: 'tier1', k: 'hard', a: [7.3, 110.7, 134, 211.8], h: () => G + 2.4, in: (x, y) => off(x, y, 45.6, 141.9, 205.1) }, { n: 'tier2', k: 'hard', a: [13.8, 104.2, 142, 204.8], h: () => G + 4.8, in: (x, y) => off(x, y, 39.1, 149.9, 198.1) },
  { n: 'tier3', k: 'hard', a: [20.3, 97.7, 150, 197.8], h: () => G + 7.2, in: (x, y) => off(x, y, 32.65, 157.2, 193.8) },
  { n: 'hstep', k: 'hard', a: [43.6, 74.4, 155.1, 157.4], h: (x, y) => G + 7.2 + .9 * clamp((y - 155.32) / 1.98 + .08, 0, 1), in: x => { const d = A(x - X0); return d < 4.35 || d > 9.85 && d < 15.35; } },
  { n: 'hall', k: 'hard', a: [26.5, 91.5, 157.25, 193.7], h: () => G + 8.1, in: (x, y) => A(x - X0) > 29.5 || y < 164.4 || y > 190.7 || (A(x - X0) < 1.48 && y < 165.4) },
  { n: 'hall_in', k: 'hard', a: [30.1, 87.9, 165.05, 190.0], h: () => G + 8.1, in: (x, y) => !(A(x - X0) < 1.32 && y > 173.15 && y < 174.35) && !(A(x - X0) < 3.45 && y > 174.55 && y < 184.75) },
  { n: 'hall_step', k: 'hard', a: [57.2, 60.8, 174.35, 177.25], h: (x, y) => G + 8.1 + 1.05 * clamp((y - 174.63) / 2.38, 0, 1) },
  { n: 'hall_dais', k: 'hard', a: [56.0, 62.0, 176.95, 184.2], h: () => G + 9.15, in: (x, y) => !(A(x - X0) < 1.55 && y > 178.9 && y < 183.0) && !(A(x - X0) > 1.75 && A(x - X0) < 3.15 && y > 177.05 && y < 178.6) }];
const POST = [].concat(SEA.posts || []);
for (const cx of [4.2, 9.6, 15, 20.4, 25.8]) for (const cy of [-3.6, 3.6, 10.8]) for (const s of [-1, 1]) POST.push([X0 + s * cx, 175.5 + cy, .82, G + 8.1]);
const raw = s => Uint8Array.from(typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), c => c.charCodeAt(0)), SOL = SEA.SOLID || {};
for (const o of ZONE) { const s = SOL[o.n]; if (s && s.b) { const b = raw(s.b); o.hit = (x, y) => { const i = Math.min(s.w - 1, (x - o.a[0]) / .1 | 0) + s.w * Math.min(s.h - 1, (y - o.a[2]) / .1 | 0); return b[i >> 3] >> (7 - (i & 7)) & 1; }; } }
function zone(x, y, z) { let best = null, bd = 1e9; for (const o of ZONE) { const a = o.a; if (x < a[0] || x > a[1] || y < a[2] || y > a[3] || o.in && !o.in(x, y)) continue; const h = o.h(x, y), d = A(h - z); if (d < .45 && d < bd && !(o.hit && o.hit(x, y))) { best = o; bd = d; } } if (best) for (const p of POST) if ((x - p[0]) ** 2 + (y - p[1]) ** 2 < (p[2] + .02) ** 2 && (p[3] === undefined || A(p[3] - z) < 1.5)) return null; return best; }
SEA.PERCH = []; Object.assign(SEA, { ZONE, POST, zone, START: [59, -21, YD, 0], H: { ZR, RY, STZ, SQ: G, YD, PR: G, LAKE: -9, CF: G, PZ: G, SEAZ: -9 } });
})();
// the cats of the palace.  coat 0 calico 1 orange tabby 2 tuxedo 3 grey tabby
SEA.CATSPOT = [
  { coat: 1, iris: 'gold', path: [[46.6, -7.0], [50.4, -8.6], [54.8, -9.6], [60.5, -9.9], [66.0, -9.4], [70.8, -8.2], [63.0, -5.8], [55.0, -6.0]], snd: 'catB', rest: .4 },
  { coat: 0, iris: 'green', path: [[57.2, 24.0], [61.4, 31.0], [59.2, 22.0], [58.8, 12.0], [59.4, 3.2], [58.6, 9.0], [59.5, 15.5]], snd: 'catA', rest: .4 },
  { coat: 3, iris: 'amber', path: [[52.0, 160.2], [57.6, 159.4], [64.4, 160.3], [69.4, 159.5], [62.0, 161.2]], snd: 'catC', rest: .5, stay: 'loaf' },
  { coat: 2, iris: 'green', path: [[46.0, 6.2], [52.0, 5.2], [60.0, 6.4], [70.0, 5.3], [58.0, 5.0]], snd: 'catC', rest: .5 },
];
SEA.SEATS = [];
