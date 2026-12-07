/** A shallow-draft timber boat for the gorge. The bow points along local -Z.
 * The historical three roles are the bow poler, oarsman and stern steerer.
 * Hull proportions and rig are original scenic models.
 */
function makeHozuBoat(T) {
  const boat=new T.Group();boat.name='Timber boat on the Hozu';
  const mat=color=>new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide});
  const softwood=mat(0xb18757),inside=mat(0x886442),rim=mat(0x594534),soot=mat(0x37332e);
  const ink=mat(0x344354),skin=mat(0xad8360),straw=mat(0xb09b71),bamboo=mat(0x978357);
  const v=(x,y,z)=>new T.Vector3(x,y,z),Y=v(0,1,0),box=new T.BoxGeometry(1,1,1),stick=new T.CylinderGeometry(1,1,1,7);
  function mesh(geom,material,parent=boat){const m=new T.Mesh(geom,material);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
  function plank(x,y,z,w,h,l,material,parent=boat){const o=mesh(box,material,parent);o.position.set(x,y,z);o.scale.set(w,h,l);return o;}
  function rod(a,b,r,material,parent=boat){const axis=b.clone().sub(a);const o=mesh(stick,material,parent);o.position.copy(a).lerp(b,.5);o.scale.set(r,axis.length(),r);o.quaternion.setFromUnitVectors(Y,axis.normalize());return o;}
  function section(t,h,side){
    const z=(t-.50)*11.7,end=Math.abs(2*t-1);
    const fullness=Math.max(.012,1-Math.pow(end,3.5));
    const beam=1.05*Math.pow(fullness,.70)*(.88+.12*h);
    const sheer=.06+.34*Math.pow(end,3.5)+.18*Math.pow(Math.max(0,1-2*t),3.4);
    return v(side*beam, -.23+sheer+h*.59,z);
  }
  for(const side of [-1,1])for(let band=0;band<5;band++){
    const p=[],ix=[];
    for(let i=0;i<=36;i++)for(const h of [band/5,(band+1)/5]){
      p.push(...section(i/36,h,side).toArray());
      if(h!==band/5&&i>0){const n=p.length/3-1;ix.push(n-3,n-1,n,n-3,n,n-2);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();mesh(g,[soot,inside,softwood,inside,rim][band]);
  }
  for(let j=0;j<29;j++){
    const t=(j+.5)/29,q=section(t,.15,1);
    plank(0,q.y,q.z,2*q.x-.04,.06,.40,inside);
  }
  for(const side of [-1,1]){
    for(let i=0;i<20;i++)rod(section(i/20,1,side),section((i+1)/20,1,side),.047,rim);
    for(const t of [.17,.28,.40,.52,.64,.76,.85]){
      const lo=section(t,.19,side),hi=section(t,.93,side);lo.x*=.93;hi.x*=.95;
      rod(lo,hi,.037,softwood);
    }
  }
  for(const t of [.22,.38,.53,.68,.79]){
    const q=section(t,.74,1);plank(0,q.y,q.z,q.x*1.96,.07,.31,softwood);
  }
  const rigs=[];
  [[-.20,-4.18,0],[.27,-2.41,1],[.05,4.10,2]].forEach(([x,z,role])=>{
    const g=new T.Group();boat.add(g);g.position.set(x,.30,z);
    const seated=role===1,hip=seated?.33:.78,h=hip+.46;
    for(const side of [-1,1]){
      const knee=v(side*.12,hip*.53,seated?-.27:.03);
      rod(v(side*.105,hip,0),knee,.074,soot,g);
      rod(knee,v(side*.15,.015,seated?-.16:side*.06),.062,soot,g);
    }
    const coat=mesh(new T.CylinderGeometry(.16,.21,.50,9),ink,g);coat.position.set(0,hip+.20,0);
    const head=mesh(new T.SphereGeometry(.115,10,8),skin,g);head.scale.set(.88,1.15,.91);head.position.set(0,h+.115,-.022);
    const hat=mesh(new T.ConeGeometry(.24,.12,16),straw,g);hat.position.set(0,h+.25,0);
    const tool=new T.Group();g.add(tool);
    const sign=role===1?-1:1;
    tool.position.set(.17*sign,h-.18,-.15);
    const length=role===0?3.45:role===1?2.12:2.47;
    const tip=v(sign*(role===0?.65:1.45),role===0?-length:-.72,role===0?.57:length*.80);
    rod(v(-.23*sign,.28,-.28),tip,role===0?.029:.042,role===0?bamboo:softwood,tool);
    if(role!==0){const blade=plank(tip.x,tip.y,tip.z,.17,.045,.56,softwood,tool);blade.rotation.y=sign*.39;}
    for(const side of [-1,1]){
      const shoulder=v(side*.145,h-.08,0),elbow=v(side*.23,h-.27,-.09);
      const hand=tool.position.clone().add(v(side*.07,-side*.10,side*.10));
      rod(shoulder,elbow,.063,ink,g);rod(elbow,hand,.050,skin,g);
    }
    rigs.push(tool);
  });
  function pose(time){
    rigs[0].rotation.z=.12+.19*Math.sin(.91*time);
    rigs[1].rotation.y=.11+.48*Math.sin(1.29*time+.7);
    rigs[2].rotation.y=.20*Math.sin(.59*time+.3);
    boat.rotation.z=.017*Math.sin(1.36*time)+.009*Math.sin(2.43*time+.1);
    boat.rotation.x=.013*Math.sin(1.21*time);
  }
  return {boat,pose};
}
