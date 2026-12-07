/** Original moving Hozu water. The strip follows the surveyed centreline and
 * separate bank widths. Local +X is east; -Z is north. The optional rock
 * positions are [station in m, distance in m towards left bank, radius in m].
 * Instantiation returns a mesh and a simulation clock in seconds. */
function makeHozuSurface(T,study,{level=s=>50-.001*s,rocks=[],sky=null}={}){
 const stations=study.stations,p=[],ix=[],flow=[],channel=[],rows=16;
 for(let i=0;i<stations.length;i++){
  const [s,e,n,ve,vn,left,right]=stations[i];
  const near=stations[Math.max(0,i-3)],next=stations[Math.min(stations.length-1,i+3)];
  const bend=(ve*(next[4]-near[4])-vn*(next[3]-near[3]))/Math.max(1,next[0]-near[0]);
  const span=left+right;
  for(let k=0;k<=rows;k++){
   const a=2*k/rows-1,d=a*(a<0?right:left),shore=a<0?right+d:left-d;
   p.push(e-vn*d,level(s),-(n+ve*d));flow.push(s,d,ve,vn);
   channel.push(shore,span,bend);
   if(i&&k){const j=p.length/3-1,w=rows+1;ix.push(j-w-1,j,j-w,j-w-1,j-1,j);}
  }
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geom.setAttribute('current',new T.Float32BufferAttribute(flow,4));geom.setAttribute('section',new T.Float32BufferAttribute(channel,3));geom.setIndex(ix);geom.computeBoundingSphere();
 const clock={value:0},eddies=Array.from({length:12},(_,j)=>new T.Vector3(...(rocks[j]??[-1e5,1e5,1])));
 const fragment=`
 uniform float seconds;uniform sampler2D skyMap;uniform bool useSky;uniform vec3 obstacles[12];
 varying vec3 local;varying vec4 uvFlow;varying vec3 crossSection;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.13,311.79)))*43758.548);}
 float noise2(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 float field(vec2 p){return .58*noise2(p)+.27*noise2(mat2(.81,-.59,.59,.81)*p*2.12+7.4)+.15*noise2(p*4.21-.71);}
 vec3 rip(vec2 p){
  float a=field(p*vec2(.29,.47)),b=field(p*vec2(.49,.78)+vec2(19.8,65.));
  float c=sin(1.83*p.x+.72*p.y+5.5*a),d=sin(.84*p.x-1.28*p.y+5.8*b);
  return vec3(.47*c+.30*d+.13*sin(3.1*p.x+3.7*b),.35*d+.22*sin(.92*p.x+1.85*p.y+5.7*a),field(p*vec2(1.1,1.58)));
 }
 void main(){
  float s=uvFlow.x,d=uvFlow.y,bank=max(0.,crossSection.x),span=max(6.,crossSection.y);
  vec2 tanEN=normalize(uvFlow.zw),tangent=vec2(.649923*tanEN.x-.76*tanEN.y,.76*tanEN.x+.649923*tanEN.y);
  float speed=(.76+.76*smoothstep(0.,9.,bank))*clamp(27./span,.75,1.43);
  float f0=fract(seconds/7.5),f1=fract(f0+.5),w=1.-abs(2.*f0-1.);
  vec2 p=vec2(s-2520.,d);vec3 v=mix(rip(p-vec2(f1*7.5*speed,0)),rip(p-vec2(f0*7.5*speed,0)),w);
  float foam=0.;
  for(int i=0;i<12;i++){
   vec3 rock=obstacles[i];float a=s-rock.x,y=d-rock.y,r=max(.45,rock.z);
   if(a< -r*1.35||a>r*10.7||abs(y)>r*3.3)continue;
   float lee=max(0.,a),spread=r*(.73+.080*lee/r);
   float eddy=y-.26*r*sin(lee/r*1.43-seconds*.93)*smoothstep(.6*r,4.*r,lee);
   float k=eddy/spread,jet=exp(-.30*lee/r-1.85*k*k)*smoothstep(-.76*r,.93*r,a);
   float edge=(length(vec2(a*.88,y))-r)/(.31*r),collar=exp(-edge*edge);
   v.xy+=jet*vec2(.38*sin(lee/r*2.81-seconds*2.4),.51*sin(eddy*1.7/r+seconds*1.1));
   foam=max(foam,.57*jet+.63*collar);
  }
  vec2 slope=.056*(tangent*v.x+vec2(-tangent.y,tangent.x)*v.y);
  vec3 n=normalize(vec3(-slope.x,1.,slope.y)),eye=normalize(cameraPosition-local);
  float fres=.096+.80*pow(1.-max(0.,dot(n,eye)),3.1);
  vec3 dir=reflect(-eye,n),env=mix(vec3(.10,.16,.145),vec3(.55,.64,.71),smoothstep(-.05,.34,dir.y));
  if(useSky){vec2 coords=vec2(fract(.5+atan(dir.z,dir.x)/6.283185),.5+asin(clamp(dir.y,-1.,1.))/3.14159);env=mix(env,texture2D(skyMap,coords).rgb,.67);}
  float bed=noise2(p*1.20)*.40+.32*noise2(p*.55);
  vec3 c=mix(vec3(.043,.077,.055)+bed*vec3(.068,.079,.047),vec3(.0095,.047,.039),smoothstep(.18,5.3,bank));
  c=mix(c,env,fres);float glint=pow(max(0.,dot(reflect(normalize(vec3(.61,-.48,.41)),n),eye)),119.);
  c+=vec3(.49,.36,.21)*glint;
  float streak=smoothstep(.36,.75,v.z+.10*v.x);
  c=mix(c,vec3(.67,.75,.69),clamp(foam*(.15+.82*streak),0.,.90));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{seconds:clock,skyMap:{value:sky},useSky:{value:!!sky},obstacles:{value:eddies}},vertexShader:`
 attribute vec4 current;attribute vec3 section;
 varying vec3 local;varying vec4 uvFlow;varying vec3 crossSection;
 void main(){vec4 w=modelMatrix*vec4(position,1.);local=w.xyz;uvFlow=current;crossSection=section;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:fragment});
 return {mesh:new T.Mesh(geom,mat),clock};
}

