import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const {buildTerrainGeometry,createTerrain}=await import('../dist/js/terrain.js');

const shape={cx:9,cz:5,rx:35,rz:30};
const data={width:141,height:121,bounds:{minX:-26,maxX:44,minZ:-25,maxZ:35}};
const height=(x,z)=>3.1249+.73*Math.sin(x/4)+.47*Math.cos(z/7);
const flat=[[-8,2],[-1,-6],[2,4],[-3,5]].map(([x,z])=>({x,z}));
const slope=flat.map(({x,z})=>({x:x+6,z:z+1}));
const patches=[{polygon:flat,height:2.1},{polygon:slope,height:1.9,heightAt:(x,z)=>1.9-.04*x+.12*z}];
let n=0;
for(const step of [1.5,2.5,4,9]){
 const options={shape,coreStep:step,outerStep:7,core:{minX:-7,maxX:18,minZ:-21,maxZ:26},
  localDetail:[{minX:-19,maxX:-10,minZ:0,maxZ:12,step:.63},{minX:8,maxX:20,minZ:5,maxZ:23,step:.41}]};
 const drawn=buildTerrainGeometry(data,height,patches,options);
 const lookup=buildTerrainGeometry(data,height,patches,{...options,queryOnly:true});
 assert(!lookup.geometry);
 assert(drawn.geometry.userData.locallyRefinedCells>0);
 assert(drawn.geometry.userData.foundationAdjustment.adjustedVertices>0);
 const {position,normal,uv}=drawn.geometry.attributes;
 assert.equal(position.count,normal.count);
 assert.equal(position.count,uv.count);
 assert(drawn.geometry.index.array.every(v=>v>=0&&v<position.count));
 for(const {x,y,z} of drawn.border){
  assert(Number.isFinite(y));
  assert(Math.abs(((x-shape.cx)/shape.rx)**2+((z-shape.cz)/shape.rz)**2-1)<1e-8);
 }
 for(let row=0;row<151;row++)for(let col=0;col<161;col++){
  const x=col/2-31,z=row/2-33;
  assert.equal(lookup.meshHeightAt(x,z),drawn.meshHeightAt(x,z));
  n++;
 }
 drawn.geometry.dispose();
}
console.log('PASS',n,'terrain queries, graded and level foundations, ellipse edges and local subdivisions');

// Compare the staged surface to independent full builds. Baking in even a
// Float32 rounding or a foundation cap before grade() changes this fixture.
for(const overlay of [null,{detail:{minX:10,maxX:21,minZ:-8,maxZ:6,step:.66},grade:(x,z,y)=>y+.08*Math.sin(z-2*x)}]){
 const localSurface={detail:{minX:-18,maxX:3,minZ:-12,maxZ:12,step:.5},grade:(x,z,y)=>y*.87-.2,overlay};
 const options={shape,coreStep:2.5,outerStep:7},renderer={capabilities:{maxTextureSize:64,getMaxAnisotropy:()=>1}};
 const direct=buildTerrainGeometry(data,height,patches,options);
 const localDetail=[localSurface.detail];
 const local=buildTerrainGeometry(data,(x,z)=>localSurface.grade(x,z,height(x,z)),patches,{...options,localDetail});
 const expected=overlay?buildTerrainGeometry(data,(x,z)=>overlay.grade(x,z,local.meshHeightAt(x,z)),patches,
   {...options,localDetail:[...localDetail,overlay.detail]}):local;
 let visits=0;
 const actual=await createTerrain({data,shape,meshOptions:options,renderer,patches,localSurface,
   heightAt:(x,z)=>{if(x===24&&z===0)visits++;return height(x,z);},photoCanvas:()=>({width:1,height:1})});
 assert.equal(visits,1,'Sample the shared regular vertex only once');
 for(const name of ['position','normal','uv'])
  assert.deepEqual(actual.mesh.geometry.attributes[name].array,expected.geometry.attributes[name].array);
 assert.deepEqual(actual.mesh.geometry.index.array,expected.geometry.index.array);
 assert.deepEqual(actual.border,expected.border);
 for(let x=-28;x<46;x+=.75)for(let z=-27;z<35;z+=.75){
  assert.equal(actual.architectureHeightAt(x,z),direct.meshHeightAt(x,z));
  assert.equal(actual.meshHeightAt(x,z),expected.meshHeightAt(x,z));
 }
 actual.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 actual.photo.dispose();
 for(const g of new Set([direct.geometry,local.geometry,expected.geometry]))g.dispose();
}
console.log('PASS exact staged terrain, heights, edges and triangle order with and without overlay');
