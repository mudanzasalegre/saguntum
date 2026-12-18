import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {project,terrainSampler} from '../dist/js/territory-coordinates.js';
import {createCoastPier} from '../dist/js/coast-pier.js';
const terr=new URL('../dist/assets/territory/',import.meta.url);
const read=name=>readFileSync(new URL(name,terr));
const cast=b=>new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
const meta=JSON.parse(read('world.json')).terrain;
const coarse=m=>({...m,data:cast(read(m.heights))});
const regional=JSON.parse(read('atlas-relief/index.json')).map(m=>{
 const z=read(m.file), data=cast(z[0]===31&&z[1]===139?gunzipSync(z):z);
 for(let j=0;j<m.height;j++)for(let k=j*m.width+1,end=(j+1)*m.width;k<end;k++)data[k]+=data[k-1];
 return {...m,data};
});
const sample=terrainSampler({base:coarse(meta),detail:coarse(meta.detail),regional});
const coast=JSON.parse(readFileSync(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const made=createCoastPier({heightAt:sample,project,data:coast}),p=made.sites['pantalan-paseo'];
made.group.updateMatrixWorld(true);
const step=p.currentGroup.children.find(o=>o.userData.component==='escalera-mar'&&o.userData.materialKind==='edge');
const rocks=p.currentGroup.children.find(o=>o.userData.component==='escollera'&&o.userData.materialKind==='rock');
const metrics=[];
for(let i=0;i<111;i++){
 const t=(i+.41)/111,s=113.72+(108.06-113.72)*t,c=-10.07+(-22.82+10.07)*t;
 for(const k of [-.62,0,.62]){
  const off=.915*k, v=-.406*k;
  const from=p.group.localToWorld(new THREE.Vector3(s+off,25,c+v));
  const ray=new THREE.Raycaster(from,new THREE.Vector3(0,-1,0));
  const tread=ray.intersectObject(step,false)[0]?.point.y;
  const rock=ray.intersectObject(rocks,false)[0]?.point.y;
  assert.ok(Number.isFinite(tread));
  assert.ok(!Number.isFinite(rock)||tread>rock,'Rock blocks stair t='+t+', offset='+k);
  const contact=sample(from.x,from.z);
  metrics.push([t,k,tread-contact]);
 }
}
console.log('N:',metrics.length,'Minimum tread clearance relative to visible base:',Math.min(...metrics.map(q=>q[2])), 'Foot:',metrics.slice(-3));
assert.ok(Math.min(...metrics.map(q=>q[2]))>=.02,'Tread occluded by local terrain');
made.dispose();
