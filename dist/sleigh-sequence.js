// All geometry is generated here. +X points towards the curled front runners.
export function createSleighSequence(T, scene, camera, options={}) {
 const group=new T.Group(), rig=new T.Group(), frost=new T.Group(); scene.add(group); group.add(rig,frost);
 group.name='Sleigh / lens snow'; rig.name='Saint Nicholas, carved touring sleigh'; group.visible=false;
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=(a,b,t)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}, lerp=(a,b,t)=>a+(b-a)*t;
 let seed=71529; const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const red=mat(0xb42b26,.02,.87), cherry=mat(0x57261d,.1,.57), gold=mat(0xac7940,.67,.32), fur=mat(0xf2ebdf,0,.92), face=mat(0xe2a485,0,.68), coal=mat(0x241c19), wood=mat(0x593526,.04,.63), mitt=mat(0x573a2e), snow=mat(0xe2e8ef,.04,.96), beard=mat(0xe7ddcf,0,.83), whisker=mat(0xfff4e2,0,.92), blush=mat(0xbb705a,0,.81), sclera=mat(0xe3ccbb,0,.62), iris=mat(0x523833,0,.43);
 function grain(m, strength, freq){
  m.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 weaveP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweaveP=position;');
   sh.fragmentShader='varying vec3 weaveP;\n'+sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat kn=sin(weaveP.y*'+freq.toFixed(1)+'+sin(weaveP.x*41.)*.8)*sin(weaveP.z*65.+weaveP.x*39.);float kn2=sin(weaveP.x*154. + sin(weaveP.z*201.))*sin(weaveP.y*131.);diffuseColor.rgb *= 1. + '+strength.toFixed(3)+'*(kn*.7 + kn2*.3);');
  };m.customProgramCacheKey=()=>`weave-${strength}-${freq}`;
 }grain(red,.14,156);grain(wood,.27,79);grain(cherry,.18,95);grain(fur,.1,142);
 const sphere=new T.SphereGeometry(1,18,14),cube=new T.BoxGeometry();
 function add(g,m,x,y,z,sx=1,sy=1,sz=1,parent=rig){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
 const ball=(m,x,y,z,a,b=a,c=a)=>add(sphere,m,x,y,z,a,b,c);
 const tube=(pts,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(9,pts.length*5),r,7,false),m,0,0,0);
 const shape=new T.Shape(); shape.moveTo(-1.83,1.5);shape.bezierCurveTo(-1.45,1.75,-1.6,1,-.96,.99);shape.bezierCurveTo(-.2,.78,.44,.78,.75,.98);shape.bezierCurveTo(1.01,1.19,1.35,1.34,1.64,1.27);shape.bezierCurveTo(1.29,1.04,1.25,.53,.83,.39);shape.lineTo(-1.17,.39);shape.bezierCurveTo(-1.53,.5,-1.48,1.2,-1.83,1.5);
 const carriage=mat(0x6e3327,.02,.72);grain(carriage,.22,82);
 const side=new T.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,steps:1});
 for(const z of [-.57,.57]){
 add(side,carriage,0,0,z);
 tube([[-1.82,1.51,z+.04],[-1.6,1.48,z+.04],[-1.28,1.06,z+.04],[-.88,.95,z+.04],[.3,.88,z+.04],[.83,1.04,z+.04],[1.32,1.29,z+.04],[1.61,1.27,z+.04]],.038,gold);
 tube([[-1.81,.13,z],[-1.37,.04,z],[.88,.04,z],[1.55,.15,z],[1.9,.44,z],[1.93,.7,z],[1.78,.82,z],[1.64,.73,z]],.061,gold);
 for(const x of [-1,.68])tube([[x-.1,.08,z],[x+.1,.24,z],[x,.53,z]],.056,wood);
 }
 add(cube,cherry,-.12,.55,0,2.5,.24,1.12);add(cube,wood,-.66,.94,0,.8,.18,1.13);let seat=add(cube,cherry,-1.15,1.2,0,.2,.74,1.13);seat.rotation.z=.22;
 // Longitudinal carved walnut plank seams, wrought fillets and brass tack heads.
 for(const z of [-.616,.668]){
  for(const y of [.58,.67,.76])tube([[-1.38,y+.21,z],[-1.05,y+.04,z],[-.58,y,z],[.16,y-.015,z],[.66,y+.07,z],[1.14,y+.24,z]],.012,cherry);
  tube([[-1.51,1.19,z],[-1.20,.88,z],[-.68,.79,z],[-.22,.78,z],[.27,.76,z],[.74,.9,z],[1.07,1.11,z]],.018,gold);
  for(let i=0;i<9;i++)ball(gold,-1.03+.24*i,.51+(.04*i)**2,z,.027,.027,.018);
  tube([[-1.24,.16,z],[-.5,.10,z],[.51,.10,z],[1.29,.18,z],[1.79,.43,z],[1.96,.68,z]],.025,wood);
 }
 // Swept tapered irregular surface with round cross sections.
 function sculpt(nodes,m,precision=22,around=18,grow=0){
  const curve=new T.CatmullRomCurve3(nodes.map(p=>new T.Vector3(...p.slice(0,3)))),vf=new Float32Array((precision+1)*around*3), idx=[];
  for(let i=0;i<=precision;i++){
   const t=i/precision,j=Math.min(nodes.length-2,Math.floor(t*(nodes.length-1))),a=t*(nodes.length-1)-j;
   const c=curve.getPoint(t),tan=curve.getTangent(t),hn=new T.Vector3().crossVectors(tan,new T.Vector3(0,0,1)).normalize(),bn=new T.Vector3().crossVectors(tan,hn).normalize();
   for(let k=0;k<around;k++){const phase=k*6.283185/around,wrinkle=1+grow*Math.sin(3*phase+t*14)+grow*.53*Math.cos(7*phase+t*19),u=wrinkle*Math.cos(phase)*lerp(nodes[j][3],nodes[j+1][3],a),v=wrinkle*Math.sin(phase)*lerp(nodes[j][4],nodes[j+1][4],a),id=i*around+k;vf.set([c.x+hn.x*u+bn.x*v,c.y+hn.y*u+bn.y*v,c.z+hn.z*u+bn.z*v],id*3);
    if(i<precision){let b=i*around+(k+1)%around;idx.push(id,b,id+around,b,b+around,id+around)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(vf,3));g.setIndex(idx);g.computeVertexNormals();return add(g,m,0,0,0);
 }
 const velvetShade=mat(0x721d19,.02,.92), velvetHem=mat(0xd5513d,.025,.83), oldBrass=mat(0xcea86e,.54,.39), beardShade=mat(0xcbbbaf,0,.9), beardCore=mat(0xf1e6d7,0,.89), lipShade=mat(0x67362c,0,.83);
 grain(velvetShade,.12,134);grain(beardCore,.072,121);
 sculpt([[-.55,1.05,0,.025,.025],[-.56,1.24,0,.50,.41],[-.56,1.49,0,.52,.47],[-.53,1.72,0,.44,.42],[-.41,1.95,0,.31,.35],[-.33,2.05,0,.12,.18],[-.30,2.06,0,.015,.015]],red,28,24,.07);
 sculpt([[-.56,1.29,0,.466,.40],[-.56,1.34,0,.518,.428],[-.56,1.41,0,.524,.442]],coal);
 // A hollow rounded buckle rather than a gold block with a painted centre.
 const buckle=mat(0xd7ad67,.61,.32), leatherLip=mat(0x52372c,.035,.76);
 function loopRound(x,y,z,hy,hz,r){
  const points=[];for(let e=0;e<4;e++){
   const phase=e*Math.PI*.5,sy=e<2?1:-1,sz=(e===0||e===3)?1:-1;
   for(let j=0;j<=4;j++){const a=phase+j*Math.PI/8;
    points.push([x,y+sy*(hy-r)+r*Math.sin(a),z+sz*(hz-r)+r*Math.cos(a)]);
   }
  }points.push(points[0]);return points;
 }
 tube(loopRound(-.004,1.392,.03,.075,.11,.024),.016,buckle);
 tube([[.002,1.392,-.076],[.012,1.394,.064],[.001,1.402,.092]],.008,oldBrass);
 for(const m of [-1,1]){
  const belt=[];
  for(let i=0;i<=26;i++){const a=i*2*Math.PI/26;belt.push([-.56+.514*Math.cos(a),1.337+m*.030,.433*Math.sin(a)]);}
  tube(belt,.009,leatherLip);
 }
 // Rolled leather edge and hand-set buttons give the coat a tailored read at distance.
 for(const z of [-1,1]){
  tube([[.08,1.51,z*.061],[.006,1.66,z*.061],[-.018,1.8,z*.075],[-.091,1.91,z*.117]],.017,velvetShade);
  tube([[-.45,1.48,z*.45],[-.40,1.62,z*.454],[-.425,1.765,z*.393],[-.485,1.847,z*.343]],.014,velvetHem);
  for(let j=0;j<2;j++)ball(oldBrass,.028-j*.056,1.54+j*.135,z*.093,.022,.026,.024);
 }
 tube([[-.055,1.473,.112],[.012,1.471,.113],[.022,1.395,.112]],.009,oldBrass);

 // 独立关节：右臂抛卡片肩关节 (z = +1 面向观众侧) 与 头部转头致意关节
 const rightArmPivot=new T.Group(); rightArmPivot.position.set(-.45,1.82,.34); rig.add(rightArmPivot);
 const rightArmInner=new T.Group(); rightArmInner.position.set(.45,-1.82,-.34); rightArmPivot.add(rightArmInner);
 const handCardTip=new T.Object3D(); handCardTip.position.set(.62,1.69,.38); rightArmInner.add(handCardTip);
 const santaHeadPivot=new T.Group(); santaHeadPivot.position.set(-.38,1.98,0); rig.add(santaHeadPivot);
 const santaHeadInner=new T.Group(); santaHeadInner.position.set(.38,-1.98,0); santaHeadPivot.add(santaHeadInner);
 const rightReins=[];
 // 捏在圣诞老人右手掌心的发光鎏金红封祝福卡片（抛卡片动作前高举展示，u=0.50 脱手无缝接力！）
 const handCard=new T.Group();
 const hcBody=new T.Mesh(
  new T.BoxGeometry(.42,.54,.032),
  new T.MeshStandardMaterial({color:0x9c1824,emissive:0xffb84d,emissiveIntensity:.58,roughness:.32,metalness:.28})
 );
 const hcBorder=new T.Mesh(
  new T.BoxGeometry(.46,.58,.020),
  new T.MeshBasicMaterial({color:0xffe49c})
 );
 const hcSeal=new T.Mesh(
  new T.CylinderGeometry(.08,.08,.038,16),
  new T.MeshStandardMaterial({color:0xd8282f,emissive:0xff9c42,emissiveIntensity:.35,roughness:.28,metalness:.2})
 );
 hcSeal.rotation.x=Math.PI/2;
 handCard.add(hcBody,hcBorder,hcSeal);
 handCard.position.set(.68,1.72,.44); handCard.rotation.set(.18,-.38,.28); handCard.visible=false;
 rightArmInner.add(handCard);

 function sculptTo(nodes,m,parent,precision=22,around=18,grow=0){
  const mesh=sculpt(nodes,m,precision,around,grow);
  parent.add(mesh); return mesh;
 }
 function tubeTo(pts,r,m,parent){
  const mesh=tube(pts,r,m);
  parent.add(mesh); return mesh;
 }

 for(const z of [-1,1]){
  const armTarget=z===1?rightArmInner:rig;
  sculpt([[-.52,1.09,z*.20,.213,.18],[-.21,1.07,z*.23,.188,.17],[.19,1.01,z*.25,.167,.145],[.49,.92,z*.26,.13,.13],[.66,.86,z*.26,.10,.095],[.79,.86,z*.26,.005,.006]],coal,22,16,.035);
  sculptTo([[-.48,1.83,z*.31,.135,.145],[-.37,1.76,z*.39,.18,.17],[-.16,1.58,z*.49,.15,.155],[.08,1.57,z*.48,.12,.13],[.33,1.68,z*.403,.118,.126]],red,armTarget,22,18,.09);
  sculptTo([[.23,1.64,z*.421,.11,.12],[.29,1.663,z*.41,.156,.138],[.365,1.692,z*.401,.143,.132],[.394,1.702,z*.403,.112,.111]],fur,armTarget,12,18,.095);
  sculptTo([[.342,1.706,z*.394,.08,.084],[.44,1.719,z*.39,.102,.103],[.51,1.707,z*.39,.101,.099],[.569,1.676,z*.376,.05,.064],[.59,1.668,z*.374,.008,.01]],mitt,armTarget,18,15,.034);
  const r1=tube([[.48,1.70,z*.38],[.94,1.49,z*.42],[1.34,1.25,z*.51],[2.08,1.16,z*.75],[2.29,1.22,z*.82]],.020,wood);
  const r2=tube([[.46,1.715,z*.41],[.94,1.51,z*.45],[1.34,1.271,z*.52],[2.10,1.18,z*.78]],.008,gold);
  if(z===1)rightReins.push(r1,r2);
  add(sphere,mitt,.477,1.745,z*.32,.073,.051,.063,armTarget);
  // Shearling's curled lower lip and the glove welt read in side silhouette.
  const cuffWarm=mat(0xe5caaa,.02,.8), cuffShadow=mat(0xa37b66,0,.9);
  tubeTo([[.277,1.687,z*.548],[.292,1.769,z*.501],[.309,1.805,z*.425],[.332,1.751,z*.335]],.019,cuffWarm,armTarget);
  tubeTo([[.397,1.727,z*.478],[.447,1.748,z*.478],[.508,1.740,z*.459]],.010,cuffShadow,armTarget);
  tubeTo([[-.465,1.852,z*.374],[-.412,1.812,z*.494],[-.307,1.699,z*.572],[-.188,1.608,z*.603],[-.085,1.596,z*.595]],.021,velvetHem,armTarget);
  tube([[-.785,1.82,z*.385],[-.895,1.66,z*.402],[-.963,1.493,z*.382],[-.969,1.42,z*.363]],.020,velvetShade);
  tube([[-.774,1.815,z*.389],[-.883,1.649,z*.406],[-.954,1.496,z*.388],[-.960,1.42,z*.370]],.010,velvetHem);
 }
 sculpt([[-.45,1.9,0,.265,.326],[-.40,1.973,0,.309,.383],[-.352,2.028,0,.239,.295]],fur,14,21,.07);
 // Continuous cheek planes, inset eyes and warm complexion under the fur brim (挂载到可转头致意的 santaHeadInner).
 const capVelvet=mat(0xa12326,.015,.88), lid=mat(0x9a5948,0,.87), innerEar=mat(0xb97562,0,.86);
 const eyewire=mat(0xa7703d,.51,.43), goldenStitch=mat(0xce9250,.34,.55), fleeceShadow=mat(0xe0caba,0,.93);
 eyewire.emissive.setHex(0x6e3d1f);eyewire.emissiveIntensity=.21;
 grain(capVelvet,.15,158);
 sculptTo([[-.375,1.968,0,.058,.083],[-.311,2.057,0,.247,.243],[-.276,2.168,0,.298,.294],[-.304,2.268,0,.257,.271],[-.347,2.345,0,.224,.259],[-.389,2.425,0,.174,.179],[-.422,2.452,0,.028,.026]],face,santaHeadInner,32,27,.031);
 for(const z of [-1,1]){
  const cheek=add(sphere,face,-.149,2.143,z*.230,.143,.094,.073,santaHeadInner);cheek.rotation.x=z*.24;
  const ear=add(sphere,face,-.402,2.212,z*.274,.067,.086,.077,santaHeadInner);ear.rotation.x=z*.30;
  add(sphere,innerEar,-.398,2.204,z*.334,.027,.041,.016,santaHeadInner);
  sculptTo([[-.492,2.375,z*.228,.057,.044],[-.487,2.315,z*.259,.052,.048],[-.443,2.252,z*.293,.033,.034],[-.411,2.210,z*.306,.007,.009]],beardCore,santaHeadInner,18,14,.085);

  const eye=add(sphere,sclera,-.090,2.254,z*.191,.089,.035,.047,santaHeadInner);eye.rotation.y=z*.59;
  add(sphere,iris,-.007,2.255,z*.207,.024,.027,.023,santaHeadInner);add(sphere,coal,.010,2.256,z*.210,.016,.018,.016,santaHeadInner);
  add(sphere,whisker,.021,2.266,z*.211,.009,.009,.009,santaHeadInner);
  sculptTo([[-.17,2.257,z*.244,.004,.004],[-.116,2.276,z*.237,.010,.014],[-.063,2.281,z*.218,.014,.012],[-.013,2.263,z*.183,.006,.006]],lid,santaHeadInner,17,10,.025);
  sculptTo([[-.231,2.302,z*.279,.004,.006],[-.170,2.325,z*.267,.020,.025],[-.097,2.336,z*.225,.026,.023],[-.030,2.313,z*.166,.006,.007]],beardCore,santaHeadInner,17,12,.08);
  const outline=[];
  for(let j=0;j<=28;j++){const a=j*2*Math.PI/28;
   outline.push([.034-.112*Math.cos(a),2.234+.059*Math.sin(a),z*(.185+.077*Math.cos(a))]);}
  tubeTo(outline,.009,eyewire,santaHeadInner);
  tubeTo([[-.075,2.252,z*.259],[-.152,2.273,z*.300],[-.258,2.264,z*.309],[-.357,2.237,z*.300]],.007,eyewire,santaHeadInner);
  tubeTo([[-.164,2.216,z*.248],[-.189,2.215,z*.266],[-.213,2.223,z*.280]],.005,blush,santaHeadInner);
 }
 tubeTo([[.130,2.234,-.108],[.149,2.255,-.059],[.154,2.260,0],[.149,2.255,.059],[.130,2.234,.108]],.008,eyewire,santaHeadInner);
 sculptTo([[.002,2.318,0,.037,.064],[.017,2.261,0,.056,.071],[.053,2.215,0,.074,.079],[.088,2.173,0,.093,.104],[.069,2.135,0,.036,.064],[.044,2.126,0,.012,.023]],face,santaHeadInner,27,25,.021);
 for(const z of [-1,1])add(sphere,lid,.104,2.144,z*.070,.020,.010,.014,santaHeadInner);
 sculptTo([[-.167,2.19,0,.23,.261],[-.076,2.066,0,.226,.318],[-.139,1.914,0,.206,.287],[-.247,1.797,0,.126,.216],[-.389,1.744,.032,.062,.105],[-.535,1.751,.045,.002,.004]],beard,santaHeadInner,33,26,.074);
 for(let i=0;i<18;i++){let z=(i/17-.5)*.53,k=Math.abs(z),f=rand(),sx=-.004-.62*k;
  sculptTo([[sx,2.105+f*.043,z,.031,.034],[sx+.039,1.979+f*.071,z*1.04,.042,.044],[sx-.039,1.887+f*.05,z*1.12,.036,.039],[sx-.14,1.76+f*.115,z*1.22,.022,.023],[sx-.28-f*.09,1.736+f*.11,z*1.34+.04,.003,.004]],i%5===0?beardShade:i%3===0?whisker:beardCore,santaHeadInner,16,8,.1);
 }
 tubeTo([[.121,2.064,-.102],[.143,2.036,-.061],[.166,2.028,0],[.143,2.036,.061],[.121,2.064,.102]],.010,lipShade,santaHeadInner);
 sculptTo([[.131,2.018,0,.035,.112],[.151,1.992,0,.028,.085],[.108,1.960,0,.016,.045]],beardCore,santaHeadInner,14,16,.05);
 for(const z of [-1,1]){
  sculptTo([[.062,2.12,z*.028,.047,.051],[.116,2.101,z*.119,.07,.065],[.046,2.069,z*.225,.057,.058],[-.096,2.048,z*.304,.033,.033],[-.205,2.089,z*.336,.002,.003]],whisker,santaHeadInner,22,13,.075);
  for(let j=0;j<4;j++){
   const zz=.125+j*.047,fall=.032*j;
   sculptTo([[.114-j*.055,2.057+fall*.16,z*zz,.016,.015],[.102-j*.059,1.96+fall*.27,z*(zz+.027),.029,.026],[.016-j*.063,1.854+fall*.55,z*(zz+.015),.029,.026],[-.12-j*.064,1.775+fall*.27,z*(zz-.004),.022,.019],[-.27-j*.065,1.749+fall*.20,z*(zz-.022),.003,.005]],j%2===0?beardCore:whisker,santaHeadInner,18,13,.094);
  }
  for(let k=0;k<3;k++)tubeTo([[-.016,2.123-.02*k,z*.095],[.146,2.116-.022*k,z*.13],[.059,2.099-.025*k,z*.213],[-.131,2.053-.006*k,z*.299]],.006,beard,santaHeadInner);
 }
 sculptTo([[-.371,2.337,0,.267,.279],[-.389,2.393,0,.344,.335],[-.419,2.454,0,.329,.315],[-.437,2.488,0,.264,.260]],fur,santaHeadInner,24,29,.077);
 const seam=[],braid=[];
 for(let i=0;i<=32;i++){const a=i*Math.PI/16;
  seam.push([-.393+.319*Math.cos(a),2.376+.015*Math.cos(a*3),.316*Math.sin(a)]);
  braid.push([-.449+.287*Math.cos(a),2.482+.017*Math.sin(a),.282*Math.sin(a)]);
 }
 tubeTo(seam,.013,fleeceShadow,santaHeadInner);tubeTo(braid,.010,goldenStitch,santaHeadInner);
 sculptTo([[-.400,2.396,0,.268,.273],[-.458,2.50,0,.329,.319],[-.570,2.635,-.023,.275,.265],[-.777,2.704,-.064,.193,.181],[-.996,2.658,-.064,.132,.126],[-1.156,2.568,-.033,.078,.080],[-1.253,2.476,-.004,.039,.061]],capVelvet,santaHeadInner,35,28,.062);
 add(sphere,fur,-1.252,2.473,0,.131,.121,.136,santaHeadInner);
 const fleece=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),fur,380),fd=new T.Object3D();
 for(let i=0;i<fleece.count;i++){let a=rand()*6.283185,b=rand(),r=rand(),mode=i%5;
  if(mode===0){let y=2*b-1,l=Math.sqrt(1-y*y);fd.position.set(-1.252+.123*l*Math.cos(a),2.473+.112*y,.128*l*Math.sin(a))}
  else if(mode===1)fd.position.set(-.396+(.29+.013*r)*Math.cos(a),1.983+(b-.5)*.099,.365*Math.sin(a));
  else fd.position.set(-.397+(.327+.010*r)*Math.cos(a),2.392+(b-.5)*.081+.012*Math.cos(a*2),.319*Math.sin(a));
  fd.scale.setScalar(mode>1?.009+.013*r*r:.010+.018*r*r);fd.updateMatrix();fleece.setMatrixAt(i,fd.matrix);
 }santaHeadInner.add(fleece);
 const lamp=new T.MeshBasicMaterial({color:0xffd995});add(cube,lamp,1.22,1.345,.59,.105,.148,.114);
 add(cube,wood,1.22,1.25,.59,.166,.042,.17);add(new T.CylinderGeometry(.036,.119,.067,4),gold,1.22,1.447,.59);
 for(const dx of [-.062,.062])for(const dz of [-.064,.064])tube([[1.22+dx,1.25,.59+dz],[1.22+dx*.96,1.433,.59+dz*.96]],.009,gold);
 tube([[1.184,1.465,.59],[1.196,1.514,.59],[1.242,1.512,.59],[1.254,1.463,.59]],.009,wood);
 // 使用场景常驻的点光源（options.santaLight），彻底避免触发圣诞老人时动态增减场景灯光数量导致 Three.js 同步重编译全场景着色器卡顿几秒！
 const santaFollowLight=options.santaLight||null;
 const lightWorldPos=new T.Vector3();
 // 雪橇半空飞翔璀璨鎏金魔法星尘尾流（160 颗跟随曲线飘洒闪烁）
 const trailCount=160;
 const trailGeo=new T.BufferGeometry();
 const trailPos=new Float32Array(trailCount*3);
 const trailCol=new Float32Array(trailCount*3);
 const trailSeed=Array.from({length:trailCount},(_,i)=>({
  lag:0.008+(i/trailCount)*0.22,
  ox:(rand()-.5)*1.25,
  oy:(rand()-.5)*0.85,
  oz:(rand()-.5)*1.25,
  ph:rand()*6.28
 }));
 for(let i=0;i<trailCount;i++){
  const gold=i%3!==0;
  trailCol[i*3]=1.0;
  trailCol[i*3+1]=gold?0.86:0.96;
  trailCol[i*3+2]=gold?0.46:1.0;
 }
 trailGeo.setAttribute('position',new T.BufferAttribute(trailPos,3));
 trailGeo.setAttribute('color',new T.BufferAttribute(trailCol,3));
 const trailCv=document.createElement('canvas');trailCv.width=48;trailCv.height=48;
 const tctx=trailCv.getContext('2d');
 const tg=tctx.createRadialGradient(24,24,1,24,24,22);
 tg.addColorStop(0,'rgba(255,252,235,1)');
 tg.addColorStop(0.45,'rgba(255,216,120,0.75)');
 tg.addColorStop(1,'rgba(255,190,80,0)');
 tctx.fillStyle=tg;tctx.fillRect(0,0,48,48);
 const trailMat=new T.PointsMaterial({
  size:0.24,
  map:new T.CanvasTexture(trailCv),
  vertexColors:true,
  transparent:true,
  opacity:0,
  depthWrite:false,
  blending:T.AdditiveBlending
 });
 const magicTrail=new T.Points(trailGeo,trailMat);
 magicTrail.frustumCulled=false;
 magicTrail.visible=false;
 scene.add(magicTrail);
 const trailSamplePt=new T.Vector3();
 // Camera-facing near/far spray is emitted along the moving outside runner;
 // packed buffers are updated in place so direction and coverage scrub deterministically.
 const low=options.lowQuality, nClump=low?75:196, nPowder=low?470:1550, nMist=low?104:238;
 const flake=new T.IcosahedronGeometry(1,1);
 const snowVertices=flake.attributes.position;for(let i=0;i<snowVertices.count;i++){
  const x=snowVertices.getX(i),y=snowVertices.getY(i),z=snowVertices.getZ(i),n=1+.15*Math.sin(x*18-z*11)*Math.cos(y*9+z*6);
  snowVertices.setXYZ(i,x*n,y*n,z*n);
 }flake.computeVertexNormals();
 const spray=new T.InstancedMesh(flake,snow,nClump);
 spray.frustumCulled=false;group.add(spray);spray.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const powdered=(count,mist)=>{
  const g=new T.BufferGeometry(),coords=new Float32Array(count*3),power=new Float32Array(count),sizes=new Float32Array(count);
  g.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('spraySeed',new T.BufferAttribute(Float32Array.from({length:count},(_,j)=>(j*.6180339)%1),1));
  g.setAttribute('strength',new T.BufferAttribute(power,1).setUsage(T.DynamicDrawUsage));g.setAttribute('flakeSize',new T.BufferAttribute(sizes,1).setUsage(T.DynamicDrawUsage));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{mist:{value:Number(mist)}},
   vertexShader:`attribute float strength, flakeSize, spraySeed;varying float weight,grain;uniform float mist;
    void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(flakeSize/max(.28,-q.z),.5,mix(24.,64.,mist));weight=strength;grain=spraySeed;}`,
   fragmentShader:`varying float weight,grain;uniform float mist;
    void main(){vec2 p=gl_PointCoord-.5;float angle=(grain-.5)*1.02-.16;
     vec2 mp=vec2(dot(p,vec2(cos(angle),sin(angle))),dot(p,vec2(-sin(angle),cos(angle))));
     mp.y+=.035*sin(mp.x*12.+grain*13.);
     float r=mix(dot(p,p),dot(mp*vec2(1.,2.55),mp*vec2(1.,2.55)),mist);
     float wav=mix(0.,.018*sin(mp.x*30.+grain*19.)*cos(mp.y*21.-grain*9.),mist);
     float softness=mix(.024,.123,mist);
     float f=exp(-max(0.,r+wav)/softness)*(1.-smoothstep(.12,.247,r+wav));
     vec3 c=mix(vec3(.72,.79,.88),vec3(.98,.94,.87),grain);
     gl_FragColor=vec4(c,f*weight);
    #include <colorspace_fragment>
    }`});
  const points=new T.Points(g,m);points.frustumCulled=false;group.add(points);return {coords,power,sizes,g,points};
 };
 const powder=powdered(nPowder,false),mist=powdered(nMist,true);
 spray.name='Drift · wet snow grains';powder.points.name='Drift · airborne powder';mist.points.name='Drift · suspended snow';
 // Depth-tested puffs overlap along a continuous world-space wake. Each expands
 // through a tilted three-dimensional slice, rather than painting a stripe or overlay.
 const ribbonRows=45,ribbonCount=ribbonRows*4*2;
 const rbPos=new Float32Array(ribbonCount*3),rbUV=new Float32Array(ribbonCount*2),rbEnergy=new Float32Array(ribbonCount),rbPhase=new Float32Array(ribbonCount);
 const rbIndices=[];
 for(let layer=0;layer<2;layer++)for(let row=0;row<ribbonRows;row++){
  const b=(layer*ribbonRows+row)*4,phase=(row*.61803399+layer*.33)%1;rbIndices.push(b,b+1,b+2,b+2,b+1,b+3);
  for(let corner=0;corner<4;corner++){rbUV.set([corner%2,corner>1?1:0],(b+corner)*2);rbPhase[b+corner]=phase;}
 }
 const rbGeo=new T.BufferGeometry();
 rbGeo.setAttribute('position',new T.BufferAttribute(rbPos,3).setUsage(T.DynamicDrawUsage));
 rbGeo.setAttribute('uv',new T.BufferAttribute(rbUV,2));rbGeo.setAttribute('streamEnergy',new T.BufferAttribute(rbEnergy,1).setUsage(T.DynamicDrawUsage));
 rbGeo.setAttribute('eddyPhase',new T.BufferAttribute(rbPhase,1));rbGeo.setIndex(rbIndices);
 const rbMaterial=new T.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,uniforms:{wakeAge:{value:0}},
  vertexShader:`attribute float streamEnergy,eddyPhase;varying vec2 field;varying float push,phase;
   void main(){field=uv;push=streamEnergy;phase=eddyPhase;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float wakeAge;varying vec2 field;varying float push,phase;
   float flakeHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float driftNoise(vec2 p){vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
    return mix(mix(flakeHash(i),flakeHash(i+vec2(1.,0.)),a.x),mix(flakeHash(i+vec2(0.,1.)),flakeHash(i+1.),a.x),a.y);}
   void main(){
    vec2 q=field*2.-1.;vec2 u=field*3.4+phase*11.+vec2(-wakeAge*8.1,wakeAge*4.4);
    float fold=driftNoise(u),fibers=driftNoise(u*2.35+vec2(2.5,-1.4)),grit=driftNoise(u*6.75);
    q.x+=.16*sin(q.y*3.4+phase*6.28)+(fold-.5)*.30;
    q.y+=.13*cos(q.x*3.1+phase*6.28)+(fibers-.5)*.17;
    float lengthwise=length(q*vec2(1.,1.14));
    float edge=1.-smoothstep(.05,.84,lengthwise);
    float swirls=smoothstep(.08,.80,fold*.52+fibers*.35+grit*.13);
    vec3 ice=mix(vec3(.58,.64,.70),vec3(.95,.95,.93),smoothstep(.16,.78,fold*.58+fibers*.42));
    gl_FragColor=vec4(ice,push*edge*(.29+.71*swirls));
    #include <colorspace_fragment>
   }`
 });
 const ribbon=new T.Mesh(rbGeo,rbMaterial);ribbon.name='Drift · continuous runner plume';ribbon.frustumCulled=false;ribbon.visible=false;group.add(ribbon);
 const brushN=54,brush=powdered(brushN,false);brush.points.material.depthTest=false;brush.points.renderOrder=1001;
 const puffs=Array.from({length:brushN},()=>({u:0,v:0,at:-1e3,x:0,y:0}));let cursor=0,clock=0,prevBrush=-1e3;
 const dummy=new T.Object3D(), seeds=Array.from({length:nClump+nPowder+nMist},()=>[rand(),rand(),rand(),rand(),rand(),rand()]);
 const res=256,pixels=new Uint8Array(res*res*4),cell=new Uint8Array(res*res), paperZone=new Uint8Array(res*res);
 const maskTexture=new T.DataTexture(pixels,res,res);maskTexture.minFilter=T.LinearFilter;maskTexture.magFilter=T.LinearFilter;maskTexture.needsUpdate=true;
 let countZone=0,cleaned=0,zoneAspect=0;
 for(let i=0;i<res*res;i++)pixels[i*4+3]=255;
 const paperWidth=asp=>Math.min(.67,asp*lerp(.84,.67,smooth(.55,1.3,asp))),paperHeight=asp=>Math.min(.725,paperWidth(asp)/.887);
 function zone(asp){
  if(Math.abs(zoneAspect-asp)<.0001)return;
  zoneAspect=asp;countZone=cleaned=0;
  const halfW=paperWidth(asp)*.5,halfH=paperHeight(asp)*.5;
  for(let j=0;j<res;j++)for(let i=0;i<res;i++){const x=((i+.5)/res-.5)*asp-.014,y=(j+.5)/res-.5;
   const ax=x*.992+y*.125,ay=-x*.125+y*.992,id=j*res+i;
   paperZone[id]=Math.abs(ax)<halfW&&Math.abs(ay)<halfH?1:0;countZone+=paperZone[id];cleaned+=paperZone[id]*cell[id]/255;
  }
 }
 zone(Math.max(.2,camera.aspect));
 const clampUV=p=>Number.isFinite(p)?clamp(p):0;
 function sampleMask(u,v){const x=Math.min(res-1,Math.floor(clampUV(u)*res)),y=Math.min(res-1,Math.floor(clampUV(v)*res));return cell[y*res+x]/255;}
 function resetTrace(){cell.fill(0);for(let i=0;i<cell.length;i++)pixels[i*4]=0;cleaned=0;prevBrush=-1e3;for(const q of puffs)q.at=-1e3;maskTexture.needsUpdate=true;}
 function trace(u,v,prevU=u,prevV=v,radius=.064){
  if(![u,v,prevU,prevV].every(Number.isFinite))return cleaned/countZone;
  u=clamp(u);v=clamp(v);prevU=clamp(prevU);prevV=clamp(prevV);
  radius=Math.max(.018,Math.min(.17,radius||.064));const asp=Math.max(.2,camera.aspect),rx=radius/asp;zone(asp);
  const ix0=Math.max(0,Math.floor(res*(Math.min(u,prevU)-rx*1.35))),ix1=Math.min(res-1,Math.ceil(res*(Math.max(u,prevU)+rx*1.35)));
  const iy0=Math.max(0,Math.floor(res*(Math.min(v,prevV)-radius*1.35))),iy1=Math.min(res-1,Math.ceil(res*(Math.max(v,prevV)+radius*1.35)));
  const dx=(u-prevU)*asp,dy=v-prevV,len=dx*dx+dy*dy;
  for(let j=iy0;j<=iy1;j++)for(let i=ix0;i<=ix1;i++){
   const id=j*res+i, x=((i+.5)/res-prevU)*asp,y=(j+.5)/res-prevV, t=len>0?clamp((x*dx+y*dy)/len):0;
   const grain=(Math.sin(i*.455+j*.152)*Math.cos(j*.547-i*.182))*.10+(Math.cos(i*1.9+j*2.66))*.042;
   const d=Math.hypot(x-dx*t,y-dy*t)/(radius*(1+grain));
   const val=Math.round(255*(1-smooth(.54,1.08,d)));
   if(val>cell[id]){if(paperZone[id])cleaned+=(val-cell[id])/255;cell[id]=val;pixels[id*4]=val}
  }
  if(clock-prevBrush>.025){
   const dir=Math.atan2(dy,dx);
   for(let k=0;k<8;k++){const q=puffs[cursor++%brushN],a=dir+(k%2?1:-1)*(1.03+rand()*.7),m=.029+rand()*.10;
    q.u=u+Math.cos(a)*radius/asp*.72;q.v=v+Math.sin(a)*radius*.72;q.at=clock;q.x=Math.cos(a)*m/asp;q.y=Math.sin(a)*m;
   }prevBrush=clock;
  }
  maskTexture.needsUpdate=true;return cleaned/countZone;
 }
 const paperGroup=new T.Group();frost.add(paperGroup);
 const paperGeo=new T.PlaneGeometry(1,1),paperMesh=add(paperGeo,new T.MeshBasicMaterial({color:0xe8d5ac,toneMapped:false,transparent:true,opacity:0,depthTest:false,depthWrite:false}),0,0,0,1,1,1,paperGroup);paperMesh.renderOrder=997;
 const paperShadow=add(paperGeo,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{shade:{value:0}},vertexShader:'varying vec2 uvShadow;void main(){uvShadow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 uvShadow;uniform float shade;void main(){vec2 e=abs(uvShadow-.5);float k=1.-smoothstep(.389,.49,length(max(vec2(0.),e-vec2(.33)))+.33);gl_FragColor=vec4(.082,.071,.065,shade*k);}' }),0,0,0,1,1,1,paperGroup);paperShadow.renderOrder=996;paperShadow.scale.set(1.128,1.132,1);paperShadow.position.set(.013,-.019,-.012);
 const letterPreview=options.letterPreview;
 let paperCanvas,paperTexture,paperBackground,paperDirty=true,previewMounted=false,previewLayout='';
 const paperWLogical=1100,paperHLogical=1240;
 const letterFont=px=>`400 ${px}px "Noto Sans CJK SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "WenQuanYi Micro Hei", system-ui, sans-serif`;
 const defaultLetter={title:'雪夜来信',recipient:'亲爱的朋友：',body:'愿这个冬天，有一棵为你亮着的树。\n愿雪落下来时，你想起的是那些温柔的时刻。',signature:'在雪夜想念你的人'};
 const letterLimits={title:64,recipient:80,body:1800,signature:70},letter={};
 function setLetter(value={}){
  for(const key of Object.keys(defaultLetter)){
   const text=typeof value?.[key]==='string'?value[key].slice(0,letterLimits[key]):defaultLetter[key];
   if(letter[key]!==text)paperDirty=true;
   letter[key]=text;
  }
 }
 function makePaperBackground(){
  const w=paperWLogical,h=paperHLogical,base=document.createElement('canvas');
  base.width=w;base.height=h;
  const c=base.getContext('2d'),p=Math.PI*2,path=new Path2D();path.moveTo(w-15,9);
  for(let j=0;j<=38;j++){let y=10+(h-20)*j/38;path.lineTo(w-14+Math.sin(j*2.04)*3+Math.sin(j*.78)*4,y)}
  for(let j=0;j<=38;j++)path.lineTo(w-13-(w-28)*j/38,h-10+Math.sin(j*1.65)*3+Math.cos(j*.66)*4);
  for(let j=0;j<=38;j++)path.lineTo(13+Math.sin(j*1.41)*4+Math.cos(j*.81)*2,h-10-(h-20)*j/38);
  for(let j=0;j<=38;j++)path.lineTo(13+(w-27)*j/38,10+Math.sin(j*2.11)*2+Math.cos(j*.66)*4);
  path.closePath();c.clip(path);let wash=c.createLinearGradient(0,0,w,h);wash.addColorStop(0,'#f0dfbf');wash.addColorStop(.35,'#f7ecd3');wash.addColorStop(.74,'#ead8b6');wash.addColorStop(1,'#dcc194');c.fillStyle=wash;c.fillRect(0,0,w,h);
  let paperSeed=91357;const randPaper=()=>((paperSeed=(1664525*paperSeed+1013904223)>>>0)/4294967296);
  for(let i=0;i<15500;i++){const x=randPaper()*w,y=randPaper()*h,r=randPaper(),n=randPaper();c.fillStyle=r>.58?'rgba(255,251,239,.14)':'rgba(127,91,39,.074)';c.fillRect(x,y,.38+r*7, .35+n*1.24)}
  c.strokeStyle='#b99a6370';c.lineWidth=1.3;c.strokeRect(53,54,w-106,h-108);
  c.beginPath();c.moveTo(w/2-87,262);c.lineTo(w/2+87,262);c.stroke();
  function star(x,y,r){
   c.beginPath();
   for(let k=0;k<8;k++){
    const a=(k-2)*Math.PI/4,d=k%2?.29*r:r,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(k===0)c.moveTo(px,py);else c.lineTo(px,py);
   }c.closePath();c.fill();
  }
  c.textAlign='center';c.fillStyle='#795b34';c.font=letterFont(24);
  c.fillText('A   W I N T E R   W I S H',w/2,111);star(w/2-174,103,7);star(w/2+174,103,7);
  const cx=w-132,cy=h-124;
  c.fillStyle='#67382f';c.beginPath();c.moveTo(cx+48,cy);for(let i=0;i<=90;i++){let a=p*i/90,r=47+2.5*Math.sin(i*.57)+2*Math.cos(i*.97);c.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}c.closePath();c.fill();
  c.strokeStyle='#bc7970';c.lineWidth=1.9;c.beginPath();c.arc(cx,cy,33,0,p);c.stroke();c.fillStyle='#cf9587';star(cx,cy,16);
  return base;
 }
 function drawLetter(previewDensity=0){
  if(typeof document==='undefined')return;
  const w=paperWLogical,h=paperHLogical;
  const density=Math.min(previewDensity||(camera.aspect<1?2:2.5),(options.maxPaperTextureSize||4096)/h);
  const bw=Math.max(1,Math.floor(w*density)),bh=Math.max(1,Math.floor(h*density));
  if(!paperDirty&&paperCanvas?.width===bw&&paperCanvas.height===bh)return;
  // Cache the texture of the stationery at its logical size. The type is
  // composited at display density while the paper grain is generated once.
  paperBackground??=makePaperBackground();
  if(!paperCanvas){
   paperCanvas=document.createElement('canvas');
   paperTexture=new T.CanvasTexture(paperCanvas);paperTexture.colorSpace=T.SRGBColorSpace;
   // A fixed letter plane needs the crisp base raster, not trilinear mip smoothing.
   paperTexture.generateMipmaps=false;paperTexture.minFilter=T.LinearFilter;paperTexture.magFilter=T.LinearFilter;
   paperTexture.anisotropy=Math.max(1,Math.min(8,options.maxPaperAnisotropy||8));
   paperMesh.material.map=paperTexture;paperMesh.material.color.set(0xffffff);paperMesh.material.needsUpdate=true;
  }
  if(paperCanvas.width!==bw)paperCanvas.width=bw;if(paperCanvas.height!==bh)paperCanvas.height=bh;
  const c=paperCanvas.getContext('2d');c.setTransform(bw/w,0,0,bh/h,0,0);c.clearRect(0,0,w,h);
  if('fontKerning' in c)c.fontKerning='normal';
  if('textRendering' in c)c.textRendering='optimizeLegibility';
  c.drawImage(paperBackground,0,0);
  function ink(text,x,y,max,width){
   c.fillStyle='#302318';
   if(width>0){c.save();c.strokeStyle=c.fillStyle;c.lineWidth=width;c.lineJoin='round';c.strokeText(text,x,y,max);c.restore();}
   c.fillText(text,x,y,max);
  }
  c.textAlign='center';c.font=letterFont(64);ink(letter.title,w/2,222,w-165,1.65);
  const box=w-210;c.textAlign='left';c.font=letterFont(41);ink(letter.recipient,108,355,box,.85);
  const paragraphs=letter.body.split('\n').map(paragraph=>paragraph.match(/[^\x00-\x7f]|[A-Za-z0-9’'-]+|./gu)||[]);
  function layout(fontSize){
   const step=fontSize*1.43,maxRows=Math.floor(540/step),lines=[];
   c.font=letterFont(fontSize);
   for(const tokens of paragraphs){
    let line='';
    for(const token of tokens){
     if(c.measureText(line+token).width<=box){line+=token;continue;}
     if(line){lines.push(line.trim());if(lines.length>maxRows)return {lines,step,maxRows};}
     line=token.trimStart();
     if(c.measureText(line).width>box){
      let fragment='';
      for(const char of line){
       if(fragment&&c.measureText(fragment+char).width>box){
        lines.push(fragment);if(lines.length>maxRows)return {lines,step,maxRows};fragment='';
       }
       fragment+=char;
      }
      line=fragment;
     }
    }
    lines.push(line.trim());if(lines.length>maxRows)break;
   }
   return {lines,step,maxRows};
  }
  // Keep the paper preview readable. The HTML reader holds the full letter.
  let low=30,high=37,chosen=30,display;
  while(low<=high){
   const size=Math.floor((low+high)/2),candidate=layout(size);
   if(candidate.lines.length<=candidate.maxRows){chosen=size;display=candidate;low=size+1;}
   else high=size-1;
  }
  const {lines,step,maxRows}=display||layout(chosen);
  c.font=letterFont(chosen);
  if(lines.length>maxRows){
   const last=[...lines[maxRows-1]];
   while(last.length&&c.measureText(last.join('')+'…').width>box)last.pop();
   lines[maxRows-1]=last.join('').trimEnd()+'…';
  }
  lines.slice(0,maxRows).forEach((line,i)=>ink(line,108,432+i*step,box,.80));
  c.textAlign='right';c.font=letterFont(41);ink(letter.signature,w-193,h-175,box-95,.80);
  paperDirty=false;paperTexture.needsUpdate=true;
 }
 setLetter(options.letter);
 const film=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{cover:{value:0},clearOut:{value:0},age:{value:0},aspect:{value:1},erase:{value:maskTexture}},vertexShader:'varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec2 uvv;uniform float cover,clearOut,aspect,age;uniform sampler2D erase;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float bed(vec2 q){return noise(q*9.)*.42+noise(q*19.)*.31+noise(q*49.)*.17+noise(q*125.)*.1;}
 void main(){
  vec2 p=(uvv-.5)*vec2(aspect,1.);
  vec2 q=p+vec2(noise(p*4.+4.1),noise(p*4.+6.1))*.035;
  float bedding=bed(q);
  // A locked-on bottom bank driven upward by the impacting powder sheet. No lens
  // stamps above this connected front; lobes and curled flecks move with its edge.
  float coarse=noise(vec2(p.x*6.2,cover*3.1));
  float ripple=noise(vec2(p.x*21.+(uvv.y+cover)*3.2,cover*7.1));
  float turbulence=(.112*(coarse-.5)+.058*(ripple-.5)+(uvv.x-.5)*.101)
     *smoothstep(0.,.17,cover)*(1.-smoothstep(.83,1.,cover));
  float gap=cover*1.211-.081+turbulence-uvv.y+(bedding-.5)*.061;
  float snowbank=smoothstep(-.034,.057,gap);
  float edgeMist=smoothstep(-.078,.018,gap)*.22*smoothstep(0.,.10,cover);
  float accumulation=max(snowbank,edgeMist);
  float raw=texture2D(erase,uvv).r,cleared=smoothstep(.27,.83,raw),ridge=smoothstep(.035,.41,raw)*(1.-smoothstep(.5,.87,raw));
  float relief=(bed(q+.0038)-bed(q-.003)*.91)*3.1;
  float crystal=pow(noise(q*540.+noise(q*139.)),9.);
  float mid=noise(q*125.+vec2(0,age*.004))*noise(q*212.);
  float slide=pow(noise(vec2(q.x*190.,q.y*16.+age*.28)),17.)*noise(p*7.);
  float bulk=mix(.965,1.,smoothstep(.24,.58,bedding+.1*mid));
  // Once fully snowed in, the unbrushed film is opaque; the card never ghosts.
  bulk=mix(bulk,1.,smoothstep(.974,1.,cover)*(1.-clearOut));
  float thickness=bulk*(1.-cleared);
  float rim=smoothstep(.31,.51,max(abs(uvv.x-.5),abs(uvv.y-.5))+.09*(bedding-.5))*.34;
  vec3 c=mix(vec3(.60,.65,.70),vec3(.91,.93,.92),smoothstep(.13,.75,bedding+.18*relief+.10*mid));
  c+=vec3(.17,.15,.12)*(crystal*1.7+slide*.4+ridge*.9);
  gl_FragColor=vec4(c,accumulation*thickness*mix(1.,rim,clearOut)+accumulation*ridge*.14*(1.-clearOut));
  #include <colorspace_fragment>
 }`});
 const sheet=add(new T.PlaneGeometry(1,1),film,0,0,0,1,1,1,frost);sheet.renderOrder=999;
 const pos=new T.Vector3(),rot=new T.Quaternion(),sample=new T.Vector3();
 const introGroup=new T.Group();scene.add(introGroup);introGroup.position.set(-3.20,0,-4.35);
 rig.updateMatrixWorld(true);const targets=[],colors=[];
 rig.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material.color)return;
  const a=o.geometry.getAttribute('position');if(!a)return;
  let n=Math.min(85,Math.max(13,Math.floor(a.count*.068)));
  for(let k=0;k<n;k++){const i=Math.floor(rand()*a.count);sample.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);targets.push(sample.x,sample.y,sample.z);let c=o.material.color;colors.push(c.r,c.g,c.b);}
 });
 const introN=targets.length/3,introGeo=new T.BufferGeometry(), introF=new Float32Array(introN*3),starts=new Float32Array(introN*4);
 introGeo.setAttribute('position',new T.BufferAttribute(introF,3).setUsage(T.DynamicDrawUsage));introGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 for(let i=0;i<introN;i++)starts.set([rand(),rand(),rand(),rand()],i*4);
 const introMat=new T.PointsMaterial({size:.032,vertexColors:true,transparent:true,depthWrite:false});const introSprites=new T.Points(introGeo,introMat);introSprites.frustumCulled=false;introGroup.add(introSprites);
 function setIntro(f,time=0){
  f=clamp(f);if(f>0)groove.visible=false;if(f===0){introGroup.visible=false;shatterGroup.visible=false;cardGroup.visible=false;magicTrail.visible=false;if(santaFollowLight)santaFollowLight.intensity=0;return;}
  if(rig.parent!==introGroup)introGroup.add(rig);
  introGroup.position.y=(options.groundHeight?.(-3.20,-4.35)??0)+.032;introGroup.rotation.y=0;
  const scale=carriageScale();
  introGroup.visible=true;group.visible=false;rig.visible=f>.92;rig.position.set(0,0,0);rig.rotation.set(0,0,0);rig.scale.setScalar(scale*smooth(.91,1,f));introSprites.visible=f>.07&&f<1;
  if(introSprites.visible){for(let i=0;i<introN;i++){const id=i*4,a=starts[id],b=starts[id+1],c=starts[id+2],d=starts[id+3],v=smooth(.07+d*.23,.91+d*.055,f),j=i*3;introF[j]=lerp((a-.5)*6,targets[j]*scale,v)+(1-v)*Math.sin(3*b+time*.8)*.6;introF[j+1]=lerp(3+c*5,targets[j+1]*scale,v);introF[j+2]=lerp((b-.5)*5,targets[j+2]*scale,v);}introGeo.attributes.position.needsUpdate=true;introMat.opacity=smooth(.07,.27,f)*(1-smooth(.91,1,f))}
 }
 // === 全新 3D 破窗入场、半圈丢祝福卡、半圈飞窗走 & 彻底去迷雾逻辑 ===
 const tangent=()=>Math.tan(camera.fov*Math.PI/360)/camera.zoom;
 const routeLength=36;
 function carriageScale(){return .64*lerp(.82,1.06,smooth(.50,1.40,camera.aspect));}
 const invRot=new T.Quaternion(),rigHeading=new T.Quaternion(),rigEuler=new T.Euler(0,0,0,'YXZ'),toLocal=new T.Vector3();

 // 破窗飞入 → 树左俯冲 → 屏幕正中丢卡 → 树右爬升 → 穿窗右侧飞走 的 3D 空间平滑曲线
 const breakInCurve=new T.CatmullRomCurve3([
  new T.Vector3(-6.8, 4.75, -14.8), // u=0.00 窗外左侧高空冲刺
  new T.Vector3(-2.35, 3.85, -5.5), // u=0.17 破窗撞入全景大窗左侧！
  new T.Vector3(-4.05, 2.25, 0.35), // u=0.34 俯冲绕过圣诞树左侧
  new T.Vector3( 0.0,  2.15, 5.10), // u=0.50 半圈抵达屏幕正前方中央（丢出祝福卡片！）
  new T.Vector3( 4.05, 2.55, 0.65), // u=0.67 顺势绕过圣诞树右侧
  new T.Vector3( 2.45, 4.15, -5.5), // u=0.84 穿过全景大窗右侧飞离木屋！
  new T.Vector3( 7.6,  5.95, -15.5) // u=1.00 消失在窗外雪夜松林深空
 ], false, 'catmullrom', 0.45);
 const curvePt=new T.Vector3(), curveTan=new T.Vector3();
 const lead=.17;

 // 3D 破窗玻璃碎裂特效（76 块反光立体玻璃片 + 窗口放射裂纹 + 220 颗冰晶爆裂粒子）
 const shatterGroup=new T.Group(); shatterGroup.visible=false; scene.add(shatterGroup);
 const breakCenter=new T.Vector3(-2.35, 3.85, -5.5);
 const shardCount=76;
 const shardShape=new T.Shape();
 shardShape.moveTo(0, .14); shardShape.lineTo(.11, -.04); shardShape.lineTo(.02, -.12); shardShape.lineTo(-.10, -.05); shardShape.closePath();
 const shardGeo=new T.ExtrudeGeometry(shardShape, {depth:.018, bevelEnabled:false});
 const shardMat=new T.MeshStandardMaterial({
  color:0xdcf2ff, emissive:0x6eb8ff, emissiveIntensity:.34,
  roughness:.08, metalness:.24, transparent:true, opacity:.88, side:T.DoubleSide
 });
 const shardInst=new T.InstancedMesh(shardGeo, shardMat, shardCount);
 shardInst.frustumCulled=false;
 shatterGroup.add(shardInst);
 const shardMeta=[];
 for(let i=0;i<shardCount;i++){
  const a=rand()*Math.PI*2, sp=2.4+rand()*6.8;
  shardMeta.push({
   ox:(rand()-.5)*2.1, oy:(rand()-.5)*1.7,
   vx:Math.cos(a)*sp*.55+(rand()-.3)*2.2,
   vy:Math.sin(a)*sp*.45+1.2+rand()*2.4,
   vz:3.8+rand()*6.5, // 向室内观众方向飞溅！
   rx:rand()*6.28, ry:rand()*6.28, rz:rand()*6.28,
   rvx:(rand()-.5)*14, rvy:(rand()-.5)*14, rvz:(rand()-.5)*14,
   sc:.55+rand()*1.35
  });
 }
 const shardDummy=new T.Object3D();

 // 窗口放射状碎裂冰纹蛛网贴图（破窗瞬间显现，随后魔法自愈淡出）
 const crackCanvas=document.createElement('canvas'); crackCanvas.width=512; crackCanvas.height=512;
 const ccx=crackCanvas.getContext('2d');
 ccx.translate(256,256);
 const radG=ccx.createRadialGradient(0,0,8,0,0,220);
 radG.addColorStop(0,'rgba(235,248,255,0.85)');
 radG.addColorStop(0.28,'rgba(190,228,255,0.42)');
 radG.addColorStop(1,'rgba(160,210,255,0)');
 ccx.fillStyle=radG; ccx.beginPath(); ccx.arc(0,0,220,0,Math.PI*2); ccx.fill();
 ccx.strokeStyle='rgba(240,250,255,0.92)';
 for(let i=0;i<18;i++){
  const a=(i/18)*Math.PI*2+(i%3)*.12;
  ccx.lineWidth=1.2+(i%3)*.9;
  ccx.beginPath(); ccx.moveTo(0,0);
  const r1=75+(i*31)%70, r2=170+(i*47)%75;
  ccx.lineTo(Math.cos(a+.06)*r1, Math.sin(a+.06)*r1);
  ccx.lineTo(Math.cos(a-.04)*r2, Math.sin(a-.04)*r2);
  ccx.stroke();
 }
 for(const ringR of [48, 98, 152]){
  ccx.lineWidth=1.4; ccx.beginPath();
  for(let i=0;i<=18;i++){
   const a=(i/18)*Math.PI*2, rr=ringR+Math.sin(i*2.7)*11;
   if(i===0)ccx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr); else ccx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
  }
  ccx.closePath(); ccx.stroke();
 }
 const crackTex=new T.CanvasTexture(crackCanvas); crackTex.colorSpace=T.SRGBColorSpace;
 const crackPlane=new T.Mesh(
  new T.PlaneGeometry(3.4, 3.0),
  new T.MeshBasicMaterial({map:crackTex, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false})
 );
 crackPlane.position.copy(breakCenter).add(new T.Vector3(0, 0, .14));
 shatterGroup.add(crackPlane);

 // 破窗爆裂冰晶雪雾粒子（短暂华丽飞溅，绝不糊屏！）
 const burstCount=220;
 const burstGeo=new T.BufferGeometry();
 const burstPos=new Float32Array(burstCount*3);
 const burstVel=[];
 for(let i=0;i<burstCount;i++){
  const a=rand()*Math.PI*2, sp=1.4+rand()*5.8;
  burstVel.push({
   ox:(rand()-.5)*2.0, oy:(rand()-.5)*1.5,
   vx:Math.cos(a)*sp*.65, vy:Math.sin(a)*sp*.55+1.4, vz:2.8+rand()*6.2
  });
 }
 burstGeo.setAttribute('position', new T.BufferAttribute(burstPos, 3));
 const burstMat=new T.PointsMaterial({color:0xe8f6ff, size:.16, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false});
 const burstPts=new T.Points(burstGeo, burstMat);
 shatterGroup.add(burstPts);

 // 3D 立体鎏金火漆圣诞祝福卡片（圣诞老人半圈丢出 → 一边旋转一边变大 → 定格屏幕中央提示打开！）
 const cardGroup=new T.Group(); cardGroup.visible=false; frost.add(cardGroup);
 const cardCv=document.createElement('canvas'); cardCv.width=512; cardCv.height=640;
 const kctx=cardCv.getContext('2d');
 const cg=kctx.createLinearGradient(0,0,512,640);
 cg.addColorStop(0,'#7b1622'); cg.addColorStop(0.55,'#5e1019'); cg.addColorStop(1,'#420a11');
 kctx.fillStyle=cg; kctx.fillRect(0,0,512,640);
 // 烫金华丽双边框
 kctx.strokeStyle='#e4be73'; kctx.lineWidth=7; kctx.strokeRect(24,24,464,592);
 kctx.strokeStyle='rgba(244,216,154,0.52)'; kctx.lineWidth=2.2; kctx.strokeRect(40,40,432,560);
 // 四角烫金花饰
 for(const [cx,cy] of [[58,58],[454,58],[58,582],[454,582]]){
  kctx.fillStyle='#e7c37c'; kctx.beginPath(); kctx.arc(cx,cy,7,0,Math.PI*2); kctx.fill();
 }
 // 顶部八芒星与标语
 kctx.fillStyle='#f4d48e'; kctx.textAlign='center';
 kctx.font='600 22px Georgia, serif';
 kctx.fillText('A   W I N T E R   W I S H', 256, 114);
 // 中央烫金圣诞花环与火漆蜡章
 kctx.strokeStyle='#d6ab5b'; kctx.lineWidth=4;
 kctx.beginPath(); kctx.arc(256, 295, 118, 0, Math.PI*2); kctx.stroke();
 kctx.strokeStyle='#2c613d'; kctx.lineWidth=16; kctx.setLineDash([14,9]);
 kctx.beginPath(); kctx.arc(256, 295, 108, 0, Math.PI*2); kctx.stroke();
 kctx.setLineDash([]);
 // 立体蜡质火漆章
 kctx.fillStyle='#9e1e26'; kctx.beginPath(); kctx.arc(256, 295, 52, 0, Math.PI*2); kctx.fill();
 kctx.strokeStyle='#e9c67c'; kctx.lineWidth=3.5; kctx.beginPath(); kctx.arc(256, 295, 42, 0, Math.PI*2); kctx.stroke();
 kctx.fillStyle='#f8e3b0'; kctx.font='bold 42px Georgia, serif'; kctx.fillText('✦', 256, 310);
 // 底部祝福标题与点击提示
 kctx.fillStyle='#fae7be'; kctx.font='italic 600 48px Georgia, serif';
 kctx.fillText('Merry Christmas', 256, 482);
 kctx.fillStyle='rgba(250, 231, 190, 0.85)'; kctx.font='400 24px "Microsoft YaHei", sans-serif';
 kctx.fillText('来自圣诞老人的雪夜来信', 256, 536);
 const cardFrontTex=new T.CanvasTexture(cardCv); cardFrontTex.colorSpace=T.SRGBColorSpace;
 const cardEdgeMat=new T.MeshStandardMaterial({color:0xd8ae60, roughness:.32, metalness:.75});
 const cardBackMat=new T.MeshStandardMaterial({color:0x66121b, roughness:.55, metalness:.12});
 const cardFrontMat=new T.MeshBasicMaterial({map:cardFrontTex, toneMapped:false});
 const cardBody=new T.Mesh(
  new T.BoxGeometry(1.0, 1.25, 0.042),
  [cardEdgeMat, cardEdgeMat, cardEdgeMat, cardEdgeMat, cardFrontMat, cardBackMat]
 );
 cardBody.renderOrder=998;
 cardGroup.add(cardBody);
 // 卡片背后柔和鎏金光晕
 const haloCv=document.createElement('canvas'); haloCv.width=256; haloCv.height=256;
 const hctx=haloCv.getContext('2d');
 const hg=hctx.createRadialGradient(128,128,16,128,128,124);
 hg.addColorStop(0,'rgba(255,222,148,0.68)');
 hg.addColorStop(0.5,'rgba(255,192,102,0.22)');
 hg.addColorStop(1,'rgba(255,192,102,0)');
 hctx.fillStyle=hg; hctx.fillRect(0,0,256,256);
 const cardHalo=new T.Mesh(
  new T.PlaneGeometry(2.1, 2.4),
  new T.MeshBasicMaterial({map:new T.CanvasTexture(haloCv), transparent:true, opacity:.85, blending:T.AdditiveBlending, depthWrite:false})
 );
 cardHalo.position.z=-.04; cardHalo.renderOrder=995;
 cardGroup.add(cardHalo);

 function approvedPath(t){
  const u=clamp((t+lead)/(1+lead));
  breakInCurve.getPoint(u, curvePt);
  breakInCurve.getTangent(u, curveTan);
  return [curvePt.x, curvePt.z, curveTan.x*18, curveTan.z*18, curvePt.y, curveTan.y];
 }
 function path(t){return approvedPath(t);}
 function motionProgress(raw){return clamp((raw+lead)/(1+lead));}
 function playbackProgress(geometry){return lerp(-lead,1,clamp(geometry));}
 const snowOnset=.50, flightSeconds=Math.max(.5,Number(options.flightSeconds)||6.4);
 function flightTiming(){
  return {onsetGeometry:.50, onsetPlayback:.50, impactPlayback:.85, fullPlayback:.98, endPlayback:1.0, secondsPerProgress:flightSeconds};
 }
 function flightEnd(){return 1.0;}
 function heading(t,at){
  const [,,dx,dz]=at;
  return Math.hypot(dx,dz)>.02?Math.atan2(-dz,dx):0;
 }
 function roll(t){return -.05*smooth(.32,.48,t)+.235*smooth(.49,.646,t)-.162*smooth(.65,.84,t);}
 function terrain(x,z){return options.groundHeight?.(x,z)??0;}
 function shoe(t,scale,rail,longitudinal,dst){
  const at=path(t),[x,z]=at,angle=heading(t,at),hw=rail*.57*scale,tread=longitudinal*scale;
  const rx=x+tread*Math.cos(angle)+hw*Math.sin(angle),rz=z-tread*Math.sin(angle)+hw*Math.cos(angle);
  return dst.set(rx,terrain(rx,rz)+.021,rz);
 }
 const deer=options.makeReindeer?.(T),partner=options.makeReindeer?.(T);
 const pair=[{deer,depth:0,lateral:-.21,size:.83,phase:0},{deer:partner,depth:-.28,lateral:.88,size:.81,phase:1.52}].filter(item=>item.deer?.root);
 const deerAnchor=new T.Vector3(),towStart=new T.Vector3(),towEnd=new T.Vector3(),rotInverse=new T.Quaternion(),rigOrigin=new T.Vector3();
 const traces=[];
 const leather=new T.MeshStandardMaterial({color:0x704633,roughness:.83});
 for(const [index,item] of pair.entries()){
  item.deer.root.scale.setScalar(item.size);rig.add(item.deer.root);
  for(const side of [-1,1]){
   const ring=(index===0?-.68:.68)+side*.13;
   const geo=new T.TubeGeometry(new T.LineCurve3(new T.Vector3(2.05,1.18,ring),new T.Vector3(3.2,.72,item.lateral+side*.17)),12,.014,6,false);
   const strap=add(geo,leather,0,0,0);strap.frustumCulled=false;traces.push({item,side,ring,strap});
  }
 }

 function articulateDeer(t,at,scale,y,raw){
  if(!pair.length)return;
  const [px,pz,dx,dz]=at,ang=heading(t,at),travel=Math.atan2(-dz,dx);
  const twist=travel-ang,bankTurn=Math.atan2(Math.sin(twist),Math.cos(twist));
  const slide=smooth(.476,.635,t),lateral=slide*.31,depth=2.67-.24*slide;
  rigOrigin.set(px,y,pz);
  rotInverse.copy(rigHeading).invert();
  const speed=Math.min(1,routeLength/((1+lead)*34));
  const phase=(raw+lead)*(34+10*speed)+smooth(.3,.9,t)*4.5;
  const tip=Math.max(-.61,Math.min(.61,bankTurn))*.76*slide;
  for(const item of pair){
   const d=item.deer;
   // 彻底修复穿帮：驯鹿随雪橇在半空腾云跃起奔跑（不再被按死在地板 y=0！），伴随踏雪奔腾上下起伏
   const gallopLift=(0.12+Math.sin(phase+item.phase)*0.22)*scale;
   deerAnchor.set(depth+item.depth,0,lateral+item.lateral).multiplyScalar(scale).applyQuaternion(rigHeading).add(rigOrigin);
   deerAnchor.y=y+gallopLift;
   d.root.position.copy(deerAnchor.sub(rigOrigin).applyQuaternion(rotInverse).multiplyScalar(1/scale));
   d.root.rotation.set(-rigEuler.x*.55,tip,rigEuler.z*.35+Math.cos(phase+item.phase)*.09);
   d.update(phase+item.phase,Math.max(-1,Math.min(1,bankTurn*1.2)),.65+speed*.35);
   d.root.updateMatrixWorld(true);
  }
  for(const {item,side,ring,strap} of traces){
   const d=item.deer,buffer=strap.geometry.attributes.position,arr=buffer.array;
   towStart.set(2.05,1.18,ring);
   const buckle=(side===1?d.harnessL:d.harnessR)||d.harness;
   if(buckle){buckle.getWorldPosition(towEnd);rig.worldToLocal(towEnd);}
   else towEnd.copy(d.root.position).add(new T.Vector3(.33,.82,side*.19));
   for(let j=0;j<=12;j++){
    const v=j/12,x=lerp(towStart.x,towEnd.x,v),y=lerp(towStart.y,towEnd.y,v)-.045*Math.sin(Math.PI*v),z=lerp(towStart.z,towEnd.z,v);
    for(let k=0;k<=6;k++){
     const a=k*Math.PI/3,index=(j*7+k)*3,rad=.014;
     arr[index]=x;arr[index+1]=y+Math.cos(a)*rad;arr[index+2]=z+Math.sin(a)*rad;
    }
   }
   buffer.needsUpdate=true;
  }
 }
 const lastSnow={t:0,raw:0,scrape:0,visible:0,granules:0,powder:0,mist:0,landed:0,firstBirth:null,firstHit:null,hitPlayback:null,minLift:null,cover:0,hitUv:[0,0]};
 const contactMin=snowOnset,contactMax=.856,contactN=64,contacts=Array.from({length:contactN},()=>({a:new T.Vector3(),b:new T.Vector3(),x:0,z:0,slip:0,tail:0,total:0,t:0}));
 const shoeBefore=new T.Vector3(),shoeAfter=new T.Vector3(),snowWorld=new T.Vector3();
 let contactScale=-1,contactTotal=0;
 function sampleRunner(t,scale,q){
  const at=path(t),angle=heading(t,at);
  shoe(t,scale,-1,-1.38,q.a);shoe(t,scale,1,-1.38,q.b);
  shoe(t-.002,scale,-1,-1.38,shoeBefore);shoe(t+.002,scale,-1,-1.38,shoeAfter);
  q.x=(shoeAfter.x-shoeBefore.x)/.004;q.z=(shoeAfter.z-shoeBefore.z)/.004;
  const perpendicular=q.x*Math.sin(angle)+q.z*Math.cos(angle);
  q.slip=Math.abs(perpendicular);q.tail=Math.sin(angle);q.t=t;
 }
 function setupContacts(scale){
  if(Math.abs(contactScale-scale)<1e-8)return;contactScale=scale;contactTotal=0;
  for(let i=0;i<contactN;i++){
   const q=contacts[i],t=lerp(contactMin,contactMax,i/(contactN-1));
   sampleRunner(t,scale,q);
   // This distribution remains fixed: it times the existing lens-bound impact.
   contactTotal+=smooth(5.5,28,q.slip)*smooth(.03,.77,q.tail)*smooth(contactMin,.677,t)*(1-smooth(.787,contactMax,t));
   q.total=contactTotal;
  }
 }
 function snowFrame(t,raw,scale,depth,timing){
  const qa=lastSnow;qa.t=t;qa.raw=raw;qa.scrape=qa.visible=qa.granules=qa.powder=qa.mist=qa.landed=qa.cover=0;qa.firstBirth=qa.firstHit=qa.hitPlayback=qa.minLift=null;qa.hitUv=[0,0];
  spray.visible=powder.points.visible=mist.points.visible=raw>=timing.onsetPlayback&&raw<timing.fullPlayback;
  if(raw<timing.onsetPlayback)return 0;
  if(raw>=timing.fullPlayback){qa.cover=1;qa.hitPlayback=timing.impactPlayback;qa.firstHit=motionProgress(timing.impactPlayback);return 1;}
  setupContacts(scale);
  let xHit=0,yHit=0,shine=0,firstHit=Infinity;
  const ratio=tangent(),aspect=camera.aspect,pointDepth=Math.max(.28,depth*.89);
  for(let i=0;i<seeds.length;i++){
   const [a,b,c,d,e,f]=seeds[i],kind=i<nClump?0:i<nClump+nPowder?1:2;
   // Stratify each material across the CDF rather than triggering one rigid wall of snow.
   const normalized=kind===0?((i+a)/nClump):kind===1?((i-nClump+a)/nPowder):((i-nClump-nPowder+a)/nMist);
   const rank=normalized*contactTotal;
   let k0=0,k1=contactN-1;while(k0+1<k1){const m=(k0+k1)>>1;if(contacts[m].total<rank)k0=m;else k1=m;}
   const leading=kind===1&&i-nClump<13;
   if(leading){k0=0;k1=1;}
   const p=contacts[k0],q=contacts[k1],u=leading?0:clamp((rank-p.total)/Math.max(.001,q.total-p.total)),birth=lerp(p.t,q.t,u);
   const born=playbackProgress(birth);
   qa.firstBirth=qa.firstBirth===null?birth:Math.min(qa.firstBirth,birth);
   const s0=d>.85?p.b:p.a,s1=d>.85?q.b:q.a;
   snowWorld.copy(s0).lerp(s1,u).sub(pos).applyQuaternion(invRot);
   const sx=snowWorld.x,sy=snowWorld.y,sz=snowWorld.z,slip=lerp(p.slip,q.slip,u),tail=lerp(p.tail,q.tail,u);
   const thrown=leading||b<(kind===0?.36:kind===1?.84:.32)*(.64+.36*smooth(.31,.89,tail));
   const vent=smooth(.602,.754,birth),across=leading?.54+c*.36:lerp(.63,-.62,vent)+(c-.51)*(1.25+vent*.70);
   // The high powder curl is airborne, but the weight of what actually arrives is
   // aimed below the lens axis so the screen first fills from its lower edge.
   const up=leading?-.97+.17*d:lerp(-1.04,-.67,vent)+(d-.48)*.72;
   const rx=across*pointDepth*ratio*aspect,ry=up*pointDepth*ratio;
   const hitAt=timing.impactPlayback+(leading?(i-nClump)*.0032:(.014+.16*e+.07*vent))/flightSeconds;
   const flight=Math.max(.04,hitAt-born),stamp=thrown&&Math.abs(across)<1.09&&up>=-1.10&&up<=-.67;
   if(stamp){
    firstHit=Math.min(firstHit,hitAt);
    if(raw>=hitAt){qa.landed++;const fresh=Math.exp(-34*(raw-hitAt))*(kind===0?.12:kind===1?1:1.34);
     xHit+=(across*.5+.5)*fresh;yHit+=(up*.5+.5)*fresh;shine+=fresh;
    }
   }
   const age=(raw-born)/(thrown?flight:(.48+.31*e+(kind===2?.40:0))/flightSeconds),life=clamp(age),live=age>0&&age<1;
   const drag=kind===0?.80:kind===1?1.75:2.45,travel=thrown?life*(.49+.51*life):(1-Math.exp(-drag*life))/(1-Math.exp(-drag));
   const liveFade=smooth(0,.14,life)*(1-smooth(.64,1,life));
   const jitter=Math.sin(life*4.6+c*9.4)*life*(1-life), parabolic=life*(1-life)*4;
   let x,y,z;
   if(thrown){
    const grow=kind===0?.30:kind===1?.83:1.05;
    const sheared=life*(1-life)*4*(kind===0?.42:1.12)*((c-.5)*1.93+(f-.5)*.57-.20);
    x=lerp(sx,rx,travel)+sheared+jitter*(kind===0?.12:.37+e*.50);
    z=lerp(sz,-pointDepth,travel);
    y=lerp(sy,ry,travel)+parabolic*grow*(.24+.65*f)+jitter*(kind===2?.21:.13);
   }else{
    // Heavier wet grains stay low along the runner's outward wake instead of all magically reaching the lens.
    const dir=Math.sign(lerp(p.x,q.x,u))||-1;
    const swerve=kind===2?1.50+1.37*f:.30+1.13*f;
    x=sx+travel*(dir*swerve+(c-.5)*1.28)+jitter*.76;
    z=sz+travel*(.57+1.34*d);
    const lift=kind===0?.09+e*.23:kind===2?.09+e*.28:.26+e*.52;
    y=sy+parabolic*lift+life*life*(kind===2?.18*e:-.048);
   }
   if(live){qa.visible++;qa.scrape=Math.max(qa.scrape,slip);qa.minLift=qa.minLift===null?y-sy:Math.min(qa.minLift,y-sy);if(kind===0)qa.granules++;else if(kind===1)qa.powder++;else qa.mist++;}
   if(kind===0){
    dummy.position.set(x,y,z);dummy.rotation.set(life*(.7+e*7),life*(2+f*9),life*(1+d*8));const sz0=(live?.006+.013*e*e:0)*liveFade;
    dummy.scale.set(sz0,sz0*(.71+.51*f),sz0*(.80+.42*a));dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix);
   }else{
    const out=kind===1?powder:mist,j=kind===1?i-nClump:i-nClump-nPowder;
    out.coords.set([x,y,z],j*3);out.power[j]=live?liveFade*(kind===2?(thrown?.074+.124*f:.11+.23*f):.36+.54*f):0;
    out.sizes[j]=kind===2?(144+231*d)*(1+life*.94):4+31*d**2;
   }
  }
  spray.instanceMatrix.needsUpdate=true;for(const o of [powder,mist])for(const attr of Object.values(o.g.attributes))attr.needsUpdate=true;
  qa.hitPlayback=Number.isFinite(firstHit)?firstHit:null;
  qa.firstHit=qa.hitPlayback===null?null:motionProgress(qa.hitPlayback);
  if(shine>0)qa.hitUv=[xHit/shine,yHit/shine];
  // A slightly quicker final rise; it still starts only when 3D snow hits.
  const elapsed=qa.hitPlayback===null?0:clamp((raw-qa.hitPlayback)/(coverRiseSeconds/flightSeconds));
  qa.cover=elapsed*.58+smooth(0,1,elapsed)*.42;return qa.cover;
 }
 const windOrigin=new T.Vector3(),windPoint=new T.Vector3(),puffInView=new T.Vector3();
 const wakeMin=snowOnset,wakeN=79,wakeContacts=Array.from({length:wakeN},()=>({a:new T.Vector3(),b:new T.Vector3()}));
 let wakeScale=-1,plumeQA={rows:0,origin:null,head:null,travel:0,width:0,height:0,pressure:0,toward:0,leadTip:null,leadOrigin:null,leadTravel:0};
 function setupWake(scale){
  if(Math.abs(wakeScale-scale)<1e-8)return;wakeScale=scale;
  for(let i=0;i<wakeN;i++){
   const t=lerp(wakeMin,contactMax,i/(wakeN-1)),q=wakeContacts[i];sampleRunner(t,scale,q);
   const a=heading(t-.003,path(t-.003)),b=heading(t+.003,path(t+.003));
   q.turn=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))/.006;
  }
 }
 function plumeFrame(raw,scale,timing){
  ribbon.visible=raw>=timing.onsetPlayback&&raw<timing.impactPlayback+.17/flightSeconds;
  plumeQA={rows:0,origin:null,head:null,travel:0,width:0,height:0,pressure:0,toward:0,leadTip:null,leadOrigin:null,leadTravel:0};
  if(!ribbon.visible)return;
  setupWake(scale);rbMaterial.uniforms.wakeAge.value=raw;let nearest=Infinity;
  const buildup=clamp((raw-timing.onsetPlayback)/(timing.impactPlayback-timing.onsetPlayback));
  const sinceOnset=(raw-timing.onsetPlayback)*flightSeconds;
  // Give the freshly lifted pocket more body without enlarging the approaching wave.
  const rearBloom=smooth(0,.08,sinceOnset)*(1-smooth(.67,1.39,sinceOnset));
  const focal=tangent(),frostDepth=Math.max(.34,camera.near*1.12),filmY=-.76;
  for(let layer=0;layer<2;layer++)for(let row=0;row<ribbonRows;row++){
   const rank=row/(ribbonRows-1),birth=lerp(snowOnset,.844,rank**1.8),born=playbackProgress(birth);
   const n=clamp((birth-wakeMin)/(contactMax-wakeMin))*(wakeN-1),i=Math.floor(n),g=n-i,p=wakeContacts[i],q=wakeContacts[Math.min(wakeN-1,i+1)];
   windOrigin.copy(p.a).lerp(q.a,g);
   const dx=pos.x-windOrigin.x,dz=pos.z-windOrigin.z,len=Math.max(.001,Math.hypot(dx,dz));
   const sideX=dz/len,sideZ=-dx/len,seed=(row*.61803399+layer*.33)%1;
   const hit=timing.impactPlayback+(rank*.1+layer*.036)/flightSeconds;
   const age=clamp((raw-born)/Math.max(.045,hit-born)),alive=raw>born&&raw<hit;
   const shove=age*(.40+.60*age),lift=Math.sin(Math.PI*age),curl=Math.sin(raw*14+rank*7+layer*.60);
   const rz=-frostDepth*.91,rx=(.68+(seed-.5)*.68-rank*.33)*focal*-rz*camera.aspect,ry=(filmY+(seed-.5)*.30)*focal*-rz;
   // Designed endpoint is lower-right of the actual camera, reached only after the physical flight interval.
   windPoint.set(rx,ry,rz).applyQuaternion(rot).add(pos);
   const pocket=rearBloom*(1-smooth(.45,.80,age));
   const flickOut=(1-Math.exp(-Math.max(0,raw-born)*flightSeconds*9))*pocket;
   const spill=(.14+rank*.48+layer*.11)*lift+(.30+layer*.10)*flickOut;
   const x=lerp(windOrigin.x,windPoint.x,shove)+sideX*spill,
    y=lerp(windOrigin.y,windPoint.y,shove)+lift*(.14+layer*.31+curl*.11)+flickOut*(.05+layer*.08),
    z=lerp(windOrigin.z,windPoint.z,shove)+sideZ*spill;
   const flick=(1-Math.exp(-Math.max(0,raw-born)*flightSeconds*10))*(1-smooth(.12,.46,age));
   const widthRaw=(1+.42*pocket)*(.19+.14*flick+(.47+layer*.29)*age+(.80+.10*layer)*age*age)*(.79+.34*seed);
   const heightRaw=(1+.43*pocket)*(.122+.12*flick+(.19+.20*layer)*age+(.43+.19*layer)*age*age)*(.81+.31*seed);
   puffInView.set(x,y,z).sub(pos).applyQuaternion(invRot);
   const depth=-puffInView.z,near=1-smooth(.49,2.43,depth);
   // Keep the last wisps low and finite-size through the lens's near perspective.
   // The actual film is the only layer allowed to obscure the full view.
   const width=Math.min(widthRaw,Math.max(.025,depth*focal*camera.aspect*lerp(1.72,.63,near)));
   const puffHeight=Math.min(heightRaw,Math.max(.023,depth*focal*lerp(1.05,.22,near)));
   if(layer===0&&row===0){plumeQA.leadTip=[x,y,z];plumeQA.leadOrigin=windOrigin.toArray();
    plumeQA.leadTravel=Math.hypot(x-windOrigin.x,y-windOrigin.y,z-windOrigin.z);}
   const scrape=lerp(p.slip,q.slip,g),force=.54+.46*smooth(6,24,scrape);
   const power=alive?(layer===0?.42:.34)*force*smooth(0,.028,age)*(1-smooth(.85,1.,age))*(.48+.52*buildup)*(1+.48*flick)*(1+.10*pocket)*smooth(.275,.73,depth):0;
   if(power>.024){plumeQA.width=Math.max(plumeQA.width,widthRaw*2);plumeQA.height=Math.max(plumeQA.height,heightRaw*2);plumeQA.pressure=Math.max(plumeQA.pressure,power);}
   if(layer===0&&power>.019){plumeQA.rows++;
    if(!plumeQA.origin)plumeQA.origin=windOrigin.toArray();
    const d=(pos.x-x)**2+(pos.z-z)**2;if(d<nearest){nearest=d;plumeQA.head=[x,y,z];plumeQA.toward=len-Math.sqrt(d);}
    plumeQA.travel=Math.max(plumeQA.travel,Math.hypot(x-windOrigin.x,y-windOrigin.y,z-windOrigin.z));
   }
   for(let corner=0;corner<4;corner++){
    const across=corner%2?1:-1,high=corner>1?1:-1;
    const xx=width*(across+.18*high*Math.sin(birth*71+layer)),yy=puffHeight*high;
    const k=(layer*ribbonRows+row)*4+corner;
    windPoint.set(x+sideX*xx+dx/len*yy*.33,y+yy,z+sideZ*xx+dz/len*yy*.33).sub(pos).applyQuaternion(invRot);
    rbPos[k*3]=windPoint.x;rbPos[k*3+1]=windPoint.y;rbPos[k*3+2]=windPoint.z;rbEnergy[k]=power;
   }
  }
  rbGeo.attributes.position.needsUpdate=true;rbGeo.attributes.streamEnergy.needsUpdate=true;
 }
 function plumeDiagnostics(){return {...plumeQA,origin:plumeQA.origin?.slice()??null,head:plumeQA.head?.slice()??null,leadTip:plumeQA.leadTip?.slice()??null,leadOrigin:plumeQA.leadOrigin?.slice()??null};}
 function snowDiagnostics(){return {...lastSnow,hitUv:lastSnow.hitUv.slice()};}
 // CPU mirror of the visible leading edge for timeline and crop regressions.
 function snowDensityAt(u,v){
  const cover=lastSnow.cover;if(cover<=0)return 0;
  const frac=x=>x-Math.floor(x),hash=(x,y)=>frac(Math.sin(x*127.1+y*311.7)*43758.5453);
  const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=smooth(0,1,frac(x)),b=smooth(0,1,frac(y));return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b);};
  const x=(u-.5)*camera.aspect,y=v-.5,qx=x+noise(x*4+4.1,y*4+4.1)*.035,qy=y+noise(x*4+6.1,y*4+6.1)*.035;
  const rough=noise(qx*9,qy*9)*.42+noise(qx*19,qy*19)*.31+noise(qx*49,qy*49)*.17+noise(qx*125,qy*125)*.1;
  const surge=(.112*(noise(x*6.2,cover*3.1)-.5)+.058*(noise(x*21+(v+cover)*3.2,cover*7.1)-.5)+(u-.5)*.101)*smooth(0,.17,cover)*(1-smooth(.83,1,cover));
  const gap=cover*1.211-.081+surge-v+(rough-.5)*.061;
  return Math.max(smooth(-.034,.057,gap),smooth(-.078,.018,gap)*.22*smooth(0,.10,cover));
 }
 const steps=44,grooveGeo=new T.BufferGeometry(),grooveN=(steps-1)*12,grooveP=new Float32Array(grooveN*3),grooveUV=new Float32Array(grooveN*2);
 grooveGeo.setAttribute('position',new T.BufferAttribute(grooveP,3).setUsage(T.DynamicDrawUsage));grooveGeo.setAttribute('uv',new T.BufferAttribute(grooveUV,2));
 const grooveMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{opacity:{value:0}},
  vertexShader:'varying vec2 way;void main(){way=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 way;uniform float opacity;void main(){float x=abs(way.x-.5)*2.;float line=1.-smoothstep(.21,1.,x);float y=pow(max(0.,sin(3.14159*way.y)),.51);float streak=.77+.19*sin(way.y*227.)+.039*sin(way.y*487.);gl_FragColor=vec4(.44,.51,.58,opacity*line*y*streak);#include <colorspace_fragment>
 }`.replace(';#include',';\n#include')});
 const groove=new T.Mesh(grooveGeo,grooveMat);groove.frustumCulled=false;groove.visible=false;scene.add(groove);const laneA=[],laneB=[],pcm=new T.Vector3();
 for(let rail=0;rail<2;rail++)for(let k=0;k<steps-1;k++)for(let j=0;j<6;j++){const idx=(rail*(steps-1)*6+k*6+j)*2;grooveUV.set([[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]][j],idx);grooveUV[idx+1]=(k+grooveUV[idx+1])/(steps-1)}
 function updateGroove(t,scale){
  groove.visible=t>.608&&t<.990;if(!groove.visible)return;
  const end=Math.min(t,.872);
  for(let j=0;j<steps;j++){const pr=lerp(.596,end,j/(steps-1));
   for(let rail=0;rail<2;rail++){shoe(pr,scale,rail===0?-1:1,-1.24,pcm);
    (rail===0?laneA:laneB)[j]??=new T.Vector2();(rail===0?laneA:laneB)[j].set(pcm.x,pcm.z);}
  }
  for(let rail=0;rail<2;rail++){const path=rail===0?laneA:laneB;
   for(let j=0;j<steps-1;j++){const a=path[j],b=path[j+1],x=b.x-a.x,z=b.y-a.y,len=Math.max(.00001,Math.hypot(x,z));
    for(let k=0;k<6;k++){const i=(rail*(steps-1)*6+j*6+k)*3,point=k===0||k===1||k===3?a:b,side=k===0||k===2||k===5?-1:1,off=side*.073*scale;
     const wx=point.x-z/len*off,wz=point.y+x/len*off;grooveP[i]=wx;grooveP[i+1]=(options.groundHeight?.(wx,wz)??0)+.016;grooveP[i+2]=wz;
    }
   }
  }
  grooveGeo.attributes.position.needsUpdate=true;grooveMat.uniforms.opacity.value=.48*smooth(.608,.69,t)*(1-smooth(.89,.99,t));
 }
 const throwWorldStart=new T.Vector3(), throwLocalStart=new T.Vector3();
 function update(t,viewportHeight=0,clearOut=0,time=0){
  clock=time;const raw=Math.max(-lead,Math.min(1,t));const u=motionProgress(raw);clearOut=clamp(clearOut);
  if(rig.parent!==group)group.add(rig);
  introGroup.visible=false;group.visible=true;
  camera.updateWorldMatrix(true,false);camera.getWorldPosition(pos);camera.getWorldQuaternion(rot);invRot.copy(rot).invert();
  group.position.copy(pos);group.quaternion.copy(rot);

  // 彻底关闭原版所有挡屏迷雾、喷雪与车辙，保证画面 100% 清晰通透
  sheet.visible=false;ribbon.visible=false;spray.visible=false;powder.points.visible=false;mist.points.visible=false;brush.points.visible=false;groove.visible=false;

  // 1. 圣诞老人 + 驯鹿雪橇 3D 破窗入室 → 半圈丢卡 → 绕半圈穿窗飞走
  const at=approvedPath(raw);
  const [px,pz,,,py,tanY]=at, scale=carriageScale();
  rig.position.copy(toLocal.set(px,py,pz).sub(pos).applyQuaternion(invRot));
  const pitchAngle=Math.atan2(tanY, Math.max(.2, Math.hypot(at[2],at[3])/18))*.65;
  const bankRoll=-.18*Math.sin(u*Math.PI*2);
  rigEuler.set(bankRoll, heading(u,at), pitchAngle, 'YXZ');
  rig.quaternion.copy(rigHeading.setFromEuler(rigEuler)).premultiply(invRot);
  rig.scale.setScalar(scale);
  rig.visible=u>0.005&&u<0.992;

  // 1.5 圣诞老人鲜活骨骼动作：头部微笑转向观众 + 右手蓄力高举卡片 → 半圈大幅向前挥臂抛出卡片 → 高举右手挥手道别！
  const windUp=smooth(0.28,0.46,u);
  const toss=smooth(0.46,0.55,u);
  const waveOut=smooth(0.55,0.76,u)*(1-smooth(0.76,0.88,u));
  const armReturn=smooth(0.74,0.90,u);
  // 蓄力高举展示卡片(z: +1.35, x: -0.38) -> 大幅向前甩臂抛卡片(z: -0.45, y: +0.78) -> 高举挥手道别 -> 收回抓缰绳
  const armZ=(windUp*1.35 - toss*1.75 + waveOut*(1.05+Math.sin(time*14)*.30))*(1-armReturn);
  const armY=(toss*0.76 + waveOut*0.28)*(1-armReturn);
  const armX=(-windUp*0.38 + toss*0.48 - waveOut*0.22)*(1-armReturn);
  rightArmPivot.rotation.set(armX, armY, armZ);
  // 头部在飞过镜头前方时热情转向观众微笑点头
  const lookAtViewer=smooth(0.28,0.44,u)*(1-smooth(0.66,0.80,u));
  santaHeadPivot.rotation.set(Math.sin(u*16)*.04, lookAtViewer*0.66, -lookAtViewer*0.09+Math.sin(u*20)*.035);
  // 右手捏着的发光祝福卡片在蓄力高举期清晰展示，u=0.50 甩臂瞬间脱手无缝交给飞向屏幕中央的大卡片！
  handCard.visible=u>=0.30&&u<0.505;
  // 抛卡片与挥手期间右侧缰绳松开隐去，动作自然不穿帮
  const reinFree=u>0.29&&u<0.86;
  for(const rr of rightReins)rr.visible=!reinFree;

  group.updateMatrixWorld(true);
  articulateDeer(u,at,scale,py,raw);

  // 记录 u=0.50 瞬间圣诞老人右手掌心真实世界坐标作为卡片脱手起点！
  if(u>=0.48&&u<=0.515){
   handCardTip.getWorldPosition(throwWorldStart);
  }

  // 使用场景常驻跟随暖光（零新增灯光、零全场景 Shader 重编译，丝滑 0 卡顿！）
  const localLight=smooth(0.02,0.14,u)*(1-smooth(0.86,0.99,u));
  if(santaFollowLight){
   santaFollowLight.intensity=24*localLight;
   lightWorldPos.set(px+1.2, py+2.1, pz+2.6);
   santaFollowLight.position.copy(lightWorldPos);
  }

  // 雪橇半空飞翔璀璨鎏金星尘尾流实时更新
  magicTrail.visible=rig.visible&&u>0.04&&clearOut<0.5;
  if(magicTrail.visible){
   const arr=trailGeo.attributes.position.array;
   for(let i=0;i<trailCount;i++){
    const s=trailSeed[i];
    const tu=clamp(u-s.lag);
    breakInCurve.getPoint(tu,trailSamplePt);
    const spread=s.lag*3.8;
    arr[i*3]=trailSamplePt.x+s.ox*spread+Math.sin(time*4.5+s.ph)*0.12;
    arr[i*3+1]=trailSamplePt.y+0.25+s.oy*spread-s.lag*1.8+Math.cos(time*3.8+s.ph)*0.10;
    arr[i*3+2]=trailSamplePt.z+s.oz*spread;
   }
   trailGeo.attributes.position.needsUpdate=true;
   trailMat.opacity=localLight*0.86*(1-clearOut);
  }

  // 2. 破窗玻璃碎裂 3D 特效（u >= 0.16 撞穿全景大窗左侧瞬间爆发！）
  const breakAge=(u-0.16)*flightSeconds;
  shatterGroup.visible=breakAge>0&&breakAge<3.4&&clearOut===0;
  if(shatterGroup.visible){
   const fadeShard=1-smooth(1.8,3.2,breakAge);
   shardMat.opacity=0.88*fadeShard;
   for(let i=0;i<shardCount;i++){
    const m=shardMeta[i];
    const sy=Math.max(0.03, breakCenter.y+m.oy+m.vy*breakAge-4.9*breakAge*breakAge);
    shardDummy.position.set(breakCenter.x+m.ox+m.vx*breakAge, sy, breakCenter.z+m.vz*breakAge);
    shardDummy.rotation.set(m.rx+m.rvx*breakAge, m.ry+m.rvy*breakAge, m.rz+m.rvz*breakAge);
    shardDummy.scale.setScalar(m.sc*(0.4+0.6*fadeShard));
    shardDummy.updateMatrix();
    shardInst.setMatrixAt(i, shardDummy.matrix);
   }
   shardInst.instanceMatrix.needsUpdate=true;
   // 窗口裂纹在破窗瞬间最醒目，随后魔法自愈柔和淡出
   crackPlane.material.opacity=smooth(0,0.08,breakAge)*(1-smooth(1.4,3.1,breakAge))*0.92;
   // 破窗冰晶微粒飞溅
   const bp=burstGeo.attributes.position.array;
   for(let i=0;i<burstCount;i++){
    const m=burstVel[i];
    bp[i*3]=breakCenter.x+m.ox+m.vx*breakAge;
    bp[i*3+1]=Math.max(0.05, breakCenter.y+m.oy+m.vy*breakAge-2.8*breakAge*breakAge);
    bp[i*3+2]=breakCenter.z+m.vz*breakAge;
   }
   burstGeo.attributes.position.needsUpdate=true;
   burstMat.opacity=smooth(0,0.06,breakAge)*(1-smooth(0.9,2.3,breakAge))*0.88;
  }

  // 3. 半圈（u >= 0.50）圣诞老人丢出 3D 立体鎏金火漆祝福卡片 → 旋转慢慢变大 → 定格屏幕中央提示打开！
  const depth=Math.max(1.85, camera.near*1.12+1.8);
  const height=2*depth*tangent();
  const cardProgress=clamp((u-0.50)/0.47); // u=0.50 丢出 -> u=0.97 定格中央
  const cardEased=1-Math.pow(1-cardProgress, 3.0);
  const cardShown=u>=0.50&&clearOut<0.98;
  cardGroup.visible=cardShown;
  if(cardShown){
   if(throwWorldStart.lengthSq()<0.001){
    breakInCurve.getPoint(0.50, throwWorldStart);
    throwWorldStart.y+=0.75;
   }
   throwLocalStart.copy(throwWorldStart).sub(pos).applyQuaternion(invRot);
   // 目标定格位：正对镜头中央，随呼吸轻柔悬浮
   const hoverY=cardProgress>=0.99?Math.sin(time*2.6)*0.025*height:0;
   const targetX=0, targetY=hoverY, targetZ=-depth;
   const arcLift=Math.sin(cardProgress*Math.PI)*0.32*height;
   cardGroup.position.set(
    lerp(throwLocalStart.x, targetX, cardEased),
    lerp(throwLocalStart.y, targetY, cardEased)+arcLift,
    lerp(throwLocalStart.z, targetZ, cardEased)
   );
   // 一边优雅旋转 2 圈并归正（打开时翻转 90 度展开祝福语！）
   const spinY=(1-cardEased)*Math.PI*4 + clearOut*Math.PI*0.65;
   const wobbleZ=(1-cardEased)*0.32 + (cardProgress>=0.99?Math.sin(time*1.6)*0.03:0);
   cardGroup.rotation.set(0, spinY, wobbleZ);
   // 从小慢慢变大至最舒适的展示比例，点击打开时平滑缩隐切入正文祝福语
   const baseCardH=height*(camera.aspect<1?0.46:0.52);
   const scaleFactor=lerp(0.14, 1.0, cardEased)*(1-smooth(0.15, 0.92, clearOut));
   cardGroup.scale.setScalar(Math.max(0.001, baseCardH*scaleFactor));
   cardHalo.material.opacity=(0.45+0.35*Math.sin(time*3.2))*(1-clearOut);
  }

  // 4. 点击打开卡片后（clearOut > 0），展开高清精美的圣诞祝福语信纸！
  const openReveal=smooth(0.12, 0.85, clearOut);
  paperGroup.visible=clearOut>0.02;
  paperMesh.material.opacity=openReveal;
  paperShadow.material.uniforms.shade.value=0.35*openReveal;
  const pDepth=Math.max(.35,camera.near*1.12), pHeight=2*pDepth*tangent();
  paperGroup.position.set(.014*pHeight, 0, -pDepth-.052);
  paperGroup.rotation.z=.035*(1-openReveal);
  const widthRatio=paperWidth(camera.aspect), heightRatio=paperHeight(camera.aspect);
  const paperScale=pHeight*(pDepth+.052)/pDepth*(0.78+0.22*openReveal);
  paperGroup.scale.set(paperScale*widthRatio, paperScale*heightRatio, 1);

  const showPreview=Boolean(letterPreview&&paperGroup.visible&&clearOut>=0.95&&viewportHeight>0);
  paperMesh.visible=!showPreview;
  if(letterPreview&&letterPreview.hidden===showPreview)letterPreview.hidden=!showPreview;
  const width=widthRatio*viewportHeight, heightPx=heightRatio*viewportHeight;
  if(!paperCanvas||paperGroup.visible){
   const displayDensity=Math.max(width/paperWLogical,heightPx/paperHLogical)*(globalThis.devicePixelRatio||1);
   drawLetter(showPreview?Math.min(3,Math.max(1,displayDensity*1.25)):0);
  }
  if(showPreview&&paperCanvas){
   if(!previewMounted){letterPreview.append(paperCanvas);previewMounted=true;}
   const offset=viewportHeight*.014*pDepth/(pDepth+.052), layout=[width,heightPx,offset].join('/');
   if(layout!==previewLayout){
    previewLayout=layout;
    letterPreview.style.width=width+'px';letterPreview.style.height=heightPx+'px';
    letterPreview.style.left='calc(50% + '+offset+'px)';
    letterPreview.style.transform='translate(-50%,-50%)';
   }
  }
 }
 const cardRaycaster=new T.Raycaster();
 function cardContains(ray){
  if(!cardGroup.visible)return false;
  cardBody.updateWorldMatrix(true,false);
  cardRaycaster.ray.copy(ray);
  return cardRaycaster.intersectObject(cardBody,false).length>0;
 }
 const letterLocalRay=new T.Ray(),letterInverse=new T.Matrix4();
 function letterContains(ray){
  if(!paperGroup.visible)return false;
  paperMesh.updateWorldMatrix(true,false);
  letterLocalRay.copy(ray).applyMatrix4(letterInverse.copy(paperMesh.matrixWorld).invert());
  const {origin,direction}=letterLocalRay;
  if(Math.abs(direction.z)<1e-6)return false;
  const d=-origin.z/direction.z;
  return d>=0&&Math.abs(origin.x+d*direction.x)<=.505&&Math.abs(origin.y+d*direction.y)<=.505;
 }
 function dispose(){
  scene.remove(group);scene.remove(introGroup);scene.remove(groove);scene.remove(shatterGroup);scene.remove(magicTrail);grooveGeo.dispose();grooveMat.dispose();trailGeo.dispose();trailMat.dispose();let gs=new Set(),ms=new Set();
  for(const root of [group,introGroup,shatterGroup])root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);if(o.isInstancedMesh)o.dispose()});
  gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());maskTexture.dispose();paperTexture?.dispose();
  if(previewMounted){letterPreview.hidden=true;paperCanvas.remove();}
  paperBackground=paperCanvas=paperTexture=null;
 }
 function prewarm(renderer,targetScene,targetCamera){
  // 后台静默编译雪橇、驯鹿、破窗玻璃片、星尘尾流与卡片的 GPU 着色器并预绘信纸，确保触发瞬间 0 卡顿！
  drawLetter(1.5);
  const gWas=group.visible, rWas=rig.visible, sWas=shatterGroup.visible, tWas=magicTrail.visible, cWas=cardGroup.visible, pWas=paperGroup.visible;
  group.visible=true;rig.visible=true;shatterGroup.visible=true;magicTrail.visible=true;cardGroup.visible=true;paperGroup.visible=true;
  sheet.visible=false;ribbon.visible=false;spray.visible=false;powder.points.visible=false;mist.points.visible=false;brush.points.visible=false;groove.visible=false;
  try{renderer.compile(targetScene,targetCamera);}catch{}
  group.visible=gWas;rig.visible=rWas;shatterGroup.visible=sWas;magicTrail.visible=tWas;cardGroup.visible=cWas;paperGroup.visible=pWas;
 }
 return {group,rig,reindeer:deer?.root,letterContains,cardContains,prewarm,update,trace,sampleMask,resetTrace,maskTexture,setIntro,setLetter,snowDiagnostics,plumeDiagnostics,snowDensityAt,motionProgress,playbackProgress,flightTiming,flightEnd,dispose};
}
