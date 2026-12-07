// 第二套圣诞树风格：「christmas_tree.py · 极客浪漫冰晶线框圣诞树电影大片版」
// 1:1 复刻参考视频全部 8 大核心视觉层与分镜高潮：
// 1. 95,000 颗高精度 GPU 枝骨冷杉冰晶点云（未点亮冷寂暗银青 -> 随螺旋光束自下而上逐层点亮为霜白/冰蓝/暖金璀璨星钻！）
// 2. 32 枚立体镂空双层八芒星挂件 + 56 颗冰银金属圆球 + 8 个底部高低错落叠放的透明发光白水晶线框礼盒（含立体线框蝴蝶结）
// 3. 5.5 圈螺旋流光缠绕丝带 + 宽银幕横向拉丝耀斑领航星（Anamorphic Horizontal Flare）
// 4. 树顶超大立体八芒大星 + 22,000 颗巨型水平银河粒子冲击波圆盘（3 旋臂漩涡浪潮 + 中心高亮扩散星环）
// 5. 真实平面实时水波镜面倒影（WebGLRenderTarget 倒置镜像相机实时投影线框礼盒、树冠、螺旋带、烟花与极光，叠加横向水波扭曲！）
// 6. 三套电影极光色调无缝循环（冷青极光蓝绿 <-> 暖金紫罗兰星夜 <-> 翡翠极光绿 + 右上亮月横向耀斑）+ 左右交替极细放射状粒子烟花 + 前景景深飘雪
// 7. 左侧半透明 macOS 极客代码同步滚动层（christmas_tree.py + GPU 100% 徽章，支持一键隐藏）+ 右侧发光花体 Merry Christmas 标题

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / Math.max(1e-6, b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function seeded(seed = 20261225) {
  let s = seed | 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

// 宽银幕横向拉丝镜头耀斑贴图（Anamorphic Horizontal Lens Flare + 八芒星芒）
function createAnamorphicFlareTexture(T, isWide = true) {
  const W = 512, H = 512, cx = 256, cy = 256;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // 柔和核心大气光晕
  const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 220);
  rg.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  rg.addColorStop(0.08, 'rgba(225, 246, 255, 0.82)');
  rg.addColorStop(0.24, 'rgba(130, 215, 255, 0.28)');
  rg.addColorStop(0.55, 'rgba(72, 165, 220, 0.06)');
  rg.addColorStop(1.0, 'rgba(50, 120, 200, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // 标志性超宽水平电影拉丝耀斑（Anamorphic Streak）
  const hLen = isWide ? 254 : 210;
  const hGrad = ctx.createLinearGradient(cx - hLen, cy, cx + hLen, cy);
  hGrad.addColorStop(0.0, 'rgba(140, 230, 255, 0)');
  hGrad.addColorStop(0.22, 'rgba(175, 238, 255, 0.32)');
  hGrad.addColorStop(0.44, 'rgba(245, 252, 255, 0.88)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.56, 'rgba(245, 252, 255, 0.88)');
  hGrad.addColorStop(0.78, 'rgba(175, 238, 255, 0.32)');
  hGrad.addColorStop(1.0, 'rgba(140, 230, 255, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(cx - hLen, cy - 3.2, hLen * 2, 6.4);

  // 柔和宽水平次耀斑辉光带
  const hSoft = ctx.createLinearGradient(cx - hLen, cy, cx + hLen, cy);
  hSoft.addColorStop(0.0, 'rgba(90, 200, 240, 0)');
  hSoft.addColorStop(0.5, 'rgba(200, 242, 255, 0.42)');
  hSoft.addColorStop(1.0, 'rgba(90, 200, 240, 0)');
  ctx.fillStyle = hSoft;
  ctx.fillRect(cx - hLen, cy - 11, hLen * 2, 22);

  // 垂直 + 斜十字细长星芒射线
  const rays = [
    { ang: Math.PI / 2, len: 215, w: 3.4, a: 0.92 },
    { ang: Math.PI / 4, len: 135, w: 2.0, a: 0.52 },
    { ang: -Math.PI / 4, len: 135, w: 2.0, a: 0.52 },
    { ang: Math.PI / 8, len: 92, w: 1.3, a: 0.28 },
    { ang: -Math.PI / 8, len: 92, w: 1.3, a: 0.28 },
    { ang: (3 * Math.PI) / 8, len: 92, w: 1.3, a: 0.28 },
    { ang: -(3 * Math.PI) / 8, len: 92, w: 1.3, a: 0.28 },
  ];
  for (const r of rays) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(r.ang);
    const lg = ctx.createLinearGradient(-r.len, 0, r.len, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, `rgba(255,255,255,${r.a})`);
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-r.len, -r.w * 0.5, r.len * 2, r.w);
    ctx.restore();
  }

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function createSoftBokehSprite(T) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(220,244,255,0.68)');
  g.addColorStop(0.75, 'rgba(155,220,255,0.16)');
  g.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// 1:1 复刻视频极具辨识度的「纯镂空双层八芒星线框挂件」（100% 通透镂空无实心白纸片，外星+内星发光水晶细线+微弱星心光晕！）
function createDoubleHollowStarGroup(T, radius = 0.30, hasInnerFrame = true) {
  const g = new T.Group();

  const buildStarRingPoints = (outerR, innerR, zOff = 0) => {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const idx = i % 16;
      const a = (idx * Math.PI) / 8 + Math.PI / 2;
      const isTip = idx % 2 === 0;
      const isMajor = idx % 4 === 0;
      // 视频同款修长优雅的八芒星比例
      const r = isTip ? (isMajor ? outerR : outerR * 0.72) : innerR;
      pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, zOff));
    }
    return pts;
  };

  const lineMat = new T.MeshBasicMaterial({
    color: 0xe8f6ff,
    transparent: true,
    opacity: 0.94,
  });
  const faceMat = new T.MeshBasicMaterial({
    color: 0xbfe8ff,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });

  // 用极细 3D 发光棱条拼出真正清晰锐利的双层镂空八芒星框（避免 WebGL 1px LineSegments 过细模糊，也彻底杜绝实心白纸片！）
  const addStarFrame = (outerR, innerR, thick) => {
    const pts = buildStarRingPoints(outerR, innerR, 0);
    for (let i = 0; i < 16; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.hypot(dx, dy);
      const bar = new T.Mesh(new T.BoxGeometry(len + thick * 0.35, thick, thick * 1.15), lineMat);
      bar.position.set((p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5, 0);
      bar.rotation.z = Math.atan2(dy, dx);
      g.add(bar);
    }
  };

  const tOuter = Math.max(0.008, radius * 0.048);
  addStarFrame(radius, radius * 0.28, tOuter);
  if (hasInnerFrame) {
    addStarFrame(radius * 0.56, radius * 0.16, tOuter * 0.75);
  }

  g.userData = { lineMat, faceMat, hasInnerFrame };
  return g;
}

// 1:1 复刻视频树底「纤细精致透明白水晶线框礼盒」（纤细棱线、空灵通透、比例玲珑，绝不笨重！）
function createWireframeCrystalGift(T, w, h, d, flareTex) {
  const g = new T.Group();
  const barMat = new T.MeshBasicMaterial({
    color: 0xd8f0ff,
    transparent: true,
    opacity: 0.85,
  });
  const innerGlassMat = new T.MeshBasicMaterial({
    color: 0x78b8e0,
    transparent: true,
    opacity: 0.04,
    depthWrite: false,
    side: T.DoubleSide,
  });

  const t = Math.min(w, h, d) * 0.028; // 纤细精致的玻璃丝棱线粗细（原 0.048 过粗）
  const addBar = (sx, sy, sz, px, py, pz) => {
    const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), barMat);
    m.position.set(px, py, pz);
    g.add(m);
  };

  // 1) 盒身 4 根垂直角柱 + 底面 4 根棱 + 盒身顶部 4 根棱
  const hw = w * 0.5, hd = d * 0.5;
  const bodyH = h * 0.80;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBar(t, bodyH, t, sx * hw, bodyH * 0.5, sz * hd);
    }
  }
  for (const py of [t * 0.5, bodyH]) {
    for (const sz of [-1, 1]) addBar(w + t, t, t, 0, py, sz * hd);
    for (const sx of [-1, 1]) addBar(t, t, d + t, sx * hw, py, 0);
  }

  // 2) 四周竖向交叉丝带双柱线框（还原 f_01.jpg 礼盒侧面密集精致的窗格线框结构！）
  const ribSpan = w * 0.14;
  for (const sz of [-1, 1]) {
    addBar(t * 0.85, bodyH, t * 0.85, -ribSpan, bodyH * 0.5, sz * hd);
    addBar(t * 0.85, bodyH, t * 0.85,  ribSpan, bodyH * 0.5, sz * hd);
  }
  for (const sx of [-1, 1]) {
    addBar(t * 0.85, bodyH, t * 0.85, sx * hw, bodyH * 0.5, -ribSpan);
    addBar(t * 0.85, bodyH, t * 0.85, sx * hw, bodyH * 0.5,  ribSpan);
  }

  // 3) 略微外扩的立体线框盒盖
  const lw = w * 1.07, ld = d * 1.07, lhw = lw * 0.5, lhd = ld * 0.5;
  const lidY0 = bodyH - t * 0.4, lidY1 = h;
  const lidH = lidY1 - lidY0;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBar(t, lidH, t, sx * lhw, lidY0 + lidH * 0.5, sz * lhd);
    }
  }
  for (const py of [lidY0, lidY1]) {
    for (const sz of [-1, 1]) addBar(lw + t, t, t, 0, py, sz * lhd);
    for (const sx of [-1, 1]) addBar(t, t, ld + t, sx * lhw, py, 0);
  }
  // 盒盖顶面十字丝带线框
  for (const off of [-ribSpan, ribSpan]) {
    addBar(t * 0.8, t * 0.8, ld, off, lidY1, 0);
    addBar(lw, t * 0.8, t * 0.8, 0, lidY1, off);
  }

  // 4) 顶部精致 3D 线框双耳蝴蝶结
  const bowR = Math.min(w, d) * 0.16;
  const loopGeo = new T.TorusGeometry(bowR, t * 0.48, 6, 18);
  for (const side of [-1, 1]) {
    const loopA = new T.Mesh(loopGeo, barMat);
    loopA.position.set(side * bowR * 0.88, lidY1 + bowR * 0.55, 0);
    loopA.rotation.set(0.32, side * 0.35, side * -0.45);
    loopA.scale.set(1.25, 0.72, 0.85);
    g.add(loopA);

    const loopB = new T.Mesh(loopGeo, barMat);
    loopB.position.set(0, lidY1 + bowR * 0.55, side * bowR * 0.88);
    loopB.rotation.set(side * 0.45, Math.PI * 0.5 + side * 0.3, 0.25);
    loopB.scale.set(1.20, 0.70, 0.85);
    g.add(loopB);
  }

  // 5) 内部极微弱半透水晶壳 + 底部柔光晕
  const shell = new T.Mesh(new T.BoxGeometry(w * 0.96, h * 0.94, d * 0.96), innerGlassMat);
  shell.position.y = h * 0.48;
  g.add(shell);

  const glow = new T.Sprite(new T.SpriteMaterial({
    map: flareTex,
    color: 0xd8f4ff,
    transparent: true,
    opacity: 0.0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }));
  glow.position.set(0, h * 0.55, 0);
  glow.scale.set(w * 2.4, h * 1.4, 1);
  g.add(glow);

  g.userData = { barMat, innerGlassMat, glow };
  return g;
}

// 左侧半透明 macOS 极客代码窗（christmas_tree.py）+ 右侧发光花体 Merry Christmas DOM 叠加层
const PYTHON_CODE_LINES = [
  '# christmas_tree.py — GPU Crystalline Winter Render',
  'import math, numpy as np',
  'from moderngl_engine import HDRPipeline, PlanarMirror',
  '',
  'TREE = {',
  '    "height": 10.6,',
  '    "radius": 4.35,',
  '    "tiers": 11,',
  '    "points": 230000,',
  '}',
  '',
  'PALETTE = {',
  '    "needle_deep":  (0.06, 0.16, 0.28),  # deep pine ice',
  '    "needle_ice":   (0.08, 0.80, 1.00),  # crystal cyan',
  '    "needle_frost": (0.86, 0.94, 1.00),  # silver frost',
  '    "fairy_gold":   (1.00, 0.77, 0.36),  # champagne glow',
  '    "star_warm":    (1.00, 0.97, 0.90),  # anamorphic peak',
  '    "aurora_teal":  (0.08, 0.88, 0.64),  # northern sky',
  '}',
  '',
  'BAUBLES = [',
  '    ("#a8bdcc", "#52658f", "#fff6d5"),   # crystal star',
  '    ("#d6e6f5", "#436280", "#ffffff"),   # hollow octagram',
  '    ("#c9d8e6", "#3d6278", "#e8f8ff"),   # frosted silver',
  '    ("#8cb6d6", "#27486c", "#c8efff"),   # deep aurora',
  '    ("#e8d4b8", "#886248", "#fff2cf"),   # warm champagne',
  ']',
  '',
  'def cone_radius(u):',
  '    return TREE["radius"] * ((1.0 - np.clip(u, 0.0, 1.0)) ** 0.86)',
  '',
  'def grow_branch(tier, angle, rng):',
  '    u_y = (tier + rng.uniform(-0.05, 0.05)) / TREE["tiers"]',
  '    y0 = u_y * TREE["height"]',
  '    reach = cone_radius(u_y) * rng.uniform(0.84, 1.12)',
  '    spine = []',
  '    for i in range(12):',
  '        s = i / 11.0',
  '        droop = -0.25 * s * s * reach',
  '        px = math.cos(angle) * reach * s',
  '        pz = math.sin(angle) * reach * s',
  '        spine.append((px, 0.45 + y0 * 0.955 + droop, pz))',
  '    return spine, reach',
  '',
  'def sample_needles(spine, reach, rng, out):',
  '    count = int(round(reach * 920))',
  '    for k in range(count):',
  '        s = (k + 0.5) / count',
  '        side = -1.0 if (k & 1) else 1.0',
  '        q = math.sqrt(rng.random())',
  '        rad = 0.14 + 0.42 * (1.0 - s * 0.66)',
  '        p = interpolate_spine(spine, s)',
  '        out.append((p[0] + side * q * rad, p[1], p[2]))',
  '',
  '# --- Whirlpool Galaxy Shockwave Disc ---',
  'def build_whirlpool_disc(rng, count=22000):',
  '    arm = rng.integers(0, 3, size=count)',
  '    r = 0.35 + np.power(rng.random(count), 0.80) * 14.5',
  '    angle = arm * (math.tau / 3.0) + 2.85 * np.log(r + 1.0)',
  '    angle += rng.normal(0.0, 0.22 + 0.032 * r, size=count)',
  '    wave = 0.22 * np.sin(angle * 3.0 - r * 1.15)',
  '    y = 5.42 + wave + rng.normal(0.0, 0.24, size=count)',
  '    return np.column_stack([np.cos(angle) * r, y, np.sin(angle) * r])',
  '',
  'def build_fairy_lights():',
  '    lights = []',
  '    for g in range(6):',
  '        y0 = 0.03 + g * 0.155',
  '        for i in range(220):',
  '            u = i / 220.0',
  '            ang = u * 5.45 * math.tau + g * 1.15',
  '            sway = 0.26 * math.sin(u * math.tau * 3.0)',
  '            y = 0.48 + (y0 + u * 0.855) * TREE["height"]',
  '            r = cone_radius(y / TREE["height"]) * 1.04',
  '            lights.append((math.cos(ang) * r, y + sway, math.sin(ang) * r))',
  '    return lights',
  '',
  '# --- Cinematic Choreography Timeline ---',
  'TIMELINE = {',
  '    "spark":     0.00,  # wireframe gifts + dark crystal pine',
  '    "comet":     1.35,  # ascending spiral ribbon + flare',
  '    "burst":     4.55,  # top star ignition + galaxy shockwave',
  '    "gather":    5.85,  # panoramic mirror lake reveal',
  '    "light_up":  6.40,  # Merry Christmas + palette symphony',
  '    "fireworks": 6.85,  # twin sky radial firework bursts',
  '    "mood_loop": 9.50,  # teal aurora -> violet gold -> emerald moon',
  '}',
  '',
  'def render_frame(ctx, t, light_up, shock, mood_idx):',
  '    render_reflection_pass(fbo_reflect, t, light_up)',
  '    render_hdr_scene(fbo_hdr, t, light_up, shock)',
  '    bloom_tex = run_kawase_bloom(fbo_hdr, passes=5)',
  '    composite_aces_tonemap(fbo_hdr, bloom_tex, fbo_reflect)',
  '',
  'def classify_hand_gesture(landmarks):',
  '    pose = detect_finger_states(landmarks)',
  '    return dispatch_magic_spell(pose)  # GPU 100% live',
];

function createGeekOverlayDOM() {
  if (!document.getElementById('aurora-geek-style')) {
    const style = document.createElement('style');
    style.id = 'aurora-geek-style';
    style.textContent = `
      #aurora-geek-hud {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 6;
        opacity: 0;
        transition: opacity 0.55s ease;
        overflow: hidden;
      }
      #aurora-geek-hud.visible { opacity: 1; }

      /* 左侧半透明 macOS 极客代码滚动窗 */
      #aurora-code-win {
        position: absolute;
        left: 16px;
        top: 56px;
        bottom: 58px;
        width: min(390px, 34vw);
        display: flex;
        flex-direction: column;
        border-radius: 10px;
        background: linear-gradient(90deg, rgba(6, 16, 28, 0.52) 0%, rgba(6, 16, 28, 0.24) 68%, rgba(6, 16, 28, 0) 100%);
        -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 62%, rgba(0,0,0,0) 100%);
        mask-image: linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 62%, rgba(0,0,0,0) 100%);
        transition: opacity 0.35s ease, transform 0.35s ease;
      }
      #aurora-code-win.collapsed {
        opacity: 0;
        transform: translateX(-24px);
      }
      .ag-topbar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 12px 6px;
        border-bottom: 1px solid rgba(130, 210, 240, 0.14);
        font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", Consolas, monospace;
        font-size: 11px;
        color: rgba(205, 232, 246, 0.82);
        letter-spacing: 0.02em;
      }
      .ag-dots { display: flex; gap: 5px; }
      .ag-dots span { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
      .ag-dots span:nth-child(1) { background: #ff5f56; }
      .ag-dots span:nth-child(2) { background: #ffbd2e; }
      .ag-dots span:nth-child(3) { background: #27c93f; }
      .ag-gpu-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 1px 8px;
        border-radius: 999px;
        border: 1px solid rgba(72, 242, 180, 0.42);
        background: rgba(14, 58, 52, 0.46);
        color: #82fbd0;
        font-size: 10px;
      }
      .ag-gpu-dot {
        width: 5px; height: 5px; border-radius: 50%;
        background: #48f2b4;
        box-shadow: 0 0 8px #48f2b4;
      }
      .ag-code-viewport {
        flex: 1;
        overflow: hidden;
        padding: 10px 12px;
        position: relative;
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 10%, #000 84%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 10%, #000 84%, transparent 100%);
      }
      .ag-code-track {
        font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", Consolas, monospace;
        font-size: 11.5px;
        line-height: 1.56;
        white-space: pre;
        color: rgba(176, 218, 236, 0.66);
        will-change: transform;
      }
      .ag-line { display: flex; gap: 10px; padding: 0 2px; border-radius: 3px; }
      .ag-line.active {
        background: rgba(88, 224, 210, 0.13);
        color: rgba(235, 250, 255, 0.94);
      }
      .ag-ln {
        width: 22px;
        text-align: right;
        color: rgba(118, 168, 195, 0.38);
        user-select: none;
        flex-shrink: 0;
      }
      .ag-kw { color: rgba(132, 222, 255, 0.90); }
      .ag-str { color: rgba(255, 222, 152, 0.85); }
      .ag-num { color: rgba(132, 248, 206, 0.88); }
      .ag-cm { color: rgba(116, 174, 196, 0.52); font-style: italic; }

      /* 左下角小巧开关：一键切换隐藏/显示代码层 + 重播大片 */
      #aurora-geek-controls {
        position: fixed;
        left: 18px;
        bottom: 18px;
        z-index: 12;
        display: none;
        align-items: center;
        gap: 8px;
      }
      #aurora-geek-controls.visible { display: flex; }
      .ag-ctrl-btn {
        pointer-events: auto;
        cursor: pointer;
        border: 1px solid rgba(150, 226, 248, 0.28);
        background: rgba(8, 22, 36, 0.62);
        backdrop-filter: blur(8px);
        color: rgba(226, 246, 255, 0.88);
        font-size: 12px;
        padding: 6px 12px;
        border-radius: 999px;
        transition: background 0.2s, border-color 0.2s, color 0.2s;
      }
      .ag-ctrl-btn:hover {
        background: rgba(18, 52, 74, 0.78);
        border-color: rgba(130, 242, 224, 0.62);
        color: #fff;
      }

      /* 右侧发光花体 Merry Christmas（带流光细下划线 + 右侧手势面板打开时自动左移避让，绝不被挡字！） */
      #aurora-merry-right {
        position: absolute;
        right: clamp(28px, 6.5vw, 118px);
        top: 44%;
        transform: translateY(-50%) translateX(18px);
        text-align: center;
        opacity: 0;
        transition: opacity 0.9s ease, transform 0.65s ease, right 0.45s ease;
        user-select: none;
      }
      #aurora-merry-right.shown {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
      #aurora-merry-right.dodge-panel {
        right: clamp(296px, 24vw, 340px);
        top: 24%;
      }
      .ag-merry-script {
        font-family: "Snell Roundhand", "Brush Script MT", "Segoe Script", "Apple Chancery", "Georgia", serif;
        font-style: italic;
        font-weight: 400;
        color: #f4fbff;
        line-height: 1.06;
        text-shadow:
          0 0 10px rgba(255, 255, 255, 0.82),
          0 0 26px rgba(130, 224, 255, 0.55),
          0 0 54px rgba(80, 195, 235, 0.32);
      }
      .ag-merry-top { font-size: clamp(34px, 4.4vw, 66px); letter-spacing: 0.02em; }
      .ag-merry-bot { font-size: clamp(32px, 4.2vw, 62px); letter-spacing: 0.01em; margin-top: 2px; }
      .ag-merry-rule {
        margin: 12px auto 0;
        width: 82%;
        height: 1.5px;
        background: linear-gradient(90deg, transparent 0%, rgba(210, 244, 255, 0.85) 35%, #ffffff 50%, rgba(210, 244, 255, 0.85) 65%, transparent 100%);
        box-shadow: 0 0 12px rgba(175, 238, 255, 0.8);
        position: relative;
      }
      .ag-merry-rule::after {
        content: "";
        position: absolute;
        left: 50%; top: 50%;
        width: 6px; height: 6px;
        transform: translate(-50%, -50%) rotate(45deg);
        background: #fff;
        box-shadow: 0 0 10px #fff, 0 0 18px #92e6ff;
      }
      @media (max-width: 780px) {
        #aurora-code-win { display: none; }
        #aurora-merry-right { right: 50%; top: 18%; transform: translateX(50%); }
        #aurora-merry-right.shown { transform: translateX(50%); }
      }
    `;
    document.head.appendChild(style);
  }

  let hud = document.getElementById('aurora-geek-hud');
  let ctrlBar = document.getElementById('aurora-geek-controls');
  if (hud) hud.remove();
  if (ctrlBar) ctrlBar.remove();

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const highlightPy = (line) => {
    const cmIdx = line.indexOf('#');
    const codePart = cmIdx >= 0 ? line.slice(0, cmIdx) : line;
    const cmPart = cmIdx >= 0 ? `<span class="ag-cm">${esc(line.slice(cmIdx))}</span>` : '';
    let h = esc(codePart);
    h = h.replace(/"([^"]*)"/g, '<span class="ag-str">"$1"</span>');
    h = h.replace(/\b(import|from|def|return|for|in|if|else|range)\b/g, '<span class="ag-kw">$1</span>');
    h = h.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="ag-num">$1</span>');
    return h + cmPart;
  };

  hud = document.createElement('div');
  hud.id = 'aurora-geek-hud';
  hud.innerHTML = `
    <div id="aurora-code-win">
      <div class="ag-topbar">
        <div class="ag-dots"><span></span><span></span><span></span></div>
        <span>christmas_tree.py</span>
        <span class="ag-gpu-badge"><span class="ag-gpu-dot"></span>GPU 100%</span>
      </div>
      <div class="ag-code-viewport">
        <div class="ag-code-track" id="aurora-code-track">
          ${PYTHON_CODE_LINES.map((ln, idx) =>
            `<div class="ag-line" data-line="${idx}"><span class="ag-ln">${idx + 1}</span><span>${highlightPy(ln) || ' '}</span></div>`
          ).join('')}
        </div>
      </div>
    </div>
    <div id="aurora-merry-right">
      <div class="ag-merry-script ag-merry-top">Merry</div>
      <div class="ag-merry-script ag-merry-bot">Christmas</div>
      <div class="ag-merry-rule"></div>
    </div>
  `;

  ctrlBar = document.createElement('div');
  ctrlBar.id = 'aurora-geek-controls';
  ctrlBar.innerHTML = `
    <button type="button" class="ag-ctrl-btn" id="ag-toggle-code">隐藏代码</button>
    <button type="button" class="ag-ctrl-btn" id="ag-replay-cinema">重播大片</button>
    <button type="button" class="ag-ctrl-btn" id="ag-cycle-mood">切换极光色调</button>
  `;

  document.body.append(hud, ctrlBar);

  const codeWin = hud.querySelector('#aurora-code-win');
  const codeTrack = hud.querySelector('#aurora-code-track');
  const merryEl = hud.querySelector('#aurora-merry-right');
  const toggleCodeBtn = ctrlBar.querySelector('#ag-toggle-code');
  const replayBtn = ctrlBar.querySelector('#ag-replay-cinema');
  const moodBtn = ctrlBar.querySelector('#ag-cycle-mood');
  const lineEls = Array.from(codeTrack.querySelectorAll('.ag-line'));

  let codeHidden = false;
  let lastActiveLine = -1;
  toggleCodeBtn.onclick = () => {
    codeHidden = !codeHidden;
    codeWin.classList.toggle('collapsed', codeHidden);
    toggleCodeBtn.textContent = codeHidden ? '显示代码' : '隐藏代码';
  };

  return {
    hud,
    ctrlBar,
    replayBtn,
    moodBtn,
    setVisible(vis) {
      hud.classList.toggle('visible', Boolean(vis));
      ctrlBar.classList.toggle('visible', Boolean(vis));
    },
    setTitleVisible(show) {
      merryEl.classList.toggle('shown', Boolean(show));
      const gp = document.getElementById('wg-panel');
      merryEl.classList.toggle('dodge-panel', Boolean(gp && !gp.hidden));
    },
    updateCodeScroll(scrollFrac, highlightLine) {
      if (codeHidden) return;
      const maxShift = Math.max(0, codeTrack.scrollHeight - (codeWin.clientHeight - 70));
      const y = clamp(scrollFrac, 0, 1) * maxShift;
      codeTrack.style.transform = `translate3d(0, ${(-y).toFixed(1)}px, 0)`;
      const idx = clamp(Math.floor(highlightLine), 0, lineEls.length - 1);
      if (idx !== lastActiveLine) {
        if (lastActiveLine >= 0) lineEls[lastActiveLine]?.classList.remove('active');
        lineEls[idx]?.classList.add('active');
        lastActiveLine = idx;
      }
    },
  };
}

// 3 套电影氛围色调定义（压深黑位对比度！1:1 复刻视频 f_06 深黑冷青极光 -> f_07 深邃紫金星夜 -> f_10 翡翠极光圆月）
const MOOD_PRESETS = [
  {
    name: '冷青极光冰夜',
    skyTop: [0.002, 0.006, 0.015],
    skyHor: [0.006, 0.022, 0.036],
    auroraA: [0.04, 0.62, 0.64],
    auroraB: [0.09, 0.24, 0.52],
    accentLight: [0.76, 0.94, 1.00],
    warmMix: 0.12,
    moonAlpha: 0.12,
    lakeTint: [0.02, 0.14, 0.20],
  },
  {
    name: '暖金紫罗兰星夜',
    skyTop: [0.009, 0.005, 0.018],
    skyHor: [0.032, 0.014, 0.048],
    auroraA: [0.46, 0.20, 0.62],
    auroraB: [0.68, 0.34, 0.28],
    accentLight: [1.00, 0.82, 0.50],
    warmMix: 0.88,
    moonAlpha: 0.22,
    lakeTint: [0.11, 0.05, 0.16],
  },
  {
    name: '翡翠极光圆月夜',
    skyTop: [0.002, 0.010, 0.014],
    skyHor: [0.008, 0.052, 0.054],
    auroraA: [0.05, 0.86, 0.68],
    auroraB: [0.06, 0.44, 0.52],
    accentLight: [0.76, 1.00, 0.92],
    warmMix: 0.22,
    moonAlpha: 1.00,
    lakeTint: [0.02, 0.24, 0.22],
  },
];

export function makeAuroraTreeScene(T, scene) {
  const rng = seeded(20261225);
  const root = new T.Group();
  root.name = 'Geek Crystalline Wireframe Christmas Stage';
  root.visible = false;
  scene.add(root);

  const stagePivot = new T.Group();
  root.add(stagePivot);

  const anamorphicTex = createAnamorphicFlareTexture(T, true);
  const softFlareTex = createAnamorphicFlareTexture(T, false);
  const bokehSprite = createSoftBokehSprite(T);

  // 左侧代码滚动层 & 右侧花体 Merry Christmas DOM HUD
  const geekOverlay = createGeekOverlayDOM();

  // ==================== 1. 三色调流动极光夜空 + 右上亮白圆月横向耀斑 + 2,600 繁星 ====================
  const skyUniforms = {
    uTime: { value: 0 },
    uSkyTop: { value: new T.Vector3(...MOOD_PRESETS[0].skyTop) },
    uSkyHor: { value: new T.Vector3(...MOOD_PRESETS[0].skyHor) },
    uAuroraA: { value: new T.Vector3(...MOOD_PRESETS[0].auroraA) },
    uAuroraB: { value: new T.Vector3(...MOOD_PRESETS[0].auroraB) },
    uMoonAlpha: { value: 0.18 },
  };
  const skyDome = new T.Mesh(
    new T.PlaneGeometry(92, 46),
    new T.ShaderMaterial({
      uniforms: skyUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyHor;
        uniform vec3 uAuroraA;
        uniform vec3 uAuroraB;
        uniform float uMoonAlpha;
        varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p){
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float fbm(vec2 p){
          float v = 0.0, a = 0.5;
          for(int i = 0; i < 4; i++){
            v += a * noise(p);
            p = p * 2.03 + vec2(13.1, 7.7);
            a *= 0.5;
          }
          return v;
        }
        void main() {
          vec3 col = mix(uSkyHor, uSkyTop, smoothstep(0.18, 0.92, vUv.y));

          // 极光丝绸流雾云带（复刻视频 f_06 / f_07 / f_10 梦幻极光云海！）
          vec2 q = vec2(vUv.x * 3.8 + uTime * 0.035, vUv.y * 2.4 - uTime * 0.02);
          float cloud1 = fbm(q + vec2(fbm(q * 1.4), 0.0));
          float cloud2 = fbm(vec2(vUv.x * 6.2 - uTime * 0.04, vUv.y * 3.1));
          float bandA = smoothstep(0.30, 0.72, cloud1) * smoothstep(0.22, 0.62, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
          float bandB = smoothstep(0.38, 0.78, cloud2) * smoothstep(0.36, 0.80, vUv.y);

          // 柔和竖直极光光丝纹理
          float curtain = 0.45 + 0.55 * noise(vec2(vUv.x * 34.0 + sin(vUv.y * 4.0) * 1.6 + uTime * 0.14, vUv.y * 2.2));
          col += uAuroraA * bandA * curtain * 0.78;
          col += uAuroraB * bandB * 0.55;

          // 视频 f_10 右上方翡翠极光中透出的圆月与横向拉丝耀斑
          vec2 moonPos = vec2(0.68, 0.74);
          vec2 dm = (vUv - moonPos) * vec2(1.95, 1.0);
          float mDist = length(dm);
          float moonDisc = smoothstep(0.036, 0.018, mDist);
          float moonHalo = exp(-mDist * 9.5) * 0.68 + exp(-mDist * 3.5) * 0.24;
          float moonStreak = exp(-abs(dm.y) * 95.0) * exp(-abs(dm.x) * 3.2) * 0.72;
          col += vec3(0.92, 0.99, 1.0) * (moonDisc * 1.15 + moonHalo + moonStreak) * uMoonAlpha;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyDome.position.set(0, 6.2, -26.0);
  root.add(skyDome);

  // 2,600 颗清晰深空星点
  const bgStarN = 2600;
  const bgStarGeo = new T.BufferGeometry();
  const bgStarPos = new Float32Array(bgStarN * 3);
  const bgStarSeed = new Float32Array(bgStarN);
  for (let i = 0; i < bgStarN; i++) {
    bgStarPos[i * 3] = (rng() - 0.5) * 68;
    bgStarPos[i * 3 + 1] = 1.0 + rng() * 21.0;
    bgStarPos[i * 3 + 2] = -24.0 + rng() * 6.0;
    bgStarSeed[i] = rng();
  }
  bgStarGeo.setAttribute('position', new T.BufferAttribute(bgStarPos, 3));
  bgStarGeo.setAttribute('aSeed', new T.BufferAttribute(bgStarSeed, 1));
  const bgStarUniforms = { uTime: { value: 0 }, uPixelRatio: { value: 1.5 } };
  root.add(new T.Points(bgStarGeo, new T.ShaderMaterial({
    uniforms: bgStarUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vA;
      void main() {
        float tw = 0.42 + 0.58 * sin(uTime * (1.2 + aSeed * 3.2) + aSeed * 48.0);
        vA = tw * (0.35 + 0.65 * pow(aSeed, 1.4));
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((1.2 + pow(aSeed, 3.0) * 3.0) * uPixelRatio, 1.1, 4.4);
      }
    `,
    fragmentShader: `
      varying float vA;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        gl_FragColor = vec4(0.88, 0.96, 1.0, exp(-dot(d, d) * 16.0) * vA);
      }
    `,
  })));

  // ==================== 2. 真实平面水波镜面冰湖（Planar Reflection RenderTarget + 横向水波扭曲！） ====================
  const reflectTarget = new T.WebGLRenderTarget(1024, 512, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    format: T.RGBAFormat,
  });
  const reflectCamera = new T.PerspectiveCamera(40, 16 / 9, 0.1, 120);

  const lakeUniforms = {
    uReflectMap: { value: reflectTarget.texture },
    uTime: { value: 0 },
    uLakeTint: { value: new T.Vector3(...MOOD_PRESETS[0].lakeTint) },
    uLightUp: { value: 0 },
  };
  const iceLakeMesh = new T.Mesh(
    new T.PlaneGeometry(76, 52),
    new T.ShaderMaterial({
      uniforms: lakeUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        varying vec4 vClipPos;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vClipPos = projectionMatrix * viewMatrix * wp;
          gl_Position = vClipPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uReflectMap;
        uniform float uTime;
        uniform vec3 uLakeTint;
        uniform float uLightUp;
        varying vec2 vUv;
        varying vec4 vClipPos;
        varying vec3 vWorldPos;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          // 屏幕空间实时镜像采样 UV + 克制细腻横向水波正弦扰动（彻底告别糊成一坨白浆糊，还原黑曜石镜面清晰线框倒影！）
          vec2 ndc = (vClipPos.xy / max(0.0001, vClipPos.w)) * 0.5 + 0.5;
          float dist = length(vWorldPos.xz);
          float rippleAmp = 0.0018 + 0.0042 * smoothstep(0.0, 9.0, dist);
          float waveX = sin(vWorldPos.z * 8.5 + uTime * 2.1) * rippleAmp
                      + sin(vWorldPos.z * 19.0 - uTime * 1.6 + vWorldPos.x * 1.4) * rippleAmp * 0.42;
          float waveY = cos(vWorldPos.z * 12.0 - uTime * 1.8) * rippleAmp * 0.22;

          vec2 refUv = vec2(clamp(ndc.x + waveX, 0.002, 0.998), clamp(1.0 - ndc.y + waveY, 0.002, 0.998));
          vec3 refCol = texture2D(uReflectMap, refUv).rgb;
          // 轻微伽马对比压黑：让礼盒白线框与螺旋弧线倒影清晰锐利，背景暗处沉入纯黑镜面！
          refCol = pow(max(refCol, vec3(0.0)), vec3(1.18)) * 0.84;

          float waterTex = noise(vec2(vWorldPos.x * 0.58, vWorldPos.z * 4.2 + uTime * 0.22)) * 0.6
                         + noise(vec2(vWorldPos.x * 1.80, vWorldPos.z * 10.5 - uTime * 0.16)) * 0.4;
          float fresnel = smoothstep(26.0, 1.5, dist);
          // 极深沉的黑曜石冰湖底色，仅两侧泛出淡淡极光丝绸水光
          float sideAurora = smoothstep(1.2, 6.5, abs(vWorldPos.x)) * exp(-pow((vWorldPos.z + 2.0) * 0.16, 2.0));
          vec3 lakeBase = vec3(0.004, 0.010, 0.018) + uLakeTint * (0.10 + 0.48 * sideAurora) * (0.35 + 0.65 * waterTex) * fresnel;

          // 极克制的冰面距离衰减，清晰倒映树底线框礼盒与低层螺旋光丝！
          float refFade = smoothstep(22.0, 0.8, dist);
          vec3 col = lakeBase + refCol * (0.64 + 0.22 * waterTex) * refFade;

          float alpha = clamp(smoothstep(34.0, 2.0, dist) * 0.98, 0.0, 0.99);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    })
  );
  iceLakeMesh.rotation.x = -Math.PI / 2;
  iceLakeMesh.position.y = 0.0;
  root.add(iceLakeMesh);

  // ==================== 3. 双层 125,000 颗纯点云 GPU 枝骨冷杉（彻底无任何黑锥遮挡，还原视频满树银白霜钻颗粒感！） ====================
  const treeBaseY = 0.22;
  const treeH = 5.32;
  const treeBaseR = 2.16;

  // 先构建 14 层自然微垂冷杉主枝骨架（底层树裙饱满垂落紧贴白水晶礼盒，彻底消除底部悬空感！）
  const tiers = 14;
  const spines = [];
  for (let tier = 0; tier < tiers; tier++) {
    const uBase = tier / (tiers - 1);
    const nBranches = Math.max(6, Math.round(mix(18, 6, Math.pow(uBase, 0.70))));
    for (let b = 0; b < nBranches; b++) {
      const u = clamp(uBase + (rng() - 0.5) * 0.05, 0, 0.985);
      const y0 = treeBaseY + u * (treeH - 0.08);
      const reach = Math.max(0.14, treeBaseR * Math.pow(1.0 - u, 0.84) * (0.88 + rng() * 0.26));
      const ang = (b / nBranches) * Math.PI * 2 + tier * 0.85 + (rng() - 0.5) * 0.34;
      spines.push({ u, y0, reach, ang });
    }
  }

  // 3A. 底层 52,000 颗柔和银灰冷杉体素针叶点云（NormalBlending：自然形成松树蓬松体积暗影，绝非黑色实心柱！）
  const bodyCount = 52000;
  const bPos = new Float32Array(bodyCount * 3);
  const bNormH = new Float32Array(bodyCount);
  const bRadFrac = new Float32Array(bodyCount);
  const bSeed = new Float32Array(bodyCount);
  for (let i = 0; i < bodyCount; i++) {
    const sp = spines[Math.floor(rng() * spines.length)];
    const s = Math.pow(rng(), 0.62); // 从树芯到枝梢平滑过渡
    const droop = -0.24 * s * s * sp.reach;
    const spread = (0.09 + 0.26 * (1.0 - s * 0.52)) * mix(1.0, 0.45, sp.u);
    const sideA = rng() * Math.PI * 2;
    const rr = Math.sqrt(rng()) * spread;
    const x = Math.cos(sp.ang) * sp.reach * s + Math.cos(sideA) * rr;
    const y = sp.y0 + droop + (rng() - 0.5) * spread * 0.86;
    const z = Math.sin(sp.ang) * sp.reach * s + Math.sin(sideA) * rr;
    bPos[i * 3] = x;
    bPos[i * 3 + 1] = y;
    bPos[i * 3 + 2] = z;
    bNormH[i] = clamp((y - treeBaseY) / treeH, 0, 1);
    bRadFrac[i] = s;
    bSeed[i] = rng();
  }
  const bodyGeo = new T.BufferGeometry();
  bodyGeo.setAttribute('position', new T.BufferAttribute(bPos, 3));
  bodyGeo.setAttribute('aU', new T.BufferAttribute(bNormH, 1));
  bodyGeo.setAttribute('aRad', new T.BufferAttribute(bRadFrac, 1));
  bodyGeo.setAttribute('aSeed', new T.BufferAttribute(bSeed, 1));

  const treeUniforms = {
    uTime: { value: 0 },
    uLightUp: { value: 0 }, // 0 -> 1.15 自下而上随螺旋光束点亮整棵树！
    uPixelRatio: { value: 1.5 },
    uReflectDim: { value: 1.0 }, // 镜像 Pass 时自动压暗至 0.34，杜绝水面反射过曝糊成白浆！
    uAccent: { value: new T.Vector3(...MOOD_PRESETS[0].accentLight) },
    uWarmMix: { value: MOOD_PRESETS[0].warmMix },
  };

  const bodyTreePoints = new T.Points(bodyGeo, new T.ShaderMaterial({
    uniforms: treeUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending,
    vertexShader: `
      attribute float aU;
      attribute float aRad;
      attribute float aSeed;
      uniform float uTime;
      uniform float uLightUp;
      uniform float uPixelRatio;
      uniform float uReflectDim;
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        float lit = 1.0 - smoothstep(uLightUp - 0.14, uLightUp + 0.03, aU);
        // 内部深炭银 -> 外梢浅银霜，天然构筑冷杉枝叶立体纵深，彻底告别黑柱子！
        vec3 darkPine = mix(vec3(0.05, 0.09, 0.13), vec3(0.14, 0.22, 0.28), aRad);
        vec3 frostPine = mix(vec3(0.15, 0.19, 0.24), vec3(0.56, 0.63, 0.70), pow(aRad, 0.85));
        float grain = 0.78 + 0.44 * aSeed;
        vCol = mix(darkPine, frostPine, lit) * grain * mix(0.68, 1.0, uReflectDim);
        vAlpha = mix(0.42, 0.64, lit) * (0.65 + 0.35 * aRad) * mix(0.45, 1.0, uReflectDim);

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((18.0 + aSeed * 16.0) * uPixelRatio / max(1.0, -mv.z), 1.6, 11.0);
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r2 = dot(d, d);
        if (r2 > 0.25) discard;
        float soft = exp(-r2 * 14.0);
        gl_FragColor = vec4(vCol, soft * vAlpha);
      }
    `,
  }));
  bodyTreePoints.frustumCulled = false;
  stagePivot.add(bodyTreePoints);

  // 3B. 表层 75,000 颗璀璨银白冰霜碎钻与星灯高光点云（1:1 复刻视频 f_07 / f_10 满树细密晶钻质感！）
  const pointCount = 75000;
  const pPos = new Float32Array(pointCount * 3);
  const pNormH = new Float32Array(pointCount);
  const pSeed = new Float32Array(pointCount);
  const pKind = new Float32Array(pointCount); // 0: 银霜针叶颗粒, 1: 亮白枝梢碎钻, 2: 暖金/极光微星灯

  for (let i = 0; i < pointCount; i++) {
    const isFairy = i >= pointCount * 0.90;
    let x, y, z, uH, kind;

    if (isFairy) {
      // 10% 镶嵌在树身外表面的璀璨星灯点（冷白 / 暖金，随色调变幻！）
      uH = Math.pow(rng(), 0.85);
      const r = treeBaseR * Math.pow(1.0 - uH, 0.85) * (0.82 + rng() * 0.24);
      const a = rng() * Math.PI * 2;
      x = Math.cos(a) * r;
      y = treeBaseY + uH * treeH;
      z = Math.sin(a) * r;
      kind = 2.0;
    } else {
      // 90% 沿 13 层自然下垂枝骨外层密集采样的璀璨银霜针叶微粒
      const sp = spines[Math.floor(rng() * spines.length)];
      const s = 0.22 + 0.78 * Math.pow(rng(), 0.65); // 均匀覆盖整个冷杉表面，中心到外缘满满银霜颗粒
      const droop = -0.24 * s * s * sp.reach;
      const spread = (0.07 + 0.25 * (1.0 - s * 0.56)) * mix(1.0, 0.44, sp.u);
      const sideA = rng() * Math.PI * 2;
      const rr = Math.sqrt(rng()) * spread;
      const bx = Math.cos(sp.ang) * sp.reach * s;
      const bz = Math.sin(sp.ang) * sp.reach * s;
      x = bx + Math.cos(sideA) * rr;
      y = sp.y0 + droop + (rng() - 0.5) * spread * 0.90;
      z = bz + Math.sin(sideA) * rr;
      uH = clamp((y - treeBaseY) / treeH, 0, 1);
      kind = s > 0.58 ? 1.0 : 0.0;
    }

    pPos[i * 3] = x;
    pPos[i * 3 + 1] = y;
    pPos[i * 3 + 2] = z;
    pNormH[i] = uH;
    pSeed[i] = rng();
    pKind[i] = kind;
  }

  const treeGeo = new T.BufferGeometry();
  treeGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
  treeGeo.setAttribute('aU', new T.BufferAttribute(pNormH, 1));
  treeGeo.setAttribute('aSeed', new T.BufferAttribute(pSeed, 1));
  treeGeo.setAttribute('aKind', new T.BufferAttribute(pKind, 1));

  const treePoints = new T.Points(treeGeo, new T.ShaderMaterial({
    uniforms: treeUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aU;
      attribute float aSeed;
      attribute float aKind;
      uniform float uTime;
      uniform float uLightUp;
      uniform float uPixelRatio;
      uniform float uReflectDim;
      uniform vec3 uAccent;
      uniform float uWarmMix;
      varying vec3 vCol;
      varying float vAlpha;
      varying float vSpark;
      void main() {
        float lit = 1.0 - smoothstep(uLightUp - 0.14, uLightUp + 0.03, aU);
        float waveBoost = exp(-pow((aU - uLightUp) * 14.0, 2.0)) * step(0.01, uLightUp) * (1.0 - smoothstep(0.98, 1.12, uLightUp));

        float tw = 0.55 + 0.45 * sin(uTime * (2.2 + aSeed * 5.2) + aSeed * 50.0);
        float isFairy = step(1.5, aKind);
        float isTip   = step(0.5, aKind) - isFairy;

        // 严格对齐视频 f_07 / f_10：满树高级纯银灰与霜白星钻颗粒，泛淡暖金/淡极光呼吸微芒
        vec3 darkCol = mix(vec3(0.10, 0.16, 0.22), vec3(0.24, 0.34, 0.42), isTip + isFairy * 0.5);
        vec3 litFrost = mix(vec3(0.46, 0.52, 0.58), vec3(0.92, 0.96, 1.00), isTip);
        vec3 warmGold = vec3(1.00, 0.80, 0.48);
        vec3 fairyCol = mix(mix(uAccent, vec3(1.0, 0.99, 0.96), step(0.38, aSeed)), warmGold, uWarmMix * step(0.35, aSeed));
        vec3 litCol = mix(litFrost, fairyCol, isFairy);

        vCol = mix(darkCol, litCol, lit) + vec3(0.92, 0.98, 1.0) * waveBoost * 1.15;
        float baseA = mix(0.18 + isTip * 0.12, 0.28 + isTip * 0.26 + isFairy * 0.48, lit);
        vAlpha = (baseA * (0.62 + 0.38 * tw) + waveBoost * 0.55) * uReflectDim;
        vSpark = isFairy * lit * step(0.58, aSeed);

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float sz = mix(10.5, 17.0, isTip) + isFairy * mix(16.0, 34.0, aSeed) * lit + waveBoost * 16.0;
        gl_PointSize = clamp(sz * uPixelRatio / max(1.0, -mv.z), 1.3, 24.0);
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vAlpha;
      varying float vSpark;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r2 = dot(d, d);
        float core = exp(-r2 * 28.0);
        float crossS = vSpark * (exp(-abs(d.y) * 34.0) * exp(-abs(d.x) * 5.0) + exp(-abs(d.x) * 34.0) * exp(-abs(d.y) * 5.0)) * 0.92;
        float a = clamp(core + crossS, 0.0, 1.0) * vAlpha;
        if (a <= 0.01) discard;
        gl_FragColor = vec4(vCol * (1.0 + vSpark * 0.50), a);
      }
    `,
  }));
  treePoints.frustumCulled = false;
  stagePivot.add(treePoints);

  // ==================== 4. 32 枚立体镂空双层八芒星挂件 + 56 颗银珠圆球 + 8 个透明白水晶线框礼盒 ====================
  // 4A. 16 枚 100% 镂空双层八芒星挂件 + 18 枚璀璨八芒星芒闪光挂点（1:1 复刻 f_07 / f_10 树身大星线框与闪烁星芒！）
  const starOrnaments = [];
  for (let i = 0; i < 16; i++) {
    const u = 0.09 + (i / 15) * 0.78;
    const r = treeBaseR * Math.pow(1.0 - u, 0.85) * (1.01 + (rng() - 0.5) * 0.06);
    const a = i * 2.39996 + (rng() - 0.5) * 0.20;
    const rad = mix(0.36, 0.16, u) * (0.88 + rng() * 0.24);
    const hasHole = i % 3 !== 0;
    const starG = createDoubleHollowStarGroup(T, rad, hasHole);
    starG.position.set(Math.cos(a) * r, treeBaseY + u * treeH, Math.sin(a) * r);
    starG.rotation.y = -a + Math.PI * 0.5;
    starG.rotation.z = (rng() - 0.5) * 0.22;

    const starHalo = new T.Sprite(new T.SpriteMaterial({
      map: softFlareTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }));
    starHalo.scale.set(rad * 3.4, rad * 2.2, 1);
    starG.add(starHalo);

    stagePivot.add(starG);
    starOrnaments.push({ group: starG, u, halo: starHalo, phase: rng() * 6.28, baseRotY: starG.rotation.y, isSparkOnly: false });
  }
  // 额外 18 枚纯锐利十字+八芒星芒闪耀光点，交错点缀在树身枝梢，还原视频树身处处星芒闪烁的华丽感！
  for (let i = 0; i < 18; i++) {
    const u = 0.12 + rng() * 0.78;
    const r = treeBaseR * Math.pow(1.0 - u, 0.85) * (0.98 + rng() * 0.08);
    const a = i * 2.39996 + 1.25 + (rng() - 0.5) * 0.35;
    const rad = mix(0.28, 0.14, u) * (0.85 + rng() * 0.35);
    const sparkG = new T.Group();
    sparkG.position.set(Math.cos(a) * r, treeBaseY + u * treeH, Math.sin(a) * r);
    const sparkHalo = new T.Sprite(new T.SpriteMaterial({
      map: softFlareTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }));
    sparkHalo.scale.set(rad * 4.2, rad * 4.2, 1);
    sparkG.add(sparkHalo);
    stagePivot.add(sparkG);
    starOrnaments.push({ group: sparkG, u, halo: sparkHalo, phase: rng() * 6.28, baseRotY: 0, isSparkOnly: true });
  }

  // 4B. 56 颗哑光冰银圆球挂件
  const baubleGeo = new T.SphereGeometry(1, 16, 14);
  const baubleMat = new T.MeshStandardMaterial({
    color: 0xc2d8e8,
    emissive: 0x1a344c,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.78,
  });
  const baubleInst = new T.InstancedMesh(baubleGeo, baubleMat, 56);
  const bDummy = new T.Object3D();
  for (let i = 0; i < 56; i++) {
    const u = 0.06 + rng() * 0.82;
    const r = treeBaseR * Math.pow(1.0 - u, 0.86) * (0.94 + rng() * 0.12);
    const a = i * 2.39996 + 1.15 + (rng() - 0.5) * 0.35;
    bDummy.position.set(Math.cos(a) * r, treeBaseY + u * treeH, Math.sin(a) * r);
    bDummy.scale.setScalar(mix(0.088, 0.042, u) * (0.85 + rng() * 0.35));
    bDummy.updateMatrix();
    baubleInst.setMatrixAt(i, bDummy.matrix);
  }
  baubleInst.instanceMatrix.needsUpdate = true;
  stagePivot.add(baubleInst);

  // 为金属银球配一盏轻量冷暖舞台灯光
  const stageHemi = new T.HemisphereLight(0xd2f0ff, 0x143248, 1.05);
  const stageKey = new T.DirectionalLight(0xf0f8ff, 1.45);
  stageKey.position.set(4, 9, 8);
  root.add(stageHemi, stageKey);

  // 4C. 7 个精巧玲珑的树底白水晶线框礼盒（1:1 复刻 f_06 / f_07 / f_09 整齐弧形排布与玲珑比例，绝不臃肿抢戏！）
  const giftSpecs = [
    { x: -1.32, y: 0.01, z:  1.15, w: 0.48, h: 0.44, d: 0.46, rot:  0.18 },
    { x: -1.28, y: 0.45, z:  1.12, w: 0.30, h: 0.28, d: 0.29, rot: -0.15 }, // 左叠小盒
    { x: -0.42, y: 0.01, z:  1.54, w: 0.46, h: 0.38, d: 0.44, rot:  0.06 },
    { x:  0.46, y: 0.01, z:  1.48, w: 0.50, h: 0.42, d: 0.46, rot: -0.10 },
    { x:  0.45, y: 0.43, z:  1.45, w: 0.28, h: 0.26, d: 0.28, rot:  0.22 }, // 右叠小盒
    { x:  1.34, y: 0.01, z:  1.06, w: 0.46, h: 0.40, d: 0.44, rot: -0.22 },
    { x: -0.05, y: 0.01, z: -1.36, w: 0.48, h: 0.42, d: 0.46, rot:  0.32 }, // 后排对称补位
  ];
  const wireGifts = giftSpecs.map((sp) => {
    const g = createWireframeCrystalGift(T, sp.w, sp.h, sp.d, softFlareTex);
    g.position.set(sp.x, sp.y, sp.z);
    g.rotation.y = sp.rot;
    stagePivot.add(g);
    return g;
  });

  // ==================== 5. 5.5 圈螺旋流光缠绕丝带 + 宽银幕横向耀斑领航星 ====================
  const spiralPts = [];
  const spiralTurns = 5.45;
  for (let i = 0; i <= 320; i++) {
    const u = i / 320;
    const y = treeBaseY + 0.08 + u * (treeH - 0.06);
    const r = Math.max(0.05, (treeBaseR + 0.16) * Math.pow(1.0 - u, 0.85));
    const a = u * Math.PI * 2 * spiralTurns + 0.85;
    spiralPts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const spiralCurve = new T.CatmullRomCurve3(spiralPts);
  const spiralUniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uAccent: { value: new T.Vector3(...MOOD_PRESETS[0].accentLight) },
  };
  const spiralCoreMat = new T.ShaderMaterial({
    uniforms: spiralUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uProgress;
      uniform vec3 uAccent;
      varying vec2 vUv;
      void main() {
        float vis = 1.0 - smoothstep(uProgress - 0.018, uProgress + 0.004, vUv.x);
        if (vis <= 0.002) discard;
        float headBoost = exp(-pow((vUv.x - uProgress) * 18.0, 2.0)) * (1.0 - smoothstep(0.98, 1.06, uProgress));
        float flow = 0.72 + 0.28 * sin(vUv.x * 70.0 - uTime * 6.5);
        vec3 col = mix(uAccent, vec3(1.0), 0.68 + headBoost * 0.32);
        gl_FragColor = vec4(col * (1.28 + headBoost * 1.4), vis * (0.82 * flow + headBoost * 0.6));
      }
    `,
  });
  const spiralCoreMesh = new T.Mesh(new T.TubeGeometry(spiralCurve, 320, 0.018, 6, false), spiralCoreMat);
  const spiralGlowMesh = new T.Mesh(
    new T.TubeGeometry(spiralCurve, 260, 0.055, 6, false),
    new T.ShaderMaterial({
      uniforms: spiralUniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime;
        uniform float uProgress;
        uniform vec3 uAccent;
        varying vec2 vUv;
        void main() {
          float vis = 1.0 - smoothstep(uProgress - 0.02, uProgress + 0.005, vUv.x);
          if (vis <= 0.002) discard;
          gl_FragColor = vec4(uAccent, vis * 0.24);
        }
      `,
    })
  );
  stagePivot.add(spiralCoreMesh, spiralGlowMesh);

  // 螺旋领航星（带超宽电影横向拉丝耀斑！1:1 复刻 f_02 / f_03 攀升亮星）
  const cometFlare = new T.Sprite(new T.SpriteMaterial({
    map: anamorphicTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }));
  cometFlare.scale.set(5.4, 2.4, 1);
  cometFlare.visible = false;
  stagePivot.add(cometFlare);

  // ==================== 6. 树顶超大立体八芒大星 + 22,000 颗巨型水平银河粒子冲击波圆盘（f_04 高潮爆点！） ====================
  const topStarY = treeBaseY + treeH + 0.24;
  const topStarGroup = new T.Group();
  topStarGroup.position.set(0, topStarY, 0);
  const topStarModel = createDoubleHollowStarGroup(T, 0.44, true);
  topStarGroup.add(topStarModel);

  const topStarFlareMat = new T.SpriteMaterial({
    map: anamorphicTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const topStarFlare = new T.Sprite(topStarFlareMat);
  topStarFlare.scale.set(7.8, 3.6, 1);
  topStarGroup.add(topStarFlare);
  stagePivot.add(topStarGroup);

  // 22,000 颗 3 旋臂巨型水平银河粒子冲击波圆盘（精确复刻 f_04 震撼瞬间！）
  const discN = 22000;
  const discGeo = new T.BufferGeometry();
  const discInitPos = new Float32Array(discN * 3);
  const discParams = new Float32Array(discN * 4); // (radius, angle, yOff, seed)
  for (let i = 0; i < discN; i++) {
    const arm = i % 3;
    const r = 0.35 + Math.pow(rng(), 0.72) * 11.5;
    const ang = arm * ((Math.PI * 2) / 3) + 2.45 * Math.log(r + 1.0) + (rng() - 0.5) * (0.45 + 0.055 * r);
    const wave = 0.16 * Math.sin(ang * 3.0 - r * 1.15);
    const yOff = wave + (rng() - 0.5) * (0.28 + r * 0.065);
    discInitPos[i * 3] = 0;
    discInitPos[i * 3 + 1] = topStarY;
    discInitPos[i * 3 + 2] = 0;
    discParams[i * 4] = r;
    discParams[i * 4 + 1] = ang;
    discParams[i * 4 + 2] = yOff;
    discParams[i * 4 + 3] = rng();
  }
  discGeo.setAttribute('position', new T.BufferAttribute(discInitPos, 3));
  discGeo.setAttribute('aParam', new T.BufferAttribute(discParams, 4));
  const discUniforms = {
    uShock: { value: -1.0 }, // 0 -> 1 爆发推进
    uTime: { value: 0 },
    uPixelRatio: { value: 1.5 },
    uAccent: { value: new T.Vector3(...MOOD_PRESETS[0].accentLight) },
  };
  const shockDiscPts = new T.Points(discGeo, new T.ShaderMaterial({
    uniforms: discUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec4 aParam;
      uniform float uShock;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vMix;
      void main() {
        float t = clamp(uShock, 0.0, 1.0);
        // 极速爆发冲出 -> 优雅减速成巨型水平银河星海圆盘 -> 柔雾散去
        float expand = 1.0 - pow(1.0 - t, 3.2);
        float r = aParam.x * expand * (0.85 + 0.35 * t);
        float ang = aParam.y + t * 1.35 + (1.0 - expand) * 1.8;
        float y = position.y + aParam.z * (0.35 + expand * 1.35) - pow(t, 2.2) * 0.65;
        vec3 p = vec3(cos(ang) * r, y, sin(ang) * r);

        float fadeIn = smoothstep(0.0, 0.08, t);
        float fadeOut = 1.0 - smoothstep(0.45, 1.0, t);
        vAlpha = fadeIn * fadeOut * (0.45 + 0.55 * aParam.w);
        vMix = smoothstep(0.5, 6.5, r);

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((14.0 + aParam.w * 20.0) * uPixelRatio / max(1.0, -mv.z), 1.4, 18.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uAccent;
      varying float vAlpha;
      varying float vMix;
      void main() {
        if (vAlpha <= 0.005) discard;
        vec2 d = gl_PointCoord - 0.5;
        float c = exp(-dot(d, d) * 20.0);
        vec3 col = mix(vec3(1.0), uAccent, vMix * 0.52);
        gl_FragColor = vec4(col * 1.4, c * vAlpha);
      }
    `,
  }));
  shockDiscPts.frustumCulled = false;
  shockDiscPts.visible = false;
  root.add(shockDiscPts);

  // 中心高亮扁平粒子冲击星环（复刻 f_04 树顶正中央的亮白土星环光圈！）
  const shockRingMat = new T.MeshBasicMaterial({
    color: 0xe6f8ff,
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const shockRingMesh = new T.Mesh(new T.RingGeometry(0.84, 1.0, 72), shockRingMat);
  shockRingMesh.rotation.x = Math.PI / 2;
  shockRingMesh.position.set(0, topStarY, 0);
  shockRingMesh.visible = false;
  root.add(shockRingMesh);

  // ==================== 7. 左右交替「蒲公英发丝级微粒星尘烟花系统」（130 射线 × 18 颗渐变柔光尾迹，大朵轻盈高还原！） ====================
  const MAX_FW = 4;
  const RAYS_PER_FW = 130;
  const DOTS_PER_RAY = 18; // 每条射线由 18 颗渐细渐暗闪烁微粒串成轻盈发丝抛物线！
  const PTS_PER_FW = RAYS_PER_FW * DOTS_PER_RAY;
  const fireworks = [];

  for (let f = 0; f < MAX_FW; f++) {
    const posArr = new Float32Array(PTS_PER_FW * 3);
    const alphaArr = new Float32Array(PTS_PER_FW);
    const sizeArr = new Float32Array(PTS_PER_FW);
    const dirs = [];
    for (let r = 0; r < RAYS_PER_FW; r++) {
      const phi = Math.acos(1 - 2 * ((r + 0.5) / RAYS_PER_FW));
      const theta = r * 2.39996 + rng() * 0.38;
      const spd = 2.45 + rng() * 1.95;
      dirs.push({
        dx: Math.sin(phi) * Math.cos(theta) * spd,
        dy: Math.cos(phi) * spd,
        dz: Math.sin(phi) * Math.sin(theta) * spd,
        seed: rng(),
      });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(posArr, 3));
    geo.setAttribute('aAlpha', new T.BufferAttribute(alphaArr, 1));
    geo.setAttribute('aSize', new T.BufferAttribute(sizeArr, 1));
    const uniforms = {
      uColor: { value: new T.Color(0xdcf6ff) },
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1.5 },
    };
    const mat = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        attribute float aAlpha;
        attribute float aSize;
        uniform float uOpacity;
        uniform float uPixelRatio;
        varying float vA;
        void main() {
          vA = aAlpha * uOpacity;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(aSize * uPixelRatio / max(1.0, -mv.z), 1.0, 9.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          if (vA <= 0.008) discard;
          vec2 d = gl_PointCoord - 0.5;
          float g = exp(-dot(d, d) * 20.0);
          gl_FragColor = vec4(uColor * 1.68, g * vA);
        }
      `,
    });
    const points = new T.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = false;
    root.add(points);

    const flash = new T.Sprite(new T.SpriteMaterial({
      map: softFlareTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }));
    flash.scale.set(2.0, 1.2, 1);
    flash.visible = false;
    root.add(flash);

    fireworks.push({
      active: false,
      age: 0,
      dur: 2.55,
      origin: new T.Vector3(),
      color: new T.Color(0xdcf6ff),
      dirs,
      posArr,
      alphaArr,
      sizeArr,
      geo,
      uniforms,
      points,
      flash,
    });
  }

  let fwCursor = 0;
  function launchFirework(side = 0) {
    const chosenSide = side === 0 ? (fwCursor % 2 === 0 ? 1 : -1) : Math.sign(side);
    const fw = fireworks[fwCursor % MAX_FW];
    fwCursor++;

    fw.active = true;
    fw.age = 0;
    fw.dur = 2.45 + rng() * 0.45;
    fw.origin.set(
      chosenSide * (2.65 + rng() * 1.55),
      3.85 + rng() * 1.65,
      -1.8 - rng() * 1.8
    );

    const curMood = MOOD_PRESETS[moodIndex];
    const paletteHex = curMood.warmMix > 0.5
      ? [0xffeac0, 0xffd08e, 0xe8c4ff]
      : [0xdcf6ff, 0x8ef2e6, 0xfff2d2];
    fw.color.setHex(paletteHex[fwCursor % paletteHex.length]);
    fw.uniforms.uColor.value.copy(fw.color);
    fw.flash.position.copy(fw.origin);
    fw.flash.material.color.copy(fw.color);
    fw.points.visible = true;
    fw.flash.visible = true;
  }

  // ==================== 8. 漫天前景虚化大雪与细碎银白星屑（复刻 f_07 / f_10 丰富梦幻雪星颗粒氛围！） ====================
  const snowN = 1900;
  const snowGeo = new T.BufferGeometry();
  const snowPos = new Float32Array(snowN * 3);
  const snowSeed = new Float32Array(snowN);
  const snowMeta = [];
  for (let i = 0; i < snowN; i++) {
    const x = (rng() - 0.5) * 24.0;
    const y0 = 0.1 + rng() * 11.5;
    const z = -7.0 + rng() * 15.5;
    snowMeta.push({ x, y0, z, sp: 0.55 + rng() * 1.15, ph: rng() * 6.28 });
    snowSeed[i] = rng();
  }
  snowGeo.setAttribute('position', new T.BufferAttribute(snowPos, 3));
  snowGeo.setAttribute('aSeed', new T.BufferAttribute(snowSeed, 1));
  const snowUniforms = { uMap: { value: bokehSprite }, uOpacity: { value: 0.42 }, uPixelRatio: { value: 1.5 } };
  const snowPts = new T.Points(snowGeo, new T.ShaderMaterial({
    uniforms: snowUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aSeed;
      uniform float uPixelRatio;
      varying float vA;
      void main() {
        vA = 0.32 + 0.68 * aSeed;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((10.0 + pow(aSeed, 2.2) * 32.0) * uPixelRatio / max(1.0, -mv.z), 1.5, 22.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vA;
      void main() {
        vec4 t = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(0.92, 0.97, 1.0, t.a * vA * uOpacity);
      }
    `,
  }));
  snowPts.frustumCulled = false;
  root.add(snowPts);

  // ==================== 9. 电影分镜导演状态机 + 4 步主线 & 3 氛围手势接口 ====================
  let cinemaAuto = true;
  let cinemaClock = 0;
  let lightUp = 0;          // 0 -> 1.12 螺旋点亮进度
  let spiralProgress = 0;   // 0 -> 1.05 螺旋丝带生长进度
  let topStarLit = false;
  let shockAge = -1;        // 0 -> 2.4 水平银河冲击波时间
  let fwAutoTimer = 0;
  let snowBoost = 0;        // 摇摆下雪增强量
  let moodIndex = 0;
  let moodAutoTimer = 0;
  let manualMoodHold = 0;
  let yaw = 0;
  let targetYaw = 0;
  let prevTime = 0;

  // 当前平滑色调插值向量
  const curSkyTop = new T.Vector3(...MOOD_PRESETS[0].skyTop);
  const curSkyHor = new T.Vector3(...MOOD_PRESETS[0].skyHor);
  const curAuroraA = new T.Vector3(...MOOD_PRESETS[0].auroraA);
  const curAuroraB = new T.Vector3(...MOOD_PRESETS[0].auroraB);
  const curAccent = new T.Vector3(...MOOD_PRESETS[0].accentLight);
  const curLakeTint = new T.Vector3(...MOOD_PRESETS[0].lakeTint);
  let curWarmMix = MOOD_PRESETS[0].warmMix;
  let curMoonAlpha = MOOD_PRESETS[0].moonAlpha;

  const camDesiredPos = new T.Vector3(0, 1.25, 4.9);
  const camDesiredAim = new T.Vector3(0, 1.45, 0);
  const cometHeadPt = new T.Vector3();
  const tmpColorA = new T.Color();
  const tmpColorB = new T.Color();

  function triggerShockwave() {
    topStarLit = true;
    shockAge = 0;
    if (lightUp < 1.05) lightUp = 1.08;
    if (spiralProgress < 1.0) spiralProgress = 1.04;
    launchFirework(1);
  }

  function resetToBase() {
    cinemaAuto = false;
    cinemaClock = 0;
    lightUp = 0;
    spiralProgress = 0;
    topStarLit = false;
    shockAge = -1;
    fwAutoTimer = 0;
    snowBoost = 0;
    moodIndex = 0;
    moodAutoTimer = 0;
    manualMoodHold = 0;
    geekOverlay.setTitleVisible(false);
    for (const fw of fireworks) {
      fw.active = false;
      fw.points.visible = false;
      fw.flash.visible = false;
    }
  }

  function autoGrowFull() {
    resetToBase();
    cinemaAuto = true;
    return '✨ 正在演绎 christmas_tree.py 极客冰晶圣诞树电影大片！';
  }

  function showBase(forceReset = false) {
    if (forceReset || lightUp < 0.05) {
      resetToBase();
      return '🖐️ 已重置至树底白水晶线框礼盒特写 · 用「一掌一指转圈」螺旋点亮全树！';
    }
    launchFirework(0);
    return '✨ 夜空粒子烟花绽放！';
  }

  function beginManualGrow() {
    cinemaAuto = false;
    if (lightUp >= 0.98) resetToBase();
    return '✨ ① 螺旋星光就绪 · 转动食指沿螺旋自下而上点亮冰晶树！';
  }

  function stepGrow(delta) {
    cinemaAuto = false;
    const d = Math.max(0, delta);
    spiralProgress = clamp(spiralProgress + d * 1.15, 0, 1.04);
    lightUp = clamp(lightUp + d * 1.15, 0, 1.08);
    if (lightUp >= 0.98 && !topStarLit) {
      triggerShockwave();
    }
    return clamp(lightUp, 0, 1);
  }

  function lightTopStar() {
    cinemaAuto = false;
    cinemaClock = Math.max(cinemaClock, 6.2);
    triggerShockwave();
    return '💥 ② 树顶八芒大星点燃 · 巨型水平银河粒子冲击波轰然爆发！';
  }

  function wrapRibbon(side = 0) {
    cinemaAuto = false;
    if (lightUp < 0.95) {
      lightUp = 1.08;
      spiralProgress = 1.04;
      topStarLit = true;
      cinemaClock = Math.max(cinemaClock, 6.5);
    }
    launchFirework(side);
    const dirLabel = side < 0 ? '左侧' : side > 0 ? '右侧' : '';
    return `🎆 ③ ${dirLabel}夜空粒子烟花华丽绽放！`;
  }

  function cycleMood() {
    moodIndex = (moodIndex + 1) % MOOD_PRESETS.length;
    manualMoodHold = 12.0;
    return `🌌 已切换电影氛围色调：${MOOD_PRESETS[moodIndex].name}`;
  }

  function dropCrystalGifts() {
    return cycleMood();
  }

  function sprinkleSnow() {
    snowBoost = 1.0;
    return '❄️ ④ 漫天景深极光大雪与冰晶星屑倾泻飘落！';
  }

  function rotateBy(deltaYaw) {
    targetYaw += deltaYaw;
  }

  function setVisible(vis) {
    root.visible = Boolean(vis);
    geekOverlay.setVisible(vis);
    if (!vis) geekOverlay.setTitleVisible(false);
  }

  // 绑定左下角小按钮（重播大片 / 切换色调）
  geekOverlay.replayBtn.onclick = () => autoGrowFull();
  geekOverlay.moodBtn.onclick = () => cycleMood();

  // 返回当前电影分镜机位（00:00 树底近景特写 -> 00:01~00:05 平滑拉远升起 -> 00:06+ 经典电影全景）
  function getCameraState(portrait = false) {
    const prog = cinemaAuto
      ? smooth(1.2, 6.2, cinemaClock)
      : smooth(0.05, 0.96, lightUp);

    // 视频构图特征：全景阶段树稍微偏中左，给右侧花体 Merry Christmas 与左侧代码层留出黄金平衡空间
    const closeZ = portrait ? 6.6 : 5.05;
    const wideZ = portrait ? 13.8 : 11.45;
    const z = mix(closeZ, wideZ, prog);
    const y = mix(1.08, 2.38, prog);
    const aimX = portrait ? 0 : mix(0.0, 0.36, prog);
    const aimY = mix(1.42, 2.55, prog);

    camDesiredPos.set(0, y, z);
    camDesiredAim.set(aimX, aimY, 0);
    return { pos: camDesiredPos, aim: camDesiredAim };
  }

  function getProgress() {
    return {
      growth: clamp(lightUp, 0, 1),
      topStar: topStarLit,
      ribbon: spiralProgress > 0.2,
      gifts: false,
      snow: snowBoost > 0.2,
      mood: MOOD_PRESETS[moodIndex].name,
    };
  }

  // 真实离屏平面镜像渲染（每帧在主渲染前调用，把树、礼盒、螺旋带、烟花、极光真实倒映进冰湖！）
  function renderReflection(renderer, mainScene, mainCamera) {
    if (!root.visible || !renderer || !mainCamera) return;
    reflectCamera.fov = mainCamera.fov;
    reflectCamera.aspect = mainCamera.aspect;
    reflectCamera.near = mainCamera.near;
    reflectCamera.far = mainCamera.far;
    reflectCamera.zoom = mainCamera.zoom;
    reflectCamera.updateProjectionMatrix();

    // 沿水平冰湖平面 y = 0 严格镜像相机位置与朝向
    reflectCamera.position.set(mainCamera.position.x, -mainCamera.position.y, mainCamera.position.z);
    const lookTarget = camDesiredAim;
    reflectCamera.lookAt(lookTarget.x, -lookTarget.y, lookTarget.z);
    reflectCamera.updateMatrixWorld(true);

    const prevTarget = renderer.getRenderTarget();
    iceLakeMesh.visible = false;
    // 镜像 Pass 中压低点云叠加亮度至 0.34，让白色线框礼盒、银霜树影与螺旋光带倒影在深黑冰湖中清晰锐利、绝不糊成白团！
    treeUniforms.uReflectDim.value = 0.34;
    renderer.setRenderTarget(reflectTarget);
    renderer.clear();
    renderer.render(mainScene, reflectCamera);
    renderer.setRenderTarget(prevTarget);
    treeUniforms.uReflectDim.value = 1.0;
    iceLakeMesh.visible = true;
  }

  function update(t, pixelRatio = 1.5) {
    if (!root.visible) return;
    const dt = prevTime ? Math.min(0.08, Math.max(0, t - prevTime)) : 0.016;
    prevTime = t;

    // 1. 电影分镜自动演绎时间轴（严格对齐视频 TIMELINE：0~1.3s 树底特写 -> 1.3~4.5s 螺旋点亮 -> 4.5s 爆星冲击波 -> 6s+ 全景烟花与三色调循环）
    if (cinemaAuto) {
      cinemaClock += dt;
      if (cinemaClock >= 1.25) {
        const climbU = clamp((cinemaClock - 1.25) / 3.25, 0, 1);
        const climbEase = climbU * climbU * (3 - 2 * climbU);
        spiralProgress = climbEase * 1.04;
        lightUp = climbEase * 1.08;
      }
      if (cinemaClock >= 4.50 && !topStarLit) {
        triggerShockwave();
      }
    } else if (topStarLit) {
      cinemaClock += dt;
    }

    // 2. 全景阶段自动交替绽放左右粒子烟花 + 三色调无缝循环
    const isPanorama = topStarLit && (cinemaClock > 5.8 || !cinemaAuto);
    geekOverlay.setTitleVisible(isPanorama);

    if (isPanorama) {
      fwAutoTimer += dt;
      if (fwAutoTimer >= 1.75) {
        fwAutoTimer = 0;
        launchFirework(0);
      }
      if (manualMoodHold > 0) {
        manualMoodHold = Math.max(0, manualMoodHold - dt);
      } else {
        moodAutoTimer += dt;
        if (moodAutoTimer >= 6.8) {
          moodAutoTimer = 0;
          moodIndex = (moodIndex + 1) % MOOD_PRESETS.length;
        }
      }
    }

    // 3. 左侧 christmas_tree.py 代码窗同步平滑滚动与阶段高亮
    let codeFrac = 0.05;
    let codeLine = 4;
    if (lightUp < 0.05) {
      codeFrac = 0.04 + 0.06 * (0.5 + 0.5 * Math.sin(t * 0.5));
      codeLine = 11;
    } else if (!topStarLit) {
      codeFrac = mix(0.18, 0.52, clamp(lightUp));
      codeLine = Math.round(mix(28, 52, clamp(lightUp)));
    } else if (shockAge >= 0 && shockAge < 2.2) {
      codeFrac = 0.62;
      codeLine = 56;
    } else {
      codeFrac = 0.72 + 0.26 * (0.5 + 0.5 * Math.sin(t * 0.25));
      codeLine = 78 + (Math.floor(t * 1.4) % 14);
    }
    geekOverlay.updateCodeScroll(codeFrac, codeLine);

    // 4. 三套电影色调平滑过渡
    const targetMood = MOOD_PRESETS[moodIndex];
    const moodLerp = 1 - Math.exp(-dt * 1.45);
    curSkyTop.lerp(new T.Vector3(...targetMood.skyTop), moodLerp);
    curSkyHor.lerp(new T.Vector3(...targetMood.skyHor), moodLerp);
    curAuroraA.lerp(new T.Vector3(...targetMood.auroraA), moodLerp);
    curAuroraB.lerp(new T.Vector3(...targetMood.auroraB), moodLerp);
    curAccent.lerp(new T.Vector3(...targetMood.accentLight), moodLerp);
    curLakeTint.lerp(new T.Vector3(...targetMood.lakeTint), moodLerp);
    curWarmMix += (targetMood.warmMix - curWarmMix) * moodLerp;
    curMoonAlpha += (targetMood.moonAlpha - curMoonAlpha) * moodLerp;

    skyUniforms.uTime.value = t;
    skyUniforms.uSkyTop.value.copy(curSkyTop);
    skyUniforms.uSkyHor.value.copy(curSkyHor);
    skyUniforms.uAuroraA.value.copy(curAuroraA);
    skyUniforms.uAuroraB.value.copy(curAuroraB);
    skyUniforms.uMoonAlpha.value = curMoonAlpha;

    bgStarUniforms.uTime.value = t;
    bgStarUniforms.uPixelRatio.value = pixelRatio;

    lakeUniforms.uTime.value = t;
    lakeUniforms.uLakeTint.value.copy(curLakeTint);
    lakeUniforms.uLightUp.value = clamp(lightUp);

    // 缓慢优雅公转展示 3D 立体层次
    targetYaw += dt * 0.14;
    yaw += (targetYaw - yaw) * (1 - Math.exp(-dt * 6.0));
    stagePivot.rotation.y = yaw;

    // 5. 更新 95,000 颗冰晶点云树
    treeUniforms.uTime.value = t;
    treeUniforms.uLightUp.value = lightUp;
    treeUniforms.uPixelRatio.value = pixelRatio;
    treeUniforms.uAccent.value.copy(curAccent);
    treeUniforms.uWarmMix.value = curWarmMix;

    // 6. 更新 16 枚 100% 镂空双层八芒星挂件 + 18 枚璀璨星芒闪点
    tmpColorA.setRGB(0.45, 0.65, 0.80);
    tmpColorB.setRGB(0.96, 0.99, 1.00);
    for (const st of starOrnaments) {
      const lit = 1.0 - smooth(lightUp - 0.12, lightUp + 0.03, st.u);
      const twinkle = 0.62 + 0.38 * Math.sin(t * 3.4 + st.phase);
      if (st.isSparkOnly) {
        st.halo.material.opacity = lit * 0.78 * twinkle;
      } else {
        st.group.userData.lineMat.color.copy(tmpColorA).lerp(tmpColorB, lit);
        st.group.userData.lineMat.opacity = mix(0.60, 0.98, lit);
        st.group.rotation.y = st.baseRotY + Math.sin(t * 0.9 + st.phase) * 0.14;
        st.halo.material.opacity = lit * 0.45 * twinkle;
      }
      st.halo.material.color.setRGB(curAccent.x * 0.45 + 0.55, curAccent.y * 0.45 + 0.55, curAccent.z * 0.45 + 0.55);
    }

    // 7. 更新树底 8 个白水晶线框礼盒（光束起手瞬间点亮晶莹微光！）
    const giftLit = smooth(0.0, 0.18, lightUp);
    for (let i = 0; i < wireGifts.length; i++) {
      const wg = wireGifts[i];
      wg.userData.barMat.color.setRGB(
        mix(0.66, 0.97, giftLit),
        mix(0.80, 0.99, giftLit),
        mix(0.90, 1.00, giftLit)
      );
      wg.userData.barMat.opacity = mix(0.72, 0.98, giftLit);
      wg.userData.innerGlassMat.opacity = mix(0.06, 0.16, giftLit);
      wg.userData.glow.material.opacity = giftLit * (0.28 + 0.12 * Math.sin(t * 2.6 + i));
    }

    // 8. 更新 5.5 圈螺旋丝带与宽银幕横向耀斑领航星
    spiralUniforms.uTime.value = t;
    spiralUniforms.uProgress.value = spiralProgress;
    spiralUniforms.uAccent.value.copy(curAccent);
    if (spiralProgress > 0.005 && spiralProgress < 1.01) {
      cometFlare.visible = true;
      spiralCurve.getPoint(clamp(spiralProgress, 0, 1), cometHeadPt);
      cometFlare.position.copy(cometHeadPt);
      const pulse = 0.88 + 0.18 * Math.sin(t * 14.0);
      cometFlare.scale.set(5.8 * pulse, 2.5 * pulse, 1);
      cometFlare.material.opacity = 0.96;
    } else {
      cometFlare.visible = false;
    }

    // 9. 更新树顶八芒大星 + 22,000 颗水平银河粒子冲击波圆盘（f_04 震撼瞬间！）
    topStarGroup.rotation.y = -yaw * 0.4 + Math.sin(t * 0.8) * 0.15;
    if (topStarLit) {
      topStarModel.userData.lineMat.color.setHex(0xffffff);
      topStarModel.userData.faceMat.color.setHex(0xffffff);
      topStarModel.userData.faceMat.opacity = 0.88;
      const shockPeak = shockAge >= 0 ? Math.exp(-shockAge * 2.4) : 0;
      const flareScale = 1.0 + shockPeak * 1.45 + 0.06 * Math.sin(t * 4.2);
      topStarFlare.scale.set(8.2 * flareScale, 3.6 * flareScale, 1);
      topStarFlareMat.opacity = Math.min(1.0, 0.90 + shockPeak * 0.35);
    } else {
      topStarModel.userData.lineMat.color.setHex(0x5284aa);
      topStarModel.userData.faceMat.color.setHex(0x284e70);
      topStarModel.userData.faceMat.opacity = 0.38;
      topStarFlareMat.opacity = 0.08;
    }

    if (shockAge >= 0) {
      shockAge += dt;
      const uShock = clamp(shockAge / 2.65, 0, 1);
      if (uShock < 1.0) {
        shockDiscPts.visible = true;
        discUniforms.uShock.value = uShock;
        discUniforms.uTime.value = t;
        discUniforms.uPixelRatio.value = pixelRatio;
        discUniforms.uAccent.value.copy(curAccent);

        shockRingMesh.visible = uShock < 0.72;
        const rSc = 0.4 + Math.pow(uShock, 0.55) * 8.8;
        shockRingMesh.scale.set(rSc, rSc, 1);
        shockRingMat.opacity = Math.pow(1.0 - clamp(uShock / 0.72), 1.8) * 0.92;
      } else {
        shockDiscPts.visible = false;
        shockRingMesh.visible = false;
        shockAge = -1;
      }
    } else {
      shockDiscPts.visible = false;
      shockRingMesh.visible = false;
    }

    // 10. 更新发丝级微粒星尘尾迹烟花（柔和闪烁、自然抛物线下垂消散，彻底告别硬白针海胆！）
    for (const fw of fireworks) {
      if (!fw.active) continue;
      fw.age += dt;
      const u = fw.age / fw.dur;
      if (u >= 1.0) {
        fw.active = false;
        fw.points.visible = false;
        fw.flash.visible = false;
        continue;
      }
      const alpha = smooth(0.0, 0.07, u) * (1.0 - smooth(0.45, 1.0, u));
      fw.uniforms.uOpacity.value = alpha * 0.86;
      fw.uniforms.uPixelRatio.value = pixelRatio;
      fw.flash.material.opacity = Math.exp(-u * 12.0) * 0.72;
      fw.flash.scale.set(1.6 + u * 2.2, 0.9 + u * 1.2, 1);

      const ox = fw.origin.x, oy = fw.origin.y, oz = fw.origin.z;
      let idx = 0;
      for (let r = 0; r < RAYS_PER_FW; r++) {
        const d = fw.dirs[r];
        for (let k = 0; k < DOTS_PER_RAY; k++) {
          const frac = k / (DOTS_PER_RAY - 1); // 0 尾端 -> 1 头部星点
          const lag = (1.0 - frac) * 0.26;
          const tk = Math.max(0, u - lag);
          const drag = 1.0 - Math.pow(1.0 - tk, 2.5);
          const grav = 0.68 * tk * tk;
          fw.posArr[idx * 3]     = ox + d.dx * drag;
          fw.posArr[idx * 3 + 1] = oy + d.dy * drag - grav;
          fw.posArr[idx * 3 + 2] = oz + d.dz * drag;
          const twinkle = 0.62 + 0.38 * Math.sin(t * 14.0 + d.seed * 40.0 + k * 1.7);
          fw.alphaArr[idx] = Math.pow(frac, 1.35) * twinkle * (tk > 0.001 ? 1.0 : 0.0);
          fw.sizeArr[idx]  = mix(8.5, 22.0, frac);
          idx++;
        }
      }
      fw.geo.attributes.position.needsUpdate = true;
      fw.geo.attributes.aAlpha.needsUpdate = true;
      fw.geo.attributes.aSize.needsUpdate = true;
    }

    // 11. 更新前景虚化景深大雪（常驻轻雪 + 手势摇摆倾泻大雪）
    snowBoost = Math.max(0, snowBoost - dt * 0.08);
    snowUniforms.uOpacity.value = 0.44 + snowBoost * 0.52;
    snowUniforms.uPixelRatio.value = pixelRatio;
    const sArr = snowGeo.attributes.position.array;
    const speedMul = 1.0 + snowBoost * 0.85;
    for (let i = 0; i < snowN; i++) {
      const m = snowMeta[i];
      const y = 0.05 + (((m.y0 - t * m.sp * speedMul) % 11.5) + 11.5) % 11.5;
      sArr[i * 3] = m.x + Math.sin(t * 0.85 + m.ph) * (0.35 + snowBoost * 0.45);
      sArr[i * 3 + 1] = y;
      sArr[i * 3 + 2] = m.z + Math.cos(t * 0.72 + m.ph) * 0.25;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  return {
    root,
    setVisible,
    renderReflection,
    getCameraState,
    update,
    resetToBase,
    showBase,
    beginManualGrow,
    stepGrow,
    autoGrowFull,
    lightTopStar,
    wrapRibbon,
    cycleMood,
    dropCrystalGifts,
    sprinkleSnow,
    rotateBy,
    getProgress,
  };
}
