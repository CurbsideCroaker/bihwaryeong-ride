import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Motorcycle} from './manual-drive.mjs';
import {MotorSound} from './manual-sound.mjs';
import {Views,wrap,backdrop} from './phone-views.js';
import {autopilot} from './phone-pilot.mjs';
import {setRideView,drawDissolve,cinemaStep,cinemaOffset,cinemaFov} from './phone-camera.js';
const $=s=>document.querySelector(s), overlay=$('#overlay'),resume=$('#resume'),notice=$('#notice'),menu=$('#chapter'),canvas=$('#view');
const keys=new Set(),touch=new Map(),pads=[...document.querySelectorAll('[data-action]')],input={left:0,right:0,throttle:0,brake:0};
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'throttle',KeyW:'throttle',ArrowDown:'brake',KeyS:'brake',Space:'brake'};
let paused=false,ready=false,render,course,road,vehicle,views,scene,film,cam,body,front,rear,bars,top,shade;
let dirty=true,index=null,fatal=false,chapter=-1,prev=0,stable=0,slow=0,scale=1,redraws=0,waitingSince=0,frameCosts=[];
const sound=new MotorSound();
let sky,keyLight,rimLight,brakeLamp,wide=null;
const cameras={}, films={}, defaultFraming=()=>({pan:0,zoom:0});
let autoDrive=false,chosenCamera='drive',shownCamera='drive',modeMessageUntil=0,cameraRequestedAt=0;
const framing={drive:defaultFraming(),cinema:defaultFraming()};
try{
  const pref=JSON.parse(localStorage.getItem('bihwa-phone-modes-v1')||'{}');
  autoDrive=pref.autoDrive===true;chosenCamera=pref.camera==='cinema'?'cinema':'drive';
  for(const mode of ['drive','cinema'])for(const axis of ['zoom','pan']){
    const value=pref.framing?.[mode]?.[axis];
    if(Number.isFinite(value))framing[mode][axis]=T.MathUtils.clamp(value,-1,1);
  }
}catch{}
shownCamera=chosenCamera;
const warmStart=location.search==='?warm=1'&&window.parent!==window;
if(warmStart){autoDrive=false;shownCamera=chosenCamera='drive';}
let starterFrozen=false,starterAnnounced=false;
window.freezeStarter=()=>{starterFrozen=true;if(vehicle)sound.update(vehicle,false);};
function saveModes(){
  try{localStorage.setItem('bihwa-phone-modes-v1',JSON.stringify({autoDrive,camera:chosenCamera,framing}));}catch{}
}
function modeUi(){
  $('#driveText').textContent=autoDrive?'자동 운전':'수동 운전';
  $('#driveMode').setAttribute('aria-pressed',String(autoDrive));
  $('#cameraText').textContent=chosenCamera==='cinema'?'풍경 연출':'운전 시점';
  $('#cameraMode').setAttribute('aria-pressed',String(chosenCamera==='cinema'));
  $('.controls').hidden=autoDrive;
  for(const p of pads)p.disabled=autoDrive;
  for(const id of ['driveMode','cameraMode','frameButton'])$('#'+id).disabled=!ready||fatal;
  for(const axis of ['zoom','pan'])$('#'+axis).value=String(framing[chosenCamera][axis]);
}
function framePanel(open){
  $('#framePanel').hidden=!open;$('#frameButton').setAttribute('aria-expanded',String(open));
}
$('#driveMode').onclick=()=>{autoDrive=!autoDrive;clear();modeUi();saveModes();dirty=true;};
$('#cameraMode').onclick=()=>{
  chosenCamera=chosenCamera==='drive'?'cinema':'drive';modeMessageUntil=0;cameraRequestedAt=performance.now();
  if(shownCamera===chosenCamera)cameras[chosenCamera==='drive'?'cinema':'drive'].release();
  modeUi();saveModes();dirty=true;
};
$('#frameButton').onclick=()=>framePanel($('#framePanel').hidden);
$('#frameDone').onclick=()=>framePanel(false);
$('#frameReset').onclick=()=>{framing[chosenCamera]=defaultFraming();modeUi();saveModes();dirty=true;};
for(const axis of ['pan','zoom'])$('#'+axis).addEventListener('input',e=>{
  framing[chosenCamera][axis]=Number(e.target.value);saveModes();dirty=true;
});
modeUi();
function controls(){
  for(const p of pads){const a=p.dataset.action;input[a]=Number([...touch.values()].includes(a)||[...keys].some(k=>keyMap[k]===a));p.classList.toggle('active',!!input[a]);}
}
function clear(){touch.clear();keys.clear();controls();}
for(const p of pads){
  p.addEventListener('pointerdown',e=>{if(!ready||paused||fatal||autoDrive)return;e.preventDefault();p.setPointerCapture(e.pointerId);touch.set(e.pointerId,p.dataset.action);controls();dirty=true;});
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])p.addEventListener(evt,e=>{if(touch.delete(e.pointerId)){controls();dirty=true;}});
  p.addEventListener('contextmenu',e=>e.preventDefault());
}
function box(title,detail,action,fn){overlay.hidden=false;$('#heading').textContent=title;$('#detail').textContent=detail;resume.hidden=!action;resume.textContent=action||'';resume.onclick=fn||null;}
function pause(value){
  if(!ready||fatal)return;
  paused=value;clear();dirty=true;sound.update(vehicle,false);
  $('#pause').setAttribute('aria-label',value?'계속 주행':'일시정지');
  $('#pausemark').setAttribute('d',value?'m8 5 10 7-10 7z':'M8 5v14m8-14v14');
  if(value)box('잠시 정차','다시 출발하면 여기서 이어집니다.','계속 주행',()=>pause(false));else{overlay.hidden=true;prev=performance.now();}
}
$('#pause').onclick=()=>pause(!paused);
$('#sound').onclick=async()=>{try{const on=await sound.toggle();$('#sound').setAttribute('aria-pressed',String(on));$('#sound').setAttribute('aria-label','엔진음 '+(on?'끄기':'켜기'));$('#soundmark').setAttribute('d',on?'M16 9q3 3 0 6m3-9q6 6 0 12':'m17 10 4 4m0-4-4 4');if(vehicle)sound.update(vehicle,!paused&&ready);}catch{notice.textContent='이 브라우저에서 엔진음을 열 수 없습니다.';}};
window.addEventListener('keydown',e=>{if(e.target===menu||e.target?.tagName==='INPUT'||(e.target?.tagName==='BUTTON'&&e.code==='Space')||(!keyMap[e.code]&&e.code!=='KeyP'))return;e.preventDefault();if(e.code==='KeyP'){if(!e.repeat)pause(!paused);return;}if(!autoDrive&&!paused&&ready){keys.add(e.code);controls();dirty=true;}});
window.addEventListener('keyup',e=>{if(keys.delete(e.code)){controls();dirty=true;}});
window.addEventListener('blur',()=>pause(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
window.addEventListener('orientationchange',clear);
screen.orientation?.addEventListener('change',clear);
function failure(e,critical=false){
  fatal=true;modeUi();clear();if(vehicle)sound.update(vehicle,false);
  box('산길을 열 수 없습니다',e.message||String(e),'다시 열기',()=>{
    if(critical){location.reload();return;}
    fatal=false;modeUi();views.retry();overlay.hidden=true;dirty=true;
  });
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure(Error('그래픽 연결이 끊겼습니다. 다시 열어 주세요.'),true);});
function setSize(){
  if(!render)return;
  const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight,ratio=Math.min(2,devicePixelRatio,1920/Math.max(w,h),Math.sqrt(2073600/(w*h)))*scale;
  if(wide!==null && wide!==(w>h))clear();wide=w>h;
  render.setPixelRatio(ratio);render.setSize(w,h,false);cam.aspect=w/h;

  cam.updateProjectionMatrix();dirty=true;
}
window.addEventListener('resize',setSize);
function planViews(set){
  const j=Math.floor(vehicle.station/set.course.step),ahead=vehicle.speed>15?11:vehicle.speed>1?7:4;
  set.plan(j,ahead);
  return j;
}
function viewError(mode,error){
  if(mode===shownCamera){failure(error);return;}
  if(chosenCamera===mode){
    cameras[mode].release();chosenCamera=shownCamera;saveModes();modeUi();dirty=true;
    notice.textContent='시점을 불러오지 못했습니다. 다시 선택해 주세요.';modeMessageUntil=performance.now()+3500;
  }
}
function requestViews(){
  index=planViews(views);
  const failed=views.failed.get(wrap(index,views.count))||views.failed.get(wrap(index+1,views.count));
  if(failed&&!fatal){viewError(shownCamera,failed);return false;}
  const have=!!(views.get(index)&&views.get(index+1));
  if(chosenCamera!==shownCamera){
    const pending=cameras[chosenCamera],next=planViews(pending);
    const failed=pending.failed.get(wrap(next,pending.count))||pending.failed.get(wrap(next+1,pending.count));
    if(failed){viewError(chosenCamera,failed);return have;}
    if(pending.get(next)&&pending.get(next+1)){
      if(ready&&body&&have){draw();drawDissolve(canvas,$('#dissolve'));}
      views.release();shownCamera=chosenCamera;views=pending;film=films[shownCamera];index=next;dirty=true;return true;
    }
  }
  return have;
}
function shadow(){
  const surface=document.createElement('canvas');surface.width=128;surface.height=128;
  const ctx=surface.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,63);grad.addColorStop(0,'rgba(22,22,26,.73)');grad.addColorStop(.43,'rgba(22,22,26,.48)');grad.addColorStop(1,'rgba(22,22,26,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const o=new T.Mesh(new T.PlaneGeometry(1.4,2.7),new T.MeshBasicMaterial({map:new T.CanvasTexture(surface),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));const group=new T.Group();o.rotation.x=-Math.PI/2;group.add(o);
  for(const z of [.71,-.72]){const tread=new T.Mesh(new T.PlaneGeometry(.47,.78),o.material);tread.rotation.x=-Math.PI/2;tread.position.set(0,.003,z);group.add(tread);}
  scene.add(group);return group;
}
function draw(){
  const s=vehicle.station;
  setRideView(cam,vehicle,shownCamera,framing[shownCamera],course,views,index);
  body.position.set(vehicle.x,road.y(s)+.042,-s);
  const pitch=Math.atan((road.y(s+.3)-road.y(s-.3))/.6*Math.cos(vehicle.yaw));
  body.rotation.set(pitch,vehicle.yaw,vehicle.bank,'YXZ');
  if(front){front.rotation.order='YXZ';front.rotation.x=-vehicle.travelled/.355;front.rotation.y=vehicle.steer;}
  if(rear)rear.rotation.x=-vehicle.travelled/.355;if(bars)bars.rotation.y=vehicle.steer;
  if(top)top.rotation.z=vehicle.bank*.07;
  shade.position.set(vehicle.x,road.y(s)+.043,-s);shade.rotation.set(pitch,vehicle.yaw,0,'YXZ');
  const lightIndex=Math.floor(s/course.step),lightCount=course.light.length,phase=s/course.step-lightIndex;
  const a=course.light[wrap(lightIndex,lightCount)],b=course.light[wrap(lightIndex+1,lightCount)];
  const c=i=>a[i]+(b[i]-a[i])*phase;
  const daylight=T.MathUtils.clamp(c(0)/155,.19,1.12);sky.intensity=.6+1.37*daylight;keyLight.intensity=.28+2.22*daylight;rimLight.intensity=.45+.72*daylight;
  sky.color.setRGB(.57+.30*c(1)/255,.61+.30*c(2)/255,.70+.29*c(3)/255);
  if(brakeLamp)brakeLamp.emissiveIntensity=.65+vehicle.brake*2.25;
  film.set(cam,s,views.get(index),views.get(index+1),index);render.clear();render.render(film.scene,film.camera);render.clearDepth();render.render(scene,cam);redraws++;dirty=false;
}
function meters(){
  const s=wrap(vehicle.station,course.length);let ch=0;
  while(ch+1<course.chapters.length&&course.chapters[ch+1][0]<=s+.001)ch++;
  if(ch!==chapter){chapter=ch;menu.selectedIndex=ch;}
  const kph=String(Math.round(vehicle.speed*3.6));if($('#speed').textContent!==kph)$('#speed').textContent=kph;
  const dist=(s/1000).toFixed(2)+' / '+(course.length/1000).toFixed(2)+' km';if($('#distance').textContent!==dist)$('#distance').textContent=dist;
}
function tick(now){
  requestAnimationFrame(tick);if(starterFrozen||fatal||document.hidden||!vehicle||!body)return;
  const ms=now-prev;if(ms<31.3)return;prev=now;
  let have=requestViews();if(fatal)return;
  if(have){
    if(!ready){ready=true;modeUi();menu.disabled=false;$('#pause').disabled=false;if(!paused)overlay.hidden=true;dirty=true;}
    // On a slow connection give the new camera's two essential tiles time to arrive.
    const bufferingCamera=chosenCamera!==shownCamera&&now-cameraRequestedAt>650;
    if(!paused&&!bufferingCamera&&(autoDrive||vehicle.speed>0||input.throttle||input.brake||input.left||input.right||Math.abs(vehicle.bank)>.001||Math.abs(vehicle.steer)>.001||vehicle.brake||vehicle.throttle)){
      vehicle.update(Math.min(ms*.001,.12),autoDrive?autopilot(vehicle,course.length):input);dirty=true;
      have=requestViews();
      if(!fatal&&vehicle.speed>1){if(ms>46){slow++;stable=0;}else{stable++;slow=Math.max(0,slow-1);}if(slow>=7&&scale>.53){scale=Math.max(.52,scale*.84);slow=0;setSize();}if(stable>300&&scale<.99){scale=Math.min(1,scale+.05);stable=0;setSize();}}
    }
  }
  if(have){waitingSince=0;if(dirty){draw();meters();if(vehicle.speed>1){frameCosts.push(ms);if(frameCosts.length>100)frameCosts.shift();}} if(modeMessageUntil<now){const label=chosenCamera!==shownCamera?'시점 전환 중…':'';if(notice.textContent!==label)notice.textContent=label;}}
  else if(!waitingSince)waitingSince=now;else if(ready&&now-waitingSince>350&&!fatal)notice.textContent='다음 풍경 불러오는 중…';
  sound.update(vehicle,ready&&!paused&&have);
}
menu.addEventListener('change',()=>{
  const ch=menu.selectedIndex;if(ch<0||!vehicle)return;clear();vehicle.place(course.chapters[ch][0]);index=null;chapter=ch;ready=false;modeUi();framePanel(false);menu.disabled=true;$('#pause').disabled=true;dirty=true;waitingSince=0;
  box(course.chapters[ch][1],'주변 풍경을 불러오고 있습니다.');requestViews();
});
async function readFile(path,type){
  const r=await fetch(path);if(!r.ok)throw Error(path+' · '+r.status);return r[type]();
}
async function start(){
  render=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false});render.autoClear=false;render.outputColorSpace=T.SRGBColorSpace;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.24;
  scene=new T.Scene();cam=new T.PerspectiveCamera(61,1,.08,80);
  sky=new T.HemisphereLight(0xe6eafc,0x8c8079,1.75);scene.add(sky);keyLight=new T.DirectionalLight(0xffd4ad,2.95);keyLight.position.set(-6,9,3);scene.add(keyLight);
  rimLight=new T.DirectionalLight(0xc4daee,1.25);rimLight.position.set(5,4,-7);scene.add(rimLight);shade=shadow();
  setSize();
  const model=new GLTFLoader().loadAsync('bike.glb');
  const [c,profile]=await Promise.all([readFile('course.json','json'),readFile('profile.bin','arrayBuffer')]);course=c;
  const pts=new Float32Array(profile),count=pts.length/3;
  function sample(s,k){const n=wrap(s,c.length)/c.spacing,j=Math.floor(n),f=n-j;return pts[j*3+k]*(1-f)+pts[((j+1)%count)*3+k]*f;}
  road={x:s=>sample(s,0),y:s=>sample(s,1),halfWidth:s=>sample(s,2),axis:s=>-Math.atan((sample(s+.3,0)-sample(s-.3,0))/.6)};
  vehicle=new Motorcycle(road,c.start);
  for(const [mode,camCourse,offset] of [['drive',c,0],['cinema',{...c,step:cinemaStep,fov:cinemaFov},cinemaOffset]]){
    cameras[mode]=new Views(camCourse,()=>{dirty=true;},err=>viewError(mode,err),offset);
    films[mode]=backdrop(camCourse);
  }
  views=cameras[shownCamera];film=films[shownCamera];
  menu.replaceChildren(...c.chapters.map((r,i)=>new Option(r[1],String(i))));requestViews();
  body=(await model).scene;front=body.getObjectByName('front-wheel');rear=body.getObjectByName('rear-wheel');bars=body.getObjectByName('bars');top=body.getObjectByName('rider');
  body.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;const e=o.material.emissive;if(e?.r>.85 && e.g<.15 && e.b<.09)brakeLamp=o.material;}});scene.add(body);prev=performance.now();requestAnimationFrame(tick);
  window.phoneRide={state:()=>({ready,paused,fatal,autoDrive,chosenCamera,shownCamera,sound:sound.enabled,yaw:vehicle.yaw,field:cam.fov,eye:cam.position.toArray(),rotation:cam.quaternion.toArray(),adjust:{...framing[shownCamera]},speed:vehicle.speed,station:vehicle.station,lane:vehicle.x-road.x(vehicle.station),steer:vehicle.steer,bank:vehicle.bank,brake:vehicle.brake,throttle:vehicle.throttle,chapter,tiles:views.loaded.size,frames:redraws,draws:render.info.render.calls,triangles:render.info.render.triangles,front:front?.rotation.y,frameSize:[canvas.width,canvas.height],frameMs:[...frameCosts],held:{...input}})};
  if(warmStart){
    $('#driveMode').hidden=true;$('#cameraMode').hidden=true;$('#frameButton').hidden=true;
    while(menu.options.length>115)menu.remove(menu.options.length-1);
    const announce=()=>{if(ready){if(!starterAnnounced){starterAnnounced=true;parent.postMessage('ride-ready',location.origin);}}else requestAnimationFrame(announce);};
    requestAnimationFrame(announce);
  }
}
start().catch(e=>failure(e,true));
