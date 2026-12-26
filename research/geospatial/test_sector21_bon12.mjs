import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const asset=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const city=asset('data/cartography.json'),tile=asset('territory/b/6_-2.json');
const parts=[1,2,3].map(i=>'cat-3259428YJ3935G_part'+i+'-0');
const faces={atlas:[[0],[],[3]],territory:[[16,0],[2],[4,0]]};
const rows=(id,v)=>v==='atlas'
 ?city.buildings.find(r=>r.id===id)?.coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.281)*111320*Math.cos(39.68*Math.PI/180),(39.68-lat)*111320])
 :tile.buildings.find(r=>r.id===id)?.rings[0];
function fixtures(viewer){
 return parts.flatMap((id,k)=>faces[viewer][k].map(i=>({id,i,viewer,r:rows(id,viewer)})));
}
function emit({id,i,viewer,r},override={}){
 const [x0,z0]=r[i],p=([x,z])=>({x,z}),ps=[];
 const sign=Math.sign(r.reduce((s,[x,z],k)=>{const [u,v]=r[(k+1)%r.length];return s+x*v-z*u;},0));
 const out=emitSector21Front({front:sector21Front(id,i,viewer),a:p(r[i]),b:p(r[(i+1)%r.length]),sign,
    groundAt:(x,z)=>53+(z-z0)*.021+(x-x0)*.005,roofAt:()=>64,...override,
    emit:(p,c)=>ps.push({p,c})});
 assert.equal(out,ps.length);
 return ps;
}
test('Bon Succés 12 is registered only to two Atlas edges and five Simulator outer edges',()=>{
 for(const [viewer,v] of Object.entries(faces))for(const [k,id] of parts.entries()){
  const ring=rows(id,viewer)??[];
  assert.deepEqual(ring.flatMap((p,i)=>sector21Front(id,i,viewer)?.key==='bon12'?[i]:[]),v[k].toSorted((a,b)=>a-b));
 }
 assert.equal(sector21Front(parts[0],17,'territory'),null); // hidden behind lower body
 assert.equal(sector21Front(parts[1],1,'territory'),null);  // not either return face
 assert.equal(sector21Front(parts[1],3,'territory'),null);
 assert.equal(sector21Front(parts[0],0,'overview'),null);
 assert.equal(sector21Front('cat-3259429YJ3935G_part3-0',5,'atlas').key,'bs14');
});
test('Facade ranges meet but do not paint the same band on overlapping building parts',()=>{
 for(const view of Object.keys(faces)){
  const rr=fixtures(view).map(({id,i,viewer})=>sector21Front(id,i,viewer)).toSorted((a,b)=>a.u0-b.u0);
  assert.equal(rr[0].u0,0);assert.equal(rr.at(-1).u1,1);
  for(let i=1;i<rr.length;i++)assert.equal(rr[i].u0,rr[i-1].u1);
 }
 const south=fixtures('territory').find(r=>r.id===parts[1]),door=fixtures('territory').find(r=>r.id===parts[2]&&r.i===4);
 assert.equal(emit(south).filter(x=>x.c==='#b8996a').length,1);
 assert.equal(fixtures('territory').filter(r=>r.id!==parts[1]).flatMap(r=>emit(r)).filter(x=>x.c==='#b8996a').length,0);
 assert.equal(emit(door).filter(x=>x.c==='#d7c6a9').length,1);
 for(const view of Object.keys(faces)){
  const balcony=fixtures(view).flatMap(r=>emit(r)).filter(x=>x.c==='#d0ccc0');
  assert.equal(balcony.length,4); // two horizontal rails clipped across two parts
 }
});
test('Uncertain input is rejected and all detail stays in the corresponding edge and below its roof',()=>{
 for(const view of Object.keys(faces))for(const f of fixtures(view)){
  const [a,b]=[f.r[f.i],f.r[(f.i+1)%f.r.length]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),got=emit(f);
  assert.ok(got.length>=50);
  for(const {p,c} of got)for(const [x,y,z] of p){
   const u=((x-a[0])*dx+(z-a[1])*dz)/L**2,d=Math.abs((x-a[0])*dz-(z-a[1])*dx)/L;
   assert.ok(u>0&&u<1&&y<64&&y>52.5&&d<.29,JSON.stringify({view,id:f.id,i:f.i,u,d,y,c}));
  }
  for(const o of [{groundAt:()=>NaN},{roofAt:()=>58},{sign:0},{b:{x:a[0],z:a[1]}}])assert.deepEqual(emit(f,o),[]);
 }
});
