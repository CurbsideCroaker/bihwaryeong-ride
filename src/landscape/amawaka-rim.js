// Draw the regional ridgelines behind the higher-resolution reservoir survey.
{
 const elevation=asoRaster(tex['amawaka-ridges']),p=[],indices=[],radii=[];
 for(let r=620;r<=2200;r+=40)radii.push(r);
 const sections=450;
 for(let row=0;row<radii.length;row++)for(let j=0;j<=sections;j++){
  const r=radii[row],a=TAU*(j%sections)/sections,x=r*Math.cos(a),d=r*Math.sin(a);
  const east=-530+4.48*(.82*x-.572*d),north=-65+4.48*(.572*x+.82*d);
  const meters=elevation(.5+east/25000,.5+north/25000);
  const h=(meters-195)*.54+106*smooth(790,1530,r);
  p.push(x,mix(-260,h,smooth(620,970,r)),-7940-d);
  if(row&&j){const k=p.length/3-1,w=sections+1;indices.push(k-w-1,k-w,k,k-w-1,k,k-1);}
 }
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{eve:lakeEvening},vertexShader:'varying vec3 vN,wp;void main(){vN=normal;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:`varying vec3 vN,wp;uniform float eve;
 void main(){float depth=smoothstep(680.,2200.,length(wp-cameraPosition));vec3 n=normalize(vN);if(n.y<0.)n=-n;
 float slope=dot(n,normalize(vec3(-.76,.52,-.39)));vec3 shadow=mix(vec3(.087,.127,.139),vec3(.080,.095,.143),eve);
 vec3 air=mix(vec3(.28,.303,.321),vec3(.223,.201,.258),eve);
 vec3 base=mix(shadow,air,.14+.63*depth);base+=vec3(.044,.038,.043)*slope*(1.-.5*depth);gl_FragColor=vec4(base,1.);}`});
 lakeRoute.add(new T.Mesh(geometry(p,null,indices),m));lakeSky.renderOrder=-100;
}
