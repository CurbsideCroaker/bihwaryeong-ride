// The axis of the road is rotated through a real survey of Daisen. East and
// north offsets below are relative to Kengamine. Sampling the same elevation
// for the cliff, trees and alpine fan prevents vegetation floating over gullies.
function daisenUV(x,s){
 const along=(s-5903)*.745,scale=.193;
 return [(2710+(-.659*x-.752*along)/scale)/6000.,(2640+(.752*x-.659*along)/scale)/5200.];
}
function fanWeight(s){return zone(s,5738,5829,6000,6086);}
function fanCenter(s){return 32.3+7.4*Math.sin((s-5775)*.030)+4.6*Math.sin((s-5817)*.095);}
function fanRill(s,k){
 const spread=zone(s,5781,5850,5973,6046);
 return fanCenter(s)+(k-1)*(5.1+6.8*spread)+3.8*Math.sin(s*.056+k*1.58)+1.9*Math.sin(s*.133+.7*k);
}
function alluvialWidth(s,k){
 const reach=.67+.61*Math.sin(s*.059+1.1*k)+.31*Math.sin(s*.159+.82*k);
 const island=zone(s,5848+k*9,5861+k*9,5868+k*9,5880+k*9)+.88*zone(s,5922-k*6,5938-k*6,5946-k*6,5960-k*6);
 return (k===1?2.14:1.26)*Math.max(.28,.58+.57*reach+.76*island);
}
function fanLevel(w,s){
 return roadY(s)-3.07+.053*(w-20.)+.67*Math.sin((s-5790)*.033);
}
function northSurveyY(x,s){
 const [u,v]=daisenUV(x,s);
 return 5.7+(daisenAlt(u,v)-920.)*.153;
}
function daisenLand(x,s,old){
 const transition=zone(s,5670,5778,6114,6234);if(!transition)return old;
 const d=x-roadX(s),w=-d,k=Math.abs(d),shelf=roadY(s)-.156,r=fractal(x*.092,s*.091);
 const high=northSurveyY(x,s);
 const valley=fanWeight(s),openness=valley*(d<0?1.:.18);
 let bank=shelf+smooth(4.0,15.9,k)*(2.7+5.9*r+2.65*Math.sin(.063*s+.084*x));
 if(d<0&&valley>.0001){
  let channel=0.;
  for(let i=0;i<3;i++){
   const width=alluvialWidth(s,i);
   channel=Math.max(channel,1.-smooth(.38*width,1.51*width,Math.abs(w-fanRill(s,i))));
  }
  const fan=fanLevel(w,s)+.42+.71*(r-.48)-1.25*channel;
  bank=mix(bank,fan,valley*smooth(4.0,11.7,w));
 }
 // The engineered bench is narrow on the wooded approach and opens up over
 // a broad gravel flat. Beyond its opposite bank, keep the surveyed skyline.
 const width=mix(49.,87.,openness);
 let terrain=mix(bank,high,smooth(width*.34,width+41.,k));
 return mix(old,terrain,transition);
}
const daisenTextures=[tex.daisen_ortho,tex.daisen_light,tex.daisen_relief,tex.daisen_folds,tex.daisen_fracture];
for(const t of daisenTextures){t.flipY=false;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;}
tex.daisen_fracture.colorSpace=tex.daisen_folds.colorSpace=tex.daisen_light.colorSpace=tex.daisen_relief.colorSpace=T.NoColorSpace;
const northUniforms={scarMap:{value:tex.daisen_fracture},mountPhoto:{value:tex.daisen_ortho},mountLight:{value:tex.daisen_light},stoneFold:{value:tex.daisen_folds},dacite:{value:tex.iwami_granite},daciteN:{value:tex.iwami_granite_n},streamBed:{value:tex.daisen_gravel},cobbleNormals:{value:tex.daisen_gravel_n},peakClock:{value:0}};
const northShader=`
uniform sampler2D scarMap,mountPhoto,mountLight,stoneFold,dacite,daciteN,streamBed,cobbleNormals;
uniform float peakClock;
vec2 northUV(float x,float st){float a=(st-5903.)*.745;return vec2((2710.+(-.659*x-.752*a)/.193)/6000.,(2640.+(.752*x-.659*a)/.193)/5200.);}
vec3 dioriteFan(vec3 p,vec3 n,float side){
 float s=mod(-p.z,7368.);vec2 coord=northUV(p.x,s);vec2 q=vec2(p.x,s-5840.);
 vec3 sRGB=texture2D(mountPhoto,coord).rgb,lightField=texture2D(mountLight,coord).rgb;
 vec3 normal=normalize(n);if(normal.y<0.)normal=-normal;
 float coarse=fb(q*.19+vec2(p.y*.028,0.)),fine=fb(q*.96);
 vec2 rockFace=abs(normal.x)>.51?vec2(q.y+.16*q.x,p.y):q+.10*p.y;
 vec2 planes=vec2(.88*rockFace.x+.32*rockFace.y,-.31*rockFace.x+.88*rockFace.y)*.113;
 vec3 mica=texture2D(dacite,planes).rgb;
 vec3 cut=texture2D(daciteN,planes).rgb*2.-1.;
 vec3 photo=pow(max(sRGB,vec3(.0001)),vec3(.4545));
 float tanRock=smoothstep(.038,.245,sRGB.r*.35+sRGB.g*.57+sRGB.b*.08);
 float green=smoothstep(.008,.083,photo.g-.69*photo.b-.26*photo.r);
 float steep=1.-normal.y;
 vec3 basalt=mix(vec3(.073,.083,.091),vec3(.408,.397,.369),tanRock);
 basalt*=.76+.38*coarse+.36*dot(mica,vec3(.28,.51,.21));
 basalt*=clamp(.94+.58*cut.x-.41*cut.y,.55,1.29);
 vec3 woody=mix(vec3(.050,.074,.052),vec3(.229,.208,.121),.22+.71*coarse)*(.45+.89*photo.g);
 vec3 mountain=mix(basalt,woody,green*(1.-.82*smoothstep(.23,.56,steep)));
 vec3 mapped=pow(max(sRGB,vec3(.00003)),vec3(.86))*vec3(.83,.88,.88)+vec3(.014,.023,.029);
  mountain=mix(mountain,mapped,.72);
  float fissure=dot(mica,vec3(.26,.52,.22));
  mountain*=.73+.42*coarse+.36*smoothstep(.013,.33,fissure);
 float shade=clamp(.57+.64*max(0.,dot(normal,normalize(vec3(.93,.57,-.22)))),.44,1.19);
 mountain*=shade*(.65+.35*lightField.r)*(.66+.34*lightField.g);
 vec3 folds=texture2D(stoneFold,coord).rgb;
  vec3 slate=mix(vec3(.068,.080,.095),vec3(.44,.455,.438),smoothstep(.18,.85,folds.r));
  slate*=.62+.85*folds.r+.30*fissure+.17*fine;
  slate*=mix(vec3(.68,.75,.88),vec3(1.16,1.08,.96),lightField.r);
  mountain=mix(mountain,slate,.89*folds.g*smoothstep(44.,88.,p.y));
  float hold=lightField.b+.092*(coarse-.50)+.068*(fine-.50);
 float ribs=fb(vec2(q.y*.051+q.x*.129,p.y*.226)+3.3*coarse);
 hold-=.13*smoothstep(.20,.66,steep)*smoothstep(.41,.72,ribs)+.14*(1.-smoothstep(.25,.63,folds.r));
 float snow=smoothstep(.31,.54,hold)*smoothstep(55.,92.,p.y)*(1.-.61*smoothstep(.43,.78,steep));
 vec3 frost=mix(vec3(.339,.425,.531),vec3(.892,.846,.733),.18+.73*lightField.r);
 vec3 scar=vec3(.097,.106,.119)*(.63+.74*ribs+1.09*fissure)*mix(vec3(.66,.78,.91),vec3(1.24,1.13,.96),lightField.r);
 mountain=mix(mountain,scar,.43*folds.g*smoothstep(.21,.62,steep));
 mountain=mix(mountain,frost*(.79+.21*shade)*(.94+.10*fine),.94*snow);
 vec3 ledge=texture2D(scarMap,coord).rgb;
 float facets=fb(rockFace*vec2(.34,.16)+vec2(1.9*coarse,.63*coarse));
 float breakline=fb(vec2(q.x*.084+q.y*.17,p.y*.264)+1.64*coarse);
 float stony=smoothstep(55.,94.,p.y)*smoothstep(41.,99.,abs(side));
 vec3 bedrock=mix(vec3(.029,.035,.045),vec3(.342,.329,.298),smoothstep(.12,.78,ledge.r));
 bedrock*=(.62+.68*ledge.g+.39*facets)*(.70+.39*breakline)*(.75+.27*lightField.r);
 float pocket=ledge.b+.33*(ledge.g-.45)+.19*(facets-.52)+.13*(breakline-.5);
 float snowCover=smoothstep(.43,.61,pocket+.13*snow);
 vec3 ice=mix(vec3(.248,.300,.377),vec3(.83,.83,.785),.19+.68*ledge.r+.13*lightField.r);
 ice*=.82+.19*facets+.13*ledge.g;
 mountain=mix(mountain,mix(bedrock,ice,snowCover),.90*stony);

 float mist=1.-exp(-.0000017*dot(p-cameraPosition,p-cameraPosition));
 mountain=mix(mountain,vec3(.289,.353,.393),.82*mist);
 float broad=smoothstep(5738.,5829.,s)*(1.-smoothstep(6000.,6086.,s));
 float west=-side,fan=broad*(1.-smoothstep(58.,92.,west))*smoothstep(-3.,12.,west);
 float apron=(1.-smoothstep(26.,74.,abs(side)));
 vec2 bedUV=q*.173+vec2(.104,.065)*coarse;
 vec3 silt=texture2D(streamBed,bedUV).rgb;
 vec3 stoneN=texture2D(cobbleNormals,bedUV).rgb*2.-1.;
 float relief=clamp(.87+.91*stoneN.x-.55*stoneN.y,.31,1.49);
 float gravel=dot(mica,vec3(.24,.58,.18)),bar=fb(q*vec2(.104,.049)+.15*coarse);
 vec3 cobble=mix(vec3(.181,.164,.141),vec3(.425,.408,.355),.16+.80*bar)*(.56+.91*silt.g+.62*gravel);
 float pale=.48+.45*fb(q*.72);cobble=(.53*cobble+.68*silt*vec3(1.04,1.10,1.13)+vec3(.047,.053,.050)*pale)*relief;
 float swale=abs(sin(q.x*.25-.11*q.y+4.2*bar));
 cobble*=1.-.19*(1.-smoothstep(.06,.36,swale))*(.31+.69*coarse);
 vec3 leaf=mix(vec3(.072,.074,.047),vec3(.263,.201,.108),bar)*(.55+.54*fine+.66*silt.g);
 vec3 near=mix(leaf,cobble,fan);near*=.78+.30*max(0.,dot(normal,normalize(vec3(.83,.64,-.25))));
 float distant=1.-smoothstep(40.,114.,distance(p,cameraPosition));
 fan*=1.-smoothstep(.085,.32,steep);apron*=1.-.87*smoothstep(.12,.42,steep);
 return mix(mountain,near,clamp(max(fan,apron)*(.72+.28*distant),0.,1.));
}`;
const fanDefaults={side:T.DoubleSide,uniforms:northUniforms,
 vertexShader:rockVert.replace('void main()', 'attribute float verge;varying float sideOfRoad;void main()').replace('face=','sideOfRoad=verge;face='),
 fragmentShader:'varying vec3 point,face;varying float sideOfRoad;'+shaderNoise+northShader+'void main(){gl_FragColor=vec4(dioriteFan(point,face,sideOfRoad),1.);}'};
const northScree=new T.ShaderMaterial(fanDefaults);continuationMaterials.add(northScree);
Object.assign(floorMat.uniforms,northUniforms);
floorMat.fragmentShader=floorMat.fragmentShader.replace('void main(){gl_FragColor=vec4(valleyFloor(point,face,sideOfRoad),1.);}',northShader+`
 void main(){float st=mod(-point.z,7368.);
 vec3 old=valleyFloor(point,face,sideOfRoad);
 if(st>5670.)old=mix(old,dioriteFan(point,face,sideOfRoad),smoothstep(5670.,5778.,st));
 gl_FragColor=vec4(old,1.);}`);
{
 const sides=[];
 for(let d=-535;d< -325;d+=3.3)sides.push(d);
 for(let d=-325;d<110;d+=1.02)sides.push(d);
 for(let d=110;d<280;d+=2.5)sides.push(d);
 for(let d=280;d<=410;d+=5.)sides.push(d);
 const p=[],ix=[],verge=[];
 for(let j=0;j<=420;j++){const s=5784+j;
  for(let i=0;i<sides.length;i++){
   const d=sides[i],x=roadX(s)+d;p.push(x,terrainH(x,s),-s);verge.push(d);
   if(i&&j){const k=p.length/3-1,b=sides.length;ix.push(k-b-1,k-b,k,k-b-1,k,k-1);}
  }
 }
 const g=geometry(p,null,ix);g.setAttribute('verge',new T.Float32BufferAttribute(verge,1));mesh(g,northScree);
}
Object.assign(roadMat.uniforms,{glacialStones:{value:tex.daisen_gravel},glacialNormal:{value:tex.daisen_gravel_n}});
roadMat.fragmentShader='uniform sampler2D glacialStones,glacialNormal;'+roadMat.fragmentShader;
roadMat.fragmentShader=roadMat.fragmentShader.replace('}c*=1.-frost*.33',`}float alpineWay=smoothstep(5690.,5782.,station)*(1.-smoothstep(6125.,6196.,station));
 if(alpineWay>.0001){
  vec2 q=vec2(wp.x,station-5840.);
  float flake=texture2D(slipGravel,q*.39).g,lichen=texture2D(humus,q*.68).g,bed=fb(q*.23);
  float track=1.-smoothstep(.042,.17,abs(abs(pathLane+.039*sin(station*.23))-.42));
  float scrape=smoothstep(5767.,5833.,station)*(1.-smoothstep(6001.,6094.,station));
  vec3 clay=mix(vec3(.157,.127,.089),vec3(.282,.244,.175),bed);
  vec3 stone=mix(vec3(.200,.188,.160),vec3(.373,.355,.307),bed);
  vec3 surface=mix(clay,stone,scrape)*(.56+.95*flake+.61*lichen+.13*nn(q*34.));
  vec2 rockyUV=q*.23+.074*bed;
  vec3 actual=texture2D(glacialStones,rockyUV).rgb,nrm=texture2D(glacialNormal,rockyUV).rgb*2.-1.;
  float dapple=.63+.37*smoothstep(.27,.64,fb(q*vec2(.23,.103)+.27*bed));
  surface=mix(surface*dapple,(vec3(.086,.083,.071)+actual*vec3(1.41,1.44,1.46))*clamp(.88+.85*nrm.x-.61*nrm.y,.45,1.45),.29+.47*scrape);
  float edge=abs(pathLane)+.32*(fb(q*.55)-.53)+.05*sin(station*.44);
  surface*=1.-.16*track*(.43+.57*fb(q*.71));
  surface=mix(surface,vec3(.151,.143,.108)*(.72+.65*flake+.43*lichen),smoothstep(.77,1.,edge)*(.82-.33*scrape));
  surface*=1.-.54*exp(-wt*wt/.32-wl*wl/1.73);
  if(alpineWay>.98&&edge>.99)discard;c=mix(c,surface,alpineWay);
 }c*=1.-frost*.33`);
// Individual branches in the riverbed divide around bars with the same traces
// cut in the terrain. Mesh water is clipped by the actual gravel, not a mask.
const alpineWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:northUniforms.peakClock,bed:{value:tex.daisen_gravel}},vertexShader:rockVert,
 fragmentShader:'varying vec3 point,face;uniform sampler2D bed;uniform float clock;'+shaderNoise+`
 void main(){vec2 q=vec2(point.x,mod(-point.z,7368.)-5800.);float b=fb(q*.54);
 float w=.52*sin(.80*q.x+3.75*q.y+3.1*b+clock*2.7)+.48*sin(q.x*3.49+q.y*1.88+4.1*b+clock*3.2);
 float grazing=pow(1.-abs(normalize(cameraPosition-point).y),2.8);
 vec3 rock=texture2D(bed,q*.43+vec2(.019*w,.011*w)).rgb;
 float rill=fb(q*.51+vec2(.003*clock,.067*clock));
 vec3 c=mix(rock*vec3(.48,.47,.42)+vec3(.048,.065,.060),vec3(.191,.240,.247),grazing*(.29+.47*rill));
 c+=vec3(.28,.28,.23)*pow(max(0.,w),6.)*smoothstep(.26,.73,b);
 gl_FragColor=vec4(c,1.);}`});
continuationMaterials.add(alpineWater);
for(let k=0;k<3;k++){
 const p=[],ix=[];
 for(let j=0;j<=377;j++){
  const s=5784.+j*.62,w=fanRill(s,k),span=alluvialWidth(s,k)*smooth(5784,5830,s)*(1.-smooth(5984,6018,s));
  for(const sign of [-1,1]){const d=w+sign*span;p.push(roadX(s)-d,fanLevel(d,s)-.03,-s);}
  if(j){let i=j*2;ix.push(i-2,i-1,i+1,i-2,i+1,i);}
 }
 mesh(geometry(p,null,ix),alpineWater);
}
const northRand=rng(4865111);
function northCardMesh(cards,index){
 const pos=[],hue=[],uv=[],offset=[],ids=[];
 for(const [x,s,y,h,w,color,mirror] of cards){
  const i=pos.length/3,col=new T.Color(color);
  for(const [sign,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
   pos.push(x,y+v*h,-s);hue.push(col.r,col.g,col.b);uv.push(mirror?(1-sign)/2:(1+sign)/2,v);offset.push(sign*w);
  }ids.push(i,i+1,i+3,i,i+3,i+2);
 }
 const g=geometry(pos,null,ids,uv);g.setAttribute('hue',new T.Float32BufferAttribute(hue,3));g.setAttribute('widthOffset',new T.Float32BufferAttribute(offset,1));
 g.computeBoundingSphere();g.boundingSphere.radius+=11.;mesh(g,hillsideCards[index]);
}
const northTrees=[[],[],[],[]];
function northTree(i,x,s,y,h,w,color){
 northTrees[i%4].push([x,s,y,h,w,color,northRand()<.5]);
}
// The upper-facing and down-valley bank are densely wooded. The gravel sheet
// itself has bare interlacing bars and willow islands, with open sightlines.
for(let i=0;i<35900;i++){
 const s=5677+northRand()*485,side=i%2?1:-1,d=side*(7.15+northRand()**1.30*229.),x=roadX(s)+d;
 const f=fanWeight(s),w=-d,r=northRand(),m=fractal(x*.057,s*.062);
 if(r>smooth(5682,5746,s)||d>0&&d<12.4)continue;
 const y=terrainH(x,s),original=northSurveyY(x,s);
 const steep=Math.hypot(terrainH(x+1.1,s)-y,terrainH(x,s+1.1)-y)/1.1;
 if(steep>1.18||y>91.+8.5*m)continue;
 const bar=f*smooth(3.,14.,w)*(1.-smooth(53.,83.,w));
 if(bar>.08&&northRand()<bar*(m>.68?.70:.995))continue;
 if(d<0&&d> -32&&s>6000&&s<6039)continue;
 if(d<0&&d> -105&&s>6008&&s<6056&&m<.66)continue;
 const warm=fractal(x*.038+11,s*.041);
 let height=(2.8+9.2*northRand()**1.47)*(1.-.65*bar);
 if(w>61.){
  const alpineShrub=smooth(54.,91.,y)*smooth(56.,111.,w);
  if(northRand()<alpineShrub*.74)continue;
  height*=1.-.82*alpineShrub;
 }
 if(d<0&&w<19.)height*=1.-.72*f;
 const crown=mix(.34,.62,northRand());
 const col=warm>.62?0xbbaa61:warm>.51?(i%4===0?0xa57542:0x8e914c):warm>.36?0x697b4f:0x425d47;
 northTree(i,x,s,y-.31,height,height*crown,col);
}
for(let i=0;i<940;i++){
 const s=5689+northRand()*396.,side=i%2?-1:1,w=8.3+northRand()**1.32*26.,x=roadX(s)+side*w,y=terrainH(x,s),f=fanWeight(s);
 if(s<5739&&northRand()>smooth(5689,5739,s)||side<0&&f>.18&&w<86.||side>0&&w<13.7||s>6000&&s<6073&&side<0)continue;
 const size=(.63+1.05*northRand()**1.23)*(w>17.?1:.72);
 const color=fractal(x*.073,s*.049);
 placeMaple(x,y-.18,s,size,i,northRand()*TAU,color>.59?6:color>.42?3:4);
}
// Dense alder stands grow together on pits in the slope below the preceding
// cliff hall. Rock tongues and a few old trees interrupt their height profile.
for(let i=0;i<6800;i++){
 const s=5486+northRand()*140,d=-(11.5+northRand()*57.),x=roadX(s)+d,y=terrainH(x,s);
 if(Math.abs(-d-mitokuStreamOffset(s))<4.35||x<wallX(s,Math.max(y+1.0,9.))+1.7)continue;
 const stand=fractal(x*.105,s*.071),pocket=fractal(x*.039+5,s*.047);
 if(stand<.44||pocket<.39)continue;
 const stature=northRand(),crest=y<roadY(s)+7.8?1.:.70;
 let h=(1.28+(2.1+7.9*pocket)*stature**1.46)*crest;
 if(s>5535&&s<5582)h=Math.min(h,Math.max(1.0,hallDeck-3.8-y));
 const col=pocket>.62?(i%4===0?0xb4884f:0x8c8849):(i%6===0?0x7f7043:0x4d6548);
 northTree(i,x,s,y-.16,h,h*(.44+.22*northRand()),col);
 if(i%53===0&&stature>.52){const r=.67+.71*northRand();placeMaple(x,y-.18,s,r,i,northRand()*TAU,pocket>.62?6:4);}
}
for(let i=0;i<4;i++)northCardMesh(northTrees[i],i);
// Scree is deepest under the gullies. Merge small cobbles into one mesh;
// the few meter-sized blocks retain the silhouettes of CC0 rock scans.
{
 const pos=[],col=[],indices=[],random=rng(1134418);
 for(let i=0;i<31200;i++){
  const s=5761+random()*323.,west=5.5+random()**.9*87.,x=roadX(s)-west,fan=fanWeight(s);
  const deposit=fractal(x*.161,s*.092);
  if(random()>fan*(.28+.89*deposit)||Math.abs(west-fanRill(s,1))<.65&&random()<.60)continue;
  const y=terrainH(x,s);if(Math.hypot(terrainH(x+.78,s)-y,terrainH(x,s+.78)-y)>.67)continue;
  const size=(.041+.68*random()**3.12)*(.60+.72*deposit);
  const a=size*(1.+.45*random()),b=size*(.58+.49*random()),h=size*(.31+.61*random()),turn=random()*TAU;
  const rings=6,j=pos.length/3,tone=.15+.27*random()+.10*deposit;
  const reddish=random()<.24,cyan=random()<.17;
  const tint=new T.Color().setRGB(tone*(reddish?1.11:.99),tone*(cyan?1.05:.98),tone*(reddish?.81:1.01));
  for(let m=0;m<3;m++)for(let k=0;k<rings;k++){
   const angle=k*TAU/rings+turn+.09*Math.sin(17*i+k),radius=m===0?.72:m===1?1.:.57;
   const u=Math.cos(angle)*radius*a,v=Math.sin(angle)*radius*b;
   const xj=x+u*Math.cos(turn)-v*Math.sin(turn),sj=s+u*Math.sin(turn)+v*Math.cos(turn);
   pos.push(xj,y+h*(m===0?-.26:m===1?.27+.10*Math.cos(angle):.61+.22*Math.sin(angle+.96)),-sj);
   const value=(m===0?.48:m===1?.80:1.08)*(.92+.15*Math.cos(angle+.60));
   col.push(tint.r*value,tint.g*value,tint.b*value);
  }
  for(let m=0;m<2;m++)for(let k=0;k<rings;k++){
   const l=j+m*rings+k,n=j+m*rings+(k+1)%rings;indices.push(l,n,n+rings,l,n+rings,l+rings);
  }
  for(let k=1;k<rings-1;k++)indices.push(j+2*rings,j+2*rings+k,j+2*rings+k+1);
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide,flatShading:true});
 mesh(geometry(pos,col,indices),m);
 const blockMat=mat('#c6c9c4',{map:tex.scan_rock_face_02_albedo,normalMap:tex.scan_rock_face_02_n,roughness:.94});
 for(let i=0;i<590;i++){
  const s=5782+random()*270.,west=8.1+random()**1.16*78.,x=roadX(s)-west;
  if(random()>fanWeight(s)||fractal(x*.103,s*.083)<.47)continue;
  const form=scanLibrary.rock_face_02[i%scanLibrary.rock_face_02.length];
  const base=terrainH(x,s);if(Math.hypot(terrainH(x+.8,s)-base,terrainH(x,s+.8)-base)>.69)continue;
  const scale=.34+random()**2.4*2.12,ob=scannedForm(form,x,terrainH(x,s)-scale*.21,s,scale*1.43,scale*.82,scale,random()*TAU);
  ob.material=blockMat;ob.rotation.z=(random()-.5)*.39;
 }
}
// The high trunks at the mouth of the wash carry compact crowns. The lichen
// on the close, silver-grey bark stays in focus as the distant ridgeline opens.
const paleBeech=mat('#acaa94',{map:tex.jukai_bark,roughness:.97});
for(let i=0;i<111;i++){
 const s=5694+northRand()*129,side=i%3===0?-1:1,d=side*(10.8+northRand()**1.12*25.5);
 if(s>5773&&side<0&&northRand()>.33||s<5722&&northRand()>smooth(5694,5722,s))continue;
 const x=roadX(s)+d,y=terrainH(x,s),h=6.7+6.2*northRand(),lean=(northRand()-.48)*1.9;
 const tree=group(layer,x,y-.17,-s,northRand()*TAU),r=.18+.21*northRand();
 rod(tree,paleBeech,[0,0,0],[lean*.31,h*.55,0],r,r*.73);
 const cap=[lean,h*.82,.42];
 rod(tree,paleBeech,[lean*.31,h*.55,0],cap,r*.74,r*.36);
 for(let k=0;k<3;k++){
  const a=(k/3+northRand()*.13)*TAU,dx=(1.1+northRand()*1.45)*Math.cos(a),dz=(1.1+northRand())*Math.sin(a);
  const point=[lean*.52+dx,h*(.84+.18*northRand()),dz];
  rod(tree,paleBeech,[lean*.42,h*(.51+.10*k),0],point,r*.41,r*.105);
 }
 const size=.70+.22*northRand(),form=mapleForms[i%6];
 part(tree,form.leaves,mapleSprays[i%4===0?6:3],lean-.26,h*.59,.17,size,h*.068,size).rotation.y=northRand()*TAU;
}
const cabinStation=6020.,cabinX=roadX(cabinStation)-22.8,cabinY=Math.max(...[-4.1,4.1].flatMap(z=>[-2.6,2.6].map(x=>terrainH(cabinX+x,cabinStation+z))))+.43;
{
 const shelter=group(layer,cabinX,cabinY,-cabinStation,1.19);
 const cedar=mat('#aa8b6b',{map:tex.timber}),siding=mat('#b59e83',{map:tex.timber}),cornice=mat('#b2a48d',{map:tex.timber});
 const roof=mat('#72574c',{roughness:.79,metalness:.18,side:T.DoubleSide}),fold=mat('#947260',{roughness:.82,metalness:.15});
 const panes=mat('#677f84',{roughness:.28,metalness:.24}),inner=mat('#504e44'),pipe=mat('#68685d',{metalness:.35});
 const wall=group(shelter);box(wall,inner,0,1.66,0,8.65,3.26,4.73);
 for(let j=0;j<43;j++)for(const side of [-1,1])box(wall,j%5===1?cedar:siding,-4.21+j*.20,1.68,side*2.37,.195,3.27,.085);
 for(let j=0;j<24;j++)for(const side of [-1,1])box(wall,j%6===1?cedar:siding,side*4.34,1.68,-2.27+j*.195,.075,3.27,.187);
 box(shelter,inner,-2.86,1.21,2.45,1.26,2.37,.13);
 box(shelter,cedar,-2.85,1.15,2.53,.94,2.21,.095);
 box(shelter,panes,-2.86,1.61,2.59,.69,.69,.07);
 for(const x of [-.80,1.05,2.90]){
  box(shelter,cornice,x,1.84,2.47,1.46,1.28,.12);box(shelter,panes,x,1.84,2.55,1.27,1.08,.065);
  box(shelter,cedar,x,1.84,2.61,.066,1.13,.075);box(shelter,cedar,x,1.82,2.61,1.31,.059,.075);
 }
 for(const z of [-2.02,2.02])for(const x of [-3.90,0,3.90]){
  const where=V(x,0,z).applyAxisAngle(V(0,1,0),1.19);
  const footing=terrainH(cabinX+where.x,cabinStation-where.z)-cabinY-.33;
  box(shelter,inner,x,footing*.5,z,.41,-footing,.39);
  const stone=mat('#8b8b7c',{map:tex.scan_rock_moss_set_01_albedo});box(shelter,stone,x,footing+.20,z,.76,.48,.72);
 }
 box(shelter,cedar,0,-.035,.3,9.35,.24,5.48);
 for(let j=0;j<26;j++)box(shelter,cornice,-4.52+j*.36,.067,3.05,.348,.18,1.13);
 const peak=4.92,eave=3.38,depth=2.93;
 for(const side of [-1,1]){
  const geom=geometry([-4.88,peak,0,4.88,peak,0,4.88,eave,depth*side,-4.88,eave,depth*side],null,[0,1,2,0,2,3]);
  mesh(geom,roof,shelter);
  for(let j=0;j<=28;j++){const x=-4.84+j*.345;rod(shelter,fold,[x,peak+.014,0],[x,eave+.018,depth*side],.031,.026);}
  box(shelter,cornice,0,eave-.058,depth*side,9.84,.17,.15);
 }
 for(const x of [-4.34,4.34]){
  const g=geometry([x,3.22,-2.38,x,peak-.18,0,x,3.22,2.38],null,[0,1,2]);mesh(g,siding,shelter);
 }
 box(shelter,pipe,2.72,4.83,-.89,.31,1.81,.29);
 box(shelter,pipe,2.72,5.78,-.89,.49,.10,.46);
 for(let j=0;j<18;j++){
  const xx=-4.4+(j%5)*.27,yy=.28+Math.floor(j/5)*.22;
  rod(shelter,cedar,[xx,yy,-2.65],[xx+.05,yy,-3.44],.123,.13);
 }
 // Two resting walkers give the wall and the refuge a second scale reference.
 function walker(x,z,coat,yaw){
  const h=group(shelter,x,.17,z,yaw),boots=mat('#403e38'),shell=mat(coat),hat=mat('#c5b390');
  for(const side of [-1,1]){
   rod(h,boots,[side*.13,.11,.025],[side*.11,.89,0],.087,.105);
   oval(h,boots,side*.14,.10,.082,.105,.091,.19);
  }
  oval(h,shell,0,1.16,-.02,.237,.36,.162);
  oval(h,hat,0,1.64,-.01,.133,.162,.135);oval(h,shell,0,1.74,-.012,.146,.081,.153);
  oval(h,inner,.01,1.20,-.16,.210,.301,.15);
  rod(h,shell,[-.18,1.42,0],[-.27,1.08,.09],.071,.056);
  rod(h,shell,[.19,1.41,0],[.28,1.05,.13],.07,.054);
 }
 walker(.72,2.95,'#9f4938',-.84);walker(1.82,3.11,'#5e8191',-.38);
}

// A short run of stone steps ties the refuge platform to the gravel bench.
// Its retaining wall steps down independently underneath each floor beam.
{
 const base=group(layer,cabinX,cabinY,-cabinStation,1.19),graniteM=mat('#ada797',{map:tex.scan_rock_moss_set_01_albedo}),timberM=mat('#a99b82',{map:tex.timber});
 const rubble=rng(351670);
 function localGround(x,z){const v=V(x,0,z).applyAxisAngle(V(0,1,0),1.19);return terrainH(cabinX+v.x,cabinStation-v.z)-cabinY;}
 for(let j=0;j<18;j++){
  const x=-4.35+j*.505,z=2.09,foot=localGround(x,z)-.16;
  for(let y=foot;y<-.18;y+=.35){
   const stone=box(base,graniteM,x+.08*(rubble()-.5),y+.14,z,.51+.08*rubble(),.38,.69+.15*rubble());
   stone.rotation.y=(rubble()-.5)*.29;
  }
 }
 const x=-2.8,run=5.2,enter=localGround(x,3.38+run);
 const count=Math.max(5,Math.ceil(Math.abs(enter)/.26));
 for(let j=0;j<=count;j++){
  const f=j/count,z=3.28+run*f,height=mix(.12,enter+.14,f);
  box(base,graniteM,x,height-.16,z,1.64+.08*rubble(),.36,run/count+.11);
 }
 for(const xp of [x-.89,x+.89]){
  for(const f of [0,.5,1.]){let zz=3.28+run*f,hh=mix(.12,enter+.14,f);rod(base,timberM,[xp,hh-.16,zz],[xp,hh+.72,zz],.054,.043);}
  rod(base,timberM,[xp,.84,3.28],[xp,enter+.86,3.28+run],.039,.038);
 }
}

skyMat.uniforms.northBlue={value:0};
skyMat.fragmentShader=skyMat.fragmentShader.replace('out vec4 frag;','out vec4 frag;uniform float northBlue;')
 .replace('frag=vec4(color,1.);',`if(northBlue>.001){
   vec2 u=vec2(fract(.19+atan(d.x,-d.z)/6.2831853),clamp(.459+asin(clamp(d.y,-1.,1.))/3.14159265,.03,.975));
   vec3 clear=texture(ravineSky,u).rgb;float lum=dot(clear,vec3(.25,.57,.18));
   vec3 blue=mix(vec3(.355,.488,.583),vec3(.11,.253,.409),smoothstep(.02,.83,d.y));
   vec3 breeze=mix(blue,vec3(.74,.76,.74),smoothstep(.26,.64,lum)*.80);
   color=mix(color,breeze,northBlue);
  }frag=vec4(color,1.);`);
function updateDaisen(t,s,strength){
 skyMat.uniforms.northBlue.value=strength;
 northUniforms.peakClock.value=t;
 if(strength<=0.)return;
 skyMat.uniforms.upland.value=Math.max(skyMat.uniforms.upland.value,.94*strength);
 skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.90*strength);
 skyLight.color.lerp(new T.Color(0xc7dce7),strength);skyLight.intensity+=.20*strength;
 sun.color.lerp(new T.Color(0xffe6bc),strength);sun.intensity+=.41*strength;
 scene.fog.color.lerp(new T.Color(0xb6c7ce),strength);scene.fog.density=mix(scene.fog.density,.00215,strength);
}
