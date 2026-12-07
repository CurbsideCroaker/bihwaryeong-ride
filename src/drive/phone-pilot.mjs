const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));

export function autopilot(bike,length){
  const road=bike.road,s=bike.station,v=bike.speed;
  const preview=3.3+.36*v;
  const dx=road.x(s+preview)-bike.x;
  const headingError=angle(-Math.atan2(dx,preview)-bike.yaw);
  const curvature=2*Math.sin(headingError)/Math.hypot(dx,preview);
  const wheelLimit=.53/(1+.019*v*v);
  const steering=clamp(Math.atan(1.43*curvature)/wheelLimit,-1,1);

  // Look through the bend far enough to brake before entering it.
  const phase=((s%length)+length)%length;
  const cruise=17+7*clamp((phase-145)/45,0,1);
  let target=cruise;
  for(const lead of [0,4,10,20,32]){
    const bend=Math.abs(angle(road.axis(s+lead+2)-road.axis(s+lead-2)))/4;
    const cornerSpeed=Math.sqrt(4.8/Math.max(.005,bend));
    target=Math.min(target,Math.sqrt(cornerSpeed*cornerSpeed+7*lead));
  }
  const grade=(road.y(s+.5)-road.y(s-.5))*Math.cos(bike.yaw);
  const effort=(.52+.0025*v*v+2.8*grade+1.7*(target-v))/Math.max(3,7.9-4.3*v/29);
  return {left:Math.max(0,steering),right:Math.max(0,-steering),throttle:clamp(effort,0,1),brake:clamp(-effort*.4,0,1)};
}
