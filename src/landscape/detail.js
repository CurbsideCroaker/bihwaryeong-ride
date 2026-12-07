// Street-level objects break up the run of facades. Along the gorge the same width is given over to living plants.

const leafBlade = geometry(
  [
    0, 0, 0, -0.045, 0.28, 0.06, -0.035, 0.46, 0.13, 0, 0.62, 0.23, 0.025, 0.46,
    0.14, 0.041, 0.28, 0.07, 0, 0.23, 0.045,
  ],
  null,
  [0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6],
);
const fernM = ["#657244", "#767b50", "#566a4b", "#8c8955"].map(
  (c) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }),
);
for (let i = 0; i < 7368; i++) {
  let s = rand() * 624,
    d = halfWidth(s) + 0.4 + rand() ** 1.65 * 9,
    side = rand() < 0.51 ? -1 : 1;
  if (s > 45 && s < 90 && d < 10) continue;
  let x = roadX(s) + side * d,
    y = terrainH(x, s);
  if (y < -9.4) continue;
  let f = 0.35 + rand() * 0.79;
  const o = part(
    layer,
    leafBlade,
    fernM[i % 4],
    x,
    y - 0.025,
    -s,
    f * 0.57,
    f,
    f,
  );
  o.rotation.set((rand() - 0.44) * 0.75, rand() * TAU, (rand() - 0.5) * 0.7);
}
const stem = mat("#8b8d67");
const riceSeed = mat("#b3a48b");
for (let j = 0; j < 115; j++) {
  let s = rand() * 624;
  if (s > 44 && s < 92) continue;
  let side = rand() > 0.47 ? 1 : -1,
    d = halfWidth(s) + 0.58 + rand() * 2.6,
    x = roadX(s) + side * d,
    y = terrainH(x, s),
    g = group(layer, x, y, -s);
  for (let k = 0; k < 10; k++) {
    let a = rand() * TAU,
      h = 0.43 + rand() * 0.78,
      dx = Math.cos(a) * (0.1 + 0.33 * rand()),
      dz = Math.sin(a) * (0.1 + 0.33 * rand());
    rod(g, stem, [0, 0, 0], [dx, h, dz], 0.009, 0.005);
    for (let m = 0; m < 4; m++) {
      let v = m * 0.2;
      let fl = oval(
        g,
        riceSeed,
        dx + dx * 0.21 * v,
        h + v * 0.23,
        dz + dz * 0.21 * v,
        0.014,
        0.056,
        0.017,
      );
      fl.rotation.z = -dx * 0.9;
    }
  }
}
// Each damp maple leaf has individual lobes and a different tilt against the stone.
for (let j = 0; j < 1300; j++) {
  let s = rand() * 624,
    side = rand() > 0.5 ? 1 : -1;
  let d =
    side * (halfWidth(s) - rand() ** 2 * (rand() < 0.78 ? 1.05 : halfWidth(s)));
  let x = roadX(s) + d;
  let scale = 0.032 + rand() * 0.061;
  let o = part(
    layer,
    leafG,
    mapleColors[j % 7],
    x,
    roadY(s) + 0.053,
    -s,
    scale,
    scale,
    scale,
  );
  o.rotation.set(rand() * 0.23 - 0.11, rand() * TAU, rand() * 0.17 - 0.08);
}
function stairs(x, s, base, angle, width, n) {
  let g = group(layer, x, base, -s, angle);
  for (let i = 0; i < n; i++) {
    box(g, sill, 0, i * 0.25 - 0.1, -i * 0.45, width, 0.28, 0.48);
    if (i % 4 === 0)
      for (let sign of [-1, 1])
        box(
          g,
          vermilion,
          sign * width * 0.49,
          i * 0.25 + 0.46,
          -i * 0.45,
          0.13,
          0.92,
          0.13,
        );
  }
  for (let sign of [-1, 1])
    rod(
      g,
      blackwood,
      [sign * width * 0.49, 0.91, 0],
      [sign * width * 0.49, (n - 1) * 0.25 + 0.91, -(n - 1) * 0.45],
      0.067,
    );
}
stairs(templeX + 11, templeS + 6, terraceY - 4.35, -1.35, 2.8, 18);
stairs(keepX - 10, keepS - 9, keepBase - 6.5, 0.9, 4.3, 26);
