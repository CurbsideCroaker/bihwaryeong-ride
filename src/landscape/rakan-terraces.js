/** An original hillside arrangement. Axes are local east (x) and Route
 * station (s); the open outer lane is at x=0. Height and stone forms are
 * supplied by the host. Rebuild screen-distance LOD only after moving 2 m. */
function makeRakanTerraces(T,forms,height,placeInWorld,seed=934533){
 const root=new T.Group();let k=seed>>>0;const rand=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296;};
 const rows=[],v=new T.Vector3(),o=new T.Object3D(),last=new T.Vector3(1e6,1e6,1e6);
 for(let shelf=0;shelf<12;shelf++){
  const left=shelf<7,depth=left?shelf:shelf-7,axis=left?-1:1;
  const start=left?3.6+.20*depth:11.+.62*depth,end=(left?87.8:65.4)-.80*depth;
  let station=start+1.15*rand(),i=0;
  while(station<end){
   const grouped=.5+.5*Math.sin(station*.24+depth*.88);
   if((station>28.6+depth*.27&&station<30.8+depth*.39)||(station>60.-depth*.41&&station<62.9-depth*.45)||!left&&Math.abs(station-49.)<3.4){station+=1.42;continue;}
   const x=axis*(5.86+depth*1.32+.67*Math.sin(station*.11+depth*.24)+.24*(rand()-.5)+(left?1.:1.51)*Math.exp(-((station-41.)**2)/65.));
   const y=height(x,station),size=(.69+.52*rand())*(1.+.063*depth);
   const frame=new T.Quaternion().setFromEuler(new T.Euler(.11*(rand()-.5),(left?1.32:-1.41)+.60*(rand()-.5)+.13*Math.sin(station*.37),.082*(rand()-.5),'YXZ'));
   const form=Math.floor(forms.length*rand()),place=placeInWorld(x,y-.035,station);
   const model=new T.Matrix4().compose(place,frame,new T.Vector3(size*(.94+.12*rand()),size*(.91+.15*rand()),size*(.91+.16*rand())));
   const patina=.72+.34*(.5+.5*Math.sin(station*1.17+depth*2.9));rows.push({form,place,model,tint:new T.Color(patina*(left?.95:1.01),patina,patina*(.90+.05*Math.cos(station)))});station+=(.93+.35*rand())*(1.11+.29*(1.-grouped));if(++i>310)throw Error('bad shelf');
  }
 }
 const batches=forms.map((tiers,i)=>tiers.map((prototype,j)=>{
  const n=rows.filter(row=>row.form===i).length,batch=new T.InstancedMesh(prototype.geometry,prototype.material,n);
  batch.count=0;batch.castShadow=j<2;batch.receiveShadow=true;batch.frustumCulled=false;root.add(batch);return batch;
 }));
 function update(eye,force=false){
  if(!force&&last.distanceToSquared(eye)<4.)return;last.copy(eye);for(const b of batches.flat())b.count=0;
  for(const stone of rows){const dist=eye.distanceToSquared(stone.place);
   const tier=dist<10**2?0:dist<35**2?1:2,batch=batches[stone.form][tier];batch.setColorAt(batch.count,stone.tint);batch.setMatrixAt(batch.count++,stone.model);}
  for(const b of batches.flat()){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true;}
 }
 return {root,update,count:rows.length};
}
