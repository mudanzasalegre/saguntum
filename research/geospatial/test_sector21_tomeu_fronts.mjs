import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {santTomeuFront,emitSantTomeuFront} from '../../dist/js/sagunto-sector21-tomeu-fronts.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const read=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const city=read('data/cartography.json').buildings, tile=read('territory/b/6_-2.json').buildings;
const p2='cat-3458209YJ3935G_part', p3='cat-3458208YJ3935G_part3-0', p4='cat-3458207YJ3935G_part2-0';
const targets=new Map([[p2+'1-0',[[0],[6]]],[p2+'2-0',[[0],[7]]],[p3,[[1,2],[5,6,7]]],[p4,[[2],[1]]]]);
function fixture(id,view,index){
 const p=view==='atlas'?city.find(r=>r.id===id).coordinates.slice(0,-1).map(([lon,lat])=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320})):
  tile.find(r=>r.id===id).rings[0].map(([x,z])=>({x,z}));
 const a=p[index],b=p[(index+1)%p.length],L=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/L,tz=(b.z-a.z)/L;
 const sign=Math.sign(p.reduce((s,v,i)=>{const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z;},0));
 const along=(x,z)=>((x-a.x)*tx+(z-a.z)*tz)/L,depth=(x,z)=>((x-a.x)*tz-(z-a.z)*tx)*sign;
 return {a,b,sign,along,depth,groundAt:(x,z)=>60.34+along(x,z)*.32,roofAt:()=>68.45};
}
test('Only five Atlas edges and six native Simulator edges are matched',()=>{
 for(const [id,vs] of targets)for(const [i,view] of ['atlas','territory'].entries()){
  const keys=[];
  for(let n=0;n<40;n++)if(santTomeuFront(id,n,view)){
   keys.push(n);
   assert.equal(sector21Front(id,n,view),santTomeuFront(id,n,view));
  }
  assert.deepEqual(keys,vs[i]);
  assert.equal(santTomeuFront(id,null,view),null);
  assert.equal(santTomeuFront(id,vs[i][0],'berenguer'),null);
 }
 for(const id of ['cat-3458208YJ3935G_part2-0','cat-3458207YJ3935G_part1-0','cat-3458219YJ3935G_part2-0']){
  for(let n=0;n<15;n++)assert.equal(santTomeuFront(id,n,'atlas'),null);
 }
});
test('Placeta geometry uses the native rings and stays above local grade and below the eaves',()=>{
 for(const [id,vs] of targets)for(const [i,view] of ['atlas','territory'].entries())for(const n of vs[i]){
  const front=santTomeuFront(id,n,view),f=fixture(id,view,n),polys=[];
  assert.ok(emitSector21Front({...f,front,emit:(p,c)=>polys.push({p,c})})>20,[id,view,n]);
  for(const {p,c} of polys){
   assert.match(c,/^#[a-f0-9]{6}$/);
   for(const [x,y,z] of p){
    const u=f.along(x,z),split=front.band[0]!==0||front.band[1]!==1;
    assert.ok(u>(split?-1e-8:.0005)&&u<(split?1+1e-8:.9995),[id,view,n,x,z,c]);
    assert.ok(y>=f.groundAt(x,z)-.1&&y<68.45,[id,view,n,x,y,z,c]);
    assert.ok(f.depth(x,z)>.021&&f.depth(x,z)<.222,[id,view,n,x,z,c]);
   }
  }
  assert.equal(polys.filter(x=>x.c==='#55534a').length,id===p4?1:0);
  assert.equal(polys.filter(x=>x.c==='#a89782').length,id===p4?2:0);
  assert.equal(polys.filter(x=>x.c==='#a78d72').length,front.kind==='roller'?28:0);
  assert.equal(polys.filter(x=>x.c==='#403c36').length,id===p3?1:0);
 }
});
test('Split street face is one timber gate, not two on separate mesh edges',()=>{
 const full=santTomeuFront(p3,1,'atlas'),left=santTomeuFront(p3,7,'territory'),right=santTomeuFront(p3,6,'territory');
 assert.deepEqual(full.band,[0,1]);
 assert.equal(left.band[0],0);
 assert.equal(left.band[1],right.band[0]);
 assert.equal(right.band[1],1);
 for(const [front,view,n,doors] of [[full,'atlas',1,1],[left,'territory',7,1],[right,'territory',6,0]]){
  const found=[];emitSantTomeuFront({...fixture(p3,view,n),front,emit:(_,c)=>found.push(c)});
  assert.equal(found.filter(x=>x==='#694631').length,doors);
 }
});
test('The split balcony follows the same height and joins at the real shared vertex',()=>{
 const b=tile.find(r=>r.id===p3),[sx,sz]=b.rings[0][7];
 const from=[];
 for(const n of [6,7]){
  const front=santTomeuFront(p3,n,'territory'),f=fixture(p3,'territory',n),pts=[];
  emitSantTomeuFront({...f,front,groundAt:(x,z)=>60.34+(x-sx)*.31,emit:(p,c)=>{
   if(c==='#c5b6a0')pts.push(...p.filter(([x,y,z])=>
    Math.abs(f.along(x,z)-(n===6?1:0))<1e-8&&f.depth(x,z)>.21));
  }});
  assert.equal(pts.length,1);
  from.push(pts[0]);
 }
 assert.ok(from[0].every((v,i)=>Math.abs(v-from[1][i])<1e-9),from);
 assert.ok(Math.abs(from[0][1]-(60.34+3.21-.04))<1e-8,[sx,sz,from]);
});
test('On a mismatched edge or invalid relief the ordinary facade remains the fallback',()=>{
 const f=fixture(p4,'territory',1),front=santTomeuFront(p4,1,'territory');
 for(const extra of [{sign:-f.sign},{b:f.a},{roofAt:()=>NaN},{groundAt:()=>110},{roofAt:()=>64}]){
  assert.equal(emitSantTomeuFront({...f,front,...extra,emit:()=>assert.fail('wrong front')}),0);
 }
});
