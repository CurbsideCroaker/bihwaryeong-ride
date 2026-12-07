// A shelf road cuts along the east bank. The two banks have different joint angles and silhouettes.
const gorgeClock={value:0};
const cataractStation=2844.6, footbridgeStation=2899.2;
const gorgeRandom=rng(570631);

const striatedRock=mat('#ffffff',{map:tex.column_cliff,normalMap:tex.column_cliff_n,
  normalScale:new T.Vector2(.82,.82),vertexColors:true,roughness:.87,side:T.DoubleSide});
striatedRock.onBeforeCompile=shader=>{
  shader.uniforms.mossSheet={value:tex.column_moss};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cragPos;')
    .replace('#include <project_vertex>',`vec4 localRock=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        localRock=instanceMatrix*localRock;
      #endif
      cragPos=(modelMatrix*localRock).xyz;
      #include <project_vertex>`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 cragPos;uniform sampler2D mossSheet;\n'+shaderNoise)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=cragPos;float up=abs(normalize(cross(dFdx(p),dFdy(p))).y);
      float coverage=fb(p.xz*.30+p.y*.075),m=smoothstep(.38,.74,coverage+.30*up);
      vec3 mossSample=texture2D(mossSheet,vMapUv*.74+vec2(.21,.51)).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,mossSample*vec3(.72,.97,.66)*(.48+.66*coverage),m*.42);
      diffuseColor.rgb*=.98+.33*fb(p.zy*.102);
      float planeShade=fb(vec2(p.z*.038+p.y*.091,p.x*.083+p.y*.025));
      float ledges=fb(vec2(p.z*.18+.39*sin(p.y*.26),p.y*.70));
      float incision=smoothstep(.36,.64,ledges),sunSlice=smoothstep(.46,.67,planeShade);
      diffuseColor.rgb=diffuseColor.rgb*(.74+.44*incision)+vec3(.041,.047,.041)*incision;
      diffuseColor.rgb+=vec3(.103,.070,.032)*sunSlice;
    `);
};
// A ring of folded bedrock breaks through the castle slope. The rock skin follows the same rotated bench as its walls.
{
  const p=[],uv=[],col=[],idx=[],steps=192,rows=23,cos=Math.cos(.66),sin=Math.sin(.66);
  for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
    const a=TAU*i/steps,cs=Math.cos(a),sn=Math.sin(a),q=j/rows;
    const reach=1./Math.max(Math.abs(cs)/19.15,Math.abs(sn)/15.95);
    const r=reach*(1.01+1.48*q)+1.05*Math.sin(11*a+2*q)*q+1.1*Math.sin(19*a-q)*q;
    const ax=r*cs,az=r*sn,x=castleX+ax*cos+az*sin,s=castleStation+ax*sin-az*cos;
    const ridge=Math.pow(.5+.5*Math.sin(51*a+q*2.7+1.4*Math.sin(4*a)),2.3);
    const crest=Math.sin(Math.PI*q);
    const y=terrainH(x,s)+.27+crest*(.7+ridge*1.98+.34*Math.sin(7.3*q+3*a));
    p.push(x,y,-s);uv.push(a*4.21,q*4.54+.37*Math.sin(a*3));
    const light=.52+.43*ridge+.18*fractal(x*.1,s*.13);col.push(.77*light,.82*light,.75*light);
    if(i<steps&&j<rows){let k=j*(steps+1)+i;idx.push(k,k+steps+1,k+1,k+1,k+steps+1,k+steps+2);}
  }
  mesh(geometry(p,col,idx,uv),striatedRock);
}
function cliffBank(s0,s1,west) {
  const p=[],col=[],uv=[],idx=[],layers=18;
  let baseS=s0;
  while(baseS<s1){
    const pitch=.64+gorgeRandom()*.89,endS=Math.min(s1,baseS+pitch),width=endS-baseS;
    const seam=gorgeRandom(),bend=(west?1:-1)*(2.6+6.0*Math.sin(baseS*.022)+5.3*fractal(baseS*.034,4)),tone=.72+.27*gorgeRandom();
    const start=p.length/3;
    for(let k=0;k<=layers;k++)for(let f=0;f<=4;f++){
      const t=k/layers,along=(f/4)*width,s=baseS+along,sw=west?1:-1;
      const tilt=(1.-t)*(1.-t)*bend+5.6*Math.sin(t*3.1+baseS*.021)*Math.sin(Math.PI*t);
      const loc=s+tilt, progression=zone(loc,2691,2748,2947,2988);
      const x0=west?westWallX(loc):roadX(loc)+10.5+1.14*Math.sin(loc*.094);
      const top=lipHeight(loc,west),bottom=west?basaltPoolY-.94:roadY(loc)-1.4;
      const ledge=1.55*Math.sin(t*6.1+loc*.041)+.53*Math.sin(t*14.3+loc*.019)+.67*Math.sin(t*19.4+loc*.034);
      const face=sw*([-.40,.33,.61,.26,-.40][f]*(.32+.51*width)+ledge+(1-t)**2*1.97);
      const x=x0+face,y=mix(bottom,top,t)+(.34+seam*.63)*t**5*Math.sin(baseS*.84+.30*along);
      p.push(x,mix(terrainH(x,loc)-.65,y,progression),-loc);
      const arr=[.57,.85,1.04,.79,.54],wet=.59+.41*smooth(.025,.56,t);
      const hue=tone*arr[f]*wet*(.91+.13*Math.sin(t*36.+baseS*.037));
      col.push(.92*hue,.97*hue,1.02*hue);uv.push(loc*.238,y*.236+.08*Math.sin(loc*.19));
      if(k<layers&&f<4){const a=start+k*5+f;idx.push(a,a+5,a+1,a+1,a+5,a+6);}
    }
    // Close the irregular lip against the sampled hillside so exposed joints never hang in open air.
    const edgeStart=start+layers*5;
    for(let f=0;f<=4;f++){
      const k=edgeStart+f,x=p[3*k],z=p[3*k+2],h=p[3*k+1],sg=west?-1:1;
      for(let v=0;v<3;v++){
        const xx=x+sg*[0,3.5,10.5][v],yy=v===0?h:v===1?h+.27:terrainH(xx,-z)+.22;
        p.push(xx,yy,z);uv.push(xx*.23,-z*.23);col.push(.76,.83,.70);
      }
      if(f){const b=p.length/3-6;idx.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4);}
    }
    baseS=endS;
  }
  mesh(geometry(p,col,idx,uv),striatedRock);
}
for(let s=2711;s<2970;s+=27){cliffBank(s,Math.min(2970,s+27),true);cliffBank(s,Math.min(2970,s+27),false);}

// Compound maple branches use individually drawn lobed leaves, with lit edges and a darker interior.
function mapleSpray(seed,colors){
  const cn=document.createElement('canvas');cn.width=cn.height=256;
  const c=cn.getContext('2d'),r=rng(seed);
  function leaf(x,y,angle,scale){
    const k=Math.floor(r()*colors.length);
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale*.88);
    c.beginPath();c.moveTo(0,4.1);
    for(let j=0;j<15;j++){
      const a=-2.8+j*.4,rad=j%2===0?(6.3+5.4*Math.cos(a*.62)):(2.3+1.4*Math.cos(a*.75));
      c.lineTo(Math.sin(a)*rad,-Math.cos(a)*rad);
    }
    c.closePath();c.fillStyle=colors[k];c.fill();c.restore();
  }
  for(let j=0;j<23;j++){
    let a=j*2.399963+.40*r(),reach=39.+Math.sqrt(r())*64.,dx=Math.cos(a),dy=Math.sin(a);
    const x0=119+12*r(),y0=144+9*r();
    c.lineWidth=.6+r();c.strokeStyle='rgba(74,50,28,.85)';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+dx*reach*.54,y0+dy*reach*.54-5,x0+dx*reach,y0+dy*reach);c.stroke();
    for(let k=0;k<24;k++){const u=.17+.83*r();leaf(x0+dx*reach*u+(r()-.5)*28.,y0+dy*reach*u+(r()-.5)*22.,r()*TAU,.58+r()*.65);}
  }
  return canvasTex(cn);
}
const mapleInk=[
 ['#782b18','#af3e18','#df621e','#ef8d2f','#f9af50','#bc491b'],
 ['#8e561b','#bd741c','#e5a326','#f5c34c','#e8ba51','#a96522'],
 ['#3e5028','#5d6829','#7c812b','#9f9532','#aaa742','#455b32'],
 ['#743022','#a93423','#cc3d21','#e5522b','#ea693c','#8e291a']
];
const mapleMats=mapleInk.map((pal,i)=>{
  const t=mapleSpray(7259+i*538,pal);
  return new T.MeshLambertMaterial({map:t,alphaTest:.31,side:T.DoubleSide,color:0xffe9c8,
    emissive:0xffffff,emissiveMap:t,emissiveIntensity:.15});
});
const branchWood=mat('#53483b',{map:tex.timber,roughness:.91});
function maplePrototype(seed){
  const r=rng(seed),g=new T.Group(),p=[],col=[],uv=[],idx=[];
  const head=V((r()-.5)*1.2,4.6,(r()-.5)*.8);
  rod(g,branchWood,[0,-.27,0],[head.x*.35,2.23,head.z*.30],.235,.16);
  rod(g,branchWood,[head.x*.35,2.23,head.z*.30],head.toArray(),.16,.077);
  function spray(mid,w,h,theta,tilt,value){
    const k=p.length/3,across=V(Math.cos(theta),0,Math.sin(theta)).multiplyScalar(w*.5);
    const up=V(-Math.sin(theta)*tilt,1,Math.cos(theta)*tilt).normalize().multiplyScalar(h*.5);
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const pos=mid.clone().addScaledVector(across,u).addScaledVector(up,v);
      p.push(pos.x,pos.y,pos.z);uv.push((u+1)/2,(v+1)/2);col.push(value,value*(.93+.06*r()),value*.93);
    }
    idx.push(k,k+2,k+1,k,k+3,k+2);
  }
  for(let j=0;j<13;j++){
    const a=j*2.399963+.42*r(),u=.48+.50*j/12;
    const start=head.clone().multiplyScalar(u),side=V(Math.cos(a),0,Math.sin(a)),limb=2.4+2.0*r();
    const kink=start.clone().addScaledVector(side,limb*.48).add(V(0,.81+.83*r(),0));
    const end=kink.clone().addScaledVector(side,limb*.57).add(V(0,.63+1.0*r(),0));
    rod(g,branchWood,start.toArray(),kink.toArray(),.113,.064);rod(g,branchWood,kink.toArray(),end.toArray(),.065,.027);
    for(let n=0;n<5;n++){
      const aa=a+(n-2)*.54,base=kink.clone().lerp(end,.22+.70*r());
      const tip=base.clone().add(V(Math.cos(aa)*(1.0+r()),.27+.65*r(),Math.sin(aa)*(1.0+r())));
      rod(g,branchWood,base.toArray(),tip.toArray(),.031,.012);
      for(let k=0;k<3;k++){
        const center=base.clone().lerp(tip,.36+.63*r()).add(V((r()-.5)*.91,(r()-.5)*.44,(r()-.5)*.91));
        spray(center,1.20+.97*r(),.81+1.06*r(),aa+k*1.06,(r()-.5)*1.34,.64+.36*smooth(2.5,6.2,center.y));
      }
    }
  }
  const leafMesh=mesh(geometry(p,col,idx,uv),mapleMats[0],g);
  return {g,leafMesh};
}
const mapleTemplates=[maplePrototype(244),maplePrototype(524),maplePrototype(1286)];
for(const m of mapleMats)m.vertexColors=true;
function autumnTree(x,y,s,f,color,seed){
  const template=mapleTemplates[seed%3],o=template.g.clone(true);
  o.children[o.children.length-1].material=mapleMats[color];
  o.scale.set(f*(.91+.08*Math.sin(seed)),f,f);o.rotation.y=seed*2.39996;
  o.position.set(x,y,-s);layer.add(o);
}
for(let i=0;i<215;i++){
  const s=2696+gorgeRandom()*267,west=i%5!==0,dist=10.5+gorgeRandom()**1.22*18.;
  const x=west?westWallX(s)-dist:roadX(s)+14.8+dist;
  const color= Math.floor((fractal(s*.041,x*.048)*13+i%4))%4;
  autumnTree(x,terrainH(x,s)-.13,s,.58+gorgeRandom()*1.00,color,i);
}
for(const [s,side,col,f] of [[2497,1,2,1.35],[2518,1,0,1.32],[2551,1,1,1.35],[2570,1,3,1.42],[2638,1,0,1.28],[2662,1,1,1.4],[2715,1,0,1.42],[2743,1,3,1.15],[2759,-1,1,.95],[2790,1,0,.68],[2860,1,2,1.42],[2919,1,0,1.36],[2936,-1,1,1.58]]){
  const x=roadX(s)+side*((s>=2700?10.5:6.3)+.65*f);autumnTree(x,terrainH(x,s)-.14,s,f,col,Math.floor(s));
}
for(let i=0;i<75;i++){
  const a=TAU*gorgeRandom(),r=22.+17.*gorgeRandom(),x=castleX+r*Math.cos(a),s=castleStation+r*Math.sin(a);
  const y=terrainH(x,s);
  if(y>castleBase-2.||Math.abs(x-roadX(s))<6.2)continue;
  autumnTree(x,y-.21,s,.36+.61*gorgeRandom(),[2,0,2,1,3][i%5],i+371);
}
const emeraldCurrent=new T.ShaderMaterial({side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,
 fragmentShader:`varying vec3 wp;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
 void main(){
    vec2 p=wp.xz;float waves=fb(p*vec2(.48,1.35)+vec2(tm*.07,-tm*.31)),rip=fb(p.yx*vec2(.37,1.18)+vec2(-tm*.16,tm*.19));
    float crest=sin(p.y*2.6+p.x*1.15+tm*1.23+4.1*waves);
    vec2 st=clamp(rr.xy/rr.w+vec2(waves-.5,rip-.5)*.012+vec2(.0013,.0010)*crest,vec2(.001),vec2(.999));
    vec3 reflection=texture2D(refl,st).rgb;float rim=pow(1.-abs(normalize(cameraPosition-wp).y),2.);
    float sand=fb(vec2(p.x*.16,p.y*.067)),threads=abs(sin(p.x*3.8+p.y*.63+waves*7.5));
    vec3 pool=mix(vec3(.006,.066,.057),vec3(.014,.22,.155),smoothstep(.22,.79,sand));
    pool+=vec3(.023,.059,.028)*pow(threads,16.)*(.2+.8*sand);
    gl_FragColor=vec4(mix(pool,reflection,.22+.55*rim)+vec3(.045,.075,.058)*smoothstep(.55,.78,rip),1.);
 }`});
continuationMaterials.add(emeraldCurrent);
flatRibbon(2696,2982,s=>westWallX(s)-4.3,s=>roadX(s)-4.03,basaltPoolY,emeraldCurrent);
const cascadeVeil=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:gorgeClock},
 vertexShader:`varying vec2 st;varying vec3 location;void main(){st=uv;vec4 v=vec4(position,1.);
 #ifdef USE_INSTANCING
   v=instanceMatrix*v;
 #endif
 location=(modelMatrix*v).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(location,1.);}`,
 fragmentShader:`varying vec2 st;varying vec3 location;uniform float clock;`+shaderNoise+`
 void main(){
   float lane=fb(vec2(st.x*17.+.9*sin(st.y*11.+clock*1.2),st.y*2.7+clock*1.0)+location.z*.037);
   float thread=fb(vec2(st.x*71.+lane*1.9,st.y*9.+clock*4.4));
   float lace=fb(vec2(st.x*16.0+1.3*thread,st.y*35.+clock*13.8));
   float edge=smoothstep(0.,.12,st.x)*smoothstep(0.,.12,1.-st.x);
   float holes=smoothstep(.23,.66,lane*.54+thread*.33+lace*.13);
   float fall=1.-st.y,travel=sqrt(max(.001,fall)),phase=travel*7.5-clock*.99;
   float braid=fb(vec2(st.x*12.+1.25*sin(phase+st.x*9.),phase*3.));
   float fleck=fb(vec2(st.x*82.+braid*4.,travel*89.-clock*12.1));
   float strands=smoothstep(.30,.65,thread*.41+braid*.42+lane*.17);
   float windEdge=smoothstep(.015,.13,min(st.x,1.-st.x)-fall*.073*(braid-.25));
   float waterAlpha=windEdge*(.036+.84*holes)*(.26+.71*strands+.12*lace);
   waterAlpha*=mix(.86+.12*fleck,.26+1.12*fleck,smoothstep(.48,1.,fall));if(waterAlpha<.045)discard;
   vec3 tint=mix(vec3(.095,.24,.25),vec3(.98,1.04,.97),.21+.55*holes+.18*strands);gl_FragColor=vec4(tint,waterAlpha);
 }`});
const sprayDisk=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
 uniforms:{clock:gorgeClock},vertexShader:cascadeVeil.vertexShader,
 fragmentShader:`varying vec2 st;uniform float clock;`+shaderNoise+`
 void main(){vec2 q=st*2.-1.;float r=length(q);float cloud=fb(q*5.3+vec2(.3*clock,0.));
 float ring=.5+.5*cos(46.*r-clock*4.+cloud*7.);float k=(1.-smoothstep(.07,.96,r))*(.2+.61*cloud+.19*ring);
 gl_FragColor=vec4(vec3(.62,.86,.77),k*.79);}`});
function buildWaterfall(s,width,proj,seed){
  const top=lipHeight(s,true)+.18,x=westWallX(s),p=[],uv=[],idx=[],n=32,m=8;
  for(let v=0;v<=n;v++)for(let i=0;i<=m;i++){
    const q=v/n,a=i/m,reach=1.05+proj*(1.-Math.exp(-5.0*q))+.44*Math.sin(4.4*a+seed)*smooth(.03,.67,q);
    const z=-s+(a-.5)*width*(.66+.54*q)+q*.61*Math.sin(5.*q+seed)+.37*q*Math.sin(4.6*a+seed);
    p.push(westWallX(-z)+reach+.095*Math.sin(2.*q+i*.69),mix(lipHeight(-z,true)+.20,basaltPoolY+.033,q**1.36),z);
    uv.push(a,1.-q);
    if(i<m&&v<n){let k=v*(m+1)+i;idx.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2);}
  }
  mesh(geometry(p,null,idx,uv),cascadeVeil);
  const pool=part(layer,plane,sprayDisk,x+proj,basaltPoolY+.085,-s,width*2.81,width*2.43,1);
  pool.rotation.x=-Math.PI/2;
}
buildWaterfall(cataractStation,5.53,5.58,1);buildWaterfall(cataractStation+9.3,3.18,4.97,2);
buildWaterfall(2775.5,1.04,1.52,3);
// The bridge is a continuous laminated timber arch. The near abutment stands beyond the roadway.
const bridgePaint=mat('#b74121',{roughness:.58}),bridgeShadow=mat('#662e21',{map:tex.timber,roughness:.77});
const bridgeCopper=mat('#62675a',{metalness:.59,roughness:.55}),bridgeGold=mat('#ad8950',{metalness:.57,roughness:.39});
const sBridge=footbridgeStation,westFoot=westWallX(sBridge)-2.7,eastFoot=roadX(sBridge)+12.7;
const bridgeSpan=eastFoot-westFoot;
function archPoint(u,side,offset){
 const x=mix(westFoot,eastFoot,u),s=sBridge+(u-.5)*12.1+side;
 const crown=4.*u*(1.-u), y=roadY(sBridge)+8.7+5.25*crown+.82*u;
 return [x,y+offset,-s];
}
function bridgeMember(parent,material,a,b,width,height){
 const v=V(...b).sub(V(...a)),o=box(parent,material,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,width,height,v.length()+.035);
 o.quaternion.setFromUnitVectors(V(0,0,1),v.normalize());return o;
}
const uprights=32;
for(let i=0;i<uprights;i++){
 const u=i/uprights,v=(i+1)/uprights;
 for(const sd of [-1,1]){
   for(const [height,thick,deep,material] of [[-.06,.25,.49,bridgePaint],[-.53,.25,.34,bridgeShadow],[-.79,.20,.23,bridgePaint],[.54,.10,.13,bridgePaint],[1.10,.16,.14,bridgePaint]]){
     bridgeMember(layer,material,archPoint(u,sd*1.64,height),archPoint(v,sd*1.64,height),thick,deep);
   }
   if(i%2===0||i===uprights-1){
     const foot=archPoint(u,sd*1.64,-.32),cap=archPoint(u,sd*1.64,1.30);
     bridgeMember(layer,bridgePaint,foot,cap,.145,.145);
     const fin=oval(layer,bridgeCopper,cap[0],cap[1]+.076,cap[2],.14,.136,.14);
     fin.rotation.y=u*3.1;
   }
   if(i%4===0)bridgeMember(layer,bridgeShadow,archPoint(u,sd*1.63,-.76),archPoint(v,sd*1.63,-.10),.14,.14);
 }
 for(const j of [0,1,2]){const q=mix(u,v,(j+.5)/3);bridgeMember(layer,smokedBoard,archPoint(q,-1.68,.028),archPoint(q,1.68,.028),bridgeSpan/uprights/3-.022,.105);}
}
for(const u of [.035,.17,.84,.97]){
 const [x,y,z]=archPoint(u,0,-.64);
 if(Math.abs(x-roadX(-z))<5.3)continue;
 const level=terrainH(x,-z),base=group(layer,x,0,z,-.20);
 if(y>level+1.0){
   stoneBastion(base,level-1.,Math.min(y-.95,level+3.15),2.24,2.12,1.74,1.55,1010+Math.floor(100*u));
   const foot=Math.min(y-.95,level+3.15);
   for(const side of [-1,1]){
     box(base,bridgePaint,0,(foot+y)/2,1.18*side,.38,y-foot,.38);
     rod(base,bridgePaint,[0,foot,side*1.18],[0,y-.2,-side*1.18],.106);
   }
   box(base,bridgeShadow,0,y-.12,0,1.09,.38,3.88);
 }
}
for(const u of [0,1]){
 const pt=archPoint(u,0,.12),xx=pt[0],ss=-pt[2];
 for(let sgn of [-1,1]){
   const end=archPoint(u,sgn*1.67,1.50);
   box(layer,bridgePaint,end[0],end[1]-.79,end[2],.27,1.63,.27);
   oval(layer,bridgeGold,end[0],end[1]+.12,end[2],.19,.21,.19);
 }
}
// Ferns grow in pockets below the rock where the blades catch green light off the pool.
const fernSkin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function fernCrown(seed){
 const r=rng(seed),p=[],c=[],idx=[];
 for(let f=0;f<10;f++){
   const a=f*2.39996+r()*.22,len=.52+.80*r(),sway=V(Math.cos(a),0,Math.sin(a)),cross=V(-Math.sin(a),0,Math.cos(a));
   const point=u=>sway.clone().multiplyScalar(len*u).add(V(0,.05+len*(Math.sin(u*2.11)*.53+.09*u),0));
   for(let j=0;j<13;j++){
     const u=(j+.6)/14.,a0=point(u),rib=(.095+.085*len)*Math.sin(u*Math.PI)**.68+.015;
     for(const side of [-1,1]){
       const n=p.length/3,tip=a0.clone().addScaledVector(cross,rib*side).addScaledVector(sway,.067+.053*len);
       for(const q of [a0,a0.clone().addScaledVector(sway,.034),tip]){p.push(q.x,q.y,q.z);c.push(.045+.024*r(),.106+.094*u+.031*r(),.028+.038*u);}
       idx.push(n,n+1,n+2);
     }
   }
 }return geometry(p,c,idx);
}
const fernTypes=[fernCrown(312),fernCrown(633),fernCrown(111)];
for(let i=0;i<730;i++){
 const s=2696+gorgeRandom()*258,sign=gorgeRandom()<.58?-1:1,dx=sign*(halfWidth(s)+.17+gorgeRandom()**2*2.8);
 const x=roadX(s)+dx,y=terrainH(x,s);
 if(y<basaltPoolY+.45)continue;
 const size=.41+.83*gorgeRandom();let o=part(layer,fernTypes[i%3],fernSkin,x,y-.026,-s,size,size,size);
 o.rotation.y=i*2.04;
}
for(let i=0;i<50;i++){
 const s=2715+i*4.22,side=-1,x=roadX(s)+side*(halfWidth(s)+.30),y=terrainH(x,s);
 if(i%9===3||y<basaltPoolY+1.8)continue;
 const a=V(x,y+.70,-s),s2=s+4.18,x2=roadX(s2)+side*(halfWidth(s2)+.29),y2=terrainH(x2,s2);
 const pose=group(layer,x,y,-s);rod(pose,branchWood,[0,-.25,0],[.055,1.06,.034],.09,.07);
 if(i%9!==2)rod(layer,smokedBoard,a.toArray(),[x2,y2+.68,-s2],.058,.053);
}
// Fractured shelves trail off under the surface. Smaller faces catch highlights inside the falls' plunge pools.
function readScanBuffer(encoded,Typed){
  const raw=atob(encoded),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return new Typed(bytes.buffer);
}
const scanLibrary={};
for(const [name,models] of Object.entries(window.ROCK_SCANS)){
  const surface=mat('#b1b2a3',{map:tex['scan_'+name+'_albedo'],normalMap:tex['scan_'+name+'_n'],
    normalScale:new T.Vector2(.85,.85),roughness:.72,side:T.DoubleSide});
  scanLibrary[name]=models.map(model=>{
    const geo=new T.BufferGeometry();
    for(const [field,key,dim] of [['position','p',3],['normal','n',3],['uv','uv',2]])
      geo.setAttribute(field,new T.BufferAttribute(readScanBuffer(model[key],Float32Array),dim));
    geo.setIndex(new T.BufferAttribute(readScanBuffer(model.i,Uint32Array),1));
    return {geo,surface,size:model.size};
  });
}
function scannedForm(record,x,y,s,w,h,d,yaw){
 const o=part(layer,record.geo,record.surface,x,y,-s,w/record.size[0],h/record.size[1],d/record.size[2]);
 o.rotation.y=yaw;return o;
}
const wetRocks=scanLibrary.rock_moss_set_01;
for(let j=0;j<86;j++){
  const s=2741+gorgeRandom()*193.,x=westWallX(s)+3.3+12.*gorgeRandom()**1.62;
  if(fractal(x*.12,s*.082)<.49)continue;
  const f=.58+gorgeRandom()**1.8*2.78,m=wetRocks[j%wetRocks.length];
  const o=scannedForm(m,x,basaltPoolY-f*.33,s,1.56*f,1.01*f,1.88*f,s*.052+gorgeRandom()*1.42);
  o.rotation.z=gorgeRandom()*.15-.06;
}
// Outcrops follow zones of joint failure. Several strata remain unbroken beside the waterfall.
for(const west of [true,false]){
  for(let j=0;j<64;j++){
    const s=2727+gorgeRandom()*204.,ridge=fractal(s*.054,west?9.3:2.4);
    if(ridge<.43 || (west&&s>2839&&s<2860))continue;
    const h=lipHeight(s,west)-(west?basaltPoolY:roadY(s));
    const y=(west?basaltPoolY:roadY(s))+h*(j%4===0?.40:-.067);
    const face=scanLibrary[j%3===0?'rock_face_02':'rock_face_01'][0];
    const breadth=(8.+12.*gorgeRandom())*(j%4===0?.71:1.);
    const x=west?westWallX(s)-1.0:roadX(s)+12.9;
    const o=scannedForm(face,x,y,s,breadth,h*(.34+.41*gorgeRandom()),5.+5.9*gorgeRandom(),(west?1:-1)*Math.PI/2+.31*(gorgeRandom()-.5));
    o.rotation.z=(west?1:-1)*(.02+.19*gorgeRandom());
  }
}
for(let j=0;j<58;j++){
  const s=2484+gorgeRandom()*237,x=roadX(s)+(j%3===0?1:-1)*(halfWidth(s)+1.1+2.8*gorgeRandom()),y=terrainH(x,s);
  if(y<moatLevel+.35)continue;
  const f=.41+gorgeRandom()**1.8*1.59;
  scannedForm(wetRocks[j%6],x,y-.38*f,s,f*1.58,f,f*1.36,j*.83);
}
// A broken foundation follows the actual spur below the keep instead of separate round rocks.
for(let j=0;j<31;j++){
  const a=TAU*(j+.6)/31,r=24.+6.3*gorgeRandom(),x=castleX+Math.cos(a)*r,s=castleStation+Math.sin(a)*r;
  const y=terrainH(x,s);if(y>castleBase-1.7||Math.abs(x-roadX(s))<8.4)continue;
  const f=2.6+2.9*gorgeRandom();
  scannedForm(scanLibrary[j%3?'rock_face_01':'rock_face_02'][0],x,y-.56*f,s,1.69*f,1.20*f,1.34*f,Math.PI/2+a);
}
const plumeMat=new T.ShaderMaterial({uniforms:{clock:gorgeClock},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:cascadeVeil.vertexShader,fragmentShader:`varying vec2 st;uniform float clock;`+shaderNoise+`
 void main(){vec2 q=(st-.5)*2.;float field=fb(vec2(q.x*4.4+clock*.19,q.y*3.6-clock*.36));
 float rim=1.-smoothstep(.15,1.,length(q*vec2(.92,1.06))+.32*(.49-field));
 float a=rim*rim*smoothstep(.28,.65,field)*.23;gl_FragColor=vec4(.72,.88,.86,a);}
 `});
for(let j=0;j<31;j++){
 const s=cataractStation+(j%2?9.3:0)+(gorgeRandom()-.5)*5.8;
 const x=westWallX(s)+5.15+4.35*gorgeRandom(),h=1.5+3.6*gorgeRandom();
 const o=part(layer,plane,plumeMat,x,basaltPoolY+h*.33,-s,2.6+h,h,1);
 o.rotation.y=gorgeRandom()*TAU;
}
