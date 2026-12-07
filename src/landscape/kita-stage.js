// Working scenic study using the Kita relief, real footprints and an original
// farmhouse. X is east, -Z is north; scale is in metres. prepareKita returns
// an unparented group and an animation callback for the moving water.
function prepareKita(T, maps, footprints){
 const group=new T.Group(),levels=maps.relief.image,canvas=document.createElement('canvas');
 let rng=60424;const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 canvas.width=levels.width;canvas.height=levels.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(levels,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
 const sample=(e,n)=>{
  let fx=Math.max(0,Math.min(canvas.width-1.001,(e+2700)/5)),fy=Math.max(0,Math.min(canvas.height-1.001,(n+1700)/5)),x=Math.floor(fx),y=Math.floor(fy);fx-=x;fy-=y;
  function h(i,j){const k=(i+j*canvas.width)*4;return (data[k]*256+data[k+1])*.1;}
  return (h(x,y)*(1-fx)+h(x+1,y)*fx)*(1-fy)+(h(x,y+1)*(1-fx)+h(x+1,y+1)*fx)*fy-240;
 };
 const texCanvas=document.createElement('canvas');texCanvas.width=maps.hills.image.width;texCanvas.height=maps.hills.image.height;
 const cx=texCanvas.getContext('2d',{willReadFrequently:true});cx.drawImage(maps.hills.image,0,0);
 const pixels=cx.getImageData(0,0,texCanvas.width,texCanvas.height).data;
 const heights=[],ix=[],uv=[];const nx=556,ny=396;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const e=-2700+i*10,n=-1700+j*10;const wx=-67.-.85*n,st=6947.+.85*e,strip=st>6725&&st<7328?1.-smooth(28.+58.*zone(st,6783,6850,6881,6982),54.+80.*zone(st,6783,6850,6881,6982),Math.abs(wx-roadX(st))):0.;
  const ground=sample(e,n);heights.push(e,strip===0?ground:(1.-strip)*ground+strip*(kitaBase(wx,st)/.85-4.6),-n);uv.push(i/(nx-1),j/(ny-1));
  if(i&&j){const k=j*nx+i;ix.push(k-nx-1,k-nx,k,k-nx-1,k,k-1);}
 }
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(heights,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uv,2));terrain.setIndex(ix);terrain.computeVertexNormals();
 const lane=new Uint8Array(1024*4);
 for(let i=0;i<1024;i++){const st=6725.+615.*i/1023,v=Math.round((roadX(st)+64.)*320.);lane[i*4]=v>>8;lane[i*4+1]=v&255;lane[i*4+3]=255;}
 const crossSection=new T.DataTexture(lane,1024,1,T.RGBAFormat);crossSection.needsUpdate=true;
 const land=new T.MeshStandardMaterial({map:maps.hills,roughness:1});
 land.onBeforeCompile=shader=>{
  shader.uniforms.farmAtlas={value:maps.floor};shader.uniforms.crossSection={value:crossSection};
  shader.vertexShader='varying vec3 kitaPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkitaPoint=position;');
  shader.fragmentShader='uniform sampler2D farmAtlas,crossSection;varying vec3 kitaPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float stat=6947.+.85*kitaPoint.x,wx=-67.+.85*kitaPoint.z;
   if(stat>6726.&&stat<7339.){
    vec2 rg=texture2D(crossSection,vec2((stat-6725.)/615.,.5)).rg;
    float route=(rg.x*65280.+rg.y*255.)/320.-64.;
    float ridge=smoothstep(6790.,6848.,stat)*(1.-smoothstep(6891.,6984.,stat));
    if(abs(wx-route)<18.+25.*ridge)discard;
   }
   vec2 at=(vec2(kitaPoint.x,-kitaPoint.z)-vec2(-580.,-460.))/vec2(1320.,740.);
   vec2 ed=min(at,1.-at);
   float w=smoothstep(0.,.027,min(ed.x,ed.y));
   vec3 close=texture2D(farmAtlas,at).rgb;
   diffuseColor.rgb=mix(diffuseColor.rgb,close,w);
   vec3 groundNormal=normalize(cross(dFdx(kitaPoint),dFdy(kitaPoint)));
   float slope=1.-abs(groundNormal.y), elevation=smoothstep(26.,55.,kitaPoint.y), forest=max(elevation,smoothstep(.025,.20,slope));
   float leaf=sin(kitaPoint.x*.132+3.*sin(kitaPoint.z*.044))*.5+.5;
   float woodland=dot(diffuseColor.rgb,vec3(.26,.54,.20));
   float copper=smoothstep(.48,.78,.49+.22*sin(.030*kitaPoint.x+.014*kitaPoint.z)+.16*sin(.058*kitaPoint.z+.64*sin(.09*kitaPoint.x))+.08*leaf);
   vec3 canopy=mix(vec3(.012,.025,.018),vec3(.144,.153,.063),clamp(woodland*.97+.09*leaf,0.,1.));
   canopy=mix(canopy,vec3(.114,.063,.029)*(.49+1.27*woodland+.20*leaf),copper*.69);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(canopy,diffuseColor.rgb*vec3(.62,.76,.67),.29),forest*.83);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.97,.82),.34);
  `);
 };
 const hillMesh=new T.Mesh(terrain,land);hillMesh.receiveShadow=true;group.add(hillMesh);
 // Aerial photographs contain a small dark shadow on one side of each tree.
 // The broad canopy and conifer cards above that surface restore parallax.
 const treeGroups=Array.from({length:8},()=>[]);
 for(let j=0;j<220000;j++){
  const e=-1720+3490*random(),n=-380+2260*random(),near=e>-370&&e<850&&n<680;
  if(!near&&random()>.71)continue;
  const px=Math.round((e+2700)/5),py=Math.round((n+1700)/5),k=(px+py*texCanvas.width)*4;
  const R=pixels[k],G=pixels[k+1],B=pixels[k+2],h=sample(e,n);
  if(G<32||G<.86*R||G<B*.93||R+G+B>488||h<19+random()*10)continue;
  if(n<182&&e>68&&e<450)continue;
  const kind=j%4,shape=5.5+6.7*random(),scale=(.81+.35*random());
  const groves=.49+.22*Math.sin(e*.031+n*.014)+.15*Math.sin(n*.061+.63*Math.sin(e*.093))+.11*Math.sin(e*.014-n*.026);
  const ochre=groves>.54&&R>G*.79;
  treeGroups[kind+(ochre?4:0)].push([e,h-.22,-n,shape*scale*1.13,shape*1.28,(random()-.5)*.87,ochre?0xffedd0:(kind===0?0xe0d8a0:0xc8d5a5)]);
 }
 for(let t=0;t<8;t++){
  const geom=new T.PlaneGeometry(1,1);geom.translate(0,.5,0);
  const mat=new T.MeshBasicMaterial({map:t<4?maps['tree'+t]:tex['kita_autumn_'+(t-4)],alphaTest:.49,color:0xffffff,side:T.DoubleSide,fog:true});
  const rows=treeGroups[t],mesh=new T.InstancedMesh(geom,mat,rows.length),dummy=new T.Object3D(),color=new T.Color();
  rows.forEach(([x,y,z,w,h,a,c],k)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,1);dummy.rotation.y=a;dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix);mesh.setColorAt(k,color.setHex(c));});
  group.add(mesh);
 }
// Work from the parcel boundaries in the aligned orthophoto. Furrows run with
// each different field; low cut stalks and seed heads stand clear of the floor.
{
 const parcels=[
  [[390,261],[428,218],[461,240],[425,283]],
  [[427,284],[466,243],[497,263],[456,307]],
  [[458,309],[500,266],[523,280],[481,325]],
  [[367,298],[389,267],[453,310],[431,340]],
  [[432,342],[456,312],[479,329],[457,355]],
  [[470,240],[500,213],[540,218],[502,260]],
  [[504,262],[543,222],[561,224],[545,261],[526,279]],
  [[566,214],[589,207],[599,235],[576,243]],
  [[629,208],[660,202],[664,238],[643,240]],
  [[661,202],[680,203],[686,237],[666,239]],
  [[723,200],[754,206],[738,247],[716,242]],
  [[755,207],[783,217],[769,258],[740,248]],
  [[786,217],[813,223],[801,270],[772,259]],
  [[815,225],[850,243],[830,281],[803,272]],
  [[855,245],[887,263],[866,305],[834,284]]
 ];
 const pos=[],colors=[],tri=[],stalk=[],scolor=[],si=[];
 function quad(p,c,ix,a,b,d,e,shade){
  const start=p.length/3;for(let v of [a,b,d,e]){p.push(...v);c.push(...shade);}ix.push(start,start+1,start+2,start,start+2,start+3);
 }
 const obj=(e,n,y)=>[e,sample(e,n)+y,-n];
 let id=0;
 for(const shape of parcels){
  if(shape.length!==4)continue;
  const corners=shape.map(([x,y])=>[-580+x/940*1320,280-y/527*740]);
  function point(a,b){const [p,q,r,s]=corners;return p.map((v,k)=>(1-a)*(1-b)*v+a*(1-b)*q[k]+a*b*r[k]+(1-a)*b*s[k]);}
  const width=Math.hypot(corners[0][0]-corners[1][0],corners[0][1]-corners[1][1]);const rows=Math.max(13,Math.floor(width/.68)),across=15;
  const base=[[.182,.123,.055],[.096,.106,.055],[.204,.160,.077],[.166,.134,.056],[.133,.090,.054]][id%5];
  for(let i=0;i<rows;i++)for(let j=0;j<across;j++){
   const a=(i+.018)/rows,b=j/across,d=(i+.99)/rows,f=(j+1)/across;
   const corners=[point(a,b),point(d,b),point(d,f),point(a,f)];
   const mid=point((a+d)*.5,(b+f)*.5),wx=-67.-.85*mid[1],st=6947.+.85*mid[0];
   if(st>6770&&st<7330&&Math.abs(wx-roadX(st))<8.5)continue;
   const w=.9+.16*random()+.11*(i%2);
   quad(pos,colors,tri,...corners.map(v=>obj(v[0],v[1],.15)),base.map(k=>k*w));
   if(j>=across-1)continue;
   for(let k=0;k<8;k++){
    const [e,n]=point((i+.42+.14*random())/rows,(j+random())/across),h=.20+.18*random(),tone=.73+.34*random();
    const color=(id%5===1?[.217,.245,.086]:[.46,.33,.129]).map(v=>v*tone),at=sample(e,n)+.14;
    for(const s of [-1,1])quad(stalk,scolor,si,[e-.022,at,-n],[e+.024,at,-n],[e+.10*s+.012,at+h,-n+.03],[e+.10*s,at+h,-n+.03],color);
   }
  }
  id++;
 }
 for(const [p,c,i] of [[pos,colors,tri],[stalk,scolor,si]]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals();
  group.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})));
 }
}

 const prototypes=[];
 for(let i=0;i<4;i++)prototypes.push(miyamaFarmhouse(T,maps.straw,maps.normal,i+1));
 function shed(){
  const g=new T.Group(),walls=new T.Mesh(new T.BoxGeometry(10,2.9,6.7),new T.MeshStandardMaterial({color:0x91806a}));walls.position.y=1.48;g.add(walls);
  const roof=new T.MeshStandardMaterial({color:0x626364,roughness:.92});for(const side of [-1,1]){const wing=new T.Mesh(new T.BoxGeometry(11.1,.21,4.07),roof);wing.rotation.x=side*.39;wing.position.set(0,3.54,side*1.81);g.add(wing);}

  const wood=new T.MeshStandardMaterial({color:0x4a3d33}),plaster=new T.MeshStandardMaterial({color:0xd1c9ac}),frame=new T.MeshStandardMaterial({color:0x736858});
  function part(material,x,y,z,w,h,l){const m=new T.Mesh(new T.BoxGeometry(w,h,l),material);m.position.set(x,y,z);g.add(m);}
  for(let sign of [-1,1]){
   for(let i=0;i<4;i++){
    const x=-3.75+i*2.5;
    part(plaster,x,1.96,sign*3.38,2.27,1.31,.07);
    part(wood,x,.64,sign*3.39,2.29,.99,.08);
    if(i%2===1){part(wood,x,1.65,sign*3.45,1.73,1.53,.07);
     for(let j=0;j<6;j++)part(frame,x+.24*(j-2.5),1.67,sign*3.51,.042,1.38,.047);}
   }
   for(let i=0;i<3;i++)part(wood,sign*5.05,1.44,(i-1)*2.57,.12,2.73,.13);
   part(frame,sign*5.06,1.83,0,.12,.08,6.63);
  }
  return g;
 }
 prototypes.push(shed());const variants=prototypes.map(()=>[]);
 const selected=footprints.filter(b=>b.e>26&&b.e<464&&b.n>-65&&b.n<238&&b.area>66&&b.width>6.4).sort((a,b)=>b.area-a.area).slice(0,39);
 const chosen=new Set(selected);
 for(const b of footprints){
  if(b.e<-150||b.e>630||b.n<-175||b.n>245)continue;
  const wx=-67.-.85*b.n,st=6947.+.85*b.e;
  if(st>6870&&st<7320&&Math.abs(wx-roadX(st))<2.8+.48*.85*(Math.abs(Math.sin(b.angle))*b.length+Math.abs(Math.cos(b.angle))*b.width))continue;
  const thatch=chosen.has(b),variant=thatch?Math.floor(random()*4):4,sx=b.length/(thatch?12.5:11.1),sz=b.width/(thatch?8.6:8.);
  const hScale=Math.min(1.45,Math.max(.72,Math.sqrt(sx*sz)));
  variants[variant].push([b.e,sample(b.e,b.n),-b.n,sx,hScale,sz,b.angle]);
 }
 const dummy=new T.Object3D(),matrix=new T.Matrix4();
 variants.forEach((rows,i)=>{
  prototypes[i].updateMatrixWorld(true);prototypes[i].traverse(m=>{
   if(!m.isMesh)return;const copies=new T.InstancedMesh(m.geometry,m.material,rows.length);copies.castShadow=true;copies.receiveShadow=true;
   rows.forEach(([x,y,z,sx,sy,sz,a],k)=>{dummy.position.set(x,y,z);dummy.rotation.y=a;dummy.scale.set(sx,sy,sz);dummy.updateMatrix();matrix.multiplyMatrices(dummy.matrix,m.matrixWorld);copies.setMatrixAt(k,matrix);});group.add(copies);
  });
 });
 // Garden maples, persimmons and hedges continue the grown-in edge of the village.
 const garden=[];
 for(const b of selected){
  for(let i=0;i<4;i++){
   const angle=b.angle+(i+random()*.46)*Math.PI*.5,range=b.length*.58+1.4+random()*2.8,e=b.e+Math.cos(angle)*range,n=b.n+Math.sin(angle)*range;
   const h=i===0?4.8+3.3*random():1.5+1.9*random();garden.push([e,sample(e,n)-.03,-n,h,(random()-.5)*1.1,i===0&&random()<.49?0xe7a15b:0x91aa6d]);
  }
 }
 for(let t=0;t<4;t++){
  const geom=new T.PlaneGeometry(1,1);geom.translate(0,.5,0);const mat=new T.MeshBasicMaterial({map:maps['tree'+t],alphaTest:.48,side:T.DoubleSide});
  const subset=garden.filter((r,i)=>i%4===t);const m=new T.InstancedMesh(geom,mat,subset.length*2),o=new T.Object3D(),c=new T.Color();
  subset.forEach(([x,y,z,h,a,tint],i)=>{for(let l=0;l<2;l++){o.position.set(x,y,z);o.scale.set(h*1.14,h,1);o.rotation.y=a+1.57*l;o.updateMatrix();m.setMatrixAt(i*2+l,o.matrix);m.setColorAt(i*2+l,c.setHex(tint));}});
  group.add(m);
 }
 const mistClock={value:0},gate={value:0};
 const points=[],meta=[],jetPhase=[],ribbon=[],alpha=[],travel=[],surfaceIndex=[],cloudPos=[],cloudSeed=[];
 selected.forEach((b,i)=>{
  if((i+1)%4===0)return;
  const side=Math.cos(b.angle)>=0?1:-1,margin=b.width*.59+1.8;
  const x=b.e+side*Math.sin(b.angle)*margin,z=-b.n+side*Math.cos(b.angle)*margin;
  const y=sample(x,-z)+1.13,angle=-Math.PI*.44+(random()-.5)*3.49,run=14.+19.*random(),rise=8.8+8.6*random();
  const dx=run*Math.cos(angle),dz=run*Math.sin(angle),delay=.045+.49*random(),wind=random()*4.;
  for(let j=0;j<=31;j++){
   const t=j/31*.79,px=x+dx*t,py=y+4.*rise*t*(1.-t),pz=z+dz*t,radius=.059+.084*t;
   const head=ribbon.length/3;
   for(let l=0;l<5;l++){
    const a=2*Math.PI*l/5;ribbon.push(px+Math.cos(a)*radius,py+Math.sin(a)*radius,pz+Math.sin(a)*radius*.48);
    alpha.push(.40*(1.-t)**1.32*(.83+.14*Math.sin(24*t+wind)));travel.push(t,delay);
    if(j){const u=head+l,v=head+(l+1)%5;surfaceIndex.push(u-5,v-5,v,u-5,v,u);}
   }
  }
  for(let j=0;j<770;j++){points.push(x,y,z);meta.push(random(),dx,dz,rise,random(),random(),random(),random());jetPhase.push(delay);}
  for(let j=0;j<83;j++){
   const f=.32+.68*random();cloudPos.push(x+dx*f,y+4*rise*f*(1-f),z+dz*f);cloudSeed.push(f,random(),random(),delay);
  }
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ribbon,3));g.setAttribute('density',new T.Float32BufferAttribute(alpha,1));g.setAttribute('timing',new T.Float32BufferAttribute(travel,2));g.setIndex(surfaceIndex);
 const core=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{gate},vertexShader:'attribute float density;attribute vec2 timing;uniform float gate;varying float a;void main(){a=density*smoothstep(timing.y+.13*timing.x,timing.y+.13*timing.x+.12,gate);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.51,.62,.64,a);}'});
 const filament=new T.Mesh(g,core);group.add(filament);
 const geo=new T.BufferGeometry(),path=[],wobble=[];
 for(let i=0;i<meta.length;i+=8){path.push(...meta.slice(i,i+4));wobble.push(...meta.slice(i+4,i+8));}
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('jet',new T.Float32BufferAttribute(path,4));geo.setAttribute('wobble',new T.Float32BufferAttribute(wobble,4));geo.setAttribute('onset',new T.Float32BufferAttribute(jetPhase,1));
 const spray=new T.ShaderMaterial({uniforms:{time:mistClock,gate},transparent:true,depthWrite:false,vertexShader:`
 attribute vec4 jet,wobble;attribute float onset;uniform float time,gate;varying float a;
 void main(){float t=fract(jet.x+time*(.28+.08*wobble.x)),spread=.12+6.3*t*t;
 vec3 p=position+vec3(jet.y*t,4.*jet.w*t*(1.-t),jet.z*t);
 p+=vec3((wobble.x-.5)*spread,(wobble.y-.5)*spread,(wobble.z-.5)*spread)+vec3(2.8,0.,1.1)*t*t*t;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((.095+.41*t*t)*680./-mv.z,.85,4.7);
 a=(.17+.25*wobble.w)*(1.-.75*t)*smoothstep(onset+.13*t,onset+.13*t+.12,gate);}`,fragmentShader:`varying float a;void main(){float d=dot(gl_PointCoord-.5,gl_PointCoord-.5);if(d>.25)discard;gl_FragColor=vec4(.62,.68,.66,a*(1.-smoothstep(.01,.25,d)));}`});
 const beads=new T.Points(geo,spray);beads.frustumCulled=false;group.add(beads);
 const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cloudPos,3));cg.setAttribute('seed',new T.Float32BufferAttribute(cloudSeed,4));
 const cm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:mistClock,gate},vertexShader:`uniform float time,gate;attribute vec4 seed;varying float strength;
 void main(){float age=fract(seed.y+time*(.096+.043*seed.z));float width=.7+3.9*seed.x;
 vec3 p=position+vec3(2.3+5.2*seed.x,.78,1.8)*age+vec3(sin(seed.y*74.),.56*cos(seed.z*57.),sin(seed.y*135.))*(.4+age)*width;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((1.8+3.5*age+2.8*seed.x)*610./-mv.z,2.,72.);
 strength=.018*sin(age*3.14159)*smoothstep(seed.w+.05,seed.w+.24,gate);}`,fragmentShader:`varying float strength;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);gl_FragColor=vec4(.57,.68,.68,strength*exp(-16.*r)*(1.-smoothstep(.16,.25,r)));}`});
 const sprayFog=new T.Points(cg,cm);sprayFog.frustumCulled=false;group.add(sprayFog);
 return {group,sample,animate(t,opening){mistClock.value=t;gate.value=opening;filament.visible=beads.visible=sprayFog.visible=opening>.01;}};
}
