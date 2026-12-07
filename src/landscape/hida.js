// A single continuous relief surrounds the camera. Angles follow the southern view from
// Kurobe Gorge. Radius and elevation are exaggerated for the scale of the fictional road.
const reliefImage=tex.hida_relief.image;
const reliefCanvas=document.createElement("canvas");
reliefCanvas.width=reliefImage.width;reliefCanvas.height=reliefImage.height;
const relief2d=reliefCanvas.getContext("2d",{willReadFrequently:true});
relief2d.drawImage(reliefImage,0,0);
const reliefPixels=relief2d.getImageData(0,0,reliefCanvas.width,reliefCanvas.height).data;
const reliefWidth=reliefCanvas.width,reliefRows=reliefCanvas.height;
function reliefSample(u,v){
  const fx=wrap(u,1)*reliefWidth,fy=clamp(v,0,1)*(reliefRows-1);
  const x0=Math.floor(fx),x1=(x0+1)%reliefWidth,y0=Math.floor(fy),y1=Math.min(y0+1,reliefRows-1);
  const a=(y0*reliefWidth+x0)*4,b=(y0*reliefWidth+x1)*4,c=(y1*reliefWidth+x0)*4,d=(y1*reliefWidth+x1)*4;
  const height=i=>(256*reliefPixels[i]+reliefPixels[i+1])*.1;
  return mix(mix(height(a),height(b),fx-x0),mix(height(c),height(d),fx-x0),fy-y0);
}
function reliefVertex(u,v){
  const theta=(u-.5)*TAU,metres=1000+23500*Math.pow(v,1.48);
  const radius=(metres+630)*.046;
  const ramp=smooth(2150,7200,metres);
  const level=reliefSample(u,v);
  const y=.046*((level-680)*1.60*ramp-230*(1-ramp));
  return [radius*Math.sin(theta),y,-radius*Math.cos(theta)];
}
const ridgeMaterial=new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{
    surfaceField:{value:tex.hida_surface},reliefField:{value:tex.hida_relief},normalField:{value:tex.hida_normals},
    dusk:skyMat.uniforms.twilight,mtTime:skyMat.uniforms.tm
  },
  vertexShader:`varying vec3 place;varying vec3 face;varying vec2 fieldUv;
    void main(){place=position;face=normal;fieldUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 place;varying vec3 face;varying vec2 fieldUv;uniform sampler2D surfaceField,reliefField,normalField;uniform float dusk,mtTime;`+
  shaderNoise+`
  void main(){
    vec3 n=normalize(face);if(n.y<0.)n=-n;
    vec3 surveyedNormal=normalize(texture2D(normalField,fieldUv).rgb*2.-1.);
    n=normalize(mix(n,surveyedNormal,.71*smoothstep(230.,375.,length(place.xz))));
    vec3 mask=texture2D(surfaceField,fieldUv).rgb;
    float ao=texture2D(reliefField,fieldUv).b;
    float radius=length(place.xz);
    float pattern=fb(place.xz*.093+place.y*.051);
    vec2 along=vec2(place.x*.34+place.z*.17,place.y*.55);
    float fault=fb(vec2(along.x*.57,along.y*.11)+vec2(.45*pattern));
    float fissure=1.-smoothstep(.012,.11,abs(fault-.508));
    float strata=fb(vec2(along.x*.52,along.y*1.4+pattern*4.4));
    vec3 light=normalize(vec3(-.83,.59,-.39));
    float key=max(0.,dot(n,light)), rim=max(0.,dot(n,normalize(vec3(.36,.52,.73))));
    float sunlight=mix(.22,1.,mask.r);
    float crag=smoothstep(.25,.72,mask.g+.22*(pattern-.50));
    float spruce=fb(place.xz*.71+vec2(place.y*.47,0.));
    float needles=fb(vec2(place.x*1.53+place.z*.36,place.y*1.01));
    vec3 trees=mix(vec3(.040,.070,.061),vec3(.128,.159,.112),smoothstep(.24,.77,spruce))*(.85+.26*needles);
    vec3 stone=mix(vec3(.156,.167,.168),vec3(.364,.349,.308),strata)*(.84+.24*pattern)*(1.-.31*fissure);
    float pale=smoothstep(.50,.78,strata+.21*(mask.b-.43))*crag;
    stone+=vec3(.041,.040,.038)*pale;
    vec3 cover=mix(trees,stone,crag);
    float fill=.42+.51*ao;
    vec3 day=cover*(fill*.61+sunlight*(.20+1.26*key)) + vec3(.049,.045,.044)*rim*ao;
    day+=vec3(.097,.059,.027)*key*sunlight*crag;
    vec3 nightBase=mix(vec3(.012,.028,.032),vec3(.087,.102,.124),crag);
    float blueKey=max(0.,dot(n,normalize(vec3(-.63,.63,.46))));
    vec3 night=nightBase*(.31+.57*ao+.73*blueKey*sunlight)*(.69+.49*pattern)*(1.-.34*fissure*crag);
    night*=mix(.72+.50*needles,.86+.27*strata,crag);
    night+=vec3(.039,.041,.052)*blueKey*ao*(.3+.7*mask.b);
    float distanceHaze=1.-exp(-radius*.00103);
    vec3 dayAir=vec3(.31,.349,.385),nightAir=vec3(.098,.135,.192);
    vec3 c=mix(mix(day,dayAir,distanceHaze*.81),mix(night,nightAir,distanceHaze*.75),dusk);
    // Moving temperature-inversion banks accumulate in hollows, part on the shoulders,
    // and let protruding spurs cut across them. Their scale is in mountain coordinates.
    vec2 shift=vec2(mtTime*.30,-mtTime*.13);
    float air=fb((place.xz+shift)*vec2(.016,.026));
    float airFine=fb((place.xz+shift*.91)*vec2(.037,.072)+place.y*.032);
    float layerHeight=23.+15.*air+4.*sin(place.x*.032)+3.4*airFine;
    float blanket=exp(-pow((place.y-layerHeight)/(5.5+3.2*air),2.));
    float vapour=blanket*smoothstep(.25,.71,air*.73+airFine*.27)*smoothstep(128.,345.,radius);
    float highVeil=exp(-pow((place.y-66.-12.*air)/5.3,2.))*smoothstep(.49,.77,airFine)*smoothstep(270.,590.,radius);
    float opacity=clamp(vapour*.49+highVeil*.28,0.,.72);
    vec3 vaporColor=mix(vec3(.49,.48,.48),vec3(.151,.185,.248),dusk);
    c=mix(c,vaporColor,opacity);
    gl_FragColor=vec4(c,1.);
  }`
});
tex.hida_surface.wrapT=tex.hida_relief.wrapT=T.ClampToEdgeWrapping;
// Shared positions and analytic cross-sector normals prevent seams as the lens pans.
const totalU=1152,totalV=210,sectorSize=48;
const sampleGrid=[];
for(let j=0;j<=totalV;j++){
  const row=[];for(let i=0;i<totalU;i++)row.push(V(...reliefVertex(i/totalU,j/totalV)));
  sampleGrid.push(row);
}
for(let az=0;az<totalU;az+=sectorSize){
  const p=[],norms=[],uv=[],indices=[];
  for(let j=0;j<=totalV;j++)for(let local=0;local<=sectorSize;local++){
    const i=(az+local)%totalU,k=j*(sectorSize+1)+local;
    const point=sampleGrid[j][i];
    const across=sampleGrid[j][(i+1)%totalU].clone().sub(sampleGrid[j][(i+totalU-1)%totalU]);
    const away=sampleGrid[Math.min(j+1,totalV)][i].clone().sub(sampleGrid[Math.max(j-1,0)][i]);
    const normal=across.cross(away).normalize();
    p.push(point.x,point.y,point.z);norms.push(normal.x,normal.y,normal.z);
    uv.push((az+local+.5*totalU/reliefWidth)/totalU,1-(.5+j/totalV*(reliefRows-1))/reliefRows);
    if(j&&local)indices.push(k-sectorSize-2,k-sectorSize-1,k,k-sectorSize-2,k,k-1);
  }
  const g=geometry(p,null,indices,uv);g.setAttribute("normal",new T.Float32BufferAttribute(norms,3));
  g.computeBoundingSphere();const o=mesh(g,ridgeMaterial,mountainGroup);o.receiveShadow=false;
}
sampleGrid.length=0;
// Low cloud is an actual volume. Each ray stops accumulating where it meets the
// surveyed slope, including for the mirrored camera used by the river.
const cloudBounds=new T.SphereGeometry(1,26,14);
function valleyCloud(angle,radius,dimensions,jitter){
  const seedAngle=angle;
  let center,lowest=1e6;
  for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){
    const a=seedAngle+i*.028,r=radius+7.4*j;
    const u=wrap(a/TAU+.5,1),metres=r/.046-630;
    const v=Math.pow(clamp((metres-1000)/23500,0,1),1/1.48);
    const p=reliefVertex(u,v);
    const score=Math.abs(p[1]-28)+Math.abs(j)*.25+Math.abs(i)*.27;
    if(score<lowest){lowest=score;center=V(...p);}
  }
  center.y=Math.max(9.,center.y+2.35+1.8*Math.sin(jitter));
  const span=V(...dimensions);
  const matl=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.FrontSide,
    uniforms:{ns:{value:volume},elevation:{value:tex.hida_relief},hub:{value:center},span:{value:span},
      time:skyMat.uniforms.tm,dusk:skyMat.uniforms.twilight,salt:{value:jitter}},
    vertexShader:`out vec3 shell;out vec3 observer;void main(){shell=position;
      observer=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`in vec3 shell;in vec3 observer;out vec4 finalColor;
      uniform sampler2D elevation;uniform vec3 hub,span;uniform float time,dusk,salt;`+vn+`
      float floorHeight(vec2 p){
        float metres=length(p)/.046-630.;float row=pow(clamp((metres-1000.)/23500.,0.,1.),1./1.48);
        vec2 uv=vec2(fract(atan(p.x,-p.y)/6.2831853+.5+.5/2048.),1.-(.5+row*399.)/400.);
        vec2 rg=texture(elevation,uv).rg;float level=dot(rg,vec2(6528.,25.5));
        float f=smoothstep(2150.,7200.,metres);
        return .046*((level-680.)*1.60*f-230.*(1.-f));
      }
      void main(){
        vec3 ray=normalize(shell-observer);float chord=max(0.,-2.*dot(shell,ray));
        float optical=0.,lightSum=0.;float stride=length(ray*span)*chord/12.;
        for(int j=0;j<12;j++){
          vec3 q=shell+ray*chord*(float(j)+.5)/12.;vec3 p=hub+q*span;
          float terrain=floorHeight(p.xz),clearance=smoothstep(-.4,2.6,p.y-terrain);
          float feather=1.-smoothstep(.29,1.,length(q));
          vec3 air=vec3(p.x*.068-time*.027+salt,p.y*.162+salt,p.z*.062+time*.011);
          float f=fb3(air);float density=smoothstep(.33,.65,f+.04*q.y)*feather*clearance;
          optical+=density*stride*.046;lightSum+=density*stride*(.54+.40*q.y+.33*f);
        }
        float alpha=1.-exp(-optical);if(alpha<.006)discard;
        float light=lightSum/max(.00001,optical/.046);
        vec3 cloud=mix(vec3(.42,.44,.46),vec3(.12,.157,.224),dusk)*(.78+.35*light);
        finalColor=vec4(cloud,alpha*.88);
      }`});
  const cloud=mesh(cloudBounds,matl,mountainGroup);cloud.position.copy(center);cloud.scale.copy(span);
}
for(const [i,args] of [
  [-1.41,315,[54,6.1,25]],[-.90,390,[66,5.4,33]],[-.50,280,[51,5.8,22]],[-.11,351,[72,6.1,29]],
  [.46,425,[75,6.8,38]],[.86,285,[52,5.5,27]],[1.54,345,[56,7,30]],[-2.31,355,[70,5.8,28]],
  [2.60,336,[62,6,27]]].entries())valleyCloud(args[0],args[1],args[2],i*5.71);


