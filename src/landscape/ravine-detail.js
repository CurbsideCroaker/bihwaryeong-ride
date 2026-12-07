// Fissured shelves and sloping shoulders join the waterfall lip to the wooded mountain behind it.
const ravineRand = rng(38451);
for (const [dx, station, rx, rz, top] of [
  [-50, 294, 22, 19, 34],
  [-64, 282, 15, 17, 24],
  [-72, 301, 22, 21, 28],
  [-48, 312, 18, 15, 17],
  [-37, 263, 10, 9, 13],
  [-45, 258, 11, 12, 9],
]) {
  bluff(
    roadX(station) + dx,
    station,
    rx,
    rz,
    top,
    -7,
    Math.floor(station * 1.69),
  );
}
const graniteStone = mat("#cfc9b8", { map: tex.granodiorite, roughness: 0.83 });
for (let j = 0; j < 115; j++) {
  const station = 244 + ravineRand() * 59,
    x = roadX(station) - 10 - ravineRand() * 41;
  const h = 0.37 + ravineRand() ** 1.3 * 2.75;
  const o = part(
    layer,
    rocks[j % 4],
    graniteStone,
    x,
    -4.47 + 0.37 * h,
    -station,
    1.7 * h,
    h,
    1.31 * h,
  );
  o.rotation.set(0.62 * ravineRand(), TAU * ravineRand(), 0.46 * ravineRand());
}
for (let j = 0; j < 77; j++) {
  const t = ravineRand(),
    a = 0.18 + ravineRand() * 1.45,
    v = mainCliff(a, t);
  if ((a > 0.49 && a < 1.3) || t > 0.53) continue;
  const sz = 0.22 + ravineRand() * 1.35;
  const o = part(
    layer,
    rocks[j % 4],
    graniteStone,
    v.x - 0.46 * sz * Math.cos(a),
    v.y,
    v.z - 0.46 * sz * Math.sin(a),
    sz,
    sz * (0.31 + 0.48 * ravineRand()),
    sz * 0.81,
  );
  o.rotation.set(0.4 * ravineRand(), TAU * ravineRand(), 0.51 * ravineRand());
}
// Wisps of atomised water rise from the impact pools. They soften the line where the falling sheet ends.
const sprayMat = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  uniforms: { tm: wetShader.tm },
  vertexShader: `varying vec2 v;varying vec3 wp;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:
    `varying vec2 v;varying vec3 wp;uniform float tm;` +
    shaderNoise +
    `
void main(){vec2 d=2.*v-1.;float mask=exp(-3.4*dot(d,d))*(1.-smoothstep(.67,1.,max(abs(d.x),abs(d.y))));float f=fb(vec2(wp.x*.35+wp.z*.19-tm*.24,wp.y*.39-tm*.38));gl_FragColor=vec4(vec3(.79,.91,.90),mask*smoothstep(.18,.64,f)*.41);}`,
});
continuationMaterials.add(sprayMat);
for (const [at, a, v, h, w] of [
  [mainCliff, 0.92, 0.1, 12, 22],
  [mainCliff, 0.85, 0.3, 8, 10],
  [lowerCliff, 0.92, 0.17, 7, 13],
  [mainCliff, 1.0, 0.88, 4, 9],
]) {
  const p = at(a, v);
  for (let i = 0; i < 4; i++) {
    const o = part(
      layer,
      plane,
      sprayMat,
      p.x + Math.cos(a) * (3 + 0.53 * i),
      p.y + i * 0.61,
      p.z + Math.sin(a) * (3 + 0.44 * i),
      w - i * 0.57,
      h - i * 0.44,
      1,
    );
    o.rotation.y = 0.48 + i * 0.23;
  }
}
for (const endpoint of [footA, footB]) {
  box(
    layer,
    graniteStone,
    endpoint.x,
    endpoint.y - 0.56,
    endpoint.z,
    1.49,
    1.15,
    2.4,
  );
  for (const sign of [-1, 1]) {
    box(
      layer,
      timber,
      endpoint.x,
      endpoint.y + 0.75,
      endpoint.z + sign * 0.84,
      0.18,
      1.54,
      0.18,
    );
  }
}
const resting = group(
  layer,
  footB.x - 0.8,
  footB.y + 0.11,
  footB.z - 1.77,
  0.37,
);
for (let x of [-0.88, 0.88])
  for (let z of [-0.71, 0.71])
    rod(resting, timber, [x, 0, z], [x, 1.93, z], 0.088);
roof(resting, 0, 2.02, 0, 1.47, 1.16, 0.79);
box(resting, sill, 0, 0.12, 0, 2.17, 0.24, 1.87);
stoneLamp(resting, 0, 0.25, 0, 0.57);
// Broadleaf crowns at middle distance are branching volumetric meshes with light passing through the gaps.
function crownTree(seed, warm) {
  const r = rng(seed),
    p = plantBuilder();
  const tones = warm
    ? ["#ac663c", "#ae5734", "#855539", "#b57c42"]
    : ["#4f664c", "#617455", "#74815e", "#515e41"];
  function limb(start, dir, len, radius, depth) {
    const end = start.clone().addScaledVector(dir, len),
      pivot = start
        .clone()
        .lerp(end, 0.58)
        .add(V((r() - 0.5) * 0.15, 0, (r() - 0.5) * 0.15));
    p.stick(start, pivot, radius, radius * 0.7, "#655851");
    p.stick(pivot, end, radius * 0.74, radius * 0.43, "#6c6055");
    if (depth < 3) {
      for (let i = 0; i < (depth === 0 ? 5 : 3); i++) {
        let a = r() * TAU;
        const next = dir
          .clone()
          .multiplyScalar(0.46)
          .add(V(Math.cos(a) * 0.77, 0.28 + r() * 0.49, Math.sin(a) * 0.77))
          .normalize();
        limb(
          start.clone().lerp(end, 0.47 + 0.5 * r()),
          next,
          len * (0.6 + 0.19 * r()),
          radius * (0.29 + 0.11 * r()),
          depth + 1,
        );
      }
    } else {
      const color = Math.floor(r() * 4);
      for (let i = 0; i < 84; i++) {
        let t = r(),
          a = r() * TAU,
          rr = 0.25 + 0.49 * r(),
          q = pivot
            .clone()
            .lerp(end, t)
            .add(V(rr * Math.cos(a), (r() - 0.44) * 0.65, rr * Math.sin(a)));
        const phi = r() * TAU;
        p.blade(
          q,
          V(
            0.24 * Math.cos(phi),
            0.12 + (r() - 0.5) * 0.18,
            0.24 * Math.sin(phi),
          ),
          0.088 + 0.035 * r(),
          tones[(color + (r() > 0.6 ? 1 : 0)) % 4],
          0.36,
        );
      }
    }
  }
  limb(V(0, 0, 0), V(0.041, 1, -0.09).normalize(), 4.5, 0.25, 0);
  return p.finish();
}
const crowns = [
  crownTree(510, true),
  crownTree(684, false),
  crownTree(384, true),
  crownTree(196, false),
];
for (let j = 0; j < 124; j++) {
  let s = 18 + ravineRand() * 120,
    d = -(15 + ravineRand() ** 0.83 * 66);
  if (Math.hypot(roadX(s) + d - templeX, s - templeS) < 11) continue;
  let x = roadX(s) + d,
    y = terrainH(x, s);
  if (y < -9) continue;
  let sc = 0.64 + ravineRand() * 0.74;
  part(layer, crowns[j % 4], forestMaterial, x, y, -s, sc, sc, sc).rotation.y =
    TAU * ravineRand();
}
for (let j = 0; j < 31; j++) {
  const a = ravineRand() * TAU,
    rad = 0.2 + 0.66 * ravineRand(),
    sz = 0.52 + 0.48 * ravineRand();
  let st = 294,
    x = roadX(st) - 50 + Math.cos(a) * 20 * rad;
  part(
    layer,
    crowns[j % 4],
    forestMaterial,
    x,
    33.59,
    -st + Math.sin(a) * 17 * rad,
    sz,
    sz,
    sz,
  ).rotation.y = a;
}
