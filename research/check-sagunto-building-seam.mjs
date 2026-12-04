/** Check geometry continuity in the served territorial data and LOD selection.
 * Usage: node research/check-sagunto-building-seam.mjs [repo]
 * This is a geometry/streaming-policy test, not a browser screenshot. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../',import.meta.url));
const read=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'));
const assets='dist/assets/territory/';
const world=read(assets+'world.json');
const {selectSectors}=await import(pathToFileURL(resolve(root,'dist/js/territory-stream-policy.js')));
const west='5_-2',east='6_-2';
const ids=[west,east],edge=3000,start=-1000,end=-500;
assert.equal(world.crs,'EPSG:25830');
assert.deepEqual(world.origin,[730000,4395000]);
assert.equal(world.sectorSize,500);
const byId=new Map();
const tiles=ids.map(id=>{
  const sector=world.sectors.find(s=>s.id===id);
  assert.ok(sector,id);
  const parts=read(assets+sector.url).buildings;
  for(const p of parts){
    assert.ok(!byId.has(p.id),'duplicate owner: '+p.id);
    byId.set(p.id,id);
  }
  return {sector,parts};
});

function edgeIntersections(rings,x) {
  const z=[];
  for(const r of rings){
    for(let i=0;i<r.length;i++){
      const a=r[i],b=r[(i+1)%r.length];
      if((a[0]>x)===(b[0]>x))continue;
      z.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
    }
  }
  z.sort((a,b)=>a-b);
  assert.equal(z.length%2,0,'unpaired polygon intersections');
  return z.flatMap((lo,i)=>i%2===0&&z[i+1]>lo ? [[lo,z[i+1]]] : []);
}
function interiorAcross(rings){
  // Sample on each side so wall segments coincident with the cell boundary
  // are not counted as extensions. Include courtyard rings in the parity.
  const sides=[-1,1].map(side=>edgeIntersections(rings,edge+side*.0001));
  return sides[0].some(a=>sides[1].some(b=>Math.min(a[1],b[1],end)-Math.max(a[0],b[0],start)>.001));
}
const straddling=[];
for(const {sector,parts} of tiles){
  const [l,t,r,b]=sector.geometryBounds;
  for(const p of parts){
    if(!interiorAcross(p.rings))continue;
    const ring=p.rings[0],x0=Math.min(...ring.map(v=>v[0])),x1=Math.max(...ring.map(v=>v[0]));
    assert.ok(p.rings.every(h=>h.every(([x,z])=>x>=l&&x<=r&&z>=t&&z<=b)),
      'owner geometryBounds clips '+p.id);
    straddling.push({id:p.id,owner:sector.id,x0,x1});
  }
}
const canary=straddling.find(p=>p.id==='cat-3161213YJ3936A_part3-0');
assert.deepEqual(canary,{id:'cat-3161213YJ3936A_part3-0',owner:west,x0:2980.5,x1:3040});
assert.equal(byId.get(canary.id),west);
const poses=[
  ['Gilet oeste',2994,-731.0],['Gilet este',3006,-731.3],
  ['canario oeste',2994,-891],['canario este',3016,-891],
];
const selection=[];
for(const [name,x,z] of poses){
  for(const budget of [12,24,42]){
    const selected=selectSectors(world.sectors,x,z,100,budget,new Map(),null).map(([s])=>s.id);
    assert.ok(ids.every(id=>selected.includes(id)),'missing owner near '+name+' '+budget);
    selection.push({name,budget,selected:ids});
  }
}
console.log(JSON.stringify({sectors:ids,straddling:straddling.length,
  owners:Object.fromEntries(ids.map(id=>[id,straddling.filter(p=>p.owner===id).length])),
  canary,selection,parts:straddling},null,2));
