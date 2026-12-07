import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
const TAU = Math.PI * 2,
  L = 7368,
  routeLength = 9720,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t;
const lerp = mix;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const wrap = (v, n) => ((v % n) + n) % n;
function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rand = rng(14679),
  V = (x, y, z) => new T.Vector3(x, y, z);
function hash(i, j) {
  let v = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const a = Math.floor(x),
    b = Math.floor(y),
    u = smooth(0, 1, x - a),
    v = smooth(0, 1, y - b);
  return mix(
    mix(hash(a, b), hash(a + 1, b), u),
    mix(hash(a, b + 1), hash(a + 1, b + 1), u),
    v,
  );
}
function fractal(x, y) {
  return (
    0.53 * noise(x, y) +
    0.27 * noise(x * 2.09 + 13, y * 2.09) +
    0.13 * noise(x * 4.34, y * 4.34 + 8) +
    0.07 * noise(x * 8.73 + 7, y * 8.73)
  );
}
const scene = new T.Scene();
scene.fog = new T.FogExp2(0x7f808b, 0.0064);
const camera = new T.PerspectiveCamera(55, 16 / 9, 0.09, 2700);
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector("canvas"),
  antialias: true,
  preserveDrawingBuffer: false,
  powerPreference: "high-performance",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const skyLight = new T.HemisphereLight(0xb6c6ea, 0x66616b, 1.37);
const sun = new T.DirectionalLight(0xffb981, 1.75);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -29,
  right: 29,
  top: 29,
  bottom: -29,
  far: 142,
  near: 1,
});
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.025;
scene.add(skyLight, sun, sun.target);
const layer = new T.Group();
scene.add(layer);
const mesh = (g, m, p = layer) => {
  let o = new T.Mesh(g, m);
  p.add(o);
  return o;
};
const material = (color, opts = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.79, ...opts });
const canvasTex = (cn) => {
  const t = new T.CanvasTexture(cn);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const tex = {};
const loader = new T.TextureLoader();
let loadedTextures = 0;
const totalTextures = Object.keys(window.ASSETS).length;
await Promise.all(
  Object.entries(window.ASSETS).map(async ([key, data]) => {
    let t = await loader.loadAsync(data);
    t.colorSpace =
      key.startsWith("hida_") || key.endsWith("_n") || key === "granite_relief"
        ? T.NoColorSpace
        : T.SRGBColorSpace;
    if (key.startsWith("scan_")) t.flipY = false;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    tex[key] = t;
    window.rideHost.progress(++loadedTextures,totalTextures);
  }),
);
window.rideHost.assembling();
const geometry = (pos, col, ids, uv) => {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  if (ids) g.setIndex(ids);
  g.computeVertexNormals();
  return g;
};
const boxG = new T.BoxGeometry(),
  cylG = new T.CylinderGeometry(1, 1, 1, 12),
  sphereG = new T.SphereGeometry(1, 20, 14);
const mat = material;
// Static meshes are instanced by architecture module and material. This preserves culling, UVs and per-building variations.
const part = (group, g, m, x, y, z, sx, sy, sz) => {
  const o = mesh(g, m, group);
  o.position.set(x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
};
const piece = part,
  box = (p, m, x, y, z, w, h, d) => part(p, boxG, m, x, y, z, w, h, d);
const oval = (p, m, x, y, z, w, h, d) => part(p, sphereG, m, x, y, z, w, h, d);
const tapers = new Map();
function rod(p, m, a, b, r, rr = r) {
  const ratio = Math.round((rr / r) * 100) / 100;
  if (!tapers.has(ratio))
    tapers.set(
      ratio,
      ratio === 1 ? cylG : new T.CylinderGeometry(ratio, 1, 1, 10),
    );
  const dir = V(...b).sub(V(...a));
  const o = part(
    p,
    tapers.get(ratio),
    m,
    (b[0] + a[0]) / 2,
    (b[1] + a[1]) / 2,
    (b[2] + a[2]) / 2,
    r,
    dir.length(),
    r,
  );
  o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return o;
}
function batch(group) {
  group.updateWorldMatrix(true, true);
  const inv = group.matrixWorld.clone().invert(),
    sets = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    let key = o.geometry.uuid + o.material.uuid;
    if (!sets.has(key)) sets.set(key, [o.geometry, o.material, []]);
    sets.get(key)[2].push(inv.clone().multiply(o.matrixWorld));
  });
  group.clear();
  for (const [g, m, poses] of sets.values()) {
    const o = new T.InstancedMesh(g, m, poses.length);
    poses.forEach((a, i) => o.setMatrixAt(i, a));
    o.castShadow = !m.transparent;
    o.receiveShadow = true;
    group.add(o);
  }
}
function group(p = layer, x = 0, y = 0, z = 0, angle = 0) {
  const o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  o.rotation.y = angle;
  return o;
}
const timber = mat("#b1a197", { map: tex.timber }),
  blackwood = mat("#746c65", { map: tex.timber }),
  plaster = mat("#bbb49e"),
  vermilion = mat("#903a29", { roughness: 0.52 }),
  brightRed = mat("#b65335", { roughness: 0.5 }),
  gilt = mat("#ae9169", { metalness: 0.47, roughness: 0.43 }),
  bronze = mat("#463f35", { metalness: 0.31 });
const tiles = mat("#374049", { roughness: 0.5, side: T.DoubleSide }),
  edge = mat("#657078", { roughness: 0.4 }),
  stonewall = mat("#8a8c90", { map: tex.wall }),
  sill = mat("#686a70");
const papers = [
  ["#ffd693", "#feaf61", 0.92],
  ["#f2cc9d", "#e39560", 0.55],
  ["#d0b99e", "#e29b6e", 0.22],
  ["#e9c291", "#eba056", 0.72],
].map(([c, e, i]) => mat(c, { emissive: e, emissiveIntensity: i }));
const chok = new T.MeshBasicMaterial({ map: tex.chochin, color: "#ffdeb8" });
chok.color.multiplyScalar(1.52);
const interiors = Array.from({ length: 8 }, (_, i) =>
  mat("#d8bda7", {
    map: tex["room" + i],
    emissive: "#f1c29a",
    emissiveMap: tex["room" + i],
    emissiveIntensity: i % 3 === 0 ? 0.73 : 0.42,
  }),
);
const signM = Array.from({ length: 8 }, (_, i) =>
  mat("#ffead5", {
    map: tex["sign" + i],
    emissive: "#342319",
    side: T.DoubleSide,
  }),
);
const fabricM = Array.from({ length: 8 }, (_, i) =>
  mat("#e5dccc", { map: tex["curtain" + i], side: T.DoubleSide }),
);
const plane = new T.PlaneGeometry(1, 1);
function zone(s, a, b, c, d) {
  return smooth(a, b, s) * (1 - smooth(c, d, s));
}
function roadPhase(s) {
  s = wrap(s, L);
  return ((s - 168 * smooth(496, 623, s) + 84 * smooth(705,766,s) + 12 * smooth(929,982,s)) / 228) * TAU;
}
const kitaDEM=asoRaster(tex['kita-relief']);
function kitaElevation(x,s){
 const e=(s-6947.)/.85,n=-(x+67.)/.85;
 return .85*(kitaDEM((e+2700.)/5550.,(n+1700.)/3950.)-240.);
}
function kitaBase(x,s){
 const d=x-roadX(s),w=Math.abs(d),shoulder=roadY(s)-.125,real=kitaElevation(x,s);
 const rough=fractal(x*.093,s*.11);
 const divide=zone(s,6802,6848,6891,6984);
 const apron=shoulder+.25*(rough-.5)+.25*Math.sin(s*.09+.19*x);
 const earthen=apron+divide*smooth(3.8,11.6,w)*(2.4+5.3*rough+3.4*Math.sin(.047*s+.17*x));
 const far=mix(24.,118.,divide),bench=mix(earthen,real,smooth(3.45+40.*divide,far,w));
 const ditch=zone(s,6973,7013,7209,7258)*Math.exp(-(((d+halfWidth(s)+.95)/.57)**2));
 return bench-.53*ditch;
}
// Local alignment of the new lakeshore, in metres along the motorcycle route.
const lakeAlignment=[[7608,4,39.2],[7665,-2,36.8],[7702,-18,31.6],[7734,-28,27.2],[7768,-17,24.3],[7794,-24,24.8],[7825,-24,23.5],[7851,-16,20.7],[7876,-23,20.1],[7906,-9,17.9],[7933,-5,14.7],[7971,-8,11.3],[8000,5,9.1],[8026,9,7.4],[8050,2,6.3],[8077,-10,5.6],[8105,-9,6.2],[8147,-6,8.9],[8199,6,13.1],[8270,9,3.8]];
const basinAlignment=[[8103,-9,6.2],[8127,-9,8.3],[8150,4,13.4],[8181,11,21.3],[8218,-2,32.2],[8253,-13,43.7],[8285,-3,53.6],[8317,7,58.2],[8351,-4,61.6],[8381,13.3,67.4],[8396,12.,69.1],[8406,7.4,70.40],[8417,-2.8,70.8],[8430,-15.4,68.98],[8441,-18.1,68.14],[8452,-15.,69.94],[8482,7.,82.8],[8509,15,88.2],[8542,12,92.6],[8577,2,86.2],[8612,1,76.4],[8657,12,42.3],[8705,3,4.1]];
const hozuGrade=[[8568,3,87.5],[8595,4,80.9],[8620,12,68.1],[8646,20,53.8],[8675,11,40.1],[8702,7,31.2],[8731,3,25.9],[8760,7,21.4],[8787,12,17.8],[8810,3,17.2],[8840,.1,18.4],[8865,-4.6,19.6],[8885,-6.3,19.8],[8902,-3.8,20.1],[8918,.5,20.6],[8938,-1.7,19.1],[8960,-4.0,16.9],[8984,-1.,16.4],[9005,3.1,17.1],[9036,10.0,17.9],[9068,4,20.5],[9096,12,15.2],[9153,5,5.4]];
function lakeRoadAt(s,axis,k=lakeAlignment){
 let i=1;
 while(i<k.length-1&&s>k[i][0])i++;
 const a=k[i-1],b=k[i],lo=k[Math.max(0,i-2)],hi=k[Math.min(k.length-1,i+1)],w=b[0]-a[0],u=clamp((s-a[0])/w,0,1);
 const v=u*u,u3=v*u;
 return (2*u3-3*v+1)*a[axis]+(u3-2*v+u)*w*(b[axis]-lo[axis])/(b[0]-lo[0])+(-2*u3+3*v)*b[axis]+(u3-v)*w*(hi[axis]-a[axis])/(hi[0]-a[0]);
}
let extendedRoad=false;
let plantingBasin=false,oldRiverGeometry=true;
const crestGuide=[[9040,10,18.4],[9064,4.,20.7],[9089,11.2,22.6],[9110,13,26.3],[9136,3,31.8],[9160,-6.2,37.2],[9183,-5.1,43.0],[9209,9.6,49.6],[9234,16.0,57.2],[9260,6.8,64.2],[9283,-3.8,71.2],[9302,-8.0,74.6],[9322,-4.0,72.8],[9347,5.2,68.4],[9368,10.2,61.5],[9391,8.8,54.3],[9413,-3.2,48.1],[9436,-10.1,42.8],[9458,-6.1,40.8],[9480,-1.7,40.3],[9501,1.0,39.8],[9520,-2.1,40.35],[9540,-5.2,41.42],[9560,-4.3,42.8],[9582,1.0,42.1],[9604,7.2,37.0],[9630,2.2,29.4],[9662,4.1,14.1],[9708,5.2,4.9]];

function roadX(station){
 const s=wrap(station,station<0&&!extendedRoad?L:(!extendedRoad?7824:plantingBasin?8736:oldRiverGeometry?9204:routeLength));
 if(!extendedRoad||s<7223)return legacyRoadX(s);
 const u=s-7223;
 const path=legacyRoadX(7223)+9.2*Math.sin(u*.031)+2.2*Math.sin(u*.071)-13.4*zone(s,7290,7330,7355,7387)+12.6*zone(s,7440,7486,7511,7549)-9.2*zone(s,7532,7566,7583,7620);
 const early=mix(legacyRoadX(s),path,smooth(7223,7255,s));
 if(s<=7618)return early;
 const shore=mix(early,lakeRoadAt(s,1),smooth(7618,7680,s));
 const bank=mix(shore,lakeRoadAt(s,1,basinAlignment),smooth(8103,8142,s));
 if(plantingBasin)return mix(bank,legacyRoadX(s-1368),smooth(8634,8704,s));
 const gorge=mix(bank,lakeRoadAt(s,1,hozuGrade),smooth(8568,8619,s));
 if(oldRiverGeometry||s<9046)return mix(gorge,legacyRoadX(s-1836),smooth(9085,9166,s));
 const ridge=mix(gorge,lakeRoadAt(s,1,crestGuide),smooth(9046,9080,s));
 return mix(ridge,legacyRoadX(s-2352),smooth(9632,9690,s));
}
function legacyRoadX(s) {
  s = wrap(s, L);
  let a = roadPhase(s);
  return (
    10.8*zone(s,6792,6854,6873,6906)-10.9*zone(s,6893,6944,6967,7016)+13.3*zone(s,6997,7056,7074,7123)-11.8*zone(s,7106,7151,7176,7217)+8.1*zone(s,7211,7250,7269,7318)+8.6*zone(s,6367,6435,6447,6499)-8.2*zone(s,6473,6518,6539,6591)+13.7*zone(s,6555,6618,6651,6696)-6.8*zone(s,6685,6722,6744,6803)+5.8*zone(s,6058,6104,6120,6169)-10.6*zone(s,6141,6186,6204,6250)+7.9*zone(s,6234,6277,6296,6340)-4.7*zone(s,6323,6360,6376,6411)+11.2*zone(s,5682,5743,5765,5827)-9.6*zone(s,5815,5854,5884,5925)+8.8*zone(s,5916,5965,5985,6031)-7.0*zone(s,6009,6048,6061,6129)+8.2*zone(s,5310,5352,5371,5420)-11.9*zone(s,5393,5441,5481,5534)+9.7*zone(s,5501,5539,5576,5619)-7.3*zone(s,5602,5652,5679,5721)+9.1*zone(s,5021,5069,5092,5123)-11.5*zone(s,5098,5140,5170,5228)+5.4*zone(s,5203,5247,5262,5310)+24.*zone(s,4822,4868,4894,4940)-8.4*zone(s,4912,4957,4980,5013)+3.7*zone(s,4990,5027,5046,5083)+5.3*zone(s,4585,4624,4636,4678)-6.3*zone(s,4660,4708,4723,4762)+4.1*zone(s,4740,4780,4790,4837)+
    8.3*zone(s,4178,4237,4246,4295)-12.9*zone(s,4255,4298,4321,4374)+4.7*zone(s,4340,4371,4394,4437)-6.9*zone(s,3950,4000,4025,4071)+7.4*zone(s,4040,4092,4116,4160)-4.6*zone(s,4120,4162,4181,4228)+10.2*zone(s,3596,3650,3677,3736)-6.8*zone(s,3722,3760,3795,3837)+4.6*zone(s,3835,3872,3905,3958)-4.6*zone(s,3391,3447,3470,3501)+2.4*zone(s,3502,3539,3564,3605)-3.8*zone(s,3160,3212,3239,3275)+6.4*zone(s,3253,3293,3327,3388)+4.8*zone(s,2911,2966,3001,3041)-3.1*zone(s,3052,3094,3126,3179)-7.4*zone(s,2710,2749,2775,2821)+6.4*zone(s,2812,2850,2875,2920)+5.8*zone(s,2461,2522,2549,2598)-5.2*zone(s,2571,2620,2655,2694)-2.5*zone(s,2256,2289,2305,2341)+5.6*zone(s,2329,2365,2391,2425)-2.4*zone(s,2405,2434,2455,2487)+3.7*zone(s,2054,2092,2110,2150)-3.5*zone(s,2140,2173,2212,2241)+3.9*zone(s,1854,1899,1928,1964)-4.3*zone(s,1960,1994,2027,2066)-5.1*zone(s,1621,1673,1706,1741)+6.4*zone(s,1703,1746,1773,1816)+7.7*zone(s,1371,1426,1458,1498)-7.3*zone(s,1471,1508,1538,1574)+5.8 * Math.sin(a * 2 - 0.95) +
    4.2 * Math.sin(a + 0.2) +
    1.55 * Math.sin(a * 4 - 0.15) +
    4.8 * zone(s, 180, 200, 216, 239) -
    7.6 * zone(s, 234, 264, 282, 309) +
    5.1 * zone(s, 354, 382, 412, 436)
  );
}
function roadY(station){
 const s=wrap(station,station<0&&!extendedRoad?L:(!extendedRoad?7824:plantingBasin?8736:oldRiverGeometry?9204:routeLength));
 if(!extendedRoad||s<=7222)return legacyRoadY(s);
 const grade=20.+27.*smooth(7232,7359,s)-18.*smooth(7365,7470,s)+5.8*zone(s,7470,7528,7565,7620)+12.2*smooth(7575,7653,s)+1.08*Math.sin((s-7260)*.041);
 const entered=mix(legacyRoadY(s),grade,smooth(7222,7269,s));
 if(s<=7618)return entered;
 const shore=mix(entered,lakeRoadAt(s,2)+11.6*zone(s,7794,7864,7917,7985),smooth(7618,7680,s));
 const pass=mix(shore,lakeRoadAt(s,2,basinAlignment),smooth(8103,8142,s));
 if(plantingBasin)return mix(pass,legacyRoadY(s-1368),smooth(8634,8704,s));
 const gorge=mix(pass,lakeRoadAt(s,2,hozuGrade),smooth(8568,8619,s));
 if(oldRiverGeometry||s<9046)return mix(gorge,legacyRoadY(s-1836),smooth(9085,9166,s));
 const ridge=mix(gorge,lakeRoadAt(s,2,crestGuide),smooth(9046,9080,s));
 return mix(ridge,legacyRoadY(s-2352),smooth(9632,9690,s));
}
function legacyRoadY(s) {
   const datum=zone(wrap(s,L),4560,4651,4794,4852);
   const cave=mix(originalGrade(s),1.67+.35*Math.sin((s-4672)*.038),datum);
   const dune=zone(wrap(s,L),4790,4878,5109,5140);
   const sand=dune?mix(cave,duneRoadGrade(s),dune):cave;
   const cove=zone(wrap(s,L),5001,5029,5339,5400);
   const terrace=-1.0+16.8*(1.-smooth(5005,5078,s))+11.4*zone(s,5080,5154,5252,5301)+14.8*zone(s,5050,5118,5160,5218)+7.6*zone(s,5164,5203,5229,5273)+5.2*zone(s,5250,5296,5317,5352)+.90*Math.sin((s-5060)*.046);
   const bay=mix(sand,terrace,cove),inland=zone(wrap(s,L),5302,5372,5754,5837);
   const grade=3.5+7.4*smooth(5350,5500,s)+4.3*zone(s,5498,5561,5592,5688)+1.8*Math.sin((s-5360)*.032);
   const forest=mix(bay,grade,inland);
   const climb=zone(wrap(s,L),5685,5760,6115,6236);
   const alpine=9.2+10.9*smooth(5702,5807,s)+7.1*zone(s,5833,5895,5953,6024)+19.4*smooth(5938,6082,s)+1.28*Math.sin((s-5750)*.045);
   const oldPass=mix(forest,alpine,climb);
   const cut=zone(wrap(s,L),6061,6143,6387,6425);
   const descent=5.15+29.*(1.-smooth(6057,6210,s))+4.1*(1.-smooth(6129,6293,s))+.55*Math.sin((s-6200)*.034);
   const river=mix(oldPass,descent,cut),strength=zone(wrap(s,L),6360,6440,6807,6883);
   const bluffGrade=7.2+62.0*smooth(6382,6571,s)+6.1*zone(s,6473,6544,6567,6613)+5.9*smooth(6598,6680,s)-17.0*smooth(6697,6825,s)+1.2*Math.sin((s-6460)*.041);
   const seaGrade=mix(river,bluffGrade,strength),k=zone(wrap(s,L),6790,6874,7268,7345);
   if(!k)return seaGrade;
   const path=s=>kitaElevation(roadX(s),s),floor=(path(s-4.8)+2.*path(s-2.4)+3.*path(s)+2.*path(s+2.4)+path(s+4.8))/9.;
   const gradeHere=1.25+floor+37.*(1.-smooth(6838.,6987.,s))+2.7*zone(s,7007,7049,7063,7102)+1.9*zone(s,7162,7201,7212,7256);
   return mix(seaGrade,gradeHere,k);
}
function originalGrade(s) {
  return (
    0.83 * Math.sin(roadPhase(s) - 0.8) +
    0.42 * Math.sin(2 * roadPhase(s) - 1.2) +
    9.6*zone(wrap(s,L),4382,4438,4455,4514)+23.3*zone(wrap(s,L),4159,4283,4310,4447)+3.6*zone(wrap(s,L),4208,4254,4279,4324)+8.1*zone(wrap(s,L),3936,4010,4024,4111)+3.9*zone(wrap(s,L),4083,4144,4172,4250)+9.9*zone(wrap(s,L),3591,3687,3946,4059)+14.2*zone(wrap(s,L),3605,3680,3690,3787)+4.15*zone(wrap(s,L),3766,3828,3847,3901)+3.85*zone(wrap(s,L),3388,3444,3476,3512)+2.67*zone(wrap(s,L),3448,3490,3557,3612)+27.3*zone(wrap(s,L),3138,3262,3305,3438)+4.9*zone(wrap(s,L),3148,3219,3364,3454)+6.4*zone(wrap(s,L),2902,2972,3006,3077)+2.2*zone(wrap(s,L),3014,3060,3145,3192)+9.8*zone(wrap(s,L),2672,2744,2760,2812)+5.4*zone(wrap(s,L),2783,2830,2866,2936)+17.8*zone(wrap(s,L),2442,2528,2566,2663)+5.1*zone(wrap(s,L),2573,2614,2700,2768)+5.72*zone(wrap(s,L),2236,2304,2356,2411)+2.9*zone(wrap(s,L),2335,2382,2469,2529)+1.8*zone(wrap(s,L),2072,2108,2130,2160)+4.6*zone(wrap(s,L),1824,1864,1890,1962)+14.7*zone(wrap(s,L),1598,1670,1708,1766)+7.1*zone(wrap(s,L),1691,1731,1817,1870)+18.8*zone(wrap(s,L),1360,1470,1512,1577)+5.55*zone(wrap(s,L),1504,1562,1609,1653)+9.2 * zone(wrap(s,L),935,1006,1071,1131) + 2.3 * zone(wrap(s,L),1075,1115,1140,1190) +
    5.2 * zone(wrap(s,L),770,816,851,890) + 3.25 * zone(wrap(s,L),860,891,944,973) +
    2.48 * zone(wrap(s,L),595,625,644,672) +
    7.7 * zone(wrap(s, L), 178, 250, 286, 348) +
    2.0 * zone(wrap(s, L), 290, 336, 379, 411)
  );
}
function halfWidth(s) {
  return (
    3.23 +
    0.28 * Math.cos(roadPhase(s) * 2) -
    0.42 * zone(wrap(s, L), 177, 191, 231, 243) +
    0.7 * smooth(85, 115, s) * (1 - smooth(137, 164, s))
  );
}
function axis(s) {
  return -Math.atan((roadX(s + 0.1) - roadX(s - 0.1)) / 0.2);
}
const B = (x, s, h = 0) => V(x, roadY(s) + h, -s);
// World-space sky density uses a periodic 3D noise field. The sampling volume drifts independently of road travel.
const N = 64,
  bytes = new Uint8Array(N ** 3),
  nr = rng(22881);
for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(nr() * 256);
const volume = new T.Data3DTexture(bytes, N, N, N);
volume.format = T.RedFormat;
volume.minFilter = volume.magFilter = T.LinearFilter;
volume.wrapS = volume.wrapT = volume.wrapR = T.RepeatWrapping;
volume.needsUpdate = true;
volume.unpackAlignment = 1;
const vn = `uniform highp sampler3D ns;float n3(vec3 p){return texture(ns,p/64.).r;} float fb3(vec3 p){return .51*n3(p)+.27*n3(p*2.03+13.1)+.135*n3(p*4.09+27.3)+.065*n3(p*8.27+41.)+.02*n3(p*16.35);}`;
const shaft = V(-0.47, 0.335, -1).normalize();
const skyMat = new T.ShaderMaterial({
  glslVersion: T.GLSL3,
  depthWrite: false,
  side: T.BackSide,
  uniforms: {
    ns: { value: volume },
    tm: { value: 0 },
    sunDir: { value: shaft },
    twilight: { value: 0 },
    ravineSky: {value:tex.ravine_dawn},
    dawnAmount: {value:0},
    coastDawn: {value:0},
    upland: {value:0},
    beachEvening:{value:0},dunePanorama:{value:tex.dune_sunset},
  },
  vertexShader: `out vec3 dr;void main(){dr=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:
    `in vec3 dr;out vec4 frag;uniform float tm,twilight,dawnAmount,coastDawn,upland,beachEvening;uniform sampler2D ravineSky,dunePanorama;uniform vec3 sunDir;` +
    vn +
    `
void main(){vec3 d=normalize(dr);float h=max(.001,d.y);float dotSun=max(dot(d,sunDir),0.);float hot=pow(dotSun,13.);
vec3 sky=mix(mix(vec3(.47,.42,.46),vec3(1.50,.65,.25),hot),vec3(.050,.111,.202),smoothstep(.014,.68,h));
sky+=vec3(.95,.40,.13)*pow(dotSun,82.);sky+=vec3(3.4,1.65,.54)*smoothstep(.99918,.99976,dotSun);
// Integrate extinction through a finite slab. Shadow samples travel toward the sun inside the same field.
float tr=1.;vec3 scattering=vec3(0.);
for(int i=0;i<19;i++){
 float layer=(float(i)+.5)/19.;float level=mix(330.,570.,layer);
 vec3 wp=d*level/(h+.025);vec3 p=vec3(wp.x*.0041+49.7+tm*.0051,level*.013,wp.z*.0041+25.2-tm*.0022);
 float macro=n3(p*.33+vec3(5.,1.2,8.));float detail=fb3(p);
 float shape=detail+.27*macro-.58-.12*pow(abs(2.*layer-1.),2.6);
 float density=smoothstep(.004,.185,shape)*smoothstep(.004,.055,h);
 float tau=1.-exp(-density*(.43+.18/(h+.17)));
 if(tau>.0002){
 vec3 beam=normalize(vec3(sunDir.x,sunDir.y*1.8+.34,sunDir.z));
 float light1=fb3(p+beam*.83)+.27*n3((p+beam*.83)*.33+vec3(5.,1.2,8.))-.58;
 float light2=n3(p+beam*2.1)+.27*macro-.62;
 float transmission=exp(-7.1*max(.0,light1)-2.5*max(.0,light2));
 float upper=smoothstep(.37,.90,layer);float silver=pow(dotSun,23.)*transmission;
 vec3 base=mix(vec3(.089,.109,.150),vec3(.20,.235,.285),upper);
 vec3 rim=mix(vec3(.77,.81,.85),vec3(1.29,.80,.55),hot);
 vec3 cloud=base+rim*(.15+.80*transmission)*(.73+.27*upper)+vec3(.43,.32,.22)*silver;
 scattering+=tr*tau*cloud;tr*=1.-tau;
 }
}
vec3 evening=mix(vec3(.21,.145,.19),vec3(.017,.034,.092),smoothstep(.0,.60,h));float star=n3(d*1391.);float spark=smoothstep(.85,.948,star)*smoothstep(.10,.48,h)*smoothstep(.70,.98,twilight);evening+=vec3(.23,.26,.30)*spark;evening+=vec3(.27,.107,.048)*pow(dotSun,13.)*(1.-smoothstep(.08,.48,h));
 vec3 md=normalize(vec3(-.20,.38,-.90));float moon=distance(d,md);evening+=vec3(.12,.17,.25)*exp(-moon*23.)+vec3(1.22,1.19,1.07)*(1.-smoothstep(.017,.019,moon))*(.85+.15*fb3(d*290.))*smoothstep(.33,.84,twilight);vec3 color=mix(sky*tr+scattering,evening*(.43+.57*tr)+scattering*vec3(.20,.23,.35),twilight);vec2 atlas=vec2(fract(.659+atan(d.x,-d.z)/6.2831853),clamp(.441+asin(clamp(d.y,-1.,1.))/3.14159265,.02,.985));
 vec3 dawn=texture(ravineSky,atlas).rgb*vec3(1.11,1.025,.98);
 vec3 sunriseDir=normalize(vec3(-.28,.265,-1.));
 float glow=max(0.,dot(d,sunriseDir));
 dawn+=vec3(.34,.138,.041)*pow(glow,38.)+vec3(.92,.52,.185)*pow(glow,510.);
 color=mix(color,dawn,dawnAmount);
 vec3 seaSun=normalize(vec3(-.83,.065,-.56));float facing=max(0.,dot(seaSun,d));float horizon=exp(-9.0*abs(d.y-.047));
 vec2 marineUV=vec2(fract(.767+atan(d.x,-d.z)/6.2831853),clamp(.49+asin(clamp(d.y,-1.,1.))/3.14159265,.02,.985));
 vec3 morning=texture(ravineSky,marineUV).rgb*vec3(.84,.99,1.12);
 morning=mix(morning,vec3(1.03,.50,.239),horizon*(.21+.38*pow(facing,7.)));
 morning+=vec3(.67,.286,.08)*pow(facing,76.)+vec3(1.10,.47,.12)*pow(facing,1350.);
 float disc=1.-smoothstep(.009,.013,length(d-seaSun));
 morning+=vec3(5.6,3.03,1.1)*disc;
 color=mix(color,morning,coastDawn);
 float horizonWash=(1.-smoothstep(-.025,.083,d.y))*upland;
 color=mix(color,mix(vec3(.31,.374,.416),vec3(.58,.519,.418),pow(max(0.,dot(d,normalize(vec3(-.31,.08,-.95)))),9.)),horizonWash);
 if(beachEvening>.001){
  vec3 light=normalize(vec3(-.735,.107,-.67));float angle=atan(d.x,-d.z);
  vec2 suv=vec2(fract(.732+angle/6.2831853),clamp(.5+asin(clamp(d.y,-1.,1.))/3.14159265,.014,.99));
  vec3 sky=texture(dunePanorama,suv).rgb*vec3(1.01,1.01,1.065);
  float glowBand=exp(-3.5*abs(d.y-.055))*(.35+.65*pow(max(dot(d,light),0.),3.));
  sky*=mix(vec3(.67,.76,.94),vec3(1.29,.82,.49),glowBand);
  float sun=max(dot(light,d),0.);sky+=vec3(.51,.29,.095)*pow(sun,135.)+vec3(3.8,2.40,1.03)*(1.-smoothstep(.0054,.0092,length(d-light)));
  color=mix(color,sky,beachEvening);
 }
 frag=vec4(color,1.);}`,
});
const sky = mesh(new T.SphereGeometry(2150, 36, 24), skyMat, scene);
sky.renderOrder = 200;

const environmentScene = new T.Scene();
environmentScene.background = new T.Color("#a19ca2");
const dome = new T.Mesh(new T.SphereGeometry(40, 24, 16), skyMat);
environmentScene.add(dome);
for (const [px, py, pz, color, w, h] of [
  [-13, 5, 7, "#f4a268", 11, 5],
  [12, 6, -9, "#ffc899", 9, 6],
  [-3, 15, -16, "#f8e9c5", 13, 7],
]) {
  const panel = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
  );
  panel.material.color.multiplyScalar(2.1);
  panel.position.set(px, py, pz);
  panel.lookAt(0, 0, 0);
  environmentScene.add(panel);
}
const pmrem = new T.PMREMGenerator(renderer);
const environment = pmrem.fromScene(environmentScene, 0.035, 0.1, 65);
scene.environment = environment.texture;
scene.environmentIntensity = 0.46;
pmrem.dispose();
