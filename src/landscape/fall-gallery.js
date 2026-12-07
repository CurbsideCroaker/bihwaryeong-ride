// Pilgrims' stone figures emerge unevenly from the moss. A narrow gallery opens up over the cataract.
const ravineRim=new T.DirectionalLight(0xffddb3,0);
scene.add(ravineRim,ravineRim.target);
const galleryRand=rng(513770);
const pilgrimStone=mat("#888a7a",{roughness:.94,map:tex.granodiorite || tex.timber});
const fadedCloth=mat("#a33324",{roughness:.91,side:T.DoubleSide});
const railWood=mat("#896d55",{map:tex.timber,roughness:.71});
const wornIron=mat("#473f35",{roughness:.55,metalness:.55});
const wetCharcoal=mat("#57564d",{map:tex.timber,roughness:.48});
const pilgrimRobes=[];
for(let k=0;k<4;k++){
  const positions=[],indices=[],uv=[];
  for(let j=0;j<=14;j++)for(let i=0;i<=28;i++){
    const u=i/28,v=j/14,a=u*TAU;
    const r=.27+.093*Math.cos(v*1.66)-.066*v+.023*Math.cos(9*a+2.2*v+k)*Math.sin(v*Math.PI);
    positions.push(Math.sin(a)*r,.19+v*.89,Math.cos(a)*r*.79);
    uv.push(u,1-v);
    const n=positions.length/3-1;
    if(i&&j)indices.push(n-30,n-29,n,n-30,n,n-1);
  }
  pilgrimRobes.push(geometry(positions,null,indices,uv));
}
function pilgrimEffigy(s,d,size,index){
  const x=roadX(s)+d,ground=terrainH(x,s),o=group(layer,x,ground-.04,-s,d<0?.92:-.9);
  o.scale.setScalar(size);
  part(o,rocks[index%4],rockM[index%3],0,.12,0,.52,.24,.42);
  part(o,pilgrimRobes[index%4],pilgrimStone,0,0,0,1,1,1);
  oval(o,pilgrimStone,0,1.21,.012,.225,.259,.203);
  oval(o,pilgrimStone,-.193,1.19,.014,.056,.091,.053);
  oval(o,pilgrimStone,.193,1.19,.014,.056,.091,.053);
  for(const sign of [-1,1]){
    rod(o,wetCharcoal,[sign*.089,1.237,.169],[sign*.035,1.224,.194],.011,.006);
    oval(o,pilgrimStone,sign*.131,.77,.198,.109,.134,.096);
  }
  oval(o,pilgrimStone,0,1.196,.19,.032,.049,.028);
  if(index%5!==3){
    const g=geometry([-.17,1.037,.142,0,1.005,.218,.17,1.037,.142,-.205,.84,.206,0,.771,.277,.205,.84,.206],null,[0,1,4,0,4,3,1,2,5,1,5,4]);
    mesh(g,fadedCloth,o);
    rod(o,fadedCloth,[-.17,1.027,.13],[-.18,1.061,-.09],.018);
  }
  part(o,rocks[(index+1)%4],mossM,.044,.214,-.19,.37,.10,.23);
}
for(let i=0;i<28;i++){
  const s=935+i*1.91+galleryRand()*.74;
  const d=-(halfWidth(s)+.75+galleryRand()*1.55);
  pilgrimEffigy(s,d,.65+galleryRand()*.50,i);
  if(i%4===1) stoneLamp(layer,roadX(s)+halfWidth(s)+.83,roadY(s)-.15,-s,.71);
}
for(let i=0;i<21;i++){
  const s=927+galleryRand()*66,sd=i%2?1:-1,d=sd*(6.4+galleryRand()*9.3);
  const x=roadX(s)+d, f=.8+galleryRand()*.57;
  part(layer,crowns[i%4],forestMaterial,x,terrainH(x,s)-.19,-s,f,f,f).rotation.y=galleryRand()*TAU;
}
// An open-sided timber gallery follows the actual curvature and grade of the road.
function walkPoint(s,delta,height){return [roadX(s)+delta,roadY(s)+height,-s];}
for(let s=981;s<1079;s+=2.85){
  const next=s+2.85,left=-halfWidth(s)+.055, nextLeft=-halfWidth(next)+.055;
  for(const h of [.47,1.01,-.34])rod(layer,h<0?wetCharcoal:railWood,walkPoint(s,left,h),walkPoint(next,nextLeft,h),h<0?.20:.072);
  const q=walkPoint(s,left,0);
  box(layer,railWood,q[0],q[1]+.57,q[2],.164,1.15,.174);
  box(layer,wornIron,q[0],q[1]+1.17,q[2],.183,.074,.19);
  if(Math.round((s-981)/2.85)%2===0){
    const base=-5.4+.45*Math.sin(s*.8),top=q[1]-.25;
    for(const d of [left-.45,.7]){
      const x=roadX(s)+d;
      box(layer,wetCharcoal,x,(base+top)/2,-s,.27,top-base,.30);
      rod(layer,railWood,[x,base+.8,-s],walkPoint(next+2.85,d,-.43),.11);
    }
    rod(layer,wetCharcoal,walkPoint(s,left-.85,-.52),walkPoint(s,2.8,-.52),.21);
  }
}
// A scalloped rock face keeps the waterfall lip and the bottom pool in the same sightline.
const cataractS=1059,cataractX=roadX(cataractS)-38;
const cataract=bluff(cataractX,cataractS,16.5,19.5,26.4,-5.0,9143);
const cascadeAngle=.73;
waterfall(cataract,cascadeAngle,.85,.50);
waterfall(cataract,1.45,.21,.25);
waterfall(cataract,.11,.19,.26);
// Offset foothills merge the rock wall with its bank and leave the main torrent exposed.
bluff(cataractX-11.8,cataractS+15.1,19.3,16.9,22.7,-5.1,6103);
bluff(cataractX-14.8,cataractS-18.1,18.2,15.1,17.7,-5.2,8315);
for(let i=0;i<36;i++){
  const a=galleryRand()*TAU,r=galleryRand()*.73,f=.43+galleryRand()*.76,onUpper=i%3!==0;
  const x=cataractX+(onUpper?-11.8:-14.8)+Math.cos(a)*13*r,s=cataractS+(onUpper?15.1:-18.1)+Math.sin(a)*12*r;
  part(layer,i%3===1?crowns[i%4]:cedarForms[i%5],forestMaterial,x,onUpper?22.65:17.65,-s,f,f,f).rotation.y=a;
}
for(let i=0;i<19;i++){
  const a=.16+galleryRand()*1.27,v=.09+galleryRand()*.58,pt=cataract(a,v);
  const t=part(layer,plane,sprayMat,pt.x+1.7,pt.y-.40,pt.z+.76,6.1+galleryRand()*5.5,4.3+galleryRand()*5.3,1);
  t.rotation.y=.59+galleryRand()*.34;
}
const columnStone=mat("#7a776e",{vertexColors:true,roughness:.81});
function columnGeometry(n,seed){
  const r=rng(seed),p=[],idx=[],color=[];
  const points=Array.from({length:n},(_,i)=>({a:i/n*TAU,r:.84+r()*.21,h:.76+r()*.21}));
  for(let i=0;i<n;i++){
    const a=points[i],b=points[(i+1)%n],k=p.length/3;
    const shade=.46+.21*r(),cap=.73+.14*r();
    for(const [e,h] of [[a,0],[b,0],[b,b.h],[a,a.h]]){
      p.push(Math.sin(e.a)*e.r,h,Math.cos(e.a)*e.r);
      color.push(shade*(h?.96:.68),shade*(h?.99:.72),shade*(h?.94:.69));
    }
    idx.push(k,k+1,k+2,k,k+2,k+3);
    p.push(0,(a.h+b.h)*.5,0,Math.sin(a.a)*a.r,a.h,Math.cos(a.a)*a.r,Math.sin(b.a)*b.r,b.h,Math.cos(b.a)*b.r);
    for(let j=0;j<3;j++)color.push(cap,cap*.99,cap*.89);
    idx.push(k+4,k+5,k+6);
  }
  return geometry(p,color,idx);
}
const basaltPipes=Array.from({length:5},(_,i)=>columnGeometry(6+i%2,8071+i));
for(let i=0;i<145;i++){
  const a=-.28+galleryRand()*2.1,pt=cataract(a,.11+.71*galleryRand());
  if(Math.abs(a-cascadeAngle)<.46)continue;
  const h=Math.max(2,pt.y+4.2),f=.48+galleryRand()*.95;
  const col=part(layer,basaltPipes[i%5],columnStone,pt.x+.39*Math.cos(a),-4.6,pt.z+.39*Math.sin(a),f,h,f*.87);
  col.rotation.z=.043*Math.cos(i*.64);col.rotation.y=.29;
}
flatRibbon(961,1151,s=>roadX(s)-62,s=>roadX(s)-4.25,waterLevel,swiftWater);
for(let i=0;i<145;i++){
  const s=958+galleryRand()*202,d=-(6.8+galleryRand()*41),x=roadX(s)+d,y=terrainH(x,s),f=.45+galleryRand()*1.69;
  if(y>waterLevel+.63)continue;
  const stone=part(layer,rocks[i%4],rockM[i%3],x,waterLevel-.43,-s,f*1.46,f*.8,f*.95);
  stone.rotation.y=TAU*galleryRand();
}
for(let i=0;i<211;i++){
  const s=938+galleryRand()*237,sd=i%5<2?-1:1,d=sd*(sd<0?47+galleryRand()*29:7.3+galleryRand()*39),x=roadX(s)+d,y=terrainH(x,s),scale=.82+galleryRand()*1.15;
  if(y<waterLevel+.8)continue;
  const form=i%5<2?crowns[i%4]:cedarForms[i%5];
  part(layer,form,forestMaterial,x,y-.10,-s,scale,scale,scale).rotation.y=galleryRand()*TAU;
}
for(let i=0;i<30;i++){
  const a=galleryRand()*TAU,r=galleryRand()*.75;
  const x=cataractX+.52+Math.cos(a)*13*r,s=cataractS+Math.sin(a)*15*r,f=.51+galleryRand()*.75;
  part(layer,i%4===1?crowns[i%4]:cedarForms[i%5],forestMaterial,x,26.34,-s,f,f,f).rotation.y=a;
}
// The mill straddles the tailrace. Its overshot millWheel has two wooden rims and sixteen moving buckets.
const millS=1122,millX=roadX(millS)-10.6,millYaw=.86,millDatum=roadY(millS)-1.42;
const millBase=group(layer,millX,millDatum,-millS,millYaw);
for(const x of [-3.8,0,3.8])for(const z of [-2.6,2.6]){
  box(millBase,stonewall,x,.82,z,1.15,1.64,1.14);
  box(millBase,wetCharcoal,x,3.13,z,.26,3.52,.29);
}
box(millBase,wetCharcoal,0,1.61,0,8.45,.27,5.99);
box(millBase,plaster,0,3.56,0,7.95,3.75,5.18);
for(let j=-5;j<=5;j++)box(millBase,railWood,j*.71,3.46,2.63,.12,3.71,.11);
for(let h of [1.76,2.78,5.30])box(millBase,wetCharcoal,0,h,2.69,8.19,.16,.15);
for(let x of [-2.45,.59,2.26])panels(millBase,x,3.69,2.72,1.28,1.28,4);
roof(millBase,0,5.49,0,5.18,3.83,2.47);
nameTablet(millBase,"水車",2.98,4.38,2.82,.36,.95);
lantern(millBase,3.57,4.18,2.96,.73);
// A masonry bank carries the headwater and a low apron receives the wheel's discharge.
box(millBase,stonewall,.0,-1.25,-.27,8.16,2.53,6.22);
box(millBase,stonewall,-1.5,-1.44,3.99,5.8,2.24,2.1);
for(let q=0;q<3;q++){
  const cascade=part(millBase,plane,fallMaterial,-1.62+q*.50,-1.28,5.03,1.05,2.30,1);
  cascade.rotation.z=.04*(q-1);
}
const wheelFrame=group(scene,millX,millDatum,-millS,millYaw);
const millWheel=group(wheelFrame,-1.42,3.11,3.54),wheelR=3.28;
for(let i=0;i<16;i++){
  const a=i*TAU/16,b=(i+1)*TAU/16,mid=(a+b)*.5;
  const polar=(theta,r,z)=>[Math.cos(theta)*r,Math.sin(theta)*r,z];
  for(const z of [-.56,.56]){
    rod(millWheel,railWood,polar(a,wheelR-.18,z),polar(b,wheelR-.18,z),.154);
    if(i%2===0)rod(millWheel,wetCharcoal,polar(a,.22,z),polar(a,wheelR-.17,z),.12,.077);
    const [x,y]=polar(a,wheelR-.18,z);
    oval(millWheel,wornIron,x,y,z*1.13,.075,.075,.035);
  }
  const [x,y]=polar(mid,wheelR-.07,0);
  box(millWheel,railWood,x,y,0,.55,.13,1.32).rotation.z=mid-.16;
}
rod(millWheel,wetCharcoal,[0,0,-1.22],[0,0,.98],.29);
for(const z of [2.82,4.45]){
  rod(millBase,railWood,[-2.45,.48,z],[-1.43,3.12,z],.19,.14);
  rod(millBase,railWood,[-.39,.48,z],[-1.43,3.12,z],.19,.14);
}
// A short white sheet tips off the end of the flume into the upper buckets.
for(let q=0;q<2;q++){
  const water=part(millBase,plane,fallMaterial,-1.40,5.41,3.24+q*.45,1.20,1.25,1);
  water.rotation.y=Math.PI*.5;
}
for(let i=0;i<20;i++){
  const x=-2.08-i*.62,h=6.06+i*.066;
  box(millBase,wetCharcoal,x,h,3.56,.66,.14,1.14);
  for(const z of [3.03,4.09])box(millBase,railWood,x,h+.19,z,.66,.40,.13);
  if(i%4===0)for(const z of [3.11,4.01])box(millBase,wetCharcoal,x,h*.50,z,.18,h,.20);
}
function updateMill(t,globalZ,s){
  let dz=-millS+s;if(dz>L/2)dz-=L;else if(dz< -L/2)dz+=L;
  wheelFrame.visible=Math.abs(dz)<150;
  wheelFrame.position.z=globalZ-s+dz;
  millWheel.rotation.z=-t*TAU/(16*.79);
}

