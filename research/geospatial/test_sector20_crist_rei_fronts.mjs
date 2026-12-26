import {readDocument} from '../site-pack/read.mjs';
import assert from 'node:assert/strict';

import {test} from 'node:test';
import {project} from '../../dist/js/territory-coordinates.js';
import {cristReiFront,emitCristReiFront} from '../../dist/js/sagunto-crist-rei-fronts.js';

const read=file=>readDocument(new URL('../../dist/assets/'+file,import.meta.url));
const atlas=read('data/cartography.json'),territory=read('territory/b/5_-2.json');
const targets={39:'7',41:'6',43:'5',45:'4',47:'3'};
test('each viewer selects the five north-facing fronts only, covering the whole source span',()=>{
 for(const [viewer,data] of Object.entries({atlas,territory}))for(const [no,suffix] of Object.entries(targets)){
  const id='cat-285990'+suffix+'YJ3925H_part'+(no==39||no==41?2:1)+'-0';
  const part=data.buildings.find(b=>b.id===id);
  assert.ok(part);
  const pts=viewer==='atlas'?part.coordinates.slice(0,-1).map(v=>project(...v)):part.rings[0].map(([x,z])=>({x,z}));
  const sign=Math.sign(pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p.x*q.z-p.z*q.x;},0));
  let spans=[];let total=0;
  pts.forEach((a,i)=>{
   const front=cristReiFront(id,i,viewer);if(!front)return;
   assert.equal(front.no,+no);
   spans.push(front.span);
   const b=pts[(i+1)%pts.length],near=(a.z+b.z)*.5;
   const n=emitCristReiFront({a,b,sign,front,roofAt:()=>80,groundAt:()=>74,emit:(points,tint)=>{
    assert.match(tint,/^#[a-f0-9]{6}$/i);
    for(const [x,y,z] of points){
     assert.ok([x,y,z].every(Number.isFinite));
     assert.ok(y<=80&&y>=73.37);
     assert.ok(Math.abs(z-near)<1.2);
    }
    const [p,q,r]=points;
    const crossZ=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
    assert.ok(crossZ>=-1e-10,'faces point north when reverse-wound');
   }});
   assert.ok(n>0,viewer+' '+no+' edge '+i);
   total+=n;
  });
  assert.equal(spans.length,no==39||no==45?2:1);
  assert.equal(spans.reduce((s,[a,b])=>s+b-a,0),1);
  assert.ok(total>9);
 }
});
test('43 rear roofs and unidentified or wrong-facing segments are not altered',()=>{
 for(const id of ['cat-2859905YJ3925H_part2-0','cat-2859905YJ3925H_part3-0','cat-2859908YJ3925H_part1-0']){
  for(let i=0;i<13;i++)for(const viewer of ['atlas','territory'])assert.equal(cristReiFront(id,i,viewer),null);
 }
 const n=emitCristReiFront({front:cristReiFront('cat-2859905YJ3925H_part1-0',1),a:{x:1,z:0},b:{x:0,z:0},sign:1,roofAt:()=>80,groundAt:()=>74,emit:()=>assert.fail()});
 assert.equal(n,0);
});
