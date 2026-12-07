import * as T from 'three';

export const cinemaStep=4;
export const cinemaOffset=2000;
export const cinemaFov=88;
const tmp=new T.Vector3(), local=new T.Vector3(),inverse=new T.Quaternion();
const bikePoint=new T.Vector3();
const silhouette=[[0,.32,1.03],[0,.32,-1.03],[-.43,.91,-.36],[.43,.91,-.36],[0,1.73,-.12],[0,.05,.70],[0,.05,-.72]];
function horizontalLimits(camera,bike,height){
  inverse.copy(camera.quaternion).invert();let min=Math.PI,max=-Math.PI;
  const sin=Math.sin(bike.yaw),cos=Math.cos(bike.yaw);
  for(const [x,y,z] of silhouette){
    bikePoint.set(bike.x+x*cos+z*sin,height+y,-bike.station-x*sin+z*cos).sub(camera.position).applyQuaternion(inverse);
    const bearing=Math.atan2(bikePoint.x,Math.max(.08,-bikePoint.z));min=Math.min(min,bearing);max=Math.max(max,bearing);
  }
  return [min,max];
}
const clamp=T.MathUtils.clamp,rad=T.MathUtils.degToRad,deg=T.MathUtils.radToDeg;

export function setRideView(camera,bike,mode,settings,course,frames,j){
  const road=bike.road,s=bike.station,lane=bike.x-road.x(s),aspect=camera.aspect;
  const cinematic=mode==='cinema';
  const f=s/frames.course.step-j;
  const a=frames.get(j),b=frames.get(j+1);
  let lens=61;
  if(cinematic){
    camera.position.copy(a.eye);
    camera.position.z-=Math.floor(j/frames.count)*course.length;
    tmp.copy(b.eye);tmp.z-=Math.floor((j+1)/frames.count)*course.length;
    camera.position.lerp(tmp,f);
    camera.quaternion.copy(a.quaternion).slerp(b.quaternion,f);
    lens=T.MathUtils.lerp(a.lens,b.lens,f);
  }else{
    const tail=s-4.85*Math.cos(road.axis(s)),follow=aspect<1?.76:.48;
    camera.position.set(road.x(tail)+.16+lane*follow,road.y(tail)+2.22,-tail);
    camera.up.set(0,1,0);camera.lookAt(road.x(s+9)+lane*follow,road.y(s+9)+1.14,-(s+9));
    camera.rotateZ(bike.bank*.035);
  }
  const srcWidth=Math.tan(rad(frames.course.fov/2))*course.sw/course.sh;
  let tangent=Math.tan(rad(lens/2));
  let limits=null;
  if(cinematic&&aspect<1){
    const height=road.y(s);
    tmp.set(bike.x,height+.90,-s);local.copy(camera.position).sub(tmp);
    const distance=local.length(),pull=Math.max(0,3.5-distance)*.36;
    if(distance>.1)camera.position.addScaledVector(local,pull/distance);
    limits=horizontalLimits(camera,bike,height);
    const halfAngle=(limits[1]-limits[0])*.5;
    tangent=Math.max(tangent,Math.tan(halfAngle)/(.85*aspect));
  }
  tangent/=1+settings.zoom*.32;
  tangent=Math.min(tangent,Math.tan(rad(frames.course.fov*.48)),srcWidth*.90/aspect);
  const fov=deg(2*Math.atan(tangent));
  if(Math.abs(fov-camera.fov)>.002){camera.fov=fov;camera.updateProjectionMatrix();}
  if(cinematic){
    // Keep the rider in the portrait crop while preserving the landmark's authored framing.
    tmp.set(bike.x,road.y(s)+.92,-s).sub(camera.position);
    local.copy(tmp).applyQuaternion(inverse.copy(camera.quaternion).invert());
    if(local.z<-.1){
      const yaw=Math.atan2(local.x,-local.z),allowYaw=Math.atan(tangent*aspect*.46);
      let turn=yaw-clamp(yaw,-allowYaw,allowYaw);
      if(limits){
        const bound=Math.atan(tangent*aspect*.87),lo=limits[1]-bound,hi=limits[0]+bound;
        turn=lo<=hi?clamp(turn,lo,hi):(lo+hi)/2;
      }
      camera.rotateY(-turn);
      local.copy(tmp).applyQuaternion(inverse.copy(camera.quaternion).invert());
      const pitch=Math.atan2(local.y,-local.z),low=-Math.atan(tangent*.43),high=Math.atan(tangent*.27);
      camera.rotateX(pitch-clamp(pitch,low,high));
    }
  }
  // Reserve enough recorded field of view when shifting the frame on wide screens.
  const free=Math.max(0,Math.atan(srcWidth)-Math.atan(tangent*aspect));
  camera.rotateY(-settings.pan*Math.min(rad(8),free*.65));
}

export function drawDissolve(source,overlay){
  const ctx=overlay.getContext('2d',{alpha:false});
  if(!ctx)return;
  overlay.getAnimations().forEach(animation=>animation.cancel());
  overlay.width=source.width;overlay.height=source.height;
  ctx.drawImage(source,0,0);
  overlay.animate([{opacity:1},{opacity:0}],{duration:230,easing:'ease-out'});
}
