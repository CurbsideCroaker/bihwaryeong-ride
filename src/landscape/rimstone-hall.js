// Akiyoshido-inspired karst. The road follows a shelf over the stream. A
// separate arch permits solid rock over the rider with an open floor underneath.
const karstR=rng(647203),karstTime={value:0};
const previousKarstSoil=terrainM.onBeforeCompile;
terrainM.onBeforeCompile=function(sh){
 previousKarstSoil.call(this,sh);
 sh.uniforms.carbonate={value:tex.grotto_bedrock};
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D carbonate;')
 .replace('#include <roughnessmap_fragment>',`
 float karstArea=smoothstep(4563.,4631.,ps)*(1.-smoothstep(4808.,4884.,ps));
 if(karstArea>.001){
  float inside=smoothstep(4629.,4656.,ps)*(1.-smoothstep(4776.,4803.,ps));
  vec3 raw=texture2D(carbonate,wp.xz*.146+.031*fb(wp.xz*.22)).rgb;
  float fissure=fb(wp.xz*.29),stain=fb(wp.xz*.065+wp.y*.074);
  vec3 outdoors=mix(vec3(.051,.081,.040),vec3(.107,.102,.067)+.43*raw,smoothstep(.36,.68,stain));
  vec3 sediment=mix(vec3(.032,.039,.036),vec3(.112,.095,.060),fissure)*(.66+.68*raw);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(outdoors,sediment,inside),karstArea);
 }
 #include <roughnessmap_fragment>`);
};
terrainM.customProgramCacheKey=()=> 'damp karst floor 24';
const caveLandShader=`
 varying vec3 point,face;varying float weathered;uniform sampler2D bedrock,fold,bedNormal;
 `+shaderNoise+`
 float poolGlow(vec2 q,vec2 at,vec2 span){vec2 d=(q-at)/span;return exp(-dot(d,d));}
 void main(){
  float s=mod(-point.z,7368.);vec3 n=normalize(face);
  vec2 uv=abs(n.x)>.55?vec2(s+point.x*.19,point.y):vec2(point.x+s*.19,point.y+s*.32);
  if(abs(n.y)>.68)uv=vec2(point.x,s)+vec2(.39,.19)*point.y;
  float base=dot(texture2D(bedrock,uv*.119).rgb,vec3(.26,.54,.20));
  vec3 normalPhoto=texture2D(bedNormal,uv*.122).xyz*2.-1.;
  float speck=dot(texture2D(fold,uv*.416).rgb,vec3(.29,.52,.19));
  float drift=fb(uv*.065),fine=fb(uv*.32),crease=abs(sin(uv.x*.178+uv.y*.396+2.97*drift+.47*fine));
  float bedding=(1.-smoothstep(.018,.113,crease))*smoothstep(.36,.73,fine);
  float corrugation=.71+.42*max(0.,dot(normalPhoto,normalize(vec3(.62,.35,.62))));
  float density=(.43+1.81*base+.43*speck)*corrugation*(1.-.36*bedding);
  vec2 q=vec2(point.x,s);
  float gate=1.-smoothstep(4629.,4668.,s),day=smoothstep(4761.,4797.,s);
  float warm=poolGlow(q,vec2(-27.,4687.),vec2(17.,17.))+.83*poolGlow(q,vec2(-34.,4734.),vec2(19.,16.));
  float blue=poolGlow(q,vec2(-10.,4752.),vec2(24.,15.));
  vec3 mineral=mix(vec3(.107,.104,.090),vec3(.255,.205,.136),drift);
  float crag=abs(n.y)*.24+max(0.,dot(n,normalize(vec3(.56,.67,.34))))*.66;
  vec3 exterior=mix(mineral*1.3,vec3(.13,.19,.079),smoothstep(.47,.70,fine)*max(0.,n.y))*(.76+.72*crag);
  float cavity=.40+.65*smoothstep(.23,.80,.52*drift+.48*base+.17*normalPhoto.x);
  vec3 underground=(mineral*(.13+.17*fine+.13*abs(n.x))+vec3(.123,.077,.027)*warm*(.54+.59*fine)
        +vec3(.026,.052,.075)*blue)*cavity;
  underground+=vec3(.060,.089,.106)*gate+vec3(.125,.154,.140)*day;
  float ambient=clamp(weathered+.26*gate+.20*day,0.,1.);
  vec3 c=mix(underground,exterior,ambient)*density;
  float aerosol=1.-exp(-pow(distance(cameraPosition,point)*.0040,2.));
  gl_FragColor=vec4(mix(c,mix(vec3(.065,.077,.077),vec3(.30,.37,.37),ambient),aerosol),1.);
 }`;
const caveStone=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
 bedrock:{value:tex.grotto_bedrock},fold:{value:tex.grotto_fold},bedNormal:{value:tex.grotto_bedrock_n}},
 vertexShader:`attribute float outside;varying float weathered;varying vec3 point,face;
 void main(){vec4 w=modelMatrix*vec4(position,1.);point=w.xyz;face=normalize(mat3(modelMatrix)*normal);
 weathered=outside;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:caveLandShader});
continuationMaterials.add(caveStone);
function cavernSection(s,a){
 const cavern=zone(s,4639,4675,4750,4778),left=30.+9.0*cavern+4.5*Math.sin(s*.054)+2.2*Math.sin(s*.121);
 const right=20.4+2.9*Math.sin(s*.082),mid=(right-left)*.5,rx=(right+left)*.5;
 const sin=Math.sin(a),cos=Math.cos(a),ribs=fractal(s*.103+cos*.76,sin*6.1);
 const nearestPortal=Math.min(Math.abs(s-4643),Math.abs(s-4783));
 const gate=.83+.17*smooth(0.,32.,nearestPortal);
 const h=(21.+5.6*cavern+2.6*Math.sin(s*.083)+1.48*Math.sin(s*.214))*gate;
 const d=mid+rx*cos+(ribs-.52)*2.10+1.02*Math.sin(a*5.7+s*.093)*sin;
 const x=roadX(s)+d;
 return V(x,-5.68+h*Math.max(0.,sin)**.67+(ribs-.51)*(2.3+2.8*sin)+1.84*sin*Math.sin(a*4.2+s*.051),-s);
}
function grottoMouthAt(a,back){
 return (back?4786:4639)+(back?-1:1)*(5.1*Math.sin(a)**2+2.91*Math.sin(3.*a+.71)+1.15*Math.cos(6.*a));
}
function shellGeometry(p,ix,exposure){
 const g=geometry(p,null,ix);g.setAttribute('outside',new T.Float32BufferAttribute(exposure,1));mesh(g,caveStone);
}
{
 const na=70,nz=178,p=[],ix=[],ex=[];
 for(let j=0;j<=nz;j++)for(let k=0;k<=na;k++){
  const a=k*Math.PI/na,s=mix(grottoMouthAt(a,false),grottoMouthAt(a,true),j/nz),q=cavernSection(s,a);
  p.push(...q.toArray());ex.push(.04);
  const vent=(s-4752.1+.93*Math.sin(a*19.))/4.4,across=(a-1.79-.021*Math.sin(s*.71))/.134;
  if(k&&j&&vent*vent+across*across>=1.){const n=p.length/3-1,m=na+1;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
 }
 shellGeometry(p,ix,ex);
 // At the two ends the inside folds around a deep, irregular eyebrow, then
 // slopes back into a vegetated ridge. No straight semicircular cut is exposed.
 for(const back of [false,true]){
  const p=[],ix=[],ex=[],depth=16;
  for(let j=0;j<=depth;j++)for(let k=0;k<=na;k++){
   const a=k*Math.PI/na,s=grottoMouthAt(a,back),q=cavernSection(s,a),u=j/depth;
   const n=fractal(q.x*.119+3.1,s*.095+u*1.74);
   const width=(.62+Math.sin(a)*3.8)*Math.sin(u*Math.PI*.8);
   q.x+=Math.cos(a)*width;
   q.z+=(back?-1:1)*(Math.sin(u*Math.PI)*3.74-u*8.76+2.4*(n-.48)*u);
   q.y+=u*(5.7+4.98*n+2.7*Math.sin(3.*a+.62))+width*Math.sin(a)*.55;
   p.push(...q.toArray());ex.push(smooth(.02,.87,u));
   if(k&&j){const z=p.length/3-1,m=na+1;ix.push(z-m-1,z-m,z,z-m-1,z,z-1);}
  }shellGeometry(p,ix,ex);
 }
}
// The stream enters from the preceding gorge, then funnels into the dark hall.
const mouthWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:karstTime,grit:{value:tex.grotto_bedrock}},
 vertexShader:`varying vec3 p;varying vec2 st;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;st=uv;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 p;varying vec2 st;uniform float clock;uniform sampler2D grit;`+shaderNoise+`
 void main(){vec2 q=p.xz;float eddy=fb(q*.54+vec2(0.,clock*.12));float r=.5+.5*sin(q.y*3.3+q.x*.78+eddy*5.4+clock*2.95);
 float sky=pow(1.-abs(normalize(cameraPosition-p).y),3.);
 float bar=smoothstep(.40,.72,fb(q*.31));float bed=texture2D(grit,q*.25).r;
 vec3 col=mix(vec3(.032,.078,.069),vec3(.101,.147,.107),bar+.21*bed);
 col+=vec3(.084,.128,.147)*sky*(.29+.59*eddy)+vec3(.24,.267,.241)*bar*smoothstep(.90,.996,r);
 gl_FragColor=vec4(col,1.);}`});continuationMaterials.add(mouthWater);
{
 const p=[],ix=[],uv=[],side=8;
 for(let j=0;j<=122;j++){const s=4596+j*.6,span=zone(s,4596,4611,4651,4669);
  for(let k=0;k<=side;k++){const u=k/side*2.-1.;
   p.push(roadX(s)-brookOffset(s)+u*6.37*span,mix(brookLevel(s),-5.81,smooth(4630,4668,s)),-s);uv.push(u,j/23);
   if(k&&j){const n=p.length/3-1,m=side+1;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
  }
 }
 mesh(geometry(p,null,ix,uv),mouthWater);
}
// A carbonate-rich sheet of water grows dams across the local contour lines.
// Clip each terrain triangle to its contour interval. Adjacent water surfaces
// are level and every curved edge yields a rounded, physically raised rim.
function calciteRank(w,s){
 const z=s-4698;
 return .322*w+.012*z+1.08*Math.sin(z*.081+w*.068)+.72*Math.sin(z*.159-w*.17)
  +.53*Math.cos(z*.336+w*.215)+.43*Math.sin(w*.46-z*.129)
  +2.65*(fractal(w*.244+25.,z*.202)-.5)+.31*Math.sin(z*.405+w*.513);
}
function calciteLevel(i){return -5.25+i*.405+.095*Math.sin(i*1.74);}
function clipRank(poly,h,keepAbove){
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],ia=(a[2]>=h)===keepAbove,ib=(b[2]>=h)===keepAbove;
  if(ia)result.push(a);
  if(ia!==ib){const f=(h-a[2])/(b[2]-a[2]);result.push([mix(a[0],b[0],f),mix(a[1],b[1],f),h]);}
 }return result;
}
const steppedWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:karstTime,grain:{value:tex.grotto_fold}},
 vertexShader:`varying vec3 p;varying float depth;attribute float sideDepth;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;depth=sideDepth;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 p;varying float depth;uniform float clock;uniform sampler2D grain;`+shaderNoise+`
 void main(){
  float s=mod(-p.z,7368.);vec2 q=vec2(p.x,s-4700.);
  vec3 view=normalize(cameraPosition-p);
  float a=fb(q*.92+vec2(-clock*.039,clock*.033));
  float wave=sin(3.7*q.x+1.52*q.y+5.1*a-clock*1.42);
  vec2 off=vec2(.023*wave,.017*sin(q.y*3.14+q.x*.47+clock*1.17))*smoothstep(.17,.95,depth);
  vec3 rr=reflect(-view,normalize(vec3(off.x,1.,off.y)));
  float timeToRock=clamp((10.5-p.y)/max(.13,rr.y),2.,72.);
  vec3 hit=p+rr*timeToRock;float loc=mod(-hit.z,7368.);
  vec2 v=vec2(hit.x,loc-4700.);
  float marbling=dot(texture2D(grain,v*.104).rgb,vec3(.24,.56,.20));
  float gold=exp(-pow((loc-4737.)/13.,2.)-pow((hit.x+30.)/11.,2.));
  float skylight=smoothstep(4760.,4792.,loc)+(1.-smoothstep(4634.,4660.,loc));
  float spark=exp(-pow((loc-4682.)/9.,2.)-pow((hit.x+24.)/15.,2.));
  skylight+=.88*exp(-pow((loc-4752.)/3.9,2.)-pow((hit.x+19.)/6.7,2.));
  vec3 mirror=vec3(.067,.088,.094)*(.37+1.64*marbling)+vec3(.34,.202,.066)*(gold+.63*spark)
                      +vec3(.30,.425,.469)*skylight;
  float floorGrain=texture2D(grain,q*.46+off*.62).g;
  vec3 bottom=mix(vec3(.051,.039,.020),vec3(.128,.104,.049),a)*(.38+1.59*floorGrain);
  float fresnel=.23+.67*pow(1.-max(0.,view.y),2.3);
  vec3 col=mix(bottom,mirror,fresnel)+vec3(.039,.039,.028)*(1.-smoothstep(.05,.27,depth));
  vec2 puddle=q-vec2(-16.8,3.3);float rd=length(puddle),pulse=mod(clock,3.95)*1.02;
  float ring=exp(-pow((rd-pulse)/.08,2.))*(1.-smoothstep(.2,3.92,rd));col+=vec3(.16,.16,.11)*ring;
  gl_FragColor=vec4(col,1.);
 }`});continuationMaterials.add(steppedWater);
const damStone=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{grain:{value:tex.grotto_fold},clock:karstTime},
 vertexShader:`attribute float crown;varying float crest;varying vec3 p,n;void main(){vec4 q=modelMatrix*vec4(position,1.);
 p=q.xyz;n=normalize(mat3(modelMatrix)*normal);crest=crown;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying float crest;varying vec3 p,n;uniform sampler2D grain;uniform float clock;`+shaderNoise+`
 void main(){float s=mod(-p.z,7368.);vec2 uv=vec2(p.x+.36*s,s+p.y*.72);float g=texture2D(grain,uv*.35).r;
 float vertical=fb(vec2((p.x+s*.64)*2.83,p.y*.55)),scale=fb(uv*.16);
 float moisture=smoothstep(.42,.69,vertical+.12*sin(p.y*13.+clock*.78));
 vec3 calcite=mix(vec3(.117,.079,.037),vec3(.369,.260,.131),scale);
 vec3 c=calcite*(.43+.89*g+.33*vertical)*(.62+.38*crest);
 c+=vec3(.098,.090,.067)*crest*(.38+.82*moisture);
 float soft=exp(-pow((s-4690.)/17.,2.))+.79*exp(-pow((s-4735.)/14.,2.));
 c*=.66+.63*soft;gl_FragColor=vec4(c,1.);}`});continuationMaterials.add(damStone);
{
 const wp=[],depth=[],wi=[],rp=[],cr=[],ri=[];
 const toWorld=(w,s,y)=>[roadX(s)-w,y,-s];
 function triangle(tri){
  const min=Math.floor(Math.min(...tri.map(a=>a[2]))),max=Math.floor(Math.max(...tri.map(a=>a[2])));
  for(let k=min;k<=max;k++){
   let poly=clipRank(clipRank(tri,k,true),k+1,false);if(poly.length<3)continue;
   const start=wp.length/3;
   for(const [w,s,val] of poly){wp.push(...toWorld(w,s,calciteLevel(k)));depth.push(val-k);}
   for(let i=2;i<poly.length;i++)wi.push(start,start+i-1,start+i);
   if(k===min)continue;
   const boundary=poly.filter(a=>Math.abs(a[2]-k)<.0000001);
   if(boundary.length!==2)continue;
   const offset=rp.length/3;
   for(const [w,s] of boundary){
    const dx=calciteRank(w+.08,s)-calciteRank(w-.08,s),dz=calciteRank(w,s+.08)-calciteRank(w,s-.08);
    const mag=Math.max(.001,Math.hypot(dx,dz)),nx=dx/mag,nz=dz/mag;
    const high=calciteLevel(k),low=calciteLevel(k-1),noise=fractal(w*.81,s*.77),width=.60+.77*noise;
    for(const [shift,height,crest] of [[.20,high-.036,.58],[.076,high+.055+.035*noise,1.],[-.13,high+.029,.88],[-.27,high-.13,.51],[-.41,low+.054,.27],[-.59,low-.045,.11]]){
     rp.push(...toWorld(w+shift*nx*width,s+shift*nz*width,height));cr.push(crest);
    }
   }
   for(let i=1;i<6;i++){const n=offset+i;ri.push(n-1,n,n+6,n-1,n+6,n+5);}
  }
 }
 const nz=235,nw=65;
 let prev=null;
 for(let j=0;j<=nz;j++){
  const s=4647+j*.59,fan=zone(s,4647,4673,4760,4785.65),row=[];
  const start=5.08+1.06*Math.sin(s*.097)+1.47*(1.-fan);
  const far=start+(.06+fan)*(29.+3.87*Math.sin(s*.081));
  for(let k=0;k<=nw;k++){const w=mix(start,far,k/nw);row.push([w,s,calciteRank(w,s)]);
   if(k&&prev){triangle([row[k-1],prev[k-1],prev[k]]);triangle([row[k-1],prev[k],row[k]]);}
  }prev=row;
 }
 const water=geometry(wp,null,wi);water.setAttribute('sideDepth',new T.Float32BufferAttribute(depth,1));mesh(water,steppedWater);
 const dams=geometry(rp,null,ri);dams.setAttribute('crown',new T.Float32BufferAttribute(cr,1));mesh(dams,damStone);
}
function vaultAt(x,s){
 let lo=0,hi=Math.PI;
 for(let i=0;i<16;i++){const a=(lo+hi)*.5;if(cavernSection(s,a).x>x)lo=a;else hi=a;}
 return cavernSection(s,(lo+hi)*.5).y;
}
const flowstoneMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{grain:{value:tex.grotto_fold},clock:karstTime},
 vertexShader:`attribute vec2 flute;varying vec3 p,n;varying vec2 rib;
 void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;n=normalize(mat3(modelMatrix)*normal);rib=flute;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 p,n;varying vec2 rib;uniform sampler2D grain;uniform float clock;`+shaderNoise+`
 void main(){float s=mod(-p.z,7368.);vec2 uv=vec2(rib.x,p.y);
 float marble=texture2D(grain,vec2(rib.x*.27+p.y*.016,p.y*.182)).g;
 float layer=fb(vec2(rib.x*.29+p.y*.037,p.y*.075)),flute=fb(vec2(rib.x*2.26,p.y*.198));
 float seam=smoothstep(.76,.99,cos(p.y*4.33+1.77*fb(uv*.62)));
 float gold=rib.y;vec3 cream=mix(vec3(.179,.153,.119),vec3(.575,.368,.124),gold);
 vec3 nn=normalize(n);float sidelight=max(0.,dot(nn,normalize(vec3(.65,-.24,.41))));
 float lamp=.31+.94*sidelight+.14*abs(nn.y)+.16*flute;
 float grooves=1.-.29*gold*pow(.5+.5*cos(rib.x*4.45+.38*sin(p.y*.26)),3.);
 vec3 col=grooves*cream*(.55+1.15*marble+.32*layer)*(.72+.34*flute)*(1.-.135*seam)*lamp;
 float gloss=pow(max(0.,dot(reflect(normalize(vec3(-.64,.37,-.26)),nn),normalize(cameraPosition-p))),17.);
 col+=vec3(.17,.117,.055)*gloss*(.45+.55*flute);gl_FragColor=vec4(col,1.);}`});
continuationMaterials.add(flowstoneMat);
{
 const p=[],ribs=[],ix=[];
 function deposit(x,s,y,h,rx,rz,seed,shape,warm){
  const rnd=rng(seed),na=shape==='pillar'?74:25,ny=shape==='pillar'?55:19;
  const lean=(rnd()-.44)*rx*.55,bear=(rnd()-.5)*rz*.66,phase=rnd()*TAU;
  const curtain=shape==='ceiling'&&seed%4===0,straw=shape==='ceiling'&&seed%5===2;
  const start=p.length/3;
  for(let k=0;k<=ny;k++){
   const v=k/ny;
   const width=shape==='pillar'?.58+.79*Math.exp(-v*6.)+.55*Math.pow(v,4.)
         :shape==='ceiling'?.026+.96*v**1.34:.055+.95*(1.-v)**.80;
   for(let j=0;j<=na;j++){
    const a=j*TAU/na;
    const ridge=(.5+.5*Math.cos(a*(shape==='pillar'?17:8)+phase+.33*Math.sin(v*4.+a*3.)))**2.4;
    const channel=.78+.28*ridge+.112*Math.cos(a*3.+phase+v*.82)+.081*Math.sin(a*5.-v*1.29);
    const organic=1.+.052*Math.sin(v*21.+Math.cos(a*3.)+phase)+.039*Math.cos(v*32.8-a*2.);
    const organicTip=shape==='ceiling'?(straw?(.35+.65*v*v):curtain?(1.+.37*Math.cos(a*2.+phase)):(.84+.16*Math.cos(phase+v*6.3))):1.;
    const rad=width*channel*organic*organicTip;
    const bend=shape==='ceiling'?(.31*rx*Math.sin(phase+v*3.4)*(1.-v)):0.;
    p.push(x+Math.cos(a)*rx*rad+v*lean+bend,y+h*v,-s+Math.sin(a)*rz*rad*(curtain?.46:1.)+v*bear);
    ribs.push(j/na*24.,shape==="ceiling"?warm*(.43+.42*v):warm);
    if(k&&j){const n=start+k*(na+1)+j,m=na+1;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
   }
  }
 }
 // The main drapery has one continuous trunk and a skirt of fused, shorter
 // flutes. Its head grows back into the vault beneath a natural opening.
 const qs=4753.6,qx=roadX(qs)-23.4,g=calciteLevel(Math.floor(calciteRank(23.4,qs)))-.38;
 const high=vaultAt(qx,qs)+2.04;
 deposit(qx,qs,g,high-g,2.85,3.97,33511,'pillar',.96);
 for(let i=0;i<18;i++){
  const a=i*TAU/18.,r=1.21+karstR()*1.85,x=qx+Math.cos(a)*r,s=qs+Math.sin(a)*r*1.2;
  deposit(x,s,g-.11,(high-g)*(.20+.56*karstR()),.62+karstR()*.69,.65+karstR()*.81,51091+i,'spire',.74+.24*karstR());
 }
 // Stalactites grow in lines along fissures. Bare spans separate the clusters.
 for(const [center,spread,angle,height] of [[4653,8,1.97,3.4],[4682,15,2.03,4.2],[4719,13,1.28,2.7],[4753,12,2.28,5.2],[4775,8,1.73,3.9]]){
  for(let j=0;j<38;j++){
   const s=center+(karstR()-.5)*spread*2,a=angle+(karstR()-.5)*.66,cap=cavernSection(s,a);
   const long=.27+height*karstR()**2,r=.075+.12*long+.26*karstR();
   deposit(cap.x,s,cap.y-long,long+.20,r,r*(.77+.47*karstR()),7431+center*3+j,'ceiling',.16+.29*karstR());
  }
 }
 const geom=geometry(p,null,ix);geom.setAttribute('flute',new T.Float32BufferAttribute(ribs,2));mesh(geom,flowstoneMat);
}
// Weathered carbonate outcrops on the forested approach establish the change of
// geology before the road crosses the overhang. Jointed clusters follow bedding.
const karstTexture=mat('#e0e1da',{map:tex.grotto_bedrock,normalMap:tex.grotto_bedrock_n,roughness:.83,side:T.DoubleSide});
const stoneShapes=[];
for(let j=0;j<6;j++){
 const pos=[],uv=[],ix=[],na=17,ny=7,r=rng(48355+131*j);
 const tilt=r()*.63,phase=r()*6.,cracks=Array.from({length:na},()=>r());
 for(let iy=0;iy<=ny;iy++)for(let k=0;k<=na;k++){
  const t=iy/ny,a=k/na*TAU,c=cracks[k%na],rad=(.88+.16*c+.122*Math.sin(a*3.+phase))*(1.-.64*t**1.96);
  const crown=.83+.081*Math.sin(a+phase)+.11*c;
  pos.push(rad*Math.cos(a)+tilt*t,t*crown,rad*Math.sin(a)*.76);
  uv.push(k/na*3.+.23*t,t*1.32);if(k&&iy){const n=pos.length/3-1,m=na+1;ix.push(n-m-1,n,n-m,n-m-1,n-1,n);}
 }
 const top=pos.length/3;pos.push(tilt,.86,0);uv.push(.48,.54);
 for(let k=0;k<na;k++)ix.push(top,top-na+k,top-na-1+k);
 stoneShapes.push(geometry(pos,null,ix,uv));
}
for(const [a,b] of [[4568,4640],[4782,4873]]){
 for(let i=0;i<440;i++){
  const s=a+(b-a)*karstR(),side=i%2?1:-1,d=side*(5.4+karstR()**1.4*63.);
  const x=roadX(s)+d,band=fractal(x*.098,s*.067);
  if(band<.48||s<4608&&karstR()>smooth(4568,4608,s)||side<0&&Math.abs(d+brookOffset(s))<5.4)continue;
  const y=terrainH(x,s),h=(.29+karstR()**1.65*2.50)*(.74+band*.42),width=h*(.51+.39*karstR());
  const ob=part(layer,stoneShapes[i%6],karstTexture,x,y-h*.19,-s,width,h,width*(.78+.46*karstR()));
  ob.rotation.y=.49+(karstR()-.5)*.61;ob.rotation.z=.12+.18*karstR();
  if(s>4828+18.*band)ob.position.y-=4*h+2.;
 }
}
// Continue the entrance eyebrow into the wooded limestone hill. Billboards are
// planted at the actual points on its cap, including the steep sides of the notch.
function gateCrestPoint(a,v,back){
 const s=grottoMouthAt(a,back),q=cavernSection(s,a),n=fractal(q.x*.119+3.1,s*.095+1.74);
 const sw=(.62+Math.sin(a)*3.8)*Math.sin(Math.PI*.8),sign=back?-1:1;
 q.x+=Math.cos(a)*sw;q.z+=sign*(-8.76+2.4*(n-.48));q.y+=5.7+4.98*n+2.7*Math.sin(3.*a+.62)+sw*Math.sin(a)*.55;
 const j=fractal(Math.cos(a)*8.7,v*3.41);
 q.x+=v*(Math.cos(a)*8.+3.3*Math.sin(a*2.5));
 q.z-=v*sign*(35.+8.*Math.sin(a*2.));
 q.y+=Math.sin(v*Math.PI*.84)*(4.8+5.1*j)+v*4.46*Math.cos(a*2.7);
 // The tunnel meanders underneath this cap. Keep its planted surface above
 // the actual roof at the new station, not the elevation of the mouth.
 q.y=Math.max(q.y,vaultAt(q.x,-q.z)+2.5+1.42*j);
 return q;
}
const woodedGate=[[],[],[],[]];
function addGateTree(x,y,s,h,palette){
 const form=Math.floor(karstR()*4),im=tex['ravine_tree_'+form].image;
 const half=h*.5*im.width/im.height*(.86+.25*karstR());
 woodedGate[form].push([x,y,s,h,half,new T.Color(palette).multiplyScalar(.79+.36*karstR()),karstR()<.5]);
}
for(const back of [false,true]){
 const p=[],ix=[],ex=[],na=64,nv=28;
 for(let j=0;j<=nv;j++)for(let k=0;k<=na;k++){
  const a=k/na*Math.PI,v=j/nv,q=gateCrestPoint(a,v,back);
  p.push(...q.toArray());ex.push(.94);
  if(k&&j){const n=p.length/3-1,m=na+1;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
 }
 shellGeometry(p,ix,ex);
 for(let i=0;i<540;i++){
  const a=karstR()*Math.PI,v=karstR(),q=gateCrestPoint(a,v,back);
  const h=1.1+karstR()**1.32*5.2;
  addGateTree(q.x,q.y-.29,-q.z,h,i%7===0?0x93804b:i%4===0?0x697346:0x485d3d);
 }
}
for(const [a,b] of [[4577,4649],[4782,4870]]){
 for(let i=0;i<3300;i++){
  const s=mix(a,b,karstR()),side=i%2?1:-1,d=side*(7.8+karstR()**1.12*80),x=roadX(s)+d;
  if(side<0&&Math.abs(d+brookOffset(s))<6.8||s>4632&&s<4650&&Math.abs(d)<22)continue;
  const y=terrainH(x,s),h=.84+karstR()**1.1*7.64;
  addGateTree(x,y-.26,s,h,i%8===0?0x956936:i%5===0?0x818146:i%4===0?0x647143:0x52613b);
 }
}
for(let i=0;i<4;i++){
 const p=[],uv=[],colors=[],ix=[],width=[];
 for(const [x,y,s,h,w,tint,mirror] of woodedGate[i]){
  if(s>4840+6.1*Math.sin(x*.078))continue;
  const start=p.length/3;for(const [sign,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
   p.push(x,y+h*v,-s);uv.push(mirror?(1-sign)/2:(sign+1)/2,v);colors.push(tint.r,tint.g,tint.b);width.push(sign*w);
  }ix.push(start,start+1,start+3,start,start+3,start+2);
 }
 const g=geometry(p,null,ix,uv);g.setAttribute('hue',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('widthOffset',new T.Float32BufferAttribute(width,1));g.computeBoundingSphere();g.boundingSphere.radius+=8;mesh(g,hillsideCards[i]);
}
// An erosional buttress beside the first pools masks the deeper hall on entry.
// Both ends return inside the parent wall; the quiet inlet remains visible below.
for(const [s0,length,reach] of [[4650,39,14.7],[4717,26,4.1]]){
 const p=[],ix=[],ex=[],na=37,ns=58;
 for(let j=0;j<=ns;j++)for(let k=0;k<=na;k++){
  const z=j/ns,u=k/na,s=s0+z*length,a=1.96+u*(Math.PI-1.96),q=cavernSection(s,a);
  const growth=Math.sin(Math.PI*z)**1.47*Math.sin(u*Math.PI)**.67;
  const lay=.76+.19*Math.sin(u*9.8+z*3.1)+.24*fractal(q.z*.27,u*6.7);
  q.x+=reach*growth*lay-.38;q.y+=.46*growth*Math.sin(z*19.+u*3.);
  p.push(...q.toArray());ex.push(.014);
  if(k&&j){const n=p.length/3-1,m=na+1;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
 }shellGeometry(p,ix,ex);
}
// Damp blocks and fragments accumulate against the wall, while a few fallen
// pieces split shallow channels in the pool field. The riding shelf stays clear.
for(let i=0;i<370;i++){
 const s=4647+karstR()*133,side=i%4?1:-1;
 let d=side>0?8.5+karstR()*12.4:-29.-karstR()*10.3;
 if(i%5===0)d=-5.9-karstR()*22.;
 const x=roadX(s)+d,w=-d,underPool=w>5.3&&w<37.&&s>4661&&s<4775;
 const base=underPool?calciteLevel(Math.floor(calciteRank(w,s))):terrainH(x,s);
 const f=(.13+karstR()**2*(underPool?1.53:4.7));
 scannedForm(wetRocks[i%wetRocks.length],x,base-f*(underPool?.42:.22),s,f*1.3,f*.86,f*1.19,karstR()*TAU);
}
// Rails on the river side of the low service road give the eye a fixed human
// measure. The lamps stay below elbow height, in recesses open toward the water.
const railCypress=mat('#665648',{map:tex.jukai_bark,roughness:.84});
const railIron=mat('#4c514c',{roughness:.62,metalness:.38});
const poolLampPane=new T.MeshBasicMaterial({color:0xe3b477});
let previousRail=null;
for(let j=0;j<=62;j++){
 const s=4627.8+j*2.48,d=-halfWidth(s)-.13,x=roadX(s)+d,y=roadY(s)-.055;
 const top=V(x,y+.89,-s),heel=V(x,y-.54,-s);rod(layer,railCypress,heel.toArray(),top.toArray(),.065,.058);
 if(previousRail){
  for(const height of [.01,.42]){const a=previousRail.clone(),b=top.clone();a.y-=height;b.y-=height;
   rod(layer,railCypress,a.toArray(),b.toArray(),height>.1?.029:.045);}
 }
 if(j%7===2){
  box(layer,railIron,x+.05,y+.29,-s,.27,.37,.32);
  box(layer,poolLampPane,x+.197,y+.30,-s,.024,.115,.21);
  box(layer,railIron,x+.081,y+.505,-s,.38,.073,.43);
 }
 previousRail=top;
}
// Shielded enclosures supply a subtle travelling fill on the rider in areas
// where the directional sunlight cannot reach the artificial path.
const caveBounce=new T.PointLight(0xe6c28b,0,17,1.6);scene.add(caveBounce);
function updateRimstone(t,s,globalZ,cavern){
 karstTime.value=t;caveBounce.position.set(roadX(s)-2.8,roadY(s)+1.3,globalZ-s+.8);
 caveBounce.intensity=cavern*(8.4+2.35*Math.cos((s-4633)*.19));
}
