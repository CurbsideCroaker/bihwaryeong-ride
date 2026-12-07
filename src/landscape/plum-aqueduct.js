// The outlet from the baths follows the west bank, running below the masonry crossing.
const aqueductRand = rng(918341);
const riverThaw = new T.ShaderMaterial({
  uniforms: wetShader, vertexShader: wetVert, side: T.DoubleSide,
  fragmentShader: `varying vec3 wp;varying vec2 st;uniform float tm;`+shaderNoise+`
  void main(){
    float time=tm*.64;
    float ripple=fb(vec2(wp.x*1.25,wp.z*.68+time));
    float crease=fb(vec2(wp.x*2.51+ripple*1.4,wp.z*.41+time*1.61));
    float glint=smoothstep(.55,.74,crease);
    float fres=pow(1.-max(.0,normalize(cameraPosition-wp).y),2.);
    float rocks=1.-smoothstep(.05,.82,abs(sin((wp.z+2.3*ripple)*.161)));
    float lace=smoothstep(.42,.70,ripple+.23*crease)*rocks;
    vec3 water=mix(vec3(.033,.131,.134),vec3(.19,.34,.32),.56*ripple+.35*fres);
    water+=vec3(.13,.16,.15)*glint*fres;
    water=mix(water,vec3(.60,.68,.61),.36*lace);
    gl_FragColor=vec4(mix(water,vec3(.46,.46,.44),.24*(1.-exp(-.000024*dot(wp-cameraPosition,wp-cameraPosition)))),1.);
  }`
});
continuationMaterials.add(riverThaw);
{
  const vertices=[], indices=[], uv=[];
  for(let i=0;i<=146;i++){
    const s=1837+i*1.64;
    const center=roadX(s)-23+2.0*Math.sin(s*.067),half=13.3+1.52*Math.sin(s*.045);
    for(let j=0;j<3;j++){
      vertices.push(center+(j-1)*half,aquaStreamY(s)+.02,-s);
      uv.push(j*.5,i/146);
      if(i&&j){const k=i*3+j;indices.push(k-4,k,k-1,k-4,k-3,k);}
    }
  }
  mesh(geometry(vertices,null,indices,uv),riverThaw,layer);
}
const dampStone=mat('#625e52',{map:tex.granodiorite,roughness:.65});
const mossStone=mat('#77806a',{map:tex.granodiorite,roughness:.90});
for(let i=0;i<228;i++){
  const s=1851+aqueductRand()*196, d=-11.9-aqueductRand()*25.4;
  const x=roadX(s)+d, water=aquaStreamY(s), y=terrainH(x,s), size=.27+aqueductRand()**2*1.56;
  const submerged=y<water;
  if(submerged && i%3===1)continue;
  const rock=part(layer,rocks[i%4],i%3?dampStone:mossStone,x,Math.max(y-size*.32,water-.36*size),-s,size*1.70,size*(.47+.35*aqueductRand()),size);
  rock.rotation.y=aqueductRand()*TAU;
  if(s<1918 && i%4===1)part(layer,rocks[i%4],snowWhite,x,rock.position.y+.27*size,-s,size*1.13,.18*size,size*.84).rotation.y=rock.rotation.y;
}
// A skew crossing puts the side elevation in view well before the rider passes under the high arch.
const archS=1951, archAngle=.46, archGroup=group(layer,roadX(archS),roadY(archS),-archS,archAngle);
const span=11.8, archRadius=4.89, springLine=2.63, channelBed=8.63, aqueductDepth=3.45;
const wornBrick=mat('#dbc5a9',{roughness:.80,side:T.DoubleSide});
wornBrick.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 masonryPoint;')
    .replace('#include <project_vertex>',`vec4 masonryVertex=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      masonryVertex=instanceMatrix*masonryVertex;
    #endif
    masonryPoint=(modelMatrix*masonryVertex).xyz;
    #include <project_vertex>`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 masonryPoint;\n'+shaderNoise)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=masonryPoint;vec2 hz=vec2(.896*p.x-.444*p.z,.444*p.x+.896*p.z);
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      float x=abs(n.x*.896-n.z*.444)>.72?hz.y:hz.x;
      vec2 mm=vec2(x,p.y);float course=floor(mm.y/.225);
      vec2 grid=vec2(mm.x/.513+mod(course,2.)*.5,mm.y/.225);
      vec2 seam=min(fract(grid),1.-fract(grid))*vec2(.513,.225);
      float grain=fb(mm*3.1),variation=hh(floor(grid));
      float brick=smoothstep(.006,.024,min(seam.x,seam.y)+.013*(grain-.5));
      float wash=fb(mm*vec2(.51,.143));
      vec3 clay=mix(vec3(.203,.079,.050),vec3(.63,.295,.151),.21+.57*variation+.16*grain);
      clay*=.73+.49*grain;clay=mix(clay,vec3(.168,.174,.12),.47*smoothstep(.5,.82,wash));
      diffuseColor.rgb*=mix(vec3(.42,.36,.297)*(.69+.37*grain),clay,brick);
    `);
};
const archTrim=['#a8775e','#aa7356','#af8467','#946752','#b48668'].map(c=>mat(c,{roughness:.82,map:tex.granodiorite}));
const paleCoping=mat('#a59881',{map:tex.granodiorite,roughness:.76});
const deepMoss=mat('#565947',{map:tex.granodiorite,roughness:.92});
function extrudeArch(shape,depth){
  return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:26});
}
const wallProfile=new T.Shape();
wallProfile.moveTo(-span/2,springLine);wallProfile.lineTo(-archRadius,springLine);
wallProfile.absarc(0,springLine,archRadius,Math.PI,0,true);
wallProfile.lineTo(span/2,springLine);wallProfile.lineTo(span/2,channelBed);
wallProfile.lineTo(-span/2,channelBed);wallProfile.closePath();
const wallPiece=extrudeArch(wallProfile,aqueductDepth);
const archBlocks=[];
const stonesPerRing=23;
for(let i=0;i<stonesPerRing;i++){
  const a=i*Math.PI/stonesPerRing+.004,b=(i+1)*Math.PI/stonesPerRing-.004;
  const crown=i===11,edge=archRadius+(crown?.71:.54),inner=archRadius-(crown?.08:.02);
  const stone=new T.Shape();stone.moveTo(inner*Math.cos(a),springLine+inner*Math.sin(a));
  stone.absarc(0,springLine,inner,a,b,false);stone.lineTo(edge*Math.cos(b),springLine+edge*Math.sin(b));
  stone.absarc(0,springLine,edge,b,a,true);stone.closePath();
  archBlocks.push(extrudeArch(stone,crown?.20:.13));
}
for(let j=-5;j<=1;j++){
  const xx=j*span;
  part(archGroup,wallPiece,wornBrick,xx,0,-aqueductDepth/2,1,1,1);
  for(const side of [-1,1]){
    for(let k=0;k<stonesPerRing;k++){
      part(archGroup,archBlocks[k],archTrim[(k*7+21+j)%5],xx,0,side<0?-aqueductDepth/2-.13:aqueductDepth/2,1,1,1);
    }
    box(archGroup,paleCoping,xx,channelBed+.04,side*(aqueductDepth/2+.045),span,.21,.25);
    box(archGroup,wornBrick,xx,channelBed+.54,side*(aqueductDepth/2-.105),span,.83,.32);
    box(archGroup,paleCoping,xx,channelBed+.99,side*(aqueductDepth/2-.105),span,.15,.45);
  }
}
for(let j=-5;j<=2;j++){
  const xx=(j-.5)*span,foot=-13.5,thickness=span-2*archRadius;
  box(archGroup,wornBrick,xx,(springLine+foot)/2,0,thickness,springLine-foot,aqueductDepth);
  box(archGroup,paleCoping,xx,springLine-.01,0,thickness+.42,.28,aqueductDepth+.39);
  for(const sd of [-1,1]){
    box(archGroup,wornBrick,xx,.5*(springLine+foot),sd*(aqueductDepth/2+.08),.84,springLine-foot,.17);
    box(archGroup,deepMoss,xx,-3.78,sd*aqueductDepth/2,thickness+.30,.42,.52);
    box(archGroup,paleCoping,xx,channelBed+1.04,sd*(aqueductDepth/2-.1),.65,.20,.58);
  }
}
// Along the warm outlet, plum buds sit directly on angular older wood and short fruiting spurs.
function plumSpecimen(seed,red){
  const r=rng(seed),tree=plantBuilder(),verts=[],tones=[],ids=[];
  const palette=(red?['#cd7289','#b74d72','#e29bad','#cb6a88']:['#eee2d2','#ead5ce','#f4ebe1','#dcc3c1']).map(c=>new T.Color(c));
  const bend=r()*TAU,lean=.30+r()*1.05,height=.77+r()*.47;
  const trunk=[0,1,2,3,4].map(i=>{
    const u=i/4;
    return V(lean*u*Math.sin(bend+2.5*u)+.25*Math.sin(i*1.73)*u,
      height*[0,.91,1.67,2.42,3.11][i],lean*u*Math.cos(bend+1.9*u));
  });
  for(let i=1;i<trunk.length;i++)tree.stick(trunk[i-1],trunk[i],.33-i*.038,.28-i*.038,'#51463b',9);
  function blossom(q,size){
    const idx=verts.length/3,angle=r()*TAU,tilt=r()*.78-.39;
    const col=palette[Math.floor(r()*palette.length)];
    verts.push(q.x,q.y+.018,q.z);tones.push(.89,.61,.26);
    for(let k=0;k<10;k++){
      const a=angle+k*Math.PI/5, w=size*(k%2?.56:1.),dx=Math.cos(a)*w,dz=Math.sin(a)*w;
      verts.push(q.x+dx,q.y+tilt*dx+dz*.86,q.z+dz*.63);
      tones.push(col.r,col.g,col.b);ids.push(idx,idx+k+1,idx+1+(k+1)%10);
    }
  }
  const armCount=11+Math.floor(r()*8), spread=.68+r()*.74;
  for(let j=0;j<armCount;j++){
    const a=bend+j*2.40+r()*.89,base=trunk[1+Math.floor(r()*4)],d=(1.08+r()*1.69)*spread;
    const joint=base.clone().add(V(d*.60*Math.cos(a),.30+r()*.39,d*.60*Math.sin(a)));
    const tip=joint.clone().add(V(d*.48*Math.cos(a+.40),.48+r()*.74,d*.48*Math.sin(a+.40)));
    tree.stick(base,joint,.128,.065,'#564637',7);tree.stick(joint,tip,.067,.036,'#624c3b',7);
    for(let k=0;k<7;k++){
      const u=(k+.4)/7,root=joint.clone().lerp(tip,u),az=a+(k%2?1:-1)*(.38+r()*.73),lng=.58+r()*.87;
      const end=root.clone().add(V(lng*Math.cos(az),.53+r()*.71,lng*Math.sin(az)));
      tree.stick(root,end,.029,.007,'#715341',5);
      for(let l=0;l<12;l++){
        const q=root.clone().lerp(end,(l+.40*r())/12);
        q.x+=(r()-.5)*.12;q.z+=(r()-.5)*.12;
        blossom(q,.051+.066*r());if(l%3===0)blossom(q.clone().add(V(.051,.049,-.024)),.049+r()*.048);
      }
    }
  }
  return [tree.finish(),geometry(verts,tones,ids)];
}
const plumForms=Array.from({length:10},(_,i)=>plumSpecimen(22067+i*136,i%2===0));
function orchardTree(s,d,size,form,yaw){
  const x=roadX(s)+d,y=terrainH(x,s);
  for(const g of plumForms[form])part(layer,g,forestMaterial,x,y-.045,-s,size,size,size).rotation.y=yaw;
}
for(let j=0;j<84;j++){
  const s=1948+aqueductRand()*112,sd=j%4===0?-1:1;
  const d=sd*(4.85+(sd<0?aqueductRand()*3.8:aqueductRand()**1.35*23.));
  if(Math.abs(s-archS)<9.4)continue;
  orchardTree(s,d,.79+aqueductRand()*.82,j%plumForms.length,aqueductRand()*TAU);
}
for(let j=0;j<112;j++){
  const s=1834+aqueductRand()*227,sd=j%3===0?1:-1;
  const d=sd*(sd<0?39+aqueductRand()*36:13+aqueductRand()*40);
  if(sd>0&&s>1956&&d<27)continue;
  const x=roadX(s)+d,y=terrainH(x,s),sc=.94+aqueductRand()*1.25;
  part(layer,cedarForms[j%5],forestMaterial,x,y-.10,-s,sc,sc,sc).rotation.y=aqueductRand()*TAU;
}
// Low woven bamboo fencing beside the orchard leaves the stream visible from the bend.
// Mossy riprap at the bend breaks up the bare cut bank. Each toe is sunk into the grade.
for(let j=0;j<860;j++){
  const s=1852+aqueductRand()*207,near=j%5!==0;
  const d=near?-(6.+aqueductRand()**1.12*7.7):-(31.3+aqueductRand()*15.2);
  const x=roadX(s)+d,y=terrainH(x,s),size=.21+aqueductRand()**1.6*1.04;
  if(y<aquaStreamY(s)-.24)continue;
  const m=part(layer,rocks[j%4],j%4?mossStone:dampStone,x,y-size*.28,-s,size*1.18,size*.61,size*1.51);
  m.rotation.y=aqueductRand()*2.7;m.rotation.z=.13*(near?-1:1);
}
for(let j=0;j<3150;j++){
  const s=1845+aqueductRand()*219,side=j%3? -1:1;
  const d=side*(halfWidth(s)+.22+aqueductRand()**1.55*(side>0?12:10));
  const x=roadX(s)+d,y=terrainH(x,s),size=.55+.86*aqueductRand();
  if(y<aquaStreamY(s)-.08)continue;
  part(layer,tuftGeos[j%8],meadowMat,x,y-.025,-s,size*1.38,size,size).rotation.y=aqueductRand()*TAU;
}
// Three low stone weirs interrupt the current at different angles as the stream rounds the bend.
for(const [w,s] of [1883,1920,1984].entries()){
  for(let j=0;j<29;j++){
    const d=-12.1-j*.67,station=s+.32*j+.75*Math.sin(j*.28+w),x=roadX(station)+d;
    const bed=terrainH(x,station),water=aquaStreamY(station);
    if(bed>water+.32)continue;
    const size=.72+.52*aqueductRand();
    part(layer,rocks[j%4],dampStone,x,water-.30+.11*Math.cos(j),-station,size,.55*size,size*1.35).rotation.y=j*.61;
  }
}
// Dormant vines follow individual joints around the damp pier shoulders.
const vineBark=mat('#76614d'),vineLeaves=mat('#77805d',{side:T.DoubleSide});
for(let j=-4;j<2;j++){
  const xx=(j-.5)*span;
  for(let n=0;n<4;n++){
    const sign=n%2?1:-1,offset=aqueductRand()*.65,side=n<2?1:-1;
    let prev=[xx+sign*offset,8.83,side*(aqueductDepth/2+.20)];
    for(let k=0;k<13;k++){
      const frac=(k+1)/13;
      const next=[xx+sign*(offset+.49*Math.sin(frac*7+n)+frac*1.27),8.83-frac*(3.2+.62*n),prev[2]+.009*Math.sin(k)];
      rod(archGroup,vineBark,prev,next,.027*(1.-.55*frac),.021*(1.-.54*frac));
      if(k%3!==0)oval(archGroup,vineLeaves,next[0]+.056,next[1]+.046,next[2],.103,.146,.024).rotation.z=sign*.67;
      prev=next;
    }
  }
}
for(let s=1976;s<2049;s+=4.20){
  const x=roadX(s)+halfWidth(s)+.63,y=terrainH(x,s),q=s+4.20;
  const ex=roadX(q)+halfWidth(q)+.63,ey=terrainH(ex,q);
  rod(layer,smokedCedar,[x,y-.10,-s],[x,y+1.07,-s],.062,.047);
  for(const h of [.33,.83])rod(layer,snowWood,[x,y+h,-s],[ex,ey+h,-q],.043,.035);
  for(let j=0;j<4;j++){
    const u=j*.24, v=u+.22;
    rod(layer,snowWood,[mix(x,ex,u),mix(y,ey,u)+.28,-mix(s,q,u)],[mix(x,ex,v),mix(y,ey,v)+.88,-mix(s,q,v)],.023);
    rod(layer,snowWood,[mix(x,ex,u),mix(y,ey,u)+.88,-mix(s,q,u)],[mix(x,ex,v),mix(y,ey,v)+.28,-mix(s,q,v)],.023);
  }
}
