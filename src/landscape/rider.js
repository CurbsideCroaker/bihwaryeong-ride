const bike = new T.Group(),
  chassis = new T.Group();
bike.add(chassis);
scene.add(bike);
const sm = document.createElement("canvas");
sm.width = sm.height = 96;
const sc = sm.getContext("2d"),
  sg = sc.createRadialGradient(48, 48, 0, 48, 48, 48);
sg.addColorStop(0, "rgba(34,28,20,.58)");
sg.addColorStop(0.32, "rgba(37,30,22,.4)");
sg.addColorStop(1, "rgba(40,35,28,0)");
sc.fillStyle = sg;
sc.fillRect(0, 0, 96, 96);
const contacts = [];
for (let z of [0.71, -0.72, 0]) {
  let o = mesh(
    new T.PlaneGeometry(z ? 0.34 : 1.1, z ? 0.54 : 2.25),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(sm),
      color: 0x090b0c,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    scene,
  );
  o.rotation.x = -Math.PI / 2;
  contacts.push([o, z]);
}
const black = mat("#202427"),
  rubber = mat("#252827"),
  cream = mat("#d5b889"),
  chrome = mat("#b7c1bc", { metalness: 0.56, roughness: 0.3 }),
  iron = mat("#4b5251", { metalness: 0.47 }),
  paint = mat("#742b27", { metalness: 0.22, roughness: 0.32 }),
  saddle = mat("#513a29"),
  pack = mat("#917353"),
  strap = mat("#523f2c");
const wheels = [];
function wheel(z) {
  let w = new T.Group();
  w.position.set(0, 0.355, z);
  bike.add(w);
  wheels.push(w);
  function ring(m, r, t) {
    let o = mesh(new T.TorusGeometry(r, t, 12, 52), m, w);
    o.rotation.y = Math.PI / 2;
    o.castShadow = true;
    return o;
  }
  ring(rubber, 0.282, z > 0 ? 0.077 : 0.069);
  ring(chrome, 0.254, 0.018);
  ring(iron, 0.103, 0.024);
  rod(w, chrome, [-0.085, 0, 0], [0.085, 0, 0], 0.048);
  for (let i = 0; i < 30; i++) {
    let a = (i * TAU) / 30;
    rod(
      w,
      chrome,
      [
        i % 2 ? -0.054 : 0.054,
        Math.cos(a + 0.33) * 0.061,
        Math.sin(a + 0.33) * 0.061,
      ],
      [0, Math.cos(a) * 0.255, Math.sin(a) * 0.255],
      0.0047,
    );
  }
  batch(w);
}
wheel(0.71);
wheel(-0.72);
for (let side of [-1, 1]) {
  let x = side * 0.115;
  rod(chassis, iron, [x, 0.35, 0.71], [x, 0.52, -0.18], 0.026);
  rod(chassis, black, [x, 0.88, 0.51], [x, 0.39, -0.23], 0.033);
  rod(chassis, black, [x, 0.39, -0.23], [x, 0.85, -0.44], 0.032);
  rod(chassis, iron, [x, 0.77, -0.43], [side * 0.34, 0.98, -0.39], 0.018);
  rod(
    chassis,
    rubber,
    [side * 0.28, 0.98, -0.39],
    [side * 0.41, 0.98, -0.37],
    0.025,
  );
  rod(
    chassis,
    chrome,
    [side * 0.3, 0.99, -0.42],
    [side * 0.4, 1.17, -0.49],
    0.009,
  );
  oval(chassis, iron, side * 0.407, 1.17, -0.5, 0.073, 0.034, 0.026);
}
function fender(z, m, start, end) {
  let p = [],
    ix = [];
  for (let i = 0; i <= 28; i++) {
    let a = lerp(start, end, i / 28);
    for (let side of [-1, 1])
      p.push(
        side * 0.083,
        0.355 + 0.378 * Math.cos(a),
        z + 0.378 * Math.sin(a),
      );
    if (i) {
      let k = i * 2;
      ix.push(k - 2, k, k + 1, k - 2, k + 1, k - 1);
    }
  }
  m.side = T.DoubleSide;
  mesh(geometry(p, null, ix), m, chassis);
}
fender(0.71, paint, -0.85, 1.36);
fender(-0.72, paint, -1.0, 1.05);
oval(chassis, iron, 0, 0.85, -0.605, 0.148, 0.144, 0.1);
oval(
  chassis,
  mat("#fff2be", { emissive: "#ffc479", emissiveIntensity: 0.9 }),
  0,
  0.85,
  -0.68,
  0.122,
  0.12,
  0.043,
);
const chromeBright = mat("#d0cabe", { metalness: 0.83, roughness: 0.24 });
const wheelSteel = mat("#697276", { metalness: 0.77, roughness: 0.35 });
for (const w of wheels) {
  const disc = new T.CylinderGeometry(0.165, 0.165, 0.012, 40);
  let d = mesh(disc, wheelSteel, w);
  d.rotation.z = Math.PI / 2;
  d.position.x = 0.052;
  const carrier=mesh(new T.CylinderGeometry(.098,.098,.014,32),iron,w);
  carrier.rotation.z=Math.PI/2;
  carrier.position.x=.058;
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * TAU;
    const xx = 0.0585,
      yy = 0.135 * Math.cos(a),
      zz = 0.135 * Math.sin(a);
    let hole = mesh(new T.CircleGeometry(0.01, 6), black, w);
    hole.rotation.y = Math.PI / 2;
    hole.position.set(xx, yy, zz);
  }
  for (let k = 0; k < 48; k++) {
    let a = (k / 48) * TAU;
    let o = box(
      w,
      rubber,
      0,
      0.35 * Math.cos(a),
      0.35 * Math.sin(a),
      0.07,
      0.006,
      0.019,
    );
    o.rotation.x = a;
    o.rotation.y = k % 2 ? -0.13 : 0.13;
  }
}
const plateT = document.createElement("canvas");
plateT.width = 320;
plateT.height = 158;
let cp = plateT.getContext("2d");
cp.fillStyle = "#bcb8a6";
cp.fillRect(0, 0, 320, 158);
cp.strokeStyle = "#45483d";
cp.lineWidth = 7;
cp.strokeRect(7, 7, 306, 144);
cp.textAlign = "center";
cp.fillStyle = "#3e4339";
cp.font = "30px serif";
cp.fillText("京都　山", 160, 48);
cp.font = "bold 79px serif";
cp.fillText("八 · 27", 160, 127);
const tag = mesh(
  new T.PlaneGeometry(0.205, 0.103),
  mat("#efeadc", { map: canvasTex(plateT) }),
  chassis,
);
tag.position.set(0, 0.625, 1.041);
tag.rotation.x = -0.12;

