import {MeshBasicNodeMaterial} from 'three/webgpu';
import {cameraViewMatrix,cameraProjectionMatrix,positionGeometry,vec4,dot,varying,smoothstep,min,mix,length,exp,attribute,wgslFn,texture,positionWorld,normalWorldGeometry,diffuseColor,uniform} from 'three/tsl';
import {cellSize,cellLimit,rowSize} from './night-grid.js';

const sample=id=>'textureLoad(blocks,vec2i(('+id+')%'+rowSize+',('+id+')/'+rowSize+'),0)';
const fieldLight=wgslFn(`fn saguntLight(p:vec3f,n:vec3f,frame:vec4f,layers:vec4f,amount:f32,blocks:texture_2d<f32>)->vec3f{
 if(amount<.001){return vec3f(0);}
 let cell=floor((p.xz-frame.xy)*(1./${cellSize}.));
 if(any(cell<vec2f(0))||any(cell>=frame.zw)){return vec3f(0);}
 let header=i32(cell.x+cell.y*frame.z);
 let block=${sample('header')};
 if(block.y<.5||p.y<block.z||p.y>block.w){return vec3f(0);}
 var total=vec3f(0);
 var offsets=vec4i(0);
 for(var j=0;j<${cellLimit};j++){
   if(j>=i32(block.y)){break;}
   if(j%4==0){offsets=vec4i(${sample('i32(block.x)+j/4')});}
   let address=offsets[j%4];
   let lamp=${sample('address')};
   let ray=lamp.xyz-p;
   let d2=dot(ray,ray);
   if(d2>=lamp.w){continue;}
   let incoming=ray*inverseSqrt(max(d2,.00001));
   let beam=${sample('address+1')};
   let incidence=-dot(beam.xyz,incoming);
   if(incidence<=beam.w){continue;}
   let flux=${sample('address+2')};
   if(layers[i32(flux.a)]<.5){continue;}
   let cone=smoothstep(beam.w,fract(flux.a),incidence);
   let falloff=1.-d2/lamp.w;
   let face=.085+.915*max(dot(n,incoming),0.);
   total+=flux.rgb*(face*cone*falloff*falloff/(d2+lamp.w*.041+.085));
 }
 return amount*total;
}`);

export function fieldNodes(field){
 const frame=uniform(field.frame.value),layers=uniform(field.layers.value);
 const amount=uniform(field.amount.value).onRenderUpdate(()=>field.amount.value);
 const blocks=texture(field.blocks.value);
 return node=>{
   const setup=node.setupLighting.bind(node);
   node.setupLighting=builder=>setup(builder).add(diffuseColor.rgb.mul(
     fieldLight(positionWorld,normalWorldGeometry,frame,layers,amount,blocks)));
   field.stats.receivers++;
   return node;
 };
}

export function nativeLens(options,field){
 const node=new MeshBasicNodeMaterial(options);
 const lens=attribute('lens','vec4'),pigment=attribute('pigment','vec3');
 const center=cameraViewMatrix.mul(vec4(lens.xyz,1)),d=length(center.xyz);
 const iris=lens.w.greaterThan(2.5).select(1.85,1);
 const strength=smoothstep(1650,4800,d).oneMinus().mul(lens.w.greaterThan(1.5).and(lens.w.lessThan(2.5))
   .select(smoothstep(53,98,d).mul(.77),1));
 const disc=positionGeometry.xy;
 const radius=min(1.47,d.mul(.053).add(.16)).add(d.mul(.0065)).mul(iris);
 const amount=uniform(field.amount.value).onRenderUpdate(()=>field.amount.value);
 node.vertexNode=cameraProjectionMatrix.mul(vec4(center.xy.add(disc.mul(radius)),center.z.add(min(.145,d.mul(.013))),1));
 const rr=dot(varying(disc),varying(disc)),fade=varying(smoothstep(40,250,d));
 const star=exp(mix(-212,-40,fade).mul(rr)).mul(.78).add(exp(rr.mul(-12)).mul(.124)).add(exp(rr.mul(-4.3)).mul(.021));
 node.fragmentNode=vec4(varying(pigment.mul(strength)),star.mul(amount));
 return node;
}
