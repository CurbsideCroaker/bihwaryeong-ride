// Low branch fans at the stone banks. Each spray has lobed blades with a
// short petiole and a folded surface, so light catches its two sides.
function plantCourtMaples(bank){
 const random=rng(139001),limbs=group(bank),leaves=Array.from({length:4},()=>[]),axes=[];
 const bark=new T.MeshStandardMaterial({map:tex['cedar-diffuse'],normalMap:tex['cedar-nor_gl'],normalScale:new T.Vector2(.46,.46),color:0x817669,roughness:.92});
 const branch=(a,b,ra,rb)=>rod(limbs,bark,a.toArray(),b.toArray(),ra,rb);
 function bladeFan(k){
  const p=[],v=[],el=[];
  function vertex(x,y,z,c){p.push(x,y,z);v.push(c*.71,c,c*(.42+.06*k));return p.length/3-1;}
  for(let leaf=0;leaf<19;leaf++){
   const angle=leaf*2.40+.44*random(),rad=.16+.69*random(),size=.09+.093*random();
   const x=rad*Math.cos(angle),z=rad*Math.sin(angle)*.81,y=.19*Math.sin(leaf*1.8)+.12*rad;
   const center=vertex(x,y,z,.8),dirs=[-1.62,-1.10,-.52,0,.52,1.10,1.62],radii=[.53,.76,.92,1,.92,.76,.53],outline=[];
   for(let j=0;j<dirs.length;j++){
    for(const [a,f,shine] of [[dirs[j]-.21,.35,.70],[dirs[j]-.08,radii[j]*.59,.90],[dirs[j],radii[j],1.05],[dirs[j]+.10,radii[j]*.55,.88]]){
     const d=size*f,turn=angle+a;outline.push(vertex(x+Math.cos(turn)*d,y-.15*d+.35*d*Math.sin(a+.6),z+Math.sin(turn)*d,shine));
    }}
   for(let j=0;j<outline.length;j++)el.push(center,outline[j],outline[(j+1)%outline.length]);
  }
  return geometry(p,v,el);
 }
 const sprays=Array.from({length:4},(_,i)=>bladeFan(i));
 for(const [s,d,k,scale,dir] of [[9459,-11.2,0,1.03,1],[9480,-13.2,1,1.12,1],[9497,-15.3,2,1.18,1],[9518,-16.4,3,1.02,1],[9534,12.8,2,1.13,-1],[9549,-25.7,1,1.30,1],[9556,12.8,0,1.10,-1]]){
  const x=roadX(s)+d,y=passGround(x,s),base=V(x,y-.14,-s),fork=base.clone().add(V(.85*dir*scale,5.0*scale,-.56*scale));
  const kick=base.clone().add(V(.19*dir,2.15*scale,.27));branch(base,kick,.48*scale,.35*scale);branch(kick,fork,.355*scale,.24*scale);
  for(let rt=0;rt<9;rt++){
   const ang=rt*.73+.41*random(),dx=1.5*Math.cos(ang),ds=1.6*Math.sin(ang),foot=V(x+dx,passGround(x+dx,s+ds)+.04,-s-ds);branch(base.clone().add(V(0,.52,0)),foot,.21,.042);
  }
  for(let j=0;j<9;j++){
   const a=j*2.4+.69*k,reach=4.35+2.65*random(),mid=fork.clone().add(V((dir*1.55+Math.cos(a)*reach*.53)*scale,(1.2+1.7*random())*scale,Math.sin(a)*reach*.52*scale));
   const tip=mid.clone().add(V((dir*.84+Math.cos(a+.14)*reach*.57)*scale,(1.+1.32*random())*scale,Math.sin(a+.21)*reach*.53*scale));
   branch(fork,mid,(.105+.08*random())*scale,.088*scale);branch(mid,tip,.090*scale,.043*scale);
   for(let j2=0;j2<5;j2++){
    const u=(j2+.5)/5,tw=mid.clone().lerp(tip,u),b=a+(j2%2?1:-1)*(.70+.49*random()),arm=1.20+2.05*random();
    const end=tw.clone().add(V(Math.cos(b)*arm*scale,(.67+.66*random())*scale,Math.sin(b)*arm*scale));branch(tw,end,.038*scale,.012*scale);
    for(let cluster=0;cluster<10;cluster++){
     const t=.37+random()*.87,at=tw.clone().lerp(end,t),rho=.72*Math.sqrt(random()),ang=random()*TAU;
     at.x+=Math.cos(ang)*rho;at.z+=Math.sin(ang)*rho;at.y+=(random()-.45)*.57;
     const v=.80+.56*random();leaves[(k+j2+cluster)%4].push([at.x,at.y,-at.z,v,v,v,ang,.80+.40*random(),.83+.26*random(),.62+.23*random()]);
    }
   }
  }
 }
 batch(limbs);
 for(let k=0;k<4;k++){
  const leaf=new T.MeshLambertMaterial({color:[0x9dbb49,0xa9bd52,0x809b3a,0xb6ad49][k],side:T.DoubleSide,vertexColors:true,emissive:[0x1e2e09,0x243007,0x152509,0x27280a][k],emissiveIntensity:.36});
  passInstances(sprays[k],leaf,leaves[k]);
 }
}
function placeVergeSaints(){
 // Three irregular groups advance to the old lane. The main face turns into
 // the bend; the distant rows remain the physical scale reference in the shot.
 const saints=[[9480.4,-4.92,2,1.29,1.12],[9481.6,-5.27,4,1.43,1.31],[9494.2,-4.93,1,1.42,.99],[9495.35,-4.68,3,1.54,1.22],[9496.7,-5.07,0,1.35,1.45],[9503.5,-4.66,5,1.52,.98],[9504.7,-5.02,0,1.38,1.19],[9506.0,-4.42,4,1.63,1.08],[9507.1,-5.12,2,1.34,1.32],[9514.4,-4.7,3,1.36,1.17],[9521.4,4.6,0,1.34,-1.14]];
 for(const [s,d,k,size,angle] of saints){
  const x=roadX(s)+d,y=passGround(x,s),stone=passStoneForms[k][0].clone();stone.scale.setScalar(size);stone.rotation.y=angle;stone.position.set(x,y+.13,-s);stone.castShadow=stone.receiveShadow=true;passLand.add(stone);
  const slab=box(passLand,tanGranite,x,y+.005,-s,.46*size,.25,.47*size);slab.rotation.y=angle-.08;slab.receiveShadow=true;
 }
}
