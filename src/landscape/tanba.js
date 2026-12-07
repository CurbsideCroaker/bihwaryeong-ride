// The western hillside overlooks the Kameoka Basin. Coordinates in the survey
// are east and north metres from Senjuji, with absolute height as the third axis.
const basinScene=new T.Scene(),basinRoute=new T.Group(),basinGateS=8417,basinGateX=roadX(basinGateS),basinGateYaw=axis(basinGateS);
basinScene.add(basinRoute);
const basinLowDEM=asoRaster(tex['fog-basin-relief']),basinHighDEM=asoRaster(tex['fog-temple-relief']);
function basinENU(x,s){
 const dx=x-basinGateX,d=s-basinGateS,r=Math.hypot(dx,d),scale=1.18+5.7*smooth(205,1380,r);
 return [47+(.577*d-.817*dx)*scale,-22+(.817*d+.577*dx)*scale];
}
function basinRelief(e,n){
 const u=(e+650)/1450,v=(n+590)/1340,inside=smooth(0,.08,Math.min(u,v,1-u,1-v));
 const h=basinLowDEM((e+5200)/21700,(n+9200)/19500);
 return mix(h,basinHighDEM(u,v),inside);
}
const gateCourt=roadY(basinGateS)+.055;
const basinTerraces=[[-26.,8472.,roadY(8472)-10.1,12.2,8.7],[-39.,8501.,roadY(8501)-15.3,9.2,6.6]];
function basinHeightScale(h,r){
 return mix(.58,h>318?.145:.33,smooth(130,960,r));
}
function basinGround(x,s){
 const [e,n]=basinENU(x,s),h=basinRelief(e,n),r=Math.hypot(x-basinGateX,s-basinGateS);
 const natural=73.08+(h-318)*basinHeightScale(h,r);
 if(s<=8025||s>=8710)return natural;
 const dx=x-roadX(s),d=Math.abs(dx);if(d>101)return natural;
 const grade=roadY(s);
 const near=grade-.129+Math.min(d,3.3)*-.018;
 const cut=near+dx*(dx<0?.56:.47)*smooth(3.4,16,d)+3.8*(fractal(x*.043,s*.029)-.49)*smooth(3.7,15,d);
 const approach=zone(s,8025,8100,8274,8376);
 const shoulder=mix(natural,cut,zone(s,8025,8110,8636,8710)*(1.-smooth(4.,32.+65.*approach,d)));
 const u=x-basinGateX,z=s-basinGateS,localX=Math.cos(basinGateYaw)*u+Math.sin(basinGateYaw)*z,localZ=Math.sin(basinGateYaw)*u-Math.cos(basinGateYaw)*z;
 const court=(1-smooth(10.,19.,Math.abs(localX)))*(1.-smooth(9.,18.,Math.abs(localZ)))*smooth(3.2,5.,d);
 let height=mix(shoulder,gateCourt-.14-.018*localX+.016*localZ,court);
 // A continuous wooded spur carries both platforms and the staircase.
 const spur=zone(s,8420,8451,8532,8570)*smooth(3.6,15.,-dx)*(1.-smooth(59.,119.,-dx));
 const spine=grade+.273*dx+2.55*(fractal(x*.051,s*.044)-.5)+1.6*Math.sin(s*.075+x*.060);
 height=mix(height,spine,spur);
 // The halls share narrow level terraces cut into the eastern face of the ridge.
 for(const [cx,cs,top,wx,wz] of basinTerraces){
  const ax=Math.abs(x-cx),az=Math.abs(s-cs);
  if(ax<wx+12&&az<wz+14){
   const weight=(1.-smooth(wx,wx+12,ax))*(1.-smooth(wz,wz+14,az))*smooth(4.5,9.,d);
   height=mix(height,top-.013*(x-cx),weight);
  }
 }
 return height;
}
const basinTime={value:0},basinDay={value:0},basinOffset={value:0},basinEye={value:V(0,0,0)},basinLens={value:0};
const mistTexture=prepareTanbaMist(tex['tanba-mist'],T);
const geoCode=`vec3 tanENU(vec3 local){vec2 v=vec2(local.x-(`+basinGateX.toFixed(5)+`),-local.z-8417.);float r=length(v),k=1.18+5.7*smoothstep(205.,1380.,r);
 return vec3(47.+(.577*v.y-.817*v.x)*k,-22.+(.817*v.y+.577*v.x)*k,318.+(local.y-73.08)/mix(.58,local.y>73.08?.145:.33,smoothstep(130.,960.,r)));}`.replace('x--','x+');
const basinUniform={tanbaMist:{value:mistTexture},clock:basinTime,day:basinDay,origin:basinOffset,eyeGeo:basinEye,inMist:basinLens};
const basinLandMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...basinUniform,ortho:{value:tex['fog-basin-aerial']},closeOrtho:{value:tex['fog-temple-aerial']},duff:{value:tex['floor-diffuse']},rock:{value:tex.iwami_granite},grit:{value:tex.daisen_gravel}},
vertexShader:`attribute float trailDistance;varying float road;varying vec3 lp,nrm;void main(){lp=position;nrm=normal;road=trailDistance;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:'varying float road;varying vec3 lp,nrm;uniform float day,origin,clock,inMist;uniform vec3 eyeGeo;uniform sampler2D ortho,closeOrtho,duff,rock,grit;'+geoCode+shaderNoise+tanbaMistGLSL+`
void main(){vec3 en=tanENU(lp),view=en-eyeGeo;float lng=max(.001,length(view));vec3 world=lp+vec3(0,0,origin);float dst=length(world-cameraPosition);
 vec2 at=(en.xy+vec2(5200,9200))/vec2(21700,19500);at.y=1.-at.y;
 vec2 fine=(en.xy+vec2(650.,590.))/vec2(1450.,1340.);
 float inset=smoothstep(.015,.11,min(min(fine.x,fine.y),min(1.-fine.x,1.-fine.y)));fine.y=1.-fine.y;
 vec3 aerial=mix(texture2D(ortho,clamp(at,.001,.999)).rgb,texture2D(closeOrtho,clamp(fine,.001,.999)).rgb,inset);
 float canopy=dot(aerial,vec3(.25,.59,.16));vec3 n=normalize(nrm);
 float incidence=clamp(dot(n,normalize(vec3(-.80,.24,-.38))),-.4,1.);
 float rough=fb(lp.xz*.073);vec3 stone=texture2D(rock,lp.xz*.29+lp.y*.132).rgb;
 vec3 loam=texture2D(duff,lp.xz*.32+.023*rough).rgb;
 float steep=smoothstep(.18,.73,1.-abs(n.y));
 vec3 earth=mix(vec3(.009,.019,.018)+loam*vec3(.22,.35,.27),vec3(.025,.026,.027)+stone*vec3(.32,.32,.32),steep);
 vec3 cover=vec3(.028,.048,.043)+min(aerial,vec3(.285))*vec3(.62,.75,.63)+vec3(.085,.054,.026)*smoothstep(.035,.22,aerial.r-aerial.b);
 float speck=fb(lp.xz*.89+.03*lp.y);
 float moss=smoothstep(.42,.72,rough+.21*(speck-.5));
 earth=mix(earth,vec3(.020,.033,.013)+loam*vec3(.23,.34,.16),moss*(1.-steep)*.72);
 vec3 ground=mix(earth,cover,smoothstep(33.,148.,dst));
 float hummus=1.-smoothstep(3.05+rough*.4,4.9+1.4*rough,abs(road));
 ground=mix(ground,vec3(.027,.032,.034)+texture2D(grit,lp.xz*.42).rgb*.41,hummus);
 ground*=.74+.44*incidence+.18*rough;ground=mix(ground*vec3(.53,.67,1.01),ground*vec3(.84,.94,.88),day);
 float haze=1.-exp(-dst*.00064);ground=mix(ground,mix(vec3(.125,.145,.19),vec3(.37,.329,.313),day),haze);
 vec4 vap=tanbaFog(eyeGeo,view/lng,lng,clock,.46);vec3 c=mix(ground,ground*(1.-vap.a)+vap.rgb,.87);
 float aisle=1.-exp(-dst*(.0015+.018*inMist));c=mix(c,mix(vec3(.200,.226,.277),vec3(.51,.453,.374),day),aisle*(.24+.61*inMist));
 gl_FragColor=vec4(c,1.);}`});
{
 const across=[],along=[];
 for(let a=-2100;a< -165;a+=16)across.push(a);for(let a=-165;a<=165;a+=2.5)across.push(a);for(let a=181;a<2300;a+=16)across.push(a);
 for(let a=6350;a<8000;a+=17)along.push(a);for(let a=8000;a<=8780;a+=2.5)along.push(a);for(let a=8797;a<10530;a+=17)along.push(a);
 const p=[],ix=[],edge=[];for(const [i,s] of along.entries()){const axis=roadX(s),center=axis*zone(s,7950,8060,8660,8800);
 for(const [j,a] of across.entries()){const x=a+center*(1-smooth(38,154,Math.abs(a))),k=p.length/3;
 p.push(x,basinGround(x,s),-s);edge.push(s>8025&&s<8700?x-axis:999);if(i&&j){const l=across.length;ix.push(k-l-1,k-l,k,k-l-1,k,k-1);}}}
 const g=geometry(p,null,ix);g.setAttribute('trailDistance',new T.Float32BufferAttribute(edge,1));basinRoute.add(new T.Mesh(g,basinLandMat));
}
const basinSky=new T.Mesh(new T.SphereGeometry(2350,48,27),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...basinUniform,pano:{value:tex.ravine_dawn}},
 vertexShader:'varying vec3 source;void main(){source=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 source;uniform sampler2D pano;uniform float clock,day,inMist,origin;uniform vec3 eyeGeo;'+tanbaMistGLSL+`
 void main(){vec3 r=normalize(source),sdir=normalize(vec3(-.68,.156,-.72));float sun=max(0.,dot(r,sdir)),h=max(r.y,0.);
 vec3 pic=texture2D(pano,vec2(fract(.31+atan(r.z,r.x)/6.28318),clamp(.5+asin(r.y)/3.14159,.03,.98))).rgb;
 float clouds=dot(pic,vec3(.3,.52,.18)),horiz=exp(-6.8*max(.0,r.y-.01));
 vec3 night=mix(vec3(.18,.177,.244),vec3(.035,.076,.157),smoothstep(0.,.55,h));
 vec3 dawn=mix(vec3(.66,.535,.405),vec3(.195,.365,.55),smoothstep(.0,.56,h))*(.78+.60*clouds);
 dawn+=vec3(.56,.271,.103)*pow(sun,20.)+vec3(3.6,2.38,1.25)*smoothstep(.99981,.99997,sun);
 vec3 c=mix(night,dawn,day)+vec3(.10,.07,.12)*clouds*horiz;
 vec3 v=normalize(vec3(-.817*r.x-.577*r.z,.577*r.x-.817*r.z,r.y*.31));vec4 fog=tanbaFog(eyeGeo,v,20000.,clock,.48);
 c=mix(c,c*(1.-fog.a)+fog.rgb,.88);c=mix(c,vec3(.28,.285,.325),inMist*.65);
 gl_FragColor=vec4(c,1.);}`}));
basinSky.renderOrder=-100;basinScene.add(basinSky);
{
 const p=[],uv=[],c=[],ix=[],fade=[];const d=[-3.70,-3.53,-3.16,-2.58,-1.44,0,1.44,2.58,3.16,3.53,3.70];
 for(let i=0;i<=660;i++){const s=8052+i;for(const [j,a] of d.entries()){
  const q=fractal(s*.094,a*.79),soft=smooth(3.11,3.70,Math.abs(a)),x=roadX(s)+(a+soft*(q-.48)*.94)*(1.-.22*zone(s,8391,8411,8423,8442));
  const k=p.length/3,y=roadY(s)-.052*(a/3.7)**2-.11*soft+.022;
  fade.push(1.-smooth(2.93,3.69,Math.abs(a)+.19*(q-.5)));p.push(x,y,-s);uv.push(a*.41+.052*q,s*.33);const wheel=Math.exp(-((Math.abs(a)-1.3)**2)/.18),l=.94+.19*q-.17*wheel;
  c.push(l*.87,l*.91,l*.94);if(i&&j){const n=d.length;ix.push(k-n-1,k-n,k,k-n-1,k,k-1);}
 }}const g=geometry(p,c,ix,uv);g.setAttribute("shoulderAlpha",new T.Float32BufferAttribute(fade,1));const m=new T.Mesh(g,lakeRoadSkin);m.renderOrder=-1;m.receiveShadow=true;basinRoute.add(m);
}
const templeBounce=new T.DirectionalLight(0xffe2c1,.92);templeBounce.position.set(28,39,22);basinScene.add(templeBounce);
const basinFill=new T.HemisphereLight(0xc3ceec,0xb49a83,1.2),basinSun=new T.DirectionalLight(0xffd6a0,2.6),basinHead=new T.SpotLight(0xffdfab,12,46,.38,.64,1.5);
basinSun.castShadow=true;basinSun.shadow.mapSize.set(1536,1536);Object.assign(basinSun.shadow.camera,{near:1,far:250,left:-49,right:49,top:48,bottom:-39});basinSun.shadow.normalBias=.049;basinSun.shadow.bias=-.00039;
basinScene.add(basinFill,basinSun,basinSun.target,basinHead,basinHead.target);basinScene.fog=new T.FogExp2(0xa6a7ab,.0021);
function renderTanba(t,s,offset,cam,target){
 const day=smooth(8138,8392,s),cloud=zone(s,8121,8194,8237,8360);
 basinRoute.position.z=offset;basinOffset.value=offset;basinTime.value=t-1368.;basinDay.value=day;basinLens.value=cloud;
 const en=basinENU(cam.position.x,offset-cam.position.z);basinEye.value.set(en[0],en[1],318.+(cam.position.y-73.08)/basinHeightScale(cam.position.y>73.08?319:317,Math.hypot(cam.position.x-basinGateX,offset-cam.position.z-basinGateS)));
 basinSky.position.copy(cam.position);basinFill.color.set(0x9eb3d7).lerp(new T.Color(0xd4dfeb),day);basinFill.intensity=1.17+.48*day;
 templeBounce.intensity=1.27*zone(s,8365,8399,8452,8482);
 basinSun.color.set(0xe5beaf).lerp(new T.Color(0xffcc88),day);basinSun.intensity=.95+2.0*day-.59*cloud;
 basinSun.position.set(roadX(s)-84,roadY(s)+31,offset-s-68);basinSun.target.position.copy(bike.position);
 basinHead.position.copy(bike.position).add(V(0,.89,-1.));basinHead.target.position.set(roadX(s+17),roadY(s+17),offset-s-17);basinHead.intensity=19+71*(1-day);
 basinScene.fog.density=.00165+.0127*cloud;basinScene.fog.color.set(0x747a90).lerp(new T.Color(0xc5b8a2),day);
 basinScene.add(bike);for(const [o] of contacts)basinScene.add(o);renderer.setRenderTarget(target);renderer.render(basinScene,cam);
 scene.add(bike);for(const [o] of contacts)scene.add(o);
}
