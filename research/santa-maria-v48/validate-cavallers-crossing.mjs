// Run from the repository root:
// node research/santa-maria-v48/validate-cavallers-crossing.mjs
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const [
 {Raycaster,Vector3},{createSantaMaria},{createSantaMariaContext},
 {createHeightSampler,buildTerrainGeometry},{createUrbanSurface},{utmToAtlas}
]=await Promise.all([
 import('three'),import('../../dist/js/santa-maria.js'),import('../../dist/js/santa-maria-context.js'),
 import('../../dist/js/terrain.js'),import('../../dist/js/urban-surface.js'),import('../../dist/js/sagunto-urban-extension.js')
]);
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const data=id=>JSON.parse(read(new URL('../../dist/assets/data/'+id+'.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const elevation=data('elevation'),heightAt=createHeightSampler(elevation),landmarks=Object.fromEntries(data('landmarks').sites.map(s=>[s.id,s]));
const visitData=data('santa-maria-visit'),contextData=data('santa-maria-context');
const church=createSantaMaria({record:landmarks['santa-maria'],project,heightAt,visitData});
const model=createSantaMariaContext({landmarks,project,heightAt,churchFrame:church.frame,contextData,data:data('cartography')});
const patches=[...church.patches,...model.patches];
const terrain=buildTerrainGeometry(elevation,createUrbanSurface({data:{buildings:[],roads:[]},project,heightAt,patches,exclusions:[]}).groundHeight,patches);
const at=(e,n)=>project(...utmToAtlas(3000+e,5000-n));
const hits=(e,n)=>{
 const {x,z}=at(e,n),y=terrain.meshHeightAt(x,z)+1;
 const r=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0),0,1.5);
 return r.intersectObject(model.group,true);
};
const lift=(e,n,expected)=>{
 const hitsHere=hits(e,n),paint=hitsHere.find(r=>r.object.userData.materialKind==='paint'),
 pave=hitsHere.find(r=>r.object.userData.component==='santa-maria-cavallers'&&r.object.userData.materialKind==='paving');
 assert.ok(pave,'The original Cavallers corridor supports all tests');
 assert.equal(Boolean(paint),expected);
 if(paint){
  assert(paint.object.castShadow===false);
  assert(Math.abs(paint.point.y-pave.point.y-.018)<.00015);
 }
 return pave.point.y;
};
function check(){
 let count=0;model.group.traverse(o=>{if(o.isMesh&&o.userData.component==='santa-maria-cavallers-pas')count++;});
 assert.equal(count,1);
 // Independent centre/gap estimates from the overlapping orthophoto strips,
 // expressed in EPSG:25830 with the E733000 and N4390000 prefixes omitted.
 for(const n of[5696.55,5695.51,5694.49,5693.45,5692.48])lift(374.55,n,true);
 for(const n of[5696.03,5695.00,5693.97,5692.965])lift(374.55,n,false);
 for(const [e,n] of[[371.8,5694.7],[376.8,5694.7],[374.55,5697.3],[374.55,5691.95]])lift(e,n,false);
}
model.bindGround(terrain.meshHeightAt);check();
model.bindGround(terrain.meshHeightAt);check();
assert.equal(Object.keys(church.group.userData.visit.focuses).length,16);
assert(!model.patches.some(p=>String(p.id).includes('cavallers-pas')));
model.dispose();
console.log('Cavallers: five centres, four gaps, four off-marking points; single overlay after two binds and unchanged navigation datum.');
