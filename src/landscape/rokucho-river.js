// At the saddle the spectator looks back into a tributary: gravel slip-off
// slopes, boulders and a broken line of fast water set the depth below the road.
function dressRidgeValley(){
 const r=rng(667315),grouping=new T.Group();passLand.add(grouping);
 const sizes=Array.from({length:4},()=>[]),pines=Array.from({length:5},()=>[]),gravel=Array.from({length:3},()=>[]);
 // The opposite slope is visible at grazing incidence. Model its canopy in
 // raised clusters; their lower branches and the terrain share one altitude.
 for(let i=0;i<4380;i++){
  const s=9045+490*r(),axis=bankVista(s),x=axis-(9.4+165*r()**1.23);
  const f=fractal(x*.028+.2,s*.023),ground=passGround(x,s);if(ground<9.45||f<.19)continue;
  if(i%4===0){const k=i%5,v=.43+1.22*r();pines[k].push([x,ground-.4,s,v,v*(.97+.23*r()),v,r()*TAU]);}
  else{
   const k=(i+Math.floor(i/7))%4,v=.65+.81*r(),scale=v*.64,sp=[1.83,1.69,1.57,1.88][k];
   sizes[k].push([x,ground-.63,s,scale*sp,scale*(1.14+.36*r()),scale*1.55,r()*TAU,.72+.3*f,.72+.33*f,.62+.26*f]);}
 }
 for(const [rows,forms] of [[pines,pineForms]])for(let i=0;i<rows.length;i++){if(!rows[i].length)continue;const o=lakeInst(forms[i],forestMaterial,rows[i]);o.receiveShadow=true;grouping.add(o);}
 for(let k=0;k<4;k++){
  const row=sizes[k];if(!row.length)continue;const f=mapleForms[k],m=new T.MeshLambertMaterial({map:tex.maple_spray,side:T.DoubleSide,alphaTest:.43,color:[0x708454,0x64794b,0x879057,0x698452][k]});
  for(const [geo,skin] of [[f.trunk,fineWood],[f.leaves,m]]){const o=lakeInst(geo,skin,row);o.receiveShadow=true;grouping.add(o);}
 }
 const study={stations:[]},waterline=8.64,rocks=[];
 for(let i=0;i<=500;i++){const s=9020+i,ds=bankVista(s+.5)-bankVista(s-.5),len=Math.hypot(ds,1),width=7.1+2*Math.sin(.032*s)+1.8*fractal(.029*s,3.9);
  study.stations.push([i,bankVista(s),s,ds/len,1/len,width,width*(.93+.13*Math.sin(s*.041))]);}
 for(let m=0;m<19;m++){let i=68+Math.floor(r()*338),d=(r()-.5)*11.8,radius=.76+1.37*r();rocks.push([i,d,radius]);}
 const surface=makeHozuSurface(T,study,{level:()=>waterline,rocks,sky:tex.ravine_dawn});grouping.add(surface.mesh);
 for(let j=0;j<3700;j++){const i=Math.floor(498*r()),q=study.stations[i],sign=r()<.52?-1:1,d=sign*((sign<0?q[5]:q[6])-.5+4.*r()**1.7),s=q[2]+q[3]*d,x=q[1]-q[4]*d;
  const rec=scanLibrary.rock_moss_set_01[j%3],v=.16+.71*r()**3;gravel[j%3].push([x,Math.max(passGround(x,s)-.18*v,8.36),s,v*1.45/rec.size[0],v*.69/rec.size[1],v/rec.size[2],r()*TAU]);}
 for(const [i,d,v] of rocks){const q=study.stations[i],k=i%3,rec=scanLibrary.rock_moss_set_01[k];
  gravel[k].push([q[1]-q[4]*d,waterline-v*.37,q[2]+q[3]*d,1.9*v/rec.size[0],.95*v/rec.size[1],1.6*v/rec.size[2],r()*TAU]);}
 for(let k=0;k<3;k++){const rec=scanLibrary.rock_moss_set_01[k],m=rec.surface.clone();m.color.set(0xc1bdb0);
  const obj=lakeInst(rec.geo,m,gravel[k]);grouping.add(obj);}
 return {grouping,surface};
}
