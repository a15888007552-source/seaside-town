SEA.glsl = {};
SEA.glsl.common = `
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;
uniform float uT; uniform vec3 uEye; uniform sampler3D uN; uniform sampler2D uSky;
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
`;
SEA.glsl.shadow = `
uniform sampler2DShadow uS0, uS1; uniform sampler2D uG; uniform mat4 uM0, uM1; uniform vec2 uPx0, uPx1;
const vec2 K[10] = vec2[10](vec2(0.224,0.000),vec2(-0.286,0.262),vec2(0.044,-0.498),vec2(0.360,0.469),vec2(-0.661,-0.117),vec2(0.626,-0.398),vec2(-0.209,0.779),vec2(-0.399,-0.769),vec2(0.866,0.316),vec2(-0.901,0.372));
float sun(vec3 P, vec3 N, float soft) {
  vec3 q = (uM0 * vec4(P + N * .012, 1.)).xyz; float s = 0.;
  if (all(greaterThan(q.xy, vec2(.004))) && all(lessThan(q.xy, vec2(.996)))) {
    #ifdef LOWQ
    for (int i = 0; i < 6; i++) s += texture(uS0, vec3(q.xy + K[i] * uPx0 * 1.6, q.z)); s /= 6.;
    #else
    for (int i = 0; i < 10; i++) s += texture(uS0, vec3(q.xy + K[i] * uPx0 * soft, q.z)); s *= .1;
    #endif
    vec2 w = vec2(sin(uT * 1.6 + P.y * .5) + .5 * sin(uT * 3.3 + P.y * .9 + P.x), .6 * sin(uT * 1.3 + P.y * .4 + 1.)) * .0016;
    return s * (1. - texture(uG, q.xy + w * vec2(1.6, 1.)).r);
  }
  q = (uM1 * vec4(P + N * .06, 1.)).xyz;
  if (all(greaterThan(q.xy, vec2(.004))) && all(lessThan(q.xy, vec2(.996)))) { for (int i = 0; i < 5; i++) s += texture(uS1, vec3(q.xy + K[i] * uPx1 * 1.2, q.z)); return s / 5.; }
  return 1.;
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
#ifdef INST
in vec4 m0, m1, m2, m3; in vec4 il; in vec3 x; uniform float uCount;
#endif
#ifdef CLOTH
in vec3 xa, xb; uniform vec2 uW;
#endif
#ifdef GROUP
uniform mat4 uGr;
#endif
void main() {
  vec3 p = uLo + uEx * p4.xyz, n = nr; vL = al.rgb * al.rgb; vS = al.a; vV = p4.w; vU = uv * uUe;
  #ifdef CLOTH
  p += uW.x * xa + uW.y * xb;
  #endif
  #ifdef GROUP
  p = (uGr * vec4(p, 1.)).xyz; n = mat3(uGr) * n;
  #endif
  #ifdef INST
    mat3 M = mat3(m0.xyz, m1.xyz, m2.xyz);
    #ifdef NLEAF
    float rank = float(gl_VertexID / NLEAF) / uCount, F = il.w, k = pow(1. / F, .42) * (F > .995 ? 1. : 1. - sm(rank, F * .82, F));
    vec3 b = x, q = (p - b) * k; float ph = dot(b, vec3(9.1, 7.3, 5.7)) + m3.x + m3.y;
    float fl = sin(uT * 2.6 + ph) * .10 + sin(uT * 5.3 + ph * 1.7) * .05; q += cross(vec3(fl, fl * .7, -fl * .5), q); p = b + q;
    #endif
    vec3 w = M * p; float hgt = max(0., p.z + .5); vec2 sw = vec2(sin(uT * 1.6 + m3.y * .7) + .5 * sin(uT * 3.3 + m3.y), .7 * sin(uT * 1.4 + m3.x + 1.)) * .012 * hgt * length(m2.xyz);
    p = w + m3.xyz; p.xy += sw * step(length(m3.xyz - uEye), 60.);
    n = M * (n / vec3(dot(m0.xyz, m0.xyz), dot(m1.xyz, m1.xyz), dot(m2.xyz, m2.xyz))); vL *= il.rgb;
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
uniform sampler2D uMap, uMap2, uRefl; uniform vec3 uCol, uC1, uC2, uC2T, uTint; uniform vec4 uP, uQ; uniform vec2 uRes; uniform float uReflOn;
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
  #ifdef CREAM
    float n0 = fbm(P * 2.2, 5, .7), lo_ = sat((.15 - P.z) * .22), kk = sat((n0 + lo_ - .60) * 9.); c = mix(vec3(.6867, .5972, .4793), texture(uMap, vU).rgb * vec3(1., .6939, .4793), kk) * (n0 * .5 + .72);
  #endif
  #ifdef GLASS
    float g0 = fbm(P * 1.3, 2, .5); em = uCol * (g0 + .6 * vV) * uQ.w;
  #endif
  #ifdef VEND
    c = texture(uMap, vU).rgb; em = c * 1.1 * step(.46, vU.y) * step(vU.y, .95) * step(.07, vU.x) * step(vU.x, .93);
  #endif
  #ifdef LEAF
    c = vV < .62 ? mix(uCol, uC1, vV / .62) : mix(uC1, uC2, (vV - .62) / .38);
  #endif
  #ifdef ROAD
    vec3 pd = texture(uMap2, vec2((P.x + 2.32) / 4.64, (P.y + 12.) / 60.)).rgb; float pu = pd.r, dm = pd.g;
    vec2 ru = P.xy / 3.1, dx = dFdx(ru), dy = dFdy(ru); c = texture(uMap, ru).rgb; float h0 = lum(c), h1 = lum(texture(uMap, ru + dx).rgb), h2 = lum(texture(uMap, ru + dy).rgb);
    c = hsv(c, .55, 2.) * vec3(1., .8796, .7758); c = mix(c, c * vec3(.42, .42, .5), dm * .5); c = mix(c, c * vec3(.16, .17, .2), pu);
    N = bumpy(N, P, h0, h1, h2, .006 * (.75 - .72 * pu) * exp(-dist / 26.), ff); rough = max(.72 - .36 * dm - .7 * pu, .015); if (uReflOn > .5) ENVK = (1. - pu) * (1. - .85 * dm);
  #endif
  #ifdef BEACH
    float wet = sm(P.y + .25 * sin(P.x * .4), 57.8, 58.9); vec2 ru = P.xy / 2.2, dx = dFdx(ru), dy = dFdy(ru); c = texture(uMap, ru).rgb; float h0 = lum(c), h1 = lum(texture(uMap, ru + dx).rgb), h2 = lum(texture(uMap, ru + dy).rgb);
    N = bumpy(N, P, h0, h1, h2, .010 * exp(-dist / 26.), ff); c *= vec3(1.12, 1.16, 1.12) * (.93 + .14 * fbm(vec3(P.xy * .35, 2.), 3, .5)); c = mix(c, vec3(.2542, .1845, .1329), wet * .38); rough = .9 - wet * .72;
  #endif
  float back = dot(Ng, -SUN), sh = 0.;
  #ifdef THIN
    sh = vS * sun(P, back > 0. ? Ng : -Ng, 2.4);
    vec3 E = SUNC / 3.14159 * sh; vec3 col = c * uC2T * THIN * (max(-back, 0.) * E + L) + (1. - THIN) * lit(P, N, V, c, rough, f0, 0., L, sh);
  #elif defined(UNLIT)
    vec3 col = c * (AMB * .75 + SUNC / 3.14159 * .35);
  #else
    if (back > -.02) sh = vS * sun(P, Ng, 2.4);
    vec3 col = lit(P, N, V, c, rough, f0, metal, L, sh);
  #endif
  #ifdef ROAD
    if (uReflOn > .5) { vec2 ruv = gl_FragCoord.xy / uRes + (N.xy - Ng.xy) * vec2(.10, .25) * (1. - dm * .4); float nv = max(dot(N, V), 0.), F = .04 + .96 * pow(1. - nv, 5.); float rr = max(.62 - .36 * dm - .7 * pu, 0.);
      vec3 rf = textureLod(uRefl, ruv, rr * 7.).rgb; col += rf * F * mix(.05 + .12 * dm, 1., sat(pu * 1.5)) * (1. - rr * .7); }
  #endif
  #ifdef BEACH
    { float nv = max(dot(Ng, V), 0.); col += sky(reflect(-V, Ng), 3.) * (.02 + .5 * pow(1. - nv, 5.)) * wet * .8; }
  #endif
  col += em; O = vec4(fog(col, dist, 260.), 1.);
}`;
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
  float e = Y - (60. + (sin(X * .15) * .05 + sin(X * .37 + 1.) * .03 - .075 * sin(t * 1.05)) / .082);
  if (e < -1.) discard;
  float big = F2(vec2(.022, .035), vec3(t * .02, 0., 0.), 3, .55, px).x, d = e + (big - .5) * min(max(e, 0.) * 1.1, 90.);
  vec3 col = ramp(pow(max(d / 420., 0.), .36));
  float wob = F2(vec2(.05, .03), vec3(t * .06, 0., 0.), 2, .55, px).x, ph = e / 7.6 + t * .20 + wob * 2.2, fr = fract(ph), near = 1. - sm(e, 16., 42.);
  float seg = sm(F2(vec2(.075, .02), vec3(t * .08, 0., 0.), 2, .55, px).x, .36, .54), lace = 0.5; if (e < 45.) lace = F2(vec2(1.5, 1.9), vec3(t * .35, 0., 0.), 6, .68, px).x;
  float crest = sm(fr, 0., .04) * pow(1. - sm(fr, .03, .46), 1.7), f1 = sm(crest * near * seg + (lace - .5) * 3., .46, .72) * near * seg;
  float f2 = sm(1. - sm(e, .15, 2.6) + (lace - .5) * 1.7, .55, .75), foam = max(f1, f2) * sm(e, -.4, .1);
  float cw = sat(px.y * .75 / .6); float cap = sm(F2(vec2(.22, .75), vec3(t * .25, t * .10, 0.), 5, .62, px * .6).x, .665 - .05 * cw, .70 + .03 * cw) * sm(e, 25., 60.) * (1. - .6 * cw); foam = max(foam, cap * .55);
  vec3 ch = F2(vec2(.55, 1.15), vec3(t * .45, t * .35, 0.), 5, .6, px), md = F2(vec2(.10, .30), vec3(t * .22, t * .10, 0.), 4, .55, px), fa = F2(vec2(.018, .075), vec3(t * .10, 0., 0.), 5, .6, px);
  vec2 g = ch.yz * .16 + md.yz * .85 + fa.yz * 3. + vec2(0., cos(ph * 6.2832) * .8267) * near * .35; vec3 N = normalize(vec3(-g * .75 * uSl, 1.));
  col = mix(col, vec3(.1248, .6308, .5972), sm(md.x, .5, .74) * .38); col = mix(col, vec3(.86, .97, 1.), foam);
  float sg = sat(max(px.x, px.y) * .5);                                              // relief too fine to see: rougher mirror, tilted up
  float nl = max(dot(N, -SUN), 0.), nv = max(dot(N, V), .02), fres = .04 + .96 * pow(1. - nv, 5.) * mix(1., .80, sg); fres *= 1. - foam * .8;
  vec3 R = reflect(-V, N); R.z = abs(R.z) + .05 * sg; vec3 c = col * (nl * SUNC / 3.14159 + AMB) * (1. - fres) + mix(sky(normalize(R), 5.5), sky(normalize(vec3(R.xy, R.z * .6 + .07)), 7.5), .6) * fres + vec3(1., .8148, .6240) * foam * .10;
  O = vec4(fog(c, dist, 5200.), 1.);
}`;
SEA.glsl.skyV = `out vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 1., 1.); }`;
SEA.glsl.skyF = `in vec2 vQ; uniform mat4 uInv; layout(location = 0) out vec4 O; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); O = vec4(sky(normalize(a.xyz / a.w - uEye), 0.), 1.); }`;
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
