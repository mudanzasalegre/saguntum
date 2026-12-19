import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const {portFronts,footprintTest}=await import('../dist/js/port-context-fronts.js');
const {windowSheet,bayUV}=await import('../dist/js/context-joinery.js');
const {pointInPolygon}=await import('../dist/js/urban-surface.js');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ring=r=>r.slice(0,r.length-(r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]?1:0)).map(q=>project(...q));
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0)/2;
const ground=(x,z)=>3.1+(x-4800)*.0015+z*.0005;
const {Vector3}=await import('three');
function verifyGeometry(context){
 const a=new Vector3(),b=new Vector3(),c=new Vector3();
 let count=0;
 context.group.traverse(o=>{
  if(!o.isMesh)return;
  const {index,attributes}=o.geometry,p=attributes.position;
  const get=i=>index?index.getX(i):i;
  for(const attr of Object.values(attributes)){
   assert.equal(attr.count,p.count);
   assert(attr.array.every(Number.isFinite));
  }
  for(let i=0;i<(index?.count??p.count);i+=3){
   a.fromBufferAttribute(p,get(i));b.fromBufferAttribute(p,get(i+1));c.fromBufferAttribute(p,get(i+2));
   assert(b.sub(a).cross(c.sub(a)).lengthSq()>=1e-13,o.name+' / '+i);
   count++;
  }
 });
 assert.equal(context.stats.triangles,count);
}

for(const key of ['gerencia','sanatorio','talleres','museo-industrial','economato','barrio','begona']){
 test('street elevations respect cadastral parts and outside access · '+key,()=>{
  const src=new URL('../dist/assets/data/'+key+'-context.json',import.meta.url);
  const contextData=JSON.parse(existsSync(src)?readFileSync(src):gunzipSync(readFileSync(new URL(src.href+'.gz'))));
  const footprintRows=[...contextData.buildings,...(contextData.sharedContext?.architectureEnvelopes||contextData.sharedContext?.buildings||[])].map(b=>({outer:ring(b.coordinates),holes:(b.holes||[]).map(ring)}));
  const insideBuilding=footprintTest(footprintRows,pointInPolygon),qa={buildingParts:[]},batches=new Map(),lids=[];
  portFronts({contextData,footprintRows,project,ground,batches,insideBuilding,qa,signedArea,face(){},flat:(k,outer,holes)=>lids.push({outer,holes})});
  assert.equal(qa.buildingParts.length,contextData.buildings.length);
  assert.deepEqual(lids,footprintRows.slice(0,contextData.buildings.length));
  const {doors,shops,garages,balconies,awnings,triangles}=qa.streetDetails;
  assert.equal(new Set(doors.map(d=>d.parent||d.id)).size,doors.length);
  for(const d of doors){
   const [x,y,z]=d.point,[u,v]=d.normal;
   assert(d.inferred);
   const fronts=batches.get('residential-window')[0].attributes;
   let door=null,nextFloor=Infinity;
   for(let i=0;i<fronts.position.count;i+=4){
    const p=fronts.position,t=fronts.uv;
    const dx=(p.getX(i)+p.getX(i+1))*.5-x,dz=(p.getZ(i)+p.getZ(i+1))*.5-z;
    if(Math.hypot(dx,dz)>.075)continue;
    const cell=Math.floor(t.getX(i)*8)+8*Math.floor(t.getY(i)*4);
    if(cell>=23&&cell<=26){
     door=p.getY(i+2);
     assert(Math.abs(p.getY(i)-y-.075)<.002);
     assert(fronts.normal.getX(i)*u+fronts.normal.getZ(i)*v>.999);
    }else if(p.getY(i)>y+1)nextFloor=Math.min(nextFloor,p.getY(i));
   }
   assert(door&&nextFloor-door>.19,d.id);
   assert(Math.abs(y-ground(x,z))<.002);
   for(const t of [.04,.52,1.32])for(const offset of [-.77,0,.77]){
    const a=x+t*u-offset*v,b=z+t*v+offset*u;
    const slow=footprintRows.some(r=>pointInPolygon(a,b,r.outer)&&!r.holes.some(h=>pointInPolygon(a,b,h)));
    assert.equal(insideBuilding(a,b),slow);
    assert(!slow,d.id);
   }
  }
  for(const group of batches.values())for(const geo of group){
   for(const attr of Object.values(geo.attributes)){
    assert.equal(attr.count,geo.attributes.position.count);
    assert(attr.array.every(Number.isFinite));
   }
   assert(geo.index.array.every(v=>v<geo.attributes.position.count));
   geo.dispose();
  }
  const windows=qa.buildingParts.reduce((a,b)=>a+b.windows,0);
  assert(windows>0&&doors.length>0);
  if(key==='begona')assert(doors.length>=23&&shops>=4&&garages>=4);
  if(key==='barrio')assert(garages>35&&shops<30);
  console.log(key,JSON.stringify({parts:lids.length,doors:doors.length,windows,shops,garages,balconies,awnings,triangles}));
 });
 test('terrain, colours, resources and all indexed triangles · '+key,async()=>{
  const src=new URL('../dist/assets/data/'+key+'-context.json',import.meta.url);
  const contextData=JSON.parse(existsSync(src)?readFileSync(src):gunzipSync(readFileSync(new URL(src.href+'.gz'))));
  const factory=Object.values(await import('../dist/js/'+key+'-context.js')).find(f=>f.name?.startsWith('create'));
  const context=factory({contextData,project,heightAt:ground});
  verifyGeometry(context);
  if(key==='gerencia'){
   const entry=context.qa.entrance,gate=contextData.gates[0];
   const path=contextData.paths.find(p=>p.id==='gerencia-path-0-0');
   assert.deepEqual(gate.coordinate,path.coordinates[0]);
   assert.deepEqual(context.focuses['gerencia-acceso'].coordinate,gate.coordinate);
   assert(entry.crossings.every(n=>n>4));
   const rails=contextData.fences.flatMap(r=>r.coordinates.map(([lon,lat])=>project(lon,lat)));
   for(const [x,z]of entry.piers){
    assert(rails.some(p=>Math.hypot(p.x-x,p.z-z)<.002));
    for(const area of contextData.surfaces.filter(r=>r.component==='gerencia-road')){
     assert(!pointInPolygon(x,z,ring(area.coordinates)));
    }
   }
   assert.equal(entry.lamps.length,2);
  }
  if(key==='begona'){
   const {kiosk,trees,circles}=context.qa.alameda;
   for(const [x,,z]of [kiosk,...trees,...circles]){
    assert(contextData.surfaces.some(s=>s.component==='begona-paving'&&pointInPolygon(x,z,ring(s.coordinates))));
   }
  }
  const initial=[...context.ownedResources.geometries];
  let release=0;
  for(const g of initial)g.addEventListener('dispose',()=>release++);
  context.bindGround((x,z)=>ground(x,z)+.3*Math.sin(z*.09));
  assert.equal(release,initial.length);
  verifyGeometry(context);
  context.setReadingMode('periods');
  context.setReadingMode('materials');
  context.group.traverse(o=>{if(o.isMesh){assert(o.material.vertexColors);assert.equal(o.material.map,o.userData.baseMap);}});
  const owned=Object.values(context.ownedResources).flat();
  for(const r of owned)r.addEventListener('dispose',()=>release++);
  context.dispose();context.dispose();
  assert.equal(release,initial.length+owned.length);
 });
}

test('light is limited to panes. The fallback cell preserves its original colour',()=>{
 const tex=windowSheet(),copy=windowSheet(),{data,width,height}=tex.image;
 assert.equal(tex.source,copy.source);
 const max=[];
 for(let i=0;i<32;i++){
  const [u,v,r,t]=bayUV(i);
  let dark=0,light=0;
  for(let y=Math.ceil(v*height);y<t*height;y++)for(let x=Math.ceil(u*width);x<r*width;x++){
   const k=(x+y*width)*4;
   if(!i)assert.equal(data[k]+data[k+1]+data[k+2],765);
   if(data[k+3])light++;else dark++;
  }
  assert(dark>0);
  if(light)max.push(i);
 }
 assert(max.length>4&&max.length<16&&!max.includes(0));
 tex.dispose();copy.dispose();
});
