// Apply while building the full-size farmhouse prototypes, before instancing.
function weatherKitaMaterial(material,name,seed) {
  const wooden = ['grain','timber','wood','cut'].includes(name);
  const porous = ['stone','wall','paper'].includes(name);
  if (!wooden && !porous && name !== 'thatch') return;
  material.onBeforeCompile = shader => {
    shader.uniforms.kayaSeed = {value:seed*3.17};
    shader.vertexShader = 'varying vec3 kayaP; varying vec2 kayaLot;\n' + shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      kayaP=position; kayaLot=vec2(0.);
      #ifdef USE_INSTANCING
        kayaLot=instanceMatrix[3].xz;
      #endif
    `);
    const header = `varying vec3 kayaP; varying vec2 kayaLot; uniform float kayaSeed;
      float kayaHash(vec2 p) { vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float kayaNoise(vec2 p) {vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kayaHash(i),kayaHash(i+vec2(1,0)),f.x),mix(kayaHash(i+vec2(0,1)),kayaHash(i+1.),f.x),f.y);}
    `;
    const shared = `vec2 offset=vec2(kayaSeed+.11*kayaLot.x,.075*kayaLot.y);
      float grainy=kayaNoise(kayaP.xz*vec2(1.35,.73)+kayaP.y*.61+offset);
      float ear=kayaNoise(kayaP.xz*vec2(1.8,1.1)+offset);
    `;
    let finish;
    if (wooden) {
      finish = `float rack=kayaNoise(vec2((kayaP.x+.63*kayaP.z)*29.,kayaP.y*2.1)+offset);
        float worn=smoothstep(.46,.78,kayaNoise(kayaP.xz*.84+kayaP.y*.17+offset));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.15,1.23,1.24)+vec3(.006),worn*.55);
        diffuseColor.rgb*=.79+.28*rack+.13*ear;`;
    } else if (name==='wall') {
      finish = `float splash=(1.-smoothstep(.23,1.06,kayaP.y))*(.2+.8*ear);
        diffuseColor.rgb*=.95+.095*grainy-.25*splash;
        diffuseColor.rgb*=1.-.24*smoothstep(1.76,2.55,kayaP.y);`;
    } else if (name==='paper') {
      finish = `float bay=floor((kayaP.x+6.)*.68),glow=kayaHash(vec2(bay,kayaSeed)+offset);
        float filtered=(.82+.16*grainy)*(1.-.19*smoothstep(1.73,2.28,kayaP.y));
        diffuseColor.rgb*=filtered*mix(vec3(.94,1.,1.03),vec3(1.12,1.035,.86),glow);`;
    } else if (name==='stone') {
      finish = `float lichen=smoothstep(.53,.78,kayaNoise(kayaP.xz*4.1+kayaP.y*1.4+offset));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.79,.90,.66),lichen*.60)*(.84+.23*grainy);`;
    } else {
      finish = `float lot=kayaHash(offset+3.),north=smoothstep(-.6,2.8,kayaP.z);
        float damp=north*(.16+.44*grainy)+.15*(1.-smoothstep(2.81,3.31,kayaP.y));
        diffuseColor.rgb*=vec3(1.-.19*damp,1.-.16*damp,1.-.13*damp)*(.90+.18*lot);
      `;
    }
    shader.fragmentShader=header+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+shared+finish);
  };
  material.customProgramCacheKey=()=> 'kaya-weather-'+name;
}
