import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deflateSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';

// Exercise the actual Atlas factory and native Simulator model. With --worker,
// repeat the serialized terrain-worker entry point and compare the mesh buffers.
registerThreeTestLoader();
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (input,init)=>{
 if(input?.protocol!=='file:')return nativeFetch(input,init);
 try{return new Response(await readFile(input));}catch(error){if(error.code!=='ENOENT')throw error;return new Response('',{status:404});}
};
const read=async name=>JSON.parse(await readFile(new URL(`../dist/assets/data/${name}.json`,import.meta.url)));
const [{createLandscapeHeritage,registerLandscapes},{createHeightSampler},{loadHeritageCatalog,atlasProject},
 {buildHeritageModel,releaseModel},{project,terrainSampler},{progressiveRoute,compatibilityUrl},THREE]=await Promise.all([
 import('../dist/js/landscapes.js'),import('../dist/js/terrain.js'),import('../dist/js/territory-heritage-catalog.js'),
 import('../dist/js/territory-heritage-models.js'),import('../dist/js/territory-coordinates.js'),import('../dist/js/atlas-render-policy.js'),import('three'),
]);
const id='marjal-moros',woodPrefix='Carpintería y detalles del humedal',walkId='164647482';
const fraresName='Alqueria dels Frares · volumen con patio abierto';
const [entry,dunes,palancia,data,dem]=await Promise.all(['landscape-marjal','landscape-dunes','landscape-palancia','marjal-cartography','marjal-elevation'].map(read));
const rows=[],byId={},order=[];
const records=registerLandscapes([entry,dunes,palancia],rows,byId,order);
assert.deepEqual(order,[id,'dunas-almarda','rio-palancia']);
assert.deepEqual(progressiveRoute('#marjal-moros/pasarela'),{id,stop:'pasarela',region:null});
assert.equal(new URL(compatibilityUrl('https://atlas.test/?atlas3d=progresivo#marjal-moros/pasarela')).hash,'#simulador/marjal-moros/pasarela');
assert.equal(byId[id].category,'Paisajes');
assert.deepEqual(byId[id].explorationOrder,['estany','pasarela','saladar','senillar','panoramica','fotges','era','ceacv']);
assert.deepEqual(byId[id].observationPoints.find(stop=>stop.id==='pasarela').coordinate,[-.2536308,39.6243337]);
assert.match(byId[id].observationPoints.find(stop=>stop.id==='pasarela').note,/listones bajos/);
const readAsset=async path=>JSON.parse(await readFile(new URL('../dist/assets/'+path,import.meta.url)));
const [territorialGuides,territorialCameras,mobileGuide]=await Promise.all([
 readAsset('territory/visit-stops.json'),readAsset('territory/visit-cameras.json'),readAsset('mobile/marjal-moros.json'),
]);
// The live Simulator uses this packaged guide after loading its catalogue.
// Phone map/mesh fallback uses the separate mobile package.
const canonicalStops=byId[id].explorationOrder.map(stopId=>{
 const s=byId[id].observationPoints.find(stop=>stop.id===stopId);
 return {id:s.id,title:s.label,coordinate:s.coordinate,intro:s.note};
});
assert.deepEqual(territorialGuides[id].stops,canonicalStops);
assert.deepEqual(mobileGuide.stops,canonicalStops);
for(const {id:stopId} of canonicalStops){
 const frame=territorialCameras[id][stopId];
 assert.ok(frame?.target.every(Number.isFinite)&&frame.wide.eye.every(Number.isFinite)&&frame.portrait.eye.every(Number.isFinite));
}
assert.deepEqual(mobileGuide.sources,byId[id].sourceDetails);
const record=records[id],walk=record.survey.boardwalks.find(w=>w.id===walkId),baselineRecords=structuredClone(records);
assert.deepEqual(walk.edgeProfile,{kind:'low-timber-curb',throughVertex:8});
assert.deepEqual(record.survey.boardwalks.filter(w=>w.edgeProfile?.kind==='low-timber-curb').map(w=>w.id),[walkId]);
delete baselineRecords[id].survey.boardwalks.find(w=>w.id===walkId).edgeProfile;
const heightAt=createHeightSampler(dem);
const makeAtlas=records=>createLandscapeHeritage('marjal',{heightAt,project:atlasProject,records,data});
const atlasCandidate=makeAtlas(records),baseline=makeAtlas(baselineRecords).sites[id],candidate=atlasCandidate.sites[id];
assert.deepEqual([...atlasCandidate.excludedIds],['164651541','1134646147']);
const findWood=group=>group.getObjectByName(woodPrefix);
const meshTriangles=(group,filter=()=>true)=>[...findWood(group).children].sort((a,b)=>a.name.localeCompare(b.name)).flatMap(mesh=>{
 const p=mesh.geometry.attributes.position.array,tri=[];
 for(let j=0;j<p.length;j+=9){
  const points=[...p.subarray(j,j+9)];
  if(filter(points,mesh.name))tri.push({key:mesh.name.split(' · ').at(-1),points});
 }
 return tri;
});
const hash=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const timberDigest=entries=>{
 const hashObject=createHash('sha256');
 for(const [name,array] of entries.sort(([a],[b])=>a.localeCompare(b)))hashObject.update(name).update(Buffer.from(array.buffer,array.byteOffset,array.byteLength));
 return hashObject.digest('hex');
};
const meshDigest=model=>timberDigest(findWood(model).children.map(m=>[m.name,m.geometry.attributes.position.array]));
const p=walk.coordinates.map(ll=>atlasProject(...ll));
const distLine=(x,z,path)=>Math.min(...path.slice(1).map((b,j)=>{
 const a=path[j],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
}));
const base=path=>Math.max(...path.map(q=>heightAt(q.x,q.z)))+.46;
const b=base(p),span=p.slice(0,9),ys=t=>[t[1],t[4],t[7]],zRange=(t,path,distance)=>[0,3,6].every(i=>distLine(t[i],t[i+2],path)<distance);
const deck=(t,name)=>name.endsWith(' · wood')&&zRange(t,p,1.3)&&Math.max(...ys(t))<=b+1e-5;
const elsewhere=t=>[0,3,6].every(i=>distLine(t[i],t[i+2],span)>1.65);
for(const filter of [deck,elsewhere]){
 const a=meshTriangles(baseline.group,filter),z=meshTriangles(candidate.group,filter);
 assert.ok(a.length>100);
 assert.equal(hash(z),hash(a),'El tablero y la carpintería fuera de la curva no pueden cambiar');
}
assert.deepEqual(candidate.focuses.pasarela.position.toArray(),baseline.focuses.pasarela.position.toArray());
assert.deepEqual(candidate.focuses.pasarela.target.toArray(),baseline.focuses.pasarela.target.toArray());
assert.deepEqual(candidate.stats.plantClumps,baseline.stats.plantClumps);
assert.equal(candidate.stats.boardwalkLengthM,baseline.stats.boardwalkLengthM);
const geometryAudit=(group,baseHeight,path=p)=>{
 const inner=meshTriangles(group,t=>zRange(t,path.slice(1,8),1.25));
 assert.ok(inner.length>100);
 return Math.max(...inner.flatMap(({points:t})=>ys(t).map(y=>y-baseHeight)));
};
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.001,`${actual} != ${expected}`);
const oldMargin=geometryAudit(baseline.group,b),newMargin=geometryAudit(candidate.group,b);
close(oldMargin,1.06);close(newMargin,.12);
assert.ok(candidate.stats.triangles<baseline.stats.triangles);

const frares=candidate.group.getObjectByName(fraresName);
assert.ok(frares?.isGroup);
const shellMeshes=group=>{const output=[];group.traverse(o=>{if(o.isMesh)output.push([o.name,o.geometry.attributes.position.array]);});return output;};
const sw=record.survey.ceacv.swEntry, swWing=record.survey.ceacv.wings.find(w=>w.id==='se');
const swOldRecords=structuredClone(records);delete swOldRecords[id].survey.ceacv.swEntry;
const swOld=makeAtlas(swOldRecords).sites[id].group.getObjectByName(fraresName);
const swNames=['Alqueria dels Frares · se','Alqueria dels Frares · acceso SW'];
const swOwn=name=>[...swNames,'Alqueria dels Frares · testero suroeste'].some(prefix=>name===prefix||name.startsWith(prefix+' · '));
// The documented zócalo and exterior finish belong to swEntry too. They
// must disappear with that fixture, without changing any other shell mesh.
const swAdditional=[
 'Alqueria dels Frares · acabado a pie de puerta SW',
 'Alqueria dels Frares · zócalo de entrada SW · #a37d64',
 'Alqueria dels Frares · zócalo de entrada SW · #b09c81',
];
const swBeforeRows=shellMeshes(swOld).filter(([name])=>!swOwn(name));
const swAfterRows=shellMeshes(frares).filter(([name])=>!swOwn(name));
for(const name of swAdditional){
 assert.equal(swBeforeRows.filter(([part])=>part===name).length,0,name);
 const meshes=swAfterRows.filter(([part])=>part===name);
 assert.equal(meshes.length,1,name);
 assert.ok(meshes[0][1].length>=9,name);
}
assert.equal(timberDigest(swAfterRows.filter(([name])=>!swAdditional.includes(name))),timberDigest(swBeforeRows),
 'Todas las mallas ajenas al frente SW y sus acabados deben permanecer iguales');

console.log('Fixture SW exacta: 3 componentes opcionales presentes, 0 sin swEntry; resto íntegro.');
releaseModel(swOld);
releaseModel(baseline.group);
releaseModel(candidate.group);
const gardenName='Huerto Histórico del CEACV · parcelas superficiales';
const simInventory=await loadHeritageCatalog(project);
assert.equal(simInventory.issues.length,0);
assert.equal(simInventory.places.find(place=>place.id===id).href,'#marjal-moros');
// A tiny constant-height grid isolates the timber geometry from the terrain
// stitching options. The worker and the native simulator sample the same grid.
const grids={base:{width:2,height:2,bounds:[-20000,-20000,25000,25000],unit:.01,data:new Int16Array([150,150,150,150])}};
const simArgs={...simInventory,project,heightAt:terrainSampler(grids),needed:()=>true};
const native=await buildHeritageModel(id,simArgs);
assert.ok(native?.group);
close(geometryAudit(native.group,1.96),.12);
const nativeDigest=meshDigest(native.group);
assert.ok(native.claims[0].ids.has('164651541'));
assert.ok(native.claims[0].ids.has('1134646147'),'Excluye sólo la cubierta cartográfica duplicada');
const nativeFrares=native.group.getObjectByName(fraresName);
assert.ok(nativeFrares?.isGroup);
const nativeFraresMeshes=shellMeshes(nativeFrares);
const nativeFraresDigest=timberDigest(nativeFraresMeshes);
const nativeGarden=native.group.getObjectByName(gardenName),gardenMeshes=nativeGarden.children.map(o=>[o.name,o.geometry.attributes.position.array]);
const nativeGardenDigest=timberDigest(gardenMeshes);
assert.deepEqual(nativeFrares.children.map(o=>o.name.split(' · ').at(-1)).sort(),['acceso SW','cierre bajo del patio','hombro-se','ne','porche del patio','pozo y pilas del patio','se','so','vanos NE']);
const workerOption=process.argv.indexOf('--worker');
if(workerOption!==-1){
 // A mocked DedicatedWorkerGlobalScope exercises the distributed worker
 // handler and its transfer payload, without WebKit, GPU or screen access.
 let result;
 globalThis.self={postMessage(value){result=value;}};
 const candidatePath=process.argv[workerOption+1];
 const workerPath=candidatePath&&!candidatePath.startsWith('--')?pathToFileURL(resolve(candidatePath)):new URL('../dist/js/territory-heritage-worker.js',import.meta.url);
 await import(workerPath.href);
 await self.onmessage({data:{grids}});
 await self.onmessage({data:{id}});
 assert.equal(result?.error,undefined);
 assert.equal(result?.id,id);
 const workerDigest=timberDigest(result.objects.filter(o=>o.name.startsWith(woodPrefix))
  .map(o=>[o.name,result.geometries[o.geometry].attributes.position.array]));
 assert.equal(workerDigest,nativeDigest,'Regenera el bundle: las posiciones nativas de la Marjal y las del worker divergen');
 const parts=result.objects.filter(o=>nativeFraresMeshes.some(([name])=>name===o.name));
 assert.equal(parts.length,nativeFraresMeshes.length);
 assert.equal(timberDigest(parts.map(o=>[o.name,result.geometries[o.geometry].attributes.position.array])),nativeFraresDigest);
 const gardenParts=result.objects.filter(o=>gardenMeshes.some(([name])=>name===o.name));
 assert.equal(gardenParts.length,gardenMeshes.length);
 assert.equal(timberDigest(gardenParts.map(o=>[o.name,result.geometries[o.geometry].attributes.position.array])),nativeGardenDigest);
 console.log('Dieciséis parcelas y caminos comprobados; paridad nativo/worker:',nativeGardenDigest);
 assert.ok(result.claims[0].ids.has('164651541'));
 assert.ok(result.claims[0].ids.has('1134646147'));
 console.log('Patio y exclusión verificados en Atlas y Simulador; SHA-256 de la Alqueria:',nativeFraresDigest);
 console.log('Paridad worker/nativo SHA-256:',workerDigest);
}
console.log(`Atlas y Simulador nativo: curva ${oldMargin.toFixed(2)} → ${newMargin.toFixed(2)} m sobre el tablero; ${baseline.stats.triangles-candidate.stats.triangles} triángulos menos.`);
console.log('Tablero, carpintería fuera de la curva, vegetación, cámara y 8 paradas conservados. Digest Simulador nativo:',nativeDigest);


releaseModel(native.group);
