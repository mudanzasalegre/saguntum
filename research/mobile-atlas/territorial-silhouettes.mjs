import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync,gunzipSync} from 'node:zlib';
import {addCoreSilhouettes} from '../../dist/js/territory-heritage-silhouettes.js';
const dist=resolve(process.argv[2]||'dist');
const from=path=>pathToFileURL(resolve(dist,path)).href;
const read=path=>JSON.parse(readFileSync(resolve(dist,path),'utf8'));
const THREE=await import(from('assets/vendor/three.module.js'));
const {project,terrainSampler}=await import(from('js/territory-coordinates.js'));
const {atlasProject,registerFrame}=await import(from('js/territory-heritage-catalog.js'));
const natural=fetch;
globalThis.fetch=()=>{throw Error('The overview geometry must not fetch the visit.');};
const assets='assets/territory/';
const ints=buf=>new Int16Array(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
const world=read(assets+'world.json');
const grid=m=>({...m,data:ints(readFileSync(resolve(dist,assets+m.heights)))});
const regional=read(assets+'atlas-relief/index.json').filter(g=>g.region==='sagunto').map(g=>{
 const data=ints(gunzipSync(readFileSync(resolve(dist,assets+g.file))));
 for(let i=0;i<g.height;i++)for(let j=1;j<g.width;j++)data[i*g.width+j]+=data[i*g.width+j-1];
 return {...g,data};
});
const heightAt=terrainSampler({base:grid(world.terrain),detail:grid(world.terrain.detail),regional});
const records=Object.fromEntries(read('assets/data/landmarks.json').sites.map(r=>[r.id,r]));
records.theatre={id:'theatre',coordinate:read('assets/data/theatre-plan.json').center};
records['plaza-mayor']??={id:'plaza-mayor',coordinate:[-.278956,39.679029]};
const places=['plaza-mayor','santa-maria','theatre','berenguer'].map(id=>{
 const [lon,lat]=records[id].coordinate;return {id,lon,lat,...project(lon,lat)};
});
const area=read('assets/data/historic-context.json'),groups=new Map();
addCoreSilhouettes(groups,{THREE,atlasProject,registerFrame,project,heightAt,records,places,area,maskRing:points=>({points})});
globalThis.fetch=natural;
assert.deepEqual([...groups.keys()],['plaza-mayor','theatre','berenguer']);
const g=Object.fromEntries(groups);
const terrainB=read(assets+'b/6_-2.json').buildings,terrainT=read(assets+'b/6_-1.json').buildings;
const claims=new Set([...groups.values()].flatMap(m=>m.userData.visualClaimIds));
for(const [id,part] of [['cat-3458401YJ3935G_part1-0',terrainB],['cat-3556901YJ3935N_part2-0',terrainT],
 ['cat-3556901YJ3935N_part1-0',terrainT],...Array.from({length:4},(_,i)=>['cat-3558202YJ3935G_part'+(i+1)+'-0',terrainB])]){
 assert(part.some(row=>row.id===id),id);assert(claims.has(id),id);
}
for(const id of ['cat-3558201YJ3935G_part1-0','cat-3558201YJ3935G_part2-0','cat-3558249YJ3935G_part1-0'])assert(!claims.has(id),id);
const metrics={};
for(const [id,mesh] of groups){
 const n=mesh.geometry.getAttribute('position').count/3;
 const positions=mesh.geometry.attributes.position.array;
 assert(positions.every(Number.isFinite),id);
 assert(n>20&&n<1100,id);
 assert.equal(mesh.material.map,null);assert.equal(mesh.geometry.groups.length,0);
 mesh.geometry.computeBoundingBox();
 metrics[id]={tris:n,dimensions:mesh.geometry.boundingBox.getSize(new THREE.Vector3()).toArray().map(n=>Math.round(n*10)/10)};
}
const cast=(x,z,mesh)=>new THREE.Raycaster(new THREE.Vector3(x,160,z),new THREE.Vector3(0,-1,0)).intersectObject(mesh).map(h=>h.point.y);
const p=project(...records['santa-maria'].towerCoordinate);
assert(Math.abs(g['plaza-mayor'].geometry.boundingBox.max.y-heightAt(p.x,p.z)-58)<.05,'Registered 58 m crown plus its own terrain datum');
const th=project(...records.theatre.coordinate),a=cast(th.x-.05,th.z,g.theatre);
const c=Math.cos(-.5027),s=Math.sin(-.5027),back=cast(th.x-13*s,th.z-13*c,g.theatre);
assert(a.length>0&&back.length>0&&back[0]-a[0]>16,'Open theatre bowl and high scenic slab are distinct');
const f=registerFrame(places.find(p=>p.id==='berenguer'),project),court=f.world(-84.11,38.85),front=f.world(-84.48,26.27);
assert(cast(court.x,court.z,g.berenguer).length===0,'Courtyard is not sealed by a solid LOD roof');
assert(cast(front.x,front.z,g.berenguer).length>0,'Street frontage remains distinct');
const source=new URL('../../dist/js/territory-heritage-silhouettes.js',import.meta.url);
console.log(JSON.stringify({metrics,newRawBytes:statSync(source).size,newGzipBytes:gzipSync(readFileSync(source)).length},null,2));
