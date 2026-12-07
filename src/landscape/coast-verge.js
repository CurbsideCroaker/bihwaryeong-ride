// The lee side of the exposed cape collects fern and thicker grasses. Keep the
// low sea-facing lip open while breaking up the cut bank across the rider.
{
 const p=[],color=[],idx=[],r=rng(927419),stonePos=[],stoneColor=[],stoneIdx=[];
 function quad(buf,col,ind,a,b,c,d,t0,t1){
  const v=buf.length/3;buf.push(...a,...b,...c,...d);col.push(...t0,...t0,...t1,...t1);ind.push(v,v+1,v+2,v,v+2,v+3);
 }
 function tint(a,k){return a.map(v=>v*k);}
 for(let k=0;k<16400;k++){
  const s=6420.+341.*r(),sgn=r()<.69?1:-1,margin=halfWidth(s)+.27+20.*r()**1.5;
  if(Math.abs(s-6737.)<15&&sgn<0)continue;
  const x=roadX(s)+sgn*margin,y=terrainH(x,s);
  const gradient=Math.hypot(terrainH(x+.42,s)-y,terrainH(x,s+.42)-y)/.42;
  if(gradient>1.26)continue;
  const bed=fractal(x*.18,s*.10)+.14*Math.sin(.85*margin+.19*s);
  if(bed<.49)continue;
  const leafy=bed>.57&&gradient<.71;
  const height=(leafy?.36:.23)+r()*(leafy?.49:.38),hue=r(),top=leafy?(hue<.56?[.121,.168,.064]:[.203,.218,.087]):[.318,.285,.133];
  const a0=r()*TAU,n=leafy?7:11;
  for(let j=0;j<n;j++){
   const a=a0+(j+r()*.60)*TAU/n,c=Math.cos(a),d=Math.sin(a),h=height*(.66+.42*r()),run=h*(.50+.56*r()),wid=h*(leafy?.065:.023);
   let lastL=[x,y-.015,-s],lastR=lastL;const low=tint(top,.36+.11*r());
   for(let l=1;l<=3;l++){
    const t=l/3,wd=wid*Math.sin(t*Math.PI*.98),cx=x+c*run*t*t,cz=-s+d*run*t*t,cy=y+h*(t-.51*t*t);
    const left=[cx-d*wd,cy,cz+c*wd],right=[cx+d*wd,cy+.019*Math.sin(t*3),cz-c*wd];
    quad(p,color,idx,lastL,lastR,right,left,tint(low,.74+.48*t),tint(top,.62+.46*t));lastL=left;lastR=right;
    if(leafy&&l!==3){
     for(const side of [-1,1]){
      const span=h*(.18-.043*l),tip=[cx-side*d*span+c*.087,cy+.027,cz+side*c*span+d*.087];
      quad(p,color,idx,[cx,cy,cz],[cx+.029*c,cy+.014,cz+.029*d],tip,[tip[0]-.021*c,tip[1],tip[2]-.021*d],low,tint(top,.86+.19*r()));
     }
    }
   }
  }
 }
 for(let i=0;i<5800;i++){
  const s=6440.+319.*r(),sign=r()<.69?1:-1,offset=halfWidth(s)+.14+14*r()**1.6,x=roadX(s)+sign*offset;
  if(Math.abs(s-6737.)<14&&sign<0||fractal(x*.27,s*.115)<.59)continue;
  const y=terrainH(x,s),len=.14+.66*r()**1.7,w=len*(.41+.49*r()),ht=len*(.19+.20*r()),rot=TAU*r();
  const col=(r()<.55?[.163,.145,.114]:[.122,.132,.095]),ring=[],cap=[x+.12*len,y+ht,-s];
  for(let j=0;j<6;j++){
   const a=rot+j*TAU/6,xx=x+Math.cos(a)*w,ss=s+Math.sin(a)*len;
   ring.push([xx,terrainH(xx,ss)-.029,-ss]);
  }
  for(let j=0;j<6;j++)quad(stonePos,stoneColor,stoneIdx,ring[j],ring[(j+1)%6],cap,cap,tint(col,.60+.15*r()),tint(col,1.02+.28*r()));
 }
 for(const [v,c,ind] of [[p,color,idx],[stonePos,stoneColor,stoneIdx]])mesh(geometry(v,c,ind),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
}
