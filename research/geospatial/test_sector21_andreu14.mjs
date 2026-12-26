import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {andreu14StreetGeometry} from '../../dist/js/sagunto-sector21-andreu14-front.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const get=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const city=get('data/cartography.json'),church=get('data/santa-maria-context.json'),tile=get('territory/b/6_-2.json');
const id='cat-3459230YJ3935G_part1-0';
const source=city.buildings.find(r=>r.id===id);
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const atlas=andreu14StreetGeometry(source,project);
const stock=source.coordinates.slice(0,-1).map(ll=>project(...ll));
const sim=tile.buildings.find(r=>r.id===id).rings[0].map(([x,z])=>({x,z}));
const sign=r=>Math.sign(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p.x*q.z-p.z*q.x;},0));
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p.x*q.z-p.z*q.x;},0))/2;
const cases=[['atlas-street-body',1,atlas.p,atlas.roofAt],['territory',0,sim,()=>65]];
function render([viewer,i,ring,roofAt],args={}){
 const ps=[],a=ring[i],b=ring[(i+1)%ring.length],front=sector21Front(id,i,viewer);
 const floor=viewer==='territory'?56:54.3;
 const n=emitSector21Front({front,a,b,roofAt,groundAt:(_x,z)=>floor+(z-a.z)*.035,
   sign:sign(ring),...args,emit:(p,c)=>ps.push({p,c})});
 assert.equal(n,ps.length);
 return ps;
}
test('Andreu 14 restores only the forward body, retaining both original street corners',()=>{
 assert.ok(atlas);
 assert.equal(atlas.p.length,4);
 assert.deepEqual(atlas.p.slice(0,3),stock.slice(4,7));
 assert.ok(Math.abs(area(atlas.p)-27.05)<.09);
 assert.ok(area(stock)-area(atlas.p)>11);
 assert.ok(atlas.p.every(p=>p.x>-118.94));
 const rear=church.buildings.find(r=>r.id==='cat-3459233YJ3935G_part1-0');
 assert.ok(Math.max(...rear.coordinates.map(v=>project(...v).x))<Math.min(...atlas.p.map(v=>v.x)));
 assert.equal(andreu14StreetGeometry({...source,holes:[source.coordinates]},project),null);
 assert.equal(andreu14StreetGeometry({...source,coordinates:source.coordinates.toReversed()},project),null);
 assert.equal(andreu14StreetGeometry({...source,id:'other'},project),null);
 assert.equal(andreu14StreetGeometry(source,()=>({x:0,z:0})),null);
});
test('historical roof plane falls towards Andreu and cannot be selected as the old full edge',()=>{
 const zs=atlas.p.map(q=>atlas.roofAt(q.x,q.z));
 assert.ok(zs.every((z,i)=>Math.abs(z-[64.621,62.520,62.656,64.430][i])<.006),JSON.stringify(zs));
 assert.ok(Math.min(zs[0],zs[3])-Math.max(zs[1],zs[2])>1.75);
 assert.equal(sector21Front(id,5,'atlas'),null);
 assert.equal(sector21Front(id,0,'overview'),null);
 const [ax,si]=cases;
 for(const [v,i,ring] of [ax,si]){
  for(let j=0;j<ring.length;j++)assert.equal(sector21Front(id,j,v)?.key??null,j===i?'andreu14':null);
  for(const other of ['cat-3459231YJ3935G_part1-0','cat-3459229YJ3935G_part2-0'])assert.equal(sector21Front(other,i,v),null);
 }
});
test('closed ashlar arch, balcony and separate framed opening stay on the selected exterior',()=>{
 for(const item of cases){
  const [,i,ring,roofAt]=item,A=ring[i],B=ring[(i+1)%ring.length],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz);
  const ps=render(item);
  assert.equal(ps.filter(p=>p.c==='#755838').length,12);
  assert.equal(ps.filter(p=>p.c==='#9b9182').length,8);
  assert.equal(ps.filter(p=>p.c==='#504b43').length,13);
  for(const {p,c} of ps)for(const [x,y,z] of p){
   const f=((x-A.x)*dx+(z-A.z)*dz)/L**2,d=Math.abs((x-A.x)*dz-(z-A.z)*dx)/L;
   assert.ok(f>0&&f<1&&y<roofAt(x,z)+.12&&y>53.9&&d<.364,JSON.stringify({f,y,d,c}));
  }
  for(const override of [{sign:-sign(ring)},{roofAt:()=>60.5},{groundAt:()=>NaN},{b:A}])assert.deepEqual(render(item,override),[]);
 }
});
