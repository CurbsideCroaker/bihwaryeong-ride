// Court elevations are measured from the same lake surface. The two outer roofs frame the moon ring.
const pondLevel=3.48,gardenRandom=rng(684715);
const mirrorBronze=mat("#ab9360",{metalness:.62,roughness:.39});
const jadeMetal=mat("#5f8070",{metalness:.37,roughness:.57});
const lacquerRail=mat("#9b4937",{roughness:.41});
const paperIvory=mat("#d3c6ad",{emissive:"#674529",emissiveIntensity:.16,roughness:.85});
const gardenWater=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,
 fragmentShader:`varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
 void main(){
   vec2 p=wp.xz;vec3 eye=normalize(cameraPosition-wp);
   float time=tm*.31;
   float a=fb(vec2(p.x*.61+time,p.y*2.8-time*.72)),b=fb(vec2(p.y*.72-time,p.x*2.28+time));
   float dist=length(wp-cameraPosition),graz=pow(1.-max(.0,eye.y),1.25);
   vec2 q=rr.xy/rr.w+vec2(a-.49,b-.5)*(.0026+.0045*graz);
   vec3 reflection=texture2D(refl,clamp(q,vec2(.001),vec2(.999))).rgb;
   vec3 c=mix(vec3(.028,.107,.095)+vec3(.021,.036,.019)*b,reflection,.36+.53*graz);
   c+=vec3(.10,.081,.042)*smoothstep(.61,.79,a*.58+b*.42);
   gl_FragColor=vec4(mix(c,vec3(.37,.38,.36),.37*(1.-exp(-.000018*dist*dist))),1.);
 }`
});
continuationMaterials.add(gardenWater);
flatRibbon(1393,1632,s=>roadX(s)-93,s=>roadX(s)-4.3,pondLevel,gardenWater);
flatRibbon(1554,1607,s=>roadX(s)-6,s=>roadX(s)+26,pondLevel,gardenWater);

// Thin pressed lobes give a recognizable maple outline even when the canopy is just overhead.
function fanLeafGeometry(){
 const p=[0,0,0],ix=[];
 for(let i=0;i<11;i++){
   const a=-Math.PI*.72+i*Math.PI*1.44/10,r=i%2===0?.98-.13*Math.abs(i-5)/5:.34;
   p.push(r*Math.sin(a),.12*Math.sin(a*2.7)+.16*r,r*Math.cos(a)+.04);
   if(i)ix.push(0,i,i+1);
 }
 return geometry(p,null,ix);
}
const fallenMaple=fanLeafGeometry();
const leafOchre=["#c65225","#d88537","#b44832","#e4a34a"].map(c=>mat(c,{side:T.DoubleSide,roughness:.83}));
function gardenTree(seed,flower){
 const r=rng(seed),limbs=plantBuilder(),p=[],ix=[],colors=[];
 const tones=(flower?["#dab3ad","#ead3c8","#f4d8d1","#c69295","#f3e3d4"]:["#953820","#dc662e","#c14a22","#e89b42","#b85722"]).map(c=>new T.Color(c));
 const bark=flower?"#67368c":"#68503d";
 const h=flower?4.3:5.6;
 const spine=[V(0,0,0),V(-.21,h*.23,.12),V(.08,h*.46,-.16),V(-.48,h*.72,-.05),V(-.68,h*.94,.13)];
 for(let i=1;i<5;i++)limbs.stick(spine[i-1],spine[i],.27-i*.04,.24-i*.04,bark,8);
 function leaves(q,angle,sz){
   const start=p.length/3,c=tones[Math.floor(r()*tones.length)],tilt=(r()-.5)*.89;
   p.push(q.x,q.y,q.z);colors.push(c.r*.76,c.g*.76,c.b*.76);
   const count=flower?10:11;
   for(let n=0;n<count;n++){
     const a=flower?n*TAU/10:-2.27+n*.452,rr=flower?(n%2?.58:1):(n%2?.33:1-.17*Math.abs(n-5)/5);
     const xx=Math.sin(a)*rr*sz,zz=Math.cos(a)*rr*sz;
     p.push(q.x+xx*Math.cos(angle)-zz*Math.sin(angle),q.y+xx*tilt+zz*.14,q.z+xx*Math.sin(angle)+zz*Math.cos(angle));
     colors.push(c.r,c.g,c.b);if(n)ix.push(start,start+n,start+n+1);
   }
   if(flower)ix.push(start,start+count,start+1);
 }
 for(let j=0;j<19;j++){
   const k=1+Math.min(3,Math.floor(j/5)),a=j*2.40+r()*.51,len=(2.14+r()*1.38)*(1.18-.125*k);
   const root=spine[k],bend=root.clone().add(V(Math.cos(a)*len*.55,.44+r()*.32,Math.sin(a)*len*.55));
   const end=root.clone().add(V(Math.cos(a)*len,.46+r()*.68,Math.sin(a)*len));
   limbs.stick(root,bend,.098,.061,bark);limbs.stick(bend,end,.061,.034,bark);
   for(let n=0;n<5;n++){
     const u=n/5,tip=end.clone().add(V(Math.cos(a+(u-.45)*2.7)*(.53+r()*.63),flower?-.15-r()*.86:(r()-.48)*.68,Math.sin(a+(u-.45)*2.7)*(.56+r()*.66)));
     limbs.stick(end,tip,.030,.009,bark,5);
     for(let b=0;b<(flower?28:39);b++){
       const m=r(),theta=r()*TAU,w=Math.sqrt(r())*(flower?.43:.79);
       const q=end.clone().lerp(tip,m).add(V(w*Math.cos(theta),(r()-.45)*.47,w*Math.sin(theta)));
       leaves(q,r()*TAU,flower?.077+.057*r():.100+.097*r());
     }
   }
 }
 return [limbs.finish(),geometry(p,colors,ix)];
}
const gardenTreeForms=Array.from({length:6},(_,i)=>gardenTree(24193+i*647,i>=4));
function plantGardenTree(x,y,s,k,scale,angle){
 for(const g of gardenTreeForms[k]){
   const o=part(layer,g,forestMaterial,x,y,-s,scale,scale,scale);o.rotation.y=angle;
 }
}
for(let side of [-1,1])for(let row=0;row<2;row++){
 for(let s=1368+row*3.3;s<1492;s+=5.1+gardenRandom()*3.8){
   // Natural gaps reveal the roof down the slope twice before the overlook.
   if(side<0&&((s>1412&&s<1421)||(s>1444&&s<1455)||s>1470))continue;
   const d=side*(halfWidth(s)+(side>0?7.9:2.4)+row*4.7+gardenRandom()*2.3),x=roadX(s)+d,y=terrainH(x,s);
   if(y<pondLevel+.25&&s>1398)continue;
   const k=Math.floor(gardenRandom()*4);
   plantGardenTree(x,y-.06,s,k,.95+gardenRandom()*.51,gardenRandom()*TAU);
 }
}
for(let i=0;i<290;i++){
 const s=1378+gardenRandom()*134,side=i%3===0?-1:1,x=roadX(s)+side*(halfWidth(s)-.15-gardenRandom()**2*1.64);
 const o=part(layer,fallenMaple,leafOchre[i%4],x,roadY(s)+.066,-s,.08+gardenRandom()*.075,.08,.12);
 o.rotation.y=gardenRandom()*TAU;
}
for(let i=0;i<104;i++){
 const s=1380+gardenRandom()*222,side=i%3?-1:1,d=side*(side<0?67+gardenRandom()*31:10+gardenRandom()*34);
 const x=roadX(s)+d,y=terrainH(x,s),f=.69+gardenRandom()*1.27;
 const form=i%5<2?pineForms[i%5]:cedarForms[i%5];part(layer,form,forestMaterial,x,y-.1,-s,f,f,f).rotation.y=gardenRandom()*TAU;
}

// Retaining stones follow the bank rather than repeating at a fixed height in space.
for(let j=0;j<126;j++){
  const s=1383+j*.79,x=roadX(s)+halfWidth(s)+.24+.24*Math.sin(j*.83),y=terrainH(x,s);
  const f=.54+gardenRandom()*.41;
  part(layer,rocks[j%4],rockM[j%3],x,y+.02,-s,.68*f,.63*f,.92*f).rotation.y=j*.71;
  if(j%3!==1)part(layer,rocks[(j+1)%4],mossM,x,y+.29*f,-s,.53*f,.23*f,.64*f).rotation.y=j*.71;
}
for(let j=0;j<10;j++){
  const s=1390+j*8.8,x=roadX(s)-(halfWidth(s)+.38);
  if(j%3===0)stoneLamp(layer,x,terrainH(x,s)-.09,-s,.76);
}
for(let j=0;j<23;j++){
  const s=1476+j*2.35,edge=-(halfWidth(s)+.09),x=roadX(s)+edge;
  if(j%4===3)continue;
  box(layer,stonewall,x,roadY(s)+.22,-s,.31,.45,1.67).rotation.y=axis(s);
  box(layer,sill,x,roadY(s)+.49,-s,.39,.11,1.71).rotation.y=axis(s);
}
const gazeboStation=1538,gazeboX=roadX(gazeboStation)-28.9;
function rockIslet(x,s,rx,rz,height,seed){
 const r=rng(seed),p=[],ix=[],colors=[];
 for(let j=0;j<=8;j++)for(let i=0;i<=64;i++){
   const u=j/8,a=i/64*TAU,shape=1+.059*Math.sin(a*5+seed)+.067*Math.sin(a*3+.8);
   const xx=x+rx*u*shape*Math.cos(a),ss=s+rz*u*shape*Math.sin(a);
   const y=pondLevel+height*(1-.29*u*u)-2.1*smooth(.75,1,u);
   p.push(xx,y,-ss);
   const c=new T.Color(u>.80?"#838174":"#829163").multiplyScalar(.79+.27*noise(xx*.6,ss*.53));
   colors.push(c.r,c.g,c.b);const k=j*65+i;if(i&&j)ix.push(k-66,k-1,k,k-66,k,k-65);
 }
 mesh(geometry(p,colors,ix),forestMaterial,layer);
 for(let i=0;i<24;i++){
   const a=i/24*TAU+r()*.14,rad=.87+r()*.10,f=.41+r()*.65;
   const o=part(layer,rocks[i%4],rockM[i%3],x+Math.cos(a)*rx*rad,pondLevel+.06,-s-Math.sin(a)*rz*rad,1.41*f,.69*f,1.10*f);o.rotation.y=a;
 }
}
rockIslet(gazeboX,gazeboStation,7.9,6.2,1.56,371);
rockIslet(gazeboX-16.3,1513.6,5.9,4.4,1.49,655);
rockIslet(gazeboX+2.4,1568.3,9.1,5.3,1.73,904);
rockIslet(gazeboX-16,1582.5,5.3,4.2,1.39,541);
plantGardenTree(gazeboX-16.7,pondLevel+1.30,1513.5,4,1.63,-.9);
plantGardenTree(gazeboX-22,pondLevel+1.21,1582.4,5,1.38,.55);
plantGardenTree(gazeboX+.13,pondLevel+1.55,1567.7,5,1.64,.25);

const moonHall=group(layer,gazeboX,pondLevel+1.54,-gazeboStation,.68);
moonHall.scale.setScalar(1.22);
function courtColumns(g,half,depth,h){
 for(let x of [-half,0,half])for(let z of [-depth,depth]){
   box(g,stonewall,x,.18,z,.72,.37,.72);rod(g,lacquerRail,[x,.35,z],[x,h,z],.245,.20);
   for(let j=0;j<3;j++)box(g,j===1?mirrorBronze:wetBeam,x,h-.37+j*.165,z,.63+.27*j,.14,.63+.23*j);
 }
}
box(moonHall,stonewall,0,.26,0,11,.54,8.65);
box(moonHall,saltWood,0,.62,0,10.8,.24,8.45);
courtColumns(moonHall,4.05,2.76,4.72);
box(moonHall,wetBeam,0,4.66,0,9.2,.43,6.55);
for(let i=-2;i<=2;i++)panels(moonHall,i*1.53,2.53,-2.72,1.37,2.37,i+4);
for(let side of [-1,1]){
 railing(moonHall,side*4.87,.79,.02,7.12,false,true);
 railing(moonHall,side*3.22,.79,3.86,2.5,true,true);
 lantern(moonHall,side*3.25,3.74,2.94,.72);
}
roof(moonHall,0,4.92,0,6.15,4.82,1.38,true);
box(moonHall,jadeMetal,0,6.39,0,5.29,.20,3.54);
box(moonHall,paperIvory,0,7.04,0,4.84,1.26,2.94);
for(let i=-2;i<=2;i++){
  panels(moonHall,i*.89,7.06,1.487,.71,.94,i+3);
  box(moonHall,lacquerRail,i*.99,7.06,1.58,.133,1.43,.136);
}
roof(moonHall,0,7.76,0,3.49,2.56,1.62,true);
const upperEave=group(moonHall,0,7.71,0);
for(let side of [-1,1])box(upperEave,mirrorBronze,0,0,side*2.24,6.32,.082,.14);

box(moonHall,jadeMetal,0,9.69,0,1.56,.21,.47);
const moonCrest=mesh(new T.TorusGeometry(.77,.074,8,44),mirrorBronze,moonHall);
moonCrest.position.set(0,10.45,.005);
rod(moonHall,jadeMetal,[0,9.57,0],[0,10.03,0],.084);
nameTablet(moonHall,"月輪",0,4.36,3.36,.59,.87);
for(let i=0;i<5;i++)box(moonHall,i%2?sill:stonewall,0,.48-i*.14,4.47+i*.36,3.27,.17,.43);
function gardenFootbridge(x1,s1,x2,s2,width,arch){
 const dx=x2-x1,dz=s1-s2,length=Math.hypot(dx,dz),normal=[-dz/length,dx/length];
 const loc=(u,side,h)=>[x1+u*dx+normal[0]*side,pondLevel+.96+arch*Math.sin(Math.PI*u)+h,-s1+u*dz+normal[1]*side];
 const count=Math.ceil(length/.44);
 for(let j=0;j<count;j++){
   const u=j/count,v=(j+1)/count,q=loc((u+v)/2,0,0);
   const board=box(layer,saltWood,...q,width*2,.12,length/count+.022);
   board.rotation.order="YXZ";board.rotation.y=Math.atan2(dx,dz);board.rotation.x=-Math.atan(arch*Math.PI*Math.cos(Math.PI*(u+v)*.5)/length);
   for(const sd of [-1,1]){
     if(j%3===0){
       rod(layer,lacquerRail,loc(u,sd*width,0),loc(u,sd*width,1.03),.069);
       const a=loc(u,sd*width,1.09);oval(layer,mirrorBronze,...a,.077,.100,.077);
     }
     for(let h of [.42,.96,-.17])rod(layer,h<0?wetBeam:lacquerRail,loc(u,sd*width,h),loc(v,sd*width,h),h<0?.14:.055);
     if(j%11===0){const a=loc(u,sd*width,0);rod(layer,wetBeam,[a[0],pondLevel-2.1,a[2]],a,.137);}
   }
 }
}
gardenFootbridge(gazeboX-4,1533.5,gazeboX-13.1,1515.8,.99,1.16);
gardenFootbridge(gazeboX+1.2,1544.,gazeboX+3.3,1564.8,1.08,1.63);
gardenFootbridge(gazeboX+7.1,1569.5,roadX(1576.4)-3.07,1576.4,1.07,.94);
const lowerCourt=group(layer,gazeboX+5.5,pondLevel+1.58,-1569.3,1.11);
box(lowerCourt,wetBeam,0,.13,0,4.85,.27,3.64);
courtColumns(lowerCourt,1.80,1.19,2.91);
roof(lowerCourt,0,3.00,0,3.15,2.49,1.16);
for(let side of [-1,1])lantern(lowerCourt,side*1.28,2.22,1.34,.51);
for(let s=1556;s<1601;s+=2.29)for(let sd of [-1,1]){
 const next=s+2.29,e=sd*(halfWidth(s)-.06),f=sd*(halfWidth(next)-.06);
 for(let h of [.41,.92])rod(layer,lacquerRail,[roadX(s)+e,roadY(s)+h,-s],[roadX(next)+f,roadY(next)+h,-next],.063);
 box(layer,wetBeam,roadX(s)+e,roadY(s)+.53,-s,.145,1.07,.15);
 oval(layer,mirrorBronze,roadX(s)+e,roadY(s)+1.11,-s,.091,.111,.091);
}
for(let i=0;i<14;i++){
 const s=1488+i*4.82,x=roadX(s)-halfWidth(s)-.70,y=terrainH(x,s);
 if(i%3===0)stoneLamp(layer,x,y-.13,-s,.83);
 else if(i%2===0)stele(layer,x,y-.025,-s,.51);
}
for(let i=0;i<23;i++){
 const s=1546+gardenRandom()*65,sd=i%4===0?-1:1,x=roadX(s)+sd*(5.9+gardenRandom()*11.3),y=terrainH(x,s);
 if(y>pondLevel+.25)plantGardenTree(x,y-.04,s,4+(i%2),.67+gardenRandom()*.61,gardenRandom()*TAU);
}
// At water level a second gallery runs beside the route; its stilts and flowering banks read in reflection.
const teaStation=1590,teaX=roadX(teaStation)-15.7;
rockIslet(teaX,teaStation,9.8,6.1,1.51,703);
rockIslet(teaX-11.4,teaStation+13.2,7.7,4.4,1.34,909);
const teaStilt=group(layer,teaX,pondLevel+1.24,-teaStation,1.12);
box(teaStilt,stonewall,0,.16,0,7.2,.35,4.48);
courtColumns(teaStilt,2.75,1.52,3.57);
for(let i=-1;i<=1;i++)panels(teaStilt,i*1.65,1.88,-1.5,1.34,1.88,i+3);
roof(teaStilt,0,3.75,0,4.52,2.92,1.65);
for(let sg of [-1,1])lantern(teaStilt,sg*2.25,2.80,1.74,.72);
plantGardenTree(teaX-2.61,pondLevel+1.25,teaStation+3.2,4,1.73,.21);
plantGardenTree(teaX-12,pondLevel+1.15,teaStation+13.5,5,1.46,-.45);
gardenFootbridge(teaX-1.7,1584.5,gazeboX+7.12,1572.9,.85,.68);
for(let i=0;i<143;i++){
 const s=1439+gardenRandom()*186,sd=i%4===0?1:-1;
 const d=sd*(sd<0?65+gardenRandom()*30:15+gardenRandom()*36),x=roadX(s)+d,y=terrainH(x,s),f=.64+gardenRandom()*.87;
 if(y<pondLevel+1.15)continue;
 part(layer,i%3===0?crowns[i%4]:pineForms[i%5],forestMaterial,x,y-.06,-s,f,f,f).rotation.y=gardenRandom()*TAU;
}
const gardenDrift=new T.InstancedMesh(fallenMaple,leafOchre[1],62);
gardenDrift.frustumCulled=false;scene.add(gardenDrift);
const driftSeed=Array.from({length:gardenDrift.count},()=>[gardenRandom(),gardenRandom(),gardenRandom(),gardenRandom()]);
const driftPose=new T.Object3D();
function updateGarden(t,globalZ,s){
 gardenDrift.visible=s>1368&&s<1501;
 if(!gardenDrift.visible)return;
 for(let i=0;i<driftSeed.length;i++){
   const [a,b,c,d]=driftSeed[i],age=wrap(t*.245+a,1),st=s+wrap(s*-1+b*87,56)-8;
   const x=roadX(st)+(c-.5)*11+Math.sin(age*TAU+a*5)*1.12;
   driftPose.position.set(x,roadY(st)+.09+(1-age)*(3.4+d*3.21),globalZ-st);
   driftPose.rotation.set(.88*Math.sin(t*1.8+a*16),t*(1.03+d)+b*18,Math.cos(2.8*t+b*7)*1.03);
   driftPose.scale.setScalar((.046+.081*d)*smooth(0,.10,age)*(1-smooth(.90,1,age)));
   driftPose.updateMatrix();gardenDrift.setMatrixAt(i,driftPose.matrix);
 }
 gardenDrift.instanceMatrix.needsUpdate=true;
}
