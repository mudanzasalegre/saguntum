import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {project} from '../dist/js/territory-coordinates.js';

const root=new URL('../dist/assets/territory/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,root)));
const load=name=>JSON.parse(gunzipSync(readFileSync(new URL('aerial-buildings/'+name+'.bin',root))));

test('Sagunto supplements are real sector IDs and are never duplicated by other packages',()=>{
 const seen=new Set(),counts={};
 for(const n of ['skyline','sagunto','puerto','municipio']){
  counts[n]=0;
  for(const [sector,rows] of Object.entries(load(n))){
   const source=new Map(json('b/'+sector+'.json').buildings.map(b=>[b.id,b]));
   for(const [raw,height,tint,,loops] of rows){
    const id=raw.startsWith(':')?raw.slice(1):'cat-'+raw;
    assert.ok(!seen.has(id),'duplicated '+id);seen.add(id);counts[n]++;
    const b=source.get(id);
    assert.ok(b,'missing source '+id);
    assert.equal(height,Math.round(b.height*10));assert.equal(tint,b.roofColor?parseInt(b.roofColor.slice(1),16):-1);
    assert.ok(loops.length&&loops.every(r=>r.length>=6&&r.length%2===0&&r.every(Number.isInteger)));
   }
  }
 }
 assert.ok(counts.sagunto>=4500);
 assert.ok(load('sagunto')['6_-2'].length>=1235);
 assert.ok(readFileSync(new URL('aerial-buildings/sagunto.bin',root)).length<210000);
});
test('review checkpoints are in the real EPSG:25830 Atlas frame',()=>{
 const config=JSON.parse(readFileSync(new URL('./urban-review-checkpoints.json',import.meta.url)));
 const world=json('world.json');assert.equal(config.crs,world.crs);assert.deepEqual(config.atlas_origin_utm,world.origin);
 assert.ok(config.points.length>=7);
 for(const p of config.points){
  const {x,z}=project(...p.lon_lat);assert.ok(Math.hypot(x-p.source_xz_m[0],z-p.source_xz_m[1])<.001);
  assert.ok(world.sectors.some(s=>x>=s.bounds[0]&&x<=s.bounds[2]&&z>=s.bounds[1]&&z<=s.bounds[3]));
 }
});

test('the real Sagunto package decodes into finite drawable geometry',async()=>{
 const {aerialGeometry}=await import('../dist/js/territory-building-aerial.js');
 const w=json('world.json');
 const bytes=readFileSync(new URL(w.terrain.heights,root));
 const {terrainSampler}=await import('../dist/js/territory-coordinates.js');
 const heightAt=terrainSampler({base:{...w.terrain,data:new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)}});
 const file=readFileSync(new URL('aerial-buildings/sagunto.bin',root));
 const chunks=await aerialGeometry(new Response(file),heightAt);
 assert.equal(chunks.reduce((n,c)=>n+c.rows.length,0),6301);
 for(const c of chunks){
  assert.ok(c.position.every(Number.isFinite));
  assert.equal(c.position.length,c.normal.length);assert.equal(c.position.length,c.color.length);
  assert.ok(c.index.every(i=>i<c.position.length/3));
  assert.ok(c.rows.every(b=>b.end>b.start&&(b.end-b.start)%3===0));
 }
});

test('the aerial model retains regional facade evidence and measured roof profiles',()=>{
 const fabricBySector=new Map();
 let elevations=0,withEra=0,gables=0,planes=0;
 const areas={};
 for(const name of ['skyline','sagunto','puerto','municipio']){
  const counts=areas[name]=[0,0,0,0];
  for(const [sector,rows] of Object.entries(load(name))){
   const [sx,sz]=sector.split('_').map(Number),local=sx*500>1800&&sx*500<5600&&sz*500>-2500&&sz*500<1000;
   if(!fabricBySector.has(sector)){
    const block=Math.floor(sx/8)+'_'+Math.floor(sz/8);
    const original=JSON.parse(gunzipSync(readFileSync(new URL('building-fabric/'+block+'.bin',root))));
    fabricBySector.set(sector,new Map(original[sector].map(r=>[r[0],r])));
   }
   for(const [raw,,,,,facade,profile] of rows){
    const original=fabricBySector.get(sector).get(raw.startsWith(':')?raw.slice(1):'cat-'+raw);
    assert.ok(original);
    assert.equal(Number.isInteger(facade),true);
    assert.equal(Boolean(facade>>3),Boolean(original[4]));
    counts[0]++;
    if(facade>>3)counts[1]++;
    if(local){elevations++;if(facade>>3)withEra++;}
    assert.equal(Boolean(profile),Boolean(original[3]));
    if(profile){
     assert.deepEqual([profile[0],profile[1],profile[3]],[original[3][0],original[3][1],original[3][3]]);
     counts[profile[2]===null?3:2]++;
     if(local){if(profile[2]===null)planes++;else gables++;}
    }
   }
  }
 }
 assert.deepEqual([elevations,withEra,gables,planes],[6898,6818,51,16]);
 assert.deepEqual(areas,{skyline:[1990,1953,83,16],sagunto:[6301,6233,24,11],
   puerto:[10978,10915,309,73],municipio:[5348,5318,154,20]});
});

test('a measured aerial ridge meets both gable walls and preserves an open courtyard',async()=>{
 const {gzipSync}=await import('node:zlib');
 const {aerialGeometry}=await import('../dist/js/territory-building-aerial.js');
 // Half-metre XY: exterior 20 x 12 m, courtyard 4 x 4 m.
 const loops=[[0,0,40,0,40,24,0,24],[16,8,16,16,24,16,24,8]];
 const parcels={'0_0':[['example',110,0xc0ad98,0,loops,8,[1,0,0,.3]]]};
 const [mesh]=await aerialGeometry(new Response(gzipSync(JSON.stringify(parcels))),()=>0);
 let area=0,positive=false,negative=false;
 const wallPeaks=new Set();
 const p=i=>mesh.position.subarray(i*3,i*3+3);
 for(let t=0;t<mesh.index.length;t+=3){
  const indices=mesh.index.subarray(t,t+3),[a,b,c]=[...indices].map(p);
  const nx=mesh.normal[indices[0]*3],ny=mesh.normal[indices[0]*3+1],nz=mesh.normal[indices[0]*3+2];
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],cx=c[0]-a[0],cy=c[1]-a[1],cz=c[2]-a[2];
  const gx=by*cz-bz*cy,gy=bz*cx-bx*cz,gz=bx*cy-by*cx;
  assert.ok(nx*gx+ny*gy+nz*gz>0,'winding agrees with outward normal');
  if(ny===0){
   for(const v of [a,b,c])if(v[0]===10&&v[1]===11)wallPeaks.add(v[2]);
   continue;
  }
  assert.ok(ny>0);area+=gy/2;positive||=nx>0;negative||=nx<0;
  for(const v of [a,b,c])assert.ok(Math.abs(v[1]-(11-Math.abs(v[0]-10)*.3))<1e-5);
 }
 assert.equal(area,20*12-4*4);
 assert.ok(positive&&negative);
 assert.deepEqual([...wallPeaks].sort((a,b)=>a-b),[0,4,8,12]);
});
