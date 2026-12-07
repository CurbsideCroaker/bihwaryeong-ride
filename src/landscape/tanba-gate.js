// Japanese roof carpentry for this pass. The opening, raised tie beams and
// lantern spacing are composed for a view across the saddle.
const tanWood=new T.MeshStandardMaterial({map:tex['riven-diffuse'],color:0xb49b85,roughness:.86});
const tanCedar=new T.MeshStandardMaterial({map:tex['cedar-diffuse'],normalMap:tex['cedar-nor_gl'],normalScale:new T.Vector2(.28,.28),color:0xd1b296,roughness:.88});
const tanEnd=new T.MeshStandardMaterial({map:tex.timber,color:0xbd9d80,roughness:.88});
const tanTile=new T.MeshStandardMaterial({color:0x555a5c,roughness:.61,metalness:.095});
const tanLip=new T.MeshStandardMaterial({color:0x646b6d,roughness:.69,metalness:.06});
const tanIron=new T.MeshStandardMaterial({color:0x474947,roughness:.78});
const tanGranite=new T.MeshStandardMaterial({map:tex.iwami_granite,normalMap:tex.iwami_granite_n,normalScale:new T.Vector2(.45,.45),color:0xa3a399,roughness:.9});
const tanClay=new T.MeshStandardMaterial({map:tex['riven-diffuse'],color:0xc5b5a4,roughness:.94});
const gateYaw=basinGateYaw;
const basinGate=group(basinRoute,basinGateX,gateCourt,-basinGateS,gateYaw);
{
 const g=basinGate;
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const x=side*2.53,z=end*1.63;
   part(g,cylG,tanGranite,x,.18,z,.53,.38,.53);
   rod(g,tanCedar,[x,.29,z],[x*.985,5.22,z*.985],.38,.31);
   for(const h of [.52,.71,3.67])part(g,cylG,tanIron,x,h,z,.385,.071,.385);
   // Projecting bracket arms overlap both axes, with blocks and pegs visible in side light.
   for(let i=0;i<3;i++){
    const y=4.38+i*.29;
    box(g,tanEnd,x+side*i*.11,y,z+end*i*.12,.60+i*.28,.21,.63+i*.27);
    box(g,tanWood,x+side*.14,y+.125,z+end*(.43+.16*i),.31,.205,.57+i*.14);
    box(g,tanWood,x+side*(.44+.14*i),y+.14,z,.58+i*.13,.20,.29);
   }
  }
  box(g,tanWood,side*2.53,3.91,0,.38,.32,4.95);box(g,tanEnd,side*2.53,4.95,0,.48,.30,5.45);
 }
 for(const end of [-1,1]){
  box(g,tanCedar,0,3.85,end*1.63,6.42,.49,.43);
  box(g,tanWood,0,4.38,end*1.63,6.78,.44,.48);
  box(g,tanEnd,0,4.80,end*1.67,7.27,.26,.57);
  for(let j=-6;j<=6;j++){const x=.36*j;
   box(g,j%3?tanWood:tanEnd,x,4.13,end*1.64,.13,.22,.32);}
 }
 for(const side of [-1,1]){
  const x=side*5.52;
  box(g,tanGranite,x,.21,0,4.95,.42,1.18);
  box(g,tanClay,x,1.37,0,4.85,2.0,.50);
  for(let j=0;j<17;j++)box(g,tanWood,side*(3.14+j*.28),1.10,.275,.245,1.41,.14);
  for(const z of [-.36,.36])box(g,tanCedar,x,2.27,z,5.06,.20,.19);
  for(let j=0;j<4;j++)box(g,tanCedar,side*(3.13+j*1.56),1.43,.33,.225,2.52,.24);
  for(const end of [-1,1]){const she=box(g,tanTile,x,2.65,end*.49,5.16,.23,1.10);she.rotation.x=end*.24;}
 }
 function roofPoint(face,u,v){
  const w=5.92,d=3.63,ridge=2.65;
  let x,z;if(face<2){x=u*mix(ridge,w,v);z=(face===0?1:-1)*v*d;}else{x=(face===2?1:-1)*mix(ridge,w,v);z=u*v*d;}
  const y=5.24+2.98*(1-v)**1.50+.57*v*v*(.14+.86*Math.abs(u)**4);
  return [x,y,z];
 }
 for(let f=0;f<4;f++){
  const count=f<2?52:31,rows=13,p=[],uv=[],ix=[];
  for(let j=0;j<=rows;j++)for(let k=0;k<=count;k++){
   const u=k/count*2-1,v=j/rows;const vtx=roofPoint(f,u,v),n=p.length/3;p.push(...vtx);uv.push(k*.43,v*5);
   if(k&&j){let w=count+1;ix.push(n-w-1,n-w,n,n-w-1,n,n-1);}
  }
  const roofSkin=tanTile.clone();roofSkin.side=T.DoubleSide;g.add(new T.Mesh(geometry(p,null,ix,uv),roofSkin));
  for(let k=0;k<=count;k++){
   const u=2*k/count-1;let prev=roofPoint(f,u,0);prev[1]+=.045;
   for(let z=1;z<=6;z++){const at=roofPoint(f,u,z/6);at[1]+=.052;rod(g,k%8?tanTile:tanLip,prev,at,.050+.019*z/6);prev=at;}
   const at=roofPoint(f,u,1),under=roofPoint(f,u,.68);at[1]-=.163;under[1]-=.208;
   rod(g,tanEnd,under,at,.064);
   if(k<count){const b=roofPoint(f,2*(k+1)/count-1,1);b[1]-=.159;rod(g,tanWood,at,b,.092);}
  }
 }
 for(let j=0;j<5;j++)box(g,j%2?tanLip:tanTile,0,8.29+j*.089,0,5.63+.045*j,.113,.59-j*.047);
 for(const sign of [-1,1]){let a=[sign*2.70,8.53,0];for(let j=1;j<=5;j++){const b=[sign*(2.70+j*.096),8.53+.022*j*j,0];rod(g,tanTile,a,b,.123-j*.011);a=b;}}
 for(let i=-11;i<=11;i++)for(let j=0;j<4;j++){
  const x=i*.40,z=(j-1.5)*.88;
  if(Math.abs(x)<2.15||Math.abs(x)>3.10)box(g,tanGranite,x,-.019-.025*Math.cos(i+j),z,.395,.12,.877);
 }
 batch(g);
 const a=new T.Vector3();
 for(const side of [-1,1]){
  a.set(side*3.49,0,5.65).applyAxisAngle(V(0,1,0),gateYaw);
  const x=basinGateX+a.x,s=basinGateS-a.z,stand=group(basinRoute,x,basinGround(x,s),-s,gateYaw);
  stoneLamp(stand,0,0,0,1.18);batch(stand);
 }
}
// A dry-stone terrace under the gate carries its timbers above the descending trees.
{
 const r=rng(97363),parts=[[],[],[]];
 for(const side of [-1,1])for(let i=0;i<29;i++){
  const ux=-11.1+i*.78,uz=side*6.25,w=V(ux,0,uz).applyAxisAngle(V(0,1,0),gateYaw),x=basinGateX+w.x,s=basinGateS-w.z;
  if(Math.abs(x-roadX(s))<4.8)continue;
  for(let k=0;k<3;k++){const z=.59+.35*r(),h=.26+.11*r(),id=(i+k)%3,rec=scanLibrary.rock_moss_set_01[id];
   parts[id].push([x,gateCourt-.17-k*.31-.25,s,z/rec.size[0],h/rec.size[1],.60/rec.size[2],gateYaw+.21*(r()-.5)]);}
 }
 parts.forEach((rows,k)=>{const rec=scanLibrary.rock_moss_set_01[k];const m=lakeInst(rec.geo,rec.surface,rows);if(m){basinRoute.add(m);m.castShadow=m.receiveShadow=true;}});
}

 // The roofs are downslope from the motorcycle. Their eaves stay level on timber piers.
 for(const [x,s,w,d,yaw,store] of [[-26,8472,9.7,5.7,.47,false],[-39,8501,6.8,4.15,-.27,true]]){
  const g=group(basinRoute,x,basinGround(x,s)+.65,-s,yaw);
  const wall=store?tanClay:tanWood,hi=store?3.6:4.1;
  for(const a of [-1,0,1])for(const b of [-1,1]){
   box(g,tanGranite,a*(w-1.4),-.85,b*(d-1.3),1.10,2.6,1.12);
   box(g,tanWood,a*(w-1.4),hi*.40,b*(d-1.25),.35,hi+1.2,.36);
  }
  box(g,tanWood,0,.24,0,w*2-1.2,.42,d*2-.72);
  box(g,wall,0,hi*.53,0,w*2-2.7,hi-.55,d*2-2.5);
  for(const b of [-1,1]){
   box(g,tanCedar,0,1.0,b*(d-1.17),w*2-2.10,.16,.19);
   box(g,tanEnd,0,hi-.38,b*(d-1.08),w*2-1.0,.30,.40);
   for(let j=0;j<19;j++){const a=(j/18-.5)*(2*w-2.8);
    box(g,tanCedar,a,hi*.52,b*(d-1.19),j%3===0?.17:.067,hi-.54,.16);
   }
  }
  batch(g);const roof=roofTemplate(w,d,store?2.2:3.35,false).clone(true);roof.position.y=hi;g.add(roof);
 }
 {
  const r=rng(66538),stones=[[],[],[]];
  // Stepped roadside stonework in two interrupted runs, fading into the tree roots.
  for(const [lo,hi,side] of [[8313,8341,1],[8355,8385,1],[8446,8461,-1],[8499,8525,1]]){
   for(let s=lo;s<hi;s+=.68+.31*r()){
    const x=roadX(s)+side*(4.95+.22*r()),h=basinGround(x,s),yaw=axis(s);
    for(let j=0;j<2;j++){const k=Math.floor(3*r()),a=scanLibrary.rock_moss_set_01[k];
     stones[k].push([x+side*j*.10,h-.14+j*.32,s+.20*j,(.64+r()*.19)/a.size[0],(.40+.12*r())/a.size[1],.97/a.size[2],yaw+.14*r()]);}
   }
  }
  stones.forEach((arr,i)=>{const a=scanLibrary.rock_moss_set_01[i],obj=lakeInst(a.geo,a.surface,arr);if(obj){obj.receiveShadow=true;basinRoute.add(obj);}});
 }

{
 const apron=group(basinRoute),r=rng(739522);
 // Separate cut slabs lead down to the verandah. Contact stones follow actual terrain height.
 const corners=[[roadX(8456)-3.4,8456],[-21.6,8461],[-23.,8466],[-28.5,8483],[-35.2,8494],[-39.,8496]];
 for(let j=1;j<corners.length;j++){
  const [x0,s0]=corners[j-1],[x1,s1]=corners[j],span=Math.hypot(x1-x0,s1-s0),n=Math.ceil(span/.62),yaw=-Math.atan2(x1-x0,s1-s0);
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(x0,x1,t),s=mix(s0,s1,t),y=basinGround(x,s);
   const o=box(apron,tanGranite,x,y+.014,-s,1.56+.14*r(),.24,span/n*.96);o.rotation.y=yaw;
   if(i%5===0){const m=box(apron,tanGranite,x+1.45*Math.cos(yaw),y+.11,-s-1.45*Math.sin(yaw),.36,.44,.49);m.rotation.y=yaw;}
  }
 }
 for(const [cx,cs,h,wx,wz] of basinTerraces){
  for(let i=0;i<2*wz;i++){const s=cs-wz+i+.4;
   for(let j=0;j<4;j++){const m=box(apron,tanGranite,cx-wx+.09*j,h-.39*j-.25,-s-.13*(j%2),.76,.40,.97);m.rotation.z=.024*(r()-.5);}
  }
 }
 batch(apron);
}
