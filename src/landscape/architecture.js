// Roof geometry follows four hip planes. Round tile ridges, stacked gable caps, fascia and exposed rafters have distinct silhouettes.
const roofCache = new Map();
function roofTemplate(w, d, h, ornate) {
  const key = [w, d, h, ornate].join();
  if (roofCache.has(key)) return roofCache.get(key);
  const out = new T.Group(),
    ridge = Math.max(0.06, w - 0.91 * d),
    flair = Math.min(w, d) * 0.105;
  for (let face = 0; face < 4; face++) {
    function point(u, v) {
      let x, z;
      if (face < 2) {
        x = u * mix(ridge, w, v);
        z = (face === 0 ? 1 : -1) * d * v;
      } else {
        x = (face === 2 ? 1 : -1) * mix(ridge, w, v);
        z = u * d * v;
      }
      return [
        x,
        h * (1 - v) ** 1.55 +
          flair * (0.06 + 0.94 * Math.abs(u) ** 4.0) * v ** 2,
        z,
      ];
    }
    const p = [],
      uv = [],
      ix = [],
      cols = face < 2 ? 34 : 22,
      rows = 11;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = (i / cols) * 2 - 1,
          v = j / rows;
        p.push(...point(u, v));
        uv.push((face < 2 ? w : d) * u * 1.5, v * 4);
        if (i && j) {
          let k = j * (cols + 1) + i;
          ix.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
        }
      }
    const roofGeo = geometry(p, null, ix, uv);
    mesh(roofGeo, tiles, out);
    const count = Math.round((face < 2 ? w : d) * 6.1);
    for (let i = 0; i <= count; i++) {
      let u = (i / count) * 2 - 1,
        prev = point(u, 0);
      for (let j = 1; j <= 5; j++) {
        const now = point(u, j / 5);
        const radius = 0.046 + (0.022 * j) / 5;
        rod(
          out,
          edge,
          [prev[0], prev[1] + 0.055, prev[2]],
          [now[0], now[1] + 0.055, now[2]],
          radius,
        );
        prev = now;
      }
      const a = point(u, 0.91),
        b = point(u, 1);
      b[1] -= 0.16;
      a[1] -= 0.21;
      rod(out, timber, a, b, 0.072);
    }
    for (let i = 0; i < 20; i++) {
      const a = point(i / 10 - 1, 1),
        b = point((i + 1) / 10 - 1, 1);
      rod(out, tiles, a, b, 0.105);
      a[1] -= 0.13;
      b[1] -= 0.13;
      rod(out, ornate ? vermilion : timber, a, b, 0.095);
    }
    if (face < 2)
      for (let side of [-1, 1]) {
        let a = point(side, 0);
        for (let j = 1; j <= 9; j++) {
          let b = point(side, j / 9);
          rod(
            out,
            edge,
            [a[0], a[1] + 0.13, a[2]],
            [b[0], b[1] + 0.13, b[2]],
            0.13,
          );
          a = b;
        }
      }
  }
  for (let k = 0; k < 3; k++)
    box(
      out,
      k === 2 ? edge : tiles,
      0,
      h + 0.08 + 0.093 * k,
      0,
      ridge * 2 + 0.41 + k * 0.07,
      0.1,
      0.34 - 0.048 * k,
    );
  if (ornate)
    for (let sign of [-1, 1]) {
      let p = [sign * ridge, h + 0.25, 0];
      for (let k = 1; k < 5; k++) {
        const q = [sign * (ridge + 0.14 * k), h + 0.25 + 0.055 * k * k, 0];
        rod(out, gilt, p, q, 0.1 - 0.012 * k);
        p = q;
      }
    }
  batch(out);
  roofCache.set(key, out);
  return out;
}
const roofs = [];
function roof(parent, x, y, z, w, d, h, ornate = false) {
  const o = roofTemplate(w, d, h, ornate).clone(true);
  o.position.set(x, y, z);
  parent.add(o);
  roofs.push(o);
  return o;
}
function panels(p, x, y, z, w, h, idx) {
  box(p, interiors[wrap(idx, 8)], x, y, z, w, h, 0.036);
  for (let j = 0; j <= 4; j++)
    box(p, blackwood, x - w / 2 + (w * j) / 4, y, z + 0.04, 0.033, h, 0.055);
  for (let j = 0; j <= 5; j++)
    box(p, blackwood, x, y - h / 2 + (h * j) / 5, z + 0.04, w, 0.026, 0.052);
  for (let side of [-1, 1])
    box(p, timber, x + side * w * 0.5, y, z + 0.06, 0.085, h + 0.1, 0.105);
}
function railing(p, x, y, z, w, alongX = true, red = false) {
  const g = group(p, x, y, z, alongX ? 0 : Math.PI / 2),
    m = red ? vermilion : timber;
  for (let i = 0; i <= Math.ceil(w / 1.8); i++) {
    const dx = (w * i) / Math.ceil(w / 1.8) - w / 2;
    box(g, m, dx, 0.53, 0, 0.14, 1.06, 0.14);
    oval(g, red ? gilt : blackwood, dx, 1.13, 0, 0.115, 0.13, 0.115);
  }
  for (const y of [0.3, 0.58, 0.99])
    box(g, m, 0, y, 0, w + 0.15, y > 0.8 ? 0.13 : 0.062, 0.12);
}
const glowPoints = [];
const lathe = new T.LatheGeometry(
  Array.from({ length: 43 }, (_, i) => {
    const a = (i / 42) * Math.PI;
    const v =
      0.29 *
      (0.44 + 0.56 * Math.sin(a) ** 0.48) *
      (1 + 0.024 * Math.cos(i * Math.PI));
    return new T.Vector2(v, Math.cos(a) * 0.45);
  }).reverse(),
  30,
);
function lantern(p, x, y, z, size = 1) {
  part(p, lathe, chok, x, y, z, size, size, size);
  for (const dir of [-1, 1]) {
    part(
      p,
      cylG,
      blackwood,
      x,
      y + dir * 0.448 * size,
      z,
      0.159 * size,
      0.065 * size,
      0.159 * size,
    );
  }
  rod(p, bronze, [x, y + 0.46 * size, z], [x, y + 0.7 * size, z], 0.011 * size);
  let world = p.localToWorld(V(x, y, z));
  glowPoints.push([world.x, world.y, world.z, size]);
}
function cloth(p, x, y, z, w, h, idx) {
  const cols = 3;
  for (let t = 0; t < cols; t++) {
    const pos = [],
      uv = [],
      ids = [];
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 9; i++) {
        const a = (t + ((i / 8) * 0.97 + 0.015)) / cols,
          b = j / 8;
        pos.push(
          x + (a - 0.5) * w,
          y + (1 - b) * h,
          z +
            0.065 * Math.sin(a * 31) * b +
            0.1 * b * b * Math.sin(a * 17 + idx),
        );
        uv.push(a, 1 - b);
        if (i && j) {
          let k = j * 9 + i;
          ids.push(k - 10, k - 9, k, k - 10, k, k - 1);
        }
      }
    mesh(geometry(pos, null, ids, uv), fabricM[idx], p);
  }
}
const shopStyles = [
  [3.35, 2.82, 3.75],
  [4.2, 3.14, 4.15],
  [3.7, 2.85, 3.47],
  [4.63, 3.3, 4.45],
];
function shop(parent, x, y, z, angle, idx, scale = 1, detail = true) {
  let p = group(parent, x, y, z, angle);
  p.scale.setScalar(scale);
  const [w, d, h] = shopStyles[idx % 4],
    elev = 0.34;
  box(p, stonewall, 0, 0.12, 0, w * 2 + 0.28, 0.26, d * 2 + 0.3);
  box(p, stonewall, 0, -2.07, 0, w * 2 + 0.19, 4.17, d * 2 + 0.21);
  box(p, timber, 0, h * 0.5 + elev, 0, 2 * w, h, 2 * d);
  box(p, plaster, 0, h - 0.46, 0, w * 2 + 0.018, 1.04, 2 * d + 0.019);
  box(p, blackwood, 0, elev, d + 0.06, 2 * w + 0.36, 0.18, 0.58);
  for (let j = 0; j < 4; j++)
    panels(
      p,
      (-0.75 + 0.5 * j) * w,
      1.35,
      d + 0.1,
      0.46 * w,
      1.73,
      (idx + j) % 4,
    );
  for (let j = 0; j <= 12; j++)
    box(p, timber, (j / 6 - 1) * w, h - 0.42, d + 0.08, 0.065, 1.1, 0.095);
  for (let side of [-1, 1]) {
    box(p, timber, side * w, h * 0.5, d + 0.07, 0.19, h + 0.4, 0.19);
    const g = group(p, side * (w + 0.012), 1.3, 0, (side * Math.PI) / 2);
    for (let j = 0; j < 3; j++)
      panels(g, (j - 1) * d * 0.64, 0, 0.07, d * 0.53, 1.48, idx + j);
  }
  roof(p, 0, h + 0.17, 0, w + 1.03, d + 0.96, 1.58 + (idx % 4) * 0.17);
  box(p, blackwood, 0, 2.62, d + 0.45, 2 * w + 0.75, 0.14, 1.0).rotation.x =
    0.14;
  box(p, timber, 0, 2.51, d + 0.92, 2 * w + 0.8, 0.145, 0.1);
  if (detail) {
    cloth(p, -w * 0.23, 1.8, d + 0.62, 2.45, 0.67, idx);
    let sgn = part(
      p,
      plane,
      signM[idx],
      w + 0.23,
      2.09,
      d + 0.56,
      0.64,
      1.62,
      1,
    );
    sgn.rotation.y = -0.56;
    box(p, timber, w + 0.22, 2.96, d + 0.27, 0.46, 0.1, 0.8);
    lantern(p, -w + 0.6, 2.12, d + 0.83, 1.03 + (idx % 3) * 0.12);
    if (idx % 3 !== 1) lantern(p, w - 0.72, 2.16, d + 0.9, 0.89);
    const slatX = idx % 2 === 1 ? -w * 0.77 : w * 0.58;
    for (let j = 0; j < 12; j++)
      box(p, blackwood, slatX + j * 0.071, 1.36, d + 0.16, 0.038, 1.64, 0.06);
    for (let k = 0; k < 2; k++) {
      part(
        p,
        cylG,
        timber,
        -w + 0.31 + k * 0.53,
        0.34,
        d + 0.72,
        0.23,
        0.53,
        0.23,
      );
      for (let a of [0.18, 0.45])
        part(
          p,
          cylG,
          bronze,
          -w + 0.31 + k * 0.53,
          a,
          d + 0.72,
          0.235,
          0.04,
          0.235,
        );
    }
  }
  facadeDetail(p, w, d, h, idx, detail);
  return p;
}
function bracket(p, x, y, z, side) {
  for (let i = 0; i < 3; i++) {
    box(
      p,
      i === 1 ? brightRed : vermilion,
      x + side * 0.1 * i,
      y + 0.16 * i,
      z,
      0.49 + 0.23 * i,
      0.13,
      0.54 + 0.15 * i,
    );
    box(p, gilt, x + side * 0.1 * i, y + 0.07 + 0.16 * i, z, 0.38, 0.045, 0.44);
  }
}
function temple(parent, x, y, z, angle, levels = 4, scale = 1) {
  const p = group(parent, x, y, z, angle);
  p.scale.setScalar(scale);
  box(p, stonewall, 0, 0.36, 0, 10.8, 0.72, 10.8);
  let y0 = 0.77;
  for (let lev = 0; lev < levels; lev++) {
    const half = 4.1 - lev * 0.55,
      ht = lev === 0 ? 3.12 : 2.47;
    box(p, timber, 0, y0, 0, half * 2 + 0.65, 0.27, half * 2 + 0.65);
    box(
      p,
      lev % 2 ? plaster : vermilion,
      0,
      y0 + ht * 0.52,
      0,
      half * 1.65,
      ht,
      half * 1.65,
    );
    for (let face = 0; face < 4; face++) {
      let g = group(p, 0, 0, 0, (face * Math.PI) / 2);
      for (let u = -1; u <= 1; u++) {
        panels(
          g,
          u * half * 0.52,
          y0 + ht * 0.51,
          0.836 * half,
          half * 0.43,
          ht * 0.72,
          lev + u + 2,
        );
      }
      box(g, vermilion, 0, y0 + ht - 0.1, half * 0.92, half * 2, 0.23, 0.24);
      if (lev > 0)
        railing(g, 0, y0 + 0.04, half + 0.02, half * 1.97, true, true);
      for (let j = 0; j < 4; j++) {
        const xx = half * (-0.9 + j * 0.6);
        part(g, cylG, vermilion, xx, y0 + ht / 2, half * 0.9, 0.15, ht, 0.15);
        bracket(g, xx, y0 + ht, half * 0.94, Math.sign(xx));
      }
      if (lev === 0 || lev === 2)
        for (let u of [-1, 1])
          lantern(g, u * half * 0.58, y0 + ht - 0.63, half * 0.97, 0.77);
    }
    roof(
      p,
      0,
      y0 + ht + 0.4,
      0,
      half + 1.67,
      half + 1.67,
      1.85 - lev * 0.18,
      true,
    );
    y0 += ht + 1.22;
  }
  let h = y0 + 0.8;
  rod(p, bronze, [0, h - 1.15, 0], [0, h + 3.15, 0], 0.11, 0.045);
  for (let j = 0; j < 9; j++) {
    part(
      p,
      cylG,
      gilt,
      0,
      h + j * 0.26,
      0,
      0.54 - j * 0.039,
      0.095,
      0.54 - j * 0.039,
    );
  }
  oval(p, gilt, 0, h + 2.6, 0, 0.26, 0.37, 0.26);
  rod(p, gilt, [0, h + 2.7, 0], [0, h + 3.63, 0], 0.12, 0.007);
  return p;
}
function gate(parent, s, scale = 1) {
  const p = group(parent, roadX(s), roadY(s), -s, axis(s));
  p.scale.setScalar(scale);
  let w = 4.2;
  for (let x of [-w, w]) {
    part(p, cylG, sill, x, 0.28, 0, 0.49, 0.56, 0.49);
    rod(p, vermilion, [x, 0.4, 0], [x * 0.945, 5.32, 0], 0.35, 0.29);
    for (let z of [-0.72, 0.72]) {
      box(p, timber, x, 2.08, z, 0.2, 3.9, 0.2);
      rod(p, vermilion, [x, 1.8, z], [x * 0.96, 4.8, 0], 0.11);
    }
    bracket(p, x * 0.96, 4.84, 0, Math.sign(x));
  }
  box(p, vermilion, 0, 4.6, 0, 2 * w + 0.83, 0.28, 0.34);
  box(p, brightRed, 0, 5.14, 0, 2 * w + 1.5, 0.38, 0.47);
  roof(p, 0, 5.42, 0, w + 1.67, 1.6, 1.32, true);
  box(p, blackwood, 0, 4.93, 0.31, 0.78, 1.35, 0.13);
  let o = part(p, plane, signM[1], 0, 4.95, 0.4, 0.61, 1.13, 1);
  for (let x of [-w + 0.6, w - 0.6]) lantern(p, x, 4.16, 0.32, 1.24);
  return p;
}
function stoneLamp(p, x, y, z, size) {
  const g = group(p, x, y, z);
  g.scale.setScalar(size);
  for (let [h, r, th] of [
    [0.11, 0.49, 0.22],
    [0.3, 0.34, 0.16],
    [0.77, 0.17, 0.9],
    [1.26, 0.34, 0.15],
    [1.43, 0.29, 0.2],
  ])
    part(g, cylG, sill, 0, h, 0, r, th, r);
  box(g, papers[0], 0, 1.67, 0, 0.45, 0.39, 0.45);
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      box(g, sill, a * 0.214, 1.67, b * 0.214, 0.072, 0.43, 0.072);
  const hat = part(
    g,
    new T.ConeGeometry(0.58, 0.32, 4),
    sill,
    0,
    1.99,
    0,
    1,
    1,
    1,
  );
  hat.rotation.y = Math.PI / 4;
  oval(g, sill, 0, 2.2, 0, 0.12, 0.16, 0.12);
}
