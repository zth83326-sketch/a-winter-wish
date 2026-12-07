// 圣诞雪夜木屋客厅 · 高精度 PBR 贴图与 3D 写实松枝/雕塑组件工具库

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

export function createSeededRng(seed = 20261225) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash2(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return mix(mix(a, b, ux), mix(c, d, ux), uy);
}

export function fbm2(x, y, oct = 4) {
  let v = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += amp * noise2(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return v;
}

// 柔和径向接地接触阴影贴图（Contact Shadow AO）
export function createContactShadowTexture(T) {
  const s = 256;
  const c = document.createElement('canvas'); c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.04, s * 0.5, s * 0.5, s * 0.49);
  g.addColorStop(0, 'rgba(4, 2, 1, 0.78)');
  g.addColorStop(0.45, 'rgba(4, 2, 1, 0.44)');
  g.addColorStop(0.78, 'rgba(4, 2, 1, 0.14)');
  g.addColorStop(1, 'rgba(4, 2, 1, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new T.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function addContactShadow(T, parent, contactTex, x, z, sx, sz, opacity = 0.72, y = 0.004) {
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: contactTex, transparent: true, opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.scale.set(sx, sz, 1);
  parent.add(m);
  return m;
}

// 1. 垂直企口胡桃木护墙板 PBR（256x256 高速生成，RepeatWrapping 密铺清晰无损且耗时降低 75%）
export function createWalnutPanelPBR(T, repeatX = 4, repeatY = 2) {
  const w = 256, h = 256;
  const cC = document.createElement('canvas'); cC.width = w; cC.height = h;
  const cB = document.createElement('canvas'); cB.width = w; cB.height = h;
  const cR = document.createElement('canvas'); cR.width = w; cR.height = h;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d'), xR = cR.getContext('2d');
  const iC = xC.createImageData(w, h), iB = xB.createImageData(w, h), iR = xR.createImageData(w, h);

  const planks = 6;
  const plankW = w / planks;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const pi = Math.floor(x / plankW);
      const lx = (x % plankW) / plankW;
      const seam = lx < 0.035 || lx > 0.965;
      const bevel = (lx < 0.075 || lx > 0.925) && !seam;
      const pTint = 0.88 + hash2(pi * 17, 3) * 0.24;
      const offY = hash2(pi * 23, 7) * 20;

      // 真实细密竖直木纤维（极小横向扰动，不会出现夸张波浪）
      const fiber = fbm2(x * 0.22 + pi * 9.1, y * 0.018 + offY, 4);
      const streak = Math.sin(x * 0.55 + fiber * 3.2) * 0.5 + 0.5;
      const pore = smoothstep(0.68, 0.88, noise2(x * 0.55, y * 0.09 + offY));
      const grain = clamp(fiber * 0.65 + streak * 0.35 - pore * 0.22);

      let r, g, b, bv, rv;
      if (seam) {
        r = 16; g = 9; b = 5; bv = 18; rv = 238;
      } else {
        const shade = (bevel ? 0.80 : 1.0) * pTint;
        r = Math.round(clamp(mix(44, 98, grain) * shade, 18, 130));
        g = Math.round(clamp(mix(25, 60, grain) * shade, 10, 82));
        b = Math.round(clamp(mix(13, 35, grain) * shade, 6, 48));
        bv = Math.round(clamp((bevel ? 0.32 : 0.60) + grain * 0.34 - pore * 0.24) * 255);
        rv = Math.round(clamp(0.44 + (1 - grain) * 0.26 + pore * 0.14) * 255);
      }
      const idx = (y * w + x) * 4;
      iC.data[idx] = r; iC.data[idx + 1] = g; iC.data[idx + 2] = b; iC.data[idx + 3] = 255;
      iB.data[idx] = bv; iB.data[idx + 1] = bv; iB.data[idx + 2] = bv; iB.data[idx + 3] = 255;
      iR.data[idx] = rv; iR.data[idx + 1] = rv; iR.data[idx + 2] = rv; iR.data[idx + 3] = 255;
    }
  }
  xC.putImageData(iC, 0, 0); xB.putImageData(iB, 0, 0); xR.putImageData(iR, 0, 0);
  const mk = (cv, col) => {
    const tex = new T.CanvasTexture(cv);
    if (col) tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return tex;
  };
  return { map: mk(cC, true), bumpMap: mk(cB, false), roughnessMap: mk(cR, false) };
}

// 2. 深棕复古人字拼实木地板 PBR（Herringbone Wood Floor，256x256 秒级生成）
export function createHerringboneFloorPBR(T) {
  const s = 256;
  const cC = document.createElement('canvas'); cC.width = s; cC.height = s;
  const cB = document.createElement('canvas'); cB.width = s; cB.height = s;
  const cR = document.createElement('canvas'); cR.width = s; cR.height = s;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d'), xR = cR.getContext('2d');
  const iC = xC.createImageData(s, s), iB = xB.createImageData(s, s), iR = xR.createImageData(s, s);

  const cell = 32; // 等比例缩小周期保持人字拼物理尺度完全一致
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      // 45 度旋转坐标让人字纹理呈现优雅斜向延伸
      const u = (x + y) / cell;
      const v = (x - y + s * 2) / cell;
      const iu = Math.floor(u), iv = Math.floor(v);
      const fu = u - iu, fv = v - iv;
      const parity = ((iu + iv) & 1) === 0;

      // 每条木板占 4 个单元长
      const plankA = parity ? Math.floor((iu - iv) / 4) : Math.floor((iu + iv) / 4);
      const plankB = parity ? iv : iu;
      const localAcross = parity ? fv : fu;
      const localAlong = parity ? ((iu - iv) % 4 + 4) % 4 + fu : ((iu + iv) % 4 + 4) % 4 + fv;

      const seamAcross = localAcross < 0.042 || localAcross > 0.958;
      const seamEnd = (localAlong < 0.045 || localAlong > 3.955);
      const seam = seamAcross || seamEnd;

      const pSeed = hash2(plankA * 31 + (parity ? 11 : 53), plankB * 19);
      const pTint = 0.78 + pSeed * 0.42;
      const grain = fbm2(localAcross * 11 + pSeed * 15, localAlong * 1.4 + pSeed * 9, 3);

      let r, g, b, bv, rv;
      if (seam) {
        r = 16; g = 10; b = 7; bv = 20; rv = 235;
      } else {
        r = Math.round(clamp(mix(48, 102, grain) * pTint, 22, 132));
        g = Math.round(clamp(mix(28, 64, grain) * pTint, 12, 86));
        b = Math.round(clamp(mix(16, 40, grain) * pTint, 8, 54));
        bv = Math.round(clamp(0.45 + grain * 0.45) * 255);
        // 实木清漆面带微光泽，倒映壁炉火光与树灯
        rv = Math.round(clamp(0.24 + (1 - grain) * 0.24 + pSeed * 0.08) * 255);
      }
      const idx = (y * s + x) * 4;
      iC.data[idx] = r; iC.data[idx + 1] = g; iC.data[idx + 2] = b; iC.data[idx + 3] = 255;
      iB.data[idx] = bv; iB.data[idx + 1] = bv; iB.data[idx + 2] = bv; iB.data[idx + 3] = 255;
      iR.data[idx] = rv; iR.data[idx + 1] = rv; iR.data[idx + 2] = rv; iR.data[idx + 3] = 255;
    }
  }
  xC.putImageData(iC, 0, 0); xB.putImageData(iB, 0, 0); xR.putImageData(iR, 0, 0);
  const mk = (cv, col) => {
    const tex = new T.CanvasTexture(cv);
    if (col) tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(6, 5);
    return tex;
  };
  return { map: mk(cC, true), bumpMap: mk(cB, false), roughnessMap: mk(cR, false) };
}

// 3. 石砌壁炉砖墙 PBR（256x256 高速生成）
export function createFireplaceStonePBR(T) {
  const s = 256;
  const cC = document.createElement('canvas'); cC.width = s; cC.height = s;
  const cB = document.createElement('canvas'); cB.width = s; cB.height = s;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d');
  const iC = xC.createImageData(s, s), iB = xB.createImageData(s, s);

  const rows = 10, cols = 5;
  const rowH = s / rows, colW = s / cols;
  for (let y = 0; y < s; y++) {
    const rIdx = Math.floor(y / rowH);
    const ly = (y % rowH) / rowH;
    const xOff = (rIdx % 2) * (colW * 0.5);
    for (let x = 0; x < s; x++) {
      const sx = (x + xOff) % s;
      const cIdx = Math.floor(sx / colW);
      const lx = (sx % colW) / colW;
      const mortar = ly < 0.10 || ly > 0.90 || lx < 0.055 || lx > 0.945;
      const n = fbm2(x * 0.055, y * 0.055, 4);
      const fine = noise2(x * 0.25, y * 0.25);
      const bTint = 0.78 + hash2(cIdx * 13, rIdx * 29) * 0.42;

      let r, g, b, bv;
      if (mortar) {
        r = Math.round(38 + n * 16); g = Math.round(33 + n * 14); b = Math.round(28 + n * 12);
        bv = 36;
      } else {
        const edgeRound = smoothstep(0.055, 0.14, lx) * smoothstep(0.055, 0.14, 1 - lx) *
                          smoothstep(0.10, 0.20, ly) * smoothstep(0.10, 0.20, 1 - ly);
        r = Math.round(clamp((72 + n * 44 + fine * 14) * bTint, 34, 155));
        g = Math.round(clamp((54 + n * 34 + fine * 12) * bTint, 26, 122));
        b = Math.round(clamp((40 + n * 24 + fine * 10) * bTint, 20, 96));
        bv = Math.round(clamp(0.28 + edgeRound * 0.45 + n * 0.25) * 255);
      }
      const idx = (y * s + x) * 4;
      iC.data[idx] = r; iC.data[idx + 1] = g; iC.data[idx + 2] = b; iC.data[idx + 3] = 255;
      iB.data[idx] = bv; iB.data[idx + 1] = bv; iB.data[idx + 2] = bv; iB.data[idx + 3] = 255;
    }
  }
  xC.putImageData(iC, 0, 0); xB.putImageData(iB, 0, 0);
  const map = new T.CanvasTexture(cC); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(2, 2);
  const bumpMap = new T.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping; bumpMap.repeat.set(2, 2);
  return { map, bumpMap };
}

// 4. 藤编柜门 PBR 贴图（右侧胡桃木餐边柜专用）
export function createRattanPBR(T) {
  const s = 256;
  const cC = document.createElement('canvas'); cC.width = s; cC.height = s;
  const cB = document.createElement('canvas'); cB.width = s; cB.height = s;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d');
  xC.fillStyle = '#24160d'; xC.fillRect(0, 0, s, s);
  xB.fillStyle = '#181818'; xB.fillRect(0, 0, s, s);

  const step = 16;
  const drawWeave = (ctx, colA, colB, lw) => {
    ctx.lineWidth = lw;
    for (let i = -s; i < s * 2; i += step) {
      ctx.strokeStyle = colA;
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + s, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i + s, 0); ctx.lineTo(i, s); ctx.stroke();
    }
    ctx.strokeStyle = colB; ctx.lineWidth = lw * 0.85;
    for (let i = 0; i < s; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
    }
  };
  drawWeave(xC, '#8a643f', '#a67d53', 3.2);
  drawWeave(xB, '#b8b8b8', '#e6e6e6', 3.4);

  const map = new T.CanvasTexture(cC); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(2, 2);
  const bumpMap = new T.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping; bumpMap.repeat.set(2, 2);
  return { map, bumpMap };
}

// 5. 复古北欧米白与褐红几何厚羊毛地毯 PBR（256x256 高速生成）
export function createNordicRugPBR(T) {
  const w = 256, h = 256;
  const cC = document.createElement('canvas'); cC.width = w; cC.height = h;
  const cB = document.createElement('canvas'); cB.width = w; cB.height = h;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d');

  xC.fillStyle = '#cbbca3'; xC.fillRect(0, 0, w, h);
  for (let y = 13; y < h - 13; y += 27) {
    xC.fillStyle = '#6f513c'; xC.fillRect(9, y, w - 18, 3.5);
    xC.fillStyle = '#8b2f2d'; xC.fillRect(9, y + 5.5, w - 18, 2);
    xC.fillStyle = '#483428';
    for (let x = 14; x < w - 18; x += 14) {
      xC.beginPath();
      xC.moveTo(x + 6, y + 10); xC.lineTo(x + 11, y + 15);
      xC.lineTo(x + 6, y + 20); xC.lineTo(x + 1, y + 15);
      xC.closePath(); xC.fill();
    }
  }
  xC.strokeStyle = '#5a3d2b'; xC.lineWidth = 4; xC.strokeRect(7, 7, w - 14, h - 14);

  const imgC = xC.getImageData(0, 0, w, h);
  const imgB = xB.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tuft = (noise2(x * 0.45, y * 0.35) - 0.5) * 32 + ((y % 4 < 2) ? 8 : -8);
      const idx = (y * w + x) * 4;
      imgC.data[idx] = clamp(imgC.data[idx] + tuft, 0, 255);
      imgC.data[idx + 1] = clamp(imgC.data[idx + 1] + tuft * 0.9, 0, 255);
      imgC.data[idx + 2] = clamp(imgC.data[idx + 2] + tuft * 0.85, 0, 255);
      const bv = Math.round(clamp(0.5 + tuft / 65) * 255);
      imgB.data[idx] = bv; imgB.data[idx + 1] = bv; imgB.data[idx + 2] = bv; imgB.data[idx + 3] = 255;
    }
  }
  xC.putImageData(imgC, 0, 0); xB.putImageData(imgB, 0, 0);
  const map = new T.CanvasTexture(cC); map.colorSpace = T.SRGBColorSpace;
  const bumpMap = new T.CanvasTexture(cB);
  return { map, bumpMap };
}

// 6. 红白北欧粗针织毛线纹理（圣诞袜专用，3 款花色）
export function createKnitStockingPBR(T, variant = 0) {
  const s = 256;
  const cC = document.createElement('canvas'); cC.width = s; cC.height = s;
  const cB = document.createElement('canvas'); cB.width = s; cB.height = s;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d');

  const bg = variant === 0 ? '#851b22' : variant === 1 ? '#d8ccb7' : '#962328';
  const accent = variant === 0 ? '#e6dac4' : variant === 1 ? '#8a1e25' : '#e8d4ad';
  xC.fillStyle = bg; xC.fillRect(0, 0, s, s);

  // 提花雪花横带
  xC.fillStyle = accent;
  for (let y = 32; y < s; y += 64) {
    xC.fillRect(0, y, s, 6);
    xC.fillRect(0, y + 32, s, 6);
    for (let x = 16; x < s; x += 32) {
      xC.fillRect(x - 5, y + 15, 10, 8);
      xC.fillRect(x - 2, y + 11, 4, 16);
    }
  }
  const imgC = xC.getImageData(0, 0, s, s);
  const imgB = xB.createImageData(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      // V 字形毛线针目凹凸
      const vStitch = Math.sin((x + Math.abs((y % 10) - 5)) * 0.9) * 0.5 + 0.5;
      const rib = Math.sin(x * 0.78) * 0.35 + 0.65;
      const k = clamp(vStitch * 0.65 + rib * 0.35);
      const idx = (y * s + x) * 4;
      const shade = 0.80 + k * 0.32;
      imgC.data[idx] = clamp(imgC.data[idx] * shade, 0, 255);
      imgC.data[idx + 1] = clamp(imgC.data[idx + 1] * shade, 0, 255);
      imgC.data[idx + 2] = clamp(imgC.data[idx + 2] * shade, 0, 255);
      const bv = Math.round(k * 255);
      imgB.data[idx] = bv; imgB.data[idx + 1] = bv; imgB.data[idx + 2] = bv; imgB.data[idx + 3] = 255;
    }
  }
  xC.putImageData(imgC, 0, 0); xB.putImageData(imgB, 0, 0);
  const map = new T.CanvasTexture(cC); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping;
  const bumpMap = new T.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  return { map, bumpMap };
}

// 7. 焦糖复古真皮 PBR（单人拉扣扶手椅）
export function createLeatherPBR(T) {
  const s = 256;
  const cC = document.createElement('canvas'); cC.width = s; cC.height = s;
  const cB = document.createElement('canvas'); cB.width = s; cB.height = s;
  const xC = cC.getContext('2d'), xB = cB.getContext('2d');
  const iC = xC.createImageData(s, s), iB = xB.createImageData(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const mottle = fbm2(x * 0.035, y * 0.035, 4);
      const grain = noise2(x * 0.48, y * 0.48);
      const idx = (y * s + x) * 4;
      iC.data[idx] = Math.round(clamp(108 + mottle * 52 + grain * 12, 60, 178));
      iC.data[idx + 1] = Math.round(clamp(54 + mottle * 30 + grain * 8, 28, 102));
      iC.data[idx + 2] = Math.round(clamp(26 + mottle * 16 + grain * 5, 14, 58));
      iC.data[idx + 3] = 255;
      const bv = Math.round(clamp(0.35 + grain * 0.45 + mottle * 0.2) * 255);
      iB.data[idx] = bv; iB.data[idx + 1] = bv; iB.data[idx + 2] = bv; iB.data[idx + 3] = 255;
    }
  }
  xC.putImageData(iC, 0, 0); xB.putImageData(iB, 0, 0);
  const map = new T.CanvasTexture(cC); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping;
  const bumpMap = new T.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  return { map, bumpMap };
}

// 8. 窗玻璃四周柔和冬日结霜贴图（256x128 高速生成）
export function createWindowFrostTexture(T) {
  const w = 256, h = 128;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const ny = Math.abs((y / h) * 2 - 1);
    for (let x = 0; x < w; x++) {
      const nx = Math.abs((x / w) * 2 - 1);
      const edge = Math.max(smoothstep(0.68, 1.0, nx), smoothstep(0.60, 1.0, ny));
      const corner = smoothstep(0.85, 1.38, Math.hypot(nx, ny));
      const n = fbm2(x * 0.05, y * 0.05, 4);
      const a = clamp((edge * 0.48 + corner * 0.55) * smoothstep(0.32, 0.82, n)) * 0.58;
      const idx = (y * w + x) * 4;
      img.data[idx] = 225; img.data[idx + 1] = 238; img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// 9. 复古手绘烫金立体圣诞贺卡封面纹理（用于地面半立式厚棉纸圣诞贺卡）
export function createGreetingCardTexture(T, variant = 0) {
  const w = 384, h = 512;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');

  if (variant === 0) {
    // 象牙厚棉纸 + 复古烫金边框 + 手绘松枝红果 + Merry Christmas
    ctx.fillStyle = '#f3ead9';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b98b44'; ctx.lineWidth = 6; ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.strokeStyle = '#8b262c'; ctx.lineWidth = 2; ctx.strokeRect(34, 34, w - 68, h - 68);
    // 顶部星芒与雪花
    ctx.fillStyle = '#c59445';
    ctx.beginPath();
    ctx.moveTo(w / 2, 72); ctx.quadraticCurveTo(w / 2 + 8, 108, w / 2 + 44, 116);
    ctx.quadraticCurveTo(w / 2 + 8, 124, w / 2, 160);
    ctx.quadraticCurveTo(w / 2 - 8, 124, w / 2 - 44, 116);
    ctx.quadraticCurveTo(w / 2 - 8, 108, w / 2, 72); ctx.fill();
    // 手绘立体小圣诞树剪影
    ctx.fillStyle = '#1f4b32';
    for (let i = 0; i < 4; i++) {
      const y = 185 + i * 38, rw = 30 + i * 24;
      ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(w / 2 + rw, y + 48); ctx.lineTo(w / 2 - rw, y + 48); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#b4272d';
    [[192, 225], [174, 265], [212, 275], [160, 312], [220, 315], [190, 326]].forEach(([bx, by]) => {
      ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#7b1d23';
    ctx.font = 'italic 600 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Merry Christmas', w / 2, 412);
    ctx.fillStyle = '#997542';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('WARM WINTER WISHES', w / 2, 448);
  } else {
    // 复古酒红丝绒纸卡 + 烫金花环 + Noel
    ctx.fillStyle = '#751822';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dfb56b'; ctx.lineWidth = 5; ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.strokeStyle = 'rgba(235, 200, 130, 0.45)'; ctx.lineWidth = 2; ctx.strokeRect(34, 34, w - 68, h - 68);
    // 烫金花环
    ctx.strokeStyle = '#d9b164'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(w / 2, 218, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2d5c3c'; ctx.lineWidth = 14; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.arc(w / 2, 218, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f6dfb0';
    ctx.font = 'italic 600 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Joyeux Noël', w / 2, 232);
    ctx.font = '22px Georgia, serif';
    ctx.fillText('SEASON’S GREETINGS', w / 2, 396);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = 'rgba(246, 223, 176, 0.8)';
    ctx.fillText('★  2026  ★', w / 2, 434);
  }

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// ==================== 通用 3D 倒角圆角盒体 ====================
export function createBeveledBoxGeometry(T, w, h, d, r = 0.04, bevel = 0.016) {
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
  geom.computeBoundingBox();
  geom.translate(0, -geom.boundingBox.min.y, 0);
  return geom;
}

// 截面曲线放样（借鉴 sleigh-sequence.js sculpt 手法，用于 3D 针织圣诞袜与雕塑部件）
export function buildSculptedTube(T, nodes, material, precision = 22, around = 16, wrinkleAmp = 0.03) {
  const curve = new T.CatmullRomCurve3(nodes.map((p) => new T.Vector3(p[0], p[1], p[2])));
  const vf = new Float32Array((precision + 1) * around * 3);
  const uvs = new Float32Array((precision + 1) * around * 2);
  const idx = [];
  for (let i = 0; i <= precision; i++) {
    const t = i / precision;
    const j = Math.min(nodes.length - 2, Math.floor(t * (nodes.length - 1)));
    const a = t * (nodes.length - 1) - j;
    const c = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const ref = Math.abs(tan.z) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1);
    const hn = new T.Vector3().crossVectors(tan, ref).normalize();
    const bn = new T.Vector3().crossVectors(tan, hn).normalize();
    const rx = mix(nodes[j][3], nodes[j + 1][3], a);
    const ry = mix(nodes[j][4], nodes[j + 1][4], a);
    for (let k = 0; k < around; k++) {
      const phase = (k * Math.PI * 2) / around;
      const w = 1 + wrinkleAmp * Math.sin(3 * phase + t * 12) + wrinkleAmp * 0.5 * Math.cos(6 * phase - t * 16);
      const u = w * Math.cos(phase) * rx;
      const v = w * Math.sin(phase) * ry;
      const id = i * around + k;
      vf[id * 3] = c.x + hn.x * u + bn.x * v;
      vf[id * 3 + 1] = c.y + hn.y * u + bn.y * v;
      vf[id * 3 + 2] = c.z + hn.z * u + bn.z * v;
      uvs[id * 2] = k / around;
      uvs[id * 2 + 1] = t * 2.2;
      if (i < precision) {
        const b = i * around + ((k + 1) % around);
        idx.push(id, b, id + around, b, b + around, id + around);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(vf, 3));
  g.setAttribute('uv', new T.BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ==================== 3D 写实落雪松枝圣诞花环与长藤挂饰工厂（借鉴 fir.js 真实弯曲松针） ====================
function createPineSprigGeometry(T) {
  // 一束 5 片放射状真实弯曲尖锐松针三角片
  const pos = [];
  const uvs = [];
  const addNeedle = (angY, tilt, len, wid, offsetZ) => {
    const tipX = Math.sin(angY) * len;
    const tipY = Math.cos(tilt) * len * 0.42;
    const tipZ = Math.cos(angY) * len + offsetZ;
    const sideX = Math.cos(angY) * wid;
    const sideZ = -Math.sin(angY) * wid;
    pos.push(-sideX, 0, offsetZ - sideZ, sideX, 0, offsetZ + sideZ, tipX, tipY, tipZ);
    uvs.push(0, 0, 1, 0, 0.5, 1);
  };
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    addNeedle(a, 0.4 + (i % 2) * 0.35, 0.22 + (i % 3) * 0.04, 0.036, 0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}

export function buildEvergreenGarlandAlongCurve(T, curvePoints, options = {}) {
  const {
    segments = 42,
    sprigsPerSeg = 6,
    radius = 0.22,
    snowRatio = 0.32,
    berryEvery = 4,
    coneEvery = 7,
    lightEvery = 3,
    seed = 7731,
  } = options;

  const rand = createSeededRng(seed);
  const group = new T.Group();
  const curve = new T.CatmullRomCurve3(curvePoints);

  // 内部深绿枝干核心
  const core = new T.Mesh(
    new T.TubeGeometry(curve, segments, radius * 0.32, 7, false),
    new T.MeshStandardMaterial({ color: 0x152b1b, roughness: 0.92 })
  );
  group.add(core);

  // InstancedMesh 批量渲染数百簇真实 3D 弯曲松针（极致写实且零卡顿！）
  const sprigGeo = createPineSprigGeometry(T);
  const totalSprigs = segments * sprigsPerSeg;
  const sprigMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0.04,
    side: T.DoubleSide,
  });
  const inst = new T.InstancedMesh(sprigGeo, sprigMat, totalSprigs);
  inst.castShadow = true;
  inst.receiveShadow = true;

  const dummy = new T.Object3D();
  const colDeep = new T.Color(0x163822);
  const colMid = new T.Color(0x235232);
  const colSnow = new T.Color(0xdce6f0);
  const tmpCol = new T.Color();

  const berryMat = new T.MeshStandardMaterial({ color: 0xb81d25, roughness: 0.22, metalness: 0.14 });
  const coneMat = new T.MeshStandardMaterial({ color: 0x5c3921, roughness: 0.85 });
  const bulbMat = new T.MeshBasicMaterial({ color: 0xffe49e });
  const berryGeo = new T.SphereGeometry(0.028, 8, 8);
  const coneGeo = new T.ConeGeometry(0.048, 0.11, 7);
  const bulbGeo = new T.SphereGeometry(0.022, 8, 6);
  const bulbs = [];

  let idx = 0;
  for (let i = 0; i < segments; i++) {
    const t = i / Math.max(1, segments - 1);
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    for (let k = 0; k < sprigsPerSeg; k++) {
      const a = (k / sprigsPerSeg) * Math.PI * 2 + rand() * 0.9;
      const rOff = radius * (0.18 + rand() * 0.42);
      dummy.position.set(
        p.x + Math.cos(a) * rOff,
        p.y + Math.sin(a) * rOff * 0.8,
        p.z + (rand() - 0.35) * radius * 0.65
      );
      dummy.rotation.set(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2);
      const sc = (0.72 + rand() * 0.72) * (radius / 0.22);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);

      // 朝上的枝叶自然带落雪色调
      const isSnowy = Math.sin(a) > 0.22 && rand() < snowRatio;
      tmpCol.copy(rand() > 0.5 ? colDeep : colMid);
      if (isSnowy) tmpCol.lerp(colSnow, 0.58 + rand() * 0.32);
      inst.setColorAt(idx, tmpCol);
      idx++;
    }

    if (i % berryEvery === 1) {
      for (let b = 0; b < 3; b++) {
        const berry = new T.Mesh(berryGeo, berryMat);
        berry.position.set(
          p.x + (rand() - 0.5) * radius * 0.9,
          p.y + (rand() - 0.5) * radius * 0.8,
          p.z + radius * 0.48 + rand() * 0.06
        );
        group.add(berry);
      }
    }
    if (i % coneEvery === 2) {
      const cone = new T.Mesh(coneGeo, coneMat);
      cone.position.set(p.x + (rand() - 0.5) * radius * 0.5, p.y - radius * 0.2, p.z + radius * 0.55);
      cone.rotation.set(0.6 + rand() * 0.8, rand() * 3, (rand() - 0.5) * 0.8);
      group.add(cone);
    }
    if (i % lightEvery === 0) {
      const bulb = new T.Mesh(bulbGeo, bulbMat);
      bulb.position.set(
        p.x + (rand() - 0.5) * radius * 0.85,
        p.y + (rand() - 0.5) * radius * 0.85,
        p.z + radius * 0.56 + rand() * 0.08
      );
      group.add(bulb);
      bulbs.push(bulb);
    }
    void tan;
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  group.add(inst);

  group.userData.bulbs = bulbs;
  return group;
}

// 3D 写实墙面圆形圣诞花环（带顶部酒红立体丝绒大蝴蝶结）
export function buildChristmasWreath(T, ringRadius = 0.62, withBigBow = true, seed = 4412) {
  const pts = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push(new T.Vector3(Math.cos(a) * ringRadius, Math.sin(a) * ringRadius, 0));
  }
  const wreath = buildEvergreenGarlandAlongCurve(T, pts, {
    segments: 30,
    sprigsPerSeg: 6,
    radius: ringRadius * 0.34,
    snowRatio: 0.28,
    berryEvery: 3,
    coneEvery: 5,
    lightEvery: 2,
    seed,
  });

  if (withBigBow) {
    const bowMat = new T.MeshStandardMaterial({
      color: 0x6f1126,
      roughness: 0.52,
      metalness: 0.08,
      side: T.DoubleSide,
    });
    const bowGroup = new T.Group();
    bowGroup.position.set(0, ringRadius * 0.82, 0.16);
    wreath.add(bowGroup);

    // 饱满立体酒红丝绒双环蝴蝶结 + 两条垂坠飘带
    for (const sgn of [-1, 1]) {
      const loopCurve = new T.CatmullRomCurve3([
        new T.Vector3(0, 0, 0),
        new T.Vector3(sgn * 0.14, 0.11, 0.06),
        new T.Vector3(sgn * 0.25, 0.04, 0.03),
        new T.Vector3(sgn * 0.16, -0.07, 0.05),
        new T.Vector3(0, 0, 0),
      ]);
      const loop = new T.Mesh(new T.TubeGeometry(loopCurve, 18, 0.055, 8, true), bowMat);
      loop.scale.set(1, 1, 0.42);
      loop.castShadow = true;
      bowGroup.add(loop);

      const tailCurve = new T.CatmullRomCurve3([
        new T.Vector3(sgn * 0.02, -0.02, 0.02),
        new T.Vector3(sgn * 0.08, -0.18, 0.05),
        new T.Vector3(sgn * 0.13, -0.36, 0.03),
      ]);
      const tail = new T.Mesh(new T.TubeGeometry(tailCurve, 12, 0.045, 7, false), bowMat);
      tail.scale.set(1, 1, 0.3);
      bowGroup.add(tail);
    }
    const knot = new T.Mesh(new T.SphereGeometry(0.058, 12, 10), bowMat);
    knot.scale.set(1.1, 0.85, 0.7);
    bowGroup.add(knot);
  }
  return wreath;
}
