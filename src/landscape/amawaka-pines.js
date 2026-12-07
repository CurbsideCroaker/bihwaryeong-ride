// Red pines on the lip of the held-up bank. Paired needles are modelled in
// local space, so the low side branches read both in silhouette and from below.
function lakeBankPine(seed){
 const r=rng(seed),p=[],n=[],uv=[],idx=[],blades=[],cols=[];
 const bark=tex['riven-diffuse'];
 function limb(curve,base,tip,steps){
  const start=p.length/3,L=curve.getLength(),sides=base>.12?11:7,twist=r()*3;
  for(let i=0;i<=steps;i++){const f=i/steps,center=curve.getPoint(f),a=curve.getTangent(f).normalize();
   const u=V(0,0,1).cross(a);if(u.lengthSq()<.008)u.set(1,0,0);u.normalize();const v=a.clone().cross(u);
   for(let j=0;j<=sides;j++){const phi=TAU*j/sides,N=u.clone().multiplyScalar(Math.cos(phi)).addScaledVector(v,Math.sin(phi));const radius=(tip+(base-tip)*(1-f)**1.34)*(1+.11*Math.sin(5*phi+twist+f));
    p.push(...center.clone().addScaledVector(N,radius).toArray());n.push(...N.toArray());uv.push(j/sides*TAU*base*.96,f*L*.57);
    if(i&&j){const k=start+i*(sides+1)+j;idx.push(k-sides-2,k,k-1,k-sides-2,k-sides-1,k);}
   }
  }
 }
 function spray(stem,end){
  const stemAxis=end.clone().sub(stem),flat=V(stemAxis.z,0,-stemAxis.x).normalize();
  for(let j=0;j<21;j++){const f=(j+.4*r())/21,c=stem.clone().addScaledVector(stemAxis,f),L=.10+.17*r(),w=.005+.008*r(),angle=TAU*r();
   const dir=V(Math.cos(angle)*.72,.30+.77*r(),Math.sin(angle)*.72).addScaledVector(stemAxis,.9).normalize();
   for(const side of [-1,1]){
    const tip=c.clone().addScaledVector(dir,L).addScaledVector(flat,side*L*.24),wide=flat.clone().multiplyScalar(w);
    blades.push(...c.clone().sub(wide).toArray(),...c.clone().add(wide).toArray(),...tip.toArray());
    const shade=.69+.39*r();for(const b of [.74,.81,1.16])cols.push(.152*shade*b,.247*shade*b,.134*shade*b);
   }
  }
 }
 const spine=new T.CatmullRomCurve3([V(0,-.25,0),V(.14,.85,.10),V(-.22,2.15,.16),V(-.75,3.67,-.10),V(-1.30,4.40,-.31),V(-1.70,5.93,-.29),V(-1.34,7.45,-.40)]);
 limb(spine,.48,.061,27);
 for(let j=0;j<37;j++){const f=.21+.77*(j+.5*r())/37,c=spine.getPoint(f),a=2.399*j+.72*r(),L=(2.0+1.42*r())*(1-.60*f),u=V(Math.cos(a),0,Math.sin(a));
  const elbow=c.clone().addScaledVector(u,.51*L);elbow.y-=.16+.28*r();
  const tip=c.clone().addScaledVector(u,L);tip.y+=.11+.37*r();
  const branch=new T.CatmullRomCurve3([c,elbow,tip]);limb(branch,.09+.089*(1-f),.018,8);
  if(j<7&&r()<.6)continue;
  for(let z=0;z<7;z++){const aa=a+(z-3)*.25+.27*r(),lo=branch.getPoint(.34+.65*r()),length=.69+.70*r(),E=lo.clone().add(V(length*Math.cos(aa),.36+.57*r(),length*Math.sin(aa)));
   limb(new T.CatmullRomCurve3([lo,lo.clone().lerp(E,.48).add(V(0,-.10,0)),E]),.037,.008,4);
   for(let k=0;k<7;k++){const b=aa+(k-3)*.34+(.33*r()),c0=lo.clone().lerp(E,.19+.80*r()),q=.26+.34*r(),end=c0.clone().add(V(q*Math.cos(b),.08+.22*r(),q*Math.sin(b)));
    spray(c0,end);
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const tree=new T.Group(),trunk=new T.Mesh(g,new T.MeshStandardMaterial({map:bark,color:0xd6be9e,roughness:.93}));trunk.castShadow=trunk.receiveShadow=true;tree.add(trunk);
 const fg=geometry(blades,cols);const needles=new T.Mesh(fg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x152014,emissiveIntensity:.34}));needles.castShadow=true;tree.add(needles);
 return tree;
}
{
 const forms=[lakeBankPine(6112),lakeBankPine(8661)];
 for(const [i,s,off,scale,yaw] of [[0,7758,-11.7,1.17,.4],[1,7791,18,1.06,1.5],[0,7868,-10.9,.94,.12],[1,7943,-12.2,.78,-.8],[0,8020,-10.1,.85,.62],[1,8070,18.,1.22,-.49],[0,8107,-13.8,1.02,-1.31]]){
  const t=forms[i].clone(true),x=roadX(s)+off;t.position.set(x,lakeGround(x,s),-s);t.scale.setScalar(scale);t.rotation.y=yaw;lakeRoute.add(t);
 }
}
{
 const craft=new T.Group(),s=8042,x=roadX(8043)-32.7;
 craft.position.set(x,lakeLevel+.06,-s);craft.rotation.y=-.51;lakeRoute.add(craft);
 const p=[],c=[],ix=[];const tones=[[.058,.043,.033],[.125,.081,.045],[.241,.145,.069],[.19,.138,.084]];
 for(const sign of [-1,1])for(let band=0;band<4;band++){
  const k0=p.length/3;
  for(let j=0;j<=24;j++)for(let h=0;h<2;h++){const t=j/24,v=(band+h)/4,ends=Math.abs(2*t-1),w=.78*(1-ends**3.25)*(.76+.24*v);
   p.push(w*sign,-.26+v*.56+.30*ends**3.1,4.85*(t-.5));c.push(...tones[band]);
   if(j&&h){const k=k0+j*2+1;ix.push(k-3,k-1,k,k-3,k,k-2);}
  }
 }
 const hull=new T.Mesh(geometry(p,c,ix),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.90}));craft.add(hull);
 const wood=new T.MeshStandardMaterial({color:0x8c7055,roughness:.93});for(let j=0;j<6;j++){const z=(j-2.5)*.65;box(craft,wood,0,.06,z,1.25*(1-Math.abs(z/2.42)**3),.08,.57);}
 for(const z of [-1.15,.18,1.17])box(craft,wood,0,.26,z,1.43*(1-Math.abs(z/2.42)**3),.07,.27);
 const paddle=part(craft,cylG,wood,-.30,.38,.13,.036,2.76,.036);paddle.rotation.x=1.43;paddle.rotation.z=-.16;
 const rope=new T.MeshStandardMaterial({color:0xa39070,roughness:1.});
 for(let i=0;i<5;i++){const ring=new T.Mesh(new T.TorusGeometry(.225+i*.007,.017,5,28),rope);ring.rotation.x=Math.PI*.50;ring.position.set(.19,.155+.025*i,-.64);craft.add(ring);}
 lakeFloaters.push(craft);
}

