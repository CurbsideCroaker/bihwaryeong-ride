// The open water below the market crossing shares a mirror plane with the earlier lake.
const riverRandom=rng(958722),riverDeck=mat("#706253",{map:tex.timber,roughness:.69});
const wetBeam=mat("#493f39",{map:tex.timber,roughness:.53});
const ropeFibre=mat("#97856d",{roughness:.87}),riverStone=mat("#777372",{map:tex.wall});
const riverFireStations=[610,629,648,668,688,708];
const fireUniform={value:riverFireStations.map(()=>V(0,-500,0))};
const swiftWater=new T.ShaderMaterial({
  uniforms:{...wetShader,riverFires:fireUniform},vertexShader:wetVert,side:T.DoubleSide,
  fragmentShader:`varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform vec3 riverFires[6];uniform float tm;`+shaderNoise+`
  void main(){
    vec2 p=wp.xz;
    float broad=fb(vec2(p.x*.21+tm*.19,p.y*.53-tm*.52));
    float curl=sin(p.x*.76+p.y*.42-tm*1.66+4.*broad);
    float rip=.61*sin(p.y*3.9+p.x*1.23-tm*3.8+broad*9.)+.39*sin(p.x*2.23-p.y*3.54+tm*2.7+3.3*curl);
    float cap=fb(vec2(p.x*.83-tm*.25,p.y*2.20-tm*1.13));
    vec3 n=normalize(vec3(.040*curl+.034*(cap-.47),1.,.063*rip+.062*(broad-.50)));
    vec3 view=normalize(cameraPosition-wp),reflDir=reflect(-view,n);
    vec2 uv=rr.xy/rr.w+n.xz*(.059+.016*(1.-view.y));
    vec3 sky=texture2D(refl,uv).rgb;
    float grazing=pow(1.-max(view.y,0.),1.9);
    vec3 color=mix(vec3(.010,.034,.052)+vec3(.012,.014,.013)*broad,sky,.27+.62*grazing);
    float moon=max(dot(reflDir,normalize(vec3(-.20,.38,-.90))),0.);
    color+=vec3(.48,.61,.76)*pow(moon,370.)*(.18+.82*smoothstep(.28,.68,cap));
    for(int i=0;i<6;i++){
      vec3 delta=riverFires[i]-wp;
      float d2=dot(delta,delta),spec=max(dot(normalize(delta),reflDir),0.);
      color+=vec3(4.8,1.52,.27)*(pow(spec,38.)*.55+pow(spec,270.)*1.32)/(1.+d2*.045)*(.38+.64*cap);
      color+=vec3(.21,.061,.013)*exp(-d2*.098)*(.5+cap);
    }
    color+=vec3(.013,.022,.024)*smoothstep(.57,.74,cap)*(.5+.5*curl);
    float haze=1.-exp(-.000013*dot(cameraPosition-wp,cameraPosition-wp));
    gl_FragColor=vec4(mix(color,vec3(.094,.123,.170),haze*.53),1.);
  }`
});
continuationMaterials.add(swiftWater);
flatRibbon(571,748,s=>roadX(s)-84,s=>roadX(s)+38,waterLevel,swiftWater);
function railPoint(s,side,h,offset=0){
  return [roadX(s)+side*(halfWidth(s)-.18+offset),roadY(s)+h,-s];
}
for(let s=598;s<=662;s+=2){
  for(const side of [-1,1]){
    const a=railPoint(s,side,.82),b=railPoint(s+2,side,.82);
    rod(layer,wetBeam,a,b,.062);
    rod(layer,riverDeck,railPoint(s,side,.33),railPoint(s+2,side,.33),.034);
    rod(layer,wetBeam,railPoint(s,side,-.28),railPoint(s+2,side,-.28),.21);
    if((s-598)%4===0){
      const g=group(layer,a[0],roadY(s),-s,axis(s));
      box(g,wetBeam,0,.43,0,.13,1.08,.16);
      oval(g,bronze,0,1.00,0,.09,.10,.09);
      if((s-598)%12===0){
        rod(g,wetBeam,[0,-6.4,0],[0,.12,0],.25,.19);
        rod(g,riverDeck,[0,-2.31,0],[0,-.29,-2.04],.12);
      }
    }
  }
}
const littleBridge=group(layer,roadX(679),0,-679);
function archRoute(u,side=0,h=0){
  const x=-3.4-60*u,z=5.2-13*u+side*1.58;
  const y=mix(roadY(674)-.10,-.15,u)+4.22*Math.pow(Math.max(0,Math.sin(Math.PI*u)),1.27);
  return [x,y+h,z];
}
for(let k=0;k<44;k++){
  let u=k/44,v=(k+1)/44,mid=(u+v)/2,a=archRoute(u),b=archRoute(v),m=archRoute(mid);
  const floor=box(littleBridge,riverDeck,...m,1.54,.163,3.44);
  floor.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI;
  floor.rotation.y=-.20;
  for(const side of [-1,1]){
    rod(littleBridge,wetBeam,archRoute(u,side,-.21),archRoute(v,side,-.21),.24);
    for(const h of [.42,1.10])rod(littleBridge,h>.5?vermilion:wetBeam,archRoute(u,side,h),archRoute(v,side,h),h>.5?.078:.054);
    if(k%2===0){
      rod(littleBridge,wetBeam,archRoute(u,side,-.11),archRoute(u,side,1.21),.10);
      const at=archRoute(u,side,1.23);oval(littleBridge,bronze,...at,.123,.145,.123);
    }
    if(k%11===0){
      const at=archRoute(u,side,-.34);
      rod(littleBridge,wetBeam,[at[0],-6.55,at[2]],at,.30,.25);
      rod(littleBridge,wetBeam,[at[0],at[1]-2.3,at[2]],archRoute(v+.05,side,-.36),.14);
      if(side===1&&k>0){
        const top=archRoute(u,side,2.13);
        rod(littleBridge,blackwood,archRoute(u,side,1.13),top,.06);
        lantern(littleBridge,top[0],top[1]+.32,top[2],.79);
        glowPoints.push([roadX(679)+top[0],top[1]+.30,-679+top[2],.7]);
      }
    }
  }
}
for(let k=0;k<11;k++){
  const s=598+k*11.4,x=roadX(s)-68-4*Math.sin(s*.054),y=terrainH(x,s);
  const g=group(layer,x,y,-s,Math.PI*.53+.13*Math.sin(k*1.3));
  const wide=2.8+riverRandom()*1.3;
  box(g,riverStone,0,.43,0,wide*2+.3,.86,5.5);
  box(g,boards,0,2.17,0,wide*2,2.77,4.86);
  roof(g,0,3.64,0,wide+1.0,3.48,1.72);
  for(let n=-1;n<=1;n++)panels(g,n*wide*.61,2.06,2.445,wide*.52,1.80,k+n+2);
  if(k%2===0)lantern(g,-wide*.77,3.01,2.72,.85);
}
const teaLanding=group(layer,roadX(699)-7.4,waterLevel,-699,-.08);
for(let k=0;k<25;k++){
  box(teaLanding,riverDeck,-k*.37,.49,0,.35,.15,2.47);
  if(k%7===1)for(let side of [-1,1]){
    rod(teaLanding,wetBeam,[-k*.37,-1.1,side*1.16],[-k*.37,1.02,side*1.16],.103);
    for(let j=0;j<3;j++)oval(teaLanding,ropeFibre,-k*.37,.83+j*.05,side*1.16,.125,.036,.125);
  }
}
for(const [i,s] of [581,592,669,687,717,728].entries()){
  const x=roadX(s)-(i%2?5.1:6.2);
  const o=part(layer,willowG[i%3],forestMaterial,x,terrainH(x,s),-s,.91,1.05,.93);o.rotation.y=i*.91;
}
const grassRand=rng(23287);
for(let i=0;i<420;i++){
  const s=573+grassRand()*163,sg=grassRand()>.49?1:-1,
    d=halfWidth(s)+.42+grassRand()*7.5,x=roadX(s)+sg*d,y=terrainH(x,s);
  if(y<waterLevel+.08 || (s>596&&s<665))continue;
  const size=.45+.68*grassRand();
  part(layer,ears[i%3],forestMaterial,x,y,-s,size,size,size).rotation.y=grassRand()*TAU;
}
const fishingBoats=[];
const hullBody=mat("#513b30",{map:tex.timber,side:T.DoubleSide,roughness:.55});
const gunnel=mat("#a37a50",{roughness:.73}),oilskin=mat("#414d52",{roughness:.83});
const skinTone=mat("#b08662",{roughness:.82});
const coal=mat("#ac4329",{emissive:"#ff651c",emissiveIntensity:1.58});
const flameClock={value:0};
const fireSurface=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:flameClock},
   vertexShader:`varying float level;varying float across;uniform float time;void main(){level=uv.y;across=uv.x;
     vec3 p=position;float seed=modelMatrix[3].x*.7;
     p.x+=level*level*(.16*sin(time*5.2+level*4.+seed)+.21*level);
     p.z+=level*level*(.115*cos(time*6.1+seed+level*5.8));
     p.y*=.93+.11*sin(time*6.6+seed+level);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying float level;varying float across;uniform float time;void main(){
     float t=level+.105*sin(across*21.+time*6.+level*11.)*level;
     vec3 fire=mix(vec3(5.1,2.6,.48),vec3(2.9,.54,.053),smoothstep(.05,.6,t));
     fire=mix(fire,vec3(1.5,.115,.014),smoothstep(.55,1.,t));
     gl_FragColor=vec4(fire, .86*(1.-smoothstep(.69,1.,t)));}`
});
const cfP=[],cfUV=[],cfI=[];
for(let j=0;j<=18;j++)for(let n=0;n<=24;n++){
  let v=j/18,a=n*TAU/24,r=(.026+.22*Math.sin(Math.PI*Math.pow(v,.76))**.71)*(1-.34*v);
  cfP.push(r*Math.cos(a),v*1.12,r*Math.sin(a));cfUV.push(n/24,v);
  if(j&&n){const k=j*25+n;cfI.push(k-26,k-25,k,k-26,k,k-1);}
}
const flameShape=geometry(cfP,null,cfI,cfUV);
function rower(g,z,height,standing){
 const crew=group(g,0,.24,z);crew.scale.setScalar(height);
 const hip=standing?.77:.45,shoulder=hip+.48;
 for(const sign of [-1,1]){
   rod(crew,oilskin,[sign*.12,hip,0],[sign*.17,hip*.57,-.14],.09,.073);
   rod(crew,oilskin,[sign*.17,hip*.57,-.14],[sign*.20,.07,.06],.074,.052);
 }
 oval(crew,oilskin,0,hip+.21,-.028,.217,.33,.149);
 oval(crew,skinTone,0,shoulder+.146,-.073,.123,.159,.119);
 const hat=mesh(new T.ConeGeometry(.314,.156,26),straw,crew);hat.position.set(0,shoulder+.29,-.071);hat.rotation.z=-.06;
 for(const sg of [-1,1]){
   rod(crew,oilskin,[sg*.17,shoulder-.035,-.013],[sg*.24,shoulder-.161,-.17],.073,.056);
   rod(crew,oilskin,[sg*.24,shoulder-.161,-.17],[sg*.24+.15,shoulder-.20,-.31],.053,.041);
   oval(crew,skinTone,sg*.24+.15,shoulder-.20,-.31,.047,.048,.051);
 }
 return crew;
}
function makeBoat(idx,s,off,scale){
 const boat=group(scene),body=group(boat),p=[],ix=[];
 const woodPts=[[],[]];
 for(let j=0;j<=30;j++){
   const u=j/30,z=(u-.5)*6.45,w=.050+.82*Math.sin(Math.PI*u)**.74,tip=.48*Math.abs(u*2-1)**2.65;
   p.push(-w,.51+tip,z,-w*.88,.23+tip*.73,z,0,-.12+tip*.49,z,w*.88,.23+tip*.73,z,w,.51+tip,z);
   for(const [i,side] of [-1,1].entries())woodPts[i].push([side*w,.53+tip,z]);
   if(j)for(let k=0;k<4;k++){let n=j*5+k;ix.push(n-5,n,n+1,n-5,n+1,n-4);}
 }
 mesh(geometry(p,null,ix),hullBody,body);
 for(const line of woodPts)pipe(body,gunnel,line,.038,36);
 for(let k=-2;k<=2;k++){box(body,wetBeam,0,.246,k*.83,1.08,.09,.25);}
 rod(body,wetBeam,[0,.42,-2.23],[.20,2.48,-3.18],.065,.041);
 rod(body,ropeFibre,[.20,2.47,-3.18],[.20,1.72,-3.18],.014);
 for(let k=0;k<10;k++){
   const a=k*TAU/10;
   rod(body,gunmetal,[.20+.32*Math.cos(a),1.57,-3.18+.32*Math.sin(a)],[.2+.19*Math.cos(a+.23),1.13,-3.18+.19*Math.sin(a+.23)],.018);
 }
 for(let k=0;k<3;k++){
   const ring=mesh(new T.TorusGeometry(.20+.057*k,.016,6,28),gunmetal,body);
   ring.position.set(.20,1.16+k*.19,-3.18);ring.rotation.x=Math.PI/2;
 }
 for(let k=0;k<8;k++){let a=TAU*k/8;oval(body,coal,.20+.13*Math.cos(a),1.38,-3.18+.13*Math.sin(a),.11,.094,.085);}
 rower(body,.41,1.06,true);rower(body,-1.21,.94,false);
 batch(body);
 for(let j=0;j<4;j++){
   const o=mesh(flameShape,fireSurface,boat),a=j*2.4;
   o.position.set(.20+.12*Math.cos(a),1.37,-3.18+.12*Math.sin(a));
   o.scale.set(.72+j*.11,.52+j*.15,.76+j*.09);
 }
 const oar=group(boat,.37,1.19,.19);
 rod(oar,gunnel,[-.25,.32,-.20],[1.73,-1.25,.15],.038,.048);
 const paddle=oval(oar,riverDeck,1.80,-1.29,.19,.115,.28,.053);paddle.rotation.z=-.88;batch(oar);
 boat.scale.setScalar(scale);boat.visible=false;
 fishingBoats.push({boat,oar,s,off,idx,scale,flame:V(.20,1.73,-3.18)});
}
riverFireStations.forEach((s,i)=>makeBoat(i,s,[-12.9,-25,-15.2,-35,-11.5,-17.5][i],[1.12,1.03,1.22,1.10,1.12,1.22][i]));
const smokeCanvas=document.createElement("canvas");smokeCanvas.width=smokeCanvas.height=96;
const scx=smokeCanvas.getContext("2d"),srng=rng(61994);
for(let i=0;i<51;i++){
 const a=srng()*TAU,r=srng()*24,x=48+r*Math.cos(a),y=48+r*Math.sin(a),rad=8+srng()*13;
 const gg=scx.createRadialGradient(x,y,0,x,y,rad);gg.addColorStop(0,"rgba(190,196,204,.10)");gg.addColorStop(1,"rgba(190,196,204,0)");
 scx.fillStyle=gg;scx.fillRect(x-rad,y-rad,rad*2,rad*2);
}
const ashMaterial=new T.SpriteMaterial({map:canvasTex(smokeCanvas),color:0x9595a6,transparent:true,opacity:.36,depthWrite:false});
for(const boat of fishingBoats){
 boat.ash=Array.from({length:9},()=>{const sp=new T.Sprite(ashMaterial);boat.boat.add(sp);return sp;});
 for(const sd of [-1,1]){
   const line=pipe(boat.boat,mat("#64716b",{transparent:true,opacity:.32,depthWrite:false}),[[sd*.64,.016,-1.33],[sd*.95,.025,.15],[sd*1.22,.03,2.10],[sd*1.53,.008,3.59]],.022,22);
   line.castShadow=false;
 }
}
// Terrace steps, retaining stones and wooded slopes connect the houses to the waterline.
const orchard=rng(803119);
for(let grove=0;grove<34;grove++){
  const s0=580+orchard()*156,far=grove%4!==0;
  const offset=far?-(73+orchard()*24):27+orchard()*22;
  for(let j=0;j<5;j++){
    const s=s0+(orchard()-.5)*16,d=offset+(orchard()-.5)*11,
      x=roadX(s)+d,y=terrainH(x,s),f=.70+orchard()*.81;
    if(y<waterLevel+.7)continue;
    const form=(j+grove)%5<2?crowns[(j+grove)%4]:cedarForms[(grove+j)%5];
    part(layer,form,forestMaterial,x,y-.08,-s,f,f*(.95+orchard()*.2),f).rotation.y=orchard()*TAU;
  }
}
for(let i=0;i<290;i++){
  const s=588+orchard()*144,k=58+6.5*Math.sin(s*.048)+(orchard()-.52)*9,x=roadX(s)-k,y=terrainH(x,s);
  if(y<waterLevel-1.1 || y>waterLevel+2.2)continue;
  const f=.43+orchard()*.89;
  const r=part(layer,rocks[i%4],rockM[i%3],x,y-.19,-s,f*1.45,f*.68,f);r.rotation.y=orchard()*TAU;
}
for(let i=0;i<11;i++){
  const s=598+i*11.4,x=roadX(s)-68-4*Math.sin(s*.054),
    deck=group(layer,x+4.6,terrainH(x,s)+.68,-s,Math.PI*.5);
  box(deck,wetBeam,0,-.10,0,6.55,.19,3.5);
  for(let side of [-1,1]){
    for(let z of [-1.4,1.4])rod(deck,blackwood,[side*2.88,-4,z],[side*2.88,.72,z],.096);
    rod(deck,gunnel,[side*2.88,.70,-1.4],[side*2.88,.70,1.4],.045);
  }
  for(let n=0;n<9;n++)box(deck,riverStone,.98,-.10-n*.196,1.92+n*.32,2.10,.22,.39);
  if(i%3===1){
    for(let n of [-1,1])for(let sg of [-1,1])rod(deck,wetBeam,[n*2.15,0,sg*1.12],[n*2.15,2.42,sg*1.12],.11);
    roof(deck,0,2.46,0,2.82,1.83,.77);lantern(deck,1.62,2.06,.99,.59);
  }
}
const reedBank=rng(7750);
for(let i=0;i<220;i++){
  const s=579+reedBank()*156,edge=58+6.5*Math.sin(s*.048),d=edge+(reedBank()-.47)*7.4,
    x=roadX(s)-d,y=terrainH(x,s);
  if(y<waterLevel-.38||y>waterLevel+1.2)continue;
  const f=.65+.64*reedBank();part(layer,ears[i%3],forestMaterial,x,y,-s,f,f,f).rotation.y=reedBank()*TAU;
}
const sparkP=[],sparkAge=[];
for(let i=0;i<18;i++){sparkP.push(riverRandom()-.5,riverRandom(),riverRandom()-.5);sparkAge.push(riverRandom());}
const sparkGeo=new T.BufferGeometry();
sparkGeo.setAttribute("position",new T.Float32BufferAttribute(sparkP,3));
sparkGeo.setAttribute("ageOffset",new T.Float32BufferAttribute(sparkAge,1));
const sparkMat=new T.ShaderMaterial({uniforms:{time:flameClock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float time;attribute float ageOffset;varying float fade;void main(){
    float phase=fract(ageOffset+time*(.49+.27*position.y));vec3 p=vec3(.20,1.73,-3.18);
    p+=vec3(position.x*.30+phase*phase*(.66+.14*sin(phase*8.+time)),1.96*phase,position.z*(.28+.69*phase));
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((14.+19.*position.y)/max(1.,-mv.z),1.,4.);
    fade=sin(phase*3.1416)*(.70+.3*sin(phase*19.));}`,
 fragmentShader:`varying float fade;void main(){float q=1.-smoothstep(.04,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(2.9,.76,.13,q*fade);}`
});
for(const b of fishingBoats){const embers=new T.Points(sparkGeo,sparkMat);embers.frustumCulled=false;b.boat.add(embers);}

function updateFireRiver(t,globalZ,station){
 flameClock.value=t;
 for(const b of fishingBoats){
   let d=b.s-station;
   if(d> L/2)d-=L;
   if(d< -L/2)d+=L;
   b.boat.visible=Math.abs(d)<155;
   if(!b.boat.visible){fireUniform.value[b.idx].set(0,-500,0);continue;}
   const phase=t*.46+b.idx*1.64;
   const along=b.s+2.60*Math.sin(t*.118+b.idx*.82);
   const z=globalZ-station-d-(along-b.s);
   b.boat.position.set(roadX(along)+b.off+1.05*Math.sin(t*.21+b.idx),waterLevel+.03+.065*Math.sin(phase*2.85),z);
   b.boat.rotation.set(.024*Math.cos(phase*2.1),-.66+.28*b.idx+.11*Math.sin(phase*.72),.044*Math.sin(phase*2.23));
   b.oar.rotation.set(.16*Math.sin(phase*5.64),.26*Math.sin(phase*5.64+.52),.13*Math.cos(phase*5.64));
   for(let j=0;j<b.ash.length;j++){
     const v=wrap(t*.31+j/9+b.idx*.34,1),sp=b.ash[j],size=.12+.89*Math.sin(v*Math.PI)**.65;
     sp.position.set(.2+v*.96+.13*Math.sin(phase*2.3+j)*v,2.03+2.25*v,-3.18+.38*v+.23*v*Math.cos(phase+j));
     sp.scale.set(size*1.02,size*1.24,1);
   }
   b.boat.updateMatrixWorld(true);
   fireUniform.value[b.idx].copy(b.flame).applyMatrix4(b.boat.matrixWorld);
 }
}
