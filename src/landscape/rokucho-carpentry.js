// Hipped temple roofs with an exposed eave, curved hip caps, tile rolls, ridge
// courses, and a boarded soffit. Built as part of each hall's static batch.
function passHippedRoof(g,eave,w,d,h,small){
 const W=w*.5,D=d*.5,R=small?.19*w:.27*w,tile=tanTile,soffit=tanWood;
 const point=(face,u,v)=>{
  const x=face<2?u*mix(R,W,v):(face===2?1:-1)*mix(R,W,v);
  const z=face<2?(face===0?1:-1)*v*D:u*v*D;
  const y=eave+h*(1.-v)**1.43+.32*v*v*Math.abs(u)**3.8;
  return [x,y,z];
 };
 for(let side=0;side<4;side++){
  const count=Math.ceil((side<2?w:d)/.285),p=[],ix=[],uv=[];
  for(let a=0;a<=7;a++)for(let i=0;i<=count;i++){
   const u=2*i/count-1,v=a/7,n=p.length/3;p.push(...point(side,u,v));uv.push(i*.71,a*.43);
   if(a&&i){const l=count+1;ix.push(n-l-1,n-l,n,n-l-1,n,n-1);}
  }
  const skin=tile.clone();skin.side=T.DoubleSide;g.add(new T.Mesh(geometry(p,null,ix,uv),skin));
  for(let i=0;i<=count;i++){const u=2*i/count-1;let prev=point(side,u,0);prev[1]+=.049;
   for(let a=1;a<=5;a++){const at=point(side,u,a/5);at[1]+=.049;rod(g,i%8?tile:tanLip,prev,at,.057);prev=at;}
   const lip=point(side,u,1),under=point(side,u,.66);lip[1]-=.167;under[1]-=.23;rod(g,tanEnd,under,lip,.058);
   if(i<count){const next=point(side,2*(i+1)/count-1,1);next[1]-=.16;rod(g,soffit,lip,next,.078);}
  }
 }
 for(let i=0;i<3;i++)box(g,i===1?tile:tanLip,0,eave+h+.085+.085*i,0,2*R+.46+i*.045,.095,.42-.055*i);
 // Carved gable screen, longitudinal purlins and the inner ceiling.
 box(g,soffit,0,eave-.085,0,w-1.20,.14,d-1.38);
 for(const end of [-1,1])for(let i=0;i<3;i++)
  box(g,i===1?tanEnd:tanWood,end*(W-.73),eave-.17-i*.115,0,.24+i*.11,.15,d-1.35-i*.25);
}
function passVerge(g){
 const r=rng(33242);
 // At the lookout, cedar posts at the shoulder pass in front of the far valley.
 let previous=null;
 for(let s=9150;s<9359;s+=3.25+.51*r()){
  const x=roadX(s)-4.05-.12*r(),y=passGround(x,s),h=.96+.12*r();
  rod(g,tanWood,[x,y-.30,-s],[x+.043,y+h,-s+.032],.136,.115);
  if(previous)for(const lift of [.44,.78]){
   const from=[previous.x,previous.y+lift,-previous.s],to=[x,y+lift,-s];
   rod(g,tanCedar,from,to,.066,.070);}
  previous={x,y,s};
 }
 // Continuous stone faces and darker cracks between courses ground each bank
 // even when the camera approaches from below the sweep of carved faces.
 const lichen=new T.MeshStandardMaterial({map:tex.iwami_granite,normalMap:tex.iwami_granite_n,color:0x858c72,roughness:.98});
 for(const side of [-1,1]){
  for(let shelf=0;shelf<(side<0?6:3);shelf++){
   for(let u=4+shelf;u<(side<0?88:65)-shelf;){
    let len=.67+.92*r();if(Math.abs(u-(29.5+.27*shelf))<1.2||Math.abs(u-(61.8-.36*shelf))<1.45){u+=len;continue;}
    const s=rakanStart+u,d=side*(5.22+shelf*1.33+.51*Math.sin(u*.11+shelf*.23)),x=roadX(s)+d,y=passGround(x,s);
    const ob=box(g,lichen,x,y-.20,-s,.52+.16*r(),.38+.17*r(),len*1.03);ob.rotation.y=Math.atan2(roadX(s+1)-roadX(s),-1)+.069*(r()-.5);ob.rotation.z=.045*(r()-.5);
    u+=len;
   }
  }
 }
}
