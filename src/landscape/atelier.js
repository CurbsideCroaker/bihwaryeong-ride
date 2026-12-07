// The lacquerwork, embroidered coat and scarf are drawn for this rider.
function coatCloth() {
  const cloth = document.createElement("canvas");
  cloth.width = 1024; cloth.height = 768;
  const c = cloth.getContext("2d");
  const dye = c.createLinearGradient(0,0,0,768);
  dye.addColorStop(0,"#345561"); dye.addColorStop(.46,"#233f48"); dye.addColorStop(1,"#17303a");
  c.fillStyle=dye; c.fillRect(0,0,1024,768);
  const gr=rng(7402);
  for(let n=0;n<29000;n++){
    const x=gr()*1024,y=gr()*768;
    c.strokeStyle=gr()<.55?"rgba(211,204,165,.12)":"rgba(9,18,33,.20)";
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+(n%2?4:0),y+(n%2?0:4)); c.stroke();
  }
  // A hand-cut band of overlapping waves at the bottom of the indigo jacket.
  c.lineWidth=2.2; c.strokeStyle="#829c93";
  for(let row=0;row<5;row++) for(let x=-90;x<1120;x+=84) for(let r=9;r<46;r+=9){
    c.beginPath(); c.arc(x+42*(row%2),666+row*26,r,Math.PI,Math.PI*2); c.stroke();
  }
  for(let x of [55,970]) {c.fillStyle="#b67f56"; c.fillRect(x,0,6,768);}
  c.save(); c.translate(516,305); c.rotate(-.12);
  // Crescent moon, followed by the two wings and long neck of a flying heron.
  c.beginPath(); c.arc(-27,6,114,.31,5.79);c.strokeStyle="#b89760";c.lineWidth=6;c.stroke();
  c.fillStyle="#dccca3";
  c.beginPath(); c.moveTo(-7,23);c.bezierCurveTo(-83,-67,-153,-93,-214,-70);
  c.bezierCurveTo(-158,-64,-127,-36,-104,-12);c.bezierCurveTo(-139,-35,-170,-46,-197,-42);
  c.bezierCurveTo(-149,-20,-142,6,-101,28);c.bezierCurveTo(-131,17,-161,6,-176,10);
  c.bezierCurveTo(-126,46,-77,77,-28,63);c.lineTo(12,49);c.closePath();c.fill();
  c.fillStyle="#ede5c7";c.beginPath();c.moveTo(-13,47);c.bezierCurveTo(54,-60,103,-118,145,-130);
  c.bezierCurveTo(128,-96,111,-63,96,-37);c.lineTo(137,-71);c.bezierCurveTo(117,-31,76,7,58,19);
  c.lineTo(97,2);c.bezierCurveTo(65,45,15,61,-13,47);c.fill();
  c.lineCap="round";c.lineWidth=13;c.strokeStyle="#efe2be";c.beginPath();c.moveTo(-19,47);
  c.bezierCurveTo(24,65,53,69,73,50);c.bezierCurveTo(89,30,98,32,106,36);c.stroke();
  c.fillStyle="#be7544";c.beginPath();c.moveTo(104,31);c.lineTo(141,44);c.lineTo(104,42);c.fill();
  c.strokeStyle="#ac9e81";c.lineWidth=3;
  for(let k=0;k<7;k++){c.beginPath();c.moveTo(-34-k*4,41+k);c.quadraticCurveTo(-100,-18+k*7,-164+k*2,-52+k*12);c.stroke();}
  c.restore();return canvasTex(cloth);
}
function plumeTextile() {
  const cv=document.createElement("canvas");cv.width=640;cv.height=120;
  const c=cv.getContext("2d");c.fillStyle="#e2c78e";c.fillRect(0,0,640,120);
  c.fillStyle="#9c422d";for(const y of [7,15,105,113])c.fillRect(0,y,640,2);
  for(let x=480;x<630;x+=18){c.fillStyle="#994737";c.beginPath();c.moveTo(x,60);c.lineTo(x+7,43);c.lineTo(x+14,60);c.lineTo(x+7,77);c.fill();}
  return canvasTex(cv);
}
// Sectional lofts give the sheet metal and cloth continuously changing cross-sections.
function shell(parent, finish, sections, axisName, power=1, crease=0) {
  const steps=42,n=56, p=[],uv=[],ix=[];
  const curves=[0,1,2,3].map(k=>new T.CatmullRomCurve3(sections.map((a,j)=>V(j,a[k],0)),false,"catmullrom",.42));
  for(let j=0;j<=steps;j++){
    const v=j/steps,[at,center,radius,deep]=curves.map(c=>c.getPoint(v).y);
    for(let i=0;i<=n;i++){
      const u=i/n,a=(u-.5)*TAU,sg=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
      const fold=1+crease*Math.cos(a*13+v*2)*Math.pow(1-v,1.4);
      const x=sg(Math.sin(a))*Math.max(.001,radius)*fold;
      const b=sg(Math.cos(a))*Math.max(.001,deep)*fold;
      if(axisName==="y")p.push(x,at,center+b); else p.push(x,center+b,at);
      uv.push(u,v);
      if(i&&j){const k=j*(n+1)+i,A=k-n-2,B=k-n-1,C=k,D=k-1;
        if(axisName==="y")ix.push(A,B,C,A,C,D);else ix.push(A,D,C,A,C,B);}
    }
  }
  const out=mesh(geometry(p,null,ix,uv),finish,parent);out.castShadow=true;out.receiveShadow=true;return out;
}
function pipe(parent,m,points,radius,segments=32){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const o=mesh(new T.TubeGeometry(path,segments,radius,8,false),m,parent);
  o.castShadow=true;return o;
}
const lacquer = new T.MeshPhysicalMaterial({color:0x762a29,roughness:.245,metalness:.39,clearcoat:1,clearcoatRoughness:.13});
const boneLacquer=mat("#d9bc86",{metalness:.18,roughness:.32});
const copper=mat("#a87945",{metalness:.58,roughness:.30});
const smoked=mat("#182d38",{metalness:.67,roughness:.18,side:T.DoubleSide});
const gunmetal=mat("#343e40",{metalness:.59,roughness:.37});
const darkHide=mat("#382e2d",{roughness:.66}),hideSeam=mat("#a4865f");
const engineAlloy=mat("#939995",{metalness:.67,roughness:.31});
shell(chassis,lacquer,[[-.63,.81,.01,.02],[-.56,.83,.134,.094],[-.42,.855,.212,.15],[-.22,.845,.226,.13],[-.06,.785,.157,.115],[.07,.762,.091,.065],[.13,.76,.003,.003]],"z",.86);
shell(chassis,lacquer,[[.22,.715,.02,.055],[.36,.74,.16,.081],[.51,.793,.185,.132],[.70,.82,.166,.118],[.87,.861,.104,.065],[.986,.871,.01,.012]],"z",.78);
shell(chassis,darkHide,[[-.05,.826,.055,.019],[.08,.83,.135,.044],[.21,.818,.162,.055],[.37,.84,.144,.044],[.485,.87,.093,.033]],"z",.78);
for(const side of [-1,1]){
  pipe(chassis,boneLacquer,[[.132*side,.87,-.548],[.191*side,.909,-.434],[.221*side,.878,-.250],[.163*side,.807,-.075],[.104*side,.782,.024]],.014);
  pipe(chassis,copper,[[side*.14,.814,.38],[side*.184,.838,.51],[side*.152,.877,.72],[side*.102,.884,.84],[side*.032,.883,.945]],.008);
  pipe(chassis,engineAlloy,[[side*.10,.598,-.25],[side*.159,.55,-.377],[side*.196,.409,-.416],[side*.203,.286,-.27],[side*.231,.303,.06],[side*.232,.345,.28]],.0335);
  pipe(chassis,gunmetal,[[side*.23,.34,.19],[side*.245,.38,.45],[side*.249,.48,.71],[side*.245,.51,.82]],.05);
  const muff=rod(chassis,engineAlloy,[side*.243,.404,.49],[side*.248,.508,.81],.055,.064);
  rod(chassis,gunmetal,[side*.249,.506,.805],[side*.249,.52,.837],.049);
  pipe(chassis,gunmetal,[[side*.131,.758,.30],[side*.149,.68,.43],[side*.137,.57,.32],[side*.13,.64,.13],[side*.131,.758,.30]],.014);
  for(let k=0;k<7;k++){const y=.471+k*.025;box(chassis,engineAlloy,side*.089,y,-.216-k*.005,.135,.011,.145);}
  oval(chassis,gunmetal,side*.156,.475,.004,.046,.105,.116);
  oval(chassis,engineAlloy,side*.19,.473,.005,.009,.079,.083);
  for(let n=0;n<6;n++){const a=n*TAU/6;oval(chassis,copper,side*.201,.473+.068*Math.cos(a),.007+.068*Math.sin(a),.005,.008,.008);}
  for(let n=0;n<5;n++){let z=.01+n*.055;pipe(chassis,hideSeam,[[side*.128,.845,z],[side*.138,.86,z+.01],[side*.099,.874,z+.018]],.0023,8);}
}
oval(chassis,copper,0,.985,-.392,.052,.01,.043);
const redLens=mat("#9f2726",{emissive:"#ff442b",emissiveIntensity:1.25});
oval(chassis,gunmetal,0,.835,.935,.088,.038,.036);oval(chassis,redLens,0,.842,.961,.075,.018,.02);
const silk=new T.MeshPhysicalMaterial({color:0x314c53,roughness:.86,sheen:.83,sheenRoughness:.52,sheenColor:0x9caeb2});
const pants=mat("#273139"),leather=mat("#302a28"),binding=mat("#987959");
const sash=mat("#a64a32",{roughness:.81}),thread=mat("#cdc3a1");
const riderUpper=group(bike,0,.911,.16);
const coat=mat("#ffffff",{map:coatCloth(),side:T.DoubleSide,roughness:.88});
shell(riderUpper,coat,[[-.14,.105,.213,.183],[-.082,.085,.232,.181],[.038,.019,.167,.14],[.115,-.012,.162,.124],[.259,-.082,.205,.151],[.37,-.15,.221,.130],[.416,-.179,.164,.101],[.446,-.184,.106,.077]],"y",.91,.034);
shell(riderUpper,sash,[[.011,.031,.175,.14],[.043,.02,.176,.14],[.074,.01,.169,.133]],"y",.92);
const head=group(riderUpper,0,.449,-.184);
shell(head,sash,[[-.019,.009,.109,.103],[.034,0,.118,.109],[.08,-.012,.091,.091]],"y");
const helmetFinish=new T.MeshPhysicalMaterial({color:0x263638,roughness:.22,metalness:.4,clearcoat:1,clearcoatRoughness:.16});
shell(head,helmetFinish,[[.043,-.04,.075,.094],[.069,-.023,.125,.143],[.112,-.03,.147,.167],[.193,-.029,.159,.162],[.253,-.021,.143,.142],[.303,-.017,.092,.102],[.328,-.018,.002,.005]],"y",.94);
// Flutes and radial prisms in the headlamp keep the glass legible when it faces the camera.
const opticCanvas=document.createElement("canvas");opticCanvas.width=opticCanvas.height=384;
const opticCtx=opticCanvas.getContext("2d"),photo=opticCtx.createImageData(384,384);
for(let y=0;y<384;y++)for(let x=0;x<384;x++){
  const u=(x-191.5)/192,v=(y-191.5)/192,r=Math.hypot(u,v),a=Math.atan2(v,u);
  const flute=.5+.5*Math.cos(86*u+(v>0?.76:.10)*Math.sin(v*7));
  const prism=.5+.5*Math.cos(r*72+Math.sin(12*a)*.9);
  const bulb=Math.exp(-u*u/.080-v*v/.016);
  const beam=.16+.29*flute+.17*prism+.19*Math.max(0,1-r)+.33*bulb;
  const edge=Math.max(.22,1-.72*smooth(.81,1.0,r));
  const val=clamp(beam*edge,0,1)*255,i=(y*384+x)*4;
  photo.data[i]=Math.min(255,val*1.12+19);photo.data[i+1]=Math.min(255,val*1.03+14);
  photo.data[i+2]=val*.87+9;photo.data[i+3]=255;
}
opticCtx.putImageData(photo,0,0);
const opticTex=canvasTex(opticCanvas);
const flutedGlass=mat("#eae6d2",{map:opticTex,emissive:"#ffdc98",emissiveMap:opticTex,emissiveIntensity:1.32,metalness:.16,roughness:.22,side:T.DoubleSide});
const lensP=[],lensUV=[],lensI=[];
for(let j=0;j<=12;j++)for(let i=0;i<=72;i++){
  const r=j/12,a=TAU*i/72,x=r*Math.cos(a),y=r*Math.sin(a);
  lensP.push(.124*x,.85+.122*y,-.739-.021*(1-r*r));lensUV.push(.5+x*.5,.5+y*.5);
  if(j&&i){const k=j*73+i;lensI.push(k-74,k-73,k,k-74,k,k-1);}
}
mesh(geometry(lensP,null,lensI,lensUV),flutedGlass,chassis);
for(const [r,tube,m,z] of [[.126,.0049,gunmetal,-.743],[.130,.0049,chrome,-.739]]){
  const rim=mesh(new T.TorusGeometry(r,tube,8,64),m,chassis);
  rim.position.set(0,.85,z);
}
const glassFinish=new T.MeshPhysicalMaterial({color:0x263b41,roughness:.13,metalness:.54,clearcoat:1,clearcoatRoughness:.09,side:T.DoubleSide});
glassFinish.onBeforeCompile=shader=>{
  shader.uniforms.visorLamps=wetShader.lamps;
  shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 visorWorld;")
    .replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
      vec4 vp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      vp=instanceMatrix*vp;
      #endif
      visorWorld=(modelMatrix*vp).xyz;`);
  shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nuniform vec3 visorLamps[16];varying vec3 visorWorld;")
    .replace("#include <opaque_fragment>",`vec3 outward=inverseTransformDirection(normal,viewMatrix);
      vec3 ray=reflect(normalize(visorWorld-cameraPosition),outward);
      for(int i=0;i<8;i++){vec3 d=visorLamps[i]-visorWorld;float d2=dot(d,d);
        float glint=smoothstep(.986,.9994,dot(ray,normalize(d)));
        outgoingLight+=vec3(1.3,.55,.19)*glint/(1.+.042*d2);}
      #include <opaque_fragment>`);
};

const visorPts=[],visorI=[];
for(let j=0;j<=6;j++) for(let i=0;i<=32;i++){
  const a=(i/32-.5)*2.96,v=j/6;
  visorPts.push(.162*Math.sin(a),.126+.102*v+.021*(Math.abs(Math.sin(a))**2),-.028-(.174+.010*Math.sin(v*Math.PI))*Math.cos(a));
  if(j&&i){const k=j*33+i;visorI.push(k-34,k-1,k,k-34,k,k-33);}
}
mesh(geometry(visorPts,null,visorI),glassFinish,head);
for(let side of [-1,1]){
  oval(head,copper,side*.157,.175,-.054,.011,.026,.026);
  pipe(head,boneLacquer,[[side*.029,.323,-.018],[side*.051,.303,.062],[side*.073,.253,.096],[side*.081,.175,.107],[side*.079,.103,.111]],.007);
  pipe(head,gunmetal,[[side*.142,.141,-.105],[side*.10,.117,-.167],[0,.119,-.205]],.009);
  pipe(head,copper,[[0,.23,-.197],[side*.096,.236,-.166],[side*.153,.237,-.084]],.0035);
}
for(let side of [-1,1]){
  function softSegment(parent,a,b,width,end,finish) {
    const direction=b.clone().sub(a),len=direction.length(),g=group(parent,a.x,a.y,a.z);
    g.quaternion.setFromUnitVectors(V(0,1,0),direction.normalize());
    shell(g,finish,[[0,0,width*.70,width*.74],[len*.11,0,width,width*.94],[len*.43,0,width*.94,width*.88],[len*.78,.006,end*1.16,end*1.08],[len,0,end,end*.91]],"y",.92,.033);return g;
  }
  const hip=V(.13*side,.925,.184),knee=V(.232*side,.676,-.187),ankle=V(.215*side,.418,.103);
  softSegment(chassis,hip,knee,.101,.080,pants);oval(chassis,pants,knee.x,knee.y,knee.z,.082,.075,.09);
  softSegment(chassis,knee,ankle,.083,.056,pants);
  oval(chassis,leather,ankle.x,.412,.066,.066,.072,.131);
  oval(chassis,gunmetal,ankle.x,.362,.059,.069,.017,.133);
  for(let k=0;k<3;k++){oval(chassis,binding,ankle.x,.439+k*.019,.095-k*.012,.061,.008,.064);}
}
// Half fairing and flyscreen follow the lamp aperture without hiding the fork.
const noseP=[],noseI=[],screenP=[],screenI=[];
for(let j=0;j<=9;j++)for(let i=0;i<=40;i++){
  const a=TAU*i/40,v=j/9,sa=Math.sin(a),ca=Math.cos(a);
  const r=.134+.072*Math.sin(v*Math.PI*.82);
  noseP.push(ca*r,.853+sa*r-.016*v*(1-sa),-.739+v*(.156+.076*(1-sa)));
  if(i&&j){const k=j*41+i;noseI.push(k-42,k-41,k,k-42,k,k-1);}
}
const fairingFinish=lacquer.clone();fairingFinish.side=T.DoubleSide;
mesh(geometry(noseP,null,noseI),fairingFinish,chassis);
for(let j=0;j<=8;j++)for(let i=0;i<=28;i++){
  const q=i/14-1,v=j/8;
  screenP.push(q*(.163-.037*v),.976+.17*v-.092*q*q,-.664+.101*q*q+.161*v);
  if(i&&j){const k=j*29+i;screenI.push(k-30,k-29,k,k-30,k,k-1);}
}
const flyTint=new T.MeshPhysicalMaterial({color:0x475754,roughness:.19,metalness:.3,opacity:.70,transparent:true,side:T.DoubleSide,depthWrite:false});
mesh(geometry(screenP,null,screenI),flyTint,chassis);
pipe(chassis,gunmetal,[[-.126,1.054,-.401],[-.083,1.103,-.459],[0,1.145,-.503],[.083,1.103,-.459],[.126,1.054,-.401]],.0045);
for(let side of [-1,1]){
  pipe(chassis,boneLacquer,[[side*.132,.86,-.739],[side*.174,.897,-.684],[side*.185,.901,-.62],[side*.172,.893,-.557]],.007);
  pipe(chassis,copper,[[side*.13,.86,-.727],[side*.175,.886,-.676],[side*.184,.89,-.615]],.003);
  const caliper=box(chassis,gunmetal,side*.083,.425,-.619,.058,.111,.057);caliper.rotation.x=-.50;
  pipe(chassis,black,[[side*.10,.44,-.622],[side*.155,.64,-.557],[side*.167,.81,-.499],[side*.29,.967,-.43]],.007);
  // Saddle stitching, frame badge and tapered rear-set foot controls.
  oval(chassis,copper,side*.206,.86,-.343,.009,.026,.062);
  oval(chassis,lacquer,side*.214,.86,-.343,.008,.016,.05);
  pipe(chassis,engineAlloy,[[side*.151,.452,.056],[side*.193,.407,.071],[side*.263,.40,.065]],.014);
  rod(chassis,black,[side*.218,.4,.066],[side*.263,.4,.066],.022);
}
const helmetTrim=mat("#ac8358",{roughness:.43,metalness:.34});
for(let sd of [-1,1]){
  pipe(head,helmetTrim,[[sd*.114,.090,.096],[sd*.147,.103,.036],[sd*.149,.110,-.059],[sd*.128,.085,-.115],[sd*.066,.08,-.178]],.006);
  pipe(head,smoked,[[sd*.06,.09,-.18],[sd*.092,.094,-.153],[sd*.119,.106,-.122]],.005);
}
pipe(riderUpper,sash,[[-.08,.45,-.13],[-.039,.47,-.098],[.040,.468,-.091],[.070,.46,-.097]],.025);
// Offset lapels overlap at the sternum and pick up the lanterns in the frontal pass.
const lapelSilk=mat("#4b6061",{roughness:.86,side:T.DoubleSide});
for(const sd of [-1,1]){
  const edgeLine=[[sd*.077,.43,-.253],[sd*.105,.391,-.270],[sd*.085,.321,-.255],
    [sd*.033,.235,-.220],[-sd*.030,.146,-.161]];
  const p=[],ix=[];
  for(let j=0;j<edgeLine.length;j++){
    const [x,y,z]=edgeLine[j];
    p.push(x,y,z,x+sd*.035,y+.007,z+.005);
    if(j){const k=j*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}
  }
  mesh(geometry(p,null,ix),lapelSilk,riderUpper);
  pipe(riderUpper,binding,edgeLine,.0036);
  for(let j=0;j<2;j++)oval(riderUpper,copper,sd*.121,.315-j*.031,-.228+j*.014,.006,.006,.004);
}
for(let j=0;j<3;j++)pipe(head,j===1?binding:sash,
  [[-.087,.014+j*.016,-.073],[-.051,.008+j*.015,-.10],[.017,.011+j*.015,-.112],[.072,.023+j*.014,-.089]],.008);
for(let sd of [-1,1]){
  pipe(riderUpper,thread,[[sd*.101,.411,-.113],[sd*.15,.396,-.105],[sd*.197,.351,-.101]],.0032);
  pipe(riderUpper,silk,[[sd*.123,.10,.075],[sd*.148,.14,.045],[sd*.173,.20,-.012]],.009);
  pipe(riderUpper,silk,[[sd*.115,.22,.038],[sd*.145,.25,-.005],[sd*.173,.30,-.032]],.007);
}

batch(head);
// Keep the upper body and helmet as separate articulated meshes.
riderUpper.remove(head);batch(riderUpper);riderUpper.add(head);
const scarfM=mat("#ffffff",{map:plumeTextile(),side:T.DoubleSide,roughness:.87});


batch(chassis);

const scarfGeo = geometry(
  new Array(63 * 3).fill(0),
  null,
  Array.from({ length: 20 }, (_, j) => [
    j * 3,
    j * 3 + 3,
    j * 3 + 4,
    j * 3,
    j * 3 + 4,
    j * 3 + 1,
    j * 3 + 1,
    j * 3 + 4,
    j * 3 + 5,
    j * 3 + 1,
    j * 3 + 5,
    j * 3 + 2,
  ]).flat(),
);
const scarfUV=[];
for(let j=0;j<=20;j++)for(let k=0;k<3;k++)scarfUV.push(j/20,k/2);
scarfGeo.setAttribute("uv",new T.Float32BufferAttribute(scarfUV,2));
const scarf = mesh(scarfGeo, scarfM, riderUpper);
scarf.frustumCulled = false;
