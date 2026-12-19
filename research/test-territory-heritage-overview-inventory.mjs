import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import {registerThreeTestLoader} from './three-test-loader.mjs';

registerThreeTestLoader();
const data=resolve(dirname(fileURLToPath(import.meta.url)),'../dist/assets/data');
globalThis.fetch=async input=>{
 const url=new URL(String(input));
 assert.equal(url.protocol,'file:');
 const path=fileURLToPath(url);
 assert.equal(dirname(path),data,'overview must use the existing visit catalogue');
 return new Response(await readFile(path),{headers:{'Content-Type':'application/json'}});
};
const {loadHeritageCatalog}=await import('../dist/js/territory-heritage-catalog.js');
const {overviewModels}=await import('../dist/js/territory-heritage-overview.js');
const {atlasPlaceIds}=await import('../dist/js/atlas-order.js');
const {modelId}=await import('../dist/js/territory-heritage-models.js');
const {project}=await import('../dist/js/territory-coordinates.js');
const catalogue=await loadHeritageCatalog(project);
assert.deepEqual(catalogue.issues,[]);
assert.deepEqual(catalogue.places.map(p=>p.id),atlasPlaceIds,'an entry or route moved');
const low=overviewModels({...catalogue,project,heightAt:()=>0});
const visits=catalogue.places.map(p=>({id:p.id,model:modelId(p.id),reserve:low.has(modelId(p.id))}));
const ids=new Set(visits.map(v=>v.model));
assert.ok([...low.keys()].every(id=>ids.has(id)),'an overview without a registered owner');
for(const id of ['santa-maria','plaza-mayor','theatre','berenguer','diana','castle','horno','pantalan-paseo','pantalan-maritimo']){
 assert.ok(visits.some(v=>v.id===id&&v.reserve),'lost an existing mass or shared reserve: '+id);
}
const diana=low.get(modelId('diana')),house=low.get(modelId('berenguer'));
assert.equal(diana,house,'the wall and adjacent house share one slot');
assert.equal(diana.geometry.attributes.position.count-diana.userData.currentDianaFrom,120,'Diana carries both visible strips');
assert.equal(diana.userData.claims.length,4,'Diana must not claim land or remove buildings separately');
assert.deepEqual(diana.userData.visualClaimIds,[
 '733321157','cat-3558202YJ3935G_part1-0','cat-3558202YJ3935G_part2-0','cat-3558202YJ3935G_part3-0','cat-3558202YJ3935G_part4-0'
]);
console.log(JSON.stringify({visits:visits.length,uniqueModels:ids.size,reserveBanks:low.size,visitsWithReserve:visits.filter(v=>v.reserve).length,unbanked:visits.filter(v=>!v.reserve).map(v=>v.id)},null,2));
