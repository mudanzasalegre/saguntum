// node --input-type=module - /absolute/path/to/saguntum/dist < verify-santa-apse-weather-course.mjs
// Tested with Node 24.24.0; baseline 441c0a7d67dc89256dedfb1f61cb695876be9826.
// No GPU. Model coordinates (not survey): +z cabecera, -z pies, -x Epístola.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
assert(process.argv[2], 'Expected dist path');
const root=resolve(process.argv[2]);
const read=p=>readFileSync(resolve(root,p));
const vendor=new Map([['three','three.module.js'],['three/webgpu','three.webgpu.js'],['three/tsl','three.tsl.js'],
 ['three/addons/controls/OrbitControls.js','OrbitControls.js'],['three/addons/utils/BufferGeometryUtils.js','BufferGeometryUtils.js']]);
registerHooks({resolve(specifier,context,nextResolve){const file=vendor.get(specifier);return file?
 {url:pathToFileURL(resolve(root,'assets/vendor',file)).href,shortCircuit:true}:nextResolve(specifier,context);}});
const mock=new Proxy({createRadialGradient:()=>({addColorStop(){}}),getImageData:(_x,_y,width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>mock}),querySelector:()=>({checked:true})};
globalThis.createImageBitmap=async()=>({width:64,height:32,close(){}});
globalThis.fetch=async url=>{
 const href=String(url);
 if(href.startsWith('file:'))return new Response(readFileSync(fileURLToPath(href)));
 if(href.startsWith('./assets/'))return new Response(read(href.slice(2)));
 throw new Error('Unresolved local asset URL: '+href);
};
if(process.argv[3]==='candidate'){
 const edits=[[" 'santa-maria-abside':['abside','traceria-abside','contrafuertes-abside'],"," 'santa-maria-abside':['abside','traceria-abside','contrafuertes-abside','faja-sagrari-abside'],"],["  b.box(K('abside','mixed','trim'),x,25.02,z,w+.12,.28,1.12,yaw);","  if(i===1){\n   // The photographed Sagrari-facing facet has a weather course at its\n   // sill (Joanbanjo 2011; reidrac 2008). Keep this to the wall face:\n   // profile and projection approximate, no new molding on the buttresses.\n   const run=w/2-.30,profile=[[.425,3.176],[.628,3.176],[.628,3.225],[.580,3.263],[.425,3.322]];\n   const at=(u,[depth,y])=>{const [px,pz]=onFace(x,z,yaw,u,depth);return[px,y,pz];};\n   const a=profile.map(p=>at(-run,p)),c=profile.map(p=>at(run,p)),strip=[];\n   for(let j=0;j<a.length;j++){const k=(j+1)%a.length;quad(strip,a[j],c[j],c[k],a[k]);}\n   for(let j=1;j<a.length-1;j++)strip.push(...a[0],...a[j],...a[j+1],...c[0],...c[j+1],...c[j]);\n   b.raw(K('faja-sagrari-abside','mixed','stone'),strip,.92);\n  }\n  b.box(K('abside','mixed','trim'),x,25.02,z,w+.12,.28,1.12,yaw);"]];
 registerHooks({load(url,ctx,next){const prior=next(url,ctx);
  if(!url.endsWith('/js/santa-maria.js'))return prior;
  let source=String(prior.source);for(const [a,b] of edits){assert.equal(source.split(a).length,2,a);source=source.replace(a,b);}
  return {...prior,source};
 }});
}
const m=id=>import(pathToFileURL(resolve(root,'js',id+'.js')));
const [T,{project,terrainSampler},{loadElevation},{loadHeritageCatalog},{buildHeritageModel,modelId},
 {bindHeritageVisit}]=await Promise.all([
 import('three'),m('territory-coordinates'),m('territory-ground'),m('territory-heritage-catalog'),m('territory-heritage-models'),m('territory-heritage-visit')]);
const world=JSON.parse(read('assets/territory/world.json'));
const heightAt=terrainSampler(await loadElevation(world.terrain));
const catalog=await loadHeritageCatalog(project);
const model=await buildHeritageModel(modelId('santa-maria'),{...catalog,heightAt,project,needed:()=>true,bindVisit:bindHeritageVisit});
const church=model.group.getObjectByName('Santa María · iglesia conservada');
assert(church);
model.group.updateMatrixWorld(true);
const M='faja-sagrari-abside';
const track=['abside','contrafuertes-abside','traceria-abside','cabecera-lateral',M];
const mesh=church.children.filter(o=>track.includes(o.userData?.component));
const add=mesh.filter(o=>o.userData.component===M);
assert.equal(add.length,['candidate','integrated'].includes(process.argv[3])?1:0);
const hashes=arr=>{const h=createHash('sha256');for(const a of arr){if(typeof a==='string')h.update(a);else if(a)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}return h.digest('hex');};
const dig=all=>hashes(all.flatMap(o=>[
  o.name,...Object.entries(o.geometry.attributes).sort(([a],[b])=>a.localeCompare(b)).flatMap(([k,v])=>[k,v.array]),o.geometry.index?.array,
  JSON.stringify(o.matrixWorld.elements),String(o.visible)
]));
const modelBuffers=[];model.group.traverse(o=>{if(o.isMesh&&o.userData.component!==M)modelBuffers.push(o);});
const f={x:-6.55,z:16.5,yaw:-Math.PI/4},nx=Math.sin(f.yaw),nz=Math.cos(f.yaw),uX=nz,uZ=-nx;
const p=(u,y,v)=>new T.Vector3(f.x+u*uX+v*nx,y,f.z+u*uZ+v*nz);
const ray=(u,y,t=1)=>{
 const D=new T.Vector3(-t*nx,0,-t*nz).transformDirection(church.matrixWorld);
 const hits=new T.Raycaster(church.localToWorld(p(u,y,2*t)),D,0,3).intersectObjects(mesh,false);
 const h=hits[0];if(!h)return null;const q=church.worldToLocal(h.point.clone());
 return [h.object.userData.component,h.object.userData.materialKind,Math.round(((q.x-f.x)*nx+(q.z-f.z)*nz)*1000)/1000];
};
const xs=[-2.2,-2.05,-1.9,-1.7,-1.4,-1,-.5,0,.5,1,1.4,1.7,1.9,2.0,2.2];
const sample=y=>xs.map(u=>ray(u,y));
const {sampleHeritageBarriers}=await m('territory-collision-heritage');
const {heightOnPavement}=await m('territory-heritage-paving');
const {reliefDelta}=await m('territory-heritage-relief');
const floorAt=(x,z)=>heightOnPavement(model.publicDeck,x,z)??heightOnPavement(model.pavement,x,z)??(heightAt(x,z)+reliefDelta(model.relief,x,z));
const stops=[
 ['santa-maria-abside',false],
 ['santa-maria-abside',true],
 ['santa-maria-sagrario',false],
 ['santa-maria-capillas',false]
].map(([id,section])=>{
 const info=model.setVisitStop('santa-maria',id,{requiresSection:section});
 assert.equal(info.section,section);
 assert(add.every(o=>o.visible),'not to vanish under cut or another stop');
 const barrier=sampleHeritageBarriers(model.group,floorAt);
 return {id,section,barrier:[barrier.length/6,hashes([barrier])],infoKeys:Object.keys(info),info};
});
const before=xs.map(u=>ray(u,3.10));
let footprint;
if(add.length){
 const o=add[0],a=o.geometry.attributes.position;
 const triangles=a.count/3,v=[];
 for(let i=0;i<a.count;i+=3){
  const aa=new T.Vector3().fromBufferAttribute(a,i),bb=new T.Vector3().fromBufferAttribute(a,i+1),cc=new T.Vector3().fromBufferAttribute(a,i+2);
  assert(bb.sub(aa).cross(cc.sub(aa)).length()>1e-5,'degenerate triangle');v.push(...aa);
 }
 assert.equal(triangles,16);
 assert(o.castShadow&&o.receiveShadow);
 assert(sample(3.2).filter(t=>t?.[0]===M).length>=10);
 assert(sample(3.45).every(t=>t?.[0]!==M));
 assert(xs.every(u=>ray(u,3.2,-1)?.[0]!==M),'not visible inside');
 footprint={triangles,castShadow:o.castShadow,receiveShadow:o.receiveShadow};
}
console.log(JSON.stringify({profile:{before,bandY3_2:sample(3.2),sillY3_45:sample(3.45)},footprint,oldMeshes:{count:modelBuffers.length,digest:dig(modelBuffers)},collisionsPrepared:hashes([model.walkBarriers]),paving:hashes([model.pavement?.heights,model.publicDeck?.heights,model.relief?.delta]),stops},null,2));
const sceneMeshes=[];
model.group.traverseVisible(o=>{if(o.isMesh)sceneMeshes.push(o);});
for(const [id,eye] of [['south',[-5,-.7,12]],['east',[5,-.7,9]]]){
 const A=church.localToWorld(p(...eye));
 const hits=[-1.6,-.8,0,.8,1.6].map(u=>{
  const B=church.localToWorld(p(u,3.205,.628));
  return new T.Raycaster(A,B.clone().sub(A).normalize(),0,A.distanceTo(B)+.5).intersectObjects(sceneMeshes,false)[0]?.object.userData.component;
 });
 console.log(JSON.stringify({id,eye,hits}));
}
