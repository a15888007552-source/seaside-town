// 新面壁（wb1–wb17）＋ 归帆杂货 / 旁白的家（gf1–gf25）
// 接口：window.PLAY_gf = K => ({ wall, hall, watch, enterShop, ready, debug })
window.PLAY_gf = K => {
  if (!K || !K.T3 || !K.G || !K.me) return {};
  const { T3, M, C, box, FX, me, run, tween, fade, say, busy, G, X } = K;
  const V3 = T3.Vector3;
  const V2 = T3.Vector2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const $ = s => (typeof document !== 'undefined' ? document.querySelector(s) : null);

  // =========================================================================
  // 0. 42 句录音完备性校验（缺一句就不许上）
  // =========================================================================
  const ALL_WB = Array.from({ length: 18 }, (_, i) => 'wb' + (i + 1));
  const ALL_GF = Array.from({ length: 30 }, (_, i) => 'gf' + (i + 1));
  const ALL_IDS = ALL_WB.concat(ALL_GF);
  const audioComplete = () => {
    const VO = window.VO || {};
    const L = window.LINES || {};
    for (const id of ALL_IDS) {
      if (!VO[id] || !VO[id].s || !L[id]) return false;
    }
    return true;
  };

  // =========================================================================
  // 1. 语音队列：旁白跟着人走。莱特又做了新的事，他说完手上这一句就转过来；人走了，话留在原地
  // =========================================================================
  const st = {
    queue: [],
    speakingId: null,
    lastEndT: 0,
    played: new Set(),
    log: [], // {id, tStart, tEnd, cut}
    activeLog: null,
    wallActive: false,
    shopActive: false,
    hallVend: null,
    wallState: null,
    shopState: null
  };

  const trackVoice = () => {
    const v = X && X.voice ? X.voice() : null;
    const curId = v ? v.id : null;
    if (curId !== st.speakingId) {
      if (st.activeLog && !st.activeLog.tEnd) {
        st.activeLog.tEnd = G.T;
        st.activeLog.actualDur = +(st.activeLog.tEnd - st.activeLog.tStart).toFixed(2);
        const voD = window.VO && window.VO[st.activeLog.id] ? window.VO[st.activeLog.id].d : 0;
        st.activeLog.expectedDur = voD;
        // 判定是否被提前切断（允许 0.45s 尾静音/采样误差）
        if (voD > 0 && st.activeLog.actualDur < voD - 0.55) {
          st.activeLog.cut = true;
        }
        st.lastEndT = G.T;
      }
      st.speakingId = curId;
      if (curId && (curId.startsWith('wb') || curId.startsWith('gf'))) {
        st.activeLog = { id: curId, tStart: G.T, tEnd: 0, cut: false };
        st.log.push(st.activeLog);
      } else {
        st.activeLog = null;
      }
    }
  };

  const LEAST = { gf8: 4.5 }; // 忘关电视那句，好歹让他说完
  // 话说到一半人就没影了：他追到走廊里来埋怨。先挑跟那半句对得上的，再按气头往下排，一句只用一回
  const RUNS = [['gf26', /^gf[89]$/, () => st.played.has('gf8')], ['gf27', /^gf1[01]$/, () => st.played.has('gf8')], ['gf28', /^gf1[89]$/, () => st.played.has('gf18') && st.ran > 0], ['gf29', /^$/, () => true]];
  const pickRun = id => { const o = RUNS.filter(r => !st.played.has(r[0]) && r[2]()), r = o.find(r => r[1].test(id)) || o[0]; st.ran = (st.ran || 0) + 1; return r ? r[0] : null; };
  const inHall = z => () => G.stage === 'hall' && !G.route && Math.abs(me.p.z - z) < 17;

  const enqueueLine = (id, opts = {}) => {
    if (!audioComplete()) return false;
    if (opts.once && st.played.has(id)) return false;
    if (st.speakingId === id || st.queue.some(q => q.id === id)) return false;
    const item = {
      id,
      gap: opts.gap !== undefined ? opts.gap : 0.35,
      priority: opts.priority || 0,
      check: typeof opts.check === 'function' ? opts.check : null,
      now: !!opts.now, hold: !!opts.hold, at: G.T, life: opts.life || 6
    };
    if (opts.now) st.queue = st.queue.filter(q => q.hold); // 新的事来了，还没出口的旧话就不提了
    if (opts.front) st.queue.unshift(item);
    else st.queue.push(item);
    return true;
  };

  const pumpVoiceQueue = () => {
    trackVoice();
    st.queue = st.queue.filter(q => G.T - q.at < q.life); // 等太久的话已经不对景了
    if (!st.queue.length) return;
    if (busy()) { const v = G.voice(); if (v && st.queue[0].now && v.id !== st.queue[0].id && /^(gf|wb)/.test(v.id)) G.breath(LEAST[v.id] || 1.1); return; }
    // 丢弃玩家已经离开对应地点的过期台词，不跨地点补说
    while (st.queue.length && st.queue[0].check && !st.queue[0].check()) {
      st.queue.shift();
    }
    if (!st.queue.length) return;
    if (G.T - st.lastEndT < (st.queue[0].gap || 0.25)) return;
    const next = st.queue.shift();
    if (!next) return;
    if (next.check && !next.check()) return;
    st.played.add(next.id);
    // 强制正常语速，绝不快放
    G.rate = 1;
    if (G.mood) G.mood.rate = 1;
    run(say(next.id, 0.2, false));
  };

  // 等待指定台词说完（不切断当前语音）
  function* speakAndWait(id, gap = 0.35) {
    if (!audioComplete()) return;
    G.rate = 1;
    if (G.mood) G.mood.rate = 1;
    while (busy()) { trackVoice(); yield 0; }
    st.played.add(id);
    yield* say(id, gap, false);
    trackVoice();
  }

  // =========================================================================
  // 2. Web Audio 合成与隔墙电视声（wb17: highpass 320, lowpass 1500, gain .55）
  // =========================================================================
  const sfx = {
    tvBuf: null,
    tvLoading: false,
    tvSrc: null,
    tvHp: null,
    tvLp: null,
    tvGain: null,
    tvStaticSrc: null,
    tvStaticGain: null,
    seaSrc: null,
    seaLp: null,
    seaGain: null,
    seaLfo: null,
    seaPhase: 0
  };

  const getAC = () => {
    const pair = X && typeof X.ac === 'function' ? X.ac() : null;
    return pair && pair[0] && pair[1] ? { ac: pair[0], out: pair[1] } : null;
  };

  const loadTvAudio = async () => {
    if (sfx.tvBuf || sfx.tvLoading) return sfx.tvBuf;
    const VO = window.VO || {};
    const v = VO.wb17;
    const a = getAC();
    if (!v || !v.s || !a) return null;
    sfx.tvLoading = true;
    try {
      const resp = await fetch(v.u || v.s);
      if (!resp.ok) throw new Error('wb17 fetch ' + resp.status);
      const ab = await resp.arrayBuffer();
      sfx.tvBuf = await a.ac.decodeAudioData(ab);
    } catch (e) {
      console.warn('[GF] tv audio load failed:', e);
    } finally {
      sfx.tvLoading = false;
    }
    return sfx.tvBuf;
  };

  // mode: 'wall' (hp 320, lp 1500, vol .55) | 'room' (hp 220, lp 3400, vol .28) | 'off'
  const startTvLoop = async (mode = 'wall', volScale = 1.0) => {
    const a = getAC();
    if (!a) return;
    const buf = await loadTvAudio();
    if (!buf) return;
    stopTvLoop();
    const { ac, out } = a;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = mode === 'wall' ? 320 : 220;

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = mode === 'wall' ? 1500 : 3400;

    const gain = ac.createGain();
    const targetVol = (mode === 'wall' ? 0.55 : 0.28) * volScale;
    gain.gain.setValueAtTime(0.001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(targetVol, ac.currentTime + 0.65);

    src.connect(hp).connect(lp).connect(gain).connect(out);
    src.start(0, Math.random() * Math.max(0.5, buf.duration - 1));

    // 极轻的旧电视电流/显像管底噪
    const nlen = ac.sampleRate * 2;
    const nbuf = ac.createBuffer(1, nlen, ac.sampleRate);
    const ch = nbuf.getChannelData(0);
    for (let i = 0; i < nlen; i++) ch[i] = (Math.random() * 2 - 1) * 0.25;
    const nsrc = ac.createBufferSource();
    nsrc.buffer = nbuf;
    nsrc.loop = true;
    const nbp = ac.createBiquadFilter();
    nbp.type = 'bandpass';
    nbp.frequency.value = mode === 'wall' ? 950 : 1800;
    nbp.Q.value = 1.6;
    const ng = ac.createGain();
    ng.gain.value = mode === 'wall' ? 0.014 * volScale : 0.010 * volScale;
    nsrc.connect(nbp).connect(ng).connect(out);
    nsrc.start();

    sfx.tvSrc = src;
    sfx.tvHp = hp;
    sfx.tvLp = lp;
    sfx.tvGain = gain;
    sfx.tvStaticSrc = nsrc;
    sfx.tvStaticGain = ng;
  };

  const setTvFilter = (vol, lpFreq = 1500, hpFreq = 320) => {
    const a = getAC();
    if (!a || !sfx.tvGain) return;
    const t = a.ac.currentTime;
    sfx.tvGain.gain.setTargetAtTime(Math.max(0, vol), t, 0.12);
    if (sfx.tvLp) sfx.tvLp.frequency.setTargetAtTime(lpFreq, t, 0.12);
    if (sfx.tvHp) sfx.tvHp.frequency.setTargetAtTime(hpFreq, t, 0.12);
    if (sfx.tvStaticGain) sfx.tvStaticGain.gain.setTargetAtTime(Math.max(0, vol * 0.024), t, 0.12);
  };

  const stopTvLoop = () => {
    try { sfx.tvSrc && sfx.tvSrc.stop(); } catch (e) {}
    try { sfx.tvStaticSrc && sfx.tvStaticSrc.stop(); } catch (e) {}
    sfx.tvSrc = sfx.tvHp = sfx.tvLp = sfx.tvGain = sfx.tvStaticSrc = sfx.tvStaticGain = null;
  };

  // 代码合成海浪声（粉红噪声 + 潮汐低通起伏）
  const startSeaLoop = (vol = 0.16) => {
    const a = getAC();
    if (!a) return;
    if (sfx.seaSrc) { setSeaVol(vol); return; }
    const { ac, out } = a;
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08;
      b6 = w * 0.115926;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 540;
    lp.Q.value = 0.65;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.8);
    src.connect(lp).connect(gain).connect(out);
    src.start();
    sfx.seaSrc = src;
    sfx.seaLp = lp;
    sfx.seaGain = gain;
    sfx.seaBaseVol = vol;
  };

  const setSeaVol = (vol, lpBase = 520) => {
    const a = getAC();
    if (!a || !sfx.seaGain) return;
    sfx.seaBaseVol = vol;
    sfx.seaLpBase = lpBase;
    sfx.seaGain.gain.setTargetAtTime(Math.max(0, vol), a.ac.currentTime, 0.2);
  };

  const tickSea = dt => {
    if (!sfx.seaGain || !sfx.seaLp) return;
    const a = getAC();
    if (!a) return;
    sfx.seaPhase += dt * 0.68;
    const swell = 0.5 + 0.5 * Math.sin(sfx.seaPhase);
    const wave2 = 0.5 + 0.5 * Math.sin(sfx.seaPhase * 1.63 + 1.1);
    const k = 0.65 + 0.55 * (swell * 0.72 + wave2 * 0.28);
    const base = sfx.seaBaseVol || 0;
    const lpB = sfx.seaLpBase || 520;
    sfx.seaGain.gain.setTargetAtTime(base * k, a.ac.currentTime, 0.18);
    sfx.seaLp.frequency.setTargetAtTime(lpB * (0.72 + 0.68 * swell), a.ac.currentTime, 0.22);
  };

  const stopSeaLoop = () => {
    try { sfx.seaSrc && sfx.seaSrc.stop(); } catch (e) {}
    sfx.seaSrc = sfx.seaLp = sfx.seaGain = null;
  };

  // 短音效集合
  const sndKnock = (inside = false) => {
    const a = getAC();
    if (!a) return;
    const n = inside ? 2 : 2;
    for (let i = 0; i < n; i++) {
      const at = i * (inside ? 0.19 : 0.16);
      K.tone(inside ? 128 : 178, 0.08, inside ? 0.26 : 0.34, 'triangle', inside ? 64 : 88, at);
      if (X && X.noise) {
        setTimeout(() => {
          X.noise(inside ? 460 : 880, 0.055, inside ? 0.18 : 0.26, inside ? 'lowpass' : 'bandpass', inside ? 190 : 360);
        }, Math.round(at * 1000));
      }
    }
  };

  const sndDrag = (heavy = false) => {
    if (X && X.noise) {
      X.noise(heavy ? 185 : 320, heavy ? 0.75 : 0.42, heavy ? 0.32 : 0.20, 'lowpass', heavy ? 85 : 150);
    }
    K.tone(heavy ? 76 : 115, heavy ? 0.55 : 0.25, heavy ? 0.16 : 0.10, 'sawtooth', heavy ? 52 : 82);
  };

  const sndButton = (angry = 0) => {
    K.tone(1120 - angry * 220, 0.045, 0.14, 'square', 680);
    if (X && X.noise) X.noise(2600, 0.03, 0.11, 'highpass');
    if (angry > 0.35) {
      K.tone(92 + angry * 48, 0.18, 0.12 * angry, 'sawtooth', 62, 0.03);
    }
  };

  const sndChime = () => {
    const notes = [1760, 2093, 2349, 2637, 3136];
    for (let i = 0; i < 4; i++) {
      const f = notes[(i + Math.floor(Math.random() * notes.length)) % notes.length];
      K.tone(f, 1.35 + i * 0.22, 0.055, 'sine', f * 0.996, i * 0.085);
      K.tone(f * 2.02, 0.65, 0.018, 'sine', f * 2.0, i * 0.085);
    }
  };

  const sndSlideDoor = () => {
    if (X && X.noise) X.noise(520, 0.58, 0.14, 'bandpass', 240);
    K.tone(160, 0.45, 0.06, 'triangle', 120);
  };

  const sndFreezer = () => {
    if (X && X.noise) X.noise(2400, 0.75, 0.10, 'highpass', 900);
    K.tone(140, 0.14, 0.12, 'sine', 95);
  };

  const sndSwitch = () => {
    K.tone(860, 0.03, 0.16, 'square', 420);
    if (X && X.noise) X.noise(3400, 0.025, 0.14, 'highpass');
  };

  const sndWater = () => {
    K.tone(240, 0.18, 0.09, 'sine', 410);
    K.tone(360, 0.22, 0.07, 'sine', 290, 0.11);
  };

  // =========================================================================
  // 3. 小店两级懒加载器（shop/ — 原始 shop\a2\web_w22 副本）
  //    Stage A：仅载 layout.json + scene.glb + print.webp + outside.webp -> 走廊 Vending
  //    Stage B：快要进小店时再载其余 18 张贴图 + 全景 + 1629 株植被 + 电影级后处理
  // =========================================================================
  const SHOP_BASE = 'shop/';
  const shopAssets = {
    stageA: null,
    stageB: null,
    readyA: false,
    readyB: false,
    layout: null,
    glbBytes: null,
    gltf: null,
    binStart: 0,
    textures: {},
    vendGeos: null,
    // Stage B 完整小店运行时对象
    scene: null,
    world: null,
    rt: null,
    glowScene: null,
    glowTarget: null,
    glowStep: null,
    postScene: null,
    postCamera: null,
    postStep: null,
    hour: { value: 0 },
    uTime: { value: 0 },
    uniforms: null,
    updateLeaves: null,
    lastLeafEye: new V3(1e9, 1e9, 1e9),
    lastW: 0,
    lastH: 0
  };

  const texLoader = new T3.TextureLoader();
  const loadShopTex = async name => {
    if (shopAssets.textures[name]) return shopAssets.textures[name];
    const t = await texLoader.loadAsync(SHOP_BASE + name + (name === 'ink' ? '.svg' : '.webp'));
    t.flipY = false;
    t.colorSpace = T3.NoColorSpace;
    const maxA = G.R && G.R.capabilities ? G.R.capabilities.getMaxAnisotropy() : 4;
    t.anisotropy = Math.min(maxA, 4);
    shopAssets.textures[name] = t;
    return t;
  };

  const parseShopGLBHeader = buf => {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('Bad shop GLB');
    const length = dv.getUint32(12, true);
    const start = 28 + length;
    const g = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, length)));
    return { g, start };
  };

  const makeShopAttrib = (buf, g, start, i) => {
    const a = g.accessors[i];
    const view = g.bufferViews[a.bufferView];
    const Ctor = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
    const size = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
    return new T3.BufferAttribute(
      new Ctor(buf, start + (view.byteOffset || 0) + (a.byteOffset || 0), a.count * size),
      size,
      !!a.normalized
    );
  };

  const buildShopGeo = (buf, g, start, meshIdx) => {
    const m = g.meshes[meshIdx].primitives[0];
    const geo = new T3.BufferGeometry();
    const mapAttr = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', TEXCOORD_1: 'uv1', _EMISSION: 'color' };
    for (const [k, v] of Object.entries(m.attributes)) {
      if (mapAttr[k]) geo.setAttribute(mapAttr[k], makeShopAttrib(buf, g, start, v));
    }
    if (m.indices !== undefined) geo.setIndex(makeShopAttrib(buf, g, start, m.indices));
    geo.computeBoundingSphere();
    geo.userData.keep = true;
    return geo;
  };

  // Stage A：只准备走廊贩卖机（使用小店 scene.glb 里的同一台 Vending）
  const loadStageA = () => {
    if (shopAssets.stageA) return shopAssets.stageA;
    shopAssets.stageA = (async () => {
      const [layout, bytes] = await Promise.all([
        fetch(SHOP_BASE + 'layout.json').then(r => { if (!r.ok) throw Error('layout.json'); return r.json(); }),
        fetch(SHOP_BASE + 'scene.glb').then(r => { if (!r.ok) throw Error('scene.glb'); return r.arrayBuffer(); }),
        loadShopTex('print'),
        loadShopTex('outside')
      ]);
      shopAssets.layout = layout;
      shopAssets.glbBytes = bytes;
      const { g, start } = parseShopGLBHeader(bytes);
      shopAssets.gltf = g;
      shopAssets.binStart = start;

      const vendIdx = g.nodes.findIndex(n => n.name === 'Vending');
      if (vendIdx < 0) throw Error('No Vending in scene.glb');
      const vNode = g.nodes[vendIdx];
      const parts = [];
      for (const ci of vNode.children || []) {
        const cn = g.nodes[ci];
        if (cn.mesh === undefined) continue;
        parts.push({
          name: cn.name,
          kind: (cn.extras && cn.extras.kind) || 'opaque',
          geo: buildShopGeo(bytes, g, start, cn.mesh)
        });
      }
      shopAssets.vendGeos = parts;
      shopAssets.readyA = true;
      return true;
    })().catch(e => {
      console.warn('[GF] Stage A failed:', e);
      shopAssets.stageA = null;
      return false;
    });
    return shopAssets.stageA;
  };

  // 构造走廊用的 Vending 网格（复用小店同一台模型，去除小店右下盆栽鬼影与左肩串灯亮斑，按走廊灯光照亮旧红机身）
  const createCorridorVending = () => {
    if (!shopAssets.readyA || !shopAssets.vendGeos) return null;
    const curve = shopAssets.layout.lighting.curve;
    const printTex = shopAssets.textures.print;
    const root = new T3.Group();
    root.name = 'GF_CorridorVending';
    root.userData.keep = true;

    const lc = (window.CORR && window.CORR.lightCfg) || {};
    const sunDirArr = lc.sunDir || [-0.24, 0.86, 0.45];
    const sunDir = new V3(...sunDirArr).normalize();

    const toneChunk = `
      uniform float stops[12], levels[12];
      vec3 toneCurve(vec3 v){
        vec3 r=vec3(levels[0]);
        for(int i=1;i<12;i++) r+=(levels[i]-levels[i-1])*clamp((v-stops[i-1])/(stops[i]-stops[i-1]),0.,1.);
        float l=dot(r,vec3(.33333333));
        r+=(r-l)*.06+clamp(1.-l/110.,0.,1.)*vec3(-3.,4.,6.);
        return clamp(r/255.,0.,1.);
      }
    `;

    for (const part of shopAssets.vendGeos) {
      let mat;
      if (part.kind === 'glass') {
        mat = new T3.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T3.DoubleSide,
          toneMapped: false,
          uniforms: {
            uSunDir: { value: sunDir }
          },
          vertexShader: `
            varying vec3 vWPos, vWNorm;
            void main(){
              vWPos = (modelMatrix * vec4(position, 1.)).xyz;
              vWNorm = normalize(mat3(modelMatrix) * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
          `,
          fragmentShader: `
            varying vec3 vWPos, vWNorm;
            uniform vec3 uSunDir;
            void main(){
              vec3 V = normalize(cameraPosition - vWPos);
              vec3 N = normalize(vWNorm);
              float fres = pow(1.0 - abs(dot(V, N)), 3.2);
              vec3 H = normalize(V + normalize(uSunDir));
              float spec = pow(max(0.0, dot(N, H)), 48.0) * 0.22;
              // 走廊暖中性淡玻璃反光（不吃室外环境图斑点）
              vec3 col = vec3(0.86, 0.85, 0.82) * (0.28 + fres * 0.55) + vec3(1.0, 0.97, 0.92) * spec;
              gl_FragColor = vec4(col, clamp(0.08 + fres * 0.14 + spec * 0.35, 0.06, 0.26));
            }
          `
        });
      } else {
        const isLight = part.kind === 'light';
        mat = new T3.ShaderMaterial({
          side: T3.DoubleSide,
          toneMapped: false,
          uniforms: {
            lm: { value: printTex },
            uSunDir: { value: sunDir },
            stops: { value: curve[0] },
            levels: { value: curve[1] }
          },
          vertexShader: `
            attribute vec2 uv1;
            ${isLight ? 'attribute vec3 color; varying vec3 vCol;' : ''}
            varying vec2 vUv1;
            varying vec3 vLocP, vWPos;
            void main(){
              vUv1 = uv1;
              vLocP = position;
              vWPos = (modelMatrix * vec4(position, 1.)).xyz;
              ${isLight ? 'vCol = color;' : ''}
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
          `,
          fragmentShader: `
            varying vec2 vUv1;
            varying vec3 vLocP, vWPos;
            ${isLight ? 'varying vec3 vCol;' : ''}
            uniform sampler2D lm;
            uniform vec3 uSunDir;
            ${toneChunk}
            float h21(vec2 p){
              p = fract(p * vec2(123.34, 456.21));
              p += dot(p, p + 45.32);
              return fract(p.x * p.y);
            }
            float vn(vec2 p){
              vec2 i = floor(p), f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y);
            }
            void main(){
              vec3 raw = texture2D(lm, vUv1).rgb;
              vec3 baked = 4. * pow(max(raw, vec3(0.)), vec3(1. / .38));
              ${isLight ? 'vec3 linL = max(baked, vCol * 18.); gl_FragColor = vec4(toneCurve(linL), 1.0); return;' : ''}

              // 实时计算局部与世界几何法线，用于干净走廊受光
              vec3 locN = normalize(cross(dFdx(vLocP), dFdy(vLocP)));
              vec3 wN = normalize(cross(dFdx(vWPos), dFdy(vWPos)));

              // 判断保留小店清晰贴图细节的功能区：
              // 1) 中央玻璃饮料陈列区与按钮排（避开外缘红框与左肩）
              bool inDisplay = (vLocP.x > -0.525 && vLocP.x < 0.525 && vLocP.y > 0.775 && vLocP.y < 1.79 && vLocP.z > -0.26);
              // 2) 顶部「のみもの」灯牌文字区
              bool inHeader = (vLocP.x > -0.24 && vLocP.x < 0.24 && vLocP.y > 1.825 && vLocP.y < 1.925 && vLocP.z > 0.04);
              // 3) 中下部金属投币口、钱槽、底部取物口（避开右下角 x>0.46 盆栽黑影区）
              bool inCoin = (vLocP.x > -0.05 && vLocP.x < 0.44 && vLocP.y > 0.50 && vLocP.y < 0.71 && vLocP.z > 0.01);
              bool inChute = (vLocP.x > -0.49 && vLocP.x < 0.28 && vLocP.y > 0.14 && vLocP.y < 0.45 && vLocP.z > -0.26);
              bool inReturn = (vLocP.x > 0.30 && vLocP.x < 0.48 && vLocP.y > 0.22 && vLocP.y < 0.43 && vLocP.z > 0.01);

              // 走廊暖中性室内光照（匹配 corr.js lightCfg）
              float ndl = max(0.0, dot(wN, normalize(uSunDir)));
              float hemi = 0.58 + 0.42 * clamp(wN.y * 0.5 + 0.5, 0.0, 1.0);
              float sideShade = 0.84 + 0.16 * max(0.0, locN.z);
              float footAo = smoothstep(0.0, 0.22, vLocP.y) * 0.22 + 0.78;
              vec3 corrLight = (vec3(0.95, 0.93, 0.89) * hemi * 0.78 + vec3(1.0, 0.95, 0.88) * ndl * 0.52) * sideShade * footAo;

              if (inDisplay || inHeader || inCoin || inChute || inReturn) {
                // 压制极少数小店左缘串灯过爆亮点，保住暗面细节不被盆栽影吃黑
                vec3 cleanDet = min(baked, vec3(2.85));
                if (inCoin || inChute || inReturn) {
                  cleanDet = max(cleanDet, vec3(0.035, 0.034, 0.032)) * (0.85 + 0.3 * hemi);
                } else {
                  cleanDet = cleanDet * 1.02 + vec3(0.006, 0.005, 0.004);
                }
                gl_FragColor = vec4(toneCurve(cleanDet), 1.0);
                return;
              }

              // 机身旧红漆外壳：完全不吃小店烘焙里的右下角盆栽黑块与左肩亮斑，按走廊光自然着色
              vec2 puv = abs(locN.z) > 0.5 ? vLocP.xy : (abs(locN.x) > 0.5 ? vLocP.zy : vLocP.xz);
              float wear = vn(puv * 6.5) * 0.6 + vn(puv * 22.0) * 0.4;
              float fine = vn(puv * 68.0);
              // 复古旧红（与小店机器干净部位一致的偏砖红漆面）
              vec3 oldRed = mix(vec3(0.42, 0.072, 0.032), vec3(0.56, 0.125, 0.055), wear);
              // 顶部与外缘略微做旧发暖
              oldRed *= (0.92 + 0.14 * fine);
              // 底部黑色金属底座裙边（y < 0.06）
              float isBase = 1.0 - smoothstep(0.045, 0.065, vLocP.y);
              vec3 albedo = mix(oldRed, vec3(0.055, 0.052, 0.050), isBase);
              // 走廊顶灯柔和漆面高光
              vec3 V = normalize(cameraPosition - vWPos);
              vec3 H = normalize(V + normalize(uSunDir));
              float spec = pow(max(0.0, dot(wN, H)), 28.0) * (1.0 - isBase) * 0.14;
              vec3 lit = albedo * corrLight + vec3(1.0, 0.96, 0.90) * spec;
              gl_FragColor = vec4(toneCurve(lit), 1.0);
            }
          `
        });
      }
      const mesh = new T3.Mesh(part.geo, mat);
      mesh.name = part.name;
      mesh.userData.keep = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      root.add(mesh);
    }

    // 「售罄」按钮指示牌 + 回程亮起格位与多出来的一罐
    const overlay = createSoldOutOverlay();
    root.add(overlay.group);
    root.userData.overlay = overlay;
    return root;
  };

  // 创建精细「售罄」按钮与回程「多一罐」视觉件（贴合 Vending 局部坐标）
  const createSoldOutOverlay = () => {
    const group = new T3.Group();
    group.name = 'GF_SoldOutOverlay';

    const makeBtnTex = lit => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 96;
      const g = c.getContext('2d');
      g.fillStyle = lit ? '#f8d27a' : '#5e1a14';
      g.fillRect(0, 0, 256, 96);
      g.strokeStyle = lit ? '#fff5d6' : '#a83428';
      g.lineWidth = 6;
      g.strokeRect(4, 4, 248, 88);
      g.fillStyle = lit ? '#3d2108' : '#ffd8cf';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 44px "Microsoft YaHei", sans-serif';
      g.fillText(lit ? '有货' : '售罄', 128, 38);
      g.font = 'bold 20px Arial, sans-serif';
      g.fillText(lit ? '1 LEFT' : 'SOLD OUT', 128, 76);
      const t = new T3.CanvasTexture(c);
      t.colorSpace = T3.SRGBColorSpace;
      return t;
    };

    const texSold = makeBtnTex(false);
    const texLit = makeBtnTex(true);
    const btnMat = new T3.MeshBasicMaterial({ map: texSold, toneMapped: false });
    const btnMesh = new T3.Mesh(new T3.BoxGeometry(0.086, 0.030, 0.010), btnMat);
    // 紧贴最下排最右椭圆形按钮位
    btnMesh.position.set(0.425, 0.856, 0.068);
    group.add(btnMesh);

    // 亮格内暖光背板（回程后点亮，紧贴玻璃槽内罐体后壁，避免被原模型遮挡）
    const slotGlowMat = new T3.MeshBasicMaterial({
      color: 0xffdf8c,
      transparent: true,
      opacity: 0.92,
      toneMapped: false
    });
    const slotGlow = new T3.Mesh(new T3.PlaneGeometry(0.088, 0.165), slotGlowMat);
    slotGlow.position.set(0.425, 0.995, -0.072);
    slotGlow.visible = false;
    group.add(slotGlow);

    // 回程后多出来的那一罐（标准 330ml 饮料罐真实比例，置于玻璃窗内最下排最右格）
    const canGroup = new T3.Group();
    const canBodyMat = new T3.MeshBasicMaterial({ color: 0xd9422b, toneMapped: false });
    const canTopMat = new T3.MeshBasicMaterial({ color: 0xe6eaef, toneMapped: false });
    const canBandMat = new T3.MeshBasicMaterial({ color: 0xffdf85, toneMapped: false });
    const body = new T3.Mesh(new T3.CylinderGeometry(0.030, 0.030, 0.138, 20), canBodyMat);
    body.position.y = 0.069;
    const band = new T3.Mesh(new T3.CylinderGeometry(0.0308, 0.0308, 0.028, 20), canBandMat);
    band.position.y = 0.082;
    const topCap = new T3.Mesh(new T3.CylinderGeometry(0.027, 0.030, 0.012, 20), canTopMat);
    topCap.position.y = 0.142;
    canGroup.add(body, band, topCap);
    canGroup.position.set(0.425, 0.918, -0.044);
    canGroup.visible = false;
    group.add(canGroup);

    // 隐形按钮交互碰撞盒（让鼠标更容易瞄准贩卖机正面按钮区）
    const hitBox = new T3.Mesh(
      new T3.BoxGeometry(1.18, 1.55, 0.18),
      new T3.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 1.05, 0.05);
    group.add(hitBox);

    const setLit = on => {
      btnMat.map = on ? texLit : texSold;
      btnMat.needsUpdate = true;
      slotGlow.visible = !!on;
      canGroup.visible = !!on;
    };

    const pulseButton = pressK => {
      btnMesh.position.z = 0.068 - 0.008 * pressK;
    };

    return { group, btnMesh, slotGlow, canGroup, hitBox, setLit, pulseButton };
  };

  // Stage B：只在快要进小店时加载剩余全部贴图、植被、天空与电影级后处理
  const loadStageB = () => {
    if (shopAssets.stageB) return shopAssets.stageB;
    shopAssets.stageB = (async () => {
      const okA = await loadStageA();
      if (!okA) throw Error('Stage A required');
      const g = shopAssets.gltf;
      const bytes = shopAssets.glbBytes;
      const start = shopAssets.binStart;
      const layout = shopAssets.layout;
      const R = G.R;

      // 并行拉取剩余所有贴图（对齐 web_w3：含 ink.svg、plaster、basalt、oxide，不重复拉取 print / outside）
      const pageNames = [...new Set(g.images.map(im => im.uri.slice(0, -5)))];
      const texNames = new Set(['leaf', 'horizon', 'inside', 'outside', 'inside_night', 'outside_night', 'surf', 'waterline', 'detail', 'ink', 'plaster', 'basalt', 'oxide']);
      for (const p of pageNames) {
        texNames.add(p);
        texNames.add(p + '_night');
      }
      await Promise.all([...texNames].map(loadShopTex));
      for (const p of pageNames) shopAssets.textures[p].channel = 1;

      const T = shopAssets.textures;
      T.horizon.wrapS = T3.RepeatWrapping;
      T.surf.wrapS = T3.MirroredRepeatWrapping;
      T.waterline.wrapS = T3.MirroredRepeatWrapping;
      T.detail.wrapS = T.detail.wrapT = T3.RepeatWrapping;
      for (const n of ['plaster', 'basalt', 'oxide']) {
        T[n].wrapS = T[n].wrapT = T3.RepeatWrapping;
      }

      const scene = new T3.Scene();
      const world = {};
      const hour = shopAssets.hour;
      const uTime = shopAssets.uTime;
      const uniforms = shopAssets.uniforms = {
        hour,
        ink: { value: T.ink },
        plaster: { value: T.plaster },
        basalt: { value: T.basalt },
        oxide3: { value: T.oxide },
        caster: { value: null },
        sunVP: { value: new T3.Matrix4() },
        portTint: {
          value: [
            'b9886d', 'a59481', '70685a', '151617', '315b57', '795737', '142631', '295350',
            '445a64', '302a29', '80503b', 'cdbfa5', '734433', '977b64', '849ea0', 'ae603e',
            '954931', '362823', '8c943e', '436238', '527567', 'ad3c2b', 'c59e61', 'ceb294',
            '888a82', '484647', '877834', '9d8c76', '8d8d7f', 'aea18e', '767773'
          ].map(c => new T3.Color('#' + c))
        },
        inside_night: { value: T.inside_night },
        outside_night: { value: T.outside_night },
        outside: { value: T.outside },
        inside: { value: T.inside },
        detail: { value: T.detail }
      };

      // 1:1 复刻 shop/a2/web_w3/view.html 材质与光照/夜景/对街/室内解码
      const makeShopMat = (page, kind) => {
        const glass = kind === 'glass', light = kind === 'light', road = page === 'lane';
        const mat = new T3.MeshBasicMaterial({
          lightMap: T[page],
          lightMapIntensity: Math.PI,
          side: T3.DoubleSide,
          transparent: glass,
          opacity: glass ? 0.12 : 1,
          depthWrite: !glass,
          vertexColors: light
        });
        mat.forceSinglePass = true;
        mat.customProgramCacheKey = () => 'gfshop3_' + page + '_' + kind;
        mat.onBeforeCompile = q => {
          Object.assign(q.uniforms, uniforms, { nightPage: { value: T[page + '_night'] } });
          const vars = 'varying vec3 vP; varying vec3 vN; varying vec2 mark3;\n';
          q.vertexShader = vars + q.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nmark3=uv;vP=(modelMatrix*vec4(position,1.)).xyz;vN=mat3(modelMatrix)*normal;'
          );
          q.fragmentShader = vars + 'uniform vec3 portTint[31];uniform mat4 sunVP; uniform sampler2D caster,plaster,basalt,oxide3,ink;uniform sampler2D outside,inside,inside_night,outside_night,nightPage,detail;uniform float hour;\n' +
            q.fragmentShader.replace('#include <color_fragment>', '')
              .replace(
                'lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI',
                '4.*mix(pow(lightMapTexel.rgb,vec3(1./.38)),pow(texture2D(nightPage,vLightMapUv).rgb,vec3(1./.38)),hour)'
              );
          let surf = '';
          if (!glass) {
            surf += `
              vec3 sun3=4.*pow(lightMapTexel.rgb,vec3(1./.38));
              vec3 n3=outgoingLight;
              float l3=dot(sun3,vec3(.33,.5,.17));
              vec3 ambient3=pow(max(sun3,vec3(.00018)),vec3(.66))*vec3(.063,.108,.188)/(1.+l3*1.85);
              outgoingLight+=hour*(ambient3+.34*n3*hour);
            `;
            if (page === 'print' || page === 'shell' || page === 'quay') {
              surf += `
                float d3=length((vP-vec3(.35,2.15,.58))*vec3(.38,1.,1.));
                float v3=length((vP-vec3(3.10,1.37,1.43))*vec3(1.22,.8,1.));
                float face3=smoothstep(-.25,.1,vP.z);
                vec3 warm3=vec3(1.,.37,.095)*.72*exp(-1.26*d3*d3)+vec3(.74,.88,1.)*.26*exp(-1.85*v3*v3);
                outgoingLight+=hour*face3*warm3*(.08+sqrt(sun3));
              `;
            }
            if (road) {
              surf += `
                float grain3=texture2D(detail,vP.xz/4.3).r;
                vec2 s3=(vP.xz-vec2(.22,1.19))*vec2(.36,.46);
                vec2 m3=(vP.xz-vec2(3.17,1.94))*vec2(1.22,.59);
                float bulbs3=exp(-dot(s3,s3))*(.8+.2*sin(14.25*vP.x+grain3*2.));
                float vend3=exp(-dot(m3,m3));
                float scatter3=.36+1.39*grain3*grain3;
                float rim3=.5+.5*abs(normalize(cross(dFdx(vP),dFdy(vP))).y);
                vec3 pool3=vec3(.27,.087,.023)*bulbs3+vec3(.115,.15,.17)*vend3;
                float tail3=exp(-.39*abs(vP.z-2.))*(.12+pow(abs(cos(vP.x*7.3+grain3*4.)),8.));
                pool3+=tail3*(vec3(.097,.037,.008)*exp(-s3.x*s3.x)+vec3(.053,.064,.083)*exp(-m3.x*m3.x));
                outgoingLight+=hour*pool3*scatter3*rim3*(.33+1.5*sqrt(l3));
              `;
            }
          }
          if (!glass && !light && (page === 'room' || page === 'shell')) {
            surf += `
            if(vP.x>-1.98&&vP.x<2.65&&vP.z<-.14&&vP.z>-4.80&&vP.y<3.23){
              vec3 dusk=4.*pow(lightMapTexel.rgb,vec3(1./.38));
              vec3 lamp=4.*pow(texture2D(nightPage,vLightMapUv).rgb,vec3(1./.38));
              float direct=smoothstep(.16,.39,dusk.r);
              float indirect=.16+.84*direct;
              vec3 bounce=mix(lamp*1.26,dusk,indirect);
              vec3 room3=mix(bounce,lamp,hour);
              vec3 norm3=normalize(cross(dFdx(vP),dFdy(vP)));
              vec3 tobulb3=vec3(.12,2.22,-2.83)-vP;
              vec3 tv3=vec3(-1.35,1.97,-1.42)-vP;
              float lamp3=1./(.68+dot(tobulb3,tobulb3));
              float tube3=1./(.41+dot(tv3,tv3));
              float stock3=max(smoothstep(3.97,4.23,-vP.z),smoothstep(1.63,1.89,abs(vP.x-.35))*smoothstep(1.,1.28,-vP.z))*(1.-smoothstep(1.91,2.05,vP.y));
              vec3 half3=normalize(normalize(tobulb3)+normalize(cameraPosition-vP));
              float spec3=pow(max(dot(half3,norm3),0.),32.);
              float shine3=pow(max(dot(normalize(normalize(tv3)+normalize(cameraPosition-vP)),norm3),0.),36.);
              float protect3=1.-direct;
              vec3 spill3=lamp3*vec3(1.6,.92,.38)+tube3*vec3(.14,.58,.92);
              vec3 stockLight3=stock3*vec3(1.85,1.72,1.38);
              float near3=(1.-smoothstep(4.7,10.,length(cameraPosition-vP)))*(1.-smoothstep(-.25,1.57,cameraPosition.z));
              vec3 extra3=(room3*.91+.074*sqrt(room3))*(spill3+stockLight3+vec3(.24,.24,.31));
              extra3+=vec3(.46,.24,.08)*lamp3*spec3+vec3(.055,.12,.2)*tube3*shine3;
              outgoingLight=room3+protect3*extra3*max(near3,hour*.94);
              if(mark3.y>.618&&mark3.y<.9999&&stock3>.12){
                vec3 label3=pow(texture2D(ink,mark3).rgb,vec3(1.84));
                vec3 pack3=(.026+.107*sqrt(lamp3)+.015*tube3)*vec3(1.,.82,.62)*label3;
                outgoingLight=mix(outgoingLight,pack3+.54*outgoingLight,stock3*near3*.93);
              }
            }`;
          }
          if (page === 'far') {
            surf += `
#define QUAY_BAKED 1
vec3 geoN=normalize(cross(dFdx(vP),dFdy(vP)));
vec3 wN=abs(geoN);
vec2 plane=wN.y>max(wN.x,wN.z)?vP.xz:vec2(wN.x>wN.z?vP.z:vP.x,-vP.y);
bool print3=mark3.y<.9999;
int id3=print3?13:int(floor(mark3.x*64.+.5))-1;
vec3 mortar=texture2D(plaster,plane*.237+vec2(.043,.295)).rgb/vec3(.571,.507,.439);
vec3 cement3=texture2D(basalt,plane*.485).rgb/vec3(.484,.426,.372);
vec3 iron3=texture2D(oxide3,plane*.44+vec2(.82,.01)).rgb/vec3(.44,.25,.19);
float rain=texture2D(detail,plane*vec2(.459,.052)).r;
float grain3=texture2D(detail,plane*1.06).r;
float stain=clamp(1.14-1.02*smoothstep(.535,.99,rain)*(.49+.6*grain3),.29,1.05);
vec3 pigment=texture2D(ink,mark3).rgb;
vec3 nc=normalize(vec3(1.,.285,-.399));
vec3 P3=vP+.022*geoN;
vec3 sp=(sunVP*vec4(P3,1.)).xyz*.5+.5;
float vis=0.;
for(int i=-1;i<2;i++) for(int j=-1;j<2;j++){
  vec2 dd=vec2(float(i),float(j))*.89/4096.;
  vis+=smoothstep(-.00009,.00009,texture2D(caster,sp.xy+dd).x+.00018-sp.z)/9.;
}
if(id3>=0){
  bool stone3=id3>=28||id3==1||id3==27;
  bool stucco3=id3==0||id3==14||id3==20||id3==23;
  bool panes=id3==5||id3==6||id3==7;
  bool shore3=id3>=28;
  float dirt=1.-smoothstep(.01,.73,vP.y+.38*rain-.25);
  float shadow3=smoothstep(0.,.31,geoN.y)*.21+.79;
  float cut=1.-.34*(1.-smoothstep(.02,.76,vP.y))*(1.-wN.y);
  vec3 weather=stone3?cement3:(stucco3?mortar:mix(iron3,vec3(1.),.46));
  weather=clamp(weather,vec3(.24),vec3(1.48));
  vec3 patina=mix(vec3(1.),vec3(.46,.57,.51),dirt*.85);
  float flood=-1.199+.093*(rain-.54)+.13*(grain3-.5)+.043*sin(vP.z*4.9+vP.x*2.7);
  float brine=1.-smoothstep(flood-.102,flood+.063,vP.y);
  float salt=1.-smoothstep(.0,.072,abs(vP.y-flood-.059));
  vec3 algae=mix(vec3(1.),vec3(.21,.36,.28),brine);
  vec3 base3=portTint[clamp(id3,0,30)];
  base3*=pow(weather,vec3(panes?.44:1.69))*stain*(.77+.47*grain3);
  if(stucco3)base3*=patina;
  if(id3==25)base3=vec3(.093,.096,.102)*pow(grain3*2.,1.54);
  if(id3==26)base3=vec3(.4,.27,.071)*(.44+grain3);
  if(print3)base3=pow(pigment,vec3(2.18))*(.69+.66*grain3)*stain;
  vec3 fill3=vec3(.186,.249,.32)*shadow3*(.87+.34*geoN.y);
  float sunlit=vis*max(0.,dot(nc,geoN));
  vec3 light3=fill3+vec3(2.05,1.17,.714)*sunlit;
  if(!shore3)light3*=cut;
  vec3 R3=reflect(normalize(vP-cameraPosition),geoN);
  vec3 skyR=texture2D(outside,vec2(.5+atan(R3.x,-R3.z)/6.2831853,.5-asin(clamp(R3.y,-1.,1.))/3.14159265)).rgb;
  vec3 spec3=pow(skyR,vec3(2.5));
  vec3 day3=base3*light3;
  vec3 dark3=base3*vec3(.052,.089,.187)*shadow3;
  if(id3==5)dark3+=vec3(.65,.291,.076)*(.74+.24*sin(42.*plane.x+rain));
  if(panes){
    day3+=spec3*.31;
    dark3+=spec3*vec3(.023,.051,.11);
  }
  if(id3==24)day3+=spec3*.51;
  if(id3==7||id3==6||id3==5)day3*=vec3(.66,.88,.9);
  float lampEdge=length(vec2(min(min(abs(vP.x-4.26),abs(vP.x-10.48)),abs(vP.x+3.5)),vP.y-2.53));
  dark3+=base3*vec3(.63,.268,.092)*exp(-lampEdge*1.83)*smoothstep(11.,12.,vP.z);
  vec3 port=mix(day3,dark3,hour);
  #ifdef QUAY_BAKED
  vec3 scanLight=outgoingLight*(.73+.51*grain3)*mix(vec3(1.),weather,.54)*(.39+stain*.61);
  if(print3)scanLight*=pow(pigment/vec3(.73,.695,.62),vec3(2.15));
  if(panes)scanLight+=spec3*mix(.25,.046,hour);
  port=mix(port,scanLight,print3?.62:.76);
  #endif
  if(shore3){
    float sea3=-1.78+.026*sin(vP.x*3.8+vP.z*5.41)+.013*cos(vP.z*7.81-vP.x*9.39);
    if(vP.y<sea3)discard;
    port*=algae;
    port+=vec3(.48,.64,.63)*(1.-smoothstep(.0,.055,vP.y-sea3))*grain3*(1.-.83*hour);
    port+=salt*vec3(.043,.046,.038)*(1.-.83*hour)*grain3;
    port+=brine*spec3*.09*(1.-.7*hour);
    port*=.58+.42*smoothstep(-1.84,-.47,vP.y);
  }
  float haze3=smoothstep(13.,59.,distance(vP,cameraPosition));
  outgoingLight=mix(port,mix(vec3(.248,.361,.454),vec3(.049,.08,.158),hour),.355*haze3);
}
            `;
          }
          if (light) surf += 'outgoingLight=max(outgoingLight,vColor.rgb*24.);';
          if (road) surf += 'float grain=texture2D(detail,vP.xz/4.3).r;outgoingLight*=clamp(.74+grain*.55,.76,1.24);';
          if (glass) {
            surf += 'vec3 ray=reflect(normalize(vP-cameraPosition),normalize(vN)); vec2 st=vec2(.5+atan(ray.x,-ray.z)/6.2831853,.5-asin(clamp(ray.y,-1.,1.))/3.14159265);vec3 r=vP.z<-.4?texture2D(inside,st).rgb:texture2D(outside,st).rgb; vec3 nr=vP.z<-.4?texture2D(inside_night,st).rgb:texture2D(outside_night,st).rgb; outgoingLight=mix(vec3(.012,.032,.038)+pow(r,vec3(2.5))*.86,vec3(.00022,.00042,.0007)+pow(nr,vec3(2.5))*.86,hour);';
          }
          q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', surf + '\n#include <opaque_fragment>');
        };
        return mat;
      };

      const mats = {};
      const buildNode = i => {
        const n = g.nodes[i];
        let o;
        if (n.mesh === undefined) {
          o = new T3.Group();
        } else {
          const m = g.meshes[n.mesh].primitives[0];
          const geo = buildShopGeo(bytes, g, start, n.mesh);
          const { page, kind } = n.extras;
          o = new T3.Mesh(geo, mats[m.material] ?? (mats[m.material] = makeShopMat(page, kind)));
        }
        o.name = n.name;
        world[n.name] = o;
        if (n.translation) o.position.fromArray(n.translation);
        for (const j of n.children || []) o.add(buildNode(j));
        return o;
      };
      for (const id of g.scenes[0].nodes) scene.add(buildNode(id));

      // 一次性烘焙静态太阳深度阴影贴图（对齐 web_w3 portShadow，加载期跑一遍，零帧开销）
      {
        const sView = new T3.OrthographicCamera(-34, 34, 22, -22, 0.1, 155);
        const sTarget = new V3(0, 1.4, 6.25);
        sView.position.copy(sTarget).addScaledVector(new V3(1, 0.285, -0.399).normalize(), 72);
        sView.lookAt(sTarget);
        sView.updateMatrixWorld();
        uniforms.sunVP.value.multiplyMatrices(sView.projectionMatrix, sView.matrixWorldInverse);
        const depth = new T3.DepthTexture(4096, 4096, T3.UnsignedIntType);
        depth.minFilter = depth.magFilter = T3.NearestFilter;
        const shadowRT = new T3.WebGLRenderTarget(4096, 4096, { depthTexture: depth, depthBuffer: true });
        const layer = new T3.Scene();
        const smat = new T3.MeshBasicMaterial({ colorWrite: false, side: T3.DoubleSide });
        for (const nm of ['South', 'Hills', 'Beach']) {
          if (world['far__' + nm]) layer.add(new T3.Mesh(world['far__' + nm].geometry, smat));
        }
        const prevRT = R.getRenderTarget();
        R.setRenderTarget(shadowRT);
        R.render(layer, sView);
        R.setRenderTarget(prevRT);
        uniforms.caster.value = depth;
        shopAssets.shadowRT = shadowRT;
      }

      // 天幕与海面（1:1 复刻 web_w3，加极轻海浪起伏）
      const skyMesh = new T3.Mesh(
        new T3.SphereGeometry(430, 80, 40),
        new T3.ShaderMaterial({
          side: T3.BackSide,
          depthWrite: false,
          uniforms: { hour, uTime, nearSea: { value: T.surf }, sky: { value: T.horizon }, coast: { value: T.waterline } },
          vertexShader: 'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}',
          fragmentShader: `varying vec3 D;uniform sampler2D sky,coast,nearSea;uniform float hour,uTime;
          void main(){
            vec3 d=normalize(D); float a=atan(d.x,-d.z),h=d.y/max(.0001,length(d.xz));
            float x=.5+sign(a)*(1220.*min(abs(a)/.392,1.)+2876.*max(0.,abs(a)-.392)/(3.14159265-.392))/8192.;
            vec3 c=texture2D(sky,vec2(x,1.-clamp((h+.061)/.39,0.,1.))).rgb;
            c*=c*2.4; float zen=smoothstep(-.03,.32,h);
            vec3 blue=mix(vec3(.058,.087,.158),vec3(.012,.024,.091),zen);
            vec3 last=blue+c*vec3(.044,.080,.17);
            c=mix(c,last,hour);
            if(h<-.0036){
              vec2 hit=cameraPosition.xz+(-1.78-cameraPosition.y)*d.xz/d.y;
              float dist=max(0.,-hit.y);
              float depth=max(dist,length(hit-cameraPosition.xz)*.42);
              float u=.5+(hit.x-4.48)/(.72*(26.5+depth));
              float v=(.52+10720./(26.5+depth))/298.;
              vec3 ref=texture2D(coast,vec2(u,clamp(v,.036,.995))).rgb;
              vec3 ocean=4.*pow(ref,vec3(2.5));
              float sway=sin(uTime*0.85+hit.x*0.35)*0.12;
              vec2 loc=vec2((hit.x-10.)/32.+.5,1.-(dist-2.+sway)/16.);
              vec3 water=4.*pow(texture2D(nearSea,loc).rgb,vec3(2.5));
              vec3 crest=4.*pow(texture2D(nearSea,vec2(.82-loc.x*1.48,1.-(dist-6.9+.34*sin(hit.x*1.24+uTime*0.65))/16.)).rgb,vec3(2.5));
              water+=max(crest-vec3(.028,.402,.318),vec3(0.))*.67;
              ocean=mix(water,ocean,smoothstep(12.,18.,depth));
              float nearA=1.-smoothstep(8.,43.,depth);
              vec2 ripple=hit*vec2(.62,4.3)+vec2(0.,uTime*0.35);
              float wave=sin(ripple.y+.95*sin(ripple.x*3.1)+sin(ripple.y*1.57+ripple.x));
              // 去掉规则直线拉链锯齿，改用夕阳方向柔和细碎的非规则波光反光
              vec2 sunXZ=normalize(vec2(1.0,-0.399));
              vec2 viewXZ=normalize(d.xz);
              float sunAlign=smoothstep(0.15,0.92,dot(viewXZ,sunXZ));
              float nA=sin(hit.x*1.73+hit.y*2.91+uTime*0.42)*sin(hit.x*3.17-hit.y*1.63-uTime*0.28);
              float nB=sin(hit.x*5.41-hit.y*4.13+uTime*0.55)*cos(hit.x*2.29+hit.y*6.37+uTime*0.33);
              float glint=pow(max(0.,0.5*(nA+nB)+0.15),5.0)*sunAlign*(1.-smoothstep(10.,75.,depth))*smoothstep(.008,.055,-h);
              float foam=smoothstep(.34,.79,ocean.r);
              vec3 bay=mix(ocean*vec3(.75,.43,.62)+vec3(.009,.003,.008),ocean*.95,foam);
              ocean=mix(ocean,bay*(1.+.045*wave)+vec3(.55,.42,.26)*glint*0.28,nearA);
              float quayX=hit.x-6.85,quayY=-hit.y-2.63;
              float broken=smoothstep(.34,.87,.5+.25*wave+.18*sin(hit.x*5.+hit.y*3.4)+.18*cos(hit.y*6.-hit.x*7.41));
              float band=abs(min(quayX,quayY)-1.73+.22*sin(hit.y*4.+hit.x*3.4)+.18*wave);
              float white=broken*(1.-smoothstep(.22,1.18,band))*smoothstep(.1,1.1,min(quayX,quayY))*(1.-smoothstep(4.5,12.,max(quayX,quayY)));
              ocean=mix(ocean,vec3(.68,.84,.85),white*.77);
              vec3 moon=vec3(.007,.021,.050)+ocean*vec3(.13,.19,.32);
              moon+=vec3(.028,.048,.095)*glint*(.18+.82*nearA);
              ocean=mix(ocean,moon,hour);
              c=mix(c,ocean,smoothstep(.0036,.005,-h));
            }
            gl_FragColor=vec4(c,1.);
          }`
        })
      );
      skyMesh.frustumCulled = false;
      skyMesh.renderOrder = -100;
      scene.add(skyMesh);

      // 植被（1:1 复刻 web_w3：过滤旧斜坡、补充海堤与弯道林木 + 微风草动）
      const f = layout.foliage;
      const instances = f.instances.filter(([tile, x, y, z, h]) => {
        if (Math.abs(x) > 26.9 || x > 6.94 && z < -2.77 || x > 6.81 && z < -3.19) return false;
        if (z > 11.6 && h > 0.66 && Math.abs(x) > 8.5) return false;
        return true;
      });
      const foliage3 = (tile, x, y, z, h, a, sink = 0.08) => instances.push([
        tile, x, y, z, h, a, sink,
        0.09, 0.115, 0.127, 0.21, 0.24, 0.27, 0.72, 0.52, 0.36,
        0.002, 0.004, 0.008, 0.005, 0.008, 0.014, 0.011, 0.02, 0.035
      ]);
      for (const side of [-1, 1]) {
        const r = side < 0 ? 19.6 : 24.8;
        for (let i = 0; i < 17; i++) {
          const t = 0.024 + i * 0.045;
          const d = i % 2 ? -8.94 : 11.44;
          const x = side * (27 + (r + d) * Math.sin(t)), z = 7 + r - (r + d) * Math.cos(t);
          foliage3(i % 3, x, -0.4 - t * t, z, 6.9 + 1.26 * Math.sin(i * 3.7), i * 0.691, 0.035);
          foliage3(5, x, 1.38 - t * t, z, 4.79 + (i % 3) * 0.75, i * 0.59);
        }
      }
      for (let j = 0; j < 42; j++) {
        const y = 2.87 + 1.081 * (j % 5), x = 6.95 + 1.336 * (j % 13);
        const k = Math.sin(72.1 * j);
        if (j < 16) foliage3(j % 2 ? 8 : 9, 6.94 + 0.08 * k, -0.11, -y, 0.22 + 0.095 * k, j * 0.71);
        else foliage3(j % 2 ? 9 : 14, x + 0.25, -0.12, -2.59 + 0.19 * k, 0.25 + 0.09 * k, j * 0.81);
      }
      const tiles = Object.values(f.species).sort((a, b) => a[0] - b[0]);
      const leafMat = new T3.ShaderMaterial({
        side: T3.DoubleSide,
        uniforms: { hour, uTime, map: { value: T.leaf } },
        vertexShader: `attribute vec3 low,middle,high,nlow,nmiddle,nhigh;uniform float hour,uTime;attribute vec2 sheet;varying vec3 light;varying vec2 tc;varying float posX;
        void main(){
          float h=clamp(position.y+.5,0.,1.);
          light=mix(mix(low,middle,smoothstep(.16,.51,h)),high,smoothstep(.51,.85,h));
          light=mix(light,mix(mix(nlow,nmiddle,smoothstep(.16,.51,h)),nhigh,smoothstep(.51,.85,h)),hour);
          tc=(sheet+vec2(.003+.994*uv.x,.997-.994*uv.y))*.25;
          vec3 p=position;
          vec3 base=instanceMatrix[3].xyz;
          float wind=sin(uTime*1.35+base.x*0.7+base.z*0.9)*0.022*h*h;
          p.x+=wind;
          vec4 pos=instanceMatrix*vec4(p,1.);
          posX=base.x;
          if(base.x>3.&&base.x<6.&&base.z<-4.&&sheet.y<.5)pos.x=max(pos.x,2.89);
          gl_Position=projectionMatrix*modelViewMatrix*pos;
        }`,
        fragmentShader: `varying vec3 light;varying vec2 tc;varying float posX;uniform sampler2D map;uniform float hour;
        void main(){
          vec4 leaf=texture2D(map,tc);
          if(leaf.a<.245)discard;
          vec3 src=pow(leaf.rgb,vec3(2.2));
          src*=mix(1.,1.65,step(.25,tc.y));
          float green=smoothstep(.0,.06,leaf.g-leaf.r+.025);
          vec3 tint=mix(vec3(.81,.79,.69),vec3(.23,.64,.76),green);
          float canopy=1.-step(.25,tc.y);
          float back=canopy*step(2.9,posX)*(1.-step(6.6,posX));
          vec3 foliage=src*tint*mix(1.,.53,back)*(mix(vec3(.16,.22,.31),vec3(.056,.085,.17),hour)+min(light,vec3(1.65,1.35,1.3))*.48);
          float tip=smoothstep(.23,.56,leaf.g)*smoothstep(.13,.83,1.-tc.y*4.);
          float through=(1.-smoothstep(.48,.98,leaf.a))*.55;
          foliage+=src*vec3(.49,.52,.13)*canopy*(tip+through)*(1.-hour);
          gl_FragColor=vec4(foliage,1.);
        }`
      });

      const lods = [3, 2, 1].map((planes, lod) => {
        const pos = [], uv = [], idx = [], nx = [4, 2, 1][lod], ny = [4, 2, 1][lod];
        for (let k = 0; k < planes; k++) {
          const a = k * Math.PI / planes, b = pos.length / 3;
          for (let y = 0; y <= ny; y++) {
            for (let x = 0; x <= nx; x++) {
              const u = x / nx, v = y / ny, q = u - 0.5, off = lod === 2 ? 0 : 0.22 * q * q + 0.017 * Math.sin(v * 5 + k);
              pos.push(q * Math.cos(a) + off * Math.sin(a), v - 0.5, -q * Math.sin(a) + off * Math.cos(a));
              uv.push(u, v);
              const ii = b + y * (nx + 1) + x;
              if (x * y) idx.push(ii - nx - 2, ii - nx - 1, ii, ii - nx - 2, ii, ii - 1);
            }
          }
        }
        const geo = new T3.BufferGeometry();
        geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        for (const key of ['low', 'middle', 'high', 'nlow', 'nmiddle', 'nhigh', 'sheet']) {
          const n = key === 'sheet' ? 2 : 3;
          geo.setAttribute(key, new T3.InstancedBufferAttribute(new Float32Array(instances.length * n), n));
        }
        const o = new T3.InstancedMesh(geo, leafMat, instances.length);
        o.frustumCulled = false;
        o.name = 'Foliage_' + lod;
        scene.add(o);
        return o;
      });

      const xform = new T3.Object3D();
      const updateLeaves = (eye, force = false) => {
        if (!force && eye.distanceToSquared(shopAssets.lastLeafEye) < 0.16) return;
        shopAssets.lastLeafEye.copy(eye);
        for (const o of lods) o.count = 0;
        for (const row of instances) {
          const [tile, x, y, z, h, a, sink] = row;
          const dx = eye.x - x, dz = eye.z - z, d = Math.hypot(dx, dz);
          const k = d < 7.5 ? 0 : d < 18 ? 1 : 2;
          const o = lods[k], attr = o.geometry.attributes, j = o.count++, sc = h * tiles[tile][1];
          xform.position.set(x, y + h * (0.5 - sink), z);
          xform.scale.set(sc * (((x > 3 && x < 6 && z < -4) && tile < 4) ? 1.28 : 1), sc, sc);
          xform.rotation.y = k === 2 ? Math.atan2(dx, dz) : a;
          xform.updateMatrix();
          o.setMatrixAt(j, xform.matrix);
          attr.sheet.setXY(j, tile % 4, Math.floor(tile / 4));
          attr.low.setXYZ(j, row[7], row[8], row[9]);
          attr.middle.setXYZ(j, row[10], row[11], row[12]);
          attr.high.setXYZ(j, row[13], row[14], row[15]);
          attr.nlow.setXYZ(j, row[16], row[17], row[18]);
          attr.nmiddle.setXYZ(j, row[19], row[20], row[21]);
          attr.nhigh.setXYZ(j, row[22], row[23], row[24]);
        }
        for (const o of lods) {
          o.instanceMatrix.needsUpdate = true;
          for (const key of ['sheet', 'low', 'middle', 'high', 'nlow', 'nmiddle', 'nhigh']) {
            o.geometry.attributes[key].needsUpdate = true;
          }
        }
      };

      // 半浮点 RT + 柔光 halation + 12 段折线 film 调色（1:1 复刻 view.html）
      const gl = R.getContext();
      const msaa = gl && gl.getInternalformatParameter ? gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) : null;
      const samples = msaa && msaa.length ? Math.min(4, msaa[0]) : 0;
      const rt = new T3.WebGLRenderTarget(1, 1, { type: T3.HalfFloatType, depthBuffer: true, samples });
      const glowTarget = new T3.WebGLRenderTarget(1, 1, { type: T3.HalfFloatType, depthBuffer: false });
      const glowStep = new V2();
      const glowScene = new T3.Scene();
      const glowQuad = new T3.Mesh(
        new T3.PlaneGeometry(2, 2),
        new T3.ShaderMaterial({
          uniforms: { pic: { value: rt.texture }, dx: { value: glowStep } },
          vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: `varying vec2 p;uniform vec2 dx;uniform sampler2D pic;
          void main(){
            vec3 total=vec3(0.);
            for(int i=-8;i<=8;i++){
              float x=float(i);
              for(int j=0;j<2;j++){
                vec3 c=texture2D(pic,p+vec2(x,float(j)-.5)*dx).rgb;
                total+=smoothstep(5.8,8.,c.r)*clamp(c-3.7,0.,8.)*exp(-x*x/20.);
              }
            }
            gl_FragColor=vec4(total/15.77,1.);
          }`
        })
      );
      glowQuad.frustumCulled = false;
      glowScene.add(glowQuad);

      const postScene = new T3.Scene();
      const postCamera = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      const curve = layout.lighting.curve;
      const postStep = new V2();
      const postQuad = new T3.Mesh(
        new T3.PlaneGeometry(2, 2),
        new T3.ShaderMaterial({
          uniforms: {
            glow: { value: glowTarget.texture },
            pic: { value: rt.texture },
            px: { value: postStep },
            stops: { value: curve[0] },
            levels: { value: curve[1] }
          },
          vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: `varying vec2 p;uniform sampler2D pic,glow;uniform vec2 px;uniform float stops[12],levels[12];
          vec3 tone(vec3 v){
            vec3 r=vec3(levels[0]);
            for(int i=1;i<12;i++) r+=(levels[i]-levels[i-1])*clamp((v-stops[i-1])/(stops[i]-stops[i-1]),0.,1.);
            return r;
          }
          void main(){
            vec3 y=max(vec3(0.),texture2D(pic,p).rgb);
            vec3 bloom=vec3(0.);
            for(int j=-5;j<=5;j++){
              float k=float(j);
              bloom+=texture2D(glow,p+vec2(0.,k*1.74*px.y)).rgb*exp(-k*k/6.);
            }
            vec3 v=tone(y+bloom*vec3(.289,.104,.036)*.425);
            float l=dot(v,vec3(.33333333));
            v+=(v-l)*.08+clamp(1.-l/110.,0.,1.)*vec3(-7.,9.,15.);
            float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            gl_FragColor=vec4(clamp((v+(g-.5)*3.22)/255.,0.,1.),1.);
          }`
        })
      );
      postQuad.frustumCulled = false;
      postScene.add(postQuad);

      // 小店门口贩卖机背后的回程缝隙（不放垂直暗色面片以免长椅视角穿帮，改用贴墙隐形锚点）
      const backGapGlow = new T3.Group();
      backGapGlow.position.set(3.04, 0.92, 0.56);
      scene.add(backGapGlow);

      // 冰柜冷气薄雾（压薄贴着柜盖口往下缓淌，绝不遮挡上方墙面与挂历）
      const mistCanvas = document.createElement('canvas');
      mistCanvas.width = 128; mistCanvas.height = 128;
      const mg = mistCanvas.getContext('2d');
      const mgr = mg.createRadialGradient(64, 52, 4, 64, 64, 58);
      mgr.addColorStop(0, 'rgba(210,238,246,0.48)');
      mgr.addColorStop(0.45, 'rgba(188,224,238,0.18)');
      mgr.addColorStop(1, 'rgba(188,224,238,0)');
      mg.fillStyle = mgr;
      mg.fillRect(0, 0, 128, 128);
      const mistTex = new T3.CanvasTexture(mistCanvas);
      const mistGroup = new T3.Group();
      const mistPuffs = [];
      // 4 片平铺贴着柜口盖缝（y ≈ 0.93），6 片贴着前/右侧柜沿向下缓缓流淌（y = 0.88 -> 0.58）
      for (let i = 0; i < 4; i++) {
        const pm = new T3.Mesh(
          new T3.PlaneGeometry(0.48, 0.34),
          new T3.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide })
        );
        pm.rotation.x = -Math.PI / 2;
        pm.position.set(-1.55 + i * 0.24, 0.935 + (i % 2) * 0.015, -0.58 + (i % 2 - 0.5) * 0.16);
        mistGroup.add(pm);
        mistPuffs.push({ m: pm, baseY: pm.position.y, ph: i * 1.1, kind: 'lid' });
      }
      for (let i = 0; i < 6; i++) {
        const pm = new T3.Mesh(
          new T3.PlaneGeometry(0.32, 0.24),
          new T3.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide })
        );
        // 紧贴冰柜东侧沿（x ≈ -0.51）面向室内玩家向下淌
        pm.rotation.y = Math.PI / 2;
        pm.position.set(-0.505 + (i % 2) * 0.02, 0.86, -0.84 + i * 0.11);
        mistGroup.add(pm);
        mistPuffs.push({ m: pm, baseY: 0.86, ph: i * 0.72, kind: 'drip' });
      }
      scene.add(mistGroup);

      // 保存基准旋转，方便风铃摆动与吊扇旋转
      const chimes = (layout.chimes || []).map((c, idx) => ({
        bell: world[c.bell],
        paper: world[c.paper],
        ang: 0,
        vel: 0,
        ph: idx * 1.7 + 0.4
      }));

      shopAssets.scene = scene;
      shopAssets.world = world;
      shopAssets.rt = rt;
      shopAssets.glowScene = glowScene;
      shopAssets.glowTarget = glowTarget;
      shopAssets.glowStep = glowStep;
      shopAssets.postScene = postScene;
      shopAssets.postCamera = postCamera;
      shopAssets.postStep = postStep;
      shopAssets.updateLeaves = updateLeaves;
      shopAssets.backGapGlow = backGapGlow;
      shopAssets.mistPuffs = mistPuffs;
      shopAssets.chimes = chimes;

      // 提前预热：上传全部贴图并离屏预渲染 1 帧编译所有 shader，杜绝第一次进店首帧卡顿（>200ms）
      const sz = new V2();
      R.getDrawingBufferSize(sz);
      ensureShopRT(sz.x || 1920, sz.y || 1080);
      if (R.initTexture) {
        for (const tx of Object.values(shopAssets.textures)) {
          try { R.initTexture(tx); } catch (e) {}
        }
      }
      updateLeaves(new V3(...layout.spawn.position), true);
      {
        const warmCam = new T3.PerspectiveCamera(56, (sz.x || 1920) / (sz.y || 1080), 0.08, 550);
        warmCam.position.fromArray(layout.spawn.position);
        warmCam.lookAt(...layout.spawn.target);
        warmCam.updateMatrixWorld();
        const prevRT = R.getRenderTarget();
        const prevCS = R.outputColorSpace;
        const prevTM = R.toneMapping;
        R.outputColorSpace = T3.LinearSRGBColorSpace;
        R.toneMapping = T3.NoToneMapping;
        R.setRenderTarget(rt);
        R.render(scene, warmCam);
        R.setRenderTarget(glowTarget);
        R.render(glowScene, postCamera);
        R.setRenderTarget(prevRT);
        R.outputColorSpace = prevCS;
        R.toneMapping = prevTM;
      }

      shopAssets.readyB = true;
      return true;
    })().catch(e => {
      console.warn('[GF] Stage B failed:', e);
      shopAssets.stageB = null;
      return false;
    });
    return shopAssets.stageB;
  };

  const ensureShopRT = (w, h) => {
    if (!shopAssets.rt) return;
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    if (shopAssets.lastW === w && shopAssets.lastH === h) return;
    shopAssets.lastW = w;
    shopAssets.lastH = h;
    shopAssets.rt.setSize(w, h);
    shopAssets.postStep.set(1 / 960, (w / h) / 960);
    shopAssets.glowStep.copy(shopAssets.postStep);
    shopAssets.glowTarget.setSize(Math.min(720, Math.ceil(w * 0.67)), Math.min(640, Math.ceil(h * 0.67)));
  };

  // =========================================================================
  // 4. 走廊裂墙与橘光墙缝（复用 corridor.glb 的 Split 节点）
  // =========================================================================
  const installCrackAt = (W, H, side, zTarget) => {
    // 找距离 zTarget 最近的同侧墙段
    let best = null, bd = 1e9;
    for (const w of H.walls || []) {
      if (w.s !== side) continue;
      const d = Math.abs(w.z - zTarget);
      if (d < bd) { bd = d; best = w; }
    }
    const segZ = best ? best.z : zTarget;
    if (best) best.p.visible = false;

    const crackGroup = new T3.Group();
    crackGroup.name = 'GF_CrackWall';
    const lib = window.CORR && window.CORR.ready && window.CORR.corridor;
    const splitSrc = lib ? lib.getObjectByName('Split') : null;
    if (splitSrc) {
      const sp = splitSrc.clone(true);
      sp.position.set(side * 6.1, 0, segZ);
      sp.rotation.set(0, -side * Math.PI / 2, 0);
      sp.traverse(o => { o.userData.keep = true; });
      crackGroup.add(sp);
    } else {
      // 极少数降级回退：带门缝的简化墙
      box(0.2, 4.6, 2.2, M.wall, side * 6.1, 2.3, segZ - 1.4, crackGroup);
      box(0.2, 4.6, 2.2, M.wall, side * 6.1, 2.3, segZ + 1.4, crackGroup);
      box(0.2, 2.5, 0.65, M.wall, side * 6.1, 3.35, segZ, crackGroup);
    }

    // 墙缝背后的橘黄夕阳光背板
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256; glowCanvas.height = 512;
    const gg = glowCanvas.getContext('2d');
    const g1 = gg.createLinearGradient(0, 0, 0, 512);
    g1.addColorStop(0, '#ffba66');
    g1.addColorStop(0.45, '#ff8e3c');
    g1.addColorStop(0.85, '#df5c24');
    g1.addColorStop(1, '#583018');
    gg.fillStyle = g1;
    gg.fillRect(0, 0, 256, 512);
    const glowTex = new T3.CanvasTexture(glowCanvas);
    glowTex.colorSpace = T3.SRGBColorSpace;

    const backPlane = new T3.Mesh(
      new T3.PlaneGeometry(1.8, 3.2),
      new T3.MeshBasicMaterial({ map: glowTex, side: T3.DoubleSide, toneMapped: false })
    );
    backPlane.position.set(side * 6.45, 1.5, segZ);
    backPlane.rotation.y = -side * Math.PI / 2;
    crackGroup.add(backPlane);

    // 漏到走廊地面的橘黄椭圆柔光斑（完全平滑羽化至透明，无矩形硬边）
    const spillCanvas = document.createElement('canvas');
    spillCanvas.width = 256; spillCanvas.height = 256;
    const sg = spillCanvas.getContext('2d');
    sg.save();
    sg.translate(40, 128);
    sg.scale(1.65, 0.85);
    const g2 = sg.createRadialGradient(0, 0, 6, 0, 0, 122);
    g2.addColorStop(0, 'rgba(255,176,84,0.82)');
    g2.addColorStop(0.32, 'rgba(255,136,56,0.38)');
    g2.addColorStop(0.68, 'rgba(235,104,38,0.10)');
    g2.addColorStop(1, 'rgba(235,104,38,0)');
    sg.fillStyle = g2;
    sg.fillRect(-140, -140, 280, 280);
    sg.restore();
    const spillTex = new T3.CanvasTexture(spillCanvas);
    spillTex.colorSpace = T3.SRGBColorSpace;
    const spill = new T3.Mesh(
      new T3.PlaneGeometry(4.2, 3.2),
      new T3.MeshBasicMaterial({
        map: spillTex,
        transparent: true,
        depthWrite: false,
        blending: T3.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        toneMapped: false
      })
    );
    spill.rotation.x = -Math.PI / 2;
    spill.rotation.z = side > 0 ? Math.PI : 0;
    spill.position.set(side * (6.0 - 1.55), 0.016, segZ);
    crackGroup.add(spill);

    // 暖橘点光打亮地板和歪倒的贩卖机背面
    const pt = new T3.PointLight(0xff8e3c, 3.4, 8.5, 1.6);
    pt.position.set(side * 5.75, 1.25, segZ);
    crackGroup.add(pt);

    // 隐形墙缝点击盒（方便点击钻入）
    const gapHit = new T3.Mesh(
      new T3.BoxGeometry(0.55, 2.0, 0.9),
      new T3.MeshBasicMaterial({ visible: false })
    );
    gapHit.position.set(side * 5.95, 1.0, segZ);
    crackGroup.add(gapHit);

    W.add(crackGroup);
    return { group: crackGroup, wallRec: best, segZ, gapHit, light: pt, spill };
  };

  // =========================================================================
  // 5. 走廊贩卖机控制器（第二圈起出现，或新面壁完成后立刻留在原地）
  // =========================================================================
  const mountHallVending = (opts = {}) => {
    if (!audioComplete()) return null;
    const W = X.W, H = X.H;
    if (!W || !H) return null;

    const side = opts.side || 1; // 默认右墙 +1
    // 对齐右墙 z = -27.5（完整 5m 段中心，方便替换 Split 裂墙）
    const rawZ = opts.z !== undefined ? opts.z : -27.5;
    let segZ = -27.5;
    let bestD = 1e9;
    for (const w of H.walls || []) {
      if (w.s === side && Math.abs(w.z - rawZ) < bestD) {
        bestD = Math.abs(w.z - rawZ);
        segZ = w.z;
      }
    }
    const vendZ = segZ;
    const vendX = side * 5.46; // 背面紧贴 x = ±6.0 墙面
    const baseRotY = -side * Math.PI / 2;

    const anchor = new T3.Group();
    anchor.position.set(vendX, 0, vendZ);
    anchor.rotation.y = baseRotY;
    W.add(anchor);

    const hv = {
      W,
      side,
      x: vendX,
      z: vendZ,
      baseRotY,
      anchor,
      mesh: null,
      overlay: null,
      presses: 0,
      tilted: false,
      tilting: false,
      entering: false,
      tiltAng: 0,
      shake: 0,
      btnPulse: 0,
      crack: null,
      fromWall: !!opts.fromWall,
      approached: false,
      peeked: false,
      sawCan: false,
      waitLoadNotice: 0,
      autoWalkToGap: false
    };
    st.hallVend = hv;

    // 临时点击占位盒（Stage A 未就绪前也能占住空间，就绪后无缝换成真 Vending）
    const placeholderHit = new T3.Mesh(
      new T3.BoxGeometry(1.3, 1.95, 0.65),
      new T3.MeshBasicMaterial({ visible: false })
    );
    placeholderHit.position.set(0, 0.98, -0.2);
    anchor.add(placeholderHit);

    const attachRealVending = () => {
      if (hv.mesh || st.hallVend !== hv || X.W !== W) return;
      const vMesh = createCorridorVending();
      if (!vMesh) return;
      hv.mesh = vMesh;
      hv.overlay = vMesh.userData.overlay;
      hv.overlay.setLit(!!G.once.gfDone);
      anchor.add(vMesh);
      if (placeholderHit.parent) placeholderHit.parent.remove(placeholderHit);
      // 替换命中体
      X.unhit(placeholderHit);
      X.hit(hv.overlay.hitBox, 3.8, () => onPressSoldOut(hv));
    };

    if (shopAssets.readyA) {
      attachRealVending();
    } else {
      X.hit(placeholderHit, 3.8, () => onPressSoldOut(hv));
      loadStageA().then(ok => { if (ok) attachRealVending(); });
    }

    // 扩展走廊碰撞盒：未歪倒时阻挡机器本体；歪倒后放行机器背后裂墙通道
    const baseClamp = (p, dx, dz) => {
      const r = 0.32, e = H.Ln, HX = X.HX || 6;
      const inDoor = Math.abs(p.x) < 0.42;
      let hit = null;
      if (!H.solid) return null;
      if (p.z > -e + 0.02) {
        // 如果已歪倒且人在缝隙 Z 范围内，允许侧身通过该侧墙面
        const inGap = hv.tilted && Math.abs(p.z - hv.z) < 0.65;
        if (hv.side > 0) {
          if (!inGap && p.x > HX - r) { p.x = HX - r; hit = 'E'; }
          if (inGap && p.x > HX + 0.45) p.x = HX + 0.45;
          if (p.x < -HX + r) { p.x = -HX + r; hit = 'W'; }
        } else {
          if (p.x > HX - r) { p.x = HX - r; hit = 'E'; }
          if (!inGap && p.x < -HX + r) { p.x = -HX + r; hit = 'W'; }
          if (inGap && p.x < -HX - 0.45) p.x = -HX - 0.45;
        }
        if (p.z > 5 - r) { p.z = 5 - r; hit = 'S'; }
        if (p.z < -e + r && !(H.doorOpen && inDoor)) { p.z = -e + r; hit = Math.abs(p.x) < 0.75 ? 'D' : 'N'; }
        if (H.board) {
          const b = H.board.position, x = p.x - b.x, z = p.z - b.z, q = Math.hypot(x, z * 1.6);
          if (q < 0.8 && Math.hypot(x, z) > 0.001) { p.x = b.x + x / q * 0.8; p.z = b.z + z / q * 0.8; }
        }
        // 贩卖机本体碰撞（歪倒后机身前移 0.42m，背后留出 0.68m 通道供侧身进入）
        const vx = hv.x - hv.side * (hv.tilted ? 0.56 : 0.10);
        const halfX = hv.tilted ? 0.34 : 0.42;
        const halfZ = 0.72;
        const dxv = p.x - vx, dzv = p.z - hv.z;
        if (Math.abs(dxv) < halfX + 0.24 && Math.abs(dzv) < halfZ + 0.22) {
          const ox = halfX + 0.24 - Math.abs(dxv);
          const oz = halfZ + 0.22 - Math.abs(dzv);
          if (ox < oz) p.x = vx + Math.sign(dxv || -hv.side) * (halfX + 0.24);
          else p.z = hv.z + Math.sign(dzv || 1) * (halfZ + 0.22);
        }
      } else {
        if (p.z > -e - 0.5) p.x = clamp(p.x, -0.42, 0.42);
        else {
          p.x = clamp(p.x, -2.9, 2.9);
          if (p.z > -e - 0.8 && !(H.doorOpen && inDoor)) p.z = -e - 0.8;
        }
        p.z = Math.max(p.z, -e - 5.2);
      }
      return hit;
    };
    X.clamp(baseClamp);

    return hv;
  };

  const triggerVendingTilt = hv => {
    if (hv.tilted || hv.tilting) return;
    hv.tilting = true;
    hv.shake = 0.03;
    FX.slam(0.75);
    K.tone(68, 0.55, 0.35, 'sawtooth', 38);
    if (X && X.noise) X.noise(240, 0.65, 0.32, 'lowpass', 90);
    // 裂开背后墙体、透出橘光、响起海浪声
    hv.crack = installCrackAt(hv.W, X.H, hv.side, hv.z);
    startSeaLoop(0.14);
    X.hit(hv.crack.gapHit, 3.6, () => {
      if (!hv.entering) beginEnterShop(hv);
    });
    const ax = new V3(0.996, 0, -0.09).normalize();
    const targetAng = 0.44;
    run(function* () {
      yield tween(0.85, k => {
        const e = ease(k);
        hv.tiltAng = targetAng * e;
        if (hv.mesh) {
          hv.mesh.quaternion.setFromAxisAngle(ax, hv.tiltAng);
          hv.mesh.position.z = 0.28 * e;
        }
        if (hv.crack && hv.crack.light) hv.crack.light.intensity = 3.4 * e;
      });
      hv.tilting = false;
      hv.tilted = true;
      // 首次进店播 gf5；重访不重讲开头
      if (!G.once.gfDone) {
        G.warm('gf', 40); enqueueLine('gf5', { once: true, gap: 0.15, now: true });
      }
    }());
  };

  const onPressSoldOut = hv => {
    if (!hv || hv.entering) return;
    if (hv.tilted) {
      // 已歪倒，点机器提示/引导直接绕到背后或点击缝隙进去
      sndButton(0.2);
      return;
    }
    hv.presses++;
    hv.btnPulse = 1.0;

    // 第一次按按钮立即触发 Stage B 小店懒加载！
    if (!shopAssets.readyB) loadStageB();

    const revisit = !!G.once.gfDone;
    const needPresses = revisit ? 3 : 10;
    const angry = clamp(hv.presses / needPresses, 0, 1);
    hv.shake = 0.012 + angry * 0.038;
    sndButton(angry);

    if (!revisit) {
      if (hv.presses === 1 || hv.presses === 2) {
        enqueueLine('gf2', { once: true, gap: 0.2, now: true });
      } else if (hv.presses >= 6) {
        enqueueLine('gf3', { once: true, gap: 0.2, now: true });
      }
    }

    // 达到发脾气次数：若小店尚未加载完，让机器继续发脾气震动等着！
    if (hv.presses >= needPresses) {
      if (shopAssets.readyB) {
        triggerVendingTilt(hv);
      } else {
        hv.shake = 0.055;
        FX.bump();
        if (!hv.waitLoadHook) {
          hv.waitLoadHook = true;
          loadStageB().then(ok => {
            if (ok && st.hallVend === hv && !hv.tilted && !hv.tilting) {
              triggerVendingTilt(hv);
            }
          });
        }
      }
    }
  };

  const beginEnterShop = hv => {
    if (!hv || hv.entering) return;
    if (!shopAssets.readyB) {
      loadStageB().then(ok => { if (ok && st.hallVend === hv && !hv.entering) beginEnterShop(hv); });
      return;
    }
    hv.entering = true;
    G.route = 'gf';
    if (G.open) G.drop(G.open);
    run(function* () {
      me.on = false;
      me.v.set(0, 0, 0);
      // 侧身挤进墙缝
      const x0 = me.p.x, z0 = me.p.z;
      const tx = hv.side * 5.95, tz = hv.z;
      if (X && X.noise) X.noise(480, 0.5, 0.14, 'bandpass', 220);
      yield tween(0.55, k => {
        me.p.x = lerp(x0, tx, ease(k));
        me.p.z = lerp(z0, tz, ease(k));
        me.roll = Math.sin(k * Math.PI) * 0.22 * hv.side;
      });
      // 他还在走廊里喊别过去，人已经过去了
      const v = G.voice(), first = !G.once.gfDone, calling = first && (v ? /^gf[45]$/.test(v.id) && v.d - v.t > 1.2 : !st.played.has('gf5')) || first && st.queue.some(q => q.id === 'gf5');
      st.queue.length = 0; G.quit(0.4);
      yield fade(1, 0.45, '#f2a45a');
      me.roll = 0;
      const fromSide = hv.side, fromZ = hv.z;
      X.clearWorld(); // 先清场再启动新协程，避免 clearWorld 把 enterShopStage 自己清掉！
      run(enterShopStage({ fromSide, fromZ, calling }));
    }());
  };

  // =========================================================================
  // 6. 第一段：新面壁（wb1–wb17，全长约一分半到两分钟，手上一直有事做）
  // =========================================================================
  const cloneProp = name => {
    const lib = window.CORR && window.CORR.ready && window.CORR.props;
    const src = lib ? lib.getObjectByName(name) : null;
    if (!src) return null;
    const c = src.clone(true);
    c.position.set(0, 0, 0);
    c.rotation.set(0, 0, 0);
    c.traverse(o => {
      o.userData.keep = true;
      if (o.isMesh) {
        o.castShadow = false;
        o.receiveShadow = false;
        if (o.name === 'Jug') o.renderOrder = 2;
        if (o.name === 'WaterLevel') o.renderOrder = 1;
      }
    });
    return c;
  };

  const makeFallbackProp = kind => {
    const g = new T3.Group();
    if (kind === 'Portrait') {
      box(0.82, 0.98, 0.05, M.frame, 0, 0.49, 0, g);
      box(0.68, 0.84, 0.02, M.door, 0, 0.49, 0.03, g);
    } else if (kind === 'Cabinet') {
      box(1.18, 0.90, 0.52, M.trim, 0, 0.45, 0, g);
    } else if (kind === 'Chair') {
      box(0.48, 0.45, 0.48, M.trim, 0, 0.225, 0, g);
      box(0.48, 0.45, 0.06, M.trim, 0, 0.65, -0.21, g);
    } else if (kind === 'Cooler') {
      box(0.36, 0.95, 0.36, M.white, 0, 0.475, 0, g);
      const jug = new T3.Mesh(new T3.CylinderGeometry(0.14, 0.14, 0.42, 16), new T3.MeshStandardMaterial({ color: 0xaad4e6, transparent: true, opacity: 0.6 }));
      jug.position.y = 1.16;
      g.add(jug);
    }
    return g;
  };

  function* wall() {
    if (!audioComplete()) { G.route = null; return; }
    const W = X.W, H = X.H;
    if (!W || !H) { G.route = null; return; }

    G.route = 'gf_wall';
    G.still = 0;
    if (G.open) G.drop(G.open);
    st.wallActive = true;

    // 确定玩家当前正面对的墙面（+1 右墙，-1 左墙）与对齐的 5 米墙段中心
    const wallSide = Math.sin(me.yaw) < 0 ? 1 : -1;
    const rawZ = clamp(me.p.z, -H.Ln + 7.5, -7.5);
    let wallZ = rawZ;
    let bestD = 1e9;
    for (const w of H.walls || []) {
      if (w.s === wallSide && Math.abs(w.z - rawZ) < bestD) {
        bestD = Math.abs(w.z - rawZ);
        wallZ = w.z;
      }
    }
    const wallX = wallSide * 6.0;
    const faceRotY = -wallSide * Math.PI / 2;

    // 后台提前开始加载 Stage A（走廊贩卖机），不拖慢开场，等面壁尾声直接拖出真机器！
    loadStageA();
    loadTvAudio();

    const ws = {
      side: wallSide,
      z: wallZ,
      phase: 'intro',
      knocks: 0,
      lastKnockT: -9,
      earCloseT: 0,
      movedAway: false,
      aborted: false,
      props: [],
      removedCount: 0,
      idleWarned: false,
      earWarned: false,
      currentItem: null
    };
    st.wallState = ws;

    // 墙面隐形点击板（点墙 = 敲墙）
    const wallHit = new T3.Mesh(
      new T3.BoxGeometry(0.24, 3.2, 3.6),
      new T3.MeshBasicMaterial({ visible: false })
    );
    wallHit.position.set(wallX - wallSide * 0.08, 1.55, wallZ);
    W.add(wallHit);

    const onKnockWall = () => {
      if (!st.wallActive || ws.phase === 'done' || ws.phase === 'vending') return;
      if (G.T - ws.lastKnockT < 0.75) return;
      if (ws.phase !== 'intro' && ws.phase !== 'knock1' && ws.phase !== 'knock2') return;
      ws.lastKnockT = G.T;
      ws.knocks++;
      sndKnock(false);
      me.shake = Math.max(me.shake, 0.015);
      // 0.45 秒后墙里面敲回来！
      run(function* () {
        yield 0.46;
        if (!st.wallActive) return;
        sndKnock(true);
        me.shake = Math.max(me.shake, 0.012);
      }());
    };
    X.hit(wallHit, 4.4, onKnockWall);

    // 清理墙面点击与临时碰撞
    const finishWallCleanup = () => {
      st.wallActive = false;
      X.unhit(wallHit);
      if (wallHit.parent) wallHit.parent.remove(wallHit);
      for (const p of ws.props) {
        if (p.hitMesh) X.unhit(p.hitMesh);
      }
      stopTvLoop();
    };

    // 玩家走远检查（随时能走出去，绝不卡死）
    const playerWalkedAway = () => {
      if (G.stage !== 'hall' || X.W !== W) return true;
      const distToWallSpot = Math.hypot(me.p.x - (wallX - wallSide * 1.4), me.p.z - wallZ);
      return distToWallSpot > 9.5 || me.p.z < -H.Ln + 3.2;
    };

    // 辅助：监听玩家是否顶/推向道具
    const isPushingItem = (obj, radius = 1.18) => {
      const dx = obj.position.x - me.p.x;
      const dz = obj.position.z - me.p.z;
      const dist = Math.hypot(dx, dz);
      if (dist > radius) return false;
      const spd = Math.hypot(me.v.x, me.v.z);
      if (spd > 0.35 && (me.v.x * dx + me.v.z * dz) > 0.15) return true;
      if (dist < radius * 0.74) return true;
      return false;
    };

    // 辅助：等一个条件或超时（同时检测贴墙/走远）
    function* waitAction(pred, maxSec, opts = {}) {
      const t0 = G.T;
      for (;;) {
        yield 0;
        if (G.stage !== 'hall' || X.W !== W) { ws.aborted = true; return 'aborted'; }
        if (playerWalkedAway()) { ws.movedAway = true; return 'away'; }
        if (pred()) return 'ok';
        // 贴墙听检测（离墙 < 0.75m 面对墙）
        const distWall = Math.abs(me.p.x - wallX);
        if (opts.watchEar && !ws.earWarned && distWall < 0.82 && Math.abs(me.p.z - wallZ) < 2.2) {
          ws.earCloseT += 1 / 60;
          if (ws.earCloseT > 2.2 && !busy()) {
            ws.earWarned = true;
            setTvFilter(0.62, 1680, 300);
            yield* speakAndWait('wb16', 0.25);
            setTvFilter(0.55, 1500, 320);
          }
        }
        if (G.T - t0 > maxSec) return 'timeout';
      }
    }

    // ---- 步骤 1：wb1 + 隔墙电视声（wb17: highpass 320, lowpass 1500, gain .55）+ wb2 ----
    yield* speakAndWait('wb1', 0.25);
    if (G.stage !== 'hall' || X.W !== W) { finishWallCleanup(); return; }
    if (playerWalkedAway()) {
      finishWallCleanup();
      G.once.wallDone = 1;
      G.still = 0;
      G.route = null;
      mountHallVending({ side: 1, z: -27.5 });
      if (G.resumeWatch) G.resumeWatch();
      return;
    }

    // 墙内传出隔墙电视声 wb17
    startTvLoop('wall', 1.0);
    ws.phase = 'knock1';
    yield* speakAndWait('wb2', 0.25);
    yield 1.1; // 停一拍，让墙里那台电视自己说上半句
    yield* speakAndWait('wb18', 0.2);

    // ---- 步骤 2：第一次敲墙（wb3）----
    if (ws.knocks < 1) {
      const r1 = yield* waitAction(() => ws.knocks >= 1, 8.5, { watchEar: true });
      if (r1 === 'aborted') { finishWallCleanup(); return; }
      if (r1 === 'away') {
        finishWallCleanup();
        yield* speakAndWait('wb14', 0.35);
        G.once.wallDone = 1;
        G.route = null;
        mountHallVending({ side: 1, z: -27.5 });
        return;
      }
      if (r1 === 'timeout') {
        // 玩家磨蹭没敲，墙里自己先发出两声动静推进，绝不冷场/卡死
        ws.knocks = 1;
        sndKnock(true);
      }
    }
    yield* speakAndWait('wb3', 0.25);

    // ---- 步骤 3：第二次敲墙（wb4）----
    ws.phase = 'knock2';
    if (ws.knocks < 2) {
      const r2 = yield* waitAction(() => ws.knocks >= 2, 8.5, { watchEar: true });
      if (r2 === 'aborted') { finishWallCleanup(); return; }
      if (r2 === 'away') {
        finishWallCleanup();
        yield* speakAndWait('wb14', 0.35);
        G.once.wallDone = 1;
        G.route = null;
        mountHallVending({ side: 1, z: -27.5 });
        return;
      }
      if (r2 === 'timeout') {
        ws.knocks = 2;
        sndKnock(true);
      }
    }
    yield* speakAndWait('wb4', 0.25);

    // 两次敲墙已完成，立刻拆除敲墙隐形板，避免遮挡后续油画/柜子/椅子/饮水机点击射线
    X.unhit(wallHit);
    if (wallHit.parent) wallHit.parent.remove(wallHit);

    // 辅助：创建单个堵墙道具并等待玩家点一下或顶一下挪开
    const spawnBlockingProp = (kind, startPos, targetPos, awayPos, rotY, awayRotY, hitSize) => {
      const obj = cloneProp(kind) || makeFallbackProp(kind.replace(/_[ABC]$/, ''));
      obj.position.copy(startPos);
      obj.rotation.y = rotY;
      W.add(obj);
      const hitMesh = new T3.Mesh(
        new T3.BoxGeometry(hitSize[0], hitSize[1], hitSize[2]),
        new T3.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.set(0, hitSize[1] * 0.5, 0);
      obj.add(hitMesh);

      const rec = { kind, obj, hitMesh, removed: false, moving: false, targetPos, awayPos, awayRotY };
      ws.props.push(rec);

      const removeIt = () => {
        if (rec.removed || rec.moving) return;
        rec.removed = true;
        rec.moving = true;
        ws.removedCount++;
        X.unhit(hitMesh);
        if (kind === 'Cooler') sndWater();
        else sndDrag(kind === 'Cabinet');
        const p0 = obj.position.clone();
        const r0 = obj.rotation.y;
        run(function* () {
          yield tween(0.52, k => {
            const e = ease(k);
            obj.position.lerpVectors(p0, awayPos, e);
            obj.position.y += Math.sin(e * Math.PI) * (kind === 'Cabinet' ? 0.04 : 0.14);
            obj.rotation.y = lerp(r0, awayRotY, e);
          });
          rec.moving = false;
        }());
      };
      rec.removeIt = removeIt;
      X.hit(hitMesh, 4.4, removeIt);
      return rec;
    };

    // ---- 步骤 4：挂油画（wb5 -> 摘下 -> wb6）----
    ws.phase = 'portrait';
    const portTarget = new V3(wallX - wallSide * 0.062, 1.15, wallZ);
    const portStart = new V3(wallX - wallSide * 0.062, 3.6, wallZ);
    const portAway = new V3(wallX - wallSide * 0.14, 0.02, wallZ + 3.45);
    const pRec = spawnBlockingProp('Portrait', portStart, portTarget, portAway, faceRotY, faceRotY + wallSide * 0.14, [0.95, 1.1, 0.25]);
    run(function* () {
      yield tween(0.65, k => { pRec.obj.position.lerpVectors(portStart, portTarget, ease(k)); });
      FX.tick();
      setTvFilter(0.48, 1360, 330);
    }());
    yield* speakAndWait('wb5', 0.2);

    const rp = yield* waitAction(() => {
      if (!pRec.removed && isPushingItem(pRec.obj, 1.25)) pRec.removeIt();
      return pRec.removed;
    }, 8.5);
    if (rp === 'aborted') { finishWallCleanup(); return; }
    if (rp === 'away') {
      finishWallCleanup();
      G.once.wallDone = 1;
      G.still = 0;
      G.route = null;
      mountHallVending({ side: 1, z: -27.5 });
      if (G.resumeWatch) G.resumeWatch();
      return;
    }
    if (!pRec.removed) {
      if (!ws.idleWarned) { ws.idleWarned = true; yield* speakAndWait('wb15', 0.25); }
      pRec.removeIt();
      yield 0.55;
    }
    setTvFilter(0.55, 1500, 320);
    yield* speakAndWait('wb6', 0.25);

    // ---- 步骤 5：推木柜（wb7 -> 推开 -> wb8）----
    ws.phase = 'cabinet';
    const cabTarget = new V3(wallX - wallSide * 0.30, 0, wallZ);
    const cabStart = new V3(wallX - wallSide * 0.30, 0, wallZ - 6.5);
    const cabAway = new V3(wallX - wallSide * 0.32, 0, wallZ - 2.65);
    const cRec = spawnBlockingProp('Cabinet', cabStart, cabTarget, cabAway, faceRotY, faceRotY - wallSide * 0.08, [1.3, 1.05, 0.72]);
    run(function* () {
      sndDrag(true);
      yield tween(2.8, k => {
        // 分段使劲推动的顿挫感
        const s = k * 3;
        const i = Math.floor(s), f = s - i;
        const p = clamp((i + (f < 0.7 ? ease(f / 0.7) : 1)) / 3, 0, 1);
        cRec.obj.position.lerpVectors(cabStart, cabTarget, p);
      });
      FX.bump();
      setTvFilter(0.42, 1220, 340);
    }());
    yield* speakAndWait('wb7', 0.2);

    const rc = yield* waitAction(() => {
      if (!cRec.removed && isPushingItem(cRec.obj, 1.32)) cRec.removeIt();
      return cRec.removed;
    }, 8.5);
    if (rc === 'aborted') { finishWallCleanup(); return; }
    if (rc === 'away') {
      finishWallCleanup();
      G.once.wallDone = 1;
      G.still = 0;
      G.route = null;
      mountHallVending({ side: 1, z: -27.5 });
      if (G.resumeWatch) G.resumeWatch();
      return;
    }
    if (!cRec.removed) {
      if (!ws.idleWarned) { ws.idleWarned = true; yield* speakAndWait('wb15', 0.25); }
      cRec.removeIt();
      yield 0.55;
    }
    setTvFilter(0.55, 1500, 320);
    yield* speakAndWait('wb8', 0.25);

    // ---- 步骤 6：堆叠三把椅子 + 饮水机架顶（wb9 -> 一件件搬开 -> wb10）----
    ws.phase = 'chairs';
    const stackRecs = [];
    const chairNames = ['Chair_A', 'Chair_B', 'Chair_C'];
    chairNames.forEach((cn, idx) => {
      const target = new V3(
        wallX - wallSide * (0.48 + idx * 0.084),
        idx * 0.095,
        wallZ + (idx - 1) * 0.04
      );
      const start = new V3(wallX - wallSide * 0.55, idx * 0.095, wallZ + 5.5 + idx * 1.1);
      const away = new V3(wallX - wallSide * 0.46, 0, wallZ + 1.48 + idx * 0.58);
      const r = spawnBlockingProp(cn, start, target, away, faceRotY, faceRotY + wallSide * 0.12, [0.65, 0.92, 0.65]);
      // 隐藏三把椅子下方过黑悬空的圆形假影，保持细腿家具清爽落地
      r.obj.traverse(o => { if (o.name && o.name.startsWith('Shade')) o.visible = false; });
      stackRecs.push(r);
    });

    const coolTarget = new V3(wallX - wallSide * 0.62, 0.63, wallZ);
    const coolStart = new V3(wallX - wallSide * 0.62, 0.63, wallZ - 6.8);
    const coolAway = new V3(wallX - wallSide * 0.38, 0, wallZ - 1.68);
    const kRec = spawnBlockingProp('Cooler', coolStart, coolTarget, coolAway, faceRotY, faceRotY, [0.58, 1.42, 0.58]);
    // 架在椅子上时先隐藏地影，搬到地上后再显示
    kRec.obj.traverse(o => { if (o.name === 'CoolerFoot') o.visible = false; });
    const origCoolRem = kRec.removeIt;
    kRec.removeIt = () => {
      origCoolRem();
      kRec.obj.traverse(o => { if (o.name === 'CoolerFoot') o.visible = true; });
    };
    stackRecs.push(kRec);

    run(function* () {
      for (let i = 0; i < stackRecs.length; i++) {
        const r = stackRecs[i];
        const p0 = r.obj.position.clone();
        sndDrag(false);
        yield tween(0.55, k => {
          r.obj.position.lerpVectors(p0, r.targetPos, ease(k));
        });
        if (i === stackRecs.length - 1) sndWater();
        else FX.tick();
      }
      setTvFilter(0.36, 1050, 360);
    }());
    yield* speakAndWait('wb9', 0.2);

    // 玩家点一下或顶一下逐件搬开（先饮水机再椅子，也可以直接点任何一件）
    let stallT = G.T;
    let prevRem = 0;
    for (;;) {
      yield 0;
      if (G.stage !== 'hall' || X.W !== W) { finishWallCleanup(); return; }
      if (playerWalkedAway()) {
        finishWallCleanup();
        G.once.wallDone = 1;
        G.route = null;
        mountHallVending({ side: 1, z: -27.5 });
        return;
      }
      const left = stackRecs.filter(r => !r.removed);
      if (!left.length) break;
      const doneN = stackRecs.length - left.length;
      if (doneN !== prevRem) {
        prevRem = doneN;
        stallT = G.T;
        setTvFilter(0.36 + 0.05 * doneN, 1050 + 110 * doneN, 340);
      }
      // 往前顶也能自动一件件搬开
      for (let i = left.length - 1; i >= 0; i--) {
        if (isPushingItem(left[i].obj, 1.25)) {
          left[i].removeIt();
          break;
        }
      }
      if (G.T - stallT > 8.5) {
        if (!ws.idleWarned) {
          ws.idleWarned = true;
          yield* speakAndWait('wb15', 0.2);
          stallT = G.T;
        } else {
          left[left.length - 1].removeIt();
          stallT = G.T;
        }
      }
    }
    setTvFilter(0.55, 1500, 320);
    yield* speakAndWait('wb10', 0.25);

    // ---- 步骤 7：把红色旧贩卖机拖来堵上（wb11 -> wb12 -> wb13），直接接第二段！ ----
    ws.phase = 'vending';
    // 确保 Stage A 已就绪，同时预热 Stage B
    if (!shopAssets.readyA) {
      const waitT0 = G.T;
      yield () => shopAssets.readyA || G.T - waitT0 > 12;
    }
    loadStageB();

    const hv = mountHallVending({ side: wallSide, z: wallZ, fromWall: true });
    if (hv) {
      const startZ = wallZ - 9.5;
      hv.anchor.position.z = startZ;
      run(function* () {
        sndDrag(true);
        yield tween(2.4, k => {
          const e = ease(k);
          hv.anchor.position.z = lerp(startZ, hv.z, e);
          hv.anchor.position.x = hv.x + Math.sin(k * 28) * 0.014 * (1 - k);
        });
        hv.anchor.position.set(hv.x, 0, hv.z);
        FX.slam(0.95);
        me.shake = 0.06;
        // 贩卖机堵上后墙内电视声被彻底闷住渐隐
        setTvFilter(0.08, 720, 400);
        yield 1.2;
        stopTvLoop();
      }());
    }

    yield* speakAndWait('wb11', 0.25);
    yield* speakAndWait('wb12', 0.25);
    yield* speakAndWait('wb13', 0.2);

    // 清理面壁专用点击器，把控制权无缝交给第二段走廊贩卖机（玩家立刻就能按「售罄」进店！）
    st.wallActive = false;
    X.unhit(wallHit);
    if (wallHit.parent) wallHit.parent.remove(wallHit);
    G.once.wallDone = 1;
    G.still = 0;
    G.route = null;
    if (G.resumeWatch) G.resumeWatch();
    // 注意：保留已挪到一旁的家具作为真实痕迹，且走廊贩卖机已激活，随时按按钮进入第二段！
  }

  // =========================================================================
  // 7. 第二段：归帆杂货小店场景（gf6–gf25 全部互动与电影级渲染）
  // =========================================================================
  function* enterShopStage(opts = {}) {
    if (!shopAssets.readyB) {
      const ok = yield* (() => {
        let done = 0, res = false;
        loadStageB().then(r => { res = r; done = 1; });
        return (function* () { yield () => done; return res; })();
      })();
      if (!ok) { yield fade(0, 0.5); yield* K.home(0); return; }
    }

    const prevLoop = G.loop;
    const prevLast = G.last;
    const revisit = !!G.once.gfDone;

    // 注意：clearWorld() 已在 beginEnterShop 启动本协程之前调用完毕
    G.loop = prevLoop;
    G.last = prevLast;
    G.stage = 'gf';
    G.route = 'gf';
    G.quiet = false;
    X.H = { solid: false, walls: [], Ln: 0 };
    X.hum(0);

    const layout = shopAssets.layout;
    const world = shopAssets.world;
    const scene = shopAssets.scene;
    const cam = G.cam;
    const R = G.R;

    const savedCam = { near: cam.near, far: cam.far, fov: cam.fov };
    cam.near = 0.08;
    cam.far = 550;
    cam.fov = 56;
    cam.updateProjectionMatrix();

    // 字幕深浅由背景决定：夕阳和夜色下使用带柔和描边的浅色字更清晰
    X.sky(0x10202a, 40, 300);

    // 小店状态机
    const ss = {
      enterT: G.T,
      hourCur: 0,
      hourTarget: 0,
      naturalNight: false,
      closedByHost: false,
      doorOpen: false,
      doorAmt: 0,
      doorTarget: 0,
      vendTilt: 0.44,
      vendTiltTarget: 0.44,
      vendUprightOnce: false,
      seated: false,
      seatIdx: 1,
      seatStartT: 0,
      exiting: false,
      inRoom: false,
      enteredRoomOnce: false,
      roomWalkDist: 0,
      touchedIndoor: false,
      tvStareT: 0,
      railStareT: 0,
      chimeHits: 0,
      lastChimeT: -9,
      mistTimer: 0,
      fanAng: 0,
      loopCool: 0,
      doorPushT: 0,
      lastClickT: 0
    };
    st.shopState = ss;
    st.shopActive = true;

    // 门口贩卖机刚钻出时保持前倾，随后站定后自动立直；走回机背时再次前倾
    if (world.South) world.South.visible = true;
    const vendCfg = layout.vending;
    const vendAxis = new V3(...vendCfg.hingeAxis).normalize();
    const setShopVendTilt = ang => {
      ss.vendTilt = clamp(ang, 0, vendCfg.angleRadians[1] || 0.48);
      if (world[vendCfg.node]) {
        world[vendCfg.node].quaternion.setFromAxisAngle(vendAxis, ss.vendTilt);
      }
    };
    setShopVendTilt(0.44);

    // 推拉门复位关闭
    const setDoorAmt = t => {
      ss.doorAmt = clamp(t, 0, 1);
      const sl = world[layout.door.node];
      if (sl) {
        sl.position.fromArray(layout.door.closed);
        sl.position.x -= layout.door.travel * ss.doorAmt;
      }
    };
    setDoorAmt(0);

    // 天色复位夕阳（0）
    shopAssets.hour.value = 0;

    // 玩家出生点：从贩卖机背后刚钻出来站在店门口
    const sp = layout.spawn;
    me.p.set(sp.position[0], 0, sp.position[2]);
    me.v.set(0, 0, 0);
    me.eye = sp.eyeHeight || 1.62;
    me.yaw = Math.atan2(-(sp.target[0] - sp.position[0]), -(sp.target[2] - sp.position[2]));
    me.pitch = -0.02;
    me.roll = 0;
    me.look = null;
    me.on = true;

    // 室外海浪声 + 室内小电视（初始室外偏轻，进店后变清晰）
    startSeaLoop(0.18);
    startTvLoop('room', 0.22);

    // ---- 可走区域、高度与碰撞（严格按照 layout.json walk.areas / solidXZ / portal / roadCrown） ----
    const walk = layout.walk;
    const RAD = walk.radius || 0.195;
    const areas = walk.areas || [];
    const solids = walk.solidXZ || [];
    const portal = walk.portal;

    const floorYAt = (x, z) => {
      // 室内地板 y = 0.14
      if (x >= -1.78 && x <= 2.46 && z >= -4.55 && z <= -0.35) return 0.14;
      // 门洞过渡台阶
      if (portal && x >= portal[0] && x <= portal[2] && z >= portal[1] && z <= portal[3]) {
        const k = clamp((0.15 - z) / 0.55, 0, 1);
        return lerp(0, 0.14, k);
      }
      // 柏油路面拱度（z > 2.71）
      if (z > 2.71) {
        const u = (z - 7.0) / 4.29;
        return -0.16 + 0.051 * Math.max(0, 1 - u * u);
      }
      return 0;
    };

    const isWalkable = (x, z) => {
      let inside = false;
      for (let i = 0; i < areas.length; i++) {
        const a = areas[i];
        if (x >= a[0] && x <= a[2] && z >= a[1] && z <= a[3]) { inside = true; break; }
      }
      if (!inside && ss.doorAmt > 0.55 && portal) {
        if (x >= portal[0] + 0.12 && x <= portal[2] - 0.12 && z >= portal[1] && z <= portal[3]) inside = true;
      }
      if (!inside) return false;
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        // 贩卖机在歪倒时 bodyXZ 略往前移，背后通道 (z < 0.78) 保持畅通
        let x0 = s[0] - RAD, z0 = s[1] - RAD, x1 = s[2] + RAD, z1 = s[3] + RAD;
        if (i === 9) { // Vending bodyXZ
          z0 += 0.14;
          z1 += 0.24;
        }
        if (x > x0 && x < x1 && z > z0 && z < z1) return false;
      }
      return true;
    };

    let prevX = me.p.x, prevZ = me.p.z;
    X.floor(floorYAt);
    X.clamp(p => {
      if (ss.seated || ss.exiting) return null;
      if (!isWalkable(p.x, p.z)) {
        const okX = isWalkable(p.x, prevZ);
        const okZ = isWalkable(prevX, p.z);
        if (okX) p.z = prevZ;
        else if (okZ) p.x = prevX;
        else { p.x = prevX; p.z = prevZ; }
      }
      prevX = p.x;
      prevZ = p.z;
      return null;
    });

    // ---- 交互动作函数 ----
    const toggleDoor = forceOpen => {
      const next = forceOpen !== undefined ? !!forceOpen : !ss.doorOpen;
      if (next === ss.doorOpen) return;
      ss.doorOpen = next;
      ss.doorTarget = next ? 1 : 0;
      sndSlideDoor();
    };

    const ringChime = () => {
      if (G.T - ss.lastChimeT < 0.75) return;
      ss.lastChimeT = G.T;
      ss.chimeHits++;
      sndChime();
      for (const ch of shopAssets.chimes) {
        ch.vel += (Math.random() > 0.5 ? 1 : -1) * (2.6 + Math.random() * 1.4);
      }
      const nearChime = () => st.shopActive && !ss.inRoom && Math.hypot(me.p.x - (-0.58), me.p.z - 0.52) < 4.5;
      if (ss.chimeHits === 1) enqueueLine('gf14', { once: true, gap: 0.25, now: true, check: nearChime });
      else if (ss.chimeHits === 2) enqueueLine('gf15', { once: true, gap: 0.2, now: true, check: nearChime });
    };

    const sitBench = seatIdx => {
      if (ss.seated || ss.exiting) return;
      ss.seated = true;
      ss.seatIdx = seatIdx !== undefined ? seatIdx : 1;
      ss.seatStartT = G.T;
      // 坐上长椅时确保贩卖机已立直，绝不挡住视线
      ss.vendTiltTarget = 0;
      me.on = false;
      me.v.set(0, 0, 0);
      const b = layout.bench;
      const sp0 = b.seats[ss.seatIdx] || b.seats[1];
      const targetP = new V3(sp0[0], sp0[1], sp0[2]);
      const p0 = me.p.clone();
      const e0 = me.eye;
      const eyeSeat = b.seatedEyeOffset[1] || 0.76;
      // 对齐 w3a_seated.jpg 视角：面朝 +Z 整条老街，右侧仅露一条直立贩卖机侧身
      const dir = b.direction || [0, 0, 1];
      const seatYaw = Math.atan2(-dir[0], -dir[2]);
      me.look = { yaw: seatYaw, pitch: 0.0, t: 0.55 };
      FX.tick();
      run(function* () {
        yield tween(0.55, k => {
          const e = ease(k);
          me.p.lerpVectors(p0, targetP, e);
          me.eye = lerp(e0, eyeSeat, e);
        });
      }());
      enqueueLine('gf18', { once: true, gap: 0.25, now: true, check: () => st.shopActive && ss.seated });
    };

    const standUpBench = () => {
      if (!ss.seated) return;
      ss.seated = false;
      const b = layout.bench;
      const stand = new V3(...b.stand);
      const p0 = me.p.clone();
      const e0 = me.eye;
      run(function* () {
        yield tween(0.45, k => {
          const e = ease(k);
          me.p.lerpVectors(p0, stand, e);
          me.eye = lerp(e0, 1.62, e);
        });
        prevX = me.p.x;
        prevZ = me.p.z;
        me.on = true;
      }());
    };

    const touchShelf = () => {
      ss.touchedIndoor = true;
      FX.tick();
      K.tone(520, 0.08, 0.07, 'sine', 640);
      enqueueLine('gf10', { once: true, gap: 0.15, now: true, check: () => st.shopActive && ss.inRoom });
    };

    const openFreezer = () => {
      ss.touchedIndoor = true;
      ss.mistTimer = 4.6;
      sndFreezer();
      enqueueLine('gf11', { once: true, gap: 0.15, now: true, check: () => st.shopActive && ss.inRoom && Math.hypot(me.p.x - (-1.15), me.p.z - (-0.65)) < 3.2 });
    };

    const watchTv = () => {
      ss.touchedIndoor = true;
      enqueueLine('gf9', { once: true, gap: 0.25, check: () => st.shopActive && ss.inRoom && Math.hypot(me.p.x - (-1.25), me.p.z - (-1.42)) < 3.2 });
    };

    // ---- 离开小店，从贩卖机背后钻回走廊 ----
    const exitToCorridor = () => {
      if (ss.exiting) return;
      ss.exiting = true;
      if (ss.seated) ss.seated = false;
      me.on = false;
      me.v.set(0, 0, 0);
      const stayDur = G.T - ss.enterT;
      const quickLeave = !revisit && stayDur < 16 && !ss.touchedIndoor && !st.played.has('gf18');
      // 话说到一半被撂下的是哪句（他自己正撵人走的那几句不算）
      const v = G.voice(), q0 = st.queue[0], mid0 = v && /^gf/.test(v.id) ? (v.d - v.t > 1.2 ? v.id : null) : q0 ? q0.id : null, mid = mid0 && !/^gf(7|12|13)$/.test(mid0) ? mid0 : null;
      st.queue.length = 0; G.quit(0.42);

      run(function* () {
        if (X && X.noise) X.noise(480, 0.48, 0.14, 'bandpass', 220);
        yield fade(1, 0.48, '#e8e4da');

        // 停止小店渲染接管与环境音
        st.shopActive = false;
        G.post = null;
        G.pick = null;
        G.tick = null;
        stopSeaLoop();
        stopTvLoop();
        cam.near = savedCam.near;
        cam.far = savedCam.far;
        cam.fov = savedCam.fov;
        cam.updateProjectionMatrix();

        // 标记已去过归帆杂货（回走廊后「售罄」格亮着、多一罐）
        const firstDone = !G.once.gfDone;
        G.once.gfDone = 1;

        // 回到走廊同一位置（右墙 z ≈ -27.5，或从面壁过来时的原位）
        const retSide = opts.fromSide || 1;
        const retZ = opts.fromZ !== undefined ? opts.fromZ : -27.5;
        G.returnToHallFromGf && G.returnToHallFromGf({ side: retSide, z: retZ, quickLeave, firstDone, mid });
      }());
    };

    ss.act = { touchShelf, openFreezer, sitBench, standUpBench, ringChime, watchTv };

    // ---- 自定义小店场景射线点击（不干扰 game.js 的 W 场景） ----
    const shopRay = new T3.Raycaster();
    const clickTargets = [
      // 推拉门
      { name: 'door', box: new T3.Box3(new V3(1.35, 0.15, -0.35), new V3(2.45, 2.25, 0.18)), r: 3.8, fn: () => toggleDoor() },
      // 三只风铃
      { name: 'chime', box: new T3.Box3(new V3(-0.92, 1.85, 0.25), new V3(-0.25, 2.75, 0.85)), r: 4.2, fn: ringChime },
      // 长椅（加高碰撞盒，平视与微俯视皆可轻松点中落座）
      { name: 'bench', box: new T3.Box3(new V3(3.60, 0.0, -0.90), new V3(5.82, 1.32, -0.05)), r: 4.0, fn: () => {
        if (ss.seated) { standUpBench(); return; }
        let bi = 1, bd = 1e9;
        layout.bench.seats.forEach((s, i) => {
          const d = Math.hypot(me.p.x - s[0], me.p.z - s[2]);
          if (d < bd) { bd = d; bi = i; }
        });
        sitBench(bi);
      }},
      // 贩卖机背后缝隙（回走廊）
      { name: 'gap', box: new T3.Box3(new V3(2.35, 0.05, 0.15), new V3(3.75, 2.0, 0.88)), r: 3.6, fn: exitToCorridor },
      // 室内冰柜
      { name: 'freezer', box: new T3.Box3(new V3(-1.92, 0.15, -1.02), new V3(-0.50, 1.25, -0.22)), r: 3.2, fn: openFreezer },
      // 室内小电视
      { name: 'tv', box: new T3.Box3(new V3(-1.88, 1.55, -1.78), new V3(-0.95, 2.38, -1.05)), r: 4.2, fn: watchTv },
      // 室内货架（西、北、东）
      { name: 'shelfW', box: new T3.Box3(new V3(-1.95, 0.2, -4.25), new V3(-1.35, 2.45, -1.90)), r: 3.4, fn: touchShelf },
      { name: 'shelfN', box: new T3.Box3(new V3(-1.45, 0.2, -4.75), new V3(2.05, 2.45, -4.05)), r: 3.4, fn: touchShelf },
      { name: 'shelfE', box: new T3.Box3(new V3(2.05, 0.2, -4.25), new V3(2.65, 2.45, -1.90)), r: 3.4, fn: touchShelf }
    ];

    const rayHitPoint = new V3();
    const findAimedShopTarget = () => {
      shopRay.setFromCamera({ x: 0, y: 0 }, cam);
      let best = null, bd = 1e9;
      for (const t of clickTargets) {
        // 室外不穿过墙点室内物件
        if ((t.name === 'freezer' || t.name === 'tv' || t.name.startsWith('shelf')) && !ss.inRoom) continue;
        if (t.name === 'tv' && t.box.containsPoint(cam.position)) continue; // 站在电视底下低头看冰柜，不算点电视
        if (shopRay.ray.intersectBox(t.box, rayHitPoint)) {
          const d = rayHitPoint.distanceTo(cam.position);
          if (d < Math.min(t.r, bd)) { bd = d; best = t; }
        }
      }
      return best;
    };

    G.pick = () => {
      if (ss.exiting) return true;
      if (ss.seated) { standUpBench(); return true; }
      const t = findAimedShopTarget();
      if (t) { t.fn(); return true; }
      return false;
    };

    // ---- 电影级 3-Pass 后处理渲染接管 ----
    const bufSz = new V2();
    G.post = (r, _S, c) => {
      r.getDrawingBufferSize(bufSz);
      ensureShopRT(bufSz.x, bufSz.y);
      shopAssets.updateLeaves(c.position, false);

      const prevCS = r.outputColorSpace;
      const prevTM = r.toneMapping;
      const prevExp = r.toneMappingExposure;

      r.outputColorSpace = T3.LinearSRGBColorSpace;
      r.toneMapping = T3.NoToneMapping;

      const prevAutoReset = r.info.autoReset;
      r.info.autoReset = false;
      r.info.reset();
      r.setRenderTarget(shopAssets.rt);
      r.render(scene, c);
      r.setRenderTarget(shopAssets.glowTarget);
      r.render(shopAssets.glowScene, shopAssets.postCamera);
      r.setRenderTarget(null);
      r.render(shopAssets.postScene, shopAssets.postCamera);
      shopAssets.lastCalls = r.info.render.calls;
      shopAssets.lastTris = r.info.render.triangles;
      r.info.autoReset = prevAutoReset;

      r.outputColorSpace = prevCS;
      r.toneMapping = prevTM;
      r.toneMappingExposure = prevExp;
    };

    // ---- 每帧小店互动与动态更新 ----
    G.tick = dt => {
      if (!st.shopActive || ss.exiting) return;
      pumpVoiceQueue();
      tickSea(dt);
      shopAssets.uTime.value += dt;

      // 准星热点高亮反馈（无任何文字提示）
      const dot = $('#dot');
      if (dot) dot.classList.toggle('hot', !!findAimedShopTarget());

      // 推拉门平滑滑动
      if (Math.abs(ss.doorAmt - ss.doorTarget) > 0.001) {
        const dir = Math.sign(ss.doorTarget - ss.doorAmt);
        setDoorAmt(ss.doorAmt + dir * dt * 1.65);
        if ((dir > 0 && ss.doorAmt >= ss.doorTarget) || (dir < 0 && ss.doorAmt <= ss.doorTarget)) {
          setDoorAmt(ss.doorTarget);
        }
      }

      // 天色平滑过渡（打烊黑 / 出门亮 / 长椅自然傍晚黑）
      if (Math.abs(ss.hourCur - ss.hourTarget) > 0.001) {
        const rate = ss.naturalNight ? 0.14 : (ss.hourTarget > ss.hourCur ? 0.85 : 1.05);
        ss.hourCur = lerp(ss.hourCur, ss.hourTarget, clamp(dt * rate * 3.2, 0, 1));
        if (Math.abs(ss.hourCur - ss.hourTarget) < 0.004) ss.hourCur = ss.hourTarget;
        shopAssets.hour.value = ss.hourCur;
      }

      // 室内吊扇缓慢旋转（关灯打烊时减慢停转）
      if (world.Fan) {
        const fanSpd = ss.hourCur > 0.65 ? 0.15 : 2.1;
        ss.fanAng += dt * fanSpd;
        world.Fan.rotation.y = ss.fanAng;
      }

      // 风铃微风轻摆 + 碰响后的阻尼摆动
      const tNow = shopAssets.uTime.value;
      for (const ch of shopAssets.chimes) {
        const breeze = Math.sin(tNow * 1.45 + ch.ph) * 0.045;
        ch.vel += (-18.0 * ch.ang - 2.2 * ch.vel) * dt;
        ch.ang += ch.vel * dt;
        const a = ch.ang + breeze;
        if (ch.bell) ch.bell.rotation.z = a;
        if (ch.paper) {
          ch.paper.rotation.z = a * 1.25;
          ch.paper.rotation.x = Math.sin(tNow * 1.9 + ch.ph) * 0.06;
        }
      }

      // 小店门口贩卖机自动立直与靠近机背再次前倾
      {
        const nearBackZone = !ss.seated && !ss.inRoom && me.p.x > 2.25 && me.p.x < 4.05 && me.p.z > -0.25 && me.p.z < 1.05;
        if (G.T - ss.enterT > 2.0 && !nearBackZone) {
          ss.vendUprightOnce = true;
          ss.vendTiltTarget = 0;
        } else if (ss.vendUprightOnce && nearBackZone) {
          ss.vendTiltTarget = 0.44;
        }
        if (Math.abs(ss.vendTilt - ss.vendTiltTarget) > 0.002) {
          const dir = Math.sign(ss.vendTiltTarget - ss.vendTilt);
          const next = ss.vendTilt + dir * dt * 0.72;
          setShopVendTilt((dir > 0 ? Math.min : Math.max)(next, ss.vendTiltTarget));
        }
      }

      // 冰柜冷气薄层贴口缓缓往下淌动画（严格低于 y=0.98，不挡墙）
      if (ss.mistTimer > 0) {
        ss.mistTimer = Math.max(0, ss.mistTimer - dt);
        const k = clamp(ss.mistTimer / 1.4, 0, 1);
        for (const p of shopAssets.mistPuffs) {
          if (p.kind === 'lid') {
            p.m.material.opacity = 0.26 * k;
            p.m.position.y = p.baseY + Math.sin(tNow * 1.4 + p.ph) * 0.012;
          } else {
            const cyc = (tNow * 0.42 + p.ph) % 1.0;
            const fadeEdge = Math.sin(cyc * Math.PI);
            p.m.material.opacity = 0.30 * k * fadeEdge;
            p.m.position.y = p.baseY - cyc * 0.30;
          }
        }
      } else {
        for (const p of shopAssets.mistPuffs) {
          if (p.m.material.opacity > 0) p.m.material.opacity = 0;
        }
      }

      // 长椅坐姿逻辑：按移动键/空格立即起身，坐够时间自然天黑并播 gf19
      if (ss.seated) {
        if (G.key.KeyW || G.key.KeyS || G.key.KeyA || G.key.KeyD || G.key.ArrowUp || G.key.ArrowDown || G.key.Space) {
          standUpBench();
          return;
        }
        if (G.T - ss.seatStartT > 10.5 && !ss.naturalNight) {
          ss.naturalNight = true;
          ss.hourTarget = 1;
          enqueueLine('gf19', { once: true, gap: 0.35, check: () => st.shopActive && ss.seated });
        }
        return;
      }

      // 推拉门贴近自动推开（防卡死：玩家不点门直接往里走也能推开）
      if (!ss.doorOpen && Math.abs(me.p.x - 1.88) < 0.75 && me.p.z > 0.05 && me.p.z < 0.92 && me.v.z < -0.25) {
        ss.doorPushT += dt;
        if (ss.doorPushT > 0.32) { ss.doorPushT = 0; toggleDoor(true); }
      } else {
        ss.doorPushT = 0;
      }

      // 走过风铃下方顺手碰响
      if (Math.hypot(me.p.x - (-0.58), me.p.z - 0.52) < 0.72 && Math.hypot(me.v.x, me.v.z) > 0.45) {
        ringChime();
      }

      // 判断室内 / 室外状态
      const nowInRoom = me.p.z < -0.28 && me.p.x > -1.95 && me.p.x < 2.55;
      if (nowInRoom !== ss.inRoom) {
        ss.inRoom = nowInRoom;
        if (nowInRoom) {
          // 进店：小电视声音清晰，海浪声闷低
          setTvFilter(0.32, 3400, 220);
          setSeaVol(0.06, 320);
          if (!ss.enteredRoomOnce) {
            ss.enteredRoomOnce = true;
            enqueueLine('gf8', { once: true, gap: 0.15, now: true, hold: true, life: 9 });
          }
        } else {
          // 出店：海浪声清朗，小电视变轻；若是旁白关灯打烊的，一出门天又亮！
          setTvFilter(0.06, 1500, 320);
          setSeaVol(0.18, 560);
          if (ss.closedByHost && !ss.naturalNight) {
            ss.hourTarget = 0;
            enqueueLine('gf13', { once: true, gap: 0.25, now: true });
          }
        }
      }

      // 室内深度互动检测
      if (ss.inRoom) {
        const spd = Math.hypot(me.v.x, me.v.z);
        ss.roomWalkDist += spd * dt;
        // 往店深处走（z < -2.15）触发关灯打烊天黑！
        if (me.p.z < -2.15 && !ss.closedByHost && !ss.naturalNight) {
          ss.closedByHost = true;
          ss.hourTarget = 1;
          sndSwitch();
          enqueueLine('gf12', { once: true, gap: 0.15, now: true });
        }
        // 在小电视前站着看（(-1.45, -1.42)）
        const dTv = Math.hypot(me.p.x - (-1.25), me.p.z - (-1.42));
        const lookTv = Math.cos(angDiff(me.yaw, Math.atan2(-(-1.45 - me.p.x), -(-1.42 - me.p.z))));
        if (dTv < 2.2 && me.pitch > -0.3 && lookTv > 0.55) {
          ss.tvStareT += dt;
          if (ss.tvStareT > 2.2 && !st.played.has('gf9')) watchTv();
        } else {
          ss.tvStareT = Math.max(0, ss.tvStareT - dt);
        }
        // 在屋里来回瞎转什么都不碰（gf23）
        if (ss.roomWalkDist > 9.5 && !ss.touchedIndoor && !st.played.has('gf23')) {
          enqueueLine('gf23', { once: true, gap: 0.35 });
        }
      } else {
        // 室外互动检测
        // 1) 刚进来在门口呆立不动（gf7）
        if (!revisit && !ss.enteredRoomOnce && G.T - ss.enterT > 7.5 && G.still > 3.5 && !st.played.has('gf7')) {
          enqueueLine('gf7', { once: true, gap: 0.3, check: () => st.shopActive && !ss.inRoom && !ss.enteredRoomOnce });
        }
        // 2) 木栏边看海（x > 6.5 且靠近海边木栏 z < 0.35 且面向海 -Z）
        if (me.p.x > 6.4 && me.p.z < 0.45 && Math.cos(me.yaw) > 0.35) {
          setSeaVol(0.28, 760);
          ss.railStareT += dt;
          if (ss.railStareT > 1.4 && !st.played.has('gf17')) {
            enqueueLine('gf17', { once: true, gap: 0.25, check: () => st.shopActive && !ss.inRoom && me.p.x > 5.8 && me.p.z < 1.8 });
          }
        } else {
          setSeaVol(0.18, 560);
          ss.railStareT = Math.max(0, ss.railStareT - dt);
        }
        // 3) 沿公路往远处走绕一圈回到门口（gf16）
        if (ss.loopCool > 0) ss.loopCool -= dt;
        if (Math.abs(me.p.x) > 21.5 && ss.loopCool <= 0) {
          ss.loopCool = 5.0;
          const fromDir = Math.sign(me.p.x);
          run(function* () {
            yield fade(0.75, 0.25, '#e2b98a');
            me.p.set(-fromDir * 9.5, floorYAt(-fromDir * 9.5, 4.2), 4.2);
            prevX = me.p.x; prevZ = me.p.z;
            me.yaw = fromDir > 0 ? -Math.PI * 0.49 : Math.PI * 0.49;
            yield fade(0, 0.35, '#e2b98a');
            enqueueLine('gf16', { once: true, gap: 0.25 });
          }());
        }
        // 4) 绕回贩卖机背后通道钻回走廊（离开进入点 3.5 秒后激活，避免刚进来误触）
        if (G.T - ss.enterT > 3.5 && me.p.x > 2.55 && me.p.x < 3.65 && me.p.z > 0.12 && me.p.z < 0.72) {
          exitToCorridor();
        }
      }
    };

    // 淡入画面并播报到达台词（首次 gf6，重访 gf25）
    yield fade(0, 0.65, '#f2a45a');
    if (revisit) {
      enqueueLine('gf25', { gap: 0.25 });
    } else {
      if (opts.calling) st.played.add('gf6');
      enqueueLine(opts.calling ? 'gf30' : 'gf6', { once: true, gap: 0.2, hold: true });
    }
  }

  // =========================================================================
  // 8. 走廊每帧监视器（挂在 game.js sim() 里）
  // =========================================================================
  const hall = (opts = {}) => {
    st.hallVend = null;
    if (!audioComplete()) return;
    // 第一圈且未走过新面壁时绝不放贩卖机（不拖慢开场，0 小店资源请求）
    if (G.loop === 0 && !G.once.wall && !G.once.gfDone && !opts.force) return;
    mountHallVending({ side: opts.side || 1, z: opts.z !== undefined ? opts.z : -27.5 }); G.warm('gf', 5); // 先把门口这几句备好，走近了张口就来
  };

  const watch = dt => {
    pumpVoiceQueue();
    if (st.shopActive) return;
    tickSea(dt);

    const hv = st.hallVend;
    if (!hv || G.stage !== 'hall' || X.W !== hv.W) return;
    // 站着听他说话不算“一动不动”
    { const v = G.voice && G.voice(); if (hv.greeting || st.queue.length || (v && /^gf/.test(v.id))) G.still = 0; }

    // 按钮按下回弹
    if (hv.btnPulse > 0) {
      hv.btnPulse = Math.max(0, hv.btnPulse - dt * 6.5);
      if (hv.overlay) hv.overlay.pulseButton(hv.btnPulse);
    }

    // 发脾气震动衰减
    if (hv.shake > 0.0005 && hv.mesh && !hv.tilted) {
      hv.shake *= Math.exp(-dt * 7.5);
      hv.mesh.position.x = (Math.random() - 0.5) * hv.shake;
      hv.mesh.rotation.z = (Math.random() - 0.5) * hv.shake * 1.4;
    } else if (hv.mesh && !hv.tilted) {
      hv.mesh.position.x = 0;
      hv.mesh.rotation.z = 0;
    }

    // 若正在等 Stage B 加载，保持微微发脾气抖动
    if (hv.waitLoadHook && !hv.tilted && !hv.tilting && !shopAssets.readyB) {
      hv.shake = Math.max(hv.shake, 0.028);
    }

    // 距离与视角检测（只在自由探索状态 G.route === null 时触发）
    if (G.route) return;
    const dist = Math.hypot(me.p.x - hv.x, me.p.z - hv.z);

    // 1) 走近贩卖机：
    //    - 若已去过小店回来（亮格多一罐）：靠近看那一罐播 gf22（只一次）
    //    - 否则若是第二圈自然遇到（未从新面壁过来）：走近播 gf1（只一次）
    if (dist < 4.8) {
      if (G.once.gfDone) {
        if (!hv.sawCan && !hv.greeting && !busy() && !st.queue.length && G.T - st.lastEndT > 1.2 && dist < 3.4 && !G.once.gf22) { // 先把送客那句说完，再说那一罐
          hv.sawCan = true;
          G.once.gf22 = 1;
          enqueueLine('gf22', { once: true, gap: 0.3 });
        }
      } else if (!hv.fromWall && !hv.approached && !st.played.has('gf1')) {
        hv.approached = true;
        enqueueLine('gf1', { once: true, gap: 0.25 });
      }
    }

    // 2) 未歪倒时试图绕到机器侧面/背后张望（gf4）
    if (!hv.tilted && !G.once.gfDone && !hv.peeked && dist < 2.25 && Math.abs(me.p.z - hv.z) > 0.72 && Math.abs(me.p.x - hv.side * 5.6) < 0.95) {
      hv.peeked = true;
      enqueueLine('gf4', { once: true, gap: 0.15, now: true });
    }

    // 3) 歪倒后挤进背后墙缝 -> 进入归帆杂货小店
    if (hv.tilted && !hv.entering) {
      const inCrackX = hv.side > 0 ? me.p.x > 5.72 : me.p.x < -5.72;
      if (inCrackX && Math.abs(me.p.z - hv.z) < 0.78) {
        beginEnterShop(hv);
      }
    }
  };

  // 回程结束后的走廊收尾语音入口
  const onReturnedToHall = ({ side, z, quickLeave, firstDone, mid }) => {
    const hv = mountHallVending({ side, z, fromWall: true });
    if (hv) hv.greeting = true;
    G.still = 0;
    if (hv && hv.overlay) hv.overlay.setLit(true);
    // 玩家站在贩卖机前 1.8m，面向机器
    me.p.set(side * (6.0 - 2.15), 0, z);
    me.yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    me.pitch = -0.02;
    me.on = true;
    run(function* () {
      yield fade(0, 0.65, '#e8e4da');
      const here = inHall(z), ran = mid && !(quickLeave && /^gf(6|30)$/.test(mid)) ? pickRun(mid) : null, sorry = firstDone && !st.played.has('gf20');
      if (ran) {
        enqueueLine(ran, { once: true, gap: 0.1, check: here });
        if (sorry) enqueueLine('gf20', { once: true, gap: 1.5, life: 30, check: here }); // 埋怨完，走廊一静，他又后悔了
      } else if (quickLeave) {
        enqueueLine('gf21', { once: true, gap: 0.2, check: here });
      } else if (sorry) {
        enqueueLine('gf20', { once: true, gap: 0.3, check: here });
      } else {
        enqueueLine('gf24', { gap: 0.3, check: here });
      }
      if (hv) hv.greeting = false;
    }());
  };

  // =========================================================================
  // 导出接口（含无侵入测试观测钩子 debug）
  // =========================================================================
  return {
    ready: audioComplete,
    wall,
    run: wall,
    hall,
    watch,
    onReturnedToHall,
    debug: {
      st,
      sfx,
      shopAssets,
      loadStageA,
      loadStageB,
      pressSoldOut: () => st.hallVend && onPressSoldOut(st.hallVend),
      pressSoldOut: () => st.hallVend && onPressSoldOut(st.hallVend),
      enterShopNow: () => st.hallVend && beginEnterShop(st.hallVend),
      forceShopAction: act => {
        const ss = st.shopState;
        if (!ss) return false;
        if (ss.act && ss.act[act]) { ss.act[act](); return true; }
        if (act === 'night') { ss.closedByHost = true; ss.hourTarget = 1; shopAssets.hour.value = 1; ss.hourCur = 1; return true; }
        if (act === 'naturalNight') { ss.naturalNight = true; ss.hourTarget = 1; shopAssets.hour.value = 1; ss.hourCur = 1; return true; }
        if (act === 'day') { ss.naturalNight = false; ss.closedByHost = false; ss.hourTarget = 0; shopAssets.hour.value = 0; ss.hourCur = 0; return true; }
        if (act === 'openDoor') { ss.doorOpen = true; ss.doorTarget = 1; ss.doorAmt = 1; const sl = shopAssets.world[shopAssets.layout.door.node]; if (sl) { sl.position.fromArray(shopAssets.layout.door.closed); sl.position.x -= shopAssets.layout.door.travel; } return true; }
        if (act === 'closeDoor') { ss.doorOpen = false; ss.doorTarget = 0; ss.doorAmt = 0; const sl = shopAssets.world[shopAssets.layout.door.node]; if (sl) sl.position.fromArray(shopAssets.layout.door.closed); return true; }
        return false;
      }
    }
  };
};
