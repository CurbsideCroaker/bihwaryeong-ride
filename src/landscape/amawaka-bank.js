const lakeTreeSkins=[],lakeFloaters=[],lakeLandingS=8043,lakeRandom=rng(1538991);
function lakeInst(geometry,material,items){
 if(!items.length)return;
 const m=new T.InstancedMesh(geometry,material,items.length),o=new T.Object3D(),c=new T.Color();
 items.forEach(([x,y,s,w,h,d,yaw,r,g,b],i)=>{
  o.position.set(x,y,-s);o.rotation.set(0,yaw,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);
  if(r!==undefined){c.setRGB(r,g,b);m.setColorAt(i,c);}
 });lakeRoute.add(m);return m;
}
{
 const trees=[[],[],[],[]],r=lakeRandom;
 for(let i=0;i<35900;i++){
  const far=i<15900,opposite=i>=24100,s=far?7300+1530*r():opposite?7440+1320*r():7600+654*r(),x=far?-1220+1950*r():opposite?-700+630*r():roadX(s)+(r()<.54?-1:1)*(8.+166*r()**1.6);
  const h=lakeGround(x,s),d=x-roadX(s);
  if(h<lakeLevel+2.8||Math.abs(d)<(d>0?28:19)||Math.abs(s-lakeLandingS)<16&&d<0&&d>-33)continue;
  if(d<0&&Math.abs(d)<72&&zone(s,7730,7760,8150,8185)>.31)continue;
  const patch=fractal(x*.0086-.37,s*.0081);if(patch<.23||r()<.19)continue;
  const k=Math.floor(r()*4),alt=6.1+(6.8+7.9*r())*(.64+.79*patch),width=alt*[1.11,.94,.85,.59][k]*(.83+.36*r());
  const sh=.61+.30*r(),materialWarm=fractal(x*.033,s*.024);
  const yaw=Math.atan2(roadX(s)-x,20*(r()-.5))+.9*(r()-.5);
  for(let j=0;j<2;j++){
   const a=yaw+j*1.49,off=([.73,.458,.628,.556][k]-.5)*width;
   trees[k].push([x-Math.cos(a)*off,h+alt*.49-.08,s-Math.sin(a)*off,width,alt,1,a,sh*(.79+.24*materialWarm),sh*.94,sh*.89]);
  }
 }
 const geo=new T.PlaneGeometry(1,1);
 for(let i=0;i<4;i++){
  const m=new T.MeshBasicMaterial({map:tex['ravine_tree_'+i],side:T.DoubleSide,alphaTest:.47,color:0xb3bac1});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=.008+diffuseColor.rgb*.57+sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.16,.196,.152);`);};
  const o=lakeInst(geo,m,trees[i]);o.castShadow=true;lakeTreeSkins.push(m);
 }
}
// On a wet bank the grasses stand against the water, while their plume and
// blades part enough to see individual lamps between them.
{
 const r=lakeRandom,positions=[],col=[],idx=[],grass=[[],[],[]];
 for(let mode=0;mode<3;mode++){
  const p=[],c=[],ix=[];
  for(let k=0;k<16;k++){
   const theta=r()*TAU,h=.30+1.08*r(),rad=.23*r(),sway=.12+.41*r(),w=.017+.025*r();
   const u=V(Math.cos(theta),0,Math.sin(theta)),across=V(-u.z,0,u.x),k0=p.length/3;
   for(let j=0;j<=4;j++){
    const a=j*.25,center=u.clone().multiplyScalar(rad+sway*a*a);center.y=h*(a-.135*a*a);
    const width=w*(1-a*.975);for(const side of [-1,1]){
     const at=center.clone().addScaledVector(across,side*width);p.push(at.x,at.y,at.z);
     const lumin=.42+.45*a;c.push(lumin*(.59+.12*mode),lumin*(.64+.056*mode),lumin*.44);
    }if(j){const z=k0+2*j;ix.push(z-2,z-1,z+1,z-2,z+1,z);}
   }
   if((mode===1||mode===2)&&k%3===0){
    const tip=u.clone().multiplyScalar(rad+sway);tip.y=h*.865;
    for(let j=0;j<6;j++){const a=j/6,tr=tip.clone().addScaledVector(u,a*.13);tr.y+=a*.30;const z=p.length/3;
     p.push(...tr.toArray(),tr.x-.025+a*.013,tr.y+.058,tr.z+.027,tr.x+.027,tr.y+.097,tr.z-.021);
     c.push(.50,.39,.25,.74,.60,.39,.68,.55,.37);ix.push(z,z+1,z+2);}
   }
  }
  const skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  for(let j=0;j<1550;j++){const s=7605+r()*592,x=roadX(s)+(r()<.70?-1:1)*(3.76+r()**1.4*42),h=lakeGround(x,s);
   if(h<lakeLevel-.10||h>lakeLevel+4.0&&r()<.62||Math.abs(s-lakeLandingS)<4&&x<roadX(s))continue;
   const f=.42+.90*r();grass[mode].push([x,h-.04,s,f,f*(.86+.43*r()),f,TAU*r()]);
  }lakeInst(geometry(p,c,ix),skin,grass[mode]);
 }
}
{
 const r=lakeRandom,bankRocks=scanLibrary.rock_face_02,granite=scanLibrary.rock_moss_set_01;
 for(const group of [granite,bankRocks]){
  group.forEach((model,j)=>{
   const rows=[];
   for(let k=0;k<85;k++){
    const s=7631+551*r(),x=roadX(s)+(r()<.75?-1:1)*(3.9+51*r()**1.56),h=lakeGround(x,s);
    const wet=Math.abs(h-lakeLevel)<3.;
    if(!wet&&r()<.53)continue;
    let z=.15+1.48*r()**2.4;if(wet&&r()<.27)z*=1.87;
    rows.push([x,h-.24*z,s,z*(1.0+.73*r())/model.size[0],z*(.43+.28*r())/model.size[1],z*(.92+.54*r())/model.size[2],TAU*r()]);
   }const o=lakeInst(model.geo,model.surface,rows);if(o)o.castShadow=o.receiveShadow=true;
  });
 }
}
// The worn landing follows the grade from the gravel shoulder to the water.
{
 const stone=new T.MeshStandardMaterial({map:tex.iwami_granite,roughness:.89,color:0x9993aa});
 const timber=new T.MeshStandardMaterial({map:tex['riven-diffuse'],color:0xd0ad8d,roughness:.84});
 const s=lakeLandingS,x=roadX(s),y=roadY(s);
 const landing=new T.Group();lakeRoute.add(landing);
 for(let i=0;i<20;i++){
  const xx=x-3.48-.98*i,h=mix(y+.03,lakeLevel+.24,i/19);
  const slab=box(landing,stone,xx,h-.22,-s+.066*Math.sin(i),1.09,.42,2.33+.095*Math.sin(i));slab.rotation.y=.025*Math.sin(i*1.2);
 }
 const cord=new T.MeshStandardMaterial({color:0x8e7954,roughness:.99});
 const postPoints=[];
 for(let i=0;i<20;i++){
  const xx=x-3.48-.98*i,h=mix(y+.03,lakeLevel+.24,i/19);
  for(const side of [-1,1]){
   const bottom=Math.min(h-.58,lakeGround(xx,s+side*1.07)-.18);
   box(landing,stone,xx,(bottom+h-.17)*.5,-s+side*1.04,.94,h-.17-bottom,.26);
  }
  if(i%3===0){const z=-s-1.17;
   rod(landing,timber,[xx,h-.26,z],[xx+.045*Math.sin(i),h+.84,z],.062,.044);
   postPoints.push([xx,h+.72,z]);}
 }
 for(let i=1;i<postPoints.length;i++){
  const a=postPoints[i-1],b=postPoints[i],mid=[(a[0]+b[0])*.5,(a[1]+b[1])*.5-.135,a[2]];
  rod(landing,cord,a,mid,.021);rod(landing,cord,mid,b,.021);
 }
 const x0=x-22.5;
 const end=[x0-5.10,lakeLevel+.56,-s+.98],boatEnd=[x-31.78,lakeLevel+.49,-8043.91],sag=[(end[0]+boatEnd[0])*.5,lakeLevel+.21,(end[2]+boatEnd[2])*.5];
 rod(landing,cord,end,sag,.024);rod(landing,cord,sag,boatEnd,.024);
 for(let i=0;i<21;i++){const o=box(landing,timber,x0-.6-i*.23,lakeLevel+.22,-s,.216,.105,2.16);o.rotation.z=.009*Math.cos(2*i);}
 for(let k=0;k<3;k++)for(let j of [-1,1]){
  const xx=x0-1.-2.05*k;const pile=part(landing,cylG,timber,xx,lakeLevel-.07,-s+j*1.03,.122,.97,.122);pile.rotation.z=.026*Math.sin(k+.7*j);
 }
 batch(landing);
}
const lakeLightPoints=[],placeMap=window.LAKE_HOUSES;
for(const [e,n,patch] of placeMap){
 const [x,s]=lakeLocal(e,n);
 // A roof mapped to dry land at this water level stays dark.
 if(lakeBasin(x,s)>lakeLevel+.45)continue;
 lakeLightPoints.push([x,s,patch]);
}
const lightScale={value:600};
{
 const points=[],hues=[],sizes=[],seeds=[],r=rng(90982);
 for(const [x,s,k] of lakeLightPoints){
  points.push(x,lakeLevel+.40,-s);hues.push(1.,.40+.27*r(),.11+.12*r());sizes.push(.23+.26*r());seeds.push(r());
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(hues,3));g.setAttribute('lampSize',new T.Float32BufferAttribute(sizes,1));g.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
 const lights=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,uniforms:{px:lightScale,eve:lakeEvening},
 vertexShader:`uniform float px;attribute float lampSize,seed;varying vec3 c;varying float g;void main(){vec4 pos=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*pos;gl_PointSize=clamp(px*.0084+px*lampSize/max(8.,-pos.z)*4.1,3.,26.);c=color;g=seed;}`,
 fragmentShader:`varying vec3 c;varying float g;uniform float eve;void main(){vec2 q=2.*gl_PointCoord-1.;float r=dot(q,q);if(r>1.)discard;float v=exp(-r*52.)*6.+exp(-r*11.)*.9+exp(-r*3.7)*.16;gl_FragColor=vec4(c*v*(.64+.62*eve),1.);}`}));
 lakeRoute.add(lights);
 const p=[],uv=[],col=[],ix=[];
 for(const [x,s,k] of lakeLightPoints){const o=p.length/3,hue=.41+.28*r();for(const [a,b] of [[-1,0],[1,0],[1,1],[-1,1]]){p.push(x,lakeLevel+.025,-s);uv.push(a,b);col.push(1.,hue,.18);}ix.push(o,o+1,o+2,o,o+2,o+3);}
 const reflectionGeo=new T.BufferGeometry();reflectionGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));reflectionGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));reflectionGeo.setAttribute('color',new T.Float32BufferAttribute(col,3));reflectionGeo.setIndex(ix);
 const glints=new T.Mesh(reflectionGeo,new T.ShaderMaterial({vertexColors:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{tick:lakeClock,eve:lakeEvening},
 vertexShader:`varying vec2 st;varying vec3 col;varying float salt;void main(){vec4 wp=modelMatrix*vec4(position,1.);vec2 v=cameraPosition.xz-wp.xz;float len=length(v);v/=max(len,.001);wp.xz+=v*uv.y*min(25.,len*.095)+vec2(-v.y,v.x)*uv.x*(.21+.75*uv.y);gl_Position=projectionMatrix*viewMatrix*wp;st=uv;col=color;salt=position.x*.33;}`,
 fragmentShader:`uniform float tick,eve;varying vec2 st;varying vec3 col;varying float salt;void main(){float spark=pow(.5+.5*sin(st.y*79.+salt+tick*2.0+.71*sin(st.y*31.-tick)),4.);float core=exp(-4.3*st.x*st.x-3.4*st.y)*(1.-smoothstep(.84,1.,st.y));gl_FragColor=vec4(col*core*spark*(.23+.90*eve),1.);}`}));
 glints.frustumCulled=false;lakeRoute.add(glints);glints.renderOrder=2;
 const old=lakeWater.onBeforeRender;
 lakeWater.onBeforeRender=function(...args){glints.visible=false;old.apply(this,args);glints.visible=true;};
}
function renderAmawaka(t,s,offset,cam,target){
 const night=smooth(7695,7970,s);
 lakeRoute.position.z=offset;lakeLandMat.uniforms.origin.value=offset;lakeWater.material.uniforms.anchor.value=offset;
 for(const boat of lakeFloaters){boat.position.y=lakeLevel+.06+.036*Math.sin(t*1.49);boat.rotation.z=.024*Math.sin(t*.97);boat.rotation.x=.013*Math.sin(t*1.33);}
 lakeClock.value=t;lakeEvening.value=night;lightScale.value=target.height;
 lakeSky.position.copy(cam.position);
 lakeScene.fog.color.set(0x9a97a0).lerp(new T.Color(0x586782),night);lakeScene.fog.density=.00175+.00056*night;
 lakeKeyLight.position.set(roadX(s)-69,roadY(s)+44.-night*15.,offset-s-43);lakeKeyLight.target.position.copy(bike.position);
 lakeKeyLight.color.set(0xffdcaf).lerp(new T.Color(0xffb990),night);lakeKeyLight.intensity=2.40-1.18*night;
 lakeAirLight.intensity=1.59-.27*night;lakeAirLight.color.set(0xd7e9ff).lerp(new T.Color(0xabc6ff),night);
 for(const skin of lakeTreeSkins)skin.color.set(0xc0bfb3).lerp(new T.Color(0x98a6b7),night);
 lakeLamp.position.copy(bike.position).add(V(0,.91,-1.05));lakeLamp.target.position.set(roadX(s+21),roadY(s+21)-.24,offset-s-21);
 lakeLamp.intensity=23.+94.*night;lakeScene.add(bike);for(const [o] of contacts)lakeScene.add(o);
 renderer.setRenderTarget(target);renderer.render(lakeScene,cam);
 scene.add(bike);for(const [o] of contacts)scene.add(o);
}

