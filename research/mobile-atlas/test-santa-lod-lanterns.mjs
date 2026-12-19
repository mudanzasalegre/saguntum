// Compare original dist and the exact candidate silhouette module.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const root=resolve(process.argv[2]);
const read=name=>readFileSync(resolve(root,name));
const json=name=>JSON.parse(read(name));
const vendor=new Map([['three','three.module.js'],['three/webgpu','three.webgpu.js'],['three/tsl','three.tsl.js'],
 ['three/addons/controls/OrbitControls.js','OrbitControls.js'],['three/addons/utils/BufferGeometryUtils.js','BufferGeometryUtils.js']]);
registerHooks({resolve(specifier,context,nextResolve){const file=vendor.get(specifier);return file?
 {url:pathToFileURL(resolve(root,'assets/vendor',file)).href,shortCircuit:true}:nextResolve(specifier,context);}});
const mock=new Proxy({createRadialGradient:()=>({addColorStop(){}}),getImageData:(_x,_y,width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>mock}),querySelector:()=>({checked:true})};
globalThis.createImageBitmap=async()=>({width:64,height:32,close(){}});
const realFetch=globalThis.fetch;globalThis.fetch=async (url,...args)=>String(url).startsWith('file:')?
 new Response(readFileSync(fileURLToPath(url))):String(url).startsWith('./assets/')?new Response(read(String(url).slice(2))):realFetch(url,...args);
const m=id=>import(pathToFileURL(resolve(root,'js',id+'.js')));
const [T,{project,terrainSampler},{loadElevation},{loadHeritageCatalog},{buildHeritageModel,modelId},
 {bindHeritageVisit}]=await Promise.all([
 import('three'),m('territory-coordinates'),m('territory-ground'),m('territory-heritage-catalog'),m('territory-heritage-models'),
 m('territory-heritage-visit')]);
const world=json('assets/territory/world.json'),grids=await loadElevation(world.terrain),heightAt=terrainSampler(grids),catalog=await loadHeritageCatalog(project);
const model=await buildHeritageModel(modelId('santa-maria'),{...catalog,heightAt,project,needed:()=>true,bindVisit:bindHeritageVisit});
assert(model.setVisitStop);const church=model.group.getObjectByName('Santa María · iglesia conservada');
model.group.updateMatrixWorld(true);
const {atlasProject,registerFrame}=await m('territory-heritage-catalog');
const {addCoreSilhouettes}=await m('territory-heritage-silhouettes');
const records=Object.fromEntries(json('assets/data/landmarks.json').sites.map(r=>[r.id,r]));
records.theatre={id:'theatre',coordinate:json('assets/data/theatre-plan.json').center};
records['plaza-mayor']??={id:'plaza-mayor',coordinate:[-.278956,39.679029]};
const places=['plaza-mayor','santa-maria','theatre','berenguer'].map(id=>{const [lon,lat]=records[id].coordinate;return {id,lon,lat,...project(lon,lat)}});
const own=()=>new Map(), a=own(), b=own(), env={THREE:T,atlasProject,registerFrame,project,heightAt,records,places,area:json('assets/data/historic-context.json'),maskRing:points=>({points})};
const app=await m('territory-heritage-silhouettes'); const src=read('js/territory-heritage-silhouettes.js').toString();
const overlay=readFileSync(resolve(process.argv[3]),'utf8');
const can=await import('data:text/javascript;base64,'+Buffer.from(overlay).toString('base64'));
const oldFetch=fetch; globalThis.fetch=()=>{throw Error('network during reserve construction')};
addCoreSilhouettes(a,env);can.addCoreSilhouettes(b,env);globalThis.fetch=oldFetch;
const from=type=>x=>type(x.toFixed(5));
const round=from(Number), box= mesh=>{mesh.geometry.computeBoundingBox();return {min:mesh.geometry.boundingBox.min.toArray().map(round),max:mesh.geometry.boundingBox.max.toArray().map(round)}};
const headA=a.get('plaza-mayor'),headB=b.get('plaza-mayor');
const tris=mesh=>mesh.geometry.attributes.position.count/3;
const cast=(x,z,meshes,filter=null)=>{
 const q=church.localToWorld(new T.Vector3(x,0,z));
 const hit=new T.Raycaster(new T.Vector3(q.x,160,q.z),new T.Vector3(0,-1,0)).intersectObjects(meshes,false).find(h=>!filter||filter(h.object));
 return hit?{h:round(hit.point.y),comp:hit.object.userData.component??null}:null};
const native=church.children.filter(m=>m.isMesh&&['cubiertas','remates-cubierta','cupula','linterna-epistola'].includes(m.userData.component));
const scope={};
for(const [id,x,z,r] of [['cupula',10.2,-21.2,1.26],['linterna-epistola',-10.28,-18.05,1.22]]){
 const pts=[[x,z],[x+.42*r,z],[x-.42*r,z],[x,z+.42*r],[x,z-.42*r],[x+r*1.35,z],[x-r*1.35,z],[x,z+r*1.35],[x,z-r*1.35]];
 let improve=0;
 scope[id]=pts.map(([xx,zz],i)=>{const [L,N,C]=[cast(xx,zz,[headA]),cast(xx,zz,native),cast(xx,zz,[headB])];
  assert(N&&L&&C); if(i<5){assert.equal(N.comp,id); assert(Math.abs(C.h-N.h)<Math.abs(L.h-N.h)); improve++;}else assert.deepEqual(C,L);
  return {x:round(xx),z:round(zz),lod:L.h,native:N.h,newLod:C.h,nativeKind:N.comp,errorBefore:round(N.h-L.h),errorAfter:round(N.h-C.h)}});
 assert.equal(improve,5);
}
assert.deepEqual(headA.userData,headB.userData);assert.deepEqual(box(headA),box(headB));assert.equal(headA.geometry.groups.length,0);assert.equal(headB.geometry.groups.length,0);
const {gzipSync}=await import('node:zlib');
const bytes=input=>[Buffer.byteLength(input),gzipSync(input).length];
for(const id of ['theatre','berenguer'])for(const attr of ['position','color','normal'])assert.deepEqual(a.get(id).geometry.attributes[attr].array,b.get(id).geometry.attributes[attr].array);
const newPositions=headB.geometry.attributes.position.array, oldPositions=headA.geometry.attributes.position.array;
let diffI=0;while(diffI<oldPositions.length&&oldPositions[diffI]===newPositions[diffI])diffI++;
const shift=newPositions.length-oldPositions.length;
assert(oldPositions.slice(diffI).every((v,i)=>v===newPositions[diffI+shift+i]));assert.equal(shift,92*9);
let normalsOk=0;const xyz=(a,i)=>new T.Vector3(a[i],a[i+1],a[i+2]), normals=headB.geometry.attributes.normal.array;
for(let i=diffI;i<diffI+shift;i+=9){const u=xyz(newPositions,i),v=xyz(newPositions,i+3),w=xyz(newPositions,i+6),n=xyz(normals,i);
 assert(u.distanceTo(v)>1e-5&&u.distanceTo(w)>1e-5&&v.distanceTo(w)>1e-5);
 assert(Math.abs(n.length()-1)<1e-5);normalsOk++;
}
assert.equal(normalsOk,92);
console.log(JSON.stringify({geometry:{baseTris:tris(headA),candidateTris:tris(headB),bounds:box(headB),resources:'1 untextured mesh, same claims, no network',bytes:{source:bytes(src),candidate:bytes(overlay)}},scope,normalsOk,prefixTriangles:diffI/9},null,2));
