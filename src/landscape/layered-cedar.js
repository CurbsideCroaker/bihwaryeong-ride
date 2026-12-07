// The base mesh is a single welded surface. Fibres sampled while sculpting
// turn with the branch, so growth lines climb around bends and into a fork.
function makeKatanamiCedar(T,body,tex,scaffolds,seed=370){
 let state=seed>>>0;function r(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
 const group=new T.Group(),wood=new T.MeshStandardMaterial({color:0xffffff,roughness:.92});
 const trig=`
 uniform sampler2D woodColor,woodHeight,woodNormal,woodRough,rivenColor,rivenDepth;
 varying vec3 woodP,woodN,fiber;
 float valueAt(vec3 p){return fract(sin(dot(p,vec3(69.31,251.73,17.89)))*43758.213);}
 float woodNoise(vec3 p){vec3 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(valueAt(c),valueAt(c+vec3(1,0,0)),f.x),mix(valueAt(c+vec3(0,1,0)),valueAt(c+vec3(1,1,0)),f.x),f.y),mix(mix(valueAt(c+vec3(0,0,1)),valueAt(c+vec3(1,0,1)),f.x),mix(valueAt(c+vec3(0,1,1)),valueAt(c+vec3(1,1,1)),f.x),f.y),f.z);}
 `;
 wood.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{woodColor:{value:tex.bark},woodHeight:{value:tex.height},woodNormal:{value:tex.normal},woodRough:{value:tex.rough},rivenColor:{value:tex.riven},rivenDepth:{value:tex.fissures}});
  s.vertexShader='attribute vec3 _flow; varying vec3 woodP,woodN,fiber;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwoodP=position;woodN=normal;fiber=_flow;');
  s.fragmentShader=trig+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 flowDir=normalize(fiber),n=normalize(woodN);
   float q=woodNoise(woodP*.63),fine=woodNoise(woodP*3.7),damp=woodNoise(woodP*1.16+4.);
   vec3 axes=pow(abs(flowDir),vec3(3.9));axes/=max(.001,axes.x+axes.y+axes.z);
   vec3 w=pow(abs(n),vec3(3.0));float vertical=w.x/max(.001,w.x+w.z),lying=w.y/max(.001,w.y+w.z),alongZ=w.x/max(.001,w.x+w.y);
   vec2 phase=vec2(.05*sin(woodP.y*.61)+.052*q,.09*fine);
   vec2 YX=vec2(woodP.x*.84,woodP.y*.63)+phase,YZ=vec2(woodP.z*.84,woodP.y*.63)+phase+.32;
   vec2 XZ=vec2(woodP.z*.84,woodP.x*.63)+phase,XY=vec2(woodP.y*.84,woodP.x*.63)+phase+.41;
   vec2 ZY=vec2(woodP.y*.84,woodP.z*.63)+phase,ZX=vec2(woodP.x*.84,woodP.z*.63)+phase+.71;
   vec3 bark=axes.y*mix(texture2D(woodColor,YX).rgb,texture2D(woodColor,YZ).rgb,vertical)+axes.x*mix(texture2D(woodColor,XY).rgb,texture2D(woodColor,XZ).rgb,lying)+axes.z*mix(texture2D(woodColor,ZX).rgb,texture2D(woodColor,ZY).rgb,alongZ);
   float groove=axes.y*mix(texture2D(woodHeight,YX).r,texture2D(woodHeight,YZ).r,vertical)+axes.x*mix(texture2D(woodHeight,XY).r,texture2D(woodHeight,XZ).r,lying)+axes.z*mix(texture2D(woodHeight,ZX).r,texture2D(woodHeight,ZY).r,alongZ);
   // Growth is interrupted where old bark panels split and peel from the stool.
   vec3 elongated=woodP-flowDir*(dot(woodP,flowDir)*.91);
   float lamella=woodNoise(elongated*7.3+vec3(.95*q,.1,.75*fine));
   float crevice=1.-smoothstep(.007,.09,abs(lamella-.47));
   vec2 ay=vec2(.48,.28);vec3 riven=axes.y*mix(texture2D(rivenColor,YX*ay).rgb,texture2D(rivenColor,YZ*ay).rgb,vertical)+axes.x*mix(texture2D(rivenColor,XY*ay).rgb,texture2D(rivenColor,XZ*ay).rgb,lying)+axes.z*mix(texture2D(rivenColor,ZX*ay).rgb,texture2D(rivenColor,ZY*ay).rgb,alongZ);
   float splinter=mix(texture2D(rivenDepth,YX*ay).r,texture2D(rivenDepth,YZ*ay).r,vertical);
   float oldWood=(.71+.22*woodNoise(woodP*.26))*(1.-.38*smoothstep(9.,21.,woodP.y));
   bark=mix(bark,riven*vec3(.85,.83,.79),oldWood);
   float weather=smoothstep(.39,.71,woodNoise(elongated*1.44+vec3(0.,0.,17.))+.16*q);
   float weatheredFace=weather*(.42+.58*smoothstep(.26,.57,groove));
   bark=bark*1.54+vec3(.009,.009,.007);
   vec3 silver=vec3(dot(bark,vec3(.31,.55,.14)))*vec3(1.48,1.49,1.34)+vec3(.032,.030,.027);
   float lifted=smoothstep(.49,.71,woodNoise(elongated*1.87+vec3(.16*q,.45,7.6)));
   float crack=(1.-smoothstep(.44,.55,splinter))*(1.-lifted);
   bark=mix(bark,silver,weatheredFace*.62)*(1.-.21*crevice-.15*crack);
   bark+=lifted*vec3(.046,.034,.017)*smoothstep(.22,.68,splinter);
   float relief=groove*.011+.045*splinter*oldWood-crevice*.0018;
   float oldFace=smoothstep(2.15,3.5,woodP.y)*(1.-smoothstep(4.7,6.6,woodP.y))*smoothstep(.72,1.45,woodP.z)*(.29+.55*fine);
   bark=mix(bark,vec3(.155,.131,.103)*(.56+.84*groove),oldFace*.62);
   float moss=smoothstep(.49,.74,.25*max(n.y,0.)+.55*damp+.14*fine+.13*(1.-smoothstep(.5,7.,woodP.y)));
   moss*=1.-.68*smoothstep(4.5,11.,woodP.y);
   vec3 living=mix(bark*vec3(1.,.98,.91),bark*.36+vec3(.047,.083,.015)*(.50+.93*damp),moss*.77);
   diffuseColor.rgb=living*(.76+.32*q+.15*groove);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition),S=cross(dy,normal),U=cross(normal,dx);float det=dot(dx,S);
   float dhx=dFdx(relief),dhy=dFdy(relief);
   normal=normalize(abs(det)*normal+sign(det)*(dhx*S+dhy*U));
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(.19+.82*mix(texture2D(woodRough,YX).r,texture2D(woodRough,YZ).r,vertical),.41,1.);
  `);
 };
 const mesh=new T.Mesh(body,wood);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 // Epiphytic fern fans sit on upward-facing collars, and never float between stems.
 const poss=body.attributes.position,normals=body.attributes.normal,plants=[],samples=rng(406117);
 for(let k=0;k<13500&&plants.length<93;k++){
  const i=Math.floor(samples()*poss.count),x=poss.getX(i),y=poss.getY(i),z=poss.getZ(i),up=normals.getY(i);
  if(y<.42||y>8.85||up<.31||Math.sin(1.72*y+.53*x-.84*z)<.21)continue;
  if(plants.some(o=>Math.hypot(o.x-x,o.y-y,o.z-z)<.39))continue;
  plants.push({x,y,z});
 }
 const material=new T.MeshLambertMaterial({color:0xa2ac69,side:T.DoubleSide,vertexColors:true,emissive:0x0e1607});
 const ferns=new T.InstancedMesh(fernTypes[1],material,plants.length),obj=new T.Object3D();
 plants.forEach(({x,y,z},i)=>{obj.position.set(x,y-.028,z);const k=.28+.56*samples();obj.scale.set(k,k*.82,k);obj.rotation.set(.13*(samples()-.5),TAU*samples(),.32*(samples()-.5));obj.updateMatrix();ferns.setMatrixAt(i,obj.matrix);});ferns.castShadow=true;group.add(ferns);
 const limbs=[],sprigs=[],V=(...p)=>new T.Vector3(...p);
 function beam(a,b,ra,rb){limbs.push([a,b,ra,rb]);}
 function at(points,f){const n=(points.length-1)*f,i=Math.floor(n),j=Math.min(i+1,points.length-1),t=n-i;return points[i].map((k,a)=>k+(points[j][a]-k)*t);}
 function fans(a,b,az,extent,density){
  const aa=V(...a),bb=V(...b),spine=bb.clone().sub(aa),base=Math.atan2(spine.z,spine.x);
  for(let j=0;j<density;j++){
   const f=.06+.90*(j+r()*.70)/density,p=aa.clone().addScaledVector(spine,f),sign=j%2?1:-1;
   const angle=base+sign*(.58+.45*r())+az,len=extent*(.39+1.03*Math.sin(Math.PI*(f+.03)))*(.65+.51*r());
   const tip=p.clone().add(V(Math.cos(angle)*len,(-.29+.31*Math.sin(j*2.36+base)) *len+.18*r(),Math.sin(angle)*len));
   sprigs.push([p.toArray(),tip.toArray(),.32*len,.72*(r()-.5),r()>.5?0:1,.82+.33*r()]);
  }
 }
 for(let k=0;k<scaffolds.length;k++){
  const path=scaffolds[k],light=k===4?.69:1.;
  for(let j=0;j<29*light;j++){
   const fr=.36+.628*(j+.52*r())/(29*light),[x,y,z,rad]=at(path,fr),theta=2.39996*j+1.48*k+r()*.79;
   const dead=fr<.53&&r()<.71;
   const season=(.76+1.85*Math.sin(Math.PI*(fr-.21)))*(1.-.65*fr),len=(2.0+2.80*r())*season*(dead?.56:1.);
   const fork=[x+Math.cos(theta)*len*.53,y+.19+len*(.04+.24*r()),z+Math.sin(theta)*len*.53];
   const start=[x,y,z];beam(start,fork,Math.min(rad*.51,.15+.082*len),.077+.024*len);
   for(let m=0;m<(dead?2:4);m++){
    const a=theta+(m-(dead?.5:1.5))*.32+.18*(r()-.5),sub=len*(.31+.39*r());
    const end=[fork[0]+Math.cos(a)*sub,fork[1]+(dead?.14:.43)+sub*(.18+.62*r()),fork[2]+Math.sin(a)*sub];
    beam(fork,end,.053+.014*len,dead?.014:.021);
    if(dead)continue;
    for(let n=0;n<3;n++){
     const yaw=a+(n-1.5)*.31,L=sub*(.48+.41*r()),tip=[end[0]+Math.cos(yaw)*L,end[1]+L*(.29+.34*r()),end[2]+Math.sin(yaw)*L];
     beam(end,tip,.024+.019*r(),.009);fans(end,tip,.13*(r()-.5),.31+.38*L,8);
    }
    fans(fork,end,0,.37+.29*sub,9);
   }
  }
 }
 const p=[],norm=[],uv=[],ix=[];
 for(const [a,b,ra,rb] of limbs){
  const A=V(...a),B=V(...b),span=B.clone().sub(A),length=span.length(),dir=span.clone().normalize();
  const across=V(-dir.z,0,dir.x).normalize();
  const phase=4.2*ra+B.x*.73+B.z*.54;
  const rings=ra>.105?7:ra>.040?4:2, sides=ra>.105?10:6;
  const start=p.length/3,seed=.5+.5*Math.sin(phase);
  // Long lower arms dip under their own weight before the tips lift towards the light.
  for(let h=0;h<=rings;h++){
   const t=h/rings,arc=Math.sin(Math.PI*t),sweep=.065+.097*seed;
   const mid=A.clone().addScaledVector(span,t).addScaledVector(across,length*.054*arc*Math.sin(phase+2.2*t));
   mid.y-=length*sweep*arc*(.85+.23*t);
   const tangent=span.clone().addScaledVector(across,length*.054*(Math.PI*Math.cos(Math.PI*t)*Math.sin(phase+2.2*t)+2.2*arc*Math.cos(phase+2.2*t)));
   tangent.y-=length*sweep*(Math.PI*Math.cos(Math.PI*t)*(.85+.23*t)+.23*arc);tangent.normalize();
   const side=V(0,1,0).cross(tangent).normalize(),rise=tangent.clone().cross(side);
   const radius=rb+(ra-rb)*Math.pow(1-t,1.33)+ra*.13*Math.exp(-16*t);
   for(let j=0;j<=sides;j++){
    const theta=2*Math.PI*j/sides;
    const n=side.clone().multiplyScalar(Math.cos(theta)).addScaledVector(rise,Math.sin(theta));
    const flute=1+.055*Math.sin(5*theta+phase+1.6*t)+.027*Math.cos(3*theta+phase);
    const at=mid.clone().addScaledVector(n,radius*flute);
    p.push(...at.toArray());norm.push(...n.toArray());uv.push(j/sides*2*Math.PI*ra*.85,t*length*.57);
    if(j&&h){
     const k=start+h*(sides+1)+j;
     ix.push(k-sides-2,k,k-1,k-sides-2,k-sides-1,k);
    }
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const branches=new T.Mesh(g,new T.MeshStandardMaterial({map:tex.bark,normalMap:tex.normal,normalScale:new T.Vector2(.44,.44),roughness:.95,color:0xffefda,emissive:0x211c17,emissiveIntensity:.19}));branches.castShadow=branches.receiveShadow=true;group.add(branches);
 for(let mode=0;mode<2;mode++){
  const v=[],uv=[],c=[],indices=[];
  for(const [a,b,width,tilt,t,tone] of sprigs){if(t!==mode)continue;const A=V(...a),B=V(...b),S=B.clone().sub(A),side=V(-S.z,tilt,S.x).normalize().multiplyScalar(width),k=v.length/3;
   for(let j=0;j<=4;j++){
    const f=j/4,m=A.clone().addScaledVector(S,f);m.y+=.17*Math.sin(Math.PI*f)*S.length();
    const hw=side.clone().multiplyScalar(.30+.74*Math.sin(f*Math.PI));
    v.push(...m.clone().sub(hw).toArray(),...m.clone().add(hw).toArray());uv.push(.5-(.30+.74*Math.sin(f*Math.PI))/2,f,.5+(.30+.74*Math.sin(f*Math.PI))/2,f);
    for(let o=0;o<2;o++)c.push(tone*(.71+.27*f),tone*(.74+.24*f),tone*(.62+.18*f));
    if(j){const i=k+2*j;indices.push(i-2,i-1,i+1,i-2,i+1,i);}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(indices);
  g.computeVertexNormals();
  const leaf=new T.Mesh(g,new T.MeshLambertMaterial({map:tex['spray'+mode],alphaTest:.36,side:T.DoubleSide,vertexColors:true,emissive:0x243522,emissiveIntensity:.52}));
  leaf.castShadow=leaf.receiveShadow=true;group.add(leaf);
 }
 return group;
}
