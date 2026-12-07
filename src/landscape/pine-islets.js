// Five remnants of a granite headland. Both the high island and the low reefs
// are sampled from one continuous GSI elevation field and orthophoto.
const iwamiClock={value:0},iwamiRand=rng(57392018);
for(const key of ['iwami_ortho','iwami_relief','iwami_bake']){
 tex[key].flipY=false;tex[key].wrapS=tex[key].wrapT=T.ClampToEdgeWrapping;
}
tex.iwami_relief.colorSpace=tex.iwami_bake.colorSpace=T.NoColorSpace;
const coastUVShader=`
 vec2 mapIwami(vec2 q){return vec2(((q.y-5217.)/.60+360.)/960.,(-(q.x+84.)/.52+506.)/810.);}
`;
const rockShade=`
 uniform sampler2D surveyPhoto,spar,rockDetail,terrainLight,cliffAlbedo,cliffNormal;
 vec3 graniteGround(vec3 p,vec3 norm,float roadSide){
  float s=mod(-p.z,7368.);vec2 q=vec2(p.x,s-5160.);vec2 m=mapIwami(vec2(p.x,s));
  vec3 n=norm*inversesqrt(max(.00001,dot(norm,norm)));if(n.y<0.)n=-n;
  vec3 aerial=texture2D(surveyPhoto,m).rgb;vec3 srgb=pow(max(aerial,vec3(.0001)),vec3(.45455)),bake=texture2D(terrainLight,m).rgb;
  vec2 face=abs(n.x)>.66?vec2(q.y+.16*q.x,p.y):abs(n.z)>.66?vec2(q.x+.11*q.y,p.y):q;
  vec3 quartz=texture2D(spar,face*.17).rgb;float grit=texture2D(rockDetail,face*.67+vec2(.23,.19)).g;
  float shape=fb(face*.21),chips=fb(face*1.17),crystal=dot(quartz,vec3(.28,.54,.18));
  vec2 joint=vec2(.59*face.x-.29*face.y,.27*face.x+.61*face.y);
  float drift=.38*fb(face*.24)+.073*fb(face*.94)+.21*sin(face.y*.17+face.x*.074);
  float j1=abs(fract(joint.x*.37+drift+.15)-.50),j2=abs(fract(joint.y*.21-.54*drift+.16)-.5);
  float jointLine=(1.-smoothstep(.009,.048,j1))*.65+(1.-smoothstep(.006,.034,j2))*.39;
  float steep=smoothstep(.23,.80,1.-n.y),exposed=smoothstep(-8.3,-4.1,p.y);
  float foliage=smoothstep(-.004,.043,aerial.g-.78*aerial.r-.14*aerial.b)*(.77+.23*n.y);
  float dry=fb(q*.073);vec3 iris=mix(vec3(.184,.162,.155),vec3(.637,.542,.461),.20+.66*shape);
  iris*=.64+1.69*crystal+.37*grit;iris*=1.-(.10+.29*steep)*jointLine*smoothstep(.34,.68,fb(face*.22+vec2(4.,10.)));
  
  // Project on the cliff, not the map plane, to keep the photographed joints
  // legible where the coast is nearly vertical.
  vec2 panels=vec2(q.y*.67+q.x*.48-p.y*.24,p.y+.158*q.y-.092*q.x)*.097;
  vec3 chipsPhoto=texture2D(cliffAlbedo,panels).rgb;
  vec3 jointN=texture2D(cliffNormal,panels).rgb*2.-1.;
  float facets=clamp(.83+1.2*jointN.x-.64*jointN.y,.40,1.41);
  float mica=dot(chipsPhoto,vec3(.29,.53,.18));
  float cutFace=smoothstep(.12,.61,1.-n.y)*smoothstep(7.4,21.,abs(roadSide));
  vec3 intrusions=mix(vec3(.223,.204,.203),vec3(.79,.708,.637),smoothstep(.03,.38,mica));
  intrusions*=facets*(.80+.28*chips);
  iris=mix(iris,intrusions,.94*cutFace);
  float dike=abs(sin(face.x*.105-.37*face.y+.76*shape));
  iris=mix(iris,iris*vec3(1.28,.87,.81),.57*(1.-smoothstep(.042,.13,dike)));
  float tidal=1.-smoothstep(-9.04,-6.23,p.y);
  iris=mix(iris,iris*vec3(.33,.42,.41),tidal*(.73+.23*shape));
  float shore=(1.-steep)*smoothstep(-8.98,-7.31,p.y)*(1.-smoothstep(-6.8,-4.4,p.y));
  vec3 pale=vec3(.57,.51,.405)*(.67+.62*crystal+.25*chips);
  vec3 crown=mix(vec3(.050,.090,.053),vec3(.166,.180,.090),.41+.44*dry)*(.62+2.1*aerial.g);
  float leaf=foliage*exposed*(1.-.78*steep)*smoothstep(7.3,15.2,abs(roadSide));
  float ridgeGreen=smoothstep(-2.,19.,p.y)*smoothstep(-.006,.072,srgb.g-.85*srgb.r-.11*srgb.b);
  crown=mix(crown,(aerial*vec3(1.01,1.32,.75)+vec3(.012,.020,.005))*(.79+.46*shape),.87);
  iris=mix(iris,(aerial*vec3(1.07,.99,.88)+vec3(.072,.062,.054))*(.64+.65*shape+.76*crystal),.35);

  float quartzBeach=(1.-smoothstep(-6.7,-3.0,p.y))*(1.-smoothstep(.18,.56,1.-n.y))*smoothstep(-9.45,-8.95,p.y);
  vec3 ground=mix(mix(iris,pale,max(shore*.91,quartzBeach)),crown,max(leaf,.94*ridgeGreen));
  float vergeSoil=(1.-smoothstep(8.,19.,abs(roadSide)))*smoothstep(.19,.81,n.y);
  vec3 earth=mix(vec3(.161,.133,.094),vec3(.291,.259,.170),fb(q*.32))*(.74+.68*grit+.26*quartz.g);
  ground=mix(ground,earth,vergeSoil*(.82+.15*chips));
  float brine=(1.-smoothstep(.28,1.,n.y))*(1.-smoothstep(-3.,4.,p.y));
  ground*=1.-.26*brine;

  vec3 cliffSun=normalize(vec3(-.65,.48,.53));float sun=.49+.82*max(0.,dot(n,cliffSun));
  float hollow=.72+.28*smoothstep(.06,.44,crystal+.13*chips);
  ground=mix(ground*vec3(.62,.68,.77),ground*vec3(1.18,1.08,.97),.14+.84*bake.r)*(.62+.38*bake.g);
  ground*=sun*hollow*(.79+.42*dot(aerial,vec3(.29,.56,.15)));
  return mix(ground,vec3(.324,.347,.344),.65*(1.-exp(-.0000039*dot(p-cameraPosition,p-cameraPosition))));
 }`;
const iwamiSoil=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{cliffAlbedo:{value:tex.iwami_granite},cliffNormal:{value:tex.iwami_granite_n},terrainLight:{value:tex.iwami_bake},surveyPhoto:{value:tex.iwami_ortho},spar:{value:tex.granodiorite},rockDetail:{value:tex.scan_rock_face_02_albedo}},
 vertexShader:`attribute float verge;varying float roadSide;varying vec3 wp,face;void main(){vec4 pt=modelMatrix*vec4(position,1.);wp=pt.xyz;face=mat3(modelMatrix)*normal;roadSide=verge;gl_Position=projectionMatrix*viewMatrix*pt;}`,
 fragmentShader:'varying vec3 wp,face;varying float roadSide;'+shaderNoise+coastUVShader+sandCommon+rockShade+`void main(){
 float s=mod(-wp.z,7368.);float blend=smoothstep(5028.,5084.,s);vec3 coast=graniteGround(wp,face,roadSide);
 if(blend<.999){vec3 sand=beachSand(wp,face,0.);coast=mix(sand,coast,blend);}
 gl_FragColor=vec4(coast,1.);}`});
sandUniforms(iwamiSoil);continuationMaterials.add(iwamiSoil);
{
 const side=[];
 for(let v=-535;v< -170;v+=5)side.push(v);
 for(let v=-170;v<60;v+=.85)side.push(v);
 for(let v=60;v<255;v+=3.2)side.push(v);
 const p=[],ix=[],verge=[],steps=427;
 for(let j=0;j<=steps;j++){
  const s=5028+366*j/steps,road=roadX(s);
  for(let k=0;k<side.length;k++){
   const d=side[k],x=road+d,h=terrainH(x,s);let px=x,ps=s;
   if(x< -26.&&x> -186.&&s>5090.&&s<5350.&&h>iwamiSeaLevel+.12){
    const dx=(iwamiRaw(x+.76,s)-iwamiRaw(x-.76,s))/1.52,ds=(iwamiRaw(x,s+.76)-iwamiRaw(x,s-.76))/1.52;
    const slope=Math.hypot(dx,ds),alt=h-iwamiSeaLevel,drift=fractal(.09*x,.10*s);
    // A low notch and alternate projecting ledges give the mapped cliffs a
    // wave-cut foot. The survey fixes their crowns and the outline at sea level.
    const band=Math.abs(Math.sin(.47*alt+.13*x-.09*s+1.44*drift));
    const projection=smooth(.64,1.90,slope)*zone(alt,.15,2.8,28.,42.)*
      ((band-.44)*1.63+.99*smooth(3.,6.6,alt)-1.04*(1.-smooth(1.2,3.6,alt)));
    px-=dx/Math.max(.1,slope)*projection;ps-=ds/Math.max(.1,slope)*projection;
   }
   verge.push(d);p.push(px,h,-ps);
   if(k&&j){const n=p.length/3-1,m=side.length;ix.push(n-m-1,n-m,n,n-m-1,n,n-1);}
  }
 }
 const g=geometry(p,null,ix);g.setAttribute('verge',new T.Float32BufferAttribute(verge,1));
 mesh(g,iwamiSoil);
}
roadMat.fragmentShader=roadMat.fragmentShader.replace('}c*=1.-frost*.33',`}float shoreTrail=smoothstep(5030.,5081.,station)*(1.-smoothstep(5343.,5393.,station));
 if(shoreTrail>.0001){
  vec2 q=vec2(wp.x,station-5140.);vec3 grit=texture2D(slipGravel,q*.57).rgb;
  float grain=texture2D(humus,q*1.15).g;float ridge=fb(q*.18),worn=1.-smoothstep(.25,.92,abs(pathLane));
  float quartz=.40+.91*dot(grit,vec3(.32,.56,.12))+.38*grain+.22*nn(q*37.);
  vec3 trail=mix(vec3(.207,.178,.145),vec3(.333,.274,.207),ridge)*quartz;
  float rut=abs(abs(pathLane+.036*sin(station*.22))-.42);
  trail*=1.-.14*(1.-smoothstep(.06,.18,rut))*(.37+.63*fb(q*.59));
  float pineGap=.62+.38*smoothstep(.31,.60,fb(vec2(q.y*.154+q.x*.49,q.x*.30)));
  trail*=mix(1.,pineGap,.82*smoothstep(5051.,5082.,station));
  trail*=1.-.56*exp(-wt*wt/.32-wl*wl/1.7);
  vec3 edge=mix(vec3(.164,.139,.103),vec3(.259,.225,.151),ridge)*(.78+.64*grain);
  trail=mix(trail,edge,smoothstep(.56,1.,abs(pathLane)+.20*(fb(q*.39)-.5)));
  float needles=texture2D(humus,q*.38+vec2(.24*ridge,.29)).r;
  float vergePatch=fb(q*vec2(.82,.33))+.16*fb(q*1.71);
  float ragged=smoothstep(.57,.88,abs(pathLane)+.61*(vergePatch-.46)+.12*sin(station*.77));
  float matting=smoothstep(.26,.66,needles+.20*vergePatch);
  vec3 duff=mix(vec3(.079,.082,.042),vec3(.285,.245,.155),.19+.71*matting)*(.57+.75*grain+.35*needles);
  trail=mix(trail,duff,.94*ragged);
  float shoulderCut=abs(pathLane)+.29*(vergePatch-.46)+.046*sin(station*2.13);
  trail=mix(trail,vec3(.196,.164,.111)*(.66+.70*grain),smoothstep(.75,.98,shoulderCut));
  if(shoreTrail>.98&&shoulderCut>.98)discard;
  c=mix(c,trail,shoreTrail);
 }c*=1.-frost*.33`).replace('(1.-driftWay)*(1.-exp(-.000034*dist*dist))','(1.-max(driftWay,shoreTrail))*(1.-exp(-.000034*dist*dist))');
const isletUniforms={opticalLight:{value:tex.iwami_bake},paddlePos:{value:new T.Vector2()},clock:iwamiClock,topo:{value:tex.iwami_relief},photo:{value:tex.iwami_ortho},panorama:{value:tex.dune_sunset},localBlend:{value:0}};
const seaOptics=coastUVShader+shaderNoise+`
 uniform float clock,localBlend;uniform sampler2D topo,photo,panorama,opticalLight;uniform vec2 paddlePos;
 vec3 isletWater(vec3 hit,vec3 ray,float dist){
  vec2 q=vec2(hit.x,mod(-hit.z,7368.)-5160.),m=mapIwami(vec2(hit.x,q.y+5160.));
  float fetch=texture2D(topo,m).b*127.5;vec3 mapColour=texture2D(photo,m).rgb;
  float surf=.48+.43*sin(1.49*fetch-1.23*clock+.83*fb(q*.37))+.08*sin(2.5*fetch-.91*clock+q.x*.34);
  float grain=fb(q*vec2(.80,.56)+vec2(clock*.07,-clock*.13));
  float sand=.23+.77*smoothstep(.13,.59,mapColour.g+mapColour.r*.72);
  vec3 lagoon=mix(vec3(.029,.200,.160),vec3(.066,.365,.285),sand);
  vec3 water=mix(lagoon,vec3(.026,.107,.150),smoothstep(2.,26.,fetch));
  water=mix(water,vec3(.093,.173,.215),.32+.45*smoothstep(85.,350.,dist));
  float swell1=q.x*.60+q.y*.27+2.8*fb(q*.07)+1.63*sin(q.y*.049)-clock*1.41;
  float swell2=q.x*.29-q.y*.77+2.2*fb(q*.19+9.)+clock*1.85;
  float swell3=-q.x*1.14+q.y*.54+2.6*fb(q*.31+28.)-clock*.84;
  float distant=smoothstep(110.,530.,dist);
  float bump=.49*sin(swell1)+.32*sin(swell2)+.19*sin(swell3);
  bump*=1.-smoothstep(.61,2.9,fwidth(swell1));
  float scatter=pow(max(0.,dot(normalize(ray.xz),normalize(vec2(-.735,-.67)))),76.);
  water*=.93+.085*bump*(1.-distant)+.06*(grain-.5);
  water+=vec3(.34,.24,.14)*scatter*mix(.33+.44*grain+.48*max(0.,bump),.61,distant);
  float lace=(1.-smoothstep(.63,4.5,fetch))*(.19+.81*smoothstep(.48,.92,surf))*(.18+.82*smoothstep(.31,.72,grain));
  float spume=(1.-smoothstep(.31,1.23,fetch))*(.13+.51*grain)*smoothstep(.27,.81,surf);
  float shadow=texture2D(opticalLight,m).r;
  water*=mix(vec3(.66,.77,.84),vec3(1.),.25+.75*shadow);
  vec2 boat=vec2(q.x-paddlePos.x,q.y-paddlePos.y+5160.);
  float aft=-boat.y;float wake=abs(abs(boat.x-.31*aft)-.29-.21*aft);
  water+=vec3(.083,.104,.10)*(1.-smoothstep(.04,.24,wake))*smoothstep(.2,.9,aft)*(1.-smoothstep(1.1,7.2,aft))*(.45+.55*grain);
  return mix(water,vec3(.57,.62,.57),clamp(.74*lace+.40*spume,0.,.82));
 }
 vec3 marineSkyline(vec3 ray){
  vec2 uv=vec2(fract(.732+atan(ray.x,-ray.z)/6.2831853),clamp(.5+asin(clamp(ray.y,-1.,1.))/3.141593,.014,.99));
  vec3 lamp=normalize(vec3(-.735,.107,-.67));float s=max(0.,dot(lamp,ray));
  vec3 sky=texture2D(panorama,uv).rgb*vec3(1.01,1.01,1.065);
  sky*=mix(vec3(.67,.76,.94),vec3(1.29,.82,.49),exp(-3.5*abs(ray.y-.055))*(.35+.65*pow(s,3.)));
  return sky+vec3(.51,.29,.095)*pow(s,135.)+vec3(3.8,2.4,1.03)*(1.-smoothstep(.0054,.0092,length(ray-lamp)));
 }`;
const isletWorld=group(scene);
const seaVert=`varying vec3 wp;void main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
const clearSea=new T.ShaderMaterial({side:T.DoubleSide,uniforms:isletUniforms,vertexShader:seaVert,fragmentShader:'varying vec3 wp;'+seaOptics+`
 void main(){vec3 dir=normalize(wp-cameraPosition);gl_FragColor=vec4(isletWater(wp,dir,distance(wp,cameraPosition)),1.);}`});
{
 const geo=geometry([-850,iwamiSeaLevel,-5018,190,iwamiSeaLevel,-5018,190,iwamiSeaLevel,-5502,-850,iwamiSeaLevel,-5502],null,[0,1,2,0,2,3]);
 mesh(geo,clearSea,isletWorld);
}
const capMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:isletUniforms,vertexShader:seaVert,transparent:true,depthWrite:false,fragmentShader:'varying vec3 wp;'+seaOptics+`
 void main(){vec3 ray=normalize(wp-cameraPosition);float t=clamp((cameraPosition.y+9.415)/max(.0007,-ray.y),1.,2300.);
 vec3 water=isletWater(cameraPosition+t*ray,ray,t);
 gl_FragColor=vec4(mix(water,marineSkyline(ray),smoothstep(-.0043,-.0019,ray.y)),localBlend);}`});
{
 const p=[],ix=[];
 for(const [x,s] of [[-8,5030],[-58,5054],[-123,5067],[-258,5104],[-278,5255],[-202,5319],[-154,5340],[-137,5378],[-127,5415]]){
  const j=p.length/3;p.push(x,-12.,-s,x,760.,-s);if(j)ix.push(j-2,j-1,j+1,j-2,j+1,j);
 }
 const ob=mesh(geometry(p,null,ix),capMat,isletWorld);ob.renderOrder=-3;
}
function updateIslets(t,s,z,weight){
 paddleBeat(t,s);iwamiClock.value=t;isletWorld.position.z=z;isletWorld.visible=weight>.001;
 capMat.depthWrite=weight>.996;isletUniforms.localBlend.value=weight;skyMat.uniforms.beachEvening.value=Math.max(skyMat.uniforms.beachEvening.value,weight);
}
// Seed the canopies from real green cover. Salt-exposed rock faces between
// patches are left bare, including the long joint at the base of the main stack.
const iwamiAerial=(()=>{
 const im=tex.iwami_ortho.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data;
 return (x,s)=>{const [u,v]=iwamiUV(x,s),i=4*(Math.round(clamp(v,0,1)*(c.height-1))*c.width+Math.round(clamp(u,0,1)*(c.width-1)));
 return pixels[i+1]-.77*pixels[i]-.19*pixels[i+2];};
})();

const islandLeafCards=[[],[],[],[]];
function islandCanopy(x,y,s,h,w,i,tint){islandLeafCards[i%4].push([x,y,s,h,w,new T.Color(tint),iwamiRand()<.5]);}
for(let i=0;i<18400;i++){
 const x=-172+iwamiRand()*292,s=5038+iwamiRand()*303,d=x-roadX(s),y=terrainH(x,s);
 if((d>0&&d<14.9)||(d<0&&d> -7.5)||y< -6.7)continue;
 const color=iwamiAerial(x,s),island=x< -27&&s>5138&&s<5325;
 const stretch=zone(s,5116,5150,5242,5276);
 if(d<0&&d> -27&&iwamiRand()<stretch*.93)continue;
 const slope=Math.hypot(terrainH(x+.60,s)-terrainH(x-.60,s),terrainH(x,s+.60)-terrainH(x,s-.60))/1.2;
 const scarp=island&&y>4.?4.4:1.95;
 if(slope>scarp||color<(island&&y>16.?1.4:5.3)+4.2*iwamiRand()||s<5072&&iwamiRand()>smooth(5039,5070,s))continue;
 const h=(1.67+iwamiRand()**1.38*3.25)*(island?1.04:1.);
 const tint=i%9===0?0x99804c:i%4===0?0x75814f:0x4b6140;
 islandCanopy(x,y-.18,s,h,h*(.47+.27*iwamiRand()),i,tint);
 if(i%21===0&&slope<1.2&&Math.abs(d)>15.5){
  let size=.47+.46*iwamiRand();let tree=part(layer,pineForms[i%5],forestMaterial,x,y-.24,-s,1.08*size,size*.77,size);
  tree.rotation.z=-.145;tree.rotation.y=.3+iwamiRand()*1.59;
 }
}
for(let i=0;i<4;i++){
 const p=[],uv=[],colors=[],ix=[],width=[];
 for(const [x,y,s,h,w,tint,mirror] of islandLeafCards[i]){
  const k=p.length/3;for(const [sign,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
   p.push(x,y+h*v,-s);uv.push(mirror?(1-sign)/2:(sign+1)/2,v);colors.push(tint.r,tint.g,tint.b);width.push(sign*w);
  }ix.push(k,k+1,k+3,k,k+3,k+2);
 }
 const g=geometry(p,null,ix,uv);g.setAttribute('hue',new T.Float32BufferAttribute(colors,3));g.setAttribute('widthOffset',new T.Float32BufferAttribute(width,1));
 g.computeBoundingSphere();g.boundingSphere.radius+=5.;mesh(g,hillsideCards[i]);
}
for(let i=0;i<680;i++){
 const s=5035+iwamiRand()*278,d=(i%3===0?-1:1)*(9.1+iwamiRand()**1.30*29.),x=roadX(s)+d,h=terrainH(x,s);
 const aperture=d<0?zone(s,5088,5124,5159,5181)+zone(s,5200,5244,5271,5301):0.;
 if(h< -5.9||Math.abs(d)<15&&d>0||d<0&&d> -26&&s>5120&&s<5270||s<5061&&iwamiRand()>smooth(5035,5063,s)||iwamiRand()<.81*aperture)continue;
 const size=.60+iwamiRand()**1.25*.83;
 const ob=part(layer,pineForms[i%5],forestMaterial,x,h-.20,-s,1.18*size,.85*size,1.13*size);ob.rotation.z=-.08-.12*iwamiRand();ob.rotation.y=.5+1.51*iwamiRand();
}
// Differential weathering leaves angular flanges along the granite joints.

{
 const pos=[],verge=[],r=rng(37185);
 function blade(x,s,span,length,height,angle){
  const along=[Math.cos(angle),Math.sin(angle)],across=[-along[1],along[0]];
  const corner=(u,v,up)=>{let xp=x+span*u*across[0]+length*v*along[0],sp=s+span*u*across[1]+length*v*along[1];
   return [xp,terrainH(xp,sp)+up*height-.32,-sp];};
  const A=corner(-.55,-.55,-.14),B=corner(.52,-.50,-.05),C=corner(.48,.51,-.14),D=corner(-.43,.54,-.10);
  const E=corner(-.25,-.32,.62),F=corner(.18,-.40,.86),G=corner(.12,.31,.46+r()*.37),H=corner(-.21,.42,.50);
  for(const tri of [[A,B,F],[A,F,E],[B,C,G],[B,G,F],[C,D,H],[C,H,G],[D,A,E],[D,E,H],[E,F,G],[E,G,H]]){
   for(const v of tri){pos.push(...v);verge.push(-65.);}
  }
 }
 for(let j=0;j<10200;j++){
  const x=-172+198*r(),s=5046+280*r(),d=x-roadX(s),y=terrainH(x,s);
  if(x> -29.||Math.abs(d)<19.||y< -10.8||y>34.)continue;
  const dx=(terrainH(x+.7,s)-terrainH(x-.7,s))/1.4,ds=(terrainH(x,s+.7)-terrainH(x,s-.7))/1.4,slope=Math.hypot(dx,ds);
  if(slope<.62&&y> -7.8||slope>6.8||iwamiAerial(x,s)>14&&y> -3.5)continue;
  const field=fractal(x*.105,s*.092);if(field<.40)continue;
  const scale=.40+2.8*r()**1.55;
  blade(x,s,scale*(.69+.73*r()),scale*(1.34+1.66*r()),scale*(.51+.74*r()),.57*Math.atan2(ds,dx)+.43*(-.91+.32*r()));
 }
 const g=geometry(pos,null,null);g.setAttribute('verge',new T.Float32BufferAttribute(verge,1));mesh(g,iwamiSoil);
}

for(let i=0;i<1900;i++){
 const s=5043+iwamiRand()*277,sign=i%2?1:-1,d=sign*(3.48+iwamiRand()**1.23*7.55),x=roadX(s)+d,y=terrainH(x,s);
 const patch=fractal(x*.58,s*.20);if(patch<.54||iwamiRand()>.66||y< -7.8)continue;
 const size=.23+.48*iwamiRand();const stem=part(layer,tuftGeos[i%8],meadowMat,x,y-.022,-s,size*.96,size*1.39,size);
 stem.rotation.y=iwamiRand()*TAU;
 if(i%9===0){const m=wetRocks[i%wetRocks.length];scannedForm(m,x,y-.12*size,s,size*.82,size*.49,size*1.1,iwamiRand()*TAU);}
}
const oldTimber=mat('#8b7660',{map:tex.timber,roughness:.91}),endgrain=mat('#ad9571',{roughness:.90});
for(const [from,to] of [[5090,5108],[5140,5156],[5176,5195],[5255,5276]]){
 let prev=null;
 for(let s=from;s<=to;s+=2.35){
  const x=roadX(s)-5.60-.25*Math.sin(s*.61),h=terrainH(x,s);
  rod(layer,oldTimber,[x,h-.23,-s],[x+.058,h+.87,-s],.092,.083,9);
  oval(layer,endgrain,x+.058,h+.876,-s,.084,.018,.084);
  if(prev)for(const y of [.36,.70])rod(layer,oldTimber,[prev.x,prev.h+y,-prev.s],[x,h+y,-s],.049,.053,8);
  prev={x,h,s};
 }
}
// A single low kayak makes the height of the outer granite face legible.
const kayaker=group(isletWorld),hullM=mat('#c78b43',{roughness:.48}),rimM=mat('#413f36'),jacket=mat('#b95032'),hair=mat('#3b322c');
{
 const p=[],ix=[];for(let j=0;j<=22;j++){const f=j/22,z=(f-.5)*4.06,w=.32*(.03+.97*Math.sin(f*Math.PI)**.78),y=.17+.15*(2*f-1)**4;
 for(const [a,h] of [[-1,y],[-.62,.025],[0,-.07],[.62,.025],[1,y],[0,y+.045]])p.push(a*w,h,z);
 if(j)for(let k=0;k<6;k++){const i=(j-1)*6+k,k1=(j-1)*6+(k+1)%6;ix.push(i,k1,k1+6,i,k1+6,i+6);}}
 mesh(geometry(p,null,ix),hullM,kayaker);
}
oval(kayaker,rimM,0,.22,.09,.25,.046,.45);oval(kayaker,jacket,0,.53,.09,.205,.30,.156);
oval(kayaker,hair,0,.925,.066,.11,.14,.109);
const oarPod=group(kayaker,0,.64,.04);
rod(oarPod,oldTimber,[-1.05,0,0],[1.05,0,0],.020,.020,7);
for(const side of [-1,1])oval(oarPod,endgrain,side*.99,0,.005,.243,.045,.105);
function paddleBeat(t,s){
 const f=smooth(5070,5308,s);
 kayaker.position.set(-52.-5.7*f,iwamiSeaLevel+.105+.046*Math.sin(t*1.7),-(5194.+12.6*f));
 isletUniforms.paddlePos.value.set(kayaker.position.x,-kayaker.position.z);
 kayaker.rotation.set(.019*Math.sin(t*1.9),-.37,.048*Math.sin(t*2.2));
 oarPod.rotation.set(0,.27*Math.sin(t*2.65),.58*Math.cos(t*2.65));
}
