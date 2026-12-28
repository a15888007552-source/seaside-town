// 抽象画：没天没地，只有形状。踩上去会响，一样形状管一件乐器，八样凑齐就是一支曲子。
// 颜色配乐器照康定斯基《论艺术中的精神》里的说法：黄是小号，浅蓝是长笛，深蓝是大提琴，绿是小提琴，紫是英国管一类，红是大号和鼓，橙是钟。
window.ABS = async (T3, R, nap = () => 0) => {
  const S = new T3.Scene(), V3 = T3.Vector3, C = Math.cos, N = Math.sin; let sd = 41; const r = () => { sd = sd * 16807 % 2147483647; return sd / 2147483647; }, rr = (a, b) => a + (b - a) * r();
  // 八件乐器各自的谱：[第几拍, 长几拍, 音高, 力度]，八小节一转
  const SCORE = /*SCORE*/{"bpm":104,"beats":32,"swing":0.14,"v":[
[[0,2,77,0.9],[4,2,74,0.7],[8,2,74,0.8],[12,2,76,0.7],[16,2,77,0.9],[20,2,74,0.7],[24,2,70,0.8],[26,2,76,0.6],[28,2,77,0.9],[30,2,84,0.7]],
[[3.5,0.3,69,0.6],[6.5,0.4,69,0.8],[7,0.4,72,0.8],[7.5,0.5,74,1],[11.5,0.3,70,0.6],[14.5,0.4,76,0.8],[15,0.4,79,0.9],[15.5,0.5,76,0.8],[19.5,0.3,72,0.6],[22.5,0.4,74,0.8],[23,0.4,77,0.9],[23.5,0.5,79,1],[29.5,0.4,69,0.8],[30,0.4,72,0.8],[30.5,0.4,74,0.9],[31,0.9,77,1]],
[[0,0.2,1,0.9],[1,0.2,0,0.6],[1.5,0.2,1,0.7],[2,0.2,0,0.8],[3,0.2,1,0.6],[3.5,0.2,0,0.7]],
[[0,1,72,0.8],[1,0.5,69,0.6],[1.5,0.5,72,0.7],[2,1.5,77,1],[3.5,0.5,76,0.7],[4,1,74,0.8],[5,0.5,69,0.6],[5.5,0.5,74,0.7],[6,2,72,0.9],[8,1,70,0.8],[9,0.5,67,0.6],[9.5,0.5,70,0.7],[10,1.5,74,0.9],[11.5,0.5,72,0.7],[12,0.5,70,0.7],[12.5,0.5,69,0.6],[13,0.5,67,0.7],[13.5,0.5,69,0.6],[14,2,72,0.8],[16,1,72,0.8],[17,0.5,69,0.6],[17.5,0.5,72,0.7],[18,1,77,0.9],[19,0.5,79,0.8],[19.5,0.5,81,0.9],[20,1,79,1],[21,0.5,77,0.8],[21.5,0.5,74,0.7],[22,2,77,0.9],[24,0.5,74,0.8],[24.5,0.5,70,0.6],[25,0.5,67,0.7],[25.5,0.5,70,0.6],[26,0.5,69,0.7],[26.5,0.5,67,0.6],[27,0.5,64,0.7],[27.5,0.5,67,0.7],[28,3,65,0.8]],
[[0,1,41,1],[1,1,45,0.7],[2,1,48,0.8],[3,1,50,0.7],[4,1,50,0.9],[5,1,48,0.7],[6,1,45,0.8],[7,1,41,0.7],[8,1,43,1],[9,1,46,0.7],[10,1,50,0.8],[11,1,46,0.7],[12,1,48,0.9],[13,1,46,0.7],[14,1,43,0.8],[15,1,40,0.7],[16,1,41,1],[17,1,48,0.7],[18,1,45,0.8],[19,1,41,0.7],[20,1,46,0.9],[21,1,50,0.7],[22,1,53,0.8],[23,1,50,0.7],[24,1,43,1],[25,1,46,0.7],[26,1,48,0.8],[27,1,40,0.8],[28,1,41,1],[29,1,48,0.7],[30,1.5,41,0.9]],
[[0,7.8,72,0.6],[8,7.8,70,0.6],[16,3.9,69,0.7],[20,3.9,65,0.6],[24,2,65,0.7],[26,1.9,64,0.7],[28,3.8,65,0.6]],
[[0,1.5,60,0.7],[1.5,0.5,62,0.6],[2,2,65,0.8],[4,2,65,0.7],[6,1,64,0.6],[7,1,62,0.6],[8,1.5,62,0.7],[9.5,0.5,64,0.6],[10,2,65,0.8],[12,2,64,0.7],[14,2,60,0.6],[16,1.5,60,0.7],[17.5,0.5,62,0.6],[18,1,65,0.8],[19,1,69,0.8],[20,2,70,0.9],[22,2,65,0.7],[24,2,62,0.7],[26,2,60,0.7],[28,3,57,0.7]],
[[0,0.8,41,1],[2,0.7,36,0.7],[4,0.8,38,0.9],[6,0.7,45,0.7],[8,0.8,43,1],[10,0.7,38,0.7],[12,0.8,36,0.9],[14,0.7,43,0.7],[16,0.8,41,1],[18,0.7,36,0.7],[20,0.8,34,0.9],[22,0.7,41,0.7],[24,0.8,43,1],[26,0.8,36,0.9],[28,0.8,41,1],[30,0.6,36,0.8],[31,0.8,41,1]]]}/*END*/;
  SCORE.v[2] = Array.from({ length: 8 }, (_, b) => SCORE.v[2].map(q => [q[0] + b * 4, q[1], q[2], q[3]])).flat();
  const spb = 60 / SCORE.bpm, sw = b => b + (Math.abs(b % 1 - .5) < .01 ? SCORE.swing : 0), LOOP = SCORE.beats * spb, ev = SCORE.v.map(v => v.map(q => [sw(q[0]) * spb, q[3], q[2]]));

  // 颜料
  const INK = [27, 25, 30], PAP = [240, 232, 210], ORG = [226, 104, 48], YEL = [241, 197, 42], SKY = [140, 188, 208], NAVY = [36, 62, 128], GRN = [86, 142, 104], VIO = [98, 66, 134], RED = [200, 46, 40], PNK = [240, 178, 160], LIL = [178, 164, 196], BRN = [140, 88, 58], MINT = [178, 208, 186], WHT = [250, 246, 234], OCH = [214, 160, 74];
  const VC = [ORG, YEL, INK, SKY, NAVY, GRN, VIO, RED];

  const NL = 12, HEAD = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*40.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
  // 一张形状 = 一叠简单的图形，从下往上盖。A(种类,a,b,c) B(x,y,转,d) Q(颜色,浓淡)
  const VS = 'uniform vec2 ext;uniform float k,vib,t;varying vec2 p;varying vec3 w;void main(){p=position.xy*ext;vec3 q=vec3(p,0.);vec4 m=modelMatrix*vec4(q,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}';
  const FS = HEAD + `uniform vec4 A[${NL}],B[${NL}],Q[${NL}];uniform int n;uniform float k,on,t,vib,seed,ms,near,fade;uniform vec3 eye;varying vec2 p;varying vec3 w;vec4 o=vec4(0.);
void ov(vec3 c,float a){a=clamp(a,0.,1.);o=vec4(c*a+o.rgb*(1.-a),a+o.a*(1.-a));}
float tri(vec2 q,float b,float h){q.x=abs(q.x);q.y+=h*.5;vec2 e=normalize(vec2(h,b));return max(dot(q-vec2(b,0.),e),-q.y);}
void main(){float D=distance(w,eye),aa=max(length(fwidth(p))*.62,1e-5);vec2 g=p*ms,s=p+(vec2(vn(g*2.3+seed),vn(g*2.3+seed+9.))-.5)*.012/ms*2.;
 float wash=vn(g*.55+seed)*.6+vn(g*1.9+seed)*.4,gr=vn(g*vec2(9.,60.)+seed)*.5+vn(g*vec2(70.,11.)+seed)*.5;
 for(int i=0;i<${NL};i++){if(i>=n)break;vec4 a=A[i],b=B[i],c=Q[i];vec2 q=s-b.xy;float co=cos(b.z),si=sin(b.z);q=vec2(co*q.x+si*q.y,-si*q.x+co*q.y);float d=1.,al=c.a,ty=a.x,e=0.;
  if(ty<.5)d=length(q)-a.y*(1.+.07*k*a.w);
  else if(ty<1.5){float th=max(a.z,aa*.75);d=abs(length(q)-a.y*(1.+.10*k*(1.+a.w)))-th;al*=clamp(a.z/(aa*.75),.35,1.);}
  else if(ty<2.5)d=tri(q,a.y,a.z);
  else if(ty<3.5)d=max(abs(q.x)-a.y,abs(q.y)-a.z);
  else if(ty<4.5)d=max(length(q)-a.y*(1.+.05*k),-q.y);
  else if(ty<5.5){q.y+=vib*k*.5*sin(q.x/a.y*9.42+t*34.)*(1.-q.x*q.x/(a.y*a.y));float th=mix(a.z,a.w,clamp(q.x/a.y*.5+.5,0.,1.)),tw=max(th,aa*.75);d=max(abs(q.y)-tw,abs(q.x)-a.y);al*=clamp(th/(aa*.75),.35,1.);}
  else if(ty<6.5){vec2 u=(q/vec2(a.y,a.z)*.5+.5)*vec2(a.w,b.w),id=floor(u),f=abs(fract(u)-.5);float ck=mod(id.x+id.y,2.);d=max(abs(q.x)-a.y,abs(q.y)-a.z);if(ck<.5)d=max(d,.02);vec2 cs=vec2(a.y*2./a.w,a.z*2./b.w);if(ck>.5)d=max(d,max((f.x-.5)*cs.x,(f.y-.5)*cs.y));float h=h2(id+seed);if(ck>.5&&h>.60)c.rgb=mix(c.rgb,h>.90?vec3(.79,.19,.16):h>.80?vec3(.94,.77,.19):h>.70?vec3(.24,.40,.68):vec3(.62,.56,.72),.88);}
  else if(ty<7.5){float an=atan(q.y,q.x);float R0=a.y*(1.+.09*k);d=max(abs(length(q)-R0)-max(a.w,aa*.75),(abs(an-1.5708)-a.z)*R0);}
  else if(ty<8.5){float l=length(q);al*=1.-smoothstep(a.y,a.z*(1.+.14*k),l);al*=al>0.?1.:0.;d=-1.;e=1.;}
  else if(ty<9.5){d=tri(q,a.y,a.z);al*=mix(1.,a.w,smoothstep(.5,-.5,q.y/a.z));}
  else if(ty<10.5){float u=q.y/a.z*a.w,f=abs(fract(u*.5+.5)-.5)*2.;d=max(max(abs(q.x)-a.y*(1.-b.w*(q.y/a.z*.5+.5)),abs(q.y)-a.z),((1.-f)-.5)*a.z/a.w*2.*.30+a.z/a.w*.42*(f<.0?1.:0.)-.0);d=max(max(abs(q.x)-a.y*(1.-b.w*(q.y/a.z*.5+.5)),abs(q.y)-a.z),(f-.34)*a.z/a.w);}
  else{float x=q.x/a.y,am=a.z*(1.+.7*k),y=am*sin(x*a.w+k*2.)*(1.-.35*x*x),sl=am*a.w/a.y*cos(x*a.w+k*2.),th=max(b.w*(1.-.55*abs(x)),aa*.75);d=max(abs(q.y-y)/sqrt(1.+sl*sl)-th,abs(q.x)-a.y);}
  vec3 col=c.rgb;if(e<.5){col*=.93+.13*wash;col+=(gr-.5)*.055;col*=1.-.10*smoothstep(-.05,0.,d)*step(.5,1.);al*=smoothstep(aa,-aa,d)*(1.-.10*smoothstep(.60,.95,gr));}else col*=.97+.06*wash;
  ov(col,al);}
 float f=mix(1.,smoothstep(.5,2.6,D),near)*fade;o*=f;o.rgb+=o.rgb*k*.10;if(o.a<.004)discard;gl_FragColor=o;}`;
  const quad = new T3.PlaneGeometry(2, 2), eye = { value: new V3() }, Ut = { value: 0 }, figs = [];
  const make = (L, o) => { const A = [], B = [], Q = []; for (let i = 0; i < NL; i++) { const q = L[i] || [0, 0, 0, 0, 0, 0, 0, INK, 0, 0]; A.push(new T3.Vector4(q[0], q[1], q[2], q[3])); B.push(new T3.Vector4(q[4], q[5], q[6], q[9] || 0)); Q.push(new T3.Vector4(q[7][0] / 255, q[7][1] / 255, q[7][2] / 255, q[8] ?? 1)); }
    const m = new T3.Mesh(quad, new T3.ShaderMaterial({ side: T3.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendSrcAlpha: T3.OneFactor, blendDstAlpha: T3.OneMinusSrcAlphaFactor, uniforms: { A: { value: A }, B: { value: B }, Q: { value: Q }, n: { value: L.length }, ext: { value: new T3.Vector2(...(o.ext || [1.1, 1.1])) }, k: { value: 0 }, vib: { value: o.vib || 0 }, on: { value: 0 }, near: { value: o.pad ? 0 : 1 }, fade: { value: 1 }, seed: { value: r() * 90 }, ms: { value: o.s || 1 }, eye, t: Ut }, vertexShader: VS, fragmentShader: FS })); m.frustumCulled = !o.vib; m.scale.setScalar(o.s || 1); m.userData = { v: o.v ?? 0, o }; m.geometry.boundingSphere || quad.computeBoundingSphere(); return m; };
  quad.computeBoundingSphere();

  // —— 几样现成的形状（半径都是 1 上下）
  const disc = (a, b, c, h, e = 1) => ({ ext: [1.75, 1.75], L: [[8, .88, 1.7, 0, 0, 0, 0, h, .85], [8, .80, 1.22, 0, 0, 0, 0, c, .7 * e], [0, 1, 0, .4, 0, 0, 0, a, 1], [0, .55, 0, 1, .02, .03, 0, b, 1], [1, .78, .008, 0, 0, 0, 0, b, .8], [0, .13, 0, 2, .20, .16, 0, c, 1], [1, 1.24, .007, .6, 0, 0, 0, INK, .85]] });
  const ring = (a, b, c) => ({ ext: [1.3, 1.3], L: [[8, .7, 1.28, 0, 0, 0, 0, b, .55], [0, .82, 0, .5, 0, 0, 0, a, .96], [0, .56, 0, 1, -.05, .04, 0, c, 1], [0, .28, 0, 1.6, .02, -.02, 0, b, 1], [1, 1, .012, 0, 0, 0, 0, INK, 1], [5, 1.18, .010, .010, 0, 0, .7, INK, .9]] });
  const half = (a, b, c) => ({ ext: [1.25, 1.25], L: [[4, 1.0, 0, 0, 0, -.35, 0, a, .96], [4, .62, 0, 0, 0, -.35, 0, b, 1], [4, .30, 0, 0, 0, -.35, 0, c, 1], [7, 1.12, 1.45, .010, 0, -.35, 0, INK, 1], [5, 1.18, .016, .016, 0, -.36, 0, INK, 1], [0, .07, 0, 2, .80, -.56, 0, a, 1]] });
  const trig = (a, b, c) => ({ ext: [1.35, 1.35], L: [[8, .2, 1.3, 0, 0, -.1, 0, b, .45], [2, .98, 1.75, 0, 0, 0, 0, a, .97], [9, .60, 1.05, .15, 0, -.24, 0, b, .95], [0, .17, 0, 2, 0, -.40, 0, c, 1], [5, 1.18, .013, .013, -.55, 0, 1.055, INK, 1], [5, 1.18, .010, .010, .55, 0, -1.055, INK, 1], [5, 1.22, .010, .010, 0, -.885, 0, INK, .9]] });
  const grid = (a, nx = 5, ny = 4, sk = 0) => ({ ext: [1.3, 1.1], L: [[3, 1.02, .82, 0, 0, 0, 0, WHT, .72], [6, 1, .8, nx, 0, 0, 0, a, 1, ny], [5, 1.16, .012, .012, 0, .81, 0, INK, 1], [5, 1.10, .012, .012, 0, -.81, 0, INK, 1], [5, .98, .012, .012, -1.01, 0, 1.5708, INK, 1], [5, .92, .012, .012, 1.01, 0, 1.5708, INK, 1], [0, .10, 0, 2, 1.12, .93, 0, RED, 1]] });
  const strip = (a, b, m = 5) => ({ ext: [1.25, 1.1], L: [[3, .60, .95, 0, .34, 0, .32, b, .8], [10, 1.08, .78, m, 0, 0, 0, a, 1, .45], [5, 1.05, .020, .006, -.08, .02, 1.22, INK, 1]] });
  const sqr = (a, b, c) => ({ ext: [1.4, 1.4], L: [[8, .7, 1.38, 0, 0, 0, 0, c, .5], [3, .84, .84, 0, 0, 0, 0, a, .97], [3, .50, .50, 0, .10, .06, .28, b, 1], [3, .22, .22, 0, .14, .10, .6, INK, 1], [5, 1.24, .012, .012, 0, .92, 0, INK, 1], [5, 1.24, .012, .012, -.92, 0, 1.5708, INK, 1], [0, .06, 0, 2, .98, -.98, 0, a, 1]] });
  const arcs = (a, b, c) => ({ ext: [1.3, 1.3], L: [[8, .3, 1.25, 0, 0, -.2, 0, b, .5], [7, 1.02, 1.30, .085, 0, -.35, .12, a, 1], [7, .78, 1.18, .055, .02, -.35, .02, c, 1], [7, .58, 1.05, .045, .03, -.35, -.1, a, .9], [7, .40, .9, .030, .04, -.35, -.22, INK, 1], [0, .13, 0, 2.4, .05, -.32, 0, b, 1], [7, 1.17, 1.4, .008, 0, -.35, .05, INK, .9]] });
  const wavy = (a, w = 9.4) => ({ ext: [1.1, .55], L: [[11, 1, .20, w, 0, 0, 0, a, 1, .022], [11, .82, .15, w * .9, .05, -.20, .06, a, .85, .008]] });
  const line = (a, th = .004, t2 = th) => ({ ext: [1, .05], vib: .035, L: [[5, 1, th, t2, 0, 0, 0, a, 1]] });
  const wedge = (a, sl = .33, e = .05) => ({ ext: [1.05, 1.05], L: [[9, sl, 2, e, 0, 0, 0, a, .92]] });
  const T = [() => disc(ORG, YEL, RED, PNK), () => trig(YEL, WHT, SKY), () => grid(INK), () => ring(SKY, WHT, NAVY), () => half(NAVY, SKY, YEL), () => strip(GRN, MINT), () => arcs(VIO, LIL, PNK), () => sqr(RED, ORG, PNK)];

  const G = new T3.Group(); S.add(G);
  const E0 = [0, 1.62, 3]; // 站在门口看，正好是一张画
  const fig = (q, x, y, d, s, rot, v, o = {}) => { const X = (x - .5) * 1.96, Y = (.5 - y) * 1.2, sc = s * d, m = make(q.L, { ...q, ...o, s: sc, v }); m.position.set(E0[0] + X * d, E0[1] + Y * d, E0[2] - d); m.rotation.set(o.rx || 0, o.ry || 0, rot); m.userData.b = m.position.clone(); m.userData.r = rot; m.userData.sc = sc; m.userData.sp = o.sp ?? (r() - .5) * .10; m.renderOrder = -Math.round(d * 10); G.add(m); figs.push(m); return m; };
  const seg = (x0, y0, x1, y1, d, th, a, v, t2) => { const X = (x1 - x0) * 1.96, Y = -(y1 - y0) * 1.2, l = Math.hypot(X, Y) / 2, q = line(a, th / l, (t2 ?? th) / l); q.ext = [1, Math.min(.2, .03 / l + .03)]; return fig(q, (x0 + x1) / 2, (y0 + y1) / 2, d, l, Math.atan2(Y, X), v, { sp: 0 }); };
  // 左上角的大黑圆
  fig({ ext: [1.9, 1.9], L: [[8, .5, 1.85, 0, .1, -.05, 0, PNK, .95], [8, .86, 1.38, 0, -.04, .02, 0, RED, .85], [0, 1, 0, .4, 0, 0, 0, INK, 1], [0, .60, 0, 1, .03, .02, 0, VIO, 1], [0, .30, 0, 1.6, .10, .07, 0, [60, 38, 92], 1], [1, 1.30, .006, .6, 0, 0, 0, INK, .9], [1, .80, .006, 0, 0, 0, 0, LIL, .7]] }, .165, .245, 26, .185, 0, 0, { sp: 0 });
  for (let i = 0; i < 3; i++) seg(.272 + i * .020, .43 - i * .012, .318 + i * .020, .075 + i * .03, 25 - i * .4, .0058 - i * .0013, INK, 0, .0016);
  fig({ ext: [1.8, 1.8], L: [[8, .7, 1.75, 0, 0, 0, 0, YEL, .8], [0, 1, 0, .6, 0, 0, 0, RED, 1], [0, .45, 0, 1.5, .1, .1, 0, INK, 1]] }, .052, .405, 22, .046, 0, 7, { sp: 0 });
  // 两个大尖角：面和线分开挂在不同远近，一走动就错开
  fig(wedge(SKY, .30, .06), .590, .41, 46, .62, -.03, 3, { sp: 0 }); seg(.600, -.10, .435, .92, 44, .0050, INK, 5, .0022); seg(.585, -.10, .765, .95, 48, .0036, INK, 5);
  fig(wedge(YEL, .36, .0), .335, .60, 31, .40, .16, 1, { sp: 0 }); seg(.375, .245, .175, .93, 30, .0030, INK, 5); seg(.35, .25, .455, .96, 32.5, .0050, NAVY, 5, .0020);
  fig(wedge(PNK, .5, .0), .845, .66, 37, .30, .95, 7, { sp: 0 });
  // 横穿的长线
  seg(-.12, .705, 1.10, .395, 34, .0062, INK, 5, .0030); seg(.03, 1.02, .66, .015, 27, .0022, INK, 5); seg(.28, .03, 1.12, .70, 50, .0028, BRN, 5); seg(.60, .985, 1.02, .16, 24, .0040, RED, 5, .0014); seg(-.05, .15, .42, .055, 38, .0020, INK, 5);
  seg(.70, .60, 1.05, .505, 20, .0070, NAVY, 5, .0012); seg(.70, .625, 1.05, .535, 20.4, .0022, INK, 5);
  await nap();
  // 格子、半圆、小圆、方块、弧
  fig(grid(INK, 6, 5), .805, .285, 23, .125, .32, 2, { sp: 0 }); fig(grid(NAVY, 4, 4), .285, .845, 15, .064, -.42, 2); fig(grid(INK, 7, 3), .665, .875, 13, .060, .14, 2);
  fig(half(NAVY, SKY, YEL), .545, .800, 19, .076, .10, 4, { sp: 0 }); fig(half(GRN, YEL, INK), .150, .735, 17, .058, 2.5, 4); fig(half(PNK, RED, WHT), .915, .585, 25, .070, -1.2, 4); fig(half(OCH, BRN, WHT), .425, .955, 12, .050, .5, 4);
  fig(ring(YEL, NAVY, SKY), .415, .445, 17, .040, 0, 1); fig(ring(SKY, YEL, NAVY), .690, .575, 20, .052, .6, 3); fig(disc(SKY, WHT, NAVY, MINT), .935, .115, 33, .046, 0, 3); fig(disc(GRN, YEL, MINT, YEL), .505, .175, 36, .027, 0, 5); fig(disc(ORG, YEL, RED, PNK), .055, .885, 14, .040, 0, 0); fig(ring(VIO, PNK, INK), .235, .560, 20, .028, .2, 6);
  fig(sqr(RED, ORG, PNK), .515, .625, 23, .034, .32, 7); fig(sqr(VIO, LIL, PNK), .975, .385, 27, .040, -.2, 7); fig(trig(RED, PNK, WHT), .715, .115, 29, .040, 2.8, 1); fig(trig(YEL, WHT, SKY), .860, .855, 15, .055, .35, 1);
  fig(arcs(VIO, LIL, PNK), .770, .745, 18, .062, .5, 6); fig(arcs(INK, YEL, RED), .330, .150, 32, .044, -.9, 6); fig(wavy(INK), .895, .735, 16, .105, -.35, 6); fig(wavy(NAVY, 14), .105, .575, 21, .085, .25, 6); fig(strip(GRN, MINT, 6), .230, .690, 16, .050, .55, 5); fig(strip(INK, YEL, 5), .620, .330, 40, .046, -.5, 5);
  for (let i = 0; i < 26; i++) fig({ ext: [1.3, 1.3], L: [i % 3 ? [0, .8, 0, 1, 0, 0, 0, [INK, RED, NAVY, YEL, GRN, VIO][i % 6], 1] : [3, .8, .3, 0, 0, 0, 0, [INK, RED, NAVY][i % 3], 1]] }, rr(.02, .98), rr(.05, .97), rr(12, 40), rr(.004, .011), r() * 3, i % 8);
  await nap();
  // 四周和更深处：一样的形状，散着
  const V8 = [[disc, [ORG, YEL, RED, PNK], [INK, VIO, RED, PNK], [YEL, WHT, ORG, YEL]], [trig, [YEL, WHT, SKY], [OCH, YEL, RED], [YEL, PNK, NAVY]], [grid, [INK], [NAVY], [VIO]], [ring, [SKY, WHT, NAVY], [SKY, YEL, INK], [MINT, WHT, NAVY]], [half, [NAVY, SKY, YEL], [NAVY, PNK, RED], [INK, SKY, WHT]], [strip, [GRN, MINT], [INK, MINT], [GRN, YEL]], [arcs, [VIO, LIL, PNK], [VIO, PNK, YEL], [INK, LIL, VIO]], [sqr, [RED, ORG, PNK], [RED, PNK, YEL], [ORG, RED, WHT]]];
  const lone = (x, y, z, s, v, q) => { const m = make(q.L, { ...q, s, v }); m.position.set(x, y, z); m.rotation.set(rr(-.25, .25), Math.atan2(-x, 18 - z) * -.5 + rr(-.7, .7), r() * 6.28); m.userData.b = m.position.clone(); m.userData.r = m.rotation.z; m.userData.sc = s; m.userData.sp = (r() - .5) * .16; m.renderOrder = -400; G.add(m); figs.push(m); m.userData.free = 1; return m; };
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, R0 = 13 + 34 * Math.sqrt((i + .5) / 46), x = N(a) * R0, z = -26 - C(a) * R0 * 1.15, y = i % 3 ? rr(3, 19) : rr(-13, -2.5), v = i * 3 % 8, q = V8[v]; if (z < -4 && z > -44 && Math.abs(x) < 9 && y < 4 && y > -1) continue; lone(x, y, z, rr(.8, 3.6) * (R0 > 30 ? 1.6 : 1), v, q[0](...q[1 + i % 3])); if (i % 9 === 8) await nap(); }
  for (let i = 0; i < 22; i++) { const a = r() * 6.28, R0 = rr(18, 52), q = line([INK, INK, NAVY, RED, BRN][i % 5], .0025, r() < .5 ? .0008 : .0025); lone(N(a) * R0, rr(-9, 18), -24 - C(a) * R0, rr(5, 17), 5, q); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4, q = wedge([SKY, YEL, PNK, MINT, LIL, SKY][i], rr(.2, .42), 0); const m = lone(N(a) * 48, rr(-2, 9), -26 - C(a) * 50, rr(12, 20), [3, 1, 7, 5, 6, 3][i], q); m.userData.sp = 0; m.rotation.set(0, -a, rr(-.7, .7)); m.userData.r = m.rotation.z; m.renderOrder = -900; }

  // —— 脚下能踩的
  const P = [[0, .1, -.9, 1.15, 0], [1, 2.3, -2.7, 1.2, .3], [0, -2.6, -3.2, .8, 0], [2, -1.5, -6.6, 1.35, .25], [1, .9, -5.2, .75, -.5], [4, 2.0, -9.6, 1.4, -.3], [2, 4.6, -8.2, .85, .7], [0, -.3, -9.3, .7, 0], [3, -2.3, -13.0, 1.35, 0], [4, -5.0, -11.2, .85, 1.1], [1, .7, -12.6, .8, 2.2], [7, 1.6, -16.6, 1.25, .2], [3, 4.3, -14.8, .85, 0], [2, -.9, -16.4, .8, -.2], [4, -4.2, -17.4, .9, -.8], [6, -2.0, -20.8, 1.4, .4], [7, -5.4, -22.0, .85, .6], [3, 1.2, -20.2, .75, 0], [5, 2.6, -24.6, 1.45, -.25], [0, 5.2, -22.4, .85, 0], [6, 5.6, -26.8, .9, -.6], [1, -.2, -24.6, .85, .8], [5, -3.0, -27.2, .9, .7], [2, .8, -28.4, 1.0, .5], [3, -5.6, -29.2, 1.0, 0], [7, 3.6, -30.4, 1.0, -.4], [4, -1.6, -31.8, 1.15, .2], [6, 1.4, -33.6, .95, 1.4], [0, -3.8, -34.6, 1.2, 0], [1, 3.4, -35.4, 1.1, -.9], [5, -.6, -37.2, 1.2, .3], [3, 2.0, -39.6, 1.1, 0]].map((q, i) => { const [v, x, z, s, a] = q, L0 = i < 3 ? T[v]() : V8[v][0](...V8[v][1 + i % 3]), m = make([[8, .55, 1.22, 0, .07, -.10, 0, [96, 104, 132], .34], ...L0.L], { ...L0, ext: [Math.max(1.3, L0.ext[0]), Math.max(1.3, L0.ext[1])], s, v, pad: 1 }); m.rotation.set(-Math.PI / 2, 0, a); m.position.set(x, .02 + i * .0006, z); m.renderOrder = 10 + i; S.add(m); return { v, x, z, s, m, k: 0, y: 0, vy: 0, in: 0 }; });

  // —— 纸。没有天也没有地，往哪儿看都是同一张；哪样乐器进来，哪一块就洇开它的颜色
  const dirs = [[-.75, .30, -1], [.35, .55, -1], [.95, .15, -.5], [.5, -.35, -1], [-.45, -.5, -1], [-1, .1, .2], [.2, .25, 1], [1, -.3, .6]].map(d => new V3(...d).normalize()), pk = new Float32Array(8), onv = new Float32Array(8), Ub = { dr: { value: dirs }, cl: { value: VC.map(c => new V3(c[0] / 255, c[1] / 255, c[2] / 255)) }, pk: { value: pk }, onv: { value: onv }, t: Ut };
  const BG = HEAD + `uniform vec3 dr[8],cl[8];uniform float pk[8],onv[8],t;
vec3 paper(vec3 d){vec2 q=d.xz/(1.+abs(d.y));float a=vn(q*2.1+3.)*.55+vn(q*4.7+9.)*.3+vn(q*11.)*.15;vec3 c=mix(vec3(.945,.912,.826),vec3(.918,.882,.792),a);c=mix(c,vec3(.735,.832,.858),smoothstep(.30,-.75,d.y+.35*(a-.5)+.22*d.x)*.75);c=mix(c,vec3(.965,.902,.700),smoothstep(.55,1.,dot(d,normalize(vec3(-.25,.35,-1.))))*.55);
 for(int i=0;i<8;i++){float g=dot(d,dr[i])+.22*(vn(q*3.3+float(i)*7.)-.5)+.10*(vn(q*9.+float(i)*3.)-.5);float s=smoothstep(.62,1.06,g+.05*pk[i]);c=mix(c,mix(cl[i],vec3(.96,.93,.86),.42),s*onv[i]*(.34+.22*pk[i]));}return c;}`;
  { const m = new T3.Mesh(new T3.SphereGeometry(700, 48, 32), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, depthTest: false, toneMapped: false, uniforms: Ub, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: BG + 'varying vec3 d;void main(){gl_FragColor=vec4(paper(normalize(d)),1.);}' })); m.renderOrder = -1e6; m.frustumCulled = false; S.add(m); }
  // 踩下去，纸上荡开的圈
  const RN = 10, rip = Array.from({ length: RN }, () => new T3.Vector4(0, 0, -9, 0)), rc = Array.from({ length: RN }, () => new V3()); let rn = 0;
  { const g = new T3.PlaneGeometry(90, 90); g.rotateX(-Math.PI / 2); g.translate(0, .012, -20); const m = new T3.Mesh(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { rip: { value: rip }, rc: { value: rc }, t: Ut }, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: HEAD + `uniform vec4 rip[${RN}];uniform vec3 rc[${RN}];uniform float t;varying vec3 w;void main(){vec4 o=vec4(0.);for(int i=0;i<${RN};i++){float a=t-rip[i].z;if(a<0.||a>3.2)continue;vec2 q=w.xz-rip[i].xy;float d=length(q)+.12*(vn(q*2.)-.5),R=rip[i].w+a*3.4,f=1.-a/3.2;float e=max(fwidth(d)*.8,.004);float k=0.;for(int j=0;j<3;j++){float rr=R-float(j)*.42;if(rr<rip[i].w*.9)continue;k=max(k,smoothstep(.024-.006*float(j)+e,.024-.006*float(j)-e*.2,abs(d-rr))*(1.-.28*float(j)));}float w0=smoothstep(R,R-1.4,d)*smoothstep(R-2.6,R-.4,d)*.28;float al=clamp(k*.9+w0,0.,1.)*f*f;o=vec4(rc[i]*al+o.rgb*(1.-al),al+o.a*(1.-al));}if(o.a<.004)discard;gl_FragColor=vec4(o.rgb/o.a,o.a);}` })); m.renderOrder = 5; S.add(m); }

  // —— 最后过一道画布
  const rt = new T3.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: true }), z = new T3.Vector2(), Up = { T: { value: rt.texture }, res: { value: z } }, QS = new T3.Scene(), QC = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), pm = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ uniforms: Up, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HEAD + `uniform sampler2D T;uniform vec2 res;varying vec2 u;void main(){vec2 p=u*res*1080./res.y;vec3 c=texture2D(T,u).rgb;float a=vn(p*vec2(.35,.035)),b=vn(p*vec2(.035,.35)),wx=sin(p.x*1.9+a*3.),wy=sin(p.y*1.9+b*3.);float wv=wx*wy*.5+.5*(h2(floor(p))-.5);float l=dot(c,vec3(.3,.6,.1));c+=wv*mix(.030,.016,l);c*=.988+.024*vn(p*.012);gl_FragColor=vec4(c,1.);}` })); pm.frustumCulled = false; QS.add(pm);

  // —— 声音：八条乐器一起转，没踩到的先不出声
  let AC = null, src = [], gn = [], buf = null, one = null, bus = null, t0 = 0, clk = 0, last = 0, full = 0, gone = 0;
  const now = () => AC && src.length ? (AC.currentTime - t0) % LOOP : clk % LOOP;
  const W = { S, U: Ub, n: 0, on: onv, steps: 0, full: 0, k: pk };
  W.sound = async (ac, out, base = 'open/') => { gone = 0; AC = ac; bus = ac.createGain(); bus.gain.value = .9; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .14; bus.connect(lim).connect(out); if (buf) { start(); return; } try { const J = await (await fetch(base + 'abs.json')).json(), get = async f => ac.decodeAudioData(await (await fetch(base + f)).arrayBuffer()); const a = await Promise.all([get(J.stems), get(J.notes)]); if (gone) return; buf = a[0]; one = { b: a[1], J }; start(); } catch (e) { W.mute = 1; } };
  const start = () => { if (!buf || src.length) return; const J = one.J; t0 = AC.currentTime + .06; for (let i = 0; i < 8; i++) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; s.loop = true; s.loopStart = J.at[i]; s.loopEnd = J.at[i] + LOOP; g.gain.value = 0; s.connect(g).connect(bus); s.start(t0 - .0, J.at[i]); src.push(s); gn.push(g); } onv.forEach((v, i) => { if (v) gn[i].gain.setTargetAtTime(1, t0, .05); }); };
  const PEN = [0, 1, 2, 3, 4]; let pi = 0;
  const hit = (v, vel = 1, at = 0) => { pk[v] = Math.max(pk[v], at ? pk[v] : 1); if (AC && one) { const q = one.J.one[v], n = q[(pi = (pi + 1 + (r() * 2 | 0)) % PEN.length) % q.length], s = AC.createBufferSource(), g = AC.createGain(), T0 = AC.currentTime + at; s.buffer = one.b; g.gain.value = vel * .85; s.connect(g).connect(bus); s.start(T0, n[0], n[1]); } };
  W.hush = () => { gone = 1; for (const s of src) try { s.stop(); } catch (e) {} src = []; gn = []; if (bus) try { bus.gain.setTargetAtTime(0, AC.currentTime, .3); } catch (e) {} };
  W.low = v => { if (bus) bus.gain.setTargetAtTime(v, AC.currentTime, .25); }; // 旁白开口，曲子让一让
  let wait = [], base = null, mk = 0, mp = new V3(), my = 0;
  const tap = (p, vel) => { W.steps++; p.vy = -1.5 - vel; p.k = 1; const c = VC[p.v]; const q = rip[rn]; q.set(p.x, p.z, Ut.value, p.s * .9); rc[rn].set(c[0] / 255, c[1] / 255, c[2] / 255); rn = (rn + 1) % RN; hit(p.v, .7 + .3 * vel); let b = null, bd = 1e9; for (const o of P) if (o !== p && o.v !== p.v) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } } wait.push([Ut.value + spb * .66, b]); if (!onv[p.v]) { onv[p.v] = 1e-3; W.n++; if (gn[p.v]) gn[p.v].gain.setTargetAtTime(1, AC.currentTime, .06); } };
  W.h = (x, zz) => { let y = 0; for (const p of P) { const d = Math.hypot(x - p.x, zz - p.z) / p.s; if (d < 1.25) y = Math.max(y, (.14 + p.y) * (1 - Math.max(0, d - .75) / .5)); } return y; };
  W.path = () => 0; W.pads = P;
  W.blocked = (x, zz) => Math.abs(x) > 15 || zz > 9 || zz < -52;
  // 八样都响了，散在半空的东西自己聚拢，在他眼前又拼成一张画
  W.gather = (x, y, zz, yaw) => { W.full = 1; full = 1e-4; mp.set(x, y, zz); my = yaw; };
  W.reset = () => { onv.fill(0); pk.fill(0); W.n = W.steps = W.full = 0; full = 0; wait = []; for (const p of P) { p.in = 0; p.k = p.y = p.vy = 0; } gn.forEach(g => g.gain.setTargetAtTime(0, AC.currentTime, .05)); };
  const tmp = new V3();
  W.tick = (dt, cam) => { Ut.value += dt; clk += dt; eye.value.copy(cam.position); const T0 = now();
    for (let v = 0; v < 8; v++) { pk[v] *= Math.exp(-dt * 5.2); if (onv[v]) { onv[v] = Math.min(1, onv[v] + dt * .7); for (const e of ev[v]) if (last <= T0 ? e[0] > last && e[0] <= T0 : e[0] > last || e[0] <= T0) pk[v] = Math.max(pk[v], .35 + .55 * e[1]); } } last = T0;
    const cx = cam.position.x, cz = cam.position.z, up = cam.position.y - 1.62 - W.h(cx, cz) > .22;
    for (const p of P) { const inn = !up && Math.hypot(cx - p.x, cz - p.z) < p.s * .92; if (inn && !p.in) tap(p, 1); p.in = inn ? 1 : up ? 0 : Math.hypot(cx - p.x, cz - p.z) < p.s * 1.05 ? p.in : 0; p.vy += (-p.y * 160 - p.vy * 9) * dt; p.y = Math.max(-.12, Math.min(.16, p.y + p.vy * dt)); p.k *= Math.exp(-dt * 3.4); const b = Math.max(p.k, pk[p.v] * (onv[p.v] ? .8 : .5)); p.m.material.uniforms.k.value = b; p.m.position.y = .02 + (p.in ? 0 : .02 * N(Ut.value * 1.3 + p.x * 3 + p.z)) + p.y; p.m.scale.setScalar(p.s * (1 + .10 * b)); }
    for (let i = wait.length - 1; i >= 0; i--) if (Ut.value > wait[i][0]) { const p = wait[i][1]; wait.splice(i, 1); p.k = .8; p.vy = .9; hit(p.v, .5); }
    if (full) full = Math.min(1, full + dt / 3.6); const e = full * full * (3 - 2 * full);
    for (const m of figs) { const u = m.userData, k = pk[u.v], o = onv[u.v]; m.material.uniforms.k.value = k; let s = u.sc * (1 + .13 * k); u.a = (u.a || 0) + u.sp * dt * (.5 + 2.2 * o) + (u.sp ? (u.sp > 0 ? 1 : -1) * k * o * dt * .55 : 0); if (u.free) { m.position.copy(u.b); m.position.y += .35 * N(Ut.value * .35 + u.b.x); m.material.uniforms.fade.value = 1 - .85 * e; m.rotation.z = u.r + u.a; } else { tmp.set(u.b.x - E0[0], u.b.y - E0[1], u.b.z - E0[2]); if (e) { const c = C(my), q = N(my), X = tmp.x * c + tmp.z * q + mp.x, Z = -tmp.x * q + tmp.z * c + mp.z, Y = tmp.y + mp.y; m.position.set(u.b.x + (X - u.b.x) * e, u.b.y + (Y - u.b.y) * e, u.b.z + (Z - u.b.z) * e); m.rotation.y = my * e; m.rotation.z = u.r + u.a * (1 - e); } else { m.position.copy(u.b); m.position.y += .10 * N(Ut.value * .4 + u.b.x * .7) * Math.min(1, clk * .1); m.rotation.z = u.r + u.a; } } m.scale.setScalar(s); } };
  W.render = c => { R.getDrawingBufferSize(z); if (rt.width !== z.x || rt.height !== z.y) rt.setSize(z.x, z.y); const o = R.getRenderTarget(), cc = R.outputColorSpace; eye.value.copy(c.position); R.setRenderTarget(rt); R.render(S, c); R.setRenderTarget(o); R.render(QS, QC); };
  W.rt = rt; W.warm = () => R.compile(QS, QC);
  W.dispose = () => { W.hush(); rt.dispose(); S.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); }); pm.geometry.dispose(); pm.material.dispose(); };
  return W;
};
