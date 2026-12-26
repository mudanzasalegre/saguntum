// CPU-only harness using the source modules and the actual local data files.
// No browser, HTTP, remote resolution, external packages or generated workers.
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {canvasTestContext} from '../canvas-test-context.mjs';
import {readFileSync as file,writeFileSync as save,existsSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync as unzip} from 'node:zlib';
import path from 'node:path';

export const root=fileURLToPath(new URL('../../',import.meta.url));
export const dist=path.join(root,'dist');
export const at=name=>pathToFileURL(path.resolve(dist,name));
export const js=name=>import(at('js/'+name+'.js').href);
export const bytes=name=>file(at('assets/'+name));
export const unpack=b=>b[0]===31&&b[1]===139?unzip(b):b;
export const doc=name=>JSON.parse(unpack(bytes(name)));
export const territory=name=>doc('territory/'+name);
registerThreeTestLoader();
export function report(name,data){
 const result=JSON.stringify(data,null,2)+'\n';
 if(process.env.SAGUNTUM_QA)save(path.join(process.env.SAGUNTUM_QA,name),result);
 process.stdout.write(result);
}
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

export {assert};
globalThis.matchMedia=()=>({matches:false});
// The runtime materials under examination are DataTextures. Other bitmaps
// are intentionally inert during this geometry-only diagnostic.
function createCanvas(width,height){
 const context=canvasTestContext();
 return {width,height,getContext:()=>context,close(){}};
}
globalThis.createImageBitmap=async blob=>blob instanceof Blob?createCanvas(2048,1024):blob;
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 return createCanvas(1,1);
}};
globalThis.OffscreenCanvas=class{constructor(w,h){return createCanvas(w,h)}};
T.TextureLoader.prototype.load=url=>Object.assign(new T.Texture(),{name:String(url)});
export const {project}=await js('territory-coordinates');
export const {loadHeritageCatalog,atlasProject,registerFrame}=await js('territory-heritage-catalog');
export const {buildHeritageModel,releaseModel,modelId}=await js('territory-heritage-models');
export const catalog=await loadHeritageCatalog(project);
export async function model(id,options={}){
 const key=modelId(id);
 const m=await buildHeritageModel(key,{...catalog,project,heightAt:height,needed:()=>true,...options});
 if(!m)throw Error('Missing model '+key);
 const place=catalog.places.find(p=>p.id===(key==='pantalan'?'pantalan-paseo':key));
 const frame=registerFrame(place,project);
 m.group.updateMatrixWorld(true);
 const all=[];
 m.group.traverse(o=>{if(o.isMesh)all.push(o);});
 return {m,key,frame,place,all,dispose(){m.disposeVisit?.();releaseModel(m.group);}};
}

export async function renderLocal(group,key,check){
 const {blenderRecords}=await js('blender-records');
 const rows=blenderRecords[key];
 if(!rows)return {status:'No package in the manifest'};
 const entries=Array.isArray(rows)?rows:[rows];
 const folder=process.env.SAGUNTUM_MODELS||path.join(root,'research/qa-integracion/modelos/public');
 const {assemble,readGeometry}=await js('blender-render');
 const renders=[],summary=[];
 try{
  for(const entry of entries){
   const filename=path.join(folder,entry.file);
   if(!existsSync(filename)){
    if(process.env.SAGUNTUM_MODELS)throw Error('Missing local model '+entry.file);
    summary.push({status:'Package not found locally',file:entry.file});
    continue;
   }
   const b=unpack(file(filename));
   const render=assemble(group,readGeometry(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),key,entry),entry);
   renders.push(render);
   summary.push({name:entry.revision,pieces:entry.pieces,triangles:entry.triangles,...render.audit});
  }
  for(const s of ['outside','inside','original','outside']){
   for(const render of renders)render.setMode(s);
   check(s);
  }
  return summary;
 }finally{for(const r of renders.reverse())r.dispose();}
}
