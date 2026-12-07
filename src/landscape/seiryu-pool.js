// The cut opens on the outside of a river bend. Use a fixed across-valley
// coordinate so the rock does not echo the curves of the motorcycle road.
function seiryuFront(s){
  return -43.6+4.65*Math.sin((s-6201)*.052)+3.45*Math.sin((s-6229)*.102)+1.62*Math.cos((s-6255)*.235);
}
function poolEdge(s){
  return roadX(s)-8.2-2.6*Math.sin((s-6175)*.087)-1.8*Math.cos((s-6250)*.183);
}
function quarryCrest(s){
  const opening=zone(s,6150,6193,6295,6344);
  return 7.1+opening*(24.6+6.8*Math.sin((s-6204)*.064)+4.2*Math.cos((s-6238)*.163)+2.4*Math.sin((s-6249)*.312));
}
function bentStation(b,h){
 const u=Math.max(0.,h)/34.;
 const lean=(-21.*Math.exp(-(((b-6211)/29.)**2))+26.*Math.exp(-(((b-6284)/26.)**2)))*u*u;
 return b+lean+2.9*u*Math.sin((b-6244)*.062+u*1.37)+1.65*Math.sin(2.65*u+.032*b)*u+5.2*Math.sin((b-6255.)*.073)*Math.sin(3.12*u);
}
function crownHeight(s){
 if(s<6140||s>6360)return quarryCrest(s);
 if(!crownHeight.profile){
  const grid=new Float32Array(443);
  for(let b=6133;b<=6368;b+=.15){
   const y=quarryCrest(b),at=bentStation(b,y);
   for(let k=-6;k<=6;k++){
    const j=Math.round((at-6140)*2)+k;
    if(j>=0&&j<grid.length)grid[j]=Math.max(grid[j],y+.14*k-1.64*Math.abs(k)*.30);
   }
  }
  crownHeight.profile=grid;
 }
 const u=(s-6140)*2,i=Math.floor(u);
 return mix(crownHeight.profile[i],crownHeight.profile[i+1],u-i);
}
function seiryuLand(x,s,old){
  const progress=zone(s,6052,6160,6395,6423);
  if(!progress)return old;
  const dx=x-roadX(s),d=Math.abs(dx),n=fractal(.085*x,.080*s),nn=fractal(.031*x+12,.035*s);
  const base=roadY(s)-.16;
  const notch=zone(s,6124,6180,6368,6406);
  let ground=base+smooth(3.4,21.,d)*(1.63+10.4*nn+3.6*Math.sin(s*.052+.10*x));
  if(dx<0){
    const lip=poolEdge(s)+1.7*(n-.5);
    const pond=1.06+1.88*n-2.6*smooth(0,6.8,lip-x);
    const edge=mix(base,pond,smooth(3.44,roadX(s)-lip+4.8,-dx));
    const cliff=seiryuFront(s)-2.8+1.42*(nn-.48),u=cliff-x;
    const top=crownHeight(s)+6.4+6.6*(nn-.54);
    const raised=mix(edge,top,smooth(-.3,12.6,u));
    const high=raised+smooth(7.,67.,u)*(7.9+17.6*nn+9.1*Math.sin(s*.047+x*.040));
    ground=mix(ground,high,notch);
  }else{
    ground+=smooth(17.,72.,d)*(5.2+17.8*nn);
  }
  return mix(old,ground,progress);
}
const poolDatum=2.48;
const quarryCloth={stone:{value:tex.iwami_granite},stoneN:{value:tex.iwami_granite_n},grit:{value:tex.daisen_gravel}};
const quarryGroundCode=`
 uniform sampler2D stone,stoneN,grit;
 vec3 quarryBank(vec3 q,vec3 normal,float side){
  vec2 p=vec2(q.x,mod(-q.z,7368.)-6200.);
  float n=fb(p*.13+.19*q.y),m=fb(p*.55),wet=1.-smoothstep(2.40,4.23,q.y);
  vec2 uv=p*.18+vec2(.12*n,.10*m);
  vec3 g=texture2D(grit,uv).rgb,rock=texture2D(stone,uv*.65).rgb;
  vec3 gn=texture2D(stoneN,uv).rgb*2.-1.;
  vec3 humus=mix(vec3(.055,.049,.030),vec3(.263,.223,.112),smoothstep(.21,.81,n))*(.65+.64*m+.28*g.g);
  vec3 shingle=(vec3(.064,.066,.059)+.70*g+.19*rock)*(.77+.38*n+.36*m);
  vec3 ground=mix(humus,shingle,clamp(.29+.59*wet+.27*smoothstep(.41,.79,m)-.22*smoothstep(7.,15.,q.y),0.,1.));
  float l=clamp(.90+.45*gn.x-.31*gn.y,.58,1.25);
  float steep=1.-abs(normalize(normal).y);
  vec2 faceUV=vec2(p.y*.23,q.y*.31+p.x*.02);vec3 skin=texture2D(stone,faceUV).rgb;
  float fall=fb(vec2(p.y*.29+2.8*n,q.y*.068));
  vec3 scarp=mix(vec3(.030,.034,.029),vec3(.121,.111,.079),smoothstep(.23,.70,fall))*(.63+.91*skin.g+.44*n+.29*m);
  ground=mix(ground,scarp,smoothstep(.17,.59,steep)*.91);
  return ground*l*(1.-.42*wet)*(.72+.31*max(.0,dot(normalize(normal),normalize(vec3(.65,.68,.31)))));
 }`;
const qVert=rockVert.replace('void main()', 'attribute float verge;varying float sideOfRoad;void main()').replace('face=','sideOfRoad=verge;face=');
const quarryGround=new T.ShaderMaterial({side:T.DoubleSide,uniforms:quarryCloth,vertexShader:qVert,fragmentShader:'varying vec3 point,face;varying float sideOfRoad;'+shaderNoise+quarryGroundCode+'void main(){gl_FragColor=vec4(quarryBank(point,face,sideOfRoad),1.);}'});
continuationMaterials.add(quarryGround);
Object.assign(northScree.uniforms,quarryCloth);
northScree.fragmentShader=northScree.fragmentShader.replace('void main(){gl_FragColor=vec4(dioriteFan(point,face,sideOfRoad),1.);}',quarryGroundCode+`
 void main(){
 float st=mod(-point.z,7368.);vec3 g=dioriteFan(point,face,sideOfRoad);
 if(st>6052.)g=mix(g,quarryBank(point,face,sideOfRoad),smoothstep(6052.,6160.,st));
 gl_FragColor=vec4(g,1.);}`);
{
 const sides=[];
 for(let d=-312;d< -104;d+=3)sides.push(d);
 for(let d=-104;d<73;d+=.64)sides.push(d);
 for(let d=73;d<=265;d+=2.4)sides.push(d);
 const pos=[],ix=[],verge=[];
 for(let j=0;j<=360;j++){
  const s=6204+j*.6;
  for(let k=0;k<sides.length;k++){
   const d=sides[k],x=roadX(s)+d;
   pos.push(x,terrainH(x,s),-s);verge.push(d);
   if(j&&k){const i=pos.length/3-1,b=sides.length;ix.push(i-b-1,i-b,i,i-b-1,i,i-1);}
  }
 }
 const g=geometry(pos,null,ix);g.setAttribute('verge',new T.Float32BufferAttribute(verge,1));mesh(g,quarryGround);
}
const jointWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,fragmentShader:`
 varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
 void main(){
  vec2 p=wp.xz;float n=fb(p*.26+vec2(tm*.041,0.));
  float r=sin(p.y*4.25+p.x*1.41+3.2*n+tm*1.60),v=sin(p.y*2.46-p.x*3.26+tm*1.78+1.9*n);
  float grazing=pow(1.-abs(normalize(cameraPosition-wp).y),1.6);
  vec2 screen=rr.xy/rr.w+vec2(.00095*r+.00044*v,.0016*v+.0011*r)*(.64+.86*n);
  vec3 reflection=texture2D(refl,clamp(screen,vec2(.001),vec2(.999))).rgb;
  vec3 bed=mix(vec3(.019,.056,.044),vec3(.083,.140,.099),fb(p*.71));
  vec3 col=mix(bed,reflection*(.55+.15*n),.24+.57*grazing);
  col+=vec3(.034,.037,.032)*pow(max(.0,.55*r+.45*v),12.)*smoothstep(.43,.71,fb(p*.131+vec2(.007*tm,0.)));
  gl_FragColor=vec4(col,1.);
 }`});
continuationMaterials.add(jointWater);
flatRibbon(6131,6393,s=>seiryuFront(s)-17.,s=>poolEdge(s)+3.3,poolDatum,jointWater);

// Each prism keeps its own broken cross-sections. The same continuous
// deformation bends adjacent columns together without clipping the rock face.
const jointStone=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:quarryCloth,
 vertexShader:`varying vec3 wp,nrm,tone;varying vec2 along;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;nrm=normalize(mat3(modelMatrix)*normal);tone=color;along=uv;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 wp,nrm,tone;varying vec2 along;uniform sampler2D stone,stoneN,grit;`+shaderNoise+`
 void main(){
  vec3 n=normalize(nrm);if(!gl_FrontFacing)n=-n;
  vec2 p=vec2(-wp.z-6230.,wp.y);
  vec2 uv=mix(p*.23,vec2(wp.x,-wp.z)*.23,smoothstep(.47,.88,abs(n.y)));
  float large=fb(p*.143+.027*wp.x),grain=fb(uv*3.1);
  vec3 map=texture2D(stone,uv+large*.11).rgb, g=texture2D(stoneN,uv+.11*large).rgb*2.-1.;
  float l=clamp(.64+.67*max(0.,dot(n,normalize(vec3(.68,.62,.39))))+.33*g.x-.33*g.y,.41,1.40);
  float seam=min(along.x,1.-along.x),joint=min(along.y,1.-along.y);
  float ao=mix(.52,1.,smoothstep(.009,.120,seam))*mix(.53,1.,smoothstep(.002,.067,joint));
  float streak=fb(vec2(p.x*.83+1.3*large,p.y*.12));
  float pale=smoothstep(.39,.80,streak+.17*grain)*(.36+.64*large);
  vec3 basalt=tone*(.64+.47*large+.40*grain+.29*map.g)+vec3(.067,.066,.060)*pale;
  float growth=smoothstep(.59,.76,large+.14*grain)*smoothstep(.31,.91,n.y+.36*streak);
  basalt=mix(basalt,vec3(.070,.109,.037)*(.40+.92*grain),growth*.74);
  float damp=1.-smoothstep(2.8,7.8+.95*large,wp.y);
  basalt*=mix(vec3(1.),vec3(.46,.52,.55),damp);
  float rim=smoothstep(.015,.081,seam)*(1.-smoothstep(.086,.18,seam))*smoothstep(.32,.71,grain);
  float strata=fb(vec2(p.x*.073+.037*p.y,p.y*.098)+2.4*large);
  float recess=1.-smoothstep(.34,.66,strata+.093*sin(p.x*.071+p.y*.30));
  float lipShade=1.-.55*smoothstep(.46,.83,large+.13*grain)*smoothstep(17.,32.,p.y);
  float basal=1.-.49*(1.-smoothstep(5.2,14.1+5.9*large,wp.y));
  basalt*=mix(vec3(.43,.49,.57),vec3(1.06,1.04,.96),1.-recess)*basal*lipShade;
  gl_FragColor=vec4(basalt*ao*l+rim*vec3(.021,.020,.017),1.);
 }`});
continuationMaterials.add(jointStone);
const seiryuRandom=rng(724611);
{
 const pos=[],color=[],uv=[],ix=[];
 for(let depth=0;depth<5;depth++){
  for(let k=0;k<178;k++){
   const b=6168.+k*.859+depth%2*.435+.14*(seiryuRandom()-.5);
   const yTop=quarryCrest(b) + (depth-1.8)*1.27+1.6*(seiryuRandom()-.46);
   const r=.51+seiryuRandom()*.087;
   const roofBreak=fractal(b*.078,depth*.221+5.3);
   const top=yTop+4.4*(roofBreak-.48);
   const toe=1.2+2.7*fractal(b*.113,depth*.17+6.)+1.6*Math.sin((b-6217)*.091)-1.1*depth;
   const xj=seiryuFront(b)-depth*.865+.22*(seiryuRandom()-.5);
   function node(h,a,shrink){
    const ss=bentStation(b,h),w=seiryuFront(ss)-seiryuFront(b);
    const under=-3.35*Math.exp(-(((h-6.)/5.8)**2))*Math.exp(-(((b-6234.)/19.)**2));
    const chip=.078*Math.sin(12.1*a+b*2.71)+.067*Math.cos(9.3*a+b);
    return [xj+w+2.32*Math.sin(h*.108+b*.055)+.058*h+under+(r+chip)*Math.cos(a)*shrink,
      h, -(ss+(r+chip)*Math.sin(a)*shrink)];
   }
   const light=fractal(b*.094,depth*.35+11),salt=seiryuRandom(),brown=seiryuRandom()>.84;
   const value=.052+.116*light+.072*salt;
   const tone=[value*(brown?1.09:.978),value*(brown?.932:1.003),value*(brown?.805:1.012)];
   let h=toe;const twist=.045*(seiryuRandom()-.5);
   while(h<top-.095){
    const cnt=seiryuRandom(),len=(cnt<.20?.44+seiryuRandom()*.80:1.8+seiryuRandom()*3.8);
    const high=Math.min(top,h+len),bands=Math.max(1,Math.ceil((high-h)/1.48));
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3+twist,a1=a+Math.PI/3;
     // Edges tucked inward by a few centimetres make hairline daylight seams.
     const tint=tone.map(v=>v*(.88+.13*Math.cos(a-.70))*(.91+.13*cnt));
     for(let z=0;z<bands;z++){
      const lo=mix(h,high,z/bands),hi=mix(h,high,(z+1)/bands);
      const start=z===0?.962:1.,end=z===bands-1?.956:1.;
      const k0=pos.length/3;
      for(const [hh,aa,sz,u,v] of [[lo,a,start,0,z/bands],[lo,a1,start,1,z/bands],[hi,a1,end,1,(z+1)/bands],[hi,a,end,0,(z+1)/bands]]){
       pos.push(...node(hh,aa,sz));color.push(...tint);uv.push(u,v);
      }
      ix.push(k0,k0+1,k0+2,k0,k0+2,k0+3);
     }
    }
    const capAt=pos.length/3;
    for(let j=0;j<6;j++){pos.push(...node(high,j*Math.PI/3+twist,.956));color.push(...tone);uv.push(.5+.44*Math.cos(j*Math.PI/3),.5+.44*Math.sin(j*Math.PI/3));}
    for(let j=1;j<5;j++)ix.push(capAt,capAt+j,capAt+j+1);
    h=high+.045+.047*seiryuRandom();
   }
  }
 }
 mesh(geometry(pos,color,ix,uv),jointStone);
}


// Fallen prisms gather in lobes at the foot of the cliff, and continue under
// the clear pool. Their long axes follow the local direction of collapse.
{
 const p=[],c=[],ids=[],rr=rng(2089317);
 for(let i=0;i<4260;i++){
  const s=6151+rr()*176,front=seiryuFront(s);
  const pile=fractal(s*.060,7.81),reach=2.7+10.6*pile+5.2*Math.sin(s*.132);
  const d=rr()**1.48*reach, x=front+d-1.84;
  if(i%3!==0&&pile<.40&&d>2.6)continue;
  const mound=1.97+(.72+2.95*pile)*(1.-smooth(0.,reach,d))+.41*Math.cos(.29*s)+.65*(rr()-.5);
  const size=(.14+rr()**2.25*.96)*(.70+.72*pile),radius=size*(.44+.36*rr());
  const ang=rr()*TAU,tilt=rr()*.74;
  const axis=V(Math.cos(ang),tilt,Math.sin(ang)).normalize();
  const across=V(-Math.sin(ang),0,Math.cos(ang)),up=axis.clone().cross(across).normalize();
  const length=size*(.86+1.2*rr()),start=p.length/3,col=.064+.143*rr()+.025*pile;
  for(let end=0;end<2;end++)for(let j=0;j<6;j++){
   const a=(j+.20)*TAU/6,rad=radius*(.86+.24*rr());
   const v=V(x,mound,-s).addScaledVector(axis,(end-.5)*length).addScaledVector(across,Math.cos(a)*rad).addScaledVector(up,Math.sin(a)*rad);
   p.push(v.x,v.y,v.z);const dark=(end?.89:1.03)*(.79+.32*Math.max(0.,-Math.sin(a)));c.push(col*dark*1.04,col*dark,col*dark*.946);
  }
  for(let j=0;j<6;j++){let a=start+j,b=start+(j+1)%6;ids.push(a,b,b+6,a,b+6,a+6);}
  for(let j=1;j<5;j++)ids.push(start,start+j+1,start+j,start+6,start+6+j,start+7+j);
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.93});mesh(geometry(p,c,ids),m);
}
const basinTrees=[[],[],[],[]],basinRand=rng(506634);
function basinCard(index,x,s,y,h,w,color){basinTrees[index%4].push([x,s,y,h,w,color,basinRand()<.5]);}
for(let i=0;i<30500;i++){
 const s=6049+basinRand()*374,sign=i%2?-1:1;
 const d=sign*(6.36+basinRand()**1.35*177.),x=roadX(s)+d,y=terrainH(x,s);
 if(basinRand()>zone(s,6050,6115,6384,6423)||d>0&&d<10.+16.5*zone(s,6156,6192,6310,6350))continue;
 const wall=seiryuFront(s),water=zone(s,6133,6174,6358,6407);
 if(d<0&&water>.26&&x>wall-13.8&&x<poolEdge(s)+1.8)continue;
 if(d<0&&water>.28&&d> -18.9&&s>6170&&s<6368)continue;
 const slope=Math.hypot(terrainH(x+1.,s)-y,terrainH(x,s+1.)-y);
 if(slope>1.69||y<poolDatum+.19||s<6160.&&y>55.+4.8*fractal(x*.065,s*.072))continue;
 const patch=fractal(x*.046+14,s*.045),age=basinRand(),edge=clamp((Math.abs(d)-5.)/16.,.27,1.);
 const h=(2.3+9.3*age**1.13)*edge;
 const tone=patch>.65?(i%4===0?0xa48239:0x938340):patch>.55?(i%8===1?0xa96d31:0x667e39):patch>.41?0x4e6d3b:0x31563e;
 basinCard(i,x,s,y-.24,h,h*(.39+.24*basinRand()),tone);
}
// Maple groups break up the crown of the quarry and overhang two seams.
for(let i=0;i<720;i++){
 const s=6073+basinRand()*312,side=i%3?1:-1,d=side*(8.3+basinRand()**1.24*32.),x=roadX(s)+d,y=terrainH(x,s);
 if(side<0&&s>6156&&s<6362||side>0&&d<12.5+17.0*zone(s,6156,6192,6310,6350)||y<3.)continue;
 const old=.65+basinRand()**1.35*1.33;placeMaple(x,y-.22,s,old,i,basinRand()*TAU,i%11===0?6:i%3===1?3:4);
}
for(let i=0;i<920;i++){
 const s=6173+basinRand()*147,drift=fractal(s*.114,12.),
   x=seiryuFront(s)-8.0-basinRand()*8.5,y=terrainH(x,s);
 if(y<quarryCrest(s)-2.2||drift<.31)continue;
 const h=2.7+6.2*basinRand()**1.4;
 basinCard(i,x,s,y-.46,h,h*(.46+.21*basinRand()),drift>.58?0x9b7d3a:0x476a38);
}
for(let k=0;k<4;k++)northCardMesh(basinTrees[k],k);
// Foliage in wet fault lines: ivy tapers in long, irregular fine trails while
// warm ferns sit in horizontal pockets. All leaf quads share a single draw.
{
 const verts=[],colors=[],ix=[],r=rng(138755);
 for(let i=0;i<1470;i++){
  const s=6173+r()*145.,h=4.+r()*Math.max(1.,quarryCrest(s)-4.);
  const patch=fractal(s*.073+5.,h*.094);
  if(patch<.53||Math.sin(s*.139+.28*h)<-.20&&patch<.61)continue;
  const run=4+Math.floor(11*r()),fall=1.2+3.6*r(),west=seiryuFront(s)+3.0+.057*h+.69*Math.cos(s*.14+h*.21);
  for(let j=0;j<run;j++){
   const u=j/run,ss=s+u*.78*Math.sin(s*2.11)+.33*(r()-.5),y=h-fall*u,xx=west+.35*Math.sin(s*.36+u*2.73);
   const w=(.09+.20*r())*(1.-.47*u),v=.78+.35*r(),k=verts.length/3;
   verts.push(xx,y+w*.82,-ss,xx+.20*w,y,-ss-w,xx,y-w*1.12,-ss,xx+.25*w,y,-ss+w);
   for(let k=0;k<4;k++)colors.push(.090*v,.15*v,.039*v);ix.push(k,k+1,k+2,k,k+2,k+3);
  }
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95});mesh(geometry(verts,colors,ix),m);
}
const quayS=6337.,quayX=poolEdge(quayS)-2.0;
{
 const oak=mat('#79624c',{map:tex.timber}),pale=mat('#b09a77',{map:tex.timber}),wet=mat('#534d3e',{map:tex.timber}),iron=mat('#70685b',{metalness:.42});
 const pier=group(layer,quayX,poolDatum,-quayS,-.19);
 for(let i=0;i<24;i++){
  const z=(i-11.5)*.36,shade=i%6===2?oak:pale;
  box(pier,shade,0,.83+.013*Math.sin(i*3.),z,2.16+.08*Math.cos(i*2.6),.145,.347);
 }
 for(const x of [-.86,.86])for(const z of [-3.9,0.,3.9]){
  rod(pier,wet,[x,-1.68,z],[x,1.18,z],.134,.117);
  box(pier,iron,x,.96,z,.25,.078,.25);
 }
 for(const x of [-.78,.78])box(pier,oak,x,.64,0,.18,.24,8.91);
 const boat=group(pier,-2.68,.09,.55,.082),strake=mat('#715b49',{map:tex.timber}),inside=mat('#8f795a',{map:tex.timber});
 // Shallow flat-bottomed freight punt with a raked stem, seven individual
 // strakes, thwarts and two tied-down quarry stones.
 const seg=18;
 function hull(u,side,h){
  const waist=Math.pow(Math.max(.0,Math.sin(Math.PI*u)),.55);
  return [side*(.14+(.71+.43*h)*waist),-.35+.71*h+.67*(1.-waist)**1.9,(u-.5)*(8.6+.82*h)];
 }
 for(const side of [-1,1])for(let course=0;course<5;course++){
  const p=[],idx=[],uv=[];
  for(let j=0;j<=seg;j++){
   const u=j/seg;
   for(const h of [course/5,(course+.94)/5]){p.push(...hull(u,side,h));uv.push(u*4.,h*3.);}
   if(j){let a=2*j;idx.push(a-2,a-1,a+1,a-2,a+1,a);}
  }
  const ob=mesh(geometry(p,null,idx,uv),course%3===0?wet:strake,boat);ob.material.side=T.DoubleSide;
 }
 for(let j=1;j<15;j++){
  const u=j/16;box(boat,oak,0,-.17,(u-.5)*8.15,1.56*Math.sin(u*Math.PI)**.56,.14,.49);
 }
 for(const z of [-2.09,1.85])box(boat,inside,0,.18,z,1.60,.12,.42);
 const block=mat('#7a7c78',{map:tex.iwami_granite});
 for(let i=0;i<5;i++){const k=box(boat,block,(i%2-.5)*.56,.08+Math.floor(i/4)*.32,(Math.floor(i/2)-1)*.61,.51,.39,.65);k.rotation.y=.11*Math.cos(i);}
 rod(boat,pale,[-.7,.42,-2.8],[1.08,.68,2.4],.053,.046);
 const hemp=mat('#a18458');
 for(const z of [-3.1,3.1]){
  rod(pier,hemp,[-2.6,.55,z],[-1.5,.57,z+.64],.028,.028);rod(pier,hemp,[-1.5,.57,z+.64],[-.86,1.01,z+.8],.028,.028);
 }
 // Stones allow a transition between the low timber wharf and the inland road.
 const rx=roadX(quayS)-3.12,run=rx-quayX;
 for(let j=0;j<17;j++){
  const u=j/16,x=quayX+1.10+(run-.75)*u,y=mix(poolDatum+.87,roadY(quayS)-.10,u);
  for(let k=0;k<3;k++)box(layer,block,x+.045*Math.sin(k+j),y-.25,-quayS+(k-1)*.63,(run-.65)/16+.07,.51,.66);
 }
}
function updateSeiryu(t,s,strength){
 if(strength<=0.)return;
 skyMat.uniforms.northBlue.value=Math.max(skyMat.uniforms.northBlue.value,.77*strength);
 skyLight.color.lerp(new T.Color(0xc6d6df),strength);skyLight.intensity+=.18*strength;
 sun.color.lerp(new T.Color(0xffe3b4),strength);sun.intensity+=.32*strength;
 scene.fog.color.lerp(new T.Color(0xb8bba7),strength);scene.fog.density=mix(scene.fog.density,.0030,strength);
}



// Exposed irregular blocks are embedded into the same continuous wooded
// hillside as the columns. Their texture follows the original scanned rocks.
{
 const r=rng(837110),branches=[[],[],[],[]];
 const scar=mat('#99958c',{map:tex.scan_rock_face_02_albedo,normalMap:tex.scan_rock_face_02_n,normalScale:new T.Vector2(1.35,1.35),roughness:.93});
 const moss=mat('#878b70',{map:tex.scan_rock_moss_set_01_albedo,normalMap:tex.scan_rock_moss_set_01_n,roughness:.98});
 for(let j=0;j<670;j++){
  const s=6157+r()*177,lip=seiryuFront(s),vel=fractal(.096*s,5.83),off=2.7+r()**1.35*12.6,x=lip-off;
  const y=terrainH(x,s),top=crownHeight(s);
  if(y<top*.61||r()>.32+.78*vel||Math.hypot(terrainH(x+1.,s)-y,terrainH(x,s+1.)-y)>1.05)continue;
  const h=(1.1+r()**1.48*3.75)*(.68+.62*vel);
  const kind=j%3===0?'rock_moss_set_01':'rock_face_02',forms=scanLibrary[kind];
  const ob=scannedForm(forms[j%forms.length],x+.14*h,y-.85*h,s,h*(.97+.74*r()),h,h*(1.13+1.22*r()),r()*TAU);
  ob.material=j%3===0?moss:scar;ob.rotation.z=(r()-.5)*.38;
  if(vel>.49&&r()<.51){
   const alt=1.5+4.7*r()**1.5;
   branches[j%4].push([x,s,y-.20,alt,alt*(.46+.21*r()),vel>.61?0x7e803d:0x496738,r()<.5]);
  }
 }
 for(let k=0;k<4;k++)northCardMesh(branches[k],k);
}
// The track changes from gravel to leaf-strewn packed earth at the foot of
// the pass. Light picks out wet stones, longitudinal ruts and the uneven verge.
roadMat.fragmentShader=roadMat.fragmentShader.replace('}c*=1.-frost*.33',`}
 float quarryWay=smoothstep(6055.,6144.,station)*(1.-smoothstep(6386.,6424.,station));
 if(quarryWay>.0001){
 vec2 q=vec2(wp.x,station-6200.);float n=fb(q*.19),g=fb(q*.82+vec2(n,0.));
 vec3 stones=texture2D(glacialStones,q*.32+.12*n).rgb,ng=texture2D(glacialNormal,q*.32+.12*n).rgb*2.-1.;
 vec3 clay=mix(vec3(.118,.086,.055),vec3(.218,.194,.141),g)*(.73+.40*n);
 float ruts=1.-smoothstep(.053,.17,abs(abs(pathLane+.032*sin(station*.26))-.44));
 float verge=smoothstep(.56,.99,abs(pathLane)+.15*(n-.5));float fleck=fb(q*4.);
 vec3 track=mix(clay,(stones*vec3(.61,.63,.59)+vec3(.030,.029,.023))*clamp(.79+.55*ng.x-.48*ng.y,.41,1.30),.25+.28*n);
 track*=1.-.17*ruts*(.35+.65*g);track*=.67+.42*fb(q*vec2(.19,.089))+.10*fleck;
 track=mix(track,vec3(.147,.100,.038)*(.69+.59*fleck),verge*(.16+.52*smoothstep(.51,.67,g)));
 track*=1.-.51*exp(-wt*wt/.39-wl*wl/1.68);
 if(quarryWay>.98&&abs(pathLane)+.081*(n-.49)>.993)discard;
 c=mix(c,track,quarryWay);
 }c*=1.-frost*.33`);
// Reed patches, ferns and a gravel lip soften the shoreline. Keep clear gaps
// so a rider moving sideways sees the reflection between foreground stems.
{
 const p=[],c=[],ix=[],rr=rng(462091);
 for(let i=0;i<4100;i++){
  const s=6144+rr()*242,cluster=fractal(s*.090,5.84);
  if(cluster<.45 || Math.abs(s-quayS)<5.5)continue;
  const x=poolEdge(s)+.1+(rr()-.47)*4.7,y=terrainH(x,s);
  if(y>poolDatum+1.9||y<poolDatum-1.8)continue;
  const green=rr(),h=(.25+1.18*rr()**1.7)*(.60+.84*cluster);
  for(let j=0;j<4;j++){
   const xo=x+.26*(rr()-.5),so=s+.25*(rr()-.5),dx=(rr()-.42)*.46,dz=(rr()-.5)*.57,height=h*(.64+.45*rr()),w=.029+.027*rr(),a=p.length/3;
   p.push(xo-w,y-.07,-so,xo+w,y-.07,-so,xo+dx*.37+w*.45,y+.64*height,-so+dz*.48,xo+dx*.37-w*.45,y+.64*height,-so+dz*.48,xo+dx,y+height,-so+dz);
   ix.push(a,a+1,a+2,a,a+2,a+3,a+3,a+2,a+4);
   for(const v of [.63,.66,.90,.94,1.08])c.push((.10+.13*green)*v,(.113+.07*green)*v,(.043+.044*green)*v);
  }
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1.});mesh(geometry(p,c,ix),mat);
}



// A hand-worked timber derrick at the old landing. The splayed feet, pinned
// diagonal, sheave and two turns of rope explain the scale of the quarried stone.
{
 const foot=group(layer,quayX,poolDatum,-quayS,-.19);
 const beam=mat('#82684c',{map:tex.timber,roughness:.86}),grain=mat('#ad926c',{map:tex.timber}),
 iron=mat('#535955',{roughness:.72,metalness:.37}),hemp=mat('#a89673',{map:tex.timber});
 rod(foot,beam,[.65,.83,-3.03],[.27,5.05,-2.21],.176,.126);
 rod(foot,beam,[-.75,.83,-1.61],[.27,5.05,-2.21],.155,.120);
 rod(foot,grain,[.53,1.67,-2.74],[-2.48,4.48,-1.15],.132,.106);
 rod(foot,hemp,[.28,4.94,-2.22],[-2.48,4.51,-1.15],.034,.034);
 rod(foot,iron,[.66,1.72,-2.93],[.20,1.72,-2.57],.09,.09);
 oval(foot,iron,-2.48,4.40,-1.15,.18,.16,.078);
 rod(foot,hemp,[-2.48,4.35,-1.15],[-2.48,1.59,-1.15],.027,.027);
 rod(foot,iron,[-2.48,1.59,-1.15],[-2.37,1.42,-1.15],.035,.035);
 for(let j=0;j<5;j++){
  const gl=new T.TorusGeometry(.46-j*.045,.027,5,30);const loop=mesh(gl,hemp,foot);
  loop.position.set(.06,.94+j*.023,2.38);loop.rotation.x=Math.PI/2;
 }
}



// The gravel lip is interlaced with a low meadow. Fern pinnae, wind-fallen
// leaves, splintered stone and seed heads move past the lens on different planes.
{
 const verts=[],cols=[],ix=[],r=rng(602775);
 function leaf(x,y,s,ang,len,w,rise,arch,tone){
  const vx=Math.cos(ang),vz=Math.sin(ang),k=verts.length/3,
  mx=x+.47*len*vx,ms=s+.47*len*vz;
  verts.push(x,y,-s,mx+w*vz,y+.46*rise+arch,-ms+w*vx,mx-w*vz,y+.46*rise+arch,-ms-w*vx,x+vx*len,y+rise,-s-vz*len);
  for(const q of [.69,.92,.77,1.08])cols.push(tone[0]*q,tone[1]*q,tone[2]*q);
  ix.push(k,k+1,k+2,k+1,k+3,k+2);
 }
 for(let i=0;i<16200;i++){
  const s=6063+r()*338,side=i%2?-1:1,w=halfWidth(s)+.13+17.*r()**2.25,x=roadX(s)+side*w;
  const y=terrainH(x,s),wetBank=y<poolDatum+.85,patch=fractal(x*.185,s*.108),cover=fractal(x*.087+12,s*.082);
  if(y<poolDatum-.02||wetBank&&r()<.56||Math.abs(s-quayS)<6.4&&side<0||r()>.14+1.1*patch||r()>zone(s,6063,6130,6378,6401))continue;
  const h=(.085+.58*r()**1.7)*(.49+.84*cover),gold=cover>.56?1.:.47;
  const tone=[.067+.083*gold+.043*r(),.088+.068*r(),.033+.025*r()];
  if(i%9===0&&patch>.47&&w>4.6){
   for(let j=0;j<5;j++){
    const a=r()*TAU,radius=h*(.64+.78*r());
    for(let k=1;k<=6;k++){
     const f=k/7,span=radius*.30*Math.sin(f*Math.PI)**.73;
     for(const sign of [-1,1])leaf(x+radius*f*Math.cos(a),y+.016+h*Math.sin(f*2.07),s+radius*f*Math.sin(a),a+sign*.96,span,.019+.024*(1.-f),-.035,.034,tone);
    }
   }
  }else{
   for(let j=0;j<4;j++)leaf(x+.12*(r()-.5),y-.025,s+.11*(r()-.5),r()*TAU,h*(.30+.85*r()),.016+.023*r(),h*(.53+.53*r()),h*.15,tone);
  }
 }
 // A few scattered leaves creep across the shoulder; gravel remains visible
 // along the two travel lines and under the motorcycle wheels.
 for(let i=0;i<12800;i++){
  const s=6068+r()*322,side=i%2?1:-1,w=halfWidth(s)*(.63+.65*r()),x=roadX(s)+side*w,
    n=fractal(x*.32,s*.24);
  if(r()>.10+.67*smooth(.35,.74,n)||r()>zone(s,6068,6128,6371,6390))continue;
  const y=w<halfWidth(s)?roadY(s)+.052:terrainH(x,s)+.044,glow=.45+.66*r();
  leaf(x,y,s,r()*TAU,.065+.11*r(),.023+.028*r(),.009+.022*r(),.008,[.29*glow,.142*glow,.043*glow]);
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});mesh(geometry(verts,cols,ix),m);
}
// Fallen blocks trail into the water and split the reflection at the toes of
// two talus fans. Wet, submerged faces and the dry tops share the same mesh.
{
 const rand=rng(775129),wet=mat('#858577',{map:tex.scan_rock_face_02_albedo,normalMap:tex.scan_rock_face_02_n,roughness:.83});
 for(let i=0;i<172;i++){
  const center=i%2?6219.:6295.,s=center+(rand()-.5)*31.,d=3.5+rand()**1.93*13.,
    x=seiryuFront(s)+d,f=1.-smooth(3.,17.,d),dome=1.-smooth(2.,18.,Math.abs(s-center));
  if(rand()>.18+.82*dome||rand()>.28+.79*f)continue;
  const size=.31+rand()**2.1*2.08,forms=scanLibrary.rock_face_02;
  const o=scannedForm(forms[i%forms.length],x,poolDatum-.18-size*(.33+.45*(1.-f))+.31*dome*f,s,size*1.62,size*.81,size*1.36,rand()*TAU);
  o.material=wet;o.rotation.z=(rand()-.5)*.28;
 }
}

