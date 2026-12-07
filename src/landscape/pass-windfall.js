// Three small gusts cross the watershed. Timing is shared with the recorded leaf cues.
const passWindfall = (() => {
  const patches = [
    {time:1237.4, count:21, side:1, drift:5.3},
    {time:1243.6, count:16, side:-1, drift:3.7},
    {time:1249.1, count:23, side:1, drift:5.9}
  ];
  const random = rng(120484), group = new T.Group();
  const pos=[], colors=[], index=[];
  // A folded, serrated beech leaf, with a copper edge and a pale midrib.
  for(let j=0;j<=8;j++){
    const u=j/8, width=.046*Math.pow(Math.sin(Math.PI*u),.75)*(j%2?.86:1);
    const bend=.018*Math.sin(Math.PI*u)+.010*u*u;
    for(let k=-1;k<=1;k++){
      pos.push(k*width+.009*u*u,bend+(k===0?.009:0)+k*.008*u,(u-.5)*.175);
      colors.push(...(k===0?[1,.9,.71]:k<0?[.68,.52,.31]:[.93,.71,.38]));
    }
    if(j){const n=j*3;index.push(n-3,n,n+1,n-3,n+1,n-2,n-2,n+1,n+2,n-2,n+2,n-1);}
  }
  const mesh=new T.InstancedMesh(geometry(pos,colors,index),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),60);
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);forestRoute.add(group);
  const leaves=[], pose=new T.Object3D();
  const palette=[0xc88036,0xb85022,0xd8a35a,0x975c33,0xa98241,0xa6542e];
  for(const patch of patches){
    const center=65.05+5.85*patch.time;
    for(let i=0;i<patch.count;i++){
      const station=center+2.0+(random()-.5)*9.5;
      const k=leaves.length;
      leaves.push({patch,station,from:patch.side*(2.85+1.1*random()),lag:.90*random(),duration:1.5+1.45*random(),
        height:.24+1.16*random()**1.6,drift:patch.drift*(.61+.65*random()),phase:random()*TAU,scale:.73+.70*random()});
      mesh.setColorAt(k,new T.Color(palette[Math.floor(random()*palette.length)]));
    }
  }
  return t=>{
    group.visible=t>1232 && t<1255;
    if(!group.visible)return;
    const fade=zone(t,1232,1233,1254,1255);
    leaves.forEach((leaf,i)=>{
      const {patch,phase}=leaf;
      const age=clamp((t-patch.time-leaf.lag)/leaf.duration,0,1), arc=Math.sin(Math.PI*age);
      const progress=age*age*(3-2*age);
      const d=leaf.from-patch.side*leaf.drift*progress+.21*arc*Math.sin(5.1*age+phase);
      const s=leaf.station+.83*progress+.31*arc*Math.sin(phase+age*3.7);
      const x=roadX(s)+d;
      const y=Math.max(forestBase(x,s),roadY(s)-.13)+.050+leaf.height*arc*(.77+.23*Math.sin(5*age+phase));
      pose.position.set(x,y,-s);
      pose.rotation.set(.09*Math.sin(phase)+arc*(1.5*Math.sin(age*10+phase)),phase+2.6*progress,.12+arc*2.4*Math.sin(8*age+phase));
      pose.scale.setScalar(leaf.scale*fade);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
  };
})();
