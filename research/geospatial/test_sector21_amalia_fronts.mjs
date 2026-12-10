import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {amaliaDanesFront,emitAmaliaDanesFront} from '../../dist/js/sagunto-sector21-amalia-fronts.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';

const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const city=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const id5='cat-3458301YJ3935G_part1-0',id10='cat-3358415YJ3935G_part1-0';
function outline(id,view){
 if(view==='atlas')return city.buildings.find(r=>r.id===id).coordinates.slice(0,-1).map(p=>project(...p));
 return tile.buildings.find(r=>r.id===id).rings[0].map(([x,z])=>({x,z}));
}
function model(id,view,edge,min=58){
 const p=outline(id,view),a=p[edge],b=p[(edge+1)%p.length];
 const sign=Math.sign(p.reduce((s,v,i)=>{const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z;},0));
 const N=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/N,tz=(b.z-a.z)/N,nx=tz*sign,nz=-tx*sign;
 const along=(x,z)=>((x-a.x)*tx+(z-a.z)*tz)/N;
 const depth=(x,z)=>(x-a.x)*nx+(z-a.z)*nz;
 const groundAt=(x,z)=>min+along(x,z)*.78;
 const roofAt=(x,z)=>min+6.9+along(x,z)*.13;
 return {p,a,b,sign,nx,nz,along,depth,groundAt,roofAt};
}

test('Amalia selects only both exact street edges, not the corner turn or other parts',()=>{
 for(const [id,index] of [[id5,1],[id10,3]])for(const [v,i] of [['atlas',index],['territory',3]]){
  assert.equal(sector21Front(id,i,v),amaliaDanesFront(id,i,v));
  assert.equal(amaliaDanesFront(id,i,v)?.id,id);
  const hits=outline(id,v).map((_,j)=>amaliaDanesFront(id,j,v)).filter(Boolean);
  assert.equal(hits.length,1);
 }
 assert.equal(amaliaDanesFront(id5,3,'atlas'),null);
 assert.equal(amaliaDanesFront(id10,3,'calvario'),null);
 assert.equal(amaliaDanesFront('cat-3358415YJ3935G_part2-0',3,'atlas'),null);
 assert.equal(amaliaDanesFront('cat-3458301YJ3935G_part2-0',3,'territory'),null);
});

test('The arch, side lights and two gates hug the existing terrain and façade in both visors',()=>{
 for(const [id,j] of [[id5,1],[id10,3]])for(const [view,i] of [['atlas',j],['territory',3]]){
  const x=model(id,view,i),front=sector21Front(id,i,view),items=[];
  const qty=emitSector21Front({...x,front,emit:(p,c)=>items.push({p,c})});
  assert.equal(qty,items.length);
  assert.ok(qty>85,JSON.stringify({id,view,qty}));
  assert.ok(items.some(v=>v.c===(id===id10?'#a67446':'#80533b')));
  if(id===id10)assert.equal(items.filter(v=>v.c==='#3f3831'&&v.p.length===3).length,18);
  for(const {p,c} of items){
   assert.match(c,/^#[0-9a-f]{6}$/);
   for(const [px,py,pz] of p){
    assert.ok(x.along(px,pz)>=.001&&x.along(px,pz)<=.999);
    assert.ok(x.depth(px,pz)>.01&&x.depth(px,pz)<.14);
    assert.ok(py>x.groundAt(px,pz)-.26&&py<x.roofAt(px,pz));
   }
  }
 }
});

test('Unmatched orientation, distorted grade or weak geometry leaves the existing face alone',()=>{
 const front=amaliaDanesFront(id10,3,'territory'),x=model(id10,'territory',3),test=input=>{
  assert.equal(emitAmaliaDanesFront({...x,front,emit:()=>assert.fail('misapplied frontage'),...input}),0);
 };
 test({sign:-x.sign});test({b:x.a});test({roofAt:()=>60});test({groundAt:(a,b)=>58+4*x.along(a,b)});
 test({roofAt:()=>NaN});
});
