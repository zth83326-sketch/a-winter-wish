import * as T from './three.module.js';
import {makeFir} from './fir.js';
import {makeEnvironment} from './environment.js';
import {makePhotos,photoBlessing} from './photos.js';
import {makeBell,makeBellAct,BELL_WAIT,orbitRhythm,mobileOrbitRhythm} from './bell.js';
import {makeWishAudio,loadWishAudioMedia} from './audio.js';
import {makeWorldBuild} from './world-build.js';
import {makeState,clamp,portraitFlightFrame} from './state.js';
import {makeStarIntro} from './star-intro.js';
import {makeGiftSystem} from './gifts.js';
import {makeAuroraTreeScene} from './aurora-tree-scene.js';
const $=x=>document.querySelector(x),canvas=$('#scene'),shell=$('#world');
const book=$('#book'),letterDialog=$('#accessible-letter'),fallbackGallery=$('#fallback-gallery');
const personal={photos:[],letter:{},bridge:null};
let sceneFailed=false,entered=true;
function annotateLetter(letter){
 for(const key of ['title','recipient','body','signature']){
  const field=$('#letter-'+key),text=letter[key]??'';
  field.textContent=text;field.hidden=!text;
 }
}
let galleryItems=()=>[],galleryIndex=0,galleryOpener=null;
let onGalleryOpen=()=>{},onGalleryClose=()=>{};
function album(i=0,opener=canvas){
 const items=galleryItems();
 if(!items.length)return;
 galleryIndex=(i+items.length)%items.length;
 const item=items[galleryIndex];
 $('#print').src=item.url;$('#print').alt=item.title;
 const blessing=$('#photo-blessing');
 blessing.textContent=item.caption||'';
 blessing.hidden=!item.caption;
 $('#caption').textContent=item.title;$('#index').textContent=(galleryIndex+1)+' / '+items.length;
 $('#prev').disabled=$('#next').disabled=items.length<2;
 if(!book.open){galleryOpener=opener;book.showModal();onGalleryOpen();}
}
$('#close').onclick=()=>book.close();
$('#prev').onclick=()=>album(galleryIndex-1);$('#next').onclick=()=>album(galleryIndex+1);
book.addEventListener('close',()=>{onGalleryClose();galleryOpener?.focus();galleryOpener=null});
document.addEventListener('keydown',e=>{
 if(!book.open)return;
 const offset=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(offset){e.preventDefault();album(galleryIndex+offset);}
});
$('#close-letter').onclick=()=>letterDialog.close();
$('#retry').onclick=()=>location.reload();
fallbackGallery.onclick=()=>album(0,fallbackGallery);
function failure(e){
 if(sceneFailed)return;
 console.error(e);sceneFailed=true;personal.bridge=null;
 shell.classList.add('failed');$('#failure').hidden=false;$('#loading').hidden=true;
 $('#mast').inert=false;
 if(letterDialog.open)letterDialog.close();
 $('#fallback-letter').append($('#letter-copy'));
 galleryItems=()=>personal.photos.map((photo,index)=>({
  url:photo.src,title:photo.name,caption:photo.caption?.trim()||photoBlessing(photo.name,index),
 }));
 onGalleryOpen=onGalleryClose=()=>{};
 fallbackGallery.hidden=!personal.photos.length;
 if(book.open){galleryOpener=personal.photos.length?fallbackGallery:$('#retry');book.close();}
}
const studioOpener=$('#wish-open');
const studio=window.WinterPersonalize?.init({
 opener:studioOpener,
 onPhotos:data=>{personal.photos=data;if(sceneFailed)fallbackGallery.hidden=!data.length;return personal.bridge?.photos(data)},
 onLetter:data=>{personal.letter=data||{};annotateLetter(personal.letter);personal.bridge?.letter(personal.letter)},
 onPreview:()=>{if(sceneFailed)$('#letter-copy').focus();else personal.bridge?.preview()},
 buildHTML:json=>window.buildWinterHTML?.(json),
});
if(studio?.getData()?.mode==='creator')studioOpener.hidden=false;else studioOpener?.remove();

// The top and bottom rails follow the same pointer movement and fade timer.
function wakeHUD(){
 let timer=0,near=false;
 shell.dataset.hud='off';
 const leave=()=>{
  if(!near)return;
  near=false;
  timer=setTimeout(()=>{shell.dataset.hud='off'},1650);
 };
 window.addEventListener('pointermove',e=>{
  if(!entered||e.pointerType==='touch'||e.target?.closest?.('dialog')||!Number.isFinite(e.clientY))return;
  const y=e.clientY;
  if(y>120&&y<innerHeight-142){leave();return;}
  near=true;
  clearTimeout(timer);
  shell.dataset.hud='on';
 },{passive:true});
 document.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);
}

// The envelope reserves the first audio activation for its own click.
function setupAudio(){
 const audio=makeWishAudio(),soundButton=$('#sound-toggle');let muted=false;
 const audioAvailable=typeof (globalThis.AudioContext||globalThis.webkitAudioContext)==='function';
 let requestSound=()=>{};
 if(audioAvailable){
  soundButton.hidden=false;
  const syncSoundButton=()=>{
   const playing=!muted&&audio.isRunning();
   soundButton.setAttribute('aria-pressed',String(playing));
   soundButton.title=playing?'静音':'打开声音';
  };
  requestSound=()=>{audio.unlock().then(syncSoundButton);syncSoundButton();};
  const unlock=e=>{if(entered&&e.isTrusted&&!muted&&!audio.isRunning()&&!document.hidden&&!soundButton.hidden&&!soundButton.contains(e.target)&&(e.button==null||e.button===0)&&e.isPrimary!==false)requestSound()};
  // Once the recipient opens the envelope, later gestures can resume suspended audio.
  for(const type of ['pointerdown','pointerup','click'])window.addEventListener(type,unlock,{capture:true,passive:true});
  document.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.code==='Space'))unlock(e)},true);
  soundButton.onclick=()=>{
   if(!entered)return;
   muted=!muted&&soundButton.getAttribute('aria-pressed')==='true'&&audio.isRunning();
   audio.setMuted(muted);if(!muted)requestSound();else syncSoundButton();
  };
  audio.setHidden(document.hidden);
  document.addEventListener('visibilitychange',()=>{audio.setHidden(document.hidden);if(entered&&!document.hidden&&!muted&&!soundButton.hidden)requestSound();else syncSoundButton();});
  syncSoundButton();
 }

 const audioInfo=$('#audio-info'),audioCredits=$('#audio-credits');
 audioInfo.hidden=false;
 audioInfo.onclick=async()=>{
  const list=$('#audio-credit-list');
  if(!list.children.length){
   const media=await loadWishAudioMedia();
   const credits=media?.credits||[];
   for(const item of credits){
    const row=document.createElement('li'),th=document.createElement('strong'),links=document.createElement('div');
    th.textContent=[item.title,item.author].filter(Boolean).join(' · ');row.append(th);
    for(const [text,url] of [['原录音',item.url],[item.license,item.licenseUrl]]){
     if(typeof url!=='string'||!url.startsWith('https://'))continue;
     const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
    }
    if(item.changes){const edits=document.createElement('small');edits.textContent=item.changes;row.append(edits);}
    row.append(links);list.append(row);
   }
  }
  if(!audioCredits.open)audioCredits.showModal();
 };
 $('#close-audio-credits').onclick=()=>audioCredits.close();

 return {audio,audioAvailable,audioCredits,requestSound};
}

function setupFullscreen(){
 const root=document.documentElement,button=$('#fullscreen-toggle'),status=$('#fullscreen-status');
 const controls=new Map([[button,status]]);
 const studioTop=studio?.getData()?.mode==='creator'?$('#wish-studio .top'):null;
 if(studioTop){
  const studioButton=button.cloneNode(true),studioStatus=status.cloneNode(false);
  studioButton.id='studio-fullscreen';studioStatus.id='studio-fullscreen-status';
  studioTop.insertBefore(studioButton,studioTop.lastElementChild);
  studioTop.after(studioStatus);
  controls.set(studioButton,studioStatus);
 }
 const standard=typeof root.requestFullscreen==='function';
 const request=standard
  ? ()=>root.requestFullscreen({navigationUI:'hide'})
  : root.webkitRequestFullscreen?.bind(root);
 const exit=document.exitFullscreen?.bind(document)??document.webkitExitFullscreen?.bind(document);
 const current=()=>document.fullscreenElement??document.webkitFullscreenElement;
 const available=()=>Boolean(request&&(standard?document.fullscreenEnabled:document.webkitFullscreenEnabled)!==false);
 let noticeTimer=0;
 function clearNotice(){
  clearTimeout(noticeTimer);
  for(const notice of controls.values())notice.textContent='';
 }
 function explain(control){
  clearNotice();
  controls.get(control).textContent=current()?'暂时无法退出全屏，可以按 Esc。':'当前窗口未进入全屏。请在 Edge 或 Chrome 中直接打开 HTML 后重试。';
  noticeTimer=setTimeout(clearNotice,8500);
 }
 function sync(){
  const active=Boolean(current()),label=active?'退出全屏':available()?'进入全屏':'全屏帮助';
  for(const control of controls.keys()){
   control.hidden=false;control.dataset.active=String(active);
   control.setAttribute('aria-label',label);control.title=label;
  }
 }
 async function change(action,control){
  if(!action){explain(control);return;}
  try{await action();}catch{sync();explain(control);}
 }
 function enter(control=button){
  if(current())return;
  if(available())void change(request,control);else explain(control);
 }
 for(const control of controls.keys()){
  control.onclick=()=>{if(current())void change(exit,control);else enter(control);};
 }
 function onFullscreenChange(){clearNotice();sync();}
 document.addEventListener('fullscreenchange',onFullscreenChange);
 document.addEventListener('webkitfullscreenchange',onFullscreenChange);
 sync();
 return enter;
}

const soundtrack=setupAudio(),enterFullscreen=setupFullscreen();
function showEnvelope(){
 const welcome=$('#welcome'),opener=$('#open-envelope'),flakes=$('.envelope-flakes');
 welcome.addEventListener('cancel',e=>e.preventDefault());
 opener.onclick=()=>{
  if(entered)return;
  entered=true;
  soundtrack.requestSound();
  enterFullscreen();
  const finish=()=>{
   if(!welcome.open)return;
   welcome.close();
   (sceneFailed?$('#letter-copy'):canvas).focus();
  };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
  for(let i=0;i<28;i++){
   const flake=document.createElement('i'),angle=i*2.39996;
   const distance=28+(i*23)%117;
   flake.style.setProperty('--left',((i*41)%95+2)+'%');
   flake.style.setProperty('--top',((i*17)%70+4)+'%');
   flake.style.setProperty('--size',(2+i%4)+'px');
   flake.style.setProperty('--x',Math.round(Math.cos(angle)*distance)+'px');
   flake.style.setProperty('--y',Math.round(Math.sin(angle)*distance-25)+'px');
   flake.style.setProperty('--delay',((i*11)%110)+'ms');
   flakes.append(flake);
  }
  welcome.dataset.opening='yes';
  opener.addEventListener('animationend',finish,{once:true});
  setTimeout(finish,900);
 };
 welcome.showModal();
}

function reflections(){
 const w=256,h=128,bytes=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,lat=(y+.5)/h,lon=x/w*6.283185;
  // 室内温暖胡桃木太空舱 + 舷窗冷蓝深空地球高光 + 多盏暖琥珀壁灯反射点
  const elev=Math.abs(lat-.5)*2;
  const ambient=.10+.12*(1-elev);
  // 舷窗方向 (-Z, lon ≈ 1.5*PI) 冷蓝星空与地球反射带
  const winMask=Math.exp(-16*(lat-.44)**2)*Math.pow(Math.max(0,-Math.sin(lon)),5);
  // 顶部与四周暖琥珀灯带反射点
  const warmLeft=.78*Math.pow(Math.max(0,Math.cos(lon-.65)),22)*Math.exp(-26*(lat-.42)**2);
  const warmRight=.72*Math.pow(Math.max(0,Math.cos(lon-2.45)),22)*Math.exp(-24*(lat-.45)**2);
  const warmTop=.48*Math.exp(-18*(lat-.18)**2);
  const treeGlow=.52*Math.pow(Math.max(0,Math.sin(lon)),8)*Math.exp(-14*(lat-.52)**2);
  const r=ambient*.95+winMask*.16+(warmLeft+warmRight+warmTop+treeGlow)*1.08;
  const g=ambient*.82+winMask*.38+(warmLeft+warmRight+warmTop+treeGlow)*.74;
  const b=ambient*.76+winMask*.78+(warmLeft+warmRight+warmTop+treeGlow)*.40;
  bytes[i]=255*clamp(r);bytes[i+1]=255*clamp(g);bytes[i+2]=255*clamp(b);bytes[i+3]=255;
 }
 const x=new T.DataTexture(bytes,w,h);x.mapping=T.EquirectangularReflectionMapping;x.colorSpace=T.SRGBColorSpace;x.needsUpdate=true;return x;
}
function launch(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.06;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.05,380);scene.add(camera);
 const pm=new T.PMREMGenerator(renderer),ref=reflections(),map=pm.fromEquirectangular(ref);scene.environment=map.texture;pm.dispose();ref.dispose();
 const pivot=new T.Group();pivot.name='Stationary tree assembly';scene.add(pivot);
 const touchScene=matchMedia('(pointer: coarse)').matches||(globalThis.navigator?.maxTouchPoints>0&&innerWidth<700);
 const s=makeState(matchMedia('(prefers-reduced-motion: reduce)').matches,{touchScene});
 const letterPreview=$('#letter-preview');
 const env=makeEnvironment(T,scene),fir=makeFir(T,pivot),starIntro=makeStarIntro(T,scene,pivot);
 const aurora=makeAuroraTreeScene(T,scene);
 let sceneStyle='cabin'; // 'cabin' (木屋暖树风格一) | 'aurora' (极光冰晶树风格二)
 // 顶栏一键双风格切换按钮（无需摄像头也可随时体验两套风格！）
 const styleToggleBtn=document.createElement('button');
 styleToggleBtn.id='style-toggle-btn';
 styleToggleBtn.type='button';
 styleToggleBtn.textContent='极光风格';
 styleToggleBtn.title='在「温暖圣诞木屋」与「极光冰晶树」双风格间无缝切换';
 const mastNavEl=$('#mast-nav');
 if(mastNavEl){
  const soundBtnEl=$('#sound-toggle');
  if(soundBtnEl)mastNavEl.insertBefore(styleToggleBtn,soundBtnEl);
  else mastNavEl.append(styleToggleBtn);
 }
 // 视频同款室内自由环顾、俯仰、滚轮真实推拉与点击礼盒平滑聚焦运镜控制器
 const DEFAULT_CAM_PITCH=0.215,DEFAULT_CAM_DIST=12.05;
 const camCtrl={
  yaw:0,targetYaw:0,
  pitch:DEFAULT_CAM_PITCH,targetPitch:DEFAULT_CAM_PITCH,
  dist:DEFAULT_CAM_DIST,targetDist:DEFAULT_CAM_DIST,
  focus:null, // {x,y,z} 点击礼盒/摆件时的聚焦目标点
  aimPos:new T.Vector3(-.22,2.32,0),
  reset(){this.targetYaw=0;this.targetPitch=DEFAULT_CAM_PITCH;this.targetDist=DEFAULT_CAM_DIST;this.focus=null;},
  focusOn(pt){this.focus=pt?{x:pt.x,y:pt.y,z:pt.z}:null;}
 };
 // 左下角「移动视角」优雅小提示胶囊（仅室内观赏阶段显示，点击即可一键复位视角）
 const viewHint=document.createElement('button');
 viewHint.id='view-move-hint';
 viewHint.type='button';
 viewHint.title='点击复位默认视角';
 viewHint.innerHTML='<span class="vmh-icon" aria-hidden="true">⊹</span><span>拖动环顾木屋 · 滚轮缩放 · 双击复位</span>';
 viewHint.onclick=()=>{camCtrl.reset();canvas.focus();};
 shell.append(viewHint);
 const gifts=makeGiftSystem(T,scene,camera,canvas,{onFocus:pt=>camCtrl.focusOn(pt)}),photos=makePhotos(T,pivot,{hasInitialPhotos:personal.photos.length>0});
 // 圣诞老人常驻跟随点光源（永远留在 scene 中、平时 intensity=0，彻底杜绝触发破窗时灯光数变化引发全场景 Shader 重编译卡顿！）
 const santaFollowLight=new T.PointLight(0xffe5bd,0,18,1.45);
 santaFollowLight.position.set(0,3.5,2.5);
 scene.add(santaFollowLight);
 // 圣诞老人+驯鹿雪橇异步懒加载代理（彻底不阻塞首屏「雪正慢慢落下…」，首帧渲染完后台秒级预热编译！）
 let realSeq=null,seqPromise=null,pendingLetter=null;
 const seq={
  get group(){return realSeq?realSeq.group:{visible:false};},
  get rig(){return realSeq?realSeq.rig:{getWorldPosition:v=>v.set(0,0,0)};},
  motionProgress:v=>realSeq?.motionProgress?.(v)??v,
  flightEnd:()=>realSeq?.flightEnd?.()??1,
  resetTrace:()=>realSeq?.resetTrace?.(),
  setIntro:(a,b)=>realSeq?.setIntro?.(a,b),
  setLetter:x=>{pendingLetter=x;realSeq?.setLetter?.(x);},
  update:(a,b,c,d)=>realSeq?.update?.(a,b,c,d),
  trace:(...args)=>realSeq?.trace?.(...args),
  cardContains:r=>Boolean(realSeq?.cardContains?.(r)),
  letterContains:r=>Boolean(realSeq?.letterContains?.(r)),
 };
 function ensureSleighLoaded(){
  if(realSeq)return Promise.resolve(realSeq);
  if(!seqPromise){
   seqPromise=Promise.all([import('./sleigh-sequence.js'),import('./reindeer.js')]).then(([sMod,rMod])=>{
    realSeq=sMod.createSleighSequence(T,scene,camera,{
     lowQuality:innerWidth<700,flightSeconds:s.flightSeconds,groundHeight:env.groundHeight,
     makeReindeer:rMod.createReindeer,maxPaperAnisotropy:renderer.capabilities?.getMaxAnisotropy?.(),
     maxPaperTextureSize:renderer.capabilities?.maxTextureSize,letterPreview,santaLight:santaFollowLight
    });
    if(pendingLetter)realSeq.setLetter?.(pendingLetter);
    // 后台空闲时提前静默完成 GPU 着色器编译与信纸预绘，拉吊牌触发瞬间 0 卡顿！
    setTimeout(()=>{realSeq?.prewarm?.(renderer,scene,camera);},180);
    return realSeq;
   }).catch(err=>{console.warn('Sleigh lazy load error:',err);return null;});
  }
  return seqPromise;
 }
 // A small, steady turn keeps the scene visibly live on a phone, even in reduced motion.
 const idleTurn=touchScene ? (s.reduced ? .072 : .10) : (s.reduced ? 0 : .044);
 const animatedOrbit=touchScene||!s.reduced;
 const interactiveSpin=touchScene||!s.reduced;
 const touchOrbitSeconds=s.reduced ? 8.8 : 7.4;
 const orbitAt=touchScene ? t=>mobileOrbitRhythm(t,touchOrbitSeconds) : orbitRhythm;
 const slowFrameSeconds=.030;
 const slowFrameBudget=touchScene ? 18 : 24;
 const minimumDpr=touchScene ? Math.min(1,devicePixelRatio||1) : .75;
 const canvasPixelBudget=touchScene ? 1_450_000 : 2_600_000;
 const bufferSizeLimit=renderer.capabilities?.maxTextureSize||Infinity;
 const act=makeBellAct(orbitAt),bell=makeBell(T,camera);
 let handBellDrag=0;
 wakeHUD();
 const dial=$('#daylight'),dayText=$('#daylight-label');
 const timeOfDay=()=>{const n=100-Number(dial.value),period=n<25?'夜晚':n<74?'黄昏':'白天';dayText.value=period;dial.setAttribute('aria-valuetext',period);env.setDaylight?.(n/100);starIntro.setDaylight?.(n/100)};
 dial.addEventListener('input',timeOfDay);timeOfDay();
 const timePanel=$('#time-control'),experience=$('#experience');timePanel.hidden=false;experience.hidden=false;
 const {audio,audioAvailable,audioCredits}=soundtrack;
 const soundPosition=new T.Vector3();
 let soundFrame={phase:s.phase,flightProgress:0};

 experience.onclick=()=>{timePanel.open=false;canvas.focus();};
 document.addEventListener('pointerdown',e=>{if(timePanel.open&&!timePanel.contains(e.target))timePanel.open=false});
 document.addEventListener('keydown',e=>{if(timePanel.open&&e.key==='Escape'){timePanel.open=false;timePanel.querySelector('summary').focus()}});

 const world=makeWorldBuild(T,scene,env.buildLayers||[],{density:innerWidth<700?.65:1});
 let aspect=1,portrait=false,age=0,last=0,frames=0,stamp='',pixelRatio=1,slow=0,manualZoom=1,launchZoom=1,pullZoom=1,orbitPhase=0,showcaseOffset=0,showcaseSeen=-1,lastDpr=0,restSpin=0;
 let touch=null,pinch=null,qaStill=false,resizePending=true;
 let sampledSpin=0,spinVelocity=0,spinAcceleration=0,spinAge=1;
 const clearSpin=()=>{sampledSpin=spinVelocity=spinAcceleration=0;spinAge=1;};
 const pointerSeconds=e=>Number.isFinite(e.timeStamp)?e.timeStamp*.001:performance.now()*.001;
 const orbitActions=$('#orbit-actions'),randomPhoto=$('#random-photo'),bellTap=$('#bell-pull'),bellScreen=new T.Vector3();
 const ray=new T.Raycaster(),pointer=new T.Vector2(),aim=new T.Vector3(),desired=new T.Vector3(),focus=new T.Vector3(),hitZone=new T.Sphere(new T.Vector3(0,2.55,0),2.55);
 const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height]};
 const reading=()=>s.phase==='snow'||s.phase==='letter';
 const canMoveTree=()=>s.phase==='tree'&&!s.lock&&act.pulled<0;
 const canSwingMountedPhotos=()=>interactiveSpin&&s.phase==='tree'&&s.target<.5&&s.open<.002&&act.pulled<0;
 const zoomBy=factor=>{
  if(s.phase==='tree'&&s.target<.5&&act.pulled<0){
   camCtrl.focus=null;
   camCtrl.targetDist=clamp(camCtrl.targetDist/factor,5.6,12.8);
  }else{
   manualZoom=clamp(manualZoom*factor,1,1.75);
  }
 };
 function targetDpr(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
  return Math.min(pixelRatio,Math.sqrt(canvasPixelBudget/(w*h)),bufferSizeLimit/Math.max(w,h));
 }
 function resize(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);aspect=w/h;portrait=aspect<1;camera.aspect=aspect;
  camera.fov=portrait?Math.max(41,2*Math.atan(2.50/(11.7*aspect))*180/Math.PI):40;camera.updateProjectionMatrix();
  lastDpr=targetDpr();renderer.setDrawingBufferSize(w,h,lastDpr);resizePending=false;
  if(fir.pointScale)fir.pointScale.value=Math.max(.56,lastDpr*h/720);
 }
 const dprBudget=touchScene||innerWidth>=700 ? 1.8 : 1.5;
 pixelRatio=Math.min(devicePixelRatio||1,dprBudget);window.addEventListener('resize',()=>{resizePending=true});
 function rig(dt){const fly=s.phase==='flight'?clamp(seq.motionProgress?.(s.sleigh)??s.sleigh):0;const wobble=s.reduced?0:Math.exp(-(((fly-.69)*14)**2))*.036;
  const follow=portraitFlightFrame(fly,aspect);
  const n=clamp((s.sleigh+.17)/.14),flightFade=n*n*(3-2*n);
  const k=clamp(act.pulled/.95),reframe=k*k*(3-2*k);
  const freeRoom=s.phase==='tree'&&s.target<.5&&s.open<.12&&act.pulled<0;
  const z=freeRoom?1:s.phase==='tree'?(act.pulled>=0?1+(pullZoom-1)*(1-reframe):manualZoom):s.phase==='flight'?1+(launchZoom-1)*(1-flightFade):1;
  if(camera.zoom!==z){camera.zoom=z;camera.updateProjectionMatrix();}
  const smooth=1-Math.exp(-dt*5.8);
  if(sceneStyle==='aurora'){
   camCtrl.focus=null;
   const camSt=aurora.getCameraState?.(portrait);
   if(camSt){
    desired.copy(camSt.pos);
    aim.copy(camSt.aim);
   }else{
    desired.set(0,2.38,portrait?13.6:11.45);
    aim.set(portrait?0:0.36,2.55,0);
   }
   camera.position.lerp(desired,smooth);
   camCtrl.aimPos.lerp(aim,smooth);
   camera.lookAt(camCtrl.aimPos);
   camera.updateMatrixWorld(true);
   return;
  }
  if(freeRoom){
   if(camCtrl.focus){
    // 视频同款：点击礼盒/摆件时，从斜上方丝滑推近给电影级特写
    const fx=camCtrl.focus.x,fy=camCtrl.focus.y,fz=camCtrl.focus.z;
    const sideSign=fx>=0?-1:1;
    desired.set(clamp(fx+sideSign*1.25,-6.4,6.4),fy+1.55,clamp(fz+3.15,2.2,10.5));
    aim.set(fx,fy,fz);
   }else{
    // 视频同款：平滑阻尼室内轨道环顾 + 俯仰 + 推拉，自动防穿墙
    camCtrl.yaw+=(camCtrl.targetYaw-camCtrl.yaw)*smooth;
    camCtrl.pitch+=(camCtrl.targetPitch-camCtrl.pitch)*smooth;
    camCtrl.dist+=(camCtrl.targetDist-camCtrl.dist)*smooth;
    const pivotY=2.46;
    const horiz=camCtrl.dist*Math.cos(camCtrl.pitch);
    const cx=clamp(Math.sin(camCtrl.yaw)*horiz,-6.8,6.8);
    const cy=clamp(1.72+Math.sin(camCtrl.pitch)*camCtrl.dist,0.75,6.6);
    const cz=clamp(Math.cos(camCtrl.yaw)*horiz,2.2,12.8);
    desired.set(cx,cy,cz);
    aim.set(portrait?0:-.22+Math.sin(camCtrl.yaw)*1.45,pivotY-camCtrl.pitch*.95,0);
   }
  }else{
   // 散开回忆（星海沉浸前推包裹 + 爆散瞬间动感张力）、雪橇绕圈、擦雪读信阶段平滑构图
   camCtrl.focus=null;
   const scatterMode=s.phase==='tree'&&act.pulled<0&&s.open>.004;
   const openK=clamp(s.open);
   const burstShock=scatterMode&&!s.reduced?Math.sin(openK*Math.PI):0;
   const scatterPush=scatterMode?(-1.55*openK+burstShock*0.62):0;
   const shockShake=burstShock*0.045;
   desired.set(
    Math.sin(age*.29)*wobble+Math.sin(age*26)*shockShake,
    1.86+(scatterMode?0.26*openK:0)+Math.cos(age*67)*wobble+Math.cos(age*31)*shockShake,
    11.7+follow.pullBack+scatterPush
   );
   aim.set(portrait?follow.aimX:(scatterMode?0:-.39),2.48+(scatterMode?0.08*openK:0),0);
  }
  camera.position.lerp(desired,smooth);
  camCtrl.aimPos.lerp(aim,smooth);
  camera.lookAt(camCtrl.aimPos);
  camera.updateMatrixWorld(true);}
 camera.position.set(0,1.86,11.7);rig(1);
 const canCatchPhoto=()=>s.phase==='tree'&&s.target>.5&&act.pulled<0&&!book.open&&!$('#wish-studio')?.open&&photos.items.length>0;
 let randomSet=[],randomRemaining=[],lastRandom=-1;
 function display(){
  if(sceneStyle==='aurora'){
   const ak='aurora';if(stamp===ak)return;stamp=ak;canvas.dataset.phase='aurora';
   $('#hint').textContent='✨ christmas_tree.py 极客冰晶树（风格二）· 拖动 360° 旋转 · 体验 4 步手势 · 比✌️或点顶部返回木屋';
   $('#mode').hidden=true;bellTap.hidden=true;$('#flight-direct').hidden=true;$('#album').hidden=true;
   $('#replay').hidden=true;$('#read').hidden=true;$('#letter-actions').hidden=true;$('#canvas-letter-exit').hidden=true;
   orbitActions.hidden=randomPhoto.hidden=true;viewHint.hidden=true;
   styleToggleBtn.textContent='返回木屋';
   return;
  }
  styleToggleBtn.textContent='极光风格';
  const canPull=s.phase==='tree'&&act.ready()&&act.pulled<0;
  const catchable=canCatchPhoto();orbitActions.hidden=randomPhoto.hidden=!catchable;
  const k=s.phase+'/'+(s.target>.5)+'/'+canPull+'/'+(act.pulled>=0);if(stamp===k)return;stamp=k;canvas.dataset.phase=s.phase;
  const tree=s.phase==='tree',intro=s.phase==='intro',snow=s.phase==='snow',read=s.phase==='letter';
  $('#hint').textContent=snow?'✨ 圣诞老人送来一张祝福卡片 · 点击卡片打开':tree?(act.pulled>=0?'雪橇正破窗而来…':s.target>.5?'点击照片或两指捏住隔空拿取照片 · 握拳收拢星海':'点亮树上的回忆'):'';
  $('#skip-wipe').textContent='打开祝福卡片';
  $('#mode').textContent=intro?'进入雪夜':s.target>.5?'收拢照片':'散开回忆';$('#mode').hidden=!tree&&!intro;$('#mode').classList.toggle('primary',intro);$('#mode').classList.toggle('secondary',!intro);
  bellTap.hidden=!canPull;$('#flight-direct').hidden=!tree;$('#flight-direct').disabled=!tree||act.pulled>=0;$('#mode').disabled=act.pulled>=0;$('#album').hidden=!tree;$('#replay').hidden=!read;
  $('#read').hidden=!read;$('#letter-actions').hidden=!snow;$('#canvas-letter-exit').hidden=!read;
  viewHint.hidden=!(tree&&s.target<.5&&act.pulled<0);
 }
 function rolloverShowcase(){showcaseOffset+=showcaseSeen+1;showcaseSeen=-1;}
 function resetSceneMotion(){
  qaStill=false;touch=pinch=null;restSpin=0;clearSpin();rolloverShowcase();act.reset(true);
  orbitPhase=0;manualZoom=1;pivot.rotation.y=0;camCtrl.reset();seq.resetTrace();
 }
 function renderUI(){stamp='';display();}
 function reset(){
  resetSceneMotion();gifts.resetHidden();s.replay();renderUI();
 }
 function returnToTree(){
  if(!reading())return false;
  resetSceneMotion();launchZoom=pullZoom=1;
  letterPreview.hidden=true;seq.group.visible=false;s.returnTree();if(letterDialog.open)letterDialog.close();
  camera.position.set(0,1.72+Math.sin(DEFAULT_CAM_PITCH)*DEFAULT_CAM_DIST,Math.cos(DEFAULT_CAM_PITCH)*DEFAULT_CAM_DIST);rig(1);renderUI();canvas.focus();
  return true;
 }
 function setSceneStyle(nextStyle,opts={}){
  const targetStyle=nextStyle==='aurora'?'aurora':'cabin';
  if(targetStyle==='aurora'){
   if(book.open)book.close();
   if(gifts.isRevealOpen?.())gifts.closeReveal();
   if(letterDialog.open)letterDialog.close();
   if(reading())returnToTree();
   if(s.target>.5)s.jump(0);
   sceneStyle='aurora';
   aurora.setVisible ? aurora.setVisible(true) : (aurora.root.visible=true);
   env.root.visible=false;
   pivot.visible=false;
   gifts.root.visible=false;
   seq.group.visible=false;
   bell.root.visible=false;
   // 彻底隐藏木屋开场的极光层、开场树组与 DOM 手写字，杜绝叠加过曝与双行文字重影！
   starIntro.root.visible=false;
   starIntro.treeGroup.visible=false;
   const introTitleEl=$('#intro-merry-title');
   if(introTitleEl){introTitleEl.style.opacity='0';introTitleEl.style.visibility='hidden';}
   scene.background.setHex(0x030a14);
   if(scene.fog)scene.fog.density=0.0022;
   if(opts.startManualGrow)aurora.beginManualGrow();
   else if(opts.showBase)aurora.showBase();
   else if(opts.autoGrow!==false)aurora.autoGrowFull(Boolean(opts.withShowcaseRibbon));
  }else{
   sceneStyle='cabin';
   aurora.setVisible ? aurora.setVisible(false) : (aurora.root.visible=false);
   starIntro.root.visible=true;
   env.root.visible=true;
   pivot.visible=true;
   gifts.root.visible=true;
   if(scene.fog)scene.fog.density=0.0105;
   env.applyCabinLighting?.(s.open);
  }
  renderUI();
  window.dispatchEvent(new CustomEvent('winter-style-change',{detail:{style:sceneStyle}}));
  return sceneStyle;
 }
 styleToggleBtn.onclick=()=>{
  if(sceneStyle==='cabin')setSceneStyle('aurora',{autoGrow:true,withShowcaseRibbon:true});
  else setSceneStyle('cabin');
  canvas.focus();
 };
 let sleighLaunchPending=false;
 function frame(now){
  if(sceneFailed)return;
  requestAnimationFrame(frame);
  if(entered&&!qaStill)act.observe(now);
  const elapsed=last?Math.max(0,(now-last)*.001):0,dt=Math.min(.20,elapsed);last=now;if(document.hidden){last=0;return;}
  const modalOpen=book.open||$('#wish-studio')?.open||letterDialog.open||Boolean(gifts.isEditorOpen?.());
  if((!entered||modalOpen)&&frames>0){
   // The picture stays still, but the score still advances between tracks.
   if(entered&&audioAvailable)audio.update(soundFrame);
   return;
  }
  const paused=s.lock||!entered||modalOpen;
  if(!paused){age+=dt;s.tick(dt);}
  if(!paused&&s.phase==='tree'){
   const live=s.target>.5||act.pulled>=0;
   if(s.target>.5)act.start();
   else if(s.open===0&&act.pulled<0&&act.orbitalTime>0){rolloverShowcase();act.orbitalTime=0;}
   const before=act.orbitalTime;
   if(live&&act.tick(dt,touchScene?dt:elapsed)){
    if(realSeq){
     manualZoom=launchZoom=1;s.flight(seq.flightEnd?.());seq.resetTrace?.();
    }else if(!sleighLaunchPending){
     sleighLaunchPending=true;
     ensureSleighLoaded().then(()=>{
      sleighLaunchPending=false;
      if(s.phase==='tree'){manualZoom=launchZoom=1;s.flight(seq.flightEnd?.());seq.resetTrace?.();}
     });
    }
   }
   if(live&&animatedOrbit)orbitPhase+=act.pulled>=0?act.yawSpeed()*dt:orbitAt(act.orbitalTime).angle-orbitAt(before).angle;
  }
  // Quiet assembled-tree turn only. Hold the attained angle across
  // dispersion, so nothing snaps and the independent photo clock is untouched.
  const quietTree=s.phase==='tree'&&idleTurn>0&&!touch&&act.pulled<0;
  const assembled=quietTree&&s.target<.5&&s.open<.002;
  if(!paused){
   restSpin+=(Number(assembled)-restSpin)*(1-Math.exp(-dt*(assembled?1.65:14)));
   if(quietTree&&s.open<.16){const u=clamp(s.open/.16);pivot.rotation.y+=idleTurn*restSpin*dt*(1-u*u*(3-2*u));}
  }
  if(!canSwingMountedPhotos())clearSpin();
  else if(!paused&&dt>0){
   if(!touchScene)spinAge+=elapsed;
   const target=spinAge<.075?sampledSpin:sampledSpin*Math.exp(-(spinAge-.075)*4.6);
   const prior=spinVelocity;
   spinVelocity+=(target-spinVelocity)*(1-Math.exp(-dt*18));
   const force=clamp((spinVelocity-prior)/dt,-38,38);
   spinAcceleration+=(force-spinAcceleration)*(1-Math.exp(-dt*14));
   if(touchScene)spinAge+=dt;
   if(spinAge>1.3&&Math.abs(spinVelocity)<.035)clearSpin();

  }
  const liveRatio=targetDpr();
  if(!paused&&elapsed>slowFrameSeconds)slow+=Math.min(8,elapsed/slowFrameSeconds);
  else slow=Math.max(0,slow-2);
  if(slow>=slowFrameBudget){
   // Count very slow frames too, and lower the current buffer rather than
   // stepping through ratios that the pixel budget already caps.
   if(liveRatio>minimumDpr+.02)pixelRatio=Math.max(minimumDpr,liveRatio*(elapsed>.10 ? .77 : .88));
   slow=0;
  }
  // A drawing buffer resize clears WebGL. Allocate only in the same RAF as draw.
  if(resizePending||lastDpr!==targetDpr())resize();
  rig(dt);
  bell.update(s.phase==='tree'&&act.showTime>=0&&(act.pulled<0||act.physicalPull)?BELL_WAIT+act.showTime:-1,act.pulled,handBellDrag);
  if(bell.root.visible&&act.ready()&&act.pulled<0){
   const anchor=bell.anchor??bell.root.children[0]?.children[0];
   if(anchor){anchor.getWorldPosition(bellScreen).project(camera);
    bellTap.style.left=(((bellScreen.x+1)*50).toFixed(2))+'%';
    bellTap.style.top=(((1-bellScreen.y)*50).toFixed(2))+'%';}
  }
  const t=s.reduced?0:age;
  if(sceneStyle==='aurora'){
   env.update(t,s.world,s.open,true);
   aurora.update(t,lastDpr);
   seq.group.visible=false;
   bell.root.visible=false;
   if(!letterPreview.hidden)letterPreview.hidden=true;
   if(entered&&audioAvailable)audio.update(soundFrame);
   display();
   aurora.renderReflection?.(renderer,scene,camera);
   renderer.render(scene,camera);
   if(frames++===0){$('#loading').hidden=true;canvas.dataset.ready='true';}
   return;
  }
  env.update(t,s.world,s.open,false);world.update(t,s.world,lastDpr*canvas.clientHeight/720);
  const orbitalScale=act.orbitalScale(),turnRate=act.yawSpeed();
  const rhythm=orbitAt(act.orbitalTime);
  const orbitTurn=animatedOrbit&&s.phase==='tree'&&s.open>0?rhythm.turn:undefined;
  const treeTime=touchScene&&s.reduced?age*.72:t;
  fir.update(treeTime,s.open,s.formation,{orbitalScale,turnRate,orbitPhase,spinVelocity,spinAcceleration,dt:paused?0:dt});
  starIntro.update(t,s.formation,s.world,s.open,camera,lastDpr*canvas.clientHeight/720);
  gifts.update(t,paused?0:dt,s.phase,s.formation,s.open);
  const featured=photos.update(t,s.open,s.formation,{camera,portrait,orbitalScale,orbitPhase,orbitTurn,orbitCycle:rhythm.cycle+showcaseOffset,reduced:s.reduced,interactiveSpin,spinVelocity,spinAcceleration,dt:paused?0:dt});
  if(featured&&s.target>.5)showcaseSeen=Math.max(showcaseSeen,rhythm.cycle);
  const film=s.phase==='flight'||reading();seq.group.visible=film;
  // The sleigh is present only in the feature triggered by the viewer.
  if(film)seq.update(s.phase==='flight'?s.sleigh:seq.flightEnd(),canvas.clientHeight,s.phase==='letter'?s.reveal:0,t);
  else{
   if(!letterPreview.hidden)letterPreview.hidden=true;
   seq.setIntro?.(0,t);
  }
  if(entered&&audioAvailable){
   const flying=s.phase==='flight';
   if(flying)seq.rig.getWorldPosition(soundPosition).applyMatrix4(camera.matrixWorldInverse);
   const depth=flying?-soundPosition.z:undefined;
   const pan=flying?clamp(soundPosition.applyMatrix4(camera.projectionMatrix).x,-1,1):undefined;
   soundFrame={phase:s.phase,flightProgress:flying?(seq.motionProgress?.(s.sleigh)??s.sleigh):0,pan,depth};
   audio.update(soundFrame);
  }
  display();canvas.dataset.open=s.open.toFixed(3);canvas.dataset.formation=s.formation.toFixed(3);
  renderer.render(scene,camera);
  if(frames++===0){
   $('#loading').hidden=true;canvas.dataset.ready='true';
   // 首帧立刻呈现画面后，在后台静默预热圣诞老人雪橇模块，做到秒开且随时可召唤破窗！
   setTimeout(()=>{void ensureSleighLoaded();},60);
  }
 }
 galleryItems=()=>photos.items;
 onGalleryOpen=()=>{$('#album').setAttribute('aria-current','page');experience.removeAttribute('aria-current');s.lock=true;};
 onGalleryClose=()=>{s.lock=false;$('#album').removeAttribute('aria-current');experience.setAttribute('aria-current','page');display();};
 randomPhoto.onclick=()=>{
  if(!canCatchPhoto())return;
  if(randomSet.length!==photos.items.length||randomSet.some((item,i)=>item!==photos.items[i])){
   randomSet=photos.items.slice();randomRemaining=[];lastRandom=-1;
  }
  if(!randomRemaining.length)randomRemaining=randomSet.map((_,i)=>i);
  // Don't repeat across reshuffles when two or more photos exist.
  const choices=randomRemaining.length>1?randomRemaining.filter(i=>i!==lastRandom):randomRemaining;
  const picked=choices[Math.floor(Math.random()*choices.length)];
  randomRemaining.splice(randomRemaining.indexOf(picked),1);lastRandom=picked;
  album(picked,randomPhoto);display();
 };
 $('#album').onclick=()=>{timePanel.open=false;album(0,$('#album'))};
 function pullBell(direct=false){
  if(s.phase!=='tree'||s.lock||!act.beginPull(direct))return false;
  void ensureSleighLoaded();
  pullZoom=camera.zoom;s.jump(0);stamp='';display();return true;
 }
 function closeOrbit(){s.jump(0);renderUI();canvas.focus();}
 $('#mode').onclick=()=>{
  if(act.pulled>=0)return;
  if(s.phase==='intro')s.ready();
  else if(s.target>.5)closeOrbit();
  else s.toggle();
 };
 $('#bell-pull').onclick=()=>pullBell();$('#flight-direct').onclick=()=>pullBell(true);$('#replay').onclick=reset;
 let letterOpener=null;
 function openLetter(opener){if(!reading()||letterDialog.open)return;letterOpener=opener;letterDialog.showModal();}
 $('#skip-wipe').onclick=()=>{if(s.phase==='snow'){s.expose(1);renderUI();}else openLetter($('#skip-wipe'));};
 $('#read').onclick=()=>openLetter($('#read'));
 $('#return-tree').onclick=$('#letter-return-tree').onclick=$('#canvas-letter-exit').onclick=returnToTree;
 let dialogTap=null;
 const outsideDialog=e=>{const r=letterDialog.getBoundingClientRect();return e.target===letterDialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 letterDialog.addEventListener('pointerdown',e=>{dialogTap=e.button===0&&outsideDialog(e)?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;});
 letterDialog.addEventListener('pointercancel',()=>{dialogTap=null});
 letterDialog.addEventListener('pointerup',e=>{const tap=dialogTap;dialogTap=null;if(!tap||tap.id!==e.pointerId||!outsideDialog(e)||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)return;if(window.getSelection?.()?.toString())return;returnToTree();});
 letterDialog.addEventListener('close',()=>{if(!sceneFailed&&reading())letterOpener?.focus();letterOpener=null;});
 function trace(a,b){const c=seq.trace?.(...b,...a);if(Number.isFinite(c))s.expose(c)}
 const clientPoint=e=>[e.clientX,e.clientY];
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function capturePointer(id){
  try{canvas.setPointerCapture?.(id);}
  catch(error){if(error.name!=='NotFoundError')throw error;}
 }
 function endPinch(id){
  if(!pinch?.positions.has(id))return false;
  touch=pinch=null;
  return true;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||pinch)return;
  if(touch){
   if(e.pointerType==='touch'&&touch.type==='touch'&&canMoveTree()){
    const second=clientPoint(e);
    pinch={positions:new Map([[touch.id,touch.client],[e.pointerId,second]]),start:Math.max(12,distance(touch.client,second)),zoom:manualZoom};
    capturePointer(e.pointerId);clearSpin();
   }
   return;
  }
  const p=point(e),yaw=pivot.rotation.y;
  capturePointer(e.pointerId);restSpin=0;
  touch={id:e.pointerId,type:e.pointerType,client:clientPoint(e),p,start:p,moved:false,yaw,camYaw:camCtrl.targetYaw,camPitch:camCtrl.targetPitch,previousYaw:yaw,previousAt:pointerSeconds(e),tree:s.phase==='tree',letter:s.phase==='letter'&&s.reveal>.78};
 });
 canvas.addEventListener('dblclick',()=>{
  if(s.phase==='tree'&&s.target<.5&&act.pulled<0)camCtrl.reset();
 });
 canvas.addEventListener('pointermove',e=>{
  if(pinch){
   if(pinch.positions.has(e.pointerId)&&canMoveTree()){
    pinch.positions.set(e.pointerId,clientPoint(e));
    const [a,b]=pinch.positions.values();
    manualZoom=clamp(pinch.zoom*distance(a,b)/pinch.start,1,1.75);
   }
   return;
  }
  if(e.pointerId!==touch?.id)return;
  touch.client=clientPoint(e);
  const p=point(e),d=p[0]-touch.start[0];
  if(Math.hypot(d,p[1]-touch.start[1])>7/Math.min(canvas.clientWidth,canvas.clientHeight))touch.moved=true;
  if(touch.type==='touch'&&s.phase==='intro'&&!s.lock&&Math.abs(d)*canvas.clientWidth>7){
   s.ready();touch.tree=true;
  }
  if(sceneStyle==='aurora'&&touch.moved){
   aurora.rotateBy((p[0]-touch.p[0])*4.2);
   touch.p=p;
   return;
  }
  if(s.phase==='tree'&&touch.tree&&touch.moved){
   if(s.target<.5&&act.pulled<0){
    // 室内合拢状态：拖动鼠标自由上下左右环顾整间木屋（放宽俯仰至 -0.22 ~ 0.62，垂直手感与水平同步跟手）
    camCtrl.focus=null;
    const dy=p[1]-touch.start[1];
    camCtrl.targetYaw=clamp(touch.camYaw-d*1.85,-0.78,0.78);
    camCtrl.targetPitch=clamp(touch.camPitch-dy*1.55,-0.22,0.62);
   }else{
    const yaw=touch.yaw+d*5.0,at=pointerSeconds(e);
    const deltaYaw=yaw-touch.previousYaw;
    if(canSwingMountedPhotos()&&(touch.type!=='touch'||Math.abs(deltaYaw)>.004)){
     const sampleTime=clamp(at-touch.previousAt,.009,.18);
     sampledSpin=clamp(deltaYaw/sampleTime,-12,12);spinAge=0;
    }
    touch.previousYaw=yaw;touch.previousAt=at;pivot.rotation.y=yaw;
   }
  }
  touch.p=p;
 });
 for(const event of ['pointercancel','pointerleave','lostpointercapture'])canvas.addEventListener(event,e=>{if(!endPinch(e.pointerId)&&e.pointerId===touch?.id)touch=null});
 canvas.addEventListener('wheel',e=>{
  if(!canMoveTree()||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
  zoomBy(Math.exp(-Math.max(-140,Math.min(140,d))*.00165));
 },{passive:false});

 canvas.addEventListener('pointerup',e=>{if(endPinch(e.pointerId)||e.pointerId!==touch?.id)return;const was=touch;touch=null;
  if(sceneStyle==='aurora')return;
  if(s.phase==='letter'&&was.letter&&!was.moved){
   const hitsLetter=p=>{pointer.set(p[0]*2-1,p[1]*2-1);ray.setFromCamera(pointer,camera);return seq.letterContains(ray.ray);};
   if(!hitsLetter(was.start)&&!hitsLetter(point(e)))returnToTree();
   return;
  }
  if(s.phase==='snow'&&!was.moved){
   pointer.set(was.p[0]*2-1,was.p[1]*2-1);ray.setFromCamera(pointer,camera);
   if(seq.cardContains?.(ray)){s.expose(1);renderUI();return;}
   return;
  }
  if(was.moved||(s.phase!=='tree'&&s.phase!=='intro')||act.pulled>=0)return;
  pointer.set(was.p[0]*2-1,was.p[1]*2-1);ray.setFromCamera(pointer,camera);
  if(bell.hit(ray)&&pullBell())return;
  if(s.phase!=='tree')return;
  if(s.target<.5&&gifts.handleCanvasClick(e.clientX,e.clientY))return;
  if(s.target<.5&&camCtrl.focus){camCtrl.focus=null;return;}
  const pickedPhoto=photos.pick(ray);
  if(pickedPhoto>=0){photos.inspectPhoto(pickedPhoto);return;}
  if(photos.isInspecting?.()){photos.closeInspect();return;}
  if(s.target>.5||!act.running||ray.ray.intersectSphere(hitZone,focus))s.toggle();
 });
 document.addEventListener('keydown',e=>{
  if(!entered||sceneFailed||letterDialog.open||audioCredits.open||book.open||$('#wish-studio')?.open)return;
  if(e.key==='Escape'&&sceneStyle==='aurora'){e.preventDefault();setSceneStyle('cabin');return;}
  if(e.key==='Escape'&&photos.closeInspect?.()){e.preventDefault();return;}
  if(e.key==='Escape'&&camCtrl.focus){e.preventDefault();camCtrl.focus=null;return;}
  if(e.key==='Escape'&&returnToTree()){e.preventDefault();return;}
  if(e.key==='Escape'&&s.target>.5&&canMoveTree()){e.preventDefault();closeOrbit();return;}
  if(e.target!==canvas&&e.target!==document.body)return;
  if(s.phase==='tree'&&act.pulled<0&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();s.toggle()}
  else if(s.phase==='snow'&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();s.expose(1);renderUI();}
  else if(e.target===canvas&&canMoveTree()&&!e.ctrlKey&&!e.metaKey){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    if(s.target<.5){camCtrl.focus=null;camCtrl.targetYaw=clamp(camCtrl.targetYaw+(e.key==='ArrowLeft'?-0.14:0.14),-0.78,0.78);}
    else pivot.rotation.y+=e.key==='ArrowLeft'?-.18:.18;
   }
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    if(s.target<.5){e.preventDefault();camCtrl.focus=null;camCtrl.targetPitch=clamp(camCtrl.targetPitch+(e.key==='ArrowUp'?0.10:-0.10),-0.22,0.62);}
   }
   if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();zoomBy(e.key==='-'?1/1.12:1.12);}
  }
 });
 document.addEventListener('visibilitychange',()=>{last=0;slow=0;});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();audio.dispose();$('#sound-toggle').hidden=true;failure('WebGL context lost')});
 personal.bridge={photos:x=>photos.replace(x),letter:x=>seq.setLetter?.(x),preview:reset};
 window.winterGestureBridge={
  getState:()=>({
   entered,
   sceneStyle,
   auroraProgress:aurora.getProgress(),
   phase:s.phase,
   open:s.open,
   target:s.target,
   formation:s.formation,
   manualIntro:Boolean(s.manualIntro),
   pulled:act.pulled,
   bellReady:act.ready(),
   bookOpen:book.open,
   letterDialogOpen:letterDialog.open,
   studioOpen:Boolean($('#wish-studio')?.open),
   giftRevealOpen:Boolean(gifts.isRevealOpen?.()),
   giftEditorOpen:Boolean(gifts.isEditorOpen?.()),
   photoCount:photos.items.length,
  }),
  // === 双风格切换 & 风格二（极光冰晶树 + 视频一完整 7 步手势）专属控制接口 ===
  enterAuroraStyle:(opts={})=>{
   setSceneStyle('aurora',opts);
   return opts.startManualGrow
    ?'✨ 已切换至极光冰晶树 · 转动食指亲手画出圣诞树！'
    :'✨ 已切换至风格二 · 极光冰晶雪夜圣诞树';
  },
  exitAuroraStyle:()=>{
   if(sceneStyle!=='aurora')return '';
   setSceneStyle('cabin');
   return '🏠 已返回温暖圣诞木屋客厅';
  },
  auroraShowBase:(forceReset=false)=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{showBase:true});
   else return aurora.showBase(forceReset);
   return '🖐️ ① 冰湖发光同心星轨底座已点亮 · 接着「一掌一指转圈」画极光树！';
  },
  auroraBeginGrow:()=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{startManualGrow:true});
   else aurora.beginManualGrow();
   return '✨ 极光树就绪 · 转动食指亲手画出极光冰晶圣诞树！';
  },
  auroraStepGrow:(delta)=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{startManualGrow:true});
   return aurora.stepGrow(delta);
  },
  auroraAutoGrow:()=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{autoGrow:true});
   else aurora.autoGrowFull();
   return '✨ 五角星螺旋升空 · 编织极光冰晶圣诞树！';
  },
  auroraLightTopStar:()=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{autoGrow:true});
   return aurora.lightTopStar();
  },
  auroraWrapRibbon:(side=0)=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{autoGrow:true});
   return aurora.wrapRibbon(side);
  },
  auroraCycleMood:()=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{autoGrow:true});
   return aurora.cycleMood?.()||'';
  },
  auroraDropGifts:()=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{autoGrow:true});
   return aurora.dropCrystalGifts();
  },
  auroraSprinkleSnow:()=>{
   if(sceneStyle!=='aurora')setSceneStyle('aurora',{autoGrow:true});
   return aurora.sprinkleSnow();
  },
  auroraRotateByHand:(deltaYaw)=>{
   if(sceneStyle==='aurora')aurora.rotateBy(deltaYaw);
  },
  isGiftRevealOpen:()=>Boolean(gifts.isRevealOpen?.()),
  closeGiftReveal:()=>{
   if(!gifts.isRevealOpen?.())return '';
   gifts.closeReveal();
   camCtrl.focus=null;
   return '已隔空收下惊喜并关闭弹窗';
  },
  beginHandDrawTree:()=>{
   if(book.open)book.close();
   if(gifts.isRevealOpen?.())gifts.closeReveal();
   if(letterDialog.open)letterDialog.close();
   if(reading())returnToTree();
   resetSceneMotion();
   gifts.resetHidden();
   s.beginManualIntro();
   renderUI();
   return '一指一掌已就绪 · 转动食指亲手画出圣诞树！';
  },
  stepHandDrawTree:(delta)=>{
   const f=s.advanceManualIntro(delta);
   renderUI();
   return f;
  },
  endHandDrawTree:()=>{
   s.releaseManualIntro();
   renderUI();
  },
  scatter:()=>{
   if(book.open)book.close();
   if(letterDialog.open)letterDialog.close();
   if(reading())returnToTree();
   if(act.pulled>=0)return '雪橇正在赶来…';
   if(s.phase==='intro')s.ready();
   s.jump(1);renderUI();
   return '散开回忆 · 照片自动飞近特写';
  },
  gatherTree:()=>{
   if(book.open){book.close();return '已合上相册';}
   if(letterDialog.open){letterDialog.close();returnToTree();return '已返回圣诞树';}
   if(reading()){returnToTree();return '已返回圣诞树';}
   if(s.phase==='intro'){s.ready();renderUI();return '落雪圣诞树已呈现';}
   if(act.pulled>=0)return '雪橇正在赶来…';
   closeOrbit();
   return '收拢照片 · 汇聚写实圣诞树';
  },
  replayIntro:()=>{
   if(s.phase==='intro')return ''; // 正在画树播放期间锁定防打断，避免重复重置卡住
   if(book.open)book.close();
   if(letterDialog.open)letterDialog.close();
   if(reading())returnToTree();
   reset();
   return '食指画圈施法 · 启动五角星螺旋画树！';
  },
  pullSleighBell:()=>{
   handBellDrag=0;
   if(book.open)book.close();
   if(letterDialog.open)letterDialog.close();
   if(s.phase==='intro')s.ready();
   if(s.phase==='flight'||reading())return '圣诞老人正在送信途中';
   const ok=pullBell(!act.ready());
   return ok?'已拉下吊牌 · 圣诞老人驾雪橇破窗而来':'雪橇正在准备中…';
  },
  getBellScreenPos:()=>{
   if(sceneStyle!=='cabin'||s.phase!=='tree'||act.pulled>=0||!bell.root.visible)return null;
   const anchor=bell.anchor??bell.root.children[0]?.children[0];
   if(!anchor)return null;
   anchor.getWorldPosition(bellScreen).project(camera);
   return {x:(bellScreen.x+1)*0.5,y:(1-bellScreen.y)*0.5,ready:act.ready()};
  },
  setBellDrag:(v)=>{
   handBellDrag=clamp(Number(v)||0,0,1);
  },
  openCloseupOrNext:()=>{
   if(s.phase==='snow'){s.expose(1);renderUI();return '打开圣诞老人的祝福卡片';}
   if(s.phase==='letter'){openLetter($('#read'));return '展开完整来信';}
   if(book.open){album(galleryIndex+1);return `相册特写 ${galleryIndex+1} / ${photos.items.length}`;}
   env.triggerStarPulse?.();
   if(!photos.items.length)return '点亮树顶星芒';
   if(s.phase==='intro')s.ready();
   if(s.target>.5){randomPhoto.click();return '抓拍照片特写';}
   album(galleryIndex,canvas);
   return `星芒点亮 · 照片特写 ${galleryIndex+1} / ${photos.items.length}`;
  },
  // === 新增：双手捏起礼盒松开拆箱 + 视频全部魔法动作 ===
  grabGift:(nx,ny)=>{
   if(book.open)book.close();
   if(s.phase==='intro')s.ready();
   if(s.phase!=='tree')return '';
   if(s.target>.5)closeOrbit();
   return gifts.grabClosedGift(nx,ny);
  },
  moveGrabbedGift:(nx,ny)=>{
   gifts.moveGrabbedGift(nx,ny);
  },
  releaseGrabbedGift:()=>{
   return gifts.releaseAndOpenGrabbedGift();
  },
  aimGiftByScreen:(nx,ny)=>{
   if(s.phase==='intro')return null;
   if(s.phase!=='tree'||s.target>.5)return null;
   return gifts.aimGiftByScreen(nx,ny);
  },
  clearAimedGift:()=>{gifts.clearAimedGift();},
  openAimedGift:()=>{return gifts.openAimedGift();},
  isHoldingGift:()=>gifts.isHoldingGift(),
  // === 新增：散开星海状态下隔空手势捏取放大 3D 照片端详 & 松手放回 ===
  aimPhotoByScreen:(nx,ny)=>{
   if(s.phase!=='tree'||s.target<.5||s.open<.22)return null;
   return photos.aimPhotoByScreen(nx,ny);
  },
  grabPhotoByScreen:(nx,ny)=>{
   if(book.open)book.close();
   if(s.phase!=='tree'||s.target<.5||s.open<.22)return null;
   return photos.grabPhotoByScreen(nx,ny);
  },
  moveHeldPhoto:(nx,ny)=>{
   return photos.moveHeldPhoto(nx,ny);
  },
  releaseHeldPhoto:()=>{
   return photos.releaseHeldPhoto();
  },
  isHoldingPhoto:()=>photos.isHoldingPhoto(),
  dropGifts:()=>{
   if(book.open)book.close();
   if(reading())returnToTree();
   if(s.phase==='intro')s.ready();
   if(s.target>.5)closeOrbit();
   gifts.triggerDrop(true);
   return '双手张开 · 圣诞树重新掉落 4 个写实礼盒';
  },
  ribbonMagic:()=>{
   if(s.phase==='intro')s.ready();
   if(reading())returnToTree();
   env.triggerRibbonMagic?.();
   return '1 指星光魔法 · 璀璨星光彩带缠绕圣诞树';
  },
  snowMagic:()=>{
   if(s.phase==='intro')s.ready();
   env.triggerSnowMagic?.();
   return '撒雪魔法 · 漫天大雪与金色星屑倾泻飘落';
  },
  starSparkle:()=>{
   env.triggerStarPulse?.();
   if(s.phase==='snow'){s.expose(1);renderUI();return '打开圣诞老人的祝福卡片';}
   return '树顶金星璀璨闪烁';
  },
  stepAlbum:(delta)=>{
   if(!book.open)return false;
   album(galleryIndex+delta);
   return `相册特写 ${galleryIndex+1} / ${photos.items.length}`;
  },
  rotateTreeByHand:(deltaYaw,dtSec,deltaPitch=0)=>{
   if(!entered||s.phase!=='tree'||s.lock||act.pulled>=0||book.open||$('#wish-studio')?.open)return;
   if(Math.abs(deltaYaw)<.0005&&Math.abs(deltaPitch)<.0005)return;
   restSpin=0;
   if(s.target<.5){
    camCtrl.focus=null;
    camCtrl.targetYaw=clamp(camCtrl.targetYaw-deltaYaw*0.36,-0.78,0.78);
    camCtrl.targetPitch=clamp(camCtrl.targetPitch+deltaPitch*0.36,-0.22,0.62);
   }else{
    pivot.rotation.y+=deltaYaw;
    if(canSwingMountedPhotos()){
     const sampleTime=clamp(dtSec,.012,.16);
     sampledSpin=clamp(deltaYaw/sampleTime,-11,11);
     spinAge=0;
    }
   }
  },
  wipeSnowAt:(prevPt,currPt)=>{
   if(!entered||s.phase!=='snow')return false;
   trace(prevPt,currPt);
   return true;
  },
 };
 if(personal.photos?.length)personal.bridge.photos(personal.photos);
 personal.bridge.letter(personal.letter);
 canvas.dataset.engine='Three.js r'+T.REVISION;
 // Local regression runner only, omitted unless explicitly requested.
 const qaParams=new URLSearchParams(location.search);
 if(qaParams.get('qa')==='1'){
  const seek=(phase='tree',v=0)=>{qaStill=true;s.lock=true;age=8;act.reset();s.replay();s.t=0;s.phase=phase;s.world=1;s.formation=1;s.open=s.target=0;
   if(phase==='intro'){s.world=clamp(v);s.formation=clamp((v-.44)/.52)}
   if(phase==='orbit'||phase==='bell'||phase==='bell-closed'){s.phase='tree';s.open=s.target=phase==='bell-closed'?0:1;if(phase!=='orbit'){act.start();act.time=Math.max(BELL_WAIT,v);act.showTime=act.time-BELL_WAIT}}
   if(phase==='flight')s.sleigh=seq.playbackProgress?.(clamp(v,-.17,1))??clamp(v,-.17,1);
   if(phase==='snow'||phase==='letter'){s.sleigh=seq.flightEnd?.()??1;seq.resetTrace?.()}
   if(phase==='snow'&&v>0){for(let j=0;j<v*12;j++)seq.trace?.(.68,.21+j*.043,.37,.22+j*.043,.047)}
   if(phase==='letter')s.reveal=v||1;
   stamp='';display();};
  window.winterQA={renderer,scene,camera,s,seq,photos,env,act,bell,audio,seek,reset,get orbitPhase(){return orbitPhase},play:()=>{qaStill=false;act.startedAt=performance.now()-act.time*1000;s.lock=false;}};
  if(qaParams.has('phase'))seek(qaParams.get('phase'),Number(qaParams.get('at')||0));
 }
 display();
 requestAnimationFrame(frame);
}
// 直接进入极光五角星画树开场动画（移除信封弹窗，尝试自动开启声音，并在首次点击/按键时无感解锁）
soundtrack.requestSound();
requestAnimationFrame(()=>setTimeout(()=>{
 try{launch()}catch(e){failure(e)}
},0));
