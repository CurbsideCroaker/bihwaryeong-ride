function addKatanamiBasin(T, scene, textures, groundHeight, creekCenter, random) {
  const colors = [], positions = [], indices = [];
  const blade = (a, b, c, d, tint) => {
    const start = positions.length / 3;
    for (const [i, point] of [a, b, c, d].entries()) {
      positions.push(...point);
      const light = [0.56, 0.83, 1, 0.75][i];
      colors.push(tint[0] * light, tint[1] * light, tint[2] * light);
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  };
  // Separate pinnae leave holes for the light to catch through each fern.
  let colonyCount = 0;
  while (colonyCount < 420) {
    const x = (random() - 0.5) * 56, z = (random() - 0.5) * 54;
    const openness = Math.sin(0.41*x + 0.51*z) + Math.sin(0.20*x - 0.36*z);
    if (openness < -0.3 || Math.abs(x - creekCenter(z)) < 1.4) continue;
    colonyCount++;
    const ground = groundHeight(x,z) + 0.022;
    const size = 0.17 + 0.65 * random() ** 1.4;
    const tint = [0.045 + random()*0.033, 0.095 + random()*0.078, 0.021 + random()*0.022];
    const leaves = 4 + Math.floor(4*random());
    for (let f = 0; f < leaves; f++) {
      const a = f*2.40 + random()*0.44, length = size*(0.6+random()*0.65), lift = size*(0.42+0.64*random());
      const hx = Math.cos(a), hz = Math.sin(a);
      const spine = u => [x+hx*length*u,ground+lift*Math.sin(2.13*u),z+hz*length*u];
      for (let row = 1; row < 11; row++) {
        const u = row/11, p = spine(u), q = spine(u+0.073);
        const reach = length*0.18*(Math.sin(Math.PI*(u+0.012))**0.72);
        for (const sign of [-1, 1]) {
          const dx = -hz*sign, dz = hx*sign;
          const tip = [q[0]+dx*reach, q[1] + 0.075*reach, q[2]+dz*reach];
          const half = [p[0]+0.5*dx*reach+hx*0.04*length,p[1]+0.2*reach,p[2]+0.5*dz*reach+hz*0.04*length];
          blade(p,half,tip,spine(u+0.043),tint);
        }
      }
    }
  }
  const ferns = new T.BufferGeometry();
  ferns.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  ferns.setAttribute('color', new T.Float32BufferAttribute(colors,3));
  ferns.setIndex(indices); ferns.computeVertexNormals();
  const undergrowth = new T.Mesh(ferns,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:0.85}));
  undergrowth.receiveShadow = true; scene.add(undergrowth);

  const channel = [], uv = [], tri = [];
  const waterLevel = z => groundHeight(creekCenter(z), z) + 0.50;
  for (let i=0; i<=208; i++) {
    const z = -28 + i*0.25, center = creekCenter(z), level = waterLevel(z);
    const halfWidth = 1.48 + 0.11*Math.sin(z*2);
    channel.push(center-halfWidth,level,z,center+halfWidth,level,z);
    uv.push(0,z*.55,1,z*.55);
    if(i) {const k = i*2; tri.push(k-2,k,k+1,k-2,k+1,k-1);}
  }
  const sheet = new T.BufferGeometry();
  sheet.setAttribute('position',new T.Float32BufferAttribute(channel,3));
  sheet.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); sheet.setIndex(tri); sheet.computeVertexNormals();
  const wet = new T.MeshPhysicalMaterial({color:0x728675,transparent:true,opacity:0.67,roughness:0.21,clearcoat:0.56,normalMap:textures.normal,normalScale:new T.Vector2(.018,.032),side:T.DoubleSide});
  // The continuous watershed mesh supplies this section of water.

  const d = new T.Object3D(), rocks = new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({map:textures.rock,roughness:0.92}),940);
  for (let i=0;i<rocks.count;i++) {
    const z = -27+random()*50, edge = random()<0.69;
    const delta = edge ? (random()<0.5?-1:1)*(0.98+random()*1.26) : (random()-.5)*1.9;
    const x=creekCenter(z)+delta, radius=(edge?0.1:0.05)+(edge?0.66:0.33)*random()**1.9;
    d.position.set(x,groundHeight(x,z)+radius*.27,z);d.rotation.set(random()*.6,random()*6.28,random()*.35);d.scale.set(radius*(1.2+.8*random()),radius*(.5+.34*random()),radius);
    d.updateMatrix();rocks.setMatrixAt(i,d.matrix);
    rocks.setColorAt(i, new T.Color().setHSL(.16+.07*random(),.09+.21*random(),(edge?.52:.35)+.36*random()));
  }
  rocks.receiveShadow=rocks.castShadow=true;scene.add(rocks);

  // The footpath crosses the stream on a low bridge. The 0.82 m handrail
  // gives a familiar dimension underneath the vastly larger tree.
  const crossing = new T.Group();
  const bridgeZ=-4, cx=creekCenter(bridgeZ), deckY=Math.max(groundHeight(cx-2.8,bridgeZ),groundHeight(cx+2.8,bridgeZ))+.24;
  crossing.position.set(cx,deckY,bridgeZ);crossing.rotation.y=-.28;crossing.scale.set(1.40,1.13,1.29);
  const timberMap=textures.bark.clone();timberMap.repeat.set(.73,2.15);timberMap.needsUpdate=true;
  const timber=new T.MeshStandardMaterial({map:timberMap,color:0xbdb9a7,roughness:.92});
  function spar(a,b,r0,r1){
    const base=new T.Vector3(...a),end=new T.Vector3(...b),axis=end.clone().sub(base);
    const mesh=new T.Mesh(new T.CylinderGeometry(r1,r0,axis.length(),11),timber);
    mesh.position.copy(base).lerp(end,.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    mesh.castShadow=mesh.receiveShadow=true;crossing.add(mesh);
  }
  for(const z of [-.47,.49])spar([-2.96,-.13,z],[2.88,-.11,z+.025],.105,.086);
  const weathered=new T.MeshStandardMaterial({map:textures.riven,color:0xb9b3a4,roughness:.94});
  for(let i=0;i<23;i++){
    const length=1.16+random()*.09,board=new T.Mesh(new T.BoxGeometry(.239,.073+random()*.017,length),weathered);
    board.position.set(-2.82+i*.256,.018*Math.sin(i*.56),.032*(random()-.5));
    board.rotation.set((random()-.5)*.022,(random()-.5)*.025,0);
    board.castShadow=board.receiveShadow=true;crossing.add(board);
  }
  for(const x of [-2.71,-.1,2.7])spar([x,-.11,-.6],[x+.032,.85,-.63],.042,.034);
  spar([-2.83,.79,-.61],[2.83,.84,-.65],.047,.038);
  scene.add(crossing);
}
