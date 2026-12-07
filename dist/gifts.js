// 电影级 3D 写实掉落礼盒与收藏级拆箱摆件系统
// 特性：
// - 开场动画完成后从圣诞树自然掉落 4 个带圆角倒角、PBR 织物烫金纹理与多层法式绸缎蝴蝶结的 3D 写实礼盒
// - 每个礼盒与摆件均开启实时阴影 + 接地接触阴影 AO，彻底告别贴纸悬浮感
// - 4 款收藏级 3D 写实圣诞摆件：光学玻璃雪花水晶球 / 维多利亚黄铜圣诞提灯 / 核桃木机械八音盒 / 深空黄铜星象浑天仪
// - 支持通过离线 GLTFLoader 上传任意本地写实 .glb / .gltf 3D 模型作为自定义礼品（IndexedDB 自动持久化）

import { GLTFLoader } from './GLTFLoader.js';

const STORAGE_KEY = 'winter_wish_custom_gifts_v2';
const IDB_NAME = 'winter_wish_glb_models_v1';
const IDB_STORE = 'models';

const PRESET_TYPES = [
  { id: 'snowglobe', label: '光学玻璃雪花水晶球（3D）' },
  { id: 'lantern', label: '维多利亚黄铜圣诞提灯（3D）' },
  { id: 'musicbox', label: '核桃木机械八音盒（3D）' },
  { id: 'orrery', label: '深空黄铜星象浑天仪（3D）' },
  { id: 'custom_glb', label: '自定义 3D 写实模型（上传 .glb）' },
];

const DEFAULT_GIFTS = [
  {
    id: 'gift-1',
    name: '雪夜光学水晶球',
    message: '玻璃穹顶里封存着一棵落满微雪的小冷杉与暖灯木屋；愿新的一年，你所珍爱的一切都被温柔守护。',
    giftType: 'snowglobe',
    customModelName: '',
    boxStyle: 'plaid_red',
  },
  {
    id: 'gift-2',
    name: '维多利亚黄铜提灯',
    message: '点亮这盏微微摇曳的复古暖灯，无论冬夜多长，归途永远有一束温暖的光照亮脚下。',
    giftType: 'lantern',
    customModelName: '',
    boxStyle: 'dots_green',
  },
  {
    id: 'gift-3',
    name: '核桃木机械八音盒',
    message: '发条轻轻转动，黄铜音筒敲响只属于今晚的旋律；把此刻的安静与喜悦，好好收藏在岁月里。',
    giftType: 'musicbox',
    customModelName: '',
    boxStyle: 'plaid_caramel',
  },
  {
    id: 'gift-4',
    name: '深空黄铜星象仪',
    message: '致敬舷窗外那颗蔚蓝星球与满天星河：愿你的每一步航程，都奔向闪闪发光的星辰大海。',
    giftType: 'orrery',
    customModelName: '',
    boxStyle: 'stars_cream',
  },
];

// 4 个礼盒在圣诞树四周错落散落的凌乱感坐标（打破一字排开：前后纵深拉开、大小比例各异、旋转角度自然随性）
const SLOTS = [
  // 左后偏深处、紧挨真皮扶手椅与地毯边缘
  { start: [-0.92, 3.15, 0.42], land: [-2.68, 0, 1.05], size: [0.88, 0.76, 0.88], rotY: 0.64 },
  // 树前前景略偏左、靠前自然散落
  { start: [-0.36, 2.65, 1.18], land: [-0.68, 0, 3.38], size: [0.70, 0.60, 0.72], rotY: -0.52 },
  // 树右侧中景、半倚在落雪松枝与丝绒树裙边
  { start: [0.58, 2.88, 0.72], land: [1.62, 0, 1.72], size: [0.84, 0.58, 0.76], rotY: 0.88 },
  // 右前偏远、靠近胡桃木边柜前地板的高窄礼盒
  { start: [1.05, 3.35, 0.88], land: [3.22, 0, 2.68], size: [0.68, 0.78, 0.68], rotY: -0.76 },
];

// ==================== IndexedDB 离线存储用户上传的 .glb 二进制模型 ====================
function openModelDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) { resolve(null); return; }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveGlbToDB(slotId, arrayBuffer) {
  try {
    const db = await openModelDB();
    if (!db) return;
    await new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(arrayBuffer, slotId);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  } catch { /* ignore */ }
}

async function loadGlbFromDB(slotId) {
  try {
    const db = await openModelDB();
    if (!db) return null;
    return await new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(slotId);
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => rej(req.error);
    });
  } catch {
    return null;
  }
}

async function deleteGlbFromDB(slotId) {
  try {
    const db = await openModelDB();
    if (!db) return;
    await new Promise((res) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(slotId);
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    });
  } catch { /* ignore */ }
}

function loadSavedGifts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GIFTS.map((g) => ({ ...g }));
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length !== 4) return DEFAULT_GIFTS.map((g) => ({ ...g }));
    return DEFAULT_GIFTS.map((def, i) => {
      const item = arr[i] || {};
      const validType = PRESET_TYPES.some((p) => p.id === item.giftType) ? item.giftType : def.giftType;
      return { ...def, ...item, id: def.id, boxStyle: def.boxStyle, giftType: validType };
    });
  } catch {
    return DEFAULT_GIFTS.map((g) => ({ ...g }));
  }
}

function saveGifts(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

// ==================== 共享 PBR 材质纹理工具 ====================
function createContactShadowTexture(T) {
  const s = 128;
  const c = document.createElement('canvas'); c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.05, s * 0.5, s * 0.5, s * 0.48);
  g.addColorStop(0, 'rgba(2, 4, 9, 0.78)');
  g.addColorStop(0.5, 'rgba(2, 4, 9, 0.40)');
  g.addColorStop(0.82, 'rgba(2, 4, 9, 0.10)');
  g.addColorStop(1, 'rgba(2, 4, 9, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new T.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// 写实礼盒高定包装纸 PBR 贴图组（Albedo + 织物纤维 Bump + 烫金局部光泽 Roughness）
function createWrapPBR(T, style) {
  const s = 256;
  const cCol = document.createElement('canvas'); cCol.width = s; cCol.height = s;
  const cBump = document.createElement('canvas'); cBump.width = s; cBump.height = s;
  const cRough = document.createElement('canvas'); cRough.width = s; cRough.height = s;
  const ctxC = cCol.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const ctxR = cRough.getContext('2d');

  // 基础纸张/织物细腻编织底纹（Bump & Roughness）
  ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, s, s);
  ctxR.fillStyle = '#c8c8c8'; ctxR.fillRect(0, 0, s, s); // 默认哑光织物纸张
  for (let y = 0; y < s; y += 2) {
    ctxB.fillStyle = (y % 4 === 0) ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctxB.fillRect(0, y, s, 1);
  }
  for (let x = 0; x < s; x += 2) {
    ctxB.fillStyle = (x % 4 === 0) ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
    ctxB.fillRect(x, 0, 1, s);
  }

  if (style === 'plaid_red') {
    ctxC.fillStyle = '#731720';
    ctxC.fillRect(0, 0, s, s);
    ctxC.fillStyle = 'rgba(34, 8, 13, 0.56)';
    for (let i = 0; i < s; i += 64) {
      ctxC.fillRect(i, 0, 22, s);
      ctxC.fillRect(0, i, s, 22);
    }
    ctxC.fillStyle = 'rgba(26, 62, 44, 0.32)';
    for (let i = 32; i < s; i += 64) {
      ctxC.fillRect(i, 0, 10, s);
      ctxC.fillRect(0, i, s, 10);
    }
    // 烫金细丝线（在 Roughness 上设为低粗糙度产生真实金属高光！）
    ctxC.strokeStyle = '#d7ad62'; ctxC.lineWidth = 2;
    ctxR.strokeStyle = '#383838'; ctxR.lineWidth = 2.5;
    ctxB.strokeStyle = '#d0d0d0'; ctxB.lineWidth = 2;
    for (let i = 11; i < s; i += 64) {
      for (const ctx of [ctxC, ctxR, ctxB]) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }
  } else if (style === 'dots_green') {
    ctxC.fillStyle = '#183728';
    ctxC.fillRect(0, 0, s, s);
    // 暗纹斜条 + 烫金星点
    ctxC.strokeStyle = 'rgba(10, 24, 17, 0.45)'; ctxC.lineWidth = 6;
    for (let i = -s; i < s * 2; i += 28) {
      ctxC.beginPath(); ctxC.moveTo(i, 0); ctxC.lineTo(i + s, s); ctxC.stroke();
    }
    for (let y = 16; y < s; y += 32) {
      for (let x = (y % 64 === 16 ? 16 : 32); x < s; x += 32) {
        ctxC.fillStyle = '#d6b36e';
        ctxC.beginPath(); ctxC.arc(x, y, 2.4, 0, Math.PI * 2); ctxC.fill();
        ctxR.fillStyle = '#303030';
        ctxR.beginPath(); ctxR.arc(x, y, 2.8, 0, Math.PI * 2); ctxR.fill();
        ctxB.fillStyle = '#e0e0e0';
        ctxB.beginPath(); ctxB.arc(x, y, 2.6, 0, Math.PI * 2); ctxB.fill();
      }
    }
  } else if (style === 'plaid_caramel') {
    ctxC.fillStyle = '#5a3520';
    ctxC.fillRect(0, 0, s, s);
    ctxC.fillStyle = 'rgba(36, 18, 9, 0.48)';
    for (let i = 0; i < s; i += 48) {
      ctxC.fillRect(i, 0, 14, s);
      ctxC.fillRect(0, i, s, 14);
    }
    ctxC.strokeStyle = '#dcb578'; ctxC.lineWidth = 1.6;
    ctxR.strokeStyle = '#383838'; ctxR.lineWidth = 2;
    for (let i = 24; i < s; i += 48) {
      for (const ctx of [ctxC, ctxR]) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }
  } else {
    ctxC.fillStyle = '#dfd5c3';
    ctxC.fillRect(0, 0, s, s);
    const drawFourStar = (ctx, x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
      ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
      ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
      ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
      ctx.fill();
    };
    for (let y = 24; y < s; y += 48) {
      for (let x = (y % 96 === 24 ? 24 : 48); x < s; x += 48) {
        ctxC.fillStyle = '#b98b43'; drawFourStar(ctxC, x, y, 5.5);
        ctxR.fillStyle = '#2d2d2d'; drawFourStar(ctxR, x, y, 6);
        ctxB.fillStyle = '#e5e5e5'; drawFourStar(ctxB, x, y, 5.5);
      }
    }
  }

  const mk = (canvas, isColor) => {
    const tex = new T.CanvasTexture(canvas);
    if (isColor) tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    return tex;
  };
  return { map: mk(cCol, true), bumpMap: mk(cBump, false), roughnessMap: mk(cRough, false) };
}

// 创建带倒角的圆角盒体（避免生硬直角积木感）
function createBeveledBoxGeometry(T, w, h, d, r = 0.04, bevel = 0.016) {
  const hw = Math.max(0.01, w * 0.5 - bevel);
  const hd = Math.max(0.01, d * 0.5 - bevel);
  const rr = Math.min(r, hw * 0.45, hd * 0.45);
  const s = new T.Shape();
  s.moveTo(-hw + rr, -hd);
  s.lineTo(hw - rr, -hd);
  s.absarc(hw - rr, -hd + rr, rr, -Math.PI / 2, 0, false);
  s.lineTo(hw, hd - rr);
  s.absarc(hw - rr, hd - rr, rr, 0, Math.PI / 2, false);
  s.lineTo(-hw + rr, hd);
  s.absarc(-hw + rr, hd - rr, rr, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hd + rr);
  s.absarc(-hw + rr, -hd + rr, rr, Math.PI, Math.PI * 1.5, false);

  const depth = Math.max(0.01, h - bevel * 2);
  const geom = new T.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geom.rotateX(-Math.PI / 2);
  // 让几何体底面精准对齐 y = 0
  geom.computeBoundingBox();
  geom.translate(0, -geom.boundingBox.min.y, 0);
  return geom;
}

// 创建真正带厚度与自然弧度的 3D 扁平绸缎蝴蝶结单瓣（非圆管！）
function createSilkRibbonLoop(T, len = 0.22, width = 0.075, height = 0.11) {
  const segU = 22, segV = 5;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    const ang = u * Math.PI;
    // 水滴状丝绸回环路径
    const rx = Math.sin(ang) * len;
    const ry = Math.sin(ang) * height + Math.pow(Math.sin(ang), 2) * 0.04;
    const pinch = 0.24 + 0.76 * Math.sin(ang); // 结心处收窄，外环处舒展
    for (let j = 0; j <= segV; j++) {
      const v = (j / segV - 0.5) * width * pinch;
      const cup = -Math.abs(j / segV - 0.5) * 0.012; // 丝绸轻微横截面微卷
      positions.push(rx, ry + cup, v);
    }
  }
  const stride = segV + 1;
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// 写实 3D 高定圣诞礼盒
function buildRealisticGiftBox(T, slot, style, ribbonHex, brassMat, contactTex) {
  const group = new T.Group();
  const [w, h, d] = slot.size;
  const pbr = createWrapPBR(T, style);

  const boxMat = new T.MeshStandardMaterial({
    map: pbr.map,
    bumpMap: pbr.bumpMap,
    bumpScale: 0.016,
    roughnessMap: pbr.roughnessMap,
    roughness: 0.78,
    metalness: 0.14,
  });

  // 礼盒主体（圆角倒角）
  const bodyH = h * 0.80;
  const body = new T.Mesh(createBeveledBoxGeometry(T, w, bodyH, d, 0.035, 0.014), boxMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 独立略宽倒角盒盖（自然产生扣盖微缝阴影）
  const lidH = h * 0.24;
  const lid = new T.Mesh(createBeveledBoxGeometry(T, w * 1.055, lidH, d * 1.055, 0.04, 0.014), boxMat);
  lid.position.y = h - lidH;
  lid.castShadow = true;
  lid.receiveShadow = true;
  group.add(lid);

  // 真丝绸缎丝带材质（微高光丝滑反射）
  const ribbonMat = new T.MeshStandardMaterial({
    color: ribbonHex,
    roughness: 0.28,
    metalness: 0.18,
    side: T.DoubleSide,
  });

  const rw = Math.min(w, d) * 0.145;
  // 贴合盒身与盒盖的十字丝带
  const ribA = new T.Mesh(createBeveledBoxGeometry(T, rw, h + 0.018, d * 1.068, 0.008, 0.004), ribbonMat);
  ribA.castShadow = true;
  group.add(ribA);
  const ribB = new T.Mesh(createBeveledBoxGeometry(T, w * 1.068, h + 0.018, rw, 0.008, 0.004), ribbonMat);
  ribB.castShadow = true;
  group.add(ribB);

  // 盒顶饱满法式多层绸缎蝴蝶结
  const bowGroup = new T.Group();
  bowGroup.position.set(0, h + 0.014, 0);
  group.add(bowGroup);

  const loopGeo = createSilkRibbonLoop(T, w * 0.30, rw * 1.05, h * 0.21);
  const innerLoopGeo = createSilkRibbonLoop(T, w * 0.20, rw * 0.82, h * 0.15);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + 0.38;
    const l1 = new T.Mesh(loopGeo, ribbonMat);
    l1.rotation.y = ang;
    l1.castShadow = true;
    bowGroup.add(l1);

    const l2 = new T.Mesh(innerLoopGeo, ribbonMat);
    l2.rotation.y = ang + 0.42;
    l2.rotation.z = 0.18;
    bowGroup.add(l2);
  }
  // 中心丝绸结心
  const knot = new T.Mesh(new T.SphereGeometry(rw * 0.56, 16, 12), ribbonMat);
  knot.scale.set(1.1, 0.72, 1.1);
  knot.position.y = 0.032;
  bowGroup.add(knot);

  // 两条自然垂落至盒盖边缘的丝绸燕尾飘带
  for (const sgn of [-1, 1]) {
    const tailCurve = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.03, 0),
      new T.Vector3(sgn * w * 0.18, 0.02, d * 0.20),
      new T.Vector3(sgn * w * 0.32, -0.015, d * 0.44),
      new T.Vector3(sgn * w * 0.36, -0.09, d * 0.54),
    ]);
    const tail = new T.Mesh(new T.TubeGeometry(tailCurve, 14, rw * 0.28, 6, false), ribbonMat);
    tail.scale.set(1, 0.28, 1);
    bowGroup.add(tail);
  }

  // 垂挂在丝带结旁的精致压纹黄铜圆牌
  const tag = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.008, 20), brassMat);
  tag.position.set(w * 0.16, 0.016, d * 0.28);
  tag.rotation.set(0.18, 0.4, 0.12);
  bowGroup.add(tag);

  // 底部接地接触阴影 AO 垫片
  const ao = new T.Mesh(
    new T.PlaneGeometry(w * 1.72, d * 1.72),
    new T.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.76, depthWrite: false })
  );
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.005;
  group.add(ao);

  return group;
}

// ==================== 共享胡桃木 + 拉丝黄铜精雕收藏展示圆台 ====================
function createCollectorPlinth(T, walnutMat, brassMat, contactTex, radius = 0.44) {
  const g = new T.Group();
  const prof = [
    new T.Vector2(0, 0),
    new T.Vector2(radius, 0),
    new T.Vector2(radius * 0.98, 0.035),
    new T.Vector2(radius * 0.90, 0.055),
    new T.Vector2(radius * 0.87, 0.092),
    new T.Vector2(radius * 0.82, 0.11),
    new T.Vector2(0, 0.11),
  ];
  const base = new T.Mesh(new T.LatheGeometry(prof, 36), walnutMat);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const ring = new T.Mesh(new T.TorusGeometry(radius * 0.89, 0.011, 10, 36), brassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.068;
  g.add(ring);

  const ao = new T.Mesh(
    new T.PlaneGeometry(radius * 3.1, radius * 3.1),
    new T.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.74, depthWrite: false })
  );
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.004;
  g.add(ao);

  return g;
}

// ==================== 4 款博物馆级 3D 写实收藏摆件 ====================

// 1. 光学玻璃雪花水晶球（高透玻璃罩 + 内部写实多层落雪冷杉 + 亮灯微缩木屋 + 实时飘雪粒子）
function buildRealisticSnowGlobe(T, mats, contactTex) {
  const g = new T.Group();
  g.add(createCollectorPlinth(T, mats.walnut, mats.brass, contactTex, 0.43));

  // 黄铜雕花颈座
  const neckProf = [
    new T.Vector2(0.32, 0.10), new T.Vector2(0.34, 0.15),
    new T.Vector2(0.28, 0.21), new T.Vector2(0.27, 0.25),
  ];
  const neck = new T.Mesh(new T.LatheGeometry(neckProf, 32), mats.brass);
  neck.castShadow = true;
  g.add(neck);

  // 球内雪地丘陵
  const snowHill = new T.Mesh(
    new T.SphereGeometry(0.33, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    new T.MeshStandardMaterial({ color: 0xecf2f9, roughness: 0.88 })
  );
  snowHill.scale.set(1, 0.36, 1);
  snowHill.position.y = 0.26;
  g.add(snowHill);

  // 球内精细微缩落雪冷杉（多层锯齿松枝环 + 积雪帽 + 红金微球）
  const tree = new T.Group();
  tree.position.set(-0.07, 0.31, -0.02);
  g.add(tree);
  const trunk = new T.Mesh(new T.CylinderGeometry(0.018, 0.026, 0.12, 8), mats.walnut);
  trunk.position.y = 0.04;
  tree.add(trunk);

  const needleMat = new T.MeshStandardMaterial({ color: 0x194228, roughness: 0.72 });
  const snowCapMat = new T.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.85 });
  const orbRedMat = new T.MeshStandardMaterial({ color: 0xc2222c, roughness: 0.18, metalness: 0.35 });
  for (let tier = 0; tier < 5; tier++) {
    const r = 0.165 * Math.pow(0.76, tier);
    const y = 0.09 + tier * 0.078;
    const cone = new T.Mesh(new T.ConeGeometry(r, 0.145, 9), needleMat);
    cone.position.y = y;
    cone.rotation.y = tier * 0.42;
    tree.add(cone);
    const cap = new T.Mesh(new T.ConeGeometry(r * 0.78, 0.055, 9), snowCapMat);
    cap.position.y = y + 0.045;
    cap.rotation.y = tier * 0.42;
    tree.add(cap);
    if (tier < 4) {
      for (let b = 0; b < 3; b++) {
        const a = tier * 1.1 + b * 2.09;
        const orb = new T.Mesh(new T.SphereGeometry(0.015, 8, 8), b % 2 === 0 ? orbRedMat : mats.brass);
        orb.position.set(Math.cos(a) * r * 0.76, y - 0.02, Math.sin(a) * r * 0.76);
        tree.add(orb);
      }
    }
  }
  const miniStar = new T.Mesh(new T.OctahedronGeometry(0.028, 0), mats.warmGlow);
  miniStar.position.y = 0.49;
  tree.add(miniStar);

  // 球内亮灯微缩木屋
  const cabin = new T.Group();
  cabin.position.set(0.14, 0.32, 0.08);
  cabin.rotation.y = -0.45;
  g.add(cabin);
  const cWall = new T.Mesh(new T.BoxGeometry(0.13, 0.10, 0.11), mats.walnut);
  cWall.position.y = 0.05;
  cabin.add(cWall);
  const cRoof = new T.Mesh(new T.ConeGeometry(0.108, 0.085, 4), snowCapMat);
  cRoof.rotation.y = Math.PI / 4;
  cRoof.position.y = 0.135;
  cabin.add(cRoof);
  const cWin = new T.Mesh(new T.PlaneGeometry(0.042, 0.042), mats.warmGlow);
  cWin.position.set(0, 0.055, 0.056);
  cabin.add(cWin);

  // 球内实时飘落微雪粒子
  const snowCount = 72;
  const snowGeo = new T.BufferGeometry();
  const snowPos = new Float32Array(snowCount * 3);
  const snowMeta = [];
  for (let i = 0; i < snowCount; i++) {
    const r = 0.06 + Math.random() * 0.27;
    const ang = Math.random() * Math.PI * 2;
    const h = Math.random();
    snowMeta.push({ r, ang, h, speed: 0.16 + Math.random() * 0.18 });
    snowPos[i * 3] = Math.cos(ang) * r;
    snowPos[i * 3 + 1] = 0.34 + h * 0.56;
    snowPos[i * 3 + 2] = Math.sin(ang) * r;
  }
  snowGeo.setAttribute('position', new T.BufferAttribute(snowPos, 3));
  const snowPts = new T.Points(snowGeo, new T.PointsMaterial({
    size: 0.022,
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  }));
  g.add(snowPts);

  // 高透光学玻璃球穹顶（真实环境反射与玻璃清漆光泽）
  const dome = new T.Mesh(
    new T.SphereGeometry(0.415, 36, 28),
    new T.MeshPhysicalMaterial({
      color: 0xe6f4ff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.04,
      metalness: 0.06,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
    })
  );
  dome.position.y = 0.56;
  g.add(dome);

  g.userData.animate = (t) => {
    const arr = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      const m = snowMeta[i];
      const h = (m.h - t * m.speed % 1 + 1) % 1;
      const a = m.ang + t * 0.45 + Math.sin(t + i) * 0.15;
      const maxR = Math.sqrt(Math.max(0.01, 0.36 * 0.36 - Math.pow((h - 0.46) * 0.56, 2)));
      const rr = Math.min(m.r, maxR * 0.92);
      arr[i * 3] = Math.cos(a) * rr;
      arr[i * 3 + 1] = 0.31 + h * 0.56;
      arr[i * 3 + 2] = Math.sin(a) * rr;
    }
    snowGeo.attributes.position.needsUpdate = true;
  };
  return g;
}

// 2. 维多利亚复古黄铜玻璃圣诞提灯（车床雕花底座/穹顶 + 柱蜡 + 3D 跳动暖光烛火 + 真实点光源）
function buildRealisticLantern(T, mats, contactTex) {
  const g = new T.Group();
  g.add(createCollectorPlinth(T, mats.walnut, mats.brass, contactTex, 0.40));

  const darkBronze = new T.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.36, metalness: 0.82 });

  // 提灯底部黄铜托盘
  const tray = new T.Mesh(new T.CylinderGeometry(0.28, 0.32, 0.08, 8), darkBronze);
  tray.position.y = 0.15;
  tray.castShadow = true;
  g.add(tray);

  const trayRim = new T.Mesh(new T.TorusGeometry(0.265, 0.014, 8, 28), mats.brass);
  trayRim.rotation.x = Math.PI / 2;
  trayRim.position.y = 0.19;
  g.add(trayRim);

  // 四根精雕黄铜角柱
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const x = Math.cos(a) * 0.225, z = Math.sin(a) * 0.225;
    const post = new T.Mesh(new T.CylinderGeometry(0.014, 0.016, 0.56, 10), mats.brass);
    post.position.set(x, 0.47, z);
    post.castShadow = true;
    g.add(post);
  }

  // 弧形透明玻璃灯罩
  const glass = new T.Mesh(
    new T.CylinderGeometry(0.21, 0.20, 0.52, 24, 1, true),
    new T.MeshPhysicalMaterial({
      color: 0xfff5e4,
      transparent: true,
      opacity: 0.24,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      side: T.DoubleSide,
      depthWrite: false,
    })
  );
  glass.position.y = 0.46;
  g.add(glass);

  // 车床成型透气黄铜穹顶盖 + 提手环
  const domeProf = [
    new T.Vector2(0.29, 0.74), new T.Vector2(0.26, 0.80),
    new T.Vector2(0.16, 0.90), new T.Vector2(0.08, 0.96),
    new T.Vector2(0.055, 1.02), new T.Vector2(0, 1.04),
  ];
  const hood = new T.Mesh(new T.LatheGeometry(domeProf, 24), darkBronze);
  hood.castShadow = true;
  g.add(hood);

  const hoodRing = new T.Mesh(new T.TorusGeometry(0.275, 0.014, 8, 28), mats.brass);
  hoodRing.rotation.x = Math.PI / 2;
  hoodRing.position.y = 0.75;
  g.add(hoodRing);

  const handleRing = new T.Mesh(new T.TorusGeometry(0.095, 0.012, 10, 24), mats.brass);
  handleRing.position.y = 1.11;
  g.add(handleRing);

  // 内部象牙白融蜡柱烛
  const waxProf = [
    new T.Vector2(0, 0.19), new T.Vector2(0.095, 0.19),
    new T.Vector2(0.092, 0.44), new T.Vector2(0.082, 0.465),
    new T.Vector2(0.045, 0.45), new T.Vector2(0, 0.445),
  ];
  const candle = new T.Mesh(
    new T.LatheGeometry(waxProf, 22),
    new T.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.56, emissive: 0x5c2b08, emissiveIntensity: 0.22 })
  );
  g.add(candle);

  // 立体摇曳双层烛火（外焰琥珀 + 内焰亮金白）
  const flameGroup = new T.Group();
  flameGroup.position.set(0, 0.47, 0);
  g.add(flameGroup);

  const outerFlameGeo = new T.ConeGeometry(0.036, 0.125, 14);
  outerFlameGeo.translate(0, 0.06, 0);
  const outerFlame = new T.Mesh(outerFlameGeo, new T.MeshBasicMaterial({ color: 0xff9d2e, transparent: true, opacity: 0.9 }));
  flameGroup.add(outerFlame);

  const innerFlameGeo = new T.ConeGeometry(0.018, 0.075, 12);
  innerFlameGeo.translate(0, 0.04, 0);
  const innerFlame = new T.Mesh(innerFlameGeo, new T.MeshBasicMaterial({ color: 0xfff7cf }));
  flameGroup.add(innerFlame);

  // 真实暖光点光源（柔和照亮周围地板和圣诞树下摆）
  const candleLight = new T.PointLight(0xffa642, 1.45, 4.2, 1.9);
  candleLight.position.set(0, 0.55, 0);
  g.add(candleLight);

  g.userData.animate = (t) => {
    const fl = Math.sin(t * 9.5) * 0.08 + Math.cos(t * 17.3) * 0.045;
    flameGroup.scale.set(1 - fl * 0.4, 1 + fl, 1 - fl * 0.4);
    flameGroup.rotation.z = Math.sin(t * 6.8) * 0.08;
    candleLight.intensity = 1.38 + fl * 1.4;
  };
  return g;
}

// 3. 核桃木雕花黄铜机械八音盒（圆角木盒 + 天鹅绒掀盖 + 旋转黄铜音筒/钢音梳 + 旋转金星雕塑）
function buildRealisticMusicBox(T, mats, contactTex) {
  const g = new T.Group();
  g.add(createCollectorPlinth(T, mats.walnut, mats.brass, contactTex, 0.44));

  const velvetMat = new T.MeshStandardMaterial({ color: 0x691822, roughness: 0.92, metalness: 0.02 });
  const steelMat = new T.MeshStandardMaterial({ color: 0xcbd2dc, roughness: 0.22, metalness: 0.92 });

  const boxGroup = new T.Group();
  boxGroup.position.y = 0.11;
  g.add(boxGroup);

  // 圆角倒角胡桃木主体箱体
  const body = new T.Mesh(createBeveledBoxGeometry(T, 0.62, 0.28, 0.48, 0.032, 0.014), mats.walnut);
  body.castShadow = true;
  body.receiveShadow = true;
  boxGroup.add(body);

  // 盒身黄铜饰条与精致锁扣
  const trim = new T.Mesh(createBeveledBoxGeometry(T, 0.635, 0.024, 0.495, 0.032, 0.005), mats.brass);
  trim.position.y = 0.255;
  boxGroup.add(trim);
  const clasp = new T.Mesh(new T.BoxGeometry(0.08, 0.065, 0.024), mats.brass);
  clasp.position.set(0, 0.23, 0.245);
  boxGroup.add(clasp);

  // 内部深红丝绒机芯腔体
  const cavity = new T.Mesh(new T.BoxGeometry(0.54, 0.03, 0.40), velvetMat);
  cavity.position.y = 0.275;
  boxGroup.add(cavity);

  // 旋转黄铜音筒（带微粒音钉）
  const cylinderGroup = new T.Group();
  cylinderGroup.position.set(-0.11, 0.34, 0.04);
  boxGroup.add(cylinderGroup);
  const drum = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.22, 22), mats.brass);
  drum.rotation.z = Math.PI / 2;
  cylinderGroup.add(drum);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 * 3;
    const x = -0.09 + (i / 23) * 0.18;
    const pin = new T.Mesh(new T.BoxGeometry(0.007, 0.012, 0.007), steelMat);
    pin.position.set(x, Math.cos(a) * 0.054, Math.sin(a) * 0.054);
    cylinderGroup.add(pin);
  }

  // 拉丝钢 10 齿精密音梳
  const combPlate = new T.Mesh(new T.BoxGeometry(0.22, 0.022, 0.09), steelMat);
  combPlate.position.set(-0.11, 0.305, -0.07);
  boxGroup.add(combPlate);
  for (let i = 0; i < 10; i++) {
    const tooth = new T.Mesh(new T.BoxGeometry(0.012, 0.008, 0.068), steelMat);
    tooth.position.set(-0.20 + i * 0.02, 0.318, -0.015);
    boxGroup.add(tooth);
  }

  // 右侧精美旋转立体八芒金星雕塑
  const dancerGroup = new T.Group();
  dancerGroup.position.set(0.14, 0.29, 0.02);
  boxGroup.add(dancerGroup);
  const shaft = new T.Mesh(new T.CylinderGeometry(0.01, 0.015, 0.18, 10), mats.brass);
  shaft.position.y = 0.09;
  dancerGroup.add(shaft);
  const starA = new T.Mesh(new T.OctahedronGeometry(0.082, 0), mats.brass);
  starA.position.y = 0.24;
  dancerGroup.add(starA);
  const starB = new T.Mesh(new T.OctahedronGeometry(0.082, 0), mats.warmGlow);
  starB.position.y = 0.24;
  starB.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  starB.scale.setScalar(0.76);
  dancerGroup.add(starB);
  const ringHalo = new T.Mesh(new T.TorusGeometry(0.115, 0.008, 8, 28), mats.brass);
  ringHalo.position.y = 0.24;
  ringHalo.rotation.x = 0.42;
  dancerGroup.add(ringHalo);

  // 掀开的倒角核桃木盒盖（内衬酒红丝绒与黄铜框镜面）
  const lidPivot = new T.Group();
  lidPivot.position.set(0, 0.28, -0.23);
  lidPivot.rotation.x = -1.04;
  boxGroup.add(lidPivot);
  const lid = new T.Mesh(createBeveledBoxGeometry(T, 0.62, 0.055, 0.48, 0.032, 0.012), mats.walnut);
  lid.position.set(0, 0, 0.23);
  lid.castShadow = true;
  lidPivot.add(lid);
  const innerMirror = new T.Mesh(
    new T.PlaneGeometry(0.46, 0.32),
    new T.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.08, metalness: 0.92 })
  );
  innerMirror.rotation.x = Math.PI / 2;
  innerMirror.position.set(0, -0.004, 0.23);
  lidPivot.add(innerMirror);

  // 侧面旋转黄铜发条钥匙
  const keyGroup = new T.Group();
  keyGroup.position.set(0.32, 0.14, 0);
  boxGroup.add(keyGroup);
  const keyStem = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.08, 10), mats.brass);
  keyStem.rotation.z = Math.PI / 2;
  keyGroup.add(keyStem);
  for (const sgn of [-1, 1]) {
    const ear = new T.Mesh(new T.TorusGeometry(0.038, 0.01, 8, 18), mats.brass);
    ear.position.set(0.055, sgn * 0.036, 0);
    ear.rotation.y = Math.PI / 2;
    keyGroup.add(ear);
  }

  g.userData.animate = (t) => {
    cylinderGroup.rotation.x = t * 1.1;
    dancerGroup.rotation.y = t * 1.4;
    keyGroup.rotation.x = -t * 0.7;
  };
  return g;
}

// 4. 深空黄铜天文星象浑天仪（3 层倾斜旋转刻度金环 + 发光鎏金核心 + 绕行青蓝行星珠）
function buildRealisticOrrery(T, mats, contactTex) {
  const g = new T.Group();
  g.add(createCollectorPlinth(T, mats.walnut, mats.brass, contactTex, 0.42));

  // 黄铜车床立柱与半圆托架
  const standProf = [
    new T.Vector2(0, 0.10), new T.Vector2(0.14, 0.10),
    new T.Vector2(0.06, 0.16), new T.Vector2(0.025, 0.26),
    new T.Vector2(0.045, 0.30), new T.Vector2(0, 0.30),
  ];
  const stand = new T.Mesh(new T.LatheGeometry(standProf, 24), mats.brass);
  stand.castShadow = true;
  g.add(stand);

  const cradle = new T.Mesh(new T.TorusGeometry(0.37, 0.015, 10, 36, Math.PI), mats.brass);
  cradle.position.y = 0.65;
  cradle.rotation.z = Math.PI;
  g.add(cradle);

  const center = new T.Group();
  center.position.y = 0.65;
  g.add(center);

  // 三层嵌套雕花旋转黄铜轨道环
  const ring1 = new T.Mesh(new T.TorusGeometry(0.33, 0.013, 10, 44), mats.brass);
  const ring2 = new T.Mesh(new T.TorusGeometry(0.265, 0.011, 10, 40), mats.brass);
  const ring3 = new T.Mesh(new T.TorusGeometry(0.195, 0.009, 10, 36), mats.brass);
  ring1.castShadow = ring2.castShadow = true;
  ring1.rotation.set(0.45, 0.2, 0);
  ring2.rotation.set(-0.62, 0.5, 0.3);
  ring3.rotation.set(0.92, -0.3, 0.5);
  center.add(ring1, ring2, ring3);

  // 中央暖光恒星核心
  const sunCore = new T.Mesh(
    new T.SphereGeometry(0.088, 24, 20),
    new T.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffa638,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  center.add(sunCore);

  // 绕行青蓝微缩地球珠与银白月球珠
  const orbitPlanet = new T.Group();
  const earthOrb = new T.Mesh(
    new T.SphereGeometry(0.044, 18, 16),
    new T.MeshStandardMaterial({ color: 0x2c6eb8, roughness: 0.32, metalness: 0.24 })
  );
  earthOrb.position.set(0.265, 0, 0);
  orbitPlanet.add(earthOrb);
  const moonOrb = new T.Mesh(
    new T.SphereGeometry(0.024, 14, 12),
    new T.MeshStandardMaterial({ color: 0xd9e0ea, roughness: 0.55, metalness: 0.3 })
  );
  moonOrb.position.set(-0.195, 0.04, 0);
  orbitPlanet.add(moonOrb);
  center.add(orbitPlanet);

  g.userData.animate = (t) => {
    ring1.rotation.y = t * 0.52;
    ring2.rotation.x = -0.62 + t * 0.78;
    ring3.rotation.z = 0.5 + t * 1.05;
    orbitPlanet.rotation.y = t * 0.92;
  };
  return g;
}

// 5. 加载自定义写实 .glb 3D 模型（自动居中、归一缩放、开启阴影并置于收藏底座上）
function buildCustomGlbContainer(T, mats, contactTex, arrayBuffer) {
  const g = new T.Group();
  g.add(createCollectorPlinth(T, mats.walnut, mats.brass, contactTex, 0.44));

  const modelSlot = new T.Group();
  modelSlot.position.y = 0.12;
  g.add(modelSlot);

  if (arrayBuffer) {
    const loader = new GLTFLoader();
    loader.parse(arrayBuffer.slice(0), '', (gltf) => {
      const rootModel = gltf.scene || gltf.scenes?.[0];
      if (!rootModel) return;
      rootModel.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      // 计算包围盒，自动归一缩放至高度/宽度最协调的 0.85 单位并精准坐在圆台上
      const box = new T.Box3().setFromObject(rootModel);
      const size = new T.Vector3();
      const center = new T.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scale = 0.88 / maxDim;
      rootModel.scale.setScalar(scale);
      rootModel.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      modelSlot.add(rootModel);
    }, (err) => {
      console.warn('[GLB 解析失败，回退至浑天仪]', err);
      const fallback = buildRealisticOrrery(T, mats, contactTex);
      modelSlot.add(fallback);
    });
  } else {
    // 尚未上传 .glb 时展示精致的星象仪占位提示，拒绝任何平面贴纸！
    const placeholder = buildRealisticOrrery(T, mats, contactTex);
    placeholder.position.y = -0.12;
    modelSlot.add(placeholder);
  }

  g.userData.animate = (t) => {
    modelSlot.rotation.y = t * 0.55;
  };
  return g;
}

// ==================== 主入口：礼盒掉落、拆箱粒子聚拢与定制抽屉 ====================
export function makeGiftSystem(T, scene, camera, canvas, options = {}) {
  const { onFocus } = options;
  const root = new T.Group();
  root.name = 'Realistic 3D Gift System';
  scene.add(root);

  const giftConfigs = loadSavedGifts();
  const glbBuffers = new Map(); // slotId -> ArrayBuffer
  const contactTex = createContactShadowTexture(T);

  // 共享高质量收藏摆件材质
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256; woodCanvas.height = 256;
  const wctx = woodCanvas.getContext('2d');
  wctx.fillStyle = '#4a2b1a'; wctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    wctx.strokeStyle = i % 2 === 0 ? 'rgba(24,11,5,0.28)' : 'rgba(130,80,45,0.16)';
    wctx.lineWidth = 1.5 + (i % 3);
    wctx.beginPath(); wctx.moveTo(0, i * 3); wctx.bezierCurveTo(90, i * 3 + Math.sin(i) * 5, 170, i * 3 - Math.cos(i) * 5, 256, i * 3); wctx.stroke();
  }
  const woodTex = new T.CanvasTexture(woodCanvas);
  woodTex.colorSpace = T.SRGBColorSpace;
  woodTex.wrapS = woodTex.wrapT = T.RepeatWrapping;

  const sharedMats = {
    walnut: new T.MeshStandardMaterial({ map: woodTex, roughness: 0.44, metalness: 0.06 }),
    brass: new T.MeshStandardMaterial({ color: 0xd6a658, roughness: 0.24, metalness: 0.88 }),
    warmGlow: new T.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffb14a, emissiveIntensity: 1.7, roughness: 0.25 }),
  };

  const ribbonColors = [0xd6a75a, 0x9c222a, 0x1e4d36, 0x8f1d28];

  function createRewardMesh(cfg) {
    if (cfg.giftType === 'snowglobe') return buildRealisticSnowGlobe(T, sharedMats, contactTex);
    if (cfg.giftType === 'lantern') return buildRealisticLantern(T, sharedMats, contactTex);
    if (cfg.giftType === 'musicbox') return buildRealisticMusicBox(T, sharedMats, contactTex);
    if (cfg.giftType === 'custom_glb') return buildCustomGlbContainer(T, sharedMats, contactTex, glbBuffers.get(cfg.id));
    return buildRealisticOrrery(T, sharedMats, contactTex);
  }

  // 优雅的鎏金星尘聚拢特效（彻底取代卡通彩点与粉红爱心）
  function createGoldenBurst() {
    const count = 260;
    const geo = new T.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const dirs = new Float32Array(count * 3);
    const palette = [
      new T.Color(0xffe9b5),
      new T.Color(0xffc368),
      new T.Color(0xfff8e6),
      new T.Color(0xdba24c),
    ];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.32 + Math.random() * 0.92;
      const h = -0.05 + Math.random() * 1.15;
      dirs[i * 3] = Math.cos(a) * r;
      dirs[i * 3 + 1] = h;
      dirs[i * 3 + 2] = Math.sin(a) * r;
      const c = palette[i % palette.length];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const mat = new T.PointsMaterial({
      size: 0.052,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const pts = new T.Points(geo, mat);
    pts.visible = false;
    return { pts, dirs, count };
  }

  const items = SLOTS.map((slot, index) => {
    const cfg = giftConfigs[index];
    const holder = new T.Group();
    holder.visible = false;
    root.add(holder);

    const boxMesh = buildRealisticGiftBox(T, slot, cfg.boxStyle, ribbonColors[index], sharedMats.brass, contactTex);
    boxMesh.userData.giftIndex = index;
    holder.add(boxMesh);

    const rewardMesh = createRewardMesh(cfg);
    rewardMesh.visible = false;
    rewardMesh.scale.setScalar(0.001);
    rewardMesh.userData.giftIndex = index;
    holder.add(rewardMesh);

    const burst = createGoldenBurst();
    holder.add(burst.pts);

    // 双手捏起礼盒悬空时的鎏金魔法悬浮光圈
    const grabRing = new T.Mesh(
      new T.TorusGeometry(0.56, 0.022, 10, 36),
      new T.MeshBasicMaterial({ color: 0xffe296, transparent: true, opacity: 0.85, blending: T.AdditiveBlending })
    );
    grabRing.rotation.x = Math.PI / 2;
    grabRing.position.y = 0.04;
    grabRing.visible = false;
    holder.add(grabRing);

    return {
      index,
      slot,
      holder,
      boxMesh,
      rewardMesh,
      burst,
      grabRing,
      state: 'hidden', // 'hidden' | 'dropping' | 'closed' | 'grabbed' | 'opening' | 'opened'
      dropDelay: index * 0.16,
      dropTimer: 0,
      openProgress: 0,
      hovered: false,
      grabTarget: new T.Vector3(0, 2.0, 4.2),
    };
  });

  function rebuildReward(index) {
    const it = items[index];
    const cfg = giftConfigs[index];
    const wasVisible = it.rewardMesh.visible;
    const prevScale = it.rewardMesh.scale.x;
    it.holder.remove(it.rewardMesh);
    it.rewardMesh = createRewardMesh(cfg);
    it.rewardMesh.userData.giftIndex = index;
    it.rewardMesh.visible = wasVisible;
    it.rewardMesh.scale.setScalar(wasVisible ? Math.max(0.01, prevScale) : 0.001);
    it.holder.add(it.rewardMesh);
  }

  // 启动时异步恢复 IndexedDB 里已保存的自定义 .glb 3D 模型
  (async () => {
    for (let i = 0; i < giftConfigs.length; i++) {
      const cfg = giftConfigs[i];
      if (cfg.giftType === 'custom_glb') {
        const buf = await loadGlbFromDB(cfg.id);
        if (buf) {
          glbBuffers.set(cfg.id, buf);
          rebuildReward(i);
        }
      }
    }
  })();

  let droppedOnce = false;

  function triggerDrop(forceReset = false) {
    if (droppedOnce && !forceReset) return;
    droppedOnce = true;
    for (const it of items) {
      it.state = 'dropping';
      it.dropTimer = 0;
      it.openProgress = 0;
      it.holder.visible = false;
      it.holder.position.set(...it.slot.start);
      it.holder.rotation.set(0, it.slot.rotY, 0);
      it.boxMesh.visible = true;
      it.boxMesh.scale.setScalar(1);
      it.rewardMesh.visible = false;
      it.rewardMesh.scale.setScalar(0.001);
      it.burst.pts.visible = false;
      it.grabRing.visible = false;
    }
  }

  function resetHidden() {
    droppedOnce = false;
    grabbedIndex = -1;
    for (const it of items) {
      it.state = 'hidden';
      it.holder.visible = false;
      it.boxMesh.visible = true;
      it.boxMesh.scale.setScalar(1);
      it.rewardMesh.visible = false;
      it.burst.pts.visible = false;
      it.grabRing.visible = false;
    }
  }

  // ==================== 双手捏起礼盒悬空 & 松开打开状态机 ====================
  let grabbedIndex = -1;
  function grabClosedGift(normX = 0, normY = 0) {
    if (grabbedIndex >= 0) {
      moveGrabbedGift(normX, normY);
      return '';
    }
    let target = items.find((i) => i.state === 'closed');
    if (!target) {
      // 如果 4 个礼盒都已拆开，先自动刷新一轮再立刻抓起第一个！
      triggerDrop(true);
      for (const it of items) {
        it.state = 'closed';
        it.holder.visible = true;
        it.holder.position.set(...it.slot.land);
        it.holder.rotation.set(0, it.slot.rotY, 0);
      }
      target = items[0];
    }
    grabbedIndex = target.index;
    target.state = 'grabbed';
    target.holder.visible = true;
    target.boxMesh.visible = true;
    target.grabRing.visible = true;
    moveGrabbedGift(normX, normY);
    return `双手已捏住礼盒「${giftConfigs[grabbedIndex].name}」· 松开双手即可拆开！`;
  }

  function moveGrabbedGift(normX = 0, normY = 0) {
    if (grabbedIndex < 0) return;
    const it = items[grabbedIndex];
    if (!it || it.state !== 'grabbed') return;
    const gx = Math.max(-2.6, Math.min(2.6, normX * 3.0));
    const gy = Math.max(1.15, Math.min(3.35, 2.05 + normY * 1.4));
    it.grabTarget.set(gx, gy, 4.45);
  }

  function releaseAndOpenGrabbedGift() {
    if (grabbedIndex < 0) return '';
    const idx = grabbedIndex;
    grabbedIndex = -1;
    const it = items[idx];
    if (!it || it.state !== 'grabbed') return '';
    it.grabRing.visible = false;
    it.state = 'opening';
    it.openProgress = 0;
    it.burst.pts.visible = true;
    it.rewardMesh.visible = true;
    it.rewardMesh.scale.setScalar(0.001);
    if (typeof onFocus === 'function') {
      const [lx, ly, lz] = it.slot.land;
      onFocus({ x: lx, y: ly + 0.55, z: lz });
    }
    return `松开双手 · 正在打开「${giftConfigs[idx].name}」！`;
  }

  // ==================== 悬停提示标签 + 拆开惊喜弹窗 + GIFTS 自定义抽屉 ====================
  const hoverBadge = document.createElement('div');
  hoverBadge.id = 'gift-hover-badge';
  hoverBadge.hidden = true;
  document.body.append(hoverBadge);

  const revealModal = document.createElement('div');
  revealModal.id = 'gift-reveal-modal';
  revealModal.hidden = true;
  revealModal.innerHTML = `
    <div class="gift-reveal-card">
      <button type="button" class="gift-close-x" aria-label="关闭">×</button>
      <div class="gift-reveal-kicker">CHRISTMAS COLLECTION · 3D GIFT</div>
      <div class="gift-reveal-visual"></div>
      <h2 class="gift-reveal-title"></h2>
      <p class="gift-reveal-msg"></p>
      <div class="gift-reveal-actions">
        <button type="button" class="gift-btn-sec" data-action="edit">自定义这件 3D 礼品</button>
        <button type="button" class="gift-btn-pri" data-action="ok">收下这份惊喜</button>
      </div>
      <div style="margin-top:8px;font-size:11px;color:#8a7b67;">提示：挥手 / 握拳 / 张手可隔空关闭</div>
    </div>
  `;
  document.body.append(revealModal);

  let activeRevealIndex = 0;
  function showRevealDialog(index) {
    activeRevealIndex = index;
    const cfg = giftConfigs[index];
    const presetObj = PRESET_TYPES.find((p) => p.id === cfg.giftType);
    revealModal.querySelector('.gift-reveal-title').textContent = cfg.name || `圣诞礼盒 #${index + 1}`;
    revealModal.querySelector('.gift-reveal-msg').textContent = cfg.message || '愿今晚的星光与暖意都属于你。';
    const vis = revealModal.querySelector('.gift-reveal-visual');
    const iconMap = { snowglobe: '🔮', lantern: '🏮', musicbox: '🎼', orrery: '🪐', custom_glb: '🧊' };
    const detailText = cfg.giftType === 'custom_glb' && cfg.customModelName
      ? `自定义 3D 模型 · ${cfg.customModelName}`
      : (presetObj?.label || '3D 写实收藏摆件');
    vis.innerHTML = `<div class="gift-badge-3d"><span>${iconMap[cfg.giftType] || '✨'}</span><small>${detailText}</small></div>`;
    revealModal.hidden = false;
  }
  const closeReveal = () => { revealModal.hidden = true; };
  revealModal.querySelector('.gift-close-x').onclick = closeReveal;
  revealModal.querySelector('[data-action="ok"]').onclick = closeReveal;
  revealModal.addEventListener('click', (e) => { if (e.target === revealModal) closeReveal(); });
  revealModal.querySelector('[data-action="edit"]').onclick = () => {
    closeReveal();
    openEditor(activeRevealIndex);
  };

  // 象牙白「定制 3D 礼盒」侧边抽屉（支持切换 4 款写实摆件或上传本地 .glb 模型）
  const editorBackdrop = document.createElement('div');
  editorBackdrop.id = 'gift-editor-backdrop';
  editorBackdrop.hidden = true;
  editorBackdrop.innerHTML = `
    <aside class="gift-editor-drawer" aria-label="自定义 3D 写实礼盒">
      <header class="gift-ed-head">
        <div>
          <span class="gift-ed-kicker">3D GIFT ATELIER · 写实礼盒工坊</span>
          <h2>自定义掉落的 3D 写实礼品</h2>
        </div>
        <button type="button" class="gift-ed-close" aria-label="关闭">×</button>
      </header>
      <div class="gift-ed-body"></div>
      <footer class="gift-ed-foot">
        <button type="button" class="gift-ed-sec" data-action="redrop">重新掉落礼盒</button>
        <button type="button" class="gift-ed-pri" data-action="save">保存并应用</button>
      </footer>
    </aside>
  `;
  document.body.append(editorBackdrop);

  function renderEditorRows(focusIndex = -1) {
    const listEl = editorBackdrop.querySelector('.gift-ed-body');
    listEl.innerHTML = '';
    giftConfigs.forEach((cfg, idx) => {
      const card = document.createElement('section');
      card.className = 'gift-ed-item';
      if (idx === focusIndex) card.style.borderColor = '#b48a4a';
      const optionsHtml = PRESET_TYPES.map(
        (p) => `<option value="${p.id}" ${cfg.giftType === p.id ? 'selected' : ''}>${p.label}</option>`
      ).join('');
      card.innerHTML = `
        <div class="gift-ed-item-title">礼盒 #${idx + 1} · ${items[idx].state === 'opened' ? '已拆开' : '待拆开'}</div>
        <label>礼盒标题</label>
        <input type="text" data-k="name" maxlength="24" value="${(cfg.name || '').replace(/"/g, '&quot;')}">
        <label>拆出的 3D 写实摆件</label>
        <select data-k="giftType">${optionsHtml}</select>
        <div class="g-upload-row" ${cfg.giftType === 'custom_glb' ? '' : 'hidden'}>
          <label class="g-upload-btn">
            <input type="file" accept=".glb,.gltf" data-k="uploadGlb" hidden>
            <span>${cfg.customModelName ? '更换 .glb 3D 模型' : '上传本地 .glb 模型'}</span>
          </label>
          <span class="g-upload-tip">${cfg.customModelName ? `已加载：${cfg.customModelName}` : '支持任意 PBR 写实 .glb 文件'}</span>
        </div>
        <label>拆箱祝福寄语</label>
        <textarea data-k="message" rows="2" maxlength="120">${cfg.message || ''}</textarea>
      `;

      const typeSel = card.querySelector('select[data-k="giftType"]');
      const uploadRow = card.querySelector('.g-upload-row');
      const tipEl = card.querySelector('.g-upload-tip');
      const uploadInput = card.querySelector('input[data-k="uploadGlb"]');

      typeSel.addEventListener('change', () => {
        uploadRow.hidden = typeSel.value !== 'custom_glb';
      });
      uploadInput.addEventListener('change', async () => {
        const file = uploadInput.files?.[0];
        if (!file) return;
        try {
          const buf = await file.arrayBuffer();
          glbBuffers.set(cfg.id, buf);
          await saveGlbToDB(cfg.id, buf);
          cfg.customModelName = file.name;
          tipEl.textContent = `已加载：${file.name}`;
          uploadRow.querySelector('.g-upload-btn span').textContent = '更换 .glb 3D 模型';
        } catch {
          tipEl.textContent = '模型读取失败，请确认是有效的 .glb 文件';
        }
      });

      listEl.append(card);
    });
  }

  function openEditor(focusIndex = -1) {
    renderEditorRows(focusIndex);
    editorBackdrop.hidden = false;
  }

  const closeEditor = () => { editorBackdrop.hidden = true; };
  editorBackdrop.querySelector('.gift-ed-close').onclick = closeEditor;
  editorBackdrop.addEventListener('click', (e) => { if (e.target === editorBackdrop) closeEditor(); });
  editorBackdrop.querySelector('[data-action="save"]').onclick = () => {
    const cards = editorBackdrop.querySelectorAll('.gift-ed-item');
    cards.forEach((card, idx) => {
      const cfg = giftConfigs[idx];
      cfg.name = card.querySelector('input[data-k="name"]').value.trim() || DEFAULT_GIFTS[idx].name;
      cfg.giftType = card.querySelector('select[data-k="giftType"]').value;
      cfg.message = card.querySelector('textarea[data-k="message"]').value.trim() || DEFAULT_GIFTS[idx].message;
      if (cfg.giftType !== 'custom_glb' && !glbBuffers.has(cfg.id)) {
        cfg.customModelName = '';
        void deleteGlbFromDB(cfg.id);
      }
      rebuildReward(idx);
    });
    saveGifts(giftConfigs);
    closeEditor();
  };
  editorBackdrop.querySelector('[data-action="redrop"]').onclick = () => {
    editorBackdrop.querySelector('[data-action="save"]').click();
    triggerDrop(true);
  };

  // 在顶部导航栏注入「GIFTS」按钮
  const nav = document.querySelector('#mast-nav');
  if (nav && !document.querySelector('#gift-customize-open')) {
    const btn = document.createElement('button');
    btn.id = 'gift-customize-open';
    btn.type = 'button';
    btn.title = '自定义 3D 写实礼盒';
    btn.textContent = 'GIFTS';
    btn.onclick = () => openEditor(-1);
    const atelier = document.querySelector('#wish-open');
    if (atelier && atelier.parentNode === nav) {
      atelier.after(btn);
    } else {
      nav.prepend(btn);
    }
  }

  // ==================== 射线点击 / 悬停检测 ====================
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();

  function pickGiftAtClient(clientX, clientY) {
    if (!root.visible) return -1;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    const targets = [];
    for (const it of items) {
      if (it.state === 'closed') targets.push(it.boxMesh);
      else if (it.state === 'opened') targets.push(it.rewardMesh);
    }
    if (!targets.length) return -1;

    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return -1;
    let obj = hits[0].object;
    while (obj) {
      if (typeof obj.userData?.giftIndex === 'number') return obj.userData.giftIndex;
      obj = obj.parent;
    }
    return -1;
  }

  function openGift(index) {
    const it = items[index];
    if (!it) return;
    if (typeof onFocus === 'function') {
      const [lx, ly, lz] = it.slot.land;
      onFocus({ x: lx, y: ly + 0.55, z: lz });
    }
    if (it.state === 'closed') {
      it.state = 'opening';
      it.openProgress = 0;
      it.burst.pts.visible = true;
      it.rewardMesh.visible = true;
      it.rewardMesh.scale.setScalar(0.001);
      hoverBadge.hidden = true;
    } else if (it.state === 'opened') {
      showRevealDialog(index);
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const idx = pickGiftAtClient(e.clientX, e.clientY);
    items.forEach((it, i) => { it.hovered = i === idx; });
    if (idx >= 0) {
      const it = items[idx];
      const cfg = giftConfigs[idx];
      hoverBadge.textContent = it.state === 'opened'
        ? `点击 · 欣赏「${cfg.name}」`
        : `点击 · 拆开礼盒「${cfg.name}」`;
      hoverBadge.style.left = `${e.clientX}px`;
      hoverBadge.style.top = `${e.clientY - 22}px`;
      hoverBadge.hidden = false;
      canvas.style.cursor = 'pointer';
    } else {
      hoverBadge.hidden = true;
      canvas.style.cursor = '';
    }
  });

  function handleCanvasClick(clientX, clientY) {
    if (!root.visible) return false;
    const idx = pickGiftAtClient(clientX, clientY);
    if (idx >= 0) {
      openGift(idx);
      return true;
    }
    return false;
  }

  // ==================== 每帧动画更新 ====================
  function update(t, dt, phase, formation, open) {
    if (phase === 'intro') {
      if (droppedOnce) resetHidden();
      root.visible = false;
      return;
    }
    if (phase === 'tree' && formation >= 0.99 && !droppedOnce) {
      triggerDrop(false);
    }

    // 圣诞老人出场（flight / snow / letter）时完整保留树下四周礼盒与已拆摆件，不再隐藏！
    const showPhase = phase === 'tree' || phase === 'flight' || phase === 'snow' || phase === 'letter';
    const visibleFactor = showPhase ? Math.max(0, 1 - open * 2.8) : 0;
    root.visible = visibleFactor > 0.02;
    if (!root.visible) {
      hoverBadge.hidden = true;
      return;
    }
    if (phase !== 'tree') hoverBadge.hidden = true;

    for (const it of items) {
      if (it.state === 'hidden') continue;

      if (it.state === 'dropping') {
        it.dropTimer += dt;
        const localT = it.dropTimer - it.dropDelay;
        if (localT < 0) continue;
        it.holder.visible = true;

        const dur = 0.92;
        const u = Math.min(1, localT / dur);
        const easeOut = 1 - Math.pow(1 - u, 2.2);
        const x = it.slot.start[0] + (it.slot.land[0] - it.slot.start[0]) * easeOut;
        const z = it.slot.start[2] + (it.slot.land[2] - it.slot.start[2]) * easeOut;

        let y = 0;
        if (u < 0.58) {
          const p = u / 0.58;
          y = it.slot.start[1] * (1 - p * p) + Math.sin(p * Math.PI) * 0.52;
        } else if (u < 0.82) {
          const p = (u - 0.58) / 0.24;
          y = Math.sin(p * Math.PI) * 0.44;
        } else {
          const p = (u - 0.82) / 0.18;
          y = Math.sin(p * Math.PI) * 0.14;
        }

        it.holder.position.set(x, y, z);
        it.holder.rotation.y = it.slot.rotY + (1 - u) * 2.2;
        it.holder.rotation.z = Math.sin(u * Math.PI * 3) * (1 - u) * 0.24;

        if (u >= 1) {
          it.state = 'closed';
          it.holder.position.set(it.slot.land[0], 0, it.slot.land[2]);
          it.holder.rotation.set(0, it.slot.rotY, 0);
        }
      } else if (it.state === 'closed') {
        const hoverScale = it.hovered ? 1.14 + Math.sin(t * 9) * 0.024 : 1.0;
        const sc = it.boxMesh.scale.x + (hoverScale * visibleFactor - it.boxMesh.scale.x) * 0.18;
        it.boxMesh.scale.setScalar(Math.max(0.001, sc));
        // 被隔空小手光标瞄准时，礼盒微微悬空浮起 + 鎏金光圈旋转提示！
        const targetLiftY = it.hovered ? 0.32 + Math.sin(t * 5.2) * 0.05 : 0;
        it.holder.position.y += (targetLiftY - it.holder.position.y) * 0.18;
        it.holder.rotation.z = it.hovered ? Math.sin(t * 10) * 0.048 : 0;
        if (it.grabRing.visible) it.grabRing.rotation.z = t * 2.4;
      } else if (it.state === 'grabbed') {
        // 双手凌空捏住礼盒：丝滑飞到双手中心上方悬浮、旋转并亮起鎏金光环
        const lerpF = 1 - Math.exp(-dt * 9.5);
        it.holder.position.lerp(it.grabTarget, lerpF);
        it.holder.rotation.y += dt * 1.45;
        it.holder.rotation.z = Math.sin(t * 8.0) * 0.08;
        const sc = 1.24 + Math.sin(t * 6.5) * 0.04;
        it.boxMesh.scale.setScalar(sc);
        it.grabRing.visible = true;
        it.grabRing.rotation.z = t * 2.2;
        it.grabRing.scale.setScalar(1.0 + Math.sin(t * 7.5) * 0.08);
      } else if (it.state === 'opening') {
        it.openProgress = Math.min(1, it.openProgress + dt / 0.95);
        const p = it.openProgress;
        // 如果是在半空被双手松开打开，拆箱过程中优雅归位落回地面展位
        const landVec = new T.Vector3(it.slot.land[0], 0, it.slot.land[2]);
        it.holder.position.lerp(landVec, 1 - Math.exp(-dt * 6.2));
        it.holder.rotation.z *= 0.85;

        const boxShrink = Math.max(0.001, 1 - Math.min(1, p / 0.35));
        it.boxMesh.scale.setScalar(boxShrink);
        it.boxMesh.visible = boxShrink > 0.02;

        // 鎏金星尘螺旋爆散再聚拢成形
        const posAttr = it.burst.pts.geometry.getAttribute('position');
        const arr = posAttr.array;
        const spread = Math.sin(p * Math.PI);
        for (let i = 0; i < it.burst.count; i++) {
          const i3 = i * 3;
          const swirl = p * 4.8;
          const dx = it.burst.dirs[i3] * spread;
          const dy = it.burst.dirs[i3 + 1] * spread + 0.42;
          const dz = it.burst.dirs[i3 + 2] * spread;
          arr[i3] = dx * Math.cos(swirl) - dz * Math.sin(swirl);
          arr[i3 + 1] = dy;
          arr[i3 + 2] = dx * Math.sin(swirl) + dz * Math.cos(swirl);
        }
        posAttr.needsUpdate = true;
        it.burst.pts.material.opacity = Math.sin(p * Math.PI) * 0.92;

        const rewardGrow = Math.max(0.001, (p - 0.35) / 0.65);
        const eased = rewardGrow * rewardGrow * (3 - 2 * rewardGrow);
        it.rewardMesh.scale.setScalar(Math.max(0.001, eased));
        it.rewardMesh.rotation.y = (1 - eased) * 3.8;
        it.rewardMesh.userData.animate?.(t);

        if (p >= 1) {
          it.state = 'opened';
          it.burst.pts.visible = false;
          it.rewardMesh.scale.setScalar(1);
          showRevealDialog(it.index);
        }
      } else if (it.state === 'opened') {
        // 摆件稳稳立在地板上（不再像贴纸那样上下漂浮！），内部机械/雪花/烛火/星环精细运转
        it.rewardMesh.position.y = 0;
        it.rewardMesh.rotation.y = t * 0.32 + it.index * 0.9;
        const sc = (it.hovered ? 1.07 : 1.0) * visibleFactor;
        it.rewardMesh.scale.setScalar(Math.max(0.001, sc));
        it.rewardMesh.userData.animate?.(t);
      }
    }
  }

  // ==================== 隔空小手光标精准瞄准选择礼盒（磁吸高亮 + 0.65s 松手防抖记忆，一松即开！） ====================
  let aimedIndex = -1;
  let lastValidAimedIndex = -1;
  let lastValidAimedAt = 0;
  const projVec = new T.Vector3();

  function aimGiftByScreen(normX, normY) {
    if (!root.visible) {
      clearAimedGift();
      return null;
    }
    let bestIdx = -1;
    let bestDist = 0.17; // 宽容磁吸半径，隔空移动小手光标极其轻松精准选中目标礼盒
    for (const it of items) {
      if (it.state !== 'closed' && it.state !== 'opened') continue;
      projVec.set(it.slot.land[0], 0.42, it.slot.land[2]).project(camera);
      if (projVec.z < -1 || projVec.z > 1) continue;
      const sx = (projVec.x + 1) * 0.5;
      const sy = (1 - projVec.y) * 0.5;
      const d = Math.hypot((sx - normX) * 1.1, (sy - normY) * 0.85);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = it.index;
      }
    }
    aimedIndex = bestIdx;
    if (aimedIndex >= 0) {
      lastValidAimedIndex = aimedIndex;
      lastValidAimedAt = performance.now();
    }
    items.forEach((it, i) => {
      const hit = i === aimedIndex;
      it.hovered = hit;
      if (it.state !== 'grabbed') it.grabRing.visible = hit && (it.state === 'closed' || it.state === 'opened');
    });
    if (aimedIndex >= 0) {
      const cfg = giftConfigs[aimedIndex];
      return { index: aimedIndex, name: cfg.name, state: items[aimedIndex].state };
    }
    return null;
  }

  function clearAimedGift() {
    aimedIndex = -1;
    lastValidAimedIndex = -1;
    lastValidAimedAt = 0;
    items.forEach((it) => {
      it.hovered = false;
      if (it.state !== 'grabbed') it.grabRing.visible = false;
    });
  }

  function openAimedGift() {
    // 若松手瞬间因手指微抬导致光标飘离（650ms 内），仍自动锁定打开刚才选中的那个礼盒！
    let idx = aimedIndex;
    if (idx < 0 && lastValidAimedIndex >= 0 && performance.now() - lastValidAimedAt < 650) {
      idx = lastValidAimedIndex;
    }
    if (idx < 0) return '';
    clearAimedGift();
    openGift(idx);
    return `已精准打开选中的礼盒「${giftConfigs[idx].name}」！`;
  }

  return {
    root,
    update,
    handleCanvasClick,
    triggerDrop,
    resetHidden,
    openEditor,
    grabClosedGift,
    moveGrabbedGift,
    releaseAndOpenGrabbedGift,
    aimGiftByScreen,
    clearAimedGift,
    openAimedGift,
    isHoldingGift: () => grabbedIndex >= 0,
    isRevealOpen: () => !revealModal.hidden,
    isEditorOpen: () => !editorBackdrop.hidden,
    closeReveal,
    openFirstClosed() {
      const closed = items.find((i) => i.state === 'closed');
      if (closed) {
        openGift(closed.index);
        return `已拆开「${giftConfigs[closed.index].name}」`;
      }
      return '';
    },
  };
}
