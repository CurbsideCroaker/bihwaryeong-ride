// Separate baileys occupy the high outcrop and moat bank. Their stone faces taper inward towards open courts.
const castleRand=rng(930641);
const chalkWall=mat('#e3ddd0',{roughness:.89});
const castleFrame=mat('#4a4441',{map:tex.timber,roughness:.72});
const smokedBoard=mat('#6d5b4c',{map:tex.timber,roughness:.79});
const slatBlack=mat('#23292b',{roughness:.87});
const brassTiles=mat('#b59c60',{metalness:.54,roughness:.53});
const coldTile=mat('#454f54',{metalness:.15,roughness:.58});
const castleFill=mat('#5e625a',{map:tex.granodiorite,roughness:.88});
const stoneFacing=mat('#ffffff',{vertexColors:true,roughness:.85,side:T.DoubleSide});
stoneFacing.onBeforeCompile=sh=>{
  sh.uniforms.quarryMap={value:tex.granodiorite};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 quarryP;')
    .replace('#include <project_vertex>',`vec4 qv=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      qv=instanceMatrix*qv;
    #endif
    quarryP=(modelMatrix*qv).xyz;
    #include <project_vertex>`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 quarryP;uniform sampler2D quarryMap;\n'+shaderNoise)
    .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=quarryP,n=abs(normalize(cross(dFdx(p),dFdy(p))))+.0001;n/=dot(n,vec3(1.));
    vec3 map=n.x*texture2D(quarryMap,p.zy*.46).rgb+n.y*texture2D(quarryMap,p.xz*.46).rgb+n.z*texture2D(quarryMap,p.xy*.46).rgb;
    float chips=fb(p.xz*.69+p.y*.61),grain=fb(vec2(p.x+p.z*.43,p.y)*7.1);
    diffuseColor.rgb*=(.53+map*.97)*(.76+.37*chips+.22*grain);
    `);
};
function stoneBastion(parent,bottom,top,bw,bd,tw,td,seed){
  const r=rng(seed),p=[],cols=[],indices=[],height=top-bottom,rows=Math.max(3,Math.ceil(height/.66));
  const palette=['#9d9686','#b3a794','#8f9188','#a49a89','#8e8984','#acaa98'];
  function point(face,v,u,push){
    const shape=(1.-clamp(v,0,1))**1.53,hw=tw+(bw-tw)*shape,hd=td+(bd-td)*shape;
    return face<2?[u*hw,bottom+height*v,(face===0?1:-1)*(hd+push)]:
      [(face===2?1:-1)*(hw+push),bottom+height*v,u*hd];
  }
  function vert(q,c,light){p.push(...q);cols.push(c.r*light,c.g*light,c.b*light);return p.length/3-1;}
  for(let side=0;side<4;side++){
    for(let row=0;row<rows;row++){
      const y0=row/rows,y1=(row+1)/rows,half=side<2?mix(bw,tw,y0):mix(bd,td,y0);
      let u=-1;
      while(u<.999999){
        const left=u,next=Math.min(1,u+(1.04+1.01*r())/half*(row%2&&u===-1?.61:1));
        u=next;
        const margin=.015/half,lo=Math.min(left+margin,(left+next)*.5),hi=Math.max(next-margin,lo);
        const low=y0+.015/height,high=y1-.015/height,tilt=(r()-.5)*.29*(high-low),d=.07+.12*r();
        const c=new T.Color(palette[Math.floor(r()*palette.length)]),center=vert(point(side,(low+high)*.5,(left+next)*.5,d+.083*r()),c,1.06);
        const ring=[[lo,low+.023/height],[hi,low+.015/height],[hi,high+tilt],[lo,high-.32*tilt]].map(([ux,v])=>vert(point(side,v,ux,d),c,.88+.15*r()));
        const back=[[lo,low],[hi,low],[hi,high+tilt],[lo,high-.32*tilt]].map(([ux,v])=>vert(point(side,v,ux,-.09),c,.63));
        for(let k=0;k<4;k++){const j=(k+1)%4;indices.push(center,ring[k],ring[j],ring[k],back[k],back[j],ring[k],back[j],ring[j]);}
      }
    }
  }
  box(parent,castleFill,0,(top+bottom)*.5,0,tw*2.01,height-.05,td*2.01);
  box(parent,castleFill,0,top-.095,0,tw*2.01,.19,td*2.01);
  mesh(geometry(p,cols,indices),stoneFacing,parent);
}
function barredBay(g,x,y,z,w,h,yaw,glowing=false){
  const bay=group(g,x,y,z,yaw);
  box(bay,glowing?papers[2]:slatBlack,0,0,0,w,h,.075);
  for(let k=0;k<5;k++)box(bay,castleFrame,(k-2)*w*.19,0,.054,.038,h+.04,.059);
  box(bay,smokedBoard,0,h*.48,.055,w+.14,.113,.107);
  box(bay,castleFrame,0,-h*.48,.047,w+.13,.070,.091);
}
function gableFace(g,x,y,z,w,h,yaw){
  const unit=group(g,x,y,z,yaw),shape=new T.Shape();shape.moveTo(-w,0);shape.lineTo(0,h);shape.lineTo(w,0);shape.closePath();
  mesh(new T.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:false}),chalkWall,unit);
  for(let sign of [-1,1]){
    rod(unit,coldTile,[sign*(w+.21),-.035,.45],[0,h+.21,.45],.111);
    rod(unit,castleFrame,[sign*w,.008,.42],[0,h+.07,.42],.064);
  }
  for(let j=-2;j<=2;j++){const yy=(1.-Math.abs(j)*.17)*h*.53;box(unit,castleFrame,j*w*.23,yy*.53,.40,.094,yy,.070);}
}
function tierRoom(parent,width,depth,base,height,style){
  const w=width/2,d=depth/2;
  box(parent,chalkWall,0,base+height/2,0,width,height,depth);
  const skirt=style===0?.76:.39;
  box(parent,smokedBoard,0,base+skirt/2,0,width+.082,skirt,depth+.082);
  for(const sign of [-1,1]){
    for(const x of [-w+.13,w-.13])box(parent,castleFrame,x,base+height*.5,sign*(d+.045),.129,height,.096);
    for(let j=0;j<Math.max(2,Math.floor(width/2.25));j++){
      const n=Math.max(2,Math.floor(width/2.25)),x=(j-(n-1)/2)*(width/(n+.45));
      barredBay(parent,x,base+height*.59,sign*(d+.072),style===2?.66:1.01,height*.38,sign>0?0:Math.PI,style===2&&j%3===1);
    }
    for(let j=0;j<Math.max(2,Math.floor(depth/2.7));j++){
      const n=Math.max(2,Math.floor(depth/2.7)),z=(j-(n-1)/2)*(depth/(n+.5));
      barredBay(parent,sign*(w+.071),base+height*.59,z,.82,height*.39,sign*Math.PI/2);
    }
    box(parent,castleFrame,0,base+height-.12,sign*(d+.064),width+.19,.156,.171);
    box(parent,castleFrame,sign*(w+.065),base+height-.12,0,.16,.156,depth+.19);
  }
}
function tiledStorey(g,y,w,d,h){
  roof(g,0,y,0,w,d,h);
  for(const sd of [-1,1]){
    box(g,chalkWall,0,y-.119,sd*(d-.25),2*w-.23,.117,.22);
    box(g,castleFrame,0,y-.196,sd*(d-.30),2*w-.44,.073,.18);
  }
}
const summit=group(layer,castleX,castleBase,-castleStation,.66);
stoneBastion(summit,-6.9,.10,19.90,16.35,17.65,13.84,33671);
const keep=group(summit,-1.65,0,-.89,.034);
stoneBastion(keep,-.18,5.97,10.96,8.95,8.31,6.55,41306);
tierRoom(keep,15.74,12.10,5.97,3.3,0);
tiledStorey(keep,9.32,9.10,7.24,2.61);
gableFace(keep,-2.15,9.9,5.51,2.47,1.59,0);
gableFace(keep,7.08,9.91,.40,1.89,1.32,Math.PI/2);
tierRoom(keep,12.38,9.19,10.37,3.02,1);
tiledStorey(keep,13.41,7.43,5.84,2.20);
gableFace(keep,2.32,13.70,4.77,1.78,1.38,0);
tierRoom(keep,8.43,6.54,14.38,2.70,2);
tiledStorey(keep,17.15,5.39,4.32,1.97);
tierRoom(keep,5.78,4.37,18.07,2.26,3);
box(keep,castleFrame,0,18.06,0,6.40,.21,5.12);
for(const sd of [-1,1]){
  box(keep,castleFrame,0,18.68,sd*2.50,6.44,.09,.106);
  for(let j=-5;j<=5;j++)box(keep,castleFrame,j*.615,18.41,sd*2.49,.061,.59,.068);
}
tiledStorey(keep,20.36,4.04,3.25,1.94);
for(const sd of [-1,1]){
  const crest=group(keep,sd*2.33,22.30,0);
  pipe(crest,brassTiles,[[0,-.06,0],[sd*.28,.01,0],[sd*.40,.31,0],[sd*.33,.61,0],[sd*.14,.81,0]],.098,21);
  for(let j=0;j<3;j++)rod(crest,brassTiles,[sd*(.29-.03*j),.41+.12*j,0],[sd*(.65-.11*j),.62+.14*j,0],.062,.012);
}
function parapet(g,x,z,length,yaw){
  const wall=group(g,x,0,z,yaw);
  box(wall,chalkWall,0,1.29,0,length,2.41,.40);
  box(wall,smokedBoard,0,.35,0,length+.04,.56,.44);
  box(wall,coldTile,0,2.54,0,length+.36,.16,.72);
  for(let j=1;j<Math.floor(length/1.79);j++){
    const xx=-length/2+j*1.79;
    box(wall,slatBlack,xx,1.45,.205,.18,j%3===1?.20:.31,.025);
    box(wall,slatBlack,xx,1.45,-.205,.18,j%3===1?.20:.31,.025);
  }
}
for(const z of [-13.36,13.36])parapet(summit,0,z,34.0,0);
for(const x of [-17.08,17.08])parapet(summit,x,0,26.2,Math.PI/2);
function cornerTurret(g,large){
  const f=large?1.07:.79;
  const b=group(g);b.scale.setScalar(f);
  tierRoom(b,5.78,4.59,.19,2.74,0);
  tiledStorey(b,2.98,3.79,3.03,1.28);
  tierRoom(b,3.89,3.12,3.42,2.09,1);
  tiledStorey(b,5.56,2.81,2.37,1.41);
  gableFace(b,0,5.73,1.62,1.06,.74,0);
}
for(const [x,z,size] of [[13.61,10.69,true],[-13.82,-9.26,false],[11.7,-10.8,false]])cornerTurret(group(summit,x,0,z),size);
const gateHall=group(summit,-12.74,.09,7.01);
tierRoom(gateHall,5.44,5.96,0,2.63,0);tiledStorey(gateHall,2.67,3.72,3.57,1.43);
// Weathered bedrock and low pines connect the lowest masonry course to the cloud-filled ravine.
for(let j=0;j<390;j++){
  const side=j%4,u=castleRand()*2.-1.,gap=.63+castleRand()**1.22*18.4;
  const ax=side<2?u*(20.+gap):((side===2?1:-1)*(19.4+gap));
  const az=side<2?((side===0?1:-1)*(16.0+gap)):u*(16.0+gap);
  const x=castleX+ax*Math.cos(.66)+az*Math.sin(.66),s=castleStation+ax*Math.sin(.66)-az*Math.cos(.66);
  const y=terrainH(x,s),sc=.67+castleRand()**1.23*2.20;
  if(Math.abs(x-roadX(s))<halfWidth(s)+3.4)continue;
  castleRand(); // Preserve the existing seed sequence for trees farther down the bank.
  if(j%9===0)part(layer,pineForms[j%5],forestMaterial,x,y-.28,-s,.49+sc*.19,.49+sc*.18,.50+sc*.16).rotation.y=j*.84;
}
// The western moat meets the base of a second bailey. Ripples break the tower reflection in long horizontal bands.
const outerMoatWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,
  fragmentShader:`varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
  void main(){
    vec2 p=wp.xz;float w=fb(p*vec2(.49,1.53)+vec2(tm*.11,-tm*.18));
    float b=fb(p.yx*vec2(.61,1.47)+vec2(-tm*.15,tm*.24));
    float ridge=sin(p.y*3.71+p.x*.68+tm*1.42+w*3.21);
    vec3 mirror=texture2D(refl,clamp(rr.xy/rr.w+vec2(w-.49,b-.47)*.008+vec2(.00042,.00089)*ridge,vec2(.001),vec2(.999))).rgb;
    float rim=pow(1.-max(.0,normalize(cameraPosition-wp).y),1.63);
    vec3 c=mix(vec3(.031,.120,.102)+vec3(.015,.023,.016)*b,mirror,.34+.52*rim);
    c+=vec3(.049,.054,.041)*smoothstep(.64,.80,b)*(.46+.54*ridge);
    gl_FragColor=vec4(mix(c,vec3(.36,.37,.34),.28*(1.-exp(-.000020*dot(wp-cameraPosition,wp-cameraPosition)))),1.);
  }`});
continuationMaterials.add(outerMoatWater);
flatRibbon(2589,2760,s=>roadX(s)-59,s=>roadX(s)-4.25,moatLevel,outerMoatWater);
function rampartX(s){return roadX(s)-35.4+1.44*Math.sin(s*.055);}
const waterTowerS=2656.4,waterTowerX=rampartX(waterTowerS)+2.65;
const outerTower=group(layer,waterTowerX,moatLevel+4.70,-waterTowerS,.64);
stoneBastion(outerTower,-6.32,.03,6.55,6.16,4.30,4.01,73406);
cornerTurret(outerTower,true);
for(let j=0;j<15;j++){
  const s=2619.6+j*6.1,xx=rampartX(s),q=s+6.12,ex=rampartX(q),length=Math.hypot(ex-xx,q-s);
  if(Math.abs(s+3.03-waterTowerS)<4.26)continue;
  const wall=group(layer,(xx+ex)*.50,moatLevel+2.87,-(s+q)*.50,Math.atan2(xx-ex,q-s)+Math.PI*.5);
  stoneBastion(wall,-4.21,.08,length*.54+.10,2.10,length*.52+.05,1.17,63123+j*29);
  parapet(wall,0,0,length+.18,0);
}
// The sally port has a timber lintel and a short line of shingle-roofed guard chambers.
const portS=2691.7,portX=rampartX(portS)+.90,outerPort=group(layer,portX,moatLevel+3.06,-portS,1.27);
for(let sd of [-1,1]){
  box(outerPort,slateBoulder,sd*2.04,.22,0,.67,.44,.65);
  box(outerPort,smokedBoard,sd*2.04,1.85,0,.35,3.34,.41);
  box(outerPort,castleFrame,sd*2.04,3.19,0,1.04,.22,.76);
}
box(outerPort,castleFrame,0,3.36,0,5.57,.39,.60);
tierRoom(outerPort,5.76,2.65,3.56,1.81,0);
tiledStorey(outerPort,5.39,3.72,2.10,1.17);
for(let j=0;j<10;j++){
  const z=.56+j*.49;
  box(outerPort,smokedBoard,0,-.19-j*.077,z,2.19,.24,.53);
  for(let sd of [-1,1])if(j%3===0)box(outerPort,castleFrame,sd*.91,-1.23-j*.031,z,.13,2.11,.13);
}
// Each banner is drawn on woven cloth. Keep the pole edge fixed while two travelling folds cross the hem.
function cranePennant(pale){
  const c=document.createElement('canvas');c.width=128;c.height=320;
  const ctx=c.getContext('2d');ctx.fillStyle=pale?'#e2d5ae':'#294351';ctx.fillRect(0,0,128,320);
  ctx.strokeStyle=pale?'#615040':'#e0c78d';ctx.fillStyle=ctx.strokeStyle;
  ctx.lineWidth=4;ctx.strokeRect(7,7,114,306);ctx.lineWidth=5;ctx.beginPath();ctx.arc(64,99,35,0,TAU);ctx.stroke();
  for(let i=0;i<3;i++){
    ctx.save();ctx.translate(64,99);ctx.rotate(i*TAU/3-.30);
    ctx.beginPath();ctx.moveTo(0,-23);ctx.bezierCurveTo(20,-22,22,-12,2,-2);ctx.bezierCurveTo(-4,-9,-5,-14,0,-23);ctx.fill();ctx.restore();
  }
  for(let j=0;j<4;j++)ctx.fillRect(26,155+11*j,76-j*12,j%2?2:3);
  ctx.globalAlpha=.09;
  for(let i=0;i<320;i+=3){ctx.fillStyle=i%2?'#fff':'#504b3b';ctx.fillRect(0,i,128,1);}
  const m=mat('#fff9e7',{map:canvasTex(c),side:T.DoubleSide,roughness:.91});
  m.onBeforeCompile=sh=>{
    sh.uniforms.bannerTime=castleFlagTime;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float bannerTime;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float free=uv.x*(.74+.26*(1.-uv.y));
        transformed.z+=free*(.18*sin(uv.y*8.8+uv.x*3.3-bannerTime*2.0)+.097*sin(uv.y*14.2-uv.x*4.2+bannerTime*2.8));
        transformed.y-=.064*free;
      `);
  };return m;
}
const castleFlagTime={value:0},banners=[cranePennant(false),cranePennant(true)],looseFlags=[];
function bannerPole(s,d,scale,pale){
  const x=roadX(s)+d,y=terrainH(x,s),h=3.61*scale,f=.68*scale,z=-s;
  const g=group(layer,x,y,z,.27+.33*Math.sin(s));
  rod(g,smokedBoard,[0,-.08,0],[0,h+.18,0],.075,.048);
  rod(g,smokedBoard,[-.10,h,0],[f+.095,h,0],.042,.028);
  oval(g,brassTiles,0,h+.232,0,.075,.087,.075);
  for(let j=0;j<4;j++)rod(g,ropeFibre,[0,h-.24-j*.46*scale,.015],[.12*scale,h-.24-j*.46*scale,.015],.014);
  const cloth=mesh(new T.PlaneGeometry(f,2.11*scale,9,22),banners[pale?1:0],scene);
  const angle=g.rotation.y,px=x+(.12*scale+f*.5)*Math.cos(angle),pz=z-(.12*scale+f*.5)*Math.sin(angle);
  cloth.rotation.y=angle;looseFlags.push({cloth,px,py:y+h-1.09*scale,pz,s});
}
for(const [i,s] of [2506,2519.6,2544.5,2640,2654.2,2668.1,2686.2,2708].entries()){
  bannerPole(s,(i===3?-1:1)*(halfWidth(s)+.77+.43*Math.sin(i)),i===3?.82:.93+.14*Math.sin(i),i%3===1);
}
// The trees closest to the road open in two places: a broad reveal on the crest and a lower view across the moat.
for(let j=0;j<259;j++){
  const s=2447+castleRand()*282,sd=j%3===0?-1:1,near=j<81;
  const d=sd*(near?halfWidth(s)+2.17+castleRand()*9:21+castleRand()*64),x=roadX(s)+d,y=terrainH(x,s);
  if(y<moatLevel+.21||((s>2496&&s<2702)&&sd<0&&Math.abs(d)<50)||((Math.abs(s-castleStation)<24&&Math.abs(x-castleX)<23)))continue;
  const f=.90+castleRand()*1.24,g=j%3?pineForms[j%5]:cedarForms[j%5];
  part(layer,g,forestMaterial,x,y-.07,-s,f,f*(j%3?.87:1.22),f).rotation.y=j*1.37;
}
for(const [i,s] of [2456,2466,2482,2497,2617,2689,2705,2712].entries()){
  const x=roadX(s)-(halfWidth(s)+1.78),y=terrainH(x,s),sc=.80+i%3*.17;
  part(layer,pineForms[i%5],forestMaterial,x,y-.11,-s,sc,sc,sc).rotation.y=i*1.88;
}
for(let j=0;j<25;j++){
  const s=2452+castleRand()*253,side=j%3?1:-1,d=side*(halfWidth(s)+3.18+castleRand()*17.3);
  if(side<0&&s>2500&&s<2696)continue;
  const x=roadX(s)+d;plantGardenTree(x,terrainH(x,s)-.06,s,j%4,.61+castleRand()*.52,castleRand()*TAU);
}
for(let j=0;j<520;j++){
  const s=2451+castleRand()*269,sd=j%3?-1:1,k=halfWidth(s)+.65+castleRand()**1.65*11.3;
  const x=roadX(s)+sd*k,y=terrainH(x,s),size=.20+castleRand()**1.7*1.36;
  if(y<moatLevel-.27&&s>2623)continue;
  part(layer,rocks[j%4],j%4?slateBoulder:moonMoss,x,y-.27*size,-s,1.42*size,.72*size,size).rotation.y=j*.76;
}
for(let j=0;j<2250;j++){
  const s=2447+castleRand()*288,sd=j%2?1:-1,d=sd*(halfWidth(s)+.24+castleRand()**1.4*11.3),x=roadX(s)+d,y=terrainH(x,s);
  if(y<moatLevel-.18&&s>2616)continue;
  const f=.53+castleRand()*.95;
  const reed=s>2618&&sd<0&&y<moatLevel+.78;
  part(layer,reed?reedsNoh[j%5]:tuftGeos[j%8],reed?forestMaterial:meadowMat,x,y-.02,-s,f,f,f).rotation.y=j*1.43;
}
for(let j=0;j<73;j++){
  const s=2485+j*.86,x=roadX(s)-halfWidth(s)-.25,y=terrainH(x,s),h=.33+.11*castleRand();
  if(j%11===6||j%11===7)continue;
  const block=part(layer,rocks[j%4],j%5===0?moonMoss:slateBoulder,x,y+.021,-s,.50,h,.67);
  block.rotation.y=axis(s)+.37*castleRand();
}
for(let j=0;j<30;j++){
  const s=2632+j*2.63,x=roadX(s)-halfWidth(s)-.32,y=terrainH(x,s);
  const g=group(layer,x,y,-s,axis(s));box(g,smokedBoard,0,.43,0,.155,.91,.14);
  const e=s+2.63,xx=roadX(e)-halfWidth(e)-.32,yy=terrainH(xx,e);
  if(j<29)rod(layer,stageLip,[x,y+.69,-s],[xx,yy+.69,-e],.057);
}
function updateCloudCastle(t,globalZ,s){
  castleFlagTime.value=t;
  for(const f of looseFlags){
    f.cloth.visible=Math.abs(s-f.s)<183;
    if(f.cloth.visible)f.cloth.position.set(f.px,f.py,globalZ+f.pz);
  }
}
