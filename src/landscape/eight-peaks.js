// Shinyabakei. On welded tuff the forest hangs in shelves between the pale ribs.
const valleySoil=terrainM.onBeforeCompile;
terrainM.onBeforeCompile=function(sh){
 valleySoil.call(this,sh);
 sh.uniforms.tuffScan={value:tex.scan_rock_face_01_albedo};
 sh.uniforms.jointScan={value:tex.column_cliff};sh.uniforms.valleyFloor={value:tex.forest_track};
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tuffScan,jointScan,valleyFloor;')
 .replace('#include <roughnessmap_fragment>',`
 float ravine=smoothstep(4360.,4412.,ps)*(1.-smoothstep(4600.,4676.,ps));
 if(ravine>.001){
   vec3 face=normalize(cross(dFdx(wp),dFdy(wp)));float up=abs(face.y);
   vec2 wallUV=vec2(wp.x*.73+ps*.81,wp.y);
   float mineral=dot(texture2D(tuffScan,wallUV*.079).rgb,vec3(.29,.51,.20));
   float cleft=texture2D(jointScan,wallUV*vec2(.134,.056)).g;
   float drain=fb(wallUV*vec2(.48,.065)+.18*fb(wallUV*.32));
   float moss=fb(wp.xz*.21+wp.y*.059);
   float fluting=smoothstep(.43,.78,drain);
   vec3 rock=mix(vec3(.171,.181,.169),vec3(.418,.385,.306),fb(wallUV*.061));
   rock*=.49+1.48*mineral+.65*cleft;rock*=1.-.58*fluting;
   float cut=abs(sin(wallUV.x*.53+fb(wallUV*vec2(.16,.052))*3.2+.054*wp.y));
   float fracture=1.-smoothstep(.012,.067,cut);
   rock*=1.-.44*fracture*smoothstep(.31,.65,fb(wallUV*.14));
   float escarpment=(1.-smoothstep(.43,.86,up))*(.77+.23*smoothstep(.26,.71,moss));
   vec3 turf=mix(vec3(.055,.073,.028),vec3(.132,.113,.039),fb(wp.xz*.079));
   vec3 scatter=texture2D(valleyFloor,wp.xz*.24+.071*fb(wp.xz*.39)).rgb;
   float leafShade=.43+.57*smoothstep(.26,.74,fb(wp.xz*.19+.53*fb(wp.xz*.87)));
   turf=(turf*(.43+.71*texture2D(sward,wp.xz*.12).g+.54*moss)+scatter*vec3(.19,.21,.16))*leafShade;
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(turf,rock,escarpment),ravine);
 }
 #include <roughnessmap_fragment>`);
};
terrainM.customProgramCacheKey=()=> 'welded tuff and maple ravine 23';
const valleyR=rng(141777),mapleClock=pastureTime;
const crownColors=['#862e22','#9c4726','#8e6229','#69703a','#475b34','#59683b','#938040','#7e3421'];
const mapleSprays=crownColors.map(hex=>new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:true,uniforms:{spray:{value:tex.maple_spray},pigment:{value:new T.Color(hex)},clock:mapleClock},
 vertexShader:`attribute float exposure;varying vec2 st;varying vec3 worldLeaf;varying float light;uniform float clock;
 void main(){st=uv;vec4 local=vec4(position,1.);
 #ifdef USE_INSTANCING
 local=instanceMatrix*local;
 #endif
 vec4 w=modelMatrix*local;w.x+=.065*sin(w.z*.61+w.x*.24+clock*1.46)*uv.y;
 worldLeaf=w.xyz;light=exposure;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec2 st;varying vec3 worldLeaf;varying float light;uniform sampler2D spray;uniform vec3 pigment;
 void main(){vec4 sampleLeaf=texture2D(spray,st);if(sampleLeaf.a<.39)discard;
 float tone=sampleLeaf.r;float lightPatch=.73+.27*sin(worldLeaf.x*.45+worldLeaf.y*.54+worldLeaf.z*.31);
 vec3 c=pigment*(.15+light*(.27+1.00*tone)*lightPatch)+vec3(.010,.013,.009)*tone;
 float aerial=1.-exp(-pow(distance(worldLeaf,cameraPosition)*.00345,2.));
 c=mix(c,vec3(.29,.357,.367),aerial);gl_FragColor=vec4(c,1.);}`
}));
const fineWood=mat('#6c6252',{map:tex.jukai_bark,roughness:.99,vertexColors:true,side:T.DoubleSide});
function broadleafTree(seed){
 const r=rng(seed),p=[],uv=[],ix=[],sunlit=[],wood=[],barkColor=[],barkIx=[],barkUV=[];
 function twig(a,b,r0,r1){
  const dir=b.clone().sub(a).normalize(),tangent=V(0,0,1).cross(dir).normalize(),bitangent=dir.clone().cross(tangent);
  const base=wood.length/3;
  for(let k=0;k<=5;k++){
   const t=k*TAU/5,nn=tangent.clone().multiplyScalar(Math.cos(t)).addScaledVector(bitangent,Math.sin(t));
   for(const [v,diam,level] of [[a,r0,0],[b,r1,1]]){
    const vtx=v.clone().addScaledVector(nn,diam);
    wood.push(...vtx.toArray());barkUV.push(k/5,level);
    const shade=.47+.25*(1+nn.x);barkColor.push(shade,shade,shade);
   }
   if(k){const n=base+2*k;barkIx.push(n-2,n,n+1,n-2,n+1,n-1);}
  }
 }
 function leafFan(pos,radius,turn,pitch,light){
  const a=V(Math.cos(turn),0,Math.sin(turn)),b=V(-Math.sin(turn)*Math.cos(pitch),Math.sin(pitch),Math.cos(turn)*Math.cos(pitch));
  const start=p.length/3;
  for(const [x,y] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   const q=pos.clone().addScaledVector(a,x*radius).addScaledVector(b,y*radius*(.57+.17*r()));
   q.y+=.105*radius*(x*y);p.push(...q.toArray());uv.push((x+1)/2,(y+1)/2);sunlit.push(light*(.90+.12*r()));
  }
  ix.push(start,start+1,start+3,start,start+3,start+2);
 }
 const bend=V((r()-.5)*.59,1.86,(r()-.5)*.54);
 twig(V(0,-.15,0),bend,.18,.109);
 for(let k=0;k<9;k++){
  const angle=k*2.40+r()*.62,base=k<5?bend:bend.clone().add(V(.12,1.23,.08));
  if(k===5)twig(bend,base,.119,.071);
  const long=k<5?1.39+r()*.75:.56+r()*.86;
  const elbow=base.clone().add(V(long*Math.cos(angle)*.62,.68+r()*.68,long*Math.sin(angle)*.62));
  twig(base,elbow,.092,.049);
  for(let t=0;t<3;t++){
   const turn=angle+(t-1)*.68+r()*.35;
   const tip=elbow.clone().add(V(long*.70*Math.cos(turn),.31+r()*.70,long*.70*Math.sin(turn)));
   twig(elbow,tip,.048,.014);
   for(let j=0;j<5;j++){
    const ang=r()*TAU,reach=.81*r(),q=tip.clone().add(V(Math.cos(ang)*reach,(r()-.49)*.71,Math.sin(ang)*reach));
    leafFan(q,.74+r()*.49,r()*TAU,.11+r()*1.34,.53+.12*q.y+.16*r());
   }
  }
 }
 const leaves=geometry(p,null,ix,uv);
 leaves.setAttribute('exposure',new T.Float32BufferAttribute(sunlit,1));
 return {leaves,trunk:geometry(wood,barkColor,barkIx,barkUV)};
}
const mapleForms=Array.from({length:6},(_,i)=>broadleafTree(81641+3793*i));
function placeMaple(x,y,s,size,index,yaw,palette){
 const form=mapleForms[index%mapleForms.length];
 const h=size*(.92+.12*Math.sin(yaw));
 part(layer,form.leaves,mapleSprays[palette],x,y,-s,size,h,size).rotation.y=yaw;
 part(layer,form.trunk,fineWood,x,y,-s,size,h,size).rotation.y=yaw;
}
for(let i=0;i<2270;i++){
 const s=4375+valleyR()*260,side=i%4===0?1:-1;
 const d=side*(6.7+valleyR()**1.23*(side<0?140:72)),x=roadX(s)+d;
 if(d<0&&Math.abs(-d-brookOffset(s))<5.9)continue;
 if(valleyR()>smooth(4375,4416,s))continue;
 const y=terrainH(x,s),slope=Math.hypot(terrainH(x+.92,s)-y,terrainH(x,s+.92)-y);
 if((s>4620&&Math.abs(d)<40)||slope>1.12||i%5!==0||Math.abs(d)<9.1&&s>4468&&s<4562)continue;
 const n=fractal(x*.064,s*.054);if(n<.32&&Math.abs(d)<38)continue;
 const size=(.57+valleyR()*.88)*(Math.abs(d)>50?1.37:1.);
 const color=fractal(x*.048+11,s*.040)+.18*(valleyR()-.50);
 let hue=color<.31?0:color<.40?1:color<.47?2:color<.54?3:color<.63?4:color<.70?6:7;
 if(y-roadY(s)>27 && i%4)hue=i%3?4:3;
 if(i%9===0&&Math.abs(d)>25){
   part(layer,pineForms[i%5],forestMaterial,x,y-.30,-s,size*1.14,size*.93,size*1.14).rotation.y=valleyR()*TAU;
 }else placeMaple(x,y-.24,s,size*(.65+.35*valleyR()),i,valleyR()*TAU,hue);
}
// The middle and far banks use Cycles renders of two CC0 tree scans. Trunk
// occlusion and the shadows between their overlapping boughs survive at distance.
const bankPalettes=[0x913e2a,0xa55529,0x967132,0x778050,0x53633f,0x656d39,0x938241,0x74372b];
const hillsideCards=Array.from({length:4},(_,i)=>new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:true,uniforms:{canopy:{value:tex['ravine_tree_'+i]}},
 vertexShader:`attribute vec3 hue;attribute float widthOffset;varying vec2 st;varying vec3 tint,point;
 void main(){st=uv;tint=hue;vec4 q=modelMatrix*vec4(position,1.);
 vec2 eye=cameraPosition.xz-q.xz;vec2 across=normalize(vec2(eye.y,-eye.x));
 q.xz+=across*widthOffset;point=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec2 st;varying vec3 tint,point;uniform sampler2D canopy;
 void main(){vec4 leaf=texture2D(canopy,st);if(leaf.a<.37)discard;
 float foliage=smoothstep(.88,1.14,leaf.g/(leaf.r+.002));
 float value=dot(leaf.rgb,vec3(.21,.67,.12));
 vec3 color=mix(leaf.rgb*vec3(.75,.70,.61),tint*(.058+2.02*sqrt(value))*(.77+.27*st.y),foliage);
 float air=1.-exp(-pow(distance(point,cameraPosition)*.0032,2.));
 gl_FragColor=vec4(mix(color,vec3(.27,.329,.351),air),1.);}`
}));
for(const m of hillsideCards)continuationMaterials.add(m);
const bankGroups=new Map();
for(let i=0;i<21800;i++){
 const s=4378+valleyR()*274,side=i%4===0?1:-1;
 const d=side*(6.7+valleyR()**1.02*(side<0?153:96)),x=roadX(s)+d;
 if(d<0&&Math.abs(-d-brookOffset(s))<5.85||Math.abs(d)<12.3&&s>4468&&s<4571)continue;
 if(valleyR()>smooth(4378,4411,s)||Math.abs(d)<10.9&&s>4545&&s<4561)continue;
 const y=terrainH(x,s),grade=Math.hypot(terrainH(x+.83,s)-y,terrainH(x,s+.83)-y);
 if(grade>1.53||(s>4621&&Math.abs(d)<45))continue;
 const n=fractal(x*.037+25.,s*.048),field=fractal(x*.092,s*.062);
 if(n<.33&&field<.60)continue;
 const scrub=i>=8300;
 const h=(scrub?.86+valleyR()**1.1*3.8:1.04+valleyR()**1.4*7.4)*(Math.abs(d)<12?.64:1.);
 let tint=n<.33?0:n<.39?1:n<.46?2:n<.55?3:n<.65?4:5;
 if(field>.63)tint=i%2?6:0;
 if(y-roadY(s)>30&&n>.38)tint=4;
 const color=new T.Color(bankPalettes[tint]).multiplyScalar(.74+.40*valleyR());
 const form=Math.floor(valleyR()*4),tile=Math.floor(s/36),key=tile*4+form;
 if(!bankGroups.has(key))bankGroups.set(key,{form,p:[],uv:[],tint:[],width:[],ix:[]});
 const b=bankGroups.get(key),start=b.p.length/3;
 const texture=tex['ravine_tree_'+form].image,half=h*(scrub?.91:.5)*(texture.width/texture.height)*(.85+.23*valleyR());
 const foot=y-.23-(scrub?.69:.27)*grade,mirror=i%2;
 for(const [sign,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
  b.p.push(x,foot+h*v,-s);b.width.push(sign*half);b.tint.push(color.r,color.g,color.b);
  b.uv.push(mirror?(1-sign)/2:(sign+1)/2,scrub?.34+.66*v:v);
 }
 b.ix.push(start,start+1,start+3,start,start+3,start+2);
}
for(const b of bankGroups.values()){
 const g=geometry(b.p,null,b.ix,b.uv);
 g.setAttribute('hue',new T.Float32BufferAttribute(b.tint,3));g.setAttribute('widthOffset',new T.Float32BufferAttribute(b.width,1));
 g.computeBoundingSphere();g.boundingSphere.radius+=9;mesh(g,hillsideCards[b.form]);
}
// Bands of real scanned rock are embedded across the erosional ribs, following
// each local surface normal. The lower end stays buried even on a steep talus.
for(const ridge of tuffFaces){
 for(let j=0;j<18;j++){
  const s=ridge.s+(valleyR()-.5)*ridge.rz*2.55,x=ridge.x+ridge.rx*(.38+.81*valleyR());
  const y=terrainH(x,s),dx=terrainH(x+1.,s)-y,dz=terrainH(x,s+1.)-y;
  if(dx>-.64||Math.hypot(dx,dz)<1.35)continue;
  const face=scanLibrary[j%3?'rock_face_01':'rock_face_02'][0],h=4.7+valleyR()*10.4;
  const yaw=Math.atan2(-dx,dz)+.28*(valleyR()-.5);
  scannedForm(face,x-1.14,y-h*.81,s,3.7+valleyR()*5.1,h,2.+1.9*valleyR(),yaw);
 }
}
// Bed and surface share the channel section. The protruding bars split the flow
// and carry the narrow crests downstream instead of filling the pool with foam.
const brookMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:mapleClock,grit:{value:tex.scan_rock_face_02_albedo}},
 vertexShader:`varying vec3 w;varying vec2 bank;void main(){bank=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 w;varying vec2 bank;uniform float clock;uniform sampler2D grit;`+shaderNoise+`
 void main(){vec2 q=vec2(w.x,-w.z);float t=clock;
 float bar=fb(vec2(q.x*.43,q.y*.24)),swell=sin(q.y*3.4+q.x*.85-t*2.9+bar*5.);
 float crest=smoothstep(.74,.995,swell)*smoothstep(.44,.69,bar)*(.32+.68*smoothstep(.16,.68,abs(bank.x)));
 float stipple=fb(q*vec2(3.7,1.6)+vec2(0.,-.40*t)),strand=smoothstep(.49,.69,stipple);
 float mineral=texture2D(grit,q*.33).g,shore=smoothstep(.38,1.,abs(bank.x));
 vec3 deep=mix(vec3(.018,.048,.044),vec3(.067,.115,.092),bar),shallow=vec3(.130,.109,.069)*(.43+1.49*mineral);
 vec3 color=mix(deep,shallow,shore*.76);
 float sky=pow(1.-abs(normalize(cameraPosition-w).y),3.);
 float warp=fb(q*vec2(.22,.37)+vec2(t*.044,-t*.061)),treeLine=fb(vec2(q.y*.11+.17*warp,bank.x*2.2+warp*.29));
 vec3 woods=mix(vec3(.050,.064,.037),vec3(.146,.084,.041),smoothstep(.49,.67,treeLine));
 color=mix(color,woods,.68*sky*smoothstep(.12,.78,abs(bank.x)+treeLine*.21));
 color+=vec3(.090,.117,.124)*sky*(.13+.67*bar);
 color+=vec3(.24,.254,.239)*crest*(.15+.72*strand);
 gl_FragColor=vec4(color,1.);}`});
continuationMaterials.add(brookMat);
{
 const p=[],uv=[],ix=[],s0=4387,s1=4618;
 for(let j=0;j<=s1-s0;j++){
  const s=s0+j,width=(5.7+.8*Math.sin((s-s0)*.09))*zone(s,s0,s0+22,s1-18,s1);
  for(let k=0;k<=8;k++){
   const u=k/4-1;p.push(roadX(s)-brookOffset(s)+u*width,brookLevel(s)+.022*Math.sin(u*3.+s*.18),-s);uv.push(u,j/8);
   if(j&&k){const i=p.length/3-1;ix.push(i-10,i-9,i,i-10,i,i-1);}
  }
 }
 mesh(geometry(p,null,ix,uv),brookMat);
}
for(let i=0;i<310;i++){
 const s=4406+valleyR()*212,d=-brookOffset(s)+(valleyR()-.5)*18.5,x=roadX(s)+d;
 const size=.15+valleyR()**2*1.59,under=Math.abs(d+brookOffset(s))<4.8;
 const y=under?brookLevel(s)-size*(.24+valleyR()*.34):terrainH(x,s)-size*.26;
 scannedForm(wetRocks[i%wetRocks.length],x,y,s,size*.88,size*.72,size*1.59,valleyR()*.54);
}
// Braided gravel bars appear and disappear along the inside banks of the creek.
for(let i=0;i<730;i++){
 const j=i%8,core=4424+23.7*j,offset=(valleyR()-.5)*17.7,s=core+offset;
 const dx=(i%3?-1:1)*(3.1+valleyR()*3.9)+.11*offset;
 const x=roadX(s)-brookOffset(s)+dx,limit=terrainH(x,s),water=brookLevel(s);
 const size=.12+valleyR()**2*(1.85-.057*Math.abs(offset));
 scannedForm(wetRocks[i%wetRocks.length],x,Math.max(limit-.28*size,water-.29*size),s,size*1.22,size*.69,size*1.65,valleyR()*.73);
}
// A small teahouse faces the water on the last bend. Its posts meet the hillside
// separately; the covered bench and rail establish the scale of the far wall.
{
 const s=4553,x=roadX(s)-8.45,deck=roadY(s)-.31,yaw=-.22,house=group(layer,x,deck,-s,yaw);
 const cedar=mat('#705844',{map:tex.timber}),linen=mat('#b6a58b',{roughness:1.});
 for(let k=-5;k<=5;k++)box(house,cedar,0,.04,k*.59,4.3,.15,.57);
 for(const xx of [-1.83,1.83])for(const zz of [-2.77,0.,2.77]){
  const wx=x+xx*Math.cos(yaw)+zz*Math.sin(yaw),ws=s+xx*Math.sin(yaw)-zz*Math.cos(yaw);
  const footing=terrainH(wx,ws)-deck-.12;
  box(house,cedar,xx,(2.43+footing)/2,zz,.165,2.43-footing,.165);
 }
 box(house,plaster,-1.58,1.23,0,.18,2.25,5.14);
 for(const z of [-2.54,2.54])box(house,plaster,-.62,1.24,z,1.90,2.23,.15);
 const cap=roof(house,0,2.51,0,3.46,2.39,.98);cap.rotation.y=Math.PI/2;
 for(let k=0;k<6;k++)box(house,linen,1.63,1.95,-1.42+.48*k,.045,.76+.06*Math.sin(k),.455);
 for(const z of [-1.70,1.51]){
  box(house,cedar,.55,.47,z,.73,.13,1.71);
  for(const a of [-.56,.56])box(house,cedar,.55,.24,z+a,.50,.46,.10);
 }
}
