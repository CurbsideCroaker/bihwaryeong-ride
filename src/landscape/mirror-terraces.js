// Flooded coastal fields. Everything from the retaining face to the seed rows follows the same surveyed contour.
const terraceRng = rng(534819);
const terraceLevels=[.11,1.04,2.49,4.02,5.47,7.26,9.49,10.83,12.17,13.51,15.77,18.19,20.68,22.46,24.95,26.88,29.28,31.63,33.80];
function terraceBase(h){let index=terraceLevels.findIndex(v=>v>h);return index<0?terraceLevels.at(-1):terraceLevels[Math.max(0,index-1)];}
const terraceWater = new T.ShaderMaterial({
  side: T.DoubleSide,vertexColors:true,
  uniforms: { tm: gorgeClock, panorama: { value: tex.ravine_dawn } },
  vertexShader: `varying vec3 wp; varying vec2 fieldUv;varying float planted;
    void main(){vec4 world=modelMatrix*vec4(position,1.); wp=world.xyz;fieldUv=uv;planted=color.r;
    gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader: `varying vec3 wp;varying vec2 fieldUv;varying float planted;uniform sampler2D panorama;uniform float tm;`+shaderNoise+`
    void main(){
      vec2 p=wp.xz;float d=distance(wp,cameraPosition);vec3 eye=normalize(wp-cameraPosition);
      float siltGrain=fb(p*.083),bend=.80*sin(p.y*.18)+siltGrain*3.8;
      vec2 slope=vec2(.014*cos(p.x*5.7+p.y*1.72+bend-tm*1.8)+.011*cos(p.y*1.5-tm),
                        .017*cos(p.y*4.6-p.x*1.55+bend+tm*2.1));
      slope*=mix(1.,.32,smoothstep(18.,133.,d));
      vec3 n=normalize(vec3(slope.x,1.,slope.y)),r=reflect(eye,n);
      vec2 atlas=vec2(fract(.767+atan(r.x,-r.z)/6.2831853),clamp(.49+asin(clamp(r.y,-1.,1.))/3.141593,.03,.985));
      vec3 sky=texture2D(panorama,atlas).rgb*vec3(.90,1.,1.08);
      vec3 sunV=normalize(vec3(-.83,.065,-.56));float light=max(0.,dot(r,sunV));
      float horizon=exp(-7.5*abs(r.y-.075));sky=mix(sky,vec3(1.04,.54,.295),horizon*(.22+.39*pow(light,6.)));
      sky+=vec3(.65,.29,.095)*pow(light,61.);
      vec3 silt=mix(vec3(.047,.073,.047),vec3(.17,.149,.072),siltGrain);
      float edge=min(min(fieldUv.x,1.-fieldUv.x),2.8*min(fieldUv.y,1.-fieldUv.y));
      float contact=smoothstep(0.,.13,edge);
      float f=pow(1.-abs(dot(eye,n)),2.0);
      float reflectedBank=1.-smoothstep(.0,.17,1.-fieldUv.x+.012*sin(wp.z*2.1));
      vec3 pool=mix(vec3(.045,.104,.134),sky*vec3(.44,.54,.65),.46+.33*f);
      pool=mix(pool,vec3(.43,.265,.149),pow(light,26.)*.50);
      vec3 col=mix(silt*.73,pool,.77+.14*f)*(.86+.14*contact);
      col=mix(col,vec3(.036,.065,.049),reflectedBank*(.39+.16*siltGrain));
      vec2 grid=vec2(fieldUv.x*8.,wp.z*2.4+.11*sin(wp.x));
      vec2 blades=abs(fract(grid+.5)-.5);
      float plants=exp(-14.*blades.x-5.5*blades.y)*smoothstep(.095,.22,edge);
      float aa=1.-smoothstep(.19,.87,max(fwidth(grid.x),fwidth(grid.y)));
      float rows=smoothstep(.27,.84,planted);
      col=mix(col,vec3(.072,.128,.036),rows*(.22+.69*plants*aa));
      col+=vec3(.027,.043,.012)*rows*plants*aa;
      col+=vec3(.88,.47,.19)*pow(light,440.)+vec3(.040,.033,.020)*smoothstep(.57,.79,siltGrain)*contact;
      col=mix(col,vec3(.52,.49,.44),.45*smoothstep(95.,485.,d)); gl_FragColor=vec4(col,1.);
    }`
});
const terraceSoil=mat('#e5edbe',{map:tex.column_moss,vertexColors:true,side:T.DoubleSide,roughness:.92});
const terraceStone=mat('#cec4a1',{map:tex.column_cliff,vertexColors:true,side:T.DoubleSide,roughness:.91});
const terraceGrass=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83,emissive:0x0b1007});
for(const m of [terraceWater,terraceSoil,terraceStone,terraceGrass])continuationMaterials.add(m);
function terraceBatch(){return {p:[],uv:[],c:[],i:[]};}
function terracePoint(g,x,y,s,u,v,c){
  const i=g.p.length/3;g.p.push(x,y,-s);g.uv.push(u,v);if(c)g.c.push(...c);return i;
}
function terraceJoin(g,lo,hi){g.i.push(lo,lo+1,hi,lo+1,hi+1,hi);}
function terraceFlush(g,m){if(g.i.length)mesh(geometry(g.p,g.c.length?g.c:null,g.i,g.uv),m);}
function terraceSeed(g,x,h,s,scale,yellow){
  for(let j=0;j<4;j++){
    const phi=j*2.399+x*2.15+s*.31,q=scale*(.8+.31*Math.sin(phi*4.));
    const dx=Math.cos(phi)*q,dz=Math.sin(phi)*q,w=.009*scale/.14;
    const k=terracePoint(g,x-w,h-.018,s,0,0,[.046,.080,.033]);
    terracePoint(g,x+w,h-.018,s,1,0,[.072,.107,.035]);
    terracePoint(g,x+dx*.36+w*.44,h+q*.91,s+dz*.28,.67,.6,[.19+yellow,.284,.081]);
    terracePoint(g,x+dx*.85,h+q*1.55,s+dz*.81,.51,1,[.32+yellow,.406,.107]);g.i.push(k,k+1,k+2,k,k+2,k+3);
  }
}
function terraceRim(s,h){
  return basinEdge(s,h)+.17*Math.sin(s*.49+h*.65)+.064*Math.sin(s*1.13-h*.61);
}
function terraceSlice(s,h,cap){
 const next=Math.min(cap,roadY(s)-.34);
 return [terraceRim(s,h),terraceRim(s,next)];
}
function terraceBanks(g,s,h,x,inward){
  const n=fractal(x*.27,s*.30),w=.26+.33*n;
  let k=terracePoint(g,x-.26,h+.105,s,x*.52,s*.52,[.26+n*.18,.32+n*.22,.125+n*.086]);
  terracePoint(g,x+w,h+.123+.036*Math.sin(s*1.7+h),s,(x+w)*.52,s*.52,[.42+n*.19,.41+n*.16,.20+n*.10]);
  return k;
}
{
  const grass=terraceBatch(),water=terraceBatch(),berms=terraceBatch(),rock=terraceBatch();
  for(let row=0;row<terraceLevels.length-1;row++){
    const h=terraceLevels[row],cap=terraceLevels[row+1],drop=h-(terraceLevels[row-1]??-1.5);
    let a=3159.+terraceRng()*7.;
    while(a<3437){
      const b=Math.min(3441.,a+11.+24.*terraceRng()),seed=terraceRng();
      let prev=null;
      for(let j=0,n=Math.ceil((b-a)/.92);j<=n;j++){
        const v=j/n,s=mix(a,b,v),[x,inside]=terraceSlice(s,h,cap),delta=inside-x;
        if(delta<.73||roadY(s)<h+.56){prev=null;continue;}
        const s2=s+1.62*Math.sin(s*.073+row*.34)+.34*Math.sin(s*.143-row*.42);
        const edgeX=terraceRim(s2,Math.min(cap,roadY(s2)-.34));
        const w0=terracePoint(water,x+.38,h,s,0,v,[seed,0,0]);
        terracePoint(water,edgeX-.045,h,s2,1.,v,[seed,0,0]);
        const k=terraceBanks(berms,s,h,x);
        const n0=fractal(x*.22,s*.20),b0=terracePoint(rock,x-.19,h+.102,s,s*.49,1,[.31+n0*.26,.33+n0*.20,.22+n0*.16]);
        terracePoint(rock,x-.74,h-drop-.23,s,s*.49,.067,[.18+n0*.20,.20+n0*.19,.153+n0*.15]);
        if(prev){for(const [batch,left,right] of [[water,prev[0],w0],[berms,prev[1],k],[rock,prev[2],b0]])terraceJoin(batch,left,right);}
        prev=[w0,k,b0];
        if(terraceRng()<.73)terraceSeed(grass,x-.19+terraceRng()*.53,h+.11,s,.096+terraceRng()*.075,.012);
        if(j===0){
          let old;
          const cuts=Math.max(4,Math.ceil(delta/.7));
          for(let ti=0;ti<=cuts;ti++){
            const u=ti/cuts,xx=mix(x+.06,inside-.02,u),ss=mix(s,s2,u)+.31*Math.sin(u*Math.PI);
            const edge=terracePoint(berms,xx,h+.085,ss-.215,xx*.52,ss*.52,[.37,.38,.18]);
            terracePoint(berms,xx,h+.082,ss+.215,xx*.52,(ss+.43)*.52,[.32,.36,.156]);
            if(old!==undefined)terraceJoin(berms,old,edge);old=edge;
          }
        }
        if(seed>.19&&j%2===0&&v>.03&&v<.97){
          const cols=Math.min(12,Math.floor((delta-.8)/.78));
          for(let ci=0;ci<cols;ci++){
            const u=(ci+.5)/cols,xx=mix(x+.47,inside-.22,u),ss=mix(s,s2,u)+.10*Math.sin(ci*3.3+row);
            terraceSeed(grass,xx,h,ss,.108+.092*seed+.015*Math.sin(xx),.055*seed);
          }
        }
      }
      a=b;
    }
  }
  // Follow the crown continuously so the road-to-field cut closes even between full terrace levels.
  let old;
  for(let s=3158;s<=3443;s+=.59){
    const top=roadY(s)-.34;
    if(top<.53){old=undefined;continue;}
    const h=Math.max(firstBasin,top-1.04),outer=terraceRim(s,h)+.13,x=roadX(s);
    const u=terracePoint(berms,outer,h+.094,s,outer*.45,s*.45,[.37,.419,.194]);
    terracePoint(berms,x-2.86,roadY(s)-.137,s,(x-2.86)*.45,s*.45,[.52,.47,.27]);
    if(old!==undefined)terraceJoin(berms,old,u);old=u;
  }
  for(const [g,m] of [[water,terraceWater],[berms,terraceSoil],[rock,terraceStone],[grass,terraceGrass]])terraceFlush(g,m);
}
// A split culm feeds the paddies by gravity; a peg and wedge hold the blade of the timber sluice.
const terraceCane=mat('#b9a169',{map:tex.timber}), terraceWetWood=mat('#615b43',{map:tex.timber});
const terraceLashing=mat('#746043'), terraceMud=mat('#635541',{map:tex.tidal_sand});
const terraceFlow=new T.MeshBasicMaterial({color:0xbcd2bc,transparent:true,opacity:.59,depthWrite:false});
function terraceSluice(s0,stretch){
  const x=roadX(s0)-5.35,y=roadY(s0)-.29,g=group(layer,x,y,-s0,-.26);
  for(const loc of [0,stretch*.44,stretch*.81]){
    const elevation=.52-loc*.09;
    for(const z of [-.28,.28]){
      rod(g,terraceWetWood,[-loc,-2.15,z*1.35],[-loc,elevation+.11,z],.068,.054);
      rod(g,terraceLashing,[-loc,elevation-.10,z],[-loc,elevation+.011,z],.082);
    }
    box(g,terraceWetWood,-loc,elevation-.09,0,.15,.13,.72);
  }
  for(const z of [-.146,.146])rod(g,terraceCane,[.16,.55,z],[-stretch,.55-stretch*.09,z],.095,.071);
  const floor=box(g,terraceWetWood,-stretch*.5,.48-stretch*.045,0,stretch,.066,.299);floor.rotation.z=.09;
  const water=box(g,terraceFlow,-stretch*.5,.54-stretch*.045,0,stretch,.025,.192);water.rotation.z=.09;
  const end=.535-stretch*.09;
  for(let i=0;i<6;i++)rod(g,terraceFlow,[-stretch+.03,end,-.071+i*.026],[-stretch-.32-i*.018,end-.92-i*.029,-.070+i*.030],.017,.008);
  for(const z of [-.54,.54])box(g,terraceWetWood,-.41,.67,z,.16,1.65,.17);
  box(g,timber,-.41,1.06,0,.13,.42,1.15);
  rod(g,terraceCane,[-.40,1.53,-.72],[-.40,1.55,.72],.059);
}
terraceSluice(3347.2,4.9);terraceSluice(3370.5,3.45);
const terraceBoard=mat('#8b735c',{map:tex.timber});
function terraceNursery(s0){
 const x=roadX(s0)-6.8,y=roadY(s0)-.60,g=group(layer,x,y,-s0,-.13);
 for(let i=0;i<7;i++){
   const xx=i%2*1.11,zz=Math.floor(i/2)*.88;
   box(g,terraceMud,xx,.074,zz,.96,.12,.68);
   for(const z of [-.33,.33])box(g,terraceBoard,xx,.132,zz+z,.99,.089,.05);
   for(const a of [-.47,.47])box(g,terraceBoard,xx+a,.132,zz,.045,.09,.65);
   const sprigs=terraceBatch();
   for(let j=0;j<7;j++)for(let k=0;k<5;k++)terraceSeed(sprigs,xx+(j-3)*.125,.13,-zz+(k-2)*.117,.11+terraceRng()*.065,.037);
   mesh(geometry(sprigs.p,sprigs.c,sprigs.i,sprigs.uv),terraceGrass,g);
 }
}
terraceNursery(3353.6);
// Vernacular rice drying rack, staggered on a secondary berm rather than sitting level on the road.
for(const [s,dx] of [[3222.,10.8],[3312.,13.1],[3385.,10.4]]){
 const x=roadX(s)+dx,y=terrainH(x,s),g=group(layer,x,y,-s,.66);
 for(const side of [-1,0,1]){
   for(const z of [-.51,.51])rod(g,terraceWetWood,[side*2.24,-.43,z],[side*2.24,1.83,-z*.23],.078,.045);
 }
 for(const y of [.99,1.67])rod(g,terraceCane,[-2.60,y,0],[2.60,y,0],.073,.056);
 for(let i=0;i<19;i++){
   const xx=-2.05+i*.223,z=.033*Math.sin(i*1.7);
   for(const sign of [-1,1])rod(g,terraceCane,[xx,1.54,z],[xx+.03*Math.cos(i),.89+terraceRng()*.22,sign*(.15+terraceRng()*.09)],.030,.076);
 }
}
for(const [s,d,k] of [[3184,8.7,1.1],[3209,13,1.38],[3240,18.4,1.02],[3290,21.8,1.14],[3334,13.5,1.15],[3377,19.,1.27],[3408,8.7,.93]]){
 const x=roadX(s)+d,tree=part(layer,pineForms[Math.floor(s)%5],forestMaterial,x,terrainH(x,s)-.19,-s,k*1.4,k,k*1.1);
 tree.rotation.set(.02,s*.63,.09);
}
// A narrow farm lane descends on a diagonal across the curved bunds to three homesteads.
const terraceClay=mat('#dbceaa',{map:tex.tidal_sand,roughness:.94}),terracePlaster=mat('#d1c9a8',{roughness:.90});
const terraceSlate=mat('#525a58',{map:tex.column_cliff,roughness:.63}),terraceSedge=mat('#bca16b',{map:tex.column_moss,roughness:.94});
function terraceHouse(station,height,width,depth,yaw,thatched){
 const x=terraceRim(station,height)+1.,g=group(layer,x,height+.12,-station,yaw),eave=3.05;
 const wall=group(g,0,0,0);
 box(wall,weatherStone,0,-1.35,0,width+2.18,2.96,depth+2.08);
 box(wall,terraceClay,0,.04,0,width+3.49,.21,depth+2.89);
 for(const sd of [-1,1]){
   for(let j=0;j<6;j++){const xx=(j/5-.5)*(width+2.96);box(wall,terraceWetWood,xx,.41,sd*(depth*.5+1.34),.092,.75,.089);}
   box(wall,terraceBoard,0,.56,sd*(depth*.5+1.34),width+3.03,.081,.084);
 }
 box(wall,terracePlaster,0,1.67,0,width,3.02,depth);
 for(const sd of [-1,1]){
   const z=sd*(depth*.5+.062);box(wall,terraceWetWood,0,.75,z,width+.13,1.32,.14);
   box(wall,terraceBoard,0,eave-.42,z,width+.17,.16,.20);
   for(let i=0;i<=5;i++){
     const px=width*(i/5-.5);box(wall,pitchPine,px,1.67,z,.145,3.13,.19);
     if(i===5)continue;
     const mid=px+width*.10;box(wall,lowDoor,mid,1.61,z+sd*.08,width*.15,1.56,.10);
     for(let k=0;k<4;k++)box(wall,terraceBoard,mid+width*.034*(k-1.5),1.64,z+sd*.14,.043,1.48,.065);
   }
   box(wall,terraceBoard,0,.27,z+sd*.40,width,.17,.91);
 }
 const halfX=width*.5+1.13,halfZ=depth*.5+1.09,top=thatched?eave+3.85:eave+2.21,ridge=halfX*(thatched?.57:.77);
 const p=[],uv=[],c=[],ix=[];
 function face(a,b,c0,d){
   const o=p.length/3;
   for(const [i,v] of [a,b,c0,d].entries()){p.push(...v);uv.push(i===1||i===2?3.:0.,i>1?2.:0.);c.push(.91,.88,.75);}
   ix.push(o,o+1,o+2,o,o+2,o+3);
 }
 for(const sd of [-1,1]){
   face([-halfX,eave,sd*halfZ],[halfX,eave,sd*halfZ],[ridge,top,0],[-ridge,top,0]);
   face([sd*halfX,eave,-halfZ],[sd*halfX,eave,halfZ],[sd*ridge,top,0],[sd*ridge,top,0]);
   box(g,terraceWetWood,0,eave-.067,sd*halfZ,halfX*2,.23,.21);
 }
 const cover=thatched?terraceSedge:terraceSlate;cover.side=T.DoubleSide;
 mesh(geometry(p,c,ix,uv),cover,g);
 const ridgeCap=thatched?terraceWetWood:terraceSlate;
 box(g,ridgeCap,0,top+.022,0,2*ridge+.19,.28,.38);
 for(const sd of [-1,1]){
   for(let i=0;i<31;i++){
     const x0=halfX*(i/15.-1.),x1=clamp(x0,-ridge,ridge);
     if(thatched){rod(g,terraceSedge,[x0,eave+.018,sd*halfZ],[x1,top+.022,0],.042,.026);}
     else{rod(g,terraceSlate,[x0,eave+.018,sd*halfZ],[x1,top+.022,0],.064,.045);}
   }
 }
 const out=group(g,halfX-.58,0,-halfZ-1.48,.12);
 box(out,terraceBoard,0,.54,0,2.7,1.13,1.39);box(out,terraceSlate,0,1.20,0,3.1,.17,1.70);
 for(const j of [-1,0,1])box(out,lowDoor,j*.83,.54,.704,.57,.83,.034);
}
terraceHouse(3260.,5.47,6.1,4.42,-.52,false);
terraceHouse(3297.5,10.83,7.5,5.09,.48,false);
terraceHouse(3313.2,13.51,10.2,6.3,.54,true);
terraceHouse(3334.0,6.81,7.9,4.9,.31,false);
terraceHouse(3374.5,5.47,6.3,4.5,-.63,false);
{
 const r=rng(12033),grass=terraceBatch(),lane=terraceBatch(),stones=terraceBatch();
 function access(h){return 3324.9-.76*h+4.0*Math.sin(.19*h);}
 let last;
 for(let j=0;j<=238;j++){
   const h=firstBasin+j*.125,s=access(h),xx=basinEdge(s,h),y=terraceBase(h)+.16;
   const n=fractal(xx*.11,s*.23),tint=[.29+.20*n,.26+.17*n,.17+.10*n];
   const k=terracePoint(lane,xx,y,s-1.17,xx*.27,(s-1.17)*.27,tint);
   terracePoint(lane,xx,y+.022,s+1.31,xx*.27,(s+1.31)*.27,tint);if(last!==undefined)terraceJoin(lane,last,k);last=k;
   if(j%5===0)terraceSeed(grass,xx,y,s+1.32,.27,.035);
 }
 // Closely spaced pools of sedges, flowering clover, and pale seedheads follow the verges.
 for(let j=0;j<8200;j++){
   const s=3160.+r()*274.,side=r()>.44?-1:1;
   const d=side*(3.62+Math.pow(r(),1.4)*(side<0?1.45:14.7)),x=roadX(s)+d;
   const height=side<0?roadY(s)-.26:terrainH(x,s);const k=.070+r()**1.7*.23;
   terraceSeed(grass,x,height,s,k,r()*.053);
   if(j%13===0&&k>.23){
     const top=height+1.47*k,sd=.051+k*.06,i=terracePoint(stones,x-sd,top,s,0,0,[.67,.61,.50]);
     terracePoint(stones,x+sd,top+.05,s,1,0,[.76,.64,.56]);
     terracePoint(stones,x+.031,top+.134,s+.018,.5,1,[.87,.76,.66]);stones.i.push(i,i+1,i+2);
   }
 }
 terraceFlush(grass,terraceGrass);terraceFlush(stones,terraceGrass);terraceFlush(lane,terraceSoil);
}
insularHeadland(-101,3451,48.,36.,20.8,1765);
insularHeadland(-151,3462,49.,28.,14.1,889);
for(const [s,h,sc] of [[3268,9.49,1.25],[3304.4,12.17,1.54],[3320.5,13.51,1.03],[3341.4,6.81,1.35],[3377.8,5.47,1.11]]){
 const x=terraceRim(s,h)+1.3,tree=part(layer,pineForms[Math.floor(s)%5],forestMaterial,x,h-.15,-s,sc*1.30,sc,sc);
 tree.rotation.set(.08,.71*s,.17);
}
// At the crest the rider passes from a shaded windbreak into the open fields.
// Leaves are folded along their midribs. Hydrangea heads are made of separate four-sepal florets.
function terraceHydrangea(seed){
 const r=rng(seed),p=[],colors=[],ix=[];
 function vertex(x,y,z,c,k){p.push(x,y,z);colors.push(c.r*k,c.g*k,c.b*k);return p.length/3-1;}
 const hue=[0x8299b7,0xb4b3bf,0x7497bc,0x9b94b6,0xb7bba7].map(v=>new T.Color(v));
 for(let b=0;b<13;b++){
   const theta=b*2.4+r()*.3,d=.14+.50*Math.sqrt(r()),x=Math.cos(theta)*d,z=Math.sin(theta)*d,y=.51+.65*(1.-d)+r()*.26;
   for(let j=0;j<12;j++){
     const a=j*2.40+theta,dx=Math.cos(a),dz=Math.sin(a),len=.16+.16*r(),w=len*(.22+.08*r());
     const xx=x*(.3+.68*j/12),zz=z*(.3+.68*j/12),yy=.20+y*j/16;
     const c=new T.Color().setHSL(.225+r()*.061,.22+r()*.23,.17+.10*r(),T.SRGBColorSpace);
     const k=vertex(xx,yy,zz,c,.72);
     vertex(xx+len*.50*dx-w*dz,yy+.068,zz+len*.50*dz+w*dx,c,.84);
     vertex(xx+len*.56*dx,yy+.098,zz+len*.56*dz,c,1.16);
     vertex(xx+len*.50*dx+w*dz,yy+.058,zz+len*.50*dz-w*dx,c,.98);
     vertex(xx+len*dx,yy+.024,zz+len*dz,c,.89);
     ix.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3);
   }
   const span=.077+.043*r(),tone=hue[Math.floor(r()*hue.length)];
   for(let j=0;j<26;j++){
     const v=(j+.5)/26,rad=span*Math.sqrt(1.-v*v),a=j*2.399+theta,cx=x+rad*Math.cos(a),cz=z+rad*Math.sin(a),cy=y+span*.78*v;
     for(let n=0;n<4;n++){
       const phi=a+n*Math.PI/2,dx=Math.cos(phi),dz=Math.sin(phi),w=.007+.006*r(),l=w*2.2;
       const k=vertex(cx,cy,cz,tone,.66);
       vertex(cx+dx*l*.72-w*dz,cy+.008*v,cz+dz*l*.72+w*dx,tone,1.04);
       vertex(cx+dx*l,cy+.016*v,cz+dz*l,tone,1.27);
       vertex(cx+dx*l*.72+w*dz,cy+.006*v,cz+dz*l*.72-w*dx,tone,1.10);
       ix.push(k,k+1,k+2,k,k+2,k+3);
     }
   }
 }
 return geometry(p,colors,ix);
}
{
 const r=rng(68732),flowers=Array.from({length:4},(_,i)=>terraceHydrangea(77+i*341));
 for(const [s0,sd,count] of [[3181.,-1,19],[3190.,1,15],[3214.,-1,11],[3224.,1,15],[3282.,1,19],[3324.,-1,18],[3347.,1,14],[3379.,-1,16]]){
   for(let j=0;j<count;j++){
     const s=s0+(j/count-.5)*9.8+.31*r(),d=3.95+1.40*r(),x=roadX(s)+sd*d;
     const y=sd<0?roadY(s)-.29-.17*(d-4):terrainH(x,s),f=.57+r()*.49;
     const o=part(layer,flowers[j%4],forestMaterial,x,y-.043,-s,f*1.17,f,f);o.rotation.y=r()*TAU;
   }
 }
 for(let j=0;j<940;j++){
   const s=3154.+r()*277.,sd=j%4===0?-1:1,d=3.76+r()**1.20*(sd<0?2.14:12.),x=roadX(s)+sd*d;
   const f=.56+r()*.77,y=sd<0?roadY(s)-.25-Math.max(0,d-4.)*.27:terrainH(x,s);
   part(layer,tuftGeos[j%8],meadowMat,x,y-.06,-s,f*1.28,f,f).rotation.y=r()*TAU;
 }
 for(let j=0;j<115;j++){
   const s=3159.+r()*261.,sd=j<9?-1:1;
   if(sd<0&&s>3231)continue;
   const d=sd<0?8.+r()*3.6:10.+r()**.67*63.,x=roadX(s)+sd*d,k=.69+r()*.85;
   const y=sd<0?roadY(s)-1.31:terrainH(x,s);
   const geo=j%5<3?cedarForms[j%5]:pineForms[j%5];
   part(layer,geo,forestMaterial,x,y-.17,-s,k,k*(j%5<3?1.25:.95),k).rotation.y=r()*TAU;
 }
 for(const [s,d,f] of [[3174.5,-6.8,1.25],[3194.,-7.6,1.12],[3213.4,-7.4,1.36],[3322.5,-8.8,.97],[3361.,8.3,1.34]]){
   const x=roadX(s)+d,y=d<0?roadY(s)-.90:terrainH(x,s);
   const o=part(layer,pineForms[Math.floor(s)%5],forestMaterial,x,y-.11,-s,1.29*f,1.08*f,f);o.rotation.set(.02,s*.61,-.10);
 }
}
const terraceHeron=group(scene),terraceWings=[];
{
 const feather=mat('#c4cecd'),dark=mat('#424b50'),white=mat('#e6e2d0'),bill=mat('#bb9358');
 oval(terraceHeron,feather,0,.026,.0,.113,.145,.42);
 rod(terraceHeron,white,[0,.02,-.22],[0,.25,-.31],.073,.058);
 rod(terraceHeron,white,[0,.25,-.31],[0,.27,-.50],.060,.047);
 oval(terraceHeron,white,0,.28,-.48,.063,.071,.13);
 rod(terraceHeron,bill,[0,.276,-.57],[0,.266,-.81],.031,.003);
 for(const sign of [-1,1]){
   rod(terraceHeron,dark,[sign*.046,-.049,.24],[sign*.061,-.13,.67],.011,.007);
   const wing=group(terraceHeron,sign*.067,.078,-.006);
   terraceWings.push([wing,sign]);const p=[],ix=[],c=[];
   for(const [span,y,z,chord] of [[0,0,0,.26],[.23,.107,-.025,.37],[.48,.109,-.079,.32],[.69,.081,-.12,.225],[.89,.042,-.079,.08],[.97,.023,-.054,.009]]){
     p.push(span*sign,y,z-.11,span*sign,y-.032,z+chord);
     const v=.52-span*.28;c.push(v*1.1,v*1.21,v*1.24,v*.64,v*.72,v*.76);
   }
   for(let k=0;k<10;k+=2)ix.push(k,k+1,k+2,k+1,k+3,k+2);
   mesh(geometry(p,c,ix),mat('#edece8',{vertexColors:true,side:T.DoubleSide}),wing);
   for(let j=0;j<6;j++)rod(wing,dark,[sign*(.47+.064*j),.063,-.016],[sign*(.53+.075*j),.027,.267-j*.038],.037,.006);
 }
}
function updateRiceHeron(t,s,globalZ){
 const u=clamp((s-3221.)/103.,0,1);
 terraceHeron.visible=u>0&&u<1;
 if(!terraceHeron.visible)return;
 const ahead=s+12.4+4.2*Math.sin(u*Math.PI),x=roadX(ahead)-7.8-25.1*u+2.7*Math.sin(2*Math.PI*u);
 const above=roadY(ahead)-1.97+3.85*Math.sin(Math.PI*u)-4.4*u*u;
 terraceHeron.position.set(x,above,globalZ-ahead);
 terraceHeron.rotation.set(-.07*Math.cos(u*Math.PI),.28+.48*u,.16*Math.sin(u*TAU));
 for(const [wing,sign] of terraceWings)wing.rotation.z=sign*(.24+(.075+.55*(1.-smooth(.28,.64,u))+.28*smooth(.78,.97,u))*Math.sin(t*5.7));
}
