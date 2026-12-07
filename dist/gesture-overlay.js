// 本地离线 MediaPipe 双手隔空手势交互系统（交付级终版 · numHands: 2）
// 全面加固：
// 1. 金色小手光标选礼盒：施密特滞回锁（严进防握拳、宽持绝不断触闪退、明确张开才松手拆箱）+ GPU translate3d 速度自适应丝滑渲染
// 2. 「一指一掌转指画树」：全程互斥锁（彻底屏蔽单手 open_palm 防止转圈运动模糊时误触散开回忆）+ 宽容快转追踪 + 完成后必须放下手势 + 6s 冷却 + 2.2s 单手保护
// 3. 礼盒惊喜弹窗支持 握拳/张手/挥手/OK 隔空关闭；打开定制抽屉或破窗动画期间自动暂停防误触
// 4. 所有一次性魔法动作配独立防连发冷却间隔，单手移动支持全向平滑环顾木屋

import { FilesetResolver, HandLandmarker } from './mediapipe/vision_bundle.mjs';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const GUIDE_ITEMS_CABIN = [
  { gesture: 'pinch_select', icon: '🤏', name: '捏住选盒/拿照', action: '选礼盒 / 散开拿照' },
  { gesture: 'bell_pull', icon: '🔔', name: '捏住木牌下拉', action: '圣诞老人破窗' },
  { gesture: 'double_grow', icon: '✨', name: '一掌一指 + 转指', action: '切极光树并画树' },
  { gesture: 'double_open', icon: '🤲', name: '双手张开五指', action: '掉落写实礼盒' },
  { gesture: 'one_finger', icon: '☝️', name: '比出 1 指', action: '星光彩带绕树' },
  { gesture: 'sprinkle_snow', icon: '🌨️', name: '指尖下垂撒雪', action: '漫天大雪星屑' },
  { gesture: 'ok', icon: '👌', name: 'OK 手势(翘三指)', action: '开卡片 / 关弹窗' },
  { gesture: 'open_palm', icon: '🖐️', name: '单手张开五指', action: '散开星海 / 关弹窗' },
  { gesture: 'fist', icon: '✊', name: '单手握拳', action: '收拢树 / 关弹窗' },
];

const GUIDE_ITEMS_AURORA = [
  { gesture: 'double_grow', icon: '✨', name: '① 一掌一指转圈', action: '螺旋光束点亮全树' },
  { gesture: 'aurora_star', icon: '🤏', name: '② 打响指 / 捏指', action: '爆星 + 水平银河冲击波' },
  { gesture: 'one_finger', icon: '☝️', name: '③ 比出 1 指', action: '指左/右绽放粒子烟花' },
  { gesture: 'sprinkle_snow', icon: '👋', name: '④ 五指展开摇摆', action: '漫天景深极光大雪' },
  { gesture: 'ok', icon: '👌', name: 'OK 手势(翘三指)', action: '切换 3 套电影色调' },
  { gesture: 'open_palm', icon: '🖐️', name: '单手张开五指', action: '重播线框礼盒特写' },
  { gesture: 'two_fingers', icon: '✌️', name: '比出 2 指', action: '返回温暖木屋客厅' },
];

const GESTURE_TEXT = {
  none: '等待手势…',
  pinch_select: '🤏 移动小手选礼盒，或移至右上木牌下拉召唤圣诞老人！',
  pinch_release: '🎁 松开手指 · 礼盒打开！',
  bell_pull: '🔔 已拉下 Merry Christmas 吊牌 · 圣诞老人破窗而来！',
  double_grow_ready: '✨ 极光树就绪 · 转动食指画出极光冰晶树！',
  double_grow: '✨ 极光树已画成！请放下手势继续施法',
  aurora_star: '✨ 捏指弹指 · 树顶八芒冰晶大星已点亮！',
  double_open: '🤲 双手张开 · 树下掉落写实礼盒',
  one_finger: '☝️ 1 指魔法 · 星光彩带缠绕圣诞树',
  sprinkle_snow: '🌨️ 撒雪魔法 · 漫天雪花星屑倾泻',
  two_fingers: '✌️ 2 指 · 返回木屋客厅',
  ok: '👌 OK 手势 · 打开卡片 / 星芒特写',
  open_palm: '🖐️ 张开五指 · 散开星海',
  fist: '✊ 握拳 · 收拢圣诞树',
  swipe_left: '向左挥手',
  swipe_right: '向右挥手',
};

const GESTURE_COOLDOWN = {
  aurora_star: 2200,
  bell_pull: 4800,
  two_fingers: 2400,
  double_open: 3400,
  one_finger: 3200,
  sprinkle_snow: 3000,
  ok: 1800,
  open_palm: 1800,
  fist: 1800,
};

function formatCameraError(err) {
  if (!(err instanceof Error)) return '相机打开失败，请检查设备权限';
  const name = err.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return '摄像头权限被拒绝，请在浏览器地址栏允许访问后重试';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return '未检测到可用摄像头，请确认摄像头开关已打开';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return '摄像头正被其他软件或网页占用，请关闭后重试';
  }
  if (name === 'SecurityError') {
    return '请通过 http://localhost 或 HTTPS 打开页面以调用摄像头';
  }
  return `相机初始化失败（${name || 'Error'}）：${err.message || ''}`;
}

async function openCameraStream() {
  if (!navigator.mediaDevices?.getUserMedia) {
    const e = new Error('当前环境不支持摄像头 API');
    e.name = 'SecurityError';
    throw e;
  }
  const attempts = [
    { video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false },
    { video: true, audio: false },
  ];
  let lastErr;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err) {
      lastErr = err;
      if (err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
        throw err;
      }
    }
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    for (const cam of devices.filter((d) => d.kind === 'videoinput')) {
      if (!cam.deviceId) continue;
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: cam.deviceId } },
          audio: false,
        });
      } catch (err) {
        lastErr = err;
      }
    }
  } catch { /* ignore */ }
  throw lastErr || new Error('无法获取摄像头流');
}

function mountGestureOverlay() {
  const toast = document.createElement('div');
  toast.id = 'wg-toast';
  toast.setAttribute('aria-live', 'polite');

  const handCursor = document.createElement('div');
  handCursor.id = 'wg-hand-cursor';
  handCursor.hidden = true;
  handCursor.innerHTML = `
    <div class="wg-hc-orb">🤏</div>
    <div class="wg-hc-label">移动手指选择要打开的礼盒</div>
  `;
  const handCursorLabel = handCursor.querySelector('.wg-hc-label');

  const fab = document.createElement('button');
  fab.id = 'wg-fab';
  fab.type = 'button';
  fab.innerHTML = '<span class="wg-fab-dot"></span><span>隔空手势</span>';

  const panel = document.createElement('aside');
  panel.id = 'wg-panel';
  panel.hidden = true;
  panel.innerHTML = `
    <div class="wg-head">
      <div class="wg-title" id="wg-panel-title">✋ 双手隔空手势 · 木屋风格</div>
      <div class="wg-head-actions">
        <button type="button" class="wg-mini-btn" id="wg-cam-toggle">开启相机</button>
        <button type="button" class="wg-mini-btn" id="wg-collapse" title="收起面板（保持后台识别）">收起</button>
      </div>
    </div>
    <div class="wg-guide" id="wg-guide-box"></div>
    <div class="wg-cam-box">
      <video id="wg-video" playsinline muted></video>
      <canvas id="wg-canvas"></canvas>
      <div id="wg-cam-empty" class="wg-cam-empty">
        <div id="wg-cam-msg">点击开启摄像头，本地离线识别双手手势</div>
        <button type="button" id="wg-cam-start" class="wg-start-btn">开启摄像头</button>
      </div>
      <div id="wg-live-tag" class="wg-live-tag" hidden>
        <span class="wg-live-dot"></span>
        <span id="wg-live-text">等待手势…</span>
      </div>
    </div>
  `;

  document.body.append(toast, handCursor, fab, panel);

  const mastNav = document.getElementById('mast-nav');
  if (mastNav) {
    const navBtn = document.createElement('button');
    navBtn.id = 'wg-nav-btn';
    navBtn.type = 'button';
    navBtn.textContent = 'GESTURE';
    navBtn.title = '打开或关闭隔空手势面板';
    navBtn.onclick = () => togglePanel();
    const soundBtn = document.getElementById('sound-toggle');
    if (soundBtn) mastNav.insertBefore(navBtn, soundBtn);
    else mastNav.append(navBtn);
  }

  const video = panel.querySelector('#wg-video');
  const canvas = panel.querySelector('#wg-canvas');
  const ctx = canvas.getContext('2d');
  const emptyBox = panel.querySelector('#wg-cam-empty');
  const camMsg = panel.querySelector('#wg-cam-msg');
  const startBtn = panel.querySelector('#wg-cam-start');
  const toggleBtn = panel.querySelector('#wg-cam-toggle');
  const collapseBtn = panel.querySelector('#wg-collapse');
  const liveTag = panel.querySelector('#wg-live-tag');
  const liveText = panel.querySelector('#wg-live-text');
  const panelTitle = panel.querySelector('#wg-panel-title');
  const guideBox = panel.querySelector('#wg-guide-box');

  let renderedGuideStyle = '';
  function renderGuideForStyle(style = 'cabin') {
    const next = style === 'aurora' ? 'aurora' : 'cabin';
    if (renderedGuideStyle === next) return;
    renderedGuideStyle = next;
    const list = next === 'aurora' ? GUIDE_ITEMS_AURORA : GUIDE_ITEMS_CABIN;
    panelTitle.textContent = next === 'aurora' ? '✨ 极客冰晶树手势 · 风格二' : '✋ 双手隔空手势 · 木屋风格';
    const note = next === 'aurora'
      ? '①→④ 主线施法 · OK 换色调 · 单手平移旋转 · 比✌️回木屋'
      : '手掌上下左右环顾木屋 · 一掌一指切极客冰晶树';
    guideBox.innerHTML = list.map(
      (it) => `
      <button type="button" class="wg-guide-row" data-gesture="${it.gesture}">
        <span class="wg-g-left"><span>${it.icon}</span><span>${it.name}</span></span>
        <span class="wg-g-act">${it.action}</span>
      </button>`
    ).join('') + `<div class="wg-tip-note">${note}</div>`;
    guideBox.querySelectorAll('.wg-guide-row').forEach((btn) => {
      btn.onclick = () => dispatchGesture(btn.dataset.gesture, true);
    });
  }
  renderGuideForStyle('cabin');
  window.addEventListener('winter-style-change', (e) => {
    renderGuideForStyle(e?.detail?.style || 'cabin');
  });

  let toastTimer = 0;
  function showToast(text) {
    if (!text) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  function togglePanel(forceOpen) {
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.hidden;
    panel.hidden = !nextOpen;
    fab.hidden = nextOpen;
  }

  fab.onclick = () => togglePanel(true);
  collapseBtn.onclick = () => togglePanel(false);

  function highlightGuide(gesture) {
    panel.querySelectorAll('.wg-guide-row').forEach((row) => {
      row.classList.toggle('active', row.dataset.gesture === gesture);
    });
  }

  let simReleaseTimer = 0;
  function dispatchGesture(gesture, simulated = false) {
    const bridge = window.winterGestureBridge;
    if (!bridge) {
      showToast('雪景正在初始化，请稍候…');
      return;
    }

    if (bridge.isGiftRevealOpen?.() && ['fist', 'open_palm', 'ok', 'swipe_left', 'swipe_right'].includes(gesture)) {
      const closedMsg = bridge.closeGiftReveal();
      if (closedMsg) showToast((simulated ? '模拟手势 · ' : '手势 · ') + closedMsg);
      liveText.textContent = '已隔空关闭礼物弹窗';
      return;
    }

    highlightGuide(gesture);
    const stNow = bridge.getState?.();
    const isAurora = stNow?.sceneStyle === 'aurora';
    liveText.textContent = GESTURE_TEXT[gesture] || '手势触发';
    const prefix = simulated ? '模拟手势 · ' : '';

    let feedback = '';
    if (isAurora) {
      // === 风格二：christmas_tree.py 极客冰晶树（4 步主线施法 + 3 氛围控制手势） ===
      switch (gesture) {
        case 'open_palm':
          feedback = bridge.auroraShowBase?.(simulated);
          break;
        case 'double_grow':
          feedback = bridge.auroraAutoGrow?.();
          break;
        case 'aurora_star':
          feedback = bridge.auroraLightTopStar?.();
          break;
        case 'ok':
          feedback = bridge.auroraCycleMood?.();
          break;
        case 'one_finger': {
          // 摄像头镜像下：prevPalm.x > 0.52 表示用户举手在画面左侧（-1），否则在右侧（+1）；面板点击传 0 自动交替
          const fwSide = (!simulated && prevPalm) ? (prevPalm.x > 0.52 ? -1 : 1) : 0;
          feedback = bridge.auroraWrapRibbon?.(fwSide);
          break;
        }
        case 'sprinkle_snow':
          feedback = bridge.auroraSprinkleSnow?.();
          break;
        case 'two_fingers':
          feedback = bridge.exitAuroraStyle?.();
          break;
        default:
          break;
      }
      if (feedback) {
        liveText.textContent = feedback;
        showToast(prefix + feedback);
      }
      return;
    }

    // === 风格一：温暖圣诞木屋（保留全部稳定手势 + 一掌一指改为切入风格二极光树） ===
    switch (gesture) {
      case 'pinch_select':
        if (simulated) {
          clearTimeout(simReleaseTimer);
          if (stNow?.phase === 'tree' && stNow?.target > 0.5 && stNow?.open > 0.25) {
            const grabbed = bridge.grabPhotoByScreen?.(0.5, 0.48);
            feedback = grabbed ? `🖼️ 已隔空拿取「${grabbed.title}」近距离欣赏` : '请先等待星海照片展开';
            if (grabbed) {
              simReleaseTimer = setTimeout(() => {
                const rel = bridge.releaseHeldPhoto?.();
                if (rel) showToast('模拟手势 · ' + rel);
              }, 2400);
            }
          } else {
            feedback = bridge.grabGift(0, 0.15);
            simReleaseTimer = setTimeout(() => {
              const rel = bridge.releaseGrabbedGift();
              if (rel) showToast('模拟手势 · ' + rel);
            }, 1350);
          }
        }
        break;
      case 'bell_pull':
        feedback = bridge.pullSleighBell();
        break;
      case 'double_open':
        feedback = bridge.dropGifts();
        break;
      case 'double_grow':
        feedback = bridge.enterAuroraStyle?.({ autoGrow: true });
        break;
      case 'one_finger':
        feedback = bridge.ribbonMagic();
        break;
      case 'sprinkle_snow':
        feedback = bridge.snowMagic();
        break;
      case 'open_palm':
        feedback = bridge.scatter();
        break;
      case 'fist':
        feedback = bridge.gatherTree();
        break;
      case 'ok':
        feedback = bridge.openCloseupOrNext();
        break;
      case 'swipe_left': {
        const res = bridge.stepAlbum(1);
        if (res) feedback = res;
        break;
      }
      case 'swipe_right': {
        const res = bridge.stepAlbum(-1);
        if (res) feedback = res;
        break;
      }
      default:
        break;
    }
    if (feedback) showToast(prefix + feedback);
  }

  let handLandmarker = null;
  let stream = null;
  let running = false;
  let loading = false;
  let rafId = 0;
  let lastVideoTime = -1;

  let pendingGesture = 'none';
  let stableFrames = 0;
  let lockedGesture = 'none';
  let unlockFrames = 0;
  let lastEmitAt = 0;
  const lastGestureAt = new Map();

  let wristHistory = [];
  let lastSwipeAt = 0;
  let prevPalm = null;
  let prevPalmTime = 0;

  // 屏幕金色小手光标状态机（三合一自适应：树合拢选礼盒拆箱 / 捏住右上角吊牌下拉召唤圣诞老人 / 散开星海隔空拿 3D 照片！）
  let cursorActive = false;
  let cursorMode = 'gift'; // 'gift' | 'photo' | 'bell'
  let bellGrabStartY = 0;
  let bellLastPull01 = 0;
  let cursorHoldFrames = 0;
  let cursorOpenFrames = 0;
  let cursorMissingFrames = 0;
  let cursorX = 0.5;
  let cursorY = 0.72;
  let cursorTargetX = 0.5;
  let cursorTargetY = 0.72;
  let cursorIntroToastAt = 0;
  let postCursorLockUntil = 0;

  // 风格二专用：五指展开左右摇摆下雪追踪器
  let auroraWaveHistory = [];
  let lastAuroraWaveSnowAt = 0;

  // 「一指一掌」实时随食指旋转交互画树状态机（含全局互斥锁、运动模糊容错、完成后冷却与单手防误触期）
  let growPoseFrames = 0;
  let growModeActive = false;
  let growLostAt = 0;
  let growCooldownUntil = 0;
  let growMustRelease = false;
  let growReleaseFrames = 0;
  let postGrowSingleLockUntil = 0; // 画树结束/中断后 2.2 秒内屏蔽单手 open_palm，杜绝放下右手时把树散开！
  let spinCenter = null;
  let spinPrevAngle = null;
  let spinWarmupFrames = 0;
  let spinTrail = [];

  function renderCursorTransform() {
    const px = cursorX * window.innerWidth;
    const py = cursorY * window.innerHeight;
    handCursor.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
  }

  function hideHandCursor(bridge) {
    handCursor.hidden = true;
    handCursor.classList.remove('is-aimed');
    const wasPhoto = cursorMode === 'photo';
    const wasBell = cursorMode === 'bell';
    cursorActive = false;
    cursorMode = 'gift';
    bellGrabStartY = 0;
    bellLastPull01 = 0;
    cursorHoldFrames = 0;
    cursorOpenFrames = 0;
    cursorMissingFrames = 0;
    bridge?.clearAimedGift?.();
    if (wasPhoto) bridge?.releaseHeldPhoto?.();
    if (wasBell) bridge?.setBellDrag?.(0);
  }

  function syncCameraUI(state, msg) {
    const isOn = state === 'running';
    video.classList.toggle('visible', isOn);
    canvas.classList.toggle('visible', isOn);
    emptyBox.hidden = isOn;
    liveTag.hidden = !isOn;
    fab.classList.toggle('live', isOn);
    toggleBtn.textContent = state === 'loading' ? '加载中…' : isOn ? '关闭相机' : '开启相机';
    toggleBtn.classList.toggle('active', isOn);
    startBtn.hidden = state === 'loading';
    startBtn.textContent = state === 'error' ? '重试开启' : '开启摄像头';
    if (msg) camMsg.textContent = msg;
  }

  async function initModel() {
    if (handLandmarker) return;
    const vision = await FilesetResolver.forVisionTasks('./mediapipe/wasm');
    const modelAssetPath = './mediapipe/hand_landmarker.task';
    for (const delegate of ['GPU', 'CPU']) {
      try {
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath, delegate },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.48,
          minHandPresenceConfidence: 0.48,
          minTrackingConfidence: 0.44,
        });
        return;
      } catch {
        // GPU 失败自动降级 CPU
      }
    }
    throw new Error('本地双手手势模型初始化失败');
  }

  async function startCamera() {
    if (running || loading) return;
    loading = true;
    syncCameraUI('loading', '正在打开摄像头…');
    try {
      stream = await openCameraStream();
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await new Promise((resolve) => {
        if (video.readyState >= 1) return resolve();
        video.addEventListener('loadedmetadata', resolve, { once: true });
        setTimeout(resolve, 1500);
      });
      await video.play();
    } catch (err) {
      loading = false;
      stopCamera(false);
      syncCameraUI('error', formatCameraError(err));
      return;
    }

    try {
      syncCameraUI('loading', '摄像头已就绪，正在加载本地双手 AI 模型…');
      await initModel();
      loading = false;
      running = true;
      syncCameraUI('running');
      showToast('隔空手势已开启 · 两指捏合出现小手光标选礼盒！');
      loop();
    } catch (err) {
      loading = false;
      stopCamera(false);
      syncCameraUI('error', `手势模型加载失败：${err?.message || err}`);
    }
  }

  function stopCamera(resetUI = true) {
    running = false;
    loading = false;
    cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    video.srcObject = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    prevPalm = null;
    wristHistory = [];
    hideHandCursor(window.winterGestureBridge);
    growModeActive = false;
    growPoseFrames = 0;
    growMustRelease = false;
    spinTrail = [];
    lockedGesture = 'none';
    if (resetUI) syncCameraUI('idle', '点击开启摄像头，本地离线识别双手手势');
  }

  toggleBtn.onclick = () => (running ? stopCamera(true) : startCamera());
  startBtn.onclick = () => startCamera();

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function fingerStates(lm) {
    const wrist = lm[0];
    const palmSize = Math.max(0.06, dist(wrist, lm[9]));
    const indexReach = dist(lm[8], wrist) / Math.max(0.04, dist(lm[5], wrist));
    const indexUp = dist(lm[8], wrist) > dist(lm[6], wrist) * 1.13;
    const middleUp = dist(lm[12], wrist) > dist(lm[10], wrist) * 1.13;
    const ringUp = dist(lm[16], wrist) > dist(lm[14], wrist) * 1.11;
    const pinkyUp = dist(lm[20], wrist) > dist(lm[18], wrist) * 1.11;
    const pinchRatio = dist(lm[4], lm[8]) / palmSize;
    const thumbOut = dist(lm[4], lm[17]) / palmSize;
    const back3Up = [middleUp, ringUp, pinkyUp].filter(Boolean).length;
    const isFist = !indexUp && !middleUp && !ringUp && !pinkyUp && indexReach < 1.16;
    const isOpen = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length >= 4;
    return { wrist, palmSize, indexReach, indexUp, middleUp, ringUp, pinkyUp, pinchRatio, thumbOut, back3Up, isFist, isOpen };
  }

  // 进入小手光标（严进：100% 排除握拳与 OK 翘三指）
  function isPinchEnter(lm) {
    const f = fingerStates(lm);
    return !f.isFist && f.indexReach > 1.22 && f.thumbOut > 0.54 && f.pinchRatio < 0.48 && f.back3Up <= 1;
  }

  // 维持小手光标（黄金滞回宽持：移动绝不闪退，但两指一旦自然张开超过 0.58 立刻响应松手拆箱！）
  function isPinchKeep(lm) {
    const f = fingerStates(lm);
    return !f.isOpen && f.pinchRatio < 0.58;
  }

  // 自然松开两指（张成 C 形空隙 >= 0.60 或张开手掌即刻打开选中的礼盒）
  function isPinchExplicitRelease(lm) {
    const f = fingerStates(lm);
    return f.isOpen || f.pinchRatio >= 0.60;
  }

  function classifySingle(lm) {
    const f = fingerStates(lm);
    if (f.isFist) return 'fist';

    const fingersDown = lm[8].y > f.wrist.y + 0.08 && lm[12].y > f.wrist.y + 0.06;
    if (fingersDown) return 'sprinkle_snow';

    if (f.pinchRatio < 0.40 && f.back3Up >= 2) return 'ok';
    if (isPinchEnter(lm)) return 'none';

    const count4 = [f.indexUp, f.middleUp, f.ringUp, f.pinkyUp].filter(Boolean).length;
    if (count4 === 0) return 'fist';
    if (f.indexUp && !f.middleUp && !f.ringUp && !f.pinkyUp && f.pinchRatio > 0.62) return 'one_finger';
    if (f.indexUp && f.middleUp && !f.ringUp && !f.pinkyUp) return 'two_fingers';
    if (count4 >= 4) return 'open_palm';
    return 'none';
  }

  // 进入「一掌一指」需严格：一手张开五指 + 另一手比出 1 指
  function detectOnePalmOneFingerStrict(h1, h2) {
    const c1 = classifySingle(h1);
    const c2 = classifySingle(h2);
    if (c1 === 'open_palm' && c2 === 'one_finger') return { pointerHand: h2, palmHand: h1 };
    if (c2 === 'open_palm' && c1 === 'one_finger') return { pointerHand: h1, palmHand: h2 };
    return null;
  }

  // 画树进行中的容错追踪：只要有一只手张开五指，另一只手即使因高速画圈轻微模糊也直接作为画圈食指追踪！
  function detectOnePalmOneFingerKeep(h1, h2) {
    const f1 = fingerStates(h1);
    const f2 = fingerStates(h2);
    if (f1.isOpen && !f2.isOpen) return { pointerHand: h2, palmHand: h1 };
    if (f2.isOpen && !f1.isOpen) return { pointerHand: h1, palmHand: h2 };
    return null;
  }

  // 风格二专用单手识别：彻底杜绝握拳误退；区分 OK（翘三指换色调）与捏指（后三指收起爆星冲击波）；比 1 指放烟花！
  function classifySingleAurora(lm) {
    const f = fingerStates(lm);
    if (f.pinchRatio < 0.46 && f.back3Up >= 2) return 'ok';
    if (!f.isOpen && f.pinchRatio < 0.56 && f.indexReach > 1.05 && f.back3Up <= 1) return 'aurora_star';
    if (f.indexUp && !f.middleUp && !f.ringUp && !f.pinkyUp && f.pinchRatio > 0.58) return 'one_finger';
    if (f.indexUp && f.middleUp && !f.ringUp && !f.pinkyUp) return 'two_fingers';
    if (f.isOpen) return 'open_palm';
    return 'none';
  }

  // 风格二专用：检测手掌五指展开时的左右摇摆下雪动作（静止张开不误触，一摇摆立刻漫天下雪！）
  function detectAuroraOpenWave(palmX, now) {
    auroraWaveHistory.push({ x: palmX, t: now });
    auroraWaveHistory = auroraWaveHistory.filter((p) => now - p.t <= 1150);
    if (now - lastAuroraWaveSnowAt < 2600 || auroraWaveHistory.length < 7) return false;
    let totalTravel = 0;
    let reversals = 0;
    let lastDir = 0;
    let segStart = auroraWaveHistory[0].x;
    for (let i = 1; i < auroraWaveHistory.length; i++) {
      const dx = auroraWaveHistory[i].x - auroraWaveHistory[i - 1].x;
      totalTravel += Math.abs(dx);
      const segDx = auroraWaveHistory[i].x - segStart;
      if (Math.abs(segDx) >= 0.032) {
        const dir = segDx > 0 ? 1 : -1;
        if (lastDir !== 0 && dir !== lastDir) reversals++;
        lastDir = dir;
        segStart = auroraWaveHistory[i].x;
      }
    }
    if ((reversals >= 1 && totalTravel >= 0.24) || totalTravel >= 0.36) {
      lastAuroraWaveSnowAt = now;
      auroraWaveHistory = [];
      return true;
    }
    return false;
  }

  function classifyTwoHandsStatic(h1, h2, isAurora = false) {
    const f1 = fingerStates(h1);
    const f2 = fingerStates(h2);

    // 木屋模式保留双手张开掉落写实礼盒；风格二已取消礼盒，保留双手轻捏点亮树顶星
    if (!isAurora && f1.isOpen && f2.isOpen) {
      return 'double_open';
    }
    if (isAurora && !f1.isOpen && !f2.isOpen && (f1.pinchRatio < 0.56 || f2.pinchRatio < 0.56)) {
      return 'aurora_star';
    }
    return 'none';
  }

  function detectSwipe(palmX, now) {
    wristHistory.push({ x: palmX, t: now });
    wristHistory = wristHistory.filter((p) => now - p.t <= 300);
    if (now - lastSwipeAt < 950 || wristHistory.length < 5) return null;
    const dx = wristHistory[wristHistory.length - 1].x - wristHistory[0].x;
    if (Math.abs(dx) > 0.24) {
      lastSwipeAt = now;
      wristHistory = [];
      return dx < 0 ? 'swipe_right' : 'swipe_left';
    }
    return null;
  }

  function drawSkeleton(lm, highlightPinch = false) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();
    ctx.strokeStyle = highlightPinch ? 'rgba(255, 224, 128, 0.96)' : 'rgba(248, 221, 152, 0.85)';
    ctx.lineWidth = highlightPinch ? 2.5 : 2;
    for (const [aIdx, bIdx] of HAND_CONNECTIONS) {
      const a = lm[aIdx];
      const b = lm[bIdx];
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.lineTo(b.x * w, b.y * h);
      ctx.stroke();
    }
    for (let i = 0; i < lm.length; i++) {
      const pt = lm[i];
      const tip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, tip ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = tip ? '#fff6dc' : '#f3c56e';
      ctx.fill();
    }
    if (highlightPinch) {
      const mx = ((lm[4].x + lm[8].x) * 0.5) * w;
      const my = ((lm[4].y + lm[8].y) * 0.5) * h;
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffdf78';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSpinTrail() {
    if (spinTrail.length < 2) return;
    const w = canvas.width, h = canvas.height;
    ctx.save();
    ctx.beginPath();
    spinTrail.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x * w, p.y * h);
      else ctx.lineTo(p.x * w, p.y * h);
    });
    ctx.strokeStyle = 'rgba(255, 226, 132, 0.92)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function finishOrExitGrow(bridge, now) {
    if (!growModeActive) return;
    if (!growLostAt) growLostAt = now;
    // 容忍画圈运动模糊导致的短暂丢手长达 2.2 秒，只有真正放下双手才退出画树模式
    if (now - growLostAt > 2200) {
      growModeActive = false;
      growPoseFrames = 0;
      growLostAt = 0;
      spinCenter = null;
      spinPrevAngle = null;
      spinTrail = [];
      postGrowSingleLockUntil = now + 1800; // 退出后 1.8 秒屏蔽单手误触
      if (bridge?.getState?.()?.sceneStyle !== 'aurora') bridge?.endHandDrawTree?.();
    }
  }

  function loop() {
    if (!running) return;
    rafId = requestAnimationFrame(loop);

    // 即使在视频帧间隙也以 60fps 丝滑插值更新屏幕上金色小手光标位置！
    if (cursorActive && !handCursor.hidden) {
      const moveDist = Math.hypot(cursorTargetX - cursorX, cursorTargetY - cursorY);
      // 速度自适应滤波：大距离快移时 0.52 极速跟手，靠近礼盒微调时 0.22 稳如磐石绝不抖动！
      const alpha = moveDist > 0.06 ? 0.52 : moveDist > 0.015 ? 0.34 : 0.20;
      cursorX += (cursorTargetX - cursorX) * alpha;
      cursorY += (cursorTargetY - cursorY) * alpha;
      renderCursorTransform();
    }

    if (!handLandmarker || video.readyState < 2 || video.currentTime === lastVideoTime) return;

    lastVideoTime = video.currentTime;
    const now = performance.now();
    const result = handLandmarker.detectForVideo(video, now);

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 240;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bridge = window.winterGestureBridge;
    const st = bridge?.getState?.();

    // 当用户正在使用 ATELIER 或 GIFTS 定制抽屉编辑内容时，自动暂停隔空手势防误操作
    if (st?.studioOpen || st?.giftEditorOpen) {
      if (cursorActive) hideHandCursor(bridge);
      liveText.textContent = '编辑中 · 隔空手势已暂停';
      return;
    }

    const hands = (result.landmarks || []).filter((h) => h && h.length >= 21);

    if (!hands.length) {
      stableFrames = 0;
      pendingGesture = 'none';
      prevPalm = null;
      wristHistory = [];
      unlockFrames++;
      if (unlockFrames >= 5) lockedGesture = 'none';
      if (growMustRelease) {
        growReleaseFrames++;
        if (growReleaseFrames >= 10) { growMustRelease = false; growReleaseFrames = 0; }
      }
      finishOrExitGrow(bridge, now);

      if (cursorActive && bridge) {
        // 手移出镜头需连续 12 帧才静默退出光标，绝不会因单帧抖动闪退！
        cursorMissingFrames++;
        if (cursorMissingFrames >= 12) {
          hideHandCursor(bridge);
          liveText.textContent = '等待手势…';
        }
      } else if (!growModeActive) {
        liveText.textContent = '等待手势…';
      }
      return;
    }

    const isAuroraStyle = st?.sceneStyle === 'aurora';
    if (renderedGuideStyle !== (isAuroraStyle ? 'aurora' : 'cabin')) {
      renderGuideForStyle(isAuroraStyle ? 'aurora' : 'cabin');
    }

    // ==================== 1. 最高优先级：画极光树进行中全局互斥锁（改造一掌一指 -> 随食指旋转亲手画出风格二极光冰晶树！） ====================
    if (growModeActive && bridge) {
      for (const h of hands) drawSkeleton(h, false);
      const keepPose = hands.length >= 2 ? detectOnePalmOneFingerKeep(hands[0], hands[1]) : null;
      if (keepPose) {
        growLostAt = 0;
        highlightGuide('double_grow');
        const tip = keepPose.pointerHand[8];

        spinTrail.push({ x: tip.x, y: tip.y, t: now });
        spinTrail = spinTrail.filter((p) => now - p.t <= 900);
        drawSpinTrail();

        let sumX = 0, sumY = 0;
        for (const p of spinTrail) { sumX += p.x; sumY += p.y; }
        spinCenter.x += (sumX / spinTrail.length - spinCenter.x) * 0.22;
        spinCenter.y += (sumY / spinTrail.length - spinCenter.y) * 0.22;

        spinWarmupFrames++;
        const dx = tip.x - spinCenter.x;
        const dy = tip.y - spinCenter.y;
        const radius = Math.hypot(dx, dy);

        if (spinWarmupFrames > 6 && radius >= 0.018) {
          const curAng = Math.atan2(dy, dx);
          if (spinPrevAngle !== null) {
            let da = curAng - spinPrevAngle;
            if (da > Math.PI) da -= Math.PI * 2;
            if (da < -Math.PI) da += Math.PI * 2;
            const absDa = Math.abs(da);
            // 放宽快转上限至 1.6 rad，轻松转约 1.8 圈即可丝滑画满视频二极光冰晶树 100%！
            if (absDa > 0.02 && absDa < 1.60) {
              const step = absDa / (Math.PI * 2 * 1.80);
              const form = bridge.auroraStepGrow?.(step) ?? 0;
              const pct = Math.min(100, Math.round(form * 100));
              liveText.textContent = `✨ 极光树绘制中：${pct}%`;
              if (form >= 0.995) {
                growModeActive = false;
                growPoseFrames = 0;
                growMustRelease = true;
                growReleaseFrames = 0;
                growCooldownUntil = now + 5000;        // 5 秒动作冷却防循环
                postGrowSingleLockUntil = now + 2200;  // 2.2 秒单手保护期，放下手绝不误触！
                spinTrail = [];
                spinCenter = null;
                spinPrevAngle = null;
                showToast('✨ 极光冰晶树已亲手画成！请放下手势继续体验 ③~⑥ 魔法手势');
                liveText.textContent = GESTURE_TEXT.double_grow;
              }
            }
          }
          spinPrevAngle = curAng;
        } else {
          const pct = Math.round((st?.auroraProgress?.growth || 0) * 100);
          liveText.textContent = pct > 2 ? `✨ 极光树已画 ${pct}% · 继续转动食指` : GESTURE_TEXT.double_grow_ready;
        }
      } else {
        const pct = Math.round((st?.auroraProgress?.growth || 0) * 100);
        liveText.textContent = `✨ 极光树绘制保持中（${pct}%）· 继续转动食指`;
        finishOrExitGrow(bridge, now);
      }
      prevPalm = null;
      return;
    }

    // ==================== 2. 屏幕金色小手光标（仅风格一木屋启用：捏住礼盒拆箱 / 捏住右上木牌下拉召唤圣诞老人 / 散开捏取 3D 照片！） ====================
    const canUseGiftCursor = !isAuroraStyle && bridge && !st?.giftRevealOpen && st?.phase === 'tree' && st?.target < 0.5 && now > postCursorLockUntil;
    const canUsePhotoCursor = !isAuroraStyle && bridge && !st?.giftRevealOpen && !st?.bookOpen && st?.phase === 'tree' && st?.target > 0.5 && st?.open > 0.25 && now > postCursorLockUntil;
    const canUseCursor = canUseGiftCursor || canUsePhotoCursor;

    const isNearBell = (nx, ny) => {
      const bp = bridge?.getBellScreenPos?.();
      if (!bp) return false;
      return Math.hypot(nx - bp.x, ny - bp.y) < 0.16;
    };

    if (cursorActive && bridge) {
      if ((cursorMode === 'gift' && !canUseGiftCursor) || (cursorMode === 'photo' && !canUsePhotoCursor) || (cursorMode === 'bell' && !canUseCursor)) {
        hideHandCursor(bridge);
        return;
      }
      cursorMissingFrames = 0;
      const keepHands = hands.filter((h) => isPinchKeep(h));
      const anyExplicitOpen = hands.some((h) => isPinchExplicitRelease(h));

      for (const h of hands) drawSkeleton(h, keepHands.includes(h));

      if (keepHands.length > 0 && !anyExplicitOpen) {
        cursorOpenFrames = 0;
        let rawX, rawY;
        if (keepHands.length >= 2) {
          rawX = (keepHands[0][8].x + keepHands[1][8].x) * 0.5;
          rawY = (keepHands[0][8].y + keepHands[1][8].y) * 0.5;
        } else {
          rawX = (keepHands[0][4].x + keepHands[0][8].x) * 0.5;
          rawY = (keepHands[0][4].y + keepHands[0][8].y) * 0.5;
        }
        cursorTargetX = Math.max(0.04, Math.min(0.96, 0.5 + ((1 - rawX) - 0.5) * 1.48));
        cursorTargetY = Math.max(0.08, Math.min(0.94, 0.5 + (rawY - 0.5) * 1.48));

        // 移动小手光标时一旦滑到右上角 Merry Christmas 吊牌附近，立刻磁吸进入“捏住拉吊牌”模式！
        if (cursorMode === 'gift' && isNearBell(cursorX, cursorY)) {
          cursorMode = 'bell';
          bellGrabStartY = cursorY;
          bellLastPull01 = 0;
          bridge.clearAimedGift?.();
          highlightGuide('bell_pull');
        }

        if (cursorMode === 'bell') {
          const pull01 = Math.max(0, Math.min(1, (cursorY - bellGrabStartY) / 0.11));
          bellLastPull01 = pull01;
          bridge.setBellDrag?.(pull01);
          handCursor.classList.add('is-aimed');
          const pct = Math.round(pull01 * 100);
          handCursorLabel.textContent = pct >= 20
            ? `🔔 正在下拉吊牌（${pct}%）· 继续往下拉召唤圣诞老人！`
            : '🔔 已捏住 Merry Christmas 吊牌 · 向下拉动！';
          liveText.textContent = `🔔 捏住吊牌下拉中（${pct}%）`;
          if (pull01 >= 0.78) {
            const msg = bridge.pullSleighBell?.();
            hideHandCursor(bridge);
            postCursorLockUntil = now + 2200;
            postGrowSingleLockUntil = Math.max(postGrowSingleLockUntil, now + 2200);
            if (msg) showToast('🎅 ' + msg);
            liveText.textContent = GESTURE_TEXT.bell_pull;
            lastEmitAt = now;
          }
        } else if (cursorMode === 'photo') {
          const moved = bridge.moveHeldPhoto?.(cursorX, cursorY) || bridge.grabPhotoByScreen?.(cursorX, cursorY);
          handCursor.classList.toggle('is-aimed', Boolean(moved));
          if (moved) {
            handCursorLabel.textContent = `🖼️ 手持「${moved.title}」· 移动微倾端详 · 张开手指放回`;
            liveText.textContent = `🤏 手持照片「${moved.title}」· 松手归位`;
          } else {
            handCursorLabel.textContent = '移动小手靠近星海照片捏取';
            liveText.textContent = '🤏 隔空拿取星海照片中…';
          }
        } else {
          const aimed = bridge.aimGiftByScreen?.(cursorX, cursorY) || null;
          handCursor.classList.toggle('is-aimed', Boolean(aimed));
          if (aimed) {
            handCursorLabel.textContent = aimed.state === 'opened'
              ? `🎯 已选中「${aimed.name}」· 张开手指查看`
              : `🎯 已选中「${aimed.name}」· 张开手指拆开！`;
            liveText.textContent = `🤏 已选中「${aimed.name}」· 松开拆开`;
          } else {
            handCursorLabel.textContent = '移到下方选礼盒 · 移到右上木牌下拉唤圣诞老人';
            liveText.textContent = GESTURE_TEXT.pinch_select;
          }
        }
        prevPalm = null;
        return;
      } else {
        // 明确张开手指维持 3 帧 → 拉吊牌若已下拉>45%也贴心触发召唤；树合拢拆礼盒；散开放回照片！
        cursorOpenFrames++;
        if (cursorOpenFrames >= 3) {
          if (cursorMode === 'bell') {
            const pulledEnough = bellLastPull01 >= 0.45;
            hideHandCursor(bridge);
            if (pulledEnough) {
              const msg = bridge.pullSleighBell?.();
              postCursorLockUntil = now + 2200;
              postGrowSingleLockUntil = Math.max(postGrowSingleLockUntil, now + 2200);
              if (msg) showToast('🎅 ' + msg);
              liveText.textContent = GESTURE_TEXT.bell_pull;
              lastEmitAt = now;
            } else {
              postCursorLockUntil = now + 500;
              liveText.textContent = '吊牌已回弹 · 捏住向下拉可召唤圣诞老人';
            }
          } else if (cursorMode === 'photo') {
            const releasedMsg = bridge.releaseHeldPhoto?.();
            hideHandCursor(bridge);
            postCursorLockUntil = now + 750;
            postGrowSingleLockUntil = Math.max(postGrowSingleLockUntil, now + 1000);
            if (releasedMsg) {
              showToast('✨ ' + releasedMsg);
              liveText.textContent = '✨ 照片已丝滑放回星海';
              lastEmitAt = now;
            }
          } else {
            const opened = bridge.openAimedGift?.();
            hideHandCursor(bridge);
            postCursorLockUntil = now + 900;
            postGrowSingleLockUntil = Math.max(postGrowSingleLockUntil, now + 1100);
            if (opened) {
              showToast('🎁 ' + opened);
              liveText.textContent = GESTURE_TEXT.pinch_release;
              lastEmitAt = now;
            } else {
              liveText.textContent = '已收起隔空小手';
            }
          }
        }
        prevPalm = null;
        return;
      }
    }

    // 检查是否新进入小手光标（严进：防握拳）
    const enterPinchHands = canUseCursor ? hands.filter((h) => isPinchEnter(h)) : [];
    for (const h of hands) drawSkeleton(h, enterPinchHands.includes(h));

    if (enterPinchHands.length > 0) {
      cursorHoldFrames++;
      growPoseFrames = 0;
      if (cursorHoldFrames >= 3) {
        let rawX, rawY;
        if (enterPinchHands.length >= 2) {
          rawX = (enterPinchHands[0][8].x + enterPinchHands[1][8].x) * 0.5;
          rawY = (enterPinchHands[0][8].y + enterPinchHands[1][8].y) * 0.5;
        } else {
          rawX = (enterPinchHands[0][4].x + enterPinchHands[0][8].x) * 0.5;
          rawY = (enterPinchHands[0][4].y + enterPinchHands[0][8].y) * 0.5;
        }
        cursorX = cursorTargetX = Math.max(0.04, Math.min(0.96, 0.5 + ((1 - rawX) - 0.5) * 1.48));
        cursorY = cursorTargetY = Math.max(0.08, Math.min(0.94, 0.5 + (rawY - 0.5) * 1.48));
        if (isNearBell(cursorX, cursorY)) {
          cursorMode = 'bell';
          bellGrabStartY = cursorY;
          bellLastPull01 = 0;
        } else {
          cursorMode = canUsePhotoCursor ? 'photo' : 'gift';
        }
        cursorActive = true;
        cursorOpenFrames = 0;
        cursorMissingFrames = 0;
        handCursor.hidden = false;
        renderCursorTransform();
        highlightGuide(cursorMode === 'bell' ? 'bell_pull' : 'pinch_select');
        if (cursorMode === 'bell') {
          handCursor.classList.add('is-aimed');
          handCursorLabel.textContent = '🔔 已捏住吊牌 · 向下拉召唤圣诞老人！';
          showToast('🔔 已捏住 Merry Christmas 吊牌 · 往下拉即可召唤圣诞老人破窗！');
        } else if (cursorMode === 'photo') {
          const grabbed = bridge.grabPhotoByScreen?.(cursorX, cursorY);
          handCursor.classList.toggle('is-aimed', Boolean(grabbed));
          if (grabbed) {
            handCursorLabel.textContent = `🖼️ 已拿起「${grabbed.title}」· 移动微倾端详 · 松手放回`;
            showToast(`🖼️ 隔空拿起照片「${grabbed.title}」· 移手端详，张开手指放回！`);
          }
        } else if (now - cursorIntroToastAt > 4500) {
          cursorIntroToastAt = now;
          showToast('🤏 隔空小手已激活 · 选礼盒拆箱，或移至右上木牌下拉召唤圣诞老人！');
        }
      }
      prevPalm = null;
      return;
    } else {
      cursorHoldFrames = 0;
    }

    // ==================== 3. 检查是否新进入「一掌一指」画极光冰晶树（双风格通用入口！） ====================
    const strictGrowPose = hands.length >= 2 && bridge && !st?.giftRevealOpen && (isAuroraStyle || st?.phase === 'tree')
      ? detectOnePalmOneFingerStrict(hands[0], hands[1])
      : null;

    if (strictGrowPose) {
      growReleaseFrames = 0;
      highlightGuide('double_grow');
      if (growMustRelease || now < growCooldownUntil) {
        const remainSec = Math.max(1, Math.ceil((growCooldownUntil - now) / 1000));
        liveText.textContent = growMustRelease
          ? '✨ 极光树已画成 · 请先放下手势'
          : `✨ 动作冷却中（${remainSec}s 后可再次画树）`;
        prevPalm = null;
        return;
      }
      growPoseFrames++;
      liveText.textContent = '✨ 保持一掌一指进入极光冰晶树…';
      if (growPoseFrames >= 7) {
        const tip = strictGrowPose.pointerHand[8];
        growModeActive = true;
        growLostAt = 0;
        spinWarmupFrames = 0;
        spinCenter = { x: tip.x, y: tip.y };
        spinPrevAngle = null;
        spinTrail = [];
        const msg = bridge.auroraBeginGrow?.();
        if (msg) showToast(msg);
      }
      prevPalm = null;
      return;
    } else {
      growPoseFrames = 0;
      if (growMustRelease) {
        growReleaseFrames++;
        if (growReleaseFrames >= 12) {
          growMustRelease = false;
          growReleaseFrames = 0;
        }
      }
    }

    // ==================== 4. 其他双手/单手动作 + 风格二 7 步完整手势 + 隔空关闭弹窗 + 全向视角 ====================
    let raw = 'none';
    if (hands.length >= 2) {
      raw = classifyTwoHandsStatic(hands[0], hands[1], isAuroraStyle);
    } else {
      // 画树刚结束/光标刚松开的 2 秒保护期内，屏蔽单手动作防误触！
      if (now < postGrowSingleLockUntil && !st?.giftRevealOpen) {
        prevPalm = null;
        return;
      }

      const lm = hands[0];
      const palmX = (lm[0].x + lm[9].x) * 0.5;
      const palmY = (lm[0].y + lm[9].y) * 0.5;

      if (bridge) {
        if (isAuroraStyle) {
          // 风格二：五指展开左右摇摆 -> 立刻倾泻漫天极光大雪与星屑！
          const fOpenCheck = fingerStates(lm);
          if (fOpenCheck.isOpen) {
            if (detectAuroraOpenWave(palmX, now)) {
              dispatchGesture('sprinkle_snow', false);
              prevPalm = { x: palmX, y: palmY };
              prevPalmTime = now;
              return;
            }
          } else {
            auroraWaveHistory = [];
          }
          if (prevPalm) {
            const moveX = prevPalm.x - palmX;
            if (Math.abs(moveX) > 0.004 && Math.abs(moveX) < 0.22) {
              bridge.auroraRotateByHand?.(moveX * 4.5);
            }
          }
        } else if (!st?.giftRevealOpen && st?.phase === 'tree' && st?.target < 0.5 && prevPalm) {
          const dtSec = Math.max(0.012, (now - prevPalmTime) * 0.001);
          const moveX = prevPalm.x - palmX;
          const moveY = palmY - prevPalm.y;
          const dxSend = Math.abs(moveX) > 0.003 && Math.abs(moveX) < 0.25 ? moveX * 5.2 : 0;
          const dySend = Math.abs(moveY) > 0.003 && Math.abs(moveY) < 0.25 ? moveY * 4.4 : 0;
          if (dxSend !== 0 || dySend !== 0) {
            bridge.rotateTreeByHand(dxSend, dtSec, dySend);
          }
        }
        if (!isAuroraStyle) {
          const swipe = detectSwipe(palmX, now);
          if (swipe) {
            dispatchGesture(swipe, false);
            prevPalm = { x: palmX, y: palmY };
            prevPalmTime = now;
            return;
          }
        }
      }
      raw = isAuroraStyle ? classifySingleAurora(lm) : classifySingle(lm);
      prevPalm = { x: palmX, y: palmY };
      prevPalmTime = now;
    }

    // 雪橇飞行中禁止除必要控制外的杂项手势误打断
    if (st?.phase === 'flight') return;

    if (raw !== lockedGesture) {
      unlockFrames++;
      if (unlockFrames >= 6) lockedGesture = 'none';
    } else {
      unlockFrames = 0;
    }

    if (raw === pendingGesture && raw !== 'none') {
      stableFrames += 1;
    } else {
      pendingGesture = raw;
      stableFrames = 1;
    }

    const neededFrames = st?.giftRevealOpen ? 4 : 6;
    if (stableFrames >= neededFrames && raw !== 'none') {
      const cd = GESTURE_COOLDOWN[raw] || 1800;
      const prevAt = lastGestureAt.get(raw) || 0;
      if (raw !== lockedGesture && now - lastEmitAt > 1200 && now - prevAt > cd) {
        lockedGesture = raw;
        unlockFrames = 0;
        lastEmitAt = now;
        lastGestureAt.set(raw, now);
        dispatchGesture(raw, false);
      }
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountGestureOverlay);
} else {
  mountGestureOverlay();
}
