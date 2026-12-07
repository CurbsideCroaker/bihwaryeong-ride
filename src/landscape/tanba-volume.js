// Coordinates are metres east, north and up, relative to the origin in fog-survey.json.
// Scene coordinates must be transformed into this frame before ray integration.
function prepareTanbaMist(texture,T) {
 texture.colorSpace=T.NoColorSpace;
 texture.flipY=false;
 texture.minFilter=T.LinearFilter;
 texture.magFilter=T.LinearFilter;
 texture.generateMipmaps=false;
 texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;
 texture.needsUpdate=true;
 return texture;
}
const tanbaMistGLSL=`
 uniform sampler2D tanbaMist;
 vec3 tanbaTile(vec3 uvw,float slice){
  vec2 texel=clamp(uvw.xy,0.,1.)*vec2(255.,191.)+.5;
  vec2 tile=vec2(mod(slice,8.),floor(slice/8.));
  return texture2D(tanbaMist,(tile*vec2(256.,192.)+texel)/vec2(2048.,1152.)).rgb;
 }
 vec3 tanbaField(vec3 p,float tm){
  vec2 drift=vec2(.48*tm,.23*tm);
  float crest=smoothstep(60.,72.,tm);
  vec2 w=p.xy-vec2(32.,35.)*tm*.035;
  float roll=sin(dot(w,vec2(.0043,.0023))+1.9*sin(w.y*.0026))+.52*sin(w.x*.0091-w.y*.0059);
  p.z+=crest*(12.0*roll+4.*sin(.018*w.y+.010*w.x+1.4*roll));
  vec3 q=(p-vec3(-3300.,-6500.,101.))/vec3(16400.,14000.,290.);
  q.xy-=drift/vec2(16400.,14000.);
  float v=clamp(q.z,0.,1.)*47.,floorZ=floor(v);
  vec3 field=mix(tanbaTile(q,floorZ),tanbaTile(q,min(floorZ+1.,47.)),fract(v));
  vec3 edge=smoothstep(vec3(0.),vec3(.045,.045,.032),q)*(1.-smoothstep(vec3(.955,.955,.97),vec3(1.),q));
  field.r*=edge.x*edge.y*edge.z*(1.+.17*crest*roll);field.g=clamp(field.g+crest*(.12*roll-.09),.03,1.);return field;
 }
 vec4 tanbaFog(vec3 eyeENU,vec3 dirENU,float terrainDistance,float seconds,float jitter){
  vec3 safe=dirENU+vec3(1e-7);
  vec3 d0=(vec3(-3300.,-6500.,101.)-eyeENU)/safe,d1=(vec3(13100.,7500.,391.)-eyeENU)/safe;
  vec3 lo=min(d0,d1),hi=max(d0,d1);
  float start=max(0.,max(lo.x,max(lo.y,lo.z))),end=min(terrainDistance,min(hi.x,min(hi.y,hi.z)));
  if(end<=start)return vec4(0.);
  float trans=1.;vec3 color=vec3(0.);
  for(int i=0;i<36;i++){
   float a=float(i)/36.,b=float(i+1)/36.;
   a=a*(.40+.60*a);b=b*(.40+.60*b);
   float span=(end-start)*(b-a);
   float dist=start+(end-start)*a+span*jitter;
   vec3 field=tanbaField(eyeENU+dirENU*dist,seconds);
   float alpha=1.-exp(-field.r*span*.008);
   vec3 light=mix(vec3(.137,.183,.268),vec3(.96,.79,.587),field.g);
   light*=.93+.14*field.b;
   color+=trans*alpha*light;trans*=1.-alpha;
   if(trans<.01)break;
  }
  return vec4(color,1.-trans);
 }
`;
