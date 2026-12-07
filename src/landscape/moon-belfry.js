// A natural gallery carries the road through the ridge. The inner and outer skins share both portals and a skylight.
const moonRandom=rng(607193),bellStation=2410.8,bellX=roadX(bellStation)-15.4;
const bellGround=terrainH(bellX,bellStation)+.41;
const caveStart=2282,caveEnd=2325.6;
const galleryStone=mat('#dfdfd3',{side:T.DoubleSide,roughness:.77,vertexColors:true});
galleryStone.onBeforeCompile=shader=>{
  shader.uniforms.stoneMap={value:tex.granodiorite};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 strataPoint;')
    .replace('#include <project_vertex>',`vec4 pv=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      pv=instanceMatrix*pv;
    #endif
    strataPoint=(modelMatrix*pv).xyz;
    #include <project_vertex>`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 strataPoint;uniform sampler2D stoneMap;\n'+shaderNoise)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=strataPoint,n=normalize(cross(dFdx(p),dFdy(p))),q=abs(n)+.0001;q/=dot(q,vec3(1.));
      vec3 mineral=q.x*texture2D(stoneMap,p.zy*.36).rgb+q.y*texture2D(stoneMap,p.xz*.36).rgb+q.z*texture2D(stoneMap,p.xy*.36).rgb;
      vec2 u=vec2(p.x*.63+p.z*.57,p.y);
      float broad=fb(u*.38), striation=fb(u*vec2(1.7,.41)),grain=fb(u*7.9);
      float seams=abs(sin(p.y*2.04+p.x*.74+p.z*.16+3.75*broad+1.14*striation));
      float split=(1.-smoothstep(.025,.17,seams))*smoothstep(.34,.67,striation);
      float qz=(1.-smoothstep(.02,.10,abs(sin(p.y*1.02+p.z*.30+4.7*broad))))*smoothstep(.42,.69,grain);
      float chipped=fb(u*vec2(1.42,2.13)+vec2(striation,broad)*2.9);
      vec3 rock=(vec3(.086,.112,.127)+mineral*.64)*(.35+.94*broad+.39*striation+.22*grain)*(.64+.74*chipped)*(1.-.40*split);
      rock=mix(rock,vec3(.54,.57,.51),.44*qz);
      vec3 moss=vec3(.101,.176,.091)*(.68+.63*striation+.28*grain);
      diffuseColor.rgb=mix(rock,moss,vColor.g*.87*smoothstep(.33,.62,broad));
    `);
};
const ringSteps=42,alongSteps=34;
function cavernPoint(row,col,outer){
  const u=row/alongSteps,a=Math.PI*col/ringSteps;
  const lip=(1.-smooth(0,.20,u))*1.70*(Math.sin(2*a+.7)+.60*Math.sin(3*a+.3))+
    smooth(.83,1,u)*1.8*Math.cos(a*2.6+1.4);
  const s=mix(caveStart,caveEnd,u)+lip,rock=fractal(row*.109+14,col*.152);
  const breadth=5.02+1.10*rock+.64*Math.sin(u*6.7+.51)*Math.cos(a)+.27*Math.sin(3*a+u*3.3);
  const gap=7.10+1.22*rock+.67*Math.sin(u*8.4+a);
  const side=outer?breadth+6.50+3.2*rock:breadth;
  const h=outer?gap+4.7+2.5*rock:gap;
  const bedding=.33*Math.sin(4.70*a+row*.42)+.21*Math.sin(9.13*a-row*.29)+.53*(noise(row*.59,col*.48)-.5);
  const x=roadX(s)+Math.cos(a)*(side+bedding)+.48*Math.sin(2*a+u*7)*Math.sin(a);
  const y=roadY(s)-.88+Math.pow(Math.sin(a),.72)*(h+bedding)+.35*Math.sin(5*a+.42*row);
  return [x,y,-s];
}
{
  const pos=[],cols=[],index=[];
  function vert(pt,moss){pos.push(...pt);cols.push(.75,moss,.67);return pos.length/3-1;}
  const rowSize=ringSteps+1,skinSize=(alongSteps+1)*rowSize;
  for(let side=0;side<2;side++)for(let row=0;row<=alongSteps;row++)for(let col=0;col<=ringSteps;col++){
    vert(cavernPoint(row,col,side),side?.57+.33*noise(row*.23,col*.18):.035);
  }
  function edge(row,col,dr,dc){
    const a=row*rowSize+col,b=(row+dr)*rowSize+col+dc;
    index.push(a,b,b+skinSize,a,b+skinSize,a+skinSize);
  }
  for(let row=0;row<alongSteps;row++)for(let col=0;col<ringSteps;col++){
    const sideLight=row>=18&&row<26&&col>=28&&col<37;
    const hole=sideLight||(row>=14&&row<19&&col>=13&&col<21);
    if(!hole)for(let side=0;side<2;side++){
      const n=row*rowSize+col+side*skinSize;
      if(side)index.push(n,n+1,n+rowSize+1,n,n+rowSize+1,n+rowSize);
      else index.push(n,n+rowSize+1,n+1,n,n+rowSize,n+rowSize+1);
    }
    if(row===0||row===alongSteps-1)edge(row===0?0:alongSteps,col,0,1);
    if(row===14&&col>=13&&col<21)edge(row,col,0,1);
    if(row===19&&col>=13&&col<21)edge(row,col,0,1);
    if(col===13&&row>=14&&row<19)edge(row,col,1,0);
    if(col===21&&row>=14&&row<19)edge(row,col,1,0);
    if((row===18||row===26)&&col>=28&&col<37)edge(row,col,0,1);
    if((col===28||col===37)&&row>=18&&row<26)edge(row,col,1,0);
  }
  mesh(geometry(pos,cols,index),galleryStone,layer);
}
const moonMoss=mat('#70845b',{map:tex.granodiorite,roughness:.92});
const slateBoulder=mat('#9c9990',{map:tex.granodiorite,roughness:.85});
for(let j=0;j<510;j++){
  const s=2259+moonRandom()*95,sd=j%2?1:-1,d=sd*(halfWidth(s)+.85+moonRandom()**1.3*11.8);
  const x=roadX(s)+d,y=terrainH(x,s),size=.28+moonRandom()**1.71*1.59;
  const inPass=s>caveStart-6&&s<caveEnd+5;
  if(inPass&&Math.abs(d)>5.75&&Math.abs(d)<8.5)continue;
  const b=part(layer,rocks[j%4],j%5?slateBoulder:moonMoss,x,y-.21*size,-s,size*1.39,size*.77,size*(.81+moonRandom()*.95));
  b.rotation.y=j*2.4;
  if(!inPass&&j%4===0)part(layer,rocks[j%4],moonMoss,x,y+.18*size,-s,size*1.11,.37*size,size*1.21).rotation.y=b.rotation.y;
}
const portalSlabs=rocks.map(g=>{
  const copy=g.clone(),count=g.attributes.position.count,c=new Float32Array(count*3);
  for(let i=0;i<count;i++)c.set([.72,.20,.68],i*3);
  copy.setAttribute('color',new T.BufferAttribute(c,3));return copy;
});
// Broken ribs join the portal faces to the bank at the foot of each wall.
for(const [side,end] of [[0,caveStart],[1,caveEnd]]){
  for(let j=0;j<64;j++){
    const a=j/63*Math.PI, row=side?alongSteps:0, col=Math.round(a/Math.PI*ringSteps);
    if(Math.sin(a)>.48)continue;
    const inn=cavernPoint(row,col,0),out=cavernPoint(row,col,1),w=.31+.49*moonRandom();
    const q=inn.map((n,i)=>mix(n,out[i],w)),size=.48+moonRandom()*1.25;
    const b=part(layer,portalSlabs[j%4],galleryStone,q[0],q[1],q[2]+(side?-.09:.09),size*1.53,size*.79,size*.65);
    b.rotation.z=.24*Math.sin(a*3.1);b.rotation.y=moonRandom()*TAU;
  }
}
// The rice-straw cord is plaited around a catenary, with a pair of ties at the stone anchors.
const sacredStraw=[mat('#bbaa7b',{roughness:.96}),mat('#92815d',{roughness:.92}),mat('#d0b780',{roughness:.86})];
const cordS=2281.3,cordX=roadX(cordS),cordY=roadY(cordS);
function cordPoint(u,angle=0){
  return [cordX+(u-.5)*12.2,cordY+5.94-.87*Math.sin(Math.PI*u)+.045*Math.cos(angle),-cordS+.39*(u-.5)+.045*Math.sin(angle)];
}
for(let strand=0;strand<3;strand++){
  const pts=[];for(let j=0;j<=114;j++)pts.push(cordPoint(j/114,j/114*TAU*18+strand*TAU/3));
  pipe(layer,sacredStraw[strand],pts,.043,178);
}
for(let j=0;j<8;j++){
  const q=cordPoint(.12+.108*j);
  if(j%2===0){paperFold(layer,q[0],q[1]-.04,q[2]+.05,1.07,.19*Math.sin(j));continue;}
  for(let k=0;k<9;k++)rod(layer,sacredStraw[k%3],[q[0]+.022*Math.sin(k),q[1]-.01,q[2]+.023*Math.cos(k)],
    [q[0]+.085*Math.sin(k),q[1]-.37-.09*Math.cos(k),q[2]+.079*Math.cos(k)],.018,.004);
}
const ledgeGlow=mat('#ffc87c',{emissive:'#f4a44e',emissiveIntensity:1.19});
for(const [i,s] of [2285.3,2293.8,2302.2,2314.5,2321.4].entries()){
  const side=i%3===0?1:-1, x=roadX(s)+side*(halfWidth(s)+.65),y=roadY(s)+.23;
  const g=group(layer,x,y,-s,axis(s));
  box(g,slateBoulder,0,.13,0,.66,.27,.55);
  box(g,waterTimber,0,.32,0,.35,.09,.33);
  box(g,ledgeGlow,0,.53,0,.208,.36,.20);
  for(const sd of [-1,1])rod(g,bronze,[sd*.134,.36,0],[sd*.134,.74,0],.015);
  box(g,waterTimber,0,.77,0,.37,.063,.36);
}
// Tall cryptomeria have fluted trunks, a separate upper crown and roots that meet the grade at their tips.
for(let sd of [-1,1])for(let row=0;row<3;row++){
  for(let s=2327+row*2.8+moonRandom()*3;s<2495;s+=6.7+moonRandom()*5.4){
    const offset=sd*(halfWidth(s)+1.8+row*7.8+moonRandom()*4.6);
    if(sd<0 && s>2374&&s<2434 && Math.abs(offset)<29)continue;
    const x=roadX(s)+offset,y=terrainH(x,s),f=1.28+moonRandom()*.76,k=Math.floor(moonRandom()*4),angle=moonRandom()*TAU;
    const tall=f*(.99+.23*moonRandom());
    part(layer,trunks[k],barkSurface,x,y-.05,-s,f,tall,f).rotation.y=angle;
    part(layer,cedarForms[k],forestMaterial,x,y+5.46*tall,-s,1.44*f,1.38*tall,1.44*f).rotation.y=angle+.38;
    if(row===0){
      for(let k=0;k<6;k++){
        const a=angle+k*TAU/6+.22*moonRandom(),reach=(1.04+.71*moonRandom())*f;
        const xx=x+Math.cos(a)*reach,zz=-s+Math.sin(a)*reach,ey=terrainH(xx,-zz);
        if(Math.abs(xx-roadX(-zz))<halfWidth(-zz)+.14)continue;
        rod(layer,stageLip,[x+.31*f*Math.cos(a),y+.68*f,-s+.31*f*Math.sin(a)],
          [x+.64*reach*Math.cos(a),mix(y,ey,.60)+.12*f,-s+.64*reach*Math.sin(a)],.23*f,.119*f);
        rod(layer,moonMoss,[x+.64*reach*Math.cos(a),mix(y,ey,.60)+.12*f,-s+.64*reach*Math.sin(a)],[xx,ey-.07,zz],.121*f,.021*f);
      }
    }
  }
}
for(let j=0;j<192;j++){
  const s=2264+moonRandom()*253,sd=j%3>0?1:-1,x=roadX(s)+sd*(23+moonRandom()*54),y=terrainH(x,s),f=.92+moonRandom()*1.5;
  part(layer,cedarForms[j%5],forestMaterial,x,y-.06,-s,f,1.20*f,f).rotation.y=moonRandom()*TAU;
}
// The forest floor changes from tufted gravel to fern fans and black wet stone.
function fernFan(seed){
  const r=rng(seed),g=plantBuilder();
  for(let j=0;j<11;j++){
    const a=j*2.4+r()*.59,len=.44+r()*.58,h=.30+.39*r();let last=V(0,0,0);
    for(let k=1;k<=8;k++){
      const u=k/8,q=V(Math.cos(a)*len*u,h*Math.sin(u*2.12),Math.sin(a)*len*u);
      g.stick(last,q,.010*(1-.62*u),.007*(1-.61*u),'#7c8653',3);
      for(let side of [-1,1]){
        const w=(.052+.16*Math.sin(u*Math.PI))*(1.-.42*u),az=a+side*1.01;
        g.blade(q,V(w*Math.cos(az),.036-u*.046,w*Math.sin(az)),w*.20,['#54734d','#6c8355','#85915f'][(j+k)%3],.25);
      }
      last=q;
    }
  }return g.finish();
}
const fernForms=[197,348,159,871].map(fernFan);
for(let j=0;j<245;j++){
  const row=moonRandom()*alongSteps,col=5+moonRandom()*32;
  if((row>12&&row<21&&col>11&&col<23)||(row>16&&row<28&&col>26))continue;
  const q=cavernPoint(row,col,1),size=.48+moonRandom()*.73;
  part(layer,fernForms[j%4],forestMaterial,q[0],q[1]-.08,q[2],size,size,size).rotation.y=moonRandom()*TAU;
  if(j%19===0)part(layer,pineForms[j%5],forestMaterial,q[0],q[1]-.45,q[2],.51,.68,.53).rotation.y=j*.86;
}
for(let j=0;j<1320;j++){
  const s=2247+moonRandom()*252,sd=j%2?1:-1,d=sd*(halfWidth(s)+.32+moonRandom()**1.61*14.);
  if(s>caveStart-1.6&&s<caveEnd+1.6&&Math.abs(d)<11)continue;
  if(sd<0&&s>2397&&s<2420&&d<-8&&d>-23)continue;
  const x=roadX(s)+d,y=terrainH(x,s),f=.49+.95*moonRandom();
  part(layer,fernForms[j%4],forestMaterial,x,y-.043,-s,f,f*.90,f).rotation.y=moonRandom()*TAU;
}
// Open-sided timber framing leaves the cast bell, its lip and the suspended wooden striker visible from the road.
const bellTurn=1.06, belfry=group(layer,bellX,bellGround,-bellStation,bellTurn);
const hinokiPosts=mat('#bba37f',{map:tex.timber,roughness:.70});
const smokedPosts=mat('#80654e',{map:tex.timber,roughness:.72});
const agedCopper=mat('#577167',{roughness:.64,metalness:.43,side:T.DoubleSide});
const copperSeam=mat('#718379',{roughness:.56,metalness:.42});
const bronzeBell=mat('#799083',{roughness:.54,metalness:.57});
const raisedBronze=mat('#a7a285',{roughness:.47,metalness:.60});
const bellLip=mat('#646c5c',{roughness:.48,metalness:.64});
bronzeBell.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 bellP;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nbellP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 bellP;\n'+shaderNoise)
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=vec2(atan(bellP.x,bellP.z)*2.7,bellP.y);float patina=fb(p*vec2(3.7,1.8));
     float grain=fb(p*28.);diffuseColor.rgb*=.70+.44*grain;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.207,.165),.56*smoothstep(.44,.73,patina));
    `);
};
box(belfry,sill,0,-1.40,0,9.63,2.84,7.37);
for(let row=0;row<4;row++)for(let j=0;j<11;j++){
  const x=-4.61+j*.892+(row%2)*.14;
  box(belfry,j%4?slateBoulder:moonMoss,x,-1.62+row*.45,3.69,.84,.43,.28);
}
box(belfry,slateBoulder,0,.055,0,9.85,.22,7.56);
for(let j=0;j<30;j++)box(belfry,hinokiPosts,(j-14.5)*.299,.225,0,.293,.123,6.72);
for(let x of [-3.60,3.60])for(let z of [-2.54,2.54]){
  box(belfry,slateBoulder,x,.40,z,.87,.35,.78);
  const topX=x*.95,topZ=z*.94;
  rod(belfry,hinokiPosts,[x,.56,z],[topX,4.86,topZ],.28,.213);
  for(const sign of [-1,1])rod(belfry,smokedPosts,[x*.976,3.54,z*.966],[topX+.68*sign,4.60,topZ],.119);
  for(let k=0;k<3;k++)box(belfry,k===1?smokedPosts:hinokiPosts,topX,4.64+.14*k,topZ,.65+k*.26,.152,.57+k*.21);
}
for(const side of [-1,1]){
  box(belfry,smokedPosts,0,4.77,side*2.43,8.44,.36,.34);
  box(belfry,hinokiPosts,side*3.50,4.86,0,.35,.39,6.24);
  box(belfry,hinokiPosts,side*2.04,5.06,0,.27,.31,6.84);
  for(let j=0;j<3;j++)box(belfry,smokedPosts,side*(1.70+j*.67),4.9,2.56,.15,.44,.39);
}
box(belfry,smokedPosts,0,4.72,0,8.26,.49,.49);
box(belfry,hinokiPosts,0,4.99,0,8.54,.14,.58);
// Battened copper roof with a raised ridge and small upturned corners.
{
  const baseY=5.15,halfW=5.41,halfD=4.31,ridge=2.56;
  for(let face=0;face<4;face++){
    const p=[],ix=[],col=[],rows=8,steps=26;
    function at(u,v){
      let x,z;
      if(face<2){x=u*mix(ridge,halfW,v);z=(face===0?1:-1)*v*halfD;}
      else{x=(face===2?1:-1)*mix(ridge,halfW,v);z=u*v*halfD;}
      return [x,baseY+2.18*(1.-v)**1.68+.35*Math.pow(Math.abs(u),5)*v*v,z];
    }
    for(let r=0;r<=rows;r++)for(let c=0;c<=steps;c++){
      const u=2*c/steps-1,v=r/rows; p.push(...at(u,v));
      col.push(.74,.82,.75);const k=r*(steps+1)+c;if(r&&c)ix.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1);
    }
    mesh(geometry(p,col,ix),agedCopper,belfry);
    for(let c=0;c<=steps;c++){
      const u=c/steps*2-1,points=[];for(let r=0;r<=8;r++){const q=at(u,r/8);q[1]+=.018;points.push(q);}
      pipe(belfry,copperSeam,points,.018,12);
    }
    const rim=[];for(let c=0;c<=14;c++)rim.push(at(c/7-1,1));
    pipe(belfry,smokedPosts,rim,.112,24);
  }
  rod(belfry,copperSeam,[-2.85,7.35,0],[2.85,7.35,0],.12);
  for(let j=-8;j<=8;j++)box(belfry,hinokiPosts,j*.542,5.03,0,.114,.18,7.92);
}
const bellProfile=[[.72,.07],[.96,.06],[1.05,.10],[1.10,.19],[1.07,.29],[1.015,.35],[.955,.59],[.917,1.11],[.88,1.75],[.85,2.04],[.79,2.17],[.62,2.29],[.36,2.35],[.11,2.35]];
const bellRise=1.30;
const casting=mesh(new T.LatheGeometry(bellProfile.map(([r,y])=>new T.Vector2(r,y)),72),bronzeBell,belfry);casting.position.y=bellRise;
function castRib(radius,y,tube,m=raisedBronze){
  const g=mesh(new T.TorusGeometry(radius,tube,7,64),m,belfry);g.rotation.x=Math.PI/2;g.position.y=bellRise+y;
}
for(const [radius,y,thick] of [[1.07,.14,.051],[1.054,.258,.026],[.998,.412,.025],[.948,.76,.018],[.902,1.50,.029],[.868,2.009,.030],[.81,2.145,.046]])castRib(radius,y,thick);
for(let sector=0;sector<4;sector++){
  const base=sector*Math.PI*.50;
  for(let j=0;j<5;j++)for(let k=0;k<4;k++){
    const a=base+(j-2)*.120,y=1.59+k*.11,r=.889-.025*k/3;
    oval(belfry,raisedBronze,r*Math.sin(a),bellRise+y,r*Math.cos(a),.049,.052,.049);
  }
  for(const sd of [-1,1]){
    const a=base+sd*.421;
    rod(belfry,raisedBronze,[Math.sin(a)*.925,bellRise+.96,Math.cos(a)*.925],
      [Math.sin(a)*.864,bellRise+2.03,Math.cos(a)*.864],.020);
  }
}
for(const a of [Math.PI*.50,Math.PI*1.50,0]){
  const disc=group(belfry,.956*Math.sin(a),bellRise+.85,.956*Math.cos(a),a);
  oval(disc,raisedBronze,0,0,0,.246,.246,.047);
  for(let k=0;k<12;k++){const theta=k/12*TAU;const o=oval(disc,bellLip,.138*Math.sin(theta),.138*Math.cos(theta),.037,.039,.083,.017);o.rotation.z=-theta;}
  oval(disc,raisedBronze,0,0,.064,.092,.092,.031);
}
for(const sx of [-1,1]){
  const loop=mesh(new T.TorusGeometry(.244,.072,8,30),bellLip,belfry);
  loop.position.set(sx*.12,3.84,0);loop.rotation.y=sx*.27;
  rod(belfry,bronze,[sx*.17,4.04,0],[sx*.17,4.48,0],.045);
}
const bellMove=group(scene),pendulum=group(bellMove,2.53,4.40,.00);
const logY=-2.24,woodGrail=mat('#a39275',{map:tex.timber,roughness:.82});
rod(pendulum,woodGrail,[-1.17,logY,0],[1.22,logY,0],.175,.16);
for(const x of [-.76,.77])for(const sd of [-1,1])
  rod(pendulum,sacredStraw[1],[x,0,sd*.22],[x,logY+.065,sd*.109],.028);
for(const x of [-.81,-.72,.72,.81]){
  const hoop=mesh(new T.TorusGeometry(.169,.019,6,20),sacredStraw[0],pendulum);hoop.rotation.y=Math.PI/2;hoop.position.set(x,logY,0);
}
for(const sd of [-1,1])shoreLamp(belfry,sd*3.91,.29,2.79,1.05);
// The approach walk cuts across the grassy bank and follows the elevation of its two landings.
const pathTop=V(0,0,4.04).applyAxisAngle(V(0,1,0),bellTurn).add(V(bellX,bellGround+.18,-bellStation));
const pathS=bellStation-3.70,pathX=roadX(pathS)-halfWidth(pathS)-.48,pathY=terrainH(pathX,pathS);
for(let j=0;j<15;j++){
  const u=j/14,xx=mix(pathX,pathTop.x,u),zz=mix(-pathS,pathTop.z,u),yy=mix(pathY+.04,pathTop.y,u);
  const tread=box(layer,j%3===0?slateBoulder:sill,xx,yy-.25,zz,1.81,.50,.69);
  tread.rotation.y=Math.atan2(pathTop.x-pathX,pathTop.z+pathS);
  if(j===3||j===11)stoneLamp(layer,xx-.25,yy-.06,zz+1.21,.69);
}
const caveLamp=new T.SpotLight(0xffe4a9,76,21,.66,.83,1.66);
caveLamp.castShadow=false;scene.add(caveLamp,caveLamp.target);
const bellLamp=new T.SpotLight(0xffdfaf,58,23,.90,.83,1.57);
bellLamp.castShadow=false;scene.add(bellLamp,bellLamp.target);
function strikeAngle(t,at){
  const u=t-at;
  if(u<-.94||u>2.8)return 0;
  if(u<-.30)return .191*smooth(-.94,-.30,u);
  if(u<0)return mix(.191,-.157,smooth(-.30,0,u));
  return -.157*Math.cos(u*6.15)*Math.exp(-1.78*u)*(1.-smooth(2.31,2.8,u));
}
function updateBellWay(t,globalZ,s,inside){
  caveLamp.visible=inside>.001;
  if(caveLamp.visible){
    caveLamp.position.set(roadX(s),roadY(s)+1.04,globalZ-s-.68);
    caveLamp.target.position.set(roadX(s+10),roadY(s+10)+.82,globalZ-s-10);
    caveLamp.intensity=76*inside;
  }
  bellMove.visible=s>2203&&s<2575;bellLamp.visible=s>2270&&s<2536;
  if(bellLamp.visible){
    bellLamp.position.set(bellX+3.61,bellGround+3.05,globalZ-bellStation+4.06);
    bellLamp.target.position.set(bellX,bellGround+2.40,globalZ-bellStation);
  }
  if(bellMove.visible){
    bellMove.position.set(bellX,bellGround,globalZ-bellStation);bellMove.rotation.y=bellTurn;
    const sec=t%lapSeconds;pendulum.rotation.z=strikeAngle(sec,395.4)+strikeAngle(sec,401.2);
  }
}
