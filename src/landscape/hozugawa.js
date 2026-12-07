// Hozu's east/north survey is rotated onto the scene's downstream axis.
const hozuScene=new T.Scene(),hozuLand=new T.Group(),hozuNative=new T.Group();
hozuScene.add(hozuLand);hozuLand.add(hozuNative);
const hozuReach=window.HOZU_REACH,riverAnchor=hozuReach.stations[630],hozSin=.76,hozCos=Math.sqrt(1-hozSin*hozSin);
const hozAngle=Math.asin(hozSin),hozStation=8840,hozX=-22.5,hozDem=asoRaster(tex['hozu-relief']);
hozuNative.rotation.y=hozAngle;hozuNative.position.set(hozX-hozCos*riverAnchor[1]+hozSin*riverAnchor[2],0,-hozStation+hozSin*riverAnchor[1]+hozCos*riverAnchor[2]);
function hozuAt(chain){const z=clamp(chain/4,0,hozuReach.stations.length-1.00001),i=Math.floor(z),a=hozuReach.stations[i],b=hozuReach.stations[i+1];return a.map((v,j)=>mix(v,b[j],z-i));}
function hozuWorld(e,n){const x=e-riverAnchor[1],y=n-riverAnchor[2];return [hozX+hozCos*x-hozSin*y,hozStation+hozSin*x+hozCos*y];}
function hozuGeo(x,s){return [riverAnchor[1]+hozCos*(x-hozX)+hozSin*(s-hozStation),riverAnchor[2]-hozSin*(x-hozX)+hozCos*(s-hozStation)];}
const hozuLevel=chain=>11.08-.00123*(chain-2520);
const hozuBanks=[];
for(let i=475;i<779;i++){const a=hozuReach.stations[i],w=hozuWorld(a[1],a[2]);hozuBanks.push([w[1],w[0],a[5],a[6],a[0]]);}
function hozuBank(s){
 let l=0,h=hozuBanks.length-1;while(h-l>1){const mid=(l+h)>>1;if(hozuBanks[mid][0]<=s)l=mid;else h=mid;}
 const a=hozuBanks[l],b=hozuBanks[h],u=clamp((s-a[0])/(b[0]-a[0]),0,1);return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u),mix(a[4],b[4],u)];
}
function hozuGround(x,s,bank){
 const [e,n]=hozuGeo(x,s),raw=(hozDem((e+3200)/6400,(n+2100)/4200)-49)*.91+11.0;
 if(s<8430||s>9270||x<-155||x>150)return raw;
 const [center,left,right,chain]=bank||hozuBank(s),d=x-center,w=d<0?left:right,edge=Math.abs(d)-w,wl=hozuLevel(chain);
 const stone=.89*Math.sin(.115*s+.21*x)+1.3*(fractal(x*.22,s*.13)-.5);
 const alluvial=mix(wl-2.6+.75*Math.cos(d*.12),wl+.32+.56*edge+.52*stone,smooth(-2.2,.8,edge));
 let h=mix(alluvial,raw,smooth(2.1,15.5,edge));
 const abut=(1.-smooth(2.5,7.6,Math.abs(s-8784.0)))*(1.-smooth(3.6,7.8,Math.min(Math.abs(x-2.1),Math.abs(x+49.9))));
 h=mix(h,18.15,abut);
 const spur=zone(s,8465,8550,8622,8752)*smooth(-1.,19.,d-right)*(1.-smooth(70.,138.,x));
 const slope=roadY(s)+(x-roadX(s))*.38+1.95*stone;
 h=mix(h,Math.max(h,slope),spur);
 const rise=zone(s,8492,8586,8630,8750),dx=x-roadX(s),width=Math.abs(dx),y=roadY(s);
 const cut=y-.15-.048*Math.min(width,3.8)+dx*(dx<0?.72:.52)*smooth(3.3,16,width)+stone*smooth(3.4,15,width);
 const stoneSpur=zone(s,8818,8845,8884,8921)*smooth(3.85,12.,dx)*(1.-smooth(33.,90.,dx));
 h=mix(h,Math.max(h,y+3.7+.23*dx+1.64*stone),stoneSpur);
 const terrain=mix(h,cut,(1.-smooth(4.3,14.+31.*rise,width))*smooth(-2.8,.82,edge));
 return mix(h,terrain,zone(s,8470,8542,9152,9240));
}
const gorgeBounce=new T.DirectionalLight(0xd6e8ed,.97);gorgeBounce.position.set(-53,47,17);hozuScene.add(gorgeBounce);
const riverFill=new T.HemisphereLight(0xd3deee,0x86755f,1.61),riverSun=new T.DirectionalLight(0xffdfb0,2.21);
riverSun.castShadow=true;riverSun.shadow.mapSize.set(1536,1536);Object.assign(riverSun.shadow.camera,{left:-64,right:64,top:63,bottom:-48,near:1,far:203});riverSun.shadow.bias=-.00024;riverSun.shadow.normalBias=.042;
hozuScene.add(riverFill,riverSun,riverSun.target);hozuScene.fog=new T.FogExp2(0xb1bdc0,.00182);
const hozuTime={value:0},hozOffset={value:0};
const hozTerrainMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{aerial:{value:tex['hozu-aerial']},ground:{value:tex['floor-diffuse']},cliff:{value:tex['scan_rock_face_02_albedo']},stones:{value:tex.daisen_gravel},origin:hozOffset},
vertexShader:`attribute vec2 shore;varying vec3 q,n;varying vec2 air,bank;void main(){q=position;n=normalize(normal);air=uv;bank=shore;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
fragmentShader:shaderNoise+`uniform sampler2D aerial,ground,cliff,stones;uniform float origin;varying vec3 q,n;varying vec2 air,bank;
void main(){vec3 normal=normalize(n),world=q+vec3(0.,0.,origin);float d=distance(cameraPosition,world),variation=fb(q.xz*.057);
 vec3 weights=pow(abs(normal),vec3(3.5));weights/=max(.001,weights.x+weights.y+weights.z);
 vec3 bed=texture2D(cliff,q.zy*.257).rgb*weights.x+texture2D(cliff,q.xz*.25).rgb*weights.y+texture2D(cliff,q.xy*.257).rgb*weights.z;
 vec3 duff=texture2D(ground,q.xz*.32).rgb;
 float slope=smoothstep(.16,.68,1.-abs(normal.y)),rock=max(slope,.85*(1.-smoothstep(2.8,13.,abs(bank.x))));
 vec3 dirt=.012+duff*vec3(.39,.40,.22);vec3 lith=vec3(.044,.053,.049)+bed*vec3(.56,.59,.59);
 float warm=smoothstep(.46,.72,variation);
 float lum=dot(bed,vec3(.27,.55,.18));lith=vec3(.038,.047,.045)+vec3(.33,.37,.34)*lum;
 vec2 soilUV=q.xz*.26+vec2(variation*.87,variation*.41);
 vec3 humus=texture2D(ground,soilUV*mat2(.71,.70,-.70,.71)).rgb;
 dirt=vec3(.013,.023,.015)+(.49*duff+.51*humus)*mix(vec3(.28,.39,.25),vec3(.41,.32,.19),warm);
 float moss=smoothstep(.20,.58,variation+.12*fb(q.xz*.41)-.23*slope);
 lith=mix(lith,vec3(.018,.031,.020)+bed*vec3(.22,.30,.18),moss*.68);
 vec3 near=mix(dirt,lith,rock);vec3 photo=texture2D(aerial,air).rgb;
 vec3 far=vec3(.021,.041,.031)+photo*vec3(.72,.88,.79);
 vec3 col=mix(near,far,smoothstep(45.,194.,d)*(.74+.19*smoothstep(70.,148.,abs(bank.x))));
 col*=.75+.27*max(0.,dot(normal,normalize(vec3(.48,.63,-.39))))+.20*variation;
 col=mix(col,mix(col,vec3(.35,.43,.44),.86),1.-exp(-d*.00124));
 gl_FragColor=vec4(col,1.);}`});
{
 const across=[],along=[];for(let x=-1270;x< -150;x+=13)across.push(x);for(let x=-150;x<=150;x+=1.7)across.push(x);for(let x=163;x<=1320;x+=13)across.push(x);
 for(let s=7150;s<8470;s+=13)along.push(s);for(let s=8470;s<=9210;s+=2.)along.push(s);for(let s=9223;s<10470;s+=13)along.push(s);
 const p=[],uv=[],sh=[],ix=[];for(const [i,s] of along.entries()){const bank=hozuBank(s),axis=roadX(s);for(const [j,a] of across.entries()){const x=a+axis*(1.-smooth(13.,77.,Math.abs(a))),[e,n]=hozuGeo(x,s),k=p.length/3;
 p.push(x,hozuGround(x,s,bank),-s);uv.push((e+3200)/6400,1.-(n+2100)/4200);sh.push(Math.abs(x-bank[0])-(x<bank[0]?bank[1]:bank[2]),0);
 if(i&&j){const l=across.length;ix.push(k-l-1,k-l,k,k-l-1,k,k-1);}}}
 const g=geometry(p,null,ix,uv);g.setAttribute('shore',new T.Float32BufferAttribute(sh,2));hozuLand.add(new T.Mesh(g,hozTerrainMat));
}
const hozuSky=new T.Mesh(new T.SphereGeometry(2000,45,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{pano:{value:tex.ravine_dawn}},vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D pano;varying vec3 ray;void main(){vec3 r=normalize(ray);vec3 p=texture2D(pano,vec2(fract(.33+atan(r.z,r.x)/6.283185),clamp(.5+asin(r.y)/3.14159,.01,.99))).rgb;float h=smoothstep(0.,.64,r.y),sun=max(0.,dot(r,normalize(vec3(.49,.32,-.7))));vec3 c=mix(vec3(.75,.71,.60),vec3(.205,.404,.59),h)*(.73+.56*dot(p,vec3(.28,.55,.17)));c+=vec3(.39,.239,.107)*pow(sun,18.);gl_FragColor=vec4(c,1.);}`}));
hozuSky.renderOrder=-99;hozuScene.add(hozuSky);
{
 const p=[],col=[],uv=[],ix=[],fade=[],edges=[-3.59,-3.38,-3.10,-2.6,-1.42,0,1.42,2.60,3.10,3.38,3.59];
 for(let i=0;i<=678;i++){const s=8516+i;for(const [j,a] of edges.entries()){const q=fractal(s*.149,a*.81),c=smooth(2.76,3.61,Math.abs(a)),x=roadX(s)+a+c*(q-.47)*.65,k=p.length/3;
 p.push(x,roadY(s)+.020-.051*(a/3.59)**2-.048*c,-s);uv.push(a*.39+q*.05,s*.31);const track=Math.exp(-((Math.abs(a)-1.37)**2)/.255),l=.91+.22*q-.18*track;
 col.push(l*.96,l*.91,l*.83);fade.push(1.-smooth(2.95,3.58,Math.abs(a)+.22*(q-.5)));
 if(i&&j){const n=edges.length;ix.push(k-n-1,k-n,k,k-n-1,k,k-1);}}}
 const g=geometry(p,col,ix,uv);g.setAttribute('shoulderAlpha',new T.Float32BufferAttribute(fade,1));const roadSurface=lakeRoadSkin.clone();roadSurface.onBeforeCompile=lakeRoadSkin.onBeforeCompile;roadSurface.color.set(0xb8bbae);const m=new T.Mesh(g,roadSurface);m.receiveShadow=true;m.renderOrder=-1;hozuLand.add(m);
}
const riverRocks=[[2369,3.5,1.7],[2402,-4.1,1.3],[2449,6.1,2.8],[2491,-6.3,2.2],[2544,3.8,2.1],[2582,6.2,1.8],[2602,-3.0,1.9],[2639,3.1,2.2],[2664,-4.,1.2],[2701,7.1,2.2],[2727,-5.7,1.6],[2753,3.1,1.7]];
const flowSheet=makeHozuSurface(T,hozuReach,{level:hozuLevel,rocks:riverRocks,sky:tex.ravine_dawn});
hozuNative.add(flowSheet.mesh);
const bankReflect=new Reflector(new T.PlaneGeometry(1100,1300),{clipBias:.0025,textureWidth:672,textureHeight:356,multisample:0});
bankReflect.rotation.x=-Math.PI/2;bankReflect.visible=false;hozuScene.add(bankReflect);
const reflectedPV={value:new T.Matrix4()},reflectionMap={value:bankReflect.getRenderTarget().texture};
Object.assign(flowSheet.mesh.material.uniforms,{reachReflection:reflectionMap,reachProject:reflectedPV});
flowSheet.mesh.material.fragmentShader=flowSheet.mesh.material.fragmentShader.replace('uniform float seconds;','uniform sampler2D reachReflection;uniform mat4 reachProject;uniform float seconds;').replace('float bed=noise2',`vec4 proj=reachProject*vec4(local,1.);vec2 reflUV=proj.xy/proj.w+clamp(slope*.115,vec2(-.017),vec2(.017));float valid=smoothstep(.012,.085,min(min(reflUV.x,reflUV.y),min(1.-reflUV.x,1.-reflUV.y)));env=mix(env,texture2D(reachReflection,clamp(reflUV,.002,.998)).rgb,.93*valid);float bed=noise2`);
function hozuPlace(model,chain,side,elev){const q=hozuAt(chain);model.position.set(q[1]-q[4]*side,hozuLevel(chain)+elev,-q[2]-q[3]*side);model.rotation.y=Math.atan2(q[4],q[3]);return model;}
function hozuInst(geo,mat,rows,shade=true){if(!rows.length)return;const o=lakeInst(geo,mat,rows);o.castShadow=shade;o.receiveShadow=true;hozuLand.add(o);return o;}
const gorgeBridge=makeHozuFootbridge(T);hozuPlace(gorgeBridge,2464,-.40,7.30);gorgeBridge.rotateY(Math.PI/2);hozuNative.add(gorgeBridge);
const bookWall=makeBeddedChert(T,73413,{grain:tex.scan_rock_face_02_albedo,normal:tex.scan_rock_face_02_n});
hozuPlace(bookWall,2600,hozuAt(2600)[5]+.92,-.2);bookWall.scale.set(1.78,1.61,1.30);hozuNative.add(bookWall);
const lowWall=makeBeddedChert(T,8562,{grain:tex.scan_rock_face_01_albedo,normal:tex.scan_rock_face_01_n});
hozuPlace(lowWall,2637,hozuAt(2637)[5]+1.1,-.5);lowWall.scale.set(.73,.66,.84);hozuNative.add(lowWall);
// A second exposure in the road cutting shows the thin beds at arm's-eye scale.
const nearBook=makeBeddedChert(T,93486,{grain:tex.scan_rock_face_01_albedo,normal:tex.scan_rock_face_01_n});
nearBook.position.set(4.7,roadY(8864)-.8,-8864);nearBook.rotation.y=-1.49;nearBook.scale.set(1.03,1.10,.91);hozuLand.add(nearBook);
const hozuBoat=makeHozuBoat(T);hozuNative.add(hozuBoat.boat);
{
 const sets=[[],[],[]],r=rng(117943);
 for(const [chain,side,radius] of riverRocks){const a=hozuAt(chain),[x,s]=hozuWorld(a[1]-a[4]*side,a[2]+a[3]*side),k=Math.floor(r()*3),rec=scanLibrary.rock_moss_set_01[k];sets[k].push([x,hozuLevel(chain)-radius*.45,s,radius*1.88/rec.size[0],radius*.91/rec.size[1],radius*1.44/rec.size[2],r()*TAU]);}
 for(let i=0;i<4500;i++){let s=8555+r()*588,bank=hozuBank(s),side=i%2?1:-1,d=side*((side<0?bank[1]:bank[2])-.69+r()**1.5*6.9),x=bank[0]+d;if(Math.abs(roadX(s)-x)<4.1)continue;
 const k=i%3,rec=scanLibrary.rock_moss_set_01[k],b=.20+.96*r()**2;if(fractal(x*.091,s*.103)<.42)continue;sets[k].push([x,hozuGround(x,s)-b*.23,s,b*1.61/rec.size[0],b*.65/rec.size[1],b/rec.size[2],r()*TAU]);}
 sets.forEach((a,i)=>{const o=scanLibrary.rock_moss_set_01[i];hozuInst(o.geo,o.surface,a);});
}

{
 const r=rng(426320),stands=Array.from({length:4},()=>[]),pines=Array.from({length:5},()=>[]),maples=Array.from({length:6},()=>[]),ferns=Array.from({length:3},()=>[]),plume=Array.from({length:4},()=>[]);
 const keep=(x,s,bank,d)=>Math.abs(x-bank[0])>(x<bank[0]?bank[1]:bank[2])+1.45&&!(s>8715&&s<9075&&d>-105&&d<25&&x>bank[0]-bank[1]-13);
 for(let i=0;i<20500;i++){
  const far=i<9000,s=far?8100+r()*1450:8542+r()*607,x=far?-600+r()*1170:roadX(s)+(r()>.51?1:-1)*(10.+r()**1.28*153),bank=hozuBank(s),d=x-roadX(s);
  if(Math.abs(d)<14.6||!keep(x,s,bank,d)||s>8872&&s<8979&&Math.abs(x-bank[0]+bank[1])<25)continue;
  const patch=fractal(x*.013,s*.012),y=hozuGround(x,s,bank);if(patch<.23||y<10.9)continue;
  const k=i%4,size=6.4+(2.+r()*11.)*(.72+patch*.55),width=size*[1.04,.85,.87,.64][k],yaw=Math.atan2(roadX(s)-x,17*(r()-.5))+.41*(r()-.5),tone=.72+.22*r();
  for(let j=0;j<2;j++){const a=yaw+j*1.54,off=([.73,.458,.628,.556][k]-.5)*width;
   stands[k].push([x-Math.cos(a)*off,y+.49*size-.17,s-Math.sin(a)*off,width,size,1,a,tone*(.85+.46*patch),tone*(.92+.2*patch),tone*(.74+.10*patch)]);}
 }
 const plane=new T.PlaneGeometry(1,1);
 for(let k=0;k<4;k++){const m=new T.MeshBasicMaterial({map:tex['ravine_tree_'+k],color:0xa7af99,side:T.DoubleSide,alphaTest:.45});hozuInst(plane,m,stands[k]);}
 for(let i=0;i<479;i++){
  const s=8576+r()*555,side=i%2?1:-1,d=side*(8.+53*r()),x=roadX(s)+d,b=hozuBank(s);if(!keep(x,s,b,d)||d>0&&d<22&&s>8716&&s<9092)continue;
  const k=i%5,sc=.48+.83*r();pines[k].push([x,hozuGround(x,s)-.15,s,sc*1.04,sc*(.92+.3*r()),sc,r()*TAU]);
 }
 for(let i=0;i<150;i++){
  const s=8580+r()*530,b=hozuBank(s),x=i%3?b[0]-b[1]-10.-17.*r():roadX(s)+24+22*r();
  if(s>8871&&s<8960&&x<b[0]&&x>b[0]-b[1]-20)continue;
  const k=i%6,sc=.52+.81*r();maples[k].push([x,hozuGround(x,s)-.1,s,sc,sc,sc,r()*TAU]);
 }
 for(let k=0;k<5;k++)hozuInst(k%2?pineForms[k]:cedarForms[k],forestMaterial,pines[k]);
 for(let k=0;k<6;k++){const m=new T.MeshLambertMaterial({map:tex.maple_spray,side:T.DoubleSide,alphaTest:.40,color:[0xa56834,0x986043,0x896235,0xaf4b2c,0x9e7b48,0x926435][k]});hozuInst(mapleForms[k].trunk,fineWood,maples[k]);hozuInst(mapleForms[k].leaves,m,maples[k]);}
 for(let i=0;i<10500;i++){const s=8570+563*r(),d=(i%2?1:-1)*(3.70+14*r()**1.7),x=roadX(s)+d,b=hozuBank(s),y=hozuGround(x,s,b);if(y<hozuLevel(b[3])+.41||fractal(x*.19,s*.064)<.43)continue;
  const n=.24+.57*r();(i%3?ferns[i%3]:plume[i%4]).push([x,y-.023,s,n,n,n,r()*TAU]);}
 const dry=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,color:0xb7ab8f});
 ferns.forEach((a,k)=>hozuInst(fernTypes[k],fernSkin,a,false));plume.forEach((a,k)=>hozuInst(plumes[5+k],dry,a,false));
}
{
 const r=rng(45641),g=group(hozuLand);
 for(const [lo,hi] of [[8692,8715],[8750,8771],[8811,8827],[8859,8882],[8900,8910],[9006,9019]]){
  let last=null;for(let s=lo;s<hi;s+=2.85+.34*r()){
   const x=roadX(s)-3.96-.21*r(),y=hozuGround(x,s);
   rod(g,tanCedar,[x,y-.11,-s],[x-.035,y+.87,-s],.116,.084);
   if(last){rod(g,tanWood,[x,y+.67,-s],[last[0],last[1]+.67,-last[2]],.077,.073);rod(g,tanEnd,[x,y+.39,-s],[last[0],last[1]+.39,-last[2]],.049);}
   last=[x,y,s];
  }
 }
 batch(g);
}

{
 // Thin wet boulders and overhanging trees occupy the intertidal-looking strip
 // between water and the bigger forest. Keep open sightlines to the two abutments.
 const r=rng(428917),rock=[[],[],[]],pine=Array.from({length:5},()=>[]),crown=Array.from({length:6},()=>[]),brush=Array.from({length:3},()=>[]);
 for(let i=0;i<3900;i++){
  const s=8584+535*r(),b=hozuBank(s),d=2.15+r()**1.3*22.2,x=b[0]-b[1]-d,y=hozuGround(x,s,b);
  const shape=Math.floor(i/3)%3,stone=scanLibrary.rock_moss_set_01[shape],f=fractal(x*.094,s*.049),hero=s>8866&&s<8970;
  if(i%3===0&&f>.33){const k=(hero?.79:1.)*(.49+2.1*r()**1.5);rock[shape].push([x,y-.30*k,s,k*(1.13+.40*r())/stone.size[0],k*.72/stone.size[1],k*1.43/stone.size[2],TAU*r()]);}
  if(i%13===0&&f>.32&&!(hero&&d<15.)&&Math.abs(s-8784)>8.7){const k=.40+.65*r();pine[i%5].push([x,y-.11,s,k*1.32,k*.81,k*1.17,TAU*r()]);}
  if(i%8===0&&f>.29&&(!hero||d>15.8)){const k=.34+.63*r();crown[i%6].push([x,y-.17,s,k,k*.92,k,r()*TAU]);}
  if(i%2===0){const k=.42+.86*r();brush[i%3].push([x,y-.037,s,k,k,k,TAU*r()]);}
 }
 for(let i=0;i<3;i++){const m=scanLibrary.rock_moss_set_01[i];hozuInst(m.geo,m.surface,rock[i]);hozuInst(fernTypes[i],fernSkin,brush[i],false);}
 for(let i=0;i<5;i++)hozuInst(pineForms[i],forestMaterial,pine[i]);for(let i=0;i<6;i++){
  const v=mapleForms[i],mat=new T.MeshLambertMaterial({map:tex.maple_spray,side:T.DoubleSide,alphaTest:.42,color:[0x916738,0x9e582e,0x9d7d3e,0xad6c38,0x96894c,0x7b723e][i]});
  hozuInst(v.trunk,fineWood,crown[i]);hozuInst(v.leaves,mat,crown[i]);}
 const fill=group(hozuLand);
 for(let i=0;i<61;i++){const s=8835+r()*60,x=roadX(s)+6.5+3.6*r(),y=hozuGround(x,s),f=.38+.58*r(),m=scanLibrary.rock_moss_set_01[i%3];
  const o=part(fill,m.geo,m.surface,x,y-.10,-s,f*2./m.size[0],f*.72/m.size[1],f*1.47/m.size[2]);o.rotation.y=r()*TAU;}
 for(const [x,s,k,f] of [[8.1,8850,0,1.37],[7.9,8872,2,1.44],[11.8,8884,3,1.19],[-55.,8918,1,1.06],[-49.,8941,0,1.32]]){
  const y=hozuGround(x,s);for(const g of gardenTreeForms[k]){const obj=part(fill,g,forestMaterial,x,y-.12,-s,f,f,f);obj.rotation.y=k*.62;}}
 batch(fill);
}

{
 hozuLand.updateWorldMatrix(true,true);
 const r=rng(111420),clumps=[[],[],[]],trees=Array.from({length:5},()=>[]),debris=[[],[],[]];
 for(const obj of [bookWall,nearBook,lowWall]){
  for(let i=0;i<93;i++){
   const x=(r()-.5)*40,pt=obj.userData.rimAt(x),back=r()*1.4;pt[1]+=.35*back;pt[2]-=back;
   const w=obj.localToWorld(V(...pt)),k=i%3,f=.46+r()*.73;
   clumps[k].push([w.x,w.y-.14,-w.z,f,f*.72,f,r()*TAU]);
   if(i%12===0&&Math.abs(x)>4){const j=i%5,sc=.36+.45*r();trees[j].push([w.x,w.y-.21,-w.z,sc*1.28,sc*.81,sc,r()*TAU]);}
   if(i%7===0){const z=scanLibrary.rock_moss_set_01[k],h=.37+.66*r();debris[k].push([w.x,w.y-h*.29,-w.z,h*1.45/z.size[0],h*.69/z.size[1],h/z.size[2],r()*TAU]);}
  }
 }
 for(let i=0;i<3;i++){hozuInst(fernTypes[i],fernSkin,clumps[i]);const z=scanLibrary.rock_moss_set_01[i];hozuInst(z.geo,z.surface,debris[i]);}
 for(let i=0;i<5;i++)hozuInst(pineForms[i],forestMaterial,trees[i]);
 const abut=group(hozuLand),bankStones=[[],[],[]];
 for(const sign of [-1,1]){
  const tip=gorgeBridge.localToWorld(V(sign*26,0,0));
  const outside=gorgeBridge.localToWorld(V(sign*32,0,0));const dir=outside.clone().sub(tip);dir.y=0;dir.normalize();
  const along=Math.atan2(dir.x,dir.z),perp=V(dir.z,0,-dir.x);
  for(let j=0;j<15;j++){
   const u=j*.58,x=tip.x+u*dir.x,z=tip.z+u*dir.z,h=hozuGround(x,-z),deck=mix(tip.y-.10,h+.14,smooth(0.,7.,u));
   if(Math.abs(x-roadX(-z))<3.63)break;
   const slab=box(abut,tanGranite,x,deck-.09,z,2.9,.22,.59);slab.rotation.y=along;
   for(const side of [-1,1]){
    const px=x+perp.x*side*1.46,pz=z+perp.z*side*1.46;
    for(let k=0;k<4;k++){const stone=scanLibrary.rock_moss_set_01[(j+k)%3],y=deck-.31-k*.39;if(y<hozuGround(px,-pz)-.45)break;
     bankStones[(j+k)%3].push([px,y,-pz,.68/stone.size[0],.46/stone.size[1],.82/stone.size[2],along+.16*r()]);}
   }
  }
 }
 batch(abut);bankStones.forEach((rows,i)=>{const z=scanLibrary.rock_moss_set_01[i];hozuInst(z.geo,z.surface,rows);});
}
function renderHozu(t,s,offset,cam,target){
 hozuLand.position.z=offset;hozOffset.value=offset;hozuTime.value=t;flowSheet.clock.value=t-1450.;
 hozuSky.position.copy(cam.position);riverSun.position.set(roadX(s)+57,roadY(s)+75,offset-s-51);riverSun.target.position.copy(bike.position);
 const chain=2575+1.75*(t-1494.),q=hozuAt(chain),lateral=-1.6+1.96*Math.sin(.071*(t-1489));
 hozuPlace(hozuBoat.boat,chain,lateral,.04);hozuBoat.boat.rotation.set(0,Math.atan2(q[4],q[3])-Math.PI*.5,0);hozuBoat.pose(t);
 hozuScene.add(bike);for(const [o] of contacts)hozuScene.add(o);
 hozuScene.updateMatrixWorld(true);
 bankReflect.position.set(0,hozuLevel(hozuBank(s)[3]),offset-s);bankReflect.updateMatrixWorld(true);
 renderer.setRenderTarget(target);
 flowSheet.mesh.visible=false;bankReflect.onBeforeRender(renderer,hozuScene,cam);bankReflect.visible=false;flowSheet.mesh.visible=true;
 reflectedPV.value.copy(bankReflect.material.uniforms.textureMatrix.value).multiply(bankReflect.matrixWorld.clone().invert());
 renderer.setRenderTarget(target);renderer.render(hozuScene,cam);scene.add(bike);for(const [o] of contacts)scene.add(o);
}


