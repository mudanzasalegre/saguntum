// Run from the repository root:
// node research/santa-maria-v48/validate-apse-tracery.mjs
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const [
 {Raycaster,Vector3,Vector2,PerspectiveCamera},{createSantaMaria},{createHeightSampler}
]=await Promise.all([import('three'),import('../../dist/js/santa-maria.js'),import('../../dist/js/terrain.js')]);
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const data=id=>JSON.parse(read(new URL('../../dist/assets/data/'+id+'.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const site=data('landmarks').sites.find(s=>s.id==='santa-maria');
const model=createSantaMaria({record:site,project,heightAt:createHeightSampler(data('elevation')),visitData:data('santa-maria-visit')});
const g=model.group;g.updateMatrixWorld(true);
const c=new PerspectiveCamera(49,880/650,.10,9000),world=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(g.matrixWorld);
c.position.copy(world(.15,8.10,2.55));c.up.set(0,1,0);c.lookAt(world(-.9,16,18.1));c.updateMatrixWorld(true);
const counts={},examples={};
for(const [lo,hi] of [[-.99,-.67],[.67,.99],[-.35,.35]]){
 for(let px=lo;px<=hi;px+=.025)for(let py=-.8;py<=.82;py+=.035){
  const r=new Raycaster();r.setFromCamera(new Vector2(px,py),c);
  const hits=r.intersectObject(g,true).filter(x=>x.distance>.1);
  if(hits.length<2)continue;
  const h=hits[0],q=hits.find(x=>x.distance-h.distance>-.000001&&x.distance-h.distance<.00012&&x!==h&&x.faceIndex!==h.faceIndex);
  if(!q)continue;
  const key=h.object.name+' <> '+q.object.name;
  counts[key]=(counts[key]??0)+1;
  examples[key]=[px,py,h.point.clone().applyMatrix4(g.matrixWorld.clone().invert()).toArray(),q.distance-h.distance,h.face?.normal?.toArray(),q.face?.normal?.toArray()];
 }
}
assert.deepEqual(counts,{},'Visible heads and trims do not occupy coincident depth on the sampled scene');
console.log(JSON.stringify({counts,examples},null,2));
