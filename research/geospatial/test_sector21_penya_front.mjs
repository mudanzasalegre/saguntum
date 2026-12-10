import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {penyaFront,emitPenyaFront} from '../../dist/js/sagunto-sector21-penya-front.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const read=p=>JSON.parse(readFileSync(new URL('../../dist/assets/'+p,import.meta.url)));
const id='cat-3458211YJ3935G_part1-0';
const source=read('data/berenguer-context.json'),sourceRow=source.buildings.find(b=>b.id===id);
const tile=read('territory/b/6_-2.json');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const pairs=[['berenguer',1,'west'],['berenguer',2,'east'],['territory',22,'west'],['territory',21,'east']];
function outline(view){
 if(view==='berenguer')return sourceRow.coordinates.slice(0,-1).map(p=>project(...p));
 return tile.buildings.find(r=>r.id===id).rings[0].map(([x,z])=>({x,z}));
}
function fixture(view,edge){
 const p=outline(view),a=p[edge],b=p[(edge+1)%p.length];
 const sign=Math.sign(p.reduce((s,v,i)=>{const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z;},0));
 const N=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/N,tz=(b.z-a.z)/N,nx=tz*sign,nz=-tx*sign;
 const along=(x,z)=>((x-a.x)*tx+(z-a.z)*tz)/N;
 const depth=(x,z)=>(x-a.x)*nx+(z-a.z)*nz;
 return {a,b,sign,along,depth,groundAt:(x,z)=>58+along(x,z)*.45,roofAt:()=>66};
}
test('Penya uses two sides of one body only, with the Atlas assigned to Berenguer',()=>{
 assert.ok(source.excludedBuildingIds.includes(id));
 assert.equal(sourceRow.contextComponent,'berenguer-entorno');
 for(const [view,i,part] of pairs){
  assert.equal(penyaFront(id,i,view)?.part,part);
  assert.equal(sector21Front(id,i,view),penyaFront(id,i,view));
  assert.equal(outline(view).filter((_,j)=>penyaFront(id,j,view)).length,2);
  assert.equal(penyaFront(id,i,'atlas'),null);
  assert.equal(penyaFront(id,i,'calvario'),null);
  assert.equal(penyaFront('cat-3458211YJ3935G_part2-0',i,view),null);
 }
});
test('Both stretches are ground- and eave-bounded, only the eastern one has the wide double-leaf gate',()=>{
 for(const [view,i,part] of pairs){
  const front=penyaFront(id,i,view),f=fixture(view,i),polys=[];
  assert.ok(emitSector21Front({...f,front,emit:(p,c)=>polys.push({p,c})})>150);
  assert.equal(polys.filter(x=>x.c==='#302d27').length,part==='east'?2:0);
  assert.equal(polys.filter(x=>x.c==='#805131').length,1);
  for(const {p,c} of polys){
   assert.match(c,/^#[a-f0-9]{6}$/);
   for(const [x,y,z] of p){
    assert.ok(f.along(x,z)>.001&&f.along(x,z)<.999);
    assert.ok(f.depth(x,z)>.021&&f.depth(x,z)<.129);
    assert.ok(y>f.groundAt(x,z)-.23&&y<66);
   }
  }
 }
});
test('The detailed front falls back rather than projecting on unmatched bearing, geometry or eave',()=>{
 const front=penyaFront(id,22,'territory'),f=fixture('territory',22);
 for(const override of [{sign:-f.sign},{b:f.a},{roofAt:()=>NaN},{roofAt:()=>61},{groundAt:(x,z)=>58+3*f.along(x,z)}])
  assert.equal(emitPenyaFront({...f,front,...override,emit:()=>assert.fail('wrong edge')}),0);
});
