// Tufts contain curved, tapered blades and seed heads at many different elevations. Individual spokes pitch toward the wind.
const meadowMat = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
function tuft(seed) {
  const r = rng(seed),
    p = [],
    c = [],
    ix = [];
  const shades = [
    "#526345",
    "#536944",
    "#74804e",
    "#818852",
    "#a09465",
    "#697552",
  ];
  for (let j = 0; j < 57; j++) {
    const ang = r() * TAU,
      ox = (r() - 0.5) * 0.31,
      oz = (r() - 0.5) * 0.31,
      reach = 0.11 + r() * 0.51,
      h = 0.15 + r() ** 0.7 * 0.53,
      wd = 0.006 + r() * 0.012;
    const col = new T.Color(shades[Math.floor(r() * shades.length)]);
    let off = p.length / 3;
    for (let k = 0; k < 5; k++) {
      const t = k / 4,
        rd = reach * t * t,
        width = wd * (1 - t ** 2) * 0.8 + 0.00055;
      for (let sign of [-1, 1]) {
        p.push(
          ox + Math.cos(ang) * rd - sign * width * Math.sin(ang),
          h * (t - 0.26 * t * t * t),
          oz + Math.sin(ang) * rd + sign * width * Math.cos(ang),
        );
        let s = 0.56 + 0.59 * t;
        c.push(col.r * s, col.g * s, col.b * s);
      }
      if (k) {
        const i = off + 2 * k;
        ix.push(i - 2, i - 1, i + 1, i - 2, i + 1, i);
      }
    }
  }
  return geometry(p, c, ix);
}
const tuftGeos = Array.from({ length: 8 }, (_, i) => tuft(716 + i * 386));
for (let i = 0; i < 14000; i++) {
  let s = rand() * 624,
    k = halfWidth(s) + 0.22 + rand() ** 1.55 * 12,
    side = rand() < 0.53 ? -1 : 1;
  if (
    (s > 44 && s < 92 && k < 9) ||
    (s > 296 && s < 502 && side < 0 && k > 6.6)
  )
    continue;
  let x = roadX(s) + side * k,
    y = terrainH(x, s);
  if (y < -9.9) continue;
  let d = 0.42 + rand() * 0.76;
  let o = part(
    layer,
    tuftGeos[i % 8],
    meadowMat,
    x,
    y + 0.035,
    -s,
    d,
    d * (0.73 + 0.55 * rand()),
    d,
  );
  o.rotation.y = rand() * TAU;
}
const bamboos = [mat("#5b6750"), mat("#7e8360"), mat("#707355")],
  knuckle = mat("#62644f");
const bambooLeaves = geometry(
  [
    0, 0, 0, -0.042, 0.05, 0.14, -0.043, 0.08, 0.28, 0.014, 0.09, 0.44, 0.027,
    0.04, 0.21,
  ],
  null,
  [0, 1, 4, 1, 2, 4, 2, 3, 4],
);
for (const [s0, side] of [
  [44, 1],
  [43, -1],
  [89, 1],
  [120, -1],
  [137, 1],
  [181, -1],
  [196, 1],
]) {
  let x0 = roadX(s0) + side * (halfWidth(s0) + 4.1);
  for (let j = 0; j < 17; j++) {
    let s = s0 + (rand() - 0.5) * 6.5,
      x = x0 + (rand() - 0.5) * 3.9,
      y = terrainH(x, s),
      dx = (rand() - 0.5) * 0.78,
      dz = (rand() - 0.5) * 0.9,
      h = 4.9 + rand() * 4.9,
      rr = 0.049 + 0.034 * rand(),
      g = group(layer, x, y, -s);
    rod(g, bamboos[j % 3], [0, 0, 0], [dx, h, dz], rr, rr * 0.62);
    for (let k = 1; k < 13; k++) {
      const t = k / 13;
      part(
        g,
        cylG,
        knuckle,
        dx * t,
        h * t,
        dz * t,
        rr * (1.1 - t * 0.3),
        0.035,
        rr * (1.1 - t * 0.3),
      );
      if (k < 7) continue;
      let a = rand() * TAU,
        bl = 0.31 + rand() * 0.99,
        ex = dx * t + Math.cos(a) * bl,
        ez = dz * t + Math.sin(a) * bl;
      rod(
        g,
        bamboos[1],
        [dx * t, h * t, dz * t],
        [ex, h * t + 0.28, ez],
        0.017,
        0.005,
      );
      for (let b = 0; b < 9; b++) {
        let l = rand();
        const o = part(
          g,
          bambooLeaves,
          fernM[b % 4],
          mix(dx * t, ex, l),
          h * t + 0.28 * l,
          mix(dz * t, ez, l),
          0.5 + rand() * 0.5,
          0.6,
          0.57 + rand() * 0.74,
        );
        o.rotation.set(rand() * 0.65, a + rand() * 2.1, rand() * 0.51);
      }
    }
  }
}
function castleGable(p, x, y, z, half, rise) {
  const g = group(p, x, y, z);
  const face = geometry([-half, 0, 0, half, 0, 0, 0, rise, 0], null, [0, 1, 2]);
  const plasterG = mesh(face, creamwall, g);
  plasterG.material.side = T.DoubleSide;
  for (let sg of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      let a = j / 7,
        b = (j + 1) / 7;
      let ax = sg * half * (1 - a),
        bx = sg * half * (1 - b),
        ay = rise * a ** 1.29,
        by = rise * b ** 1.29;
      rod(g, blackwood, [ax, ay, 0.12], [bx, by, 0.12], 0.21);
      rod(g, edge, [ax, ay + 0.18, 0.18], [bx, by + 0.18, 0.18], 0.14);
    }
  }
  for (let k = -4; k <= 4; k++) {
    let xx = (k * half) / 5;
    box(
      g,
      timber,
      xx,
      0.42 * rise * (1 - Math.abs(xx / half)),
      0.056,
      0.11,
      0.8 * rise * (1 - Math.abs(xx / half)),
      0.11,
    );
  }
}
let whiteKeep = group(layer, -98, 34.78, -153, 0.31);
for (let j = 0; j < 4; j++) {
  let wd = 10.4 - 1.64 * j,
    dp = 6.75 - j * 0.92,
    h = 4.06 - 0.21 * j,
    y = j * 4.9;
  box(whiteKeep, creamwall, 0, y + h * 0.51, 0, 2 * wd, h, 2 * dp);
  for (let face of [0, 1, 2, 3]) {
    let g = group(whiteKeep, 0, 0, 0, (face * Math.PI) / 2),
      w = face % 2 ? dp : wd,
      d = face % 2 ? wd : dp;
    for (let k = -3; k <= 3; k++) {
      let xx = w * k * 0.24;
      box(g, blackwood, xx, y + h * 0.62, d + 0.04, 0.59, 0.97, 0.16);
      for (let a of [-0.16, 0, 0.16])
        box(g, timber, xx + a, y + h * 0.62, d + 0.145, 0.064, 1.0, 0.08);
    }
    box(g, blackwood, 0, y + 0.24, d + 0.02, 2 * w, 0.32, 0.24);
    box(g, timber, 0, y + h - 0.1, d + 0.05, 2 * w + 0.17, 0.2, 0.21);
  }
  roof(
    whiteKeep,
    0,
    y + h + 0.19,
    0,
    wd + 1.65,
    dp + 1.7,
    2.47 - j * 0.22,
    true,
  );
  if (j < 3)
    castleGable(
      whiteKeep,
      (j % 2 ? -0.31 : 0.2) * wd,
      y + h + 0.48,
      dp + 0.62,
      wd * 0.47,
      2.51,
    );
}
