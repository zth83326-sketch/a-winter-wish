// 电影级 3D 写实「圣诞雪夜木屋客厅」室内环境与窗外漫天飘雪景观（兼容原版 environment.js 全部接口）
// 视觉构图严格遵循确认版预览图：
// - 中央：写实冷杉圣诞树 + 褶皱酒红丝绒树裙 + 4 个可交互礼盒与摆件 + 地面散落复古玩具与立体火漆圣诞贺卡
// - 后方：圆角胡桃木拉丝黄铜 3x2 格子全景大窗 + 窗顶垂挂 3D 落雪松枝花环 + 窗外雪夜松林、远山、亮灯雪屋与漫天大雪
// - 左侧：石砌燃烧壁炉（动态火焰/火星/火光）+ 3 只立体针织圣诞袜 + 柴火篮 + 复古拉扣焦糖真皮扶手椅 + 北欧地毯
// - 右侧：胡桃木藤编餐边柜 + 复古台灯/黑胶机/热可可曲奇/木质胡桃夹子 + 黄铜落地灯 + 墙面大蝴蝶结圣诞花环

import {
  addContactShadow,
  buildEvergreenGarlandAlongCurve,
  clamp,
  createContactShadowTexture,
  createHerringboneFloorPBR,
  createSeededRng,
  createWalnutPanelPBR,
  createWindowFrostTexture,
  mix,
  smoothstep,
} from './cabin-textures.js';
import {
  buildFireplaceArea,
  buildLeatherArmchairArea,
  buildScatteredToysAndCards,
  buildSideboardArea,
} from './cabin-props.js';

export function groundHeight() {
  return 0;
}

// 创建带圆角挖孔的全景大窗木框/黄铜框几何体
function createRoundedWindowFrame(T, outerW, outerH, innerW, innerH, outerR, innerR, depth) {
  const mkHole = (w, h, r) => {
    const hw = w * 0.5, hh = h * 0.5;
    const p = new T.Path();
    p.moveTo(-hw + r, -hh);
    p.absarc(-hw + r, -hh + r, r, Math.PI * 1.5, Math.PI, true);
    p.lineTo(-hw, hh - r);
    p.absarc(-hw + r, hh - r, r, Math.PI, Math.PI / 2, true);
    p.lineTo(hw - r, hh);
    p.absarc(hw - r, hh - r, r, Math.PI / 2, 0, true);
    p.lineTo(hw, -hh + r);
    p.absarc(hw - r, -hh + r, r, 0, -Math.PI / 2, true);
    p.lineTo(-hw + r, -hh);
    return p;
  };
  const s = new T.Shape();
  const hw = outerW * 0.5, hh = outerH * 0.5;
  s.moveTo(-hw + outerR, -hh);
  s.lineTo(hw - outerR, -hh);
  s.absarc(hw - outerR, -hh + outerR, outerR, -Math.PI / 2, 0, false);
  s.lineTo(hw, hh - outerR);
  s.absarc(hw - outerR, hh - outerR, outerR, 0, Math.PI / 2, false);
  s.lineTo(-hw + outerR, hh);
  s.absarc(-hw + outerR, hh - outerR, outerR, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hh + outerR);
  s.absarc(-hw + outerR, -hh + outerR, outerR, Math.PI, Math.PI * 1.5, false);
  s.holes.push(mkHole(innerW, innerH, innerR));

  const geom = new T.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 20,
  });
  geom.translate(0, 0, -depth * 0.5);
  return geom;
}

// 立体波浪褶皱酒红丝绒圣诞树裙
function createPleatedTreeSkirtGeometry(T, innerR = 0.24, outerR = 2.02, height = 0.12) {
  const geom = new T.RingGeometry(innerR, outerR, 96, 26);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);
    const u = clamp((r - innerR) / (outerR - innerR));
    const dome = Math.pow(1 - u, 1.45) * height;
    const pleat = Math.sin(ang * 12 + Math.sin(ang * 3) * 0.5) * 0.024 * Math.pow(u, 0.85) * (1 - u * 0.28);
    const sec = Math.cos(ang * 24 - u * 2.1) * 0.009 * u;
    pos.setY(i, Math.max(0.008, 0.012 + dome + pleat + sec + Math.sin(u * Math.PI) * 0.014));
  }
  geom.computeVertexNormals();
  return geom;
}

// 柔和雪花微粒贴图（用于窗外漫天飞舞的 3D 分层大雪）
function createSnowflakeSprite(T) {
  const s = 64;
  const c = document.createElement('canvas'); c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.38, 'rgba(232, 244, 255, 0.82)');
  g.addColorStop(0.74, 'rgba(195, 222, 255, 0.25)');
  g.addColorStop(1, 'rgba(195, 222, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// 窗外写实多层落雪冷杉松树
function buildOutdoorSnowyPine(T, height, radius, pineMat, snowMat, seed = 1) {
  const g = new T.Group();
  const rng = createSeededRng(seed);
  const trunk = new T.Mesh(
    new T.CylinderGeometry(radius * 0.11, radius * 0.18, height * 0.35, 7),
    new T.MeshStandardMaterial({ color: 0x261d19, roughness: 0.94 })
  );
  trunk.position.y = height * 0.17;
  g.add(trunk);

  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const r = radius * (1.0 - u * 0.72) * (0.92 + rng() * 0.16);
    const th = height * (0.30 - u * 0.09);
    const y = height * 0.22 + u * height * 0.68;

    const foliage = new T.Mesh(new T.ConeGeometry(r, th, 9), pineMat);
    foliage.position.y = y;
    foliage.rotation.y = i * 0.55 + rng();
    g.add(foliage);

    // 枝头厚实冬夜积雪帽
    const cap = new T.Mesh(new T.ConeGeometry(r * 0.86, th * 0.42, 9), snowMat);
    cap.position.y = y + th * 0.28;
    cap.rotation.y = foliage.rotation.y;
    g.add(cap);
  }
  return g;
}

// 窗外远景暖灯雪夜小木屋
function buildDistantSnowCabin(T, scale, snowMat) {
  const g = new T.Group();
  const wallMat = new T.MeshStandardMaterial({ color: 0x2c221d, roughness: 0.92 });
  const winGlowMat = new T.MeshBasicMaterial({ color: 0xffd27a });

  const body = new T.Mesh(new T.BoxGeometry(2.1, 1.35, 1.65), wallMat);
  body.position.y = 0.675;
  g.add(body);

  // 陡峭积雪双坡屋顶
  const roofGeo = new T.ConeGeometry(1.75, 1.25, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new T.Mesh(roofGeo, snowMat);
  roof.scale.set(1.18, 1.0, 0.96);
  roof.position.y = 1.92;
  g.add(roof);

  // 温暖发光的双格小木屋灯窗
  for (const wx of [-0.46, 0.46]) {
    const win = new T.Mesh(new T.PlaneGeometry(0.42, 0.48), winGlowMat);
    win.position.set(wx, 0.72, 0.84);
    g.add(win);
  }
  // 小木屋周围淡淡的暖黄积雪反光
  const glow = new T.PointLight(0xffb454, 4.5, 9.0, 1.8);
  glow.position.set(0, 0.9, 1.6);
  g.add(glow);

  g.scale.setScalar(scale);
  return g;
}

export function makeEnvironment(T, scene) {
  const root = new T.Group();
  root.name = 'Realistic Christmas Snow-Night Cabin Living Room';
  scene.add(root);

  scene.background = new T.Color(0x0b162a);
  scene.fog = new T.FogExp2(0x101d34, 0.0105);

  const contactTex = createContactShadowTexture(T);

  // ==================== 1. 电影级冷暖双区室内光影系统（含实时软阴影） ====================
  const hemi = new T.HemisphereLight(0x9cbbe8, 0x4b2a18, 0.56);
  root.add(hemi);

  // 主暖光（右前上方柔和投射真实阴影，1024x1024 兼顾柔和边缘与 4 倍首帧编译提速）
  const keyLight = new T.DirectionalLight(0xffe1ba, 1.28);
  keyLight.position.set(5.2, 8.4, 7.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 26;
  keyLight.shadow.camera.left = -9.0;
  keyLight.shadow.camera.right = 9.0;
  keyLight.shadow.camera.top = 7.5;
  keyLight.shadow.camera.bottom = -5.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.026;
  root.add(keyLight);

  // 窗外冬夜月光与雪地冷蓝漫反射光（透过大窗勾勒室内冷暖对比！）
  const winterMoonLight = new T.DirectionalLight(0x78b0f2, 0.95);
  winterMoonLight.position.set(2.5, 6.8, -14.0);
  root.add(winterMoonLight);

  // 圣诞树暖金核心光
  const treeWarmLight = new T.PointLight(0xffb968, 2.35, 11.5, 1.65);
  treeWarmLight.position.set(0, 2.45, 1.0);
  root.add(treeWarmLight);

  // ==================== 2. 共享高质量 PBR 材质库（胡桃木仅计算 1 次后复用，消除冗余阻塞） ====================
  const wallPBR = createWalnutPanelPBR(T, 4, 2);
  const clonePBR = (src, rx, ry) => {
    const c = (t) => { const x = t.clone(); x.repeat.set(rx, ry); x.needsUpdate = true; return x; };
    return { map: c(src.map), bumpMap: c(src.bumpMap), roughnessMap: c(src.roughnessMap) };
  };
  const sideWallPBR = clonePBR(wallPBR, 5, 2);
  const furnPBR = clonePBR(wallPBR, 1.5, 1.5);
  const floorPBR = createHerringboneFloorPBR(T);

  const mats = {
    walnutWall: new T.MeshStandardMaterial({
      map: wallPBR.map,
      bumpMap: wallPBR.bumpMap,
      bumpScale: 0.028,
      roughnessMap: wallPBR.roughnessMap,
      roughness: 0.72,
      metalness: 0.04,
    }),
    walnutSideWall: new T.MeshStandardMaterial({
      map: sideWallPBR.map,
      bumpMap: sideWallPBR.bumpMap,
      bumpScale: 0.028,
      roughnessMap: sideWallPBR.roughnessMap,
      roughness: 0.74,
      metalness: 0.04,
    }),
    walnutDark: new T.MeshStandardMaterial({
      color: 0xa48066,
      map: furnPBR.map,
      bumpMap: furnPBR.bumpMap,
      bumpScale: 0.022,
      roughnessMap: furnPBR.roughnessMap,
      roughness: 0.56,
      metalness: 0.06,
    }),
    walnutTrim: new T.MeshStandardMaterial({
      color: 0xc29878,
      map: furnPBR.map,
      bumpMap: furnPBR.bumpMap,
      bumpScale: 0.02,
      roughnessMap: furnPBR.roughnessMap,
      roughness: 0.48,
      metalness: 0.08,
    }),
    brass: new T.MeshStandardMaterial({
      color: 0xd4a456,
      roughness: 0.28,
      metalness: 0.84,
    }),
  };

  // ==================== 3. 深棕复古人字拼实木地板 + 立体酒红褶皱丝绒树裙 ====================
  const floor = new T.Mesh(
    new T.PlaneGeometry(24, 20),
    new T.MeshStandardMaterial({
      map: floorPBR.map,
      bumpMap: floorPBR.bumpMap,
      bumpScale: 0.024,
      roughnessMap: floorPBR.roughnessMap,
      roughness: 0.52,
      metalness: 0.12,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.2);
  floor.receiveShadow = true;
  root.add(floor);

  addContactShadow(T, root, contactTex, 0, 0, 5.2, 5.2, 0.86, 0.004);

  // 立体酒红丝绒褶皱树裙
  const skirtMat = new T.MeshStandardMaterial({
    color: 0x671520,
    roughness: 0.88,
    metalness: 0.03,
  });
  const treeSkirt = new T.Mesh(createPleatedTreeSkirtGeometry(T, 0.24, 2.02, 0.12), skirtMat);
  treeSkirt.receiveShadow = true;
  treeSkirt.castShadow = true;
  root.add(treeSkirt);

  const skirtTrimPts = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    skirtTrimPts.push(new T.Vector3(Math.cos(a) * 2.01, 0.022 + Math.sin(a * 12) * 0.014, Math.sin(a) * 2.01));
  }
  root.add(new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(skirtTrimPts, true), 96, 0.013, 7, true),
    mats.brass
  ));

  // ==================== 4. 室内胡桃木护墙板建筑壳体 + 圆角黄铜 3x2 格子全景大窗 ====================
  const cabinGroup = new T.Group();
  root.add(cabinGroup);

  const wallZ = -5.5;
  const winW = 10.6, winH = 5.45, winCenterY = 3.92;

  // 窗下与窗上护墙
  const lowerWall = new T.Mesh(new T.BoxGeometry(20.0, 1.35, 0.44), mats.walnutWall);
  lowerWall.position.set(0, 0.675, wallZ);
  lowerWall.receiveShadow = true;
  cabinGroup.add(lowerWall);

  const upperWall = new T.Mesh(new T.BoxGeometry(20.0, 3.0, 0.44), mats.walnutWall);
  upperWall.position.set(0, 8.15, wallZ);
  cabinGroup.add(upperWall);

  // 后墙左右两翼
  for (const side of [-1, 1]) {
    const wing = new T.Mesh(new T.BoxGeometry(5.6, 9.6, 0.44), mats.walnutWall);
    wing.position.set(side * 8.1, 4.7, wallZ);
    wing.receiveShadow = true;
    cabinGroup.add(wing);
  }

  // 左右封闭木屋侧墙（带底部踢脚线与顶部实木冠线，消除拉伸与单调）
  for (const side of [-1, 1]) {
    const sideWall = new T.Mesh(new T.BoxGeometry(0.42, 9.6, 17.5), mats.walnutSideWall);
    sideWall.position.set(side * 8.45, 4.6, 2.0);
    sideWall.receiveShadow = true;
    cabinGroup.add(sideWall);

    const baseMolding = new T.Mesh(new T.BoxGeometry(0.14, 0.32, 17.4), mats.walnutDark);
    baseMolding.position.set(side * 8.18, 0.16, 2.0);
    cabinGroup.add(baseMolding);

    const crownMolding = new T.Mesh(new T.BoxGeometry(0.24, 0.34, 17.4), mats.walnutDark);
    crownMolding.position.set(side * 8.14, 8.45, 2.0);
    cabinGroup.add(crownMolding);
  }

  // 天花板深胡桃木顶板与实木横梁
  const ceiling = new T.Mesh(new T.BoxGeometry(18.5, 0.35, 18.0), mats.walnutDark);
  ceiling.position.set(0, 8.72, 2.0);
  cabinGroup.add(ceiling);
  for (const zB of [-4.4, -0.5, 3.4]) {
    const beam = new T.Mesh(new T.BoxGeometry(17.2, 0.28, 0.28), mats.walnutTrim);
    beam.position.set(0, 8.48, zB);
    cabinGroup.add(beam);
  }

  // 后墙底部护墙踢脚线
  const backBaseboard = new T.Mesh(new T.BoxGeometry(17.2, 0.32, 0.12), mats.walnutDark);
  backBaseboard.position.set(0, 0.16, wallZ + 0.26);
  cabinGroup.add(backBaseboard);

  // 圆角倒角胡桃木全景大窗外框
  const woodWindowFrame = new T.Mesh(
    createRoundedWindowFrame(T, winW + 0.92, winH + 0.78, winW, winH, 0.88, 0.72, 0.50),
    mats.walnutDark
  );
  woodWindowFrame.position.set(0, winCenterY, wallZ + 0.08);
  woodWindowFrame.castShadow = true;
  woodWindowFrame.receiveShadow = true;
  cabinGroup.add(woodWindowFrame);

  // 内层精致拉丝黄铜圆角窗框 + 3x2 复古黄铜格子窗棂（1:1 复刻预览图大窗！）
  const brassWindowFrame = new T.Mesh(
    createRoundedWindowFrame(T, winW + 0.16, winH + 0.16, winW - 0.04, winH - 0.04, 0.74, 0.68, 0.14),
    mats.brass
  );
  brassWindowFrame.position.set(0, winCenterY, wallZ + 0.24);
  cabinGroup.add(brassWindowFrame);

  // 2 根竖窗棂 + 2 根横窗棂（上下分层构图优雅通透，绝不遮挡中央圣诞树树顶！）
  for (const mx of [-winW * 0.28, winW * 0.28]) {
    const vBar = new T.Mesh(new T.BoxGeometry(0.085, winH - 0.08, 0.11), mats.brass);
    vBar.position.set(mx, winCenterY, wallZ + 0.16);
    vBar.castShadow = true;
    cabinGroup.add(vBar);
  }
  for (const my of [winCenterY + winH * 0.24, winCenterY - winH * 0.16]) {
    const hBar = new T.Mesh(new T.BoxGeometry(winW - 0.08, 0.085, 0.11), mats.brass);
    hBar.position.set(0, my, wallZ + 0.16);
    hBar.castShadow = true;
    cabinGroup.add(hBar);
  }

  // 窗玻璃四周柔和冬日霜雾（透明冰晶质感，不遮挡窗外飘雪松林清晰度）
  const frostPane = new T.Mesh(
    new T.PlaneGeometry(winW - 0.12, winH - 0.12),
    new T.MeshBasicMaterial({
      map: createWindowFrostTexture(T),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  frostPane.position.set(0, winCenterY, wallZ + 0.05);
  cabinGroup.add(frostPane);

  // 窗上沿自然垂挂的茂密 3D 落雪松枝红浆果暖灯长花环（预览图点睛之笔！）
  const topWindowGarland = buildEvergreenGarlandAlongCurve(T, [
    new T.Vector3(-5.85, 7.18, wallZ + 0.42),
    new T.Vector3(-3.85, 6.52, wallZ + 0.46),
    new T.Vector3(-1.85, 6.72, wallZ + 0.45),
    new T.Vector3(0.0, 6.96, wallZ + 0.48),
    new T.Vector3(1.85, 6.72, wallZ + 0.45),
    new T.Vector3(3.85, 6.52, wallZ + 0.46),
    new T.Vector3(5.85, 7.18, wallZ + 0.42),
  ], { segments: 48, sprigsPerSeg: 6, radius: 0.27, snowRatio: 0.40, berryEvery: 3, coneEvery: 6, lightEvery: 2, seed: 2026 });
  cabinGroup.add(topWindowGarland);

  // ==================== 5. 窗外真实动态 3D 冬日雪夜景观 + 漫天飘雪（彻底替换地球！） ====================
  const outdoor = new T.Group();
  outdoor.name = 'Winter Snowfall Night Outside Window';
  root.add(outdoor);

  // 深蓝—月夜靛蓝渐变天幕背景球面
  const skyUniforms = { uDaylight: { value: 0 }, uDim: { value: 0 } };
  const skyBackdrop = new T.Mesh(
    new T.PlaneGeometry(54, 28),
    new T.ShaderMaterial({
      uniforms: skyUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uDaylight;
        uniform float uDim;
        varying vec2 vUv;
        void main() {
          vec3 nightTop = vec3(0.035, 0.085, 0.195);
          vec3 nightBot = vec3(0.115, 0.225, 0.395);
          vec3 dayTop = vec3(0.24, 0.44, 0.68);
          vec3 dayBot = vec3(0.58, 0.72, 0.86);
          vec3 col = mix(mix(nightBot, nightTop, smoothstep(0.15, 0.92, vUv.y)),
                         mix(dayBot, dayTop, smoothstep(0.15, 0.92, vUv.y)), uDaylight);
          // 右上方柔和冬夜月晕光环
          float moonD = length((vUv - vec2(0.56, 0.68)) * vec2(1.9, 1.0));
          float moonHalo = exp(-moonD * 4.2) * (0.48 - uDaylight * 0.22) + exp(-moonD * 18.0) * 0.75;
          col += vec3(0.68, 0.82, 1.0) * moonHalo;
          // 散开星海时平滑压暗天幕，凸显前景发光光环树与璀璨彩饰
          col *= mix(1.0, 0.28, uDim);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyBackdrop.position.set(0, 6.2, -32);
  outdoor.add(skyBackdrop);

  // 窗外起伏积雪雪原与多层覆雪远山
  const snowTerrainMat = new T.MeshStandardMaterial({
    color: 0xc2d8f0,
    roughness: 0.86,
    metalness: 0.04,
  });
  const hillGeo = new T.PlaneGeometry(46, 26, 48, 32);
  hillGeo.rotateX(-Math.PI / 2);
  const hp = hillGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i), z = hp.getZ(i);
    // 确保靠近木屋后墙一侧（z > 6）自然压低在窗台线之下，彻底避免任何穿模露白
    const dist = Math.max(0, 10 - z);
    const ridge = Math.pow(dist / 22, 1.55) * 4.2
                + Math.sin(x * 0.22 + z * 0.14) * 0.95
                + Math.cos(x * 0.48 - z * 0.25) * 0.35;
    hp.setY(i, 0.35 + ridge);
  }
  hillGeo.computeVertexNormals();
  const snowHills = new T.Mesh(hillGeo, snowTerrainMat);
  snowHills.position.set(0, -0.35, -20.8);
  outdoor.add(snowHills);

  // 远景高耸雪山轮廓（增强深远阿尔卑斯雪夜纵深）
  const mountainMat = new T.MeshStandardMaterial({ color: 0x7ea3cc, roughness: 0.92 });
  for (const [mx, my, mz, mr, mh] of [[-12, 4.6, -27, 9.5, 8.2], [5.8, 5.2, -28.5, 11.2, 9.6], [16, 4.8, -26.5, 9.0, 8.4]]) {
    const mt = new T.Mesh(new T.ConeGeometry(mr, mh, 7), mountainMat);
    mt.position.set(mx, my, mz);
    mt.scale.set(1.35, 1.0, 0.72);
    outdoor.add(mt);
  }

  // 窗外 18 棵错落落雪松林（左右近景高大雪松 + 中远景雪林）
  const outdoorPineMat = new T.MeshStandardMaterial({ color: 0x163144, roughness: 0.84 });
  const outdoorSnowMat = new T.MeshStandardMaterial({ color: 0xd8e8fa, roughness: 0.82 });
  const pineSpecs = [
    // 左侧近中景高大落雪松树
    [-5.8, 0.6, -8.8, 7.6, 2.25],
    [-4.3, 0.8, -11.4, 6.8, 2.05],
    [-2.8, 1.2, -14.8, 6.4, 1.95],
    [-7.6, 0.9, -12.6, 7.8, 2.35],
    [-1.4, 1.8, -17.5, 5.8, 1.75],
    // 右侧近中景雪松与远处树群
    [6.1, 0.6, -8.6, 7.4, 2.20],
    [4.6, 0.9, -11.6, 6.2, 1.88],
    [7.8, 1.0, -13.2, 7.5, 2.25],
    [0.8, 2.0, -19.2, 5.6, 1.72],
    [2.6, 2.2, -21.2, 5.4, 1.65],
    [4.9, 2.1, -19.8, 5.8, 1.78],
    [-4.6, 2.2, -20.5, 6.2, 1.85],
    [-0.2, 2.4, -22.5, 5.5, 1.70],
    [7.2, 1.8, -18.5, 6.4, 1.95],
  ];
  pineSpecs.forEach(([px, py, pz, ph, pr], i) => {
    const pine = buildOutdoorSnowyPine(T, ph, pr, outdoorPineMat, outdoorSnowMat, 500 + i * 37);
    pine.position.set(px, py, pz);
    outdoor.add(pine);
  });

  // 窗外右侧远处 2 座亮着暖黄灯窗的童话雪夜小木屋（1:1 还原预览图治愈亮点！）
  const cabinA = buildDistantSnowCabin(T, 0.72, outdoorSnowMat);
  cabinA.position.set(2.35, 1.88, -16.8);
  cabinA.rotation.y = -0.25;
  outdoor.add(cabinA);

  const cabinB = buildDistantSnowCabin(T, 0.88, outdoorSnowMat);
  cabinB.position.set(4.15, 1.72, -15.4);
  cabinB.rotation.y = -0.42;
  outdoor.add(cabinB);

  // 窗外漫天飞舞的 3D 分层大雪（前景慢雪 + 中景大雪 + 远景风雪，共计 1260 颗）
  const snowSprite = createSnowflakeSprite(T);
  const snowLayers = [
    { count: 320, size: 0.24, zMin: -6.2, zMax: -10.2, fallSpeed: 0.95, driftX: 0.38, opacity: 0.92 },
    { count: 480, size: 0.16, zMin: -10.2, zMax: -17.5, fallSpeed: 0.72, driftX: 0.26, opacity: 0.82 },
    { count: 460, size: 0.11, zMin: -17.5, zMax: -26.5, fallSpeed: 0.52, driftX: 0.18, opacity: 0.65 },
  ];
  const snowRng = createSeededRng(20261206);
  const snowSystems = snowLayers.map((layer) => {
    const geo = new T.BufferGeometry();
    const pos = new Float32Array(layer.count * 3);
    const meta = [];
    for (let i = 0; i < layer.count; i++) {
      const x = (snowRng() - 0.5) * 24;
      const y = 0.5 + snowRng() * 10.5;
      const z = mix(layer.zMin, layer.zMax, snowRng());
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      meta.push({
        baseX: x,
        y0: y,
        z,
        speed: layer.fallSpeed * (0.75 + snowRng() * 0.5),
        phase: snowRng() * Math.PI * 2,
        swayAmp: 0.22 + snowRng() * 0.45,
      });
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({
      size: layer.size,
      map: snowSprite,
      transparent: true,
      opacity: layer.opacity,
      depthWrite: false,
      blending: T.NormalBlending,
    }));
    outdoor.add(pts);
    return { geo, meta, driftX: layer.driftX };
  });

  // ==================== 6. 装配左右两侧写实家具、壁炉、圣诞装饰与地面散落玩具/立体贺卡 ====================
  const fireplace = buildFireplaceArea(T, root, mats, contactTex);
  buildLeatherArmchairArea(T, root, mats, contactTex);
  const sideboard = buildSideboardArea(T, root, mats, contactTex);
  buildScatteredToysAndCards(T, root, mats, contactTex);

  const allGarlandBulbs = [
    ...(topWindowGarland.userData.bulbs || []),
    ...(fireplace.bulbs || []),
    ...(sideboard.bulbs || []),
  ];

  // 室内温暖微光浮尘（极细微暖金空气景深感）
  const dustCount = 160;
  const dustGeo = new T.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustBase = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const x = (snowRng() - 0.5) * 14.5;
    const y = 0.4 + snowRng() * 6.5;
    const z = -4.2 + snowRng() * 9.5;
    dustBase[i * 3] = dustPos[i * 3] = x;
    dustBase[i * 3 + 1] = dustPos[i * 3 + 1] = y;
    dustBase[i * 3 + 2] = dustPos[i * 3 + 2] = z;
  }
  dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  root.add(new T.Points(dustGeo, new T.PointsMaterial({
    size: 0.042,
    color: 0xffdfab,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })));

  // ==================== 6.5 视频手势魔法特效：星光彩带缠绕圣诞树 + 室内撒雪星尘倾泻 + 星芒脉冲 ====================
  // 1) 单指手势：发光彩虹暖金星光螺旋彩带缠绕圣诞树（视频 07~10s）
  const ribbonPts = [];
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    const y = 0.52 + u * 4.95;
    const r = (0.14 + 2.12 * Math.pow(1 - u, 0.86));
    const a = u * Math.PI * 2 * 5.5;
    ribbonPts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const magicRibbonCurve = new T.CatmullRomCurve3(ribbonPts);
  const magicRibbonGeo = new T.TubeGeometry(magicRibbonCurve, 180, 0.048, 8, false);
  const magicRibbonUniforms = { uTime: { value: 0 }, uProgress: { value: 0 }, uAlpha: { value: 0 } };
  const magicRibbonMat = new T.ShaderMaterial({
    uniforms: magicRibbonUniforms,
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
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        float head = 1.0 - smoothstep(uProgress - 0.04, uProgress + 0.02, vUv.x);
        float tail = smoothstep(uProgress - 0.55, uProgress - 0.12, vUv.x);
        float wave = 0.55 + 0.45 * sin(vUv.x * 48.0 - uTime * 9.0);
        vec3 cGold = vec3(1.0, 0.84, 0.44);
        vec3 cCyan = vec3(0.45, 0.92, 1.0);
        vec3 cRose = vec3(1.0, 0.52, 0.72);
        vec3 col = mix(mix(cGold, cCyan, 0.5 + 0.5 * sin(vUv.x * 16.0 - uTime * 3.0)), cRose, 0.35 + 0.35 * cos(vUv.x * 10.0 + uTime * 2.0));
        float a = head * (0.28 + 0.72 * tail) * wave * uAlpha;
        gl_FragColor = vec4(col * 1.45, a);
      }
    `,
  });
  const magicRibbonMesh = new T.Mesh(magicRibbonGeo, magicRibbonMat);
  magicRibbonMesh.visible = false;
  root.add(magicRibbonMesh);

  // 2) 撒雪手势：室内漫天大雪与金色星屑从树顶倾泻飘落（视频 14~16s）
  const indoorSnowN = 420;
  const indoorSnowGeo = new T.BufferGeometry();
  const indoorSnowPos = new Float32Array(indoorSnowN * 3);
  const indoorSnowCol = new Float32Array(indoorSnowN * 3);
  const indoorSnowMeta = [];
  for (let i = 0; i < indoorSnowN; i++) {
    const a = snowRng() * Math.PI * 2;
    const rad = 0.2 + snowRng() * 5.8;
    const y0 = 0.2 + snowRng() * 7.6;
    indoorSnowMeta.push({ x: Math.cos(a) * rad, y0, z: Math.sin(a) * rad + 0.5, sp: 1.05 + snowRng() * 1.15, ph: snowRng() * 6.28 });
    const gold = i % 4 === 0;
    indoorSnowCol[i * 3] = 1.0;
    indoorSnowCol[i * 3 + 1] = gold ? 0.88 : 0.97;
    indoorSnowCol[i * 3 + 2] = gold ? 0.56 : 1.0;
  }
  indoorSnowGeo.setAttribute('position', new T.BufferAttribute(indoorSnowPos, 3));
  indoorSnowGeo.setAttribute('color', new T.BufferAttribute(indoorSnowCol, 3));
  const indoorSnowMat = new T.PointsMaterial({
    size: 0.14,
    map: snowSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const indoorSnowPts = new T.Points(indoorSnowGeo, indoorSnowMat);
  indoorSnowPts.visible = false;
  root.add(indoorSnowPts);

  // 3) 树顶星芒闪烁点光源（视频 05~06s 单手捏合/弹指）
  const starBurstLight = new T.PointLight(0xffe194, 0, 12.0, 1.5);
  starBurstLight.position.set(0, 5.55, 0.35);
  root.add(starBurstLight);

  // ==================== 6.8 散开回忆·图二同款震撼视觉系统（中央光环树 + 极光丝带 + 彩色礼盒彩球 + 2400 星海 + 暗夜聚光压暗） ====================
  const scatterGroup = new T.Group();
  scatterGroup.visible = false;
  root.add(scatterGroup);

  // A. 中央「发光鎏金螺旋光环圣诞树骨架」+ 树顶耀眼八芒大金星 + 树底鎏金光池
  const haloTreeGroup = new T.Group();
  scatterGroup.add(haloTreeGroup);

  // 连续上升的璀璨鎏金螺旋光环带
  const spiralPts = [];
  const spiralTurns = 7.5;
  for (let i = 0; i <= 210; i++) {
    const u = i / 210;
    const y = 0.28 + u * 5.05;
    const r = Math.max(0.05, 1.92 * Math.pow(1 - u, 0.92));
    const a = u * Math.PI * 2 * spiralTurns;
    spiralPts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const haloSpiralUniforms = { uTime: { value: 0 }, uAlpha: { value: 0 } };
  const haloSpiralMat = new T.ShaderMaterial({
    uniforms: haloSpiralUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        float pulse = 0.62 + 0.38 * sin(vUv.x * 58.0 - uTime * 5.2);
        float streak = pow(0.5 + 0.5 * sin(vUv.x * 16.0 - uTime * 2.6), 3.0);
        vec3 warmGold = vec3(1.0, 0.85, 0.48);
        vec3 pureWhite = vec3(1.0, 0.97, 0.86);
        vec3 col = mix(warmGold, pureWhite, 0.32 + 0.55 * streak);
        float edgeFade = smoothstep(0.0, 0.04, vUv.x) * (1.0 - smoothstep(0.96, 1.0, vUv.x));
        gl_FragColor = vec4(col * (1.2 + streak * 0.85), edgeFade * pulse * uAlpha * 0.92);
      }
    `,
  });
  const haloSpiralMesh = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(spiralPts), 240, 0.026, 7, false),
    haloSpiralMat
  );
  haloTreeGroup.add(haloSpiralMesh);

  // 7 圈独立水平发光金环（复刻图二清晰的层叠树环轮廓）
  const treeHaloRings = [];
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    const r = mix(1.88, 0.34, Math.pow(u, 0.88));
    const y = 0.42 + u * 4.45;
    const rMat = new T.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xffe49c : 0xfff3cc,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new T.Mesh(new T.TorusGeometry(r, 0.015 + (1 - u) * 0.008, 8, 64), rMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    haloTreeGroup.add(ring);
    treeHaloRings.push({ ring, mat: rMat, baseY: y, phase: i * 0.85 });
  }

  // 树底暖金辉光光池
  const poolCv = document.createElement('canvas'); poolCv.width = 256; poolCv.height = 256;
  const pctx = poolCv.getContext('2d');
  const pg = pctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  pg.addColorStop(0, 'rgba(255, 232, 160, 0.95)');
  pg.addColorStop(0.35, 'rgba(255, 186, 82, 0.48)');
  pg.addColorStop(0.7, 'rgba(255, 145, 56, 0.14)');
  pg.addColorStop(1, 'rgba(255, 145, 56, 0)');
  pctx.fillStyle = pg; pctx.fillRect(0, 0, 256, 256);
  const baseGlowMat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(poolCv),
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const baseGlowPlane = new T.Mesh(new T.PlaneGeometry(5.6, 5.6), baseGlowMat);
  baseGlowPlane.rotation.x = -Math.PI / 2;
  baseGlowPlane.position.y = 0.08;
  haloTreeGroup.add(baseGlowPlane);

  // 树顶璀璨发光八芒星芒贴图 + 3D 核心星体
  const starCv = document.createElement('canvas'); starCv.width = 256; starCv.height = 256;
  const sctx = starCv.getContext('2d');
  sctx.translate(128, 128);
  const sg = sctx.createRadialGradient(0, 0, 4, 0, 0, 120);
  sg.addColorStop(0, 'rgba(255, 255, 240, 1)');
  sg.addColorStop(0.22, 'rgba(255, 226, 138, 0.88)');
  sg.addColorStop(0.55, 'rgba(255, 192, 82, 0.25)');
  sg.addColorStop(1, 'rgba(255, 192, 82, 0)');
  sctx.fillStyle = sg; sctx.fillRect(-128, -128, 256, 256);
  // 十字与斜十字高光星芒射线
  for (let k = 0; k < 4; k++) {
    sctx.save();
    sctx.rotate((k * Math.PI) / 4);
    const len = k % 2 === 0 ? 118 : 76;
    const w = k % 2 === 0 ? 11 : 6;
    const rg = sctx.createLinearGradient(-len, 0, len, 0);
    rg.addColorStop(0, 'rgba(255,235,175,0)');
    rg.addColorStop(0.5, 'rgba(255,252,235,0.96)');
    rg.addColorStop(1, 'rgba(255,235,175,0)');
    sctx.fillStyle = rg;
    sctx.fillRect(-len, -w * 0.5, len * 2, w);
    sctx.restore();
  }
  const starSpriteMat = new T.SpriteMaterial({
    map: new T.CanvasTexture(starCv),
    color: 0xfff2c2,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const haloTopStar = new T.Sprite(starSpriteMat);
  haloTopStar.position.set(0, 5.42, 0);
  haloTopStar.scale.set(2.15, 2.15, 1);
  haloTreeGroup.add(haloTopStar);

  // B. 中央光环树内部细碎暖金星尘光雾（让中央光环树更饱满精致、告别生硬管状物！）
  const haloDustCount = 520;
  const haloDustGeo = new T.BufferGeometry();
  const haloDustPos = new Float32Array(haloDustCount * 3);
  for (let i = 0; i < haloDustCount; i++) {
    const u = Math.pow(snowRng(), 0.85);
    const r = 1.88 * Math.pow(1 - u, 0.90) * (0.45 + 0.55 * Math.sqrt(snowRng()));
    const a = snowRng() * Math.PI * 2;
    haloDustPos[i * 3] = Math.cos(a) * r;
    haloDustPos[i * 3 + 1] = 0.30 + u * 5.0;
    haloDustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  haloDustGeo.setAttribute('position', new T.BufferAttribute(haloDustPos, 3));
  const haloDustMat = new T.PointsMaterial({
    size: 0.13,
    map: snowSprite,
    color: 0xffe8a6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const haloDustPts = new T.Points(haloDustGeo, haloDustMat);
  haloTreeGroup.add(haloDustPts);

  // C. 1:1 复刻 Aurora Noël 录屏高定爆散：96 个经典圣诞红/绿/白/金丝带礼盒 + 100 个高光镜面彩球漫天优雅漂浮！
  const richOrnColors = [
    0xc82333, // 经典圣诞正红
    0x186a43, // 复古圣诞墨绿
    0xf5ecdc, // 香槟珍珠白
    0xdfa944, // 璀璨鎏金
    0xb51f2d, // 宝石酒红
    0x208556, // 松针翡翠绿
    0xffe3a3, // 柔光香槟金
    0x8d1b28, // 丝绒勃艮第红
  ];
  const makeScatterMeta = (count, rMin, rMax, scMin, scMax) => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const u = snowRng();
      const ang0 = snowRng() * Math.PI * 2;
      const treeR = (0.15 + 1.65 * Math.pow(1 - u, 0.85)) * (0.3 + snowRng() * 0.7);
      const y0 = 0.45 + u * 4.7;
      const ang1 = (i / count) * Math.PI * 2 + (snowRng() - 0.5) * 0.85;
      const r1 = mix(rMin, rMax, Math.pow(snowRng(), 0.72));
      const y1 = 0.35 + snowRng() * 6.85;
      arr.push({
        x0: Math.cos(ang0) * treeR, y0, z0: Math.sin(ang0) * treeR,
        ang1, r1, y1,
        speed: (0.12 + snowRng() * 0.22) * (i % 2 === 0 ? 1 : -0.75),
        phase: snowRng() * Math.PI * 2,
        delay: (i % 12) * 0.014,
        rotSpeed: (snowRng() - 0.5) * 1.8,
        scale: mix(scMin, scMax, snowRng()),
        colorHex: richOrnColors[i % richOrnColors.length],
      });
    }
    return arr;
  };

  // C1: 96 个高定圣诞红/墨绿/珍珠白/鎏金立体丝带礼盒
  const miniBoxCount = 96;
  const miniBoxMeta = makeScatterMeta(miniBoxCount, 2.25, 7.6, 0.14, 0.27);
  const miniBoxMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.30, metalness: 0.20, emissive: 0x361a08, emissiveIntensity: 0.42 });
  const miniBoxInst = new T.InstancedMesh(new T.BoxGeometry(1, 0.92, 1), miniBoxMat, miniBoxCount);
  const miniRibbonMat = new T.MeshBasicMaterial({ color: 0xffe494 });
  const miniRibbonInst = new T.InstancedMesh(new T.BoxGeometry(1.06, 0.96, 0.20), miniRibbonMat, miniBoxCount);
  const miniRibbonInst2 = new T.InstancedMesh(new T.BoxGeometry(0.20, 0.96, 1.06), miniRibbonMat, miniBoxCount);
  const tmpCol = new T.Color();
  for (let i = 0; i < miniBoxCount; i++) {
    tmpCol.setHex(miniBoxMeta[i].colorHex);
    miniBoxInst.setColorAt(i, tmpCol);
  }
  miniBoxInst.instanceColor.needsUpdate = true;
  miniBoxInst.frustumCulled = miniRibbonInst.frustumCulled = miniRibbonInst2.frustumCulled = false;
  scatterGroup.add(miniBoxInst, miniRibbonInst, miniRibbonInst2);

  // C2: 100 个高光镜面圣诞彩球（鎏金/圣诞红/珍珠银/墨绿）
  const orbCount = 100;
  const orbMeta = makeScatterMeta(orbCount, 2.15, 7.6, 0.085, 0.175);
  const orbMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0.85, emissive: 0x2c1a0a, emissiveIntensity: 0.36 });
  const orbInst = new T.InstancedMesh(new T.SphereGeometry(1, 14, 12), orbMat, orbCount);
  const orbColors = [0xffcf60, 0xd42230, 0xf2f0ea, 0x1e8a55, 0xffe49a, 0xb81a28];
  for (let i = 0; i < orbCount; i++) {
    tmpCol.setHex(orbColors[i % orbColors.length]);
    orbInst.setColorAt(i, tmpCol);
  }
  orbInst.instanceColor.needsUpdate = true;
  orbInst.frustumCulled = false;
  scatterGroup.add(orbInst);
  const ornDummy = new T.Object3D();

  // D. 1:1 复刻 Aurora Noël 录屏 00:00 震撼爆散：5,800 颗 Custom GLSL 璀璨暖金星海 + 240 颗大光圈梦幻焦外 Bokeh！
  const galaxyCount = 5800;
  const galaxyGeo = new T.BufferGeometry();
  const galaxyPos = new Float32Array(galaxyCount * 3);
  const galaxyCol = new Float32Array(galaxyCount * 3);
  const galaxySeed = new Float32Array(galaxyCount);
  const galaxyMeta = [];
  // 高级统一暖色调星海：60% 香槟暖金 + 25% 珍珠暖白 + 15% 圣诞宝石红点缀
  const galaxyPalette = [
    [1.00, 0.86, 0.48], // 香槟暖金
    [1.00, 0.80, 0.36], // 炽热鎏金
    [1.00, 0.90, 0.62], // 柔光香槟
    [1.00, 0.97, 0.88], // 珍珠暖白
    [1.00, 0.84, 0.44], // 璀璨星金
    [1.00, 0.36, 0.40], // 圣诞玫瑰红点缀
  ];
  for (let i = 0; i < galaxyCount; i++) {
    const u = snowRng();
    const ang0 = snowRng() * Math.PI * 2;
    const treeR = (0.14 + 1.72 * Math.pow(1 - u, 0.84)) * (0.25 + snowRng() * 0.80);
    const y0 = 0.42 + u * 5.0;
    const arm = (i % 5) * (Math.PI * 0.4);
    const distOut = 1.25 + Math.pow(snowRng(), 0.68) * 9.2;
    const ang1 = arm + distOut * 0.46 + (snowRng() - 0.5) * 1.45;
    const y1 = 0.10 + snowRng() * 7.8 + Math.sin(ang1 * 2.0) * 0.55;
    const speed = (0.14 + snowRng() * 0.28) * (i % 2 === 0 ? 1 : -0.72);
    const delay = (i % 14) * 0.012;
    galaxyMeta.push({
      x0: Math.cos(ang0) * treeR, y0, z0: Math.sin(ang0) * treeR,
      ang1, r1: distOut, y1, speed,
      phase: snowRng() * Math.PI * 2, delay,
      burstArc: 0.70 + snowRng() * 1.45,
    });
    const c = galaxyPalette[i % galaxyPalette.length];
    galaxyCol[i * 3] = c[0];
    galaxyCol[i * 3 + 1] = c[1];
    galaxyCol[i * 3 + 2] = c[2];
    galaxySeed[i] = snowRng();
  }
  galaxyGeo.setAttribute('position', new T.BufferAttribute(galaxyPos, 3));
  galaxyGeo.setAttribute('color', new T.BufferAttribute(galaxyCol, 3));
  galaxyGeo.setAttribute('aSeed', new T.BufferAttribute(galaxySeed, 1));
  const galaxyUniforms = { uTime: { value: 0 }, uOpacity: { value: 0 }, uBurst: { value: 0 } };
  const galaxyMat = new T.ShaderMaterial({
    uniforms: galaxyUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aSeed;
      attribute vec3 color;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uBurst;
      varying vec3 vCol;
      varying float vAlpha;
      varying float vStar;
      void main() {
        float tw = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(uTime * (2.2 + aSeed * 5.2) + aSeed * 45.0), 2.0);
        vCol = color;
        vAlpha = uOpacity * tw;
        vStar = step(0.84, aSeed);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float baseSz = mix(18.0, 52.0, pow(aSeed, 2.2)) + uBurst * 16.0;
        gl_PointSize = clamp(baseSz / max(1.0, -mv.z), 1.6, 32.0);
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vAlpha;
      varying float vStar;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        float r2 = dot(d, d);
        float core = exp(-r2 * 44.0);
        float halo = exp(-r2 * 9.5) * 0.48;
        float crossS = vStar * (exp(-abs(d.y) * 44.0) * exp(-abs(d.x) * 6.0) + exp(-abs(d.x) * 44.0) * exp(-abs(d.y) * 6.0)) * 0.72;
        vec3 col = mix(vCol, vec3(1.0, 0.99, 0.92), core * 0.72) * 1.38;
        gl_FragColor = vec4(col, clamp(core + halo + crossS, 0.0, 1.0) * vAlpha);
      }
    `,
  });
  const galaxyPoints = new T.Points(galaxyGeo, galaxyMat);
  galaxyPoints.frustumCulled = false;
  scatterGroup.add(galaxyPoints);

  // 240 颗大光圈电影景深焦外光斑 Bokeh（1:1 复刻录屏 00:00 铺满画面的温暖梦幻散景大光圈！）
  const bokehCount = 240;
  const bokehGeo = new T.BufferGeometry();
  const bokehPos = new Float32Array(bokehCount * 3);
  const bokehCol = new Float32Array(bokehCount * 3);
  const bokehSeed = new Float32Array(bokehCount);
  const bokehMeta = makeScatterMeta(bokehCount, 2.6, 9.2, 1, 1);
  for (let i = 0; i < bokehCount; i++) {
    const c = galaxyPalette[i % galaxyPalette.length];
    bokehCol[i * 3] = c[0];
    bokehCol[i * 3 + 1] = c[1];
    bokehCol[i * 3 + 2] = c[2];
    bokehSeed[i] = snowRng();
  }
  bokehGeo.setAttribute('position', new T.BufferAttribute(bokehPos, 3));
  bokehGeo.setAttribute('color', new T.BufferAttribute(bokehCol, 3));
  bokehGeo.setAttribute('aSeed', new T.BufferAttribute(bokehSeed, 1));
  const bokehUniforms = { uTime: { value: 0 }, uOpacity: { value: 0 } };
  const bokehMat = new T.ShaderMaterial({
    uniforms: bokehUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float aSeed;
      attribute vec3 color;
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        vCol = color;
        vAlpha = uOpacity * (0.28 + 0.36 * sin(uTime * (1.2 + aSeed * 2.2) + aSeed * 30.0) + 0.25);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((75.0 + aSeed * 145.0) / max(1.2, -mv.z), 10.0, 62.0);
      }
    `,
    fragmentShader: `
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d) * 2.0;
        if (r > 1.0) discard;
        // 真实大光圈电影散景 Bokeh：柔雾光盘 + 淡淡边缘亮圈！
        float disc = smoothstep(1.0, 0.65, r) * 0.42;
        float rim  = exp(-pow((r - 0.80) * 9.0, 2.0)) * 0.28;
        float core = exp(-r * r * 6.0) * 0.35;
        gl_FragColor = vec4(vCol * 1.15, (disc + rim + core) * vAlpha);
      }
    `,
  });
  const bokehPoints = new T.Points(bokehGeo, bokehMat);
  bokehPoints.frustumCulled = false;
  scatterGroup.add(bokehPoints);

  // 散开瞬间双层鎏金/极光星环冲击波
  const createShockRing = (hex, tiltX, tiltZ) => {
    const mat = new T.MeshBasicMaterial({
      color: hex, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending,
    });
    const mesh = new T.Mesh(new T.RingGeometry(0.76, 1.0, 64), mat);
    mesh.position.set(0, 2.72, 0);
    mesh.rotation.set(Math.PI / 2 + tiltX, 0, tiltZ);
    mesh.visible = false;
    scatterGroup.add(mesh);
    return { mesh, mat };
  };
  const shockRingA = createShockRing(0xffe092, 0.24, -0.18);
  const shockRingB = createShockRing(0x52f2c8, -0.32, 0.26);

  // 散开核心光爆灯 & 底部暖金辉光灯
  const scatterBurstLight = new T.PointLight(0xffd788, 0, 20.0, 1.4);
  scatterBurstLight.position.set(0, 2.85, 1.2);
  scatterGroup.add(scatterBurstLight);

  let ribbonTimer = 0;
  let snowMagicTimer = 0;
  let starPulseTimer = 0;
  const triggerRibbonMagic = () => { ribbonTimer = 5.6; };
  const triggerSnowMagic = () => { snowMagicTimer = 6.8; };
  const triggerStarPulse = () => { starPulseTimer = 2.4; };

  // ==================== 7. 日夜光线滑块与每帧实时动画 ====================
  let daylight = 0;
  let prevEnvTime = 0;
  let prevOpenVal = 0;
  let shockClock = -1;
  function applyCabinLighting(openDim = 0) {
    const dim = clamp(openDim);
    const bright = mix(1.0, 0.42, dim); // 散开时平滑压暗背景至 42% 亮度，让星海光环璀璨炸裂！
    skyUniforms.uDaylight.value = daylight;
    skyUniforms.uDim.value = dim;
    hemi.intensity = mix(0.56, 1.05, daylight) * bright;
    keyLight.intensity = mix(1.28, 1.75, daylight) * mix(1.0, 0.38, dim);
    winterMoonLight.intensity = mix(0.95, 1.35, daylight) * mix(1.0, 0.35, dim);
    if (root.visible) {
      scene.background.setRGB(
        mix(0.043, 0.24, daylight) * mix(1.0, 0.30, dim),
        mix(0.086, 0.42, daylight) * mix(1.0, 0.32, dim),
        mix(0.165, 0.65, daylight) * mix(1.0, 0.38, dim)
      );
    }
  }
  function setDaylight(v) {
    daylight = clamp(v);
    applyCabinLighting(prevOpenVal);
  }
  setDaylight(0);

  function update(t, world = 1, open = 0, hiddenByStyle = false) {
    const dt = prevEnvTime ? Math.min(0.1, Math.max(0, t - prevEnvTime)) : 0.016;
    prevEnvTime = t;
    if (hiddenByStyle) {
      root.visible = false;
      return;
    }
    const wVis = smoothstep(0.0, 0.85, world);
    root.visible = wVis > 0.002;

    const openClamped = clamp(open);
    if (openClamped > 0.03 && prevOpenVal <= 0.03) shockClock = 0;
    else if (openClamped <= 0.01) shockClock = -1;
    prevOpenVal = openClamped;

    // 散开瞬间平滑压低木屋背景亮度，收拢回树时自动恢复温暖明亮！
    const dimCurve = smoothstep(0.0, 0.68, openClamped);
    applyCabinLighting(dimCurve);
    treeWarmLight.intensity = mix(2.35, 1.50, daylight) * mix(1.0, 0.65, dimCurve) * (1 + Math.sin(t * 2.2) * 0.03);

    // 散开回忆·图二同款震撼星海 + 中央光环树 + 极光丝带 + 高饱和彩饰漫天爆散
    if (openClamped > 0.004) {
      scatterGroup.visible = true;
      const burstWave = Math.sin(openClamped * Math.PI);
      const fadeIn = smoothstep(0.04, 0.45, openClamped);

      // 1) 中央发光鎏金螺旋灯带随爆散平滑向外舒展绽放（复刻录屏 00:00→00:04 螺旋灯带与星海同步绽放回聚！）
      haloTreeGroup.rotation.y = t * 0.28;
      const spiralExpand = 1.0 + fadeIn * 0.42 + burstWave * 0.16;
      haloSpiralMesh.scale.set(spiralExpand, 1.0 + fadeIn * 0.08, spiralExpand);
      haloSpiralUniforms.uTime.value = t;
      haloSpiralUniforms.uAlpha.value = fadeIn * 0.85;
      for (let i = 0; i < treeHaloRings.length; i++) {
        const it = treeHaloRings[i];
        it.mat.opacity = fadeIn * (0.34 + 0.22 * Math.sin(t * 2.6 + it.phase));
        const sc = 0.85 + 0.52 * fadeIn + Math.sin(t * 2.0 + it.phase) * 0.03;
        it.ring.scale.set(sc, sc, 1);
        it.ring.position.y = it.baseY + Math.sin(t * 1.4 + it.phase) * 0.05;
      }
      baseGlowMat.opacity = fadeIn * (0.82 + 0.14 * Math.sin(t * 2.3));
      starSpriteMat.opacity = fadeIn * (0.92 + 0.08 * Math.sin(t * 5.2));
      const starSc = (2.15 + 0.35 * Math.sin(t * 3.8)) * (0.65 + 0.35 * fadeIn);
      haloTopStar.scale.set(starSc, starSc, 1);

      // 2) 中央光环树内部细碎暖金星尘亮度同步
      haloDustMat.opacity = fadeIn * (0.76 + 0.16 * Math.sin(t * 2.8));

      // 3) 96 个高定圣诞红/绿/白/金礼盒 + 100 个高光镜面彩球同步银河爆散
      const updateInstList = (metaList, instA, instB, instC, spinMult = 1) => {
        for (let i = 0; i < metaList.length; i++) {
          const m = metaList[i];
          const kRaw = clamp((openClamped - m.delay) * 1.18);
          const kEase = 1 - Math.pow(1 - kRaw, 3.0);
          const overshoot = Math.sin(kRaw * Math.PI) * 0.38;
          const ang = m.ang1 + t * m.speed + (1 - kEase) * 1.55;
          const r = m.r1 * (1 + overshoot * 0.18);
          const ox = Math.cos(ang) * r;
          const oz = Math.min(4.6, Math.sin(ang) * r * 0.74);
          ornDummy.position.set(
            mix(m.x0, ox, kEase),
            mix(m.y0, m.y1 + Math.sin(t * 0.9 + m.phase) * 0.24, kEase) + overshoot * 0.42,
            mix(m.z0, oz, kEase)
          );
          ornDummy.rotation.set(t * m.rotSpeed * spinMult + m.phase, t * (m.rotSpeed * 0.8 + 0.5) + m.phase, m.phase * 0.5);
          const sc = m.scale * (0.15 + 0.85 * kEase);
          ornDummy.scale.setScalar(sc);
          ornDummy.updateMatrix();
          instA.setMatrixAt(i, ornDummy.matrix);
          if (instB) instB.setMatrixAt(i, ornDummy.matrix);
          if (instC) instC.setMatrixAt(i, ornDummy.matrix);
        }
        instA.instanceMatrix.needsUpdate = true;
        if (instB) instB.instanceMatrix.needsUpdate = true;
        if (instC) instC.instanceMatrix.needsUpdate = true;
      };
      updateInstList(miniBoxMeta, miniBoxInst, miniRibbonInst, miniRibbonInst2, 0.85);
      updateInstList(orbMeta, orbInst, null, null, 0.5);

      // 4) 5,800 颗璀璨暖金星海 + 240 颗大光圈电影景深焦外 Bokeh
      const arr = galaxyGeo.attributes.position.array;
      for (let i = 0; i < galaxyCount; i++) {
        const m = galaxyMeta[i];
        const kRaw = clamp((openClamped - m.delay) * 1.18);
        const kEase = 1 - Math.pow(1 - kRaw, 3.0);
        const overshoot = Math.sin(kRaw * Math.PI) * 0.48 * m.burstArc;
        const ang = m.ang1 + t * m.speed + (1 - kEase) * 1.65;
        const r = m.r1 * (1 + overshoot * 0.24);
        arr[i * 3] = mix(m.x0, Math.cos(ang) * r, kEase);
        arr[i * 3 + 1] = mix(m.y0, m.y1 + Math.sin(t * 0.85 + m.phase) * 0.26, kEase) + overshoot * 0.58;
        arr[i * 3 + 2] = mix(m.z0, Math.sin(ang) * r, kEase);
      }
      galaxyGeo.attributes.position.needsUpdate = true;
      galaxyUniforms.uTime.value = t;
      galaxyUniforms.uOpacity.value = smoothstep(0.0, 0.18, openClamped) * 0.96;
      galaxyUniforms.uBurst.value = burstWave;

      const bArr = bokehGeo.attributes.position.array;
      for (let i = 0; i < bokehCount; i++) {
        const m = bokehMeta[i];
        const kEase = 1 - Math.pow(1 - openClamped, 2.5);
        const ang = m.ang1 + t * m.speed * 0.65;
        bArr[i * 3] = mix(m.x0, Math.cos(ang) * m.r1, kEase);
        bArr[i * 3 + 1] = mix(m.y0, m.y1 + Math.sin(t * 0.65 + m.phase) * 0.35, kEase);
        bArr[i * 3 + 2] = mix(m.z0, Math.sin(ang) * m.r1, kEase);
      }
      bokehGeo.attributes.position.needsUpdate = true;
      bokehUniforms.uTime.value = t;
      bokehUniforms.uOpacity.value = fadeIn * 0.72;

      scatterBurstLight.intensity = burstWave * 13.5 + fadeIn * 4.8;
    } else {
      scatterGroup.visible = false;
      scatterBurstLight.intensity = 0;
    }

    if (shockClock >= 0) {
      shockClock += dt;
      const uA = clamp(shockClock / 1.15);
      const uB = clamp((shockClock - 0.12) / 1.25);
      if (uA > 0 && uA < 1) {
        shockRingA.mesh.visible = true;
        const sA = 0.4 + Math.pow(uA, 0.62) * 8.6;
        shockRingA.mesh.scale.set(sA, sA, 1);
        shockRingA.mesh.rotation.z = -0.18 + shockClock * 0.65;
        shockRingA.mat.opacity = (1 - uA) * (1 - uA) * 0.78;
      } else {
        shockRingA.mesh.visible = false;
      }
      if (uB > 0 && uB < 1) {
        shockRingB.mesh.visible = true;
        const sB = 0.35 + Math.pow(uB, 0.66) * 7.8;
        shockRingB.mesh.scale.set(sB, sB, 1);
        shockRingB.mesh.rotation.z = 0.26 - shockClock * 0.52;
        shockRingB.mat.opacity = (1 - uB) * (1 - uB) * 0.64;
      } else {
        shockRingB.mesh.visible = false;
      }
      if (shockClock > 1.5) shockClock = -1;
    } else {
      shockRingA.mesh.visible = false;
      shockRingB.mesh.visible = false;
    }

    // 魔法手势特效实时驱动
    if (ribbonTimer > 0) {
      ribbonTimer = Math.max(0, ribbonTimer - dt);
      const u = 1 - ribbonTimer / 5.6;
      magicRibbonMesh.visible = true;
      magicRibbonMesh.rotation.y = t * 0.45;
      magicRibbonUniforms.uTime.value = t;
      magicRibbonUniforms.uProgress.value = clamp(u * 1.45, 0, 1.55);
      magicRibbonUniforms.uAlpha.value = smoothstep(0, 0.08, u) * (1 - smoothstep(0.75, 1.0, u));
    } else {
      magicRibbonMesh.visible = false;
    }

    if (snowMagicTimer > 0) {
      snowMagicTimer = Math.max(0, snowMagicTimer - dt);
      const u = 1 - snowMagicTimer / 6.8;
      indoorSnowPts.visible = true;
      indoorSnowMat.opacity = smoothstep(0, 0.12, u) * (1 - smoothstep(0.72, 1.0, u)) * 0.92;
      const arr = indoorSnowGeo.attributes.position.array;
      for (let i = 0; i < indoorSnowN; i++) {
        const m = indoorSnowMeta[i];
        const y = 0.2 + (((m.y0 - t * m.sp) % 7.6) + 7.6) % 7.6;
        arr[i * 3] = m.x + Math.sin(t * 1.4 + m.ph) * 0.35;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = m.z + Math.cos(t * 1.2 + m.ph) * 0.28;
      }
      indoorSnowGeo.attributes.position.needsUpdate = true;
    } else {
      indoorSnowPts.visible = false;
    }

    if (starPulseTimer > 0) {
      starPulseTimer = Math.max(0, starPulseTimer - dt);
      const u = 1 - starPulseTimer / 2.4;
      starBurstLight.intensity = Math.sin(u * Math.PI) * 9.5 * (0.7 + 0.3 * Math.sin(t * 18));
    } else {
      starBurstLight.intensity = 0;
    }

    // 壁炉动态火焰/火星/烛火/暖光 & 边柜黑胶/热气/落地灯
    fireplace.update(t, daylight);
    sideboard.update(t, daylight);

    // 全部圣诞花环暖金灯串星点闪烁
    for (let i = 0; i < allGarlandBulbs.length; i++) {
      const s = 0.78 + 0.38 * Math.sin(t * 2.4 + i * 1.37);
      allGarlandBulbs[i].scale.setScalar(s);
    }

    // 窗外三层漫天大雪随冬夜微风自然持续飘落
    for (const sys of snowSystems) {
      const arr = sys.geo.attributes.position.array;
      const meta = sys.meta;
      for (let i = 0; i < meta.length; i++) {
        const m = meta[i];
        const spanY = 10.6;
        const y = 0.4 + (((m.y0 - t * m.speed) % spanY) + spanY) % spanY;
        const xRaw = m.baseX + t * sys.driftX + Math.sin(t * 0.85 + m.phase) * m.swayAmp;
        const x = ((((xRaw + 12) % 24) + 24) % 24) - 12;
        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = m.z + Math.cos(t * 0.65 + m.phase) * 0.14;
      }
      sys.geo.attributes.position.needsUpdate = true;
    }

    // 室内微光浮尘缓缓飘动
    const dp = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      dp[i3] = dustBase[i3] + Math.sin(t * 0.26 + i * 0.7) * 0.15;
      dp[i3 + 1] = dustBase[i3 + 1] + Math.cos(t * 0.22 + i * 1.1) * 0.11;
      dp[i3 + 2] = dustBase[i3 + 2] + Math.sin(t * 0.24 + i * 1.5) * 0.12;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }

  return {
    root,
    groundHeight,
    update,
    setDaylight,
    applyCabinLighting,
    triggerRibbonMagic,
    triggerSnowMagic,
    triggerStarPulse,
    buildLayers: [],
  };
}
