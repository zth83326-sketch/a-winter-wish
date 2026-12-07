// Plays the recordings embedded for offline use, with browser-controlled autoplay.
// 异步懒加载 1.8MB audio-recordings.js，彻底消除首屏白屏/黑屏解析阻塞！
let wishAudioMediaCache = null;
let mediaLoadPromise = null;
export function loadWishAudioMedia() {
 if (wishAudioMediaCache) return Promise.resolve(wishAudioMediaCache);
 if (!mediaLoadPromise) {
  mediaLoadPromise = import('./audio-recordings.js').then((m) => {
   wishAudioMediaCache = m.wishAudioMedia || {};
   return wishAudioMediaCache;
  }).catch(() => ({}));
 }
 return mediaLoadPromise;
}

const wishAudioClamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const wishBellEntryOffset=2.27; // first close double-jingle in the licensed harness recording
const wishSnowCue=.605; // runner contact/plume onset in sleigh-sequence.js geometry clock
const wishTurnStart=.465,wishTurnEnd=.856,wishScorePause=.72;
const wishAudioEase=(a,b,x)=>{const v=wishAudioClamp((x-a)/(b-a));return v*v*(3-2*v);};
function wishAudioDecode(ctx,asset){
 const input=globalThis.atob(asset),bytes=new Uint8Array(input.length);
 for(let i=0;i<input.length;i++)bytes[i]=input.charCodeAt(i);
 return new Promise((resolve,reject)=>{
  try{ctx.decodeAudioData(bytes.buffer,resolve,reject)?.then?.(resolve,reject);}
  catch(e){reject(e);}
 });
}
// Follow the sleigh from its actual offscreen lead-in rather than waiting
// until it reaches the foreground. Geometry and camera depth both inform gain.
export function wishSleighDynamics(p,pan,depth){
 const approach=wishAudioEase(.07,.64,p);
 const near=Number.isFinite(depth)&&depth>0?wishAudioEase(16.2,6,depth):approach;
 const proximity=.55*approach+.45*near;
 const arrival=wishAudioEase(-.171,-.095,p);
 const bellArrival=wishAudioEase(-.171,-.130,p);
 const glideArrival=wishAudioEase(-.171,-.106,p);
 const departure=1-wishAudioEase(.81,.975,p);
 const fallback=-.89+1.34*wishAudioEase(-.1,.37,p)+.36*wishAudioEase(.38,.60,p)-1.63*wishAudioEase(.68,.99,p);
 const contact=1-.37*wishAudioEase(.22,.40,p)+.37*wishAudioEase(.49,.64,p);
 const digging=wishAudioEase(wishSnowCue,wishSnowCue+.037,p)*(1-wishAudioEase(.76,.925,p));
 return {
  bell:bellArrival*departure*(.71+.12*proximity),
  glide:glideArrival*departure*(.29+.232*proximity)*contact*(1-.34*digging),
  drift: .98*digging,
  music:1-.21*arrival*(1-wishAudioEase(.84,.975,p)),
  pan:wishAudioClamp(Number.isFinite(pan)?pan*.93:fallback,-1,1)
 };
}

export function makeWishAudio(options={}){
 let ctx,master,headroom,music,letterGain,bellGain,bellPresence,slideGain,driftGain,panner,album,letterTrack,actualBells,actualSlide,actualDrift,musicVoice,letterVoice,bellVoice,slideVoice,driftVoice,bootPromise,pauseTimer=null;
 let driftPlayed=false,disposed=false,muted=false,hidden=false,wasFlight=false,lastProgress=-1,bellReadyAt=0;
 let inPass=false,turnCueSent=false,letterPending=false,nextScoreAt=0;
 const history=new WeakMap(),musicLevel=.45;
 function glide(param,value,duration){
  if(!param||history.has(param)&&(history.get(param)===value||value!==0&&Math.abs(history.get(param)-value)<.004))return;
  const t=ctx.currentTime;history.set(param,value);
  try{if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);else param.cancelScheduledValues(t);}catch{}
  param.setTargetAtTime(value,t,duration);
 }
 function fadeMaster(){if(ctx)glide(master?.gain,muted||hidden?0:.88,.043);}
 function stopBells(){
  if(!ctx)return;
  glide(bellGain?.gain,0,.024);glide(slideGain?.gain,0,.024);glide(driftGain?.gain,0,.024);
  if(bellVoice){bellReadyAt=ctx.currentTime+.095;try{bellVoice.stop(bellReadyAt);}catch{}bellVoice=null;}
  if(slideVoice||driftVoice){bellReadyAt=ctx.currentTime+.095;try{slideVoice?.stop(bellReadyAt);}catch{}try{driftVoice?.stop(bellReadyAt);}catch{}slideVoice=driftVoice=null;}
  driftPlayed=false;wasFlight=false;lastProgress=-1;
 }
 function sourceFor(buffer,dest,loop,rate=1,clip=null){
  const src=ctx.createBufferSource();src.buffer=buffer;src.loop=loop;if(src.playbackRate)src.playbackRate.value=rate;src.connect(dest);
  src.onended=()=>{try{src.disconnect();}catch{}};
  if(clip){src.loopStart=clip.loopStart;src.loopEnd=clip.loopEnd;}
  src.start(ctx.currentTime+.012,clip?.offset??0);return src;
 }
 function audible(){return ctx?.state==='running'&&!disposed&&!muted&&!hidden;}
 function startMusic(){
  if(!audible()||!album||musicVoice||letterVoice||letterPending||ctx.currentTime<nextScoreAt||(inPass&&turnCueSent))return;
  musicVoice=sourceFor(album,music,true);
  glide(music.gain,musicLevel,.065);
 }
 function startLetterMusic(){
  if(!audible()||!letterPending||!letterTrack)return;
  letterPending=false;
  // The previous voice is already faded by the turn. Keep at most one score.
  for(const old of [musicVoice,letterVoice])if(old){try{old.stop(ctx.currentTime+.012);}catch{}}
  musicVoice=null;
  glide(music.gain,0,.022);
  const voice=letterVoice=sourceFor(letterTrack,letterGain,false);
  glide(letterGain.gain,.52,.028);
  voice.onended=()=>{
   try{voice.disconnect();}catch{}
   if(letterVoice!==voice)return;
   letterVoice=null;glide(letterGain.gain,0,.045);
   nextScoreAt=ctx.currentTime+wishScorePause;
  };
 }
 function prepare(){
  if(ctx)return true;
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!options.ctxFactory&&!C)return false;
  ctx=options.ctxFactory?options.ctxFactory():new C({latencyHint:'interactive'});
  master=ctx.createGain();master.gain.value=0;
  // Hundreds of independent score offsets are possible when the sleigh
  // passes. Protect only exceptional coincident peaks; leave music level intact.
  headroom=ctx.createWaveShaper?.();
  if(headroom){
   const curve=new Float32Array(2049);
   for(let j=0;j<curve.length;j++){const x=j/1024-1,a=Math.abs(x);curve[j]=Math.sign(x)*(a<=.78?a:.78+.18*Math.tanh((a-.78)/.18));}
   headroom.curve=curve;headroom.oversample='2x';master.connect(headroom);headroom.connect(ctx.destination);
  }else master.connect(ctx.destination);
  music=ctx.createGain();music.gain.value=musicLevel;music.connect(master);
  bellGain=ctx.createGain();bellGain.gain.value=0;
  slideGain=ctx.createGain();slideGain.gain.value=0;driftGain=ctx.createGain();driftGain.gain.value=0;
  panner=ctx.createStereoPanner?.();
  // Lift the real harness recording above the music in its leftward opening
  // without touching the slide, scrape, score or their timing.
  bellPresence=ctx.createBiquadFilter?.();
  if(bellPresence){bellPresence.type='highshelf';bellPresence.frequency.value=1550;bellPresence.gain.value=7.5;bellGain.connect(bellPresence);bellPresence.connect(panner||master);}
  else bellGain.connect(panner||master);
  for(const bus of [slideGain,driftGain])bus.connect(panner||master);
  panner?.connect(master);
  letterGain=ctx.createGain();letterGain.gain.value=0;letterGain.connect(master);
  return true;
 }
 function unlock(){
  if(disposed||hidden||muted)return Promise.resolve(false);
  try{
   if(!prepare())return Promise.resolve(false);
   // Try on load, and resume again in a real gesture if autoplay is blocked.
   const restart=ctx.state==='running'?undefined:ctx.resume?.();
   if(!bootPromise){
    bootPromise=loadWishAudioMedia().then(wishAudioMedia=>{
     if(disposed)return false;
     const musicDecode=wishAudioMedia.music?wishAudioDecode(ctx,wishAudioMedia.music).then(b=>{album=b;startMusic();},()=>{}):Promise.resolve();
     const bellDecode=wishAudioMedia.bells?wishAudioDecode(ctx,wishAudioMedia.bells).then(b=>{actualBells=b;},()=>{}):Promise.resolve();
     const slideDecode=wishAudioMedia.slide?wishAudioDecode(ctx,wishAudioMedia.slide).then(b=>{actualSlide=b;},()=>{}):Promise.resolve();
     const driftDecode=wishAudioMedia.drift?wishAudioDecode(ctx,wishAudioMedia.drift).then(b=>{actualDrift=b;},()=>{}):Promise.resolve();
     if(wishAudioMedia.letterMusic)wishAudioDecode(ctx,wishAudioMedia.letterMusic).then(b=>{letterTrack=b;startLetterMusic();},()=>{letterPending=false;startMusic();});
     return Promise.all([musicDecode,bellDecode,slideDecode,driftDecode]).then(()=>Boolean(album||actualBells||actualSlide||actualDrift));
    },()=>false);
   }
   fadeMaster();
   return Promise.all([Promise.resolve(restart),bootPromise]).then(([,ok])=>{
    if(disposed)return false;fadeMaster();startMusic();startLetterMusic();return ok&&ctx.state==='running';
   },()=>false);
  }catch{return Promise.resolve(false);}
 }
 function syncPlayback(){
  if(pauseTimer!==null){globalThis.clearTimeout(pauseTimer);pauseTimer=null;}
  if(!ctx||disposed)return;
  fadeMaster();
  if(hidden||muted){
   stopBells();
   pauseTimer=globalThis.setTimeout(()=>{pauseTimer=null;if((hidden||muted)&&!disposed){try{ctx.suspend?.()?.catch?.(()=>{});}catch{}}},140);
  }else{
   if(ctx.state!=='running'){try{ctx.resume?.()?.then?.(()=>{startMusic();startLetterMusic();},()=>{});}catch{}}
   startMusic();startLetterMusic();
  }
 }
 function setMuted(value){value=Boolean(value);if(value===muted)return;muted=value;syncPlayback();}
 function setHidden(value){value=Boolean(value);if(value===hidden)return;hidden=value;syncPlayback();}
 function update(frame={}){
  if(disposed)return;
  const p=Number(frame.flightProgress),flying=frame.phase==='flight';
  if(flying&&!inPass){inPass=true;turnCueSent=false;}
  if(inPass&&!turnCueSent&&(flying&&p>=wishTurnEnd||!flying&&frame.phase==='snow')&&wishAudioMediaCache?.letterMusic){
   turnCueSent=true;letterPending=true;
  }
  if(!flying)inPass=false;
  if(!audible())return;
  startLetterMusic();startMusic();
  if(!flying||p<-.171||p>=.975||!Number.isFinite(p)){
   if(wasFlight)stopBells();
   if(musicVoice&&!letterPending)glide(music.gain,musicLevel,.09);
   return;
  }
  if(wasFlight&&p<lastProgress-.19)stopBells();
  wasFlight=true;lastProgress=p;
  const d=wishSleighDynamics(p,frame.pan,frame.depth);
  const ready=ctx.currentTime>=bellReadyAt;
  if(actualBells&&!bellVoice&&ready)bellVoice=sourceFor(actualBells,bellGain,true,1,{offset:wishBellEntryOffset,loopStart:.044,loopEnd:7.025});
  if(actualSlide&&!slideVoice&&ready){
   // This is the separate continuous snow-glide recording. Skip its weak
   // pickup, without borrowing any of the later rear-runner scrape.
   slideVoice=sourceFor(actualSlide,slideGain,true,.94,{offset:.64,loopStart:.06,loopEnd:6.46});
  }
  if(actualDrift&&!driftPlayed&&ready&&p>=wishSnowCue&&p<.84){
   driftPlayed=true;driftVoice=sourceFor(actualDrift,driftGain,false,.93);
  }
  if(panner)glide(panner.pan,d.pan,.058);
  if(slideVoice)glide(slideGain.gain,d.glide,p<.04?.043:.072);
  if(driftVoice)glide(driftGain.gain,d.drift,.038);
  if(bellVoice){
   glide(bellGain.gain,d.bell,p<.08?.039:.078);
   glide(bellPresence?.gain,7.5*(1-wishAudioEase(.05,.38,p)),.075);
  }
  // Start fading at the visual yaw onset; the new cue enters as the runner finishes the arc.
  const fade=letterTrack&&!turnCueSent?1-wishAudioEase(wishTurnStart,wishTurnEnd,p):1;
  if(musicVoice)glide(music.gain,musicLevel*d.music*fade,p>=wishTurnStart?.041:.135);
  if(letterVoice&&!turnCueSent)glide(letterGain.gain,.52*fade,.041);
 }
 function dispose(){
  if(disposed)return;disposed=true;
  if(pauseTimer!==null)globalThis.clearTimeout(pauseTimer);
  if(!ctx)return;
  try{master.gain.setValueAtTime(0,ctx.currentTime);musicVoice?.stop();letterVoice?.stop();bellVoice?.stop();slideVoice?.stop();driftVoice?.stop();master.disconnect();ctx.close?.()?.catch?.(()=>{});}catch{}
  album=letterTrack=letterVoice=actualBells=actualSlide=actualDrift=musicVoice=bellVoice=slideVoice=driftVoice=null;
 }
 return {unlock,setMuted,setHidden,update,dispose,isRunning:()=>ctx?.state==='running'};
}
