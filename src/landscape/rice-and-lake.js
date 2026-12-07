const waterLevel = -2.62;
const poolMat = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: wetShader,
  vertexShader: wetVert,
  fragmentShader:
    `varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm,routeDusk;` +
    shaderNoise +
    `
void main(){vec3 view=normalize(cameraPosition-wp);float a=fb(wp.xz*vec2(.53,1.29)+vec2(tm*.32,-tm*.61));
float b=fb(wp.zx*vec2(.68,2.85)+vec2(-tm*.23,tm*.74));vec2 q=rr.xy/rr.w+vec2(a-.50,b-.50)*(.004+.010*(1.-max(.0,view.y)));
vec3 mirror=texture2D(refl,q).rgb;vec3 base=mix(vec3(.063,.12,.108),vec3(.015,.046,.064),routeDusk);
float fres=.31+.57*pow(1.-max(view.y,0.),2.35);vec3 c=mix(base,mirror,fres);
c+=vec3(.110,.082,.042)*smoothstep(.60,.76,.65*a+.35*b)*(.87-routeDusk*.43);
float dist=length(wp-cameraPosition);gl_FragColor=vec4(mix(c,mix(vec3(.27,.28,.29),vec3(.091,.130,.175),routeDusk),min(.48,1.-exp(-.000018*dist*dist))),1.);}`,
});
continuationMaterials.add(poolMat);
function flatRibbon(s0, s1, edgeA, edgeB, level, material, step = 1.3) {
  const p = [],
    uv = [],
    ix = [],
    n = Math.ceil((s1 - s0) / step);
  for (let j = 0; j <= n; j++) {
    let s = mix(s0, s1, j / n);
    for (let fn of [edgeA, edgeB]) {
      let x = fn(s),
        y = typeof level === "function" ? level(s, x) : level;
      p.push(x, y, -s);
      uv.push(x * 0.11, s * 0.11);
    }
    if (j) {
      let k = 2 * j;
      ix.push(k - 2, k - 1, k + 1, k - 2, k + 1, k);
    }
  }
  return mesh(geometry(p, null, ix, uv), material, layer);
}
flatRibbon(
  230,
  312,
  (s) => roadX(s) - 91,
  (s) => roadX(s) - 4.15,
  -4.85,
  poolMat,
);
const berm = mat("#918663", { map: tex.wall, side: T.DoubleSide }),
  earth = mat("#756648", { map: tex.wall, side: T.DoubleSide });
const wetSoil = mat("#797657", { roughness: 0.55, side: T.DoubleSide });
function terraceEdge(s, i) {
  return (
    roadX(s) -
    6.2 -
    7.74 * i -
    2.15 * Math.sin(s * 0.062 + i * 0.22) -
    0.86 * Math.cos(s * 0.134 - i * 0.45) -
    0.15 * i * Math.cos(s * 0.041)
  );
}
function riceShape(seed) {
  const p = plantBuilder(),
    r = rng(seed);
  for (let j = 0; j < 15; j++) {
    const a = r() * TAU,
      rr = r() * 0.15,
      x = rr * Math.cos(a),
      z = rr * Math.sin(a),
      base = V(x, 0, z);
    let h = 0.43 + r() * 0.36,
      bend = 0.07 + r() * 0.18,
      tip = V(x + Math.cos(a) * bend, h, z + Math.sin(a) * bend);
    p.stick(base, tip, 0.009, 0.005, "#979149", 4);
    p.blade(
      base.clone().lerp(tip, 0.2),
      V(Math.cos(a) * 0.21, 0.35 + r() * 0.15, Math.sin(a) * 0.21),
      0.015,
      "#878847",
      0.35,
    );
    const ear = tip
      .clone()
      .add(V(Math.cos(a) * 0.1, -0.071, Math.sin(a) * 0.1));
    p.stick(tip, ear, 0.013, 0.007, "#c5aa58", 4);
    for (let k = 0; k < 5; k++) {
      const q = tip.clone().lerp(ear, k / 5);
      p.blade(
        q,
        V(Math.cos(a + 0.73) * 0.027, -0.052, Math.sin(a + 0.73) * 0.027),
        0.012,
        "#cca963",
        0.33,
      );
    }
  }
  return p.finish();
}
const crops = Array.from({ length: 4 }, (_, i) => riceShape(683 + i * 21));
const paddyr = rng(94183);
for (let i = 0; i < 8; i++) {
  const start = 311 + i * 0.91,
    end = 382 + i * 0.89,
    h = 1.29 - i * 0.56;
  flatRibbon(
    start,
    end,
    (s) => terraceEdge(s, i + 1) + 0.5,
    (s) => terraceEdge(s, i) - 0.48,
    h,
    i % 3 === 1 ? wetSoil : poolMat,
  );
  flatRibbon(
    start - 1.27,
    end + 0.14,
    (s) => terraceEdge(s, i) - 0.54,
    (s) => terraceEdge(s, i) + 0.57,
    h + 0.18,
    berm,
  );
  const p = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= 62; j++) {
    let s = mix(start - 1.27, end + 0.14, j / 62),
      x = terraceEdge(s, i) - 0.54;
    p.push(x, h + 0.18, -s, x - 0.26, h - 0.59, -s);
    uv.push(s * 0.34, 0, s * 0.34, 0.83);
    if (j) {
      let k = j * 2;
      ix.push(k - 2, k - 1, k + 1, k - 2, k + 1, k);
    }
  }
  mesh(geometry(p, null, ix, uv), berm, layer);
  for (let s = start + 0.5; s < end; s += 0.58)
    for (let k = 0; k < 10; k++) {
      if ((i === 2 || i === 6) && k > 2 && k < 8) continue;
      const u = (k + 0.54) / 10,
        x = mix(terraceEdge(s, i + 1) + 0.62, terraceEdge(s, i) - 0.62, u),
        sc = 0.62 + paddyr() * 0.45;
      part(
        layer,
        crops[(Math.floor(s) + k) % 4],
        forestMaterial,
        x + paddyr() * 0.085,
        h + 0.011,
        -s + paddyr() * 0.07,
        sc,
        sc,
        sc,
      ).rotation.y = paddyr() * TAU;
    }
}
const reedRoof = mat("#928368", { side: T.DoubleSide });
patina(
  reedRoof,
  `diffuseColor.rgb*=(.56+.60*weather+.18*grit);float fiber=abs(sin(surf.x*37.+surf.z*51.+weather*3.6));diffuseColor.rgb*=.74+.26*fiber;`,
);
function fieldHut(x, s, y, scale, angle) {
  const g = group(layer, x, y, -s, angle);
  g.scale.setScalar(scale);
  box(g, boards, 0, 1.46, 0, 5.1, 2.92, 3.88);
  for (let side of [-1, 1]) {
    box(g, timber, side * 2.34, 1.05, 2.32, 0.16, 2.2, 0.18);
    box(g, timber, side * 2.32, 1.55, 1.99, 0.19, 3.14, 0.18);
  }
  panels(g, -1.26, 1.44, 1.98, 1.42, 1.52, 2);
  box(g, blackwood, 0.99, 1.05, 1.98, 1.35, 2.06, 0.09);
  const p = [
    -3.42, 2.61, -2.64, 3.42, 2.61, -2.64, 3.42, 2.61, 2.64, -3.42, 2.61, 2.64,
    -1.43, 5.02, 0, 1.43, 5.02, 0,
  ];
  mesh(
    geometry(p, null, [0, 1, 5, 0, 5, 4, 1, 2, 5, 2, 3, 4, 2, 4, 5, 3, 0, 4]),
    reedRoof,
    g,
  );
  for (let side of [-1, 1])
    for (let k = 0; k < 80; k++) {
      const x = ((k / 79) * 2 - 1) * 3.4,
        z = side * 2.64;
      let l = 0.16 + paddyr() * 0.22;
      rod(
        g,
        reedRoof,
        [x, 2.68, z * 0.96],
        [x + 0.009, 2.62 - l, z + 0.09 * side],
        0.022,
        0.008,
      );
    }
  box(g, blackwood, 0, 5.12, 0, 3.6, 0.19, 0.39);
  for (let x of [-1.3, 0, 1.3]) {
    rod(g, timber, [x - 0.035, 4.82, -0.48], [x, 5.58, 0.53], 0.073);
    rod(g, timber, [x - 0.03, 4.8, 0.47], [x, 5.53, -0.52], 0.073);
  }
}
fieldHut(roadX(350) - 30, 350, 1.25 - 3 * 0.56, 0.9, 0.38);
fieldHut(roadX(376) - 15, 376, 1.29, 1.02, -0.38);
fieldHut(roadX(327) + 15, 327, terrainH(roadX(327) + 15, 327), 0.83, -1.08);
// Thin grass ears sit on bent stems and catch the last raking light along the road.
function susukiForm(seed) {
  const p = plantBuilder(),
    r = rng(seed);
  for (let i = 0; i < 24; i++) {
    let a = r() * TAU,
      reach = 0.17 + r() * 0.61,
      h = 0.7 + r() * 0.62,
      dir = V(Math.cos(a), 0, Math.sin(a)),
      q = dir.clone().multiplyScalar(reach);
    let m = V(q.x * 0.38, h * 0.67, q.z * 0.38),
      tip = V(q.x, h, q.z);
    p.stick(V(0, 0, 0), m, 0.009, 0.004, "#9c986a", 4);
    p.stick(m, tip, 0.006, 0.003, "#a6a07a", 4);
    for (let k = 0; k < 10; k++) {
      let t = k * 0.018,
        at = tip.clone().add(V(dir.x * t, t * 0.84, dir.z * t));
      for (let j = 0; j < 3; j++) {
        const ang = a + (r() - 0.5) * 2.7;
        p.blade(
          at,
          V(Math.cos(ang) * 0.046, 0.054 + r() * 0.056, Math.sin(ang) * 0.046),
          0.0085,
          "#d8c6a0",
          0.16,
        );
      }
    }
    p.blade(
      V(0, 0, 0),
      V(q.x * 0.82, 0.63, q.z * 0.82),
      0.023,
      "#888e55",
      0.42,
    );
  }
  return p.finish();
}
const ears = [susukiForm(144), susukiForm(691), susukiForm(513)];
for (let i = 0; i < 530; i++) {
  const s = 299 + paddyr() * 95,
    sg = i % 2 ? 1 : -1,
    x =
      roadX(s) + sg * (halfWidth(s) + 0.33 + paddyr() * (sg < 0 ? 1.65 : 4.8)),
    f = 0.55 + 0.7 * paddyr();
  part(
    layer,
    ears[i % 3],
    forestMaterial,
    x,
    terrainH(x, s),
    -s,
    f,
    f,
    f,
  ).rotation.y = paddyr() * TAU;
}
flatRibbon(
  384,
  512,
  (s) => roadX(s) - 134,
  (s) => roadX(s) - 4.1,
  waterLevel,
  poolMat,
);
const shrineStation = 451,
  shrineX = roadX(shrineStation) - 29;
function waterShrine() {
  const p = group(layer, shrineX, waterLevel, -shrineStation, 0.62);
  p.scale.setScalar(1.75);
  for (let side of [-1, 1]) {
    const x = side * 3.56;
    rod(p, vermilion, [x, 0, 0], [x * 0.963, 7.02, 0], 0.46, 0.37);
    rod(p, blackwood, [x, 0, 0], [x * 0.99, 1.18, 0], 0.47, 0.45);
    for (let arm of [-1, 1]) {
      rod(
        p,
        vermilion,
        [x, 0, arm * 1.35],
        [x * 0.98, 3.58, arm * 1.28],
        0.24,
        0.21,
      );
      box(p, blackwood, x * 0.98, 3.62, arm * 1.28, 0.57, 0.13, 0.63);
    }
    box(p, vermilion, x * 0.98, 3.16, 0, 0.26, 0.22, 3.32);
  }
  box(p, vermilion, 0, 5.65, 0, 8.91, 0.47, 0.5);
  box(p, vermilion, 0, 6.3, 0, 0.56, 1.48, 0.48);
  box(p, blackwood, 0, 6.22, 0.32, 0.76, 0.91, 0.13);
  part(p, plane, signM[4], 0, 6.22, 0.395, 0.57, 0.72, 1);
  for (let j = 0; j < 20; j++) {
    const a = j / 10 - 1,
      b = (j + 1) / 10 - 1;
    for (const [dy, matl, h, w] of [
      [0, vermilion, 0.43, 0.82],
      [0.29, blackwood, 0.28, 1.05],
      [0.47, edge, 0.14, 1.02],
    ]) {
      let y1 = 7.04 + 0.48 * Math.abs(a) ** 4 + dy,
        y2 = 7.04 + 0.48 * Math.abs(b) ** 4 + dy;
      let o = box(
        p,
        matl,
        (a + b) * 2.66,
        (y1 + y2) * 0.5,
        0,
        Math.hypot((b - a) * 5.32, y2 - y1) + 0.008,
        h,
        w,
      );
      o.rotation.z = Math.atan2(y2 - y1, (b - a) * 5.32);
    }
  }
}
waterShrine();
const lampPaper = mat("#fbd39a", {
    emissive: "#ff9b3b",
    emissiveIntensity: 2.9,
  }),
  lampRim = mat("#514333");
const lanternBattens = mat("#544231");
function floatingLight(x, s, size) {
  const g = group(layer, x, waterLevel + 0.026, -s, paddyr() * 1.6);
  g.scale.setScalar(size);
  box(g, lampRim, 0, 0.076, 0, 0.66, 0.12, 0.66);
  box(g, lampPaper, 0, 0.285, 0, 0.48, 0.36, 0.48);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      box(g, lanternBattens, i * 0.239, 0.284, j * 0.239, 0.022, 0.38, 0.022);
  box(g, lampRim, 0, 0.484, 0, 0.51, 0.035, 0.51);
}
for (let i = 0; i < 142; i++) {
  const s = 390 + paddyr() * 106,
    x = roadX(s) - 7.6 - paddyr() ** 0.89 * 62;
  floatingLight(x, s, 0.55 + 0.63 * paddyr());
}
for (let station of [403, 430, 465, 483]) {
  const x = roadX(station) - 5.25,
    y = roadY(station) - 0.14;
  for (let i = 0; i < 21; i++) {
    const height = y - mix(0, Math.max(0.2, y - waterLevel - 0.6), i / 20);
    box(layer, timber, x - i * 0.31, height, -station, 0.315, 0.13, 1.67);
    if (i % 5 === 0)
      for (let side of [-1, 1]) {
        rod(
          layer,
          blackwood,
          [x - i * 0.31, waterLevel - 2, -station + side * 0.77],
          [x - i * 0.31, height + 0.55, -station + side * 0.77],
          0.085,
        );
      }
  }
}
function skiff(x, s, angle, scale) {
  const g = group(layer, x, waterLevel + 0.04, -s, angle);
  g.scale.setScalar(scale);
  let p = [],
    ix = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18,
      z = (u - 0.5) * 4.7,
      w = 0.65 * Math.sin(Math.PI * u) ** 0.65 + 0.035,
      lift = 0.21 * Math.abs(2 * u - 1) ** 2;
    p.push(
      -w,
      0.34 + lift,
      z,
      -w * 0.84,
      0.03 + lift,
      z,
      0,
      -0.065 + lift,
      z,
      w * 0.84,
      0.03 + lift,
      z,
      w,
      0.34 + lift,
      z,
    );
    if (i)
      for (let j = 0; j < 4; j++) {
        let n = i * 5 + j;
        ix.push(n - 5, n, n + 1, n - 5, n + 1, n - 4);
      }
  }
  mesh(
    geometry(p, null, ix),
    new T.MeshStandardMaterial({
      color: "#56453a",
      side: T.DoubleSide,
      roughness: 0.65,
    }),
    g,
  );
  for (let z of [-1, 0, 1]) box(g, timber, 0, 0.27, z, 0.89, 0.055, 0.21);
  rod(g, timber, [-0.47, 0.32, -1.33], [0.54, 0.39, 1.69], 0.038, 0.024);
}
skiff(roadX(439) - 12.3, 439, -0.65, 1.05);
skiff(roadX(465) - 21, 465, 0.79, 0.93);
for (let i = 0; i < 62; i++) {
  let s = 387 + paddyr() * 115,
    x = roadX(s) - 121 - paddyr() * 19,
    y = terrainH(x, s),
    sc = 1 + paddyr() * 1.2;
  part(
    layer,
    cedarForms[i % 5],
    forestMaterial,
    x,
    y,
    -s,
    sc,
    sc,
    sc,
  ).rotation.y = paddyr() * TAU;
}
const farShrineX = roadX(465) - 111;
const island = bluff(farShrineX, 470, 16, 12, 4.65, -6.4, 761);
grandHall(layer, farShrineX, 4.95, -469, 0.33, 5.0, 3.0, 3.1, 1.33);
const birdsRoot = group(scene),
  flock = [];
const feather = mat("#d5d5c9", { side: T.DoubleSide }),
  tipFeather = mat("#343b40", { side: T.DoubleSide });
for (let i = 0; i < 12; i++) {
  const g = group(birdsRoot);
  oval(g, feather, 0, 0, 0, 0.065, 0.06, 0.32);
  rod(g, feather, [0, 0.025, -0.16], [0, 0.11, -0.48], 0.029, 0.021);
  oval(g, feather, 0, 0.12, -0.49, 0.041, 0.042, 0.073);
  const wings = [];
  for (let side of [-1, 1]) {
    const w = group(g);
    mesh(
      geometry(
        [
          0,
          0.02,
          -0.12,
          side * 0.36,
          0.06,
          -0.1,
          side * 0.6,
          0.05,
          0.17,
          side * 0.18,
          0.01,
          0.24,
          0,
          0.02,
          0.12,
        ],
        null,
        [0, 1, 3, 1, 2, 3, 0, 3, 4],
      ),
      feather,
      w,
    );
    mesh(
      geometry(
        [
          side * 0.36,
          0.06,
          -0.1,
          side * 0.83,
          0.025,
          0.13,
          side * 0.77,
          0.02,
          0.22,
          side * 0.58,
          0.05,
          0.23,
          side * 0.6,
          0.05,
          0.17,
        ],
        null,
        [0, 1, 4, 1, 2, 4, 2, 3, 4],
      ),
      tipFeather,
      w,
    );
    wings.push(w);
  }
  flock.push({ g, wings });
}
function updateContinuation(t, globalZ, s, dusk) {
  birdsRoot.position.z = globalZ;
  const x = roadX(360) - 19 + 6 * Math.sin(t * 0.17);
  flock.forEach(({ g, wings }, i) => {
    const row = Math.floor((i + 1) / 2),
      side = i % 2 ? -1 : 1;
    g.position.set(
      x + side * row * 1.64,
      8.5 + 0.25 * row + 0.26 * Math.sin(t * 0.85 + i),
      -365 + row * 1.54 + 4 * Math.cos(t * 0.18),
    );
    g.rotation.y = -0.72 + 0.2 * Math.sin(t * 0.17);
    wings.forEach(
      (w, k) =>
        (w.rotation.z =
          (k ? 1 : -1) * (0.08 + 0.5 * Math.sin(t * 4.1 + i * 0.56))),
    );
  });
}
