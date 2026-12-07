import {Motorcycle} from './src/drive/manual-drive.mjs';
import {MotorSound} from './src/drive/manual-sound.mjs';
const handBike=new Motorcycle({x:roadX,y:roadY,axis,halfWidth:s=>Math.min(3.16,halfWidth(wrap(s,routeLength)))},7.2);
const handEngine=new MotorSound(),heldKeys=new Set(),heldTouches=new Map(),beds=new Map(),decodedBeds=new Map();
const handKeys={KeyW:'throttle',ArrowUp:'throttle',KeyS:'brake',ArrowDown:'brake',Space:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
let handRide=false,handClock=0;
function roadTime(station){
  const distance=wrap(station-initialStation,routeLength);
  let lo=0,hi=lapSeconds;
  for(let j=0;j<23;j++){const mid=(lo+hi)*.5;if(distanceAt(mid)<distance)lo=mid;else hi=mid;}
  return (lo+hi)*.5;
}
function handControls(){
  const result={left:0,right:0,throttle:0,brake:0};
  const carry=window.rideHost.carryInput();
  if(carry)Object.assign(result,carry);
  else window.rideHost.releaseStarter();
  for(const code of heldKeys)result[handKeys[code]]=1;
  for(const action of heldTouches.values())result[action]=1;
  return result;
}
function clearHands(){heldKeys.clear();heldTouches.clear();}
function soundBed(type,weight,pan){
  const ctx=handEngine.context;
  if(!ctx)return;
  if(!weight){
    const voice=beds.get(type);
    if(!voice)return;
    voice.gain.gain.setTargetAtTime(0,ctx.currentTime,.22);
    voice.source.stop(ctx.currentTime+1.25);beds.delete(type);return;
  }
  if(!decodedBeds.has(type)){
    decodedBeds.set(type,fetch('media/field/'+type+'.mp3').then(r=>{
      if(!r.ok)throw Error('field '+r.status);
      return r.arrayBuffer();
    }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{decodedBeds.set(type,buffer);}).catch(()=>{decodedBeds.set(type,null);}));
  }
  const buffer=decodedBeds.get(type);
  if(!buffer || !buffer.duration)return;
  if(!beds.has(type)){
    const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner();
    source.loop=true;source.buffer=buffer;gain.gain.value=0;
    source.connect(gain).connect(stereo).connect(ctx.destination);
    source.start(0,handClock%buffer.duration);beds.set(type,{source,gain,stereo});
  }
  const voice=beds.get(type);
  voice.gain.gain.setTargetAtTime(weight,ctx.currentTime,.20);voice.stereo.pan.setTargetAtTime(pan,ctx.currentTime,.20);
}
function driveSound(time,on){
  if(!handEngine.context)return;
  handEngine.update(handBike,handRide&&on);
  const active=new Set();
  if(handRide&&on&&handEngine.enabled){
    for(const [type,start,stop,volume,pan,attack,release] of window.DRIVE_CUES){
      if(time<=start||time>=stop)continue;
      active.add(type);
      soundBed(type,volume*smooth(0,attack,time-start)*smooth(0,release,stop-time),pan);
    }
  }
  for(const type of [...beds.keys()])if(!active.has(type))soundBed(type,0,0);
}
function setupHandInputs(){
  window.addEventListener('keydown',e=>{
    if(!handRide||!handKeys[e.code]||e.target?.tagName==='SELECT')return;
    e.preventDefault();if(playing)heldKeys.add(e.code);
  });
  window.addEventListener('keyup',e=>heldKeys.delete(e.code));
  window.addEventListener('blur',clearHands);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearHands();});
  for(const button of document.querySelectorAll('[data-hand]')){
    button.onpointerdown=e=>{if(!playing)return;e.preventDefault();button.setPointerCapture(e.pointerId);heldTouches.set(e.pointerId,button.dataset.hand);};
    button.onpointerup=button.onlostpointercapture=button.onpointercancel=e=>heldTouches.delete(e.pointerId);
  }
}
