/**
 * Pedestrian bridge for the Hozu reach. Local X crosses the river; Y is up.
 * Kyoto City's bridge inventory gives a 52 m span and a 2.4 m clear deck.
 * Truss spacing, sag, masonry and patina are interpreted from the site photos.
 */
function makeHozuFootbridge(T) {
  const root = new T.Group();
  root.name = 'Hozu suspension footbridge';
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const up = v(0,1,0);
  const board = new T.BoxGeometry(1,1,1);
  const tube = new T.CylinderGeometry(1,1,1,7);
  const palette = Object.fromEntries(Object.entries({
    timber:[0x977b59,0], weathered:[0x847561,0], dark:[0x76644e,0],
    frame:[0xa8aaa0,.48], shade:[0x7b817b,.52], cable:[0x626761,.64],
    plates:[0x434f4b,.54], stone:[0x696d64,0], mortar:[0x85887a,0]
  }).map(([key,[color,metalness]])=>[key,new T.MeshStandardMaterial({color,metalness,roughness:metalness?.66:.93})]));
  const batches = new Map();
  function piece(geom,skin,position,orientation,scale){
    const key=skin+(geom===board?'B':'T');
    if(!batches.has(key)) batches.set(key,{geom,mat:palette[skin],matrices:[]});
    batches.get(key).matrices.push(new T.Matrix4().compose(position,orientation,scale));
  }
  const neutral = new T.Quaternion();
  function block(skin,x,y,z,w,h,d){piece(board,skin,v(x,y,z),neutral,v(w,h,d));}
  function member(skin,a,b,r,flat=false){
    const line=b.clone().sub(a),length=line.length();
    const rot=new T.Quaternion().setFromUnitVectors(up,line.multiplyScalar(1/length));
    piece(flat?board:tube,skin,a.clone().lerp(b,.5),rot,v(r,length,r));
  }
  const deckY=x=>-.29*(1-(x/26)**2);
  const cableY=x=>2.08+4.34*(x/26)**2;
  const grain=i=>{const a=Math.sin(i*91.71+22.17)*17131.37;return a-Math.floor(a);};
  for(let i=0;i<254;i++){
    const x=-26+(i+.5)*52/254;
    block(['timber','weathered','dark'][Math.floor(grain(i)*3)],x,deckY(x),0,52/254-.008,.10,2.4);
  }
  for(const sign of [-1,1]){
    const z=sign*1.26;
    for(let i=0;i<28;i++){
      const x=-26+i*52/28,next=x+52/28;
      for(const h of [-.22,.28,1.12])member(h<0?'shade':'frame',v(x,deckY(x)+h,z),v(next,deckY(next)+h,z),h<0?.14:.060,true);
      member('shade',v(x,deckY(x)-.19,z),v(x,deckY(x)+1.13,z),.053,true);
      member('frame',v(x,deckY(x)+(i%2?1.05:.04),z),v(next,deckY(next)+(i%2?.04:1.05),z),.049,true);
      if(i%2===0)member('cable',v(x,deckY(x)-.12,z),v(x,cableY(x),z),.022);
      member('shade',v(x,deckY(x)-.25,-z),v(x,deckY(x)-.25,z),.097,true);
      for(const h of [.06,1.05])block('plates',x,deckY(x)+h,z+sign*.028,.145,.097,.027);
    }
    for(let i=0;i<64;i++){
      const x=-26+i*52/64,n=x+52/64;
      member('cable',v(x,cableY(x),z),v(n,cableY(n),z),.047);
    }
    for(const end of [-1,1]){
      const at=26*end;
      for(const dx of [-.25,.25])for(const dz of [-.17,.17])
        member('shade',v(at+dx,-.52,z+dz),v(at+dx,6.46,z+dz),.078,true);
      for(let j=0;j<11;j++){
        const y=j*.565;
        for(const dz of [-.17,.17])
          member('frame',v(at+(j%2?.25:-.25),y,z+dz),v(at+(j%2?-.25:.25),y+.565,z+dz),.05,true);
        for(const dx of [-.25,.25])
          member('frame',v(at+dx,y,z-(j%2?.17:-.17)),v(at+dx,y+.565,z+(j%2?.17:-.17)),.045,true);
      }
      member('cable',v(at,6.42,z),v(at+end*6.7,.08,z+sign*.85),.045);
      block('stone',at+end*6.7,-.2,z+sign*.85,.84,.6,.95);
    }
  }
  for(const end of [-1,1]){
    const x=26*end;
    block('frame',x,6.41,0,.47,.15,2.99);
    block('mortar',x+end*.65,-3.42,0,2.4,6.47,3.72);
    for(let j=0;j<12;j++)for(let k=0;k<6;k++){
      const dx=.02*grain(j*12+k),z=-1.48+k*.588+(j%2?-.08:.08);
      block('stone',x-end*(.56+dx),-.52-j*.52,z,.18,.504,.577);
    }
    block('stone',x,-.28,0,1.52,.4,3.55);
  }
  for(const {geom,mat,matrices} of batches.values()){
    const m=new T.InstancedMesh(geom,mat,matrices.length);
    matrices.forEach((a,i)=>m.setMatrixAt(i,a));m.castShadow=m.receiveShadow=true;root.add(m);
  }
  return root;
}
