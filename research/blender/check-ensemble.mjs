// Validate both public studies on one live instance of the classic ensemble.
// Pass the private export folder with its public/ subfolder, or --remote.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import {readDocument} from '../site-pack/read.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {readFileSync} from 'node:fs';
registerThreeTestLoader();
const data=name=>readDocument('dist/assets/data/'+name+'.json');
const canvas=new Proxy({createRadialGradient:()=>({addColorStop(){}}),getImageData:(_x,_y,width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>canvas}),querySelector:()=>({checked:true})};
globalThis.createImageBitmap=async ()=>({width:64,height:32,close(){}});
const remoteFetch=globalThis.fetch;
globalThis.fetch=async input=>new Response(readFileSync(new URL(input,new URL('../../dist/',import.meta.url))));
const mod=id=>import('../../dist/js/'+id+'.js');
const T=await import('three');
const {createSacredHeritage}=await mod('heritage-sacred'),{createCivicHeritage}=await mod('heritage-civic');
const {createHeightSampler}=await mod('terrain'),heightAt=createHeightSampler(data('elevation'));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const selected=['santa-maria','plaza-mayor'];
const opts={heightAt,project,landmarks:data('landmarks').sites,include:id=>selected.includes(id),data:data('cartography'),waitForGround:true,
 santaMariaVisit:data('santa-maria-visit'),santaMariaContext:data('santa-maria-context'),
 plazaVisit:data('plaza-mayor-visit'),plazaContext:data('plaza-mayor-context'),berenguerContext:data('berenguer-context')};
const sacred=createSacredHeritage(opts),civic=createCivicHeritage(opts);
const root=new T.Group();root.add(sacred.group,civic.group);
for(const [i,region] of [sacred,civic].entries()){region.sites[selected[i]].userData.visit.bindGround(heightAt);}
root.updateMatrixWorld(true);
const {readGeometry,assemble}=await mod('blender-render'),{blenderRecords}=await mod('blender-records');
const output=process.argv[2];
assert(output,'Indica la carpeta de exportación o --remote');
const entries=blenderRecords['plaza-mayor'];
const original=new Map(),layers=[];
root.traverse(o=>{if(o.isMesh)original.set(o,o.geometry);});
function checkOriginal(){
 let n=0;
 root.traverse(o=>{
  if(o.isMesh){assert.equal(o.geometry,original.get(o));n++;}
 });
 assert.equal(n,original.size);
}
for(const entry of entries){
 const bytes=output==='--remote'
  ?new Uint8Array(await(await remoteFetch('https://jlalegredev.es/saguntum/'+entry.file)).arrayBuffer())
  :readFileSync(path.resolve(output,'public',entry.file));
 assert.equal(bytes.length,entry.bytes);
 assert(entry.file.endsWith('-'+createHash('sha256').update(bytes).digest('hex')+'.gz'));
 const binary=gunzipSync(bytes);
 assert.equal(binary.length,entry.decoded);
 const g=readGeometry(new Uint8Array(binary).buffer,'plaza-mayor',entry);
 const layer=assemble(root,g,entry);
 layer.setMode('outside');layers.push(layer);
 console.log('Mounted',entry.revision,entry.triangles,layer.audit);
}
for(let n=0;n<3;n++)for(const scope of ['outside','inside','original']){
 for(const layer of layers)layer.setMode(scope);
 root.updateMatrixWorld(true);
 if(scope==='original')checkOriginal();
 else{
  let painted=0,native=0;
  root.traverse(o=>{
   if(o.userData.blenderDetail){
    assert(o.geometry.attributes.position.count>0);
    assert(o.material&&o.material.isMaterial);
    assert(o.matrixWorld.elements.every(Number.isFinite));
    painted++;
   }else if(o.isMesh&&o.geometry!==original.get(o))native++;
  });
  assert(painted>0&&native>0);
  if(!n)console.log(scope,{painted,native});
 }
}
for(const layer of layers){layer.setMode('outside');layer.dispose();layer.dispose();}
checkOriginal();
console.log('PASS',original.size,'meshes, three complete material cycles and disposal');
