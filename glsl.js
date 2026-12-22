SEA.glsl = {};
SEA.glsl.common = `
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;
uniform float uT; uniform vec3 uEye; uniform sampler3D uN; uniform sampler2D uSky; uniform float uExt;
const vec3 SUN = vec3(.44604, .74233, -.5);
const vec3 SUNC = vec3(1., .57758, .35153) * 6.6;
const vec3 HAZE = vec3(.39676, .52100, .74540) * .75;
const vec3 AMB = vec3(.30947, .39157, .82279);
#define sat(x) clamp(x, 0., 1.)
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
float sm(float x, float a, float b) { x = sat((x - a) / (b - a)); return x * x * (3. - 2. * x); }
vec3 hsv(vec3 c, float s, float v) { float m = max(c.r, max(c.g, c.b)); return max(vec3(0.), m - (m - c) * s) * v; }
vec4 nz(vec3 p) { return texture(uN, p / 24.); }              // x: value about 0, yzw: gradient
float fbm(vec3 p, int o, float r) { float a = 1., s = 0., t = 0.; for (int i = 0; i < o; i++) { s += a * textureLod(uN, p / 24., 0.).x; t += a; a *= r; p = p * 2.03 + 7.3; } return .5 + s / t * .5; }
vec2 skyuv(vec3 d) { float t = atan(d.x, d.y), h = (6500. * d.z / max(length(d.xy), 1e-3) + 40.) / 5590.; return vec2((t + .035) / 1.5707963 + .5 - .00055 * uT, .004 + .990 * sat(h)); }
vec3 sky(vec3 d, float lod) { return hsv(textureLod(uSky, skyuv(d), lod).rgb, 1.05, 1.); }
vec3 fog(vec3 c, float d, float k) { return mix(HAZE, c, exp(-d / k)); }
uniform sampler2D uPet; const vec4 PETR = vec4(-40., -62., 150., 126.);
float petd(vec2 p) { vec2 u = (p - PETR.xy) / PETR.zw; return any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.))) ? 0. : textureLod(uPet, u, 0.).r; }
vec3 h3(vec2 p) { uvec2 q = uvec2(ivec2(floor(p) + 32768.)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15)) * 2246822519u; uint m = (n ^ (n >> 13)) * 3266489917u; m ^= m >> 16; return vec3(float(m & 1023u), float((m >> 10) & 1023u), float((m >> 20) & 1023u)) / 1023.; }
`;
SEA.glsl.shadow = `
uniform sampler2DShadow uS0, uS1, uST; uniform sampler2D uG; uniform mat4 uM0, uM1, uMT, uMG; uniform vec2 uPx0, uPx1, uPxT; uniform vec4 uTun, uGust;
const vec2 K[10] = vec2[10](vec2(0.224,0.000),vec2(-0.286,0.262),vec2(0.044,-0.498),vec2(0.360,0.469),vec2(-0.661,-0.117),vec2(0.626,-0.398),vec2(-0.209,0.779),vec2(-0.399,-0.769),vec2(0.866,0.316),vec2(-0.901,0.372));
float sun(vec3 P, vec3 N, float soft) {
  vec3 q = (uM0 * vec4(P + N * .014, 1.)).xyz; vec2 e = abs(q.xy - .5); float s = 0., n = 0., w = 1. - sm(max(e.x, e.y), .455, .495);
  #ifdef LOWQ
  #define TAPS 6
  #else
  #define TAPS 10
  #endif
  if (w > 0.) { for (int i = 0; i < TAPS; i++) n += texture(uS0, vec3(q.xy + K[i] * uPx0 * soft, q.z)); n /= float(TAPS); }
  if (w < 1.) { q = (uM1 * vec4(P + N * .07, 1.)).xyz; if (all(greaterThan(q.xy, vec2(.001))) && all(lessThan(q.xy, vec2(.999)))) { for (int i = 0; i < 5; i++) s += texture(uS1, vec3(q.xy + K[i] * uPx1, q.z)); s *= .2; } else s = 1.; }
  s = mix(s, n, w); if (s <= 0.) return 0.;
  q = (uMT * vec4(P + N * .014, 1.)).xyz; if (all(greaterThan(q.xy, vec2(.002))) && all(lessThan(q.xy, vec2(.998))) && q.z > 0.) { float t = 0.; for (int i = 0; i < TAPS; i++) t += texture(uST, vec3(q.xy + K[i] * uPxT * soft, q.z)); s *= t / float(TAPS); }
  q = (uMG * vec4(P, 1.)).xyz; if (all(greaterThan(q.xy, vec2(.002))) && all(lessThan(q.xy, vec2(.998)))) { vec2 v = vec2(sin(uT * 1.6 + P.y * .5) + .5 * sin(uT * 3.3 + P.y * .9 + P.x), .6 * sin(uT * 1.3 + P.y * .4 + 1.)) * .0016; s *= 1. - texture(uG, q.xy + v * vec2(1.6, 1.)).r; }
  return s;
}
float ENVK = 1.;
vec3 lit(vec3 P, vec3 N, vec3 V, vec3 alb, float rough, float f0, float metal, vec3 L, float sh) {
  float nl = dot(N, -SUN), nv = max(dot(N, V), 1e-3); nl = max(nl, 0.);
  vec3 F0 = mix(vec3(f0), alb, metal), H = normalize(V - SUN); float nh = max(dot(N, H), 0.), a = max(rough * rough, .002), a2 = a * a, dd = nh * nh * (a2 - 1.) + 1.;
  float D = a2 / (3.14159 * dd * dd), vis = .25 / mix(nl * nv + 1e-4, 1., a) ; vec3 F = F0 + (1. - F0) * pow(1. - max(dot(V, H), 0.), 5.);
  vec3 c = alb * (1. - metal) * (nl * sh * SUNC / 3.14159 + L) + min(D * vis * F, vec3(8.)) * SUNC * nl * sh;
  vec3 R = reflect(-V, N); vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a4 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * a4 + r.zw;
  float occ = sat(lum(L) / .36); vec3 e = mix(L * 1.2, sky(vec3(R.xy, abs(R.z)), 1. + rough * 8.) * mix(.35, 1., sat(R.z * 3. + .5)), occ);
  return c + e * max(F0 * ab.x + ab.y, 0.) * mix(.3, 1., occ) * ENVK;
}
`;
// ---------------------------------------------------------------- everything built from meshes
SEA.glsl.vert = `
in vec4 p4; in vec3 nr; in vec4 al;
uniform vec2 uUe; uniform vec3 uLo, uEx; out vec3 vP, vN, vL; out vec2 vU; out float vV, vS;
#ifdef PAL
uniform highp sampler2D uPal; flat out vec4 vA1, vA2, vA3;
#endif
#ifdef INST
in vec3 m0, m1, m2, m3; in vec4 il; uniform float uCount;
#ifdef NLEAF
in vec3 x;
#endif
#endif
#ifdef CLOTH
in vec3 xa, xb; uniform vec2 uW;
#endif
#ifdef GROUP
uniform mat4 uGr; out vec3 vQ;
#endif
void main() {
  vec3 p = uLo + uEx * p4.xyz, n = nr; vL = al.rgb * al.rgb; vS = al.a; vV = p4.w; vU = uv * uUe;
  #ifdef PAL
  { int i = int(uv.x * 65535. + .5); vA1 = texelFetch(uPal, ivec2(0, i), 0); vA2 = texelFetch(uPal, ivec2(1, i), 0); vA3 = texelFetch(uPal, ivec2(2, i), 0); }
  #endif
  #ifdef CLOTH
  p += uW.x * xa + uW.y * xb;
  #endif
  #ifdef GROUP
  vQ = p; p = (uGr * vec4(p, 1.)).xyz; n = mat3(uGr) * n;
  #endif
  #ifdef INST
    mat3 M = mat3(m0, m1, m2);
    #ifdef NLEAF
    float rank = float(gl_VertexID / NLEAF) / uCount, F = il.w, k = pow(1. / F, .42) * (F > .995 ? 1. : 1. - sm(rank, F * .82, F));
    vec3 b = x, q = (p - b) * k; float ph = dot(b, vec3(9.1, 7.3, 5.7)) + m3.x + m3.y;
    float fl = sin(uT * 2.6 + ph) * .10 + sin(uT * 5.3 + ph * 1.7) * .05; q += cross(vec3(fl, fl * .7, -fl * .5), q); p = b + q;
    #endif
    vec3 w = M * p;
    #ifndef RIGID
    float hgt = max(0., p.z + .5); w.xy += vec2(sin(uT * 1.6 + m3.y * .7) + .5 * sin(uT * 3.3 + m3.y), .7 * sin(uT * 1.4 + m3.x + 1.)) * .012 * hgt * length(m2) * step(length(m3 - uEye), 60.);
    #endif
    p = w + m3; n = M * (n / vec3(dot(m0, m0), dot(m1, m1), dot(m2, m2))); vL *= il.rgb;
  #endif
  #ifdef BLADE
  { float h = vU.y, g = sin(uT * 1.9 + p.x * 1.7 + p.y * 1.1) + .5 * sin(uT * 3.7 + p.x * 3.1 - p.y); p.xy += vec2(.7, .5) * g * .016 * h * h; }
  #endif
  #ifdef FLUTTER
  { float a = sin(uT * 2.4 + dot(floor(p * 7.), vec3(1.7, 2.3, 3.1))) * .005 * vU.y; p += vec3(a, a, 0.); }
  #endif
  vP = p; vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
SEA.glsl.frag = `
in vec3 vP, vN, vL; in vec2 vU; in float vV, vS; layout(location = 0) out vec4 O;
uniform sampler2D uMap, uMap2, uRefl; uniform vec3 uCol, uC1, uC2, uC2T, uTint; uniform vec4 uP, uQ; uniform vec2 uRes; uniform float uReflOn, uEm;
#ifdef PAL
flat in vec4 vA1, vA2, vA3;
#endif
#ifdef GROUP
in vec3 vQ;
#endif
// uP: rough f0 metal bump   uQ: gain sat varamt noise/em
vec3 bumpy(vec3 N, vec3 P, float h, float hx, float hy, float k, bool ff) {
  vec3 dx = dFdx(P), dy = dFdy(P), r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1); det *= ff ? 1. : -1.;
  vec3 g = sign(det) * ((hx - h) * r1 + (hy - h) * r2); return normalize(abs(det) * N - k * g);
}
void main() {
  vec3 P = vP, V = normalize(uEye - P), N = normalize(vN), L = vL, c = uCol, em = vec3(0.); float dist = length(uEye - P), rough = uP.x, f0 = uP.y, metal = uP.z; bool ff = true;
  #ifdef TWO
  if (dot(N, V) < 0.) N = -N;
  #endif
  vec3 Ng = N;
  #ifdef TEXD
    vec2 dx = dFdx(vU), dy = dFdy(vU); c = texture(uMap, vU).rgb;
    float h0 = lum(c), h1 = lum(texture(uMap, vU + dx).rgb), h2 = lum(texture(uMap, vU + dy).rgb);
    c = hsv(c, uQ.y, uQ.x * (1. - uQ.z * .5 + uQ.z * vV)) * uTint;
    N = bumpy(N, P, h0, h1, h2, uP.w * exp(-dist / 26.), ff);
  #endif
  #ifdef PLAIN
    float v = 1. + uQ.z * (vV - .5); if (uQ.w > 0.) v += (fbm(P * uQ.x, 4, .5) - .5) * uQ.w * 1.3; c = uCol * max(v, 0.);
  #endif
  #ifdef PAL
    { rough = vA1.a; f0 = vA2.x; metal = vA2.y; float v = 1. + vA2.z * (vV - .5);
    #ifdef GROUP
    vec3 Pn = vQ;
    #else
    vec3 Pn = P;
    #endif
    if (vA2.w > 0. && dist < 70.) v += (fbm(Pn * vA3.x, 4, .5) - .5) * vA2.w * 1.3 * (1. - sm(dist, 45., 70.)); c = vA1.rgb * max(v, 0.); if (vA3.w > .5 && Ng.z > .35) c = mix(c, turf(P, dist), sm(Ng.z, .35, .6));
    if (vA3.z > .5) { if (vA3.z < 1.5) em = vA1.rgb * (fbm(Pn * 1.3, 2, .5) + .6 * vV) * vA3.y; else { float nv = abs(dot(Ng, normalize(uEye - P))); em = vA1.rgb * vA3.y * uEm * mix(vec3(.74, .50, .28), vec3(1.10, 1.03, .96), sm(nv, .10, .88)); c *= .35; } } }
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
  #ifdef BLOOM
    L = mix(L, lum(L) * vec3(1.50, 1.03, 1.24), .60) * 1.14;
  #endif
  #ifdef LEAF
    c = vV < .62 ? mix(uCol, uC1, vV / .62) : mix(uC1, uC2, (vV - .62) / .38);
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
  #ifdef FALLEN
    if (Ng.z > .72) { vec4 pt = petals(P.xy, petd(P.xy) * sm(Ng.z, .72, .9)); c = mix(c, pt.rgb, pt.a); rough = mix(rough, .7, pt.a); f0 = mix(f0, .02, pt.a); N = normalize(mix(N, Ng, pt.a));
    #ifdef ROAD
    pu *= 1. - pt.a; dm *= 1. - pt.a;
    #endif
    }
  #endif
  float back = dot(Ng, -SUN), sh = 0.;
  #ifdef TRAIN
    float tn = sm(P.x, uTun.x, uTun.y) * (1. - sm(P.x, uTun.z, uTun.w)); L = mix(L * .05 + vec3(.20, .125, .062) * sat(lum(L) * 1.2 + .45), L, tn);
    { vec3 q = P - vec3(uGust.x, -16., 2.1); float inn = sm(1.338 - abs(q.y), 0., .012) * step(abs(q.x), 13.25) * sm(q.z, .96, 1.) * (1. - sm(q.z, 3.8, 3.95)), hx = abs(fract(q.x / 2.1 + .5) - .5) * 2.1; L += inn * vec3(.46, .295, .15) * (.55 + .45 * max(Ng.z, 0.)) * (.62 + .38 * exp(-hx * hx * 1.6)) * mix(.75, 1.2, sm(q.z, 1.4, 3.3)); }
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
    vec3 col = lit(P, N, V, c, rough, f0, metal, L, sh);
  #endif
  #ifdef ROAD
    if (mir_) { vec2 ruv = gl_FragCoord.xy / uRes + (N.xy - Ng.xy) * vec2(.10, .25) * (1. - dm * .4); float nv = max(dot(N, V), 0.), F = .04 + .96 * pow(1. - nv, 5.); float rr = max(.62 - .36 * dm - .7 * pu, 0.);
      vec3 rf = textureLod(uRefl, ruv, rr * 7.).rgb; col += rf * F * mix(.05 + .12 * dm, 1., sat(pu * 1.5)) * (1. - rr * .7); }
  #endif
  #ifdef BEACH
    { float nv = max(dot(Ng, V), 0.); col += sky(reflect(-V, Ng), 3.) * (.02 + .5 * pow(1. - nv, 5.)) * wet * .8; }
  #endif
  col += em;
  #ifdef TRAIN
  O = vec4(fog(col, dist, 260.), 1.);
  #else
  O = vec4(fog(col, dist, 260.) * uExt, 1.);
  #endif
}`;
SEA.glsl.glaze = `
in vec3 vP, vN, vL; in vec2 vU; in float vV, vS; layout(location = 0) out vec4 O; flat in vec4 vA1, vA2, vA3; uniform float uEm;
#ifdef GROUP
in vec3 vQ;
#endif
void main() { vec3 V = normalize(uEye - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float nv = max(dot(N, V), 0.), F = .05 + .95 * pow(1. - nv, 5.), d = length(uEye - vP); vec3 R = reflect(-V, N), H = normalize(V - SUN);
  vec3 e = sky(vec3(R.xy, abs(R.z)), 2.) * mix(.22, 1., sat(R.z * 3. + .55)) * mix(.35, 1., sat(lum(vL) * 3.)); float a = vA3.y * .8; vec3 c = e * F * uExt + vA1.rgb * a * (vL + .04) * uExt + SUNC * pow(max(dot(N, H), 0.), 900.) * 14. * vS * sun(vP, N, 1.6) * uExt; O = vec4(c, sat(a + F * .7)); }`;
SEA.glsl.depth = `out vec4 O; void main() { O = vec4(1.); }`;
// ---------------------------------------------------------------- sea
SEA.glsl.seaV = `out vec3 vP; uniform float uSeaZ; void main() { vP = vec3(position.xy, uSeaZ); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.seaF = `
in vec3 vP; layout(location = 0) out vec4 O; uniform float uGain, uSl;
vec3 F(vec3 p, int o, float r, float w) { // value and xy gradient, octaves finer than a pixel fade away
  float a = 1., t = 0.; vec3 s = vec3(0.); float f = 1.; for (int i = 0; i < o; i++) { float k = 1. - sm(w * f, .25, .8); if (k > 0.) { vec4 n = textureLod(uN, p / 24., 0.); s += a * k * vec3(n.x, n.yz * f); } t += a; a *= r; f *= 2.03; p = p * 2.03 + 7.3; } return vec3(.5, 0., 0.) + s / t * .5 * uGain; }
vec3 F2(vec2 s, vec3 t, int o, float r, vec2 px) { vec3 n = F(vec3(vP.xy * s + vec2(0., t.y), t.x), o, r, max(px.x * s.x, px.y * s.y)); n.yz *= s; return n; }
vec3 ramp(float u) { const float p[7] = float[7](0., .17, .29, .42, .58, .78, 1.); 
  vec3 c[7] = vec3[7](vec3(.6239,.7682,.6105), vec3(.3231,.7084,.6172), vec3(.0782,.5271,.5395), vec3(.0152,.3278,.4851), vec3(.0086,.1981,.4233), vec3(.0086,.1195,.3613), vec3(.0086,.0802,.2747));
  vec3 q = c[0]; for (int i = 0; i < 6; i++) q = mix(q, c[i + 1], sat((u - p[i]) / (p[i + 1] - p[i]))); return q; }
void main() {
  vec3 P = vP, V = normalize(uEye - P); float X = P.x, Y = P.y, t = uT, dist = length(uEye - P);
  vec2 px = max(vec2(length(vec2(dFdx(X), dFdy(X))), length(vec2(dFdx(Y), dFdy(Y)))), 1e-4);
  float bx = 33.8 + max(Y - 80., 0.) * .581, harb = sm(X, bx - .7, bx + .7) * (1. - sm(Y, 100., 116.)) * (1. - sm(X, 98., 100.)), e = Y - (mix(60., 30., sm(X, 31.2, 33.)) + (sin(X * .15) * .05 + sin(X * .37 + 1.) * .03 - .075 * sin(t * 1.05)) / .082);
  if (e < -1.) discard;
  float big = F2(vec2(.022, .035), vec3(t * .02, 0., 0.), 3, .55, px).x, d = e + (big - .5) * min(max(e, 0.) * 1.1, 90.);
  vec3 col = ramp(pow(max(mix(d, 46. + (big - .5) * 30., harb) / 420., 0.), .36));
  float wob = F2(vec2(.05, .03), vec3(t * .06, 0., 0.), 2, .55, px).x, ph = e / 7.6 + t * .20 + wob * 2.2, fr = fract(ph), near = (1. - sm(e, 16., 42.)) * (1. - sm(X, 30.5, 32.5));
  float seg = sm(F2(vec2(.075, .02), vec3(t * .08, 0., 0.), 2, .55, px).x, .36, .54), lace = 0.5; vec2 bq = P.xy - vec2(33.8, 61.), br = P.xy - vec2(33.8, 80.); float bd = min(length(bq - vec2(0., clamp(bq.y, 0., 19.))), length(br - vec2(.5023, .8647) * clamp(dot(br, vec2(.5023, .8647)), 0., 25.))); bd = min(bd, length(P.xy - vec2(47., 102.6)) - 1.2); if (e < 45. || bd < 12.) lace = F2(vec2(1.5, 1.9), vec3(t * .35, 0., 0.), 6, .68, px).x;
  float crest = sm(fr, 0., .04) * pow(1. - sm(fr, .03, .46), 1.7), f1 = sm(crest * near * seg + (lace - .5) * 3., .46, .72) * near * seg;
  float f2 = sm(1. - sm(e, .15, 2.6) + (lace - .5) * 1.7, .55, .75), foam = max(f1, f2) * sm(e, -.4, .1); foam = max(foam, sm(1. - sm(bd, 4.6 + .7 * sin(t * 1.05 + Y * .3), 8.) + (lace - .5) * 2.1, .5, .82) * (1. - harb)); foam = max(foam, .8 * harb * sm(1. - sm(bd, 1.7, 2.5) + (lace - .5) * 1.6, .62, .85));
  float cw = sat(px.y * .75 / .6); float cap = sm(F2(vec2(.22, .75), vec3(t * .25, t * .10, 0.), 5, .62, px * .6).x, .665 - .05 * cw, .70 + .03 * cw) * sm(e, 25., 60.) * (1. - .6 * cw) * (1. - harb); foam = max(foam, cap * .55);
  vec3 ch = F2(vec2(.55, 1.15), vec3(t * .45, t * .35, 0.), 5, .6, px), md = F2(vec2(.10, .30), vec3(t * .22, t * .10, 0.), 4, .55, px), fa = F2(vec2(.018, .075), vec3(t * .10, 0., 0.), 5, .6, px);
  vec2 g = ch.yz * .16 + md.yz * .85 + fa.yz * 3. + vec2(0., cos(ph * 6.2832) * .8267) * near * .35; g *= mix(1., .42, harb); vec3 N = normalize(vec3(-g * .75 * uSl, 1.));
  col = mix(col, vec3(.1248, .6308, .5972), sm(md.x, .5, .74) * .38); col = mix(col, vec3(.86, .97, 1.), foam);
  float sg = sat(max(px.x, px.y) * .5);                                              // relief too fine to see: rougher mirror, tilted up
  float nl = max(dot(N, -SUN), 0.), nv = max(dot(N, V), .02), fres = .04 + .96 * pow(1. - nv, 5.) * mix(1., .80, sg); fres *= 1. - foam * .8;
  vec3 R = reflect(-V, N); R.z = abs(R.z) + .05 * sg; vec3 c = col * (nl * SUNC / 3.14159 + AMB) * (1. - fres) + mix(sky(normalize(R), 5.5), sky(normalize(vec3(R.xy, R.z * .6 + .07)), 7.5), .6) * fres + vec3(1., .8148, .6240) * foam * .10;
  O = vec4(fog(c, dist, 5200.) * uExt, 1.);
}`;
SEA.glsl.brookV = `in vec3 kk; out vec3 vP, vK; void main() { vP = position; vK = kk; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
SEA.glsl.brookF = `
in vec3 vP, vK; layout(location = 0) out vec4 O; // kk: 0 pool / 1 falling, metres since the last sill, metres across
void main() { vec3 P = vP, V = normalize(uEye - P), N = vec3(0., 0., 1.); float t = uT, d = length(uEye - P), sh, fo; vec3 c;
  if (vK.x > 1.5) { vec4 a = nz(vec3(P.x * 2.6, (P.y - t * .8) * 1.3, t * .25)), b = nz(vec3(P.x * 7., (P.y - t * 1.1) * 3.4, t * .5)); float e = 1. - abs(vK.z) + .30 * nz(vec3(P.xy * 1.15, 2.)).x + .14 * nz(vec3(P.xy * 3.6, 5.)).x - sm(vK.y, 7.8, 9.5); if (e < .16) discard; float k = exp(-vK.y * 1.5), dp = sm(e, .16, .62);
    N = normalize(vec3(-(a.yz * .10 + b.yz * .07) * (1. + 2. * k) * exp(-d / 30.), 1.)); fo = sm(k * 1.1 + a.x * .55 + b.x * .5, .50, .8) + .55 * sm(.22 - e + .05 * b.x, -.02, .05); fo = sat(fo); c = mix(mix(vec3(.33, .27, .215), vec3(.11, .235, .225), dp * (.62 + .3 * k)), vec3(.84, .90, .93), fo); }
  else if (vK.x > .5) { N = vec3(0., 1., 0.); vec4 a = nz(vec3(P.x * 9., P.z * 1.3 + t * 4.2, t * .3)), b = nz(vec3(P.x * 26., P.z * 2.6 + t * 6.5, 4.)); float w = sat(.52 + a.x * .8 + b.x * .7); fo = sm(w, .42, .86); c = mix(vec3(.05, .13, .13), vec3(.80, .88, .93), fo); N = normalize(vec3(a.y * .25, 1., .35)); }
  else { vec4 a = nz(vec3(P.x * 2.1, (P.y - t * .75) * 1.0, t * .22)), b = nz(vec3(P.x * 5.3 + 3., (P.y - t * .95) * 2.6, t * .4)); float k = exp(-vK.y * .9), fade = exp(-d / 34.); N = normalize(vec3(-(a.yz * .10 + b.yz * .05) * (1. + 2.2 * k) * fade, 1.)); float l = nz(vec3(P.x * 6., (P.y - t * .8) * 4.2, t * .7)).x + .6 * nz(vec3(P.x * 14., (P.y - t * .8) * 10., t)).x; fo = sm(k * 1.15 + l * .75 - .18 * smoothstep(0., 3., vK.y), .52, .8); float edge = sm(vK.z, .0, .55) * sm(3.2 - vK.z, 0., .55); c = mix(mix(vec3(.10, .13, .10), vec3(.028, .105, .095), edge), vec3(.78, .86, .90), fo);
    float cl = sm(nz(vec3(P.x * .8, (P.y - t * .5) * .45, 9.)).x + .35 * nz(vec3(P.x * 2.3, (P.y - t * .5) * 1.4, 2.)).x, -.02, .34); vec4 pt = petals(vec2(P.x, P.y - t * .5), sat(petd(P.xy) * 1.5 + .06) * (.10 + .9 * cl)); c = mix(c, pt.rgb, pt.a * (1. - .5 * fo)); fo = max(fo, pt.a); }
  sh = sun(P, vec3(0., 0., 1.), 3.); float nv = max(dot(N, V), .02), F = (.03 + .97 * pow(1. - nv, 5.)) * (1. - fo * .85) * (vK.x > 1.5 ? .55 : 1.); vec3 R = reflect(-V, N); vec3 L = AMB * mix(vK.x > 1.5 ? .95 : .42, vK.x > 1.5 ? .95 : .75, fo), H = normalize(V - SUN);
  vec3 col = c * (max(dot(N, -SUN), 0.) * sh * SUNC / 3.14159 + L) * (1. - F) + sky(vec3(R.xy, abs(R.z) + .12), 4.) * F * .62 + SUNC * pow(max(dot(N, H), 0.), 260.) * 5. * sh * (1. - fo); O = vec4(fog(col, d, 260.) * uExt, 1.); }`;
SEA.glsl.undV = `out vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.undF = `in vec3 vP; layout(location = 0) out vec4 O; void main() { float n = fbm(vec3(vP.xy * 1.3, 3.), 3, .5); O = vec4(fog(vec3(.155, .15, .085) * (1. + .5 * n) * AMB * .30 * uExt, length(uEye - vP), 260.), 1.); }`;
SEA.glsl.skyV = `out vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 1., 1.); }`;
SEA.glsl.skyF = `in vec2 vQ; uniform mat4 uInv; layout(location = 0) out vec4 O; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); O = vec4(sky(normalize(a.xyz / a.w - uEye), 0.) * uExt, 1.); }`;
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
  if (a.a < .004) discard; vec3 c = mix(a.rgb * uTint, vec3(.4851, .6105, .8228), uHaze); O = vec4(c, a.a * uAlpha); }`;
SEA.glsl.blobV = `out vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
SEA.glsl.blobF = `in vec2 vU; layout(location = 0) out vec4 O; void main() { O = vec4(.02, .018, .03, .55 * sm(distance(vU, vec2(.5)), .5, .08)); }`;
// ---------------------------------------------------------------- light in the air
SEA.glsl.shaftV = `in vec3 su; out vec3 vS; out vec3 vP; void main() { vS = su; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
SEA.glsl.shaftF = `in vec3 vS, vP; layout(location = 0) out vec4 O; void main() { float u = sat(vS.x), v = sat(vS.y), d = length(uEye - vP), b = pow(max(sin(u * 3.14159), 0.), 2.2) * sin(pow(v, .7) * 3.14159), k = sat((fbm(vec3(u * 5., v * .5 + vS.z * 9., uT * .16), 2, .5) - .32) * 2.6); O = vec4(vec3(1., .6514, .3813) * b * k * .125 * sm(d, 2.5, 9.), 1.); }`;
SEA.glsl.moteV = `in vec3 at; in vec4 rnd; uniform vec2 uRes; out vec2 vQ; out float vA;
void main() { vec3 P = at + vec3(.03 * uT * 0. + .14 * sin(uT * .5 + rnd.x), .12 * sin(uT * .4 + rnd.y) + mod(.055 * uT + rnd.w, 1.) , .16 * sin(uT * .45 + rnd.z)); float d = length(P - uEye);
  float lit_ = sun(P, vec3(0.), 1.); vA = .42 * lit_ * (.65 + .35 * sin(uT * 2.2 + rnd.w * 7.)) * sm(d, 1., 1.9) * sm(9.5 - d, 0., 4.);
  vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.); float S = uRes.x / 1280., r = S * (.6 + .65 * fract(rnd.w * 3.7)) * (.75 + 1.5 / d) * 3.2; vQ = position.xy * 3.2; c.xy += position.xy * r * 2. / uRes * c.w; if (vA < .01) c = vec4(2., 2., 2., 1.); gl_Position = c; }`;
SEA.glsl.moteF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { O = vec4(vec3(1., .72, .42) * vA * exp(-.5 * dot(vQ, vQ)) * .55, 1.); }`;
SEA.glsl.glintV = `in vec4 rnd; uniform vec2 uRes; uniform float uSeaZ; out vec2 vQ; out float vA;
float h(float n) { return fract(sin(n) * 43758.5453); }
void main() { float per = 1.1 + rnd.z * 1.9, k = uT / per + rnd.w * 7., i = floor(k), f = k - i, a = h(i * 7.13 + rnd.x * 91.7), b = h(i * 3.71 + rnd.y * 57.3);
  float e = 14. * pow(40., a), w = max(e * 1.9, 60.), x = uEye.x + (b - .5) * w; vec3 P = vec3(x, 60. + e, uSeaZ + .05);
  float patch_ = sm(fbm(vec3(P.x * .03, P.y * .02, uT * .1), 3, .55), .44, .60); float tw = pow(sin(f * 3.14159), 6.);
  vA = tw * patch_ * sm(e, 14., 45.) * (1. - sm(e, 280., 560.)) * (.5 + .9 * h(i + rnd.x * 13.)); vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.); float S = uRes.x / 1280., r = S * 8.5; vQ = position.xy * 8.5; c.xy += position.xy * r * 2. / uRes * c.w; if (vA < .02) c = vec4(2., 2., 2., 1.); gl_Position = c; }`;
SEA.glsl.glintF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { vec2 q = abs(vQ); float st = exp(-q.x / 1.9) * exp(-q.y * q.y / .30) + exp(-q.y / 1.9) * exp(-q.x * q.x / .30), co = exp(-dot(q, q) / .7); O = vec4(vec3(1., .86, .70) * (st * .8 + co * 2.4) * vA, 1.); }`;
SEA.glsl.flyV = `in vec4 rnd; in vec3 at; uniform vec3 uBox; out vec3 vP, vN; out vec2 vK;
void main() { float s = uT * (.8 + .4 * rnd.w); vec3 p = at * uBox + vec3(.05 * uT, 2.0 * s, -.10 * uT); vec3 c0 = uEye + vec3(0., 2.2, 0.); p = mod(p - c0 + uBox * .5, uBox) - uBox * .5; float ed = sm(uBox.y * .5 - abs(p.y), 0., 1.2) * sm(uBox.x * .5 - abs(p.x), 0., .5) * sm(uBox.z * .5 - abs(p.z), 0., .3); p += c0;
  p += vec3(.22 * sin(uT * 2.1 + rnd.x * 6.3), .2 * sin(uT * 1.7 + rnd.y * 6.3), .2 * sin(uT * 2.7 + rnd.z * 6.3)); vec3 a = vec3(rnd.x * 6.3 + uT * (2. + 4. * rnd.y), rnd.y * 6.3 + uT * (rnd.z * 8. - 4.), rnd.z * 6.3 + uT * 2.); vec3 q = position * (.035 + .04 * rnd.w) * ed; vec3 n = vec3(0., 0., 1.);
  float c = cos(a.x), sn = sin(a.x); q.yz = mat2(c, sn, -sn, c) * q.yz; n.yz = mat2(c, sn, -sn, c) * n.yz; c = cos(a.y); sn = sin(a.y); q.xz = mat2(c, sn, -sn, c) * q.xz; n.xz = mat2(c, sn, -sn, c) * n.xz;
  float gz = p.y > 47.4 ? -9.7 : max(-.145 * p.y, -6.264); if (p.z < gz + .04 || length(p - uEye) < .5) q *= 0.; vP = p + q; vN = n; vK = rnd.xz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
SEA.glsl.flyF = `in vec3 vP, vN; in vec2 vK; layout(location = 0) out vec4 O; void main() { vec3 V = normalize(uEye - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; vec3 c = vK.x < .4 ? vec3(.159, .319, .036) : vK.x < .65 ? vec3(.2346, .3763, .05) : vec3(.6939, .3763, .0423); float sh = sun(vP, vec3(0.), 1.6), b = dot(N, -SUN); O = vec4(c * ((max(b, 0.) * .62 + max(-b, 0.) * .5) * sh * SUNC / 3.14159 + AMB * .75), 1.); }`;
SEA.glsl.petV = `in vec3 at; in vec4 rnd; uniform vec3 uBox; out vec3 vC; out vec2 vQ; // uGust: train x, speed, length/2
void main() { vec3 c0 = uEye + vec3(0., 0., 1.2), p = at * uBox + vec3(.55 * uT * (.7 + .6 * rnd.x), .38 * uT * (.7 + .6 * rnd.y), -.62 * uT * (.75 + .5 * rnd.w)); p = mod(p - c0 + uBox * .5, uBox) - uBox * .5; float ed = sm(uBox.z * .5 - abs(p.z), 0., .5) * sm(uBox.y * .5 - abs(p.y), 0., 1.5) * sm(uBox.x * .5 - abs(p.x), 0., 1.5); p += c0; float ph = rnd.x * 6.283;
  p += vec3(.34 * sin(uT * 1.3 + ph) + .15 * sin(uT * 2.9 + rnd.y * 6.3), .30 * sin(uT * 1.1 + rnd.y * 6.3) + .12 * cos(uT * 2.7 + ph), .12 * sin(uT * 2.2 + rnd.z * 6.3)); float dn = petd(p.xy + vec2(-1.2, -.8)), on = step(rnd.z * .85 + .02, dn * 1.35);
  float w = exp(-pow((p.y + 16.) / 5.5, 2.)) * exp(-pow(max(abs(p.x - uGust.x) - uGust.z, 0.) / 7., 2.)) * sat(abs(uGust.y) / 7.) * sm(p.z, 1., 1.9); p += vec3(sign(uGust.y) * (1.6 + 1.2 * rnd.x) * w, sign(p.y + 16.) * 1.1 * w * rnd.y, (1.2 * rnd.w + .5 * sin(uT * 7. + ph)) * w);
  vec3 a = vec3(ph + uT * (1.6 + 2.6 * rnd.y), rnd.y * 6.3 + uT * (rnd.z * 5. - 2.5), rnd.z * 6.3 + uT * 1.4), q = vec3(position.xy * vec2(.82, 1.), .22 * (position.x * position.x)) * .0125 * (.8 + .5 * rnd.w), n = vec3(0., 0., 1.);
  float c = cos(a.x), s = sin(a.x); q.yz = mat2(c, s, -s, c) * q.yz; n.yz = mat2(c, s, -s, c) * n.yz; c = cos(a.y); s = sin(a.y); q.xz = mat2(c, s, -s, c) * q.xz; n.xz = mat2(c, s, -s, c) * n.xz; c = cos(a.z); s = sin(a.z); q.xy = mat2(c, s, -s, c) * q.xy; n.xy = mat2(c, s, -s, c) * n.xy; float d = length(p - uEye); q *= ed * on * max(1., d * .055) * step(.35, d); if (ed * on < .01) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float sh = sun(p, vec3(0.), 1.6), b = dot(n, -SUN); vec3 col = mix(vec3(.86, .55, .64), vec3(.98, .84, .87), rnd.w); vC = col * ((max(b, 0.) * .6 + max(-b, 0.) * .6 + .12) * sh * SUNC / 3.14159 + AMB * .85) * uExt; vQ = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(p + q, 1.); }`;
SEA.glsl.petF = `in vec3 vC; in vec2 vQ; layout(location = 0) out vec4 O; void main() { vec2 f = vQ; float r = length(vec2(f.x * (1.2 - .3 * f.y), f.y + .22 * exp(-f.x * f.x * 22.) * step(0., f.y))); if (r > 1.) discard; O = vec4(vC * (.86 + .2 * f.y), 1.); }`;
SEA.glsl.dropV = `in vec3 at; in vec4 rnd; out vec2 vQ; out float vA; void main() { // at: x y z of the eave, rnd.w: height to fall
  float T = sqrt(2. * rnd.w / 9.8), per = 1.6 + rnd.x * 3.4, f = mod(uT + rnd.y * 9., per); float z = at.z - 4.9 * f * f; vec3 P = vec3(at.xy, z), r = normalize(vec3(uEye.y - P.y, P.x - uEye.x, 0.)); float d = length(P - uEye), a = f < T ? 1. : 0.; vQ = position.xy; vA = a * sm(d, .8, 2.) * (1. - sm(d, 14., 20.)); float ln = .011 + .012 * f / T;
  gl_Position = projectionMatrix * viewMatrix * vec4(P + r * position.x * .0045 + vec3(0., 0., position.y * ln), 1.); }`;
SEA.glsl.dropF = `in vec2 vQ; in float vA; layout(location = 0) out vec4 O; void main() { float r = dot(vQ, vQ); if (r > 1. || vA < .01) discard; O = vec4(mix(vec3(.55, .62, .75), vec3(1.6, 1.4, 1.2), sm(vQ.y - vQ.x * .5, 0., .9)), vA * .7 * (1. - r * r)); }`;
// ---------------------------------------------------------------- finishing
SEA.glsl.fsq = `out vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
SEA.glsl.tone = `
vec3 neutral(vec3 c) { float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float n = 1. - .0576 / (p + .24 - .76); c *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); return mix(c, vec3(n), g); }
vec3 enc(vec3 c) { c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 disp(vec3 c) { return clamp(enc(neutral(c)), 0., 1.); }`;
SEA.glsl.bright = `in vec2 vU; uniform sampler2D uMap; uniform vec2 uPx; layout(location = 0) out vec4 O; void main() { vec3 s = vec3(0.); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec3 x = disp(texture(uMap, vU + (vec2(i, j) - 1.5) * uPx).rgb); s += x * sat((lum(x) - .62) / .38); } O = vec4(s / 16., 1.); }`;
SEA.glsl.blur = `in vec2 vU; uniform sampler2D uMap; uniform vec2 uPx; uniform float uSg; layout(location = 0) out vec4 O; void main() { vec3 s = vec3(0.); float w = 0.; for (int i = -12; i <= 12; i++) { float g = exp(-.5 * float(i * i) / (uSg * uSg)); s += g * texture(uMap, vU + float(i) * uPx).rgb; w += g; } O = vec4(s / w, 1.); }`;
SEA.glsl.final = `in vec2 vU; uniform sampler2D uMap, uB1, uB2; uniform float uFade, uAspect; layout(location = 0) out vec4 O;
void main() { vec3 x = disp(texture(uMap, vU).rgb), g = texture(uB1, vU).rgb * .55 + texture(uB2, vU).rgb * .45; x = 1. - (1. - x) * (1. - g * vec3(.50, .39, .30));
  float L = lum(x); x += pow(sat(1. - L / .45), 1.5) * vec3(.040, .030, .062); x = L + (x - L) * .94; vec2 q = vU * 2. - 1.; x *= 1. - .10 * sat(q.x * q.x * .7 + q.y * q.y * .6 - .35);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; O = vec4(clamp(x * uFade + n / 255., 0., 1.), 1.); }`;
SEA.glsl.smokeV = `in vec3 at; in vec4 rnd; uniform vec4 uSm; out vec2 vQ; out vec4 vC; out vec3 vS; // uSm: rise m, spread, strength, speed.  slow puffs, lit from the sun side
void main() { float k = fract(uT * uSm.w * (.92 + .16 * rnd.y) + rnd.x), h = uSm.x * pow(k, .8); vec3 P = at + vec3(.0, .0, h) + vec3(.62, .28, 0.) * h * k * .75 + vec3(sin(rnd.z * 40. + k * 5.), cos(rnd.w * 40. + k * 4.), 0.) * .07 * uSm.y * (1. + 4. * k); float r = uSm.y * (.30 + 1.15 * k) * (.8 + .4 * rnd.w);
  vec3 F = normalize(P - uEye), R = normalize(cross(F, vec3(0., 0., 1.))), V_ = cross(R, F); float a = rnd.y * 6.283 + uT * .12 * (rnd.z - .5); vec2 q = position.xy; vQ = q; vS = vec3(dot(-SUN, R), dot(-SUN, V_), rnd.x * 19. + rnd.z * 7.); P += (R * q.x + V_ * q.y) * r; float d = length(P - uEye);
  vC = vec4(d, a, k, uSm.z * sm(k, 0., .08) * pow(1. - k, 1.35)); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
SEA.glsl.smokeF = `in vec2 vQ; in vec4 vC; in vec3 vS; layout(location = 0) out vec4 O; void main() { float r = length(vQ); if (r > 1.) discard; vec2 q = mat2(cos(vC.y), sin(vC.y), -sin(vC.y), cos(vC.y)) * vQ; float n = nz(vec3(q * 1.5, vS.z)).x * .8 + nz(vec3(q * 3.6, vS.z + 4.)).x * .4, a = sm(1. - r + n * .55, .12, .75); float l = sat(.5 + .62 * dot(vQ, vS.xy) + .35 * n); vec3 c = mix(vec3(.42, .43, .62), vec3(1.12, .86, .70), l * l); O = vec4(fog(c, vC.x, 260.), a * vC.w * (1. - sm(r, .7, 1.))); }`;
SEA.glsl.fallen = `
vec3 turf(vec3 P, float d) { // short grass and earth, laid on in strokes
  float a = fbm(vec3(P.xy * .5, 1.), 3, .5), e = fbm(vec3(P.xy * 1.7, 5.), 3, .5), k = 1. - sm(d, 9., 30.), s = 0.; if (k > 0.) { vec2 q = P.xy + .05 * vec2(nz(vec3(P.xy * 3., 1.)).x, nz(vec3(P.xy * 3., 7.)).x); s = k * (nz(vec3(q.x * 21. + q.y * 5., q.y * 5.5 - q.x * 2., 2.)).x + .6 * nz(vec3(q.x * 39. - q.y * 12., q.y * 9., 6.)).x); }
  vec3 c = mix(vec3(.050, .070, .026), vec3(.098, .132, .040), sm(a + s * .22, .30, .66)); c = mix(c, vec3(.190, .205, .058), sm(e + s * .30, .52, .86) * .8); return mix(c, vec3(.105, .078, .050) * (1. + .3 * s), sm(e * .5 + (1. - a), .92, 1.10) * .75); }
vec2 petal1(vec2 p, float cell, float dens, float px) { vec2 g = p / cell, i = floor(g), f = g - i - .5; vec3 h = h3(i); if (h.x > dens) return vec2(0.); vec3 k = h3(i + 911.); f -= (k.xy - .5) * .52; float a = h.y * 6.283, c = cos(a), n = sin(a), sz = .15 + .07 * h.z; f = mat2(c, n, -n, c) * f / sz; float notch = .22 * exp(-f.x * f.x * 22.) * step(0., f.y); vec2 q = vec2(f.x * (1.28 - .34 * f.y), f.y + notch); float d = length(q) - 1., w = max(px / cell, 1e-4) / sz * .7; return vec2(sat(.5 - d / w), .55 + .45 * k.z - .22 * sat(-f.y)); }
vec4 petals(vec2 p, float dens) { // rgb colour, a cover
  float px = fwidth(p.x) + fwidth(p.y), far = sm(px, .010, .035), cov; if (dens < .004) return vec4(0.); dens *= .04 + .62 * sm(nz(vec3(p * .62, 3.)).x + .45 * nz(vec3(p * 2.3, 8.)).x, -.12, .62); cov = dens * .115; vec4 o = vec4(.86, .60, .68, cov * far); if (far < 1.) { vec2 a = petal1(p, .062, dens, px), b = petal1(p.yx * mat2(.8, .6, -.6, .8) + 3.7, .083, dens * .8, px), m = a.x > b.x ? a : b; float al = max(a.x, b.x) * (1. - far); o = al > o.a ? vec4(mix(vec3(.80, .44, .55), vec3(.97, .80, .84), m.y), al) : o; } return o; }`;

// ---------------------------------------------------------------- cats: poses in a texture, fur as shells
SEA.glsl.catV = `
in vec4 ms; in float fu; uniform highp sampler2DArray uCP, uCN, uCC; uniform mat4 uGr; uniform vec4 uCF, uCW, uSh; uniform vec3 uPv, uPw; uniform float uCo;
out vec3 vP, vN, vR, vC, vF; out vec4 vM; out float vK, vU;
void main() { // uCF frames a, b, blend, c   uCW weight of c, head yaw, head pitch, breath   uSh shells, fur length, scale, tail
  ivec2 u = ivec2(gl_VertexID & 127, gl_VertexID >> 7); vec4 r = texelFetch(uCP, ivec3(u, STAND), 0); vR = r.xyz;
  vec3 p = mix(mix(texelFetch(uCP, ivec3(u, int(uCF.x)), 0).xyz, texelFetch(uCP, ivec3(u, int(uCF.y)), 0).xyz, uCF.z), texelFetch(uCP, ivec3(u, int(uCF.w)), 0).xyz, uCW.x);
  vec3 n = normalize(mix(mix(texelFetch(uCN, ivec3(u, int(uCF.x)), 0).xyz, texelFetch(uCN, ivec3(u, int(uCF.y)), 0).xyz, uCF.z), texelFetch(uCN, ivec3(u, int(uCF.w)), 0).xyz, uCW.x) + 1e-5);
  float nk = r.w, tl = sat((-.20 - r.y) / .264); p.x += pow(tl, 1.6) * uSh.w * (1. - uCW.x); p.z += tl * tl * uSh.w * .3 * (1. - uCW.x);
  vec3 pv = mix(uPv, uPw, uCW.x); { float a = uCW.y * nk, b = uCW.z * nk, c = cos(a), s = sin(a); vec3 q = p - pv; float cb = cos(b), sb = sin(b); q.yz = mat2(cb, sb, -sb, cb) * q.yz; n.yz = mat2(cb, sb, -sb, cb) * n.yz; q.xy = mat2(c, s, -s, c) * q.xy; n.xy = mat2(c, s, -s, c) * n.xy; p = pv + q; }
  p += n * uCW.w * .0022 * (1. - nk) * (1. - tl);
  vK = float(gl_InstanceID) / max(uSh.x, 1.); vec3 fl = r.z < .115 && r.y > -.2 ? vec3(0., -.25, -1.) : vec3(0., -1., -.3); fl = normalize(fl - n * dot(fl, n) + 1e-4); vF = fl; float h = uSh.y * fu * (.45 + .55 * sm(r.z, .02, .10)) * mix(1., .62, nk); p += (n * vK * .8 + fl * vK * vK * .9) * h;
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
  if (eye > .01) { vec3 ic = uIris * mix(.55, 1.25, sm(vM.w, .1, .9)) * mix(.75, 1.1, h.z * fine); ic = mix(ic, vec3(.004), sm(vM.y, .35, .65)); vec3 R = reflect(-V, N); vec3 e = ic * (amb * 1.1 + SUNC / 3.14159 * sh * sat(nl + .35) * .8) + sky(vec3(R.xy, abs(R.z) + .1), 5.) * (.05 + .5 * pow(1. - nv, 4.)); e += vec3(1.) * sm(dot(R, normalize(vec3(-.35, .1, .8) - SUN * .5)), .965, .985) * .9; e = mix(e, vC * amb * .8, uLid); float rim = 1. - sm(vM.x, .5, .72); e *= 1. - .85 * rim; col = mix(col, e, eye); }
  if (vM.z > .5) col += pow(max(dot(N, H), 0.), 30.) * SUNC * .05 * sh;
  O = vec4(fog(col, d, 260.) * uExt, 1.); }`;
SEA.glsl.catS = `layout(location = 0) out vec4 O; void main() { O = vec4(1.); }`;
SEA.glsl.catGV = `out vec3 vP; out vec2 vU; void main() { vU = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
SEA.glsl.catGF = `
in vec3 vP; in vec2 vU; layout(location = 0) out vec4 O; uniform sampler2D uMap; uniform vec3 uNg; uniform vec4 uBl, uBr; uniform float uFade;
void main() { vec2 e = min(vU, 1. - vU); float s = textureLod(uMap, vU, 1.6).r * sm(min(e.x, e.y), 0., .04), sh = s > .003 ? sun(vP, uNg, 2.4) : 0.; vec3 A = AMB * .85, E = SUNC / 3.14159 * max(dot(uNg, -SUN), 0.) * sh; vec2 q = vP.xy - uBl.xy; q = vec2(q.x * uBl.z + q.y * uBl.w, -q.x * uBl.w + q.y * uBl.z) / uBr.xy; float b = exp(-dot(q, q) * 1.5) * .62; O = vec4(mix(vec3(1.), mix(vec3(1.), A / (A + E), s) * (1. - b), uFade), 1.); }`;
