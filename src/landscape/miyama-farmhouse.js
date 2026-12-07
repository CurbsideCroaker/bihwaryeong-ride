// A Kyoto Kitayama-type farmhouse, built in metres about its foundation.
// Pass the application's Three.js namespace, a repeat-wrapped reed map and
// tangent-space normal. One merged draw per material makes village groups practical.
function miyamaFarmhouse(T, reed, reedNormal, seed=2){
 const group=new T.Group(),batches=new Map(),made={};
 let state=(seed|0)>>>0;
 function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
 function material(name,color,extra={}){made[name]=new T.MeshStandardMaterial({color,roughness:.94,side:T.DoubleSide,...extra});}
 material('thatch',0xfff4dc,{map:reed,normalMap:reedNormal,normalScale:new T.Vector2(.62,.62)});
 material('grain',0x4b3b30);material('timber',0x352d27);material('wood',0x867461);
 material('wall',0xc7bc9e);material('shade',0x25282a);material('paper',0xb1a894);
 material('stone',0x716f62);material('cut',0x988d71);material('tiles',0x4a4e4f);
 function batch(name){if(!batches.has(name))batches.set(name,{p:[],u:[],c:[],ix:[]});return batches.get(name);}
 function quad(name,a,b,c,d,tone=1,uv=[[0,0],[1,0],[1,1],[0,1]]){
  const q=batch(name),i=q.p.length/3;
  for(const [j,v] of [a,b,c,d].entries()){q.p.push(...v);q.u.push(...uv[j]);q.c.push(tone,tone,tone);}
  q.ix.push(i,i+1,i+2,i,i+2,i+3);
 }
 function cuboid(n,x,y,z,w,h,l,t=1){
  const v=[];for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1])v.push([x+i*w/2,y+j*h/2,z+k*l/2]);
  for(const ids of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])quad(n,...ids.map(i=>v[i]),t);
 }
 function pole(n,a,b,ra,rb=ra,sides=6,t=.91){
  const aa=new T.Vector3(...a),bb=new T.Vector3(...b),axis=bb.clone().sub(aa).normalize();
  const i=new T.Vector3(axis.z,0,-axis.x);if(i.lengthSq()<.001)i.set(1,0,0);i.normalize();const j=axis.clone().cross(i);
  function ring(end,r,k){return end.clone().addScaledVector(i,r*Math.cos(k*2*Math.PI/sides)).addScaledVector(j,r*Math.sin(k*2*Math.PI/sides)).toArray();}
  for(let k=0;k<sides;k++)quad(n,ring(aa,ra,k),ring(aa,ra,k+1),ring(bb,rb,k+1),ring(bb,rb,k),t);
 }
 const width=5.86+.46*rnd(),depth=4.11+.30*rnd(),top=width-1.95,base=2.56+.12*rnd(),rise=4.14+.57*rnd(),knee=.66;
 const run=v=>width-(width-top)*Math.min(1,v/knee);
 const roof=(u,v,side)=>[u*run(v),base+rise*(v-.083*Math.sin(Math.PI*v))+.18*Math.pow(Math.abs(u),6)*(1-v)**2,side*depth*(1-v)];
 const hip=(u,v,side)=>[side*run(v),base+rise*(v-.083*Math.sin(Math.PI*v))+.18*Math.pow(Math.abs(u),6)*(1-v)**2,u*depth*(1-v)];
 function panel(point,side,band,upper=false){
  const vs=[0,.13,.31,.51,knee,...(upper?[.82,.94,1]:[])];
  for(let i=0;i<24;i++)for(let j=0;j+1<vs.length;j++){
   const u=i/12-1,v=(i+1)/12-1,lo=vs[j],hi=vs[j+1];
   const coord=(a,q)=>[(a*.5+.5)*band,1-q*1.48];
   quad('thatch',point(u,lo,side),point(v,lo,side),point(v,hi,side),point(u,hi,side),.978+.036*rnd(),[coord(u,lo),coord(v,lo),coord(v,hi),coord(u,hi)]);
  }
 }
 for(const side of [-1,1]){
  panel(roof,side,3.5,true);panel(hip,side,2.4,false);
  for(const face of [roof,hip]){
   
   for(let i=0;i<64;i++){
    const p=face(i/32-1,0,side),q=face((i+1)/32-1,0,side);
    const back=v=>[v[0]*(1-.17/width),v[1]-.25,v[2]*(1-.21/depth)];
    quad('cut',p,q,back(q),back(p),.77+.18*rnd());
    for(let k=0;k<8;k++){
     const f=(k+rnd())/8,x=p[0]*(1-f)+q[0]*f,z=p[2]*(1-f)+q[2]*f,y=p[1]-.02;
     const h=.07+.14*rnd(),r=.012+.012*rnd();
     quad('cut',[x-r,y,z],[x+r,y,z+.008],[x+r*.46,y-h,z+.019],[x-r*.46,y-h-.012,z+.015],.71+.26*rnd());
    }
   }
  }
  const x=side*top,h=Math.abs(roof(1,knee,side)[2]),y=roof(1,knee,side)[1];
  const peak=base+rise;quad('shade',[x,-.04+y,-h],[x,-.04+y,h],[x,peak,0],[x,peak,0]);
  for(let i=-7;i<=7;i++){
   const z=h*i/8,head=peak-(peak-y)*Math.abs(z)/h-.08;
   if(head>y+.09)cuboid('grain',x+.025*side,(y+head)/2,z,.11,head-y,.12,.76+.25*rnd());
  }
  for(const z of [-h,h])pole('wood',[x+.08*side,y,z],[x+.08*side,peak,0],.076);
  pole('wood',[x+.12*side,y,-h],[x+.12*side,y,h],.10);
 }
 pole('grain',[-top-.18,base+rise+.025,0],[top+.18,base+rise+.025,0],.205,.205,12);
 for(let i=-2;i<=2;i++){
  const x=i*top*.43;
  for(const sign of [-1,1])pole('wood',[x,base+rise-.32,sign*.35],[x+.07,base+rise+.49,-sign*.37],.078,.061,7,.89);
 }
 const halfX=width-.79,halfZ=depth-.82;
 cuboid('stone',0,-.045,0,halfX*2+.19,.48,halfZ*2+.16);
 cuboid('wall',0,1.36,0,halfX*2,2.37,halfZ*2);
 for(const sign of [-1,1]){
  for(let i=0;i<7;i++){
   const x=-halfX+2*halfX*i/6,z=sign*halfZ;
   cuboid('timber',x,1.41,z+sign*.024,.136,2.40,.13);
   if(i===6)continue;
   const span=2*halfX/6,cx=x+span/2,cz=z+sign*.056;
   if((i+seed)%5===0){
    cuboid('grain',cx,1.24,cz,span-.16,2.0,.065);
    for(let k=0;k<6;k++)cuboid('wood',x+.18+k*(span-.33)/5,1.24,cz+sign*.045,.038,1.94,.035,.69+.22*rnd());
   }else{
    cuboid('shade',cx,1.32,cz,span-.15,1.33,.06);
    cuboid('paper',cx,1.35,cz+sign*.035,span-.25,1.16,.028,.73+.22*rnd());
    for(let k=1;k<6;k++)cuboid('wood',x+.10+(span-.20)*k/6,1.33,cz+sign*.073,.028,1.22,.027);
    for(let k=0;k<3;k++)cuboid('grain',cx,.81+.51*k,cz+sign*.071,span-.18,.043,.05);
   }
  }
  cuboid('timber',0,.42,sign*(halfZ+.055),halfX*2+.11,.17,.15);
  cuboid('timber',0,2.23,sign*(halfZ+.055),halfX*2+.11,.18,.16);
  for(let j=0;j<24;j++){const x=-halfX+(j+.5)*2*halfX/24;
   cuboid('stone',x,.13,sign*(halfZ+.08),(.81+.30*rnd())*2*halfX/24,.18+.14*rnd(),.13+.095*rnd(),.62+.40*rnd());
  }
  cuboid('timber',sign*halfX,1.39,0,.15,2.45,.15);
  for(let j=0;j<13;j++)cuboid('grain',sign*(halfX+.027),.85,-halfZ+(j+.5)*halfZ*2/13,.12,.86,2*halfZ/13-.024,.68+.29*rnd());
 }

 // Timber end frame, small storage hatch and recessed transom.
 for(const sign of [-1,1]){
  const x=sign*(halfX+.078);
  for(const ratio of [-.86,-.43,.43,.86])cuboid('timber',x,1.42,halfZ*ratio,.11,2.33,.098);
  cuboid('wood',x,1.71,0,.12,.094,halfZ*2);
  const z=halfZ*.36;
  cuboid('timber',x+sign*.026,1.40,z,.09,1.60,1.21);
  cuboid('shade',x+sign*.088,1.44,z,.045,1.40,1.05);
  for(let k=0;k<7;k++)cuboid('wood',x+sign*.119,1.43,z-.45+.15*k,.048,1.35,.052,.80+.13*rnd());
  for(let k=0;k<3;k++)cuboid('wood',x+sign*.123,1.01+k*.42,z,.047,.042,1.06);
 }
 // The reverse eave is a working side: split firewood, retaining posts, and a
 // low ladder make different elevations readable when the rider passes.
 const rackZ=-halfZ-.18,rackX=.43*halfX;
 for(let k=0;k<29;k++){
  const row=Math.floor(k/8),col=k%8,x=rackX+(col-3.6)*.18+.032*(rnd()-.5);
  const y=.36+row*.14+.025*rnd(),z=rackZ-.16*rnd();
  pole('grain',[x,y,z-.15],[x+.03,y,z+.33],.073+.025*rnd(),.079,6,.86+.18*rnd());
  cuboid('cut',x,y,z-.156,.098,.086,.012,.65+.25*rnd());
 }
 for(let side of [-1,1])pole('wood',[rackX+side*.80,.13,rackZ-.15],[rackX+side*.80,1.13,rackZ-.18],.048);
 const ladX=-halfX*.53;
 for(const dx of [-.24,.24])pole('wood',[ladX+dx,.21,-halfZ-.59],[ladX+dx,2.12,-halfZ-.10],.043,.033);
 for(let j=0;j<6;j++)pole('grain',[ladX-.24,.40+j*.29,-halfZ-.54+.073*j],[ladX+.24,.40+j*.29,-halfZ-.54+.073*j],.032);
 // Shallow tile-roofed porch with a stepped stone shoe under each post.
 const px=-(halfX*.28),w=halfX*.99,z0=halfZ,z1=halfZ+1.43;
 quad('tiles',[px-w/2-.2,2.34,z0],[px+w/2+.2,2.34,z0],[px+w/2+.2,1.98,z1+.14],[px-w/2-.2,1.98,z1+.14]);
 for(let i=0;i<16;i++){const x=px-w/2-.13+(w+.26)*i/15;pole('tiles',[x,2.37,z0],[x,2.00,z1+.14],.051,.058,6,.80+.16*rnd());}
 for(const sign of [-1,1]){
  const x=px+sign*(w/2-.11);
  cuboid('stone',x,.12,z1,.31,.24,.30);cuboid('wood',x,1.08,z1,.13,1.83,.13);
 }
 cuboid('wood',px,.24,(z0+z1)/2,w,.14,z1-z0+.16,.85);
 for(const [name,q] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));g.setIndex(q.ix);g.computeVertexNormals();g.computeBoundingSphere();
  weatherKitaMaterial(made[name],name,seed); made[name].vertexColors=true;const m=new T.Mesh(g,made[name]);group.add(m);
 }
 return group;
}
