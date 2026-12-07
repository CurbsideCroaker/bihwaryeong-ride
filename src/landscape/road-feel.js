// A bent two-bone chain holds each glove to its own grip as the torso settles on the springs.
const arms=[],suspensionLinks=[];
const vertical=V(0,1,0);
const metalBlue=mat("#454c51",{metalness:.69,roughness:.32});
const sandCast=mat("#767979",{metalness:.63,roughness:.40});
const leatherEdge=mat("#614e3c",{roughness:.73});
function sleeve(parent,length,radii){
  const [cap,bicep,cuff]=radii;
  shell(parent,silk,[[0,0,cap,cap*.92],[length*.12,.003,bicep,bicep*.92],
    [length*.46,.006,bicep*.91,bicep*.87],[length*.73,0,cuff*1.10,cuff*1.14],
    [length*.86,.002,cuff*1.15,cuff],[length,.001,cuff,cuff*.92]],"y",.96,.027);
}
for(const side of [-1,1]){
  const upper=group(bike),lower=group(bike),hand=group(bike);
  const humerus=.271, forearm=.259;
  sleeve(upper,humerus,[.064,.088,.060]);sleeve(lower,forearm,[.060,.066,.041]);
  oval(upper,silk,0,humerus-.008,0,.064,.053,.063);
  // Supple gathers are raised only on the outside and fold into the elbow crease.
  for(let j=0;j<3;j++){
    const h=humerus-.044-j*.014,r=.056+j*.002;
    pipe(upper,silk,[[side*r,h,.007],[side*r*.82,h-.008,r*.57],[side*r*.38,h-.017,r*.88]],.0062,10);
  }
  for(let j=0;j<2;j++)oval(lower,j?leather:binding,0,forearm-.039+j*.014,0,.045,.009,.045);
  oval(hand,leather,0,.015,.021,.051,.043,.055);
  oval(hand,leatherEdge,side*.033,.032,.010,.018,.022,.047);
  for(let j=0;j<4;j++){
    const x=side*(j-1.5)*.019;
    pipe(hand,leather,[[x,.031,.005],[x,.027,-.029],[x,.003,-.043],[x,-.018,-.029]],.010,15);
    pipe(hand,leatherEdge,[[x-.003,.038,-.002],[x+.003,.037,-.016]],.0025,5);
  }
  pipe(hand,leather,[[-side*.04,.027,.023],[-side*.056,.01,.006],[-side*.041,-.016,-.003]],.013,12);
  for(const part of [upper,lower,hand])batch(part);
  arms.push({side,upper,lower,hand,humerus,forearm,angle:0,error:0});
}
const joineryStations=[17.5,34.4,46.8,61.4,76.2,88.3,184.5,236.4,282.2,406.4,511.8,551.7];
const jointFace=mat("#484340",{metalness:.26,roughness:.78});
for(const s of joineryStations){
  const g=group(layer,roadX(s),roadY(s)+.045,-s,axis(s));
  g.rotation.order="YXZ";
  g.rotation.x=Math.atan((roadY(s+.2)-roadY(s-.2))/.4);
  const width=halfWidth(s)*2/Math.hypot(1,(roadX(s+.2)-roadX(s-.2))/.4);
  box(g,jointFace,0,.004,0,width,.018,.083);
  for(let side of [-1,1])box(g,metalBlue,0,.012,side*.045,width,.009,.012);
}
function roadImpulse(s){
  const u=wrap(s,L);
  let y=.0027*Math.sin(2.4*u)+.0031*Math.sin(3.8*u+.6);
  for(const mark of joineryStations){
    const d=u-mark;
    if(Math.abs(d)<.72)y+=.021*Math.exp(-d*d/.059);
  }
  return y;
}
// This damped analytical response can be evaluated when scrubbing or starting at any frame.
function springResponse(s,speed,delay){
  const u=wrap(s-speed*delay,L);
  let y=.0025*Math.sin(2.4*u-.81);
  for(const mark of joineryStations){
    const age=(u-mark)/speed;
    if(age>0&&age<1.1)y+=.065*Math.exp(-age*6.85)*Math.sin(age*21);
  }
  return y;
}
function telescopicLink(side,isFront){
  const link=group(bike),x=side*(isFront?.126:.158);
  const base=isFront?V(x,.355,-.72):V(x,.39,.65);
  const top=isFront?V(x,.87,-.50):V(x,.805,.47);
  const len=base.distanceTo(top);
  rod(link,metalBlue,[0,0,0],[0,len*.56,0],isFront?.036:.027);
  rod(link,engineAlloy,[0,len*.41,0],[0,len,0],isFront?.024:.016);
  if(isFront){
    for(const j of [.06,.14,.48,.55])oval(link,gunmetal,0,len*j,0,.038,.008,.038);
  }else{
    const points=[];
    for(let k=0;k<=160;k++){
      const q=k/160,a=q*TAU*8.5;
      points.push([.038*Math.cos(a),len*(.15+.68*q),.038*Math.sin(a)]);
    }
    pipe(link,metalBlue,points,.0065,160);
    for(const j of [.13,.84])oval(link,engineAlloy,0,len*j,0,.045,.009,.045);
  }
  batch(link);
  suspensionLinks.push({link,base,top,len,isFront});
}
for(const sign of [-1,1]){
  telescopicLink(sign,false);telescopicLink(sign,true);
}
function followSegment(object,a,b,nominal){
  const d=b.clone().sub(a);
  object.position.copy(a);
  object.scale.y=d.length()/nominal;
  object.quaternion.setFromUnitVectors(vertical,d.normalize());
}
function onChassis(p){return p.clone().applyQuaternion(chassis.quaternion).add(chassis.position);}
function poseRide(t,station,speed,tuck,bank,bend){
  const front=roadImpulse(station+.72),back=roadImpulse(station-.71);
  wheels[0].position.y=.355+back;wheels[1].position.y=.355+front;
  const f=springResponse(station+.72,speed,.020),r=springResponse(station-.71,speed,.020);
  const bodyLoad=(f+r)*.5, floating=(springResponse(station+.72,speed,.085)+springResponse(station-.71,speed,.085))*.5;
  chassis.position.y=bodyLoad;
  chassis.rotation.x=(f-r)/1.43;
  for(const q of suspensionLinks){
    const foot=q.base.clone();foot.y+=q.isFront?front:back;
    followSegment(q.link,foot,onChassis(q.top),q.len);
  }
  const anticipation=clamp(bend*speed*2.6,-.32,.32);
  riderUpper.position.set(-bank*.055,.908+.28*bodyLoad+.67*floating,.159+.20*(floating-bodyLoad));
  riderUpper.rotation.set(-.15-.29*tuck-1.22*(bodyLoad-floating)+.012*Math.sin(t*2.07),
    anticipation*.38,bank*.29+anticipation*.12,"YXZ");
  head.rotation.set(.070+.19*tuck+.38*(bodyLoad-floating),clamp(bend*8.5,-.31,.31),-bank*.54,"YXZ");
  for(const arm of arms){
    const side=arm.side, shoulder=V(side*.183,.358,-.149).applyQuaternion(riderUpper.quaternion).add(riderUpper.position);
    const grip=onChassis(V(side*.342,.980,-.380));
    const wrist=onChassis(V(side*.342,1.002,-.341));
    const axis=wrist.clone().sub(shoulder),range=axis.length();axis.normalize();
    const along=(arm.humerus**2-arm.forearm**2+range**2)/(2*range);
    const perpendicular=Math.sqrt(Math.max(.00001,arm.humerus**2-along**2));
    const away=V(side*(.76+.22*tuck),-.83,.47);
    away.addScaledVector(axis,-away.dot(axis)).normalize();
    const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(away,perpendicular);
    followSegment(arm.upper,shoulder,elbow,arm.humerus);
    followSegment(arm.lower,elbow,wrist,arm.forearm);
    arm.hand.position.copy(grip);arm.hand.quaternion.copy(chassis.quaternion);
    arm.angle=Math.acos(clamp(shoulder.clone().sub(elbow).normalize().dot(wrist.clone().sub(elbow).normalize()),-1,1))*180/Math.PI;
    const attachment=V(0,.022,.039).applyQuaternion(arm.hand.quaternion).add(arm.hand.position);
    arm.error=attachment.distanceTo(wrist);
  }
  return {front,back,bodyLoad};
}
// The V-twin has two separate heads, machined fin edges, curved leads and a timing chest.
const motorAssembly=group(chassis);
for(const sign of [-1,1]){
  const barrel=group(motorAssembly,0,.478,-.097);
  barrel.rotation.x=sign*.49;
  rod(barrel,gunmetal,[0,-.005,0],[0,.21,0],.09,.076);
  for(let j=0;j<7;j++){
    const h=.039+j*.023;
    const o=oval(barrel,j%2?metalBlue:sandCast,0,h,0,.128-j*.002,.009,.09-j*.002);
  }
  oval(barrel,metalBlue,0,.198,0,.115,.034,.083);
  for(const sd of [-1,1]){
    rod(barrel,engineAlloy,[sd*.083,.025,-.044],[sd*.083,.197,-.044],.007);
    oval(barrel,engineAlloy,sd*.082,.226,-.044,.012,.006,.012);
  }
  oval(barrel,leatherEdge,.103,.18,.024,.017,.019,.017);
}
for(const side of [-1,1]){
  oval(motorAssembly,metalBlue,side*.113,.458,-.082,.055,.113,.148);
  oval(motorAssembly,sandCast,side*.153,.449,-.077,.023,.086,.101);
  pipe(motorAssembly,gunmetal,[[side*.104,.684,-.146],[side*.123,.723,-.109],[side*.117,.748,-.059],[side*.083,.747,-.024]],.0085);
}
batch(motorAssembly);
const cloakClock={value:0},cloakPush={value:0};
coat.onBeforeCompile=(shader)=>{
  shader.uniforms.cloakClock=cloakClock;shader.uniforms.cloakPush=cloakPush;
  shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nuniform float cloakClock,cloakPush;")
    .replace("#include <begin_vertex>",`#include <begin_vertex>
      float hem=(1.-smoothstep(-.14,.077,position.y))*smoothstep(-.03,.24,position.z);
      transformed.x+=hem*(.021*sin(cloakClock*5.4-position.x*11.)+.024*cloakPush);
      transformed.y+=hem*.025*sin(cloakClock*7.-position.x*16.);
      transformed.z+=hem*.035*(.65+.35*sin(cloakClock*5.8+position.x*9.));`);
};

