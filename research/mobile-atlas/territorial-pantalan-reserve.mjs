import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';

const dir=s=>new URL(pathToFileURL(resolve(s)+'/').href),dist=dir(process.argv[2]||'dist');
const over=process.env.SAGUNTUM_PANTALAN_OVERLAY?dir(process.env.SAGUNTUM_PANTALAN_OVERLAY):null;
const overlay=new Set(['js/territory-heritage-overview.js','js/pantalan-overview.js','js/pantalan-profile.js','js/coast-pier.js']);
const vendor={three:'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js','three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'};
const load=[],requests=[];
registerHooks({
 resolve(id,c,next){
  if(vendor[id])return {url:new URL('assets/vendor/'+vendor[id],dist).href,shortCircuit:true};
  if(over&&id.startsWith(dist.href)&&overlay.has(id.slice(dist.href.length)))return {url:id,shortCircuit:true};
  if(over&&id.startsWith('./')&&c.parentURL?.startsWith(new URL('js/',dist).href)){
   const url=new URL(id,c.parentURL).href;
   if(overlay.has(url.slice(dist.href.length)))return {url,shortCircuit:true};
  }
  return next(id,c);
 },
 load(url,c,next){
  if(url.startsWith(dist.href)){
   const p=url.slice(dist.href.length);load.push(p);
   if(over&&overlay.has(p))return {source:readFileSync(new URL(p,over)),format:'module',shortCircuit:true};
  }
  return next(url,c);
 }
});
globalThis.matchMedia=()=>({matches:false});globalThis.Worker=class{postMessage(){} terminate(){}};
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);assert.equal(u.protocol,'file:');assert(u.href.startsWith(dist.href));
 requests.push(u.href.slice(dist.href.length));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',dist)),json=p=>JSON.parse(readFileSync(new URL(p,dist),'utf8'));
const [{createHeritage},{createBuildings},{footprintGrid},coords,catalog,{loadElevation,makeSampler},{modelId},T]=await Promise.all([
 imp('territory-heritage'),imp('territory-stream'),imp('territory-collision'),imp('territory-coordinates'),
 imp('territory-heritage-catalog'),imp('territory-ground'),imp('territory-heritage-models'),import('three')
]);
const {project}=coords,{loadHeritageCatalog,atlasProject,registerFrame}=catalog;
const world=json('assets/territory/world.json'),grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const inv=await loadHeritageCatalog(project);assert.deepEqual(inv.issues,[]);
const scene=new T.Scene(),cachedBegin=requests.length;
const heritage=await createHeritage({scene,renderer:null,heightAt,project,mobile:true});scene.updateMatrixWorld(true);
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
const g=mesh('pantalan'),candidate=!g.isInstancedMesh,staticModules=load.slice(),cachedCreateFetch=requests.slice(cachedBegin);
assert.deepEqual(cachedCreateFetch,[]);assert(!staticModules.includes('js/coast-pier.js'));
assert(!requests.some(p=>/pantalan-(paseo|maritimo)-(visit|plan)\.json|pantalan-context\.json/.test(p)),requests);
assert.equal(modelId('pantalan-paseo'),'pantalan');assert.equal(modelId('pantalan-maritimo'),'pantalan');
assert.equal(heritage.group.children.filter(g=>g.name==='Silueta territorial · pantalan').length,1);
assert.deepEqual(heritage.stats.loaded,[]);assert.equal(heritage.walkBarriers.length,0);assert.deepEqual(heritage.relief,[]);
const legacyMask=g.userData.claims;
assert.equal(legacyMask.length,72);assert(!g.userData.visualClaimIds);
const gDeck=candidate?g.getObjectByName('Tableros existentes · reserva'):g;
assert.equal(gDeck.count,candidate?51:72);
const gPiles=candidate?g.getObjectByName('Apoyos marítimos preservados · reserva'):g;
const gRoof=candidate?g.getObjectByName('Siete pérgolas y apoyos · reserva'):g;
const P=inv.places.find(p=>p.id==='pantalan-paseo'),pier=inv.records['pantalan-maritimo'].survey;
assert.equal(pier.preservedSupports.length,21);assert.equal(pier.sideSupports.length,5);
const f=registerFrame(P,project),origin=atlasProject(...pier.axis.origin),[ux,uz]=pier.axis.unit;
const p=(s,c)=>f.world(origin.x+ux*s-uz*c,origin.z+uz*s+ux*c);
const local=ll=>{const g=atlasProject(...ll),x=g.x-origin.x,z=g.z-origin.z;return {s:x*ux+z*uz,c:-x*uz+z*ux};};
const ray=(g,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(g);
};
const down=(g,p,y,low)=>ray(g,[p.x,y,p.z],[p.x,low,p.z]);
const tr=(s,c)=>p(s,c);
const hashJSON=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const hashBytes=a=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const byteBudget=Object.fromEntries(['js/territory-heritage-overview.js','js/pantalan-profile.js','js/pantalan-overview.js','js/coast-pier.js'].filter(p=>staticModules.includes(p)).map(path=>{
 const b=readFileSync(new URL(path,over&&overlay.has(path)?over:dist));return [path,{raw:b.length,gzip:gzipSync(b).length}];
}));
const ma=function(g){
 let draws=0,triangles=0,vertexBytes=0;g.traverseVisible(o=>{if(o.isMesh){draws++;const ge=o.geometry;
 assert(!o.material.map);
 triangles+=(ge.index?.count??ge.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
 vertexBytes+=Object.values(ge.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(ge.index?.array.byteLength??0)+(o.instanceMatrix?.array.byteLength??0);
 }});return {draws,triangles,vertexBytes};
};
const neighbors={};
for(const id of ['horno','castle','grau-vell','begona','talleres','berenguer','theatre']){
 const n=mesh(id),parts=[];assert(n,id);
 n.traverse(o=>{if(o.isMesh)parts.push([hashBytes(o.geometry.attributes.position.array),o.instanceMatrix?hashBytes(o.instanceMatrix.array):null,o.material.color.toArray(),o.matrixWorld.toArray()]);});
 neighbors[id]=hashJSON(parts);
}
const shoreline=[-119,-83,-30,3,111,210,355,373,403,437,462].map(s=>({s,levels:down(gDeck,tr(s,s< -25?-1.5:-6),18,.01).map(h=>h.point.y)}));
const lostDeck=[490,750,930,1050,1140,1190,1302,1605,1640].map(s=>({s,deck:down(g,tr(s,0),12,4.50).length}));
assert(lostDeck.every(r=>!r.deck),lostDeck);
const preservedDeck=[1325,1456,1585].map(s=>({s,y:down(gDeck,tr(s,1.4),8,4.35)[0].point.y}));
assert(preservedDeck.every(d=>Math.abs(d.y-5.78)<.001),preservedDeck);
const legs=[],pergolas=[],offshoreRays=[];
if(candidate){
 const {roofTrace,atSpine,paseoFloor,tripodProfile,transitionProfile}=await imp('pantalan-profile');
 assert.equal(roofTrace.length,7);assert.equal(new Set(roofTrace.map(x=>x.g)).size,3);
 const {top,bottom,heads,radius}=tripodProfile;
 for(const rec of pier.preservedSupports){
  const u=local(rec.coordinate),s=u.s,c=u.c+(rec.station>=1170?transitionProfile.mainOffset:0),y=1.30;
  const xy=([x,z])=>{const l=Math.hypot(x,z),d=(top-y)/4;return p(s+x+x/l*d,c+z+z/l*d);};
  const rays=heads.map(d=>{const p=xy(d);return ray(gPiles,[p.x-.70,y,p.z],[p.x+.70,y,p.z]).length;});
  // A solid plinth filled this test point in baseline. Now all three legs
  // are individually registered while a central slot stays free.
  const gap=down(gPiles,p(s,c),2.02,.52).length;
  const cap=down(gPiles,p(s,c),4.45,3.8)[0]?.point.y;
  assert(rays.every(n=>n>0)&&!gap&&Math.abs(cap-4.15)<.0001,[rec.station,rays,gap,cap]);
  legs.push({station:rec.station,actualStation:s,c,threeLegRays:rays,gapAtWaterLine:!gap,cap,radius});
 }
 for(const rec of pier.sideSupports){
  const u=local(rec.coordinate),ray=down(gPiles,p(u.s,u.c),4.45,.03).length;
  assert.equal(ray,0,rec.station);
  offshoreRays.push({station:rec.station,notAdded:true});
 }
 for(const [index,r] of roofTrace.entries()){
  const l=r.end-r.start,at=s=>paseoFloor(s)+r.h+.43*Math.sin((s-r.start)/l*Math.PI);
  const number=Math.ceil(l/4.7);
  const pos=r.start+l*(2.5/number),c=atSpine(r.knots,pos),y=at(pos);
  assert(pos<r.end);
  const rib=down(gRoof,p(pos,c),y+1,y-.55).some(h=>Math.abs(h.point.y-y-.38)<.10);
  const slat=down(gRoof,p(pos,c+2.9),y+.25,y-.23).length;
  // Don't sample another member where two verified roofs actually overlap.
  let open=0;
  for(let n=0;n<11;n++){
   const j=r.start+l*(n+.18)/11,atC=atSpine(r.knots,j),h=at(j);
   for(const side of [-2.7,2.7])if(!down(gRoof,p(j,atC+side),h+.21,h-.22).length)open++;
  }
  const stands=r.posts.filter(s=>!roofTrace.some(q=>q.h<r.h&&s>=q.start&&s<=q.end&&Math.abs(atSpine(q.knots,s)-atSpine(r.knots,s))<4.03)).map(s=>{
   const y=paseoFloor(s)+2;
   const q=p(s,atSpine(r.knots,s));return ray(gRoof,[q.x-.7,y,q.z],[q.x+.7,y,q.z]).length;
  });
  assert(rib&&slat&&open>=13&&stands.length>=2&&stands.every(x=>x>0),[index,rib,slat,open,stands]);
  pergolas.push({group:r.g,index:index+1,base:paseoFloor(pos),rib:y+.38,representativeSlat:!!slat,gapSamples:open,posts:stands.length});
 }
}
const sectors=world.sectors.filter(s=>legacyMask.some(r=>{
 const z=s.geometryBounds??s.bounds;return r.left-30<z[2]&&r.right+30>z[0]&&r.top-30<z[3]&&r.bottom+30>z[1];
}));
const city=createBuildings({scene,world:{sectors},grids:null,heritage});
let witnesses=[],ringOwners=[];
for(const s of sectors){
 const list=json('assets/territory/'+s.url).buildings.map(r=>{
  const [xs,zs]=[0,1].map(n=>r.rings[0].map(q=>q[n])),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  const [a,b,c,d]=bounds;return {...r,bounds,x:(a+c)/2,z:(b+d)/2};
 });
 city.stream.live.set(s.id,{rows:list,footprints:footprintGrid(list)});
 for(const row of list){
  if(!legacyMask.some(r=>r.left-80<row.x&&r.right+80>row.x&&r.top-80<row.z&&r.bottom+80>row.z))continue;
  const q=[row.id,heritage.isReplaced(row.id,row.x,row.z,row.rings),heritage.isReplaced(row.id,row.x,row.z,row.rings,{visual:false})];
  witnesses.push({row,q});
 }
}
for(const {row,q} of witnesses)if(q[1]||q[2])ringOwners.push(q);
const sampleStations=[-125,-76,-30,72,151,229,290,338,407,422,451,481,510,550,630,715,915,1270,1320,1456];
const walking=sampleStations.flatMap(s=>Array.from({length:15},(_,j)=>{
 const c=(j-7)*2,q=p(s,c);return [s,c,city.safeToWalk(q.x,q.z)];
}));
for(const {row,q} of witnesses){const [x0,z0,x1,z1]=row.bounds;
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=x0+(x1-x0)*(i+.5)/8,z=z0+(z1-z0)*(j+.5)/8;walking.push([q[0],x,z,city.safeToWalk(x,z)]);}
}
let native;
if(process.env.SAGUNTUM_PANTALAN_NATIVE==='1'){
 const {createCoastPier}=await imp('coast-pier');
 const ctx=createCoastPier({heightAt:(x,z)=>{const a=f.world(x,z);return heightAt(a.x,a.z);},project:atlasProject,records:inv.records,
  pantalanPaseoVisit:json('assets/data/pantalan-paseo-visit.json'),pantalanMaritimoVisit:json('assets/data/pantalan-maritimo-visit.json')});
 const h=createHash('sha256'),meshes={};
 for(const [id,site] of Object.entries(ctx.sites)){
  let n=0,triangles=0;
  site.group.updateMatrixWorld(true);
  site.group.traverse(o=>{
   if(!o.isMesh)return;n++;
   const ge=o.geometry;triangles+=(ge.index?.count??ge.attributes.position.count)/3;
   h.update(JSON.stringify([o.name,o.visible,o.matrixWorld.toArray(),o.material.color.toArray(),o.parent.name,o.parent.visible]));
   for(const attr of Object.keys(ge.attributes).sort())h.update(attr).update(hashBytes(ge.attributes[attr].array));
   if(ge.index)h.update(hashBytes(ge.index.array));
   if(o.material.map?.image?.data)h.update(hashBytes(o.material.map.image.data));
  });
  h.update(JSON.stringify({exclusions:site.exclusions,plan:site.visit?.plan,focuses:site.focuses,stats:site.stats,publicAccess:site.publicAccess}));
  meshes[id]={n,triangles,current:site.stats.current,historical:site.stats.historical};
 }
 native={sha256:h.digest('hex'),meshes};ctx.dispose();
}
const report={source:process.argv[3]||null,candidate,visits:inv.places.length,oneUniqueModel:true,footprints:legacyMask.length,ringHash:hashJSON(legacyMask),legacyDeckHash:hashBytes(gDeck.instanceMatrix.array.subarray(0,51*16)),stats:ma(g),byteBudget,cachedCreateFetch,
 deckData:{shoreline,preservedDeck,lostDeck},legs,pergolas,offshoreRays,neighbors,native,
 walking:{probeCount:walking.length,containerIds:sectors.map(q=>q.id),rowsInContext:witnesses.length,ringOwners,hash:hashJSON(walking)}};
if(candidate)assert(report.stats.triangles<3600&&report.stats.draws===3,report.stats);
city.stream.live.clear();city.dispose();heritage.dispose();
console.log(JSON.stringify(report,null,2));
