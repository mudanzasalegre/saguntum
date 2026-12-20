import test from 'node:test';
import assert from 'node:assert/strict';
import {readDocument} from '../site-pack/read.mjs';
import {addCastell38Facade,CASTELL_38_ID} from '../../dist/js/sagunto-castell38-facade.js';

const model=readDocument(new URL('../../dist/assets/data/juderia-context.json',import.meta.url));
const record=model.buildings.find(r=>r.id===CASTELL_38_ID);
const project=([lon,lat])=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const wall=(a,c)=>{
 const dx=c.x-a.x,dz=c.z-a.z,length=Math.hypot(dx,dz);
 return {id:record.id,a,c,nx:dz/length,nz:-dx/length,eave:55,ground:()=>50,length};
};
const collect=()=>{
 const parts=[];
 return {parts,quad:(kind,...args)=>parts.push({kind,v:args.slice(0,4)}),
  triangle:(kind,...args)=>parts.push({kind,v:args.slice(0,3)})};
};

test('applies to exactly the east edge of the registered Castell 38 part',()=>{
 const points=record.coordinates.slice(0,-1).map(project);
 assert.equal(model.excludedBuildingIds.includes(CASTELL_38_ID),true);
 assert.deepEqual(points.map((a,i)=>addCastell38Facade(collect(),wall(a,points[(i+1)%points.length]))),[false,false,false,true]);
 const face=wall(points[3],points[0]),neighbor=collect();
 assert.equal(addCastell38Facade(neighbor,{...face,id:'cat-3557913YJ3935H_part2-0'}),false);
 assert.equal(addCastell38Facade(neighbor,{...face,id:'cat-3557912YJ3935H_part2-0'}),false);
 assert.equal(neighbor.parts.length,0);
});

test('draws one arch, a grille and two openings, all finite and inside the facade',()=>{
 const a=project(record.coordinates[3]),c=project(record.coordinates[0]),face=wall(a,c),b=collect();
 assert.equal(addCastell38Facade(b,face),true);
 assert.equal(b.parts.filter(o=>o.kind==='wood'&&o.v.length===3).length,16);
 assert.equal(b.parts.filter(o=>o.kind==='glass').length,2);
 assert.equal(b.parts.filter(o=>o.kind==='iron').length,82);
 for(const {v} of b.parts)for(const [x,y,z] of v){
  assert.ok([x,y,z].every(Number.isFinite));
  assert.ok(y<face.eave);
  const u=((x-a.x)*(c.x-a.x)+(z-a.z)*(c.z-a.z))/face.length**2;
  assert.ok(u>0&&u<1);
 }
 const bad=collect();
 assert.equal(addCastell38Facade(bad,{...face,eave:51}),false);
 assert.equal(bad.parts.length,0);
});
