(() => {
'use strict';

const CORR = window.CORR = {
  ready: false,
  loading: false,
  corridor: null,
  props: null,
  envMap: null,
  hallMat: null,
  starBrass: null,
  starEnamel: null,
  keepMats: new Set(),
  keepTexs: new Set(),
  keepGeos: new Set(),
  onReady: null,
  lightCfg: {
    hemiIntensity: 1.48,
    hemiColor: 0xfdfdfd,
    hemiGround: 0xdad5cc,
    sunIntensity: 0.46,
    sunColor: 0xfff8ee,
    sunDir: [0.0, 0.22, 0.975],
    envHall: 0.16,
    envGoods: 0.56,
    envNum: 0.18,
    emissiveHall: 1.25,
    hallColor: [0.97, 0.98, 1.0],
    joineryColor: [0.93, 0.97, 0.99]
  }
};

let loadPromise = null;

function makeEnvMap(T3, renderer) {
  if (!renderer || !T3.PMREMGenerator) return null;
  try {
    const pmrem = new T3.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const s = new T3.Scene();
    s.background = new T3.Color(0xcbc6bc);
    const room = new T3.Mesh(
      new T3.BoxGeometry(16, 6, 24),
      new T3.MeshBasicMaterial({ color: 0xd6d1c6, side: T3.BackSide })
    );
    s.add(room);
    const floor = new T3.Mesh(
      new T3.PlaneGeometry(16, 24),
      new T3.MeshBasicMaterial({ color: 0xb6b1a7 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.95;
    s.add(floor);
    const stripGeo = new T3.PlaneGeometry(2.2, 18);
    const stripWarm = new T3.MeshBasicMaterial({ color: 0xfff5e0 });
    const stripCool = new T3.MeshBasicMaterial({ color: 0xf8fafc });
    for (const x of [-4.5, -1.4, 1.4, 4.5]) {
      const m = new T3.Mesh(stripGeo, x > 0 ? stripWarm : stripCool);
      m.rotation.x = Math.PI / 2;
      m.position.set(x, 2.95, 0);
      s.add(m);
    }
    const key = new T3.Mesh(
      new T3.PlaneGeometry(4, 3),
      new T3.MeshBasicMaterial({ color: 0xfff2dc })
    );
    key.position.set(-3, 1.2, 6);
    key.lookAt(0, 0, 0);
    s.add(key);
    const rt = pmrem.fromScene(s, 0.045);
    const tex = rt.texture;
    CORR.keepTexs.add(tex);
    s.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    pmrem.dispose();
    return tex;
  } catch (e) {
    return null;
  }
}

async function decodeImage(bytes, mime) {
  const blob = new Blob([bytes], { type: mime || 'image/webp' });
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(blob);
    } catch (e) {}
  }
  return await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = err => { URL.revokeObjectURL(url); reject(err); };
    img.src = url;
  });
}

async function parseGLB(T3, arrayBuffer, envMap, maxAniso) {
  const dv = new DataView(arrayBuffer);
  if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('Bad GLB magic');
  const jsonLen = dv.getUint32(12, true);
  const jsonStr = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer, 20, jsonLen));
  const gltf = JSON.parse(jsonStr);
  const binChunkStart = 20 + jsonLen;
  const binStart = binChunkStart + 8;

  const images = await Promise.all((gltf.images || []).map(im => {
    const bv = gltf.bufferViews[im.bufferView];
    const off = binStart + (bv.byteOffset || 0);
    const slice = new Uint8Array(arrayBuffer, off, bv.byteLength);
    return decodeImage(slice, im.mimeType);
  }));

  const texCache = new Map();
  function getTex(texInfo, isSRGB) {
    if (!texInfo || texInfo.index === undefined) return null;
    const key = texInfo.index + (isSRGB ? '_s' : '_l');
    if (texCache.has(key)) return texCache.get(key);
    const td = gltf.textures[texInfo.index];
    const imgIdx = (td.extensions && td.extensions.EXT_texture_webp && td.extensions.EXT_texture_webp.source !== undefined)
      ? td.extensions.EXT_texture_webp.source
      : td.source;
    const tex = new T3.Texture(images[imgIdx]);
    tex.flipY = false;
    tex.colorSpace = isSRGB ? T3.SRGBColorSpace : T3.NoColorSpace;
    const smp = td.sampler !== undefined && gltf.samplers ? gltf.samplers[td.sampler] : null;
    const wrapMap = { 33071: T3.ClampToEdgeWrapping, 33648: T3.MirroredRepeatWrapping, 10497: T3.RepeatWrapping };
    tex.wrapS = smp && wrapMap[smp.wrapS] ? wrapMap[smp.wrapS] : T3.RepeatWrapping;
    tex.wrapT = smp && wrapMap[smp.wrapT] ? wrapMap[smp.wrapT] : T3.RepeatWrapping;
    tex.magFilter = T3.LinearFilter;
    tex.minFilter = T3.LinearMipmapLinearFilter;
    tex.anisotropy = Math.min(4, maxAniso || 4);
    tex.needsUpdate = true;
    CORR.keepTexs.add(tex);
    texCache.set(key, tex);
    return tex;
  }

  const CTYPE = {
    5120: [Int8Array, 1],
    5121: [Uint8Array, 1],
    5122: [Int16Array, 2],
    5123: [Uint16Array, 2],
    5125: [Uint32Array, 4],
    5126: [Float32Array, 4]
  };
  const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

  const accCache = new Map();
  function getAccessor(idx) {
    if (accCache.has(idx)) return accCache.get(idx);
    const a = gltf.accessors[idx];
    const bv = gltf.bufferViews[a.bufferView];
    const [Arr, bpc] = CTYPE[a.componentType];
    const ncomp = NCOMP[a.type];
    const bvOff = binStart + (bv.byteOffset || 0);
    const aOff = a.byteOffset || 0;
    const stride = bv.byteStride || 0;
    const elemBytes = bpc * ncomp;
    let attr;
    if (stride && stride !== elemBytes) {
      const ibArr = new Arr(arrayBuffer, bvOff, Math.floor(bv.byteLength / bpc));
      const ib = new T3.InterleavedBuffer(ibArr, stride / bpc);
      attr = new T3.InterleavedBufferAttribute(ib, ncomp, aOff / bpc, !!a.normalized);
    } else {
      const arr = new Arr(arrayBuffer, bvOff + aOff, a.count * ncomp);
      attr = new T3.BufferAttribute(arr, ncomp, !!a.normalized);
    }
    accCache.set(idx, attr);
    return attr;
  }

  const matCache = new Map();
  function getMat(matIdx, hasColor) {
    const key = matIdx + '_' + (hasColor ? 1 : 0);
    if (matCache.has(key)) return matCache.get(key);
    const md = gltf.materials[matIdx] || {};
    const pbr = md.pbrMetallicRoughness || {};
    const bcf = pbr.baseColorFactor || [1, 1, 1, 1];
    const unlit = !!(md.extensions && md.extensions.KHR_materials_unlit);
    const name = md.name || '';
    let mat;
    if (unlit) {
      const col = new T3.Color().setRGB(bcf[0], bcf[1], bcf[2]);
      mat = new T3.MeshBasicMaterial({
        color: col,
        map: getTex(pbr.baseColorTexture, true),
        transparent: md.alphaMode === 'BLEND',
        opacity: bcf[3],
        depthWrite: md.alphaMode !== 'BLEND',
        side: md.doubleSided ? T3.DoubleSide : T3.FrontSide,
        vertexColors: !!hasColor
      });
    } else {
      const tint = name === 'Hall'
        ? CORR.lightCfg.hallColor
        : name === 'Joinery'
          ? CORR.lightCfg.joineryColor
          : null;
      const baseCol = new T3.Color().setRGB(
        bcf[0] * (tint ? tint[0] : 1),
        bcf[1] * (tint ? tint[1] : 1),
        bcf[2] * (tint ? tint[2] : 1)
      );
      const opts = {
        color: baseCol,
        roughness: pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 1,
        metalness: pbr.metallicFactor !== undefined ? pbr.metallicFactor : 1,
        transparent: md.alphaMode === 'BLEND',
        opacity: bcf[3],
        depthWrite: md.alphaMode !== 'BLEND',
        side: md.doubleSided ? T3.DoubleSide : T3.FrontSide,
        vertexColors: !!hasColor
      };
      if (pbr.baseColorTexture) opts.map = getTex(pbr.baseColorTexture, true);
      if (pbr.metallicRoughnessTexture) {
        const mr = getTex(pbr.metallicRoughnessTexture, false);
        opts.metalnessMap = mr;
        opts.roughnessMap = mr;
      }
      if (md.normalTexture) {
        opts.normalMap = getTex(md.normalTexture, false);
        const sc = md.normalTexture.scale !== undefined ? md.normalTexture.scale : 1;
        opts.normalScale = new T3.Vector2(sc, sc);
      }
      if (md.emissiveTexture || md.emissiveFactor) {
        const ef = md.emissiveFactor || [0, 0, 0];
        opts.emissive = new T3.Color().setRGB(ef[0], ef[1], ef[2]);
        if (md.emissiveTexture) {
          opts.emissiveMap = getTex(md.emissiveTexture, true);
          opts.emissiveIntensity = name === 'Hall' ? CORR.lightCfg.emissiveHall : 1.0;
        }
      }
      if (envMap && md.alphaMode !== 'BLEND') {
        opts.envMap = envMap;
        opts.envMapIntensity = name === 'Hall'
          ? CORR.lightCfg.envHall
          : name === 'Numbers'
            ? CORR.lightCfg.envNum
            : CORR.lightCfg.envGoods;
      }
      mat = new T3.MeshStandardMaterial(opts);
    }
    mat.name = name;
    mat.userData.corrMat = true;
    CORR.keepMats.add(mat);
    matCache.set(key, mat);
    return mat;
  }

  const meshes = (gltf.meshes || []).map(m => m.primitives.map(p => {
    const geo = new T3.BufferGeometry();
    if (p.attributes.POSITION !== undefined) geo.setAttribute('position', getAccessor(p.attributes.POSITION));
    if (p.attributes.NORMAL !== undefined) geo.setAttribute('normal', getAccessor(p.attributes.NORMAL));
    if (p.attributes.TEXCOORD_0 !== undefined) geo.setAttribute('uv', getAccessor(p.attributes.TEXCOORD_0));
    const hasColor = p.attributes.COLOR_0 !== undefined;
    if (hasColor) geo.setAttribute('color', getAccessor(p.attributes.COLOR_0));
    if (p.indices !== undefined) geo.setIndex(getAccessor(p.indices));
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    geo.userData.keep = true;
    CORR.keepGeos.add(geo);
    const mat = getMat(p.material !== undefined ? p.material : 0, hasColor);
    const mesh = new T3.Mesh(geo, mat);
    mesh.userData.keep = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
  }));

  function buildNode(i) {
    const n = gltf.nodes[i];
    const prims = n.mesh !== undefined ? meshes[n.mesh].map(m => {
      const c = m.clone();
      c.userData.keep = true;
      return c;
    }) : [];
    const obj = prims.length === 1 ? prims[0] : new T3.Group();
    if (prims.length > 1) obj.add(...prims);
    obj.name = n.name || '';
    obj.userData.keep = true;
    if (n.translation) obj.position.fromArray(n.translation);
    if (n.rotation) obj.quaternion.fromArray(n.rotation);
    if (n.scale) obj.scale.fromArray(n.scale);
    for (const ch of n.children || []) obj.add(buildNode(ch));
    return obj;
  }

  const root = new T3.Group();
  const sceneIdx = gltf.scene !== undefined ? gltf.scene : 0;
  for (const ni of gltf.scenes[sceneIdx].nodes) root.add(buildNode(ni));
  root.traverse(o => {
    if (!o.isMesh) return;
    if (o.name === 'Jug') o.renderOrder = 2;
    if (o.name === 'WaterLevel') o.renderOrder = 1;
    if (o.material && o.material.transparent) o.material.depthWrite = false;
  });
  return root;
}

CORR.load = (T3, renderer) => {
  if (loadPromise) return loadPromise;
  if (typeof fetch !== 'function' || /^file:/i.test(location.protocol)) {
    return Promise.resolve(false);
  }
  CORR.loading = true;
  const maxAniso = renderer && renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 4;
  loadPromise = Promise.all([
    fetch('corridor.glb?45438598').then(r => { if (!r.ok) throw new Error('corridor.glb ' + r.status); return r.arrayBuffer(); }),
    fetch('props.glb?846e91dd').then(r => { if (!r.ok) throw new Error('props.glb ' + r.status); return r.arrayBuffer(); })
  ]).then(async ([cb, pb]) => {
    const envMap = makeEnvMap(T3, renderer);
    CORR.envMap = envMap;
    const [corridor, props] = await Promise.all([
      parseGLB(T3, cb, envMap, maxAniso),
      parseGLB(T3, pb, envMap, maxAniso)
    ]);
    CORR.corridor = corridor;
    CORR.props = props;
    corridor.traverse(o => {
      if (!CORR.hallMat && o.isMesh && o.material && o.material.name === 'Hall') CORR.hallMat = o.material;
    });
    initStarMaterials(T3, envMap, maxAniso);
    CORR.ready = true;
    CORR.loading = false;
    if (typeof CORR.onReady === 'function') {
      try { CORR.onReady(); } catch (e) {}
    }
    return true;
  }).catch(err => {
    console.warn('[CORR] load failed, using fallback hall:', err);
    CORR.loading = false;
    return false;
  });
  return loadPromise;
};

function makeTransparentText(T3, lines, w, h, resW = 1024) {
  const c = document.createElement('canvas');
  c.width = resW;
  c.height = Math.max(64, Math.round(resW * h / w));
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const [s, y, size, col, wt] of lines) {
    g.fillStyle = col || '#2b2a28';
    g.font = `${wt || 600} ${size * c.height}px "Helvetica Neue", Arial, "Microsoft YaHei", sans-serif`;
    const mw = g.measureText(s).width || 1;
    const k = Math.min(1, c.width * 0.94 / mw);
    g.save();
    g.translate(c.width / 2, y * c.height);
    g.scale(k, k);
    g.fillText(s, 0, 0);
    g.restore();
  }
  const tex = new T3.CanvasTexture(c);
  tex.colorSpace = T3.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new T3.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const mesh = new T3.Mesh(new T3.PlaneGeometry(w, h), mat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function cloneNode(lib, name) {
  const src = lib.getObjectByName(name);
  if (!src) return null;
  const c = src.clone(true);
  c.traverse(o => {
    o.userData.keep = true;
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  return c;
}

CORR.makeDoor = (T3, { w = 1.15, h = 2.25, text = null, isEnd = false, isBack = false, openFn } = {}) => {
  if (!CORR.ready) return null;
  const lib = CORR.corridor;
  const g = new T3.Group();
  const sx = w / 1.15, sy = h / 2.25, sz = Math.min(1, Math.min(sx, sy));

  const prefix = isBack ? 'Return' : 'End';
  const zShift = isBack ? -0.20 : -0.08;

  const frame = cloneNode(lib, prefix + 'Frame');
  if (frame) {
    frame.position.set(0, 0, (0.10 + zShift) * sz);
    frame.scale.set(sx, sy, sz);
    g.add(frame);
  }

  const leaf = cloneNode(lib, prefix + 'Leaf');
  if (leaf) {
    const lz = isBack ? (0.232 + zShift) : (0.048 + zShift);
    leaf.position.set(-0.575 * sx, 0, lz * sz);
    leaf.scale.set(sx, sy, sz);
    g.add(leaf);
  }

  let leak = null;
  if (isEnd || isBack) {
    leak = cloneNode(lib, prefix + 'Leak');
    if (leak) {
      leak.position.set(0, 0, (0.10 + zShift) * sz);
      leak.scale.set(sx, sy, sz);
      g.add(leak);
    }
  }

  if (text || isBack) {
    const plaque = cloneNode(lib, prefix + 'Plaque');
    if (plaque) {
      const py = isBack ? 2.68 : 2.59;
      plaque.position.set(0, py * sy, (0.10 + zShift) * sz);
      plaque.scale.set(sx, sy, sz);
      g.add(plaque);
      let lbl;
      if (isBack) {
        lbl = makeTransparentText(T3, [
          ['前面的章节', 0.36, 0.42, '#2b2a28', 700],
          ['EARLIER CHAPTERS', 0.78, 0.20, '#6d6860', 600]
        ], 1.38, 0.36, 1024);
      } else {
        const zh = { 'THE END': '终点', DOOR: '门', 'ALSO DOOR': '也是门', 'NONE OF THESE': '都不是' }[text];
        lbl = makeTransparentText(
          T3,
          zh ? [[zh, 0.36, 0.46, '#2b2a28', 700], [text, 0.78, 0.24, '#6d6860', 600]] : [[text, 0.53, 0.58, '#2b2a28', 700]],
          0.94, 0.29, 1024
        );
      }
      lbl.position.set(0, 0, 0.0385);
      plaque.add(lbl);
      g.plaque = plaque;
    }
  }

  g.leaf = leaf || new T3.Group();
  g.w = w;
  g.h = h;
  g._leak = leak;
  g.syncLeak = () => {
    if (!leak) return;
    const lf = g.leaf;
    leak.visible = !!lf.visible && Math.abs(lf.rotation.y) < 0.002 && Math.abs(lf.rotation.x) < 0.002;
  };
  g.syncLeak();
  if (openFn) {
    g.open = (a = 1.75, d = 1.1) => openFn(g, a, d);
  }
  return g;
};

CORR.makeBoard = (T3, initialVal) => {
  if (!CORR.ready) return null;
  const g = cloneNode(CORR.props, 'Counter');
  if (!g) return null;
  g.position.set(0, 0, 0);
  g.rotation.set(0, 0, 0);

  const head = makeTransparentText(T3, [
    ['AFFIRMATION FIRST', 0.52, 0.62, '#f0ede6', 700]
  ], 1.31, 0.13, 1024);
  head.position.set(0, 2.142, 0.0405);
  g.add(head);

  const foot = makeTransparentText(T3, [
    ['DAYS SINCE LAST “NO”', 0.32, 0.32, '#34322e', 600],
    ['距上次说“不”已有天数', 0.75, 0.25, '#6b675f', 500]
  ], 1.30, 0.20, 1024);
  foot.position.set(0, 1.382, 0.0385);
  g.add(foot);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const firstDigit = g.getObjectByName('Digit0Top');
  const origMat = firstDigit ? firstDigit.material : null;
  let liveMat = null;

  g.set = v => {
    const s = String(v);
    if (s === '4380' && origMat) {
      g.traverse(o => {
        if (o.isMesh && o.name.startsWith('Digit')) o.material = origMat;
      });
      return;
    }
    const c = canvas.getContext('2d');
    c.fillStyle = '#edeae2';
    c.fillRect(0, 0, 1024, 512);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#32312d';
    if (s.length === 4) {
      c.font = 'bold 345px "Helvetica Neue", Arial, sans-serif';
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(128 + i * 256, 267);
        c.scale(0.84, 1);
        c.fillText(s[i], 0, 0, 230);
        c.restore();
      }
    } else if (s.length < 4 && /^\d+$/.test(s)) {
      c.font = 'bold 345px "Helvetica Neue", Arial, sans-serif';
      const pad = 4 - s.length;
      for (let i = 0; i < s.length; i++) {
        c.save();
        c.translate(128 + (pad + i) * 256, 267);
        c.scale(0.84, 1);
        c.fillText(s[i], 0, 0, 230);
        c.restore();
      }
    } else {
      c.font = 'bold 275px "Helvetica Neue", Arial, sans-serif';
      c.fillText(s, 512, 260, 950);
    }
    const map = new T3.CanvasTexture(canvas);
    map.flipY = false;
    map.colorSpace = T3.SRGBColorSpace;
    map.anisotropy = 4;
    if (!liveMat) {
      liveMat = origMat.clone();
      liveMat.userData.liveCounter = true;
      liveMat.userData.corrMat = false;
    } else if (liveMat.map) {
      liveMat.map.dispose();
    }
    liveMat.map = map;
    liveMat.needsUpdate = true;
    g.traverse(o => {
      if (o.isMesh && o.name.startsWith('Digit')) o.material = liveMat;
    });
  };
  g.set(initialVal);
  return g;
};

CORR.buildHall = (T3, W, H, M, opts = {}) => {
  if (!CORR.ready) return false;
  const Ln = H.Ln;
  const HX = 6, HH = 4.6;
  const lib = CORR.corridor;
  const count = Math.ceil((Ln + 5) / 5);
  const m4 = new T3.Matrix4();
  const tmpM = new T3.Matrix4();
  const zeroM = new T3.Matrix4().makeScale(0, 0, 0);

  // Collect instanced batches for floor, ceiling, and side walls
  const floorList = [];
  const ceilBatches = new Map();
  const wallBatches = new Map();
  const wallRefs = [];
  const ceilBays = [];

  const floorSrc = lib.getObjectByName('Floor_A');
  const sharedHoleProxyGeo = new T3.BoxGeometry(0.2, HH, 4.988);
  sharedHoleProxyGeo.userData.keep = true;
  CORR.keepGeos.add(sharedHoleProxyGeo);

  for (let j = 0; j < count; j++) {
    const bay = lib.getObjectByName('Bay_' + 'ABCD'[j % 4]);
    const depth = Math.min(5, 5 + Ln - 5 * j);
    const segZ = 5 - 5 * j - depth / 2;
    const sz = depth / 5;

    // Floor instance
    floorList.push(new T3.Matrix4().makeScale(1, 1, sz).setPosition(0, 0, segZ));

    // Ceiling instance (relative to H.ceil at y = HH)
    const ceilObj = bay.children.find(o => o.name.startsWith('Ceiling_'));
    if (ceilObj) {
      if (!ceilBatches.has(ceilObj.geometry)) ceilBatches.set(ceilObj.geometry, { o: ceilObj, list: [] });
      const b = ceilBatches.get(ceilObj.geometry);
      const idx = b.list.length;
      const mat = new T3.Matrix4().makeScale(1, 1, sz).setPosition(0, 0, segZ);
      b.list.push(mat);
      ceilBays.push({ geo: ceilObj.geometry, idx, segZ, depth, hidden: false });
    }

    // Side walls (West = -1, East = +1)
    for (const s of [-1, 1]) {
      const prefix = s < 0 ? 'West_' : 'East_';
      const wObj = bay.children.find(o => o.name.startsWith(prefix));
      if (!wObj) continue;
      if (!wallBatches.has(wObj.geometry)) wallBatches.set(wObj.geometry, { o: wObj, list: [] });
      const b = wallBatches.get(wObj.geometry);
      const idx = b.list.length;
      const localMat = new T3.Matrix4().makeScale(1, 1, sz).multiply(
        new T3.Matrix4().makeRotationY(s < 0 ? Math.PI / 2 : -Math.PI / 2)
      );
      const p = new T3.Group();
      p.position.set(s * (HX + 0.1), 0, segZ);
      p.updateMatrix();
      W.add(p);

      // Hidden proxy only on left wall around z = -12.5 so PLAY_after.carveHallWallHole works seamlessly
      let holeProxy = null;
      if (s === -1 && Math.abs(segZ - (-12.5)) < 4 && Math.abs(depth - 5) < 0.01) {
        holeProxy = new T3.Mesh(sharedHoleProxyGeo, M.wall);
        holeProxy.position.set(0, HH / 2, 0);
        holeProxy.visible = false;
        holeProxy.userData.keep = true;
        holeProxy.userData._holeProxy = true;
        p.add(holeProxy);
      }

      const instM = p.matrix.clone().multiply(localMat);
      b.list.push(instM);

      const rec = {
        p, s, z: segZ,
        _inst: {
          geo: wObj.geometry,
          mesh: null,
          idx,
          localMat,
          holeProxy,
          initChildCount: p.children.length,
          px: p.position.x, py: p.position.y, pz: p.position.z,
          rx: 0, ry: 0, rz: 0,
          vis: true,
          hidden: false
        }
      };
      H.walls.push(rec);
      wallRefs.push(rec);
    }
  }

  // Create Floor InstancedMesh
  const floorIM = new T3.InstancedMesh(floorSrc.geometry, floorSrc.material, floorList.length);
  floorIM.name = 'NewFloor';
  floorIM.userData.keep = true;
  floorIM.castShadow = false;
  floorIM.receiveShadow = false;
  floorList.forEach((m, i) => floorIM.setMatrixAt(i, m));
  floorIM.instanceMatrix.needsUpdate = true;
  floorIM.computeBoundingSphere();
  W.add(floorIM);
  H._newFloor = floorIM;

  // Create Side Wall InstancedMeshes
  const wallGeoToMesh = new Map();
  H._wallBatches = [];
  for (const [geo, { o, list }] of wallBatches.entries()) {
    const im = new T3.InstancedMesh(geo, o.material, list.length);
    im.name = 'NewWall_' + o.name;
    im.userData.keep = true;
    im.castShadow = false;
    im.receiveShadow = false;
    im.frustumCulled = false;
    list.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    W.add(im);
    wallGeoToMesh.set(geo, im);
    H._wallBatches.push(im);
  }
  for (const rec of wallRefs) rec._inst.mesh = wallGeoToMesh.get(rec._inst.geo);

  // Create Ceiling Group (H.ceil at y = HH) + InstancedMeshes
  const cg = new T3.Group();
  cg.position.y = HH;
  const ceilGeoToMesh = new Map();
  H._ceilBatches = [];
  for (const [geo, { o, list }] of ceilBatches.entries()) {
    const im = new T3.InstancedMesh(geo, o.material, list.length);
    im.name = 'NewCeil_' + o.name;
    im.userData.keep = true;
    im.castShadow = false;
    im.receiveShadow = false;
    im.frustumCulled = false;
    list.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    cg.add(im);
    ceilGeoToMesh.set(geo, im);
    H._ceilBatches.push(im);
  }
  for (const b of ceilBays) b.mesh = ceilGeoToMesh.get(b.geo);
  W.add(cg);
  H.ceil = cg;

  // Front wall (EndWall + EndContact) in H.walls
  const fr = new T3.Group();
  fr.position.set(0, 0, -Ln - 0.1);
  const endWall = cloneNode(lib, 'EndWall');
  const endContact = cloneNode(lib, 'EndContact');
  if (endWall) fr.add(endWall);
  if (endContact) fr.add(endContact);
  if (opts.nodoor) {
    const endFrame = cloneNode(lib, 'EndFrame');
    if (endFrame) fr.add(endFrame);
  }
  W.add(fr);
  H.walls.push({ p: fr, s: 0, z: -Ln, front: 1 });

  // Back wall (ReturnWall + ReturnContact + plug if backDoor not mounted)
  const bk = new T3.Group();
  bk.position.set(0, 0, 5.1);
  const bkIn = new T3.Group();
  bkIn.rotation.y = Math.PI;
  const retWall = cloneNode(lib, 'ReturnWall');
  const retContact = cloneNode(lib, 'ReturnContact');
  if (retWall) bkIn.add(retWall);
  if (retContact) bkIn.add(retContact);
  // Flush plaster plug covering Return doorway when backDoor() is NOT used
  const plug = new T3.Mesh(new T3.BoxGeometry(1.38, 2.38, 0.16), M.wall);
  plug.position.set(0, 1.19, 0.0);
  plug.castShadow = false;
  plug.receiveShadow = false;
  bkIn.add(plug);
  bk.add(bkIn);
  W.add(bk);
  H._bkPlug = plug;
  H.walls.push({ p: bk, s: 0, z: 5.1, back: 1 });

  // Hidden old floor H.F + H.n (shown only when walls fall for exterior ground or during nofloor shatter)
  const n = [], cell = 2;
  for (let x = -34; x < 34; x += cell) {
    for (let z = 26; z > -Ln - 30; z -= cell) n.push([x + 1, z - 1]);
  }
  const F = new T3.InstancedMesh(new T3.BoxGeometry(cell, 0.16, cell), M.floor, n.length);
  n.forEach((p, i) => {
    const inside = Math.abs(p[0]) < HX + 0.2 && p[1] < 5.2 && p[1] > -Ln - 0.2;
    m4.makeTranslation(p[0], inside ? -0.105 : -0.082, p[1]);
    F.setMatrixAt(i, m4);
  });
  F.instanceMatrix.needsUpdate = true;
  F.receiveShadow = true;
  F.castShadow = false;
  F.frustumCulled = false;
  F.visible = false;
  W.add(F);
  H.F = F;
  H.n = n;

  // Invisible H.path placeholders (for PLAY_mood.installTm9LazyFloor)
  H.path = new T3.Group();
  W.add(H.path);
  if (!opts.nopath) {
    for (let z = 3; z > -Ln; z -= 2.2) {
      const dummy = new T3.Object3D();
      dummy.position.set(0, 0.008, z - 1.1);
      H.path.add(dummy);
    }
  }

  // Proxy H.cp / H.lp / H.cm / H.lm / H.pool for full API compatibility
  const cp = [];
  for (let x = -HX + 1; x < HX; x += 2) {
    for (let z = 4; z > -Ln - 1; z -= 2) cp.push([x, z]);
  }
  const lp = [];
  for (let j = 0; j < count; j++) {
    const depth = Math.min(5, 5 + Ln - 5 * j);
    const z = 5 - 5 * j - depth / 2;
    for (const x of [-5, -1, 1, 5]) lp.push([x, z]);
  }
  // Keep one z=4 entry for PLAY_mood no4 apple return compatibility
  lp.push([-1, 4], [1, 4]);

  const cm = new T3.InstancedMesh(new T3.BoxGeometry(1.985, 0.08, 1.985), M.panel, cp.length);
  cp.forEach((p, i) => { m4.makeTranslation(p[0], 0, p[1]); cm.setMatrixAt(i, m4); });
  cm.visible = false;
  cm.frustumCulled = false;
  cg.add(cm);

  const lm = new T3.InstancedMesh(new T3.BoxGeometry(1.5, 0.02, 0.5), M.lamp, lp.length);
  lp.forEach((p, i) => { m4.makeTranslation(p[0], -0.05, p[1]); lm.setMatrixAt(i, m4); });
  lm.visible = false;
  lm.frustumCulled = false;
  cg.add(lm);

  const pool = new T3.InstancedMesh(new T3.PlaneGeometry(0.01, 0.01), M.lamp, lp.length);
  pool.visible = false;
  pool.frustumCulled = false;

  // Intercept H.cm.setMatrixAt so ceiling holes punched in wallRoute/jumpRoute/after hide the overlapping new bay
  const origSetMatrixAt = cm.setMatrixAt.bind(cm);
  cm.setMatrixAt = (i, mat) => {
    origSetMatrixAt(i, mat);
    const ty = mat.elements[13];
    if (ty < -10 || ty > 100) {
      const q = cp[i];
      if (q) {
        for (const b of ceilBays) {
          if (!b.hidden && Math.abs(q[1] - b.segZ) <= b.depth * 0.52) {
            b.hidden = true;
            b.mesh.setMatrixAt(b.idx, zeroM);
            b.mesh.instanceMatrix.needsUpdate = true;
          }
        }
      }
    }
  };

  H.cm = cm;
  H.lm = lm;
  H.cp = cp;
  H.lp = lp;
  H.pool = pool;
  H.isNew = true;

  // Per-frame lightweight sync for instanced wall animations, floor collapse, and door leaks
  H.syncNew = stage => {
    for (let i = 0; i < wallRefs.length; i++) {
      const rec = wallRefs[i];
      const p = rec.p;
      const st = rec._inst;
      const holeCarved = p.children.length > st.initChildCount;
      const wantHidden = !p.visible || holeCarved;
      if (
        wantHidden !== st.hidden ||
        p.position.x !== st.px || p.position.y !== st.py || p.position.z !== st.pz ||
        p.rotation.x !== st.rx || p.rotation.y !== st.ry || p.rotation.z !== st.rz
      ) {
        st.hidden = wantHidden;
        st.px = p.position.x; st.py = p.position.y; st.pz = p.position.z;
        st.rx = p.rotation.x; st.ry = p.rotation.y; st.rz = p.rotation.z;
        if (wantHidden) {
          st.mesh.setMatrixAt(st.idx, zeroM);
        } else {
          p.updateMatrix();
          tmpM.copy(p.matrix).multiply(st.localMat);
          st.mesh.setMatrixAt(st.idx, tmpM);
        }
        st.mesh.instanceMatrix.needsUpdate = true;
      }
    }
    if (H.door && H.door.syncLeak) H.door.syncLeak();
    if (H.back && H.back.syncLeak) H.back.syncLeak();
    if (H._roomRightProxy && H._roomRightWall) H._roomRightWall.visible = H._roomRightProxy.visible;
    if (stage === 'nofloor') {
      if (floorIM.visible) floorIM.visible = false;
      if (!F.visible) F.visible = true;
    } else if (!H.solid) {
      if (!F.visible) F.visible = true;
    }
    if (pool.visible) pool.visible = false;
  };

  return true;
};

// ============================================================================
// Star materials (aged brass & grey enamel) + corridor-matched room builders
// ============================================================================
function initStarMaterials(T3, envMap, maxAniso) {
  const mkTex = (drawFn, isSRGB, size = 512) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    drawFn(c.getContext('2d'), size, size);
    const t = new T3.CanvasTexture(c);
    t.wrapS = t.wrapT = T3.RepeatWrapping;
    t.colorSpace = isSRGB ? T3.SRGBColorSpace : T3.NoColorSpace;
    t.anisotropy = Math.min(4, maxAniso || 4);
    t.needsUpdate = true;
    CORR.keepTexs.add(t);
    return t;
  };

  // Deterministic pseudo-random helper
  const h01 = n => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };

  // Aged brushed brass albedo (patinated warm antique brass, fine grain, no coarse wood-like stripes)
  const brassMap = mkTex((g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#c29a4c');
    grd.addColorStop(0.5, '#b88f41');
    grd.addColorStop(1, '#c79f52');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    // Subtle aged patina blotches
    for (let i = 0; i < 65; i++) {
      const cx = h01(i * 3.1) * w;
      const cy = h01(i * 7.3) * h;
      const rad = 28 + h01(i * 11.7) * 76;
      const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
      if (i % 3 === 0) {
        rg.addColorStop(0, 'rgba(242,216,152,0.11)');
        rg.addColorStop(1, 'rgba(242,216,152,0)');
      } else {
        rg.addColorStop(0, 'rgba(78,56,22,0.13)');
        rg.addColorStop(1, 'rgba(78,56,22,0)');
      }
      g.fillStyle = rg;
      g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    // Ultra-fine hairline metal brushing
    for (let i = 0; i < 1600; i++) {
      const x = h01(i * 13.7) * w;
      const y = h01(i * 29.3) * h;
      const len = 18 + h01(i * 5.9) * 58;
      g.fillStyle = i % 2 ? 'rgba(255,238,192,0.055)' : 'rgba(68,48,18,0.065)';
      g.fillRect(x, y, len, 1);
    }
    // Tiny antique tarnish speckles
    for (let i = 0; i < 420; i++) {
      const x = h01(i * 41.1) * w;
      const y = h01(i * 53.7) * h;
      const r = 0.8 + h01(i * 19.3) * 1.8;
      g.fillStyle = 'rgba(58,42,16,0.14)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }, true, 512);

  const brassRough = mkTex((g, w, h) => {
    g.fillStyle = '#565656';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const cx = h01(i * 3.1) * w;
      const cy = h01(i * 7.3) * h;
      const rad = 26 + h01(i * 11.7) * 70;
      const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
      rg.addColorStop(0, i % 3 === 0 ? 'rgba(30,30,30,0.22)' : 'rgba(175,175,175,0.24)');
      rg.addColorStop(1, 'rgba(90,90,90,0)');
      g.fillStyle = rg;
      g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 1200; i++) {
      const x = h01(i * 17.3) * w;
      const y = h01(i * 31.1) * h;
      g.fillStyle = i % 2 ? 'rgba(210,210,210,0.06)' : 'rgba(35,35,35,0.06)';
      g.fillRect(x, y, 22 + h01(i * 9.1) * 44, 1);
    }
  }, false, 512);

  // Smooth vitreous grey enamel albedo (deep industrial warm-grey glaze, subtle kiln mottling)
  const enamelMap = mkTex((g, w, h) => {
    g.fillStyle = '#787670';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 55; i++) {
      const cx = h01(i * 19.1) * w;
      const cy = h01(i * 37.3) * h;
      const rad = 32 + h01(i * 7.7) * 80;
      const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
      rg.addColorStop(0, i % 2 ? 'rgba(162,158,150,0.09)' : 'rgba(66,64,60,0.11)');
      rg.addColorStop(1, 'rgba(120,118,112,0)');
      g.fillStyle = rg;
      g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    // Delicate enamel pinhole & porcelain micro-flecks
    for (let i = 0; i < 500; i++) {
      const x = h01(i * 73.1) * w;
      const y = h01(i * 199.3) * h;
      g.fillStyle = i % 3 ? 'rgba(225,222,216,0.045)' : 'rgba(42,40,38,0.07)';
      g.fillRect(x, y, 1.5, 1.5);
    }
  }, true, 512);

  const enamelRough = mkTex((g, w, h) => {
    g.fillStyle = '#363636';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 45; i++) {
      const cx = h01(i * 23.7) * w;
      const cy = h01(i * 41.9) * h;
      const rad = 30 + h01(i * 13.3) * 65;
      const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
      rg.addColorStop(0, i % 2 ? 'rgba(95,95,95,0.16)' : 'rgba(20,20,20,0.16)');
      rg.addColorStop(1, 'rgba(54,54,54,0)');
      g.fillStyle = rg;
      g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
  }, false, 512);

  const brass = new T3.MeshStandardMaterial({
    color: 0xffffff,
    map: brassMap,
    roughnessMap: brassRough,
    bumpMap: brassRough,
    bumpScale: 0.0022,
    metalness: 0.86,
    roughness: 0.34,
    emissive: new T3.Color(0x3a2608),
    emissiveIntensity: 0.14,
    envMap: envMap || null,
    envMapIntensity: 1.22
  });
  brass.name = 'StarBrass';
  brass.userData.corrMat = true;

  const enamel = new T3.MeshStandardMaterial({
    color: 0xffffff,
    map: enamelMap,
    roughnessMap: enamelRough,
    metalness: 0.06,
    roughness: 0.22,
    envMap: envMap || null,
    envMapIntensity: 0.82
  });
  enamel.name = 'StarEnamel';
  enamel.userData.corrMat = true;

  CORR.starBrass = brass;
  CORR.starEnamel = enamel;
  CORR.keepMats.add(brass);
  CORR.keepMats.add(enamel);
}

CORR.makeStar = (T3, r = 0.34, lit = false) => {
  if (!CORR.ready || !CORR.starEnamel) return null;
  const s = new T3.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + Math.PI / 2;
    const q = i % 2 ? r * 0.46 : r;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
  }
  const geo = new T3.ExtrudeGeometry(s, {
    depth: 0.065,
    bevelEnabled: true,
    bevelSize: 0.020,
    bevelThickness: 0.020,
    bevelSegments: 4
  });
  geo.translate(0, 0, -0.025);
  // Normalize UVs to [0,1] for brushed brass / enamel texture
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (uv) {
    const inv = 1 / (r * 2.2);
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) * inv + 0.5, pos.getY(i) * inv + 0.5);
    }
    uv.needsUpdate = true;
  }
  const mesh = new T3.Mesh(geo, lit ? CORR.starBrass : CORR.starEnamel);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh._onMat = CORR.starBrass;
  mesh._offMat = CORR.starEnamel;
  return mesh;
};

// Sub-atlas UV helper matching corr/work/kit.py (2048 x 2048 Hall atlas)
const ATLAS = {
  white:   [10, 1836, 686, 64],
  gold:    [740, 1836, 227, 68],
  wall:    [8, 872, 1008, 928],
  flooruv: [8, 8, 2032, 848],
  ceiling: [1032, 872, 1000, 416],
  trim:    [1032, 1312, 1000, 128],
  lite:    [16, 1960, 372, 48],
  warm:    [490, 1960, 370, 48]
};

function atlasUV(reg, u, v) {
  return [(reg[0] + 0.5 + (reg[2] - 1) * u) / 2048, (reg[1] + 0.5 + (reg[3] - 1) * v) / 2048];
}

function makeRoomBuilder(T3) {
  const P = [], N = [], U = [], C = [];
  const pushV = (x, y, z, nx, ny, nz, u, v, r, g, b) => {
    P.push(x, y, z); N.push(nx, ny, nz); U.push(u, v); C.push(r, g, b, 1);
  };
  const quad = (p0, p1, p2, p3, n, uvs, cols) => {
    const vs = [p0, p1, p2, p3];
    const idx = [0, 1, 2, 0, 2, 3];
    for (const k of idx) {
      const p = vs[k], uv = uvs[k], c = cols ? cols[k] : [1, 1, 1];
      pushV(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], c[0], c[1], c[2]);
    }
  };
  const box = (cx, cy, cz, sx, sy, sz, reg, shade = 1) => {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const u0 = atlasUV(reg, 0.05, 0.95), u1 = atlasUV(reg, 0.95, 0.95), u2 = atlasUV(reg, 0.95, 0.05), u3 = atlasUV(reg, 0.05, 0.05);
    const uv4 = [u0, u1, u2, u3];
    const c = [[shade, shade, shade], [shade, shade, shade], [shade, shade, shade], [shade, shade, shade]];
    // +Z, -Z, +X, -X, +Y, -Y
    quad([cx-hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz+hz],[0,0,1],uv4,c);
    quad([cx+hx,cy-hy,cz-hz],[cx-hx,cy-hy,cz-hz],[cx-hx,cy+hy,cz-hz],[cx+hx,cy+hy,cz-hz],[0,0,-1],uv4,c);
    quad([cx+hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy+hy,cz-hz],[cx+hx,cy+hy,cz+hz],[1,0,0],uv4,c);
    quad([cx-hx,cy-hy,cz-hz],[cx-hx,cy-hy,cz+hz],[cx-hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz-hz],[-1,0,0],uv4,c);
    quad([cx-hx,cy+hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx+hx,cy+hy,cz-hz],[cx-hx,cy+hy,cz-hz],[0,1,0],uv4,c);
    quad([cx-hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz+hz],[cx-hx,cy-hy,cz+hz],[0,-1,0],uv4,c);
  };
  const finish = () => {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new T3.Float32BufferAttribute(N, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(U, 2));
    geo.setAttribute('color', new T3.Float32BufferAttribute(C, 4));
    geo.computeBoundingSphere();
    return geo;
  };
  return { quad, box, finish };
}

function lampShadeAt(x, y, z, lamps, roomBounds, isFloor, isCeil) {
  // Under-lamp pools + room edge/corner darkening matching corridor baked lighting
  let poolSum = 0;
  let best = 0;
  for (let i = 0; i < lamps.length; i++) {
    const l = lamps[i];
    const dx = x - l[0], dz = z - l[1];
    const d2 = dx * dx + dz * dz;
    const rad = isFloor ? 8.2 : isCeil ? 5.6 : 11.5;
    const w = Math.exp(-d2 / rad);
    if (w > best) best = w;
    poolSum += w;
  }
  const lit = Math.min(1.0, best * 0.85 + Math.min(0.30, (poolSum - best) * 0.35));
  const { x0, x1, z0, z1, h } = roomBounds;
  const ex = Math.min(x - x0, x1 - x);
  const ez = Math.min(z - z0, z1 - z);
  const edgeD = Math.max(0, Math.min(ex, ez));
  const edgeAO = 0.74 + 0.26 * Math.min(1, edgeD / 1.25);

  if (isFloor) {
    const val = Math.min(1.04, (0.76 + 0.30 * lit) * edgeAO);
    return [val, val, val];
  }
  if (isCeil) {
    const val = Math.min(0.99, (0.68 + 0.30 * lit) * (0.86 + 0.14 * Math.min(1, edgeD / 0.85)));
    return [val, val, val];
  }
  // Wall shading: brighter upper band directly below lamps, clear corner & floor/ceiling contact AO
  const cornerD = Math.min(
    Math.hypot(x - x0, z - z0), Math.hypot(x - x1, z - z0),
    Math.hypot(x - x0, z - z1), Math.hypot(x - x1, z - z1)
  );
  const cornerAO = 0.78 + 0.22 * Math.min(1, cornerD / 1.25);
  const footAO = 0.80 + 0.20 * Math.min(1, y / 0.50);
  const topAO = 0.86 + 0.14 * Math.min(1, (h - y) / 0.38);
  const lampBoost = 0.79 + 0.26 * lit * (0.28 + 0.72 * Math.min(1, y / Math.max(1.5, h * 0.70)));
  const val = Math.min(1.02, lampBoost * cornerAO * footAO * topAO);
  return [val, val, val];
}

// Split [a0, a1] into monotonic sub-intervals that NEVER cross any mirror fold (origin + k * period),
// guaranteeing exact 1:1 texel density and zero UV stretching/seams across mirrors.
function buildPeriodicSpans(a0, a1, period, origin, maxStep, uMin, uMax) {
  const cuts = [a0];
  const kStart = Math.floor((a0 - origin) / period) + 1;
  const kEnd = Math.ceil((a1 - origin) / period) - 1;
  for (let k = kStart; k <= kEnd; k++) {
    const c = origin + k * period;
    if (c > a0 + 1e-4 && c < a1 - 1e-4) cuts.push(c);
  }
  cuts.push(a1);

  const spans = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const s0 = cuts[i], s1 = cuts[i + 1];
    const mid = (s0 + s1) * 0.5;
    const segIdx = Math.floor((mid - origin) / period);
    const mirror = (((segIdx % 2) + 2) % 2) === 1;
    const sub = Math.max(1, Math.ceil((s1 - s0) / maxStep));
    for (let j = 0; j < sub; j++) {
      const p0 = s0 + (s1 - s0) * (j / sub);
      const p1 = s0 + (s1 - s0) * ((j + 1) / sub);
      const t0 = Math.max(0, Math.min(1, (p0 - (origin + segIdx * period)) / period));
      const t1 = Math.max(0, Math.min(1, (p1 - (origin + segIdx * period)) / period));
      const f0 = mirror ? (1 - t0) : t0;
      const f1 = mirror ? (1 - t1) : t1;
      spans.push([p0, p1, uMin + f0 * (uMax - uMin), uMin + f1 * (uMax - uMin)]);
    }
  }
  return spans;
}

// Build one corridor-matched interior wall mesh in local coordinates (origin at wall bottom-center, facing +Z)
function buildWallMesh(T3, len, h, lampsLocal, roomBounds, worldXform) {
  const b = makeRoomBuilder(T3);
  const dadoH = Math.min(1.077, h * 0.35);
  const dadoV = 1 - 1.077 / 4.6; // exact dado border in wall atlas

  // Center the 5m atlas tile on x = 0 ([-2.5, +2.5] is one seamless continuous panel with zero center seam!)
  const xSpans = buildPeriodicSpans(-len / 2, len / 2, 5.0, -2.5, 0.55, 0.015, 0.985);
  const yStops = [0, 0.145, 0.55, dadoH, dadoH + (h - dadoH) * 0.32, dadoH + (h - dadoH) * 0.68, h];

  for (let ix = 0; ix < xSpans.length; ix++) {
    const [a0, a1, u0, u1] = xSpans[ix];
    for (let iy = 0; iy < yStops.length - 1; iy++) {
      const y0 = yStops[iy], y1 = yStops[iy + 1];
      const mapV = y => y <= dadoH
        ? (1 - (y / dadoH) * (1.077 / 4.6))
        : (dadoV * (1 - (y - dadoH) / Math.max(0.1, h - dadoH)));
      const v0 = mapV(y0), v1 = mapV(y1);
      const uv00 = atlasUV(ATLAS.wall, u0, v0);
      const uv10 = atlasUV(ATLAS.wall, u1, v0);
      const uv11 = atlasUV(ATLAS.wall, u1, v1);
      const uv01 = atlasUV(ATLAS.wall, u0, v1);
      const colAt = (lx, ly) => {
        const wp = worldXform(lx, ly, 0);
        return lampShadeAt(wp[0], wp[1], wp[2], lampsLocal, roomBounds, false, false);
      };
      b.quad(
        [a0, y0, 0], [a1, y0, 0], [a1, y1, 0], [a0, y1, 0],
        [0, 0, 1],
        [uv00, uv10, uv11, uv01],
        [colAt(a0, y0), colAt(a1, y0), colAt(a1, y1), colAt(a0, y1)]
      );
    }
  }

  // Solid back thickness (0.2m) so wall is never paper-thin if seen from outside/falling
  b.box(0, h / 2, -0.105, len, h, 0.20, ATLAS.white, 0.58);

  // Corridor-matched 3D baseboard, dado chair-rail, and ceiling cornice (exact build.py skirt() proportions)
  b.box(0, 0.074, 0.014, len, 0.145, 0.028, ATLAS.trim, 0.96);
  b.box(0, 0.012, 0.029, len, 0.018, 0.006, ATLAS.white, 0.16);
  b.box(0, 0.145, 0.013, len, 0.014, 0.026, ATLAS.white, 0.62);
  b.box(0, dadoH, 0.006, len, 0.022, 0.013, ATLAS.white, 0.62);
  b.box(0, dadoH - 0.018, 0.004, len, 0.008, 0.008, ATLAS.white, 0.28);
  b.box(0, h - 0.032, 0.015, len, 0.062, 0.032, ATLAS.white, 0.72);
  b.box(0, h - 0.068, 0.006, len, 0.009, 0.015, ATLAS.white, 0.36);

  const mesh = new T3.Mesh(b.finish(), CORR.hallMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

// Build 1:1 corridor terrazzo floor with brass divider strips & under-lamp lighting
function buildFloorMesh(T3, x0, x1, z0, z1, lamps, roomBounds, hasRunner) {
  const b = makeRoomBuilder(T3);
  const w = x1 - x0, d = z1 - z0;

  let xSpans;
  if (hasRunner) {
    // Exact 1:1 corridor floor width (12m -> [0,1], center runner at x in [-1.1, +1.1])
    const nx = Math.max(10, Math.round(w * 2));
    xSpans = [];
    for (let ix = 0; ix < nx; ix++) {
      const ax0 = x0 + w * (ix / nx), ax1 = x0 + w * ((ix + 1) / nx);
      const u0 = Math.max(0.01, Math.min(0.99, (ax0 + 6) / 12));
      const u1 = Math.max(0.01, Math.min(0.99, (ax1 + 6) / 12));
      xSpans.push([ax0, ax1, u0, u1]);
    }
  } else {
    // Pure side terrazzo band (x in [1.35, 5.65] = 4.3m at exact 1:1 scale), centered at x=0, split at exact mirror folds!
    const sideU0 = (1.35 + 6) / 12, sideU1 = (5.65 + 6) / 12;
    xSpans = buildPeriodicSpans(x0, x1, 4.3, -2.15, 0.5, sideU0, sideU1);
  }
  // Exact 1:1 corridor floor depth (5m -> [0,1]), split at exact mirror folds!
  const zSpans = buildPeriodicSpans(z0, z1, 5.0, z1, 0.5, 0.02, 0.98);

  for (let ix = 0; ix < xSpans.length; ix++) {
    const [ax0, ax1, u0, u1] = xSpans[ix];
    for (let iz = 0; iz < zSpans.length; iz++) {
      const [az0, az1, v0, v1] = zSpans[iz];
      const c00 = lampShadeAt(ax0, 0, az0, lamps, roomBounds, true, false);
      const c10 = lampShadeAt(ax1, 0, az0, lamps, roomBounds, true, false);
      const c11 = lampShadeAt(ax1, 0, az1, lamps, roomBounds, true, false);
      const c01 = lampShadeAt(ax0, 0, az1, lamps, roomBounds, true, false);
      b.quad(
        [ax0, 0, az1], [ax1, 0, az1], [ax1, 0, az0], [ax0, 0, az0],
        [0, 1, 0],
        [atlasUV(ATLAS.flooruv, u0, v1), atlasUV(ATLAS.flooruv, u1, v1), atlasUV(ATLAS.flooruv, u1, v0), atlasUV(ATLAS.flooruv, u0, v0)],
        [c01, c11, c10, c00]
      );
    }
  }

  // Thin brass divider strips matching corridor deck()
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (hasRunner) {
    for (const bx of [-3.1, -2.1, -1.148, -1.1, 1.1, 1.148, 2.1, 3.1]) {
      if (bx > x0 + 0.1 && bx < x1 - 0.1) {
        b.box(bx, 0.00025, cz, Math.abs(bx) === 1.1 ? 0.008 : 0.004, 0.0006, d, ATLAS.gold, 0.88);
      }
    }
  } else {
    for (let bx = Math.ceil(x0 / 1.5) * 1.5; bx < x1 - 0.2; bx += 1.5) {
      b.box(bx, 0.00025, cz, 0.004, 0.0006, d, ATLAS.gold, 0.84);
    }
  }
  for (let bz = z0 + 1.25; bz < z1 - 0.15; bz += 1.25) {
    b.box(cx, 0.0002, bz, w, 0.0005, 0.004, ATLAS.gold, 0.84);
  }

  const mesh = new T3.Mesh(b.finish(), CORR.hallMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

// Build 1:1 corridor acoustic tile ceiling + 3D louvered emissive lamp fixtures
function buildCeilingMesh(T3, x0, x1, z0, z1, h, lamps, roomBounds) {
  const b = makeRoomBuilder(T3);
  const w = x1 - x0, d = z1 - z0;
  // Grid tiles at 1:1 scale (~2m x 1m, using corridor ceiling atlas region)
  const cols = Math.max(2, Math.round(w / 1.7));
  const rows = Math.max(2, Math.round(d / 1.0));
  const tw = w / cols, td = d / rows;

  for (let c = 0; c < cols; c++) {
    const ax0 = x0 + c * tw, ax1 = ax0 + tw;
    const uA = (c % 6) / 6, uB = ((c % 6) + 1) / 6;
    for (let r = 0; r < rows; r++) {
      const az0 = z0 + r * td, az1 = az0 + td;
      const vA = (r % 5) / 5, vB = ((r % 5) + 1) / 5;
      const c00 = lampShadeAt(ax0, h, az0, lamps, roomBounds, false, true);
      const c10 = lampShadeAt(ax1, h, az0, lamps, roomBounds, false, true);
      const c11 = lampShadeAt(ax1, h, az1, lamps, roomBounds, false, true);
      const c01 = lampShadeAt(ax0, h, az1, lamps, roomBounds, false, true);
      b.quad(
        [ax0, h, az0], [ax1, h, az0], [ax1, h, az1], [ax0, h, az1],
        [0, -1, 0],
        [atlasUV(ATLAS.ceiling, uA, vA), atlasUV(ATLAS.ceiling, uB, vA), atlasUV(ATLAS.ceiling, uB, vB), atlasUV(ATLAS.ceiling, uA, vB)],
        [c00, c10, c11, c01]
      );
      // Subtle tile seam rib
      if (c > 0) b.box(ax0, h - 0.003, (az0 + az1) / 2, 0.014, 0.006, td, ATLAS.white, 0.45);
      if (r > 0) b.box((ax0 + ax1) / 2, h - 0.003, az0, tw, 0.006, 0.014, ATLAS.white, 0.45);
    }
  }

  // Exact corridor 3D louvered ceiling lamp fixtures (build.py roof() lines 22-29)
  for (let i = 0; i < lamps.length; i++) {
    const lx = lamps[i][0], lz = lamps[i][1];
    b.box(lx, h - 0.011, lz, 1.55, 0.024, 0.55, ATLAS.white, 0.38);
    b.box(lx, h - 0.026, lz, 1.515, 0.012, 0.523, ATLAS.white, 0.94);
    b.box(lx, h - 0.033, lz, 1.468, 0.004, 0.482, ATLAS.white, 0.30);
    // Glowing diffuser mapped to ATLAS.lite -> uses hall3 emissive map!
    b.box(lx, h - 0.036, lz, 1.455, 0.003, 0.468, ATLAS.lite, 1.0);
    for (let j = 0; j < 11; j++) {
      b.box(lx + (j - 5) * 0.121, h - 0.047, lz, 0.009, 0.021, 0.47, ATLAS.white, 0.65);
    }
    b.box(lx, h - 0.046, lz, 1.46, 0.018, 0.009, ATLAS.white, 0.68);
  }

  const mesh = new T3.Mesh(b.finish(), CORR.hallMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

// Build H.room (the 5-star room behind the red door: 6.8 x 6.2 x 3.4)
CORR.buildStarRoom = (T3, W, H, M, x, z, starsFn) => {
  if (!CORR.ready || !CORR.hallMat) return null;
  const g = new T3.Group();
  g.position.set(x, 0, z);
  const w = 6.8, d = 6.2, h = 3.4;
  const bounds = { x0: -3.4, x1: 3.4, z0: -6.2, z1: 0, h };
  const lamps = [[-1.45, -3.15], [1.45, -3.15]];

  // 1) Floor (with corridor runner entering through the red door)
  g.add(buildFloorMesh(T3, -3.4, 3.4, -6.2, 0, lamps, bounds, true));

  // 2) Left wall (x = -3.4, facing +X)
  const leftW = buildWallMesh(T3, d, h, lamps, bounds, (lx, ly) => [-3.4, ly, -3.1 - lx]);
  leftW.position.set(-3.4, 0, -3.1);
  leftW.rotation.y = Math.PI / 2;
  g.add(leftW);

  // 3) Right wall (x = +3.4, facing -X) + invisible proxy for PLAY_sulk openRoomCornerGap
  const rightW = buildWallMesh(T3, d, h, lamps, bounds, (lx, ly) => [3.4, ly, -3.1 + lx]);
  rightW.position.set(3.4, 0, -3.1);
  rightW.rotation.y = -Math.PI / 2;
  g.add(rightW);
  const rightProxy = new T3.Mesh(new T3.BoxGeometry(0.02, 0.02, 0.02), M.white);
  rightProxy.position.set(3.4, 1.7, -3.1);
  rightProxy.scale.set(0.001, 0.001, 0.001);
  rightProxy.castShadow = rightProxy.receiveShadow = false;
  g.add(rightProxy);
  H._roomRightWall = rightW;
  H._roomRightProxy = rightProxy;

  // 4) Back wall (z = -6.10, facing +Z — position.z < -6.0 so LOOSE.praise() knocks it down cleanly!)
  const backW = buildWallMesh(T3, w, h, lamps, bounds, (lx, ly) => [lx, ly, -6.10]);
  backW.position.set(0, 0, -6.10);
  g.add(backW);

  // 5) Interior trim on the entry wall (z = 0, facing -Z) flanking the red doorway
  for (const s of [-1, 1]) {
    const segLen = 3.4 - 0.68;
    const cx = s * (0.68 + segLen / 2);
    const seg = buildWallMesh(T3, segLen, h, lamps, bounds, (lx, ly) => [cx - lx, ly, 0]);
    seg.position.set(cx, 0, -0.008);
    seg.rotation.y = Math.PI;
    g.add(seg);
  }
  // Header above doorway on entry wall
  const hdr = makeRoomBuilder(T3);
  hdr.box(0, 2.35 + (h - 2.35) / 2, -0.008, 1.40, h - 2.35, 0.03, ATLAS.white, 0.86);
  hdr.box(0, h - 0.032, -0.022, 1.40, 0.062, 0.032, ATLAS.white, 0.72);
  const hdrM = new T3.Mesh(hdr.finish(), CORR.hallMat);
  hdrM.castShadow = hdrM.receiveShadow = false;
  g.add(hdrM);

  // 6) Ceiling + 2 corridor-style louvered lamps
  g.add(buildCeilingMesh(T3, -3.4, 3.4, -6.2, 0, h, lamps, bounds));

  // 7) Title text WITHOUT grey background box or shadow!
  const l = makeTransparentText(T3, [
    ['这个故事，好看吗？', 0.36, 0.36, '#2b2a28', 700],
    ['HOW WAS THE STORY?', 0.78, 0.20, '#6b675f', 500]
  ], 2.6, 0.62, 1024);
  l.position.set(0, 2.42, -6.085);
  g.add(l);

  W.add(g);
  H.room = g;
  H.quest = l;
  H.rz = z;
  H.stars = starsFn(g, 0, 1.45, -6.05);
  return g;
};

// Build generic K.room(w, d, h) (Chair room Ch40, Ch39, Quiz room) with exact same corridor Hall kit
CORR.buildBoxRoom = (T3, W, M, { w, d, h, zFront = 2.0, lamps = null }) => {
  if (!CORR.ready || !CORR.hallMat) return false;
  const zBack = zFront - d;
  const zMid = (zFront + zBack) / 2;
  const hw = w / 2;
  const bounds = { x0: -hw, x1: hw, z0: zBack, z1: zFront, h };
  const lampPts = lamps || (d >= 9
    ? [[-hw * 0.44, zFront - d * 0.30], [hw * 0.44, zFront - d * 0.30], [-hw * 0.44, zFront - d * 0.72], [hw * 0.44, zFront - d * 0.72]]
    : [[-hw * 0.42, zMid], [hw * 0.42, zMid]]);

  const grp = new T3.Group();
  grp.name = 'NewBoxRoom';

  // Floor (1:1 light terrazzo + brass strips + under-lamp shading)
  grp.add(buildFloorMesh(T3, -hw, hw, zBack, zFront, lampPts, bounds, false));

  // Ceiling + 3D louvered lamps
  grp.add(buildCeilingMesh(T3, -hw, hw, zBack, zFront, h, lampPts, bounds));

  // Back wall (z = zBack, facing +Z)
  const backW = buildWallMesh(T3, w, h, lampPts, bounds, (lx, ly) => [lx, ly, zBack]);
  backW.position.set(0, 0, zBack);
  grp.add(backW);

  // Front wall (z = zFront, facing -Z)
  const frontW = buildWallMesh(T3, w, h, lampPts, bounds, (lx, ly) => [-lx, ly, zFront]);
  frontW.position.set(0, 0, zFront);
  frontW.rotation.y = Math.PI;
  grp.add(frontW);

  // Left wall (x = -hw, facing +X)
  const leftW = buildWallMesh(T3, d, h, lampPts, bounds, (lx, ly) => [-hw, ly, zMid - lx]);
  leftW.position.set(-hw, 0, zMid);
  leftW.rotation.y = Math.PI / 2;
  grp.add(leftW);

  // Right wall (x = +hw, facing -X)
  const rightW = buildWallMesh(T3, d, h, lampPts, bounds, (lx, ly) => [hw, ly, zMid + lx]);
  rightW.position.set(hw, 0, zMid);
  rightW.rotation.y = -Math.PI / 2;
  grp.add(rightW);

  W.add(grp);

  // Tiny hidden proxy for PLAY_after.carveChapterWallHole (looks for M.wall box at x < -1.5, depth > 4)
  const proxyMat = M.wall;
  const leftProxy = new T3.Mesh(new T3.BoxGeometry(0.2, h, d), proxyMat);
  leftProxy.position.set(-hw - 0.1, h / 2, zMid);
  leftProxy.scale.set(0.001, 0.001, 0.001);
  leftProxy.castShadow = leftProxy.receiveShadow = false;
  W.add(leftProxy);
  W.userData._boxRoomLeftWall = leftW;
  W.userData._boxRoomLeftProxy = leftProxy;

  return true;
};

})();
