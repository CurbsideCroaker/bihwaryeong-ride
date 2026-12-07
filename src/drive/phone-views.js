import * as T from 'three';
export const wrap=(n,len)=>((n%len)+len)%len;

async function fetchView(id,c,signal,cinematic) {
  const response=await fetch('views/'+String(id).padStart(4,'0')+'.bin',{signal});
  if(!response.ok)throw Error('풍경 '+id+' · '+response.status);
  const bytes=await response.arrayBuffer(), header=new DataView(bytes), n=header.getUint32(0,true);
  const headerSize=cinematic?36:32;
  if(bytes.byteLength!==headerSize+n+c.dw*c.dh)throw Error('풍경 자료가 손상되었습니다.');
  const h=Array.from({length:7},(_,i)=>header.getFloat32(4+4*i,true));
  const quaternion=new T.Quaternion(...h.slice(3));
  const rotation=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(quaternion)).transpose();
  const url=URL.createObjectURL(new Blob([bytes.slice(headerSize,headerSize+n)],{type:'image/webp'}));
  const image=new Image();
  try {
    await new Promise((ok,fail)=>{image.onload=ok;image.onerror=()=>fail(Error('풍경 이미지를 읽을 수 없습니다.')); image.src=url;});
  } finally {URL.revokeObjectURL(url);}
  const color=new T.Texture(image),depth=new T.DataTexture(new Uint8Array(bytes,headerSize+n),c.dw,c.dh,T.RedFormat);
  for(const tex of [color,depth]){tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;}
  return {color,depth,rotation,quaternion,lens:cinematic?header.getFloat32(32,true):c.fov,eye:new T.Vector3(...h.slice(0,3)),dispose(){color.dispose();depth.dispose();image.removeAttribute('src');}};
}

export class Views {
  constructor(course,changed,failed,offset=0){
    this.offset=offset;this.planIndex=null;this.lookahead=null;
    this.course=course;this.count=Math.ceil(course.length/course.step);this.loaded=new Map();this.jobs=new Map();
    this.wanted=[];this.failed=new Map();this.changed=changed;this.report=failed;
  }
  get(j){return this.loaded.get(wrap(j,this.count));}
  plan(j,lookahead){
    if(this.planIndex===j && this.lookahead===lookahead)return;
    this.planIndex=j;this.lookahead=lookahead;
    const order=[0,1,2,-1];
    for(let n=3;n<=lookahead;n++)order.push(n);
    order.push(-2);
    this.wanted=order.map(n=>wrap(j+n,this.count));
    for(const [id,view] of this.loaded)if(!this.wanted.includes(id)){view.dispose();this.loaded.delete(id);}
    for(const [id,ctl] of this.jobs)if(!this.wanted.includes(id))ctl.abort();
    for(const id of this.failed.keys())if(!this.wanted.includes(id))this.failed.delete(id);
    this.pump();
  }
  release(){
    this.wanted=[];this.planIndex=null;this.lookahead=null;this.failed.clear();
    for(const ctl of this.jobs.values())ctl.abort();
    for(const tile of this.loaded.values())tile.dispose();
    this.loaded.clear();
  }
  retry(){this.failed.clear();this.pump();}
  pump(){
    for(const id of this.wanted){
      if(this.jobs.size>=3)return;
      if(this.jobs.has(id)||this.loaded.has(id)||this.failed.has(id))continue;
      const ctl=new AbortController();this.jobs.set(id,ctl);
      fetchView(id+this.offset,this.course,ctl.signal,this.offset!==0).then(view=>{
        if(ctl.signal.aborted||!this.wanted.includes(id))view.dispose();
        else{this.loaded.set(id,view);this.changed();}
      }).catch(err=>{
        if(!ctl.signal.aborted){this.failed.set(id,err); if(this.wanted.slice(0,2).includes(id))this.report(err);}
      }).finally(()=>{this.jobs.delete(id);this.pump();});
    }
  }
}

export function backdrop(c){
  const uniforms={turn:{value:new T.Matrix3()},targetScale:{value:new T.Vector2()},sourceScale:{value:new T.Vector2(Math.tan(T.MathUtils.degToRad(c.fov/2))*c.sw/c.sh,Math.tan(T.MathUtils.degToRad(c.fov/2)))},phase:{value:0}};
  for(const k of ['A','B']){
    uniforms['color'+k]={value:null};uniforms['depth'+k]={value:null};
    uniforms['inverse'+k]={value:new T.Matrix3()};uniforms['offset'+k]={value:new T.Vector3()};
  }
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:[
      'precision highp float; varying vec2 st;uniform mat3 turn,inverseA,inverseB;uniform vec2 targetScale,sourceScale;uniform vec3 offsetA,offsetB;uniform sampler2D colorA,colorB,depthA,depthB;uniform float phase;',
      'vec2 projectUv(vec3 p){return .5+.5*p.xy/(max(.15,-p.z)*sourceScale);}',
      'vec4 plate(sampler2D col,sampler2D dep,vec3 off,vec3 ray){',
      'vec2 uv=projectUv(ray),prev=uv; for(int i=0;i<4;i++){float z=.35*exp(8.21996*texture2D(dep,uv).r);float t=max(.15,(-z-off.z)/min(-.05,ray.z));prev=uv;uv=projectUv(off+ray*t);}',
      'vec2 ed=min(uv,1.-uv);float quality=.05+.95*smoothstep(-.012,.018,min(ed.x,ed.y))*(1.-smoothstep(.008,.15,length(uv-prev))); return vec4(texture2D(col,uv).rgb,quality);}',
      'void main(){vec3 ray=turn*vec3((st*2.-1.)*targetScale,-1.);float w=smoothstep(.12,.88,phase);if(w==0.){gl_FragColor=vec4(plate(colorA,depthA,offsetA,inverseA*ray).rgb,1.);return;}if(w==1.){gl_FragColor=vec4(plate(colorB,depthB,offsetB,inverseB*ray).rgb,1.);return;}vec4 a=plate(colorA,depthA,offsetA,inverseA*ray);vec4 b=plate(colorB,depthB,offsetB,inverseB*ray);gl_FragColor=vec4(mix(a.rgb,b.rgb,w*b.a/max(.001,w*b.a+(1.-w)*a.a)),1.);}'
    ].join('\n')});
  const scene=new T.Scene(),camera=new T.Camera(),plane=new T.Mesh(new T.PlaneGeometry(2,2),material);plane.frustumCulled=false;scene.add(plane);
  return {scene,camera,set(target,station,a,b,j){
    target.updateMatrixWorld();uniforms.turn.value.setFromMatrix4(target.matrixWorld);
    const t=Math.tan(T.MathUtils.degToRad(target.fov/2));uniforms.targetScale.value.set(target.aspect*t,t);uniforms.phase.value=station/c.step-j;
    for(const [k,view,index] of [['A',a,j],['B',b,j+1]]){
      uniforms['color'+k].value=view.color;uniforms['depth'+k].value=view.depth;uniforms['inverse'+k].value.copy(view.rotation);
      const off=uniforms['offset'+k].value.copy(target.position).sub(view.eye);
      off.z+=Math.floor(index/Math.ceil(c.length/c.step))*c.length;off.applyMatrix3(view.rotation);
    }
  }};
}
