// 圣诞雪夜木屋客厅 · 3D 写实家具、壁炉柴火、圣诞装饰与地面散落玩具/立体贺卡模块

import {
  addContactShadow,
  buildChristmasWreath,
  buildEvergreenGarlandAlongCurve,
  buildSculptedTube,
  createBeveledBoxGeometry,
  createFireplaceStonePBR,
  createGreetingCardTexture,
  createKnitStockingPBR,
  createLeatherPBR,
  createNordicRugPBR,
  createRattanPBR,
  createSeededRng,
} from './cabin-textures.js';

// ==================== 1. 左侧石砌复古壁炉、动态跳动柴火、3 只立体圣诞袜与柴火篮 ====================
export function buildFireplaceArea(T, parent, mats, contactTex) {
  const group = new T.Group();
  // 沿左墙略微斜角朝向房间中心，完全还原预览图左侧纵深感
  group.position.set(-7.25, 0, -0.35);
  group.rotation.y = Math.PI / 2 - 0.16;
  parent.add(group);

  const stonePBR = createFireplaceStonePBR(T);
  const stoneMat = new T.MeshStandardMaterial({
    map: stonePBR.map,
    bumpMap: stonePBR.bumpMap,
    bumpScale: 0.045,
    roughness: 0.88,
    metalness: 0.04,
  });
  const ironMat = new T.MeshStandardMaterial({ color: 0x1b1a1c, roughness: 0.42, metalness: 0.82 });
  const sootMat = new T.MeshStandardMaterial({ color: 0x171210, roughness: 0.96 });

  addContactShadow(T, group, contactTex, 0, 0.35, 3.8, 2.2, 0.82, 0.005);

  // 底部厚石材壁炉台基
  const hearth = new T.Mesh(createBeveledBoxGeometry(T, 3.15, 0.16, 1.38, 0.03, 0.015), stoneMat);
  hearth.position.set(0, 0, 0.22);
  hearth.receiveShadow = true;
  hearth.castShadow = true;
  group.add(hearth);

  // 炉膛内壁（深邃石砖背墙 + 两侧石砖壁，中间真正镂空放木柴火焰！）
  const backFirebox = new T.Mesh(new T.BoxGeometry(1.72, 1.48, 0.18), stoneMat);
  backFirebox.position.set(0, 0.88, -0.40);
  group.add(backFirebox);
  for (const sgn of [-1, 1]) {
    const sideWall = new T.Mesh(new T.BoxGeometry(0.18, 1.48, 0.86), stoneMat);
    sideWall.position.set(sgn * 0.82, 0.88, -0.02);
    group.add(sideWall);
    // 两侧雕花胡桃木壁炉立柱
    const leg = new T.Mesh(createBeveledBoxGeometry(T, 0.56, 1.88, 0.82, 0.025, 0.014), mats.walnutDark);
    leg.position.set(sgn * 1.12, 0.14, -0.02);
    leg.castShadow = true;
    leg.receiveShadow = true;
    group.add(leg);
    // 立柱凹框浮雕装饰线
    const trim = new T.Mesh(new T.BoxGeometry(0.34, 1.24, 0.05), mats.walnutTrim);
    trim.position.set(sgn * 1.12, 1.08, 0.40);
    group.add(trim);
  }

  // 壁炉正上方过梁与多层线脚厚实壁炉架（Mantel）
  const lintel = new T.Mesh(createBeveledBoxGeometry(T, 2.86, 0.48, 0.84, 0.02, 0.014), mats.walnutDark);
  lintel.position.set(0, 1.62, -0.02);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  group.add(lintel);

  const mantelTop = new T.Mesh(createBeveledBoxGeometry(T, 3.24, 0.14, 1.04, 0.03, 0.016), mats.walnutTrim);
  mantelTop.position.set(0, 2.08, 0.06);
  mantelTop.castShadow = true;
  mantelTop.receiveShadow = true;
  group.add(mantelTop);

  // 壁炉上方通顶胡桃木烟道包柱
  const chimney = new T.Mesh(new T.BoxGeometry(2.68, 6.6, 0.72), mats.walnutWall);
  chimney.position.set(0, 5.45, -0.08);
  chimney.receiveShadow = true;
  group.add(chimney);

  // 铁艺炉栅与燃烧木柴
  for (let i = 0; i < 6; i++) {
    const bar = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.52, 8), ironMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(-0.48 + i * 0.19, 0.26, -0.02);
    group.add(bar);
  }
  const emberBed = new T.Mesh(
    new T.BoxGeometry(1.16, 0.08, 0.48),
    new T.MeshStandardMaterial({
      color: 0x3b1204,
      emissive: 0xff5a0c,
      emissiveIntensity: 2.2,
      roughness: 0.9,
    })
  );
  emberBed.position.set(0, 0.22, -0.05);
  group.add(emberBed);

  // 交错堆叠的燃烧原木柴火
  const logSpecs = [
    [-0.24, 0.34, -0.06, 0.15, 0.32, 0.14, 0.78],
    [0.22, 0.36, -0.02, -0.22, -0.45, -0.18, 0.74],
    [0.02, 0.44, -0.10, 0.12, 0.14, 0.08, 0.84],
  ];
  for (const [lx, ly, lz, rx, ry, rz, len] of logSpecs) {
    const log = new T.Mesh(new T.CylinderGeometry(0.075, 0.085, len, 10), sootMat);
    log.position.set(lx, ly, lz);
    log.rotation.set(rx, ry, Math.PI / 2 + rz);
    group.add(log);
  }

  // GLSL 动态摇曳写实壁炉火焰（交叉双曲面，任何角度都立体饱满！）
  const fireUniforms = { uTime: { value: 0 } };
  const fireMat = new T.ShaderMaterial({
    uniforms: fireUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float sway = sin(uTime * 6.8 + p.y * 5.2 + p.x * 4.0) * 0.08 * uv.y;
        float sway2 = cos(uTime * 11.2 - p.y * 7.5) * 0.04 * uv.y;
        p.x += sway + sway2;
        p.z += sin(uTime * 8.4 + p.y * 6.0) * 0.05 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n2(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      void main() {
        vec2 uv = vUv;
        float n = n2(vec2(uv.x * 4.5, uv.y * 3.8 - uTime * 3.2)) * 0.65
                + n2(vec2(uv.x * 9.5 + 1.4, uv.y * 7.2 - uTime * 5.6)) * 0.35;
        float xDist = abs(uv.x - 0.5) * 2.0;
        float shape = (1.0 - uv.y * 0.92) - xDist * (0.85 + uv.y * 0.72) + (n - 0.45) * 0.52;
        float mask = smoothstep(0.05, 0.36, shape) * smoothstep(0.0, 0.14, uv.y) * smoothstep(1.0, 0.65, uv.y);
        vec3 outerCol = vec3(1.0, 0.32, 0.04);
        vec3 midCol = vec3(1.0, 0.68, 0.16);
        vec3 coreCol = vec3(1.0, 0.96, 0.76);
        vec3 col = mix(outerCol, midCol, smoothstep(0.15, 0.58, shape));
        col = mix(col, coreCol, smoothstep(0.55, 0.88, shape) * (1.0 - uv.y * 0.65));
        gl_FragColor = vec4(col, mask * 0.94);
      }
    `,
  });
  const firePlaneGeo = new T.PlaneGeometry(1.18, 1.08, 12, 16);
  firePlaneGeo.translate(0, 0.52, 0);
  for (const ang of [-0.28, 0.24, 0.0]) {
    const fMesh = new T.Mesh(firePlaneGeo, fireMat);
    fMesh.position.set(ang * 0.35, 0.24, -0.06 + Math.abs(ang) * 0.1);
    fMesh.rotation.y = ang * 1.1;
    group.add(fMesh);
  }

  // 上升火星微粒
  const sparkCount = 26;
  const sparkGeo = new T.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkMeta = Array.from({ length: sparkCount }, (_, i) => ({
    x: ((i * 73) % 100 / 100 - 0.5) * 0.76,
    z: ((i * 37) % 100 / 100 - 0.5) * 0.24 - 0.04,
    ph: i / sparkCount,
    sp: 0.45 + (i % 5) * 0.12,
  }));
  sparkGeo.setAttribute('position', new T.BufferAttribute(sparkPos, 3));
  const sparkPts = new T.Points(sparkGeo, new T.PointsMaterial({
    size: 0.042,
    color: 0xffb84d,
    transparent: true,
    opacity: 0.85,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }));
  group.add(sparkPts);

  // 实时闪烁的壁炉暖橙主火光（将温暖光影洒向地板、地毯和真皮沙发！）
  const fireLight = new T.PointLight(0xff7f2a, 4.2, 11.5, 1.65);
  fireLight.position.set(0, 0.85, 0.85);
  group.add(fireLight);

  // 壁炉台面圣诞装饰：3D 落雪松枝花环 + 5 支高低融蜡粗柱烛 + 2 支黄铜烛台
  const mantelGarland = buildEvergreenGarlandAlongCurve(T, [
    new T.Vector3(-1.42, 2.26, 0.28),
    new T.Vector3(-0.68, 2.28, 0.36),
    new T.Vector3(0.0, 2.25, 0.38),
    new T.Vector3(0.68, 2.28, 0.36),
    new T.Vector3(1.42, 2.26, 0.28),
  ], { segments: 24, sprigsPerSeg: 5, radius: 0.17, snowRatio: 0.3, lightEvery: 2, seed: 3001 });
  group.add(mantelGarland);

  const waxMat = new T.MeshStandardMaterial({ color: 0xf4ead4, roughness: 0.52, emissive: 0x5c2e0a, emissiveIntensity: 0.25 });
  const candleFlames = [];
  const candleSpecs = [
    [-0.95, 0.32, 0.068, 0.12],
    [-0.18, 0.42, 0.072, 0.16],
    [0.02, 0.30, 0.062, 0.26],
    [0.24, 0.24, 0.058, 0.18],
    [0.98, 0.36, 0.064, 0.12],
  ];
  for (const [cx, ch, cr, cz] of candleSpecs) {
    const cMesh = new T.Mesh(new T.CylinderGeometry(cr * 0.94, cr, ch, 16), waxMat);
    cMesh.position.set(cx, 2.22 + ch * 0.5, cz);
    cMesh.castShadow = true;
    group.add(cMesh);
    const fl = new T.Mesh(
      new T.ConeGeometry(0.022, 0.085, 10),
      new T.MeshBasicMaterial({ color: 0xffd275 })
    );
    fl.position.set(cx, 2.22 + ch + 0.045, cz);
    group.add(fl);
    candleFlames.push(fl);
  }
  // 两侧高挑黄铜细烛台
  for (const sx of [-1.22, 1.22]) {
    const holder = new T.Mesh(new T.CylinderGeometry(0.022, 0.075, 0.34, 14), mats.brass);
    holder.position.set(sx, 2.39, 0.12);
    group.add(holder);
    const taper = new T.Mesh(new T.CylinderGeometry(0.018, 0.02, 0.28, 10), waxMat);
    taper.position.set(sx, 2.68, 0.12);
    group.add(taper);
    const fl = new T.Mesh(new T.ConeGeometry(0.018, 0.07, 8), new T.MeshBasicMaterial({ color: 0xffe094 }));
    fl.position.set(sx, 2.86, 0.12);
    group.add(fl);
    candleFlames.push(fl);
  }

  // 3 只 3D 雕塑针织圣诞袜（立体袜身 + 脚后跟/脚尖 + 蓬松白绒袜口 + 黄铜挂钩）
  const cuffMat = new T.MeshStandardMaterial({ color: 0xf1e8d9, roughness: 0.94 });
  const sockXs = [-0.62, 0.0, 0.62];
  for (let i = 0; i < 3; i++) {
    const pbr = createKnitStockingPBR(T, i);
    const sockMat = new T.MeshStandardMaterial({
      map: pbr.map,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.022,
      roughness: 0.92,
    });
    const sockGroup = new T.Group();
    sockGroup.position.set(sockXs[i], 2.04, 0.56);
    sockGroup.rotation.z = (i - 1) * 0.04;
    group.add(sockGroup);

    // 黄铜挂钩
    const hook = new T.Mesh(new T.BoxGeometry(0.06, 0.08, 0.04), mats.brass);
    hook.position.set(0, 0.04, -0.02);
    sockGroup.add(hook);

    // 蓬松白绒翻毛袜口
    const cuff = new T.Mesh(new T.CylinderGeometry(0.115, 0.122, 0.16, 16), cuffMat);
    cuff.scale.set(1.0, 1.0, 0.62);
    cuff.position.set(0, -0.08, 0);
    cuff.castShadow = true;
    sockGroup.add(cuff);

    // 截面放样 3D 立体圣诞袜（从袜筒自然弯曲至饱满脚尖）
    const sockNodes = [
      [0, -0.14, 0, 0.105, 0.065],
      [0.01, -0.36, 0, 0.102, 0.064],
      [0.04, -0.56, 0, 0.108, 0.068],
      [0.14, -0.68, 0, 0.104, 0.068],
      [0.28, -0.73, 0, 0.088, 0.060],
      [0.36, -0.73, 0, 0.022, 0.018],
    ];
    const sockBody = buildSculptedTube(T, sockNodes, sockMat, 20, 14, 0.035);
    sockGroup.add(sockBody);
  }

  // 壁炉左前方编织柴火圆篮（装满劈柴原木）
  const basketGroup = new T.Group();
  basketGroup.position.set(-1.72, 0, 0.96);
  group.add(basketGroup);
  addContactShadow(T, basketGroup, contactTex, 0, 0, 1.25, 1.25, 0.72, 0.005);

  const basketPBR = createRattanPBR(T);
  const basketMat = new T.MeshStandardMaterial({
    color: 0x8f6642,
    map: basketPBR.map,
    bumpMap: basketPBR.bumpMap,
    bumpScale: 0.035,
    roughness: 0.88,
    side: T.DoubleSide,
  });
  const basketShell = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 0.52, 22, 1, true), basketMat);
  basketShell.position.y = 0.26;
  basketShell.castShadow = true;
  basketGroup.add(basketShell);
  const basketRim = new T.Mesh(new T.TorusGeometry(0.42, 0.028, 10, 24), basketMat);
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.52;
  basketGroup.add(basketRim);

  const barkMat = new T.MeshStandardMaterial({ color: 0x4b311e, roughness: 0.92 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fw = new T.Mesh(new T.CylinderGeometry(0.062, 0.072, 0.62, 9), barkMat);
    fw.position.set(Math.cos(a) * 0.16, 0.36, Math.sin(a) * 0.16);
    fw.rotation.set(Math.sin(a) * 0.28, a, Math.cos(a) * 0.26);
    fw.castShadow = true;
    basketGroup.add(fw);
  }

  // 壁炉上方烟道墙面 3D 圣诞花环 + 复古黄铜暖光壁灯
  const leftWreath = buildChristmasWreath(T, 0.56, false, 6011);
  leftWreath.position.set(-0.22, 3.85, 0.32);
  group.add(leftWreath);

  const sconceGroup = new T.Group();
  sconceGroup.position.set(0.88, 3.42, 0.32);
  group.add(sconceGroup);
  const sPlate = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.04, 16), mats.brass);
  sPlate.rotation.x = Math.PI / 2;
  sconceGroup.add(sPlate);
  const sArm = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3([
      new T.Vector3(0, 0, 0.02),
      new T.Vector3(0, -0.06, 0.22),
      new T.Vector3(0, 0.08, 0.26),
    ]), 12, 0.016, 8, false),
    mats.brass
  );
  sconceGroup.add(sArm);
  const sShade = new T.Mesh(
    new T.CylinderGeometry(0.10, 0.18, 0.24, 20, 1, true),
    new T.MeshStandardMaterial({
      color: 0xfff3d8,
      emissive: 0xffb352,
      emissiveIntensity: 1.45,
      roughness: 0.36,
      side: T.DoubleSide,
    })
  );
  sShade.position.set(0, 0.20, 0.26);
  sconceGroup.add(sShade);

  const sconceLight = new T.PointLight(0xffb45c, 1.65, 6.8, 1.8);
  sconceLight.position.set(0.88, 3.55, 0.65);
  group.add(sconceLight);

  return {
    bulbs: [...(mantelGarland.userData.bulbs || []), ...(leftWreath.userData.bulbs || [])],
    fireLight,
    sconceLight,
    update(t, daylight) {
      fireUniforms.uTime.value = t;
      const fl = 1 + Math.sin(t * 9.3) * 0.10 + Math.sin(t * 18.7) * 0.06 + Math.cos(t * 27.1) * 0.03;
      fireLight.intensity = (4.3 - daylight * 1.4) * fl;
      sconceLight.intensity = 1.65 - daylight * 0.75;

      // 火星微粒上升飘散
      const sp = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i++) {
        const m = sparkMeta[i];
        const u = (m.ph + t * m.sp) % 1;
        sp[i * 3] = m.x + Math.sin(t * 3.5 + i) * 0.09 * u;
        sp[i * 3 + 1] = 0.28 + u * 1.05;
        sp[i * 3 + 2] = m.z + Math.cos(t * 2.8 + i) * 0.06 * u;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      for (let i = 0; i < candleFlames.length; i++) {
        const cf = 1 + Math.sin(t * 8.5 + i * 2.3) * 0.14;
        candleFlames[i].scale.set(1, cf, 1);
      }
    },
  };
}

// ==================== 2. 左侧复古拉扣焦糖真皮单人扶手椅 + 北欧厚羊毛地毯 ====================
export function buildLeatherArmchairArea(T, parent, mats, contactTex) {
  const area = new T.Group();
  parent.add(area);

  // 复古米白褐红北欧几何厚羊毛地毯（壁炉前与沙发脚下）
  const rugPBR = createNordicRugPBR(T);
  addContactShadow(T, area, contactTex, -4.65, 1.35, 3.6, 4.4, 0.48, 0.003);
  const rug = new T.Mesh(
    new T.BoxGeometry(2.85, 0.024, 3.85),
    new T.MeshStandardMaterial({
      map: rugPBR.map,
      bumpMap: rugPBR.bumpMap,
      bumpScale: 0.025,
      roughness: 0.94,
    })
  );
  rug.position.set(-4.65, 0.013, 1.35);
  rug.rotation.y = 0.08;
  rug.receiveShadow = true;
  area.add(rug);

  // 雕塑感复古拉扣焦糖真皮扶手椅（完全替代原先显假的方块床！）
  const chair = new T.Group();
  chair.position.set(-4.15, 0, -1.25);
  chair.rotation.y = 0.44;
  area.add(chair);
  addContactShadow(T, chair, contactTex, 0, 0, 2.35, 2.25, 0.78, 0.005);

  const leatherPBR = createLeatherPBR(T);
  const leatherMat = new T.MeshStandardMaterial({
    map: leatherPBR.map,
    bumpMap: leatherPBR.bumpMap,
    bumpScale: 0.018,
    roughness: 0.44,
    metalness: 0.06,
  });
  const buttonMat = new T.MeshStandardMaterial({ color: 0x3b1c0e, roughness: 0.36, metalness: 0.12 });

  // 四条车床深胡桃木弯腿 + 黄铜脚轮
  for (const sx of [-0.58, 0.58]) {
    for (const sz of [-0.52, 0.52]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.055, 0.032, 0.34, 12), mats.walnutDark);
      leg.position.set(sx, 0.17, sz);
      leg.castShadow = true;
      chair.add(leg);
      const caster = new T.Mesh(new T.CylinderGeometry(0.034, 0.030, 0.06, 10), mats.brass);
      caster.position.set(sx, 0.03, sz);
      chair.add(caster);
    }
  }

  // 圆润底框与厚实鼓包真皮坐垫
  const baseBox = new T.Mesh(createBeveledBoxGeometry(T, 1.44, 0.30, 1.32, 0.12, 0.04), leatherMat);
  baseBox.position.y = 0.30;
  baseBox.castShadow = true;
  baseBox.receiveShadow = true;
  chair.add(baseBox);

  const seatGeo = createBeveledBoxGeometry(T, 1.12, 0.28, 1.16, 0.16, 0.075);
  // 坐垫中央微微蓬松鼓起
  const sp = seatGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
    if (y > 0.14) {
      const r2 = (x * x) / 0.38 + (z * z) / 0.42;
      sp.setY(i, y + Math.max(0, 1 - r2) * 0.07);
    }
  }
  seatGeo.computeVertexNormals();
  const seatCushion = new T.Mesh(seatGeo, leatherMat);
  seatCushion.position.set(0, 0.54, 0.08);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  chair.add(seatCushion);

  // 优雅微微后倾的高翼背拉扣真皮靠背
  const backGeo = createBeveledBoxGeometry(T, 1.42, 1.24, 0.32, 0.18, 0.07);
  const bp = backGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    // 两侧耳翼微向前包拢 + 正面饱满菱形拉扣起伏
    const wing = Math.pow(Math.abs(x) / 0.72, 2.2) * 0.16;
    const tuft = z > 0.04 ? (Math.cos(x * 7.2) * Math.cos((y - 0.62) * 7.2) * 0.028) : 0;
    bp.setZ(i, z + wing + tuft);
  }
  backGeo.computeVertexNormals();
  const backrest = new T.Mesh(backGeo, leatherMat);
  backrest.position.set(0, 0.62, -0.52);
  backrest.rotation.x = -0.14;
  backrest.castShadow = true;
  backrest.receiveShadow = true;
  chair.add(backrest);

  // 靠背正面 9 颗立体深棕真皮拉扣纽扣
  for (let r = 0; r < 3; r++) {
    const cols = r === 1 ? [-0.36, 0, 0.36] : [-0.26, 0.26];
    for (const bx of cols) {
      const btn = new T.Mesh(new T.SphereGeometry(0.028, 10, 8), buttonMat);
      btn.scale.set(1, 1, 0.45);
      btn.position.set(bx, 0.96 + r * 0.28, -0.35 + (r * 0.04));
      chair.add(btn);
    }
  }

  // 左右圆润卷边真皮扶手（经典 Chesterfield 卷轴造型）
  for (const sgn of [-1, 1]) {
    const armSide = new T.Mesh(createBeveledBoxGeometry(T, 0.28, 0.62, 1.24, 0.09, 0.04), leatherMat);
    armSide.position.set(sgn * 0.66, 0.44, 0.02);
    armSide.castShadow = true;
    chair.add(armSide);

    const armRoll = new T.Mesh(new T.CylinderGeometry(0.155, 0.145, 1.28, 18), leatherMat);
    armRoll.rotation.x = Math.PI / 2;
    armRoll.position.set(sgn * 0.70, 1.05, 0.04);
    armRoll.castShadow = true;
    armRoll.receiveShadow = true;
    chair.add(armRoll);
  }

  // 披搭在右侧扶手上的 3D 褶皱格纹羊毛毯
  const plaidCanvas = document.createElement('canvas');
  plaidCanvas.width = 256; plaidCanvas.height = 256;
  const pc = plaidCanvas.getContext('2d');
  pc.fillStyle = '#5e3927'; pc.fillRect(0, 0, 256, 256);
  pc.fillStyle = 'rgba(28, 18, 12, 0.55)';
  for (let i = 0; i < 256; i += 48) { pc.fillRect(i, 0, 16, 256); pc.fillRect(0, i, 256, 16); }
  pc.strokeStyle = '#d4b589'; pc.lineWidth = 3;
  for (let i = 24; i < 256; i += 48) {
    pc.beginPath(); pc.moveTo(i, 0); pc.lineTo(i, 256); pc.stroke();
    pc.beginPath(); pc.moveTo(0, i); pc.lineTo(256, i); pc.stroke();
  }
  const plaidTex = new T.CanvasTexture(plaidCanvas);
  plaidTex.colorSpace = T.SRGBColorSpace;
  const blanketCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.45, 0.86, 0.22),
    new T.Vector3(0.68, 1.22, 0.24),
    new T.Vector3(0.86, 1.06, 0.26),
    new T.Vector3(0.90, 0.66, 0.28),
    new T.Vector3(0.88, 0.34, 0.26),
  ]);
  const blanketMesh = buildSculptedTube(T, [
    [0.44, 0.86, 0.18, 0.032, 0.26],
    [0.68, 1.22, 0.20, 0.036, 0.29],
    [0.86, 1.05, 0.22, 0.038, 0.31],
    [0.90, 0.66, 0.24, 0.035, 0.32],
    [0.87, 0.32, 0.24, 0.032, 0.30],
  ], new T.MeshStandardMaterial({ map: plaidTex, roughness: 0.94 }), 20, 14, 0.08);
  chair.add(blanketMesh);
  void blanketCurve;
}

// ==================== 3. 右侧复古胡桃木藤编餐边柜、落地灯、胡桃夹子、黑胶机与右墙大花环 ====================
export function buildSideboardArea(T, parent, mats, contactTex) {
  const area = new T.Group();
  parent.add(area);

  // 高挑复古黄铜磨砂落地灯（窗右下方与边柜之间）
  const floorLamp = new T.Group();
  floorLamp.position.set(4.52, 0, -3.55);
  area.add(floorLamp);
  addContactShadow(T, floorLamp, contactTex, 0, 0, 1.0, 1.0, 0.66, 0.005);

  const flBase = new T.Mesh(new T.CylinderGeometry(0.18, 0.24, 0.08, 22), mats.brass);
  flBase.position.y = 0.04;
  floorLamp.add(flBase);
  const flPole = new T.Mesh(new T.CylinderGeometry(0.022, 0.028, 3.22, 14), mats.brass);
  flPole.position.y = 1.65;
  flPole.castShadow = true;
  floorLamp.add(flPole);
  const flShadeProf = [
    new T.Vector2(0.07, 3.18), new T.Vector2(0.24, 3.32),
    new T.Vector2(0.36, 3.58), new T.Vector2(0.38, 3.66),
  ];
  const flShade = new T.Mesh(
    new T.LatheGeometry(flShadeProf, 28),
    new T.MeshStandardMaterial({
      color: 0xfff5e0,
      emissive: 0xffbc62,
      emissiveIntensity: 1.55,
      roughness: 0.32,
      side: T.DoubleSide,
    })
  );
  floorLamp.add(flShade);
  const floorLampLight = new T.PointLight(0xffbd6b, 1.95, 7.6, 1.75);
  floorLampLight.position.set(4.52, 3.62, -3.35);
  area.add(floorLampLight);

  // 复古胡桃木藤编餐边柜（彻底替代原先显假的平直方桌！）
  const sb = new T.Group();
  sb.position.set(6.25, 0, 0.25);
  sb.rotation.y = -Math.PI / 2 + 0.22;
  area.add(sb);
  addContactShadow(T, sb, contactTex, 0, 0, 4.2, 1.95, 0.78, 0.005);

  const rattanPBR = createRattanPBR(T);
  const rattanMat = new T.MeshStandardMaterial({
    map: rattanPBR.map,
    bumpMap: rattanPBR.bumpMap,
    bumpScale: 0.032,
    roughness: 0.84,
  });

  // 4 条优雅外八斜锥实木柜脚 + 黄铜脚套
  for (const sx of [-1.42, 1.42]) {
    for (const sz of [-0.46, 0.46]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.052, 0.028, 0.46, 12), mats.walnutDark);
      leg.position.set(sx, 0.23, sz);
      leg.rotation.z = sx > 0 ? 0.08 : -0.08;
      leg.castShadow = true;
      sb.add(leg);
      const foot = new T.Mesh(new T.CylinderGeometry(0.034, 0.028, 0.09, 10), mats.brass);
      foot.position.set(sx + (sx > 0 ? 0.015 : -0.015), 0.045, sz);
      sb.add(foot);
    }
  }

  // 边柜主体倒角箱体 + 宽薄顶板
  const cabinetBody = new T.Mesh(createBeveledBoxGeometry(T, 3.32, 1.18, 1.16, 0.03, 0.016), mats.walnutDark);
  cabinetBody.position.y = 0.44;
  cabinetBody.castShadow = true;
  cabinetBody.receiveShadow = true;
  sb.add(cabinetBody);

  const cabinetTop = new T.Mesh(createBeveledBoxGeometry(T, 3.44, 0.08, 1.24, 0.03, 0.014), mats.walnutTrim);
  cabinetTop.position.y = 1.60;
  cabinetTop.castShadow = true;
  cabinetTop.receiveShadow = true;
  sb.add(cabinetTop);

  // 左右两扇带胡桃木外框与真实藤编凹凸面的柜门
  for (const sx of [-1.05, 1.05]) {
    const doorFrame = new T.Mesh(createBeveledBoxGeometry(T, 0.98, 1.02, 0.05, 0.02, 0.008), mats.walnutTrim);
    doorFrame.position.set(sx, 0.52, 0.57);
    sb.add(doorFrame);
    const doorRattan = new T.Mesh(new T.BoxGeometry(0.82, 0.86, 0.032), rattanMat);
    doorRattan.position.set(sx, 1.03, 0.595);
    sb.add(doorRattan);
    const knob = new T.Mesh(new T.SphereGeometry(0.028, 10, 10), mats.brass);
    knob.position.set(sx + (sx < 0 ? 0.38 : -0.38), 1.03, 0.625);
    sb.add(knob);
  }
  // 中央三层抽屉与黄铜圆拉手
  for (let i = 0; i < 3; i++) {
    const dr = new T.Mesh(createBeveledBoxGeometry(T, 1.02, 0.30, 0.05, 0.015, 0.007), mats.walnutTrim);
    dr.position.set(0, 0.54 + i * 0.35, 0.57);
    sb.add(dr);
    const knob = new T.Mesh(new T.SphereGeometry(0.028, 10, 10), mats.brass);
    knob.position.set(0, 0.69 + i * 0.35, 0.62);
    sb.add(knob);
  }

  // 边柜台面摆件 1：复古球形玻璃底座 + 暖白布艺锥形台灯
  const tableLamp = new T.Group();
  tableLamp.position.set(-1.12, 1.68, -0.08);
  sb.add(tableLamp);
  const tlBase = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.05, 18), mats.brass);
  tlBase.position.y = 0.025;
  tableLamp.add(tlBase);
  const tlOrb = new T.Mesh(
    new T.SphereGeometry(0.145, 22, 18),
    new T.MeshPhysicalMaterial({ color: 0xffefda, roughness: 0.08, metalness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.72 })
  );
  tlOrb.position.y = 0.20;
  tableLamp.add(tlOrb);
  const tlShade = new T.Mesh(
    new T.CylinderGeometry(0.18, 0.31, 0.34, 24, 1, true),
    new T.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: 0xffae4d,
      emissiveIntensity: 1.5,
      roughness: 0.55,
      side: T.DoubleSide,
    })
  );
  tlShade.position.y = 0.52;
  tableLamp.add(tlShade);
  const deskLampLight = new T.PointLight(0xffb562, 1.85, 7.2, 1.8);
  deskLampLight.position.set(-1.12, 2.22, 0.18);
  sb.add(deskLampLight);

  // 边柜台面摆件 2：掀盖黑胶唱片机
  const vinyl = new T.Group();
  vinyl.position.set(-0.20, 1.68, -0.02);
  sb.add(vinyl);
  const vBox = new T.Mesh(createBeveledBoxGeometry(T, 0.92, 0.16, 0.76, 0.02, 0.01), mats.walnutDark);
  vBox.castShadow = true;
  vinyl.add(vBox);
  const vLid = new T.Mesh(createBeveledBoxGeometry(T, 0.92, 0.035, 0.74, 0.02, 0.008), mats.walnutTrim);
  vLid.position.set(0, 0.16, -0.36);
  vLid.rotation.x = -0.95;
  vLid.geometry.translate(0, 0, 0.36);
  vinyl.add(vLid);
  const discGroup = new T.Group();
  discGroup.position.set(-0.08, 0.175, 0.02);
  vinyl.add(discGroup);
  const disc = new T.Mesh(
    new T.CylinderGeometry(0.30, 0.30, 0.012, 32),
    new T.MeshStandardMaterial({ color: 0x111216, roughness: 0.16, metalness: 0.34 })
  );
  discGroup.add(disc);
  discGroup.add(new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.015, 20), new T.MeshStandardMaterial({ color: 0xa2252a, roughness: 0.5 })));
  const toneArm = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3([
      new T.Vector3(0.32, 0.20, -0.22),
      new T.Vector3(0.28, 0.20, 0.02),
      new T.Vector3(0.16, 0.19, 0.18),
    ]), 14, 0.009, 8, false),
    mats.brass
  );
  vinyl.add(toneArm);

  // 边柜台面摆件 3：热可可陶瓷杯（带肉桂棒与上升热气）+ 白瓷碟姜饼曲奇
  const cocoaGroup = new T.Group();
  cocoaGroup.position.set(0.58, 1.68, 0.10);
  sb.add(cocoaGroup);
  const ceramicMat = new T.MeshStandardMaterial({ color: 0xefe7da, roughness: 0.22 });
  const mug = new T.Mesh(new T.CylinderGeometry(0.095, 0.085, 0.19, 20), ceramicMat);
  mug.position.y = 0.095;
  mug.castShadow = true;
  cocoaGroup.add(mug);
  const mugHandle = new T.Mesh(new T.TorusGeometry(0.058, 0.013, 8, 16, Math.PI * 1.15), ceramicMat);
  mugHandle.position.set(0.092, 0.10, 0);
  mugHandle.rotation.z = -Math.PI * 0.56;
  cocoaGroup.add(mugHandle);
  // 两根肉桂棒斜插在热可可里
  const cinnMat = new T.MeshStandardMaterial({ color: 0x6b3a1d, roughness: 0.82 });
  for (const sgn of [-1, 1]) {
    const stick = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.16, 8), cinnMat);
    stick.position.set(sgn * 0.022, 0.18, 0);
    stick.rotation.z = sgn * 0.28;
    cocoaGroup.add(stick);
  }
  // 姜饼曲奇瓷盘
  const plate = new T.Mesh(new T.CylinderGeometry(0.19, 0.14, 0.026, 22), ceramicMat);
  plate.position.set(-0.20, 0.013, 0.24);
  cocoaGroup.add(plate);
  const cookieMat = new T.MeshStandardMaterial({ color: 0x9c5e2c, roughness: 0.78 });
  for (let i = 0; i < 4; i++) {
    const ck = new T.Mesh(new T.CylinderGeometry(0.052, 0.054, 0.018, 12), cookieMat);
    ck.position.set(-0.25 + (i % 2) * 0.09, 0.034 + Math.floor(i / 2) * 0.016, 0.20 + Math.floor(i / 2) * 0.07);
    cocoaGroup.add(ck);
  }

  // 热气微粒
  const steamCount = 16;
  const steamGeo = new T.BufferGeometry();
  const steamPos = new Float32Array(steamCount * 3);
  steamGeo.setAttribute('position', new T.BufferAttribute(steamPos, 3));
  const scv = document.createElement('canvas'); scv.width = 64; scv.height = 64;
  const sctx = scv.getContext('2d');
  const sg = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  sg.addColorStop(0, 'rgba(255,248,236,0.45)'); sg.addColorStop(1, 'rgba(255,248,236,0)');
  sctx.fillStyle = sg; sctx.fillRect(0, 0, 64, 64);
  const steamPts = new T.Points(steamGeo, new T.PointsMaterial({
    size: 0.24, map: new T.CanvasTexture(scv), transparent: true, opacity: 0.55, depthWrite: false,
  }));
  cocoaGroup.add(steamPts);

  // 边柜台面摆件 4：3D 写实木质胡桃夹子士兵（红金军装 + 黑高礼帽 + 立体白胡须）
  const nut = new T.Group();
  nut.position.set(1.18, 1.68, 0.16);
  nut.rotation.y = -0.35;
  sb.add(nut);
  const nutRed = new T.MeshStandardMaterial({ color: 0x9c1c24, roughness: 0.34, metalness: 0.08 });
  const nutGreen = new T.MeshStandardMaterial({ color: 0x19472c, roughness: 0.36 });
  const nutBlack = new T.MeshStandardMaterial({ color: 0x18171a, roughness: 0.28, metalness: 0.18 });
  const nutSkin = new T.MeshStandardMaterial({ color: 0xe6b896, roughness: 0.55 });
  const nutWhite = new T.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.78 });

  nut.add(new T.Mesh(new T.CylinderGeometry(0.11, 0.125, 0.045, 20), nutRed).translateY(0.022));
  for (const sx of [-0.036, 0.036]) {
    const boot = new T.Mesh(new T.CylinderGeometry(0.028, 0.030, 0.22, 12), nutBlack);
    boot.position.set(sx, 0.15, 0);
    nut.add(boot);
    const leg = new T.Mesh(new T.CylinderGeometry(0.026, 0.026, 0.14, 12), nutGreen);
    leg.position.set(sx, 0.31, 0);
    nut.add(leg);
  }
  const torso = new T.Mesh(new T.CylinderGeometry(0.072, 0.068, 0.26, 16), nutRed);
  torso.position.y = 0.49;
  torso.castShadow = true;
  nut.add(torso);
  const belt = new T.Mesh(new T.CylinderGeometry(0.074, 0.074, 0.038, 16), nutBlack);
  belt.position.y = 0.40;
  nut.add(belt);
  for (let b = 0; b < 3; b++) {
    const goldBar = new T.Mesh(new T.BoxGeometry(0.088, 0.012, 0.014), mats.brass);
    goldBar.position.set(0, 0.46 + b * 0.046, 0.068);
    nut.add(goldBar);
  }
  for (const sx of [-0.095, 0.095]) {
    const arm = new T.Mesh(new T.CylinderGeometry(0.022, 0.020, 0.24, 10), nutRed);
    arm.position.set(sx, 0.47, 0);
    nut.add(arm);
    const ep = new T.Mesh(new T.SphereGeometry(0.032, 10, 8), mats.brass);
    ep.position.set(sx, 0.59, 0);
    nut.add(ep);
  }
  const head = new T.Mesh(new T.CylinderGeometry(0.062, 0.062, 0.15, 16), nutSkin);
  head.position.y = 0.69;
  nut.add(head);
  const beard = new T.Mesh(new T.ConeGeometry(0.052, 0.11, 10), nutWhite);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.61, 0.052);
  nut.add(beard);
  const hat = new T.Mesh(new T.CylinderGeometry(0.078, 0.065, 0.19, 16), nutBlack);
  hat.position.y = 0.85;
  nut.add(hat);
  const hatBand = new T.Mesh(new T.CylinderGeometry(0.070, 0.070, 0.026, 16), mats.brass);
  hatBand.position.y = 0.77;
  nut.add(hatBand);

  // 右侧木墙大号 3D 落雪圣诞花环（带顶部酒红大丝绒蝴蝶结，位于木牌正下方）
  const rightWreath = buildChristmasWreath(T, 0.72, true, 7821);
  rightWreath.position.set(7.45, 3.85, -1.65);
  rightWreath.rotation.y = -Math.PI / 2 + 0.18;
  area.add(rightWreath);

  return {
    bulbs: rightWreath.userData.bulbs || [],
    floorLampLight,
    deskLampLight,
    update(t, daylight) {
      discGroup.rotation.y = -t * 1.45;
      floorLampLight.intensity = 1.95 - daylight * 0.8;
      deskLampLight.intensity = 1.85 - daylight * 0.75;
      const sp = steamGeo.attributes.position.array;
      for (let i = 0; i < steamCount; i++) {
        const ph = ((i / steamCount) + t * 0.21) % 1;
        sp[i * 3] = Math.sin(ph * 5 + i) * 0.045 * ph;
        sp[i * 3 + 1] = 0.21 + ph * 0.55;
        sp[i * 3 + 2] = Math.cos(ph * 4.2 + i) * 0.035 * ph;
      }
      steamGeo.attributes.position.needsUpdate = true;
    },
  };
}

// ==================== 4. 地面散落的写实 3D 复古圣诞玩具 & 立体烫金圣诞贺卡/火漆信封 ====================
// 全部精准避开 4 个掉落礼盒落点 (-2.42,2.38), (-0.94,3.06), (1.04,2.96), (2.46,2.28)
export function buildScatteredToysAndCards(T, parent, mats, contactTex) {
  const g = new T.Group();
  g.name = 'Scattered 3D Christmas Toys & Greeting Cards';
  parent.add(g);

  const redPaint = new T.MeshStandardMaterial({ color: 0x9b1c24, roughness: 0.34, metalness: 0.12 });
  const greenPaint = new T.MeshStandardMaterial({ color: 0x1b4b32, roughness: 0.36, metalness: 0.10 });
  const creamPaint = new T.MeshStandardMaterial({ color: 0xede2cf, roughness: 0.42 });
  const darkMetal = new T.MeshStandardMaterial({ color: 0x202227, roughness: 0.35, metalness: 0.78 });

  // ---------- 玩具 1：复古 3D 木质蒸汽小火车（左前地毯旁偏前错落放置） ----------
  const train = new T.Group();
  train.position.set(-3.35, 0, 3.12);
  train.rotation.y = 0.68;
  g.add(train);
  addContactShadow(T, train, contactTex, 0.08, 0, 1.45, 0.72, 0.68, 0.005);

  // 火车头底盘与深绿锅炉
  const chassis = new T.Mesh(createBeveledBoxGeometry(T, 0.62, 0.06, 0.28, 0.015, 0.008), redPaint);
  chassis.position.set(-0.22, 0.08, 0);
  chassis.castShadow = true;
  train.add(chassis);
  const boiler = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.40, 20), greenPaint);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(-0.14, 0.24, 0);
  boiler.castShadow = true;
  train.add(boiler);
  const boilerFront = new T.Mesh(new T.CylinderGeometry(0.118, 0.118, 0.03, 20), mats.brass);
  boilerFront.rotation.z = Math.PI / 2;
  boilerFront.position.set(0.06, 0.24, 0);
  train.add(boilerFront);
  // 蒸汽烟囱与黄铜汽笛
  const chimney = new T.Mesh(new T.CylinderGeometry(0.048, 0.032, 0.18, 14), darkMetal);
  chimney.position.set(-0.02, 0.41, 0);
  train.add(chimney);
  const dome = new T.Mesh(new T.SphereGeometry(0.052, 14, 10), mats.brass);
  dome.position.set(-0.20, 0.36, 0);
  train.add(dome);
  // 驾驶室
  const cab = new T.Mesh(createBeveledBoxGeometry(T, 0.24, 0.34, 0.28, 0.015, 0.008), redPaint);
  cab.position.set(-0.40, 0.13, 0);
  cab.castShadow = true;
  train.add(cab);
  const cabRoof = new T.Mesh(createBeveledBoxGeometry(T, 0.30, 0.036, 0.33, 0.015, 0.008), mats.walnutDark);
  cabRoof.position.set(-0.40, 0.46, 0);
  train.add(cabRoof);
  // 红色金属大车轮与小车轮
  for (const [wx, wr] of [[-0.42, 0.095], [-0.18, 0.085], [0.02, 0.068]]) {
    for (const wz of [-0.155, 0.155]) {
      const wheel = new T.Mesh(new T.CylinderGeometry(wr, wr, 0.032, 16), redPaint);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, wr, wz);
      train.add(wheel);
      const hub = new T.Mesh(new T.CylinderGeometry(wr * 0.42, wr * 0.42, 0.038, 12), mats.brass);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, wr, wz);
      train.add(hub);
    }
  }
  // 挂钩相连的胡桃木小货车厢（满载 2 个迷你圣诞小礼盒）
  const coupler = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.16, 8), mats.brass);
  coupler.rotation.z = Math.PI / 2;
  coupler.position.set(-0.58, 0.11, 0);
  train.add(coupler);
  const wagon = new T.Mesh(createBeveledBoxGeometry(T, 0.44, 0.16, 0.26, 0.015, 0.008), mats.walnutTrim);
  wagon.position.set(-0.86, 0.08, 0);
  wagon.castShadow = true;
  train.add(wagon);
  for (const wx of [-0.74, -0.98]) {
    for (const wz of [-0.145, 0.145]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.068, 0.068, 0.028, 14), mats.brass);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.068, wz);
      train.add(w);
    }
  }
  const miniGiftA = new T.Mesh(createBeveledBoxGeometry(T, 0.14, 0.14, 0.14, 0.01, 0.005), redPaint);
  miniGiftA.position.set(-0.79, 0.22, 0.01);
  miniGiftA.rotation.y = 0.24;
  train.add(miniGiftA);
  const miniGiftB = new T.Mesh(createBeveledBoxGeometry(T, 0.12, 0.11, 0.13, 0.01, 0.005), greenPaint);
  miniGiftB.position.set(-0.94, 0.22, -0.02);
  miniGiftB.rotation.y = -0.32;
  train.add(miniGiftB);

  // ---------- 玩具 2：3D 欧式复古木质小摇马（右后偏边柜与落地灯之间，与礼盒拉开纵深） ----------
  const horse = new T.Group();
  horse.position.set(3.85, 0, 1.15);
  horse.rotation.y = -1.05;
  g.add(horse);
  addContactShadow(T, horse, contactTex, 0, 0, 1.05, 0.65, 0.66, 0.005);

  // 两条弧形木质摇板
  for (const rz of [-0.14, 0.14]) {
    const rockerCurve = new T.CatmullRomCurve3([
      new T.Vector3(-0.38, 0.14, rz),
      new T.Vector3(-0.18, 0.03, rz),
      new T.Vector3(0, 0.018, rz),
      new T.Vector3(0.18, 0.03, rz),
      new T.Vector3(0.38, 0.14, rz),
    ]);
    const rocker = new T.Mesh(new T.TubeGeometry(rockerCurve, 18, 0.022, 8, false), mats.walnutDark);
    rocker.castShadow = true;
    horse.add(rocker);
  }
  // 四条斜撑木马腿
  for (const [lx, tilt] of [[-0.17, 0.26], [0.17, -0.26]]) {
    for (const lz of [-0.11, 0.11]) {
      const hLeg = new T.Mesh(new T.CylinderGeometry(0.024, 0.02, 0.34, 10), mats.walnutTrim);
      hLeg.position.set(lx, 0.19, lz);
      hLeg.rotation.z = tilt;
      hLeg.castShadow = true;
      horse.add(hLeg);
    }
  }
  // 雕塑感圆润马身、红鞍座、马颈与马头
  const hBody = new T.Mesh(new T.CapsuleGeometry(0.115, 0.26, 8, 16), mats.walnutTrim);
  hBody.rotation.z = Math.PI / 2;
  hBody.position.set(0, 0.38, 0);
  hBody.castShadow = true;
  horse.add(hBody);
  const saddle = new T.Mesh(new T.CylinderGeometry(0.125, 0.125, 0.16, 14, 1, false, -0.8, 1.6), redPaint);
  saddle.rotation.z = Math.PI / 2;
  saddle.position.set(0, 0.39, 0);
  horse.add(saddle);
  const neck = new T.Mesh(new T.CylinderGeometry(0.058, 0.088, 0.26, 12), mats.walnutTrim);
  neck.position.set(0.19, 0.52, 0);
  neck.rotation.z = -0.45;
  neck.castShadow = true;
  horse.add(neck);
  const hHead = new T.Mesh(new T.CapsuleGeometry(0.056, 0.12, 6, 12), mats.walnutTrim);
  hHead.position.set(0.29, 0.61, 0);
  hHead.rotation.z = 1.02;
  horse.add(hHead);
  const tail = new T.Mesh(new T.ConeGeometry(0.042, 0.20, 8), creamPaint);
  tail.position.set(-0.26, 0.35, 0);
  tail.rotation.z = 0.65;
  horse.add(tail);

  // ---------- 玩具 3：复古红金铜钉圣诞小军鼓 + 交叉木鼓槌（左中前自然散落） ----------
  const drumGroup = new T.Group();
  drumGroup.position.set(-2.05, 0, 2.68);
  drumGroup.rotation.y = 0.42;
  g.add(drumGroup);
  addContactShadow(T, drumGroup, contactTex, 0, 0, 0.66, 0.66, 0.65, 0.005);

  const drumBody = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.22, 24), redPaint);
  drumBody.position.y = 0.11;
  drumBody.castShadow = true;
  drumGroup.add(drumBody);
  for (const dy of [0.015, 0.205]) {
    const rim = new T.Mesh(new T.TorusGeometry(0.194, 0.015, 8, 24), mats.brass);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = dy;
    drumGroup.add(rim);
  }
  const drumHead = new T.Mesh(new T.CylinderGeometry(0.186, 0.186, 0.01, 24), creamPaint);
  drumHead.position.y = 0.22;
  drumGroup.add(drumHead);
  // 鼓身金丝绳斜拉纹
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cord = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.22, 6), mats.brass);
    cord.position.set(Math.cos(a) * 0.192, 0.11, Math.sin(a) * 0.192);
    cord.rotation.z = (i % 2 === 0 ? 0.32 : -0.32);
    drumGroup.add(cord);
  }
  // 交叉放在鼓面上的两根木鼓槌
  for (const sgn of [-1, 1]) {
    const stick = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.34, 8), mats.walnutTrim);
    stick.position.set(sgn * 0.02, 0.242, 0);
    stick.rotation.set(0, sgn * 0.55, Math.PI / 2);
    drumGroup.add(stick);
    const tip = new T.Mesh(new T.SphereGeometry(0.016, 8, 8), creamPaint);
    tip.position.set(sgn * 0.02 + Math.cos(sgn * 0.55) * 0.16, 0.242, -Math.sin(sgn * 0.55) * 0.16);
    drumGroup.add(tip);
  }

  // ---------- 玩具 4：2 根光泽立体红白螺旋拐杖糖 ----------
  const caneCanvas = document.createElement('canvas');
  caneCanvas.width = 128; caneCanvas.height = 128;
  const cc = caneCanvas.getContext('2d');
  cc.fillStyle = '#f8f2e8'; cc.fillRect(0, 0, 128, 128);
  cc.fillStyle = '#b91b24';
  for (let i = -128; i < 256; i += 32) {
    cc.beginPath(); cc.moveTo(i, 0); cc.lineTo(i + 15, 0); cc.lineTo(i + 143, 128); cc.lineTo(i + 128, 128); cc.closePath(); cc.fill();
  }
  const caneTex = new T.CanvasTexture(caneCanvas);
  caneTex.colorSpace = T.SRGBColorSpace;
  caneTex.wrapS = caneTex.wrapT = T.RepeatWrapping;
  caneTex.repeat.set(3, 1);
  const caneMat = new T.MeshStandardMaterial({ map: caneTex, roughness: 0.16, metalness: 0.06 });

  const caneCurve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.32, 0, 0),
    new T.Vector3(0.41, 0, 0.05),
    new T.Vector3(0.42, 0, 0.14),
    new T.Vector3(0.34, 0, 0.17),
  ]);
  const caneGeo = new T.TubeGeometry(caneCurve, 22, 0.024, 10, false);
  for (const [cx, cz, ry] of [[-0.28, 3.64, 0.45], [2.15, 3.42, -2.25]]) {
    const cane = new T.Mesh(caneGeo, caneMat);
    cane.position.set(cx, 0.025, cz);
    cane.rotation.y = ry;
    cane.castShadow = true;
    g.add(cane);
  }

  // ---------- 立体圣诞贺卡（2 张真实人字形半立式对折厚棉纸烫金圣诞卡，非平面贴纸！） ----------
  const cardBackMat = new T.MeshStandardMaterial({ color: 0xf0e6d2, roughness: 0.78 });
  const buildStandingCard = (x, z, rotY, variant) => {
    const cg = new T.Group();
    cg.position.set(x, 0, z);
    cg.rotation.y = rotY;
    g.add(cg);
    addContactShadow(T, cg, contactTex, 0, 0, 0.56, 0.42, 0.58, 0.005);

    const cardW = 0.24, cardH = 0.31, thick = 0.008;
    const frontTex = createGreetingCardTexture(T, variant);
    const frontMat = new T.MeshStandardMaterial({ map: frontTex, roughness: 0.52, metalness: 0.14 });
    const leafGeo = new T.BoxGeometry(cardW, cardH, thick);
    leafGeo.translate(0, cardH * 0.5, 0);

    // 人字形展开对折立在地板上（前页带烫金手绘封面，后页优雅支撑）
    const frontLeaf = new T.Mesh(leafGeo, [cardBackMat, cardBackMat, cardBackMat, cardBackMat, frontMat, cardBackMat]);
    frontLeaf.position.set(0, 0, 0.068);
    frontLeaf.rotation.x = -0.22;
    frontLeaf.castShadow = true;
    frontLeaf.receiveShadow = true;
    cg.add(frontLeaf);

    const backLeaf = new T.Mesh(leafGeo, cardBackMat);
    backLeaf.position.set(0, 0, -0.068);
    backLeaf.rotation.x = 0.22;
    backLeaf.castShadow = true;
    cg.add(backLeaf);
  };
  buildStandingCard(0.55, 2.95, -0.36, 0);
  buildStandingCard(2.15, 3.45, 0.52, 1);

  // ---------- 立体复古火漆封印圣诞信封（2 组散落叠放，带鼓起蜡质火漆印章） ----------
  const waxSealMat = new T.MeshStandardMaterial({ color: 0x8f151e, roughness: 0.26, metalness: 0.10 });
  const envIvoryMat = new T.MeshStandardMaterial({ color: 0xeadfca, roughness: 0.78 });
  const envCrimsonMat = new T.MeshStandardMaterial({ color: 0x7b1a23, roughness: 0.72 });

  const buildEnvelopeStack = (x, z, rotY) => {
    const eg = new T.Group();
    eg.position.set(x, 0, z);
    eg.rotation.y = rotY;
    g.add(eg);
    addContactShadow(T, eg, contactTex, 0, 0, 0.62, 0.48, 0.54, 0.005);

    // 底层酒红棉纸信封
    const e1 = new T.Mesh(createBeveledBoxGeometry(T, 0.34, 0.016, 0.23, 0.008, 0.004), envCrimsonMat);
    e1.position.set(-0.04, 0, 0.03);
    e1.rotation.y = -0.24;
    e1.castShadow = true;
    e1.receiveShadow = true;
    eg.add(e1);

    // 顶层象牙白棉纸信封 + 三角折盖线 + 鼓起酒红火漆印章
    const e2 = new T.Mesh(createBeveledBoxGeometry(T, 0.33, 0.016, 0.22, 0.008, 0.004), envIvoryMat);
    e2.position.set(0.03, 0.016, -0.01);
    e2.rotation.y = 0.16;
    e2.castShadow = true;
    e2.receiveShadow = true;
    eg.add(e2);

    const flap = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.004, 3), envIvoryMat);
    flap.position.set(0.03, 0.033, -0.04);
    flap.rotation.y = 0.16;
    eg.add(flap);

    const seal = new T.Mesh(new T.CylinderGeometry(0.032, 0.036, 0.012, 16), waxSealMat);
    seal.position.set(0.03, 0.038, 0.01);
    eg.add(seal);
    const sealRing = new T.Mesh(new T.TorusGeometry(0.028, 0.006, 8, 16), waxSealMat);
    sealRing.rotation.x = Math.PI / 2;
    sealRing.position.set(0.03, 0.043, 0.01);
    eg.add(sealRing);
  };
  buildEnvelopeStack(-2.55, 3.52, 0.44);
  buildEnvelopeStack(1.38, 3.58, -0.58);

  // ---------- 树裙边缘自然滚落的几枚立体松果与光泽圣诞玻璃球 ----------
  const rng = createSeededRng(88412);
  const coneMat = new T.MeshStandardMaterial({ color: 0x56351f, roughness: 0.86 });
  const orbRed = new T.MeshStandardMaterial({ color: 0xba1c26, roughness: 0.14, metalness: 0.42 });
  const orbGold = new T.MeshStandardMaterial({ color: 0xdca854, roughness: 0.18, metalness: 0.78 });
  const floorOrnaments = [
    [-1.42, 2.55, 'orbR'], [0.46, 3.36, 'orbG'], [1.58, 2.68, 'orbR'],
    [-2.08, 2.95, 'cone'], [0.68, 3.52, 'cone'], [2.25, 2.86, 'cone'],
  ];
  for (const [ox, oz, kind] of floorOrnaments) {
    if (kind === 'cone') {
      const cn = new T.Mesh(new T.ConeGeometry(0.055, 0.13, 8), coneMat);
      cn.position.set(ox, 0.05, oz);
      cn.rotation.set(1.25, rng() * 6, 0.4);
      cn.castShadow = true;
      g.add(cn);
    } else {
      const r = 0.085;
      const orb = new T.Mesh(new T.SphereGeometry(r, 18, 14), kind === 'orbR' ? orbRed : orbGold);
      orb.position.set(ox, r, oz);
      orb.castShadow = true;
      g.add(orb);
      const cap = new T.Mesh(new T.CylinderGeometry(0.022, 0.026, 0.025, 10), mats.brass);
      cap.position.set(ox, r * 2 + 0.005, oz);
      g.add(cap);
    }
  }

  return g;
}
