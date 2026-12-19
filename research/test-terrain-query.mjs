import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const {buildTerrainGeometry}=await import('../dist/js/terrain.js');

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
