// The river and the rock contact share one station coordinate. The low breccia
// rises towards a narrow shelf. The andesite lip above it projects back out.
function mitokuStreamOffset(s){return 17.7+3.8*Math.sin((s-5330)*.051)+2.2*Math.sin(s*.108);}
function mitokuWaterY(s){return roadY(s)-4.1+.38*Math.sin((s-5330)*.037);}
function mitokuLand(x,s,previous){
 const w=zone(s,5300,5382,5750,5830);
 if(!w)return previous;
 const d=x-roadX(s),k=Math.abs(d),n=fractal(x*.051,s*.042),detail=fractal(x*.20,s*.18);
 const stream=mitokuStreamOffset(s),water=mitokuWaterY(s);
 const brook=Math.abs(-d-stream),shelf=roadY(s)-.15;
 const relief=fractal(.022*x,.015*s);
 const west=mix(shelf,water+1.78+(detail-.49)*2.9,smooth(3.5,10.7,k))-
   2.93*(1.-smooth(2.2,5.65,brook))+smooth(stream+4.4,stream+20.,k)*(4.4+8.1*n)+
   smooth(49,109,k)*(32+28*relief)+smooth(100,180,k)*(9+31*n);
 const east=shelf+smooth(5.3,28.,k)*(5.1+10*n)+smooth(22.,110.,k)*(18+24*relief)+smooth(110,235,k)*(16+32*n);
 const massif=smooth(87,260,k)*(28+52.*fractal(x*.008,s*.013)+13*Math.sin(s*.019+x*.025));
 return mix(previous,(d<0?west:east)+massif,w);
}
const mitokuRandom=rng(3189781),hallStation=5559,cliffStart=5396,cliffEnd=5728;
function wallCrown(s){
 return 9.+zone(s,cliffStart,5488,5636,cliffEnd)*(47.+15.*fractal(s*.035,18.)+8.9*Math.sin(s*.068)+3.7*Math.sin(s*.153))+
  5.5*Math.sin((s-cliffStart)*.038)*zone(s,cliffStart,5442,5680,cliffEnd);
}
function wallContact(s){return 36.9+.034*(s-hallStation)+1.05*Math.sin((s-hallStation)*.063);}
function wallX(s,y){
 const h=y-wallContact(s),n=fractal(s*.154,y*.19),broad=fractal(s*.042,y*.065);
 const recess=Math.exp(-Math.pow((s-hallStation)/25.,2));
 const buttress=5.4*Math.sin((s-hallStation)*.053)+2.2*Math.sin((s-hallStation)*.137);
 const shelves=9.7*recess*smooth(-9.3,-3.1,h)*(1.-smooth(6.8,9.2,h));
 const lip=15.8*recess*zone(h,6.9,10.4,14.2,25.5);
 const talus=8.8*Math.exp(-Math.pow((s-hallStation+3.)/27.,2))*zone(h,-35.,-21.,-10.3,-6.1);
 return -35.8-.45*(y-9.)+buttress-shelves+lip+3.9*recess+talus+
   (broad-.5)*6.+(n-.5)*2.2+.55*Math.sin(y*.84+s*.079+.97*n);
}
function wallFoot(x,s,top){
 // Find the highest face which still supports each individual foot.
 let y=Math.min(top,wallCrown(s));
 for(;y>2.0;y-=.08){if(wallX(s,y)>=x)break;}
 return Math.max(y-.16,terrainH(x,s)-.15);
}
const rockVert=`varying vec3 point,face;void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;face=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`;
const forestShade=`
 uniform sampler2D litter,lichen,pebble;
 vec3 valleyFloor(vec3 p,vec3 norm,float d){
  vec3 n=normalize(norm);if(n.y<0.)n=-n;vec2 q=vec2(p.x,mod(-p.z,7368.)-5394.);
  float rough=fb(q*.213),mottle=fb(q*.074),leaf=texture2D(litter,q*.21+vec2(.22,.42)*rough).g;
  vec3 grit=texture2D(pebble,q*.41).rgb,moss=texture2D(lichen,q*.136+.08*rough).rgb;
  vec3 earth=mix(vec3(.19,.152,.104),vec3(.30,.242,.147),mottle)*(.49+.99*leaf+.54*grit.g);
  vec3 green=(vec3(.045,.068,.036)+moss*vec3(.41,.58,.28))*(.63+.69*rough);
  float cover=smoothstep(2.8,8.9,abs(d)+3.4*(mottle-.5));
  vec3 floor=mix(earth,green,cover*(.38+.58*smoothstep(.24,.68,mottle)));
  float light=.72+.28*smoothstep(.33,.66,fb(q*vec2(.141,.069)+.19*rough));
  floor*=light*(.64+.45*max(0.,dot(n,normalize(vec3(.53,.66,.35)))));
  float haze=1.-exp(-.000016*dot(p-cameraPosition,p-cameraPosition));
  return mix(floor,vec3(.215,.272,.267),.85*haze);
 }`;
const barkFloorUniforms={litter:{value:tex.forest_track},lichen:{value:tex.column_moss},pebble:{value:tex.scan_rock_moss_set_01_albedo}};
const floorMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:barkFloorUniforms,
 vertexShader:rockVert.replace('void main()', 'attribute float verge;varying float sideOfRoad;void main()').replace('face=','sideOfRoad=verge;face='),
 fragmentShader:'varying vec3 point,face;varying float sideOfRoad;'+shaderNoise+forestShade+'void main(){gl_FragColor=vec4(valleyFloor(point,face,sideOfRoad),1.);}'});
continuationMaterials.add(floorMat);
Object.assign(iwamiSoil.uniforms,barkFloorUniforms);
iwamiSoil.fragmentShader=iwamiSoil.fragmentShader.replace('vec3 graniteGround',forestShade+'vec3 graniteGround').replace('gl_FragColor=vec4(coast,1.);','coast=mix(coast,valleyFloor(wp,face,roadSide),smoothstep(5300.,5376.,s));gl_FragColor=vec4(coast,1.);');
{
 const sides=[];
 for(let v=-535;v< -120;v+=5)sides.push(v);
 for(let v=-120;v<65;v+=1.25)sides.push(v);
 for(let v=65;v<=410;v+=5)sides.push(v);
 const p=[],verge=[],ix=[];
 for(let j=0;j<=312;j++){const s=5394+j*1.25;
  for(let k=0;k<sides.length;k++){const d=sides[k],x=roadX(s)+d;
   p.push(x,terrainH(x,s),-s);verge.push(d);
   if(j&&k){const i=p.length/3-1,b=sides.length;ix.push(i-b-1,i-b,i,i-b-1,i,i-1);}
  }
 }
 const g=geometry(p,null,ix);g.setAttribute('verge',new T.Float32BufferAttribute(verge,1));mesh(g,floorMat);
}
const cragMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tuff:{value:tex.grotto_bedrock},tuffN:{value:tex.grotto_bedrock_n},andesite:{value:tex.iwami_granite},andesiteN:{value:tex.iwami_granite_n},moss:{value:tex.column_moss}},vertexShader:rockVert,
 fragmentShader:'varying vec3 point,face;'+shaderNoise+`
 uniform sampler2D tuff,tuffN,andesite,andesiteN,moss;
 void main(){float s=mod(-point.z,7368.)-5559.;float y=point.y;vec3 n=normalize(face);if(n.x<0.)n=-n;
  float bed=y-(36.9+.034*s+1.05*sin(s*.063));float mouth=exp(-s*s/690.);vec2 f=vec2(s+.13*y,y+.092*s);
  vec2 large=f*.071+vec2(.12*fb(f*.085),.085*sin(s*.077));float grain=fb(f*.69);
  vec3 t=texture2D(tuff,large).rgb,tn=texture2D(tuffN,large).rgb*2.-1.;
  vec2 g=vec2(s+.27*y,y-.14*s)*.118+.076*fb(f*.13);
  vec3 a=texture2D(andesite,g).rgb,an=texture2D(andesiteN,g).rgb*2.-1.;
  float lava=smoothstep(6.9,10.7,bed+2.*fb(f*.16));
  float pores=dot(t,vec3(.26,.52,.22)),chips=dot(a,vec3(.26,.52,.22));
  vec3 inside=mix(vec3(.16,.135,.112),vec3(.485,.444,.374),smoothstep(.018,.39,pores));
  inside*=.74+.64*grain;vec3 cap=mix(vec3(.126,.131,.126),vec3(.423,.436,.392),smoothstep(.025,.43,chips));
  float fracture=abs(fract(s*.46+y*.09+.39*fb(f*.14)+.12*sin(s*.34))-.5);
  cap*=1.-.33*(1.-smoothstep(.008,.042,fracture))*(.57+.43*grain);
  vec3 tone=mix(inside,cap,lava);
  float shaded=mouth*smoothstep(-11.,-2.,bed)*(1.-smoothstep(6.,12.8,bed));
  float lipShade=mouth*exp(-pow((bed-7.3)/5.3,2.));
  float broken=clamp(.91+.58*mix(tn.x,an.x,lava)-.49*mix(tn.y,an.y,lava),.51,1.32);
  float sun=max(0.,dot(n,normalize(vec3(.58,.67,.46))));
  tone*=broken*(.47+.60*sun)*(.87+.19*fb(f*.15))*(1.-.77*shaded)*(1.-.36*lipShade);
  float wornJoint=abs(fract(.102*s+.264*y+.29*fb(f*.14))-.5);
  float crossJoint=abs(fract(.173*s-.073*y+.24*fb(f*.19))-.5);
  float divide=(1.-smoothstep(.009,.042,wornJoint))*.39+(1.-smoothstep(.005,.028,crossJoint))*.25;
  tone*=1.-divide*smoothstep(.27,.68,fb(f*.13+3.6));
  float damp=smoothstep(.49,.68,fb(vec2(s*.21+.074*y,y*.06)))*(1.-.73*lava);
  tone*=1.-.22*damp;
  float shelf=smoothstep(.03,.61,n.y+.54*fb(f*.18)-.29)*(1.-.86*shaded);
  vec3 mossy=texture2D(moss,f*.175).rgb*vec3(.40,.53,.24)+vec3(.026,.040,.013);
  tone=mix(tone,mossy,.74*shelf*smoothstep(.29,.69,fb(f*.11+2.)));
  float haze=1.-exp(-.000014*dot(point-cameraPosition,point-cameraPosition));
  gl_FragColor=vec4(mix(tone,vec3(.23,.282,.28),.72*haze),1.);
 }`});continuationMaterials.add(cragMat);
{
 const p=[],ix=[],rows=72;
 for(let j=0;j<=430;j++){const s=cliffStart+(cliffEnd-cliffStart)*j/430.,top=wallCrown(s);
  for(let i=0;i<=rows+1;i++){
   const y=i<=rows?mix(-.8,top,i/rows):top+1.98;
   const x=i<=rows?wallX(s,y):wallX(s,top)-18.;
   p.push(x,y,-s);
   if(i&&j){const k=p.length/3-1,b=rows+2;ix.push(k-b-1,k-b,k,k-b-1,k,k-1);}
  }
 }
 mesh(geometry(p,null,ix),cragMat);
}
// Short, asymmetric joint faces terminate the andesite flow above the shelter.
// Every face runs back into the existing wall at the top. The exposed lips
// vary in depth and lean with the orientation of the local fracture set.
{
 const p=[],rand=rng(764403);
 for(let s=5420;s<5693;){
  const width=.55+rand()**1.29*2.44,c=s+width*.52;s+=width*(.79+.20*rand());
  const crown=wallCrown(c),contact=wallContact(c),mouth=Math.exp(-Math.pow((c-hallStation)/28.,2));
  const bottom=contact+9.4+2.7*Math.sin(c*.284)+.96*rand(),height=Math.min(3.1+rand()*6.9,crown-bottom-1.1);
  if(height<1.7||fractal(c*.12,5.)<.40-.11*mouth)continue;
  const reach=(.42+1.72*rand())*(.60+.55*mouth),angle=.18+.38*Math.sin(c*.068);
  const corner=(u,v,out)=>{
   const station=c+u*width+angle*v*height,h=bottom+v*height+(u+.5)*.48;
   return [wallX(station,h)+out,h,-station];
  };
  const a=corner(-.52,.11,.15),b=corner(-.22,-.08,reach*.87),d=corner(.33,.01,reach),e=corner(.50,.19,.10);
  const A=corner(-.50,.91,-.16),B=corner(-.21,1.0,reach*.47),D=corner(.24,.94,reach*.52),E=corner(.51,.88,-.15);
  for(const tri of [[a,b,B],[a,B,A],[b,d,D],[b,D,B],[d,e,E],[d,E,D],[A,B,D],[A,D,E],[a,e,d],[a,d,b]])for(const pt of tri)p.push(...pt);
 }
 mesh(geometry(p,null,null),cragMat);
}

// Attached hips and a gable have separate cypress-bark eaves. The front
// edge stays thin, exposing individual rafters and open joinery underneath.
const templeWood=mat('#b49774',{map:tex.timber,roughness:.94}),silveryWood=mat('#d1b58e',{map:tex.timber}),
 shadowWood=mat('#796248',{map:tex.timber}),warmBoard=mat('#927451',{map:tex.timber}),
 rafters=mat('#bf986b',{map:tex.timber}),roofBark=mat('#68503b',{map:tex.jukai_bark,roughness:.97,side:T.DoubleSide}),
 roofEdge=mat('#a58262',{map:tex.timber}),latticeShade=mat('#4c4537');
for(const [m,light] of [[templeWood,.78],[silveryWood,.99],[shadowWood,.27],[warmBoard,.50],[rafters,.71],[roofEdge,.59]]){
 m.onBeforeCompile=shader=>{
  shader.uniforms.woodValue={value:light};shader.fragmentShader='uniform float woodValue;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 woodgrain=sqrt(max(diffuseColor.rgb,vec3(.0001)));
   diffuseColor.rgb=woodValue*(.017+1.34*mix(woodgrain,vec3(dot(woodgrain,vec3(.25,.56,.19))),.62)*vec3(.88,.86,.79));
  `);
 };m.customProgramCacheKey=()=>'sunbleached-mitoku-timber';
}
function timberSpan(parent,material,a,b,width,depth=width){
 const dir=V(...b).sub(V(...a)),ob=box(parent,material,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,width,dir.length(),depth);
 ob.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return ob;
}
function plankRoof(parent,xc,zw,height,width,depth,pitch){
 const p=[],uv=[],ix=[],nx=32,ny=12;
 function skin(u,v,side){
  const lift=.46*Math.abs(u)**3+.27*Math.abs(u)**7*Math.abs(v)**3;
  return [xc+u*width,height+pitch*(1.-v)**1.32+lift*v+.11*Math.abs(u)**3,zw+v*depth*side];
 }
 for(const side of [-1,1]){
  const at=p.length/3;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=2*i/nx-1,v=j/ny,a=skin(u,v,side);p.push(...a);uv.push(u*3.35,v*1.21);
   if(i&&j){let k=at+j*(nx+1)+i;ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);}
  }
  for(let i=0;i<32;i++){
   const u=i/16-1,next=u+1/16;
   let aa=skin(u,1,side),bb=skin(next,1,side);
   timberSpan(parent,roofEdge,aa,bb,.16,.25);
   for(const v of [.78,.92]){aa=skin(u,v,side);bb=skin(next,v,side);timberSpan(parent,shadowWood,aa,bb,.092,.10);}
   {let a=skin(u,.46,side),b=skin(u,1.015,side);a[1]-=.25;b[1]-=.17;timberSpan(parent,rafters,a,b,.115,.115);}
  }
  for(const u of [-1,1])for(let j=0;j<ny;j++){
   let a=skin(u,j/ny,side),b=skin(u,(j+1)/ny,side);timberSpan(parent,roofEdge,a,b,.18,.16);
  }
 }
 mesh(geometry(p,null,ix,uv),roofBark,parent);box(parent,shadowWood,xc,height+pitch+.07,zw,width*2+.20,.24,.32);
}
const hallDeck=35.3,hallFront=-43.2;
function cliffBuilding(station,front,deck,scale){
 const main=group(layer,front,deck,-station,Math.PI/2);main.scale.setScalar(scale);
 const frontRow=1.15,backRow=-3.24;
 // Supporting posts terminate on a sloping rock footing. Adjacent posts have
 // independently measured lengths and distinct braces.
 const xs=[-6.36,-3.25,0,3.25,6.36],footRows=[];
 for(const z of [frontRow,backRow]){
  const feet=[];
  for(const x of xs){
   const sx=front+z*scale,st=station+x*scale;
   const foot=Math.min(-.63,(wallFoot(sx,st,deck-1)-deck)/scale-.22);
   timberSpan(main,silveryWood,[x-.12,foot,z+.08],[x,0,z],.32,.34);feet.push(foot);
  }
  footRows.push(feet);
  box(main,templeWood,0,-.16,z,13.7,.44,.39);
  for(let k=1;k<xs.length;k++){
   const low=Math.max(feet[k-1]+.26,-6.45);
   if(low< -1.06)timberSpan(main,templeWood,[xs[k-1],low,z],[xs[k],-.63,z],.18,.21);
  }
 }
 for(let k=0;k<xs.length;k++){
  const x=xs[k];box(main,templeWood,x,-.13,-1.22,.32,.37,5.95);
  if(footRows[0][k]<-1.4)timberSpan(main,shadowWood,[x,Math.max(footRows[0][k],-5.6),frontRow],[x,-.44,backRow],.16,.21);
 }
 for(let j=0;j<29;j++)box(main,j%6===0?silveryWood:templeWood,0,.09,1.78-j*.225,13.73,.16,.215);
 box(main,shadowWood,.35,2.16,-2.85,11.4,4.04,2.78);
 for(let i=0;i<64;i++)box(main,i%5===1?templeWood:warmBoard,-5.50+i*.177,2.16,-1.44,.168,3.90,.095);
 for(const x of [-5.62,-3.25,0,3.26,6.07]){
  for(const z of [-1.32,-4.11])box(main,templeWood,x,2.20,z,.25,4.2,.26);
 }
 for(const x of [-4.32,1.71,4.71]){
  box(main,latticeShade,x,2.06,-1.33,1.43,3.05,.13);
  for(let j=-3;j<=3;j++)box(main,rafters,x+j*.20,2.06,-1.21,.033,3.04,.047);
  for(let j=0;j<13;j++)box(main,rafters,x,.63+j*.232,-1.20,1.44,.041,.039);
 }
 for(const x of xs){box(main,silveryWood,x,2.12,1.15,.235,4.08,.235);box(main,templeWood,x,3.99,1.15,.54,.19,.43);}
 for(const z of [1.15,-1.35,-4.12])box(main,templeWood,0,4.04,z,13.57,.28,.30);
 for(let j=0;j<45;j++){let x=-6.5+j*.296;box(main,rafters,x,4.18,-1.4,.106,.12,6.35);}
 for(const h of [.63,1.01]){box(main,silveryWood,0,h,1.63,13.66,.115,.13);
  for(const x of [-6.65,6.65])box(main,silveryWood,x,h,-1.24,.13,.115,5.81);}
 for(let j=0;j<=12;j++)box(main,templeWood,-6.63+j*1.105,.63,1.63,.114,1.04,.114);
 plankRoof(main,.20,-1.24,4.32,7.48,3.72,2.04);
 // Offset lower annex, with its own narrow eave and stair landing.
 box(main,shadowWood,-8.29,1.30,-2.54,3.38,2.6,3.7);
 for(let j=0;j<18;j++)box(main,templeWood,-9.86+j*.186,1.34,-.64,.177,2.63,.09);
 plankRoof(main,-8.22,-2.42,2.94,2.23,2.48,1.03);
 box(main,templeWood,-8.05,-.02,-1.19,3.92,.29,4.3);
 for(const x of [-9.66,-7.2]){const z=.64,foot=(wallFoot(front+z*scale,station+x*scale,deck-.7)-deck)/scale;
  timberSpan(main,templeWood,[x,Math.min(-.7,foot),z],[x,0,z],.23,.25);}
}
cliffBuilding(hallStation,hallFront,hallDeck,1.24);
const creekTime={value:0};
const creekMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:creekTime,stones:{value:tex.scan_rock_moss_set_01_albedo}},vertexShader:rockVert,
 fragmentShader:'varying vec3 point,face;uniform float clock;uniform sampler2D stones;'+shaderNoise+`
 void main(){float s=mod(-point.z,7368.)-5394.;vec2 q=vec2(point.x,s);float mottle=fb(q*.26);
  float wav=sin(q.x*2.3+s*.95+5.*mottle-clock*2.5)*.58+sin(s*2.75-q.x*.88+2.8*mottle-clock*3.)*.42;
  vec3 b=texture2D(stones,q*.27+.017*wav).rgb;vec3 water=vec3(.021,.094,.088)+b*vec3(.19,.25,.15);
  float bankShade=.67+.33*smoothstep(.27,.70,fb(q*.19));water*=bankShade;float fres=pow(1.-abs(normalize(cameraPosition-point).y),3.);water=mix(water,vec3(.164,.219,.190),.47*fres);
  water+=vec3(.125,.143,.124)*pow(max(0.,wav),7.)*(.31+.67*mottle);
  gl_FragColor=vec4(water,1.);
 }`});continuationMaterials.add(creekMat);
{
 const p=[],ix=[];
 for(let j=0;j<=356;j++){const s=5334+j*1.08,mid=roadX(s)-mitokuStreamOffset(s),water=mitokuWaterY(s);
  p.push(mid-5.1,water,-s,mid+5.1,water,-s);
  if(j){let k=j*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}
 }
 mesh(geometry(p,null,ix),creekMat);
}
roadMat.fragmentShader=roadMat.fragmentShader.replace('}c*=1.-frost*.33',`} float cedarTrail=smoothstep(5303.,5377.,station)*(1.-smoothstep(5746.,5809.,station));
 if(cedarTrail>.0001){
  vec2 q=vec2(wp.x,station-5394.);float mottle=fb(q*.24),grit=texture2D(slipGravel,q*.64).g,fallen=texture2D(humus,q*.35+.11*mottle).g;
  float cover=smoothstep(.53,.89,abs(pathLane)+.51*(fb(q*vec2(.65,.32))-.44)+.10*sin(station*.68));
  vec3 dry=mix(vec3(.174,.142,.102),vec3(.312,.261,.182),.27+.62*mottle)*(.52+.73*grit+.53*fallen);
  vec3 duff=mix(vec3(.070,.074,.039),vec3(.212,.180,.096),.30+.62*mottle)*(.59+.87*fallen);
  float rut=1.-smoothstep(.035,.14,abs(abs(pathLane+.049*sin(q.y*.18))-.435));
  dry*=1.-rut*.16*(.29+.71*fb(q*.58));
  float shadow=.61+.39*smoothstep(.31,.66,fb(q*vec2(.31,.12)+vec2(.041*q.y,.13*mottle)));
  vec3 gravel=texture2D(slipGravel,q*.25).rgb;
  float stony=.55+.85*smoothstep(.014,.32,gravel.g)+.19*nn(q*39.)+.17*smoothstep(.18,.68,fallen);
  vec3 lane=mix(dry,duff,cover)*stony*shadow*(1.-.51*exp(-wt*wt/.32-wl*wl/1.7));
  float lip=abs(pathLane)+.26*(fb(q*.84)-.41)+.044*sin(q.y*2.6);
  lane=mix(lane,vec3(.17,.143,.095)*(.66+.63*gravel.g+.42*fallen),smoothstep(.72,.96,lip));
  if(cedarTrail>.98&&lip>.978)discard;
  c=mix(c,lane,cedarTrail);
 }c*=1.-frost*.33`);
// A fan of washed-down gravel and needles crosses the geometric trail edge.
{
 const p=[],cols=[],ix=[],rand=rng(6955791);
 for(let i=0;i<16100;i++){
  const s=5056+rand()*667;const inland=s>5324;
  if(!inland&&s>5309)continue;
  const edge=halfWidth(s),side=rand()<.5?-1:1,spread=fractal(s*.16,side*5.)*.70;
  const offset=side*(edge-.74+rand()*(2.69+spread)),x=roadX(s)+offset;
  const clustering=fractal(x*.79,s*.39);
  if(clustering<.37||Math.abs(offset)<edge-.09&&clustering<.51)continue;
  const y0=terrainH(x,s),road=roadY(s);
  const surface=Math.abs(offset)<edge+.14?Math.max(y0,road+.038):y0;
  const span=(.026+.117*rand()**2)*(inland?1.12:.85),wide=span*(.09+.33*rand());
  const rot=rand()*3.7+.53*Math.sin(s*.27),ax=Math.cos(rot),az=Math.sin(rot);
  const tint=new T.Color(inland?(i%5===0?0xac783d:0x75603f):(i%7===0?0xae9a73:0x856f51)).multiplyScalar(.64+.49*rand());
  const j=p.length/3;
  for(const [u,v,lift] of [[-1,0,0],[-.12,-1,.11],[.13,.17,.31],[1,0,.06],[.21,1,.13]]){
   p.push(x+ax*u*span-az*v*wide,surface+.018+lift*wide,-s+az*u*span+ax*v*wide);
   cols.push(tint.r,tint.g,tint.b);
  }ix.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4,j+4,j,j+2);
 }
 const mulch=mat('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.95});
 mesh(geometry(p,cols,ix),mulch);
}
for(let i=0;i<6100;i++){
 const s=5088+mitokuRandom()*632.,bank=fractal(s*.091,i%2?4.:13.),sign=i%2?1:-1;
 if(bank<.45||s>5308&&s<5330)continue;
 const d=sign*(halfWidth(s)-.31+mitokuRandom()**.86*(1.65+bank*3.7)),x=roadX(s)+d;
 const h=terrainH(x,s),r=.13+mitokuRandom()**1.38*.64;
 if(h<-7.)continue;
 const ob=part(layer,tuftGeos[i%8],meadowMat,x,Math.abs(d)<halfWidth(s)+.10?Math.max(h-.04,roadY(s)-.012):h-.022,-s,r*1.28,r*(.88+.42*bank),r);
 ob.rotation.y=mitokuRandom()*TAU;
}
for(let i=0;i<850;i++){
 const s=5321+mitokuRandom()*398,side=i%3===0?1:-1,d=side*(8.1+mitokuRandom()**1.24*28.),x=roadX(s)+d;
 const y=terrainH(x,s),mottle=fractal(x*.066,s*.059);
 if(s<5350&&mitokuRandom()>.33||Math.abs(-d-mitokuStreamOffset(s))<4.92||Math.abs(d)<11.8&&d>0||d<0&&s>5487&&s<5619&&Math.abs(d)<33.)continue;
 const r=(.58+mitokuRandom()**1.63*1.16)*(d<0&&s>5470&&s<5650?.59:1.);
 const autumn=mottle>.53;
 if(i%9===0)part(layer,pineForms[i%5],forestMaterial,x,y-.19,-s,r*1.10,r*1.02,r*1.10).rotation.y=mitokuRandom()*TAU;
 else placeMaple(x,y-.14,s,r,i,mitokuRandom()*TAU,autumn?(i%4===0?1:6):(i%3===0?3:4));
}
// A cedar footbridge and the crooked stone flight beyond it mark the pilgrims'
// way across the stream. Its piers land on the two banks of this same channel.
{
 const s=5659.,mid=roadX(s)-mitokuStreamOffset(s),left=mid-6.3,right=mid+6.05;
 const bankHeight=Math.max(terrainH(left,s),terrainH(right,s))+.41;
 const span=right-left,deck=group(layer,mid,bankHeight,-s);
 const wetCedar=mat('#9c8970',{map:tex.timber}),darkBeam=mat('#82745f',{map:tex.jukai_bark});
 for(const z of [-.67,.67]){
  rod(deck,darkBeam,[left-mid-.73,-.27,z],[right-mid+.73,-.27,z],.16,.152);
  for(const x of [left-mid,0,right-mid]){
   if(x!==0){const foot=terrainH(mid+x,s-z)-bankHeight;rod(deck,darkBeam,[x,foot-.31,z],[x,-.05,z],.139,.13);}
   rod(deck,templeWood,[x,-.07,z],[x+.016,.92,z],.057,.048);
  }
  for(let j=0;j<10;j++){
   const a=left-mid+j*span/10,b=a+span/10;
   const sag=q=>.83-.17*Math.abs(Math.sin((q-(left-mid))/span*2*Math.PI));
   rod(deck,templeWood,[a,sag(a),z],[b,sag(b),z],.032,.031);
  }
 }
 for(let j=0;j<55;j++)box(deck,j%7===0?silveryWood:wetCedar,left-mid-.26+j*(span+.61)/55.,0,0,(span+.61)/55.-.013,.163,1.68+.067*Math.sin(j*1.6));
 const stairStone=mat('#a39d88',{map:tex.scan_rock_moss_set_01_albedo,roughness:.95});
 for(let j=0;j<28;j++){const x=left-.33-j*.45,ss=s+.019*j*j;
  const ob=box(layer,stairStone,x,terrainH(x,ss)+.14,-ss,.60,.37,1.78+.24*Math.sin(j*1.75));
  ob.rotation.y=-.045*j+.082*Math.sin(j*2.2);
 }
}

const treelines=[[],[],[],[]];
function valleyTree(x,s,y,height,radius,tint,i){
 treelines[i%4].push([x,s,y,height,radius,new T.Color(tint),mitokuRandom()<.5]);
}
for(let j=0;j<22900;j++){
 const s=5304+mitokuRandom()*451,d=(j%2===0?-1:1)*(5.8+mitokuRandom()**1.17*210.),x=roadX(s)+d;
 const at=mitokuRandom();if(at>smooth(5304,5375,s)||Math.abs(d)<10.8||Math.abs(-d-mitokuStreamOffset(s))<4.8)continue;
 const y=terrainH(x,s),form=mitokuRandom(),amber=fractal(x*.070,s*.036);
 const faceClear=zone(s,5462,5507,5599,5656);
 if(d<0&&s>cliffStart&&s<cliffEnd&&x<wallX(s,Math.max(y,9.))+1.8&&x>wallX(s,wallCrown(s))-18.)continue;
 const nearCamera=Math.abs(d)<21.;
 let h=2.8+form**1.32*(nearCamera?7.3:14.);
 if(d<0&&x> -50&&faceClear>.01)h*=1.-.79*faceClear;
 if(d>0&&d<13.9)h*=.40;
 const tint=amber>.60?(j%3===0?0xd1a24d:0x89924e):j%7===0?0x8c9658:j%3===0?0x5d744d:0x405e4c;
 valleyTree(x,s,y-.23,h,h*(.35+.21*mitokuRandom()),tint,j);
}
for(let j=0;j<4100;j++){
 const s=cliffStart+mitokuRandom()*(cliffEnd-cliffStart),top=wallCrown(s);
 if(top<16.)continue;
 const x=wallX(s,top)-mitokuRandom()*16.4,h=2.6+mitokuRandom()**1.62*8.5;
 valleyTree(x,s,top+.05,h,h*(.32+.36*mitokuRandom()),j%8===0?0xb19d59:j%3===0?0x638047:0x405c41,j);
}
for(let j=0;j<5400;j++){
 const s=5428+mitokuRandom()*265,y=5.7+mitokuRandom()*(wallCrown(s)-6.);
 if(Math.abs(s-hallStation)<17.&&y>22.&&y<50.)continue;
 const x=wallX(s,y),flat=(wallX(s,y-.57)-wallX(s,y+.57))/1.14;
 if(flat<.84||fractal(s*.070,y*.085)<.56)continue;
 const h=.31+mitokuRandom()**2*2.83;valleyTree(x+.06,s,y-.08,h,h*.51,j%4===0?0x957a3d:0x627949,j);
}
for(let i=0;i<4;i++){
 const p=[],uv=[],hues=[],ix=[],width=[];
 for(const [x,s,y,h,w,tint,flip] of treelines[i]){
  const k=p.length/3;
  for(const [side,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
   p.push(x,y+h*v,-s);uv.push(flip?(1-side)/2:(1+side)/2,v);
   hues.push(tint.r,tint.g,tint.b);width.push(side*w);
  }ix.push(k,k+1,k+3,k,k+3,k+2);
 }
 const g=geometry(p,null,ix,uv);g.setAttribute('hue',new T.Float32BufferAttribute(hues,3));g.setAttribute('widthOffset',new T.Float32BufferAttribute(width,1));
 g.computeBoundingSphere();g.boundingSphere.radius+=10.;mesh(g,hillsideCards[i]);
}
for(let i=0;i<770;i++){
 const s=5324+mitokuRandom()*396.,d=-mitokuStreamOffset(s)+(mitokuRandom()-.5)*13.7,x=roadX(s)+d;
 const size=.18+mitokuRandom()**2*1.70,h=terrainH(x,s);
 scannedForm(wetRocks[i%wetRocks.length],x,h-.15*size,s,size*1.29,size*.82,size,mitokuRandom()*6.28);
}
function updateMitoku(t,s,strength){
 creekTime.value=t;if(strength<=0.)return;
 skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.93*strength);
 skyMat.uniforms.upland.value=Math.max(skyMat.uniforms.upland.value,.78*strength);
 scene.fog.color.lerp(new T.Color(0xa5b8af),strength);scene.fog.density=mix(scene.fog.density,.00325,strength);
 skyLight.color.lerp(new T.Color(0xc3d2d6),strength);skyLight.intensity+=.28*strength;
 sun.color.lerp(new T.Color(0xffdfaa),strength);sun.intensity+=.56*strength;
}
