// The coastal road crosses a forested watershed and descends past altered volcanic ground to an enclosed lake.
const ashRand=rng(448759), ashTerrainProgram=terrainM.onBeforeCompile;
terrainM.onBeforeCompile=function(sh){
 ashTerrainProgram.call(this,sh);
 sh.uniforms.ashSeam={value:tex.arch_seam};sh.uniforms.ashTuff={value:tex.arch_face};sh.uniforms.ashSilt={value:tex.tidal_sand};
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D ashSeam,ashTuff,ashSilt;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
 float aStation=mod(-wp.z,7368.);float clearing=smoothstep(3664.,3734.,aStation)*(1.-smoothstep(3944.,4012.,aStation));
 if(clearing>.001){
  vec2 terrainCoord=vec2(wp.x+.28*wp.y,wp.z-.38*wp.y);
  float sediment=fb(terrainCoord*vec2(.094,.053)+vec2(.18*wp.y,0.));
  float veins=fb(terrainCoord*vec2(.173,.052)+sediment*2.4);
  vec3 ashGrain=texture2D(ashSeam,terrainCoord*.20).rgb, basaltGrain=texture2D(ashTuff,terrainCoord*.28+.17).rgb;
  float pale=smoothstep(.31,.59,sediment+.13*sin(wp.x*.29+wp.y*.68+veins*3.));
  vec3 ochre=mix(vec3(.236,.078,.034),vec3(.554,.265,.088),veins);
  vec3 crust=mix(ochre,vec3(.65,.59,.47),pale)*(.60+.86*ashGrain+.45*basaltGrain);
  float sulfur=smoothstep(.53,.69,veins)*smoothstep(.47,.65,sediment);
  crust=mix(crust,vec3(.55,.43,.118)*(.71+.58*ashGrain),sulfur*.76);
  float whiteShore=smoothstep(3787.,3828.,aStation)*(1.-smoothstep(13.,19.8,wp.y+.94*(sediment-.5)));
  float lee=fb(terrainCoord*vec2(.37,.115)+vec2(veins,sediment)*3.9);
  vec3 glassSand=mix(vec3(.47,.46,.39),vec3(.77,.73,.65),smoothstep(.32,.63,lee))*(.53+.86*texture2D(ashSilt,terrainCoord*.42).rgb+.15*veins);
  float slim=smoothstep(8.30,9.2,wp.y+.17*veins);
  crust=mix(crust,glassSand*(.64+.36*slim),whiteShore);
  float edge=smoothstep(26.,43.,wp.y+8.*sediment);
  diffuseColor.rgb=mix(diffuseColor.rgb,crust,clearing*(1.-edge*.97));
 }
 #include <roughnessmap_fragment>`);
};
terrainM.customProgramCacheKey=()=> 'mineral shore 20';
function ashLakeWidth(s){
 return (150.+19.*Math.sin((s-3822)*.016)+10.6*Math.sin(s*.032))*zone(s,3764,3822,3939,3991);
}
function ashFarBank(s){return ashCoastX(s)-ashLakeWidth(s);}
function ashRimHeight(s,d){
 const p=fractal(s*.019,d*.058),saddles=20.+15.*Math.sin(s*.020+.61)+11.*Math.sin(s*.046-.76)+10.*p;
 const taper=zone(s,3750,3806,3963,4021),shore=ashLakeY-2.5+1.93*smooth(0,6,d);
 return shore+taper*(smooth(4.,56.,d)*(7.+4.74*p)+smooth(28.,102.,d)*(saddles+12.9*p)+smooth(60.,116.,d)*9.-smooth(105.,185.,d)*(28.+10.*p));
}
const ashRimMat=mat('#afbca6',{vertexColors:true,side:T.DoubleSide,roughness:.98});
ashRimMat.onBeforeCompile=sh=>{
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 ridgeW;').replace('#include <begin_vertex>','#include <begin_vertex>\nridgeW=position;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 ridgeW;\n'+shaderNoise)
 .replace('#include <color_fragment>','#include <color_fragment>\nfloat trees=fb(ridgeW.xz*.59+ridgeW.y*.33);diffuseColor.rgb*=.71+.69*trees;');
};
{
 const pos=[],c=[],ix=[],steps=69,cols=19;
 for(let j=0;j<=steps;j++){
  const s=3749+j*4.03;
  for(let k=0;k<=cols;k++){
   const d=-5.+k*9.35,x=ashFarBank(s)-d,y=ashRimHeight(s,d),n=fractal(x*.083,s*.076);
   pos.push(x,y,-s);const land=smooth(2.,20.,d),high=smooth(37.,65.,y);
   c.push(mix(.46,.052+.080*n,land)+.046*high,mix(.48,.087+.143*n,land)+.047*high,mix(.38,.049+.071*n,land)+.058*high);
   if(j&&k){const i=pos.length/3-1;ix.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}
  }
 }
 continuationMaterials.add(ashRimMat);mesh(geometry(pos,c,ix),ashRimMat);
}
// The basin is enclosed. Trace the actual near shore and distant rim so reflected land follows the camera
// at low grazing angles, including when the sea and road reflection pass is aimed in another direction.
const ashProbe=(()=>{
 const nx=192,ns=224,data=new Uint8Array(nx*ns*4);
 for(let j=0;j<ns;j++)for(let i=0;i<nx;i++){
  const x=-390+(i+.5)*510/nx,s=3580+(j+.5)*480/ns,k=ashFarBank(s)-x;
  const near=x>roadX(s)-149&&x<roadX(s)+135?terrainH(x,s):ashLakeY-4.5;
  const rim=s>=3749&&s<=4027&&k>=-5&&k<=170?ashRimHeight(s,k):ashLakeY-4.5;
  const y=Math.max(near,rim),forest=rim>near?smooth(4.,23.,k):smooth(16.,37.,y);
  const index=(j*nx+i)*4;
  data[index]=Math.round(255*Math.max(0,Math.min(1,(y+12)/118)));
  data[index+1]=Math.round(255*forest);data[index+2]=Math.round(255*fractal(x*.094,s*.073));data[index+3]=255;
 }
 const texture=new T.DataTexture(data,nx,ns);texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;
 texture.generateMipmaps=false;texture.needsUpdate=true;return texture;
})();
const ashGlass=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...wetShader,ashRelief:{value:ashProbe},ashSky:{value:tex.ravine_dawn}},vertexShader:wetVert,
 fragmentShader:`varying vec3 wp;varying vec2 st;uniform sampler2D ashRelief,ashSky;uniform float tm;`+shaderNoise+`
 void main(){
  float d=length(cameraPosition-wp);vec2 p=wp.xz;
  vec2 local=vec2(p.x,mod(p.y+3900.,7368.));
  float wind=fb(local*.077+vec2(-tm*.052,tm*.028));
  vec2 wave=local*vec2(.44,1.22)+vec2(wind*2.8-tm*.28,wind*2.12-tm*.19);
  vec2 slope=.012*vec2(fb(wave+.18)-fb(wave-.18),fb(wave+vec2(.21,-.17))-fb(wave-vec2(.21,-.17)));
  slope*=mix(1.,.22,smoothstep(24.,190.,d));vec3 n=normalize(vec3(slope.x,1.,slope.y)),eye=normalize(cameraPosition-wp);
  float edge=max(.0,min(st.x,st.y));float deep=smoothstep(.8,26.,edge+.71*sin(p.y*.53)+wind);
  vec3 bed=mix(vec3(.274,.447,.373),vec3(.018,.202,.194),deep);
  bed=mix(bed,vec3(.026,.126,.162),smoothstep(27.,85.,edge)*(.76+.22*wind));
  float lens=pow(1.-max(.01,dot(eye,n)),2.28);
  vec3 ray=reflect(-eye,n);
  vec2 skyUv=vec2(fract(.659+atan(ray.x,-ray.z)/6.2831853),clamp(.441+asin(clamp(ray.y,-1.,1.))/3.14159265,.02,.985));
  vec3 env=texture2D(ashSky,skyUv).rgb*vec3(.86,.97,1.03);
  vec2 bearing=normalize(ray.xz+vec2(.00001));
  float skyline=-.22;
  vec3 bank=vec3(.11,.168,.138);
  for(int i=0;i<19;i++){
   float v=(float(i)+.44)/19.,travel=2.+(.24*v+.76*v*v)*340.;
   vec2 at=wp.xz+bearing*travel;vec2 rel=vec2((at.x+390.)/510.,(mod(-at.y,7368.)-3580.)/480.);
   if(rel.x<0.||rel.y<0.||rel.x>1.||rel.y>1.)continue;
   vec3 ground=texture2D(ashRelief,rel).rgb;
   float elevation=(118.*ground.r-12.-wp.y)/travel;
   vec2 margin=min(rel,1.-rel);
   elevation=mix(-.22,elevation,smoothstep(.0,.046,min(margin.x,margin.y)));
   if(elevation>skyline){
    skyline=elevation;bank=mix(vec3(.23,.244,.207),vec3(.108,.174,.152),ground.g)*(.83+.29*ground.b);
    bank=mix(bank,vec3(.29,.38,.40),.53*smoothstep(70.,320.,travel));
   }
  }
  float land=1.-smoothstep(skyline-.13,skyline+.13,ray.y/max(.01,length(ray.xz)));
  env=mix(env,bank,land);
  vec3 waterSky=mix(vec3(.137,.265,.274),clamp(env,vec3(.05),vec3(.54)),.43);
  vec3 col=mix(bed*(.88+.20*wind),waterSky,.18+.42*lens);
  float capillary=fb(wave*vec2(1.06,2.4)+vec2(wind*3.7,tm*.15));
  col+=vec3(.019,.035,.032)*smoothstep(.47,.76,capillary)*(1.-smoothstep(34.,128.,d));
  float ripple=exp(-abs(edge-.53-.19*sin(tm*1.49+p.y*.54))*4.1);
  col+=vec3(.19,.19,.12)*ripple*(.35+.55*wind);
  col=mix(col,vec3(.29,.39,.42),.43*smoothstep(129.,354.,d));gl_FragColor=vec4(col,1.);
 }`});
continuationMaterials.add(ashGlass);
{
 const p=[],uv=[],ix=[],cols=21;
 for(let j=0;j<=125;j++){
   const s=3765.+j*1.78,near=ashCoastX(s)+2.16,width=ashLakeWidth(s)+4.78;
   for(let i=0;i<=cols;i++){const k=i/cols,x=near-width*k;p.push(x,ashLakeY,-s);uv.push(k*width-2.16,(1.-k)*width-2.61);
     if(i&&j){const n=p.length/3-1;ix.push(n-cols-2,n,n-cols-1,n-cols-2,n-1,n);}
   }
 }
 mesh(geometry(p,null,ix,uv),ashGlass);
}
// Shade the exposed cones with photographs of mineral fractures, then break the skyline with detached blocks.
const ashFumaroleMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{face:{value:tex.arch_face},quartz:{value:tex.arch_seam}},
 vertexShader:`varying vec3 w;varying vec3 nnorm;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nnorm=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 w,nnorm;uniform sampler2D face,quartz;`+shaderNoise+`
 void main(){
  vec3 n=normalize(nnorm),weight=pow(abs(n),vec3(3.));weight/=max(.001,weight.x+weight.y+weight.z);
  vec2 a=vec2(w.z+w.y*.20,w.y-w.z*.13)*.31,b=w.xz*.37,c=vec2(w.x+w.y*.25,w.y-w.x*.19)*.30;
  vec3 dark=texture2D(face,a).rgb*weight.x+texture2D(face,b).rgb*weight.y+texture2D(face,c).rgb*weight.z;
  vec3 chalk=texture2D(quartz,a*.77+.25).rgb*weight.x+texture2D(quartz,b*.86).rgb*weight.y+texture2D(quartz,c*.79).rgb*weight.z;
  float split=fb(vec2(w.z*.19+w.x*.21,w.y*.52+w.x*.14));
  float patina=smoothstep(.34,.63,split+.11*sin(w.y*.77+w.x*.14));
  vec3 color=mix(dark*vec3(1.74,1.17,.77)+vec3(.062,.031,.019),chalk*vec3(1.13,1.01,.77)+vec3(.080,.073,.049),patina);
  float bright=smoothstep(.49,.70,fb(a*.41+split*1.3))*smoothstep(.02,.77,n.y+.24);
  color=mix(color,vec3(.53,.405,.094)*(.65+.63*chalk),bright*.57);
  float cracks=fb(w.xz*.87+w.y*vec2(.67,-.71))+ .23*fb(vec2(w.z*.47+w.y*.49,w.x*.41+w.y*1.43));
  color*=mix(.63,1.14,smoothstep(.43,.72,cracks))*(.64+.23*max(n.y,0.)+.84*max(dot(n,normalize(vec3(-.65,.59,-.47))),0.));
  gl_FragColor=vec4(mix(color,vec3(.39,.43,.44),.47*smoothstep(60.,235.,distance(w,cameraPosition))),1.);
 }`});
continuationMaterials.add(ashFumaroleMat);
function ashOutcrop(s,d,width,height,depth,seed){
 const cx=roadX(s)+d,base=terrainH(cx,s),r=rng(seed),p=[],ix=[],sides=31,rows=12;
 const angle=r()*TAU,lean=(r()-.5)*width*.53,bend=(r()-.5)*depth*.36;
 for(let k=0;k<=rows;k++)for(let j=0;j<=sides;j++){
  const v=k/rows,a=j/sides*TAU,u=.74+.18*Math.cos(3*a+angle)+.073*Math.sin(7*a-.74*angle)+.047*Math.sin(a*11+v*3.1);
  const core=(1.22-v*.41-v*v*.41)*u;
  const step=.088*Math.sin(v*8.4+1.12*Math.sin(3*a+angle))+.093*(fractal((j%sides)*.42,k*.38)-.5);
  const radius=core+step;
  const x=cx+width*Math.cos(a)*(radius+.076*Math.sin(a*5.3+v*3.0))+lean*v,s1=s+depth*Math.sin(a)*radius+bend*v;
  const root=Math.min(terrainH(x,s1)-1.15,base-1.4);
  const top=mix(root,base+height*.86,v)+v*v*(.10*height*Math.cos(2*a+angle)+.066*height*Math.sin(5*a+.19));
  p.push(x,top,-s1);
  if(k&&j){const m=p.length/3-1,l=sides+1;ix.push(m-l-1,m,m-l,m-l-1,m-1,m);}
 }
 const last=p.length/3;p.push(cx+lean,base+height*.906,-s-bend);
 for(let j=0;j<sides;j++)ix.push(rows*(sides+1)+j,last,rows*(sides+1)+j+1);
 const gm=geometry(p,null,ix);mesh(gm,ashFumaroleMat);
}
const ashFracture=mat('#cdbda4',{map:tex.arch_face,roughness:.94}),ashIvory=mat('#d9cbb4',{map:tex.arch_seam,roughness:.96});
for(const [s,x,w,h,z] of [[3686,-23,7.4,5.1,6.36],[3711,-17,4.2,4.4,5.3],[3725,-29,7.5,8.3,5.1],[3730,-32,3.8,11.1,3.6],[3738,-19,3.5,4.7,5.5],[3751,8.6,3.6,5.9,4.31],[3766,-23,6.1,6.3,4.8],[3771,-25,3.86,8.62,3.8],[3785,-16.5,4.1,5.7,5.1],[3801,13.1,5.1,4.9,4.33],[3822,18.8,5.2,4.6,4.4],[3895,12.4,3.2,4.3,3.9]]){
 ashOutcrop(s,x,w,h,z,Math.floor(s*97));
 const fall=rng(Math.floor(37*s));
 for(let j=0;j<45;j++){
  const a=fall()*TAU,rad=.69+fall()*.92,ss=s+Math.sin(a)*z*rad,d=x+Math.cos(a)*w*rad;
  if(Math.abs(d)<4.35)continue;
  const xx=roadX(ss)+d,y=terrainH(xx,ss),scale=.15+fall()**2*1.68;
  if(y<ashLakeY-.23&&s>3789)continue;
  const o=scannedForm(wetRocks[j%wetRocks.length],xx,y-.29*scale,ss,scale*1.74,scale*.88,scale*1.16,fall()*TAU);
  o.material=j%3===1?ashFracture:ashIvory;o.rotation.z=(fall()-.5)*.43;
 }
}
const ashSteam=new T.ShaderMaterial({side:T.FrontSide,transparent:true,depthWrite:false,
 uniforms:{clock:gorgeClock},vertexShader:`varying vec3 localV,eyeLocal;varying float shift;
 void main(){vec4 w=modelMatrix*vec4(position,1.);localV=position;eyeLocal=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;shift=mod(modelMatrix[3].z,41.75);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 localV,eyeLocal;varying float shift;uniform float clock;`+shaderNoise+`
 void main(){
  vec3 dir=normalize(localV-eyeLocal),inv=1./(dir+vec3(.00001)),a=(-.5-eyeLocal)*inv,b=(.5-eyeLocal)*inv;
  vec3 small=min(a,b),large=max(a,b);float start=max(0.,max(small.x,max(small.y,small.z))),end=min(large.x,min(large.y,large.z));
  if(end<=start)discard;
  float acc=0.,inc=(end-start)/15.;float phase=clock*.48+shift,dither=hh(gl_FragCoord.xy)*.66;
  for(int j=0;j<15;j++){vec3 q=eyeLocal+dir*(start+(float(j)+.18+dither)*inc);
   float h=q.y+.5,w=.043+.257*h;
   vec2 bend=vec2(-.30*h*h+.092*h*sin(phase*.70+8.*h),.166*h*sin(phase*.55+h*5.));
   vec2 u=(q.xz-bend)/w;float core=exp(-1.74*dot(u,u));
   float veil=fb(q.xz*9.2+vec2(q.y*4.1+shift, -phase*1.31))+ .32*fb(q.xy*11.+vec2(phase*.27,-phase));
   float dens=core*smoothstep(.40,.77,veil)*(1.-smoothstep(.41,1.,h))*smoothstep(.0,.06,h);
   acc+=dens*inc*5.3;
  }
  float alpha=1.-exp(-acc);if(alpha<.007)discard;vec3 col=mix(vec3(.48,.50,.48),vec3(.92,.93,.86),.50+.42*alpha);
  gl_FragColor=vec4(col,alpha*.86);
 }`});
continuationMaterials.add(ashSteam);
const ashMouth=new T.MeshBasicMaterial({color:0x302c26}),ashLip=mat('#ada05c',{map:tex.arch_seam,roughness:.97});
const ashVents=[[3708,-13,3.7,9.3],[3726,-18.6,4.2,11.7],[3738,9.1,3.6,9.1],[3752,-17.2,5.2,14.6],[3760,-38.,6.6,15.2],[3774,-12.1,4.9,11.9],[3785,15.4,4.1,9.6],[3797,12.3,3.2,6.7]];
for(const [s,d,w,h] of ashVents){
 const x=roadX(s)+d,y=terrainH(x,s),steam=part(layer,boxG,ashSteam,x,y+h*.405-.23,-s,2.21*w,h*.81,w*1.77);steam.renderOrder=3;
 const mouth=oval(layer,ashMouth,x,y+.058,-s,w*.184,.052,w*.24);mouth.rotation.z=.050;
 for(let j=0;j<17;j++){
   const a=j*TAU/17,size=.24+ashRand()*.34,ox=x+w*.235*Math.cos(a),ss=s+w*.29*Math.sin(a);
   const o=part(layer,rocks[j%4],ashLip,ox,terrainH(ox,ss)-size*.12,-ss,size*1.5,size*.73,size);o.rotation.y=a;
 }
}
for(let i=0;i<510;i++){
 const s=3688.+ashRand()*137.5,sd=i%4===0?1:-1,d=sd*(4.03+ashRand()**1.41*44.),x=roadX(s)+d,y=terrainH(x,s);
 if(y<ashLakeY+.1&&s>3793)continue;
 const f=.16+ashRand()**1.98*(i%11===0?3.4:1.41);
 const o=scannedForm(wetRocks[i%6],x,y-.25*f,s,f*1.29,f*.83,f*1.16,ashRand()*TAU);o.rotation.z=ashRand()*.17;
}
// Rainwater cuts one winding channel through the mineral plain. Low boardwalks cross only the water.
const ashRun=new T.MeshStandardMaterial({color:0x79a09a,roughness:.31,metalness:.29,side:T.DoubleSide});
{
 const p=[],ix=[];
 for(let i=0;i<=176;i++){
  const s=3704+i*.63,x=roadX(s)-15.6-4.1*Math.sin(s*.054)-1.8*Math.sin(s*.152),w=.44+.26*Math.sin(i*.37)+.16*ashRand();
  for(const sd of [-1,1]){const xx=x+sd*w;p.push(xx,terrainH(xx,s)+.18,-s);}
  if(i){const j=i*2;ix.push(j-2,j-1,j,j-1,j+1,j);}
 }
 mesh(geometry(p,null,ix),ashRun);
}
for(const [s0,d,yaw] of [[3720,-17.3,.52],[3758,-19.1,-.22]]){
 const x=roadX(s0)+d,y=terrainH(x,s0)+.47,g=group(layer,x,y,-s0,yaw);
 for(let i=0;i<26;i++)box(g,i%5?bleachedWood:pitchPine,0,.02,i*.23-2.87,1.37,.131,.214);
 for(const sd of [-1,1]){box(g,pitchPine,sd*.56,-.13,0,.12,.23,6.19);
   for(const z of [-2.75,0,2.75])rod(g,terraceWetWood,[sd*.58,-2.4,z],[sd*.58,.79,z],.063,.052);
   rod(g,pitchPine,[sd*.58,.73,-2.95],[sd*.58,.73,2.95],.064);
 }
}
for(let i=0;i<680;i++){
 const s=3596+ashRand()*389.,side=i%3===0?-1:1,d=side*(5.3+ashRand()**.68*64.),x=roadX(s)+d,y=terrainH(x,s);
 const opening=zone(s,3660,3710,3952,3995);
 if(opening>.20 && (side<0||d<19.+opening*26.))continue;
 if(side<0&&((s<3636&&d< -8.8)||(s<3654&&d< -24.)))continue;
 const f=.53+.94*ashRand(),geo=i%5===0?pineForms[i%5]:cedarForms[i%5];
 part(layer,geo,forestMaterial,x,y-.19,-s,f*1.17,f*(i%5?.97:1.13),f).rotation.y=ashRand()*TAU;
}
for(let i=0;i<870;i++){
 const s=3786.+ashRand()*209.,d=4.+ashRand()**.8*109.,x=ashFarBank(s)-d,y=ashRimHeight(s,d),f=.36+.55*ashRand();
 part(layer,i%7===0?pineForms[i%5]:cedarForms[i%5],forestMaterial,x,y-.20,-s,f*1.20,f,f).rotation.y=ashRand()*TAU;
}
// Cairns have a broad footing on the shore. Each successive stone sits within the bearing area below it.
const ashPebble=mat('#d5c9af',{map:tex.arch_seam,roughness:.91}),ashPebbleDark=mat('#8e8880',{map:tex.arch_face,roughness:.96});
function ashCairn(x,s,scale,seed){
 const r=rng(seed);let y=terrainH(x,s)-.035;let ox=0,oz=0;
 const layers=5+Math.floor(r()*4),leanX=.016*(r()-.5),leanZ=.018*(r()-.5);
 for(let k=0;k<layers;k++){
  const width=scale*(.63*(1-k/layers)+.10),height=width*(.30+.16*r());
  ox+=leanX*scale+(r()-.5)*width*.17;oz+=leanZ*scale+(r()-.5)*width*.14;
  const stone=part(layer,rocks[(k+seed)%4],k%4===1?ashPebbleDark:ashPebble,x+ox,y+height*.55,-s+oz,width,height,width*(.77+.27*r()));
  stone.rotation.set((r()-.5)*.17,r()*TAU,(r()-.5)*.12);y+=height*1.29;
 }
}
for(let i=0;i<113;i++){
 const s=3804.+ashRand()*150.,d=4.28+ashRand()**1.25*Math.max(1.8,roadX(s)-ashCoastX(s)-4.9),x=roadX(s)-d;
 if(terrainH(x,s)<ashLakeY+.18)continue;
 const size=(i%12===0?.94:.37)+ashRand()*.35;ashCairn(x,s,size,4089+i);
}
const ashWheelGroup=group(scene),ashWheels=[];
const ashWheelMats=['#b95140','#e5c486','#557a87','#c8d0b6','#bcb5bc','#545f87'].map(color=>mat(color,{side:T.DoubleSide,roughness:.88}));
function ashWheel(s,d,h,phase){
 const x=roadX(s)-d,y=terrainH(x,s);if(y<ashLakeY+.10)return;
 const post=group(layer,x,y,-s,.48+.30*Math.sin(phase));const tilt=.13*Math.cos(phase);
 rod(post,terraceCane,[0,-.12,.012],[tilt,h,0],.027,.012);
 for(const f of [.25,.52,.81])rod(post,terraceLashing,[tilt*f,f*h,0],[tilt*f,f*h+.020,0],.027,.025);
 const hub=group(ashWheelGroup,x+Math.cos(post.rotation.y)*tilt,y+h,-s-Math.sin(post.rotation.y)*tilt,post.rotation.y);
 const rotor=group(hub,0,0,.033);const R=.20+h*.108;
 for(let k=0;k<4;k++){
  const a=k*TAU/4,pts=[],ix=[];
  for(const [xx,yy,zz] of [[.0,.0,.0],[.14,.29,.33],[.84,.66,.24],[.99,.07,-.06],[.46,-.10,-.09],[.14,.05,.0]]){
    const u=xx*R,v=yy*R;pts.push(Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,zz*R);
  }
  ix.push(0,1,5,1,4,5,1,2,4,2,3,4);
  mesh(geometry(pts,null,ix),ashWheelMats[(k+Math.floor(phase)*2)%6],rotor);
 }
 oval(hub,gateIron,0,0,.064,.040,.040,.031);
 ashWheels.push([rotor,phase,.77+.26*Math.sin(phase)]);
}
for(const [s,n] of [[3848.5,4],[3873.8,6],[3890.7,4],[3905.3,8],[3920.8,6],[3940.3,3]]){
 for(let j=0;j<n;j++){const ss=s+j*.65+ashRand()*.38,d=4.48+ashRand()*3.01;ashWheel(ss,d,.73+ashRand()*.87,ashRand()*27);}
}
function updateCaldera(t,s,globalZ){
 ashWheelGroup.visible=s>3750&&s<4028;if(!ashWheelGroup.visible)return;
 ashWheelGroup.position.z=globalZ;
 const gust=.44*Math.sin(t*.74)+.18*Math.sin(t*1.87);
 for(const [rotor,phase,v] of ashWheels)rotor.rotation.z=phase+t*(1.42*v)+v*gust+.21*Math.sin(t*.81+phase);
}
for(let i=0;i<330;i++){
 const s=3807.+ashRand()*142.,x=ashCoastX(s)+.30+ashRand()**2.0*4.5,y=terrainH(x,s),f=.029+ashRand()**2*.23;
 const rock=part(layer,rocks[i%4],i%3?ashPebble:ashPebbleDark,x,Math.max(y,ashLakeY-.04)+f*.10,-s,f*1.55,f*.61,f*.91);rock.rotation.y=ashRand()*TAU;
}
// The fishing landing below the pass belongs to the old coast. Coiled pot traps show its scale in the reverse shot.
for(const [x,z,k] of [[.68,-2.3,.80],[-.36,-2.7,.64],[.54,-3.32,.73]]){
 const trap=group(slip,x,.24,z,.49);trap.scale.setScalar(k);
 for(let j=0;j<14;j++){
  const a=j*TAU/14,points=[];for(let m=0;m<=7;m++){
   const u=m/7,r=.44*mix(1.,.36,u)+.077*Math.sin(u*Math.PI);points.push([r*Math.cos(a),u*.75,r*Math.sin(a)]);
  }pipe(trap,terraceCane,points,.013,10);
 }
 for(const u of [0,.22,.42,.65,.86,1.]){
  const r=.44*mix(1.,.36,u)+.077*Math.sin(u*Math.PI);
  const ring=mesh(new T.TorusGeometry(r,.022,5,28),gateCord,trap);ring.position.y=.75*u;ring.rotation.x=Math.PI/2;
 }
}
