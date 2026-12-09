import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../../dist/assets/vendor/three.module.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {BON_SUCCES_SIDEWALK,bonSuccesAtlasSidewalkGeometry}=await import('../../dist/js/sagunto-bon-succes-sidewalk.js');

const projectUtm=(x,z)=>({x,z});
const ground=(x,z)=>50+.009*(x-3155)-.034*(z+775);
const options={T,projectUtm,heightAt:ground};
const local=([e,n])=>[e-730000,4395000-n];
const area=r=>.5*Math.abs(r.reduce((a,[x,z],i)=>{
 const [e,n]=r[(i+1)%r.length];return a+x*n-z*e;
},0));
const inside=(r,x,z)=>r.reduce((inside,[a,b],i)=>{
 const [c,d]=r[(i+1)%r.length];
 return (b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b)?!inside:inside;
},false);
const network=JSON.parse(readFileSync(new URL('../../dist/assets/network/index.json',import.meta.url)));
const [ox,oz]=network.tiles.find(t=>t.id==='3_-1').bounds;
const [bands]=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/assets/territory/street-fronts/3_-1.bin',import.meta.url))));
const ring=bands.find(p=>p[0].some((v,i)=>i%2===0&&v===1567&&p[0][i+1]===2244))[0];
const source=Array.from({length:ring.length/2},(_,i)=>[ox+ring[2*i]*.1,oz+ring[2*i+1]*.1]);

test('Bon Succés: Atlas paving stays inside the same verified west band already used by the Simulator',()=>{
 const g=bonSuccesAtlasSidewalkGeometry(options);
 const contour=BON_SUCCES_SIDEWALK.map(local);
 const points=g.getAttribute('position'),uv=g.getAttribute('uv');
 assert.equal(points.count%3,0);
 assert.equal(uv.count,points.count);
 let total=0;
 for(let i=0;i<points.count;i+=3){
  const r=[];
  for(let j=i;j<i+3;j++){
   const x=points.getX(j),z=points.getZ(j);
   assert.ok(inside(source,x,z),JSON.stringify({j,x,z}));
   assert.ok(Math.abs(points.getY(j)-ground(x,z)-.16)<.00001);
   r.push([x,z]);
  }
  total+=area(r);
 }
 assert.ok(Math.abs(total-area(contour))<.002);
 assert.ok(total>26.3&&total<26.5);
 g.dispose();
});

test('Bon Succés surface has no geometry over the carriageway, opposite footway or missing terrain',()=>{
 const mesh=new T.Mesh(bonSuccesAtlasSidewalkGeometry(options),new T.MeshBasicMaterial({side:T.DoubleSide}));
 const hit=([e,n])=>{
  const [x,z]=local([e,n]);
  const ray=new T.Raycaster(new T.Vector3(x,53,z),new T.Vector3(0,-1,0));
  return ray.intersectObject(mesh).length>0;
 };
 for(const point of [[733154.32,4395769.37],[733155.26,4395771.65],[733156.65,4395774.36],[733159.12,4395778.42]])assert.ok(hit(point),point);
 for(const point of [[733160.35,4395774.25],[733163.18,4395777.4],[733161.60,4395783.4]])assert.equal(hit(point),false,point);
 assert.equal(bonSuccesAtlasSidewalkGeometry({...options,heightAt:()=>NaN}),null);
 assert.equal(bonSuccesAtlasSidewalkGeometry({...options,inside:(x)=>x<3158}),null);
 assert.equal(bonSuccesAtlasSidewalkGeometry({...options,projectUtm:()=>({x:NaN,z:0})}),null);
 mesh.geometry.dispose();mesh.material.dispose();
});
