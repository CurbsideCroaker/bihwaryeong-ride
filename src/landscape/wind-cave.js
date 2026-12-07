// An old lava flow reaches the lake. The route follows the edge of its broken roof;
// the open slots above the gallery admit light into the ice on the floor below.
const hollowR=rng(817521);
const hollowFloorBase=terrainM.onBeforeCompile;
terrainM.onBeforeCompile=function(sh){
 hollowFloorBase.call(this,sh);
 sh.uniforms.flowStone={value:tex.scan_rock_face_02_albedo};
 sh.uniforms.flowMoss={value:tex.column_moss};
 sh.uniforms.flowLoam={value:tex.jukai_ground};sh.uniforms.flowRoots={value:tex.jukai_roots};
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D flowStone,flowMoss,flowLoam,flowRoots;')
 .replace('#include <roughnessmap_fragment>',`
 float flowS=mod(-wp.z,7368.);
 float forest=smoothstep(3933.,4000.,flowS)*(1.-smoothstep(4198.,4256.,flowS));
 if(forest>.001){
  vec2 q=vec2(wp.x,flowS-4020.);vec2 uv=q*.24+wp.y*vec2(.11,.16);
  float plates=fb(q*.11+vec2(wp.y*.21,0.));
  vec3 face=texture2D(flowStone,uv).rgb,moss=texture2D(flowMoss,uv*.77).rgb;
  float green=smoothstep(.29,.63,plates+.14*fb(q*.69));
  float inside=smoothstep(4056.,4080.,flowS)*(1.-smoothstep(4157.,4184.,flowS));
  vec3 earth=mix(vec3(.037,.043,.045)+face*.53,moss*vec3(.74,.85,.51)+vec3(.019,.036,.008),green*(1.-inside*.9));
  vec3 vascular=texture2D(flowRoots,uv*1.71).rgb,humus=texture2D(flowLoam,q*.39+.37).rgb;
  earth=mix(earth,mix(humus,vascular,smoothstep(.41,.62,plates))*(.64+.20*green),(.73+.19*(1.-green))*(1.-inside));
  earth*=1.-inside*.51;
  diffuseColor.rgb=mix(diffuseColor.rgb,earth,forest);
 }
 #include <roughnessmap_fragment>`);
};
terrainM.customProgramCacheKey=()=> 'wind cave moss 21';

// Build a tapered, oval tube along a bent centreline. Multiple tubes share a single spatial mesh.
function hollowLines(){return {p:[],u:[],ix:[]};}
function hollowSweep(buf,nodes,sides,flatten=1){
 const initial=buf.p.length/3;let along=0;
 for(let k=0;k<nodes.length;k++){
  const pt=nodes[k][0],r=nodes[k][1];
  const tangent=nodes[Math.min(k+1,nodes.length-1)][0].clone().sub(nodes[Math.max(0,k-1)][0]).normalize();
  const across=V(0,1,0).cross(tangent);
  if(across.lengthSq()<.001)across.copy(V(1,0,0).cross(tangent));
  across.normalize();
  const up=tangent.clone().cross(across).normalize();
  if(k)along+=pt.distanceTo(nodes[k-1][0]);
  for(let j=0;j<=sides;j++){
   const a=TAU*j/sides,point=pt.clone().addScaledVector(across,r*Math.cos(a)).addScaledVector(up,r*Math.sin(a)*flatten);
   buf.p.push(point.x,point.y,point.z);buf.u.push(j/sides,along*.55);
   if(j&&k){const n=initial+k*(sides+1)+j;buf.ix.push(n-sides-2,n-sides-1,n,n-sides-2,n,n-1);}
  }
 }
}
const rootSkin=mat('#cabfac',{map:tex.jukai_bark,normalMap:tex.jukai_bark_n,normalScale:new T.Vector2(.78,.78),roughness:.86,side:T.DoubleSide});
const lavaSkin=new T.ShaderMaterial({side:T.DoubleSide,
 uniforms:{face:{value:tex.scan_rock_face_01_albedo},detail:{value:tex.scan_rock_face_02_albedo},lichen:{value:tex.column_moss}},
 vertexShader:`varying vec3 w,nrm;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nrm=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 w,nrm;uniform sampler2D face,detail,lichen;`+shaderNoise+`
 void main(){
  float ss=mod(-w.z,7368.);vec3 P=vec3(w.x,w.y,ss-4100.),n=normalize(nrm),wt=pow(abs(n),vec3(3.));wt/=max(.0001,wt.x+wt.y+wt.z);
  vec3 a=texture2D(face,P.zy*.234+P.x*.037).rgb,b=texture2D(detail,P.xz*.31).rgb,c=texture2D(face,P.xy*.29+P.z*.054).rgb;
  vec3 stone=a*wt.x+b*wt.y+c*wt.z;
  float beds=fb(P.xz*vec2(.17,.081)+P.y*vec2(.17,.64));
  float ropes=sin(P.y*8.4+P.z*.168+3.0*beds+sin(P.x*.31+P.z*.19)*.74);
  float lap=smoothstep(-.95,-.41,ropes);
  vec3 body=(stone*vec3(.48,.49,.51)+vec3(.009,.011,.013))*(.55+.49*lap+.18*beds);
  float moss=smoothstep(.36,.66,fb(P.xz*.185+P.y*.06))*smoothstep(.11,.71,n.y);
  body=mix(body,texture2D(lichen,P.xz*.28).rgb*vec3(.59,.74,.46),moss*.90);
  float slit=.2+.70*smoothstep(.20,.83,sin(.147*P.z+1.29+.061*P.x))+.19*fb(P.xz*.18);
  vec3 sky=vec3(.55,.68,.80)*(.38+.53*max(n.y,0.));
  vec3 sun=vec3(.92,.82,.58)*(.25+.78*slit)*max(.0,dot(n,normalize(vec3(.49,.72,-.48))));
  vec3 cold=vec3(.030,.059,.085)*smoothstep(4068.,4093.,ss)*(1.-smoothstep(4155.,4176.,ss));
  vec3 rgb=body*(sky+sun+.20)+cold*(.18+.47*beds);
  float under=smoothstep(.12,.75,-n.y);
  rgb=mix(rgb,stone*vec3(.111,.135,.163)*(.45+.60*lap)+vec3(.003,.005,.009),under*.96);
  gl_FragColor=vec4(mix(rgb,vec3(.23,.29,.30),.33*smoothstep(62.,149.,length(cameraPosition-w))),1.);
 }`});
continuationMaterials.add(lavaSkin);
const flowBank=s=>-22.7-2.75*Math.sin(s*.125)-1.7*Math.cos(s*.224);
function flowRoof(s,d){
 const arch=1.-Math.min(1.,Math.abs((d+6.2)/22.))**1.72;
 return roadY(s)+5.4+3.85*arch+.83*Math.sin(s*.15+.10*d)+.52*Math.cos(s*.21-.21*d)+.66*fractal(d*.31,s*.24);
}
// A continuous basalt scarp at the back. Shelf lips are undercut and pinch out along the flow.
{
 const p=[],ix=[],rows=12;
 for(let j=0;j<=127;j++){
  const s=4022+j*1.38,rise=zone(s,4022,4065,4165,4198);
  for(let k=0;k<=rows;k++){
   const v=k/rows,d=flowBank(s)-4.4-v*1.5+.65*Math.sin(s*.17+v*12.);
   p.push(roadX(s)+d,roadY(s)-3.6+v*(1.3+rise*(15.6+1.9*fractal(s*.11,v*3.))),-s);
   if(j&&k){const n=p.length/3-1,l=rows+1;ix.push(n-l-1,n-l,n,n-l-1,n,n-1);}
  }
 }
 mesh(geometry(p,null,ix),lavaSkin);
}
for(let shelf=0;shelf<4;shelf++){
 const p=[],ix=[],steps=123,profile=[[.0,-2.4],[.07,-.8],[.39,.39],[.71,.63],[.82,.02],[1.0,-1.07]];
 for(let j=0;j<=steps;j++){
  const s=4024+j*1.40,end=zone(s,4024,4066,4161,4195),base=roadY(s)-2.65;
  for(let k=0;k<profile.length;k++){
   const [v,r]=profile[k],f=fractal(s*.12+k*.24,shelf*.76+.1);
   const width=(1.27+1.31*Math.sin(s*.078+shelf*1.9)+1.34*f)*end;
   const d=flowBank(s)-shelf*.65+r*width+Math.sin(s*.47+.52*shelf)*.43;
   const y=base+(shelf+v)*(2.45+.58*Math.sin(s*.106+1.2)+.37*f)*end;
   p.push(roadX(s)+d,y,-s);
   if(j&&k){const n=p.length/3-1,m=profile.length;ix.push(n-m-1,n,n-m,n-m-1,n-1,n);}
  }
 }
 mesh(geometry(p,null,ix),lavaSkin);
}
// Broken spans. Different footprints on each bank form irregular apertures instead of identical archways.
for(const [start,end,reach] of [[4050,4074,-3.7],[4071,4109,10.9],[4105,4121,-4.8],[4117,4151,11.7],[4148,4168,3.6],[4167,4179,-6.9]]){
 const p=[],ix=[],nz=Math.ceil((end-start)/1.55),nx=26,m=nx+1;
 for(let skin=0;skin<=1;skin++)for(let j=0;j<=nz;j++)for(let k=0;k<=nx;k++){
  const v=j/nz,u=k/nx,s0=mix(start,end,v);
  const front=reach+2.82*Math.sin(s0*.283+.7)+1.35*Math.sin(s0*.59);
  const d=mix(flowBank(s0)-8.4,front,u);
  const s=s0+1.65*Math.sin(u*5.4+start*.08)+.86*Math.sin(u*12.+start*.22);
  const rim=fractal(s*.34,d*.33),wall=1.16+1.6*rim+1.8*(1.-u);
  p.push(roadX(s)+d+.47*Math.sin(s*.63+d*.94),flowRoof(s,d)+skin*wall+1.28*(rim-.5),-s);
  const n=p.length/3-1;
  if(k&&j){if(skin)ix.push(n-m-1,n-m,n,n-m-1,n,n-1);else ix.push(n-m-1,n,n-m,n-m-1,n-1,n);}
 }
 const stride=(nz+1)*m;
 function weld(a,b){ix.push(a,b,b+stride,a,b+stride,a+stride);}
 for(let j=0;j<nz;j++){weld(j*m,(j+1)*m);weld(j*m+nx,(j+1)*m+nx);}
 for(let k=0;k<nx;k++){weld(k,k+1);weld(nz*m+k,nz*m+k+1);}
 mesh(geometry(p,null,ix),lavaSkin);
}
// The surviving roof is carried by ribs of basalt on its roadward edge. A few
// ribs are completely breached so the ice chamber can be seen from outside.
for(const [s,d,w] of [[4076,8.9,5.3],[4084,11.7,4.2],[4098,12.1,5.5],[4121,11.5,4.2],[4131,12.8,5.5],[4143,11.4,5.2],[4158,8.7,3.7]]){
 const base=terrainH(roadX(s)+d,s),height=flowRoof(s,d)-base+2.1;
 const p=[],ix=[],rings=10,n=24;
 for(let j=0;j<=rings;j++)for(let k=0;k<=n;k++){
  const u=j/rings,a=TAU*k/n,foot=1.+.42*(1.-u)**3+.36*u**3;
  const scale=foot*(.81+.12*Math.cos(3*a+.10*s)+.11*Math.sin(5*a+3.21*u)+.095*Math.sin(8*a-u*3.46));
  const shift=.43*u*Math.sin(s*.11);
  p.push(roadX(s)+d+w*.52*(Math.cos(a)*scale+shift),base-.62+u*(height+.67),-s+w*1.03*Math.sin(a)*scale);
  if(j&&k){const v=p.length/3-1,l=n+1;ix.push(v-l-1,v-l,v,v-l-1,v,v-1);}
 }
 mesh(geometry(p,null,ix),lavaSkin);
}
// Fallen fragments partly embedded in the talus give both the shelf and the roof a broken edge.
for(let i=0;i<425;i++){
 const s=3941+hollowR()*260.,side=i%3===0?1:-1,d=side*(halfWidth(s)+.87+hollowR()**1.30*25.);
 if(d<0&&s<3974&&Math.abs(d)>9.)continue;
 const x=roadX(s)+d,y=terrainH(x,s),f=.20+hollowR()**2*(i%6===0?4.85:2.15);
 if(y<ashLakeY-.08&&s<3970)continue;
 const rock=scannedForm(wetRocks[i%wetRocks.length],x,y-f*.22,s,f*1.39,f*.77,f*1.64,hollowR()*TAU);
 rock.rotation.z=(hollowR()-.5)*.39;
}
for(let i=0;i<88;i++){
 const s=4041.+hollowR()*140.,d=flowBank(s)+hollowR()*4.4-.9,x=roadX(s)+d;
 const f=2.5+hollowR()*5.2;
 scannedForm(scanLibrary[i%2?'rock_face_01':'rock_face_02'][0],x,terrainH(x,s)-f*.19,s,f*1.53,f*1.11,f*.83,1.52+.56*(hollowR()-.5));
}
// The foreground trees have raised buttresses that split around blocks and find the ground again.
for(let patch=0;patch<22;patch++){
 const lines=hollowLines();
 for(let j=0;j<7;j++){
  const s=3944+patch*11.5+hollowR()*10.9,side=hollowR()<.54?1:-1;
  const d=side*(5.05+hollowR()**1.10*14.8),x=roadX(s)+d,y=terrainH(x,s);
  if((s<3970&&side<0)||(s>4041&&s<4175&&d<14.5))continue;
  const f=.63+.59*hollowR(),turn=TAU*hollowR();
  const height=f*(8.55+2.45*hollowR()),lean=.40+.49*Math.cos(turn);
  function stem(u){return V(x+lean*u*u+.16*Math.sin(u*4.+turn)*u,y-.28+height*u,-s+.52*u*u*Math.sin(turn));}
  const trunk=[];
  for(let n=0;n<=16;n++){const u=n/16;trunk.push([stem(u),f*(.052+.37*(1.-u)**.74+.18*(1.-u)**10)]);}
  hollowSweep(lines,trunk,19);
  for(let n=0;n<7;n++){
   const v=.42+.53*n/7.,a=turn+n*2.4,q=stem(v),len=f*(1.95+.33*Math.sin(n))*(1.30-v);
   hollowSweep(lines,[[q,.092*f],[q.clone().add(V(Math.cos(a)*len*.45,.19*f,Math.sin(a)*len*.45)),.047*f],[q.clone().add(V(Math.cos(a)*len,(.08+.17*Math.sin(n))*f,Math.sin(a)*len)),.008]],6);
  }
  const top=stem(.70);
  part(layer,j%3===0?pineForms[j%5]:cedarForms[j%5],forestMaterial,top.x,top.y,top.z,2.06*f,1.29*f,2.12*f).rotation.y=turn;
  for(let k=0;k<6;k++){
   const a=turn+TAU*(k+.45*hollowR())/6.,run=(1.75+3.*hollowR())*f,sway=hollowR()-.5,rr=.20+.16*hollowR();
   function node(t,branch=0){
    const sideBend=(sway*Math.sin(t*3.9)*.95+branch*(t-.46))*run*.45;
    let xx=x+Math.cos(a)*(.19+run*t)-Math.sin(a)*sideBend;
    const ss=s+Math.sin(a)*(.19+run*t)+Math.cos(a)*sideBend;
    xx=roadX(ss)+side*Math.max(halfWidth(ss)+.27,side*(xx-roadX(ss)));
    const lift=f*(.83*(1.-t)**4+.17*Math.sin(t*8.12)*Math.sin(t*Math.PI)+.025);
    return V(xx,terrainH(xx,ss)+lift,-ss);
   }
   const nodes=[];for(let q=0;q<=11;q++){const t=q/11;nodes.push([node(t),f*rr*(1.-t*.95)**1.15]);}
   hollowSweep(lines,nodes,7,.75);
   if(k%2===0){const branch=[];for(let q=0;q<=6;q++){const t=.46+.54*q/6;branch.push([node(t,1.03),f*.105*(1.-.96*q/6)]);}hollowSweep(lines,branch,6,.75);}
  }
 }
 if(lines.p.length)mesh(geometry(lines.p,null,lines.ix,lines.u),rootSkin);
}
for(let i=0;i<980;i++){
 const s=3928+hollowR()*285,side=i%2?1:-1,d=side*(12.1+hollowR()**.82*78.);
 if((s<3996&&side<0)||(s>4031&&s<4189&&d<15.2&&d> -33.))continue;
 const x=roadX(s)+d,y=terrainH(x,s),f=.77+1.19*hollowR();
 part(layer,i%4===0?pineForms[i%5]:cedarForms[i%5],forestMaterial,x,y-.19,-s,f*1.35,f*1.41,f*1.34).rotation.y=hollowR()*TAU;
}
for(let i=0;i<1220;i++){
 const s=3957+hollowR()*242,side=i%2?1:-1,d=side*(halfWidth(s)+.23+14.4*hollowR()**1.45);
 if(s>4054&&s<4169&&d<6.)continue;
 const x=roadX(s)+d,y=terrainH(x,s),f=.27+.80*hollowR();
 part(layer,fernTypes[i%3],fernSkin,x,y-.049,-s,f,f,f).rotation.y=hollowR()*TAU;
}

// Water freezes in lobes from the ground up. The sides carry individual runnels, inclusions and a wet rim.
const hollowIce=new T.ShaderMaterial({side:T.DoubleSide,
 uniforms:{detail:{value:tex.arch_seam}},
 vertexShader:`varying vec3 w,nrm;varying vec2 st;void main(){vec4 pt=modelMatrix*vec4(position,1.);w=pt.xyz;nrm=normalize(mat3(modelMatrix)*normal);st=uv;gl_Position=projectionMatrix*viewMatrix*pt;}`,
 fragmentShader:`varying vec3 w,nrm;varying vec2 st;uniform sampler2D detail;`+shaderNoise+`
 void main(){
  vec3 n=normalize(nrm),eye=normalize(cameraPosition-w);if(dot(eye,n)<0.)n=-n;
  float s=mod(-w.z,7368.);vec2 q=vec2(w.x*.9+(s-4100.)*.31,w.y);
  float ribs=fb(q*vec2(4.4,.145)),fine=fb(q*vec2(13.2,.64)+ribs*1.15);
  vec3 etch=texture2D(detail,q*vec2(.67,.21)).rgb;
  float veins=smoothstep(.57,.76,fine+.08*sin(q.y*8.9+ribs*7.));
  float rim=pow(1.-abs(dot(n,eye)),2.1);
  float sweep=.40+.60*smoothstep(-.8,.77,dot(n,normalize(vec3(.64,.48,-.80))));
  float core=clamp(.15+.62*ribs+.28*st.y,0.,1.);
  vec3 body=mix(vec3(.006,.022,.061),vec3(.070,.245,.39),core)*(.44+.68*sweep);
  float frost=smoothstep(.50,.77,fb(q*1.6)+.21*(1.-smoothstep(.0,.28,st.y))+.09*st.y);
  body=mix(body,vec3(.24,.36,.47)*(.53+.65*etch),frost*.48);
  vec3 shine=reflect(-eye,n);float hot=pow(max(0.,dot(shine,normalize(vec3(.38,.73,-.56)))),23.);
  body+=vec3(.15,.29,.37)*(rim*(.46+.49*fine)+.51*veins)+hot*vec3(.43,.61,.72);
  float channel=sin(q.x*13.+fb(q*vec2(2.63,.26))*5.+.37*q.y);
  body*=.73+.27*smoothstep(-.88,.03,channel);
  gl_FragColor=vec4(body,1.);
 }`});
continuationMaterials.add(hollowIce);
function hollowPillar(s,d,r,h,seed,hanging=false){
 const gen=rng(seed),p=[],ix=[],uv=[],segments=27,rows=21,x=roadX(s)+d;
 const base=hanging?flowRoof(s,d)+.89:terrainH(x,s)-.23,angle=gen()*TAU,bias=(gen()-.5)*r*.72;
 for(let i=0;i<=rows;i++)for(let j=0;j<=segments;j++){
  const v=i/rows,a=TAU*j/segments,lip=Math.max(.022,Math.min(1,(1.-v)*8.5))**.62;
  const profile=hanging?(1.-v)**.71+.013:(.74+.57*(1.-v)**4-.13*Math.sin(v*4.7+angle)+.13*v)*lip;
  const fluting=1.+.086*Math.sin(a*6.+angle+v*.85)+.055*Math.sin(a*11.-angle*2.+v*.43)+.042*Math.sin(a*3.+2.5*v);
  p.push(x+Math.cos(a)*r*profile*fluting+bias*v,base+(hanging?-1:1)*h*v,-s+Math.sin(a)*r*profile*fluting*(.72+.12*Math.sin(angle))+r*.19*Math.sin(v*2.+angle)*v);
  uv.push(j/segments,v);
  if(i&&j){const n=p.length/3-1,l=segments+1;ix.push(n-l-1,n,n-l,n-l-1,n-1,n);}
 }
 mesh(geometry(p,null,ix,uv),hollowIce);
}
for(const [ss,dd,r,h] of [[4074,-17,1.1,2.1],[4089,-10,1.24,3.7],[4101,-15,1.82,6.3],[4109,-10.1,1.05,4.4],[4121,-12.3,1.38,5.6],[4130,-16,2.1,7.7],[4136,-11.1,1.22,4.55],[4147,-8.6,1.15,4.30],[4159,-16,1.44,3.8]]){
 const gen=rng(Math.round(ss*39)),count=4+Math.floor(gen()*3);
 hollowPillar(ss,dd,r,h,Math.round(ss*79));
 for(let j=0;j<count;j++){
  const a=TAU*(j+.2*gen())/count,f=.23+.37*gen();
  hollowPillar(ss+Math.sin(a)*r*.94,dd+Math.cos(a)*r*.95,r*f,h*(.22+.51*gen()),Math.round(ss*111)+j);
 }
}
for(let i=0;i<105;i++){
 const s=(i%2?4078:4122)+hollowR()*(i%2?22.:23.),d=-5.3-hollowR()*12.1;
 hollowPillar(s,d,.07+.20*hollowR()**2,.28+hollowR()**1.7*1.96,28797+i,true);
}
// Ice curtains below two fractured seams nearly join the thick, irregular floor ice.
for(const [s0,d0,len] of [[4095.2,-15.7,8.1],[4126.0,-16.1,11.4],[4141.4,-12.8,5.8]]){
 const gen=rng(Math.floor(s0*95));
 for(let j=0;j<24;j++){
  const u=j/23,s=s0+u*len,d=d0+1.3*Math.sin(u*5.3)+.58*gen();
  const gap=flowRoof(s,d)-terrainH(roadX(s)+d,s);
  const h=gap*Math.min(.99,.24+.44*Math.sin(u*Math.PI)+.33*gen());
  hollowPillar(s,d,.23+.39*gen(),h,Math.floor(s*150)+j,true);
 }
}
// Frost fans at the bases follow the uneven floor, leaving the road free.
const frozenRunoff=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{},vertexShader:`varying vec3 w;varying vec2 st;void main(){vec4 pt=modelMatrix*vec4(position,1.);w=pt.xyz;st=uv;gl_Position=projectionMatrix*viewMatrix*pt;}`,
 fragmentShader:`varying vec3 w;varying vec2 st;`+shaderNoise+`
 void main(){vec2 q=vec2(w.x,mod(-w.z,7368.)-4100.);float cells=fb(q*.77);float edge=smoothstep(.31,1.,abs(2.*st.x-1.)+.18*(cells-.5));
 if(abs(2.*st.x-1.)>.78+.21*fb(q*1.16))discard;
 vec3 rgb=mix(vec3(.013,.040,.058),vec3(.12,.20,.236),smoothstep(.29,.74,cells)*(.60+.39*edge));
 float thread=1.-smoothstep(.016,.075,abs(fb(q*.56+cells*.67)-.515));rgb+=vec3(.036,.057,.068)*thread;gl_FragColor=vec4(rgb,1.);}`});
continuationMaterials.add(frozenRunoff);
{
 const p=[],uv=[],ix=[],nx=14;
 for(let j=0;j<=140;j++){
  const s=4065+j*.79,taper=zone(s,4065,4087,4156,4176),centre=-13.26+2.13*Math.sin(s*.106);
  for(let k=0;k<=nx;k++){
   const v=k/nx,d=centre+(v-.5)*taper*(14.8+2.21*Math.sin(s*.259)),x=roadX(s)+d;
   p.push(x,terrainH(x,s)+.22,-s);uv.push(v,j/140);
   if(k&&j){const n=p.length/3-1,m=nx+1;ix.push(n-m-1,n,n-m,n-m-1,n-1,n);}
  }
 }
 mesh(geometry(p,null,ix,uv),frozenRunoff);
}
const hollowBounce=new T.PointLight(0x85bcd4,0,19,1.75);scene.add(hollowBounce);
function updateWindCave(t,s,globalZ,vault){
 hollowBounce.position.set(roadX(s)-5.4,roadY(s)+2.8,globalZ-s-4.8);
 hollowBounce.intensity=vault*(13.+1.4*Math.sin(s*.072));
}
