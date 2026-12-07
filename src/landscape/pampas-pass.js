// A sheltered forest pass opens onto the grazed slopes of an old cinder cone.
const pastureR=rng(370159),pastureTime={value:0};
const previousSoil=terrainM.onBeforeCompile;
terrainM.onBeforeCompile=function(shader){
 previousSoil.call(this,shader);
 shader.uniforms.sward={value:tex.aso_grass};shader.uniforms.pastureTime=pastureTime;
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D sward;uniform float pastureTime;')
 .replace('#include <roughnessmap_fragment>',`
 float ps=mod(-wp.z,7368.);float plateau=smoothstep(4166.,4228.,ps)*(1.-smoothstep(4518.,4610.,ps));
 if(plateau>.001){
  vec2 q=vec2(wp.x,ps-4331.5);
  float grain=fb(q*vec2(.26,.13)),mosaic=fb(q*.046+vec2(wp.y*.028,0.));
  vec3 turf=texture2D(sward,q*.077+vec2(.38,.23)).rgb,stems=texture2D(sward,q*.37+vec2(.17,.62)).rgb;
  float grass=dot(turf,vec3(.23,.60,.17)),fibers=dot(stems,vec3(.30,.52,.18));
  float fold=sin(q.y*.128+q.x*.050+fb(q*.064)*6.1-pastureTime*.65);
  float blade=smoothstep(.05,.80,fold)*smoothstep(.31,.62,grain);
  float copper=smoothstep(.41,.67,mosaic+.10*grain);
  vec3 sod=mix(vec3(.071,.106,.037),vec3(.208,.215,.068),copper)*(.51+2.62*grass+.64*fibers);
  sod+=vec3(.035,.027,.009)*blade;
  vec2 radial=vec2(wp.x+83.5,ps-4331.5);float r=length(radial),theta=atan(radial.y,radial.x);
  float bank=(1.-smoothstep(56.,83.,r))*smoothstep(10.,21.,r);
  float gully=exp(-pow((theta-.39+.026*sin(r*.12))/.039,2.))+exp(-pow((theta+1.83+.030*sin(r*.12))/.043,2.));
  float trail=exp(-pow((theta+.61+.016*sin(r*.115))/.038,2.));
  sod*=1.-bank*clamp(.32*gully+.56*trail,0.,.61);
  vec3 lining=vec3(.092,.111,.061)*(.67+1.39*grass);
  sod=mix(sod,lining,(1.-smoothstep(9.1,17.4,r))*.61);
  float distanceFade=smoothstep(71.,294.,distance(wp,cameraPosition));
  sod=mix(sod,sod*vec3(.84,.92,1.)+vec3(.025,.045,.062),distanceFade*.53);
  diffuseColor.rgb=mix(diffuseColor.rgb,sod,plateau);
 }
 #include <roughnessmap_fragment>`);
};
terrainM.customProgramCacheKey=()=> 'wind through Aso grass 22';
// A local high-resolution mesh preserves the eleven-metre-deep dip in the measured summit.
{
 const distances=[];
 for(let d=-383;d< -150;d+=4.8)distances.push(d);
 for(let d=-149;d< -24;d+=1.19)distances.push(d);
 for(let d=-24;d< -4;d+=1.25)distances.push(d);
 distances.push(-4);
 const p=[],col=[],ix=[],cols=distances.length;
 for(let j=0;j<=312;j++){
  const s=4164+j*1.5,expand=zone(s,4164,4198,4602,4632);
  for(let k=0;k<cols;k++){
   const d=distances[k],span=d< -149?-149+(d+149)*expand:d,x=roadX(s)+span;
   const y=terrainH(x,s),gr=fractal(x*.06,s*.09);
   p.push(x,y,-s);col.push(.085+.065*gr,.10+.092*gr,.045+.04*gr);
   if(k&&j){const i=p.length/3-1;ix.push(i-cols-1,i-cols,i,i-cols-1,i,i-1);}
  }
 }
 const ground=mesh(geometry(p,col,ix),terrainM);ground.receiveShadow=true;
}
// A separate polar survey spans the outer rim beyond the cone. Its ground position
// stays fixed over the shot so the rider, the cone and the rim have different parallax.
const asoRange=group(scene),rangeOpacity={value:0};
const distantSod=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:true,
 uniforms:{show:rangeOpacity},
 vertexShader:`attribute float reach;varying vec3 site,face;varying float distanceBand;void main(){site=position;face=normal;distanceBand=reach;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 site,face;varying float distanceBand;uniform float show;`+shaderNoise+`
 void main(){vec3 n=normalize(face);if(n.y<0.)n=-n;
 float strata=fb(site.xz*.052+site.y*.072),fold=max(0.,dot(n,normalize(vec3(.62,.43,.55))));
 vec3 pasture=mix(vec3(.041,.070,.067),vec3(.142,.152,.103),strata)*(.31+1.04*fold);
 vec3 air=mix(vec3(.171,.218,.252),vec3(.296,.348,.390),distanceBand);
 gl_FragColor=vec4(mix(pasture,air,.23+.49*distanceBand),show);}`});
{
 const p=[],ix=[],reach=[],na=288,nr=68;
 for(let k=0;k<=nr;k++)for(let j=0;j<=na;j++){
  const u=j/na,v=Math.max(0,k-1)/(nr-1),a=(u-.5)*TAU;
  const rad=181.+635.*((Math.exp(2.0*v)-1.)/(Math.exp(2.)-1.));
  const relief=asoRimSample(u,v);
  const y=k===0?-67.:-10.4+(relief-831.)*mix(.10,.226,smooth(.02,.52,v))+35.*smooth(.11,.67,v);
  p.push(rad*Math.sin(a),y,-rad*Math.cos(a));reach.push(v);
  if(j&&k){const i=p.length/3-1,m=na+1;ix.push(i-m-1,i-m,i,i-m-1,i,i-1);}
 }
 const geo=geometry(p,null,ix);geo.setAttribute('reach',new T.Float32BufferAttribute(reach,1));
 mesh(geo,distantSod,asoRange);
}
const stemSway=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{fieldClock:pastureTime},
 vertexShader:`attribute float bend; varying vec3 tone;varying float faraway;uniform float fieldClock;
 void main(){vec4 pt=vec4(position,1.);
 #ifdef USE_INSTANCING
 pt=instanceMatrix*pt;
 #endif
 vec4 w=modelMatrix*pt;float gust=sin(w.z*.126+w.x*.052-fieldClock*.65+1.9*sin(w.x*.071+w.z*.017))+.32*sin(w.z*.36+w.x*.17-fieldClock*1.45);
 w.x+=bend*(.032+.098*gust);w.z+=bend*(.048*gust);
 tone=color*(.89+.13*bend+.073*gust*bend);faraway=length(cameraPosition-w.xyz);
 gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 tone;varying float faraway;void main(){vec3 col=mix(tone,vec3(.21,.26,.22),.49*smoothstep(47.,174.,faraway));gl_FragColor=vec4(col,1.);}`});
function pampasClump(seed,full){
 const r=rng(seed),p=[],colors=[],idx=[],flex=[];
 function put(q,c,b){p.push(...q);colors.push(...c);flex.push(b);}
 for(let j=0;j<(full?29:16);j++){
  const a=r()*TAU,bx=(r()-.5)*.54,bz=(r()-.5)*.52,reach=.19+r()*.48,h=.42+r()*.71,width=(full?.021:.039)+r()*.022;
  const hue=r(),c=[.10+.10*hue,.12+.10*hue,.032+.034*hue];
  for(let k=0;k<=4;k++){
   const u=k/4,dx=Math.cos(a)*reach*u*u,dz=Math.sin(a)*reach*u*u,y=h*(u-.26*u**3);
   const off=width*(1.-u*.974),sc=.51+.50*u;
   for(const side of [-1,1])put([bx+dx-side*Math.sin(a)*off,y,bz+dz+side*Math.cos(a)*off],c.map(l=>l*sc),u*u);
   if(k){const i=p.length/3-1;idx.push(i-3,i-2,i,i-3,i,i-1);}
  }
 }
 for(let j=0;j<(full?8:4);j++){
  const a=r()*TAU,x=(r()-.5)*.48,z=(r()-.5)*.48,h=.90+r()*.69,bow=.15+.33*r(),color=[.24,.215,.104];
  const at=u=>[x+(.08+Math.cos(a)*bow)*u*u,h*(u-.064*u**4),z+Math.sin(a)*bow*u*u];
  for(let k=0;k<=5;k++){const u=k/5,q=at(u);for(const sign of [-1,1])put([q[0]+sign*.008,q[1],q[2]],color,u*u);
   if(k){const i=p.length/3-1;idx.push(i-3,i-2,i,i-3,i,i-1);}}
  const tip=at(1),len=.21+r()*.23,sh=.83+r()*.25;
  for(let m=0;m<(full?20:10);m++){
   const f=m/(full?20:10),ang=a+(m%2===0?1:-1)*(.43+r()*.43);
   const ox=tip[0]+f*len*Math.cos(a)*.9,oy=tip[1]+len*f*.43,oz=tip[2]+f*len*Math.sin(a)*.9;
   const arm=(.07+.077*r())*(1.-.61*f),wid=(full?.0095:.016)*(1.-.52*f),cc=[.47*sh,.411*sh,.267*sh];
   const id=p.length/3;
   put([ox,oy,oz],color,.93);put([ox+Math.cos(ang)*arm*.48-wid,oy+.051,oz+Math.sin(ang)*arm*.47+wid],cc,1.);
   put([ox+Math.cos(ang)*arm,oy+.078+arm*.23,oz+Math.sin(ang)*arm],cc.map(v=>v*1.22),1.);idx.push(id,id+1,id+2);
  }
 }
 const g=geometry(p,colors,idx);g.setAttribute('bend',new T.Float32BufferAttribute(flex,1));return g;
}
const plumes=Array.from({length:9},(_,i)=>pampasClump(62063+i*627,i<5));
for(let i=0;i<4630;i++){
 const s=4176+pastureR()*255,side=i%5===0?1:-1,d=side*(halfWidth(s)+.20+pastureR()**1.9*(i%4===0?19.:7.5));
 if((s<4205&&side<0&&Math.abs(d)>9.)||(s>4310&&s<4391&&d>3.75&&d<10.4))continue;
 const x=roadX(s)+d,y=terrainH(x,s),f=.58+pastureR()*.84,n=fractal(x*.17,s*.107);
 if(n<.29||Math.abs(d)>7&&n<.38)continue;
 part(layer,plumes[i%5],stemSway,x,y-.04,-s,f,f*(.78+.35*n),f).rotation.y=pastureR()*TAU;
}
for(let i=0;i<3350;i++){
 const s=4206+pastureR()*221,d=-(10.+pastureR()**.87*151.),x=roadX(s)+d;
 const w=fractal(x*.135,s*.086);if(w<.47)continue;
 const y=terrainH(x,s),f=.59+pastureR()*.77;
 part(layer,plumes[5+i%4],stemSway,x,y-.06,-s,f*1.46,f*.78,f*1.4).rotation.y=pastureR()*TAU;
}
// Clusters of cedar mark the forest's edge and the swales in the grazing land.
for(let i=0;i<600;i++){
 const s=4156+pastureR()*272,side=i%2?1:-1;
 const d=side*(7.5+pastureR()*106.),x=roadX(s)+d,y=terrainH(x,s);
 const grove=s<4219 ? (1.-smooth(4178.,4226.,s)) : side===1&&d>52. ? .53 : 0.;
 if(pastureR()>grove||Math.hypot(x-coneX,s-coneS)<81.)continue;
 const f=.86+pastureR()*.72;
 part(layer,i%3===0?pineForms[i%5]:cedarForms[i%5],forestMaterial,x,y-.15,-s,f*1.17,f,f*1.15).rotation.y=pastureR()*TAU;
}
for(let i=0;i<235;i++){
 const s=4194+pastureR()*260.,d=-102.-pastureR()*144.,x=roadX(s)+d,rr=Math.hypot(x-coneX,s-coneS);
 if(rr<82.||fractal(d*.037,s*.049)<.52)continue;
 const f=.62+.61*pastureR();
 part(layer,cedarForms[i%5],forestMaterial,x,terrainH(x,s)-.16,-s,f*1.21,f,f*1.21).rotation.y=pastureR()*TAU;
}
// Distant grass gives way to dark windbreaks along drainage lines beyond the shoulder.
for(let i=0;i<690;i++){
 const s=4413+pastureR()*204.,d=(i%2?1:-1)*(13.+pastureR()*120.),x=roadX(s)+d;
 const creek=Math.sin(.044*s+.027*x)+.51*Math.cos(.076*x-.012*s);
 if((s>4400 && d<0 && Math.abs(d+brookOffset(s))<12.)||Math.abs(creek)>.56||fractal(x*.034,s*.031)<.36)continue;
 const f=.78+pastureR()*.72;
 part(layer,cedarForms[i%5],forestMaterial,x,terrainH(x,s)-.14,-s,f*1.23,f*1.05,f*1.23).rotation.y=pastureR()*TAU;
}
// A dark, raked fence marks a pasture boundary. The gaps at the crest preserve the view of the rim.
const paddockPosts=mat('#776f59',{map:tex.jukai_bark,roughness:.97});
const paddockWire=mat('#585952',{roughness:.59,metalness:.34});
for(const [sa,sb,side] of [[4204,4266,-1],[4281,4352,-1],[4261,4318,1]]){
 let previous;
 for(let s=sa;s<=sb;s+=5.90+pastureR()*.52){
  const d=side*(halfWidth(s)+1.82+.22*Math.sin(s*.21)),x=roadX(s)+d,y=terrainH(x,s);
  const post=V(x,y,-s),top=post.clone().add(V((pastureR()-.48)*.12,1.07+pastureR()*.13,(pastureR()-.48)*.09));
  rod(layer,paddockPosts,post.clone().add(V(0,-.18,0)).toArray(),top.toArray(),.077,.060);
  if(previous){for(const z of [.42,.83]){const a=previous.clone().add(V(0,z,0)),b=post.clone().add(V(0,z,0)),mid=a.clone().lerp(b,.5);mid.y-=.073;rod(layer,paddockWire,a.toArray(),mid.toArray(),.010);rod(layer,paddockWire,mid.toArray(),b.toArray(),.010);}}
  previous=post;
 }
}
// A small grazing herd below the road provides a scale reference for the crater.
// Each hoof lands individually on the sloping paddock.
const redCoats=['#875239','#985d3d','#784c38'].map(c=>mat(c,{roughness:.92})),muzzle=mat('#51443c',{roughness:.93});
for(const [s,d,yaw,size,raised] of [[4279,-24,.26,1.04,0],[4285,-22,.78,.73,1],[4297,-30,2.61,1.,0],[4314,-26,2.11,.96,0],[4322,-35,1.07,.90,1],[4349,-23,1.42,.99,0]]){
 const x=roadX(s)+d,g=group(layer,x,terrainH(x,s),-s,yaw),coat=redCoats[Math.floor(s)%3];
 const cs=Math.cos(yaw),sn=Math.sin(yaw),height=(lx,lz)=>terrainH(x+size*(lx*cs+lz*sn),s+size*(lx*sn-lz*cs))-g.position.y;
 g.scale.setScalar(size);
 oval(g,coat,0,.92,.02,.40,.45,.81);
 oval(g,coat,0,1.02,.44,.39,.46,.52);
 oval(g,coat,0,.91,-.49,.38,.435,.46);
 const headY=raised?1.10:.36,headZ=raised?1.05:1.15;
 rod(g,coat,[0,1.07,.53],[0,headY+.05,headZ-.07],.27,.175);
 oval(g,coat,0,headY,headZ,.208,.234,.28);
 oval(g,muzzle,0,headY-.065,headZ+.195,.172,.126,.144);
 for(const side of [-1,1]){
  const ear=oval(g,coat,side*.21,headY+.115,headZ-.08,.16,.055,.083);ear.rotation.z=side*.18;
  for(const fore of [-1,1]){
   const z=fore*.48,lx=side*.235,endZ=z+.073*Math.sin(s+side+fore),foot=height(lx,endZ)/size;
   const knee=[lx,.44,(z+endZ)*.5-.064*fore],toe=[lx,foot+.063,endZ];
   rod(g,coat,[lx,.88,z],knee,.11,.073);
   rod(g,coat,knee,toe,.068,.042);oval(g,muzzle,lx,foot+.06,endZ,.074,.067,.097);
  }
 }
 rod(g,coat,[.056,1.1,-.73],[.164,.44,-.88],.037,.018);
 oval(g,muzzle,.17,.40,-.89,.052,.128,.046);
}
const clinker=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{grain:{value:tex.scan_rock_face_02_albedo},fine:{value:tex.arch_seam}},
 vertexShader:`varying vec3 w,n;void main(){vec4 pt=modelMatrix*vec4(position,1.);w=pt.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*pt;}`,
 fragmentShader:`varying vec3 w,n;uniform sampler2D grain,fine;`+shaderNoise+`
 void main(){float s=mod(-w.z,7368.)-4320.;vec2 uv=vec2(s*.30+w.x*.10,w.y*.38+s*.029);
 vec3 rock=texture2D(grain,uv).rgb,grain2=texture2D(fine,uv*2.8).rgb;
 float band=w.y*.61+s*.098+fb(uv*.45)*1.86,ash=smoothstep(.45,.85,sin(band)),pepper=fb(uv*12.+grain2.r*3.);
 vec3 oxide=mix(vec3(.155,.049,.028),vec3(.36,.159,.075),fb(uv)),slag=mix(vec3(.061,.063,.057),vec3(.14,.135,.091),fb(uv*1.6));
 vec3 col=mix(oxide,slag,ash*.81)*(.43+1.2*rock+.50*grain2);
 col*=.55+.58*smoothstep(.20,.70,pepper);col*=.62+.73*max(0.,dot(normalize(n),normalize(vec3(-.57,.59,.48))));
 gl_FragColor=vec4(col,1.);}`});
continuationMaterials.add(clinker);
{
 const p=[],ix=[],ny=16;
 for(let j=0;j<=92;j++){
  const s=4310+j*.87,taper=zone(s,4310,4337,4371,4391);
  for(let y=0;y<=ny;y++){
   const v=y/ny,noise=fractal(s*.17,v*4.7),d=4.62+3.11*v+.51*Math.sin(8.3*v+.10*s)+.74*(noise-.5);
   const x=roadX(s)+d,foot=terrainH(roadX(s)+4.55,s)-.77,crest=terrainH(roadX(s)+9.3,s)+.53*taper;
   p.push(x,mix(foot,crest,v)+.18*noise,-s);
   if(j&&y){const i=p.length/3-1,l=ny+1;ix.push(i-l-1,i,i-l,i-l-1,i-1,i);}
  }
 }
 mesh(geometry(p,null,ix),clinker);
}
const scoriaRed=mat('#985339',{map:tex.scan_rock_face_01_albedo,roughness:.97}),scoriaChar=mat('#59544b',{map:tex.arch_face,roughness:.96});
for(let i=0;i<310;i++){
 const s=4329.+pastureR()*51.,v=.07+pastureR()*.82,n=fractal(s*.17,v*4.7);
 const d=4.62+3.11*v+.51*Math.sin(8.3*v+.10*s)+.74*(n-.5),x=roadX(s)+d-.14;
 const foot=terrainH(roadX(s)+4.55,s)-.77,crest=terrainH(roadX(s)+9.3,s)+.53*zone(s,4310,4337,4371,4391);
 const size=.064+pastureR()**2*.43,y=mix(foot,crest,v);
 const rock=part(layer,rocks[i%4],i%3?scoriaRed:scoriaChar,x,y,-s,size*.46,size*.71,size*1.35);rock.rotation.y=pastureR()*TAU;
}
for(let i=0;i<208;i++){
 const s=4325+pastureR()*58.,d=4.04+pastureR()*2.19,x=roadX(s)+d,f=.08+pastureR()**2*.69;
 scannedForm(wetRocks[i%wetRocks.length],x,terrainH(x,s)-f*.21,s,f*1.39,f*.80,f*1.29,pastureR()*TAU);
}
// The earlier coastal scenes use broad sheets of ocean. Their far edges would otherwise
// appear between valleys on the upland horizon when the camera looks sideways.
for(const m of [waterMat,pearlSea]){
 const base=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,...args){
  base.call(this,sh,...args);
  sh.fragmentShader=sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,'void main(){float highlandObserver=mod(-cameraPosition.z,7368.);if(highlandObserver>4165.&&highlandObserver<6840.)discard;');
 };
 m.customProgramCacheKey=()=> 'coast below highlands '+m.uuid;
}
function updatePampas(t,s,globalZ,weight){
 pastureTime.value=t;skyMat.uniforms.upland.value=weight;asoRange.visible=weight>.004;
 asoRange.position.set(-28.,0.,globalZ-4300.);rangeOpacity.value=smooth(.03,.80,weight);
}
