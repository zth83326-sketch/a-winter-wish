export const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
export function makeState(reduced=false,{touchScene=false}={}){
 const flightSeconds=touchScene ? 6.8 : (reduced ? 3.2 : 6.4);
 let flightLimit=1;
 const s={flightSeconds,t:0,phase:reduced?'tree':'intro',target:0,open:0,formation:reduced?1:0,world:reduced?1:0,sleigh:0,reduced,lock:false,coverage:0,reveal:0,manualIntro:false};
 const go=p=>{s.t=0;s.phase=p};
 const ready=()=>{s.manualIntro=false;go('tree');s.world=s.formation=1};
 function jump(v){if(s.phase==='intro')ready();s.target=clamp(v);if(reduced)s.open=s.target}
 return Object.assign(s,{
  ready,jump,
  returnTree(){s.manualIntro=false;s.target=s.open=s.coverage=s.reveal=s.sleigh=0;s.lock=false;flightLimit=1;ready();},
  toggle(){jump(s.target<.5?1:0)},
  replay(){s.manualIntro=false;s.target=s.open=s.coverage=s.reveal=s.sleigh=0;if(reduced)ready();else{go('intro');s.world=s.formation=0}},
  // 一指一掌「食指实时画圈互动」画树模式：手指不动则停住，每转一圈实时推进 formation 0 -> 1！
  beginManualIntro(){
   s.target=s.open=s.coverage=s.reveal=s.sleigh=0;
   go('intro');
   s.manualIntro=true;
   s.world=1;
   s.formation=0.015;
  },
  advanceManualIntro(delta){
   if(!s.manualIntro||s.phase!=='intro')return s.formation;
   s.formation=clamp(s.formation+Math.max(0,delta),0.015,1);
   if(s.formation>=0.995)ready();
   return s.formation;
  },
  releaseManualIntro(){
   if(!s.manualIntro)return;
   s.manualIntro=false;
   if(s.phase==='intro'){
    // 中途放下手势：如果已经画了超过 35%，顺滑自动接管画完；否则温和复原圣诞树避免卡在半截
    if(s.formation>=0.35){
     // 反算对应的 s.t 使自动续播无缝衔接
     const approxK=Math.max(0.05,Math.min(0.95,s.formation));
     s.t=approxK*6.25;
    }else{
     ready();
    }
   }
  },
  flight(limit=1){if(s.phase!=='tree')return;flightLimit=Number.isFinite(limit)?clamp(limit,1,4):1;go('flight');s.sleigh=-.17;s.coverage=s.reveal=0},
  expose(v){if(s.phase==='snow'){s.coverage=Math.max(s.coverage,clamp(v));if(s.coverage>.64)go('letter');}},
  tick(dt){
   if(s.lock)return;s.t+=dt;
   if(s.phase==='intro'){
    if(s.manualIntro){s.world=1;}
    else{s.world=clamp(s.t/3.8);const k=clamp(s.t/6.25);s.formation=k*k*(3-2*k);if(s.t>=6.4)ready();}
   }
   if(s.phase==='flight'){s.sleigh=clamp(s.t/flightSeconds-.17,-.17,flightLimit);if(s.t>=flightSeconds*(flightLimit+.17)-1e-9){s.sleigh=flightLimit;go('snow')}}
   if(s.phase==='letter')s.reveal=clamp(s.t/.95);
   s.open+=(s.target-s.open)*(1-Math.exp(-6.5*dt));if(Math.abs(s.open-s.target)<.0005)s.open=s.target;
  }
 });
}

// Hold the static framing. Only narrow flight shots follow the right-hand arc.
export function portraitFlightFrame(f,aspect){
 const e=(a,b)=>{const k=clamp((f-a)/(b-a));return k*k*(3-2*k)};
 const amount=clamp((.77-aspect)/.31)*e(.27,.48)*(1-e(.74,.94));
 return {aimX:amount*2.02,pullBack:amount*2.52};
}
