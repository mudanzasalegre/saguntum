import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {PALMERA2,PALMERA4} from '../../dist/js/sagunto-sector21-palmera-even.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=id=>tile.buildings.find(b=>b.id===id).rings[0];
const areaSign=r=>Math.sign(r.reduce((s,[x,z],i)=>{
 const [u,v]=r[(i+1)%r.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
function segments(id){
 const r=ring(id),s=areaSign(r);
 return (id===PALMERA4?[2,3,4]:[0]).map(i=>['territory',i,r[i],r[i+1],s]);
}
const four=['atlas',3,[3324.3684069486,-766.599812729],[3323.5767800936,-761.564751176],1];
const two=['atlas',6,[3327.139,-768.6616],[3324.3684069486,-766.599812729],1];
function draw(id,[viewer,i,A,B,sign],groundAt=()=>52,roofAt=()=>61){
 const p=[];
 assert.equal(emitSector21Front({front:sector21Front(id,i,viewer),a:a(A),b:a(B),sign,groundAt,roofAt,emit:(v,c)=>p.push({v,c})}),p.length);
 return p;
}
test('Palmera 4 is three adjacent Simulator strips and one Atlas face',()=>{
 assert.equal(sector21Front(PALMERA4,3)?.key,'palmera4');
 const pieces=segments(PALMERA4).map(([v,i])=>sector21Front(PALMERA4,i,v));
 assert.ok(pieces.every(s=>s.key==='palmera4'));
 assert.equal(pieces[0].right,pieces[1].left);
 assert.equal(pieces[1].right,pieces[2].left);
 for(const i of [0,1,5,6,7,8,9,10,11])assert.equal(sector21Front(PALMERA4,i,'territory'),null);
 for(const i of [0,1,2,4,5])assert.equal(sector21Front(PALMERA4,i,'atlas'),null);
});
test('Palmera 2 doorway is on splayed frontage, never on return or adjoining parcel',()=>{
 assert.equal(sector21Front(PALMERA2,6,'atlas')?.key,'palmera2');
 assert.equal(sector21Front(PALMERA2,0,'territory')?.key,'palmera2');
 for(const i of [1,2,3,4,5,6,7,8,9])assert.equal(sector21Front(PALMERA2,i,'territory'),null);
 assert.equal(sector21Front(PALMERA2,5,'atlas'),null);
 assert.equal(sector21Front(PALMERA2,6,'overview'),null);
 assert.equal(sector21Front(PALMERA4.replace('part2','part3'),3),null);
 assert.equal(sector21Front(PALMERA2.replace('part2','part3'),0,'territory'),null);
});
test('openings and balcony across both viewers are clipped inside original edge extents',()=>{
 for(const [id,rows] of [[PALMERA4,[four,...segments(PALMERA4)]],[PALMERA2,[two,...segments(PALMERA2)]]]){
  for(const row of rows){
   const ps=draw(id,row),[v,i,A,B]=row,dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);
   assert.ok(ps.length>3,{id,v,i,count:ps.length});
   for(const {v:points} of ps)for(const [x,y,z] of points){
    const u=((x-A[0])*dx+(z-A[1])*dz)/l**2;
    const d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/l;
    assert.ok(u>0&&u<1&&y>=51.90&&y<61&&d<(id===PALMERA4?.365:.085),{u,d,y});
   }
   if(v==='atlas'){
    assert.equal(ps.filter(p=>p.c===(id===PALMERA4?'#614329':'#7d5534')).length,id===PALMERA4?2:1);
    assert.equal(ps.filter(p=>p.c==='#ab825f').length,id===PALMERA4?1:0);
   }
  }
 }
});
test('bad geometry, normal, or baseline never replaces existing detail',()=>{
 for(const [id,row] of [[PALMERA4,four],[PALMERA2,two]]){
  assert.deepEqual(draw(id,[...row.slice(0,4),-row[4]]),[]);
  assert.deepEqual(draw(id,[...row.slice(0,3),row[2],row[4]]),[]);
  assert.deepEqual(draw(id,row,()=>NaN),[]);
  assert.deepEqual(draw(id,row,()=>58,()=>62),[]);
 }
});
