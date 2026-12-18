// Run with Node 24. Optional argument: an untouched castle-san-fernando.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('../dist/assets/vendor/three.module.js');
const {buildSanFernando}=await import('../dist/js/castle-san-fernando.js');
const {createHeightSampler}=await import('../dist/js/terrain.js');
const {createCastleGround}=await import('../dist/js/castle-ground.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const read=f=>JSON.parse(fs.readFileSync(new URL('../dist/assets/data/'+f,import.meta.url)));
const heightAt=createCastleGround({project,heightAt:createHeightSampler(read('elevation.json'))}).sample;
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const name='san-fernando-cubierta-zocalo-este';
const oldFile=process.argv[2];
const original=oldFile?await (async()=>{
 const code=fs.readFileSync(oldFile,'utf8').replace(/(['"])\.\/(castle[^'"]+)\1/g,
  (_,q,f)=>q+new URL('../dist/js/'+f,import.meta.url).href+q);
 return (await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).buildSanFernando;
})():null;
function collect(build,detail){
 const changes=[],rest=[],save=(k,v)=>(k.includes(name)?changes:rest).push([k,k.includes(name)?v:hash(v)]);
 const batch={boxGeo:new THREE.BoxGeometry(),
  box:(k,...v)=>save(k,v),raw:(k,p,t)=>save(k,[p,t]),
  geometry:(k,g,m,t)=>save(k,[Array.from(g.attributes.position.array),m.elements,t])};
 try{return {data:build({THREE,batch,project,heightAt,detail,qa:{},keyFor:(...a)=>a.join('|')}),changes,rest};}
 finally{batch.boxGeo.dispose();}
}
function distanceTo(a,c,d){
 const v=(d.x-c.x)**2+(d.z-c.z)**2;
 const t=v>0?Math.max(0,Math.min(1,((a.x-c.x)*(d.x-c.x)+(a.z-c.z)*(d.z-c.z))/v)):0;
 return Math.hypot(a.x-c.x-(d.x-c.x)*t,a.z-c.z-(d.z-c.z)*t);
}
const paths=read('cartography.json').roads.map(r=>r.coordinates.map(c=>project(...c)));
const lerp=(a,b,t)=>a+(b-a)*t;
for(const detail of ['context','full']){
 const after=collect(buildSanFernando,detail);
 assert.equal(after.changes.length,1);
 const info=after.data.cover.eastReturn,{panels,closed,interior,roofY}=after.data.cover;
 assert.equal(info.accessible,false);
 assert.equal(panels,4);assert(closed&&!interior);
 assert(roofY-info.top>1);
 const coords=after.changes[0][1][0];
 assert.equal(coords.length,108);
 for(let i=0;i<coords.length;i+=9){
  const [a,b,c]=[0,3,6].map(j=>new THREE.Vector3(...coords.slice(i+j,i+j+3)));
  assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-10);
 }
 const pts=info.coordinates.map(c=>project(...c)),heights=pts.map(p=>heightAt(p.x,p.z));
 const length=Math.hypot(pts[1].x-pts[0].x,pts[1].z-pts[0].z);
 assert(length>=1.55&&length<=1.85);
 let visibleLow=Infinity,visibleHigh=-Infinity,minCover=Infinity,minRoad=Infinity,controls=0;
 for(let a=0;a<=20;a++)for(let b=0;b<=20;b++){
  const t=a/20,s=b/20;
  const at=(x,y,z,k)=>lerp(lerp(x,y,t),lerp(z,k,t),s);
  const x=at(...pts.map(p=>p.x)),z=at(...pts.map(p=>p.z)),ground=heightAt(x,z);
  visibleLow=Math.min(visibleLow,info.top-ground);visibleHigh=Math.max(visibleHigh,info.top-ground);
  minCover=Math.min(minCover,ground-at(...heights)+.24);
  if(a%10===0&&b%10===0){
   for(const path of paths)for(let k=1;k<path.length;k++)minRoad=Math.min(minRoad,distanceTo({x,z},path[k-1],path[k]));
  }
  controls++;
 }
 assert(visibleLow>.07&&visibleHigh<.26&&minCover>.08&&minRoad>4.5);
 if(original){
  const before=collect(original,detail);assert.equal(before.changes.length,0);
  assert.deepEqual(after.rest,before.rest);
  const {eastReturn,...cover}=after.data.cover;
  assert.deepEqual({...after.data,cover},before.data);
 }
 console.log(JSON.stringify({detail,controls,triangles:coords.length/9,minCover,visibleLow,visibleHigh,minRoad,otherBatches:after.rest.length,baseline:!!original}));
}
