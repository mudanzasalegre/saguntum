import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/assets/vendor/three.core.js';
import {project,gridSampler} from '../dist/js/territory-coordinates.js';
import {createPreReformTheatre} from '../dist/js/theatre-pre-reform-assembly.js';
import {preReformAtlasGround} from '../dist/js/theatre-pre-reform-atlas-ground.js';
import {preReformTerritoryGround} from '../dist/js/theatre-pre-reform-sim-ground.js';

const read=name=>readFileSync(new URL('../dist/assets/territory/atlas-relief/'+name,import.meta.url));
const info=JSON.parse(read('index.json')).find(r=>r.region==='sagunto');
const raw=gunzipSync(read('sagunto.gz')),values=new Int16Array(info.width*info.height);
assert.equal(raw.length,2*values.length);
for(let z=0,k=0;z<info.height;z++){
 let h=0;
 for(let x=0;x<info.width;x++,k++){h+=raw.readInt16LE(k*2);values[k]=h;}
}
const heightAt=gridSampler(info,values);
const scene=createPreReformTheatre({project,heightAt});
const modelledFloor=scene.sheet.getObjectByName('Teatro anterior a 1990 · orquesta y anteplano de la escena, antes de 1990');
assert(modelledFloor?.material?.map);
const center=scene.root.position,terrain=new T.PlaneGeometry(184,184,92,92);terrain.rotateX(-Math.PI/2);
const points=terrain.attributes.position;
for(let i=0;i<points.count;i++){
 const x=points.getX(i)+Math.floor(center.x/2)*2,z=points.getZ(i)+Math.floor(center.z/2)*2;
 points.setXYZ(i,x,heightAt(x,z),z);
}
terrain.computeVertexNormals();
const original=new T.Mesh(terrain,new T.MeshStandardMaterial());
const atlas=preReformAtlasGround(original,scene,{sampleRaw:heightAt});
const simulator=preReformTerritoryGround(scene,heightAt);
let rays=0;
for(let x=-7.65;x<=7.65;x+=.66)for(let z=-6.45;z<=6.45;z+=.73){
 const origin=scene.sheet.localToWorld(new T.Vector3(x,25,z));
 const ray=new T.Raycaster(origin,new T.Vector3(0,-1,0));
 const floor=ray.intersectObject(modelledFloor,false)[0]?.point?.y;
 if(!Number.isFinite(floor))continue;
 for(const [name,mesh] of [['Atlas',atlas.patch],['Simulador',simulator.mesh]]){
  const y=ray.intersectObject(mesh,false)[0]?.point?.y;
  assert(Number.isFinite(y)&&floor-y>.005,name+' cubre el suelo histórico: '+[x,z]);
 }
 rays++;
}
assert(rays>350);
atlas.dispose();simulator.dispose();
console.log('Orchestra: '+rays+' puntos despejados en ambos terrenos históricos.');
