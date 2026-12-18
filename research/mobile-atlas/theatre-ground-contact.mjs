// Historic floor versus rendered terrain, using the shipped Sagunto data.
// Run with Node 24+: node research/mobile-atlas/theatre-ground-contact.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import {gunzipSync} from 'node:zlib';
import * as T from '../../dist/assets/vendor/three.core.js';
import {project as simulator,terrainSampler} from '../../dist/js/territory-coordinates.js';
import {createPreReformTheatre} from '../../dist/js/theatre-pre-reform-assembly.js';
import {preReformTerritoryGround} from '../../dist/js/theatre-pre-reform-sim-ground.js';
import {preReformAtlasGround} from '../../dist/js/theatre-pre-reform-atlas-ground.js';
import {caveaContactSurface,buildGroundContact} from '../../dist/js/theatre-pre-reform-contact.js';
registerHooks({resolve(s,c,next){return s==='three'
 ?{url:new URL('../../dist/assets/vendor/three.module.js',import.meta.url).href,shortCircuit:true}
 :next(s,c);}});
const {createHeightSampler,buildTerrainGeometry}=await import('../../dist/js/terrain.js');
const root=new URL('../../dist/assets/',import.meta.url);
const file=name=>fs.readFileSync(new URL(name,root));
const json=name=>JSON.parse(file(name));
const DEM=json('data/elevation.json'),atlasHeight=createHeightSampler(DEM),model=json('territory/world.json');
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)});
const readGrid=g=>grid(g,file('territory/'+g.heights));
const sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const detail=grid(sagunto,gunzipSync(file('territory/'+sagunto.file)));
for(let j=0;j<detail.height;j++)for(let k=j*detail.width+1,end=(j+1)*detail.width;k<end;k++)detail.data[k]+=detail.data[k-1];
const simulatorHeight=terrainSampler({base:readGrid(model.terrain),detail:readGrid(model.terrain.detail),regional:[detail]});
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const down=new T.Vector3(0,-1,0),ray=new T.Raycaster();
const round=x=>+x.toFixed(5);

// Guardrail on the intervention: deep apparent collisions need a fresh
// source, not a crop of the hillside merely to match interpretive meshes.
const isolated=buildGroundContact([{pa:[[0,0],[1,0],[0,1]],level:10,maximumAllowed:.65}]);
const verts=[0,12,0,1,12,0,0,12,1];
assert.equal(isolated.fit(verts,[0,1,2]).vertices,0);
assert.deepEqual(verts,[0,12,0,1,12,0,0,12,1]);
for(const [visor,project,height] of [['Atlas',atlas,atlasHeight],['Simulador',simulator,simulatorHeight]]){
 const historical=createPreReformTheatre({project,heightAt:height});
 const cavea=historical.sheet.children.find(m=>m.name.includes('perfiles provisionales de cávea'));
 const floors=cavea.children.filter(m=>m.userData.historicalGroundContact);
 const saved=floors.map(f=>f.geometry.attributes.position.array.slice());
 const earlier={...historical,fitCaveaTerrain:caveaContactSurface(cavea,{includeOuter:false}).fit};
 const isAtlas=visor==='Atlas';
 const shared=isAtlas?new T.Mesh(buildTerrainGeometry(DEM,height,[],{outerStep:14}).geometry,new T.MeshStandardMaterial()):null;
 const savedVerts=shared?.geometry.attributes.position.array.slice(),savedIndex=shared?.geometry.index.array.slice();
 const make=old=>isAtlas?preReformAtlasGround(shared,old,{project,sampleRaw:height})
  :preReformTerritoryGround(old,height,{map:new T.Texture()});
 const previous=make(earlier),next=make(historical),A=previous.patch??previous.mesh,B=next.patch??next.mesh;
 assert.deepEqual(A.geometry.index.array,B.geometry.index.array);
 assert.deepEqual(A.geometry.attributes.uv.array,B.geometry.attributes.uv.array);
 const pa=A.geometry.attributes.position,pb=B.geometry.attributes.position;
 const stats={visor,shifted:0,maxCut:0,flank:{hits:0,fixed:0,largest:0},annular:{hits:0,fixed:0,largest:0}};
 for(let i=0;i<pa.count;i++){
  assert.equal(pa.getX(i),pb.getX(i));assert.equal(pa.getZ(i),pb.getZ(i));
  const drop=pa.getY(i)-pb.getY(i);assert(drop>=0&&drop<.6505);
  if(!drop)continue;
  const local=historical.sheet.worldToLocal(new T.Vector3(pa.getX(i),pa.getY(i),pa.getZ(i)));
  assert(local.z>=-.8&&Math.hypot(local.x,local.z)<41.2, 'terrain that does not share a seating triangle moved');
  stats.shifted++;stats.maxCut=Math.max(stats.maxCut,drop);
 }
 A.updateMatrixWorld(true);B.updateMatrixWorld(true);
 const check=(points,kind,stats)=>{
  for(const [x,z] of points){
   ray.set(historical.sheet.localToWorld(new T.Vector3(x,43,z)),down);
   const p=ray.intersectObjects(floors)[0];if(p?.object?.userData.historicalGroundContact!==kind)continue;
   const a=ray.intersectObject(A)[0],b=ray.intersectObject(B)[0];
   assert(a&&b);const before=a.point.y-p.point.y,after=b.point.y-p.point.y;
   stats.hits++;assert(after<=before+.00003);
   if(before>.025){stats.largest=Math.max(stats.largest,before);assert(after<=.005,'known local overlap survives');stats.fixed++;}
  }
  stats.largest=round(stats.largest);
 };
 // Matched unchanging points extracted from the project position of the
 // two joins, not selected from independent changes to the mesh.
 const line=(x,z,m,n)=>Array.from({length:m*n},(_,i)=>[x+i%m*.30,z+Math.floor(i/m)*.30]);
 check(line(23.3,3.8,24,17),'seating',stats.flank);
 check(line(-15.4,32.2,28,21),'annular-landing',stats.annular);
 assert(stats.flank.fixed>=8&&stats.flank.largest>.35, JSON.stringify(stats));
 if(isAtlas)assert(stats.annular.fixed>=8&&stats.annular.largest>.24,JSON.stringify(stats));
 else assert(stats.annular.fixed<=2&&stats.annular.largest<.15); // nearly all visible already
 assert(stats.shifted>30);
 assert(floors.every((f,i)=>f.geometry.attributes.position.array.every((v,n)=>v===saved[i][n])));
 if(shared){
  const before=shared.geometry;
  next.setEnabled(true);assert(shared.geometry!==before);
  next.setEnabled(false);assert.equal(shared.geometry,before);
  assert.deepEqual(before.attributes.position.array,savedVerts);
  assert.deepEqual(before.index.array,savedIndex);
 }else assert.deepEqual(previous.contextCut,next.contextCut);
 stats.maxCut=round(stats.maxCut);
 console.log(JSON.stringify(stats));
 previous.dispose();next.dispose();
}
