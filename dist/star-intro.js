// 极光夜空 + 领航五角星螺旋向上画树 + 底部发光涟漪光环 + 树顶十字星芒爆发 + Merry Christmas 手写字
// 纯函数确定性驱动（绑定 formation 0~1），支持任意时刻跳过或重播，零残影、零外部资源依赖。

export function makeStarIntro(T, scene, pivot) {
  const root = new T.Group();
  root.name = 'Aurora & Spiral Star Intro';
  scene.add(root);

  const treeGroup = new T.Group();
  treeGroup.name = 'Spiral Ribbon & Lead Star';
  pivot.add(treeGroup);

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  // =========================================================
  // 1. 夜空柔美动态极光幕（翡翠青绿 + 梦幻星紫，随昼夜自动淡出）
  // =========================================================
  const auroraUniforms = {
    time: { value: 0 },
    opacity: { value: 0.85 },
  };
  const auroraGeo = new T.PlaneGeometry(58, 22, 48, 8);
  // 让极光幕略微弧形包绕远景夜空
  const aPos = auroraGeo.attributes.position;
  for (let i = 0; i < aPos.count; i++) {
    const x = aPos.getX(i);
    aPos.setZ(i, -Math.pow(x / 24, 2) * 5.2);
  }
  const auroraMat = new T.ShaderMaterial({
    uniforms: auroraUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float opacity;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 uv = vUv;
        // 两条错落飘舞的极光带（左右高空，中央略留空给树顶星芒）
        float wave1 = sin(uv.x * 5.2 + time * 0.24) * 0.14 + sin(uv.x * 11.0 - time * 0.18) * 0.05;
        float band1 = exp(-pow((uv.y - (0.56 + wave1)) * 5.6, 2.0));

        float wave2 = cos(uv.x * 4.4 - time * 0.19 + 1.4) * 0.16 + sin(uv.x * 9.5 + time * 0.27) * 0.04;
        float band2 = exp(-pow((uv.y - (0.64 + wave2)) * 6.2, 2.0));

        // 竖向极光帘幕条纹
        float curtain1 = noise(vec2(uv.x * 14.0 + time * 0.16, uv.y * 2.2 - time * 0.12));
        float curtain2 = noise(vec2(uv.x * 22.0 - time * 0.22, uv.y * 2.8 + time * 0.09));
        float rays = smoothstep(0.28, 0.88, curtain1 * 0.65 + curtain2 * 0.35);

        // 边缘羽化
        float edgeX = smoothstep(0.0, 0.18, uv.x) * (1.0 - smoothstep(0.82, 1.0, uv.x));
        float edgeY = smoothstep(0.08, 0.42, uv.y) * (1.0 - smoothstep(0.84, 1.0, uv.y));
        // 中央树顶背后略柔和，突出左右两翼极光（复刻参考视频构图）
        float wingBias = 0.45 + 0.55 * smoothstep(0.08, 0.38, abs(uv.x - 0.5));

        vec3 emerald = vec3(0.14, 0.86, 0.64);
        vec3 cyan = vec3(0.20, 0.72, 0.92);
        vec3 violet = vec3(0.56, 0.28, 0.86);

        vec3 col1 = mix(emerald, cyan, smoothstep(0.35, 0.75, uv.y));
        vec3 col2 = mix(violet, vec3(0.35, 0.88, 0.74), smoothstep(0.45, 0.82, curtain2));

        vec3 color = col1 * band1 * 0.78 + col2 * band2 * 0.68;
        float alpha = (band1 * 0.75 + band2 * 0.65) * (0.48 + 0.52 * rays) * edgeX * edgeY * wingBias * opacity * 0.48;

        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
  const auroraMesh = new T.Mesh(auroraGeo, auroraMat);
  // 精准摆放在雪夜落地大窗之外的高空，透过窗框与雪山松林同框轻柔飘荡
  auroraMesh.position.set(0.6, 7.6, -24.5);
  auroraMesh.scale.set(0.76, 0.52, 1);
  root.add(auroraMesh);

  // =========================================================
  // 2. 螺旋上升路径函数（从雪地底部盘旋 6.5 圈精准落定树顶 y = 5.51）
  // =========================================================
  const TOTAL_TURNS = 6.5;
  const BASE_Y = 0.28;
  const TOP_Y = 5.51;
  const spiralPoint = (u, out = new T.Vector3()) => {
    const h = clamp(u, 0, 1);
    const y = BASE_Y + h * (TOP_Y - BASE_Y);
    // 贴合 fir.js 真实冷杉树冠轮廓（略向外扩 0.18，避免被树枝吃掉）
    const r = h >= 0.995 ? 0 : (0.14 + 2.08 * Math.pow(Math.max(0.001, 1 - h), 0.85));
    const angle = h * Math.PI * 2 * TOTAL_TURNS - Math.PI * 0.65;
    out.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    return out;
  };

  // =========================================================
  // 3. 发光立体螺旋主光丝带（随领航五角星实时绘制，前端最亮、尾端丝滑渐变）
  // =========================================================
  const RIBBON_SEGS = 420;
  const ribbonPos = new Float32Array((RIBBON_SEGS + 1) * 2 * 3);
  const ribbonUv = new Float32Array((RIBBON_SEGS + 1) * 2 * 2);
  const ribbonIdx = [];
  const pCur = new T.Vector3();
  const pNext = new T.Vector3();
  const tangent = new T.Vector3();
  const side = new T.Vector3();
  const upVec = new T.Vector3(0, 1, 0);

  for (let i = 0; i <= RIBBON_SEGS; i++) {
    const u = i / RIBBON_SEGS;
    spiralPoint(u, pCur);
    spiralPoint(Math.min(1, u + 0.002), pNext);
    tangent.subVectors(pNext, pCur).normalize();
    side.crossVectors(tangent, upVec).normalize();
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);

    // 丝带宽度随高度优雅收细
    const halfW = 0.048 * (1 - u * 0.42);
    const k = i * 6;
    ribbonPos[k] = pCur.x + upVec.x * halfW;
    ribbonPos[k + 1] = pCur.y + halfW;
    ribbonPos[k + 2] = pCur.z;
    ribbonPos[k + 3] = pCur.x - upVec.x * halfW;
    ribbonPos[k + 4] = pCur.y - halfW;
    ribbonPos[k + 5] = pCur.z;

    const uk = i * 4;
    ribbonUv[uk] = u;
    ribbonUv[uk + 1] = 0;
    ribbonUv[uk + 2] = u;
    ribbonUv[uk + 3] = 1;

    if (i < RIBBON_SEGS) {
      const a = i * 2;
      ribbonIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const ribbonGeo = new T.BufferGeometry();
  ribbonGeo.setAttribute('position', new T.BufferAttribute(ribbonPos, 3));
  ribbonGeo.setAttribute('uv', new T.BufferAttribute(ribbonUv, 2));
  ribbonGeo.setIndex(ribbonIdx);

  const ribbonUniforms = {
    head: { value: 0 },
    fade: { value: 1 },
    time: { value: 0 },
  };
  const ribbonMat = new T.ShaderMaterial({
    uniforms: ribbonUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float head;
      uniform float fade;
      uniform float time;
      varying vec2 vUv;
      void main() {
        float u = vUv.x;
        // 只显示五角星已经飞过的前段轨迹
        float drawn = 1.0 - smoothstep(head - 0.008, head + 0.004, u);
        if (drawn <= 0.001) discard;

        // 跨丝带横截面发光核
        float core = exp(-pow((vUv.y - 0.5) * 4.6, 2.0));
        // 靠近领航星头部更炽亮，尾部保持清晰纤细的银金光轨
        float nearHead = exp(-max(0.0, head - u) * 7.5);
        float shimmer = 0.84 + 0.16 * sin(u * 95.0 - time * 5.2);

        vec3 baseCol = mix(vec3(0.76, 0.88, 1.0), vec3(1.0, 0.94, 0.78), 0.45 + 0.45 * nearHead);
        vec3 col = mix(baseCol, vec3(1.0, 1.0, 0.98), core * (0.55 + 0.45 * nearHead));
        float alpha = drawn * core * (0.55 + 0.65 * nearHead) * shimmer * fade;

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const ribbonMesh = new T.Mesh(ribbonGeo, ribbonMat);
  ribbonMesh.frustumCulled = false;
  treeGroup.add(ribbonMesh);

  // =========================================================
  // 4. 伴随螺旋光带撒落的 2200 颗魔法银白/冰蓝星尘粒子（复刻视频画树撒星尘感）
  // =========================================================
  const SPARK_COUNT = 2200;
  const spPos = new Float32Array(SPARK_COUNT * 3);
  const spMeta = new Float32Array(SPARK_COUNT * 4); // [bornU, seed, radiusJitter, size]
  let rng = 9876543;
  const rand = () => {
    rng = (Math.imul(1664525, rng) + 1013904223) | 0;
    return (rng >>> 0) / 4294967296;
  };

  for (let i = 0; i < SPARK_COUNT; i++) {
    const bornU = Math.pow(rand(), 0.92);
    spiralPoint(bornU, pCur);
    const spread = 0.16 + (1 - bornU) * 0.44;
    const ang = rand() * Math.PI * 2;
    const rad = Math.pow(rand(), 0.6) * spread;
    spPos[i * 3] = pCur.x + Math.cos(ang) * rad;
    spPos[i * 3 + 1] = pCur.y + (rand() - 0.55) * 0.32;
    spPos[i * 3 + 2] = pCur.z + Math.sin(ang) * rad;

    spMeta[i * 4] = bornU;
    spMeta[i * 4 + 1] = rand();
    spMeta[i * 4 + 2] = (rand() - 0.5) * 0.35;
    spMeta[i * 4 + 3] = 0.5 + rand() * 1.45;
  }

  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute('position', new T.BufferAttribute(spPos, 3));
  sparkGeo.setAttribute('aMeta', new T.BufferAttribute(spMeta, 4));

  const sparkUniforms = {
    head: { value: 0 },
    fade: { value: 1 },
    time: { value: 0 },
    pointScale: { value: 1 },
  };
  const sparkMat = new T.ShaderMaterial({
    uniforms: sparkUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      attribute vec4 aMeta;
      uniform float head;
      uniform float fade;
      uniform float time;
      uniform float pointScale;
      varying float vAlpha;
      varying float vSeed;
      void main() {
        float born = aMeta.x;
        float seed = aMeta.y;
        float drift = aMeta.z;
        float sz = aMeta.w;

        float age = head - born;
        float alive = smoothstep(0.0, 0.045, age);
        // 粒子被五角星点亮后微微轻飘闪烁
        vec3 p = position;
        p.y -= max(0.0, age) * (0.12 + seed * 0.18);
        p.x += sin(time * 2.4 + seed * 31.0) * 0.04 * alive;
        p.z += cos(time * 2.1 + seed * 27.0) * 0.04 * alive + drift * 0.15;

        float burst = exp(-max(0.0, age) * 6.0);
        float twinkle = 0.65 + 0.35 * sin(time * 5.0 + seed * 80.0);
        vAlpha = alive * (0.42 + 0.78 * burst) * twinkle * fade;
        vSeed = seed;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(sz * (1.0 + 0.6 * burst) * 62.0 * pointScale / max(1.0, -mv.z), 1.0, 14.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying float vSeed;
      void main() {
        if (vAlpha <= 0.005) discard;
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float d = dot(q, q);
        if (d > 1.0) discard;
        float glow = exp(-d * 5.2);
        vec3 col = mix(vec3(0.80, 0.91, 1.0), vec3(1.0, 0.93, 0.76), smoothstep(0.35, 0.85, vSeed));
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });
  const sparkPoints = new T.Points(sparkGeo, sparkMat);
  sparkPoints.frustumCulled = false;
  treeGroup.add(sparkPoints);

  // =========================================================
  // 5. 领航立体五角星 + 树顶爆发十字星芒（Lead Star）
  // =========================================================
  const leadStarGroup = new T.Group();
  const starShape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.34 : 0.145;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const starGeo = new T.ExtrudeGeometry(starShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMat = new T.MeshBasicMaterial({ color: 0xfffaf0, toneMapped: false });
  const leadStarMesh = new T.Mesh(starGeo, starMat);
  leadStarGroup.add(leadStarMesh);

  // 十字光芒辉光片（落定树顶时爆发放大闪烁）
  const flareUniforms = {
    intensity: { value: 1 },
  };
  const flareMat = new T.ShaderMaterial({
    uniforms: flareUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float intensity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r2 = dot(p, p);
        float core = exp(-r2 * 18.0);
        float halo = exp(-r2 * 4.5) * 0.45;
        float cross1 = exp(-abs(p.x) * 34.0 - abs(p.y) * 2.4) + exp(-abs(p.y) * 34.0 - abs(p.x) * 2.4);
        vec2 diag = vec2(p.x + p.y, p.x - p.y) * 0.7071;
        float cross2 = (exp(-abs(diag.x) * 42.0 - abs(diag.y) * 4.2) + exp(-abs(diag.y) * 42.0 - abs(diag.x) * 4.2)) * 0.45;
        float alpha = (core + halo + (cross1 + cross2) * 0.72) * (1.0 - smoothstep(0.75, 1.0, sqrt(r2))) * intensity;
        vec3 col = mix(vec3(0.84, 0.93, 1.0), vec3(1.0, 0.96, 0.84), core);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const flareMesh = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), flareMat);
  leadStarGroup.add(flareMesh);
  treeGroup.add(leadStarGroup);

  // =========================================================
  // 6. 底部雪地/冰面双同心发光涟漪光环（复刻视频 00:03~00:07 树底星光环）
  // =========================================================
  const ringUniforms = {
    time: { value: 0 },
    progress: { value: 0 },
    fade: { value: 0 },
  };
  const ringMat = new T.ShaderMaterial({
    uniforms: ringUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float progress;
      uniform float fade;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ang = atan(p.y, p.x);

        float r1 = 0.62 * progress;
        float r2 = 0.86 * progress;
        float ring1 = exp(-pow((r - r1) * 44.0, 2.0)) * (0.65 + 0.35 * sin(ang * 3.0 - time * 2.4));
        float ring2 = exp(-pow((r - r2) * 52.0, 2.0)) * (0.55 + 0.45 * cos(ang * 2.0 + time * 1.9));
        float mist = exp(-r * r * 3.8) * 0.22;

        float a = (ring1 * 0.85 + ring2 * 0.62 + mist) * fade * (1.0 - smoothstep(0.92, 1.0, r));
        vec3 col = mix(vec3(0.76, 0.89, 1.0), vec3(1.0, 0.94, 0.80), ring1);
        gl_FragColor = vec4(col, a);
      }
    `,
  });
  const ringMesh = new T.Mesh(new T.PlaneGeometry(7.8, 7.8), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.08;
  treeGroup.add(ringMesh);

  // =========================================================
  // 7. 底部优雅手写体「Merry Christmas」落款层（开场收尾时浮现并温柔淡出）
  // =========================================================
  const titleEl = document.createElement('div');
  titleEl.id = 'intro-merry-title';
  titleEl.textContent = 'Merry Christmas';
  titleEl.setAttribute('aria-hidden', 'true');
  document.body.append(titleEl);

  let daylight = 0;

  function setDaylight(d) {
    daylight = clamp(d, 0, 1);
  }

  function update(t, formation, worldProgress, open, camera, pointScale = 1) {
    const f = clamp(formation, 0, 1);

    // 1. 极光：在雪夜里常驻柔美呼吸（开场随世界渐显，白天自动隐去，散开回忆时保留淡淡极光氛围）
    auroraUniforms.time.value = t;
    const nightWeight = 1 - smooth(0.15, 0.68, daylight);
    const auroraIn = smooth(0.02, 0.35, Math.max(worldProgress, f));
    auroraUniforms.opacity.value = auroraIn * nightWeight * (1 - open * 0.35);
    auroraMesh.visible = auroraUniforms.opacity.value > 0.01;

    // 2. 领航五角星螺旋画树：仅在开场阶段（f < 0.999 且 open < 0.1）渲染，结束后零开销隐藏！
    const introActive = f > 0.001 && f < 0.999 && open < 0.1;
    treeGroup.visible = introActive;

    if (introActive) {
      // 前 84% 进度完成 6.5 圈螺旋攀升至树顶；后 16% 落定树顶爆发星芒并优雅淡出光轨
      const headU = smooth(0.0, 0.84, f);
      const ribbonFade = smooth(0.0, 0.08, f) * (1 - smooth(0.84, 0.995, f));

      ribbonUniforms.head.value = headU;
      ribbonUniforms.fade.value = ribbonFade;
      ribbonUniforms.time.value = t;

      sparkUniforms.head.value = headU;
      sparkUniforms.fade.value = ribbonFade;
      sparkUniforms.time.value = t;
      sparkUniforms.pointScale.value = pointScale;

      // 更新领航五角星位置与朝向
      spiralPoint(headU, leadStarGroup.position);
      leadStarMesh.rotation.y = t * 3.6;
      leadStarMesh.rotation.z = Math.sin(t * 2.2) * 0.18;

      // 让十字星芒光片始终正对镜头
      if (camera) {
        flareMesh.quaternion.copy(camera.quaternion);
      }
      // 在抵达树顶（f = 0.82 ~ 0.95）时爆发耀眼十字星芒！
      const summitBurst = smooth(0.80, 0.88, f) * (1 - smooth(0.90, 0.995, f));
      const starScale = (0.85 + 0.55 * summitBurst) * (1 - smooth(0.92, 0.998, f));
      leadStarGroup.scale.setScalar(Math.max(0.001, starScale));
      flareMesh.scale.setScalar(1.0 + 1.45 * summitBurst);
      flareUniforms.intensity.value = (0.82 + 0.85 * summitBurst) * (1 - smooth(0.92, 0.998, f));

      // 底部双同心星光涟漪环
      ringUniforms.time.value = t;
      ringUniforms.progress.value = smooth(0.04, 0.72, f);
      ringUniforms.fade.value = smooth(0.05, 0.22, f) * (1 - smooth(0.86, 0.995, f));
    }

    // 3. 底部「Merry Christmas」手写体标题（五角星快登顶时优雅浮现，完成后渐隐归位）
    const titleAlpha =
      introActive ? smooth(0.62, 0.80, f) * (1 - smooth(0.93, 0.998, f)) : 0;
    titleEl.style.opacity = titleAlpha.toFixed(3);
    titleEl.style.transform = `translate(-50%, ${(1 - smooth(0.62, 0.82, f)) * 12}px)`;
    titleEl.style.visibility = titleAlpha > 0.01 ? 'visible' : 'hidden';
  }

  return { root, treeGroup, update, setDaylight };
}
