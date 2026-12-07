/** West-bank chert outcrop study after the Kyoto Prefectural Hozu site's
 * photographs of Shomotsuiwa. Metres. River is at +Z, waterline at Y=0.
 * Fracture spacing, bed thickness, dimensions and colour are design choices. */
function makeBeddedChert(T,seed=3197,{grain=null,normal=null}={}){
 const position=[],color=[],uv=[],indices=[];
 let state=seed>>>0;
 function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
 const strata=[];
 let h=-2.3;
 while(h<18){
  const t=.074+.29*random()**1.48;
  strata.push({base:h,t,lip:.035+.18*random(),phase:random()*6.28,shade:.78+.26*random(),marl:random()<.13});
  h+=t;
 }
 const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
 function top(x){
  return .34+10.9*(1-smooth(3,21,Math.abs(x+1.8)))+1.65*Math.sin(.31*x+.25)+.65*Math.cos(.74*x-.32)+.23*Math.sin(2.15*x);
 }
 const faults=[[-11.2,.72],[1.3,-.64],[9.2,.58]];
 function point(x,b,face){
  const fx=x+Math.sin(b.base*.34+x*.24)*.17;
  let breakLift=0,notch=0;
  for(const [u,lift] of faults){const line=fx-u-.24*b.base+.23*Math.sin(b.base*.58);breakLift+=lift*smooth(-.24,.24,line);notch+=Math.exp(-line*line/.032);}
  const wave=.20*fx+.51*Math.sin(fx*.115+.06*b.base)+.081*Math.sin(fx*.98+b.phase*.19);
  const t=[.0,.13,.85,.995][face],y=b.base+b.t*t+wave+breakLift,crest=top(fx);
  const clipped=Math.min(y,crest);
  const shore=3.6+.85*Math.cos(fx*.24)+.63*Math.sin(.5*fx+.32)-.42*clipped+.10*Math.sin(2.43*fx+clipped*.77);
  const width=b.lip*(.68+.32*Math.sin(fx*.28+b.phase));
  const z=shore+[-.35,.91,1.,-.24][face]*width-.26*notch-Math.max(0,y-crest)*.42;
  return [fx,clipped,z];
 }
 const palette=[new T.Color(0xbcbcb9),new T.Color(0xa2a7a4),new T.Color(0x797779)];
 function vertex(p,c,l){
  const i=position.length/3;position.push(...p);color.push(c.r*l,c.g*l,c.b*l);
  uv.push(p[0]*.32,(p[1]-.39*p[2])*.32);return i;
 }
 const cols=156;
 for(const b of strata){
  const c=b.marl?palette[2]:palette[b.t>.14?0:1];
  for(let k=0;k<cols;k++){
   const x=-24+48*k/cols,nx=-24+48*(k+1)/cols;
   for(let f=0;f<3;f++){
    const p=[point(x,b,f),point(nx,b,f),point(nx,b,f+1),point(x,b,f+1)];
    if(p.every(v=>v[1]>=top(v[0])-.001)||p.every(v=>v[1]<-2.))continue;
    const ids=p.map(v=>{
      const wet=.52+.48*smooth(-.02,1.18,v[1]+.13*Math.sin(v[0]*.63));
      const mineral=.91+.072*Math.cos(v[0]*.26+.51*b.base)+.051*Math.sin(v[0]*2.93+b.base);
      return vertex(v,c,wet*mineral*b.shade*[.72,1.,.84][f]);});
    indices.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
   }
  }
 }
 for(let j=1;j<strata.length;j++){
  const lo=strata[j-1],hi=strata[j];
  for(let k=0;k<cols;k++){
   const x=-24+48*k/cols,nx=-24+48*(k+1)/cols;
   const pts=[point(x,lo,3),point(nx,lo,3),point(nx,hi,0),point(x,hi,0)];
   if(pts.every(q=>q[1]>=top(q[0])-.005)||pts.every(q=>q[1]<-2.))continue;
   const ids=pts.map(q=>vertex(q,palette[2],.71*lo.shade));indices.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
 }
 // Upper rind returns behind the ledges into the wooded slope.
 const topRows=9;let start=position.length/3;
 for(let j=0;j<=topRows;j++)for(let i=0;i<=cols;i++){
  const x=-24+48*i/cols,t=j/topRows,y=top(x),back=t*7.8;
  const z=3.6+.85*Math.cos(x*.24)+.63*Math.sin(.5*x+.32)-.42*y-back;
  const yc=y+.91*Math.sin(t*2.2)+.40*t*Math.cos(x*.31+t)+(.48*Math.sin(x*1.09-t*7.)+.21*Math.sin(2.47*x+t*11.))*Math.sin(t*Math.PI);
  vertex([x,yc,z],palette[1],.66+.20*Math.cos(.71*x+t));
  if(i&&j){const a=start+j*(cols+1)+i,w=cols+1;indices.push(a-w-1,a-w,a,a-w-1,a,a-1);}
 }
 const geometry=new T.BufferGeometry();
 for(const [name,data,size] of [['position',position,3],['color',color,3],['uv',uv,2]])geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({emissive:0x1e2423,emissiveIntensity:.38,map:grain,normalMap:normal,normalScale:new T.Vector2(.63,.63),vertexColors:true,roughness:.86,side:T.DoubleSide});
 if(grain)mat.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 bedPoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bedPoint=position;');
   sh.fragmentShader='varying vec3 bedPoint;\n'+sh.fragmentShader;
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 grey=vec3(dot(diffuseColor.rgb,vec3(.25,.57,.18)));
   diffuseColor.rgb=mix(diffuseColor.rgb,grey,.65)*1.65+vec3(.038,.044,.048);
   float drift=.52*sin(.66*bedPoint.x+.48*bedPoint.y)+.31*sin(bedPoint.x*1.89+.46*bedPoint.y);
   float damp=1.-smoothstep(.28,1.82,bedPoint.y+.34*drift);
   float film=smoothstep(.45,.78,drift)*smoothstep(4.,9.,bedPoint.y)*.31;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.38,.49,.47),damp*.84);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.057,.074,.038)+diffuseColor.rgb*.31,film);`);
 };
 const mesh=new T.Mesh(geometry,mat);
 mesh.userData.rimAt=x=>[x,top(x),3.6+.85*Math.cos(x*.24)+.63*Math.sin(.5*x+.32)-.42*top(x)-1.4];
 mesh.castShadow=mesh.receiveShadow=true;return mesh;
}

