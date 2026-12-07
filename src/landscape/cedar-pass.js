// Weathered small objects keep their scale at bike speed. The big landmarks use a different silhouette in each section.
const sugiRand=rng(70984);
const copperDark=mat("#634735",{roughness:.59,metalness:.43});
const oldGold=mat("#cb9b46",{roughness:.42,metalness:.46});
const sootBeam=mat("#292c2c",{map:tex.timber,roughness:.45});
const redRails=mat("#a6422b",{roughness:.39});
const ropeStrand=mat("#b9a078",{roughness:.90});
const mossM=mat("#627148",{roughness:.95});
const paperWhite=mat("#dedacc",{roughness:.83,side:T.DoubleSide});
function paperFold(parent,x,y,z,size,tilt){
 const p=[-.09,0,0,.10,0,0,.10,-.12,.017,.045,-.12,.017,.045,-.25,.052,-.012,-.25,.052,-.012,-.38,.012,-.14,-.38,.012,-.14,-.242,.044,-.075,-.242,.044,-.075,-.112,.016,-.09,-.112,.016];
 const g=geometry(p,null,[0,1,2,0,2,11,10,3,4,10,4,9,8,5,6,8,6,7]);
 const o=part(parent,g,paperWhite,x,y,z,size,size,size);o.rotation.z=tilt;
}
function stele(p,x,y,z,size){
 const g=group(p,x,y,z);g.scale.setScalar(size);
 box(g,sill,0,.12,0,.72,.24,.64);box(g,stonewall,0,.64,0,.47,.99,.43);
 box(g,sill,0,1.19,0,.61,.18,.55);
 const o=part(g,rocks[2],mossM,.06,1.22,.04,.29,.088,.22);o.rotation.y=.63;
}
function brassBand(p,x,y,z,r){
 const m=mesh(new T.TorusGeometry(r,.018,5,26),oldGold,p);m.rotation.x=Math.PI/2;m.position.set(x,y,z);
}
function nameTablet(p,name,x,y,z,w,h){
 const label=verticalOffering(name);box(p,sootBeam,x,y,z,w+.15,h+.17,.123);
 box(p,oldGold,x,y,z+.071,w+.075,h+.077,.022);
 part(p,plane,label,x,y,z+.091,w,h,1);
}
for(let j=0;j<15;j++){
 const s=173.4+3.62*j,w=halfWidth(s)+.32+(j===0?.49:0);
 const gate=group(layer,roadX(s),roadY(s),-s,axis(s)),h=4.49+(j===0?.90:.18*Math.cos(j*.77));
 for(const sd of [-1,1]){
   const x=sd*w;
   part(gate,cylG,sill,x,.11,0,w*.083,.22,w*.083);
   brassBand(gate,x*.994,.706,0,w*.06);
   if(sd===-1 && (j===2 || j===7 || j===12)){
     const inscription=["雨余","青嵐","山月"][j===2?0:j===7?1:2];
     const marker=group(gate,x*.992,1.78,w*.061);
     box(marker,sootBeam,0,0,0,.197,.61,.043);
     part(marker,plane,verticalOffering(inscription),0,.005,.025,.158,.55,1);
     for(const end of [-1,1])oval(marker,oldGold,0,end*.274,.027,.016,.016,.009);
   }
   if(j%3===1){
     box(gate,sootBeam,sd*(w-.30),2.24,.08,.69,.082,.085);
     lantern(gate,sd*(w-.52),1.92,.09,.48);
   }
 }
 if(j===0||j===6||j===14)nameTablet(gate,["山神","瑞雲","霊山"][j===0?0:j===6?1:2],0,h*.92,.21,.40,.72);
 if(j===3||j===10){
   for(let k=0;k<30;k++){
     const a=k/30,b=(k+1)/30;
     function at(u){return [(u-.5)*w*1.70,h*.81-.35*Math.sin(Math.PI*u),.22];}
     rod(gate,ropeStrand,at(a),at(b),.051);
     if(k%5===2){const q=at(a);paperFold(gate,q[0],q[1]-.03,.23,.86,.075*Math.sin(j+k));}
   }
 }
}
for(let s=164;s<237;s+=1.12){
 const sd=sugiRand()<.60?-1:1,x=roadX(s)+sd*(halfWidth(s)+.31+sugiRand()*2.35),y=terrainH(x,s),f=.28+sugiRand()*.61;
 const stone=part(layer,rocks[Math.floor(s)%4],rockM[Math.floor(s)%3],x,y,-s,1.1*f,.64*f,.93*f);stone.rotation.y=sugiRand()*TAU;
 part(layer,rocks[Math.floor(s)%4],mossM,x,y+.39*f,-s,1.01*f,.31*f,.88*f).rotation.y=stone.rotation.y;
}
const offeringShelf=group(layer,roadX(206)-5.35,roadY(206)+.02,-206,1.11);
// A shallow chōzubachi stands between two torii. Its cut rim surrounds the basin water and a bamboo dipper.
const basinS=202.65,basinX=roadX(basinS)+halfWidth(basinS)+.91;
const chozu=group(layer,basinX,terrainH(basinX,basinS),-basinS,.13);
const basinStone=mat('#918d7c',{map:tex.granodiorite,roughness:.83});
const basinRim=[[.43,-.11],[.65,.05],[.71,.37],[.66,.53],[.53,.58],[.45,.51],[.30,.35]];
mesh(new T.LatheGeometry(basinRim.map(([r,y])=>new T.Vector2(r,y)),28),basinStone,chozu);
const basinPool=mat('#59716b',{roughness:.22,metalness:.38});
part(chozu,cylG,basinPool,0,.473,0,.462,.012,.462);
rod(chozu,ropeStrand,[-.57,.655,-.16],[.58,.61,.21],.018);
const scoop=part(chozu,cylG,timber,-.42,.67,-.13,.102,.11,.102);scoop.rotation.z=-.33;
for(let sg of [-1,1])box(offeringShelf,wetBeam,sg*1.34,.95,0,.12,1.9,.13);
for(let y of [.87,1.49]) {
 rod(offeringShelf,ropeStrand,[-1.34,y,0],[1.34,y,0],.019);
 for(let n=0;n<9;n++){
   const x=-1.16+n*.288;
   rod(offeringShelf,ropeStrand,[x,y,0],[x+.025,y-.10,.013],.008);
   const plank=box(offeringShelf,n%3?timber:gunnel,x,y-.203,.019,.197,.171,.023);
   plank.rotation.z=.12*Math.sin(n*2.41+y);
 }
}
roof(offeringShelf,0,1.98,0,1.68,.47,.36);
for(let i=0;i<10;i++){
 let s=170+i*6.0;stele(layer,roadX(s)-(halfWidth(s)+.89),terrainH(roadX(s)-4.1,s),-s,.51+(i%4)*.096);
}
// Giant sugi have fluted buttresses, a broken bark surface and a high live crown.
const barkSurface=mat("#a19582",{map:tex.timber,vertexColors:true,roughness:.93});
function cedarTrunk(seed){
 const rnd=rng(seed),p=[],indices=[],uv=[],colors=[],ribs=11,around=52,levels=26;
 const phase=Array.from({length:ribs},()=>rnd()*TAU);
 for(let j=0;j<=levels;j++){
   const v=j/levels,h=10.1*v,bend=.19*v*v;
   for(let i=0;i<=around;i++){
     const u=i/around,a=u*TAU;
     let fins=0;
     for(let k=0;k<ribs;k++){
       const delta=Math.cos(a-k*TAU/ribs-.10*Math.sin(v*4.4+phase[k]));
       fins+=Math.pow(Math.max(0,delta),90)*(.105+.48*Math.exp(-v*14));
     }
     const radius=(.55*(1-v)**.65+.055)*(1+.052*Math.sin(21*a+phase[3]+v*2.1))+fins*(1-v);
     p.push(bend+Math.sin(a)*radius,h-.075,Math.cos(a)*radius);
     uv.push(3*u,4.5*v);
     const c=new T.Color().setRGB(.44+.31*fins,.37+.26*fins,.32+.20*fins);
     c.lerp(new T.Color("#647243"),(1-smooth(.06,.32,v))*(.29+.19*Math.sin(a*4+phase[0])));
     colors.push(c.r,c.g,c.b);
     if(i&&j){const k=j*(around+1)+i;indices.push(k-around-2,k-around-1,k,k-around-2,k,k-1);}
   }
 }
 return geometry(p,colors,indices,uv);
}
const trunks=Array.from({length:4},(_,i)=>cedarTrunk(847+i*199));
for(let row=0;row<3;row++) for(let sd of [-1,1])for(let s=716+row*3+sugiRand()*3;s<815;s+=5.9+sugiRand()*2.6){
 const k=Math.floor(s)%4,d=halfWidth(s)+1.12+row*(4.6+sugiRand()*2)+sugiRand()*1.65;
 const x=roadX(s)+sd*d,y=terrainH(x,s),f=.88+sugiRand()*.60;
 if(y<waterLevel+.48)continue;
 const trunk=part(layer,trunks[k],barkSurface,x,y,-s,f,f,f);trunk.rotation.y=sugiRand()*TAU;
 part(layer,cedarForms[Math.floor(s)%5],forestMaterial,x+.12*f,y+6.55*f,-s,1.85*f,1.22*f,1.72*f).rotation.y=trunk.rotation.y;
 for(let ri=0;ri<4;ri++){
   const a=TAU*ri/4+sugiRand()*.6,rr=1.4*f,ax=x+rr*Math.cos(a),ss=s+rr*Math.sin(a);
   rod(layer,wetBeam,[x+.42*f*Math.cos(a),y+.31*f,-s-.42*f*Math.sin(a)],[ax,terrainH(ax,ss)+.05,-ss],.16*f,.014);
 }
}
for(let j=0;j<15;j++){
  const s=729+j*5.53,sd=j%3===0?1:-1,x=roadX(s)+sd*(halfWidth(s)+.77),y=terrainH(x,s);
  stoneLamp(layer,x,y-.12,-s,.86+.11*(j%4));
}
for(let i=0;i<360;i++){
 const s=722+sugiRand()*221,sd=i%3===1?-1:1,x=roadX(s)+sd*(4.15+sugiRand()*18.9),y=terrainH(x,s),f=.44+sugiRand()*.83;
 if(y<waterLevel+.2 || s>811&&s<853)continue;
 if(i%5===0)part(layer,crowns[i%4],forestMaterial,x,y,-s,f*.76,f*.71,f*.77).rotation.y=sugiRand()*TAU;
 else part(layer,ears[i%3],forestMaterial,x,y,-s,f*.85,f*.69,f).rotation.y=sugiRand()*TAU;
}
flatRibbon(797,872,s=>roadX(s)-57,s=>roadX(s)+47,waterLevel,poolMat);
function bridgeSide(s,sd,height){return [roadX(s)+sd*(halfWidth(s)-.14),roadY(s)+height,-s];}
for(let s=808;s<854;s+=1.64){
 for(let sd of [-1,1]){
   for(const [height,radius,finish] of [[.96,.095,redRails],[.49,.048,redRails],[-.36,.21,wetBeam]]){
     rod(layer,finish,bridgeSide(s,sd,height),bridgeSide(s+1.64,sd,height),radius);
   }
   const [x,y,z]=bridgeSide(s,sd,0),g=group(layer,x,y,z,axis(s));
   box(g,vermilion,0,.59,0,.152,1.14,.164);
   oval(g,copperDark,0,1.22,0,.106,.119,.105);
   brassBand(g,0,1.135,0,.088);
   if(Math.round((s-808)/1.64)%6===0){
     box(g,wetBeam,0,-3.64,0,.35,7.3,.35);
     rod(g,sootBeam,[0,-2.38,0],[0,-.32,-2.35],.13);
   }
 }
}
for(let j=0;j<90;j++){
 const s=806+sugiRand()*54,sd=j%2?-1:1,x=roadX(s)+sd*(8.0+sugiRand()*42),r=.42+sugiRand()*1.02;
 const o=part(layer,rocks[j%4],rockM[j%3],x,waterLevel-.32,-s,1.3*r,.78*r,.84*r);o.rotation.y=sugiRand()*TAU;
}
function mountainHall(parent,width,scale){
 const g=group(parent);g.scale.setScalar(scale);
 box(g,stonewall,0,.50,0,width*2+1.1,.99,5.9);
 for(let x of [-width,-width*.43,width*.43,width])for(let z of [-1.92,1.92]){
   rod(g,redRails,[x,.93,z],[x,4.92,z],.22,.195);
   brassBand(g,x,1.15,z,.23);brassBand(g,x,4.53,z,.203);
   for(let k=0;k<3;k++){
     box(g,k===1?oldGold:sootBeam,x,4.64+.17*k,z,.63+.25*k,.16,.62+.25*k);
   }
 }
 for(let j=-2;j<=2;j++){
   const x=j*width*.365;
   panels(g,x,2.79,-1.75,width*.32,2.72,j+3);
   const gild=mesh(new T.TorusGeometry(.24,.039,7,24),oldGold,g);
   gild.position.set(x,4.29,2.04);
   for(let n=0;n<5;n++){
     const a=n*TAU/5;oval(g,oldGold,x+.121*Math.sin(a),4.29+.121*Math.cos(a),2.08,.084,.098,.021);
   }
 }
 box(g,sootBeam,0,4.3,1.97,width*2+.65,.65,.15);
 for(let i=-6;i<=6;i++)box(g,i%2?plaster:oldGold,i*width/6.1,4.75,2.01,.22,.20,.51);
 roof(g,0,5.06,0,width+1.54,3.77,2.03,true);
 nameTablet(g,"杉嶺",0,4.63,2.32,.44,.81);
 for(let sd of [-1,1])lantern(g,sd*width*.66,3.79,2.09,.83);
}
const hallS=907,hallX=roadX(hallS)-16.0;
const terrace=group(layer,hallX,roadY(hallS)+3.0,-hallS,Math.PI*.46);
box(terrace,stonewall,0,-2.4,0,16.1,4.81,11.32);
mountainHall(terrace,3.32,1.19);
for(let n=0;n<15;n++){
 box(terrace,n%4===0?sill:stonewall,0,-.085-n*.20,5.61+n*.377,3.88,.21,.44);
}
for(let sd of [-1,1])for(let n=0;n<4;n++){
 stoneLamp(terrace,sd*2.41,-.08-.67*n,5.39+1.30*n,.83);
}
const frontGateS=885,threshold=group(layer,roadX(frontGateS),roadY(frontGateS),-frontGateS,axis(frontGateS));
for(let sd of [-1,1])for(let z of [-1.05,1.05]){
 const x=sd*(halfWidth(frontGateS)+.32);
 box(threshold,stonewall,x,.23,z,.90,.46,.87);
 rod(threshold,vermilion,[x,.46,z],[x,5.15,z],.28,.26);
 for(let k=0;k<3;k++)box(threshold,k===1?oldGold:sootBeam,x,4.84+k*.18,z,.68+.26*k,.16,.71+.26*k);
}
box(threshold,sootBeam,0,5.32,0,8.64,.46,2.62);
roof(threshold,0,5.66,0,5.25,2.65,1.76,true);
for(let sd of [-1,1])lantern(threshold,sd*2.66,4.51,1.16,.82);
nameTablet(threshold,"杉嶺",0,5.29,1.47,.47,1.01);
for(let s=869;s<=943;s+=7.21){
 const x=roadX(s)+halfWidth(s)+.54;stele(layer,x,terrainH(x,s),-s,.72);
}

// Break up the long slopes seen across the bridge. Leave a clearing around the hall and its steps.
const ridgeRand=rng(233716);
for (let grove=0;grove<54;grove++) {
 const center=798+ridgeRand()*155,side=grove%2?1:-1;
 const offset=side*(25+ridgeRand()*52);
 for (let j=0;j<6;j++) {
   const s=center+(ridgeRand()-.5)*19,d=offset+(ridgeRand()-.5)*15;
   const x=roadX(s)+d,y=terrainH(x,s),f=.69+ridgeRand()*1.02;
   if(y<waterLevel+.67 || Math.hypot(x-hallX,s-hallS)<17)continue;
   const shape=j%4===0?crowns[grove%4]:cedarForms[(j+grove)%5];
   part(layer,shape,forestMaterial,x,y-.09,-s,f,f*(.89+ridgeRand()*.29),f).rotation.y=ridgeRand()*TAU;
 }
}

// A three-tiered bell pagoda rises through the stand on the far bank, then drops behind the rider.
const towerStation=874,towerX=roadX(towerStation)-42;
const bellCourt=group(layer,towerX,terrainH(towerX,towerStation)-.18,-towerStation,.41);
box(bellCourt,stonewall,0,.49,0,10.2,.98,9.0);
for(let k=0;k<3;k++){
  const w=3.12-.62*k,y=1.05+k*3.78;
  box(bellCourt,sootBeam,0,y,0,w*1.94,.38,w*1.77);
  for(let sd of [-1,1])for(let z of [-w*.68,w*.68]){
    rod(bellCourt,redRails,[sd*w*.82,y,z],[sd*w*.82,y+2.68,z],.18,.15);
    box(bellCourt,oldGold,sd*w*.82,y+2.57,z,.66,.17,.67);
  }
  for(let sd of [-1,1])box(bellCourt,plaster,sd*w*.60,y+1.48,0,.13,2.29,w*.94);
  roof(bellCourt,0,y+2.71,0,w+1.69,w+1.49,1.65,true);
}
rod(bellCourt,copperDark,[0,12.75,0],[0,15.37,0],.13,.027);
for(let i=0;i<6;i++)brassBand(bellCourt,0,13.15+i*.26,0,.39-i*.046);

