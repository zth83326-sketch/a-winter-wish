/* Winter stationery studio. No external resources; original files never leave this browser. */
;(function(global){
'use strict';
const LIMIT=24,PHOTO_LONG_EDGE=1600,PHOTO_CAPTION_LIMIT=64,defaults={title:'一封冬日来信',recipient:'亲爱的朋友：',body:'这一年，有些瞬间像雪，轻轻落下，却一直没有融化。\n\n把它们挂在这棵树上，送给此刻读信的你。愿你在每一个寒冷的夜晚，都有一盏为你亮着的灯。',signature:'圣诞快乐'};
const bounds={title:48,recipient:60,body:1800,signature:70};
const DRAFT_FORMAT='A Winter Wish Draft',DRAFT_STORE='drafts';
const safeJSON=x=>JSON.stringify(x).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
function normalize(raw={}){
 raw=raw||{};let letter={};for(const k in defaults)letter[k]=typeof raw.letter?.[k]==='string'?raw.letter[k].slice(0,bounds[k]):defaults[k];
 const photos=(Array.isArray(raw.photos)?raw.photos:[]).slice(0,LIMIT).filter(x=>x&&typeof x.src==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z\d+/]+=*$/i.test(x.src)).map(p=>{
  const photo={src:p.src,name:String(p.name||'冬日照片').slice(0,140),w:Math.max(1,Math.min(PHOTO_LONG_EDGE,Number(p.w)||1)),h:Math.max(1,Math.min(PHOTO_LONG_EDGE,Number(p.h)||1))};
  if(typeof p.caption==='string'&&p.caption)photo.caption=p.caption.slice(0,PHOTO_CAPTION_LIMIT);
  return photo;
 });
 return {version:1,mode:raw.mode==='share'?'share':'creator',photos,letter};
}
function openDraftStore(){
 let request;
 try{request=global.indexedDB?.open('A Winter Wish',1)}catch{return null}
 if(!request)return null;
 return new Promise((resolve,reject)=>{
  request.onupgradeneeded=()=>request.result.createObjectStore(DRAFT_STORE);
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>resolve(request.result);
 });
}
function draftTransaction(database,mode,action){
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction(DRAFT_STORE,mode);
  const result=action(transaction.objectStore(DRAFT_STORE));
  transaction.oncomplete=()=>resolve(result);
  transaction.onabort=()=>reject(transaction.error);
 });
}
async function readBackup(file){
 if(file.size>128*1024*1024)throw Error('草稿文件大于 128 MB，无法打开。');
 const value=JSON.parse(await file.text());
 if(value?.format!==DRAFT_FORMAT||value.version!==1||value.mode!=='creator')throw Error('请选择由工作室下载的草稿 JSON。');
 const draft=normalize(value);
 const validLetter=Object.keys(bounds).every(key=>value.letter?.[key]===draft.letter[key]);
 const validPhotos=Array.isArray(value.photos)&&value.photos.length===draft.photos.length&&value.photos.every((photo,i)=>{
  const item=draft.photos[i];
  return photo.name===item.name&&photo.w===item.w&&photo.h===item.h&&
   (photo.caption===undefined||photo.caption===(item.caption??''));
 });
 if(!validLetter||!validPhotos)throw Error('草稿的照片或信件内容不完整。');
 return draft;
}
async function encode(file){
 if(!file||file.size>50*1024*1024||(!/^image\/(jpeg|png|webp)$/i.test(file.type)&&!(file.type===''&&/\.(jpe?g|png|webp)$/i.test(file.name))))throw Error('请选择不超过 50 MB 的 JPG、PNG 或 WebP 图片。');
 let image=null,url=null,c;
 try{
  if(typeof createImageBitmap==='function'){try{image=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}}
  if(!image){url=URL.createObjectURL(file);image=new Image();image.src=url;await image.decode()}
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,scale=Math.min(1,PHOTO_LONG_EDGE/Math.max(w,h));c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
  const ctx=c.getContext('2d',{alpha:false});ctx.fillStyle='#f4f0e7';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,c.width,c.height);
  return {name:file.name.replace(/\.[^.]*$/,'').slice(0,140)||'冬日照片',w:c.width,h:c.height,src:c.toDataURL('image/jpeg',.92)};
 }finally{image?.close?.();if(url)URL.revokeObjectURL(url);if(c){c.width=c.height=1}}
}
const css=`
#wish-open{position:fixed;right:max(24px,env(safe-area-inset-right));top:max(26px,env(safe-area-inset-top));z-index:8;font:12px Georgia,"Songti SC",serif;letter-spacing:.12em;color:#fffcf1;text-shadow:0 1px 5px #332e28;background:rgba(49,48,43,.42);border:1px solid #fff6;border-radius:0;padding:7px 13px;cursor:pointer}
#wish-studio{box-sizing:border-box;position:fixed;inset:0 0 0 auto;margin:0;max-width:100vw;width:420px;height:100dvh;max-height:100dvh;overflow:auto;border:0;border-left:1px solid #c9c4b8;padding:26px 26px 34px;background:#f5f2ea;color:#38392f;text-align:left;font:14px/1.5 system-ui,sans-serif;box-shadow:-14px 0 60px #322d241a;color-scheme:light}
#wish-studio *{box-sizing:border-box}#wish-studio::backdrop{background:#25262058}#wish-studio h2{font:normal 30px/1.2 Georgia,"Songti SC",serif;letter-spacing:.05em;margin:4px 0 20px;color:#3c4138}#wish-studio .kicker{font:10px Georgia,serif;letter-spacing:.24em;color:#767667}#wish-studio .top{display:flex;justify-content:space-between;align-items:center}#wish-studio button{font:inherit;color:inherit;border-radius:0;cursor:pointer;background:none;border:1px solid #bcb9a9;padding:7px 11px}#wish-studio button:disabled{opacity:.4;cursor:default}#wish-studio .x{border:none;font-size:24px;padding:0 5px}
#wish-studio .drop{border:1px dashed #9c9f8b;padding:14px;width:100%;color:#435146;background:#ebece2}#wish-studio .drop.over{border:2px solid #5c6856}#wish-studio .info{font-size:12px;color:#66695d;margin:8px 0}
#wish-studio .rows{max-height:min(38dvh,325px);overflow-y:auto}
#wish-studio .row{display:grid;grid-template-columns:48px minmax(0,1fr);align-items:start;gap:8px;padding:8px 2px;border-bottom:1px solid #d6d4c7}
#wish-studio .row img{width:48px;height:40px;object-fit:contain;background:#e0ddd1}
#wish-studio .photo-line{display:flex;align-items:center;gap:4px;margin-bottom:5px}
#wish-studio .name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
#wish-studio .row button{flex:none;padding:3px 5px;font-size:12px}
#wish-studio label{display:block;margin:12px 0 3px;font-size:12px;letter-spacing:.08em}
#wish-studio input:not([type=file]),#wish-studio textarea{width:100%;display:block;color:#32362d;background:#fffdf8;border:1px solid #cecabb;padding:8px;font:14px/1.55 Georgia,"Songti SC",serif;border-radius:0}
#wish-studio input.photo-caption{padding:6px 8px;font-size:16px}
#wish-studio textarea{resize:vertical;min-height:100px}#wish-studio .actions{display:flex;gap:10px;align-items:center;margin-top:12px}#wish-studio .save{background:#3b4d40;color:#fffcf3;border-color:#3b4d40}#wish-studio .status{min-height:1.5em;color:#63563d;font-size:12px}#wish-studio :focus-visible,#wish-open:focus-visible{outline:2px solid #875730;outline-offset:2px}
#wish-studio .draft-tools{border-top:1px solid #d6d4c7;padding:8px 0 0}#wish-studio .draft-tools .actions{flex-wrap:wrap;gap:6px;margin-top:6px}#wish-studio .draft-tools button{font-size:12px;padding:5px 8px}#wish-studio .draft-confirm{margin-top:10px;padding:0 10px 10px;background:#ece8dd;display:flow-root}
@media(max-width:600px){#wish-open{top:18px;right:15px}#wish-studio{padding:max(18px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left))}}
`;
function init({onPhotos=()=>{},onLetter=()=>{},onPreview=()=>{},buildHTML,data,opener}={}){
 let raw=data;
 if(raw===undefined){const tag=document.getElementById('wish-data');if(tag)raw=JSON.parse(tag.textContent)}
 const state=normalize(raw);
 const getData=()=>({...state,photos:state.photos.map(p=>({...p})),letter:{...state.letter}});
 const emitPhotos=()=>onPhotos(state.photos.map(p=>({...p}))),emitLetter=()=>onLetter({...state.letter});
 emitPhotos();emitLetter();
 if(state.mode==='share')return {getData};
 const el=(name,txt,cls)=>{let n=document.createElement(name);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
 const style=el('style',css);document.head.append(style);
 const open=opener||el('button','定制信件 / 上传照片');if(!opener){open.id='wish-open';document.body.append(open)}
 const dialog=el('dialog');dialog.id='wish-studio';dialog.setAttribute('aria-labelledby','wish-heading');document.body.append(dialog);
 const top=el('div',undefined,'top'),close=el('button','×','x');close.setAttribute('aria-label','关闭创作设置');top.append(el('small','A WINTER WISH  /  ATELIER','kicker'),close);const heading=el('h2','写一封冬日来信');heading.id='wish-heading';dialog.append(top,heading);
 const drop=el('button','＋  选择或拖入（最多 '+LIMIT+' 张照片）','drop'),count=el('p','','info'),rows=el('div',undefined,'rows'),input=el('input'),replaceInput=el('input');
 for(const f of [input,replaceInput]){f.type='file';f.accept='image/jpeg,image/png,image/webp';f.hidden=true}input.multiple=true;dialog.append(drop,input,replaceInput,count,rows);
 const fields={};for(const [key,label] of Object.entries({title:'信件标题',recipient:'收信人',body:'正文',signature:'落款'})){const l=el('label',label),f=el(key==='body'?'textarea':'input');fields[key]=f;l.htmlFor=f.id='wish-'+key;f.maxLength=bounds[key];f.value=state.letter[key];f.addEventListener('input',()=>{state.letter[key]=f.value;emitLetter();estimate();persistDraft();syncControls()});dialog.append(l,f)}
 const size=el('p','','info'),status=el('p','','status');status.setAttribute('role','status');const actions=el('div',undefined,'actions'),preview=el('button','从头预览'),save=el('button','导出分享 HTML','save');actions.append(preview,save);dialog.append(size,actions,status);
 const tools=el('div',undefined,'draft-tools'),draftStatus=el('p','','info'),draftActions=el('div',undefined,'actions');
 const downloadDraft=el('button','下载草稿'),uploadDraft=el('button','打开草稿'),clearDraft=el('button','清除草稿'),draftInput=el('input');
 draftStatus.id='wish-draft-state';draftInput.id='wish-draft-file';draftInput.type='file';draftInput.accept='.json,application/json';draftInput.hidden=true;
 const confirmation=el('div',undefined,'draft-confirm'),confirmText=el('p','','info'),confirm=el('button','确认'),cancel=el('button','取消');
 confirmation.hidden=true;confirmation.append(confirmText,confirm,cancel);draftActions.append(downloadDraft,uploadDraft,clearDraft);tools.append(draftStatus,draftActions,draftInput,confirmation);dialog.append(tools);
 let busy=false,rep=-1,baseBytes=0,photoBytes=0,photoCaptionTimer=0;
 const database=openDraftStore(),key=global.location?.pathname||'creator';
 const letterKey=[key,'letter'],photosKey=[key,'photos'];
 const initial=normalize(raw),photoButtons=[];
 const noStorage='此浏览器无法自动保存草稿。可下载草稿备份。';
 let restoring=!!database,canSave=false,disposed=false,hasLocalDraft=false;
 let unsaved=false,photosDirty=false,deleteDraft=false,saving=false,confirmAction=null,confirmOpener=null;
 draftStatus.textContent=restoring?'正在读取本机草稿…':noStorage;
 const payload=()=>safeJSON({...state,mode:'share'});
 const blocked=()=>busy||restoring;
 const hasEdits=()=>state.photos.length!==initial.photos.length||state.photos.some((photo,i)=>{
  const first=initial.photos[i];
  return photo.src!==first?.src||photo.name!==first?.name||photo.caption!==first?.caption;
 })||Object.keys(bounds).some(k=>state.letter[k]!==initial.letter[k]);
 function syncControls(){
  const disabled=blocked();
  for(const field of Object.values(fields))field.disabled=restoring;
  for(const [button,unavailable] of photoButtons)button.disabled=disabled||unavailable;
  drop.disabled=disabled||state.photos.length>=LIMIT;
  preview.disabled=save.disabled=downloadDraft.disabled=uploadDraft.disabled=disabled;
  clearDraft.disabled=disabled||(!hasLocalDraft&&!hasEdits());
 }
 function persistDraft(photosChanged=false,remove=false){
  if(!canSave||disposed)return;
  photosDirty=photosDirty||photosChanged;
  deleteDraft=remove;
  unsaved=true;
  if(!saving)void flushDraft();
 }
 async function flushDraft(){
  saving=true;
  let message='正在保存本机草稿…';
  draftStatus.textContent=message;
  while(unsaved&&!disposed){
   const writePhotos=photosDirty,remove=deleteDraft;
   const photos=writePhotos?state.photos.slice():null,letter={...state.letter};
   unsaved=photosDirty=false;
   try{
    await draftTransaction(await database,'readwrite',store=>{
     if(remove){store.delete(photosKey);store.delete(letterKey);return}
     if(photos)store.put(photos,photosKey);
     store.put(letter,letterKey);
    });
    hasLocalDraft=!remove;
    message=remove?'本机草稿已清除。':'已保存到此浏览器';
   }catch{
    photosDirty=photosDirty||writePhotos;
    message='本机草稿保存失败。可下载草稿备份。';
   }
  }
  saving=false;
  if(!disposed){draftStatus.textContent=message;syncControls()}
 }
 async function restoreDraft(){
  try{
   const saved=await draftTransaction(await database,'readonly',store=>({letter:store.get(letterKey),photos:store.get(photosKey)}));
   if(disposed)return;
   canSave=true;
   const letter=saved.letter.result,photos=saved.photos.result;
   hasLocalDraft=letter!==undefined||photos!==undefined;
   if(hasLocalDraft)applyDraft(normalize({letter:letter??initial.letter,photos:photos??initial.photos}));
   draftStatus.textContent=hasLocalDraft?'已恢复本机草稿。':'更改会自动保存到此浏览器。';
  }catch{draftStatus.textContent=noStorage}
  finally{restoring=false;if(!disposed)syncControls()}
 }
 function estimate(){const length=new Blob([safeJSON({...state,photos:[],mode:'share'})]).size+photoBytes+baseBytes;size.textContent='分享文件预计 '+(length/1048576).toFixed(2)+' MB · 包含全部照片与信件'}
 async function measure(){if(!buildHTML)return;try{const src=await buildHTML('{}');baseBytes=(src instanceof Blob?src.size:new Blob([src]).size)-2;estimate()}catch{size.textContent='导出时计算实际文件大小'}}
 function paint(){
  count.textContent=state.photos.length+' / '+LIMIT+' 张 · 图片仅在本机处理'+(!state.photos.length?'。未添加时展示冬日插画。':'。');rows.replaceChildren();photoButtons.length=0;
  state.photos.forEach((p,i)=>{
   const row=el('div',undefined,'row'),img=el('img'),name=el('span',p.name,'name');
   const details=el('div'),line=el('div',undefined,'photo-line'),caption=el('input',undefined,'photo-caption');
   img.alt=p.name;img.src=p.src;line.append(name);
   caption.type='text';caption.id='wish-photo-caption-'+i;caption.maxLength=PHOTO_CAPTION_LIMIT;
   caption.placeholder='相框文字（选填）';caption.value=p.caption??'';caption.setAttribute('aria-label','相框文字：'+p.name);
   caption.addEventListener('input',()=>{
    const photo={...state.photos[i]},text=caption.value.slice(0,PHOTO_CAPTION_LIMIT);
    if(text===(photo.caption??''))return;
    if(text)photo.caption=text;else delete photo.caption;
    state.photos[i]=photo;countPhotoBytes();estimate();syncControls();
    clearTimeout(photoCaptionTimer);
    photoCaptionTimer=setTimeout(flushCaptionEdits,280);
   });
   caption.addEventListener('change',flushCaptionEdits);
   photoButtons.push([caption,false]);
   const btn=(s,label,fn,disabled=false)=>{const b=el('button',s);b.title=label;b.setAttribute('aria-label',label+'：'+p.name);b.onclick=fn;line.append(b);photoButtons.push([b,disabled])};
   const move=j=>{[state.photos[i],state.photos[j]]=[state.photos[j],state.photos[i]];changed()};
   btn('↑','上移',()=>move(i-1),i===0);btn('↓','下移',()=>move(i+1),i===state.photos.length-1);btn('换','替换',()=>{rep=i;replaceInput.click()});btn('删','删除',()=>{state.photos.splice(i,1);changed()});
   details.append(line,caption);row.append(img,details);rows.append(row);
  });syncControls();estimate();
 }
 function countPhotoBytes(){photoBytes=state.photos.reduce((n,p)=>n+new Blob([safeJSON({...p,src:''})]).size+p.src.length,0)+Math.max(0,state.photos.length-1)}
 function stopCaptionTimer(){clearTimeout(photoCaptionTimer);photoCaptionTimer=0;}
 function flushCaptionEdits(){if(photoCaptionTimer){stopCaptionTimer();emitPhotos();persistDraft(true);}}
 function changed(){stopCaptionTimer();countPhotoBytes();paint();emitPhotos();persistDraft(true)}
 function applyDraft(draft){
  stopCaptionTimer();
  state.letter={...draft.letter};state.photos=draft.photos.slice();
  for(const [key,field] of Object.entries(fields))field.value=state.letter[key];
  countPhotoBytes();paint();emitLetter();emitPhotos();
 }
 function finishConfirmation(){confirmAction=confirmOpener=null;confirmation.hidden=true}
 function askConfirmation(text,label,action,opener){
  confirmText.textContent=text;confirm.textContent=label;confirmAction=action;confirmOpener=opener;confirmation.hidden=false;cancel.focus?.();
 }
 confirm.onclick=()=>{const action=confirmAction;finishConfirmation();action?.();downloadDraft.focus?.()};
 cancel.onclick=()=>{const opener=confirmOpener;finishConfirmation();opener?.focus?.()};
 dialog.addEventListener('close',finishConfirmation);
 function download(blob,name){
  const url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 downloadDraft.onclick=()=>{
  try{
   download(new Blob([safeJSON({format:DRAFT_FORMAT,...state})],{type:'application/json'}),'A_Winter_Wish_Draft.json');
   status.textContent='已下载草稿。可在工作室打开它继续编辑。';
  }catch{status.textContent='草稿下载失败，请重试。'}
 };
 uploadDraft.onclick=()=>draftInput.click();
 draftInput.onchange=async()=>{
  const file=draftInput.files?.[0];draftInput.value='';
  if(!file||blocked())return;
  finishConfirmation();busy=true;syncControls();
  try{
   let backup;
   try{backup=await readBackup(file)}catch(error){throw error instanceof SyntaxError?Error('草稿文件无法读取，请选择工作室下载的 JSON。'):error}
   const load=()=>{applyDraft(backup);persistDraft(true);status.textContent='草稿已打开，可以继续编辑。';};
   if(hasEdits())askConfirmation('打开这份草稿会替换工作室当前的照片和信件。','替换并打开草稿',load,uploadDraft);
   else load();
  }catch(error){status.textContent=error.message}
  finally{busy=false;syncControls()}
 };
 clearDraft.onclick=()=>askConfirmation('清除会移除本机草稿，并将工作室恢复为初始内容。','清除并重置',()=>{
  applyDraft(initial);persistDraft(true,true);status.textContent='工作室已重置。';
 },clearDraft);
 async function ingest(files,index=-1){
  if(blocked())return;const total=files.length,cap=index>=0?1:LIMIT-state.photos.length,queue=Array.from(files).slice(0,Math.max(0,cap));if(!queue.length){status.textContent='最多可放入 '+LIMIT+' 张照片。';return}
  finishConfirmation();busy=true;syncControls();let ok=0,err=0;
  try{for(const f of queue){
   status.textContent='正在处理 '+(ok+err+1)+' / '+queue.length+'…';
   try{
    const p=await encode(f);
    if(index>=0){
     if(state.photos[index]?.caption)p.caption=state.photos[index].caption;
     state.photos[index]=p;
    }else state.photos.push(p);
    ok++;
   }catch{err++}
  }}
  finally{busy=false;input.value=replaceInput.value='';rep=-1;if(ok)changed();else syncControls();status.textContent='已处理 '+ok+' 张。'+(err?'有 '+err+' 张无法读取，请使用 JPG、PNG 或 WebP。':'')+(total>queue.length?'超出数量限制的照片未加入。':'')}
 }
 input.onchange=()=>ingest(input.files);replaceInput.onchange=()=>ingest(replaceInput.files,rep);drop.onclick=()=>input.click();
 dialog.addEventListener('dragover',e=>{if(e.dataTransfer?.types?.includes('Files')){e.preventDefault();drop.classList.add('over')}});dialog.addEventListener('dragleave',()=>drop.classList.remove('over'));dialog.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');if(e.dataTransfer?.files?.length)ingest(e.dataTransfer.files)});
 open.onclick=()=>{dialog.showModal();if(!baseBytes)measure()};close.onclick=()=>dialog.close();preview.onclick=()=>{flushCaptionEdits();dialog.close();onPreview()};
 dialog.addEventListener('close',flushCaptionEdits);
 save.onclick=async()=>{if(blocked())return;finishConfirmation();busy=true;syncControls();status.textContent='正在封装独立文件…';try{if(!buildHTML)throw Error();const file=await buildHTML(payload());if(!file)throw Error();const blob=file instanceof Blob?file:new Blob([file],{type:'text/html;charset=utf-8'});download(blob,'A_Winter_Wish_Gift.html');status.textContent='已生成 '+(blob.size/1048576).toFixed(2)+' MB 的分享版，可将下载的 HTML 直接发送给对方。'}catch{status.textContent='文件生成失败，请在完整的单文件创作版中重试。'}finally{busy=false;syncControls()}};
 countPhotoBytes();paint();if(database)void restoreDraft();
 return {getData,open:()=>open.click(),close:()=>dialog.close(),dispose:()=>{disposed=true;stopCaptionTimer();database?.then(db=>db.close(),()=>{});dialog.remove();style.remove();if(!opener)open.remove()}};
}
global.WinterPersonalize=Object.freeze({init,normalize,safeJSON,encode,LIMIT});
})(globalThis);
