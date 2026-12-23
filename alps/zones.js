// Lichtsee: where one can walk, and how high the ground is there.  Same numbers as town/geo.py.  Shared by the page and by the visibility pass of the build
(() => {
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, pos = x => Math.max(x, 0), S = Math.sin;
const ZR = 2.1, RY = -16, STZ = 3.05, SQ = 1.4, YD = 5, PR = -.4, LAKE = -1.4, CF = YD + .3, CX = 25, CY = 20;
const nse = (x, y, s, q) => { x = x / s + q * 3.7; y = y / s - q * 1.9; return (S(x * 1.7 + 1.3 * S(y * 1.1 + q)) + S(y * 1.9 + 1.1 * S(x * .9 - q)) + .5 * S((x + y) * 3.1 + q)) / 2.5; };
const bank = (d, w, x, y, h = .3) => -.07 + (h + .07) * sm(d + .3 * nse(x, y, 1.9, 3) + .13 * nse(x, y, .63, 9), -.25, w);      // trodden ground rising into the snow
let ls = 0; const line = L => (x, y) => { let b = 1e9, o = 0; ls = 0; for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], dx = L[i + 1][0] - ax, dy = L[i + 1][1] - ay, q = Math.hypot(dx, dy), t = clamp(((x - ax) * dx + (y - ay) * dy) / q / q, 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < b) { b = d; ls = o + t * q; } o += q; } return b; };
const KW = [[43.4, 1.3], [33, 1.3], [31.2, 2], [30.1, 3.6], [30, 9.6]], lane = line(KW), KL = KW.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - KW[i][0], p[1] - KW[i][1]), 0), kz = s => SQ + (YD - SQ) * clamp((s - 1.2) / (KL - 2), 0, 1);
const YP = [[[30, 9], [28.6, 14], [27.2, 18.4], [24.6, 20]], [[28.6, 14], [28.7, 29], [31.6, 32.1]], [[28.6, 27.5], [24, 31.2], [2, 31.2]]].map(line), yard = (x, y) => x > 23.5 && x < 30 && Math.abs(y - 20) < 2.6 ? 0 : Math.min(...YP.map(f => f(x, y)));
const sqd = (x, y) => x < 46 && y > -.4 && y < 3 ? pos(Math.max(.35 - y, y - 2.25)) : x > 54.6 && x < 62.2 && y > 20 ? pos(Math.max(55.4 - x, x - 61.4)) * (y > 31.4) : pos(Math.max(44.1 - x, x - 71.9, .2 - y, y - 31.4));       // metres into the snow round the square
const lake = (x, y) => Math.max(pos(41.9 - y) * !(x > 54.2 && x < 62.4 || x > 31.6 && x < 42.8), pos(y - 44.9) * (Math.abs(x - 58) > 1.3)), lakeh = (x, y) => PR + Math.max(0, bank(lake(x, y), .8, x, y, .26)), lakein = (x, y) => lake(x, y) < .55;
const inch = (x, y) => { const u = CX - x, v = Math.abs(CY - y); return u < -.62 ? v < 1.25 : u < 1.95 ? v < .85 : u < 14.6 ? v < 4 : v < 2.6; };
const ZONE = [
  { n: 'plat', k: 'hard', a: [44.6, 73.4, -14.42, -11.2], h: () => STZ }, { n: 'hall', k: 'wood', a: [53.1, 60.9, -11.6, -4.7], h: () => STZ }, { n: 'porch', k: 'hard', a: [55.1, 61.4, -4.9, -3.6], h: () => STZ },
  { n: 'ststep', k: 'hard', a: [55.6, 61, -3.75, .3], h: (x, y) => STZ - .165 * clamp((y + 3.62) / .34 + .5, 0, 10) },
  { n: 'square', k: 'snow', a: [42.7, 72.5, -.35, 33.6], h: (x, y) => SQ + Math.max(0, bank(sqd(x, y) - .2, .9, x, y)), in: (x, y) => sqd(x, y) < .55 },
  { n: 'lane', k: 'snow', a: [28.6, 43.4, -.2, 9.8], h: (x, y) => { const d = lane(x, y); return kz(ls) + Math.max(0, bank(d - 1.05, .7, x, y)); }, in: (x, y) => lane(x, y) < 1.35 },
  { n: 'yard', k: 'snow', a: [1, 31.7, 8.8, 32.9], h: (x, y) => YD + Math.max(0, bank(yard(x, y) - 1, .8, x, y, .24)), in: (x, y) => yard(x, y) < 1.4 },
  { n: 'church', k: 'stone', a: [CX - 18.1, CX + 1.3, CY - 4.05, CY + 4.05], h: x => { const u = CX - x; return CF + (u < -.74 ? -.15 : u > 14.92 ? .3 : u > 14.55 ? .15 : 0); }, in: inch },
  { n: 'ystep', k: 'hard', a: [31.2, 41.8, 31.12, 32.88], h: x => YD - .1636 * clamp((x - 31.55) / .3 + .5, 0, 33) },
  { n: 'foot', k: 'snow', a: [32, 42.9, 31.12, 41.6], h: () => PR, in: (x, y) => y > 33.7 || x > 41.2 },
  { n: 'lstep', k: 'hard', a: [54.1, 62.5, 33.2, 39.7], h: (x, y) => SQ - .1636 * clamp((y - 33.62) / .52 + .5, 0, 11) },
  { n: 'prom', k: 'snow', a: [3.6, 90.4, 39.3, 45.3], h: lakeh, in: lakein }, { n: 'prom2', k: 'snow', a: [98.2, 113.5, 41, 45.3], h: lakeh, in: lakein },
  { n: 'bridge', k: 'wood', a: [88.9, 99.7, 41.72, 44.08], h: () => PR }, { n: 'jetty', k: 'wood', a: [56.1, 59.9, 45.2, 62.8], h: () => PR, in: (x, y) => y > 59.9 || Math.abs(x - 58) < .92 },
  { n: 'boats', k: 'wood', a: [8.9, 15.1, 45.1, 55.2], h: () => PR, in: (x, y) => y < 48.3 || Math.abs(x - 12) > 1.32 }];
const POST = [].concat(SEA.posts || []), raw = s => Uint8Array.from(typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), c => c.charCodeAt(0)), SOL = SEA.SOLID || {};
for (const o of ZONE) { const s = SOL[o.n]; if (s && s.b) { const b = raw(s.b); o.hit = (x, y) => { const i = Math.min(s.w - 1, (x - o.a[0]) / .1 | 0) + s.w * Math.min(s.h - 1, (y - o.a[2]) / .1 | 0); return b[i >> 3] >> (7 - (i & 7)) & 1; }; } }
function zone(x, y, z) { let best = null, bd = 1e9; for (const o of ZONE) { const a = o.a; if (x < a[0] || x > a[1] || y < a[2] || y > a[3] || o.in && !o.in(x, y)) continue; const h = o.h(x, y), d = Math.abs(h - z); if (d < .45 && d < bd && !(o.hit && o.hit(x, y))) { best = o; bd = d; } } if (best) for (const p of POST) if ((x - p[0]) ** 2 + (y - p[1]) ** 2 < (p[2] + .02) ** 2 && (p[3] === undefined || Math.abs(p[3] - z) < 1.5)) return null; return best; }
SEA.PERCH = []; Object.assign(SEA, { ZONE, POST, zone, START: [58, -12.4, STZ, 0], H: { ZR, RY, STZ, SQ, YD, PR, LAKE, CF, PZ: PR, SEAZ: LAKE } });
})();
SEA.SEATS = [[24.0, 32.3, 5.0, 3.1416], [26.0, 41.9, -0.4, 0.0], [66.0, 41.8, -0.4, 0.0], [106.6, 41.7, -0.4, 0.0]]; // benches one can sit on
