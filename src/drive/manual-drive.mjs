// Single-track steering in map coordinates. Station increases towards world -Z.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const shortest = (a, b) => Math.atan2(Math.sin(b-a), Math.cos(b-a));
const follow = (a, b, rate, dt) => a+(b-a)*(-Math.expm1(-rate*dt));
const wheelbase = 1.43;

export class Motorcycle {
  constructor(road, start) {
    this.road=road;
    this.travelled=0;
    this.place(start);
  }
  place(station) {
    this.station=station;
    this.x=this.road.x(station);
    this.yaw=this.road.axis(station);
    this.speed=0;
    this.steer=0;
    this.bank=0;
    this.brake=0;
    this.throttle=0;
    this.onEdge=false;
  }
  update(elapsed, input) {
    // Substeps keep a narrow bridge solid even when the GPU has a slow frame.
    const span=clamp(elapsed,0,.25);
    const steps=Math.max(1,Math.ceil(span*90)), dt=span/steps;
    for(let i=0;i<steps;i++)this.step(dt,input);
  }
  step(dt,input) {
    const road=this.road, steer=input.right-input.left;
    this.brake=input.brake;
    this.throttle=input.throttle*(1-this.brake);
    const v=this.speed,grade=(road.y(this.station+.4)-road.y(this.station-.4))/.8;
    // Positive yaw points left on this map. Maximum steering falls with speed.
    const limit=.53/(1+.019*v*v);
    this.steer=follow(this.steer,-steer*limit,7.5,dt);
    const resistance=v>0?.52+.0025*v*v:0;
    const downhill=v>0 || this.throttle ? 2.8*grade*Math.cos(this.yaw):0;
    const drive=this.throttle*(7.9-4.3*v/29);
    this.speed=clamp(v+(drive-resistance-downhill-this.brake*14.8)*dt,0,29);
    const speed=(v+this.speed)*.5, yawRate=speed*Math.tan(this.steer)/wheelbase;
    const yaw=this.yaw+yawRate*dt,ds=speed*dt/Math.hypot(1,grade*Math.cos(yaw));
    const next=this.station+ds*Math.cos(yaw);
    const roadAngle=road.axis(next), centre=road.x(next);
    const angle=clamp(shortest(roadAngle,yaw),-.93,.93);
    this.yaw=roadAngle+angle;
    const normalScale=1/Math.max(.5,Math.cos(roadAngle));
    const footprint=(.32+.77*Math.abs(Math.sin(angle)))*normalScale;
    const clearance=Math.max(.55,road.halfWidth(next)-footprint);
    const raw=this.x-ds*Math.sin(this.yaw);
    const side=clamp(raw-centre,-clearance,clearance);
    this.onEdge=Math.abs(raw-centre)>clearance;
    if(this.onEdge){
      this.speed=Math.max(0,this.speed-(1.4+.12*this.speed)*dt);
      if(Math.sign(angle)===-Math.sign(side))this.yaw=roadAngle+follow(angle,0,8,dt);
    }
    // Distance travelled by the contact patch, including grade and side movement.
    const nextX=centre+side;
    this.travelled+=Math.hypot(nextX-this.x,next-this.station,road.y(next)-road.y(this.station));
    this.x=nextX;this.station=next;
    this.bank=follow(this.bank,clamp(Math.atan(this.speed*yawRate/9.81),-.39,.39),7.8,dt);
  }
}
