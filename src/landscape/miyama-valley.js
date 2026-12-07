// The whole valley shares one camera, DEM and road grade. The ridge transition
// renders both landscapes with the live bike in the same lens and position.
const kitaScene=new T.Scene(),kitaRoute=new T.Group(),kitaTarget=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:true});
kitaScene.add(kitaRoute);
const kitaMaps={relief:tex['kita-relief'],hills:tex['kita-hills'],floor:tex['kita-settlement'],straw:tex['kaya-reed'],normal:tex['kaya-reed-normal']};
for(let t=0;t<4;t++)kitaMaps['tree'+t]=tex['ravine_tree_'+t];
for(const m of [kitaMaps.relief,kitaMaps.hills,kitaMaps.floor]){m.flipY=false;m.wrapS=m.wrapT=T.ClampToEdgeWrapping;}
kitaMaps.relief.colorSpace=kitaMaps.normal.colorSpace=T.NoColorSpace;
const kitaStage=prepareKita(T,kitaMaps,KITA_BUILDING_DATA);
kitaStage.group.scale.setScalar(.85);kitaStage.group.rotation.y=Math.PI/2;kitaStage.group.position.set(-67.,0,-6947.);kitaRoute.add(kitaStage.group);
const kitaSky=sky.clone(false);kitaSky.material=skyMat.clone();kitaScene.add(kitaSky);
kitaScene.fog=new T.FogExp2(0xafb9ad,.00104);
const valleySun=new T.DirectionalLight(0xffe5bf,2.35),valleyFill=new T.HemisphereLight(0xd7e5f1,0x85836d,1.49);
valleySun.castShadow=true;valleySun.shadow.mapSize.set(2048,2048);Object.assign(valleySun.shadow.camera,{near:.9,far:720,left:-139,right:139,top:137,bottom:-137});valleySun.shadow.normalBias=.105;valleySun.shadow.bias=-.00028;
kitaScene.add(valleySun,valleySun.target,valleyFill);
// The profile spans the crest, the actual surveyed floodplain, and the ditch
// at the village edge. Thin fans of pebbles cut through the verge in curves.
{
 const p=[],c=[],ix=[],uv=[],dists=[-141,-113,-88,-65,-51,-36,-24,-15,-10,-7.4,-5.3,-4.3,-3.75,-3.15,-2.8,-2.6,-1.7,-.9,0,.9,1.7,2.6,2.8,3.15,3.75,4.3,5.3,7.4,10,15,24,36,51,65,88,113,141];
 for(let row=0;row<=820;row++){
  const s=6725+row*.75,w=halfWidth(s);
  for(let col=0;col<dists.length;col++){
   const d=dists[col]*w/2.8,x=roadX(s)+d,local=Math.abs(d)/w;
   let y=kitaBase(x,s);
   if(local<1.36)y=mix(roadY(s)+.035-.054*local*local,y,smooth(.91,1.36,local));
   y+=.021*(1.-smooth(1.2,3.,local))*Math.sin(s*1.8+d*.8);
   p.push(x,y+.022,-s);c.push(d/w,x,s);
   uv.push(d*.49,(s-6800)*.49);
   if(row&&col){const i=p.length/3-1,N=dists.length;ix.push(i-N-1,i-N,i,i-N-1,i,i-1);}
  }
 }
 const rock={value:tex.daisen_gravel},earth={value:tex.forest_track},grass={value:tex.jukai_ground};
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{rock,earth,grass,normalMap:{value:tex.daisen_gravel_n},rider:{value:V(0,0,0)}},
 vertexShader:`varying vec3 road,pt,nrm;void main(){road=color;pt=position;nrm=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:'varying vec3 road,pt,nrm;uniform sampler2D rock,earth,grass,normalMap;uniform vec3 rider;'+shaderNoise+`
 void main(){
 vec2 q=vec2(pt.x,-pt.z-6950.);float a=fb(q*.15),b=fb(q*.77+.45*a),d=abs(road.x),v=fb(q*2.8),ds=-pt.z;
 vec3 gr=texture2D(rock,q*.37+.1*a).rgb,ng=texture2D(normalMap,q*.37+.1*a).rgb*2.-1.,tr=texture2D(earth,q*.114+.06*a).rgb,leaf=texture2D(grass,q*.18+.07*b).rgb;
 float rut=exp(-pow((abs(road.x+.035*sin(ds*.09))-.43)/.12,2.)),ditch=exp(-pow((d-1.31)/.17,2.));
 float open=smoothstep(6904.,6990.,ds);
 vec3 lane=mix(vec3(.172,.129,.082),vec3(.287,.255,.187),.29*a+.58*b+.13*v);
 lane=mix(lane,gr*vec3(.81,.76,.68)+vec3(.029,.029,.023),.37+.18*b);lane*=.86+.30*ng.x-.20*ng.y-.11*rut;
 vec3 verge=mix(vec3(.052,.073,.036),vec3(.212,.176,.091),smoothstep(.18,.82,.58*a+.42*b));
 verge*=.46+.53*clamp(2.7*dot(leaf,vec3(.25,.60,.15)),.0,1.)+.26*v+.15*b;
 verge=mix(verge,gr*.73+vec3(.039,.042,.031),smoothstep(.48,.70,b+.16*(1.-nrm.y))*.44);
 vec3 soil=mix(lane,verge,smoothstep(.85,1.13,d+.12*(b-.5)));soil*=1.-.24*ditch;soil*=.75+.25*clamp(nrm.y,0.,1.);
 float gap=length((pt-rider).xz*vec2(1.9,.84));soil*=1.-.61*exp(-gap*gap*2.1);
 float gateWidth=smoothstep(6790.,6845.,ds)*(1.-smoothstep(6890.,6985.,ds));float outer=1.-smoothstep(10.+21.*gateWidth,20.2+24.*gateWidth,d);if(outer<.03||outer<fract(sin(dot(floor(q*37.),vec2(12.9898,78.233)))*43758.54))discard;
 gl_FragColor=vec4(soil,1.);}`});
 const ob=new T.Mesh(geometry(p,c,ix,uv),mat);kitaRoute.add(ob);kitaRoute.userData.road=mat;
}
// Locally rooted trees close down the saddle and open in irregular gaps on
// the river bend. As the camera turns they overlap the farther hillside.
{
 const r=rng(323556),types=[[],[],[],[]];
 for(let j=0;j<5300;j++){
  const st=6777+548*r(),sign=r()<.50?-1:1,dist=7.8+70*r()**1.28,x=roadX(st)+sign*dist;
  let thick=zone(st,6768,6824,6881,6975)*(.42+.58*fractal(x*.06,st*.04));
  thick+=zone(st,6850,6950,7223,7290)*(sign>0?.15:.035)*smooth(10.,31.,dist)*fractal(x*.08,st*.048);
  if(r()>thick||dist<halfWidth(st)+6.6)continue;
  const h=4.1+6.*r(),width=h*(.54+.38*r()),y=kitaBase(x,st);
  const tint=st<6910?(j%8===0?0xe5c9a9:0xb7b79d):(j%6===0?0xf0d09c:0xc3be95);
  types[j%4].push([x,y-.12,-st,width,h,(r()-.5)*.8,tint]);
 }
 for(let a=0;a<4;a++){
  const grp=types[a],g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);
  const m=new T.MeshBasicMaterial({map:a===1||a===2?tex['kita_autumn_'+a]:tex['ravine_tree_'+a],alphaTest:.47,side:T.DoubleSide});
  const inst=new T.InstancedMesh(g,m,grp.length*2),dummy=new T.Object3D(),hue=new T.Color();
  grp.forEach(([x,y,z,w,h,k,c],i)=>{for(let f=0;f<2;f++){dummy.position.set(x,y,z);dummy.scale.set(w,h,1);dummy.rotation.y=k+(f===0?.44:1.92);dummy.updateMatrix();inst.setMatrixAt(i*2+f,dummy.matrix);inst.setColorAt(i*2+f,hue.setHex(c));}});kitaRoute.add(inst);
 }
}
// In the early bend the river catches the sky between shingle bars. A
// continuous strip follows the measured inner curve of the Yura floodplain.
{
 const markers=[[498,525],[502,465],[508,392],[527,336],[553,307],[588,289],[633,273],[690,268],[745,280],[819,308],[902,347],[947,368]];
 const values=markers.map(([a,b])=>V(-580+a/940*1320,0,280-b/527*740));
 const river=new T.CatmullRomCurve3(values,false,'centripetal'),p=[],c=[],ix=[];
 for(let j=0;j<=240;j++){
  const f=j/240,pt=river.getPointAt(f),dir=river.getTangentAt(f),w=5.6+5.4*Math.sin(f*Math.PI)**2+2.1*Math.sin(12.2*f);
  for(let i=0;i<=7;i++){
   const d=(i/7*2-1)*w,e=pt.x-dir.z*d,n=pt.z+dir.x*d,x=-67.-.85*n,st=6947.+.85*e;
   const y=.85*kitaStage.sample(pt.x,pt.z)+.31;
   p.push(x,y,-st);c.push(d/w,f,0);
   if(i&&j){const k=j*8+i;ix.push(k-9,k-8,k,k-9,k,k-1);}
  }
 }
 const clock={value:0};kitaRoute.userData.riverTime=clock;
 const water=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{clock},vertexShader:'varying vec3 pt,river;void main(){river=color;pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float clock;varying vec3 pt,river;'+shaderNoise+`void main(){vec2 q=pt.xz;
 float a=fb(q*vec2(.20,.52)+vec2(clock*.12,0.)),b=fb(q*.11);
 float rim=smoothstep(.68,1.,abs(river.x)+.17*(b-.5));
 vec3 deep=mix(vec3(.040,.080,.066),vec3(.085,.142,.126),a);
 float shine=smoothstep(.48,.74,fb(q*vec2(.21,.84)+clock*.13))*smoothstep(.20,.74,a);
 deep+=vec3(.101,.104,.080)*shine;gl_FragColor=vec4(mix(deep,vec3(.203,.214,.166)*(.65+.51*b),.68*rim),1.);}`});
 kitaRoute.add(new T.Mesh(geometry(p,c,ix),water));
}
// Dry-stone field banks, a spring-fed ditch and a short plank crossing.
{
 const poles=group(kitaRoute),r=rng(408115),ash=mat('#756347',{map:tex.timber}),stones=[mat('#c7c1ae',{map:tex.iwami_granite}),mat('#bfbcaa',{map:tex.grotto_bedrock}),mat('#afa997',{map:tex.iwami_granite})];
 const waterP=[],waterIx=[],rockG=new T.DodecahedronGeometry(1.,0),rough=V(0,0,0);
 for(let j=0;j<=572;j++){
  const s=6984+j*.43,center=roadX(s)-halfWidth(s)-.96,margin=.30+.061*Math.sin(s*.37);
  for(const side of [-1,1]){
   const x=center+side*margin;
   waterP.push(x,roadY(s)-.335-.021*Math.sin(s*.27),-s);
  }
  if(j){const k=2*j;waterIx.push(k-2,k-1,k+1,k-2,k+1,k);}
  if(j%3===0){for(const side of [-1,1]){
   const x=center+side*(margin+.10+.07*r()),y=kitaBase(x,s);
   const st=part(poles,rockG,stones[j%3],x,y+.099,-s,.18+.13*r(),.17+.19*r(),.31+.20*r());st.rotation.set(.26*r(),.31*r(),.48*r());
  }}
 }
 const dmat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:kitaRoute.userData.riverTime},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float time;'+shaderNoise+`void main(){vec2 q=p.xz;float r=fb(q*vec2(2.1,1.)+vec2(.4,time*.76));gl_FragColor=vec4(mix(vec3(.042,.074,.058),vec3(.174,.191,.149),smoothstep(.34,.73,r)),1.);}`});
 kitaRoute.add(new T.Mesh(geometry(waterP,null,waterIx),dmat));
 for(const s of [7003.,7042.,7088.,7138.,7199.]){const x=roadX(s)-halfWidth(s)-1.;
  for(let j=0;j<5;j++){const st=s+(j-2)*.265,board=box(poles,ash,x,roadY(st)-.08,-st,2.47,.102,.25);board.rotation.y=.06*Math.sin(s*.21);}
 }
 // These retaining walls follow contour bends and step back between courses.
 for(const [sta,run,d0] of [[7008,28,-12.6],[7069,23,-15.7],[7131,34,-14.],[7179,26,-18.3],[7206,18,-10.5]]){
  for(let j=0;j<Math.floor(run/.64);j++){
   const s=sta+j*.64,x=roadX(s)+d0+1.05*Math.sin((s-sta)*.127),y=kitaBase(x,s);
   const ht=(.6+.32*Math.cos((s-sta)/run*5.))*smooth(0,2.4,Math.min(s-sta,sta+run-s));
   for(let k=.0;k<ht;k+=.236){
    const o=part(poles,rockG,stones[(j+Math.round(k*4))%3],x-.31*k+.04*r(),y+.08+k,-s+.23*(k>.3),.35+.13*r(),.19+.062*r(),.39+.12*r());o.rotation.y=.22*(r()-.5);
   }
  }
 }
 batch(poles);
}
// Kaki retain their orange fruit after most of their leaves fall. Branches
// fork in three dimensions, and knots of fruit hang beneath the twig ends.
{
 const trees=group(kitaRoute),bark=mat('#77695a',{map:tex.jukai_bark}),newwood=mat('#675145'),fruit=[mat('#cc6425',{roughness:.68}),mat('#d48536',{roughness:.62}),mat('#ac4c22',{roughness:.79})];
 const calyx=mat('#605635'),fruitGeo=new T.IcosahedronGeometry(1,1),leafGeo=new T.IcosahedronGeometry(1,0);
 const leaf=[mat('#af8848'),mat('#8a723a'),mat('#a8592a')],r=rng(925547);
 for(const [s,off,scale] of [[6953,10,1.06],[7015,-12.6,.80],[7052,-8.6,1.14],[7096,8.9,1.05],[7143,-10.5,1.16],[7182,8.0,.88],[7210,-9.4,1.04],[7232,-13.7,.86]]){
  const x=roadX(s)+off,y=kitaBase(x,s),o=group(trees,x,y-.1,-s,r()*2.5);o.scale.setScalar(scale);
  const twist=.33*(r()-.5);rod(o,bark,[0,0,0],[twist,1.7,.15],.25,.16);
  for(let j=0;j<6;j++){
   const a=j*2.40+.43*r(),h=1.5+.16*j,w=1.22+.96*r();
   const root=[twist,h,.15],fork=[w*.53*Math.cos(a),h+.88+.31*r(),w*.53*Math.sin(a)];
   rod(o,bark,root,fork,.116-.010*j,.067);
   for(let k=0;k<3;k++){
    const b=a+(k-1)*.64+.17*r(),length=.87+.70*r(),end=[fork[0]+Math.cos(b)*length,fork[1]+.29+.72*r(),fork[2]+Math.sin(b)*length];
    rod(o,bark,fork,end,.068,.031);
    for(let l=0;l<4;l++){
     const dir=b+.69*(l-1.5),d=.42+.58*r(),tip=[end[0]+Math.cos(dir)*d,end[1]+.13+.46*r(),end[2]+Math.sin(dir)*d];
     rod(o,newwood,end,tip,.027,.012);
     if(r()<.87){const xx=tip[0],yy=tip[1]-.14,zz=tip[2];rod(o,newwood,tip,[xx,yy,zz],.012);
      const rad=.073+.037*r();part(o,fruitGeo,fruit[Math.floor(3*r())],xx,yy-rad*.61,zz,rad,rad*.84,rad);part(o,leafGeo,calyx,xx,yy,zz,rad*.44,.021,rad*.45);}
     if(r()<.62){const l=part(o,leafGeo,leaf[Math.floor(r()*3)],tip[0]+.07,tip[1]-.01,tip[2],.17,.034,.078);l.rotation.set(.23,r()*Math.PI,-.51);}
    }
   }
  }
 }
 batch(trees);
}
// Seedling clumps, mown verge, overgrown ditches and exposed earth change with
// height and aspect. All stems are rooted in the same road/DEM transition.
{
 const v=[],c=[],ix=[],r=rng(743233);
 function strip(a,b,hue,tone,width,tip){
  const k=v.length/3;v.push(a[0]-width,a[1],a[2],a[0]+width,a[1]+.006,a[2],b[0]+tip,b[1],b[2],b[0]-tip,b[1]+.004,b[2]);
  const dark=hue.map(x=>x*.54);c.push(...dark,...dark,...hue.map(x=>x*tone),...hue.map(x=>x*tone));ix.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(let j=0;j<25500;j++){
  const s=6793+467*r(),side=r()<.49?-1:1,dist=halfWidth(s)+.34+28*r()**1.55,x=roadX(s)+side*dist;
  const patch=fractal(x*.18,s*.095)+.12*Math.sin(dist*.55+s*.091);
  if(patch<.46||side<0&&Math.abs(dist-halfWidth(s)-.96)<.46&&s>6981&&s<7231)continue;
  const y=kitaBase(x,s)+.026,clump=r(),h=(.23+.42*r())*(patch>.63?1.18:1.);
  for(let k=0;k<6;k++){
   const theta=k*1.27+r()*.37,w=h*(.33+r()*.52),xx=x+.13*(r()-.5),zz=-s+.16*(r()-.5),end=[xx+Math.cos(theta)*w,y+h*(.65+.35*r()),zz+Math.sin(theta)*w];
   const hue=clump>.57?[.24,.209,.093]:clump>.31?[.141,.164,.058]:[.088,.123,.058];
   strip([xx,y,zz],end,hue,.82+.29*r(),.019+.024*r(),.002);
   if(patch>.56&&k%3===0){const b=[end[0]+.13,end[1]+.11,end[2]+.05];strip(end,b,[.40,.311,.137],.89,.020,.003);}
  }
 }
 const ob=new T.Mesh(geometry(v,c,ix),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));kitaRoute.add(ob);
}


// A drying shed at the edge of the cultivated ground gives the last camera
// turn a human scale. The fruit hangs in irregular strings beneath the eaves.
{
 const st=7196.4,x=roadX(st)-13.9,y=kitaBase(x,st),house=miyamaFarmhouse(T,kitaMaps.straw,kitaMaps.normal,32);
 house.position.set(x,y,-st);house.rotation.y=1.24;house.scale.set(.70,.72,.69);
 house.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});kitaRoute.add(house);
 const carp=group(kitaRoute,x,y,-st,1.24),wood=mat('#ad8e65',{map:tex.timber}),dark=mat('#7a6251',{map:tex.timber}),twine=mat('#bd9d74'),r=rng(61158);
 const oranges=[mat('#b9662a'),mat('#93512d'),mat('#c88034')],fruit=new T.IcosahedronGeometry(1.,1);
 for(let side of [-1,1]){
  rod(carp,dark,[side*3.0,-.18,3.68],[side*2.89,2.56,3.56],.074,.055);
  rod(carp,wood,[side*2.70,-.08,3.14],[side*2.89,2.35,3.56],.046,.039);
 }
 for(const [row,h] of [[0,2.29],[1,1.91]]){
  rod(carp,wood,[-3.10,h,3.57+row*.25],[3.10,h,3.57+row*.25],.057,.047);
  for(let j=0;j<21;j++){
   const xx=-2.80+j*.278+.041*r(),z=3.57+row*.25+.055*r(),n=3+Math.floor(r()*3),end=h-.133-.183*n;
   rod(carp,twine,[xx,h,z],[xx+.026,end,z+.009],.008,.006);
   for(let i=0;i<n;i++){
    const rad=.059+.014*r(),f=part(carp,fruit,oranges[(i+j+row)%3],xx+.032*(r()-.5),h-.18-i*.183,z+.035*(r()-.5),rad,rad*1.16,rad);f.rotation.y=2.6*r();
   }
  }
 }
 for(let k=0;k<5;k++){
  const zz=3.15+k*.51,stn=st+zz*.33,rock=part(carp,new T.DodecahedronGeometry(.48,0),mat('#a79e86',{map:tex.iwami_granite}),-.95,.024,zz,.99,.29,1.09);rock.rotation.y=.23*r();
 }
 batch(carp);
 // A timber cabinet in the field shelters a red water nozzle and coupling.
 const p=group(kitaRoute,roadX(7113.)-8.1,kitaBase(roadX(7113.)-8.1,7113.),-7113.,.54);
 const red=mat('#a84431'),metal=mat('#9f9886',{metalness:.52,roughness:.34});
 box(p,dark,0,.41,0,.72,.74,.74);box(p,wood,0,.81,0,.84,.09,.86);
 for(const s of [-1,1]){const door=box(p,dark,s*.56,.88,0,.51,.058,.86);door.rotation.z=s*.35;}
 rod(p,red,[0,.83,0],[0,1.09,0],.111,.116);rod(p,red,[0,1.06,0],[-.17,1.30,-.13],.102,.081);rod(p,metal,[-.17,1.3,-.13],[-.34,1.45,-.25],.094,.066);
 batch(p);
}


// The naturally pruned lower trunks make a brief dark frame at the divide.
// Layered cedar branches let amber light through gaps between their whorls.
{
 const trees=group(kitaRoute),r=rng(531766),wood=mat('#afa293',{map:tex.jukai_bark}),v=[],col=[],ix=[],uv=[];
 for(let j=0;j<172;j++){
  const s=6804.+r()*128.,sign=r()<.49?-1:1,x=roadX(s)+sign*(5.9+21*r()**1.4);
  if(s>6890&&sign<0)continue;
  const y=kitaBase(x,s),height=7.5+9.7*r(),radius=.17+.22*r(),tilt=.25*(r()-.5);
  rod(trees,wood,[x,y-.37,-s],[x+tilt,y+height*.74,-s+.16],radius,.064);
  const sh=.66+.60*r(),start=.28+.17*r();
  for(let h=0;h<8;h++){
   const t=start+(1.-start)*(h+.41*r())/8,span=(1.-t)*height*(.23+.16*r());
   for(let k=0;k<9;k++){
    const a=(k/9+.126*h+.086*r())*TAU,reach=span*(.45+.76*r()); if(r()<.12)continue;
    for(let f=0;f<3;f++){
     const ang=a+(f-1)*.17,len=reach*(1.-.14*Math.abs(f-1)),root=[x+tilt*t,y+height*t,-s+.16*t];
     const tip=[root[0]+len*Math.cos(ang),root[1]-(.16+.42*r())*len,root[2]+len*Math.sin(ang)];
     const d=.24*len,ax=-Math.sin(ang)*d,az=Math.cos(ang)*d,k=v.length/3,mid=[.52*root[0]+.48*tip[0],root[1]-.05*len,.52*root[2]+.48*tip[2]];
     v.push(...root,mid[0]+ax,mid[1],mid[2]+az,...tip,mid[0]-ax,mid[1]-.10,mid[2]-az);ix.push(k,k+1,k+2,k,k+2,k+3);uv.push(.5,0,0,.48,.5,1,1,.48);
     for(let l=0;l<4;l++){const g=sh*(.75+.14*r())*(.73+.34*t)*(l===0?.71:l===2?1.16:1.);col.push(1.04*g,1.02*g,.87*g);}
    }
   }
  }
 }
 batch(trees);kitaRoute.add(new T.Mesh(geometry(v,col,ix,uv),new T.MeshBasicMaterial({map:tex.kita_sugi_0,alphaTest:.235,side:T.DoubleSide,vertexColors:true})));
}



// A lower gravel bed closes the underside of the cut wherever the landscape
// is seen obliquely between distant furrows.
{
 const p=[],uv=[],ix=[],c=[];
 for(let j=0;j<=228;j++){
  const s=6700.+j*3.;
  for(let z=0;z<9;z++){
   const x=roadX(s)+(z-4)*19.,y=Math.min(kitaElevation(x,s),kitaBase(x,s))-6.3;
   p.push(x,y,-s);uv.push(x*.19,s*.19);c.push(.54,.61,.47);
   if(z&&j){const i=p.length/3-1;ix.push(i-10,i-9,i,i-10,i,i-1);}
  }
 }
 kitaRoute.add(new T.Mesh(geometry(p,c,ix,uv),new T.MeshStandardMaterial({map:tex.forest_track,vertexColors:true,side:T.DoubleSide,roughness:1})));
}
function renderKita(t,s,globalZ,cam,target){
 kitaRoute.position.z=globalZ;kitaSky.position.copy(cam.position);kitaSky.material.uniforms.tm.value=t;
 kitaSky.material.uniforms.dawnAmount.value=.49;kitaSky.material.uniforms.upland.value=.68;
 if(kitaSky.material.uniforms.northBlue)kitaSky.material.uniforms.northBlue.value=.57;kitaStage.animate(t,smooth(7001.,7088.,s)*(1.-.55*smooth(7213.,7270.,s)));kitaRoute.userData.riverTime.value=t;
 kitaRoute.userData.road.uniforms.rider.value.set(roadX(s),roadY(s),-s);
 const watch=smooth(6885,7030,s);
 valleySun.target.position.set(roadX(s)-42.*watch,roadY(s)+3.,globalZ-s-22.);
 valleySun.position.copy(valleySun.target.position).add(V(-106.,135.,107.));
 kitaScene.add(bike);for(const [o] of contacts)kitaScene.add(o);
 renderer.setRenderTarget(target);renderer.render(kitaScene,cam);
 scene.add(bike);for(const [o] of contacts)scene.add(o);
}

