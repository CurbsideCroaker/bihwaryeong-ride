// Shared, fixed roadside terrain on both sides of two watersheds. Geometry uses
// the rider's alignment in metres and is visible in both landscapes at the seam.
function makeWatershedPassage(center,lakeside){
 const root=new T.Group(),r=rng(lakeside?192984:99812),mats=new Map();
 function localMaterial(source){
  if(mats.has(source))return mats.get(source);
  const m=source.clone(),original=source.onBeforeCompile.bind(m);m.onBeforeCompile=shader=>{
   original(shader);shader.vertexShader='varying float passageRange;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n passageRange=length(mvPosition.xyz);');
   shader.fragmentShader='varying float passageRange;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
    float fade=1.-smoothstep(45.,70.,passageRange);
    if(fade<.999 && fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fade)discard;`);
  };m.customProgramCacheKey=()=>source.type+'-watershed-falloff';mats.set(source,m);return m;
 }
 const span=lakeside?50:49;
 function height(d,ds){
  const s=center+ds,x=roadX(s)+d,road=roadY(s),t=smooth(-28.,30.,ds);
  const older=lakeside?forestBase(x,s):kitaBase(x,s),newer=lakeside?lakeGround(x,s):forestBase(x,s);
  const land=mix(older,newer,t),w=Math.abs(d);
  if(!lakeside){
   // At the old village's boundary the live alignment is already climbing.
   // Build its cut and fill all the way down to the measured valley floor.
   const edge=Math.max(0,w-3.12),slope=d<0?.54:.43;
   const soil=.072-.053*Math.min(w/3.36,1)**2 - slope*edge;
   const spur=d>0?6.2*zone(ds,-43.,-16.,12.,45.)*smooth(4.2,13.,w)*(1.-smooth(20.,38.,w)):0.;
   const ribs=(.38*Math.sin(ds*.17+d*.29)+1.29*(fractal(x*.087,s*.074)-.5))*smooth(3.5,14.,w);
   return road+soil+spur+ribs;
  }
  const edge=road-.16+.25*Math.max(0,w-3.5);
  return mix(edge,clamp(land,road-3.8,road+5.5),smooth(3.6,10.,w));
 }
 // The seam's lane keeps one strip of gravel under the tyres. Rounded ends
 // and a soft shoulder meet the existing road without a visible crosswise edge.
 const pp=[],cc=[],uu=[],indices=[],aa=[];
 for(let j=0;j<=span*2;j++)for(let i=0;i<=16;i++){
  const ds=j-span,s=center+ds,d=(i-8)*.444,edge=smooth(2.71,3.55,Math.abs(d));
  const t=fractal(s*.17,d*.69),x=roadX(s)+d+edge*(t-.5)*.32,n=pp.length/3;
  pp.push(x,roadY(s)+.062-.050*(d/3.55)**2-.026*edge,-s);uu.push(d*.39+.035*t,s*.31);
  const v=.86+.21*t-.09*Math.exp(-((Math.abs(d)-1.36)**2)/.27);cc.push(v*.96,v*.94,v*.90);
  aa.push((1.-smooth(.59*span,span,Math.abs(ds)))*(1.-smooth(2.86,3.54,Math.abs(d)+.2*(t-.5))));
  if(i&&j)indices.push(n-18,n-17,n,n-18,n,n-1);
 }
 const geo=geometry(pp,cc,indices,uu);geo.setAttribute('shoulderAlpha',new T.Float32BufferAttribute(aa,1));
 const skin=lakeRoadSkin.clone();skin.onBeforeCompile=lakeRoadSkin.onBeforeCompile;skin.color.set(0xbdbab1);
 const road=new T.Mesh(geo,skin);road.receiveShadow=true;road.renderOrder=-1;root.add(road);
 if(!lakeside){
  const p=[],uv=[],color=[],ix=[],along=83,across=44;
  for(let j=0;j<=2*along;j++)for(let i=-across;i<=across;i++){
   const ds=j-along,st=center+ds,d=i*1.4,x=roadX(st)+d,ad=Math.abs(d);
   const bound=Math.max(smooth(44.,66.,ad),smooth(48.,along,Math.abs(ds)));
   const low=Math.min(kitaElevation(x,st)-2.8,forestBase(x,st)-2.0,roadY(st)-6.);
   let y=mix(height(d,ds)-.094,low,bound);
   const n=p.length/3;p.push(x,y,-st);uv.push(x*.24+.16*Math.sin(st*.069),st*.22+.15*Math.sin(x*.087));
   const mottled=fractal(x*.05,st*.048),cool=.83+.26*mottled,verge=smooth(3.3,9.,ad);
   color.push(cool*mix(.64,.62,verge),cool*mix(.61,.71,verge),cool*mix(.49,.48,verge));
   if(i> -across&&j){const width=2*across+1;ix.push(n-width-1,n-width,n,n-width-1,n,n-1);}
  }
  const m=localMaterial(new T.MeshLambertMaterial({map:tex.jukai_ground,vertexColors:true,side:T.DoubleSide}));
  const slope=new T.Mesh(geometry(p,color,ix,uv),m);slope.receiveShadow=true;root.add(slope);
 }
 const trees=Array.from({length:5},()=>[]),stones=[[],[],[]],brush=[[],[],[]];
 function install(geo,material,rows){
  if(!rows.length)return;const o=lakeInst(geo,localMaterial(material),rows);o.receiveShadow=true;o.castShadow=true;root.add(o);
 }
 for(let i=0;i<(lakeside?79:62);i++){
  const ds=(r()-.5)*(lakeside?65:72),side=i%2?1:-1;
  if(lakeside&&side<0&&ds>8&&r()<.83)continue;
  const d=side*(7.4+r()**.8*8.7),s=center+ds,x=roadX(s)+d,h=height(d,ds)-.31;
  const f=(lakeside?.69:.81)+r()*.76,kind=i%5;
  trees[kind].push([x,h,s,f*(.82+.19*r()),f*(1.06+.12*r()),f*(.86+.20*r()),r()*TAU]);
 }
 for(let i=0;i<510;i++){
  const ds=(r()-.5)*(span*1.35),side=i%2?1:-1,d=side*(3.85+r()**1.5*8.5),s=center+ds,x=roadX(s)+d,kind=i%3;
  if(i%4===0){const rec=scanLibrary.rock_moss_set_01[kind],sc=.28+.68*r();stones[kind].push([x,height(d,ds)-sc*.29,s,sc*1.35/rec.size[0],sc*.74/rec.size[1],sc/rec.size[2],r()*TAU]);}
  else{const sc=.32+.50*r();brush[kind].push([x,height(d,ds)-.07,s,sc,sc,sc,r()*TAU]);}
 }
 trees.forEach((rows,k)=>install(k%3===0?pineForms[k]:cedarForms[k],forestMaterial,rows));
 stones.forEach((rows,k)=>{const o=scanLibrary.rock_moss_set_01[k];install(o.geo,o.surface,rows);install(fernTypes[k],fernSkin,brush[k]);});
 return root;
}
const watershedPassages=[
 {start:7134,end:7381,from:7227,to:7289,older:renderKita,newer:renderCedarWatershed,a:kitaScene,b:forestScene,air:[0,0],grove:makeWatershedPassage(7255,false)},
 {start:7535,end:7790,from:7634,to:7701,older:renderCedarWatershed,newer:renderAmawaka,a:forestScene,b:lakeScene,air:[0,1],grove:makeWatershedPassage(7665,true)}
];
