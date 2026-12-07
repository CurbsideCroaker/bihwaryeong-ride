// The previous river scene keeps its own planting alignment. From this point the
// road and the new landscape use the continuous pass alignment, in metres.
oldRiverGeometry=false;
const passScene=new T.Scene(),passLand=new T.Group(),passLight=new T.DirectionalLight(0xffe2b4,2.36);
passScene.add(passLand,passLight,passLight.target,new T.HemisphereLight(0xd9e8ed,0x918369,1.58));
passScene.fog=new T.FogExp2(0xbac4bd,.00234);
passLight.castShadow=true;passLight.shadow.mapSize.set(1536,1536);
Object.assign(passLight.shadow.camera,{left:-37,right:38,top:41,bottom:-37,near:1.2,far:177});
passLight.shadow.normalBias=.032;passLight.shadow.bias=-.00022;
const passSky=hozuSky.clone();passSky.material=hozuSky.material.clone();passScene.add(passSky);
const passDEM=asoRaster(tex['rokucho-dem']),precinctDEM=asoRaster(tex['otagi-dem']),passNodes=window.ROKUCHO.nodes;
const eastZero=passNodes.at(-1)[1],northZero=passNodes.at(-1)[2],rakanStart=9466;
function passSection(s){
 const distance=clamp(5.0*(s-9066),0,2314.99),u=distance/5,i=Math.floor(u),j=Math.min(passNodes.length-1,i+1);
 const a=passNodes[i],b=passNodes[j],before=passNodes[Math.max(0,i-7)],after=passNodes[Math.min(passNodes.length-1,i+7)];
 const de=after[1]-before[1],dn=after[2]-before[2],inv=1./Math.max(1.,Math.hypot(de,dn));
 return [mix(a[1],b[1],u-i)-eastZero,mix(a[2],b[2],u-i)-northZero,dn*inv,-de*inv];
}
function passAltitude(e,n){
 const wide=passDEM((e+1300)/1920,(n+780)/1460);
 const blend=smooth(-224,-184,e)*(1.-smooth(210,259,e))*smooth(-203,-158,n)*(1.-smooth(195,244,n));
 return mix(wide,precinctDEM((e+225)/485,(n+205)/450),blend);
}
const surveyPass=[];for(let s=8910;s<=9790;s+=2){const q=passSection(s);q.push(passAltitude(q[0],q[1]));surveyPass.push(q);}
function profileAt(s){return surveyPass[clamp(Math.round((s-8910)*.5),0,surveyPass.length-1)];}
const bankVista=s=>-82.-.12*(s-9200)-24.*Math.sin((s-9150)*.014);
const passCourts=[[9544.7,-20.9,6.2,8.6,5.4],[9514.3,-16.5,3.8,3.8,4.3],[9559.6,17.3,4.6,5.6,3.7]].map(([st,d,a,b,dy])=>[st,roadX(st)+d,a,b,roadY(st)+dy]);
function passGround(x,s,profile){
 const q=profile||profileAt(s),axis=roadX(s),d=x-axis,mag=Math.abs(d),base=roadY(s);
 const e=q[0]+q[2]*d*1.43,n=q[1]+q[3]*d*1.43;
 const seedE=(s-9544)*1.78+.19*x,seedN=1.42*x-.15*(s-9420);
 const wide=passAltitude(seedE,seedN);
 // The wide view stays in a fixed map projection across switchbacks.
 // A narrow corridor follows local cross-slope measurements beside the road.
 const wideLand=23.+.81*(wide-81.);
 const localDelta=clamp(passAltitude(e,n)-q[4],-.51*mag,.57*mag);
 let h=mix(base+.58*localDelta,wideLand,smooth(13.,97.,mag));
 const outward=smooth(46,138,mag),boundary=smooth(205,495,mag);
 const ridge=30+69*fractal(x*.0037,s*.0042)+54*Math.sin(x*.005+s*.0021)**2+48*fractal(x*.009,s*.006);
 h=mix(h,ridge,boundary);
 const escarpment=zone(s,9091,9173,9330,9407);
 const cliff=base+.49*d+.75*Math.sin(.11*s+.17*x)+1.63*(fractal(x*.16,s*.11)-.5);
 const acrossWater=x-bankVista(s),bottom=8.2;
 const low=bottom+.30*Math.max(0,Math.abs(acrossWater)-7.4)+.57*Math.sin(s*.049+x*.116);
 h=mix(h,x<axis?Math.max(low,cliff):Math.max(h,cliff),escarpment*(1.-smooth(65,195,mag)));
 if(d<0){
  // Open the full drainage basin, including the rising bank across the water.
  const reach=1.-smooth(10.,179.,Math.abs(acrossWater)),bed=bottom+Math.max(0,Math.abs(acrossWater)-6.2)*.39;
  h=mix(h,bed,escarpment*reach*smooth(8.,40.,-d));}

 const temple=zone(s,9440,9467,9557,9583);
 const shelf=Math.max(0,Math.floor((mag-4.6)/1.34)),v=temple*(1.-smooth(16.,38.,mag));
 const ledge=base-.15+.15*Math.max(0,mag-4.1)+(d<0?.495:.34)*shelf+.13*Math.sin(.92*x+.53*s)*smooth(4.5,10,mag);
 h=mix(h,ledge,v);
 const near=base-.115-.043*Math.min(3.7,mag)+smooth(3.4,10.,mag)*(.62*Math.sin(.18*s+.31*x)+(d<0?-.22:.36)*mag);
 h=mix(h,near,(1.-smooth(3.65,temple>.7?5.6:12.6,mag)));
 for(const [st,cx,span,width,deck] of passCourts){
  if(Math.abs(s-st)>span+8||Math.abs(x-cx)>width+8)continue;
  const pad=(1.-smooth(span,span+6.5,Math.abs(s-st)))*(1.-smooth(width,width+6.0,Math.abs(x-cx)));
  h=mix(h,deck,pad);
 }
 return h;
}
const groundSkin=hozTerrainMat.clone();groundSkin.uniforms.aerial.value=tex['rokucho-aerial'];groundSkin.uniforms.ground.value=tex['floor-diffuse'];
groundSkin.fragmentShader=groundSkin.fragmentShader.replace('vec3 near=mix(dirt,lith,rock);',`float mossPatch=smoothstep(.34,.76,variation+.17*fb(q.xz*.32));dirt=mix(dirt,vec3(.018,.036,.013)+duff*vec3(.21,.30,.115),mossPatch*.70);float leafShadow=fb(q.xz*.19+2.7*fb(q.xz*.051));float dapple=mix(.53,1.19,smoothstep(.38,.61,leafShadow));dirt *= dapple;vec3 near=mix(dirt,lith,rock*.56);`);
{
 const cross=[],rows=[];for(let k=-980;k< -132;k+=11)cross.push(k);for(let k=-132;k<=132;k+=1.15)cross.push(k);for(let k=143;k<1010;k+=11)cross.push(k);
 for(let k=7700;k<8912;k+=14)rows.push(k);for(let k=8912;k<9770;k+=1.62)rows.push(k);for(let k=9782;k<10800;k+=14)rows.push(k);
 const p=[],uv=[],depth=[],el=[];for(const [i,s] of rows.entries()){const q=profileAt(s),axis=roadX(s);
  for(const [j,d] of cross.entries()){const x=d+axis*(1.-smooth(39,155,Math.abs(d))),k=p.length/3;
   p.push(x,passGround(x,s,q),-s);const reg=smooth(12.,84.,Math.abs(d));const mapE=mix(q[0]+q[2]*d*1.43,(s-9544)*1.78+.19*x,reg),mapN=mix(q[1]+q[3]*d*1.43,1.42*x-.15*(s-9420),reg);
   uv.push((mapE+1300)/1920,1.-(mapN+780)/1460);depth.push(Math.abs(d)*1.2+7,0);
   if(i&&j){const w=cross.length;el.push(k-w-1,k-w,k,k-w-1,k,k-1);}
  }}
 groundSkin.fragmentShader=groundSkin.fragmentShader.replace('col*=.75+',`float canopy=fb(q.xz*.21+3.*fb(q.xz*.043));float distanceGrade=smoothstep(55.,132.,d);float density=smoothstep(.06,.68,normal.y);vec3 shade=mix(vec3(.038,.054,.047),vec3(.084,.107,.071),canopy);col=mix(col,mix(col,shade,.46)*(.76+.43*canopy),distanceGrade*(.67+.27*density));col*=.75+`);
 const g=geometry(p,null,el,uv);g.setAttribute('shore',new T.Float32BufferAttribute(depth,2));passLand.add(new T.Mesh(g,groundSkin));
}
// Unsealed road and its irregular mineral shoulders.
{
 const p=[],c=[],uv=[],ix=[],a=[],edges=[-3.64,-3.41,-3.05,-2.55,-1.42,0,1.42,2.55,3.05,3.41,3.64];
 for(let i=0;i<=730;i++){const s=8968+i;for(const [j,d] of edges.entries()){
  const v=fractal(s*.14,d*.8),side=smooth(2.77,3.64,Math.abs(d)),x=roadX(s)+d+side*(v-.49)*.42,k=p.length/3;
  p.push(x,roadY(s)+.026-.055*(d/3.64)**2-side*.059,-s);uv.push(d*.39+.04*v,s*.30);
  const l=.81+.22*v-.113*Math.exp(-((Math.abs(d)-1.38)**2)/.27);c.push(.93*l,.91*l,.83*l);a.push(1.-smooth(3.02,3.64,Math.abs(d)+.22*(v-.49)));
  if(i&&j){const n=edges.length;ix.push(k-n-1,k-n,k,k-n-1,k,k-1);}
 }}
 const g=geometry(p,c,ix,uv);g.setAttribute('shoulderAlpha',new T.Float32BufferAttribute(a,1));const mat=lakeRoadSkin.clone();mat.onBeforeCompile=lakeRoadSkin.onBeforeCompile;mat.color.set(0xb9baa7);
 const ob=new T.Mesh(g,mat);ob.receiveShadow=true;ob.renderOrder=-1;passLand.add(ob);
}
const passInstances=(g,m,poses,shadow=true)=>{if(!poses.length)return;const o=lakeInst(g,m,poses);o.castShadow=shadow;o.receiveShadow=true;passLand.add(o);return o;};
const courtLight=new T.DirectionalLight(0xffefc6,.88);courtLight.position.set(28,21,34);passScene.add(courtLight);
const passRand=rng(582173),banks=Array.from({length:3},()=>[]);
// The near statuary is sculpted in full relief, with lower-detail versions for receding rows.
const sculptLoader=new GLTFLoader(),passStoneForms=await Promise.all(window.RAKAN_FORMS.map(tiers=>Promise.all(tiers.map(async data=>{
 const asset=await sculptLoader.loadAsync(data);let stone;asset.scene.traverse(o=>{if(o.isMesh)stone=o;});
 const c=stone.geometry.getAttribute('color');for(let i=0;i<c.count;i++){const a=c.getX(i),b=c.getY(i),z=c.getZ(i),moss=smooth(.004,.048,b-z);c.setXYZ(i,a*(.86-.19*moss),b*(.91-.07*moss),z*(.88-.24*moss));}c.needsUpdate=true;return stone;
}))));
const stoneBanks=makeRakanTerraces(T,passStoneForms,(x,s)=>passGround(roadX(s+rakanStart)+x,s+rakanStart),
 (x,y,s)=>V(roadX(s+rakanStart)+x,y,-s-rakanStart));
passLand.add(stoneBanks.root);
{
 const r=passRand;
 // Stone retaining courses turn with each terrace; narrow stairs interrupt the rows.
 for(let j=0;j<10;j++){const side=j<6?-1:1,level=side<0?j:j-6;
  for(let u=5.+level;u<(side<0?88:65)-level;u+=.94+.24*r()){
   if(Math.abs(u-(29.7+level*.30))<1.3||Math.abs(u-(61.5-level*.45))<1.4)continue;
   const s=rakanStart+u,d=side*(5.1+level*1.33+.48*Math.sin(.11*u+.23*level)),x=roadX(s)+d;
   const k=Math.floor(3*r()),rec=scanLibrary.rock_moss_set_01[k],y=passGround(x,s);banks[k].push([x,y-.29,s,(.88+.28*r())/rec.size[0],(.43+.12*r())/rec.size[1],(.58+.27*r())/rec.size[2],r()*TAU]);
  }}
 for(let i=0;i<5500;i++){
  const s=9066+535*r(),d=(r()>.5?1:-1)*(3.86+66.*r()**2),x=roadX(s)+d,k=i%3,rec=scanLibrary.rock_moss_set_01[k];
  if(fractal(x*.089,s*.082)<.45||s>9466&&s<9558&&Math.abs(d)<14)continue;
  const b=(.11+.80*r()**2)*(s<9412?1.52:.81);banks[k].push([x,passGround(x,s)-.31*b,s,b*1.4/rec.size[0],b*.63/rec.size[1],b/rec.size[2],r()*TAU]);
 }
 banks.forEach((v,k)=>{const rec=scanLibrary.rock_moss_set_01[k];passInstances(rec.geo,rec.surface,v);});
}
function hallAt(d,s,w,depth,small){
 const x=roadX(s)+d,y=passGround(x,s),g=group(passLand,x,y-.16,-s,small?.18:-.49);
 const stone=tanGranite,wood=small?vermilion:tanCedar,cols=small?3:5,h=small?3.0:4.3,floor=1.02;
 box(g,stone,0,-1.47,0,w+.44,4.68,depth+.56);box(g,tanWood,0,.99,0,w+1.25,.27,depth+1.21);
 for(let i=0;i<cols;i++)for(const side of [-1,1]){
  const a=w*(i/(cols-1)-.5),z=side*depth*.45;
  rod(g,wood,[a,floor,z],[a,h+.07,z],small?.15:.205);
  box(g,tanWood,a,h-.15,z,.55,.21,.62);box(g,tanEnd,a,h+.03,z,.80,.18,.76);
  if(i<cols-1){const space=w/(cols-1),cx=a+space*.5;
   if(!small){box(g,tanClay,cx,(h+floor)*.5,z-.05,space-.22,h-floor-.16,.11);
    panels(g,cx,h*.56,z+.032,space*.78,1.55,i+2);}
  }}
 for(const side of [-1,1]){box(g,wood,0,h+.16,side*depth*.46,w+.79,.28,.37);box(g,wood,side*w*.48,h+.2,0,.31,.29,depth+.85);}
 passHippedRoof(g,h+.23,w+2.35,depth+2.40,small?1.85:2.79,small);
 if(small){rod(g,bronze,[0,h+2.5,0],[0,h+4.05,0],.09,.037);for(let j=0;j<5;j++)oval(g,gilt,0,h+2.78+.19*j,0,.26-.032*j,.063,.26-.032*j);}
 for(let j=0;j<5;j++)box(g,stone,0,floor-.19*(j+1),depth*.5+.34*j,small?1.65:2.8,.21,.51);
 batch(g);
}
hallAt(-20.9,9544.7,9.1,6.9,false);hallAt(-16.5,9514.3,3.28,3.39,true);hallAt(17.3,9559.6,6.13,5.23,false);
{
 const carpentry=group(passLand),r=passRand;
 for(const start of [29.8,61.8])for(let j=0;j<=12;j++){
  const s=rakanStart+start-.06*j,x=roadX(s)-3.64-j*.80,y=passGround(x,s);
  const slab=box(carpentry,tanGranite,x,y+.025,-s,.93,.20,1.82-.012*j);slab.rotation.z=.02*(r()-.5);
 }
 for(const [s,d] of [[9447,-4.3],[9470,4.2],[9496,-4.21],[9527,4.48],[9557,-4.36]]){
  const x=roadX(s)+d,y=passGround(x,s);
  box(carpentry,tanGranite,x,y+.13,-s,.71,.28,.70);rod(carpentry,tanGranite,[x,y+.2,-s],[x,y+1.38,-s],.186,.17);
  box(carpentry,tanGranite,x,y+1.4,-s,.65,.22,.62);box(carpentry,tanIron,x,y+1.66,-s,.45,.40,.44);
  for(const h of [-1,1]){box(carpentry,papers[2],x+h*.229,y+1.68,-s,.022,.19,.23);box(carpentry,papers[2],x,y+1.68,-s+h*.225,.23,.19,.022);}
  const hood=part(carpentry,new T.CylinderGeometry(.16,.57,.23,4),tanGranite,x,y+1.98,-s,1,1,1);hood.rotation.y=Math.PI/4;
  oval(carpentry,tanGranite,x,y+2.22,-s,.13,.17,.13);
 }
 passVerge(carpentry);batch(carpentry);
}
{
 const r=passRand,cedars=Array.from({length:5},()=>[]),leaves=Array.from({length:6},()=>[]),distant=Array.from({length:4},()=>[]),ground=Array.from({length:3},()=>[]);
 function open(d,s){
  if(passCourts.some(([st,cx,span,width])=>Math.abs(s-st)<span+3.8&&Math.abs(roadX(s)+d-cx)<width+3.2))return true;
  if(s>9439&&s<9571&&Math.abs(d)<(d<0?15.6:12.8))return true;
  if(s>9180&&s<9350&&d<0&&Math.abs(d)>7&&Math.abs(d)<21+171*zone(s,9180,9232,9310,9350))return true;
  return Math.abs(roadX(s)+d-bankVista(s))<11&&s>9050&&s<9410;
 }
 for(let i=0;i<37900;i++){
  const far=i<23800,s=far?8700+r()*1425:9044+r()*601,d=(r()<.51?-1:1)*(far?28+r()**1.1*598:8.4+r()**1.3*113);
  if(open(d,s))continue;const x=roadX(s)+d,q=fractal(x*.024,s*.018);if(q<.26)continue;
  const y=passGround(x,s),k=i%4,sc=6.7+r()*10.6+2*q,w=sc*[.92,.73,.88,.69][k],yaw=Math.atan2(-d,17.1*(r()-.5));
  if(far||Math.abs(d)>54){for(let j=0;j<2;j++){const angle=yaw+j*1.54,off=([.73,.458,.628,.556][k]-.5)*w;
    distant[k].push([x-Math.cos(angle)*off,y+.49*sc-.13,s-Math.sin(angle)*off,w,sc,1,angle,.84+.15*q,.83+.2*q,.72+.16*q]);}}
  else if(i%4===0){const f=.68+1.24*r();cedars[i%5].push([x,y-.22,s,f,f*(.89+.30*r()),f,r()*TAU]);}
  else if(i%3===0){const f=.64+.86*r();leaves[i%6].push([x,y-.14,s,f,f*(.97+.27*r()),f,r()*TAU]);}
 }
 // Overhanging maples bind the end of the rock terrace into the forest. The
 // trees stand behind the rows so the foreground can travel past individual faces.
 for(const [s,d,k,f] of [[9443,-13,0,1.5],[9469.5,-14.4,2,1.24],[9484,-17,1,1.47],[9498,-20,4,1.45],[9523,-22,0,1.63],[9547,-29,3,1.65],[9500,16,5,1.26],[9554,27,3,1.88]]){
  const x=roadX(s)+d;leaves[k].push([x,passGround(x,s)-.14,s,f,f*1.12,f,.61*k]);}
 const plane=new T.PlaneGeometry(1,1);
 for(let k=0;k<4;k++)passInstances(plane,new T.MeshBasicMaterial({map:tex[k<2?'kita_sugi_'+k:'ravine_tree_'+k],color:0xabb8a2,side:T.DoubleSide,alphaTest:.44}),distant[k],false);
 for(let k=0;k<5;k++)passInstances(k%2===0?cedarForms[k]:pineForms[k],forestMaterial,cedars[k]);
 for(let k=0;k<6;k++){const lf=mapleForms[k],m=new T.MeshLambertMaterial({map:tex.maple_spray,color:[0x849847,0x99a354,0x779953,0xa09148,0x967d3a,0x89a459][k],side:T.DoubleSide,alphaTest:.39});
  passInstances(lf.trunk,fineWood,leaves[k]);passInstances(lf.leaves,m,leaves[k]);}
 for(let i=0;i<9700;i++){
  const s=9064+r()*530,d=(r()>.5?1:-1)*(3.76+15.4*r()**1.57),x=roadX(s)+d;if(fractal(x*.17,s*.13)<.45)continue;
  const v=.25+.48*r();if(s>9466&&s<9557&&Math.abs(d)>5&&Math.abs(d)<15&&r()<.74)continue;
  ground[i%3].push([x,passGround(x,s)-.02,s,v,v*(.85+.29*r()),v,r()*TAU]);}
 for(let k=0;k<3;k++)passInstances(fernTypes[k],fernSkin,ground[k],false);
}
const passValley=dressRidgeValley();
plantCourtMaples(passLand);placeVergeSaints();
function renderRokucho(t,s,offset,cam,target){
 passValley.grouping.visible=s>9070&&s<9440;passValley.surface.clock.value=t-1532.;
 passLand.position.z=offset;groundSkin.uniforms.origin.value=offset;passSky.position.copy(cam.position);
 passLight.position.set(roadX(s)+35,roadY(s)+56,offset-s+37);passLight.target.position.copy(bike.position);
 stoneBanks.root.visible=s>9290; if(stoneBanks.root.visible)stoneBanks.update(V(cam.position.x,cam.position.y,cam.position.z-offset));
 passScene.add(bike);for(const [o] of contacts)passScene.add(o);
 renderer.setRenderTarget(target);renderer.render(passScene,cam);
 scene.add(bike);for(const [o] of contacts)scene.add(o);
}
