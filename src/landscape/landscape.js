function aquaStreamY(s){return -2.15-3.95*smooth(1840,1980,s)-.77*smooth(1984,2054,s);}
function hillsideH(x, s) {
  s = wrap(s, L);
  const lateral = x - roadX(s),
    k = Math.abs(lateral),
    n = fractal(x * 0.079, s * 0.066);
  const gorge = smooth(41, 58, s) * (1 - smooth(79, 97, s));
  const shelf = roadY(s) - 0.16 - 0.1 * n;
  const rough = (fractal(x * 0.11, s * 0.085) - 0.48) * 6.5;
  if (s > 171 && s < 521) {
    const basin = zone(s, 224, 244, 305, 321);
    const rice = zone(s, 295, 323, 388, 412);
    const lake = zone(s, 374, 403, 491, 516);
    const grade =
      shelf + smooth(4, 46, k) * (3.3 + rough + 4 * Math.sin(s * 0.063));
    if (lateral < 0) {
      const hollow =
        mix(shelf, -6.3 + rough * 0.22, smooth(3.7, 16, k)) +
        smooth(39, 75, k) * (37 + 9 * Math.sin(s * 0.071) + rough * 1.75) +
        smooth(64, 113, k) * (8 + 7 * Math.cos(s * 0.095));
      const paddy = mix(shelf, -3.8 - 0.027 * k, smooth(4, 12, k));
      const shore =
        mix(shelf, -6.15, smooth(4, 9.8, k)) +
        smooth(115, 146, k) * (16 + rough);
      return mix(mix(mix(grade, hollow, basin), paddy, rice), shore, lake);
    }
    const wall =
      shelf +
      smooth(4, 32, k) * (7 + 11 * basin + rough) +
      smooth(29, 74, k) * (7 + 8 * basin);
    return mix(wall, shelf + smooth(4, 40, k) * (5 + rough * 0.4), rice * 0.65);
  }
  if (lateral > 0)
    return (
      shelf -
      gorge * 12.5 * (1 - smooth(5, 19, k)) +
      smooth(7, 36, k) * (8 + rough + 6 * Math.cos(s * 0.064)) +
      smooth(18, 70, k) * (14 + 10 * Math.sin(s * 0.046))
    );
  const prom =
    17 *
    Math.exp(-Math.pow((s - 108) / 24, 2)) *
    Math.exp(-Math.pow((k - 35) / 18, 2));
  return (
    shelf -
    gorge * 13 * (1 - smooth(17, 69, k)) -
    smooth(5, 27, k) * (8 + 3 * Math.sin(s * 0.07)) +
    smooth(30, 80, k) * (9 + 8 * Math.cos(s * 0.051)) +
    prom * smooth(5, 19, k) +
    rough * smooth(5, 20, k)
  );
}
const castleStation=2595.8,castleX=roadX(castleStation)-52.7,castleBase=22.9,moatLevel=1.68;
function castleTerrain(x,s,baseline){
  const strength=zone(s,2445,2484,2710,2784);
  if(!strength)return baseline;
  const dx=x-roadX(s),k=-dx,n=fractal(x*.062,s*.057),edge=roadY(s)-.14;
  const shore=zone(s,2586,2633,2720,2757);
  const west=mix(edge,mix(-10.+n*2.8,moatLevel-1.68+n*.45,shore),smooth(4.15,16.5,k));
  const farBank=shore*smooth(29.+2.3*Math.sin(.036*s),42.,k)*(7.4+3.8*n);
  const shoulder=west+farBank+smooth(63.,93.,k)*(10.7+12.6*n);
  const ux=x-castleX,uz=castleStation-s;
  const faceX=ux*Math.cos(.66)-uz*Math.sin(.66),faceZ=ux*Math.sin(.66)+uz*Math.cos(.66);
  const citadel=Math.max(Math.abs(faceX)/18.9,Math.abs(faceZ)/15.7);
  const rim=1.+.065*Math.sin(s*.15+x*.18)+.094*(n-.5);
  const rockBench=castleBase-1.22+(.31+2.47*smooth(.72,1.38,citadel))*(n-.49);
  const base=mix(shoulder,rockBench,1.-smooth(.82,2.35*rim,citadel));
  const east=edge+smooth(4.3,29,dx)*(6.3+9.8*n)+smooth(32,71,dx)*(7.4+8.7*n);
  return mix(baseline,dx<0?base:east,strength);
}
const basaltPoolY=-7.4;
function westWallX(s){return roadX(s)-33.-12.*zone(s,2773,2812,2859,2904)-6.3*Math.sin(s*.041+.4)-3.2*Math.sin(s*.099);}
function lipHeight(s,west){
 const n=fractal(s*.029,west?2.1:7.2),openness=zone(s,2764,2794,2907,2944);
 const notch=zone(s,2793,2824,2856,2894);
 return west?9.+openness*(12.+10.*Math.sin((s-2784)*.043)+21.*n)-notch*10.:13.+openness*(32.+23.*n+10.*Math.sin(.052*s));
}
function canyonTerrain(x,s,baseline){
 const strength=zone(s,2684,2750,2944,3001);
 const d=x-roadX(s),w=westWallX(s),n=fractal(x*.083,s*.071);
 const bank=mix(roadY(s)-.12,basaltPoolY-2.2+n*.48,smooth(3.6,8.7,-d));
 const west=mix(bank,lipHeight(s,true)-.68+3.2*(n-.5),smooth(w-3.4,w-9.2,x));
 const east=mix(roadY(s)-.14,lipHeight(s,false)-.8+4.*n,smooth(13.2,22.0,d));
 return mix(baseline,d<0?west:east,strength);
}
const inletLevel=-1.87;
function inletTerrain(x,s,base){
 const d=x-roadX(s), west=-d, shore=roadY(s)-.15, n=fractal(x*.071,s*.053);
 const open=zone(s,2907,2974,3172,3237),shallows=zone(s,3083,3112,3151,3189);
 const shelf=mix(shore,inletLevel-2.85+n*.54,smooth(4.2,17.8,west));
 const ebb=mix(shore,inletLevel-.82+.86*n,smooth(3.8,12.,west))-smooth(36.,75.,west)*3.19;
 const east=shore+smooth(4.7,25.,d)*(3.2+9.3*n)+smooth(26.,73.,d)*(7.+8.*n);
 return mix(base,d<0?mix(shelf,ebb,shallows):east,open);
}
const riceStep=1.34,firstBasin=.11;
function basinEdge(s,height){
 const summit=Math.max(1.1,roadY(s)-.34),u=clamp((height-firstBasin)/(summit-firstBasin),0,1);
 const spread=9.+(117.+13.8*Math.sin(s*.040)+9.5*Math.sin(s*.084+1.7))*zone(s,3150,3230,3392,3448);
 const width=spread;
 const elbows=(18.4*Math.sin(s*.045+u*2.4)+6.4*Math.cos(s*.091-u*3.1)+3.9*Math.sin(s*.121+5.6*u))*Math.sin(Math.PI*u)*smooth(10.,76.,width);
 return roadX(s)-mix(width,4.4,u**.96)-elbows;
}
function riceHillside(x,s,previous){
 const weight=zone(s,3146,3168,3415,3467);if(!weight)return previous;
 const summit=roadY(s)-.26,d=x-roadX(s),n=fractal(x*.065,s*.043);
 if(d>=-4.4)return mix(previous,summit+smooth(3.7,45.,d)*(6.2+9.3*n)+smooth(31.,83.,d)*8.6,weight);
 const outer=basinEdge(s,firstBasin);
 if(x<outer)return mix(previous,mix(inletLevel-4.+n*.55,firstBasin-.63,smooth(outer-10.,outer,x)),weight);
 let lo=firstBasin,hi=Math.max(summit,firstBasin+.22);
 for(let j=0;j<10;j++){const h=.5*(hi+lo);if(basinEdge(s,h)<x)lo=h;else hi=h;}
 const continuous=.5*(lo+hi);
 // A continuous earth bed holds the inset field surfaces and the regular stone faces.
 return mix(previous,continuous-2.46+.12*(n-.5),weight);
}
function gateCoastH(x,s,prev){
 const w=zone(s,3370,3441,3611,3672);if(!w)return prev;
 const d=x-roadX(s),n=fractal(x*.064,s*.075),shoulder=roadY(s)-.18;
 const cove=zone(s,3533,3558,3605,3640);
 const cliff=shoulder+smooth(4.4,22.,d)*(5.4+n*9.7)+smooth(20.,63.,d)*(12.5+n*16.);
 const lip=5.2+1.55*Math.sin(s*.093)+cove*9.;
 const west=mix(shoulder,inletLevel+.28+1.1*(n-.55),smooth(3.7,lip+1.36,-d))
   -smooth(lip+1.,lip+13.,-d)*(2.5+1.35*n);
 return mix(prev,d>0?cliff:west,w);
}
const ashLakeY=8.10;
function ashCoastX(s){return roadX(s)-11.-5.8*Math.sin((s-3820)*.049)-3.2*Math.cos(s*.093);}
function ashH(x,s,old){
 const w=zone(s,3593,3670,3967,4049);if(!w)return old;
 const dx=x-roadX(s),n=fractal(x*.057,s*.049),cliff=roadY(s)-.19;
 const hot=zone(s,3674,3726,3771,3811),shore=zone(s,3765,3822,3949,4003);
 const flank=cliff+smooth(4.3,29.,dx)*(5.4+13.*n)+smooth(25.,72.,dx)*(13.+14.*n);
 const k=-dx,shoreDist=ashCoastX(s)-x;
 let west=mix(cliff,roadY(s)-4.3-4.7*hot+3.9*(n-.50),smooth(3.9,18.,k));
 west+=zone(k,22,35,60,88)*(7.3+12.*n)*hot;
 west+=zone(s,3697,3734,3761,3806)*smooth(15.,34.,k)*(6.4+7.3*n);
 west+=smooth(53,102,k)*(14.+20.*n)*(1.-shore);
 const shoreBank=mix(cliff,ashLakeY+.13+.30*(n-.50),smooth(3.66,Math.max(6.7,roadX(s)-ashCoastX(s)),k))
     -smooth(-.3,13.5,shoreDist)*(3.4+1.64*n);
 west=mix(west,shoreBank,shore);
 return mix(old,dx>=0?flank:west,w);
}
function lavaLand(x,s,old){
 const blend=zone(s,3931,3994,4198,4254);
 if(!blend)return old;
 const d=x-roadX(s),k=Math.abs(d),n=fractal(x*.083,s*.079),g=roadY(s)-.17;
 const tube=zone(s,4034,4077,4166,4204);
 const shelf=smooth(4.0,11.9,k),rim=smooth(14.0,33.0,k),plate=smooth(4.0,20.0,k);
 const slope=g+shelf*(1.75+3.55*n)+rim*(3.6+6.4*n)+smooth(41.,67.,k)*(5.2+6.*n);
 const hollow=g+plate*(-2.18+.57*n)+smooth(24.,34.,k)*(9.4+5.3*n)+smooth(42.,58.,k)*7.9;
 return mix(old,mix(slope,hollow,(d<0?1.:.49)*tube),blend);
}
function terrainH(x,s) {
  s=wrap(s,L);
  const old=hillsideH(x,s), flood=zone(s,573,595,722,750);
  if(s>L-111.){
    const offset=x-roadX(s),start=terrainH(roadX(0)+offset,0);
    const riverside=miyazuLand(x,s,seiryuLand(x,s,pampasLand(x,s,old)));const downstream=mix(riverside,kitaBase(x,s),zone(s,6803,6883,7268,7338));
    return mix(downstream,start+roadY(s)-roadY(0),smooth(L-69.,L-9.,s));
  }
  let belowSnow=old;
  const frost=zone(s,1599,1640,1826,1881);
  if(frost){
    const d=x-roadX(s),n=fractal(x*.063,s*.074),shoulder=roadY(s)-.16;
    const throat=zone(s,1650,1681,1707,1737);
    const east=shoulder+smooth(3.9,18.4,d)*(5.5+7.*n+throat*8.)+smooth(17,53,d)*(9.0+10*n);
    const k=-d,bath=zone(s,1714,1748,1814,1853);
    const canyon=mix(shoulder,2.4+3.2*n,smooth(4.0,16,k))+smooth(31,67,k)*(8+14*n);
    const waterBed=mix(shoulder,2.33+.83*n,smooth(3.95,12,k))+smooth(52,73,k)*(15.+11*n);
    belowSnow=mix(old,d<0?mix(canyon,waterBed,bath):east,frost);
  }
  const lagoon=zone(s,2040,2090,2262,2320);
  function stageShore(baseline){
    if(!lagoon)return baseline;
    const d=x-roadX(s),n=fractal(x*.075,s*.051),shore=roadY(s)-.15,west=-d;
    const floodplain=mix(shore,-7.55+.66*n,smooth(3.95,12.8,west))+
      smooth(62.+6.3*Math.sin(s*.076),82.,west)*(10.8+7.*n)+smooth(87.,116.,west)*(13.+11.*n);
    const ridge=shore+smooth(4.5,35.,d)*(7.+8.*n)+smooth(33.,72.,d)*(7.+13.*n);
    return mix(baseline,d<0?floodplain:ridge,lagoon);
  }
  const gorgeWater=zone(s,1840,1879,2059,2103);
  if(gorgeWater){
    const d=x-roadX(s), shelf=roadY(s)-.16, n=fractal(x*.12,s*.091);
    const k=-d,bed=aquaStreamY(s)-.84+n*.36;
    const channel=mix(shelf,bed,smooth(4.3,14.7,k));
    const otherBank=channel+smooth(29+3.2*Math.sin(s*.057),42,k)*(8.9+4*n)+smooth(44,83,k)*(13+15*n);
    const flank=shelf+smooth(5,28,d)*(6.4+7*n)+smooth(34,70,d)*(9+10*n);
    return stageShore(mix(belowSnow,d<0?otherBank:flank,gorgeWater));
  }
  const forestCut=zone(s,2242,2280,2484,2550);
  if(forestCut){
    const baseline=stageShore(old), d=x-roadX(s), k=Math.abs(d),n=fractal(x*.084,s*.093),y=roadY(s)-.16;
    const lip=smooth(4,17,k),forest=smooth(2314,2358,s);
    const slope=d<0? y+lip*(3.8+4.7*n-7.9*forest)+smooth(28,64,k)*(10.8+9.8*n):
      y+smooth(4.3,27,k)*(5.8+8.6*n)+smooth(34,69,k)*(9.2+10.8*n);
    return castleTerrain(x,s,mix(baseline,slope,forestCut));
  }
  if(s>5017){const coast=iwamiLand(x,s,duneLand(x,s,karstFloor(x,s,old)));if(s<=5300)return coast;const valley=mitokuLand(x,s,coast);if(s<=5670)return valley;const pass=daisenLand(x,s,valley);if(s<=6052)return pass;const bank=seiryuLand(x,s,pass);const inland=s>6353?miyazuLand(x,s,bank):bank;return s>6803?mix(inland,kitaBase(x,s),zone(s,6803,6883,7268,7338)):inland;}
  if(s>4770)return duneLand(x,s,karstFloor(x,s,old));
  if(s>4360)return karstFloor(x,s,eightPeakLand(x,s,pampasLand(x,s,old)));
  if(s>2684)return pampasLand(x,s,lavaLand(x,s,ashH(x,s,gateCoastH(x,s,riceHillside(x,s,inletTerrain(x,s,canyonTerrain(x,s,castleTerrain(x,s,old))))))));
  if(s>2445&&s<2784)return castleTerrain(x,s,old);
  if(lagoon)return stageShore(old);
  if(frost)return belowSnow;
  const garden=zone(s,1360,1395,1617,1657);
  if(garden){
    const d=x-roadX(s),n=fractal(x*.073,s*.051),shelf=roadY(s)-.17;
    const west= -d,pondFloor=1.48+.64*n;
    const shore=mix(shelf,pondFloor,smooth(4.2,15.3,west));
    const far=mix(shore,11.3+n*9.8,smooth(56+5.6*Math.sin(s*.047),83,west));
    const east=shelf+smooth(4.1,28,d)*(10.1+12.5*n)+smooth(20,64,d)*(5.+7*n);
    const nearCreek=zone(s,1548,1572,1594,1613);
    return mix(old,d<=0?far:mix(east,mix(shelf,pondFloor,smooth(3.8,10,d))+smooth(19,38,d)*(9+8*n),nearCreek),garden);
  }
  const bay=zone(s,1133,1171,1379,1420);
  if(bay){
    const d=x-roadX(s),n=fractal(x*.045,s*.061),spit=zone(s,1250,1295,1361,1397);
    const edge=roadY(s)-.16,bed=-5.2+.86*n,farCoast=mix(-92+12*Math.sin(.055*s),-39.7-3.2*Math.sin(s*.068),zone(s,1153,1172,1281,1310));
    const shelf=mix(edge,bed,smooth(3.3+spit*3.7,10.3+spit*8.8,-d));
    const opposite=mix(shelf,4.7+n*5.6,smooth(-farCoast-7,-farCoast+9,-d));
    const village=edge+smooth(4.0,24,d)*(3.8+5.2*n)+smooth(23,60,d)*(5+11*n);
    const lagoon=mix(edge,bed,smooth(4.9,18,d))+smooth(87,109,d)*(9+5*n);
    return mix(old,d<=0?opposite:mix(village,lagoon,spit),bay);
  }
  const ledge=zone(s,940,978,1106,1147);
  if(ledge){
    const d=x-roadX(s), n=fractal(x*.11,s*.082), g=roadY(s)-.13;
    const bed=-5.9+1.7*n, farBank=14+18*n+8*Math.sin(.033*s);
    const left=mix(mix(g,bed,smooth(2.9,12,-d)),farBank,smooth(47,74,-d));
    const right=g+smooth(3.6,23,d)*(12+16*n)+smooth(17,53,d)*(9+13*n);
    return mix(old,d<0?left:right,ledge);
  }
  const stream=zone(s,804,817,849,863);
  if(stream){
    const k=Math.abs(x-roadX(s));
    const floor=-6.8+1.7*fractal(x*.089,s*.12);
    return mix(old, mix(floor,old,smooth(28,66,k)),stream);
  }
  if(!flood)return old;
  const d=x-roadX(s), k=Math.abs(d), n=fractal(x*.055,s*.049);
  const cut=zone(s,596,606,656,669);
  const bank=roadY(s)-.16+.12*(n-.50);
  const bed=-6.5+.59*n;
  const farEdge=58+6.5*Math.sin(s*.048);
  let land;
  if(d<0) {
    const channel=mix(bank,bed,smooth(3.7,10.5,k));
    const slope=-.65+10*smooth(farEdge+4,farEdge+36,k)+2.1*(n-.5);
    land=mix(mix(channel,bed,cut),slope,smooth(farEdge-5,farEdge+5,k));
  } else {
    const shore=bank+smooth(5,58,k)*(5.5+5.9*n);
    const bedWidth=22+6*Math.sin(s*.076);
    land=mix(shore,mix(bed,shore,smooth(bedWidth-3,bedWidth+7,k)),cut);
  }
  return mix(old,land,flood);
}
const terrainM = mat("#ffffff", { vertexColors: true, side: T.DoubleSide });
const shaderNoise = `float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}float fb(vec2 p){return .54*nn(p)+.27*nn(p*2.07+12.)+.13*nn(p*4.2+46.)+.06*nn(p*8.6);}`;
terrainM.onBeforeCompile = (sh) => {
  sh.uniforms.beachField={value:tex.tidal_sand};
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 wp;")
    .replace(
      "#include <worldpos_vertex>",
      "#include <worldpos_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;",
    );
  sh.fragmentShader = sh.fragmentShader
    .replace(
      "#include <common>",
      "#include <common>\nvarying vec3 wp;uniform sampler2D beachField;\n" + shaderNoise,
    )
    .replace(
      "#include <color_fragment>",
      "#include <color_fragment>\nfloat nt=fb(wp.xz*.35+wp.y*.48);float chip=fb(wp.xz*3.+wp.y*2.);diffuseColor.rgb*=(.48+.95*nt)*(.76+.49*chip);float sp=mod(-wp.z,7368.);float coast=smoothstep(2918.,2972.,sp)*(1.-smoothstep(3173.,3224.,sp));if(coast>.001){vec3 grain=texture2D(beachField,wp.xz*.34+.047*sin(wp.zx*.61)).rgb;float level=smoothstep(-1.85,2.3,wp.y);vec3 landing=mix(grain*vec3(.38,.46,.47),grain*vec3(.87,.77,.62),level);float turf=smoothstep(2.4,9.4,wp.y)*(.45+.49*nt);landing=mix(landing,vec3(.053,.074,.031)*(.40+.96*chip+.45*nt),turf);float regrowth=smoothstep(.37,.66,nt)*smoothstep(.3,6.8,wp.y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(landing,diffuseColor.rgb*(.91+.76*chip),regrowth*.80),coast*.89);}",
    );
};
function groundMesh() {
  const offsets = [
    -149, -120, -97, -84, -73, -64, -55, -47, -40, -35, -30, -26, -22, -19, -16,
    -13, -10, -8, -6, -5, -4, -3, 0, 3, 4, 5, 6, 8, 10, 12, 14, 16, 19, 22, 25,
    29, 34, 40, 46, 54, 65, 79, 102, 135,
  ];
  let p = [],
    colors = [],
    ix = [];
  const greens = new T.Color("#434536"),
    rock = new T.Color("#605a5d");
  for (let s = 0; s <= L; s += 1.5)
    for (let i = 0; i < offsets.length; i++) {
      const x = roadX(s) + offsets[i],
        y = terrainH(x, s);
      p.push(x, y, -s);
      let sl =
        Math.abs(terrainH(x + 0.3, s) - terrainH(x - 0.3, s)) / 0.6 +
        Math.abs(terrainH(x, s + 0.3) - terrainH(x, s - 0.3)) / 0.6;
      const col = greens
        .clone()
        .lerp(rock, smooth(0.6, 2.5, sl))
        .multiplyScalar(0.75 + 0.54 * noise(x * 0.28, s * 0.24));
      const sand=zone(s,1138,1171,1373,1403)*(1.-smooth(4.0,8.6,y))*(.41+.59*zone(s,1260,1298,1366,1392));
      if(sand)col.lerp(new T.Color("#c3a782").multiplyScalar(.78+.39*noise(x*.55,s*.41)),sand*.88);
      const snow=zone(s,1608,1662,1824,1876);
      if(snow){
        const slope=Math.abs(terrainH(x+.35,s)-terrainH(x-.35,s))/.70;
        const powder=(.34+.66*(1.-smooth(.57,2.17,slope)))*(.78+.20*noise(x*.70,s*.61));
        col.lerp(new T.Color("#e1eaf0"),snow*powder);
      }
      const coastalMeadow=zone(s,3145,3206,3418,3465)*smooth(3.5,6.,x-roadX(s));
      if(coastalMeadow){const n=noise(x*.19,s*.12);col.lerp(new T.Color("#7b8755").lerp(new T.Color("#455632"),n).multiplyScalar(.70+.55*n),coastalMeadow);}
      colors.push(col.r, col.g, col.b);
      if (s && i && !(s>4164 && s<=4632 && offsets[i]<=-4) && !(s>4770 && s<=6840)) {
        let k = p.length / 3 - 1;
        ix.push(
          k - offsets.length - 1,
          k - offsets.length,
          k,
          k - offsets.length - 1,
          k,
          k - 1,
        );
      }
    }
  mesh(geometry(p, colors, ix), terrainM, layer).receiveShadow = true;
}
groundMesh();
const mountainGroup = group(scene);
const rockM = [mat("#595553"), mat("#625c59"), mat("#535646")];
const rocks = [0, 1, 2, 3].map((k) => {
  const g = new T.IcosahedronGeometry(1, 2),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i),
      f = 0.72 + 0.49 * fractal(x * 3.9 + k * 14, y * 3.5 + z * 2.6);
    a.setXYZ(i, x * f, y * f, z * f);
  }
  g.computeVertexNormals();
  return g;
});
for (let i = 0; i < 1250; i++) {
  const s = rand() * 624,
    side = rand() < 0.52 ? -1 : 1,
    k = 5 + rand() ** 1.22 * 65,
    x = roadX(s) + k * side,
    y = terrainH(x, s);
  if (y < -10.8) continue;
  let h = (0.5 + rand() ** 2 * 4.6) * (k < 9 ? 0.45 : 1);
  if ((s > 304 && s < 501 && side < 0) || k < 8 || (k < 18 && s < 40)) continue;
  const o = part(
    layer,
    rocks[i % 4],
    rockM[i % 3],
    x,
    y - 0.36 * h,
    -s,
    h * (0.56 + rand() * 0.74),
    h,
    h * (0.65 + rand()),
  );
  o.rotation.set(rand() * 0.6, rand() * TAU, rand() * 0.6);
}
const mapleColors = [
  "#ad3b29",
  "#8c3327",
  "#b9562e",
  "#d47435",
  "#b65c39",
  "#c85633",
  "#8a4e35",
].map((c) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }));
const leafG = (() => {
  const p = [0, 0.014, 0],
    id = [];
  for (let j = 0; j < 17; j++) {
    let a = -Math.PI * 0.86 + (j / 16) * Math.PI * 1.72,
      rr =
        (j % 2 ? 0.42 + 0.14 * Math.cos(a) : 1) *
        (0.59 + 0.41 * Math.cos(a * 0.85));
    p.push(Math.sin(a) * rr * 0.77, 0, Math.cos(a) * rr);
    if (j) id.push(0, j, j + 1);
  }
  return geometry(p, null, id);
})();
const bark = mat("#817267", { map: tex.timber });
function mapleTree(x, y, z, h, seed) {
  const r = rng(seed),
    g = group(layer, x, y, z),
    leafGroups = [];
  for (let k = 0; k < 7; k++) leafGroups.push([]);
  function branch(a, dir, len, width, level) {
    const end = a.clone().addScaledVector(dir, len),
      bend = a
        .clone()
        .lerp(end, 0.52)
        .add(V((r() - 0.5) * len * 0.11, 0, (r() - 0.5) * len * 0.11));
    rod(g, bark, a.toArray(), bend.toArray(), width, width * 0.73);
    rod(g, bark, bend.toArray(), end.toArray(), width * 0.76, width * 0.51);
    if (level < 3) {
      const cnt = level === 0 ? 6 : 3;
      for (let k = 0; k < cnt; k++) {
        let theta = r() * TAU,
          spread = level === 0 ? 0.88 : 0.66;
        let v = V(
          dir.x * 0.65 + Math.cos(theta) * spread,
          (level === 0 ? 0.43 : 0.27) + r() * 0.52,
          dir.z * 0.65 + Math.sin(theta) * spread,
        ).normalize();
        branch(
          a.clone().lerp(end, 0.4 + 0.58 * r()),
          v,
          len * (0.56 + r() * 0.3),
          width * (0.29 + 0.16 * r()),
          level + 1,
        );
      }
      return;
    }
    const hue = Math.floor(r() * 5);
    for (let j = 0; j < 110; j++) {
      const u = r(),
        p = bend.clone().lerp(end, u);
      let angle = r() * TAU,
        rad = (0.25 + 0.75 * r()) * len * 0.43;
      p.x += Math.cos(angle) * rad;
      p.z += Math.sin(angle) * rad;
      p.y += (r() - 0.6) * len * 0.39;
      const ob = new T.Object3D();
      ob.position.copy(p);
      ob.rotation.set(r() * 1.5 - 1, r() * TAU, r() * 1.6 - 0.8);
      ob.scale.setScalar(0.078 + r() * 0.09);
      ob.updateMatrix();
      leafGroups[(hue + Math.floor(r() * 3)) % 7].push(ob.matrix);
    }
  }
  let tilt = r() * TAU;
  branch(
    V(0, 0, 0),
    V(0.2 * Math.cos(tilt), 1, 0.2 * Math.sin(tilt)).normalize(),
    h * 0.52,
    h * 0.032,
    0,
  );
  for (let k = 0; k < 7; k++) {
    let o = new T.InstancedMesh(leafG, mapleColors[k], leafGroups[k].length);
    leafGroups[k].forEach((a, i) => o.setMatrixAt(i, a));
    g.add(o);
  }
}
for (const [s, d, h] of [
  [3, -5.4, 9],
  [13, 6, 11],
  [31, -6.2, 12],
  [45, 7.4, 12],
  [48, -8, 13],
  [86, 6.9, 10],
  [94, -7.6, 11],
  [110, -8.3, 13],
  [124, 7, 11],
  [145, -5.9, 10],
  [159, 7.1, 13],
  [170, -8.1, 12],
  [197, 8, 12],
  [219, -8, 12],
]) {
  const x = roadX(s) + d;
  mapleTree(x, terrainH(x, s), -s, h, Math.round(s * 2371));
}

