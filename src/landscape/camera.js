// Flatten repeated architectural detail into spatially culled instance batches, keeping the reflective surfaces independent.
layer.updateWorldMatrix(true, true);
const buckets = new Map(),
  surfaces = [];
layer.traverse((o) => {
  if (!o.isMesh) return;
  const m = o.material,
    g = o.geometry;
  if (
    m === roadMat ||
    m === waterMat ||
    m === terrainM ||
    m === cascadeMat ||
    continuationMaterials.has(m) ||
    m === islandRock
  ) {
    surfaces.push([g, m, o.matrixWorld.clone()]);
    return;
  }
  const pose = new T.Matrix4();
  const count = o.isInstancedMesh ? o.count : 1;
  for (let i = 0; i < count; i++) {
    if (o.isInstancedMesh) {
      o.getMatrixAt(i, pose);
      pose.premultiply(o.matrixWorld);
    } else pose.copy(o.matrixWorld);
    const e = pose.elements;
    const key = [
      Math.floor(e[14] / 40),
      Math.floor(e[12] / 42),
      m.uuid,
      g.uuid,
    ].join(":");
    if (!buckets.has(key)) buckets.set(key, [g, m, []]);
    buckets.get(key)[2].push(pose.clone());
  }
});
layer.clear();
for (let [g, m, poses] of buckets.values()) {
  const o = new T.InstancedMesh(g, m, poses.length);
  poses.forEach((a, i) => o.setMatrixAt(i, a));
  o.castShadow = m !== chok && !m.transparent;
  o.receiveShadow = true;
  o.computeBoundingSphere();
  const center = o.boundingSphere.center;
  let reach = 215;
  if (m === meadowMat || ears.includes(g)) reach = 54;
  if (crops.includes(g)) reach = 105;
  if (bambooForms.includes(g)) reach = 82;
  if (crowns.includes(g)) reach = 120;
  if (m === forestMaterial && reach === 215) reach = 140;
  if (mapleColors.includes(m)) reach = 90;
  o.userData.routeCull = [center.x, center.z, reach + o.boundingSphere.radius];
  layer.add(o);
}
for (const [g, m, matrix] of surfaces) {
  const o = mesh(g, m);
  o.applyMatrix4(matrix);
  if(m===gateRock)o.castShadow=true;
  o.receiveShadow = true;
}
const scenery = [layer];
for (let k of [-1, 1]) {
  const o = layer.clone(true);
  o.position.z = -L * k;
  scene.add(o);
  scenery.push(o);
}
const reflecting = [];
for (let group of scenery)
  group.traverse((o) => {
    if (
      o.material === jointWater || o.material === ashGlass || o.material === roadMat ||
      o.material === waterMat ||
      o.material === pearlSea || o.material === emeraldCurrent || o.material === outerMoatWater || o.material === nohWater || o.material === springWater || o.material === gardenWater || o.material === bayWater || o.material === poolMat || o.material === swiftWater
    )
      reflecting.push(o);
  });
const reflect = lookingGlass.onBeforeRender;
lookingGlass.onBeforeRender = function (...args) {
  for (const o of reflecting) o.visible = false;
  reflect.apply(this, args);
  for (const o of reflecting) o.visible = true;
  wetShader.rm.value
    .copy(this.material.uniforms.textureMatrix.value)
    .multiply(this.matrixWorld.clone().invert());
};
const lampLights = Array.from({ length: 8 }, () => {
  const a = new T.PointLight(0xffa363, 14, 12, 1.9);
  scene.add(a);
  return a;
});
const lampWorld = [-1, 0, 1].flatMap((k) =>
  glowPoints.map((p) => V(p[0], p[1], p[2] - k * L)),
);
const motes = [];
const rParticles = rng(24431);
for (let i = 0; i < 175; i++) {
  const g = i < 44 ? leafG : plane;
  const m =
    i < 44
      ? mapleColors[i % 7]
      : new T.MeshBasicMaterial({
          color: 0xd2bca7,
          transparent: true,
          opacity: 0.34,
          side: T.DoubleSide,
          depthWrite: false,
        });
  let o = mesh(g, m, scene);
  let data = {
    o,
    offset: rParticles() * 83,
    sway: rParticles() * TAU,
    lane: (rParticles() - 0.5) * 19,
    size: i < 44 ? 0.044 + 0.052 * rParticles() : 0.008 + 0.019 * rParticles(),
    high: rParticles() * 6,
  };
  motes.push(data);
}
const film = new T.WebGLRenderTarget(16, 16, {
  type: T.HalfFloatType,
  samples: 2,
});
film.depthTexture = new T.DepthTexture(16, 16, T.UnsignedIntType);
film.depthTexture.format = T.DepthFormat;
const small = new T.WebGLRenderTarget(16, 16, {
    type: T.HalfFloatType,
    depthBuffer: false,
  }),
  bloom = new T.WebGLRenderTarget(16, 16, {
    type: T.HalfFloatType,
    depthBuffer: false,
  });
const postScene = new T.Scene(),
  postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fullVert = `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const bloomMat = new T.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    source: { value: null },
    stepUV: { value: new T.Vector2() },
    thresh: { value: 1 },
  },
  vertexShader: fullVert,
  fragmentShader: `varying vec2 st;uniform sampler2D source;uniform vec2 stepUV;uniform float thresh;vec3 sampleL(vec2 p){vec3 c=texture2D(source,p).rgb;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))return vec3(0.);c=min(c,vec3(32.));float l=dot(c,vec3(.30,.57,.13));return c*mix(1.,smoothstep(.81,1.7,l),thresh);}void main(){vec3 c=sampleL(st)*.18;for(int i=0;i<12;i++){float a=float(i)*2.39996;vec2 off=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*stepUV;c+=sampleL(st+off)*.06833;}gl_FragColor=vec4(c,1.);}`,
});
const composite = new T.ShaderMaterial({
  glslVersion: T.GLSL3,
  depthWrite: false,
  depthTest: false,
  uniforms: {
    rangeForPassage:{value:0},
    frame: { value: film.texture },
    lakeFrame:{value:null},lakeMix:{value:0},lakeAir:{value:0},landPeriod:{value:L},landOffset:{value:0},forestFrame:{value:forestTarget.texture},forestMix:{value:0},kitaFrame:{value:kitaTarget.texture},kitaMix:{value:0},bayFrame:{value:bayTarget.texture}, bayAmount:{value:0}, bayOrigin:{value:0},
    coastSkyPhoto: {value:tex.ravine_dawn},
    depthMap: { value: film.depthTexture },
    bloom: { value: bloom.texture },
    ns: { value: volume },
    tm: { value: 0 },
    center: { value: new T.Vector2() },
    curve: { value: 0 },
    aspect: { value: 1 },
    inversePV: { value: new T.Matrix4() },
    eye: { value: V(0, 0, 0) },
    pixel: { value: new T.Vector2() },
    sunDir: { value: shaft },
    lastPV: { value: new T.Matrix4() },
    actor: { value: V(0, 0, 0) },
    shutter: { value: 0 },
  },
  vertexShader: `out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:
    `in vec2 st;out vec4 frag;uniform sampler2D frame,depthMap,bloom,coastSkyPhoto,bayFrame;uniform sampler2D kitaFrame,forestFrame;uniform sampler2D lakeFrame;uniform float lakeMix,lakeAir;uniform float forestMix,landPeriod,landOffset;uniform float kitaMix,bayAmount,bayOrigin;uniform float curve,aspect,tm;uniform vec2 center,pixel;uniform vec3 eye,sunDir;uniform mat4 inversePV,lastPV;uniform vec3 actor;uniform float shutter,rangeForPassage;` +
    vn +
    `
float hash21(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec3 filmic(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=st-center;vec2 fa=max(center,1.-center)*vec2(aspect,1.);
float r2=dot(d*vec2(aspect,1.),d*vec2(aspect,1.))/dot(fa,fa);vec2 uv=center+d*(1.+curve*r2)/(1.+curve);
float depth=texture(depthMap,uv).r;vec4 w=inversePV*vec4(uv*2.-1.,depth*2.-1.,1.);
vec3 dir=normalize(w.xyz/w.w-eye);float maxD=min(length(w.xyz/w.w-eye),210.);
vec3 worldP=w.xyz/w.w;vec4 previous=lastPV*vec4(worldP,1.);vec2 was=previous.xy/previous.w*.5+.5;vec2 vel=(uv-was)*shutter;
 float coc=clamp((1./max(.28,length(worldP-eye))-1./max(2.7,length(actor-eye)))*9.4,0.,4.1);float staticObject=smoothstep(1.05,1.75,length(worldP-actor));vel*=staticObject*(1.-smoothstep(.9995,.99995,depth));float mag=length(vel/pixel);if(mag>27.)vel*=27./mag;
 vec3 col=vec3(0.);float sum=0.;for(int j=0;j<7;j++){float u=float(j)/6.-.5;float aa=float(j)*2.399963;vec2 aperture=vec2(cos(aa),sin(aa))*sqrt(abs(u)*1.6)*pixel*coc;vec2 uq=uv+u*vel+aperture;float dep=texture(depthMap,uq).r;float weight=1.-smoothstep(.001,.007,abs(dep-depth));vec3 tap=texture(frame,uq).rgb;if(!any(isnan(tap))&&!any(isinf(tap))){col+=tap*weight;sum+=weight;}}if(sum<.001){vec3 tap=texelFetch(frame,clamp(ivec2(uv*vec2(textureSize(frame,0))),ivec2(0),textureSize(frame,0)-1),0).rgb;col=any(isnan(tap))||any(isinf(tap))?vec3(.24,.175,.119):tap;sum=1.;}col/=sum;float tr=1.;vec3 ins=vec3(0.);
float hash=hash21(floor(st/pixel));for(int i=0;i<16;i++){
 float dist=(float(i)+.35+.30*hash)/16.*maxD;vec3 p=eye+dist*dir;float h=p.y;
 float spatial=fb3(vec3(p.x*.038+tm*.014+26.,h*.113+9.,p.z*.031-tm*.007));
 float low=exp(-.5*pow((h+5.50)/3.2,2.))*smoothstep(.26,.65,spatial)*.033;
 float high=exp(-.5*pow((h-3.7)/2.15,2.))*smoothstep(.51,.72,spatial)*.0037;
 float shelf=smoothstep(19.,61.,-p.x)*exp(-.5*pow((h-17.)/5.4,2.))*smoothstep(.33,.65,spatial)*.019;float wisps=smoothstep(19.,55.,-p.x)*exp(-.5*pow((h-32.)/3.6,2.))*smoothstep(.44,.67,spatial)*.010;float stn=mod(-eye.z+landOffset,landPeriod);float valley=smoothstep(18.,45.,-p.x)*smoothstep(30.,60.,stn)*(1.-smoothstep(132.,166.,stn));
 float body=exp(-.5*pow((h-11.3)/4.4,2.))*smoothstep(.38,.64,fb3(vec3(p.x*.055+tm*.012,h*.13,p.z*.026+18.)))*.021*valley;
 float grove=smoothstep(167.,190.,stn)*(1.-smoothstep(221.,240.,stn));float ray=smoothstep(.51,.67,fb3(vec3((p.x+h*.65)*.37,1.6,(p.z+h*.24)*.12)))*grove*.0064*exp(-.13*abs(h-7.));
 low*=1.-.75*smoothstep(1853.,1892.,stn)*(1.-smoothstep(2053.,2088.,stn));
 float lakeShore=smoothstep(2063.,2124.,stn)*(1.-smoothstep(2269.,2311.,stn));
 low*=1.-lakeShore*(.91-.26*smoothstep(46.,100.,dist));
 wisps*=1.-.37*lakeShore;
 float castleMist=smoothstep(2455.,2516.,stn)*(1.-smoothstep(2643.,2703.,stn));
 float strata=exp(-.5*pow((h-7.6)/3.4,2.))*smoothstep(.25,.66,fb3(vec3(p.x*.040+tm*.008,h*.15+7.,p.z*.043-tm*.012)));
 low+=.071*castleMist*smoothstep(7.,31.,-p.x)*strata;
 low*=1.-.74*smoothstep(2610.,2650.,stn)*(1.-smoothstep(2712.,2752.,stn))*(1.-smoothstep(48.,119.,dist));
 float slot=smoothstep(2685.,2753.,stn)*(1.-smoothstep(2940.,2980.,stn));
 low*=1.-.89*slot;high*=1.-.76*slot;shelf*=1.-.83*slot;wisps*=1.-.87*slot;
 float spray=exp(-.5*pow((h+5.9)/2.3,2.))*smoothstep(.31,.68,spatial);
 low+=.021*slot*spray;
 float lightGap=smoothstep(.50,.66,fb3(vec3((p.x+.72*p.y)*.090,2.4,(-p.z+.38*p.y)*.062)));
 float openingBand=exp(-.5*pow((p.z+2840.-.55*p.y-.23*p.x)/20.,2.));
 float shaftH=exp(-.5*pow((h-5.)/10.,2.));
 ins+=tr*slot*lightGap*shaftH*openingBand*maxD/16.*vec3(.0041,.00260,.0009);
 float seaSpace=smoothstep(2910.,2965.,stn)*(1.-smoothstep(3614.,3676.,stn));
 low*=1.-.92*seaSpace;high*=1.-.93*seaSpace;shelf*=1.-.96*seaSpace;wisps*=1.-.94*seaSpace;
 float basinAir=smoothstep(3636.,3700.,stn)*(1.-smoothstep(3949.,4022.,stn));
 shelf*=1.-.82*basinAir;wisps*=1.-.77*basinAir;high*=1.-.31*basinAir;
 float openGrass=smoothstep(4178.,4233.,stn)*(1.-smoothstep(4408.,4470.,stn));
 low*=1.-.96*openGrass;high*=1.-.93*openGrass;shelf*=1.-.984*openGrass;wisps*=1.-.97*openGrass;
 float limestoneAir=smoothstep(4589.,4645.,stn)*(1.-smoothstep(4806.,4854.,stn));
 low*=1.-.98*limestoneAir;high*=1.-.98*limestoneAir;shelf*=1.-.997*limestoneAir;wisps*=1.-.995*limestoneAir;
 if(limestoneAir>.001){
  float ps=mod(-p.z+landOffset,landPeriod);
  float well=exp(-pow((ps-4751.8+.31*(h-13.))/3.15,2.)-pow((p.x+16.5+.37*(h-13.))/3.12,2.));
  float mouth=exp(-pow((ps-4647.+.41*h)/8.8,2.)-pow((p.x+9.7-.22*h)/8.1,2.));
  ins+=tr*maxD/16.*limestoneAir*(.52+.46*spatial)*(vec3(.011,.015,.019)*well+vec3(.0042,.0064,.0079)*mouth);
 }
 float duneAir=smoothstep(4798.,4856.,stn)*(1.-smoothstep(5332.,5391.,stn));
 low*=1.-.994*duneAir;high*=1.-.995*duneAir;shelf*=1.-.999*duneAir;wisps*=1.-.999*duneAir;
 float mountainStream=smoothstep(5306.,5382.,stn)*(1.-smoothstep(5738.,5810.,stn));
 low*=1.-.92*mountainStream;high*=1.-.84*mountainStream;shelf*=1.-.97*mountainStream;wisps*=1.-.91*mountainStream;
 float alpineSky=smoothstep(5680.,5780.,stn)*(1.-smoothstep(6100.,6204.,stn));
 low*=1.-.98*alpineSky;high*=1.-.97*alpineSky;shelf*=1.-.99*alpineSky;wisps*=1.-.98*alpineSky;
 float riverSky=smoothstep(6055.,6140.,stn)*(1.-smoothstep(6380.,6425.,stn));
 low*=1.-.91*riverSky;high*=1.-.90*riverSky;shelf*=1.-.96*riverSky;wisps*=1.-.90*riverSky;
 float capeSky=smoothstep(6360.,6455.,stn)*(1.-smoothstep(6808.,6861.,stn));
 float woodSky=smoothstep(6804.,6863.,stn)*(1.-smoothstep(7688.,7755.,stn));capeSky=max(capeSky,woodSky);low*=1.-.97*capeSky;high*=1.-.96*capeSky;shelf*=1.-.99*capeSky;wisps*=1.-.96*capeSky;
 float coldHall=smoothstep(4046.,4078.,stn)*(1.-smoothstep(4161.,4190.,stn));
 float mapleAir=smoothstep(4368.,4415.,stn)*(1.-smoothstep(4590.,4664.,stn));
 low*=1.-.91*mapleAir;high*=1.-.92*mapleAir;shelf*=1.-.98*mapleAir;wisps*=1.-.96*mapleAir;
 if(coldHall>.0){
  float stationP=mod(-p.z+landOffset,landPeriod);
  float beamAxis=(stationP-4113.8)+.65*(h-6.);
  float beam=exp(-beamAxis*beamAxis/14.)*exp(-pow((p.x+7.-.49*h)/12.,2.));
  float moat=exp(-pow(((stationP-4136.)-.16*h)/5.0,2.))*exp(-pow((p.x+15.-.39*h)/8.,2.));
  ins+=tr*coldHall*maxD/16.*(vec3(.018,.026,.029)*beam+vec3(.008,.013,.018)*moat)*(.5+.57*spatial);
 }
 float ext=1.-exp(-(low+high+shelf+wisps+body+ray)*maxD/16.);vec3 tint=mix(vec3(.37,.396,.48),vec3(.90,.59,.39),pow(max(dot(dir,sunDir),0.),3.));float sp=mod(-eye.z+landOffset,landPeriod);float night=smoothstep(336.,427.,sp)*(1.-smoothstep(741.,836.,sp));night=max(night,smoothstep(2048.,2140.,sp)*(1.-smoothstep(2272.,2321.,sp))*.87);tint=mix(tint,vec3(.16,.205,.30),night);
 tint+=vec3(.45,.33,.12)*grove*smoothstep(.0010,.0053,ray);ins+=tr*ext*tint;tr*=1.-ext;
 }
 col=mix(col*tr+ins,col,lakeAir);
 if(kitaMix>.00001)col=mix(col,texture(kitaFrame,uv).rgb,kitaMix);
 if(forestMix>.00001)col=mix(col,texture(forestFrame,uv).rgb,forestMix);
 if(bayAmount>.0001&&dir.x<-.045){
  float gate=max(0.,(bayOrigin-eye.x)/dir.x),range=length(worldP-eye);
  float mask=smoothstep(gate+2.2,gate+17.8,range)*smoothstep(.045,.165,-dir.x)*bayAmount;
  if(mask>.001){vec3 distant=texture(bayFrame,uv).rgb;col=mix(col,distant,mask);}
 }
 if(lakeMix>.00001)col=mix(col,texture(lakeFrame,uv).rgb,lakeMix);
 float story=mod(-eye.z+landOffset,landPeriod);
 float northMist=smoothstep(5775.,5853.,story)*(1.-smoothstep(6032.,6096.,story));
 if(northMist>.001){
  vec3 ray=normalize(worldP-eye);float range=min(520.,length(worldP-eye));float vapor=0.;
  for(int j=0;j<14;j++){
   vec3 at=eye+ray*(float(j)+.5)*range/14.;float sta=mod(-at.z+landOffset,landPeriod)-5978.;
   float crest=exp(-pow((at.x+213.)/68.,2.)-pow(sta/119.,2.));
   float altitude=112.+.095*sta+4.8*sin(sta*.048);
   float veil=exp(-pow((at.y-altitude)/6.7,2.));
   float cloud=fb3(vec3(at.x*.044+tm*.021,at.y*.082,sta*.047-tm*.010));
   vapor+=crest*veil*smoothstep(.40,.69,cloud)*range*.00054;
  }
  col=mix(col,vec3(.49,.55,.585),northMist*(1.-exp(-vapor)));
 }
 float maritime=smoothstep(2926.,2984.,story)*(1.-smoothstep(3615.,3674.,story));
 float distant=length(worldP-eye);
 if(maritime>.001 && depth<.99997 && distant>87.){
   vec3 ray=normalize(worldP-eye);
   vec2 coord=vec2(fract(.767+atan(ray.x,-ray.z)/6.2831853),clamp(.49+asin(clamp(ray.y,-1.,1.))/3.14159265,.02,.985));
   vec3 airSea=texture(coastSkyPhoto,coord).rgb*vec3(.84,.99,1.12);
   float sunFace=max(0.,dot(ray,normalize(vec3(-.83,.065,-.56))));
   airSea=mix(airSea,vec3(1.03,.50,.239),exp(-9.*abs(ray.y-.047))*(.21+.38*pow(sunFace,7.)));
   airSea+=vec3(.67,.286,.08)*pow(sunFace,76.)+vec3(1.10,.47,.12)*pow(sunFace,1350.);
   airSea=mix(airSea,vec3(.30,.39,.405),.39*(1.-smoothstep(-.06,.013,ray.y)));
   float paddyAir=smoothstep(3160.,3224.,story)*(1.-smoothstep(3400.,3457.,story));
   col=mix(col,airSea,maritime*mix(smoothstep(87.,221.,distant),smoothstep(99.,325.,distant),paddyAir)*.997);
 }
 float fallLight=smoothstep(2694.,2760.,story)*(1.-smoothstep(2934.,2985.,story));
 float density=dot(col,vec3(.24,.63,.13));
 float inGrotto=smoothstep(4637.,4659.,story)*(1.-smoothstep(4770.,4793.,story));
 col*=mix(vec3(1.),mix(vec3(.67,.74,.81),vec3(1.06,1.03,.96),smoothstep(.035,.29,density)),inGrotto);
 col=mix(col,col*mix(vec3(.70,.83,.87),vec3(1.14,1.065,.975),smoothstep(.035,.68,density)),.71*fallLight);
 col+=texture(bloom,uv).rgb*vec3(.22,.17,.13);
 col*=1.-.22*pow(clamp(length((st-.5)*vec2(1.2,1.)),0.,1.),1.36);
 col=mix(vec3(dot(col,vec3(.28,.60,.12))),col,.92);col=filmic(max(vec3(0.),col)*.85);
 col=pow(col,vec3(1./2.2));col+=vec3((hash-.5)*.011);float sight=.5+.5*clamp((eye.z-worldP.z)/72.,-1.,1.);frag=vec4(col,mix(1.,sight,rangeForPassage));}`,
});
const screen = mesh(new T.PlaneGeometry(2, 2), composite, postScene);
let priorTime = NaN,
  priorStation = 0;
const oldPV = new T.Matrix4();
const travelRate = 5.85,
  initialStation = 7.2;
// The two half-cosine speed ramps meet with matching speed at the lap boundary.
const surgeSpan=8, surgeSpeed=7.1;
const gateBoost=3.8;
function integratedEase(t,start,width){
  const d=t-start,u=clamp(d/width,0,1);
  return width*(u*u*u-.5*u*u*u*u)+Math.max(0,d-width);
}
function gateDistance(t){return gateBoost*(integratedEase(t,20.5,2.5)-integratedEase(t,28,3));}
const lapSeconds=(routeLength-surgeSpeed*surgeSpan-gateDistance(32))/travelRate;
const stepLength=.25;
const chainage=[0];
for(let i=1;i<=routeLength/stepLength;i++){
  const s=i*stepLength, p=s-stepLength;
  chainage.push(chainage[i-1]+Math.hypot(stepLength,roadX(s)-roadX(p),roadY(s)-roadY(p)));
}
function rollingDistance(station){
  const sample=wrap(station,routeLength)/stepLength, i=Math.floor(sample);
  return Math.floor(station/routeLength)*chainage.at(-1)+mix(chainage[i],chainage[i+1],sample-i);
}
function startBoost(u) {
  const q=clamp(u,0,surgeSpan);
  return surgeSpeed*.5*(q+(surgeSpan/Math.PI)*Math.sin(Math.PI*q/surgeSpan));
}
function distanceAt(t){
  const u=wrap(t,lapSeconds);
  return Math.floor(t/lapSeconds)*routeLength+travelRate*u+gateDistance(u)+startBoost(u)+startBoost(surgeSpan)-startBoost(lapSeconds-u);
}
function rideSpeed(t){
  const u=wrap(t,lapSeconds),q=Math.min(u,lapSeconds-u,surgeSpan);
  return travelRate+gateBoost*(smooth(20.5,23,u)-smooth(28,31,u))+surgeSpeed*.5*(1+Math.cos(Math.PI*q/surgeSpan));
}
let userWidth = 0,
  orbit = 0,
  elev = 0,
  playing = true,
  sec = 0;
function resize(w, h) {
  renderer.setSize(w, h, false);
  film.setSize(w, h);bayTarget.setSize(w,h);kitaTarget.setSize(w,h);forestTarget.setSize(w,h);lakeTarget.setSize(w,h);
  small.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
  bloom.setSize(Math.max(2, w >> 3), Math.max(2, h >> 3));
  camera.aspect = w / h;
  composite.uniforms.aspect.value = w / h;
  composite.uniforms.pixel.value.set(1 / w, 1 / h);
}
function draw(t, overrideWidth) {
  renderer.info.autoReset = false;
  renderer.info.reset();
  const station = handRide ? handBike.station : initialStation + distanceAt(t),
    s = wrap(station, routeLength),
    x = handRide ? handBike.x : roadX(s),
    base = roadY(s),
    heading = handRide ? handBike.yaw : axis(s);
  if(handRide)t=handClock;
  const globalZ = -Math.floor(station / routeLength) * routeLength;
  scenery[0].position.z = globalZ-(s>9640?2352:s>9060?1836:s>8590?1368:s>8135?912:s>7600?456:0);
  scenery[1].position.z = globalZ + L;
  scenery[2].position.z = globalZ - (s>9640?routeLength:s>9060?9204:s>8590?8736:s>8135?8280:s>7600?7824:L);
  for (const cell of scenery) {
    const localZ = globalZ - s - cell.position.z;
    cell.visible = localZ < 235 && localZ > -L - 235;
    if (!cell.visible) continue;
    for (const item of cell.children) {
      const b = item.userData.routeCull;
      if (b)
        item.visible =
          Math.abs(b[1] - localZ) < b[2] + 14 &&
          (b[0] - x) ** 2 + (b[1] - localZ) ** 2 < (b[2] + 14) ** 2;
    }
  }
  const yawAxis = V(0, 1, 0),
    pitch = Math.atan((roadY(s + 0.18) - roadY(s - 0.18)) / 0.36);
  bike.position.set(x, base + 0.042, globalZ - s);
  const speed=handRide?handBike.speed:rideSpeed(t);
  const bend=(axis(s+1.15)-axis(s-1.15))/2.3;
  const aheadBend=(axis(s+2.85)-axis(s+.55))/2.3;
  const bank=handRide?handBike.bank:clamp(Math.atan(speed*speed*bend/9.81),-.29,.29);
  const tuck=clamp((speed-travelRate)/surgeSpeed,-.4,1);
  bike.rotation.set(pitch,heading,bank,"YXZ");
  poseRide(t,station,speed,tuck,bank,handRide?Math.tan(handBike.steer)/1.43:aheadBend);
  wheels[1].rotation.y=handRide?handBike.steer:0;
  cloakClock.value=t;
  cloakPush.value=bank/.29;
  const windPhase=t*5.1+1.2*(distanceAt(t)-t*travelRate)/surgeSpeed;
  wheels.forEach((w) => (w.rotation.x = -rollingDistance(station) / 0.355));
  contacts.forEach(([o, z]) => {
    let p = V(0, 0, z).applyAxisAngle(yawAxis, heading);
    o.position.set(x + p.x, roadY(s - p.z) + 0.054, globalZ - s + p.z);
    o.rotation.set(-Math.PI / 2 + pitch, 0, heading, "YXZ");
  });
  const fl = scarfGeo.attributes.position;
  for (let j = 0; j <= 20; j++) {
    let u = j / 20;
    for (let k = 0; k < 3; k++)
      fl.setXYZ(
        j * 3 + k,
        .062+(k-1)*.055*(1-.43*u)+.127*u*Math.sin(9*u-t*5.4)+u*u*.19,
        .464-.084*u-.042*(k-1)*u+.087*u*Math.sin(10*u-windPhase),
        -.125+(.82+.14*tuck)*u,

      );
  }
  fl.needsUpdate = true;
  scarfGeo.computeVertexNormals();
  const opening = smooth(23, 58, s) * (1 - smooth(86, 119, s)),
    finale = smooth(135, 151, s) * (1 - smooth(152, 170, s));
  const intimacy = 1 - smooth(8, 30, s);
  const entry = intimacy * smooth(0, 6.5, s);
  const bamboo = zone(s, 174, 192, 226, 242),
    gorge = zone(s, 225, 252, 285, 310),
    farm = zone(s, 302, 327, 371, 398),
    lakeside = zone(s, 380, 411, 481, 507);
  const nohDusk=zone(s,2045,2140,2272,2321);
  const sunset = Math.max(zone(s, 336, 427, 741, 836),.86*nohDusk);
  const tracking = zone(s, 0, 6, 14, 42);
  const fair = zone(s, 497, 511, 584, 613);
  const side =
      1.38 +
      0.61 * entry + 0.85 * tracking + 0.46 * fair +
      2.59 * opening -
      4.25 * finale +
      0.42 * Math.sin(roadPhase(s-912*smooth(8156,8242,s)-456*smooth(8620,8704,s)-468*smooth(9095,9166,s)) * 2) +
      0.37 * bamboo +
      2.2 * gorge +
      2.0 * farm +
      2.6 * lakeside,
    back =
      5.3 -
      2.56 * entry - 2.85 * tracking - 1.9 * fair +
      2.24 * opening +
      6.9 * finale -
      1.05 * bamboo +
      2.45 * gorge +
      3.3 * farm +
      3.15 * lakeside,
    alt =
      1.36 -
      0.18 * entry - 0.36 * tracking + .25 * fair +
      2.49 * opening +
      7.9 * finale -
      0.25 * bamboo +
      1.93 * gorge +
      3.4 * farm +
      2.75 * lakeside;
  const portrait=zone(s,514,534,554,574);
  const crossing=zone(s,581,614,647,675), ferry=zone(s,649,678,711,742);
  const cedarRoad=zone(s,719,743,789,810), redBridge=zone(s,798,820,847,872), hallView=zone(s,866,886,932,960);
  const cliffWalk=zone(s,968,995,1058,1088),wheelView=zone(s,1084,1107,1139,1165);
  const port=zone(s,1146,1194,1263,1294),spit=zone(s,1261,1308,1367,1404);
  const mapleRise=zone(s,1364,1398,1463,1492),overlook=zone(s,1439,1491,1528,1566),gardenWalk=zone(s,1530,1565,1598,1628);
  const frostEntry=zone(s,1601,1635,1670,1696),rockGate=zone(s,1658,1685,1708,1738),spaView=zone(s,1715,1758,1814,1844);
  const snowWeather=zone(s,1601,1669,1830,1867);
  const waterworks=zone(s,1851,1892,1929,1952),underArch=zone(s,1920,1946,1962,1976),plumView=zone(s,1965,1996,2049,2082);
  const reedGate=zone(s,2051,2074,2099,2128),stageView=zone(s,2106,2144,2179,2208),quayView=zone(s,2184,2206,2256,2290);
  const caveRide=zone(s,2264,2285,2319,2342),tallGrove=zone(s,2318,2351,2378,2408),bellView=zone(s,2368,2393,2421,2457);
  const ridgeClimb=zone(s,2467,2498,2526,2554),castleView=zone(s,2504,2554,2586,2624),moatView=zone(s,2601,2645,2681,2724);
  const ravineRide=zone(s,2703,2756,2929,2986),basaltFalls=zone(s,2757,2799,2836,2868),archedCrossing=zone(s,2840,2871,2893,2921);
  const shoreRide=zone(s,2902,2965,3150,3207),tidalView=zone(s,2966,3013,3057,3093),saltView=zone(s,3062,3095,3138,3180);
  const hillRide=zone(s,3132,3212,3382,3453),fieldVista=zone(s,3210,3250,3301,3352),sluiceView=zone(s,3312,3344,3377,3420);
  const capeRide=zone(s,3375,3431,3608,3661),portalView=zone(s,3432,3465,3500,3528),underGate=zone(s,3479,3496,3518,3538),skiffBay=zone(s,3526,3557,3607,3640);
  const inland=zone(s,3602,3680,3953,4036),crest=zone(s,3610,3657,3690,3737),thermal=zone(s,3675,3714,3771,3810),beach=zone(s,3771,3821,3950,4016),lakeReveal=zone(s,3782,3810,3846,3891);
  const forestPass=zone(s,3934,4005,4193,4248),iceVault=zone(s,4049,4087,4152,4191);
  const chamberShot=zone(s,4074,4104,4137,4162);
  const cedarRun=zone(s,7241,7282,7678,7730),ridgeView=zone(s,7290,7337,7371,7410),rootView=zone(s,7472,7524,7552,7594),bankView=zone(s,7378,7436,7455,7490);
  const ridgeRun=zone(s,9048,9098,9620,9681),crestVista=zone(s,9212,9268,9302,9346),stoneView=zone(s,9456,9488,9539,9565);
  const hozuRun=zone(s,8578,8644,9099,9162),spanView=zone(s,8710,8752,8790,8834),pagesView=zone(s,8820,8875,8938,8993),boatView=zone(s,8938,8978,9035,9078);
  const basinRun=zone(s,8105,8161,8644,8690),gateLook=zone(s,8342,8384,8429,8464),overGate=zone(s,8461,8506,8570,8618);
  const lakeRun=zone(s,7639,7698,8161,8215),lakeTurn=zone(s,7733,7806,7923,7980),lampVista=zone(s,7850,7933,8070,8129),landingView=zone(s,8000,8041,8080,8120);
  const kitaRide=zone(s,6804,6863,7284,7328),kitaVista=zone(s,6901,7035,7176,7230),kitaClose=zone(s,7127,7199,7210,7261);
  const bayRide=zone(s,6360,6455,6808,6861),bayReveal=Math.max(zone(s,6458,6553,6684,6732),.79*zone(s,6750,6780,6815,6854)),teaShot=zone(s,6693,6733,6769,6817);
  const riverRide=zone(s,6055,6132,6383,6425),foldShot=zone(s,6158,6224,6278,6335),quayShot=zone(s,6287,6331,6353,6397);
  const northRide=zone(s,5682,5742,6111,6205),northReveal=zone(s,5780,5843,5962,6026),northRib=zone(s,5853,5902,5966,6015);
  const cragRide=zone(s,5304,5363,5738,5824),cragReveal=zone(s,5446,5510,5572,5613),underEaves=zone(s,5542,5571,5585,5626);
  const isletRun=zone(s,5016,5084,5304,5362),stackView=zone(s,5101,5160,5228,5278),backCove=zone(s,5182,5249,5296,5333);
  const duneRide=zone(s,4784,4850,5040,5108),slipFace=zone(s,4869,4914,4943,4968),seaCrest=zone(s,4932,4977,4997,5030);
  const seaTurn=zone(s,4953,4985,5007,5042);
  const karstRide=zone(s,4556,4621,4801,4852),cavern=zone(s,4628,4657,4776,4802);
  const poolView=zone(s,4652,4689,4728,4758),columnView=zone(s,4710,4745,4762,4781);
  const mapleValley=zone(s,4365,4418,4584,4655);
  const twinVista=zone(s,4434,4481,4505,4541),lastVista=zone(s,4506,4539,4563,4600);
  const highland=zone(s,4169,4225,4388,4466),craterShot=zone(s,4220,4280,4310,4369),grassEdge=zone(s,4177,4211,4240,4281);
  const shoulderTurn=zone(s,4248,4310,4322,4370);
  const seaHorizon=Math.max(shoreRide,hillRide,capeRide);
  const shotPhase=(s-228*smooth(1280,1668,s)-228*smooth(1588,1896,s)-228*smooth(1825,2124,s)-228*smooth(2028,2352,s)-228*smooth(2230,2580,s)-228*smooth(2430,2808,s)-228*smooth(2675,3036,s)-228*smooth(2920,3264,s)-228*smooth(3155,3492,s)-228*smooth(3384,3720,s)-456*smooth(3594,4176,s)-228*smooth(3936,4404,s)-228*smooth(4179,4632,s)-228*smooth(4360,4860,s)-228*smooth(4552,5088,s)-228*smooth(4775,5316,s)-228*smooth(5015,5544,s)-456*smooth(5290,6000,s)-456*smooth(5675,6456,s)-456*smooth(6355,6912,s)-(L-6912)*smooth(6789,L,s)-456*smooth(7256,7824,s)-456*smooth(7660,8280,s)-456*smooth(8155,8736,s)-468*smooth(8638,9204,s))/1440;
  const offset=V(mix(side,1.53,portrait)+1.05*Math.sin(portrait*Math.PI)+1.55*crossing+ .85*ferry - .60*bamboo + 2.20*redBridge + 1.5*hallView+2.55*cliffWalk+1.97*wheelView+2.17*port+2.55*spit+.55*mapleRise-.45*overlook-.40*gardenWalk-.57*rockGate+2.19*spaView+2.15*waterworks-.27*underArch+1.27*plumView-.76*reedGate+2.63*stageView+1.22*quayView-.48*caveRide+.50*tallGrove+1.92*bellView+.14*ridgeClimb+2.68*castleView+1.35*moatView,
    mix(alt,1.15,portrait)+elev+3.8*crossing+1.65*ferry-.23*bamboo+2.4*redBridge+1.36*hallView+3.30*cliffWalk+3.32*wheelView+2.10*port+3.92*spit+.19*mapleRise+6.19*overlook+1.99*gardenWalk-.31*rockGate+3.37*spaView+3.35*waterworks-.29*underArch+1.25*plumView+.31*reedGate+2.17*stageView+.96*quayView-.28*caveRide+.62*tallGrove+1.51*bellView+.40*ridgeClimb+3.99*castleView+1.62*moatView,mix(back,-2.85,portrait)+3.9*crossing+1.65*ferry-.57*bamboo-1.06*cedarRoad+2.42*redBridge+1.95*hallView+3.05*cliffWalk+2.70*wheelView+2.15*port+3.38*spit-.34*mapleRise+4.25*overlook+1.38*gardenWalk-.71*rockGate+2.60*spaView+2.35*waterworks-.54*underArch+1.62*plumView-.55*reedGate+2.58*stageView+1.05*quayView-.59*caveRide+.46*tallGrove+1.84*bellView+.43*ridgeClimb+3.48*castleView+1.44*moatView).applyAxisAngle(
    yawAxis,
    heading + orbit,
  );
  offset.add(V(1.55*basaltFalls+1.8*archedCrossing,1.5*ravineRide+2.2*basaltFalls+2.6*archedCrossing,1.7*ravineRide+2.3*basaltFalls).applyAxisAngle(yawAxis,heading+orbit));
  const waterfallPortrait=zone(s,2778,2810,2849,2868);
  offset.lerp(V(5.0,7.1,10.2).applyAxisAngle(yawAxis,orbit*.29),.76*waterfallPortrait);
  // The rail follows the bend behind the bike. Its lateral travel stays inside the carriageway.
  const summitRail=zone(s,2508,2519,2563,2580), ravineRail=zone(s,2771,2789,2846,2867);
  const roadBehind=roadX(s-offset.z), lateral=bike.position.x+offset.x-roadBehind;
  const railOffset=mix(-1.15+1.40*Math.tanh(lateral/3.4),2.14*Math.tanh(lateral/3.0),ravineRail);
  offset.x=mix(offset.x,roadBehind+railOffset-bike.position.x,Math.max(summitRail,ravineRail));
  const coastCamera=V(2.8,5.4-1.52*tidalView,8.9);
  const coastWeight=Math.max(.68*shoreRide,tidalView);
  offset.lerp(coastCamera,coastWeight);
  const safeCoastX=roadX(s-offset.z),shift=bike.position.x+offset.x-safeCoastX;
  offset.x=mix(offset.x,safeCoastX-bike.position.x+2.25*Math.tanh(shift/2.9),coastWeight);
  offset.lerp(V(3.3,6.2+2.25*fieldVista,8.6+2.75*fieldVista),.81*hillRide);
  offset.lerp(V(2.50,3.55,5.86),.56*sluiceView);
  const farmBehind=roadX(s-offset.z),farmOffset=bike.position.x+offset.x-farmBehind;
  offset.x=mix(offset.x,farmBehind-bike.position.x+2.16*Math.tanh(farmOffset/3.1),hillRide);
  offset.multiplyScalar(1.-.22*fieldVista);
  const caveCamera=V(1.71+.62*portalView,2.7+1.63*portalView-.9*underGate,5.15+1.38*portalView-.73*underGate);
  caveCamera.x+=roadX(s-caveCamera.z)-x;
  offset.lerp(caveCamera,.90*capeRide);
  const lookBack=zone(s,3552,3592,3612,3669);
  offset.applyAxisAngle(yawAxis,2.41*lookBack);
  offset.y-=.36*lookBack;
  if(lookBack>0)offset.y=Math.max(offset.y,terrainH(x+offset.x,s-offset.z)-base+1.24);
  const ridgeCamera=V(roadX(s-6.8)-x+1.62,3.45+2.78*crest+1.69*thermal+2.85*lakeReveal,5.85+2.55*lakeReveal);
  ridgeCamera.applyAxisAngle(yawAxis,2.41*lookBack);
  offset.lerp(ridgeCamera,.90*inland);
  const vaultBack=6.15+.82*chamberShot;
  const forestCam=V(roadX(s-vaultBack)-x+1.24+.53*chamberShot,3.10-.28*iceVault,vaultBack);
  forestCam.applyAxisAngle(yawAxis,orbit*.45);
  offset.lerp(forestCam,forestPass);
  const pampasBack=6.1+1.26*craterShot-3.87*shoulderTurn;
  const pastureCam=V(roadX(s-pampasBack)-x+1.5+4.72*shoulderTurn,3.42+2.85*craterShot,pampasBack);
  pastureCam.applyAxisAngle(yawAxis,orbit*.54);
  offset.lerp(pastureCam,.96*highland);
  const cliffBack=6.05-2.43*twinVista-1.54*lastVista;
  const cliffCam=V(roadX(s-cliffBack)-x+1.12+4.18*twinVista+2.75*lastVista,3.05+.90*twinVista+.57*lastVista,cliffBack);
  cliffCam.applyAxisAngle(yawAxis,orbit*.65);
  offset.lerp(cliffCam,mapleValley);
  const poolBack=6.4-3.25*poolView-2.35*columnView;
  const caveTrack=V(roadX(s-poolBack)-x+1.0+4.25*poolView+3.65*columnView,3.53+1.39*poolView-.89*columnView,poolBack);
  caveTrack.applyAxisAngle(yawAxis,orbit*.65);offset.lerp(caveTrack,karstRide);
  const sandBack=6.7+.97*slipFace-3.9*seaTurn;
  const duneCam=V(roadX(s-sandBack)-x+1.45+3.46*seaTurn,3.24-.76*slipFace+2.78*seaCrest,sandBack);
  duneCam.applyAxisAngle(yawAxis,orbit*.58);offset.lerp(duneCam,duneRide);
  const stackBack=6.9-3.7*stackView-4.5*backCove;
  const isletCam=V(roadX(s-stackBack)-x+1.55+4.05*stackView+2.4*backCove,3.23+2.75*stackView+1.85*backCove,stackBack);
  isletCam.applyAxisAngle(yawAxis,orbit*.68);offset.lerp(isletCam,isletRun);
  const cragBack=7.2-3.9*cragReveal-2.65*underEaves;
  const cragCam=V(roadX(s-cragBack)-x+1.28+3.58*cragReveal+1.98*underEaves,2.99+1.00*cragReveal+.48*underEaves,cragBack);
  const towardsHall=V(x-hallFront,0,hallStation-s).normalize();
  const hallOrbit=V(8.7*towardsHall.x+1.65*towardsHall.z,2.07,8.7*towardsHall.z-1.65*towardsHall.x);
  const hallSweep=zone(s,5463,5512,5584,5621);
  cragCam.lerp(hallOrbit,hallSweep);
  const footbridgeShot=zone(s,5611,5643,5659,5694);
  const towardsBridge=V(x-roadX(5659)+mitokuStreamOffset(5659),0,5659-s).normalize();
  cragCam.lerp(V(7.3*towardsBridge.x+.71,3.29,7.3*towardsBridge.z+.68),.76*footbridgeShot);
  cragCam.applyAxisAngle(yawAxis,orbit*.64);offset.lerp(cragCam,cragRide);
  const alpineLook=V(x+212.0,0,5983.-s).normalize();
  const alpineBack=V(roadX(s-7.35)-x+1.42,2.74,7.35);
  const alpineSide=V(alpineLook.x*10.9+2.07*alpineLook.z,1.94+.20*northRib,alpineLook.z*10.9-2.07*alpineLook.x);
  alpineBack.lerp(alpineSide,northReveal);
  const refugeShot=zone(s,5969,6004,6021,6063),toCabin=V(x-cabinX,0,cabinStation-s).normalize();
  const cabinView=V(8.7*toCabin.x+1.3*toCabin.z,2.39,8.7*toCabin.z-1.3*toCabin.x);
  const fromYaw=Math.atan2(alpineBack.x,alpineBack.z),toYaw=Math.atan2(cabinView.x,cabinView.z);
  const panYaw=fromYaw+refugeShot*Math.atan2(Math.sin(toYaw-fromYaw),Math.cos(toYaw-fromYaw));
  const radius=mix(Math.hypot(alpineBack.x,alpineBack.z),Math.hypot(cabinView.x,cabinView.z),refugeShot);
  alpineBack.set(radius*Math.sin(panYaw),mix(alpineBack.y,cabinView.y,refugeShot),radius*Math.cos(panYaw));alpineBack.applyAxisAngle(yawAxis,orbit*.73);
  offset.lerp(alpineBack,northRide);
  const foldLook=V(x-seiryuFront(6258.),0,6258.-s).normalize(),quayLook=V(x-quayX,0,quayS-s).normalize();
  const chaseYaw=Math.atan2(roadX(s-8.)-x+1.7,8.);
  const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  let yaw=chaseYaw+foldShot*shortest(chaseYaw,Math.atan2(foldLook.x,foldLook.z)-.16);
  yaw+=quayShot*shortest(yaw,Math.atan2(quayLook.x,quayLook.z)-.14);
  const yardCam=V(Math.sin(yaw)*(8.+3.3*foldShot),2.54+.52*foldShot+2.32*quayShot,Math.cos(yaw)*(8.+3.3*foldShot));
  yardCam.applyAxisAngle(yawAxis,orbit*.76);offset.lerp(yardCam,riverRide);
  const towardsSpit=V(x+171.,0,6721.-s).normalize(),toTea=V(x-bayTeaX,0,bayTeaStation-s).normalize();
  const bendYaw=Math.atan2(roadX(s-8.2)-x+1.5,8.2);
  let seaYaw=bendYaw+bayReveal*shortest(bendYaw,Math.atan2(towardsSpit.x,towardsSpit.z)-.13);
  seaYaw+=teaShot*shortest(seaYaw,Math.atan2(toTea.x,toTea.z)-.16);
  const bayRadius=8.1+5.15*bayReveal+.48*teaShot;
  const bayCam=V(bayRadius*Math.sin(seaYaw),3.0+4.98*bayReveal+.40*teaShot,bayRadius*Math.cos(seaYaw));bayCam.applyAxisAngle(yawAxis,orbit*.76);
  offset.lerp(bayCam,bayRide);
  const hillFocus=V(x+88.,0,7174.-s).normalize();
  const fieldFocus=V(x+72.,0,7239.-s).normalize();
  const trailYaw=Math.atan2(roadX(s-7.4)-x+1.1,7.4);
  let valleyYaw=trailYaw+kitaVista*shortest(trailYaw,Math.atan2(hillFocus.x,hillFocus.z)-.11);
  valleyYaw+=kitaClose*shortest(valleyYaw,Math.atan2(fieldFocus.x,fieldFocus.z)-.15);
  const orbitR=7.0+3.65*kitaVista+1.1*kitaClose;
  const farmCam=V(orbitR*Math.sin(valleyYaw),2.85+2.11*kitaVista+.55*kitaClose,orbitR*Math.cos(valleyYaw));farmCam.applyAxisAngle(yawAxis,orbit*.74);
  offset.lerp(farmCam,kitaRide);
  const nearRoot=V(Math.max(4.5,x-forestHeroX()),0,Math.max(-15.,forestHeroS-s)).normalize();
  const bridgeFocus=V(Math.max(5.5,x-forestCreek(7449)),0,Math.max(-10.,7449-s)).normalize();
  const bridgeShot=zone(s,7402,7437,7456,7480);
  const treeYaw=trailYaw+rootView*shortest(trailYaw,Math.atan2(nearRoot.x,nearRoot.z)-.12);
  const mountYaw=treeYaw+.63*ridgeView+.27*bankView+bridgeShot*shortest(treeYaw,Math.min(2.18,Math.atan2(bridgeFocus.x,bridgeFocus.z))-.28);
  const gap=7.7+4.6*ridgeView+1.7*bankView+2.9*rootView;
  const treeCam=V(gap*Math.sin(mountYaw),2.6+3.0*ridgeView+1.25*bankView+3.1*bridgeShot+.85*rootView,gap*Math.cos(mountYaw));treeCam.applyAxisAngle(yawAxis,orbit*.79);
  offset.lerp(treeCam,cedarRun);
  const villageRay=V(x+138.34,0,8136.46-s).normalize();
  const pierRay=V(x+29.,0,Math.max(-14.,8043.-s)).normalize();
  const turnWeight=Math.max(lakeTurn,lampVista);
  let wideYaw=trailYaw+turnWeight*shortest(trailYaw,Math.atan2(villageRay.x,villageRay.z)+.20);
  wideYaw+=landingView*.67*shortest(wideYaw,Math.min(1.88,Math.atan2(pierRay.x,pierRay.z))+.10);
  const lakeRadius=8.0+4.1*lakeTurn+1.9*lampVista;
  const lakeCam=V(lakeRadius*Math.sin(wideYaw),3.2+4.85*lakeTurn+2.8*lampVista+2.4*zone(s,7794,7864,7917,7985),lakeRadius*Math.cos(wideYaw));lakeCam.applyAxisAngle(yawAxis,orbit*.78);
  offset.lerp(lakeCam,lakeRun);
  const basinTrail=trailYaw+.48*zone(s,8221,8282,8315,8365);
  const shoulderYaw=Math.atan2(x+32,clamp(8486-s,-25,60));
  const roofReveal=zone(s,8440,8492,8562,8606);
  const basinAngle=basinTrail+roofReveal*shortest(basinTrail,shoulderYaw-.11);
  const arm=7.55+4.85*roofReveal,crestCam=V(arm*Math.sin(basinAngle),3.0+5.2*roofReveal,arm*Math.cos(basinAngle));
  crestCam.lerp(V(roadX(s-6.35)-x,2.46,6.35),zone(s,8369,8393,8432,8451));
  crestCam.applyAxisAngle(yawAxis,orbit*.80);offset.lerp(crestCam,basinRun);
  const canyonTrail=V(roadX(s-7)-x,3.20,7.);
  const shoulderCut=zone(s,8812,8839,8870,8898),downBoat=smooth(8937,8983,s),lastWater=zone(s,8936,8974,9050,9092);
  const boatStation=8840.+57.+1.75*(t-1494.);
  const focalS=mix(mix(8784.,8919.,smooth(8817,8900,s)),boatStation,downBoat);
  const sideAngle=Math.atan2(x+24.,clamp(focalS-s,-19.,48.));
  const canyonTurn=Math.max(.72*spanView,zone(s,8878,8910,8941,8978),lastWater*.94);
  const ca=trailYaw+canyonTurn*shortest(trailYaw,clamp(sideAngle-.14,-.38,2.19));
  const canyonCam=V((8.3+3.2*canyonTurn)*Math.sin(ca),3.1+4.0*spanView+8.7*Math.max(zone(s,8882,8910,8948,8976),lastWater),(8.3+3.2*canyonTurn)*Math.cos(ca));
  canyonTrail.lerp(canyonCam,canyonTurn);canyonTrail.lerp(V(roadX(s-6.4)-x-1.5,2.24,6.4),shoulderCut);canyonTrail.applyAxisAngle(yawAxis,orbit*.72);offset.lerp(canyonTrail,hozuRun);
  const stoneClose=zone(s,9487,9503,9514,9530),veranda=zone(s,9515,9530,9543,9560);
  const ridgeTrail=V(roadX(s-7.4)-x+1.2,3.2,7.4);
  ridgeTrail.lerp(V(7.2,6.5,6.65),crestVista);
  ridgeTrail.lerp(V(2.25+1.47*stoneClose+1.62*veranda,2.93-.67*stoneClose+1.38*veranda,5.6-.35*stoneClose+1.65*veranda),stoneView);
  ridgeTrail.applyAxisAngle(yawAxis,orbit*.78);offset.lerp(ridgeTrail,ridgeRun);
  const anchor = bike.position.clone().add(V(0, 1.02, 0));
  const aim = bike.position
    .clone()
    .add(
      V(
        -0.6 -
          6.6 * opening +
          3.57 * finale -
          0.28 * bamboo -
          5.7 * gorge -
          4.8 * farm -
          6.3 * lakeside,
        1.44 -
          0.4 * entry +
          1.48 * opening +
          3.39 * finale +
          0.62 * bamboo +
          2.2 * gorge +
          0.72 * farm +
          0.58 * lakeside,
        -3.14 + 2.53 * entry + 1.35 * tracking + 1.1 * fair - 1.25 * finale,
      ).applyAxisAngle(yawAxis, heading + orbit * 0.3),
    );
  const lampPortrait=bike.position.clone().add(V(-.07,1.01,-.10).applyAxisAngle(yawAxis,heading));
  aim.lerp(lampPortrait,portrait);
  aim.x-=6.1*crossing+3.8*ferry;
  aim.y+=1.12*crossing+.62*ferry;
  aim.z-=2.3*crossing;
  aim.x-=2.1*redBridge+4.35*hallView;
  aim.y+=.32*cedarRoad+.85*redBridge+1.15*hallView;

  aim.x-=7.5*cliffWalk+6.6*wheelView;
  aim.y+=.40*cliffWalk+.11*wheelView;
  aim.x-=4.65*port+5.72*spit;
  aim.y+=.57*port+.62*spit;
  aim.x-=1.18*mapleRise+6.75*overlook+3.80*gardenWalk;
  aim.y+=.37*mapleRise-.55*overlook+.41*gardenWalk;
  const reveal=zone(s,1446,1484,1530,1557);
  aim.lerp(V(gazeboX,pondLevel+6.9,globalZ-gazeboStation),.17*reveal);
  aim.x-=3.95*spaView;aim.y+=.46*frostEntry+.41*rockGate-.08*spaView;
  aim.x-=6.15*waterworks+2.4*plumView;aim.y+=.97*waterworks+.94*underArch+.52*plumView;
  aim.x-=3.65*stageView+2.05*quayView;
  aim.lerp(V(stageX,stageFloor+1.8,globalZ-stageStation),.32*stageView*(1.-smooth(stageStation+1,stageStation+14,s)));
  aim.y+=.32*caveRide+1.26*tallGrove+.45*bellView;
  aim.x-=2.91*bellView;
  aim.lerp(V(bellX,bellGround+4.1,globalZ-bellStation),.22*bellView*(1.-smooth(bellStation,bellStation+11,s)));
  aim.x-=4.40*castleView+3.33*moatView;aim.y+=1.44*ridgeClimb+1.83*castleView+.41*moatView;
  aim.lerp(V(castleX,castleBase+17.8,globalZ-castleStation),.27*castleView*(1.-smooth(castleStation-9,castleStation+10,s)));
  aim.x-=4.2*ravineRide+2.5*basaltFalls+2.2*archedCrossing;aim.y+=.52*ravineRide+1.36*archedCrossing;
  aim.lerp(V(westWallX(cataractStation)+3.4,lipHeight(cataractStation,true)*.51,globalZ-cataractStation),.20*basaltFalls*(1.-smooth(cataractStation-13,cataractStation+5,s)));
  const fallsHorizon=bike.position.clone().add(V(-11.4,1.38,-12.5));
  aim.lerp(fallsHorizon,.43*waterfallPortrait);
  aim.y+=.86*summitRail;
  aim.x-=3.55*shoreRide+2.05*saltView;aim.y+=.42*shoreRide;
  aim.lerp(V(reefFocusX,reefFocusH,globalZ-reefFocusS),.246*tidalView*(1.-smooth(3051,3077,s)));
  aim.x-=3.7*hillRide+5.4*fieldVista+1.4*sluiceView;
  aim.y-=1.8*fieldVista+.39*hillRide;
  aim.lerp(V(roadX(s+17.)-23.,roadY(s)-6.5,globalZ-s-19.),.16*fieldVista);
  aim.lerp(V(roadX(s+8.)-.69-2.65*skiffBay,base+1.56+2.78*portalView-.32*underGate,globalZ-s-9.3),.94*capeRide);
  const lookToStack=zone(s,3501,3519,3540,3560);
  aim.lerp(V(tideStackX,7.1,globalZ-tideStackS),.29*lookToStack);
  aim.lerp(V(slipX,inletLevel+1.63,globalZ-slipS),.24*zone(s,3547,3558,3568,3581));
  aim.lerp(bike.position.clone().add(V(.12,1.19,-.11)),.97*lookBack);
  const vistaAim=V(roadX(s+10.)-1.4-5.0*thermal-6.2*beach,base+1.02-.78*thermal+.32*lakeReveal,globalZ-s-13.);
  aim.lerp(vistaAim,.93*inland*(1.-lookBack));
  const caveAim=V(roadX(s+9.4)-.68-2.95*iceVault-2.87*chamberShot,base+1.43+.90*chamberShot,globalZ-s-10.8);
  aim.lerp(caveAim,forestPass);
  const pastureAim=V(roadX(s+9.)-1.15-4.65*craterShot-3.09*shoulderTurn,base+1.23-.36*craterShot,globalZ-s-11.+3.9*shoulderTurn);
  aim.lerp(pastureAim,.95*highland);
  const cliffAim=V(roadX(s+8.)-2.34-8.04*twinVista-4.94*lastVista,base+2.83+2.48*twinVista+.67*lastVista,globalZ-s-11.+3.30*twinVista);
  aim.lerp(cliffAim,mapleValley);
  const poolAim=V(roadX(s+8.)-1.41-7.23*poolView-5.91*columnView,base+1.75-1.85*poolView+2.16*columnView,globalZ-s-10.7+3.45*poolView);
  aim.lerp(poolAim,karstRide);
  const duneAim=V(roadX(s+9.)-1.40-2.9*slipFace-8.45*seaTurn,base+1.54+.83*slipFace-1.75*seaCrest+1.53*seaTurn,globalZ-s-12.+4.85*seaTurn);
  aim.lerp(duneAim,duneRide);
  const shoreAim=V(roadX(s+7.)-2.0-11.2*stackView-8.3*backCove,base+1.62+.13*stackView-.76*backCove,globalZ-s-10.+3.9*stackView+9.2*backCove);
  aim.lerp(shoreAim,isletRun);
  const cragAim=V(roadX(s+6.)-1.78-11.9*cragReveal-5.4*underEaves,base+1.58+3.8*cragReveal+1.19*underEaves,globalZ-s-10.4+5.25*cragReveal+5.7*underEaves);
  cragAim.lerp(V(x-9.7*towardsHall.x,base+3.85,globalZ-s-9.7*towardsHall.z),hallSweep);
  cragAim.lerp(V(x-8.6*towardsBridge.x,base+.32,globalZ-s-8.6*towardsBridge.z),.85*footbridgeShot);
  aim.lerp(cragAim,cragRide);
  const alpineAim=V(roadX(s+7.)-1.45,base+1.65,globalZ-s-10.8);
  alpineAim.lerp(V(x-10.4*alpineLook.x,base+4.39+1.41*northRib,globalZ-s-10.4*alpineLook.z),northReveal);
  alpineAim.lerp(V(x-9.4*toCabin.x,base+1.92+.22*(cabinY-base),globalZ-s-9.4*toCabin.z),refugeShot);
  aim.lerp(alpineAim,northRide);
  const cutAim=V(roadX(s+9.)-2.10,base+1.73,globalZ-s-11.7);
  cutAim.lerp(V(x-11.2*foldLook.x,base+4.55,globalZ-s-11.2*foldLook.z),foldShot);
  cutAim.lerp(V(x-9.4*quayLook.x,base+.30,globalZ-s-9.4*quayLook.z),quayShot);
  aim.lerp(cutAim,riverRide);
  const capeAim=V(roadX(s+10.)-2.1,base+1.5,globalZ-s-12.3);
  capeAim.lerp(V(x-11.5*towardsSpit.x,base+.17,globalZ-s-11.5*towardsSpit.z),bayReveal);
  capeAim.lerp(V(x-10.8*toTea.x,base+1.44,globalZ-s-10.8*toTea.z),teaShot);
  aim.lerp(capeAim,bayRide);
  const creekAim=V(roadX(s+9.)-1.1,base+1.33,globalZ-s-10.5);
  creekAim.lerp(V(x-10.2*hillFocus.x,base+2.92,globalZ-s-10.2*hillFocus.z),kitaVista);
  creekAim.lerp(V(x-9.6*fieldFocus.x,base+3.08,globalZ-s-9.6*fieldFocus.z),kitaClose);
  aim.lerp(creekAim,kitaRide);
  const forestAim=V(roadX(s+9.)-1.1-10.5*ridgeView-6.8*bankView,base+1.68+1.4*ridgeView+.45*bankView,globalZ-s-11.);
  forestAim.lerp(V(x-10.9*bridgeFocus.x,base+1.32,globalZ-s-10.9*bridgeFocus.z),bridgeShot);
  forestAim.lerp(V(x-8.8*nearRoot.x,base+4.75,globalZ-s-8.8*nearRoot.z),rootView);
  aim.lerp(forestAim,cedarRun);
  const lakeAim=V(roadX(s+11)-1.1-12.9*lakeTurn-11.4*lampVista,base+1.55-.55*lakeTurn-.46*lampVista,globalZ-s-11.2+7.7*lampVista);
  lakeAim.lerp(V(x-14.0*villageRay.x,base+1.43-.50*lampVista,globalZ-s-14.0*villageRay.z),turnWeight);
  lakeAim.lerp(V(x-12.2*pierRay.x,base+.36,globalZ-s-12.2*pierRay.z),landingView*.74);
  aim.lerp(lakeAim,lakeRun);
  const ridgeAim=V(roadX(s+9.4)-.65-3.9*zone(s,8221,8282,8325,8365),roadY(s+9.4)+1.52,globalZ-s-9.4);
  const headOn=zone(s,8377,8397,8408,8415);
  ridgeAim.lerp(V(basinGateX,gateCourt+2.86,globalZ-basinGateS),headOn*.46);
  const valleyRayNow=V(-32.-x,0,s-8486.).normalize();
  ridgeAim.lerp(V(x+13.3*valleyRayNow.x,base+.50,globalZ-s+13.3*valleyRayNow.z),roofReveal);
  aim.lerp(ridgeAim,basinRun);
  const chAim=V(roadX(s+11),roadY(s+11)+1.1,globalZ-s-11.);
  const ray=V(-27.-x,0,clamp(s-focalS,-65,27)).normalize();
  chAim.lerp(V(x+ray.x*14.,base-.72-3.15*Math.max(pagesView,lastWater),globalZ-s+ray.z*14.),canyonTurn);
  chAim.lerp(V(roadX(s+10)+3.0,base+2.10,globalZ-s-10.),shoulderCut);aim.lerp(chAim,hozuRun);
  const passAim=V(roadX(s+12),roadY(s+12)+1.5,globalZ-s-12);
  passAim.lerp(V(x-12.5,base-1.25,globalZ-s-9.8),crestVista);
  passAim.lerp(V(roadX(s+9.8)-5.65-3.7*stoneClose-2.6*veranda,base+1.49+1.80*veranda,globalZ-s-9.2+2.4*stoneClose),stoneView);
  aim.lerp(passAim,ridgeRun);camera.position.copy(bike.position).add(offset);
  if(ridgeRun>.01)camera.position.y=Math.max(camera.position.y,passGround(camera.position.x,globalZ-camera.position.z)+1.08);
  if(hozuRun>.01&&ridgeRun<.5)camera.position.y=Math.max(camera.position.y,hozuGround(camera.position.x,globalZ-camera.position.z)+1.55);
  if(basinRun>.01&&hozuRun<.50)camera.position.y=Math.max(camera.position.y,basinGround(camera.position.x,globalZ-camera.position.z)+1.46);
  if(lakeRun>.01&&basinRun<.5)camera.position.y=Math.max(camera.position.y,lakeGround(camera.position.x,globalZ-camera.position.z)+1.34);
  if(cedarRun>.01&&lakeRun<.01)camera.position.y=Math.max(camera.position.y,forestBase(camera.position.x,globalZ-camera.position.z)+1.22);
  if(s>4997&&s<7256){const surface=terrainH(camera.position.x,wrap(globalZ-camera.position.z,L));
   camera.position.y=Math.max(camera.position.y,surface+1.61);}

  camera.up.set(
    0.018 * Math.sin(shotPhase * TAU * 3),
    1,
    0.009 * Math.cos(shotPhase * TAU * 4),
  );
  camera.fov = 53.4 + 6.9 * tracking - 3.1 * opening - 1.7 * finale + 8.40*castleView+10.5*summitRail+6.5*ravineRide+4.1*basaltFalls+6.4*shoreRide+3.0*tidalView+5.5*hillRide+6.2*fieldVista+7.8*portalView+5.2*underGate+1.7*capeRide+5.75*crest+7.2*thermal+8.05*lakeReveal+5.6*forestPass+5.3*chamberShot+4.9*highland+4.6*craterShot+6.2*mapleValley+4.4*twinVista+6.62*karstRide+3.2*poolView+5.6*duneRide+4.4*seaCrest+5.7*isletRun+2.3*stackView+6.8*cragRide+2.6*cragReveal+6.55*northRide+6.7*northReveal+5.4*riverRide+5.4*foldShot+4.9*bayRide+2.9*bayReveal;
  camera.fov+=ridgeRun*(2.4+4.65*crestVista-2.4*stoneView);
  camera.fov+=hozuRun*(3.1+3.25*pagesView+2.1*spanView);
  camera.fov+=basinRun*(3.1+3.4*gateLook+5.*overGate);
  camera.fov+=lakeRun*(4.1+4.4*lakeTurn+2.5*lampVista);
  camera.fov+=cedarRun*(3.7+4.6*rootView+3.2*ridgeView);
  if(handRide){
    const follow=V(.36,1.95,4.85).applyAxisAngle(yawAxis,heading+orbit);
    camera.position.copy(bike.position).add(follow);
    camera.position.y=Math.max(camera.position.y,roadY(globalZ-camera.position.z)+1.35);
    aim.copy(bike.position).add(V(0,1.04,-3.1).applyAxisAngle(yawAxis,heading));
    camera.fov=58+Math.min(7,speed*.25);
    camera.up.set(0,1,0);
  }
  camera.lookAt(aim);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const normalScreen = anchor.clone().project(camera);
  const shoreOrBell=Math.max(stageView,bellView);
  if(shoreOrBell>0.001)normalScreen.x=mix(normalScreen.x,clamp(normalScreen.x,-.58,.58),shoreOrBell);
  if (opening + finale + gorge + farm + lakeside + crossing + ferry + redBridge + hallView + cliffWalk + wheelView + port + spit + overlook + gardenWalk + spaView + waterworks + plumView + stageView + quayView + tallGrove + bellView > 0.22 && normalScreen.y < -0.53) {
    camera.projectionMatrix.elements[9] += normalScreen.y + 0.53;
    normalScreen.copy(anchor).project(camera);
  }
  const castleFraming = Math.max(castleView, moatView, ravineRide, shoreRide,hillRide,capeRide,inland,forestPass,highland,mapleValley,karstRide,duneRide,isletRun,cragRide,northRide,riverRide,bayRide,kitaRide,cedarRun,lakeRun,basinRun,hozuRun,ridgeRun);
  normalScreen.x = mix(normalScreen.x, clamp(normalScreen.x, -.58, .58), castleFraming);
  normalScreen.y = mix(normalScreen.y, Math.max(normalScreen.y, -.53), smooth(0, .65, castleFraming));
  let width =
    overrideWidth ??
    clamp(
      0.21 + .33*bamboo + .17*cedarRoad + .19*crossing + 0.33 * tracking +
        0.49 * opening +
        0.16 * Math.sin(shotPhase * TAU * 2 + 0.42) +
        userWidth,
      0,
      1,
    );
  if(handRide)width=clamp(.10+userWidth,0,.55);
  let spread = 1 + 0.72 * width,
    k = 0.3 * width * width;
  camera.position.sub(anchor).divideScalar(spread).add(anchor);
  camera.fov = T.MathUtils.radToDeg(
    2 *
      Math.atan(
        Math.tan(T.MathUtils.degToRad(camera.fov * 0.5)) * spread * (1 + k),
      ),
  );
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const moved = anchor.clone().project(camera);
  camera.projectionMatrix.elements[8] += moved.x - normalScreen.x;
  camera.projectionMatrix.elements[9] += moved.y - normalScreen.y;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  composite.uniforms.center.value.set(
    0.5 + 0.5 * normalScreen.x,
    0.5 + 0.5 * normalScreen.y,
  );
  composite.uniforms.curve.value = k;
  composite.uniforms.inversePV.value.multiplyMatrices(
    camera.matrixWorld,
    camera.projectionMatrixInverse,
  );
  composite.uniforms.eye.value.copy(camera.position);
  composite.uniforms.tm.value = t;
  skyMat.uniforms.twilight.value = sunset;
  wetShader.routeDusk.value = sunset;
  skyLight.color.set(0xb6c6ea).lerp(new T.Color(0x879ecb), sunset);
  skyLight.intensity = mix(1.37, 0.71, sunset) * (1 - 0.21 * bamboo);
  sun.color.set(0xffb981).lerp(new T.Color(0x9aabd9), sunset);
  sun.intensity = mix(1.75, 0.58, sunset) * (1 - 0.26 * bamboo);
  scene.fog.color.set(0x7f808b).lerp(new T.Color(0x455369), sunset);
  scene.environmentIntensity = 0.46 - 0.22 * sunset;
  updateContinuation(t, globalZ, s, sunset);
  skyLight.intensity+=.52*cedarRoad+.11*bamboo;
  sun.intensity+=.55*cedarRoad;
  scene.environmentIntensity+=.27*cedarRoad;
  ravineRim.intensity=.94*cedarRoad+.18*bamboo;
  ravineRim.position.copy(bike.position).add(V(4.4,4.1,-2.8));
  ravineRim.target.position.copy(bike.position).y+=.78;
  skyLight.intensity+=.24*mapleRise+.13*gardenWalk;
  skyLight.color.lerp(new T.Color(0xcaddeb),.66*snowWeather);
  sun.color.lerp(new T.Color(0xffe8d0),.73*snowWeather);
  skyLight.intensity+=.44*snowWeather;
  const thaw=zone(s,1847,1893,2051,2090);
  skyLight.intensity+=.29*thaw;sun.color.lerp(new T.Color(0xffdbc0),thaw*.56);
  updateSnowPass(t,globalZ,s,snowWeather);
  updateNoh(t,globalZ,s);
  const groveNight=zone(s,2254,2301,2474,2545);
  skyMat.uniforms.twilight.value=Math.max(sunset,.66*groveNight);
  skyLight.color.lerp(new T.Color(0xaccbd5),groveNight*.61);
  sun.color.lerp(new T.Color(0xc2d8e7),.74*groveNight);sun.intensity*=1.-.65*caveRide;
  skyLight.intensity*=1.-.33*caveRide;
  updateBellWay(t,globalZ,s,caveRide);
  const castleLight=zone(s,2461,2510,2721,2769);
  sun.color.lerp(new T.Color(0xffdbad),.79*castleLight);
  skyLight.intensity+=.22*castleLight;
  updateCloudCastle(t,globalZ,s);
  updateGarden(t,globalZ,s);
  updateCoast(t,globalZ,s);
  scene.fog.color.lerp(new T.Color(0xa2a6a4),.49*(port+spit));
  updateMill(t,globalZ,s);
  updateFireRiver(t,globalZ,s);
  scene.fog.color.lerp(new T.Color(0xa6b6c4),.71*snowWeather);
  scene.fog.color.lerp(new T.Color(0x768d92),.59*groveNight);
  gorgeClock.value=t;
  skyMat.uniforms.dawnAmount.value=Math.max(.82*castleLight,.94*ravineRide);
  skyLight.color.lerp(new T.Color(0xb4dacd),ravineRide*.70);
  skyLight.intensity+=.16*ravineRide;
  sun.color.lerp(new T.Color(0xffdb8a),.79*ravineRide+.20*castleLight);
  sun.intensity+=.93*ravineRide+.39*castleLight;
  scene.fog.color.lerp(new T.Color(0xabc0ae),.70*ravineRide);
  skyMat.uniforms.coastDawn.value=Math.max(shoreRide,.81*hillRide,.93*capeRide);
  seaBlend.value=seaHorizon*(1.-inland);
  updateCaldera(t,s,globalZ);
  updateRiceHeron(t,s,globalZ);
  skyLight.color.lerp(new T.Color(0xc4d6e3),shoreRide*.83);
  sun.color.lerp(new T.Color(0xffce8c),shoreRide*.94);
  sun.intensity+=.43*shoreRide;scene.fog.color.lerp(new T.Color(0xb6b7b1),.80*shoreRide);
  skyLight.color.lerp(new T.Color(0xb6d2df),hillRide*.64);sun.color.lerp(new T.Color(0xffdea4),hillRide*.94);
  skyLight.intensity+=.17*hillRide;sun.intensity+=.53*hillRide;
  skyLight.color.lerp(new T.Color(0xb8d8df),.78*capeRide);sun.color.lerp(new T.Color(0xffdfa6),.88*capeRide);
  skyLight.intensity+=.36*capeRide-.21*underGate;sun.intensity+=.67*capeRide-.32*underGate;
  const rimDepth=Math.max(seaHorizon,.88*inland,highland,mapleValley,karstRide,duneRide,isletRun,cragRide,northRide,riverRide,bayRide,kitaRide,cedarRun,lakeRun,basinRun,hozuRun,ridgeRun);
  skyLight.color.lerp(new T.Color(0xc0d5df),.79*inland);sun.color.lerp(new T.Color(0xffe5bc),.92*inland);
  skyLight.intensity+=.38*inland;sun.intensity+=.51*inland;
  skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.85*inland);
  skyLight.color.lerp(new T.Color(0xaabfce),.59*forestPass);
  skyLight.intensity*=1.-.31*iceVault;sun.intensity*=1.-.59*iceVault;
  scene.fog.color.lerp(new T.Color(0x526767),.79*forestPass);
  updateWindCave(t,s,globalZ,iceVault);
  updatePampas(t,s,globalZ,highland);
  sun.color.lerp(new T.Color(0xffe7ad),.91*highland);sun.intensity+=.70*highland;
  skyLight.color.lerp(new T.Color(0xc6d8e0),.81*highland);skyLight.intensity+=.21*highland;
  scene.fog.color.lerp(new T.Color(0xa9bac5),.84*highland);
  scene.fog.density=mix(.0064,.00345,highland);
  skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.83*highland);
  sun.color.lerp(new T.Color(0xffdfad),mapleValley);sun.intensity+=.63*mapleValley;
  skyLight.color.lerp(new T.Color(0xc5d9eb),mapleValley);skyLight.intensity+=.18*mapleValley;
  scene.fog.color.lerp(new T.Color(0xadc3c6),mapleValley);scene.fog.density=mix(scene.fog.density,.0038,mapleValley);
  skyMat.uniforms.upland.value=Math.max(highland,.86*mapleValley);
  skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.87*mapleValley);
  skyMat.uniforms.upland.value=Math.max(skyMat.uniforms.upland.value,.84*karstRide);
  skyMat.uniforms.dawnAmount.value=Math.max(skyMat.uniforms.dawnAmount.value,.83*karstRide);
  sun.intensity*=1.-.87*cavern;skyLight.intensity*=1.-.45*cavern;scene.fog.color.lerp(new T.Color(0x353d40),cavern*.92);
  scene.fog.density=mix(scene.fog.density,.0044,karstRide);
  updateRimstone(t,s,globalZ,cavern);
  updateSeaDunes(t,s,globalZ,duneRide);
  scene.fog.color.lerp(new T.Color(0xd8c7b3),duneRide);scene.fog.density=mix(scene.fog.density,.00205,duneRide);
  skyLight.color.lerp(new T.Color(0xb8cddc),duneRide);sun.color.lerp(new T.Color(0xffda9e),duneRide);
  updateIslets(t,s,globalZ,isletRun);
  scene.fog.color.lerp(new T.Color(0xc1b19c),isletRun);scene.fog.density=mix(scene.fog.density,.0022,isletRun);
  skyLight.color.lerp(new T.Color(0xb0c8d9),isletRun);sun.color.lerp(new T.Color(0xffd3a2),isletRun);
  updateMitoku(t,s,cragRide);
  updateDaisen(t,s,northRide);
  updateSeiryu(t,s,riverRide);
  updateMiyazu(t,s,bayRide,globalZ);
  mountainGroup.scale.y=1.-.967*rimDepth;
  sky.position.copy(camera.position);
  skyMat.uniforms.tm.value = t;
  foliageClock.value = t;
  mountainGroup.position.set(
    camera.position.x + 1.2 * (1 - Math.cos(shotPhase * TAU)),
    -32.8*rimDepth-235.*Math.max(highland,mapleValley,karstRide,duneRide,isletRun,cragRide,northRide,riverRide,bayRide,kitaRide),
    camera.position.z + 12 * Math.sin(shotPhase * TAU),
  );
  sun.target.position.copy(bike.position);
  sun.position.copy(bike.position).add(V(-49, 38, -45));
  sun.position.add(V(82.,-6.,5.).multiplyScalar(Math.max(highland,mapleValley,karstRide,duneRide,isletRun,cragRide,northRide,riverRide,bayRide,kitaRide)));
  sun.position.lerp(bike.position.clone().add(V(-69.,15.,-61.)),duneRide);
  sun.position.lerp(bike.position.clone().add(V(-51.,40.,40.)),isletRun);
  sun.position.lerp(bike.position.clone().add(V(43.,51.,35.)),cragRide);
  sun.position.lerp(bike.position.clone().add(V(58.,33.,-11.)),northRide);
  sun.position.lerp(bike.position.clone().add(V(51.,42.,30.)),riverRide);
  sun.position.lerp(bike.position.clone().add(V(-17.,51.,-44.)),bayRide);
  lookingGlass.position.set(x, mix(base + 0.045, -2.62, Math.max(lakeside,redBridge,cliffWalk,wheelView,zone(s,573,598,720,747))), globalZ - s);
  lookingGlass.position.y=mix(lookingGlass.position.y,tideLevel,zone(s,1134,1168,1379,1410));
  lookingGlass.position.y=mix(lookingGlass.position.y,pondLevel,zone(s,1384,1430,1606,1639));
  lookingGlass.position.y=mix(lookingGlass.position.y,springLevel,zone(s,1714,1753,1820,1854));
  lookingGlass.position.y=mix(lookingGlass.position.y,nohWaterY,zone(s,2055,2090,2256,2298));
  lookingGlass.position.y=mix(lookingGlass.position.y,moatLevel,zone(s,2583,2628,2711,2752));
  lookingGlass.position.y=mix(lookingGlass.position.y,basaltPoolY,zone(s,2693,2740,2942,2996));
  lookingGlass.position.y=mix(lookingGlass.position.y,inletLevel,zone(s,2910,2968,3616,3672));
  lookingGlass.position.y=mix(lookingGlass.position.y,ashLakeY,beach);
  lookingGlass.position.y=mix(lookingGlass.position.y,poolDatum,zone(s,6130,6178,6372,6414));
  wetShader.tm.value = t;
  wetShader.bike.value.copy(bike.position);
  wetShader.heading.value.set(-Math.sin(heading), -Math.cos(heading));
  // The approach to the first street uses the lamps of the upcoming lap.
  const lampOrigin = globalZ - (s > 9640 ? routeLength : 0);
  const localBike = V(x,base,globalZ-s-lampOrigin);
  const near = lampWorld
    .map((p) => [V(p.x, p.y, p.z + lampOrigin), p.distanceToSquared(localBike)])
    .concat(fishingBoats.filter(b=>b.boat.visible).map(b=>{
      const fire=fireUniform.value[b.idx];
      return [fire,fire.distanceToSquared(bike.position)];
    }))
    .sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < 16; i++) {
    wetShader.lamps.value[i].copy(near[i][0]);
    if (i < lampLights.length) lampLights[i].position.copy(near[i][0]);
  }
  for (let i = 0; i < motes.length; i++) {
    const q = motes[i],
      dz = wrap(q.offset - station, 83) - 11,
      posS = s + dz,
      lane = q.lane + Math.sin(t * 0.38 + q.sway) * 0.53;
    q.o.position.set(
      roadX(posS) + lane + 0.29 * Math.sin(t + q.sway),
      roadY(posS) + q.high + 0.42 * Math.sin(t * 0.68 + q.sway),
      globalZ - posS,
    );
    q.o.rotation.set(
      t * 0.75 + q.sway,
      t * 0.83 + q.sway,
      Math.cos(t + q.sway),
    );
    q.o.scale.setScalar(
      q.size * smooth(-11, -6, dz) * (1 - smooth(57, 72, dz)),
    );
  }
  const dt = t - priorTime;
  composite.uniforms.shutter.value =
    dt > 0 && dt < 0.17 && Math.abs(s - priorStation) < 1.5
      ? Math.min(1.5, 0.018 / dt)
      : 0;
  composite.uniforms.lastPV.value.copy(oldPV);
  composite.uniforms.actor.value.copy(bike.position).y += 0.81;
  oldPV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  priorTime = t;
  priorStation = s;
  composite.uniforms.bayAmount.value=bayRide;
  composite.uniforms.bayOrigin.value=x-30.;
  if(bayRide>.0001){renderMiyazu(camera,globalZ);}
  const passage=watershedPassages.find(item=>s>=item.start&&s<=item.end);
  if(passage)drawPassage(passage,t,s,globalZ);
  else {
  composite.uniforms.kitaFrame.value=kitaTarget.texture;composite.uniforms.forestFrame.value=forestTarget.texture;
  const fullRidge=ridgeRun>=.99999,fullGorge=!fullRidge&&(hozuRun>=.99999||ridgeRun>.00001&&s<9140),fullBasin=!fullGorge&&(basinRun>=.99999||hozuRun>.00001&&s<8685),fullLake=!fullBasin&&(lakeRun>=.99999||basinRun>.00001&&s<8200),fullForest=!fullLake&&(cedarRun>=.99999||lakeRun>.00001&&s<7780);
  composite.uniforms.lakeFrame.value=lakeTarget.texture;composite.uniforms.lakeMix.value=fullRidge?0:ridgeRun>.00001?ridgeRun:fullGorge?0:hozuRun>.00001?hozuRun:fullBasin?0:basinRun>.00001?basinRun:fullLake?0:lakeRun;composite.uniforms.lakeAir.value=fullRidge||fullGorge||fullLake||fullBasin?1:0;
  composite.uniforms.landPeriod.value=station>7360?routeLength:L;composite.uniforms.landOffset.value=globalZ;
  composite.uniforms.forestMix.value=fullForest?0:cedarRun;
  const fullKita=kitaRide>=.99999&&!fullForest;
  composite.uniforms.kitaMix.value=fullKita||fullForest?0:kitaRide;
  if(!fullForest&&kitaRide>.00001)renderKita(t,s,globalZ,camera,fullKita?film:kitaTarget);
  if(!fullRidge&&!fullGorge&&!fullBasin&&!fullLake&&!fullKita&&!fullForest){renderer.setRenderTarget(film);renderer.render(scene,camera);}
  if(!fullLake&&cedarRun>.00001)renderCedarWatershed(t,s,globalZ,camera,fullForest?film:forestTarget);
  if(!fullBasin&&lakeRun>.00001)renderAmawaka(t,s,globalZ,camera,fullLake?film:lakeTarget);
  if(!fullGorge&&basinRun>.00001)renderTanba(t,s,globalZ,camera,fullBasin?film:lakeTarget);
  if(!fullRidge&&hozuRun>.00001)renderHozu(t,s,globalZ,camera,fullGorge?film:lakeTarget);
  if(ridgeRun>.00001)renderRokucho(t,s,globalZ,camera,fullRidge?film:lakeTarget);
    composite.uniforms.rangeForPassage.value=0;
    exposeLandscape(null);
  }
  return {
    position: camera.position.toArray(),
    anchor: normalScreen.toArray(),
    fov: camera.fov,
  };
}
const passageUniforms={outColor:{value:kitaTarget.texture},inColor:{value:forestTarget.texture},progress:{value:0}};
const passColor=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:passageUniforms,vertexShader:fullVert,
 fragmentShader:`varying vec2 st;uniform sampler2D outColor,inColor;uniform float progress;
 void main(){
  vec4 a=texture2D(outColor,st),b=texture2D(inColor,st);
  float za=2.*a.a-1.,zb=2.*b.a-1.;
  float reach=abs(za)<abs(zb)?za:zb;
  // The far pass comes into view first. Keep foreground stones, tyre tracks
  // and passing trunks on the same road until the bike reaches their station.
  float centre=.54-.32*reach,edge=.115+.054*(1.-abs(reach));
  float fraction=smoothstep(centre-edge,centre+edge,progress);
  gl_FragColor=vec4(mix(a.rgb,b.rgb,fraction),1.);
 }`});
function exposeLandscape(target){
  screen.material = bloomMat;
  renderer.setRenderTarget(small);
  bloomMat.uniforms.source.value = film.texture;
  bloomMat.uniforms.stepUV.value.set(7 / film.width, 7 / film.height);
  bloomMat.uniforms.thresh.value = 1;
  renderer.render(postScene, postCam);
  renderer.setRenderTarget(bloom);
  bloomMat.uniforms.source.value = small.texture;
  bloomMat.uniforms.stepUV.value.set(16 / film.width, 16 / film.height);
  bloomMat.uniforms.thresh.value = 0;
  renderer.render(postScene, postCam);
  screen.material = composite;
  renderer.setRenderTarget(target);
  renderer.render(postScene, postCam);
}
function drawPassage(p,t,s,z){
 const u=clamp((s-p.from)/(p.to-p.from),0,1),c=composite.uniforms;
 c.kitaFrame.value=null;c.forestFrame.value=null;
 c.kitaMix.value=0;c.forestMix.value=0;c.lakeMix.value=0;c.bayAmount.value=0;
 c.landPeriod.value=s>7360?routeLength:L;c.landOffset.value=z;
 p.grove.position.z=z;
 function paint(world,render,air,dest){
  world.add(p.grove);
  render(t,s,z,camera,film);
  world.remove(p.grove);
  c.rangeForPassage.value=dest?1:0;c.lakeAir.value=air;
  exposeLandscape(dest);
 }
 if(u===0){paint(p.a,p.older,p.air[0],null);return;}
 if(u===1){paint(p.b,p.newer,p.air[1],null);return;}
 paint(p.a,p.older,p.air[0],kitaTarget);paint(p.b,p.newer,p.air[1],forestTarget);
 passageUniforms.progress.value=u;screen.material=passColor;renderer.setRenderTarget(null);renderer.render(postScene,postCam);
}
function measure(t, w) {
  draw(t, w);
  const center = composite.uniforms.center.value,
    curve = composite.uniforms.curve.value,
    aspect = camera.aspect;
  function pixel(x, y, z) {
    const xyz = bike.localToWorld(V(x, y, z)).project(camera),
      dx = xyz.x * 0.5 + 0.5 - center.x,
      dy = xyz.y * 0.5 + 0.5 - center.y;
    let factor = 1;
    const r2 =
      (dx * dx * aspect * aspect + dy * dy) /
      (Math.max(center.x, 1 - center.x) ** 2 * aspect ** 2 +
        Math.max(center.y, 1 - center.y) ** 2);
    for (let j = 0; j < 7; j++)
      factor -=
        (factor * (1 + curve * r2 * factor * factor) - (1 + curve)) /
        (1 + 3 * curve * r2 * factor * factor);
    return new T.Vector2(
      (center.x + dx * factor) * film.width,
      (center.y + dy * factor) * film.height,
    );
  }
  return pixel(0, 1.35, 0.12).distanceTo(pixel(0, 0.87, 0.19));
}
const depthProbeTarget=new T.WebGLRenderTarget(32,18,{depthBuffer:false});
const depthProbe=new T.ShaderMaterial({
  uniforms:{depthMap:{value:film.depthTexture}},
  vertexShader:fullVert,fragmentShader:`varying vec2 st;uniform sampler2D depthMap;
  void main(){float d=texture2D(depthMap,st).r;
  float meters=.09*2700./(2700.-d*(2700.-.09));gl_FragColor=vec4(clamp(meters/12.,0.,1.),0.,0.,1.);}`
});
function viewClearance(t) {
  const frame=draw(t), previous=screen.material, pixels=new Uint8Array(32*18*4);
  screen.material=depthProbe;renderer.setRenderTarget(depthProbeTarget);renderer.render(postScene,postCam);
  renderer.readRenderTargetPixels(depthProbeTarget,0,0,32,18,pixels);renderer.setRenderTarget(null);screen.material=previous;
  let near=0,atCenter=0,min=12;const middle=[];
  for(let y=0;y<18;y++)for(let x=0;x<32;x++){const m=pixels[4*(y*32+x)]*12/255;
    min=Math.min(min,m);if(m<1.35)near++;if(x>=10&&x<22&&y>=5&&y<13){middle.push(m);if(m<1.35)atCenter++;}}
  return {near:near/576,center:atCenter/96,min,mid:middle.sort((a,b)=>a-b)[48],position:frame.position,
    station:wrap(-frame.position[2],routeLength),lateral:frame.position[0]-roadX(wrap(-frame.position[2],routeLength)),
    ground:terrainH(frame.position[0],wrap(-frame.position[2],L))};
}
window.movie = {
  viewClearance, stoneCount:stoneBanks.count, landscapeProbe:(u,v)=>{const r=new T.Raycaster();r.setFromCamera(new T.Vector2(u,v),camera);const hit=r.intersectObject(passLand.children[0])[0];return hit?{point:hit.point.toArray(),normal:hit.face.normal.toArray(),eye:camera.position.toArray()}:null;}, lakeLampCount:lakeLightPoints.length,
  riderPose:()=>arms.map(a=>({side:a.side,angle:a.angle,gripGap:a.error,elbow:a.lower.position.toArray(),
    shoulder:a.upper.position.toArray(),wrist:V(0,a.forearm,0).applyMatrix4(a.lower.matrix).toArray(),
    upperScale:a.upper.scale.y,forearmScale:a.lower.scale.y})),
  draw, distanceAt, rideSpeed, lapSeconds, initialStation,
  resize,
  measure,
  project: (x, y, z) => V(x, y, z).project(camera).toArray(),
  canvas: renderer.domElement,
  stats: () => ({
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    lamps: glowPoints.length,
    batches: buckets.size,
  }),
};
const capture = new URLSearchParams(location.search).has("capture");
const setSize = () => {
  resize(...window.rideHost.dimensions());
};
setSize();

if (!capture) {
  let last = performance.now(),
    desiredOrbit = 0,
    desiredWidth = 0,
    drag = null,
    sounding = false;
  const track = document.querySelector("#track"),
    soundButton = document.querySelector("#sound");
  const handSwitch=document.querySelector('#manual'),cockpit=document.querySelector('#cockpit'),velocity=document.querySelector('#velocity');
  setupHandInputs();
  const toggleDriving=()=>{
    handRide=!handRide;clearHands();priorTime=NaN;
    if(handRide){
      handBike.place(initialStation+distanceAt(sec));handBike.speed=rideSpeed(sec);handClock=sec;
    }else{sec=roadTime(handBike.station);driveSound(sec,false);}
    handSwitch.setAttribute('aria-pressed',String(handRide));handSwitch.textContent=handRide?'자동 주행':'직접 운전';
    cockpit.hidden=!handRide;desiredOrbit=0;orbit=0;syncSound();
  };
  const syncSound = () => {
    if(handRide){
      track.pause();
      if(sounding!==handEngine.enabled)handEngine.toggle().then(()=>driveSound(sec,sounding&&playing)).catch(()=>{});
      driveSound(sec,sounding&&playing);return;
    }
    driveSound(sec,false);
    if (!sounding || !playing) {
      track.pause();
      return;
    }
    const time = sec % lapSeconds;
    if (Math.abs(track.currentTime - time) > 0.25) track.currentTime = time;
    track.play().catch(() => {});
  };
  const chapterMenu=document.querySelector("#chapter");
  chapterMenu.replaceChildren();
  for(const [at,title] of window.RIDE_CHAPTERS){
    const option=new Option(title,String(at));chapterMenu.add(option);
  }
  chapterMenu.onkeydown=e=>e.stopPropagation();
  chapterMenu.onchange=()=>{
    sec=Number(chapterMenu.value);priorTime=-10;
    if(handRide){handBike.place(initialStation+distanceAt(sec));handClock=sec;clearHands();}
    draw(sec);syncSound();
  };
  soundButton.onclick = () => {
    sounding = !sounding;
    soundButton.textContent = sounding ? "소리 끄기" : "소리 켜기";
    soundButton.setAttribute("aria-pressed", String(sounding));
    soundButton.setAttribute("aria-label", soundButton.textContent);
    syncSound();
  };
  const button = document.querySelector("#pause");
  document.querySelector("nav").hidden = false;
  const pause = () => {
    playing = !playing;
    clearHands();
    button.textContent = playing ? "Ⅱ" : "▶";
    button.setAttribute("aria-label", playing ? "일시정지" : "재생");
    syncSound();
  };
  button.onclick = pause;
  handSwitch.onclick=toggleDriving;
  addEventListener("keydown", (e) => {
    if(handRide&&handKeys[e.code])return;
    if(e.target?.tagName==='SELECT' || (e.target?.tagName==='BUTTON'&&e.code==='Space'))return;
    if(handRide&&e.code==='KeyP'&&!e.repeat){pause();return;}
    if (e.code === "Space") {
      e.preventDefault();
      pause();
    }
    if (e.code === "ArrowUp") desiredWidth = clamp(desiredWidth + 0.12, -1, 1);
    if (e.code === "ArrowDown")
      desiredWidth = clamp(desiredWidth - 0.12, -1, 1);
  });
  renderer.domElement.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      desiredWidth = clamp(
        desiredWidth +
          e.deltaY *
            (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1) *
            0.0014,
        -1,
        1,
      );
    },
    { passive: false },
  );
  const fingers = new Map();
  let pinch = null;
  const separation = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  renderer.domElement.onpointerdown = (e) => {
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    renderer.domElement.setPointerCapture(e.pointerId);
    if (fingers.size === 1) drag = [e.clientX, desiredOrbit];
    else if (fingers.size === 2) {
      drag = null;
      pinch = [separation(), desiredWidth];
    }
  };
  renderer.domElement.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && fingers.size === 2)
      desiredWidth = clamp(
        pinch[1] + (pinch[0] - separation()) * 0.0048,
        -1,
        1,
      );
    else if (drag)
      desiredOrbit = clamp(
        drag[1] + (e.clientX - drag[0]) * 0.006,
        -1.13,
        1.13,
      );
  };
  renderer.domElement.onpointerup = renderer.domElement.onpointercancel = (
    e,
  ) => {
    fingers.delete(e.pointerId);
    pinch = null;
    drag =
      fingers.size === 1 ? [[...fingers.values()][0][0], desiredOrbit] : null;
  };
  addEventListener("resize", setSize);
  let openingFrame=true;
  function cycle(now) {
    if(openingFrame){
      const initialDrive=window.rideHost.handoff();
      draw(initialDrive?.ready?roadTime(initialDrive.station):window.rideHost.current().time);
      const opening=window.rideHost.current();
      sec=opening.time;playing=opening.playing;sounding=opening.sound;last=performance.now();
      const transfer=window.rideHost.handoff();
      if(transfer?.ready){
        sec=roadTime(transfer.station);playing=!transfer.paused;sounding=transfer.sound;
        button.textContent=playing?'Ⅱ':'▶';button.setAttribute('aria-label',playing?'일시정지':'재생');
        soundButton.textContent=sounding?'소리 끄기':'소리 켜기';
        soundButton.setAttribute('aria-pressed',String(sounding));soundButton.setAttribute('aria-label',soundButton.textContent);
      }
      handSwitch.disabled=false;
      if(new URLSearchParams(location.search).get('drive')==='1'){
        toggleDriving();
        if(transfer?.ready){
          handBike.place(transfer.station);handBike.x+=transfer.lane;
          handBike.yaw=transfer.yaw;handBike.speed=transfer.speed;handBike.steer=transfer.steer;handBike.bank=transfer.bank;
        }
      }else syncSound();
      draw(sec);window.rideHost.ready();window.rideHost.finishHandoff();
      window.movie.handState=()=>({active:handRide,speed:handBike.speed,station:handBike.station,lane:handBike.x-roadX(handBike.station),steer:handBike.steer,brake:handBike.brake});
      openingFrame=false;
      requestAnimationFrame(cycle);return;
    }
    let dt = Math.min(0.13, (now - last) / 1000);
    last = now;
    if(playing&&handRide){
      handBike.update(dt,handControls());handClock+=dt;sec=roadTime(handBike.station);
      const value=Math.round(handBike.speed*3.6)+' km/h';
      if(velocity.value!==value)velocity.value=value;
    }else if(playing)sec+=dt;
    if(handRide)driveSound(sec,sounding&&playing);
    // Playback and menu seeks are nonnegative. Keep exact chapter-start seconds while paused.
    const chapterTime=sec % lapSeconds;
    const chapter=window.RIDE_CHAPTERS.findLastIndex(([start])=>start<=chapterTime);
    if(chapterMenu.selectedIndex!==chapter)chapterMenu.selectedIndex=chapter;
    if (
      sounding && !handRide &&
      playing &&
      Math.abs(track.currentTime - (sec % lapSeconds)) > 0.65
    )
      syncSound();
    const k = 1 - Math.exp(-8 * dt);
    orbit = mix(orbit, desiredOrbit, k);
    userWidth = mix(userWidth, desiredWidth, k);
    draw(sec);
    requestAnimationFrame(cycle);
  }
  requestAnimationFrame(cycle);
} else draw(0);

