// An eroded promontory, measured in metres around the causeway. Its crown, grotto and sea stack
// come from one continuous solid. Taking a difference leaves real surfaces inside the bore.
const gateStation=3505.6,gateRng=rng(610913);
const gateRock=new T.ShaderMaterial({
 side:T.DoubleSide, uniforms:{wall:{value:tex.arch_face},relief:{value:tex.arch_face_n},
    pale:{value:tex.arch_seam},moss:{value:tex.column_moss},clock:gorgeClock},
 vertexShader:`varying vec3 worldP;varying vec3 objP;varying vec3 faceN;
 void main(){vec4 w=modelMatrix*vec4(position,1.);worldP=w.xyz;objP=position;faceN=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 worldP;varying vec3 objP;varying vec3 faceN;
 uniform sampler2D wall,relief,moss,pale;uniform float clock;`+shaderNoise+`
 void main(){
   vec3 p=objP,n=normalize(faceN),weights=pow(abs(n),vec3(3.));weights/=max(.001,weights.x+weights.y+weights.z);
   vec2 yz=vec2(p.z+.29*p.y,p.y*.91-p.z*.18)*.225;
   vec2 xz=p.xz*.244;vec2 xy=vec2(p.x+.26*p.y,p.y*.94-p.x*.19)*.239;
   vec3 mineral=texture2D(wall,yz).rgb*weights.x+texture2D(wall,xz).rgb*weights.y+texture2D(wall,xy).rgb*weights.z;
   vec3 b=texture2D(relief,xy).rgb*weights.z+texture2D(relief,yz).rgb*weights.x+texture2D(relief,xz).rgb*weights.y;
   float detail=(b.g-b.r)*.88;
   vec3 limestone=texture2D(pale,yz*.67+.31).rgb*weights.x+texture2D(pale,xz*.67-.16).rgb*weights.y+texture2D(pale,xy*.67+.27).rgb*weights.z;
   vec3 dampMoss=texture2D(moss,p.xz*.30+vec2(p.y*.13,-p.y*.08)).rgb;
   float strata=p.y*.89+p.x*.162-p.z*.097+1.13*sin(p.x*.18+.16*p.z)+1.91*fb(p.xz*.19);
   float vein=1.-smoothstep(.03,.16,abs(fract(strata*.48)-.5)*2.);
   float broken=fb(vec2(p.x*.36+p.z*.29,p.y*.46));
   float cleft=smoothstep(.26,.73,broken)*vein;
   float quartz=smoothstep(.38,.71,broken+.08*sin(p.y*.72+p.x*.18));
   vec3 patinated=mix(mineral*vec3(1.08,1.05,.92),limestone*vec3(.78,.79,.74),quartz*.58);
   vec3 basalt=.011+patinated*(1.16+.41*broken);
   basalt*=.70+.62*broken+.53*detail;basalt+=limestone*vec3(.44,.32,.23)*cleft;
   float fissure=1.-smoothstep(.014,.067,abs(fract((p.x+p.z*.41+p.y*.14)*.174+broken*.62)-.5));
   basalt*=1.-fissure*smoothstep(.31,.67,broken)*.41;
   float green=smoothstep(.38,.83,n.y+.32*(broken-.48))*smoothstep(.30,.66,broken)*(.27+.68*smoothstep(8.,19.,p.y));
   vec3 plantHue=vec3(.075,.120,.039)*(.46+2.4*dot(dampMoss,vec3(.25,.55,.20)));
   basalt=mix(basalt,plantHue,green*.69);
   float band=1.-smoothstep(-1.48,.93,p.y+.24*sin(p.z*1.4)+broken*.84);
   basalt=mix(basalt,vec3(.032,.048,.043)+basalt*.29,band*.85);
   vec3 sunV=normalize(vec3(-.63,.73,-.29)),eye=normalize(cameraPosition-worldP);
   float nd=max(0.,dot(n,sunV)+detail*.81),skylight=.39+.21*max(0.,n.y)+.13*max(0.,-n.x);
   float deep=(1.-smoothstep(4.,15.,abs(p.z+3505.6)))*(1.-smoothstep(8.,17.,abs(p.x)))*(1.-smoothstep(13.,19.,p.y));
   vec3 col=basalt*(vec3(.71,.90,1.00)*skylight+vec3(1.39,1.04,.65)*nd)*(1.-.45*deep);
   col+=vec3(.028,.042,.039)*band*pow(1.-max(0.,dot(n,eye)),3.);
   float air=smoothstep(47.,205.,distance(cameraPosition,worldP));col=mix(col,vec3(.39,.47,.46),.52*air);
   gl_FragColor=vec4(col,1.);
 }`
});
continuationMaterials.add(gateRock);
function gateBlob(x,y,z,cx,cy,cz,rx,ry,rz,power){
 const px=Math.abs((x-cx)/rx),py=Math.abs((y-cy)/ry),pz=Math.abs((z-cz)/rz);
 return (Math.pow(px**power+py**power+pz**power,1/power)-1)*Math.min(rx,ry,rz);
}
function gateUnion(a,b,k){const h=Math.max(0,1-Math.abs(a-b)/k);return Math.min(a,b)-h*h*k*.25;}
function archField(x,y,s){
 const d=s-gateStation,axisX=roadX(gateStation),px=x-axisX;
 const cross=d+px*.24;
 let body=gateBlob(px,y,cross,3.8,6.5,-.6,30.6,20.7,11.54,3.12);
 body=gateUnion(body,gateBlob(px,y,cross,23.8,6.1,3.72,29.6,24.5,17.20,2.64),5.6);
 body=gateUnion(body,gateBlob(px,y,cross,-21.4,.40,-2.16,15.4,18.2,11.83,2.73),3.6);
 body=gateUnion(body,gateBlob(px,y,cross,-29.2,-3.0,-7.1,12.7,9.2,10.4,2.58),3.12);
 const weather=(fractal(px*.126+y*.043,cross*.105-y*.071)-.50)*3.55;
 const fracture=(fractal(px*.316-y*.20,cross*.364+y*.217)-.5)*1.23;
 const seam=.23*Math.cos(y*1.17+px*.31-cross*.16+7.7*weather)+.22*Math.sin(y*.64-px*.26+cross*.19);
 body+=weather+fracture+seam;
 const tx=x-roadX(s)+1.00+1.49*Math.sin((d+2.0)*.071),ty=y-(roadY(s)+2.75);
 const mouth=1.0+smooth(1.6,19.7,Math.abs(d))*.23;
 const width=(tx<0?9.55:8.0)*mouth;
 const sh=9.12+(tx<0?1.28:0)+.95*Math.sin(d*.139+.40);
 const cut=(Math.pow(Math.abs(tx/width)**2.52+Math.abs(ty/sh)**2.52,1/2.52)-1)*8.0;
 const joint=Math.max(0.,1.-Math.abs(tx+3.4+.39*d)/3.15)*Math.max(0.,1.-Math.abs(d+5.)/11.);
 return Math.max(body,-cut+.56*weather+1.02*fracture-.21*seam+1.23*joint);
}
// March each signed tetrahedron with shared vertices. A gradient at each vertex keeps the inner
// roof lit continuously through the opening and gives the crowns the correct normal at every angle.
function erodedMesh(bounds,step,sample){
 const [x0,x1,y0,y1,s0,s1]=bounds,nx=Math.ceil((x1-x0)/step)+1,ny=Math.ceil((y1-y0)/step)+1,ns=Math.ceil((s1-s0)/step)+1,plane=nx*ny;
 const vals=new Float32Array(plane*ns),pos=[],norm=[],ix=[],intersections=new Map();
 for(let k=0;k<ns;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)vals[k*plane+j*nx+i]=sample(x0+i*step,y0+j*step,s0+k*step);
 const corner=[0,1,nx+1,nx,plane,plane+1,plane+nx+1,plane+nx],
   tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
 function edge(a,b){
   const lo=Math.min(a,b),hi=Math.max(a,b),key=lo*vals.length+hi;
   if(intersections.has(key))return intersections.get(key);
   const t=vals[a]/(vals[a]-vals[b]),x=x0+mix(a%nx,b%nx,t)*step,y=y0+mix(Math.floor(a/nx)%ny,Math.floor(b/nx)%ny,t)*step,
     s=s0+mix(Math.floor(a/plane),Math.floor(b/plane),t)*step,q=.19;
   const vx=sample(x+q,y,s)-sample(x-q,y,s),vy=sample(x,y+q,s)-sample(x,y-q,s),vz=sample(x,y,s-q)-sample(x,y,s+q),mag=Math.hypot(vx,vy,vz)||1;
   const index=pos.length/3;pos.push(x,y,-s);norm.push(vx/mag,vy/mag,vz/mag);intersections.set(key,index);return index;
 }
 function tri(a,b,c){
   const ai=a*3,bi=b*3,ci=c*3,ax=pos[bi]-pos[ai],ay=pos[bi+1]-pos[ai+1],az=pos[bi+2]-pos[ai+2],
   bx=pos[ci]-pos[ai],by=pos[ci+1]-pos[ai+1],bz=pos[ci+2]-pos[ai+2];
   const agree=(ay*bz-az*by)*norm[ai]+(az*bx-ax*bz)*norm[ai+1]+(ax*by-ay*bx)*norm[ai+2];
   ix.push(a,agree<0?c:b,agree<0?b:c);
 }
 for(let k=0;k<ns-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
   const origin=k*plane+j*nx+i,neg=vals[origin]<0;
   if(corner.every(d=>(vals[origin+d]<0)===neg))continue;
   for(const tet of tets){
     const inn=[],out=[];
     for(const c of tet){const v=origin+corner[c];(vals[v]<0?inn:out).push(v);}
     if(!inn.length||!out.length)continue;
     if(inn.length===2){const a=edge(inn[0],out[0]),b=edge(inn[0],out[1]),c=edge(inn[1],out[1]),d=edge(inn[1],out[0]);tri(a,b,c);tri(a,c,d);}
     else{const one=inn.length===1?inn:out,three=inn.length===1?out:inn;tri(edge(one[0],three[0]),edge(one[0],three[1]),edge(one[0],three[2]));}
   }
 }
 const gm=new T.BufferGeometry();gm.setAttribute('position',new T.Float32BufferAttribute(pos,3));gm.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 gm.setIndex(ix);gm.computeBoundingSphere();return gm;
}
const gateAxis=roadX(gateStation);
mesh(erodedMesh([gateAxis-45,gateAxis+58,-10,35,gateStation-30,gateStation+29],.83,archField),gateRock);
function gateRoof(x,s,field,ceiling){
 for(let y=ceiling;y>-2.1;y-=.59){
   if(field(x,y,s)<=0){let lo=y,hi=y+.60;for(let k=0;k<6;k++){let q=.5*(lo+hi);if(field(x,q,s)<=0)lo=q;else hi=q;}return (lo+hi)*.5;}
 }return -4.;
}
const tideStackX=roadX(3562.5)-25.7,tideStackS=3562.5;
function seawardStack(x,y,s){
 const px=x-tideStackX,pz=s-tideStackS,lean=.19*y,cap=1.-.51*smooth(.8,16.,y);
 const main=gateBlob(px-lean,y,pz,0,3.7,-.9,8.63*cap,12.4,7.08*cap,2.47);
 const nose=gateBlob(px,y,pz,-4.7,.13,2.4,4.7,6.86,3.84,2.36);
 const column=Math.max(main,(px*.53+pz*.37+.20*y-7.01)*.81);
 return gateUnion(column,nose,2.57)+(fractal(px*.26+y*.077,pz*.21-y*.074)-.5)*2.36+.13*Math.sin(y*.72+px*.35+pz*.29);
}
mesh(erodedMesh([tideStackX-11.3,tideStackX+13.,-8,19.2,tideStackS-9.4,tideStackS+10.1],.49,seawardStack),gateRock);
{
 const x=tideStackX+1.82,s=tideStackS-.86,top=gateRoof(x,s,seawardStack,19.5);
 const pine=part(layer,pineForms[2],forestMaterial,x,top-.22,-s,1.71,1.03,1.33);
 pine.rotation.set(-.039,-.59,-.29);
 for(let i=0;i<48;i++){
   const a=i*2.399,r=2.56*Math.sqrt((i+.4)/48),xx=x+r*Math.cos(a),ss=s+r*.86*Math.sin(a),h=gateRoof(xx,ss,seawardStack,19.5);
   const f=.48+.39*Math.sin(i*.74)**2;
   part(layer,fernTypes[i%3],fernSkin,xx,h-.07,-ss,1.52*f,f,1.35*f).rotation.y=a;
 }
}
for(const [field,cx,cs,wide,deep,high,count] of [[archField,gateAxis+2.6,gateStation,86,35,34.,217],[seawardStack,tideStackX,tideStackS,15.3,11.6,19.,51]]){
 for(let i=0;i<count;i++){
   const x=cx+(gateRng()-.5)*wide,s=cs+(gateRng()-.5)*deep,h=gateRoof(x,s,field,high);
   if(h<3.4)continue;
   const dx=gateRoof(x+.59,s,field,high)-h,dz=gateRoof(x,s+.59,field,high)-h;
   if(Math.hypot(dx,dz)>1.19)continue;
   const f=.39+gateRng()*.71,tree=i%9===0||i%11===3;
   const geo=tree?pineForms[i%5]:fernTypes[i%3];
   const v=tree?f*(field===archField?1.04:.68):.37*f;
   const o=part(layer,geo,tree?forestMaterial:fernSkin,x,h-.11,-s,v*(tree?1.4:2.31),v*(tree?.90:1.64),v*(tree?1.19:2.11));
   o.rotation.set(.023,gateRng()*TAU,tree?-.16:0.);
 }
}
// The west foot breaks into small tide pools and larger detached slabs. Scans are set into
// the erosion surface only where the local tangent permits a fragment to remain attached.
for(let i=0;i<410;i++){
 const s=3402.+gateRng()*201.,d=5.9+gateRng()**1.32*36.,x=roadX(s)-d,head=zone(s,3475,3490,3520,3536);
 if(gateRng()>.43+.45*head+.15*Math.sin(s*.122))continue;
 const h=terrainH(x,s),water=inletLevel;
 const f=.22+gateRng()**2.1*(1.84+2.05*head),floor=Math.max(h-.09,water-.73-.25*gateRng());
 const o=scannedForm(wetRocks[i%wetRocks.length],x,floor-.36*f,s,f*1.77,f*(.57+.45*gateRng()),f*1.50,gateRng()*TAU);
 o.rotation.z=gateRng()*.26-.10;
}
for(let i=0;i<104;i++){
 const a=gateRng()*TAU,d=8.45+gateRng()**1.50*8.05,x=tideStackX+Math.cos(a)*d,s=tideStackS+Math.sin(a)*.76*d;
 const f=.28+gateRng()**1.71*2.42;
 scannedForm(wetRocks[i%wetRocks.length],x,inletLevel-.58*f,s,f*1.92,f,f*1.41,gateRng()*TAU);
}
for(let i=0;i<122;i++){
 const s=3407+gateRng()*207,d=8.3+gateRng()**.7*40,x=roadX(s)+d,y=terrainH(x,s);
 if(Math.abs(s-gateStation)<20&&d<31)continue;
 const f=.53+gateRng()**1.2*1.29;
 const o=part(layer,i%4===0?cedarForms[i%5]:pineForms[i%5],forestMaterial,x,y-.17,-s,f*1.26,f,f);
 o.rotation.set(.015,gateRng()*TAU,.085*gateRng());
}
for(let i=0;i<280;i++){
 const s=3391.+gateRng()*224,d=3.9+gateRng()**1.32*7.6,sd=i%3===0?-1:1,x=roadX(s)+sd*d,y=terrainH(x,s);
 if(y<inletLevel+.41||Math.abs(s-gateStation)<13)continue;
 const v=.49+gateRng()*.95;part(layer,tuftGeos[i%8],meadowMat,x,y-.034,-s,1.45*v,v,1.2*v).rotation.y=gateRng()*TAU;
}
// Salt-whitened beams follow a low landing with two tide marks on the posts.
const slipS=3573.6,slipX=roadX(slipS)-22.2,slip=group(layer,slipX,inletLevel+.72,-slipS,.67);
const gateCord=mat('#978765',{roughness:.93}),gateIron=mat('#514b3f',{metalness:.51,roughness:.56});
for(const sd of [-1,1]){
 box(slip,terraceWetWood,sd*1.56,-.097,0,.19,.32,11.60);
 for(let j=0;j<5;j++){
   const z=-5.48+j*2.74;
   rod(slip,pitchPine,[sd*1.54,-2.52,z],[sd*1.54,.42,z],.12,.093);
   rod(slip,bleachedWood,[sd*1.54,-.24,z],[sd*1.54,-.17,z],.128);
 }
}
for(let j=0;j<54;j++){
 const z=-5.65+j*.213;
 box(slip,j%9===0?pitchPine:bleachedWood,0,.13+.009*Math.sin(j*1.37),z,3.39+.071*Math.sin(j*.83),.138,.201);
}
for(const [x,z] of [[1.26,-4.4],[-1.24,4.1]]){
 rod(slip,gateIron,[x,.23,z],[x,.52,z],.096,.09);box(slip,gateIron,x,.50,z,.46,.086,.11);
 for(let j=0;j<4;j++){
   const ring=mesh(new T.TorusGeometry(.28+j*.038,.016,5,24),gateCord,slip);
   ring.rotation.x=Math.PI/2;ring.position.set(x*.46,.216+j*.008,z*.75);
 }
}
workingSkiff(slip,-2.54,-.49,.46,.09,.88);
workingSkiff(slip,2.91,-.52,-2.32,-.28,.66);
for(const [x,z,sign] of [[-1.43,3.68,-1],[1.43,-3.73,1]]){
 const pts=[];for(let j=0;j<=15;j++){const u=j/15;pts.push([x+sign*u*1.32,.46-.47*u-.23*Math.sin(Math.PI*u),z+sign*.89*u]);}
 pipe(slip,gateCord,pts,.021,21);
}
for(let i=0;i<36;i++){
 const u=i/35,s=mix(3564.,slipS-4.19,u),x=mix(roadX(3564.)-4.57,slipX+3.33,u),h=mix(roadY(3564.)-.21,inletLevel+.92,u);
 const st=part(layer,rocks[i%4],weatherStone,x,h-.30,-s,1.50,.42,.74);st.rotation.y=-.64+i*.007;
}
// Jointed blocks and pendent vegetation break the mouth's silhouette; the bore remains clear for the camera.
{
 const r=rng(771129);
 for(let i=0;i<205;i++){
   const x=gateAxis-35.+r()*73.,y=inletLevel+.32+r()**.90*28.1;
   let near=gateStation-27.,seen=false;
   for(let j=0;j<74;j++,near+=.61){if(archField(x,y,near)<-.15){seen=true;break;}}
   if(!seen)continue;
   const wet=y<2.4,dx=x-roadX(near);
   if(Math.abs(dx)<6.8&&y<roadY(near)+6.7)continue;
   if(i%3!==0&&fractal(x*.23,y*.22)<.45)continue;
   const sample=scanLibrary[i%3?'rock_face_01':'rock_face_02'][0],h=.58+r()**1.87*3.95;
   const o=scannedForm(sample,x,y-h*.49,near+.24,h*(.59+r()*.81),h*(wet?.77:1.14),h*(.34+.31*r()),r()*.71-.32);
   o.rotation.z=.20*Math.sin(x*.18)-.13+r()*.19;
 }
 const liana=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
 const p=[],c=[],ix=[];
 for(let i=0;i<138;i++){
   const x=gateAxis-32+r()*57.,s=gateStation-11.9-x*.17+r()*3.4,h=gateRoof(x,s,archField,34.7);
   if(h<8.2)continue;
   const length=1.+r()**1.61*4.05,a=r()*TAU;
   for(let j=0;j<16;j++){
     const u=j/16,xx=x+.21*Math.sin(a+4.2*u),y=h-u*length,ss=s-.7*u-.34*Math.sin(u*Math.PI);
     for(const sign of [-1,1]){
       const wide=.07+.075*r(),span=.15+.17*r(),v=p.length/3;
       p.push(xx,y,-ss,xx+sign*span*.56,y+wide,-ss+.03,xx+sign*span,y-.12,-ss+.09,xx+sign*span*.32,y-wide,-ss+.05);
       for(const shade of [.57,.79,1.15,.73])c.push(.074*shade,.131*shade,.047*shade);
       ix.push(v,v+1,v+2,v,v+2,v+3);
     }
   }
 }
 if(ix.length){continuationMaterials.add(liana);mesh(geometry(p,c,ix),liana);}
 // Fissures at the strandline collect ferns and coast grass below the wind-pruned pines.
 for(let i=0;i<570;i++){
   const s=3404+r()*212.,sd=i%6===0?-1:1,d=4.18+r()**1.29*(sd<0?4.3:22.),x=roadX(s)+sd*d,y=terrainH(x,s);
   if(y<inletLevel+.69||Math.abs(s-gateStation)<14&&d<11)continue;
   const h=.45+r()*.92;
   part(layer,i%4?fernTypes[i%3]:tuftGeos[i%8],i%4?fernSkin:meadowMat,x,y-.075,-s,h*1.38,h,h*1.26).rotation.y=r()*TAU;
 }
}
// A few stems cross the near edge of the previous crest; unequal tuft scales break its regular outline.
for(let i=0;i<315;i++){
 const s=3227.+gateRng()*102.,x=roadX(s)-3.88-gateRng()*.97,d=1.+.5*Math.sin(s*.21);
 if(gateRng()>.51+.34*Math.sin(s*.18))continue;
 const f=d*(.43+gateRng()*.69);
 part(layer,tuftGeos[i%8],meadowMat,x,roadY(s)-.29,-s,1.27*f,f,f).rotation.y=gateRng()*TAU;
}
