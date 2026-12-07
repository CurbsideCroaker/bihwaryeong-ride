// The crossing ends at a wooden ferry landing. Its moving water lanterns share the water surface's time.
const driftTime = wetShader.tm;
function drifting(material) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.driftTime = driftTime;
    sh.vertexShader = sh.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float driftTime;",
      )
      .replace(
        "#include <project_vertex>",
        `vec4 floatingPosition=instanceMatrix*vec4(transformed,1.);vec3 center=instanceMatrix[3].xyz;
    float phase=center.x*.23+center.z*.17;floatingPosition.xyz+=vec3(.14*sin(driftTime*.31+phase),.033*sin(driftTime*1.51+phase),.095*cos(driftTime*.34+phase));
    vec4 mvPosition=modelViewMatrix*floatingPosition;gl_Position=projectionMatrix*mvPosition;`,
      );
  };
  material.customProgramCacheKey = () => "lake-lantern-drift";
}
drifting(lampPaper);
drifting(lampRim);
drifting(lanternBattens);
const lampShades = [
  mat("#efc392", { emissive: "#ffb775", emissiveIntensity: 1.2 }),
  mat("#c9906d", { emissive: "#ff9f54", emissiveIntensity: 0.9 }),
];
function shoreLight(s, side) {
  const x = roadX(s) + side * (halfWidth(s) + 0.52);
  let g = group(layer, x, roadY(s), -s, axis(s));
  part(g, cylG, sill, 0, 0.18, 0, 0.25, 0.36, 0.25);
  box(g, blackwood, 0, 1.22, 0, 0.17, 2.18, 0.17);
  box(g, timber, 0, 2.23, 0, 0.54, 0.105, 0.53);
  box(g, lampShades[Math.floor(s) % 2], 0, 2.52, 0, 0.4, 0.49, 0.39);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      box(g, timber, 0.2 * i, 2.52, 0.2 * j, 0.047, 0.58, 0.046);
  roof(g, 0, 2.84, 0, 0.43, 0.43, 0.26);
  glowPoints.push([x, roadY(s) + 2.51, -s, 0.75]);
}
for (let s of [398.8, 411, 427, 439.6, 455, 469.4, 478, 490.8, 502])
  shoreLight(s, s === 439.6 || s === 469.4 ? 1 : -1);
const quay = group(layer, roadX(491) - 9.2, roadY(491) - 0.35, -491, -1.08);
for (let x of [-4.8, -1.6, 1.6, 4.8])
  for (let z of [-3.21, 3.21]) {
    box(quay, timber, x, -1.65, z, 0.3, 3.9, 0.31);
    box(quay, blackwood, x, 1.65, z, 0.27, 3.3, 0.28);
  }
box(quay, timber, 0, 0.05, 0, 10.55, 0.37, 7.61);
box(quay, boards, 0, 1.64, -2.09, 9.7, 3.06, 1.76);
for (let i = 0; i < 5; i++)
  panels(quay, -3.72 + i * 1.85, 1.63, -1.13, 1.45, 1.93, 1 + i);
roof(quay, 0, 3.63, 0, 6.05, 4.35, 2.23);
box(quay, timber, 0, 3.13, 3.2, 10.21, 0.26, 0.29);
for (let x of [-4.05, -1.75, 0.83, 3.53]) lantern(quay, x, 2.69, 3.37, 0.93);
railing(quay, 0, 0.17, -3.28, 9.9, true, false);
const quayText = verticalOffering("渡船茶屋");
part(quay, plane, quayText, 4.65, 2.4, 3.36, 0.55, 1.75, 1);
for (let i = 0; i < 7; i++)
  box(quay, sill, 0, 0.17 - i * 0.12, 3.82 + i * 0.26, 3.14, 0.15, 0.31);
function willow(seed) {
  const r = rng(seed),
    p = plantBuilder(),
    top = V(0.42, 4.6, 0.25);
  p.stick(V(0, 0, 0), top, 0.34, 0.15, "#625c4d");
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12 + r() * 0.28,
      dir = V(Math.cos(a), 0.38 + r() * 0.3, Math.sin(a)),
      from = top.clone().multiplyScalar(0.66 + 0.29 * r()),
      tip = from.clone().addScaledVector(dir, 2.1 + r() * 1.96);
    p.stick(from, tip, 0.092, 0.034, "#60584b");
    for (let k = 0; k < 12; k++) {
      const b = from.clone().lerp(tip, 0.37 + 0.6 * r()),
        f = a + (r() - 0.5) * 1.4,
        w = V(
          Math.cos(f) * (0.42 + 0.65 * r()),
          0.37 + r() * 0.54,
          Math.sin(f) * (0.4 + 0.56 * r()),
        ),
        c = b.clone().add(w);
      p.stick(b, c, 0.025, 0.01, "#6c7054");
      const len = 0.68 + 1.69 * r();
      let prev = c;
      for (let v = 1; v <= 9; v++) {
        let t = v / 9,
          n = c
            .clone()
            .add(
              V(
                w.x * 0.42 * Math.sin(t * 1.95),
                -len * t,
                w.z * 0.42 * Math.sin(t * 1.95),
              ),
            );
        p.stick(prev, n, 0.009, 0.004, "#697859", 4);
        p.blade(
          n,
          V(0.11 * Math.cos(f + 0.83), -0.17, 0.13 * Math.sin(f + 0.83)),
          0.031,
          "#6d8063",
          0.3,
        );
        p.blade(
          n,
          V(0.15 * Math.cos(f - 0.76), -0.13, 0.15 * Math.sin(f - 0.76)),
          0.027,
          "#7d8a69",
          0.24,
        );
        prev = n;
      }
    }
  }
  return p.finish();
}
const willowG = [willow(383), willow(815), willow(510)];
for (const [j, s] of [401, 417, 437, 471, 496].entries()) {
  const x = roadX(s) - 5.65,
    scale = 0.81 + (j % 3) * 0.17;
  part(
    layer,
    willowG[j % 3],
    forestMaterial,
    x,
    terrainH(x, s) - 0.08,
    -s,
    scale,
    scale,
    scale,
  ).rotation.y = j * 0.91;
}
