// A grown Abies. Geometry and particle targets share the same branch surfaces.
export function makeFir(T,parent){
 const root=new T.Group();root.name='Snow-laden Abies';parent.add(root);
 const photoBoughs=[],photoCanopy=new Float32Array(4096);
 parent.userData.photoBoughs=photoBoughs;parent.userData.photoCanopy=photoCanopy;
 const pointScale={value:1}, mobile=globalThis.innerWidth>0&&innerWidth<680;
 const v=(x,y,z)=>new T.Vector3(x,y,z), UP=v(0,1,0), TAU=Math.PI*2;
 let seed=721961;
 const r=()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return (seed>>>0)/4294967296;};
 const lerp=(a,b,t)=>a+(b-a)*t;
 const ease=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
 const color=x=>new T.Color(x);
 const greens=['#102c20','#183a27','#244633','#28503b','#2f5740','#44654e','#4c6b54','#59694b'].map(color);
 const snow=['#6c8490','#a4b4b9','#c5ceca','#e4e7df','#f1f1e8'].map(color);
 const bark=color('#403026'), wire=color('#615747');
 const sections=[],targets=[],lights=[],balls=[];
 const pack=()=>({p:[],n:[],c:[]});
 const twigMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
 const snowMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide});
 const tr=new T.Mesh(new T.CylinderGeometry(.024,.148,5.42,13),new T.MeshStandardMaterial({color:'#443427',roughness:.94}));root.add(tr);
 function tri(b,a,d,e,c,gain=1,normals){
  const n=d.clone().sub(a).cross(e.clone().sub(a));const length=n.length();
  if(length<1e-9)return;
  n.divideScalar(length);let j=0;
  for(const w of [a,d,e]){
   b.p.push(w.x,w.y,w.z);b.c.push(c.r*gain,c.g*gain,c.b*gain);
   const N=normals?.[j++]??n;b.n.push(N.x,N.y,N.z);
  }
 }
 function geometry(b,mat,parent){
  if(!b.p.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
  g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.computeBoundingSphere();
  const m=new T.Mesh(g,mat);parent.add(m);return m;
 }
 function beam(b,a,z,w1,w2,c,sides=4){
   const f=z.clone().sub(a).normalize(), s=f.clone().cross(Math.abs(f.y)>.91?v(1,0,0):UP).normalize();
   const u=s.clone().cross(f), p=[],q=[];
   for(let j=0;j<sides;j++){
    const h=j*TAU/sides, n=s.clone().multiplyScalar(Math.cos(h)).addScaledVector(u,Math.sin(h));
    p.push(a.clone().addScaledVector(n,w1));q.push(z.clone().addScaledVector(n,w2));
   }
   for(let j=0;j<sides;j++){const i=(j+1)%sides;tri(b,p[j],p[i],q[j],c,.72+.15*j);tri(b,q[j],p[i],q[i],c,.72+.15*j);}
 }
 function blade(b,base,tip,side,w,C,bright){
   const bend=base.clone().lerp(tip,.37);bend.y+=w*.87;
   const sw=tip.clone().sub(base).cross(side).cross(tip.clone().sub(base)).normalize().multiplyScalar(w);
   const a=bend.clone().add(sw), d=bend.clone().sub(sw);
   tri(b,base,a,tip,C,bright);tri(b,base,tip,d,C,bright*.81);
 }
 // Organic flattened powder lobes. Normals are continuous through the cap,
 // with a different slope around the skirt to simulate compacted underside.
 function cap(b,center,dir,len,width,depth,C){
  const side=v(-dir.z,0,dir.x), rings=[], wobble=[], M=9;
  for(let i=0;i<M;i++)wobble.push(.85+r()*.28);
  for(let k=0;k<3;k++){
   const R=[1,.70,.34][k], H=[-.07,.66,.95][k], pts=[];
   for(let i=0;i<M;i++){
    const a=TAU*i/M, x=Math.cos(a),z=Math.sin(a);
    const p=center.clone().addScaledVector(dir,x*len*R*wobble[i]).addScaledVector(side,z*width*R*wobble[i]);
    p.y+=depth*(H+(k===0?-.47*Math.max(0,Math.sin(i*2.3+r()*.6)): .04*(r()-.5))) - x*len*.12*R;
    const n=dir.clone().multiplyScalar(x*R*.62).addScaledVector(side,z*R).addScaledVector(UP,k===0?.24:k===1?.85:1.5).normalize();pts.push([p,n]);
   }rings.push(pts);
  }
  const F=(a,d,e,g)=>tri(b,a[0],d[0],e[0],C,g,[a[1],d[1],e[1]]);
  for(let k=0;k<2;k++)for(let i=0;i<M;i++){
   const j=(i+1)%M,A=rings[k],B=rings[k+1],shade=(k===0?.88:1.04)+r()*.10;
   F(A[i],B[i],A[j],shade);F(B[i],B[j],A[j],shade);
  }
  const z=[center.clone().addScaledVector(UP,depth*1.03),UP];
  for(let i=0;i<M;i++)F(rings[2][i],z,rings[2][(i+1)%M],1.08);
 }
 const spTemp=v(0,0,0),sa=v(0,0,0),sb=v(0,0,0);
 function sample(b,Y,amount,type,delay,angle,size){
   if(!b.p.length)return;
   const cumulative=new Float32Array(b.p.length/9);let total=0;
   for(let i=0,j=0;i<b.p.length;i+=9,j++){
    sa.set(b.p[i+3]-b.p[i],b.p[i+4]-b.p[i+1],b.p[i+5]-b.p[i+2]);sb.set(b.p[i+6]-b.p[i],b.p[i+7]-b.p[i+1],b.p[i+8]-b.p[i+2]);
    total+=sa.cross(sb).length();cumulative[j]=total;
   }
   for(let j=0;j<amount;j++){
    const dist=(j+.2+.6*r())*total/amount;
    let lo=0,hi=cumulative.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cumulative[m]<dist)lo=m+1;else hi=m;}
    const k=lo*9,u=Math.sqrt(r()),q=r(),a=1-u,b1=u*(1-q),c=u*q;
    spTemp.set(b.p[k]*a+b.p[k+3]*b1+b.p[k+6]*c,b.p[k+1]*a+b.p[k+4]*b1+b.p[k+7]*c+Y,b.p[k+2]*a+b.p[k+5]*b1+b.p[k+8]*c);
    targets.push({p:spTemp.clone(),type,c:v(b.c[k],b.c[k+1],b.c[k+2]),delay,angle,size,rand:r()});
   }
 }
 for(let band=0;band<16;band++){
  const meanY=.46+band*.31;
  const service=5.44, radius=.105+1.86*Math.pow(Math.max(.005,(service-meanY)/(service-.46)),.84);
  const n=band<5?10:band<10?8:band<13?7:5;
  // Chunk only two or three irregular primary limbs per draw call.
  for(let batch=0;batch<3;batch++){
   const Y=meanY+(r()-.5)*.16, grp=new T.Group();root.add(grp);
   const F=pack(),N=pack(),radial=batch*TAU/3+band*2.399;
   const a0=v(Math.cos(radial),0,Math.sin(radial));
   const delay=.035+.58*r();
   const sec={grp,Y,a0,radius,delay};sections.push(sec);
   for(let j=batch;j<n;j+=3){
    const a=j*TAU/n+band*2.399+(r()-.5)*.64, dir=v(Math.cos(a),0,Math.sin(a)), side=v(-dir.z,0,dir.x);
    const len=radius*(.80+.35*r()), sag=len*(.12+.20*r()), high=(r()-.5)*.21;
    const bias=(r()-.50)*.24*len,hump=(r()-.38)*.15;
    const axis=k=>dir.clone().multiplyScalar(len*k).addScaledVector(side,k*k*bias).add(v(0,high-sag*Math.sin(k*1.95)+k*k*len*hump,0));
    // Actual limb centreline points for photograph hangers, in pivot-local
    // coordinates; this doesn't advance the procedural generator.
    for(const k of [.52,.69,.82,.93])photoBoughs.push(axis(k).add(v(0,Y,0)));
    for(let k=0;k<7;k++)beam(F,axis(k/7),axis((k+1)/7),len*(.026-.0031*k),Math.max(.0014,len*(.023-.0031*k)),bark,4);
    function sprig(a0,e1,shade,depth){
      const f=e1.clone().sub(a0).normalize(), ort=f.clone().cross(UP).normalize(), span=a0.distanceTo(e1);
      const curve=k=>a0.clone().lerp(e1,k).addScaledVector(UP,-Math.sin(k*2.64)*span*.19);
      beam(F,a0,curve(.5),.011*len,.0065*len,bark,3);beam(F,curve(.5),e1,.0065*len,.0015,bark,3);
      const needles=Math.ceil((depth?(mobile?11:15):(mobile?6:9))+span*(mobile?19:27));
      for(let k=0;k<needles;k++){
       const q=(k+.12+.74*r())/needles, turn=k*2.39996+r()*.38, P=curve(q);
       const flag=.9+.3*r(), needleLen=(.055+.074*Math.sqrt(len))*(.48+.75*Math.sin(q*3.4+.18))*flag;
       const E=P.clone().addScaledVector(f,needleLen*(.42+.41*r())).addScaledVector(ort,Math.sin(turn)*needleLen*.88).addScaledVector(UP,Math.cos(turn)*needleLen*.52);
       const G=Math.min(greens.length-1,shade+Math.floor(r()*3)+(Math.cos(turn)>.42?1:0)+(q>.79?1:0));
       blade(F,P,E,ort,(.0064+.0022*len)*(.70+.54*r()),greens[G],.86+.44*r());
      }
      if(depth&&span>.125){
       for(const k of (mobile?[.39,.68]:[.34,.63,.80])){
        const P=curve(k), handed=r()>.48?1:-1;
        const Q=P.clone().addScaledVector(f,span*(.23+.25*r())).addScaledVector(ort,span*handed*(.34+.18*r())).addScaledVector(UP,-span*(.04+.23*r()));
        sprig(P,Q,Math.min(shade+1,4),0);
       }
      }
      return curve;
    }
    const fan=len>.6?12:9, bandShade=Math.floor(r()*4);
    for(let i=0;i<fan;i++){
     const t=.11+i/fan*.89, d=i%2?1:-1, A=axis(t);
     const W=len*(.14+.24*Math.sin(t*Math.PI*.93))*(.73+r()*.37);
     const B=A.clone().addScaledVector(dir,len*(.19+.19*r())*(1-t*.7)).addScaledVector(side,d*W);
     B.y+=len*(-.14-.10*t+.20*r());
     const q=sprig(A,B,bandShade,!mobile||i%2===0);
     if(t>.43)for(const k of [.54,.78,.91])photoBoughs.push(q(k).add(v(0,Y,0)));
     if(len>.26&&i>2&&r()<.59){
      const v0=q(.39+r()*.42);v0.y+=.047+.024*len;
      const nrm=B.clone().sub(A).setY(0).normalize(), LL=(.067+.14*r())*Math.sqrt(len), colorPick=snow[1+Math.floor(r()*4)];
      cap(N,v0,nrm,LL,LL*(.30+.26*r()),(.021+.051*r())*Math.sqrt(len),colorPick);
      if(r()>.52)cap(N,v0.clone().addScaledVector(nrm,LL*.76).add(v((r()-.5)*.044,-.016,0)),nrm,LL*.68,LL*.33,LL*.31,snow[2+Math.floor(r()*3)]);
     }
    }
    sprig(axis(.49),axis(1.10),bandShade,true);
    if(len>.3){
     const z=axis(.52+.28*r());z.y+=.060+.021*len;
     cap(N,z,dir,len*(.14+.10*r()),len*(.041+.04*r()),.040+.032*len,snow[2+Math.floor(r()*3)]);
    }
    const nLig=band<10?5:3;
    for(let i=0;i<nLig;i++){
     const t=.44+.54*r(), p=axis(t).addScaledVector(side,(r()-.5)*len*.43); p.y+=(r()-.37)*.14*len+.055;
     lights.push({p,sec,w:r(),seed:r(),main:false});
    }
    // Visible light clusters trace irregular living tips, not an ideal cone.
    // Place them just above the needle plane so the dense greenery does not
    // hide the warm fairy lights that define the scene's contrast.
    for(let k=0;k<(len>.66?4:2);k++){
     const t=.81+.24*r(), p=axis(t).addScaledVector(side,(r()-.5)*len*.52);
     p.y+=.088+.086*r()+.024*len;
     lights.push({p,sec,w:.36+.64*r(),seed:r(),main:k===0&&(j+band)%3===0});
    }
    if((j+band*5)%4===2&&len>.42&&band>0){
     const A=axis(.97+r()*.09);A.addScaledVector(side,(r()-.5)*.22*len);
     balls.push({p:A.clone().add(v(0,Y-.090,0)),sec,rad:.063+.041*len+r()*.075,seed:r(),a,style:r()});
    }
   }
   // Conservative radius map for the photo fitting pass. Metadata only:
   // sampling existing geometry never changes the procedural random stream.
   for(const a of [F.p,N.p])for(let i=0;i<a.length;i+=3){
    const h=Math.floor((Y+a[i+1])/5.8*64);if(h<0||h>=64)continue;
    const phi=Math.atan2(a[i],a[i+2]),angle=Math.floor((phi<0?phi+TAU:phi)*64/TAU)%64;
    const idx=h*64+angle;photoCanopy[idx]=Math.max(photoCanopy[idx],Math.hypot(a[i],a[i+2]));
   }
   geometry(F,twigMaterial,grp);geometry(N,snowMaterial,grp);
   sample(F,Y,mobile?61:101,0,delay,radial,radius);
   sample(N,Y,mobile?32:56,1,delay,radial,radius);
  }
 }
 // One slim silk-coated strand, dipping gently into the branch envelope.
 const cable=pack();
 const wireAt=t=>{
  const y=.73+t*4.12 + .055*Math.sin(t*71), a=t*TAU*5.1+.59;
  const radius=(.15+1.82*Math.pow(Math.max(.005,(5.44-y)/4.98),.83))*(1.035+.13*Math.cos(t*TAU*15));
  return v(Math.cos(a)*radius,y,Math.sin(a)*radius);
 };
 for(let i=0;i<392;i++)beam(cable,wireAt(i/392),wireAt((i+1)/392),.009,.009,wire,5);
 const strand=geometry(cable,new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:.13,emissive:0x372c19,emissiveIntensity:.20,transparent:true,opacity:1,depthWrite:false}),root);
 for(let i=0;i<116;i++){const p=wireAt((i+.4*r())/116);p.y+=.013;lights.push({p,sec:null,w:r(),seed:r(),main:i%5===0});}
 // Put sample positions of the lights into the same dissolving field.
 for(const d of lights){const p=d.p.clone();p.y+=d.sec?.Y??0;targets.push({p,type:2,c:v(1,.50,.17),delay:d.sec?.delay??.45,angle:Math.atan2(p.z,p.x),size:Math.hypot(p.x,p.z),rand:d.seed});}
 // Procedural colored glass reflections. View-dependent sky and snow reflected
 // against dark branches, with Fresnel and softened warm light glints.
 const reflection=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{glassHue:{value:v(1,1,1)},tintStrength:{value:0}},
 vertexShader:`varying vec3 N;varying vec3 P;varying vec3 W;void main(){vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;W=(modelMatrix*vec4(position,1.)).xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`
 varying vec3 N;varying vec3 P;varying vec3 W;uniform vec3 glassHue;uniform float tintStrength;
 float h(vec2 p){return fract(sin(dot(p,vec2(113.31,198.23)))*43843.4);}
 void main(){
  vec3 n=normalize(N),eye=normalize(-P),d=reflect(-eye,n);
  float f=pow(1.-max(0.,dot(n,eye)),2.5);
  vec3 cold=mix(vec3(.035,.061,.061),vec3(.65,.69,.68),smoothstep(-.20,.77,d.y));
  float trees=cos(d.x*45.+sin(d.y*11.)*3.)*.5+.5;
  cold*=1.-.56*pow(trees,4.)*smoothstep(.37,.86,abs(d.z))*(1.-smoothstep(-.2,.53,d.y));
  cold+=vec3(.29,.34,.34)*(1.-smoothstep(-.81,-.28,d.y));
  vec2 q=d.xy*vec2(38.,28.)+floor(W.xy*2.)*.71,cell=floor(q),u=fract(q)-.5;
  float glint=exp(-dot(u,u)*115.)*step(.78,h(cell))*(1.-smoothstep(.23,.86,abs(d.y)));
  float key=pow(max(0.,dot(d,normalize(vec3(-.57,.59,.65)))),29.0);
  float top=exp(-abs(d.y-.61-d.x*.16)*22.0)*pow(max(d.z,0.),3.);
  vec3 silver=mix(cold,vec3(.59,.65,.69),f*.38);
  vec3 enamel=glassHue*(.34+silver*.81)+silver*.19*f;
 vec3 c=mix(silver,enamel,tintStrength)+mix(vec3(.82,.91,1.),vec3(1.,.76,.66),tintStrength)*(glint*.68+key*.71)
   +mix(vec3(.69,.78,.87),vec3(.62,.58,.48),tintStrength)*top*(.90-.28*tintStrength);
 // Explicit self-lit signal under the reflections, still saturated red or cool silver.
 c+=mix(vec3(.20,.24,.29),glassHue*.54,tintStrength)*(.52+.28*f);
 c+=vec3(.46,.52,.56)*(.16*pow(f,2.)+.05*pow(max(d.y,0.),3.));
  gl_FragColor=vec4(c,.73+.25*f+.09*key);
  #include <colorspace_fragment>
 }`});
 const christmasGlass=[reflection,...[
  [v(.49,.017,.030),.92],[v(.67,.031,.043),.91]
 ].map(([h,t])=>{const m=reflection.clone();m.uniforms.glassHue.value.copy(h);m.uniforms.tintStrength.value=t;return m;})];
 const ballsG=new T.Group();root.add(ballsG);const sg=new T.SphereGeometry(1,20,14),capG=new T.CylinderGeometry(.76,1,.58,10);
 const clasp=new T.MeshStandardMaterial({color:'#9b9384',metalness:.71,roughness:.34});
 const hanger=new T.TorusGeometry(.07,.012,5,12);
 const accentRank=new Map([...balls].sort((a,b)=>b.style-a.style).slice(0,6).map((d,i)=>[d,i]));
 for(const d of balls){
  const rank=accentRank.get(d)??99;
  const g=new T.Group(),m=new T.Mesh(sg,christmasGlass[rank<6?0:d.style<.50?1:2]),s=new T.Mesh(capG,clasp),h=new T.Mesh(hanger,clasp);
  s.position.y=.985;s.scale.setScalar(.284);h.position.y=1.11;g.add(m,s,h);ballsG.add(g);d.g=g;d.silver=rank<6;
 }
 const starGroup=new T.Group();starGroup.position.set(0,5.51,0);root.add(starGroup);
 const starShape=new T.Shape();
 for(let i=0;i<16;i++){
  const a=Math.PI*.5+i*Math.PI/8, l=i%2?.080:(i%4===0?.304:.195);
  i?starShape.lineTo(Math.cos(a)*l,Math.sin(a)*l):starShape.moveTo(Math.cos(a)*l,Math.sin(a)*l);
 }
 starShape.closePath();
 const starGeo=new T.ExtrudeGeometry(starShape,{depth:.026,bevelEnabled:true,bevelSize:.009,bevelThickness:.015,bevelSegments:2,steps:1});
 const starMat=new T.MeshStandardMaterial({color:'#f2cc84',metalness:.66,roughness:.31,emissive:'#eaae56',emissiveIntensity:1.25});
 const star=new T.Mesh(starGeo,starMat);starGroup.add(star);
 const starCross=new T.Mesh(starGeo,starMat);starCross.rotation.y=Math.PI*.5;starGroup.add(starCross);

 // A few actual amber glass cores anchor the brightest haloes to the
 // branches; the halo still stays soft and depth-tested, never a billboard.
 let coreCount=0;
 for(const lamp of lights) if(lamp.main)lamp.coreSlot=coreCount++;
 const cores=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
   new T.MeshBasicMaterial({color:'#ffd297',toneMapped:false}),coreCount);
 cores.name='Amber fairy-light envelopes';
 cores.frustumCulled=false;cores.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(cores);
 const coreTransform=new T.Object3D();
 const GlowG=new T.BufferGeometry();
 const glowPos=new Float32Array((lights.length+1)*3),glowData=new Float32Array((lights.length+1)*3);
 GlowG.setAttribute('position',new T.BufferAttribute(glowPos,3).setUsage(T.DynamicDrawUsage));
 GlowG.setAttribute('aData',new T.BufferAttribute(glowData,3).setUsage(T.DynamicDrawUsage));
 const glowMat=new T.ShaderMaterial({uniforms:{pointScale},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:`attribute vec3 aData;varying vec2 D;uniform float pointScale;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);D=aData.yz;
 gl_PointSize=clamp(aData.x*pointScale*120./max(1.,-p.z),1.,86.);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec2 D;
 void main(){vec2 p=gl_PointCoord*2.-1.;float rr=dot(p,p);float r=sqrt(rr);
 float core=exp(-rr*46.),halo=exp(-rr*12.)*.34+exp(-rr*5.9)*.113;
 float spike=(exp(-abs(p.x)*92.-abs(p.y)*6.4)+exp(-abs(p.y)*92.-abs(p.x)*6.4))*(.045+.19*D.y);
 // Add a champagne pinhead, not a larger halo. D.y limits the strongest
 // peak to character bulbs and the star.
 vec3 pin=vec3(1.,.96,.82)*exp(-rr*98.)*(.16+.27*D.y);
 vec3 c=vec3(1.,.57,.22)*(halo+spike)+vec3(1.,.89,.67)*core+pin;
 gl_FragColor=vec4(c,(1.-smoothstep(.73,1.,r))*D.x);}`});
 const glow=new T.Points(GlowG,glowMat);glow.name='Selective bulb halos';glow.frustumCulled=false;root.add(glow);
 const particleG=new T.BufferGeometry(), pPos=[], pC=[], pData=[];
 for(const d of targets){pPos.push(d.p.x,d.p.y,d.p.z);pC.push(d.c.x,d.c.y,d.c.z);pData.push(d.rand,d.delay,d.angle,d.type);}
 particleG.setAttribute('position',new T.Float32BufferAttribute(pPos,3));
 particleG.setAttribute('aColor',new T.Float32BufferAttribute(pC,3));particleG.setAttribute('aData',new T.Float32BufferAttribute(pData,4));
 const U={time:{value:0},open:{value:0},formed:{value:1},orbitalScale:{value:1},turnRate:{value:.34},orbitPhase:{value:0},pointScale};
 const detachedOrbit=`
 vec3 orbitAt(vec3 source,float J,float detach){
   float phase=orbitPhase;
   float angle=atan(source.z,source.x)+detach*(1.5+2.4*J+phase*(.61+.51*J));
   float radius=(length(source.xz)+detach*(.52+J*2.55))*mix(1.,orbitalScale,detach);
   float y=source.y+detach*((J-.35)*1.55+.12*sin(time*.8+J*18.));
   return vec3(cos(angle)*radius,y,sin(angle)*radius);
 }`;

 const ParticleMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:`
 attribute vec3 aColor;attribute vec4 aData;
 uniform float time,open,formed,pointScale,orbitalScale,turnRate,orbitPhase;
 varying vec3 C;varying vec4 P;varying float pine;
 ${detachedOrbit}
 void main(){
 float J=aData.x,d=aData.y,A=aData.z,type=aData.w,h=clamp(position.y/5.6,0.,1.);
 float build=smoothstep(.18+h*.48,.53+h*.42,formed);
 float detach=smoothstep(d*.59,d*.59+.49,open);
 float phi=A+J*6.32+time*.35,rad=1.2+3.2*J+sin(h*8.5)*.31;
 vec3 from=vec3(cos(phi)*rad,position.y+1.4+3.4*J,sin(phi)*rad);
 vec3 goal=position;goal.y+=(1.-build)*sin(time*1.7+J*157.)*.21;
 vec3 p=mix(from,goal,build);
 vec3 away=orbitAt(position,J,detach);
 p=mix(p,away,detach);
 float rem=smoothstep(.60,.98,build);
 float loose=max((1.-rem)*smoothstep(.001,.085,formed),smoothstep(.01,.31,detach));
 float gold=step(1.5,type), white=step(.5,type)-gold;
 vec3 material=mix(sqrt(max(aColor,vec3(0.)))*.87,vec3(.93,.71,.43),gold);
 vec3 incandescent=mix(vec3(1.,.69,.30),vec3(.97,.86,.67),white);
 incandescent=mix(incandescent,vec3(1.,.54,.19),gold*.57);
 C=mix(material,incandescent,smoothstep(.015,.58,detach));
 vec4 mv=modelViewMatrix*vec4(p,1.);
 // Thin about 30% of dispersed points steadily, not a per-frame flicker.
 // The same particles remain unchanged during tree formation and at rest.
 float sampleKey=fract(sin(dot(aData.xyz,vec3(12.9898,78.233,37.719)))*43758.5453);
 float scattered=smoothstep(.31,.95,open)*smoothstep(.20,.90,formed);
 float dimPineBand=step(.89,sampleKey)*(1.-step(.92,sampleKey));
 float quiet=mix(1.,.88*step(.48,sampleKey)*(1.-dimPineBand),scattered);
 pine=scattered*smoothstep(.08,.52,detach)*step(.92,sampleKey);
 P=vec4(quiet*loose*(.40+.48*J+.08*gold),type,.81+.19*sin(time*1.6+J*527.),detach);
 gl_PointSize=clamp((.15+(gold*.34+white*.09)+J*.18+detach*.43)*103.*pointScale/max(1.,-mv.z),1.25,23.);
 gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`
 varying vec3 C;varying vec4 P;varying float pine;
 void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q),gold=step(1.5,P.y);
 float edge=1.-smoothstep(.58,1.,d);
 float a=mix(exp(-d*(4.0+gold*5.0)),.78*exp(-d*8.)+.22*exp(-d*2.8),P.w)*edge;
 vec3 warmCore=mix(C,vec3(1.,.94,.78),exp(-d*24.)*P.w*.46);
 // Boost only the near-white core after detachment, not the surrounding
 // halo, initial dust, or the lights attached to the finished tree.
 float lifted=smoothstep(.10,.98,P.w);
 vec3 pin=vec3(1.,.92,.73)*exp(-d*53.)*.16*gold
  +vec3(1.,.94,.79)*exp(-d*mix(53.,16.,lifted))*(.05*P.w+1.01*lifted);
 float halo=lifted*.31*edge*exp(-d*3.35);
 vec3 ink=warmCore*mix(.63,.98,P.w)+pin;
 ink=mix(ink,ink*vec3(.41,.67,.43),pine);
 const vec3 goldHalo=vec3(1.,.70,.42);
 vec3 glowTint=mix(goldHalo,vec3(.43,.59,.34),pine);
 gl_FragColor=vec4((ink*a+glowTint*halo)/max(.001,a+halo),P.x*(a+halo)*P.z);
 }`});
 const particles=new T.Points(particleG,ParticleMat);particles.frustumCulled=false;particles.name='Surface-sampled fir, powder and gold';root.add(particles);
 // Sprays of small gold light travel past the branches of a stationary
 // assembled tree. These are independent world-space trajectories, not
 // a spinning model or a painted circle. Fixed time also freezes them.
 const driftG=new T.BufferGeometry();
 const driftN=mobile?246:420, driftSeed=[];
 let noiseSeed=632191;
 const dr=()=>{noiseSeed=(Math.imul(noiseSeed,1664525)+1013904223)|0;return (noiseSeed>>>0)/4294967296;};
 for(let i=0;i<driftN;i++)driftSeed.push(i/Math.max(1,driftN-1),dr(),dr(),dr());
 driftG.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(driftN*3),3));
 driftG.setAttribute('aFlow',new T.Float32BufferAttribute(driftSeed,4));
 const driftMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:`
  attribute vec4 aFlow;uniform float time,open,formed,pointScale;varying vec3 light;
  void main(){
   float J=aFlow.y, K=aFlow.z, A=aFlow.w;
   // Outer arcs stay readable beside the branch silhouette; tighter arcs
   // weave in and out of real needles. Sparse moving pockets avoid a ribbon.
   float outer=step(.53,K);
   float packet=step(.942,K);
   float h0=fract(aFlow.x+time*(.043+J*.033+outer*.017));
   float head=7.2+time*.84;
   float trail=pow(J,1.37);
   float h=mix(h0,.45+.12*sin(time*.44)-.185*trail+.105*(A-.5),packet);
   float lane=floor(K*4.)/4.;
   float angle=mix(h*(17.5+J*3.7)+time*(.57+J*.18-outer*.12)+6.283*lane+1.12*(A-.5),head-1.37*trail+.24*(A-.5),packet);
   float canopy=.22+1.80*pow(max(.007,1.-h),.80);
   float rad=canopy*(1.03+.15*J)+mix(.09,.55,outer)+.27*outer*A+.14*sin(h*14.+K*7.+time);
   vec3 world=vec3(cos(angle)*rad,.30+h*5.06+(.18+.13*outer)*sin(angle+K*3.)+.32*outer*(A-.5),sin(angle)*rad);
   float wave=mix(.53+.47*pow(.5+.5*sin(h*21.+K*5.-time*1.3),2.),1.48-.36*trail,packet);
   float twinkle=.62+.38*pow(.5+.5*sin(A*87.+time*(1.+K)),2.);
   float enabled=smoothstep(.83,.99,formed)*(1.-smoothstep(.035,.43,open));
   light=vec3(enabled*twinkle*wave*smoothstep(0.,.079,h)*(1.-smoothstep(.88,1.,h)),.68+.40*A,K);
   vec4 mv=modelViewMatrix*vec4(world,1.);
   gl_PointSize=clamp((.30+.45*J+.33*step(.943,A)+packet*(.28-.12*trail))*115.*pointScale/max(1.,-mv.z),1.3,17.);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`
   varying vec3 light;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);
    vec3 core=vec3(1.,.87,.58)*exp(-d*12.);
    vec3 glow=vec3(.98,.52,.19)*(exp(-d*4.7)*.37+exp(-d*2.3)*.047);
    float glint=step(.97,light.z)*(exp(-abs(p.x)*38.-abs(p.y)*7.)+exp(-abs(p.y)*38.-abs(p.x)*7.));
    vec3 pin=vec3(1.,.95,.80)*exp(-d*35.)*mix(.20,.46,smoothstep(.76,1.06,light.y));
    gl_FragColor=vec4((core+glow+vec3(.89,.52,.24)*glint*.20+pin)*light.y,(1.-smoothstep(.51,1.,d))*light.x);
   }`});
 const driftPoints=new T.Points(driftG,driftMat);driftPoints.frustumCulled=false;driftPoints.name='Gold flows around stationary tree';root.add(driftPoints);
 // Two restrained, temporary light filaments accompany the falling snow.
 // They are separate from, and markedly dimmer than, the area-sampled
 // canopy/micro-lights; they dissolve before the physical tree is complete.
 const trails=new T.Group();root.add(trails);
 const trailMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:`attribute vec2 aK; uniform float formed,time; varying vec2 K;
  void main(){
   float h=aK.x, side=aK.y;
   float Y=.47+5.0*h, rr=(.20+1.83*pow(max(.006,1.-h),.82))*(1.06+.085*sin(h*26.+time));
   float a=h*27.+time*.69+side*2.75;
   vec3 p=vec3(cos(a)*rr, Y+.17*sin(a*1.15+side*2.), sin(a)*rr);
   float front=smoothstep(.10,.91,formed)*1.25;
   float tail=max(0.,front-.62);
   float spread=smoothstep(tail,tail+.13,h)*(1.-smoothstep(front-.16,front,h));
   K=vec2(spread*smoothstep(.14,.35,formed)*(1.-smoothstep(.77,.985,formed)),side);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`varying vec2 K; void main(){ gl_FragColor=vec4(vec3(1.,.68,.35),K.x*mix(.35,.22,K.y)); }`});
 for(let j=0;j<2;j++){
  const g=new T.BufferGeometry(), pk=[];
  for(let i=0;i<256;i++)pk.push(i/255,j);
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(256*3),3));
  g.setAttribute('aK',new T.Float32BufferAttribute(pk,2));
  const mark=new T.Line(g,trailMat);mark.frustumCulled=false;trails.add(mark);
 }
 const tmp=v(0,0,0);
 function update(t,open,formation,{orbitalScale=1,turnRate=.34,orbitPhase=t*turnRate}={}){
  const o=Math.max(0,Math.min(1,open)),f=Math.max(0,Math.min(1,formation));
  U.time.value=t;U.open.value=o;U.formed.value=f;
  U.orbitalScale.value=orbitalScale;U.turnRate.value=turnRate;U.orbitPhase.value=orbitPhase;
  particles.visible=f<.9999||o>.001;trails.visible=f>.14&&f<.985;driftPoints.visible=f>.83&&o<.43;
  const trunk=ease(.30,.84,f)*(1-ease(.35,.76,o));
  tr.visible=trunk>.002;tr.scale.set(trunk,trunk,trunk);tr.position.y=2.65*trunk-.06;
  for(const d of sections){
   const q=ease(d.delay*.60,d.delay*.60+.29,o);
   const y=d.Y/5.6, inF=ease(.335+y*.42,.65+y*.32,f);
   d.grp.scale.setScalar(inF*(1-q));
   d.grp.visible=d.grp.scale.x>.007;
   d.grp.position.copy(d.a0).multiplyScalar(q*.68);d.grp.position.y=d.Y+q*.29;
   d.grp.rotation.set(q*(.19+.4*d.delay),q*(d.delay-.22)*.46,q*(d.delay-.50)*.71);
   d.grp.updateMatrix();
  }
  const cableFill=ease(.64,.99,f)*(1-ease(.07,.50,o));strand.visible=cableFill>.005;strand.material.opacity=cableFill*.87;
  const starFill=ease(.79,.998,f)*(1-ease(.46,.75,o));
  starGroup.visible=starFill>.01;starGroup.scale.setScalar(starFill);
  for(let i=0;i<balls.length;i++){
   const d=balls[i], g=d.g, q=ease(.16+d.seed*.12,.72+d.seed*.22,o);
   const ready=ease(.42+d.p.y*.065,.60+d.p.y*.069,f);
   const aa=d.a+q*(orbitPhase*(.76+d.seed*.38)+d.seed*.65+1.2), rr=(2.0+.70*d.seed+d.p.y*.19)*orbitalScale;
   tmp.copy(d.p);
   g.position.set(lerp(tmp.x,Math.cos(aa)*rr,q),lerp(tmp.y+.021*Math.sin(t*1.4+d.seed*82),.62+d.p.y*.86+.18*Math.sin(t+8*d.seed),q),lerp(tmp.z,Math.sin(aa)*rr,q));
   g.visible=ready>.015;g.scale.setScalar(d.rad*ready*(1-(d.silver?.06:.14)*q));g.rotation.set(.10*Math.sin(t*.81+d.seed*78),0,.16*Math.sin(t*1.1+d.seed*43));
  }
  for(let i=0;i<=lights.length;i++){
   const d=lights[i],k=i*3;let alpha=0,size=0,starK=0;
   if(d){
    tmp.copy(d.p);
    if(d.sec)tmp.applyMatrix4(d.sec.grp.matrix);
    const lit=d.sec?ease(.01,.50,d.sec.grp.scale.x):cableFill;
    const pulse=.5+.5*Math.sin(t*(.73+d.seed*2.1)+d.seed*TAU*9);
    alpha=lit*(.66+.34*pulse)*(.66+.33*d.w);
    size=(.66+1.44*d.w)*(d.main?1.45:1.0);
    starK=d.main?.40:.09;
   }else {tmp.copy(starGroup.position);tmp.z+=.041;alpha=starFill*.84; size=7.35;starK=.89;}
   if(d?.coreSlot!==undefined){
    const size=.0105+.0105*d.w;
    coreTransform.position.copy(tmp);
    coreTransform.scale.setScalar(Math.max(.00001,size*ease(.03,.48,alpha)));
    coreTransform.updateMatrix();
    cores.setMatrixAt(d.coreSlot,coreTransform.matrix);
   }
   glowPos[k]=tmp.x;glowPos[k+1]=tmp.y;glowPos[k+2]=tmp.z;
   glowData[k]=size;glowData[k+1]=alpha;glowData[k+2]=starK;
  }
  cores.visible=o<.90&&f>.45;
  cores.instanceMatrix.needsUpdate=true;
  GlowG.attributes.position.needsUpdate=GlowG.attributes.aData.needsUpdate=true;
 }
 update(0,0,1);
 return {root,pointScale,update};
}
