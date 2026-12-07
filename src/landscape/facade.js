const boards = mat("#b7b1a8", { map: tex.boards }),
  creamwall = mat("#d0c4ac"),
  raku = mat("#766756", { roughness: 0.33 }),
  celadon = mat("#788e83", { roughness: 0.31 });

function facadeDetail(p, w, d, h, idx, rich) {
  const mm = boards;
  box(p, mm, 0, 0.46, d + 0.135, 1.98 * w, 0.35, 0.06);
  for (let side of [-1, 1]) {
    const face = group(p, side * (w + 0.037), 0, 0, (side * Math.PI) / 2);
    box(face, boards, 0, 2.36, 0.02, d * 2, 1.03, 0.055);
    for (let j = 0; j < 3; j++)
      box(face, blackwood, (j - 1) * d * 0.73, 1.55, 0.09, 0.14, 2.87, 0.115);
    box(face, blackwood, 0, h - 0.99, 0.06, d * 2 + 0.18, 0.13, 0.11);
    for (let j = 0; j < 18; j++)
      box(face, timber, (j / 8.5 - 1) * d, h - 0.43, 0.065, 0.051, 0.78, 0.07);
  }
  if (!rich) return;
  // A second floor, latticed mushikomado windows and a timber balcony on selected houses.
  if (idx % 4 === 0 || idx % 4 === 3 || idx % 4 === 1) {
    let height = 1.88 + (idx % 3) * 0.2,
      wd = w - 0.16,
      dd = d - 0.2,
      base = h + 0.18;
    box(
      p,
      idx % 2 ? creamwall : boards,
      0,
      base + height * 0.5,
      0,
      wd * 2,
      height,
      dd * 2,
    );
    for (let face of [0, 1, 3]) {
      let f = group(p, 0, 0, 0, (face * Math.PI) / 2),
        wide = face === 0 ? wd : dd,
        dep = face === 0 ? dd : wd;
      for (let k = 0; k < 4; k++) {
        let xx = wide * (-0.72 + k * 0.48);
        panels(
          f,
          xx,
          base + height * 0.52,
          dep + 0.04,
          wide * 0.38,
          height * 0.62,
          5 + ((idx + k) % 3),
        );
        for (let b = 0; b < 5; b++)
          box(
            f,
            timber,
            xx + wide * 0.38 * (b / 4 - 0.5),
            base + height * 0.52,
            dep + 0.12,
            0.041,
            height * 0.73,
            0.105,
          );
      }
      box(
        f,
        blackwood,
        0,
        base + 0.16,
        dep + 0.16,
        wide * 2 + 0.06,
        0.19,
        0.34,
      );
      box(
        f,
        timber,
        0,
        base + height - 0.08,
        dep + 0.03,
        wide * 2 + 0.12,
        0.17,
        0.14,
      );
    }
    roof(
      p,
      0,
      base + height + 0.08,
      0,
      wd + 0.78,
      dd + 0.68,
      1.46 + (idx % 3) * 0.22,
    );
  }
  if (idx % 3 !== 2) {
    const g = group(p, -w * 0.44, 0.43, d + 0.75);
    box(g, timber, 0, 0.31, 0, 1.29, 0.12, 0.48);
    for (let side of [-1, 1])
      box(g, blackwood, side * 0.49, 0.13, 0, 0.11, 0.27, 0.36);
    for (let k = 0; k < 5; k++) {
      const a = part(
        g,
        cylG,
        k % 2 ? celadon : raku,
        -0.46 + k * 0.21,
        0.51,
        0.03,
        0.074 + (k % 2) * 0.021,
        0.2 - 0.017 * k,
        0.074 + (k % 2) * 0.021,
      );
      oval(
        g,
        blackwood,
        a.position.x,
        0.61 - k * 0.009,
        0.03,
        0.066,
        0.014,
        0.066,
      );
    }
  }
  if (idx % 3 === 2) {
    let sign = group(p, -w + 0.27, 0.29, d + 1.29, -0.18);
    box(sign, timber, 0, 0.48, 0, 0.55, 0.96, 0.085);
    part(sign, plane, signM[(idx + 1) % 8], 0, 0.53, 0.05, 0.45, 0.77, 1);
    for (let y of [0.21, 0.85])
      rod(sign, blackwood, [-0.25, y, -0.04], [-0.25, 0.04, -0.3], 0.035);
  }
}
