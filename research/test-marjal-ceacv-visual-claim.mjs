import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const overlay=new URL('../dist/',import.meta.url);
const dist=process.argv[2]?pathToFileURL(resolve(process.argv[2],'dist')+'/'):overlay;
const {registerThreeTestLoader}=await import(new URL('../research/three-test-loader.mjs',dist));
registerThreeTestLoader();
const changed=new Set(['territory-heritage.js','territory-marjal-ceacv-claim.js','landscape-marjal.js']);
const dataOverlay=new Set(['landscape-marjal.json','marjal-visit.json']);
registerHooks({
 resolve(specifier,ctx,next){
  const name=specifier.startsWith(dist.href+'js/')?specifier.split('/').pop():specifier.replace(/^\.\//,'');
  if(changed.has(name))return {url:new URL('js/'+name,dist).href,shortCircuit:true};
  return next(specifier,ctx);
 },
 load(url,ctx,next){
  const name=url.split('/').pop();
  if(changed.has(name))return {source:readFileSync(new URL('js/'+name,overlay)),format:'module',shortCircuit:true};
  return next(url,ctx);
 }
});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class {postMessage(){} terminate(){}};
globalThis.DecompressionStream=undefined;
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);
 assert.equal(u.protocol,'file:');
 const name=u.pathname.split('/').pop();
 const path=dataOverlay.has(name)?new URL('assets/data/'+name,overlay):u;
 try{return new Response(await readFile(path));}catch(error){
  if(error.code!=='ENOENT')throw error;
  return new Response('',{status:404});
 }
};
const js=name=>import(new URL('js/'+name+'.js',dist));
const [{createBuildings},{createHeritage},{footprintGrid,touchesFootprint},{project},{loadElevation,makeSampler},
 {ceacvVisualClaim,ceacvVisualClaims},{heritageWorker},{releaseModel},{progressiveRoute},T]=await Promise.all([
 js('territory-stream'),js('territory-heritage'),js('territory-collision'),js('territory-coordinates'),
 js('territory-ground'),js('territory-marjal-ceacv-claim'),js('territory-heritage-loader'),
 js('territory-heritage-models'),js('atlas-render-policy'),import('three')
]);
const read=(path,base=dist)=>JSON.parse(readFileSync(new URL('assets/'+path,base)));
const world=read('territory/world.json'),sector=world.sectors.find(row=>row.id==='9_8');
const grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const rows=read('territory/'+sector.url).buildings.map(row=>{
 const xs=row.rings[0].map(p=>p[0]),zs=row.rings[0].map(p=>p[1]),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
 return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
});
const site='marjal-moros',alias='cat-002000100YJ39A_part1-0',testero='Alqueria dels Frares · testero suroeste';
const row=rows.find(row=>row.id===alias);
assert(row&&row.usage==='publicServices');
const guide=read('data/marjal-visit.json',overlay);
const ceacv=guide.stops.find(s=>s.id==='ceacv'),entry=project(...ceacv.coordinate);
assert.deepEqual(guide.stops.map(s=>s.id),['estany','pasarela','saladar','senillar','panoramica','fotges','era','ceacv']);
assert.deepEqual(progressiveRoute('#marjal-moros/ceacv'),{id:site,stop:'ceacv',region:null});
const scene=new T.Scene(),errors=[];
const heritage=await createHeritage({scene,renderer:null,heightAt,project,mobile:true,onError:e=>errors.push(String(e))});
const buildings=createBuildings({scene,world:{sectors:[sector]},grids:null,heritage});
buildings.stream.live.set('9_8',{footprints:footprintGrid(rows),rows});
const sourceControls={
 duplicate:[4613.51,4455.165],sibling:[4605.31,4445.415],neighbour:[4957.7075,4201.9075],stop:[entry.x,entry.z],exterior:[4586,4486]
};
assert(touchesFootprint(...sourceControls.duplicate,.32,row.rings));
assert(rows.every(r=>r===row||!touchesFootprint(...sourceControls.duplicate,.32,r.rings)));
const canWalk=()=>Object.fromEntries(Object.entries(sourceControls).map(([id,p])=>[id,buildings.safeToWalk(...p)]));
const baseline=canWalk();
assert.deepEqual(baseline,{duplicate:false,sibling:false,neighbour:false,stop:true,exterior:true});
const masked=(r,visual)=>heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual});
const asserts=[];
const [middle,low]=[2,3].map(i=>'cat-002000100YJ39A_part'+i+'-0');
assert.equal(rows.filter(n=>[middle,low,alias].includes(n.id)).length,3);
function expectLocalMask(flag,label,ne=flag,so=flag){
 assert.equal(masked(row,true),flag,label);
 assert.equal(masked(row,false),false,label+' / collider');
 for(const neighbour of rows.filter(r=>r.id!==alias)){
  const visible=neighbour.id===middle?ne:neighbour.id===low?so:false;
  assert.equal(masked(neighbour,true),visible,neighbour.id+' / '+label);
  assert.equal(masked(neighbour,false),false,neighbour.id+' / '+label);
 }
 assert.equal(heritage.isReplaced('cat-002000100YJ39A_part1-00',row.x,row.z,row.rings),false);
 assert.equal(heritage.isReplaced('',row.x,row.z),false,'Sin máscara geométrica de área, ni efecto en props');
 assert.deepEqual(canWalk(),baseline,label+' / ruta y colisión intactas');
 asserts.push(label);
}
expectLocalMask(false,'Antes del modelo');
heritage.setVisitStop(site,'ceacv',entry);
heritage.update(entry.x,entry.z,60,site,2,null,true);
for(let tries=0;!heritage.stats.loaded.includes(site)&&tries<600;tries++)await delay(12);
assert(heritage.stats.loaded.includes(site),JSON.stringify(heritage.stats.failures));
assert.deepEqual(errors,[]);
assert.equal(heritage.stats.visit.stop,'ceacv');
const wall=heritage.group.getObjectByName(testero);
assert(wall?.isMesh);
expectLocalMask(true,'Con el testero real montado');
heritage.group.visible=false;
expectLocalMask(false,'Patrimonio oculto');
heritage.group.visible=true;
const barrier=heritage.walkBarriers;
wall.visible=false;
heritage.setVisitStop(site,'era',entry);
assert.equal(heritage.stats.visit.stop,'era');
expectLocalMask(false,'Testero no dibujado',true,true);
wall.visible=true;
heritage.setVisitStop(site,'ceacv',entry);
assert.equal(heritage.stats.visit.stop,'ceacv');
expectLocalMask(true,'De vuelta a CEACV');
assert.deepEqual(heritage.walkBarriers,barrier);
heritage.clear();
assert(!heritage.stats.loaded.includes(site));
expectLocalMask(false,'Al retirar el modelo');
buildings.stream.live.clear();
buildings.dispose();heritage.dispose();

// Dispatch actual bundle then reconstruct its transferred meshes. This
// is the legacy worker path that must carry the same named frontage.
let payload;
globalThis.self={postMessage(value){payload=value;}};
await js('territory-heritage-worker');
await self.onmessage({data:{grids}});
await self.onmessage({data:{id:site}});
assert.equal(payload?.error,undefined);
assert.equal(payload?.id,site);
assert.equal(payload.objects.filter(o=>o.name===testero).length,1);
assert.ok(payload.claims.every(c=>!c.ids.has(alias.replace(/^cat-/,''))),'El worker no retira la huella de colisión');
globalThis.OffscreenCanvas=class {};
globalThis.createImageBitmap=async()=>{throw new Error('No se necesita un bitmap para reconstruir Marjal');};
globalThis.Worker=class {postMessage(msg){if(msg.id)queueMicrotask(()=>this.onmessage({data:payload}));}terminate(){}};
const worker=heritageWorker(grids);
const unpacked=await worker.load(site);
assert.equal(ceacvVisualClaim(unpacked.group),alias);
assert.deepEqual(ceacvVisualClaims(unpacked.group),[alias,middle,low]);
const so=unpacked.group.getObjectByName('Alqueria dels Frares · so');so.visible=false;
assert.deepEqual(ceacvVisualClaims(unpacked.group),[alias,middle]);
so.visible=true;
const ne=unpacked.group.getObjectByName('Alqueria dels Frares · ne');ne.visible=false;
assert.deepEqual(ceacvVisualClaims(unpacked.group),[alias]);
ne.visible=true;
const sw=unpacked.group.getObjectByName(testero);sw.visible=false;
assert.equal(ceacvVisualClaim(unpacked.group),null);
releaseModel(unpacked.group);worker.dispose();
console.log(JSON.stringify({exact:alias,source:'9_8',otherRows:rows.length-1,states:asserts,canWalk:baseline,
 route:['era','ceacv'],workerNamePreserved:true},null,2));
