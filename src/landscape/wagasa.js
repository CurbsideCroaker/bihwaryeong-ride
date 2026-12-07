// Lantern-lit workshops at the end of the lakeshore air their oiled-paper umbrellas.
const umbrellaRandom=rng(515301);
function paintedPaper(base,ring,ink){
  const cv=document.createElement("canvas");cv.width=cv.height=512;
  const c=cv.getContext("2d");c.fillStyle=base;c.fillRect(0,0,512,512);
  c.strokeStyle=ring;
  for(let r of [75,81,202,208,225]){c.beginPath();c.arc(256,256,r,0,TAU);c.lineWidth=r===202?4:2;c.stroke();}
  for(let i=0;i<44;i++){
    const a=i/44*TAU;c.strokeStyle=i%2?"rgba(39,25,19,.22)":"rgba(246,224,172,.24)";
    c.beginPath();c.moveTo(256+14*Math.sin(a),256+14*Math.cos(a));c.lineTo(256+252*Math.sin(a),256+252*Math.cos(a));c.lineWidth=1.7;c.stroke();
  }
  for(let i=0;i<7500;i++){c.fillStyle=i%2?"rgba(255,242,209,.07)":"rgba(52,31,29,.07)";c.fillRect(umbrellaRandom()*512,umbrellaRandom()*512,1.5,3);}
  for(let i=0;i<7;i++){
    let a=i*TAU/7+.16;c.save();c.translate(256+169*Math.cos(a),256+169*Math.sin(a));c.rotate(a+.3);
    c.fillStyle=ink;
    for(let j=0;j<5;j++){c.save();c.rotate(j*TAU/5);c.beginPath();c.ellipse(0,-5,2.8,5.5,.22,0,TAU);c.fill();c.restore();}
    c.restore();
  }
  return canvasTex(cv);
}
const wagasaPapers=[["#a94331","#edc188","#e9c689"],["#d8b783","#90593c","#9a503c"],["#536665","#bdab86","#e4c89b"],["#a36750","#ebcea0","#f4d6af"]].map(([a,b,c])=>mat("#ffffff",{map:paintedPaper(a,b,c),roughness:.9,side:T.DoubleSide,emissive:a,emissiveIntensity:.12}));
const spokes=44,canopyP=[],canopyUV=[],canopyIx=[];
for(let j=0;j<=10;j++) for(let i=0;i<=spokes*2;i++){
  let r=.015+.985*j/10,a=i*TAU/(spokes*2),sag=i%2?.012*r:0;
  canopyP.push(r*Math.cos(a),.355*(1-r**1.4)-sag,r*Math.sin(a));
  canopyUV.push(.5+.492*r*Math.cos(a),.5+.492*r*Math.sin(a));
  if(i&&j){let k=j*(spokes*2+1)+i,d=spokes*2+1;canopyIx.push(k-d-1,k-d,k,k-d-1,k,k-1);}
}
const wagasaSkin=geometry(canopyP,null,canopyIx,canopyUV);
const umbrellaParts = group(new T.Group());
for(let i=0;i<spokes;i++){
  const a=i*TAU/spokes,x=Math.cos(a),z=Math.sin(a);
  rod(umbrellaParts,timber,[0,.308,0],[x*.60,.165,z*.60],.009);
  rod(umbrellaParts,timber,[x*.60,.165,z*.60],[x,-.009,z],.007);
}
rod(umbrellaParts,blackwood,[0,-1.05,0],[0,.384,0],.022,.018);
oval(umbrellaParts,bronze,0,.365,0,.09,.055,.09);
batch(umbrellaParts);
function paperParasol(p,x,y,z,size,tilt,twist,col){
  const o=group(p,x,y,z,twist);
  o.rotation.z=tilt;o.scale.setScalar(size);
  o.add(umbrellaParts.clone());mesh(wagasaSkin,wagasaPapers[col%4],o);
  const socket=V(0,-1.05,0).multiplyScalar(size).applyQuaternion(o.quaternion).add(o.position);
  const foot=V(0,-1,0).applyQuaternion(o.quaternion);
  foot.multiplyScalar((socket.y-.08)/-foot.y).add(socket);
  rod(p,blackwood,socket.toArray(),foot.toArray(),.029);
  part(p,cylG,sill,foot.x,.08,foot.z,.16,.16,.16);
}
for(let j=0;j<19;j++){
  const s=502+j*4.9,side=(j%3===0?1:-1),x=roadX(s)+side*(halfWidth(s)+1.05+umbrellaRandom()*.8);
  const g=group(layer,x,terrainH(x,s),-s,axis(s));
  if(j%3===1){
    box(g,blackwood,side*.9,.44,0,2,.85,3.15);
    box(g,timber,side*.9,.91,0,2.18,.145,3.33);
    for(let k=0;k<3;k++)paperParasol(g,side*(.51+k*.46),1.53+k*.08,-1.0+k*.94,.77+.12*k,side*(.86-.08*k),.3+k*.16,(k+j)%4);
  }else{
    paperParasol(g,side*.18,2.19,0,1.35+umbrellaRandom()*.24,side*(.15+umbrellaRandom()*.42),umbrellaRandom()*.6,j%4);
    if(j%2===0){lantern(g,-side*.25,1.46,.15,.74);glowPoints.push([x,terrainH(x,s)+1.48,-s,.7]);}
  }
}
for(let j=0;j<7;j++){
  const station=510+j*11.1,side=j%3===0?1:-1;
  const x=roadX(station)+side*8.9,yy=terrainH(x,station),g=group(layer,x,yy,-station,axis(station)-side*Math.PI*.5);
  box(g,boards,0,1.63,0,6.1,3.26,3.02);roof(g,0,3.38,0,3.96,2.49,1.22);
  for(let k=0;k<3;k++){panels(g,-2.02+k*2,1.72,1.525,1.71,1.91,j+k);lantern(g,-2.28+k*2.17,2.8,1.91,.60);}
  part(g,plane,signM[(j+2)%8],-2.76,2.16,1.82,.30,1.19,1);
}
const parasolTempleStation=566,parasolTempleX=roadX(parasolTempleStation)+24;
temple(layer,parasolTempleX,terrainH(parasolTempleX,parasolTempleStation),-parasolTempleStation,-.52,3,.83);
// Low susuki heads give the opening wheel-level shot a sliding foreground.
for(let i=0;i<155;i++){
  const s=7+umbrellaRandom()*35,sg=i%5===0?-1:1;
  const x=roadX(s)+sg*(halfWidth(s)-.07+umbrellaRandom()*1.14),size=.35+umbrellaRandom()*.44;
  part(layer,ears[i%3],forestMaterial,x,terrainH(x,s),-s,size,size,size).rotation.y=umbrellaRandom()*TAU;
}
