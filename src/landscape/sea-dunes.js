// Coastal dunes after the karst spring. Terrain, walkers and the shoreline all
// share a rotated GSI survey of the real Horse's Back and its seasonal hollow.
const sandClock={value:0},duneRandom=rng(925511);
tex.tottori_light.colorSpace=T.NoColorSpace;tex.tottori_light.flipY=false;
const sandCommon=`
 uniform sampler2D duneGrain,duneWash,duneNormal,duneLight;
 vec2 surveyCoord(vec2 site){
  vec2 q=(site-vec2(-8.,4959.))/.62;
  return vec2((.976*q.x-.218*q.y+142.)/1920.+.5,(.218*q.x+.976*q.y-63.)/1380.+.5);
 }
 vec3 beachSand(vec3 p,vec3 normal,float compact){
  float station=mod(-p.z,7368.);vec2 plan=vec2(p.x,station),q=vec2(p.x,station-4940.);
  vec3 n=normal*inversesqrt(max(.0000001,dot(normal,normal)));if(n.y<0.)n=-n;
  vec2 survey=surveyCoord(plan);float light=texture2D(duneLight,survey).r;
  float swale=fb(q*.053),speck=texture2D(duneGrain,q*.44+vec2(.17,.41)).g;
  float grains=texture2D(duneWash,q*1.33+vec2(.24,.47)).r;
  vec3 relief=texture2D(duneNormal,q*.33+.043*swale).rgb*2.-1.;
  vec2 wind=normalize(vec2(.34,1.));
  float broad=fb(q*.25),direction=dot(q,wind)+.24*sin(q.x*.35+q.y*.025)+.51*fb(q*.12)+.058*broad;
  float bend=.40*sin(q.x*.42+q.y*.037+swale*2.)+.27*sin(.25*q.x-.29*q.y)+.34*fb(q*.18);
  float ripplePatch=smoothstep(.32,.65,fb(q*.097+vec2(28.,-4.)));
  float phase=direction*21.6+8.7*bend+1.4*sin(q.x*.85+q.y*.14+2.3*broad);
  float forks=2.2*sin(q.x*.71+.21*q.y+5.2*fb(q*.23));
  phase+=ripplePatch*forks;
  float antialias=1.-smoothstep(.8,3.2,fwidth(phase));
  float fine=phase*1.32+.95*sin(q.x*.94+q.y*.31)+broad*4.4;
  float litRipple=mix(.70*cos(phase)+.30*cos(phase*2.+.81),cos(fine),
    smoothstep(.46,.64,broad)*.61)*antialias;
  float rippleStrength=(.10+.67*smoothstep(.38,.65,swale))*(.37+.63*smoothstep(.31,.66,broad))*(1.-.57*compact);
  vec3 lightDir=normalize(vec3(-.735,.137,-.67));
  float slope=dot(n,lightDir),facing=max(0.,slope);
  float warmth=fb(q*.066+5.);
  vec3 ochre=mix(vec3(.48,.315,.170),vec3(.64,.463,.283),warmth);
  float bounce=clamp(.58+.60*dot(n,normalize(vec3(.76,.33,.54))),.20,1.3);
  vec3 cool=mix(vec3(.086,.071,.064),vec3(.315,.205,.108),.26+.50*bounce);
  float sun=light*clamp(.22+1.75*facing,0.,1.16)+.048*n.y;
  vec3 tone=cool+ochre*sun;
  tone*=.79+.33*speck+.19*grains+.056*relief.x;
  tone*=.90+.19*texture2D(duneWash,q*.24+swale*.14).r;
  tone*=1.+litRipple*rippleStrength*(.109+.150*light);
  // Delicate vertical grain runnels gather on the steep, sheltered slip face.
  float run=fb(vec2(q.x*.92+q.y*.34+.53*sin(.22*q.y),q.y*.071));
  float scree=smoothstep(.028,.21,1.-n.y);
  tone*=1.-scree*.30*smoothstep(.40,.74,run);
  float stain=fb(q*vec2(.068,.217)+.57*swale);
  tone*=.91+.15*smoothstep(.25,.74,stain);
  return tone;
 }`;
function sandUniforms(sh){
 sh.uniforms.duneGrain={value:tex.dune_grain};sh.uniforms.duneWash={value:tex.dune_wash};
 sh.uniforms.duneNormal={value:tex.dune_grain_n};sh.uniforms.duneLight={value:tex.tottori_light};
}
const windSand=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 polygonOffset:true,polygonOffsetFactor:-1.25,polygonOffsetUnits:-2,
 vertexShader:`varying vec3 wp,sandFace;void main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;sandFace=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:'varying vec3 wp,sandFace;'+shaderNoise+sandCommon+`void main(){
  float duneAt=mod(-wp.z,7368.);float duneWeight=smoothstep(4791.,4860.,duneAt)*(1.-smoothstep(5110.,5142.,duneAt));
  vec3 sand=beachSand(wp,sandFace,0.);
  if(duneWeight>.001){
    vec2 dc=surveyCoord(vec2(wp.x,duneAt));vec2 metres=(dc-.5)*vec2(1920.,1380.);
    float basin=1.-smoothstep(.83,1.19,length((metres-vec2(161.,-149.))/vec2(46.,64.)));
    float wet=basin*(1.-smoothstep(3.86,4.69,wp.y));
    sand=mix(sand,sand*vec3(.54,.60,.46),wet*.76);
    float coast=1.-smoothstep(-8.95,-7.35,wp.y);sand=mix(sand,sand*vec3(.56,.66,.69),coast*.77);
    float far=1.-exp(-pow(distance(cameraPosition,wp)*.00143,2.));
    if(!(sand.r>=0.&&sand.g>=0.&&sand.b>=0.))sand=vec3(.28,.185,.111);
    gl_FragColor=vec4(mix(min(sand,vec3(12.)),vec3(.40,.37,.32),far*.73),duneWeight);
  }else discard;
 }`});
sandUniforms(windSand);continuationMaterials.add(windSand);
// This mesh is stitched to the preceding shelf at the longitudinal boundary.
// Near the rider the survey is sampled more densely, and farther out it extends
// well past the earlier mountain terrain so the lee and shoreline remain intact.
{
 const offsets=[];
 for(let d=-630;d< -210;d+=10.5)offsets.push(d);
 for(let d=-210;d< -60;d+=3.)offsets.push(d);
 for(let d=-60;d<60;d+=1.25)offsets.push(d);
 for(let d=60;d<210;d+=3.)offsets.push(d);
 for(let d=210;d<=630;d+=10.5)offsets.push(d);
 const p=[],col=[],ix=[],count=offsets.length;
 for(let j=0;j<=172;j++){
  const s=4770+j*1.5,spread=zone(s,4770,4814,5100,5142);
  for(let i=0;i<count;i++){
   const d=offsets[i],effective=d< -149?-149+(d+149)*spread:d>135?135+(d-135)*spread:d;
   const x=roadX(s)+effective,y=terrainH(x,s),patch=fractal(x*.082,s*.079);
   p.push(x,y,-s);col.push(.067+.07*patch,.087+.09*patch,.034+.049*patch);
   if(i&&j){const n=p.length/3-1;ix.push(n-count-1,n-count,n,n-count-1,n,n-1);}
  }
 }
 const surface=geometry(p,col,ix),indicesPerRow=(count-1)*6;
 function strip(from,to){
  const g=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(surface.attributes))g.setAttribute(name,attribute);
  g.setIndex(surface.index);g.setDrawRange(from*indicesPerRow,(to-from)*indicesPerRow);return g;
 }
 // An opaque sand surface owns the depth buffer through the actual dunes.
 // The older terrain is needed only where soil and sand blend at the ends.
 const dry=new T.ShaderMaterial({side:T.DoubleSide,uniforms:windSand.uniforms,
  vertexShader:windSand.vertexShader,fragmentShader:windSand.fragmentShader});
 continuationMaterials.add(dry);
 for(const [lo,hi] of [[0,60]]){
  const shoulder=strip(lo,hi);mesh(shoulder,terrainM);mesh(shoulder,windSand);
 }
 mesh(strip(60,172),dry);
}
// Preserve the shallow wheel tracks as the gravel turns to wind-packed sand.
Object.assign(roadMat.uniforms,{duneGrain:{value:tex.dune_grain},duneWash:{value:tex.dune_wash},
 duneNormal:{value:tex.dune_grain_n},duneLight:{value:tex.tottori_light}});
roadMat.vertexShader=roadMat.vertexShader.replace('void main(){','varying vec3 roadGradeNormal;void main(){roadGradeNormal=mat3(modelMatrix)*normal;');
roadMat.fragmentShader=roadMat.fragmentShader.replace('void main(){','varying vec3 roadGradeNormal;'+sandCommon+'\nvoid main(){')
 .replace('c*=1.-frost*.33',`float driftWay=smoothstep(4799.,4865.,station)*(1.-smoothstep(5107.,5137.,station));
 if(driftWay>.001){
   vec2 q=vec2(wp.x,station-4940.);
   float wav=.016*sin(station*1.37)+.012*sin(station*.68);
   float lane=abs(abs(pathLane+wav)-.46),wheel=1.-smoothstep(.025,.135,lane);
   float compression=1.-smoothstep(.61,.96,abs(pathLane));
   vec3 surface=beachSand(wp,roadGradeNormal,compression);
   surface*=1.-(.12+.07*fb(q*.57))*compression;
   float rib=smoothstep(.24,.69,sin(station*26.2+wp.x*5.5))*(1.-smoothstep(.80,2.8,fwidth(station*26.2)));
   surface*=1.-wheel*(.09+.08*rib);
   float shade=1.-.29*exp(-wt*wt/.36-wl*wl/1.54);
   c=mix(c,surface*shade,driftWay);
 }c*=1.-frost*.33`)
 .replace('1.-exp(-.000034*dist*dist)', '(1.-driftWay)*(1.-exp(-.000034*dist*dist))');
// The water and the curtain at the seaward limit use the very same direction,
// projected water coordinates, sunset and wave phase, including at the horizon.
const marineShader=shaderNoise+`
 uniform float clock;uniform sampler2D horizonSky;
 vec3 coastView(vec3 ray){
  vec3 lamp=normalize(vec3(-.735,.107,-.67));
  vec2 uv=vec2(fract(.732+atan(ray.x,-ray.z)/6.2831853),clamp(.5+asin(clamp(ray.y,-1.,1.))/3.14159265,.014,.99));
  float sun=max(0.,dot(lamp,ray));vec3 sky=texture2D(horizonSky,uv).rgb*vec3(1.01,1.01,1.065);
  float glowBand=exp(-3.5*abs(ray.y-.055))*(.35+.65*pow(sun,3.));
  sky*=mix(vec3(.67,.76,.94),vec3(1.29,.82,.49),glowBand);
  sky+=vec3(.51,.29,.095)*pow(sun,135.)+vec3(3.8,2.40,1.03)*(1.-smoothstep(.0054,.0092,length(ray-lamp)));
  float dist=clamp((cameraPosition.y+9.415)/max(.001,-ray.y),1.,4200.);
  vec3 hit=cameraPosition+dist*ray;vec2 q=vec2(hit.x,mod(-hit.z,7368.)-4959.);
  float tide=sin(dot(q,vec2(-.59,.806))*.47-clock*.98+fb(q*.037)*2.35);
  float chop=fb(q*vec2(.48,.59)+vec2(clock*.042,-clock*.062));float far=smoothstep(175.,700.,dist);
  vec3 sea=mix(vec3(.049,.123,.147),vec3(.153,.234,.245),.23+.52*chop+.081*tide);
  sea=mix(sea,vec3(.174,.225,.239),.19+.48*far);
  float glint=pow(max(0.,dot(normalize(ray.xz),normalize(lamp.xz))),75.);
  float band=smoothstep(.62,.974,tide)*smoothstep(.40,.67,chop);
  sea+=vec3(.47,.315,.146)*glint*mix(.32+.92*chop+.30*tide,.73,far)+vec3(.10,.11,.095)*band*(1.-far);
  sea=mix(sea,vec3(.275,.267,.246),.19*far);
  return mix(sea,sky,smoothstep(-.0043,-.0019,ray.y));
 }`;
const marineUniforms={clock:sandClock,horizonSky:{value:tex.dune_sunset},coastVisibility:{value:1}};
const marineVertex=`varying vec3 surface;void main(){vec4 w=modelMatrix*vec4(position,1.);surface=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const duneSea=new T.ShaderMaterial({side:T.DoubleSide,uniforms:marineUniforms,vertexShader:marineVertex,
 fragmentShader:'varying vec3 surface;'+marineShader+`void main(){gl_FragColor=vec4(coastView(normalize(surface-cameraPosition)),1.);}`});
const marineLimit=new T.ShaderMaterial({side:T.DoubleSide,uniforms:marineUniforms,vertexShader:marineVertex,
 transparent:true,depthWrite:true,
 fragmentShader:'varying vec3 surface;uniform float coastVisibility;'+marineShader+`void main(){
 gl_FragColor=vec4(coastView(normalize(surface-cameraPosition)),coastVisibility);}`});
// Draw sea and surf only where the GSI seafloor mask meets the beach. An
// observer-local horizon cap hides the continuation of the old inland loop.
const duneHorizon=group(scene);duneHorizon.visible=false;
const marineSky=mesh(new T.SphereGeometry(840,48,24),new T.ShaderMaterial({
 side:T.BackSide,uniforms:marineUniforms,vertexShader:marineVertex,depthWrite:false,
 fragmentShader:'varying vec3 surface;uniform float coastVisibility;'+marineShader+`void main(){
   vec3 ray=normalize(surface-cameraPosition);
   if(coastVisibility<.995||ray.z>.44)discard;
   gl_FragColor=vec4(coastView(ray),1.);
 }`
}),duneHorizon);
marineSky.renderOrder=201;
{
 const p=[],ix=[],nx=104,ny=48;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const east=-1650+i*(3600/nx),shoreNorth=coastalNorth(east);
  const north=shoreNorth-5.+j/ny*1680.,[x,s]=surveyToRide(east,north);
  p.push(x,-9.415,-s);if(i&&j){const n=p.length/3-1,m=nx+1;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
 }
 mesh(geometry(p,null,ix),duneSea,duneHorizon);
}
// A depth-tested coastal curtain stops the next, inland part of the loop showing
// across the open water. Its lower edge follows the surveyed beach contour.
{
 const p=[],ix=[];
 for(let i=0;i<=200;i++){
  const e=-1650+i*17.5,n=coastalNorth(e)+2.0,[x,s]=surveyToRide(e,n);
  p.push(x,-10.15,-s,x,1090.,-s);
  if(i){const j=p.length/3-1;ix.push(j-3,j-2,j,j-3,j,j-1);}
 }
 const oceanEdge=mesh(geometry(p,null,ix),marineLimit,duneHorizon);
 oceanEdge.renderOrder=-1;
}
function coastalNorth(east){
 // Last dry 0.6 m contour, not the inland depression at the dune's foot.
 const e=clamp(east,-945,945);let n=610;
 while(n> -580&&duneSurvey(e/1920+.5,n/1380+.5)<.63)n-=4.0;
 return n+.33*(east-e);
}
const breakingSurf=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:sandClock},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform float clock;`+shaderNoise+`
 void main(){float grain=fb(vec2(st.x*1.14-clock*.082,st.y*3.3));
 float edge=abs(st.y-.48-.18*sin(st.x*.21-clock*.71)-.15*sin(st.x*.69+clock*.49));
 float alpha=(1.-smoothstep(.02,.25,edge))*smoothstep(.29,.59,grain)*(.49+.24*sin(st.x*.47-clock*.42));
 gl_FragColor=vec4(.52,.61,.61,alpha);}`});
{
 const p=[],uv=[],ix=[];
 for(let j=0;j<3;j++)for(let k=0;k<=290;k++){
  const east=-790+5.3*k,shore=coastalNorth(east)+3.4+j*7.2+1.6*Math.sin(east*.054+j);
  for(const side of [-1,1]){
   const [x,s]=surveyToRide(east,shore+side*(1.5+.17*j));p.push(x,-9.33+j*.005,-s);uv.push(east,side*.5+.5);
  }
  if(k){const n=p.length/3-1;ix.push(n-3,n-2,n,n-3,n,n-1);}
 }
 mesh(geometry(p,null,ix,uv),breakingSurf,duneHorizon);
}
const oasisWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:sandClock},
 vertexShader:`varying vec3 place;void main(){vec4 w=modelMatrix*vec4(position,1.);place=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 place;uniform float clock;`+shaderNoise+`
 void main(){vec2 q=vec2(place.x,mod(-place.z,7368.)-4940.);float reeds=fb(q*.19);
 float phase=q.y*4.2+q.x*1.42+4.1*fb(q*.47)-clock*1.32;
 float ripple=(.5+.5*sin(phase))*(1.-smoothstep(.65,2.9,fwidth(phase)));
 float f=pow(1.-abs(normalize(cameraPosition-place).y),2.7);
 vec3 c=mix(vec3(.073,.086,.050)*(.76+.53*reeds),vec3(.225,.214,.163),.21+.54*f);
 c+=vec3(.093,.078,.047)*smoothstep(.76,.994,ripple)*(.22+.79*reeds)*f;gl_FragColor=vec4(c,1.);}`});
continuationMaterials.add(oasisWater);
{
 const p=[],ix=[],segments=100,center=surveyToRide(161.,-149.),level=19.16*.70-9.48;
 p.push(center[0],level,-center[1]);
 for(let i=0;i<=segments;i++){const a=i*TAU/segments,[x,s]=surveyToRide(161.+46.*Math.cos(a),-149.+64.*Math.sin(a));
  p.push(x,level,-s);if(i)ix.push(0,i,i+1);}
 mesh(geometry(p,null,ix),oasisWater);
}
function updateSeaDunes(t,s,globalZ,weight){
 marineUniforms.coastVisibility.value=zone(s,4825,4887,5025,5080);
 marineLimit.visible=marineUniforms.coastVisibility.value>.001;
 sandClock.value=t;skyMat.uniforms.beachEvening.value=weight;
 duneHorizon.visible=weight>.015;duneHorizon.position.z=globalZ;
 marineSky.position.copy(camera.position);marineSky.position.z-=globalZ;
 if(duneHorizon.visible)for(const walker of ridgeWalkers)walker(t);
}

// The trees become wind-pruned at the edge of the sand; the interior slip face
// is deliberately bare. In the seasonal hollow the sedges follow the wet line.
for(let i=0;i<850;i++){
 const s=4785+duneRandom()*92,side=i%2?1:-1,d=side*(7.5+76*duneRandom()**1.22);
 const edge=4851+7.4*Math.sin(d*.092)+6.9*fractal(d*.079,s*.076);
 if(s>edge||duneRandom()>(1.-smooth(edge-17.,edge+1.,s))*.88)continue;
 const x=roadX(s)+d,y=terrainH(x,s),size=.59+.72*duneRandom();
 const ob=part(layer,pineForms[i%5],forestMaterial,x,y-.20,-s,1.64*size,size*.89,1.36*size);
 ob.rotation.z=-.075-.14*zone(s,4810,4843,4858,4873);ob.rotation.y=.55+.59*duneRandom();
}
const beachReedMat=mat('#f8eed9',{vertexColors:true,side:T.DoubleSide,roughness:.94});
function sedgeSpray(seed){
 const rand=rng(seed),p=[],cols=[],ix=[];
 for(let i=0;i<24;i++){
  const a=rand()*TAU,ox=(rand()-.5)*.22,oz=(rand()-.5)*.2,h=.32+.34*rand(),r=.17+.49*rand(),hue=rand();
  const base=[.074+.066*hue,.094+.060*hue,.036+.035*hue];
  for(let j=0;j<=5;j++){
   const u=j/5,reach=r*u*u,w=.015*(1.01-u*.97),y=h*(1.51*u-.75*u*u);
   for(const side of [-1,1]){
    p.push(ox+Math.cos(a)*reach+side*w*Math.sin(a),y,oz+Math.sin(a)*reach-side*w*Math.cos(a));
    cols.push(base[0]+.20*u**2,base[1]+.17*u**2,base[2]+.058*u);
   }
   if(j){const k=p.length/3-1;ix.push(k-3,k-2,k,k-3,k,k-1);}
  }
 }
 return geometry(p,cols,ix);
}
const sedges=Array.from({length:5},(_,i)=>sedgeSpray(5377+i*179));
for(let i=0;i<2750;i++){
 const s=4810+199*duneRandom(),d=(i%3===0?1:-1)*(3.7+duneRandom()**1.06*104.),x=roadX(s)+d;
 const xy=duneSurveyUV(x,s),e=(xy[0]-.5)*1920,n=(xy[1]-.5)*1380,y=terrainH(x,s);
 const basin=Math.hypot((e-161.)/46.,(n+149.)/64.),clump=fractal(x*.23,s*.16);
 const low=s<4867?1.-smooth(4841,4871,s):0.;
 const bank=(1.-smooth(.81,1.26,basin))*zone(y,3.90,4.10,4.60,5.10);
 if(duneRandom()>Math.max(low*.58,bank*.93)||clump<.41)continue;
 const sc=.58+.75*duneRandom();part(layer,sedges[i%5],beachReedMat,x,y-.04,-s,sc,sc,sc).rotation.y=duneRandom()*TAU;
}
// A low, porous brush fence arrests the sand near the last black pines.
const windPosts=mat('#786448',{map:tex.jukai_bark}),osier=mat('#aa9165',{map:tex.timber});
for(const [s0,side,length] of [[4833,-1,17],[4845,1,13],[4859,-1,11]]){
 let prev=null;
 for(let j=0;j<=length;j++){
  const s=s0+j*.97,d=side*(8.8+1.39*Math.sin(j*.17)),x=roadX(s)+d,y=terrainH(x,s);
  const a=V(x,y,-s),b=a.clone().add(V(.075,.73+.17*duneRandom(),.085));
  rod(layer,windPosts,a.clone().add(V(0,-.13,0)).toArray(),b.toArray(),.041,.032);
  if(prev){
   for(let k=0;k<6;k++){
    const f=(k+.46)/6,pt=prev.clone().lerp(a,f),top=pt.clone().add(V(.12+.07*duneRandom(),.48+.28*duneRandom(),.06));
    rod(layer,osier,pt.toArray(),top.toArray(),.017,.0085);
   }
   for(const h of [.21,.41])rod(layer,osier,prev.clone().add(V(.04,h,0)).toArray(),a.clone().add(V(.05,h+.014,0)).toArray(),.015);
  }prev=a;
 }
}
function ridgePoint(n){
 let highest=-1,east=0;
 for(let e=8.;e<=247.;e+=2.4){
  const height=duneSurvey(e/1920.+.5,n/1380.+.5);
  if(height>highest){highest=height;east=e;}
 }
 return surveyToRide(east,n);
}
// Spindrift lifts off the lip in short patches. The base is fitted to the
// measured surface at each cross-section, so the sheets follow the crest.
{
 const drift=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock:sandClock},
  vertexShader:`varying vec2 sheet;void main(){sheet=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:'varying vec2 sheet;uniform float clock;'+shaderNoise+`void main(){
   float stream=fb(vec2(sheet.x*.57-clock*.42,sheet.y*2.5+.14*clock));
   float gust=fb(vec2(sheet.x*.13-clock*.21,2.2));
   float mist=smoothstep(.33,.70,stream)*smoothstep(.36,.70,gust);
   gl_FragColor=vec4(.77,.54,.30,.16*mist*(1.-smoothstep(.14,1.,sheet.y)));
  }`});
 const p=[],uv=[],ix=[];
 for(const [start,end] of [[-163,-136],[-122,-88],[-68,-46],[-25,6],[14,39],[45,58]]){
  for(let j=start;j<=end;j++){
   const [x,s]=ridgePoint(j),h=terrainH(x,s),spread=.55+.45*Math.sin(j*.34);
   const k=p.length/3;
   p.push(x,h-.09,-s,x+.86+.50*spread,h+.29+.54*spread,-s+.15);
   uv.push(j,0,j,1);if(j>start)ix.push(k-2,k-1,k+1,k-2,k+1,k);
  }
 }
 mesh(geometry(p,null,ix,uv),drift,duneHorizon);
}
const bootTrace=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 vertexShader:`varying vec2 sole;void main(){sole=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 sole;void main(){
 vec2 q=sole*2.-1.;float toe=length((q-vec2(.025,.29))/vec2(.74,.68)),heel=length((q-vec2(-.07,-.55))/vec2(.57,.33));
 float edge=min(toe,heel);if(edge>1.)discard;float s=smoothstep(.39,.91,edge);
 vec3 color=mix(vec3(.065,.053,.043),vec3(.43,.30,.16),s*smoothstep(-.03,.58,q.x+.4*q.y));
 gl_FragColor=vec4(color,.49*(1.-smoothstep(.69,1.,edge)));}`});
continuationMaterials.add(bootTrace);
{
 const p=[],uv=[],ix=[];
 function trail(a,b,bow,phase){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),count=Math.ceil(length/.67),ux=dx/length,uz=dz/length;
  for(let i=0;i<=count;i++){
   const f=i/count,offset=bow*Math.sin(Math.PI*f)+.36*Math.sin(f*16.+phase)+(i%2?-.091:.091);
   const x=mix(a[0],b[0],f)-offset*uz,s=mix(a[1],b[1],f)+offset*ux,d=x-roadX(s);
   if(Math.abs(d)<4.16)continue;
   const row=p.length/3;for(const [side,end] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const px=x+side*.12*uz+end*.193*ux,ps=s-side*.12*ux+end*.193*uz;
    p.push(px,terrainH(px,ps)+.055,-ps);uv.push((side+1)/2,(end+1)/2);
   }ix.push(row,row+1,row+3,row,row+3,row+2);
  }
 }
 for(const [n,ofs,bow] of [[-137,61,4.2],[-86,63,-2.8],[-23,52,3.8],[23,31,1.3]]){
  const top=ridgePoint(n),floor=surveyToRide(168.+ofs,n-13.);trail(floor,top,bow,.48*n);
  const diagonal=ridgePoint(n+22.);trail(top,diagonal,1.3,n);
 }
 mesh(geometry(p,null,ix,uv),bootTrace);
}
const ridgeWalkers=[];
{
 const jeans=mat('#393c3d'),skin=mat('#b59778'),hat=mat('#b7ac8c'),packs=mat('#4e5350');
 const coats=['#656453','#9b5342','#495b67','#aaa18c','#5a6263','#757345'].map(x=>mat(x));
 const sites=[[-168,1,1.03],[-162,1,.94],[-130,0,.98],[-105,1,1.06],[-99,1,.90],[-67,0,1.],[5,1,1.02],[37,0,.96],[55,1,.99]];
 for(let j=0;j<sites.length;j++){
  const [n,moving,scale]=sites[j],home=ridgePoint(n),ahead=ridgePoint(n+9.),cross=j===2?4.6:j===5?6.4:0.;
  const a=[home[0]+cross,home[1]],b=[ahead[0]+cross,ahead[1]];
  if(Math.min(Math.abs(a[0]-roadX(a[1])),Math.abs(b[0]-roadX(b[1])))<5.1)continue;
  const groupW=group(duneHorizon),coat=coats[j%coats.length];groupW.scale.setScalar(scale);
  oval(groupW,coat,0,1.11,0,.203,.354,.146);oval(groupW,skin,0,1.59,-.035,.105,.134,.119);
  if(j%3!==1){oval(groupW,hat,0,1.68,-.034,.135,.058,.148);oval(groupW,hat,0,1.655,-.061,.164,.015,.184);}
  oval(groupW,packs,0,1.20,.131,.149,.228,.104);
  const limbs=[];
  for(const sign of [-1,1]){
   const leg=group(groupW,sign*.088,.875,0);rod(leg,jeans,[0,0,0],[0,-.407,.025],.080,.058);
   const knee=group(leg,0,-.407,.025);rod(knee,jeans,[0,0,0],[0,-.377,0],.059,.041);
   oval(knee,jeans,0,-.381,-.054,.063,.052,.119);
   const arm=group(groupW,sign*.168,1.337,0);rod(arm,coat,[0,0,0],[sign*.045,-.255,.018],.065,.049);
   rod(arm,coat,[sign*.045,-.255,.018],[sign*.057,-.469,-.057],.050,.036);
   oval(arm,skin,sign*.056,-.488,-.064,.039,.050,.04);limbs.push([leg,knee,arm,sign]);
  }
  ridgeWalkers.push(t=>{
   const u=clamp((wrap(t,lapSeconds)-808.)/40.,0,1),f=moving?u:0;
   const x=mix(a[0],b[0],f),s=mix(a[1],b[1],f),beat=t*4.01+j*1.77;
   groupW.position.set(x,terrainH(x,s)+.022+.031*moving*Math.abs(Math.cos(beat)),-s);
   groupW.rotation.y=moving?Math.atan2(a[0]-b[0],b[1]-a[1]):-.61+j*.52;
   for(const [leg,knee,arm,sign] of limbs){
    const phase=Math.sin(beat)*sign*moving;leg.rotation.x=.28*phase;knee.rotation.x=.20*Math.max(phase,0.);
    arm.rotation.x=-.32*phase-(moving?0:(sign>0?.91:.44));
   }
  });
 }
}
