// A measured panorama is rendered with the same eye, roll, and lens as the
// road. A parallel camera pass keeps terrain from other laps out of the bay.
function bayCoord(x,s){
 const ds=s-6538.;
 return [(.30*x+.954*ds)/.155,(-.954*x+.30*ds)/.155];
}
function bayWorld(e,n){
 const factor=.155/(.30*.30+.954*.954);
 return [(e*.30-n*.954)*factor,6538.+(e*.954+n*.30)*factor];
}
function baySample(x,s){
 const [e,n]=bayCoord(x,s);
 return (miyazuHeight((e+4200.)/10100.,(n+1650.)/9100.)-5.)*.291;
}
function capeTerrain(x,s){
 const d=x-roadX(s),w=Math.abs(d),y=roadY(s)-.146,n=fractal(x*.081,s*.065);
 const real=baySample(x,s);
 if(d>0)return y+smooth(4.,29.,w)*(4.3+10.6*n+3.3*Math.cos(.041*s))+smooth(27.,87.,w)*(12.3+17.*n);
 const opening=zone(s,6458,6553,6742,6812);
 const edge=y+smooth(3.6,14.,w)*((1.-opening)*(2.13+9.2*n)-opening*(4.8+3.6*n));
 const hill=mix(edge,real,smooth(7.0,39.,w));
 const bench=zone(s,6711,6726,6747,6759)*zone(w,5.4,8.8,17.8,25.6);
 return mix(hill,y-.78-.057*(w-10.)+.26*(n-.48),bench);
}
function miyazuLand(x,s,old){
 const a=zone(s,6353,6462,6806,6866);
 return a?mix(old,capeTerrain(x,s),a):old;
}
for(const key of ['miyazu_photo','miyazu_banks','miyazu_survey']){
 const map=tex[key];map.flipY=false;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
 if(key!=='miyazu_photo')map.colorSpace=T.NoColorSpace;
}
const bayScene=new T.Scene(),bayGeo=new T.Group();bayScene.add(bayGeo);
const bayTarget=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:true,samples:1});
const baySky=sky.clone(false);bayScene.add(baySky);
const bayClock={value:0};
const bayMaps={photo:{value:tex.miyazu_photo},survey:{value:tex.miyazu_survey},banks:{value:tex.miyazu_banks},waterTime:bayClock,grain:{value:tex.daisen_gravel}};
const bayVertex=`varying vec3 pt;varying vec2 atlas;
 void main(){pt=(modelMatrix*vec4(position,1.)).xyz;atlas=uv;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`;
const bayGroundCode=`uniform sampler2D photo,survey,banks,grain;uniform float waterTime;
 vec3 bayDistance(vec3 c,vec3 p){
  float d=length(cameraPosition-p);float mist=1.-exp(-.00000115*d*d);
  return mix(c,vec3(.280,.402,.487),min(.80,mist*.80));
 }
 vec3 dryGround(vec3 p,vec2 uv){
  vec3 actual=texture2D(photo,uv).rgb, shaped=texture2D(banks,uv).rgb;
  float edge=(texture2D(survey,uv).b*255.-128.)*2.5;
  vec3 gammaPic=pow(max(actual,vec3(.0001)),vec3(.4545));
  float forest=shaped.g,fine=fb((uv*vec2(10100.,9100.))*.053);
  float tone=dot(actual,vec3(.24,.59,.17));
  vec3 moss=mix(vec3(.022,.050,.034),vec3(.124,.168,.083),smoothstep(.024,.28,tone));
  moss*=.67+.44*fine+.39*shaped.r;vec3 soil=actual*vec3(.99,.91,.79)+vec3(.019,.024,.022);
  vec3 ground=mix(soil,moss,clamp(.34+.39*forest,0.,.83)*smoothstep(.10,.57,forest));
  float ridge=fb(uv*vec2(141.,110.));
  vec3 reliefColor=mix(vec3(.050,.073,.078),vec3(.225,.256,.159),smoothstep(.36,.91,shaped.r));
  ground=mix(ground,reliefColor*(.69+.55*fine+.29*ridge),.35*forest);
  ground*=.49+.69*shaped.r+.12*ridge;
  float beach=(1.-smoothstep(0.,15.,edge))*(1.-.93*forest);
  beach*=smoothstep(.22,.59,gammaPic.r);
  ground=mix(ground,vec3(.52,.468,.334)*(.72+.45*fine),.85*beach);
  return bayDistance(ground,p);
 }`;
const baySurface=new T.ShaderMaterial({side:T.DoubleSide,uniforms:bayMaps,vertexShader:bayVertex,
 fragmentShader:'varying vec3 pt;varying vec2 atlas;'+shaderNoise+bayGroundCode+`
 void main(){
  float shore=(texture2D(survey,atlas).b*255.-128.)*2.5;
  if(shore<-.4)discard;
  gl_FragColor=vec4(dryGround(pt,atlas),1.);
 }`});
const tideFilm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:bayMaps,vertexShader:bayVertex,fragmentShader:'varying vec3 pt;varying vec2 atlas;'+shaderNoise+bayGroundCode+`
 void main(){
  vec3 map=texture2D(survey,atlas).rgb;
  float coast=(map.b*255.-128.)*2.5;if(coast>1.0)discard;
  vec2 en=atlas*vec2(10100.,9100.)-vec2(4200.,1650.);
  float n=en.y,e=en.x;
  float divide=640.+.38*max(0.,n-1070.)+28.*sin(n*.0031);
  float outside=smoothstep(divide-45.,divide+45.,e);
  float offshore=texture2D(banks,atlas).b;
  vec2 q=vec2(pt.x,mod(-pt.z,7368.));
  vec3 eye=normalize(cameraPosition-pt);
  float gust=fb(q*vec2(.033,.073)+vec2(waterTime*.027,0.));
  float silk=fb(q*vec2(.086,.31)+vec2(waterTime*.031,0.));
  float swell=.53*sin(q.x*.74+q.y*.24+waterTime*.84+4.3*gust)+.47*sin(q.x*.29-q.y*1.06+2.2*silk+waterTime*1.17);
  vec3 lagoon=mix(vec3(.036,.155,.128),vec3(.015,.074,.084),.71*offshore+.20*gust);
  vec3 outer=mix(vec3(.099,.357,.408),vec3(.028,.133,.240),.75*offshore+.19*gust);
  vec3 water=mix(lagoon,outer,outside);
  float grazing=pow(1.-abs(eye.y),2.6);water=mix(water,vec3(.257,.396,.46),grazing*(.16+.18*silk));
  float wind=smoothstep(.43,.69,gust);float lanes=fb(q*vec2(.025,.118)+vec2(.009*waterTime,0.));
  water*=.79+.33*lanes+.11*silk;water+=vec3(.019,.028,.035)*wind*(.23+.77*silk);
  float cap=smoothstep(.60,.82,silk)*smoothstep(.63,.90,swell)*smoothstep(.35,.70,gust);
  water+=outside*offshore*cap*vec3(.156,.169,.160);
  vec3 light=normalize(vec3(-.49,.31,-.76)),viewDir=normalize(cameraPosition-pt);
  vec3 normal=normalize(vec3(.087*cos(q.x*.74+q.y*.24+waterTime*.84+4.3*gust),1.,swell*.087));
  float glint=pow(max(.0,dot(normalize(light+viewDir),normal)),108.)*(.15+.52*wind)*(.39+.61*smoothstep(.31,.73,lanes));
  water+=vec3(.36,.315,.216)*glint;
  float foam=(1.-smoothstep(0.,4.4,-coast))*outside*(.46+.54*swell);
  water=mix(water,vec3(.61,.66,.54),clamp(.37*foam,0.,1.));
  gl_FragColor=vec4(bayDistance(water,pt),1.);
 }`});
{
 const pos=[],uv=[],idx=[],cols=514,rows=452;
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,e=-4200+10100*u,n=-1650+9100*v,[x,s]=bayWorld(e,n);
  pos.push(x,(miyazuHeight(u,v)-5.)*.291,-s);uv.push(u,v);
  if(i&&j){const k=pos.length/3-1,b=cols+1;idx.push(k-b-1,k,k-b,k-b-1,k-1,k);}
 }
 mesh(geometry(pos,null,idx,uv),baySurface,bayGeo);
 const p=[],u=[];
 for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
  const [x,s]=bayWorld(-4200.+a*10100.,-1650.+b*9100.);p.push(x,.015,-s);u.push(a,b);
 }
 mesh(geometry(p,null,[0,1,2,0,2,3],u),tideFilm,bayGeo);
}
// Recede from the actual northern skyline into two haze-softened ridges.
// Their seaward ends drop to the horizon and leave the harbour mouth open.
{
 for(let row=0;row<3;row++){
  const p=[],ids=[],colors=[];const ridgeCol=[.173+.035*row,.241+.029*row,.276+.035*row];
  for(let j=0;j<=220;j++){
   const e=-10200+j*78.,f=fractal(e*.00038+row*3.8,4.2+row),end=1.-smooth(3400.,5800.,e);
   const n=7300.+row*1350.+610.*noise(j*.027,row*4.1),[x,s]=bayWorld(e,n);
   const h=4.+(22.+52.*f+47.*fractal(e*.0011,row+8.4))*end-16.0*(1.-end);
   for(const y of [-45.,h]){p.push(x,y,-s);colors.push(...ridgeCol);}
   if(j){let a=2*j;ids.push(a-2,a-1,a+1,a-2,a+1,a);}
  }
  const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});mesh(geometry(p,colors,ids),m,bayGeo);
 }
}
// Small pines give the curving sandspit a skyline separate from its white
// beach. Locate crowns from canopy colour within the real beach outline.
function bayPixels(key){
 const c=document.createElement('canvas'),im=tex[key].image;c.width=im.width;c.height=im.height;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
 const pixels=ctx.getImageData(0,0,c.width,c.height).data;
 return (e,n,k)=>{const x=clamp(Math.round((e+4200.)/10100.*(c.width-1)),0,c.width-1),y=clamp(Math.round((n+1650.)/9100.*(c.height-1)),0,c.height-1);return pixels[(y*c.width+x)*4+k]/255.;};
}
const bayShoreSample=bayPixels('miyazu_survey'),bayForestSample=bayPixels('miyazu_banks');
{
 const pos=[],colors=[],uv=[],cross=[],idx=[],rand=rng(781172);
 for(let j=0;j<24200;j++){
  const n=355+rand()*3180,e=245+rand()*1440;
  if(bayShoreSample(e,n,2)<.508||bayForestSample(e,n,1)<.31)continue;
  const [x,s]=bayWorld(e,n),base=baySample(x,s),h=(.73+1.46*rand()**1.4)*(.76+.38*fractal(e*.013,n*.019));
  if(base>4.1)continue;
  const w=h*(.42+.29*rand()),i=pos.length/3,tone=.53+.61*rand();
  for(const [side,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
   pos.push(x,base+v*h,-s);uv.push((side+1)/2,v);cross.push(side*w);
   colors.push(.041*tone,.091*tone,.053*tone);
  }idx.push(i,i+1,i+3,i,i+3,i+2);
 }
 const g=geometry(pos,colors,idx,uv);g.setAttribute('lateral',new T.Float32BufferAttribute(cross,1));
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
 vertexShader:`attribute float lateral;varying vec3 tone;varying vec2 st;varying float distanceToEye;void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec3 d=normalize(vec3(cameraPosition.x-p.x,0.,cameraPosition.z-p.z));p+=lateral*vec3(-d.z,0.,d.x);
 tone=color;st=uv;distanceToEye=distance(p,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:'varying vec3 tone;varying vec2 st;varying float distanceToEye;'+shaderNoise+`void main(){
 float x=abs(st.x-.5)*2.,y=st.y;float r=sqrt(max(0.,1.-pow((y-.63)/.38,2.)))*(.78+.20*sin(y*22.+st.x*9.));
 if(x>r&&!(x<.075&&y<.56))discard;
 vec3 c=tone*(.64+.41*y+.22*fb(st*10.));float mist=min(.64,(1.-exp(-.00000115*distanceToEye*distanceToEye))*.80);
 gl_FragColor=vec4(mix(c,vec3(.280,.402,.487),mist),1.);}`});
 mesh(g,material,bayGeo);
}
// Tile roofs in the two settlements stand above their surveyed footprints.
{
 const p=[],c=[],ix=[],r=rng(380415),clusters=[[600,540,280,235],[1440,3200,540,238],[-850,2350,610,380]];
 function tri(a,b,d,col){const i=p.length/3;p.push(...a,...b,...d);for(let j=0;j<3;j++)c.push(...col);ix.push(i,i+1,i+2);}
 for(const [ce,cn,ew,ns] of clusters)for(let j=0;j<480;j++){
  const e=ce+(r()-.5)*ew*2.,n=cn+(r()-.5)*ns*2.;
  if(bayShoreSample(e,n,2)<.52||bayForestSample(e,n,1)>.32)continue;
  const [x,s]=bayWorld(e,n),y=baySample(x,s);if(y>10.)continue;
  const a=.37+.65*r(),b=.67+1.02*r(),h=.51+.57*r(),angle=.33+.22*r();
  const put=(dx,yy,dz)=>[x+dx*Math.cos(angle)-dz*Math.sin(angle),y+yy,-s+dx*Math.sin(angle)+dz*Math.cos(angle)];
  const shade=.49+.50*r(),roof=(j%7===0?[.154,.090,.056]:[.074,.086,.096]).map(v=>v*shade),wall=[.32*shade,.29*shade,.23*shade];
  for(const sign of [-1,1]){
   const l=put(-a,h,sign*b),u=put(a,h,sign*b),v=put(a,0,sign*b),w=put(-a,0,sign*b);
   tri(l,u,v,wall);tri(l,v,w,wall);
   const lo=put(sign*a,h,-b),hi=put(sign*a,h,b),r1=put(0,h+.43,-b),r2=put(0,h+.43,b);
   tri(lo,hi,r2,roof);tri(lo,r2,r1,roof);
  }
 }
 mesh(geometry(p,c,ix),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),bayGeo);
}



// Beside the quarry landing, shale beds dip into the water. Each face is
// surveyed against the actual slope across its footprint, down into the bank.
{
 const p=[],c=[],ix=[],sprays=[[],[],[],[]],r=rng(510833);
 for(let j=0;j<1460;j++){
  const s=6296.+r()*92.,w=1.0+r()*24.0,x=seiryuFront(s)-w;
  const rootY=terrainH(x,s),patch=fractal(x*.101,s*.071);
  if(j%3===0&&patch<.44||rootY<1.25||rootY>24.)continue;
  const inclination=terrainH(x-1.4,s)-rootY;
  if(inclination<.12||inclination>1.8)continue;
  const width=.18+.69*r()**1.3,run=.37+1.28*r()**1.5,hh=.12+.57*r(),k=p.length/3;
  const tone=.072+.095*r()+.035*patch;
  for(let top=0;top<2;top++)for(let side=0;side<6;side++){
   const a=side*TAU/6+.14,xx=x+width*Math.cos(a)+.17*run*Math.sin(a),ss=s+run*Math.sin(a);
   const yy=terrainH(xx,ss)+(top?hh:-.4)+.12*Math.sin(ss*.31);
   p.push(xx+(top?0:.04*width),yy,-ss);const value=(top?1.13:.59)*(.81+.22*(.5+.5*Math.cos(a)));
   c.push(tone*1.09*value,tone*value,tone*.89*value);
  }
  for(let a=0;a<6;a++){const v=k+a,vv=k+(a+1)%6;ix.push(v,vv,vv+6,v,vv+6,v+6);}
  for(let a=1;a<5;a++)ix.push(k+6,k+6+a,k+7+a);
 }
 for(let i=0;i<7400;i++){
  const s=6299.+r()*98.,x=seiryuFront(s)-1.5-r()*27.,y=terrainH(x,s);
  const g=fractal(x*.071,s*.049),band=fractal(x*.124+14,s*.092);
  if(y<2.38||y>25.8||g<.42||band<.39||Math.hypot(terrainH(x+.73,s)-y,terrainH(x,s+.73)-y)>1.26)continue;
  const h=.65+(1.1+4.55*g)*r()**1.54,col=g>.57?(i%6===0?0x9c8543:0x697943):0x425d49;
  sprays[i%4].push([x,s,y-.16,h,h*(.44+.28*r()),col,r()<.5]);
 }
 const layers=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{rock:{value:tex.grotto_bedrock},rockN:{value:tex.grotto_bedrock_n}},
  vertexShader:'varying vec3 pt,nrm,tint;void main(){pt=(modelMatrix*vec4(position,1.)).xyz;nrm=normalize(mat3(modelMatrix)*normal);tint=color;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}',
  fragmentShader:'varying vec3 pt,nrm,tint;uniform sampler2D rock,rockN;'+shaderNoise+`
  void main(){vec2 q=vec2(mod(-pt.z,7368.)-6305.,pt.y);vec2 uv=mix(vec2(q.x+.28*pt.x,q.y)*.51,pt.xz*.33,smoothstep(.51,.85,abs(nrm.y)));
  float warped=fb(q*.36),vein=1.-smoothstep(.04,.23,abs(fract(pt.y*1.91-.19*q.x+.53*warped)-.5));
  vec3 m=texture2D(rock,uv+.08*warped).rgb,n=texture2D(rockN,uv).rgb*2.-1.;
  vec3 c=vec3(.024,.027,.026)+.36*tint*(.54+.61*warped)+.61*m*vec3(.69,.73,.70);
  c*=clamp(.76+.54*n.x-.38*n.y,.37,1.28)*(1.-.42*vein)*(.71+.26*abs(nrm.y));gl_FragColor=vec4(c,1.);}`});
 continuationMaterials.add(layers);mesh(geometry(p,c,ix),layers);
 for(let i=0;i<4;i++)northCardMesh(sprays[i],i);
}
const coastBankCode=`vec3 bluffBank(vec3 p,vec3 normal,float side){
 vec2 q=vec2(p.x,mod(-p.z,7368.)-6570.);
 float soil=fb(q*.13+.036*p.y),m=fb(q*.78+.23*soil),pineneedle=fb(q*vec2(1.8,3.1));
 vec3 grit=texture2D(grain,q*.285+.15*soil).rgb;
 vec3 turf=mix(vec3(.055,.075,.031),vec3(.225,.204,.099),smoothstep(.25,.77,soil));
 float exposure=smoothstep(.20,.65,1.-abs(normalize(normal).y));
 vec3 earth=mix(vec3(.081,.068,.049),vec3(.247,.207,.153),pineneedle);
 vec3 mature=mix(turf,earth,.19+.47*exposure+.17*m);
 mature*=.78+.29*smoothstep(.22,.72,pineneedle)+.25*smoothstep(.12,.43,grit.g);return mature*(.61+.59*m+.37*grit.g)*(.74+.33*max(0.,dot(normalize(normal),normalize(vec3(-.27,.82,-.42)))));
}`;
const bluffMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{grain:bayMaps.grain},vertexShader:qVert,fragmentShader:'uniform sampler2D grain;varying vec3 point,face;varying float sideOfRoad;'+shaderNoise+coastBankCode+'void main(){gl_FragColor=vec4(bluffBank(point,face,sideOfRoad),1.);}'});
continuationMaterials.add(bluffMat);
quarryGround.uniforms.grain=bayMaps.grain;
quarryGround.fragmentShader=quarryGround.fragmentShader.replace('void main(){gl_FragColor=vec4(quarryBank(point,face,sideOfRoad),1.);}', 'uniform sampler2D grain;'+coastBankCode+`
 void main(){float st=mod(-point.z,7368.);vec3 v=quarryBank(point,face,sideOfRoad);
 if(st>6350.)v=mix(v,bluffBank(point,face,sideOfRoad),smoothstep(6350.,6420.,st));
 gl_FragColor=vec4(v,1.);}`);
{
 const sides=[];
 for(let x=-255;x< -74;x+=2.2)sides.push(x);
 for(let x=-74;x<72;x+=.85)sides.push(x);
 for(let x=72;x<240;x+=2.1)sides.push(x);
 const p=[],v=[],idx=[];
 for(let j=0;j<=525;j++){
  const s=6420.+j*.80;
  for(let i=0;i<sides.length;i++){
   const x=roadX(s)+sides[i];p.push(x,terrainH(x,s),-s);v.push(sides[i]);
   if(i&&j){let a=p.length/3-1,b=sides.length;idx.push(a-b-1,a-b,a,a-b-1,a,a-1);}
  }
 }
 const g=geometry(p,null,idx);g.setAttribute('verge',new T.Float32BufferAttribute(v,1));mesh(g,bluffMat);
}
roadMat.fragmentShader=roadMat.fragmentShader.replace('}c*=1.-frost*.33',`}
 float coastPath=smoothstep(6364.,6440.,station)*(1.-smoothstep(6809.,6862.,station));
 if(coastPath>.0001){
 vec2 q=vec2(wp.x,station-6510.);float f=fb(q*.23),b=fb(q*.92+.19*f);
 vec3 grain=texture2D(glacialStones,q*.37+.082*f).rgb,ng=texture2D(glacialNormal,q*.37+.082*f).rgb*2.-1.;
 float rut=1.-smoothstep(.053,.17,abs(abs(pathLane+.028*sin(station*.25))-.42));
 vec3 ground=mix(vec3(.113,.090,.063),vec3(.266,.236,.171),.28*f+.72*b);
 ground=mix(ground,vec3(.035,.032,.027)+grain*vec3(.77,.76,.67),.37+.18*f);
 ground*=clamp(.87+.53*ng.x-.32*ng.y,.54,1.24)*(.84+.22*fb(q*vec2(.17,.07)));
 float scatter=fb(q*2.8+.34*f);ground*=.84+.26*scatter+.09*smoothstep(.59,.77,b);ground*=1.-rut*(.12+.13*b);float edge=abs(pathLane)+.12*(f-.5);
 ground=mix(ground,vec3(.091,.102,.049)*(.61+.66*b),smoothstep(.78,1.,edge)*(.37+.23*f));
 ground*=1.-.53*exp(-wt*wt/.32-wl*wl/1.58);
 if(coastPath>.98&&edge>.991)discard;c=mix(c,ground,coastPath);
 }c*=1.-frost*.33`);
const bayTeaStation=6736.,bayTeaX=roadX(bayTeaStation)-12.9,teaGround=terrainH(bayTeaX,bayTeaStation);
{
 const r=rng(418293),cards=[[],[],[],[]];
 for(let i=0;i<29300;i++){
  const s=6364.+r()*469,d=(i%2?-1:1)*(6.4+r()**1.32*172.),x=roadX(s)+d,y=terrainH(x,s);
  const open=Math.max(zone(s,6483,6540,6745,6809),.86*zone(s,6756,6781,6808,6833));
  if(r()>zone(s,6364,6427,6800,6832)||Math.abs(d)<8.7||y<1.8||Math.abs(s-bayTeaStation)<20.&&Math.abs(x-bayTeaX)<13.6)continue;
  if(d>0&&d<13.9+10.4*open||d<0&&d>-112.&&open>.15&&r()<open*(d> -55.?1.:.88))continue;
  const f=fractal(x*.045+20,s*.053),slope=Math.hypot(terrainH(x+1.,s)-y,terrainH(x,s+1.)-y);
  if(slope>1.55)continue;
  const h=(2.35+9.65*r()**1.37)*mix(.65,1.,smooth(7.,27.,Math.abs(d)));
  const col=f>.60?(i%4===0?0xb29553:0x858447):f>.47?0x70814b:f>.35?0x4c6c46:0x345845;
  cards[i%4].push([x,s,y-.29,h,h*(.39+.24*r()),col,r()<.5]);
 }
 for(let j=0;j<4;j++)northCardMesh(cards[j],j);
 for(let i=0;i<340;i++){
  const s=6375+r()*433,d=(i%2?-1:1)*(9.3+r()*43.),x=roadX(s)+d,y=terrainH(x,s);
  const open=Math.max(zone(s,6476,6540,6750,6819),.86*zone(s,6756,6781,6808,6833));
  if(d<0&&open>.18||d>0&&d<15.4+10.*open||y<4.||Math.abs(s-bayTeaStation)<16.&&Math.abs(x-bayTeaX)<17.)continue;
  const size=.53+1.12*r();const ob=part(layer,pineForms[i%5],forestMaterial,x,y-.19,-s,1.32*size,.88*size,1.27*size);
  ob.rotation.z=-.08-.14*r();ob.rotation.y=r()*TAU;
 }
}
// Coastal pines at the lip of the ridge. Flat, wind-shaped crowns sit on
// articulated branches; a gap between successive trunks opens on the sandbar.
{
 const r=rng(903315),wood=mat('#77705d',{map:tex.jukai_bark,normalMap:tex.jukai_bark_n,roughness:.96});
 const stamps=[6412,6425,6448,6463,6481,6491,6502,6513,6531,6541,6689,6708,6773,6782,6798,6812];
 for(let i=0;i<stamps.length;i++){
  const s=stamps[i],left=i%5!==0,d=left?-(8.8+3.9*r()):17.+3.0*r(),x=roadX(s)+d,y=terrainH(x,s);
  if(Math.abs(s-bayTeaStation)<20.)continue;
  const f=.86+.39*r(),tree=group(layer,x,y-.18,-s,.38+.77*r());
  const h=(6.5+2.2*r())*f,lean=1.6+.85*r(),width=.24+.10*r();
  const joints=[[0,0,0],[.18,1.7,.02],[lean*.46,h*.58,-.41],[lean,h*.78,-.25],[lean+.72,h,.13]];
  for(let j=0;j<4;j++)rod(tree,wood,joints[j],joints[j+1],width*(1.-.18*j),width*(.825-.18*j));
  for(let j=0;j<7;j++){
   const a=(j*.389+.16*r())*TAU,h0=h*(.40+.07*j),run=1.9+1.7*r(),bas=[lean*(.36+.095*j),h0,-.21];
   const mid=[bas[0]+run*.5*Math.cos(a),h0+.23+.35*r(),bas[2]+run*.49*Math.sin(a)];
   const tip=[bas[0]+run*Math.cos(a),h0+.57+1.14*r(),bas[2]+run*Math.sin(a)];
   rod(tree,wood,bas,mid,width*.49,width*.31);rod(tree,wood,mid,tip,width*.31,width*.085);
   const crown=part(tree,mapleForms[(i+j)%6].leaves,mapleSprays[4],tip[0],tip[1]-.51,tip[2],.54+.21*r(),.16+.10*r(),.59+.28*r());crown.rotation.y=a;
  }
 }
}


// Passenger launches offset the scale of the far pines. The wake broadens
// behind each boat and fades into discontinuous white crests.
const launches=[];
{
 const palette={hull:'#3c484b',deck:'#ac9a77',cab:'#ddd7bc',pane:'#455f65',roof:'#445764',stripe:'#a25a37'};
 const boatMat={};for(const [k,v] of Object.entries(palette))boatMat[k]=new T.MeshBasicMaterial({color:v});
 for(let j=0;j<3;j++){
  const boat=group(bayGeo);
  const p=[],idx=[];
  for(let z=0;z<=14;z++){
   const f=z/14,waist=Math.pow(Math.max(0,Math.sin(Math.PI*f)),.52);
   for(const [l,y] of [[-1,.44],[-.68,.02],[.68,.02],[1,.44]])p.push(l*(.16+.57*waist),y+.12*(1.-waist),2.9-5.8*f);
   if(z){const k=z*4;for(let i=0;i<3;i++)idx.push(k-4+i,k-3+i,k+i+1,k-4+i,k+i+1,k+i);}
  }
  mesh(geometry(p,null,idx),boatMat.hull,boat);
  box(boat,boatMat.deck,0,.46,-.08,1.29,.11,4.48);
  box(boat,boatMat.cab,0,.75,-.29,1.0,.55,2.98);
  for(let k=0;k<6;k++)for(const sign of [-1,1])box(boat,boatMat.pane,.506*sign,.84,-1.54+k*.48,.028,.26,.35);
  box(boat,boatMat.roof,0,1.072,-.25,1.19,.13,3.36);
  box(boat,boatMat.stripe,0,1.18,-.74,.24,.28,.32);
  const wakeMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{waterTime:bayClock},
   vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 q;uniform float waterTime;'+shaderNoise+`void main(){float rip=fb(vec2(q.y*82.-waterTime*.95,q.x*5.));
    float amp=(1.-q.y)*(.29+.40*rip)*sin(3.14159*q.x);gl_FragColor=vec4(.59,.665,.63,amp);}`});
  for(const sign of [-1,1]){
   const p=[],u=[],idx=[];
   for(let i=0;i<=30;i++){const f=i/30,w=.38+3.06*f,puff=.24+.72*Math.sin(f*Math.PI);
    for(const a of [-1,1]){p.push(sign*(w+a*puff),.065,-1.84-17.1*f);u.push((a+1)/2,f);}
    if(i){let k=i*2;idx.push(k-2,k-1,k+1,k-2,k+1,k);}
   }mesh(geometry(p,null,idx,u),wakeMat,boat);
  }
  launches.push(boat);
 }
}
// The road-side engawa sits on stone piers, with narrow posts on the bay side.
// Split indigo noren, a red felt bench, a kettle and trays give the building
// a human scale without blocking the inlet behind the open bays.
{
 const heading=1.24,floor=Math.max(teaGround+.52,roadY(bayTeaStation)-.74);
 const tea=group(layer,bayTeaX,floor,-bayTeaStation,heading),oak=mat('#897457',{map:tex.timber}),sill=mat('#51483b',{map:tex.timber}),
 plasterM=mat('#d2c4a6'),roofM=mat('#6a6e6e'),indigo=mat('#374d5b',{roughness:.96,side:T.DoubleSide}),
 deep=mat('#423f36'),cloth=mat('#a23e2d',{roughness:1.}),stone=mat('#999489',{map:tex.iwami_granite});
 function atGround(x,z){const v=V(x,0,z).applyAxisAngle(V(0,1,0),heading);return terrainH(bayTeaX+v.x,bayTeaStation-v.z)-floor;}
 for(const x of [-4.2,-1.42,1.42,4.2])for(const z of [-2.58,.36,2.65]){
  const ground=atGround(x,z);box(tea,stone,x,ground+.18,z,.74,.43,.71);
  box(tea,sill,x,ground*.50,z,.23,Math.max(.2,-ground),.24);
 }
 box(tea,sill,0,-.12,0,9.0,.31,5.70);
 for(let i=0;i<42;i++)box(tea,oak,(i-20.5)*.213,.055,.1,.206,.142,5.6);
 for(const x of [-4.20,-1.42,1.42,4.20])for(const z of [-2.43,2.41]){
  box(tea,oak,x,1.51,z,.185,3.02,.20);
  box(tea,sill,x,2.85,z,.24,.22,.24);
 }
 box(tea,plasterM,0,1.71,-2.48,8.57,2.61,.16);box(tea,sill,0,.83,-2.36,8.63,.13,.13);
 for(const x of [-2.91,-.83,2.61])panels(tea,x,1.64,-2.35,1.2,1.10,3);
 for(const z of [-2.45,2.45])box(tea,sill,0,2.99,z,9.08,.28,.26);
 for(const x of [-4.24,4.24])box(tea,sill,x,2.99,0,.25,.27,5.09);
 makeCoastRoof(tea,oak,sill,roofM);
 for(let j=0;j<7;j++){
  const x=-2.7+j*.84;const yTop=2.91,h=.57+.09*Math.sin(j*1.64);
  const geo=geometry([x-.39,yTop,2.49,x+.39,yTop,2.49,x+.37,yTop-h,2.53+.05*Math.sin(j),x-.37,yTop-h-.027,2.52],null,[0,1,2,0,2,3]);
  mesh(geo,indigo,tea);
 }
 for(const x of [-2.3,2.1]){
  for(const xp of [-.86,.86])box(tea,sill,x+xp,.26,.57,.14,.47,.57);
  box(tea,cloth,x,.52,.57,2.22,.15,.70);
 }
 const kettle=mat('#393d38',{metalness:.35,roughness:.70});box(tea,oak,-3.23,.82,-.74,1.61,.13,1.31);
 for(const x of [-3.84,-2.62])for(const z of [-1.22,-.27])box(tea,sill,x,.42,z,.12,.80,.12);
 oval(tea,kettle,-3.39,1.15,-.73,.29,.215,.24);oval(tea,kettle,-3.38,1.38,-.73,.17,.04,.14);
 for(const x of [-2.90,-2.59])oval(tea,plasterM,x,.965,-.49,.073,.066,.072);
 const run=3.65,bottom=atGround(0,2.95+run),steps=Math.max(5,Math.ceil(Math.abs(bottom)/.21));
 for(let k=0;k<=steps;k++){
  const f=k/steps,height=mix(.089,bottom+.06,f);
  box(tea,stone,0,height-.15,2.77+run*f,2.45,.32,run/steps+.14);
 }
}
// Coarse gravel, small ferns and amber pine needles are clustered around the
// roots and between stones, leaving ruts and the open sightline unobstructed.
{
 const r=rng(918302),p=[],c=[],ix=[];
 for(let i=0;i<26200;i++){
  const s=6374.+r()*443.,d=(i%2?1:-1)*(halfWidth(s)+.06+17.5*r()**2.1),x=roadX(s)+d,y=terrainH(x,s);
  const stand=fractal(x*.121,s*.083);
  if(y<1.7||Math.abs(s-bayTeaStation)<7.1&&Math.abs(x-bayTeaX)<9.5||r()>.25+.93*stand||r()>zone(s,6374,6437,6800,6817))continue;
  const h=(.13+.76*r()**1.6)*(.65+.66*stand),dry=fractal(x*.076,s*.052),tone=[.083+dry*.18,.118+dry*.081,.041+dry*.038];
  for(let j=0;j<4;j++){
   const a=TAU*r(),rx=.06*(r()-.5),rz=.06*(r()-.5),len=h*(.44+.68*r()),w=.025+.029*r(),k=p.length/3;
   const dx=Math.cos(a)*len,dz=Math.sin(a)*len;
   p.push(x+rx,y-.02,-s-rz,x+rx+.42*dx+w*Math.sin(a),y+h*.60,-s-rz-.42*dz+w*Math.cos(a),x+rx+.42*dx-w*Math.sin(a),y+h*.59,-s-rz-.42*dz-w*Math.cos(a),x+rx+dx,y+h*(.63+.39*r()),-s-rz-dz);
   for(const f of [.62,.82,.74,1.08])c.push(tone[0]*f,tone[1]*f,tone[2]*f);
   ix.push(k,k+1,k+2,k+1,k+3,k+2);
  }
 }
 mesh(geometry(p,c,ix),new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1.}));
}
function updateMiyazu(t,s,strength,globalZ){
 if(strength<=0.)return;
 bayClock.value=t;bayGeo.position.z=globalZ;
 for(let j=0;j<launches.length;j++){
  const local=t-1120.,e=[988.,1322.,530.][j]+local*[1.17,-.74,.53][j],
   n=[934.,1886.,1418.][j]+local*[2.64,1.65,-1.13][j],[x,sta]=bayWorld(e,n);
  const [xx,ss]=bayWorld(e+[1.17,-.74,.53][j],n+[2.64,1.65,-1.13][j]);
  launches[j].position.set(x,.135,-sta);launches[j].rotation.y=Math.atan2(xx-x,sta-ss);
 }
 skyMat.uniforms.northBlue.value=Math.max(skyMat.uniforms.northBlue.value,.92*strength);
 skyMat.uniforms.upland.value=Math.max(skyMat.uniforms.upland.value,.84*strength);
 skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.86*strength);
 skyLight.color.lerp(new T.Color(0xbbd4e7),strength);skyLight.intensity+=.22*strength;
 sun.color.lerp(new T.Color(0xffdeb0),strength);sun.intensity+=.25*strength;
 scene.fog.color.lerp(new T.Color(0xadc1c6),strength);scene.fog.density=mix(scene.fog.density,.0021,strength);
}
function renderMiyazu(cam,globalZ){
 baySky.position.copy(cam.position);bayGeo.position.z=globalZ;
 renderer.setRenderTarget(bayTarget);renderer.render(bayScene,cam);
}



// Continue the open sea past the finite survey. At the edges of the measured
// mountains, an apron starts at the last measured elevation rather than a cut.
{
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:bayClock},vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:'varying vec3 p;uniform float time;'+shaderNoise+`void main(){float d=distance(p,cameraPosition),noise=fb(p.xz*.036+time*.009);
 vec3 c=vec3(.062,.167,.239)*(.87+.22*noise);
 c=mix(c,vec3(.280,.402,.487),min(.84,(1.-exp(-.00000115*d*d))*.80));gl_FragColor=vec4(c,1.);}`});
 const corners=[[-3400,-3400],[3400,-3400],[3400,3400],[-3400,3400]];
 const verts=corners.flatMap(([x,dz])=>[x,-1.6,-6538+dz]);mesh(geometry(verts,null,[0,1,2,0,2,3]),mat,bayGeo);
 for(let side=0;side<4;side++){
  const p=[],col=[],ix=[];
  for(let k=0;k<=248;k++){
   const f=k/248,u=side===0?0:side===1?1:f,v=side===2?0:side===3?1:f,e=-4200+u*10100,n=-1650+v*9100;
   const h=(miyazuHeight(u,v)-5)*.291;const atSea=1.-smooth(-.19,2.6,h);
   for(let j=0;j<20;j++){
    const q=j/19,along=5200*q,ee=e+(side===0?-along:side===1?along:0),nn=n+(side===2?-along:side===3?along:0);
    const [x,s]=bayWorld(ee,nn),field=fractal(ee*.00043+41,nn*.00052);
    let high=mix(h,6.0+91.*field+24.*Math.sin(ee*.0021)*field,smooth(0.,.49,q));
    high*=1.-atSea*(1.-.30*smooth(.19,.69,q));if(atSea>.98)high=-2.0;
    p.push(x,high-.18,-s);const fog=.38+.48*q;
    const tint=.83+.27*field;
    col.push(mix(.105*tint,.275,fog),mix(.153*tint,.380,fog),mix(.115*tint,.440,fog));
    if(j&&k){const i=p.length/3-1;ix.push(i-21,i-20,i,i-21,i,i-1);}
   }
  }
  mesh(geometry(p,col,ix),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),bayGeo);
 }
}
// Canopy parallax on the near headlands and the opposite foothills. Place
// individual silhouettes only where the co-registered aerial image has trees.
{
 const bins=[[],[],[],[]],r=rng(648552);
 for(let j=0;j<72000;j++){
  const local=j<36000,e=local?-2080+4100*r():-4000+8100*r(),n=local?-590+2240*r():500+6500*r();
  const [x,s]=bayWorld(e,n),h=baySample(x,s);
  if(h<1.30||bayForestSample(e,n,1)<.40||bayShoreSample(e,n,2)<.51||local&&Math.abs(x)<17.)continue;
  const f=fractal(e*.0052,n*.0041),height=.91+2.4*r()**1.65;
  const hue=f>.59?(j%6===0?0x9f905e:0x758352):f>.40?0x576f4f:0x34544b;
  bins[j%4].push([x,s,h-.15,height,height*(.42+.28*r()),new T.Color(hue),r()<.5]);
 }
 for(let j=0;j<4;j++){
  const p=[],c=[],uv=[],w=[],ix=[],mat=hillsideCards[j].clone();
  mat.fragmentShader=mat.fragmentShader.replace('*.0032','*.00116').replace('vec3(.27,.329,.351)','vec3(.280,.402,.487)');
  for(const [x,s,y,h,a,t,flip] of bins[j]){
   const k=p.length/3;for(const [sign,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
    p.push(x,y+v*h,-s);c.push(t.r,t.g,t.b);uv.push(flip?(1-sign)/2:(1+sign)/2,v);w.push(a*sign);
   }ix.push(k,k+1,k+3,k,k+3,k+2);
  }
  const g=geometry(p,null,ix,uv);g.setAttribute('hue',new T.Float32BufferAttribute(c,3));g.setAttribute('widthOffset',new T.Float32BufferAttribute(w,1));g.computeBoundingSphere();g.boundingSphere.radius+=3.8;mesh(g,mat,bayGeo);
 }
}
function makeCoastRoof(tea,oak,sill,roofMat){
 const rand=rng(911730),ridge=4.96,eaves=3.23,half=3.35,length=5.23;
 const faces=[],colors=[],uv=[],idx=[];
 for(const sign of [-1,1]){
  for(let row=0;row<13;row++)for(let k=0;k<29;k++){
   const x=-length+k*(2*length/29)+(row%2?.065:0),x1=Math.min(length,x+2*length/29+.016);
   const v0=row/13,v1=(row+1.08)/13;
   const grain=.63+.34*rand(),c=[.106*grain,.101*grain,.088*grain],i=faces.length/3;
   for(const [xx,v] of [[x,v0],[x1,v0],[x1,v1],[x,v1]]){
    const z=sign*v*half,yy=mix(ridge,eaves,v)+.072*v*v*(Math.abs(xx)/length)**3+.018*Math.cos(k)*v;
    faces.push(xx,yy,z);colors.push(...c);uv.push(xx*.39,v*2.8);
   }idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  box(tea,oak,0,eaves-.048,sign*half,2*length+.11,.156,.12);
  for(let i=0;i<18;i++)rod(tea,sill,[-5.03+i*.596,4.91,0],[-5.03+i*.596,eaves-.045,sign*half],.062,.072);
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,map:tex.timber,roughness:.91,side:T.DoubleSide});
 mesh(geometry(faces,colors,idx,uv),m,tea);box(tea,roofMat,0,ridge+.048,0,10.76,.17,.27);
 for(const side of [-1,1]){
  const g=geometry([side*4.26,3.05,-2.5,side*4.26,4.80,0,side*4.26,3.05,2.5],null,[0,1,2]);mesh(g,oak,tea);
  for(const sign of [-1,1])rod(tea,sill,[side*5.14,ridge-.08,0],[side*5.14,eaves-.05,sign*half],.083,.088);
  for(let k=-5;k<=5;k++)box(tea,sill,side*4.29,3.24+.46*(1.-Math.abs(k)/6.),k*.39,.079,.38+.92*(1.-Math.abs(k)/6.),.087);
 }
}
// Hand-laid stone under the tea room and a gently stepped outer terrace.
{
 const r=rng(54771),base=group(layer,bayTeaX,Math.max(teaGround+.52,roadY(bayTeaStation)-.74),-bayTeaStation,1.24);
 const rock=mat('#a7a395',{map:tex.scan_rock_moss_set_01_albedo,normalMap:tex.scan_rock_moss_set_01_n,roughness:.97});
 function surface(x,z){const a=V(x,0,z).applyAxisAngle(V(0,1,0),1.24);return terrainH(bayTeaX+a.x,bayTeaStation-a.z)-base.position.y;}
 for(const sign of [-1,1]){
  for(let i=0;i<16;i++){
   const x=-4.13+i*.554,z=2.38*sign,foot=surface(x,z)-.12;
   for(let y=foot;y<-.16;y+=.30){
    const stone=box(base,rock,x+.08*(r()-.5),y+.14,z+.06*r(),.55+.14*r(),.34,.51+.11*r());
    stone.rotation.y=(r()-.5)*.32;
   }
  }
 }
}
// Knee-high stone markers and varied tussocks pick up speed against the bay.
{
 const rngCoast=rng(963508),stone=mat('#aca795',{map:tex.scan_rock_moss_set_01_albedo,roughness:.96});
 for(let j=0;j<47;j++){
  const s=6475+j*4.7+rngCoast()*.64,x=roadX(s)-halfWidth(s)-.91-.22*rngCoast(),y=terrainH(x,s);
  if(j%9>=6||j%7===0)continue;
  const h=.44+.25*rngCoast(),a=box(layer,stone,x,y+h*.41,-s,.31+.10*rngCoast(),h,.32+.09*rngCoast());a.rotation.set(.15*(rngCoast()-.5),.39*rngCoast(),.16*(rngCoast()-.5));
 }
}


// Silvergrass grows in clumps below the exposed ridge. Each bent stem carries
// small alternating florets that catch the light apart from the darker leaves.
{
 const r=rng(475552),pos=[],colors=[],indices=[];
 function blade(a,b,width,bottom,top) {
  const i=pos.length/3;
  for(const [point,half,tint] of [[a,width,bottom],[b,width*.40,top]]){
   pos.push(point[0]-half,point[1],point[2]-.34*half,point[0]+half,point[1],point[2]+.34*half);colors.push(...tint,...tint);
  }
  indices.push(i,i+1,i+3,i,i+3,i+2);
 }
 for(let g=0;g<530;g++){
  const s=6444+323*r(),sign=r()<.72?-1:1;
  const x=roadX(s)+sign*(halfWidth(s)+.45+8.3*r()**1.5),density=fractal(x*.19,s*.14);
  if(density<.44||Math.abs(s-bayTeaStation)<17)continue;
  const ht=.49+.57*r();
  for(let j=0;j<7;j++){
   const z=s+.36*(r()-.5),xx=x+.40*(r()-.5),y=terrainH(xx,z)-.04,h=ht*(.59+.57*r());
   const a=[xx,y,-z],b=[xx+.09*r(),y+h*.73,-z+.08*r()],tip=[b[0]+.16+.24*r(),y+h,b[2]+.14*(r()-.5)];
   blade(a,b,.014,[.064,.063,.024],[.24,.211,.107]);blade(b,tip,.012,[.24,.211,.107],[.46,.393,.210]);
   for(let k=1;k<=5;k++){
    const w=k/6,c=b.map((v,i)=>v+(tip[i]-v)*w),dx=.047+.069*Math.sin(w*3.);
    const col=.75+.25*r();
    blade(c,[c[0]+dx*(k%2?1:-1),c[1]+.065,c[2]+.037],.022,[.27,.223,.134],[.70*col,.62*col,.423*col]);
   }
  }
 }
 mesh(geometry(pos,colors,indices),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
}
