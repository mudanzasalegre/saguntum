import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {gzipSync,gunzipSync} from 'node:zlib'; import assert from 'node:assert/strict';
const r=resolve(process.argv[2]||'saguntum-root-check'),u=p=>pathToFileURL(r+'/'+p).href;
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
const THREE=await import(u('dist/assets/vendor/three.module.js'));
const id='osm-733224013',localTile='6_-1';
const read=p=>fs.readFileSync(r+'/dist/assets/'+p),json=p=>JSON.parse(read(p));
const aerialSource=JSON.parse(gunzipSync(read('territory/aerial-buildings/sagunto.bin')))[localTile].filter(r=>r[0]===':'+id);
const sectorSource=json('territory/b/'+localTile+'.json').buildings.filter(r=>r.id===id);
assert.equal(aerialSource.length,1);assert.equal(sectorSource.length,1);
globalThis.fetch=async input=>{
 const url=String(input);
 if(url.endsWith('/test-local'))return Response.json({buildings:sectorSource});
 if(url.endsWith('/test-aerial'))return new Response(gzipSync(JSON.stringify({[localTile]:aerialSource})));
 try{return new Response(fs.readFileSync(input instanceof URL?input:r+'/dist/'+input));}catch(e){return new Response(String(e),{status:404});}
};
const imp=name=>import(u('dist/js/'+name+'.js'));
const {loadElevation,makeSampler}=await imp('territory-ground'),{project}=await imp('territory-coordinates');
const {loadHeritageCatalog,registerFrame}=await imp('territory-heritage-catalog');
const {overviewModels}=await imp('territory-heritage-overview'),{normalizeBuildingId,buildHeritageModel,inRing,overlapsRegisteredFootprint}=await imp('territory-heritage-models');
const cat=await loadHeritageCatalog(project),grids=await loadElevation(json('territory/world.json').terrain),heightAt=makeSampler(grids),opts={...cat,project,heightAt,needed:()=>true};
const overview=overviewModels(opts).get('castle');
let reply;globalThis.self={postMessage(q){reply=q;}};
await imp('territory-building-worker');
await self.onmessage({data:{grids}});
async function get(key,url){reply=undefined;await self.onmessage({data:{key,url:'./'+url}});assert.ok(reply?.result,reply?.error);return reply.result;}
const local=await get(localTile,'test-local'),far=(await get('aerial-sagunto','test-aerial'))[0];
assert.equal(local.rows.length,1);assert.equal(far.rows.length,1);
function mesh(r){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(r.position,3));g.setIndex(new THREE.BufferAttribute(r.index,1));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.FrontSide}));m.updateMatrixWorld(true);return m;
}
const localBox=mesh(local),farBox=mesh(far);
const native=await buildHeritageModel('castle',opts);native.group.updateMatrixWorld(true);
const c=native.group.getObjectByName('castillo-sagunto'),f=registerFrame(cat.places.find(p=>p.id==='castle'),project);
const feature=c.userData.visit.qa.features.find(x=>x.id==='telegrafo'),tower=c.children.filter(m=>m.isMesh&&m.userData.component==='telegrafo');
assert.ok(tower.length>1);assert.equal(feature.roof,false);
const p=project(...feature.coordinate),t=local.rows[0],tf=far.rows[0],n=normalizeBuildingId;
const aAerial=overview.userData.claims.some(g=>inRing(tf.x,tf.z,g)),aLocal=overview.userData.claims.some(g=>inRing(t.x,t.z,g));
const ids=native.claims.flatMap(k=>[...k.ids]);const ring=native.claims.flatMap(k=>k.rings);
const addedNativeIds=native.visualClaimIds??[];
const nativeIdsMatch=ids.some(id0=>n(id0)===n(id)),
  nativeRingMatch=ring.some(g=>g.registered?overlapsRegisteredFootprint(t.rings,g):inRing(t.x,t.z,g));
const ray=new THREE.Raycaster();const fmt=v=>Math.round(v*100)/100;
function hit(x,z,objs){ray.set(new THREE.Vector3(x,223,z),new THREE.Vector3(0,-1,0));return ray.intersectObjects(objs,true)[0];}
const dense=[];for(let dx=-1.25;dx<=1.251;dx+=.25)for(let dz=-1.25;dz<=1.251;dz+=.25){
 const x=p.x+dx,z=p.z+dz,a=hit(x,z,tower),b=hit(x,z,[localBox]),d=hit(x,z,[farBox]);
 dense.push({offset:[dx,dz],native:a&&fmt(a.point.y),local:b&&fmt(b.point.y),aerial:d&&fmt(d.point.y),deletedRoof:b&&a&&b.point.y>a.point.y+.8,deletedAerialRoof:d&&a&&d.point.y>a.point.y+.8});
}
const localRoof=dense.filter(q=>q.deletedRoof).length,farRoof=dense.filter(q=>q.deletedAerialRoof).length;
const nativeFooter=dense.filter(q=>q.native&&q.native<feature.base+1).length;
assert.ok(localRoof>100&&farRoof>100&&nativeFooter>100);
console.log(JSON.stringify({id,feature,utm:[fmt(p.x+730000),fmt(4395000-p.z)],nativeFloor:dense[60].native,localRoof:dense[60].local,aerialRoof:dense[60].aerial,localRoofHits:localRoof,aerialRoofHits:farRoof,interiorRays:dense.length,nativeFooter,
 claims:{aerialReserve:aAerial,sectorReserve:aLocal,nativeIdsMatch,nativeRingMatch,exactNativeVisual:addedNativeIds.some(id0=>n(id0)===n(id)),nativeIds:ids,nativeRings:ring.length},farRoofTriangles:farBox.geometry.index.count/3,
 wingDistance:(()=>{let m=Infinity;for(const roof of tower){const attr=roof.geometry.attributes.position;
 for(let i=0;i<attr.count;i++){if(attr.getY(i)<feature.base+4.4||attr.getY(i)>feature.base+6.03)continue;
 const k=f.world(attr.getX(i),attr.getZ(i));m=Math.min(m,Math.hypot(k.x-p.x,k.z-p.z));}}return m;})()},null,2));
