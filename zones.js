// where one can walk, and how high the ground is there.  Shared by the page and by the visibility pass of the build
(() => {
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const PZ = -6.264, SEAZ = -9.714, ZR = 2.1, PATHZ = 1.75, STZ = 3.05, CZ = 8.7, WZ = SEAZ + 1.5, BZ = SEAZ + 2.1, SHY = -34.73, g = y => -.145 * y;
const seg = (xa, ya, xb, yb, lo, hi, e0 = 0, e1 = 0) => { const L = Math.hypot(xb - xa, yb - ya), dx = (xb - xa) / L, dy = (yb - ya) / L; return (x, y) => { const t = (x - xa) * dx + (y - ya) * dy, s = (x - xa) * dy - (y - ya) * dx; return t > -e0 && t < L + e1 && s > lo && s < hi; }; };
const crown = (x, c) => .035 * (1 - ((x - c) / 2.3) ** 2), ramp = x => PATHZ + (STZ - PATHZ) * sm(x, 36.6, 44.3);
const stair = y => { const d = -19.9 - y, a = .335 * 21; return ZR + (CZ - ZR) * clamp(d < a ? d / .335 : d < a + 1.1 ? 21 : (d - 1.1) / .335, 0, 41) / 41; };
const ZONE = [
  { n: 'street', k: 'hard', a: [-2.55, 2.42, -14.3, 44], h: (x, y) => y < -12 ? mix(g(y) + crown(x, 0), ZR, sm(-y, 12, 14.25)) : Math.max(g(y) + crown(x, 0), PZ), in: (x, y) => y > -13.4 || Math.abs(x) < 2.15 },
  { n: 'shelter', k: 'hard', a: [-3.46, -2.4, 6.5, 10.95], h: (x, y) => g(y) + .24 }, { n: 'prom', k: 'hard', a: [-24, 91.5, 43.75, 47.05], h: () => PZ },
  { n: 'stairs', k: 'hard', a: [-1.1, 1.1, 46.9, 52.75], h: (x, y) => PZ - .185 * clamp((y - 47.25) / .3, 0, 15) },
  { n: 'beach', k: 'sand', a: [-24, 31.4, 48.35, 61.3], h: (x, y) => SEAZ + (60 - y) * .082 + .05 * Math.sin(.15 * x) + .03 * Math.sin(.37 * x + 1), in: (x, y) => !(y < 52.35 && Math.abs(x) < 1.85) && !(y < 49.4 && x > 18.4 && x < 23.2) },
  { n: 'cross', k: 'wood', a: [-2.15, 2.15, -18.3, -13.9], h: () => ZR }, { n: 'gate', k: 'hard', a: [-4.2, 4.2, -19.95, -17.95], h: () => ZR, in: (x, y) => y < -18.75 || Math.abs(x) < 2.3 },
  { n: 'steps', k: 'hard', a: [-1.5, 1.5, -34.95, -19.7], h: (x, y) => stair(y), in: x => Math.abs(x) > .2 }, { n: 'court', k: 'sand', a: [-9.0, 9.0, -50.2, -34.6], h: (x, y) => CZ + (Math.abs(x) < 1.6 ? .015 : 0), in: (x, y) => !(Math.abs(x) < 4.9 && y < -41.9 && y > -49.2) },
  { n: 'path', k: 'hard', a: [2.2, 44.8, -12.98, -10.85], h: (x, y) => x < 30 ? mix(g(y) + .02, PATHZ, sm(x, 2.4, 6.2)) : ramp(x) },
  { n: 'lane', k: 'hard', a: [23.72, 26.62, -11.0, 43.95], h: (x, y) => y > -7.4 ? Math.max(g(y) + .02, PZ) : mix(g(-7.4) + .02, PATHZ, sm(-y, 7.4, 10.65)) },
  { n: 'plat', k: 'hard', a: [44.4, 73.2, -14.42, -11.5], h: () => STZ }, { n: 'hall', k: 'wood', a: [54.6, 60.2, -11.8, -5.0], h: () => STZ, in: (x, y) => x > 56.9 && x < 59.1 || y < -5.7 && y > -10.7 }, { n: 'porch', k: 'hard', a: [55.2, 61.3, -5.05, -3.85], h: () => STZ },
  { n: 'ststep', k: 'hard', a: [56.15, 60.4, -4.1, 3.75], h: (x, y) => STZ - .162 * clamp((y + 3.98) / .34 + .5, 0, 22) }, { n: 'plaza', k: 'hard', a: [47.4, 71.4, -4.7, 4.3], h: (x, y) => g(y) + .03, in: (x, y) => y > 3.55 && x > 55 && x < 61.4 || x < 55.4 || x > 61.1 },
  { n: 'shop', k: 'hard', a: [55.5, 60.45, 3.6, 43.95], h: (x, y) => Math.max(g(y) + crown(x, 58), PZ) },
  { n: 'wstep', k: 'hard', a: [56.25, 59.75, 46.9, 51.25], h: (x, y) => PZ - (PZ - WZ) / 12 * clamp((y - 47.3) / .31 + .5, 0, 12) }, { n: 'wharf', k: 'hard', a: [38.7, 91.6, 48.15, 55.75], h: () => WZ, in: (x, y) => y > 50.8 || x < 55.8 || x > 60.2 },
  { n: 'mstep', k: 'hard', a: [32.5, 35.2, 46.9, 50.6], h: (x, y) => PZ - (PZ - BZ) / 9 * clamp((y - 47.4) / .31 + .5, 0, 9) },
  { n: 'mole', k: 'hard', a: [32.9, 51.5, 50.1, 106.5], h: () => BZ, in: (() => { const a = seg(33.8, 47.4, 33.8, 80, -.92, 1.5, 0, .5), b = seg(33.8, 80, 46, 101, -.92, 1.5, .5, 1.5); return (x, y) => a(x, y) || b(x, y) || Math.hypot(x - 47, y - 102.6) < 3.3; })() }];
const ROCK = [[25.01,54.99,.54],[17.18,54.88,.5],[20.42,60.19,.99],[-5.27,51.29,.55],[-25.4,54.59,.61],[5.58,60.15,.64],[9.53,60.85,.42],[-13.19,52.64,.65],[25.39,49.54,.57],[21.61,48.81,.68],[-17.59,58.28,.94],[13.12,56.49,.43],[16.19,50.09,.66],[14.41,49.26,.71],[15.99,58.38,.73],[-12.8,57.9,.74],[-4.65,50.67,.63],[23.83,57.31,.59],[-12.09,50.57,.87],[14.34,55.64,.78],[-15.49,58.7,.41],[-17.29,54.46,.58],[9.19,51.74,.54],[-22.91,50.07,.46],[23.4,55.98,.63],[23.44,50.11,.62],[24.38,52.05,.73],[11.73,59.66,.66],[-20.96,51.17,.54],[7.4,57.72,.41],[19.71,51.05,.92],[5.2,53.45,.6],[6.3,53.45,.6]];
const POST = [[-3.05, 6.15, .3], [-3.05, 8.725, .3], [-3.05, 11.3, .3], [-3.4, 43.5, .34], [3.4, 43.5, .34], [5.6, 43.5, .34], [-5.6, 43.5, .34], [-2.75, 46.95, .62], [-3.3, 46.95, .5], [2.35, 47.08, .42], [2.75, 47.05, .45], [3.5, 47, .65], [4.3, 47, .6], [-2.86, 11.75, .3]].concat(ROCK, SEA.posts || []);
// shop floors come from solid.js, found by walking in from the street; so does everything that stands in the way
const raw = s => Uint8Array.from(typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), c => c.charCodeAt(0)), SOL = SEA.SOLID || {};
for (const [n, a] of [['shopW', [48.0, 55.62, 4.6, 43.0]], ['shopE', [60.33, 68.0, 4.6, 43.0]]]) { const o = { n, k: 'wood', a, z: [-6.6, .9], auto: 1 }, s = SOL[n]; if (s && s.q) { const q = raw(s.q), at = (x, y) => { const i = (x - a[0]) / .1 | 0, j = (y - a[2]) / .1 | 0; return i < 0 || j < 0 || i >= s.w || j >= s.h ? 0 : q[j * s.w + i]; }; o.in = (x, y) => at(x, y) > 0; o.h = (x, y) => { let t = 0, w = 0; for (const [u, v] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) { const k = at(x + u, y + v); if (k) { t += k - 1; w++; } } return s.z0 + .04 * (w ? t / w : 0); }; } else { o.in = () => false; o.h = () => 99; } ZONE.push(o); }
for (const o of ZONE) { const s = SOL[o.n]; if (s && s.b) { const b = raw(s.b); o.hit = (x, y) => { const i = Math.min(s.w - 1, (x - o.a[0]) / .1 | 0) + s.w * Math.min(s.h - 1, (y - o.a[2]) / .1 | 0); return b[i >> 3] >> (7 - (i & 7)) & 1; }; } }
function zone(x, y, z) { let best = null, bd = 1e9; for (const o of ZONE) { const a = o.a; if (x < a[0] || x > a[1] || y < a[2] || y > a[3] || o.in && !o.in(x, y)) continue; const h = o.h(x, y), d = Math.abs(h - z); if (d < .45 && d < bd && !(o.hit && o.hit(x, y))) { best = o; bd = d; } } if (best) for (const p of POST) if ((x - p[0]) ** 2 + (y - p[1]) ** 2 < (p[2] + .02) ** 2 && (p[3] === undefined || Math.abs(p[3] - z) < 1.5)) return null; return best; }
Object.assign(SEA, { ZONE, POST, zone, H: { PZ, SEAZ, ZR, PATHZ, STZ, CZ, WZ, BZ, SHY, RY: -16 } });
})();
// cats with a body.  coat 0 calico 1 orange tabby 2 tuxedo 3 grey tabby
SEA.CATSPOT = [
  { coat: 1, iris: 'gold', path: [[24.5, 3], [25.8, 11], [24.3, 19], [25.9, 27], [24.6, 35], [25.6, 40], [24.2, 30], [25.7, 21], [24.4, 12], [25.6, -2]], snd: 'catB', rest: .4 },
  { coat: 3, iris: 'green', path: [[10.5, -11.4], [16.5, -12.4], [30.5, -11.5], [34.5, -12.5], [25, -12.2], [15, -11.3], [8.5, -12.3]], snd: 'catA', rest: .5, stay: 'loaf' },
  { coat: 0, iris: 'amber', s: .66, path: [[25.2, 1.4], [25.4, 9.6], [24.9, 17.6], [25.3, 25.6], [25.1, 33.6], [25.2, 38.6], [24.8, 28.6], [25.2, 19.6], [24.9, 10.6], [25.2, -3.2]], snd: 'catC', rest: .3 },
  { coat: 0, iris: 'gold', at: [-2.93, 6.08, 1.972], yaw: -2.6, pose: 'loaf', snd: 'catA' },
  { coat: 1, iris: 'amber', at: [2.99, 10.85, -1.25], yaw: 1.9, pose: 'sit', snd: 'catB' },
  { coat: 2, iris: 'green', at: [-1.8, 47.62, -5.56], yaw: -1.4, pose: 'sit_up', snd: 'catC' },
  { coat: 3, iris: 'gold', at: [52.5, -11.76, 3.491], yaw: -1.5, pose: 'sleep', snd: 'catA' },
  { coat: 2, iris: 'gold', at: [54.8, 8.7, -.226], yaw: -.25, pose: 'lie', snd: 'catC' },
  { coat: 0, iris: 'green', at: [46.3, 99.8, -7.614], yaw: .5, pose: 'sit', snd: 'catA' },
  { coat: 1, iris: 'green', at: [52.7, 14.5, -1.61], yaw: -1.1, pose: 'lie', snd: 'catB' },
  { coat: 0, iris: 'gold', at: [-2.25, -42.98, 9.43], yaw: -.35, pose: 'loaf', snd: 'catC' },
  { coat: 3, iris: 'green', at: [1.18, -38.75, 8.718], yaw: .9, pose: 'sit', snd: 'catB' },
  { coat: 2, iris: 'amber', at: [58.9, 55.0, -8.214], yaw: .3, pose: 'sit', snd: 'catA' },
  { coat: 1, iris: 'gold', at: [55.35, 50.15, -8.214], yaw: 1.4, pose: 'sit_up', snd: 'catC' },
  { coat: 3, iris: 'amber', at: [84.3, 54.4, -8.214], yaw: -.6, pose: 'sleep', snd: 'catB' },
];
