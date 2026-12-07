// Read the two packed DEM bands on the CPU so that distant views and the placement
// of every grass tuft, tree and animal agree with the geometry underneath.
function asoRaster(texture){
 const c=document.createElement('canvas'),im=texture.image;
 c.width=im.width;c.height=im.height;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
 const bytes=ctx.getImageData(0,0,c.width,c.height).data,values=new Float32Array(c.width*c.height);
 for(let i=0;i<values.length;i++)values[i]=(bytes[i*4]*256+bytes[i*4+1])*.1;
 return (u,v)=>{
  const x=clamp(u,0,1)*(c.width-1),y=clamp(v,0,1)*(c.height-1),ix=Math.floor(x),iy=Math.floor(y);
  const x1=Math.min(c.width-1,ix+1),y1=Math.min(c.height-1,iy+1);
  return mix(mix(values[iy*c.width+ix],values[iy*c.width+x1],x-ix),mix(values[y1*c.width+ix],values[y1*c.width+x1],x-ix),y-iy);
 };
}
const asoConeSample=asoRaster(tex.aso_elevation),asoRimSample=asoRaster(tex.aso_horizon);
const duneSurvey=asoRaster(tex.tottori_dem);
function duneSurveyUV(x,s){
 const dx=(x+8.)/.62,ds=(s-4959.)/.62;
 return [(.976*dx-.218*ds+142.)/1920.+.5,(.218*dx+.976*ds-63.)/1380.+.5];
}
function surveyToRide(e,n){
 return [(.976*(e-142.)+.218*(n+63.))*.62-8.,(-.218*(e-142.)+.976*(n+63.))*.62+4959.];
}
function sandSurveyY(x,s){
 const [u,v]=duneSurveyUV(x,s),real=duneSurvey(u,v);
 return real*.70-9.48-.71*(1.-smooth(.05,1.3,real));
}
function duneRoadGrade(s){
 const stationY=t=>sandSurveyY(roadX(t),t);
 return .41*stationY(s)+.235*(stationY(s-2.45)+stationY(s+2.45))+.06*(stationY(s-5.)+stationY(s+5.))
   +.17+.59*zone(s,4847,4883,4916,4948);
}
function duneLand(x,s,base){
 const weight=zone(s,4770,4862,5110,5142);if(!weight)return base;
 const d=Math.abs(x-roadX(s)),h=sandSurveyY(x,s);
 return mix(base,mix(roadY(s)-.105,h,smooth(3.66,8.6,d)),weight);
}
const coneX=-83.5,coneS=4331.5;
function asoMeadow(x,s){
 const dx=x-coneX,dy=s-coneS,rr=Math.hypot(dx,dy);
 // The actual survey is turned slightly toward the new ridge road. Its crater lip is untouched.
 const u=.5+(.96*dx+.28*dy)/(940*.43),v=.5+(-.28*dx+.96*dy)/(940*.43);
 const survey=asoConeSample(u,v)-874.24;
 const n=fractal(x*.028,s*.024);
 const forward=zone(s,4365,4431,4457,4515)*(12.+15.*fractal(x*.028,s*.029));
 return -19.1+forward+mix(3.0*Math.sin(s*.023)+3.0*Math.sin(x*.029+s*.016)+4.*(n-.5),survey*.48,1.-smooth(85.,141.,rr));
}
function pampasLand(x,s,old){
 const w=zone(s,4161,4232,4518,4610);if(!w)return old;
 const d=x-roadX(s),g=roadY(s)-.15,n=fractal(x*.065,s*.088);
 const cut=zone(s,4294,4337,4365,4408);
 const hill=g+smooth(3.9,22.,d)*(2.8+5.6*n)+smooth(15.,57.,d)*(6.9+7.1*n)
     +cut*smooth(4.35,9.7,d)*(4.1+2.4*n);
 const rim=zone(s,4182,4222,4245,4287),k=-d;
 const brink=g+smooth(3.9,13.1,k)*(.6+rim*(5.+4.2*n));
 const drop=mix(brink,asoMeadow(x,s),smooth(5.+rim*5.,39.-rim*3.,k));
 return mix(old,d<0?drop:hill,w);
}

// Widths and axes are deliberately independent. The eight exposures belong to
// one ridge, with talus at its foot and V-shaped cuts between its harder ribs.
const tuffFaces=[
 // station, distance west of the road, horizontal radii, height, strike
 [4432,65,12,21,22,-.34],[4469,90,20,28,37,.31],
 [4483,57,11,13,26,-.28],[4501,83,19,22,43,.51],
 [4519,72,10,12,53,-.37],[4531,68,8,9,43,.32],
 [4560,73,23,19,50,.33],[4601,50,14,27,37,-.66]
].map(([s,d,rx,rz,h,turn])=>({x:roadX(s)-d,s,rx,rz,h,cs:Math.cos(turn),sn:Math.sin(turn)}));
function brookOffset(s){return 17.9+3.4*Math.sin((s-4390)*.062)+1.8*Math.cos((s-4390)*.098);}
function brookLevel(s){return roadY(s)-3.35-.36*Math.sin((s-4400)*.067);}
function eightPeakLand(x,s,old){
 const weight=zone(s,4360,4412,4600,4676);if(!weight)return old;
 const d=x-roadX(s),w=-d,r=brookOffset(s),n=fractal(x*.066,s*.061);
 const ground=roadY(s)-.16,water=brookLevel(s);
 if(d>0){
  const east=ground+smooth(4.1,26.,d)*(5.5+8.*n)+smooth(21.,76.,d)*(17.+10.*Math.sin(s*.033)+13.*n);
  return mix(old,east,weight);
 }
 const channel=mix(ground,water-1.38+.52*n,smooth(3.8,r-3.3,w));
 let height=mix(channel,water+1.12+2.4*n,smooth(r+2.9,r+9.4,w));
 height+=smooth(r+7.,r+34.,w)*(7.4+8.6*n);
 height+=smooth(62.,119.,w)*(17.2+12.*Math.sin((s-4386)*.037)+15.*n);
 if(w>27.){
  const talus=height,shift=fractal(x*.21,s*.16)-.50;
  let relief=0;
  for(const p of tuffFaces){
   const dx=x-p.x,dz=s-p.s;
   if(Math.abs(dx)>p.rx*3.5||Math.abs(dz)>p.rz*3.3)continue;
   const u=(dx*p.cs-dz*p.sn)/p.rx,v=(dx*p.sn+dz*p.cs)/p.rz;
   const radius=Math.pow(Math.abs(u)**2.75+Math.abs(v)**2.75,1/2.75);
   const ledges=radius+.145*(n-.5)+.065*shift+.072*Math.sin(dz*.32+dx*.19);
   const exposed=.20*(1.-smooth(.84,1.71,ledges))+.58*(1.-smooth(.72,1.015,ledges))
       +.22*(1.-smooth(.08,.80,ledges+.13*v));
   const split=p.s===4519?.20*Math.exp(-((u+.30*v-.13)**2)/.029):0.;
   const shoulder=p.s===4501?.22*smooth(-.40,.73,u+.45*v):p.s===4531?.17*smooth(-.79,.63,v-.93*u):0.;
   const top=smooth(.60,.91,exposed);
   relief=Math.max(relief,p.h*(exposed-top*(split+shoulder)+top*.065*Math.sin(2.9*u-3.5*v+p.s)));
  }
  height=talus+relief;
 }
 return mix(old,height,weight);
}

function karstFloor(x,s,old){
 const blend=zone(s,4556,4626,4806,4885);if(!blend)return old;
 const d=x-roadX(s),w=-d,g=roadY(s)-.14,n=fractal(x*.073,s*.059);
 const deep=zone(s,4631,4657,4777,4806),brook=brookOffset(s);
 const stream=mix(g,brookLevel(s)-1.3+.52*n,smooth(3.85,brook-3.3,w))
     +smooth(brook+2.,brook+11.,w)*(3.8+2.8*n)+smooth(27.,53.,w)*(8.6+7.2*n);
 const west=mix(stream,mix(g,-6.52+.26*n,smooth(3.72,6.2,w))
    +smooth(39.,53.,w)*(13.+8.8*n),deep);
 const right=g+smooth(4.3,18.,d)*(3.6+5.4*n)+smooth(16.,52.,d)*(12.+11.*n)
     +7.*zone(s,4594,4629,4660,4686)*smooth(11.,23.,d);
 return mix(old,d>0?right:west,blend);
}

// Local survey coordinates in metres, east and north from the Natane Island pin.
// Longitudinal compression keeps the photographed chain in its correct order.
const iwamiSample=asoRaster(tex.iwami_relief),iwamiSeaLevel=-9.415;
function iwamiUV(x,s){return [((s-5217.)/.60+360.)/960.,(-(x+84.)/.52-34.+540.)/810.];}
function iwamiXY(e,n){return [-84.-.52*(n+34.),5217.+.60*e];}
function iwamiRaw(x,s){
 const [u,v]=iwamiUV(x,s),h=iwamiSample(u,v);
 const rock=smooth(1.,8.,h)*(1.-smooth(44.,58.,h));
 const f=fractal(x*.19,s*.14),shelves=.64*Math.sin(h*1.08+.46*Math.sin(x*.21))+.73*(2.*f-1.)+.54*Math.abs(Math.sin(x*.32+s*.18+.68*f));
 return iwamiSeaLevel+.71*h+rock*shelves-2.85*(1.-smooth(.075,1.6,h));
}
function iwamiLand(x,s,prior){
 const blend=zone(s,5017,5082,5343,5394);if(!blend)return prior;
 const d=x-roadX(s),datum=roadY(s)-.145,raw=iwamiRaw(x,s),field=fractal(.091*x,s*.083);
 const shoreLeft=-d;
 const knoll=zone(s,5062,5090,5119,5143);
 const shelf=datum+(d<0?1.2+8.6*knoll:2.4+4.9*field)*smooth(4.7,14.1,Math.abs(d));
 const view=zone(s,5102,5143,5257,5308);
 const lip=mix(10.7+6.2*Math.sin(s*.056)+4.1*field+3.3*knoll,4.65+1.7*field,view);
 let shore=mix(shelf-view*2.8*smooth(3.8,9.8,shoreLeft),raw,smooth(lip,lip+10.6-view*3.,shoreLeft));
 const beach=zone(s,5093,5114,5138,5166)+zone(s,5228,5254,5274,5302);
 const reach=shoreLeft-lip-4.,width=(9.+2.7*Math.sin(s*.13))*beach;
 if(beach>.001&&reach>-1.&&reach<width+9.){
  const quartz=iwamiSeaLevel+2.02-.195*reach+.14*(field-.5);
  const mask=smooth(-1.,2.2,reach)*(1.-smooth(width+1.,width+9.,reach));
  shore=mix(shore,Math.max(shore,quartz),mask*beach);
 }
 const interior=mix(shelf,Math.max(raw,datum+2.+5.0*field),smooth(7.8,24.,d));
 const real=d<0?shore:mix(interior,raw,smooth(29.,59.,d));
 return mix(prior,real,blend);
}

const daisenAlt=asoRaster(tex.daisen_relief);
const miyazuHeight=asoRaster(tex.miyazu_survey);
