const tideLevel=-1.48,shoreRand=rng(997213);
const bayWater=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,
  fragmentShader:`varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
  void main(){
    vec2 p=wp.xz;vec3 v=normalize(cameraPosition-wp);
    float swell=sin(p.x*.98+p.y*.23-tm*1.64+.88*fb(p*.10));
    float small=fb(vec2(p.x*.47+p.y*.21+tm*.17,p.y*2.1-tm*.49));
    float crosswave=fb(vec2(p.y*1.6-tm*.39,p.x*.77+tm*.19));
    vec2 ripple=vec2(.45*swell+small-.50,crosswave-.47);
    vec3 mirror=texture2D(refl,clamp(rr.xy/rr.w+.011*ripple,vec2(.001),vec2(.999))).rgb;
    float fres=.37+.52*pow(1.-max(0.,v.y),2.2);
    vec3 c=mix(mix(vec3(.019,.104,.116),vec3(.047,.183,.174),small),mirror,fres);
    float sparkle=pow(max(0.,swell*.35+small*.98-.12),9.)*smoothstep(.18,.77,crosswave);
    c+=vec3(.49,.40,.23)*sparkle;
    float d=distance(cameraPosition,wp);c=mix(c,vec3(.36,.43,.44),.49*(1.-exp(-d*d*.000025)));
    gl_FragColor=vec4(c,1.);
  }`
});
continuationMaterials.add(bayWater);
flatRibbon(1140,1400,s=>roadX(s)-143,s=>roadX(s)+115,tideLevel,bayWater,1.);
const saltWood=mat("#a58d68",{map:tex.timber,roughness:.78});
const tarBoards=mat("#59504b",{map:tex.timber,roughness:.72});
const ironBlue=mat("#515761",{roughness:.63,metalness:.29});
const harborPlaster=mat("#c9bc9f",{roughness:.91});
function canvasSail(marked){
 const c=document.createElement("canvas");c.width=512;c.height=512;
 const ctx=c.getContext("2d"),r=rng(marked?522:1733);
 const pix=ctx.createImageData(512,512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const n=(y*512+x)*4,id=Math.floor(x/64),fold=.5+.5*Math.cos(2*Math.PI*(x%64)/64);
   const f=2.8*Math.sin(id*7.2)+r()*7+2*Math.sin(y*3.14/2)+4.5*fold;
   pix.data[n]=226+f;pix.data[n+1]=216+f;pix.data[n+2]=183+f;pix.data[n+3]=255;
 }
 ctx.putImageData(pix,0,0);ctx.strokeStyle="#a39a82";ctx.lineWidth=1.4;
 for(let i=1;i<8;i++){
   for(let off of [-2,1]){ctx.beginPath();ctx.moveTo(i*64+off,0);ctx.lineTo(i*64+off,512);ctx.stroke();}
 }
 if(marked){
   ctx.strokeStyle="#3d5152";ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(248,220,72,73,-.07,0,TAU);ctx.stroke();
   for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(194,224+k*13);ctx.bezierCurveTo(214,205+k*13,228,245+k*13,247,223+k*13);ctx.bezierCurveTo(267,201+k*13,280,228+k*13,301,211+k*13);ctx.lineWidth=4+k*.7;ctx.stroke();}
 }
 const map=canvasTex(c);
 return mat("#fff4da",{map,emissiveMap:map,emissive:"#81735a",emissiveIntensity:.48,roughness:.95,side:T.DoubleSide});
}
const sailcloth=canvasSail(false),patchedCloth=canvasSail(true);
const ropeTan=mat("#a59268",{roughness:.94});
const floatCork=mat("#af7144",{roughness:.82});
const seaFoam=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{tm:wetShader.tm},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float tm;`+shaderNoise+`
  void main(){float edge=1.-smoothstep(.08,.51,abs(v.y-.5));float a=.29*edge*smoothstep(.39,.65,fb(vec2(v.x*1.8+tm*.36,v.y*7.-tm*.25)));gl_FragColor=vec4(.82,.89,.84,a);}`});
continuationMaterials.add(seaFoam);
function tideFoam(sd){
 const p=[],uv=[],tri=[];
 for(let i=0;i<=160;i++){
   const s=1261+i*.73,c=roadX(s);
   function bank(d){return terrainH(c+d*sd,s)>tideLevel;}
   let lo=2,hi=34;if(bank(hi))continue;
   for(let j=0;j<15;j++){const m=(lo+hi)*.5;if(bank(m))lo=m;else hi=m;}
   const n=p.length/3,b=hi+.3;
   p.push(c+sd*b,tideLevel+.045,-s,c+sd*(b+1.31),tideLevel+.048,-s);
   uv.push(s*.30,0,s*.30,1);
   if(n)tri.push(n-2,n-1,n+1,n-2,n+1,n);
 }
 if(tri.length)mesh(geometry(p,null,tri,uv),seaFoam,layer);
}
tideFoam(-1);tideFoam(1);
function hullBlank(length,width){
 const p=[],uv=[],idx=[];
 for(let i=0;i<=32;i++){
   let u=i/32,z=(u-.5)*length,beam=Math.pow(Math.max(.001,Math.sin(u*Math.PI)),.66)*width,bow=Math.pow(Math.abs(2*u-1),2.8);
   const section=[[-1,.49],[-.89,.19],[-.47,-.12],[0,-.20],[.47,-.12],[.89,.19],[1,.49]];
   for(let j=0;j<7;j++){
     p.push(section[j][0]*beam,section[j][1]+.34*bow,z);uv.push(u*2,j/6);
     const n=i*7+j;if(i&&j)idx.push(n-8,n-1,n,n-8,n,n-7);
   }
 }
 return geometry(p,null,idx,uv);
}
const coastHull=hullBlank(4.85,.86);
function workingSkiff(parent,x,y,z,angle,scale){
 const b=group(parent,x,y,z,angle);b.scale.setScalar(scale);mesh(coastHull,hullBody,b);
 for(let j=-2;j<=2;j++)box(b,saltWood,0,.26,j*.75,.99,.09,.22);
 for(const sign of [-1,1]){
   let line=[];
   for(let k=0;k<=14;k++){
     let u=k/14;
     line.push([sign*Math.pow(Math.max(.001,Math.sin(u*Math.PI)),.66)*.86,.50+.34*Math.abs(2*u-1)**2.8,(u-.5)*4.85]);
   }
   pipe(b,gunnel,line,.043,28);
 }
 return b;
}
const netMat=mat("#7a8a7d",{roughness:.92});
function netRack(parent,x,y,z,w){
 const rack=group(parent,x,y,z);
 for(const side of [-1,1])rod(rack,saltWood,[side*w/2,0,0],[side*w/2,2.16,0],.067,.047);
 rod(rack,ropeTan,[-w/2,2.02,0],[w/2,2.02,0],.030);
 const at=(u,v)=>[(u-.5)*w,2.03-1.39*v-.24*Math.sin(u*Math.PI)*(.5+v),.05+.22*Math.sin(Math.PI*v)*Math.sin(Math.PI*u)];
 for(let i=0;i<15;i++)for(const sign of [-1,1]){
   const u=i/14,v=Math.min(1,(sign>0?1-u:u)*3.2);
   if(v>.01)rod(rack,netMat,at(u,0),at(u+sign*v/3.2,v),.010);
 }
 for(let i=0;i<7;i++) {const a=at(i/6,.095);oval(rack,floatCork,...a,.056,.074,.052);}
}
function bayHome(s,offset,angle,k){
 const x=roadX(s)+offset,w=2.15+shoreRand()*.55,d=2.80+shoreRand()*.69,g=group(layer,x,tideLevel,-s,angle);
 const h=2.52+shoreRand()*.38;
 for(const side of [-1,1]){
   for(const zz of [-d,0,d]){
     box(g,wetBeam,side*w*.96,.53,zz,.20,2.96,.23);
     box(g,riverStone,side*w*.96,-.62,zz,.44,.91,.40);
   }
   box(g,tarBoards,side*w,h*.52,-.33,.16,h*.97,d*1.82);
   box(g,saltWood,side*w,h+.04,0,.23,.31,2*d+.20);
 }
 box(g,tarBoards,0,1.25,-d,w*2,2.57,.19);
 box(g,wetBeam,0,h+.03,.04,2*w+.32,.30,2*d+.45);
 box(g,k%4===0?harborPlaster:boards,0,h+1.08,0,w*2,2.11,2*d-.16);
 for(const sign of [-1,1]){
   panels(g,sign*w*.48,h+1.16,d-.061,w*.73,1.16,k+3);
   box(g,saltWood,sign*w*.92,h+1.04,d+.005,.15,2.17,.14);
 }
 if(k%3===1)railing(g,0,h+.10,d+.44,w*1.96);
 const canopy=box(g,tarBoards,0,h+2.02,d+.30,w*2+.50,.13,1.07);canopy.rotation.x=.12;
 if(k%4===1)roof(g,0,h+2.22,0,d+.64,w+.78,1.84).rotation.y=Math.PI*.5;
 else roof(g,0,h+2.22,0,w+.66,d+.83,1.44+k%3*.22);
 if(k%5===2)roof(g,w*.33,h+2.14,d*.87,w*.71,1.13,.71).rotation.y=Math.PI*.5;
 for(let i=-2;i<=2;i++)box(g,timber,i*w*.4,h-.02,d+.06,.114,.38,.36);
 const boat=workingSkiff(g,.17,.07,d-.59,-.064+.15*shoreRand(),.76+.14*shoreRand());
 rod(boat,ropeTan,[.02,.76,1.91],[.88,1.13,2.20],.020);
 if(k%2===0)lantern(g,-w*.72,h-.29,d+.22,.55);
 if(k%3===1)netRack(g,-w-.82,.26,d+.02,1.59);
}
for(let k=0;k<16;k++){
 const s=1178.5+k*6.64,offset=-(31.8+3.2*Math.sin(s*.068));
 bayHome(s,offset,1.30+.11*Math.sin(k*.86),k);
}
for(const [i,s] of [1164,1173.2,1190.6,1199.7,1237.6].entries()){
 const z=roadX(s)+halfWidth(s)+4.08,home=group(layer,z,terrainH(z,s)-.06,-s,-1.21);
 box(home,boards,0,1.45,0,4.12,2.90,4.97);roof(home,0,2.99,0,2.80,3.31,1.36);
 panels(home,-.89,1.48,2.5,1.30,1.67,i);panels(home,.86,1.48,2.5,1.27,1.58,i+3);
 netRack(home,.1,.04,3.13,2.17);lantern(home,1.85,2.24,2.77,.47);
}
for(let i=0;i<10;i++){
 const s=1168+i*9.3+shoreRand()*1.7,x=roadX(s)-4.98;
 const pier=group(layer,x,tideLevel,-s,1.47+shoreRand()*.18),len=2.6+shoreRand()*2.6;
 for(let j=0;j<Math.ceil(len/.28);j++)box(pier,saltWood,0,.76,j*.28,1.34,.12,.263);
 for(const z of [.30,len*.85])for(const side of [-1,1]){
   rod(pier,wetBeam,[side*.54,-1.56,z],[side*.54,1.12,z],.087,.072);
   if(i%2===0)for(let b=0;b<3;b++)oval(pier,ropeTan,side*.54,.95+b*.046,z,.103,.029,.104);
 }
 if(i%3===0)workingSkiff(pier,1.12,.08,len*.51,-.09,1.);
 if(i%2===1)netRack(pier,0,.85,.81,1.26);
}
function blackPine(seed){
 const r=rng(seed),p=plantBuilder(),offset=r()*.65,tops=[V(0,0,0),V(.19,.95,.12),V(-.20,1.97,.21),V(-.59,2.94,.14),V(-.27,3.63,-.15),V(-.81,4.47,-.32),V(-.60,5.14,-.18)];
 for(let i=1;i<tops.length;i++)p.stick(tops[i-1],tops[i],.22*(1-i/8),.19*(1-i/8),"#685744",8);
 for(let i=0;i<18;i++){
   const k=2+Math.min(4,Math.floor(i/4)),a=i*2.39+offset,span=(1.03+r()*.98)*(1.28-.10*(k-2));
   const pivot=tops[k].clone(),tip=pivot.clone().add(V(Math.cos(a)*span,.13+r()*.61,Math.sin(a)*span));
   const elbow=pivot.clone().lerp(tip,.52).add(V(.08,-.17,.09));
   p.stick(pivot,elbow,.098*(1.1-k*.06),.063,"#63523f");p.stick(elbow,tip,.061,.026,"#675741");
   for(let n=0;n<5;n++){
     const phi=a+(n-2)*.47,w=.45+r()*.69,d=V(Math.cos(phi)*w,.13+r()*.36,Math.sin(phi)*w),q=tip.clone().add(d);
     p.stick(tip,q,.026,.006,"#6e6246",5);
     for(let j=0;j<28;j++){
       const u=r(),start=tip.clone().lerp(q,u),theta=r()*TAU,rr=r()*.47;
       start.add(V(Math.cos(theta)*rr,r()*.14,Math.sin(theta)*rr));
       p.blade(start,V(Math.cos(theta)*(.18+r()*.27),.13+r()*.24,Math.sin(theta)*(.21+r()*.32)),.053+r()*.048,["#3c5542","#53704e","#677a51","#405b4c"][j%4],.24);
     }
   }
 }
 return p.finish();
}
const pineForms=Array.from({length:5},(_,i)=>blackPine(21195+i*932));
for(let i=0;i<112;i++){
 const s=1148+shoreRand()*236,near=s>1270,sd=i%3===1?-1:1;
 const d=sd*(near?(4.1+shoreRand()*7.2):(sd<0?48+shoreRand()*34:13+shoreRand()*22));
 const x=roadX(s)+d,y=terrainH(x,s),f=.73+shoreRand()*1.03;
 if(y<tideLevel+.18||Math.abs(d)<halfWidth(s)+1.35||(s>1310&&s<1354&&(sd<0||d<11.0)))continue;
 part(layer,pineForms[i%5],forestMaterial,x,y-.06,-s,f,f*(.79+shoreRand()*.22),f).rotation.y=shoreRand()*TAU;
}
for(let i=0;i<200;i++){
 const s=1252+shoreRand()*121,d=(i%2?1:-1)*(4.10+shoreRand()*15),x=roadX(s)+d,y=terrainH(x,s);
 if(y<tideLevel-.19 || y>tideLevel+2.0)continue;
 const sc=.16+shoreRand()*.40;
 part(layer,rocks[i%4],rockM[i%3],x,y+.035,-s,1.52*sc,.59*sc,sc).rotation.y=shoreRand()*TAU;
}
// Salt-darkened boathouses sit below a second row of homes and three pine-covered headlands.
for(let i=0;i<124;i++){
  const s=1150+shoreRand()*226,portSide=zone(s,1153,1172,1281,1310);
  const edge=mix(92-12*Math.sin(s*.055),39.7+3.2*Math.sin(s*.068),portSide);
  const x=roadX(s)-edge-3.5-shoreRand()*26,y=terrainH(x,s),f=.81+shoreRand()*1.19;
  part(layer,i%4<2?pineForms[i%5]:cedarForms[i%5],forestMaterial,x,y-.08,-s,f,f,f).rotation.y=TAU*shoreRand();
}
for(let k=0;k<8;k++){
 const s=1182+k*12.3,x=roadX(s)-(43.8+3.2*Math.sin(s*.068)),y=terrainH(x,s);
 const g=group(layer,x,y-.22,-s,1.35+.39*Math.sin(k));
 box(g,k%3?tarBoards:harborPlaster,0,1.18,0,4.2,2.5,4.88);
 panels(g,.04,1.29,2.451,2.68,1.04,k+2);roof(g,0,2.51,0,2.77,3.12,1.41);
}
for(const [k,s] of [1179,1193.2,1207,1231.1,1246,1256].entries()){
 const x=roadX(s)-halfWidth(s)-.04,g=group(layer,x,terrainH(x,s),-s,axis(s)-.13);
  for(let j=0;j<11;j++)box(g,saltWood,-.51,-.055,(j-5)*.27,1.85,.13,.261);
  for(const dx of [-1.30,.21])for(const dz of [-1.26,1.26])rod(g,wetBeam,[dx,-6.65,dz],[dx,-.08,dz],.12,.105);
 for(let i=0;i<2+k%2;i++){
   const cx=-.55-i*.31,cy=.19+.38*(i%2),cz=1.04-i*.63;
   box(g,saltWood,cx,cy,cz,.57,.35,.45);
   for(let n=0;n<4;n++)box(g,wetBeam,cx,cy+.055*n-.085,cz+.23,.59,.025,.025);
 }
 for(let i=0;i<4;i++){
   const ring=mesh(new T.TorusGeometry(.22+.036*(i%2),.024,5,22),ropeTan,g);
   ring.rotation.x=Math.PI*.5;ring.position.set(-.05,.033+i*.044,-.87);
 }
 for(let i=0;i<3;i++){
   const bx=-.70+i*.29,by=.19,bz=-1.17+.12*i;
   oval(g,i%2?floatCork:paperWhite,bx,by,bz,.126,.187,.121);
   rod(g,ropeTan,[bx,by+.18,bz],[bx-.07,.40,bz+.02],.012);
 }
}
const beaconS=1339,beaconX=roadX(beaconS)-44;
const reef=group(layer,beaconX,tideLevel,-beaconS,.42);
for(let i=0;i<40;i++){
 const a=shoreRand()*TAU,r=Math.sqrt(shoreRand()),h=2.4*(1-r)+.58;
 part(reef,rocks[i%4],rockM[i%3],Math.cos(a)*8*r,.04+h*.24,Math.sin(a)*5.5*r,2.2+h,h,1.9+h*.82).rotation.y=a;
}
part(reef,pineForms[0],forestMaterial,-3.8,1.75,.04,1.,.94,1.).rotation.y=-.4;
box(reef,riverStone,1.4,1.41,0,2.88,2.31,2.79);
for(const x of [-.71,.71])for(const z of [-.68,.68])rod(reef,vermilion,[1.4+x,2.50,z],[1.4+x,6.6,z],.17,.125);
for(const h of [3.13,5.66,6.47])box(reef,wetBeam,1.4,h,0,1.91,.17,1.95);
lantern(reef,1.4,5.97,0,.94);roof(reef,1.4,6.65,0,1.69,1.72,.98,true);
const sailingBoats=[];
function coastSailer(s,d,size,yaw,index){
 const g=group(scene),h=workingSkiff(g,0,0,0,0,1.20);g.scale.setScalar(size);
 rod(h,saltWood,[0,.28,-.28],[0,5.11,-.28],.077,.041);
 rod(h,ropeTan,[0,4.80,-.28],[0,.60,2.57],.02);
 rod(h,ropeTan,[.04,4.72,-.28],[.7,.42,-1.98],.018);
 const pos=[],uv=[],idx=[];
 for(let j=0;j<=15;j++)for(let i=0;i<=19;i++){
   const u=i/19,v=j/15;
   pos.push(.20+.47*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)+.027*Math.sin(8*u*Math.PI),1.13+3.33*v+.13*Math.sin(u*Math.PI)*v, -.28+(u-.57)*(2.49-.54*v)+.21*v);
   uv.push(u,v);const k=j*20+i;if(i&&j)idx.push(k-21,k-20,k,k-21,k,k-1);
 }
 const geo=geometry(pos,null,idx,uv);mesh(geo,index===1?patchedCloth:sailcloth,h);
 const flag=geometry([0,4.97,-.28,.04,4.86,-.98,.015,4.73,-.30],null,[0,1,2]);
 mesh(flag,fadedCloth,h);
 if(index===1){
   for(let sign of [-1,1])rod(h,saltWood,[sign*.25,.65,2.15],[sign*.12,1.18,2.67],.065,.032);
   for(let j=0;j<3;j++)box(h,tarBoards,.27,.55,-1.27+j*.27,.71,.35,.24);
 }
 for(let n=0;n<=4;n++){const z=-.28+(n/4-.57)*2.27;rod(h,ropeTan,[.21,1.13,z],[.23,4.45,z+.18],.013);}
 for(const [height,width] of [[1.13,2.7],[4.48,2.14]])rod(h,saltWood,[.19,height,-.28-width*.57],[.19,height,-.28+width*.43],.041,.029);
 sailingBoats.push({g,s,d,yaw,index,geo,rest:Float32Array.from(geo.attributes.position.array)});
}
coastSailer(1308,-28,1.13,-.50,0);coastSailer(1339,-17.1,1.87,-.61,1);coastSailer(1365,-56,.90,-.32,2);
function updateCoast(t,globalZ,s){
 for(const b of sailingBoats){
   const drift=2.45*Math.sin(t*.069+b.index),station=b.s+drift;
   let dz=s-station;if(dz>L/2)dz-=L;else if(dz< -L/2)dz+=L;
   b.g.visible=Math.abs(dz)<164;if(!b.g.visible)continue;
   b.g.position.set(roadX(b.s)+b.d+1.2*Math.sin(t*.074+b.index),tideLevel+.045+.075*Math.sin(t*1.59+b.index),globalZ-s+dz);
   b.g.rotation.set(.028*Math.sin(t*.88+b.index),b.yaw+.042*Math.sin(t*.27+b.index),.041*Math.cos(t*.93+b.index),"YXZ");
   const a=b.geo.attributes.position;
   for(let i=0;i<a.count;i++){const k=i*3,v=(b.rest[k+1]-1.13)/3.46;
     a.setX(i,b.rest[k]+.083*Math.sin(t*1.75+b.rest[k+2]*4+b.index)*Math.sin(Math.PI*v));}
   a.needsUpdate=true;
 }
}

