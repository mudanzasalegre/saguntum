#!/usr/bin/env node
// Run from the repository root with Node 24 (adjust BASELINE for a strict A/B).
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {setTimeout as delay} from 'node:timers/promises';
import {registerThreeTestLoader} from './three-test-loader.mjs';

registerThreeTestLoader();
const base=process.env.BASELINE==='1';
if(base)registerHooks({load(url,ctx,next){
 const file=url.split('/').at(-1);
 return url.includes('/dist/js/')&&
   ['territory-network.js','territory-heritage.js','territory-street-surfaces.js','landscape-marjal.js'].includes(file)
  ?{source:readFileSync(new URL('../baseline/'+file,import.meta.url)),shortCircuit:true,format:'module'}:next(url,ctx);
}});
const js=name=>import('../dist/js/'+name+'.js');
import {readDocument} from './site-pack/read.mjs';
const read=name=>readDocument(new URL('../dist/assets/'+name+'.json',import.meta.url));
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const sha=s=>createHash('sha256').update(s).digest('hex');
const hash=a=>sha(JSON.stringify(a));
const bin=a=>sha(bytes(a.array||a));
const fmt=v=>v==null?null:+v.toFixed(7);
const domCanvas=()=>({getContext:()=>new Proxy({}, {get:(target,key)=>target[key]??(()=>({addColorStop(){}}))})});
globalThis.OffscreenCanvas=class {getContext(...args){return domCanvas().getContext(...args);}};
globalThis.document={baseURI:new URL('../dist/',import.meta.url).href,createElement:domCanvas};
globalThis.matchMedia=()=>({matches:false});globalThis.devicePixelRatio=1;
const requests=[];let modifiedTile=null;
globalThis.fetch=async input=>{
 const u=new URL(String(input),document.baseURI);assert.equal(u.protocol,'file:');
 requests.push(u.href.split('/dist/').at(-1));
 if(modifiedTile&&u.pathname.endsWith('/network/5_5.json'))return new Response(JSON.stringify(modifiedTile));
 try{return new Response(readFileSync(u));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}
};
const [T,{createHeritage},{createNetwork},{project},{loadElevation,makeSampler},{streetGeometry},
       {loadHeritageCatalog,atlasProject},{createHeritageCollision},{progressiveRoute,compatibilityUrl},{heritageWorker},
       {createLandscapeHeritage,landscapeRoadExclusions},policy]=await Promise.all([
 import('three'),js('territory-heritage'),js('territory-network'),js('territory-coordinates'),js('territory-ground'),
 js('territory-street-surfaces'),js('territory-heritage-catalog'),js('territory-collision-heritage'),js('atlas-render-policy'),js('territory-heritage-loader'),js('landscapes'),js('territory-marjal-estany-boardwalk')]);
T.TextureLoader.prototype.load=function(){return new T.Texture();};
const {ESTANY_TILE,ESTANY_WAY,ESTANY_WOOD_BATCH,ESTANY_BOARDWALK_MARK,ESTANY_RESERVE,isEstanyReserveRoad,isEstanyAuthoredBoardwalk,visibleEstanyBoardwalk}=policy;
const id='marjal-moros',sid='estany';
assert.deepEqual(progressiveRoute('#'+id+'/'+sid),{id,stop:sid,region:null});
assert.equal(new URL(compatibilityUrl('https://atlas.test/?atlas3d=progresivo#'+id+'/'+sid)).hash,'#simulador/'+id+'/'+sid);
const official=read('data/marjal-visit').stops;
const mobile=read('mobile/marjal-moros').stops,shared=read('territory/visit-stops')[id].stops;
assert.deepEqual(mobile,shared);assert.deepEqual(official.map(({gallery,...stop})=>stop),mobile);
assert.equal(official[0].id,sid);
const scene=new T.Scene(),warnings=[],world=read('territory/world'),grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const h=await createHeritage({scene,renderer:null,heightAt,project,mobile:true,onError:e=>warnings.push(String(e))});
const all=read('network/index'),idx={...all,tiles:all.tiles.filter(k=>k.id===ESTANY_TILE)};
assert.equal(idx.tiles.length,1);
const stock=read('network/'+ESTANY_TILE),matches=stock.roads.filter(isEstanyReserveRoad);
assert.equal(matches.length,1);
const proxy=matches[0];
assert.equal(proxy.id,ESTANY_WAY+':0');
assert.deepEqual(proxy.deck,[1.52,1.25]);
assert.deepEqual([proxy.a,proxy.b],['10577688160','10577688161']);
const neighbours=stock.roads.filter(r=>/^(164092475|1134646173):/.test(r.id));
assert.equal(neighbours.length,5);assert(neighbours.every(r=>!isEstanyReserveRoad(r)));
for(const mutated of [
 {...proxy,id:ESTANY_WAY+':1'}, {...proxy,osm:164092475}, {...proxy,offset:.12}, {...proxy,tunnel:true},
 {...proxy,foot:false}, {...proxy,points:[proxy.points[0],[5465.3,5939.6]]},
 {...proxy,deck:[1.53,1.25]}, {...proxy,deck:[1.52,1.26]}, {...proxy,deck:[1.25,1.52]},
 {...proxy,a:'922381491'}, {...proxy,b:'10579107607'}, {...proxy,a:proxy.b,b:proxy.a}])
 assert(!isEstanyReserveRoad(mutated));
const rec=(await loadHeritageCatalog(project)).records[id],walk=rec.survey.boardwalks.find(w=>w.id===ESTANY_WAY);
assert(isEstanyAuthoredBoardwalk(walk));
assert(rec.survey.boardwalks.filter(w=>w!==walk).every(w=>!isEstanyAuthoredBoardwalk(w)));
assert(!isEstanyAuthoredBoardwalk({...walk,coordinates:[walk.coordinates[0],[-.2568636,39.6189617]]}));
const network=createNetwork({scene,index:idx,heightAt,heritage:h,mobile:true});
const flags={streets:true,land:true,cars:false,people:false};
const pos=project(...official[0].coordinate),anchor=proxy.points[0];
const ready=async(test,label,tries=660)=>{
 for(let i=0;i<tries;i++){if(test())return;await delay(12);}
 throw Error(label+': '+JSON.stringify(h.stats.failures));
};
network.update(...anchor,68,2,flags);
await ready(()=>network.stream.live.has(ESTANY_TILE),'network startup');
const tile=network.stream.live.get(ESTANY_TILE),rest=tile.rg.children[0],reserve=tile.estanyReserve;
assert.deepEqual(tile.roads,stock.roads);
const bytesOf=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,bin(a)]));
const cooked=streetGeometry(stock,heightAt,null);
assert.deepEqual(bytesOf(cooked),bytesOf(rest.geometry));
const tris=g=>Array.from(g.index.array);
const triBag=(...gs)=>{
 const flat=gs.flatMap(tris),out=[];for(let i=0;i<flat.length;i+=3)out.push(flat.slice(i,i+3).join(','));
 return out.sort();
};
assert.deepEqual(triBag(...[rest.geometry,reserve?.geometry].filter(Boolean)),triBag(cooked));
let reservedTriangles=0;
if(!base){
 assert(reserve?.isMesh&&reserve.name===ESTANY_RESERVE&&reserve.material===rest.material);
 const g=reserve.geometry,vertexNames=Object.keys(g.attributes);
 for(const name of vertexNames)assert.equal(g.attributes[name],rest.geometry.attributes[name]);
 const pp=streetGeometry({roads:[proxy]},heightAt,null);
 const from=(geo,i)=>{const a=geo.attributes.position;const k=geo.index.getX(i);return [a.getX(k),a.getY(k),a.getZ(k)];};
 assert.deepEqual(tris(g).map((_,i)=>from(g,i)),tris(pp).map((_,i)=>from(pp,i)));
 assert.equal(g.index.count,18);reservedTriangles=g.index.count/3;
 assert(g.boundingSphere.radius>10&&g.boundingSphere.radius<12);
 pp.dispose();
}else assert.equal(reserve,undefined);
const P=[];
const add=(a,b,n)=>{const k=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(let i=0;i<=n;i++)for(const d of [0,.45,-.45,.65,-.65,.90,-.90]){
  const t=i/n;P.push([a[0]+(b[0]-a[0])*t-d*(b[1]-a[1])/k,a[1]+(b[1]-a[1])*t+d*(b[0]-a[0])/k]);}
};
add(...proxy.points,45);for(const r of neighbours)for(let i=1;i<r.points.length;i++)add(r.points[i-1],r.points[i],6);
const networkFoot=()=>P.map(([x,z])=>{
 const feet=network.walkingHeight(x,z),nearest=network.nearestPublic(x,z,(_x,_z)=>true);
 return [fmt(network.bridgeHeight(x,z,true)),feet,network.safeToWalk(x,z,.32,feet),
  nearest??null];
});
const oldFoot=networkFoot(),coldHash=hash(oldFoot);
assert(oldFoot.slice(0,322).some(([bridge,,,nearest])=>bridge!==null&&nearest?.every(Number.isFinite)));
assert(oldFoot.some(([bridge,,,nearest])=>bridge===null&&nearest?.every(Number.isFinite)));
const hitFoot=()=>{
 const collision=createHeritageCollision(h);
 return P.map(([x,z],i)=>{
  const feet=h.walkSurface(x,z)??network.walkingHeight(x,z);
  assert.equal(feet,oldFoot[i][1],'unchanged feet, no new public deck');
  return [h.publicDeckAt(x,z),h.walkSurface(x,z),collision.safeToWalk(x,z,.32,feet)];
 });
};
const ownership=[];
function check(name,author){
 network.animate(0,flags);
 const wood=h.group.getObjectByName(ESTANY_WOOD_BATCH);
 const actual=!!h.hasVisibleEstanyBoardwalk?.();
 if(!base)assert.equal(actual,author,name);
 assert.equal(reserve?.visible,base?undefined:!author,name);
 if(!base)assert.equal([actual,reserve.visible].filter(Boolean).length,1,name+' exclusive ownership');
 assert.equal(hash(networkFoot()),coldHash,name+' all physical indices/queries identical');
 ownership.push([name,actual,reserve?.visible??null]);
 return wood;
}
check('cold tile',false);
h.setVisitStop(id,sid,pos);h.update(pos.x,pos.z,60,id,2,null,true);
check('selected and pending',false);
await ready(()=>h.stats.loaded.includes(id),'native Marjal');
assert.equal(h.stats.visit?.stop,sid);
const wood=check('native mounted',true);
const physical=hitFoot(),nativeBarrier=h.walkBarriers.map(a=>[a.length,bin(a)]);
const meshDigest=o=>[o.name,bytesOf(o.geometry),o.material.color?.getHex(),o.material.roughness,o.material.metalness,o.material.vertexColors,o.material.side];
const nativeWood=meshDigest(wood);
const X=project(...walk.coordinates[0]),Z=project(...walk.coordinates[1]);
const dx=Z.x-X.x,dz=Z.z-X.z,normal=Math.hypot(dx,dz),cx=(X.x+Z.x)/2,cz=(X.z+Z.z)/2,y=heightAt(cx,cz);
const pose=(s,q,ey)=>[cx+dx*s/normal-dz*q/normal,y+ey,cz+dz*s/normal+dx*q/normal].map(fmt);
const inspectionPoses=[
 {label:'ancho y extremos',eye:pose(-5,17,7.5),target:pose(0,0,.7),fov:42},
 {label:'perfil hacia el refugio, sólo diagnóstico',eye:pose(-7,1.8,2.4),target:pose(3,0,.6),fov:44}
];
assert.equal(wood.material.name,base?'':ESTANY_BOARDWALK_MARK);
const natives=[];
h.group.traverse(o=>{if(o.isMesh)natives.push(meshDigest(o));});
assert.deepEqual(warnings,[]);
h.group.visible=false;check('Monuments hidden before the next network update',false);
h.group.visible=true;check('Monuments shown before the next network update',true);
wood.parent.visible=false;check('carpentry group hidden',false);wood.parent.visible=true;
wood.visible=false;check('named batch hidden',false);wood.visible=true;
wood.material.visible=false;check('named material hidden',false);wood.material.visible=true;
wood.geometry.setDrawRange(0,0);check('geometry without a draw',false);
wood.geometry.setDrawRange(0,Infinity);
const marker=wood.material.name;wood.material.name='generic';check('unmarked wood batch',false);wood.material.name=marker;
check('restored certified wood',true);
// Even under the live authored batch, altered physical anchors retain the
// stock mesh drawn as a normal street. Do not just test the predicate alone.
for(const update of [{deck:[1.53,1.25]},{a:'922381491'}]){
 modifiedTile={...stock,roads:stock.roads.map(r=>r.id===proxy.id?{...r,...update}:r)};
 const net=createNetwork({scene,index:idx,heightAt,heritage:h,mobile:true});
 net.update(...anchor,68,2,flags);
 await ready(()=>net.stream.live.has(ESTANY_TILE),'mutated network startup');
 net.animate(0,flags);
 const tile=net.stream.live.get(ESTANY_TILE),actual=tile.rg.children[0],expected=streetGeometry(modifiedTile,heightAt,null);
 assert(!tile.estanyReserve,'no visual claim for altered road');
 assert.deepEqual(tile.roads,modifiedTile.roads);
 assert(actual.visible&&net.streets.visible);
 assert.deepEqual(triBag(actual.geometry),triBag(expected));
 assert.deepEqual(bytesOf(actual.geometry),bytesOf(expected));
 expected.dispose();net.dispose();modifiedTile=null;
}
const frames=read('data/marjal-visit').stops;
for(const stop of frames.filter(s=>['pasarela','saladar'].includes(s.id))){
 h.setVisitStop(id,stop.id,project(...stop.coordinate));check('within Marjal '+stop.id,true);
 assert.equal(h.stats.visit.stop,stop.id);
}
assert.deepEqual(hitFoot(),physical);
h.clear();check('site evicted/actual Monuments-off clear path',false);
assert.deepEqual(h.walkBarriers.map(a=>a.length),[]);
assert.equal(h.stats.loaded.includes(id),false);
network.update(0,0,4900,2,flags);network.animate(0,flags);
assert(!network.stream.live.has(ESTANY_TILE));assert(!reserve||!scene.getObjectById(reserve.id));
network.update(...anchor,68,2,flags);
await ready(()=>network.stream.live.has(ESTANY_TILE),'network fallback reloaded');
assert.equal(network.stream.live.get(ESTANY_TILE).estanyReserve?.visible,base?undefined:true);
network.dispose();h.dispose();cooked.dispose();

const data=read('data/marjal-cartography'),classic=createLandscapeHeritage('marjal',{heightAt:()=>1,project:atlasProject,data,records:{[id]:rec}});
const classicWood=classic.group.getObjectByName(ESTANY_WOOD_BATCH);
assert.equal(classicWood.material.name,base?'':ESTANY_BOARDWALK_MARK);
assert(landscapeRoadExclusions(rec).has(ESTANY_WAY));
const classicDigest=meshDigest(classicWood);
classic.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});

let payload,transfer;
globalThis.self={postMessage(v,t){payload=v;transfer=t;}};
await js('territory-heritage-worker');
await self.onmessage({data:{grids}});await self.onmessage({data:{id}});
assert.equal(payload?.error,undefined);assert.equal(payload.id,id);
const entry=payload.objects.find(o=>o.name===ESTANY_WOOD_BATCH);
assert(entry?.materials.length===1);
const serialized=payload.materials[entry.materials[0]];
assert.equal(serialized.options.name,base?'':ESTANY_BOARDWALK_MARK);
assert(transfer.includes(payload.geometries[entry.geometry].attributes.position.array.buffer));
assert.equal(bin(payload.walkBarriers),nativeBarrier[0][1]);
globalThis.createImageBitmap=async()=>{throw Error('Cooked geometry uses no PNG for this claim');};
globalThis.Worker=class{postMessage(msg){if(msg.id)queueMicrotask(()=>this.onmessage({data:payload}));}terminate(){}};
const reader=heritageWorker(grids),unpacked=await reader.load(id);
const holder=new T.Group();scene.add(holder);holder.add(unpacked.group);
const unpackedWood=unpacked.group.getObjectByName(ESTANY_WOOD_BATCH);
assert.equal(unpackedWood.material.name,marker);
assert.equal(visibleEstanyBoardwalk(holder,unpackedWood),!base);
assert.deepEqual(meshDigest(unpackedWood),nativeWood);
unpackedWood.material.visible=false;assert(!visibleEstanyBoardwalk(holder,unpackedWood));unpackedWood.material.visible=true;
holder.visible=false;assert(!visibleEstanyBoardwalk(holder,unpackedWood));holder.visible=true;
holder.remove(unpacked.group);assert(!visibleEstanyBoardwalk(holder,unpackedWood));
reader.dispose();unpacked.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});
console.log(JSON.stringify({base,reservedTriangles,sourceId:proxy.id,neighbourWays:neighbours.map(r=>r.id),controls:P.length,
 data:hash(tile.roads),fullRoadVertices:bytesOf(rest.geometry),fullRoadIndices:bin(cooked.index),
 ownership,foot:coldHash,heritageFoot:hash(physical),barriers:nativeBarrier,classic:classicDigest,nativeWood,nativeAll:hash(natives),
 draws:[natives.length,payload.objects.length],inspectionPoses,requestedAssets:[...new Set(requests)].sort()},null,2));
