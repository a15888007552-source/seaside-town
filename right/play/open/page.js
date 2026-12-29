// 手抄本：七百年前的一本祈祷书。人掉在页脚的花藤上，成了书边上吹号的小画人；这儿只有左右，没有前后。
// 书页和小人取自《拉斯金时祷书》（盖蒂博物馆 Ms. Ludwig IX 3，CC0），蜗牛取自《自然书》（盖蒂 Ms. 20，CC0）——它晚画了三百年，所以就它一个有影子。
window.PAGE = async (T3, R, nap = () => 0) => {
  const BASE = 'open/page/', cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = x => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, PI = Math.PI, r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(91);
  const get = async (n, j) => { for (let i = 0; ; i++) try { const q = await fetch(BASE + n); if (!q.ok) throw Error(n); if (j) return await q.json(); const b = await createImageBitmap(await q.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' }); IMG.push(b); return b; } catch (e) { if (i > 2) throw e; await new Promise(q => setTimeout(q, 700)); } };
  const TX = [], IMG = []; let S; try {
  const [J, AJ, ...IM] = await Promise.all([get('fig.json', 1), get('abc.json', 1), ...['a', 'b', 'c', 'd', 'fig', 'abc'].map(n => get(n + '.webp'))]); await nap(1);
  for (const i of IM) { const x = new T3.Texture(i); x.colorSpace = T3.NoColorSpace; x.anisotropy = 4; x.generateMipmaps = true; x.minFilter = T3.LinearMipmapLinearFilter; x.needsUpdate = true; TX.push(x); try { R.initTexture(x); } catch (e) {} await nap(1); }
  S = new T3.Scene(); const C = new T3.OrthographicCamera(-1, 1, 1, -1, -10, 10), t = { value: 0 }, lp = { value: new T3.Vector3(900, 700, 900) };
  // —— 四页，一张压着一张。BY：每页上花藤那条线在原图里的高度
  const PW = 3062, PH = 1700, OFF = [0, 2900, 5680, 8380], BY = [3662, 3890, 3880, 4080], END = OFF[3] + PW, NB = 44, bites = Array.from({ length: NB }, () => new T3.Vector3(0, 0, 0)), H = { b: { value: bites }, deep: { value: 0 }, gl: { value: 0 }, cc: { value: new T3.Vector2() } };
  const LIT = `uniform float t;uniform vec3 lp;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*40.);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  vec3 lit(vec3 c,vec2 w){vec2 e=vec2(1.1,0.);vec2 p=w*.42;vec2 n=vec2(vn(p+e)-vn(p-e),vn(p+e.yx)-vn(p-e.yx))*.20;p=w*.0052;n+=vec2(vn(p+e*.3)-vn(p-e*.3),vn(p+e.yx*.3)-vn(p-e.yx*.3))*.30;vec3 L=normalize(vec3(lp.xy-w,lp.z)),N=normalize(vec3(-n,1.));float d=dot(N,L),r2=dot(lp.xy-w,lp.xy-w);
  float gd=smoothstep(.17,.29,c.g-c.b)*smoothstep(.38,.62,c.r)*(1.-smoothstep(.26,.40,c.r-c.g));vec2 q=w*.11;vec2 gn=vec2(vn(q)-.5,vn(q+31.)-.5)*.55+vec2(vn(w*.021+7.)-.5,vn(w*.021+19.)-.5)*.9;vec3 G=normalize(vec3(-n*1.4-gn,1.)),h=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(G,h),0.),42.);
  c*=.60+.50*d;c*=.80+.24*exp(-r2/3.2e6);c=mix(c,c*vec3(.74,.70,.62)+vec3(1.,.83,.46)*sp*1.05,gd*.92);return c;}`;
  const VS = 'varying vec2 u,w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xy;gl_Position=projectionMatrix*viewMatrix*p;}';
  const pages = OFF.map((ox, i) => { const g = new T3.PlaneGeometry(PW, PH); g.translate(ox + PW / 2, 1250 - PH / 2, 0); const last = i === 3, m = new T3.Mesh(g, new T3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { m: { value: TX[i] }, t, lp, ox: { value: ox }, nx: { value: OFF[i + 1] || 1e6 }, ...(last ? { B: H.b, deep: H.deep, gl: H.gl, cc: H.cc, m1: { value: TX[1] }, m2: { value: TX[2] } } : {}) }, vertexShader: VS,
    fragmentShader: LIT + 'uniform sampler2D m;uniform float ox,nx;varying vec2 u,w;' + (last ? `uniform sampler2D m1,m2;uniform vec3 B[${NB}];uniform float deep,gl;uniform vec2 cc;
    float bite(vec2 p){float d=1e4;for(int i=0;i<${NB};i++){vec3 b=B[i];if(b.z<1.)continue;float e=length((p-b.xy)*vec2(1.,1.06))-b.z;if(b.z>95.){float h=clamp(.5+.5*(d-e)/46.,0.,1.);d=mix(d,e,h)-46.*h*(1.-h);}else d=min(d,e);}return d+(vn(p*.043)-.5)*20.+(vn(p*.17)-.5)*8.;}
    float core(vec2 p,float s){vec2 q=(p-vec2(10235.,900.))/vec2(330.,232.);return (length(q)-1.)*250.+(vn(p*.031+s)-.5)*46.+(vn(p*.12+s)-.5)*14.;}` : '') + `
    void main(){float ed=w.x-ox-(ox>1.?5.+5.*vn(vec2(w.y*.02,3.))+2.*vn(vec2(w.y*.19,1.)):-9.);if(ed<0.)discard;vec3 c=texture2D(m,u).rgb;c=lit(c,w);
    float sh=nx-w.x;c*=1.-.50*exp(-max(sh,0.)/16.)-.26*exp(-max(sh,0.)/90.);if(ox>1.){c*=1.-.35*exp(-ed/2.2);c+=.10*exp(-ed*ed/14.);}` + (last ? `
    if(w.x>9240.&&w.x<11240.&&w.y>330.&&w.y<1250.){float d=bite(w);if(d<7.){vec2 pv=(w-cc);vec3 torn=vec3(.93,.87,.73)*(.80+.3*vn(w*.35));c=mix(c,lit(torn,w),smoothstep(6.5,1.,d));if(d<0.){
      vec2 a=w+pv*.035+vec2(8.,-10.);vec3 k=lit(texture2D(m1,vec2((a.x-8960.)/3062.,(a.y+450.)/1700.)).rgb,a);float s1=bite(w-normalize(lp.xy-w)*22.-vec2(0.,-16.));k*=.40+.60*smoothstep(12.,-46.,s1);
      float d1=max(bite(a)+18.,core(a,3.)+mix(270.,26.,deep));if(d1<6.){k=mix(k,lit(torn*.9,a)*.8,smoothstep(6.,1.,d1));}if(d1<0.){vec2 b=w+pv*.075+vec2(16.,-22.);k=lit(texture2D(m2,vec2((b.x-8700.)/3062.,(b.y+450.)/1700.)).rgb,b)*.72;k*=.35+.65*smoothstep(8.,-40.,d1);
        float d2=max(bite(b)*4.+110.,core(b,8.)+mix(300.,86.,deep));if(d2<5.)k=mix(k,torn*.62,smoothstep(5.,1.,d2));if(d2<0.){float g=smoothstep(0.,-105.,d2),ry=.86+.14*sin(atan(b.y-900.,b.x-10235.)*17.+sin(t*.6)*1.4);k=mix(vec3(.62,.40,.19),vec3(1.06,1.01,.90),g)*mix(1.,ry,smoothstep(-20.,-60.,d2)*smoothstep(-190.,-90.,d2))*(.35+.65*gl);}k+=vec3(.36,.24,.10)*gl*exp(-max(d2,0.)/55.)*step(0.,d2);}
      k+=vec3(.20,.13,.05)*gl*exp(-max(d1,0.)/90.)*step(0.,d1);c=mix(c,k,smoothstep(0.,-2.,d));}}c+=vec3(.17,.12,.055)*gl*exp(-max(d,0.)/72.);}` : '') + 'gl_FragColor=vec4(c,1.);}' })); m.frustumCulled = false; m.renderOrder = i; S.add(m); return m; });
  await nap();
  // —— 小人：从书上抠下来的，几根骨头带着动，一秒十二格，还是画
  const figM = (o = {}) => new T3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T3.DoubleSide, toneMapped: false, uniforms: { m: { value: TX[4] }, t, lp, op: { value: 1 }, mu: { value: 0 } }, vertexShader: VS, fragmentShader: LIT + 'uniform sampler2D m;uniform float op,mu;varying vec2 u,w;void main(){vec4 c=texture2D(m,u);if(c.a<.02)discard;vec3 k=lit(c.rgb,w);if(mu>0.){gl_FragColor=vec4(vec3(.42,.36,.27),c.a*mu);return;}gl_FragColor=vec4(k,c.a*op);}' });
  const FM = figM(), GM = figM(); GM.uniforms.mu.value = .10;
  const grid = (nx, ny, f) => { const g = new T3.BufferGeometry(), P = [], U = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = f(i / nx, j / ny); P.push(q[0], q[1], 0); U.push(q[2], q[3]); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
  const uvOf = (a, i, j) => [(a.x + i * a.w) / J._[0], 1 - (a.y + j * a.h) / J._[1]];
  const fig = (n, ox, oy, bones = [], ro = 20, nx = 16, ny = 14, mat = FM) => {
    const a = J[n], X = i => a.px + i * a.w / a.k, Y = j => a.py + j * a.h / a.k, g = grid(nx, ny, (i, j) => [X(i) - ox, oy - Y(j), ...uvOf(a, i, j)]), pos = g.attributes.position, N = pos.count, RX = pos.array.slice(), B = bones.map(b => ({ x: b[0] - ox, y: oy - b[1], ex: b[2] - ox, ey: oy - b[3], r: b[4] })), Wt = new Float32Array(N * B.length), la = new Float32Array(B.length).fill(9e9), cs = la.slice(), sn = la.slice();
    for (let v = 0; v < N; v++) { let s = 0; B.forEach((b, k) => { const x = RX[v * 3], y = RX[v * 3 + 1], dx = b.ex - b.x, dy = b.ey - b.y, q = cl(((x - b.x) * dx + (y - b.y) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(x - b.x - dx * q, y - b.y - dy * q), w = 1 - ez((d - b.r * .45) / (b.r * .55)); Wt[v * B.length + k] = w; s += w; }); if (s > 1) for (let k = 0; k < B.length; k++) Wt[v * B.length + k] /= s; }
    const live = []; for (let v = 0; v < N; v++) for (let k = 0; k < B.length; k++) if (Wt[v * B.length + k]) { live.push(v); break; }
    const mesh = new T3.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = ro; S.add(mesh);
    const pose = (a0 = 0, a1 = 0, a2 = 0, a3 = 0) => { const p = pos.array, K = B.length; let mv = 0; for (let k = 0; k < K; k++) { const a = k ? k > 1 ? k > 2 ? a3 : a2 : a1 : a0; if (Math.abs(a - la[k]) > 1e-5) { mv = 1; la[k] = a; cs[k] = Math.cos(a); sn[k] = Math.sin(a); } } if (!mv) return; for (const v of live) { const x = RX[v * 3], y = RX[v * 3 + 1]; let b = 1, X = 0, Y = 0; for (let k = 0; k < K; k++) { const w = Wt[v * K + k]; if (!w) continue; b -= w; const q = B[k], dx = x - q.x, dy = y - q.y; X += w * (q.x + dx * cs[k] - dy * sn[k]); Y += w * (q.y + dx * sn[k] + dy * cs[k]); } p[v * 3] = X + b * x; p[v * 3 + 1] = Y + b * y; } pos.needsUpdate = true; };
    return { n, mesh, pose, x: 0, y: 0, f: 1, s: 1, ph: 0, k: 0, on: 0, rot: 0, hop: 0, put() { mesh.position.set(this.x, this.y + this.hop, 0); mesh.scale.set(this.f * this.s, this.s, 1); mesh.rotation.z = this.rot * this.f; } };
  };
  const at = (F, pg, X, Y) => { F.x0 = F.x = OFF[pg] + X; F.y0 = F.y = BY[pg] - Y; F.put(); return F; };
  // 页边上原来就有的各位：站在七百年来的老地方
  const hound = at(fig('hound', 985, 4092, [[1120, 3950, 1255, 4070, 78], [880, 3900, 720, 3950, 62], [800, 3850, 712, 3842, 34], [1165, 3905, 1240, 3945, 58]], 28), 0, 1330, 3652), stag = at(fig('stag', 2080, 3672, [[2200, 3480, 2380, 3490, 80], [1990, 3545, 1790, 3665, 80], [2180, 3440, 2330, 3200, 190]], 22), 0, 2080, 3672);
  const jl = at(fig('jl', 530, 3836, [[610, 3580, 722, 3610, 62], [430, 3650, 365, 3830, 70], [415, 3605, 310, 3730, 58], [530, 3540, 520, 3330, 110]], 24), 1, 530, 3836), jr = at(fig('jr', 1150, 3796, [[1035, 3680, 920, 3750, 70], [1290, 3680, 1405, 3790, 70], [1300, 3595, 1415, 3580, 60], [1110, 3560, 1130, 3300, 120]], 25), 1, 1150, 3796);
  const m1 = at(fig('m1', 560, 3846, [[610, 3400, 725, 3380, 60], [550, 3590, 580, 3350, 150]], 22), 2, 560, 3846), m2 = at(fig('m2', 1160, 3850, [[1085, 3420, 985, 3410, 60], [1160, 3590, 1120, 3380, 150]], 22), 2, 1160, 3850), fox = at(fig('fox', 2530, 2690, [[2540, 2150, 2570, 1935, 90], [2600, 2470, 2790, 2420, 90], [2400, 2320, 2340, 2420, 60]], 22), 2, 1760, 3752);
  const uni = at(fig('uni', 520, 4145, [[660, 4000, 800, 4000, 66], [430, 4060, 330, 4140, 66], [400, 4035, 310, 4070, 40], [620, 3920, 720, 3850, 130]], 23), 3, 520, 4145), grif = at(fig('grif', 1080, 4190, [[950, 3970, 1130, 3760, 120], [1235, 3990, 1250, 3760, 110], [900, 3900, 880, 3760, 110]], 23), 3, 1080, 4190);
  const ALL = [hound, stag, jl, jr, m1, m2, fox, uni, grif]; for (const F of ALL) { const g = new T3.Mesh(F.mesh.geometry.clone(), GM); g.position.copy(F.mesh.position); g.renderOrder = 10; g.frustumCulled = false; g.visible = false; S.add(g); F.gh = g; } await nap();
  const lance = f => { const a = J.lance, m = new T3.Mesh(grid(6, 1, (i, j) => { const k = Math.abs(((i * 3) % 2) - 1); return [(i - .06) * 520, (.5 - j) * 27 * (1 - .3 * i), ...uvOf(a, .06 + .88 * k, .12 + .76 * j)]; }), FM); m.frustumCulled = false; m.renderOrder = f; S.add(m); return m; }; jl.ln = lance(26); jl.la = [50, 392, -.06]; jr.ln = lance(27); jr.la = [-140, 356, .05];
  // 莱特：上半身一张，两条腿各一张
  const WB = fig('wright', 615, 3908, [[735, 3560, 960, 3640, 86], [700, 3640, 850, 3660, 50]], 31, 18, 14), LG = [fig('legA', 845, 3581, [], 30, 1, 1), fig('legB', 940, 3580, [], 29, 1, 1)], ME = { x: 880, y: 10, vx: 0, vy: 0, f: 1, g: 1, ph: 0, st: 0, safe: 880, ride: 0, blow: 0, lean: 0, k: 1, sq: 0 };
  // —— 蜗牛：晚来的那一位。壳、脖子、尾巴是三块，脖子是活的，够得着头顶上的字
  const SC = .72, SN = { x: 1e5, y: 0, ext: 1, hid: 0, on: 0, hx: 0, hy: 0, ha: 0, i: 0, lim: 0, tm: 0, ch: 0, rate: 1, gap: .75, aim: 0, wob: 0, cy: 0, sq: 0, look: 0, act: '', at: 0, jaw: 0, drpT: 0, drpN: 0, burp: 0, burpKick: 0, chewHit: 0, mx: 0, my: 0, ma: 0, jamX: 0 };
  const CL = [[1112, 457], [1000, 435], [900, 390], [800, 318], [700, 278], [600, 276]], cX = Y => { for (let i = 1; i < CL.length; i++) if (Y >= CL[i][0]) { const k = (Y - CL[i][0]) / (CL[i - 1][0] - CL[i][0]); return lerp(CL[i][1], CL[i - 1][1], k); } return 276; };
  const shell = fig('shell', 466, 1424, [], 44, 2, 2), tail = fig('tail', 466, 1424, [], 41, 3, 10), nkA = J.neck, NX = 8, NY = 44, neckG = grid(NX, NY, (i, j) => [0, 0, ...uvOf(nkA, i, j)]), neck = new T3.Mesh(neckG, FM), footG = grid(16, 3, (i, j) => [0, 0, ...uvOf(J.neck, (cX(650 + 440 * i) + (j - .5) * 128 - J.neck.px) * J.neck.k / J.neck.w, (650 + 440 * i - J.neck.py) * J.neck.k / J.neck.h)]), foot = new T3.Mesh(footG, FM); neck.renderOrder = 43; foot.renderOrder = 42; for (const m of [neck, foot]) { m.frustumCulled = false; S.add(m); }
  // 蜗牛手绘风上下颚与口腔：同材质 LIT 蜡烛照，平时收起，咬/嚼/撑嘴时张开
  const mkJaw = (draw, w, h, ax, ay, ro) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const tx = new T3.CanvasTexture(c); tx.colorSpace = T3.NoColorSpace; tx.anisotropy = 4; TX.push(tx);
    const mat = figM(); mat.uniforms.m = { value: tx };
    const geo = new T3.PlaneGeometry(w, h); geo.translate(-ax, -ay, 0);
    const mesh = new T3.Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = ro; S.add(mesh); return mesh;
  };
  const mouthBack = mkJaw((g, w, h) => {
    g.beginPath(); g.moveTo(w - 18, h * .5); g.quadraticCurveTo(w * .45, 16, 18, 22); g.quadraticCurveTo(36, h * .5, 18, h - 22); g.quadraticCurveTo(w * .45, h - 16, w - 18, h * .5); g.closePath();
    g.fillStyle = 'rgb(74,38,32)'; g.fill();
    g.strokeStyle = 'rgb(44,28,20)'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = 'rgba(42,20,16,.55)'; g.lineWidth = 3;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(42 + k * 24, 34 + k * 5); g.lineTo(54 + k * 24, h - 34 - k * 5); g.stroke(); }
  }, 190, 200, 76, 0, 44.5);
  const jawTop = mkJaw((g, w, h) => {
    g.beginPath(); g.moveTo(w - 14, h - 22); g.quadraticCurveTo(w * .55, 14, 16, 26); g.quadraticCurveTo(8, 44, 24, 58); g.quadraticCurveTo(w * .52, 46, w - 12, h - 8); g.closePath();
    g.fillStyle = 'rgb(162,140,108)'; g.fill();
    g.lineWidth = 7; g.strokeStyle = 'rgb(46,34,24)'; g.stroke();
    g.strokeStyle = 'rgba(84,64,44,.65)'; g.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(46 + k * 34, 32 + k * 3); g.lineTo(36 + k * 34, 48 + k * 3); g.stroke(); }
  }, 210, 84, 88, -22, 47);
  const jawBot = mkJaw((g, w, h) => {
    g.beginPath(); g.moveTo(w - 14, 20); g.quadraticCurveTo(w * .55, h - 12, 18, h - 24); g.quadraticCurveTo(8, h - 42, 26, h - 56); g.quadraticCurveTo(w * .52, h - 44, w - 12, 8); g.closePath();
    g.fillStyle = 'rgb(148,126,96)'; g.fill();
    g.lineWidth = 7; g.strokeStyle = 'rgb(46,34,24)'; g.stroke();
    g.strokeStyle = 'rgba(82,62,42,.65)'; g.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(46 + k * 34, h - 32 - k * 3); g.lineTo(36 + k * 34, h - 48 - k * 3); g.stroke(); }
  }, 210, 84, 88, 22, 47);

  const shade = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { k: { value: 1 } }, vertexShader: VS, fragmentShader: 'uniform float k;varying vec2 u,w;void main(){vec2 p=(u-.5)*2.;float d=length(p),h=.5+.5*sin((w.x*.9+w.y)*.42);float a=smoothstep(1.,.12,d);gl_FragColor=vec4(.16,.11,.05,a*(.42+.16*h)*k);}' })); shade.renderOrder = 40; shade.frustumCulled = false; S.add(shade);
  const slG = grid(90, 1, (i, j) => [9000 + i * 2700, j, i, j]), slime = new T3.Mesh(slG, new T3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t, lp, x0: { value: 0 }, x1: { value: 0 } }, vertexShader: VS, fragmentShader: LIT + 'uniform float x0,x1;varying vec2 u,w;void main(){float a=smoothstep(x0,x0+70.,w.x)*smoothstep(x1+40.,x1-20.,w.x)*smoothstep(0.,.3,u.y+.22*(vn(vec2(w.x*.03,2.))-.5))*smoothstep(1.,.62,u.y+.35*(vn(vec2(w.x*.04,9.))-.5));float s=pow(vn(w*vec2(.035,.09)+vec2(lp.x*.0016,0.)),7.)*2.4;gl_FragColor=vec4(mix(vec3(.50,.44,.30),vec3(1.,.99,.93),clamp(s,0.,1.)),a*(.22+.62*clamp(s,0.,1.)));}' })); slime.renderOrder = 11; slime.frustumCulled = false; S.add(slime);
  // —— 零碎：号里飞出来的方块音符、啃下来的纸渣、枪尖上的金星、倒字灰尘
  const NP = 150, bits = [], bG = new T3.BufferGeometry(), bP = new Float32Array(NP * 12), bC = new Float32Array(NP * 16), bU = new Float32Array(NP * 8), bI = []; for (let i = 0; i < NP; i++) { bI.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); bU.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8); bits.push({ l: 0 }); } bG.setAttribute('position', new T3.BufferAttribute(bP, 3)); bG.setAttribute('uv', new T3.BufferAttribute(bU, 2)); bG.setAttribute('c', new T3.BufferAttribute(bC, 4)); bG.setIndex(bI);
  const bM = new T3.Mesh(bG, new T3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: T3.DoubleSide, uniforms: { t, lp }, vertexShader: 'attribute vec4 c;varying vec4 q;varying vec2 u,w;void main(){q=c;u=uv;w=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: LIT + 'varying vec4 q;varying vec2 u,w;void main(){vec2 p=abs(u-.5)*2.;float e=max(p.x,p.y)+(vn(w*.22)-.5)*.5;float a=q.a*smoothstep(1.,.78,e);if(a<.02)discard;gl_FragColor=vec4(lit(q.rgb,w),a);}' })); bM.frustumCulled = false; bM.renderOrder = 60; S.add(bM); let bi = 0;
  const bit = (x, y, vx, vy, s, l, c, o = {}) => { const b = bits[bi = (bi + 1) % NP]; Object.assign(b, { x, y, vx, vy, s, l, L: l, c, a: r() * 6, va: (r() - .5) * 8, g: o.g || 0, d: o.d || 0, sx: o.sx || 1 }); if (o.a !== undefined) { b.a = o.a; b.va = o.va || 0; } };

  // —— 路：花藤的上沿（原图坐标），断开的地方就是要跳的地方；倒出来的字母小山也会抬高地面
  const G0 = [[0, [[60, 3640], [330, 3662], [560, 3656], [1300, 3654], [2440, 3650], [2700, 3640]]], [1, [[176, 3848], [250, 3806], [340, 3806], [440, 3850], [520, 3832], [900, 3834], [1000, 3872], [1150, 3894], [1400, 3882], [1650, 3840], [1900, 3790], [2350, 3726], [2540, 3742], [2660, 3790]]], [2, [[130, 3832], [400, 3846], [560, 3872], [700, 3850], [880, 3856], [1050, 3862], [1380, 3822], [1832, 3748], [2190, 3690], [2360, 3696], [2500, 3736]]], [3, [[190, 4200], [260, 4150], [345, 4140], [480, 4178], [620, 4226], [742, 4200], [980, 4200], [1456, 4176], [2242, 4104], [2480, 4094], [2600, 4120], [2680, 4170]]]].map(([p, L]) => L.map(q => [OFF[p] + q[0], BY[p] - q[1]]));
  const gy0 = x => { let b = null; for (const L of G0) if (x >= L[0][0] && x <= L[L.length - 1][0]) for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const k = (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), y = lerp(L[i - 1][1], L[i][1], k); if (b === null || y > b) b = y; break; } return b; };
  // 字母小山：洞口 HO(10235, 900) 正下方，山脚宽约 1520（半宽 760），山顶 y≈455，站上去轻轻一跳即可进洞（y>545）
  const HX = 10235, HR = 760, HMAX = 515;
  let pileH = 0;
  const hillAt = x => { const u = Math.abs(x - HX) / HR; if (u >= 1) return 0; return HMAX * ez(1 - u); };
  const gy = x => { const b = gy0(x); if (b === null) return null; return pileH > .001 ? b + hillAt(x) * pileH : b; };
  const gn = x => { const y = gy(x); if (y !== null) return y; let b = 0, d = 1e9; for (const L of G0) for (const q of [L[0], L[L.length - 1]]) { const e = Math.abs(q[0] - x); if (e < d) { d = e; b = q[1]; } } return b; };
  const gn0 = x => { const y = gy0(x); if (y !== null) return y; let b = 0, d = 1e9; for (const L of G0) for (const q of [L[0], L[L.length - 1]]) { const e = Math.abs(q[0] - x); if (e < d) { d = e; b = q[1]; } } return b; };
  { const p = slG.attributes.position; for (let v = 0; v < p.count; v++) { const x = p.getX(v), j = p.getY(v); p.setY(v, gn0(x) + 14 - j * 40); } }

  // —— 倒出来的哥特体手写字母堆（单个 InstancedMesh，落定的不再每帧更新）
  const PILE_MAIN = 260, PILE_MAX = 304;
  const pileGeo = new T3.PlaneGeometry(1, 1);
  const aUvArr = new Float32Array(PILE_MAX * 4), aColArr = new Float32Array(PILE_MAX * 4);
  const aUvAttr = new T3.InstancedBufferAttribute(aUvArr, 4), aColAttr = new T3.InstancedBufferAttribute(aColArr, 4);
  pileGeo.setAttribute('aUv', aUvAttr); pileGeo.setAttribute('aCol', aColAttr);
  const pileMat = new T3.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: T3.DoubleSide, toneMapped: false,
    uniforms: { m: { value: TX[5] }, t, lp },
    vertexShader: `attribute vec4 aUv,aCol;varying vec2 u,w;varying vec4 vC;void main(){u=aUv.xy+uv*aUv.zw;vC=aCol;
    #ifdef USE_INSTANCING
    vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
    #else
    vec4 p=modelMatrix*vec4(position,1.);
    #endif
    w=p.xy;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: LIT + `uniform sampler2D m;varying vec2 u,w;varying vec4 vC;void main(){vec4 c=texture2D(m,u);if(c.a<.02)discard;float g=clamp((c.r-.08)/.30,0.,1.);vec3 ink=vC.rgb*(.76+.42*g)*vC.a;gl_FragColor=vec4(lit(ink,w),c.a);}`
  });
  const pileMesh = new T3.InstancedMesh(pileGeo, pileMat, PILE_MAX);
  pileMesh.frustumCulled = false; pileMesh.renderOrder = 28; pileMesh.count = 0; S.add(pileMesh);
  const pileObj = new T3.Object3D();
  const pileItems = Array.from({ length: PILE_MAX }, () => ({ st: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, w: 1, h: 1, ty: 0, bnc: 0, ta: 0, slideT: 0, main: 0 }));
  const pileLive = [];
  let pileSpawned = 0, pileLanded = 0, pileExtra = PILE_MAIN, heapBatch = 0, pourAcc = 0, pileAttrDirty = false;
  const AW = AJ.atlas[0], AH = AJ.atlas[1], AC = AJ.cell, AG = AJ.glyphs;
  const writePileMat = (idx, it) => {
    pileObj.position.set(it.x, it.y, 0);
    pileObj.rotation.set(0, 0, it.a);
    pileObj.scale.set(it.w, it.h, 1);
    pileObj.updateMatrix();
    pileMesh.setMatrixAt(idx, pileObj.matrix);
  };
  const setPileGlyph = (idx, gi, shade) => {
    const g = AG[gi % AG.length];
    const px0 = g.c * AC + g.ox, py0 = g.r * AC + g.oy;
    const u0 = px0 / AW, u1 = (px0 + g.pw) / AW, v1 = 1 - py0 / AH, v0 = 1 - (py0 + g.ph) / AH;
    aUvArr[idx * 4] = u0; aUvArr[idx * 4 + 1] = v0; aUvArr[idx * 4 + 2] = u1 - u0; aUvArr[idx * 4 + 3] = v1 - v0;
    const cr = r();
    // 大多数黑墨，少数朱砂红、群青蓝
    const col = cr < .11 ? [.66, .17, .13] : cr < .19 ? [.15, .28, .56] : [.14, .11, .08];
    aColArr[idx * 4] = col[0]; aColArr[idx * 4 + 1] = col[1]; aColArr[idx * 4 + 2] = col[2]; aColArr[idx * 4 + 3] = shade;
    pileAttrDirty = true;
    return g;
  };
  const spawnPile = (idx, isMain, sx, sy, opt = {}) => {
    const it = pileItems[idx];
    const gi = Math.floor(r() * AG.length);
    const frac = isMain ? idx / Math.max(1, PILE_MAIN - 1) : .92;
    const layer = isMain ? Math.pow(frac, .84) : .96;
    const shade = lerp(.58, 1.03, layer) * (.94 + r() * .12);
    const g = setPileGlyph(idx, gi, shade);
    const sc = (isMain ? (.84 + r() * .34) : (.78 + r() * .26)) * 1.6;
    it.w = g.w * sc; it.h = g.h * sc;
    // 水平落点：按层收拢到山顶，黄金序列打散避免堆出空洞
    let tx, ty;
    if (opt.slide) {
      const dir = opt.dir || (sx < HX ? -1 : 1);
      it.x = sx; it.y = sy;
      it.vx = dir * (90 + r() * 140);
      it.vy = 110 + r() * 120;
      it.a = (r() - .5) * .9; it.va = -dir * (3 + r() * 5);
      it.ty = gn0(cl(sx + dir * 240, HX - HR - 120, HX + HR + 120)) + it.h * .28;
      it.ta = (r() - .5) * .6;
      it.st = 3; it.bnc = 0; it.slideT = 0; it.main = 0;
    } else {
      const uMax = isMain ? cl(1.0 - Math.pow(layer, .62) * .88, .12, .97) : (.35 + r() * .55);
      const q = isMain ? (((idx * .6180339887) % 1) * 2 - 1) * .78 + (r() * 2 - 1) * .22 : (r() * 2 - 1);
      tx = HX + cl(q, -1, 1) * uMax * HR;
      const bg = gn0(tx), maxH = hillAt(tx);
      const lh = isMain ? lerp(Math.min(maxH, it.h * .22), maxH, cl(layer * (0.88 + r() * .20), 0, 1)) : maxH * (.7 + r() * .3);
      ty = bg + lh - it.h * .16 + (r() - .5) * 26;
      const T = isMain ? (.56 + r() * .42) : (.65 + r() * .35);
      const G = 2500;
      it.x = sx + (r() - .5) * 32; it.y = sy + (r() - .5) * 36;
      it.vx = (tx - it.x) / T;
      it.vy = (ty - it.y) / T + .5 * G * T + (isMain ? (r() - .35) * 140 : 120);
      it.a = (r() - .5) * 2.4; it.va = (r() - .5) * 9.5;
      it.ty = ty;
      const slope = (hillAt(tx + 20) - hillAt(tx - 20)) / 40;
      it.ta = Math.atan(slope) + (r() - .5) * .55;
      it.st = 1; it.bnc = 0; it.slideT = 0; it.main = isMain ? 1 : 0;
    }
    if (idx >= pileMesh.count) pileMesh.count = idx + 1;
    writePileMat(idx, it);
    if (!pileLive.includes(idx)) pileLive.push(idx);
    pileMesh.instanceMatrix.needsUpdate = true;
  };
  const stepPile = dt => {
    if (!pileLive.length && !pileAttrDirty) return;
    let moved = false;
    for (let k = pileLive.length - 1; k >= 0; k--) {
      const idx = pileLive[k], it = pileItems[idx];
      if (it.st !== 1 && it.st !== 3) { pileLive.splice(k, 1); continue; }
      moved = true;
      const G = it.st === 3 ? 2100 : 2500;
      it.vy -= G * dt;
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.a += it.va * dt;
      if (it.st === 1) {
        if (it.vy < 0 && it.y <= it.ty) {
          it.y = it.ty;
          if (!it.bnc) {
            it.bnc = 1;
            it.vy = 135 + r() * 135;
            it.vx *= .22;
            it.va *= .32;
            if (r() < .42) bit(it.x, it.y - it.h * .25, (r() - .5) * 150, 30 + r() * 90, 9 + r() * 12, .55 + r() * .35, [.78, .73, .59], { g: 380, d: 1.4 });
          } else {
            it.st = 2; it.vx = 0; it.vy = 0; it.va = 0; it.a = it.ta;
            pileLive.splice(k, 1);
            if (it.main) {
              pileLanded++;
              W.heapN = pileLanded;
              const prog = cl(pileLanded / PILE_MAIN);
              const bNow = Math.floor(prog * 10);
              if (bNow > heapBatch) { heapBatch = bNow; ev('heap', +(bNow / 10).toFixed(2)); }
            }
          }
        }
      } else {
        // 脚边滑落的小字母：顺山坡滚到脚下弹一小下停住
        it.slideT += dt;
        const gSurf = gn(it.x) + it.h * .20;
        if (it.vy < 0 && it.y <= gSurf) {
          it.y = gSurf;
          if (!it.bnc && it.slideT < .8) {
            it.bnc = 1; it.vy = 95 + r() * 70; it.vx *= .62;
            bit(it.x, it.y - 10, -it.vx * .4, 40 + r() * 60, 7 + r() * 8, .45, [.78, .73, .59], { g: 360, d: 1.5 });
          } else {
            it.st = 2; it.vx = 0; it.vy = 0; it.va = 0;
            pileLive.splice(k, 1);
          }
        }
      }
      writePileMat(idx, it);
    }
    if (moved) pileMesh.instanceMatrix.needsUpdate = true;
    if (pileAttrDirty) { aUvAttr.needsUpdate = aColAttr.needsUpdate = true; pileAttrDirty = false; }
  };

  // —— 它要吃的字，一口一口排好：先是这一行，再把口子啃圆
  const TY_ = 917, BL = []; for (let x = 11026; x > 9900; x -= 66) BL.push([x + (r() - .5) * 14, TY_ + (r() - .5) * 46, 62 + r() * 13]); const NA = BL.length; for (const [x, y] of [[10420, 905], [10385, 1000], [10375, 800], [10265, 1040], [10255, 905], [10250, 765], [10120, 1030], [10110, 895], [10120, 770], [10020, 965], [10015, 840], [10330, 720], [10180, 705]]) BL.push([x + (r() - .5) * 16, y + (r() - .5) * 16, 104 + r() * 16]); const NBt = BL.length, HO = { x: 10235, y: 900, rx: 330, ry: 240 };
  const W = { S, C, me: ME, sn: SN, U: { t, lp, H }, evs: [], h: () => 0, near: 99, alive: 0, blows: 0, tb: -9, clock: 0, scare: 0, done: 0, out: 0, nb: 0, NA, NBt, zoom: 0, falls: 0, inp: { x: 0, j: 0, b: 0 }, lx: 0, ly: 0, act: 0, hold: 0, up: 0, jam: 0, onHeap: 0, spits: 0, heapN: 0 }, V = { x: 880, y: 330, w: 560, k: 0 };
  const ev = (n, a) => W.evs.push([n, a]);
  const wake = F => { if (F.on) return 0; F.on = 1; F.t = 0; F.gh.visible = true; W.alive++; return 1; };
  W.blow = () => { if (ME.blow > .3 || W.out) return 0; ME.blow = .62; W.blows++; W.tb = W.clock; ev('blow', W.blows); const hx = ME.x + ME.f * 300, hy = ME.y + 345; for (let i = 0; i < 7; i++) { const d = i < 2; bit(hx + ME.f * i * 14, hy + i * 6, ME.f * (260 + r() * 330), 120 + r() * 330, 26 + r() * 9, 1.5 + r() * .7, [.09, .07, .05], { a: d ? .78 : (r() - .5) * .3, va: (r() - .5) * 1.2, g: -90, d: 1.1, sx: i % 3 === 1 ? 1.7 : 1 }); }
    for (const F of ALL) if (Math.abs(F.x - ME.x) < 1500) { if (wake(F)) ev('wake', F.n); else if (F.on) F.jolt = .5; } if (SN.on && !W.nohide && !W.jam && SN.act !== 'chew' && SN.act !== 'jam' && SN.act !== 'pour' && SN.act !== 'stuck' && Math.abs(SN.x - ME.x) < 2100) { if (SN.hid <= 0) ev('hide'); SN.hid = 3.4; SN.ch = 0; if (SN.act === 'eye') { SN.act = ''; SN.at = 0; } W.scares = (W.scares || 0) + 1; } return 1; };
  W.snail = () => { if (SN.on) return; SN.on = 1; SN.x = END + 380; SN.i = 0; SN.drpT = 0; SN.drpN = 0; W.scare = .001; ev('snail'); for (const F of [jl, jr]) { wake(F); F.md = 2; F.t = 0; F.x = Math.max(300, V.x - V.w * .5 - (F === jl ? 260 : 640)); F.f = F === jl ? 1 : -1; F.go = 1; } };
  const chomp = () => { if (SN.i >= NBt) return 0; const b = BL[SN.i]; bites[SN.i].set(b[0], b[1], b[2]); SN.i++; W.nb = SN.i; SN.ch = .34; ev('crunch', SN.i); for (let i = 0; i < (b[2] > 95 ? 12 : 7); i++) bit(b[0] + (r() - .5) * 90, b[1] + (r() - .5) * 60, (r() - .5) * 260, 40 + r() * 190, 9 + r() * 15, 1.1 + r() * .6, i % 3 ? [.84, .78, .62] : [.12, .09, .06], { g: 900, d: .4 }); return 1; };
  W.snap = () => { if (!SN.on || W.jam > 0 || SN.act) return; SN.hid = 0; SN.ext = 1; SN.wait = 1; chomp(); }; W.ready = () => SN.i >= NA + 8 || W.jam >= 1;
  // —— 各位的动作
  const gal = (F, dt, v, amp = 1) => { F.k += (Math.min(1, Math.abs(v) / 300) * amp - F.k) * Math.min(1, dt * 9); F.ph += dt * (5 + Math.abs(v) * .011); };
  const quad = (F, a = .5, b = .5, hd = .12) => { const q = Math.floor(F.ph * 2.2) / 2.2, s = Math.sin(q), c = Math.sin(q + .9), k = F.k; F.pose(a * s * k * F.sg, -b * c * k * F.sg, .3 * Math.sin(q * 1.3) * k, hd * Math.sin(q + 1.7) * k); F.rot = .055 * c * k; F.hop = 40 * Math.max(0, s) * k; }; for (const F of ALL) F.sg = 1; jr.sg = -1;
  const step = dt => {
    const c12 = Math.floor(t.value * 12) / 12;
    // 白狗：醒了就认了主人
    { const F = hound; if (F.on) { F.t += dt; const tx = ME.x - ME.f * (SN.on ? 330 : 270), d = tx - F.x; let v = F.t < .5 ? 0 : cl(d * 3.4, -820, 820); if (Math.abs(d) < 26) v = 0; F.v = lerp(F.v || 0, v, Math.min(1, dt * 7)); F.x += F.v * dt; if (Math.abs(F.v) > 40) F.f = Math.sign(F.v); else if (Math.abs(d) < 60) F.f = ME.f; const g = gy(F.x), a = gy(F.x + Math.sign(F.v) * 90); if (F.vy === undefined) F.vy = 0; if (F.air) { F.vy -= 3300 * dt; F.y += F.vy * dt; if (F.vy < 0 && g !== null && F.y <= g) { F.y = g; F.air = 0; F.vy = 0; } else if (F.y < -520) { F.y = 1300; F.vy = -500; F.x = ME.safe - 120; } } else if (g === null || a === null && Math.abs(F.v) > 200) { F.air = 1; F.vy = g === null ? 0 : 1420; } else F.y = g; gal(F, dt, F.v); quad(F, .55, .6, .14); if (F.air) F.hop = 0; if (Math.abs(F.v) < 40 && !F.air) { F.pose(.42, -.5, .5 * Math.sin(c12 * 15), .22 + .06 * Math.sin(c12 * 9)); F.rot = .10; F.hop = -16; } } F.put(); }
    // 鹿：一听见号就没命地跑
    { const F = stag; if (F.on && F.mesh.visible) { F.t += dt; F.v = lerp(F.v || 0, F.t < .35 ? 0 : 1050, Math.min(1, dt * 4)); F.x += F.v * dt; F.y = lerp(F.y, gn(F.x), Math.min(1, dt * 9)); gal(F, dt, F.v); quad(F, .5, .55, .05); F.hop *= 2.4; if (F.x > V.x + V.w * .5 + 900) F.mesh.visible = F.gh.visible && false; } F.put(); }
    // 两位骑士：先是你来我往；见了蜗牛，掉头就跑
    for (const F of [jl, jr]) { const o = F === jl ? jr : jl; if (F.on && F.mesh.visible) { F.t += dt; if (F.md !== 2) { const v = F.t < .4 ? 0 : 640 * F.dirn; F.v = lerp(F.v || 0, v, Math.min(1, dt * 5)); F.x += F.v * dt; const mid = OFF[1] + 860; if (F === jl && !F.hit && Math.abs(F.x - o.x) < 420 && F.dirn > 0 === F.x < o.x) { F.hit = 1; ev('clash'); for (let i = 0; i < 10; i++) bit((F.x + o.x) / 2, F.y + 380, (r() - .5) * 900, 100 + r() * 520, 7 + r() * 12, .7 + r() * .5, [.93, .74, .30], { g: 1100 }); F.jolt = o.jolt = .4; } if (F.dirn > 0 ? F.x > mid + 700 : F.x < mid - 560) { F.dirn *= -1; F.hit = 0; F.runs = (F.runs || 0) + 1; ev('turn'); } } else { const T = F.t - (F === jl ? 0 : .25), stop = SN.x - (F === jl ? 830 : 1180); if (F.go === 1) { F.v = lerp(F.v || 0, 1150, Math.min(1, dt * 5)); F.dirn = 1; if (F.x > stop || F.t > 5.5) { F.go = 2; F.t2 = 0; ev('whoa'); } } else if (F.go === 2) { F.v = lerp(F.v, 0, Math.min(1, dt * 11)); F.t2 += dt; if (F.t2 > .95) { F.go = 3; F.dirn = -1; ev('flee'); } } else { F.v = lerp(F.v, -1500, Math.min(1, dt * 5)); if (F.x < V.x - V.w * .5 - 700) F.mesh.visible = false; } F.x += F.v * dt; }
        F.f = F.dirn * (F === jl ? 1 : -1); F.y = lerp(F.y, gn(F.x), Math.min(1, dt * 10)); gal(F, dt, F.v); quad(F, .5, .5, .05); if (F.go === 2) { F.rot = .34 * Math.sin(Math.min(PI, F.t2 / .95 * PI)) * (F === jl ? 1 : -1); F.hop = 30; } } F.put(); F.ln.visible = F.mesh.visible; const jt = F.jolt > 0 ? .25 * Math.sin(F.jolt * 30) * F.jolt : 0; F.ln.position.set(F.x + F.f * F.la[0], F.y + F.hop + F.la[1], 0); F.ln.scale.set(F.dirn < 0 || !F.dirn && F === jr ? -1 : 1, 1, 1); F.ln.rotation.z = (F.la[2] + jt + (F.go >= 2 ? .5 : 0) + F.rot * .6) * F.ln.scale.x; }
    // 肩上扛猴的、狐狸号手、独角兽和狮鹫
    for (const F of ALL) if (F.jolt > 0) F.jolt -= dt;
    { if (m1.on !== m2.on) { wake(m1); wake(m2); } if (m1.on) { const s = Math.sin(c12 * 7), p = Math.sin(c12 * 3.1); m1.pose(.5 * s, .10 * p); m2.pose(-.5 * Math.sin(c12 * 7 + 1), .10 * p); m1.x = m1.x0 + 46 + 40 * p; m2.x = m2.x0 - 70 + 40 * p; m1.hop = m2.hop = 8 * Math.abs(s); } m1.put(); m2.put(); }
    { const F = fox; if (F.on) { const a = F.jolt > 0 || (F.t = (F.t || 0) + dt) < 1.6 && F.t > .7 ? 1 : 0; if (a && !F.pl) { F.pl = 1; ev('fox'); } if (!a) F.pl = 0; F.pose(.10 * Math.sin(c12 * 5) - a * .22, .3 * Math.sin(c12 * 6), .25 * Math.sin(c12 * 4)); F.rot = .03 * Math.sin(c12 * 3); } F.put(); }
    { if (uni.on !== grif.on) { wake(uni); wake(grif); } if (uni.on) { uni.t += dt; const a = Math.sin(uni.t * 3.2), l = Math.max(0, a); uni.pose(.35 * a, -.22 * a, .4 * Math.sin(c12 * 6), -.16 * l); uni.x = uni.x0 - 30 + 62 * l; uni.hop = 18 * l; uni.rot = .05 * l; grif.pose(.42 * Math.sin(c12 * 8), .25 * Math.sin(c12 * 4), .20 * l); grif.x = grif.x0 + 34 * l; grif.hop = 12 * l; if (a > .97 && !uni.cl) { uni.cl = 1; if (Math.abs(uni.x - ME.x) < 1600) ev('tick'); } if (a < 0) uni.cl = 0; } uni.put(); grif.put(); }
  };

  // —— 他名字里的一个字母：正着是 W，倒过来是 M（on：0 无 / 1 地上 / 2 举在头顶 / 3 被吃 / 4 蜗牛叼着嚼 / 5 撑在上下颚之间）
  const LT = { on: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, t: 0, wt: 0, c: 0, n: 0, h: 0, up: 0, fl: 0, f0: 0, f1: 0, ft: 0, flip: 0, spit: 0 }; { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.lineJoin = 'miter'; g.miterLimit = 3;
    const st = (x0, y0, x1, y1, w0, w1, b) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; g.moveTo(x0 + nx * w0, y0 + ny * w0); g.quadraticCurveTo((x0 + x1) / 2 + nx * (w1 + b), (y0 + y1) / 2 + ny * (w1 + b), x1 + nx * w0 * .55, y1 + ny * w0 * .55); g.lineTo(x1 - nx * w0 * .55, y1 - ny * w0 * .55); g.quadraticCurveTo((x0 + x1) / 2 - nx * (w1 - b), (y0 + y1) / 2 - ny * (w1 - b), x0 - nx * w0, y0 - ny * w0); g.closePath(); };
    const di = (x, y, a, b) => { g.moveTo(x - a, y); g.quadraticCurveTo(x - a * .2, y - b * .25, x, y - b); g.quadraticCurveTo(x + a * .2, y - b * .25, x + a, y); g.quadraticCurveTo(x + a * .2, y + b * .25, x, y + b); g.quadraticCurveTo(x - a * .2, y + b * .25, x - a, y); g.closePath(); };
    const P = () => { g.beginPath(); st(-176, -168, -92, 176, 26, 40, 6); st(-84, 176, 0, -150, 17, 12, -5); st(0, -168, 92, 176, 26, 40, 6); st(100, 176, 182, -168, 17, 12, -5); di(-178, -172, 62, 22); di(2, -166, 46, 18); di(184, -172, 58, 22); di(-90, 184, 30, 40); di(94, 184, 30, 40); };
    P(); g.lineWidth = 22; g.strokeStyle = 'rgb(38,26,16)'; g.stroke(); g.fillStyle = 'rgb(38,26,16)'; g.fill('nonzero'); P(); g.fillStyle = 'rgb(214,170,78)'; g.fill('nonzero'); g.lineWidth = 3; g.strokeStyle = 'rgb(120,78,28)'; g.stroke(); g.fillStyle = 'rgb(170,44,30)'; for (const [x, y] of [[-134, 4], [46, 4]]) { g.beginPath(); di(x, y, 13, 58); g.fill(); } g.fillStyle = 'rgb(34,66,130)'; for (const [x, y] of [[-134, 4], [46, 4]]) for (const d of [-84, 84]) { g.beginPath(); g.arc(x + d * .24, y + d, 7, 0, 7); g.fill(); }
    const x = new T3.CanvasTexture(c); x.colorSpace = T3.NoColorSpace; x.anisotropy = 4; TX.push(x); const m = figM(); m.uniforms.m = { value: x }; LT.m = new T3.Mesh(new T3.PlaneGeometry(262, 262), m); LT.sh = new T3.Mesh(new T3.PlaneGeometry(262, 262), figM()); LT.sh.material.uniforms.m = m.uniforms.m; LT.sh.material.uniforms.mu.value = .22; for (const q of [LT.m, LT.sh]) { q.frustumCulled = false; q.visible = false; S.add(q); } LT.sh.renderOrder = 45; LT.m.renderOrder = 46; }
  W.LT = LT;
  const ltUpNow = () => (LT.on === 5 ? 1 : LT.on === 2 ? (LT.fl >= .5 ? 1 : 0) : 0);
  W.flip = () => {
    if (LT.on !== 2 || W.out) return 0;
    LT.f0 = LT.fl; LT.f1 = LT.up ? 0 : 1; LT.up = LT.f1; LT.ft = 0; LT.flip = 1;
    for (let i = 0; i < 6; i++) bit(LT.x + (r() - .5) * 140, LT.y + (r() - .5) * 100, (r() - .5) * 160, 70 + r() * 140, 7 + r() * 7, .5 + r() * .3, [.96, .82, .44], { g: 320, d: 1.2 });
    return 1;
  };
  W.drop = n => {
    if (LT.on === 1 || LT.on === 2 || LT.on === 4 || LT.on === 5 || W.jam > 0 || !SN.on) return;
    let x = cl(lerp(SN.hx || (SN.x - 200), ME.x, .5), SN.x - 860, SN.x - 430), k = 0;
    while (gy(x) === null && k++ < 12) x += (k & 1 ? 1 : -1) * k * 50;
    const T = .85;
    Object.assign(LT, { on: 1, x: (SN.hx || SN.x - 200) - 30, y: (SN.hy || SN.y + 420) - 10, a: PI + .35, va: -4.2, t: 0, wt: n ? 4.5 : 4.0, c: 0, n: 0, tx: x, up: 0, fl: 0, f0: 0, f1: 0, ft: 0, flip: 0, spit: 0 });
    LT.vx = (x - LT.x) / T; LT.vy = (gn(x) + 112 - LT.y) / T + 1200 * T;
    SN.drpN++; SN.drpT = 0;
    ev('drop', n);
    for (let i = 0; i < 9; i++) bit(LT.x, LT.y, (r() - .5) * 420, 80 + r() * 330, 10 + r() * 14, .9 + r() * .6, [.86, .68, .32], { g: 700, d: .5 });
  };
  const letter = dt => {
    const L = LT, M = L.m;
    M.visible = L.on === 1 || L.on === 2 || L.on === 4 || L.on === 5;
    L.sh.visible = L.on === 1;
    W.hold = L.on === 2 ? 1 : 0;
    if (!M.visible) { W.up = 0; return; }
    L.t += dt;
    let sx = 1, sy = 1;
    if (L.on === 1) {
      const g = gn(L.x) + 112;
      const maxBnc = L.spit ? 2 : 3; // 被吐出来的弹一下就稳稳停住
      if (L.n < maxBnc) {
        L.vy -= 2400 * dt; L.x += L.vx * dt; L.y += L.vy * dt; L.a += L.va * dt;
        if (L.y < g && L.vy < 0) {
          L.y = g; L.n++;
          ev('ting', L.n);
          L.vy *= L.spit ? -.28 : -.34; L.vx *= .22; L.va *= -.4;
          if (L.n >= maxBnc) { L.a0 = 0; L.a = 0; }
        }
      } else {
        L.y = g + 5 * Math.sin(L.t * 3);
        L.a += ((L.a0 || 0) + .06 * Math.sin(L.t * 2.3) - L.a) * Math.min(1, dt * 9);
        if (r() < dt * 7) bit(L.x + (r() - .5) * 230, L.y + (r() - .5) * 200, (r() - .5) * 40, 60 + r() * 90, 6 + r() * 9, .8 + r() * .5, [.95, .80, .44]);
      }
      sy = -1; // 地上待捡默认倒着（M）
      L.sh.position.set(L.x + 16, L.y - 18, 0); L.sh.rotation.z = L.a; L.sh.scale.set(1, -1, 1);
      if (L.t > .35 && Math.abs(ME.x - L.x) < 165 && Math.abs(ME.y + 170 - L.y) < 270 && !W.out && !W.jam) {
        L.on = 2; L.t = 0; L.a = 0; L.fx = L.x; L.fy = L.y; L.up = 0; L.fl = 0; L.f0 = 0; L.f1 = 0; L.ft = 0; L.flip = 0; L.spit = 0;
        W.hold = 1; ev('caught');
        for (let i = 0; i < 16; i++) { const a = r() * 7; bit(L.x, L.y, Math.cos(a) * 330, Math.sin(a) * 330 + 160, 10 + r() * 15, 1 + r() * .6, [.95, .78, .40], { g: 420, d: 1 }); }
      }
      M.material.uniforms.op.value = 1;
    } else if (L.on === 2) {
      // 举在头顶：不再自己转来转去，起始倒着（M），左键绕横轴翻面 0.35s 带回弹
      let bounce = 0, hop = 0;
      if (L.flip) {
        L.ft += dt;
        const p = cl(L.ft / .35);
        L.fl = lerp(L.f0, L.f1, ez(p));
        hop = 26 * Math.sin(p * PI);
        if (p > .5) bounce = .15 * Math.sin((p - .5) * 2 * PI) * (1 - p) * 2;
        if (p >= 1) { L.fl = L.f1; L.flip = 0; }
      }
      const K = ME.k, e = ez(L.t / .45);
      const hx = ME.x - ME.f * 128 * K, hy = ME.y + (342 + 10 * Math.sin(L.t * 2.4)) * K + hop;
      L.x = lerp(L.fx, hx, e); L.y = lerp(L.fy, hy, e) + 110 * Math.sin(PI * Math.min(1, L.t / .45));
      L.a = .035 * Math.sin(L.t * 2.1);
      const fc = -Math.cos(L.fl * PI); // fl=0 -> -1(M), fl=1 -> +1(W)
      const sySign = fc >= 0 ? 1 : -1;
      sx = K * (1 + bounce * .35);
      sy = K * sySign * Math.max(.04, Math.abs(fc)) * (1 + bounce);
      M.material.uniforms.op.value = ML.uniforms.op.value;
    } else if (L.on === 4) {
      // 被蜗牛叼在嘴里嚼（倒着 M，随上下颚开合微微被挤压晃动）
      const ux = Math.sin(SN.ha), uy = Math.cos(SN.ha);
      const sq = 1 - .14 * Math.abs(Math.sin(SN.at / .9 * PI * 2));
      L.x = SN.mx - uy * 68; L.y = SN.my + ux * 68;
      L.a = SN.ma + .12 * Math.sin(SN.at * 22);
      sx = .88; sy = -.88 * sq;
      M.material.uniforms.op.value = 1;
    } else if (L.on === 5) {
      // 竖着卡死在蜗牛上下颚之间（正着 W）
      const ux = Math.sin(SN.ha), uy = Math.cos(SN.ha);
      const jv = SN.act === 'jam' ? (1 - cl(SN.at / .5)) * 10 * Math.sin(SN.at * 70) : 0;
      L.x = SN.mx - uy * 82 + jv * .4; L.y = SN.my + ux * 82 + jv * .6;
      L.a = SN.ma;
      sx = .96; sy = .96;
      M.material.uniforms.op.value = 1;
    }
    W.up = ltUpNow();
    M.position.set(L.x, L.y, 0); M.rotation.z = L.a; M.scale.set(sx, sy, 1);
  };

  const nP = neckG.attributes.position, fP = footG.attributes.position;
  const snail = dt => {
    const s = SN, vis = !!s.on;
    for (const m of [shell.mesh, tail.mesh, neck, foot, shade, slime]) m.visible = vis;
    if (!vis) { mouthBack.visible = jawTop.visible = jawBot.visible = false; return; }
    s.hid -= dt;
    if (W.jam > 0 || s.act === 'chew' || s.act === 'jam' || s.act === 'pour' || s.act === 'stuck') s.hid = 0;
    s.ext += ((s.hid > 0 ? 0 : 1) - s.ext) * Math.min(1, dt * (s.hid > 0 ? 11 : 2.6));
    s.sq += -s.sq * Math.min(1, dt * 7);
    s.tm += dt;
    if (s.ch > 0) s.ch -= dt;
    if (s.burpKick > 0) s.burpKick = Math.max(0, s.burpKick - dt * 2.6);

    // 金字母早掉落（开始啃就掉第一个）+ 没字母时每 6 秒再掉一个（最多同时一个）
    if (!W.jam && !W.out && s.i >= 2 && s.act === '') {
      if (s.drpN === 0 && LT.on === 0) { if (!W.nodrop) W.drop(0); }
      else if (LT.on === 0 || LT.on === 3) {
        s.drpT += dt;
        if (s.drpT >= 6 && s.hid <= 0) W.drop(s.drpN);
      } else s.drpT = 0;
    }

    // 触发盯着字母：手里有字母且离蜗牛 900 以内
    if (!s.act && !W.jam && !W.out && s.hid <= 0 && s.ext > .75 && LT.on === 2 && Math.abs(ME.x - s.x) <= 900) {
      s.act = 'eye'; s.at = 0;
    }

    let jawTarget = 0, v = 0, ty = null, eyeStiff = 0, eyeFocus = 0, shakeX = 0, shakeY = 0;
    const ext = s.ext;

    if (s.act === 'eye') {
      s.at += dt;
      if (LT.on !== 2 || W.out || Math.abs(ME.x - s.x) > 1180) {
        s.act = ''; s.at = 0;
      } else {
        const p = cl(s.at / 1.2);
        eyeFocus = ez(p);
        // 蜗牛缓慢朝小人靠一点以便够着，最后 0.25s 微微后蓄力，到 1.2s 一口扑咬
        const wantX = cl(LT.x + 360, OFF[3] + 620, END - 220);
        v = cl((wantX - s.x) * 1.1, -135, 135);
        const pullback = p > .78 ? Math.sin((p - .78) / .22 * PI) * 58 : 0;
        const reach = ez(cl(p / .85));
        ty = [lerp(s.x - 210, LT.x + 110 + pullback, reach), lerp(s.y + 720, LT.y + 30 + pullback * .45, reach)];
        jawTarget = .12 + .34 * ez(p);
        if (s.at >= 1.2) {
          // 咬下来瞬间：以翻面进度过半为准
          if (LT.fl >= .5) {
            // 正着（W）：卡死在上下颚之间，撑到最大，脖子后仰，眼柄直竖，全身抖 0.5s
            LT.on = 5; LT.t = 0; LT.flip = 0; LT.fl = 1; LT.up = 1; W.hold = 0; W.up = 1; W.jam = .5;
            s.act = 'jam'; s.at = 0; s.jaw = 1.32; s.sq = -.65;
            s.jamX = cl(Math.max(s.x, HX + 500), HX + 480, END - 280);
            ev('jam');
            for (let i = 0; i < 12; i++) bit(LT.x + (r() - .5) * 110, LT.y + (r() - .5) * 110, (r() - .5) * 380, 80 + r() * 260, 8 + r() * 11, .7 + r() * .4, [.96, .80, .40], { g: 750, d: .6 });
          } else {
            // 倒着（M）：叼走嚼两下（0.9s）再吐出来
            LT.on = 4; LT.t = 0; LT.flip = 0; LT.fl = 0; LT.up = 0; W.hold = 0; W.up = 0;
            s.act = 'chew'; s.at = 0; s.chewHit = 0;
          }
        }
      }
    } else if (s.act === 'chew') {
      s.at += dt;
      const p = cl(s.at / .9);
      const ch = Math.sin(p * PI * 2);
      jawTarget = .16 + .52 * Math.abs(ch);
      ty = [s.x - 230, s.y + 760 + 26 * ch];
      if ((s.chewHit === 0 && s.at >= .24) || (s.chewHit === 1 && s.at >= .66)) {
        s.chewHit++;
        for (let i = 0; i < 7; i++) bit(s.mx - 60 + (r() - .5) * 60, s.my + (r() - .5) * 40, -140 + (r() - .5) * 240, 40 + r() * 190, 7 + r() * 9, .75 + r() * .45, [.93, .76, .34], { g: 850, d: .4 });
      }
      if (s.at >= .9) {
        // “呸”地斜着吐出来，落在小人身后 500 左右，弹一下停住；小人后退半步
        const away = ME.x <= s.x ? -1 : 1;
        let landX = cl(ME.x + away * 500, OFF[3] + 280, END - 320);
        let tries = 0;
        while (gy0(landX) === null && tries++ < 14) landX += (tries & 1 ? 1 : -1) * tries * 45;
        const T = .68;
        Object.assign(LT, { on: 1, x: s.mx - 70, y: s.my, a: 0, va: away * 5.2, t: 0, wt: 99, c: 0, n: 1, tx: landX, up: 0, fl: 0, f0: 0, f1: 0, ft: 0, flip: 0, spit: 1 });
        LT.vx = (landX - LT.x) / T;
        LT.vy = (gn(landX) + 112 - LT.y) / T + 1200 * T;
        ME.vx = away * 1050; ME.sq = .58;
        W.spits++;
        ev('spit', W.spits);
        for (let i = 0; i < 12; i++) bit(s.mx - 75, s.my, away * (260 + r() * 440), 70 + r() * 240, 8 + r() * 10, .7 + r() * .4, i % 3 ? [.93, .76, .34] : [.88, .85, .74], { g: 760, d: .5 });
        s.act = 'spit'; s.at = 0; s.jaw = .92;
      }
    } else if (s.act === 'spit') {
      s.at += dt;
      jawTarget = .75 * Math.max(0, 1 - s.at / .35);
      ty = [s.x - 270 + 60 * cl(s.at / .35), s.y + 700];
      if (s.at >= .38) { s.act = ''; s.at = 0; }
    } else if (s.act === 'jam') {
      s.at += dt;
      const p = cl(s.at / .5);
      eyeStiff = 1;
      // 夸张定格 + 向后一仰 + 全身剧烈抖 0.5s
      v = cl((s.jamX - s.x) * 3.8, -420, 420);
      jawTarget = 1.18 + .16 * Math.exp(-s.at * 9);
      const vib = (1 - p * .65) * 16;
      shakeX = Math.sin(s.at * 74) * vib;
      shakeY = Math.cos(s.at * 61) * vib * .85;
      ty = [s.x - 105 + shakeX, s.y + 920 + shakeY];
      if (s.at >= .5) {
        s.act = 'pour'; s.at = 0; pourAcc = 0;
        ev('pour');
      }
    } else if (s.act === 'pour') {
      s.at += dt;
      eyeStiff = 1;
      v = cl((s.jamX - s.x) * 2.2, -220, 220);
      jawTarget = 1.16 + .05 * Math.sin(s.at * 18);
      // 略前倾朝向洞底喷字，嘴一直被 W 撑死
      const gag = Math.sin(s.at * 11) * 16;
      ty = [s.x - 235 + gag * .5, s.y + 820 + gag];
      // 4.5 秒内喷出 260 个真哥特体字母
      const rate = PILE_MAIN / 4.4;
      pourAcc += dt * rate;
      while (pourAcc >= 1 && pileSpawned < PILE_MAIN) {
        pourAcc -= 1;
        const ux0 = Math.sin(s.ha), uy0 = Math.cos(s.ha);
        spawnPile(pileSpawned, true, s.mx - uy0 * 96, s.my + ux0 * 96);
        pileSpawned++;
      }
      // 随着文字倾泻，小山实时长高，并且若洞尚未啃穿则同步掏空书页成发光大洞
      const targetH = cl(pileLanded / PILE_MAIN);
      pileH += (targetH - pileH) * Math.min(1, dt * 6);
      const wantBite = Math.min(NBt, Math.floor(lerp(s.i, Math.max(s.i, NA + 9), cl(s.at / 3.6))));
      while (s.i < wantBite) { const b = BL[s.i]; bites[s.i].set(b[0], b[1], b[2]); s.i++; W.nb = s.i; }
      if (pileSpawned >= PILE_MAIN && (pileLanded >= PILE_MAIN || s.at > 6.5)) {
        // 确保剩余极少飞行字收尾后完成
        pileH = 1;
        while (s.i < NA + 9 && s.i < NBt) { const b = BL[s.i]; bites[s.i].set(b[0], b[1], b[2]); s.i++; W.nb = s.i; }
        if (heapBatch < 10) { heapBatch = 10; ev('heap', 1); }
        W.jam = 1;
        s.act = 'stuck'; s.at = 0; s.burp = 3.6 + r() * 3.5;
      }
    } else if (s.act === 'stuck') {
      s.at += dt;
      eyeStiff = 1;
      v = 0;
      pileH = 1;
      jawTarget = 1.15 + .07 * s.burpKick;
      ty = [s.x - 195 + s.burpKick * 28, s.y + 835 + s.burpKick * 42 + 8 * Math.sin(s.tm * 1.4)];
      // 偶尔打个嗝再掉出一两个字
      s.burp -= dt;
      if (s.burp <= 0 && !W.out) {
        s.burp = 4.2 + r() * 4.5;
        s.burpKick = 1; s.sq = .45;
        const cnt = r() < .45 ? 2 : 1;
        const ux0 = Math.sin(s.ha), uy0 = Math.cos(s.ha);
        for (let k = 0; k < cnt; k++) {
          const slot = PILE_MAIN + ((pileExtra++ - PILE_MAIN) % (PILE_MAX - PILE_MAIN));
          spawnPile(slot, false, s.mx - uy0 * 96, s.my + ux0 * 96);
        }
      }
    } else {
      // 正常状态：爬行、啃正文、缩壳或吃未吐出的落地字母
      const LQ = LT.on === 1 && !LT.spit && LT.t > LT.wt && LT.n > 1 ? LT : null;
      const may = !LQ && s.i < Math.min(s.lim, NBt);
      const b = LQ ? [LQ.x, LQ.y + 46, 0] : may || s.aim && s.i < NBt ? BL[s.i] : null;
      const tx = LQ ? LQ.x + 236 : b ? b[0] + (s.i >= NA ? 330 : 250) : s.i ? BL[s.i - 1][0] + 270 : 11290;
      const dx = tx - s.x, far = Math.abs(dx) > 520;
      v = s.hid > 0 ? 0 : cl(dx * 1.4, far ? -230 : -150, 150);
      const near = !!(b && Math.abs(dx) < 260);
      ty = near ? [b[0] + 26, b[1] - 40 + (s.ch > 0 ? 12 * Math.sin(s.ch * 40) : 0)] : [s.x - 210 + 40 * Math.sin(s.tm * 1.1), s.y + 220 + 92 * ext + 560 + 26 * Math.sin(s.tm * .7)];
      jawTarget = s.ch > 0 ? .32 * Math.abs(Math.sin(s.ch * 22)) : 0;
      s.wait = (s.wait || 0) - dt;
      if (may && near && s.hid <= 0 && ext > .82 && Math.hypot(s.hx - ty[0], s.hy - ty[1]) < 46 && s.wait <= 0) { if (chomp()) s.wait = s.gap * (.82 + r() * .36); }
      if (LQ && near && s.hid <= 0 && ext > .82 && Math.hypot(s.hx - ty[0], s.hy - ty[1]) < 70) { if ((LQ.c += dt) > .3) { LT.on = 3; s.ch = .6; ev('ate'); for (let i = 0; i < 14; i++) bit(LT.x + (r() - .5) * 160, LT.y + (r() - .5) * 120, (r() - .5) * 380, 60 + r() * 260, 9 + r() * 14, 1 + r() * .7, i % 4 ? [.86, .68, .32] : [.12, .09, .06], { g: 900, d: .4 }); } }
    }

    s.x += v * dt;
    s.y = lerp(s.y, gn0(Math.min(s.x, OFF[3] + 2560)), Math.min(1, dt * 4));
    s.wob += Math.abs(v) * dt * .05;
    const cy = s.y + 220 + 92 * ext - s.sq * 26; s.cy = cy;
    const px = s.x - 8, py = cy + 236;
    if (!ty) ty = [s.x - 210, cy + 560];
    const followK = Math.min(1, dt * (s.act === 'jam' ? 14 : s.act ? 7.5 : 5.5 * s.rate));
    s.hx += (ty[0] - s.hx) * followK; s.hy += (ty[1] - s.hy) * followK;
    if (Math.hypot(s.hx - s.x, s.hy - cy) > 1500) { s.hx = s.x - 160; s.hy = cy + 420; }
    s.jaw += (jawTarget - s.jaw) * Math.min(1, dt * (s.act === 'jam' ? 22 : 14));

    const hx = lerp(px + 10, s.hx, ext), hy = lerp(py - 150, s.hy, ext), L = Math.hypot(hx - px, hy - py) || 1, lean = Math.atan2(hx - px, hy - py);
    const haBias = s.act === 'jam' ? .36 : s.act === 'pour' ? -.14 : s.act === 'stuck' ? .14 : s.act === 'eye' ? -.22 * eyeFocus : 0;
    const ha = lean * .55 + haBias + (eyeStiff ? .02 * Math.sin(s.tm * 42) * (s.act === 'jam' ? 2.5 : .5) : .10 * Math.sin(s.tm * 1.7)) + (s.ch > 0 ? .10 * Math.sin(s.ch * 36) : 0);
    s.ha = ha;
    const ux = Math.sin(ha), uy = Math.cos(ha), x1 = px - 30, y1 = py + L * .42, x2 = hx - ux * L * .34, y2 = hy - uy * L * .34, wd = SC * cl(Math.sqrt(367 / L), .78, 1.08), q12 = Math.floor(s.tm * 14) / 14;
    // 记录嘴部世界坐标与朝向
    s.mx = hx - uy * 52 + ux * 16; s.my = hy + ux * 52 + uy * 16; s.ma = -ha;

    for (let j = 0, vtx = 0; j <= NY; j++) {
      const Y = nkA.py + j / NY * nkA.h / nkA.k, u = cl((1112 - Y) / 512), a = 1 - u;
      const X0 = a * a * a * px + 3 * a * a * u * x1 + 3 * a * u * u * x2 + u * u * u * hx;
      const Y0 = a * a * a * py + 3 * a * a * u * y1 + 3 * a * u * u * y2 + u * u * u * hy;
      const dX = 3 * a * a * (x1 - px) + 6 * a * u * (x2 - x1) + 3 * u * u * (hx - x2);
      const dY = 3 * a * a * (y1 - py) + 6 * a * u * (y2 - y1) + 3 * u * u * (hy - y2);
      const dl = Math.hypot(dX, dY) || 1, nx = dY / dl, ny = -dX / dl, c0 = cX(Y);
      for (let i = 0; i <= NX; i++, vtx++) {
        const X = nkA.px + i / NX * nkA.w / nkA.k;
        if (Y >= 600) {
          const o = (X - c0) * wd * (1 + .05 * Math.sin(u * 16 - s.wob * 9));
          nP.setXYZ(vtx, X0 + nx * o + shakeX * u, Y0 + ny * o + shakeY * u, 0);
        } else {
          const h = (600 - Y) * SC, sd = X < 276 ? -1 : 1, e = lerp(.12, 1, ext);
          let ox = (X - 276) * wd, x, y;
          if (eyeStiff > 0 && Y < 525) {
            // 被 W 撑住嘴：两根眼柄直挺挺向上竖起并略微外八发抖
            const kEye = cl((525 - Y) / 360);
            const jitter = (s.act === 'jam' ? 14 * (1 - cl(s.at / .5)) : 2.5) * Math.sin(s.tm * 70 + sd * 2);
            const wx = hx + (ox * .88 + sd * 36 * kEye + jitter * kEye) * lerp(.7, 1, ext);
            const wy = hy + h * e * (1 + .20 * kEye) + Math.abs(shakeY) * .4;
            nP.setXYZ(vtx, wx, wy, 0);
          } else {
            const aimTilt = eyeFocus > 0 && Y < 525 ? -.34 * eyeFocus * cl(h / 260) : 0;
            const sw = (.10 * Math.sin(q12 * 2.1 + sd) + (s.ch > 0 ? .10 : 0) * sd) * cl(h / 300) + aimTilt;
            // 张嘴时头部左侧微微撑宽
            const jawSpread = s.jaw > .05 && X < 270 && Y > 500 ? s.jaw * 24 * cl((Y - 500) / 100) : 0;
            x = (ox - jawSpread + h * sw) * lerp(.7, 1, ext);
            y = h * e * (1 + .08 * eyeFocus);
            nP.setXYZ(vtx, hx + uy * x + ux * y + shakeX, hy - ux * x + uy * y + shakeY, 0);
          }
        }
      }
    }
    nP.needsUpdate = true;

    // 同步手绘风上下颚与口腔张开状态
    const jv = s.jaw * ext;
    const showJaw = vis && jv > .04;
    mouthBack.visible = jawTop.visible = jawBot.visible = showJaw;
    if (showJaw) {
      const msc = cl(jv, .15, 1.32);
      mouthBack.position.set(s.mx, s.my, 0); mouthBack.rotation.z = s.ma; mouthBack.scale.set(.78 + .25 * cl(jv), .30 + .82 * msc, 1);
      jawTop.position.set(s.mx, s.my, 0); jawTop.rotation.z = s.ma - .56 * jv; jawTop.scale.set(.92, .92, 1);
      jawBot.position.set(s.mx, s.my, 0); jawBot.rotation.z = s.ma + .52 * jv; jawBot.scale.set(.92, .92, 1);
    }

    for (let j = 0, v2 = 0; j <= 3; j++) for (let i = 0; i <= 16; i++, v2++) { const u = i / 16, w0 = lerp(-300, 390, u), h = 92 * Math.pow(Math.min(1, u * 5.5 + .02), .5) * Math.pow(1 - u * .93, .62) * lerp(.35, 1, ext); fP.setXYZ(v2, s.x + w0 * lerp(.62, 1, ext) + 5 * Math.sin(u * 15 + s.wob * 14), gn0(Math.min(s.x + w0, OFF[3] + 2560)) * .5 + s.y * .5 - 8 + h * (1 - j / 3) + (j < 3 ? 5 * Math.sin(u * 17 + s.wob * 15) * ext : 0), 0); } fP.needsUpdate = true;
    shell.x = s.x; shell.y = cy; shell.s = SC; shell.mesh.position.set(s.x + shakeX * .45, cy + shakeY * .35, 0); shell.mesh.scale.set(SC * (1 + s.sq * .05), SC * (1 - s.sq * .07), 1); shell.mesh.rotation.z = .02 * Math.sin(s.wob * 7) - .03 * (1 - ext) + shakeX * .003; tail.mesh.position.set(s.x - 90 * (1 - ext), cy - 46 * ext * .4, 0); tail.mesh.scale.set(SC, SC, 1); tail.mesh.rotation.z = .02 * Math.sin(s.wob * 7 + 1); shade.position.set(s.x + 150, s.y + 95, 0); shade.scale.set(880, 330, 1); slime.material.uniforms.x0.value = s.x - 60; slime.material.uniforms.x1.value = END + 200;
  };

  const top = x => { const d = (x - SN.x) / 246; return SN.on && (SN.ext < .55 || ME.ride) && Math.abs(d) < .90 ? SN.cy + 266 * Math.sqrt(1 - d * d) * (1 - SN.sq * .07) - 6 : null; };
  const man = dt => {
    const m = ME, I = W.inp, lock = W.out > 0; let ax = lock ? 0 : I.x; m.vx += (ax * 560 - m.vx) * Math.min(1, dt * (m.g ? 13 : 7)); if (ax) m.f = Math.sign(ax); m.x = cl(m.x + m.vx * dt, 90, END - 90); W.act += Math.abs(m.vx) * dt; m.blow -= dt; m.sq += -m.sq * Math.min(1, dt * 9); m.co = m.g ? .12 : (m.co || 0) - dt; if (I.j && !lock) { m.jb = .14; I.j = 0; } m.jb = (m.jb || 0) - dt;
    if (m.jb > 0 && m.co > 0) { m.vy = 1860; m.g = 0; m.ride = 0; m.co = 0; m.jb = 0; ev('jump'); }
    if (!m.g) { const y0 = m.y; m.vy -= 3300 * dt * (lock ? 0 : 1); m.y += m.vy * dt; const g = gy(m.x), h = top(m.x); if (m.vy <= 0) { if (h !== null && y0 >= h - 34 && m.y <= h) { m.y = h; m.g = 1; m.vy = 0; m.ride = 1; SN.sq = 1; m.sq = 1; ev('shell'); } else if (g !== null && y0 >= g - 26 && m.y <= g) { m.y = g; m.sq = Math.min(1, -m.vy / 1500); m.g = 1; m.vy = 0; m.ride = 0; ev('land', m.sq); } else if (m.y < -540) { m.y = 1290; m.vy = -420; m.x = cl(m.safe, 200, END - 300); m.vx = 0; W.falls++; ev('fall', W.falls); } } }
    else if (m.ride) { m.x = cl(m.x + SN.x - (m.sx || SN.x), 90, END - 90); const h = top(m.x); if (h === null) { m.g = 0; m.ride = 0; } else m.y = h; }
    else { const g = gy(m.x); if (g === null) { m.g = 0; m.vy = 0; } else { m.y = g; if (gy(m.x - 130) !== null && gy(m.x + 130) !== null) m.safe = m.x; } } m.sx = SN.x;
    const bg0 = gy0(m.x);
    const onH = m.g && !m.ride && pileH > .5 && bg0 !== null && Math.abs(m.x - HX) < HR - 35 && (m.y - bg0) > 16;
    W.onHeap = onH ? 1 : 0;
    const sp = Math.abs(m.vx); if (m.g && sp > 60) { m.ph += sp * dt / 112 * PI; const n = Math.floor(m.ph / PI); if (n !== m.st) { m.st = n; ev('step', m.f); if (onH) { const cnt = r() < .45 ? 2 : 1; for (let k = 0; k < cnt; k++) { const slot = PILE_MAIN + ((pileExtra++ - PILE_MAIN) % (PILE_MAX - PILE_MAIN)); spawnPile(slot, false, m.x - m.f * 18 + (r() - .5) * 28, m.y + 12, { slide: 1, dir: m.x <= HX ? -1 : 1 }); } } } } else if (m.g) m.ph += (Math.round(m.ph / PI) * PI - m.ph) * Math.min(1, dt * 10);
    const q = Math.floor(m.ph * 3.2) / 3.2, sw = m.g ? Math.sin(q) * Math.min(1, sp / 260) : .85, bl = m.blow > 0 ? Math.sin(cl(m.blow / .62) * PI) : 0, bob = m.g ? Math.abs(Math.cos(q)) * 11 * Math.min(1, sp / 260) : 0, sy = 1 - m.sq * .10, K = m.k; WB.pose(.20 * bl - (m.g ? 0 : .06), .05 * Math.sin(q)); WB.mesh.position.set(m.x, m.y + bob - 4, 0); WB.mesh.scale.set(m.f * K * (1 + .05 * bl), K * sy, 1); WB.mesh.rotation.z = m.f * (.07 * bl + (m.g ? 0 : m.vy * .00004) - sp * .00006);
    for (let i = 0; i < 2; i++) { const L = LG[i].mesh, a = i ? -.58 - .60 * sw : .62 + .60 * sw; L.position.set(m.x + m.f * (i ? 26 : -20) * K, m.y + (bob + 84) * K * sy - 4, 0); L.scale.set(m.f * K, K * sy, 1); L.rotation.z = m.f * a; }
  };
  const cam = dt => { const m = ME, both = SN.on && (W.scare < 7 || SN.act === 'eye' || SN.act === 'chew' || SN.act === 'jam' || SN.act === 'pour'); V.k = Math.min(1, V.k + dt / 4.2); const e = ez(V.k), wT = lerp(560, SN.on ? 2720 : 2080, e), w = Math.min(wT, 1690 * (V.as || 1.78)); V.w += (w - V.w) * Math.min(1, dt * (V.k < 1 ? 20 : 1.3)); V.w = Math.min(V.w, 1690 * (V.as || 1.78)); const tx = W.out ? HO.x : both ? lerp(m.x, Math.min(SN.x, END - 200), .52) : m.x + m.f * 230, ty = W.out ? HO.y : lerp(m.y + 230, 150 + m.y * .42 + (SN.on ? 330 : 190), e); V.x += (tx - V.x) * Math.min(1, dt * (both ? 1.5 : 2.3)); V.y += (ty - V.y) * Math.min(1, dt * 2.6);
    if (W.out) V.w += (420 - V.w) * Math.min(1, dt * 2.6 * ez(W.out)); const hw = V.w / 2, hh = hw / (V.as || 1.78); V.x = cl(V.x, hw + 4, END - hw - 4); V.y = cl(V.y, -446 + hh, 1246 - hh); C.left = -hw; C.right = hw; C.top = hh; C.bottom = -hh; C.position.set(V.x, V.y, 5); C.updateProjectionMatrix(); H.cc.value.set(V.x, V.y); lp.value.x += (V.x + W.lx * 1300 + 260 * Math.sin(t.value * .23) - lp.value.x) * Math.min(1, dt * 3.2); lp.value.y += (V.y + 260 + W.ly * 800 - lp.value.y) * Math.min(1, dt * 3.2); };
  const flit = dt => { let d_ = 0; for (let i = 0; i < NP; i++) { const b = bits[i], o = i * 12, c = i * 16; if (b.l > 0) { d_ = 1; b.l -= dt; b.vx *= 1 - Math.min(.9, dt * b.d); b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const h = b.s * .5, cs = Math.cos(b.a) * h, sn = Math.sin(b.a) * h, A = Math.min(1, b.l / b.L * 2.4), x = b.sx; for (let q = 0; q < 4; q++) { const X = (q & 1 ? 1 : -1) * x, Y = q & 2 ? 1 : -1; bP[o + q * 3] = b.x + X * cs - Y * sn; bP[o + q * 3 + 1] = b.y + X * sn + Y * cs; const e = c + q * 4; bC[e] = b.c[0]; bC[e + 1] = b.c[1]; bC[e + 2] = b.c[2]; bC[e + 3] = A; } } else if (bC[c + 3]) { d_ = 1; for (let q = 0; q < 4; q++) bC[c + q * 4 + 3] = 0; } } if (d_) bG.attributes.position.needsUpdate = bG.attributes.c.needsUpdate = true; };
  W.tick = (dt, cm) => { dt = Math.min(dt, .05); W.evs.length = 0; W.clock += dt; t.value += dt; if (cm) V.as = cm.aspect || V.as; if (W.inp.b) { W.inp.b = 0; if (LT.on === 2) W.flip(); else W.blow(); } if (W.scare) W.scare += dt; man(dt); step(dt); snail(dt); letter(dt); stepPile(dt); flit(dt); cam(dt); const dp = cl((SN.i - NA) / 9); H.deep.value += (dp - H.deep.value) * Math.min(1, dt * 1.6); H.gl.value += ((W.ready() ? 1 : dp * .4) - H.gl.value) * Math.min(1, dt * 1.4);
    if (!W.out && W.ready() && ME.y > 545) { const x = (ME.x - HO.x) / HO.rx, y = (ME.y + 215 - HO.y) / HO.ry; if (x * x + y * y < 1) { W.out = .001; ev('through'); } } if (W.out) { W.out += dt; const k = ez(W.out / 1.25); ME.g = 0; ME.vx = 0; ME.vy = 0; ME.x += (HO.x - ME.x) * Math.min(1, dt * 4); ME.y += (HO.y - 215 * ME.k - ME.y) * Math.min(1, dt * 4.4); ME.k = lerp(1, .16, k); FM2(1 - ez((W.out - .85) / .4)); if (W.out > 1.5) W.done = 1; } };
  const ML = FM.clone(); ML.uniforms.m = FM.uniforms.m; ML.uniforms.t = t; ML.uniforms.lp = lp; ML.uniforms.op = { value: 1 }; ML.uniforms.mu = { value: 0 }; WB.mesh.material = LG[0].mesh.material = LG[1].mesh.material = ML; const FM2 = v => { ML.uniforms.op.value = v; };
  W.enter = () => {
    Object.assign(ME, { x: 880, y: 10, vx: 0, vy: 0, f: 1, g: 1, ph: 0, st: 0, safe: 880, ride: 0, blow: 0, k: 1, sq: 0, co: 0, jb: 0 });
    Object.assign(SN, { on: 0, x: 1e5, y: -80, ext: 1, hid: 0, i: 0, lim: 0, rate: 1, ch: 0, gap: .75, aim: 0, hx: 0, hy: 0, ha: 0, wait: 0, sq: 0, wob: 0, tm: 0, act: '', at: 0, jaw: 0, drpT: 0, drpN: 0, burp: 0, burpKick: 0, chewHit: 0, mx: 0, my: 0, ma: 0, jamX: 0 });
    for (const b of bites) b.set(0, 0, 0);
    for (const F of ALL) { Object.assign(F, { x: F.x0, y: F.y0, f: 1, on: 0, k: 0, ph: 0, rot: 0, hop: 0, v: 0, vy: 0, air: 0, t: 0, t2: 0, md: 0, go: 0, hit: 0, jolt: 0, runs: 0, pl: 0, cl: 0, dirn: F === jr ? -1 : 1 }); F.mesh.visible = true; F.gh.visible = false; F.pose(0, 0, 0, 0); F.put(); }
    Object.assign(W, { alive: 0, blows: 0, scares: 0, tb: -9, scare: 0, done: 0, out: 0, nb: 0, falls: 0, act: 0, lx: 0, ly: 0, clock: 0, nohide: 0, hold: 0, up: 0, jam: 0, onHeap: 0, spits: 0, heapN: 0 });
    W.evs.length = 0;
    Object.assign(LT, { on: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, t: 0, wt: 0, c: 0, n: 0, up: 0, fl: 0, f0: 0, f1: 0, ft: 0, flip: 0, spit: 0 });
    LT.m.visible = LT.sh.visible = false; LT.m.material.uniforms.op.value = 1;
    mouthBack.visible = jawTop.visible = jawBot.visible = false;
    pileH = 0; pileSpawned = 0; pileLanded = 0; pileExtra = PILE_MAIN; heapBatch = 0; pourAcc = 0; pileLive.length = 0; pileAttrDirty = false;
    pileObj.position.set(0, -1e5, 0); pileObj.scale.set(0, 0, 0); pileObj.rotation.set(0, 0, 0); pileObj.updateMatrix();
    for (let i = 0; i < PILE_MAX; i++) { pileItems[i].st = 0; pileMesh.setMatrixAt(i, pileObj.matrix); }
    pileMesh.count = 0; pileMesh.instanceMatrix.needsUpdate = true;
    W.inp.x = W.inp.j = W.inp.b = 0;
    Object.assign(V, { x: 960, y: 260, w: 560, k: 0 });
    H.deep.value = H.gl.value = 0; FM2(1); for (const b of bits) b.l = 0; W.tick(1e-4);
  };
  W.at = (x, k = 1) => { ME.x = x; ME.y = gn(x); ME.g = 1; V.k = k; V.x = x; for (let i = 0; i < 50; i++) W.tick(.02); };
  W.gy = gy; W.V = V; W.render = c => { if (c && c.aspect && c.aspect !== V.as) { V.as = c.aspect; cam(1e-4); } R.render(S, C); };
  W.warm = () => { const o = [shell.mesh, tail.mesh, neck, foot, shade, slime, LT.m, LT.sh, mouthBack, jawTop, jawBot, pileMesh]; const v = o.map(m => m.visible); const pc = pileMesh.count; if (pc === 0) pileMesh.count = 1; for (const m of o) m.visible = true; R.compile(S, C); o.forEach((m, i) => { m.visible = v[i]; }); pileMesh.count = pc; };
  W.dispose = () => { S.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); for (const x of TX) { x.dispose(); x.image && x.image.close && x.image.close(); } };
  W.enter(); return W;
  } catch (e) { if (S) S.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); for (const x of TX) x.dispose(); for (const b of IMG) b.close && b.close(); throw e; }
};
