// The creek opens into a sheltered lagoon. The front and right of the stage are open to the shore.
const nohWaterY=-5.96,stageStation=2161.5,stageX=roadX(stageStation)-18.4;
const stageFloor=-2.66,stageAngle=.98,stageRandom=rng(513728);
const nohWater=new T.ShaderMaterial({uniforms:wetShader,vertexShader:wetVert,side:T.DoubleSide,
  fragmentShader:`varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
  void main(){
    vec2 p=wp.xz;float w=fb(p*vec2(.45,1.77)+vec2(tm*.11,-tm*.27));
    float n=fb(p.yx*vec2(.84,1.63)+vec2(tm*.20,tm*.14));
    float train=sin(p.x*1.1+p.y*4.4+tm*1.7+w*4.6);
    vec2 uv=rr.xy/rr.w+vec2(w-.48,n-.47)*.006+train*vec2(.00027,.00073);
    vec3 reflection=texture2D(refl,clamp(uv,vec2(.002),vec2(.998))).rgb;
    float edge=pow(1.-max(0.,normalize(cameraPosition-wp).y),1.66);
    vec3 c=mix(vec3(.023,.069,.091)+vec3(.011,.013,.018)*w,reflection,.43+.48*edge);
    c+=vec3(.032,.043,.057)*smoothstep(.63,.80,n)*(.7+.3*train);
    gl_FragColor=vec4(mix(c,vec3(.185,.208,.244),.30*(1.-exp(-.000022*dot(cameraPosition-wp,cameraPosition-wp)))),1.);
  }`});
continuationMaterials.add(nohWater);
flatRibbon(2054,2311,s=>roadX(s)-105,s=>roadX(s)-4.65,nohWaterY,nohWater);
const stageWood=mat('#b28e65',{map:tex.timber,roughness:.62});
const agedHinoki=mat('#a38667',{roughness:.74,map:tex.timber});
const polishedCypress=mat('#d6b391',{map:tex.timber,roughness:.53,emissive:'#96653a',emissiveIntensity:.10});
const stageLip=mat('#694735',{roughness:.65,map:tex.timber});
const reedGlow=mat('#ffdc9d',{emissive:'#ffad52',emissiveIntensity:1.42,roughness:.67});
const stageGold=mat('#deab58',{metalness:.38,roughness:.52,emissive:'#8e5b22',emissiveIntensity:.14});
const waterTimber=mat('#554a41',{map:tex.timber,roughness:.55});
const mainStage=group(layer,stageX,stageFloor,-stageStation,stageAngle);
// A pine painted on vertical wood panels is visible between the two front pillars.
function paintedPine(){
  const cn=document.createElement('canvas');cn.width=1024;cn.height=576;
  const ctx=cn.getContext('2d'),r=rng(17153);
  const color=ctx.createLinearGradient(0,0,0,576);color.addColorStop(0,'#a77e51');color.addColorStop(.6,'#e1ba7f');color.addColorStop(1,'#c09d69');
  ctx.fillStyle=color;ctx.fillRect(0,0,1024,576);
  for(let i=0;i<4600;i++){
    const x=r()*1024,y=r()*576;
    ctx.strokeStyle=r()>.4?'rgba(76,48,28,.094)':'rgba(255,235,185,.16)';ctx.lineWidth=.35+r()*1.2;
    ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-1,y+14,x+2.5,y+41,x,y+22+r()*103);ctx.stroke();
  }
  for(let i=1;i<13;i++){ctx.fillStyle='rgba(46,35,27,.38)';ctx.fillRect(i*1024/13,0,1.3,576);}
  function limb(ax,ay,cx,cy,dx,dy,bx,by,width){
    ctx.beginPath();ctx.moveTo(ax,ay);ctx.bezierCurveTo(cx,cy,dx,dy,bx,by);
    ctx.strokeStyle='#474435';ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
    ctx.translate(-1.9,-2.8);ctx.lineWidth=width*.60;ctx.strokeStyle='#79684e';ctx.stroke();ctx.translate(1.9,2.8);
  }
  limb(613,589,520,487,748,411,560,356,53);limb(560,356,421,296,635,234,551,128,28);
  limb(588,376,439,350,396,426,176,314,29);limb(526,325,636,273,818,358,904,249,20);
  limb(556,246,451,217,339,289,260,185,15);limb(560,177,620,113,751,158,816,88,14);
  const buds=[[183,311,115],[257,334,83],[380,359,107],[446,324,80],[258,185,107],[365,231,82],[495,214,64],[529,132,87],[615,122,77],[719,125,80],[804,87,95],[727,289,83],[838,278,80],[908,235,87]];
  for(const [x,y,w] of buds){
    for(let i=0;i<165;i++){
      const a=r()*TAU,rho=Math.sqrt(r());const px=x+Math.cos(a)*rho*w,py=y+Math.sin(a)*rho*w*.30;
      ctx.strokeStyle=['#3d5142','#4f6149','#647154','#78815c','#4d5946'][i%5];ctx.lineWidth=1+r()*2.0;
      for(let k=0;k<5;k++){
        const angle=-2.84+k*.62+(r()-.5)*.24,len=5+r()*9;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+len*Math.cos(angle),py+len*Math.sin(angle));ctx.stroke();
      }
    }
  }
  const tex=canvasTex(cn);
  return mat('#ffedd1',{map:tex,emissiveMap:tex,emissive:'#cba773',emissiveIntensity:.58,roughness:.90});
}
box(mainStage,stageLip,0,-.29,0,9.28,.48,8.87);
for(let j=0;j<37;j++){
  const x=(j-18)*.245;
  box(mainStage,polishedCypress,x,-.025,0,.238,.12,8.83);
}
for(let x of [-4.04,0,4.04])for(let z of [-3.80,0,3.8]){
  box(mainStage,waterTimber,x,-2.9,z,.41,5.8,.41);
  box(mainStage,stageLip,x,-.58,z,.68,.41,.68);
}
for(let z of [-3.82,3.82])for(let x of [-2.01,2.01]){
  rod(mainStage,agedHinoki,[x-1.98,-2.89,z],[x+1.98,-.61,z],.123);
}
for(let x of [-3.88,3.88])for(let z of [-3.59,3.59]){
  rod(mainStage,stageWood,[x,.03,z],[x,4.24,z],.164,.145);
  for(let k=0;k<3;k++)box(mainStage,agedHinoki,x,3.93+k*.113,z,.43+k*.21,.102,.48+k*.19);
}
for(const z of [-3.59,3.59])box(mainStage,stageWood,0,4.12,z,8.88,.31,.29);
for(const x of [-3.88,3.88])box(mainStage,stageWood,x,4.11,0,.29,.31,8.16);
for(let j=-8;j<=8;j++)box(mainStage,agedHinoki,j*.54,4.27,0,.091,.15,9.58);
roof(mainStage,0,4.41,0,5.83,5.47,2.40,true);
box(mainStage,stageLip,0,1.93,-3.59,8.02,3.84,.19);
part(mainStage,plane,paintedPine(),0,1.96,-3.471,7.61,3.58,1);
box(mainStage,stageWood,0,3.96,-3.43,7.91,.18,.22);
for(let k=0;k<4;k++)box(mainStage,stageWood,.81,-.13-k*.215,4.55+k*.35,2.46,.24,.42);
for(const x of [-3.85,3.85]){
  lantern(mainStage,x,3.29,3.66,.60);
  box(mainStage,reedGlow,x,3.92,3.55,.72,.097,.12);
}
// A covered approach and the five curtain panels lead from the bank to stage left.
const walk=group(mainStage,-4.24,-.04,-1.80,-.32);
const wovenPanels=['#77759a','#cf9b64','#d6ccac','#788e77','#a75850'].map(c=>mat(c,{roughness:.88,side:T.DoubleSide}));
for(let j=0;j<5;j++){
  const x=-1.29-j*2.63;
  box(walk,agedHinoki,x,0,0,2.66,.22,2.49);
  box(walk,stageWood,x,3.28,0,2.73,.14,2.74);
  for(const sd of [-1,1]){
    box(walk,waterTimber,x-.93,-1.99,sd*.96,.23,4.00,.24);
    box(walk,stageWood,x-.93,1.62,sd*.99,.156,3.23,.155);
    box(walk,stageWood,x,1.01,sd*1.13,2.69,.105,.115);
  }
}
roof(walk,-6.63,3.34,0,7.30,1.69,.75);
for(let j=0;j<5;j++)box(walk,wovenPanels[j],-12.55,1.83,-.88+j*.44,.095,2.50-.10*Math.cos(j),.445);
// The bridge lands on a low silt island. Its dressing room and wind-shaped pine sit above high water.
const dressing=group(walk,-15.55,-.12,-.05);
{
  const p=[],cols=[],ix=[];
  for(let row=0;row<7;row++)for(let j=0;j<=48;j++){
    const a=j/48*TAU,u=row/6,edge=1+.074*Math.sin(3*a)+.096*Math.cos(5*a+.74);
    p.push(Math.cos(a)*8.3*u*edge,-.59-.37*u-3.6*smooth(.54,1,u),Math.sin(a)*5.55*u*edge);
    const c=new T.Color(row<5?'#768661':'#736d5c').multiplyScalar(.78+.31*noise(j*.34,row*.54));
    cols.push(c.r,c.g,c.b);const k=row*49+j;if(row&&j)ix.push(k-50,k,k-1,k-50,k-49,k);
  }
  mesh(geometry(p,cols,ix),forestMaterial,dressing);
}
box(dressing,stageLip,0,-.26,0,5.92,.48,4.90);
box(dressing,stageWood,0,1.22,0,5.39,2.60,4.23);
for(let j=-2;j<=2;j++){
  panels(dressing,j*.96,1.42,2.129,.79,1.50,j+3);
  box(dressing,agedHinoki,j*.95,1.44,2.23,.08,1.64,.07);
}
roof(dressing,0,2.74,0,3.57,2.96,1.02);
for(const [j,x,z,sc] of [[0,-4.57,-.62,1.05],[1,2.49,-3.27,.67]]){
  part(dressing,pineForms[j],forestMaterial,x,-.92,z,sc,sc,sc).rotation.y=j+.5;
}
for(let j=0;j<39;j++){
  const a=j/39*TAU;
  part(dressing,rocks[j%4],mossStone,6.74*Math.cos(a),-2.70+.24*Math.sin(3*a),4.69*Math.sin(a),1.01,.61,.83).rotation.y=a;
}
const lanternFront=mat('#f4c98a',{emissive:'#f6a549',emissiveIntensity:.85});
function shoreLamp(parent,x,y,z,scale){
  const g=group(parent,x,y,z);g.scale.setScalar(scale);
  box(g,waterTimber,0,.38,0,.15,.78,.15);
  box(g,stageLip,0,.78,0,.53,.093,.53);
  box(g,lanternFront,0,1.12,0,.385,.63,.385);
  for(const sx of [-1,1])for(const sz of [-1,1])box(g,waterTimber,sx*.202,1.13,sz*.202,.034,.68,.034);
  for(let k=0;k<2;k++)box(g,stageLip,0,.96+k*.29,0,.437,.026,.437);
  box(g,stageLip,0,1.50,0,.56,.11,.56);
}
for(let j=0;j<5;j++)shoreLamp(walk,-1.44-j*2.63,.08,1.16,.63);
// The actor's brocade is folded in three dimensions. Thin radial ribs open into a tilted gold fan.
const actorWorld=group(scene),performer=group(actorWorld),sleevePivot=group(performer,-.33,1.44,.025);
const costumeDark=mat('#40414d',{roughness:.83});
const ivoryMask=mat('#e9d9b8',{emissive:'#ccb89b',emissiveIntensity:.28,roughness:.65});
const silkRed=mat('#ac493c',{roughness:.71,side:T.DoubleSide,emissive:'#783725',emissiveIntensity:.30});
const silkOchre=mat('#dbb668',{roughness:.61,side:T.DoubleSide,emissive:'#a27e3d',emissiveIntensity:.28});
function nohGarment(parent,rings,material){
  const pts=[],ix=[],N=32;
  for(let j=0;j<rings.length;j++)for(let i=0;i<=N;i++){
    const a=i/N*TAU,[y,rx,rz]=rings[j],pleat=1+.077*Math.sin(a*12);
    pts.push(rx*Math.cos(a)*pleat,y,rz*Math.sin(a)*pleat);
    if(i&&j){const k=j*(N+1)+i;ix.push(k-N-2,k-1,k,k-N-2,k,k-N-1);}
  }
  return mesh(geometry(pts,null,ix),material,parent);
}
nohGarment(performer,[[.025,.51,.29],[.29,.46,.27],[.83,.31,.21],[1.13,.27,.21]],silkOchre);
nohGarment(performer,[[.68,.47,.24],[.93,.40,.22],[1.3,.31,.22],[1.48,.43,.18],[1.60,.18,.14]],silkRed);
for(let k=0;k<9;k++){
  const a=.18+k*.35;
  for(let row=0;row<2;row++)oval(performer,stageGold,.34*Math.cos(a),.91+.30*row,.225*Math.sin(a),.043,.022,.021);
}
for(let j=0;j<6;j++){
  const y=.74+j*.105,rx=.42-.019*j;
  for(let k=0;k<18;k++){
    const a=k/18*TAU;
    if((j+k)%3===0)continue;
    const stitch=oval(performer,stageGold,rx*Math.cos(a),y,.239*Math.sin(a),.020,.032,.013);
    stitch.rotation.z=.65*(k%2?1:-1);
  }
}
const neckBand=group(performer,0,1.44,.165);
for(let sign of [-1,1])box(neckBand,silkOchre,sign*.079,.008,.008,.040,.26,.042).rotation.z=sign*-.61;
rod(performer,ivoryMask,[0,1.53,0],[0,1.69,0],.094);
oval(performer,costumeDark,0,1.87,-.01,.205,.30,.18);
oval(performer,ivoryMask,0,1.84,.103,.155,.205,.107);
oval(performer,ivoryMask,0,1.83,.196,.034,.06,.031);
for(const sign of [-1,1])oval(performer,costumeDark,sign*.063,1.88,.191,.033,.006,.008);
oval(performer,silkRed,0,1.765,.195,.038,.008,.007);
for(let k=0;k<3;k++)oval(performer,stageGold,-.08+.08*k,2.063,-.012,.047,.042,.038);
function sleevePanel(g,sgn){
  const end=sgn*.50;
  rod(g,silkRed,[0,0,0],[end,.06,.06],.18,.12);
  const shape=new T.Shape();shape.moveTo(0,.06);shape.lineTo(end,.132);shape.lineTo(end*1.1,-.41);shape.quadraticCurveTo(end*.52,-.53,.015,-.27);shape.closePath();
  const o=mesh(new T.ExtrudeGeometry(shape,{depth:.115,bevelEnabled:false}),silkRed,g);o.position.z=.012;
  rod(g,stageGold,[.02,-.24,.135],[end,-.40,.135],.013);
}
sleevePanel(sleevePivot,-1);sleevePanel(group(performer,.30,1.40,0),1);
const goldFan=group(sleevePivot,-.52,.075,.15);
{
  const p=[0,0,0],cols=[.60,.36,.09],ix=[];
  for(let i=0;i<=20;i++){
    const a=-1.04+i*.101,r=.50,z=i%2*.044,c=new T.Color(i%2?'#ebc779':'#d48c4b');
    p.push(r*Math.sin(a),r*Math.cos(a),z);cols.push(c.r,c.g,c.b);
    if(i)ix.push(0,i,i+1);
    if(i%2===0)rod(goldFan,stageGold,[0,0,.027],[r*Math.sin(a),r*Math.cos(a),z+.027],.008);
  }
  mesh(geometry(p,cols,ix),mat('#fff5cf',{vertexColors:true,side:T.DoubleSide,emissive:'#c28d3c',emissiveIntensity:.35}),goldFan);
}
// Willow shoots, split reed plumes and a low stone quay change the distance of the nearest silhouettes.
function bankWillow(seed){
  const r=rng(seed),plant=plantBuilder();
  const t=[V(0,0,0),V(.35,1.36,-.1),V(.57,2.73,.20),V(.19,4.09,.24),V(.54,5.49,.19)];
  for(let i=1;i<t.length;i++)plant.stick(t[i-1],t[i],.38-i*.058,.32-i*.058,'#615948',8);
  for(let i=0;i<19;i++){
    const a=i*2.4+r()*.58,root=t[1+i%4],len=.99+1.77*r();
    const high=root.clone().add(V(Math.cos(a)*len*.72,.75+r()*.80,Math.sin(a)*len*.72));
    const tip=high.clone().add(V(Math.cos(a+.27)*len*.56,-.10-r()*.58,Math.sin(a+.27)*len*.56));
    plant.stick(root,high,.136,.065,'#635847',6);plant.stick(high,tip,.068,.025,'#71634d',5);
    for(let j=0;j<13;j++){
      const pt=high.clone().lerp(tip,r()),angle=a+(r()-.5)*1.35;
      let prev=pt;const h=1.12+1.62*r(),drift=.22+.52*r();
      for(let k=1;k<=5;k++){
        const u=k/5;
        const q=pt.clone().add(V(Math.cos(angle)*drift*u+.087*Math.sin(k*.84),-h*u,Math.sin(angle)*drift*u));
        plant.stick(prev,q,.011*(1.2-.72*u),.009*(1.2-.72*u),'#77765a',3);
        for(let sign of [-1,1]){
          const o=prev.clone().lerp(q,.31+.34*r()),az=angle+sign*.77;
          plant.blade(o,V(.19*Math.cos(az),-.22-r()*.19,.19*Math.sin(az)),.041+r()*.017,['#65745a','#798868','#89966c','#687d61'][(i+j+k)%4],.52);
        }
        prev=q;
      }
    }
  }
  return plant.finish();
}
const willows=[1897,8632,2793,4587].map(bankWillow);
for(let j=0;j<70;j++){
  const s=2044+stageRandom()*235,near=j<24,sd=near?1:(j%3===0?1:-1);
  const d=sd*(near?6.50+7.*stageRandom():sd<0?66+stageRandom()*11:18+stageRandom()*21);
  const x=roadX(s)+d,y=terrainH(x,s),size=.86+.58*stageRandom();
  if(y<nohWaterY-.21)continue;
  part(layer,willows[j%4],forestMaterial,x,y-.1,-s,size,size,size).rotation.y=stageRandom()*TAU;
}
for(const [i,s] of [2056,2069,2081,2098,2120,2201,2249,2265].entries()){
  const x=roadX(s)-halfWidth(s)-1.32,y=terrainH(x,s),sc=1.04+(i%3)*.09;
  part(layer,willows[i%4],forestMaterial,x,y-.06,-s,sc,sc,sc).rotation.y=i*2.51;
}
function plumeCluster(seed){
  const r=rng(seed),g=plantBuilder();
  for(let j=0;j<21;j++){
    const a=r()*TAU,root=V((r()-.5)*.62,0,(r()-.5)*.64),h=.61+r()*.97;
    const mid=root.clone().add(V(.11*Math.cos(a),h*.64,.11*Math.sin(a)));
    const tip=root.clone().add(V(.40*Math.cos(a),h,.40*Math.sin(a)));
    g.stick(root,mid,.012,.008,'#899170',4);g.stick(mid,tip,.009,.004,'#b6aa81',3);
    for(let k=0;k<3;k++){
      const az=a+(k-1)*1.02,o=root.clone().lerp(mid,.24+k*.18);
      g.blade(o,V(.49*Math.cos(az),.11+r()*.28,.49*Math.sin(az)),.028,'#78865f',.31);
    }
    if(j%3)continue;
    for(let k=0;k<18;k++){
      const u=k/18,aa=k*2.4+a,o=tip.clone().add(V(u*.17*Math.cos(a),.28*u,u*.17*Math.sin(a)));
      g.blade(o,V(.11*Math.cos(aa),.061,.11*Math.sin(aa)),.019,['#d6c298','#c0aa7d','#e1cfab'][k%3],.26);
    }
  }
  return g.finish();
}
const reedsNoh=Array.from({length:5},(_,i)=>plumeCluster(5220+i*91));
for(let j=0;j<1200;j++){
  const s=2045+stageRandom()*237;
  const bank=(j%4===1?-1:1),d=bank<0?-(11+stageRandom()*4.6):-(4.9+stageRandom()*3.83);
  const x=roadX(s)+d,y=terrainH(x,s),size=.62+stageRandom()*.83;
  if(y<nohWaterY-1.13)continue;
  if(s>2135&&s<2182&&d>-9&&j%7)continue;
  part(layer,reedsNoh[j%5],forestMaterial,x,y-.033,-s,size,size,size).rotation.y=stageRandom()*TAU;
}
for(let j=0;j<190;j++){
  const s=2045+stageRandom()*248,side=j%4===0?1:-1;
  const d=side*(side<0?73+31*stageRandom():19+38*stageRandom());
  const x=roadX(s)+d,y=terrainH(x,s),size=.94+stageRandom()*1.22;
  part(layer,cedarForms[j%5],forestMaterial,x,y-.11,-s,size,size,size).rotation.y=stageRandom()*TAU;
}
for(let j=0;j<2400;j++){
  const s=2043+stageRandom()*250,side=j%3?-1:1,d=side*(halfWidth(s)+.28+stageRandom()**1.73*10);
  const x=roadX(s)+d,y=terrainH(x,s),v=.51+stageRandom()*.92;
  if(y<nohWaterY-.10)continue;
  part(layer,tuftGeos[j%8],meadowMat,x,y,-s,v,v,v).rotation.y=stageRandom()*TAU;
}
// The quay follows the shore. The small paper lights form an irregular current just offshore.
for(let j=0;j<32;j++){
  const s=2187+j*1.82,x=roadX(s)-halfWidth(s)-.76,y=terrainH(x,s),e=s+1.92;
  const g=group(layer,x,y,-s,axis(s));
  for(let k=0;k<5;k++)box(g,agedHinoki,0,.05,-k*.36,1.39,.115,.329);
  if(j%2===0){
    box(g,waterTimber,-.67,-.77,-.38,.14,1.56,.15);
    box(g,waterTimber,-.67,.43,-.38,.113,.83,.123);
    const ex=roadX(e+1.82)-halfWidth(e+1.82)-1.44,ey=terrainH(ex+.67,e+1.82);
    rod(layer,stageLip,[x-.67,y+.69,-s-.38],[ex,ey+.69,-e-2.20],.045);
  }
  if(j%4===1)shoreLamp(g,-.65,.12,-.61,.94);
}
const riverPapers=['#f4bd76','#edae7b','#eee0aa'].map((c,i)=>mat(c,{emissive:c,emissiveIntensity:[.87,.67,.79][i],roughness:.83}));
for(let j=0;j<56;j++){
  const s=2179+stageRandom()*82,d=10.3+stageRandom()**1.31*36,x=roadX(s)-d;
  if(terrainH(x,s)>nohWaterY-.18)continue;
  const g=group(layer,x,nohWaterY+.08,-s,stageRandom()*TAU),sz=.74+stageRandom()*.40;
  g.scale.setScalar(sz);box(g,stageLip,0,0,0,.62,.115,.62);
  box(g,riverPapers[j%3],0,.285,0,.411,.46,.411);
  for(let k=0;k<4;k++)box(g,stageLip,k%2?.213:-.213,.276,k<2?.213:-.213,.019,.50,.019);
  box(g,stageLip,0,.51,0,.45,.031,.45);
}
const stageLight=new T.SpotLight(0xffdbb0,71,24,.89,.84,1.70);
stageLight.castShadow=false;scene.add(stageLight,stageLight.target);
function updateNoh(t,globalZ,s){
  actorWorld.visible=s>1990&&s<2297;
  stageLight.visible=actorWorld.visible;
  if(!actorWorld.visible)return;
  stageLight.position.set(stageX+4.7,stageFloor+4.75,globalZ-stageStation+4.01);
  stageLight.target.position.set(stageX,stageFloor+.99,globalZ-stageStation);
  actorWorld.position.set(stageX,stageFloor,-stageStation+globalZ);actorWorld.rotation.y=stageAngle;
  performer.position.set(.26+.67*Math.sin(t*.25),.065,1.62+.22*Math.cos(t*.33));
  performer.rotation.y=.31+.47*Math.sin(t*.43);
  sleevePivot.rotation.z=-.41-.51*Math.sin(t*.52);goldFan.rotation.z=.35+.24*Math.cos(t*.77);
}
