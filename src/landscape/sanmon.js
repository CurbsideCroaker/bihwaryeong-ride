// A high mountain gate looks down into the gorge. The daylight visible through its central bay is part of the silhouette.
cliffIsland(-85, 93, 23, 14, -11, 12.3, 311);
const sanmon = group(layer, -85, 12.6, -93, 0.73),
  wide = 11.0,
  deep = 4.0;
for (let i of [-1, -0.52, 0.52, 1])
  for (let sid of [-1, 1]) {
    let x = i * wide,
      z = sid * deep;
    part(sanmon, cylG, sill, x, 0.62, z, 0.75, 1.23, 0.75);
    rod(sanmon, vermilion, [x, 0.91, z], [x * 0.984, 10.4, z], 0.53, 0.42);
    for (let h of [2.3, 7.65, 9.72]) {
      part(sanmon, cylG, bronze, x, h, z, 0.55, 0.16, 0.55);
      bracket(sanmon, x, h + 0.3, z, Math.sign(x));
    }
  }
box(sanmon, vermilion, 0, 8.46, deep, wide * 2 + 1.6, 0.69, 0.89);
box(sanmon, vermilion, 0, 8.46, -deep, wide * 2 + 1.6, 0.69, 0.89);
box(sanmon, timber, 0, 10.48, 0, wide * 2 + 2.52, 0.54, deep * 2 + 2.22);
roof(sanmon, 0, 10.52, 0, wide + 2.05, deep + 2.05, 3.6, true);
box(sanmon, creamwall, 0, 13.38, 0, wide * 1.71, 4.5, deep * 1.65);
for (let side of [-1, 1]) {
  let f = group(sanmon, 0, 0, side * deep * 0.88, side === 1 ? 0 : Math.PI);
  for (let j = 0; j < 7; j++)
    panels(
      f,
      wide * (-0.74 + j * 0.245),
      13.36,
      0.12,
      wide * 0.185,
      3.1,
      j % 5,
    );
  for (let j = 0; j < 6; j++) {
    let xx = wide * (-0.91 + j * 0.366);
    part(f, cylG, vermilion, xx, 13.57, 0.64, 0.2, 4.5, 0.2);
    bracket(f, xx, 15.53, 0.69, Math.sign(xx));
  }
  railing(f, 0, 11.24, 1.15, wide * 1.95, true, true);
}
roof(sanmon, 0, 16.03, 0, wide + 2.11, deep + 2.87, 4.21, true);
for (let side of [-1, 1]) {
  const gong = part(
    sanmon,
    sphereG,
    bronze,
    side * 0.77 * wide,
    4.61,
    0,
    1.55,
    2.06,
    1.55,
  );
  part(sanmon, cylG, bronze, side * 0.77 * wide, 3.33, 0, 1.6, 0.85, 1.6);
  rod(
    sanmon,
    gilt,
    [side * 0.77 * wide, 6.1, 0],
    [side * 0.77 * wide, 8.5, 0],
    0.09,
  );
  for (let x of [-1.5, 1.5])
    lantern(sanmon, side * 0.77 * wide + x, 7.71, deep + 0.12, 1.85);
}
for (let j = 0; j < 2; j++) {
  const o = part(
    layer,
    plane,
    cascadeMat,
    -78.7 + j * 0.97,
    -0.21,
    -80.2 - j * 0.41,
    2.57 - j * 0.43,
    24.6,
    1,
  );
  o.rotation.y = 0.49;
}
