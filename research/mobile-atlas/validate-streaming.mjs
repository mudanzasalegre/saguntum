import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {proximityVisitor} from '../../dist/js/atlas-proximity.js';
import {atlasProfile} from '../../dist/js/atlas-render-policy.js';
registerThreeTestLoader();
const T=await import('three');
const {partitionStreets}=await import('../../dist/js/atlas-street-tiles.js');

const sites=[{id:'a',x:0,z:0},{id:'b',x:42,z:0}];
const visit=proximityVisitor();
const look=(now,x,rest=true)=>visit({now,sites,target:{x,z:0},range:80,settled:rest,hasDetail:id=>id==='a'});
assert.equal(look(0,39),undefined);
assert.equal(look(680,39,false),undefined);
assert.equal(look(1400,39),undefined);
assert.equal(look(1650,39),undefined);
assert.equal(look(2100,39),'b');
assert.equal(look(6000,24),undefined);
assert.equal(look(7200,22),undefined);
assert.equal(look(8100,158),undefined);
assert.equal(atlasProfile({width:820,height:1110,dpr:2,coarse:true,threads:4}).ceiling,2);

const grid=new T.PlaneGeometry(2000,1600,172,140);
grid.rotateX(-Math.PI/2);
const city={buildings:new T.Group(),roads:new T.Group()};
const mesh=new T.Mesh(grid,new T.MeshStandardMaterial());
const animated=grid.clone();
animated.attributes.position.setUsage(T.DynamicDrawUsage);
city.buildings.add(mesh);
city.roads.add(new T.Mesh(animated));
const blocks=partitionStreets(city);
assert(blocks>1&&blocks<=49);
assert.equal(city.roads.children[0].geometry,animated);
function triangles(g,set){
 const idx=g.index.array;
 for(let i=0;i<idx.length;i+=3)set.push(idx[i]+'/'+idx[i+1]+'/'+idx[i+2]);
}
const original=[],result=[];
triangles(grid,original);
const v=new T.Vector3();
mesh.traverse(o=>{
 const g=o.geometry;
 assert.equal(o.material,mesh.material);
 for(const [name,attr] of Object.entries(grid.attributes))assert.equal(g.attributes[name],attr);
 triangles(g,result);
 for(const index of g.index.array){
  v.fromBufferAttribute(g.attributes.position,index);
  assert(g.boundingBox.containsPoint(v));
  assert(v.distanceTo(g.boundingSphere.center)<=g.boundingSphere.radius+1e-5);
 }
});
assert.deepEqual(original.sort(),result.sort());
console.log('PASS proximity, tablet resolution,',blocks,'blocks with',result.length,'unchanged triangles');
