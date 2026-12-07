const pines = Array.from(
  { length: 10 },
  (_, i) =>
    new T.MeshBasicMaterial({
      map: tex["grove" + i],
      alphaTest: 0.27,
      side: T.DoubleSide,
      color: i < 5 ? "#8d9997" : "#a1958d",
    }),
);
const evergreen = new T.PlaneGeometry(1, 1);
evergreen.translate(0, 0.49, 0);
const turnip = mat("#404a42");
for (let i = 0; i < 2500; i++) {
  const s = rand() * 624,
    k = 10 + rand() ** 0.7 * 104,
    d = k * (rand() < 0.52 ? -1 : 1),
    x = roadX(s) + d,
    y = terrainH(x, s);
  if (
    y < -9.4 ||
    Math.hypot(x - (roadX(108) - 26), s - 108) < 13 ||
    Math.hypot(x - (roadX(165) + 20), s - 165) < 18
  )
    continue;
  let h = 4.3 + rand() ** 1.5 * 10;
  if (
    k < 18 ||
    (s > 229 && s < 503 && d < 0 && k < 110) ||
    (s > 176 && s < 232 && k < 32)
  )
    continue;
  let o = part(
    layer,
    evergreen,
    pines[i % 10],
    x,
    y,
    -s,
    h * (0.82 + 0.49 * rand()),
    h,
    1,
  );
  o.rotation.y = (rand() - 0.5) * 1.42;
}
function cliffPod(p, x, y, s, w, d, h) {
  box(p, stonewall, x, y - h / 2, -s, w, h, d);
  box(p, sill, x, y + 0.1, -s, w + 0.28, 0.21, d + 0.28);
}
function retaining(parent, x, y, s, w, d, h) {
  cliffPod(parent, x, y, s, w, d, h);
  for (let j = 0; j < 4; j++) {
    const g = group(parent, x, y, -s, (j * Math.PI) / 2),
      length = j % 2 ? d : w,
      depth = j % 2 ? w : d;
    for (let row = 0; row < Math.ceil(h / 0.82); row++) {
      let xx = -length / 2 + 0.1 - (row % 2) * 0.67;
      while (xx < length / 2 - 0.1) {
        let wi = 1.15 + rand() * 1.15,
          xl = Math.max(-length / 2, xx),
          xr = Math.min(length / 2, xx + wi - 0.05);
        if (xr > xl) {
          box(
            g,
            stonewall,
            (xl + xr) / 2,
            -0.47 - row * 0.82,
            depth / 2 + 0.034 + (row % 3) * 0.014,
            xr - xl,
            0.76,
            0.22,
          );
        }
        xx += wi;
      }
    }
  }
}
for (let side of [-1, 1]) {
  let station = side < 0 ? -1 : 1,
    idx = side < 0 ? 0 : 3;
  while (station < 172) {
    if (
      (station > 39 && station < 91) ||
      (side === -1 && station > 83 && station < 136) ||
      (side === 1 && station > 112 && station < 143) ||
      (station > 169 && station < 198)
    ) {
      station += 7.23;
      continue;
    }
    const sty = shopStyles[idx % 4],
      depth = sty[1],
      dist = halfWidth(station) + 1.44 + depth + 0.39 * rand();
    const x = roadX(station) + side * dist;
    shop(
      layer,
      x,
      roadY(station) - 0.02,
      -station,
      axis(station) - (side * Math.PI) / 2,
      idx % 8,
      0.91 + rand() * 0.16,
      true,
    );
    station += sty[0] * 2 + 1.65 + rand() * 1.14;
    idx++;
  }
}
// The upper precinct sits on an articulated dry-stone terrace with two subsidiary prayer halls.
const templeS = 106,
  templeX = roadX(templeS) - 27,
  terraceY = terrainH(templeX, templeS) + 4.2;
retaining(layer, templeX, terraceY, templeS, 19.8, 20.2, 10);
temple(layer, templeX, terraceY + 0.16, -templeS, 0.17, 5, 1.03);
for (let k = 0; k < 2; k++) {
  let x = templeX - 15 - k * 4,
    s = templeS - 9 + k * 18,
    y = terrainH(x, s) + 1.5;
  retaining(layer, x, y, s, 10, 10, 4.4);
  shop(layer, x, y, -s, 0.13 + k * 0.7, 2 + k, 1.06, false);
}
const keepS = 166,
  keepX = roadX(keepS) + 20,
  keepBase = terrainH(keepX, keepS) + 5;
retaining(layer, keepX, keepBase, keepS, 25, 25, 11);
temple(layer, keepX, keepBase + 0.12, -keepS, -0.24, 4, 1.22);
for (let i = 0; i < 29; i++) {
  let s = (i * 6.83 + 8) % L,
    d = -46 - rand() * 32,
    x = roadX(s) + d,
    y = terrainH(x, s);
  if (Math.hypot(x - templeX, s - templeS) < 19 || y < -9.9) continue;
  shop(layer, x, y, -s, 0.1 + rand() * 1.3, i % 8, 0.69 + rand() * 0.24, false);
}
gate(layer, 39.5, 0.97);
gate(layer, 131.7, 0.94);
for (let s = 2; s < 174; s += 4) {
  let left = -halfWidth(s) - 0.14,
    right = halfWidth(s) + 0.14;
  for (let d of [left, right]) {
    const a = B(roadX(s) + d, s, 0.02),
      b = B(roadX(s + 3.96) + d, s + 3.96, 0.02);
    const v = b.clone().sub(a);
    let o = box(
      layer,
      sill,
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      0.2,
      0.15,
      v.length(),
    );
    o.rotation.y = Math.atan2(v.x, v.z);
  }
}
const bh = group(layer);
for (let s = 45; s <= 91; s += 2.15) {
  for (let side of [-1, 1]) {
    const d = side * (halfWidth(s) + 0.19),
      xx = roadX(s) + d,
      hh = roadY(s);
    box(bh, vermilion, xx, hh + 0.72, -s, 0.2, 1.45, 0.21);
    box(bh, brightRed, xx, hh + 1.43, -s, 0.28, 0.13, 0.3);
    oval(bh, bronze, xx, hh + 1.57, -s, 0.14, 0.19, 0.14);
    if (s < 90)
      for (let h of [0.39, 0.84, 1.28]) {
        let next = s + 2.15;
        rod(
          bh,
          h === 1.28 ? blackwood : vermilion,
          [xx, hh + h, -s],
          [
            roadX(next) + side * (halfWidth(next) + 0.19),
            roadY(next) + h,
            -next,
          ],
          h === 1.28 ? 0.074 : 0.065,
        );
      }
    if (Math.round((s - 45) / 2.15) % 3 === 0) {
      box(bh, timber, xx, hh - 4.9, -s, 0.56, 10, 0.62);
      rod(
        bh,
        timber,
        [xx, hh - 0.4, -s],
        [roadX(s + 5) + d, hh - 4.5, -s - 5],
        0.18,
      );
    }
  }
}
for (let s = 0; s < L; s += 1.5) {
  if (s < 43 || s > 92) continue;
  const x = roadX(s),
    y = roadY(s);
  box(
    bh,
    blackwood,
    x,
    y - 0.34,
    -s,
    2 * halfWidth(s) + 0.5,
    0.62,
    1.58,
  ).rotation.y = axis(s);
}
for (let s of [43, 89, 98, 116, 132, 142, 153, 175, 191, 206])
  for (let side of [-1, 1]) {
    const d = side * (halfWidth(s) + 0.55);
    stoneLamp(layer, roadX(s) + d, roadY(s) - 0.08, -s, 0.75 + (s % 3) * 0.13);
  }
for (let [s, num] of [
  [6, 5],
  [24, 4],
  [34, 5],
  [50, 6],
  [84, 6],
  [124, 4],
  [155, 5],
  [200, 4],
]) {
  const x = roadX(s),
    h = 5.68 + (s % 3) * 0.23,
    w = halfWidth(s) + 1.18,
    post = group(layer, x, roadY(s), -s, axis(s));
  for (let side of [-1, 1]) {
    rod(post, blackwood, [side * w, 0, 0], [side * w, h + 0.12, 0], 0.09, 0.06);
  }
  let prev;
  for (let i = 0; i <= 24; i++) {
    let u = i / 24,
      pos = [
        w * (2 * u - 1),
        h - 0.95 * Math.sin(Math.PI * u),
        0.3 * Math.sin(Math.PI * u),
      ];
    if (prev) rod(post, bronze, prev, pos, 0.02);
    prev = pos;
  }
  for (let i = 0; i < num; i++) {
    let u = (i + 0.65) / (num + 0.3);
    lantern(
      post,
      w * (2 * u - 1),
      h - 0.95 * Math.sin(Math.PI * u) - 0.58,
      0.3 * Math.sin(Math.PI * u),
      0.75 + (i % 2) * 0.14,
    );
  }
}
const roadGeo = (() => {
  const crossLane=[];
  let p = [],
    uv = [],
    ix = [];
  for (let s = 0; s <= L; s += 0.5) {
    for (let side of [-1, 1]) {
      let x = roadX(s) + side * halfWidth(s);
      p.push(x, roadY(s) + 0.037, -s);
      uv.push(x / 3.25, s / 3.25);crossLane.push(side);
    }
    if (s) {
      let k = p.length / 3 - 2;
      ix.push(k - 2, k - 1, k + 1, k - 2, k + 1, k);
    }
  }
  const path=geometry(p,null,ix,uv);path.setAttribute("roadLane",new T.Float32BufferAttribute(crossLane,1));return path;
})();
const lookingGlass = new Reflector(new T.PlaneGeometry(2, 2), {
  textureWidth: 768,
  textureHeight: 432,
  multisample: 0,
  clipBias: 0.002,
});
lookingGlass.rotateX(-Math.PI / 2);
lookingGlass.frustumCulled = false;
lookingGlass.material.colorWrite = false;
lookingGlass.material.depthWrite = false;
lookingGlass.renderOrder = -100;
scene.add(lookingGlass);
const wetShader = {
  refl: { value: lookingGlass.getRenderTarget().texture },
  rm: { value: new T.Matrix4() },
  dif: { value: tex.granite },
  pathScan:{value:tex.forest_track},
  slipGravel:{value:tex.cape_road},
  humus:{value:tex.jukai_ground},rootsPhoto:{value:tex.jukai_roots},
  rel: { value: tex.granite_relief },
  tm: { value: 0 },
  routeDusk: { value: 0 },
  bike: { value: V(0, 0, 0) },
  heading: { value: new T.Vector2(0, -1) },
  sunDir: { value: shaft },
  lamps: { value: Array.from({ length: 16 }, () => V(0, -100, 0)) },
};
const wetVert = `varying vec3 wp;varying vec2 st;varying vec4 rr;uniform mat4 rm;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;st=uv;rr=rm*p;gl_Position=projectionMatrix*viewMatrix*p;}`;
const roadMat = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: wetShader,
  vertexShader: wetVert.replace("void main(){","attribute float roadLane;varying float pathLane;void main(){pathLane=roadLane;"),
  fragmentShader:
    `varying vec3 wp;varying vec2 st;varying vec4 rr;uniform sampler2D dif,rel,refl,pathScan,slipGravel,humus,rootsPhoto;varying float pathLane;uniform vec3 lamps[16],bike,sunDir;uniform float routeDusk;uniform vec2 heading;uniform float tm;` +
    shaderNoise +
    `
void main(){vec4 bump=texture2D(rel,st);vec3 albedo=texture2D(dif,st).rgb;float wet=smoothstep(.32,.82,bump.b+.22*(fb(wp.xz*.45)-.5));vec3 n=normalize(vec3((bump.r-.5)*.97,1.,(bump.g-.5)*.97));vec3 eye=normalize(cameraPosition-wp);
vec2 q=rr.xy/rr.w;float graze=pow(1.-max(eye.y,0.),2.4);vec2 p=q+vec2(n.x,n.z)*(.003+.004*graze)+.0018*(vec2(fb(wp.xz*4.),fb(wp.zx*4.))-.5);
vec3 environment=texture2D(refl,p).rgb*.42+texture2D(refl,p+vec2(.0018,.0012)).rgb*.29+texture2D(refl,p-vec2(.0019,.0014)).rgb*.29;
vec3 lit=vec3(.43,.48,.55)+vec3(.34,.20,.11)*max(dot(n,sunDir),0.);vec3 sheen=vec3(0.);
for(int i=0;i<16;i++){vec3 ray=lamps[i]-wp;float d2=max(1.,dot(ray,ray));vec3 l=normalize(ray);lit+=vec3(5.,2.10,.68)*max(dot(n,l),0.)/d2;sheen+=vec3(2.2,.87,.27)*pow(max(dot(n,normalize(l+eye)),0.),57.)/(1.+d2*.052);}
vec2 a=wp.xz-bike.xz;float f=dot(a,heading);float side=length(a-heading*f);float head=smoothstep(.65,3.,f)*(1.-smoothstep(3.,12.,f))*(1.-smoothstep(.18,.64+.16*f,side));lit+=vec3(1.38,1.04,.62)*head;
vec2 local=wp.xz-bike.xz;float wl=dot(local,heading);float wt=length(local-heading*wl);float contact=min(abs(wl-.72),abs(wl+.71));float tireShade=1.-.89*exp(-wt*wt/.025-contact*contact/.060);float station=mod(-wp.z,7368.);float bambooBand=smoothstep(169.,195.,station)*(1.-smoothstep(222.,239.,station));float shade=fb(vec2(wp.x*.72+wp.z*.20,wp.z*.08));lit*=mix(1.,.40+.64*smoothstep(.26,.67,shade),bambooBand);float gravel=smoothstep(287.,322.,station)*(1.-smoothstep(378.,410.,station));albedo=mix(albedo,vec3(.129,.098,.062)*(.42+.94*fb(wp.xz*3.))*(.78+.44*nn(wp.xz*39.)),gravel*.93);float az=6.2831853*(station-168.*smoothstep(496.,623.,station)+84.*smoothstep(705.,766.,station)+12.*smoothstep(929.,982.,station))/228.;float rx=5.8*sin(2.*az-.95)+4.2*sin(az+.2)+1.55*sin(4.*az-.15)+5.1*smoothstep(354.,382.,station)*(1.-smoothstep(412.,436.,station))-7.6*smoothstep(234.,264.,station)*(1.-smoothstep(282.,309.,station));float rut=abs(abs(wp.x-rx)-.68);float grit=nn(wp.xz*64.);albedo*=mix(1.,.70+.28*smoothstep(.06,.38,rut)+.29*grit,gravel);float gateSpan=smoothstep(169.,175.,station)*(1.-smoothstep(224.,232.,station));float gp=(station-173.4+.20*(wp.x-rx)-1.75)/3.62;float barShadow=exp(-pow((fract(gp+.5)-.5)/.115,2.));lit*=1.-.29*gateSpan*barShadow;float pool=fb(wp.xz*vec2(.54,.27)+10.);lit+=vec3(.68,.45,.17)*gateSpan*smoothstep(.46,.72,pool)*(1.-barShadow);wet*=1.-.90*gravel;float deck=smoothstep(597.,600.,station)*(1.-smoothstep(661.,664.,station));
deck=max(deck,smoothstep(807.,811.,station)*(1.-smoothstep(850.,854.,station)));deck=max(deck,smoothstep(983.,988.,station)*(1.-smoothstep(1074.,1081.,station)));float spit=smoothstep(1273.,1295.,station)*(1.-smoothstep(1368.,1391.,station));
albedo=mix(albedo,vec3(.41,.319,.218)*(.60+.68*fb(wp.xz*3.6))*(.72+.50*nn(wp.xz*83.)),.92*spit);
wet*=1.-spit*.82;
deck=max(deck,smoothstep(1553.,1556.,station)*(1.-smoothstep(1598.,1604.,station)));float board=floor(-wp.z*3.45);float seamWidth=abs(fract(-wp.z*3.45)-.5);
float timberVein=fb(vec2(wp.x*2.1,-wp.z*28.))+nn(wp.xz*84.)*.13;
vec3 woodDeck=mix(vec3(.063,.039,.028),vec3(.234,.146,.081),timberVein)*(.83+.27*hh(vec2(board,17.)));
albedo=mix(albedo,woodDeck*(1.-.57*smoothstep(.445,.50,seamWidth)),deck);
wet=mix(wet,.33+.28*timberVein,deck);lit*=mix(vec3(1.),vec3(.32,.40,.59),routeDusk);float fall=length(bike.xz-wp.xz);float shadow=1.-.56*exp(-pow(fall/.64,2.));vec3 c=mix(albedo*lit*shadow,environment,wet*(.051+.44*graze))*mix(.42,1.,smoothstep(.04,.63,fall))+sheen*(.035+.13*wet);
float frost=smoothstep(1606.,1664.,station)*(1.-smoothstep(1827.,1872.,station));
float winterX=rx-5.1*smoothstep(1621.,1673.,station)*(1.-smoothstep(1706.,1741.,station))+6.4*smoothstep(1703.,1746.,station)*(1.-smoothstep(1773.,1816.,station));
float ruts=abs(abs(wp.x-winterX)-.71),snowdetail=fb(wp.xz*vec2(1.12,2.40)),powder=smoothstep(.09,.54,ruts+snowdetail*.28-.15);
float ridge=fb(wp.xz*vec2(9.1,.61));
vec3 snowColor=mix(vec3(.50,.585,.65),vec3(.98,1.0,.98),.39*ridge+.61*snowdetail);
c=mix(c,snowColor*(.72+.28*lit),frost*(.49+.43*powder));
float works=smoothstep(1851.,1892.,station)*(1.-smoothstep(2058.,2101.,station));
vec3 flagstone=mix(vec3(.192,.171,.140),vec3(.36,.324,.262),bump.b)*(.68+.43*fb(wp.xz*1.8)+.23*nn(wp.xz*36.));
float longShadow=1.-.29*(1.-smoothstep(1.65,2.95,abs(station-1951.-(wp.x-rx)*.49)));
c=mix(c,(flagstone*(.66+.33*lit)*longShadow+.067*environment*wet)*(.85+.15*shadow),works*.91);
float quay=smoothstep(2045.,2110.,station)*(1.-smoothstep(2260.,2312.,station));
vec3 slate=mix(vec3(.105,.114,.127),vec3(.225,.222,.198),bump.b)*(.70+.36*fb(wp.xz*1.7)+.20*nn(wp.xz*42.));
c=mix(c,slate*(.54+.44*lit)*(.77+.23*shadow)+environment*wet*.13,quay*.94);
float oldWay=smoothstep(2252.,2277.,station)*(1.-smoothstep(2482.,2540.,station));
float cavern=smoothstep(2277.,2286.,station)*(1.-smoothstep(2320.,2333.,station));
float pebble=fb(wp.xz*3.9)*.72+nn(wp.xz*39.)*.28;
float mica=smoothstep(.74,.88,nn(wp.xz*62.))*smoothstep(.46,.62,pebble);
vec3 bellGrit=mix(vec3(.070,.079,.074),vec3(.24,.218,.158),pebble);
vec3 oldColor=bellGrit*(.52+.49*lit)*mix(1.,.62,cavern)*(.69+.31*shadow)+environment*wet*(.054+.085*cavern)+mica*.018;
float tunnelHead=exp(-wt*wt/8.)*exp(-pow((wl-5.8)/4.,2.));
oldColor*=1.-cavern*.21;
float slit=exp(-pow((station-2310.3-(wp.x-rx)*.65)/3.02,2.))*(.62+.38*fb(wp.xz*2.25));
oldColor+=vec3(.063,.051,.028)*cavern*tunnelHead+vec3(.19,.26,.28)*slit;
c=mix(c,oldColor,oldWay*.94);
float castleBand=smoothstep(2452.,2491.,station)*(1.-smoothstep(2718.,2761.,station));
vec3 castleRoad=mix(vec3(.098,.110,.106),vec3(.268,.252,.211),bump.b*.65+.32*fb(wp.xz*3.8));
castleRoad*=.68+.42*fb(wp.xz*1.7)+.19*nn(wp.xz*37.);
c=mix(c,castleRoad*(.61+.38*lit)*(.70+.30*shadow)+environment*wet*.085,castleBand*.92);
float hike=smoothstep(2456.,2501.,station)*(1.-smoothstep(2945.,2994.,station));
vec2 trailUV=wp.xz*.32+vec2(.13,.061)*sin(wp.z*.33+wp.x*.23);
vec3 soil=texture2D(pathScan,trailUV).rgb, soil2=texture2D(pathScan,wp.zx*vec2(-.155,.155)+.57).rgb;
float pathShade=fb(vec2(wp.x*.91+wp.z*.28,wp.z*.16));
float shoulder=smoothstep(.52,.99,abs(pathLane)+.14*(soil2.g-.5)), track=exp(-pow((abs(pathLane+.054*sin(station*.12))-.26)/.13,2.));
float mineral=dot(soil,vec3(.25,.57,.18)),broken=dot(soil2,vec3(.3,.5,.2));
vec3 worn=vec3(.040,.046,.045)+vec3(.25,.23,.20)*mineral*mineral;
worn=mix(worn,mix(vec3(.027,.034,.023),soil*vec3(.31,.25,.18),.65),shoulder*(.50+.48*pathShade));
worn*=mix(.95,.54,track)*(.54+.73*smoothstep(.31,.66,pathShade+.16*(broken-.5)))*(.76+.22*shadow);
worn+=environment*track*.13*smoothstep(.40,.67,fb(wp.xz*.51));
c=mix(c,worn,hike*.93);
float coastLane=smoothstep(2910.,2961.,station)*(1.-smoothstep(3166.,3216.,station));
vec3 tidalRoad=mix(vec3(.070,.077,.073),vec3(.18,.171,.144),pow(mineral,.82));
tidalRoad*=.69+.48*pathShade+.16*broken;tidalRoad=mix(tidalRoad,soil*vec3(.35,.30,.19),shoulder*.54);
tidalRoad*=1.-.33*track;tidalRoad+=.095*environment*track;
c=mix(c,tidalRoad,coastLane);
float hillsideLane=smoothstep(3144.,3208.,station)*(1.-smoothstep(3406.,3462.,station));
vec3 farmLane=mix(vec3(.044,.043,.031),vec3(.156,.132,.086),mineral*.73+broken*.27);
farmLane*=.69+.51*pathShade;farmLane*=1.-.22*track;farmLane+=environment*track*.089*smoothstep(.40,.67,broken);
c=mix(c,farmLane,hillsideLane*.95);
float stoneLane=smoothstep(3390.,3442.,station)*(1.-smoothstep(3612.,3665.,station));
float chipField=fb(wp.xz*2.81+.13*wp.y);
vec2 strandUV=wp.xz*.41+vec2(.041*sin(wp.z*.16),.047*cos(wp.x*.41));
vec3 aggregate=texture2D(slipGravel,strandUV).rgb, shoreGrain=texture2D(slipGravel,wp.zx*vec2(-.89,.85)+.37).rgb;
vec3 wetSlate=(aggregate*.57+shoreGrain*.20+vec3(.014,.022,.019))*(.59+.74*chipField);
float shaleValue=dot(wetSlate,vec3(.26,.58,.16));wetSlate=mix(wetSlate,shaleValue*vec3(.86,.94,.91),.68);
wetSlate*=1.-.27*track;wetSlate=mix(wetSlate,wetSlate*vec3(.83,.94,.66)+.018,shoulder*.49);
float pocket=smoothstep(.48,.71,broken)*track;wetSlate+=environment*(.038+.13*pocket);
float archShade=smoothstep(3487.,3500.,station)*(1.-smoothstep(3512.,3529.,station));
float saltRunoff=smoothstep(.53,.71,fb(vec2(wp.x*.53+wp.z*.17,wp.z*.27)))*(.25+.75*track);
wetSlate=mix(wetSlate,environment*vec3(.26,.31,.32)+wetSlate*.52,saltRunoff);
c=mix(c,wetSlate*(1.-.47*archShade),stoneLane);
float rimRoad=smoothstep(3594.,3645.,station)*(1.-smoothstep(3960.,4034.,station));
vec3 dustyTrack=(.45*soil+.32*aggregate+.016)*vec3(1.03,.91,.78);
dustyTrack=mix(vec3(dot(dustyTrack,vec3(.25,.59,.16)))*vec3(.84,.90,.82),dustyTrack,smoothstep(3664.,3730.,station));
dustyTrack+=vec3(.135,.120,.090)*(.56+.50*chipField)*smoothstep(3715.,3818.,station);
float shorePath=smoothstep(3778.,3845.,station);
float wash=fb(wp.xz*vec2(.36,.115)+vec2(1.3*broken,.31*track));
vec3 lakeGravel=vec3(.137,.125,.096)*(.59+.97*aggregate+.34*shoreGrain)+vec3(.075,.064,.052)*wash;
dustyTrack=mix(dustyTrack,lakeGravel,shorePath*.83);
dustyTrack*=.76+.46*pathShade;dustyTrack*=1.-.21*track;
c=mix(c,dustyTrack,rimRoad);
float flowRoad=smoothstep(3940.,4001.,station)*(1.-smoothstep(4193.,4255.,station));
float caveLight=smoothstep(4039.,4084.,station)*(1.-smoothstep(4154.,4196.,station));
vec3 lavaRoad=(aggregate*.64+shoreGrain*.20+.013)*vec3(.72,.75,.68)*(.62+.69*chipField);
lavaRoad*=mix(.79,1.10,pathShade)*(1.-.24*track);
lavaRoad=mix(lavaRoad,lavaRoad*vec3(.56,.64,.70)+vec3(.008,.014,.021)*track,caveLight*.9);
c=mix(c,lavaRoad,flowRoad);
if(flowRoad>.001){
 vec2 g=vec2(wp.x,station-4050.);
 vec3 dirt=texture2D(humus,g*.53).rgb,trailRoots=texture2D(rootsPhoto,g*.47+vec2(.28,.37)).rgb;
 float wheelBed=1.-smoothstep(.11,.29,abs(abs(pathLane)-.43));
 float verge=smoothstep(.57,.91,abs(pathLane)+.15*fb(g*.43));
 vec3 soilBed=mix(dirt*.61,trailRoots*.72,verge*.85);
 soilBed=mix(soilBed,vec3(dot(dirt,vec3(.25,.60,.15)))*vec3(.61,.67,.70),wheelBed*.73);
 float gap=smoothstep(.19,.75,sin(station*.24+wp.x*.47)+.59*fb(g*.32));
 vec3 under=mix(soilBed*.31+vec3(.007,.013,.019),soilBed*.74+vec3(.013,.020,.021),gap*.80);
 c=mix(c,mix(soilBed,under,caveLight),flowRoad*.96);
}
float pampasRoad=smoothstep(4181.,4231.,station)*(1.-smoothstep(4402.,4491.,station));
if(pampasRoad>.001){
 vec2 g=vec2(wp.x,station-4300.);vec3 grit=texture2D(slipGravel,g*.63+vec2(.08,.27)).rgb;
 vec3 gravel=texture2D(dif,g*.53+vec2(.39,.59)).rgb,roadDirt=texture2D(humus,g*.49).rgb;
 float pebbles=dot(grit*.56+gravel*.44,vec3(.26,.52,.22));
 float worn=1.-smoothstep(.13,.38,abs(abs(pathLane)-.44));
 float verge=smoothstep(.68,.99,abs(pathLane)+.14*fb(g*.72));
 vec3 lane=vec3(.138,.119,.082)*(.49+1.8*pebbles+.37*fb(g*.88));
 lane=mix(lane,lane*vec3(.77,.79,.76),worn*.81);
 lane=mix(lane,.56*roadDirt+vec3(.029,.036,.016),verge*.78);
 c=mix(c,lane,pampasRoad);
}
float gorgeLane=smoothstep(4378.,4422.,station)*(1.-smoothstep(4590.,4650.,station));
if(gorgeLane>.001){
 vec2 g=vec2(wp.x,station-4420.);
 vec3 stone=texture2D(slipGravel,g*.41).rgb,loam=texture2D(humus,g*.31).rgb;
 float shafts=.55+.43*smoothstep(.40,.73,fb(g*.18+fb(g*.47)*.72));
 float broken=fb(g*6.5),edge=smoothstep(.58,1.02,abs(pathLane)+.16*broken);
 vec3 gravel=vec3(.067,.067,.061)+stone*.37+.16*loam;
 gravel=mix(gravel,vec3(.119,.075,.037)*(.55+1.25*broken),.73*edge);
 vec3 leaves=texture2D(pathScan,g*.236+.05*fb(g*.24)).rgb;
 float litter=.31+.46*edge+.17*fb(g*.60);
 gravel=mix(gravel,.79*leaves+vec3(.023,.020,.017),litter);
 c=mix(c,gravel*shafts,gorgeLane);
}
float grottoLane=smoothstep(4578.,4630.,station)*(1.-smoothstep(4806.,4857.,station));
if(grottoLane>.001){
 vec2 g=vec2(wp.x,station-4660.);float under=smoothstep(4630.,4657.,station)*(1.-smoothstep(4776.,4802.,station));
 vec3 dirt=texture2D(humus,g*.32).rgb,stone=texture2D(slipGravel,g*.32).rgb;
 float grain=fb(g*.90);vec3 lane=(.47*stone+.22*dirt+vec3(.046,.045,.040))*(.70+.48*grain);
 float ledge=smoothstep(.49,.90,abs(pathLane)+.16*grain);
 vec3 shale=texture2D(rootsPhoto,g*.51+vec2(.38,.58)).rgb;
 lane=mix(lane,shale*.55+vec3(.027,.036,.029),ledge*.52);
 float lamp=.5+.5*cos((station-4652.)*.269);float sheen=pow(lamp,9.)*smoothstep(.19,.68,fb(g*1.46));
 lane=mix(lane,lane*vec3(.39,.45,.48)+vec3(.058,.039,.016)*sheen+.028*stone*graze,under);
 c=mix(c,lane,grottoLane);
}
c*=1.-frost*.33*exp(-wt*wt/.17-wl*wl/1.13);c*=tireShade;float dist=length(wp-cameraPosition);c=mix(c,mix(vec3(.29,.275,.33),vec3(.229,.235,.184),pampasRoad),1.-exp(-.000034*dist*dist));gl_FragColor=vec4(c,1.);}`,
});
mesh(roadGeo, roadMat, layer);
const waterMat = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: wetShader,
  vertexShader: wetVert,
  fragmentShader:
    `varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;` +
    shaderNoise +
    `
void main(){vec2 uv=rr.xy/rr.w;float v=fb(wp.xz*vec2(.30,1.1)+vec2(.17,-.32)*tm);uv+=vec2((v-.5)*.012,(v-.5)*.026);vec3 c=texture2D(refl,uv).rgb;
vec3 deep=mix(vec3(.047,.092,.105),vec3(.10,.18,.175),v);gl_FragColor=vec4(mix(deep,min(c,vec3(.64,.68,.71)),.32)+.065*smoothstep(.59,.78,v),1.);}`,
});
let water = mesh(new T.PlaneGeometry(285, L), waterMat, layer);
water.rotation.x = -Math.PI / 2;
water.position.set(-30, -10.2, -L * 0.5);
// A torii stands in the gorge, below the bridge, surrounded by real reflections and drifting mist.
function torii(x, s, base, size) {
  let g = group(layer, x, base, -s, 0.16);
  g.scale.setScalar(size);
  for (let side of [-1, 1]) {
    rod(g, vermilion, [side * 2.51, 0, 0], [side * 2.33, 4.47, 0], 0.25, 0.225);
    rod(g, blackwood, [side * 2.5, 0, 0], [side * 2.47, 0.93, 0], 0.255, 0.254);
  }
  box(g, vermilion, 0, 3.64, 0, 5.88, 0.23, 0.33);
  box(g, vermilion, 0, 4.32, 0, 6.43, 0.28, 0.43);
  box(g, vermilion, 0, 3.98, 0, 0.27, 0.7, 0.27);
  let last;
  for (let j = 0; j <= 16; j++) {
    let u = j / 8 - 1,
      q = [u * 3.66, 4.56 + 0.29 * Math.abs(u) ** 4, 0];
    if (last) rod(g, blackwood, last, q, 0.17);
    last = q;
  }
}
torii(roadX(62) - 19, 63, -10.3, 1.72);
