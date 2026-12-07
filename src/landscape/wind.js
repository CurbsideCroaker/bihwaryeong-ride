const foliageClock = { value: 0 };
for (let m of pines) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.treeClock = foliageClock;
    sh.vertexShader = sh.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float treeClock;varying float treeTint;",
      )
      .replace(
        "#include <project_vertex>",
        `
    vec4 origin=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    vec3 sideways=normalize(vec3(cameraPosition.z-origin.z,0.,origin.x-cameraPosition.x));
    float mv=transformed.y;vec3 worldPlant=origin.xyz+sideways*transformed.x*length(instanceMatrix[0].xyz)+vec3(0.,mv*length(instanceMatrix[1].xyz),0.);
    worldPlant.x+=sin(origin.x*.53+origin.z*.38+treeClock*.65+mv*2.)*.07*mv*mv;
    treeTint=.76+.15*sin(origin.x*.26+origin.z*.21)+.10*mv;
    vec4 mvPosition=viewMatrix*vec4(worldPlant,1.);gl_Position=projectionMatrix*mvPosition;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float treeTint;",
      )
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb*=treeTint;",
      );
  };
  m.customProgramCacheKey = () => "atlas-wind";
}
meadowMat.onBeforeCompile = (sh) => {
  sh.uniforms.treeClock = foliageClock;
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nuniform float treeClock;")
    .replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed.x+=transformed.y*transformed.y*.14*sin(treeClock*1.07+instanceMatrix[3].z*.31+instanceMatrix[3].x*.17);",
    );
};
