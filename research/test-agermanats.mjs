import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';
import {readSector,sectorPose} from '../dist/js/atlas-sectors.js';

registerThreeTestLoader();
const T=await import('three');
const {agermanatsParts,agermanatsBoundary,createAgermanats}=await import('../dist/js/sagunto-agermanats.js');
const {utmToAtlas}=await import('../dist/js/sagunto-urban-extension.js');
const identity=(x,z)=>({x,z}),atlas=(x,z)=>atlasProject(...utmToAtlas(x,z));
test('Agermanats · las 58 partes sustituidas están en las dos hojas del Catastro',()=>{
 const parcels=['5_-3','6_-3'].flatMap(k=>JSON.parse(readFileSync('dist/assets/territory/b/'+k+'.json')).buildings);
 assert.equal(agermanatsParts.size,58);
 assert.deepEqual(parcels.map(b=>b.id).filter(k=>agermanatsParts.has(k)).sort(),[...agermanatsParts].sort());
});
test('Pirulí · paso desde el puente y desde el paseo, ocho luminarias y jardinera continua',()=>{
 const data=JSON.parse(gunzipSync(readFileSync('dist/assets/territory/streets/sagunto.bin')));
 const turn=-.212,c=Math.cos(turn),s=Math.sin(turn);
 const at=(u,v)=>[2966.12+c*u-s*v,-1226.25+s*u+c*v];
 let lamps=0;
 for(const [key,[,items]] of Object.entries(data.tiles)){
  const [x,z]=key.split('_').map(k=>Number(k)*data.step);
  for(const [type,dx,dz] of items){
   const a=x+dx/100-2966.12,b=z+dz/100+1226.25;
   if(Math.hypot(a,b)>14.67||data.items[type]==='cover')continue;
   assert.equal(data.items[type],'light-disc');
   assert.ok(Math.abs(a*c+b*s)>3.2);
   lamps++;
  }
 }
 assert.equal(lamps,8);
 for(const sign of [-1,1])for(let t=6;t<=17;t+=.156){
  for(const u of [-1,0,1])assert.ok(!agermanatsBoundary(...at(u,t*sign),.31));
 }
 for(const x of [-14,0,14])assert.ok(agermanatsBoundary(...at(x,0),.31));
});
for(const projectUtm of [identity,atlas])for(const compact of [false,true]){
 test(projectUtm.name+' · las fachadas y la isla conservan sus huecos en '+(compact?'móvil':'PC'),()=>{
  const group=createAgermanats({projectUtm,compact,heightAt:()=>0});
  const ray=new T.Raycaster(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  let total=0;
  group.traverse(o=>{
   if(!o.geometry)return;
   const g=o.geometry;
   for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
   const read=(v,i)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(i));
   for(let i=0;i<g.index.count;i+=3){
    read(a,i);read(b,i+1);read(c,i+2);
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14);
   }
   total+=g.index.count/3;
  });
  assert.ok(total<(compact?47000:70000));
  const vertical=(x,z)=>{
   const p=projectUtm(x,z);ray.set(a.set(p.x,56,p.z),b.set(0,-1,0));
   return ray.intersectObject(group).map(k=>k.point.y);
  };
  assert.ok(vertical(2965.5,-1227.5)[0]>21);
  for(const k of ['morvedre','este','sagvntvm','oeste'])assert.ok(group.children[0].children[0].userData.parts[k]>61);
  for(const p of [[2999,-1258],[3005,-1250],[2919,-1261]])assert.ok(Math.abs(vertical(...p)[0]-5.323)<.04);
  for(const p of [[2919,-1246],[2919,-1274]])assert.ok(vertical(...p)[0]>30);
  const steps=[3020,3028,3033,3038,3041,3045,3051].map(x=>vertical(x,-1258)[0]);
  for(let i=1;i<steps.length;i++)assert.ok(steps[i-1]>steps[i]+2);
  assert.ok(vertical(2928,-1245).length>=16);
  for(const p of [[3060,-1270],[2898,-1242]])assert.equal(vertical(...p).length,0);
  for(const [w,h] of [[320,568],[390,844],[667,375],[844,390],[820,1180],[1440,900]]){
   const view=readSector('#sector/agermanats');
   const {position,target,fov}=sectorPose(view,T,projectUtm,()=>0,w/h,h);
   const p=projectUtm(2966.12,-1226.25);
   const camera=new T.PerspectiveCamera(fov,w/h,.05,1600);
   camera.position.copy(position);camera.lookAt(target);camera.updateMatrixWorld();
   for(const y of [0,21.32])assert.ok(Math.abs(c.set(p.x,y,p.z).project(camera).y)<.904,w+'×'+h);
  }
 });
}
