import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
extendedRoad=true;
const forestScene=new T.Scene(),forestRoute=new T.Group(),forestTarget=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:true});
forestScene.add(forestRoute);
forestScene.fog=new T.FogExp2(0x9aaea5,.0028);
const forestSky=sky.clone(false);forestSky.material=skyMat.clone();forestScene.add(forestSky);
const groveSun=new T.DirectionalLight(0xffe3b2,2.64),groveFill=new T.HemisphereLight(0xd1e6ff,0x788468,1.46);
groveSun.castShadow=true;groveSun.shadow.mapSize.set(2048,2048);Object.assign(groveSun.shadow.camera,{left:-42,right:42,top:48,bottom:-38,near:.9,far:220});groveSun.shadow.bias=-.00033;groveSun.shadow.normalBias=.060;
forestScene.add(groveSun,groveSun.target,groveFill);
const forestDEM=asoRaster(tex['katanami-relief']),forestHeroS=7542.;
const forestHeroX=()=>roadX(forestHeroS)-10.9;
const forestTextures={bark:tex['cedar-diffuse'],height:tex['cedar-displacement'],normal:tex['cedar-nor_gl'],rough:tex['cedar-rough'],riven:tex['riven-diffuse'],fissures:tex['riven-displacement'],groundNormal:tex['floor-nor_gl'],duff:tex['floor-diffuse'],rock:tex.iwami_granite,spray0:tex.kita_sugi_0,spray1:tex.kita_sugi_1};
for(const k of ['height','normal','rough','fissures','groundNormal'])forestTextures[k].colorSpace=T.NoColorSpace;
function forestCreek(s){return roadX(s)-10.5+3.4*zone(s,7413,7437,7458,7489)-11.5*zone(s,7438,7486,7537,7585)-1.42*Math.sin(s*.095);}
function forestSurvey(x,s){return forestDEM((x+1280)/2560,(s-7508+1280)/2560);}
const forestDatum=forestSurvey(0,7508)-33.;
const forestAxis=[],forestGrade=[];
for(let s=7152;s<=7831;s+=.5){forestAxis.push(roadX(s));forestGrade.push(roadY(s));}
function forestProfile(arr,s){const f=clamp((s-7152)*2,0,arr.length-1.001),i=Math.floor(f);return mix(arr[i],arr[i+1],f-i);}
const heroX=forestHeroX();
function forestRaw(x,s){
 const real=forestSurvey(x,s)-forestDatum;
 if(s<=7152||s>=7830)return real;
 const center=forestProfile(forestAxis,s),dx=x-center,d=Math.abs(dx);
 if(d>=138)return real;
 const grade=forestProfile(forestGrade,s),saddle=zone(s,7280,7330,7368,7421);
 const near=grade-.08-.045*Math.min(1,(dx/3.25)**2);
 const side=smooth(3.35,13.,d);
 const relief=fractal(x*.084,s*.074)-.47,ripple=1.2*relief+.36*Math.sin(.074*s+.11*x);
 const channel=Math.abs(dx+10.5-3.4*zone(s,7413,7437,7458,7489)+11.5*zone(s,7438,7486,7537,7585)+1.42*Math.sin(s*.095));
 const incision=zone(s,7348,7408,7627,7700);
 const grove=zone(s,7458,7499,7635,7690);
 const slope=(dx>0?1.:-1.)*Math.min(31,d*.34)*(.47+.71*saddle)+saddle*(dx<0?-16.:4.)*smooth(10,90,d);
 const rootBench=4.3*Math.exp(-(((x-heroX)/9.8)**2)-(((s-forestHeroS)/18.)**2));
 const bank=near+slope+ripple+rootBench+grove*.13*d*Math.sin(.027*s+.54)-1.18*incision*Math.exp(-((channel/2.65)**2));
 return mix(real,mix(near,bank,side),zone(s,7152,7202,7794,7830)*(1.-smooth(42,138,d)));
}
const rootAnchor=forestRaw(heroX,forestHeroS);
function forestBase(x,s){
 const ground=forestRaw(x,s),r=Math.hypot(x-heroX,s-forestHeroS);
 if(r>=13)return ground;
 const awayFromLane=smooth(3.65,6.2,Math.abs(x-forestProfile(forestAxis,s)));
 return mix(ground,rootAnchor-.12+.085*Math.sin((x-heroX)*.85)*Math.sin((s-forestHeroS)*.6),(1.-smooth(4.8,13.,r))*awayFromLane);
}
const landTex=tex['katanami-ortho'];landTex.wrapS=landTex.wrapT=T.ClampToEdgeWrapping;
// The near DEM ends before the far side of the watershed. Use the broader
// survey for the folded skyline, with a separate colour and distance for each ridge.
{
 const broad=asoRaster(tex['tamba-divide-relief']),p=[],c=[],uv=[],ix=[],N=212;
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
  const x=(j-N*.5)*18.5,ds=(i-N*.5)*18.5,s=7355+ds,range=Math.hypot(x,ds);
  const e=-2200+3.66*x,n=2150+2.62*ds,u=clamp((e+13400)/15300,0,1),v=clamp((n+1700)/12000,0,1);
  const h=broad(u,v),height=(h-390)*.77+26.;
  p.push(x,mix(-350.,height,smooth(295,840,range)),-s);uv.push(u,1.-v);c.push(clamp((h-300)/600,0,1),range,0.);
  if(i&&j){const k=i*(N+1)+j;ix.push(k-N-2,k-N-1,k,k-N-2,k,k-1);}
 }
 const mountainMat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{land:{value:tex['tamba-divide-ortho']}},vertexShader:'varying vec3 pt,n;varying vec2 a;void main(){pt=position;n=normal;a=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D land;varying vec3 pt,n;varying vec2 a;'+shaderNoise+`void main(){vec3 ort=texture2D(land,a).rgb;float m=fb(pt.xz*.028);float beam=.45+.67*max(dot(normalize(n),normalize(vec3(-.59,.55,.58))),0.);vec3 spruce=mix(vec3(.038,.074,.071),vec3(.155,.180,.117),clamp(dot(ort,vec3(.35,.50,.15))*2.3,0.,1.));float d=length(pt-cameraPosition);float haze=1.-exp(-d*.00073);gl_FragColor=vec4(mix(spruce*beam*(.76+.43*m),vec3(.40,.50,.53),haze),1.);}`});
 forestRoute.add(new T.Mesh(geometry(p,c,ix,uv),mountainMat));
}
{
 const p=[],uv=[],ix=[],N=224;
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
  const x=-1280+j*2560/N,s=7508-1280+i*2560/N;
  const local=forestBase(x,s);
  p.push(x,local-1.9,-s);uv.push(j/N,1-i/N);
  if(i&&j&&!(s>7218&&s<7773&&Math.abs(x-forestProfile(forestAxis,s))<139)){const k=i*(N+1)+j;ix.push(k-N-2,k-N-1,k,k-N-2,k,k-1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const mountains=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{ortho:{value:landTex},detail:{value:tex['katanami-crowns']}},vertexShader:'varying vec3 wp,n;varying vec2 coord;void main(){wp=position;n=normal;coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 wp,n;varying vec2 coord;uniform sampler2D ortho,detail;'+shaderNoise+`void main(){vec3 basin=texture2D(ortho,coord).rgb;vec2 d=wp.xz*.0077;float a=fb(wp.xz*.029);vec3 small=texture2D(detail,d+vec2(.015*a)).rgb;float v=clamp(dot(small,vec3(.29,.57,.14)),.008,.43);vec3 pine=mix(vec3(.032,.058,.044),vec3(.131,.173,.105),smoothstep(.024,.34,v));float shade=.63+.43*max(0.,dot(normalize(n),normalize(vec3(-.5,.79,.2))));vec3 hill=(.40*min(basin,vec3(.34))+.60*pine)*shade*(.70+.56*a);float distance=length(wp-cameraPosition);gl_FragColor=vec4(mix(hill,vec3(.37,.46,.47),1.-exp(-.00095*distance)),1.);}`});
 forestRoute.add(new T.Mesh(g,mountains));
}
{
 const p=[],c=[],uv=[],ix=[],ds=[-159,-115,-80,-56,-40,-30,-24,-20,-17,-14,-12,-10,-8,-6,-4.7,-3.7,-3.3,-2.6,-1,0,1,2.6,3.3,3.7,4.7,6,8,10,12,14,17,21,28,38,52,78,117,159];
 for(let i=0;i<=585;i++){
  const s=7203+i,x0=roadX(s);
  for(let j=0;j<ds.length;j++){
   const x=x0+ds[j],h=forestBase(x,s),m=fractal(x*.066,s*.053),d=Math.abs(ds[j]);
   p.push(x,h,-s);uv.push(x*.31,-s*.31);
   const treeShade=.79+.19*smooth(4.,22.,d)*m;
   c.push((.51+.26*m)*treeShade,(.66+.25*m)*treeShade,(.54+.22*m)*treeShade);
   if(i&&j){const k=i*ds.length+j;ix.push(k-ds.length-1,k-ds.length,k,k-ds.length-1,k,k-1);}
  }
 }
 const duffMat=new T.MeshStandardMaterial({map:forestTextures.duff,normalMap:forestTextures.groundNormal,normalScale:new T.Vector2(.65,.65),vertexColors:true,side:T.DoubleSide,roughness:.98});
 duffMat.onBeforeCompile=sh=>{
  sh.uniforms.canopyMap={value:landTex};
  sh.vertexShader='varying vec3 gladeP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngladeP=position;');
  sh.fragmentShader='uniform sampler2D canopyMap; varying vec3 gladeP;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 q=vec2(gladeP.x,-gladeP.z-7508.);vec2 aerialUV=vec2(.5+q.x/2560.,.5-q.y/2560.);
   vec3 atlas=texture2D(canopyMap,aerialUV).rgb;
   float dist=length(vViewPosition),mosaic=smoothstep(22.,111.,dist);
   float a=clamp(dot(atlas,vec3(.27,.62,.11)),0.,.40); vec3 wooded=mix(vec3(.034,.057,.040),vec3(.116,.148,.086),smoothstep(.018,.34,a)); diffuseColor.rgb=mix(diffuseColor.rgb,wooded,mosaic*.96);
  `);
 };
 const surface=new T.Mesh(geometry(p,c,ix,uv),duffMat);surface.receiveShadow=true;forestRoute.add(surface);
 const vp=[],vc=[],vu=[],vi=[];
 for(let i=0;i<=1150;i++){
  const s=7203+i*.5,w=halfWidth(s)*.97;
  for(let j=0;j<=12;j++){
   const u=j/6-1,d=u*(w+.13*noise(s*.57,j)),x=roadX(s)+d,h=roadY(s)+.045-.048*u*u;
   const tire=Math.exp(-(((Math.abs(u)-.45)/.15)**2)),edge=smooth(.65,1,Math.abs(u)),m=fractal(x*.54,s*.47),v=.83+.25*m-.19*tire;
   vp.push(x,h,-s);vu.push(d*.43,s*.43);vc.push(v*(1-.17*edge),v*(.94-.10*edge),v*(.82-.19*edge));
   if(i&&j){const k=i*13+j;vi.push(k-14,k-13,k,k-14,k,k-1);}
  }
 }
 const lane=new T.Mesh(geometry(vp,vc,vi,vu),new T.MeshStandardMaterial({map:tex.daisen_gravel,normalMap:tex.daisen_gravel_n,normalScale:new T.Vector2(.39,.39),color:0xbcb7a5,vertexColors:true,roughness:.91,side:T.DoubleSide}));lane.material.onBeforeCompile=sh=>{sh.vertexShader="varying vec2 vergeUV;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvergeUV=uv;");sh.fragmentShader="varying vec2 vergeUV;\n"+sh.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>\nfloat cut=smoothstep(1.04,1.38,abs(vergeUV.x)+.11*sin(vergeUV.y*3.3)+.068*cos(vergeUV.y*7.8));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.69,.83,.52),cut);`);};lane.receiveShadow=true;forestRoute.add(lane);
}
const cedarLoad=await new GLTFLoader().loadAsync(window.CEDAR_MODEL);
const cedar=makeKatanamiCedar(T,cedarLoad.scene.children[0].geometry,forestTextures,window.CEDAR_CROWNS);
for(const [s,d,k,yaw] of [[forestHeroS,-10.9,1.23,-.32],[7598,14.4,1.10,1.48],[7418,-28.,.77,2.93],[7640,-31,.81,.75],[7478,35,.62,2.2]]){
 const o=cedar.clone(true),x=roadX(s)+d;
  o.position.set(x,forestBase(x,s)-.47,-s);o.rotation.y=yaw;o.scale.set(k,k*(s===forestHeroS?1.05:1.),k);forestRoute.add(o);
}
// Use the same bank function for the visible creek, stones and the bridge feet.
const brookClock={value:0};
{
 const p=[],c=[],ix=[];
 for(let i=0;i<=640;i++){
  const s=7353+.55*i,x=forestCreek(s),w=1.8+.83*Math.sin(i/640*Math.PI)**2,y=forestBase(x,s)+.48;
  for(let j=0;j<=4;j++){
   const u=(j-2)/2;p.push(x+u*w,y-.033*u*u,-s);c.push(u,s,x);
   if(i&&j){const k=i*5+j;ix.push(k-6,k-5,k,k-6,k,k-1);}
  }
 }
 const m=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{t:brookClock},vertexShader:'varying vec3 b,pt;void main(){b=color;pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec3 b,pt;'+shaderNoise+`void main(){vec2 q=pt.xz;float n=fb(q*vec2(.71,1.45)+vec2(.12*t,.82*t)),v=fb(q*.27+vec2(0.,.18*t));float ripple=.5+.5*sin(q.y*10.6+9.*n+t*3.5);float foam=smoothstep(.68,.86,.6*n+.27*v+.18*ripple)*(.41+.59*smoothstep(.43,.98,abs(b.x)));vec3 c=mix(vec3(.043,.091,.076),vec3(.155,.237,.227),.61*n+.39*v);c+=vec3(.19,.21,.19)*ripple*smoothstep(.58,.80,n);gl_FragColor=vec4(mix(c,vec3(.65,.72,.69),foam*.8),1.);}`});
 forestRoute.add(new T.Mesh(geometry(p,c,ix),m));
 const hub=7445,hx=roadX(hub),hy=roadY(hub),floorGroup=new T.Group();floorGroup.position.set(hx,hy,-hub);forestRoute.add(floorGroup);
 addKatanamiBasin(T,floorGroup,forestTextures,(x,z)=>forestBase(hx+x,hub-z)-hy,z=>forestCreek(hub-z)-hx,rng(9321));
}
{
 const pick=rng(290151),billboards=[[],[],[],[]],limits=[.73,.458,.628,.556],proportions=[1.19,1.14,.96,.65];
 for(let i=0;i<13200;i++){
  const s=7130+pick()*810,side=pick()<.55?-1:1,dx=side*(5.2+644*pick()**1.75),x=roadX(s)+dx;
  const saddle=zone(s,7296,7326,7360,7397);
  if(dx<0&&saddle>.15&&Math.abs(dx)<48*saddle)continue;
  if(Math.abs(x-forestHeroX())<21&&Math.abs(s-forestHeroS)<25)continue;
  if(Math.abs(x-forestCreek(s))<3.5||Math.abs(dx)<11.8)continue;
  const patch=fractal(x*.019,s*.023);if(patch<.29||pick()<.47)continue;
  const mode=Math.floor(pick()*4),h=6.+12.4*pick()+7.3*patch,y=forestBase(x,s);
  billboards[mode].push([x,y-.08,-s,h,h*proportions[mode]*(.77+.31*pick()),pick()*TAU,pick()]);
 }
 const q=new T.Object3D(),co=new T.Color();
 for(let m=0;m<4;m++){
  const rows=billboards[m],g=new T.PlaneGeometry(1,1);
  const mat=new T.MeshBasicMaterial({map:tex['ravine_tree_'+m],alphaTest:.47,side:T.DoubleSide,color:0xc4cbb2});
  const o=new T.InstancedMesh(g,mat,rows.length*2);
  rows.forEach(([x,y,z,h,w,yaw,shade],i)=>{for(let n=0;n<2;n++){
   const a=yaw+n*1.571,off=(limits[m]-.5)*w;q.position.set(x-Math.cos(a)*off,y+h*.50,z+Math.sin(a)*off);q.rotation.set(0,a,0);q.scale.set(w,h,1);q.updateMatrix();o.setMatrixAt(i*2+n,q.matrix);
   co.setRGB(.63+.30*shade,.69+.28*shade,.56+.23*shade);o.setColorAt(i*2+n,co);
  }});o.castShadow=true;forestRoute.add(o);
 }
 for(let type=1;type<=2;type++){
  const rows=[];
  for(let i=0;i<210;i++){
   const s=7246+414*pick(),dx=(pick()<.54?-1:1)*(9.+96*pick()**1.2);
   if(zone(s,7298,7330,7370,7404)>.2&&dx<0&&dx>-57)continue;
   const x=roadX(s)+dx,h=4.1+7.6*pick();if(Math.hypot(x-heroX,s-forestHeroS)<24)continue;
   rows.push([x,forestBase(x,s)-.13,-s,h,h*(.73+.36*pick()),pick()*TAU]);
  }
  const inst=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex['kita_autumn_'+type],color:0xb3ad8e,side:T.DoubleSide,alphaTest:.44}),rows.length*2);
  rows.forEach(([x,y,z,h,w,a],i)=>{for(let k=0;k<2;k++){const yaw=a+k*1.57,off=(limits[type]-.5)*w;q.position.set(x-Math.cos(yaw)*off,y+h*.5,z+Math.sin(yaw)*off);q.rotation.set(0,yaw,0);q.scale.set(w,h,1);q.updateMatrix();inst.setMatrixAt(2*i+k,q.matrix);}});forestRoute.add(inst);
 }
 // Split chert boulders form shelves on the upper bank and obstacles in the brook.
 const stones=scanLibrary.rock_moss_set_01,sets=stones.map(()=>[]);
 for(let i=0;i<1870;i++){
  const s=7240+pick()*444,along=pick()<.63;
  if(s<7360&&pick()<.79)continue;
  const x=along?forestCreek(s)+(pick()-.5)*7.:roadX(s)+(pick()<.52?-1:1)*(5.35+47*pick()**1.5);
  const sz=(along?.19:.22)+(along?1.72:2.15)*pick()**2,h=forestBase(x,s),n=i%sets.length;
  sets[n].push([x,h-sz*(.06+.25*pick()),-s,sz*(1.32+pick()),sz*(.57+.49*pick()),sz*(.86+pick()),pick()*TAU]);
 }
 sets.forEach((rows,n)=>{const rock=stones[n],inst=new T.InstancedMesh(rock.geo,rock.surface,rows.length);
  rows.forEach(([x,y,z,w,h,d,a],i)=>{q.position.set(x,y,z);q.rotation.set(0,a,.11*Math.sin(a*8));q.scale.set(w/rock.size[0],h/rock.size[1],d/rock.size[2]);q.updateMatrix();inst.setMatrixAt(i,q.matrix);});inst.castShadow=inst.receiveShadow=true;forestRoute.add(inst);});
}
// Rhododendron whorls grow out of gaps in the chert. Each narrow leaf cups
// towards its midrib, with older growth dark beneath the pale terminal buds.
{
 const next=rng(30276),p=[],c=[],ix=[],leaves=new T.Group(),stemSkin=mat('#716841',{map:tex.timber});
 const blade=(x,y,z,a,L,w,pitch,tone)=>{
  const dx=Math.cos(a),dz=Math.sin(a),k=p.length/3;
  for(let j=0;j<6;j++){
   const u=j/5,span=w*(.04+.96*Math.max(0,Math.sin(u*Math.PI))**.69),yy=y+pitch*u+.19*L*Math.sin(u*Math.PI),cx=x+dx*L*u,cz=z+dz*L*u;
   for(let side of [-1,0,1]){
    p.push(cx-side*dz*span,yy+Math.abs(side)*span*.30,cz+side*dx*span);
    const q=(.73+.25*u)*(side===0?1.25:side<0?.90:1.05);
    c.push((.038+.026*tone)*q,(.092+.054*tone)*q,(.033+.030*tone)*q);
   }
   if(j){const i=k+j*3;ix.push(i-3,i,i+1,i-3,i+1,i-2,i-2,i+1,i+2,i-2,i+2,i-1);}
  }
 };
 for(let k=0;k<745;k++){
  const s=7254.+410*next(),sg=next()<.49?-1:1,d=sg*(4.31+19*next()**1.7),x=roadX(s)+d;
  if(fractal(x*.153,s*.107)<.46||Math.abs(x-forestCreek(s))<2.3)continue;
  const y=forestBase(x,s),h=.35+.92*next(),turn=TAU*next();
  for(let j=0;j<4;j++){
   const a=turn+j*2.4,L=h*(.32+.33*next()),dx=Math.cos(a),dz=Math.sin(a);
   const ex=x+dx*L,ez=-s+dz*L,ey=y+h*(.59+.42*next());
   rod(leaves,stemSkin,[x,y-.03,-s],[ex,ey,ez],.019*h+.006,.009);
   for(let m=0;m<8;m++){const l=.115+.17*next(),angle=a+m*2.4+.18*next();blade(ex,ey,ez,angle,l,.023+.035*next(),l*(.32-.79*next()),next());}
  }
 }
 batch(leaves);forestRoute.add(leaves);
 const g=geometry(p,c,ix);forestRoute.add(new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})));
 // Fine fern silhouettes reach over ruts and the backs of the stream stones.
 for(let j=0;j<3;j++){
  const inst=new T.InstancedMesh(fernTypes[j],fernSkin,420),obj=new T.Object3D();
  for(let i=0;i<420;i++){
   const s=7244.+428*next(),x=roadX(s)+(next()<.5?-1:1)*(3.76+18*next()**2);
   obj.position.set(x,forestBase(x,s)-.018,-s);const k=.23+.61*next();obj.scale.set(k,k*(.78+.37*next()),k);obj.rotation.y=TAU*next();obj.updateMatrix();inst.setMatrixAt(i,obj.matrix);
  }forestRoute.add(inst);
 }
}
function renderCedarWatershed(t,s,globalZ,cam,target){
 passWindfall(t);
 forestRoute.position.z=globalZ;forestSky.position.copy(cam.position);
 forestScene.fog.density=.0025-.00135*zone(s,7285,7338,7368,7410);
 forestSky.material.uniforms.tm.value=t;forestSky.material.uniforms.dawnAmount.value=.56;forestSky.material.uniforms.upland.value=.75;
 brookClock.value=t;
 groveSun.target.position.set(roadX(s)-5,roadY(s)+4,globalZ-s-9);
 const groveLight=zone(s,7465,7520,7600,7650);
 groveSun.position.copy(groveSun.target.position).add(V(-61.+126.*groveLight,94.-49.*groveLight,57.+21.*groveLight));
 groveSun.intensity=2.64+.57*groveLight;groveFill.intensity=1.46+.27*groveLight;
 forestScene.add(bike);for(const [o] of contacts)forestScene.add(o);
 renderer.setRenderTarget(target);renderer.render(forestScene,cam);
 scene.add(bike);for(const [o] of contacts)scene.add(o);
}
