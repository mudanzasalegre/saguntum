import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';

const dir=s=>new URL(pathToFileURL(resolve(s)+'/').href),dist=dir(process.argv[2]||'dist');
const over=process.env.SAGUNTUM_ALMENARA_OVERLAY?dir(process.env.SAGUNTUM_ALMENARA_OVERLAY):null;
const overlay=new Set(['js/territory-heritage-overview.js','js/territory-almenara-overview.js','js/territory-heritage.js']);
const vendor={three:'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js','three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'};
const load=[],requests=[];
registerHooks({resolve(id,c,next){
 if(vendor[id])return {url:new URL('assets/vendor/'+vendor[id],dist).href,shortCircuit:true};
 if(over&&id.startsWith('./')&&c.parentURL?.startsWith(new URL('js/',dist).href)){
  const url=new URL(id,c.parentURL).href;
  if(overlay.has(url.slice(dist.href.length)))return {url,shortCircuit:true};
 }
 return next(id,c);
},load(url,c,next){
 if(url.startsWith(dist.href)){
  const p=url.slice(dist.href.length);load.push(p);
  if(over&&overlay.has(p))return {source:readFileSync(new URL(p,over)),format:'module',shortCircuit:true};
 }
 return next(url,c);
}});
globalThis.matchMedia=()=>({matches:false});globalThis.Worker=class{postMessage(){} terminate(){}};
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);assert.equal(u.protocol,'file:');assert(u.href.startsWith(dist.href));
 requests.push(u.href.slice(dist.href.length));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',dist)),json=p=>JSON.parse(readFileSync(new URL(p,dist),'utf8'));
const [{createHeritage},{createBuildings},{footprintGrid},coords,catalog,{loadElevation,makeSampler},{ALMENARA_SPEC:V},{castleForumCoordinates},T]=await Promise.all([
 imp('territory-heritage'),imp('territory-stream'),imp('territory-collision'),imp('territory-coordinates'),
 imp('territory-heritage-catalog'),imp('territory-ground'),imp('castle-almenara'),imp('castle-ground'),import('three')
]);
const {project}=coords,{loadHeritageCatalog,atlasProject,registerFrame}=catalog;
const world=json('assets/territory/world.json'),grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const inv=await loadHeritageCatalog(project);assert.deepEqual(inv.issues,[]);
const scene=new T.Scene(),cachedBegin=requests.length;
const heritage=await createHeritage({scene,renderer:null,heightAt,project,mobile:true});scene.updateMatrixWorld(true);
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
const g=mesh('castle'),candidate=!g.isInstancedMesh,staticModules=load.slice(),cachedCreateFetch=requests.slice(cachedBegin);
assert.deepEqual(cachedCreateFetch,[]);assert(!staticModules.includes('js/castle.js'));
assert(!requests.some(p=>/castle-(visit|plan)\.json/.test(p)),requests);
assert.deepEqual(heritage.stats.loaded,[]);assert.equal(heritage.walkBarriers.length,0);assert.deepEqual(heritage.relief,[]);
assert.equal(g.userData.claims.length,1111);assert(!g.userData.visualClaimIds);
const gWalls=candidate?g.children.find(o=>o.isInstancedMesh):g;
assert.equal(gWalls.count,candidate?1109:1111);
const fronts=candidate?g.getObjectByName('Puerta de Almenara · pantalla de reserva'):null;
const hashJSON=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
const hashBytes=a=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const matrixHashes=Array.from({length:gWalls.count},(_,i)=>hashBytes(gWalls.instanceMatrix.array.subarray(i*16,(i+1)*16)));
const place=inv.places.find(p=>p.id==='castle'),f=registerFrame(place,project),origin=atlasProject(...V.coordinate);
const c=Math.cos(V.yaw),s=Math.sin(V.yaw);
const pt=(u,y,v)=>{const a=f.world(origin.x+u*c+v*s,origin.z-u*s+v*c);return [a.x,y,a.z];};
const coarse=castleForumCoordinates.slice(1).map(ll=>{const p=atlasProject(...ll),q=f.world(p.x,p.z);return heightAt(q.x,q.z);}).sort((a,b)=>a-b);
const datum=Math.round(coarse[1]*2)/2+2.20+.105;
assert(Math.abs(datum-134.305)<.001); // Checked independently on native by castle agent.
const ray=(g,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(g);
};
const result=(g,u,h,near=8,deep=-1)=>ray(g,pt(u,datum+h,near),pt(u,datum+h,deep)).map(i=>({x:i.point.x,z:i.point.z,y:i.point.y,face:i.object.name,instance:i.instanceId??null}));
const portal=[];
for(const u of [-1.4,-1.2,-.8,0,.8,1.2,1.4])for(const h of [.55,.8,1.2,2.1,2.7,3.0]){
 const hits=result(g,u,h);portal.push({u,h,hits});
 if(candidate)assert.equal(hits.length,0,[u,h,hits]);
}
const crown=[5.42,6.6,8.0,8.7,8.95,9.3].map(h=>({h,hits:result(g,0,h)}));
const jambs=[-4.4,-3.1,-1.65,1.65,3.1,4.4].flatMap(u=>[.8,2.1,4.6,6.55].map(h=>({u,h,hits:result(g,u,h)})));
const outside=[-5.22,5.6].flatMap(u=>[.55,.8,1.2].map(h=>({u,h,hits:result(g,u,h,8,-8)})));
const diagnostic=[135.1,136.405,138.105,140.905,142.305].map(y=>{
 const from=[3557.73,y,-354.14],to=[3608.63,y,-368.00],hits=ray(g,from,to).map(q=>({point:q.point.toArray(),face:q.object.name}));
 return {y,hits};
});
const east=[.85,1.2,2.1,3.3,3.80,4.0,4.4,5.1].map(h=>({h,hits:result(g,-.12,h,-9,-5.51)}));
const through=[.9,1.4,2.4,2.9].map(h=>({h,hits:result(g,-.12,h,8,-8)}));
const roofProbe=[-1.6,-3.5,-5.2].map(v=>({v,hit:ray(g,pt(0,datum+6.6,v),pt(0,datum+5.25,v))[0]?.point?.y??null}));
if(candidate){
 assert.deepEqual(g.userData.legacyVisualClaimIds,['osm-733215255']);
 assert(east.slice(0,4).every(r=>!r.hits.length),east);
 assert(east.slice(5).every(r=>r.hits.length),east);
 assert(through.every(r=>!r.hits.length),through);
 assert(roofProbe.every(q=>Math.abs(q.hit-datum-5.66)<.00015),roofProbe);
 assert(crown.slice(0,5).every(row=>row.hits.length>0),crown);
 assert.equal(crown[5].hits.length,0,crown);
 assert(jambs.every(r=>r.hits.length>0),jambs);
 assert(!result(g,0,5.10).length);
 assert(result(g,0,5.21).length);
 assert(diagnostic.slice(0,3).every(row=>row.hits.length===0),diagnostic);
 assert(diagnostic.slice(3).every(row=>row.hits.length>=1),diagnostic);
}
const other={};
for(const id of ['pantalan','horno','grau-vell','berenguer','theatre','sangre','portic']){
 const n=mesh(id);if(!n)continue;const parts=[];
 n.traverse(o=>{if(o.isMesh)parts.push([hashBytes(o.geometry.attributes.position.array),o.instanceMatrix?hashBytes(o.instanceMatrix.array):null,o.material.color.toArray(),o.matrixWorld.toArray()]);});
 other[id]=hashJSON(parts);
}
const rects=[[3587,-393,3639,-345],[3460,-366,3543,-319],[3045,-524,3350,-332]];
const sectors=world.sectors.filter(s=>rects.some(([x0,z0,x1,z1])=>{
 const [x,z,r,b]=s.geometryBounds??s.bounds;return x0<r&&x1>x&&z0<b&&z1>z;
}));
const city=createBuildings({scene,world:{sectors},grids:null,heritage});
const walk=[],facadeRows=[];const focused=new Set(['osm-1419384279','osm-733215255','osm-733215260','cat-3555856YJ3935N_part1-0']);
for(const s of sectors){
 const rows=json('assets/territory/'+s.url).buildings.map(r=>{
  const [xs,zs]=[0,1].map(n=>r.rings[0].map(q=>q[n])),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  const [a,b,c,d]=bounds;return {...r,bounds,x:(a+c)/2,z:(b+d)/2};
 });
 city.stream.live.set(s.id,{rows,footprints:footprintGrid(rows)});
 for(const row of rows)if(focused.has(row.id))facadeRows.push({id:row.id,status:[heritage.isReplaced(row.id,row.x,row.z,row.rings),heritage.isReplaced(row.id,row.x,row.z,row.rings,{visual:false})],bounds:row.bounds});

}
const own=facadeRows.find(r=>r.id==='osm-733215255');
assert(own&&facadeRows.length>=3,facadeRows);
assert.deepEqual(own.status,[candidate,false],own);
const [lx,lz,rx,rz]=own.bounds;
for(let ix=0;ix<19;ix++)for(let iz=0;iz<19;iz++){
 const x=lx+(rx-lx)*(ix+.5)/19,z=lz+(rz-lz)*(iz+.5)/19;
 walk.push([x,z,city.safeToWalk(x,z),heritage.isReplaced(own.id,x,z,null,{visual:false}),heritage.walkSurface(x,z),heightAt(x,z)]);
}
for(const [x0,z0,x1,z1] of rects)for(let ix=0;ix<37;ix++)for(let iz=0;iz<37;iz++){
 const x=x0+(x1-x0)*(ix+.5)/37,z=z0+(z1-z0)*(iz+.5)/37;
 walk.push([x,z,city.safeToWalk(x,z),heritage.isReplaced('probe',x,z,null),heritage.isReplaced('probe',x,z,null,{visual:false}),heritage.walkSurface(x,z),heightAt(x,z)]);
}
let draws=0,triangles=0,facetCount=0;g.traverseVisible(o=>{if(o.isMesh){draws++;const ge=o.geometry;
 assert(!o.material.map);triangles+=(ge.index?.count??ge.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
}});
const box=new T.Box3().setFromObject(g);
if(candidate){
 const pts=fronts.geometry.attributes.position,seen=new Set();
 const p=i=>new T.Vector3().fromBufferAttribute(pts,i);
 for(let i=0;i<pts.count;i+=3){
  const [a,b,c]=[p(i),p(i+1),p(i+2)];
  const s=[a,b,c].map(q=>q.toArray().map(x=>x.toFixed(5)).join('/')).sort().join(';');
  assert(!seen.has(s),['duplicate face',i]);seen.add(s);
  assert(Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z),['non-finite facet',i]);
  assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-8,['degenerate facet',i]);
 }
 facetCount=pts.count/3;assert(facetCount<=184);
}
const bytes=Object.fromEntries([...overlay].filter(p=>staticModules.includes(p)).map(path=>{
 const b=readFileSync(new URL(path,over&&overlay.has(path)?over:dist));return [path,{raw:b.length,gzip:gzipSync(b).length}];
}));
const report={source:process.argv[3]||null,candidate,datum,screen:[V.frontWidth,V.top],opening:[V.width,V.height],
 bounds:[box.min.toArray(),box.max.toArray()],stats:{draws,triangles,facetCount,wallInstances:gWalls.count},
 ringHash:hashJSON(g.userData.claims),matrixHashes,walkHash:hashJSON(walk),walkCount:walk.length,
 sectors:sectors.map(s=>s.id),cachedCreateFetch,bytes,portal,crown,jambs,outside,diagnostic,east,through,roofProbe,facadeRows,other,
 eastCamera:[-26,-33,-40].map(v=>{const [x,,z]=pt(0,0,v);return {v,x,z,ground:heightAt(x,z)};})};
city.stream.live.clear();city.dispose();heritage.dispose();
console.log(JSON.stringify(report,null,2));
