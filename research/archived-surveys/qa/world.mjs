// CPU-only harness using the source modules and the actual local data files.
// No browser, HTTP, remote resolution, external packages or generated workers.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync as file,writeFileSync as save,mkdirSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync as unzip} from 'node:zlib';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

export const root=fileURLToPath(new URL('../',import.meta.url));
export const dist=path.resolve(process.env.SAGUNTUM_DIST||path.join(root,'..','..','dist'));
export const at=name=>pathToFileURL(path.resolve(dist,name));
export const js=name=>import(at('js/'+name+'.js').href);
export const bytes=name=>file(at('assets/'+name));
export const unpack=b=>b[0]===31&&b[1]===139?unzip(b):b;
export const doc=name=>JSON.parse(unpack(bytes(name)));
export const territory=name=>doc('territory/'+name);
export function report(name,data){const dir=path.resolve(root,'../qa-archived-surveys');mkdirSync(dir,{recursive:true});save(path.join(dir,name),JSON.stringify(data,null,2)+'\n');}
const vendor={three:'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js',
 'three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'};
// Compare the three changed constructors against the precise Git merge base.
const commit='2b7783e15f58bfb3a1d4a3e2c4add6082ae7ed20';
const originals=new Map(['city','glorieta-square','barrio-context'].map(name=>[at('js/'+name+'.js').href+'?beforeSurvey',name]));
export const baselineModule=name=>import(at('js/'+name+'.js').href+'?beforeSurvey');
registerHooks({load(url,ctx,next){
 const name=originals.get(url);
 if(!name)return next(url,ctx);
 const source=execFileSync('git',['show',commit+':dist/js/'+name+'.js'],{encoding:'utf8',cwd:root});
 return {format:'module',source,shortCircuit:true};
},resolve(id,ctx,next){
 if(Object.hasOwn(vendor,id))return {url:at('assets/vendor/'+vendor[id]).href,shortCircuit:true};
 if(/^https?:/.test(id))throw Error('Network access disabled in CPU tests');
 return next(id,ctx);
}});
globalThis.fetch=async input=>{
 const url=new URL(input instanceof Request?input.url:input,at('index.html'));
 assert.equal(url.protocol,'file:');
 const p=fileURLToPath(url);
 assert.ok(p.startsWith(dist+path.sep),url.href);
 return new Response(file(p));
};
export const T=await import('three');
export const {terrainSampler}=await js('territory-coordinates');
export function terrain(){
 const g=territory('world.json').terrain;
 function load(item){
  const ints=unpack(bytes('territory/'+(item.file||item.heights)));
  const data=new Int16Array(ints.buffer.slice(ints.byteOffset,ints.byteOffset+ints.byteLength));
  assert.equal(data.length,item.width*item.height);
  if(item.file)for(let i=0;i<data.length;i++)if(i%item.width!==0)data[i]+=data[i-1];
  return {...item,data};
 }
 return {base:load(g),detail:load(g.detail),regional:territory('atlas-relief/index.json').map(load)};
}
export const grids=terrain(),height=terrainSampler(grids);
export function tile(id){
 const [x,z]=id.split('_').map(Number),area=Math.floor(x/8)+'_'+Math.floor(z/8);
 const buildings=territory('b/'+id+'.json').buildings,profiles=territory('building-fabric/'+area+'.bin')[id];
 assert.equal(buildings.length,profiles.length);
 return {buildings,profiles};
}
export function local(id,parts){
 const {buildings,profiles}=tile(id);
 if(!parts)return {buildings,profiles};
 const ids=new Set(parts),ix=buildings.flatMap((b,i)=>ids.has(b.id)?[i]:[]);
 assert.equal(ix.length,ids.size);
 return {buildings:ix.map(i=>buildings[i]),profiles:ix.map(i=>profiles[i])};
}
export const {buildBuildingBatch}=await js('territory-building-geometry');
export const {aerialBatches}=await js('territory-building-aerial');
export function normals(g){
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.BufferAttribute(g.position,3));
 geom.setIndex(new T.BufferAttribute(g.index,1));
 geom.computeVertexNormals();geom.computeBoundingSphere();
 g.vertexNormals=geom.attributes.normal.array;g.sphere=[...geom.boundingSphere.center.toArray(),geom.boundingSphere.radius];
 return g;
}
export function draw({buildings:b,profiles:f},fine=false,options={}){
 return buildBuildingBatch(b,f,height,{fine,...options});
}
export function far(zone='sagunto'){return aerialBatches(territory('aerial-buildings/'+zone+'.bin'),height,.5,'aerial-'+zone);}
export const localFields={position:3,uv:2,archMetric:4,archData:4,color:3};
export const farFields={position:3,normal:3,color:3};
export function extract(g,row,fields=localFields){
 const {start,end,...meta}=row,ids=Array.from(g.index.subarray(start,end));
 const order=new Map([...new Set(ids)].map((v,i)=>[v,i]));
 const vertices=[...order.keys()].map(j=>Object.entries(fields).flatMap(([k,n])=>Array.from(g[k].subarray(j*n,j*n+n))));
 return {meta,order:ids.map(i=>order.get(i)),stockIndices:ids.map(i=>i-ids[0]),vertices};
}
export function compareHashes(g,r,fields){
 const {meta,order,vertices}=extract(g,r,fields);
 return JSON.stringify([meta,order,vertices]);
}
export {assert};
