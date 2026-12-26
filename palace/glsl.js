SEA.glsl = {};
SEA.glsl.common = `
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow; precision highp sampler2DArray;
uniform float uT; uniform vec3 uEye; uniform sampler3D uN; uniform sampler2D uSky; uniform float uExt;
const vec3 SUN = vec3(.44604, .74233, -.5);
uniform vec3 SUNC, HAZE, AMB;            // light of the hour, mixed on the page's side
uniform vec3 uW, uDayL, uLampL, uSkyL, uCardL; uniform vec4 uGlow; uniform sampler2D uSkyB, uSkyC, uLampM; // uW: share of afternoon, dusk, night   uGlow: windows, lamps, paper, share of windows lit
#define sat(x) clamp(x, 0., 1.)
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
float sm(float x, float a, float b) { x = sat((x - a) / (b - a)); return x * x * (3. - 2. * x); }
vec3 hsv(vec3 c, float s, float v) { float m = max(c.r, max(c.g, c.b)); return max(vec3(0.), m - (m - c) * s) * v; }
vec4 nz(vec3 p) { return texture(uN, p / 24.); }              // x: value about 0, yzw: gradient
float noise3(vec3 p) { return .5 + .5 * textureLod(uN, p / 24., 0.).x; }
float fbm(vec3 p, int o, float r) { float a = 1., s = 0., t = 0.; for (int i = 0; i < o; i++) { s += a * textureLod(uN, p / 24., 0.).x; t += a; a *= r; p = p * 2.03 + 7.3; } return .5 + s / t * .5; }
vec3 grad(float t) { float e = atan(max(t, 0.)); return mix(HAZE, uW.x * vec3(.44, .50, .545) + uW.y * vec3(.095, .125, .190) + uW.z * vec3(.0150, .0205, .0340), sm(e, .0, .55)); }
vec3 sky(vec3 d, float lod) { return grad(d.z / max(length(d.xy), 1e-3)); }
uniform vec4 uGale; uniform vec3 uWd; // uGale: white per metre, white all over, wind
vec3 fog(vec3 c, float d, float k) { return mix(HAZE, c, exp(-d / k - d * uGale.x)); }
uniform sampler2D uMiss; uniform float uMissK, uTunO; uniform vec3 uFill;
float miss(vec2 p) { if (uMissK <= 0.) return 0.; vec2 u = (p - vec2(-64., -100.)) / vec2(192., 224.); return any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.))) ? 0. : textureLod(uMiss, u, 0.).r; }
vec3 veil(vec3 c, vec3 p, float d) { float m = miss(p.xy); if (m <= 0.) return c; m = sat(m * (1.15 + .5 * nz(vec3(p.xy * .13 + vec2(uT * .05, 0.), p.z * .2)).x)); return mix(c, HAZE * 1.2, m * sm(d, 1.2, 9.) * .97); }
uniform sampler2D uPet; const vec4 PETR = vec4(-62., -28., 242., 242.);
float petd(vec2 p) { vec2 u = (p - PETR.xy) / PETR.zw; return any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.))) ? 0. : textureLod(uPet, u, 0.).r; }
vec3 wglow(vec3 p) { vec2 u = (p.xy - PETR.xy) / PETR.zw; if (any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.)))) return vec3(0.); vec4 a = textureLod(uLampM, u, 0.); float h = p.z - a.a; return a.rgb / (1. + h * h * .16); } // the lamps by day, before their dimmer
vec3 lampat(vec3 p) { vec2 u = (p.xy - PETR.xy) / PETR.zw; if (uW.x > .995 || any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.)))) return vec3(0.); vec4 a = textureLod(uLampM, u, 0.); float h = p.z - a.a; return a.rgb * uLampL / (1. + h * h * .16); } // glow of the lamps round about, for things that move or hang above them
vec3 h3(vec2 p);
vec3 h3(vec2 p) { uvec2 q = uvec2(ivec2(floor(p) + 32768.)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15)) * 2246822519u; uint m = (n ^ (n >> 13)) * 3266489917u; m ^= m >> 16; return vec3(float(m & 1023u), float((m >> 10) & 1023u), float((m >> 20) & 1023u)) / 1023.; }
vec3 stars(vec3 d) { vec3 a = abs(d), o = vec3(0.); vec2 u; float f; if (a.z >= a.x && a.z >= a.y) { u = d.xy / a.z; f = 1.; } else if (a.x > a.y) { u = d.yz / a.x; f = d.x > 0. ? 2. : 3.; } else { u = d.xz / a.y; f = d.y > 0. ? 4. : 5.; }
  for (int k = 0; k < 2; k++) { float n = k == 0 ? 26. : 74.; vec2 q = u * n, i = floor(q); vec3 h = h3(i + f * 977. + float(k) * 5000.), g = h3(i + f * 977. + float(k) * 5000. + 311.); vec2 c = (fract(q) - .5 - (h.xy - .5) * .8) / n; float m = pow(h.z, k == 0 ? 7. : 5.) * (k == 0 ? 2.6 : .75), r = length(c) / (k == 0 ? .00078 : .00056);
    o += mix(vec3(1., .82, .62), vec3(.72, .84, 1.25), g.x) * m * exp(-r * r) * (1. + .35 * sin(uT * (2. + 5. * g.y) + g.z * 6.28)); }
  float b = dot(d, vec3(.7809, -.3123, .5410)); b = exp(-b * b * 14.) * (.35 + 1.3 * sm(fbm(d * 9. + 2., 4, .55), .36, .72)); return o + b * vec3(.0085, .0105, .0185); }
`;
SEA.glsl.shadow = `
#ifdef MURAL
vec4 mural(vec2 q, float a, float fw) { // the great beams: fields of blue and green between gilded lines, a pair of dragons in the middle.  rgb, gold
  float asp = fract(a * 2.) * 20.4 + .3, alt = step(.5, a), x = abs(q.x - .5) * asp, y = abs(q.y - .5), hf = asp * .5, k = (x + y * .8) / hf, w = max(fw, .002), kw = w / hf * 1.2; vec3 B = vec3(.020, .125, .400), G_ = vec3(.018, .215, .145), c0 = mix(B, G_, alt), c1 = mix(G_, B, alt), c = mix(c0, c1, sm(k, .42 - kw, .42 + kw)); c = mix(c, c0, sm(k, .62 - kw, .62 + kw)); c = mix(c, c1, sm(k, .92 - kw, .92 + kw));
  float g = 0.; vec4 t = vec4(.42, .62, .665, .92); for (int i = 0; i < 4; i++) g = max(g, (1. - sm(abs(k - t[i]) * hf, .035, .035 + w)) * min(1., .05 / w)); g = max(g, sm(y, .43 - w, .43 + w));
  float dm = sm(w, .05, .16), gd = 0.; if (dm < 1.) { vec2 p = vec2((q.x - .5) * asp, q.y) * 4.6; p += .35 * vec2(nz(vec3(p * .7, 3.)).x, nz(vec3(p * .7, 8.)).x); vec2 i0 = floor(p); float d1 = 9.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 o = vec2(float(i), float(j)); vec2 v = o + .5 + (h3(i0 + o + 57.).xy - .5) * .8 - fract(p); d1 = min(d1, dot(v, v)); } d1 = sqrt(d1); float r = .5 + .5 * sin(d1 * 24.); gd = sm(r, .58, .80) * step(y, .36) * (1. - sm(d1, .55, .75)); } gd = mix(gd, .30 * step(y, .36), dm);
  g = max(g, gd * .85 * step(.045 * hf / hf, abs(k - .42))); float o = noise3(vec3(q.x * asp * 6., q.y * 6., a * 40.)); g *= .55 + .45 * sm(o, .30, .55); return vec4(mix(c * (.75 + .5 * o), vec3(.56, .33, .075), g), g); }
#endif
#ifdef RELIEF
float carve(vec2 q, float kd, float w) { // height 0..1 of the carving.  1 clouds and waves of the great ramp, 2 lotus petals, 3 the same hanging, 4 running tendrils
  if (kd < 1.5) { q += .42 * vec2(nz(vec3(q * .55, 3.)).x, nz(vec3(q * .55, 9.)).x); vec2 p = q * 1.55, i0 = floor(p); float d1 = 9., d2 = 9.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 o = vec2(float(i), float(j)); vec2 v = o + .5 + (h3(i0 + o + 21.).xy - .5) * .85 - fract(p); float e = dot(v, v); if (e < d1) { d2 = d1; d1 = e; } else d2 = min(d2, e); } d1 = sqrt(d1); d2 = sqrt(d2); float f = 1. - sm(w * 9., .3, 1.), r = .5 + .5 * sin(d1 * 25.); return mix(.45, .25 + .75 * r, f) * sm(d2 - d1, .0, .16) * (1. - .35 * d1); }
  if (kd < 3.5) { float y = kd < 2.5 ? q.y : 1. - q.y, x = fract(q.x / .36) - .5, e = .47 * sqrt(max(1. - pow(max(y, 0.), 2.4), 0.)); float a = sm(e - abs(x), .0, .07), b = sm(e * .66 - abs(x), .0, .05) * sm(y, .02, .10) * (1. - sm(y, .62, .72)); return a * (.45 + .35 * (1. - x * x * 4.)) + b * .22; }
  float p = q.x / .62, c = .5 + .24 * sin(p * 6.283), v = abs(q.y - c), h = sm(.085 - v, 0., .05), u = fract(p * 2.) - .5, s_ = mod(floor(p * 2.), 2.) < .5 ? -1. : 1.; vec2 o = vec2(u * .31, (q.y - (.5 + s_ * .17)) * .30); float r = length(o), an = atan(o.y, o.x) * s_; h = max(h, sm(.115 - r, 0., .02) * (.35 + .65 * sm(sin(r * 95. + an), -.1, .6))); return h * .9; }
#endif
#ifdef PAVE
vec4 pave(vec2 p, vec2 b, float fw) { float r = floor(p.y / b.y), u = p.x / b.x + .5 * mod(r, 2.); vec2 i = vec2(floor(u), r), f = (vec2(fract(u), fract(p.y / b.y)) - .5) * b; vec3 h = h3(i + 13.); vec2 q = b * .5 - abs(f); float e = min(q.x, q.y) - .003 - .006 * h.z + .008 * (noise3(vec3(p * 9., 4.)) - .5); return vec4(sm(e, -fw, .012 + fw), h.xy, h.z); } // inside of a slab, three numbers of its own
float drift(vec2 p, float j) { return fbm(vec3(p * vec2(.085, .070), 2.), 6, .62) + (fbm(vec3(p * 1.7, 6.), 4, .6) - .5) * .34 + j * .05 + .20 * sm(abs(p.x - 59.) + (noise3(vec3(p * .35, 8.)) - .5) * 1.8, 2.3, 4.6); }
#endif
float snowh(vec3 p, float fw) { float a = 1. - sm(fw * 9., .25, .9), b = 1. - sm(fw * 120., .25, .9); return .018 * noise3(p * 1.9) + (a > 0. ? .0065 * a * noise3(p * vec3(7., 7., 9.) + 3.) : .003) + (b > 0. ? .0014 * b * noise3(p * 105.) : .0007); }
vec3 spark(vec3 P, vec3 N, vec3 V, float d, vec3 L, float sh) { // crystals: a few of them always face a light
  if (d > 30.) return vec3(0.); vec3 a = abs(N); vec2 q = a.z > .5 ? P.xy : a.x > a.y ? P.yz : P.xz; float px = d * 4.2e-4 + .0012, s = exp2(ceil(log2(px))); vec3 h = h3(floor(q / s) + fract(log2(s)) * 91.), n = normalize(N + (h - .5) * 1.5);
  float g = pow(max(dot(n, normalize(V - SUN)), 0.), 420.), w = sm(fract(h.y * 7. + dot(V, vec3(9., 11., 6.)) * (1.2 + h.z)), .955, 1.); return ((SUNC * g * sh * 2.2) + L * w * step(h.x, .16) * 3.2) * (1. - sm(d, 9., 30.)); }
vec4 cob(vec2 p) { // small granite setts laid in arcs, as in every old town of the Alps: height, inside of a stone, two random numbers
  const float WD = 1.46, RA = 1.06, S_ = .108; float k = floor(p.x / WD), x = p.x - (k + .5) * WD, y = p.y - (sqrt(RA * RA - x * x) - .76) + .31 * mod(k, 2.), A = asin(WD * .5 / RA) * RA, a = asin(clamp(x / RA, -1., 1.)) * RA; y += .010 * (noise3(vec3(p * 3.1, 2.)) - .5);
  float r = floor(y / S_), n = floor(2. * A / S_ + .5), l = 2. * A / n, u = (a + A) / l + .5 * mod(r, 2.); vec2 i = vec2(floor(u), r); vec3 h = h3(i + mod(k, 64.) * 71.); vec2 f = (vec2(fract(u), fract(y / S_)) - .5) * vec2(l, S_), q = abs(f) - (vec2(l, S_) * .5 - .0015 - .0045 * h.xy) + .024;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .024 + .004 * (noise3(vec3(p * 46., 8.)) - .5), t = sm(-d, -.001, .0095); return vec4(t * (.010 + .006 * h.z + dot(f, h.yz - .5) * .09), t, h.xy); }

uniform sampler2DShadow uS0, uS1, uST; uniform sampler2D uG; uniform mat4 uM0, uM1, uMT, uMG; uniform vec2 uPx0, uPx1, uPxT; uniform vec4 uTun, uGust;
const vec2 K[10] = vec2[10](vec2(0.224,0.000),vec2(-0.286,0.262),vec2(0.044,-0.498),vec2(0.360,0.469),vec2(-0.661,-0.117),vec2(0.626,-0.398),vec2(-0.209,0.779),vec2(-0.399,-0.769),vec2(0.866,0.316),vec2(-0.901,0.372));
float sun(vec3 P, vec3 N, float soft) {
  float gz_ = 1. - abs(dot(N, SUN)); vec3 q = (uM0 * vec4(P + N * (.014 + .024 * gz_ * gz_), 1.)).xyz; vec2 e = abs(q.xy - .5); float s = 0., n = 0., w = 1. - sm(max(e.x, e.y), .455, .495);
  #define TAPS 6
  if (w > 0.) { for (int i = 0; i < TAPS; i++) n += texture(uS0, vec3(q.xy + K[i] * uPx0 * soft, q.z)); n /= float(TAPS); }
  if (w < 1.) { q = (uM1 * vec4(P + N * (.07 + .06 * gz_), 1.)).xyz; if (all(greaterThan(q.xy, vec2(.001))) && all(lessThan(q.xy, vec2(.999)))) { for (int i = 0; i < 4; i++) s += texture(uS1, vec3(q.xy + K[i] * uPx1, q.z)); s *= .25; } else s = 1.; }
  s = mix(s, n, w);
  return s;
}
float ENVK = 1., OPEN = 1.;
vec3 lit(vec3 P, vec3 N, vec3 V, vec3 alb, float rough, float f0, float metal, vec3 L, float sh) {
  float nl = dot(N, -SUN), nv = max(dot(N, V), 1e-3); nl = max(nl, 0.);
  vec3 F0 = mix(vec3(f0), alb, metal), H = normalize(V - SUN); float nh = max(dot(N, H), 0.), a = max(rough * rough, .002), a2 = a * a, dd = nh * nh * (a2 - 1.) + 1.;
  float D = a2 / (3.14159 * dd * dd), vis = .25 / mix(nl * nv + 1e-4, 1., a) ; vec3 F = F0 + (1. - F0) * pow(1. - max(dot(V, H), 0.), 5.);
  vec3 c = alb * (1. - metal) * (nl * sh * SUNC / 3.14159 + L) + min(D * vis * F, vec3(8.)) * SUNC * nl * sh;
  vec3 R = reflect(-V, N); vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a4 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * a4 + r.zw;
  float occ = OPEN; vec3 e = mix(L * 1.2, sky(vec3(R.xy, abs(R.z)), 1. + rough * 8.) * mix(.35, 1., sat(R.z * 3. + .5)), occ);
  return c + e * max(F0 * ab.x + ab.y, 0.) * mix(.3, 1., occ) * ENVK;
}
`;
// ---------------------------------------------------------------- everything built from meshes
SEA.glsl.vert = `
in vec4 p4; in vec3 nr; in vec4 al;
in vec4 an; out float vO; uniform vec2 uUe; uniform vec3 uLo, uEx; out vec3 vP, vN, vL; out vec2 vU; out float vV, vS;
#ifdef PAL
uniform highp sampler2D uPal; flat out vec4 vA1, vA2, vA3; flat out vec3 vGr;
#endif
#ifdef INST
in vec3 m0, m1, m2, m3; in vec4 il, iln; uniform float uCount;
#ifdef NLEAF
in vec3 x;
#ifdef SPRAY
flat out float vSz;
#endif

#endif
#endif
#ifdef CLOTH
in vec3 xa, xb; uniform vec2 uWv;
#endif
#ifdef GROUP
uniform mat4 uGr; out vec3 vQ;
#endif
void main() {
  vec3 p = uLo + uEx * p4.xyz, n = nr; vec3 dl = al.rgb * al.rgb; float op = an.a * an.a; vL = dl * uDayL + an.rgb * an.rgb * 2. * uLampL + op * uSkyL; vO = mix(op, sat(lum(dl) / .36), uW.x); vS = al.a; vV = p4.w; vU = uv * uUe;
  #ifdef PAPER
  vU = uEx.x < .45 ? vec2(p4.x + p4.y, p4.z) : vec2(.5, p4.z);
  #endif
 
  #ifdef PAL
  { int i = int(uv.x * 65535. + .5); vA1 = texelFetch(uPal, ivec2(0, i), 0); vA2 = texelFetch(uPal, ivec2(1, i), 0); vA3 = texelFetch(uPal, ivec2(2, i), 0); int g = int(uv.y * 65535. + .5); vGr = g == 0 ? vec3(0.) : normalize(vec3(float(g >> 10), float((g >> 5) & 31), float(g & 31)) - 16.); }
  #endif
  #ifdef CLOTH
  p += uWv.x * xa + uWv.y * xb;
  #endif
  #ifdef GROUP
  vQ = p; p = (uGr * vec4(p, 1.)).xyz; n = mat3(uGr) * n;
  #endif
  #ifdef INST
    mat3 M = mat3(m0, m1, m2);
    #ifdef NLEAF
    float rank = float(gl_VertexID / NLEAF) / uCount, F = il.w, k = pow(1. / F, .42) * (F > .995 ? 1. : 1. - sm(rank, F * .82, F));
    vec3 b = x, q = (p - b) * k; float ph = dot(b, vec3(9.1, 7.3, 5.7)) + m3.x + m3.y;
    float fl = sin(uT * 2.6 + ph) * .10 + sin(uT * 5.3 + ph * 1.7) * .05; q += cross(vec3(fl, fl * .7, -fl * .5), q); { float z_ = length(M * q) / max(length(vU - vec2(.5, 0.)), .02); 
    #ifdef SPRAY
    vSz = z_;
    #endif
    q *= 1. + .22 * sm(z_, .24, .40); } p = b + q;
    #endif
    vec3 w = M * p;
    #ifndef RIGID
    float hgt = max(0., p.z + .5); w.xy += vec2(sin(uT * 1.6 + m3.y * .7) + .5 * sin(uT * 3.3 + m3.y), .7 * sin(uT * 1.4 + m3.x + 1.)) * .012 * hgt * length(m2) * step(length(m3 - uEye), 60.);
    #endif
    #ifdef PAL
    if (dot(vGr, vGr) > 0.) vGr = normalize(M * vGr);
    #endif
    p = w + m3; n = M * (n / vec3(dot(m0, m0), dot(m1, m1), dot(m2, m2))); op = max(op, .44); dl = max(dl, vec3(.13)); bool sp_ = uEx.x < .42 && uEx.y > .75 && uEx.y < 1.3 && uEx.z < .5, pn_ = uEx.x > .9 && uEx.x < 1.4 && uEx.y < .35 && uEx.z > .8 && uEx.z < 1.2; if (sp_ || pn_) { vec3 t_ = vec3(.70) * (.72 + .28 * n.z); float k_ = pn_ ? .52 : 1.; op = mix(op, max(op, .95), k_); dl = mix(dl, max(dl, t_), k_); } { float of = .35 + .65 * op; vL = dl * il.rgb * uDayL * vec3(.66, .635, .90) + iln.rgb * uLampL * of + op * iln.a * uSkyL; vL = mix(vL, lum(vL) * vec3(1.02, 1., .97), .85 * uW.x); vO = mix(op * iln.a, sat(lum(dl * il.rgb) / .36), uW.x); }
    #ifdef HANG
    { float a = (sin(uT * 1.1 + m3.x * .7 + m3.y * .4) + .5 * sin(uT * 2.3 + m3.x * 1.9)) * .055; p.x += a * (m3.z - p.z); p.y += .6 * a * (m3.z - p.z) * sin(m3.y); }
    #endif
  #endif
  #ifdef BLADE
  { float h = vU.y, g = sin(uT * 1.9 + p.x * 1.7 + p.y * 1.1) + .5 * sin(uT * 3.7 + p.x * 3.1 - p.y); p.xy += vec2(.7, .5) * g * .016 * h * h; }
  #endif
  #ifdef FLUTTER
  { float a = sin(uT * 2.4 + dot(floor(p * 7.), vec3(1.7, 2.3, 3.1))) * .005 * vU.y; p += vec3(a, a, 0.); }
  #endif
  vL += uFill; vP = p; vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
SEA.glsl.frag = `
#ifdef SPRAY
flat in float vSz;
#endif
in vec3 vP, vN, vL; in vec2 vU; in float vV, vS, vO; layout(location = 0) out vec4 O;
uniform sampler2D uMap, uMap2, uRefl; uniform mat4 uReflP; uniform vec3 uCol, uC1, uC2, uC2T, uTint; uniform vec4 uP, uQ; uniform vec2 uRes; uniform float uReflOn, uEm, uHallOn;
#ifdef PAL
flat in vec4 vA1, vA2, vA3; flat in vec3 vGr;
// the feel of a surface close up, as a height; q in metres, a the long way of the piece, k: 2 wood 3 plaster 4 paint 5 metal 6 cloth
float feel(vec3 q, vec3 a, vec3 n, int k, float fw) {
  if (k == 2) { float s = dot(q, a); vec3 r = q - a * s; float b = noise3(r * 9. + a * s * .8) * 3.; float g = noise3(r * 46. + a * s * 1.7 + b) * .55, f = 1. - sm(fw * 160., .25, .9); return g + (f > 0. ? f * noise3(r * 210. + a * s * 5.) * .45 : .22); }
  if (k == 3) { float f = 1. - sm(fw * 120., .25, .9); float p = noise3(q * 38.); return .5 * p + (f > 0. ? f * .5 * noise3(q * 140.) : .25); }
  if (k == 5) { float s = dot(q, a); vec3 r = q - a * s; float f = 1. - sm(fw * 300., .25, .9); return .6 * noise3(q * 7.) + (f > 0. ? .4 * f * noise3(r * 380. + a * s * 9.) : .2); }
  if (k == 6) { vec3 t = normalize(cross(n, a) + 1e-4); float u = dot(q, a) * 1300., v = dot(q, t) * 1300., f = 1. - sm(fw * 1300., .5, 2.2); return f > 0. ? .5 + .5 * f * (sin(u) * sin(v)) : .5; }
  return .7 * noise3(q * 13.) + .3 * noise3(q * 60.); }
#endif
#ifdef PAL
// what one sees through a pane: a small room, drawn where the look would meet its walls
vec3 room(vec3 P, vec3 n, vec3 V, float dist) { n = normalize(vec3(n.xy, 0.)); vec3 t = vec3(-n.y, n.x, 0.); float dn = max(dot(V, n), .10), x = dot(P, t), dx = -dot(V, t) / dn, dz = clamp(-V.z / dn, -1.2, 1.2), W = 2.7, i = floor(x / W); vec3 h = h3(vec2(i, floor(dot(P, n) * .7) + 40.)); float D = 1.7 + h.x * .9, s = D, sd = 0., aw = clamp(dist * .0016, .004, .2);
  float s1 = abs(dx) < 1e-3 ? 1e3 : ((i + step(0., dx)) * W - x) / dx; if (s1 < s) { s = s1; sd = 1.; } vec2 q = vec2(sd > .5 ? s : x + dx * s, P.z + dz * s);
  vec3 w = mix(vec3(.84, .36, .12), vec3(.74, .37, .16), h.y) * (.80 + .20 * noise3(vec3(q * 3., 3.))); float px = abs(fract(q.x / .91) - .5) * .91; w *= 1. - .62 * (1. - sm(px, .045, .045 + aw)); float bz = abs(fract(q.y / 1.85 + h.z) - .5) * 1.85; w *= 1. - .55 * (1. - sm(bz, .055, .055 + aw)); // posts and rails on clay walls
  float ro = q.y / .74 + h.z * 5., rw = floor(ro), ry = (ro - rw) * .74, on1 = step(.45, h3(vec2(rw, i) + 11.).x) * step(sd, .5); w *= 1. - .55 * on1 * (1. - sm(abs(ry - .02), .016, .016 + aw)); // boards along the back wall, and what stands on them
  float gx = q.x / .19 + rw * .37, gi = floor(gx); vec3 r = h3(vec2(gi, rw) + 90.); float in_ = (1. - sm(abs(fract(gx) - .5) * .19 - (.035 + .05 * r.y), 0., aw)) * (1. - sm(ry - (.10 + .26 * r.z * r.z), 0., aw)) * step(.03, ry) * step(.38, r.x) * on1;
  w = mix(w, mix(vec3(.13, .075, .045), mix(vec3(.46, .20, .10), vec3(.22, .26, .20), r.z), .5 * r.y), in_ * .8); float lx = (sd > .5 ? (i + step(0., dx)) * W : q.x) - (i + .5) * W, ld = s - D * .55; w *= .42 + 1.05 * exp(-(lx * lx + ld * ld) * .75);
  float cu = fract(x / W) * W, e = min(cu, W - cu), cw = .16 + .42 * h.z, k = 1. - sm(e + dx * .05, cw, cw + aw), f = sin((x + dx * .05) * 58. + 2.5 * sin(x * 9.)); return mix(w, vec3(.90, .52, .25) * (.60 + .24 * f), k * .92); }
#endif
#ifdef GROUP
in vec3 vQ;
#endif
// uP: rough f0 metal bump   uQ: gain sat varamt noise/em
vec3 bumpy(vec3 N, vec3 P, float h, float hx, float hy, float k, bool ff) {
  vec3 dx = dFdx(P), dy = dFdy(P), r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1); det *= ff ? 1. : -1.;
  vec3 g = sign(det) * ((hx - h) * r1 + (hy - h) * r2); return normalize(abs(det) * N - k * g);
}
#if 1
// scanned skins, one a layer: 0 old wood 1 plaster 2 worn paint 3 weathered metal 4 linen 5 coarse stone 6 snow 7 fired clay;  r g slope, b roughness, a tone, all about .5
uniform sampler2DArray uScan; uniform float uScanOn;
const float SZ[8] = float[8](.55, 1.5, .9, 1.6, .27, 1.3, 2., .8);
const vec4 SA[8] = vec4[8](vec4(.95, .62, .30, .30), vec4(.80, .55, .35, .55), vec4(.34, .60, .80, .45), vec4(.40, .75, .85, .60), vec4(.75, .55, .20, .15), vec4(.95, .62, .40, .60), vec4(.7, .2, .1, .2), vec4(.62, .75, .55, .55)); // slope, tone, roughness, tone of the wide pass
vec4 scan(int k, vec2 m, vec2 mx, vec2 my, float s) { s = 1. / (SZ[k] * s); return textureGrad(uScan, vec3(m * s, float(k)), mx * s, my * s); }
void skin(int k, vec2 m, vec2 mx, vec2 my, float seed, float k_, vec3 P, vec3 Ng, inout vec3 N, inout vec3 c, inout float rough) { // m: metres on the surface, y the long way
  float id = floor(seed * 255. + .5); if (k == 0) { m.y *= .40; mx.y *= .40; my.y *= .40; } m += vec2(fract(id * .618), fract(id * .414)) * 5.; vec4 a = scan(k, m, mx, my, 1.), b = scan(k, m + 1.7, mx, my, k == 0 ? 2.7 : 4.3), S = SA[k];
  vec2 sl = ((a.xy - .5) * 2. + (b.xy - .5) * (k == 0 ? .25 : 1.1)) * S.x * k_; N = bumpy(N, P, 0., -dot(sl, mx), -dot(sl, my), 1., true);
  float t = (a.a - .5) * 2. * S.y + (b.a - .5) * 2. * S.w, gr = sat((.60 - OPEN) * 1.25 + (.5 - b.a) * 1.6 + (.5 - a.a) * .5); c *= max(1. + t * k_, .12);
  if (k != 4) c = mix(c, c * vec3(.50, .45, .40), gr * .62 * k_);                      // what the rain does not reach stays dirty
  float du = sm(Ng.z, .35, .9) * (k == 2 || k == 3 || k == 0 ? .22 : .08) * k_ * sat(.4 + b.b); c = mix(c, vec3(.30, .265, .225), du); // dust on whatever faces up
  rough = clamp(rough + ((a.b - .5) * S.z + (b.b - .5) * S.z * .8 + gr * .22 + du * .8) * k_, .10, 1.); }
void lay(vec3 q, vec3 a, vec3 n, out vec2 m, out mat2 d, vec3 qx, vec3 qy) { // flat frames only, so that round things do not smear
  if (dot(a, a) < .1) a = abs(n.z) < .8 ? vec3(0., 0., 1.) : vec3(0., 1., 0.); vec3 e = normalize(cross(a, abs(a.z) < .8 ? vec3(0., 0., 1.) : vec3(1., 0., 0.))), f = cross(e, a); float na = abs(dot(n, a)), ne = abs(dot(n, e)), nf = abs(dot(n, f));
  vec3 u = nf > ne ? e : f, v = a; if (na > max(ne, nf)) { u = e; v = f; } m = vec2(dot(q, u), dot(q, v)); d = mat2(dot(qx, u), dot(qx, v), dot(qy, u), dot(qy, v)); }
#endif
void main() {
    #ifdef SPRAY
  float sv_ = vV; vec3 sn_ = vec3(0.);
  if (vSz > .26) { float n_ = clamp(floor(vSz / .15 + .5), 2., 6.), ce = 1. / n_; vec2 g_ = vec2(vU.x - .5, vU.y); float fw_ = length(fwidth(g_)) * n_, full = sm(fw_, .22, .60); // a big far leaf is really a spray of small ones
    if (full < 1.) { vec4 bst = vec4(-1.); for (int j = 0; j < 2; j++) { float fj = float(j), an = 1.1 * fj + 6.28 * vV; mat2 R_ = mat2(cos(an), sin(an), -sin(an), cos(an)); vec2 q_ = R_ * g_ * n_ + fj * 7.3 + vV * 31., i_ = floor(q_), f_ = q_ - i_ - .5; vec3 h_ = h3(i_ + fj * 53.); f_ -= (h_.xy - .5) * .30; vec2 ct = transpose(R_) * (i_ + .5 + (h_.xy - .5) * .30 - fj * 7.3 - vV * 31.) * ce;
        float in_ = .40 * sqrt(max(0., sin(3.1416 * clamp(ct.y, 0., 1.)))) - .30 * ce - abs(ct.x); if (in_ < 0.) continue; float a_ = h_.z * 6.283, ca = cos(a_), sa = sin(a_); f_ = mat2(ca, sa, -sa, ca) * f_; float s_ = 1. - abs(f_.y) / (.46 * max(0., 1. - pow(abs(f_.x) / .70, 1.7)) + 1e-3); if (s_ > 0. && h_.x + fj > bst.w) bst = vec4(h_.y, h_.z, f_.y, h_.x + fj); }
      if (bst.w < 0.) { if (full < .5 || h3(floor(g_ * n_ * 3.) + vV * 9.).x > full) discard; } else { sv_ = clamp(vV + (bst.x - .5) * .7 * (1. - full), 0., 1.); sn_ = (1. - full) * .55 * vec3(cos(bst.y * 6.283), sin(bst.y * 6.283), bst.z * 2.); } } }
  #endif
  OPEN = sat(vO); vec3 P = vP, V = normalize(uEye - P), N = normalize(vN), L = vL, c = uCol, em = vec3(0.); float dist = length(uEye - P), rough = uP.x, f0 = uP.y, metal = uP.z; bool ff = true;
  #ifdef TWO
  if (dot(N, V) < 0.) N = -N;
  #endif
  vec3 Ng = N, glit = vec3(0.); bool snow_ = false; bool inHall = P.x > 29.35 && P.x < 88.65 && P.y > 164.45 && P.y < 190.75 && P.z > 6.8 && P.z < 18.2;
  #ifndef ROOF
  if (uHallOn > .5 && ((P.x > 29.35 && P.x < 88.65 && P.y > 164.45 && P.y < 190.75 && P.z > 7.36 && P.z < 14.95) || (P.x > 54.6 && P.x < 63.4 && P.y > 171.7 && P.y < 179.3 && P.z >= 14.95 && P.z < 18.10))) discard;
  #endif
  #ifdef TEXD
    vec2 dx = dFdx(vU), dy = dFdy(vU); c = texture(uMap, vU).rgb;
    bool bm_ = dist < 42. && uP.w > 0.;
    float h0 = lum(c), h1 = bm_ ? lum(texture(uMap, vU + dx).rgb) : h0, h2 = bm_ ? lum(texture(uMap, vU + dy).rgb) : h0;
    if (dist < 9.5 && uP.w > 0. && uQ.w < .5) { vec2 u2 = vU * 3.7 + .31; float mn = lum(textureLod(uMap, u2, 8.).rgb) + .02, w = 1. - sm(dist, 3.5, 9.), a0 = lum(texture(uMap, u2).rgb), a1 = lum(texture(uMap, u2 + dx * 3.7).rgb), a2 = lum(texture(uMap, u2 + dy * 3.7).rgb); c *= mix(1., clamp(a0 / mn, .45, 1.7), .42 * w); w *= .30; h0 += a0 * w; h1 += a1 * w; h2 += a2 * w; } // the same skin again, finer, for close looks
    c = hsv(c, uQ.y, uQ.x * (1. - uQ.z * .5 + uQ.z * vV)) * uTint;
    if (bm_) N = bumpy(N, P, h0, h1, h2, uP.w * exp(-dist / 26.), ff);
    #ifdef SK
    if (uScanOn > 0. && dist < 38. && P.x > -95.) skin(SK, vU * 2., dx * 2., dy * 2., vV, uScanOn * (1. - sm(dist, 20., 38.)), P, Ng, N, c, rough);
    #endif
  #endif
  #ifdef PLAIN
    float v = 1. + uQ.z * (vV - .5); if (uQ.w > 0.) v += (fbm(P * uQ.x, 4, .5) - .5) * uQ.w * 1.3; c = uCol * max(v, 0.);
  #endif
  #ifdef PAL
    { float pap_ = 1.; rough = vA1.a; f0 = vA2.x; metal = vA2.y; float v = 1. + vA2.z * (vV - .5);
    #ifdef GROUP
    vec3 Pn = vQ;
    #else
    vec3 Pn = P;
    #endif
    if (vA2.w > 0. && dist < 52.) v += (fbm(Pn * vA3.x, 4, .5) - .5) * vA2.w * 1.3 * (1. - sm(dist, 32., 52.)); c = vA1.rgb * max(v, 0.); if (abs(vA3.w - 1.) < .5 && Ng.z > .35) c = mix(c, turf(P, dist), sm(Ng.z, .35, .6));
    { vec3 ddx = dFdx(P), ddy = dFdy(P), qx = dFdx(Pn), qy = dFdy(Pn); int kd = abs(vA3.z - 1.) < .5 ? 0 : int(vA3.w + .5); if (uScanOn > 0. && dist < 38. && (kd > 1 || abs(vA3.z - 1.) < .5)) { int kk = kd == 2 ? 0 : kd == 3 ? (vA1.b > vA1.r * 1.25 ? 7 : lum(vA1.rgb) < .16 ? 5 : 1) : kd == 5 ? 3 : kd == 6 ? 4 : kd == 0 ? 4 : 2; vec2 m_; mat2 d_; lay(Pn, vGr, Ng, m_, d_, qx, qy); float w_ = uScanOn * (1. - sm(dist, 20., 38.));
      if (kd > 1) skin(kk, m_, d_[0], d_[1], vV, w_, P, Ng, N, c, rough); else { vec4 s_ = scan(4, m_, d_[0], d_[1], 1.6), t_ = scan(1, m_ + vV * 9., d_[0], d_[1], .8); pap_ = mix(1., (.55 + .9 * t_.a) * (.75 + .5 * s_.a), w_); } }
    else if (kd > 1 && dist < 13. && dot(vGr, vGr) > 0.) { // close enough to touch
      float w = 1. - sm(dist, 5., 13.), fw = max(length(qx), length(qy)), h0 = feel(Pn, vGr, Ng, kd, fw), hx = feel(Pn + qx, vGr, Ng, kd, fw), hy = feel(Pn + qy, vGr, Ng, kd, fw), dp = kd == 2 ? .0016 : kd == 3 ? .0022 : kd == 4 ? .0007 : kd == 5 ? .0009 : .0005;
      vec3 r1 = cross(ddy, N), r2 = cross(N, ddx); float det = -dot(ddx, r1); vec3 g = sign(det) * ((hx - h0) * r1 + (hy - h0) * r2); N = normalize(abs(det) * N - dp * w * g);
      float d = (h0 - .5) * w; if (kd == 2) { c *= 1. + d * .75; c *= 1. - .35 * w * sm(h0, .30, .20); rough = clamp(rough + d * .25, .1, 1.); } else if (kd == 3) c *= 1. + d * .30; else if (kd == 5) { rough = clamp(rough + d * .55, .08, 1.); c *= 1. + d * .22; } else if (kd == 6) c *= 1. + d * .30; else { rough = clamp(rough + d * .45, .08, 1.); c *= 1. + d * .10; } } }
    if (vA3.z > .5) { if (vA3.z < 1.5) { float k_ = vA3.y * uGlow.x, on_ = vA3.y < .1 ? sm(uGlow.w - fract(vV * 7.31 + .17), 0., .06) : 0.; em = mix(vA1.rgb, vec3(.86, .50, .20), on_) * (fbm(Pn * 1.3, 2, .5) + .6 * vV) * mix(k_, .62, on_) * pap_;
      if (abs(Ng.z) < .35) { float cl = 1. - sm(dist, 45., 80.), lit_ = max(step(.3, vA3.y), on_); vec3 rm = room(Pn, Ng, normalize(uEye - P), dist) * (.72 + .5 * vV); vec3 e2 = rm * mix(vec3(.10, .13, .17) * uDayL * .30, mix(vec3(1.), vec3(1.10, .96, .80), uW.z) * mix(1.45, 1.75, uW.y + uW.z) * mix(1., .60, uW.x) * max(k_, .62 * on_) / .75, lit_); em = mix(em, e2, cl); c = mix(c, vA1.rgb * mix(.10, .52, lit_), cl); rough = mix(rough, .055 + .10 * pap_ * pap_ * uScanOn, cl); f0 = mix(f0, .05, cl); } } else { float nv = abs(dot(Ng, normalize(uEye - P))); em = vA1.rgb * vA3.y * uEm * (uEm > 1.5 ? 1. : uGlow.y) * mix(vec3(.74, .50, .28), vec3(1.10, 1.03, .96), sm(nv, .10, .88)) * mix(vec3(.50, .28, .13), vec3(1.16, 1.32, 1.60), sm(vV, .06, .94)); c *= .35; } } }
  #endif
  #if defined(PAL) && !defined(GROUP) && !defined(INST)
    if (abs(abs(P.y + 16.) - 2.2) < .10 && P.z > 1.4 && P.z < 6.0 && (P.x < -24. || P.x > 89.)) { // the sides of the tunnel mouth: coursed stone, as on the walls before it
      float rw = floor(P.z / .40), bx = P.x / .78 + .5 * mod(rw, 2.) + .13 * sin(rw * 5.1); vec2 f = vec2(fract(bx) * .78, fract(P.z / .40) * .40); vec3 h = h3(vec2(floor(bx), rw) + 37.); float e = min(min(f.x, .78 - f.x), min(f.y, .40 - f.y)) + .012 * (noise3(P * 14.) - .5), j = 1. - sm(e, .010, .030), n = fbm(P * 2.6, 4, .5), g = noise3(P * 38.);
      c = mix(vec3(.225, .212, .205), vec3(.150, .142, .150), h.x) * (.62 + .50 * n + .30 * g); c = mix(c, vec3(.052, .050, .050), j * .85); c = mix(c, vec3(.075, .098, .050), sm(n + .25 * h.y, .60, .82) * (1. - sm(P.z, 2.2, 4.6)) * .6); N = normalize(N + (h - .5) * .16 + vec3(g - .5, 0., n - .5) * .28); rough = .92; f0 = .02; metal = 0.; }
  #endif
  #ifdef PAL
    snow_ = vA1.r > .80 && vA1.a > .88 && vA3.z < .5;
  #endif
  #ifdef SNOWG
    snow_ = !inHall; if (snow_) c = vec3(.880, .905, .950); else { c = vec3(.14, .145, .15); rough = .65; }
  #endif
  if (inHall) snow_ = false;
  if (snow_) { float fw = length(fwidth(P)), k = exp(-dist / 34.);
    #ifdef GROUP
    vec3 S_ = vQ;
    #else
    vec3 S_ = P;
    #endif
    vec3 sx = dFdx(S_), sy = dFdy(S_); if (k > .03) N = bumpy(N, P, snowh(S_, fw), snowh(S_ + sx, fw), snowh(S_ + sy, fw), k, ff); c = vec3(.880, .905, .950) * (.955 + .06 * noise3(S_ * 3.)); rough = .93; f0 = .02; metal = 0.;
    if (uScanOn > 0. && dist < 28.) { vec2 m_; mat2 d_; lay(S_, vec3(0., 1., 0.), abs(Ng.y) > .8 ? vec3(0., 1., .1) : Ng, m_, d_, sx, sy); float w_ = uScanOn * (1. - sm(dist, 14., 28.)); vec4 a_ = scan(6, m_, d_[0], d_[1], 1.), b_ = scan(6, m_.yx + .7, d_[0].yx, d_[1].yx, .23); vec2 sl = ((a_.xy - .5) * 1.6 + (b_.yx - .5) * 1.0) * w_; N = bumpy(N, P, 0., -dot(sl, d_[0]), -dot(sl, d_[1]), 1., true); c *= 1. + ((a_.a - .5) * .6 + (b_.a - .5) * .35) * w_; } }
  #ifdef SNOWG
  { float fw = length(fwidth(P.xy)), s1 = fbm(vec3(P.xy * vec2(.045, .15) + 7., 3.), 5, .56), s2 = fbm(vec3(P.xy * vec2(.42, 1.5), 8.), 4, .55); c *= mix(.62, .90, sm(s1 * .62 + s2 * .38, .37, .60)); // what the wind has laid down in long streaks
    if (P.y < -20. && P.y > -230.) { float a = P.y > -28.5 ? abs(length(P.xy - vec2(53.8, -28.5)) - 5.2) : min(abs(P.x - 59.), abs(P.x - 48.6 - 10.4 * sm(-28.5 - P.y, 0., 22.))), w = max(.050, fw), k = .05 / w; // where sledges have run
      float hoof = sm(noise3(vec3(P.xy * vec2(4.6, 3.1), 2.)), .46, .66) * (1. - sm(a, .16, .42)) * (1. - sm(fw, .05, .3)); c *= 1. - .40 * k * exp(-pow((a - .5) / w, 2.)) - .10 * hoof - .13 * (1. - sm(a, .55, 1.5)); c *= 1. + .16 * k * exp(-pow((a - .62) / w, 2.)); } }
  #endif
  float rime = 0., furrow = 0., slush = 0.; // how much snow has settled here
  #ifdef ROOF
    { float x = fract(vU.x) - .5, fx = fwidth(vU.x), fy = fwidth(vU.y), far = sm(fx, .16, .60), h = sm(.29 - abs(x), 0., .22), n1 = fbm(P * .55, 4, .6), n2 = fbm(P * 6., 4, .6), run = noise3(vec3(floor(vU.x) * 3.7, vU.y * .5, 5.)), j = sm(fract(vU.y * 2.9), .90, .97) * (1. - sm(fy * 2.9, .2, .6));
      c = mix(vec3(.352, .185, .036), vec3(.195, .098, .022), sm(n2 + .3 * (run - .5), .35, .70)); c = mix(c, vec3(.050, .044, .036), .6 * sm(fbm(P * 1.5, 3, .5), .52, .74)); c *= (1. - .72 * j) * mix(.62, 1., max(h, far * .5)); float slide_ = .85 * sm(noise3(vec3(P.xy * .09, 4.)) * .8 + n1 * .2 + (run - .5) * .08, .70, .76); float lv = 1.62 - 1.75 * slide_ + (n2 - .5) * .34 + (run - .5) * .16 - 1.5 * (1. - sm(vU.y + (run - .5) * .55 + (n1 - .5) * 1.1, .35, 1.05)); rime = mix(sm(lv - h, -.10, .14), sat(.10 + 1.0 * lv), far); rough = .34; f0 = .045;
      #ifdef INST
      if (dist < 160.) { vec3 T_ = cross(dFdy(P), Ng) * dFdx(vU.x) + cross(Ng, dFdx(P)) * dFdy(vU.x); float l_ = length(T_); if (l_ > 1e-7) N = normalize(N - T_ / l_ * sign(dot(cross(dFdx(P), dFdy(P)), Ng)) * (-sign(x) * .75 * sm(abs(x), .02, .16) * (1. - sm(abs(x), .27, .30))) * (1. - rime) * (1. - far)); }
      #endif
      rime *= sm(Ng.z, .30, .55); furrow = (1. - h) * (1. - far); }
  #endif
  #ifdef MURAL
    { float fw = max(fwidth(vU.y), fwidth(vU.x)); vec4 m_ = mural(vU, vV, fw); c = m_.rgb; rough = mix(.62, .36, m_.a); f0 = mix(.035, .30, m_.a); metal = .55 * m_.a; }
  #endif
  #ifdef RELIEF
    { float w = max(fwidth(vU.x), fwidth(vU.y)), kd = uQ.x, k = exp(-dist / 40.); vec2 dx = dFdx(vU), dy = dFdy(vU); float h0 = carve(vU, kd, w), h1 = carve(vU + dx, kd, w), h2 = carve(vU + dy, kd, w), n = fbm(P * 2.1, 4, .55); N = bumpy(N, P, h0, h1, h2, (kd < 1.5 ? .075 : .055) * k * (1. - sm(w, .06, .20)), ff); c = mix(vec3(.112, .110, .106), vec3(.440, .428, .405), kd > 3.5 ? .52 + .38 * h0 : .18 + .82 * h0) * (.70 + .55 * n); c = mix(c, vec3(.045, .050, .050), .45 * sm(fbm(P * vec3(3.2, 3.2, .5), 3, .5), .52, .72)); rough = .80; f0 = .03;
      rime = kd < 1.5 ? sm(.62 - h0 + (fbm(P * 1.1, 4, .6) - .5) * 1.7, .02, .30) * .92 : 0.; }
  #endif
  #ifdef PAVE
    { vec2 p_ = P.xy, dx = dFdx(p_), dy = dFdy(p_), b = uQ.xy; float fw = max(length(dx), length(dy)), far = sm(fw / b.y, .10, .55), k = exp(-dist / 30.) * (1. - far); vec4 q0 = pave(p_, b, fw), q1 = k > .02 ? pave(p_ + dx, b, fw) : q0, q2 = k > .02 ? pave(p_ + dy, b, fw) : q0; float j0 = mix(q0.x, .93, far), n = fbm(vec3(p_ * .9, 3.), 4, .55), wt = sm(noise3(vec3(p_ * .22, 4.)), .40, .70), f0_ = drift(p_, 1. - j0), f1_ = k > .02 ? drift(p_ + dx, 1. - q1.x) : f0_, f2_ = k > .02 ? drift(p_ + dy, 1. - q2.x) : f0_;
      c = mix(uCol, uC1, q0.y) * (.78 + .34 * q0.z); c = mix(c, vec3(.030, .034, .037), .30 * n + .22 * (noise3(vec3(p_ * 31., 2.)) - .3)); c = mix(vec3(.022, .024, .026), c, j0); rime = inHall ? 0. : sm(f0_, uQ.z, uQ.w); slush = inHall ? 0. : sm(f0_, uQ.z - .16, uQ.z + .02); if (inHall) wt = 0.; c *= 1.18; slush *= 1. - rime; c = mix(c, vec3(.300, .318, .335) * (.75 + .5 * n), .72 * slush); rough = mix(.60, .24, max(slush * .8, wt * j0 * (1. - .6 * n))); f0 = .04; c *= 1. - .30 * wt;
      if (k > .02) { float g = .0025 * noise3(vec3(p_ * 40., 7.)); N = bumpy(N, P, q0.x * (.010 + .004 * q0.w) + g + .075 * rime, q1.x * (.010 + .004 * q1.w) + .0025 * noise3(vec3((p_ + dx) * 40., 7.)) + .075 * sm(f1_, uQ.z, uQ.w), q2.x * (.010 + .004 * q2.w) + .0025 * noise3(vec3((p_ + dy) * 40., 7.)) + .075 * sm(f2_, uQ.z, uQ.w), k * (1. - .7 * rime), ff); } rime *= sm(OPEN, .22, .50); }
  #endif
  #if defined(PAL) && !defined(TRAIN) && !defined(GROUP)
    if (!snow_ && vA3.z < .5 && metal < .7) { float up = Ng.z; { float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), nr_ = 1. - sm(dist, 10., 34.); bool vault_ = P.y > 2.12 && P.y < 16.9 && P.z > 3.1 && P.z < 13.2 && abs(P.x - 59.) < 22. && up < .5;
      if (hi - lo < .30 * hi && rough > .6) { // grey stone: laid in blocks where it is wall, each with a tone of its own
        float l0 = lum(c), n5 = fbm(P * 2.7, 5, .6), n6 = noise3(P * 60.); vec2 q_ = vec2(abs(Ng.x) > abs(Ng.y) ? P.y : P.x, P.z); float in_ = 1.;
        if (vault_) { float x_ = P.x - 59., ax = abs(x_), xc = ax < 5. ? 0. : (ax < 14.5 ? 10.2 : 19.4) * sign(x_), rr = ax < 5. ? 2.7 : ax < 14.5 ? 2.1 : 1.7, z_ = P.z - 3.05 - (ax < 5. ? 3.9 : ax < 14.5 ? 3.3 : 2.9); q_ = vec2(P.y, z_ < 0. ? z_ : rr * atan(z_, max(abs(P.x - xc), 1e-3))); in_ = mix(.42, 1., sm(min(P.y - 2.1, 16.9 - P.y), 6.5, .3)); }
        #ifndef INST
        if (vault_ || abs(up) < .5) { vec2 b_ = vault_ ? vec2(.34, .105) : vec2(1.18, .372); float r_ = floor(q_.y / b_.y), u_ = q_.x / b_.x + (vault_ ? .5 : .37 + .21 * h3(vec2(r_, 3.)).x) * mod(r_, 2.); vec2 i_ = vec2(floor(u_), r_), e_ = (.5 - abs(vec2(fract(u_), fract(q_.y / b_.y)) - .5)) * b_; vec3 h_ = h3(i_ + 31.); float w_ = max(fwidth(q_.x), fwidth(q_.y)), d_ = min(e_.x, e_.y) + (n6 - .5) * .003, j_ = sm(d_, .003 - w_ * .5, .008 + w_), fr = 1. - sm(w_ / b_.y, .12, .5);
          l0 *= 1. + (h_.x - .5) * (vault_ ? .50 : .34); c *= .0; c += l0; j_ = mix(1., j_, fr); l0 *= mix(.34, 1., j_); if (nr_ > .02) { float g_ = .006 * sm(d_, 0., .016) * fr; N = bumpy(N, P, g_, g_ + dFdx(g_), g_ + dFdy(g_), nr_, ff); } l0 *= 1. - .30 * fr * sm(h_.y, .80, .95) * sm(.05 - d_, 0., .04); }
        #endif
        vec3 st = vault_ ? vec3(1.10, 1., .88) : vec3(1.30, 1.22, 1.08); c = l0 * mix(st, vec3(1.02, 1., .96), sm(n5, .42, .64)) * (.74 + .52 * n5) * (1. + .22 * nr_ * (n6 - .5)); // weathered: warm where rain does not reach, dark under ledges
        float gr_ = sm(.62 - OPEN + (n5 - .5) * .5, 0., .42), dr_ = noise3(vec3(q_.x * 9., q_.y * .55, 3.)) * .6 + noise3(vec3(q_.x * 31., q_.y * 1.3, 5.)) * .4; c = mix(c, c * vec3(.52, .49, .44), (vault_ ? .10 : .55) * gr_) * in_; if (up < .5 && !vault_) c *= 1. - .30 * sm(dr_, .54, .74); rough = min(.95, rough + .05); if (nr_ > .02) { float g0 = .0022 * noise3(P * 38.) + .004 * n5; N = bumpy(N, P, g0, g0 + dFdx(g0), g0 + dFdy(g0), nr_ * .7, ff); } }
      else if (up < .5 && rough > .60 && c.r > c.g * 4. && c.r > .1) { // lime wash, red: one quiet colour, run only below the coping, damp at the foot
        float w = fbm(vec3(P.xy * .13, P.z * .17) + 3., 4, .5), f = fbm(vec3(P.xy * 1.7, P.z * 1.5), 4, .55), hx = abs(Ng.x) > abs(Ng.y) ? P.y : P.x; float pa_ = fbm(vec3(hx * .34, P.z * .42, 11.), 4, .55); c = mix(vec3(.139, .0272, .0226), vec3(.176, .0385, .0305), sm(pa_, .30, .70)) * (.88 + .24 * w) * (.90 + .20 * f); vec3 pt = h3(floor(vec2(hx / 2.3 + f * .8, P.z / 1.7 + w))); c *= 1. + (pt.x - .5) * .07;
        float top_ = P.y > 1. && P.y < 21. ? 13.35 : 5.9, dn = top_ - P.z, st_ = noise3(vec3(hx * 2.6, 1., 7.)) * .65 + noise3(vec3(hx * 8.3, 2., 7.)) * .35, len = .5 + 3.2 * sm(noise3(vec3(hx * .8, 4., 4.)), .35, .8); c = mix(c, vec3(.066, .0118, .0112), .74 * sm(st_, .47, .64) * (1. - sm(dn, len * .3, len)) * step(0., dn));
        float ft = P.y < 1.9 && P.y > -12. ? P.z - 4.55 : P.z + .67; c = mix(c, vec3(.200, .098, .078), .42 * (1. - sm(ft + (f - .5) * .7, .1, .95))); if (nr_ > .02) { float g0 = .0016 * noise3(P * 130.) + .0030 * noise3(P * 41.) + .010 * f; N = bumpy(N, P, g0, g0 + dFdx(g0), g0 + dFdy(g0), nr_, ff); c *= 1. + nr_ * .16 * (noise3(P * 90.) - .5); } rough = .93; f0 = .022; }
      else if (c.r > c.g * 3. && c.r > .03 && rough > .5) { float w = fbm(P * vec3(.9, .9, .35) + 5., 4, .55), k = fbm(P * vec3(24., 24., 1.3), 3, .55), f = fbm(P * vec3(7., 7., 2.2) + 2., 4, .6), n = 1. - sm(dist, 14., 40.); c = mix(c, lum(c) * vec3(1.9, .62, .52), .30) * mix(.60, 1.25, sm(w, .3, .7)); c = mix(c, vec3(.150, .085, .064), .55 * sm(w * .45 + f * .55, .53, .66)); c *= 1. - n * .5 * sm(k, .60, .72); rough = mix(.50, .88, sm(f * .6 + w * .4, .36, .62)); f0 = .028; } } // old oil paint
      if (up > .45) rime = sm(up + (fbm(P * 2.3, 5, .62) - .5) * .75, .66, .84) * sm(OPEN, .44, .76); }
  #endif
  #if defined(RELIEF)
    if (uQ.x > 1.5 && Ng.z > .45) rime = sm(Ng.z + (fbm(P * 2.3, 5, .62) - .5) * .75, .66, .84);
  #endif
  #if defined(PAL) || defined(SNOWG) || defined(INST)
  { float s_ = snow_ ? 1. : rime; if (s_ > .004) L = mix(L, lum(L) * vec3(.965, 1., 1.05), .85 * s_ * uW.x); L += (snow_ ? .30 : .18) * uW.x * wglow(P); }
  { float a_ = abs(abs(P.x - 59.) - (P.y > 0. ? 2.34 : 2.67)); if (a_ < .16 && P.y < 130. && P.y > -70. && !snow_) rime *= sm(fbm(P * vec3(2.2, 1.1, 1.) + 4., 4, .6), .44, .58); } // the kerb shows through here and there
  #endif
  if (inHall) { rime = 0.; snow_ = false; }
  if (rime > .004) { float fw = length(fwidth(P)), k = exp(-dist / 34.); vec3 M_ = N; if (k > .03) M_ = bumpy(Ng, P, snowh(P, fw), snowh(P + dFdx(P), fw), snowh(P + dFdy(P), fw), k, ff); N = normalize(mix(N, M_, rime * (furrow > 0. ? .45 : 1.))); c = mix(c, vec3(.76, .80, .85) * (.90 + .14 * noise3(P * 2.7)) * (1. - .20 * furrow), rime); rough = mix(rough, .92, rime); f0 = mix(f0, .02, rime); metal *= 1. - rime; if (rime > .6) snow_ = true; }
  #ifdef COBB
    { vec2 p_ = P.xy, dx = dFdx(p_), dy = dFdy(p_); float fw = max(length(dx), length(dy)), far = sm(fw, .005, .024), k = exp(-dist / 24.) * (1. - far); vec4 q0 = cob(p_); float gr = noise3(vec3(p_ * 75., 1.)), wt = sm(noise3(vec3(p_ * .55, 4.)), .40, .62);
      vec3 st = mix(vec3(.105, .104, .108), vec3(.255, .243, .232), q0.z); st = mix(st, vec3(.225, .165, .140), step(.86, q0.w) * .6); st *= (.72 + .56 * gr) * mix(1., .62, wt); st = mix(st, vec3(.145, .140, .140), far);
      float cv = noise3(vec3(p_ * .42, 7.)) * .62 + noise3(vec3(p_ * 2.3, 9.)) * .30 + noise3(vec3(p_ * 11., 3.)) * .14, tr = sm(cv - .055 * q0.y, .545, .625), jt = (1. - q0.y) * (1. - far) * (.35 + .65 * sm(noise3(vec3(p_ * 1.1, 12.)), .30, .62)) + .20 * far; // trodden snow lies in patches, and in every joint
      vec3 sn = vec3(.70, .735, .79) * (.86 + .22 * noise3(vec3(p_ * 5., 6.))); c = mix(st, mix(vec3(.050, .048, .050), sn * .55, .55 * tr + .28), jt); c = mix(c, sn, tr); rough = mix(mix(.62, .30, wt * q0.y), .90, max(tr, jt * .8)); f0 = mix(.045, .02, tr);
      if (k > .02) { vec4 q1 = cob(p_ + dx), q2 = cob(p_ + dy); float h0 = q0.x, h1 = q1.x, h2 = q2.x; vec3 g0 = vec3(p_ * 7., 5.); float m = tr * .85, b0 = .006 * noise3(g0) + .0012 * gr; h0 = mix(h0, b0 + .008, m); h1 = mix(h1, .006 * noise3(vec3((p_ + dx) * 7., 5.)) + .0012 * noise3(vec3((p_ + dx) * 75., 1.)) + .008, m); h2 = mix(h2, .006 * noise3(vec3((p_ + dy) * 7., 5.)) + .0012 * noise3(vec3((p_ + dy) * 75., 1.)) + .008, m); N = bumpy(N, P, h0, h1, h2, k, ff); }
      if (uScanOn > 0. && dist < 34.) { float w_ = uScanOn * (1. - sm(dist, 18., 34.)), id = q0.w; vec3 c_ = c; vec2 r_ = mat2(cos(id * 6.28), sin(id * 6.28), -sin(id * 6.28), cos(id * 6.28)) * p_; mat2 R_ = mat2(cos(id * 6.28), sin(id * 6.28), -sin(id * 6.28), cos(id * 6.28)); vec4 s_ = scan(5, r_ + id * 9., R_ * dx, R_ * dy, .42), t_ = scan(1, r_ + id * 5., R_ * dx, R_ * dy, .30), z_ = scan(6, p_, dx, dy, .6), y_ = scan(6, p_ + 3., dx, dy, .17); // every stone cut from its own place
        float on = (1. - tr) * (1. - jt) * w_; vec2 sl = transpose(R_) * ((s_.xy - .5) * 2.6 + (t_.xy - .5) * 1.2) * on + ((z_.xy - .5) * 1.5 + (y_.xy - .5) * .9) * max(tr, jt * .7) * w_;
        N = bumpy(N, P, 0., -dot(sl, dx), -dot(sl, dy), 1., true); c *= max(1. + ((s_.a - .5) * 1.7 + (t_.a - .5) * 1.1) * on, .2); c *= 1. + (y_.a - .5) * .7 * tr * w_; rough = clamp(rough + ((s_.b - .5) * .55 + .05) * on, .16, 1.); } }
  #endif
  #ifdef CREAM
    float n0 = fbm(P * 2.2, 5, .7), town_ = step(20., abs(P.x)), lo_ = sat((.15 - P.z) * .22) * (1. - town_), kk = sat((n0 + lo_ - .60 - .16 * town_) * 9.); c = mix(vec3(.6867, .5972, .4793), texture(uMap, vU).rgb * vec3(1., .6939, .4793), kk) * (n0 * .5 + .72);
  #endif
  #ifdef GLASS
    float g0 = fbm(P * 1.3, 2, .5); em = uCol * (g0 + .6 * vV) * uQ.w;
  #endif
  #ifdef VEND
    c = texture(uMap, vU).rgb; em = c * 1.1 * step(.46, vU.y) * step(vU.y, .95) * step(.07, vU.x) * step(vU.x, .93);
  #endif
  #ifdef PAPER
    { vec2 q = vU; float nv = abs(dot(N, V)); em = c * uGlow.z * mix(vec3(.62, .40, .24), vec3(1.12, 1.04, .94), sm(nv, .05, .95)); 
    #ifdef INST
    { vec2 q_ = vec2(fract(vU.x) - .5, vU.y - .40); float k_ = 1. - sm(length(q_ * vec2(1.75, 1.35)), .06, .88); em *= mix(vec3(.50, .27, .12), vec3(1.16, 1.34, 1.62), k_) * (.94 + .12 * noise3(vec3(vU * 9., 3.))); }
    #endif
    c *= .45; }
  #endif
  #ifdef BLOOM
    L += lum(lampat(P)) * vec3(1.42, .98, 1.10) * (.75 - .55 * Ng.z) * 1.15; L = mix(L, lum(L) * vec3(1.50, 1.03, 1.24), .60) * 1.14;
  #endif
  #ifdef LEAF
    #ifndef BLOOM
    L += lampat(P) * (.5 - .4 * Ng.z) * .35;
    #endif
    float vv_ = vV;
    #ifdef SPRAY
    vv_ = sv_; N = normalize(N + sn_);
    #endif
    c = vv_ < .62 ? mix(uCol, uC1, vv_ / .62) : mix(uC1, uC2, (vv_ - .62) / .38);
  #endif
  #ifdef ROAD
    float xc = P.x < 12. ? 0. : P.x < 42. ? 25.2 : 58., on = step(abs(P.x - xc), 2.32) * (1. - sm(abs(P.z + .145 * P.y - .02), .05, .09)) * sm(P.y, -12., -10.5);
    vec3 pd = texture(uMap2, vec2((P.x - xc) / 4.64 * (xc > 12. && xc < 42. ? -1. : 1.) + .5, fract((P.y + 12. + xc * .43) / 60.))).rgb * on; float pu = pd.r, dm = pd.g; bool mir_ = uReflOn > .5 && on > .5;
    vec2 ru = P.xy / 3.1, dx = dFdx(ru), dy = dFdy(ru); c = texture(uMap, ru).rgb; float h0 = lum(c), h1 = lum(texture(uMap, ru + dx).rgb), h2 = lum(texture(uMap, ru + dy).rgb);
    c = hsv(c, .55, 2.) * vec3(1., .8796, .7758); c = mix(c, c * vec3(.42, .42, .5), dm * .5); c = mix(c, c * vec3(.16, .17, .2), pu);
    N = bumpy(N, P, h0, h1, h2, .006 * (.75 - .72 * pu) * exp(-dist / 26.), ff); rough = max(.72 - .36 * dm - .7 * pu, .015); if (mir_) ENVK = (1. - pu) * (1. - .85 * dm);
  #endif
  #ifdef BEACH
    float wet = sm(P.y + .25 * sin(P.x * .4), 57.8, 58.9); vec2 ru = P.xy / 2.2, dx = dFdx(ru), dy = dFdy(ru); c = texture(uMap, ru).rgb; float h0 = lum(c), h1 = lum(texture(uMap, ru + dx).rgb), h2 = lum(texture(uMap, ru + dy).rgb);
    N = bumpy(N, P, h0, h1, h2, .010 * exp(-dist / 26.), ff); c *= vec3(1.12, 1.16, 1.12) * (.93 + .14 * fbm(vec3(P.xy * .35, 2.), 3, .5)); c = mix(c, vec3(.2542, .1845, .1329), wet * .38); rough = .9 - wet * .72;
  #endif
  #ifdef ROAD
    if (uScanOn > 0. && dist < 60.) { float w_ = uScanOn * (1. - sm(dist, 30., 60.)) * (1. - pu); vec3 c_ = c; skin(5, P.xy, dFdx(P.xy), dFdy(P.xy), 0., w_, P, vec3(0.), N, c_, rough); c = mix(c, c_, .8); }
  #endif
  #ifdef FALLEN
    if (Ng.z > .72) { vec4 pt = petals(P.xy, petd(P.xy) * sm(Ng.z, .72, .9)); c = mix(c, pt.rgb, pt.a); rough = mix(rough, .7, pt.a); f0 = mix(f0, .02, pt.a); N = normalize(mix(N, Ng, pt.a));
    #ifdef ROAD
    pu *= 1. - pt.a; dm *= 1. - pt.a;
    #endif
    }
  #endif
  float back = dot(Ng, -SUN), sh = 0.;
  #if !defined(TRAIN) && !defined(UNLIT)
  if (uGust.w != 0. && uW.x < .995 && abs(P.y + 16.) < 14.) { float s = sign(uGust.w), k = uW.z + .5 * uW.y; vec3 q = P - vec3(uGust.x + s * 13., -16., 5.4); float d = length(q), cs = (q.x * s - q.z * .10) / d; // the head lamp down the line, and the lit windows on the embankment
    #ifdef BLOOM
    const vec3 HL = vec3(1.02, .80, .84), WL = vec3(1.05, .76, .80);
    #else
    const vec3 HL = vec3(1., .80, .52), WL = vec3(1., .62, .30);
    #endif
    L += k * HL * sm(cs, .86, .985) * max(dot(Ng, -q / d), .06) * 75. / (d * d * .35 + 30.); float sd = abs(P.y + 16.) - 1.36; if (sd > 0. && P.z > .9) L += k * WL * .55 * sm(14.2 - abs(P.x - uGust.x), 0., 1.6) * exp(-sd * .55) * sat(.25 + .75 * dot(Ng, vec3(0., -sign(P.y + 16.), .35))) * (.7 + .3 * cos((P.x - uGust.x) * 2.99)); }
  #endif
  #ifdef TRAIN
    float tn = sm(P.x, uTun.x, uTun.y) * (1. - sm(P.x, uTun.z, uTun.w)); L = mix(L * .05 + vec3(.20, .125, .062) * sat(lum(L) * 1.2 + .45), L, tn);
    if (tn < 1.) { vec3 t_ = vec3(P.x - uTunO, P.y + 16., P.z - 2.1); float k0 = floor(t_.x / 7.); for (int i = -1; i < 3; i++) { float k_ = k0 + float(i), s_ = mod(k_, 2.) < .5 ? 1. : -1.; vec3 v = vec3(k_ * 7., s_ * 1.98, 2.86) - t_; float d2 = dot(v, v); L += (1. - tn) * vec3(1., .60, .28) * 1.5 * (max(dot(Ng, v) / sqrt(d2), 0.) + .10) / (d2 * .55 + .5) * sm(t_.z, 1.0, 1.7) * (1. - .85 * sm(t_.z, 3.0, 3.5)); } }
    { vec3 q = P - vec3(uGust.x, -16., 2.1); float inn = sm(1.338 - abs(q.y), 0., .012) * step(abs(q.x), 13.25) * sm(q.z, .96, 1.) * (1. - sm(q.z, 3.8, 3.95)), hx = abs(fract(q.x / 2.1 + .5) - .5) * 2.1; L += inn * vec3(.46, .295, .15) * (1. + 1.3 * uW.z + .5 * uW.y) * (.55 + .45 * max(Ng.z, 0.)) * (.62 + .38 * exp(-hx * hx * 1.6)) * mix(.75, 1.2, sm(q.z, 1.4, 3.3)); }
  #endif
  #ifdef THIN
    sh = vS * sun(P, back > 0. ? Ng : -Ng, 2.4);
    vec3 E = SUNC / 3.14159 * sh; vec3 col = c * uC2T * THIN * (max(-back, 0.) * E + L) + (1. - THIN) * lit(P, N, V, c, rough, f0, 0., L, sh);
  #elif defined(UNLIT)
    vec3 col = c * (AMB * .75 + SUNC / 3.14159 * .35);
  #else
    if (back > -.02) sh = vS * sun(P, Ng, 2.4);
    #ifdef TRAIN
    sh *= tn;
    #endif
    if (snow_ && dist < 30.) glit = spark(P, Ng, V, dist, L, sh);
    vec3 col = lit(P, N, V, c, rough, f0, metal, L, sh) + glit; if (snow_) col += c * max(-dot(N, -SUN) + .25, 0.) * 0. + c * SUNC / 3.14159 * sh * .10;
  #endif
  #ifdef ROAD
    if (mir_) { vec4 rc = uReflP * vec4(P, 1.); vec2 ruv = rc.xy / rc.w * .5 + .5 + (N.xy - Ng.xy) * vec2(.10, .25) * (1. - dm * .4); float nv = max(dot(N, V), 0.), F = .04 + .96 * pow(1. - nv, 5.); float rr = max(.62 - .36 * dm - .7 * pu, 0.);
      vec3 rf = textureLod(uRefl, ruv, rr * 7.).rgb; col += rf * F * mix(.05 + .12 * dm, 1., sat(pu * 1.5)) * (1. - rr * .7) * (uReflOn * 2. - 1.); }
  #endif
  #ifdef BEACH
    { float nv = max(dot(Ng, V), 0.); col += sky(reflect(-V, Ng), 3.) * (.02 + .5 * pow(1. - nv, 5.)) * wet * .8; }
  #endif
  col += em;
  #ifdef TRAIN
  O = vec4(fog(col, dist, 520.), 1.);
  #else
  O = vec4(veil(fog(col, dist, 520.), P, dist) * uExt, 1.);
  #endif
}`;
SEA.glsl.glaze = `
in vec3 vP, vN, vL; in vec2 vU; in float vV, vS, vO; layout(location = 0) out vec4 O; flat in vec4 vA1, vA2, vA3; uniform float uEm;
#ifdef GROUP
in vec3 vQ;
#endif
void main() { vec3 V = normalize(uEye - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float nv = max(dot(N, V), 0.), F = .05 + .95 * pow(1. - nv, 5.), d = length(uEye - vP); vec3 R = reflect(-V, N), H = normalize(V - SUN);
  vec3 e = sky(vec3(R.xy, abs(R.z)), 2.) * mix(.22, 1., sat(R.z * 3. + .55)) * mix(.35, 1., sat(vO * 1.1)); float open_ = 1.;
  #ifdef TRAIN
  { float in_ = step(abs(uEye.y + 16.), 1.45) * step(abs(uEye.x - uGust.x), 13.3), hole = 1. - sm(vP.x, uTun.x, uTun.y) * (1. - sm(vP.x, uTun.z, uTun.w)); open_ = 1. - hole; e = mix(e * open_, vec3(.20, .135, .075) * (.25 + .9 * hole + .9 * uW.z), in_); } // from a seat the panes mirror the car, not the sky
  #endif
  float a = vA3.y * .8; vec3 c = e * F * uExt + vA1.rgb * a * (vL + .04) * uExt + SUNC * pow(max(dot(N, H), 0.), 900.) * 14. * vS * sun(vP, N, 1.6) * uExt * open_; O = vec4(c, sat(a + F * .7)); }`;
SEA.glsl.depth = `in vec3 vP; uniform float uHallOn; out vec4 O; void main() {
#ifndef ROOF
if (uHallOn > .5 && ((vP.x > 29.35 && vP.x < 88.65 && vP.y > 164.45 && vP.y < 190.75 && vP.z > 7.36 && vP.z < 14.95) || (vP.x > 54.6 && vP.x < 63.4 && vP.y > 171.7 && vP.y < 179.3 && vP.z >= 14.95 && vP.z < 18.10))) discard;
#endif
O = vec4(1.); }`;
// ---------------------------------------------------------------- sea
SEA.glsl.seaV = `out vec3 vP; uniform float uSeaZ; void main() { vP = vec3(position.xy, uSeaZ); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.seaF = `
in vec3 vP; layout(location = 0) out vec4 O; void main() { float d = length(uEye - vP); O = vec4(fog(vec3(.80, .84, .90) * (.9 + .2 * noise3(vec3(vP.xy * .02, 1.))) * (AMB * .95 + uSkyL * .5), d, 520.) * uExt, 1.); }`;
SEA.glsl.brookV = `in vec3 kk; out vec3 vP, vK; void main() { vP = position; vK = kk; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
SEA.glsl.brookF = `
in vec3 vP, vK; layout(location = 0) out vec4 O; // kk: 0 pool / 1 falling, metres since the last sill, metres across
void main() { vec3 P = vP, V = normalize(uEye - P), N = vec3(0., 0., 1.); float t = uT, d = length(uEye - P), sh, fo; vec3 c; if (P.y > 41.6 && P.y > 44.6 + 1.5 * nz(vec3(P.x * .9, P.y * .5, 3.)).x + .7 * nz(vec3(P.xy * 2.6, 8.)).x - 1.1 * pow(abs(P.x - 93.5) / 1.8, 2.)) discard;
  if (vK.x > 1.5) { vec4 a = nz(vec3(P.x * 2.6, (P.y - t * .8) * 1.3, t * .25)), b = nz(vec3(P.x * 7., (P.y - t * 1.1) * 3.4, t * .5)); float e = 1. - abs(vK.z) + .30 * nz(vec3(P.xy * 1.15, 2.)).x + .14 * nz(vec3(P.xy * 3.6, 5.)).x - sm(vK.y, 7.8, 9.5); if (e < .16) discard; float k = exp(-vK.y * 1.5), dp = sm(e, .16, .62);
    N = normalize(vec3(-(a.yz * .10 + b.yz * .07) * (1. + 2. * k) * exp(-d / 30.), 1.)); fo = sm(k * 1.1 + a.x * .55 + b.x * .5, .50, .8) + .55 * sm(.22 - e + .05 * b.x, -.02, .05); fo = sat(fo); c = mix(mix(vec3(.33, .27, .215), vec3(.11, .235, .225), dp * (.62 + .3 * k)), vec3(.84, .90, .93), fo); }
  else if (vK.x > .5) { N = vec3(0., 1., 0.); vec4 a = nz(vec3(P.x * 9., P.z * 1.3 + t * 4.2, t * .3)), b = nz(vec3(P.x * 26., P.z * 2.6 + t * 6.5, 4.)); float w = sat(.52 + a.x * .8 + b.x * .7); float fr_ = sm(d, 9., 30.); fo = mix(sm(w, .34, .78), .80, fr_); c = mix(vec3(.13, .23, .25), vec3(.80, .88, .93), fo); N = normalize(vec3(a.y * .25, 1., .35)); }
  else { vec4 a = nz(vec3(P.x * 2.1, (P.y - t * .75) * 1.0, t * .22)), b = nz(vec3(P.x * 5.3 + 3., (P.y - t * .95) * 2.6, t * .4)); float k = exp(-vK.y * .9), fade = exp(-d / 34.); N = normalize(vec3(-(a.yz * .10 + b.yz * .05) * (1. + 2.2 * k) * fade, 1.)); float l = nz(vec3(P.x * 6., (P.y - t * .8) * 4.2, t * .7)).x + .6 * nz(vec3(P.x * 14., (P.y - t * .8) * 10., t)).x; fo = sm(k * 1.15 + l * .75 - .18 * smoothstep(0., 3., vK.y), .52, .8); float edge = sm(vK.z, .0, .55) * sm(3.2 - vK.z, 0., .55); c = mix(mix(vec3(.10, .13, .10), vec3(.028, .105, .095), edge), vec3(.78, .86, .90), fo);
    float cl = sm(nz(vec3(P.x * .8, (P.y - t * .5) * .45, 9.)).x + .35 * nz(vec3(P.x * 2.3, (P.y - t * .5) * 1.4, 2.)).x, -.02, .34); float ic = sm(1.35 - min(vK.z, 3.2 - vK.z) * 1.9 + cl * .8, .55, .72); c = mix(c, vec3(.74, .79, .86), ic); fo = max(fo, ic); }
  sh = sun(P, vec3(0., 0., 1.), 3.); float nv = max(dot(N, V), .02), F = (.03 + .97 * pow(1. - nv, 5.)) * (1. - fo * .85) * (vK.x > 1.5 ? .55 : 1.); vec3 R = reflect(-V, N); vec3 L = AMB * mix(vK.x > 1.5 ? .95 : .42, vK.x > 1.5 ? .95 : .75, fo), H = normalize(V - SUN);
  vec3 col = c * (max(dot(N, -SUN), 0.) * sh * SUNC / 3.14159 + L) * (1. - F) + sky(vec3(R.xy, abs(R.z) + .12), 4.) * F * .62 + SUNC * pow(max(dot(N, H), 0.), 520.) * 5. * sh * (1. - fo) + lampat(P) * (c * .6 + F * .5); O = vec4(veil(fog(col, d, 520.), P, d) * uExt, 1.); }`;
SEA.glsl.undV = `out vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.undF = `in vec3 vP; layout(location = 0) out vec4 O; void main() { float n = fbm(vec3(vP.xy * 1.3, 3.), 3, .5); float d = length(uEye - vP); O = vec4(veil(fog(vec3(.70, .75, .84) * (.85 + .3 * n) * (AMB * .55 + uSkyL * .9), d, 520.), vP, d + 6.) * uExt, 1.); }`;
SEA.glsl.skyV = `out vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 1., 1.); }`;
SEA.glsl.skyF = `in vec2 vQ; uniform mat4 uInv; uniform vec4 uMet, uMet2; layout(location = 0) out vec4 O; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); vec3 d = normalize(a.xyz / a.w - uEye); float u = max(d.z, 0.); vec2 p = d.xy / (u + .13) + vec2(uT * .012, uT * .005); float n = fbm(vec3(p * .62, uT * .004), 7, .56), m = fbm(vec3(p * .25, 9.), 3, .5), q = sm(n * .65 + m * .35, .40, .60);
  vec3 lo = uW.x * vec3(.355, .405, .440) + uW.y * vec3(.040, .054, .088) + uW.z * vec3(.0075, .0105, .0185), hi = uW.x * vec3(.520, .575, .610) + uW.y * vec3(.150, .190, .275) + uW.z * vec3(.0250, .0335, .0540); vec3 c = mix(lo, hi, q); float k = max(dot(d, -SUN), 0.); c += (uW.x * vec3(.20, .17, .13) + uW.z * vec3(.030, .036, .046)) * pow(k, 14.) * (.35 + .65 * q);
  O = vec4(mix(c, HAZE, exp(-9. * u)) * uExt, 1.); }`;
// ---------------------------------------------------------------- painted animals
SEA.glsl.cardV = `
uniform vec4 uCell; uniform vec3 uAt; uniform vec4 uRot; uniform vec4 uK; uniform float uKind; out vec2 vU; out vec3 vP;
void main() { // uCell: px ox oy scale   uRot: yaw tilt roll flip   uK: tail breath
  float X = position.x * uCell.x, Y = (1. - position.y) * uCell.x; vec2 d = vec2(0.);
  #define c1(a) clamp(a, 0., 1.)
  if (uKind < .5) { float s = X < 175. ? 1. : 0.; d += uK.x * s * vec2(74. * pow(c1((Y - 215.) / 265.), 1.8), -9. * pow(c1((Y - 215.) / 265.), 3.)); d.y -= clamp((258. - Y) / 300., 0., 1.2) * 4. * uK.y; }
  else if (uKind < 1.5) d.y -= clamp((472. - Y) / 300., 0., 1.2) * 4. * uK.y;
  else if (uKind < 2.5) { d.x += uK.x * 46. * pow(c1((Y - 322.) / 158.), 1.7); d.y -= clamp((327. - Y) / 300., 0., 1.2) * 3.5 * uK.y; }
  else if (uKind < 3.5) d.y -= clamp((412. - Y) / 300., 0., 1.2) * 2.5 * uK.y;
  vec3 v = vec3((X + d.x - uCell.y) * uCell.w * uRot.w, 0., (uCell.z - Y - d.y) * uCell.w);
  float c = cos(uRot.z), s = sin(uRot.z); v = vec3(c * v.x + s * v.z, 0., -s * v.x + c * v.z);
  c = cos(uRot.y); s = sin(uRot.y); v = vec3(v.x, -s * v.z, c * v.z); c = cos(uRot.x); s = sin(uRot.x); v = vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
  vP = uAt + v; vU = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
SEA.glsl.cardF = `
in vec2 vU; in vec3 vP; uniform sampler2D uMap; uniform vec4 uPose; uniform vec3 uTint; uniform float uHaze, uAlpha; layout(location = 0) out vec4 O; // uPose: n a b mix
vec4 cub(vec2 uv) { vec2 sz = vec2(textureSize(uMap, 0)), dx = dFdx(uv) * sz, dy = dFdy(uv) * sz; if (max(dot(dx, dx), dot(dy, dy)) > .8) return texture(uMap, uv);
  vec2 q = uv * sz - .5, f = fract(q); q -= f; vec2 f2 = f * f, f3 = f2 * f, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, a = (q - .5 + w1 / g0) / sz, b = (q + 1.5 + w3 / g1) / sz;
  return (textureLod(uMap, vec2(a.x, a.y), 0.) * g0.x + textureLod(uMap, vec2(b.x, a.y), 0.) * g1.x) * g0.y + (textureLod(uMap, vec2(a.x, b.y), 0.) * g0.x + textureLod(uMap, vec2(b.x, b.y), 0.) * g1.x) * g1.y; }
void main() { vec2 u = clamp(vU, .004, .996); vec4 a = cub(vec2((u.x + uPose.y) / uPose.x, u.y)); if (uPose.w > 0.) a = mix(a, cub(vec2((u.x + uPose.z) / uPose.x, u.y)), uPose.w);
  if (a.a < .004) discard; vec3 c = mix(a.rgb * uTint, vec3(.4851, .6105, .8228), uHaze) * uCardL; O = vec4(c, a.a * uAlpha); }`;
SEA.glsl.blobV = `out vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
SEA.glsl.blobF = `in vec2 vU; layout(location = 0) out vec4 O; void main() { O = vec4(.02, .018, .03, .55 * sm(distance(vU, vec2(.5)), .5, .08)); }`;
// ---------------------------------------------------------------- light in the air
SEA.glsl.shaftV = `in vec3 su; out vec3 vS; out vec3 vP; void main() { vS = su; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
SEA.glsl.shaftF = `in vec3 vS, vP; layout(location = 0) out vec4 O; void main() { float u = sat(vS.x), v = sat(vS.y), d = length(uEye - vP), b = pow(max(sin(u * 3.14159), 0.), 2.2) * sin(pow(v, .7) * 3.14159), k = sat((fbm(vec3(u * 5., v * .5 + vS.z * 9., uT * .16), 2, .5) - .32) * 2.6); O = vec4(uW.x * vec3(1., .6514, .3813) * b * k * .125 * sm(d, 2.5, 9.), 1.); }`;
SEA.glsl.moteV = `in vec3 at; in vec4 rnd; uniform vec2 uRes; out vec2 vQ; out float vA;
void main() { vec3 P = at + vec3(.03 * uT * 0. + .14 * sin(uT * .5 + rnd.x), .12 * sin(uT * .4 + rnd.y) + mod(.055 * uT + rnd.w, 1.) , .16 * sin(uT * .45 + rnd.z)); float d = length(P - uEye);
  float lit_ = uW.x * sun(P, vec3(0.), 1.); vA = .42 * lit_ * (.65 + .35 * sin(uT * 2.2 + rnd.w * 7.)) * sm(d, 1., 1.9) * sm(9.5 - d, 0., 4.);
  vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.); float S = uRes.x / 1280., r = S * (.6 + .65 * fract(rnd.w * 3.7)) * (.75 + 1.5 / d) * 3.2; vQ = position.xy * 3.2; c.xy += position.xy * r * 2. / uRes * c.w; if (vA < .01) c = vec4(2., 2., 2., 1.); gl_Position = c; }`;
SEA.glsl.moteF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { O = vec4(vec3(1., .72, .42) * vA * exp(-.5 * dot(vQ, vQ)) * .55, 1.); }`;
SEA.glsl.glintV = `in vec4 rnd; uniform vec2 uRes; uniform float uSeaZ; out vec2 vQ; out float vA;
float h(float n) { return fract(sin(n) * 43758.5453); }
void main() { float per = 1.1 + rnd.z * 1.9, k = uT / per + rnd.w * 7., i = floor(k), f = k - i, a = h(i * 7.13 + rnd.x * 91.7), b = h(i * 3.71 + rnd.y * 57.3);
  float e = 14. * pow(40., a), w = max(e * 1.9, 60.), x = uEye.x + (b - .5) * w; vec3 P = vec3(x, 60. + e, uSeaZ + .05);
  float patch_ = sm(fbm(vec3(P.x * .03, P.y * .02, uT * .1), 3, .55), .44, .60); float tw = pow(sin(f * 3.14159), 6.);
  vA = tw * patch_ * sm(e, 14., 45.) * (1. - sm(e, 280., 560.)) * (.5 + .9 * h(i + rnd.x * 13.)); vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.); float S = uRes.x / 1280., r = S * 8.5; vQ = position.xy * 8.5; c.xy += position.xy * r * 2. / uRes * c.w; if (vA < .02) c = vec4(2., 2., 2., 1.); gl_Position = c; }`;
SEA.glsl.glintF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { vec2 q = abs(vQ); float st = exp(-q.x / 1.9) * exp(-q.y * q.y / .30) + exp(-q.y / 1.9) * exp(-q.x * q.x / .30), co = exp(-dot(q, q) / .7); O = vec4((vec3(1., .86, .70) * uW.x + vec3(1., .52, .42) * .7 * uW.y + vec3(.42, .55, .95) * .35 * uW.z) * (st * .8 + co * 2.4) * vA, 1.); }`;
SEA.glsl.flyV = `in vec4 rnd; in vec3 at; uniform vec3 uBox; out vec3 vP, vN; out vec2 vK;
void main() { float s = uT * (.8 + .4 * rnd.w); vec3 p = at * uBox + vec3(.05 * uT, 2.0 * s, -.10 * uT); vec3 c0 = uEye + vec3(0., 2.2, 0.); p = mod(p - c0 + uBox * .5, uBox) - uBox * .5; float ed = sm(uBox.y * .5 - abs(p.y), 0., 1.2) * sm(uBox.x * .5 - abs(p.x), 0., .5) * sm(uBox.z * .5 - abs(p.z), 0., .3); p += c0;
  p += vec3(.22 * sin(uT * 2.1 + rnd.x * 6.3), .2 * sin(uT * 1.7 + rnd.y * 6.3), .2 * sin(uT * 2.7 + rnd.z * 6.3)); vec3 a = vec3(rnd.x * 6.3 + uT * (2. + 4. * rnd.y), rnd.y * 6.3 + uT * (rnd.z * 8. - 4.), rnd.z * 6.3 + uT * 2.); vec3 q = position * (.035 + .04 * rnd.w) * ed; vec3 n = vec3(0., 0., 1.);
  float c = cos(a.x), sn = sin(a.x); q.yz = mat2(c, sn, -sn, c) * q.yz; n.yz = mat2(c, sn, -sn, c) * n.yz; c = cos(a.y); sn = sin(a.y); q.xz = mat2(c, sn, -sn, c) * q.xz; n.xz = mat2(c, sn, -sn, c) * n.xz;
  float gz = p.y > 47.4 ? -9.7 : max(-.145 * p.y, -6.264); if (p.z < gz + .04 || length(p - uEye) < .5) q *= 0.; vP = p + q; vN = n; vK = rnd.xz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.flyF = `in vec3 vP, vN; in vec2 vK; layout(location = 0) out vec4 O; void main() { vec3 V = normalize(uEye - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; vec3 c = vK.x < .4 ? vec3(.159, .319, .036) : vK.x < .65 ? vec3(.2346, .3763, .05) : vec3(.6939, .3763, .0423); float sh = sun(vP, vec3(0.), 1.6), b = dot(N, -SUN); O = vec4(c * ((max(b, 0.) * .62 + max(-b, 0.) * .5) * sh * SUNC / 3.14159 + AMB * .75 + lampat(vP) * .5), 1.); }`;
SEA.glsl.petV = `in vec3 at; in vec4 rnd; uniform vec3 uBox; uniform vec2 uRes; uniform float uFall; uniform highp sampler2D uTop; out vec4 vC; out vec2 vQ;
void main() { vec3 c0 = uEye + vec3(0., 0., uBox.z * .10), p = at * uBox + vec3(1.75, .55, 0.) * uT * (.62 + .45 * rnd.x) - vec3(0., 0., uT * (.85 + .75 * rnd.w)); p = mod(p - c0 + uBox * .5, uBox) - uBox * .5; vec3 e = uBox * .5 - abs(p); float ed = sm(e.x, 0., 1.5) * sm(e.y, 0., 1.5) * sm(e.z, 0., 1.); p += c0; float ph = rnd.x * 6.283; vQ = position.xy;
  p.xy += .16 * vec2(sin(uT * 1.1 + ph) + .4 * sin(uT * 2.7 + rnd.y * 6.3), cos(uT * .9 + rnd.y * 6.3) + .4 * cos(uT * 2.3 + ph)); float w = exp(-pow((p.y + 16.) / 5., 2.)) * exp(-pow(max(abs(p.x - uGust.x) - uGust.z, 0.) / 8., 2.)) * sat(abs(uGust.y) / 7.) * sm(p.z, 1., 1.9); p += vec3(sign(uGust.y) * (2. + 1.6 * rnd.x) * w, sign(p.y + 16.) * 1.2 * w * rnd.y, (1.4 * rnd.w + .5 * sin(uT * 7. + ph)) * w);
  vec2 tu = (p.xy - vec2(-61., -28.)) / 240.; float top = 60. - 70. * textureLod(uTop, tu, 0.).r, on = step(top - .02, p.z) * step(rnd.z, uFall); if (abs(p.y + 16.) < 1.5 && abs(p.x - uGust.x) < 13.4 && p.z < 6.2) on = 0.; if (p.x > 29.35 && p.x < 88.65 && p.y > 164.45 && p.y < 190.75 && p.z < 18.5) on = 0.; float d = length(p - uEye); on *= ed * sm(d, .30, .75); if (on < .01) { vC = vec4(0.); gl_Position = vec4(2., 2., 2., 1.); return; }
  float r = .0088 * (.55 + 1.0 * rnd.y * rnd.y + .3 * rnd.w), pr = r * projectionMatrix[1][1] / d * uRes.y * .5; float a = min(1., pr / 1.05) * sm(d, 1.3, 3.4); r *= max(1., 1.05 / max(pr, 1e-3)); vec3 X = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vC = vec4((vec3(.90, .92, .97) * (AMB * 1.1 + uSkyL * 1.6 + SUNC * .12) + lampat(p) * 1.15) * uExt, a * on * .92); gl_Position = projectionMatrix * viewMatrix * vec4(p + (X * position.x + Y * position.y) * r, 1.); }`;
SEA.glsl.petF = `in vec4 vC; in vec2 vQ; layout(location = 0) out vec4 O; void main() { float r = dot(vQ, vQ); if (r > 1.) discard; O = vec4(vC.rgb, vC.a * sm(1. - r, 0., .75)); }`;
SEA.glsl.dropV = `in vec3 at; in vec4 rnd; out vec2 vQ; out float vA; void main() { // at: x y z of the eave, rnd.w: height to fall
  float T = sqrt(2. * rnd.w / 9.8), per = 1.6 + rnd.x * 3.4, f = mod(uT + rnd.y * 9., per); float z = at.z - 4.9 * f * f; vec3 P = vec3(at.xy, z), r = normalize(vec3(uEye.y - P.y, P.x - uEye.x, 0.)); float d = length(P - uEye), a = f < T ? 1. : 0.; vQ = position.xy; vA = a * sm(d, .8, 2.) * (1. - sm(d, 14., 20.)); float ln = .011 + .012 * f / T;
  gl_Position = projectionMatrix * viewMatrix * vec4(P + r * position.x * .0045 + vec3(0., 0., position.y * ln), 1.); }`;
SEA.glsl.dropF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { float r = dot(vQ, vQ); if (r > 1. || vA < .01) discard; O = vec4(mix(vec3(.55, .62, .75), vec3(1.6, 1.4, 1.2), sm(vQ.y - vQ.x * .5, 0., .9)) * uCardL, vA * .7 * (1. - r * r)); }`;
// ---------------------------------------------------------------- finishing
SEA.glsl.fsq = `out vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
SEA.glsl.tone = `
vec3 neutral(vec3 c) { if (!(c.r >= 0. && c.g >= 0. && c.b >= 0.)) c = vec3(0.); c = min(c, vec3(64.)); float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float n = 1. - .0576 / (p + .24 - .76); c *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); return mix(c, vec3(n), g); }
vec3 enc(vec3 c) { c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 disp(vec3 c) { return clamp(enc(neutral(c)), 0., 1.); }`;
SEA.glsl.bright = `in vec2 vU; uniform sampler2D uMap; uniform vec2 uPx, uUv; layout(location = 0) out vec4 O; void main() { vec2 mx = max(uUv - uPx * 2., vec2(0.)), b = vU * uUv; vec3 s = vec3(0.); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec3 x = disp(texture(uMap, clamp(b + (vec2(i, j) - 1.5) * uPx * uUv, vec2(0.), mx)).rgb); s += x * sat((lum(x) - .62) / .38); } O = vec4(s / 16., 1.); }`;
SEA.glsl.blur = `in vec2 vU; uniform sampler2D uMap; uniform vec2 uPx; uniform float uSg; layout(location = 0) out vec4 O; void main() { vec3 s = vec3(0.); float w = 0.; for (int i = -12; i <= 12; i++) { float g = exp(-.5 * float(i * i) / (uSg * uSg)); s += g * texture(uMap, vU + float(i) * uPx).rgb; w += g; } O = vec4(s / w, 1.); }`;
SEA.glsl.final = `in vec2 vU; uniform sampler2D uMap, uB1, uB2; uniform float uFade, uAspect, uBl, uLift; uniform vec3 uDash; uniform vec2 uUv, uUvMax; layout(location = 0) out vec4 O; // uDash: how far in, own speed, age of the ring
vec3 rush() { vec2 c = vU - .5, q = c * vec2(uAspect, 1.); float r = length(q) + 1e-4, s = uDash.z, w = exp(-pow((r - s * 1.5) * 8., 2.)) * (1. - s); vec2 u = vU - c / r * w * .045; // the picture parts into its colours towards the rim, more the faster one runs
  float a = (.13 * uDash.y + w * .05) * sm(r, .16, .9), j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); vec3 o = vec3(0.), k = vec3(0.);
  for (int i = 0; i < 9; i++) { float t = (float(i) + j) / 9.; vec3 h = max(1. - abs(t - vec3(.92, .5, .08)) * vec3(2.1), 0.) + .02; o += h * disp(texture(uMap, clamp((u - c * a * (t - .25)) * uUv, vec2(0.), uUvMax)).rgb); k += h; } return o / k + w * vec3(.10, .26, .32); }
void main() { vec3 x = uDash.y > .002 || uDash.z < 1. ? rush() : disp(texture(uMap, clamp(vU * uUv, vec2(0.), uUvMax)).rgb), g = texture(uB1, vU).rgb * .55 + texture(uB2, vU).rgb * .45; x = 1. - (1. - x) * (1. - min(g * vec3(.50, .39, .30) * uBl, vec3(1.)));
  float L = lum(x); x += pow(sat(1. - L / .45), 1.5) * vec3(.034, .036, .040) * uLift; x = L + (x - L) * mix(.96, .86, uLift); vec2 q = vU * 2. - 1.; x *= 1. - .10 * sat(q.x * q.x * .7 + q.y * q.y * .6 - .35);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; O = vec4(clamp(x * uFade + n / 255., 0., 1.), 1.); }`;
SEA.glsl.ghostV = `uniform vec4 uGa[26], uGb[26]; out vec2 vQ; flat out vec3 vR; flat out vec4 vB; // uGa: place on the ground, strength.  uGb: heading, step, colour
void main() { vec4 a = uGa[gl_InstanceID]; vB = uGb[gl_InstanceID]; vec3 F = a.xyz - uEye; F.z = 0.; float d = length(F); F /= d + 1e-4; vR = vec3(F.y, -F.x, 0.); vB.w = a.w * sm(d, 1.6, 5.5); vQ = vec2(position.x * 1.05, position.y * 1.05 + .92);
  vec3 P = a.xyz + vR * vQ.x + vec3(0., 0., vQ.y); gl_Position = vB.w > .003 ? projectionMatrix * viewMatrix * vec4(P, 1.) : vec4(2., 2., 2., 1.); }`;
SEA.glsl.ghostF = `in vec2 vQ; flat in vec3 vR; flat in vec4 vB; layout(location = 0) out vec4 O; // a runner caught in mid step, seen from wherever one stands
vec3 fw, rt; vec2 pj(vec3 p) { return vec2(dot(fw * p.x + rt * p.y, vR), p.z); }
float cap(vec3 a, vec3 b, float r, float s) { vec2 A = pj(a), B = pj(b), e = B - A, p = vQ - A; float h = sat(dot(p, e) / (dot(e, e) + 1e-5)); return length(p - e * h) - mix(r, s, h); }
float un(float a, float b) { float h = sat(.5 + .5 * (b - a) / .03); return mix(b, a, h) - .03 * h * (1. - h); }
void main() { fw = vec3(-sin(vB.x), cos(vB.x), 0.); rt = vec3(cos(vB.x), sin(vB.x), 0.); float up = .035 * abs(cos(vB.y)); vec3 H = vec3(0., 0., .93 + up), C = vec3(.17, 0., 1.38 + up); float d = cap(H, C, .098, .138); d = un(d, cap(C + vec3(.03, 0., .10), C + vec3(.07, 0., .19), .046, .046)); d = un(d, cap(C + vec3(.09, 0., .27), C + vec3(.12, 0., .34), .074, .086));
  for (int i = 0; i < 2; i++) { float s = i == 0 ? 1. : -1., p = vB.y + (i == 0 ? 0. : 3.14159), a = .18 + .82 * sin(p), k = a - .25 - 1.15 * sat(.35 + .75 * cos(p)); vec3 h = H + vec3(0., s * .095, -.02), n = h + .45 * vec3(sin(a), 0., -cos(a)), f = n + .44 * vec3(sin(k), 0., -cos(k)); d = un(d, cap(h, n, .080, .050)); d = un(d, cap(n, f, .050, .028)); d = un(d, cap(f, f + .15 * vec3(cos(k), 0., sin(k)), .034, .022));
    float b = -.15 - .85 * sin(p), c = b + 1.45; vec3 o = C + vec3(0., s * .19, .03), l = o + .29 * vec3(sin(b), s * .22, -cos(b)), g = l + .27 * vec3(sin(c), -s * .20, -cos(c)); d = un(d, cap(o, l, .048, .034)); d = un(d, cap(l, g, .033, .026)); }
  float a = sm(-d, -.012, .012), rim = exp(-abs(d) * 120.), halo = exp(-max(d, 0.) * 30.) * .16, up_ = sm(vQ.y, .0, .9); vec3 h = .5 + .5 * cos(6.2832 * (vB.z + vec3(0., .33, .67))); h = mix(vec3(lum(h)), h, 1.35); vec3 c = max(h, 0.) * (.55 + 1.5 * rim) + rim * .30; float A = (a * (.20 + .22 * up_) + rim * .42 + halo * .5) * vB.w; if (A < .004) discard; O = vec4(c * (.35 + .75 * max(uCardL.g, .25)), min(A, .95)); }`;
SEA.glsl.smokeV = `in vec3 at; in vec4 rnd; uniform vec4 uSm; out vec2 vQ; out vec4 vC; out vec3 vS; // uSm: rise m, spread, strength, speed.  slow puffs, lit from the sun side
void main() { float k = fract(uT * uSm.w * (.92 + .16 * rnd.y) + rnd.x), h = uSm.x * pow(k, .8); vec3 P = at + vec3(.0, .0, h) + vec3(.62, .28, 0.) * h * k * .75 + vec3(sin(rnd.z * 40. + k * 5.), cos(rnd.w * 40. + k * 4.), 0.) * .07 * uSm.y * (1. + 4. * k); float r = uSm.y * (.30 + 1.15 * k) * (.8 + .4 * rnd.w);
  vec3 F = normalize(P - uEye), R = normalize(cross(F, vec3(0., 0., 1.))), V_ = cross(R, F); float a = rnd.y * 6.283 + uT * .12 * (rnd.z - .5); vec2 q = position.xy; vQ = q; vS = vec3(dot(-SUN, R), dot(-SUN, V_), rnd.x * 19. + rnd.z * 7.); P += (R * q.x + V_ * q.y) * r; float d = length(P - uEye);
  vC = vec4(d, a, k, uSm.z * sm(k, 0., .08) * pow(1. - k, 1.35)); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
SEA.glsl.smokeF = `in vec2 vQ; in vec4 vC; in vec3 vS; layout(location = 0) out vec4 O; void main() { float r = length(vQ); if (r > 1.) discard; vec2 q = mat2(cos(vC.y), sin(vC.y), -sin(vC.y), cos(vC.y)) * vQ; float n = nz(vec3(q * 1.5, vS.z)).x * .8 + nz(vec3(q * 3.6, vS.z + 4.)).x * .4, a = sm(1. - r + n * .55, .12, .75); float l = sat(.5 + .62 * dot(vQ, vS.xy) + .35 * n); vec3 c = (mix(vec3(.40, .43, .46), vec3(.62, .66, .70), l * l)) * uCardL; O = vec4(fog(c, vC.x, 520.), a * vC.w * (1. - sm(r, .7, 1.))); }`;
SEA.glsl.fallen = `
vec3 turf(vec3 P, float d) { // short grass and earth, laid on in strokes
  float a = fbm(vec3(P.xy * .5, 1. + P.z * .5), 3, .5), e = fbm(vec3(P.xy * 1.7, 5. + P.z * 1.7), 3, .5), k = 1. - sm(d, 9., 30.), s = 0.; if (k > 0.) { vec2 q = P.xy + .05 * vec2(nz(vec3(P.xy * 3., 1.)).x, nz(vec3(P.xy * 3., 7.)).x); s = k * (nz(vec3(q.x * 21. + q.y * 5., q.y * 5.5 - q.x * 2., 2. + P.z * 9.)).x + .6 * nz(vec3(q.x * 39. - q.y * 12., q.y * 9., 6. + P.z * 15.)).x); }
  vec3 c = mix(vec3(.050, .070, .026), vec3(.098, .132, .040), sm(a + s * .22, .30, .66)); c = mix(c, vec3(.190, .205, .058), sm(e + s * .30, .52, .86) * .8); return mix(c, vec3(.105, .078, .050) * (1. + .3 * s), sm(e * .5 + (1. - a), .92, 1.10) * .75); }
vec2 petal1(vec2 p, float cell, float dens, float px) { vec2 g = p / cell, i = floor(g), f = g - i - .5; vec3 h = h3(i); if (h.x > dens) return vec2(0.); vec3 k = h3(i + 911.); f -= (k.xy - .5) * .52; float a = h.y * 6.283, c = cos(a), n = sin(a), sz = .15 + .07 * h.z; f = mat2(c, n, -n, c) * f / sz; float notch = .22 * exp(-f.x * f.x * 22.) * step(0., f.y); vec2 q = vec2(f.x * (1.28 - .34 * f.y), f.y + notch); float d = length(q) - 1., w = max(px / cell, 1e-4) / sz * .7; return vec2(sat(.5 - d / w), .55 + .45 * k.z - .22 * sat(-f.y)); }
vec4 petals(vec2 p, float dens) { // rgb colour, a cover
  float px = fwidth(p.x) + fwidth(p.y), far = sm(px, .010, .035), cov; if (dens < .004) return vec4(0.); dens *= .04 + .62 * sm(nz(vec3(p * .62, 3.)).x + .45 * nz(vec3(p * 2.3, 8.)).x, -.12, .62); cov = dens * .115; vec4 o = vec4(.86, .60, .68, cov * far); if (far < 1.) { vec2 a = petal1(p, .062, dens, px), b = petal1(p.yx * mat2(.8, .6, -.6, .8) + 3.7, .083, dens * .8, px), m = a.x > b.x ? a : b; float al = max(a.x, b.x) * (1. - far); o = al > o.a ? vec4(mix(vec3(.80, .44, .55), vec3(.97, .80, .84), m.y), al) : o; } return o; }`;

// ---------------------------------------------------------------- cats: poses in a texture, fur as shells
SEA.glsl.catV = `
in vec4 ms; in float fu; uniform highp sampler2DArray uCP, uCN, uCC; uniform mat4 uGr; uniform vec4 uCF, uCW, uSh, uPu; uniform vec3 uPv, uPw; uniform float uCo;
out vec3 vP, vN, vR, vC, vF; out vec4 vM; out float vK, vU;
void main() { // uCF frames a, b, blend, c   uCW weight of c, head yaw, head pitch, breath   uSh shells, fur length, scale, tail
  ivec2 u = ivec2(gl_VertexID & 127, gl_VertexID >> 7); vec4 r = texelFetch(uCP, ivec3(u, STAND), 0); vR = r.xyz;
  vec3 p = mix(mix(texelFetch(uCP, ivec3(u, int(uCF.x)), 0).xyz, texelFetch(uCP, ivec3(u, int(uCF.y)), 0).xyz, uCF.z), texelFetch(uCP, ivec3(u, int(uCF.w)), 0).xyz, uCW.x);
  vec3 n = normalize(mix(mix(texelFetch(uCN, ivec3(u, int(uCF.x)), 0).xyz, texelFetch(uCN, ivec3(u, int(uCF.y)), 0).xyz, uCF.z), texelFetch(uCN, ivec3(u, int(uCF.w)), 0).xyz, uCW.x) + 1e-5);
  float nk = r.w, tl = sat((-.20 - r.y) / .264); p.x += pow(tl, 1.6) * uSh.w * (1. - uCW.x); p.z += tl * tl * uSh.w * .3 * (1. - uCW.x);
  if (uPu.x + uPu.y > .001) { // uPu: hair on end, back arched, tail up, shiver.  two cats that do not like each other
    float ear = sm(r.z, .272, .312) * nk; p += vec3(sign(r.x) * .012, -.026, -.020) * ear * uPu.x; float b = uPu.z * 1.30 * sm(tl, 0., .34), c = cos(b), s = sin(b), l = tl * .27, dz = p.z - (.2 - .10 * sm(tl, 0., .85));
    if (tl > 0.) { p.yz = mix(p.yz, vec2(-.2 - l * c + dz * s, .2 + l * s + dz * c), uPu.z); n.yz = n.y * vec2(c, -s) + n.z * vec2(s, c); }
    float hump = exp(-pow((r.y + .035) / .125, 2.)); p.z += uPu.y * (.020 + .072 * hump) * sm(r.z, .05, .17) * (1. - .7 * nk); p.x += uPu.w * sm(r.z, .02, .2); p += n * uPu.x * (.0065 * sm(r.z, .06, .15) + .013 * sm(tl, 0., .25) * (1. - .5 * tl)) * (1. - .75 * nk) * sm(fu, .05, .3); }
  vec3 pv = mix(uPv, uPw, uCW.x); { float a = uCW.y * nk, b = uCW.z * nk, c = cos(a), s = sin(a); vec3 q = p - pv; float cb = cos(b), sb = sin(b); q.yz = mat2(cb, sb, -sb, cb) * q.yz; n.yz = mat2(cb, sb, -sb, cb) * n.yz; q.xy = mat2(c, s, -s, c) * q.xy; n.xy = mat2(c, s, -s, c) * n.xy; p = pv + q; }
  p += n * uCW.w * .0022 * (1. - nk) * (1. - tl);
  vK = float(gl_InstanceID) / max(uSh.x, 1.); vec3 fl = r.z < .115 && r.y > -.2 ? vec3(0., -.25, -1.) : vec3(0., -1., -.3); fl = normalize(fl - n * dot(fl, n) + 1e-4); vF = fl; float h = uSh.y * fu * (.45 + .55 * sm(r.z, .02, .10)) * mix(1., .62, nk) * (1. + uPu.x * (1.15 + 1.0 * tl) * (1. - .6 * nk)); p += (n * vK * (.8 + .5 * uPu.x) + fl * vK * vK * .9 * (1. - .7 * uPu.x)) * h;
  vC = texelFetch(uCC, ivec3(u, int(uCo)), 0).rgb; vC *= vC; vM = ms; vU = fu; vec4 w = uGr * vec4(p, 1.); vP = w.xyz; vN = mat3(uGr) * n; vF = mat3(uGr) * fl; gl_Position = projectionMatrix * viewMatrix * w; }`;
SEA.glsl.catF = `
in vec3 vP, vN, vR, vC, vF; in vec4 vM; in float vK, vU; layout(location = 0) out vec4 O; uniform vec3 uIris, uAmb; uniform vec4 uSh; uniform float uLid;
void main() {
  vec3 P = vP, V = normalize(uEye - P), N = normalize(vN), c = vC; float d = length(uEye - P), px = length(fwidth(vR)) * .6 + 1e-6, eye = sm(vM.x, .42, .58);
  float den = exp2(floor(log2(clamp(.42 / px, 90., 1500.)))), leg = step(vR.z, .115); vec3 q = vR * den * mix(vec3(1., .22, 1.), vec3(1., 1., .24), leg) + 60.; vec3 ip = floor(q), f = fract(q) - .5, h = h3(ip.xy + ip.z * vec2(37., 91.)); float fine = 1. - sm(px, .0011, .0035);
  if (vK > .001) { if (vU < .06 || eye > .3) discard; vec3 g = f * mix(vec3(1., .55, 1.), vec3(1., 1., .55), leg); if (h.x * .85 + .15 < vK || dot(g, g) > .30 * (1. - vK * .72)) discard; }
  c *= mix(1., .80 + .40 * h.y, fine * step(.06, vU)); c *= mix(1., mix(.62, 1.10, vK), step(.06, vU) * step(1.5, uSh.x));
  float sh = sun(P + N * .02, N, 2.4), nl = dot(N, -SUN), wr = sat((nl + .22) / 1.22), nv = max(dot(N, V), 0.);
  vec3 amb = mix(uAmb * vec3(.62, .50, .40), uAmb, sat(N.z * .5 + .55)) + SUNC / 3.14159 * .10 * sh * sat(.55 - N.z * .6);
  vec3 T = normalize(vF), H = normalize(V - SUN); float th = dot(T, H), sp = pow(sat(1. - th * th), 22.); vec3 col = c * (amb + SUNC / 3.14159 * sh * wr) + mix(c, vec3(.5), .35) * (sp * .10 * sh * sat(nl + .3) * SUNC + pow(1. - nv, 3.) * (amb * .55 + SUNC * .10 * sh * sat(.4 - dot(V, -SUN) * .6)));
  if (eye > .01) { vec3 ic = uIris * mix(.55, 1.25, sm(vM.w, .1, .9)) * mix(.75, 1.1, h.z * fine); ic = mix(ic, vec3(.004), sm(vM.y, .35, .65)); vec3 R = reflect(-V, N); vec3 e = ic * (amb * 1.1 + SUNC / 3.14159 * sh * sat(nl + .35) * .8) + sky(vec3(R.xy, abs(R.z) + .1), 5.) * (.05 + .5 * pow(1. - nv, 4.)); e += uCardL * sm(dot(R, normalize(vec3(-.35, .1, .8) - SUN * .5)), .965, .985) * .9; e += (uW.z + .3 * uW.y) * mix(uIris, vec3(.45, .9, .35), .5) * pow(nv, 5.) * .85; e = mix(e, vC * amb * .8, uLid); float rim = 1. - sm(vM.x, .5, .72); e *= 1. - .85 * rim; col = mix(col, e, eye); }
  if (vM.z > .5) col += pow(max(dot(N, H), 0.), 30.) * SUNC * .05 * sh;
  O = vec4(fog(col, d, 520.) * uExt, 1.); }`;
SEA.glsl.catS = `layout(location = 0) out vec4 O; void main() { O = vec4(1.); }`;
SEA.glsl.catGV = `out vec3 vP; out vec2 vU; void main() { vU = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
SEA.glsl.catGF = `
in vec3 vP; in vec2 vU; layout(location = 0) out vec4 O; uniform sampler2D uMap; uniform vec3 uNg; uniform vec4 uBl, uBr; uniform float uFade;
void main() { vec2 e = min(vU, 1. - vU); float s = textureLod(uMap, vU, 1.6).r * sm(min(e.x, e.y), 0., .04), sh = s > .003 ? sun(vP, uNg, 2.4) : 0.; vec3 A = AMB * .85, E = SUNC / 3.14159 * max(dot(uNg, -SUN), 0.) * sh; vec2 q = vP.xy - uBl.xy; q = vec2(q.x * uBl.z + q.y * uBl.w, -q.x * uBl.w + q.y * uBl.z) / uBr.xy; float b = exp(-dot(q, q) * 1.5) * .62; O = vec4(mix(vec3(1.), mix(vec3(1.), A / (A + E), s) * (1. - b), uFade), 1.); }`;

// ---------------------------------------------------------------- the night: halos, fireflies, fireworks, the beam of the lighthouse
SEA.glsl.haloV = `in vec3 at; in vec4 col, siz; uniform vec4 uOff; uniform vec2 uRes; uniform float uFlare; out vec2 vQ; out vec3 vC; // siz: metres, least pixels at 1280, flicker, share of dusk
void main() { vec3 at_ = vec3(at.x * uOff.w, at.yz) + uOff.xyz; float d = length(at_ - uEye), S = uRes.x / 1280.; vec4 c = projectionMatrix * viewMatrix * vec4(at_, 1.); vec2 r = max(vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * siz.x / max(c.w, .1), vec2(siz.y * S * 2.) / uRes); vQ = position.xy; float k = mix(uW.y * siz.w, 1., uW.z); if (siz.z < 0.) r *= 1. + 1.6 * uFlare; vC = col.rgb * col.a * k * uExt * (siz.z < 0. ? .7 + 2.6 * uFlare : 1. - siz.z * (.5 + .5 * sin(uT * 7. + at.x * 3.)) * .5) * sm(d, .5, 1.6); c.xy += position.xy * r * c.w; c.z -= .0006 * c.w; if (k < .01 || c.w < .05) c = vec4(2., 2., 2., 1.); gl_Position = c; }`;
SEA.glsl.haloF = `in vec2 vQ; in vec3 vC; layout(location = 0) out vec4 O; void main() { float r = dot(vQ, vQ), a = exp(-r * 5.) * .55 + exp(-r * 46.) * 1.3; O = vec4(vC * a * sm(1. - r, 0., .3), 1.); }`;
SEA.glsl.bugV = `in vec3 at; in vec4 rnd; uniform vec2 uRes; out vec2 vQ; out float vA;
void main() { float t = uT * (.5 + .4 * rnd.w); vec3 P = at + vec3(1.3 * sin(t * .55 + rnd.x * 6.28) + .5 * sin(t * 1.3 + rnd.y * 6.28), 1.3 * sin(t * .47 + rnd.z * 6.28) + .5 * cos(t * 1.1 + rnd.x * 6.28), .45 * sin(t * .8 + rnd.y * 6.28) + .16 * sin(t * 2.1 + rnd.w * 6.28)); float bl = pow(.5 + .5 * sin(uT * (.9 + .5 * rnd.y) + rnd.x * 40.), 3.), d = length(P - uEye); vA = bl * uW.z * uExt * sm(d, .5, 1.3) * (1. - sm(d, 34., 52.));
  vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.); float S = uRes.x / 1280.; vec2 r = max(vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * .10 / max(c.w, .1), vec2(2.4 * S * 2.) / uRes); vQ = position.xy; c.xy += position.xy * r * c.w; if (vA < .01) c = vec4(2., 2., 2., 1.); gl_Position = c; }`;
SEA.glsl.bugF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { float r = dot(vQ, vQ); O = vec4((vec3(.50, .95, .12) * exp(-r * 5.) * .55 + vec3(.95, 1.25, .55) * exp(-r * 60.) * 1.8) * vA * sm(1. - r, 0., .3), 1.); }`;
SEA.glsl.fwV = `in vec4 rnd; in vec2 pat; uniform vec2 uRes; uniform vec3 uC, uCa, uCb; uniform vec4 uF; uniform vec2 uFw; out vec2 vQ; out vec3 vC; // uF: seconds since the burst, radius, kind, seed   uFw: number, seconds of climbing
vec3 dirn(int i, float n) { float z = 1. - (2. * float(i) + 1.) / n, a = float(i) * 2.399963 + uF.w, r = sqrt(max(0., 1. - z * z)); vec3 d = vec3(r * cos(a), z, r * sin(a)); float c = cos(uF.w), s = sin(uF.w); d.yz = mat2(c, s, -s, c) * d.yz; return d; }
vec3 fly(vec3 d, float t, float sp) { float k = uF.z > 1.5 && uF.z < 2.5 ? 1.25 : 2.3; vec3 p = d * uF.y * sp * (1. - exp(-k * t)) / .94; p.z -= (uF.z > 1.5 && uF.z < 2.5 ? 2.5 : 1.3) * t * t * uF.y * .045 / (1. + .12 * t); return uC + p; }
void main() { float t = uF.x, seed = uF.w; vec3 A, B; float w = 1., I = 1.; vec3 col = uCa; float heart = 0.;
  if (t < 0.) { // the climb: a spark with a swaying tail
    float u = 1. + t / uFw.y, k = rnd.x; if (gl_InstanceID > 26 || u < 0.) { gl_Position = vec4(2., 2., 2., 1.); return; } float q = max(0., u - k * .10 * (1. - u * .5)); vec3 base = vec3(uC.x + 6. * sin(seed), uC.y, -9.6); A = mix(base, uC, 1. - pow(1. - q, 1.7)); A.x += sin(q * 30. + seed) * .25; B = A - vec3(0., 0., 1.4); I = (1. - k) * (1. - u) * 2.2 + .12; col = vec3(1., .62, .30); w = .8; }
  else { vec3 d; float sp = .94 + .10 * rnd.x, life = 2.7, lag = .22; int id = gl_InstanceID;
    if (uF.z > 2.5) { d = vec3(pat.x, 0., pat.y); sp = 1.; life = 3.1; lag = .05; if (pat.x > 5.) { gl_Position = vec4(2., 2., 2., 1.); return; } }
    else { d = dirn(id, uFw.x); if (uF.z < 1.5 && id % 4 == 0) { sp *= .46; heart = 1.; col = uCb; } }
    if (uF.z > .5 && uF.z < 1.5) { lag = .42; life = 3.0; } if (uF.z > 1.5 && uF.z < 2.5) { lag = 1.05; life = 5.2; sp *= .75 + .4 * rnd.y; }
    A = fly(d, t, sp); B = fly(d, max(0., t - lag * min(1., t * 1.5)), sp); float e = t / life; I = (1. - sm(e, .50 + .25 * rnd.z, 1.)) * (1. + 5. * exp(-t * 9.)); I *= mix(1., step(.45, fract(rnd.w * 7. + t * (9. + 7. * rnd.y))) * 1.8, sm(e, .45, .8)); if (uF.z < 1.5 && heart < .5) col = mix(uCa, uCb, sm(e, .30, .42)); col = mix(vec3(1., .93, .80) * 1.2, col, sm(t, .02, .30)); if (e > 1.) I = 0.; }
  if (I <= .004) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec4 a = projectionMatrix * viewMatrix * vec4(A, 1.), b = projectionMatrix * viewMatrix * vec4(B, 1.); if (a.w < .5 || b.w < .5) { gl_Position = vec4(2., 2., 2., 1.); return; } vec2 pa = a.xy / a.w * uRes, pb = b.xy / b.w * uRes, dv = pa - pb; float L = length(dv); vec2 dr = L > .01 ? dv / L : vec2(0., 1.), nr = vec2(-dr.y, dr.x); float S = uRes.x / 1280., px = max(1.9 * S, .34 * projectionMatrix[1][1] / a.w * uRes.y) * w * 2.2;
  vec2 q = position.y > 0. ? pa + dr * px : pb - dr * px * .5; q += nr * position.x * px * (position.y > 0. ? 1. : .45); vQ = position.xy; vC = col * I * uW.z * uExt * 2.6; gl_Position = vec4(q / uRes * a.w, a.z, a.w); }`;
SEA.glsl.fwF = `in vec2 vQ; in vec3 vC; layout(location = 0) out vec4 O; void main() { float x = vQ.x, y = vQ.y * .5 + .5, k = exp(-x * x * 5.) * pow(y, 1.8) * (1. - sm(y, .86, 1.)) + exp(-x * x * 9. - pow((y - .82) * 7., 2.)) * 1.2; O = vec4(vC * k, 1.); }`;
SEA.glsl.beamV = `uniform vec3 uAt; uniform vec4 uDir; out vec2 vQ; out vec3 vP; void main() { vec3 d = uDir.xyz, v = uAt - uEye, n = normalize(cross(d, v)); float l = position.y * uDir.w; vP = uAt + d * (l + .6) + n * position.x * (.55 + l * .115); vQ = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.beamF = `in vec2 vQ; in vec3 vP; uniform float uL; layout(location = 0) out vec4 O; void main() { float l = vQ.y, m = l * uL, a = exp(-vQ.x * vQ.x * 5.) * (1. - vQ.x * vQ.x) * .62 / (1. + m * .035) * (1. - sm(l, .45, 1.)), n = .75 + .5 * fbm(vec3(vP.xy * .05, vP.z * .1 + uT * .15), 2, .5), d = length(vP - uEye); O = vec4(vec3(1., .90, .66) * a * n * (.36 * uW.z + .10 * uW.y) * uExt * sm(d, .5, 5.), 1.); }`;
// ---------------------------------------------------------------- gulls
SEA.glsl.gullV = `in vec4 gc; uniform highp sampler2DArray uGP, uGN; uniform mat4 uGr; uniform vec4 uPose; out vec3 vP, vN; out vec4 vC;
void main() { ivec2 u = ivec2(gl_VertexID & 127, gl_VertexID >> 7); ivec2 k = ivec2(uPose.xy + .5); vec3 p = mix(texelFetch(uGP, ivec3(u, k.x), 0).xyz, texelFetch(uGP, ivec3(u, k.y), 0).xyz, uPose.z), n = mix(texelFetch(uGN, ivec3(u, k.x), 0).xyz, texelFetch(uGN, ivec3(u, k.y), 0).xyz, uPose.z); vC = vec4(gc.rgb * gc.rgb, gc.a); vec4 w = uGr * vec4(p, 1.); vP = w.xyz; vN = mat3(uGr) * n; gl_Position = projectionMatrix * viewMatrix * w; }`;
SEA.glsl.gullF = `in vec3 vP, vN; in vec4 vC; uniform vec4 uPose; uniform vec3 uAmb; layout(location = 0) out vec4 O;
void main() { vec3 P = vP, V = normalize(uEye - P), N = normalize(vN), c = mix(vec3(.012, .013, .018) + .010 * vC.rgb, vC.rgb, sm(vC.r - vC.b, .12, .30)); if (dot(N, V) < 0.) N = -N; float d = length(uEye - P), nl = dot(N, -SUN), nv = max(dot(N, V), 0.), sh = sun(P + N * .02, N, 2.4), wr = sat((nl + .18) / 1.18);
  vec3 amb = mix(uAmb * vec3(.60, .52, .50), uAmb, sat(N.z * .5 + .55)) + SUNC / 3.14159 * .12 * sat(.4 - N.z * .6); vec3 E = SUNC / 3.14159 * sh, col = c * (amb + E * wr) + c * vec3(1., .82, .62) * E * sat(-nl) * .38 * (1. - vC.a) + pow(1. - nv, 3.) * amb * .25;
  if (vC.a > .3) { vec3 R = reflect(-V, N), H = normalize(V - SUN); col += pow(max(dot(N, H), 0.), 60.) * SUNC * sh * .12 + sky(vec3(R.xy, abs(R.z) + .1), 5.) * (.03 + .4 * pow(1. - nv, 4.)); if (vC.a > .85) col += uCardL * sm(dot(R, normalize(vec3(-.35, .1, .8) - SUN * .5)), .95, .98) * .8; }
  O = vec4(fog(col, d, 520.) * uExt, uPose.w); }`;

// ---------------------------------------------------------------- grass around the walker: every blade finds its own foot on the map of open earth
SEA.glsl.lawnV = `
in vec4 bl; in vec2 at; uniform highp sampler2D uLz; uniform sampler2D uLa, uLn; uniform vec4 uLg; uniform vec2 uLt; // uLg: x0 y0 1/cell reach   uLt: tile, share
out vec3 vP, vN, vL; out vec2 vU; out float vV, vS, vO;
float lz(vec2 g) { ivec2 i = ivec2(floor(g)), m = textureSize(uLz, 0) - 1; vec2 f = g - floor(g); float a = texelFetch(uLz, clamp(i, ivec2(0), m), 0).r, b = texelFetch(uLz, clamp(i + ivec2(1, 0), ivec2(0), m), 0).r, c = texelFetch(uLz, clamp(i + ivec2(0, 1), ivec2(0), m), 0).r, d = texelFetch(uLz, clamp(i + 1, ivec2(0), m), 0).r; return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main() {
  vP = vN = vL = vec3(0.); vU = vec2(0.); vV = vS = vO = 0.; gl_Position = vec4(2., 2., 2., 1.);
  int k = gl_VertexID % 5; vec2 q = bl.xy; float th = fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453); if (th > .5) q.x = uLt.x - q.x; th = fract(th * 2.); if (th > .5) q = q.yx; th = fract(th * 2.); if (th > .5) q.y = uLt.x - q.y;
  vec2 p = at + q, g = (p - uLg.xy) * uLg.z, uv = g / vec2(textureSize(uLz, 0)); float d = distance(p, uEye.xy), r = bl.w, r1 = fract(r * 97.31), r2 = fract(r * 331.7);
  float D = min(1., pow(7. / max(d, 1.), 1.5)) * uLt.y * (1. - sm(d, uLg.w * .70, uLg.w)), keep = sat((D - r) / (.12 * D + .01)); if (keep <= 0.) return;
  vec4 a = textureLod(uLa, uv, 0.), n_ = textureLod(uLn, uv, 0.); float tuft = nz(vec3(p * .55, 4.)).x + .5 * nz(vec3(p * 1.9, 8.)).x, H = mix(.045, .165, sat(.42 + .85 * tuft + .5 * (r1 - .5))) * keep * sm(a.a, .15 + .3 * r2, .75) * (1. - miss(p)); if (H < .012) return;
  float w = .0052 * pow(1. / max(D, .06), .55) * (.7 + .6 * r2) * sat(H * 14.), lean = .12 + .75 * r1 * r1, u = k < 2 ? 0. : k < 4 ? .6 : 1., s = k == 0 ? -1. : k == 1 ? 1. : k == 2 ? .72 : k == 3 ? -.72 : 0.; vec2 x = vec2(cos(bl.z), sin(bl.z)), f = vec2(-x.y, x.x);
  float gu = sin(uT * 1.9 + p.x * 1.7 + p.y * 1.1) + .5 * sin(uT * 3.7 + p.x * 3.1 - p.y); vec3 o = vec3(x * s * w + f * lean * H * u * u + vec2(.7, .5) * gu * .10 * H * u * u, H * u * (1. - .28 * lean * u)), t = normalize(vec3(f * lean * 2. * u, 1. - .5 * lean * u));
  vec3 P = vec3(p, lz(g - .5) - .012) + o, dl = a.rgb * a.rgb; float op = n_.a * n_.a; vL = (dl * uDayL + n_.rgb * n_.rgb * 2. * uLampL + op * uSkyL) * mix(.50, 1.12, u) + uFill; vO = mix(op, sat(lum(dl) / .36), uW.x) * mix(.6, 1., u); vS = 1.;
  vV = sat(.16 + .34 * u + .30 * (r2 - .3) + .35 * nz(vec3(p * .31, 11.)).x); vU = vec2(.5 + .5 * s, u); vN = normalize(cross(vec3(x, 0.), t) * .8 + vec3(0., 0., .5)); vP = P; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
// ---------------------------------------------------------------- mist where a district has not arrived yet
SEA.glsl.puffV = `in vec4 at, rnd; uniform float uA; out vec2 vQ; out vec4 vC; void main() { vec3 P = at.xyz + vec3(sin(uT * .11 + rnd.x * 6.), cos(uT * .09 + rnd.y * 6.), .25 * sin(uT * .2 + rnd.z * 6.)) * .8; vec3 F = P - uEye; float d = length(F); F /= d; vec3 R = normalize(cross(F, vec3(0., 0., 1.))), V_ = cross(R, F); vQ = position.xy; P += (R * position.x + V_ * position.y * .62) * at.w; vC = vec4(rnd.w * 19., rnd.z * 6.28, uA * sm(d, 3., at.w * 1.5) * .62, d); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
SEA.glsl.puffF = `in vec2 vQ; in vec4 vC; layout(location = 0) out vec4 O; void main() { float r = length(vQ); if (r > 1.) discard; float n = nz(vec3(vQ * 1.6 + uT * .02, vC.x)).x + .5 * nz(vec3(vQ * 3.7 - uT * .03, vC.x + 4.)).x; O = vec4(HAZE * (1.2 + .10 * n), vC.z * sm(1. - r + n * .30, .02, .70)); }`;
// ---------------------------------------------------------------- the inside of the hill: sooty courses, a lamp every seven metres left and right, sleepers and rails
SEA.glsl.tunV = `in vec3 nr; in vec2 kd; out vec3 vP, vN; out vec2 vU; flat out float vK; void main() { vec3 P = position; float k = kd.y; if (k > 3.5) P.x += mod(uTunO, 14.); else if (k > 2.5) P.x += mod(uTunO, .66); vP = P; vN = nr; vU = vec2(kd.x, 0.); vK = k; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`; // kd.y: 0 wall 1 bed 2 rail 3 sleeper 4 bracket 5 glass 6 dark
SEA.glsl.tunF = `in vec3 vP, vN; in vec2 vU; flat in float vK; uniform vec4 uTrn; layout(location = 0) out vec4 O; // uTrn: train x, lit windows, mouth x, which way in
void main() { vec3 P = vP, N = normalize(vN), Ng = N, V = normalize(uEye - P), c, em = vec3(0.); float d = length(uEye - P), sp = .06; vec3 q = vec3(P.x - uTunO, P.y + 16., P.z - 2.1); int k = int(vK + .5); if (k == 6) { O = vec4(0., 0., 0., 1.); return; }
  if (k == 0) { float s = vU.x, px = fwidth(s) + fwidth(q.x) * .33, row = floor(s / .076), bx = q.x / .228 + .5 * mod(row, 2.); vec2 f = vec2(fract(bx) * .228, fract(s / .076) * .076); float e = min(min(f.x, .228 - f.x), min(f.y, .076 - f.y)), far = sm(px, .008, .035), mo = (1. - sm(e, .003, .008 + px)) * (1. - far) + .16 * far; vec3 h = h3(vec2(floor(bx), row)); // brick, soot-black overhead, green and wet below
    float n = fbm(vec3(q.x * .7, s * .7, 3.), 4, .55), m = noise3(vec3(q.x * 9., s * 9., 1.)), g = noise3(vec3(q.x * 60., s * 60., 5.)), wet = sm(noise3(vec3(q.x * .9, 9., s * .10)), .54, .72) * (1. - sm(q.z, 4.2, 5.2)); c = mix(vec3(.215, .098, .062), vec3(.120, .074, .060), sat(n * .9 + (h.y - .5) * .9)) * mix(.62 + .72 * h.x, 1., far) * (.66 + .34 * m + .34 * g); c = mix(c, vec3(.128, .112, .098) * (.7 + .5 * m), mo * .85); c = mix(c, vec3(.36, .33, .30), sm(n + .5 * (m - .5), .66, .80) * sm(q.z, .4, 1.4) * (1. - sm(q.z, 3., 4.)) * .35);
    c *= mix(1., .26, sm(q.z + .9 * (n - .5), 3.1, 5.0)) * (1. - .45 * wet); c = mix(c, vec3(.060, .078, .040), sm(n + .3 * (m - .5), .54, .72) * (1. - sm(q.z, .2, 1.6)) * .6); N = normalize(N + ((h - .5) * .26 + (vec3(m, g, m) - .5) * .30) * (1. - far)); sp = .05 + .55 * wet; }
  else if (k == 1) { float g = noise3(vec3(q.xy * 21., 2.)), h = noise3(vec3(q.xy * 47., 6.)); c = vec3(.098, .088, .080) * (.35 + 1.0 * g + .5 * h); N = normalize(N + vec3(nz(vec3(q.xy * 21., 2.)).yz, 0.) * .5); }
  else if (k == 2) { c = Ng.z > .5 ? vec3(.42, .40, .38) : vec3(.10, .062, .042); sp = Ng.z > .5 ? 1.6 : .1; }
  else if (k == 3) c = vec3(.078, .060, .046) * (.6 + .8 * noise3(vec3(q.x * 40., q.y * 3., 2.)));
  else if (k == 4) c = vec3(.070, .078, .074);
  else { c = vec3(.5); em = vec3(1., .60, .27) * mix(3.2, 7.5, pow(max(dot(N, V), 0.), 2.)); }
  vec3 L = vec3(.0045, .0050, .0062), S = vec3(0.); float k0 = floor(q.x / 7. + .5); for (int i = -2; i < 3; i++) { float j = k0 + float(i), s = mod(j, 2.) < .5 ? 1. : -1.; vec3 v = vec3(j * 7., s * 1.98, 2.86) - q; float d2 = dot(v, v); v /= sqrt(d2); float a = 1.7 / (d2 + .16); L += vec3(1., .60, .28) * a * max(dot(N, v), 0.); S += vec3(1., .60, .28) * a * pow(max(dot(N, normalize(v + V)), 0.), 48.) * sp; }
  if (uTrn.y > 0.) { float b = 13.4 - abs(P.x - uTrn.x), w = .5 + .5 * cos((P.x - uTrn.x) * 2.99); L += uTrn.y * vec3(1., .66, .36) * .50 * sm(b, -.8, .8) * mix(.5, 1., w) * exp(-1.1 * abs(q.z - 1.9)) * (max(dot(N, vec3(0., -sign(q.y), 0.)), 0.) + .10); }
  float in_ = (P.x - uTrn.z) * uTrn.w; L += uExt * (AMB * .55 + SUNC * .035) * exp(-max(in_, 0.) * .23) * (.45 + .55 * max(dot(N, vec3(-uTrn.w, 0., .3)), 0.)); vec3 col = (c * L + S) * 1.0 + em; O = vec4(mix(vec3(.0035, .0032, .0034), col, exp(-d / (k == 5 ? 60. : 30.))), 1.); }`;

// ------------------------------------------------------------------ the sledge road: a horse, a sledge, firs, a storm
SEA.glsl.slV = `in vec4 p4, nor, col;
#ifdef HORSE
in vec4 bn; uniform vec4 uGait; // turn of the step 0..1, how far the legs go, nod, swing of the tail
void ry(inout vec3 p, inout vec3 n, vec3 o, float a) { float c = cos(a), s = sin(a); p -= o; p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) + o; n = vec3(c * n.x + s * n.z, n.y, c * n.z - s * n.x); }
#endif
#ifdef TREE
in vec4 at; in vec2 rt;
#endif
uniform vec4 uLo; uniform mat4 uGr; out vec3 vP, vN, vO; out vec4 vC; out float vT, vA; flat out float vM;
void main() { vec3 P = uLo.xyz + p4.xyz * uLo.w, N = nor.xyz; vO = P; vT = .5; vA = 1.;
  vM = 0.;
  #ifndef TREE
  vA = p4.w; vM = floor(nor.w * 127. + .5);
  #endif
  #ifdef HORSE
  float id = floor(bn.x * 255. + .5), A = uGait.y;
  if (id > .5 && id < 4.5) { bool front = id < 2.5; float f = uGait.x + (id == 1. || id == 4. ? 0. : .5), c = cos(6.28318 * f), s = sin(6.28318 * f), up = max(0., -s), lift = up * up * (1.3 - .3 * up);
    float ph = P.z; if (front) { ry(P, N, vec3(.45, 0., .17), (1. - sm(ph, .09, .24)) * A * (.95 * lift - .12 * max(c, 0.))); ry(P, N, vec3(.45, 0., .50), bn.w * A * 1.30 * lift); ry(P, N, vec3(.46, 0., 1.02), bn.y * A * (-.40 * c - .34 * lift)); }
    else { ry(P, N, vec3(-.68, 0., .17), (1. - sm(ph, .09, .24)) * A * .85 * lift); ry(P, N, vec3(-.76, 0., .55), bn.w * A * -.62 * lift); ry(P, N, vec3(-.49, 0., .84), bn.z * A * .95 * lift); ry(P, N, vec3(-.60, 0., 1.12), bn.y * A * (-.36 * c - .42 * lift)); } }
  else if (id > 4.5 && id < 5.5) ry(P, N, vec3(.52, 0., 1.27), bn.y * uGait.z);
  else if (id > 5.5) { float k = bn.y * bn.y; P.y += k * uGait.w; P.x -= k * .20 * A; P.z += k * .10 * A; }
  #endif
  #ifdef TREE
  float c_ = cos(rt.x), s_ = sin(rt.x); mat2 R_ = mat2(c_, s_, -s_, c_); vT = rt.y; P.xy = R_ * P.xy * at.w; P.z *= at.w; N.xy = R_ * N.xy; float h_ = max(P.z, 0.); P.xy += normalize(uWd.xy + 1e-4) * h_ * h_ * (.0007 + .0022 * uGale.z) * (1. + .5 * sin(uT * 1.7 + at.x * 3. + at.y)); vP = P + at.xyz; vN = N;
  #else
  vP = (uGr * vec4(P, 1.)).xyz; vN = mat3(uGr) * N;
  #endif
  vC = vec4(col.rgb * col.rgb, col.a); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.slL = `uniform vec4 uLa[4]; uniform float uFogK; uniform vec4 uSk; layout(location = 0) out vec4 O;
vec3 warm(vec3 P, vec3 N, float wrap) { vec3 e = vec3(0.); for (int i = 0; i < 4; i++) { vec3 l = uLa[i].xyz - P; float r2 = dot(l, l), k = (dot(N, l) / sqrt(r2) + wrap) / (1. + wrap); e += uLa[i].w * max(k, 0.) / (r2 + .35) * exp(-r2 * .006); } return e * vec3(1., .50, .19); }
vec3 dome(vec3 N) { return (AMB * .95 + uSkyL * .5) * mix(.40 + .34 * uW.x, 1.05, .5 + .5 * N.z); } // by day the snow lights them from below
`;
SEA.glsl.slF = SEA.glsl.slL + `in vec3 vP, vN, vO; in vec4 vC; in float vT, vA; flat in float vM; uniform float uRime, uSunOn;
void main() { vec3 P = vP, V = normalize(uEye - P), N = normalize(vN), c = vC.rgb; float d = length(uEye - P);
  #ifndef TREE
  vec3 Ng = normalize(cross(dFdx(P), dFdy(P))); if (dot(Ng, V) < 0.) Ng = -Ng; if (dot(N, Ng) < -.15) N = -N;
  #endif
  if (vC.a < .004) { float nv = abs(dot(N, V)); O = vec4(fog(vec3(1.5, .80, .30) * mix(.8, 1.7, nv), d, uFogK * 2.) * uExt, 1.); return; }
  float ro = clamp((vC.a - .02) / .8, .06, 1.), me = 0., an = 0., she = 0.; vec3 Th = vec3(0., 0., -1.); if (vC.a < .108) { me = 1.; ro = clamp((vC.a - .05) / .05, .12, 1.); } bool sn = lum(c) > .66;
  #ifndef TREE
  { int m = int(vM + .5); sn = m == 9; vec3 q = vO; float fw = length(fwidth(q)), f4 = fbm(q * 4.3, 4, .55); vec3 g = vec3(0.);
    if (m == 1 || m == 2) { // coat and long hair: strands run one way, in locks
      vec3 e = vec3(.70, 0., -.72); Th = vec3(-.72, 0., -.70); if (m == 2) { Th = vec3(0., 0., -1.); e = vec3(1., 0., 0.); } else if (q.x > .95) { Th = vec3(.66, 0., -.75); e = vec3(.75, 0., .66); }
      float al = dot(q, Th), ac = dot(q, e), hf = m == 2 ? 460. : 560., k1 = 1. - sm(fw * hf, .45, 1.6), k2 = 1. - sm(fw * 130., .5, 1.8), s1 = noise3(vec3(al * (m == 2 ? 6. : 30.), q.y * hf, ac * hf)), s2 = noise3(vec3(al * (m == 2 ? 3. : 11.), q.y * 130., ac * 130.) + 5.);
      if (m == 1) { c = mix(vec3(lum(c)) * vec3(1.10, 1., .92), c, .72) * .80; float bk = sm(N.z, .15, .90) * sm(q.z, .95, 1.25), be = max(sm(-N.z, .05, .75) * step(.55, q.z), .8 * sm(.74 - q.z, 0., .30)) * step(q.x, .92); c *= mix(1.04, .62, bk); c = mix(c, lum(c) * vec3(1.62, 1.22, .82) * 1.30, .55 * be); } else c = mix(vec3(lum(c)), c, .80);
      c *= 1. + (m == 2 ? .50 : .80) * k1 * (s1 - .5) + (m == 2 ? .42 : .42) * k2 * (s2 - .5) + (m == 2 ? .20 : .55) * (f4 - .5); g = (e * (s1 - .5) + vec3(0., 1., 0.) * (s2 - .5)) * (m == 2 ? .8 : .55) * k1; an = m == 2 ? .55 : .20; she = m == 1 ? .35 : .15; ro = m == 1 ? .78 : .55; }
    else if (m == 3) { float s = noise3(q * 210.), w = noise3(q * 34.), k = 1. - sm(fw * 210., .5, 1.8); c *= .78 + .55 * w * f4 * 1.6; c = mix(c, vec3(.085, .055, .036), .45 * sm(w * .5 + f4 * .5, .56, .70)); ro = clamp(mix(.48, .80, sm(f4, .40, .62)) + .16 * k * (s - .5), .3, 1.); g = (vec3(s, noise3(q * 210. + 9.), noise3(q * 210. + 19.)) - .5) * .22 * k; }
    else if (m == 4) { float w = fbm(q * 26., 4, .6); c = mix(c, c * vec3(.42, .36, .28), sm(w, .46, .70) * .85); ro = mix(.26, .62, sm(w, .40, .68)); g = (vec3(noise3(q * 90.), noise3(q * 90. + 7.), noise3(q * 90. + 13.)) - .5) * .10; }
    else if (m == 5) { float hf = 420., k = 1. - sm(fw * hf, .5, 1.7), a = sin(q.x * hf * 1.6) * sin((q.y + q.z) * hf * 1.6), b = noise3(q * vec3(90., 90., 90.)); c *= .86 + .22 * k * a + .34 * (b - .5) + .45 * (f4 - .4); g = vec3(cos(q.x * hf * 1.6), cos((q.y + q.z) * hf * 1.6), b - .5) * .20 * k; ro = .95; she = .55; }
    else if (m == 6 || m == 7) { // painted boards and bare timber: grain along the board, chips down to the wood, dirt that has crept up
      vec3 u = vec3(q.x * 2.6, q.y * 95., q.z * 95.); float k = 1. - sm(fw * 95., .5, 1.9), gr = noise3(u), g2 = noise3(u * vec3(1., .23, .23) + 4.), ck = abs(noise3(vec3(q.x * 1.7, q.y * 38., q.z * 38.) + 11.) - .5), ch = fbm(q * vec3(13., 40., 40.), 4, .62), wo = fbm(q * vec3(3., 5., 5.) + 2., 3, .5); vec3 wd = vec3(.235, .150, .083) * (.55 + .55 * gr + .45 * g2);
      if (m == 6) { float w = sm(ch * .62 + wo * .38, .640, .675); c *= .80 + .26 * k * gr + .34 * (f4 - .3); c = mix(c, vec3(lum(c)) * vec3(1.15, .95, .85), .12 + .25 * wo); c = mix(c, wd, w * .9); ro = clamp(ro + .18 * (wo - .4) + .25 * w, .35, .95); g.z += (w - .5) * .06; } else { c *= .52 + .50 * gr + .42 * g2; ro = .82; }
      float cr = (1. - sm(ck, .0, .012 + fw * 20.)) * sm(wo, .42, .6) * k; c *= 1. - .28 * cr; g += vec3(0., gr - .5, gr - .5) * .20 * k; c = mix(c, vec3(.026, .021, .017), .60 * (1. - sm(q.z + (f4 - .5) * .35, .46, .74)) * step(.42, q.z)); }
    else if (m == 8) { float w = fbm(q * 19., 5, .62), s = noise3(q * 160.); me = 1. - sm(w, .46, .58); c = mix(vec3(.085, .083, .084) + .55 * (c - .025), vec3(.105, .043, .019) * (.6 + .8 * s), 1. - me); ro = mix(.46, .92, 1. - me) + .10 * (s - .5); g = (vec3(s, w, noise3(q * 160. + 5.)) - .5) * .30; }
    else if (m == 11) { c *= .75 + .5 * noise3(vec3(q.x * 5., q.y * 5., q.z * 260.)) * .3 * (1. - sm(fw * 260., .5, 2.)) + .3 * (f4 - .3); ro = .75; }
    N = normalize(N + g - N * dot(g, N)); }
  { int m = int(vM + .5); float n_ = fbm(vO * 9., 4, .62), h_ = noise3(vO * (m == 1 || m == 2 ? 190. : 70.)), q = sm(N.z + (n_ - .5) * .95 + (h_ - .5) * (m == 1 || m == 2 ? .75 : .3), 1.42 - .60 * uRime, 1.54 - .60 * uRime); if (m == 10 || m == 9) q = 0.; if (m == 1) q *= .75; if (q > .01) { c = mix(c, vec3(.78, .81, .86), q * .94); ro = mix(ro, .92, q); me *= 1. - q; an *= 1. - q; she *= 1. - q; if (q > .6) sn = true; } }
  if (vM > 8.5 && vM < 9.5) { float n_ = noise3(vO * 55.), n2 = noise3(vO * 210.); c = vec3(.80, .84, .90) * (.90 + .12 * n_); N = normalize(N + (vec3(n_, noise3(vO * 55. + 7.), n2) - .5) * .28); ro = .92; }
  #else
  { float r = length(vO.xy), a = atan(vO.y, vO.x), fw = length(fwidth(vO)), k = 1. - sm(fw, .035, .16), t1 = noise3(vec3(a * r * 9., r * 2.6, vO.z * 5.)), t2 = noise3(vec3(a * r * 26. + r * 9., r * 7., vO.z * 13. + 4.)), t = t1 * .60 + t2 * .40; if (r > .16) { if (k > .05 && t < mix(0., .37, k)) discard; vec3 gn = vec3(.020, .034, .030) * (.7 + .8 * t2);
    if (sn) { float b1 = noise3(vec3(a * r * 3.2, r * 1.8, vO.z * 2.1) + 3.), q = sm(b1 * .66 + t * .34, .33, .47); c = mix(gn, c * (.80 + .34 * t2), mix(.86, q, k)); sn = q > .5; } N = normalize(N + (vec3(t1, t2, noise3(vO * 6. + 9.)) - .5) * 1.1 * k); } }
  c *= sn ? 1. : .70 + .55 * vT; { float q = (1. - float(sn)) * sm(N.z + (noise3(P * 3.1) - .5) * .9, .72, 1.05) * .55; c = mix(c, vec3(.74, .78, .84), q); }
  #endif
  vec3 L = dome(N), w = warm(P, N, sn ? .35 : .18);
  #ifndef TREE
  w *= .42 * vA * vA; L *= mix(.10, 1., vA * vA);
  #endif
  w += lampat(P) * .8 * vA; L += w; float nl = max(dot(N, -SUN), 0.) * uSunOn; vec3 o = c * (1. - me) * (L + SUNC * nl / 3.14159);
  #ifndef TREE
  if (she > 0.) o += c * she * pow(1. - max(dot(N, V), 0.), 3.) * (L * 1.6);
  if (an > 0. && d < 40.) { vec3 T1 = normalize(Th + N * .12); for (int i = 0; i < 4; i++) { vec3 l = uLa[i].xyz - P; float r2 = dot(l, l); vec3 h_ = normalize(l / sqrt(r2) + V); float th = dot(T1, h_); o += c * an * uLa[i].w * vec3(1., .5, .19) * pow(max(1. - th * th, 0.), 28.) * max(dot(N, l) / sqrt(r2) + .2, 0.) * 1.6 / (r2 + .35) * vA; } float ts = dot(T1, normalize(V + vec3(0., 0., 1.))); o += c * an * dome(vec3(0., 0., 1.)) * pow(max(1. - ts * ts, 0.), 14.) * .55 * max(N.z + .3, 0.) * vA; }
  if (vM > .5 && vM < 2.5) me = 0.;
  #endif
  if (d < 40.) { vec3 R_ = reflect(-V, N); float fr = pow(1. - max(dot(N, V), 0.), 5.), g = (1. - ro) * (1. - ro); vec3 F = mix(vec3(.035 + .5 * fr * g), c, me); vec3 dr = dome(R_); dr = mix(dr, vec3(lum(dr)) * vec3(1.06, 1., .90), .8 * me); o += F * dr * mix(.6 * g, 1., me) * vA; for (int i = 0; i < 4; i++) { vec3 l = normalize(uLa[i].xyz - P); float r2 = dot(uLa[i].xyz - P, uLa[i].xyz - P), nh = max(dot(N, normalize(l + V)), 0.); o += F * uLa[i].w * vec3(1., .5, .19) * pow(nh, mix(180., 7., ro)) * (1. - ro * .8) * 2.2 / (r2 + .35) * sm(dot(N, l), .02, .30) * vA; } }
  if (sn) o += c * spark(P, N, V, d, w * .8, 0.);
  O = vec4(fog(o, d, uFogK) * uExt, 1.); }`;
SEA.glsl.slgH = `uniform vec4 uGo; float nsm(vec3 p) { float n = float(textureSize(uN, 0).x); vec3 q = p / 24. * n + .5, i = floor(q), f = q - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return .5 + .5 * textureLod(uN, (i + f - .5) / n, 0.).x; } // no creases where one texel meets the next
float mid(float y) { return 5.5 * sin(y / 61.) + 2.4 * sin(y / 37. + 1.3); }
float road(vec2 p, float fw) { float x = p.x - mid(p.y), a = abs(x), f = 1. - sm(fw, .02, .12), n = nsm(vec3(p * .55, 2.)), m = nsm(vec3(p * .17, 5.)), h = 0.;
  h -= .040 * f * (exp(-pow((a - .50) / .045, 2.)) - .45 * exp(-pow((a - .60) / .05, 2.)) - .45 * exp(-pow((a - .40) / .05, 2.))); if (f > 0.) h -= f * (1. - sm(a, .22, .42)) * .050 * sm(nsm(vec3(p.x * 5.2, p.y * 3.3, 9.)), .50, .68); h += f * .010 * nsm(vec3(p * 6.3, 3.)) * sm(a, .7, 1.4);
  h += sm(a, 1.55, 3.3) * (.36 + .42 * n) + sm(a, 3., 22.) * (1.9 * m + .5 * n) - sm(a, 1.2, 1.7) * .02; return h; }
`;
SEA.glsl.slgV = SEA.glsl.slgH + `out vec3 vP; void main() { vec2 p = uGo.xy + position.xy; p.x += mid(p.y); vP = vec3(p, road(p, .10) + uGo.z); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.slgF = SEA.glsl.slL + SEA.glsl.slgH + `in vec3 vP;
uniform vec4 uTr[16];
float lumps(vec2 p) { return .30 * (.57 * nsm(vec3(p * .42, 5.)) + .29 * nsm(vec3(mat2(.8, .6, -.6, .8) * p * .85, 15.)) + .14 * nsm(vec3(mat2(.6, -.8, .8, .6) * p * 1.7, 25.))) + .085 * nsm(vec3(p * 1.55, 8.)); } // old falls gone soft
vec2 pits(vec2 p, float fw) { vec2 i0 = floor(p / .62), o = vec2(0.); for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 c = i0 + vec2(float(i), float(j)); vec3 h = h3(c + 71.); if (h.z < .87) continue; vec2 q = p - (c + .2 + .6 * h.xy) * .62; float r = .045 + .11 * fract(h.z * 17.3), l = length(q) + .02 * (nsm(vec3(p * 21., 3.)) - .5); o.x = max(o.x, 1. - sm(l, r * .55, r + fw)); o.y = max(o.y, 1. - sm(abs(l - r * 1.25), 0., r * .45 + fw)); } return o; } // where a branch has let go of its load
void main() { vec3 P = vP, V = normalize(uEye - P); float d = length(uEye - P), fw = max(length(dFdx(P.xy)), length(dFdy(P.xy))), a = abs(P.x - mid(P.y)), e = max(mix(.012, .075, sm(a, .85, 1.7)), fw * .9), h = road(P.xy, fw);
  vec2 g = vec2(road(P.xy + vec2(e, 0.), fw) - h, road(P.xy + vec2(0., e), fw) - h) / e; float k = exp(-d / 30.); if (k > .04) { mat2 rs = mat2(.819, .574, -.574, .819); vec2 ps = rs * P.xy; float s0 = snowh(vec3(ps, 0.), fw); g += (vec2(snowh(vec3(ps + vec2(e, 0.), 0.), fw) - s0, snowh(vec3(ps + vec2(0., e), 0.), fw) - s0) * rs) / e * k * mix(.45, 1., sm(a, 1.2, 2.6)); } { vec2 r_ = mat2(.86, .51, -.51, .86) * P.xy; g += .10 * k * (vec2(nsm(vec3(r_ * 1.3, 2.4)), nsm(vec3(r_.yx * 1.3 + 9., 7.))) - .5); } float off = sm(a, 1.25, 2.7), k2 = exp(-d / 48.) * off, h0 = lumps(P.xy); { float e2 = max(.06, fw); g += vec2(lumps(P.xy + vec2(e2, 0.)) - h0, lumps(P.xy + vec2(0., e2)) - h0) / e2 * .95 * k2; } vec2 pt = vec2(0.); float un = 0.; if (d < 60.) for (int i = 0; i < 16; i++) { vec2 t = P.xy - uTr[i].xy; float l = length(t) / uTr[i].z; if (l > 3.2 || uTr[i].w < .5) continue; float q = 1. - sm(l + .5 * (nsm(vec3(P.xy * 1.7, 4.)) - .5), .25, 2.9); un = max(un, q); g += t / max(length(t), .05) * .55 * sm(l, .1, .5) * (1. - sm(l, .5, 1.3)); } vec3 N = normalize(vec3(-g, 1.));
  float tr = 1. - sm(a, .9, 1.9), rut = exp(-pow((a - .50) / .06, 2.)); vec3 c = mix(vec3(.80, .835, .89), vec3(.62, .655, .72), tr * (.45 + .4 * nsm(vec3(P.xy * 1.9, 4.)))); c *= 1. - .46 * rut * (1. - sm(fw, .03, .15));
  vec2 q = P.xy - uSk.xy; float al = dot(q, uSk.zw), ac = dot(q, vec2(uSk.w, -uSk.z)); float sh = .62 * exp(-pow(max(abs(al - .05) - 1.05, 0.) / .30, 2.) - pow(ac / .60, 2.)) + .50 * exp(-pow(max(abs(al - 3.0) - .55, 0.) / .35, 2.) - pow(ac / .42, 2.)); vec3 w = warm(P, N, .15) * vec3(1.05, 1.35, 1.9); w = mix(w, lum(w) * vec3(1.10, 1., .92), .55); { float cl = sm(nsm(vec3(P.xy * .8, 12.)), .46, .72) * sm(a, 2.2, 4.4) * (1. - sm(fw, .008, .035)), n1 = nsm(vec3(P.x * 46. + P.y * 11., P.y * 13., 2.)), n2 = nsm(vec3(P.y * 52. - P.x * 9., P.x * 12., 6.)); c = mix(c, vec3(.060, .050, .036), .80 * cl * max(sm(n1, .80, .86), sm(n2, .82, .88))); c *= mix(1., .70 + .55 * sm(h0, .10, .26), off * exp(-d / 60.)); c *= 1. - .20 * pt.x + .08 * pt.y; c = mix(c, vec3(.075, .062, .045), .55 * un * un * max(sm(n1, .62, .78), sm(n2, .62, .80)) * (1. - sm(fw, .01, .05))); c *= 1. - .58 * un; }
  float hw = nsm(vec3(P.xy * .55, 2.)), sd = dot(N, normalize(vec3(-.62, .34, .52))); c *= mix(.80, 1.06, sm(hw, .25, .70)); c = mix(c, c * vec3(.86, .82, .78), tr * .5 * sm(nsm(vec3(P.xy * vec2(3.2, .9), 6.)), .45, .7));
  vec3 L = dome(N) * clamp(.34 + 1.22 * sd, .30, 1.55) * (1. - .34 * sm(a, 3.6, 8.)) * (1. - sat(sh)) + w * (1. - .55 * sat(sh)); vec3 o = c * L + c * spark(P, N, V, d, w * .9 + AMB * .10, 0.); O = vec4(fog(o, d, uFogK) * uExt, 1.); }`;
SEA.glsl.slsF = SEA.glsl.slL + `in vec2 vQ; uniform mat4 uInv; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); vec3 d = normalize(a.xyz / a.w - uEye); float u = max(d.z, 0.); vec2 p = d.xy / (u + .16) + uT * vec2(.03, .012); float n = fbm(vec3(p * .8, 3.), 5, .55); O = vec4(mix(HAZE, HAZE * mix(.55, .98, sm(n, .36, .64)), sm(u, .02, .45)) * uExt, 1.); }`;
SEA.glsl.slwV = `in vec3 at; in vec4 rnd; uniform vec4 uLa[4]; uniform vec3 uWo, uWr, uSnB; uniform vec2 uRes; uniform vec4 uSnk; out vec4 vC; out vec2 vQ; // uWo: how far the wind has carried them, uWr: wind as one feels it, uSnk: share of flakes, size, warmth of lamps
void main() { vQ = position.xy; vec3 F = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), c0 = uEye + vec3(F.xy, 0.) * uSnB.x * .30 + vec3(0., 0., uSnB.z * .12); vec3 p = at * uSnB + uWo * (.80 + .40 * rnd.w); p.z -= uT * .3 * rnd.x; p = mod(p - c0 + uSnB * .5, uSnB) - uSnB * .5; vec3 e = uSnB * .5 - abs(p); float ed = sm(e.x, 0., 2.) * sm(e.y, 0., 2.) * sm(e.z, 0., 1.); p += c0;
  p += .10 * vec3(sin(uT * 2.1 + rnd.x * 40.), cos(uT * 1.7 + rnd.y * 40.), sin(uT * 2.6 + rnd.w * 40.)); float d = length(p - uEye), on = ed * sm(d, .5, 1.3) * step(rnd.z, uSnk.x); if (on < .01) { vC = vec4(0.); gl_Position = vec4(2., 2., 2., 1.); return; }
  float r = uSnk.y * (.45 + 1.1 * rnd.y * rnd.y), pr = r * projectionMatrix[1][1] / d * uRes.y * .5, a = min(1., pr / .9); r *= max(1., .9 / max(pr, 1e-3)); vec3 D = (p - uEye) / d, v = uWr * (.8 + .4 * rnd.w), vs = v - D * dot(v, D); float l = length(vs); vec3 Y = l > .01 ? vs / l : vec3(0., 0., 1.), X = normalize(cross(D, Y)); float hl = r + l * .0075;
  vec3 L = AMB * 1.15 + uSkyL * 1.5 + lampat(p) * 1.1; for (int i = 0; i < 4; i++) { vec3 q = uLa[i].xyz - p; L += uLa[i].w * vec3(1., .5, .19) * .9 / (dot(q, q) + .5); } vC = vec4(vec3(.90, .92, .96) * L * uExt, on * a * mix(1., .55, sm(hl / r, 1., 9.)) * exp(-d * .012)); gl_Position = projectionMatrix * viewMatrix * vec4(p + X * position.x * r + Y * position.y * hl, 1.); }`;
SEA.glsl.slgaF = `in vec2 vQ; uniform mat4 uInv; layout(location = 0) out vec4 O; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); vec3 d = normalize(a.xyz / a.w - uEye); vec2 q = vec2(atan(d.x, d.y) * 3., d.z * 5.); float n = fbm(vec3(q.x * .9 + uT * 1.5, q.y * 1.6 + uT * .35, uT * .16), 5, .55), m = noise3(vec3(q.x * 2.2 + uT * 4.2, q.y * 5.5 + uT * .9, uT * .5)); float k = sat(uGale.y * 1.7 - .55 + uGale.y * .45 * n) + uGale.z * uGale.z * .34 * sm(n * .7 + m * .3, .46, .70); O = vec4(HAZE * (1.10 + .30 * (n - .5) * (1. - uGale.y) + .10 * m) * uExt, sat(k)); }`;
SEA.glsl.slhV = `in vec4 at; uniform float uFogK; uniform vec2 uRes; out vec2 vQ; out vec3 vC; void main() { vQ = position.xy; float d = length(at.xyz - uEye), r = .62 * (1. + .8 * uGale.z); vec3 X = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vC = vec3(1., .56, .22) * at.w * exp(-d / uFogK * .8 - d * uGale.x) * uExt * (.92 + .08 * sin(uT * 7. + at.y)); gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + (X * position.x + Y * position.y) * r * (1. + d * .03), 1.); }`;
SEA.glsl.slhF = `in vec2 vQ; in vec3 vC; layout(location = 0) out vec4 O; void main() { float r = dot(vQ, vQ), a = exp(-r * 5.) * .30 + exp(-r * 60.) * .9; O = vec4(vC * a * sm(1. - r, 0., .4), 1.); }`;

SEA.glsl.slcV = `uniform mat4 uGr; out vec2 vQ; out vec3 vP; void main() { vQ = vec2(1.35 + position.x * 3.7, position.y * 1.35); vP = (uGr * vec4(vQ, .016, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`; // where runners and hooves press, and what stands between the ground and the sky
SEA.glsl.slcF = `in vec2 vQ; in vec3 vP; uniform float uFogK; layout(location = 0) out vec4 O; float hf(vec2 p) { return exp(-dot(p, p) / .0062) * .75 + exp(-dot(p, p) / .030) * .30; } void main() { vec2 q = vQ; float ay = abs(q.y), run = (1. - sm(q.x, 1.10, 1.40)) * sm(q.x, -1.52, -1.40);
  float a = .46 * exp(-pow(max(ay - .34, 0.) / .30, 2.) - pow(max(abs(q.x + .1) - 1.05, 0.) / .34, 2.)); a = max(a, .74 * exp(-pow((ay - .50) / .040, 2.)) * run); a += .30 * exp(-pow((ay - .50) / .13, 2.)) * run * (1. - a); a = max(a, .34 * exp(-pow(q.y / .36, 2.) - pow(max(abs(q.x - 3.0) - .45, 0.) / .40, 2.)));
  float h = 0.; h = max(max(hf(vec2(q.x - 3.55, ay - .165)), hf(vec2(q.x - 2.41, ay - .17))), 0.); a = 1. - (1. - a) * (1. - min(h, .85)); O = vec4(vec3(.004, .006, .011) * uExt, a * exp(-length(uEye - vP) / 60.) * (1. - uGale.y)); }`;
