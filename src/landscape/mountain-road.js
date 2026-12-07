const linen = mat("#93866e");
// The approach uses three-dimensional culms and leaf whorls. Geometry is shared by each stand.
const continuationMaterials = new Set();
const forestMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  roughness: 0.85,
});
function plantBuilder() {
  const pos = [],
    color = [],
    indices = [];
  function vertex(v, c) {
    pos.push(v.x, v.y, v.z);
    color.push(c.r, c.g, c.b);
    return pos.length / 3 - 1;
  }
  function stick(a, b, r0, r1, hue, sides = 7) {
    const d = b.clone().sub(a).normalize(),
      u = d
        .clone()
        .cross(Math.abs(d.y) > 0.91 ? V(1, 0, 0) : V(0, 1, 0))
        .normalize(),
      v = d.clone().cross(u);
    let start = pos.length / 3;
    for (const [center, r] of [
      [a, r0],
      [b, r1],
    ])
      for (let k = 0; k <= sides; k++) {
        const f = (k * TAU) / sides;
        const pt = center
          .clone()
          .addScaledVector(u, Math.cos(f) * r)
          .addScaledVector(v, Math.sin(f) * r);
        vertex(
          pt,
          new T.Color(hue).multiplyScalar(0.79 + 0.21 * Math.cos(f + 0.8)),
        );
      }
    for (let k = 0; k < sides; k++) {
      const n = start + k;
      indices.push(n, n + 1, n + sides + 2, n, n + sides + 2, n + sides + 1);
    }
  }
  function blade(a, d, width, hue, drop = 0.16) {
    const u = V(-d.z, 0, d.x).normalize().multiplyScalar(width),
      mid = a.clone().addScaledVector(d, 0.47),
      end = a.clone().add(d);
    end.y -= drop * d.length();
    let c = new T.Color(hue),
      start = vertex(a, c.clone().multiplyScalar(0.57));
    vertex(mid.clone().add(u), c);
    vertex(
      mid.clone().add(V(0, width * 0.4, 0)),
      c.clone().multiplyScalar(1.15),
    );
    vertex(mid.clone().sub(u), c.clone().multiplyScalar(0.77));
    vertex(end, c);
    indices.push(
      start,
      start + 1,
      start + 2,
      start,
      start + 2,
      start + 3,
      start + 1,
      start + 4,
      start + 2,
      start + 2,
      start + 4,
      start + 3,
    );
  }
  return { stick, blade, finish: () => geometry(pos, color, indices) };
}
function bambooShape(seed) {
  const p = plantBuilder(),
    r = rng(seed),
    height = 8.3 + r() * 4.2,
    lean = V(r() * 0.65 + 0.21, 0, (r() - 0.5) * 0.86),
    n = 18;
  const center = (t) =>
    V(lean.x * t * t * 2.4, height * t, lean.z * t * t * 2.4);
  for (let j = 0; j < n; j++) {
    let a = j / n,
      b = (j + 1) / n,
      rr = 0.077 * (1 - 0.57 * a);
    p.stick(
      center(a),
      center(b),
      rr,
      rr * 0.96,
      j % 4 === 0 ? "#637553" : "#708858",
    );
    p.stick(center(b - 0.006), center(b), rr * 1.15, rr * 1.19, "#9b9b70");
    if (a < 0.32 || r() < 0.12) continue;
    for (let k = 0; k < (a > 0.7 ? 3 : 2); k++) {
      let angle = TAU * r(),
        dir = V(Math.cos(angle), 0.29 + r() * 0.35, Math.sin(angle)),
        len = (0.72 + r() * 1.6) * (1 - 0.3 * a);
      let base = center(a),
        end = base.clone().addScaledVector(dir, len);
      p.stick(base, end, rr * 0.32, 0.009, "#576647", 5);
      for (let i = 1; i <= 6; i++) {
        const at = base.clone().lerp(end, i / 7),
          f = angle + (i % 2 ? -0.69 : 0.69),
          v = V(Math.cos(f), 0.12 + r() * 0.22, Math.sin(f)).multiplyScalar(
            0.24 + 0.55 * r(),
          );
        p.stick(at, at.clone().add(v), 0.012, 0.003, "#5c6642", 4);
        for (let b = 0; b < 5; b++) {
          let az = f + (r() - 0.5) * 1.4,
            ld = V(
              Math.cos(az),
              -0.07 + r() * 0.39,
              Math.sin(az),
            ).multiplyScalar(0.22 + r() * 0.32);
          p.blade(
            at.clone().addScaledVector(v, 0.3 + b * 0.13),
            ld,
            0.035 + 0.019 * r(),
            ["#516c44", "#657c49", "#788a57", "#829057"][Math.floor(r() * 4)],
            0.47,
          );
        }
      }
    }
  }
  return p.finish();
}
const bambooForms = Array.from({ length: 6 }, (_, i) =>
  bambooShape(831 + 984 * i),
);
const groveR = rng(33391);
for (let i = 0; i < 850; i++) {
  const s = 164 + groveR() * 76,
    sg = i % 2 ? 1 : -1,
    d = halfWidth(s) + 1.39 + groveR() ** 1.15 * 21,
    x = roadX(s) + sg * d;
  let size = 0.76 + 0.61 * groveR();
  const o = part(
    layer,
    bambooForms[i % 6],
    forestMaterial,
    x,
    terrainH(x, s),
    -s,
    size,
    size,
    size,
  );
  o.rotation.y = (sg === 1 ? Math.PI : 0) + (groveR() - 0.5) * 2.45;
}
function verticalOffering(text) {
  const cn = document.createElement("canvas");
  cn.width = 120;
  cn.height = 512;
  const c = cn.getContext("2d");
  c.fillStyle = "#b34c32";
  c.fillRect(0, 0, 120, 512);
  c.fillStyle = "#351f1d";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "54px serif";
  [...text].forEach((ch, i) => c.fillText(ch, 59, 64 + i * 68));
  return mat("#ead6bd", {
    map: canvasTex(cn),
    side: T.DoubleSide,
    roughness: 0.78,
  });
}
const prayers = [
  "奉納山神",
  "山川草木",
  "五穀豊穣",
  "風雨順時",
  "水清山青",
].map(verticalOffering);
const portalLacquer=["#ac4630","#953725","#b64c31","#a74029"].map(color=>{
  const finish=new T.MeshPhysicalMaterial({color,roughness:.40,metalness:.035,clearcoat:.40,clearcoatRoughness:.43});
  patina(finish,`float fiber=fb(vec2((surf.x+surf.z)*9.8,surf.y*.64));
    float chipMask=smoothstep(.61,.79,weather+.20*chip);
    diffuseColor.rgb*=.81+.29*fiber;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.153,.080,.047),chipMask*.47);`);
  return finish;
});
function vermilionPortal(x, s, h, w, angle, old = false) {
  const p = group(layer, x, roadY(s), -s, angle),
    r = w * 0.06,
    m = old ? timber : portalLacquer[Math.abs(Math.round((s-173.4)/3.62))%portalLacquer.length];
  for (let side of [-1, 1]) {
    rod(p, m, [side * w, 0, 0], [side * w * 0.953, h, 0], r, r * 0.89);
    rod(
      p,
      blackwood,
      [side * w, 0, 0],
      [side * w * 0.995, 0.69, 0],
      r * 1.05,
      r * 1.04,
    );
    part(
      p,
      plane,
      prayers[Math.floor(Math.abs(s + side * 7)) % 5],
      side * w * 0.982,
      1.49,
      r * 0.92,
      r * 0.81,
      1.22,
      1,
    );
  }
  box(p, m, 0, h * 0.8, 0, w * 2.38, 0.26, 0.3);
  box(p, m, 0, 0.9 * h, 0, 0.28, 0.79, 0.35);
  for (let j = 0; j < 14; j++) {
    const a = j / 7 - 1,
      b = (j + 1) / 7 - 1;
    const lift = (u) => h + 0.25 * Math.pow(Math.abs(u), 3.7);
    const xx = (u) => u * w * 1.32;
    for (let [dy, sz, mt] of [
      [0.0, 0.18, m],
      [0.23, 0.17, blackwood],
    ]) {
      const pa = V(xx(a), lift(a) + dy, 0),
        pb = V(xx(b), lift(b) + dy, 0);
      let mid = pa.clone().lerp(pb, 0.5),
        ob = box(
          p,
          mt,
          mid.x,
          mid.y,
          0,
          pa.distanceTo(pb) + 0.018,
          sz * 1.7,
          sz * 3.1,
        );
      ob.rotation.z = Math.atan2(pb.y - pa.y, pb.x - pa.x);
    }
  }
  return p;
}
for (let j = 0; j < 15; j++) {
  const s = 173.4 + j * 3.62,
    w = halfWidth(s) + 0.32 + (j === 0 ? 0.49 : 0);
  const g = vermilionPortal(
    roadX(s),
    s,
    4.49 + (j === 0 ? 0.9 : 0.18 * Math.cos(j * 0.77)),
    w,
    axis(s),
  );
  if (j % 4 === 0) {
    for (let side of [-1, 1])
      stoneLamp(layer, roadX(s) + side * (w + 0.69), roadY(s) - 0.05, -s, 0.74);
  }
  if (j === 0 || j === 14) {
    let a;
    for (let k = 0; k <= 28; k++) {
      const u = k / 28,
        b = [(u * 2 - 1) * w * 0.8, 3.98 - 0.51 * Math.sin(u * Math.PI), 0.22];
      if (a) rod(g, linen, a, b, 0.05);
      a = b;
      if (k % 4 === 2) {
        let slip = box(g, plaster, b[0], b[1] - 0.17, 0.22, 0.086, 0.28, 0.012);
        slip.rotation.z = ((k % 3) - 1) * 0.36;
      }
    }
  }
}
// Surface detail is evaluated in world space so fractures stay continuous down the bluff.
const basalt = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: {
    stoneTex: { value: tex.granodiorite },
    relief: { value: tex.granodiorite_n },
  },
  vertexShader: `varying vec3 loc,nrm;void main(){vec4 p=modelMatrix*vec4(position,1.);loc=p.xyz;nrm=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:
    `varying vec3 loc,nrm;uniform sampler2D stoneTex,relief;` +
    shaderNoise +
    `
void main(){vec3 n=normalize(nrm);vec2 u=vec2(loc.x*.69+loc.z*.43,loc.y);float wide=fb(u*.14),ridge=fb(u*vec2(.83,.33)),grain=fb(u*4.5);vec3 weights=abs(n)+.0001;weights/=weights.x+weights.y+weights.z;vec3 mineral=texture2D(stoneTex,loc.zy*.24).rgb*weights.x+texture2D(stoneTex,loc.xz*.24).rgb*weights.y+texture2D(stoneTex,loc.xy*.24).rgb*weights.z;vec2 bump=texture2D(relief,u*.245).rg-.5;float split=abs(fb(u*vec2(.58,.16)+wide*1.8)-.41);float bed=abs(sin(u.y*1.83+u.x*.115+wide*8.));
float damp=smoothstep(.41,.66,fb(u*vec2(.44,.084)));float moss=smoothstep(.48,.75,wide+.19*max(n.y,0.)+.06*grain);
vec3 c=mix(vec3(.12,.135,.13),vec3(.255,.270,.252),ridge);c*=.65+.37*grain+.18*bed;c*=mix(.44,1.,smoothstep(.025,.14,split));c*=1.-.35*damp;c=mix(c,vec3(.098,.132,.063)*(.69+.48*grain),moss*.84);
c=mix(c,mineral*(.58+.46*ridge)*mix(1.,.69,damp),.72);n=normalize(n+vec3(bump.x,.24*bump.y,bump.y)*.63);c*=.49+.72*max(dot(n,normalize(vec3(-.39,.62,.69))),0.);float haze=1.-exp(-.000029*dot(loc-cameraPosition,loc-cameraPosition));gl_FragColor=vec4(mix(c,vec3(.27,.29,.32),haze),1.);}`,
});
continuationMaterials.add(basalt);
function bluff(cx, cs, rx, rz, top, bottom, seed) {
  const sides = 107,
    levels = 29,
    p = [],
    idx = [];
  function at(theta, v) {
    const co = Math.cos(theta),
      sn = Math.sin(theta),
      n = fractal(co * 5 + seed + v * 0.38, sn * 5 + v * 0.42);
    const grooves =
      0.052 * Math.sin(theta * 37 + n * 4.1 + v * 0.73) +
      0.027 * Math.cos(theta * 69 + v * Math.sin(theta * 7));
    const shelf = 0.024 * Math.cos((v + theta * 0.037) * 35 + 0.78 * n);
    const r = 1.15 - 0.24 * v + 0.22 * (n - 0.48) + grooves + shelf;
    return V(
      cx + rx * co * r,
      mix(bottom, top, v) + (1.1 + 2 * v) * (n - 0.5),
      -cs + rz * sn * r,
    );
  }
  for (let j = 0; j <= levels; j++)
    for (let k = 0; k <= sides; k++) {
      p.push(...at((k / sides) * TAU, j / levels).toArray());
      if (k && j) {
        const a = j * (sides + 1) + k;
        idx.push(a - sides - 2, a, a - sides - 1, a - sides - 2, a - 1, a);
      }
    }
  const end = p.length / 3;
  p.push(cx, top - 0.05, -cs);
  for (let i = 0; i < sides; i++)
    idx.push(end, levels * (sides + 1) + i + 1, levels * (sides + 1) + i);
  const o = mesh(geometry(p, null, idx), basalt, layer);
  o.receiveShadow = true;
  return at;
}
const fallMaterial = new T.ShaderMaterial({
  side: T.DoubleSide,
  transparent: true,
  depthWrite: false,
  uniforms: { tm: wetShader.tm },
  vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:
    `varying vec2 st;uniform float tm;` +
    shaderNoise +
    `
void main(){float surf=fb(vec2(st.x*21.+.72*sin(st.y*16.-tm*2.),st.y*4.1-tm*1.22));float fiber=fb(vec2(st.x*94.,st.y*12.4-tm*3.01));float mask=1.-smoothstep(.38,.5,abs(st.x-.5));float amount=smoothstep(.27,.66,.62*surf+.38*fiber)*mask;
 vec3 c=mix(vec3(.10,.24,.25),vec3(.98,1.07,1.05),smoothstep(.26,.73,.48*surf+.52*fiber));gl_FragColor=vec4(c,amount*(.46+.31*st.y)*(.76+.24*fb(vec2(31.*st.x+st.y,st.y*17.-tm*2.5))));}`,
});
continuationMaterials.add(fallMaterial);
function waterfall(at, theta, width, offset = 0) {
  let p = [],
    uv = [],
    ix = [],
    rows = 42,
    cols = 17;
  for (let j = 0; j <= rows; j++)
    for (let k = 0; k <= cols; k++) {
      const v = j / rows,
        u = k / cols;
      let a =
        theta +
        (u - 0.5) * width * (0.65 + 0.4 * (1 - v)) +
        0.003 * Math.sin(v * 9 + offset);
      let lip = at(a, 1),
        foot = at(a, 0),
        down = 1 - v;
      const q = lip.clone();
      q.y = mix(lip.y, foot.y, down);
      const run = Math.max(
        0,
        (foot.x - lip.x) * Math.cos(a) + (foot.z - lip.z) * Math.sin(a),
      );
      q.x += Math.cos(a) * (run + 0.67) * (1 - Math.exp(-down * 4.1));
      q.z += Math.sin(a) * (run + 0.67) * (1 - Math.exp(-down * 4.1));
      const push =
        0.28 +
        0.22 * Math.sin(v * Math.PI) +
        0.14 * Math.sin(11 * v + u * 3) +
        offset;
      q.x += Math.cos(a) * push;
      q.z += Math.sin(a) * push;
      p.push(...q.toArray());
      uv.push(u, 1 - v);
      if (k && j) {
        let n = j * (cols + 1) + k;
        ix.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1);
      }
    }
  mesh(geometry(p, null, ix, uv), fallMaterial, layer);
}
const mainCliff = bluff(roadX(278) - 43, 279, 17.8, 16.3, 32, -6.1, 591);
waterfall(mainCliff, 0.9, 0.54);
waterfall(mainCliff, 1.47, 0.19, 0.21);
waterfall(mainCliff, 0.62, 0.14, 0.12);
const lowerCliff = bluff(roadX(267) - 32, 263, 8.2, 7.5, 8.3, -6.2, 491);
waterfall(lowerCliff, 0.91, 0.64);
bluff(roadX(284) - 63, 297, 24, 17, 26, -7, 237);
bluff(roadX(281) + 27, 288, 14, 13, 24, -2, 498);
for (let i = 0; i < 12; i++) {
  let s = 235 + i * 5.6,
    d = -(18 + groveR() * 7.6);
  if (s > 257 && s < 282) continue;
  const x = roadX(s) + d;
  bluff(
    x,
    s,
    2.9 + groveR() * 2.3,
    2.6 + groveR() * 2.6,
    -1.5 + groveR() * 6.1,
    -6,
    271 + i * 41,
  );
}
// Upper ridges carry actual cedar trunks, drooping needle fans and exposed lower limbs.
function cedarForm(seed) {
  const r = rng(seed),
    p = plantBuilder();
  p.stick(V(0, 0, 0), V(0.09, 8.1, 0.06), 0.19, 0.015, "#615346", 9);
  for (let j = 0; j < 145; j++) {
    let t = 0.16 + (0.82 * j) / 145,
      a = r() * TAU,
      rad = (0.13 + 1.78 * (1 - t) ** 0.7) * (0.55 + r() * 0.74),
      base = V(0.09 * t, 8.1 * t, 0.06 * t);
    let dr = V(Math.cos(a) * rad, -0.11 - 0.18 * rad, Math.sin(a) * rad),
      end = base.clone().add(dr);
    p.stick(base, end, 0.033 * (1.22 - t), 0.006, "#5b5648", 4);
    for (let k = 0; k < 7; k++) {
      const u = 0.2 + 0.8 * r(),
        q = base.clone().lerp(end, u),
        aa = a + (k % 2 ? -0.82 : 0.82),
        length = 0.22 + 0.27 * r();
      p.blade(
        q,
        V(Math.cos(aa) * length, 0.12 + r() * 0.23, Math.sin(aa) * length),
        0.08 + 0.09 * r(),
        ["#3a5547", "#536b50", "#435e4e", "#52664b"][j % 4],
        0.95,
      );
    }
  }
  return p.finish();
}
const cedarForms = Array.from({ length: 5 }, (_, i) =>
  cedarForm(867 + i * 928),
);
for (let i = 0; i < 340; i++) {
  const s = 185 + groveR() * 138,
    d = (groveR() > 0.36 ? 1 : -1) * (8.7 + groveR() * 61),
    x = roadX(s) + d,
    y = terrainH(x, s);
  if (y < -2 || (d < 0 && s > 233 && s < 308 && Math.abs(d) < 64)) continue;
  const h = 0.67 + groveR() * 1.47,
    o = part(layer, cedarForms[i % 5], forestMaterial, x, y, -s, h, h, h);
  o.rotation.y = groveR() * TAU;
}
for (let i = 0; i < 44; i++) {
  let a = groveR() * TAU,
    r = Math.sqrt(groveR()) * 0.87,
    sc = 0.52 + groveR() * 0.68;
  part(
    layer,
    cedarForms[i % 5],
    forestMaterial,
    roadX(278) - 43 + Math.cos(a) * 17 * r,
    31.65,
    -279 + Math.sin(a) * 14 * r,
    sc,
    sc,
    sc,
  );
}
for (let s = 230; s < 308; s += 3.05) {
  const x = roadX(s) - halfWidth(s) - 0.23,
    h = roadY(s);
  box(layer, sill, x, h + 0.4, -s, 0.26, 0.88, 0.27);
  let end = s + 3.05,
    x2 = roadX(end) - halfWidth(end) - 0.23;
  rod(layer, blackwood, [x, h + 0.8, -s], [x2, roadY(end) + 0.8, -end], 0.075);
}
// The suspended footbridge crosses the ravine in front of the smaller waterfall.
const footA = V(roadX(265) - 7, roadY(265) - 1.2, -265),
  footB = V(roadX(263) - 32, 8.55, -264);
function hangingBridgePoint(u) {
  let v = footA.clone().lerp(footB, u);
  v.y -= 2.06 * Math.sin(Math.PI * u);
  return v;
}
for (let k = 0; k <= 43; k++) {
  const u = k / 43,
    q = hangingBridgePoint(u);
  box(layer, timber, q.x, q.y, q.z, 0.54, 0.14, 1.71);
  if (k % 4 === 0) {
    for (let side of [-1, 1])
      rod(
        layer,
        timber,
        [q.x, q.y, q.z + side * 0.75],
        [q.x, q.y + 0.92, q.z + side * 0.75],
        0.046,
      );
  }
  if (k < 43) {
    const b = hangingBridgePoint((k + 1) / 43);
    for (let side of [-1, 1])
      rod(
        layer,
        linen,
        [q.x, q.y + 0.92, q.z + side * 0.75],
        [b.x, b.y + 0.92, b.z + side * 0.75],
        0.029,
      );
  }
}

