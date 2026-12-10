// Run from the repository root with node research/santa-maria-v48/validate-mediodia-cross.mjs.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const [
 {Raycaster,Vector3},{createSantaMaria},{createSantaMariaContext},{createHeightSampler,buildTerrainGeometry},{createUrbanSurface}
]=await Promise.all([
 import('three'),import('../../dist/js/santa-maria.js'),import('../../dist/js/santa-maria-context.js'),
 import('../../dist/js/terrain.js'),import('../../dist/js/urban-surface.js')
]);
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const data=id=>JSON.parse(read(new URL('../../dist/assets/data/'+id+'.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const elevation=data('elevation'),heightAt=createHeightSampler(elevation),landmarks=Object.fromEntries(data('landmarks').sites.map(s=>[s.id,s]));
const church=createSantaMaria({record:landmarks['santa-maria'],project,heightAt,visitData:data('santa-maria-visit')});
const model=createSantaMariaContext({landmarks,project,heightAt,churchFrame:church.frame,contextData:data('santa-maria-context'),data:data('cartography')});
const patches=[...church.patches,...model.patches];
const terrain=buildTerrainGeometry(elevation,createUrbanSurface({data:{buildings:[],roads:[]},project,heightAt,patches,exclusions:[]}).groundHeight,patches);
const q=model.qa.publicRealm.southEnclosure;
const [cx,cz]=q.crossLocal,threshold=q.threshold;
const pt=(du,v,y)=>{const p=model.frame.toWorld(cx+du,cz+v);return new Vector3(p.x,threshold+y,p.z);};
const xdir=pt(1,0,0).sub(pt(0,0,0)).normalize();
model.bindGround(terrain.meshHeightAt);model.group.updateMatrixWorld(true);
const mesh=model.group.getObjectByName('Portada del Mediodía · recinto de piedra y cruz · stone');
assert.ok(mesh?.isMesh);
const ray=new Raycaster(pt(-1,0,0),xdir,0,1.7);
const hit=(v,y)=>{
 ray.set(pt(-1,v,y),xdir);
 return ray.intersectObject(mesh,false)[0]?.distance??null;
};
const face=hit(0,1.03),rim=hit(.142,1.03);
assert(face&&rim&&Math.abs(face-rim-.019)<.00015,'19 mm relief on the front, not paint');
assert(hit(.32,2.088)&&hit(.32,2.255),'Arms in upper third and clear up to their corners');
assert.equal(hit(.32,2.31),null);
assert.equal(hit(.32,2.02),null);
assert(hit(.115,2.37),'Upright retains its correctly widened profile');
ray.set(pt(0,0,2.75),new Vector3(0,-1,0));ray.far=1.0;
assert(Math.abs(ray.intersectObject(mesh,false)[0].point.y-threshold-2.43)<.00015);
assert.equal(q.entryGaps,2);
assert.equal(Object.keys(church.group.userData.visit.focuses).length,16);
model.dispose();
console.log(JSON.stringify({totalHeightM:2.43,frontReliefM:face-rim,checks:'plinth and cross, two access gaps, sixteen stops'}));
