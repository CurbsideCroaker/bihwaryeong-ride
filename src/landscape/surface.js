// Weathering stays in object scale across columns, long beams and individual roof tiles.
function patina(m, kind) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 surf;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvec4 weatherPos=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n weatherPos=instanceMatrix*weatherPos;\n#endif\n surf=(modelMatrix*weatherPos).xyz;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 surf;\n" + shaderNoise,
      )
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nvec2 su=surf.xz+vec2(surf.y*.54,surf.y*.87);float weather=fb(su*.76);float chip=fb(su*5.4);float grit=nn(su*53.);" +
          kind,
      );
  };
  m.customProgramCacheKey = () => kind;
}
for (const m of [vermilion, brightRed])
  patina(
    m,
    `float flake=smoothstep(.65,.78,weather+.15*(chip-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.135,.086,.065),flake*.59)*(.66+.49*chip+.15*grit);`,
  );
for (const m of [tiles, edge, bronze])
  patina(
    m,
    `diffuseColor.rgb*=(.62+.43*weather+.19*grit);float seam=abs(sin(surf.x*2.4+surf.z*2.03+surf.y*3.14));diffuseColor.rgb*=.82+.18*smoothstep(.04,.20,seam);`,
  );
for (const m of [sill, stonewall, ...rockM, islandRock])
  patina(
    m,
    `float vein=abs(sin(surf.y*7.1+surf.x*1.71+weather*12.));diffuseColor.rgb*=(.54+.71*weather)*(.70+.42*chip+.11*grit)*(.84+.16*smoothstep(.12,.56,vein));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.48,.67,.43),smoothstep(.55,.73,weather+.10*chip)*.8);`,
  );
for (const m of [plaster, creamwall])
  patina(
    m,
    `diffuseColor.rgb*=(.81+.27*weather)*(.89+.15*chip);float damp=smoothstep(.53,.78,fb(vec2(surf.x*1.55+surf.z*1.59,surf.y*.51)));diffuseColor.rgb*=1.-.22*damp;`,
  );
