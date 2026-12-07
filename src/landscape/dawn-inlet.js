// A cove opens west from the drawbridge. The line between the unequal stacks leads across the morning light.
const inletRand=rng(865322),tallReef={x:roadX(3053.2)-45.6,s:3053.2,h:14.0,w:6.87,d:5.47},
  lowReef={x:tallReef.x+13.1,s:3070.7,h:7.4,w:4.4,d:3.97};
const reefFocusX=(tallReef.x+lowReef.x)*.5,reefFocusS=(tallReef.s+lowReef.s)*.5,reefFocusH=inletLevel+5.9;
const seaBlend={value:0};wetShader.seaBlend=seaBlend;
const pearlSea=new T.ShaderMaterial({side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,
 fragmentShader:`varying vec3 wp;varying vec2 st;varying vec4 rr;uniform sampler2D refl;uniform float tm,seaBlend;`+shaderNoise+`
 void main(){
   if(seaBlend<.001)discard;
   float s=mod(-wp.z,7368.);
   vec2 p=vec2(wp.x,-s),viewP=wp.xz;
   vec3 view=normalize(cameraPosition-wp);float range=length(cameraPosition-wp);
   float phi=wp.x*.59+wp.z*.175-tm*1.61+.68*sin(wp.z*.083-tm*.32);
   float gust=fb(wp.xz*.054+vec2(-tm*.062,tm*.023));phi+=2.95*gust+.60*sin(wp.z*.23-wp.x*.061);
   float swell=sin(phi),crossSwell=sin(wp.z*.88-wp.x*.65+tm*1.76+gust*3.4);
   float cap=fb(wp.xz*vec2(1.97,.76)+vec2(-tm*.61,tm*.23));
   vec2 slope=vec2(.15*cos(phi)+.064*cos(wp.x*1.15+wp.z*.55-tm*2.7),.092*cos(wp.z*.88-wp.x*.65+tm*1.76));
   slope+=(vec2(cap,fb(wp.zx*1.9+vec2(tm*.33,-tm*.41)))-.5)*.35; slope+=vec2(crossSwell,-swell)*(.022+.064*gust);
   slope*=mix(1.,.27,smoothstep(68.,450.,range));
   vec3 n=normalize(vec3(slope.x,1.,slope.y)),light=normalize(vec3(-.83,.065,-.56));
   vec3 sky=texture2D(refl,clamp(rr.xy/rr.w+slope*.019,vec2(.003),vec2(.997))).rgb;
   float fres=pow(1.-abs(dot(view,n)),2.3);
   float shoreline=1.-smoothstep(7.,37.,st.x);
   vec3 deep=mix(vec3(.025,.082,.103),vec3(.014,.185,.153),shoreline);
   deep+=vec3(.011,.030,.026)*cap;
   float subsurface=fb(p*vec2(.12,.21)+vec2(tm*.024,0.));
   vec3 col=mix(deep*(.69+.57*subsurface),sky,.095+.36*fres);
   col+=vec3(.041,.081,.068)*smoothstep(.53,.72,cap)*(.7+.3*swell);
   float rad=dot(reflect(-light,n),view);
   float shelfView=smoothstep(3134.,3213.,mod(-cameraPosition.z,7368.));
   col+=vec3(2.04,.96,.30)*pow(max(.0,rad),64.)*(.63+.66*cap)*(1.-.88*shelfView);
   col=mix(col,vec3(.054,.146,.164)+vec3(.31,.22,.13)*pow(max(0.,rad),13.)*(.39+.47*gust)+vec3(.060,.082,.085)*cap,shelfView*.53);
   vec2 reefA=(p-vec2(${tallReef.x.toFixed(3)},-${tallReef.s}))/vec2(6.65,5.50);
   vec2 reefB=(p-vec2(${lowReef.x.toFixed(3)},-${lowReef.s}))/vec2(4.50,3.77);
   float rim=min((length(reefA)-1.)*5.3,(length(reefB)-1.)*3.95);
   float foam=exp(-abs(rim-.46-.72*sin(tm*1.19+.051*s))*.83)*smoothstep(.30,.67,cap);
   float pulse=.5+.5*cos(wp.x*.84+wp.z*.22-tm*1.77+gust*3.);
   float lace=fb(wp.xz*vec2(2.25,1.8)+vec2(-tm*.43,tm*.17));
   float swirl=sin(4.*atan(reefA.y,reefA.x)+.8*tm+rim*.48);
   float laceRing=exp(-abs(rim-1.55-1.1*pulse-.51*swirl)*.68)*smoothstep(.38,.69,lace);
   foam+=laceRing*(.24+.60*pulse)+.27*exp(-abs(rim-3.85-.91*swirl)*.85)*smoothstep(.52,.75,cap);
   float cape=smoothstep(3391.,3448.,s)*(1.-smoothstep(3601.,3636.,s));
   vec2 head=vec2(wp.x-(${(roadX(3562.5)-25.7).toFixed(4)}),s-3562.5);
   float wash=length(head/vec2(9.6,7.1))*7.1-7.1;
   float run=.84*sin(tm*.97-s*.092)+.64*sin(wp.x*.27+tm*.43);
   float netFoam=smoothstep(.33,.70,fb(wp.xz*1.36+vec2(-tm*.37,tm*.16)));
   float beachBand=st.x-(10.6+3.2*sin(s*.093)+.8*swell+run);
   float lip=exp(-abs(beachBand)*.61)+.51*exp(-abs(beachBand-2.8)*.81);
   float stackBreak=exp(-abs(wash-1.17-run)*.68)+.53*exp(-abs(wash-3.3-run)*.75);
   foam+=cape*(.26+.91*netFoam)*(lip+stackBreak);
   col=mix(col,col*vec3(.67,1.12,1.08)+vec3(.0,.039,.032),cape*.80*(1.-smoothstep(18.,70.,st.x)));
   float tide=st.x-(8.7+.63*swell+.58*sin(wp.z*.089)+1.86*fb(wp.xz*.37));
   foam+=exp(-abs(tide)*.75)*(.46+.54*cap)+exp(-abs(tide-1.55)*.94)*smoothstep(.44,.68,cap)*.61;
   col=mix(col,vec3(.79,.84,.73),clamp(foam*.88,0.,.90));
   col=mix(col,vec3(.52,.47,.406),.83*smoothstep(190.,1200.,range));
   gl_FragColor=vec4(col,1.);
 }`});
continuationMaterials.add(pearlSea);
{
 const p=[],uv=[],ix=[],cross=[-1420,-752,-389,-186,-119,-81,-52,-34,-21,-14,-9,-6,-3.3],rows=528;
 for(let j=0;j<=rows;j++){
   const s=2050+j*4.15,local=zone(s,2860,2941,3625,3691);
   const east=roadX(s)-(1.-local)*185;
   for(let i=0;i<cross.length;i++){
     const x=east+cross[i];p.push(x,inletLevel,-s);uv.push(roadX(s)-x,s);
     if(j&&i){const k=p.length/3-1,m=cross.length;ix.push(k-m-1,k-m,k,k-m-1,k,k-1);}
   }
 }mesh(geometry(p,null,ix,uv),pearlSea);
}
const seaCrag=mat('#c6beb0',{map:tex.column_cliff,normalMap:tex.column_cliff_n,normalScale:new T.Vector2(1.15,1.15),
 vertexColors:true,roughness:.73,side:T.DoubleSide});
seaCrag.onBeforeCompile=sh=>{
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float tideY;varying vec3 cleftP;')
   .replace('#include <project_vertex>',`vec4 vSea=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   vSea=instanceMatrix*vSea;
   #endif
   tideY=(modelMatrix*vSea).y;cleftP=position;
   #include <project_vertex>`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float tideY;varying vec3 cleftP;\n'+shaderNoise)
   .replace('#include <color_fragment>',`#include <color_fragment>
   float dry=smoothstep(-1.32,-.68,tideY+.19*sin(vMapUv.x*18.));
   diffuseColor.rgb*=mix(vec3(.39,.48,.39),vec3(.97,.91,.81),dry);
   diffuseColor.rgb+=vec3(.030,.038,.036)*(1.-dry)+vec3(.040,.044,.043)*dry;
   vec3 cp=cleftP;vec2 stoneCoord=vec2(cp.x+.48*cp.z,cp.y);
   float bedding=fb(vec2(stoneCoord.x*.56+cp.y*.26,cp.y*3.3+cp.z*.57));
   float quartz=1.-smoothstep(.012,.094,abs(bedding-.513));
   float seam=fb(stoneCoord*vec2(.62,.38)+vec2(0.,bedding*.9));
   float grit=texture2D(map,vMapUv*2.08+.42).g;
   diffuseColor.rgb*=.65+.70*seam+.28*grit;
   float brokenVein=smoothstep(.39,.68,fb(stoneCoord*1.1+vec2(.7*cp.y,0.)));
   diffuseColor.rgb+=vec3(.048,.046,.038)*quartz*brokenVein*smoothstep(.38,.69,seam)*dry;
   `);
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`vec3 nextFace=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
 float lichen=smoothstep(.23,.81,texture2D(map,vMapUv*.63).g);
 outgoingLight+=diffuseColor.rgb*(.28+.35*max(0.,nextFace.y))+.029*lichen*vec3(.83,.94,.79);
 #include <opaque_fragment>`);
};
function reefRock(info,seed){
 const g=group(layer,info.x,inletLevel,-info.s,.0),r=rng(seed),facets=38,rows=16;
 const p=[],uv=[],col=[],ix=[],shelf=[1.09,1.02,.98,.92,.94,.85,.78,.80,.70,.71,.64,.62,.55,.54,.51,.37,.18];
 const shift=r()*TAU,spine=r()-.5;
 for(let k=0;k<=rows;k++)for(let j=0;j<=facets;j++){
   const u=k/rows,a=TAU*j/facets,cs=Math.cos(a),sn=Math.sin(a);
   const wrinkle=.91+.12*Math.cos(a*3.+shift)+.14*Math.cos(a*7.+.64*shift)+.07*Math.sin(a*11.+u*1.97);
   const fissure=Math.pow(.5+.5*Math.sin(9*a+2.7*u+Math.sin(4*a)),2.4);
   const crown=u*u*(.12*Math.sin(3.*a+shift)+.14*Math.cos(2.*a-.54));
   const cliffFace=.16*Math.cos(a+.44)*Math.sin(Math.PI*u)+.13*Math.sin(4.*a+u*5.5)*u;
   const radius=shelf[k]*wrinkle*(1.+.17*fissure+crown+cliffFace);
   const x=info.w*(radius*cs+.23*u+.13*spine*u*u),z=info.d*(radius*sn-.14*u);
   const y=-.73+u*(info.h+.73)+.42*Math.sin(3*a+1.1+u*4)*Math.sin(Math.PI*u)+.17*fissure;
   p.push(x,y,z);uv.push(a*info.w*.27,y*.31+.12*Math.sin(a*3.));
   const shade=.69+.32*fissure+.16*Math.cos(a+1.0);col.push(.87*shade,.90*shade,.89*shade);
   if(k<rows&&j<facets){let n=k*(facets+1)+j;ix.push(n,n+facets+1,n+1,n+1,n+facets+1,n+facets+2);}
 }
 mesh(geometry(p,col,ix,uv),seaCrag,g);
 const top=group(g,info.w*.23+info.w*.13*spine,info.h-.06,-info.d*.14);
 const cap=part(top,rocks[2],slateBoulder,0,0,0,info.w*.21,.36,info.d*.26);cap.rotation.y=.52;
 return g;
}
reefRock(tallReef,257111);reefRock(lowReef,75204);
for(const [stack,total] of [[tallReef,12],[lowReef,8]]){
 for(let i=0;i<total;i++){
   const a=TAU*i/total,r=.66+inletRand()*.53,x=stack.x+Math.cos(a)*stack.w*r,s=stack.s+Math.sin(a)*stack.d*r,f=.7+inletRand()*1.81;
   scannedForm(wetRocks[i%6],x,inletLevel-.74*f,s,1.82*f,1.29*f,1.6*f,a);
 }
}
const oldStraw=mat('#ad8c57',{map:tex.timber,roughness:.98}),ropeSun=mat('#d6b578',{map:tex.timber,roughness:.91});
const ricePaper=mat('#f7ecd5',{side:T.DoubleSide,roughness:.89});
const tieA=V(tallReef.x+2.15,inletLevel+10.40,-tallReef.s-1.22),tieB=V(lowReef.x-.28,inletLevel+5.88,-lowReef.s+1.02);
function braidAxis(t){
 const a=tieA.clone().lerp(tieB,t);a.y-=3.31*4*t*(1-t);a.x+=.59*Math.sin(Math.PI*t);return a;
}
const normalRope=V(0,1,0).cross(tieB.clone().sub(tieA)).normalize();
for(let n=0;n<3;n++){
 const curve=[];
 for(let j=0;j<=150;j++){
   const t=j/150,a=t*TAU*15.2+n*TAU/3,q=braidAxis(t).addScaledVector(normalRope,.084*Math.cos(a));q.y+=.081*Math.sin(a);
   curve.push(q.toArray());
 }
 pipe(layer,n===1?oldStraw:ropeSun,curve,.079,175);
}
for(const [i,u] of [.15,.31,.47,.64,.83].entries()){
 const a=braidAxis(u),g=group(layer,a.x,a.y-.056,a.z,1.02-.13*i);g.scale.set(1.32,1.13,1.04);
 for(let j=0;j<9;j++){
   const theta=j*TAU/9,fall=.49+.18*Math.sin(j*1.71+i);
   rod(g,j%3?ropeSun:oldStraw,[.04*Math.cos(theta),0,.04*Math.sin(theta)],[.16*Math.cos(theta),-fall,.15*Math.sin(theta)],.029,.006);
 }
 const p=[-.10,-.16,0,.13,-.16,0,-.02,-.45,.021,.22,-.45,.033,.078,-.70,-.042,.31,-.70,-.026,.09,-1.09,.075];
 mesh(geometry(p,null,[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]),ricePaper,g);
}
for(const stack of [tallReef,lowReef]){
 const belt=[],y=stack===tallReef?10.17:5.51,r=stack===tallReef?.55:.53;
 for(let i=0;i<=52;i++){const a=i*TAU/52;
 belt.push([stack.x+stack.w*(.11+r*Math.cos(a)*(.93+.10*Math.cos(3*a))),inletLevel+y+.19*Math.sin(a+.31),-stack.s+stack.d*(-.08+r*Math.sin(a)*(.90+.09*Math.sin(a*5.)))]);}
 pipe(layer,oldStraw,belt,.127,75);
}
const peakGate=group(layer,tallReef.x+1.22,inletLevel+tallReef.h-.13,-tallReef.s-.58,.78);
const weatherStone=mat('#b2afa0',{map:tex.scan_rock_face_01_albedo,roughness:.94});
for(const sd of [-1,1]){
 rod(peakGate,weatherStone,[sd*.47,-.14,0],[sd*.44,1.57,0],.078,.068);
 box(peakGate,weatherStone,sd*.47,-.10,0,.36,.20,.35);
}
box(peakGate,weatherStone,0,1.14,.002,1.39,.102,.128);
box(peakGate,weatherStone,0,1.54,0,1.62,.15,.20);
for(let i=0;i<4;i++){
 const x=(i-1.5)*.4;const b=box(peakGate,weatherStone,x,1.64+.05*Math.abs(x),0,.422,.081,.245);
 b.rotation.z=x*.118;
}
// A collapsing wave runs around the bases and throws fine spray on the leeward side.
const breakSpray=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{clock:gorgeClock},vertexShader:cascadeVeil.vertexShader,
 fragmentShader:`varying vec2 st;varying vec3 location;uniform float clock;`+shaderNoise+`
 void main(){
 float phase=fract(clock*.176+location.z*.016),rise=smoothstep(.03,.39,phase)*(1.-smoothstep(.43,.97,phase));
 vec2 q=(st-vec2(.5,.0))*vec2(2.,1.);
 float drift=.26*(st.y*st.y);float extent=pow(max(.0,1.-abs(q.x-drift)),.72);
 float noise=fb(vec2(st.x*8.+clock*.22,st.y*9.-clock*.55)+location.z*.029);
 float rim=smoothstep(.0,.23,.83*extent*rise+.76*(noise-.44)-q.y);
 float alpha=rim*smoothstep(.26,.70,noise)*(1.-st.y)*rise*.58;
 if(alpha<.01)discard;gl_FragColor=vec4(vec3(.78,.84,.80),alpha);
 }`});
for(const [stack,count] of [[tallReef,21],[lowReef,12]]){
 for(let j=0;j<count;j++){
   const a=TAU*j/count,f=.71+.78*inletRand(),h=f*(2.05+.74*inletRand());
   const x=stack.x+Math.cos(a)*stack.w*1.02,s=stack.s+Math.sin(a)*stack.d;
   const o=part(layer,plane,breakSpray,x,inletLevel+h*.45,-s,3.2*f,h,1);o.rotation.y=1.12+a*.69;
 }
}
const bleachedWood=mat('#ae9d7d',{map:tex.timber,roughness:.90}),pitchPine=mat('#645244',{map:tex.timber,roughness:.84});
const lowDoor=mat('#312f29',{roughness:.91}),kilnEarth=mat('#afa18a',{map:tex.column_cliff,roughness:.92});
function prismBoard(parent,a,b,w,h,material){
 const delta=V(...b).sub(V(...a)),o=box(parent,material,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,delta.length()+.02);
 o.quaternion.setFromUnitVectors(V(0,0,1),delta.normalize());return o;
}
const saltShedS=3121.4,saltShedX=roadX(saltShedS)-14.4,saltDeck=inletLevel+2.38;
const saltShed=group(layer,saltShedX,saltDeck,-saltShedS,.84);
stoneBastion(saltShed,-3.5,.04,6.51,4.55,5.87,4.04,61032);
box(saltShed,kilnEarth,0,1.90,-.22,8.04,3.73,5.29);
for(const sign of [-1,1]){
 for(let k=0;k<24;k++){
   const x=-3.91+k*.341;
   box(saltShed,k%4?pitchPine:bleachedWood,x,1.38,sign*2.67-.22,.329,2.53,.084);
 }
 box(saltShed,bleachedWood,0,.30,sign*2.77-.22,8.25,.19,.16);
 box(saltShed,pitchPine,0,2.65,sign*2.77-.22,8.25,.14,.16);
}
for(const x of [-3.99,0,3.99])for(const z of [-2.89,2.47])box(saltShed,pitchPine,x,1.91,z,.21,3.82,.23);
box(saltShed,lowDoor,-1.32,1.07,2.505,2.16,2.10,.16);
box(saltShed,pitchPine,-1.32,2.18,2.59,2.44,.19,.24);
for(let j=0;j<6;j++)box(saltShed,bleachedWood,.34+j*.17,1.98,2.58,.052,1.06,.10);
for(let j=0;j<7;j++){
 const wood=box(saltShed,pitchPine,3.02+j*.12,.46+Math.sin(j)*.12,2.96,.133,.96,.13);wood.rotation.z=-.19+.053*j;
}
roof(saltShed,0,3.71,-.22,4.85,3.52,1.51);
box(saltShed,lowDoor,0,5.18,-.24,3.06,.63,1.24);
for(const side of [-1,1])for(let n=0;n<8;n++)box(saltShed,bleachedWood,-1.40+n*.40,5.19,-.24+side*.63,.07,.56,.09);
roof(saltShed,0,5.49,-.24,1.95,1.12,.47);
const brineMat=mat('#687d75',{metalness:.45,roughness:.23});
// The working terrace faces the approach. Fire is seen through the kiln mouth beneath a wide, shallow brine pan.
const ashIron=mat('#403d36',{metalness:.52,roughness:.67}),brineWarm=mat('#9b9a81',{metalness:.63,roughness:.24});
const embers=new T.MeshBasicMaterial({color:0xe2803e});
const workbench=group(saltShed,2.15,.09,3.22,-.14);
box(workbench,kilnEarth,0,.51,0,2.72,1.01,1.33);
box(workbench,lowDoor,-.12,.44,.68,1.22,.56,.078);
for(let j=0;j<14;j++){
 const a=j*2.39,coal=part(workbench,rocks[j%4],embers,-.12+.49*Math.sin(a),.23+.09*(j%3),.737,.102,.042+.032*(j%3),.052);
 coal.rotation.z=.45*Math.sin(j*1.64);
}
box(workbench,ashIron,0,1.06,0,2.88,.14,1.53);
box(workbench,brineWarm,0,1.144,0,2.64,.018,1.28);
for(const sd of [-1,1]){
 box(workbench,ashIron,0,1.18,sd*.72,2.89,.20,.095);
 box(workbench,ashIron,sd*1.39,1.18,0,.087,.20,1.47);
}
const crystallineSalt=mat('#e0e1d4',{roughness:.76}),hoopMat=mat('#86715a',{metalness:.21});
function saltBasket(parent,x,z,scale,full){
 const g=group(parent,x,.086,z);g.scale.setScalar(scale);
 const tub=mesh(new T.CylinderGeometry(.53,.42,.63,18,1,false),bleachedWood,g);tub.position.y=.32;
 for(const y of [.12,.47,.62]){
  const band=mesh(new T.TorusGeometry(.43+.11*y/.63,.027,6,23),hoopMat,g);
  band.position.y=y;band.rotation.x=Math.PI*.5;
 }
 if(full){
  const pile=mesh(new T.ConeGeometry(.45,.37,13,2),crystallineSalt,g);pile.position.y=.78;pile.rotation.z=.064;
  for(let n=0;n<10;n++){
   const a=n*2.4,r=.31*Math.sqrt((n+1)/10);
   part(g,rocks[n%4],crystallineSalt,r*Math.cos(a),.79-.25*r,r*Math.sin(a),.085,.069,.092);
  }
 }
}
saltBasket(saltShed,-3.14,3.19,1.29,true);saltBasket(saltShed,-2.15,3.45,1.05,true);
saltBasket(saltShed,-3.87,2.91,.82,false);
for(const y of [2.65,2.13])box(saltShed,bleachedWood,-1.25,y,2.66,2.46,.095,.19);
rod(workbench,bleachedWood,[1.32,.30,.64],[.67,2.62,.04],.036,.03);
const saltCrust=mat('#d1d1c2',{map:tex.column_moss,roughness:.98});
for(let j=0;j<8;j++){
 const s=3102.+j*3.49,x=roadX(s)-8.1-(j%2)*2.3;
 if(Math.abs(s-saltShedS)<6.3)continue;
 const pan=group(layer,x,inletLevel+.76,-s,.16+.24*Math.sin(j*.81));
 box(pan,stonewall,0,-.67,0,3.44,1.38,2.40);
 box(pan,brineMat,0,.06,0,3.2,.04,2.21);
 for(const sd of [-1,1]){
   box(pan,bleachedWood,0,.15,sd*1.16,3.51,.23,.16);
   box(pan,bleachedWood,sd*1.69,.15,0,.14,.23,2.32);
 }
 for(let n=0;n<6;n++)box(pan,saltCrust,(inletRand()-.5)*2.55,.096,(inletRand()-.5)*1.71,.21+.48*inletRand(),.017,.22);
}
const sawnBeam=group(layer,saltShedX+3.0,saltDeck,-saltShedS+3.55,.59);
for(let k=0;k<3;k++){
 const d=.58*k;box(sawnBeam,pitchPine,.44,.43,-d,.13,.93,.13);box(sawnBeam,pitchPine,-.44,.43,-d,.13,.93,.13);
 box(sawnBeam,bleachedWood,0,.78,-d,1.37,.11,.27);
}
for(let i=0;i<11;i++)rod(sawnBeam,bleachedWood,[-1.33,.86,-.14*i], [1.63,.86+.065*Math.cos(i*.57),-.14*i],.046,.032);
const vapourMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:gorgeClock},
 vertexShader:cascadeVeil.vertexShader,fragmentShader:`varying vec2 st;uniform float clock;`+shaderNoise+`
 void main(){float v=st.y;float drift=.20*v*v+.09*sin(6.*v-clock*.56)*v;
 float w=.07+.27*v;float body=exp(-.5*pow((st.x-.40-drift)/w,2.))*smoothstep(0.,.16,v)*(1.-smoothstep(.53,1.,v));
 float cloud=fb(vec2(st.x*5.+.28*clock,st.y*7.-clock*.57));float a=body*smoothstep(.26,.65,cloud)*.21;
 gl_FragColor=vec4(.67,.71,.68,a);}`});
for(let j=0;j<3;j++){
 const plume=part(layer,plane,vapourMat,saltShedX-.62+.11*j,saltDeck+8.15,-saltShedS-.24+.12*j,5.15,6.12,1);
 plume.rotation.y=.37+j*1.02;
}
for(let j=0;j<4;j++){
 const plume=part(workbench,plane,vapourMat,-.78+j*.48,2.01,.02*Math.sin(j),1.12,1.79,1);
 plume.rotation.y=j*.83;
}
// Timber stairs descend along the coast; undercut basalt slabs preserve the scale of the rocks offshore.
for(let j=0;j<26;j++){
 const s=3072.2+j*.43,x=roadX(3072.2)-4.37-j*.25,y=mix(roadY(3072.2)-.13,inletLevel+.28,j/25);
 box(layer,bleachedWood,x,y,-s,1.39,.20,.56);
 if(j%5===0)rod(layer,pitchPine,[x-.58,y-.12,-s],[x-.58,y+.86,-s],.061,.052);
}
for(let i=0;i<225;i++){
 const s=2910+inletRand()*264.,d=halfWidth(s)+1.30+inletRand()**1.55*16.,x=roadX(s)-d,y=terrainH(x,s);
 if(Math.abs(s-saltShedS)<10&&Math.abs(x-saltShedX)<8)continue;
 const f=.31+inletRand()**1.82*2.44,level=Math.max(inletLevel-.8*f,y-.34*f);
 if(y<inletLevel-1.44&&inletRand()<.55)continue;
 scannedForm(wetRocks[i%6],x,level,s,f*1.51,f*.79,f*1.68,i*1.71);
}
for(let j=0;j<174;j++){
 const s=2916+inletRand()*259,sd=j%11===0?-1:1,d=sd*(11.3+inletRand()**1.22*45.1),x=roadX(s)+d,y=terrainH(x,s);
 if(sd<0&&(s>2950||y<inletLevel+.58))continue;
 const f=.73+.96*inletRand();
 const pine=part(layer,pineForms[j%5],forestMaterial,x,y-.12,-s,f*1.30,f*.83,f);
 pine.rotation.y=.85+inletRand()*.96;pine.rotation.z=-.12-.11*inletRand();
}
for(let j=0;j<1500;j++){
 const s=2932+inletRand()*245,sd=j%3?1:-1,d=sd*(halfWidth(s)+.21+inletRand()**1.69*8.8),x=roadX(s)+d,y=terrainH(x,s);
 if(y<inletLevel+.51)continue;
 const f=.44+.72*inletRand();part(layer,tuftGeos[j%8],meadowMat,x,y-.03,-s,f,f*.81,f).rotation.y=j*2.4;
}
const surveyPosts=[2961.,2974.,2988.,3005.,3022.,3036.,3055.,3068.,3086.,3101.,3131.,3145.];
for(let i=0;i<surveyPosts.length;i++){
 const s=surveyPosts[i],x=roadX(s)-halfWidth(s)-.39,y=terrainH(x,s);
 if(y<=inletLevel+.1)continue;
 const g=group(layer,x,y-.07,-s,axis(s));box(g,stonewall,0,.055,0,.55,.16,.60);
 box(g,weatherStone,0,.44,0,.271,.75,.27);box(g,weatherStone,0,.80,0,.35,.10,.35);
}
// Slabs break away from each stack along separate bedding planes. The scanned faces preserve the rough edges in silhouette.
for(const [stack,seed] of [[tallReef,4852],[lowReef,9724]]){
 const r=rng(seed);
 for(let i=0;i<14;i++){
   const a=i*2.39996+r()*.29,h=stack.h*(.11+.23*r()),lev=i%3===0?.48:i%3===1?.24:.018;
   const run=stack.w*(.84-.49*lev),x=stack.x+Math.cos(a)*run,s=stack.s+Math.sin(a)*run*.79;
   const face=scanLibrary[i%3?'rock_face_01':'rock_face_02'][0];
   const edgePiece=scannedForm(face,x,inletLevel+stack.h*lev-.33*h,s,h*(.93+r()*.66),h,h*.81,Math.PI/2+a);
   edgePiece.rotation.z=.05+.19*r();
 }
}
const shoreSoil=mat('#c6bb9e',{map:tex.tidal_sand,roughness:.88,vertexColors:true,side:T.DoubleSide});
function insularHeadland(x0,s0,w,d,h,seed){
 const r=rng(seed),p=[],c=[],uv=[],ix=[],ns=66,nr=13;
 function shape(a,q){
   const edge=1.+.12*Math.sin(3*a+.77*seed)+.074*Math.cos(8*a+.27*seed);
   const x=x0+w*edge*Math.cos(a)*q,s=s0+d*Math.sin(a)*q+.21*w*Math.cos(a)*q;
   const ridge=Math.max(0.,1.-q*q),cut=.61+.45*fractal(x*.067,s*.055);
   const y=inletLevel-1.9+ridge*h*cut+(1.-q)*1.5*Math.cos(3.*a+seed);
   return [x,y,-s];
 }
 for(let j=0;j<=nr;j++)for(let i=0;i<=ns;i++){
   const a=TAU*i/ns,q=j/nr,pt=shape(a,q);p.push(...pt);
   uv.push(pt[0]*.17,-pt[2]*.17);
   const v=.29+.15*r()+.16*q;c.push(v*.77,v*.88,v*.80);
   if(i<ns&&j<nr){const k=j*(ns+1)+i;ix.push(k,k+ns+1,k+1,k+1,k+ns+1,k+ns+2);}
 }
 mesh(geometry(p,c,ix,uv),shoreSoil);
 for(let i=0;i<105;i++){
   const a=r()*TAU,q=.85*Math.sqrt(r()),[x,y,z]=shape(a,q),f=.38+r()*.60;
   if(y<inletLevel+.8 || Math.abs(x-roadX(-z))<10)continue;
   let tree=part(layer,pineForms[i%5],forestMaterial,x,y-.22,z,f*1.23,f*.92,f);tree.rotation.y=TAU*r();
 }
}
insularHeadland(-58,3187,43.,23.,13.0,825);
insularHeadland(-117,3228,37.,27.,19.2,498);
insularHeadland(-146,3251,36.,16.,11.4,746);
for(const [s,sd] of [[2961,-1],[2990,1],[3037,1],[3076,1],[3116,1],[3143,-1]]){
 const x=roadX(s)+sd*(sd>0?11.8:6.75),y=terrainH(x,s);
 if(y<inletLevel+.2)continue;
 const f=.77+.15*Math.sin(.18*s),pine=part(layer,pineForms[Math.floor(s)%5],forestMaterial,x,y-.14,-s,f*1.45,f*.98,f);
 pine.rotation.set(.041,s*.63,sd*.18);
}
const wrackMat=mat('#3e4432',{roughness:.73}),shellMat=mat('#d1c6ae',{roughness:.69,side:T.DoubleSide});
for(let i=0;i<230;i++){
 const s=2943+inletRand()*222,d=5.0+inletRand()**1.22*8.6,x=roadX(s)-d,y=terrainH(x,s);
 if(y<inletLevel-.16||y>inletLevel+1.07)continue;
 const k=.048+.09*inletRand();
 if(i%4===0){
   const twig=part(layer,rocks[i%4],shellMat,x,y+.027,-s,k*1.30,k*.43,k*.87);twig.rotation.y=i*.92;
 }else{
   const o=part(layer,rocks[i%4],wrackMat,x,y+.021,-s,k*3.73,k*.30,k*1.69);o.rotation.y=i*.83;
 }
}
