/** Regression for the beam visible in FORTMED fig. 10. Run with Node; no DOM, no network. */
import * as T from '../dist/assets/vendor/three.module.js';
import {ALMENARA_SPEC,buildAlmenara} from '../dist/js/castle-almenara.js';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const build=(detail,yaw,construct=buildAlmenara,assertRails=true)=>{
 const g={...ALMENARA_SPEC,x:32,z:-75,base:133,yaw, floorAt:(_u,v)=>133+Math.min(1,Math.max(0,-v/6.4))*.55};
 const rails=[], floor=[], nonLeaf=[],qa={features:[],portals:[],surfaces:[]};
 const check=(key,payload)=>{if(!key.endsWith('|gate-timber'))nonLeaf.push([key,hash(payload)]);if(key.includes('|almenara-suelo|'))floor.push(payload);};
 const batch={box:(k,...args)=>check(k,args),raw:(k,p,t)=>check(k,[p,t]),geometry:(k,geo,m,tint)=>{
   const p=geo.attributes.position,uv=geo.attributes.castleSurfaceUv;
   check(k,[Array.from(p.array),Array.from(m.elements),tint]);
   if(!k.endsWith('|gate-timber')||!uv)return;
   assert.equal(uv.count,p.count);
   const coords=new T.Box3().setFromBufferAttribute(p),span=coords.getSize(new T.Vector3()),cx=coords.getCenter(new T.Vector3());
   assert(span.z>span.y*5,'beam spans the boards rather than running vertically');
   assert(Math.abs(span.z-(.895-.108)*1.31)<1e-5);
   const tri=geo.index.array;
   for(let i=0;i<tri.length;i+=3){const [a,b,c]=tri.subarray(i,i+3);const u=j=>uv.getX(j),v=j=>uv.getY(j);
    assert(Math.abs((u(b)-u(a))*(v(c)-v(a))-(u(c)-u(a))*(v(b)-v(a)))>1e-6,'degenerate grain mapping on a face');}
   const face=[];
   for(let i=0;i<p.count;i++)if(geo.attributes.normal.getX(i)>.99)face.push([p.getY(i),p.getZ(i),uv.getX(i),uv.getY(i)]);
   const low=face.filter(a=>Math.abs(a[0]-coords.min.y)<.00001);
   assert.equal(low.length,2);assert(Math.abs(low[0][2]-low[1][2])<1e-6&&Math.abs(low[0][3]-low[1][3])>.3,'front grain does not follow the horizontal rail');
   rails.push({y:cx.y,height:span.y,width:span.z,depth:span.x,upper:coords.max.y});}};
 const r=construct({THREE:T,batch,keyFor:(...args)=>args.join('|'),g,heightAt:()=>133,qa,stats:{gates:[]},detail});
 if(assertRails)assert.equal(rails.length,2);
 rails.sort((a,b)=>a.y-b.y);if(assertRails)assert(rails[0].y<.9&&rails[1].y>2.9);
 assert.equal(qa.portals.length,1);assert.equal(r.walkCenterline.length,11);assert.equal(r.walkWidth,2.25);assert.equal(r.rearExit.width,2.72);
 return {rails,nonLeaf:hash(nonLeaf),floor:hash(floor),walk:hash(r.walkCenterline)};};
// Optional: compare to the unmodified file captured from a git ref (not an external URL).
const before=process.argv[2]&&await (async()=>{
 const fs=await import('node:fs/promises');
 const spec=await fs.readFile(process.argv[2],'utf8');
 const dep=new URL('../dist/js/castle-almenara-rear-brick.js',import.meta.url).href;
 return (await import('data:text/javascript;base64,'+Buffer.from(spec.replace('./castle-almenara-rear-brick.js',dep)).toString('base64'))).buildAlmenara;
})();
for(const yaw of[0,-1.30500565])for(const detail of['context','full']){
 const after=build(detail,yaw);
 if(before){const original=build(detail,yaw,before,false);
  for(const field of['nonLeaf','floor','walk'])assert.equal(after[field],original[field],field+' changed');}
 console.log(JSON.stringify({yaw,detail,...after}));
}
