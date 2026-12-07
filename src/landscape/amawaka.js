// Reframe the measured reservoir around its long western inlet. The Y axis of
// the survey grows north, whereas increasing route chainage travels towards -Z.
const lakeScene=new T.Scene(),lakeRoute=new T.Group();
lakeScene.add(lakeRoute);
const lakeTarget=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:true});
const lakeDEM=asoRaster(tex['amawaka-relief']),lakeLevel=1.85, lakeClock={value:0},lakeEvening={value:0};
function lakeMap(x,s){
 const d=s-7940;return [-530+1.45*(.82*x-.572*d),-65+1.45*(.572*x+.82*d)];
}
function lakeLocal(e,n){
 const a=(e+530)/1.45,b=(n+65)/1.45,det=.82**2+.572**2;
 return [(a*.82+b*.572)/det,7940+(-a*.572+b*.82)/det];
}
function lakeBasin(x,s){
 const [e,n]=lakeMap(x,s),h=lakeDEM((e+3650)/7300,(n+2150)/4300);
 return lakeLevel+(h-195)*.68-1.14*(1-smooth(195.1,197.5,h));
}
function lakeGround(x,s){
 const raw=lakeBasin(x,s);
 if(s<7545||s>8273)return raw;
 const axis=roadX(s),dx=x-axis,d=Math.abs(dx),grade=roadY(s);
 const near=grade-.105-.023*Math.min(d,4),creek=-19.+3.6*Math.sin(s*.048);
 const bank=grade+dx*.37+1.9*Math.sin(.033*s+.21*dx)*smooth(3,14,d);
 const shoulder=near+Math.max(-15,Math.min(19,dx*(dx<0?.63:.41)))*smooth(3.2,15,d);
 const folds=3.3*(fractal(x*.063,s*.045)-.48)*smooth(3.5,14,d);
 const approach=mix(near,bank,smooth(3.3,13,d))+folds+8.7*Math.exp(-((dx+38)**2)/240)*zone(s,7618,7661,7733,7790)-2.1*Math.exp(-((dx-creek)**2)/12);
 const invent=zone(s,7545,7628,7751,7814)*(1.-smooth(60,138,d));
 const terrain=mix(raw,approach,invent);
 const shelf=mix(shoulder+folds,near,1-smooth(2.9,6.6,d));
 const merged=mix(terrain,shelf,zone(s,7555,7626,8210,8273)*(1-smooth(6,22,d)));
 const slip=(1-smooth(1.28,3.72,Math.abs(s-8043)))*smooth(2.9,4.4,-dx)*(1-smooth(23.,32.,-dx));
 const stair=mix(grade+.03,lakeLevel+.24,clamp((-dx-3.48)/18.62,0.,1.));
 return mix(merged,stair-.32,slip);
}
const lakeAirLight=new T.HemisphereLight(0xd4dfff,0x706a59,1.18);
const lakeKeyLight=new T.DirectionalLight(0xffd3a6,2.1);
lakeKeyLight.castShadow=true;lakeKeyLight.shadow.mapSize.set(1536,1536);Object.assign(lakeKeyLight.shadow.camera,{left:-43,right:43,top:43,bottom:-39,near:1,far:220});lakeKeyLight.shadow.bias=-.0004;lakeKeyLight.shadow.normalBias=.041;
lakeScene.add(lakeAirLight,lakeKeyLight,lakeKeyLight.target);lakeScene.fog=new T.FogExp2(0x727b91,.00175);
const lakeLamp=new T.SpotLight(0xffdd95,0,54,.38,.63,1.5);lakeScene.add(lakeLamp,lakeLamp.target);
const lakeSkyUniforms={pano:{value:tex.ravine_dawn},eve:lakeEvening};
const lakeSky=new T.Mesh(new T.SphereGeometry(2090,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:lakeSkyUniforms,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform sampler2D pano;uniform float eve;
 void main(){vec3 dr=normalize(d);vec2 at=vec2(fract(.301+atan(dr.z,dr.x)/6.2831853),clamp(.50+asin(clamp(dr.y,-1.,1.))/3.141593,.025,.98));
 vec3 cloud=texture2D(pano,at).rgb;float lum=dot(cloud,vec3(.25,.60,.15));
 vec3 west=normalize(vec3(-.93,.02,-.36));float gl=pow(max(0.,dot(dr,west)),6.);
 float hor=exp(-5.7*abs(dr.y-.03)),high=smoothstep(.02,.55,dr.y);
 vec3 daylight=cloud*vec3(.99,.87,.80)+vec3(.029,.035,.055);
 vec3 dusk=mix(vec3(.115,.20,.355),vec3(.026,.064,.175),high)*(.55+.65*lum)+vec3(.30,.103,.050)*hor+gl*hor*vec3(.39,.167,.064);
 dusk+=vec3(.076,.066,.072)*smoothstep(.42,.89,lum);
 gl_FragColor=vec4(mix(daylight,dusk,.32+.68*eve),1.);}`}));
lakeScene.add(lakeSky);
const lakeLandMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{imagery:{value:tex['amawaka-ortho']},cover:{value:tex['amawaka-canopy']},duff:{value:tex['floor-diffuse']},forest:{value:tex['katanami-crowns']},stone:{value:tex.iwami_granite},eve:lakeEvening,origin:{value:0}},
vertexShader:`attribute float toTrail;varying float roadDist;varying vec3 lp,n;varying vec2 tile;void main(){roadDist=toTrail;lp=position;n=normal;tile=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:'varying float roadDist;varying vec3 lp,n;varying vec2 tile;uniform sampler2D imagery,forest,stone,cover,duff;uniform float eve,origin;'+shaderNoise+`
void main(){vec3 dn=normalize(n);vec3 world=lp+vec3(0.,0.,origin);float dst=length(world-cameraPosition);
 vec3 pic=texture2D(imagery,tile).rgb;float canopy=fb(lp.xz*.031),ro=fb(lp.xz*.095);
 vec3 leaf=texture2D(forest,lp.xz*.023+vec2(.044*canopy)).rgb;
 float trees=clamp(dot(pic,vec3(.28,.57,.15))*2.5,0.,1.);
 vec3 terrain=mix(vec3(.047,.091,.075),vec3(.191,.236,.137),trees)*(.61+.60*canopy+.58*dot(leaf,vec3(.30,.5,.2)));
 vec3 stoneTone=texture2D(stone,lp.xz*.132+lp.y*.061).rgb;
 float bank=1.-smoothstep(2.4,10.8,lp.y+4.3*(ro-.45));
 terrain=mix(terrain,vec3(.135,.119,.115)+stoneTone*.46,.85*bank);
 vec2 en=vec2(tile.x*7300.-3650.,(1.-tile.y)*4300.-2150.);
 vec2 localMap=(en+vec2(2040.,1440.))/vec2(3270.,2810.);localMap.y=1.-localMap.y;
 vec3 aerial=texture2D(cover,clamp(localMap,0.,1.)).rgb;
 float present=smoothstep(.0,.04,min(min(localMap.x,localMap.y),min(1.-localMap.x,1.-localMap.y)));
 float weave=fb(lp.xz*.241);
 vec3 browse=vec3(.008,.016,.018)+min(aerial,vec3(.14))*vec3(1.29,1.42,1.32)+.012*weave;
 vec3 litter=texture2D(duff,lp.xz*.236+.031*ro).rgb;
 vec3 gravel=texture2D(stone,lp.xz*.49+lp.y*.11).rgb;
 float waterline=1.-smoothstep(3.7,9.8,lp.y+ro*2.3);
 vec3 close=mix(vec3(.008,.016,.013)+litter*vec3(.46,.50,.43)*(.79+.41*ro),vec3(.011,.015,.019)+gravel*vec3(.26,.30,.33),waterline);
 terrain=mix(terrain,browse,present*.93);
 terrain=mix(terrain,close,(1.-smoothstep(23.,100.,dst))*.94);
 float edge=(1.-smoothstep(3.2+ro*.5,4.85+1.85*ro,abs(roadDist)))*(1.-smoothstep(65.,145.,dst));
 vec3 shoulder=vec3(.025,.022,.023)+gravel*vec3(.105,.099,.103)+litter*.034;
 terrain=mix(terrain,shoulder,edge*.94);
 // Compress bright patches in the ortho canopy as the far bank moves into blue-hour shadow.
 float place=smoothstep(42.,153.,dst)*smoothstep(2.2,7.1,lp.y);
 float forestLuma=dot(terrain,vec3(.30,.55,.15));
 vec3 brush=vec3(.023,.032,.029)+vec3(.035,.040,.036)*(1.-exp(-7.*forestLuma))+.005*(weave-.5);
 terrain=mix(terrain,brush,place*(.67+.23*eve));
 float incidence=dot(dn,normalize(vec3(-.82,.39,-.28)));
 terrain*=.51+.86*max(0.,incidence);
 terrain=mix(terrain,terrain*vec3(.60,.69,1.00)+vec3(.003,.008,.017),eve*.93);
 float mist=1.-exp(-dst*(.00049+eve*.00021));vec3 haze=mix(vec3(.33,.37,.42),vec3(.151,.177,.239),eve);
 gl_FragColor=vec4(mix(terrain,haze,mist),1.);}`});
{
 const p=[],uv=[],ix=[],trail=[];
 // Make one watertight mesh across the banks. A denser inner grid follows the road,
 // and the step increases towards the far skyline.
 const across=[-2190,-1920,-1750,-1600];for(let x=-1500;x< -160;x+=12)across.push(x);
 for(let x=-160;x<=160;x+=2)across.push(x);for(let x=170;x<1460;x+=14)across.push(x);
 across.push(1510,1740,1940,2220);
 const stations=[];for(let s=6030;s<7510;s+=13)stations.push(s);
 for(let s=7510;s<8290;s+=2)stations.push(s);for(let s=8290;s<=9900;s+=13)stations.push(s);
 for(let i=0;i<stations.length;i++){const s=stations[i],origin=s>7500&&s<8300?roadX(s)*zone(s,7508,7560,8235,8290):0;
 for(let j=0;j<across.length;j++){const x=across[j]+origin*(1-smooth(35,160,Math.abs(across[j]))),k=p.length/3;
 trail.push(s>=7582&&s<=8232?x-roadX(s):999);const [e,n]=lakeMap(x,s);p.push(x,lakeGround(x,s),-s);uv.push((e+3650)/7300,1.-(n+2150)/4300);
 if(i&&j){const l=across.length;ix.push(k-l-1,k-l,k,k-l-1,k,k-1);}
 }}
 const g=geometry(p,null,ix,uv);g.setAttribute("toTrail",new T.Float32BufferAttribute(trail,1));const o=new T.Mesh(g,lakeLandMat);lakeRoute.add(o);
}
const lakeRoadSkin=new T.MeshStandardMaterial({map:tex.daisen_gravel,normalMap:tex.daisen_gravel_n,normalScale:new T.Vector2(.47,.47),color:0xaeab9c,roughness:.91,vertexColors:true});
{
 lakeRoadSkin.transparent=true;lakeRoadSkin.depthWrite=true;
 lakeRoadSkin.onBeforeCompile=sh=>{
  sh.vertexShader='attribute float shoulderAlpha;varying float edgeCoverage;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n edgeCoverage=shoulderAlpha;');
  sh.fragmentShader='varying float edgeCoverage;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float neutral=dot(diffuseColor.rgb,vec3(.299,.587,.114));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(neutral*.98,neutral,neutral*1.035),.68)+vec3(.018,.018,.02);
   diffuseColor.a*=smoothstep(.05,.9,edgeCoverage);`);
 };
 const p=[],uv=[],col=[],ix=[],fade=[],edges=[-3.75,-3.52,-3.27,-2.8,-1.82,-.87,.0,.89,1.8,2.83,3.28,3.51,3.76];
 for(let i=0;i<=650;i++){const s=7582+i;for(let j=0;j<edges.length;j++){
 const d=edges[j],grade=roadY(s),q=fractal(s*.137,d*.77),shoulder=smooth(2.98,3.75,Math.abs(d)),w=d+shoulder*(q-.50)*.64,x=roadX(s)+w,k=p.length/3;
 const track=Math.exp(-((Math.abs(d)-1.34)**2)/.22),light=.80-.215*track-.055*shoulder+.21*q;
 fade.push(1-smooth(3.05,3.74,Math.abs(d)+.22*(q-.5)));p.push(x,grade+.013-.043*(w/3.75)**2-.067*shoulder,-s);col.push(light*(.90+shoulder*(q-.52)*.46),light*(.88-shoulder*.09),light*(.85-shoulder*.15));
 uv.push(w*.38+.042*q,s*.32);if(i&&j){const l=edges.length;ix.push(k-l-1,k-l,k,k-l-1,k,k-1);}
 }}
 const g=geometry(p,col,ix,uv);g.setAttribute("shoulderAlpha",new T.Float32BufferAttribute(fade,1));const o=new T.Mesh(g,lakeRoadSkin);o.renderOrder=-1;o.receiveShadow=true;lakeRoute.add(o);
}
const lakeWater=new Reflector(new T.PlaneGeometry(4050,4050),{clipBias:.0018,textureWidth:848,textureHeight:464,multisample:0,color:0xffffff});
lakeWater.rotation.x=-Math.PI/2;lakeWater.position.set(0,lakeLevel,-7940);lakeRoute.add(lakeWater);
{
 const mat=lakeWater.material;
 Object.assign(mat.uniforms,{tick:lakeClock,eve:lakeEvening,anchor:{value:0}});
 mat.vertexShader='varying vec3 worldp;\n'+mat.vertexShader.replace('vUv = textureMatrix','worldp=(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix');
 mat.fragmentShader='varying vec3 worldp;uniform float tick,eve,anchor;\n'+shaderNoise+`
 uniform sampler2D tDiffuse;varying vec4 vUv;
 void main(){vec2 p=worldp.xz-vec2(0,anchor);vec3 ray=normalize(worldp-cameraPosition);
 float phase=.84*p.y+.48*p.x+tick*.93;float rip=sin(phase+.58*sin(p.x*.13-tick*.61))+.44*sin(p.y*2.1-.78*p.x+tick*1.7);
 float gust=fb(p*.031+vec2(tick*.011,0.));float d=length(worldp-cameraPosition);
 vec2 uv=vUv.xy/vUv.w;float amp=(.0008+.0021*gust)*(.55+.45*exp(-d*.009));
 vec3 reflected=texture2D(tDiffuse,clamp(uv+amp*vec2(.46*sin(p.x*.23+tick*.28),rip/(1.+.22*fwidth(phase))),.0008,.9992)).rgb;
 float fres=.27+.68*pow(1.-max(0.,-ray.y),2.);
 vec3 deep=mix(vec3(.047,.125,.131),vec3(.027,.061,.098),eve);
 vec3 c=mix(deep,reflected,fres*.87)+vec3(.0017,.0030,.0046)*rip*gust/(1.+.035*fwidth(phase)*fwidth(phase));
 gl_FragColor=vec4(c,1.);}`;
}

