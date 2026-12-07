// Keep the previous hillside planting seed independent of the downstream road.
plantingBasin=true;
const basinTreeMats=[];
function templeClearing(x,s,spread){
 const dx=x-roadX(s);
 if(s>8421-spread&&s<8606+spread&&dx>-4-spread&&dx<27+spread)return true;
 if(s>8444-spread&&s<8548+spread&&dx<-3.5&&dx>-83-spread)return true;
 return false;
}
function basinInstances(g,m,items){
 const inst=lakeInst(g,m,items);if(inst)basinRoute.add(inst);return inst;
}
{
 const r=rng(657312),forest=[[],[],[],[]],groves=Array.from({length:6},()=>[]),ferns=[[],[],[]],stones=[[],[],[]];
 for(let i=0;i<27600;i++){
  const far=i<11300,s=far?7895+970*r():8083+587*r(),x=far?-397+716*r():roadX(s)+(r()<.51?1:-1)*(9+132*r()**1.49);
  const d=x-roadX(s),h=basinGround(x,s);if(Math.abs(d)<13.4||templeClearing(x,s,11.))continue;
  if(Math.abs(s-basinGateS)<23&&Math.abs(x-basinGateX)<28)continue;
  const vista=zone(s,8275,8337,8566,8626);
  if(d<0&&d>-88&&vista>.1&&h>roadY(s)-21)continue;
  if(d>0&&d<22&&s>8370&&s<8580)continue;
  const e=192.+h/.58;if(e<205&&r()<.89)continue;
  const patch=fractal(x*.011,s*.010);if(patch<.19||r()<.13)continue;
  const idx=Math.floor(4*r()),a=6.8+(4.0+10.5*r())*(.72+patch*.53),width=a*[1.04,.85,.87,.64][idx];
  const yaw=Math.atan2(roadX(s)-x,14*(r()-.5))+(r()-.5),color=.73+.23*r(),fall=fractal(x*.008+.9,s*.012);
  for(let j=0;j<2;j++){const ang=yaw+j*1.52,off=([.73,.458,.628,.556][idx]-.50)*width;
   forest[idx].push([x-Math.cos(ang)*off,h+a*.488-.09,s-Math.sin(ang)*off,width,a,1,ang,color*(.83+.52*fall),color*(.94+.12*fall),color*(.82-.20*fall)]);}
 }
 const geo=new T.PlaneGeometry(1,1);
 for(let k=0;k<4;k++){const m=new T.MeshBasicMaterial({map:tex['ravine_tree_'+k],side:T.DoubleSide,alphaTest:.46,color:0xb3b6ae});
  m.onBeforeCompile=sh=>{
    sh.uniforms.basinDay=basinDay;sh.uniforms.basinCam=basinEye;sh.uniforms.tanbaMist={value:mistTexture};sh.uniforms.basinTick=basinTime;
    sh.vertexShader='varying float fillMist; varying float warmth;uniform float basinTick;uniform vec3 basinCam;'+geoCode+tanbaMistGLSL+sh.vertexShader;
    sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec3 instanceP=(instanceMatrix*vec4(position,1.)).xyz;vec3 where=tanENU(instanceP);vec3 mid=mix(where,basinCam,.40);
      vec3 air=tanbaField(where,basinTick),air2=tanbaField(mid,basinTick);
      fillMist=1.-exp(-min(3.7,(air.r+air2.r*1.15+tanbaField(mix(where,basinCam,.69),basinTick).r*.7)*.0059*length(where-basinCam)));warmth=air.g;`);
    sh.fragmentShader='varying float fillMist;varying float warmth;uniform float basinDay;'+sh.fragmentShader;
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      diffuseColor.rgb=vec3(.009,.012,.011)+diffuseColor.rgb*.80+sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.134,.147,.11);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.23,.255,.30),vec3(.75,.64,.49),warmth),fillMist*.91);`);
  };const o=basinInstances(geo,m,forest[k]);o.castShadow=true;basinTreeMats.push(m);
 }
 for(let i=0;i<250;i++){
  const s=8100+510*r(),dx=(r()>.41?1:-1)*(8.+45*r()),x=roadX(s)+dx;
  if(templeClearing(x,s,8.))continue;
  if(dx<0&&s>8315&&s<8563||dx>0&&dx<22&&s>8300&&s<8560)continue;
  const k=i%6,u=.53+.87*r();groves[k].push([x,basinGround(x,s)-.15,s,u,u,u,TAU*r()]);
 }
 // Frame the roof from above with individual autumn maples just off the sightline.
 for(const [s,dx,k,u] of [[8345,-10,0,.82],[8371,-18,2,1.03],[8400,-34,1,1.12],[8439,-37,4,1.34],[8473,19,5,1.1],[8503,-24,3,1.11],[8537,-28,4,1.17]]){const x=roadX(s)+dx;if(templeClearing(x,s,5.))continue;groves[k].push([x,basinGround(x,s)-.16,s,u,u,u,r()*TAU]);}
 for(let k=0;k<6;k++){
  for(const [x,s,idx,u] of [[-43.,8464.,0,1.16],[-45.,8479.,3,.93],[-56.,8490.,0,.99],[-62.,8510.,4,1.17],[-44.,8521.,1,.71],[-35.,8441.,3,1.06],[-58.,8470.,3,.95]]){
   if(k===idx)groves[k].push([x,basinGround(x,s)-.14,s,u,u,u,s*.31]);
  }
  const form=mapleForms[k],leaf=new T.MeshLambertMaterial({map:tex.maple_spray,side:T.DoubleSide,alphaTest:.39,color:[0xbd7040,0x97804c,0x867548,0xa1472c,0xaf6640,0x7d764b][k]});
  let o=basinInstances(form.trunk,fineWood,groves[k]);if(o)o.castShadow=true;
  o=basinInstances(form.leaves,leaf,groves[k]);if(o)o.castShadow=true;
 }
 for(let i=0;i<9800;i++){
  const s=8087+553*r(),d=(i%2?1:-1)*(3.55+17*r()**1.95),x=roadX(s)+d,h=basinGround(x,s);
  if(Math.abs(x-basinGateX)<11&&Math.abs(s-basinGateS)<12)continue;
  const k=i%3;if(i%4===0){if(fractal(x*.15,s*.055)<.41)continue;const rec=scanLibrary.rock_moss_set_01[k],n=.08+.67*r()**2;
   stones[k].push([x,h-n*.12,s,n*(1.12+.25*r())/rec.size[0],n*.51/rec.size[1],n/rec.size[2],TAU*r()]);}
  else if(Math.abs(d)>3.96&&fractal(x*.22,s*.07)>.43){const n=.33+.73*r();ferns[k].push([x,h-.024,s,n,n,n,r()*TAU]);}
 }
 for(let k=0;k<3;k++){const m=scanLibrary.rock_moss_set_01[k];basinInstances(m.geo,m.surface,stones[k]);basinInstances(fernTypes[k],fernSkin,ferns[k]);}
}

{
 const r=rng(23715),pine=Array.from({length:5},()=>[]),cedar=Array.from({length:5},()=>[]);
 for(let i=0;i<260;i++){
  const s=8134+404*r(),sg=i%3?1:-1,d=sg*(6.9+25*r()**1.7),x=roadX(s)+d;
  if(templeClearing(x,s,6.5))continue;
  if(s>8355&&s<8450&&Math.abs(d)<15 || s>8400&&sg<0&&r()<.90)continue;
  const k=i%5,h=basinGround(x,s),f=.47+.58*r(),set=i%3?cedar:pine;
  set[k].push([x,h-.16,s,f*(.88+.26*r()),f*(1.+.44*r()),f*(.90+.27*r()),r()*TAU]);
 }
 for(let j=0;j<5;j++){for(const [g,a] of [[pineForms[j],pine[j]],[cedarForms[j],cedar[j]]]){const o=basinInstances(g,forestMaterial,a);if(o)o.castShadow=o.receiveShadow=true;}}
}

{
 const r=rng(645193),grass=Array.from({length:4},()=>[]),shrubs=Array.from({length:3},()=>[]);
 const dry=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,color:0xc4b997});
 const tinyCanopy=new T.MeshLambertMaterial({map:tex.maple_spray,side:T.DoubleSide,alphaTest:.43,color:0x9d8655});
 function keepCourt(x,s){
  if(Math.abs(s-basinGateS)<7.2&&Math.abs(x-basinGateX)<6.9)return false;
  return !basinTerraces.some(([cx,cs,h,wx,wz])=>Math.abs(x-cx)<wx-.8&&Math.abs(s-cs)<wz-.2);
 }
 // Groups of low plants follow the outside bank, leaving gaps at inside bends.
 for(let patch=0;patch<810;patch++){
  const s0=8334+234*r(),dx=(r()>.53?1:-1)*(3.95+46*r()**1.7),cx=roadX(s0)+dx;
  for(let j=0;j<8;j++){
   const x=cx+(r()-.5)*5.9,s=s0+(r()-.5)*7,h=basinGround(x,s),d=Math.abs(x-roadX(s));
   if(d<3.64||!keepCourt(x,s))continue;
   const k=patch%4,sc=(.34+.50*r())*(d<6?.64:1.);
   grass[k].push([x,h-.039,s,sc,sc*(.77+.23*r()),sc,r()*TAU]);
   if(j===0&&d>7.1&&d<43&&r()<.5){
    const n=.17+.22*r();shrubs[patch%3].push([x,h-.04,s,n,n*.83,n,r()*TAU]);
   }
  }
 }
 for(let k=0;k<4;k++)basinInstances(plumes[5+k],dry,grass[k]);
 for(let k=0;k<3;k++){const f=mapleForms[k];basinInstances(f.trunk,fineWood,shrubs[k]);basinInstances(f.leaves,tinyCanopy,shrubs[k]);}
 // Two tall autumn crowns frame the eaves while the rider remains within the gate opening.
 const specimens=[[8.15,3.8,0,1.18],[-8.55,-.8,2,1.63],[-11.7,-4.8,1,1.15]];
 for(const [localX,localZ,k,size] of specimens){
  const w=V(localX,0,localZ).applyAxisAngle(V(0,1,0),basinGateYaw),x=basinGateX+w.x,s=basinGateS-w.z;
  for(const geo of gardenTreeForms[k]){const m=part(basinRoute,geo,forestMaterial,x,basinGround(x,s)-.06,-s,size,size,size);m.rotation.y=k*.83+.53;m.castShadow=m.receiveShadow=true;}
 }
}

plantingBasin=false;
