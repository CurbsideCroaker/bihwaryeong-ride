// Across the pass a separate cliff carries an elevated temple, a bell pavilion and an asymmetric mountain keep.
const islandRock = new T.MeshStandardMaterial({
  color: "#ded9ce",
  emissive: "#342d29",
  emissiveIntensity: 0.42,
  roughness: 0.99,
  side: T.DoubleSide,
  vertexColors: true,
});
const ridgeChar = new T.Color("#695f60"),
  ledgeCol = new T.Color("#9a8e78"),
  mossCol = new T.Color("#68704d");
function cliffIsland(cx, ss, rx, rz, floor, top, seed) {
  const p = [],
    c = [],
    id = [];
  const sides = 128,
    steps = 38;
  for (let j = 0; j <= steps; j++)
    for (let k = 0; k <= sides; k++) {
      const v = j / steps,
        theta = (k / sides) * TAU,
        u = Math.cos(theta),
        w = Math.sin(theta);
      const broken = fractal(u * 6.1 + seed + v * 1.18, w * 6.1 + v * 0.63);
      const joints = Math.sin(
        theta * 38 +
          0.79 * Math.sin(theta * 11) +
          1.22 * noise(theta * 4 + seed, v * 3.3),
      );
      const radius =
        1.19 -
        0.27 * v +
        0.12 * broken +
        0.026 * joints +
        0.017 * Math.cos(v * 28 + broken * 4) +
        0.063 * noise(v * 14 + seed, theta * 8.9) * Math.sin(v * Math.PI);
      const x = cx + rx * u * radius,
        z = -ss + rz * w * radius,
        y =
          mix(floor, top, v) +
          (1 - v) * 1.3 * Math.sin(theta * 7 + seed) +
          3.0 * (broken - 0.5);
      p.push(x, y, z);
      let f = fractal(x * 0.32 + seed, z * 0.24 + y * 0.21);
      const co = ridgeChar
        .clone()
        .lerp(
          ledgeCol,
          clamp((broken - 0.22) * 1.45 + 0.21 * joints + 0.14 * f, 0, 1),
        );
      co.lerp(
        mossCol,
        smooth(0.47, 0.73, fractal(x * 0.1 + seed, y * 0.14 + z * 0.07)) *
          (0.36 + 0.54 * v),
      );
      c.push(co.r, co.g, co.b);
      if (k && j) {
        let n = j * (sides + 1) + k;
        id.push(n - sides - 2, n, n - sides - 1, n - sides - 2, n - 1, n);
      }
    }
  const o = mesh(geometry(p, c, id), islandRock);
  o.castShadow = true;
  o.receiveShadow = true;
  const cap = part(
    layer,
    cylG,
    stonewall,
    cx,
    top - 0.35,
    -ss,
    rx * 0.97,
    0.72,
    rz * 0.98,
  );
  for (let i = 0; i < 45; i++) {
    let a = rand() * TAU,
      rr = 0.86 + 0.13 * rand(),
      x = cx + Math.cos(a) * rx * rr,
      z = -ss + Math.sin(a) * rz * rr;
    const o = part(
      layer,
      evergreen,
      pines[i % 5],
      x,
      top - 0.12,
      z,
      3.6 + rand() * 3.3,
      4.9 + rand() * 5.9,
      1,
    );
    o.rotation.y = rand() * 0.9 - 0.45;
  }
}
function grandHall(p, x, y, z, rot, w, d, h, sc) {
  let g = group(p, x, y, z, rot);
  g.scale.setScalar(sc);
  const frame = group(g);
  box(frame, blackwood, 0, 0.25, 0, 2 * w + 1.4, 0.46, 2 * d + 1.5);
  box(frame, creamwall, 0, h * 0.51, 0, w * 1.72, h, d * 1.6);
  for (let side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const xx = w * (-0.94 + (i * 1.88) / 7);
      rod(
        frame,
        vermilion,
        [xx, 0, side * d],
        [xx, h + 0.28, side * d],
        0.16,
        0.14,
      );
      bracket(frame, xx, h - 0.1, side * d, Math.sign(xx));
    }
    railing(frame, 0, 0.52, side * (d + 0.45), 2 * w + 0.7, true, true);
    const f = group(frame, 0, 0, side * (d * 0.82), side === 1 ? 0 : Math.PI);
    for (let i = 0; i < 8; i++) {
      const u = w * (-0.76 + i * 0.215);
      panels(f, u, 0.56 * h, 0.14, w * 0.165, h * 0.73, i + 1);
    }
  }
  roof(g, 0, h + 0.32, 0, w + 1.93, d + 1.65, h * 0.81, true);
  for (let face of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const xx = mix(-w + 0.31, w - 0.31, i / 5);
      rod(frame, blackwood, [xx, -9, face * d], [xx, 0, face * d], 0.22, 0.25);
      if (i < 5) {
        rod(
          frame,
          timber,
          [xx, -5.31, face * d],
          [xx + (2 * w) / 5, -1.12, face * d],
          0.18,
        );
        rod(
          frame,
          timber,
          [xx, -1.12, face * d],
          [xx + (2 * w) / 5, -5.31, face * d],
          0.18,
        );
      }
    }
  for (let i = 0; i < 4; i++)
    lantern(frame, -w * 0.69 + i * w * 0.46, h - 0.72, d + 0.12, 1.3);
  return g;
}
const cliffs = [
  [-48, 131, 22, 18, -10.8, 22.1, 71],
  [-75, 153, 29, 20, -11, 34.7, 293],
  [-99, 148, 17, 17, -11, 20, 415],
  [-71, 113, 13.5, 12, -11, 11.3, 89],
];
for (const spec of cliffs) cliffIsland(...spec);
grandHall(layer, -46.7, 22.9, -127, 0.19, 6.7, 4.0, 4.0, 1.53);
grandHall(layer, -52.4, 24.2, -143, -0.12, 5.8, 3.4, 3.61, 1.07);
grandHall(layer, -78, 35, -152, 0.22, 7.3, 4.6, 4.1, 1.34);
temple(layer, -70.6, 39.85, -159, 0.22, 4, 1.55);
temple(layer, -96.7, 20.9, -146, -0.18, 3, 1.02);
grandHall(layer, -71, 11.9, -111, 0.04, 3.85, 2.4, 3.7, 1.03);
// An elevated vermilion gallery joins the lower terraces to the prayer hall.
const gal = group(layer, -59, 20, -132, -0.91);
box(gal, blackwood, 0, 0, 0, 25, 0.41, 2.2);
for (let j = 0; j < 9; j++) {
  let x = -12 + j * 3;
  for (let s of [-1, 1]) {
    rod(gal, vermilion, [x, 0.14, s * 0.93], [x, 2.75, s * 0.93], 0.11);
    rod(gal, timber, [x, -12, s * 0.88], [x, -0.1, s * 0.88], 0.15);
    if (j < 8) rod(gal, timber, [x, -7, s * 0.88], [x + 3, -2, s * 0.88], 0.1);
  }
}
railing(gal, 0, 0.14, 1.06, 25, true, true);
railing(gal, 0, 0.14, -1.06, 25, true, true);
roof(gal, 0, 2.77, 0, 13.0, 1.64, 0.88);
const cascadeMat = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  uniforms: { tm: wetShader.tm },
  vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:
    `varying vec2 st;uniform float tm;` +
    shaderNoise +
    `
void main(){float bed=1.-smoothstep(.25,.50,abs(st.x-.50));float riv=fb(vec2(st.x*15.,st.y*3.1+tm*.8));float gl=fb(vec2(st.x*57.,st.y*8.+tm*1.82));
float a=smoothstep(.30,.64,riv*.73+gl*.27)*bed*(.80-.28*st.y);gl_FragColor=vec4(vec3(.87,.91,.90)*(.62+.34*gl),a*.82);}`,
});
for (let j = 0; j < 3; j++) {
  let x = -44 + j * 0.82,
    z = -114.7 - j * 0.28;
  const o = part(
    layer,
    plane,
    cascadeMat,
    x,
    7.01,
    z,
    2.6 - j * 0.32,
    28.8 - j * 0.55,
    1,
  );
  o.rotation.y = 0.28;
}
