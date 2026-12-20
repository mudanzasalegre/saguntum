import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {outerWater,outerLand,distantBlocks}=await import('../dist/js/atlas-backdrop.js');
const {terrainSampler,utmToAtlas,insideRing}=await import('../dist/js/territory-coordinates.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const {createLandscapeWaterMask}=await import('../dist/js/landscape-environment.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../dist/js/terrain.js');
const {seaAreas}=await import('../dist/js/puerto-mar-data.js');
const {portShape,portMeshOptions}=await import('../dist/js/port.js');
const {coastShape,coastMeshOptions}=await import('../dist/js/coast.js');
const source=name=>JSON.parse(file('dist/assets/data/'+name+'.json'));
const bytes=name=>file('dist/assets/territory/'+name);
const ground=JSON.parse(bytes('world.json'));
const horizons=JSON.parse(unpack(bytes('coastal-horizons.bin')));
const base=ground.terrain;
const grade=terrainSampler({base:{...base,data:new Int16Array(Uint8Array.from(bytes(base.heights)).buffer)}});
const {isWater}=createLandscapeWaterMask({surfaces:ground.water.map(p=>({...p,levelM:.08}))},(x,z)=>({x,z}));
const map={bounds:base.bounds,grade,isWater};

test('The continuous view preserves all five local waterlines, jetties and islands',()=>{
 const shapes={puerto:portShape,coast:coastShape};
 const specs=source('landscape-regions');
 for(const [name,polygons]of Object.entries(horizons)){
   const s=shapes[name]||specs[name].shape;
   const local=name==='puerto'?seaAreas:name==='coast'?source('coast-water').polygons:source(name+'-water').surfaces.filter(p=>p.kind==='sea');
   const mask=createLandscapeWaterMask({surfaces:local.map(p=>({...p,levelM:.08}))},project);
   const area=outerWater(polygons);
   assert.ok(area.attributes.position.array.every(Number.isFinite));
   assert.ok(area.index.count/3>500);
   const [[rim]]=polygons;
   assert.ok(Math.max(...rim.map(p=>p[0]))>39000);
   for(const p of mask.surfaces){
     for(const a of p.outer){
       if(Math.hypot((a.x-s.cx)/s.rx,(a.z-s.cz)/s.rz)>.999)continue;
       for(const dx of [-.31,.31])for(const dz of [-.29,.29]){
         const x=a.x+dx,z=a.z+dz;
         if(Math.hypot((x-s.cx)/s.rx,(z-s.cz)/s.rz)>.9992)continue;
         const wet=polygons.some(([r,...holes])=>insideRing(x,z,r)&&!holes.some(h=>insideRing(x,z,h)));
         assert.equal(wet,mask.isWater(x,z),name+' '+x+','+z);
       }
     }
   }
 }
});

test('The first row of the surrounding relief is shared exactly with each original terrain vertex',()=>{
 for(const [data,options]of [[JSON.parse(unpack(file('dist/assets/data/coast-elevation.json.gz'))),coastMeshOptions],
      [JSON.parse(unpack(file('dist/assets/data/port-elevation.json.gz'))),portMeshOptions]]){
   const terrain=buildTerrainGeometry(data,createHeightSampler(data),[],options);
   const count=terrain.border.length;
   for(const compact of [true,false]){
     const g=outerLand({terrain:{...terrain,shape:options.shape},source:map,compact});
     const p=g.attributes.position;
     for(let i=0;i<count;i++){
       const {x,y,z}=terrain.border[i];
       assert.deepEqual([p.getX(i),p.getY(i),p.getZ(i)],[x,y,z].map(Math.fround));
     }
     assert.ok(p.array.every(Number.isFinite));
     assert.ok(g.attributes.normal.array.every(Number.isFinite));
     assert.ok(g.index.count/3<100000);
   }
 }
});

test('The skyline seen from the Pantalán stays outside Costa and the building mask has priority',()=>{
 const records=JSON.parse(unpack(bytes('aerial-buildings/puerto.bin')));
 const opts={area:'puerto',project,shape:coastShape,source:map,occupied:new Set(),compact:false,night:{value:0}};
 const results=distantBlocks({...opts,records});
 assert.ok(results.reduce((n,m)=>n+m.userData.partCount,0)>6100);
 const box=new T.Box3();
 for(const mesh of results){
   assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
   box.expandByObject(mesh);
   const p=mesh.geometry.attributes.position,s=coastShape;
   for(let i=0;i<p.count;i++)assert.ok(Math.hypot((p.getX(i)-s.cx)/s.rx,(p.getZ(i)-s.cz)/s.rz)>1);
 }
 const w=project(...utmToAtlas(8700,1100));
 assert.ok(box.containsPoint(new T.Vector3(w.x,7,w.z)));
 const key='17_2',row=records[key].find(([name,h])=>h>115&&!name.startsWith(':'));
 opts.occupied.add('cat-'+row[0]);
 assert.equal(distantBlocks({...opts,records:{[key]:[row]}}).length,0);
});
