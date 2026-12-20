import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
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
const {readAtlasDocument:read}=await import('../dist/js/atlas-runtime-json.js');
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
const senillar=record.survey.observatories.find(o=>o.id==='senillar'),towerP=atlasProject(...senillar.coordinate);
const towerTerrain=heightAt(towerP.x,towerP.z),towerBaselineRecords=structuredClone(records);
Object.assign(towerBaselineRecords[id].survey.observatories.find(o=>o.id==='senillar'),{type:'platform',bearing:-30});
const towerBaseline=makeAtlas(towerBaselineRecords).sites[id],towerYaw=senillar.bearing*Math.PI/180;
assert.equal(senillar.type,'senillar-tower');
assert.deepEqual(candidate.focuses.senillar.point.toArray(),towerBaseline.focuses.senillar.point.toArray());
assert.deepEqual(candidate.focuses.senillar.offset,towerBaseline.focuses.senillar.offset);
const awayFromTower=t=>[0,3,6].every(i=>Math.hypot(t[i]-towerP.x,t[i+2]-towerP.z)>6);
assert.equal(hash(meshTriangles(candidate.group,awayFromTower)),hash(meshTriangles(towerBaseline.group,awayFromTower)));
const nearTowerRoof=(t,name)=>name.endsWith(' · woodRoof')&&!awayFromTower(t);
const roof=meshTriangles(candidate.group,nearTowerRoof);
assert.equal(roof.length,20);
assert.equal(meshTriangles(towerBaseline.group,nearTowerRoof).length,0);
const range=values=>Math.max(...values)-Math.min(...values);
const roofAxis=[[],[]];
for(const {points} of roof)for(let i=0;i<9;i+=3){
 const dx=points[i]-towerP.x,dz=points[i+2]-towerP.z;
 roofAxis[0].push(dx*Math.cos(towerYaw)-dz*Math.sin(towerYaw));
 roofAxis[1].push(dx*Math.sin(towerYaw)+dz*Math.cos(towerYaw));
}
close(range(roofAxis[0]),3.96);close(range(roofAxis[1]),3.38);
close(Math.max(...roof.flatMap(({points:t})=>ys(t)))-towerTerrain,4.71);
const stairHeights=[];
for(let i=0;i<10;i++){
 const dx=1.65+(i+.5)*3.1/10,dz=.26;
 const start=new THREE.Vector3(towerP.x+dx*Math.cos(towerYaw)+dz*Math.sin(towerYaw),towerTerrain+2.13,towerP.z-dx*Math.sin(towerYaw)+dz*Math.cos(towerYaw));
 const hit=new THREE.Raycaster(start,new THREE.Vector3(0,-1,0)).intersectObjects(findWood(candidate.group).children).at(0);
 assert.ok(hit,`Peldaño lateral ${i+1} sin encuentro`);
 stairHeights.push(hit.point.y);
}
assert.ok(stairHeights.every((y,i)=>i===0||y<stairHeights[i-1]-.12));
const fotges=record.survey.observatories.find(o=>o.id==='fotges'),hideP=atlasProject(...fotges.coordinate),hideYaw=fotges.bearing*Math.PI/180;
const hideTerrain=heightAt(hideP.x,hideP.z),hideBaselineRecords=structuredClone(records);
Object.assign(hideBaselineRecords[id].survey.observatories.find(o=>o.id==='fotges'),{type:'platform',bearing:35});
const hideBaseline=makeAtlas(hideBaselineRecords).sites[id];
assert.equal(fotges.type,'fotges-hide');
assert.deepEqual(candidate.focuses.fotges.point.toArray(),hideBaseline.focuses.fotges.point.toArray());
assert.deepEqual(candidate.focuses.fotges.offset,hideBaseline.focuses.fotges.offset);
const awayFromHide=t=>[0,3,6].every(i=>Math.hypot(t[i]-hideP.x,t[i+2]-hideP.z)>6);
assert.equal(hash(meshTriangles(candidate.group,awayFromHide)),hash(meshTriangles(hideBaseline.group,awayFromHide)));
const nearHideRoof=(t,name)=>name.endsWith(' · woodRoof')&&!awayFromHide(t);
const hideRoof=meshTriangles(candidate.group,nearHideRoof);
assert.equal(hideRoof.length,12);
assert.equal(meshTriangles(hideBaseline.group,nearHideRoof).length,0);
const hideAxes=[[],[]];
for(const {points} of hideRoof)for(let i=0;i<9;i+=3){
 const dx=points[i]-hideP.x,dz=points[i+2]-hideP.z;
 hideAxes[0].push(dx*Math.cos(hideYaw)-dz*Math.sin(hideYaw));
 hideAxes[1].push(dx*Math.sin(hideYaw)+dz*Math.cos(hideYaw));
}
close(range(hideAxes[0]),6.30);close(range(hideAxes[1]),3);
const entranceProbe=x=>{
 const front=3.45,start=new THREE.Vector3(hideP.x+x*Math.cos(hideYaw)+front*Math.sin(hideYaw),hideTerrain+.76,hideP.z-x*Math.sin(hideYaw)+front*Math.cos(hideYaw));
 const ray=new THREE.Raycaster(start,new THREE.Vector3(-Math.sin(hideYaw),0,-Math.cos(hideYaw)));
 return ray.intersectObjects(findWood(candidate.group).children).at(0)?.distance;
};
assert.ok(entranceProbe(1.95)>4.6,'La entrada debe quedar hueca en el extremo NE');
assert.ok(entranceProbe(-1.85)<2.25,'Los dos paños contiguos deben conservar el cerramiento');
const era=record.survey.observatories.find(o=>o.id==='era'),eraAnchor=atlasProject(...era.coordinate),eraP={x:eraAnchor.x+1.45,z:eraAnchor.z+.67},eraYaw=era.bearing*Math.PI/180;
const eraTerrain=heightAt(eraP.x,eraP.z),eraBaselineRecords=structuredClone(records);
Object.assign(eraBaselineRecords[id].survey.observatories.find(o=>o.id==='era'),{type:'hide',bearing:95});
const eraBaseline=makeAtlas(eraBaselineRecords).sites[id];
assert.equal(era.type,'era-shelter');
assert.deepEqual(candidate.focuses.era.point.toArray(),eraBaseline.focuses.era.point.toArray());
assert.deepEqual(candidate.focuses.era.offset,eraBaseline.focuses.era.offset);
const awayFromEra=t=>[0,3,6].every(i=>Math.hypot(t[i]-eraP.x,t[i+2]-eraP.z)>6);
assert.equal(hash(meshTriangles(candidate.group,awayFromEra)),hash(meshTriangles(eraBaseline.group,awayFromEra)));
const nearEraRoof=(t,name)=>name.endsWith(' · woodRoof')&&!awayFromEra(t);
const eraRoof=meshTriangles(candidate.group,nearEraRoof);
assert.equal(eraRoof.length,12);
assert.equal(meshTriangles(eraBaseline.group,nearEraRoof).length,0);
const eraAxes=[[],[]];
for(const {points} of eraRoof)for(let i=0;i<9;i+=3){
 const dx=points[i]-eraP.x,dz=points[i+2]-eraP.z;
 eraAxes[0].push(dx*Math.cos(eraYaw)-dz*Math.sin(eraYaw));
 eraAxes[1].push(dx*Math.sin(eraYaw)+dz*Math.cos(eraYaw));
}
close(range(eraAxes[0]),4.3);close(range(eraAxes[1]),2.2);
const eraStairs=[];
for(let i=0;i<7;i++){
 const dx=.86,dz=-.98-1.80*(i+.5)/7;
 const start=new THREE.Vector3(eraP.x+dx*Math.cos(eraYaw)+dz*Math.sin(eraYaw),eraTerrain+1.35,eraP.z-dx*Math.sin(eraYaw)+dz*Math.cos(eraYaw));
 const hit=new THREE.Raycaster(start,new THREE.Vector3(0,-1,0)).intersectObjects(findWood(candidate.group).children).at(0);
 assert.ok(hit,`Peldaño frontal ${i+1} sin encuentro`);
 eraStairs.push(hit.point.y);
}
assert.ok(eraStairs.every((y,i)=>i===0||y<eraStairs[i-1]-.10));
const frares=candidate.group.getObjectByName(fraresName);
assert.ok(frares?.isGroup);
const patio=record.survey.ceacv.courtyard.slice(0,-1).map(ll=>atlasProject(...ll));
const center=patio.reduce((s,p)=>({x:s.x+p.x/patio.length,z:s.z+p.z/patio.length}),{x:0,z:0});
const roofSample=atlasProject(-.26630395,39.632585126);
const patioGround=heightAt(...Object.values(atlasProject(...record.survey.ceacv.coordinate)));
// Ignore documented low objects in the patio: the test verifies the sky
// above the visitor, not that every surface of the courtyard is empty.
const castsDown=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,25,z),new THREE.Vector3(0,-1,0),0,25-patioGround-2).intersectObject(frares).length;
for(const p of [center,...patio.map(p=>({x:(p.x+center.x)/2,z:(p.z+center.z)/2}))])assert.equal(castsDown(p.x,p.z),0,'Patio al cielo por encima del equipamiento bajo');
assert.ok(castsDown(roofSample.x,roofSample.z)>0,'La crujía contigua debe seguir cubierta');
const porch=frares.getObjectByName('Alqueria dels Frares · porche del patio');
assert.ok(porch?.isGroup);
// Midpoints just in front of both photographed walls must hit the low tile
// plane, not a blocking wall or the high roof. The rest of the patio stays open.
for(let i=0;i<2;i++){
 const edge={x:(patio[i].x+patio[i+1].x)/2,z:(patio[i].z+patio[i+1].z)/2};
 const d=Math.hypot(center.x-edge.x,center.z-edge.z);
 const x=edge.x+.82*(center.x-edge.x)/d,z=edge.z+.82*(center.z-edge.z)/d;
 const hit=new THREE.Raycaster(new THREE.Vector3(x,25,z),new THREE.Vector3(0,-1,0)).intersectObject(frares).at(0);
 const eave=hit?.point.y-patioGround;
 assert.ok(eave>2.55&&eave<3.26&&hit.object.name.endsWith('porchTile'),'Los dos faldones bajos deben ser visibles desde el patio');
}
const porchBaselineRecords=structuredClone(records);delete porchBaselineRecords[id].survey.ceacv.innerPorch;
const porchBaseline=makeAtlas(porchBaselineRecords).sites[id];
const shellMeshes=group=>{const output=[];group.traverse(o=>{if(o.isMesh)output.push([o.name,o.geometry.attributes.position.array]);});return output;};
assert.equal(timberDigest(shellMeshes(porchBaseline.group.getObjectByName(fraresName))),timberDigest(shellMeshes(frares).filter(([name])=>!name.startsWith("Alqueria dels Frares · porche del patio · "))));

// The SW entrance is the gable right of the patio, not the long SE
// elevation with the unregistered bell. Its roof and other subgroups stay put.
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
const onlyRoof=group=>{
 const g=group.getObjectByName(swNames[0]).geometry;
 return g.attributes.position.array.slice(0,3*g.groups.find(row=>row.materialIndex===0).count);
};
assert.deepEqual(onlyRoof(frares),onlyRoof(swOld),'Se conservan los faldones, altura y cumbrera');
const [ga,gc]=swWing.outline.slice(2,4).map(ll=>atlasProject(...ll));
const swLength=Math.hypot(gc.x-ga.x,gc.z-ga.z),swUX=(gc.x-ga.x)/swLength,swUZ=(gc.z-ga.z)/swLength;
const swNX=swUZ,swNZ=-swUX;
const swPos=(u,y,n=0)=>new THREE.Vector3(ga.x+u*swUX+n*swNX,y,ga.z+u*swUZ+n*swNZ);
const swAnchor=swPos(sw.along,0);
const swGrade=heightAt(swAnchor.x,swAnchor.z);
const swTopPoint=swPos(sw.along,26,-.006);
const swRoofY=new THREE.Raycaster(swTopPoint,new THREE.Vector3(0,-1,0)).intersectObject(swOld).at(0)?.point.y;
const swSpan=swRoofY-swGrade-.10;
assert.ok(swSpan>7&&swSpan<10,'Se toma la altura de alzado relativo, sin guardar una nueva cota');
const entryFace=frares.getObjectByName(swNames[1]);
const towardWall=new THREE.Vector3(-swNX,0,-swNZ);
const swShot=(u,y,group,n=3)=>new THREE.Raycaster(swPos(u,y,n),towardWall).intersectObject(group).at(0);
for(const [i,o] of sw.openings.entries()){
 const centerY=swGrade+swSpan*(o.high+o.low)*.5,y=centerY+(i===1?.13:0);
 const [left,right]=[sw.along-o.width*.31,sw.along+o.width*.31];
 for(const x of [left,right]){
  close(swShot(x,y,swOld).distance,3);
  assert.ok(swShot(x,y,frares).distance>3.055,JSON.stringify({tipo:o.kind,x,hit:swShot(x,y,frares)?.object.name,dist:swShot(x,y,frares)?.distance}));
 }
 if(i===1)assert.ok(swShot(sw.along,centerY,frares).object.name.endsWith('fastener'),'La reja sobresale de la ventana inferior, no es una puerta');
}
// La solera añadida a pie de puerta sí ocupa el suelo fuera del hueco.
// Acotar el rayo al alzado sobre la puerta conserva la prueba del tejaroz.
const eaveRay=off=>new THREE.Raycaster(swPos(sw.along+off,20,.25),new THREE.Vector3(0,-1,0),0,
 20-swGrade-swSpan*sw.openings[0].high).intersectObject(entryFace).at(0);
for(const x of[-.41,0,.41])assert.ok(eaveRay(x)?.object.name.endsWith('marTile'),'Se distingue el tejaroz de teja frente al muro');
assert.equal(eaveRay(1.34)?.object.name,undefined,'No se extiende el tejaroz por todo el frente');
assert.ok(swShot(sw.dial.along+.24,swGrade+swSpan*sw.dial.level,entryFace).object.name.endsWith('#dccdb8'));
close(swShot(swLength-1.10,swGrade+swSpan*.5,frares).distance,3);
console.log('Acceso SW: tres vanos con relieve, reja, tejaroz y reloj. Cubierta y patio idénticos.');
const roofTop=(px,py)=>{
 const p=atlasProject(-.26696+.00106*px/719,39.633-.00094*py/827);
 return new THREE.Raycaster(new THREE.Vector3(p.x,25,p.z),new THREE.Vector3(0,-1,0)).intersectObject(frares).at(0)?.point.y;
};
const roofGround=heightAt(...Object.values(atlasProject(...record.survey.ceacv.coordinate)));
const pitched=frares.getObjectByName('Alqueria dels Frares · se');
const roofVertices=pitched.geometry.groups[0].count,roofPositions=pitched.geometry.attributes.position,roofNormals=pitched.geometry.attributes.normal;
const heights=[],normalDirections=new Set();
for(let i=0;i<roofVertices;i++){
 heights.push(roofPositions.getY(i));
 assert.ok(roofNormals.getY(i)>.85);
 normalDirections.add([roofNormals.getX(i).toFixed(3),roofNormals.getZ(i).toFixed(3)].join('/'));
}
close(Math.max(...heights)-roofGround,10);
close(Math.min(...heights)-roofGround,8.4);
assert.equal(normalDirections.size,2,'La cubierta alta debe tener dos faldones, no una losa plana');
const sampleSE=roofTop(443,505)-roofGround;
assert.ok(sampleSE>8.38&&sampleSE<10.01);

// The low western wing pitches toward the gallery. These samples are at
// 24.0, 29.6 and 32.0 metres across the site, in the same transect of
// the 1 m normalized ICV surface. Retain the distinct lower rear wing.
close(roofTop(276,388)-roofGround,4.29554);
const westInner=roofTop(300.469,426.417)-roofGround,westOuter=roofTop(255.195,382.206)-roofGround;
assert.ok(westInner>3.5&&westInner<3.64&&westOuter>4.55&&westOuter<4.67);
assert.ok(westOuter-westInner>.965);
close(roofTop(410.529,301.7)-roofGround,4);
assert.ok(roofTop(488.827,414.096)-roofGround>9.44,'El hastial alto llega a la crujía posterior');
close(roofTop(398,343)-roofGround,5.5);
// Approach the four photographed NE openings from the open patio. Within
// an aperture the physical hit is the recessed glazing; beside it the hit
// must still be the face of the solid wall, not a dark plane pasted on top.
const neStart=patio[0],neEnd=patio[1],neDx=neEnd.x-neStart.x,neDz=neEnd.z-neStart.z,neLen=Math.hypot(neDx,neDz);
const neDirection=Math.sign(-neDz*(patio[2].x-neStart.x)+neDx*(patio[2].z-neStart.z));
const neNx=-neDz/neLen*neDirection,neNz=neDx/neLen*neDirection;
assert.equal(record.survey.ceacv.neFront.length,4);
const hitFront=(t,y)=>{
 const o=new THREE.Vector3(neStart.x+neDx*t+neNx,roofGround+y,neStart.z+neDz*t+neNz);
 return new THREE.Raycaster(o,new THREE.Vector3(-neNx,0,-neNz)).intersectObject(frares).at(0);
};
for(const w of record.survey.ceacv.neFront){
 const hit=hitFront(w.along+w.fraction*.12,(w.low+w.high)/2);
 assert.ok(hit?.object.name.endsWith('fastener'),'El rayo de cada vano debe alcanzar el fondo rehundido');
 close(hit.distance,1.105);
}
const solidFront=hitFront(.43,4.0);
assert.equal(solidFront.object.name,'Alqueria dels Frares · frente interior NE');
close(solidFront.distance,1);
const patioWater=frares.getObjectByName('Alqueria dels Frares · pozo y pilas del patio');
assert.ok(patioWater?.isGroup);
patioWater.updateMatrixWorld(true);
const waterParts=patioWater.children.map(o=>o.name.split(' · ').at(-1)).sort();
assert.deepEqual(waterParts,['#6f8890','fastener','stone','woodDark']);
const pieceBounds=new THREE.Box3().setFromObject(patioWater);
assert.ok(pieceBounds.max.y-patioGround<1.9);
assert.ok(pieceBounds.min.y-patioGround>-.25,'No se modela la profundidad del pozo ni un acceso subterráneo');
assert.ok(pieceBounds.max.x-pieceBounds.min.x<3.6&&pieceBounds.max.z-pieceBounds.min.z<3.6);
const panorama=record.survey.panorama,panP=atlasProject(...panorama.coordinate),panY=heightAt(panP.x,panP.z);
const panBaselineRecords=structuredClone(records);delete panBaselineRecords[id].survey.panorama.fence;
const panBaseline=makeAtlas(panBaselineRecords).sites[id];
assert.deepEqual(candidate.focuses.panoramica.point.toArray(),panBaseline.focuses.panoramica.point.toArray());
assert.deepEqual(candidate.focuses.panoramica.offset,panBaseline.focuses.panoramica.offset);
assert.deepEqual(candidate.stats.plantClumps,panBaseline.stats.plantClumps);
const nearPan=(t,n)=>[0,3,6].some(i=>Math.hypot(t[i]-panP.x,t[i+2]-panP.z)<27);
const nearby=(g,key)=>meshTriangles(g,t=>nearPan(t)).filter(t=>t.key===key);
assert.ok(nearby(panBaseline.group,'stone').length>0);
assert.equal(nearby(candidate.group,'stone').length,0);
assert.equal(nearby(candidate.group,'panelGold').length,2);
assert.equal(nearby(candidate.group,'panelMap').length,2);
for(const key of ['panelMap','panelGold']){
 const center=atlasProject(...panorama.panelCoordinate);
 assert.ok(nearby(candidate.group,key).every(t=>[0,3,6].every(i=>Math.hypot(t.points[i]-center.x,t.points[i+2]-center.z)<1)));
}
assert.equal(hash(meshTriangles(candidate.group,(...args)=>!nearPan(...args))),hash(meshTriangles(panBaseline.group,(...args)=>!nearPan(...args))));
const fenceLine=panorama.fence.map(c=>atlasProject(...c));
const projectedFence=fenceLine.slice(1).map((b,i)=>Math.hypot(b.x-fenceLine[i].x,b.z-fenceLine[i].z));
assert.ok(projectedFence.reduce((a,b)=>a+b)<17);
for(let i=1;i<fenceLine.length;i++){
 const a=fenceLine[i-1],c=fenceLine[i],x=(a.x+c.x)/2,z=(a.z+c.z)/2,y=(heightAt(a.x,a.z)+heightAt(c.x,c.z))/2;
 const ray=new THREE.Raycaster(new THREE.Vector3(x,y+1.6,z),new THREE.Vector3(0,-1,0));
 const rails=ray.intersectObjects(findWood(candidate.group).children).filter(h=>h.object.name===woodPrefix+' · wood').map(h=>h.point.y-y);
 assert.ok(rails.some(h=>h>.85&&h<1)&&rails.some(h=>h>.40&&h<.51));
}
const estany=record.survey.observatories.find(o=>o.id==='estany'),estWalk=record.survey.boardwalks.find(w=>w.id==='1134646169');
assert.equal(estany.type,'estany-tower');
assert.deepEqual(record.survey.boardwalks.filter(w=>w.sideLandingM).map(w=>w.id),['1134646169']);
const estBaselineRecords=structuredClone(records);estBaselineRecords[id].survey.observatories.find(o=>o.id==='estany').type='tower';
delete estBaselineRecords[id].survey.boardwalks.find(o=>o.id==='1134646169').sideLandingM;
const estBaseline=makeAtlas(estBaselineRecords).sites[id],estPath=estWalk.coordinates.map(ll=>atlasProject(...ll)),estP=estPath.at(-1),estBase=base(estPath);
const estYaw=Math.atan2(estP.x-estPath[0].x,estP.z-estPath[0].z),cosEst=Math.cos(estYaw),sinEst=Math.sin(estYaw);
const inEst=(x,z)=>new THREE.Vector3(estP.x+x*cosEst+z*sinEst,estBase+4,estP.z-x*sinEst+z*cosEst);
const estRay=(x,z)=>new THREE.Raycaster(inEst(x,z),new THREE.Vector3(0,-1,0)).intersectObjects(findWood(candidate.group).children);
const estAway=t=>[0,3,6].every(i=>Math.hypot(t[i]-estP.x,t[i+2]-estP.z)>23);
assert.equal(hash(meshTriangles(candidate.group,estAway)),hash(meshTriangles(estBaseline.group,estAway)));
assert.deepEqual(candidate.focuses.estany.point.toArray(),estBaseline.focuses.estany.point.toArray());
assert.deepEqual(candidate.focuses.estany.offset,estBaseline.focuses.estany.offset);
assert.deepEqual(candidate.stats.plantClumps,estBaseline.stats.plantClumps);
assert.equal(candidate.stats.boardwalkLengthM,estBaseline.stats.boardwalkLengthM);
// Both sides of the carpentry joint retain the same tread plane and the
// documented SE opening is clear. One metre before it the original railing stays.
for(const x of [.85,.91,1.10,1.65,2.07])close(estRay(x,-3.40)[0].point.y,estBase);
for(const z of [-17,-11,-5.7,-4.2]){
 assert.ok(estRay(.9,z)[0].point.y-estBase>.95);
 const oldRay=new THREE.Raycaster(inEst(.9,z),new THREE.Vector3(0,-1,0)).intersectObjects(findWood(estBaseline.group).children);
 close(estRay(.9,z)[0].point.y,oldRay[0].point.y);
}
for(const z of [-17.2,-11,-6.5])close(estRay(0,z)[0].point.y,estBase);
close(estRay(2.07,-.50)[0].point.y,estBase+1.78);
for(let i=0;i<9;i++)close(estRay(2.07,-3.07+(i+.5)*(1.77/9))[0].point.y,estBase+(i+1)*(1.78/9));
assert.ok(estRay(-1.3,-.6).some(h=>h.object.name.endsWith('panelGold')));
const golaWalk=record.survey.boardwalks.find(w=>w.id==='156435561'),golaPath=golaWalk.coordinates.map(ll=>atlasProject(...ll));
assert.deepEqual(golaWalk.edgeProfile,{kind:'gola-mineral-crossing'});
const golaBaselineRecords=structuredClone(records);const golaOld=golaBaselineRecords[id].survey.boardwalks.find(w=>w.id===golaWalk.id);delete golaOld.edgeProfile;golaOld.width=1.8;
const golaBaseline=makeAtlas(golaBaselineRecords).sites[id],golaPoint=golaPath[0],golaEnd=golaPath[1];
const gx=golaEnd.x-golaPoint.x,gz=golaEnd.z-golaPoint.z,golaLength=Math.hypot(gx,gz),golaY=heightAt(golaPoint.x,golaPoint.z);
const min=[0,3,6];
const awayGola=t=>min.every(i=>distLine(t[i],t[i+2],golaPath)>3.2);
assert.equal(hash(meshTriangles(candidate.group,awayGola)),hash(meshTriangles(golaBaseline.group,awayGola)));
const onGola=(u,t)=>new THREE.Vector3(golaPoint.x+t*gx+u*gz/golaLength,5,golaPoint.z+t*gz-u*gx/golaLength);
const probeGola=(group,u,t)=>new THREE.Raycaster(onGola(u,t),new THREE.Vector3(0,-1,0)).intersectObjects(findWood(group).children);
const diffGola=(x,t)=>{const ray=onGola(x,t);return probeGola(candidate.group,x,t)[0].point.y-heightAt(ray.x,ray.z);};
for(const t of [.006,.994])assert.ok(diffGola(-.6,t)<.05,'El firme debe llegar casi a ras a las dos cabezas');
for(const t of [.1,.38,.55,.72,.90]){
 assert.ok(probeGola(candidate.group,-1.7,t)[0].object.name.endsWith('golaConcrete'));
 assert.ok(diffGola(-1.7,t)<.60,'No hay barandilla simétrica de madera');
 assert.ok(probeGola(candidate.group,1.7425,t).some(h=>h.object.name.endsWith('golaSteel')),'El cierre queda en el lado de la instalación');
}
assert.ok(probeGola(candidate.group,.85,.40)[0].object.name.endsWith('golaPatch'));
assert.equal(candidate.stats.boardwalkLengthM,golaBaseline.stats.boardwalkLengthM);
assert.deepEqual(candidate.stats.plantClumps,golaBaseline.stats.plantClumps);
const mar=record.survey.observatories.find(o=>o.id==='mar'),marP=atlasProject(...mar.roofCoordinate),marYaw=mar.bearing*Math.PI/180;
const marGround=heightAt(marP.x,marP.z),marFloor=marGround+.07,cosMar=Math.cos(marYaw),sinMar=Math.sin(marYaw);
const marOldRecords=structuredClone(records);Object.assign(marOldRecords[id].survey.observatories.find(o=>o.id==='mar'),{type:'platform',bearing:85});
const marOld=makeAtlas(marOldRecords).sites[id];
assert.equal(mar.type,'mar-hide');
assert.equal(byId[id].observationPoints.some(o=>o.id==='mar'),false,'No se crea una novena parada para la caseta');
const awayMar=t=>[0,3,6].every(i=>Math.hypot(t[i]-marP.x,t[i+2]-marP.z)>5.5);
assert.equal(hash(meshTriangles(candidate.group,awayMar)),hash(meshTriangles(marOld.group,awayMar)));
assert.deepEqual(candidate.stats.plantClumps,marOld.stats.plantClumps);
const nearMarRoof=meshTriangles(candidate.group,(t,name)=>name.endsWith('marTile')&&!awayMar(t));
assert.equal(nearMarRoof.length,232);
const mx=(x,y,z)=>new THREE.Vector3(marP.x+x*cosMar+z*sinMar,marFloor+y,marP.z-x*sinMar+z*cosMar);
const mr=(x,y,z,direction)=>new THREE.Raycaster(mx(x,y,z),direction).intersectObjects(findWood(candidate.group).children);
const lookIn=new THREE.Vector3(-sinMar,0,-cosMar),lookOut=lookIn.clone().negate();
const roofXs=[],roofZs=[];
for(const {points:t} of nearMarRoof)for(const i of [0,3,6]){
 const dx=t[i]-marP.x,dz=t[i+2]-marP.z;roofXs.push(dx*cosMar-dz*sinMar);roofZs.push(dx*sinMar+dz*cosMar);
}
close(range(roofXs),4.98);close(range(roofZs),3.34);
assert.ok(mr(-.91,.96,2.4,lookIn)[0].distance<1.10,'Frente de tablas, a la izquierda');
assert.ok(mr(1.05,.96,2.4,lookIn)[0].distance>3.1,'Entrada sin puerta añadida, a la derecha');
for(const x of[-.95,1.05])assert.ok(!mr(x,1.42,-2.4,lookOut).some(h=>h.distance<1.13),'Los huecos de observación permanecen abiertos');
assert.ok(mr(0,1.42,-2.4,lookOut)[0].distance<1.1,'El poste central separa las dos vistas');
assert.ok(mr(1.05,.90,0,lookIn)[0].object.name.endsWith('panelMap'),'Se conserva el tablero bajo la ranura');
for(const dir of[-1,1]){
 const turn=new THREE.Vector3(-cosMar*dir,0,sinMar*dir);
 assert.ok(!mr(3*dir,1.42,-.50,turn).some(h=>h.distance<1.04),'Las dos ranuras laterales no tienen un tabique fantasma');
 assert.ok(mr(3*dir,.90,-.50,turn)[0].distance<.96,'Se mantiene el peto de las ranuras laterales');
}
const mont=record.survey.observatories.find(o=>o.id==='montcada');
assert.equal(mont.type,'montcada-tower');
assert.equal(byId[id].observationPoints.some(o=>o.id==='montcada'),false,'El contexto de Montcada no añade una parada');
assert.deepEqual(mont.coordinate,[-.2652026,39.6177112],'Identificador y anclaje OSM sin cambios');
const montP=atlasProject(...mont.deckCoordinate),montYaw=mont.bearing*Math.PI/180,montGround=heightAt(montP.x,montP.z);
const montOldRecords=structuredClone(records);Object.assign(montOldRecords[id].survey.observatories.find(o=>o.id==='montcada'),{type:'screen',bearing:55});
const montOld=makeAtlas(montOldRecords).sites[id];
const awayMont=t=>[0,3,6].every(i=>Math.hypot(t[i]-montP.x,t[i+2]-montP.z)>7);
assert.equal(hash(meshTriangles(candidate.group,awayMont)),hash(meshTriangles(montOld.group,awayMont)));
assert.deepEqual(candidate.stats.plantClumps,montOld.stats.plantClumps);
for(const key of byId[id].explorationOrder)assert.deepEqual(candidate.focuses[key],montOld.focuses[key],'Ninguna cámara de visita cambia');
const montC=Math.cos(montYaw),montS=Math.sin(montYaw);
const mo=(x,y,z)=>new THREE.Vector3(montP.x+x*montC+z*montS,montGround+y,montP.z-x*montS+z*montC);
const moDown=(x,z)=>new THREE.Raycaster(mo(x,5,z),new THREE.Vector3(0,-1,0)).intersectObjects(findWood(candidate.group).children)[0];
for(const x of[-.54,0,.54])for(const z of[-.45,.05,.54]){
 const y=moDown(x,z)?.point.y;
 close(y-montGround,2.46); // Should hit the deck, never a ceiling.
}
for(const x of[-.99,.99])for(const z of[-.81,.81])close(moDown(x,z)?.point.y-montGround,3.58);
let previous=montGround+2.46;
for(let i=0;i<10;i++){
 const y=moDown(0,.81+(i+.5)*(3.63-.81)/10)?.point.y;
 assert.ok(y<previous-.12,'La zanca, no una pantalla, une plataforma y rellano');
 previous=y;
}
const landingY=moDown(0,4.095)?.point.y;
assert.ok(landingY<previous-.12&&landingY-montGround<.90,'Se detecta un rellano inferior separado del suelo y la plataforma');
assert.equal(moDown(0,5.7),undefined,'No se añade paso hacia la acequia');
assert.equal(meshTriangles(candidate.group,(t,name)=>name.endsWith('Roof')&&!awayMont(t)).length,0);
console.log('Montcada: cuatro apoyos, plataforma al aire libre, diez peldaños y rellano; las ocho cámaras y el contexto no cambian.');
const gardenName='Huerto Histórico del CEACV · parcelas superficiales';
const garden=candidate.group.getObjectByName(gardenName),gardenGuide=record.survey.ceacv.historicGarden;
assert.equal(garden.children.length,4);
assert.ok(gardenGuide.bands.every(p=>/^[evs]{3}$/.test(p)));
const gardenRoad=data.roads.find(o=>o.id==='223352296');
assert.deepEqual(gardenGuide.corners,[8,4,0,12].map(i=>gardenRoad.coordinates[i]));
const gardenCorners=gardenGuide.corners.map(c=>atlasProject(...c));
const gardenAt=(u,v)=>{const a=(1-u)*(1-v),b=u*(1-v),c=u*v,d=(1-u)*v,p=gardenCorners;return{x:a*p[0].x+b*p[1].x+c*p[2].x+d*p[3].x,z:a*p[0].z+b*p[1].z+c*p[2].z+d*p[3].z};};
const gardenProbe=(u,v)=>{const p=gardenAt(u,v);return new THREE.Raycaster(new THREE.Vector3(p.x,heightAt(p.x,p.z)+1,p.z),new THREE.Vector3(0,-1,0)).intersectObjects(garden.children);};
for(let v=0;v<4;v++)for(let u=0;u<4;u++){
 const sample=gardenProbe((u+.5)/4,(v+.5)/4);
 assert.ok(sample.length>=1,'Cada uno de los dieciséis cuadros dispone de superficie');
 const {point:p}=sample[0];assert.ok(p.y-heightAt(p.x,p.z)<.15);
}
for(const v of [.25,.5,.75])for(const u of [.16,.32,.5,.63,.81]){
 assert.equal(gardenProbe(u,v).length,0,'Los caminos transversales y la rotonda se mantienen libres');
 assert.equal(gardenProbe(v,u).length,0,'Los caminos longitudinales se mantienen libres');
}
const centralRing=data.roads.find(o=>o.id===gardenGuide.centralRoundabout).coordinates.map(c=>atlasProject(...c));
const ringCenter=centralRing.reduce((acc,p)=>({x:acc.x+p.x/centralRing.length,z:acc.z+p.z/centralRing.length}),{x:0,z:0});
for(let degree=0;degree<360;degree+=22.5){
 const a=degree*Math.PI/180,x=ringCenter.x+3.9*Math.cos(a),z=ringCenter.z+3.9*Math.sin(a),ray=new THREE.Raycaster(new THREE.Vector3(x,heightAt(x,z)+1,z),new THREE.Vector3(0,-1,0));
 assert.equal(ray.intersectObjects(garden.children).length,0,'No se invaden los bordes de la rotonda redonda');
}
const gardenBaselineRecords=structuredClone(records);delete gardenBaselineRecords[id].survey.ceacv.historicGarden;
const gardenBaseline=makeAtlas(gardenBaselineRecords).sites[id];
assert.equal(gardenBaseline.group.getObjectByName(gardenName),undefined);
assert.deepEqual(candidate.focuses.ceacv.point.toArray(),gardenBaseline.focuses.ceacv.point.toArray());
assert.deepEqual(candidate.stats.plantClumps,gardenBaseline.stats.plantClumps);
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

const senillarOption=process.argv.indexOf('--comparison-senillar'),towerFigure=senillarOption!==-1;
const fotgesOption=process.argv.indexOf('--comparison-fotges'),hideFigure=fotgesOption!==-1;
const eraOption=process.argv.indexOf('--comparison-era'),eraFigure=eraOption!==-1,buildingFigure=towerFigure||hideFigure||eraFigure;
const panOption=process.argv.indexOf('--comparison-panoramica'),panFigure=panOption!==-1;
const estOption=process.argv.indexOf('--comparison-estany'),estFigure=estOption!==-1;
const golaOption=process.argv.indexOf('--comparison-gola'),golaFigure=golaOption!==-1;
const marOption=process.argv.indexOf('--comparison-mar'),marFigure=marOption!==-1;
const montOption=process.argv.indexOf('--comparison-montcada'),montFigure=montOption!==-1;
const option=montFigure?montOption:marFigure?marOption:golaFigure?golaOption:estFigure?estOption:panFigure?panOption:eraFigure?eraOption:hideFigure?fotgesOption:towerFigure?senillarOption:process.argv.indexOf('--comparison');
if(option!==-1){
 const dest=process.argv[option+1];assert.ok(dest);
 // Render the actual source geometry as a CPU-only axonometric comparison.
 // No real photos, water materials or background are copied into this figure.
 const aim=montFigure?montP:marFigure?marP:golaFigure?{x:(golaPoint.x+golaEnd.x)/2,z:(golaPoint.z+golaEnd.z)/2}:estFigure?estP:panFigure?panP:eraFigure?eraP:hideFigure?hideP:towerFigure?towerP:p[5],camera=new THREE.OrthographicCamera(...(montFigure?[-7.6,7.6,3.08,-3.08]:marFigure?[-6,6,2.44,-2.44]:golaFigure?[-12,12,4.87,-4.87]:estFigure?[-9,9,3.65,-3.65]:panFigure?[-16,16,6.49,-6.49]:buildingFigure?[-7,7,2.85,-2.85]:[-12,12,4.7,-4.7]),.1,120);
 if(montFigure){camera.position.set(aim.x+9,montGround+4.4,aim.z+5.0);camera.lookAt(aim.x-.60,montGround+1.53,aim.z+1.20);}
 else if(marFigure){camera.position.set(aim.x+8,marFloor+3.1,aim.z+.98);camera.lookAt(aim.x,marFloor+1.18,aim.z);}
 else if(golaFigure){camera.position.set(aim.x-9,golaY+6,aim.z+10);camera.lookAt(aim.x,golaY+.60,aim.z);}
 else if(estFigure){camera.position.set(aim.x+11,estBase+4.40,aim.z-2.5);camera.lookAt(aim.x+.95,estBase+1.18,aim.z-.40);}
 else if(panFigure){camera.position.set(aim.x-11,panY+8,aim.z-16);camera.lookAt(aim.x,panY+.5,aim.z);}
 else if(eraFigure){camera.position.set(aim.x-8,eraTerrain+3.40,aim.z-8);camera.lookAt(aim.x-.25,eraTerrain+1.65,aim.z-.35);}
 else if(hideFigure){camera.position.set(aim.x+8,hideTerrain+3.1,aim.z+10);camera.lookAt(aim.x,hideTerrain+1.35,aim.z);}
 else if(towerFigure){camera.position.set(aim.x-4.6,towerTerrain+5.9,aim.z+8.8);camera.lookAt(aim.x+.4,towerTerrain+2.28,aim.z+.4);}
 else{camera.position.set(aim.x-11,b+7.5,aim.z+16);camera.lookAt(aim.x,b,aim.z);}
 camera.updateMatrixWorld();
 const colors={wood:[184,151,108],woodDark:[124,100,73],woodRoof:[182,120,88],marTile:[185,129,91],marWood:[136,123,105],panel:[237,211,145],panelGold:[218,174,80],panelMap:[222,220,198],golaConcrete:[168,161,142],golaPatch:[101,95,86],golaSteel:[174,176,168],fastener:[72,70,65],reed:[193,168,112],stone:[161,151,134]};
 const width=594,height=241;
 const pngChunk=(type,bytes)=>{
  const name=Buffer.from(type),head=Buffer.alloc(4),tail=Buffer.alloc(4);
  head.writeUInt32BE(bytes.length);
  let crc=-1;
  for(const payload of [name,bytes])for(const x of payload){crc^=x;for(let i=0;i<8;i++)crc=(crc>>>1)^(crc&1?0xedb88320:0);}
  tail.writeUInt32BE((crc^-1)>>>0);
  return Buffer.concat([head,name,bytes,tail]);
 };
 const cross=(a,b,x,y)=>(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);
 const illuminate=(a,b,c)=>{
  const u=new THREE.Vector3().subVectors(b,a),v=new THREE.Vector3().subVectors(c,a);
  return .73+Math.abs(u.cross(v).normalize().dot(new THREE.Vector3(-.25,.84,.48).normalize()))*.27;
 };
 const axo=(group,left,view=camera,interior=false)=>{
  const pixels=Buffer.alloc(height*(4*width+1)),depth=new Float64Array(width*height).fill(Infinity);
  const selected=meshTriangles(group,t=>[0,3,6].some(i=>Math.hypot(t[i]-aim.x,t[i+2]-aim.z)<(montFigure?7:marFigure?5.5:golaFigure?12:estFigure?9:panFigure?27:buildingFigure?7:23)));
  for(const {key,points} of selected){
   if(!(key in colors))continue;
   const source=[0,3,6].map(i=>new THREE.Vector3(...points.slice(i,i+3)));
   if(interior&&source.some(v=>view.worldToLocal(v.clone()).z>-.075))continue;
   const [a,c,d]=source.map(p=>{const v=p.clone().project(view);return{x:width*(1+v.x)/2,y:height*(1-v.y)/2,z:v.z};});
   const area=cross(a,c,d.x,d.y),light=illuminate(...source);
   if(Math.abs(area)<1e-6)continue;
   const y0=Math.max(0,Math.floor(Math.min(a.y,c.y,d.y))),y1=Math.min(height-1,Math.ceil(Math.max(a.y,c.y,d.y)));
   const x0=Math.max(0,Math.floor(Math.min(a.x,c.x,d.x))),x1=Math.min(width-1,Math.ceil(Math.max(a.x,c.x,d.x)));
   const yMax=Math.max(...ys(points)),yMin=Math.min(...ys(points));
   const color=buildingFigure||panFigure||estFigure||golaFigure||marFigure||montFigure?colors[key]:yMax>b+.4?[222,166,110]:yMax>b+.10&&yMin>=b-1e-5?[231,191,131]:colors[key];
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const w1=cross(c,d,x+.5,y+.5)/area,w2=cross(d,a,x+.5,y+.5)/area,w3=1-w1-w2;
    if(Math.min(w1,w2,w3)<0)continue;
    const z=w1*a.z+w2*c.z+w3*d.z,index=y*width+x;
    if(z>=depth[index])continue;
    depth[index]=z;
    const off=y*(4*width+1)+4*x+1;
    for(let i=0;i<3;i++)pixels[off+i]=Math.round(color[i]*light);
    pixels[off+3]=255;
   }
  }
  const hdr=Buffer.alloc(13);hdr.writeUInt32BE(width,0);hdr.writeUInt32BE(height,4);hdr[8]=8;hdr[9]=6;
  const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),pngChunk('IHDR',hdr),pngChunk('IDAT',deflateSync(pixels)),pngChunk('IEND',Buffer.alloc(0))]);
  return `<image x="${left}" y="111" width="${width}" height="${height}" xlink:href="data:image/png;base64,${png.toString('base64')}"/>`;
 };
 const label='font-family="system-ui,sans-serif"';
 const name=montFigure?'Observatori de Montcada':marFigure?'Observatori de la Mar':golaFigure?'Paso de la Gola de l’Estany':estFigure?'Observatori de l’Estany':panFigure?'Mirador panorámico':eraFigure?'Observatori de l’Era':hideFigure?'Observatori de les Fotges':towerFigure?'Observatori del Senillar':'Pasarela del saladar',oldTitle=montFigure?'ANTES · PANTALLA GENÉRICA':marFigure?'ANTES · TABLERO ABIERTO GENÉRICO':golaFigure?'ANTES · PASARELA GENÉRICA DE TABLAS':estFigure?'ANTES · TORRE GENÉRICA Y RELLANO GIRADO':panFigure?'ANTES · CORDÓN DE PIEDRA GENÉRICO':buildingFigure?'ANTES · PLATAFORMA GENÉRICA':'ANTES · BARANDILLA GENÉRICA',newTitle=montFigure?'AJUSTE · ATALAYA, ESCALERA Y RELLANO':marFigure?'AJUSTE · CASETA CON TEJA Y ENTRADA LATERAL':golaFigure?'AJUSTE · FIRME MINERAL Y VALLA LATERAL':estFigure?'AJUSTE · TORRE ABIERTA Y ACCESO DIRECTO':panFigure?'AJUSTE · DOS TRAVESAÑOS Y MESA INCLINADA':eraFigure?'AJUSTE · CASETA ELEVADA Y ESCALERA FRONTAL':hideFigure?'AJUSTE · CASETA Y CAÑIZOS':towerFigure?'AJUSTE · TORRE Y ESCALERA LATERAL':'AJUSTE · LISTONES BAJOS';
 const caption=montFigure?'Estructura abierta contrastada con ortofoto y fotos de campo. Alturas interpretativas; no se indica acceso.':marFigure?'La cubierta sigue la ortofoto. Los huecos, el frente y la distribución interior se contrastan con fotos; alturas aproximadas.':golaFigure?'Mismo eje cartográfico. No se recrean las compuertas ni el recinto de la instalación.':estFigure?'El rellano queda a ras de la pasarela y la torre al sureste. Las alturas son aproximadas.':panFigure?'El tramo y la mesa están situados en la ortofoto ICV. Las alturas son aproximadas; el terreno no cambia.':buildingFigure?'Planta de la cubierta contrastada con ortofoto. Las alturas sobre el terreno son interpretativas.':'Mismo tablero y trazado. Los 12 cm del listón son interpretativos, no una cota levantada.';
 const description=montFigure?'La pantalla al nivel del suelo se reemplaza por la atalaya abierta y su escalera sobre el estribo norte, sin ampliar el recorrido.':marFigure?'Caseta de tablones con cubierta de teja y entrada al lado de la pista. Los huecos interiores se abren hacia el humedal.':golaFigure?'El antiguo paso modelado como pasarela elevada cambia a firme continuo y un solo cerramiento de malla.':estFigure?'La antigua torre no queda alineada con la pasarela. El ajuste muestra la escalera lateral y la forma del rellano documentada en 2024 y 2025.':panFigure?'El mirador antes, cercado con un cordón pétreo, y después, con la barandilla de madera del borde sureste y la mesa inclinada.':eraFigure?'El mismo lugar antes, con pantalla baja, y después, con un refugio elevado, ranuras para observar aves y escalera frontal.':hideFigure?'El mismo lugar antes, con plataforma abierta, y después, con caseta cubierta, acceso y pantallas de cañizo.':towerFigure?'El mismo lugar antes, con plataforma baja, y después, con torre, cubierta a dos aguas y escalera lateral.':'La misma curva del modelo antes, con barandillas genéricas de un metro, y después, con listones de doce centímetros aproximados.';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1248" height="422" viewBox="0 0 1248 422" role="img" aria-labelledby="title desc"><title id="title">Marjal dels Moros: ${name}</title><desc id="desc">${description}</desc><rect width="1248" height="422" fill="#172e30"/><text x="24" y="38" fill="#f4e3ba" font-size="25" font-weight="700" ${label}>Marjal dels Moros · ${name}</text><text x="24" y="64" fill="#c8d3c3" font-size="15" ${label}>Comparativa generada con la geometría del Atlas; entorno omitido.</text><defs><clipPath id="before"><rect x="24" y="111" width="594" height="241" rx="8"/></clipPath><clipPath id="after"><rect x="630" y="111" width="594" height="241" rx="8"/></clipPath></defs><rect x="24" y="111" width="594" height="241" rx="8" fill="#29474a"/><rect x="630" y="111" width="594" height="241" rx="8" fill="#29474a"/><g clip-path="url(#before)">${axo((montFigure?montOld:marFigure?marOld:golaFigure?golaBaseline:estFigure?estBaseline:panFigure?panBaseline:eraFigure?eraBaseline:hideFigure?hideBaseline:towerFigure?towerBaseline:baseline).group,24)}</g><g clip-path="url(#after)">${axo(candidate.group,630)}</g><text x="24" y="99" fill="#f4e3ba" font-size="16" font-weight="700" ${label}>${oldTitle}</text><text x="630" y="99" fill="#f4e3ba" font-size="16" font-weight="700" ${label}>${newTitle}</text><text x="24" y="388" fill="#c8d3c3" font-size="15" ${label}>${caption}</text></svg>\n`;
 await writeFile(dest,svg);
 if(marFigure){
  const insideView=new THREE.PerspectiveCamera(61,width/height,.075,12);
  insideView.position.copy(mx(1.63,1.67,.88));insideView.lookAt(mx(-.30,1.48,-1.34));insideView.updateMatrixWorld();
  await writeFile(dest.replace(/\.svg$/,'-interior.svg'),`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="594" height="241" viewBox="0 111 594 241">${axo(candidate.group,0,insideView,true)}</svg>\n`);
 }

}
const entryComparison=process.argv.indexOf('--comparison-entrada-ceacv');
if(entryComparison!==-1){
 const dest=process.argv[entryComparison+1];assert.ok(dest);
 const width=236,height=276,pad=.82;
 for(const [suffix,group] of [['antes',swOld],['despues',frares]]){
  group.updateMatrixWorld(true);
  const pixels=Buffer.alloc(width*height*3);
  const ray=new THREE.Raycaster(new THREE.Vector3(),towardWall,0,6.1);
  const light=new THREE.Vector3(swNX,.7,swNZ).normalize(),sample=new THREE.Color();
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const u=(1-(i+.5)/width)*8.15-pad,y=swGrade+9.35-(j+.5)/height*9.75;
   const source=swPos(u,y,5.2);
   ray.ray.origin.copy(source);
   const hit=ray.intersectObject(group).find(h=>h.distance<5.55);
   let rgb=[38,66,65];
   if(hit){
    const material=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material;
    const k=material?.color;
    if(k){
     let shade=.64+.36*Math.abs(hit.face.normal.dot(light));
     if(hit.distance>5.28)shade*=.83;
     sample.copy(k).multiplyScalar(shade);
     const hex=sample.getHex();rgb=[hex>>16,(hex>>8)&255,hex&255];
    }
   }
   for(let k=0;k<3;k++)pixels[(j*width+i)*3+k]=rgb[k];
  }
  await writeFile(dest+'-'+suffix+'.ppm',Buffer.concat([Buffer.from(`P6\n${width} ${height}\n255\n`),pixels]));
 }
}
releaseModel(native.group);
