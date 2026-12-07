// 第二套圣诞树风格：「极光冰晶雾凇圣诞树 · 1:1 图二预览版精雕终极架构（无礼盒纯净版）」
// 4 层写实结晶渲染架构：
// 1. 真实 3D 覆霜冰晶树干 + 微张树根（从冰湖同心圆心 y = 0 稳稳扎根长起，托起树冠并映出冰面水波倒影）
//    + 96 根水平舒展、梢头微翘的真实 3D 分叉冷杉主枝/副枝骨架（彻底塑出修长嶙峋、凹凸错落的自然树形）
// 2. 2,100 簇微缩尖锐高镂空「冰刺结晶松针」附着于 3D 枝骨沿线（Custom GLSL Radial AO：树芯深邃午夜冰蓝 + 中层冷银灰蓝 + 仅受光针尖钻白高光，彻底告别大白棉团感！）
// 3. 28,000 颗精确沿每根 3D 松枝表面生长的微米级碎冰点云 + 24 颗冷蓝树底衬托的极锐利暖琥珀金十字长芒星 + 90 颗冷白钻星
// 4. 单条高细分（520×12）3D 翻卷珍珠白透虹彩欧根纱彩带（严格按图二 3 段 S 形大弧 + 视角菲涅尔真丝光泽 Shader + 3,600 颗外缘定向钻石星尘雾）
// 5. 柔和多层竖直琴弦北极光天幕 + 丝绒平滑镜面冰湖 + 4 圈极纤细清脆同心光环 + 居中树根前 Merry Christmas 及清晰水波翻转倒影

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / Math.max(1e-6, b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function seeded(seed = 20261207) {
  let s = seed | 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

function createSoftGlowSprite(T, inner = 'rgba(255,255,255,1)', mid = 'rgba(185,235,255,0.52)', outer = 'rgba(110,195,255,0)') {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, inner);
  g.addColorStop(0.32, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// 512x512 饱满清晰的「冰晶雾凇针叶松枝」贴图（关闭 Mipmap 防止远景细针被滤波吃光 Alpha，兼顾细密尖锐针形与丰盈体积！）
function createSharpIceNeedleTexture(T) {
  const W = 512, H = 512;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const r = seeded(912345);

  const drawCrystalTwig = (x0, y0, x1, y1, needleLen, pairs, scaleW = 1.0) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const angBase = Math.atan2(dy, dx);

    // 清晰冰蓝细枝芯
    ctx.strokeStyle = 'rgba(115, 175, 228, 0.92)';
    ctx.lineWidth = Math.max(2.6, 4.4 * scaleW);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // 沿枝干两侧绘满饱满清晰的结霜冰针（线宽 2.4~4.2px，缩放到 3D 屏幕后依然根根清晰、绝不被 discard 误杀！）
    for (let i = 0; i <= pairs; i++) {
      const t = i / pairs;
      const bx = x0 + dx * t;
      const by = y0 + dy * t;
      const env = Math.sin(Math.min(1, t * 1.06 + 0.12) * Math.PI * 0.88) * 0.74 + 0.26;
      const nLen = needleLen * env * (0.72 + r() * 0.50);

      for (const side of [-1, 1]) {
        const spread = side * (0.36 + (1 - t) * 0.48 + (r() - 0.5) * 0.22);
        const na = angBase + spread;
        const nx = bx + Math.cos(na) * nLen;
        const ny = by + Math.sin(na) * nLen;

        const ng = ctx.createLinearGradient(bx, by, nx, ny);
        ng.addColorStop(0.0, 'rgba(98, 162, 222, 0.88)');
        ng.addColorStop(0.50, 'rgba(204, 236, 255, 0.96)');
        ng.addColorStop(0.88, 'rgba(255, 255, 255, 1.0)');
        ng.addColorStop(1.0, 'rgba(255, 255, 255, 0.15)');

        ctx.strokeStyle = ng;
        ctx.lineWidth = (2.3 + r() * 2.0) * scaleW;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // 针尖晶莹结晶霜粒
        if (r() < 0.72) {
          const k = 0.55 + r() * 0.42;
          ctx.fillStyle = `rgba(248, 253, 255, ${0.72 + r() * 0.28})`;
          ctx.beginPath();
          ctx.arc(bx + Math.cos(na) * nLen * k, by + Math.sin(na) * nLen * k, (1.6 + r() * 2.2) * scaleW, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 枝梢锐利针尖小簇
    for (let k = -2; k <= 2; k++) {
      const na = angBase + k * 0.22 + (r() - 0.5) * 0.08;
      const tl = needleLen * (0.45 + r() * 0.35);
      ctx.strokeStyle = 'rgba(250, 254, 255, 0.98)';
      ctx.lineWidth = 2.4 * scaleW;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + Math.cos(na) * tl, y1 + Math.sin(na) * tl);
      ctx.stroke();
    }
  };

  // 纤细尖秀且扎实清晰的冷杉分叉枝丫
  drawCrystalTwig(256, 486, 256, 28, 34, 34, 1.02);

  const subBranches = [
    { y: 424, dx: 132, dy: -88, nLen: 30, pairs: 16, sc: 0.96 },
    { y: 356, dx: 140, dy: -92, nLen: 28, pairs: 16, sc: 0.94 },
    { y: 290, dx: 120, dy: -82, nLen: 26, pairs: 14, sc: 0.88 },
    { y: 226, dx: 96,  dy: -70, nLen: 23, pairs: 12, sc: 0.84 },
    { y: 166, dx: 68,  dy: -54, nLen: 20, pairs: 10, sc: 0.78 },
    { y: 112, dx: 42,  dy: -38, nLen: 16, pairs: 8,  sc: 0.72 },
  ];
  for (const sb of subBranches) {
    for (const side of [-1, 1]) {
      const ys = sb.y + (r() - 0.5) * 14;
      const xe = 256 + side * sb.dx * (0.86 + r() * 0.24);
      const ye = ys + sb.dy * (0.86 + r() * 0.24);
      drawCrystalTwig(256, ys, xe, ye, sb.nLen, sb.pairs, sb.sc);
      if (sb.dx > 90) {
        const mx = mix(256, xe, 0.48);
        const my = mix(ys, ye, 0.48);
        drawCrystalTwig(mx, my, mx + side * sb.dx * 0.36, my - sb.dx * 0.36, sb.nLen * 0.74, 8, sb.sc * 0.82);
      }
    }
  }

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  tex.magFilter = T.LinearFilter;
  return tex;
}

// 立体双交叉微翘冰针枝簇几何体
function createMicroSprigGeometry(T) {
  const g1 = new T.PlaneGeometry(0.86, 0.94, 2, 3);
  g1.translate(0, 0.44, 0);
  const p1 = g1.attributes.position;
  for (let i = 0; i < p1.count; i++) {
    const y = p1.getY(i);
    p1.setZ(i, p1.getZ(i) + y * y * 0.14);
  }
  const g2 = new T.PlaneGeometry(0.74, 0.86, 2, 3);
  g2.translate(0, 0.42, 0);
  const p2 = g2.attributes.position;
  for (let i = 0; i < p2.count; i++) {
    const y = p2.getY(i);
    p2.setZ(i, p2.getZ(i) + y * y * 0.12);
  }
  g2.rotateY(Math.PI * 0.48);

  const merged = new T.BufferGeometry();
  const pos1 = g1.attributes.position.array, pos2 = g2.attributes.position.array;
  const uv1 = g1.attributes.uv.array, uv2 = g2.attributes.uv.array;
  const idx1 = g1.index.array, idx2 = g2.index.array;

  const pos = new Float32Array(pos1.length + pos2.length);
  pos.set(pos1, 0); pos.set(pos2, pos1.length);
  const uv = new Float32Array(uv1.length + uv2.length);
  uv.set(uv1, 0); uv.set(uv2, uv1.length);

  const vOffset = pos1.length / 3;
  const indices = new Uint16Array(idx1.length + idx2.length);
  indices.set(idx1, 0);
  for (let i = 0; i < idx2.length; i++) indices[idx1.length + i] = idx2[i] + vOffset;

  merged.setAttribute('position', new T.BufferAttribute(pos, 3));
  merged.setAttribute('uv', new T.BufferAttribute(uv, 2));
  merged.setIndex(new T.BufferAttribute(indices, 1));
  merged.computeVertexNormals();
  return merged;
}

// 立体覆霜冰晶短树干与微张树根（从冰湖圆心 y = 0 稳稳扎根长起至 y = 1.65 隐入树冠下腹，底部清晰可见、绝不穿出树顶！）
function createFrostedTrunkWithRootsGeometry(T, totalHeight = 1.65) {
  const segY = 24;
  const segR = 16;
  const geo = new T.CylinderGeometry(0.085, 0.145, totalHeight, segR, segY, false);
  geo.translate(0, totalHeight * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const r0 = Math.hypot(x, z);
    if (r0 > 1e-4) {
      // 树根部位（y < 0.52）：向四周自然微张 5 道优雅冰霜根脉，稳稳抓牢冰湖同心圆心！
      const rootZone = Math.pow(Math.max(0, 1.0 - y / 0.55), 1.9);
      const rootFlute = 0.55 + 0.45 * Math.cos(ang * 5.0 + y * 1.6);
      const barkRib = 1.0 + 0.08 * Math.sin(ang * 9.0 + y * 6.5);
      const scaleR = barkRib + rootZone * (0.42 + 0.88 * rootFlute);
      pos.setXYZ(i, x * scaleR, y, z * scaleR);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// 512x512 预览图同款：树顶八芒星 36 道细腻放射圣光束（God Rays + 蓝白星晕）
function createStarFlareRaysTexture(T) {
  const S = 512, C = 256;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  ctx.translate(C, C);

  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 236);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 0.96)');
  g.addColorStop(0.08, 'rgba(232, 246, 255, 0.62)');
  g.addColorStop(0.24, 'rgba(162, 214, 255, 0.22)');
  g.addColorStop(0.58, 'rgba(110, 178, 245, 0.06)');
  g.addColorStop(1.0, 'rgba(90, 150, 230, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(-C, -C, S, S);

  const r = seeded(314159);
  for (let i = 0; i < 36; i++) {
    ctx.save();
    const ang = (i / 36) * Math.PI * 2 + (r() - 0.5) * 0.04;
    ctx.rotate(ang);
    const isMajor = i % 9 === 0;
    const isMid = i % 3 === 0;
    const len = isMajor ? 245 : (isMid ? 178 + r() * 46 : 95 + r() * 82);
    const w = isMajor ? 3.2 : (isMid ? 1.8 : 1.1);
    const alpha = isMajor ? 0.68 : (isMid ? 0.34 : 0.16);
    const lg = ctx.createLinearGradient(0, 0, len, 0);
    lg.addColorStop(0.0, `rgba(255, 255, 255, ${alpha})`);
    lg.addColorStop(0.35, `rgba(220, 240, 255, ${alpha * 0.45})`);
    lg.addColorStop(1.0, 'rgba(190, 225, 255, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -w);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, w);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function build3DEightPointStar(T, flareTex) {
  const g = new T.Group();
  const starMat = new T.MeshBasicMaterial({ color: 0xffffff });
  const spikeGeo = new T.OctahedronGeometry(1, 0);

  const vSpike = new T.Mesh(spikeGeo, starMat);
  vSpike.scale.set(0.088, 0.60, 0.088);
  const hSpike = new T.Mesh(spikeGeo, starMat);
  hSpike.scale.set(0.52, 0.088, 0.088);
  const d1 = new T.Mesh(spikeGeo, starMat);
  d1.scale.set(0.062, 0.34, 0.062);
  d1.rotation.z = Math.PI / 4;
  const d2 = new T.Mesh(spikeGeo, starMat);
  d2.scale.set(0.062, 0.34, 0.062);
  d2.rotation.z = -Math.PI / 4;

  g.add(vSpike, hSpike, d1, d2);

  const haloMat = new T.SpriteMaterial({
    map: flareTex,
    color: 0xf0f8ff,
    transparent: true,
    opacity: 0.92,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new T.Sprite(haloMat);
  halo.scale.set(3.45, 3.45, 1);
  g.add(halo);
  g.userData.halo = halo;
  return g;
}

// 1:1 复刻图二预览版文字：清隽优雅的古典衬线斜体 Merry Christmas
function createMerryChristmasTexture(T) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 256);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 400 84px "Times New Roman","Georgia","Baskerville",serif';
  ctx.shadowColor = 'rgba(4, 16, 36, 0.92)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = 'rgba(8, 24, 52, 0.56)';
  ctx.fillText('Merry Christmas', 512, 130);
  ctx.shadowColor = 'rgba(150, 224, 255, 0.58)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = 'rgba(232, 245, 255, 0.97)';
  ctx.fillText('Merry Christmas', 512, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// 单条高细分（520×12）3D 动态翻卷欧根纱曲面几何体（带横向弧形微鼓、自然丝绸波浪褶皱与 3D 翻卷扭转！）
function build3DFoldedOrganzaGeometry(T, curve, uSegs = 520, vSegs = 12, widthFn = () => 1.0) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const pt = new T.Vector3();
  const tan = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  const side = new T.Vector3();
  const binorm = new T.Vector3();
  const spanAxis = new T.Vector3();
  const cupNormal = new T.Vector3();

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    curve.getPoint(u, pt);
    curve.getTangent(u, tan).normalize();

    side.crossVectors(tan, up);
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
    side.normalize();
    binorm.crossVectors(side, tan).normalize();

    // 丝绸在空间中优雅翻卷的扭转角（正前段舒展展示宽面，左右拐弯处自然扭转形成 3D 真丝折叠高光！）
    const twist = 0.14 + Math.sin(u * Math.PI * 4.2 + 0.6) * 0.55 + Math.cos(u * Math.PI * 2.1) * 0.25;
    const ct = Math.cos(twist);
    const st = Math.sin(twist);

    spanAxis.set(
      binorm.x * ct + side.x * st,
      binorm.y * ct + side.y * st,
      binorm.z * ct + side.z * st
    ).normalize();
    cupNormal.crossVectors(tan, spanAxis).normalize();

    const w = widthFn(u);
    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      const s = (v - 0.5) * 2.0; // -1 .. +1
      // 横向柔美微鼓 + 多频柔和丝绸微褶起伏（让每道丝绸褶皱都有真实 3D 法线角度变化！）
      const archCup = (1.0 - s * s) * w * 0.16;
      const silkWave = Math.sin(v * Math.PI * 3.0 + u * 24.0) * w * 0.045 * (1.0 - s * s * 0.4);
      const offsetNormal = archCup + silkWave;
      const offsetSpan = s * w * 0.5;

      positions.push(
        pt.x + spanAxis.x * offsetSpan + cupNormal.x * offsetNormal,
        pt.y + spanAxis.y * offsetSpan + cupNormal.y * offsetNormal,
        pt.z + spanAxis.z * offsetSpan + cupNormal.z * offsetNormal
      );
      uvs.push(u, v);
    }

    if (i < uSegs) {
      const rowA = i * (vSegs + 1);
      const rowB = (i + 1) * (vSegs + 1);
      for (let j = 0; j < vSegs; j++) {
        const a = rowA + j;
        const b = a + 1;
        const c = rowB + j;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function makeAuroraTreeScene(T, scene) {
  const rng = seeded(20261207);
  const root = new T.Group();
  root.name = 'Aurora Crystalline Pine Stage (Exact Preview Master)';
  root.visible = false;
  scene.add(root);

  const stagePivot = new T.Group();
  root.add(stagePivot);

  const glowSprite = createSoftGlowSprite(T);
  const flareRaysTex = createStarFlareRaysTexture(T);
  const sharpNeedleTex = createSharpIceNeedleTexture(T);

  // ==================== 1. 柔和多层竖直琴弦北极光天幕 + 2,400 颗清晰繁星 ====================
  const auroraSkyUniforms = { uTime: { value: 0 } };
  const auroraSky = new T.Mesh(
    new T.PlaneGeometry(84, 42),
    new T.ShaderMaterial({
      uniforms: auroraSkyUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        float hash(float n){ return fract(sin(n) * 43758.5453123); }
        float noise1(float x){
          float i = floor(x), f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(hash(i), hash(i + 1.0), f);
        }
        vec3 auroraCurtain(vec2 uv, float baseY, float heightScale, float rayFreq, float phase, float xMin, float xMax, float strength) {
          float tiltX = uv.x + (uv.x - 0.5) * (uv.y - baseY) * 0.20;
          float rayWarp = (noise1(tiltX * rayFreq * 0.42 + phase) - 0.5) * 0.042;
          float dy = (uv.y - (baseY + rayWarp)) / heightScale;

          float env = smoothstep(-0.16, 0.15, dy) * exp(-max(0.0, dy) * 2.55);
          // 更细腻的竖直琴弦暗纹，杜绝过曝亮绿团
          float r1 = noise1(tiltX * rayFreq + phase * 1.15);
          float r2 = noise1(tiltX * rayFreq * 2.45 - phase * 1.6 + 11.3);
          float r3 = noise1(tiltX * rayFreq * 5.20 + phase * 0.8 + 23.7);
          float rays = 0.16 + 0.84 * pow(clamp(r1 * 0.48 + r2 * 0.34 + r3 * 0.18, 0.0, 1.0), 1.45);

          float xFade = smoothstep(xMin, xMin + 0.14, uv.x) * smoothstep(xMax, xMax - 0.14, uv.x);

          vec3 cGreen  = vec3(0.14, 0.88, 0.56);
          vec3 cTeal   = vec3(0.16, 0.72, 0.70);
          vec3 cPurple = vec3(0.54, 0.30, 0.84);
          vec3 col = mix(cGreen, cTeal, smoothstep(0.0, 0.26, dy));
          col = mix(col, cPurple, smoothstep(0.16, 0.66, dy));
          float bottomEdge = exp(-pow((dy - 0.05) * 5.6, 2.0)) * 0.40;
          col += cGreen * bottomEdge;

          return col * env * rays * xFade * strength;
        }
        void main() {
          vec3 zenith  = vec3(0.008, 0.020, 0.048);
          vec3 midSky  = vec3(0.012, 0.032, 0.074);
          vec3 horizon = vec3(0.018, 0.048, 0.098);
          vec3 col = mix(horizon, mix(midSky, zenith, smoothstep(0.32, 0.96, vUv.y)), smoothstep(0.18, 0.54, vUv.y));

          // 左右对称悬于中上空的柔美极光垂幕（下方留出深蓝星空暗带衬托飘带与星尘！）
          float lCurve1 = 0.53 + 0.14 * smoothstep(0.34, 0.02, vUv.x) + 0.038 * sin(vUv.x * 10.5 + uTime * 0.16);
          float lCurve2 = 0.60 + 0.08 * sin(vUv.x * 9.0 + 1.4 - uTime * 0.13);
          col += auroraCurtain(vUv, lCurve1, 0.27, 62.0, uTime * 0.16,       -0.05, 0.44, 1.06);
          col += auroraCurtain(vUv, lCurve2, 0.31, 78.0, -uTime * 0.14 + 4.2, 0.05, 0.48, 0.68);

          float rCurve1 = 0.51 + 0.16 * smoothstep(0.56, 0.98, vUv.x) + 0.042 * sin(vUv.x * 10.0 - 2.0 - uTime * 0.15);
          float rCurve2 = 0.59 + 0.09 * sin(vUv.x * 8.6 - 1.2 + uTime * 0.12);
          col += auroraCurtain(vUv, rCurve1, 0.28, 60.0, -uTime * 0.15 + 8.1, 0.56, 1.05, 1.10);
          col += auroraCurtain(vUv, rCurve2, 0.32, 74.0, uTime * 0.13 + 2.7,  0.52, 0.96, 0.66);

          float halo = exp(-pow((vUv.x - 0.50) * 3.0, 2.0)) * exp(-pow((vUv.y - 0.62) * 3.6, 2.0));
          col += vec3(0.06, 0.12, 0.24) * halo * 0.36;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  auroraSky.position.set(0, 5.2, -24.0);
  root.add(auroraSky);

  // 2,400 颗清晰锐利针尖繁星
  const bgStarN = 2400;
  const bgStarGeo = new T.BufferGeometry();
  const bgStarPos = new Float32Array(bgStarN * 3);
  const bgStarCol = new Float32Array(bgStarN * 3);
  const bgStarSeed = new Float32Array(bgStarN);
  for (let i = 0; i < bgStarN; i++) {
    bgStarPos[i * 3] = (rng() - 0.5) * 64;
    bgStarPos[i * 3 + 1] = 1.6 + rng() * 20.5;
    bgStarPos[i * 3 + 2] = -22.8 + rng() * 5.0;
    bgStarSeed[i] = rng();
    const k = i % 6;
    if (k === 0) { bgStarCol[i * 3] = 0.78; bgStarCol[i * 3 + 1] = 0.92; bgStarCol[i * 3 + 2] = 1.0; }
    else if (k === 1) { bgStarCol[i * 3] = 1.0; bgStarCol[i * 3 + 1] = 0.95; bgStarCol[i * 3 + 2] = 0.84; }
    else { bgStarCol[i * 3] = 0.92; bgStarCol[i * 3 + 1] = 0.97; bgStarCol[i * 3 + 2] = 1.0; }
  }
  bgStarGeo.setAttribute('position', new T.BufferAttribute(bgStarPos, 3));
  bgStarGeo.setAttribute('color', new T.BufferAttribute(bgStarCol, 3));
  bgStarGeo.setAttribute('aSeed', new T.BufferAttribute(bgStarSeed, 1));
  const bgStarUniforms = { uTime: { value: 0 }, uPixelRatio: { value: 1.5 } };
  root.add(new T.Points(bgStarGeo, new T.ShaderMaterial({
    uniforms: bgStarUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aSeed;
      attribute vec3 color;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vA;
      varying vec3 vCol;
      void main() {
        float tw = 0.45 + 0.55 * sin(uTime * (1.1 + aSeed * 3.4) + aSeed * 50.0);
        vA = tw * (0.38 + 0.62 * pow(aSeed, 1.35));
        vCol = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((1.2 + pow(aSeed, 3.0) * 3.3) * uPixelRatio, 1.1, 4.8);
      }
    `,
    fragmentShader: `
      varying float vA;
      varying vec3 vCol;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float c = exp(-dot(d, d) * 16.0);
        gl_FragColor = vec4(vCol, c * vA);
      }
    `,
  })));

  // ==================== 2. 丝绒平滑深蓝镜面冰湖 + 柔和极光倒影 + 4 圈极纤细同心光环 ====================
  const iceLakeUniforms = {
    uTime: { value: 0 },
    uBaseLevel: { value: 0 },
    uRippleAge: { value: 10.0 },
    uTreeGlow: { value: 0 },
  };
  const iceLake = new T.Mesh(
    new T.PlaneGeometry(68, 48),
    new T.ShaderMaterial({
      uniforms: iceLakeUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBaseLevel;
        uniform float uRippleAge;
        uniform float uTreeGlow;
        varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          vec2 p = (vUv - 0.5) * vec2(68.0, 48.0);
          float r = length(p);
          float fade = exp(-r * 0.052);

          // 极平滑宽柔的冰湖微澜（彻底去除机械密集横条纹，复刻图二平滑黑曜石蓝冰镜！）
          float w1 = noise(vec2(p.x * 0.32 + sin(p.y * 0.35) * 0.6, p.y * 1.45 + uTime * 0.16));
          float w2 = noise(vec2(p.x * 0.85, p.y * 3.80 - uTime * 0.12));
          float softRipple = 0.58 + 0.42 * (w1 * 0.68 + w2 * 0.32);

          // 预览图同款深邃午夜蓝黑镜面冰湖（压深底色杜绝发亮青地板感！）
          vec3 deepLake = mix(vec3(0.005, 0.014, 0.038), vec3(0.014, 0.036, 0.082), smoothstep(14.0, 1.2, r) * softRipple);

          // 左右两翼温润宽柔的翡翠绿极光水波倒影（降低高频横条纹，复刻预览图沉静润泽冰镜！）
          float lGlow = exp(-pow((p.x + 4.8) * 0.25, 2.0)) * exp(-pow((p.y - 0.6) * 0.20, 2.0));
          float rGlow = exp(-pow((p.x - 5.2) * 0.24, 2.0)) * exp(-pow((p.y - 0.2) * 0.20, 2.0));
          float ripMod = 0.50 + 0.50 * (noise(vec2(p.x * 0.65, p.y * 3.2 + uTime * 0.18)) * 0.65 + noise(vec2(p.x * 1.4, p.y * 6.5 - uTime * 0.14)) * 0.35);
          vec3 auroraRef = (vec3(0.08, 0.68, 0.44) * (lGlow + rGlow) + vec3(0.14, 0.32, 0.64) * (lGlow + rGlow) * 0.45) * ripMod;

          // 正中央冰晶树冠投射在冰镜上的清透银蓝垂直倒影
          float crownRef = exp(-pow(p.x * 0.58, 2.0)) * exp(-abs(p.y) * 0.20);
          vec3 treeRef = vec3(0.36, 0.64, 0.92) * crownRef * ripMod * uTreeGlow * 0.62;

          // 圆心附近极轻柔的蓝冰微光
          vec3 baseGlow = vec3(0.18, 0.48, 0.76) * exp(-r * r * 0.16) * uBaseLevel * 0.20;

          // 4 圈极纤细清脆青白同心椭圆光环（精准复刻图二环距与纤细度！）
          float fineRings = 0.0;
          float radii[4];
          radii[0] = 2.04;
          radii[1] = 2.52;
          radii[2] = 3.06;
          radii[3] = 3.64;
          for (int i = 0; i < 4; i++) {
            float rad = radii[i] + sin(uTime * 0.60 - float(i)) * 0.012;
            float thin = exp(-pow((r - rad) * 46.0, 2.0));
            float softGlow = exp(-pow((r - rad) * 9.5, 2.0)) * 0.18;
            fineRings += (thin * 1.08 + softGlow) * (1.0 - float(i) * 0.08);
          }

          // ① 星珠滴落激起的水波涟漪（在 2.6 秒内平滑消散，绝不在树长成后在屏幕边角留下多余孤线！）
          float dropRipple = 0.0;
          if (uRippleAge < 2.8) {
            for (int k = 0; k < 4; k++) {
              float tRing = uRippleAge - float(k) * 0.18;
              if (tRing > 0.0) {
                float rad = tRing * 2.45;
                dropRipple += exp(-pow((r - rad) * 16.0, 2.0)) * exp(-tRing * 1.95) * (1.22 - float(k) * 0.20);
              }
            }
          }

          vec3 ringCol = vec3(0.72, 0.96, 1.0) * (fineRings * uBaseLevel + dropRipple);
          vec3 col = (deepLake + auroraRef * 0.85 + treeRef + baseGlow) * fade + ringCol;
          float alpha = clamp(fade * 0.97 + (fineRings * uBaseLevel + dropRipple) * 0.92, 0.0, 0.99);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    })
  );
  iceLake.rotation.x = -Math.PI / 2;
  iceLake.position.y = 0.01;
  root.add(iceLake);

  // ① 空中滴落激起涟漪的晶莹星珠
  const dropStarMat = new T.SpriteMaterial({
    map: flareRaysTex,
    color: 0xe6f9ff,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const dropStar = new T.Sprite(dropStarMat);
  dropStar.scale.set(0.95, 0.95, 1);
  dropStar.visible = false;
  root.add(dropStar);

  // ==================== 3. 4 层写实结晶圣诞树（清晰覆霜冰晶树根 + 真实分叉枝骨 + 丰盈冷银高镂空冰针 + 28,000 沿枝碎冰点云！） ====================
  const treeBaseY = 0.68; // 底部留出清晰可见的覆霜冰晶短树干与树根，稳稳扎根在冰湖圆心！
  const treeTopY = 5.20;
  const treeH = treeTopY - treeBaseY; // 4.52
  const treeBaseR = 1.60;

  // 3A. 清晰立体覆霜冰晶短树干与微张树根（高度 1.65，下端扎根冰面清晰可见、上端自然隐入茂密冰针树冠！）
  const trunkUniforms = { uGrowth: { value: 0 }, uTime: { value: 0 } };
  const trunkGeo = createFrostedTrunkWithRootsGeometry(T, 1.65);
  const trunkMat = new T.ShaderMaterial({
    uniforms: trunkUniforms,
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uGrowth;
      uniform float uTime;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        // 随树生长率先从水面长出树根与树干
        float trunkProgress = clamp(uGrowth * 2.8, 0.0, 1.0);
        if (vUv.y > trunkProgress + 0.02) discard;
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(abs(dot(normalize(vNormalW), V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 1.65);
        // 立体覆霜树皮纵纹与细碎冰晶微闪
        float frostBark = 0.5 + 0.5 * sin(vUv.x * 48.0 + sin(vUv.y * 26.0) * 1.6);
        float frostSpeck = pow(max(0.0, sin(vWorldPos.x * 54.0 + vWorldPos.y * 46.0) * cos(vWorldPos.z * 52.0)), 8.0);
        vec3 deepCore  = vec3(0.07, 0.21, 0.44);
        vec3 frostMid  = vec3(0.36, 0.64, 0.88);
        vec3 frostEdge = vec3(0.90, 0.97, 1.00);
        vec3 col = mix(deepCore, frostMid, frostBark * 0.68);
        col = mix(col, frostEdge, fresnel * 0.84);
        col += vec3(0.95, 0.99, 1.0) * frostSpeck * 0.55;
        // 树根入水处轻柔承接同心光环冷青反光
        float rootGlow = exp(-vWorldPos.y * 4.2) * 0.30;
        col += vec3(0.48, 0.86, 1.0) * rootGlow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const trunkMesh = new T.Mesh(trunkGeo, trunkMat);
  trunkMesh.visible = false;
  stagePivot.add(trunkMesh);

  // 树根下方柔和冰晶水波光晕（托出树根与水面接触感）
  const rootHalo = new T.Sprite(new T.SpriteMaterial({
    map: glowSprite,
    color: 0x74c6ff,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }));
  rootHalo.position.set(0, 0.24, 0.02);
  rootHalo.scale.set(1.55, 0.68, 1);
  root.add(rootHalo);

  // 3B. 黄金螺旋连续无分层生成 145 根真实 3D 分叉松枝（彻底消灭一圈圈“水平千层蛋糕层”！还原预览图自然斜向放射、嶙峋通透的冷杉轮廓！）
  const totalMainBranches = 145;
  const branchCurves = [];
  const skeletonPosList = [];
  const skeletonUList = [];

  for (let bIdx = 0; bIdx < totalMainBranches; bIdx++) {
    // 偏向中下层自然密实、越往上越纤秀尖锐的连续高度分布（无任何水平层级台阶！）
    const rawF = bIdx / (totalMainBranches - 1);
    const u = clamp(Math.pow(rawF, 1.18) + (rng() - 0.5) * 0.045, 0.0, 0.98);
    // 底部中央微微上拱留出清晰可见的覆霜冰晶树根窗口，外侧枝梢自然舒展参差
    const baseY = treeBaseY + u * (treeH - 0.12);
    const tierEnvelope = Math.pow(1.0 - u, 0.90) * (0.86 + 0.24 * rng());
    const bLen = Math.max(0.16, treeBaseR * tierEnvelope);

    // 黄金角螺旋排布（完全打破水平对齐！）
    const yawA = bIdx * 2.3999632 + (rng() - 0.5) * 0.42;
    const dirX = Math.cos(yawA);
    const dirZ = Math.sin(yawA);

    // 预览图核心松枝形态：每一根枝条都带着自然的斜向上仰角（约 14° ~ 40°），枝梢轻盈微扬！
    const liftSlope = mix(0.14, 0.52, u) + (rng() - 0.5) * 0.14;
    const p0 = new T.Vector3(dirX * 0.05, baseY, dirZ * 0.05);
    const p1 = new T.Vector3(dirX * bLen * 0.42, baseY + bLen * liftSlope * 0.28 - 0.03 * (1 - u), dirZ * bLen * 0.42);
    const p2 = new T.Vector3(dirX * bLen * 0.78, baseY + bLen * liftSlope * 0.72, dirZ * bLen * 0.78);
    const p3 = new T.Vector3(dirX * bLen,        baseY + bLen * liftSlope, dirZ * bLen);

    const curve = new T.CatmullRomCurve3([p0, p1, p2, p3]);
    const segs = 5;
    const pts = curve.getPoints(segs);
    branchCurves.push({ curve, pts, u, len: bLen, yaw: yawA });

    for (let s = 0; s < segs; s++) {
      skeletonPosList.push(pts[s].x, pts[s].y, pts[s].z, pts[s + 1].x, pts[s + 1].y, pts[s + 1].z);
      skeletonUList.push(u, u);
    }

    // 较长主枝斜向上分出立体二级小枝杈（营造丰富参差的立体雪松碎轮廓！）
    if (bLen > 0.38) {
      for (const frac of [0.36, 0.65]) {
        const origin = curve.getPoint(frac);
        for (const side of [-1, 1]) {
          const subYaw = yawA + side * (0.45 + rng() * 0.30);
          const subLen = bLen * (1.0 - frac) * (0.56 + rng() * 0.30);
          const subLift = (0.24 + rng() * 0.26) * subLen;
          const sp1 = new T.Vector3(
            origin.x + Math.cos(subYaw) * subLen * 0.52,
            origin.y + subLift * 0.45,
            origin.z + Math.sin(subYaw) * subLen * 0.52
          );
          const sp2 = new T.Vector3(
            origin.x + Math.cos(subYaw) * subLen,
            origin.y + subLift,
            origin.z + Math.sin(subYaw) * subLen
          );
          const subCurve = new T.CatmullRomCurve3([origin, sp1, sp2]);
          branchCurves.push({ curve: subCurve, pts: subCurve.getPoints(4), u, len: subLen, yaw: subYaw, isSub: true });
          skeletonPosList.push(origin.x, origin.y, origin.z, sp2.x, sp2.y, sp2.z);
          skeletonUList.push(u, u);
        }
      }
    }
  }

  // 3D 深海冰蓝枝骨线网（增强枝隙骨骼真实感）
  const skelGeo = new T.BufferGeometry();
  skelGeo.setAttribute('position', new T.Float32BufferAttribute(skeletonPosList, 3));
  skelGeo.setAttribute('aU', new T.Float32BufferAttribute(skeletonUList, 1));
  const skelUniforms = { uGrowth: { value: 0 } };
  const skelLines = new T.LineSegments(skelGeo, new T.ShaderMaterial({
    uniforms: skelUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float aU;
      uniform float uGrowth;
      varying float vVis;
      void main() {
        vVis = 1.0 - smoothstep(uGrowth - 0.08, uGrowth + 0.02, aU);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying float vVis;
      void main() {
        if (vVis <= 0.01) discard;
        gl_FragColor = vec4(0.10, 0.28, 0.50, vVis * 0.72);
      }
    `,
  }));
  stagePivot.add(skelLines);

  // 3C. 2,100 簇微缩尖锐高镂空「结晶冰刺松针」（严格沿真实枝骨生长 + Radial AO 压低大面积死白！）
  const sprigGeo = createMicroSprigGeometry(T);
  const sprigMeta = [];
  const tmpBranchPt = new T.Vector3();
  const tmpBranchTan = new T.Vector3();

  for (const br of branchCurves) {
    const countOnBranch = br.isSub
      ? Math.max(3, Math.round(br.len * 9.5))
      : Math.max(6, Math.round(br.len * 13.5));
    for (let k = 0; k < countOnBranch; k++) {
      const f = (k + 0.20 + rng() * 0.55) / countOnBranch;
      br.curve.getPoint(clamp(f, 0.05, 1.0), tmpBranchPt);
      br.curve.getTangent(clamp(f, 0.05, 1.0), tmpBranchTan).normalize();

      const radialApprox = clamp(Math.hypot(tmpBranchPt.x, tmpBranchPt.z) / Math.max(0.18, treeBaseR * Math.pow(1 - br.u, 0.88)), 0.0, 1.15);
      const sideJitter = (k % 2 === 0 ? 1 : -1) * (0.35 + rng() * 0.55);
      const sprigYaw = br.yaw + sideJitter;
      // 自由斜向放射张角（30°~68° 自然散开，绝不形成水平饼层！）
      const pitch = mix(0.88, 0.36, br.u) - f * 0.16 + (rng() - 0.5) * 0.42;
      const sc = mix(0.64, 0.26, Math.pow(br.u, 0.78)) * mix(1.04, 0.66, f) * (0.76 + rng() * 0.40);

      sprigMeta.push({
        x: tmpBranchPt.x + (rng() - 0.5) * 0.06,
        y: tmpBranchPt.y + (rng() - 0.5) * 0.05,
        z: tmpBranchPt.z + (rng() - 0.5) * 0.06,
        yaw: sprigYaw,
        pitch,
        roll: (rng() - 0.5) * 0.65,
        sc,
        u: br.u,
        radial: radialApprox,
        branchFrac: f,
        seed: rng(),
      });
    }
  }
  // 树顶尖梢加 36 簇纤细直立冰针直托八芒星
  for (let i = 0; i < 36; i++) {
    const f = i / 36;
    const a = i * 2.39996;
    const r = (1 - f) * 0.16;
    sprigMeta.push({
      x: Math.cos(a) * r,
      y: treeTopY - 0.48 + f * 0.46,
      z: Math.sin(a) * r,
      yaw: a,
      pitch: 0.24 + (1 - f) * 0.32,
      roll: (rng() - 0.5) * 0.4,
      sc: mix(0.32, 0.15, f),
      u: 0.90 + f * 0.10,
      radial: 0.72 + f * 0.28,
      branchFrac: 0.8,
      seed: rng(),
    });
  }

  const actualSprigCount = sprigMeta.length;
  const sprigRadialArr = new Float32Array(actualSprigCount);
  const sprigTierArr = new Float32Array(actualSprigCount);
  const sprigSeedArr = new Float32Array(actualSprigCount);
  for (let i = 0; i < actualSprigCount; i++) {
    sprigRadialArr[i] = sprigMeta[i].radial;
    sprigTierArr[i] = sprigMeta[i].u;
    sprigSeedArr[i] = sprigMeta[i].seed;
  }
  sprigGeo.setAttribute('aRadial', new T.InstancedBufferAttribute(sprigRadialArr, 1));
  sprigGeo.setAttribute('aTierU', new T.InstancedBufferAttribute(sprigTierArr, 1));
  sprigGeo.setAttribute('aSeed', new T.InstancedBufferAttribute(sprigSeedArr, 1));

  const sprigUniforms = {
    uMap: { value: sharpNeedleTex },
    uTime: { value: 0 },
    uTopLight: { value: 0 },
  };
  const sprigMat = new T.ShaderMaterial({
    uniforms: sprigUniforms,
    side: T.DoubleSide,
    vertexShader: `
      attribute float aRadial;
      attribute float aTierU;
      attribute float aSeed;
      varying vec2 vUv;
      varying float vRadial;
      varying float vTierU;
      varying float vSeed;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vRadial = aRadial;
        vTierU = aTierU;
        vSeed = aSeed;
        vec4 lp = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          lp = instanceMatrix * lp;
        #endif
        vec4 wp = modelMatrix * lp;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uTopLight;
      varying vec2 vUv;
      varying float vRadial;
      varying float vTierU;
      varying float vSeed;
      varying vec3 vWorldPos;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        // 低阈值 alpha 裁切 + 关闭 Mipmap：保证每一根冰霜松针 100% 清晰可见、绝不被吞没！
        if (tex.a < 0.09) discard;

        // 3D 有机斑驳结晶明暗起伏（打破均匀亮度，还原预览图冷蓝阴影与碎钻白斑驳交错的真雾凇质感！）
        float radialAO = smoothstep(0.10, 0.94, vRadial);
        float mottle = 0.5 + 0.5 * sin(vWorldPos.x * 4.6 + sin(vWorldPos.y * 3.8)) * cos(vWorldPos.z * 4.4 + vWorldPos.y * 2.9);
        float tipGrad  = clamp(radialAO * 0.48 + vUv.y * 0.38 + mottle * 0.22, 0.0, 1.0);

        vec3 cAbyssIce  = vec3(0.05, 0.17, 0.38);
        vec3 cSteelBlue = vec3(0.32, 0.58, 0.84);
        vec3 cSilverIce = vec3(0.74, 0.89, 0.98);
        vec3 cDiamond   = vec3(0.98, 0.99, 1.00);

        vec3 col = mix(cAbyssIce, cSteelBlue, smoothstep(0.06, 0.46, tipGrad));
        col = mix(col, cSilverIce, smoothstep(0.42, 0.78, tipGrad));
        col = mix(col, cDiamond, smoothstep(0.72, 0.98, tipGrad) * smoothstep(0.45, 0.92, tex.r));

        col *= mix(0.62, 1.18, tex.r);

        float zDepth = smoothstep(-1.2, 1.4, vWorldPos.z);
        col *= mix(0.60, 1.10, zDepth);

        float topWash = smoothstep(0.55, 1.0, vTierU) * (0.18 + uTopLight * 0.24);
        col += vec3(0.68, 0.86, 1.0) * topWash * vUv.y;

        float facet = pow(max(0.0, sin(vWorldPos.x * 36.0 + vWorldPos.y * 42.0 + uTime * 2.2 + vSeed * 50.0)
                                   * cos(vWorldPos.z * 32.0 - uTime * 1.8 + vSeed * 31.0)), 12.0);
        col += vec3(1.0) * facet * tipGrad * 0.90;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sprigInst = new T.InstancedMesh(sprigGeo, sprigMat, actualSprigCount);
  sprigInst.frustumCulled = false;
  stagePivot.add(sprigInst);
  const sprigDummy = new T.Object3D();

  // 3D. 28,000 颗精确沿着真实 3D 分叉松枝生长的「微米级冰霜碎钻点云」（赋予图二摄影级毛茸茸碎冰质感！）
  const crystalN = 28000;
  const crystalGeo = new T.BufferGeometry();
  const crystalPos = new Float32Array(crystalN * 3);
  const crystalCol = new Float32Array(crystalN * 3);
  const crystalU = new Float32Array(crystalN);
  const crystalSeed = new Float32Array(crystalN);
  const cTmp = new T.Vector3();

  for (let i = 0; i < crystalN; i++) {
    const br = branchCurves[Math.floor(rng() * branchCurves.length)];
    // 偏向枝中后段至梢头结满浓密细碎冰晶
    const f = Math.pow(rng(), 0.72);
    br.curve.getPoint(f, cTmp);
    const spread = (0.025 + rng() * 0.14) * mix(1.0, 0.45, br.u);
    const ang = rng() * Math.PI * 2;
    const phi = (rng() - 0.5) * Math.PI;
    crystalPos[i * 3] = cTmp.x + Math.cos(ang) * Math.cos(phi) * spread;
    crystalPos[i * 3 + 1] = cTmp.y + Math.sin(phi) * spread * 0.75;
    crystalPos[i * 3 + 2] = cTmp.z + Math.sin(ang) * Math.cos(phi) * spread;
    crystalU[i] = br.u;
    crystalSeed[i] = rng();

    // 越靠近梢头越晶莹钻白，靠内层呈通透冷冰蓝
    const bright = clamp(f * 0.75 + rng() * 0.35, 0, 1);
    if (bright > 0.72) {
      crystalCol[i * 3] = 0.94; crystalCol[i * 3 + 1] = 0.98; crystalCol[i * 3 + 2] = 1.0;
    } else if (bright > 0.38) {
      crystalCol[i * 3] = 0.56; crystalCol[i * 3 + 1] = 0.80; crystalCol[i * 3 + 2] = 0.98;
    } else {
      crystalCol[i * 3] = 0.24; crystalCol[i * 3 + 1] = 0.52; crystalCol[i * 3 + 2] = 0.82;
    }
  }
  crystalGeo.setAttribute('position', new T.BufferAttribute(crystalPos, 3));
  crystalGeo.setAttribute('color', new T.BufferAttribute(crystalCol, 3));
  crystalGeo.setAttribute('aU', new T.BufferAttribute(crystalU, 1));
  crystalGeo.setAttribute('aSeed', new T.BufferAttribute(crystalSeed, 1));
  const crystalUniforms = { uTime: { value: 0 }, uGrowth: { value: 0 }, uPixelRatio: { value: 1.5 } };
  const crystalPts = new T.Points(crystalGeo, new T.ShaderMaterial({
    uniforms: crystalUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aU;
      attribute float aSeed;
      attribute vec3 color;
      uniform float uTime;
      uniform float uGrowth;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying vec3 vCol;
      void main() {
        float vis = 1.0 - smoothstep(uGrowth - 0.10, uGrowth + 0.015, aU);
        float tw = 0.36 + 0.64 * pow(0.5 + 0.5 * sin(uTime * (2.0 + aSeed * 5.0) + aSeed * 43.0), 2.0);
        vAlpha = vis * tw * 0.58;
        vCol = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((8.5 + pow(aSeed, 2.2) * 16.0) * uPixelRatio / max(1.0, -mv.z), 1.2, 6.2);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying vec3 vCol;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        gl_FragColor = vec4(vCol, exp(-dot(d, d) * 26.0) * vAlpha);
      }
    `,
  }));
  crystalPts.frustumCulled = false;
  stagePivot.add(crystalPts);

  // 3E. 树身璀璨锐利星芒灯珠（在冷暗冰蓝树底衬托下如碎钻与暖金星灯般闪耀！）
  const makeBranchSparkles = (count, sizeMin, sizeMax, palette, flareBoost = 1.0, warmFocus = false) => {
    const geo = new T.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const hArr = new Float32Array(count);
    const seedArr = new Float32Array(count);
    const pt = new T.Vector3();
    for (let i = 0; i < count; i++) {
      const br = branchCurves[Math.floor(rng() * branchCurves.length)];
      const f = warmFocus ? (0.68 + rng() * 0.32) : (0.42 + rng() * 0.58);
      br.curve.getPoint(f, pt);
      // 外推到枝梢最外表面，绝不被茂密冰针遮挡，确保暖金十字星芒在冷冰蓝树冠表面清晰闪耀！
      const pushOut = warmFocus ? 1.14 : 1.07;
      pos[i * 3] = pt.x * pushOut;
      pos[i * 3 + 1] = pt.y + (rng() - 0.5) * 0.05;
      pos[i * 3 + 2] = pt.z * pushOut;
      hArr[i] = br.u;
      seedArr[i] = rng();
      const c = palette[i % palette.length];
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    geo.setAttribute('aU', new T.BufferAttribute(hArr, 1));
    geo.setAttribute('aSeed', new T.BufferAttribute(seedArr, 1));
    const uniforms = { uTime: { value: 0 }, uReveal: { value: 0 }, uPixelRatio: { value: 1.5 } };
    const mat = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        attribute float aU;
        attribute float aSeed;
        attribute vec3 color;
        uniform float uTime;
        uniform float uReveal;
        uniform float uPixelRatio;
        varying vec3 vCol;
        varying float vAlpha;
        void main() {
          float appear = 1.0 - smoothstep(uReveal - 0.08, uReveal + 0.02, aU);
          float tw = 0.54 + 0.46 * pow(0.5 + 0.5 * sin(uTime * (1.8 + aSeed * 3.8) + aSeed * 37.0), 2.0);
          vCol = color;
          vAlpha = appear * tw;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp((${sizeMin.toFixed(1)} + aSeed * ${(sizeMax - sizeMin).toFixed(1)}) * uPixelRatio / max(1.0, -mv.z), 4.0, 56.0);
        }
      `,
      fragmentShader: `
        varying vec3 vCol;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.01) discard;
          vec2 d = gl_PointCoord - 0.5;
          float r2 = dot(d, d);
          float core = exp(-r2 * 82.0);
          float crossH = exp(-abs(d.y) * 52.0) * exp(-abs(d.x) * 4.5) * ${(1.05 * flareBoost).toFixed(2)};
          float crossV = exp(-abs(d.x) * 52.0) * exp(-abs(d.y) * 4.5) * ${(1.05 * flareBoost).toFixed(2)};
          vec2 rd = vec2(d.x + d.y, d.x - d.y) * 0.7071;
          float diag = (exp(-abs(rd.y) * 54.0) * exp(-abs(rd.x) * 9.5) + exp(-abs(rd.x) * 54.0) * exp(-abs(rd.y) * 9.5)) * ${(0.36 * flareBoost).toFixed(2)};
          float halo = exp(-r2 * 13.0) * 0.30;
          vec3 col = mix(vCol, vec3(1.0), core * 0.80) * 1.48;
          gl_FragColor = vec4(col, clamp(core + crossH + crossV + diag + halo, 0.0, 1.0) * vAlpha);
        }
      `,
    });
    const pts = new T.Points(geo, mat);
    pts.frustumCulled = false;
    return { pts, uniforms };
  };

  // 34 颗高对比锐利暖琥珀金十字长芒星（图二点睛之笔！挂在树冠外梢，冷蓝衬暖金一眼惊艳！）
  const heroWarmStars = makeBranchSparkles(34, 290, 480, [
    [1.0, 0.72, 0.22],
    [1.0, 0.80, 0.34],
    [1.0, 0.64, 0.16],
  ], 1.38, true);
  stagePivot.add(heroWarmStars.pts);

  // 110 颗锐利冰白与冰青钻星点缀枝梢
  const diamondStars = makeBranchSparkles(110, 62, 130, [
    [0.92, 0.98, 1.0],
    [0.64, 0.94, 1.0],
    [1.0, 0.96, 0.86],
  ], 0.92, false);
  stagePivot.add(diamondStars.pts);

  // 生长引路星轨曲线（供 ② 一掌一指生长领航星攀升使用）
  const guideSpiralPts = [];
  for (let i = 0; i <= 200; i++) {
    const u = i / 200;
    const y = treeBaseY * 0.5 + u * (treeTopY - treeBaseY * 0.5);
    const r = Math.max(0.04, (treeBaseR + 0.06) * Math.pow(1 - u, 0.88));
    const a = u * Math.PI * 2 * 5.0;
    guideSpiralPts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const treeSpiralCurve = new T.CatmullRomCurve3(guideSpiralPts);
  const treeSpiralUniforms = { uGrowth: { value: 0 } };
  const treeSpiralMat = new T.ShaderMaterial({
    uniforms: treeSpiralUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uGrowth;
      varying vec2 vUv;
      void main() {
        float vis = (1.0 - smoothstep(uGrowth - 0.02, uGrowth + 0.008, vUv.x)) * (1.0 - smoothstep(0.88, 0.995, uGrowth));
        if (vis <= 0.001) discard;
        float headGlow = exp(-pow((vUv.x - uGrowth) * 16.0, 2.0));
        gl_FragColor = vec4(vec3(0.84, 0.96, 1.0), vis * (0.45 + headGlow * 0.55));
      }
    `,
  });
  stagePivot.add(new T.Mesh(new T.TubeGeometry(treeSpiralCurve, 200, 0.010, 6, false), treeSpiralMat));

  // 3F. 树顶修长纯白八芒大星 + 36 道圣光放射芒
  const topStar3D = build3DEightPointStar(T, flareRaysTex);
  topStar3D.visible = false;
  stagePivot.add(topStar3D);

  const starBurstRingMat = new T.MeshBasicMaterial({
    color: 0xd8f6ff,
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const starBurstRing = new T.Mesh(new T.RingGeometry(0.78, 1.0, 48), starBurstRingMat);
  starBurstRing.position.set(0, treeTopY + 0.24, 0);
  starBurstRing.visible = false;
  root.add(starBurstRing);

  // 3G. 居中于冰晶树根正前方、同心圆环正中的 Merry Christmas + 清晰明亮水波翻转倒影！
  const merryTex = createMerryChristmasTexture(T);
  const merryMat = new T.MeshBasicMaterial({
    map: merryTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const merryMesh = new T.Mesh(new T.PlaneGeometry(3.25, 0.80), merryMat);
  merryMesh.position.set(0, 0.19, 2.74);
  root.add(merryMesh);

  const merryRefUniforms = { uMap: { value: merryTex }, uTime: { value: 0 }, uOpacity: { value: 0 } };
  const merryRefMesh = new T.Mesh(
    new T.PlaneGeometry(3.25, 0.94),
    new T.ShaderMaterial({
      uniforms: merryRefUniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          // 镜像翻转 + 细腻横向冰湖水波揉碎感（清亮逼真地复刻预览图底部清晰倒影！）
          float rip = sin(vUv.y * 44.0 + uTime * 2.0) * 0.016 + sin(vUv.y * 86.0 - uTime * 1.4) * 0.006;
          vec2 uv = vec2(vUv.x + rip, 1.0 - vUv.y);
          vec4 tex = texture2D(uMap, clamp(uv, 0.0, 1.0));
          float verticalFade = smoothstep(0.02, 0.98, vUv.y);
          float rippleBands = 0.72 + 0.28 * sin(vUv.y * 52.0 - uTime * 1.8);
          gl_FragColor = vec4(tex.rgb * vec3(0.88, 0.96, 1.0) * 1.42, clamp(tex.a * verticalFade * rippleBands * uOpacity, 0.0, 1.0));
        }
      `,
    })
  );
  merryRefMesh.position.set(0, -0.35, 2.94);
  merryRefMesh.rotation.x = -0.14;
  root.add(merryRefMesh);

  // ==================== 4. 手势 ④：1:1 复刻图二「单条 3D 翻卷珍珠白透虹彩欧根纱 + 3,600 颗定向外缘星尘雾」 ====================
  const ribbonGroup = new T.Group();
  root.add(ribbonGroup);

  // 严格按预览图「对角线斜向流动 S 构图」重构单条柔雾欧根纱曲线（告别水平硬圈滑梯感！）：
  // 1) 右下暖香槟金轻纱飘尾（由内光环右下斜上外展） -> 穿向树后
  // 2) 左下翡翠青白柔美水袖大弧 -> 左低右高斜掠树身正前方 -> 右腰梦幻淡紫+冰青柔美回折 -> 绕至树右肩后
  // 3) 左上轻灵冰青→微金小斜弧紧贴树肩 -> 柔顺收尖直抵八芒星根部
  const silkCurve = new T.CatmullRomCurve3([
    new T.Vector3( 0.85, 0.42,  1.15), // 0.00 右下贴近光环柔消
    new T.Vector3( 2.85, 0.88,  0.95), // 0.09 右下暖香槟金宽尾弧底
    new T.Vector3( 3.18, 1.58,  0.18), // 0.18 右下暖香槟金外弯
    new T.Vector3( 1.72, 2.08, -1.25), // 0.28 穿向树后
    new T.Vector3(-0.95, 1.62, -1.65), // 0.37 树左后低弧过渡
    new T.Vector3(-2.68, 1.38,  0.45), // 0.46 左下腰圆润托底
    new T.Vector3(-2.82, 2.15,  1.32), // 0.55 左腰翡翠青白柔美水袖大弧（左低右高起势！）
    new T.Vector3(-0.35, 2.48,  1.88), // 0.64 斜向优雅轻掠树腹正前方
    new T.Vector3( 1.88, 2.58,  1.42), // 0.72 右腰柔粉紫+冰青转折
    new T.Vector3( 2.22, 3.06,  0.22), // 0.79 右肩柔和回折
    new T.Vector3( 0.55, 3.38, -1.05), // 0.86 绕树后斜切向左上
    new T.Vector3(-1.28, 3.74,  0.62), // 0.92 左上暖金小弧下弯
    new T.Vector3(-1.32, 4.44,  0.76), // 0.96 左上冰青小弧外弯（紧贴树肩！）
    new T.Vector3(-0.08, 5.10,  0.12), // 1.00 柔顺收尖贴合树顶八芒星
  ], false, 'catmullrom', 0.5);

  const silkWidthFn = (u) => {
    const startTaper = smooth(0.0, 0.14, u);
    const endTaper = 1.0 - smooth(0.88, 1.0, u);
    return mix(1.12, 0.34, Math.pow(u, 0.75)) * startTaper * endTaper;
  };
  const silkGeo = build3DFoldedOrganzaGeometry(T, silkCurve, 520, 12, silkWidthFn);

  const silkUniforms = { uTime: { value: 0 }, uReveal: { value: 0 } };
  const makeSilkOrganzaMat = (isGlowPass = false) => new T.ShaderMaterial({
    uniforms: silkUniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: isGlowPass ? T.AdditiveBlending : T.NormalBlending,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uReveal;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        float vis = 1.0 - smoothstep(uReveal - 0.10, uReveal + 0.02, vUv.x);
        if (vis <= 0.001) discard;

        // === 1:1 复刻预览图「薄如蝉翼、云雾柔边」真丝欧根纱（彻底去除生硬塑料条纹与硬白边！） ===
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(abs(dot(normalize(vNormalW), V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 1.45);

        float arch = sin(vUv.y * 3.14159265);
        // 极其柔和自然的云雾纱体 + 轻柔细腻的 10 道流动丝绸微纹（无生硬粗白杠！）
        float sheerMist = pow(max(0.0, arch), 0.90) * 0.34;
        float softRim   = (exp(-pow((vUv.y - 0.07) * 11.0, 2.0)) + exp(-pow((vUv.y - 0.93) * 11.0, 2.0))) * 0.36;
        float waveSilk  = (0.5 + 0.5 * sin(vUv.y * 22.0 + sin(vUv.x * 10.0 - uTime * 0.7) * 2.2)) * arch * 0.24;
        float fineSilk  = (0.5 + 0.5 * cos(vUv.y * 44.0 - sin(vUv.x * 14.0 + uTime * 0.6) * 2.6)) * arch * 0.14;

        float ends = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));

        vec3 cChampagne = vec3(1.00, 0.90, 0.68);
        vec3 cEmerald   = vec3(0.50, 0.98, 0.88);
        vec3 cLilac     = vec3(0.86, 0.72, 1.00);
        vec3 cIcePearl  = vec3(0.74, 0.96, 1.00);

        float u = vUv.x;
        vec3 tint;
        if (u < 0.30) {
          tint = mix(cChampagne, cEmerald, smoothstep(0.05, 0.30, u));
        } else if (u < 0.68) {
          tint = mix(cEmerald, cLilac, smoothstep(0.52, 0.68, u));
        } else if (u < 0.88) {
          tint = mix(cLilac, cChampagne, smoothstep(0.76, 0.88, u));
        } else {
          tint = mix(cChampagne, cIcePearl, smoothstep(0.88, 0.98, u));
        }

        float gleam = clamp(softRim + waveSilk * 0.8 + fresnel * 0.72, 0.0, 1.0);
        vec3 finalCol = mix(tint, vec3(0.98, 1.00, 1.00), gleam * 0.46);
        float density = (sheerMist + softRim + waveSilk + fineSilk + fresnel * 0.42) * ends * vis;
        ${isGlowPass
          ? 'gl_FragColor = vec4(finalCol * 1.08, clamp(density * 0.20, 0.0, 0.28));'
          : 'gl_FragColor = vec4(finalCol, clamp(density * 0.56, 0.0, 0.64));'}
      }
    `,
  });

  const silkRibbonMesh = new T.Mesh(silkGeo, makeSilkOrganzaMat(false));
  const silkRibbonGlow = new T.Mesh(silkGeo, makeSilkOrganzaMat(true));
  silkRibbonMesh.visible = false;
  silkRibbonGlow.visible = false;
  ribbonGroup.add(silkRibbonMesh, silkRibbonGlow);

  // 5,200 颗定向外缘璀璨钻石星尘雾（重点密布于左腰、右腰、右下、左上 4 处大外弯外缘，复刻图二炸裂微星雾！）
  const dustN = 5200;
  const dustGeo = new T.BufferGeometry();
  const dustPos = new Float32Array(dustN * 3);
  const dustCol = new Float32Array(dustN * 3);
  const dustU = new Float32Array(dustN);
  const dustSeed = new Float32Array(dustN);
  const dPt = new T.Vector3();

  const burstCenters = [0.16, 0.52, 0.76, 0.94];
  for (let i = 0; i < dustN; i++) {
    let u;
    if (i < dustN * 0.72) {
      const center = burstCenters[i % burstCenters.length];
      u = clamp(center + (rng() - 0.5) * 0.16, 0.03, 0.98);
    } else {
      u = 0.04 + rng() * 0.93;
    }
    silkCurve.getPoint(u, dPt);

    const outX = dPt.x === 0 ? 1 : Math.sign(dPt.x);
    const radialSpread = 0.14 + Math.pow(rng(), 0.72) * 1.15;
    const ang = rng() * Math.PI * 2;
    dustPos[i * 3] = dPt.x + (Math.cos(ang) * 0.50 + outX * 0.62) * radialSpread;
    dustPos[i * 3 + 1] = dPt.y + (rng() - 0.5) * 0.95;
    dustPos[i * 3 + 2] = dPt.z + Math.sin(ang) * radialSpread * 0.65;
    dustU[i] = u;
    dustSeed[i] = rng();

    const k = i % 4;
    if (k === 0) { dustCol[i * 3] = 1.0; dustCol[i * 3 + 1] = 0.98; dustCol[i * 3 + 2] = 0.92; }
    else if (k === 1) { dustCol[i * 3] = 0.78; dustCol[i * 3 + 1] = 0.98; dustCol[i * 3 + 2] = 0.96; }
    else if (k === 2) { dustCol[i * 3] = 0.94; dustCol[i * 3 + 1] = 0.86; dustCol[i * 3 + 2] = 1.0; }
    else { dustCol[i * 3] = 1.0; dustCol[i * 3 + 1] = 1.0; dustCol[i * 3 + 2] = 1.0; }
  }
  dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new T.BufferAttribute(dustCol, 3));
  dustGeo.setAttribute('aU', new T.BufferAttribute(dustU, 1));
  dustGeo.setAttribute('aSeed', new T.BufferAttribute(dustSeed, 1));
  const dustUniforms = { uTime: { value: 0 }, uReveal: { value: 0 }, uPixelRatio: { value: 1.5 } };
  const silkDustPoints = new T.Points(dustGeo, new T.ShaderMaterial({
    uniforms: dustUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aU;
      attribute float aSeed;
      attribute vec3 color;
      uniform float uTime;
      uniform float uReveal;
      uniform float uPixelRatio;
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        float vis = 1.0 - smoothstep(uReveal - 0.08, uReveal + 0.02, aU);
        float tw = 0.48 + 0.52 * sin(uTime * (2.4 + aSeed * 5.2) + aSeed * 31.0);
        vCol = color;
        vAlpha = vis * tw * 0.96;
        vec3 p = position;
        p.y += sin(uTime * 1.2 + aSeed * 15.0) * 0.028;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((10.5 + pow(aSeed, 2.0) * 24.0) * uPixelRatio / max(1.0, -mv.z), 1.5, 10.5);
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        gl_FragColor = vec4(vCol * 1.65, exp(-dot(d, d) * 22.0) * vAlpha);
      }
    `,
  }));
  silkDustPoints.visible = false;
  silkDustPoints.frustumCulled = false;
  ribbonGroup.add(silkDustPoints);

  // ==================== 5. 手势 ⑤（五指展开摇摆）：950 颗漫天极光银白大雪与星屑 ====================
  const snowN = 950;
  const snowGeo = new T.BufferGeometry();
  const snowPos = new Float32Array(snowN * 3);
  const snowCol = new Float32Array(snowN * 3);
  const snowMeta = [];
  for (let i = 0; i < snowN; i++) {
    const x = (rng() - 0.5) * 21.0;
    const y0 = 0.2 + rng() * 10.5;
    const z = -6.0 + rng() * 14.0;
    snowMeta.push({ x, y0, z, sp: 0.90 + rng() * 1.30, ph: rng() * 6.28 });
    const k = i % 5;
    snowCol[i * 3] = k === 0 ? 0.58 : k === 1 ? 1.0 : 0.95;
    snowCol[i * 3 + 1] = k === 0 ? 0.96 : k === 1 ? 0.94 : 0.98;
    snowCol[i * 3 + 2] = k === 0 ? 0.90 : k === 1 ? 0.78 : 1.0;
  }
  snowGeo.setAttribute('position', new T.BufferAttribute(snowPos, 3));
  snowGeo.setAttribute('color', new T.BufferAttribute(snowCol, 3));
  const snowMat = new T.PointsMaterial({
    size: 0.16,
    map: glowSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const auroraSnow = new T.Points(snowGeo, snowMat);
  auroraSnow.frustumCulled = false;
  auroraSnow.visible = false;
  root.add(auroraSnow);

  // ==================== 6. 状态机与 5 步递进控制接口（已按要求移除风格二礼盒） ====================
  let baseLevel = 0;
  let dropClock = -1;
  let rippleAge = 10.0;
  let growth = 0;
  let lastAppliedGrowth = -1;
  let autoGrowTarget = 0;
  let pendingShowcaseRibbon = false;
  let topStarBoost = 0;
  let topStarPulse = 0;
  let ribbonActive = false;
  let ribbonProgress = 0;
  let snowActive = false;
  let snowAlpha = 0;
  let yaw = 0;
  let targetYaw = 0;
  let prevTime = 0;
  const spiralHeadPt = new T.Vector3();

  function triggerWaterDropRipple() {
    dropClock = 0;
    baseLevel = 1;
  }

  function resetToBase() {
    baseLevel = 1;
    growth = 0;
    lastAppliedGrowth = -1;
    autoGrowTarget = 0;
    pendingShowcaseRibbon = false;
    topStarBoost = 0;
    topStarPulse = 0;
    ribbonActive = false;
    ribbonProgress = 0;
    snowActive = false;
    snowAlpha = 0;
    triggerWaterDropRipple();
  }

  function showBase(forceReset = false) {
    if (forceReset || growth < 0.08) {
      resetToBase();
      return '🖐️ ① 星珠滴落冰湖泛起涟漪 · 接着用「手指向上转圈」长出极光冰晶圣诞树！';
    }
    triggerWaterDropRipple();
    return '🖐️ 星珠滴落冰面 · 泛起层层青白柔光涟漪！';
  }

  function beginManualGrow() {
    baseLevel = 1;
    autoGrowTarget = 0;
    pendingShowcaseRibbon = false;
    if (growth >= 0.98) resetToBase();
    else if (growth < 0.02) triggerWaterDropRipple();
    return '✨ ② 冰晶树根就绪 · 手指向上转圈生长雾凇水晶圣诞树！';
  }

  function stepGrow(delta) {
    baseLevel = 1;
    autoGrowTarget = 0;
    growth = clamp(growth + Math.max(0, delta));
    return growth;
  }

  function autoGrowFull(withShowcaseRibbon = false) {
    baseLevel = 1;
    if (growth >= 0.98) resetToBase();
    else triggerWaterDropRipple();
    autoGrowTarget = 1;
    pendingShowcaseRibbon = Boolean(withShowcaseRibbon);
    return '✨ 五角星螺旋升空 · 正在生长极光冰晶雾凇圣诞树！';
  }

  function lightTopStar() {
    if (growth < 0.85) autoGrowTarget = 1;
    topStarBoost = 1;
    topStarPulse = 1.0;
    return '✨ ③ 打响指点亮成功 · 树顶立体钻石八芒大星已耀眼闪耀！';
  }

  function wrapRibbon() {
    if (growth < 0.85) autoGrowTarget = 1;
    ribbonActive = true;
    ribbonProgress = 0.02;
    return '✨ ④ 宽幅珍珠欧根纱飘带轻盈环绕 · 钻石星雾漫天闪烁！';
  }

  // 兼容空接口：风格二已按需求取消礼盒
  function dropCrystalGifts() {
    return '';
  }

  function sprinkleSnow() {
    snowActive = true;
    return '❄️ ⑤ 漫天极光大雪与银白星屑倾泻飘落！';
  }

  function rotateBy(deltaYaw) {
    targetYaw += deltaYaw;
  }

  function getProgress() {
    return {
      growth,
      topStar: topStarBoost > 0.5,
      ribbon: ribbonActive,
      gifts: false,
      snow: snowActive,
    };
  }

  function updateSprigsByGrowth(gVal) {
    if (Math.abs(gVal - lastAppliedGrowth) < 0.0008) return;
    lastAppliedGrowth = gVal;
    for (let i = 0; i < actualSprigCount; i++) {
      const m = sprigMeta[i];
      const appear = smooth(m.u * 0.92 - 0.02, m.u * 0.92 + 0.09, gVal);
      if (appear <= 0.002) {
        sprigDummy.scale.setScalar(0.0001);
        sprigDummy.position.set(0, -10, 0);
      } else {
        sprigDummy.position.set(m.x * appear, m.y, m.z * appear);
        sprigDummy.rotation.set(0, 0, 0);
        sprigDummy.rotateY(-m.yaw + Math.PI * 0.5);
        sprigDummy.rotateX(m.pitch * appear);
        sprigDummy.rotateZ(m.roll);
        sprigDummy.scale.setScalar(m.sc * appear);
      }
      sprigDummy.updateMatrix();
      sprigInst.setMatrixAt(i, sprigDummy.matrix);
    }
    sprigInst.instanceMatrix.needsUpdate = true;
  }

  function update(t, pixelRatio = 1.5) {
    if (!root.visible) return;
    const dt = prevTime ? Math.min(0.08, Math.max(0, t - prevTime)) : 0.016;
    prevTime = t;

    if (autoGrowTarget > growth) {
      growth = Math.min(autoGrowTarget, growth + dt * 0.55);
    }
    if (pendingShowcaseRibbon && growth >= 0.62) {
      pendingShowcaseRibbon = false;
      topStarBoost = 1;
      topStarPulse = 0.85;
      if (!ribbonActive) {
        ribbonActive = true;
        ribbonProgress = 0.05;
      }
    }

    targetYaw += dt * 0.068;
    yaw += (targetYaw - yaw) * (1 - Math.exp(-dt * 6.5));
    stagePivot.rotation.y = yaw;

    // 1. 柔和竖直琴弦极光天幕、锐利繁星与丝绒平滑镜面冰湖
    auroraSkyUniforms.uTime.value = t;
    bgStarUniforms.uTime.value = t;
    bgStarUniforms.uPixelRatio.value = pixelRatio;
    iceLakeUniforms.uTime.value = t;
    iceLakeUniforms.uTreeGlow.value = smooth(0.08, 0.85, growth);

    if (dropClock >= 0) {
      dropClock += dt;
      const fallDur = 0.48;
      if (dropClock < fallDur) {
        const uFall = dropClock / fallDur;
        dropStar.visible = true;
        dropStar.position.set(0, mix(5.8, 0.08, uFall * uFall), 0);
        dropStarMat.opacity = smooth(0, 0.15, uFall);
        const dSc = mix(0.65, 1.10, uFall);
        dropStar.scale.set(dSc, dSc * 1.45, 1);
      } else {
        if (dropClock - dt < fallDur) rippleAge = 0;
        dropStar.visible = false;
        dropClock = -1;
      }
    } else {
      dropStar.visible = false;
    }

    rippleAge = Math.min(10.0, rippleAge + dt);
    iceLakeUniforms.uBaseLevel.value = baseLevel;
    iceLakeUniforms.uRippleAge.value = rippleAge;

    // 2. 真实 3D 覆霜冰晶树干/树根 + 枝骨 + 2,100 微缩冰针 + 28,000 沿枝碎冰点云 + 暖金锐利星芒
    trunkMesh.visible = growth > 0.005;
    trunkUniforms.uGrowth.value = growth;
    trunkUniforms.uTime.value = t;
    rootHalo.material.opacity = smooth(0.05, 0.42, growth) * 0.28;

    skelLines.visible = growth > 0.01;
    skelUniforms.uGrowth.value = growth;

    sprigInst.visible = growth > 0.01;
    sprigUniforms.uTime.value = t;
    sprigUniforms.uTopLight.value = topStarBoost;
    if (sprigInst.visible) updateSprigsByGrowth(growth);

    crystalUniforms.uTime.value = t;
    crystalUniforms.uGrowth.value = growth;
    crystalUniforms.uPixelRatio.value = pixelRatio;

    treeSpiralUniforms.uGrowth.value = growth;
    heroWarmStars.uniforms.uTime.value = t;
    heroWarmStars.uniforms.uReveal.value = growth;
    heroWarmStars.uniforms.uPixelRatio.value = pixelRatio;

    diamondStars.uniforms.uTime.value = t;
    diamondStars.uniforms.uReveal.value = growth;
    diamondStars.uniforms.uPixelRatio.value = pixelRatio;

    // 3. 树顶修长纯白八芒大星 + 36 道圣光放射芒
    if (growth > 0.005) {
      topStar3D.visible = true;
      treeSpiralCurve.getPoint(clamp(growth), spiralHeadPt);
      if (growth >= 0.99) spiralHeadPt.set(0, treeTopY + 0.24, 0);
      topStar3D.position.copy(spiralHeadPt);
      topStar3D.rotation.y = -yaw;
      topStarPulse = Math.max(0, topStarPulse - dt * 0.72);
      const boostSc = 1.0 + topStarBoost * 0.24 + Math.sin(topStarPulse * Math.PI) * 0.65;
      const sc = (0.94 + 0.04 * Math.sin(t * 3.4)) * boostSc;
      topStar3D.scale.setScalar(sc);
      topStar3D.userData.halo.scale.setScalar(3.40 + topStarBoost * 0.65 + topStarPulse * 1.15);
    } else {
      topStar3D.visible = false;
    }

    if (topStarPulse > 0.01) {
      starBurstRing.visible = true;
      const uRing = 1 - topStarPulse;
      const rSc = 0.35 + uRing * 4.2;
      starBurstRing.scale.set(rSc, rSc, 1);
      starBurstRingMat.opacity = topStarPulse * topStarPulse * 0.85;
    } else {
      starBurstRing.visible = false;
    }

    // 居中树根正前方的 Merry Christmas + 清晰明亮水波翻转倒影
    const mOp = smooth(0.76, 0.98, growth) * 0.96;
    merryMat.opacity = mOp;
    merryRefUniforms.uTime.value = t;
    merryRefUniforms.uOpacity.value = mOp * 1.12;

    // 4. ④ 单条 3D 翻卷珍珠白透虹彩欧根纱 + 5,200 颗定向外缘星尘雾
    if (ribbonActive) {
      ribbonProgress = Math.min(1.08, ribbonProgress + dt * 0.62);
      ribbonGroup.rotation.y = Math.sin(t * 0.32) * 0.06;
      ribbonGroup.position.y = Math.sin(t * 0.70) * 0.035;
      silkRibbonMesh.visible = true;
      silkRibbonGlow.visible = true;
      silkUniforms.uTime.value = t;
      silkUniforms.uReveal.value = ribbonProgress;

      silkDustPoints.visible = true;
      dustUniforms.uTime.value = t;
      dustUniforms.uReveal.value = ribbonProgress;
      dustUniforms.uPixelRatio.value = pixelRatio;
    } else {
      silkRibbonMesh.visible = false;
      silkRibbonGlow.visible = false;
      silkDustPoints.visible = false;
    }

    // 5. ⑤ 950 颗漫天极光银白大雪与星屑
    if (snowActive) {
      snowAlpha = Math.min(0.92, snowAlpha + dt * 1.15);
      auroraSnow.visible = true;
      snowMat.opacity = snowAlpha;
      const arr = snowGeo.attributes.position.array;
      for (let i = 0; i < snowN; i++) {
        const m = snowMeta[i];
        const y = 0.1 + (((m.y0 - t * m.sp) % 10.5) + 10.5) % 10.5;
        arr[i * 3] = m.x + Math.sin(t * 1.1 + m.ph) * 0.44;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = m.z + Math.cos(t * 0.9 + m.ph) * 0.34;
      }
      snowGeo.attributes.position.needsUpdate = true;
    } else {
      auroraSnow.visible = false;
    }
  }

  return {
    root,
    update,
    resetToBase,
    showBase,
    beginManualGrow,
    stepGrow,
    autoGrowFull,
    lightTopStar,
    wrapRibbon,
    dropCrystalGifts,
    sprinkleSnow,
    rotateBy,
    getProgress,
  };
}
