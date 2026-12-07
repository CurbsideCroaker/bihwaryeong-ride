const opening=document.querySelector('#opening');
const statusLabel=document.querySelector('#loading');
const pauseButton=document.querySelector('#pause');
const soundButton=document.querySelector('#sound');
const qualityMenu=document.querySelector('#quality');
const track=document.querySelector('#track');
let live=false, failed=false, openingPaused=false, soundOn=false;
const startDriving=new URLSearchParams(location.search).get('drive')==='1';
let starter=null,starterActive=false,transferring=false;
function starterState(){
  try{return starter?.contentWindow?.phoneRide?.state()||null;}catch{return null;}
}
function closeStarter(){
  if(!starter)return;
  starter.remove();starter=null;transferring=false;
  document.querySelector('#land').focus({preventScroll:true});
}
try{qualityMenu.value=localStorage.getItem('bihwa-quality')||'auto';}catch{}
if(!qualityMenu.value)qualityMenu.value='auto';
qualityMenu.addEventListener('change',()=>{
  try{localStorage.setItem('bihwa-quality',qualityMenu.value);}catch{}
  window.dispatchEvent(new Event('resize'));
});
function markPaused(value){
  pauseButton.textContent=value?'▶':'Ⅱ';
  pauseButton.setAttribute('aria-label',value?'재생':'일시정지');
}
function startOpening(){
  opening.play().then(()=>{if(!live){openingPaused=false;markPaused(false);}}).catch(()=>{
    if(!live){openingPaused=true;markPaused(true);}
  });
}
pauseButton.onclick=()=>{
  if(opening.paused)startOpening();else{openingPaused=true;opening.pause();markPaused(true);}
};
soundButton.onclick=()=>{
  soundOn=!soundOn;opening.muted=!soundOn;
  soundButton.textContent=soundOn?'소리 끄기':'소리 켜기';
  soundButton.setAttribute('aria-label',soundButton.textContent);
  soundButton.setAttribute('aria-pressed',String(soundOn));
  // Unlock the continuous track while a trusted gesture is available on iOS.
  if(soundOn){track.muted=true;track.play().then(()=>{if(!live){track.pause();track.muted=false;}}).catch(()=>{track.muted=false;});}
  else{track.pause();track.muted=false;}
};
window.rideHost={
  current:()=>({time:opening.currentTime||0,playing:!openingPaused,sound:soundOn}),
  handoff:()=>starterState(),
  finishHandoff:()=>{
    document.body.classList.remove('starting-drive');
    if(!starter)return;
    if(!starterState()?.ready){closeStarter();return;}
    starter.contentWindow.freezeStarter();
    starter.classList.add('dismiss');transferring=true;
    setTimeout(()=>{
      if(transferring&&!Object.values(starterState()?.held||{}).some(Boolean))closeStarter();
    },500);
  },
  carryInput:()=>{
    if(!transferring)return null;
    const held=starterState()?.held;
    if(held&&Object.values(held).some(Boolean))return held;
    return null;
  },
  releaseStarter:()=>{
    if(transferring&&!Object.values(starterState()?.held||{}).some(Boolean))closeStarter();
  },
  dimensions:()=>{
    const w=innerWidth,h=innerHeight,tier=qualityMenu.value;
    const physical=Math.min(2,devicePixelRatio||1);
    const autoMax=((navigator.deviceMemory||8)<=4||matchMedia('(pointer:coarse)').matches)?1920:2560;
    const long=tier==='1440'?2560:tier==='1080'?1920:autoMax;
    const short=long*9/16;
    let ratio=Math.min(long/Math.max(w,h),short/Math.min(w,h));
    if(tier==='auto')ratio=Math.min(ratio,physical);
    return [Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio))];
  },
  progress:(done,total)=>{if(!live&&!failed)statusLabel.textContent='산길 불러오는 중 '+Math.round(done/total*100)+'%';},
  assembling:()=>{if(!live&&!failed)statusLabel.textContent='산길을 여는 중';},
  ready:()=>{
    if(failed||live)return;
    live=true;opening.pause();opening.muted=true;track.muted=false;
    statusLabel.hidden=true;document.querySelector('#chapter').disabled=false;
    opening.classList.add('depart');setTimeout(()=>{opening.hidden=true;opening.removeAttribute('src');opening.load();},520);
  },
  failure:()=>{
    if(failed)return;
    failed=true;
    if(starterActive){statusLabel.hidden=false;statusLabel.textContent='경량 운전 중';return;}
    statusLabel.hidden=true;document.querySelector('#failure').hidden=false;
  }
};
document.querySelector('#land').addEventListener('webglcontextlost',()=>window.rideHost.failure());
window.addEventListener('error',e=>{if(!live&&e.message)window.rideHost.failure();});
document.querySelector('#land').tabIndex=-1;
// Give the opening shot a chance to paint before desktop shaders and models initialize.
const loadScene=async()=>{
  try{
    const data=await fetch('media/scene.json');
    if(!data.ok)throw Error('scene '+data.status);
    Object.assign(window,await data.json());
    const script=document.createElement('script');
    script.src='scene.js';script.onerror=window.rideHost.failure;document.body.append(script);
  }catch{window.rideHost.failure();}
};
if(startDriving){
  document.body.classList.add('starting-drive');
  statusLabel.textContent='운전 준비 중';
  starter=document.createElement('iframe');starter.id='starter';starter.title='고화질 장면 준비 중 운전';starter.allow='autoplay';
  let launch;
  const firstDrive=new Promise(resolve=>{launch=resolve;});
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||!starter||e.source!==starter.contentWindow||e.data!=='ride-ready'||live)return;
    starterActive=true;starter.classList.add('shown');opening.hidden=true;
    statusLabel.textContent=failed?'경량 운전 중':'고화질 장면 준비 중';
    if(failed){document.querySelector('#failure').hidden=true;statusLabel.hidden=false;}
    starter.focus();launch();
  });
  starter.src='drive/?warm=1';document.querySelector('#ride').prepend(starter);
  // The rider can start steering before constructing the full landscape.
  Promise.race([firstDrive,new Promise(resolve=>setTimeout(resolve,8500))]).then(loadScene);
}else{
  opening.src='opening.mp4';startOpening();
  Promise.race([new Promise(resolve=>opening.addEventListener('playing',resolve,{once:true})),new Promise(resolve=>setTimeout(resolve,700))]).then(loadScene);
}
