{
 const p=[],uv=[],ix=[],r=rng(79713);
 const pebbles=[[],[],[]],models=scanLibrary.rock_face_02;
 for(let i=0;i<=154;i++){
  const s=7627+i*.99,f=i/154,x=roadX(s)-19.+3.6*Math.sin(s*.048)-11*smooth(.68,1,f);
  const w=(.86+.47*Math.sin(s*.093)**2+1.95*f)*smooth(0,.14,f)*(1-smooth(.82,1,f)),water=lakeGround(x,s)+.27;
  for(const [j,off] of [-1,-.55,0,.55,1].entries()){const k=p.length/3;p.push(x+off*w,water+.027*(1-off**2),-s);uv.push(off*.50+.50,s*.34);if(j&&i)ix.push(k-6,k-5,k,k-6,k,k-1);}
  for(const side of [-1,1]){const px=x+side*(w+.12+r()*1.27),sz=.22+.75*r()**1.7,m=i%3,rec=models[m%models.length];pebbles[m].push([px,lakeGround(px,s)-sz*.12,s,sz*1.71/rec.size[0],sz*.67/rec.size[1],sz/rec.size[2],r()*TAU]);}
 }
 const streamSkin=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:lakeClock},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float time;'+shaderNoise+`void main(){float f=fb(vec2(v.x*7.,v.y*1.41+time*.84));float riff=sin(v.y*18.+time*3.7+8.*f);float glint=smoothstep(.70,.95,riff)*smoothstep(.41,.69,f);vec3 col=mix(vec3(.068,.101,.105),vec3(.223,.336,.348),f);col+=vec3(.16,.18,.17)*glint;gl_FragColor=vec4(col,1.);}`});
 lakeRoute.add(new T.Mesh(geometry(p,null,ix,uv),streamSkin));
 pebbles.forEach((group,i)=>{const m=models[i%models.length];lakeInst(m.geo,m.surface,group);});
}
{
 const r=rng(83022),chips=[[],[]],leaves=[],colors=[],ints=[],spray=[[],[],[]];
 const stones=[scanLibrary.rock_face_02[0],scanLibrary.rock_face_01[0]];
 for(let i=0;i<7800;i++){
  const s=7634+r()*541,sign=r()<.5?-1:1,d=sign*(3.14+8.1*r()**2.9),x=roadX(s)+d;
  let y=lakeGround(x,s);
  if(Math.abs(d)<3.60)y=Math.max(y,roadY(s)-.033);
  const size=.038+.13*r()**2;
  if(i%2===0){const m=i%5?0:1,rec=stones[m];chips[m].push([x,y+.014,s,size*(1.1+.49*r())/rec.size[0],size*.27/rec.size[1],size/rec.size[2],r()*TAU]);}
  if(r()>.65&&Math.abs(d)<7.2){const k=leaves.length/3,a=r()*TAU,L=.045+.085*r(),w=L*.34,T0=.31+.38*r();
   for(const [dx,dz,h] of [[-L,0,0],[0,w,.018],[L,0,.031],[0,-w,.021],[0,0,.031]]){
    leaves.push(x+Math.cos(a)*dx-Math.sin(a)*dz,y+.018+h,-s+Math.sin(a)*dx+Math.cos(a)*dz);colors.push(.44*T0,.215*T0,.076*T0);
   }ints.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4);
  }
  if(i%5===0&&Math.abs(d)>3.9&&y>lakeLevel+.2){const k=i%3,f=.19+.50*r();spray[k].push([x,y-.018,s,f,f*(.72+.4*r()),f,r()*TAU]);}
 }
 chips.forEach((a,i)=>lakeInst(stones[i].geo,stones[i].surface,a));
 for(let i=0;i<3;i++)lakeInst(fernTypes[i],fernSkin,spray[i]);
 lakeRoute.add(new T.Mesh(geometry(leaves,colors,ints),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
}

