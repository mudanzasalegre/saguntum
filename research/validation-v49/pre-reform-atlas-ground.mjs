import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {preReformAtlasGround} from '../../dist/js/theatre-pre-reform-atlas-ground.js';
const g=new T.PlaneGeometry(200,190,101,95);g.rotateX(-Math.PI/2);
const originalPositions=[...g.attributes.position.array],originalIndex=[...g.index.array];
const m=new T.Mesh(g,new T.MeshStandardMaterial()),s=new T.Group();s.add(m);
const v=preReformAtlasGround(m,{root:{position:{x:0,z:0}},surfaceHeight:(x,z,y)=>x*x+z*z<40**2?y-2:y});
assert.strictEqual(v.counts.far+v.counts.near,originalIndex.length/3);
assert.strictEqual(m.geometry,g);assert.strictEqual(v.patch.visible,false);
v.setEnabled(true);
assert.notStrictEqual(m.geometry,g);assert.strictEqual(v.patch.visible,true);
const hit=(mesh,x,z)=>new T.Raycaster(new T.Vector3(x,10,z),new T.Vector3(0,-1,0)).intersectObject(mesh);
assert.equal(hit(m,0,0).length,0);assert(hit(v.patch,0,0).length>0);
assert(Math.abs(hit(v.patch,0,0)[0].point.y+2)<1e-4);
assert(hit(m,80,0).length>0);assert.equal(hit(v.patch,80,0).length,0);
v.setEnabled(false);assert.strictEqual(m.geometry,g);assert.deepEqual([...g.attributes.position.array],originalPositions);assert.deepEqual([...g.index.array],originalIndex);
v.dispose();assert.strictEqual(s.children.length,1);
console.log(JSON.stringify({pass:true,partition:v.counts,terrainRestoredExactly:true}))
