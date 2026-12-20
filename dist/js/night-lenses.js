import * as T from 'three';
import {tints} from './night-grid.js';

const vertexShader=`
 attribute vec4 lens;
 attribute vec3 pigment;
 varying vec2 disc;
 varying vec3 tint;
 varying float farField;
 void main(){
  vec4 p=viewMatrix*vec4(lens.xyz,1.);
  float d=length(p.xyz);
  farField=smoothstep(40.,250.,d);
  float iris=lens.w>2.5?1.85:1.;
  float strength=1.-smoothstep(1650.,4800.,d);
  // Off the mapped corridors the lighting is inferred. Do not leave an
  // unsupported bulb in mid-air at pedestrian distances.
  if(lens.w>1.5&&lens.w<2.5)strength*=.77*smoothstep(53.,98.,d);
  tint=pigment*strength;
  disc=position.xy;
  p.xy+=disc*iris*(min(1.47,.16+.053*d)+.0065*d);
  p.z+=min(.145,.013*d);
  gl_Position=projectionMatrix*p;
 }`;
const fragmentShader=`
 uniform float nocturnal;
 varying vec2 disc;
 varying vec3 tint;
 varying float farField;
 void main(){
   float rr=dot(disc,disc);
   float star=.78*exp(-mix(212.,40.,farField)*rr)+.124*exp(-12.*rr)+.021*exp(-4.3*rr);
   gl_FragColor=vec4(tint,star*nocturnal);
   #include <colorspace_fragment>
 }`;

// One depth-tested batch of small, soft emitters. It is not a full-screen
// filter; a parapet or a nearer building masks the lens by construction.
export function nightLenses(scene,field,lights,makeNative){
 const geom=new T.InstancedBufferGeometry();
 const plane=new T.PlaneGeometry(2,2);
 geom.setIndex(plane.index);geom.setAttribute('position',plane.attributes.position);
 const coordinates=new T.InstancedBufferAttribute(new Float32Array(lights.length*4),4);
 const pigments=new T.InstancedBufferAttribute(new Float32Array(lights.length*3),3);
 geom.setAttribute('lens',coordinates);geom.setAttribute('pigment',pigments);
 const options={blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,fog:false};
 const mat=makeNative?makeNative(options,field):new T.ShaderMaterial({...options,uniforms:{nocturnal:field.amount},vertexShader,fragmentShader});
 const mesh=new T.Mesh(geom,mat);
 mesh.name='Lentes de farolas y torres de luz';mesh.frustumCulled=false;
 mesh.visible=false;mesh.renderOrder=12;scene.add(mesh);
 let last=null,lastMask=-1;
 function update(amount,inside,mask=15){
   mesh.visible=amount>.001&&mask!==0;
   if(last===inside&&lastMask===mask)return;
   last=inside;lastMask=mask;
   let k=0;
   for(const lamp of lights){
     if(!lamp.head||!(mask&(1<<lamp.layer))||inside&&!inside(lamp.x,lamp.z))continue;
     const [r,g,b]=tints[lamp.colour];
     coordinates.setXYZW(k,lamp.x,lamp.y,lamp.z,lamp.head);
     pigments.setXYZ(k,r,g*.82,b*.68);k++;
   }
   field.stats.lenses=geom.instanceCount=k;
   coordinates.needsUpdate=pigments.needsUpdate=true;
 }
 return {update,dispose(){mesh.removeFromParent();geom.dispose();mat.dispose();}};
}
