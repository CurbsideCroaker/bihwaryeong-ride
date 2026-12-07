// Hazagake racks alternate with open water between the occupied paddies.
const straw = mat("#bea16b", { roughness: 0.96 }),
  darkStraw = mat("#90794e"),
  tie = mat("#62543b");
function sheafGeometry(seed) {
  const p = plantBuilder(),
    r = rng(seed);
  for (let j = 0; j < 42; j++) {
    const theta = r() * TAU,
      b = Math.sqrt(r()) * 0.17,
      dx = Math.cos(theta) * b,
      dz = Math.sin(theta) * b,
      len = 0.58 + 0.27 * r();
    p.blade(
      V(0.22 * dx, 0.05 * r(), 0.2 * dz),
      V(dx, -len, dz),
      0.016 + 0.008 * r(),
      ["#ba9b60", "#b09258", "#d0b575", "#997c44"][j % 4],
      0.03,
    );
  }
  return p.finish();
}
const sheaf = Array.from({ length: 3 }, (_, i) => sheafGeometry(181 + i * 79));
for (let [s, d, l] of [
  [332, -11, 6.3],
  [347, -28, 7.5],
  [356, -17, 6.6],
  [376, -13, 6.4],
]) {
  const x = roadX(s) + d,
    y = d < -24 ? 0.06 : 0.83;
  let g = group(layer, x, y, -s, 0.54);
  for (let a of [-1, 1]) {
    rod(g, timber, [a * l * 0.49, 0, -0.41], [a * l * 0.49, 1.69, 0.13], 0.059);
    rod(g, timber, [a * l * 0.49, 0, 0.4], [a * l * 0.49, 1.69, -0.12], 0.059);
  }
  rod(g, bamboos[1], [-l * 0.52, 1.5, 0], [l * 0.52, 1.5, 0], 0.064);
  for (let i = 0; i < Math.floor(l / 0.18); i++) {
    const xx = -0.47 * l + i * 0.18,
      sc = 0.77 + 0.4 * paddyr();
    part(
      g,
      sheaf[i % 3],
      forestMaterial,
      xx,
      1.5,
      0.04,
      sc,
      sc,
      sc,
    ).rotation.z = 0.14 * (paddyr() - 0.5);
    part(g, cylG, tie, xx, 1.4, 0.04, 0.036, 0.047, 0.045);
  }
}
const ridgeSeed = rng(9708);
for (let j = 0; j < 290; j++) {
  const s = 236 + ridgeSeed() * 79,
    dx = 43 + ridgeSeed() * 67,
    x = roadX(s) - dx,
    y = terrainH(x, s),
    sc = 0.53 + ridgeSeed() * 1.24;
  if (
    y < 0 ||
    Math.hypot(x - (roadX(278) - 43), s - 279) < 17 ||
    Math.hypot(x - (roadX(294) - 50), s - 294) < 17
  )
    continue;
  const tree = j % 4 === 0 ? crowns[j % 4] : cedarForms[j % 5];
  const o = part(layer, tree, forestMaterial, x, y - 0.08, -s, sc, sc, sc);
  o.rotation.y = ridgeSeed() * TAU;
}
const mountainShrine = group(layer, roadX(294) - 47, 34.15, -294, 0.47);
for (let side of [-1, 1])
  for (let z of [-1.4, 1.4])
    rod(
      mountainShrine,
      vermilion,
      [side * 1.95, 0, z],
      [side * 1.95, 2.64, z],
      0.155,
    );
box(mountainShrine, sill, 0, 0.12, 0, 4.58, 0.24, 3.69);
box(mountainShrine, boards, 0, 1.44, -0.53, 2.74, 2.38, 1.82);
panels(mountainShrine, 0, 1.48, 0.42, 1.52, 1.48, 3);
roof(mountainShrine, 0, 2.77, 0, 2.77, 2.35, 1.58, true);
for (let side of [-1, 1]) lantern(mountainShrine, side * 1.53, 2.0, 1.34, 0.81);
