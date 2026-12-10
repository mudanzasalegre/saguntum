import assert from 'node:assert/strict';
import test from 'node:test';
import {santRamonFront,emitSantRamonFront} from '../../dist/js/sagunto-sector21-sant-ramon-fronts.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const six='cat-3258723YJ3935G_part3-0', ten='cat-3258725YJ3935G_part3-0';
const asUtm=([x,z])=>({x,z});
const entries=[
  [six,'santRamon6',[3195.078,-614.669],[3192.267,-609.973],1,[3192.3,-610],[3195.1,-614.7],-1],
  [ten,'santRamon10',[3183.761,-608.171],[3182.264,-603.481],1,[3182.3,-603.5],[3183.8,-608.2],-1]
];
const world=(front,a,b,sign)=>({front,a,b,sign,groundAt:(x,z)=>66.95+.13*(x-3189)-.16*(z+611),roofAt:()=>73.6});
function draw(fn,params){
 const output=[];
 const count=fn({...params,emit:(points,color)=>output.push({points,color})});
 assert.equal(output.length,count);
 return output;
}
test('only the two exact Calvario and territory street edges are addressed',()=>{
 for(const [id,key] of entries){
  assert.equal(santRamonFront(id,3,'calvario').key,key);
  assert.equal(sector21Front(id,3,'territory').key,key);
  for(const viewer of ['atlas','overview','juderia'])assert.equal(santRamonFront(id,3,viewer),null);
  for(const edge of [0,1,2,4,5])assert.equal(sector21Front(id,edge,'territory'),null);
 }
 assert.equal(santRamonFront('cat-3258723YJ3935G_part1-0',3,'calvario'),null);
 assert.equal(santRamonFront('cat-3258725YJ3935G_part5-0',3,'territory'),null);
});
test('both render paths follow the base grade, keep each frontage below the existing roof and use their own motifs',()=>{
 for(const [id,key,a,b,s,c,d,t] of entries){
  const front=santRamonFront(id,3,'calvario'),from=asUtm(a),to=asUtm(b);
  const aRows=draw(emitSantRamonFront,world(front,from,to,s));
  const bRows=draw(emitSector21Front,world(sector21Front(id,3,'territory'),asUtm(c),asUtm(d),t));
  for (const rows of [aRows,bRows]){
   assert.ok(rows.length>110);
   assert.ok(rows.flatMap(r=>r.points).every(p=>p.every(Number.isFinite)&&p[1]<=73.58201));
   assert.equal(rows.some(r=>r.color==='#689c9c'),key==='santRamon10');
   assert.equal(rows.some(r=>r.color==='#e0d1b3'),key==='santRamon6');
  }
  assert.deepEqual(draw(emitSantRamonFront,world(front,to,from,-s)),aRows);
 }
});
test('incorrect bearing, short edge and unsafe grade leave the generic front untouched',()=>{
 const f=santRamonFront(six,3,'calvario'), a=asUtm(entries[0][2]),b=asUtm(entries[0][3]), p=world(f,a,b,1);
 for(const wrong of [{sign:-1},{b:{x:a.x-1,z:a.z+.5}},{roofAt:()=>67},{groundAt:()=>NaN},{groundAt:()=>Infinity}]){
  assert.deepEqual(draw(emitSantRamonFront,{...p,...wrong}),[]);
 }
});
