// Warm mineral water and a narrow cleft in columnar rock give the snowy ridge two distinct horizons.
const springLevel=4.42,snowRng=rng(645185);
const snowWood=mat("#6c5545",{map:tex.timber,roughness:.85});
const smokedCedar=mat("#443e37",{map:tex.timber,roughness:.78});
const snowLime=mat("#bcb6a8",{roughness:.91});
const iceGlass=mat("#abcdda",{roughness:.23,metalness:.13});
const roofFrost=mat("#edf3f3",{roughness:.86,vertexColors:true,side:T.DoubleSide});
const rockFrost=mat("#ffffff",{vertexColors:true,roughness:.89,side:T.DoubleSide});
const postRed=mat("#b34337",{roughness:.65}),snowWhite=mat("#e2ebee",{roughness:.84});
const norenBlue=mat("#394b60",{roughness:.95,side:T.DoubleSide});
const warmWindow=mat("#ffd18d",{emissive:"#fea34d",emissiveIntensity:.44,roughness:.66});
const springWater=new T.ShaderMaterial({side:T.DoubleSide,uniforms:wetShader,vertexShader:wetVert,
  fragmentShader:`varying vec3 wp;varying vec2 st;varying vec4 rr;uniform sampler2D refl;uniform float tm;`+shaderNoise+`
  void main(){
    vec2 p=wp.xz;vec3 v=normalize(cameraPosition-wp);
    float a=fb(p*vec2(.64,1.42)+vec2(tm*.23,-tm*.34));
    float b=fb(p.yx*vec2(1.23,1.91)+vec2(-tm*.21,tm*.26));
    float radial=length(st*2.-1.);
    float ring=sin(radial*102.-tm*3.6+.85*fb(p*.32));
    vec2 q=rr.xy/rr.w+vec2(a-.48,b-.48)*.008+vec2(ring,-ring)*.0009;
    vec3 m=texture2D(refl,clamp(q,vec2(.001),vec2(.999))).rgb;
    vec3 deep=mix(vec3(.043,.245,.231),vec3(.15,.49,.435),a*.63+smoothstep(.36,1.,radial)*.31);
    vec3 c=mix(deep,m,.18+.42*pow(1.-max(.0,v.y),2.1));
    c+=vec3(.097,.124,.111)*smoothstep(.66,.86,b)*(.62+.38*ring);
    float dist=length(wp-cameraPosition);gl_FragColor=vec4(mix(c,vec3(.44,.51,.54),.37*(1.-exp(-.000022*dist*dist))),1.);
  }`});
continuationMaterials.add(springWater);

// Sample the stone in world coordinates, including each individual instance transform.
const iceBasalt=mat("#ffffff",{vertexColors:true,roughness:.84,side:T.DoubleSide});
iceBasalt.onBeforeCompile=shader=>{
 shader.uniforms.mineralMap={value:tex.granodiorite};
 shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 stonePoint;")
   .replace("#include <project_vertex>",`vec4 sp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    sp=instanceMatrix*sp;
   #endif
   stonePoint=(modelMatrix*sp).xyz;
   #include <project_vertex>`);
 shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 stonePoint;uniform sampler2D mineralMap;\n"+shaderNoise)
   .replace("#include <color_fragment>",`#include <color_fragment>
     vec3 pp=stonePoint,n=normalize(cross(dFdx(pp),dFdy(pp)));
     vec3 weight=abs(n)+.0001;weight/=weight.x+weight.y+weight.z;
     vec3 mineral=weight.x*texture2D(mineralMap,pp.zy*.23).rgb+weight.y*texture2D(mineralMap,pp.xz*.23).rgb+weight.z*texture2D(mineralMap,pp.xy*.23).rgb;
     vec2 u=vec2(pp.x*.75+pp.z*.46,pp.y);
     float broad=fb(u*.26),ridges=fb(u*vec2(2.20,.35)),grain=fb(u*4.9);
     float joint=abs(sin(pp.y*1.34+pp.x*.23+pp.z*.15+broad*5.8));
     float crack=smoothstep(.025,.17,abs(fb(u*vec2(.75,.16)+broad)-.48));
     float slab=.43+.65*broad+.22*ridges+.19*grain;
     vec3 granite=(vec3(.127,.148,.155)+mineral*.49)*slab*(.72+.28*crack)*(.75+.25*smoothstep(.05,.22,joint));
     float shelf=(1.-smoothstep(.015,.16,joint))*smoothstep(.43,.64,ridges);
     float cap=smoothstep(.37,.70,vColor.r);
     diffuseColor.rgb=mix(granite,vec3(.65,.75,.80)*(.78+.27*grain),max(cap,.79*shelf));
   `);
};
function frostColumn(seed){
 const random=rng(seed),n=7+(seed%3),p=[],ix=[],col=[];
 const edge=Array.from({length:n},(_,i)=>({a:(i+.10*(random()-.5))/n*TAU,r:.85+random()*.20,t:.77+.20*random()}));
 const append=(pt,c)=>{p.push(...pt);col.push(c.r,c.g,c.b);};
 function point(i,v){const e=edge[i%n],r=e.r*(1.13+.115*Math.sin(v*7.8+i)+.068*Math.sin(v*17.+i*.52)-.29*v*v-.083*Math.exp(-Math.pow((v-.61)/.064,2)));
   return [(Math.sin(e.a)*r+.10*v),v*e.t,Math.cos(e.a)*r-.12*v*v];}
 for(let i=0;i<n;i++){
   const next=(i+1)%n;
   for(let j=0;j<12;j++){
     const v=j/12,w=(j+1)/12,k=p.length/3,base=new T.Color(["#666875","#747985","#545c69","#6b7077"][i%4]).multiplyScalar(.72+.14*random());
     append(point(i,v),base);append(point(next,v),base);append(point(next,w),base.clone().multiplyScalar(1.12));append(point(i,w),base);
     ix.push(k,k+1,k+2,k,k+2,k+3);
   }
   const k=p.length/3,snow=new T.Color('#dce7ed'),a=point(i,1),b=point(next,1);
   for(const q of [[0,.94,-.06],a,b])append(q,snow.clone().multiplyScalar(.84+.14*random()));
   ix.push(k,k+1,k+2);
   const skirt=p.length/3;
   for(const q of [a,b,[b[0],b[1]-.030-random()*.052,b[2]],[a[0],a[1]-.04,a[2]]])
     append([q[0]*1.016,q[1],q[2]*1.016],snow.clone().multiplyScalar(.89));
   ix.push(skirt,skirt+1,skirt+2,skirt,skirt+2,skirt+3);
 }
 return geometry(p,col,ix);
}
const snowColumns=Array.from({length:7},(_,i)=>frostColumn(880+i*271));
for(const side of [-1,1]){
 for(let i=0;i<87;i++){
   const s=1641+snowRng()*96,u=(s-(side<0?1692:1705))/30;
   const rise=Math.exp(-u*u),near=i%3===0,d=side*(halfWidth(s)+(near?4.9:9.8)+snowRng()*(near?3.7:12.8));
   const x=roadX(s)+d,y=terrainH(x,s),radius=(near?1.05:1.65)+snowRng()*1.83;
   const height=2.7+rise*(near?6.3:12.1)+snowRng()*4.1;
   const rock=part(layer,snowColumns[i%7],iceBasalt,x,y-1.67,-s,radius,height,radius*(.86+snowRng()*.36));
   rock.rotation.y=snowRng()*TAU;rock.rotation.z=side*(.015+snowRng()*.08);
   if(near&&rise>.52){
     for(let j=0;j<4;j++){
       const a=j*.72+.33,r=radius*.70,xx=x-side*Math.cos(a)*r,zz=-s+r*Math.sin(a);
       const yy=y-1.67+height*.79;
       rod(layer,iceGlass,[xx,yy,zz],[xx+.03,yy-1.00-snowRng()*1.15,zz+.02],.071+snowRng()*.054,.004);
     }
   }
 }
}
// Talus joins the column feet to the slope. Debris has a wider, flatter section than the standing face.
for(let i=0;i<140;i++){
 const s=1636+snowRng()*100,sd=i%2?-1:1,d=sd*(halfWidth(s)+1.45+snowRng()*11.6);
 const x=roadX(s)+d,y=terrainH(x,s),sc=.32+snowRng()*1.9;
 const f=part(layer,snowColumns[i%7],iceBasalt,x,y-.23*sc,-s,sc*1.32,sc*(.50+snowRng()*.62),sc*1.20);
 f.rotation.y=snowRng()*TAU;f.rotation.z=(snowRng()-.5)*.47;
}
// Separate snow deposits on irregular drooping branches so exposed needles and snow shadow one another.
function snowFir(seed){
 const r=rng(seed),twig=plantBuilder(),p=[],colors=[],indices=[];
 const height=6.0+r()*1.72,top=V(.24,height,-.18);
 twig.stick(V(0,0,0),top,.19,.037,"#675b53",8);
 for(let tier=0;tier<9;tier++){
   const u=tier/9,h=height*(.22+.74*u),arms=6+Math.floor(r()*3);
   for(let n=0;n<arms;n++){
     const a=TAU*(n+r()*.25)/arms+tier*1.83,len=(1-u)*1.51+.24+r()*.39;
     const root=V(.16*u,h,-.11*u),end=root.clone().add(V(Math.cos(a)*len,-.32-len*.15,Math.sin(a)*len));
     twig.stick(root,end,.051*(1-.49*u),.009,"#5e5848",5);
     for(let j=0;j<8;j++){
       const t=(j+1)/9,q=root.clone().lerp(end,t),az=a+(j%2?-.79:.79),w=.16+(1.-t)*.55;
       twig.blade(q,V(Math.cos(az)*w,.07+r()*.12,Math.sin(az)*w),.16*(1-t)+.052,["#304b43","#436258","#536651"][j%3],.53);
     }
     if(r()<.14)continue;
     const base=p.length/3,side=V(-Math.sin(a),0,Math.cos(a)),width=(.17+.16*r())*(1.1-.42*u);
     const pts=[root.clone().lerp(end,.16),root.clone().lerp(end,.42).addScaledVector(side,width),root.clone().lerp(end,.66).addScaledVector(side,width*.82),end.clone(),root.clone().lerp(end,.65).addScaledVector(side,-width*.75),root.clone().lerp(end,.41).addScaledVector(side,-width),root.clone().lerp(end,.50)];
     for(let j=0;j<7;j++){
       const q=pts[j];q.y+=j===6?.17:.051;
       p.push(q.x,q.y,q.z);const c=new T.Color(j===6?"#f1f5f4":"#bfd0d6");colors.push(c.r,c.g,c.b);
     }
     for(let j=0;j<6;j++)indices.push(base+6,base+j,base+(j+1)%6);
   }
 }
 return [twig.finish(),geometry(p,colors,indices)];
}
const firForms=Array.from({length:5},(_,i)=>snowFir(749+i*492));
for(let i=0;i<274;i++){
 const s=1609+snowRng()*236,side=i%3===1?-1:1;
 const d=side*(i<72?halfWidth(s)+2.60+snowRng()*9.3:13.+snowRng()*59),x=roadX(s)+d,y=terrainH(x,s);
 if((s>1719&&s<1825&&side<0&&d>-56)||(s>1757&&s<1824&&side>0&&d<17)||((s>1665&&s<1729)&&Math.abs(d)<18))continue;
 const o=.74+snowRng()*1.02,angle=snowRng()*TAU;
 if(s<1636&&i%3!==0){
   part(layer,cedarForms[i%5],forestMaterial,x,y-.05,-s,o,o,o).rotation.y=angle;continue;
 }
 for(const [j,g] of firForms[i%5].entries())part(layer,g,j===0?forestMaterial:rockFrost,x,y-.05,-s,o,o,o).rotation.y=angle;
}
for(let s=1630,j=0;s<1747;s+=8.4,j++){
 const side=j%3?-1:1,x=roadX(s)+side*(halfWidth(s)+.25),y=terrainH(x,s);
 rod(layer,snowWhite,[x,y-.06,-s],[x,y+1.74,-s],.044,.036);
 for(let k=0;k<2;k++)rod(layer,postRed,[x,y+.88+k*.54,-s],[x,y+1.11+k*.54,-s],.047,.043);
 if(j%3===0)oval(layer,mirrorBronze,x,y+1.76,-s,.073,.056,.073);
}
const spaVents=[];
function mineralSpring(s,d,rx,rz,seed){
 const x=roadX(s)+d,r=rng(seed),p=[],uv=[],index=[],bank=[],bankColors=[],bi=[];
 const shape=a=>1+.10*Math.sin(3*a+seed*.3)+.061*Math.cos(5*a-.33)+.025*Math.sin(9*a+1.2);
 p.push(x,springLevel,-s);uv.push(.50,.50);
 const rings=[.74,.91,1.,1.09,1.24,1.43];
 for(let i=0;i<=84;i++){
   const a=i/84*TAU,f=shape(a),xx=Math.cos(a)*rx*f,zz=Math.sin(a)*rz*f;
   p.push(x+xx,springLevel,-s+zz);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));
   if(i)index.push(0,i+1,i);
   for(let j=0;j<rings.length;j++){
     const rad=rings[j],px=x+xx*rad,station=s-zz*rad,q=fractal(px*.62,station*.53),terrain=terrainH(px,station);
     const y=[springLevel-.66,springLevel-.12,springLevel+.12+q*.12,springLevel+.22+q*.31,mix(springLevel+.27,terrain,.46),terrain-.065][j];
     bank.push(px,y,-station);
     const c=new T.Color(["#559b89","#a5bd91","#cbb78b","#b49977","#cfd5ce","#d9e0e0"][j]).multiplyScalar(.82+q*.35);
     bankColors.push(c.r,c.g,c.b);const k=i*rings.length+j;if(i&&j)bi.push(k-rings.length-1,k-1,k,k-rings.length-1,k,k-rings.length);
   }
 }
 mesh(geometry(p,null,index,uv),springWater,layer);mesh(geometry(bank,bankColors,bi),rockFrost,layer);
 for(let i=0;i<23;i++){
   const a=r()*TAU,b=shape(a)*(1.05+r()*.10),rr=.42+r()*.87;
   const rock=part(layer,rocks[i%4],rockM[i%3],x+Math.cos(a)*rx*b,springLevel+.15,-s+Math.sin(a)*rz*b,rr*1.25,rr*.69,rr);rock.rotation.y=a;
 }
 for(let j=0;j<3;j++){
   const a=(j+.23)*2.095;spaVents.push([x+.38*rx*Math.cos(a),springLevel+.10,-s+.38*rz*Math.sin(a)]);
 }
}
mineralSpring(1763,-25,13.4,16.3,341);
mineralSpring(1793,-20,10.0,13.1,630);
mineralSpring(1818,-34.2,8.4,7.6,170);
function innRoof(parent,w,d,eaves,rise,seed){
 const rngRoof=rng(seed),p=[],colors=[],idx=[];
 for(const side of [-1,1]){
   const row=8,cols=20,base=p.length/3;
   for(let j=0;j<=row;j++)for(let i=0;i<=cols;i++){
     const v=j/row,u=i/cols,z=(u-.5)*2*d,fr=fractal(u*11+seed,v*4.7);
     const x=side*(w*v+.035*v*Math.sin(11*u)),y=eaves+rise*(1-v)+.20+.083*fr+.18*(1-v)*Math.sin(Math.PI*v);
     p.push(x,y,z);
     const c=new T.Color("#f0f2ed").multiplyScalar(.84+.14*fr+.02*Math.cos(u*35));colors.push(c.r,c.g,c.b);
     const k=base+j*(cols+1)+i;if(j&&i)idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
   }
   for(let i=0;i<cols;i++){
     const k=p.length/3,a=base+row*(cols+1)+i,b=a+1;
     for(const [v,h] of [[a,0],[b,0],[b,-.17-.14*rngRoof()],[a,-.19-.12*rngRoof()]]){
       p.push(p[v*3]+side*.018,p[v*3+1]+h,p[v*3+2]);colors.push(.66,.76,.80);
     }idx.push(k,k+1,k+2,k,k+2,k+3);
   }
   box(parent,smokedCedar,side*w,eaves-.055,0,.17,.28,d*2);
   for(let i=0;i<7;i++){
     const z=(rngRoof()-.5)*d*1.82;
     rod(parent,iceGlass,[side*w,eaves-.08,z],[side*w-.02,eaves-.36-rngRoof()*.45,z],.051,.004);
   }
 }
 mesh(geometry(p,colors,idx),roofFrost,parent);
 for(const side of [-1,1]){
   const face=geometry([-w,eaves,side*(d-.10),w,eaves,side*(d-.10),0,eaves+rise,side*(d-.10)],null,[0,1,2]);
   mesh(face,snowWood,parent);
   rod(parent,smokedCedar,[-w,eaves,side*d],[0,eaves+rise,side*d],.088);
   rod(parent,smokedCedar,[0,eaves+rise,side*d],[w,eaves,side*d],.088);
 }
}
function bathBanner(){
 const c=document.createElement('canvas');c.width=192;c.height=224;
 const g=c.getContext('2d');g.fillStyle='#334759';g.fillRect(0,0,c.width,c.height);
 const r=rng(7131);
 for(let i=0;i<5900;i++){g.fillStyle=r()>.5?'rgba(230,224,201,.12)':'rgba(13,30,49,.13)';g.fillRect(r()*192,r()*224,1.1+r()*3,1);}
 g.strokeStyle='#f0e4c9';g.lineWidth=6;
 for(let j=0;j<3;j++){
   const x=71+j*23;g.beginPath();g.moveTo(x,138);g.bezierCurveTo(x-19,119,x+17,107,x+1,82);g.stroke();
 }
 g.beginPath();g.ellipse(95,149,45,13,0,.1,Math.PI-.1);g.stroke();
 const texBanner=canvasTex(c);return mat("#fff9ed",{map:texBanner,roughness:.90,side:T.DoubleSide});
}
const springBanner=bathBanner();
function snowInn(s,offset,yaw,k,scale){
 const x=roadX(s)+offset,y=terrainH(x,s),baseY=Math.max(springLevel+.53,y+.15);
 const g=group(layer,x,baseY,-s,yaw);g.scale.setScalar(scale);
 const w=2.6+.42*(k%3),d=2.51+.32*(k%2),h=3.02+.42*(k%3);
 box(g,stonewall,0,-1.10,0,2*w+.27,2.23,2*d+.20);
 box(g,k%2===0?snowLime:snowWood,0,h*.50,0,w*2,h,d*2);
 for(let side of [-1,1]){
   box(g,smokedCedar,side*(w-.06),h*.5,d+.045,.16,h,.17);
   for(let n=0;n<2;n++){
     const xx=side*(w*.35+n*.64);
     box(g,warmWindow,xx,h*.54,d+.047,.60,1.24,.06);
     box(g,smokedCedar,xx,h*.54,d+.093,.060,1.31,.06);
     for(let row=0;row<4;row++)box(g,smokedCedar,xx,h*.54-.54+row*.36,d+.103,.64,.043,.065);
   }
 }
 for(const sg of [-1,1]){
   for(let j=-2;j<=2;j++){
     const zz=j*d*.35;
     box(g,smokedCedar,sg*(w+.02),h*.49,zz,.12,h,.13);
     if(j%2===0){
       box(g,warmWindow,sg*(w+.065),h*.57,zz,.036,.92,.66);
       for(let b=-1;b<=1;b++)box(g,snowWood,sg*(w+.085),h*.57+b*.31,zz,.045,.035,.70);
     }
   }
   for(let j=0;j<5;j++)box(g,snowWood,sg*(w+.034),.25+j*.16,0,.09,.11,d*2.02);
 }
 for(const yy of [.21,h-.18])box(g,smokedCedar,0,yy,d+.11,w*2+.10,.15,.14);
 box(g,smokedCedar,0,1.04,d+.11,.83,1.98,.14);
 innRoof(g,w+.57,d+.68,h+.19,1.83+.31*(k%3),811+k*39);
 if(k===2||k===5){
   const wing=group(g,-2.16,.05,1.14,Math.PI*.5);
   box(wing,snowWood,0,2.55,0,3.44,5.1,4.51);
   for(let j=-2;j<=2;j++){
     panels(wing,j*.66,4.00,2.28,.61,1.48,j+3);
     box(wing,smokedCedar,j*.76,2.56,2.34,.116,5.23,.155);
   }
   railing(wing,0,2.95,2.73,3.51,true);
   innRoof(wing,2.46,3.09,5.27,1.91,9013+k);
   box(wing,saltWood,0,2.91,2.56,3.75,.20,.96);
   for(const sg of [-1,1])lantern(wing,sg*1.55,2.46,2.58,.57);
 }
 const veranda=group(g,0,.02,d+.5);
 box(veranda,saltWood,0,.11,0,w*2+.36,.21,1.26);
 for(const sg of [-1,1]){
   rod(veranda,snowWood,[sg*(w-.08),.20,.37],[sg*(w-.08),2.52,.37],.081);
   railing(veranda,sg*(w*.68),.2,.51,w*.49,true);
 }
 const hood=box(veranda,smokedCedar,0,2.62,-.18,w*2+.43,.14,1.51);hood.rotation.x=.16;
 const hoodSnow=box(veranda,snowWhite,0,2.74,-.18,w*2+.47,.09,1.55);hoodSnow.rotation.x=.16;
 if(k%2===0){
   const b=part(g,plane,springBanner,0,1.94,d+.23,.86,.94,1);
   rod(g,snowWood,[-.59,2.45,d+.24],[.59,2.45,d+.24],.04);
   for(let side of [-1,1])lantern(g,side*(w-.38),h-.50,d+.47,.65);
 }
}
for(const [k,place] of [[1740,-39,.91,.98],[1751,-45,1.0,1.17],[1763,-47,.95,1.29],[1778,-45,1.13,1.01],[1787,-36,.98,.97],[1803,-38,.93,1.28],[1815,-53,1.08,.96],[1790,10.7,-1.15,.89],[1806,10.4,-.96,.86],[1824,9.2,-.94,.98]].entries()){
 snowInn(place[0],place[1],place[2],k,place[3]);
}
const feederStation=1774,feederX=roadX(feederStation)-35.2;
const springFlume=group(layer,feederX,springLevel+.06,-feederStation,1.02);
for(let i=0;i<12;i++){
 const zz=i*.54,h=.77+.047*i;
 box(springFlume,snowWood,0,h,zz,.61,.13,.59);
 for(const sg of [-1,1])box(springFlume,smokedCedar,sg*.30,h+.15,zz,.095,.35,.57);
 if(i%4===0)for(const sg of [-1,1])box(springFlume,smokedCedar,sg*.23,-.26,zz,.11,2.26,.16);
}
for(let k=0;k<25;k++){
 const s=1739+k*2.88,d=46+3*Math.sin(s*.062),x=roadX(s)-d,y=Math.max(springLevel+.68,terrainH(x,s)+.19);
 const walk=group(layer,x,y,-s,axis(s));
 for(let j=-3;j<=3;j++)box(walk,saltWood,0,.04,j*.40,1.65,.14,.385);
 for(const sg of [-1,1]){box(walk,smokedCedar,sg*.68,-1.38,0,.14,2.89,.15);}
 if(k%2===1){
   rod(walk,smokedCedar,[.72,.06,0],[.72,1.51,0],.072);
   lantern(walk,.72,1.70,0,.43);
 }
}
for(let k=0;k<7;k++){
 const s=1720+k*15.2;
 for(let j=0;j<12;j++){
   const ss=s+snowRng()*12,x=roadX(ss)-55-snowRng()*20,f=.72+snowRng()*.94;
   for(const [n,g] of firForms[(j+k)%5].entries())part(layer,g,n===0?forestMaterial:rockFrost,x,terrainH(x,ss)-.09,-ss,f,f,f).rotation.y=k*.42;
 }
}
for(let s=1740;s<1820;s+=3.32){
 const x=roadX(s)-halfWidth(s)-.16,y=roadY(s);
 if(Math.floor((s-1740)/3.32)%5!==3){
   box(layer,riverStone,x,y+.20,-s,.37,.42,1.89).rotation.y=axis(s);
   box(layer,snowWhite,x,y+.45,-s,.41,.11,1.96).rotation.y=axis(s);
 }
}
// A roofed footbath on the near bank brings the village down to rider height.
const restStation=1804,restX=roadX(restStation)-10.9;
const footbath=group(layer,restX,springLevel+.50,-restStation,.67);
for(const xx of [-2.4,0,2.4])for(const zz of [-1.46,1.46]){
 box(footbath,stonewall,xx,-.94,zz,.63,1.96,.69);
 rod(footbath,snowWood,[xx,.10,zz],[xx,3.16,zz],.12,.106);
 box(footbath,smokedCedar,xx,2.99,zz,.39,.18,.39);
}
box(footbath,saltWood,0,.02,0,5.47,.21,3.64);
box(footbath,riverStone,0,.27,0,3.73,.33,1.29);
const trough=mat("#5a998d",{metalness:.34,roughness:.23});
box(footbath,trough,0,.441,0,3.31,.025,.85);
for(const zz of [-.90,.90])box(footbath,snowWood,0,.65,zz,3.86,.15,.41);
innRoof(footbath,3.08,2.34,3.20,1.48,5613);
for(const xx of [-1.75,1.75])lantern(footbath,xx,2.48,1.73,.69);
for(const xx of [-.56,.0,.56]){
 const curtain=part(footbath,plane,springBanner,xx,2.62,1.68,.54,.86,1);
 curtain.rotation.y=xx*.085;
}
rod(footbath,smokedCedar,[-1.06,3.06,1.68],[1.06,3.06,1.68],.053);
rod(footbath,saltWood,[-1.90,.43,-.03],[-1.90,1.32,-.03],.09);
rod(footbath,saltWood,[-1.90,1.30,-.03],[-1.46,1.19,-.03],.09);
rod(footbath,iceGlass,[-1.46,1.18,-.03],[-1.46,.46,-.03],.043,.029);
for(let i=0;i<8;i++){
 const q=group(footbath,2.65+i*.43,-.04*i,.21);
 box(q,saltWood,0,0,0,.46,.15,1.38);
 if(i%3===0)for(const zz of [-.55,.55])box(q,smokedCedar,0,-1.26,zz,.13,2.60,.17);
}
function weatherParticles(steam){
 const count=steam?104:650,p=[],seeds=[];
 for(let i=0;i<count;i++){
   if(steam)p.push(...spaVents[i%spaVents.length]);else p.push(snowRng()*90,snowRng()*15,snowRng()*86);
   seeds.push(snowRng(),snowRng(),snowRng(),snowRng());
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
 const uniforms={tick:{value:0},strength:{value:0},eyeBase:{value:V(0,0,0)},vertical:{value:700}};
 const vert=steam?`
 float life=fract(seed.x+tick*(.090+.034*seed.z));
 vec3 pt=position+vec3((seed.y-.5)*2.9+life*(1.8+seed.x*1.4)+sin(life*4.+seed.z*8.)*.64,.11+life*(4.7+seed.z*2.0),(seed.w-.5)*2.70+.49*sin(life*5.+seed.y*13.));
 pt.z+=eyeBase.z;alpha=strength*.18*smoothstep(.02,.15,life)*(1.-smoothstep(.58,1.,life));radius=1.15+life*3.25;phase=seed.y*12.+life*1.3;`:`
 vec3 pt;pt.x=eyeBase.x+mod(position.x-eyeBase.x+tick*(.41+.41*seed.z),64.)-32.;
 pt.z=eyeBase.z+mod(position.z-eyeBase.z+tick*.33,68.)-49.;
 pt.y=eyeBase.y+mod(position.y-tick*(.79+.54*seed.y),13.6)-2.3;
 pt.x+=.39*sin(tick*.69+seed.w*17.);float dist=length(pt-cameraPosition);
 alpha=strength*(.23+.37*seed.x)*smoothstep(1.6,6.3,dist)*(1.-smoothstep(28.,45.,dist));
 radius=.012+.026*seed.z;phase=seed.z;`;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
 vertexShader:`attribute vec4 seed;uniform float tick,strength,vertical;uniform vec3 eyeBase;varying float alpha,phase;void main(){float radius;`+vert+`vec4 vp=viewMatrix*vec4(pt,1.);gl_PointSize=clamp(radius*vertical/max(.15,-vp.z),1.,180.);gl_Position=projectionMatrix*vp;}`,
 fragmentShader:steam?`varying float alpha,phase;`+shaderNoise+`void main(){vec2 q=gl_PointCoord*2.-1.;float n=fb(q*2.9+vec2(phase,phase*.27));float edge=1.-smoothstep(.26,1.11,length(q)+.34*(n-.5));gl_FragColor=vec4(.85,.88,.89,alpha*edge*(.34+.68*n));}`:`varying float alpha,phase;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.89,.94,.99,alpha*(1.-smoothstep(.12,.51,d)));}`});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=steam?4:5;scene.add(o);return {o,uniforms};
}
const hotVapor=weatherParticles(true),flurries=weatherParticles(false);
function updateSnowPass(t,globalZ,s,strength){
 flurries.o.visible=strength>.001;
 flurries.uniforms.strength.value=strength;flurries.uniforms.tick.value=t;
 flurries.uniforms.eyeBase.value.set(roadX(s),roadY(s),globalZ-s);
 flurries.uniforms.vertical.value=renderer.domElement.height;
 const visible=zone(s,1680,1736,1828,1865);
 hotVapor.o.visible=visible>.001;hotVapor.uniforms.strength.value=visible;
 hotVapor.uniforms.tick.value=t;hotVapor.uniforms.vertical.value=renderer.domElement.height;
 hotVapor.uniforms.eyeBase.value.set(0,0,globalZ);
}
