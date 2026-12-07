// The dry-stone shoulder occurs on the outside of two bends where the road is cut into the shore.
{
 const r=rng(178543),pieces=[[],[],[]],rocks=scanLibrary.rock_moss_set_01;
 for(const [start,span] of [[7812,43],[7879,69],[7974,29]]){
  for(let row=0;row<3;row++){
   let s=start+row*.42;
   while(s<start+span){
    const len=.65+.72*r(),mid=s+len*.5,x=roadX(mid)-4.06-row*.053;
    const toe=Math.min(1.,(mid-start)*.22,(start+span-mid)*.22);
    const h=.315+.055*r(),y=roadY(mid)-.13-.306*row-.33*(1.-toe);
    const k=Math.floor(r()*3),model=rocks[k];
    pieces[k].push([x,y-h*.92,mid,.68/model.size[0],h/model.size[1],len/model.size[2],-.5*Math.atan2(roadX(mid+1)-roadX(mid-1),2)+.1*(r()-.5),.70+.15*r(),.70+.14*r(),.66+.12*r()]);
    s+=len*.91;
   }
  }
 }
 pieces.forEach((set,k)=>{const m=lakeInst(rocks[k].geo,rocks[k].surface,set);m.castShadow=m.receiveShadow=true;});
}
